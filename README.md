# Humanoid Robot AI System

This project implements an AI system for a humanoid robot with multiple phases of development.

## Project Structure

```
├── backend/                 # All backend modules
│   ├── ai_brain/           # Phase 1: Core AI Brain
│   │   ├── src/            # Source code
│   │   ├── __tests__/      # Tests
│   │   ├── phase1_ai_brain.ts # Main entry point
│   │   └── tsconfig.json
│   ├── voice_pipeline/     # Phase 2: Voice Input/Output
│   │   ├── services/       # Service implementations
│   │   ├── interfaces/     # Type definitions
│   │   ├── utils/          # Utility functions
│   │   ├── __tests__/      # Tests
│   │   ├── phase2_voice_io.ts # Main entry point
│   │   └── tsconfig.json
│   ├── api/                # Phase 3: API Layer (future)
│   └── context/            # Phase 4: Context Management (future)
├── frontend/               # All frontend modules (future phases)
│   ├── ui/                 # UI components
│   ├── animations/         # Animation systems
│   ├── audio_player/       # Audio playback
│   └── movement/           # Movement simulation
├── specs/                  # All specifications, plans, and tasks
│   ├── phase1_ai_brain_spec/    # Phase 1 specifications
│   └── phase2_voice_io_spec/    # Phase 2 specifications
└── history/                # Prompt history records
```

## Phases

### Phase 1: Core AI Brain (`backend/ai_brain/`)
- Natural language understanding and intent recognition
- Conversation context management
- Response generation using OpenAI API
- Session management for individual conversations

### Phase 2: Voice Pipeline (`backend/voice_pipeline/`)
- Speech-to-Text (STT) using OpenAI Whisper
- Text-to-Speech (TTS) using OpenAI TTS
- Lip-sync data generation for animations
- Audio stream management and real-time processing

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy environment file and add your OpenAI API key:
```bash
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY
```

## Development

### Running Phase 1 (AI Brain)
```bash
npm run dev                    # Run AI Brain directly
npm run build:ai-brain        # Build AI Brain module
npm run test:ai-brain         # Run AI Brain tests
```

### Running Phase 2 (Voice Pipeline)
```bash
npm run dev:voice             # Run Voice Pipeline directly
npm run build:voice-pipeline  # Build Voice Pipeline module
npm run test:voice            # Run Voice Pipeline tests
```

## Testing

Run all tests:
```bash
npm test
```

## Technologies Used

- Node.js & TypeScript
- OpenAI API (GPT, Whisper, TTS)
- Audio processing with FFmpeg
- Jest for testing

## Environment Variables

- `OPENAI_API_KEY` - Your OpenAI API key (required)

## License

MIT