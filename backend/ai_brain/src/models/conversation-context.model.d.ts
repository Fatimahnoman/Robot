import { ConversationContext, ConversationTurn } from '../interfaces/ai-brain.interface';
export declare class ConversationContextModel implements ConversationContext {
    sessionId: string;
    createdAt: Date;
    lastActive: Date;
    turns: ConversationTurn[];
    metadata: Record<string, any>;
    constructor(sessionId: string);
    addTurn(turn: Omit<ConversationTurn, 'timestamp'>): void;
    getRecentTurns(limit?: number): ConversationTurn[];
}
//# sourceMappingURL=conversation-context.model.d.ts.map