/**
 * Question Engine Service
 * Manages polymorphic AcademicQuestions, provenance mapping (Question -> Concept -> Topic -> Chunk),
 * and provides seamless compatibility with the legacy QuizQuestion format.
 */

import type {
  AcademicQuestion,
  QuizQuestion,
  QuestionType,
  QuestionDifficulty,
  QuestionEvidenceRef,
  KeyConcept
} from '../types';

export interface CreateAcademicQuestionInput {
  id?: string;
  documentId: string;
  moduleId?: string;
  topicId: string;
  conceptIds: string[];
  type: QuestionType;
  difficulty?: QuestionDifficulty;
  marks?: number;
  prompt: string;
  options?: [string, string, string, string] | string[];
  correctAnswer: number | string | number[];
  explanation: string;
  sourceEvidence: QuestionEvidenceRef;
  expectedNumericalValue?: number;
  numericalTolerance?: number;
  programmingLanguage?: 'python' | 'java' | 'c' | 'cpp' | 'javascript';
  starterCode?: string;
  testCases?: Array<{ id: string; input: string; expectedOutput: string; isHidden?: boolean }>;
  circuitNetlistTemplate?: string;
}

/**
 * Validates and creates a fully formed AcademicQuestion with guaranteed provenance.
 */
export function createAcademicQuestion(input: CreateAcademicQuestionInput): AcademicQuestion {
  const id = input.id || `aq_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const marks = input.marks ?? (input.type === 'mcq' ? 1 : input.type === 'short_answer' ? 3 : 5);

  if (!input.documentId) {
    throw new Error('AcademicQuestion requires a valid documentId for grounding.');
  }

  if (!input.topicId) {
    throw new Error('AcademicQuestion requires a topicId for mastery mapping.');
  }

  return {
    id,
    documentId: input.documentId,
    moduleId: input.moduleId,
    topicId: input.topicId,
    conceptIds: input.conceptIds.length > 0 ? input.conceptIds : [`concept_${input.topicId}`],
    type: input.type,
    difficulty: input.difficulty || 'intermediate',
    marks,
    prompt: input.prompt,
    options: input.options,
    correctAnswer: input.correctAnswer,
    explanation: input.explanation,
    sourceEvidence: input.sourceEvidence,
    expectedNumericalValue: input.expectedNumericalValue,
    numericalTolerance: input.numericalTolerance,
    programmingLanguage: input.programmingLanguage,
    starterCode: input.starterCode,
    testCases: input.testCases,
    circuitNetlistTemplate: input.circuitNetlistTemplate,
    createdAt: new Date().toISOString()
  };
}

/**
 * Transforms a polymorphic AcademicQuestion into a legacy QuizQuestion for existing Phase 1-3 views
 */
export function toLegacyQuizQuestion(academic: AcademicQuestion): QuizQuestion {
  let options: [string, string, string, string] = [
    'Option A',
    'Option B',
    'Option C',
    'Option D'
  ];

  if (Array.isArray(academic.options) && academic.options.length >= 4) {
    options = [
      academic.options[0],
      academic.options[1],
      academic.options[2],
      academic.options[3]
    ];
  } else if (Array.isArray(academic.options) && academic.options.length > 0) {
    const opts = [...academic.options];
    while (opts.length < 4) {
      opts.push(`Alternative ${opts.length + 1}`);
    }
    options = [opts[0], opts[1], opts[2], opts[3]];
  }

  let correctAnswer = 0;
  if (typeof academic.correctAnswer === 'number' && academic.correctAnswer >= 0 && academic.correctAnswer < 4) {
    correctAnswer = academic.correctAnswer;
  }

  return {
    id: academic.id,
    question: academic.prompt,
    options,
    correctAnswer,
    explanation: academic.explanation,
    topic: academic.topicId,
    sourceReference: academic.sourceEvidence
      ? `Page ${academic.sourceEvidence.pageNumber} (${academic.sourceEvidence.sectionHeading})`
      : 'Document Grounded Reference'
  };
}

/**
 * Adapts a legacy QuizQuestion into a provenance-rich AcademicQuestion
 */
export function fromLegacyQuizQuestion(
  legacy: QuizQuestion,
  documentId: string,
  moduleId?: string,
  topicId?: string,
  conceptIds?: string[]
): AcademicQuestion {
  const resolvedTopic = topicId || legacy.topic || 'General Topic';
  const resolvedConcepts = conceptIds && conceptIds.length > 0 ? conceptIds : [`con_${resolvedTopic.replace(/\s+/g, '_')}`];

  return {
    id: legacy.id,
    documentId,
    moduleId,
    topicId: resolvedTopic,
    conceptIds: resolvedConcepts,
    type: 'mcq',
    difficulty: 'intermediate',
    marks: 1,
    prompt: legacy.question,
    options: legacy.options,
    correctAnswer: legacy.correctAnswer,
    explanation: legacy.explanation,
    sourceEvidence: {
      documentId,
      chunkId: `chk_${documentId}_1`,
      pageNumber: 1,
      sectionHeading: legacy.sourceReference || resolvedTopic,
      verbatimExcerpt: legacy.explanation.slice(0, 150)
    },
    createdAt: new Date().toISOString()
  };
}

/**
 * Maps question bank questions to a specific weak concept for targeted practice
 */
export function filterQuestionsByConcept(
  questions: AcademicQuestion[],
  conceptId: string
): AcademicQuestion[] {
  return questions.filter((q) => q.conceptIds.includes(conceptId));
}

export function filterQuestionsByTopic(
  questions: AcademicQuestion[],
  topicId: string
): AcademicQuestion[] {
  return questions.filter((q) => q.topicId.toLowerCase() === topicId.toLowerCase());
}
