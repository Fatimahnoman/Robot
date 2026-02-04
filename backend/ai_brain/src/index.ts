// backend/ai_brain/src/index.ts
import 'dotenv/config';
import { AIBrainService } from './services/ai-brain.service';
import { VoiceIOService, VoiceIOConfig } from '../../voice_pipeline/services/voice-io-orchestrator.service';
import { VoiceAIIntegrationService, VoiceAIIntegrationConfig } from '../../voice_pipeline/services/ai-brain-integration.service';
import { OpenAIConfig } from './interfaces/ai-brain.interface';
import { STTConfig } from '../../voice_pipeline/interfaces/stt-service.interface';

// Load configuration from environment variables
const openaiConfig: OpenAIConfig = {
  apiKey: process.env.OPENAI_API_KEY!,
  model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
  maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '500'),
  temperature: parseFloat(process.env.OPENAI_TEMPERATURE || '0.7')
};

// Voice configuration
const voiceConfig: VoiceIOConfig = {
  stt: {
    apiKey: process.env.OPENAI_API_KEY!,
    model: 'whisper-1',
    language: 'en',
    temperature: 0.2,
    responseFormat: 'verbose_json'
  },
  tts: {
    apiKey: process.env.OPENAI_API_KEY!,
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

// Validate required configuration
if (!openaiConfig.apiKey) {
  throw new Error('OPENAI_API_KEY environment variable is required');
}

// Create the AI Brain service instance
const aiBrain = new AIBrainService(openaiConfig);

// Create the Voice IO service instance
const voiceIO = new VoiceIOService(voiceConfig);

// Create the integrated service
const voiceAIIntegrationConfig: VoiceAIIntegrationConfig = {
  voiceIO: voiceConfig,
  aiBrain: {
    openaiConfig,
    sessionTimeoutMs: 30 * 60 * 1000 // 30 minutes
  }
};

const voiceAIIntegration = new VoiceAIIntegrationService(voiceAIIntegrationConfig);

// Export for use in other modules
export { aiBrain, AIBrainService, voiceIO, VoiceIOService, voiceAIIntegration, VoiceAIIntegrationService };
export type { OpenAIConfig, VoiceIOConfig, VoiceAIIntegrationConfig };

// Example usage if running directly
if (require.main === module) {
  console.log('AI Brain and Voice IO services initialized');

  // Example of starting a session and processing input
  const sessionId = aiBrain.startSession();
  console.log(`Started AI session: ${sessionId}`);

  // Example of starting a voice session
  const voiceSessionId = voiceIO.startConversationSession();
  console.log(`Started voice session: ${voiceSessionId}`);

  // Uncomment to test with actual API call (requires valid API key)
  /*
  aiBrain.processInput("Hello, how are you?", sessionId)
    .then(response => {
      console.log(`AI Response: ${response}`);

      // Convert text response to voice
      return voiceIO.textToSpeech(response, undefined, voiceSessionId);
    })
    .then(ttsResponse => {
      console.log(`Generated speech with duration: ${ttsResponse.durationMs}ms`);
    })
    .catch(err => {
      console.error('Error:', err);
    });
  */
}