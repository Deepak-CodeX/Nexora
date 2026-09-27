export interface KeyConcept {
  id: string;
  title: string;
  summary: string;
  sourceReference: string;
  category?: string;
  visualFamily?: string;
  importance?: 'foundational' | 'core' | 'advanced';
  relatedConcepts?: string[];
}

export interface Definition {
  term: string;
  definition: string;
  importance: 'Critical' | 'High' | 'Medium';
  sourceReference: string;
}

export interface CoreExplanation {
  id: string;
  heading: string;
  content: string;
  bullets?: string[];
  codeSnippet?: string;
  formula?: string;
  sourceReference: string;
}

export interface ExamEssential {
  tip: string;
  trapToAvoid: string;
  frequentlyTested: boolean;
  sourceReference: string;
}

export interface RevisionNotes {
  subject: string;
  title: string;
  overview: string;
  keyConcepts: KeyConcept[];
  definitions: Definition[];
  coreExplanations: CoreExplanation[];
  examEssentials: ExamEssential[];
  quickRecap: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctAnswer: number; // 0, 1, 2, 3
  explanation: string;
  topic: string;
  sourceReference: string;
}

export interface WeakTopicAnalysis {
  topic: string;
  missedCount: number;
  totalInTopic: number;
  diagnosis: string;
  targetSectionId: string; // matches CoreExplanation id or KeyConcept id for one-click deep link!
}

export interface TopicScore {
  topic: string;
  correct: number;
  total: number;
  percentage: number;
  status: 'mastered' | 'review_needed';
}

export interface QuizResult {
  score: number;
  totalQuestions: number;
  percentage: number;
  timeSpentSeconds: number;
  answers: Record<string, number>; // questionId -> selected option index
  markedForReview: string[]; // question IDs
  strongTopics: string[];
  weakTopics: WeakTopicAnalysis[];
  topicPerformance: TopicScore[];
  completedAt: string;
  quizSnapshot?: QuizQuestion[];
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  category: 'Concept' | 'Definition' | 'Exam Pitfall' | 'Formula';
  sourceReference: string;
  status?: 'known' | 'review_again' | 'unseen';
}

export type QuizLearningMode = 'standard' | 'targeted_review' | 'missed' | 'marked';

export interface SessionLearningState {
  knownFlashcardIds: string[];
  reviewFlashcardIds: string[];
  quizMode?: QuizLearningMode;
  notesViewMode?: 'document' | 'flashcards';
  completedSections?: string[];
}

export interface StudySession {
  id: string;
  title: string;
  subject: string;
  fileName: string;
  fileSize: string;
  pageCount?: number;
  extractedContent: string;
  notes: RevisionNotes;
  quiz: QuizQuestion[];
  results?: QuizResult;
  learningState?: SessionLearningState;
  createdAt: string;
  // Phase 4A & 4B: Optional links to full hierarchical academic document & concept graph
  documentHierarchyId?: string;
  conceptGraph?: ConceptGraph;
  topicGraph?: TopicGraph;
}

export type AppView = 'dashboard' | 'upload' | 'processing' | 'workspace';
export type WorkspaceTab = 'notes' | 'quiz' | 'results';

// Re-export Phase 4B Knowledge Intelligence Types
export * from './knowledge';

// Re-export Phase 4C Assessment Intelligence Types
export * from './assessment';

// ============================================================================
// PHASE 4A: DECOUPLED ACADEMIC OS DOMAIN MODELS
// ============================================================================

// 1. Hierarchical Document Representation
export interface DocumentChunk {
  id: string;
  documentId: string;
  moduleId?: string;
  topicId?: string;
  conceptIds?: string[];
  chunkIndex: number;
  pageNumber: number;
  heading?: string;
  text: string;
  tokenEstimate: number;
}

export interface AtomicConcept {
  id: string;
  moduleId?: string;
  topicId: string;
  title: string;
  summary: string;
  sourceChunkIds: string[];
  pageReferences: number[];
}

export interface AcademicTopic {
  id: string;
  moduleId: string;
  title: string;
  conceptIds: string[];
  chunkIds: string[];
}

export interface CourseModule {
  id: string;
  documentId: string;
  title: string;
  startPage: number;
  endPage: number;
  topics: AcademicTopic[];
}

export interface AcademicDocument {
  id: string;
  title: string;
  subject: string;
  fileName: string;
  fileSize: string;
  pageCount: number;
  createdAt: string;
  modules: CourseModule[];
  totalChunks: number;
  rawContentLength: number;
}

// 2. Polymorphic Academic Question Model
export type QuestionType =
  | 'mcq'
  | 'multi_select'
  | 'short_answer'
  | 'long_answer'
  | 'numerical'
  | 'programming'
  | 'diagram'
  | 'circuit'
  | 'case_application';

export type QuestionDifficulty = 'foundational' | 'intermediate' | 'advanced';

export interface QuestionEvidenceRef {
  documentId: string;
  chunkId: string;
  pageNumber: number;
  sectionHeading: string;
  verbatimExcerpt: string;
}

export interface EvaluationCriterion {
  id: string;
  criterion: string;
  maxScore: number;
  requiredKeywords?: string[];
}

export interface EvaluationRubric {
  totalMarks: number;
  criteria: EvaluationCriterion[];
  modelAnswer: string;
  commonPitfalls?: string[];
}

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
}

export interface AcademicQuestion {
  id: string;
  documentId: string;
  moduleId?: string;
  topicId: string;
  conceptIds: string[];
  type: QuestionType;
  difficulty: QuestionDifficulty;
  marks: number;
  prompt: string;
  
  // MCQ / Multi-select
  options?: [string, string, string, string] | string[];
  correctAnswer: number | string | number[];
  
  // Numerical / Quantitative
  expectedNumericalValue?: number;
  numericalTolerance?: number;
  
  // Programming
  programmingLanguage?: 'python' | 'java' | 'c' | 'cpp' | 'javascript';
  starterCode?: string;
  testCases?: TestCase[];
  
  // Circuit / Diagram
  circuitNetlistTemplate?: string;
  diagramSvgSnippet?: string;
  
  // Provenance & Explanations
  explanation: string;
  sourceEvidence: QuestionEvidenceRef;
  rubric?: EvaluationRubric;
  createdAt: string;
}

// 3. Domain Engine Plugin Contracts
export interface DomainEngineCapabilities {
  supportsExecution: boolean;
  supportsVisualization: boolean;
  supportedQuestionTypes: QuestionType[];
  fileExtensions?: string[];
}

export interface DomainSubmissionEvaluation {
  score: number;
  maxScore: number;
  passed: boolean;
  feedback: string;
  diagnosticDetails?: Record<string, any>;
}

export interface DomainEnginePlugin {
  readonly domainId: string;
  readonly displayName: string;
  readonly version: string;
  getCapabilities(): DomainEngineCapabilities;
  
  renderWorkspace?(props: {
    containerEl: HTMLElement;
    context: {
      conceptId: string;
      initialCodeOrSchematic?: string;
      readOnly?: boolean;
    };
    onStateChange?: (state: any) => void;
  }): () => void; // Unmount callback

  evaluateSubmission?(submission: {
    questionId: string;
    studentInput: string | object;
    rubric?: EvaluationRubric;
  }): Promise<DomainSubmissionEvaluation>;
}

// 4. Clean Storage Service Abstraction
export interface IStorageService {
  initialize(): Promise<void>;
  saveDocumentHierarchy(doc: AcademicDocument, chunks: DocumentChunk[]): Promise<void>;
  getDocumentHierarchy(docId: string): Promise<{ document: AcademicDocument; chunks: DocumentChunk[] } | null>;
  saveAcademicQuestions(questions: AcademicQuestion[]): Promise<void>;
  getAcademicQuestions(documentId?: string, topicId?: string): Promise<AcademicQuestion[]>;
  saveConceptGraph(conceptGraph: ConceptGraph): Promise<void>;
  getConceptGraph(documentId: string): Promise<ConceptGraph | null>;
  saveStudySession(session: StudySession): Promise<void>;
  getStudySessions(): Promise<StudySession[]>;
  deleteStudySession(id: string): Promise<void>;

  // Phase 4C Assessment Intelligence persistence methods
  saveExtendedQuestions(questions: AcademicQuestionExtended[]): Promise<void>;
  getExtendedQuestions(documentId?: string, conceptId?: string): Promise<AcademicQuestionExtended[]>;
  recordQuestionAttempt(attempt: QuestionAttempt): Promise<void>;
  getQuestionAttempts(questionId?: string, documentId?: string): Promise<QuestionAttempt[]>;
  saveQuizSessionInstance(instance: QuizSessionInstance): Promise<void>;
  getQuizSessionInstance(sessionId: string): Promise<QuizSessionInstance | null>;
  saveAssessmentResult(result: AssessmentResultEvidence): Promise<void>;
  getAssessmentResults(documentId?: string): Promise<AssessmentResultEvidence[]>;
}


