# Backend API Specification - Phase 3

## Overview
The Backend API module exposes the AI Brain and Voice Pipeline functionalities through REST API endpoints for consumption by frontend applications. This module maintains session and context per user, manages authentication and rate limiting, and returns structured JSON responses optimized for frontend consumption. The API integrates seamlessly with the existing Phase 1 (AI Brain) and Phase 2 (Voice Pipeline) modules.

## Target Audience
- Frontend developers consuming the API
- Mobile application developers
- Third-party integrations
- Hackathon evaluators

## Success Criteria
- `/listen` endpoint receives audio/text input and processes it appropriately
- `/respond` endpoint returns AI text responses with contextual awareness
- `/speak` endpoint returns TTS audio data for playback
- All endpoints respond in real-time with sub-second latency
- Session and context maintained per user across API calls
- Proper error handling and status codes returned
- API documented and tested comprehensively

## Scope

### In Scope
- REST API endpoints for AI Brain and Voice Pipeline integration
- Session management and context preservation per user
- Audio input handling (multipart/form-data for audio uploads)
- Text input handling for direct text processing
- JSON response formatting for frontend consumption
- TTS audio streaming capabilities
- Authentication and rate limiting middleware
- API documentation and testing
- Integration with existing AI Brain and Voice Pipeline modules

### Out of Scope
- Frontend UI or animations
- Physical robot movement controls
- Database persistence (in-memory session storage only)
- WebSocket real-time communication (HTTP REST only)
- OAuth provider integration (basic auth if needed)

## Functional Requirements

### FR-1: Listen Endpoint
- The `/listen` endpoint shall accept both audio and text inputs
- The system shall detect input type (audio file vs text) automatically
- The system shall process audio input through the Voice Pipeline's STT module
- The system shall process text input directly through the AI Brain
- The system shall maintain conversation context within the session
- The system shall return structured JSON response with transcription and metadata

### FR-2: Respond Endpoint
- The `/respond` endpoint shall accept text input and session identifier
- The system shall process input through the AI Brain module
- The system shall maintain conversation context within the session
- The system shall return AI-generated text response with confidence scores
- The system shall include conversation metadata in the response

### FR-3: Speak Endpoint
- The `/speak` endpoint shall accept text input and return audio stream
- The system shall process text through the Voice Pipeline's TTS module
- The system shall return audio in standard formats (MP3/WAV)
- The system shall include lip-sync timing data in the response headers
- The system shall support streaming audio responses

### FR-4: Session Management
- The system shall create and manage user sessions via session identifiers
- The system shall maintain conversation context across multiple requests
- The system shall handle session expiration and cleanup
- The system shall support concurrent user sessions
- The system shall provide session status and context inspection endpoints

### FR-5: Error Handling
- The system shall return appropriate HTTP status codes for different error conditions
- The system shall provide meaningful error messages for client consumption
- The system shall handle invalid input formats gracefully
- The system shall implement rate limiting to prevent abuse
- The system shall log errors for debugging and monitoring

## Non-Functional Requirements

### NFR-1: Performance
- API response time: <500ms for typical requests
- Support for concurrent users: minimum 50 simultaneous sessions
- Audio processing time: <2 seconds for typical audio files
- Throughput: minimum 100 requests per minute

### NFR-2: Reliability
- Handle OpenAI API failures gracefully with fallbacks
- Implement circuit breaker pattern for external API calls
- Session persistence during temporary service outages
- Comprehensive error logging and monitoring

### NFR-3: Security
- Secure session management to prevent session hijacking
- Input validation to prevent injection attacks
- Rate limiting to prevent API abuse
- Secure handling of audio files and temporary storage

### NFR-4: Scalability
- Stateless design allowing horizontal scaling
- Modular architecture supporting future enhancements
- Configurable resource allocation based on load

## Technical Specifications

### API Endpoints

#### POST /listen
- Accepts: multipart/form-data with audio file OR application/json with text
- Query Parameters: `sessionId` (optional, creates new if not provided)
- Response: JSON with transcription, response, and session info
```
{
  "sessionId": "string",
  "transcription": "string",
  "response": "string",
  "confidence": "number",
  "context": {
    "turns": "number",
    "lastInteraction": "ISODateString"
  },
  "audioMetadata": {
    "duration": "number",
    "format": "string",
    "size": "number"
  }
}
```

#### POST /respond
- Accepts: application/json with text and session ID
```
{
  "sessionId": "string",
  "input": "string",
  "context": {
    "preserveHistory": "boolean"
  }
}
```
- Response: JSON with AI response and session context
```
{
  "sessionId": "string",
  "response": "string",
  "confidence": "number",
  "context": {
    "turns": "number",
    "lastInteraction": "ISODateString"
  }
}
```

#### POST /speak
- Accepts: application/json with text and voice parameters
```
{
  "text": "string",
  "voiceId": "string",
  "speed": "number",
  "pitch": "number",
  "sessionId": "string"
}
```
- Response: Audio stream (MP3/WAV) with headers containing lip-sync data

### Session Management
- Sessions identified by UUID tokens
- In-memory storage with configurable TTL (default 30 minutes)
- Automatic cleanup of expired sessions
- Session context includes conversation history (last 5 turns)

### External Dependencies
- Express.js or Fastify for HTTP server
- Multer for file upload handling
- Existing AI Brain and Voice Pipeline modules
- OpenAI API for processing

## Architecture Considerations

### API Gateway Pattern
- Centralized request handling and routing
- Cross-cutting concerns (logging, authentication, rate limiting)
- Request/response transformation

### Session Context Management
- In-memory session store with TTL
- Conversation context preservation
- Thread-safe access to session data

### Error Boundary Strategy
- Per-request error handling
- Graceful degradation for external service failures
- Detailed error responses for client debugging

## Acceptance Criteria

### Test Scenario 1: Audio Input Processing
- Given a client sends an audio file to `/listen`
- When the API processes the request
- Then the system returns a JSON response with transcription
- And the system also returns the AI-generated response
- And the system creates or updates the session context
- And the response time is under 2 seconds

### Test Scenario 2: Text Input Processing
- Given a client sends text to `/listen` or `/respond`
- When the API processes the request
- Then the system returns a JSON response with AI-generated text
- And the conversation context is maintained
- And the response time is under 1 second

### Test Scenario 3: TTS Audio Generation
- Given a client sends text to `/speak`
- When the API processes the request
- Then the system returns an audio stream
- And the audio is in the correct format
- And lip-sync timing data is provided in headers
- And the response time is under 2 seconds

### Test Scenario 4: Session Continuity
- Given a user has an active session
- When the user makes multiple consecutive requests
- Then the conversation context is preserved across requests
- And the session remains active within the TTL window
- And context switching works appropriately between users

## Implementation Constraints
- Use OpenAI SDK for AI processing as specified
- Integrate with existing Phase 1 and Phase 2 modules
- Follow spec-first development methodology
- Place all backend code in `backend/api/` folder
- Maintain clean separation between API layer and business logic

## Future Considerations
- WebSocket support for real-time communication
- Advanced authentication (JWT, OAuth)
- Database persistence for long-term context
- Caching layer for improved performance
- Analytics and usage tracking
- API versioning strategy