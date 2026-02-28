import React, { useState, useCallback } from 'react';
import SearchForm from './components/SearchForm';
import ResultList from './components/ResultList';
import IgPreview from './components/IgPreview';
import { SearchResult, LoadingState, GeneratedPost } from './types';
import { searchMedicalArticles, generateIgContent, generateCuteImage } from './services/geminiService';
import { Pill, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [generatedPost, setGeneratedPost] = useState<GeneratedPost | null>(null);

  const handleSearch = useCallback(async (topic: string, start: string, end: string) => {
    setLoadingState(LoadingState.SEARCHING);
    setError(null);
    setResults([]);
    
    try {
      const data = await searchMedicalArticles(topic, start, end);
      if (data.length === 0) {
        setError("找不到相關資料，請嘗試放寬日期或更換關鍵字。");
      }
      setResults(data);
      setLoadingState(LoadingState.COMPLETE);
    } catch (err: any) {
      console.error(err);
      setError("搜尋發生錯誤，請稍後再試。");
      setLoadingState(LoadingState.ERROR);
    }
  }, []);

  const handleGenerate = useCallback(async (result: SearchResult) => {
    setLoadingState(LoadingState.GENERATING_POST);
    setError(null);

    try {
      // Parallel generation for speed, but careful with rate limits if any.
      // We will do them sequentially to ensure we don't hit complex race conditions or confusing UI states.
      
      // 1. Generate Text Content
      const content = await generateIgContent(result);
      
      setLoadingState(LoadingState.GENERATING_IMAGE);
      
      // 2. Generate Image (Topic + Summary context)
      const imageUrl = await generateCuteImage(result.title, result.summary);

      setGeneratedPost({
        content,
        imageUrl
      });
      
      setLoadingState(LoadingState.COMPLETE);
    } catch (err: any) {
      console.error(err);
      setError("生成內容時發生錯誤。");
      setLoadingState(LoadingState.ERROR);
    }
  }, []);

  const closePreview = () => setGeneratedPost(null);

  const handleReset = () => {
    setResults([]);
    setLoadingState(LoadingState.IDLE);
    setError(null);
    setGeneratedPost(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-teal-50">
      {/* Navbar */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <button 
            onClick={handleReset}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity focus:outline-none"
          >
            <div className="bg-teal-500 p-2 rounded-lg text-white">
              <Pill className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-indigo-600">
              MediTrend
            </h1>
          </button>
          <span className="text-xs font-medium px-2 py-1 bg-slate-100 rounded text-slate-500">
            Powered by Gemini
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-slate-800 mb-3">
            一鍵生成醫藥社群貼文
          </h2>
          <p className="text-slate-600">
            輸入日期區間，自動搜尋最新文獻並轉化為可愛的 IG 圖文。
          </p>
        </div>

        <SearchForm onSearch={handleSearch} loadingState={loadingState} />

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
        )}

        {loadingState === LoadingState.SEARCHING && (
          <div className="text-center py-12">
            <div className="animate-pulse flex flex-col items-center">
               <div className="h-4 bg-slate-200 rounded w-1/2 mb-2"></div>
               <div className="h-4 bg-slate-200 rounded w-3/4"></div>
            </div>
            <p className="text-slate-500 mt-4 text-sm">正在分析醫學數據庫...</p>
          </div>
        )}

        {/* Loading Overlay for Generation */}
        {(loadingState === LoadingState.GENERATING_POST || loadingState === LoadingState.GENERATING_IMAGE) && (
           <div className="fixed inset-0 z-50 bg-white/80 backdrop-blur-sm flex items-center justify-center">
              <div className="text-center">
                 <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                 <h3 className="text-xl font-bold text-slate-800">
                   {loadingState === LoadingState.GENERATING_POST ? "正在撰寫文案..." : "正在繪製圖說..."}
                 </h3>
                 <p className="text-slate-500">AI 正在努力工作中 💊✨</p>
              </div>
           </div>
        )}

        <ResultList 
          results={results} 
          onGenerate={handleGenerate} 
          loadingState={loadingState} 
        />
      </main>

      {generatedPost && (
        <IgPreview post={generatedPost} onClose={closePreview} />
      )}
    </div>
  );
};

export default App;