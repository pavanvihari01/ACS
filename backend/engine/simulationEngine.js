/**
 * Simulation Engine
 * Master coordinator for the simulation
 * Orchestrates all subsystems and provides a clean API
 */

import worldState from '../world/worldState.js';
import worldGenerator from '../world/worldGenerator.js';
import simulationTick from './simulationTick.js';
import timeEngine from './timeEngine.js';
import persistence from './persistence.js';
import worldValidator from '../world/worldValidator.js';
import milestoneEngine from './milestoneEngine.js';

class SimulationEngine {
  constructor() {
    this.isPaused = true;
    this.currentYear = 0;
    this.initialized = false;
    this.eventLog = [];
    this.tickHistory = [];
  }

  /**
   * Initialize a new game
   */
  async initialize(planetType = null) {
    try {
      const world = worldGenerator.generate(planetType);

      worldState.reset();
      worldState.setPlanetType(world.planet.type);
      worldState.setPlanet(world.planet);
      worldState.setSpecies(world.species);
      worldState.setThreats(world.threats);
      worldState.setEnvironment(world.environment);
      worldState.setYear(0);

      this.currentYear = 0;
      this.initialized = true;
      this.isPaused = true;

      worldState.addObserverLog({
        type: 'o2',
        content: `Welcome, O1. We're watching a new ${world.planet.type} world unfold. ${world.species.length} species have emerged.`,
      });

      await persistence.saveWorldState(worldState.getState());

      return {
        success: true,
        planet: world.planet,
        species: world.species,
        threats: world.threats,
        speciesCount: world.species.length,
        message: `Initialized ${world.planet.type} planet with ${world.species.length} species`,
      };
    } catch (error) {
      console.error('Failed to initialize simulation:', error);
      throw error;
    }
  }

  /**
   * Advance the simulation
   */
  async advance(mode, amount = null, condition = null) {
    if (!this.initialized) {
      throw new Error('Simulation not initialized. Call initialize() first.');
    }

    try {
      const result = await simulationTick.executeTick(
        amount || (mode === 'fast-forward' ? 100000 : 1000),
        mode || 'real-time'
      );

      this.currentYear = result.year;
      this.isPaused = false;

      worldState.setYear(result.year);
      worldState.getState().timeMode = mode || 'real-time';

      if (result.events && result.events.length > 0) {
        this.eventLog.push(...result.events);
        this.tickHistory.push(result);
      }

      await persistence.saveWorldState(worldState.getState());

      return {
        ...result,
        state: worldState.getState(),
      };
    } catch (error) {
      console.error('Failed to advance simulation:', error);
      throw error;
    }
  }

  /**
   * Pause the simulation
   */
  pause() {
    this.isPaused = true;
    timeEngine.pause();
    worldState.getState().timeMode = 'paused';
    persistence.saveWorldState(worldState.getState());
    return {
      mode: 'paused',
      message: 'Simulation paused',
      year: this.currentYear,
    };
  }

  /**
   * Resume the simulation
   */
  resume() {
    this.isPaused = false;
    timeEngine.resume();
    worldState.getState().timeMode = 'real-time';
    persistence.saveWorldState(worldState.getState());
    return {
      mode: 'real-time',
      message: 'Simulation resumed',
      year: this.currentYear,
    };
  }

  /**
   * Get simulation status
   */
  getStatus() {
    const state = worldState.getState();
    const species = state.species || [];
    const activeSpecies = species.filter(s => s.status !== 'extinct');

    return {
      initialized: this.initialized,
      paused: this.isPaused,
      year: this.currentYear,
      yearDisplay: worldState.getYearDisplay(),
      speciesCount: activeSpecies.length,
      totalSpecies: species.length,
      threatCount: (state.activeThreats || []).length,
      milestoneCount: (state.milestones || []).length,
      planetType: state.planetType,
      planet: state.planet,
      environment: state.environment,
      tickCount: this.tickHistory.length,
      eventsProcessed: this.eventLog.length,
    };
  }

  /**
   * Get current state
   */
  getState() {
    return worldState.getState();
  }

  /**
   * Get species
   */
  getSpecies() {
    return worldState.getSpecies();
  }

  /**
   * Get threats
   */
  getThreats() {
    return worldState.getThreats();
  }

  /**
   * Get milestones
   */
  getMilestones() {
    return worldState.getMilestones();
  }

  /**
   * Get environment
   */
  getEnvironment() {
    return worldState.getEnvironment();
  }

  /**
   * Set focus species
   */
  setFocusSpecies(species) {
    return worldState.setFocusSpecies(species);
  }

  /**
   * Get focus species
   */
  getFocusSpecies() {
    return worldState.getFocusSpecies();
  }

  /**
   * Add observer log entry
   */
  addObserverLog(entry) {
    return worldState.addObserverLog(entry);
  }

  /**
   * Get observer log
   */
  getObserverLog() {
    return worldState.getObserverLog();
  }

  /**
   * Get tick history
   */
  getTickHistory() {
    return this.tickHistory;
  }

  /**
   * Get event log
   */
  getEventLog() {
    return this.eventLog;
  }

  /**
   * Clear event log
   */
  clearEventLog() {
    this.eventLog = [];
  }

  /**
   * Reset simulation
   */
  reset() {
    worldState.reset();
    this.currentYear = 0;
    this.initialized = false;
    this.isPaused = true;
    this.eventLog = [];
    this.tickHistory = [];
    simulationTick.reset();
    milestoneEngine.clearMilestones();
  }

  /**
   * Check if simulation is ready
   */
  isReady() {
    return this.initialized && !this.isPaused;
  }

  /**
   * Get summary
   */
  getSummary() {
    const state = worldState.getState();
    const species = state.species || [];
    const activeSpecies = species.filter(s => s.status !== 'extinct');

    return {
      year: state.simulationYear || '0 PY',
      planetType: state.planetType || 'unknown',
      species: {
        total: species.length,
        active: activeSpecies.length,
        extinct: species.length - activeSpecies.length,
        list: activeSpecies.map(s => ({
          name: s.nickname,
          tier: s.tier,
          status: s.status,
          population: s.population,
        })),
      },
      threats: {
        total: (state.activeThreats || []).length,
        active: (state.activeThreats || []).filter(t => t.status !== 'resolved').length,
        list: (state.activeThreats || []).map(t => ({
          type: t.type,
          probability: t.probability,
          status: t.status,
        })),
      },
      milestones: {
        total: (state.milestones || []).length,
        recent: (state.milestones || []).slice(-5),
      },
      environment: state.environment,
    };
  }
}

export default new SimulationEngine();
