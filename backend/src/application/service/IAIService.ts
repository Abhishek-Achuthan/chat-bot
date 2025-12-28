import { GenerateContentResponse } from "@google/genai";

export interface IAIService {
    generateContent(content: string): Promise<GenerateContentResponse>
}