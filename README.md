# 👽 Alien Civilization Simulator

A long-form, AI-powered world simulation game where you observe the evolution of alien species across billions of years.

## 🚀 Quick Start

```bash
# Install all dependencies (backend + frontend)
npm run install-all

# Start development server (backend on port 8000, frontend on port 3000)
npm run dev
```

## 🏗️ Architecture

```
Alien-Civilization-Simulator/
├── backend/              # Node.js + Express backend
│   ├── api/              # REST API routes and controllers
│   ├── ai/               # AI integration (GM, O2, providers)
│   ├── engine/           # Simulation core (time, events, probability)
│   ├── world/            # World state, generation, validation
│   └── config/           # Configuration files
├── frontend/             # React + TypeScript UI
└── data/                 # Persistent simulation data
```

## 🔧 Technology Stack

### Backend

- **Runtime**: Node.js (v18+)
- **Framework**: Express
- **Storage**: JSON files (data/ directory)
- **AI**: Pluggable providers (OpenAI, Anthropic, Gemini, Mock)

### Frontend

- **Framework**: React 18
- **Language**: TypeScript
- **Styling**: CSS Modules
- **State**: React Hooks

## 📖 Development Phases

| Phase | Version | Description | Status |
|---|---|---|---|
| Foundation | v0.1 | Project structure, basic UI | ✅ Complete |
| Core Simulation | v0.2 | World state, planet generation, species | 🔄 In Progress |
| AI Layer | v0.3 | GM narration, O2 personality | 📋 Planned |
| Civilization | v0.4 | Settlements, government, economy | 📋 Planned |
| Society | v0.5 | Individuals, culture, language | 📋 Planned |
| Planet Simulation | v0.6 | Tectonics, climate, ice ages | 📋 Planned |
| Advanced AI | v0.7 | Multiple observers, analysts | 📋 Planned |
| UI Polish | v0.8 | Charts, timeline, planet map | 📋 Planned |
| Optimization | v0.9 | Performance, caching, testing | 📋 Planned |
| Public Release | v1.0 | Complete simulation | 📋 Planned |

## 🧪 Running Tests

```
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test
```

## 📁 Data Directory

The `data/` directory stores all persistent simulation data:

- `worldState.json` - Current simulation state
- `narrationHistory.json` - GM narration log
- `milestones.json` - Milestone history
- `observerLog.json` - O2 commentary
- `save_*.json` - Save files

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/simulation/init` | Initialize a new game |
| POST | `/api/v1/simulation/advance` | Advance simulation time |
| GET | `/api/v1/world/state` | Get current world state |
| POST | `/api/v1/ai/ask` | Ask the GM a question |
| GET | `/api/v1/saves` | List all saves |
| POST | `/api/v1/saves/save` | Save the game |

## 📝 License

MIT

