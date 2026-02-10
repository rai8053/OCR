
import { GoogleGenAI } from "@google/genai";
import { QueryResult, IndexedDocument } from "../types";

// Always initialize with named parameters and use process.env.API_KEY directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Extracts text from a PDF file locally in the browser.
 * This ensures "unlimited" parsing without needing a local backend.
 */
const extractTextFromPdf = async (file: File): Promise<string> => {
  const arrayBuffer = await file.arrayBuffer();
  // @ts-ignore - Loaded via CDN in index.html
  const pdfjsLib = window['pdfjs-dist/build/pdf'];
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = '';
  
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items.map((item: any) => (item as any).str);
    fullText += strings.join(' ') + '\n';
  }
  
  return fullText;
};

/**
 * Converts a data URL to a Gemini part object.
 */
const dataUrlToPart = (dataUrl: string) => {
  const match = dataUrl.match(/^data:(.*);base64,(.*)$/);
  if (!match) throw new Error("Invalid file format");
  return {
    inlineData: {
      data: match[2],
      mimeType: match[1],
    },
  };
};

/**
 * Processes the uploaded file (PDF or Image) using Gemini Cloud.
 */
export const ingestDocument = async (file: File, dataUrl: string): Promise<IndexedDocument> => {
  // Use gemini-3-flash-preview for text extraction/OCR tasks
  const model = 'gemini-3-flash-preview';
  let fullText = '';

  if (file.type === 'application/pdf') {
    // Process text-based PDFs locally
    fullText = await extractTextFromPdf(file);
    if (!fullText.trim()) {
      fullText = "This PDF appears to be a scan (images). Please upload a clear photo of the pages instead for OCR analysis.";
    }
  } else {
    // Process images using Gemini Vision capabilities
    const imagePart = dataUrlToPart(dataUrl);
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          imagePart,
          { text: "Extract all text from this question paper accurately. Maintain question numbers and structure." }
        ]
      }
    });
    // Use the .text property directly to extract string output
    fullText = response.text || "No text could be extracted.";
  }

  return {
    id: crypto.randomUUID(),
    name: file.name,
    type: file.type,
    fullText: fullText,
    timestamp: Date.now()
  };
};

/**
 * Answers questions based on the document context.
 */
export const queryRAG = async (query: string, documentContext: string): Promise<QueryResult> => {
  // Upgrade to gemini-3-pro-preview for complex reasoning and educational accuracy
  const model = 'gemini-3-pro-preview';
  
  const response = await ai.models.generateContent({
    model,
    contents: query,
    config: {
      systemInstruction: `You are SnapSolve AI, an expert teacher. 
      You are helping a student with a question paper. 
      Context extracted from the paper:
      ---
      ${documentContext}
      ---
      Answer questions based on this context. Be helpful, clear, and educational.`
    },
  });

  return {
    // Use the .text property directly as per latest SDK guidelines
    answer: response.text || "I couldn't generate a response based on the paper.",
    sources: []
  };
};
