/**
 * Nexora Academic OS - Assessment Intelligence Contracts
 * Phase 4C: Polymorphic Question Bank, Cognitive Dimensions, Semantic Fingerprints,
 * Dynamic Assessment Blueprints, Question Attempts, and Quiz Sessions.
 */

import type { QuestionType, QuestionDifficulty, QuestionEvidenceRef, EvaluationRubric, TestCase } from './index';

// ============================================================================
// 1. COGNITIVE LEVEL & TAXONOMY (Bloom's Revised Taxonomy)
// ============================================================================

export type CognitiveLevel =
  | 'REMEMBER'      // Recall facts, terms, basic definitions
  | 'UNDERSTAND'    // Explain ideas, interpret, classify, translate
  | 'APPLY'         // Apply knowledge, solve standard problems
  | 'ANALYZE'       // Deconstruct, find relationships, distinguish parts
  | 'EVALUATE';     // Justify a decision, verify properties, critique

export type AcademicQuestionType =
  | 'MCQ'
  | 'TRUE_FALSE'
  | 'FILL_BLANK'
  | 'SHORT_ANSWER'
  | 'LONG_ANSWER'
  | 'NUMERICAL'
  | 'APPLICATION'
  | 'CASE_BASED'
  | 'DIAGRAM_BASED'
  | 'CODE_BASED';

export type AssessmentMode =
  | 'QUICK_QUIZ'      // Rapid check (5-7 questions, balanced difficulty, unseen priority)
  | 'TOPIC_QUIZ'      // Deep dive on a single topic
  | 'CONCEPT_QUIZ'    // Targeted probe on a specific concept
  | 'REMEDIATION'     // Focuses on weak concepts and re-tests failed questions
  | 'RETEST'          // Retakes questions missed in the immediate previous session
  | 'EXAM_MODE'       // Strict time limit, weighted marks, multi-type coverage
  | 'REVISION';       // Spaced repetition (70% unseen, 30% retention check)

// ============================================================================
// 2. SEMANTIC FINGERPRINTING & QUALITY METADATA
// ============================================================================

export interface SemanticFingerprint {
  /** Normalized, lowercased, punctuation-stripped, stopword-filtered stem tokens */
  canonicalStemHash: string;
  /** Primary anchored Phase 4B concept ID */
  conceptId: string;
  /** Shingles / n-grams of the question stem for Jaccard overlap measurement */
  tokenNgrams: string[];
  /** Canonical representation of correct answer value or string */
  answerFingerprint: string;
  /** Optional vector embedding representation for future external models */
  vectorEmbedding?: number[];
}

export interface QuestionQualityMetadata {
  isValidated: boolean;
  sourceChunkGrounded: boolean;
  provenanceTrust: 'verified' | 'synthetic' | 'inferred';
  rejectionReason?: string;
  similarityScore?: number;
  clarityRating?: number; // 1-5 scale
}

// ============================================================================
// 3. POLYMORPHIC ACADEMIC QUESTION CONTRACT (IMMUTABLE QUESTION DEFINITION)
// ============================================================================

export interface AcademicQuestionExtended {
  id: string;
  version: number;
  documentId: string;
  moduleId?: string;
  topicId: string;
  conceptId: string;
  conceptIds: string[];
  type: QuestionType | AcademicQuestionType;
  difficulty: QuestionDifficulty;
  marks: number;
  cognitiveLevel: CognitiveLevel;
  question: string; // The primary prompt/stem
  prompt?: string;   // Ergonomic alias matching AcademicQuestion

  // MCQ / Multiple Choice options
  options?: [string, string, string, string] | string[];
  correctAnswer: number | string | number[];

  // Pedagogical feedback
  explanation: string;
  solution?: string;

  // Numerical / Code / Diagram details where applicable
  expectedNumericalValue?: number;
  numericalTolerance?: number;
  programmingLanguage?: 'python' | 'java' | 'c' | 'cpp' | 'javascript';
  starterCode?: string;
  testCases?: TestCase[];
  circuitNetlistTemplate?: string;
  diagramSvgSnippet?: string;
  rubric?: EvaluationRubric;

  // Strict Provenance Grounding
  sourceEvidence: QuestionEvidenceRef;
  sourceReferences?: string[];

  // Duplicate Prevention & Quality Metadata
  semanticFingerprint: SemanticFingerprint;
  qualityMetadata: QuestionQualityMetadata;

  // Attempt Aggregations (Maintained via attempt events)
  attemptCount: number;
  correctCount: number;
  incorrectCount: number;
  lastAttemptedAt?: string;

  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 4. ASSESSMENT BLUEPRINT (SELECTION CONSTRAINTS)
// ============================================================================

export interface AssessmentBlueprint {
  id: string;
  documentId: string;
  mode: AssessmentMode;
  targetCount: number;
  topicIds?: string[];
  conceptIds?: string[];
  difficultyDistribution?: {
    foundational?: number;
    intermediate?: number;
    advanced?: number;
  };
  cognitiveLevels?: CognitiveLevel[];
  allowedTypes?: (QuestionType | AcademicQuestionType)[];
  prioritizeUnseen: boolean;
  focusRemediation: boolean;
  excludeQuestionIds?: string[];
}

// ============================================================================
// 5. ATTEMPT & QUIZ SESSION MODELS (MUTABLE STUDENT STATE)
// ============================================================================

export interface QuestionAttempt {
  id: string;
  questionId: string;
  quizSessionId: string;
  documentId: string;
  conceptId: string;
  topicId: string;
  studentAnswer: number | string | number[];
  isCorrect: boolean;
  marksAwarded: number;
  maxMarks: number;
  timeSpentMs: number;
  attemptedAt: string;
}

export type QuizSessionStatus = 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';

export interface QuizSessionInstance {
  id: string;
  documentId: string;
  blueprint: AssessmentBlueprint;
  questionIds: string[]; // Strict reference list, NOT duplicate question bodies
  status: QuizSessionStatus;
  startedAt: string;
  completedAt?: string;
  answers: Record<string, number | string | number[]>;
  markedForReview: string[];
}

export interface AssessmentResultEvidence {
  id: string;
  quizSessionId: string;
  documentId: string;
  mode: AssessmentMode;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  totalMarksAwarded: number;
  totalPossibleMarks: number;
  percentage: number;
  timeSpentSeconds: number;
  topicBreakdown: Record<string, { correct: number; total: number; percentage: number }>;
  conceptBreakdown: Record<string, { correct: number; total: number; percentage: number }>;
  questionAttempts: QuestionAttempt[];
  completedAt: string;
}
