/**
 * Nexora Academic OS - Semantic Duplicate Detection Service
 * Multi-tier duplicate detection:
 * Tier 1: Canonical Keyword / Stem Hashing (exact stem & symbol equivalence)
 * Tier 2: Token Shingling & Jaccard Similarity (near-duplicate detection)
 * Tier 3: Conceptual & Option Overlap (equivalent answer patterns)
 */

import type { SemanticFingerprint, AcademicQuestionExtended } from '../types/assessment';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'by', 'for', 'with', 'about', 'against', 'between',
  'into', 'through', 'during', 'before', 'after', 'above', 'below', 'to',
  'from', 'up', 'down', 'of', 'off', 'over', 'under', 'again', 'further',
  'then', 'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all',
  'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
  'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very',
  'can', 'will', 'just', 'should', 'now', 'which', 'what', 'following',
  'statement', 'statements', 'select', 'correct', 'true', 'false', 'defined',
  'define', 'defines', 'given', 'consider', 'respect', 'terms', 'regarding'
]);

/**
 * Normalizes text: lowercases, preserves mathematical notation/symbols (e.g. <=, >=, ^, v),
 * removes punctuation, filters stopwords, and extracts significant tokens.
 */
export function normalizeQuestionStem(text: string): { normalizedText: string; tokens: string[] } {
  if (!text) return { normalizedText: '', tokens: [] };

  // Finding D1: Anchor symbol and token substitutions to whole words or specific non-alphanumeric symbols
  // so that substrings inside words like "clear", "least", "algebra", "integer", "prev", "several" are preserved intact.
  const preserved = text
    .toLowerCase()
    .replace(/<=/g, ' lte ')
    .replace(/>=/g, ' gte ')
    .replace(/\ble\b/g, ' lte ')
    .replace(/\bge\b/g, ' gte ')
    .replace(/\\wedge\b/g, ' meet ')
    .replace(/\^/g, ' meet ')
    .replace(/\\vee\b/g, ' join ')
    .replace(/\bv\b/g, ' join ')
    .replace(/\blub\b|\bsupremum\b/g, ' lub ')
    .replace(/\bglb\b|\binfimum\b/g, ' glb ')
    .replace(/\bhasse\b/g, ' hasse ')
    .replace(/\bposet\b/g, ' poset ')
    .replace(/\blattices?\b/g, ' lattice ')
    .replace(/[^a-z0-9\s]/g, ' ');

  const rawTokens = preserved.split(/\s+/).filter(Boolean);
  const filteredTokens = rawTokens.filter((tok) => tok.length > 1 && !STOP_WORDS.has(tok));

  return {
    normalizedText: filteredTokens.join(' '),
    tokens: filteredTokens
  };
}

/**
 * Creates 2-gram and 3-gram shingles for near-duplicate Jaccard similarity.
 */
export function createTokenNgrams(tokens: string[], n: number = 2): string[] {
  if (tokens.length < n) return tokens.length > 0 ? [tokens.join('_')] : [];
  const ngrams: string[] = [];
  for (let i = 0; i <= tokens.length - n; i++) {
    ngrams.push(tokens.slice(i, i + n).join('_'));
  }
  return ngrams;
}

/**
 * Simple, fast 32-bit FNV-1a hash function for canonical strings.
 */
export function hashString(str: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16);
}

/**
 * Computes Jaccard Similarity between two sets of string tokens/ngrams.
 * J(A, B) = |A ∩ B| / |A ∪ B|
 */
export function computeJaccardSimilarity(setA: string[], setB: string[]): number {
  if (setA.length === 0 && setB.length === 0) return 1.0;
  if (setA.length === 0 || setB.length === 0) return 0.0;

  const a = new Set(setA);
  const b = new Set(setB);

  let intersectionCount = 0;
  for (const item of a) {
    if (b.has(item)) {
      intersectionCount++;
    }
  }

  const unionCount = a.size + b.size - intersectionCount;
  return unionCount === 0 ? 0 : intersectionCount / unionCount;
}

/**
 * Builds a deterministic SemanticFingerprint for an AcademicQuestion.
 */
export function generateSemanticFingerprint(
  questionStem: string,
  conceptId: string,
  correctAnswer: string | number | number[],
  options?: string[]
): SemanticFingerprint {
  const { normalizedText, tokens } = normalizeQuestionStem(questionStem);
  
  // Sort tokens to detect re-ordered paraphrases
  const sortedTokens = [...tokens].sort();
  const canonicalStemHash = hashString(sortedTokens.join('_'));

  // Shingles of length 2 and 3
  const bigrams = createTokenNgrams(tokens, 2);
  const trigrams = createTokenNgrams(tokens, 3);
  const allNgrams = Array.from(new Set([...tokens, ...bigrams, ...trigrams]));

  // Canonicalize answer string
  let answerStr = '';
  if (typeof correctAnswer === 'number' && options && options[correctAnswer] !== undefined) {
    answerStr = options[correctAnswer];
  } else {
    answerStr = String(correctAnswer);
  }
  const answerNormalized = normalizeQuestionStem(answerStr).normalizedText;
  const answerFingerprint = hashString(answerNormalized);

  return {
    canonicalStemHash,
    conceptId,
    tokenNgrams: allNgrams,
    answerFingerprint
  };
}

export interface DuplicateDetectionResult {
  isDuplicate: boolean;
  reason?: 'EXACT_HASH' | 'NEAR_DUPLICATE_JACCARD' | 'SAME_CONCEPT_IDENTICAL_ANSWER' | 'SUPERFICIAL_REPHRASE';
  similarityScore: number;
  matchedQuestionId?: string;
}

/**
 * Validates a candidate question against a collection of existing questions in the bank.
 * Rejects exact duplicates, near duplicates, and superficial paraphrases testing the exact same problem.
 */
export function checkDuplicateQuestion(
  candidate: {
    question: string;
    conceptId: string;
    correctAnswer: string | number | number[];
    options?: string[];
    fingerprint?: SemanticFingerprint;
  },
  existingQuestions: AcademicQuestionExtended[],
  similarityThreshold: number = 0.65
): DuplicateDetectionResult {
  const candidateFp =
    candidate.fingerprint ||
    generateSemanticFingerprint(
      candidate.question,
      candidate.conceptId,
      candidate.correctAnswer,
      candidate.options
    );

  // Filter existing pool to same concept or related questions for efficiency
  const candidatesToCheck = existingQuestions.filter(
    (q) => !candidate.conceptId || q.conceptId === candidate.conceptId || q.conceptIds.includes(candidate.conceptId)
  );

  const pool = candidatesToCheck.length > 0 ? candidatesToCheck : existingQuestions;

  for (const existing of pool) {
    const existingFp = existing.semanticFingerprint;
    if (!existingFp) continue;

    // 1. Exact Canonical Hash Match (Tier 1)
    if (
      existingFp.canonicalStemHash === candidateFp.canonicalStemHash &&
      existingFp.conceptId === candidateFp.conceptId
    ) {
      return {
        isDuplicate: true,
        reason: 'EXACT_HASH',
        similarityScore: 1.0,
        matchedQuestionId: existing.id
      };
    }

    // 2. Jaccard N-gram Overlap (Tier 2 - Near Duplicates)
    const similarity = computeJaccardSimilarity(candidateFp.tokenNgrams, existingFp.tokenNgrams);

    if (similarity >= similarityThreshold) {
      // If stem is highly similar and the answer target is the same, reject as near duplicate
      if (existingFp.answerFingerprint === candidateFp.answerFingerprint) {
        return {
          isDuplicate: true,
          reason: 'NEAR_DUPLICATE_JACCARD',
          similarityScore: similarity,
          matchedQuestionId: existing.id
        };
      }

      // Even if answers differ in wording, if similarity is exceptionally high (> 0.82), it's a rephrase
      if (similarity >= 0.82) {
        return {
          isDuplicate: true,
          reason: 'SUPERFICIAL_REPHRASE',
          similarityScore: similarity,
          matchedQuestionId: existing.id
        };
      }
    }

    // 3. Same Concept Identical Problem & Options Check (Tier 3)
    if (
      existing.conceptId === candidate.conceptId &&
      existingFp.answerFingerprint === candidateFp.answerFingerprint &&
      similarity >= 0.55
    ) {
      return {
        isDuplicate: true,
        reason: 'SAME_CONCEPT_IDENTICAL_ANSWER',
        similarityScore: similarity,
        matchedQuestionId: existing.id
      };
    }
  }

  return {
    isDuplicate: false,
    similarityScore: 0
  };
}
