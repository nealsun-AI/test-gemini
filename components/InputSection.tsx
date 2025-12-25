import React from 'react';
import { PenTool, Sparkles } from 'lucide-react';

interface InputSectionProps {
  topic: string;
  setTopic: (t: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
}

export const InputSection: React.FC<InputSectionProps> = ({ topic, setTopic, onGenerate, isLoading }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6 md:p-8 mb-8 transition-all duration-300 hover:shadow-xl no-print">
      <div className="flex items-center space-x-3 mb-4">
        <div className="p-2 bg-blue-100 rounded-lg text-blue-700">
          <PenTool size={24} />
        </div>
        <h2 className="text-xl font-serif font-bold text-slate-900">Research Topic</h2>
      </div>
      
      <p className="text-slate-500 mb-4 text-sm">
        Enter a management topic, a business problem, or a strategic question. The agent will structure a complete consulting-style article for you.
      </p>

      <textarea
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="E.g., How can traditional manufacturing companies implement Agile transformation effectively?"
        className="w-full h-32 p-4 text-lg border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none bg-slate-50 placeholder:text-slate-400 transition-shadow"
        disabled={isLoading}
      />

      <div className="mt-6 flex justify-end">
        <button
          onClick={onGenerate}
          disabled={!topic.trim() || isLoading}
          className={`
            flex items-center justify-center space-x-2 px-8 py-3 rounded-lg text-white font-medium text-lg transition-all duration-200
            ${!topic.trim() || isLoading 
              ? 'bg-slate-400 cursor-not-allowed' 
              : 'bg-blue-900 hover:bg-blue-800 hover:shadow-lg active:transform active:scale-95'}
          `}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <Sparkles size={20} />
              <span>Draft Article</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};