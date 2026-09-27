import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  HelpCircle,
  Award,
  FileText,
  Clock,
  Printer,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Layers,
  ArrowRight
} from 'lucide-react';
import type { StudySession, WorkspaceTab, QuizResult, SessionLearningState, QuizLearningMode, QuizQuestion, AssessmentMode } from '../types';
import { RevisionNotesView } from './RevisionNotesView';
import { PracticeQuizView } from './PracticeQuizView';
import { QuizResultsView } from './QuizResultsView';
import { SourceInspectorModal } from './SourceInspectorModal';
import { storageService } from '../services/storageService';
import { assessmentEngineService } from '../services/assessmentEngineService';

interface StudySessionViewProps {
  session: StudySession;
  initialTab?: WorkspaceTab;
  currentTab?: WorkspaceTab;
  onTabChange?: (tab: WorkspaceTab) => void;
  onUpdateQuizResults: (results: QuizResult) => void;
  onUpdateLearningState?: (update: Partial<SessionLearningState>) => void;
}

export const StudySessionView: React.FC<StudySessionViewProps> = ({
  session,
  initialTab = 'notes',
  currentTab,
  onTabChange,
  onUpdateQuizResults,
  onUpdateLearningState
}) => {
  const [internalTab, setInternalTab] = useState<WorkspaceTab>(
    currentTab || initialTab || (session.results ? 'results' : 'notes')
  );

  const [activeQuizMode, setActiveQuizMode] = useState<QuizLearningMode>('standard');
  const [showSourceModal, setShowSourceModal] = useState<boolean>(false);
  const [dynamicQuiz, setDynamicQuiz] = useState<QuizQuestion[]>(session.quiz || []);

  // Finding B1: Track the exact quiz snapshot that was submitted so Results strictly match the quiz taken
  const [submittedQuiz, setSubmittedQuiz] = useState<QuizQuestion[] | null>(() => {
    return session.results?.quizSnapshot || session.quiz || null;
  });

  // Update dynamicQuiz when session changes
  useEffect(() => {
    if (session.quiz && session.quiz.length > 0) {
      setDynamicQuiz(session.quiz);
    }
  }, [session.id]);

  useEffect(() => {
    if (currentTab) {
      setInternalTab(currentTab);
    }
  }, [currentTab]);

  const activeTab = currentTab || internalTab;

  const handleTabSelect = (tab: WorkspaceTab) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };

  const handleStartQuiz = (mode: QuizLearningMode = 'standard') => {
    setActiveQuizMode(mode);
    handleTabSelect('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Finding B3: Map actual quiz learning mode directly to assessment mode
  const mapLearningModeToAssessmentMode = (mode: QuizLearningMode): AssessmentMode => {
    switch (mode) {
      case 'targeted_review':
        return 'REMEDIATION';
      case 'missed':
        return 'RETEST';
      case 'marked':
        return 'REVISION';
      case 'standard':
      default:
        return 'QUICK_QUIZ';
    }
  };

  const handleSubmitQuiz = async (results: QuizResult) => {
    // Finding B1: Capture exact snapshot of quiz taken and bind it to results
    const quizTaken = [...dynamicQuiz];
    const augmentedResults: QuizResult = {
      ...results,
      quizSnapshot: quizTaken
    };
    setSubmittedQuiz(quizTaken);
    onUpdateQuizResults(augmentedResults);

    // Finding B2 & B3: Parallelized persistence and actual quiz mode in blueprint
    try {
      const bank = await storageService.getExtendedQuestions(session.id);
      const questionMap = new Map(bank.map((q) => [q.id, q]));
      const now = new Date().toISOString();
      const sessionId = `qsess_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const assessmentMode = mapLearningModeToAssessmentMode(activeQuizMode);

      const attempts = Object.entries(results.answers).map(([qId, ans]) => {
        const qDef = questionMap.get(qId);
        const isCorrect = qDef
          ? (typeof qDef.correctAnswer === 'number' ? Number(ans) === qDef.correctAnswer : String(ans).toLowerCase() === String(qDef.correctAnswer).toLowerCase())
          : false;

        return {
          id: `att_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          questionId: qId,
          quizSessionId: sessionId,
          documentId: session.id,
          conceptId: qDef?.conceptId || `concept_${qDef?.topicId || 'general'}`,
          topicId: qDef?.topicId || 'General',
          studentAnswer: ans,
          isCorrect,
          marksAwarded: isCorrect ? (qDef?.marks || 1) : 0,
          maxMarks: qDef?.marks || 1,
          timeSpentMs: Math.round((results.timeSpentSeconds * 1000) / (results.totalQuestions || 1)),
          attemptedAt: now
        };
      });

      // Finding B2: Avoid sequential write latency by persisting attempts and session instance concurrently
      await Promise.all([
        ...attempts.map((att) => storageService.recordQuestionAttempt(att)),
        storageService.saveQuizSessionInstance({
          id: sessionId,
          documentId: session.id,
          blueprint: assessmentEngineService.createBlueprint(session.id, assessmentMode, { targetCount: quizTaken.length }),
          questionIds: quizTaken.map((q) => q.id),
          status: 'COMPLETED',
          startedAt: now,
          completedAt: now,
          answers: results.answers,
          markedForReview: results.markedForReview || []
        })
      ]);
    } catch (err) {
      console.warn('[StudySessionView] Async attempt recording notice:', err);
    }

    handleTabSelect('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetakeQuiz = () => {
    setActiveQuizMode('standard');
    handleTabSelect('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateFreshQuiz = async () => {
    try {
      const bank = await storageService.getExtendedQuestions(session.id);
      if (bank.length > 0) {
        const attempts = await storageService.getQuestionAttempts(undefined, session.id);
        const blueprint = assessmentEngineService.createBlueprint(session.id, 'QUICK_QUIZ', {
          targetCount: 6,
          excludeQuestionIds: dynamicQuiz.map((q) => q.id) // Avoid immediately previous quiz!
        });
        const selected = assessmentEngineService.selectQuestions(bank, blueprint, attempts);
        if (selected.length > 0) {
          const freshQuiz = assessmentEngineService.toLegacyQuizFormat(selected);
          setDynamicQuiz(freshQuiz);
          setActiveQuizMode('standard');
          handleTabSelect('quiz');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      }
    } catch (e) {
      console.warn('[StudySessionView] Fresh quiz generation fallback:', e);
    }
    // Fallback if bank not yet loaded
    handleRetakeQuiz();
  };

  const handleRemediateWeakConcepts = async () => {
    try {
      const bank = await storageService.getExtendedQuestions(session.id);
      if (bank.length > 0) {
        const attempts = await storageService.getQuestionAttempts(undefined, session.id);
        const blueprint = assessmentEngineService.createBlueprint(session.id, 'REMEDIATION', { targetCount: 6 });
        const selected = assessmentEngineService.selectQuestions(bank, blueprint, attempts);
        if (selected.length > 0) {
          const remediationQuiz = assessmentEngineService.toLegacyQuizFormat(selected);
          setDynamicQuiz(remediationQuiz);
          setActiveQuizMode('targeted_review');
          handleTabSelect('quiz');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      }
    } catch (e) {
      console.warn('[StudySessionView] Remediation quiz generation fallback:', e);
    }
    handleStartTargetedQuiz('targeted_review');
  };

  const handleStartTargetedQuiz = (mode: QuizLearningMode) => {
    setActiveQuizMode(mode);
    handleTabSelect('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenFlashcards = () => {
    onUpdateLearningState?.({ notesViewMode: 'flashcards' });
    handleTabSelect('notes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToSection = (sectionId: string) => {
    onUpdateLearningState?.({ notesViewMode: 'document' });
    handleTabSelect('notes');
    setTimeout(() => {
      const elem = document.getElementById(sectionId);
      if (elem) {
        elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Flash highlight effect
        elem.classList.add('ring-4', 'ring-indigo-400', 'ring-offset-2');
        setTimeout(() => {
          elem.classList.remove('ring-4', 'ring-indigo-400', 'ring-offset-2');
        }, 2200);
      }
    }, 150);
  };

  const handleReviewAllNotes = () => {
    onUpdateLearningState?.({ notesViewMode: 'document' });
    handleTabSelect('notes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Study Session Completion Progress Calculations
  const hasNotes = !!session.notes;
  const hasTakenQuiz = !!session.results;
  const knownCardsCount = session.learningState?.knownFlashcardIds?.length || 0;
  const totalConcepts = session.notes?.keyConcepts?.length || 0;
  const totalQuizQuestions = session.quiz?.length || 0;
  const quizScore = session.results?.score || 0;
  const weakTopicsCount = session.results?.weakTopics?.length || 0;

  let progressPercentage = 25; // 25% from lecture ingestion & notes generated
  if (knownCardsCount > 0 || hasNotes) progressPercentage += 25; // 50% from notes/flashcard study
  if (hasTakenQuiz) progressPercentage += 30; // 80% from quiz attempt
  if (hasTakenQuiz && weakTopicsCount === 0) progressPercentage = 100; // 100% full mastery

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/50 dark:bg-[#0b0f19] pb-16">
      {/* Session Breadcrumbs & Tab Bar */}
      <div className="no-print bg-white/90 dark:bg-[#111827]/90 border-b border-slate-200/80 dark:border-slate-800/80 sticky top-16 z-30 shadow-2xs backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3">
            {/* Title & Metadata */}
            <div className="flex items-center gap-3 min-w-0">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/80 flex-shrink-0">
                {session.subject}
              </span>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 truncate">
                {session.title}
              </h2>
            </div>

            {/* Tab Navigation Buttons */}
            <div className="flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-[#182234] rounded-2xl border border-slate-200 dark:border-slate-700/60 self-start sm:self-auto">
              <button
                onClick={() => handleTabSelect('notes')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'notes'
                    ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Revision Notes</span>
              </button>

              <button
                onClick={() => handleTabSelect('quiz')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'quiz'
                    ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Practice Quiz</span>
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  {session.quiz.length}
                </span>
              </button>

              {session.results && (
                <button
                  onClick={() => handleTabSelect('results')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'results'
                      ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Award className="w-3.5 h-3.5 text-amber-500" />
                  <span>Results & Weak Topics</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      session.results.percentage >= 80
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                        : session.results.percentage >= 60
                        ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                        : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                    }`}
                  >
                    {session.results.percentage}%
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Study Session Completion Progress Bar */}
        <div className="bg-slate-50 dark:bg-[#141d2c] border-t border-slate-100 dark:border-slate-800/80 px-4 sm:px-6 lg:px-8 py-2">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium">
              <span className="font-bold text-slate-800 dark:text-slate-200">Study Session Progress:</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">{progressPercentage}%</span>
              <span>•</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {progressPercentage >= 100
                  ? 'All sections & topics mastered!'
                  : hasTakenQuiz
                  ? `${weakTopicsCount} weak topic(s) remaining for complete retention`
                  : 'Notes synthesized — quiz pending'}
              </span>
            </div>

            {/* Stepper Dots */}
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" /> Ingested
              </span>
              <span>→</span>
              <span className={`flex items-center gap-1 font-semibold ${hasNotes ? 'text-emerald-600 dark:text-emerald-400' : ''}`}>
                {hasNotes ? <CheckCircle2 className="w-3.5 h-3.5" /> : null} Notes & Flashcards
              </span>
              <span>→</span>
              <span className={`flex items-center gap-1 font-semibold ${hasTakenQuiz ? 'text-emerald-600 dark:text-emerald-400' : ''}`}>
                {hasTakenQuiz ? <CheckCircle2 className="w-3.5 h-3.5" /> : null} Practice Quiz
              </span>
              <span>→</span>
              <span className={`flex items-center gap-1 font-semibold ${hasTakenQuiz && weakTopicsCount === 0 ? 'text-emerald-600 dark:text-emerald-400' : ''}`}>
                {hasTakenQuiz && weakTopicsCount === 0 ? <CheckCircle2 className="w-3.5 h-3.5" /> : null} Mastery
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tab Render */}
      <div>
        {activeTab === 'notes' && (
          <RevisionNotesView
            notes={session.notes}
            pageCount={session.pageCount}
            learningState={session.learningState}
            onUpdateLearningState={onUpdateLearningState}
            onStartQuiz={() => handleStartQuiz('standard')}
            onOpenSourceInspector={() => setShowSourceModal(true)}
          />
        )}

        {activeTab === 'quiz' && (
          <PracticeQuizView
            quiz={dynamicQuiz}
            lectureTitle={session.title}
            previousResults={session.results}
            learningState={session.learningState}
            initialMode={activeQuizMode}
            onUpdateLearningState={onUpdateLearningState}
            onSubmitQuiz={handleSubmitQuiz}
            onBackToNotes={() => handleTabSelect('notes')}
          />
        )}

        {activeTab === 'results' && session.results && (
          <QuizResultsView
            results={session.results}
            quiz={submittedQuiz || session.results?.quizSnapshot || dynamicQuiz}
            lectureTitle={session.title}
            onRetakeQuiz={handleRetakeQuiz}
            onGenerateFreshQuiz={handleGenerateFreshQuiz}
            onRemediateWeakConcepts={handleRemediateWeakConcepts}
            onNavigateToSection={handleNavigateToSection}
            onReviewAllNotes={handleReviewAllNotes}
            onStartTargetedQuiz={handleStartTargetedQuiz}
            onOpenFlashcards={handleOpenFlashcards}
          />
        )}
      </div>

      {/* Grounding Source Inspector Modal */}
      <SourceInspectorModal
        isOpen={showSourceModal}
        onClose={() => setShowSourceModal(false)}
        title={session.title}
        fileName={session.fileName}
        extractedText={session.extractedContent}
        pageCount={session.pageCount}
      />
    </div>
  );
};
