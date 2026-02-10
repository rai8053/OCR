
import React, { useState } from 'react';
import { Message } from '../types';
import { Bot, User, FileText, ChevronDown, ChevronUp, Quote } from 'lucide-react';

interface ChatBubbleProps {
  message: Message;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const [showSources, setShowSources] = useState(false);
  const isUser = message.role === 'user';
  const isPdf = message.image?.startsWith('data:application/pdf');

  return (
    <div className={`flex w-full mb-8 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'} gap-4`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center shadow-lg ${isUser ? 'bg-indigo-600' : 'bg-cyan-600'}`}>
          {isUser ? <User size={18} className="text-white" /> : <Bot size={18} className="text-white" />}
        </div>

        {/* Content Bubble */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} flex-1 min-w-0`}>
          <div className={`w-full px-5 py-4 rounded-2xl shadow-xl transition-all ${
            isUser 
              ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded-tr-none' 
              : 'bg-slate-800/80 border border-slate-700 text-slate-100 rounded-tl-none backdrop-blur-sm'
          }`}>
            
            {message.image && (
              <div className="mb-4 rounded-xl overflow-hidden border border-white/10 max-w-sm shadow-2xl">
                {isPdf ? (
                  <div className="flex items-center gap-4 p-5 bg-black/40">
                     <FileText size={28} className="text-white/70" />
                     <div className="flex flex-col">
                        <span className="text-sm font-bold text-white">Question_Paper.pdf</span>
                        <span className="text-xs text-white/50">Stored in Vector Index</span>
                     </div>
                  </div>
                ) : (
                  <img src={message.image} alt="Scan Preview" className="w-full h-auto" />
                )}
              </div>
            )}
            
            <div className="prose prose-invert prose-sm max-w-none leading-relaxed">
              <div className="whitespace-pre-wrap">{message.text}</div>
            </div>

            {/* Source Display for RAG */}
            {!isUser && message.sources && message.sources.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-700/50">
                <button 
                  onClick={() => setShowSources(!showSources)}
                  className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold text-cyan-500 hover:text-cyan-400 transition-colors"
                >
                  <Quote size={12} />
                  {showSources ? 'Hide Evidence' : `View ${message.sources.length} Context Sources`}
                  {showSources ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </button>
                
                {showSources && (
                  <div className="mt-3 space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
                    {message.sources.map((source, idx) => (
                      <div key={idx} className="p-3 bg-slate-900/50 rounded-lg border border-slate-700/30 text-[11px] text-slate-400 italic font-mono leading-tight">
                        {source}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-2 mt-2 px-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase">
              {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            {!isUser && <span className="text-[10px] font-mono text-cyan-600/50 uppercase tracking-tighter">Verified Context</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;
