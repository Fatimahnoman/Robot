"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AudioConverter = void 0;
const fluent_ffmpeg_1 = __importDefault(require("fluent-ffmpeg"));
const audio_constants_1 = require("./audio-constants");
class AudioConverter {
    static convertToStandardFormat(inputPath, outputPath, targetSampleRate = audio_constants_1.AUDIO_CONSTANTS.TARGET_SAMPLE_RATE) {
        return new Promise((resolve, reject) => {
            (0, fluent_ffmpeg_1.default)(inputPath)
                .toFormat(audio_constants_1.AUDIO_FORMATS.DEFAULT_CONTAINER)
                .audioCodec(audio_constants_1.AUDIO_FORMATS.DEFAULT_CODEC)
                .audioFrequency(targetSampleRate)
                .audioChannels(audio_constants_1.AUDIO_CONSTANTS.DEFAULT_CHANNELS)
                .audioBitrate(`${audio_constants_1.AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH}k`)
                .on('end', () => resolve())
                .on('error', (err) => reject(err))
                .save(outputPath);
        });
    }
    static convertBufferToStandardFormat(audioBuffer, targetSampleRate = audio_constants_1.AUDIO_CONSTANTS.TARGET_SAMPLE_RATE) {
        return new Promise((resolve, reject) => {
            const tempInput = `temp_input_${Date.now()}.raw`;
            const tempOutput = `temp_output_${Date.now()}.wav`;
            require('fs').writeFileSync(tempInput, audioBuffer);
            (0, fluent_ffmpeg_1.default)(tempInput)
                .toFormat(audio_constants_1.AUDIO_FORMATS.DEFAULT_CONTAINER)
                .audioCodec(audio_constants_1.AUDIO_FORMATS.DEFAULT_CODEC)
                .audioFrequency(targetSampleRate)
                .audioChannels(audio_constants_1.AUDIO_CONSTANTS.DEFAULT_CHANNELS)
                .on('end', () => {
                const outputBuffer = require('fs').readFileSync(tempOutput);
                require('fs').unlinkSync(tempInput);
                require('fs').unlinkSync(tempOutput);
                resolve(outputBuffer);
            })
                .on('error', (err) => {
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
    static isSupportedFormat(format) {
        return audio_constants_1.AUDIO_FORMATS.INPUT_SUPPORTED.includes(format.toLowerCase());
    }
    static getAudioMetadata(filePath) {
        return new Promise((resolve, reject) => {
            fluent_ffmpeg_1.default.ffprobe(filePath, (err, metadata) => {
                if (err) {
                    reject(err);
                    return;
                }
                const format = metadata.format;
                const audioStream = metadata.streams.find(stream => stream.codec_type === 'audio');
                resolve({
                    duration: format.duration ? Number(format.duration) || 0 : 0,
                    sampleRate: audioStream && audioStream.sample_rate ? Number(audioStream.sample_rate) : audio_constants_1.AUDIO_CONSTANTS.DEFAULT_SAMPLE_RATE,
                    channels: audioStream && audioStream.channels ? Number(audioStream.channels) : audio_constants_1.AUDIO_CONSTANTS.DEFAULT_CHANNELS,
                    bitDepth: audioStream && audioStream.bits_per_raw_sample ? Number(audioStream.bits_per_raw_sample) : audio_constants_1.AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH
                });
            });
        });
    }
}
exports.AudioConverter = AudioConverter;
//# sourceMappingURL=audio-converter.js.map