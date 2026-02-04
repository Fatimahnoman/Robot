import { OpenAIConfig } from '../interfaces/ai-brain.interface';
export declare class OpenAIAdapter {
    private openai;
    private readonly model;
    private readonly maxTokens;
    private readonly temperature;
    constructor(config: OpenAIConfig);
    generateResponse(messages: Array<{
        role: 'system' | 'user' | 'assistant';
        content: string;
    }>, retries?: number): Promise<string>;
    private shouldRetry;
    private delay;
}
//# sourceMappingURL=openai-adapter.service.d.ts.map