"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptEngine = void 0;
class PromptEngine {
    constructor(systemPrompt) {
        this.systemPrompt = systemPrompt || `You are an AI assistant for a humanoid robot. Respond naturally and conversationally to the user's input. Keep responses concise and appropriate for text-to-speech conversion. Be helpful, friendly, and engaging.`;
    }
    constructPrompt(userInput, conversationHistory) {
        const messages = [];
        messages.push({ role: 'system', content: this.systemPrompt });
        for (const turn of conversationHistory) {
            messages.push({ role: turn.role, content: turn.content });
        }
        messages.push({ role: 'user', content: userInput });
        return messages;
    }
    updateSystemPrompt(prompt) {
        this.systemPrompt = prompt;
    }
    validateForTTS(text) {
        let cleanedText = text.replace(/[*_~`\\]/g, '');
        if (cleanedText.length > 500) {
            cleanedText = cleanedText.substring(0, 500);
            const lastSentence = cleanedText.lastIndexOf('.');
            if (lastSentence > 300) {
                cleanedText = cleanedText.substring(0, lastSentence + 1);
            }
        }
        return cleanedText.trim();
    }
}
exports.PromptEngine = PromptEngine;
//# sourceMappingURL=prompt-engine.service.js.map