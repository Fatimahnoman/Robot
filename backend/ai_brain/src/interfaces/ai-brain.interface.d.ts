export interface ConversationContext {
    sessionId: string;
    createdAt: Date;
    lastActive: Date;
    turns: ConversationTurn[];
    metadata: Record<string, any>;
}
export interface ConversationTurn {
    timestamp: Date;
    role: 'user' | 'assistant';
    content: string;
}
export interface AIBrain {
    processInput(input: string, sessionId: string): Promise<string>;
    startSession(sessionId?: string): string;
    endSession(sessionId: string): void;
    getContext(sessionId: string): ConversationContext | null;
}
export interface OpenAIConfig {
    apiKey: string;
    model?: string;
    maxTokens?: number;
    temperature?: number;
}
//# sourceMappingURL=ai-brain.interface.d.ts.map