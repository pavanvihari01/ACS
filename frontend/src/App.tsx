import React, { useState, useEffect, useRef } from 'react';
import './App.css';

// Types
interface WorldState {
  simulationYear: string;
  timeMode: string;
  planetType: string;
  species: Species[];
  activeThreats: Threat[];
  milestones: Milestone[];
  milestoneCount: number;
  observerLog: ObserverEntry[];
  environment: Environment;
  planet: Planet | null;
}

interface Species {
  id: string;
  nickname: string;
  tier: number;
  status: string;
  traits: {
    locomotion: string;
    socialStructure: string;
    diet: string;
    lifespan: number;
    reproduction: string;
    toolUse: string;
    fire: string;
    language: string;
    technology: string;
  };
  population: string;
  distribution: string;
  evolutionaryPressures: string[];
}

interface Threat {
  id: string;
  type: string;
  probability: number;
  timeToEvent: string;
  status: string;
  affectedArea: string;
  description?: string;
}

interface Milestone {
  id: string;
  number: number;
  name: string;
  species: string;
  year: string;
  description: string;
  type: string;
}

interface ObserverEntry {
  type: 'o2' | 'o1';
  content: string;
  timestamp: string;
}

interface Environment {
  climate: string;
  atmosphere: string;
  geology: string;
  seaLevel: string;
  iceCaps: string;
  temperature: number;
  oceans: number;
}

interface Planet {
  type: string;
  size: number;
  gravity: number;
  atmosphere: string;
  oceans: number;
  continents: number;
  climate: string;
  biomes: string[];
  temperature: number;
}

interface NarrationEntry {
  type: 'gm' | 'o2' | 'o1';
  content: string;
}

function App() {
  const [worldState, setWorldState] = useState<WorldState | null>(null);
  const [narrationHistory, setNarrationHistory] = useState<NarrationEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [timeMode, setTimeMode] = useState<'real-time' | 'fast-forward' | 'paused'>('paused');
  const [input, setInput] = useState('');
  const [showStatus, setShowStatus] = useState(true);
  const narrationEndRef = useRef<HTMLDivElement>(null);

  // Load initial state on mount
  useEffect(() => {
    loadInitialState();
  }, []);

  // Scroll to bottom when narration updates
  useEffect(() => {
    if (narrationEndRef.current) {
      narrationEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [narrationHistory]);

  const loadInitialState = async () => {
    try {
      const response = await fetch('/api/v1/world/state');
      const data = await response.json();
      if (data.success && data.data) {
        setWorldState(data.data);
        setTimeMode(data.data.timeMode || 'paused');
        setIsInitialized(true);
      }
    } catch (error) {
      console.error('Failed to load initial state:', error);
    }
  };

  const initializeGame = async (planetType: string = 'terrestrial') => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/v1/simulation/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planetType }),
      });
      const data = await response.json();
      if (data.success) {
        await loadInitialState();
        setNarrationHistory((prev) => [
          ...prev,
          { type: 'gm', content: `🌍 Game initialized on ${planetType} planet.` },
          { type: 'o2', content: '🔭 Let\'s watch what happens, O1!' },
        ]);
      }
    } catch (error) {
      console.error('Failed to initialize game:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const advanceTime = async (mode: 'real-time' | 'fast-forward') => {
    if (!isInitialized) return;
    setIsLoading(true);
    try {
      const response = await fetch('/api/v1/simulation/advance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          amount: mode === 'real-time' ? 1000 : 100000,
        }),
      });
      const data = await response.json();
      if (data.success) {
        if (data.data.state) {
          setWorldState(data.data.state);
          setTimeMode(data.data.mode || timeMode);
        }

        // Get AI narration
        const aiResponse = await fetch('/api/v1/ai/narrate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode }),
        });
        const aiData = await aiResponse.json();
        if (aiData.success) {
          setNarrationHistory((prev) => [...prev, { type: 'gm', content: aiData.data }]);
        }

        // Get O2 response
        const o2Response = await fetch('/api/v1/ai/o2', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ context: `The simulation advanced in ${mode} mode.` }),
        });
        const o2Data = await o2Response.json();
        if (o2Data.success) {
          setNarrationHistory((prev) => [...prev, { type: 'o2', content: o2Data.data }]);
        }
      }
    } catch (error) {
      console.error('Failed to advance time:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePause = async () => {
    if (!isInitialized) return;
    setIsLoading(true);
    try {
      const endpoint =
        timeMode === 'paused' ? '/api/v1/simulation/resume' : '/api/v1/simulation/pause';
      const response = await fetch(endpoint, { method: 'POST' });
      const data = await response.json();
      if (data.success) {
        setTimeMode(data.data.mode);
        if (data.data.message) {
          setNarrationHistory((prev) => [...prev, { type: 'gm', content: data.data.message }]);
        }
      }
    } catch (error) {
      console.error('Failed to toggle pause:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || !isInitialized) return;
    const userMessage = input.trim();
    setInput('');
    setIsLoading(true);

    try {
      setNarrationHistory((prev) => [...prev, { type: 'o1', content: userMessage }]);

      const response = await fetch('/api/v1/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: userMessage }),
      });
      const data = await response.json();

      if (data.success && data.data) {
        setNarrationHistory((prev) => [...prev, { type: 'gm', content: data.data }]);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const renderStatusPanel = () => {
    if (!worldState) return null;

    const tierNames = [
      'Animal',
      'Highly Intelligent Animal',
      'Proto-People',
      'Early Civilization',
      'Developing Civilization',
      'Industrial Civilization',
      'Scientific Civilization',
      'Spacefaring Civilization',
    ];
    const activeSpecies = worldState.species?.filter((s) => s.status !== 'extinct') || [];

    return (
      <div className="status-panel">
        <div className="status-header">
          <h3>🌍 Status</h3>
          <button className="status-toggle" onClick={() => setShowStatus(!showStatus)}>
            {showStatus ? '▼' : '▶'}
          </button>
        </div>
        {showStatus && (
          <div className="status-content">
            <div className="status-item">
              <span className="status-label">Year:</span>
              <span className="status-value">{worldState.simulationYear || '0 PY'}</span>
            </div>
            <div className="status-item">
              <span className="status-label">Mode:</span>
              <span className="status-value">{worldState.timeMode}</span>
            </div>
            <div className="status-item">
              <span className="status-label">Planet:</span>
              <span className="status-value">{worldState.planetType}</span>
            </div>
            <div className="status-item">
              <span className="status-label">Species:</span>
              <span className="status-value">{activeSpecies.length} active</span>
            </div>
            <div className="status-item">
              <span className="status-label">Milestones:</span>
              <span className="status-value">{worldState.milestones?.length || 0}</span>
            </div>
            <div className="status-divider"></div>
            {activeSpecies.length > 0 && (
              <div className="status-species-list">
                <div className="status-label">Species:</div>
                {activeSpecies.slice(0, 5).map((s, i) => (
                  <div key={i} className="status-species-item">
                    <span className="species-name">{s.nickname}</span>
                    <span className="species-tier">{tierNames[s.tier] || 'Unknown'}</span>
                    <span className={`species-status ${s.status}`}>{s.status}</span>
                  </div>
                ))}
                {activeSpecies.length > 5 && (
                  <div className="species-more">+{activeSpecies.length - 5} more</div>
                )}
              </div>
            )}
            {(worldState.activeThreats || []).length > 0 && (
              <>
                <div className="status-divider"></div>
                <div className="status-threats">
                  <div className="status-label">Threats:</div>
                  {(worldState.activeThreats || []).slice(0, 3).map((t, i) => (
                    <div key={i} className="status-threat-item">
                      <span className="threat-type">{t.type}</span>
                      <span className="threat-probability">
                        {(t.probability * 100).toFixed(1)}%
                      </span>
                      <span className={`threat-status ${t.status}`}>{t.status}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>👽 Alien Civilization Simulator</h1>
        <span className="header-year">{worldState?.simulationYear || 'Waiting...'}</span>
      </header>
      <div className="app-body">
        <div className="main-area">
          <div className="narration-feed">
            <div className="narration-header">
              <h2>📜 Narration</h2>
              <div className="narration-controls">
                <button
                  className={`control-btn ${timeMode === 'paused' ? 'active' : ''}`}
                  onClick={togglePause}
                  disabled={!isInitialized || isLoading}
                >
                  {timeMode === 'paused' ? '▶' : '⏸'}
                </button>
                <button
                  className={`control-btn ${timeMode === 'real-time' ? 'active' : ''}`}
                  onClick={() => advanceTime('real-time')}
                  disabled={!isInitialized || isLoading}
                >
                  ⏱
                </button>
                <button
                  className={`control-btn ${timeMode === 'fast-forward' ? 'active' : ''}`}
                  onClick={() => advanceTime('fast-forward')}
                  disabled={!isInitialized || isLoading}
                >
                  ⏩
                </button>
              </div>
            </div>
            <div className="narration-content">
              {narrationHistory.length === 0 ? (
                <div className="narration-empty">
                  {isInitialized ? (
                    <p>Type a command or advance time to begin watching.</p>
                  ) : (
                    <div className="start-game-prompt">
                      <p>Start a new simulation to watch a world evolve.</p>
                      <div className="planet-options">
                        <button onClick={() => initializeGame('terrestrial')}>🌍 Terrestrial</button>
                        <button onClick={() => initializeGame('oceanic')}>🌊 Oceanic</button>
                        <button onClick={() => initializeGame('desert')}>🏜️ Desert</button>
                        <button onClick={() => initializeGame('jungle')}>🌴 Jungle</button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                narrationHistory.map((entry, index) => (
                  <div key={index} className={`narration-entry ${entry.type}`}>
                    <span className="entry-label">
                      {entry.type === 'gm' ? '📡 GM' : entry.type === 'o2' ? '🔭 O2' : '👤 O1'}
                    </span>
                    <span className="entry-content">{entry.content}</span>
                  </div>
                ))
              )}
              <div ref={narrationEndRef} />
            </div>
            <div className="narration-input">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={
                  isInitialized ? 'Ask a question or type a command...' : 'Start a game first...'
                }
                disabled={!isInitialized || isLoading}
              />
              <button
                onClick={handleSend}
                disabled={!isInitialized || isLoading || !input.trim()}
              >
                {isLoading ? '⏳' : 'Send'}
              </button>
            </div>
          </div>
        </div>
        <div className="sidebar">{renderStatusPanel()}</div>
      </div>
    </div>
  );
}

export default App;