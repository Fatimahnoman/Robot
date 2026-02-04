"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConversationContextModel = void 0;
class ConversationContextModel {
    constructor(sessionId) {
        this.sessionId = sessionId;
        this.createdAt = new Date();
        this.lastActive = new Date();
        this.turns = [];
        this.metadata = {};
    }
    addTurn(turn) {
        const newTurn = {
            ...turn,
            timestamp: new Date()
        };
        this.turns.push(newTurn);
        this.lastActive = new Date();
        if (this.turns.length > 5) {
            this.turns = this.turns.slice(-5);
        }
    }
    getRecentTurns(limit = 5) {
        return this.turns.slice(-limit);
    }
}
exports.ConversationContextModel = ConversationContextModel;
//# sourceMappingURL=conversation-context.model.js.map