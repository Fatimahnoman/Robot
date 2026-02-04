// src/services/openai-adapter.service.ts
import OpenAI from 'openai';
import { OpenAIConfig } from '../interfaces/ai-brain.interface';

export class OpenAIAdapter {
  private openai: OpenAI;
  private readonly model: string;
  private readonly maxTokens: number;
  private readonly temperature: number;

  constructor(config: OpenAIConfig) {
    this.openai = new OpenAI({
      apiKey: config.apiKey,
      baseURL: "https://openrouter.ai/api/v1"
    });
    this.model = config.model || 'openai/gpt-3.5-turbo'; // Updated for OpenRouter
    this.maxTokens = config.maxTokens || 500;
    this.temperature = config.temperature || 0.7;
  }

  /**
   * Calls the OpenAI API to generate a response based on the provided messages
   */
  async generateResponse(
    messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
    retries: number = 3
  ): Promise<string> {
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
    } catch (error: any) {
      if (retries > 0 && this.shouldRetry(error)) {
        // Exponential backoff
        await this.delay(Math.pow(2, 3 - retries) * 1000);
        return this.generateResponse(messages, retries - 1);
      }

      console.error('OpenAI API error:', error);
      throw error;
    }
  }

  /**
   * Determines if the error is retryable
   */
  private shouldRetry(error: any): boolean {
    // Retry on network errors, rate limit errors, or server errors
    if (error instanceof OpenAI.APIError) {
      return [429, 500, 502, 503, 504].includes(error.status);
    }

    // Retry on network errors
    if (error.code === 'ECONNRESET' || error.code === 'ENOTFOUND') {
      return true;
    }

    return false;
  }

  /**
   * Simple delay function for exponential backoff
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}