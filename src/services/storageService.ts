/**
 * Nexora Academic OS - Storage Service
 * Provides transactional IndexedDB persistence with versioned migrations,
 * automatic localStorage fallback, in-memory caching, and 100% backward-compatibility.
 */

import type {
  StudySession,
  QuizResult,
  AcademicDocument,
  DocumentChunk,
  AcademicQuestion,
  ConceptGraph,
  RichConcept,
  ConceptGraphEdge,
  TopicGraph,
  IStorageService,
  AcademicQuestionExtended,
  QuestionAttempt,
  QuizSessionInstance,
  AssessmentResultEvidence
} from '../types';
import { INITIAL_RECENT_SESSIONS, DEMO_LECTURE_SESSION } from './demoData.ts';
import { dbAdapter, STORES } from './db/indexedDbAdapter.ts';
import { chunkDocumentText, buildDocumentHierarchy } from './documentHierarchyService.ts';
import { fromLegacyQuizQuestion } from './questionEngineService.ts';
import { generateSemanticFingerprint } from './duplicateDetectionService.ts';

const LEGACY_STORAGE_KEY = 'nexora_study_sessions_v1';
const MIGRATION_FLAG_KEY = 'nexora_idb_migrated_v1';
const MIGRATION_V3_FLAG_KEY = 'nexora_idb_migrated_v3_assessment';

// In-memory cache for synchronous read guarantees and test safety
let memorySessionsCache: StudySession[] | null = null;
let isInitialized = false;

class StorageServiceImpl implements IStorageService {
  /**
   * Initializes IndexedDB, executes safe versioned migrations from localStorage,
   * and populates memory cache.
   */
  public async initialize(): Promise<void> {
    if (isInitialized) return;

    try {
      await dbAdapter.init();

      // Ensure fallback sessions exist in IndexedDB if completely empty BEFORE running migrations
      const existingSessions = await dbAdapter.getAll<StudySession>(STORES.STUDY_SESSIONS);
      if (!existingSessions || existingSessions.length === 0) {
        const localSessions = this.readLocalStorageSessions();
        await dbAdapter.putBatch(STORES.STUDY_SESSIONS, localSessions);
        memorySessionsCache = localSessions;
      } else {
        memorySessionsCache = existingSessions;
      }

      // Execute safe versioned migrations
      await this.runMigrations();

      // Re-hydrate memory cache from IndexedDB
      const finalSessions = await dbAdapter.getAll<StudySession>(STORES.STUDY_SESSIONS);
      if (finalSessions && finalSessions.length > 0) {
        memorySessionsCache = finalSessions;
      }

      isInitialized = true;
    } catch (err) {
      console.warn('[StorageService] IndexedDB init warning, using memory fallback:', err);
      memorySessionsCache = this.readLocalStorageSessions();
      isInitialized = true;
    }
  }

  /**
   * Migration 1: Copies localStorage sessions into IndexedDB, extracts chunks,
   * and builds initial AcademicQuestion records without deleting localStorage.
   */
  private async runMigrations(): Promise<void> {
    if (typeof localStorage === 'undefined') return;

    const migrationDone = localStorage.getItem(MIGRATION_FLAG_KEY);
    if (migrationDone !== 'true') {
      try {
        const raw = localStorage.getItem(LEGACY_STORAGE_KEY) || localStorage.getItem('nexora_study_sessions');
        if (raw) {
          const sessions: StudySession[] = JSON.parse(raw);
          if (Array.isArray(sessions) && sessions.length > 0) {
            console.log(`[StorageService] Migrating ${sessions.length} sessions from localStorage to IndexedDB...`);

            // 1. Put sessions into IndexedDB study_sessions store
            await dbAdapter.putBatch(STORES.STUDY_SESSIONS, sessions);

            // 2. Extract and preserve document chunks and question bank entries
            for (const s of sessions) {
              const docId = s.id;
              const chunks = chunkDocumentText(docId, s.extractedContent || '');
              if (chunks.length > 0) {
                await dbAdapter.putBatch(STORES.DOCUMENT_CHUNKS, chunks);
                const docHierarchy = buildDocumentHierarchy(
                  docId,
                  s.title,
                  s.subject,
                  s.fileName,
                  s.fileSize,
                  chunks,
                  s.notes
                );
                await dbAdapter.put(STORES.DOCUMENTS, docHierarchy);
              }

              // Convert and store legacy questions
              if (s.quiz && s.quiz.length > 0) {
                const academicQuestions = s.quiz.map((q) =>
                  fromLegacyQuizQuestion(q, docId, undefined, q.topic, s.notes?.keyConcepts?.map((c) => c.id))
                );
                await dbAdapter.putBatch(STORES.QUESTION_BANK, academicQuestions);
              }
            }

            // Mark migration completed ONLY after successful transactions
            localStorage.setItem(MIGRATION_FLAG_KEY, 'true');
            console.log('[StorageService] Migration v1 completed successfully.');
          }
        }
      } catch (migErr) {
        console.error('[StorageService] Migration v1 failed. Preserving localStorage untouched:', migErr);
      }
    }

    // Phase 4C: Migration v3 to populate Extended Questions and Question Bank from sessions (Finding A5)
    const migrationV3Done = localStorage.getItem(MIGRATION_V3_FLAG_KEY);
    if (migrationV3Done !== 'true') {
      try {
        const allSessions = await dbAdapter.getAll<StudySession>(STORES.STUDY_SESSIONS);
        if (allSessions && allSessions.length > 0) {
          for (const s of allSessions) {
            if (s.quiz && s.quiz.length > 0) {
              const extended: AcademicQuestionExtended[] = s.quiz.map((q, idx) => {
                const conceptId = s.notes?.keyConcepts?.[idx % (s.notes.keyConcepts.length || 1)]?.id || `concept_${q.topic.replace(/\s+/g, '_')}`;
                const fp = generateSemanticFingerprint(q.question, conceptId, q.correctAnswer, q.options);
                return {
                  id: q.id,
                  version: 1,
                  documentId: s.id,
                  topicId: q.topic,
                  conceptId,
                  conceptIds: [conceptId],
                  type: 'MCQ',
                  difficulty: (q.difficulty as any) || 'intermediate',
                  marks: 1,
                  cognitiveLevel: (idx % 3 === 0 ? 'REMEMBER' : idx % 3 === 1 ? 'UNDERSTAND' : 'APPLY') as any,
                  question: q.question,
                  prompt: q.question,
                  options: q.options,
                  correctAnswer: q.correctAnswer,
                  explanation: q.explanation,
                  sourceEvidence: {
                    documentId: s.id,
                    chunkId: `chunk_${s.id}_0`,
                    pageNumber: 1,
                    sectionHeading: q.topic,
                    verbatimExcerpt: q.sourceReference || ''
                  },
                  semanticFingerprint: fp,
                  qualityMetadata: {
                    isValidated: true,
                    sourceChunkGrounded: true,
                    provenanceTrust: 'inferred' // Finding A2: Mark legacy migration questions as inferred/synthetic, not verified
                  },
                  attemptCount: 0,
                  correctCount: 0,
                  incorrectCount: 0,
                  createdAt: s.createdAt || new Date().toISOString(),
                  updatedAt: new Date().toISOString()
                };
              });
              await dbAdapter.putBatch(STORES.QUESTION_BANK, extended);
            }
          }
          localStorage.setItem(MIGRATION_V3_FLAG_KEY, 'true');
          console.log('[StorageService] Migration v3 (Assessment Intelligence) completed successfully.');
        }
      } catch (mig3Err) {
        console.warn('[StorageService] Migration v3 warning:', mig3Err);
      }
    }
  }

  private readLocalStorageSessions(): StudySession[] {
    try {
      if (typeof localStorage === 'undefined') {
        return INITIAL_RECENT_SESSIONS;
      }
      const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw === null) {
        this.writeLocalStorageSessions(INITIAL_RECENT_SESSIONS);
        return INITIAL_RECENT_SESSIONS;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
      return INITIAL_RECENT_SESSIONS;
    } catch {
      return INITIAL_RECENT_SESSIONS;
    }
  }

  private writeLocalStorageSessions(sessions: StudySession[]): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(sessions));
      }
    } catch (e) {
      console.warn('[StorageService] localStorage mirror write failed:', e);
    }
  }

  // --- IStorageService Implementation ---

  public async saveDocumentHierarchy(doc: AcademicDocument, chunks: DocumentChunk[]): Promise<void> {
    await dbAdapter.put(STORES.DOCUMENTS, doc);
    await dbAdapter.putBatch(STORES.DOCUMENT_CHUNKS, chunks);
  }

  public async getDocumentHierarchy(
    docId: string
  ): Promise<{ document: AcademicDocument; chunks: DocumentChunk[] } | null> {
    const doc = await dbAdapter.get<AcademicDocument>(STORES.DOCUMENTS, docId);
    if (!doc) return null;
    const chunks = await dbAdapter.getByIndex<DocumentChunk>(
      STORES.DOCUMENT_CHUNKS,
      'documentId',
      docId
    );
    return { document: doc, chunks };
  }

  public async saveAcademicQuestions(questions: AcademicQuestion[]): Promise<void> {
    await dbAdapter.putBatch(STORES.QUESTION_BANK, questions);
  }

  public async getAcademicQuestions(documentId?: string, topicId?: string): Promise<AcademicQuestion[]> {
    if (documentId) {
      return dbAdapter.getByIndex<AcademicQuestion>(STORES.QUESTION_BANK, 'documentId', documentId);
    }
    if (topicId) {
      return dbAdapter.getByIndex<AcademicQuestion>(STORES.QUESTION_BANK, 'topicId', topicId);
    }
    return dbAdapter.getAll<AcademicQuestion>(STORES.QUESTION_BANK);
  }

  public async saveConceptGraph(conceptGraph: ConceptGraph): Promise<void> {
    if (!conceptGraph || !conceptGraph.documentId) return;
    
    // Save concepts
    if (conceptGraph.concepts && conceptGraph.concepts.length > 0) {
      await dbAdapter.putBatch(STORES.KNOWLEDGE_CONCEPTS, conceptGraph.concepts);
    }
    
    // Save edges
    if (conceptGraph.edges && conceptGraph.edges.length > 0) {
      await dbAdapter.putBatch(STORES.CONCEPT_GRAPH_EDGES, conceptGraph.edges);
    }
  }

  public async getConceptGraph(documentId: string): Promise<ConceptGraph | null> {
    const concepts = await dbAdapter.getByIndex<RichConcept>(STORES.KNOWLEDGE_CONCEPTS, 'documentId', documentId);
    if (!concepts || concepts.length === 0) {
      // Check if session in memory/cache has it
      const sessions = loadSessions();
      const match = sessions.find((s) => s.id === documentId);
      return match?.conceptGraph || null;
    }
    const edges = await dbAdapter.getByIndex<ConceptGraphEdge>(STORES.CONCEPT_GRAPH_EDGES, 'documentId', documentId);
    return {
      documentId,
      concepts,
      edges: edges || [],
      extractedAt: new Date().toISOString()
    };
  }

  public async saveStudySession(session: StudySession): Promise<void> {
    saveSession(session);
    await dbAdapter.put(STORES.STUDY_SESSIONS, session);
  }

  public async getStudySessions(): Promise<StudySession[]> {
    const list = await dbAdapter.getAll<StudySession>(STORES.STUDY_SESSIONS);
    return list.length > 0 ? list : loadSessions();
  }

  public async deleteStudySession(id: string): Promise<void> {
    deleteSession(id);
    await dbAdapter.delete(STORES.STUDY_SESSIONS, id);
  }

  // --- Phase 4C Assessment Intelligence Storage Implementations ---

  public async saveExtendedQuestions(questions: AcademicQuestionExtended[]): Promise<void> {
    await dbAdapter.putBatch(STORES.QUESTION_BANK, questions);
  }

  public async getExtendedQuestions(documentId?: string, conceptId?: string): Promise<AcademicQuestionExtended[]> {
    let candidates: any[] = [];
    if (documentId) {
      candidates = await dbAdapter.getByIndex<any>(STORES.QUESTION_BANK, 'documentId', documentId);
    } else if (conceptId) {
      // Finding A4: Search by primary index first, but also include secondary conceptIds
      const allQuestions = await dbAdapter.getAll<any>(STORES.QUESTION_BANK);
      candidates = allQuestions.filter(
        (q) => q.conceptId === conceptId || (Array.isArray(q.conceptIds) && q.conceptIds.includes(conceptId))
      );
    } else {
      candidates = await dbAdapter.getAll<any>(STORES.QUESTION_BANK);
    }

    // Finding A3: Exclude legacy unextended records (must have cognitiveLevel and semanticFingerprint)
    const validExtended = candidates.filter(
      (q): q is AcademicQuestionExtended =>
        q &&
        typeof q.cognitiveLevel === 'string' &&
        !!q.semanticFingerprint &&
        typeof q.question === 'string'
    );

    if (conceptId) {
      // Finding A4: Deduplicate and match primary conceptId or secondary conceptIds
      const seenIds = new Set<string>();
      return validExtended.filter((q) => {
        if (seenIds.has(q.id)) return false;
        const matches = q.conceptId === conceptId || (Array.isArray(q.conceptIds) && q.conceptIds.includes(conceptId));
        if (matches) {
          seenIds.add(q.id);
          return true;
        }
        return false;
      });
    }

    return validExtended;
  }

  /**
   * Records a question attempt idempotently.
   * Finding A1: Checks if attempt already exists before mutating aggregated question stats.
   */
  public async recordQuestionAttempt(attempt: QuestionAttempt): Promise<void> {
    // Check if this attempt has already been recorded
    const existingAttempt = await dbAdapter.get<QuestionAttempt>(STORES.QUESTION_ATTEMPTS, attempt.id);
    if (existingAttempt) {
      // Already recorded; idempotent no-op to prevent duplicate stat inflation
      return;
    }

    await dbAdapter.put(STORES.QUESTION_ATTEMPTS, attempt);

    // Update aggregated stats on the question definition itself only for NEW attempts
    const question = await dbAdapter.get<AcademicQuestionExtended>(STORES.QUESTION_BANK, attempt.questionId);
    if (question && question.semanticFingerprint) {
      question.attemptCount = (question.attemptCount || 0) + 1;
      if (attempt.isCorrect) {
        question.correctCount = (question.correctCount || 0) + 1;
      } else {
        question.incorrectCount = (question.incorrectCount || 0) + 1;
      }
      question.lastAttemptedAt = attempt.attemptedAt;
      question.updatedAt = new Date().toISOString();
      await dbAdapter.put(STORES.QUESTION_BANK, question);
    }
  }

  public async getQuestionAttempts(questionId?: string, documentId?: string): Promise<QuestionAttempt[]> {
    if (questionId) {
      return dbAdapter.getByIndex<QuestionAttempt>(STORES.QUESTION_ATTEMPTS, 'questionId', questionId);
    }
    if (documentId) {
      return dbAdapter.getByIndex<QuestionAttempt>(STORES.QUESTION_ATTEMPTS, 'documentId', documentId);
    }
    return dbAdapter.getAll<QuestionAttempt>(STORES.QUESTION_ATTEMPTS);
  }

  public async saveQuizSessionInstance(instance: QuizSessionInstance): Promise<void> {
    await dbAdapter.put(STORES.QUIZ_SESSIONS, instance);
  }

  public async getQuizSessionInstance(sessionId: string): Promise<QuizSessionInstance | null> {
    return dbAdapter.get<QuizSessionInstance>(STORES.QUIZ_SESSIONS, sessionId);
  }

  public async saveAssessmentResult(result: AssessmentResultEvidence): Promise<void> {
    await dbAdapter.put(STORES.ASSESSMENT_RESULTS, result);
  }

  public async getAssessmentResults(documentId?: string): Promise<AssessmentResultEvidence[]> {
    if (documentId) {
      return dbAdapter.getByIndex<AssessmentResultEvidence>(STORES.ASSESSMENT_RESULTS, 'documentId', documentId);
    }
    return dbAdapter.getAll<AssessmentResultEvidence>(STORES.ASSESSMENT_RESULTS);
  }
}

export const storageService = new StorageServiceImpl();

// ============================================================================
// SYNCHRONOUS LEGACY API EXPORTS (100% Backward-Compatibility for Phase 1-3)
// ============================================================================

export function initStorage(): Promise<void> {
  return storageService.initialize();
}

export function loadSessions(): StudySession[] {
  if (memorySessionsCache !== null && memorySessionsCache.length > 0) {
    return memorySessionsCache;
  }

  try {
    if (typeof localStorage === 'undefined') {
      memorySessionsCache = INITIAL_RECENT_SESSIONS;
      return memorySessionsCache;
    }
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw === null) {
      memorySessionsCache = INITIAL_RECENT_SESSIONS;
      saveSessions(INITIAL_RECENT_SESSIONS);
      return memorySessionsCache;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      memorySessionsCache = parsed;
      return memorySessionsCache;
    }
    memorySessionsCache = INITIAL_RECENT_SESSIONS;
    return memorySessionsCache;
  } catch (err) {
    console.warn('Error reading from localStorage, using initial sessions:', err);
    memorySessionsCache = INITIAL_RECENT_SESSIONS;
    return memorySessionsCache;
  }
}

export function saveSessions(sessions: StudySession[]): void {
  memorySessionsCache = sessions;

  // Mirror to localStorage
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(sessions));
    }
  } catch (err) {
    console.error('Failed to mirror sessions to localStorage:', err);
  }

  // Asynchronous mirror to IndexedDB
  dbAdapter.putBatch(STORES.STUDY_SESSIONS, sessions).catch((e) => {
    console.warn('[StorageService] IDB background sync error:', e);
  });
}

export function saveSession(newSession: StudySession): StudySession[] {
  const existing = loadSessions();
  const filtered = existing.filter((s) => s.id !== newSession.id);
  const updated = [newSession, ...filtered];
  saveSessions(updated);

  // Background hierarchy extraction & saving
  if (newSession.extractedContent) {
    const chunks = chunkDocumentText(newSession.id, newSession.extractedContent);
    const docHierarchy = buildDocumentHierarchy(
      newSession.id,
      newSession.title,
      newSession.subject,
      newSession.fileName,
      newSession.fileSize,
      chunks,
      newSession.notes
    );
    storageService.saveDocumentHierarchy(docHierarchy, chunks).catch(() => {});
  }

  // Background concept graph saving
  if (newSession.conceptGraph) {
    storageService.saveConceptGraph(newSession.conceptGraph).catch(() => {});
  }

  return updated;
}

export function deleteSession(id: string): StudySession[] {
  const existing = loadSessions();
  const updated = existing.filter((s) => s.id !== id);
  saveSessions(updated);
  dbAdapter.delete(STORES.STUDY_SESSIONS, id).catch(() => {});
  return updated;
}

export function updateSessionQuizResults(
  sessionId: string,
  results: QuizResult
): { updatedSessions: StudySession[]; updatedSession: StudySession | null } {
  const existing = loadSessions();
  let foundSession: StudySession | null = null;

  const updated = existing.map((s) => {
    if (s.id === sessionId) {
      foundSession = { ...s, results };
      return foundSession;
    }
    return s;
  });

  if (foundSession) {
    saveSessions(updated);
  }

  return { updatedSessions: updated, updatedSession: foundSession };
}

export function updateSessionLearningState(
  sessionId: string,
  learningStateUpdate: Partial<StudySession['learningState']>
): { updatedSessions: StudySession[]; updatedSession: StudySession | null } {
  const existing = loadSessions();
  let foundSession: StudySession | null = null;

  const updated = existing.map((s) => {
    if (s.id === sessionId) {
      foundSession = {
        ...s,
        learningState: {
          knownFlashcardIds: s.learningState?.knownFlashcardIds || [],
          reviewFlashcardIds: s.learningState?.reviewFlashcardIds || [],
          completedSections: s.learningState?.completedSections || [],
          ...s.learningState,
          ...learningStateUpdate
        }
      };
      return foundSession;
    }
    return s;
  });

  if (foundSession) {
    saveSessions(updated);
  }

  return { updatedSessions: updated, updatedSession: foundSession };
}

export function getDemoSession(): StudySession {
  return JSON.parse(JSON.stringify(DEMO_LECTURE_SESSION));
}
