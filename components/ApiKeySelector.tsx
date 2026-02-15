
import React from 'react';

interface ApiKeySelectorProps {
  onSuccess: () => void;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onSuccess }) => {
  const handleOpenKeySelector = async () => {
    try {
      if (typeof window !== 'undefined' && (window as any).aistudio) {
        await (window as any).aistudio.openSelectKey();
        onSuccess();
      } else {
        console.error("AI Studio environment not detected");
        // Fallback for demo purposes if not in the specific environment
        onSuccess();
      }
    } catch (err) {
      console.error("Error opening key selector:", err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4">
      <div className="glass-effect max-w-md w-full p-8 rounded-3xl text-center space-y-6">
        <div className="w-20 h-20 bg-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="fa-solid fa-key text-3xl"></i>
        </div>
        <h2 className="text-2xl font-bold">Pro Access Required</h2>
        <p className="text-slate-400">
          To use <b>Gemini 3 Pro Image</b>, you need to select an API key from a paid GCP project.
        </p>
        <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl text-amber-200 text-sm">
          <i className="fa-solid fa-circle-info mr-2"></i>
          Billing setup is required for high-quality generation models.
        </div>
        <div className="space-y-4">
          <button
            onClick={handleOpenKeySelector}
            className="w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-semibold transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center space-x-2"
          >
            <span>Select API Key</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
          <a
            href="https://ai.google.dev/gemini-api/docs/billing"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            Learn more about billing <i className="fa-solid fa-external-link text-xs ml-1"></i>
          </a>
        </div>
      </div>
    </div>
  );
};

export default ApiKeySelector;
