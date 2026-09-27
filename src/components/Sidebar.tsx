import React from 'react';
import {
  LayoutDashboard,
  UploadCloud,
  Loader2,
  BookOpen,
  HelpCircle,
  Award,
  Zap,
  ChevronRight,
  Sparkles,
  X,
  FileText
} from 'lucide-react';
import type { AppView, StudySession, WorkspaceTab } from '../types';

interface SidebarProps {
  currentView: AppView;
  currentSession: StudySession | null;
  activeWorkspaceTab: WorkspaceTab;
  sessionsCount: number;
  processingFileName?: string;
  isOpen: boolean;
  onClose: () => void;
  onNavigateDashboard: () => void;
  onNavigateUpload: () => void;
  onNavigateWorkspaceTab: (tab: WorkspaceTab) => void;
  onStartDemo: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  currentSession,
  activeWorkspaceTab,
  sessionsCount,
  processingFileName,
  isOpen,
  onClose,
  onNavigateDashboard,
  onNavigateUpload,
  onNavigateWorkspaceTab,
  onStartDemo
}) => {
  const isWorkspace = currentView === 'workspace' && currentSession !== null;
  const isProcessing = currentView === 'processing';

  const handleNavClick = (action: () => void) => {
    action();
    if (window.innerWidth < 1024) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-white dark:bg-[#111827] border-r border-slate-200 dark:border-slate-800 transition-transform duration-200 ease-in-out flex flex-col justify-between overflow-y-auto no-print ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 space-y-6">
          {/* Mobile Close Button */}
          <div className="flex items-center justify-between lg:hidden pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Navigation</span>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Primary Navigation */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-3 mb-2">
              Workspace
            </div>
            <nav className="space-y-1">
              {/* Dashboard Link */}
              <button
                onClick={() => handleNavClick(onNavigateDashboard)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  currentView === 'dashboard'
                    ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 shadow-2xs border border-indigo-100 dark:border-indigo-900/60'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <LayoutDashboard className="w-4 h-4 text-indigo-500" />
                  <span>Dashboard</span>
                </div>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">
                  {sessionsCount}
                </span>
              </button>

              {/* Upload Material Link */}
              <button
                onClick={() => handleNavClick(onNavigateUpload)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  currentView === 'upload'
                    ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 shadow-2xs border border-indigo-100 dark:border-indigo-900/60'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <UploadCloud className="w-4 h-4 text-indigo-500" />
                  <span>Study Material</span>
                </div>
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                  + Upload
                </span>
              </button>

              {/* Processing Item (Shown when running) */}
              {isProcessing && (
                <div className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 animate-pulse">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Loader2 className="w-4 h-4 animate-spin text-amber-500 flex-shrink-0" />
                    <span className="truncate">Processing...</span>
                  </div>
                  {processingFileName && (
                    <span className="text-[9px] truncate max-w-[70px] opacity-75">
                      {processingFileName}
                    </span>
                  )}
                </div>
              )}
            </nav>
          </div>

          {/* Study Flow (Learning Pipeline) */}
          <div className="pt-2">
            <div className="flex items-center justify-between px-3 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Study Flow
              </span>
              {isWorkspace && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/80">
                  Active
                </span>
              )}
            </div>

            {isWorkspace && currentSession ? (
              <div className="space-y-1">
                {/* Active Session Info Card */}
                <div className="px-3 py-2 mb-2 bg-slate-50 dark:bg-[#182234] rounded-xl border border-slate-200/80 dark:border-slate-800 text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block truncate">
                    {currentSession.subject}
                  </span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate" title={currentSession.title}>
                    {currentSession.title}
                  </span>
                </div>

                {/* 1. Revision Notes */}
                <button
                  onClick={() => handleNavClick(() => onNavigateWorkspaceTab('notes'))}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    currentView === 'workspace' && activeWorkspaceTab === 'notes'
                      ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/60'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <BookOpen className="w-4 h-4 text-indigo-500" />
                    <span>Revision Notes</span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {currentSession.notes.keyConcepts.length} concepts
                  </span>
                </button>

                {/* 2. Practice Quiz */}
                <button
                  onClick={() => handleNavClick(() => onNavigateWorkspaceTab('quiz'))}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    currentView === 'workspace' && activeWorkspaceTab === 'quiz'
                      ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/60'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 text-indigo-500" />
                    <span>Practice Quiz</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 font-bold">
                    {currentSession.quiz.length}
                  </span>
                </button>

                {/* 3. Results & Weak Topics */}
                {currentSession.results ? (
                  <button
                    onClick={() => handleNavClick(() => onNavigateWorkspaceTab('results'))}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      currentView === 'workspace' && activeWorkspaceTab === 'results'
                        ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/60'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Award className="w-4 h-4 text-amber-500" />
                      <span>Results & Weak Topics</span>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        currentSession.results.percentage >= 80
                          ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300'
                          : currentSession.results.percentage >= 60
                          ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300'
                          : 'bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300'
                      }`}
                    >
                      {currentSession.results.percentage}%
                    </span>
                  </button>
                ) : (
                  <div
                    onClick={() => handleNavClick(() => onNavigateWorkspaceTab('quiz'))}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400 cursor-pointer"
                    title="Take quiz to unlock weak-topic diagnosis"
                  >
                    <div className="flex items-center gap-2.5">
                      <Award className="w-4 h-4 text-slate-400 opacity-60" />
                      <span>Results & Topics</span>
                    </div>
                    <span className="text-[10px] italic">Take quiz</span>
                  </div>
                )}
              </div>
            ) : (
              /* Informative Study Flow Roadmap when no session is loaded */
              <div className="p-3 bg-slate-50 dark:bg-[#182234] rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2 text-xs">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Select a session to activate the 3-step study loop:
                </p>
                <div className="space-y-1.5 text-slate-600 dark:text-slate-300 text-[11px]">
                  <div className="flex items-center gap-2 opacity-80">
                    <span className="w-4 h-4 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-[9px] font-bold">1</span>
                    <span>Revision Notes</span>
                  </div>
                  <div className="flex items-center gap-2 opacity-80">
                    <span className="w-4 h-4 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-[9px] font-bold">2</span>
                    <span>Practice Quiz</span>
                  </div>
                  <div className="flex items-center gap-2 opacity-80">
                    <span className="w-4 h-4 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-[9px] font-bold">3</span>
                    <span>Weak-Topic Loop</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Footer with Demo Prompt */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <button
            onClick={() => handleNavClick(onStartDemo)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/40 rounded-xl border border-amber-200/80 dark:border-amber-800/80 transition-all shadow-2xs"
            title="Instant realistic lecture demo session"
          >
            <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500 flex-shrink-0" />
            <span>⚡ Try Demo Lecture</span>
          </button>

          <div className="text-[10px] text-center text-slate-400 dark:text-slate-500">
            Nexora StudyFlow AI v2.0
          </div>
        </div>
      </aside>
    </>
  );
};
