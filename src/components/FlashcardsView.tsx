import React, { useState, useEffect, useCallback } from 'react';
import {
  RotateCcw,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  HelpCircle,
  ArrowRight
} from 'lucide-react';
import type { Flashcard } from '../types';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';
import { shuffleCards } from '../services/flashcardService';

interface FlashcardsViewProps {
  initialCards: Flashcard[];
  knownCardIds: string[];
  reviewCardIds: string[];
  onUpdateCardStatus: (cardId: string, status: 'known' | 'review_again') => void;
  onOpenSourceInspector?: () => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  initialCards,
  knownCardIds,
  reviewCardIds,
  onUpdateCardStatus
}) => {
  const [cards, setCards] = useState<Flashcard[]>(initialCards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [filterMode, setFilterMode] = useState<'all' | 'review_again' | 'known'>('all');

  // Sync internal state when initialCards change
  useEffect(() => {
    setCards(initialCards);
  }, [initialCards]);

  // Filter cards based on user selection
  const filteredCards = cards.filter((card) => {
    const isKnown = knownCardIds.includes(card.id);
    const isReview = reviewCardIds.includes(card.id);
    if (filterMode === 'known') return isKnown;
    if (filterMode === 'review_again') return isReview;
    return true;
  });

  const total = filteredCards.length;
  const currentCard = filteredCards[currentIndex] || filteredCards[0];

  const handleNext = useCallback(() => {
    setIsFlipped(false);
    if (currentIndex < total - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setCurrentIndex(0); // Loop back
    }
  }, [currentIndex, total]);

  const handlePrev = useCallback(() => {
    setIsFlipped(false);
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    } else {
      setCurrentIndex(total - 1);
    }
  }, [currentIndex, total]);

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handleShuffle = () => {
    setIsFlipped(false);
    setCards((prev) => shuffleCards(prev));
    setCurrentIndex(0);
  };

  const handleMark = (status: 'known' | 'review_again') => {
    if (!currentCard) return;
    onUpdateCardStatus(currentCard.id, status);
    // Smoothly advance to next card after a brief delay
    setTimeout(() => {
      handleNext();
    }, 200);
  };

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is inside an input or textarea
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        handleFlip();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handleMark('known');
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleMark('review_again');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleFlip, handleNext, handlePrev, handleMark]);

  if (total === 0) {
    return (
      <Card padding="lg" className="text-center py-16 space-y-4 max-w-xl mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
          <Layers className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          No Flashcards in this Filter
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {filterMode === 'review_again'
            ? 'No cards currently marked as "Review Again".'
            : filterMode === 'known'
            ? 'No cards marked as "Known" yet. Start reviewing to build mastery.'
            : 'No flashcard content could be found.'}
        </p>
        <Button variant="secondary" size="sm" onClick={() => setFilterMode('all')}>
          Show All Cards
        </Button>
      </Card>
    );
  }

  const isCurrentKnown = currentCard ? knownCardIds.includes(currentCard.id) : false;
  const isCurrentReview = currentCard ? reviewCardIds.includes(currentCard.id) : false;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn select-none">
      {/* Top Deck Controls & Filter Bar */}
      <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
        {/* Filters */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#182234] rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs">
          <button
            onClick={() => {
              setFilterMode('all');
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className={`px-3 py-1 rounded-lg font-semibold transition-all ${
              filterMode === 'all'
                ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All Cards ({cards.length})
          </button>
          <button
            onClick={() => {
              setFilterMode('review_again');
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className={`px-3 py-1 rounded-lg font-semibold transition-all ${
              filterMode === 'review_again'
                ? 'bg-white dark:bg-amber-600 text-amber-700 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Review ({reviewCardIds.length})
          </button>
          <button
            onClick={() => {
              setFilterMode('known');
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className={`px-3 py-1 rounded-lg font-semibold transition-all ${
              filterMode === 'known'
                ? 'bg-white dark:bg-emerald-600 text-emerald-700 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Mastered ({knownCardIds.length})
          </button>
        </div>

        {/* Shuffle & Progress */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="xs"
            onClick={handleShuffle}
            leftIcon={<Shuffle className="w-3.5 h-3.5" />}
            title="Randomize card order"
          >
            Shuffle
          </Button>

          <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
            {currentIndex + 1} / {total}
          </span>
        </div>
      </Card>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
        <div
          className="h-full bg-indigo-600 rounded-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
        />
      </div>

      {/* Interactive 3D Flashcard Container */}
      <div
        className="w-full min-h-[340px] sm:min-h-[380px] perspective-1000 cursor-pointer"
        onClick={handleFlip}
      >
        <div
          className={`relative w-full h-full min-h-[340px] sm:min-h-[380px] transition-transform duration-500 transform-style-preserve-3d ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Card Front */}
          <div className="absolute inset-0 w-full h-full backface-hidden bg-white dark:bg-[#111827] rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/50 p-6 sm:p-10 shadow-lg flex flex-col justify-between transition-colors">
            {/* Front Header */}
            <div className="flex items-center justify-between">
              <Badge variant="brand" size="sm">
                {currentCard.category}
              </Badge>
              <div className="flex items-center gap-2">
                {isCurrentKnown && (
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Mastered
                  </span>
                )}
                {isCurrentReview && (
                  <span className="text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Review
                  </span>
                )}
                <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                  {currentCard.sourceReference}
                </span>
              </div>
            </div>

            {/* Front Content */}
            <div className="py-8 text-center space-y-3">
              <span className="text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500 font-bold block">
                Prompt / Concept
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-snug">
                {currentCard.front}
              </h3>
            </div>

            {/* Front Footer */}
            <div className="text-center text-xs text-indigo-600 dark:text-indigo-400 font-semibold flex items-center justify-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Click card or press Space to reveal answer</span>
            </div>
          </div>

          {/* Card Back */}
          <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 bg-slate-900 dark:bg-[#0d1322] text-white rounded-3xl border-2 border-indigo-500/60 p-6 sm:p-10 shadow-2xl flex flex-col justify-between">
            {/* Back Header */}
            <div className="flex items-center justify-between">
              <Badge variant="brand" size="sm" className="bg-indigo-900/80 text-indigo-200 border-indigo-600">
                Answer / Explanation
              </Badge>
              <span className="text-[11px] font-mono text-indigo-300/80">
                {currentCard.sourceReference}
              </span>
            </div>

            {/* Back Content */}
            <div className="py-6 text-center space-y-4">
              <h4 className="text-sm uppercase tracking-wider text-indigo-300 font-bold">
                {currentCard.front}
              </h4>
              <div className="text-sm sm:text-base text-slate-100 leading-relaxed font-normal whitespace-pre-line max-w-lg mx-auto">
                {currentCard.back}
              </div>
            </div>

            {/* Back Footer */}
            <div className="text-center text-xs text-indigo-300/70 font-semibold flex items-center justify-center gap-1.5 pt-2 border-t border-indigo-900/60">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Click card to flip back</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Rating Buttons & Navigation Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        {/* Previous Button */}
        <Button
          variant="secondary"
          size="sm"
          onClick={handlePrev}
          leftIcon={<ChevronLeft className="w-4 h-4" />}
          title="Previous card (Left Arrow)"
        >
          Previous
        </Button>

        {/* Learning Status Rating Buttons */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleMark('review_again');
            }}
            leftIcon={<AlertCircle className="w-3.5 h-3.5 text-amber-500" />}
            className="border-amber-200 hover:bg-amber-50 dark:border-amber-900/60 dark:hover:bg-amber-950/40 text-amber-800 dark:text-amber-300"
            title="Mark card for repeated review [Shortcut: R]"
          >
            Review Again
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleMark('known');
            }}
            leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-white" />}
            className="bg-emerald-600 hover:bg-emerald-700 border-emerald-500"
            title="Mark card as mastered [Shortcut: K]"
          >
            I Know This
          </Button>
        </div>

        {/* Next Button */}
        <Button
          variant="secondary"
          size="sm"
          onClick={handleNext}
          rightIcon={<ChevronRight className="w-4 h-4" />}
          title="Next card (Right Arrow)"
        >
          Next Card
        </Button>
      </div>

      {/* Keyboard Shortcut Tips */}
      <div className="hidden sm:flex items-center justify-center gap-4 text-[11px] text-slate-400 dark:text-slate-500 pt-2">
        <span>Space / Enter: Flip</span>
        <span>•</span>
        <span>← / →: Prev / Next</span>
        <span>•</span>
        <span>K: Mastered</span>
        <span>•</span>
        <span>R: Review</span>
      </div>
    </div>
  );
};
