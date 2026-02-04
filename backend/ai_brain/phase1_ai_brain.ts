// backend/ai_brain/phase1_ai_brain.ts
import 'dotenv/config';
import { AIBrainService } from './src/services/ai-brain.service';
import { OpenAIConfig } from './src/interfaces/ai-brain.interface';

// Load configuration from environment variables
const openaiConfig: OpenAIConfig = {
  apiKey: process.env.OPENAI_API_KEY!,
  model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
  maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '500'),
  temperature: parseFloat(process.env.OPENAI_TEMPERATURE || '0.7')
};

// Validate required configuration
if (!openaiConfig.apiKey) {
  throw new Error('OPENAI_API_KEY environment variable is required');
}

// Create the AI Brain service instance
const aiBrain = new AIBrainService(openaiConfig);

// Export for use in other modules
export { aiBrain, AIBrainService };
export type { OpenAIConfig };

// Example usage if running directly
if (require.main === module) {
  console.log('AI Brain service initialized');

  // Example of starting a session and processing input
  const sessionId = aiBrain.startSession();
  console.log(`Started session: ${sessionId}`);

  // Uncomment to test with actual API call (requires valid API key)
  /*
  aiBrain.processInput("Hello, how are you?", sessionId)
    .then(response => {
      console.log(`Response: ${response}`);
    })
    .catch(err => {
      console.error('Error:', err);
    });
  */
}