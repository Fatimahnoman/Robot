import { OpenAIConfig } from '../../ai_brain/src/interfaces/ai-brain.interface';
export declare class AIBrainAdapter {
    private aiBrainService;
    constructor(openaiConfig: OpenAIConfig);
    processText(input: string, sessionId: string): Promise<string>;
    getSessionContext(sessionId: string): import("../../ai_brain/src/interfaces/ai-brain.interface").ConversationContext | null;
    private sessionExists;
    startSession(sessionId?: string): string;
    endSession(sessionId: string): void;
}
//# sourceMappingURL=AIBrainAdapter.d.ts.map