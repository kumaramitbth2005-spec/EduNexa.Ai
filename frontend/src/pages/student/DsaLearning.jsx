import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { dsaService, practiceService } from '../../services';
import {
  Terminal, CheckCircle2, Copy, Check, ArrowRight, ArrowLeft,
  HelpCircle, Eye, ExternalLink, Layers, Zap, BookOpen,
  Sparkles, FileText, ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';

const DSA_PREPARATION_STEPS = [
  { id: 1, short: 'Notes & Diagrams', title: 'Step 1: Handwritten Notes & Visual Breakdown' },
  { id: 2, short: 'Rules & Traps', title: 'Step 2: Complexity, Memory & Common Traps' },
  { id: 3, short: 'Code & Dry Run', title: 'Step 3: Multi-Language Code, Methods & Dry Run' },
  { id: 4, short: 'Pattern Recall', title: 'Step 4: Recognition Template & Quick Concept Check' },
  { id: 5, short: 'Practice & Master', title: 'Step 5: Guided LeetCode Queue & Mastery' },
];

const PDF_NOTE_MODULE_IDS = new Set([1, 2, 3, 4, 6, 7, 9, 11, 13]);

export default function DsaLearning() {
  const navigate = useNavigate();
  const [modules, setModules] = useState([]);
  const [selectedModuleId, setSelectedModuleId] = useState(2);
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [notesModule, setNotesModule] = useState(null);
  const [activeLang, setActiveLang] = useState('java'); // java, cpp, python, javascript
  const [loading, setLoading] = useState(true);
  const [topicLoading, setTopicLoading] = useState(false);
  const [userProgress, setUserProgress] = useState({});
  const [copiedCode, setCopiedCode] = useState(false);

  // Preparation Pattern Stepper state (1..5 or 'all' full notes view)
  const [prepStep, setPrepStep] = useState(1);
  const [showFullNotes, setShowFullNotes] = useState(false);
  const [revealedQuiz, setRevealedQuiz] = useState({});
  const [completedPrepSteps, setCompletedPrepSteps] = useState(() => {
    try {
      const saved = localStorage.getItem('edunexa_dsa_prep_steps');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('edunexa_dsa_prep_steps', JSON.stringify(completedPrepSteps));
    } catch {}
  }, [completedPrepSteps]);

  useEffect(() => {
    let active = true;
    import('../../data/dsaPdfNotes')
      .then((mod) => {
        if (active) setNotesModule(mod);
      })
      .catch(() => {});
    loadModules();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    loadTopics(selectedModuleId);
  }, [selectedModuleId, notesModule]);

  const richNotesMap = notesModule?.DSA_RICH_TOPIC_NOTES || {};
  const fallbackModulesList = notesModule?.DSA_FALLBACK_MODULES || [];

  const getLocalTopicsForModule = (modId) =>
    Object.values(richNotesMap)
      .filter((t) => Number(t.moduleId) === Number(modId) && t.title)
      .sort((a, b) => (a.order || 1) - (b.order || 1));

  const mergeWithRichNotes = (topicObj) => {
    if (!topicObj) return null;
    const rich = richNotesMap[topicObj.topicId];
    if (!rich) return topicObj;
    return {
      ...topicObj,
      ...rich,
    };
  };

  const loadModules = async () => {
    try {
      setLoading(true);
      const res = await dsaService.getModules();
      const apiMods = res.data.modules || [];
      setModules(apiMods.length > 0 ? apiMods : fallbackModulesList);
    } catch {
      setModules(fallbackModulesList);
    } finally {
      setLoading(false);
    }
  };

  const loadTopics = async (modId) => {
    try {
      setTopicLoading(true);
      const res = await dsaService.getTopics({ moduleId: modId });
      const apiTopics = res.data.topics || [];
      setUserProgress(res.data.userProgress || {});

      // Merge DB topics with any local PDF notes topics so notes are always available
      const seenIds = new Set(apiTopics.map((t) => t.topicId));
      const mergedList = [
        ...apiTopics.map((t) => mergeWithRichNotes(t)),
        ...getLocalTopicsForModule(modId).filter((lt) => !seenIds.has(lt.topicId)),
      ].sort((a, b) => (a.order || 1) - (b.order || 1));

      setTopics(mergedList);
      if (mergedList.length > 0) {
        loadTopicDetail(mergedList[0].topicId, mergedList[0]);
      } else {
        setSelectedTopic(null);
      }
    } catch {
      const localList = getLocalTopicsForModule(modId);
      setTopics(localList);
      if (localList.length > 0) {
        setSelectedTopic(mergeWithRichNotes(localList[0]));
      } else {
        setSelectedTopic(null);
      }
    } finally {
      setTopicLoading(false);
    }
  };

  const loadTopicDetail = async (topicId, localFallbackTopic = null) => {
    setPrepStep(1);
    setShowFullNotes(false);
    setRevealedQuiz({});

    try {
      const res = await dsaService.getTopicDetail(topicId);
      const enriched = mergeWithRichNotes(res.data.topic);
      setSelectedTopic(enriched);
      if (enriched?.title) {
        practiceService.trackTopicActivity({
          topic: enriched.title,
          subject: `DSA – ${enriched.moduleTitle || 'Algorithms'}`,
          action: 'studied',
        }).catch(() => {});
      }
      if (res.data.progress) {
        setUserProgress((prev) => ({
          ...prev,
          [topicId]: res.data.progress,
        }));
      }
    } catch {
      const fallback = localFallbackTopic || richNotesMap[topicId] || topics.find((t) => t.topicId === topicId);
      if (fallback) {
        setSelectedTopic(mergeWithRichNotes(fallback));
      } else {
        toast.error('Could not load topic details');
      }
    }
  };

  const toggleCompleted = async (topicId, currentStatus) => {
    try {
      const newStatus = !currentStatus;
      await dsaService.updateProgress(topicId, { completed: newStatus });
      setUserProgress((prev) => ({
        ...prev,
        [topicId]: { ...(prev[topicId] || {}), completed: newStatus },
      }));
      toast.success(newStatus ? 'Topic completed! Added to your study streak.' : 'Marked as uncompleted');
      loadModules();
    } catch {
      // Save locally if offline/unauthenticated while still notifying user cleanly
      const newStatus = !currentStatus;
      setUserProgress((prev) => ({
        ...prev,
        [topicId]: { ...(prev[topicId] || {}), completed: newStatus },
      }));
      toast.success(newStatus ? 'Topic marked completed locally.' : 'Marked as uncompleted');
    }
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
    toast.success('Code copied to clipboard!');
  };

  const markPrepStepDoneAndAdvance = (topicId, currentStep) => {
    setCompletedPrepSteps((prev) => ({
      ...prev,
      [topicId]: { ...(prev[topicId] || {}), [currentStep]: true },
    }));
    if (currentStep < 5) {
      setPrepStep(currentStep + 1);
    }
  };

  const toggleQuizAnswer = (key) => {
    setRevealedQuiz((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Enrich active topic dynamically as soon as notesModule finishes loading
  const viewTopic = useMemo(() => mergeWithRichNotes(selectedTopic), [selectedTopic, notesModule]);

  // Active topic's default or explicit preparation pattern
  const activePatternMeta = useMemo(() => {
    if (!viewTopic) return null;
    if (viewTopic.preparationPattern) return viewTopic.preparationPattern;
    return {
      ruleTitle: `${viewTopic.title} — Preparation Blueprint`,
      template: viewTopic.syntaxAndOperations || '1) Review Concept & Complexity -> 2) Trace Dry Run -> 3) Implement Clean Code -> 4) Solve Practice Questions',
      recallQuiz: (viewTopic.interviewQuestions || []).map((iq) => ({
        q: iq.question,
        a: iq.hint || 'Analyze brute-force complexity first, then apply the optimal data structure.',
      })),
    };
  }, [viewTopic]);

  const activeStepMap = viewTopic ? completedPrepSteps[viewTopic.topicId] || {} : {};
  const completedStepsCount = DSA_PREPARATION_STEPS.filter((s) => activeStepMap[s.id]).length;

  const showStepSection = (stepNumber) => showFullNotes || prepStep === stepNumber;

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl w-full min-w-0 pb-12">
      {/* Header */}
      <div className="min-w-0">
        <h1 className="page-title flex items-center gap-2 flex-wrap">
          <Terminal className="w-6 h-6 text-primary-500 flex-shrink-0" />
          <span>DSA Mastery &amp; Problem-Solving Studio</span>
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Structured 14-module roadmap with handwritten PDF study notes, guided 5-step Preparation Pattern, Java/C++/Python/JS code &amp; LeetCode practice
        </p>
      </div>

      {/* 14 Modules Grid Selector */}
      <div className="card p-3 sm:p-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
            14-Stage Learning Roadmap
          </h3>
          <span className="text-[11px] text-primary-600 dark:text-primary-400 font-semibold flex items-center gap-1">
            <FileText className="w-3.5 h-3.5" /> Modules badged with PDF include structured handwritten notes
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
          {modules.map((mod) => {
            const isSelected = selectedModuleId === mod.id;
            const hasPdfNotes = PDF_NOTE_MODULE_IDS.has(Number(mod.id));
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setSelectedModuleId(mod.id)}
                className={`p-2.5 sm:p-3 rounded-xl border text-left transition-all min-w-0 ${
                  isSelected
                    ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-950/40 shadow-sm'
                    : 'border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-xs font-bold text-gray-400">
                  <span>M{mod.id}</span>
                  <div className="flex items-center gap-1">
                    {hasPdfNotes && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-primary-100 dark:bg-primary-900/70 text-primary-700 dark:text-primary-300 font-bold">
                        Notes
                      </span>
                    )}
                    {mod.progressPercent > 0 && (
                      <span className="text-[10px] text-emerald-500 font-semibold">{mod.progressPercent}%</span>
                    )}
                  </div>
                </div>
                <h4 className="text-xs font-bold text-gray-900 dark:text-white mt-1 line-clamp-1 leading-snug">
                  {mod.title.replace(/^Module \d+:\s*/, '')}
                </h4>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Learning Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 min-w-0">
        {/* Left Column: Topics in Current Module */}
        <div className="lg:col-span-4 min-w-0 space-y-3">
          <div className="card p-4 space-y-3 min-w-0">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white break-words">
              {modules.find((m) => m.id === selectedModuleId)?.title || `Module ${selectedModuleId}`}
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              {modules.find((m) => m.id === selectedModuleId)?.description}
            </p>

            {topicLoading ? (
              <div className="py-4 text-xs text-gray-400">Loading module notes...</div>
            ) : topics.length === 0 ? (
              <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800/60 text-xs text-gray-500">
                Select Modules M1, M2, M3, M4, M6, M7, M9, M11, or M13 for ready PDF notes &amp; guided preparation patterns.
              </div>
            ) : (
              <div className="space-y-1.5 pt-2">
                {topics.map((t) => {
                  const isActive = viewTopic?.topicId === t.topicId;
                  const isCompleted = userProgress[t.topicId]?.completed;
                  const hasRichPdf = !!richNotesMap[t.topicId]?.pdfSourceTag;

                  return (
                    <button
                      key={t.topicId}
                      type="button"
                      onClick={() => loadTopicDetail(t.topicId, t)}
                      className={`w-full p-2.5 rounded-lg text-left text-xs transition-all flex items-center justify-between gap-2 min-w-0 ${
                        isActive
                          ? 'bg-primary-600 text-white font-semibold shadow-md'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        {isCompleted ? (
                          <CheckCircle2 className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-white' : 'text-emerald-500'}`} />
                        ) : (
                          <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isActive ? 'bg-white' : 'bg-gray-400'}`} />
                        )}
                        <span className="truncate">{t.title}</span>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {hasRichPdf && (
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                            isActive ? 'bg-white/25 text-white' : 'bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-300'
                          }`}>
                            PDF
                          </span>
                        )}
                        <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase ${
                          isActive ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                        }`}>
                          {t.difficulty}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Guided Preparation Pattern Topic Viewer */}
        <div className="lg:col-span-8 min-w-0">
          {viewTopic ? (
            <div className="card p-4 sm:p-6 md:p-8 space-y-6 min-w-0">
              {/* Topic Header & Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100 dark:border-gray-800 min-w-0">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-primary-600 bg-primary-50 dark:bg-primary-950 px-2 py-0.5 rounded">
                      {viewTopic.moduleTitle}
                    </span>
                    {viewTopic.pdfSourceTag && (
                      <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/70 px-2 py-0.5 rounded">
                        {viewTopic.pdfSourceTag}
                      </span>
                    )}
                    <span className="text-xs text-gray-400 capitalize">
                      • {viewTopic.difficulty} Level
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white mt-1.5 break-words">
                    {viewTopic.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2 flex-wrap flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate(`/practice?topic=${encodeURIComponent(viewTopic.title)}`)}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    AI Practice
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCompleted(viewTopic.topicId, userProgress[viewTopic.topicId]?.completed)}
                    className={`btn-primary text-xs px-4 py-2 flex items-center gap-2 shadow-sm ${
                      userProgress[viewTopic.topicId]?.completed ? 'bg-emerald-600 hover:bg-emerald-700' : ''
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    {userProgress[viewTopic.topicId]?.completed ? 'Completed' : 'Mark Completed'}
                  </button>
                </div>
              </div>

              {/* ── GUIDED 5-STEP PREPARATION PATTERN CONTROLLER ───────────────── */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-gradient-to-r from-primary-50/80 to-indigo-50/80 dark:from-primary-950/40 dark:to-indigo-950/40 border border-primary-200/60 dark:border-primary-800/50 space-y-3 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-primary-700 dark:text-primary-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Structured Preparation Pattern ({completedStepsCount}/5 Steps Done)
                    </span>
                    <p className="text-[11px] text-gray-600 dark:text-gray-400 mt-0.5">
                      Follow Steps 1 → 5 sequentially for complete mastery, or switch to Full Notes view for fast revision.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFullNotes((v) => !v)}
                    className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 self-start sm:self-auto flex-shrink-0"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    {showFullNotes ? 'Switch to Guided Pattern' : 'View All Steps Together'}
                  </button>
                </div>

                {/* Clickable Stepper Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 sm:gap-2">
                  {DSA_PREPARATION_STEPS.map((st) => {
                    const active = !showFullNotes && prepStep === st.id;
                    const done = !!activeStepMap[st.id];
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setShowFullNotes(false);
                          setPrepStep(st.id);
                        }}
                        className={`p-2 rounded-lg border text-left transition-all text-xs min-w-0 ${
                          active
                            ? 'border-primary-600 bg-primary-600 text-white shadow-sm font-bold'
                            : done
                            ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 font-semibold'
                            : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:border-primary-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 text-[10px]">
                          <span>Step {st.id}</span>
                          {done && <CheckCircle2 className="w-3 h-3 flex-shrink-0" />}
                        </div>
                        <p className="truncate mt-0.5">{st.short}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ── STEP 1: HANDWRITTEN NOTES, OVERVIEW & VISUAL DIAGRAMS ──────── */}
              {showStepSection(1) && (
                <div className="space-y-7 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-primary-600">
                    <span>Step 1 of 5 • Handwritten Notes &amp; Concept Breakdown</span>
                  </div>

                  {/* Quick Section Jump Pills for Fast Navigation */}
                  {viewTopic.visualNotes && viewTopic.visualNotes.some((b) => b.id) && (
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700/70 space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                        Quick Jump to Notes Sections:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {viewTopic.visualNotes
                          .filter((b) => b.id)
                          .map((b) => (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => document.getElementById(b.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-primary-600 dark:text-primary-400 hover:bg-primary-600 hover:text-white transition-colors"
                            >
                              {b.heading.replace(/Section \d+:\s*/, '').replace(/\s*\(Page.*\)/, '')}
                            </button>
                          ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <h3 className="font-bold text-gray-900 dark:text-white text-base">Topic Overview &amp; Interview Motivation</h3>
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-7 whitespace-pre-line">{viewTopic.overview}</p>
                    <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/40 text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-7 whitespace-pre-line">
                      <strong className="block mb-1">Why it matters for interviews:</strong>
                      {viewTopic.importance}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-bold text-gray-900 dark:text-white text-base">Structured Concept Notes (English &amp; Hindi)</h3>
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-7 whitespace-pre-line">{viewTopic.conceptEnglish}</p>
                    {viewTopic.conceptHindi && (
                      <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800 text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-7 whitespace-pre-line">
                        <strong className="text-primary-600 block mb-1">हिंदी नोट्स:</strong>
                        {viewTopic.conceptHindi}
                      </div>
                    )}
                  </div>

                  {/* Visual Diagrams / Memory Layouts / Loop Traces / Line Lists from PDF */}
                  {viewTopic.visualNotes && viewTopic.visualNotes.map((block, bIdx) => (
                    <div key={bIdx} id={block.id} className="space-y-4 pt-2 border-t border-gray-100 dark:border-gray-800 min-w-0 scroll-mt-4">
                      <h4 className="font-extrabold text-sm sm:text-base text-gray-900 dark:text-white">{block.heading}</h4>

                      {block.kind === 'split-cards' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {block.cards.map((card, cIdx) => (
                            <div
                              key={cIdx}
                              className={`p-4 sm:p-5 rounded-xl border min-w-0 ${
                                card.color === 'indigo'
                                  ? 'bg-indigo-50/50 dark:bg-indigo-950/25 border-indigo-200 dark:border-indigo-800/50'
                                  : 'bg-primary-50/50 dark:bg-primary-950/25 border-primary-200 dark:border-primary-800/50'
                              }`}
                            >
                              <h5 className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white mb-3">
                                {card.title}
                              </h5>
                              <div className="space-y-2.5 text-xs sm:text-[13px] text-gray-800 dark:text-gray-200 leading-relaxed">
                                {card.items.map((item, iIdx) =>
                                  item === '---' ? (
                                    <hr key={iIdx} className="border-gray-200/80 dark:border-gray-700/80 my-2" />
                                  ) : (
                                    <p key={iIdx} className="break-words font-mono leading-6">
                                      {item}
                                    </p>
                                  )
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {block.kind === 'loop-traces' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {block.examples.map((ex, eIdx) => {
                            const badgeStyle =
                              ex.badgeColor === 'rose'
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                                : ex.badgeColor === 'amber'
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                                : ex.badgeColor === 'primary'
                                ? 'bg-primary-100 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300 border-primary-200 dark:border-primary-800'
                                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';

                            return (
                              <div key={eIdx} className="card p-4 space-y-3 min-w-0 flex flex-col justify-between">
                                <div className="space-y-3 min-w-0">
                                  <h5 className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white">
                                    {ex.label}
                                  </h5>
                                  <pre className="p-3 rounded-lg bg-gray-950 text-emerald-400 font-mono text-xs overflow-x-auto max-w-full leading-6">
                                    {ex.code}
                                  </pre>
                                  <div>
                                    <span className={`inline-block px-2.5 py-1 rounded-md text-xs font-bold border ${badgeStyle}`}>
                                      {ex.result}
                                    </span>
                                  </div>
                                  <div className="space-y-2 pt-1">
                                    {ex.notes.map((n, nIdx) => (
                                      <p key={nIdx} className="text-xs text-gray-600 dark:text-gray-300 leading-6">
                                        • {n}
                                      </p>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {block.kind === 'line-list' && (
                        <div className="space-y-4">
                          {block.items.map((group, gIdx) => (
                            <div key={gIdx} className="card p-4 sm:p-5 space-y-3 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-100 dark:bg-primary-900/60 text-primary-700 dark:text-primary-300">
                                  {group.badge}
                                </span>
                                <h5 className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white">
                                  {group.title}
                                </h5>
                              </div>
                              <div className="space-y-2.5 divide-y divide-gray-100 dark:divide-gray-800/80">
                                {group.lines.map((line, lIdx) => (
                                  <p
                                    key={lIdx}
                                    className="pt-2 first:pt-0 font-mono text-xs sm:text-[13px] text-gray-800 dark:text-gray-200 leading-6 whitespace-pre-wrap break-words"
                                  >
                                    {line}
                                  </p>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {block.kind === 'key-value-table' && (
                        <div className="overflow-x-auto max-w-full rounded-xl border border-gray-200 dark:border-gray-800">
                          <table className="w-full min-w-[540px] text-left text-xs border-collapse">
                            <thead className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                              <tr>
                                {block.headers.map((h, hIdx) => (
                                  <th key={hIdx} className="p-3 font-bold border-b border-gray-200 dark:border-gray-700">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 bg-white dark:bg-gray-900">
                              {block.rows.map((r, rIdx) => (
                                <tr key={rIdx} className="hover:bg-gray-50/60 dark:hover:bg-gray-800/40">
                                  {r.map((cell, cellIdx) => (
                                    <td
                                      key={cellIdx}
                                      className={`p-3 align-top leading-6 whitespace-pre-line ${
                                        cellIdx === 0 ? 'font-mono font-bold text-primary-600 dark:text-primary-400' : 'text-gray-700 dark:text-gray-300'
                                      }`}
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* ── STEP 2: COMPLEXITY MATRIX, SYNTAX & COMMON TRAPS ────────────── */}
              {showStepSection(2) && (
                <div className="space-y-6 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-primary-600">
                    <span>Step 2 of 5 • Complexity Guarantees &amp; Edge-Case Traps</span>
                  </div>

                  {viewTopic.complexity && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="card p-3 bg-gray-50 dark:bg-gray-800/50 min-w-0">
                        <span className="text-[11px] text-gray-400 font-semibold uppercase">Time Complexity</span>
                        <p className="text-sm font-bold text-primary-600 mt-1 break-words">{viewTopic.complexity.time}</p>
                      </div>
                      <div className="card p-3 bg-gray-50 dark:bg-gray-800/50 min-w-0">
                        <span className="text-[11px] text-gray-400 font-semibold uppercase">Space / Aux Space</span>
                        <p className="text-sm font-bold text-indigo-600 mt-1 break-words">{viewTopic.complexity.space}</p>
                      </div>
                      <div className="card p-3 bg-gray-50 dark:bg-gray-800/50 min-w-0">
                        <span className="text-[11px] text-gray-400 font-semibold uppercase">Best Case (Ω)</span>
                        <p className="text-sm font-bold text-emerald-600 mt-1 break-words">{viewTopic.complexity.bestCase || 'O(1)'}</p>
                      </div>
                      <div className="card p-3 bg-gray-50 dark:bg-gray-800/50 min-w-0">
                        <span className="text-[11px] text-gray-400 font-semibold uppercase">Worst Case (Big-O)</span>
                        <p className="text-sm font-bold text-rose-600 mt-1 break-words">{viewTopic.complexity.worstCase || viewTopic.complexity.time}</p>
                      </div>
                    </div>
                  )}

                  {viewTopic.syntaxAndOperations && (
                    <div className="space-y-2">
                      <h3 className="font-bold text-sm text-gray-900 dark:text-white">Core Syntax &amp; Rules Summary</h3>
                      <pre className="p-3.5 rounded-xl bg-gray-900 text-amber-300 font-mono text-xs overflow-x-auto max-w-full leading-relaxed">
                        {viewTopic.syntaxAndOperations}
                      </pre>
                    </div>
                  )}

                  {viewTopic.commonMistakes && viewTopic.commonMistakes.length > 0 && (
                    <div className="card p-4 space-y-2 border-l-4 border-l-rose-500">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-rose-600">
                        Common Pitfalls &amp; Exam Traps to Avoid
                      </h4>
                      <ul className="space-y-1.5 text-xs text-gray-700 dark:text-gray-300 list-disc list-inside">
                        {viewTopic.commonMistakes.map((m, i) => (
                          <li key={i} className="leading-relaxed">{m}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* ── STEP 3: IMPLEMENTATION CODE, LINE-BY-LINE & DRY RUN ─────────── */}
              {showStepSection(3) && (
                <div className="space-y-6 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-primary-600">
                    <span>Step 3 of 5 • Executable Code &amp; Step-by-Step Dry Run</span>
                  </div>

                  {/* Multi-Language Code Block */}
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h3 className="font-bold text-gray-900 dark:text-white text-base">Implementation Code</h3>
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex flex-wrap rounded-lg bg-gray-100 dark:bg-gray-800 p-1 text-xs">
                          {[
                            { id: 'java', label: 'Java (Primary)' },
                            { id: 'cpp', label: 'C++' },
                            { id: 'python', label: 'Python' },
                            { id: 'javascript', label: 'JS' },
                          ].map((lang) => (
                            <button
                              key={lang.id}
                              type="button"
                              onClick={() => setActiveLang(lang.id)}
                              className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                                activeLang === lang.id
                                  ? 'bg-white dark:bg-gray-700 text-primary-600 shadow-sm'
                                  : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
                              }`}
                            >
                              {lang.label}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => copyCode(viewTopic.codeImplementations?.[activeLang] || '')}
                          className="btn-secondary text-xs p-2 flex items-center gap-1"
                          title="Copy code"
                        >
                          {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <pre className="p-4 rounded-xl bg-gray-950 text-emerald-400 font-mono text-xs overflow-x-auto max-w-full leading-relaxed shadow-lg">
                      {viewTopic.codeImplementations?.[activeLang] || '// Implementation in progress'}
                    </pre>
                  </div>

                  {/* Line-by-Line Breakdown */}
                  {viewTopic.lineByLineExplanation && viewTopic.lineByLineExplanation.length > 0 && (
                    <div className="space-y-2.5">
                      <h3 className="font-bold text-gray-900 dark:text-white text-base">Line-by-Line Breakdown</h3>
                      <div className="space-y-2">
                        {viewTopic.lineByLineExplanation.map((item, idx) => (
                          <div key={idx} className="p-3 rounded-lg border border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 text-xs min-w-0">
                            <code className="font-mono text-primary-600 dark:text-primary-400 font-bold bg-primary-50 dark:bg-primary-950/60 px-2 py-1 rounded sm:w-1/3 break-all">
                              {item.lineOrBlock}
                            </code>
                            <span className="text-gray-600 dark:text-gray-300 flex-1 leading-relaxed">{item.explanation}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dry Run Table */}
                  {viewTopic.dryRun && viewTopic.dryRun.steps && viewTopic.dryRun.steps.length > 0 && (
                    <div className="space-y-3 min-w-0">
                      <h3 className="font-bold text-gray-900 dark:text-white text-base">Step-by-Step Dry Run</h3>
                      <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs font-mono text-gray-700 dark:text-gray-300 break-words">
                        Input: <strong>{viewTopic.dryRun.input}</strong>
                      </div>
                      <div className="overflow-x-auto max-w-full rounded-lg border border-gray-200 dark:border-gray-800">
                        <table className="w-full min-w-[480px] text-left text-xs">
                          <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500">
                            <tr>
                              <th className="p-2.5">Step</th>
                              <th className="p-2.5">State / Condition</th>
                              <th className="p-2.5">Explanation</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {viewTopic.dryRun.steps.map((st, i) => (
                              <tr key={i}>
                                <td className="p-2.5 font-bold text-primary-600">{st.step || i + 1}</td>
                                <td className="p-2.5 font-mono text-gray-800 dark:text-gray-200">{st.state}</td>
                                <td className="p-2.5 text-gray-600 dark:text-gray-400">{st.explanation}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {viewTopic.dryRun.output && (
                        <p className="text-xs text-emerald-600 font-semibold">Output: {viewTopic.dryRun.output}</p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ── STEP 4: RECOGNITION PATTERN & INTERACTIVE CONCEPT CHECK ──────── */}
              {showStepSection(4) && activePatternMeta && (
                <div className="space-y-6 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-primary-600">
                    <span>Step 4 of 5 • Pattern Recognition &amp; Self-Check Recall</span>
                  </div>

                  <div className="card p-4 sm:p-5 bg-primary-50/60 dark:bg-primary-950/30 border border-primary-200 dark:border-primary-800/60 space-y-2.5">
                    <h3 className="font-extrabold text-sm sm:text-base text-primary-800 dark:text-primary-200">
                      {activePatternMeta.ruleTitle}
                    </h3>
                    <p className="text-xs sm:text-sm font-mono text-gray-800 dark:text-gray-200 break-words leading-7 whitespace-pre-line">
                      {activePatternMeta.template}
                    </p>
                  </div>

                  {activePatternMeta.recallQuiz && activePatternMeta.recallQuiz.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                        <HelpCircle className="w-4 h-4 text-primary-500" />
                        Interactive Self-Check Quiz (Test Understanding Before Coding)
                      </h4>
                      <div className="space-y-2.5">
                        {activePatternMeta.recallQuiz.map((item, qIdx) => {
                          const qKey = `${viewTopic.topicId}-${qIdx}`;
                          const open = !!revealedQuiz[qKey];
                          return (
                            <div key={qIdx} className="card p-3.5 sm:p-4 space-y-2">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <p className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white">
                                  Q{qIdx + 1}: {item.q}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => toggleQuizAnswer(qKey)}
                                  className="btn-secondary text-xs py-1 px-2.5 flex items-center gap-1 self-start sm:self-auto flex-shrink-0"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  {open ? 'Hide Answer' : 'Reveal Answer'}
                                </button>
                              </div>
                              {open && (
                                <p className="text-xs sm:text-sm text-emerald-700 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 rounded-lg border border-emerald-200/70 dark:border-emerald-800/50 leading-6 whitespace-pre-line">
                                  {item.a}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ── STEP 5: GUIDED PRACTICE QUEUE & MASTERY COMPLETION ────────────── */}
              {showStepSection(5) && (
                <div className="space-y-6 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-primary-600">
                    <span>Step 5 of 5 • LeetCode Practice Queue &amp; Topic Mastery</span>
                  </div>

                  {viewTopic.practiceProblems && viewTopic.practiceProblems.length > 0 && (
                    <div className="card p-4 sm:p-5 space-y-3 border-l-4 border-l-primary-500">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-primary-600">
                        Recommended Practice Queue (Easy → Hard)
                      </h4>
                      <div className="space-y-2">
                        {viewTopic.practiceProblems.map((prob, i) => (
                          <div key={i} className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                              <span className="font-bold text-gray-900 dark:text-white">{prob.title}</span>
                              {prob.platform && <span className="text-[11px] text-gray-400">({prob.platform})</span>}
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                prob.difficulty === 'Easy'
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                  : prob.difficulty === 'Medium'
                                  ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                                  : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              }`}>
                                {prob.difficulty}
                              </span>
                            </div>
                            {prob.link && (
                              <a
                                href={prob.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-primary text-xs py-1 px-2.5 flex items-center gap-1"
                              >
                                Solve <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {viewTopic.summary && (
                    <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-800/50 text-xs text-emerald-900 dark:text-emerald-200 space-y-2">
                      <p><strong>Key Takeaway:</strong> {viewTopic.summary}</p>
                      {viewTopic.nextSteps && viewTopic.nextSteps.length > 0 && (
                        <p className="text-[11px] opacity-85 flex items-center gap-1">
                          <ChevronRight className="w-3.5 h-3.5" /> Next recommended: {viewTopic.nextSteps.join(' • ')}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Guided Stepper Footer Navigation */}
              {!showFullNotes && (
                <div className="pt-5 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                  <button
                    type="button"
                    disabled={prepStep === 1}
                    onClick={() => setPrepStep((s) => Math.max(1, s - 1))}
                    className="btn-secondary text-xs px-4 py-2 flex items-center justify-center gap-1.5 disabled:opacity-40"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Previous Step
                  </button>

                  {prepStep < 5 ? (
                    <button
                      type="button"
                      onClick={() => markPrepStepDoneAndAdvance(viewTopic.topicId, prepStep)}
                      className="btn-primary text-xs px-5 py-2 flex items-center justify-center gap-1.5"
                    >
                      Complete Step {prepStep} &amp; Next <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        markPrepStepDoneAndAdvance(viewTopic.topicId, 5);
                        if (!userProgress[viewTopic.topicId]?.completed) {
                          toggleCompleted(viewTopic.topicId, false);
                        } else {
                          toast.success('All 5 Preparation Pattern steps completed!');
                        }
                      }}
                      className="btn-primary text-xs px-5 py-2 flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Finish Topic Preparation
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="card p-8 sm:p-12 text-center text-sm text-gray-500">
              Select any topic from the module roadmap to begin the interactive 5-step Preparation Pattern.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
