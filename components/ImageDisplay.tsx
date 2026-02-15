
import React, { useState } from 'react';

interface ImageDisplayProps {
  url: string | null;
  loading: boolean;
  onEdit: (prompt: string) => void;
  onAnalyze: () => void;
  analysis: string | null;
}

const ImageDisplay: React.FC<ImageDisplayProps> = ({ url, loading, onEdit, onAnalyze, analysis }) => {
  const [editPrompt, setEditPrompt] = useState('');

  if (loading) {
    return (
      <div className="w-full aspect-square rounded-3xl glass-effect flex flex-col items-center justify-center space-y-4 animate-pulse">
        <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
        <p className="text-slate-400 font-medium">Gemini is imagining...</p>
      </div>
    );
  }

  if (!url) {
    return (
      <div className="w-full aspect-square rounded-3xl border-2 border-dashed border-slate-700 flex flex-col items-center justify-center text-slate-500 p-8 text-center">
        <i className="fa-regular fa-image text-5xl mb-4 opacity-20"></i>
        <p className="text-lg">Enter a prompt below to create your first masterpiece</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative group rounded-3xl overflow-hidden glass-effect shadow-2xl">
        <img src={url} alt="Generated" className="w-full h-auto object-cover max-h-[600px]" />
        
        <div className="absolute top-4 right-4 flex space-x-2">
          <button 
            onClick={() => window.open(url)}
            className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-full transition-all"
            title="Download"
          >
            <i className="fa-solid fa-download"></i>
          </button>
          <button 
            onClick={onAnalyze}
            className="p-3 bg-indigo-600 hover:bg-indigo-700 backdrop-blur-md text-white rounded-full transition-all"
            title="Analyze with Gemini"
          >
            <i className="fa-solid fa-wand-magic-sparkles"></i>
          </button>
        </div>
      </div>

      {analysis && (
        <div className="glass-effect p-6 rounded-3xl animate-in fade-in slide-in-from-top-4 duration-500">
          <h4 className="text-indigo-400 font-bold mb-2 flex items-center">
            <i className="fa-solid fa-sparkles mr-2"></i> Gemini Analysis
          </h4>
          <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">{analysis}</p>
        </div>
      )}

      <div className="glass-effect p-6 rounded-3xl">
        <label className="block text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">Smart Editor (Gemini 2.5 Flash)</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={editPrompt}
            onChange={(e) => setEditPrompt(e.target.value)}
            placeholder="e.g., 'Add a retro filter' or 'Make it sunset'"
            className="flex-1 bg-slate-800/50 border border-slate-700 rounded-2xl px-5 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
            onKeyDown={(e) => e.key === 'Enter' && onEdit(editPrompt)}
          />
          <button
            onClick={() => onEdit(editPrompt)}
            disabled={!editPrompt.trim()}
            className="px-6 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl font-bold transition-all flex items-center space-x-2"
          >
            <i className="fa-solid fa-wand-magic-sparkles"></i>
            <span className="hidden sm:inline">Edit</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageDisplay;
