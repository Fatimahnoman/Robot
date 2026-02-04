// backend/voice_pipeline/services/ai-brain-integration.service.ts
import { AIBrainService } from '../../ai_brain/src/services/ai-brain.service';
import { VoiceIOService, VoiceIOConfig } from './voice-io-orchestrator.service';
import { AudioStream } from '../interfaces/audio-stream.interface';
import { STTResult } from '../interfaces/stt-service.interface';
import { VoiceIOResponse } from './voice-io-orchestrator.service';

export interface VoiceAIIntegrationConfig {
  voiceIO: VoiceIOConfig;
  aiBrain: {
    openaiConfig: any; // Using any to match the AIBrainService constructor
    sessionTimeoutMs?: number;
  };
}

export class VoiceAIIntegrationService {
  private aiBrainService: AIBrainService;
  private voiceIOService: VoiceIOService;
  private sessionMappings: Map<string, string> = new Map(); // Maps voice session to AI session

  constructor(config: VoiceAIIntegrationConfig) {
    this.aiBrainService = new AIBrainService(
      config.aiBrain.openaiConfig,
      config.aiBrain.sessionTimeoutMs
    );

    this.voiceIOService = new VoiceIOService(config.voiceIO);
  }

  /**
   * Processes voice input through STT -> AI Brain -> TTS -> voice output
   */
  async processVoiceConversation(audioStream: AudioStream, voiceSessionId: string): Promise<VoiceIOResponse> {
    // Ensure voice session exists
    if (!this.voiceIOService.isSessionActive(voiceSessionId)) {
      this.voiceIOService.startConversationSession(voiceSessionId);
    }

    // Get or create corresponding AI session
    let aiSessionId = this.sessionMappings.get(voiceSessionId);
    if (!aiSessionId) {
      aiSessionId = this.aiBrainService.startSession();
      this.sessionMappings.set(voiceSessionId, aiSessionId);
    }

    // Step 1: Convert voice to text using STT
    const sttResult: STTResult = await this.voiceIOService.processAudioInput(audioStream, voiceSessionId);

    // Step 2: Process text through AI Brain
    const aiResponse: string = await this.aiBrainService.processInput(sttResult.transcription, aiSessionId);

    // Step 3: Convert AI response to voice using TTS
    const voiceResponse: VoiceIOResponse = await this.voiceIOService.processTextToSpeech({
      text: aiResponse,
      voiceId: 'alloy',
      speed: 1.0,
      pitch: 1.0,
      emphasis: { volume: 0.8, rate: 1.0, pitch: 1.0 },
      sessionId: voiceSessionId,
      apiKey: this.voiceIOService.getTTSService()['defaultConfig'].apiKey
    });

    return voiceResponse;
  }

  /**
   * Processes voice input and returns only the AI text response
   */
  async processVoiceInput(audioStream: AudioStream, voiceSessionId: string): Promise<string> {
    // Ensure voice session exists
    if (!this.voiceIOService.isSessionActive(voiceSessionId)) {
      this.voiceIOService.startConversationSession(voiceSessionId);
    }

    // Get or create corresponding AI session
    let aiSessionId = this.sessionMappings.get(voiceSessionId);
    if (!aiSessionId) {
      aiSessionId = this.aiBrainService.startSession();
      this.sessionMappings.set(voiceSessionId, aiSessionId);
    }

    // Convert voice to text using STT
    const sttResult: STTResult = await this.voiceIOService.processAudioInput(audioStream, voiceSessionId);

    // Process text through AI Brain
    const aiResponse: string = await this.aiBrainService.processInput(sttResult.transcription, aiSessionId);

    return aiResponse;
  }

  /**
   * Converts text response to voice with lip-sync data
   */
  async convertTextToVoice(text: string, voiceSessionId: string): Promise<VoiceIOResponse> {
    // Ensure voice session exists
    if (!this.voiceIOService.isSessionActive(voiceSessionId)) {
      this.voiceIOService.startConversationSession(voiceSessionId);
    }

    // Convert text to voice using TTS
    const voiceResponse: VoiceIOResponse = await this.voiceIOService.processTextToSpeech({
      text,
      voiceId: 'alloy',
      speed: 1.0,
      pitch: 1.0,
      emphasis: { volume: 0.8, rate: 1.0, pitch: 1.0 },
      sessionId: voiceSessionId,
      apiKey: this.voiceIOService.getTTSService()['defaultConfig'].apiKey
    });

    return voiceResponse;
  }

  /**
   * Starts a synchronized voice and AI session
   */
  startSynchronizedSession(voiceSessionId?: string): { voiceSessionId: string; aiSessionId: string } {
    const actualVoiceSessionId = voiceSessionId || this.voiceIOService.startConversationSession();
    const aiSessionId = this.aiBrainService.startSession();

    this.sessionMappings.set(actualVoiceSessionId, aiSessionId);

    return {
      voiceSessionId: actualVoiceSessionId,
      aiSessionId
    };
  }

  /**
   * Ends a synchronized session
   */
  endSynchronizedSession(voiceSessionId: string): void {
    // End voice session
    this.voiceIOService.endConversationSession(voiceSessionId);

    // End corresponding AI session
    const aiSessionId = this.sessionMappings.get(voiceSessionId);
    if (aiSessionId) {
      // Note: AIBrainService doesn't have an endSession method, so we just remove the mapping
      this.sessionMappings.delete(voiceSessionId);
    }
  }

  /**
   * Gets the AI Brain service instance
   */
  getAIBrainService(): AIBrainService {
    return this.aiBrainService;
  }

  /**
   * Gets the Voice IO service instance
   */
  getVoiceIOService(): VoiceIOService {
    return this.voiceIOService;
  }

  /**
   * Gets session mapping information
   */
  getSessionMapping(voiceSessionId: string): string | undefined {
    return this.sessionMappings.get(voiceSessionId);
  }

  /**
   * Gets all session mappings
   */
  getAllSessionMappings(): Map<string, string> {
    return new Map(this.sessionMappings);
  }

  /**
   * Cleans up resources
   */
  cleanup(): void {
    this.voiceIOService.cleanup();
    this.sessionMappings.clear();
  }
}