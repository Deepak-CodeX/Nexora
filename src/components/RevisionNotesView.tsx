import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  HelpCircle,
  Sparkles,
  Bookmark,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  FileText,
  Printer,
  ExternalLink,
  ChevronRight,
  Code,
  Hash,
  Layers
} from 'lucide-react';
import type { RevisionNotes, SessionLearningState } from '../types';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { Card } from './ui/Card';
import { FlashcardsView } from './FlashcardsView';
import { generateFlashcardsFromNotes } from '../services/flashcardService';

interface RevisionNotesViewProps {
  notes: RevisionNotes;
  pageCount?: number;
  learningState?: SessionLearningState;
  onUpdateLearningState?: (update: Partial<SessionLearningState>) => void;
  onStartQuiz: () => void;
  onOpenSourceInspector: () => void;
}

export const RevisionNotesView: React.FC<RevisionNotesViewProps> = ({
  notes,
  pageCount = 1,
  learningState,
  onUpdateLearningState,
  onStartQuiz,
  onOpenSourceInspector
}) => {
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [highlightedSource, setHighlightedSource] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'document' | 'flashcards'>(
    learningState?.notesViewMode || 'document'
  );

  const flashcards = useMemo(
    () => generateFlashcardsFromNotes(notes, learningState),
    [notes, learningState]
  );

  const knownCardIds = learningState?.knownFlashcardIds || [];
  const reviewCardIds = learningState?.reviewFlashcardIds || [];

  const handleUpdateCardStatus = (cardId: string, status: 'known' | 'review_again') => {
    let newKnown = [...knownCardIds];
    let newReview = [...reviewCardIds];

    if (status === 'known') {
      if (!newKnown.includes(cardId)) newKnown.push(cardId);
      newReview = newReview.filter((id) => id !== cardId);
    } else {
      if (!newReview.includes(cardId)) newReview.push(cardId);
      newKnown = newKnown.filter((id) => id !== cardId);
    }

    onUpdateLearningState?.({
      knownFlashcardIds: newKnown,
      reviewFlashcardIds: newReview
    });
  };

  const handleViewModeToggle = (mode: 'document' | 'flashcards') => {
    setViewMode(mode);
    onUpdateLearningState?.({ notesViewMode: mode });
  };

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const elem = document.getElementById(id);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn space-y-6">
      {/* Top Banner: Quiz Prompt */}
      <div className="no-print p-6 rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-900 text-white shadow-xl border border-indigo-700/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-xs font-semibold text-indigo-200">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            <span>AI Revision Notes Ready</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight">
            Review your condensed notes, then test your retention.
          </h2>
          <p className="text-xs text-slate-300">
            These notes were synthesized directly from your lecture material. Study in document mode or practice with interactive flashcards.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint}
            leftIcon={<Printer className="w-3.5 h-3.5" />}
            className="text-slate-200 border-white/20 hover:bg-white/10"
            title="Export or Print cheat-sheet"
          >
            <span className="hidden sm:inline">Export / Print</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={onStartQuiz}
            leftIcon={<HelpCircle className="w-4 h-4 text-indigo-700" />}
            rightIcon={<ChevronRight className="w-3.5 h-3.5 text-indigo-700" />}
            className="bg-white text-indigo-950 hover:bg-indigo-50 border-white shadow-md font-bold"
          >
            Test Yourself (Start Quiz)
          </Button>
        </div>
      </div>

      {/* Mode Switcher Bar */}
      <div className="no-print flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-[#182234] rounded-2xl border border-slate-200 dark:border-slate-700/60">
          <button
            onClick={() => handleViewModeToggle('document')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              viewMode === 'document'
                ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Document Notes</span>
          </button>

          <button
            onClick={() => handleViewModeToggle('flashcards')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              viewMode === 'flashcards'
                ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Interactive Flashcards</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold">
              {flashcards.length}
            </span>
          </button>
        </div>

        {viewMode === 'flashcards' && (
          <div className="hidden sm:flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>{knownCardIds.length} Mastered</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>{reviewCardIds.length} Needs Review</span>
            </span>
          </div>
        )}
      </div>

      {/* Render Flashcards Mode */}
      {viewMode === 'flashcards' && (
        <FlashcardsView
          initialCards={flashcards}
          knownCardIds={knownCardIds}
          reviewCardIds={reviewCardIds}
          onUpdateCardStatus={handleUpdateCardStatus}
          onOpenSourceInspector={onOpenSourceInspector}
        />
      )}

      {/* Render Document Notes Mode */}
      {viewMode === 'document' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sticky Sidebar Navigation (Desktop) */}
          <div className="hidden lg:block lg:col-span-3 no-print">
            <div className="sticky top-24 space-y-4">
              <Card padding="sm" className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-1.5 px-2">
                  <Hash className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Contents Outline</span>
                </h3>
                <nav className="space-y-0.5 text-xs">
                  <button
                    onClick={() => scrollToSection('sec-overview')}
                    className={`w-full text-left px-3 py-2 rounded-xl font-medium transition-colors ${
                      activeSection === 'sec-overview'
                        ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    Overview & Scope
                  </button>
                  <button
                    onClick={() => scrollToSection('sec-key-concepts')}
                    className={`w-full text-left px-3 py-2 rounded-xl font-medium transition-colors ${
                      activeSection === 'sec-key-concepts'
                        ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    Key Concepts ({notes.keyConcepts.length})
                  </button>
                  <button
                    onClick={() => scrollToSection('sec-definitions')}
                    className={`w-full text-left px-3 py-2 rounded-xl font-medium transition-colors ${
                      activeSection === 'sec-definitions'
                        ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    Important Definitions ({notes.definitions.length})
                  </button>
                  {notes.coreExplanations.map((exp, idx) => (
                    <button
                      key={exp.id}
                      onClick={() => scrollToSection(exp.id)}
                      className={`w-full text-left px-3 py-1.5 rounded-xl truncate transition-colors ${
                        activeSection === exp.id
                          ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-semibold'
                          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      {idx + 1}. {exp.heading}
                    </button>
                  ))}
                  <button
                    onClick={() => scrollToSection('sec-exam-essentials')}
                    className={`w-full text-left px-3 py-2 rounded-xl font-medium transition-colors ${
                      activeSection === 'sec-exam-essentials'
                        ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    Exam Essentials & Traps
                  </button>
                  <button
                    onClick={() => scrollToSection('sec-quick-recap')}
                    className={`w-full text-left px-3 py-2 rounded-xl font-medium transition-colors ${
                      activeSection === 'sec-quick-recap'
                        ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    Quick Revision Recap
                  </button>
                </nav>
              </Card>

              {/* Source Grounding Box */}
              <div className="p-4 bg-slate-50 dark:bg-[#182234] rounded-2xl border border-slate-200/90 dark:border-slate-800 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>Source Grounding</span>
                  </span>
                  <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-700 dark:text-slate-300 font-mono">
                    {pageCount} Pages
                  </span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                  All points in these revision notes link directly to the source lecture document.
                </p>
                <button
                  onClick={onOpenSourceInspector}
                  className="w-full flex items-center justify-center gap-1 py-1.5 px-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300 text-[11px] transition-colors"
                >
                  <span>Inspect Source Lecture</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Main Notes Content Area */}
          <div className="lg:col-span-9 space-y-8">
            {/* Note Title & Header */}
            <Card padding="lg" className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="brand" size="sm">
                  {notes.subject}
                </Badge>
                <span className="text-xs text-slate-400 dark:text-slate-600">•</span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Exam Revision Document
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                {notes.title}
              </h1>

              {/* Overview Section */}
              <div id="sec-overview" className="pt-3 border-t border-slate-100 dark:border-slate-800 scroll-mt-24">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Overview & Scope
                </h4>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {notes.overview}
                </p>
              </div>
            </Card>

            {/* Key Concepts Section */}
            <div id="sec-key-concepts" className="scroll-mt-24 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Key Concepts</span>
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {notes.keyConcepts.length} Core Concepts
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {notes.keyConcepts.map((concept) => (
                  <div
                    key={concept.id}
                    id={concept.id}
                    className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/50 shadow-xs transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                          {concept.title}
                        </h4>
                        {concept.visualFamily && concept.visualFamily !== 'NONE' && (
                          <Badge variant="primary" size="xs">
                            {concept.visualFamily.replace('_', ' ')}
                          </Badge>
                        )}
                        {concept.importance && (
                          <Badge variant="neutral" size="xs">
                            {concept.importance}
                          </Badge>
                        )}
                      </div>
                      <span
                        onClick={() => {
                          setHighlightedSource(concept.sourceReference);
                          onOpenSourceInspector();
                        }}
                        className="cursor-pointer px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-600 dark:hover:text-indigo-300 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 transition-colors flex-shrink-0"
                        title="Click to view source reference"
                      >
                        {concept.sourceReference}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {concept.summary}
                    </p>
                    {concept.relatedConcepts && concept.relatedConcepts.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-100 dark:border-slate-800/60">
                        <span className="text-[10px] font-semibold text-slate-400">Related:</span>
                        {concept.relatedConcepts.map((rel, rIdx) => (
                          <span
                            key={rIdx}
                            className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-1.5 py-0.5 rounded font-medium"
                          >
                            {rel}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Important Definitions Section */}
            <div id="sec-definitions" className="scroll-mt-24 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Important Definitions</span>
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Exam Terminology</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {notes.definitions.map((def, idx) => {
                  const isCritical = def.importance === 'Critical';
                  return (
                    <div
                      key={idx}
                      className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2 print-break-inside-avoid"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                          {def.term}
                        </h4>
                        <Badge variant={isCritical ? 'danger' : 'warning'} size="xs">
                          {def.importance}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {def.definition}
                      </p>
                      <div className="pt-2 flex justify-end">
                        <span
                          onClick={() => {
                            setHighlightedSource(def.sourceReference);
                            onOpenSourceInspector();
                          }}
                          className="cursor-pointer text-[10px] font-mono text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 underline"
                        >
                          {def.sourceReference}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Core Explanations & Walkthroughs */}
            <div className="space-y-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Core Explanations & Algorithmic Mechanics</span>
              </h3>

              {notes.coreExplanations.map((exp) => (
                <div
                  key={exp.id}
                  id={exp.id}
                  className="bg-white dark:bg-[#111827] p-6 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 scroll-mt-24 print-break-inside-avoid"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <h4 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                      {exp.heading}
                    </h4>
                    <span
                      onClick={() => {
                        setHighlightedSource(exp.sourceReference);
                        onOpenSourceInspector();
                      }}
                      className="cursor-pointer self-start sm:self-auto px-2.5 py-0.5 rounded text-[11px] font-mono bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-600 dark:hover:text-indigo-300 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 transition-colors"
                    >
                      {exp.sourceReference}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {exp.content}
                  </p>

                  {/* Formula Callout if any */}
                  {exp.formula && (
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#182234] border border-slate-200 dark:border-slate-700 text-center font-mono text-xs sm:text-sm text-indigo-900 dark:text-indigo-300 font-semibold">
                      {exp.formula}
                    </div>
                  )}

                  {/* Code Snippet if any */}
                  {exp.codeSnippet && (
                    <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#090d16] p-4 text-emerald-400 font-mono text-xs overflow-x-auto shadow-inner">
                      <div className="flex items-center gap-1.5 text-slate-400 text-[10px] mb-2 uppercase tracking-wider">
                        <Code className="w-3 h-3 text-indigo-400" />
                        <span>Code Implementation</span>
                      </div>
                      <pre>
                        <code>{exp.codeSnippet}</code>
                      </pre>
                    </div>
                  )}

                  {/* Bulleted Points */}
                  {exp.bullets && exp.bullets.length > 0 && (
                    <ul className="space-y-2 pt-1">
                      {exp.bullets.map((bullet, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 mt-1.5 flex-shrink-0" />
                          <span className="leading-relaxed">{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>

            {/* Exam Essentials & Traps */}
            <div id="sec-exam-essentials" className="scroll-mt-24 space-y-4 print-break-inside-avoid">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>Exam Essentials & Common Pitfalls</span>
              </h3>

              <div className="space-y-4">
                {notes.examEssentials.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-amber-50/50 dark:bg-amber-950/20 rounded-2xl border border-amber-200/80 dark:border-amber-900/50 p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                        <span className="font-bold text-xs uppercase tracking-wider text-amber-900 dark:text-amber-300">
                          High-Yield Exam Takeaway
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        {item.sourceReference}
                      </span>
                    </div>

                    <p className="text-xs text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                      {item.tip}
                    </p>

                    <div className="p-3 rounded-xl bg-white/80 dark:bg-[#111827]/80 border border-amber-200 dark:border-amber-900/60 text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-bold text-rose-900 dark:text-rose-200">Trap to Avoid: </strong>
                        <span>{item.trapToAvoid}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Recap Checklist */}
            <div id="sec-quick-recap" className="scroll-mt-24 bg-white dark:bg-[#111827] p-6 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 print-break-inside-avoid">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Quick Revision Checklist</span>
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Summary Points</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {notes.quickRecap.map((point, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-[#182234] border border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                    <span className="w-4 h-4 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{point}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Primary CTA to Start Quiz */}
            <div className="no-print pt-4 text-center">
              <Button
                variant="primary"
                size="lg"
                onClick={onStartQuiz}
                leftIcon={<HelpCircle className="w-4 h-4" />}
                rightIcon={<ChevronRight className="w-4 h-4" />}
              >
                I've Reviewed the Notes — Take the Practice Quiz
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
