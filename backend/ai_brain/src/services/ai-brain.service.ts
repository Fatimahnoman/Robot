// src/services/ai-brain.service.ts
import { AIBrain, OpenAIConfig } from '../interfaces/ai-brain.interface';
import { ContextManager } from './context-manager.service';
import { OpenAIAdapter } from './openai-adapter.service';
import { PromptEngine } from './prompt-engine.service';

export class AIBrainService implements AIBrain {
  private contextManager: ContextManager;
  private openaiAdapter: OpenAIAdapter;
  private promptEngine: PromptEngine;

  constructor(openaiConfig: OpenAIConfig, sessionTimeoutMs?: number) {
    this.contextManager = new ContextManager(sessionTimeoutMs);
    this.openaiAdapter = new OpenAIAdapter(openaiConfig);
    this.promptEngine = new PromptEngine();
  }

  /**
   * Processes user input and returns an AI response
   */
  async processInput(input: string, sessionId: string): Promise<string> {
    // Validate input
    if (!input || input.trim().length === 0) {
      throw new Error('Input cannot be empty');
    }

    // Get or create session
    let session = this.contextManager.getSession(sessionId);
    if (!session) {
      sessionId = this.contextManager.createSession(sessionId);
      session = this.contextManager.getSession(sessionId)!;
    }

    // Add user input to session
    this.contextManager.addTurnToSession(sessionId, {
      role: 'user',
      content: input
    });

    // Get conversation history
    const conversationHistory = session.getRecentTurns(5).map(turn => ({
      role: turn.role,
      content: turn.content
    }));

    // Construct prompt with context
    const messages = this.promptEngine.constructPrompt(input, conversationHistory);

    try {
      // Generate response from OpenAI
      let response = await this.openaiAdapter.generateResponse(messages);

      // Validate response for TTS compatibility
      response = this.promptEngine.validateForTTS(response);

      // Add AI response to session
      this.contextManager.addTurnToSession(sessionId, {
        role: 'assistant',
        content: response
      });

      return response;
    } catch (error) {
      console.error('Error processing input:', error);

      // Return fallback response if API call fails
      const fallbackResponse = "I'm sorry, I'm having trouble connecting right now. Could you repeat that?";

      // Add fallback response to session
      this.contextManager.addTurnToSession(sessionId, {
        role: 'assistant',
        content: fallbackResponse
      });

      return fallbackResponse;
    }
  }

  /**
   * Starts a new session
   */
  startSession(sessionId?: string): string {
    return this.contextManager.createSession(sessionId);
  }

  /**
   * Ends a session
   */
  endSession(sessionId: string): void {
    this.contextManager.endSession(sessionId);
  }

  /**
   * Gets the conversation context for a session
   */
  getContext(sessionId: string): import('../interfaces/ai-brain.interface').ConversationContext | null {
    return this.contextManager.getContext(sessionId);
  }
}