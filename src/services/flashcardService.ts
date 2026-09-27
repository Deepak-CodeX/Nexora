import type { RevisionNotes, Flashcard, SessionLearningState } from '../types';

export function generateFlashcardsFromNotes(
  notes: RevisionNotes,
  learningState?: SessionLearningState
): Flashcard[] {
  const cards: Flashcard[] = [];
  const knownSet = new Set(learningState?.knownFlashcardIds || []);
  const reviewSet = new Set(learningState?.reviewFlashcardIds || []);

  const getStatus = (id: string): 'known' | 'review_again' | 'unseen' => {
    if (knownSet.has(id)) return 'known';
    if (reviewSet.has(id)) return 'review_again';
    return 'unseen';
  };

  // 1. Key Concepts
  if (notes.keyConcepts && notes.keyConcepts.length > 0) {
    notes.keyConcepts.forEach((concept) => {
      const id = `fc-concept-${concept.id}`;
      cards.push({
        id,
        front: concept.title,
        back: concept.summary,
        category: 'Concept',
        sourceReference: concept.sourceReference,
        status: getStatus(id)
      });
    });
  }

  // 2. Definitions
  if (notes.definitions && notes.definitions.length > 0) {
    notes.definitions.forEach((def, idx) => {
      const id = `fc-def-${idx}-${def.term.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
      cards.push({
        id,
        front: `Define: ${def.term}`,
        back: def.definition,
        category: 'Definition',
        sourceReference: def.sourceReference,
        status: getStatus(id)
      });
    });
  }

  // 3. Exam Pitfalls & Traps
  if (notes.examEssentials && notes.examEssentials.length > 0) {
    notes.examEssentials.forEach((item, idx) => {
      const id = `fc-trap-${idx}`;
      cards.push({
        id,
        front: `Exam Trap to Avoid: ${item.tip.slice(0, 60)}...`,
        back: `⚠️ Critical Trap: ${item.trapToAvoid}\n\n💡 Key Rule: ${item.tip}`,
        category: 'Exam Pitfall',
        sourceReference: item.sourceReference,
        status: getStatus(id)
      });
    });
  }

  // 4. Core Explanations with Formulas
  if (notes.coreExplanations && notes.coreExplanations.length > 0) {
    notes.coreExplanations.forEach((exp) => {
      if (exp.formula) {
        const id = `fc-formula-${exp.id}`;
        cards.push({
          id,
          front: `Formula & Mechanics: ${exp.heading}`,
          back: `📐 Formula:\n${exp.formula}\n\n📝 Principle:\n${exp.content}`,
          category: 'Formula',
          sourceReference: exp.sourceReference,
          status: getStatus(id)
        });
      }
    });
  }

  return cards;
}

export function shuffleCards<T>(array: T[]): T[] {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
