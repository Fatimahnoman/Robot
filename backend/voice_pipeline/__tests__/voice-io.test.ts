// __tests__/voice-io.test.ts
import { VoiceIOService, VoiceAIIntegrationService } from '../src';
import { STTConfig } from '../src/interfaces/voice-io/stt-service.interface';
import { TTSRequest } from '../src/interfaces/voice-io/tts-service.interface';

// Mock OpenAI API for testing
jest.mock('openai', () => {
  return {
    OpenAI: jest.fn().mockImplementation(() => {
      return {
        audio: {
          transcriptions: {
            create: jest.fn().mockResolvedValue({
              text: 'This is a test transcription'
            })
          },
          speech: {
            create: jest.fn().mockResolvedValue({
              arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(100))
            })
          }
        }
      };
    })
  };
});

describe('VoiceIOService', () => {
  let voiceIO: VoiceIOService;
  const mockVoiceConfig = {
    stt: {
      apiKey: 'test-key',
      model: 'whisper-1',
      language: 'en',
      temperature: 0.2,
      responseFormat: 'verbose_json'
    },
    tts: {
      apiKey: 'test-key',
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

  beforeEach(() => {
    voiceIO = new VoiceIOService(mockVoiceConfig);
  });

  afterEach(() => {
    voiceIO.cleanup();
    jest.clearAllMocks();
  });

  test('should initialize without errors', () => {
    expect(voiceIO).toBeDefined();
  });

  test('should start and end conversation sessions', () => {
    const sessionId = voiceIO.startConversationSession();
    expect(sessionId).toBeDefined();
    expect(voiceIO.isSessionActive(sessionId)).toBeTruthy();

    voiceIO.endConversationSession(sessionId);
    expect(voiceIO.isSessionActive(sessionId)).toBeFalsy();
  });

  test('should create audio streams', () => {
    const audioStream = voiceIO.createAudioStream();
    expect(audioStream).toBeDefined();
    expect(audioStream.streamId).toBeDefined();
  });

  test('should process text to speech', async () => {
    const sessionId = voiceIO.startConversationSession();

    const ttsRequest: TTSRequest = {
      text: 'Hello, this is a test',
      voiceId: 'alloy',
      speed: 1.0,
      pitch: 1.0,
      emphasis: { volume: 0.8, rate: 1.0, pitch: 1.0 },
      sessionId,
      model: 'tts-1',
      responseFormat: 'mp3',
      temperature: 0.7,
      apiKey: 'test-key'
    };

    const result = await voiceIO.processTextToSpeech(ttsRequest);
    expect(result).toBeDefined();
    expect(result.audioStream).toBeDefined();
    expect(result.lipSyncData).toBeDefined();
  });

  test('should get lip-sync data from text', async () => {
    const lipSyncData = await voiceIO.getLipSyncData('Hello world');
    expect(lipSyncData).toBeDefined();
    expect(Array.isArray(lipSyncData.phonemes)).toBeTruthy();
    expect(Array.isArray(lipSyncData.visemes)).toBeTruthy();
    expect(lipSyncData.durationMs).toBeDefined();
  });
});

describe('VoiceAIIntegrationService', () => {
  let voiceAIIntegration: VoiceAIIntegrationService;
  const mockIntegrationConfig = {
    voiceIO: {
      stt: {
        apiKey: 'test-key',
        model: 'whisper-1',
        language: 'en',
        temperature: 0.2,
        responseFormat: 'verbose_json'
      },
      tts: {
        apiKey: 'test-key',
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
    },
    aiBrain: {
      openaiConfig: {
        apiKey: 'test-key',
        model: 'gpt-3.5-turbo',
        maxTokens: 500,
        temperature: 0.7
      },
      sessionTimeoutMs: 1800000
    }
  };

  beforeEach(() => {
    voiceAIIntegration = new VoiceAIIntegrationService(mockIntegrationConfig);
  });

  afterEach(() => {
    voiceAIIntegration.cleanup();
    jest.clearAllMocks();
  });

  test('should initialize without errors', () => {
    expect(voiceAIIntegration).toBeDefined();
    expect(voiceAIIntegration.getAIBrainService()).toBeDefined();
    expect(voiceAIIntegration.getVoiceIOService()).toBeDefined();
  });

  test('should start synchronized sessions', () => {
    const result = voiceAIIntegration.startSynchronizedSession();
    expect(result.voiceSessionId).toBeDefined();
    expect(result.aiSessionId).toBeDefined();

    expect(voiceAIIntegration.getVoiceIOService().isSessionActive(result.voiceSessionId)).toBeTruthy();
  });

  test('should convert text to voice', async () => {
    const { voiceSessionId } = voiceAIIntegration.startSynchronizedSession();

    const result = await voiceAIIntegration.convertTextToVoice('Hello, how are you?', voiceSessionId);
    expect(result).toBeDefined();
    expect(result.audioStream).toBeDefined();
    expect(result.lipSyncData).toBeDefined();
  });
});