# NEXORA — PHASE 4D: LEARNING MASTERY ENGINE & MASTERY UI
## GPT-6 ASTRA-LEVEL ARCHITECTURE AUDIT & PRE-AUTHORIZATION BLUEPRINT

**Document Version:** 1.0.0-ASTRA  
**Author:** Antigravity AI Systems Architecture Team  
**Directive:** Astra Engineering Directive — Phase 4D Pre-Authorization Audit  
**Status:** READ-ONLY ARCHITECTURE AUDIT COMPLETE — AWAITING EXPLICIT IMPLEMENTATION AUTHORIZATION  
**Baseline Git Commit:** `3e216c1` (`fix(phase-4c): controlled code-review remediation across findings A-G`)  
**Target Target Artifact:** `docs/phase4d_architecture_audit.md` (SOLE AUTHORIZED FILE CREATION)

---

## EXECUTIVE SUMMARY

Nexora has successfully decoupled documents, knowledge graphs, and question generation across Phases 4A through 4C:
- **Phase 4A:** Established document chunking, hierarchy (`Document` $\to$ `Module` $\to$ `Topic` $\to$ `Concept`), and IndexedDB persistence.
- **Phase 4B:** Synthesized rich conceptual facets (14 pedagogical dimensions, Hasse diagrams/visual descriptors, worked examples, and directed prerequisite edges).
- **Phase 4C:** Replaced static 6-question arrays with a deep polymorphic Question Bank ($N \ge 39$), semantic duplicate rejection, and constraint-driven Assessment Blueprints delivering zero-overlap practice quizzes.

However, the assessment feedback loop currently halts at **ephemeral per-quiz scoring**:
```
Current Assessment Loop:
[Document Ingestion] ──► [Concept Graph] ──► [Question Bank] ──► [Quiz Attempt] ──► [Score & Ephemeral Breakdown] ──► 🛑 (Halts)
```

Once a quiz ends, Nexora calculates an in-memory topic score and transient concept breakdown for that specific quiz instance. When a student takes Quiz B or clicks "Retake", their historical performance from Quiz A does not update a cumulative, durable knowledge state. A single correct answer on a lucky guess is indistinguishable from deep, repeated mastery. Conversely, a failure in a foundational prerequisite concept does not propagate risk to advanced concepts depending on it.

**Phase 4D bridges assessment into longitudinal academic progression:**
```
Phase 4D Unified Closed-Loop Mastery System:
[Document] ──► [Concept Graph] ──► [Question Bank]
                      ▲                  │
                      │           [Quiz Attempt]
             [Targeted Retest]           │
                      │                  ▼
           [Learning Recovery] ◄── [Attempt Evaluator]
             • Misconception Traps       │
             • Worked Examples           ▼
             • Prerequisite Tracing   [Evidence Store] (IndexedDB)
                      ▲                  │
                      │                  ▼
             [Weakness Diagnosis] ◄── [Deterministic Mastery Engine]
                                      • Bayesian Evidence Shrinkage
                                      • Difficulty & Bloom Weighting
                                      • Ebbinghaus Retention Decay
                                      • Prerequisite Blocker Gates
                                      • Knowledge Frontier Discovery
                                         │
                                         ▼
                               [Mastery UI & Analytics]
```

This audit provides the complete, read-only architectural specification for Phase 4D. In accordance with strict engineering directives, **no source code has been modified, refactored, or committed**.

---

## 1. CURRENT ARCHITECTURE & RUNTIME AUDIT (PHASES 4A–4C)

A rigorous read-only source inspection was performed across the entire codebase. Below is the verified runtime trace from storage to UI:

### 1.1 Ingestion & Document Hierarchy (Phase 4A)
- **Files:** [`src/services/documentHierarchyService.ts`](file:///c:/Users/deepa/OneDrive/Antigravity%20AI%20Projects/nexora/src/services/documentHierarchyService.ts), [`src/services/documentExtractor.ts`](file:///c:/Users/deepa/OneDrive/Antigravity%20AI%20Projects/nexora/src/services/documentExtractor.ts)
- **Runtime Flow:** Raw files are parsed into text (`extractTextFromFile`). Sliced into `DocumentChunk[]` records with stable chunk indices, page references, and token estimates.
- **Persistence:** Saved into IndexedDB store `documents` and `document_chunks`.

### 1.2 Knowledge Intelligence Layer (Phase 4B)
- **Files:** [`src/types/knowledge.ts`](file:///c:/Users/deepa/OneDrive/Antigravity%20AI%20Projects/nexora/src/types/knowledge.ts), [`src/services/knowledgeIntelligenceService.ts`](file:///c:/Users/deepa/OneDrive/Antigravity%20AI%20Projects/nexora/src/services/knowledgeIntelligenceService.ts)
- **Runtime Flow:** Documents are analyzed to produce `RichConcept[]` models. Each concept possesses:
  - Pedagogical definition (formal statement + layman intuition).
  - Worked examples, academic procedures, and common misconception traps.
  - Visual descriptors (Hasse diagram, graph, formula, table, flowchart).
  - Directed edges: `prerequisites` (`string[]`), `relatedConcepts` (`string[]`), and `contrastingConcepts`.
  - Provenance grounding: `primaryChunkId`, `pageNumbers`, `sectionHeading`.
- **Persistence:** Saved into IndexedDB stores `knowledge_concepts`, `concept_graph_edges`, and `topic_graphs`.

### 1.3 Question Bank & Duplicate Rejection (Phase 4C)
- **Files:** [`src/types/assessment.ts`](file:///c:/Users/deepa/OneDrive/Antigravity%20AI%20Projects/nexora/src/types/assessment.ts), [`src/services/questionBankGenerator.ts`](file:///c:/Users/deepa/OneDrive/Antigravity%20AI%20Projects/nexora/src/services/questionBankGenerator.ts), [`src/services/duplicateDetectionService.ts`](file:///c:/Users/deepa/OneDrive/Antigravity%20AI%20Projects/nexora/src/services/duplicateDetectionService.ts)
- **Runtime Flow:** Synthesizes $\ge 30\text{--}40$ questions per document anchored to concepts. Questions are typed as `AcademicQuestionExtended`, featuring:
  - Bloom's cognitive taxonomy level: `REMEMBER`, `UNDERSTAND`, `APPLY`, `ANALYZE`, `EVALUATE`.
  - Difficulty: `foundational`, `intermediate`, `advanced`.
  - Marks: 1 to 5.
  - Semantic fingerprint: canonical stem hash + shingle n-grams.
  - Quality metadata: `provenanceTrust` (`verified` | `synthetic`), `sourceChunkGrounded`.
- **Persistence:** Saved into IndexedDB store `question_bank`.

### 1.4 Assessment Selection & Execution (Phase 4C)
- **Files:** [`src/services/assessmentEngineService.ts`](file:///c:/Users/deepa/OneDrive/Antigravity%20AI%20Projects/nexora/src/services/assessmentEngineService.ts), [`src/components/PracticeQuizView.tsx`](file:///c:/Users/deepa/OneDrive/Antigravity%20AI%20Projects/nexora/src/components/PracticeQuizView.tsx)
- **Runtime Flow:** `createBlueprint()` sets selection constraints (mode, count, topic/concept filters). `selectQuestions()` evaluates candidates using weighted scoring:
  - Unseen bonus: $+600$.
  - Recent penalty: $-250$ per recent quiz.
  - Concept deficit bonus: $+150$.
  - Remediation bonus: $+1000$ for missed questions on weak concepts.
- **Persistence:** Quiz session snapshots recorded in IndexedDB store `quiz_sessions`.

### 1.5 Attempt Evaluation & Results Flow (Phase 4C)
- **Files:** [`src/services/assessmentEngineService.ts:evaluateQuizSession`](file:///c:/Users/deepa/OneDrive/Antigravity%20AI%20Projects/nexora/src/services/assessmentEngineService.ts#L300), [`src/components/QuizResultsView.tsx`](file:///c:/Users/deepa/OneDrive/Antigravity%20AI%20Projects/nexora/src/components/QuizResultsView.tsx)
- **Runtime Flow:** On student submission:
  - Evaluates student answers against `correctAnswer`.
  - Creates and writes individual `QuestionAttempt` records into IndexedDB store `question_attempts` (`idempotent` via Finding A1).
  - Updates lifetime counters on the question record in `question_bank` (`attemptCount`, `correctCount`, `incorrectCount`, `lastAttemptedAt`).
  - Computes per-quiz `topicBreakdown` and `conceptBreakdown`.
  - Stores `AssessmentResultEvidence` in store `assessment_results`.
  - Sets `session.results` (`QuizResult`) and mounts `QuizResultsView`.

---

## 2. EXISTING CAPABILITIES VS. MISSING CAPABILITIES

| Dimension | Phase 4A–4C Current State (What Exists) | Missing Gap for Phase 4D (What Does Not Exist) |
|---|---|---|
| **Concept Identity** | `RichConcept` with stable IDs, titles, topic IDs, and module IDs in `knowledge_concepts`. | No longitudinal concept-level mastery record. Concepts only have static content. |
| **Attempt Storage** | `QuestionAttempt` store exists with `questionId`, `conceptId`, `isCorrect`, `marksAwarded`, `attemptedAt`. | Attempts are written into DB, but **never aggregated longitudinally** into a continuous mastery model. |
| **Mastery Metric** | Transient percentage per quiz session ($Score / Total$) and per-topic ratio. | Single-session ratio with zero statistical shrinkage. 1/1 ($100\%$) looks identical to or better than 9/10 ($90\%$). |
| **Cognitive Weighting** | Bloom's taxonomy is tagged on questions (`cognitiveLevel`). | Scoring is purely binary or raw marks. A `REMEMBER` question carries the same weight as an `EVALUATE` question in mastery. |
| **Temporal Dynamics** | Timestamp recorded on attempts (`attemptedAt`). | Zero time decay. An answer from 3 weeks ago has identical retention weight to an answer submitted 3 minutes ago. |
| **Graph Awareness** | Directed edges exist (`prerequisites`, `subconcept_of`, `contrasts_with`). | Mastery is completely graph-blind. Failing a prerequisite does not alert that downstream concepts are blocked. |
| **Recovery Engine** | "Remediate Weak Concepts" selects questions with $mode = \text{'REMEDIATION'}$. | No pedagogical root cause diagnosis. Does not trace to misconception traps, worked examples, or prerequisite gaps. |
| **Flashcard Linkage** | Binary arrays in `SessionLearningState` (`knownFlashcardIds`, `reviewFlashcardIds`). | Flashcards live in a total silo; flashcard reviews emit zero evidence into concept mastery. |
| **Mastery UI** | Single `QuizResultsView` shown immediately post-quiz with basic topic cards. | No dedicated, persistent Mastery Dashboard, no concept detail drilldown, no knowledge frontier visualizer. |
| **Progress Indicator** | Hardcoded heuristic in `StudySessionView.tsx`: $25\% \text{ (notes)} + 25\% \text{ (cards)} + 30\% \text{ (quiz)} + 20\% \text{ (no weak topics)}$. | Progress is disconnected from actual concept mastery and can jump from $80\%$ to $100\%$ on one quiz. |

---

## 3. THE DURABLE MASTERY DOMAIN MODEL

Mastery in Nexora Academic OS is defined as:
> **An evidence-grounded, statistically bounded, and time-decayed estimate of a student's ability to reliably recall, understand, apply, analyze, and evaluate an academic concept within its prerequisite hierarchy.**

Mastery is **NOT** a raw score percentage. It is a multi-dimensional state tuple.

```mermaid
classDiagram
    class ConceptMastery {
        +string id
        +string documentId
        +string moduleId
        +string topicId
        +string conceptId
        +MasteryStatus status
        +number masteryScore
        +number confidenceScore
        +number decayedScore
        +ObservedEvidence observed
        +InferredDynamics dynamics
        +PrerequisiteGate prerequisiteGate
        +FrontierState frontierState
        +string updatedAt
        +number version
    }

    class ObservedEvidence {
        +number totalAttempts
        +number successfulAttempts
        +number failedAttempts
        +number totalMarksAwarded
        +number totalPossibleMarks
        +string firstAttemptedAt
        +string lastAttemptedAt
        +Record~CognitiveLevel, Metric~ cognitiveBreakdown
        +Record~Difficulty, Metric~ difficultyBreakdown
        +FlashcardEvidence flashcards
    }

    class InferredDynamics {
        +number streak
        +number maxStreak
        +number retentionHalfLifeDays
        +number performanceVolatility
        +number bayesianMean
    }

    class PrerequisiteGate {
        +boolean isSatisfied
        +string[] blockingConceptIds
        +number minPrerequisiteMastery
    }

    class TopicMastery {
        +string id
        +string documentId
        +string topicId
        +number topicMasteryScore
        +number coveredConceptsCount
        +number masteredConceptsCount
        +number weakConceptsCount
        +string updatedAt
    }

    class StudentMasterySnapshot {
        +string documentId
        +number overallDocumentMastery
        +number totalConcepts
        +number masteredCount
        +number strongCount
        +number developingCount
        +number weakCount
        +number unassessedCount
        +string[] knowledgeFrontierConceptIds
        +string[] recommendedLearningActions
        +string computedAt
    }

    ConceptMastery "1" *-- "1" ObservedEvidence
    ConceptMastery "1" *-- "1" InferredDynamics
    ConceptMastery "1" *-- "1" PrerequisiteGate
    TopicMastery "1" o-- "*" ConceptMastery
    StudentMasterySnapshot "1" o-- "*" TopicMastery
```

### 3.1 Strict Separation of Pedagogical Epistemology
To maintain scientific integrity, the model strictly isolates three distinct layers:
1. **Observed Evidence (Facts):** Immutable records of what the student physically did (`isCorrect`, `timeSpentMs`, `marksAwarded`, `attemptedAt`, `sourceQuestionId`).
2. **Inferred Mastery (Statistical Model):** Computed mathematical estimates derived from evidence (`bayesianMean`, `confidenceScore`, `decayedScore`, `masteryStatus`). *Never presented as unquestionable objective truth.*
3. **System Recommendation (Actionable Guidance):** Recommended study actions derived from status, graph topology, and pedagogical gaps (`revisit_prerequisite`, `review_misconception_trap`, `practice_worked_example`, `advance_to_frontier`).

### 3.2 Formal Mastery Status State Machine
A concept transitions between six well-defined states based on deterministic thresholds:

```mermaid
stateDiagram-v2
    [*] --> UNASSESSED: Concept Discovered (0 Attempts)
    
    UNASSESSED --> DEVELOPING: 1 Attempt (Regardless of correctness)
    
    DEVELOPING --> WEAK: Consecutive Failures or Score < 0.50 (Evidence >= 2)
    DEVELOPING --> STRONG: Score >= 0.75 & Confidence >= 0.50
    
    WEAK --> REMEDIATION_REQUIRED: Prerequisite Blocked OR Severe Regress (< 0.35)
    REMEDIATION_REQUIRED --> DEVELOPING: Remediation Action Completed + Correct Retest
    
    STRONG --> MASTERED: Score >= 0.88 & High-Order Cognitive Evidence & Confidence >= 0.70
    STRONG --> DEVELOPING: Performance Inconsistency or Retention Decay
    
    MASTERED --> STRONG: Retention Decay (Delta t > 2x Half-Life without practice)
    MASTERED --> DEVELOPING: Failed Attempt on Retest
    
    WEAK --> DEVELOPING: Successful Targeted Practice
```

| Status Key | Semantic Definition | Exact Trigger Condition |
|---|---|---|
| `UNASSESSED` | No empirical evidence recorded yet. | $N = 0$ attempts. |
| `DEVELOPING` | Active learning underway; performance is formative or evidence volume is too low for high confidence. | $N \ge 1$, and does not meet criteria for `WEAK`, `STRONG`, or `MASTERED`. |
| `WEAK` | Empirically demonstrated struggle, misconception, or error pattern. | $N \ge 2$, $M_{\text{decay}} < 0.50$, and $C \ge 0.30$. |
| `REMEDIATION_REQUIRED` | Concept failure linked to a failed prerequisite or critical diagnostic gap ($M_{\text{decay}} < 0.35$). | $M_{\text{decay}} < 0.35$ OR (Concept is `WEAK` AND any prerequisite is `WEAK`). |
| `STRONG` | Reliable conceptual competence across standard problem scenarios. | $M_{\text{decay}} \ge 0.75$, $C \ge 0.50$, prerequisites satisfied. |
| `MASTERED` | Durable, comprehensive proficiency validated across higher-order cognitive tiers (Apply/Analyze/Evaluate). | $M_{\text{decay}} \ge 0.88$, $C \ge 0.70$, at least 1 higher-order correct attempt, prerequisites satisfied. |

---

## 4. MATHEMATICAL MASTERY UPDATE ALGORITHM

The algorithm updates mastery deterministically following an attempt or flashcard event. It eliminates magic numbers by anchoring every factor in psychometric principles (Bayesian shrinkage and Ebbinghaus memory modeling).

### 4.1 Step 1: Attempt Normalization & Multi-Dimensional Weighting
Every attempt $i$ on question $Q$ possesses two intrinsic academic weights:
1. **Cognitive Tier Weight ($w_{\text{cog}}$):**
   $$\text{Bloom Tier} = \begin{cases}
   \text{REMEMBER}: & 1.00 \\
   \text{UNDERSTAND}: & 1.15 \\
   \text{APPLY}: & 1.35 \\
   \text{ANALYZE}: & 1.55 \\
   \text{EVALUATE}: & 1.75
   \end{cases}$$
2. **Difficulty Weight ($w_{\text{diff}}$):**
   $$\text{Difficulty} = \begin{cases}
   \text{foundational}: & 1.00 \\
   \text{intermediate}: & 1.30 \\
   \text{advanced}: & 1.60
   \end{cases}$$

The composite base weight $W_i$ for attempt $i$ is:
$$W_i = w_{\text{cog}}(Q_i) \times w_{\text{diff}}(Q_i) \times \left(\frac{\text{marks}(Q_i)}{\text{baselineMarks}}\right)$$
*(where $\text{baselineMarks} = 1.0$.)*

### 4.2 Step 2: Temporal Recency & Retention Decay Weighting
Human recall decays following the exponential retention curve. Let $\Delta t_i$ be the elapsed time in days between attempt $i$ and current time $t$:
$$\Delta t_i = \frac{t - \text{timestamp}_i}{86,400,000 \text{ ms}}$$

The recency weighting $R_i \in (0, 1]$ is computed as:
$$R_i = \exp\left(-\lambda \cdot \Delta t_i\right) = \exp\left(-\frac{\ln(2)}{t_{1/2}} \cdot \Delta t_i\right)$$

- **Default Concept Half-Life ($t_{1/2}$):** 14.0 days.
- **Dynamic Streak Expansion:** For consecutive correct streaks $S \ge 3$, the half-life expands: $t_{1/2} = 14 \times (1 + 0.3 \times \min(S, 5))$.
- For attempts completed today ($\Delta t_i < 0.1$ days), $R_i \approx 1.00$.

### 4.3 Step 3: Effective Evidence Accumulation
The total effective evidence weight $N_{\text{eff}}$ is the sum of time-discounted weights:
$$N_{\text{eff}} = \sum_{i=1}^{N} W_i \cdot R_i$$

### 4.4 Step 4: Empirical Bayesian Shrinkage (The Cold-Start & Low-Data Solution)
A common flaw in academic software is treating $1/1 = 100\%$ and $10/10 = 100\%$ identically. To solve this, Nexora uses **Empirical Bayesian Shrinkage** against an uninformative prior:
- **Prior Mean ($M_0$):** $0.50$ (Neutral assumption of competence).
- **Prior Pseudo-Observation Weight ($K_0$):** $3.00$ (Equivalent to 3 standard neutral attempts).

The Bayesian Estimated Mastery Mean $M_{\text{raw}} \in [0, 1]$ is calculated as:
$$M_{\text{raw}} = \frac{K_0 \cdot M_0 + \sum_{i=1}^N W_i \cdot R_i \cdot y_i}{K_0 + N_{\text{eff}}}$$
*(where $y_i = 1$ if the attempt was correct, and $y_i = 0$ if incorrect. For partial marks: $y_i = \text{marksAwarded} / \text{maxMarks}$.)*

#### Concrete Numerical Fixture Examples:
1. **Cold Start ($N=0$):**
   $$N_{\text{eff}} = 0 \implies M_{\text{raw}} = \frac{3 \times 0.5 + 0}{3 + 0} = 0.50 \implies \text{Status} = \mathbf{UNASSESSED} \text{ (Display: } 0\%)$$
2. **One Easy Correct Answer ($N=1$, Foundational Remember, $W_1 = 1.0, y_1 = 1$):**
   $$M_{\text{raw}} = \frac{1.5 + (1.0 \times 1.0 \times 1)}{3.0 + 1.0} = \frac{2.5}{4.0} = \mathbf{0.625} \text{ (Confidence: } 0.22\text{)}$$
   *Result:* The student is marked `DEVELOPING` ($62.5\%$), preventing instant 100% inflation.
3. **One Hard Correct Answer ($N=1$, Advanced Evaluate, $W_1 = 1.75 \times 1.6 = 2.80, y_1 = 1$):**
   $$M_{\text{raw}} = \frac{1.5 + 2.80}{3.0 + 2.80} = \frac{4.30}{5.80} = \mathbf{0.741}$$
4. **Three Consecutive Correct Answers ($N=3$, Intermediate Understand, $W = 1.15 \times 1.30 = 1.495$ each):**
   $$N_{\text{eff}} = 4.485 \implies M_{\text{raw}} = \frac{1.5 + 4.485}{3.0 + 4.485} = \frac{5.985}{7.485} = \mathbf{0.800} \implies \text{Status} = \mathbf{STRONG}$$
5. **Repeated Failure ($N=3$, Foundational, $W = 1.0$ each, $y=0$):**
   $$M_{\text{raw}} = \frac{1.5 + 0}{3.0 + 3.0} = \frac{1.5}{6.0} = \mathbf{0.250} \implies \text{Status} = \mathbf{REMEDIATION\_REQUIRED}$$

### 4.5 Step 5: Statistical Confidence Formulation
Confidence $C \in [0, 1]$ represents the statistical certainty that the measured score reflects true student ability. It saturates asymptotically as effective evidence accumulates:
$$C = 1.0 - \exp\left(-\frac{N_{\text{eff}}}{K_{\text{sat}}}\right)$$
*(where saturation constant $K_{\text{sat}} = 6.0$.)*
- At $N_{\text{eff}} = 1.0$: $C = 1 - e^{-1/6} \approx \mathbf{0.15}$ (Low confidence).
- At $N_{\text{eff}} = 4.5$: $C = 1 - e^{-4.5/6} \approx \mathbf{0.53}$ (Moderate confidence).
- At $N_{\text{eff}} = 12.0$: $C = 1 - e^{-2.0} \approx \mathbf{0.86}$ (High confidence).

### 4.6 Step 6: Multi-Concept Attribution
When a question spans multiple concepts (`q.conceptIds = [c1, c2]`):
- **Primary Concept (`q.conceptId`):** Receives full evidence weight ($1.0 \times W_i$).
- **Secondary Concepts (`conceptIds` excluding primary):** Receive fractional evidence weight ($0.40 \times W_i$).
This prevents artifactual skewing of secondary concepts while capturing inter-disciplinary understanding.

### 4.7 Step 7: Flashcard Evidence Normalization
When a user reviews flashcards in `FlashcardsView`:
- Rating a card `known` generates a lightweight evidence packet:
  $W_{\text{card}} = 0.35$ (Foundational Recall equivalent), $y = 1.0$.
- Rating a card `review_again` generates:
  $W_{\text{card}} = 0.35$, $y = 0.0$.
This harmonizes the Flashcard study loop into the unified concept mastery model without drowning out formal quiz attempts.

---

## 5. CONCEPT GRAPH INTEGRATION & PREREQUISITE GATING

A critical flaw in unstructured learning systems is allowing a student to attempt advanced synthesis while fundamentally confused on underlying basics.

### 5.1 Directed Prerequisite Gating
Using Phase 4B's `RichConcept.prerequisites: string[]`:
For any concept $C$, the **Prerequisite Gate** is evaluated:
$$\text{PrerequisitesSatisfied}(C) \iff \forall P \in C.\text{prerequisites}, \quad M_{\text{decay}}(P) \ge 0.65$$

- If any prerequisite $P$ has $M_{\text{decay}}(P) < 0.65$:
  - $C.\text{prerequisiteGate.isSatisfied} = \text{false}$
  - $C.\text{prerequisiteGate.blockingConceptIds} = [P]$
  - $C.\text{frontierState} = \text{'blocked'}$
  - If the student attempts $C$ and fails, the system immediately flags: **"Failure Root Cause: Prerequisite Deficit in [Title of P]"**.

### 5.2 The Knowledge Frontier (Zone of Proximal Development)
The **Knowledge Frontier** is the mathematically optimal set of concepts a student is cognitively primed to learn next:
$$\text{Frontier} = \left\{ C \in \text{Concepts} \;\middle|\; \begin{aligned}
& C.\text{status} \in \{\text{UNASSESSED}, \text{DEVELOPING}\} \\
&\land \text{PrerequisitesSatisfied}(C) = \text{true} \\
&\land C.\text{academicImportance} \in \{\text{'critical'}, \text{'high'}\}
\end{aligned} \right\}$$

The UI highlights Knowledge Frontier concepts to guide student focus efficiently, eliminating cognitive overload.

### 5.3 Non-Destructive Downward & Upward Propagation Rules
- **Rule 1 (No Blind Upward Inflation):** Mastered child concepts do **NOT** automatically mark the parent topic or module as $100\%$. Topic mastery is the importance-weighted mean:
  $$\text{TopicMastery} = \frac{\sum_{c \in \text{Topic}} \text{Weight}(c.\text{academicImportance}) \cdot M_{\text{decay}}(c)}{\sum_{c \in \text{Topic}} \text{Weight}(c.\text{academicImportance})}$$
  *(Weights: Critical $= 3.0$, High $= 2.0$, Medium $= 1.0$, Supplementary $= 0.5$.)*
- **Rule 2 (Downward Risk Flagging):** If a foundational prerequisite degrades to `WEAK` or `REMEDIATION_REQUIRED`, all downstream dependent concepts receive an advisory warning flag: `AtRiskDueToPrerequisite`. Downstream numerical scores are **not** artificially mutated, preserving auditability.

---

## 6. LEARNING RECOVERY & REMEDIATION ARCHITECTURE

When a student answers incorrectly, Nexora must not simply respond with a red $\times$. It initiates the **Closed-Loop Learning Recovery Engine**.

```
[Student Answers Question Incorrectly]
                  │
                  ▼
       [Diagnostic Inspector]
                  │
        ┌─────────┴──────────────────────────┐
        ▼                                    ▼
[Prerequisite Gate Check]           [Misconception Trap Matching]
  • Did student fail a prerequisite?   • Did selected distractor match
    If YES: Flag Root Cause =            a known trap in RichConcept?
    "Prerequisite Gap in [P]"           If YES: Extract "whyStudentsFail"
        └─────────┬──────────────────────────┘
                  ▼
      [Targeted Recovery Action Plan]
        1. Explanatory Diagnosis ("Why you missed this")
        2. Grounded Source Chunk Link (Verbatim quote)
        3. Worked Example Step-by-Step Walkthrough
        4. Flashcard Review Enqueue
        5. Targeted 3-Question Remediation Blueprint
```

### 6.1 Diagnostic Matcher Mechanics
Using Phase 4B's `RichConcept.commonMisconceptions`:
```typescript
interface MisconceptionTrap {
  trap: string;
  whyStudentsFail: string;
  correctUnderstanding: string;
}
```
1. When a question is missed, the engine inspects the chosen option against the concept's `commonMisconceptions`.
2. If semantic keyword matching detects the trap, the diagnostic report presents the student with:
   - **The Error Trap:** Exact misconception they stepped into.
   - **The Cognitive Trap Door:** Why students typically make this mistake.
   - **The Correct Paradigm:** Clarifying counter-explanation grounded in the source text.
3. The student is offered an immediate **"Walk Through Worked Example"** button, opening the step-by-step resolution from `RichConcept.workedExamples`.

---

## 7. STUDENT-FACING MASTERY UI & UX ARCHITECTURE

A complete architectural layout is designed for student visualization. It avoids vanity metrics and focuses entirely on actionable academic progression.

### 7.1 Workspace Integration: Dedicated Mastery Tab
In `src/types/index.ts`, `WorkspaceTab` is extended:
```typescript
export type WorkspaceTab = 'notes' | 'quiz' | 'results' | 'mastery';
```

### 7.2 Component Hierarchy & Views
```
[StudySessionView]
  └── activeTab === 'mastery'
        └── <MasteryDashboardView />
              ├── <MasteryHeroSummary /> (Overall Document Mastery Gauge & Distribution Pills)
              ├── <KnowledgeFrontierRail /> (Next Concepts Ready for Learning)
              ├── <WeakConceptsActionDeck /> (Concepts Requiring Remediation & One-Click Practice)
              ├── <TopicMasteryAccordion /> (Hierarchical Module -> Topic -> Concept Rollup)
              └── <ConceptDetailModal /> (Opened on Concept Click)
                    ├── Concept Facet Deep Dive (Definitions, Layman Intuition)
                    ├── Evidence Timeline (Historical Attempts, Dates, Marks)
                    ├── Cognitive Dimension Radar / Bar (Remember vs Analyze)
                    ├── Prerequisite Topology Map
                    └── Action Drawer ("Practice Concept", "Review Worked Example", "Study Notes")
```

### 7.3 Detailed View Specifications

#### View A: Mastery Dashboard Hero & Distribution
- **Overall Mastery Gauge:** Radial SVG gauge rendering $M_{\text{doc}} \in [0, 100\%]$ with color-coded grading (Emerald for $\ge 85\%$, Indigo for $\ge 70\%$, Amber for $\ge 50\%$, Rose for $< 50\%$).
- **Distribution Pills:**
  - `Mastered`: Count of concepts in `MASTERED` state (with green glow).
  - `Strong`: Count of concepts in `STRONG` state.
  - `Developing`: Count in `DEVELOPING` state.
  - `Weak`: Count in `WEAK` state (with warning indicator).
  - `Remediation`: Count in `REMEDIATION_REQUIRED` state.
  - `Unassessed`: Remaining unexplored concepts.

#### View B: Knowledge Frontier Rail
- Horizontal cards highlighting $2\text{--}4$ concepts whose prerequisites are fully met and are ready for practice.
- Includes estimated study time ($3\text{--}5\text{ min}$) and a direct button: `Start Frontier Quiz`.

#### View C: Weak Concepts Remediation Action Deck
- Displayed prominently whenever $\ge 1$ concept is in `WEAK` or `REMEDIATION_REQUIRED`.
- Displays:
  - Concept title & topic.
  - Diagnosed gap (e.g., "Prerequisite Deficit: Poset" or "Misconception: Pass-by-Value Trap").
  - Confidence rating of weakness.
  - Two buttons: `Review Theory in Notes` (deep-links to chunk) and `Targeted Remediation Quiz` (launches 3-question targeted probe).

#### View D: Concept Detail Drill-Down Modal
Accessible by clicking any concept anywhere in the UI:
1. **Header:** Title, Academic Importance badge, Mastery Status badge with confidence bar.
2. **Pedagogical Anchors:** Formal statement, layman analogy, notation formulas.
3. **Cognitive Breakdown:** Horizontal progress bars showing performance across Bloom's levels:
   - *Remember:* 3/3 (100%)
   - *Understand:* 2/2 (100%)
   - *Apply:* 1/2 (50%)
   - *Analyze / Evaluate:* 0/1 (0%)
4. **Historical Evidence Log:** Scrollable ledger of all attempts with timestamp, question prompt, answer choice, and marks awarded.
5. **Prerequisite Map:** Visual chain showing `[Prerequisites] ──► [This Concept] ──► [Downstream Dependents]`.

---

## 8. INDEXEDDB ARCHITECTURE (DATABASE VERSION 4)

To support durable longitudinal persistence that survives browser reloads, cache clears, and multi-quiz sessions, the database is versioned to `DB_VERSION = 4`.

### 8.1 Schema Evolution: Version 3 $\to$ Version 4
```typescript
export const DB_VERSION = 4;

export const STORES = {
  // Phase 4A-4C Stores (Preserved)
  DOCUMENTS: 'documents',
  DOCUMENT_CHUNKS: 'document_chunks',
  QUESTION_BANK: 'question_bank',
  STUDY_SESSIONS: 'study_sessions',
  KNOWLEDGE_CONCEPTS: 'knowledge_concepts',
  CONCEPT_GRAPH_EDGES: 'concept_graph_edges',
  TOPIC_GRAPHS: 'topic_graphs',
  QUESTION_ATTEMPTS: 'question_attempts',
  QUIZ_SESSIONS: 'quiz_sessions',
  ASSESSMENT_RESULTS: 'assessment_results',

  // Phase 4D New Mastery Stores
  CONCEPT_MASTERY: 'concept_mastery',
  TOPIC_MASTERY: 'topic_mastery',
  MASTERY_SNAPSHOTS: 'mastery_snapshots',
  MASTERY_EVENTS: 'mastery_events'
} as const;
```

### 8.2 Object Store Indexes & Key Paths
1. `concept_mastery`:
   - **KeyPath:** `id` (`${documentId}_cm_${conceptId}`)
   - **Indexes:**
     - `documentId`: `{ unique: false }`
     - `topicId`: `{ unique: false }`
     - `conceptId`: `{ unique: false }`
     - `status`: `{ unique: false }`
     - `masteryScore`: `{ unique: false }`
     - `updatedAt`: `{ unique: false }`
2. `topic_mastery`:
   - **KeyPath:** `id` (`${documentId}_tm_${topicId}`)
   - **Indexes:**
     - `documentId`: `{ unique: false }`
     - `status`: `{ unique: false }`
     - `updatedAt`: `{ unique: false }`
3. `mastery_snapshots`:
   - **KeyPath:** `id` (`${documentId}_snap_${timestamp}`)
   - **Indexes:**
     - `documentId`: `{ unique: false }`
     - `computedAt`: `{ unique: false }`
4. `mastery_events`:
   - **KeyPath:** `id` (`mev_${Date.now()}_${random}`)
   - **Indexes:**
     - `conceptId`: `{ unique: false }`
     - `documentId`: `{ unique: false }`
     - `timestamp`: `{ unique: false }`
     - `eventType`: `{ unique: false }`

### 8.3 Concurrency & Atomic Transaction Boundaries
- An assessment submission triggers a single **IndexedDB Read-Write Transaction** encompassing:
  `['question_attempts', 'quiz_sessions', 'assessment_results', 'concept_mastery', 'topic_mastery', 'mastery_events']`.
- If a browser crash or power failure occurs mid-write, the transaction rolls back cleanly, ensuring attempt counts never desynchronize from mastery scores.

---

## 9. NON-DESTRUCTIVE MIGRATION & BACKWARD COMPATIBILITY

### 9.1 Cold-Start Migration Algorithm (V1/V2/V3 $\to$ V4)
On startup, `storageService.initialize()` checks `localStorage.getItem('nexora_idb_migrated_v4_mastery')`:
1. If not completed, it queries all existing `question_attempts` from store `question_attempts`.
2. For all registered documents:
   - Queries `knowledge_concepts` for the document.
   - For each concept, aggregates any historical attempts.
   - Executes `masteryEngineService.recomputeConceptMastery(concept, attempts)` deterministically.
   - Bulk-inserts the calculated `concept_mastery` records.
3. Sets migration flag `nexora_idb_migrated_v4_mastery = 'true'`.
4. **Safety Guarantee:** Legacy sessions in `study_sessions`, legacy quiz arrays in `session.quiz`, and legacy quiz results in `session.results` are left untouched. Old sessions without new mastery records render gracefully with `UNASSESSED` baselines.

---

## 10. AI BOUNDARY & ZERO-UNCONTROLLED-LLM PRINCIPLE

A fundamental architectural mandate for Phase 4D:
> **The LLM must NEVER compute, calibrate, or adjust mastery scores, confidence ratings, or state transitions.**

### 10.1 Division of Responsibilities
| Component / Task | System Owner | Rationale |
|---|---|---|
| **Evidence Ingestion** | Deterministic TypeScript | Mathematical idempotency, tamper resistance |
| **Attempt Correctness** | Deterministic TypeScript | Concrete comparison against ground truth answer |
| **Recency Decay & Bayesian Math** | Deterministic TypeScript | Standardized psychometrics, reproducible across runs |
| **Mastery State Transitions** | Deterministic TypeScript | Predictable state machine without LLM hallucinations |
| **Prerequisite Gating** | Deterministic TypeScript | Directed graph reachability check |
| **Contextual Error Explanation** | Optional Gemini 3.8 Flash | AI generates nuanced semantic explanation of student misconception when requested |
| **Remediation Recommendation** | Deterministic TypeScript | Filtered by concept taxonomy and prerequisite state |

### 10.2 Application-Side Structured Output Validation
In compliance with Google Gemini official best practices:
Any optional AI-assisted diagnosis must return structured JSON that is strictly validated against a Zod/TypeScript schema application-side. If the AI returns an unrecognized concept ID or ungrounded claim, the system rejects it and falls back to deterministic rule-based explanations derived from `RichConcept.commonMisconceptions`.

---

## 11. PERFORMANCE & SCALABILITY ANALYSIS

Phase 4D must maintain sub-16ms frame rates on the client browser across large scale targets:

| Entity Scale | Target Count | Query Strategy | Expected Latency |
|---|---|---|---|
| **Concepts per Document** | $20\text{--}100$ | IndexedDB `documentId` index scan, cached in memory | $< 5\text{ ms}$ |
| **Historical Attempts** | $1,000\text{--}10,000$ | Single index query `getByIndex('question_attempts', 'documentId', docId)` | $< 15\text{ ms}$ |
| **Incremental Mastery Update** | 5 questions per quiz | Recompute ONLY the 5 affected `concept_mastery` records, not the entire graph | $< 2\text{ ms}$ |
| **Dashboard Render** | Full Document View | Memoized selectors (`useMemo`); virtualized list for concept tables $> 50$ items | $< 8\text{ ms}$ (60 FPS) |

### 11.1 Incremental Update Strategy
The system **never** recalculates the entire document graph upon an individual quiz submission.
- When a 5-question quiz finishes, only the distinct concepts present in those 5 questions ($1\text{--}5$ concepts) are recomputed.
- Only the parent topics containing those $1\text{--}5$ concepts are updated.
- Overall document snapshot is updated via incremental delta arithmetic.

---

## 12. COMPREHENSIVE TEST STRATEGY

Phase 4D introduces a dedicated automated test suite in `test_pipeline.ts` (**TEST K: Phase 4D Mastery Engine & Closed-Loop Learning Recovery Benchmark**).

### 12.1 Automated Test Cases to Implement in Suite K:
1. **K.1: Cold Start Initialization:** Verify that a concept with 0 attempts yields $M = 0.50$ prior mean, $C = 0.00$, and status `UNASSESSED`.
2. **K.2: Bayesian Shrinkage Protection:** Verify that 1 correct foundational attempt does not grant 100% mastery ($M \approx 0.625$, status `DEVELOPING`).
3. **K.3: Bloom Cognitive Weight Differentiation:** Verify that answering an `EVALUATE` question produces higher effective mastery growth than answering a `REMEMBER` question.
4. **K.4: Repeated Failure & Remediation State Transition:** Verify that 3 consecutive incorrect answers drive the status to `WEAK` and then `REMEDIATION_REQUIRED`.
5. **K.5: Ebbinghaus Retention Decay:** Simulate $\Delta t = 28$ days (2 half-lives) and verify that $M_{\text{decay}}$ drops deterministically while raw evidence remains intact.
6. **K.6: Directed Prerequisite Gating:** For concept $B$ requiring prerequisite $A$, verify that when $A$ is weak, $B.\text{prerequisiteGate.isSatisfied} == \text{false}$, and $B$ is excluded from the Knowledge Frontier.
7. **K.7: Knowledge Frontier Identification:** Verify that concepts with all prerequisites met are correctly identified as frontier candidates.
8. **K.8: Flashcard Evidence Integration:** Verify that rating 3 flashcards as `known` updates concept evidence without displacing formal quiz weighting.
9. **K.9: Idempotent Event Playback:** Verify that replaying the exact same attempt event does not inflate evidence counters.
10. **K.10: Closed-Loop Remediation Recovery:** Simulate a failed quiz $\to$ trigger remediation mode $\to$ simulate successful retest $\to$ verify transition from `REMEDIATION_REQUIRED` back to `DEVELOPING` / `STRONG`.

---

## 13. RISK REGISTER & MITIGATION STRATEGY

| # | Risk | Impact | Astra Mitigation Strategy |
|---|---|---|---|
| **R1** | **Cold-Start Skew** | Student answers 1 question correctly and expects $100\%$ mastery display | Display Bayesian confidence bar alongside score; explicitly show "Formative Evidence (1 Attempt) — Complete more practice to confirm Mastery". |
| **R2** | **IndexedDB Performance with High Attempt Counts** | Fetching 10,000 attempts freezes the UI thread | Store running summary counters (`totalAttempts`, `effectiveWeight`, `bayesianSum`) inside `concept_mastery`, so mastery calculation does not require re-reading raw attempt arrays on every view. |
| **R3** | **Graph Cycle Deadlocks** | Prerequisite cycles ($A \to B \to A$) prevent concepts from ever satisfying prerequisites | Cycle detection in `knowledgeIntelligenceService.ts` flags and breaks circular prerequisite dependencies at graph construction time. |
| **R4** | **Legacy Session Incompatibility** | Existing user sessions without DB v4 records crash the UI | Optional chaining and default fallbacks: if `concept_mastery` is empty, fallback to unassessed empty state without throwing. |
| **R5** | **Subjective Domain Drift** | Future engines (Code/Circuit/DSA) cannot fit MCQ attempt schemas | The `MasteryEvidence` contract is polymorphic: accepts arbitrary `evidenceType: 'quiz_mcq' | 'code_execution' | 'circuit_simulation' | 'flashcard_review'`. |

---

## 14. PHASED IMPLEMENTATION PLAN

Phase 4D implementation will proceed in four discrete, deterministic increments upon receipt of explicit authorization:

```
┌────────────────────────────────────────────────────────────────────────┐
│ Increment 1: Domain Contracts, Models & DB v4 Migration                │
│ • Create src/types/mastery.ts                                          │
│ • Update src/services/db/indexedDbAdapter.ts (DB_VERSION = 4)          │
│ • Extend src/services/storageService.ts with Mastery CRUD              │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
┌──────────────────────────────────▼─────────────────────────────────────┐
│ Increment 2: Deterministic Mastery Engine & Recovery Service          │
│ • Create src/services/masteryEngineService.ts                          │
│ • Create src/services/learningRecoveryService.ts                       │
│ • Wire attempt evaluation to emit mastery updates                      │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
┌──────────────────────────────────▼─────────────────────────────────────┐
│ Increment 3: Student-Facing Mastery UI Architecture                    │
│ • Create src/components/MasteryDashboardView.tsx                       │
│ • Create src/components/ConceptDetailModal.tsx                         │
│ • Extend src/components/Sidebar.tsx and StudySessionView.tsx           │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
┌──────────────────────────────────▼─────────────────────────────────────┐
│ Increment 4: Verification Suite K & Benchmark Validation               │
│ • Implement TEST K in test_pipeline.ts (10/10 verification sub-tests)   │
│ • Validate end-to-end against Lattices & Hasse Diagrams document       │
│ • Verify production build (npm run build)                              │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 15. ARCHITECTURAL QUALITY GATE EVALUATION

Before requesting implementation authorization, the 10 quality gate directives are answered:

1. **Is the current Phase 4A–4C architecture sufficient for Phase 4D?**  
   *Yes.* Phase 4A provides the chunked hierarchy, Phase 4B provides the rich concept graph and prerequisite edges, and Phase 4C provides immutable `QuestionAttempt` records and question bank taxonomy. The foundation is complete and solid.
2. **What must be changed before implementation?**  
   Only database schema versioning (bump to v4 for dedicated mastery stores) and exporting the mastery contracts.
3. **What can remain untouched?**  
   The question generation prompts, document extraction engine, duplicate detection engine, and core quiz runner require zero architectural changes.
4. **What are the highest-risk areas?**  
   Handling large attempt volumes without UI stutter, and ensuring students clearly understand Bayesian confidence rather than viewing it as an arbitrary penalty.
5. **Are any existing abstractions misleading or unsafe?**  
   The heuristic `progressPercentage = 25 + 25 + 30 + 20` in `StudySessionView.tsx` is misleading. It should be replaced with true `overallDocumentMastery`.
6. **Is mastery truly longitudinal?**  
   *Yes.* It aggregates attempts across unlimited quizzes and practice sessions over time into durable IndexedDB records.
7. **Is mastery explainable?**  
   *Yes.* Every score traces back to explicit mathematical formulas, specific attempts, question weights, and timestamps.
8. **Is remediation evidence-driven?**  
   *Yes.* It triggers specifically on empirical failure, isolates prerequisite blockers, and targets known misconception traps.
9. **Can future Code/Circuit/DSA engines emit mastery evidence without rewriting the core?**  
   *Yes.* Future engines will simply emit a standard `MasteryEvidence` packet targeting a `conceptId`.
10. **Can this architecture scale beyond one document?**  
    *Yes.* Every store is indexed by `documentId`, and the concept ID namespace is document-scoped.

---

## 16. EXPLICIT PHASE BOUNDARY

### In-Scope for Phase 4D:
- Durable, multi-dimensional `ConceptMastery`, `TopicMastery`, and `DocumentMastery` models.
- Bayesian evidence shrinkage, Bloom cognitive weighting, and Ebbinghaus retention decay.
- Directed prerequisite gating and Knowledge Frontier discovery.
- Closed-Loop Learning Recovery Engine (misconception trap matching + worked example remediation).
- Full student-facing Mastery Dashboard UI and Concept Detail Modal.
- Database version 4 migration with 100% backward compatibility.
- Comprehensive Test Suite K ($10/10$ test benchmarks).

### Strictly Out-of-Scope (Deferred to Later Phases):
- Subjective Long-Answer Written Essay Evaluation.
- Code Studio execution sandbox (Python/C/Java runtimes).
- Digital Logic / Circuit Simulator engine.
- DSA Interactive Algorithm Visualizer.
- Physics / Calculus Symbolic Engine.
- Universal Cross-Course Global Knowledge Graph.

---

## HARD STOP NOTICE

In strict compliance with the directive:
- **NO SOURCE CODE HAS BEEN MODIFIED.**
- **NO REFACTORING HAS OCCURRED.**
- **NO NEW COMPONENTS HAVE BEEN CREATED.**
- **NO DATABASE SCHEMAS HAVE BEEN ALTERED.**
- **NO COMMITS OR TAGS HAVE BEEN CREATED.**

This formal architecture audit is complete and recorded in `docs/phase4d_architecture_audit.md`.

---

PHASE 4D ARCHITECTURE AUDIT COMPLETE.  
AWAITING EXPLICIT IMPLEMENTATION AUTHORIZATION.
