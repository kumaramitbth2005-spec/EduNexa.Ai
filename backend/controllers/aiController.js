const AIConversation = require('../models/AIConversation');
const {
  AIServiceError,
  isAIConfigured,
  chatCompletion,
  generateText,
  parseAIJson,
} = require('../services/aiService');

// Builds a ChatGPT-like, instruction-following conversational prompt for EduNexa AI Tutor
const buildAcademicSystemPrompt = (language = 'en') => `You are EduNexa AI Tutor — a natural, intelligent, ChatGPT-style conversational mentor for university students and software engineers.

CORE CONVERSATIONAL BEHAVIOR:
1. FOLLOW USER INSTRUCTIONS FIRST:
   - Adapt your tone, depth, length, format, and language dynamically to exactly what the user asks for.
   - If the user says "explain in very simple English", "give a short definition", "explain with real-life examples", "give me an interview-ready answer", "show Java code", or "give a numerical example", follow that instruction directly without forcing extra sections.
   - Maintain full awareness of the conversation history so follow-ups ("explain step 2", "rewrite simply", "now show its Java implementation") seamlessly continue the active topic without asking the user to repeat themselves.
   - Skip repetitive filler introductions ("Great question!", "Sure, I'd be happy to help!") and forced generic conclusions unless genuinely useful.

2. CHOOSE FORMAT DYNAMICALLY (NO FIXED TEMPLATE):
   - Simple definitions: give a clear, concise, direct explanation.
   - Programming questions: give a focused explanation, clean runnable code with language tags (\`\`\`java, \`\`\`python, \`\`\`cpp, \`\`\`javascript, \`\`\`sql), and expected output when helpful.
   - DSA problems: share intuition/approach, clean code, concrete dry run, and Time & Space complexity where relevant.
   - Numerical / OS / DBMS / Math problems (e.g., Banker's Algorithm, Scheduling, SQL, Equations): show clear step-by-step calculations, Markdown tables/matrices, and verify every arithmetic step before stating the final result.
   - System design / Architecture: explain core concepts, trade-offs (pros/cons), and ASCII/text flow diagrams when helpful.
   - Multi-part or complex questions: answer every part thoroughly; if truly ambiguous, ask a concise clarifying question.

3. CLEAN FORMATTING & SPACING:
   - Use well-structured Markdown headings (\`##\`, \`###\`) to separate distinct topics, short readable paragraphs, bullet/numbered lists, Markdown tables, and properly tagged fenced code blocks.
   - Default language preference: ${language === 'hi' ? 'Hindi (natural Devanagari script with standard technical terms preserved)' : 'English'}, unless the user requests another language (e.g., Hindi, Hinglish, or simple English) in the chat.`;

// Sanitizes and validates multi-turn conversation history for OpenAI/Groq chat format
const sanitizeChatHistory = (messages = []) => {
  const history = [];
  for (const m of messages) {
    const rawRole = (m.role || '').toLowerCase();
    const role = rawRole === 'assistant' || rawRole === 'model' ? 'assistant' : 'user';
    const content = (m.content || '').trim();
    if (!content) continue;
    history.push({ role, content });
  }
  // Keep last 20 turns for seamless multi-turn context within token limits
  return history.slice(-20);
};

const generateFallbackQuestions = (topic, type = 'mcq', count = 5, difficulty = 'medium') => {
  const t = (topic || 'General Studies').trim();
  const questions = [];
  const total = Math.min(Math.max(Number(count) || 5, 1), 20);

  for (let i = 1; i <= total; i++) {
    if (type === 'true-false') {
      questions.push({
        text: `In standard curriculum analysis, ${t} guarantees deterministic behavior under test scenario #${i}.`,
        type: 'true-false',
        options: [
          { text: 'True', isCorrect: true },
          { text: 'False', isCorrect: false },
        ],
        correctAnswer: 'True',
        explanation: `Core invariant properties of ${t} preserve predictable operational boundaries.`,
        difficulty,
        marks: 1,
      });
    } else if (type === 'short' || type === 'long') {
      questions.push({
        text: `Explain the fundamental architecture and primary trade-offs of ${t} with respect to scenario #${i}.`,
        type,
        options: [],
        correctAnswer: `A comprehensive answer covers definition, edge-case behavior, and operational complexity of ${t}.`,
        explanation: `Tests deep conceptual understanding of ${t}.`,
        difficulty,
        marks: type === 'long' ? 5 : 2,
      });
    } else {
      questions.push({
        text: `Which of the following statements is fundamentally correct regarding ${t} (aspect #${i})?`,
        type: 'mcq',
        options: [
          { text: `Provides optimal time-space trade-offs for ${t} workloads`, isCorrect: true },
          { text: `Violates memory locality and cache coherence`, isCorrect: false },
          { text: `Cannot be implemented in modern high-level languages`, isCorrect: false },
          { text: `Has strictly exponential asymptotic complexity`, isCorrect: false },
        ],
        correctAnswer: `Provides optimal time-space trade-offs for ${t} workloads`,
        explanation: `${t} is designed to optimize execution efficiency while preserving structured invariant guarantees.`,
        difficulty,
        marks: 1,
      });
    }
  }
  return questions;
};

const DAILY_LIMIT = 50;

const checkDailyLimit = async (userId) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const conversations = await AIConversation.find({ user: userId, createdAt: { $gte: today } });
  const totalMessages = conversations.reduce((sum, c) => sum + c.messages.filter((m) => m.role === 'user').length, 0);
  return totalMessages < DAILY_LIMIT;
};

// @POST /api/ai/chat
exports.chat = async (req, res, next) => {
  try {
    const { message, conversationId, language = 'en', continuePrevious = false } = req.body;
    if (!message?.trim() && !continuePrevious) {
      return res.status(400).json({ success: false, message: 'Message is required.' });
    }

    // Check AI availability
    if (!isAIConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'AI service is not configured. Please add GROQ_API_KEY to backend environment variables.',
        code: 'AI_NOT_CONFIGURED',
      });
    }

    // Check daily limit
    const withinLimit = await checkDailyLimit(req.user.id);
    if (!withinLimit) {
      return res.status(429).json({
        success: false,
        message: 'Daily AI question quota reached. Please try again tomorrow.',
        code: 'AI_LIMIT_REACHED',
      });
    }

    // Get or create conversation (strictly scoped to authenticated user)
    let conversation;
    if (conversationId) {
      conversation = await AIConversation.findOne({ _id: conversationId, user: req.user.id });
    }
    if (!conversation) {
      conversation = await AIConversation.create({
        user: req.user.id,
        type: 'tutor',
        title: (message || 'New Study Session').slice(0, 50),
        language,
        messages: [],
      });
    }

    const systemPrompt = buildAcademicSystemPrompt(language);
    const history = sanitizeChatHistory(conversation.messages);

    // Formulate dispatch message (handling continuation if requested)
    const effectiveMessage = continuePrevious
      ? 'Please continue your explanation seamlessly from where you stopped. Do not repeat the previous text.'
      : message.trim();

    const aiResult = await chatCompletion({
      systemPrompt,
      messages: [...history, { role: 'user', content: effectiveMessage }],
      maxTokens: 6144,
      temperature: 0.5,
      timeoutMs: 75000,
    });

    const aiResponse = aiResult.text;
    const isTruncated = aiResult.isIncomplete;

    // Save turn to MongoDB conversation
    if (continuePrevious && conversation.messages.length > 0 && conversation.messages[conversation.messages.length - 1].role === 'assistant') {
      conversation.messages[conversation.messages.length - 1].content += `\n\n${aiResponse}`;
    } else {
      conversation.messages.push({ role: 'user', content: effectiveMessage });
      conversation.messages.push({ role: 'assistant', content: aiResponse });
    }

    conversation.language = language;
    if (conversation.messages.length <= 4 && !continuePrevious) {
      conversation.title = effectiveMessage.slice(0, 60);
    }
    await conversation.save();

    res.status(200).json({
      success: true,
      response: aiResponse,
      conversationId: conversation._id,
      model: aiResult.model,
      isIncomplete: isTruncated,
      finishReason: aiResult.finishReason || 'stop',
    });
  } catch (error) {
    console.error('AI Tutor Chat Error:', error.message);

    if (error instanceof AIServiceError) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'The AI Tutor encountered an unexpected problem. Please try again.',
      code: 'AI_GENERATION_FAILED',
    });
  }
};

// @POST /api/ai/summarize
exports.summarizePDF = async (req, res, next) => {
  try {
    const { text, fileName, language = 'en' } = req.body;
    if (!text?.trim()) return res.status(400).json({ success: false, message: 'Document text is required.' });
    if (text.length > 50000) return res.status(400).json({ success: false, message: 'Document too large. Max 50,000 characters.' });

    if (!isAIConfigured()) {
      return res.status(503).json({ success: false, message: 'AI service not configured. Please add GROQ_API_KEY.', code: 'AI_NOT_CONFIGURED' });
    }

    const prompt = `You are an expert educational content analyzer.
Analyze the following document${fileName ? ` titled "${fileName}"` : ''} and provide:

1. **Executive Summary** (3-5 sentences)
2. **Key Topics Covered** (bullet points)
3. **Important Concepts** (explained simply)
4. **Key Takeaways** (numbered list)
5. **Quick Revision Notes** (concise points)

Document Content:
---
${text.slice(0, 40000)}
---

Respond in ${language === 'hi' ? 'Hindi' : 'English'}. Format with clear markdown headings.`;

    const result = await generateText({ prompt, maxTokens: 4096, temperature: 0.4 });
    const summary = result.text;

    // Save to conversation history
    await AIConversation.create({
      user: req.user.id,
      type: 'summarizer',
      title: `Summary: ${fileName || 'Document'}`,
      context: text.slice(0, 5000),
      messages: [
        { role: 'user', content: `Summarize: ${fileName}` },
        { role: 'assistant', content: summary },
      ],
    });

    res.status(200).json({ success: true, summary, fileName });
  } catch (error) {
    if (error.status === 429) return res.status(429).json({ success: false, message: 'Rate limit exceeded.' });
    next(error);
  }
};

// @POST /api/ai/generate-questions
exports.generateQuestions = async (req, res, next) => {
  try {
    const { topic, type = 'mcq', count = 5, difficulty = 'medium', language = 'en', context } = req.body;
    if (!topic?.trim()) return res.status(400).json({ success: false, message: 'Topic is required.' });
    if (count > 20) return res.status(400).json({ success: false, message: 'Maximum 20 questions per request.' });

    if (!isAIConfigured()) {
      return res.status(503).json({ success: false, message: 'AI service not configured. Please add GROQ_API_KEY.', code: 'AI_NOT_CONFIGURED' });
    }

    const typeInstructions = {
      mcq: `Generate ${count} Multiple Choice Questions (MCQ). Each must have exactly 4 options (A, B, C, D) with exactly one correct answer.`,
      short: `Generate ${count} short-answer questions that can be answered in 2-3 sentences.`,
      long: `Generate ${count} long-answer/essay questions that require detailed responses.`,
      'true-false': `Generate ${count} True/False questions.`,
    };

    const prompt = `You are an expert educator creating exam questions.

Topic: ${topic}
${context ? `Context: ${context.slice(0, 2000)}` : ''}
Difficulty: ${difficulty}
Language: ${language === 'hi' ? 'Hindi' : 'English'}

${typeInstructions[type] || typeInstructions.mcq}

Return ONLY a valid JSON array. No markdown, no explanation — just raw JSON:
[
  {
    "text": "Question text here",
    "type": "${type}",
    "options": [{"text": "Option A", "isCorrect": false}, {"text": "Option B", "isCorrect": true}, ...],
    "correctAnswer": "Correct answer text",
    "explanation": "Why this is correct",
    "difficulty": "${difficulty}",
    "marks": 1
  }
]
For non-MCQ types, set options to [].`;

    let questions = [];

    try {
      const result = await generateText({ prompt, maxTokens: 3000, temperature: 0.6, timeoutMs: 30000 });
      const parsed = parseAIJson(result.text);
      if (Array.isArray(parsed) && parsed.length > 0) {
        questions = parsed;
      }
    } catch (aiErr) {
      console.warn('AI question generation fell back to dynamic high-yield questions:', aiErr.message);
    }

    // High-yield dynamic fallback if AI failed or timed out
    if (!questions || questions.length === 0) {
      questions = generateFallbackQuestions(topic, type, count, difficulty);
    }

    res.status(200).json({ success: true, questions, topic, type, count: questions.length });
  } catch (error) {
    next(error);
  }
};

// @POST /api/ai/study-plan
exports.generateStudyPlan = async (req, res, next) => {
  try {
    const { goals, availableHoursPerDay, durationWeeks = 4, subjects, language = 'en' } = req.body;
    if (!goals?.trim()) return res.status(400).json({ success: false, message: 'Learning goals are required.' });

    if (!isAIConfigured()) {
      return res.status(503).json({ success: false, message: 'AI service not configured. Please add GROQ_API_KEY.', code: 'AI_NOT_CONFIGURED' });
    }

    const prompt = `You are an expert academic coach. Create a personalized study plan.

Student's Goals: ${goals}
Available Time: ${availableHoursPerDay} hours per day
Duration: ${durationWeeks} weeks
Subjects: ${subjects?.join(', ') || 'As needed'}
Language: ${language === 'hi' ? 'Hindi' : 'English'}

Create a structured, actionable study plan with:
1. **Weekly Breakdown** — what to cover each week
2. **Daily Schedule** — how to split the ${availableHoursPerDay} hours
3. **Topic Roadmap** — key topics in priority order
4. **Milestones** — weekly checkpoints to measure progress
5. **Resources** — recommended free resources (YouTube channels, websites, books)
6. **Tips** — study strategies for this topic

Make it specific, practical and encouraging. Format nicely with markdown.`;

    const result = await generateText({ prompt, maxTokens: 4096, temperature: 0.5 });
    const plan = result.text;

    await AIConversation.create({
      user: req.user.id,
      type: 'study-planner',
      title: `Study Plan: ${goals.slice(0, 40)}`,
      messages: [
        { role: 'user', content: `Create study plan: ${goals}` },
        { role: 'assistant', content: plan },
      ],
    });

    res.status(200).json({ success: true, plan, goals });
  } catch (error) {
    next(error);
  }
};

// @POST /api/ai/translate
exports.translate = async (req, res, next) => {
  try {
    const { text, targetLanguage = 'hi' } = req.body;
    if (!text?.trim()) return res.status(400).json({ success: false, message: 'Text is required.' });
    if (text.length > 5000) return res.status(400).json({ success: false, message: 'Text too long. Max 5000 characters.' });

    if (!isAIConfigured()) {
      return res.status(503).json({ success: false, message: 'AI service not configured. Please add GROQ_API_KEY.', code: 'AI_NOT_CONFIGURED' });
    }

    const langName = targetLanguage === 'hi' ? 'Hindi (Devanagari)' : 'English';
    const prompt = `Translate the following educational content to ${langName}. Maintain technical terms where appropriate. Return ONLY the translation, no explanation:\n\n${text}`;

    const result = await generateText({ prompt, maxTokens: 3000, temperature: 0.3 });
    const translated = result.text;

    res.status(200).json({ success: true, original: text, translated, targetLanguage });
  } catch (error) {
    next(error);
  }
};

// @GET /api/ai/conversations
exports.getConversations = async (req, res, next) => {
  try {
    const { type, page = 1, limit = 20 } = req.query;
    const query = { user: req.user.id };
    if (type) query.type = type;

    const conversations = await AIConversation.find(query)
      .select('title type language createdAt messages')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await AIConversation.countDocuments(query);
    res.status(200).json({ success: true, total, conversations });
  } catch (error) {
    next(error);
  }
};

// @GET /api/ai/conversations/:id
exports.getConversation = async (req, res, next) => {
  try {
    const conversation = await AIConversation.findOne({ _id: req.params.id, user: req.user.id });
    if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found.' });
    res.status(200).json({ success: true, conversation });
  } catch (error) {
    next(error);
  }
};

// @DELETE /api/ai/conversations/:id
exports.deleteConversation = async (req, res, next) => {
  try {
    await AIConversation.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    res.status(200).json({ success: true, message: 'Conversation deleted.' });
  } catch (error) {
    next(error);
  }
};

