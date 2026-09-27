/**
 * Nexora Academic OS - IndexedDB Storage Adapter
 * Zero-dependency, transactional Promise wrapper with in-memory fallback for headless/Node environments.
 */

export const DB_NAME = 'nexora_academic_os';
export const DB_VERSION = 3;

export const STORES = {
  DOCUMENTS: 'documents',
  DOCUMENT_CHUNKS: 'document_chunks',
  QUESTION_BANK: 'question_bank',
  STUDY_SESSIONS: 'study_sessions',
  KNOWLEDGE_CONCEPTS: 'knowledge_concepts',
  CONCEPT_GRAPH_EDGES: 'concept_graph_edges',
  TOPIC_GRAPHS: 'topic_graphs',
  // Phase 4C Assessment Intelligence Stores
  QUESTION_ATTEMPTS: 'question_attempts',
  QUIZ_SESSIONS: 'quiz_sessions',
  ASSESSMENT_RESULTS: 'assessment_results'
} as const;

export type StoreName = (typeof STORES)[keyof typeof STORES];

class IndexedDbAdapter {
  private db: IDBDatabase | null = null;
  private isSupported: boolean = false;
  private memoryFallback: Map<string, Map<string, any>> = new Map();

  constructor() {
    this.isSupported = typeof window !== 'undefined' && !!window.indexedDB;
    // Initialize in-memory fallback maps for all stores
    Object.values(STORES).forEach((store) => {
      this.memoryFallback.set(store, new Map());
    });
  }

  public async init(): Promise<boolean> {
    if (!this.isSupported) {
      return false;
    }

    if (this.db) {
      return true;
    }

    return new Promise((resolve) => {
      try {
        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;

          // 1. Documents Store
          if (!db.objectStoreNames.contains(STORES.DOCUMENTS)) {
            const docStore = db.createObjectStore(STORES.DOCUMENTS, { keyPath: 'id' });
            docStore.createIndex('subject', 'subject', { unique: false });
            docStore.createIndex('createdAt', 'createdAt', { unique: false });
          }

          // 2. Document Chunks Store
          if (!db.objectStoreNames.contains(STORES.DOCUMENT_CHUNKS)) {
            const chunkStore = db.createObjectStore(STORES.DOCUMENT_CHUNKS, { keyPath: 'id' });
            chunkStore.createIndex('documentId', 'documentId', { unique: false });
            chunkStore.createIndex('pageNumber', 'pageNumber', { unique: false });
          }

          // 3. Question Bank Store (Polymorphic Academic Questions & Phase 4C Extended Questions)
          if (!db.objectStoreNames.contains(STORES.QUESTION_BANK)) {
            const qStore = db.createObjectStore(STORES.QUESTION_BANK, { keyPath: 'id' });
            qStore.createIndex('documentId', 'documentId', { unique: false });
            qStore.createIndex('topicId', 'topicId', { unique: false });
            qStore.createIndex('conceptId', 'conceptId', { unique: false });
            qStore.createIndex('cognitiveLevel', 'cognitiveLevel', { unique: false });
            qStore.createIndex('type', 'type', { unique: false });
          } else {
            const qStore = (event.target as IDBOpenDBRequest).transaction?.objectStore(STORES.QUESTION_BANK);
            if (qStore) {
              if (!qStore.indexNames.contains('conceptId')) {
                qStore.createIndex('conceptId', 'conceptId', { unique: false });
              }
              if (!qStore.indexNames.contains('cognitiveLevel')) {
                qStore.createIndex('cognitiveLevel', 'cognitiveLevel', { unique: false });
              }
            }
          }

          // 4. Study Sessions Store (Legacy & Full Session Projections)
          if (!db.objectStoreNames.contains(STORES.STUDY_SESSIONS)) {
            const sessStore = db.createObjectStore(STORES.STUDY_SESSIONS, { keyPath: 'id' });
            sessStore.createIndex('createdAt', 'createdAt', { unique: false });
          }

          // 5. Knowledge Concepts Store (Phase 4B Deep Academic Knowledge Model)
          if (!db.objectStoreNames.contains(STORES.KNOWLEDGE_CONCEPTS)) {
            const conceptStore = db.createObjectStore(STORES.KNOWLEDGE_CONCEPTS, { keyPath: 'id' });
            conceptStore.createIndex('documentId', 'documentId', { unique: false });
            conceptStore.createIndex('topicId', 'topicId', { unique: false });
            conceptStore.createIndex('moduleId', 'moduleId', { unique: false });
            conceptStore.createIndex('academicImportance', 'academicImportance', { unique: false });
          }

          // 6. Concept Graph Edges Store (Topology & Prerequisites)
          if (!db.objectStoreNames.contains(STORES.CONCEPT_GRAPH_EDGES)) {
            const edgeStore = db.createObjectStore(STORES.CONCEPT_GRAPH_EDGES, { keyPath: 'id' });
            edgeStore.createIndex('documentId', 'documentId', { unique: false });
            edgeStore.createIndex('fromConceptId', 'fromConceptId', { unique: false });
            edgeStore.createIndex('toConceptId', 'toConceptId', { unique: false });
          }

          // 7. Topic Graphs Store (Curriculum Roadmaps)
          if (!db.objectStoreNames.contains(STORES.TOPIC_GRAPHS)) {
            const topicGraphStore = db.createObjectStore(STORES.TOPIC_GRAPHS, { keyPath: 'id' });
            topicGraphStore.createIndex('documentId', 'documentId', { unique: false });
          }

          // 8. Phase 4C: Question Attempts Store
          if (!db.objectStoreNames.contains(STORES.QUESTION_ATTEMPTS)) {
            const attemptStore = db.createObjectStore(STORES.QUESTION_ATTEMPTS, { keyPath: 'id' });
            attemptStore.createIndex('questionId', 'questionId', { unique: false });
            attemptStore.createIndex('conceptId', 'conceptId', { unique: false });
            attemptStore.createIndex('documentId', 'documentId', { unique: false });
            attemptStore.createIndex('quizSessionId', 'quizSessionId', { unique: false });
            attemptStore.createIndex('attemptedAt', 'attemptedAt', { unique: false });
          }

          // 9. Phase 4C: Quiz Sessions Store
          if (!db.objectStoreNames.contains(STORES.QUIZ_SESSIONS)) {
            const sessionStore = db.createObjectStore(STORES.QUIZ_SESSIONS, { keyPath: 'id' });
            sessionStore.createIndex('documentId', 'documentId', { unique: false });
            sessionStore.createIndex('startedAt', 'startedAt', { unique: false });
            sessionStore.createIndex('status', 'status', { unique: false });
          }

          // 10. Phase 4C: Assessment Results Evidence Store
          if (!db.objectStoreNames.contains(STORES.ASSESSMENT_RESULTS)) {
            const resStore = db.createObjectStore(STORES.ASSESSMENT_RESULTS, { keyPath: 'id' });
            resStore.createIndex('documentId', 'documentId', { unique: false });
            resStore.createIndex('quizSessionId', 'quizSessionId', { unique: false });
            resStore.createIndex('completedAt', 'completedAt', { unique: false });
          }
        };

        request.onsuccess = () => {
          this.db = request.result;
          resolve(true);
        };

        request.onerror = (e) => {
          console.warn('[IndexedDB] Open failed, using memory fallback:', e);
          this.isSupported = false;
          resolve(false);
        };
      } catch (err) {
        console.warn('[IndexedDB] Init exception, using memory fallback:', err);
        this.isSupported = false;
        resolve(false);
      }
    });
  }

  public async get<T>(storeName: StoreName, key: string): Promise<T | null> {
    if (!this.db || !this.isSupported) {
      return (this.memoryFallback.get(storeName)?.get(key) as T) ?? null;
    }

    return new Promise((resolve, reject) => {
      try {
        const tx = this.db!.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.get(key);

        req.onsuccess = () => resolve((req.result as T) ?? null);
        req.onerror = () => reject(req.error);
      } catch (e) {
        reject(e);
      }
    });
  }

  public async put<T extends { id: string }>(storeName: StoreName, item: T): Promise<void> {
    // Always mirror to in-memory fallback for instant reads & test safety
    this.memoryFallback.get(storeName)?.set(item.id, item);

    if (!this.db || !this.isSupported) {
      return;
    }

    return new Promise((resolve, reject) => {
      try {
        const tx = this.db!.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const req = store.put(item);

        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      } catch (e) {
        reject(e);
      }
    });
  }

  public async putBatch<T extends { id: string }>(storeName: StoreName, items: T[]): Promise<void> {
    items.forEach((item) => this.memoryFallback.get(storeName)?.set(item.id, item));

    if (!this.db || !this.isSupported || items.length === 0) {
      return;
    }

    return new Promise((resolve, reject) => {
      try {
        const tx = this.db!.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);

        items.forEach((item) => store.put(item));

        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      } catch (e) {
        reject(e);
      }
    });
  }

  public async getAll<T>(storeName: StoreName): Promise<T[]> {
    if (!this.db || !this.isSupported) {
      return Array.from(this.memoryFallback.get(storeName)?.values() || []) as T[];
    }

    return new Promise((resolve, reject) => {
      try {
        const tx = this.db!.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.getAll();

        req.onsuccess = () => {
          const results = (req.result as T[]) || [];
          // Update in-memory fallback with fresh results
          results.forEach((item: any) => {
            if (item?.id) this.memoryFallback.get(storeName)?.set(item.id, item);
          });
          resolve(results);
        };
        req.onerror = () => reject(req.error);
      } catch (e) {
        reject(e);
      }
    });
  }

  public async delete(storeName: StoreName, key: string): Promise<void> {
    this.memoryFallback.get(storeName)?.delete(key);

    if (!this.db || !this.isSupported) {
      return;
    }

    return new Promise((resolve, reject) => {
      try {
        const tx = this.db!.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const req = store.delete(key);

        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      } catch (e) {
        reject(e);
      }
    });
  }

  public async getByIndex<T>(
    storeName: StoreName,
    indexName: string,
    value: IDBValidKey
  ): Promise<T[]> {
    if (!this.db || !this.isSupported) {
      const items = Array.from(this.memoryFallback.get(storeName)?.values() || []) as T[];
      return items.filter((item: any) => item[indexName] === value);
    }

    return new Promise((resolve, reject) => {
      try {
        const tx = this.db!.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const index = store.index(indexName);
        const req = index.getAll(value);

        req.onsuccess = () => resolve((req.result as T[]) || []);
        req.onerror = () => reject(req.error);
      } catch (e) {
        reject(e);
      }
    });
  }

  public getIsSupported(): boolean {
    return this.isSupported;
  }
}

export const dbAdapter = new IndexedDbAdapter();
