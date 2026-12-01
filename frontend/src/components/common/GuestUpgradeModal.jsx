import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, UserPlus, LogIn, Compass, X, Sparkles } from 'lucide-react';

export default function GuestUpgradeModal({ isOpen, onClose, featureName }) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-md p-6 sm:p-7 shadow-2xl border border-purple-200 dark:border-purple-900/60 bg-white dark:bg-gray-900 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-lg shadow-primary-500/30">
            <Lock className="w-7 h-7 text-white" />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            {featureName ? `${featureName} is a Member Feature` : 'Guest Preview Mode'}
          </span>

          <h2 className="text-xl font-bold text-gray-900 dark:text-white leading-snug">
            Create your free EduNexa account to unlock this feature!
          </h2>

          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2.5 leading-relaxed">
            Sign up in seconds to save your learning progress, submit assignments, chat with AI Tutor, and earn verified certificates.
          </p>
        </div>

        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate('/register');
            }}
            className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 shadow-md shadow-primary-500/20"
          >
            <UserPlus className="w-4 h-4" />
            <span>Create Account</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              navigate('/login');
            }}
            className="w-full py-2.5 px-4 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Login</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 px-4 rounded-xl text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors flex items-center justify-center gap-1.5"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Continue Exploring</span>
          </button>
        </div>
      </div>
    </div>
  );
}
