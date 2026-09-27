/**
 * Nexora Academic OS - Assessment Engine Service
 * Implements:
 * 1. Constraint-driven Assessment Blueprints
 * 2. Scored Weighted Question Selector (Unseen > Concept Coverage > Remediation > Diversity)
 * 3. Deterministic avoidance of previous quiz questions
 * 4. Question Attempt Evaluation & Historical Evidence generation
 */

import type {
  AcademicQuestionExtended,
  AssessmentBlueprint,
  AssessmentMode,
  QuestionAttempt,
  QuizSessionInstance,
  AssessmentResultEvidence,
  CognitiveLevel
} from '../types/assessment';
import type { QuizQuestion, QuizResult } from '../types';
import { storageService } from './storageService.ts';

export interface SelectionScoreWeights {
  unseenBonus: number;
  recentPenaltyPerQuiz: number;
  conceptDeficitBonus: number;
  remediationBonus: number;
  difficultyMatchBonus: number;
  cognitiveMatchBonus: number;
}

export const DEFAULT_SCORE_WEIGHTS: SelectionScoreWeights = {
  unseenBonus: 600,
  recentPenaltyPerQuiz: 250,
  conceptDeficitBonus: 150,
  remediationBonus: 1000,
  difficultyMatchBonus: 50,
  cognitiveMatchBonus: 40
};

export class AssessmentEngineService {
  /**
   * Generates a tailored AssessmentBlueprint based on target mode and user preferences.
   */
  public createBlueprint(
    documentId: string,
    mode: AssessmentMode = 'QUICK_QUIZ',
    options?: {
      targetCount?: number;
      topicIds?: string[];
      conceptIds?: string[];
      excludeQuestionIds?: string[];
    }
  ): AssessmentBlueprint {
    const id = `blueprint_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const count = options?.targetCount || (mode === 'QUICK_QUIZ' ? 5 : mode === 'EXAM_MODE' ? 12 : 6);

    return {
      id,
      documentId,
      mode,
      targetCount: count,
      topicIds: options?.topicIds,
      conceptIds: options?.conceptIds,
      prioritizeUnseen: mode !== 'REMEDIATION' && mode !== 'RETEST',
      focusRemediation: mode === 'REMEDIATION' || mode === 'RETEST',
      excludeQuestionIds: options?.excludeQuestionIds || []
    };
  }

  /**
   * Evaluates and scores every candidate question against the blueprint and student history.
   */
  private scoreCandidate(
    q: AcademicQuestionExtended,
    blueprint: AssessmentBlueprint,
    previousAttempts: QuestionAttempt[],
    recentQuizQuestionIds: Set<string>,
    weakConceptIds: Set<string>,
    conceptCoverageCounts: Map<string, number>,
    weights: SelectionScoreWeights = DEFAULT_SCORE_WEIGHTS
  ): number {
    let score = 100;

    // Hard exclusion: Questions in exclude list or immediately previous quiz
    if (blueprint.excludeQuestionIds && blueprint.excludeQuestionIds.includes(q.id)) {
      return -10000;
    }

    const questionAttempts = previousAttempts.filter((a) => a.questionId === q.id);
    const hasBeenAttempted = questionAttempts.length > 0;

    // 1. Avoid immediate previous quiz repeats if unseen exist
    if (recentQuizQuestionIds.has(q.id)) {
      if (blueprint.mode === 'REMEDIATION' || blueprint.mode === 'RETEST') {
        // In remediation, previously missed items in recent quizzes CAN be brought back
        const wasMissed = questionAttempts.some((a) => !a.isCorrect);
        if (wasMissed) {
          score += weights.remediationBonus;
        } else {
          score -= weights.recentPenaltyPerQuiz * 2;
        }
      } else {
        score -= weights.recentPenaltyPerQuiz * 3;
      }
    }

    // 2. Unseen Preference (Primary rule for fresh practice)
    if (!hasBeenAttempted) {
      if (blueprint.prioritizeUnseen) {
        score += weights.unseenBonus;
      }
    } else {
      // Penalize already attempted questions if not in remediation
      if (blueprint.prioritizeUnseen) {
        score -= 200 + questionAttempts.length * 50;
      }
    }

    // 3. Remediation Mode Preference
    if (blueprint.focusRemediation) {
      const isWeak = weakConceptIds.has(q.conceptId) || q.conceptIds?.some((cid) => weakConceptIds.has(cid));
      const wasFailed = questionAttempts.some((a) => !a.isCorrect);
      if (isWeak || wasFailed) {
        score += weights.remediationBonus;
      }
    }

    // 4. Concept Coverage Stratification (Encourage broad coverage across all concepts)
    const currentConceptPicks = conceptCoverageCounts.get(q.conceptId) || 0;
    if (currentConceptPicks === 0) {
      score += weights.conceptDeficitBonus;
    } else {
      score -= currentConceptPicks * 80;
    }

    // 5. Difficulty Matching
    if (blueprint.difficultyDistribution) {
      if (q.difficulty === 'foundational') score += 20;
      else if (q.difficulty === 'intermediate') score += 30;
      else if (q.difficulty === 'advanced') score += 20;
    }

    // 6. Cognitive Level Balance
    if (blueprint.cognitiveLevels && blueprint.cognitiveLevels.includes(q.cognitiveLevel)) {
      score += weights.cognitiveMatchBonus;
    }

    return score;
  }

  /**
   * Deterministic, constraint-satisfying Question Selector.
   * Assembles a dynamic quiz from the Question Bank according to the blueprint.
   */
  public selectQuestions(
    pool: AcademicQuestionExtended[],
    blueprint: AssessmentBlueprint,
    previousAttempts: QuestionAttempt[],
    recentQuizSessions: QuizSessionInstance[] = []
  ): AcademicQuestionExtended[] {
    if (!pool || pool.length === 0) {
      return [];
    }

    // Filter by document ID
    let eligible = pool.filter((q) => !blueprint.documentId || q.documentId === blueprint.documentId);
    if (eligible.length === 0) {
      eligible = pool;
    }

    // Filter by target topic or concept if specified
    if (blueprint.topicIds && blueprint.topicIds.length > 0) {
      const filteredByTopic = eligible.filter((q) => blueprint.topicIds!.includes(q.topicId));
      if (filteredByTopic.length >= blueprint.targetCount) {
        eligible = filteredByTopic;
      }
    }

    if (blueprint.conceptIds && blueprint.conceptIds.length > 0) {
      const filteredByConcept = eligible.filter((q) =>
        blueprint.conceptIds!.includes(q.conceptId) || q.conceptIds?.some((cid) => blueprint.conceptIds!.includes(cid))
      );
      if (filteredByConcept.length >= blueprint.targetCount) {
        eligible = filteredByConcept;
      }
    }

    // Identify weak concepts from historical attempts (< 60% accuracy)
    const weakConceptIds = new Set<string>();
    const conceptStats = new Map<string, { total: number; correct: number }>();
    previousAttempts.forEach((att) => {
      const curr = conceptStats.get(att.conceptId) || { total: 0, correct: 0 };
      curr.total++;
      if (att.isCorrect) curr.correct++;
      conceptStats.set(att.conceptId, curr);
    });

    conceptStats.forEach((stat, conceptId) => {
      if (stat.total > 0 && stat.correct / stat.total < 0.6) {
        weakConceptIds.add(conceptId);
      }
    });

    // Extract questions from the immediately previous quiz session
    const lastSession = recentQuizSessions.length > 0 ? recentQuizSessions[recentQuizSessions.length - 1] : null;
    const immediatePreviousIds = new Set<string>(lastSession ? lastSession.questionIds : []);

    const selected: AcademicQuestionExtended[] = [];
    const conceptCoverageCounts = new Map<string, number>();
    const availablePool = [...eligible];

    // Iteratively pick the best candidates
    while (selected.length < blueprint.targetCount && availablePool.length > 0) {
      // Score remaining candidates
      const scored = availablePool.map((candidate) => ({
        candidate,
        score: this.scoreCandidate(
          candidate,
          blueprint,
          previousAttempts,
          immediatePreviousIds,
          weakConceptIds,
          conceptCoverageCounts
        )
      }));

      // Sort descending by score
      scored.sort((a, b) => b.score - a.score);

      const top = scored[0];
      if (!top || top.score < -5000) {
        // Pool cannot satisfy hard constraints; break loop
        break;
      }

      selected.push(top.candidate);

      // Track concept coverage
      const currentCount = conceptCoverageCounts.get(top.candidate.conceptId) || 0;
      conceptCoverageCounts.set(top.candidate.conceptId, currentCount + 1);

      // Remove selected candidate from available pool
      const idx = availablePool.findIndex((q) => q.id === top.candidate.id);
      if (idx !== -1) {
        availablePool.splice(idx, 1);
      }
    }

    return selected;
  }

  /**
   * Adapts AcademicQuestionExtended array to legacy QuizQuestion[] for UI compatibility.
   */
  public toLegacyQuizFormat(questions: AcademicQuestionExtended[]): QuizQuestion[] {
    return questions.map((q) => {
      let options: [string, string, string, string] = [
        'Option A',
        'Option B',
        'Option C',
        'Option D'
      ];

      if (Array.isArray(q.options) && q.options.length >= 4) {
        options = [q.options[0], q.options[1], q.options[2], q.options[3]];
      } else if (Array.isArray(q.options) && q.options.length > 0) {
        const opts = [...q.options];
        while (opts.length < 4) {
          opts.push(`Alternative ${opts.length + 1}`);
        }
        options = [opts[0], opts[1], opts[2], opts[3]];
      }

      let correctAnswer = 0;
      if (typeof q.correctAnswer === 'number' && q.correctAnswer >= 0 && q.correctAnswer < 4) {
        correctAnswer = q.correctAnswer;
      }

      return {
        id: q.id,
        question: q.question || q.prompt || 'Question Prompt',
        options,
        correctAnswer,
        explanation: q.explanation || 'Detailed concept explanation.',
        topic: q.topicId || 'General Topic',
        sourceReference: q.sourceEvidence
          ? `Page ${q.sourceEvidence.pageNumber} (${q.sourceEvidence.sectionHeading})`
          : 'Lecture Material Reference',
        difficulty: q.difficulty === 'foundational' ? 'easy' : q.difficulty === 'advanced' ? 'hard' : 'medium'
      };
    });
  }

  /**
   * Evaluates student answers, generates immutable QuestionAttempt records,
   * compiles an AssessmentResultEvidence, and updates persistent history.
   */
  public async evaluateQuizSubmission(
    sessionInstance: QuizSessionInstance,
    questions: AcademicQuestionExtended[],
    answers: Record<string, number | string | number[]>,
    timeSpentSeconds: number = 0
  ): Promise<AssessmentResultEvidence> {
    const attempts: QuestionAttempt[] = [];
    const topicBreakdown: Record<string, { correct: number; total: number; percentage: number }> = {};
    const conceptBreakdown: Record<string, { correct: number; total: number; percentage: number }> = {};

    let totalMarksAwarded = 0;
    let totalPossibleMarks = 0;
    let correctCount = 0;
    let incorrectCount = 0;

    const now = new Date().toISOString();

    for (const q of questions) {
      const studentAnswer = answers[q.id];
      const maxMarks = q.marks || 1;
      totalPossibleMarks += maxMarks;

      let isCorrect = false;
      if (typeof q.correctAnswer === 'number') {
        isCorrect = Number(studentAnswer) === q.correctAnswer;
      } else if (typeof q.correctAnswer === 'string') {
        isCorrect = String(studentAnswer).trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
      }

      const marksAwarded = isCorrect ? maxMarks : 0;
      totalMarksAwarded += marksAwarded;

      if (isCorrect) correctCount++;
      else incorrectCount++;

      // Create QuestionAttempt
      const attempt: QuestionAttempt = {
        id: `att_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        questionId: q.id,
        quizSessionId: sessionInstance.id,
        documentId: q.documentId,
        conceptId: q.conceptId,
        topicId: q.topicId,
        studentAnswer: studentAnswer !== undefined ? studentAnswer : -1,
        isCorrect,
        marksAwarded,
        maxMarks,
        timeSpentMs: Math.round((timeSpentSeconds * 1000) / (questions.length || 1)),
        attemptedAt: now
      };

      attempts.push(attempt);
      await storageService.recordQuestionAttempt(attempt);

      // Topic aggregate
      if (!topicBreakdown[q.topicId]) {
        topicBreakdown[q.topicId] = { correct: 0, total: 0, percentage: 0 };
      }
      topicBreakdown[q.topicId].total++;
      if (isCorrect) topicBreakdown[q.topicId].correct++;
      topicBreakdown[q.topicId].percentage = Math.round(
        (topicBreakdown[q.topicId].correct / topicBreakdown[q.topicId].total) * 100
      );

      // Concept aggregate
      if (!conceptBreakdown[q.conceptId]) {
        conceptBreakdown[q.conceptId] = { correct: 0, total: 0, percentage: 0 };
      }
      conceptBreakdown[q.conceptId].total++;
      if (isCorrect) conceptBreakdown[q.conceptId].correct++;
      conceptBreakdown[q.conceptId].percentage = Math.round(
        (conceptBreakdown[q.conceptId].correct / conceptBreakdown[q.conceptId].total) * 100
      );
    }

    const percentage = totalPossibleMarks > 0 ? Math.round((totalMarksAwarded / totalPossibleMarks) * 100) : 0;

    const resultEvidence: AssessmentResultEvidence = {
      id: `res_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      quizSessionId: sessionInstance.id,
      documentId: sessionInstance.documentId,
      mode: sessionInstance.blueprint.mode,
      totalQuestions: questions.length,
      correctCount,
      incorrectCount,
      totalMarksAwarded,
      totalPossibleMarks,
      percentage,
      timeSpentSeconds,
      topicBreakdown,
      conceptBreakdown,
      questionAttempts: attempts,
      completedAt: now
    };

    // Update session instance
    sessionInstance.status = 'COMPLETED';
    sessionInstance.completedAt = now;
    sessionInstance.answers = answers;
    await storageService.saveQuizSessionInstance(sessionInstance);
    await storageService.saveAssessmentResult(resultEvidence);

    return resultEvidence;
  }
}

export const assessmentEngineService = new AssessmentEngineService();
