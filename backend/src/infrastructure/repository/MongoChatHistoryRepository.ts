import mongoose, { type Model } from "mongoose";
import { inject, injectable } from "tsyringe";
import type { ChatMessage, ChatRole, IChatHistoryRepository } from "../../application/repository/IChatHistoryRepository";
import { MongoConnection } from "../db/MongoConnection";

type ChatMessageDoc = {
    sessionId: string;
    role: ChatRole;
    text: string;
    createdAt: Date;
};

@injectable()
export class MongoChatHistoryRepository implements IChatHistoryRepository {
    private static _indexesEnsured = false;
    private static _model: Model<ChatMessageDoc> | null = null;

    constructor(
        @inject(MongoConnection) private readonly _mongo: MongoConnection
    ) { }

    private async _getModel(): Promise<Model<ChatMessageDoc>> {
        await this._mongo.getConnection();

        const collectionName = process.env.MONGODB_CHAT_COLLECTION || "chat_messages";

        if (!MongoChatHistoryRepository._model) {
            const schema = new mongoose.Schema<ChatMessageDoc>(
                {
                    sessionId: { type: String, required: true, index: true },
                    role: { type: String, required: true },
                    text: { type: String, required: true },
                    createdAt: { type: Date, required: true, default: () => new Date() }
                },
                { collection: collectionName }
            );

            schema.index({ sessionId: 1, createdAt: -1 });

            MongoChatHistoryRepository._model = mongoose.models.ChatMessage
                ? (mongoose.models.ChatMessage as Model<ChatMessageDoc>)
                : mongoose.model<ChatMessageDoc>("ChatMessage", schema);
        }

        if (!MongoChatHistoryRepository._indexesEnsured) {
            await MongoChatHistoryRepository._model!.syncIndexes();
            MongoChatHistoryRepository._indexesEnsured = true;
        }

        return MongoChatHistoryRepository._model;
    }

    async getRecentMessages(sessionId: string, limit: number): Promise<ChatMessage[]> {
        const model = await this._getModel();
        const docs = await model
            .find({ sessionId })
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean<ChatMessageDoc[]>();

        const messages = docs
            .reverse()
            .map((d) => ({
                sessionId: d.sessionId,
                role: d.role,
                text: d.text,
                createdAt: d.createdAt
            } satisfies ChatMessage));

        return messages;
    }

    async appendMessage(sessionId: string, role: ChatRole, text: string): Promise<void> {
        const model = await this._getModel();
        await model.create({
            sessionId,
            role,
            text,
            createdAt: new Date()
        });
    }
}
