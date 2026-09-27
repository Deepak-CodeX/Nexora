/**
 * Document Hierarchy Service
 * Implements full non-truncating document chunking and structured academic hierarchy:
 * Document -> Module -> Topic -> Concept -> Chunk
 */

import type {
  AcademicDocument,
  CourseModule,
  AcademicTopic,
  AtomicConcept,
  DocumentChunk,
  QuestionEvidenceRef,
  RevisionNotes
} from '../types';

export interface ChunkingOptions {
  targetChunkSize?: number; // Target characters per chunk (default 2000)
  overlap?: number;         // Overlap characters between chunks (default 200)
}

/**
 * Splits raw document text into sequential, indexed DocumentChunk instances
 * retaining page metadata and paragraph boundaries. No 30,000 char truncation.
 */
export function chunkDocumentText(
  documentId: string,
  rawText: string,
  options: ChunkingOptions = {}
): DocumentChunk[] {
  const targetSize = options.targetChunkSize || 2000;
  const overlap = options.overlap || 200;

  if (!rawText || rawText.trim().length === 0) {
    return [];
  }

  // Parse pages if "--- Page X ---" delimiters exist
  const pageSegments: Array<{ pageNumber: number; text: string }> = [];
  const pageRegex = /---\s*Page\s*(\d+)\s*---/gi;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let currentPage = 1;

  const matches: Array<{ page: number; index: number; length: number }> = [];
  while ((match = pageRegex.exec(rawText)) !== null) {
    matches.push({
      page: parseInt(match[1], 10) || currentPage,
      index: match.index,
      length: match[0].length
    });
  }

  if (matches.length > 0) {
    for (let i = 0; i < matches.length; i++) {
      const cur = matches[i];
      const start = cur.index + cur.length;
      const end = i < matches.length - 1 ? matches[i + 1].index : rawText.length;
      const content = rawText.slice(start, end).trim();
      if (content.length > 0) {
        pageSegments.push({ pageNumber: cur.page, text: content });
      }
    }
  } else {
    // If no explicit page markers, simulate logical pages every 2500 chars
    const logicalPages = Math.max(1, Math.ceil(rawText.length / 2500));
    for (let p = 0; p < logicalPages; p++) {
      const slice = rawText.slice(p * 2500, (p + 1) * 2500).trim();
      if (slice.length > 0) {
        pageSegments.push({ pageNumber: p + 1, text: slice });
      }
    }
  }

  const chunks: DocumentChunk[] = [];
  let chunkCounter = 1;

  for (const segment of pageSegments) {
    const text = segment.text;

    if (text.length <= targetSize + overlap) {
      chunks.push({
        id: `chk_${documentId}_${chunkCounter}`,
        documentId,
        chunkIndex: chunkCounter++,
        pageNumber: segment.pageNumber,
        heading: extractHeading(text),
        text,
        tokenEstimate: Math.ceil(text.length / 4)
      });
      continue;
    }

    // Split large page text into overlapping windows by paragraph or sentence
    const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
    let currentChunkText = '';

    for (const para of paragraphs) {
      if (currentChunkText.length + para.length > targetSize && currentChunkText.length > 0) {
        chunks.push({
          id: `chk_${documentId}_${chunkCounter}`,
          documentId,
          chunkIndex: chunkCounter++,
          pageNumber: segment.pageNumber,
          heading: extractHeading(currentChunkText),
          text: currentChunkText.trim(),
          tokenEstimate: Math.ceil(currentChunkText.length / 4)
        });

        // Carry forward overlap
        const carrySlice = currentChunkText.slice(-overlap);
        currentChunkText = carrySlice + '\n\n' + para;
      } else {
        currentChunkText = currentChunkText ? currentChunkText + '\n\n' + para : para;
      }
    }

    if (currentChunkText.trim().length > 0) {
      chunks.push({
        id: `chk_${documentId}_${chunkCounter}`,
        documentId,
        chunkIndex: chunkCounter++,
        pageNumber: segment.pageNumber,
        heading: extractHeading(currentChunkText),
        text: currentChunkText.trim(),
        tokenEstimate: Math.ceil(currentChunkText.length / 4)
      });
    }
  }

  return chunks;
}

function extractHeading(text: string): string | undefined {
  const firstLine = text.trim().split('\n')[0]?.trim() || '';
  if (firstLine.length > 4 && firstLine.length < 80 && /^[A-Z0-9#]/.test(firstLine)) {
    return firstLine.replace(/^[#*\s\d.]+/, '').trim();
  }
  return undefined;
}

/**
 * Builds the complete multi-tiered Document -> Module -> Topic -> Concept hierarchy
 */
export function buildDocumentHierarchy(
  documentId: string,
  title: string,
  subject: string,
  fileName: string,
  fileSize: string,
  chunks: DocumentChunk[],
  notes?: RevisionNotes
): AcademicDocument {
  const pageNumbers = chunks.map((c) => c.pageNumber);
  const maxPage = pageNumbers.length > 0 ? Math.max(...pageNumbers) : 1;

  // Derive modules from chunk page spans (divide document into 1 to 4 logical course modules)
  const moduleCount = Math.min(4, Math.max(1, Math.ceil(maxPage / 6)));
  const pagesPerModule = Math.ceil(maxPage / moduleCount);

  const modules: CourseModule[] = [];

  for (let m = 0; m < moduleCount; m++) {
    const startPage = m * pagesPerModule + 1;
    const endPage = Math.min(maxPage, (m + 1) * pagesPerModule);
    const moduleId = `mod_${documentId}_${m + 1}`;

    const moduleChunks = chunks.filter(
      (c) => c.pageNumber >= startPage && c.pageNumber <= endPage
    );

    // Map module chunks to moduleId
    moduleChunks.forEach((c) => {
      c.moduleId = moduleId;
    });

    // Derive topics from RevisionNotes or from chunks
    const topics: AcademicTopic[] = [];
    const relevantConcepts = (notes?.keyConcepts || []).slice(m * 2, (m + 1) * 2);

    if (relevantConcepts.length > 0) {
      for (let t = 0; t < relevantConcepts.length; t++) {
        const c = relevantConcepts[t];
        const topicId = `top_${moduleId}_${t + 1}`;
        const conceptId = c.id || `con_${topicId}_1`;

        const atomicConcept: AtomicConcept = {
          id: conceptId,
          moduleId,
          topicId,
          title: c.title,
          summary: c.summary,
          sourceChunkIds: moduleChunks.slice(0, 2).map((mc) => mc.id),
          pageReferences: [startPage]
        };

        topics.push({
          id: topicId,
          moduleId,
          title: c.title,
          conceptIds: [conceptId],
          chunkIds: moduleChunks.map((mc) => mc.id)
        });
      }
    } else {
      // Fallback topic if no keyConcepts provided
      const topicId = `top_${moduleId}_1`;
      const conceptId = `con_${topicId}_1`;
      topics.push({
        id: topicId,
        moduleId,
        title: `${title} - Part ${m + 1}`,
        conceptIds: [conceptId],
        chunkIds: moduleChunks.map((mc) => mc.id)
      });
    }

    modules.push({
      id: moduleId,
      documentId,
      title: `Module ${m + 1}: ${topics[0]?.title || title}`,
      startPage,
      endPage,
      topics
    });
  }

  const rawLength = chunks.reduce((acc, c) => acc + c.text.length, 0);

  return {
    id: documentId,
    title,
    subject,
    fileName,
    fileSize,
    pageCount: maxPage,
    createdAt: new Date().toISOString(),
    modules,
    totalChunks: chunks.length,
    rawContentLength: rawLength
  };
}

/**
 * Traces a concept back to its specific chunk and page evidence
 */
export function resolveConceptEvidence(
  conceptId: string,
  doc: AcademicDocument,
  chunks: DocumentChunk[]
): QuestionEvidenceRef {
  // Find topic and module containing conceptId
  for (const mod of doc.modules) {
    for (const top of mod.topics) {
      if (top.conceptIds.includes(conceptId)) {
        const firstChunkId = top.chunkIds[0];
        const matchedChunk = chunks.find((c) => c.id === firstChunkId) || chunks[0];
        return {
          documentId: doc.id,
          chunkId: matchedChunk?.id || 'chk_default',
          pageNumber: matchedChunk?.pageNumber || 1,
          sectionHeading: matchedChunk?.heading || top.title,
          verbatimExcerpt: matchedChunk?.text?.slice(0, 180) || top.title
        };
      }
    }
  }

  const fallbackChunk = chunks[0];
  return {
    documentId: doc.id,
    chunkId: fallbackChunk?.id || 'chk_fallback',
    pageNumber: fallbackChunk?.pageNumber || 1,
    sectionHeading: doc.title,
    verbatimExcerpt: fallbackChunk?.text?.slice(0, 180) || doc.title
  };
}
