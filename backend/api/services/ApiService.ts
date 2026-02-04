// backend/api/services/ApiService.ts
import { SessionManager } from './SessionManager';
import { AIBrainAdapter } from './AIBrainAdapter';
import { VoicePipelineAdapter } from './VoicePipelineAdapter';
import { OpenAIConfig } from '../../ai_brain/src/interfaces/ai-brain.interface';
import { VoiceIOConfig } from '../../voice_pipeline/services/voice-io-orchestrator.service';
import { AudioStream } from '../../voice_pipeline/interfaces/audio-stream.interface';
import { STTResult } from '../../voice_pipeline/interfaces/stt-service.interface';
import { VoiceParameters } from '../../voice_pipeline/interfaces/tts-service.interface';

export interface ListenResponse {
  sessionId: string;
  transcription?: string;
  response: string;
  confidence?: number;
  context: {
    turns: number;
    lastInteraction: string;
  };
  audioMetadata?: {
    duration: number;
    format: string;
    size: number;
  };
}

export interface RespondResponse {
  sessionId: string;
  response: string;
  confidence?: number;
  context: {
    turns: number;
    lastInteraction: string;
  };
}

export interface SpeakResponse {
  audioBuffer: Buffer;
  lipSyncData?: any; // Lip-sync data for frontend animation
}

export class ApiService {
  private sessionManager: SessionManager;
  private aiBrainAdapter: AIBrainAdapter;
  private voicePipelineAdapter: VoicePipelineAdapter;

  constructor(
    sessionManager: SessionManager,
    aiBrainConfig: OpenAIConfig,
    voiceConfig: VoiceIOConfig
  ) {
    this.sessionManager = sessionManager;
    this.aiBrainAdapter = new AIBrainAdapter(aiBrainConfig);
    this.voicePipelineAdapter = new VoicePipelineAdapter(voiceConfig);
  }

  /**
   * Processes listen requests (audio or text input)
   */
  async processListen(
    input: string | AudioStream,
    sessionId?: string
  ): Promise<ListenResponse> {
    try {
      // Create or validate session
      let actualSessionId = sessionId;
      if (!actualSessionId) {
        actualSessionId = this.sessionManager.createSession().id;
      } else {
        const existingSession = this.sessionManager.getSession(actualSessionId);
        if (!existingSession) {
          actualSessionId = this.sessionManager.createSession().id;
        }
      }

      let response: string;
      let transcription: string | undefined;
      let confidence: number | undefined;
      let audioMetadata: any | undefined;

      if (typeof input === 'string') {
        // Text input - process through AI Brain
        response = await this.aiBrainAdapter.processText(input, actualSessionId);

        // Add to session context
        this.sessionManager.addConversationTurn(actualSessionId, {
          role: 'user',
          content: input
        });
        this.sessionManager.addConversationTurn(actualSessionId, {
          role: 'assistant',
          content: response
        });
      } else {
        // Audio input - process through STT then AI Brain
        const sttResult = await this.voicePipelineAdapter.processAudioSTT(input, actualSessionId);
        transcription = sttResult.transcription;
        confidence = sttResult.confidence;
        audioMetadata = {
          duration: sttResult.audioMetrics.duration,
          format: input.format.container,
          size: input.buffer.length
        };

        // Process the transcription through AI Brain
        response = await this.aiBrainAdapter.processText(transcription, actualSessionId);

        // Add to session context
        this.sessionManager.addConversationTurn(actualSessionId, {
          role: 'user',
          content: transcription
        });
        this.sessionManager.addConversationTurn(actualSessionId, {
          role: 'assistant',
          content: response
        });
      }

      // Get session context
      const session = this.sessionManager.getSession(actualSessionId);

      return {
        sessionId: actualSessionId,
        transcription,
        response,
        confidence,
        context: {
          turns: session?.context.turns.length || 0,
          lastInteraction: session?.lastActive.toISOString() || new Date().toISOString()
        },
        audioMetadata
      };
    } catch (error) {
      console.error('Error in processListen:', error);
      throw error;
    }
  }

  /**
   * Processes respond requests (text input only)
   */
  async processRespond(input: string, sessionId: string): Promise<RespondResponse> {
    try {
      // Validate session exists
      const session = this.sessionManager.getSession(sessionId);
      if (!session) {
        throw new Error('Session not found or expired');
      }

      // Process through AI Brain
      const response = await this.aiBrainAdapter.processText(input, sessionId);

      // Add to session context
      this.sessionManager.addConversationTurn(sessionId, {
        role: 'user',
        content: input
      });
      this.sessionManager.addConversationTurn(sessionId, {
        role: 'assistant',
        content: response
      });

      // Get updated session context
      const updatedSession = this.sessionManager.getSession(sessionId);

      return {
        sessionId,
        response,
        context: {
          turns: updatedSession?.context.turns.length || 0,
          lastInteraction: updatedSession?.lastActive.toISOString() || new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Error in processRespond:', error);
      throw error;
    }
  }

  /**
   * Processes speak requests (text to speech)
   */
  async processSpeak(
    text: string,
    voiceParams?: VoiceParameters,
    sessionId?: string
  ): Promise<SpeakResponse> {
    try {
      // Generate audio from text
      const audioBuffer = await this.voicePipelineAdapter.processTextTTS(text, voiceParams, sessionId);

      // Generate lip-sync data
      const lipSyncData = await this.voicePipelineAdapter.generateLipSyncData(text, voiceParams);

      return {
        audioBuffer,
        lipSyncData
      };
    } catch (error) {
      console.error('Error in processSpeak:', error);
      throw error;
    }
  }

  /**
   * Gets session information
   */
  getSessionInfo(sessionId: string) {
    return this.sessionManager.getSession(sessionId);
  }

  /**
   * Deletes a session
   */
  deleteSession(sessionId: string) {
    // Clean up session in all adapters
    this.aiBrainAdapter.endSession(sessionId);
    this.voicePipelineAdapter.endConversationSession(sessionId);

    // Delete from session manager
    return this.sessionManager.deleteSession(sessionId);
  }
}