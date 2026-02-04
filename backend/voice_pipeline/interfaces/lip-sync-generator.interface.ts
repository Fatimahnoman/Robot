// src/interfaces/voice-io/lip-sync-generator.interface.ts
import { AudioStream } from './audio-stream.interface';
import { VoiceParameters } from './tts-service.interface';

export interface PhonemeFrame {
  phoneme: string;
  startTime: number; // in milliseconds
  endTime: number;   // in milliseconds
  intensity: number; // 0.0 to 1.0
}

export interface VisemeFrame {
  viseme: string;
  startTime: number; // in milliseconds
  endTime: number;   // in milliseconds
  intensity: number; // 0.0 to 1.0
}

export interface LipSyncData {
  phonemes: PhonemeFrame[];
  visemes: VisemeFrame[];
  durationMs: number;
  frameRate: number;
}

export interface LipSyncConfig {
  frameRate: number; // frames per second (typically 15-60)
  visemeMapping: Record<string, string>; // phoneme to viseme mapping
  intensityThreshold: number; // minimum intensity to include
}

export interface LipSyncGenerator {
  generateFromAudio(audioStream: AudioStream): Promise<LipSyncData>;
  generateFromText(text: string, voiceParams: VoiceParameters): Promise<LipSyncData>;
  generateFromTTSResponse(ttsResponse: any): Promise<LipSyncData>;
  getSupportedVisemes(): string[];
  validateLipSyncData(data: LipSyncData): boolean;
  getConfig(): LipSyncConfig;
  updateConfig(config: Partial<LipSyncConfig>): void;
}