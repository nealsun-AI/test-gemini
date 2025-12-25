import React, { useMemo } from 'react';
import { X, Calendar, Clock, ChevronRight, Trash2, FileText } from 'lucide-react';
import { HistoryItem } from '../types';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({ 
  isOpen, 
  onClose, 
  history, 
  onSelect,
  onDelete 
}) => {
  // Group history items by date
  const groupedHistory = useMemo(() => {
    const groups: { [key: string]: HistoryItem[] } = {};
    
    history.forEach(item => {
      const date = new Date(item.timestamp).toLocaleDateString(undefined, {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
      
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(item);
    });

    return groups;
  }, [history]);

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 transition-opacity no-print"
          onClick={onClose}
        />
      )}

      {/* Drawer Panel */}
      <div 
        className={`fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out no-print ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
            <div className="flex items-center space-x-2 text-slate-800">
              <Calendar className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-serif font-bold">Work Record</h2>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-slate-200 rounded-full text-slate-500 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* List Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {history.length === 0 ? (
              <div className="text-center py-20 px-6">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-slate-900 font-medium mb-1">No History Yet</h3>
                <p className="text-slate-500 text-sm">Generated articles will automatically appear here as your work log.</p>
              </div>
            ) : (
              Object.keys(groupedHistory).map((date) => (
                <div key={date}>
                  <div className="sticky top-0 bg-white/95 backdrop-blur-sm py-2 px-2 mb-2 border-b border-slate-100 z-10 flex items-center">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{date}</span>
                  </div>
                  <div className="space-y-3">
                    {groupedHistory[date].map((item) => (
                      <div 
                        key={item.id}
                        onClick={() => onSelect(item)}
                        className="group relative bg-white border border-slate-200 rounded-lg p-3 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center space-x-2 text-slate-400 text-xs">
                            <Clock size={12} />
                            <span>
                              {new Date(item.timestamp).toLocaleTimeString(undefined, {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                          <button
                            onClick={(e) => onDelete(item.id, e)}
                            className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                            title="Delete record"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        
                        <h4 className="text-slate-800 font-medium text-sm line-clamp-2 mb-2 group-hover:text-blue-700">
                          {item.topic}
                        </h4>

                        <div className="flex items-center justify-between text-xs text-slate-500">
                           <div className="flex items-center space-x-1">
                             <FileText size={12} />
                             <span>{item.content.length} chars</span>
                           </div>
                           <ChevronRight size={14} className="text-slate-300 group-hover:text-blue-500" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
          
          {/* Footer */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 text-center">
             <p className="text-xs text-slate-400">Records are stored locally in your browser</p>
          </div>
        </div>
      </div>
    </>
  );
};