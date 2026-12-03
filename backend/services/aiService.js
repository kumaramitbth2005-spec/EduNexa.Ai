/**
 * EduNexa Reusable AI Provider Service
 *
 * Primary Provider: Groq Official Free-Tier API (OpenAI-compatible HTTPS endpoint)
 * Default Primary Model: llama-3.3-70b-versatile (Free tier, 131K context)
 * Default Fallback Model: llama-3.1-8b-instant (Free tier, fast fallback)
 *
 * All API keys remain strictly on the backend via environment variables.
 */

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

const DEFAULT_PRIMARY_MODEL = 'openai/gpt-oss-120b';
const DEFAULT_FALLBACK_MODEL = 'qwen/qwen3.8-27b';
const EXTRA_FALLBACK_MODELS = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];

class AIServiceError extends Error {
  constructor(message, { status = 500, code = 'AI_GENERATION_FAILED' } = {}) {
    super(message);
    this.name = 'AIServiceError';
    this.status = status;
    this.code = code;
  }
}

const getConfig = () => {
  const provider = (process.env.AI_PROVIDER || 'groq').trim().toLowerCase();
  const apiKey = (process.env.GROQ_API_KEY || '').trim();
  const primaryModel = (process.env.GROQ_MODEL || DEFAULT_PRIMARY_MODEL).trim();
  const fallbackModel = (process.env.GROQ_FALLBACK_MODEL || DEFAULT_FALLBACK_MODEL).trim();
  return { provider, apiKey, primaryModel, fallbackModel };
};

const isAIConfigured = () => {
  const { provider, apiKey } = getConfig();
  return provider === 'groq' && Boolean(apiKey);
};

/**
 * Call Groq Chat Completions API with timeout & structured error mapping
 */
const callGroq = async ({ model, messages, maxTokens = 4096, temperature = 0.5, timeoutMs = 60000 }) => {
  const { apiKey } = getConfig();
  if (!apiKey) {
    throw new AIServiceError(
      'AI service is not configured. Please add GROQ_API_KEY to backend environment variables.',
      { status: 503, code: 'AI_NOT_CONFIGURED' }
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: maxTokens,
        temperature,
        top_p: 0.95,
      }),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const apiMsg = data?.error?.message || `HTTP ${response.status}`;
      const apiCode = data?.error?.code || '';

      if (response.status === 401 || apiCode === 'invalid_api_key') {
        throw new AIServiceError(
          'AI service authentication failed. Please verify GROQ_API_KEY on the server.',
          { status: 503, code: 'AI_INVALID_KEY' }
        );
      }

      if (response.status === 429 || apiCode === 'rate_limit_exceeded') {
        throw new AIServiceError(
          'AI free-tier rate limit reached. Please wait a few seconds and try again.',
          { status: 429, code: 'AI_RATE_LIMITED' }
        );
      }

      if (response.status === 404 || apiCode === 'model_not_found' || apiMsg.toLowerCase().includes('model')) {
        throw new AIServiceError(
          `Selected AI model (${model}) is currently unavailable.`,
          { status: 503, code: 'AI_MODEL_UNAVAILABLE' }
        );
      }

      if (response.status === 400 && apiMsg.toLowerCase().includes('context')) {
        throw new AIServiceError(
          'Your question is too long for a single request. Please break it into smaller parts.',
          { status: 400, code: 'AI_CONTEXT_TOO_LONG' }
        );
      }

      throw new AIServiceError(
        `AI provider error: ${apiMsg}`,
        { status: response.status >= 500 ? 502 : response.status, code: 'AI_PROVIDER_ERROR' }
      );
    }

    const choice = data?.choices?.[0];
    const content = choice?.message?.content || '';
    if (!content.trim()) {
      throw new AIServiceError('AI returned an empty response. Please try again.', {
        status: 502,
        code: 'AI_EMPTY_RESPONSE',
      });
    }

    return {
      text: content,
      model: data?.model || model,
      finishReason: choice?.finish_reason || 'stop',
      isIncomplete: choice?.finish_reason === 'length',
      usage: data?.usage || null,
    };
  } catch (err) {
    if (err instanceof AIServiceError) throw err;
    if (err.name === 'AbortError') {
      throw new AIServiceError(
        'This complex query took too long to process. Please try breaking it into smaller sections or retry.',
        { status: 504, code: 'AI_TIMEOUT' }
      );
    }
    throw new AIServiceError(
      'Unable to reach the AI service right now. Please try again shortly.',
      { status: 502, code: 'AI_NETWORK_ERROR' }
    );
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Execute a chat completion with automatic free-tier fallback model
 */
const chatCompletion = async ({
  systemPrompt,
  messages = [],
  maxTokens = 4096,
  temperature = 0.5,
  timeoutMs = 60000,
}) => {
  const { primaryModel, fallbackModel } = getConfig();
  const fullMessages = [];

  if (systemPrompt && systemPrompt.trim()) {
    fullMessages.push({ role: 'system', content: systemPrompt.trim() });
  }

  for (const m of messages) {
    const role = m.role === 'assistant' || m.role === 'model' ? 'assistant' : 'user';
    const content = (m.content || '').trim();
    if (content) {
      fullMessages.push({ role, content });
    }
  }

  const candidates = Array.from(
    new Set([primaryModel, fallbackModel, ...EXTRA_FALLBACK_MODELS].filter(Boolean))
  );

  let lastError = null;
  for (const model of candidates) {
    try {
      return await callGroq({
        model,
        messages: fullMessages,
        maxTokens,
        temperature,
        timeoutMs,
      });
    } catch (err) {
      lastError = err;
      // Do not retry fallback on invalid key, context too long, or timeout
      if (['AI_NOT_CONFIGURED', 'AI_INVALID_KEY', 'AI_CONTEXT_TOO_LONG', 'AI_TIMEOUT'].includes(err.code)) {
        throw err;
      }
      console.warn(`[AI Service] Model ${model} failed (${err.code}): ${err.message}. Trying fallback...`);
    }
  }

  throw lastError || new AIServiceError('All configured free-tier AI models failed.');
};

/**
 * Single-prompt helper
 */
const generateText = async ({
  systemPrompt = '',
  prompt,
  maxTokens = 4096,
  temperature = 0.5,
  timeoutMs = 60000,
}) => {
  return chatCompletion({
    systemPrompt,
    messages: [{ role: 'user', content: prompt }],
    maxTokens,
    temperature,
    timeoutMs,
  });
};

/**
 * Robust JSON extractor for structured AI responses
 */
const parseAIJson = (rawText) => {
  let cleaned = (rawText || '').trim();
  cleaned = cleaned.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();
  const jsonMatch = cleaned.match(/\[[\s\S]*\]/) || cleaned.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No valid JSON structure found in AI response');
  return JSON.parse(jsonMatch[0]);
};

module.exports = {
  AIServiceError,
  getConfig,
  isAIConfigured,
  chatCompletion,
  generateText,
  parseAIJson,
};
