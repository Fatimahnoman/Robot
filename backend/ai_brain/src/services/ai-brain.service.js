"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIBrainService = void 0;
const context_manager_service_1 = require("./context-manager.service");
const openai_adapter_service_1 = require("./openai-adapter.service");
const prompt_engine_service_1 = require("./prompt-engine.service");
class AIBrainService {
    constructor(openaiConfig, sessionTimeoutMs) {
        this.contextManager = new context_manager_service_1.ContextManager(sessionTimeoutMs);
        this.openaiAdapter = new openai_adapter_service_1.OpenAIAdapter(openaiConfig);
        this.promptEngine = new prompt_engine_service_1.PromptEngine();
    }
    async processInput(input, sessionId) {
        if (!input || input.trim().length === 0) {
            throw new Error('Input cannot be empty');
        }
        let session = this.contextManager.getSession(sessionId);
        if (!session) {
            sessionId = this.contextManager.createSession(sessionId);
            session = this.contextManager.getSession(sessionId);
        }
        this.contextManager.addTurnToSession(sessionId, {
            role: 'user',
            content: input
        });
        const conversationHistory = session.getRecentTurns(5).map(turn => ({
            role: turn.role,
            content: turn.content
        }));
        const messages = this.promptEngine.constructPrompt(input, conversationHistory);
        try {
            let response = await this.openaiAdapter.generateResponse(messages);
            response = this.promptEngine.validateForTTS(response);
            this.contextManager.addTurnToSession(sessionId, {
                role: 'assistant',
                content: response
            });
            return response;
        }
        catch (error) {
            console.error('Error processing input:', error);
            const fallbackResponse = "I'm sorry, I'm having trouble connecting right now. Could you repeat that?";
            this.contextManager.addTurnToSession(sessionId, {
                role: 'assistant',
                content: fallbackResponse
            });
            return fallbackResponse;
        }
    }
    startSession(sessionId) {
        return this.contextManager.createSession(sessionId);
    }
    endSession(sessionId) {
        this.contextManager.endSession(sessionId);
    }
    getContext(sessionId) {
        return this.contextManager.getContext(sessionId);
    }
}
exports.AIBrainService = AIBrainService;
//# sourceMappingURL=ai-brain.service.js.map