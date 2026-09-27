import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ArrowRight,
  BookOpen,
  Clock,
  Printer,
  Sparkles,
  Target,
  FileCheck,
  Layers,
  Flag,
  Check,
  X
} from 'lucide-react';
import type { QuizQuestion, QuizResult, QuizLearningMode } from '../types';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';

interface QuizResultsViewProps {
  results: QuizResult;
  quiz: QuizQuestion[];
  lectureTitle: string;
  onRetakeQuiz: () => void;
  onGenerateFreshQuiz?: () => void;
  onRemediateWeakConcepts?: () => void;
  onNavigateToSection: (sectionId: string) => void;
  onReviewAllNotes: () => void;
  onStartTargetedQuiz?: (mode: QuizLearningMode) => void;
  onOpenFlashcards?: () => void;
}

export const QuizResultsView: React.FC<QuizResultsViewProps> = ({
  results,
  quiz,
  lectureTitle,
  onRetakeQuiz,
  onGenerateFreshQuiz,
  onRemediateWeakConcepts,
  onNavigateToSection,
  onReviewAllNotes,
  onStartTargetedQuiz,
  onOpenFlashcards
}) => {
  const { score, totalQuestions, percentage, timeSpentSeconds, weakTopics, topicPerformance, answers, markedForReview } =
    results;

  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect' | 'marked'>('all');

  const incorrectCount = totalQuestions - score;
  const isHigh = percentage >= 80;
  const isMedium = percentage >= 60 && percentage < 80;

  // Trigger celebration confetti for high scores
  useEffect(() => {
    if (percentage >= 70) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // Safe fail
      }
    }
  }, [percentage]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  const filteredQuiz = quiz.filter((q) => {
    // Finding G1: Treat unattempted/skipped questions as incorrect so the count matches incorrectCount
    const isIncorrect = answers[q.id] === undefined || answers[q.id] !== q.correctAnswer;
    const isMarked = markedForReview?.includes(q.id);
    if (reviewFilter === 'incorrect') return isIncorrect;
    if (reviewFilter === 'marked') return isMarked;
    return true;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* Top Banner & Main Score Card */}
      <Card padding="lg" className="space-y-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-slate-100 dark:border-slate-800">
          {/* Score gauge / badge */}
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            <div
              className={`w-28 h-28 rounded-3xl flex flex-col items-center justify-center font-extrabold shadow-inner border-2 ${
                isHigh
                  ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                  : isMedium
                  ? 'bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                  : 'bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800'
              }`}
            >
              <span className="text-3xl font-extrabold">{percentage}%</span>
              <span className="text-xs uppercase tracking-wider font-semibold opacity-80">
                Accuracy
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <FileCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Quiz Evaluation Completed</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                {isHigh
                  ? 'Outstanding Comprehension!'
                  : isMedium
                  ? 'Good Progress — Targeted Revision Recommended'
                  : 'Foundational Revision Needed'}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400 pt-1">
                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{score} Correct</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{incorrectCount} Incorrect</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                  <Clock className="w-4 h-4" />
                  <span>{formatTimer(timeSpentSeconds)}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-3 flex-shrink-0 no-print">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => window.print()}
              leftIcon={<Printer className="w-3.5 h-3.5" />}
            >
              Print Results
            </Button>
            {onGenerateFreshQuiz && (
              <Button
                variant="primary"
                size="sm"
                onClick={onGenerateFreshQuiz}
                leftIcon={<Sparkles className="w-3.5 h-3.5 text-amber-300" />}
              >
                New Questions Quiz
              </Button>
            )}
            <Button
              variant={onGenerateFreshQuiz ? 'outline' : 'primary'}
              size="sm"
              onClick={onRetakeQuiz}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Retake Same
            </Button>
          </div>
        </div>

        {/* Suggested Next Study Action Callout */}
        <div className="p-5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              <Sparkles className="w-4 h-4" />
              <span>Recommended Next Step</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {weakTopics.length > 0
                ? `You missed questions in ${weakTopics.length} topic${weakTopics.length > 1 ? 's' : ''}. Complete targeted revision to solidify your understanding.`
                : 'You mastered all tested topics! Review the notes cheat-sheet or test your recall with interactive flashcards.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0 no-print">
            {weakTopics.length > 0 && onRemediateWeakConcepts && (
              <Button
                variant="primary"
                size="sm"
                onClick={onRemediateWeakConcepts}
                leftIcon={<Target className="w-3.5 h-3.5" />}
              >
                Remediate Weak Concepts
              </Button>
            )}

            {weakTopics.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigateToSection(weakTopics[0].targetSectionId)}
                leftIcon={<BookOpen className="w-3.5 h-3.5" />}
              >
                Review Top Weak Topic
              </Button>
            )}

            {incorrectCount > 0 && onStartTargetedQuiz && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onStartTargetedQuiz('missed')}
                leftIcon={<RotateCcw className="w-3.5 h-3.5 text-rose-500" />}
              >
                Retake Missed Only ({incorrectCount})
              </Button>
            )}

            {onOpenFlashcards && (
              <Button
                variant="outline"
                size="sm"
                onClick={onOpenFlashcards}
                leftIcon={<Layers className="w-3.5 h-3.5 text-indigo-500" />}
              >
                Practice Flashcards
              </Button>
            )}
          </div>
        </div>

        {/* Closed Learning Loop Section: AI WEAK-TOPIC ANALYSIS */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-rose-50 dark:bg-rose-950/70 rounded-lg text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/60">
                <Target className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Revise These Next (Closed Learning Loop)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Targeted diagnostics pinpointing exactly what concepts to review in your notes
                </p>
              </div>
            </div>
            <button
              onClick={onReviewAllNotes}
              className="no-print text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>View All Notes</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {weakTopics.length === 0 ? (
            <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <div className="text-xs">
                <strong className="text-sm font-bold block">Flawless Concept Mastery!</strong>
                You demonstrated solid proficiency across all tested lecture topics.
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {weakTopics.map((item, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-gradient-to-br from-rose-50/70 to-amber-50/40 dark:from-rose-950/30 dark:to-slate-900 border border-rose-200/90 dark:border-rose-900/60 shadow-2xs space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-rose-500" />
                        <span>{item.topic}</span>
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200">
                        {item.missedCount} Missed
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.diagnosis}
                    </p>
                  </div>

                  {/* Crucial Action: Review Topic deep link */}
                  <div className="pt-2 no-print flex gap-2">
                    <button
                      onClick={() => onNavigateToSection(item.targetSectionId)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-white dark:bg-[#182234] hover:bg-rose-50/80 dark:hover:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-bold text-xs rounded-xl border border-rose-200 dark:border-rose-900/60 shadow-xs transition-all hover:scale-[1.01]"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                      <span>Review Topic in Revision Notes</span>
                      <ArrowRight className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Topic-Level Breakdown Cards */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Topic-Level Breakdown</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {topicPerformance.map((tp, idx) => {
              const isMastered = tp.status === 'mastered';
              return (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-[#182234] border border-slate-200/90 dark:border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">
                      {tp.topic}
                    </span>
                    <span
                      className={`text-[11px] font-bold ${
                        isMastered
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {tp.correct}/{tp.total} ({tp.percentage}%)
                    </span>
                  </div>

                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isMastered ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${tp.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Comprehensive Question-by-Question Review with Filter Tabs */}
      <Card padding="lg" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Detailed Question & Answer Review
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Inspect your answers against the grounded source lecture text
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-[#182234] rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs">
            <button
              onClick={() => setReviewFilter('all')}
              className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                reviewFilter === 'all'
                  ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All ({quiz.length})
            </button>
            {incorrectCount > 0 && (
              <button
                onClick={() => setReviewFilter('incorrect')}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  reviewFilter === 'incorrect'
                    ? 'bg-white dark:bg-rose-600 text-rose-700 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Incorrect ({incorrectCount})
              </button>
            )}
            {markedForReview && markedForReview.length > 0 && (
              <button
                onClick={() => setReviewFilter('marked')}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  reviewFilter === 'marked'
                    ? 'bg-white dark:bg-amber-600 text-amber-700 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Flagged ({markedForReview.length})
              </button>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {filteredQuiz.map((q, idx) => {
            const userChoice = answers[q.id];
            const isCorrect = userChoice === q.correctAnswer;
            const isMarked = markedForReview?.includes(q.id);
            const optionLetters = ['A', 'B', 'C', 'D'];

            return (
              <div
                key={q.id}
                className={`p-6 rounded-2xl border-2 space-y-4 ${
                  isCorrect
                    ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/20 dark:bg-emerald-950/20'
                    : 'border-rose-200 dark:border-rose-900/60 bg-rose-50/20 dark:bg-rose-950/20'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                        isCorrect ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {q.topic}
                    </span>
                    {isMarked && (
                      <span className="text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Flag className="w-3 h-3 fill-amber-500 text-amber-500" />
                        <span>Flagged</span>
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                    {q.sourceReference}
                  </span>
                </div>

                {/* Question */}
                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm leading-snug">
                  {q.question}
                </h4>

                {/* Options Review */}
                <div className="space-y-2 text-xs">
                  {q.options.map((opt, optIdx) => {
                    const isUserSelected = userChoice === optIdx;
                    const isRightAnswer = q.correctAnswer === optIdx;

                    let badgeClass = 'bg-slate-50 dark:bg-[#182234] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
                    if (isRightAnswer) {
                      badgeClass = 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800 font-semibold';
                    } else if (isUserSelected && !isRightAnswer) {
                      badgeClass = 'bg-rose-100 dark:bg-rose-950/80 text-rose-900 dark:text-rose-200 border-rose-300 dark:border-rose-800 line-through';
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`flex items-start gap-3 p-2.5 rounded-xl border ${badgeClass}`}
                      >
                        <span className="font-bold w-5 text-center flex-shrink-0">
                          {optionLetters[optIdx]}.
                        </span>
                        <span className="flex-1 leading-relaxed">{opt}</span>
                        {isRightAnswer && (
                          <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-200 dark:bg-emerald-900/60 px-1.5 py-0.5 rounded flex-shrink-0">
                            Correct
                          </span>
                        )}
                        {isUserSelected && !isRightAnswer && (
                          <span className="text-[10px] font-bold text-rose-700 dark:text-rose-300 bg-rose-200 dark:bg-rose-900/60 px-1.5 py-0.5 rounded flex-shrink-0">
                            Your Choice
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Grounded Explanation */}
                <div className="p-3.5 rounded-xl bg-white dark:bg-[#182234] border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                  <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>Academic Explanation & Source Citation</span>
                  </div>
                  <p className="leading-relaxed text-slate-600 dark:text-slate-400">{q.explanation}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
