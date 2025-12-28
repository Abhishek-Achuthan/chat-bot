export type ChatRole = 'user' | 'assistant';

export type ChatMessage = {
    sessionId: string;
    role: ChatRole;
    text: string;
    createdAt: Date;
};

export interface IChatHistoryRepository {
    getRecentMessages(sessionId: string, limit: number): Promise<ChatMessage[]>;
    appendMessage(sessionId: string, role: ChatRole, text: string): Promise<void>;
}
