import React, { useState, useEffect } from 'react';
import type { AppView, StudySession, WorkspaceTab, QuizResult } from './types';
import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { UploadView } from './components/UploadView';
import { ProcessingView } from './components/ProcessingView';
import { StudySessionView } from './components/StudySessionView';
import { ApiKeyModal } from './components/ApiKeyModal';
import { WorkspaceDataModal } from './components/WorkspaceDataModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  initStorage,
  loadSessions,
  saveSession,
  deleteSession,
  updateSessionQuizResults,
  updateSessionLearningState,
  getDemoSession
} from './services/storageService';
import { extractTextFromFile } from './services/documentExtractor';
import { generateStudySession } from './services/aiService';

export function App() {
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [currentSession, setCurrentSession] = useState<StudySession | null>(null);
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<WorkspaceTab>('notes');

  // Processing state
  const [processingProgress, setProcessingProgress] = useState<number>(0);
  const [processingStep, setProcessingStep] = useState<string>('Initializing analysis...');
  const [processingFileName, setProcessingFileName] = useState<string>('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [lastUploadedFile, setLastUploadedFile] = useState<File | null>(null);

  // Modals & Navigation Drawers
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);
  const [isWorkspaceDataModalOpen, setIsWorkspaceDataModalOpen] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Load persisted sessions on mount and initialize IndexedDB
  useEffect(() => {
    const loaded = loadSessions();
    setSessions(loaded);
    initStorage()
      .then(() => {
        setSessions(loadSessions());
      })
      .catch((err) => {
        console.warn('[Nexora App] Storage initialization notice:', err);
      });
  }, []);

  const handleNavigateDashboard = () => {
    setCurrentView('dashboard');
    setCurrentSession(null);
    setUploadError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateUpload = () => {
    setCurrentSession(null);
    setUploadError(null);
    setLastUploadedFile(null);
    setCurrentView('upload');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSession = (session: StudySession, tab: WorkspaceTab = 'notes') => {
    setCurrentSession(session);
    setActiveWorkspaceTab(session.results ? 'results' : tab);
    setCurrentView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = deleteSession(id);
    setSessions(updated);
    if (currentSession?.id === id) {
      setCurrentSession(null);
      setCurrentView('dashboard');
    }
  };

  const handleNavigateWorkspaceTab = (tab: WorkspaceTab) => {
    if (currentSession) {
      setActiveWorkspaceTab(tab);
      setCurrentView('workspace');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sessions.length > 0) {
      // If no session is active but sessions exist, open the most recent one
      handleOpenSession(sessions[0], tab);
    } else {
      // Otherwise prompt with upload
      handleNavigateUpload();
    }
  };

  const handleStartDemo = async () => {
    setProcessingFileName('Lecture_07_BST_and_AVL_Trees.pdf');
    setCurrentView('processing');
    setProcessingProgress(15);
    setProcessingStep('Reading lecture material and parsing sections...');

    await new Promise((r) => setTimeout(r, 450));
    setProcessingProgress(45);
    setProcessingStep('Extracting key concepts, formulas & definitions...');

    await new Promise((r) => setTimeout(r, 550));
    setProcessingProgress(75);
    setProcessingStep('Structuring exam-oriented revision notes...');

    await new Promise((r) => setTimeout(r, 450));
    setProcessingProgress(90);
    setProcessingStep('Formulating grounded practice quiz & topic mapping...');

    await new Promise((r) => setTimeout(r, 400));
    setProcessingProgress(100);
    setProcessingStep('Study session ready!');

    await new Promise((r) => setTimeout(r, 300));

    const demoSession = getDemoSession();
    const updated = saveSession(demoSession);
    setSessions(updated);
    setCurrentSession(demoSession);
    setActiveWorkspaceTab('notes');
    setCurrentView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProcessFile = async (file: File, forceOffline: boolean = false) => {
    setLastUploadedFile(file);
    setCurrentSession(null);
    setUploadError(null);
    setActiveWorkspaceTab('notes');

    setProcessingFileName(file.name);
    setCurrentView('processing');
    setProcessingProgress(10);
    setProcessingStep('Validating file & reading lecture contents...');

    try {
      // Step 1: Local extraction (Independent of Gemini)
      const extractedDoc = await extractTextFromFile(file);

      // Step 2: AI or Dynamic generation
      const generated = await generateStudySession({
        title: extractedDoc.title,
        extractedText: extractedDoc.extractedText,
        fileName: extractedDoc.fileName,
        fileSize: extractedDoc.fileSize,
        pageCount: extractedDoc.pageCount,
        forceOffline,
        onProgress: (step, progress) => {
          setProcessingStep(step);
          setProcessingProgress(progress);
        }
      });

      const updated = saveSession(generated);
      setSessions(updated);
      setCurrentSession(generated);
      setActiveWorkspaceTab('notes');
      setCurrentView('workspace');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error('[Nexora App] Processing failed:', err);
      const message = err?.message || 'An error occurred while processing the document.';
      setUploadError(message);
      setCurrentView('upload');
    }
  };

  const handleUpdateQuizResults = (results: QuizResult) => {
    if (!currentSession) return;
    const { updatedSessions, updatedSession } = updateSessionQuizResults(
      currentSession.id,
      results
    );
    setSessions(updatedSessions);
    if (updatedSession) {
      setCurrentSession(updatedSession);
    }
  };

  const handleUpdateLearningState = (learningStateUpdate: Partial<StudySession['learningState']>) => {
    if (!currentSession) return;
    const { updatedSessions, updatedSession } = updateSessionLearningState(
      currentSession.id,
      learningStateUpdate
    );
    setSessions(updatedSessions);
    if (updatedSession) {
      setCurrentSession(updatedSession);
    }
  };

  const handleImportSessions = (importedSessions: StudySession[]) => {
    importedSessions.forEach((s) => saveSession(s));
    const refreshed = loadSessions();
    setSessions(refreshed);
    if (importedSessions.length > 0) {
      setCurrentSession(importedSessions[0]);
      setActiveWorkspaceTab('notes');
      setCurrentView('workspace');
    }
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 font-sans flex flex-col transition-colors duration-200">
        {/* Global Header */}
        <Header
          currentView={currentView}
          currentSession={currentSession}
          onNavigateDashboard={handleNavigateDashboard}
          onStartDemo={handleStartDemo}
          onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
          onOpenWorkspaceDataModal={() => setIsWorkspaceDataModalOpen(true)}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        />

        {/* Responsive Workspace Layout */}
        <div className="flex-1 flex min-w-0 relative">
          {/* Universal Study Workspace Sidebar */}
          <Sidebar
            currentView={currentView}
            currentSession={currentSession}
            activeWorkspaceTab={activeWorkspaceTab}
            sessionsCount={sessions.length}
            processingFileName={processingFileName}
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            onNavigateDashboard={handleNavigateDashboard}
            onNavigateUpload={handleNavigateUpload}
            onNavigateWorkspaceTab={handleNavigateWorkspaceTab}
            onStartDemo={handleStartDemo}
          />

          {/* Main Content Area (Offset by sidebar width on lg+ screens) */}
          <main className="flex-1 lg:pl-64 min-w-0 transition-all duration-200 overflow-x-hidden flex flex-col">
            <ErrorBoundary onReset={handleNavigateDashboard}>
              {currentView === 'dashboard' && (
                <DashboardView
                  sessions={sessions}
                  onNewSession={handleNavigateUpload}
                  onOpenSession={handleOpenSession}
                  onDeleteSession={handleDeleteSession}
                  onStartDemo={handleStartDemo}
                />
              )}

              {currentView === 'upload' && (
                <UploadView
                  onProcessFile={(file) => handleProcessFile(file, false)}
                  onProcessOffline={(file) => handleProcessFile(file, true)}
                  initialFile={lastUploadedFile}
                  onStartDemo={handleStartDemo}
                  initialError={uploadError}
                  onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
                />
              )}

              {currentView === 'processing' && (
                <ProcessingView
                  currentStepMessage={processingStep}
                  progressPercent={processingProgress}
                  fileName={processingFileName}
                />
              )}

              {currentView === 'workspace' && currentSession && (
                <StudySessionView
                  key={currentSession.id}
                  session={currentSession}
                  initialTab={activeWorkspaceTab}
                  currentTab={activeWorkspaceTab}
                  onTabChange={(tab) => setActiveWorkspaceTab(tab)}
                  onUpdateQuizResults={handleUpdateQuizResults}
                  onUpdateLearningState={handleUpdateLearningState}
                />
              )}
            </ErrorBoundary>
          </main>
        </div>

        {/* Optional Google Gemini Configuration Modal */}
        <ApiKeyModal
          isOpen={isApiKeyModalOpen}
          onClose={() => setIsApiKeyModalOpen(false)}
        />

        {/* Workspace Data Modal (Export / Import Sessions) */}
        <WorkspaceDataModal
          isOpen={isWorkspaceDataModalOpen}
          onClose={() => setIsWorkspaceDataModalOpen(false)}
          sessions={sessions}
          currentSession={currentSession}
          onImportSessions={handleImportSessions}
        />
      </div>
    </ThemeProvider>
  );
}

export default App;
