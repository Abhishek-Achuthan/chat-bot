import { Request, Response } from "express";
import { randomUUID } from "crypto";
import { inject, injectable } from "tsyringe";
import type { IChatUseCase } from "../../application/useCases.ts/IChatUseCase";
import type { IChatHistoryRepository } from "../../application/repository/IChatHistoryRepository";


@injectable()
export class ChatController {
    constructor(
        @inject('IChatUseCase') private readonly _chatUseCase: IChatUseCase,
        @inject('IChatHistoryRepository') private readonly _chatHistoryRepository: IChatHistoryRepository
    ) { }

    async handleChat(req: Request, res: Response): Promise<void> {
        try {
            const { prompt, sessionId } = req.body;

            const debug = process.env.DEBUG === 'true';

            if (typeof prompt !== 'string' || !prompt.trim()) {
                res.status(400).json({ message: "Prompt is required" })
                return;
            }

            const resolvedSessionId = typeof sessionId === 'string' && sessionId.trim()
                ? sessionId.trim()
                : randomUUID();

            if (debug) {
                console.log({ promptLength: prompt.length });
            }

            const result = await this._chatUseCase.execute(prompt, resolvedSessionId);
            res.json(result);
        } catch (error) {
            console.error('Error in /chat:', error);
            const message = error instanceof Error ? error.message : 'Internal Server Error';
            res.status(500).json({ message });
        }
    }

    async handleHistory(req: Request, res: Response): Promise<void> {
        try {
            const sessionId = String(req.params.sessionId || '').trim();
            const requestedLimit = Number(req.query.limit) || 50;
            const limit = Math.min(Math.max(requestedLimit, 1), 200);

            if (!sessionId) {
                res.status(400).json({ message: 'sessionId is required' });
                return;
            }

            const messages = await this._chatHistoryRepository.getRecentMessages(sessionId, limit);
            res.json({ sessionId, messages });
        } catch (error) {
            console.error('Error in /chat/history:', error);
            const message = error instanceof Error ? error.message : 'Internal Server Error';
            res.status(500).json({ message });
        }
    }
}