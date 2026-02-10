import React, { useEffect, useState } from 'react';
import { Cpu, Zap } from 'lucide-react';

interface ScanningOverlayProps {
  imageSrc: string;
  onScanComplete: () => void;
}

const ScanningOverlay: React.FC<ScanningOverlayProps> = ({ imageSrc }) => {
  const [status, setStatus] = useState("Initializing Link...");

  useEffect(() => {
    const steps = [
      "Analyzing layout topology...",
      "Extracting semantic nodes...",
      "Normalizing OCR artifacts...",
      "Building knowledge graph...",
      "Finalizing neural digest..."
    ];
    let i = 0;
    const interval = setInterval(() => {
      if (i < steps.length) {
        setStatus(steps[i]);
        i++;
      }
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-2xl flex flex-col items-center justify-center p-6">
      <div className="relative w-full max-w-sm aspect-[3/4] rounded-3xl overflow-hidden border border-cyan-500/40 shadow-[0_0_80px_rgba(6,182,212,0.3)] bg-black">
        <img src={imageSrc} alt="Scanning" className="w-full h-full object-cover opacity-50 mix-blend-screen scale-110 blur-[1px]" />
        <div className="absolute top-0 left-0 w-full h-1.5 bg-cyan-400 shadow-[0_0_30px_#22d3ee,0_0_10px_#22d3ee] animate-scan-laser z-20"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.05)_1px,transparent_1px)] bg-[size:25px_25px] pointer-events-none"></div>
        <div className="absolute top-6 left-6 flex flex-col gap-1">
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-[9px] tracking-[0.2em] uppercase bg-cyan-950/40 px-2 py-1 rounded-md border border-cyan-500/20">
             <Cpu size={12} className="animate-pulse" /> Scanner v3.1
          </div>
          <div className="text-white/30 font-mono text-[7px] tracking-widest pl-1">HEX_ARRAY_772_OP</div>
        </div>
        <div className="absolute bottom-10 left-6 right-6">
           <div className="bg-slate-900/90 border border-white/10 backdrop-blur-xl rounded-2xl p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Zap size={14} className="text-cyan-400 fill-cyan-400" />
                  <span className="text-white font-bold text-xs tracking-wide">Processing Document</span>
                </div>
                <span className="text-cyan-500 font-mono text-[10px] animate-pulse">LIVE</span>
              </div>
              <p className="text-slate-400 font-mono text-[10px] tracking-wide mb-3">&gt; {status}</p>
              <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-500 animate-[load-bar_8s_linear]"></div>
              </div>
           </div>
        </div>
      </div>
      <p className="mt-8 text-slate-600 font-mono text-[10px] uppercase tracking-[0.5em] animate-pulse">Neural Extraction in Progress</p>
      <style>{`@keyframes load-bar { 0% { width: 0%; } 100% { width: 100%; } }`}</style>
    </div>
  );
};

export default ScanningOverlay;