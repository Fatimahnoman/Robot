// backend/api/server.ts
import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import { SessionManager } from './services/SessionManager';
import { ApiService } from './services/ApiService';
import { errorHandler, ValidationError } from './middleware/errorHandler';
import { requestValidator } from './middleware/requestValidator';
import { OpenAIConfig } from '../ai_brain/src/interfaces/ai-brain.interface';
import { VoiceIOConfig } from '../voice_pipeline/services/voice-io-orchestrator.service';

// Import controllers
import { listenController } from './controllers/listenController';
import { respondController } from './controllers/respondController';
import { speakController } from './controllers/speakController';

// Initialize express app
const app = express();
const PORT = process.env.PORT || 3000;

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// Security middleware
app.use(helmet());

// Enable CORS
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  credentials: true
}));

// Parse JSON bodies
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// File upload handling for audio
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 1
  },
  fileFilter: (req, file, cb) => {
    // Accept only audio files
    if (file.mimetype.startsWith('audio/') ||
        file.originalname.endsWith('.wav') ||
        file.originalname.endsWith('.mp3') ||
        file.originalname.endsWith('.m4a') ||
        file.originalname.endsWith('.ogg')) {
      cb(null, true);
    } else {
      cb(null, false); // Pass null as error and false as accept
      // We'll handle the error in the route handler instead
    }
  }
});

// Initialize session manager
const sessionManager = new SessionManager();

// Initialize shared API service
const openaiConfig: OpenAIConfig = {
  apiKey: process.env.OPENAI_API_KEY!,
  model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
  maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '500'),
  temperature: parseFloat(process.env.OPENAI_TEMPERATURE || '0.7')
};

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

const apiService = new ApiService(sessionManager, openaiConfig, voiceConfig);

// Add session manager and api service to app locals for controllers to access
app.locals.sessionManager = sessionManager;
app.locals.apiService = apiService;

// Routes
app.post('/listen', upload.any(), (req: Request, res: Response) => {
  listenController(req, res, sessionManager, apiService);
});

app.post('/respond', requestValidator(['sessionId', 'input']), (req: Request, res: Response) => {
  respondController(req, res, sessionManager, apiService);
});

app.post('/speak', requestValidator(['text']), (req: Request, res: Response) => {
  speakController(req, res, sessionManager, apiService);
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use('*', (req: Request, res: Response) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.originalUrl
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Humanoid Robot API server is running on port ${PORT}`);
  console.log(`Health check available at http://localhost:${PORT}/health`);
});

export { app, sessionManager };