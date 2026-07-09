import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { Planet, Species, Threat, Milestone } from '../models/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../../data');

class WorldState {
  constructor() {
    this.state = null;
    this.initialized = false;
    this.listeners = [];
  }

  ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  getState() {
    if (!this.initialized) {
      this.loadState();
    }
    return this.state;
  }

  loadState() {
    this.ensureDataDir();
    const statePath = path.join(DATA_DIR, 'worldState.json');
    
    if (fs.existsSync(statePath)) {
      try {
        const raw = fs.readJsonSync(statePath);
        this.state = this.hydrate(raw);
      } catch (error) {
        console.warn('⚠️ Failed to load state, using default:', error.message);
        this.state = this.getDefaultState();
      }
    } else {
      this.state = this.getDefaultState();
      this.saveState();
    }
    this.initialized = true;
    return this.state;
  }

  getDefaultState() {
    return {
      simulationYear: '0 PY',
      timeMode: 'paused',
      planetType: 'terrestrial',
      planet: null,
      species: [],
      activeThreats: [],
      milestones: [],
      milestoneCount: 0,
      observerLog: [],
      environment: {
        climate: 'temperate',
        atmosphere: 'breathable',
        geology: 'stable',
        seaLevel: 'nominal',
        iceCaps: 'present',
        temperature: 15,
        oceans: 0.3,
      },
      hidden: {
        diseaseRisk: 0,
        cropYield: 0,
        socialStability: 0,
        resourceDepletion: 0,
        geologicalPressure: 0,
        climateTrend: 0,
        oceanChemistry: 0,
      },
      focusSpecies: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  hydrate(raw) {
    // Convert plain objects to model instances
    const state = { ...raw };
    
    if (raw.planet) {
      state.planet = new Planet(raw.planet);
    }
    
    if (raw.species) {
      state.species = raw.species.map(s => new Species(s));
    }
    
    if (raw.activeThreats) {
      state.activeThreats = raw.activeThreats.map(t => new Threat(t));
    }
    
    if (raw.milestones) {
      state.milestones = raw.milestones.map(m => new Milestone(m));
    }
    
    return state;
  }

  saveState() {
    this.ensureDataDir();
    const statePath = path.join(DATA_DIR, 'worldState.json');
    this.state.updatedAt = new Date().toISOString();
    
    // Convert to plain objects for serialization
    const plain = this.toPlain();
    fs.writeJsonSync(statePath, plain, { spaces: 2 });
    
    // Notify listeners
    this.notifyListeners('save', this.state);
  }

  toPlain() {
    const state = { ...this.state };
    
    // Convert models to plain objects
    if (state.planet && typeof state.planet.toJSON === 'function') {
      state.planet = state.planet.toJSON();
    }
    
    if (state.species) {
      state.species = state.species.map(s => 
        typeof s.toJSON === 'function' ? s.toJSON() : s
      );
    }
    
    if (state.activeThreats) {
      state.activeThreats = state.activeThreats.map(t =>
        typeof t.toJSON === 'function' ? t.toJSON() : t
      );
    }
    
    if (state.milestones) {
      state.milestones = state.milestones.map(m =>
        typeof m.toJSON === 'function' ? m.toJSON() : m
      );
    }
    
    return state;
  }

  updateState(updates) {
    this.state = { ...this.state, ...updates };
    this.saveState();
    return this.state;
  }

  setPlanet(planet) {
    this.state.planet = planet instanceof Planet ? planet : new Planet(planet);
    this.saveState();
  }

  getPlanet() {
    return this.state.planet;
  }

  setSpecies(species) {
    this.state.species = species.map(s => s instanceof Species ? s : new Species(s));
    this.saveState();
  }

  getSpecies() {
    return this.state.species || [];
  }

  addSpecies(species) {
    const newSpecies = species instanceof Species ? species : new Species(species);
    this.state.species.push(newSpecies);
    this.saveState();
    return newSpecies;
  }

  updateSpecies(nickname, updates) {
    const index = this.state.species.findIndex(s => s.nickname === nickname);
    if (index !== -1) {
      const species = this.state.species[index];
      Object.assign(species, updates);
      if (typeof species.update === 'function') {
        species.update(updates);
      }
      this.saveState();
      return species;
    }
    return null;
  }

  setThreats(threats) {
    this.state.activeThreats = threats.map(t => t instanceof Threat ? t : new Threat(t));
    this.saveState();
  }

  getThreats() {
    return this.state.activeThreats || [];
  }

  addThreat(threat) {
    const newThreat = threat instanceof Threat ? threat : new Threat(threat);
    this.state.activeThreats.push(newThreat);
    this.saveState();
    return newThreat;
  }

  updateThreat(index, updates) {
    if (this.state.activeThreats[index]) {
      const threat = this.state.activeThreats[index];
      Object.assign(threat, updates);
      if (typeof threat.update === 'function') {
        threat.update(updates);
      }
      this.saveState();
      return threat;
    }
    return null;
  }

  addMilestone(milestone) {
    const newMilestone = milestone instanceof Milestone ? milestone : new Milestone(milestone);
    this.state.milestones.push(newMilestone);
    this.state.milestoneCount = this.state.milestones.length;
    this.saveState();
    return newMilestone;
  }

  getMilestones() {
    return this.state.milestones || [];
  }

  getMilestoneCount() {
    return this.state.milestoneCount || 0;
  }

  setEnvironment(environment) {
    this.state.environment = { ...this.state.environment, ...environment };
    this.saveState();
  }

  getEnvironment() {
    return this.state.environment;
  }

  setYear(year) {
    this.state.simulationYear = this.formatYear(year);
    this.saveState();
  }

  getYearDisplay() {
    return this.state.simulationYear || '0 PY';
  }

  formatYear(year) {
    if (year >= 1000000000) {
      return `${(year / 1000000000).toFixed(3)} Billion PY`;
    }
    if (year >= 1000000) {
      return `${(year / 1000000).toFixed(3)} Million PY`;
    }
    if (year >= 1000) {
      return `${(year / 1000).toFixed(1)} Thousand PY`;
    }
    return `${year} PY`;
  }

  setFocusSpecies(species) {
    this.state.focusSpecies = species;
    this.saveState();
  }

  getFocusSpecies() {
    return this.state.focusSpecies;
  }

  addObserverLog(entry) {
    this.state.observerLog.push({
      ...entry,
      timestamp: new Date().toISOString()
    });
    this.saveState();
    return this.state.observerLog;
  }

  getObserverLog() {
    return this.state.observerLog || [];
  }

  setPlanetType(type) {
    this.state.planetType = type;
    this.saveState();
  }

  getPlanetType() {
    return this.state.planetType;
  }

  reset() {
    this.state = this.getDefaultState();
    this.saveState();
  }

  // Event listeners for state changes
  addListener(callback) {
    this.listeners.push(callback);
  }

  removeListener(callback) {
    this.listeners = this.listeners.filter(l => l !== callback);
  }

  notifyListeners(event, data) {
    for (const listener of this.listeners) {
      try {
        listener(event, data);
      } catch (error) {
        console.error('Listener error:', error);
      }
    }
  }

  // Check if state is valid
  isValid() {
    return this.state && 
           this.state.planet !== undefined &&
           this.state.species !== undefined;
  }
}

export default new WorldState();
