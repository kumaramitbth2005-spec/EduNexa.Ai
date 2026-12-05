import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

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

      {/* Desktop Sidebar (>= 1025px) */}
      <aside className="hidden min-[1025px]:flex w-64 h-full flex-shrink-0 z-30">
        <div className="w-64 h-full">
          <Sidebar />
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-col flex-1 min-w-0 w-full overflow-hidden relative z-0">
        <Topbar onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden p-3 sm:p-4 md:p-6 scrollbar-thin relative z-0">
          <div className="max-w-7xl mx-auto min-w-0 animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

