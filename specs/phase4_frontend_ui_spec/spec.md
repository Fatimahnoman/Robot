# Frontend Robot UI Specification - Phase 4

## Overview
The Frontend Robot UI module provides a web-based interface for interacting with the humanoid robot system. The interface displays a robot avatar with animated mouth movements synchronized to speech, captures user input (text and voice), and communicates with the backend API endpoints. The UI is designed to be responsive and accessible on standard laptop screens.

## Target Audience
- End users interacting with the robot system
- Developers testing the robot functionality
- Hackathon evaluators

## Success Criteria
- Robot avatar is prominently displayed and visually appealing
- Mouth animation synchronizes accurately with TTS audio playback
- Text and voice input are captured and sent to backend API endpoints
- Minimal UI with intuitive controls (speak, listen, move buttons)
- Responsive layout that works well on standard laptop screens
- Smooth animation performance without lag
- Clear visual feedback for user interactions

## Scope

### In Scope
- Robot avatar display with basic visual design
- Lip-sync animation system for mouth movements
- Text input field for typed communication
- Voice input capture and transmission
- API integration with Phase 3 backend endpoints
- Minimal control buttons (speak, listen, move)
- Responsive layout for laptop/desktop screens
- Visual feedback for user interactions
- Audio playback controls
- Cross-browser compatibility

### Out of Scope
- Advanced animations beyond lip-sync (arm/leg movements, expressions)
- Physical robot movement controls
- 3D rendering or complex graphics
- Mobile-specific optimizations
- Advanced gesture recognition
- Video streaming capabilities

## Functional Requirements

### FR-1: Robot Avatar Display
- The system shall display a robot avatar/logo prominently on the screen
- The avatar shall be scalable and responsive to different screen sizes
- The avatar shall include basic visual elements (body, head, eyes, mouth)
- The avatar shall support different states (idle, speaking, listening)
- The avatar shall provide visual feedback during interactions

### FR-2: Lip-Sync Animation
- The system shall animate the robot's mouth based on lip-sync data from backend
- The animation shall synchronize with TTS audio playback
- The system shall support different mouth shapes/positions based on phonemes
- The animation shall be smooth with 30+ FPS performance
- The system shall handle animation timing accurately

### FR-3: User Input Capture
- The system shall provide a text input field for typed messages
- The system shall capture voice input through browser microphone API
- The system shall transmit text input to backend `/listen` endpoint
- The system shall transmit voice input to backend `/listen` endpoint
- The system shall provide visual feedback during voice recording

### FR-4: API Communication
- The system shall send text input to Phase 3 backend API
- The system shall send voice recordings to Phase 3 backend API
- The system shall receive and process responses from backend
- The system shall handle API errors gracefully
- The system shall provide loading states during API requests

### FR-5: Control Interface
- The system shall provide a "Speak" button to trigger TTS playback
- The system shall provide a "Listen" button to capture voice input
- The system shall provide a "Move" button for testing purposes
- The system shall provide clear visual indication of button states
- The system shall handle button interactions with appropriate feedback

## Non-Functional Requirements

### NFR-1: Performance
- Animation performance: 30+ FPS for lip-sync animation
- API response time: Visual feedback within 300ms of request
- Page load time: Under 2 seconds on standard broadband
- Audio playback: Minimal latency (under 200ms)
- UI responsiveness: No blocking during API calls

### NFR-2: Usability
- Intuitive interface with minimal learning curve
- Clear visual hierarchy and information organization
- Accessible design following WCAG 2.1 guidelines
- Responsive layout adapting to different screen sizes
- Consistent interaction patterns

### NFR-3: Compatibility
- Support for modern browsers (Chrome, Firefox, Safari, Edge)
- Responsive design for laptop/desktop screens (1366x768 and above)
- Cross-platform compatibility (Windows, macOS, Linux)
- Touchscreen support for compatible devices

### NFR-4: Reliability
- Graceful handling of network errors
- Fallback mechanisms for API failures
- Proper error messaging to users
- Persistent UI state where appropriate

## Technical Specifications

### Frontend Technologies
- HTML5 for structure
- CSS3 for styling and animations
- JavaScript (ES6+) for interactivity
- Web Audio API for audio processing
- MediaDevices API for microphone access
- Fetch API for backend communication

### UI Components

#### Robot Avatar Component
- SVG or canvas-based avatar rendering
- Separate layers for different body parts
- Animated mouth element for lip-sync
- State indicators (idle, speaking, listening)

#### Lip-Sync Animation System
- Animation controller based on phoneme/viseme data
- Frame-based animation system
- Timing synchronization with audio playback
- Smooth interpolation between mouth positions

#### Audio Input System
- Microphone access using MediaDevices API
- Audio recording and processing
- File upload for recorded audio
- Visual feedback during recording

#### API Client
- HTTP client for communicating with Phase 3 backend
- Request/response handling
- Error handling and retry logic
- Loading state management

### API Endpoints Integration
- POST `/listen` - Send text or audio input
- POST `/respond` - Send text-only input
- POST `/speak` - Request TTS audio
- GET `/health` - Check backend status

### File Structure
```
frontend/
├── ui/
│   ├── index.html
│   ├── styles.css
│   └── script.js
├── animations/
│   ├── lip-sync.js
│   ├── avatar-states.js
│   └── mouth-animation.js
├── audio_player/
│   ├── audio-handler.js
│   ├── recorder.js
│   └── player.js
└── movement/ (future use)
```

### UI Layout Structure
- Header: Robot title/logo
- Main area: Robot avatar display
- Controls section: Speak, Listen, Move buttons
- Input area: Text input field
- Status area: Interaction feedback

## Architecture Considerations

### Client-Server Communication
- REST API calls to Phase 3 backend
- JSON request/response format
- Error handling and retry mechanisms
- Loading state management

### Animation Architecture
- Canvas-based or CSS-based animation depending on performance
- Frame-rate management for smooth animation
- Animation queue system for lip-sync data
- Synchronization with audio playback

### Audio Processing Pipeline
- Browser-based audio recording
- File upload to backend API
- Audio playback with timing synchronization
- Volume and quality controls

## Acceptance Criteria

### Test Scenario 1: Robot Avatar Display
- Given a user opens the UI in a browser
- When the page loads
- Then the robot avatar is displayed prominently
- And the avatar scales appropriately for the screen size
- And the avatar shows the idle state initially

### Test Scenario 2: Lip-Sync Animation
- Given the robot is playing TTS audio
- When lip-sync data is received from backend
- Then the robot's mouth animates accordingly
- And the animation is synchronized with the audio
- And the animation performs smoothly (>30 FPS)

### Test Scenario 3: Text Input
- Given the user types a message in the text field
- When the user submits the input
- Then the text is sent to the backend `/listen` endpoint
- And the robot responds appropriately
- And the UI provides visual feedback

### Test Scenario 4: Voice Input
- Given the user clicks the "Listen" button
- When the user speaks into the microphone
- Then the audio is captured and sent to the backend
- And the robot responds appropriately
- And the UI shows recording feedback

### Test Scenario 5: Responsive Layout
- Given the UI is viewed on different screen sizes
- When the page is resized
- Then the layout adjusts appropriately
- And all elements remain accessible and usable
- And the robot avatar remains visible and proportional

## Implementation Constraints
- Frontend files must be placed in the `frontend/` folder
- Use HTML, CSS, and JavaScript (vanilla or lightweight framework)
- Connect only to Phase 3 backend API endpoints
- Follow spec-first development methodology
- Focus on lip-sync animation only, not other advanced animations
- Do not implement physical robot movement controls

## Future Considerations
- Advanced facial expressions beyond lip-sync
- Gesture recognition integration
- Mobile-responsive optimizations
- Accessibility improvements
- Theme customization options
- Advanced audio processing features