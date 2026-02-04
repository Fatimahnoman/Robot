// src/utils/audio-quality-assessment.ts
import { AUDIO_CONSTANTS } from './audio-constants';

export class AudioQualityAssessment {
  /**
   * Assesses the quality of an audio buffer
   */
  static assessAudioQuality(buffer: Buffer): {
    qualityScore: number;
    isUsable: boolean;
    issues: string[];
    volumeLevel: number;
    noiseLevel: number;
    duration: number;
  } {
    // Placeholder implementation - in a real system, this would analyze the audio buffer
    // for various quality metrics like signal-to-noise ratio, volume levels, etc.

    const issues: string[] = [];
    let qualityScore = 1.0; // Start with perfect score

    // Check if buffer is empty or too small
    if (!buffer || buffer.length === 0) {
      return {
        qualityScore: 0,
        isUsable: false,
        issues: ['Audio buffer is empty'],
        volumeLevel: 0,
        noiseLevel: 100,
        duration: 0
      };
    }

    // Calculate approximate duration based on standard sample rate
    const duration = (buffer.length / (AUDIO_CONSTANTS.TARGET_SAMPLE_RATE * (AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH / 8))) * 1000;

    // Check if duration is reasonable
    if (duration > AUDIO_CONSTANTS.MAX_AUDIO_DURATION) {
      issues.push(`Audio duration (${duration}ms) exceeds maximum allowed (${AUDIO_CONSTANTS.MAX_AUDIO_DURATION}ms)`);
      qualityScore *= 0.5;
    }

    // Simulate volume and noise assessment
    // In a real implementation, this would analyze the actual audio data
    const volumeLevel = Math.min(100, (buffer.length / 1000) * 10); // Simulated volume
    const noiseLevel = 100 - volumeLevel; // Inverse relationship for simulation

    // Check if volume is too low
    if (volumeLevel < 20) {
      issues.push('Audio volume is too low');
      qualityScore *= 0.3;
    }

    // Check if noise level is too high
    if (noiseLevel > 70) {
      issues.push('Audio has high noise level');
      qualityScore *= 0.5;
    }

    // Check if audio is too short (might be accidental trigger)
    if (duration < 500) { // Less than 0.5 seconds
      issues.push('Audio is very short (possibly accidental)');
      qualityScore *= 0.7;
    }

    const isUsable = qualityScore >= AUDIO_CONSTANTS.MIN_CONFIDENCE_SCORE;

    return {
      qualityScore: Math.max(0, Math.min(1, qualityScore)),
      isUsable,
      issues,
      volumeLevel,
      noiseLevel,
      duration
    };
  }

  /**
   * Checks if audio quality meets minimum requirements
   */
  static isQualitySufficient(buffer: Buffer): boolean {
    const assessment = this.assessAudioQuality(buffer);
    return assessment.isUsable;
  }

  /**
   * Gets decibel level from audio buffer (simulated)
   */
  static getDecibelLevel(buffer: Buffer): number {
    // In a real implementation, this would calculate the actual dB level
    // For now, simulate based on buffer size
    if (!buffer || buffer.length === 0) return -100;

    // Normalize and return a simulated dB value
    const normalizedSize = Math.min(1, buffer.length / 100000);
    return -60 + (normalizedSize * 60); // Range from -60dB to 0dB
  }

  /**
   * Detects silence in audio buffer
   */
  static detectSilence(buffer: Buffer, threshold: number = AUDIO_CONSTANTS.SILENCE_THRESHOLD): boolean {
    const dbLevel = this.getDecibelLevel(buffer);
    return dbLevel < threshold;
  }
}