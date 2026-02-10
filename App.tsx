
import React, { useState, useRef, useEffect } from 'react';
import { Camera, Send, BrainCircuit, Trash2, Sparkles, Loader2, Zap } from 'lucide-react';
import { Message, IndexedDocument } from './types';
import { ingestDocument, queryRAG } from './services/ragService';
import ScanningOverlay from './components/ScanningOverlay';
import ChatBubble from './components/ChatBubble';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: "SnapSolve Cloud is live. Snap a photo or upload a PDF of your paper to begin scanning.",
      timestamp: Date.now()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanPreview, setScanPreview] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [currentDoc, setCurrentDoc] = useState<IndexedDocument | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isScanning, isThinking]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      setScanPreview(dataUrl);
      setIsScanning(true);
      processFileCloud(file, dataUrl);
    };
    reader.readAsDataURL(file);
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const processFileCloud = async (file: File, dataUrl: string) => {
    try {
      const doc = await ingestDocument(file, dataUrl);
      setCurrentDoc(doc);
      
      // Delay for animation effect
      await new Promise(r => setTimeout(r, 4000));
      
      setIsScanning(false);
      setMessages(prev => [...prev, 
        {
          id: Date.now().toString() + '_user',
          role: 'user',
          text: `Paper Scanned: ${file.name}`,
          image: dataUrl,
          timestamp: Date.now()
        },
        {
          id: Date.now().toString() + '_model',
          role: 'model',
          text: `Analysis complete for ${file.name}. I've indexed the questions and content. How can I help?`,
          timestamp: Date.now()
        }
      ]);
      setScanPreview(null);
    } catch (error: any) {
      console.error(error);
      setIsScanning(false);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: `Scanner Error: ${error.message || "Failed to process document."}`,
        timestamp: Date.now()
      }]);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || isThinking) return;

    const query = inputText;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: query, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsThinking(true);

    try {
      const result = await queryRAG(query, currentDoc?.fullText || "");
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: result.answer,
        timestamp: Date.now()
      }]);
    } catch (err: any) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(), 
        role: 'model', 
        text: `Cloud Error: ${err.message}`, 
        timestamp: Date.now()
      }]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#020617] text-slate-100 font-sans">
      {isScanning && scanPreview && <ScanningOverlay imageSrc={scanPreview} onScanComplete={() => {}} />}
      
      <header className="flex-none p-4 glass-panel z-40 border-b border-white/5">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <BrainCircuit size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">SnapSolve <span className="text-cyan-400">AI</span></h1>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Cloud Cluster Online</p>
              </div>
            </div>
          </div>
          <button onClick={() => { setMessages([]); setCurrentDoc(null); }} className="p-2.5 rounded-xl hover:bg-white/5 text-slate-400 transition-colors hover:text-rose-400">
            <Trash2 size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto scrollbar-hide p-4 md:p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((msg) => <ChatBubble key={msg.id} message={msg} />)}
          {isThinking && (
            <div className="flex gap-4 mb-8">
              <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center border border-white/5 shadow-xl">
                <Loader2 size={18} className="text-cyan-400 animate-spin" />
              </div>
              <div className="px-5 py-4 bg-slate-800/40 rounded-2xl rounded-tl-none border border-white/5 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-cyan-500/80 mb-1">
                   <Zap size={14} className="animate-pulse" />
                   <span className="text-[10px] font-mono tracking-widest uppercase font-bold">Neural Engine</span>
                </div>
                <p className="text-sm text-slate-300">Processing question context...</p>
              </div>
            </div>
          )}
          <div ref={bottomRef} className="h-4" />
        </div>
      </main>

      <footer className="flex-none p-6 md:p-8 bg-gradient-to-t from-[#020617] via-[#020617] to-transparent z-40">
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSendMessage} className="relative group">
            <div className="absolute inset-0 bg-cyan-500/10 rounded-[2.5rem] blur-2xl opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
            <div className="relative flex items-center bg-slate-900/90 border border-white/10 rounded-[2.5rem] p-2 pl-5 focus-within:border-cyan-500/40 transition-all shadow-2xl backdrop-blur-xl">
              <button type="button" onClick={() => fileInputRef.current?.click()} className="w-12 h-12 flex items-center justify-center rounded-full bg-slate-800 text-slate-300 hover:text-cyan-400 hover:bg-slate-700 transition-all active:scale-95">
                <Camera size={22} />
              </button>
              <input type="text" value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder={currentDoc ? "Ask about the paper..." : "Upload paper to begin..."} className="flex-1 bg-transparent border-none py-4 px-4 focus:outline-none text-slate-100 placeholder:text-slate-600" />
              <button type="submit" disabled={!inputText.trim() || isThinking} className="w-12 h-12 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-full flex items-center justify-center transition-all shadow-lg active:scale-95 mr-1">
                <Send size={20} />
              </button>
            </div>
          </form>
          <input type="file" ref={fileInputRef} accept="image/*,application/pdf" className="hidden" onChange={handleFileSelect} />
          <div className="mt-4 flex justify-center items-center gap-6 opacity-40 text-[9px] font-bold uppercase tracking-[0.2em]">
             <div className="flex items-center gap-2"><Sparkles size={12} className="text-cyan-400" /> Cloud Processing</div>
             <div className="w-1 h-1 rounded-full bg-slate-500"></div>
             <div className="flex items-center gap-2"><Zap size={12} className="text-blue-400" /> Instant RAG</div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
