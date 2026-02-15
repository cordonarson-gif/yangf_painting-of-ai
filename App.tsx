
import React, { useState, useEffect, useCallback } from 'react';
import { GeminiService } from './services/geminiService';
import { AppModel, ImageSize, AspectRatio, GeneratedImage, AppState } from './types';
import ImageDisplay from './components/ImageDisplay';
import ApiKeySelector from './components/ApiKeySelector';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    isGenerating: false,
    error: null,
    history: [],
    selectedImage: null,
    apiKeySet: false
  });

  const [prompt, setPrompt] = useState('');
  const [model, setModel] = useState<AppModel>(AppModel.FLASH_IMAGE);
  const [config, setConfig] = useState<{ size: ImageSize; ratio: AspectRatio }>({
    size: '1K',
    ratio: '1:1'
  });
  const [analysis, setAnalysis] = useState<string | null>(null);

  useEffect(() => {
    const checkKey = async () => {
      if (typeof window !== 'undefined' && (window as any).aistudio) {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        setState(prev => ({ ...prev, apiKeySet: hasKey }));
      }
    };
    checkKey();
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    // Pro model check
    if (model === AppModel.PRO_IMAGE && !state.apiKeySet) {
      // Trigger API Key selector flow
      if (typeof window !== 'undefined' && (window as any).aistudio) {
        await (window as any).aistudio.openSelectKey();
        setState(prev => ({ ...prev, apiKeySet: true }));
        // Continue after trigger
      }
    }

    setState(prev => ({ ...prev, isGenerating: true, error: null }));
    setAnalysis(null);

    try {
      const url = await GeminiService.generateImage(prompt, model, config);
      const newImage: GeneratedImage = {
        id: Date.now().toString(),
        url,
        prompt,
        model,
        timestamp: Date.now()
      };

      setState(prev => ({
        ...prev,
        isGenerating: false,
        selectedImage: url,
        history: [newImage, ...prev.history].slice(0, 10)
      }));
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isGenerating: false,
        error: err.message || "An unexpected error occurred."
      }));
    }
  };

  const handleEdit = async (editPrompt: string) => {
    if (!state.selectedImage || !editPrompt.trim()) return;
    
    setState(prev => ({ ...prev, isGenerating: true, error: null }));
    try {
      // Extract mime type (naively)
      const mimeType = state.selectedImage.split(';')[0].split(':')[1] || 'image/png';
      const editedUrl = await GeminiService.editImage(state.selectedImage, mimeType, editPrompt);
      
      const newImage: GeneratedImage = {
        id: Date.now().toString(),
        url: editedUrl,
        prompt: `Edit: ${editPrompt}`,
        model: AppModel.FLASH_IMAGE,
        timestamp: Date.now()
      };

      setState(prev => ({
        ...prev,
        isGenerating: false,
        selectedImage: editedUrl,
        history: [newImage, ...prev.history].slice(0, 10)
      }));
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isGenerating: false,
        error: `Edit failed: ${err.message}`
      }));
    }
  };

  const handleAnalyze = async () => {
    if (!state.selectedImage) return;
    try {
      const mimeType = state.selectedImage.split(';')[0].split(':')[1] || 'image/png';
      const result = await GeminiService.analyzeImage(state.selectedImage, mimeType);
      setAnalysis(result);
    } catch (err) {
      console.error("Analysis failed", err);
    }
  };

  const selectFromHistory = (img: GeneratedImage) => {
    setState(prev => ({ ...prev, selectedImage: img.url }));
    setAnalysis(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 glass-effect border-b border-white/5 py-4 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-fuchsia-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <i className="fa-solid fa-palette text-white text-lg"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Gemini Image Studio</h1>
              <p className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold">Powered by Nano Banana</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
             <div className="hidden md:flex items-center space-x-2 text-xs font-medium px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700">
                <span className={`w-2 h-2 rounded-full ${state.apiKeySet ? 'bg-green-500' : 'bg-amber-500'}`}></span>
                <span className="text-slate-300">{state.apiKeySet ? 'Pro Enabled' : 'Pro Restricted'}</span>
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 lg:p-10">
        
        {/* Left Side: Controls */}
        <div className="lg:col-span-5 space-y-8 h-fit lg:sticky lg:top-28">
          <section className="glass-effect p-8 rounded-3xl space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">The Prompt</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A futuristic cybernetic garden in the clouds, neon purple lighting, hyper-realistic, 8k..."
                className="w-full h-32 bg-slate-800/50 border border-slate-700 rounded-2xl p-5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none placeholder:text-slate-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Intelligence Model</label>
                <select 
                  value={model}
                  onChange={(e) => setModel(e.target.value as AppModel)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                >
                  <option value={AppModel.FLASH_IMAGE}>⚡ Gemini Flash (Fast)</option>
                  <option value={AppModel.PRO_IMAGE}>💎 Gemini Pro (Quality)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Aspect Ratio</label>
                <select 
                  value={config.ratio}
                  onChange={(e) => setConfig(prev => ({ ...prev, ratio: e.target.value as AspectRatio }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                >
                  <option value="1:1">1:1 Square</option>
                  <option value="16:9">16:9 Landscape</option>
                  <option value="9:16">9:16 Portrait</option>
                  <option value="4:3">4:3 Desktop</option>
                </select>
              </div>
            </div>

            {model === AppModel.PRO_IMAGE && (
              <div className="animate-in slide-in-from-top-2 duration-300">
                <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Image Quality (Size)</label>
                <div className="flex gap-2">
                  {(['1K', '2K', '4K'] as ImageSize[]).map((size) => (
                    <button
                      key={size}
                      onClick={() => setConfig(prev => ({ ...prev, size }))}
                      className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all border ${
                        config.size === size 
                          ? 'bg-indigo-600 border-indigo-500 text-white' 
                          : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-750'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={state.isGenerating || !prompt.trim()}
              className={`w-full py-4 rounded-2xl font-bold transition-all transform hover:scale-[1.02] active:scale-95 flex items-center justify-center space-x-3 shadow-xl ${
                state.isGenerating 
                  ? 'bg-slate-700 cursor-not-allowed text-slate-500' 
                  : 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-indigo-500/20'
              }`}
            >
              {state.isGenerating ? (
                <>
                  <div className="w-5 h-5 border-2 border-slate-500 border-t-white rounded-full animate-spin"></div>
                  <span>Dreaming...</span>
                </>
              ) : (
                <>
                  <i className="fa-solid fa-sparkles"></i>
                  <span>Generate Masterpiece</span>
                </>
              )}
            </button>

            {state.error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm flex items-start space-x-3">
                <i className="fa-solid fa-circle-exclamation mt-1"></i>
                <span>{state.error}</span>
              </div>
            )}
          </section>

          {/* History Gallery */}
          {state.history.length > 0 && (
            <section className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest px-2">Recent Sessions</h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-3">
                {state.history.map((img) => (
                  <button
                    key={img.id}
                    onClick={() => selectFromHistory(img)}
                    className={`relative aspect-square rounded-2xl overflow-hidden border-2 transition-all group ${
                      state.selectedImage === img.url ? 'border-indigo-500 shadow-lg shadow-indigo-500/20' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt="History" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <i className="fa-solid fa-eye text-white"></i>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Side: Display & Editor */}
        <div className="lg:col-span-7">
          <ImageDisplay 
            url={state.selectedImage} 
            loading={state.isGenerating} 
            onEdit={handleEdit}
            onAnalyze={handleAnalyze}
            analysis={analysis}
          />
        </div>
      </main>

      {/* Footer Branding */}
      <footer className="py-8 text-center text-slate-600 text-sm">
        <p>© 2024 Gemini Image Studio. Powered by Google Gemini AI.</p>
      </footer>
    </div>
  );
};

export default App;
