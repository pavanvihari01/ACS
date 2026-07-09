import { Planet } from '../models/index.js';
import probabilityEngine from '../engine/probabilityEngine.js';
import { worldConfig } from '../config/worldConfig.js';

class PlanetGenerator {
  generate(planetType = null) {
    const type = planetType || this.randomPlanetType();
    
    const planet = new Planet({
      type: type,
      size: this.randomSize(),
      gravity: this.randomGravity(),
      atmosphere: this.randomAtmosphere(type),
      oceans: this.randomOceans(type),
      continents: this.randomContinents(type),
      climate: this.randomClimate(type),
      biomes: this.randomBiomes(type),
      temperature: this.randomTemperature(type),
      axialTilt: this.randomAxialTilt(),
      rotationPeriod: this.randomRotationPeriod(),
      hasMoons: probabilityEngine.check(0.7),
      moonCount: 0,
    });
    
    if (planet.hasMoons) {
      planet.moonCount = probabilityEngine.rangeInt(1, 3);
    }
    
    return planet;
  }

  randomPlanetType() {
    const types = ['terrestrial', 'oceanic', 'desert', 'jungle', 'tundra'];
    return types[Math.floor(probabilityEngine.random() * types.length)];
  }

  randomSize() {
    return Math.round(probabilityEngine.range(5000, 20000));
  }

  randomGravity() {
    return parseFloat(probabilityEngine.range(0.6, 1.4).toFixed(2));
  }

  randomAtmosphere(type) {
    const options = ['thin', 'breathable', 'dense', 'toxic'];
    if (type === 'desert') return 'thin';
    if (type === 'oceanic') return 'breathable';
    return options[Math.floor(probabilityEngine.random() * options.length)];
  }

  randomOceans(type) {
    let coverage = probabilityEngine.range(0.1, 0.8);
    if (type === 'oceanic') coverage = probabilityEngine.range(0.7, 0.9);
    if (type === 'desert') coverage = probabilityEngine.range(0.05, 0.2);
    if (type === 'jungle') coverage = probabilityEngine.range(0.4, 0.6);
    return parseFloat(coverage.toFixed(2));
  }

  randomContinents(type) {
    if (type === 'oceanic') return Math.floor(probabilityEngine.range(2, 4));
    return Math.floor(probabilityEngine.range(3, 7));
  }

  randomClimate(type) {
    if (type === 'desert') return 'desert';
    if (type === 'tundra') return 'arctic';
    if (type === 'jungle') return 'tropical';
    const climates = ['temperate', 'tropical', 'mediterranean'];
    return climates[Math.floor(probabilityEngine.random() * climates.length)];
  }

  randomBiomes(type) {
    const climate = this.randomClimate(type);
    const mapping = {
      temperate: ['forest', 'grassland', 'wetland'],
      tropical: ['jungle', 'savanna', 'wetland'],
      arctic: ['tundra', 'taiga'],
      desert: ['desert', 'savanna'],
      mediterranean: ['forest', 'grassland']
    };
    const available = mapping[climate] || ['forest', 'grassland'];
    const count = Math.floor(probabilityEngine.range(2, Math.min(4, available.length + 1)));
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  randomTemperature(type) {
    const base = {
      'arctic': -20,
      'tundra': -5,
      'temperate': 15,
      'mediterranean': 20,
      'desert': 35,
      'tropical': 28,
      'jungle': 30,
    }[type] || 15;
    return parseFloat((base + probabilityEngine.range(-5, 5)).toFixed(1));
  }

  randomAxialTilt() {
    return parseFloat(probabilityEngine.range(0, 45).toFixed(1));
  }

  randomRotationPeriod() {
    return parseFloat(probabilityEngine.range(12, 36).toFixed(1));
  }
}

export default new PlanetGenerator();
