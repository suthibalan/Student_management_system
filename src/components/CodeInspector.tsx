import React, { useState } from 'react';
import {
  Code2,
  FileCode,
  Copy,
  Check,
  Download,
  CheckCircle2,
  Layers,
  Sparkles
} from 'lucide-react';
import { PYTHON_PROJECT_FILES, CodeFile } from '../data/pythonCode';

interface CodeInspectorProps {
  onDownloadZip: () => void;
}

export const CodeInspector: React.FC<CodeInspectorProps> = ({ onDownloadZip }) => {
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const currentFile: CodeFile = PYTHON_PROJECT_FILES[selectedFileIndex] || PYTHON_PROJECT_FILES[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([currentFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Download & Stats Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 border border-slate-700/80 rounded-2xl p-6 shadow-md text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Code2 className="h-5 w-5 text-emerald-400" />
            <h3 className="font-bold text-lg">Python Project Source Code Explorer</h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-300">
            8 Production-ready Python files built with OOP, file locking, JSON storage, and robust error handling.
          </p>
        </div>

        <button
          onClick={onDownloadZip}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg hover:shadow-emerald-500/25 transition cursor-pointer shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>Download All Files (.zip)</span>
        </button>
      </div>

      {/* Main Code View Container */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-4 min-h-[600px]">
        {/* Left Sidebar: File List */}
        <div className="md:col-span-1 bg-slate-900/70 border-r border-slate-800 p-3 space-y-1">
          <div className="px-3 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Project Files (8)
          </div>
          {PYTHON_PROJECT_FILES.map((file, idx) => {
            const isSelected = selectedFileIndex === idx;
            return (
              <button
                key={file.name}
                onClick={() => setSelectedFileIndex(idx)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-mono flex items-center justify-between transition cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <FileCode className={`h-4 w-4 shrink-0 ${isSelected ? 'text-emerald-400' : 'text-slate-500'}`} />
                  <span className="truncate">{file.name}</span>
                </div>
                <span className="text-[10px] text-slate-500 uppercase">{file.language}</span>
              </button>
            );
          })}
        </div>

        {/* Right Main Area: Purpose Header & Code Buffer */}
        <div className="md:col-span-3 flex flex-col bg-slate-950">
          {/* File Header Details */}
          <div className="px-6 py-4 bg-slate-900/40 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-mono text-emerald-400 font-bold text-sm">
                {currentFile.path}
              </div>
              <p className="text-slate-400 text-xs mt-0.5">{currentFile.purpose}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition cursor-pointer border border-slate-700"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Code'}</span>
              </button>

              <button
                onClick={handleDownloadSingle}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition cursor-pointer border border-slate-700"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>

          {/* Key Functions Callout */}
          {currentFile.keyFunctions && currentFile.keyFunctions.length > 0 && (
            <div className="px-6 py-3 bg-emerald-950/20 border-b border-emerald-900/30 text-xs">
              <span className="font-bold text-emerald-400 block mb-1">Key Functions & Methods:</span>
              <ul className="list-disc list-inside space-y-0.5 text-slate-300 font-mono text-[11px]">
                {currentFile.keyFunctions.map((fn, idx) => (
                  <li key={idx}>{fn}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Code Viewer */}
          <div className="p-6 overflow-x-auto text-xs font-mono text-slate-300 leading-relaxed max-h-[600px] overflow-y-auto">
            <pre className="whitespace-pre">
              {currentFile.content}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
