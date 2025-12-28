import { injectable } from "tsyringe";
import { IAIService } from "../../application/service/IAIService";
import { GenerateContentResponse, GoogleGenAI } from "@google/genai";


@injectable()
export class AIService implements IAIService {
    private readonly _ai: GoogleGenAI;
    private readonly _model: string;

    constructor() {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error("GEMINI_API_KEY is not set");
        }

        this._ai = new GoogleGenAI({
            apiKey
        });

        this._model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    }

    async generateContent(content: string): Promise<GenerateContentResponse> {
        const response = await this._ai.models.generateContent({
            model: this._model,
            contents: [
                {
                    role: "user",
                    parts: [{ text: content }]
                }
            ]
        });

        return response;
    }
}