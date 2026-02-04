// backend/voice_pipeline/services/audio-stream-manager.service.ts
import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';
import { AudioStream, AudioFormat, AudioStreamConfig, AudioQualityMetrics, AudioChunk } from '../interfaces/audio-stream.interface';
import { AudioBufferManager } from '../utils/audio-buffer-manager';
import { AudioQualityAssessment } from '../utils/audio-quality-assessment';
import { AUDIO_CONSTANTS } from '../utils/audio-constants';

export class AudioStreamManager extends EventEmitter {
  private streams: Map<string, AudioStream> = new Map();
  private bufferManagers: Map<string, AudioBufferManager> = new Map();
  private activeRecordings: Set<string> = new Set();

  constructor() {
    super();
  }

  /**
   * Creates a new audio stream
   */
  createAudioStream(config: AudioStreamConfig): AudioStream {
    const streamId = uuidv4();

    const audioStream: AudioStream = {
      streamId,
      format: {
        codec: config.format,
        container: 'raw',
        sampleRate: config.sampleRate,
        channels: config.channels,
        bitDepth: config.bitDepth
      },
      sampleRate: config.sampleRate,
      channels: config.channels,
      bitsPerSample: config.bitDepth,
      buffer: Buffer.alloc(0),
      timestamp: new Date(),
      metadata: {}
    };

    this.streams.set(streamId, audioStream);

    // Create buffer manager for this stream
    const bufferManager = new AudioBufferManager({
      chunkDurationMs: AUDIO_CONSTANTS.CHUNK_DURATION_MS,
      sampleRate: config.sampleRate
    });

    // Forward buffer manager events
    bufferManager.on('chunkReady', (chunk: AudioChunk) => {
      this.emit('audioChunkReady', streamId, chunk);
    });

    this.bufferManagers.set(streamId, bufferManager);

    return audioStream;
  }

  /**
   * Adds audio data to an existing stream
   */
  addAudioData(streamId: string, buffer: Buffer): void {
    const stream = this.streams.get(streamId);
    if (!stream) {
      throw new Error(`Stream with ID ${streamId} does not exist`);
    }

    // Update the stream buffer
    stream.buffer = Buffer.concat([stream.buffer, buffer]);
    stream.timestamp = new Date();

    // Process through buffer manager
    const bufferManager = this.bufferManagers.get(streamId);
    if (bufferManager) {
      bufferManager.addAudioData(buffer);
    }

    // Emit event for new audio data
    this.emit('audioDataAdded', streamId, buffer);
  }

  /**
   * Starts audio recording for a stream
   */
  startRecording(streamId: string): void {
    if (!this.streams.has(streamId)) {
      throw new Error(`Stream with ID ${streamId} does not exist`);
    }

    this.activeRecordings.add(streamId);
    this.emit('recordingStarted', streamId);
  }

  /**
   * Stops audio recording for a stream
   */
  stopRecording(streamId: string): void {
    if (!this.activeRecordings.has(streamId)) {
      throw new Error(`Recording for stream ID ${streamId} is not active`);
    }

    this.activeRecordings.delete(streamId);
    this.emit('recordingStopped', streamId);
  }

  /**
   * Gets an audio stream by ID
   */
  getAudioStream(streamId: string): AudioStream | undefined {
    return this.streams.get(streamId);
  }

  /**
   * Gets the next available audio chunk for a stream
   */
  getNextChunk(streamId: string): AudioChunk | null {
    const bufferManager = this.bufferManagers.get(streamId);
    if (!bufferManager) {
      return null;
    }
    return bufferManager.getNextChunk();
  }

  /**
   * Gets all available audio chunks for a stream
   */
  getAllChunks(streamId: string): AudioChunk[] {
    const bufferManager = this.bufferManagers.get(streamId);
    if (!bufferManager) {
      return [];
    }
    return bufferManager.getAllChunks();
  }

  /**
   * Assess audio quality of a buffer
   */
  assessAudioQuality(buffer: Buffer): AudioQualityMetrics {
    return AudioQualityAssessment.assessAudioQuality(buffer);
  }

  /**
   * Checks if audio quality is sufficient for processing
   */
  isQualitySufficient(buffer: Buffer): boolean {
    return AudioQualityAssessment.isQualitySufficient(buffer);
  }

  /**
   * Gets audio format detection
   */
  detectAudioFormat(buffer: Buffer): AudioFormat {
    // In a real implementation, this would analyze the buffer to detect format
    // For now, return a default format based on our constants
    return {
      codec: 'pcm_s16le',
      container: 'raw',
      sampleRate: AUDIO_CONSTANTS.TARGET_SAMPLE_RATE,
      channels: AUDIO_CONSTANTS.DEFAULT_CHANNELS,
      bitDepth: AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH
    };
  }

  /**
   * Starts real-time audio streaming
   */
  async startRealTimeStreaming(streamId: string, audioSource: any): Promise<void> {
    if (!this.streams.has(streamId)) {
      throw new Error(`Stream with ID ${streamId} does not exist`);
    }

    this.activeRecordings.add(streamId);

    // In a real implementation, this would connect to an audio input source
    // For now, we'll simulate by listening to an event emitter
    audioSource.on('data', (chunk: Buffer) => {
      this.addAudioData(streamId, chunk);
    });

    this.emit('streamingStarted', streamId);
  }

  /**
   * Gets stream statistics
   */
  getStreamStats(streamId: string): {
    bufferLength: number;
    durationMs: number;
    isRecording: boolean;
    qualityMetrics: AudioQualityMetrics | null;
  } | null {
    const stream = this.streams.get(streamId);
    if (!stream) {
      return null;
    }

    const bufferManager = this.bufferManagers.get(streamId);
    const stats = bufferManager ? bufferManager.getStats() : { bufferedTimeMs: 0 };

    return {
      bufferLength: stream.buffer.length,
      durationMs: stats.bufferedTimeMs,
      isRecording: this.activeRecordings.has(streamId),
      qualityMetrics: stream.buffer.length > 0 ? this.assessAudioQuality(stream.buffer) : null
    };
  }

  /**
   * Cleans up a stream
   */
  cleanupStream(streamId: string): void {
    this.streams.delete(streamId);
    this.bufferManagers.delete(streamId);
    this.activeRecordings.delete(streamId);
    this.emit('streamCleanedUp', streamId);
  }

  /**
   * Cleans up all streams
   */
  cleanupAll(): void {
    for (const streamId of this.streams.keys()) {
      this.cleanupStream(streamId);
    }
  }
}