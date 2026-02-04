// backend/voice_pipeline/interfaces/audio-stream.interface.ts
export interface AudioStream {
  streamId: string;
  format: AudioFormat;
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
  buffer: Buffer;
  timestamp: Date;
  durationMs?: number;
  metadata?: Record<string, any>;
}

export interface AudioFormat {
  codec: string;
  container: string;
  sampleRate: number;
  channels: number;
  bitDepth: number;
}

export interface AudioStreamConfig {
  sampleRate: number;
  channels: number;
  bitDepth: number;
  format: string;
  deviceId?: string;
}

export interface AudioQualityMetrics {
  qualityScore: number;
  isUsable: boolean;
  issues: string[];
  volumeLevel: number;
  noiseLevel: number;
  duration: number;
}

export interface AudioChunk {
  buffer: Buffer;
  timestamp: Date;
  sequenceNumber: number;
  durationMs: number;
}