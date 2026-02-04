"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AudioQualityAssessment = void 0;
const audio_constants_1 = require("./audio-constants");
class AudioQualityAssessment {
    static assessAudioQuality(buffer) {
        const issues = [];
        let qualityScore = 1.0;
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
        const duration = (buffer.length / (audio_constants_1.AUDIO_CONSTANTS.TARGET_SAMPLE_RATE * (audio_constants_1.AUDIO_CONSTANTS.DEFAULT_BIT_DEPTH / 8))) * 1000;
        if (duration > audio_constants_1.AUDIO_CONSTANTS.MAX_AUDIO_DURATION) {
            issues.push(`Audio duration (${duration}ms) exceeds maximum allowed (${audio_constants_1.AUDIO_CONSTANTS.MAX_AUDIO_DURATION}ms)`);
            qualityScore *= 0.5;
        }
        const volumeLevel = Math.min(100, (buffer.length / 1000) * 10);
        const noiseLevel = 100 - volumeLevel;
        if (volumeLevel < 20) {
            issues.push('Audio volume is too low');
            qualityScore *= 0.3;
        }
        if (noiseLevel > 70) {
            issues.push('Audio has high noise level');
            qualityScore *= 0.5;
        }
        if (duration < 500) {
            issues.push('Audio is very short (possibly accidental)');
            qualityScore *= 0.7;
        }
        const isUsable = qualityScore >= audio_constants_1.AUDIO_CONSTANTS.MIN_CONFIDENCE_SCORE;
        return {
            qualityScore: Math.max(0, Math.min(1, qualityScore)),
            isUsable,
            issues,
            volumeLevel,
            noiseLevel,
            duration
        };
    }
    static isQualitySufficient(buffer) {
        const assessment = this.assessAudioQuality(buffer);
        return assessment.isUsable;
    }
    static getDecibelLevel(buffer) {
        if (!buffer || buffer.length === 0)
            return -100;
        const normalizedSize = Math.min(1, buffer.length / 100000);
        return -60 + (normalizedSize * 60);
    }
    static detectSilence(buffer, threshold = audio_constants_1.AUDIO_CONSTANTS.SILENCE_THRESHOLD) {
        const dbLevel = this.getDecibelLevel(buffer);
        return dbLevel < threshold;
    }
}
exports.AudioQualityAssessment = AudioQualityAssessment;
//# sourceMappingURL=audio-quality-assessment.js.map