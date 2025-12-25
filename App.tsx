import React, { useState, useEffect } from 'react';
import { generateConsultingArticle } from './services/geminiService';
import { ArticleState, HistoryItem } from './types';
import { InputSection } from './components/InputSection';
import { ArticleView } from './components/ArticleView';
import { HistoryDrawer } from './components/HistoryDrawer';
import { Briefcase, Info, AlertCircle, History as HistoryIcon } from 'lucide-react';

const STORAGE_KEY = 'consulting_agent_history';

const App: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [state, setState] = useState<ArticleState>({
    status: 'idle',
    content: null,
    error: null,
  });
  
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Load history on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to load history', e);
    }
  }, []);

  // Save history helper
  const saveToLocalStorage = (items: HistoryItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      setHistory(items);
    } catch (e) {
      console.error('Failed to save history', e);
    }
  };

  const addToHistory = (topic: string, content: string) => {
    const newItem: HistoryItem = {
      id: crypto.randomUUID(),
      topic,
      content,
      timestamp: Date.now(),
    };
    const newHistory = [newItem, ...history];
    saveToLocalStorage(newHistory);
  };

  const handleDeleteHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this record?')) {
      const newHistory = history.filter(item => item.id !== id);
      saveToLocalStorage(newHistory);
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setTopic(item.topic);
    setState({
      status: 'success',
      content: item.content,
      error: null
    });
    setIsHistoryOpen(false);
    // Scroll to top to view
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerate = async () => {
    if (!topic.trim()) return;

    setState({ status: 'loading', content: null, error: null });

    try {
      const content = await generateConsultingArticle(topic);
      setState({ status: 'success', content, error: null });
      // Auto-save to history on success
      addToHistory(topic, content);
    } catch (err: any) {
      setState({ 
        status: 'error', 
        content: null, 
        error: err.message || 'An unexpected error occurred. Please check your API Key and try again.' 
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 consulting-paper pb-20 print:bg-white print:pb-0">
      {/* Header */}
      <header className="bg-blue-900 text-white shadow-md sticky top-0 z-30 no-print">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-1.5 bg-white/10 rounded-lg">
              <Briefcase size={20} className="text-blue-100" />
            </div>
            <div>
              <h1 className="text-lg font-serif font-bold tracking-tight">Consulting Writer Agent</h1>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setIsHistoryOpen(true)}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-md hover:bg-white/10 transition-colors text-sm font-medium"
            >
              <HistoryIcon size={18} className="text-blue-200" />
              <span>Work Record</span>
            </button>
            <a href="https://ai.google.dev" target="_blank" rel="noreferrer" className="text-blue-200 hover:text-white transition-colors opacity-80 hover:opacity-100">
              <Info size={20} />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 print:mt-0 print:max-w-full print:px-0">
        
        {/* Intro Banner */}
        <div className="mb-8 text-center no-print">
            <h2 className="text-3xl font-serif font-bold text-slate-900 mb-3">Turn Ideas into Professional Insights</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
                Generate structured, high-quality management consulting articles. 
                All generated works are automatically saved to your Work Record.
            </p>
        </div>

        <InputSection 
          topic={topic}
          setTopic={setTopic}
          onGenerate={handleGenerate}
          isLoading={state.status === 'loading'}
        />

        {/* Error State */}
        {state.status === 'error' && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-8 rounded-r-lg animate-fade-in no-print">
            <div className="flex">
              <div className="flex-shrink-0">
                <AlertCircle className="h-5 w-5 text-red-400" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">
                  {state.error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Loading State Skeleton */}
        {state.status === 'loading' && (
           <div className="space-y-4 animate-pulse max-w-3xl mx-auto no-print">
              <div className="h-8 bg-slate-200 rounded w-3/4"></div>
              <div className="h-4 bg-slate-200 rounded w-1/2"></div>
              <div className="h-64 bg-slate-200 rounded"></div>
           </div>
        )}

        {/* Result */}
        {state.status === 'success' && state.content && (
          <div className="transition-all duration-500 ease-in-out">
             <div className="mb-4 flex justify-end no-print">
               <span className="text-xs text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 flex items-center">
                 ✓ Auto-saved to Work Record
               </span>
             </div>
            <ArticleView content={state.content} />
          </div>
        )}

      </main>
      
      {/* Footer */}
      <footer className="mt-20 border-t border-slate-200 py-8 text-center text-slate-400 text-sm no-print">
        <p>&copy; {new Date().getFullYear()} Consulting Writer Agent. Built with React & Google Gemini.</p>
      </footer>

      {/* History Drawer */}
      <HistoryDrawer 
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelect={handleSelectHistory}
        onDelete={handleDeleteHistory}
      />
    </div>
  );
};

export default App;