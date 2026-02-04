"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIBrainAdapter = void 0;
const ai_brain_service_1 = require("../../ai_brain/src/services/ai-brain.service");
class AIBrainAdapter {
    constructor(openaiConfig) {
        this.aiBrainService = new ai_brain_service_1.AIBrainService(openaiConfig);
    }
    async processText(input, sessionId) {
        try {
            if (!this.sessionExists(sessionId)) {
                this.aiBrainService.startSession(sessionId);
            }
            const response = await this.aiBrainService.processInput(input, sessionId);
            return response;
        }
        catch (error) {
            console.error('Error processing text with AI Brain:', error);
            throw error;
        }
    }
    getSessionContext(sessionId) {
        try {
            return this.aiBrainService.getContext(sessionId);
        }
        catch (error) {
            console.error('Error getting session context from AI Brain:', error);
            return null;
        }
    }
    sessionExists(sessionId) {
        try {
            const context = this.aiBrainService.getContext(sessionId);
            return context !== null;
        }
        catch {
            return false;
        }
    }
    startSession(sessionId) {
        return this.aiBrainService.startSession(sessionId);
    }
    endSession(sessionId) {
        try {
            this.aiBrainService.endSession(sessionId);
        }
        catch (error) {
            console.error('Error ending session in AI Brain:', error);
        }
    }
}
exports.AIBrainAdapter = AIBrainAdapter;
//# sourceMappingURL=AIBrainAdapter.js.map