import React from 'react';
import {
  Plus,
  BookOpen,
  Clock,
  FileText,
  ArrowRight,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Zap,
  Award,
  Layers,
  GraduationCap
} from 'lucide-react';
import type { StudySession } from '../types';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { Card } from './ui/Card';
import { EmptyState } from './ui/EmptyState';

interface DashboardViewProps {
  sessions: StudySession[];
  onNewSession: () => void;
  onOpenSession: (session: StudySession) => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  onStartDemo: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  sessions,
  onNewSession,
  onOpenSession,
  onDeleteSession,
  onStartDemo
}) => {
  // Aggregate stats
  const completedQuizzesCount = sessions.filter((s) => s.results).length;
  const totalConceptsCount = sessions.reduce((acc, s) => acc + (s.notes?.keyConcepts?.length || 0), 0);
  const totalQuizQuestions = sessions.reduce((acc, s) => acc + (s.quiz?.length || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 animate-fadeIn">
      {/* Hero Welcome Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white p-6 sm:p-10 shadow-2xl border border-indigo-700/40">
        {/* Ambient glow effects */}
        <div className="absolute -right-16 -bottom-16 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/3 top-0 w-64 h-64 bg-violet-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-indigo-200">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            <span>Google for Developers × Hack2Skill • Prompt Wars</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Academic Mastery, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-white to-indigo-200">
              Without the Busywork.
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
            Upload your lecture slides or syllabus PDF to generate structured exam-ready revision notes, test yourself with a grounded practice quiz, and identify exactly what to revise next.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="md"
              onClick={onNewSession}
              leftIcon={<Plus className="w-4 h-4 text-white" />}
              className="bg-white text-indigo-950 hover:bg-indigo-50 border-white shadow-xl hover:shadow-indigo-500/20 font-bold"
            >
              Create Study Session
            </Button>

            <Button
              variant="outline"
              size="md"
              onClick={onStartDemo}
              leftIcon={<Zap className="w-4 h-4 text-amber-300 fill-amber-300" />}
              className="text-white border-white/25 hover:bg-white/10 backdrop-blur-sm"
            >
              ⚡ Try Demo (Binary Search Trees)
            </Button>
          </div>
        </div>

        {/* 4-Step Study Flow Stepper Highlight */}
        <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-indigo-500/30 flex items-center justify-center text-[10px] font-bold text-indigo-200">1</span>
            <span>Lecture Ingestion</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-indigo-500/30 flex items-center justify-center text-[10px] font-bold text-indigo-200">2</span>
            <span>Revision Notes</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-indigo-500/30 flex items-center justify-center text-[10px] font-bold text-indigo-200">3</span>
            <span>Practice Quiz</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-indigo-500/30 flex items-center justify-center text-[10px] font-bold text-indigo-200">4</span>
            <span>Weak-Topic Loop</span>
          </div>
        </div>
      </div>

      {/* Quick Metrics Bar */}
      {sessions.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card padding="sm" className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-extrabold text-slate-900 dark:text-white leading-none">
                {sessions.length}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Study Sessions</div>
            </div>
          </Card>

          <Card padding="sm" className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-extrabold text-slate-900 dark:text-white leading-none">
                {totalConceptsCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Key Concepts</div>
            </div>
          </Card>

          <Card padding="sm" className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/70 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-extrabold text-slate-900 dark:text-white leading-none">
                {totalQuizQuestions}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Quiz Questions</div>
            </div>
          </Card>

          <Card padding="sm" className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-extrabold text-slate-900 dark:text-white leading-none">
                {completedQuizzesCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Quizzes Taken</div>
            </div>
          </Card>
        </div>
      )}

      {/* Recent Study Sessions Header */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Recent Study Sessions</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Continue your revision or review quiz performance
            </p>
          </div>
          <Button
            variant="secondary"
            size="xs"
            onClick={onNewSession}
            leftIcon={<Plus className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />}
          >
            New Session
          </Button>
        </div>

        {/* Sessions Grid */}
        {sessions.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />}
            title="No study sessions yet"
            description="Upload your first lecture slides or syllabus PDF to generate structured notes and practice questions."
            action={
              <Button variant="primary" size="sm" onClick={onNewSession}>
                Create Study Session
              </Button>
            }
            secondaryAction={
              <Button variant="secondary" size="sm" onClick={onStartDemo}>
                Load Demo Lecture
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {sessions.map((session) => {
              const hasResults = !!session.results;
              const percentage = session.results?.percentage ?? 0;
              const isHigh = percentage >= 80;
              const isMedium = percentage >= 60 && percentage < 80;

              return (
                <div
                  key={session.id}
                  onClick={() => onOpenSession(session)}
                  className="group relative bg-white dark:bg-[#111827] rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-200 cursor-pointer overflow-hidden p-5 flex flex-col justify-between"
                >
                  {/* Subject Tag & Delete Button */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Badge variant="brand" size="sm">
                        {session.subject}
                      </Badge>
                      <button
                        onClick={(e) => onDeleteSession(session.id, e)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-lg transition-all"
                        title="Delete Session"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Session Title */}
                    <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 mb-2">
                      {session.title}
                    </h3>

                    {/* File info */}
                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-4">
                      <span className="flex items-center gap-1 truncate max-w-[140px]">
                        <FileText className="w-3 h-3 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{session.fileName}</span>
                      </span>
                      <span className="flex items-center gap-1 flex-shrink-0">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{session.createdAt}</span>
                      </span>
                    </div>
                  </div>

                  {/* Bottom Score & Status Indicator */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    {hasResults ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                            <Award className="w-3.5 h-3.5 text-indigo-500" />
                            Quiz Score
                          </span>
                          <span
                            className={`font-bold ${
                              isHigh
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : isMedium
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {percentage}% ({session.results?.score}/{session.results?.totalQuestions})
                          </span>
                        </div>
                        {/* Progress meter bar */}
                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isHigh
                                ? 'bg-emerald-500'
                                : isMedium
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>

                        {/* Weak topics indicator if any */}
                        {session.results?.weakTopics && session.results.weakTopics.length > 0 ? (
                          <div className="flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-400 font-medium pt-1">
                            <AlertTriangle className="w-3 h-3 text-amber-500 flex-shrink-0" />
                            <span className="truncate">
                              {session.results.weakTopics.length} topic{session.results.weakTopics.length > 1 ? 's' : ''} needs revision
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium pt-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            <span>Concepts mastered</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>Quiz not taken yet</span>
                        <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-semibold group-hover:translate-x-0.5 transition-transform">
                          <span>Take Quiz</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
