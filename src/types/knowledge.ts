/**
 * Nexora Academic OS - Knowledge Intelligence Types
 * Defines the deep academic knowledge model:
 * Document -> Module -> Topic -> Concept (with 14 pedagogical facets & visual descriptors)
 */

export type VisualFamily =
  | 'NONE'
  | 'DIAGRAM'
  | 'GRAPH'
  | 'FLOWCHART'
  | 'HASSE_DIAGRAM'
  | 'FORMULA'
  | 'TABLE'
  | 'ALGORITHM'
  | 'CIRCUIT'
  | 'SIMULATION';

export interface VisualDescriptor {
  type: VisualFamily;
  visualFamily?: VisualFamily; // ergonomic alias
  title: string;
  caption: string;
  suggestedEngine: 'mathematics' | 'dsa' | 'digital_logic' | 'circuits' | 'generic_canvas';
  structuredData: {
    nodes?: Array<{ id: string; label: string; level?: number; metadata?: Record<string, any> }>;
    edges?: Array<{ source: string; target: string; label?: string; directed?: boolean; dashed?: boolean }>;
    tableHeaders?: string[];
    tableRows?: string[][];
    steps?: Array<{ stepNumber: number; action: string; annotation?: string }>;
    rawLatex?: string;
  };
  renderFallbackAscii?: string;
}


export interface WorkedExample {
  id: string;
  problemStatement: string;
  problemPrompt?: string; // ergonomic alias
  givenParameters?: Record<string, string>;
  steps: Array<{
    stepNumber: number;
    explanation: string;
    calculationOrCode?: string;
    intermediateResult?: string;
  }>;
  finalAnswer: string;
  examTrapCheck?: string;
}

export interface AcademicProcedure {
  id: string;
  title: string;
  goal: string;
  preconditions: string[];
  steps: Array<{
    stepNumber: number;
    instruction: string;
    subSteps?: string[];
    decisionBranch?: { condition: string; ifTrueGotoStep: number; ifFalseGotoStep: number };
  }>;
  postconditions: string[];
}

export type ConceptRelationType =
  | 'prerequisite_of'
  | 'subconcept_of'
  | 'contrasts_with'
  | 'procedural_step_of'
  | 'dual_of'
  | 'is_a';

export interface ConceptGraphEdge {
  id: string;
  fromConceptId: string;
  toConceptId: string;
  relationType: ConceptRelationType;
  annotation?: string;
}

export interface ConceptEvidence {
  primaryChunkId: string;
  pageNumbers: number[];
  sectionHeading: string;
  verbatimSupportingQuote: string;
  groundingConfidence: 'verified' | 'inferred' | 'ambiguous';
}

export interface RichConcept {
  id: string;
  documentId: string;
  moduleId: string;
  topicId: string;
  title: string;
  name?: string; // ergonomic alias for title
  academicImportance: 'critical' | 'high' | 'medium' | 'supplementary';
  
  // Pedagogical dimensions
  definition: {
    formalStatement: string;
    laymanIntuition: string;
  };
  formalNotation?: Array<{
    symbol: string;
    latex: string;
    meaning: string;
  }>;
  formulas?: Array<{
    name: string;
    latex: string;
    explanation: string;
  }>;
  thoroughExplanation: string;
  
  // Concrete Applications
  examples: string[];
  workedExamples?: WorkedExample[];
  procedures?: AcademicProcedure[];
  
  // Exam & Mastery Intelligence
  commonMisconceptions: Array<{
    trap: string;
    whyStudentsFail: string;
    correctUnderstanding: string;
  }>;
  examRelevance: {
    typicalQuestionTypes: ('define' | 'verify' | 'derive' | 'draw' | 'numerical')[];
    frequentlyTestedMarks: (2 | 5 | 10 | 15)[];
    highYieldExamTip: string;
  };

  // Graph Relationships
  prerequisites: string[];       // Concept IDs
  relatedConcepts: string[];     // Concept IDs
  contrastingConcepts?: Array<{ conceptId: string; keyDifference: string }>;

  // Visual Intelligence
  visualDescriptor?: VisualDescriptor;
  visualizationDescriptor?: VisualDescriptor; // ergonomic alias

  // Ergonomic Accessors
  formalDefinition?: string;
  notation?: string;

  // Strict Provenance Grounding
  sourceEvidence: ConceptEvidence;
}

export interface ConceptGraph {
  documentId: string;
  concepts: RichConcept[];
  edges: ConceptGraphEdge[];
  updatedAt: string;
}

export interface TopicGraphNode {
  id: string;
  moduleId: string;
  title: string;
  summary: string;
  conceptIds: string[];
  prerequisiteTopicIds: string[];
}

export interface TopicGraph {
  documentId: string;
  topics: TopicGraphNode[];
  learningRoadmap: string[]; // Ordered topic IDs
}
