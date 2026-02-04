// src/services/prompt-engine.service.ts
export class PromptEngine {
  private systemPrompt: string;

  constructor(systemPrompt?: string) {
    this.systemPrompt = systemPrompt || `You are an AI assistant for a humanoid robot. Respond naturally and conversationally to the user's input. Keep responses concise and appropriate for text-to-speech conversion. Be helpful, friendly, and engaging.`;
  }

  /**
   * Constructs a prompt with system message and conversation history
   */
  constructPrompt(userInput: string, conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> {
    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [];

    // Add system prompt
    messages.push({ role: 'system', content: this.systemPrompt });

    // Add conversation history
    for (const turn of conversationHistory) {
      messages.push({ role: turn.role, content: turn.content });
    }

    // Add current user input
    messages.push({ role: 'user', content: userInput });

    return messages;
  }

  /**
   * Updates the system prompt
   */
  updateSystemPrompt(prompt: string): void {
    this.systemPrompt = prompt;
  }

  /**
   * Validates that the output is suitable for TTS
   */
  validateForTTS(text: string): string {
    // Remove any special characters that might cause issues with TTS
    // Keep letters, numbers, spaces, and common punctuation
    let cleanedText = text.replace(/[*_~`\\]/g, '');

    // Ensure the text is not too long for TTS
    if (cleanedText.length > 500) {
      cleanedText = cleanedText.substring(0, 500);

      // Try to break at sentence boundary if possible
      const lastSentence = cleanedText.lastIndexOf('.');
      if (lastSentence > 300) {
        cleanedText = cleanedText.substring(0, lastSentence + 1);
      }
    }

    return cleanedText.trim();
  }
}