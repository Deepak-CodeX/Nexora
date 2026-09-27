import React from 'react';
import {
  Menu,
  Moon,
  Sun,
  Key,
  Zap,
  BookOpen,
  ArrowLeft,
  Database,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import type { AppView, StudySession } from '../types';
import { getStoredApiKey } from '../services/aiService';
import { useTheme } from '../context/ThemeContext';

interface HeaderProps {
  currentView: AppView;
  currentSession: StudySession | null;
  onNavigateDashboard: () => void;
  onStartDemo: () => void;
  onOpenApiKeyModal: () => void;
  onOpenWorkspaceDataModal: () => void;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  currentSession,
  onNavigateDashboard,
  onStartDemo,
  onOpenApiKeyModal,
  onOpenWorkspaceDataModal,
  onToggleSidebar
}) => {
  const hasKey = !!getStoredApiKey();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile Toggle & Brand */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          {/* Mobile Sidebar Hamburger Toggle */}
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Return to Dashboard (Contextual button when not on dashboard) */}
          {currentView !== 'dashboard' && (
            <button
              onClick={onNavigateDashboard}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-slate-700/80 rounded-xl transition-all border border-slate-200/80 dark:border-slate-700"
              title="Return to Dashboard"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>
          )}

          {/* Logo & Brand Identity */}
          <div
            onClick={onNavigateDashboard}
            className="flex items-center gap-2.5 cursor-pointer select-none group flex-shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-indigo-700 flex items-center justify-center text-white shadow-sm shadow-indigo-500/25 group-hover:scale-105 transition-transform">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-slate-900 dark:text-white tracking-tight">
                  Nexora
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/80">
                  StudyFlow AI
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 -mt-0.5 hidden xl:block">
                AI Academic Study Workspace
              </p>
            </div>
          </div>
        </div>

        {/* Center: Contextual Active State Indicator */}
        <div className="hidden md:flex items-center gap-2 text-xs min-w-0 max-w-md truncate">
          {currentView === 'dashboard' && (
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              Study Hub & Recent Sessions
            </span>
          )}
          {currentView === 'upload' && (
            <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium">
              <span>Study Material</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-indigo-600 dark:text-indigo-400 font-semibold">Upload Lecture</span>
            </div>
          )}
          {currentView === 'processing' && (
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping flex-shrink-0" />
              <span className="font-semibold text-xs">Transforming Lecture...</span>
            </div>
          )}
          {currentView === 'workspace' && currentSession && (
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-[#182234] border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 max-w-sm truncate">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
              <span className="font-semibold truncate">{currentSession.title}</span>
            </div>
          )}
        </div>

        {/* Right: Actions, Night Study Mode & Config */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
          {/* Quick Demo Trigger Button (Visible when not in workspace) */}
          {currentView !== 'workspace' && (
            <button
              onClick={onStartDemo}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/40 border border-amber-200/80 dark:border-amber-800/80 rounded-xl transition-all shadow-2xs"
              title="Instantly test realistic lecture demo session"
            >
              <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span className="hidden md:inline">Try Demo Lecture</span>
              <span className="md:hidden">Demo</span>
            </button>
          )}

          {/* Workspace Data Modal Trigger (Export/Import Readiness) */}
          <button
            onClick={onOpenWorkspaceDataModal}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"
            title="Export or Import Study Sessions JSON"
          >
            <Database className="w-3.5 h-3.5 text-indigo-500" />
            <span className="hidden lg:inline">Workspace Data</span>
          </button>

          {/* Night Study Mode (Theme Switcher) */}
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-all"
            title={theme === 'dark' ? 'Switch to Daylight Mode' : 'Switch to Night Study Mode'}
            aria-label="Toggle Night Study Mode"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>

          {/* Gemini AI Key Configuration Modal Trigger */}
          <button
            onClick={onOpenApiKeyModal}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-xl border transition-all ${
              hasKey
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
                : 'bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Configure Gemini API Key (Optional — Offline engine available)"
          >
            <Key className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{hasKey ? 'Gemini Active' : 'Gemini AI'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
