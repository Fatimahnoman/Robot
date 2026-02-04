# Humanoid Robot API - Phase 3

This module implements the backend API for the humanoid robot system, exposing the AI Brain and Voice Pipeline functionality through REST endpoints.

## API Endpoints

### POST /listen
Accepts both audio files and text input, processes them through the appropriate pipelines, and returns AI-generated responses.

**Request Body Options:**
- Text input: `{ "input": "text to process", "sessionId": "optional session id" }`
- Audio file: multipart/form-data upload with audio file

**Response:**
```json
{
  "sessionId": "session identifier",
  "transcription": "text from audio (if audio input)",
  "response": "AI-generated response",
  "confidence": "confidence score",
  "context": {
    "turns": "number of conversation turns",
    "lastInteraction": "timestamp of last interaction"
  },
  "audioMetadata": {
    "duration": "duration in seconds",
    "format": "audio format",
    "size": "file size in bytes"
  }
}
```

### POST /respond
Processes text input through the AI Brain and returns a response while maintaining conversation context.

**Request Body:**
```json
{
  "input": "text to process",
  "sessionId": "existing session id"
}
```

**Response:**
```json
{
  "sessionId": "session identifier",
  "response": "AI-generated response",
  "confidence": "confidence score",
  "context": {
    "turns": "number of conversation turns",
    "lastInteraction": "timestamp of last interaction"
  }
}
```

### POST /speak
Converts text to speech audio and returns an audio stream.

**Request Body:**
```json
{
  "text": "text to convert to speech",
  "voiceId": "voice identifier (optional)",
  "speed": "speaking speed (optional)",
  "pitch": "voice pitch (optional)",
  "sessionId": "session identifier (optional)"
}
```

**Response:**
- Audio stream (MP3 format)
- Lip-sync data in `X-LipSync-Data` header

### GET /health
Returns health status of the API server.

## Session Management

The API maintains conversation context using session identifiers. If no session ID is provided, a new session will be created automatically. Sessions expire after 30 minutes of inactivity.

## Environment Variables

- `OPENAI_API_KEY`: Your OpenAI API key (required)
- `OPENAI_MODEL`: OpenAI model to use (default: gpt-3.5-turbo)
- `OPENAI_MAX_TOKENS`: Maximum tokens for responses (default: 500)
- `OPENAI_TEMPERATURE`: Response randomness (default: 0.7)
- `PORT`: Server port (default: 3000)
- `ALLOWED_ORIGINS`: Comma-separated list of allowed origins for CORS (default: *)

## Running the API

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev:api

# Build the API
npm run build:api

# Run in production mode
npm run start:api
```

## Testing

```bash
# Run API tests
npm run test:api
```