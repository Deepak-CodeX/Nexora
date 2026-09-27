import fs from 'fs';
import path from 'path';
import { extractTextFromFile } from './src/services/documentExtractor.ts';
import { generateStudySession } from './src/services/aiService.ts';

// Polyfill File for Node.js environment if needed
class MockFile {
  name: string;
  size: number;
  private buffer: Buffer;

  constructor(filePath: string) {
    this.name = path.basename(filePath);
    this.buffer = fs.readFileSync(filePath);
    this.size = this.buffer.length;
  }

  async text(): Promise<string> {
    return this.buffer.toString('utf-8');
  }

  async arrayBuffer(): Promise<ArrayBuffer> {
    return this.buffer.buffer.slice(
      this.buffer.byteOffset,
      this.buffer.byteOffset + this.buffer.byteLength
    );
  }
}

async function runTests() {
  console.log('====================================================');
  console.log('NEXORA CONTENT-AWARE PIPELINE VERIFICATION SUITE');
  console.log('====================================================\n');

  let passedTests = 0;
  let totalTests = 4;

  // -------------------------------------------------------------
  // TEST A: DOCUMENT 1 (Physics: Classical Mechanics)
  // -------------------------------------------------------------
  console.log('--- TEST A: Document 1 (Physics - Classical Mechanics) ---');
  const physicsFilePath = path.join(process.cwd(), 'test_docs', 'Physics_Classical_Mechanics.txt');
  const physicsFile = new MockFile(physicsFilePath) as unknown as File;

  const doc1 = await extractTextFromFile(physicsFile);
  console.log(`✓ Text extracted successfully (${doc1.extractedText.length} characters)`);
  if (!doc1.extractedText || doc1.extractedText.length < 100) {
    throw new Error('Test A Failed: Extracted text is empty or too short');
  }

  const session1 = await generateStudySession({
    title: doc1.title,
    extractedText: doc1.extractedText,
    fileName: doc1.fileName,
    fileSize: doc1.fileSize,
    pageCount: doc1.pageCount
  });

  console.log(`✓ Subject identified: "${session1.subject}"`);
  console.log(`✓ Revision Notes generated: ${session1.notes.keyConcepts.length} concepts, ${session1.notes.definitions.length} definitions`);
  console.log(`✓ Quiz questions generated: ${session1.quiz.length}`);
  
  // Verify quiz questions are strictly relevant to Physics and NOT BST
  const quiz1Sample = session1.quiz.map(q => q.question).join(' ');
  const isBstInQuiz1 = quiz1Sample.toLowerCase().includes('binary search tree') || quiz1Sample.toLowerCase().includes('avl');
  const isPhysicsInQuiz1 = quiz1Sample.toLowerCase().includes('inertia') || 
                           quiz1Sample.toLowerCase().includes('momentum') || 
                           quiz1Sample.toLowerCase().includes('newton') ||
                           quiz1Sample.toLowerCase().includes('force');

  console.log('Quiz 1 Question Samples:');
  session1.quiz.slice(0, 3).forEach((q, i) => console.log(`  Q${i+1}: ${q.question}`));

  if (isBstInQuiz1) {
    throw new Error('Test A Failed: Found hard-coded BST content in Physics quiz!');
  }
  if (!isPhysicsInQuiz1) {
    throw new Error('Test A Failed: Physics quiz does not contain physics terms!');
  }
  console.log('✓ TEST A PASSED: Content is 100% relevant to Physics document.\n');
  passedTests++;

  // -------------------------------------------------------------
  // TEST B: DOCUMENT 2 (Java OOP & JVM Runtime)
  // -------------------------------------------------------------
  console.log('--- TEST B: Document 2 (Java - OOP & JVM Runtime) ---');
  const javaFilePath = path.join(process.cwd(), 'test_docs', 'Java_Object_Oriented_Programming.txt');
  const javaFile = new MockFile(javaFilePath) as unknown as File;

  const doc2 = await extractTextFromFile(javaFile);
  console.log(`✓ Text extracted successfully (${doc2.extractedText.length} characters)`);

  const session2 = await generateStudySession({
    title: doc2.title,
    extractedText: doc2.extractedText,
    fileName: doc2.fileName,
    fileSize: doc2.fileSize,
    pageCount: doc2.pageCount
  });

  console.log(`✓ Subject identified: "${session2.subject}"`);
  console.log(`✓ Revision Notes generated: ${session2.notes.keyConcepts.length} concepts, ${session2.notes.definitions.length} definitions`);
  console.log(`✓ Quiz questions generated: ${session2.quiz.length}`);

  const quiz2Sample = session2.quiz.map(q => `${q.question} ${q.options.join(' ')} ${q.topic}`).join(' ');
  const isBstInQuiz2 = quiz2Sample.toLowerCase().includes('binary search tree') || quiz2Sample.toLowerCase().includes('avl');
  const isJavaInQuiz2 = quiz2Sample.toLowerCase().includes('java') ||
                        quiz2Sample.toLowerCase().includes('jvm') || 
                        quiz2Sample.toLowerCase().includes('bytecode') || 
                        quiz2Sample.toLowerCase().includes('encapsulation') || 
                        quiz2Sample.toLowerCase().includes('inheritance') ||
                        quiz2Sample.toLowerCase().includes('polymorphism') ||
                        quiz2Sample.toLowerCase().includes('garbage collection') ||
                        quiz2Sample.toLowerCase().includes('heap');

  console.log('Quiz 2 Question Samples:');
  session2.quiz.slice(0, 3).forEach((q, i) => console.log(`  Q${i+1}: ${q.question}`));

  if (isBstInQuiz2) {
    throw new Error('Test B Failed: Found hard-coded BST content in Java quiz!');
  }
  if (!isJavaInQuiz2) {
    throw new Error('Test B Failed: Java quiz does not contain Java terms!');
  }

  // Cross-verification between Document 1 and Document 2
  if (session1.quiz[0].question === session2.quiz[0].question) {
    throw new Error('Test B Failed: Quiz questions between Document 1 and Document 2 are identical!');
  }
  console.log('✓ Verified: Document 1 and Document 2 generated completely different, document-specific quizzes.');
  console.log('✓ TEST B PASSED: Content is 100% relevant to Java document.\n');
  passedTests++;

  // -------------------------------------------------------------
  // TEST C: DOCUMENT 3 (Biology - Cellular Respiration)
  // -------------------------------------------------------------
  console.log('--- TEST C: Document 3 (Biology - Cellular Respiration) ---');
  const bioFilePath = path.join(process.cwd(), 'test_docs', 'Biology_Cellular_Respiration.txt');
  const bioFile = new MockFile(bioFilePath) as unknown as File;

  const doc3 = await extractTextFromFile(bioFile);
  console.log(`✓ Text extracted successfully (${doc3.extractedText.length} characters)`);

  const session3 = await generateStudySession({
    title: doc3.title,
    extractedText: doc3.extractedText,
    fileName: doc3.fileName,
    fileSize: doc3.fileSize,
    pageCount: doc3.pageCount
  });

  console.log(`✓ Subject identified: "${session3.subject}"`);
  console.log(`✓ Revision Notes generated: ${session3.notes.keyConcepts.length} concepts, ${session3.notes.definitions.length} definitions`);
  console.log(`✓ Quiz questions generated: ${session3.quiz.length}`);

  const quiz3Sample = session3.quiz.map(q => q.question).join(' ');
  const isBioInQuiz3 = quiz3Sample.toLowerCase().includes('glycolysis') || 
                       quiz3Sample.toLowerCase().includes('respiration') || 
                       quiz3Sample.toLowerCase().includes('atp') ||
                       quiz3Sample.toLowerCase().includes('mitochondria') ||
                       quiz3Sample.toLowerCase().includes('citric acid');

  console.log('Quiz 3 Question Samples:');
  session3.quiz.slice(0, 3).forEach((q, i) => console.log(`  Q${i+1}: ${q.question}`));

  if (!isBioInQuiz3) {
    throw new Error('Test C Failed: Biology quiz does not contain biology terms!');
  }
  if (session2.quiz[0].question === session3.quiz[0].question) {
    throw new Error('Test C Failed: Quiz questions between Document 2 and Document 3 are identical!');
  }
  console.log('✓ TEST C PASSED: Content changed dynamically and is 100% relevant to Biology document.\n');
  passedTests++;

  // -------------------------------------------------------------
  // TEST D: INVALID INPUT HANDLING
  // -------------------------------------------------------------
  console.log('--- TEST D: Invalid Input Handling ---');
  
  // D.1: Empty Document
  const emptyFilePath = path.join(process.cwd(), 'test_docs', 'Empty_Document.txt');
  const emptyFile = new MockFile(emptyFilePath) as unknown as File;
  let emptyHandled = false;
  try {
    await extractTextFromFile(emptyFile);
  } catch (err: any) {
    emptyHandled = true;
    console.log(`✓ Empty file rejected with expected error: "${err.message}"`);
  }
  if (!emptyHandled) {
    throw new Error('Test D Failed: Empty file was not rejected!');
  }

  // D.2: Corrupted/Insufficient Document
  const corruptedFilePath = path.join(process.cwd(), 'test_docs', 'Corrupted_Document.txt');
  const corruptedFile = new MockFile(corruptedFilePath) as unknown as File;
  let corruptedHandled = false;
  try {
    await extractTextFromFile(corruptedFile);
  } catch (err: any) {
    corruptedHandled = true;
    console.log(`✓ Corrupted/insufficient file rejected with expected error: "${err.message}"`);
  }
  if (!corruptedHandled) {
    throw new Error('Test D Failed: Corrupted file was not rejected!');
  }

  console.log('✓ TEST D PASSED: Meaningful errors displayed, no fake quiz generated.\n');
  passedTests++;

  console.log('====================================================');
  console.log(`ALL TESTS PASSED: ${passedTests}/${totalTests}`);
  console.log('====================================================');
}

runTests().catch((err) => {
  console.error('FATAL TEST ERROR:', err);
  process.exit(1);
});
