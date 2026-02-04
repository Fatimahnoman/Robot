// backend/voice_pipeline/services/voice-io-orchestrator.service.ts
import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';
import { STTServiceImplementation } from './stt-service.service';
import { TTSServiceImplementation } from './tts-service.service';
import { LipSyncGeneratorImplementation } from './lip-sync-generator.service';
import { AudioStreamManager } from './audio-stream-manager.service';
import { STTConfig, STTResult } from '../interfaces/stt-service.interface';
import { TTSRequest, TTSResponse, VoiceParameters } from '../interfaces/tts-service.interface';
import { LipSyncData } from '../interfaces/lip-sync-generator.interface';
import { AudioStream } from '../interfaces/audio-stream.interface';
import { AUDIO_CONSTANTS } from '../utils/audio-constants';

export interface VoiceIOConfig {
  stt: STTConfig;
  tts: {
    apiKey: string;
    model?: string;
    voiceId?: string;
    speed?: number;
    pitch?: number;
    responseFormat?: 'mp3' | 'opus' | 'aac' | 'flac';
    temperature?: number;
  };
  defaultVoiceParams?: VoiceParameters;
}

export interface VoiceIOResponse {
  audioStream: AudioStream;
  lipSyncData: LipSyncData;
}

export class VoiceIOService extends EventEmitter {
  private sttService: STTServiceImplementation;
  private ttsService: TTSServiceImplementation;
  private lipSyncGenerator: LipSyncGeneratorImplementation;
  private audioStreamManager: AudioStreamManager;
  private activeSessions: Map<string, Date> = new Map();
  private defaultVoiceParams: VoiceParameters;

  constructor(config: VoiceIOConfig) {
    super();

    this.sttService = new STTServiceImplementation(config.stt);
    this.ttsService = new TTSServiceImplementation(config.tts);
    this.lipSyncGenerator = new LipSyncGeneratorImplementation();
    this.audioStreamManager = new AudioStreamManager();

    // Set default voice parameters
    this.defaultVoiceParams = config.defaultVoiceParams || {
      voiceId: config.tts.voiceId || 'alloy',
      speed: config.tts.speed || 1.0,
      pitch: config.tts.pitch || 1.0,
      emphasis: {
        volume: 0.8,
        rate: 1.0,
        pitch: 1.0
      }
    };
  }

  /**
   * Processes audio input to text (STT)
   */
  async processAudioInput(audioStream: AudioStream, sessionId: string): Promise<STTResult> {
    // Ensure session exists
    if (!this.activeSessions.has(sessionId)) {
      throw new Error(`Session with ID ${sessionId} does not exist`);
    }

    this.emit('audioInputProcessing', sessionId, audioStream);

    try {
      // Process the audio through STT
      const result = await this.sttService.transcribe(audioStream);

      this.emit('audioInputProcessed', sessionId, result);

      return result;
    } catch (error) {
      this.emit('audioInputError', sessionId, error);
      throw error;
    }
  }

  /**
   * Processes text to speech with lip-sync data (TTS + Lip-sync)
   */
  async processTextToSpeech(ttsRequest: TTSRequest): Promise<VoiceIOResponse> {
    this.emit('textToSpeechProcessing', ttsRequest.sessionId, ttsRequest.text);

    try {
      // Generate speech from text
      const ttsResponse: TTSResponse = await this.ttsService.synthesize(ttsRequest);

      // Generate lip-sync data from the audio
      const lipSyncData: LipSyncData = await this.lipSyncGenerator.generateFromAudio(ttsResponse.audioStream);

      const response: VoiceIOResponse = {
        audioStream: ttsResponse.audioStream,
        lipSyncData
      };

      this.emit('textToSpeechProcessed', ttsRequest.sessionId, response);

      return response;
    } catch (error) {
      this.emit('textToSpeechError', ttsRequest.sessionId, error);
      throw error;
    }
  }

  /**
   * Converts text to speech only (without lip-sync)
   */
  async textToSpeech(text: string, voiceParams?: VoiceParameters, sessionId?: string): Promise<TTSResponse> {
    const params = voiceParams || this.defaultVoiceParams;
    const actualSessionId = sessionId || `tts_session_${Date.now()}`;

    const request: TTSRequest = {
      text,
      voiceId: params.voiceId,
      speed: params.speed,
      pitch: params.pitch,
      emphasis: params.emphasis,
      sessionId: actualSessionId,
      model: this.ttsService['defaultConfig'].model,
      responseFormat: this.ttsService['defaultConfig'].responseFormat,
      temperature: this.ttsService['defaultConfig'].temperature,
      apiKey: this.ttsService['defaultConfig'].apiKey
    };

    return this.ttsService.synthesize(request);
  }

  /**
   * Gets lip-sync data for text
   */
  async getLipSyncData(text: string, voiceParams?: VoiceParameters): Promise<LipSyncData> {
    const params = voiceParams || this.defaultVoiceParams;

    // Generate lip-sync data from text
    return this.lipSyncGenerator.generateFromText(text, params);
  }

  /**
   * Starts a conversation session
   */
  startConversationSession(sessionId?: string): string {
    const id = sessionId || uuidv4();
    this.activeSessions.set(id, new Date());

    this.emit('conversationSessionStarted', id);

    return id;
  }

  /**
   * Ends a conversation session
   */
  endConversationSession(sessionId: string): void {
    if (this.activeSessions.has(sessionId)) {
      this.activeSessions.delete(sessionId);

      // Clean up any associated audio streams
      this.audioStreamManager.cleanupStream(sessionId);

      this.emit('conversationSessionEnded', sessionId);
    }
  }

  /**
   * Creates an audio stream for recording
   */
  createAudioStream(sampleRate: number = AUDIO_CONSTANTS.TARGET_SAMPLE_RATE): AudioStream {
    return this.audioStreamManager.createAudioStream({
      sampleRate,
      channels: AUDIO_CONSTANTS.DEFAULT_CHANNELS,
      bitDepth: AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH,
      format: 'pcm_s16le'
    });
  }

  /**
   * Adds audio data to a stream
   */
  addAudioData(streamId: string, buffer: Buffer): void {
    this.audioStreamManager.addAudioData(streamId, buffer);
  }

  /**
   * Gets an audio stream
   */
  getAudioStream(streamId: string): AudioStream | undefined {
    return this.audioStreamManager.getAudioStream(streamId);
  }

  /**
   * Checks if a session is active
   */
  isSessionActive(sessionId: string): boolean {
    return this.activeSessions.has(sessionId);
  }

  /**
   * Gets active sessions
   */
  getActiveSessions(): string[] {
    return Array.from(this.activeSessions.keys());
  }

  /**
   * Gets the STT service instance
   */
  getSTTService(): STTServiceImplementation {
    return this.sttService;
  }

  /**
   * Gets the TTS service instance
   */
  getTTSService(): TTSServiceImplementation {
    return this.ttsService;
  }

  /**
   * Gets the lip-sync generator instance
   */
  getLipSyncGenerator(): LipSyncGeneratorImplementation {
    return this.lipSyncGenerator;
  }

  /**
   * Gets the audio stream manager instance
   */
  getAudioStreamManager(): AudioStreamManager {
    return this.audioStreamManager;
  }

  /**
   * Cleans up resources
   */
  cleanup(): void {
    this.audioStreamManager.cleanupAll();
    this.activeSessions.clear();

    this.emit('serviceCleanedUp');
  }
}