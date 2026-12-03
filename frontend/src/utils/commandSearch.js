/**
 * EduNexa Global Search & Command Center Engine
 * Maps natural-language commands, synonyms, and fuzzy queries to verified EduNexa routes.
 */

export const EDU_FEATURES = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'Overview, streaks, and learning analytics',
    to: '/dashboard',
    category: 'Navigation',
    popular: true,
    keywords: ['home', 'main', 'overview', 'stats', 'analytics', 'dashbord'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'explore-hub',
    label: 'Explore Hub',
    description: 'Public courses, demo materials, and practice MCQs',
    to: '/explore',
    category: 'Navigation',
    popular: true,
    keywords: ['explore', 'guest', 'public', 'demo'],
    roles: ['guest'],
    lockedForGuest: false,
  },
  {
    id: 'ai-tutor',
    label: 'AI Tutor',
    description: '24/7 AI doubt solving, step-by-step explanations & code help',
    to: '/ai/tutor',
    category: 'AI Studio',
    popular: true,
    keywords: ['tutor', 'ai', 'chat', 'chatbot', 'doubt', 'ask ai', 'assistant'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'ai-practice',
    label: 'AI Practice',
    description: 'Topic-wise MCQs, coding challenges & instant AI feedback',
    to: '/practice',
    category: 'AI Studio',
    popular: true,
    keywords: ['practice', 'practice coding', 'quiz', 'mock', 'ai practice'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'dsa-studio',
    label: 'DSA Studio',
    description: 'Data Structures & Algorithms tracks and problem solving',
    to: '/dsa',
    category: 'Learning',
    popular: true,
    keywords: ['dsa', 'algorithms', 'data structures', 'coding', 'leetcode'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'courses',
    label: 'Explore Courses',
    description: 'Browse all available courses and curriculum topics',
    to: '/courses',
    category: 'Learning',
    popular: true,
    keywords: ['courses', 'browse courses', 'find courses', 'catalog', 'all courses'],
    roles: ['student', 'teacher', 'admin', 'guest'],
    lockedForGuest: false,
  },
  {
    id: 'my-learning',
    label: 'My Learning',
    description: 'Enrolled courses, assignments, and progress tracking',
    to: '/my-learning',
    category: 'Learning',
    keywords: ['my courses', 'enrolled', 'assignments', 'my assignments', 'progress', 'certificates'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'subject-notes',
    label: 'Subject Notes',
    description: 'Structured notes for DBMS, OS, CN, OOP, and more',
    to: '/subject-notes',
    category: 'Learning',
    keywords: ['notes', 'subject notes', 'dbms notes', 'os notes', 'cn notes', 'syllabus'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'materials',
    label: 'Study Materials',
    description: 'Downloadable PDFs, lecture slides, and reference guides',
    to: '/materials',
    category: 'Learning',
    keywords: ['materials', 'study materials', 'pdfs', 'slides', 'resources', 'books'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'exams',
    label: 'Examinations',
    description: 'Take scheduled exams and view past exam results',
    to: '/exams',
    category: 'Assessment',
    keywords: ['exams', 'examinations', 'test', 'tests', 'exam history'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'documents',
    label: 'Handwritten Notes Analyzer',
    description: 'Upload PDFs and generate AI analysis reports',
    to: '/ai/documents',
    category: 'AI Studio',
    keywords: ['handwritten', 'documents', 'pdf summarizer', 'upload notes', 'analyzer'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'saved-notes',
    label: 'Saved Notes',
    description: 'Personal study notes and bookmarks',
    to: '/ai/notes',
    category: 'AI Studio',
    keywords: ['saved notes', 'bookmarks', 'my notes'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'study-planner',
    label: 'Study Planner',
    description: 'Plan daily study tasks and track schedule milestones',
    to: '/ai/planner-db',
    category: 'Productivity',
    keywords: ['planner', 'study planner', 'schedule', 'timetable', 'tasks'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'question-gen',
    label: 'Question Generator',
    description: 'Generate custom MCQs and short/long exam questions',
    to: '/ai/questions',
    category: 'AI Studio',
    keywords: ['question gen', 'question generator', 'generate questions'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'community',
    label: 'Community',
    description: 'Ask questions and collaborate with peers',
    to: '/community',
    category: 'Community',
    keywords: ['community', 'forum', 'discussions', 'posts'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'career',
    label: 'Career Prep',
    description: 'Interview readiness and career guidance',
    to: '/career',
    category: 'Career',
    keywords: ['career', 'jobs', 'interview', 'placement'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'profile',
    label: 'Profile',
    description: 'View and edit your personal & academic profile',
    to: '/dashboard/profile',
    category: 'Account',
    keywords: ['profile', 'my profile', 'my account', 'account', 'avatar'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'Account settings, password change, and preferences',
    to: '/dashboard/profile',
    category: 'Account',
    keywords: ['settings', 'preferences', 'dark mode', 'password', 'account settings'],
    roles: ['student', 'teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'teacher-dashboard',
    label: 'Teacher Studio',
    description: 'Manage courses, exams, and student progress',
    to: '/teacher',
    category: 'Educator',
    keywords: ['teacher', 'manage courses', 'manage exams', 'educator'],
    roles: ['teacher', 'admin'],
    lockedForGuest: true,
  },
  {
    id: 'admin-dashboard',
    label: 'Admin Console',
    description: 'Platform analytics and user management',
    to: '/admin',
    category: 'Admin',
    keywords: ['admin', 'user management', 'users'],
    roles: ['admin'],
    lockedForGuest: true,
  },
];

export const SUGGESTED_COMMANDS = [
  'Open AI Tutor',
  'Go to DSA Studio',
  'Open AI Practice',
  'Show my profile',
  'Open Study Materials',
];

const COMMAND_PREFIX_REGEX = /^(open|go\s+to|goto|launch|take\s+me\s+to|show\s+my|show|navigate\s+to|switch\s+to|start|view|visit)\s+/i;
const SEARCH_PREFIX_REGEX = /^(find|search\s+for|search|look\s+up)\s+/i;

/**
 * Compute Levenshtein edit distance for typo tolerance
 */
const levenshtein = (a, b) => {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
};

/**
 * Strip natural-language command/search prefixes and return intent + normalized target
 */
export const parseQueryIntent = (rawQuery = '') => {
  const trimmed = rawQuery.trim();
  const isCommand = COMMAND_PREFIX_REGEX.test(trimmed);
  const isSearchPrefix = SEARCH_PREFIX_REGEX.test(trimmed);

  let cleanTerm = trimmed
    .replace(COMMAND_PREFIX_REGEX, '')
    .replace(SEARCH_PREFIX_REGEX, '')
    .replace(/^(the|a|an|my)\s+/i, '')
    .trim();

  if (!cleanTerm) cleanTerm = trimmed;

  return {
    raw: trimmed,
    isCommand,
    isSearchPrefix,
    cleanTerm: cleanTerm.toLowerCase(),
  };
};

/**
 * Score a feature against a normalized query (supports exact, prefix, substring, and fuzzy matching)
 */
const scoreFeature = (feature, cleanTerm) => {
  if (!cleanTerm) return 0;
  const label = feature.label.toLowerCase();

  if (label === cleanTerm) return 100;
  if (feature.keywords.some((k) => k === cleanTerm)) return 95;
  if (label.startsWith(cleanTerm)) return 85;
  if (label.includes(cleanTerm)) return 75;
  if (feature.keywords.some((k) => k.includes(cleanTerm) || (k.length >= 4 && cleanTerm.includes(k)))) return 65;

  // Token overlap + fuzzy matching for typos (e.g., "dashbord", "tutr", "materails")
  const queryWords = cleanTerm.split(/\s+/).filter((w) => w.length >= 3);
  const targetTokens = [...label.split(/\s+/), ...feature.keywords.flatMap((k) => k.split(/\s+/))];

  let bestFuzzy = 0;
  for (const qw of queryWords) {
    for (const tt of targetTokens) {
      if (tt.length < 3) continue;
      if (tt.startsWith(qw)) {
        bestFuzzy = Math.max(bestFuzzy, 60);
      } else {
        const dist = levenshtein(qw, tt);
        const maxAllowed = qw.length >= 6 ? 2 : 1;
        if (dist <= maxAllowed) {
          bestFuzzy = Math.max(bestFuzzy, 55 - dist * 10);
        }
      }
    }
  }

  if (feature.description.toLowerCase().includes(cleanTerm)) {
    bestFuzzy = Math.max(bestFuzzy, 40);
  }

  return bestFuzzy;
};

/**
 * Return ranked matching EduNexa features for the current user role
 */
export const matchFeatures = (rawQuery, userRole = 'student') => {
  const { cleanTerm } = parseQueryIntent(rawQuery);
  const role = userRole || 'student';

  const accessible = EDU_FEATURES.filter((f) => f.roles.includes(role));
  if (!cleanTerm) {
    return accessible.filter((f) => f.popular);
  }

  return accessible
    .map((feature) => ({
      ...feature,
      score: scoreFeature(feature, cleanTerm),
    }))
    .filter((f) => f.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);
};

const RECENT_STORAGE_KEY = 'edunexa_recent_pages';

export const getRecentPages = () => {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 4) : [];
  } catch {
    return [];
  }
};

export const recordRecentPage = (item) => {
  if (!item?.to || !item?.label) return;
  try {
    const existing = getRecentPages().filter((p) => p.to !== item.to);
    const next = [{ id: item.id || item.to, label: item.label, to: item.to, category: item.category || 'Recent' }, ...existing].slice(0, 4);
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
  } catch {}
};
