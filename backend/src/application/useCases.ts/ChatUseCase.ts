import { type IAIService } from "../service/IAIService";
import { IChatUseCase } from "./IChatUseCase";
import { inject, injectable } from "tsyringe";
import type { IChatHistoryRepository } from "../repository/IChatHistoryRepository";

@injectable()
export class ChatUseCase implements IChatUseCase {

    constructor(
        @inject('IAIService') private readonly _aiService: IAIService,
        @inject('IChatHistoryRepository') private readonly _chatHistoryRepository: IChatHistoryRepository
    ) { }

    async execute(input: string, sessionId: string): Promise<{ response: string; sessionId: string }> {
        const trimmedSessionId = sessionId.trim();
        if (!trimmedSessionId) {
            throw new Error('sessionId is required');
        }

        const historyLimit = Number(process.env.CHAT_HISTORY_LIMIT) || 10;
        const history = await this._chatHistoryRepository.getRecentMessages(trimmedSessionId, historyLimit);

        const historyText = history
            .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
            .join("\n");

        const finalPrompt = historyText
            ? `${historyText}\nUser: ${input}`
            : input;

        const response = await this._aiService.generateContent(finalPrompt);

        const text = response.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!text) throw new Error('Ai response was empty');

        await this._chatHistoryRepository.appendMessage(trimmedSessionId, 'user', input);
        await this._chatHistoryRepository.appendMessage(trimmedSessionId, 'assistant', text);

        return { response: text, sessionId: trimmedSessionId };
    }
}