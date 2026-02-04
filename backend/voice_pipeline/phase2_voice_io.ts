// backend/voice_pipeline/phase2_voice_io.ts
import 'dotenv/config';
import { VoiceIOService, VoiceIOConfig } from './services/voice-io-orchestrator.service';
import { VoiceAIIntegrationService, VoiceAIIntegrationConfig } from './services/ai-brain-integration.service';
import { AIBrainService } from '../ai_brain/src/services/ai-brain.service';
import { OpenAIConfig } from '../ai_brain/src/interfaces/ai-brain.interface';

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
export { voiceIO, VoiceIOService, voiceAIIntegration, VoiceAIIntegrationService };
export type { VoiceIOConfig, VoiceAIIntegrationConfig };

// Example usage if running directly
if (require.main === module) {
  console.log('Voice IO services initialized');

  // Example of starting a voice session
  const voiceSessionId = voiceIO.startConversationSession();
  console.log(`Started voice session: ${voiceSessionId}`);

  // Uncomment to test with actual API call (requires valid API key)
  /*
  voiceIO.textToSpeech('Hello, this is a test of the voice system.', undefined, voiceSessionId)
    .then(response => {
      console.log(`Generated speech with duration: ${response.durationMs}ms`);
    })
    .catch(err => {
      console.error('Error:', err);
    });
  */
}