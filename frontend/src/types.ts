export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string; 
  sources?: string[];
  timestamp: number;
}

export interface IndexedDocument {
  id: string;
  name: string;
  type: string;
  fullText: string;
  timestamp: number;
}

export interface QueryResult {
  answer: string;
  sources: string[];
}
