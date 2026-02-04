// backend/api/services/AIBrainAdapter.ts
import { AIBrainService } from '../../ai_brain/src/services/ai-brain.service';
import { OpenAIConfig } from '../../ai_brain/src/interfaces/ai-brain.interface';

export class AIBrainAdapter {
  private aiBrainService: AIBrainService;

  constructor(openaiConfig: OpenAIConfig) {
    this.aiBrainService = new AIBrainService(openaiConfig);
  }

  /**
   * Processes text input through the AI Brain service
   */
  async processText(input: string, sessionId: string): Promise<string> {
    try {
      // Start a session if it doesn't exist
      if (!this.sessionExists(sessionId)) {
        this.aiBrainService.startSession(sessionId);
      }

      // Process the input through the AI Brain
      const response = await this.aiBrainService.processInput(input, sessionId);
      return response;
    } catch (error) {
      console.error('Error processing text with AI Brain:', error);
      throw error;
    }
  }

  /**
   * Gets conversation context for a session
   */
  getSessionContext(sessionId: string) {
    try {
      return this.aiBrainService.getContext(sessionId);
    } catch (error) {
      console.error('Error getting session context from AI Brain:', error);
      return null;
    }
  }

  /**
   * Checks if a session exists in the AI Brain service
   */
  private sessionExists(sessionId: string): boolean {
    try {
      const context = this.aiBrainService.getContext(sessionId);
      return context !== null;
    } catch {
      return false;
    }
  }

  /**
   * Starts a new session in the AI Brain service
   */
  startSession(sessionId?: string): string {
    return this.aiBrainService.startSession(sessionId);
  }

  /**
   * Ends a session in the AI Brain service
   */
  endSession(sessionId: string): void {
    try {
      this.aiBrainService.endSession(sessionId);
    } catch (error) {
      console.error('Error ending session in AI Brain:', error);
    }
  }
}