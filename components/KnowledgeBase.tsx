
import React from 'react';
import { Database, FileCheck, Clock } from 'lucide-react';
import { IndexedDocument } from '../types';

interface KnowledgeBaseProps {
  documents: IndexedDocument[];
}

const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ documents }) => {
  if (documents.length === 0) return null;

  return (
    <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700 rounded-2xl p-4 mb-6">
      <div className="flex items-center gap-2 mb-4 text-cyan-400">
        <Database size={18} />
        <h2 className="text-sm font-bold uppercase tracking-widest">Active Knowledge Base</h2>
      </div>
      <div className="space-y-3">
        {documents.map(doc => (
          <div key={doc.id} className="flex items-start gap-3 p-3 bg-slate-900/50 rounded-xl border border-slate-700/50 group hover:border-cyan-500/30 transition-colors">
            <div className="mt-1">
              <FileCheck size={16} className="text-green-400" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium text-slate-200 truncate">{doc.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <Clock size={10} className="text-slate-500" />
                <span className="text-[10px] text-slate-500">
                  {new Date(doc.timestamp).toLocaleTimeString()} • Indexed
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KnowledgeBase;
