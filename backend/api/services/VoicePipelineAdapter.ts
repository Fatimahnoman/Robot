// backend/api/services/VoicePipelineAdapter.ts
import { VoiceIOService, VoiceIOConfig } from '../../voice_pipeline/services/voice-io-orchestrator.service';
import { AudioStream } from '../../voice_pipeline/interfaces/audio-stream.interface';
import { STTResult } from '../../voice_pipeline/interfaces/stt-service.interface';
import { TTSRequest, VoiceParameters } from '../../voice_pipeline/interfaces/tts-service.interface';
import { LipSyncData } from '../../voice_pipeline/interfaces/lip-sync-generator.interface';
import { readFileSync } from 'fs';
import { join } from 'path';

export class VoicePipelineAdapter {
  private voiceIOService: VoiceIOService;

  constructor(voiceIOConfig: VoiceIOConfig) {
    this.voiceIOService = new VoiceIOService(voiceIOConfig);
  }

  /**
   * Processes audio stream through STT
   */
  async processAudioSTT(audioStream: AudioStream, sessionId: string): Promise<STTResult> {
    try {
      // Start a session if it doesn't exist
      if (!this.voiceIOService.isSessionActive(sessionId)) {
        this.voiceIOService.startConversationSession(sessionId);
      }

      // Process the audio through STT
      const result = await this.voiceIOService.processAudioInput(audioStream, sessionId);
      return result;
    } catch (error) {
      console.error('Error processing audio with STT:', error);
      throw error;
    }
  }

  /**
   * Processes text through TTS to generate audio
   */
  async processTextTTS(text: string, voiceParams?: VoiceParameters, sessionId?: string): Promise<Buffer> {
    try {
      const actualSessionId = sessionId || `tts_session_${Date.now()}`;

      // Start a session if it doesn't exist
      if (!this.voiceIOService.isSessionActive(actualSessionId)) {
        this.voiceIOService.startConversationSession(actualSessionId);
      }

      // Process the text through TTS
      const response = await this.voiceIOService.textToSpeech(text, voiceParams, actualSessionId);

      // Return the audio buffer
      return response.audioStream.buffer;
    } catch (error) {
      console.error('Error processing text with TTS:', error);
      throw error;
    }
  }

  /**
   * Generates lip-sync data from text
   */
  async generateLipSyncData(text: string, voiceParams?: VoiceParameters): Promise<LipSyncData> {
    try {
      // Generate lip-sync data from text
      const lipSyncData = await this.voiceIOService.getLipSyncData(text, voiceParams || undefined);
      return lipSyncData;
    } catch (error) {
      console.error('Error generating lip-sync data:', error);
      throw error;
    }
  }

  /**
   * Creates an audio stream from a file path
   */
  createAudioStreamFromFile(filePath: string, sessionId: string): AudioStream {
    const buffer = readFileSync(filePath);

    return {
      streamId: sessionId,
      format: {
        codec: 'pcm_s16le',
        container: 'wav',
        sampleRate: 22050,
        channels: 1,
        bitDepth: 16
      },
      sampleRate: 22050,
      channels: 1,
      bitsPerSample: 16,
      buffer,
      timestamp: new Date()
    };
  }

  /**
   * Creates an audio stream from a buffer
   */
  createAudioStreamFromBuffer(buffer: Buffer, sessionId: string): AudioStream {
    return {
      streamId: sessionId,
      format: {
        codec: 'pcm_s16le',
        container: 'wav',
        sampleRate: 22050,
        channels: 1,
        bitDepth: 16
      },
      sampleRate: 22050,
      channels: 1,
      bitsPerSample: 16,
      buffer,
      timestamp: new Date()
    };
  }

  /**
   * Checks if a session is active
   */
  isSessionActive(sessionId: string): boolean {
    return this.voiceIOService.isSessionActive(sessionId);
  }

  /**
   * Starts a conversation session
   */
  startConversationSession(sessionId?: string): string {
    return this.voiceIOService.startConversationSession(sessionId);
  }

  /**
   * Ends a conversation session
   */
  endConversationSession(sessionId: string): void {
    this.voiceIOService.endConversationSession(sessionId);
  }
}