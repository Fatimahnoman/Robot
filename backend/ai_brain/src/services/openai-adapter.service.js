"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAIAdapter = void 0;
const openai_1 = __importDefault(require("openai"));
class OpenAIAdapter {
    constructor(config) {
        this.openai = new openai_1.default({
            apiKey: config.apiKey,
            baseURL: "https://openrouter.ai/api/v1"
        });
        this.model = config.model || 'openai/gpt-3.5-turbo';
        this.maxTokens = config.maxTokens || 500;
        this.temperature = config.temperature || 0.7;
    }
    async generateResponse(messages, retries = 3) {
        try {
            const response = await this.openai.chat.completions.create({
                model: this.model,
                messages,
                max_tokens: this.maxTokens,
                temperature: this.temperature,
            });
            const content = response.choices[0]?.message?.content;
            if (!content) {
                throw new Error('No content received from OpenAI');
            }
            return content.trim();
        }
        catch (error) {
            if (retries > 0 && this.shouldRetry(error)) {
                await this.delay(Math.pow(2, 3 - retries) * 1000);
                return this.generateResponse(messages, retries - 1);
            }
            console.error('OpenAI API error:', error);
            throw error;
        }
    }
    shouldRetry(error) {
        if (error instanceof openai_1.default.APIError) {
            return [429, 500, 502, 503, 504].includes(error.status);
        }
        if (error.code === 'ECONNRESET' || error.code === 'ENOTFOUND') {
            return true;
        }
        return false;
    }
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
exports.OpenAIAdapter = OpenAIAdapter;
//# sourceMappingURL=openai-adapter.service.js.map