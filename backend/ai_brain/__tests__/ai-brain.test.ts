// __tests__/ai-brain.test.ts
import { AIBrainService } from '../src/services/ai-brain.service';
import { OpenAIConfig } from '../src/interfaces/ai-brain.interface';

// Mock OpenAI API for testing
jest.mock('openai', () => {
  return {
    OpenAI: jest.fn().mockImplementation(() => {
      return {
        chat: {
          completions: {
            create: jest.fn().mockResolvedValue({
              choices: [{
                message: {
                  content: 'Mocked response for testing'
                }
              }]
            })
          }
        }
      };
    })
  };
});

describe('AIBrainService', () => {
  let aiBrain: AIBrainService;
  const mockConfig: OpenAIConfig = {
    apiKey: 'test-key',
    model: 'gpt-3.5-turbo',
    maxTokens: 500,
    temperature: 0.7
  };

  beforeEach(() => {
    aiBrain = new AIBrainService(mockConfig);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('should initialize without errors', () => {
    expect(aiBrain).toBeDefined();
  });

  test('should start a new session', () => {
    const sessionId = aiBrain.startSession();
    expect(sessionId).toBeDefined();
    expect(typeof sessionId).toBe('string');
    expect(sessionId.startsWith('session_')).toBeTruthy();
  });

  test('should process input and return a response', async () => {
    const sessionId = aiBrain.startSession();
    const userInput = 'Hello, how are you?';

    const response = await aiBrain.processInput(userInput, sessionId);

    expect(response).toBeDefined();
    expect(typeof response).toBe('string');
    expect(response).toContain('Mocked response');
  });

  test('should maintain conversation context', async () => {
    const sessionId = aiBrain.startSession();

    const firstResponse = await aiBrain.processInput('Hello!', sessionId);
    const secondResponse = await aiBrain.processInput('What did I just say?', sessionId);

    expect(firstResponse).toBeDefined();
    expect(secondResponse).toBeDefined();

    // Verify that context was maintained between calls
    const context = aiBrain.getContext(sessionId);
    expect(context).toBeDefined();
    expect(context!.turns.length).toBeGreaterThan(0);
  });

  test('should handle empty input gracefully', async () => {
    const sessionId = aiBrain.startSession();

    await expect(aiBrain.processInput('', sessionId)).rejects.toThrow('Input cannot be empty');
  });

  test('should end a session', () => {
    const sessionId = aiBrain.startSession();
    const contextBefore = aiBrain.getContext(sessionId);
    expect(contextBefore).toBeDefined();

    aiBrain.endSession(sessionId);
    const contextAfter = aiBrain.getContext(sessionId);
    expect(contextAfter).toBeNull();
  });
});