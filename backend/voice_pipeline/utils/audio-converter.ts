// src/utils/audio-converter.ts
import ffmpeg from 'fluent-ffmpeg';
import { AUDIO_CONSTANTS, AUDIO_FORMATS } from './audio-constants';

export class AudioConverter {
  /**
   * Converts audio to the target format and sample rate
   */
  static convertToStandardFormat(
    inputPath: string,
    outputPath: string,
    targetSampleRate: number = AUDIO_CONSTANTS.TARGET_SAMPLE_RATE
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .toFormat(AUDIO_FORMATS.DEFAULT_CONTAINER)
        .audioCodec(AUDIO_FORMATS.DEFAULT_CODEC)
        .audioFrequency(targetSampleRate)
        .audioChannels(AUDIO_CONSTANTS.DEFAULT_CHANNELS)
        .audioBitrate(`${AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH}k`)
        .on('end', () => resolve())
        .on('error', (err) => reject(err))
        .save(outputPath);
    });
  }

  /**
   * Converts raw audio buffer to standard format
   */
  static convertBufferToStandardFormat(
    audioBuffer: Buffer,
    targetSampleRate: number = AUDIO_CONSTANTS.TARGET_SAMPLE_RATE
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      // Create temporary paths for conversion
      const tempInput = `temp_input_${Date.now()}.raw`;
      const tempOutput = `temp_output_${Date.now()}.wav`;

      // Write input buffer to temp file
      require('fs').writeFileSync(tempInput, audioBuffer);

      ffmpeg(tempInput)
        .toFormat(AUDIO_FORMATS.DEFAULT_CONTAINER)
        .audioCodec(AUDIO_FORMATS.DEFAULT_CODEC)
        .audioFrequency(targetSampleRate)
        .audioChannels(AUDIO_CONSTANTS.DEFAULT_CHANNELS)
        .on('end', () => {
          const outputBuffer = require('fs').readFileSync(tempOutput);

          // Clean up temp files
          require('fs').unlinkSync(tempInput);
          require('fs').unlinkSync(tempOutput);

          resolve(outputBuffer);
        })
        .on('error', (err) => {
          // Clean up temp files on error
          if (require('fs').existsSync(tempInput)) {
            require('fs').unlinkSync(tempInput);
          }
          if (require('fs').existsSync(tempOutput)) {
            require('fs').unlinkSync(tempOutput);
          }
          reject(err);
        })
        .save(tempOutput);
    });
  }

  /**
   * Checks if audio format is supported
   */
  static isSupportedFormat(format: string): boolean {
    return AUDIO_FORMATS.INPUT_SUPPORTED.includes(format.toLowerCase());
  }

  /**
   * Gets audio metadata from file
   */
  static getAudioMetadata(filePath: string): Promise<{
    duration: number;
    sampleRate: number;
    channels: number;
    bitDepth: number;
  }> {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(filePath, (err, metadata) => {
        if (err) {
          reject(err);
          return;
        }

        const format = metadata.format;
        const audioStream = metadata.streams.find(stream => stream.codec_type === 'audio');

        resolve({
          duration: format.duration ? Number(format.duration) || 0 : 0,
          sampleRate: audioStream && audioStream.sample_rate ? Number(audioStream.sample_rate) : AUDIO_CONSTANTS.DEFAULT_SAMPLE_RATE,
          channels: audioStream && audioStream.channels ? Number(audioStream.channels) : AUDIO_CONSTANTS.DEFAULT_CHANNELS,
          bitDepth: audioStream && audioStream.bits_per_raw_sample ? Number(audioStream.bits_per_raw_sample) : AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH
        });
      });
    });
  }
}