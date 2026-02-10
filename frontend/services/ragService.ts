
import { GoogleGenAI } from "@google/genai";
import { QueryResult, IndexedDocument } from "../types";

// Always initialize with named parameters and use process.env.API_KEY directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes the paper using Gemini's native multimodal capabilities.
 */
export const ingestDocument = async (dataUrl: string, fileName: string): Promise<IndexedDocument> => {
  // Use gemini-3-flash-preview for initial analysis and text extraction
  const model = 'gemini-3-flash-preview';
  
  const match = dataUrl.match(/^data:(.*);base64,(.*)$/);
  if (!match) throw new Error("Invalid image format");
  
  const mimeType = match[1];
  const data = match[2];

  // Using generateContent with image and text parts.
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data, mimeType } },
        { text: "Analyze this question paper. Extract all text. Provide a summary of the subject and topics covered." }
      ]
    }
  });

  // Directly access the .text property of GenerateContentResponse.
  const fullText = response.text || "No text could be extracted.";

  return {
    id: crypto.randomUUID(),
    name: fileName,
    type: mimeType,
    fullText: fullText,
    timestamp: Date.now()
  };
};

/**
 * Queries the chat session using the document context.
 */
export const queryRAG = async (query: string, documentContext: string): Promise<QueryResult> => {
  // Use gemini-3-pro-preview for advanced reasoning and answering user questions
  const model = 'gemini-3-pro-preview';
  
  // Call generateContent with system instruction and the user query.
  const response = await ai.models.generateContent({
    model,
    contents: query,
    config: {
      systemInstruction: `You are SnapSolve AI. You have analyzed a question paper with the following content: "${documentContext}". Answer the user's questions based on this paper. Be accurate, educational, and concise.`
    },
  });

  return {
    // Directly access the .text property (not a method).
    answer: response.text || "I couldn't generate an answer.",
    sources: [] 
  };
};

export const clearKnowledgeBase = async () => {};
export const getIndexedDocs = () => [];
