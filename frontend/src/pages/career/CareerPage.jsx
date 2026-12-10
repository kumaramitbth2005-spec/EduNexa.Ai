import React, { useState, useEffect, useMemo } from 'react';
import ProgressBar from '../../components/ui/ProgressBar';
import {
  ARRAY_CORE_PATTERNS,
  PATTERN_STUDY_NOTES,
  TOP_50_CATEGORIES,
  TCS_ROLE_DIFFICULTY,
  TOP_50_WEEKLY_PLAN,
  TCS_QUESTIONS,
  INFOSYS_QUESTIONS,
  COMPANY_SHEET_COLUMNS,
  COMPANY_SHEET_TIERS,
  COMPANY_SHEET_ROWS,
} from '../../data/careerPrepData';
import {
  Briefcase, CheckCircle2, ChevronDown, ChevronUp, ExternalLink,
  Code2, Users, Building2, BookOpen, Layers, Search, Sparkles,
  Target, Filter, X, ArrowUpRight, Flame, Check, Landmark, Clock, Table2
} from 'lucide-react';

const DSA_TOPICS = [
  { id: 'arrays', name: 'Arrays & Two Pointers', total: 15, difficulty: 'Easy-Medium' },
  { id: 'strings', name: 'Strings & HashMaps', total: 12, difficulty: 'Easy' },
  { id: 'linkedlist', name: 'Linked Lists & Pointers', total: 10, difficulty: 'Medium' },
  { id: 'stacks_queues', name: 'Stacks, Queues & Monotonic', total: 10, difficulty: 'Medium' },
  { id: 'trees', name: 'Binary Trees & BSTs', total: 18, difficulty: 'Medium-Hard' },
  { id: 'graphs', name: 'Graphs (BFS, DFS, Dijkstra)', total: 16, difficulty: 'Hard' },
  { id: 'dp', name: 'Dynamic Programming (1D & 2D)', total: 20, difficulty: 'Hard' },
  { id: 'sorting_searching', name: 'Binary Search & Sorting', total: 10, difficulty: 'Medium' },
];

const TECHNICAL_QUESTIONS = [
  {
    topic: 'Core Computer Networks',
    q: 'Explain the 3-Way Handshake in TCP and why 2-way is insufficient.',
    a: 'TCP utilizes SYN, SYN-ACK, and ACK. Three steps are mandatory to establish both sequence numbers bidirectionally and confirm both the client and server can receive and transmit. A two-way handshake leaves the server vulnerable to half-open connections caused by delayed duplicate packets.',
  },
  {
    topic: 'Operating Systems',
    q: 'What are the 4 Coffman conditions for Deadlock, and how to break them?',
    a: '1. Mutual Exclusion, 2. Hold and Wait, 3. No Preemption, 4. Circular Wait. Breaking Circular Wait via strict total resource ordering is the most practical real-world prevention technique.',
  },
  {
    topic: 'Database Management Systems',
    q: 'Explain ACID properties with a banking debit/credit example.',
    a: 'Atomicity: Money debited from Account A MUST credit Account B or entirely rollback. Consistency: Total bank balance remains valid. Isolation: Concurrent transfers cannot see intermediate balances. Durability: Once committed, records survive system reboot.',
  },
  {
    topic: 'System Design',
    q: 'How does Horizontal Scaling differ from Vertical Scaling?',
    a: 'Vertical scaling (scaling up) means adding more RAM/CPU to an existing machine (hits physical limits). Horizontal scaling (scaling out) adds more commodity nodes behind a load balancer (the cloud standard).',
  },
];

const HR_QUESTIONS = [
  {
    q: 'Tell me about yourself and your technical passion.',
    a: 'Structure using Present, Past, Future. Focus on real applications you built, university coursework milestones, and why you are excited to solve distributed or full-stack challenges.',
  },
  {
    q: 'Describe a challenging bug or team conflict you resolved.',
    a: 'Use the STAR method (Situation, Task, Action, Result). Highlight evidence-based debugging, active listening with teammates, and measurable project impact.',
  },
  {
    q: 'Why do you want to join our organization?',
    a: 'Discuss their recent tech blog posts, engineering culture, open-source work, and how your current skills align with their product roadmap.',
  },
];

const EXTERNAL_JOBS = [
  {
    role: 'Software Development Engineer - Intern',
    company: 'Google Careers (Global Opportunities)',
    type: 'Internship',
    location: 'Bangalore / Remote',
    url: 'https://careers.google.com',
    source: 'Verified External Portal',
  },
  {
    role: 'Graduate Software Engineer (2026 Batch)',
    company: 'Microsoft Careers',
    type: 'Full-Time',
    location: 'Hyderabad / Noida',
    url: 'https://careers.microsoft.com',
    source: 'Verified External Portal',
  },
  {
    role: 'Full-Stack Developer Trainee',
    company: 'Infosys Springboard Opportunities',
    type: 'Full-Time',
    location: 'Pune / Bangalore',
    url: 'https://careers.infosys.com',
    source: 'Verified External Portal',
  },
];

const DIFF_STYLES = {
  EASY: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60',
  MEDIUM: 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800/60',
  HARD: 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 border-rose-200 dark:border-rose-800/60',
};

const MATRIX_TO_ZIP_ID = {
  'HCL Technologies': 'hcl',
  Paytm: 'paytm',
  Google: 'google',
  Facebook: 'meta',
  Amazon: 'amazon',
  Microsoft: 'microsoft',
  Apple: 'apple',
  Netflix: 'netflix',
  Adobe: 'adobe',
  LinkedIn: 'linkedin',
  Atlassian: 'atlassian',
};

export default function CareerPage() {
  const [activeTab, setActiveTab] = useState('companies'); // companies, patterns, top50, dsa, interview, jobs
  const [selectedCompany, setSelectedCompany] = useState('tcs'); // 'tcs' | 'infosys'
  const [companyTopic, setCompanyTopic] = useState('');
  const [companyDifficulty, setCompanyDifficulty] = useState(''); // '' | 'EASY' | 'MEDIUM' | 'HARD'
  const [companySearch, setCompanySearch] = useState('');
  const [groupByDifficulty, setGroupByDifficulty] = useState(true);
  const [expandedSimilarKey, setExpandedSimilarKey] = useState(null);

  const [selectedPatternId, setSelectedPatternId] = useState(ARRAY_CORE_PATTERNS[0].id);
  const [selectedTop50Id, setSelectedTop50Id] = useState(TOP_50_CATEGORIES[0].id);
  const [companyFeature, setCompanyFeature] = useState('explorer'); // 'explorer' | 'matrix'
  const [companyDirTier, setCompanyDirTier] = useState('all'); // 'all' | 'tier1' | 'tier2' | 'tier3'
  const [companyDirSearch, setCompanyDirSearch] = useState('');

  // Company-Wise LeetCode Explorer (lazy-loaded on demand when opening Company tab)
  const [zipModule, setZipModule] = useState(null);
  const [selectedZipCompanyId, setSelectedZipCompanyId] = useState('google');
  const [zipTimeframeBit, setZipTimeframeBit] = useState(0); // 0 = all, 1/2/4/8
  const [zipDifficulty, setZipDifficulty] = useState(''); // '' | 'EASY' | 'MEDIUM' | 'HARD'
  const [zipTopic, setZipTopic] = useState('');
  const [zipSearch, setZipSearch] = useState('');
  const [zipGroupByDiff, setZipGroupByDiff] = useState(false);
  const [zipVisibleCount, setZipVisibleCount] = useState(50);

  // Persisted Problem Completion Tracker
  const [completedDsa, setCompletedDsa] = useState(() => {
    try {
      const saved = localStorage.getItem('edunexa_dsa_done');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [solvedLeetCode, setSolvedLeetCode] = useState(() => {
    try {
      const saved = localStorage.getItem('edunexa_lc_solved');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('edunexa_dsa_done', JSON.stringify(completedDsa));
    } catch {}
  }, [completedDsa]);

  useEffect(() => {
    try {
      localStorage.setItem('edunexa_lc_solved', JSON.stringify(solvedLeetCode));
    } catch {}
  }, [solvedLeetCode]);

  const toggleDsaTopic = (id) => {
    setCompletedDsa((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSolvedQuestion = (key) => {
    setSolvedLeetCode((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const totalDsaCount = DSA_TOPICS.length;
  const completedDsaCount = Object.values(completedDsa).filter(Boolean).length;
  const dsaProgress = Math.round((completedDsaCount / totalDsaCount) * 100);

  // Active Company Bank (TCS 100 vs Infosys)
  const activeBank = selectedCompany === 'tcs' ? TCS_QUESTIONS : INFOSYS_QUESTIONS;

  const availableTopics = useMemo(() => {
    const counts = new Map();
    activeBank.forEach((q) => {
      (q.topics || []).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1));
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [activeBank]);

  const filteredCompanyQuestions = useMemo(() => {
    const searchLower = companySearch.trim().toLowerCase();
    return activeBank.filter((q) => {
      if (companyDifficulty && q.difficulty !== companyDifficulty) return false;
      if (companyTopic && !(q.topics || []).includes(companyTopic)) return false;
      if (searchLower) {
        const matchTitle = q.title.toLowerCase().includes(searchLower);
        const matchId = String(q.id) === searchLower || `#${q.id}` === searchLower;
        const matchTopic = (q.topics || []).some((t) => t.toLowerCase().includes(searchLower));
        if (!matchTitle && !matchId && !matchTopic) return false;
      }
      return true;
    });
  }, [activeBank, companyDifficulty, companyTopic, companySearch]);

  const solvedInBank = activeBank.filter((q) => solvedLeetCode[`${selectedCompany}-${q.id}`]).length;

  // Find same-difficulty + matching-topic questions for any clicked question
  const getSimilarSameLevelQuestions = (targetQ) => {
    const targetTopics = new Set(targetQ.topics || []);
    return activeBank
      .filter((other) => other.id !== targetQ.id && other.difficulty === targetQ.difficulty)
      .map((other) => {
        const overlap = (other.topics || []).filter((t) => targetTopics.has(t)).length;
        return { ...other, overlap };
      })
      .sort((a, b) => b.overlap - a.overlap || (b.frequency || 0) - (a.frequency || 0))
      .slice(0, 6);
  };

  const renderCompanyQuestionRow = (q) => {
    const key = `${selectedCompany}-${q.id}`;
    const isSolved = !!solvedLeetCode[key];
    const isExpanded = expandedSimilarKey === key;
    const similarList = isExpanded ? getSimilarSameLevelQuestions(q) : [];

    return (
      <div
        key={key}
        className={`rounded-xl border transition-all ${
          isSolved
            ? 'border-emerald-300 dark:border-emerald-800/70 bg-emerald-50/30 dark:bg-emerald-950/15'
            : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-primary-300 dark:hover:border-primary-800'
        }`}
      >
        <div className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => toggleSolvedQuestion(key)}
              aria-label={`Mark ${q.title} solved`}
              className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 transition-colors ${
                isSolved
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'border-gray-300 dark:border-gray-600 hover:border-primary-500'
              }`}
            >
              {isSolved && <Check className="w-3.5 h-3.5" />}
            </button>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-bold text-gray-400">#{q.id}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${DIFF_STYLES[q.difficulty]}`}>
                  {q.difficulty}
                </span>
                {q.track && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-300">
                    {q.track}
                  </span>
                )}
                {q.frequency !== undefined && (
                  <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                    <Flame className="w-3 h-3" /> {q.frequency}% Freq
                  </span>
                )}
                {q.acceptance !== undefined && (
                  <span className="text-[11px] text-gray-400">
                    Acc: {(q.acceptance * 100).toFixed(1)}%
                  </span>
                )}
              </div>

              <a
                href={q.link}
                target="_blank"
                rel="noopener noreferrer"
                className={`font-bold text-sm sm:text-base inline-flex items-center gap-1.5 hover:text-primary-600 dark:hover:text-primary-400 transition-colors break-words ${
                  isSolved ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'
                }`}
              >
                <span>{q.title}</span>
                <ExternalLink className="w-3.5 h-3.5 flex-shrink-0 text-primary-500" />
              </a>

              <div className="flex flex-wrap gap-1.5">
                {(q.topics || []).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCompanyTopic(t)}
                    className={`text-[11px] px-2 py-0.5 rounded-md transition-colors ${
                      companyTopic === t
                        ? 'bg-primary-600 text-white font-semibold'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-950/50'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-shrink-0 pl-8 sm:pl-0">
            <button
              type="button"
              onClick={() => setExpandedSimilarKey(isExpanded ? null : key)}
              className="btn-secondary text-xs py-1.5 px-2.5 flex items-center gap-1"
              title="Show other questions with the same difficulty and topics"
            >
              <span>Same {q.difficulty} Qs</span>
              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            <a
              href={q.link}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1"
            >
              <span>Solve</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Same Difficulty & Pattern Recommendations */}
        {isExpanded && (
          <div className="px-4 pb-4 pt-2 border-t border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-800/30 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
              Recommended Same-Level ({q.difficulty}) Practice Questions:
            </p>
            {similarList.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {similarList.map((sim) => (
                  <a
                    key={sim.id}
                    href={sim.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-primary-400 flex items-center justify-between gap-2 text-xs transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] text-gray-400">#{sim.id}</span>
                        <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${DIFF_STYLES[sim.difficulty]}`}>
                          {sim.difficulty}
                        </span>
                      </div>
                      <p className="font-semibold text-gray-800 dark:text-gray-200 truncate mt-0.5">{sim.title}</p>
                      <p className="text-[10px] text-gray-400 truncate">{(sim.topics || []).slice(0, 3).join(' • ')}</p>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-primary-500 flex-shrink-0" />
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500">No additional same-difficulty questions in this bank.</p>
            )}
          </div>
        )}
      </div>
    );
  };

  const activePattern = ARRAY_CORE_PATTERNS.find((p) => p.id === selectedPatternId) || ARRAY_CORE_PATTERNS[0];
  const activeTop50 = TOP_50_CATEGORIES.find((c) => c.id === selectedTop50Id) || TOP_50_CATEGORIES[0];

  const getExcelCellStyle = (fill) => {
    if (fill === 'yellow') return 'bg-[#FFFF00] text-gray-950 font-bold border-amber-400';
    if (fill === 'green') return 'bg-[#00B050] text-white font-bold border-emerald-700';
    if (fill === 'blue') return 'bg-[#00B0F0] text-slate-950 font-bold border-sky-600';
    return 'bg-gray-50 dark:bg-gray-800/80 text-gray-900 dark:text-gray-100 font-semibold';
  };

  const filteredSheetRows = useMemo(() => {
    const q = companyDirSearch.trim().toLowerCase();
    const isUnfiltered = companyDirTier === 'all' && !q;
    if (isUnfiltered) return COMPANY_SHEET_ROWS;

    return COMPANY_SHEET_ROWS.filter((row) => {
      if (row.type === 'header') return true;
      if (row.type === 'spacer') return false;
      if (companyDirTier !== 'all' && row.tierId !== companyDirTier) return false;
      if (q) {
        const matchCompany = row.company.toLowerCase().includes(q);
        const matchMerged = row.mergedBand?.text.toLowerCase().includes(q);
        const matchSparse = row.sparseCells
          ? Object.values(row.sparseCells).some((c) => c.text.toLowerCase().includes(q))
          : false;
        return matchCompany || matchMerged || matchSparse;
      }
      return true;
    });
  }, [companyDirTier, companyDirSearch]);

  useEffect(() => {
    if (activeTab === 'company' && !zipModule) {
      import('../../data/companyProblemsData').then(setZipModule).catch(() => {});
    }
  }, [activeTab, zipModule]);

  const zipCompanyList = zipModule?.ZIP_COMPANY_LIST || [];
  const zipTimeframes = zipModule?.ZIP_TIMEFRAMES || [];

  const activeZipCompany = useMemo(
    () => zipCompanyList.find((c) => c.id === selectedZipCompanyId) || zipCompanyList[0] || null,
    [zipCompanyList, selectedZipCompanyId]
  );

  const zipCompanyProblems = useMemo(
    () => (zipModule && activeZipCompany ? zipModule.getZipCompanyProblems(activeZipCompany.id) : []),
    [zipModule, activeZipCompany]
  );

  const zipTimeframeProblems = useMemo(() => {
    if (!zipTimeframeBit) return zipCompanyProblems;
    return zipCompanyProblems.filter((p) => (p.tfMask & zipTimeframeBit) !== 0);
  }, [zipCompanyProblems, zipTimeframeBit]);

  const zipAvailableTopics = useMemo(() => {
    const counts = new Map();
    zipTimeframeProblems.forEach((p) => {
      (p.topics || []).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1));
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [zipTimeframeProblems]);

  const zipLevelCounts = useMemo(() => {
    const counts = { EASY: 0, MEDIUM: 0, HARD: 0 };
    zipTimeframeProblems.forEach((p) => {
      if (counts[p.difficulty] !== undefined) counts[p.difficulty] += 1;
    });
    return counts;
  }, [zipTimeframeProblems]);

  const filteredZipProblems = useMemo(() => {
    const q = zipSearch.trim().toLowerCase();
    return zipTimeframeProblems.filter((p) => {
      if (zipDifficulty && p.difficulty !== zipDifficulty) return false;
      if (zipTopic && !(p.topics || []).includes(zipTopic)) return false;
      if (q) {
        const matchTitle = p.title.toLowerCase().includes(q);
        const matchNo = String(p.no) === q || `#${p.no}` === q;
        const matchTopic = (p.topics || []).some((t) => t.toLowerCase().includes(q));
        return matchTitle || matchNo || matchTopic;
      }
      return true;
    });
  }, [zipTimeframeProblems, zipDifficulty, zipTopic, zipSearch]);

  useEffect(() => {
    setZipVisibleCount(50);
  }, [selectedZipCompanyId, zipTimeframeBit, zipDifficulty, zipTopic, zipSearch]);

  const zipSolvedInActive = useMemo(
    () =>
      activeZipCompany
        ? zipCompanyProblems.filter((p) => solvedLeetCode[`zip-${activeZipCompany.id}-${p.link}`]).length
        : 0,
    [zipCompanyProblems, solvedLeetCode, activeZipCompany]
  );

  const renderZipProblemRow = (q) => {
    const compId = activeZipCompany?.id || selectedZipCompanyId;
    const key = `zip-${compId}-${q.link}`;
    const isSolved = !!solvedLeetCode[key];
    return (
      <div
        key={`${compId}-${q.no}`}
        className={`rounded-xl border transition-all p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0 ${
          isSolved
            ? 'border-emerald-300 dark:border-emerald-800/70 bg-emerald-50/30 dark:bg-emerald-950/15'
            : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-primary-300 dark:hover:border-primary-800'
        }`}
      >
        <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => toggleSolvedQuestion(key)}
            aria-label={`Mark ${q.title} solved`}
            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 transition-colors ${
              isSolved
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'border-gray-300 dark:border-gray-600 hover:border-primary-500'
            }`}
          >
            {isSolved && <Check className="w-3.5 h-3.5" />}
          </button>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-xs font-mono font-bold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">
                Problem #{q.no}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${DIFF_STYLES[q.difficulty]}`}>
                {q.difficulty}
              </span>
              <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                <Flame className="w-3 h-3" /> {q.frequency}% Freq
              </span>
              <span className="text-[11px] text-gray-400">
                Acc: {(q.acceptance * 100).toFixed(1)}%
              </span>
            </div>

            <a
              href={q.link}
              target="_blank"
              rel="noopener noreferrer"
              className={`font-bold text-sm sm:text-base inline-flex items-center gap-1.5 hover:text-primary-600 dark:hover:text-primary-400 transition-colors break-words ${
                isSolved ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'
              }`}
            >
              <span className="break-words">{q.title}</span>
              <ExternalLink className="w-3.5 h-3.5 flex-shrink-0 text-primary-500" />
            </a>

            {q.topics && q.topics.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {q.topics.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setZipTopic((prev) => (prev === t ? '' : t))}
                    className={`text-[11px] px-2 py-0.5 rounded-md transition-colors ${
                      zipTopic === t
                        ? 'bg-primary-600 text-white font-semibold'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-950/50'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0 pl-7 sm:pl-0">
          <a
            href={q.link}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary text-xs py-2 px-3.5 w-full sm:w-auto flex items-center justify-center gap-1.5"
          >
            <span>Open LeetCode</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-6xl w-full min-w-0 pb-12">
      <div className="min-w-0">
        <h1 className="page-title flex items-center gap-2 flex-wrap">
          <Briefcase className="w-6 h-6 text-primary-500 flex-shrink-0" />
          <span>Career &amp; Placement Preparation Hub</span>
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          TCS (100) &amp; Infosys LeetCode sheets, 16-Company Problem Explorer (1,850 Qs), 60-Company Topic Matrix, Array Core Patterns, Top 50 Questions, Interview Q&amp;A &amp; Opportunities
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 gap-3 sm:gap-5 overflow-x-auto no-scrollbar max-w-full min-w-0">
        {[
          { id: 'companies', label: 'TCS (100) & Infosys Prep', icon: Building2 },
          { id: 'patterns', label: 'Array 20 Core Patterns', icon: Target },
          { id: 'top50', label: 'Top 50 Questions', icon: Flame },
          { id: 'dsa', label: 'DSA Roadmap Tracker', icon: Code2 },
          { id: 'interview', label: 'Technical & HR Prep', icon: Users },
          { id: 'company', label: 'Company', icon: Landmark },
          { id: 'jobs', label: 'Verified Opportunities', icon: Layers },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 text-xs sm:text-sm font-semibold transition-all border-b-2 flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ════════════════════════════════════════════════════════════════════════
          TAB 1: COMPANY-WISE LEETCODE SHEETS (TCS 100 & INFOSYS)
      ════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'companies' && (
        <div className="space-y-6">
          {/* Clickable Company Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => {
                setSelectedCompany('tcs');
                setCompanyTopic('');
                setCompanyDifficulty('');
                setExpandedSimilarKey(null);
              }}
              className={`card p-5 text-left transition-all border-2 ${
                selectedCompany === 'tcs'
                  ? 'border-primary-600 bg-primary-50/40 dark:bg-primary-950/30 shadow-md'
                  : 'border-transparent hover:border-primary-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary-100 dark:bg-primary-900/60 text-primary-700 dark:text-primary-300">
                  100 LeetCode Questions
                </span>
                <span className="text-xs font-semibold text-emerald-600">
                  {TCS_QUESTIONS.filter((q) => solvedLeetCode[`tcs-${q.id}`]).length} / {TCS_QUESTIONS.length} Solved
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-gray-900 dark:text-white mt-2">
                TCS Placement LeetCode Sheet
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Complete 100 high-frequency Ninja / Digital / Prime LeetCode problems sorted by frequency & acceptance with direct problem links.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedCompany('infosys');
                setCompanyTopic('');
                setCompanyDifficulty('');
                setExpandedSimilarKey(null);
              }}
              className={`card p-5 text-left transition-all border-2 ${
                selectedCompany === 'infosys'
                  ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/30 shadow-md'
                  : 'border-transparent hover:border-indigo-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                  {INFOSYS_QUESTIONS.length} LeetCode Questions
                </span>
                <span className="text-xs font-semibold text-emerald-600">
                  {INFOSYS_QUESTIONS.filter((q) => solvedLeetCode[`infosys-${q.id}`]).length} / {INFOSYS_QUESTIONS.length} Solved
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-gray-900 dark:text-white mt-2">
                Infosys Questions (SE / DSE / SP)
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Topic-wise & difficulty-grouped preparation for Infosys System Engineer, Digital Specialist Engineer & Specialist Programmer.
              </p>
            </button>
          </div>

          {/* Filters Bar */}
          <div className="card p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="sm:col-span-2 relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={companySearch}
                  onChange={(e) => setCompanySearch(e.target.value)}
                  placeholder="Search by question name, #number, or topic..."
                  className="input pl-9 pr-9 text-sm"
                />
                {companySearch && (
                  <button
                    type="button"
                    onClick={() => setCompanySearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div>
                <select
                  value={companyTopic}
                  onChange={(e) => setCompanyTopic(e.target.value)}
                  className="input text-sm"
                >
                  <option value="">All Topics ({activeBank.length})</option>
                  {availableTopics.map(([topicName, count]) => (
                    <option key={topicName} value={topicName}>
                      {topicName} ({count})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={companyDifficulty}
                  onChange={(e) => setCompanyDifficulty(e.target.value)}
                  className="input text-sm"
                >
                  <option value="">All Difficulty Levels</option>
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
              </div>
            </div>

            {/* Topic Quick Chips + Difficulty Group Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {['', 'Array', 'String', 'Hash Table', 'Two Pointers', 'Sliding Window', 'Dynamic Programming', 'Binary Search', 'Math', 'Database'].map((t) => (
                  <button
                    key={t || 'all'}
                    type="button"
                    onClick={() => setCompanyTopic(t)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      companyTopic === t
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    {t || 'All Topics'}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={groupByDifficulty}
                  onChange={(e) => setGroupByDifficulty(e.target.checked)}
                  className="rounded text-primary-600"
                />
                Group Same Difficulty Together
              </label>
            </div>
          </div>

          {/* Results Summary */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
            <span>
              Showing <strong className="text-primary-600">{filteredCompanyQuestions.length}</strong> of {activeBank.length} questions •{' '}
              <strong className="text-emerald-600">{solvedInBank}</strong> solved
            </span>
            {(companyTopic || companyDifficulty || companySearch) && (
              <button
                type="button"
                onClick={() => {
                  setCompanyTopic('');
                  setCompanyDifficulty('');
                  setCompanySearch('');
                }}
                className="text-primary-600 font-semibold hover:underline"
              >
                Clear All Filters
              </button>
            )}
          </div>

          {/* Grouped by Difficulty (EASY / MEDIUM / HARD) or Flat List */}
          {filteredCompanyQuestions.length === 0 ? (
            <div className="card p-8 text-center text-sm text-gray-500">
              No matching LeetCode questions found. Try clearing filters.
            </div>
          ) : groupByDifficulty && !companyDifficulty ? (
            <div className="space-y-6">
              {['EASY', 'MEDIUM', 'HARD'].map((diff) => {
                const items = filteredCompanyQuestions.filter((q) => q.difficulty === diff);
                if (items.length === 0) return null;
                return (
                  <div key={diff} className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${DIFF_STYLES[diff]}`}>
                        {diff} ({items.length})
                      </span>
                      <span className="text-xs text-gray-400">
                        All {diff.toLowerCase()} level questions grouped together — click any question to open on LeetCode
                      </span>
                    </div>
                    <div className="space-y-2.5">{items.map(renderCompanyQuestionRow)}</div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2.5">{filteredCompanyQuestions.map(renderCompanyQuestionRow)}</div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          TAB 2: ARRAY 20 CORE PATTERNS (MAPPED BY AMIT SIR)
      ════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'patterns' && (
        <div className="space-y-6 min-w-0">
          <div className="card p-5 bg-gradient-to-r from-indigo-900 via-primary-900 to-purple-900 text-white shadow-xl space-y-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/15">
              LeetCode Mapped by Amit Sir
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              20 Array Problems to Master 5 Core Interview Patterns
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100 max-w-2xl">
              Out of 2400+ array problems on LeetCode, mastering these 5 patterns unlocks Two Pointers, Fixed & Variable Sliding Window, Prefix Sum, and Kadane's Algorithm.
            </p>
          </div>

          {/* Clickable 5 Pattern Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {ARRAY_CORE_PATTERNS.map((pat) => {
              const isSelected = pat.id === activePattern.id;
              return (
                <button
                  key={pat.id}
                  type="button"
                  onClick={() => setSelectedPatternId(pat.id)}
                  className={`card p-4 text-left transition-all border-2 ${
                    isSelected
                      ? 'border-primary-600 bg-primary-50/50 dark:bg-primary-950/30 shadow-md'
                      : 'border-transparent hover:border-primary-300'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600">
                    Pattern {pat.number}
                  </span>
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white mt-1 line-clamp-2">
                    {pat.title}
                  </h3>
                  <p className="text-[11px] text-gray-400 mt-1">{pat.problems.length} Problems</p>
                </button>
              );
            })}
          </div>

          {/* Selected Pattern Deep-Dive */}
          <div className="card p-4 sm:p-6 space-y-5 min-w-0">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-4 min-w-0">
              <div className="min-w-0">
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white break-words">
                  {activePattern.number}. {activePattern.title}
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  {activePattern.subtitle}
                </p>
              </div>
              <pre className="p-3 rounded-xl bg-gray-950 text-emerald-400 text-xs font-mono overflow-x-auto max-w-full min-w-0">
                {activePattern.takeaway}
              </pre>
            </div>

            <div className="space-y-2.5">
              {activePattern.problems.map((p) => {
                const key = `pattern-${p.no}`;
                const solved = !!solvedLeetCode[key];
                return (
                  <div
                    key={p.no}
                    className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      solved
                        ? 'border-emerald-300 dark:border-emerald-800/70 bg-emerald-50/30 dark:bg-emerald-950/15'
                        : 'border-gray-200 dark:border-gray-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleSolvedQuestion(key)}
                        className={`w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 ${
                          solved ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-gray-300 dark:border-gray-600'
                        }`}
                      >
                        {solved && <Check className="w-3.5 h-3.5" />}
                      </button>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono text-gray-400">#{p.no}</span>
                          <span className="text-xs font-bold text-primary-600 bg-primary-50 dark:bg-primary-950 px-2 py-0.5 rounded">
                            {p.lcId}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${DIFF_STYLES[p.difficulty]}`}>
                            {p.difficulty}
                          </span>
                        </div>
                        <a
                          href={p.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`font-bold text-sm hover:text-primary-600 inline-flex items-center gap-1.5 mt-1 break-words ${
                            solved ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'
                          }`}
                        >
                          <span className="break-words">{p.title}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-primary-500 flex-shrink-0" />
                        </a>
                      </div>
                    </div>

                    <a
                      href={p.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary text-xs py-1.5 px-3 w-full sm:w-auto flex items-center justify-center gap-1 flex-shrink-0"
                    >
                      <span>Open on LeetCode</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                );
              })}
            </div>

            <p className="text-xs text-primary-600 dark:text-primary-400 font-medium">
              💡 {activePattern.note}
            </p>
          </div>

          {/* Study Notes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PATTERN_STUDY_NOTES.map((note, idx) => (
              <div key={idx} className="card p-4 space-y-1.5 border-l-4 border-l-primary-500">
                <h4 className="font-bold text-sm text-gray-900 dark:text-white">{note.title}</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">{note.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          TAB 3: TOP 50 INTERVIEW QUESTIONS & SMART ROADMAP
      ════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'top50' && (
        <div className="space-y-6 min-w-0">
          {/* Category Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {TOP_50_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedTop50Id(cat.id)}
                className={`card p-4 text-left transition-all border-2 ${
                  cat.id === activeTop50.id
                    ? 'border-primary-600 bg-primary-50/40 dark:bg-primary-950/30 shadow-md'
                    : 'border-transparent hover:border-primary-300'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600">
                  {cat.badge}
                </span>
                <h3 className="font-bold text-sm text-gray-900 dark:text-white mt-1">
                  {cat.number}. {cat.title}
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">{cat.questions.length} Questions</p>
              </button>
            ))}
          </div>

          {/* Active Top-50 Category Questions */}
          <div className="card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 dark:border-gray-800 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
                  {activeTop50.number}. {activeTop50.title}
                </h3>
                {activeTop50.example && (
                  <p className="text-xs font-mono text-primary-600 mt-1">{activeTop50.example}</p>
                )}
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary-50 dark:bg-primary-950 text-primary-600">
                {activeTop50.badge}
              </span>
            </div>

            <div className="space-y-2">
              {activeTop50.questions.map((q) => {
                const key = `top50-${q.no}`;
                const solved = !!solvedLeetCode[key];
                return (
                  <div
                    key={q.no}
                    className="p-3 rounded-xl border border-gray-200 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 min-w-0"
                  >
                    <div className="flex items-center flex-wrap sm:flex-nowrap gap-2 sm:gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => toggleSolvedQuestion(key)}
                        className={`w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 ${
                          solved ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-gray-300 dark:border-gray-600'
                        }`}
                      >
                        {solved && <Check className="w-3.5 h-3.5" />}
                      </button>
                      <span className="text-xs font-mono font-bold text-gray-400">#{q.no}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${DIFF_STYLES[q.difficulty]}`}>
                        {q.difficulty}
                      </span>
                      {q.link ? (
                        <a
                          href={q.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`text-sm font-semibold hover:text-primary-600 inline-flex items-center gap-1 break-words min-w-0 ${
                            solved ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'
                          }`}
                        >
                          <span className="break-words">{q.title}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-primary-500 flex-shrink-0" />
                        </a>
                      ) : (
                        <span className={`text-sm font-semibold break-words ${solved ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'}`}>
                          {q.title}
                        </span>
                      )}
                    </div>

                    {q.link && (
                      <a
                        href={q.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary text-xs py-1.5 px-3 w-full sm:w-auto flex items-center justify-center gap-1 flex-shrink-0"
                      >
                        LeetCode <ArrowUpRight className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Role Breakdown & Weekly Strategy */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="card p-5 space-y-3">
              <h4 className="font-bold text-sm text-gray-900 dark:text-white">Role Difficulty Breakdown</h4>
              <div className="space-y-2">
                {TCS_ROLE_DIFFICULTY.map((item) => (
                  <div key={item.role} className="p-2.5 rounded-lg bg-gray-50 dark:bg-gray-800/60 flex items-center justify-between text-xs">
                    <span className="font-bold text-gray-900 dark:text-white">{item.role}</span>
                    <span className="text-primary-600 font-semibold">{item.difficulty}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-5 space-y-3">
              <h4 className="font-bold text-sm text-gray-900 dark:text-white">5-Week Smart Strategy</h4>
              <ul className="space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                {TOP_50_WEEKLY_PLAN.map((step, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          TAB 4: EXISTING DSA ROADMAP TRACKER
      ════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'dsa' && (
        <div className="space-y-6">
          <div className="card p-6 bg-gradient-to-r from-primary-900 to-indigo-950 text-white shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="font-extrabold text-xl">DSA Mastery Track</h3>
                <p className="text-xs text-primary-200 mt-0.5">
                  {completedDsaCount} of {totalDsaCount} core categories checked off
                </p>
              </div>
              <span className="text-2xl font-black text-amber-400">{dsaProgress}%</span>
            </div>
            <ProgressBar value={dsaProgress} color="yellow" height="h-3" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DSA_TOPICS.map((topic) => {
              const isChecked = !!completedDsa[topic.id];
              return (
                <div
                  key={topic.id}
                  onClick={() => toggleDsaTopic(topic.id)}
                  className={`card p-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 cursor-pointer transition-all border min-w-0 ${
                    isChecked
                      ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20'
                      : 'hover:border-primary-300 dark:hover:border-primary-800'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="w-5 h-5 rounded text-primary-600 focus:ring-primary-500 cursor-pointer flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className={`text-sm font-bold break-words ${isChecked ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'}`}>
                        {topic.name}
                      </h4>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {topic.total} Essential Curated LeetCode Patterns
                      </p>
                    </div>
                  </div>

                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded flex-shrink-0 ${
                    topic.difficulty.includes('Hard')
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                      : topic.difficulty.includes('Medium')
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  }`}>
                    {topic.difficulty}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          TAB 5: INTERVIEW PREP (TECHNICAL & HR)
      ════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'interview' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h3 className="font-bold text-base text-gray-900 dark:text-white">
              Technical Core Subjects (OS, DBMS, CN, System Design)
            </h3>
            {TECHNICAL_QUESTIONS.map((item, idx) => (
              <div key={idx} className="card p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600 bg-primary-50 dark:bg-primary-950 px-2 py-0.5 rounded">
                    {item.topic}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-gray-900 dark:text-white">{item.q}</h4>
                <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-gray-800/60 p-3 rounded-lg border border-gray-100 dark:border-gray-800">
                  {item.a}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-4">
            <h3 className="font-bold text-base text-gray-900 dark:text-white">
              Behavioral & HR Questions
            </h3>
            {HR_QUESTIONS.map((item, idx) => (
              <div key={idx} className="card p-4 space-y-2">
                <h4 className="font-bold text-sm text-gray-900 dark:text-white">{item.q}</h4>
                <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed bg-primary-50/50 dark:bg-primary-950/20 p-3 rounded-lg border border-primary-100 dark:border-primary-900/30">
                  <strong>Suggested Approach: </strong> {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          TAB 6: COMPANY SECTION — PROBLEM EXPLORER (16) & REQUIRED TOPICS MATRIX (60)
      ════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'company' && (
        <div className="space-y-6 min-w-0">
          {/* Sub-Feature Switcher inside Company Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setCompanyFeature('explorer')}
              className={`card p-4 text-left transition-all border-2 flex items-start gap-3 min-w-0 ${
                companyFeature === 'explorer'
                  ? 'border-primary-600 bg-primary-50/50 dark:bg-primary-950/35 shadow-md'
                  : 'border-transparent hover:border-primary-300'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                companyFeature === 'explorer'
                  ? 'bg-primary-600 text-white'
                  : 'bg-primary-100 dark:bg-primary-950 text-primary-600 dark:text-primary-400'
              }`}>
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-sm sm:text-base text-gray-900 dark:text-white">
                    Company Problem Explorer
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    16 Companies • 1,850 Qs
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Problem No, Problem Name, Difficulty Level (Easy / Medium / Hard), Timeframe &amp; Direct LeetCode Links for every company.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setCompanyFeature('matrix')}
              className={`card p-4 text-left transition-all border-2 flex items-start gap-3 min-w-0 ${
                companyFeature === 'matrix'
                  ? 'border-primary-600 bg-primary-50/50 dark:bg-primary-950/35 shadow-md'
                  : 'border-transparent hover:border-primary-300'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                companyFeature === 'matrix'
                  ? 'bg-primary-600 text-white'
                  : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
              }`}>
                <Table2 className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-sm sm:text-base text-gray-900 dark:text-white">
                    Company Topics Matrix
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    60 Companies Sheet
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  All 60 companies grouped in exact sheet rows (2–21, 24–43, 46–65) with highlighted required DSA topics.
                </p>
              </div>
            </button>
          </div>

          {/* ──────────────────────────────────────────────────────────────────────
              SUB-FEATURE 1: COMPANY PROBLEM EXPLORER (16 COMPANIES FROM ZIP)
          ────────────────────────────────────────────────────────────────────── */}
          {companyFeature === 'explorer' && (!activeZipCompany ? (
            <div className="card p-8 text-center text-sm text-gray-500">
              Loading 16 companies &amp; 1,850 LeetCode problems...
            </div>
          ) : (
            <div className="space-y-5 min-w-0">
              {/* Responsive 16-Company Selector Grid */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm sm:text-base font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary-500" />
                    Select Company ({zipCompanyList.length} Companies)
                  </h2>
                  <span className="text-xs text-gray-500">
                    Click any company to explore numbered problems, levels &amp; LeetCode links
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
                  {zipCompanyList.map((comp) => {
                    const isSelected = comp.id === activeZipCompany.id;
                    return (
                      <button
                        key={comp.id}
                        type="button"
                        onClick={() => {
                          setSelectedZipCompanyId(comp.id);
                          setZipTopic('');
                          setZipDifficulty('');
                          setZipTimeframeBit(0);
                          setZipSearch('');
                        }}
                        className={`card p-3 sm:p-3.5 text-left transition-all border-2 min-w-0 ${
                          isSelected
                            ? 'border-primary-600 bg-primary-50/50 dark:bg-primary-950/35 shadow-md'
                            : 'border-transparent hover:border-primary-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5 min-w-0">
                          <span className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white truncate">
                            {comp.name}
                          </span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${
                            isSelected
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                          }`}>
                            {comp.counts.total} Qs
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-2 text-[10px] font-semibold">
                          <span className="text-emerald-600 dark:text-emerald-400">E: {comp.counts.easy}</span>
                          <span className="text-amber-600 dark:text-amber-400">M: {comp.counts.medium}</span>
                          <span className="text-rose-600 dark:text-rose-400">H: {comp.counts.hard}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Company Banner & Level Summary */}
              <div className="card p-4 sm:p-5 bg-gradient-to-r from-primary-900 via-indigo-900 to-purple-900 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4 min-w-0">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/15">
                      {activeZipCompany.counts.total} Total Problems
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/25 text-emerald-200">
                      {zipSolvedInActive} Solved
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-extrabold truncate">
                    {activeZipCompany.name} — LeetCode Problem Sheet
                  </h3>
                  <p className="text-xs text-indigo-100">
                    Filter by Problem Level (Easy / Medium / Hard), Recency Window, Topic, or Problem #No.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:gap-3 flex-shrink-0">
                  <div className="px-3 py-2 rounded-xl bg-white/10 text-center">
                    <p className="text-[10px] uppercase tracking-wider text-emerald-200 font-bold">Easy</p>
                    <p className="text-base sm:text-lg font-black">{zipLevelCounts.EASY}</p>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-white/10 text-center">
                    <p className="text-[10px] uppercase tracking-wider text-amber-200 font-bold">Medium</p>
                    <p className="text-base sm:text-lg font-black">{zipLevelCounts.MEDIUM}</p>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-white/10 text-center">
                    <p className="text-[10px] uppercase tracking-wider text-rose-200 font-bold">Hard</p>
                    <p className="text-base sm:text-lg font-black">{zipLevelCounts.HARD}</p>
                  </div>
                </div>
              </div>

              {/* Explorer Filters Bar */}
              <div className="card p-4 space-y-3.5 min-w-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="sm:col-span-2 relative min-w-0">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={zipSearch}
                      onChange={(e) => setZipSearch(e.target.value)}
                      placeholder={`Search ${activeZipCompany.name} by problem name, #no, or topic...`}
                      className="input pl-9 pr-9 text-sm w-full"
                    />
                    {zipSearch && (
                      <button
                        type="button"
                        onClick={() => setZipSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div>
                    <select
                      value={zipDifficulty}
                      onChange={(e) => setZipDifficulty(e.target.value)}
                      className="input text-sm w-full"
                    >
                      <option value="">All Problem Levels ({zipTimeframeProblems.length})</option>
                      <option value="EASY">Easy ({zipLevelCounts.EASY})</option>
                      <option value="MEDIUM">Medium ({zipLevelCounts.MEDIUM})</option>
                      <option value="HARD">Hard ({zipLevelCounts.HARD})</option>
                    </select>
                  </div>

                  <div>
                    <select
                      value={zipTopic}
                      onChange={(e) => setZipTopic(e.target.value)}
                      className="input text-sm w-full"
                    >
                      <option value="">All Topics ({zipAvailableTopics.length})</option>
                      {zipAvailableTopics.map(([topicName, count]) => (
                        <option key={topicName} value={topicName}>
                          {topicName} ({count})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Timeframe Filter Pills & Difficulty Group Toggle */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-gray-400 inline-flex items-center gap-1 mr-1">
                      <Clock className="w-3.5 h-3.5" /> Asked In:
                    </span>
                    {zipTimeframes.map((tf) => (
                      <button
                        key={tf.key}
                        type="button"
                        onClick={() => setZipTimeframeBit(tf.bit)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                          zipTimeframeBit === tf.bit
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                        }`}
                      >
                        {tf.label}
                      </button>
                    ))}
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300 cursor-pointer flex-shrink-0">
                    <input
                      type="checkbox"
                      checked={zipGroupByDiff}
                      onChange={(e) => setZipGroupByDiff(e.target.checked)}
                      className="rounded text-primary-600"
                    />
                    Group by Level (Easy / Medium / Hard)
                  </label>
                </div>
              </div>

              {/* Count & Reset Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                <span>
                  Showing <strong className="text-primary-600">{Math.min(zipVisibleCount, filteredZipProblems.length)}</strong> of{' '}
                  <strong>{filteredZipProblems.length}</strong> matching problems
                </span>
                {(zipDifficulty || zipTopic || zipSearch || zipTimeframeBit !== 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setZipDifficulty('');
                      setZipTopic('');
                      setZipSearch('');
                      setZipTimeframeBit(0);
                    }}
                    className="text-primary-600 font-semibold hover:underline"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>

              {/* Problems List / Level-Grouped View */}
              {filteredZipProblems.length === 0 ? (
                <div className="card p-8 text-center text-sm text-gray-500">
                  No problems found for the current filters in {activeZipCompany.name}.
                </div>
              ) : zipGroupByDiff && !zipDifficulty ? (
                <div className="space-y-6">
                  {['EASY', 'MEDIUM', 'HARD'].map((diff) => {
                    const items = filteredZipProblems.filter((p) => p.difficulty === diff);
                    if (items.length === 0) return null;
                    return (
                      <div key={diff} className="space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${DIFF_STYLES[diff]}`}>
                            {diff} ({items.length})
                          </span>
                          <span className="text-xs text-gray-400">
                            {activeZipCompany.name} {diff.toLowerCase()}-level LeetCode questions
                          </span>
                        </div>
                        <div className="space-y-2.5">{items.map(renderZipProblemRow)}</div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-2.5">
                    {filteredZipProblems.slice(0, zipVisibleCount).map(renderZipProblemRow)}
                  </div>
                  {zipVisibleCount < filteredZipProblems.length && (
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setZipVisibleCount((n) => n + 50)}
                        className="btn-secondary text-xs px-4 py-2"
                      >
                        Show 50 More ({filteredZipProblems.length - zipVisibleCount} remaining)
                      </button>
                      <button
                        type="button"
                        onClick={() => setZipVisibleCount(filteredZipProblems.length)}
                        className="btn-primary text-xs px-4 py-2"
                      >
                        Show All ({filteredZipProblems.length})
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {/* ──────────────────────────────────────────────────────────────────────
              SUB-FEATURE 2: COMPANY REQUIRED TOPICS MATRIX (60 COMPANIES EXCEL SHEET)
          ────────────────────────────────────────────────────────────────────── */}
          {companyFeature === 'matrix' && (
            <div className="space-y-6 min-w-0">
              {/* Group / Tier Required Topics Summary Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {COMPANY_SHEET_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setCompanyDirTier((prev) => (prev === tier.id ? 'all' : tier.id))}
                    className={`card p-4 text-left transition-all border-2 space-y-3 ${
                      companyDirTier === tier.id
                        ? 'border-primary-600 bg-primary-50/40 dark:bg-primary-950/30 shadow-md'
                        : 'border-transparent hover:border-primary-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-primary-100 dark:bg-primary-900/60 text-primary-700 dark:text-primary-300">
                        {tier.rowRange}
                      </span>
                      <span className="text-[11px] font-semibold text-gray-400">
                        {companyDirTier === tier.id ? 'Filtered' : 'Click to filter'}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">{tier.title}</h3>
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Most Required Topics (Exact Sheet):
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {tier.topicBands.map((band) => (
                          <span
                            key={band.ref}
                            className={`text-[11px] px-2 py-0.5 rounded border ${getExcelCellStyle(band.fill)}`}
                            title={`Exact sheet location: ${band.ref}`}
                          >
                            <span className="opacity-70 font-mono text-[10px] mr-1">[{band.ref}]</span>
                            {band.text}
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Search & Group Filter Bar */}
              <div className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={companyDirSearch}
                    onChange={(e) => setCompanyDirSearch(e.target.value)}
                    placeholder="Search company name (e.g. TCS, Swiggy, Google) or topic..."
                    className="input pl-9 pr-9 text-sm w-full"
                  />
                  {companyDirSearch && (
                    <button
                      type="button"
                      onClick={() => setCompanyDirSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'all', label: 'All 60 Companies' },
                    { id: 'tier1', label: 'Rows 2–21' },
                    { id: 'tier2', label: 'Rows 24–43' },
                    { id: 'tier3', label: 'Rows 46–65' },
                  ].map((btn) => (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => setCompanyDirTier(btn.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        companyDirTier === btn.id
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Exact Sheet Location Matrix (Columns A, C–K, Rows 1–65) */}
              <div className="card overflow-hidden min-w-0">
                <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-800 flex flex-wrap items-center justify-between gap-2 bg-gray-50/80 dark:bg-gray-900/60">
                  <div>
                    <h2 className="text-sm sm:text-base font-extrabold text-gray-900 dark:text-white">
                      Company Sheet — Exact Companies &amp; Required Topics Map
                    </h2>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      All 60 companies grouped in exact sheet rows (2–21, 24–43, 46–65) with highlighted required topics in exact columns (C–K).
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-primary-600 dark:text-primary-400">
                    {filteredSheetRows.filter((r) => r.type === 'company').length} Companies shown
                  </span>
                </div>

                <div className="overflow-x-auto max-w-full">
                  <table className="w-full min-w-[760px] border-collapse text-xs">
                    <thead>
                      <tr className="bg-gray-100 dark:bg-gray-800/90 text-gray-500 dark:text-gray-400 font-mono text-[11px]">
                        <th className="w-10 px-2 py-2 border border-gray-200 dark:border-gray-700 text-center">Row</th>
                        <th className="min-w-[250px] px-3 py-2 border border-gray-200 dark:border-gray-700 text-left">A</th>
                        <th className="w-4 px-1 py-2 border border-gray-200 dark:border-gray-700 text-center"></th>
                        {COMPANY_SHEET_COLUMNS.map((col) => (
                          <th
                            key={col}
                            className="min-w-[72px] px-2 py-2 border border-gray-200 dark:border-gray-700 text-center"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSheetRows.map((item) => {
                        if (item.type === 'spacer') {
                          return (
                            <tr key={item.row} className="h-5 bg-gray-100/70 dark:bg-gray-950/60">
                              <td className="px-2 py-1 border border-gray-200 dark:border-gray-800 text-center font-mono text-[10px] text-gray-400">
                                {item.row}
                              </td>
                              <td className="border border-gray-200 dark:border-gray-800"></td>
                              <td className="border border-gray-200 dark:border-gray-800"></td>
                              {COMPANY_SHEET_COLUMNS.map((col) => (
                                <td key={col} className="border border-gray-200 dark:border-gray-800"></td>
                              ))}
                            </tr>
                          );
                        }

                        if (item.type === 'header') {
                          return (
                            <tr key={item.row}>
                              <td className="px-2 py-2 border border-gray-200 dark:border-gray-700 text-center font-mono text-[11px] text-gray-400 bg-gray-50 dark:bg-gray-900">
                                1
                              </td>
                              <td className={`px-3 py-2 border text-left tracking-wide ${getExcelCellStyle(item.companyFill)}`}>
                                {item.company}
                              </td>
                              <td className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"></td>
                              {COMPANY_SHEET_COLUMNS.map((col) => (
                                <td key={col} className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"></td>
                              ))}
                            </tr>
                          );
                        }

                        const isTcs = item.company.startsWith('TCS');
                        const isInfosys = item.company === 'Infosys';
                        const zipTargetId = MATRIX_TO_ZIP_ID[item.company];
                        const zipMeta = zipTargetId ? zipCompanyList.find((z) => z.id === zipTargetId) : null;

                        return (
                          <tr key={item.row} className="hover:bg-primary-50/30 dark:hover:bg-primary-950/15 transition-colors">
                            <td className="px-2 py-2 border border-gray-200 dark:border-gray-800 text-center font-mono text-[11px] text-gray-400 bg-gray-50/60 dark:bg-gray-900/40">
                              {item.row}
                            </td>
                            <td className="px-3 py-2 border border-gray-200 dark:border-gray-800 font-semibold text-gray-900 dark:text-gray-100">
                              <div className="flex items-center justify-between gap-2">
                                <span>{item.company}</span>
                                {(isTcs || isInfosys) && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedCompany(isTcs ? 'tcs' : 'infosys');
                                      setActiveTab('companies');
                                    }}
                                    className="text-[10px] font-bold px-2 py-0.5 rounded bg-primary-100 dark:bg-primary-900/60 text-primary-700 dark:text-primary-300 hover:bg-primary-600 hover:text-white transition-colors flex-shrink-0"
                                  >
                                    {isTcs ? '100 Qs →' : '22 Qs →'}
                                  </button>
                                )}
                                {zipMeta && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedZipCompanyId(zipMeta.id);
                                      setCompanyFeature('explorer');
                                    }}
                                    className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white transition-colors flex-shrink-0"
                                  >
                                    {zipMeta.counts.total} Qs →
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="border border-gray-200 dark:border-gray-800"></td>

                            {item.mergedBand ? (
                              <td
                                colSpan={item.mergedBand.colSpan}
                                title={`Exact sheet range: ${item.mergedBand.ref}`}
                                className={`px-3 py-2 border text-center ${getExcelCellStyle(item.mergedBand.fill)}`}
                              >
                                {item.mergedBand.text}
                              </td>
                            ) : (
                              COMPANY_SHEET_COLUMNS.map((col) => {
                                const cell = item.sparseCells?.[col];
                                return (
                                  <td
                                    key={col}
                                    title={cell ? `Exact sheet cell: ${cell.ref}` : undefined}
                                    className={`px-2 py-2 border border-gray-200 dark:border-gray-800 text-center whitespace-nowrap ${
                                      cell ? getExcelCellStyle(cell.fill) : ''
                                    }`}
                                  >
                                    {cell ? cell.text : ''}
                                  </td>
                                );
                              })
                            )}
                          </tr>
                        );
                      })}
                      {filteredSheetRows.filter((r) => r.type === 'company').length === 0 && (
                        <tr>
                          <td colSpan={12} className="p-8 text-center text-sm text-gray-500">
                            No matching company or topic found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          TAB 7: VERIFIED OPPORTUNITIES
      ════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'jobs' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs text-blue-800 dark:text-blue-200">
            <strong>Transparency Notice:</strong> EduNexa does not display fabricated vacancies. All listings below link directly to verified official company portals and university placement drives.
          </div>

          <div className="space-y-3">
            {EXTERNAL_JOBS.map((job, idx) => (
              <div key={idx} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-md transition-shadow min-w-0">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-0.5 rounded-full">
                    {job.type}
                  </span>
                  <h3 className="font-bold text-base text-gray-900 dark:text-white mt-1.5 break-words">{job.role}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {job.company} • {job.location}
                  </p>
                  <p className="text-[11px] text-gray-400 mt-1">{job.source}</p>
                </div>

                <a
                  href={job.url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary text-xs px-5 py-2.5 w-full sm:w-auto flex items-center justify-center gap-1.5 shadow-sm flex-shrink-0"
                >
                  Apply on Official Site
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
