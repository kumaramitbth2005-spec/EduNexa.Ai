import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const SIDEBAR_STORAGE_KEY = 'edunexa_sidebar_collapsed';

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const location = useLocation();

  // Persist desktop sidebar collapse preference
  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(isCollapsed));
    } catch {}
  }, [isCollapsed]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  // Prevent background scrolling when mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <div className="flex h-[100dvh] w-full max-w-full overflow-hidden bg-gray-50 dark:bg-gray-950">
      {/* Mobile/Tablet Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] min-[1025px]:hidden transition-opacity duration-300"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile/Tablet Slide-out Drawer */}
      <aside
        role={mobileOpen ? 'dialog' : undefined}
        aria-modal={mobileOpen ? 'true' : undefined}
        aria-label="Mobile navigation"
        className={`
          fixed top-0 left-0 z-50 h-full w-[82vw] max-w-[300px] transform transition-transform duration-300 ease-in-out min-[1025px]:hidden
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <Sidebar onClose={() => setMobileOpen(false)} />
      </aside>

      {/* Desktop Collapsible Sidebar + Edge Toggle Button */}
      <div className="relative hidden min-[1025px]:flex h-full flex-shrink-0 z-30">
        <aside
          className={`h-full overflow-hidden transition-all duration-300 ease-in-out ${
            isCollapsed ? 'w-0' : 'w-64'
          }`}
        >
          <div className="w-64 h-full">
            <Sidebar onClose={() => setIsCollapsed(true)} />
          </div>
        </aside>

        <button
          type="button"
          onClick={() => setIsCollapsed((prev) => !prev)}
          aria-label={isCollapsed ? 'Show sidebar' : 'Hide sidebar'}
          title={isCollapsed ? 'Show sidebar' : 'Hide sidebar'}
          className={`
            flex items-center justify-center w-7 h-7 rounded-full
            bg-white dark:bg-gray-800 border border-purple-200 dark:border-purple-700
            text-primary-600 dark:text-purple-300 shadow-md
            hover:shadow-lg hover:scale-110 hover:bg-purple-50 dark:hover:bg-purple-900/50
            transition-all duration-300 ease-in-out absolute top-4 z-30
            ${isCollapsed ? '-right-4' : '-right-3.5'}
          `}
        >
          <ChevronLeft
            className={`w-4 h-4 transition-transform duration-300 ${
              isCollapsed ? 'rotate-180' : 'rotate-0'
            }`}
          />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex flex-col flex-1 min-w-0 w-full overflow-hidden transition-all duration-300 relative z-0">
        <Topbar onMenuClick={() => setMobileOpen(true)} sidebarCollapsed={isCollapsed} />
        <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden p-3 sm:p-4 md:p-6 scrollbar-thin relative z-0">
          <div className="max-w-7xl mx-auto min-w-0 animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

