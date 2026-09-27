import React, { useRef, useState } from 'react';
import { DownloadCloud, UploadCloud, X, Check, AlertCircle, FileJson, Sparkles } from 'lucide-react';
import type { StudySession } from '../types';
import { Button } from './ui/Button';

interface WorkspaceDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: StudySession[];
  currentSession: StudySession | null;
  onImportSessions: (importedSessions: StudySession[]) => void;
}

export const WorkspaceDataModal: React.FC<WorkspaceDataModalProps> = ({
  isOpen,
  onClose,
  sessions,
  currentSession,
  onImportSessions
}) => {
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleExportAll = () => {
    try {
      const dataStr = JSON.stringify(sessions, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nexora_workspace_backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMessage({ type: 'success', text: `Exported ${sessions.length} study session(s) successfully.` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: 'Export failed: ' + err.message });
    }
  };

  const handleExportCurrent = () => {
    if (!currentSession) return;
    try {
      const dataStr = JSON.stringify(currentSession, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const cleanName = currentSession.title.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
      a.download = `nexora_session_${cleanName}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMessage({ type: 'success', text: `Exported "${currentSession.title}" successfully.` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: 'Export failed: ' + err.message });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStatusMessage(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const importedArray: StudySession[] = Array.isArray(parsed) ? parsed : [parsed];
        
        // Basic schema validation
        const validSessions = importedArray.filter(
          (s) => s && typeof s.id === 'string' && typeof s.title === 'string' && s.notes && Array.isArray(s.quiz)
        );

        if (validSessions.length === 0) {
          setStatusMessage({ type: 'error', text: 'No valid Nexora study sessions found in the uploaded file.' });
          return;
        }

        onImportSessions(validSessions);
        setStatusMessage({
          type: 'success',
          text: `Successfully imported ${validSessions.length} session(s)!`
        });
        setTimeout(() => {
          onClose();
        }, 1200);
      } catch (err) {
        setStatusMessage({ type: 'error', text: 'Invalid JSON file. Please upload a valid Nexora session export.' });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-white dark:bg-[#111827] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#182234]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/60">
              <FileJson className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                Workspace Data & Sessions
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Backup, export, or import your study sessions
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Export Options */}
          <div className="space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Export Sessions
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleExportAll}
                leftIcon={<DownloadCloud className="w-3.5 h-3.5 text-indigo-500" />}
              >
                Export All ({sessions.length})
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={!currentSession}
                onClick={handleExportCurrent}
                leftIcon={<DownloadCloud className="w-3.5 h-3.5" />}
                title={currentSession ? `Export ${currentSession.title}` : 'Open a session to export individually'}
              >
                Current Session
              </Button>
            </div>
          </div>

          {/* Import Options */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Import Sessions
            </label>
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => fileInputRef.current?.click()}
              leftIcon={<UploadCloud className="w-4 h-4 text-emerald-500" />}
            >
              Select JSON Backup File
            </Button>
            <p className="text-[11px] text-slate-400 text-center">
              Restores sessions with full revision notes, quiz questions, and weak-topic diagnostics.
            </p>
          </div>

          {/* Status Message */}
          {statusMessage && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#182234]/50 flex justify-end">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
