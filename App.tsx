import React, { useState, useRef, useEffect } from 'react';
import { enhancePrompt } from './services/geminiService';
import { EnhancementMode, EnhancedResult } from './types';
import { 
  SparklesIcon, 
  CopyIcon, 
  CheckIcon, 
  HistoryIcon, 
  TrashIcon, 
  ArrowRightIcon,
  CodeIcon,
  ImageIcon,
  BookIcon 
} from './components/Icons';

// --- Sub-components for cleaner App.tsx ---

const ModeSelector = ({ selected, onSelect }: { selected: EnhancementMode, onSelect: (m: EnhancementMode) => void }) => {
  const modes = [
    { id: EnhancementMode.GENERAL, label: 'General', icon: <SparklesIcon className="w-4 h-4" /> },
    { id: EnhancementMode.CREATIVE, label: 'Creative', icon: <SparklesIcon className="w-4 h-4 text-purple-400" /> }, // Reusing sparkles for creative
    { id: EnhancementMode.CODING, label: 'Coding', icon: <CodeIcon className="w-4 h-4 text-blue-400" /> },
    { id: EnhancementMode.IMAGE, label: 'Image Gen', icon: <ImageIcon className="w-4 h-4 text-pink-400" /> },
    { id: EnhancementMode.ACADEMIC, label: 'Academic', icon: <BookIcon className="w-4 h-4 text-amber-400" /> },
  ];

  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {modes.map((mode) => (
        <button
          key={mode.id}
          onClick={() => onSelect(mode.id)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border ${
            selected === mode.id
              ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/25'
              : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-200'
          }`}
        >
          {mode.icon}
          {mode.label}
        </button>
      ))}
    </div>
  );
};

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy!', err);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="p-2 rounded-md hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors"
      title="Copy to clipboard"
    >
      {copied ? <CheckIcon className="w-4 h-4 text-green-400" /> : <CopyIcon className="w-4 h-4" />}
    </button>
  );
};

export default function App() {
  const [inputPrompt, setInputPrompt] = useState('');
  const [mode, setMode] = useState<EnhancementMode>(EnhancementMode.GENERAL);
  const [loading, setLoading] = useState(false);
  const [currentResult, setCurrentResult] = useState<EnhancedResult | null>(null);
  const [history, setHistory] = useState<EnhancedResult[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load history from local storage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('promptHistory');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to local storage when updated
  useEffect(() => {
    localStorage.setItem('promptHistory', JSON.stringify(history));
  }, [history]);

  const handleEnhance = async () => {
    if (!inputPrompt.trim()) return;

    setLoading(true);
    setError(null);
    setCurrentResult(null);

    try {
      const result = await enhancePrompt(inputPrompt, mode);
      
      const newResult: EnhancedResult = {
        id: crypto.randomUUID(),
        original: inputPrompt,
        enhanced: result.enhanced_prompt,
        explanation: result.explanation,
        suggestions: result.suggestions,
        mode: mode,
        timestamp: Date.now(),
      };

      setCurrentResult(newResult);
      setHistory(prev => [newResult, ...prev]);
    } catch (err) {
      setError("Failed to enhance prompt. Please check your API key and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleEnhance();
    }
  };

  const loadFromHistory = (item: EnhancedResult) => {
    setInputPrompt(item.original);
    setMode(item.mode);
    setCurrentResult(item);
    setShowHistory(false);
  };

  const clearHistory = () => {
    if (confirm("Are you sure you want to clear all history?")) {
      setHistory([]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 selection:bg-indigo-500/30">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-10 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <SparklesIcon className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              PromptRefine
            </h1>
          </div>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className={`p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium ${
              showHistory ? 'bg-indigo-600/20 text-indigo-400' : 'hover:bg-slate-800 text-slate-400'
            }`}
          >
            <HistoryIcon className="w-5 h-5" />
            <span className="hidden sm:inline">History</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 min-h-[calc(100vh-4rem)]">
        
        {/* Left Panel: Input */}
        <div className={`flex-1 flex flex-col transition-all duration-500 ${currentResult ? 'lg:flex-1' : 'lg:max-w-3xl lg:mx-auto lg:w-full'}`}>
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-white mb-2">Input Prompt</h2>
            <p className="text-slate-400 text-sm">
              Write your rough idea below. We'll polish it for you. Supports <span className="text-indigo-400">English</span> & <span className="text-indigo-400">Russian</span>.
            </p>
          </div>

          <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-4 shadow-xl backdrop-blur-sm flex-1 flex flex-col min-h-[400px]">
            <ModeSelector selected={mode} onSelect={setMode} />
            
            <textarea
              ref={textareaRef}
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. I want a picture of a cat in space..."
              className="flex-1 w-full bg-transparent border-none resize-none focus:ring-0 text-lg leading-relaxed placeholder-slate-600 text-slate-100"
              spellCheck={false}
            />

            <div className="flex items-center justify-between pt-4 border-t border-slate-700/50 mt-4">
              <span className="text-xs text-slate-500 hidden sm:inline">
                Press <kbd className="px-1.5 py-0.5 rounded bg-slate-700 border border-slate-600 text-slate-300 font-mono">Ctrl + Enter</kbd> to enhance
              </span>
              <button
                onClick={handleEnhance}
                disabled={loading || !inputPrompt.trim()}
                className={`
                  flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-white transition-all duration-300
                  ${loading || !inputPrompt.trim() 
                    ? 'bg-slate-700 cursor-not-allowed opacity-50' 
                    : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:shadow-lg hover:shadow-indigo-500/25 hover:scale-105 active:scale-95'
                  }
                `}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Enhancing...
                  </>
                ) : (
                  <>
                    Enhance <SparklesIcon className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
          
          {error && (
             <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
               {error}
             </div>
          )}
        </div>

        {/* Right Panel: Output */}
        {currentResult && (
          <div className="flex-1 flex flex-col animate-in slide-in-from-bottom-8 fade-in duration-500">
             <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-white mb-2">Enhanced Result</h2>
                <p className="text-slate-400 text-sm">Optimized for {currentResult.mode} tasks</p>
              </div>
              <div className="flex gap-2">
                 {/* Actions like copy JSON could go here */}
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 overflow-hidden shadow-xl backdrop-blur-sm flex-1 flex flex-col">
              
              {/* Main Enhanced Text */}
              <div className="p-6 border-b border-slate-700/50 bg-indigo-900/10 relative group">
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <CopyButton text={currentResult.enhanced} />
                </div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-3 flex items-center gap-2">
                  <SparklesIcon className="w-3 h-3" /> Enhanced Prompt
                </h3>
                <div className="prose prose-invert prose-lg max-w-none text-slate-100 whitespace-pre-wrap">
                  {currentResult.enhanced}
                </div>
              </div>

              {/* Explanation & Details */}
              <div className="p-6 bg-slate-900/30 flex-1 space-y-6">
                
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Why it's better</h3>
                  <p className="text-slate-300 leading-relaxed text-sm">
                    {currentResult.explanation}
                  </p>
                </div>

                {currentResult.suggestions.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Suggestions</h3>
                    <ul className="space-y-2">
                      {currentResult.suggestions.map((sugg, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                          <ArrowRightIcon className="w-4 h-4 mt-0.5 text-indigo-500 shrink-0" />
                          {sugg}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* History Sidebar / Drawer */}
      {showHistory && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-80 bg-slate-900 border-l border-slate-800 shadow-2xl z-20 transform transition-transform duration-300 flex flex-col">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <HistoryIcon className="w-4 h-4 text-indigo-400" /> History
            </h2>
            <div className="flex items-center gap-1">
               <button 
                onClick={clearHistory}
                className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-900/10 rounded-lg transition-colors"
                title="Clear all"
               >
                 <TrashIcon className="w-4 h-4" />
               </button>
               <button 
                onClick={() => setShowHistory(false)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
               >
                 <ArrowRightIcon className="w-5 h-5 rotate-180" />
               </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {history.length === 0 ? (
              <div className="text-center py-10 text-slate-600">
                <p>No history yet.</p>
                <p className="text-xs mt-2">Enhance a prompt to see it here.</p>
              </div>
            ) : (
              history.map((item) => (
                <div 
                  key={item.id}
                  onClick={() => loadFromHistory(item)}
                  className="group bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-indigo-500/50 p-3 rounded-xl cursor-pointer transition-all duration-200"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded">
                      {item.mode}
                    </span>
                    <span className="text-[10px] text-slate-600">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 line-clamp-2 font-medium mb-1">
                    {item.original}
                  </p>
                  <p className="text-xs text-slate-500 line-clamp-1">
                     → {item.enhanced}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Overlay for mobile sidebar */}
      {showHistory && (
        <div 
          className="fixed inset-0 bg-black/50 z-10 sm:hidden"
          onClick={() => setShowHistory(false)}
        />
      )}
    </div>
  );
}
