import React, { useEffect, useState, useRef } from 'react';
import { aiService, notesService } from '../../services';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Brain, Send, Mic, MicOff, Volume2, Plus, Trash2,
  Copy, Check, AlertCircle, Sparkles, MessageSquare, Bookmark,
  RotateCcw, ArrowRight, Clock, ShieldAlert, Cpu, Pause, Play, Square,
  PanelLeft, X
} from 'lucide-react';
import toast from 'react-hot-toast';

// Strip markdown symbols so SpeechSynthesis reads natural prose without speaking "#" or "*"
const prepareSpeechText = (markdown = '') => {
  return String(markdown)
    .replace(/```[\w-]*\n?/g, ' ')
    .replace(/```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>-]{1,3}/g, ' ')
    .replace(/\|/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
};

// Split long responses into sentence-safe chunks (~180 chars) so browsers don't cut off speech
const splitIntoSpeechChunks = (text, maxLen = 180) => {
  if (!text) return [];
  const sentences = text.split(/(?<=[.!?।])\s+/);
  const chunks = [];
  let current = '';

  for (const s of sentences) {
    if ((current + ' ' + s).trim().length <= maxLen) {
      current = (current + ' ' + s).trim();
    } else {
      if (current) chunks.push(current);
      if (s.length <= maxLen) {
        current = s;
      } else {
        const words = s.split(/\s+/);
        let sub = '';
        for (const w of words) {
          if ((sub + ' ' + w).trim().length <= maxLen) {
            sub = (sub + ' ' + w).trim();
          } else {
            if (sub) chunks.push(sub);
            sub = w;
          }
        }
        current = sub;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
};

// Clean Code Block renderer with language header and copy button (ChatGPT style)
function MarkdownCodeBlock({ className, children, ...props }) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const codeText = String(children).replace(/\n$/, '');
  const isBlock = Boolean(match) || codeText.includes('\n');

  if (!isBlock) {
    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  }

  const lang = match?.[1] || 'code';
  const handleCopyCode = () => {
    navigator.clipboard.writeText(codeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-4 rounded-xl overflow-hidden border border-gray-800 bg-gray-950 shadow-sm">
      <div className="flex items-center justify-between px-3.5 py-2 bg-gray-900 text-gray-400 text-[11px] font-mono border-b border-gray-800">
        <span className="uppercase tracking-wider">{lang}</span>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-1 text-gray-300 hover:text-white transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy code'}</span>
        </button>
      </div>
      <pre className="!my-0 !rounded-none !shadow-none p-3.5 sm:p-4 overflow-x-auto max-w-full text-[13px] leading-relaxed font-mono text-gray-100">
        <code className={className} {...props}>
          {children}
        </code>
      </pre>
    </div>
  );
}

const MARKDOWN_COMPONENTS = {
  code: MarkdownCodeBlock,
  pre: ({ children }) => <>{children}</>,
};

export default function AITutor() {
  const [conversations, setConversations] = useState([]);
  const [currentConvId, setCurrentConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('en');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [aiError, setAiError] = useState(null);
  const [lastFailedMessage, setLastFailedMessage] = useState(null);
  const [lastResponseIncomplete, setLastResponseIncomplete] = useState(false);
  const [ttsState, setTtsState] = useState({ messageIndex: null, status: 'idle' });
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const isSubmittingRef = useRef(false);
  const ttsSessionRef = useRef(0);

  // Close Recent Chats drawer on Escape and lock background scroll while open
  useEffect(() => {
    if (!historyDrawerOpen) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setHistoryDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [historyDrawerOpen]);

  useEffect(() => {
    loadConversations();
    setupSpeechRecognition();
    return () => {
      ttsSessionRef.current += 1;
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const setupSpeechRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => prev ? `${prev} ${transcript}` : transcript);
        setIsListening(false);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
    }
  };

  const toggleSpeech = () => {
    if (!recognitionRef.current) {
      toast.error('Voice input is not supported in this browser');
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.lang = language === 'hi' ? 'hi-IN' : 'en-US';
        recognitionRef.current.start();
        setIsListening(true);
        toast('Listening... Speak now', { icon: '🎙️' });
      } catch (err) {
        setIsListening(false);
      }
    }
  };

  const stopSpeech = () => {
    ttsSessionRef.current += 1;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setTtsState({ messageIndex: null, status: 'stopped' });
  };

  const pauseSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.pause();
    setTtsState((prev) => ({ ...prev, status: 'paused' }));
  };

  const resumeSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.resume();
    setTtsState((prev) => ({ ...prev, status: 'playing' }));
  };

  const speakText = (text, messageIndex) => {
    if (!('speechSynthesis' in window)) {
      toast.error('Text-to-speech not supported on this browser');
      setTtsState({ messageIndex: null, status: 'error' });
      return;
    }

    // Stop any existing audio before starting new response
    ttsSessionRef.current += 1;
    const sessionId = ttsSessionRef.current;
    window.speechSynthesis.cancel();

    const cleanText = prepareSpeechText(text);
    const chunks = splitIntoSpeechChunks(cleanText);
    if (chunks.length === 0) {
      setTtsState({ messageIndex: null, status: 'idle' });
      return;
    }

    setTtsState({ messageIndex, status: 'playing' });

    const speakChunk = (chunkIdx) => {
      if (sessionId !== ttsSessionRef.current) return;
      if (chunkIdx >= chunks.length) {
        setTtsState({ messageIndex: null, status: 'completed' });
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunks[chunkIdx]);
      utterance.lang = language === 'hi' ? 'hi-IN' : 'en-US';
      utterance.rate = 1;

      utterance.onend = () => {
        if (sessionId !== ttsSessionRef.current) return;
        speakChunk(chunkIdx + 1);
      };

      utterance.onerror = (event) => {
        if (sessionId !== ttsSessionRef.current) return;
        if (event.error === 'interrupted' || event.error === 'canceled') return;
        setTtsState({ messageIndex: null, status: 'error' });
        toast.error('Unable to play audio for this response.');
      };

      window.speechSynthesis.speak(utterance);
    };

    speakChunk(0);
  };

  const loadConversations = async () => {
    try {
      const res = await aiService.getConversations({ type: 'tutor' });
      setConversations(res.data.conversations || []);
    } catch {}
  };

  const selectConversation = async (convId) => {
    try {
      stopSpeech();
      setHistoryDrawerOpen(false);
      setCurrentConvId(convId);
      const res = await aiService.getConversation(convId);
      setMessages(res.data.conversation.messages || []);
      setAiError(null);
      setLastFailedMessage(null);
      setLastResponseIncomplete(false);
    } catch {
      toast.error('Failed to load conversation');
    }
  };

  const handleNewConversation = () => {
    stopSpeech();
    setHistoryDrawerOpen(false);
    setCurrentConvId(null);
    setMessages([]);
    setInput('');
    setAiError(null);
    setLastFailedMessage(null);
    setLastResponseIncomplete(false);
  };

  const handleDeleteConversation = async (e, convId) => {
    e.stopPropagation();
    try {
      await aiService.deleteConversation(convId);
      setConversations((prev) => prev.filter((c) => c._id !== convId));
      if (currentConvId === convId) handleNewConversation();
      toast.success('Conversation cleared');
    } catch {
      toast.error('Failed to delete conversation');
    }
  };

  const handleSend = async (e, messageOverride = null, isContinuation = false) => {
    e?.preventDefault();
    if (loading || isSubmittingRef.current) return;

    const userMessage = (messageOverride || input).trim();
    if (!userMessage && !isContinuation) return;

    // Prevent duplicate quick-clicking
    isSubmittingRef.current = true;
    setLoading(true);
    setAiError(null);
    setLastFailedMessage(null);

    // Save previous input in case of failure
    const savedInput = input;
    if (!messageOverride && !isContinuation) {
      setInput('');
    }

    if (!isContinuation) {
      setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    }

    try {
      const res = await aiService.chat({
        message: isContinuation ? '' : userMessage,
        conversationId: currentConvId,
        language,
        continuePrevious: isContinuation,
      });

      if (isContinuation) {
        setMessages((prev) => {
          const updated = [...prev];
          if (updated.length > 0 && updated[updated.length - 1].role === 'assistant') {
            updated[updated.length - 1].content += `\n\n${res.data.response}`;
          }
          return updated;
        });
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', content: res.data.response }]);
      }

      setLastResponseIncomplete(!!res.data.isIncomplete);

      if (!currentConvId && res.data.conversationId) {
        setCurrentConvId(res.data.conversationId);
        loadConversations();
      }
    } catch (err) {
      console.error('AI Tutor request failed:', err);

      // Restore user message to input box if it wasn't a continuation
      if (!isContinuation) {
        setInput(savedInput || userMessage);
        setLastFailedMessage(userMessage);
      }

      const status = err.response?.status;
      const code = err.response?.data?.code;
      let errMsg = err.response?.data?.message;

      if (code === 'AI_NOT_CONFIGURED' || status === 503) {
        errMsg = errMsg || 'AI service is not configured on the backend. Please verify GROQ_API_KEY.';
      } else if (code === 'AI_RATE_LIMITED' || status === 429) {
        errMsg = 'The AI service is experiencing heavy traffic or daily rate limit. Please wait 30 seconds and retry.';
      } else if (code === 'AI_TIMEOUT' || status === 504 || err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        errMsg = 'This advanced academic question took longer than 90 seconds to process. Please retry or ask to break it into sub-steps.';
      } else if (!errMsg) {
        errMsg = 'The AI Tutor encountered a network or server issue. Please click retry below.';
      }

      setAiError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
      isSubmittingRef.current = false;
    }
  };

  const copyToClipboard = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const saveToNotes = async (content, idx) => {
    try {
      const userMsg = messages[idx - 1]?.content || 'AI Tutor Note';
      const title = userMsg.length > 50 ? `${userMsg.substring(0, 47)}...` : userMsg;
      await notesService.createNote({
        title,
        content,
        source: 'ai_tutor',
        tags: ['AI Tutor', 'Revision'],
        conversationId: currentConvId || undefined,
      });
      toast.success('Saved to Notes!');
    } catch {
      toast.error('Failed to save to Notes');
    }
  };

  const renderSidebarContent = (isDrawer = false) => (
    <>
      <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center gap-2">
        <button
          type="button"
          onClick={handleNewConversation}
          className="btn-primary flex-1 text-xs py-2.5 flex items-center justify-center gap-2 shadow-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          New Learning Chat
        </button>
        {isDrawer && (
          <button
            type="button"
            onClick={() => setHistoryDrawerOpen(false)}
            className="p-2 rounded-xl text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white hover:bg-gray-200/70 dark:hover:bg-gray-800 transition-colors flex-shrink-0"
            aria-label="Close Recent Chats"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin">
        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 px-2 py-1">Recent Chats</p>
        {conversations.length > 0 ? (
          conversations.map((c) => (
            <div
              key={c._id}
              onClick={() => selectConversation(c._id)}
              className={`flex items-center justify-between p-2.5 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                currentConvId === c._id
                  ? 'bg-primary-100 dark:bg-primary-950 text-primary-700 dark:text-primary-300 font-semibold'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0 truncate">
                <MessageSquare className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">{c.title || 'Academic Discussion'}</span>
              </div>
              <button
                type="button"
                onClick={(e) => handleDeleteConversation(e, c._id)}
                className="p-1 hover:text-red-500 rounded transition-colors flex-shrink-0"
                title="Delete chat"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        ) : (
          <p className="text-xs text-gray-400 text-center py-6">No previous conversations</p>
        )}
      </div>
    </>
  );

  return (
    <div className="relative flex w-full max-w-full min-w-0 h-[calc(100dvh-6.25rem)] sm:h-[calc(100dvh-7rem)] overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xl box-border">
      {/* Mobile / Tablet Overlay Backdrop (<= 1024px) */}
      {historyDrawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] min-[1025px]:hidden transition-opacity"
          onClick={() => setHistoryDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile / Tablet Slide-out Recent Chats Drawer (<= 1024px) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[80vw] max-w-[320px] flex flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 shadow-2xl transform transition-transform duration-300 ease-in-out min-[1025px]:hidden ${
          historyDrawerOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
        }`}
        aria-label="Recent Chats Drawer"
      >
        {renderSidebarContent(true)}
      </aside>

      {/* Desktop Sidebar (>= 1025px) */}
      <aside className="hidden min-[1025px]:flex w-72 flex-shrink-0 border-r border-gray-200 dark:border-gray-800 flex-col bg-gray-50/60 dark:bg-gray-950/40">
        {renderSidebarContent(false)}
      </aside>

      {/* Main Chat Interface */}
      <div className="flex-1 min-w-0 w-full flex flex-col h-full bg-white dark:bg-gray-900">
        {/* Top Header */}
        <div className="px-3 py-3 sm:p-3.5 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between gap-2 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setHistoryDrawerOpen(true)}
              className="min-[1025px]:hidden p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-colors flex-shrink-0"
              aria-label="Open Recent Chats"
              title="Recent Chats"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-primary-500/20 flex-shrink-0">
              <Brain className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate">EduNexa AI Tutor</h3>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800 flex-shrink-0">
                  Beginner → Advanced
                </span>
              </div>
              <p className="text-[11px] text-emerald-500 font-medium flex items-center gap-1 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" /> Active (Groq AI)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <span className="hidden sm:inline text-xs text-gray-500 font-medium">Language:</span>
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 hover:border-primary-400 transition-colors"
            >
              {language === 'en' ? 'English' : 'हिंदी (Hindi)'}
            </button>
          </div>
        </div>

        {/* Global Error Notice if active */}
        {aiError && (
          <div className="mx-4 mt-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 flex items-start justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-semibold">{aiError}</p>
                <p className="mt-0.5 text-gray-600 dark:text-gray-400">
                  Your question has been preserved. You can click retry below or modify your question.
                </p>
              </div>
            </div>
            {lastFailedMessage && (
              <button
                onClick={() => handleSend(null, lastFailedMessage)}
                className="btn-primary text-xs py-1 px-3 flex items-center gap-1.5 flex-shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                Retry
              </button>
            )}
          </div>
        )}

        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5 scrollbar-thin">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-primary-500/20">
                <Brain className="w-8 h-8" />
              </div>
              <div className="max-w-md">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  What would you like to master today?
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                  Ask simple definitions, intermediate architecture comparisons, or deep advanced problems with code, dry runs, matrices, and complexity proofs.
                </p>
              </div>

              {/* Sample Prompts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-xl w-full pt-2">
                {[
                  { title: 'Simple Question', text: 'What is Java?' },
                  { title: 'Intermediate OOP', text: 'Explain the difference between abstraction and encapsulation in Java with practical examples.' },
                  { title: 'Advanced DSA', text: 'Explain Dijkstra algorithm, dry run with a weighted graph, and analyze time complexity.' },
                  { title: 'Advanced OS', text: 'Explain Banker\'s Algorithm for deadlock avoidance with a numerical example.' },
                ].map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setInput(prompt.text);
                    }}
                    className="p-3 text-left bg-gray-50 dark:bg-gray-800/60 hover:bg-primary-50 dark:hover:bg-primary-950/40 border border-gray-100 dark:border-gray-800 rounded-xl transition-all group"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 block mb-1">
                      {prompt.title}
                    </span>
                    <span className="text-xs text-gray-700 dark:text-gray-300 block line-clamp-2">
                      "{prompt.text}"
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start items-start'}`}
              >
                {m.role === 'assistant' && (
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-primary-600 to-indigo-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                    <Brain className="w-4 h-4" />
                  </div>
                )}

                {m.role === 'user' ? (
                  <div className="min-w-0 max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-tr-sm px-4 py-3 text-sm bg-primary-600 text-white shadow-sm leading-relaxed whitespace-pre-wrap break-words">
                    {m.content}
                  </div>
                ) : (
                  <div className="min-w-0 flex-1 max-w-3xl space-y-2">
                    <div className="ai-markdown">
                      <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
                        {m.content}
                      </ReactMarkdown>
                    </div>

                    {/* Optional subtle action controls (Copy, Audio, Save) */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-gray-400">
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          onClick={() => copyToClipboard(m.content, idx)}
                          className="hover:text-primary-600 dark:hover:text-primary-400 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors inline-flex items-center gap-1 text-xs"
                          title="Copy answer"
                          aria-label="Copy answer"
                        >
                          {copiedIndex === idx ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>

                        {ttsState.messageIndex === idx && (ttsState.status === 'playing' || ttsState.status === 'paused') ? (
                          <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-primary-50 dark:bg-primary-950/50 border border-primary-200 dark:border-primary-800/60">
                            {ttsState.status === 'playing' ? (
                              <button
                                type="button"
                                onClick={pauseSpeech}
                                className="text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/50 p-1 rounded-md transition-all"
                                title="Pause Audio"
                                aria-label="Pause Audio"
                              >
                                <Pause className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={resumeSpeech}
                                className="text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/50 p-1 rounded-md transition-all"
                                title="Resume Audio"
                                aria-label="Resume Audio"
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={stopSpeech}
                              className="text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/60 p-1 rounded-md transition-all"
                              title="Stop Audio"
                              aria-label="Stop Audio"
                            >
                              <Square className="w-3 h-3 fill-current" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => speakText(m.content, idx)}
                            className="hover:text-primary-600 dark:hover:text-primary-400 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            title="Play Audio"
                            aria-label="Play Audio"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => saveToNotes(m.content, idx)}
                          className="hover:text-primary-600 dark:hover:text-primary-400 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors inline-flex items-center gap-1 text-xs"
                          title="Save answer to Notes"
                          aria-label="Save answer"
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline text-[11px] font-medium">Save</span>
                        </button>
                      </div>

                      {/* Continuation button if last response was truncated */}
                      {idx === messages.length - 1 && lastResponseIncomplete && (
                        <button
                          type="button"
                          onClick={() => handleSend(null, '', true)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/60 px-3 py-1.5 rounded-lg border border-primary-200 dark:border-primary-800 hover:bg-primary-100 transition-colors"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Continue Generating
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}

          {loading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-600 to-indigo-600 text-white flex items-center justify-center flex-shrink-0 animate-pulse">
                <Brain className="w-4 h-4" />
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl rounded-tl-none border border-gray-100 dark:border-gray-800 flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-primary-500 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-primary-500 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-primary-500 animate-bounce [animation-delay:0.4s]" />
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                  EduNexa AI Tutor is formulating your in-depth academic answer...
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={(e) => handleSend(e)} className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-gray-200 dark:border-gray-800 flex items-center gap-2 bg-white dark:bg-gray-900">
          <button
            type="button"
            onClick={toggleSpeech}
            className={`p-2.5 rounded-xl border flex-shrink-0 transition-colors ${
              isListening
                ? 'bg-red-500 text-white border-red-500 animate-pulse'
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 border-gray-200 dark:border-gray-700'
            }`}
            title="Voice input"
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'अपना प्रश्न यहां पूछें (जैसे: डिक्सट्रा एल्गोरिदम कैसे काम करता है?)...'
                : 'Ask any simple, intermediate, or advanced academic question...'
            }
            className="input text-sm flex-1 min-w-0"
            disabled={loading}
          />

          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="btn-primary p-2.5 rounded-xl flex-shrink-0 shadow-md shadow-primary-500/20 disabled:opacity-50"
            title="Send Question"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
