// backend/api/__tests__/api.test.ts
import request from 'supertest';
import { app } from '../server';
import { SessionManager } from '../services/SessionManager';
import { v4 as uuidv4 } from 'uuid';

describe('Humanoid Robot API', () => {
  let sessionManager: SessionManager;

  beforeAll(() => {
    sessionManager = new SessionManager();
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status');
      expect(response.body.status).toBe('OK');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
    });
  });

  describe('POST /listen', () => {
    it('should process text input and return response', async () => {
      const sessionId = uuidv4();
      const response = await request(app)
        .post('/listen')
        .send({
          input: 'Hello, how are you?',
          sessionId
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('sessionId');
      expect(response.body).toHaveProperty('response');
      expect(response.body).toHaveProperty('context');
      expect(response.body.sessionId).toBe(sessionId);
    });

    it('should create a new session if none provided', async () => {
      const response = await request(app)
        .post('/listen')
        .send({
          input: 'Hello, how are you?'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('sessionId');
      expect(response.body).toHaveProperty('response');
      expect(response.body).toHaveProperty('context');
    });
  });

  describe('POST /respond', () => {
    it('should process text and return AI response', async () => {
      const sessionId = uuidv4();
      // First create a session by calling listen
      await request(app)
        .post('/listen')
        .send({
          input: 'Hello',
          sessionId
        });

      const response = await request(app)
        .post('/respond')
        .send({
          input: 'How are you today?',
          sessionId
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('sessionId');
      expect(response.body).toHaveProperty('response');
      expect(response.body.sessionId).toBe(sessionId);
    });

    it('should return error for invalid session', async () => {
      const invalidSessionId = 'invalid-session-id';
      const response = await request(app)
        .post('/respond')
        .send({
          input: 'How are you?',
          sessionId: invalidSessionId
        });

      expect(response.status).toBe(500); // Error since session doesn't exist
    });
  });

  describe('POST /speak', () => {
    it('should return audio for text input', async () => {
      const response = await request(app)
        .post('/speak')
        .send({
          text: 'Hello, this is a test of the speak endpoint.'
        });

      // The speak endpoint returns audio data, so status should be 200
      // and content-type should be audio
      expect(response.status).toBe(200);
    });
  });

  describe('Error handling', () => {
    it('should return 404 for non-existent endpoint', async () => {
      const response = await request(app).get('/nonexistent');
      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });
  });
});