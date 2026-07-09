import planetGenerator from './planetGenerator.js';
import speciesGenerator from './speciesGenerator.js';
import { worldConfig } from '../config/worldConfig.js';
import probabilityEngine from '../engine/probabilityEngine.js';
import { Threat } from '../models/index.js';

class WorldGenerator {
  generate(planetType = null) {
    const planet = planetGenerator.generate(planetType);
    const species = speciesGenerator.generate(planet);
    const environment = this.generateEnvironment(planet);
    const threats = this.generateThreats(planet);
    
    return {
      planet,
      species,
      environment,
      threats,
      generation: {
        timestamp: new Date().toISOString(),
        planetType: planet.type,
        speciesCount: species.length,
      }
    };
  }

  generateEnvironment(planet) {
    return {
      climate: planet.climate,
      atmosphere: planet.atmosphere,
      geology: 'active',
      seaLevel: 'nominal',
      iceCaps: planet.climate === 'arctic' ? 'extensive' : 'present',
      temperature: planet.temperature,
      oceans: planet.oceans,
      landmass: 1 - planet.oceans,
    };
  }

  generateThreats(planet) {
    const threats = [];
    const types = worldConfig.threats.types;
    
    // Always add a comet/asteroid threat
    threats.push(new Threat({
      type: 'comet-fragments',
      probability: probabilityEngine.range(0.02, 0.08),
      timeToEvent: this.formatThreatTime(probabilityEngine.range(1000000, 10000000)),
      status: 'monitoring',
      affectedArea: 'global',
      description: 'A distant comet fragment field on an intersecting trajectory.',
    }));
    
    // Add planet-specific threats
    if (planet.type === 'oceanic') {
      threats.push(new Threat({
        type: 'ocean-acidification',
        probability: probabilityEngine.range(0.01, 0.03),
        timeToEvent: this.formatThreatTime(probabilityEngine.range(5000000, 15000000)),
        status: 'monitoring',
        affectedArea: 'global',
        description: 'Gradual ocean chemistry shift due to deep volcanic activity.',
      }));
    } else if (planet.type === 'desert') {
      threats.push(new Threat({
        type: 'desertification',
        probability: probabilityEngine.range(0.02, 0.05),
        timeToEvent: this.formatThreatTime(probabilityEngine.range(1000000, 5000000)),
        status: 'monitoring',
        affectedArea: 'regional',
        description: 'Expanding desert zones threatening water sources.',
      }));
    } else if (planet.type === 'jungle') {
      threats.push(new Threat({
        type: 'supervolcano',
        probability: probabilityEngine.range(0.005, 0.02),
        timeToEvent: this.formatThreatTime(probabilityEngine.range(10000000, 25000000)),
        status: 'monitoring',
        affectedArea: 'regional',
        description: 'Dormant supervolcano showing signs of pressure buildup.',
      }));
    }
    
    return threats;
  }

  formatThreatTime(years) {
    if (years >= 1000000) return `~${(years / 1000000).toFixed(1)}M PY`;
    if (years >= 1000) return `~${(years / 1000).toFixed(1)}K PY`;
    return `~${Math.round(years)} PY`;
  }
}

export default new WorldGenerator();
