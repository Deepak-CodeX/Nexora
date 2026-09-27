# NEXORA — PHASE 4C: QUESTION & ASSESSMENT INTELLIGENCE
## GPT-6 ASTRA-LEVEL ARCHITECTURE AUDIT & IMPLEMENTATION BLUEPRINT

**Author:** Antigravity AI Systems Architecture Team  
**Directive:** Astra Engineering Directive — Phase 4C  
**Status:** Audit & Plan Complete — Awaiting Explicit Approval  
**Working Commit:** `b942854` (`checkpoint-post-phase-4b`)

---

## EXECUTIVE SUMMARY

Nexora has evolved from a document summarizer into a structured knowledge engine with Phase 4B's Topic Hierarchy and Concept Graph. However, the assessment layer remains crippled by an early-prototype paradigm: **Single-Document $\rightarrow$ Single-Quiz $\rightarrow$ Static Repeated Practice**.

When a student finishes a quiz or clicks "Retake Quiz", Nexora serves the **exact same 6–8 questions**. This occurs because:
1. Quizzes are not dynamically generated from a pool; they are statically embedded as a single array directly inside the `StudySession` object.
2. AI generation prompts request only 6 to 8 questions at document ingestion time, never building an independent question bank.
3. No attempt history or exposure tracking exists at the individual question level.
4. There is no concept of an **Assessment Engine**, **Assessment Blueprint**, or **Question Selector**.

Phase 4C re-architects Nexora's assessment system into an industrial-grade **Academic Question Bank & Assessment Intelligence Engine**.

```
[Document Ingestion / Phase 4B Knowledge Model]
                     │
                     ▼
           [Question Generator]
                     │
           ┌─────────┴─────────┐
           ▼                   ▼
    [Structural &        [Semantic Duplicate
      Provenance           Detection Engine]
      Validation]              │
           └─────────┬─────────┘
                     ▼
        [Persistent Question Bank]  ◄── (IndexedDB: store `questionBank`)
                     │
         [Assessment Blueprint] (Mode, Topic, Difficulty, Bloom's Cognitive Level)
                     │
                     ▼
        [Assessment Engine & Selector] ◄── [Attempt History / Exposure Registry]
                     │
                     ▼
           [Dynamic Quiz Session]
                     │
           [Student Submission]
                     │
                     ▼
          [Evaluation & History] ──► [Mastery Evidence (Phase 4D Bridge)]
```

---

## A. CURRENT ARCHITECTURE AUDIT & DATA FLOW

### 1. Ingestion & Question Generation Flow
- **Document Upload / Text Ingestion**: `App.tsx` $\rightarrow$ `documentHierarchyService.ts` $\rightarrow$ `knowledgeIntelligenceService.ts` (Phase 4B).
- **Prompt Trigger**: `aiService.ts:callGeminiApi` uses prompt:
  ```typescript
  "Exactly 6 to 8 challenging, factually grounded multiple-choice questions (MCQs)..."
  ```
  Or in offline fallback: `knowledgeIntelligenceService.ts:generateFallbackStudySession` synthesizes exactly 7 template questions from extracted concepts.
- **Data Encapsulation**: The resulting `QuizQuestion[]` array is written directly into `StudySession.quiz: QuizQuestion[]`.
- **Persistence**: The whole `StudySession` (including `session.quiz`) is persisted into IndexedDB (`sessions` store via `storageService.saveStudySession(session)`).

### 2. Quiz Retrieval & Rendering Flow
- In `App.tsx:startPracticeQuiz()`:
  ```typescript
  setActiveView('practice');
  ```
  `PracticeQuizView` is rendered with props:
  ```tsx
  <PracticeQuizView 
    quiz={currentSession.quiz} 
    documentTitle={currentSession.title}
    onComplete={handleQuizComplete}
    onBack={() => setActiveView('study')}
  />
  ```
- **Notice**: There is no selection logic, no blueprint, and no database query for new questions. It simply reads `currentSession.quiz`.

### 3. Submission & Results Flow
- On completion, `PracticeQuizView` compiles `userAnswers: { [questionId: string]: number }`.
- Passes to `App.tsx:handleQuizComplete(result: QuizResult)`.
- Stored on `currentSession.lastQuizResult = result`.
- `QuizResultsView` renders score, weak topics, and explanations from `result.questions`.
- Clicking **"Retake Quiz"** in `QuizResultsView.tsx` simply invokes `onRetake()`, which sets `activeView = 'practice'` and remounts `PracticeQuizView` with the exact same `currentSession.quiz`.

---

## B. EXACT ROOT CAUSES OF REPEATED QUIZZES

Our read-only audit revealed **5 distinct structural flaws**:

| # | Flaw | Location | Impact |
|---|---|---|---|
| **1** | **Coupled Single-Quiz Array** | `src/types/index.ts:StudySession.quiz`<br>`src/App.tsx:startPracticeQuiz` | A `StudySession` owns a single fixed array of 6–8 questions. There is no independent Question Bank entity. |
| **2** | **One-Shot Minimal Pool Generation** | `src/services/aiService.ts:callGeminiApi`<br>`src/services/knowledgeIntelligenceService.ts` | Prompts request only 6–8 questions total. The system never generates or maintains a deep pool ($N \ge 20\text{--}30$) across multiple cognitive levels. |
| **3** | **Zero Exposure / Attempt Tracking** | `src/types/index.ts:QuizResult` | `QuizResult` only stores aggregate scores and a transient map of `{ [id]: choice }`. Individual questions have no `lastPresentedAt`, `attemptCount`, or `consecutiveCorrectCount`. The system has zero memory of what was previously seen. |
| **4** | **Absence of Assessment Engine** | Entire codebase | No `AssessmentBlueprint` or `QuestionSelector` exists. Selection is non-existent; it is a direct pointer dereference `currentSession.quiz`. |
| **5** | **Destructive Overwrite on Re-generation** | `src/services/questionEngineService.ts` | If "generate practice" is called again, any new questions wipe out existing ones rather than deduplicating and appending to a growing knowledge bank. |

---

## C. PROPOSED QUESTION BANK ARCHITECTURE

The core paradigm shift in Phase 4C: **A Quiz is a transient projection of an Assessment Blueprint executed against a persistent Question Bank.**

```mermaid
classDiagram
    class QuestionBank {
        +string id
        +string documentId
        +string title
        +AcademicQuestion[] questions
        +number version
        +string createdAt
        +string updatedAt
    }

    class AcademicQuestion {
        +string id
        +string documentId
        +string topicId
        +string conceptId
        +QuestionType questionType
        +Difficulty difficulty
        +CognitiveLevel cognitiveLevel
        +number marks
        +string questionText
        +string[] options
        +number|string correctAnswer
        +string explanation
        +SourceReference[] sourceReferences
        +SemanticFingerprint fingerprint
        +QualityMetadata quality
        +string createdAt
        +string updatedAt
    }

    class AssessmentBlueprint {
        +AssessmentMode mode
        +number questionCount
        +string topicId
        +string[] conceptIds
        +DifficultyDistribution difficultyDistribution
        +CognitiveDistribution cognitiveDistribution
        +QuestionType[] allowedTypes
        +boolean prioritizeUnseen
        +boolean focusRemediation
    }

    class AssessmentEngine {
        +selectQuestions(blueprint, bank, history): AcademicQuestion[]
        +evaluateAttempt(session, submission): AssessmentResult
    }

    class QuizSession {
        +string id
        +string documentId
        +string blueprintId
        +AssessmentMode mode
        +string[] questionIds
        +string startedAt
        +string completedAt
        +QuizSessionStatus status
    }

    class QuestionAttempt {
        +string id
        +string questionId
        +string quizSessionId
        +string conceptId
        +any studentAnswer
        +boolean isCorrect
        +number marksAwarded
        +number timeSpentMs
        +string timestamp
    }

    QuestionBank "1" *-- "many" AcademicQuestion : contains
    AssessmentEngine ..> QuestionBank : queries
    AssessmentEngine ..> AssessmentBlueprint : governed by
    AssessmentEngine --> QuizSession : generates
    QuizSession "1" *-- "many" QuestionAttempt : records
```

---

## D. DATA MODEL EXTENSIONS (`src/types/`)

### 1. Extended Question Metadata & Cognitive Dimensions
```typescript
// Bloom's Revised Taxonomy
export type CognitiveLevel = 
  | 'REMEMBER'      // Recall facts, terms, basic concepts
  | 'UNDERSTAND'    // Explain ideas, interpret, classify
  | 'APPLY'         // Use information in new situations, solve problems
  | 'ANALYZE'       // Draw connections, distinguish between parts
  | 'EVALUATE';     // Justify a stand or decision, verify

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

export interface SemanticFingerprint {
  normalizedStemHash: string;     // MurmurHash3 / FNV-1a of lemmatized text
  coreConceptId: string;          // Anchored concept
  tokenNgrams: string[];          // Shingles for Jaccard similarity comparison
  answerKeyHash: string;          // Hash of canonical answer
}

export interface QuestionQualityMetadata {
  isValidated: boolean;
  sourceChunkGrounded: boolean;   // Provenance confirmed in document chunks
  rejectionReason?: string;
  duplicateScore?: number;        // Jaccard similarity score if flagged
  clarityRating?: number;         // 1-5 scale
}

export interface AcademicQuestionExtended extends AcademicQuestion {
  conceptId: string;              // Mandatory Phase 4B concept grounding
  cognitiveLevel: CognitiveLevel; // Bloom's level
  marks: number;                  // 1, 2, 3, 5, 10, 15
  fingerprint: SemanticFingerprint;
  quality: QuestionQualityMetadata;
  createdAt: string;
  updatedAt: string;
}
```

### 2. Attempt & Assessment Contracts
```typescript
export interface QuestionAttempt {
  id: string;
  questionId: string;
  quizSessionId: string;
  conceptId: string;
  topicId: string;
  studentAnswer: string | number;
  isCorrect: boolean;
  marksAwarded: number;
  maxMarks: number;
  timeSpentMs?: number;
  attemptedAt: string;
}

export interface QuizSession {
  id: string;
  documentId: string;
  mode: AssessmentMode;
  questionIds: string[];          // References only — NOT duplicated full questions
  createdAt: string;
  completedAt?: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
}

export interface AssessmentResult {
  id: string;
  sessionId: string;
  documentId: string;
  mode: AssessmentMode;
  totalQuestions: number;
  correctAnswers: number;
  totalMarksAwarded: number;
  totalPossibleMarks: number;
  percentage: number;
  timeSpentSeconds: number;
  topicBreakdown: Record<string, { correct: number; total: number }>;
  conceptBreakdown: Record<string, { correct: number; total: number }>;
  attempts: QuestionAttempt[];
  createdAt: string;
}
```

---

## E. ASSESSMENT ENGINE DESIGN

The **Assessment Engine** (`src/services/assessmentEngineService.ts`) decouples quiz construction from question storage.

### 1. Assessment Modes Supported in Data Model
- `QUICK_QUIZ`: 5 questions, rapid review, prefers unseen, balanced difficulty.
- `TOPIC_QUIZ`: Focused on a single `topicId`, drills all associated concepts.
- `CONCEPT_QUIZ`: Targeted deep-dive into a single `conceptId`.
- `REMEDIATION`: Specifically selects questions associated with concepts where student historical accuracy is $< 65\%$, intentionally retesting previously failed questions.
- `RETEST`: Strict re-evaluation of questions missed in the immediate previous quiz.
- `EXAM_MODE`: Strict blueprint adhering to academic exam marks (e.g., 20 marks: 5x1m, 3x3m, 1x6m).
- `REVISION`: Spaced repetition mix (70% unseen, 30% retention check).

*(Note: In accordance with Phase boundary constraints, only modes currently exposed in the UI like Quick Practice, Full Quiz, and Weak-Topic Remediation will be rendered in Phase 4C UI, but the underlying engine fully supports all types).*

---

## F. SEMANTIC DUPLICATE DETECTION STRATEGY

To prevent minor AI prompt variations from bloating the bank with redundant questions (e.g., *"What is a poset?"* vs *"Define a partially ordered set (poset)"*):

### Multi-Tier Detection Pipeline (Zero External Heavy Dependencies)
1. **Normalization & Canonicalization**:
   - Strip punctuation, lower-case, remove common stop words (`what`, `is`, `a`, `which`, `following`, `of`, `the`).
   - Extract numerical / symbolic tokens (critical for STEM subjects, e.g., $\le$, $\ge$, $\text{GLB}$, $\text{LUB}$).
2. **Fingerprint Hashing (Tier 1 - Exact & Substring Match)**:
   - 64-bit hash of sorted canonical keywords. If hash matches within the same `conceptId`, flag as immediate duplicate.
3. **Token $N$-Gram Shingling & Jaccard Similarity (Tier 2 - Semantic Near-Duplicate)**:
   - Generate character or word 3-grams for question stem.
   - Calculate Jaccard similarity:
     $$J(Q_1, Q_2) = \frac{|Ngrams(Q_1) \cap Ngrams(Q_2)|}{|Ngrams(Q_1) \cup Ngrams(Q_2)|}$$
   - Threshold: If $J(Q_1, Q_2) \ge 0.70$ and same `conceptId`, check answer options. If answers overlap $> 50\%$, reject $Q_2$ as duplicate.
4. **Vector Embedding Slot (Tier 3 Abstraction)**:
   - The `SemanticFingerprint` interface defines an optional `vectorEmbedding?: number[]`.
   - When offline/local, Tier 1 and 2 operate in $\mathcal{O}(N)$ without external API costs or large ML models. An embedding provider can plug directly into this contract in the future.

---

## G. QUIZ SELECTION ALGORITHM

To guarantee that **Quiz A $\neq$ Quiz B $\neq$ Quiz C**, the selection algorithm replaces naive `Math.random()` with a **Scored Weighted Constraint Selector**.

```typescript
function scoreCandidate(
  q: AcademicQuestionExtended,
  history: QuestionAttemptHistory,
  blueprint: AssessmentBlueprint
): number {
  let score = 100;

  // 1. Unseen Preference (Top Priority)
  const attempts = history.getAttempts(q.id);
  if (attempts.length === 0) {
    score += 500; // Fresh, never seen
  } else {
    // Penalize recent exposure exponentially
    const daysSinceLastSeen = history.daysSince(q.id);
    score -= Math.max(0, 300 - daysSinceLastSeen * 50);
  }

  // 2. Remediation Mode
  if (blueprint.mode === 'REMEDIATION') {
    const isWeakConcept = history.isWeakConcept(q.conceptId);
    const wasPreviouslyIncorrect = attempts.some(a => !a.isCorrect);
    if (wasPreviouslyIncorrect && isWeakConcept) {
      score += 1000; // Intentionally prioritize for recovery
    }
  }

  // 3. Difficulty Target Match
  if (q.difficulty === blueprint.targetDifficulty) {
    score += 50;
  }

  // 4. Cognitive Level Balance
  if (blueprint.desiredCognitiveLevels.includes(q.cognitiveLevel)) {
    score += 40;
  }

  return Math.max(1, score);
}
```

### Deterministic Stratified Sampling
1. Filter questions by `documentId` and target `topics`/`concepts`.
2. Group candidates by `conceptId` to ensure broad conceptual distribution (avoid picking 5 questions on Poset and 0 on LUB/GLB).
3. Compute score for all candidates.
4. Select the highest-scored candidates per concept stratum.
5. In normal modes, if unseen candidates exist, **zero seen questions will be selected** until the bank pool is exhausted.

---

## H. PERSISTENCE CHANGES & INDEXEDDB ADAPTER

IndexedDB Version is bumped from `2` (Phase 4A) to `3`.

### Stores in Database `nexora_db` (Version 3)
1. `sessions` (Existing - preserved for backward compatibility)
2. `documents` (Existing)
3. `modules` (Existing)
4. `topics` (Existing)
5. `concepts` (Existing)
6. `NEW: question_bank` (Key: `id`, Indexes: `documentId`, `topicId`, `conceptId`, `cognitiveLevel`)
7. `NEW: quiz_sessions` (Key: `id`, Indexes: `documentId`, `createdAt`, `status`)
8. `NEW: question_attempts` (Key: `id`, Indexes: `questionId`, `conceptId`, `quizSessionId`, `attemptedAt`)
9. `NEW: assessment_results` (Key: `id`, Indexes: `sessionId`, `documentId`, `createdAt`)

---

## I. MIGRATION STRATEGY

### Non-Destructive Backward Compatibility
- **On Upgrade to DB v3**:
  - The migration script scans all existing sessions in `sessions`.
  - For each session having a legacy `quiz: QuizQuestion[]` array:
    1. It normalizes each `QuizQuestion` into an `AcademicQuestionExtended`.
    2. Populates `semanticFingerprint` and assigns source provenance based on the session's document.
    3. Writes the questions into the `question_bank` store if not already present.
  - The legacy `session.quiz` field is left intact so older UI components or unmigrated state do not crash.
  - Existing `lastQuizResult` records remain readable.

---

## J. PRIMARY TEST VALIDATION CASE: LATTICES & HASSE DIAGRAMS

We test against `test_docs/Discrete_Math_Lattices_Hasse_Diagrams.txt`.

### Target Question Bank Depth ($\ge 20$ Questions)
The generator builds questions anchored in distinct concepts:
- **Concept 1: Poset (Partially Ordered Set)**: Reflexive, Antisymmetric, Transitive properties. (Remember / Understand / Apply)
- **Concept 2: Hasse Diagram**: Covering relation, transitively implied edges, self-loops elimination. (Understand / Analyze)
- **Concept 3: Upper & Lower Bounds**: Subsets, maximal vs maximum element. (Apply / Analyze)
- **Concept 4: LUB (Supremum) & GLB (Infimum)**: Uniqueness in posets. (Analyze / Evaluate)
- **Concept 5: Lattice Definition**: Meet ($\wedge$) and Join ($\vee$) pair existence for all pairs. (Understand / Apply)
- **Concept 6: Non-Lattice Counterexamples**: Pentagonal / Diamond / Disconnected examples. (Analyze / Evaluate)

### The Three-Quiz Deterministic Verification Test
1. **Quiz A** (Quick Quiz, 5 questions): Drawn from Bank. Expected IDs: $\{Q_1, Q_2, Q_3, Q_4, Q_5\}$.
2. **Quiz B** (Quick Quiz, 5 questions): Drawn immediately after Quiz A.
   - **Verification**: $Q_A \cap Q_B = \emptyset$. Zero overlap!
   - Expected IDs: $\{Q_6, Q_7, Q_8, Q_9, Q_{10}\}$.
3. **Quiz C** (Quick Quiz, 5 questions): Drawn immediately after Quiz B.
   - **Verification**: $Q_C \cap (Q_A \cup Q_B) = \emptyset$.
   - Expected IDs: $\{Q_{11}, Q_{12}, Q_{13}, Q_{14}, Q_{15}\}$.
4. **Remediation Verification**:
   - In Quiz A, user intentionally answers $Q_2$ (LUB/GLB concept) incorrectly.
   - Launch Quiz in `REMEDIATION` mode.
   - **Verification**: $Q_2$ (or an alternate question targeting LUB/GLB) is intentionally selected to test learning recovery.

---

## K. FILES EXPECTED TO CHANGE

### 1. New Files
- `src/types/assessment.ts`: Contracts for `AssessmentBlueprint`, `QuizSession`, `QuestionAttempt`, `AssessmentResult`, `SemanticFingerprint`, `CognitiveLevel`.
- `src/services/assessmentEngineService.ts`: Selector, blueprint compiler, attempt evaluator, exposure history tracker.
- `src/services/duplicateDetectionService.ts`: $N$-gram tokenization, Jaccard similarity, stem normalization.
- `src/tests/assessment_engine.test.ts`: Automated Three-Quiz diversity test, duplicate rejection, and migration verification.

### 2. Modified Files
- `src/types/index.ts`: Re-export assessment types; extend `AcademicQuestion`.
- `src/services/db/indexedDbAdapter.ts`: Bump DB to v3, create `question_bank`, `quiz_sessions`, `question_attempts`, `assessment_results` stores and indexes.
- `src/services/storageService.ts`: Add CRUD operations for QuestionBank, QuizSessions, and Attempts.
- `src/services/questionEngineService.ts`: Refactor to generate pool-depth question banks ($N \ge 20$) rather than one-shot 6-question arrays; validate provenance and semantic duplicates.
- `src/services/aiService.ts`: Enhance prompt schema to produce structured questions with `cognitiveLevel`, `conceptId`, `marks`, and clear explanations.
- `src/components/PracticeQuizView.tsx`: Integrate with `QuizSession` and `QuestionAttempt`; support dynamic question pool selection.
- `src/components/QuizResultsView.tsx`: Expose "Retake with New Questions" vs "Review/Remediate Weak Questions".
- `src/App.tsx`: Wire dynamic quiz generation and assessment engine into the main workflow.

---

## L. RISKS & MITIGATIONS

| Risk | Impact | Astra Mitigation |
|---|---|---|
| **AI Rate Limits / Offline Mode** | Ingestion fails to generate 20+ questions via Gemini | Deep fallback generator synthesizes diverse questions deterministically across the Phase 4B Concept Graph. |
| **IndexedDB Quota on Large Question Banks** | Storage overhead | Questions store light references (`conceptId`, `sourceChunkIds`) instead of re-duplicating full document text. |
| **Performance in Duplicate Detection** | High latency during question bank insertion | Tier 1 exact hash check filters $95\%$ of candidates in $\mathcal{O}(1)$. Tier 2 $N$-gram Jaccard runs only within the matching `conceptId` bucket. |
| **Breaking Existing Sessions** | User loses active study progress | DB v3 migration leaves `session.quiz` and `lastQuizResult` intact while asynchronously backfilling the Question Bank. |

---

## M. PHASE BOUNDARY & STOP CRITERIA

### In-Scope (Phase 4C)
- Decoupled Question Bank architecture.
- Extended `AcademicQuestion` (Bloom's Cognitive Level, Marks, Provenance, Semantic Fingerprint).
- Semantic Duplicate Detection Service.
- Assessment Engine (Constraint-driven selection, Unseen preference, Remediation targeting).
- Complete Three-Quiz Diversity Verification.
- Database v3 Migration with full backward compatibility.
- Clean Mastery Evidence contract ready for Phase 4D.

### Strict Out-of-Scope (Deferred to Later Phases)
- Full Learning Mastery Engine & Mastery UI (Phase 4D).
- Subjective Long-Answer Written Evaluation / Rubric Grading.
- Code Studio, Circuit Studio, DSA Studio, Physics Studio.
- External Vector Embedding Service.

---

## FINAL STATUS & NEXT ACTION

In strict compliance with the **HARD RULE**:
**NO CODE HAS BEEN MODIFIED YET.**

This comprehensive architecture audit and implementation plan is now complete and recorded.

**Awaiting your explicit approval to begin implementation.**
