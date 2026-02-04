// backend/voice_pipeline/services/lip-sync-generator.service.ts
import { LipSyncGenerator, LipSyncData, PhonemeFrame, VisemeFrame, LipSyncConfig } from '../interfaces/lip-sync-generator.interface';
import { AudioStream } from '../interfaces/audio-stream.interface';
import { VoiceParameters } from '../interfaces/tts-service.interface';
import { AUDIO_CONSTANTS } from '../utils/audio-constants';

export class LipSyncGeneratorImplementation implements LipSyncGenerator {
  private config: LipSyncConfig;

  constructor(config?: Partial<LipSyncConfig>) {
    this.config = {
      frameRate: config?.frameRate || 30, // 30 fps default
      visemeMapping: config?.visemeMapping || this.getDefaultVisemeMapping(),
      intensityThreshold: config?.intensityThreshold || 0.1
    };
  }

  /**
   * Generates lip-sync data from audio stream
   */
  async generateFromAudio(audioStream: AudioStream): Promise<LipSyncData> {
    // In a real implementation, this would analyze the audio to detect phonemes
    // For now, we'll simulate based on the duration of the audio

    const durationMs = audioStream.durationMs || this.estimateDuration(audioStream);

    // Generate phoneme frames based on estimated speech patterns
    const phonemeFrames = this.generatePhonemeFrames(durationMs);

    // Convert phonemes to visemes
    const visemeFrames = this.convertPhonemesToVisemes(phonemeFrames);

    return {
      phonemes: phonemeFrames,
      visemes: visemeFrames,
      durationMs,
      frameRate: this.config.frameRate
    };
  }

  /**
   * Generates lip-sync data from text and voice parameters
   */
  async generateFromText(text: string, voiceParams: VoiceParameters): Promise<LipSyncData> {
    // Estimate duration based on text length and voice speed
    const estimatedDuration = this.estimateDurationFromText(text, voiceParams.speed);

    // Generate phoneme frames based on text
    const phonemeFrames = this.generatePhonemeFramesFromText(text, estimatedDuration);

    // Convert phonemes to visemes
    const visemeFrames = this.convertPhonemesToVisemes(phonemeFrames);

    return {
      phonemes: phonemeFrames,
      visemes: visemeFrames,
      durationMs: estimatedDuration,
      frameRate: this.config.frameRate
    };
  }

  /**
   * Generates lip-sync data from TTS response
   */
  async generateFromTTSResponse(ttsResponse: any): Promise<LipSyncData> {
    // In a real implementation, this would analyze the TTS audio response
    // For now, we'll simulate based on the response properties

    const durationMs = ttsResponse.durationMs || 2000; // Default 2 seconds

    const phonemeFrames = this.generatePhonemeFrames(durationMs);
    const visemeFrames = this.convertPhonemesToVisemes(phonemeFrames);

    return {
      phonemes: phonemeFrames,
      visemes: visemeFrames,
      durationMs,
      frameRate: this.config.frameRate
    };
  }

  /**
   * Gets supported visemes
   */
  getSupportedVisemes(): string[] {
    return [
      'sil',  // Silence
      'PP',   // Bilabial plosive (p, b, m)
      'FF',   // Labiodental fricative (f, v)
      'TH',   // Dental fricative (th)
      'DD',   // Alveolar plosive (d, t, n, l)
      'kk',   // Velar consonant (k, g, ng)
      'CH',   // Palatal affricate (ch, j)
      'SS',   // Alveolar fricative (s, z)
      'nn',   // Nasal (n, ng)
      'RR',   // Liquid (r)
      'aa',   // Open vowel (a)
      'E',    // Front vowel (e)
      'I',    // Close front vowel (i)
      'O',    // Back vowel (o)
      'U'     // Close back vowel (u)
    ];
  }

  /**
   * Validates lip-sync data
   */
  validateLipSyncData(data: LipSyncData): boolean {
    if (!data.phonemes || !data.visemes || !data.durationMs) {
      return false;
    }

    // Check that durations are reasonable
    if (data.durationMs <= 0 || data.durationMs > 60000) { // Max 1 minute
      return false;
    }

    // Check that frame rate is reasonable
    if (data.frameRate <= 0 || data.frameRate > 120) { // Max 120 fps
      return false;
    }

    // Validate phoneme frames
    for (const frame of data.phonemes) {
      if (frame.startTime < 0 || frame.endTime > data.durationMs || frame.startTime >= frame.endTime) {
        return false;
      }
      if (frame.intensity < 0 || frame.intensity > 1) {
        return false;
      }
    }

    // Validate viseme frames
    for (const frame of data.visemes) {
      if (frame.startTime < 0 || frame.endTime > data.durationMs || frame.startTime >= frame.endTime) {
        return false;
      }
      if (frame.intensity < 0 || frame.intensity > 1) {
        return false;
      }
    }

    return true;
  }

  /**
   * Gets current configuration
   */
  getConfig(): LipSyncConfig {
    return { ...this.config };
  }

  /**
   * Updates configuration
   */
  updateConfig(config: Partial<LipSyncConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Generates phoneme frames based on duration
   */
  private generatePhonemeFrames(durationMs: number): PhonemeFrame[] {
    const frames: PhonemeFrame[] = [];
    const frameDuration = 1000 / this.config.frameRate; // Duration of each frame in ms
    const phonemes = ['aa', 'E', 'I', 'O', 'U', 'DD', 'kk', 'SS']; // Common phonemes

    let currentTime = 0;
    let phonemeIndex = 0;

    while (currentTime < durationMs) {
      const startTime = currentTime;
      // Randomly vary phoneme duration between 100-300ms for natural variation
      const phonemeDuration = Math.min(300, Math.max(100, frameDuration * (1 + Math.random() * 2)));
      const endTime = Math.min(durationMs, startTime + phonemeDuration);

      // Calculate intensity based on position in sentence (higher in middle)
      const positionFactor = Math.min(1, Math.abs((endTime - durationMs / 2) / (durationMs / 2)));
      const intensity = 0.5 + 0.5 * (1 - positionFactor) * Math.random();

      frames.push({
        phoneme: phonemes[phonemeIndex % phonemes.length],
        startTime,
        endTime,
        intensity
      });

      currentTime = endTime;
      phonemeIndex++;
    }

    return frames;
  }

  /**
   * Generates phoneme frames based on text
   */
  private generatePhonemeFramesFromText(text: string, durationMs: number): PhonemeFrame[] {
    // For simplicity, we'll generate frames based on syllable estimation
    // In a real implementation, this would use phonetic analysis

    const vowels = 'aeiouAEIOU';
    const consonants = 'bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ';

    // Count vowel sounds for rough syllable estimation
    let vowelCount = 0;
    for (const char of text) {
      if (vowels.includes(char)) {
        vowelCount++;
      }
    }

    // If no vowels found, estimate based on text length
    if (vowelCount === 0) {
      vowelCount = Math.max(1, Math.floor(text.length / 4));
    }

    const frames: PhonemeFrame[] = [];
    const timePerVowel = durationMs / Math.max(vowelCount, 1);
    const phonemes = ['aa', 'E', 'I', 'O', 'U'];

    for (let i = 0; i < vowelCount; i++) {
      const startTime = i * timePerVowel;
      const endTime = Math.min(durationMs, (i + 1) * timePerVowel);

      // Vary intensity for natural speech
      const intensity = 0.6 + 0.4 * Math.random();

      frames.push({
        phoneme: phonemes[i % phonemes.length],
        startTime,
        endTime,
        intensity
      });
    }

    return frames;
  }

  /**
   * Converts phoneme frames to viseme frames
   */
  private convertPhonemesToVisemes(phonemeFrames: PhonemeFrame[]): VisemeFrame[] {
    const visemeFrames: VisemeFrame[] = [];

    for (const phonemeFrame of phonemeFrames) {
      const viseme = this.config.visemeMapping[phonemeFrame.phoneme] || 'sil';

      visemeFrames.push({
        viseme,
        startTime: phonemeFrame.startTime,
        endTime: phonemeFrame.endTime,
        intensity: phonemeFrame.intensity
      });
    }

    return visemeFrames;
  }

  /**
   * Estimates duration from text length and voice speed
   */
  private estimateDurationFromText(text: string, speed: number): number {
    // Rough estimate: average person speaks ~150 words per minute
    // Adjust based on speed parameter (1.0 = normal)
    const wordCount = text.split(/\s+/).filter(word => word.length > 0).length;
    const baseDuration = (wordCount / 150) * 60 * 1000; // Convert to milliseconds
    return baseDuration / speed; // Adjust for speed
  }

  /**
   * Estimates duration from audio stream
   */
  private estimateDuration(audioStream: AudioStream): number {
    // In a real implementation, this would analyze the audio properties
    // For now, we'll use a rough estimate based on buffer size
    return Math.max(500, (audioStream.buffer.length / 1000)); // At least 500ms
  }

  /**
   * Gets default viseme mapping
   */
  private getDefaultVisemeMapping(): Record<string, string> {
    return {
      'aa': 'aa',
      'E': 'E',
      'I': 'I',
      'O': 'O',
      'U': 'U',
      'PP': 'PP',
      'FF': 'FF',
      'TH': 'TH',
      'DD': 'DD',
      'kk': 'kk',
      'CH': 'CH',
      'SS': 'SS',
      'nn': 'nn',
      'RR': 'RR',
      'sil': 'sil'
    };
  }
}