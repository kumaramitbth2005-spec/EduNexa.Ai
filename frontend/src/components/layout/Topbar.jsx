import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu, Bell, Sun, Moon, Search, X, Command, ArrowRight,
  LayoutDashboard, BookOpen, FileText, Brain, PenSquare, Terminal,
  Layers, Award, Zap, User, Settings, Compass, Clock, Sparkles, Lock, LogOut, Trash2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  notificationService,
  courseService,
  materialService,
  subjectNotesService,
  dsaService,
} from '../../services';
import {
  SUGGESTED_COMMANDS,
  parseQueryIntent,
  matchFeatures,
  getRecentPages,
  recordRecentPage,
} from '../../utils/commandSearch';

const ICON_MAP = {
  dashboard: LayoutDashboard,
  'explore-hub': Compass,
  'ai-tutor': Brain,
  'ai-practice': Zap,
  'dsa-studio': Terminal,
  courses: BookOpen,
  'my-learning': Award,
  'subject-notes': FileText,
  materials: Layers,
  exams: PenSquare,
  profile: User,
  settings: Settings,
};

const HighlightText = ({ text = '', query = '' }) => {
  if (!query.trim()) return <>{text}</>;
  const safe = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = String(text).split(new RegExp(`(${safe})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.trim().toLowerCase() ? (
          <mark
            key={i}
            className="bg-primary-100 dark:bg-primary-900/60 text-primary-800 dark:text-primary-200 rounded px-0.5 font-semibold"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
};

export default function Topbar({ onMenuClick, sidebarCollapsed = false }) {
  const { darkMode, toggleDarkMode, user, isGuest, logout, openGuestUpgradeModal } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Global Search & Command Center state
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [mobileSearchExpanded, setMobileSearchExpanded] = useState(false);
  const [searchingApi, setSearchingApi] = useState(false);
  const [apiResults, setApiResults] = useState({ courses: [], materials: [], notes: [], dsa: [] });
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentPages, setRecentPages] = useState(() => getRecentPages());

  const navigate = useNavigate();
  const notifRef = useRef(null);
  const profileMenuRef = useRef(null);
  const searchContainerRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (!isGuest) {
      loadNotifications();
    }
  }, [isGuest]);

  // Outside click / tap and Escape closes dropdowns
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false);
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) setShowProfileMenu(false);
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setIsSearchOpen(false);
        setMobileSearchExpanded(false);
      }
    };
    const escHandler = (e) => {
      if (e.key === 'Escape') {
        setShowNotifs(false);
        setShowProfileMenu(false);
        setIsSearchOpen(false);
        setMobileSearchExpanded(false);
      }
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    window.addEventListener('keydown', escHandler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler);
      window.removeEventListener('keydown', escHandler);
    };
  }, []);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
        setRecentPages(getRecentPages());
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const loadNotifications = async () => {
    try {
      const { data } = await notificationService.getNotifications({ limit: 5 });
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {}
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.isRead) {
      try {
        await notificationService.markRead(notif._id);
        setNotifications((prev) => prev.map((n) => (n._id === notif._id ? { ...n, isRead: true } : n)));
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {}
    }
    setShowNotifs(false);
    if (notif.link) {
      navigate(notif.link);
    }
  };

  const handleDeleteNotification = async (e, id, wasUnread) => {
    e.stopPropagation();
    try {
      await notificationService.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      if (wasUnread) setUnreadCount((c) => Math.max(0, c - 1));
    } catch {}
  };

  const intent = useMemo(() => parseQueryIntent(searchQuery), [searchQuery]);
  const matchedFeatures = useMemo(
    () => matchFeatures(searchQuery, isGuest ? 'guest' : (user?.role || 'student')),
    [searchQuery, isGuest, user?.role]
  );

  // Debounced live search across backend APIs
  useEffect(() => {
    const term = intent.cleanTerm;
    if (!isSearchOpen || !term || term.length < 2) {
      setApiResults({ courses: [], materials: [], notes: [], dsa: [] });
      setSearchingApi(false);
      return;
    }

    let cancelled = false;
    setSearchingApi(true);

    const timer = setTimeout(async () => {
      try {
        const requests = [
          courseService.getCourses({ search: term, limit: 4 }),
          ...(isGuest
            ? []
            : [
                materialService.getMaterials({ search: term, limit: 3 }),
                subjectNotesService.getNotes({ search: term, limit: 3 }),
                dsaService.getTopics({ search: term, limit: 3 }),
              ]),
        ];

        const settled = await Promise.allSettled(requests);
        if (cancelled) return;

        const courses = settled[0]?.status === 'fulfilled' ? (settled[0].value.data?.courses || []) : [];
        const materials = !isGuest && settled[1]?.status === 'fulfilled' ? (settled[1].value.data?.materials || []) : [];
        const notes = !isGuest && settled[2]?.status === 'fulfilled' ? (settled[2].value.data?.notes || []) : [];
        const dsa = !isGuest && settled[3]?.status === 'fulfilled' ? (settled[3].value.data?.topics || []) : [];

        setApiResults({ courses, materials, notes, dsa });
      } catch {
        if (!cancelled) setApiResults({ courses: [], materials: [], notes: [], dsa: [] });
      } finally {
        if (!cancelled) setSearchingApi(false);
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [intent.cleanTerm, isSearchOpen, isGuest]);

  // Flatten all actionable results for keyboard navigation
  const allItems = useMemo(() => {
    const items = [];

    // Sensitive command check: logout
    if (intent.cleanTerm === 'logout' || intent.cleanTerm === 'sign out') {
      items.push({
        key: 'cmd-logout',
        type: 'sensitive',
        label: 'Sign Out of EduNexa',
        subtitle: 'Requires confirmation before logging out',
        action: 'logout',
      });
    }

    // Recent pages when query is empty
    if (!intent.raw && recentPages.length > 0) {
      recentPages.forEach((p) => {
        items.push({
          key: `recent-${p.to}`,
          type: 'recent',
          id: p.id,
          label: p.label,
          subtitle: 'Recently accessed',
          to: p.to,
          category: p.category,
        });
      });
    }

    // Features & Commands
    matchedFeatures.forEach((f) => {
      items.push({
        key: `feat-${f.id}`,
        type: 'feature',
        id: f.id,
        label: f.label,
        subtitle: f.description,
        to: f.to,
        category: f.category,
        score: f.score || 0,
        lockedForGuest: f.lockedForGuest,
      });
    });

    // Live Courses
    apiResults.courses.forEach((c) => {
      items.push({
        key: `course-${c._id}`,
        type: 'course',
        label: c.title,
        subtitle: `${c.category || 'Course'} • ${c.level || 'All Levels'}`,
        to: `/courses/${c._id}`,
        category: 'Course',
      });
    });

    // Live Study Materials
    apiResults.materials.forEach((m) => {
      items.push({
        key: `mat-${m._id}`,
        type: 'material',
        label: m.title,
        subtitle: `${m.subject || m.category || 'Study Material'}`,
        to: `/materials?search=${encodeURIComponent(m.title)}`,
        category: 'Material',
      });
    });

    // Live Subject Notes
    apiResults.notes.forEach((n) => {
      items.push({
        key: `note-${n._id}`,
        type: 'note',
        label: n.title,
        subtitle: `${n.subject || 'Subject Note'}`,
        to: `/subject-notes`,
        category: 'Notes',
      });
    });

    // Live DSA Topics
    apiResults.dsa.forEach((d) => {
      items.push({
        key: `dsa-${d._id || d.slug}`,
        type: 'dsa',
        label: d.title || d.name,
        subtitle: `DSA Studio • ${d.difficulty || 'Practice'}`,
        to: `/dsa`,
        category: 'DSA',
      });
    });

    return items;
  }, [intent.raw, intent.cleanTerm, recentPages, matchedFeatures, apiResults]);

  useEffect(() => {
    setActiveIndex(0);
  }, [searchQuery, allItems.length]);

  const executeItem = useCallback(
    (item) => {
      if (!item) return;

      if (item.action === 'logout') {
        setIsSearchOpen(false);
        setMobileSearchExpanded(false);
        if (window.confirm('Are you sure you want to log out of EduNexa?')) {
          logout();
        }
        return;
      }

      if (isGuest && item.lockedForGuest) {
        setIsSearchOpen(false);
        setMobileSearchExpanded(false);
        openGuestUpgradeModal(item.label);
        return;
      }

      recordRecentPage({ id: item.id, label: item.label, to: item.to, category: item.category });
      setRecentPages(getRecentPages());
      setIsSearchOpen(false);
      setMobileSearchExpanded(false);
      setSearchQuery('');
      navigate(item.to);
    },
    [isGuest, logout, navigate, openGuestUpgradeModal]
  );

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setIsSearchOpen(true);
      return;
    }

    if (allItems.length > 0) {
      const target = allItems[activeIndex] || allItems[0];
      executeItem(target);
      return;
    }

    // Fallback: navigate to course search
    setIsSearchOpen(false);
    navigate(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsSearchOpen(false);
      setMobileSearchExpanded(false);
      searchInputRef.current?.blur();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isSearchOpen) setIsSearchOpen(true);
      setActiveIndex((prev) => (allItems.length > 0 ? (prev + 1) % allItems.length : 0));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (allItems.length > 0 ? (prev - 1 + allItems.length) % allItems.length : 0));
    }
  };

  return (
    <header
      className={`bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 py-2.5 sm:py-3 px-3 sm:pr-4 flex items-center gap-2 sm:gap-3 sticky top-0 z-20 transition-all duration-300 ${
        sidebarCollapsed ? 'min-[1025px]:pl-8' : 'sm:pl-4'
      }`}
    >
      {/* Mobile/Tablet menu button */}
      <button
        type="button"
        onClick={onMenuClick}
        className="min-[1025px]:hidden p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex-shrink-0"
        aria-label="Open navigation menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile compact brand title (visible when search is collapsed) */}
      {!mobileSearchExpanded && (
        <span
          onClick={() => navigate(isGuest ? '/explore' : '/dashboard')}
          className="sm:hidden text-base font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent truncate cursor-pointer"
        >
          EduNexa
        </span>
      )}

      {/* Global Smart Search & Command Center */}
      <div
        className={`relative min-w-0 ${
          mobileSearchExpanded
            ? 'fixed inset-x-0 top-0 h-14 px-3 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 z-40 flex items-center gap-2 sm:static sm:h-auto sm:p-0 sm:bg-transparent sm:border-0 sm:flex-1 sm:max-w-xl'
            : 'hidden sm:block sm:flex-1 sm:max-w-xl'
        }`}
        ref={searchContainerRef}
      >
        <form onSubmit={handleSearchSubmit} className="flex-1 min-w-0">
          <div className="relative flex items-center">
            <Search className="absolute left-3 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onFocus={() => {
                setIsSearchOpen(true);
                setRecentPages(getRecentPages());
              }}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (!isSearchOpen) setIsSearchOpen(true);
              }}
              onKeyDown={handleInputKeyDown}
              placeholder="Search courses, materials, or type a command..."
              aria-label="Global search and command center"
              aria-expanded={isSearchOpen}
              className="w-full min-w-0 pl-9 pr-9 sm:pr-16 py-2 text-sm bg-gray-100 dark:bg-gray-800 border border-transparent focus:border-primary-400 dark:focus:border-primary-600 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:bg-white dark:focus:bg-gray-900 focus:ring-2 focus:ring-primary-500/20 transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                className="absolute right-2.5 p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center gap-0.5 absolute right-2.5 px-1.5 py-0.5 text-[10px] font-semibold text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded shadow-sm pointer-events-none">
                <Command className="w-2.5 h-2.5" />K
              </kbd>
            )}
          </div>
        </form>

        {mobileSearchExpanded && (
          <button
            type="button"
            onClick={() => {
              setMobileSearchExpanded(false);
              setIsSearchOpen(false);
            }}
            className="sm:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 flex-shrink-0"
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Smart Search Dropdown */}
        {isSearchOpen && (
          <div className="fixed left-2 right-2 top-14 sm:absolute sm:left-0 sm:right-0 sm:top-full sm:mt-2 card shadow-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 z-50 overflow-hidden animate-fade-in max-h-[75dvh] flex flex-col">
            {/* Suggested Commands Strip (when empty) */}
            {!intent.raw && (
              <div className="px-3.5 py-2.5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-800/40">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5 mb-2">
                  <Sparkles className="w-3 h-3 text-primary-500" />
                  <span>Try a Command</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_COMMANDS.map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => {
                        setSearchQuery(cmd);
                        searchInputRef.current?.focus();
                      }}
                      className="text-xs px-2.5 py-1 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Results List */}
            <div className="overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800/70">
              {allItems.length === 0 && !searchingApi ? (
                <div className="p-6 text-center">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    No matching features, courses, or materials found for "{searchQuery}"
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Try "Open AI Tutor", "Go to DSA Studio", or search a topic like "Java" or "DBMS".
                  </p>
                </div>
              ) : (
                allItems.map((item, idx) => {
                  const Icon =
                    item.action === 'logout'
                      ? LogOut
                      : item.type === 'recent'
                      ? Clock
                      : ICON_MAP[item.id] ||
                        (item.type === 'course'
                          ? BookOpen
                          : item.type === 'material'
                          ? Layers
                          : item.type === 'dsa'
                          ? Terminal
                          : FileText);

                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => executeItem(item)}
                      className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-3 transition-colors ${
                        isActive
                          ? 'bg-primary-50 dark:bg-primary-950/50'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            isActive
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-100 dark:bg-gray-800 text-primary-600 dark:text-primary-400'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            <HighlightText text={item.label} query={intent.cleanTerm} />
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{item.subtitle}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                          {item.category || item.type}
                        </span>
                        {isGuest && item.lockedForGuest ? (
                          <Lock className="w-3.5 h-3.5 text-purple-500" />
                        ) : (
                          <ArrowRight className={`w-3.5 h-3.5 ${isActive ? 'text-primary-600' : 'text-gray-400'}`} />
                        )}
                      </div>
                    </button>
                  );
                })
              )}

              {searchingApi && (
                <div className="px-3.5 py-2 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <div className="w-3.5 h-3.5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                  <span>Searching courses and study materials...</span>
                </div>
              )}
            </div>

            {/* Footer Keyboard Hints */}
            <div className="px-3.5 py-2 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
              <span>↑↓ Navigate • Enter Open • Esc Close</span>
              <span className="hidden sm:inline font-medium text-primary-600 dark:text-primary-400">
                EduNexa Command Center
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 sm:gap-2 ml-auto flex-shrink-0">
        {/* Mobile expandable search trigger */}
        <button
          type="button"
          onClick={() => {
            setShowNotifs(false);
            setShowProfileMenu(false);
            setMobileSearchExpanded(true);
            setIsSearchOpen(true);
            setRecentPages(getRecentPages());
            setTimeout(() => searchInputRef.current?.focus(), 20);
          }}
          className="sm:hidden min-w-[38px] min-h-[38px] flex items-center justify-center p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="Open search"
        >
          <Search className="w-5 h-5" />
        </button>

        {/* Dark mode toggle */}
        <button
          type="button"
          onClick={toggleDarkMode}
          className="min-w-[38px] min-h-[38px] flex items-center justify-center p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setShowProfileMenu(false);
              setIsSearchOpen(false);
              setShowNotifs((prev) => {
                const next = !prev;
                if (next && !isGuest) loadNotifications();
                return next;
              });
            }}
            aria-label="Notifications"
            aria-expanded={showNotifs}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="fixed left-3 right-3 top-14 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 card shadow-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 z-50 animate-slide-up max-h-[75dvh] sm:max-h-96 overflow-hidden flex flex-col">
              <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-sm text-gray-900 dark:text-white">
                  Notifications {unreadCount > 0 && `(${unreadCount})`}
                </h3>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button type="button" onClick={markAllRead} className="text-xs text-primary-600 hover:underline">
                      Mark all read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowNotifs(false)}
                    aria-label="Close notifications"
                    className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <X className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
              </div>
              <div className="overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-sm text-gray-500">
                    {isGuest ? 'Sign in to receive course and exam notifications.' : 'No notifications yet'}
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n._id}
                      onClick={() => handleNotificationClick(n)}
                      className={`p-3 border-b border-gray-100 dark:border-gray-800 flex items-start justify-between gap-2 ${
                        !n.isRead ? 'bg-primary-50/70 dark:bg-primary-950/30' : ''
                      } hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{n.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{n.body}</p>
                        <p className="text-[11px] text-gray-400 mt-1">{new Date(n.createdAt).toLocaleDateString()}</p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteNotification(e, n._id, !n.isRead)}
                        aria-label="Delete notification"
                        className="p-1 text-gray-400 hover:text-rose-500 rounded flex-shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar & Responsive Account Menu */}
        <div className="relative" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => {
              setShowNotifs(false);
              setIsSearchOpen(false);
              setShowProfileMenu((v) => !v);
            }}
            aria-label="Open account menu"
            aria-expanded={showProfileMenu}
            className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-white font-semibold text-sm cursor-pointer flex-shrink-0 ring-2 ring-transparent hover:ring-primary-300 dark:hover:ring-primary-700 transition-all overflow-hidden"
          >
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name || 'User'} className="w-full h-full object-cover" />
            ) : (
              user?.name?.charAt(0)?.toUpperCase() || 'U'
            )}
          </button>

          {showProfileMenu && (
            <div className="fixed left-3 right-3 top-14 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-64 card shadow-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 z-50 animate-slide-up overflow-hidden">
              <div className="p-3.5 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 overflow-hidden">
                  {user?.avatar ? (
                    <img src={user.avatar} alt={user.name || 'User'} className="w-full h-full object-cover" />
                  ) : (
                    user?.name?.charAt(0)?.toUpperCase() || 'U'
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{user?.name || 'Student'}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email || (isGuest ? 'Guest Session' : '')}</p>
                </div>
              </div>

              <div className="p-1.5 space-y-0.5 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    if (isGuest) openGuestUpgradeModal('Profile');
                    else navigate('/dashboard/profile');
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left flex items-center gap-2.5 text-gray-700 dark:text-gray-200 hover:bg-primary-50 dark:hover:bg-primary-950/50 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>Profile & Settings</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate(isGuest ? '/explore' : '/my-learning');
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left flex items-center gap-2.5 text-gray-700 dark:text-gray-200 hover:bg-primary-50 dark:hover:bg-primary-950/50 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                >
                  <Award className="w-4 h-4" />
                  <span>{isGuest ? 'Explore Hub' : 'My Learning'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toggleDarkMode();
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left flex items-center justify-between text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                    <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
                  </span>
                  <span className="text-[11px] text-gray-400">{darkMode ? 'On' : 'Off'}</span>
                </button>

                <div className="my-1 border-t border-gray-100 dark:border-gray-800" />

                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left flex items-center gap-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{isGuest ? 'Exit Guest Mode' : 'Logout'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
