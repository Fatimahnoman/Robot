export declare class PromptEngine {
    private systemPrompt;
    constructor(systemPrompt?: string);
    constructPrompt(userInput: string, conversationHistory: Array<{
        role: 'user' | 'assistant';
        content: string;
    }>): Array<{
        role: 'system' | 'user' | 'assistant';
        content: string;
    }>;
    updateSystemPrompt(prompt: string): void;
    validateForTTS(text: string): string;
}
//# sourceMappingURL=prompt-engine.service.d.ts.map