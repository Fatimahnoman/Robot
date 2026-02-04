// src/utils/audio-buffer-manager.ts
import { EventEmitter } from 'events';
import { AUDIO_CONSTANTS } from './audio-constants';

export interface AudioChunk {
  buffer: Buffer;
  timestamp: Date;
  sequenceNumber: number;
  durationMs: number;
}

export interface AudioBufferConfig {
  chunkDurationMs: number;
  maxBufferSize: number;
  sampleRate: number;
}

export class AudioBufferManager extends EventEmitter {
  private chunks: AudioChunk[] = [];
  private config: AudioBufferConfig;
  private accumulatedBuffer: Buffer = Buffer.alloc(0);
  private sequenceCounter: number = 0;
  private startTime: Date | null = null;

  constructor(config?: Partial<AudioBufferConfig>) {
    super();
    this.config = {
      chunkDurationMs: config?.chunkDurationMs || AUDIO_CONSTANTS.CHUNK_DURATION_MS,
      maxBufferSize: config?.maxBufferSize || AUDIO_CONSTANTS.BUFFER_SIZE,
      sampleRate: config?.sampleRate || AUDIO_CONSTANTS.TARGET_SAMPLE_RATE
    };
  }

  /**
   * Adds audio data to the buffer
   */
  addAudioData(buffer: Buffer): void {
    if (!this.startTime) {
      this.startTime = new Date();
    }

    // Add to accumulated buffer
    this.accumulatedBuffer = Buffer.concat([this.accumulatedBuffer, buffer]);

    // Calculate how much time this buffer represents
    const bytesPerSample = AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH / 8;
    const samplesPerChunk = (this.config.chunkDurationMs * this.config.sampleRate) / 1000;
    const bytesPerChunk = samplesPerChunk * bytesPerSample * AUDIO_CONSTANTS.DEFAULT_CHANNELS;

    // Create chunks if we have enough data
    while (this.accumulatedBuffer.length >= bytesPerChunk) {
      const chunkBuffer = this.accumulatedBuffer.subarray(0, bytesPerChunk);
      this.accumulatedBuffer = this.accumulatedBuffer.subarray(bytesPerChunk);

      const chunk: AudioChunk = {
        buffer: chunkBuffer,
        timestamp: new Date(),
        sequenceNumber: this.sequenceCounter++,
        durationMs: this.config.chunkDurationMs
      };

      this.chunks.push(chunk);

      // Emit event when chunk is ready
      this.emit('chunkReady', chunk);
    }
  }

  /**
   * Gets the next available audio chunk
   */
  getNextChunk(): AudioChunk | null {
    if (this.chunks.length > 0) {
      return this.chunks.shift() || null;
    }
    return null;
  }

  /**
   * Gets all available chunks
   */
  getAllChunks(): AudioChunk[] {
    const chunks = [...this.chunks];
    this.chunks = []; // Clear the internal array
    return chunks;
  }

  /**
   * Gets accumulated buffer that hasn't formed a complete chunk yet
   */
  getPartialBuffer(): Buffer {
    return this.accumulatedBuffer;
  }

  /**
   * Clears all buffers
   */
  clear(): void {
    this.chunks = [];
    this.accumulatedBuffer = Buffer.alloc(0);
    this.sequenceCounter = 0;
    this.startTime = null;
  }

  /**
   * Gets buffer statistics
   */
  getStats(): {
    totalChunks: number;
    bufferedTimeMs: number;
    accumulatedBytes: number;
  } {
    const accumulatedTimeMs = this.calculateBufferedTime(this.accumulatedBuffer);

    return {
      totalChunks: this.chunks.length,
      bufferedTimeMs: this.chunks.length * this.config.chunkDurationMs + accumulatedTimeMs,
      accumulatedBytes: this.accumulatedBuffer.length
    };
  }

  /**
   * Calculates the time represented by a buffer
   */
  private calculateBufferedTime(buffer: Buffer): number {
    const bytesPerSample = AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH / 8;
    const totalSamples = buffer.length / (bytesPerSample * AUDIO_CONSTANTS.DEFAULT_CHANNELS);
    return (totalSamples / this.config.sampleRate) * 1000; // Convert to milliseconds
  }

  /**
   * Checks if buffer is full
   */
  isFull(): boolean {
    return this.accumulatedBuffer.length >= this.config.maxBufferSize;
  }

  /**
   * Sets a new configuration
   */
  setConfig(config: Partial<AudioBufferConfig>): void {
    this.config = { ...this.config, ...config };
  }
}