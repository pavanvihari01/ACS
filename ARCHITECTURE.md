# Alien Civilization Simulator - Architecture

## Overview

ACS is a simulation-first game engine with three main layers:

```

┌─────────────────────────────────────────┐
│           Frontend (React)              │
│   UI / Narration / Controls             │
└──────────────────┬──────────────────────┘
│ REST API
┌──────────────────▼──────────────────────┐
│           Backend (Express)             │
│   API Routes / Controllers              │
└──────────────────┬──────────────────────┘
│
┌──────────────────▼──────────────────────┐
│          Simulation Engine              │
│   Orchestrates all subsystems           │
└──────────────────┬──────────────────────┘
│
┌──────────────────▼──────────────────────┐
│           Subsystems                    │
│  ┌──────────┐  ┌──────────┐           │
│  │  World   │  │  Time    │           │
│  │ Generator│  │ Engine   │           │
│  └──────────┘  └──────────┘           │
│  ┌──────────┐  ┌──────────┐           │
│  │  Species │  │  Event   │           │
│  │ Generator│  │ Engine   │           │
│  └──────────┘  └──────────┘           │
│  ┌──────────┐  ┌──────────┐           │
│  │  Threat  │  │Probability│           │
│  │  Engine  │  │  Engine  │           │
│  └──────────┘  └──────────┘           │
└──────────────────┬──────────────────────┘
│
┌──────────────────▼──────────────────────┐
│          Data Models                    │
│  Planet / Species / Threat / Milestone  │
│  HistoryEvent                           │
└──────────────────┬──────────────────────┘
│
┌──────────────────▼──────────────────────┐
│          Validation Layer               │
│   World Validator / Model Validation    │
└──────────────────┬──────────────────────┘
│
┌──────────────────▼──────────────────────┐
│          Persistence                    │
│   JSON Storage / Save/Load              │
└─────────────────────────────────────────┘

```

## Core Concepts

### Simulation Tick
The fundamental unit of simulation. Each tick:

1. Validates the current world state
2. Advances time
3. Updates all subsystems
4. Generates events
5. Validates the new state
6. Saves to disk

### World State
The single source of truth for the simulation:

```javascript
{
  planet: Planet,
  species: Species[],
  activeThreats: Threat[],
  milestones: Milestone[],
  observerLog: ObserverEntry[],
  simulationYear: string,
  timeMode: string,
  hidden: {
    diseaseRisk: number,
    cropYield: number,
    socialStability: number,
    // etc.
  }
}
```

### Data Flow

```
User Input → API → Simulation Engine → Subsystems → Models → Validation → Persistence
                                                                          ↓
Frontend ← API ← World State ← ← ← ← ← ← ← ← ← ← ← ← ← ← ← ← ← ← ← ← ← ←
```

## Module Responsibilities

### Backend/Engine

- `simulationEngine.js` - Orchestrates all simulation components
- `simulationTick.js` - Executes a single simulation tick
- `timeEngine.js` - Manages time flow and modes
- `eventEngine.js` - Generates and processes events
- `probabilityEngine.js` - Provides deterministic randomness
- `milestoneEngine.js` - Tracks significant events

### Backend/World

- `worldState.js` - Central state management
- `worldGenerator.js` - Creates new worlds
- `planetGenerator.js` - Generates planets
- `speciesGenerator.js` - Generates species
- `worldValidator.js` - Validates world state

### Backend/Models

- `Planet.js` - Planet data with validation
- `Species.js` - Species data with lifecycle
- `Threat.js` - Threat data with state transitions
- `Milestone.js` - Milestone data
- `HistoryEvent.js` - Historical event data

### Backend/AI

- `aiManager.js` - AI orchestration
- `gm.js` - Game Master narration
- `o2.js` - Observer 2 personality
- `promptBuilder.js` - Builds AI prompts
- `providers/` - AI provider integrations

### Backend/API

- `routes.js` - REST API endpoints
- `controllers/` - Request handlers
- `middleware/` - Request processing

## State Management

### Loading Flow

1. App starts → Loads world state from disk
1. If no state → Creates new world
1. Validates loaded state
1. Ready for simulation

### Saving Flow

1. After each tick → Validate state
1. Save to JSON files
1. Compress history if needed

### Save Files

- `worldState.json` - Current simulation state
- `narrationHistory.json` - GM/O2 narration log
- `milestones.json` - All milestones
- `observerLog.json` - O2 commentary
- `save_*.json` - Named save files

## Time System

### Modes

- **Paused**: No time passes, user can examine state
- **Real-time**: Slow, detailed narration
- **Fast-forward**: Skip minor events
- **Jump-to-event**: Skip to next significant event

### Time Scales

- **Early evolution**: 5-50M PY per tick
- **Proto-People**: 500K-5M PY per tick
- **Civilization**: 10K-500K PY per tick
- **Modern**: 1-1000 PY per tick

## AI Integration

### GM (Game Master)

- Narrates events factually
- Never invents outcomes
- Explains causes from simulation history
- Answers player questions

### O2 (Observer 2)

- Curious, emotionally engaged personality
- Reacts to events
- Can be wrong
- Remembers favorites and predictions

### Prompt Building

- Includes full world state
- Includes history and milestones
- Respects no-plot-armor rule
- Uses structured formatting

## Development Guidelines

### Adding New Features

1. Add data model in `models/`
1. Add generator in `world/` if needed
1. Add engine logic in `engine/`
1. Update simulation tick
1. Add validation rules
1. Write tests
1. Update this document

### Testing

- Unit tests for models
- Integration tests for subsystems
- End-to-end tests for simulation ticks
- World validator tests

### Performance Considerations

- Keep world state in memory
- Batch writes to disk
- Compress old history
- Use efficient data structures
- Profile tick performance

## Future Architecture

### Planned Subsystems

- Civilization Engine
- Culture Engine
- Language Engine
- Individual Engine
- Economy Engine
- Diplomacy Engine

### Scaling

- Modular save structure
- Context window compression
- Event streaming
- Multi-threaded ticks

