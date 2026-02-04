"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listenController = void 0;
const ApiService_1 = require("../services/ApiService");
let apiService = null;
function initializeApiService(sessionManager) {
    if (!apiService) {
        const openaiConfig = {
            apiKey: process.env.OPENAI_API_KEY,
            model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
            maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '500'),
            temperature: parseFloat(process.env.OPENAI_TEMPERATURE || '0.7')
        };
        const voiceConfig = {
            stt: {
                apiKey: process.env.OPENAI_API_KEY,
                model: 'whisper-1',
                language: 'en',
                temperature: 0.2,
                responseFormat: 'verbose_json'
            },
            tts: {
                apiKey: process.env.OPENAI_API_KEY,
                model: 'tts-1',
                voiceId: 'alloy',
                speed: 1.0,
                pitch: 1.0,
                responseFormat: 'mp3',
                temperature: 0.7
            },
            defaultVoiceParams: {
                voiceId: 'alloy',
                speed: 1.0,
                pitch: 1.0,
                emphasis: {
                    volume: 0.8,
                    rate: 1.0,
                    pitch: 1.0
                }
            }
        };
        apiService = new ApiService_1.ApiService(sessionManager, openaiConfig, voiceConfig);
    }
    return apiService;
}
const listenController = async (req, res, sessionManager) => {
    try {
        const service = initializeApiService(sessionManager);
        const sessionId = req.body.sessionId || req.query.sessionId;
        let input;
        let audioStream = null;
        if (req.files && Array.isArray(req.files) && req.files.length > 0) {
            const file = req.files[0];
            audioStream = {
                streamId: sessionId || `audio_${Date.now()}`,
                format: {
                    codec: 'pcm_s16le',
                    container: file.originalname.split('.').pop() || 'wav',
                    sampleRate: 22050,
                    channels: 1,
                    bitDepth: 16
                },
                sampleRate: 22050,
                channels: 1,
                bitsPerSample: 16,
                buffer: file.buffer,
                timestamp: new Date()
            };
            input = audioStream;
        }
        else if (req.body.input) {
            input = req.body.input;
        }
        else if (req.body.text) {
            input = req.body.text;
        }
        else {
            res.status(400).json({
                error: 'Either audio file or text input is required'
            });
            return;
        }
        const result = await service.processListen(input, sessionId);
        res.status(200).json(result);
    }
    catch (error) {
        console.error('Error in listenController:', error);
        res.status(500).json({
            error: 'Failed to process listen request',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};
exports.listenController = listenController;
//# sourceMappingURL=listenController.js.map