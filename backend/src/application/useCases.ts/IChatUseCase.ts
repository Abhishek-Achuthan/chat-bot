export interface IChatUseCase {
    execute(input: string, sessionId: string): Promise<{ response: string; sessionId: string }>
}