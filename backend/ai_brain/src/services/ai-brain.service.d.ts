import { AIBrain, OpenAIConfig } from '../interfaces/ai-brain.interface';
export declare class AIBrainService implements AIBrain {
    private contextManager;
    private openaiAdapter;
    private promptEngine;
    constructor(openaiConfig: OpenAIConfig, sessionTimeoutMs?: number);
    processInput(input: string, sessionId: string): Promise<string>;
    startSession(sessionId?: string): string;
    endSession(sessionId: string): void;
    getContext(sessionId: string): import('../interfaces/ai-brain.interface').ConversationContext | null;
}
//# sourceMappingURL=ai-brain.service.d.ts.map