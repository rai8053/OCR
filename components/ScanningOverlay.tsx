import React, { useEffect, useState } from 'react';
import { Cpu, Zap, FileText } from 'lucide-react';

interface ScanningOverlayProps {
  imageSrc: string;
  onScanComplete: () => void;
}

const ScanningOverlay: React.FC<ScanningOverlayProps> = ({ imageSrc }) => {
  const [status, setStatus] = useState("Initializing Link...");
  const isPdf = imageSrc.startsWith('data:application/pdf');

  useEffect(() => {
    const steps = isPdf 
      ? [
          "Parsing PDF binary streams...",
          "Mapping character encodings...",
          "Reconstructing text flows...",
          "Validating metadata integrity...",
          "Finalizing text index..."
        ]
      : [
          "Analyzing image topology...",
          "Detecting text glyphs...",
          "Normalizing OCR artifacts...",
          "Building neural knowledge base...",
          "Finalizing scan..."
        ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < steps.length) {
        setStatus(steps[i]);
        i++;
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isPdf]);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-2xl flex flex-col items-center justify-center p-6">
      <div className="relative w-full max-w-sm aspect-[3/4] rounded-3xl overflow-hidden border border-indigo-500/40 shadow-[0_0_80px_rgba(99,102,241,0.3)] bg-black">
        
        {isPdf ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-4 bg-slate-900/50">
             <FileText size={80} className="text-indigo-400 animate-pulse" />
             <span className="text-indigo-300 font-mono text-[10px] uppercase tracking-widest">PDF Content Detected</span>
          </div>
        ) : (
          <img src={imageSrc} alt="Scanning" className="w-full h-full object-cover opacity-50 mix-blend-screen scale-110 blur-[1px]" />
        )}
        
        <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-400 shadow-[0_0_30px_#818cf8,0_0_10px_#818cf8] animate-scan-laser z-20"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.05)_1px,transparent_1px)] bg-[size:25px_25px] pointer-events-none"></div>
        
        <div className="absolute top-6 left-6 flex flex-col gap-1">
          <div className="flex items-center gap-2 text-indigo-400 font-mono text-[9px] tracking-[0.2em] uppercase bg-indigo-950/40 px-2 py-1 rounded-md border border-indigo-500/20">
             <Cpu size={12} className="animate-pulse" /> Analyzer v4.0
          </div>
          <div className="text-white/30 font-mono text-[7px] tracking-widest pl-1">HEX_STREAM_ACTIVE</div>
        </div>

        <div className="absolute bottom-10 left-6 right-6">
           <div className="bg-slate-900/90 border border-white/10 backdrop-blur-xl rounded-2xl p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Zap size={14} className="text-indigo-400 fill-indigo-400" />
                  <span className="text-white font-bold text-xs tracking-wide">Processing Document</span>
                </div>
                <span className="text-indigo-500 font-mono text-[10px] animate-pulse">LIVE</span>
              </div>
              <p className="text-slate-400 font-mono text-[10px] tracking-wide mb-3 h-4">&gt; {status}</p>
              <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 animate-[load-bar_5s_linear]"></div>
              </div>
           </div>
        </div>
      </div>
      <p className="mt-8 text-slate-600 font-mono text-[10px] uppercase tracking-[0.5em] animate-pulse">Scanning Cloud Sync</p>
      <style>{`@keyframes load-bar { 0% { width: 0%; } 100% { width: 100%; } }`}</style>
    </div>
  );
};

export default ScanningOverlay;