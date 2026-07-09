import { Species } from '../models/index.js';
import probabilityEngine from '../engine/probabilityEngine.js';
import { worldConfig } from '../config/worldConfig.js';

class SpeciesGenerator {
  generate(planet, count = null) {
    const speciesCount = count || Math.floor(
      probabilityEngine.range(
        worldConfig.species.startingCount.min,
        worldConfig.species.startingCount.max + 1
      )
    );
    
    const species = [];
    const names = this.generateSpeciesNames(speciesCount);
    
    for (let i = 0; i < speciesCount; i++) {
      const speciesData = this.generateSpecies(planet, i, names[i]);
      species.push(speciesData);
    }
    
    return species;
  }

  generateSpecies(planet, index, name) {
    const locomotion = this.randomLocomotion(planet);
    const socialStructure = this.randomSocialStructure();
    const population = this.randomPopulation();
    const distribution = this.randomDistribution();
    
    return new Species({
      nickname: name,
      scientificName: this.generateScientificName(name),
      tier: 0,
      status: 'stable',
      traits: {
        locomotion: locomotion,
        socialStructure: socialStructure,
        toolUse: 'none',
        fire: 'none',
        language: 'none',
        technology: 'none',
        diet: this.randomDiet(planet),
        lifespan: this.randomLifespan(),
        reproduction: this.randomReproduction(),
      },
      population: population,
      distribution: distribution,
      evolutionaryPressures: this.randomPressures(planet),
    });
  }

  generateSpeciesNames(count) {
    const prefixes = ['Curious', 'Deep', 'Sky', 'Tide', 'Sand', 'Canopy', 'Shadow', 'Stone', 'Mist', 'Crystal'];
    const suffixes = ['Gang', 'Dwellers', 'Watchers', 'Gatherers', 'Striders', 'Walkers', 'Runners', 'Builders', 'Fliers', 'Swimmers'];
    
    const names = [];
    const used = new Set();
    
    for (let i = 0; i < count; i++) {
      let name = '';
      let attempts = 0;
      
      while (attempts < 10) {
        const prefix = prefixes[Math.floor(probabilityEngine.random() * prefixes.length)];
        const suffix = suffixes[Math.floor(probabilityEngine.random() * suffixes.length)];
        const candidate = `${prefix} ${suffix}`;
        
        if (!used.has(candidate)) {
          name = candidate;
          used.add(candidate);
          break;
        }
        attempts++;
      }
      
      if (!name) {
        name = `Species ${i + 1}`;
      }
      
      names.push(name);
    }
    
    return names;
  }

  generateScientificName(nickname) {
    const genera = ['Xenopoda', 'Avesapiens', 'Aquaterra', 'Solisaurus', 'Lunamantis', 'Stellacorpus'];
    const species = ['novus', 'primus', 'altus', 'profundus', 'celeris', 'magnus'];
    const genus = genera[Math.floor(probabilityEngine.random() * genera.length)];
    const speciesEpithet = species[Math.floor(probabilityEngine.random() * species.length)];
    return `${genus} ${speciesEpithet}`;
  }

  randomLocomotion(planet) {
    const options = worldConfig.species.locomotion;
    if (planet.type === 'oceanic') {
      return ['semi-aquatic', 'aquatic'][Math.floor(probabilityEngine.random() * 2)];
    }
    if (planet.type === 'jungle') {
      return ['arboreal', 'bipedal', 'quadrupedal'][Math.floor(probabilityEngine.random() * 3)];
    }
    if (planet.type === 'desert') {
      return ['bipedal', 'quadrupedal', 'burrowing'][Math.floor(probabilityEngine.random() * 3)];
    }
    return options[Math.floor(probabilityEngine.random() * options.length)];
  }

  randomSocialStructure() {
    const options = worldConfig.species.socialStructures;
    return options[Math.floor(probabilityEngine.random() * options.length)];
  }

  randomPopulation() {
    const levels = worldConfig.species.populationLevels;
    const weights = [0.1, 0.2, 0.3, 0.25, 0.1, 0.05];
    const roll = Math.random();
    let cumulative = 0;
    for (let i = 0; i < weights.length; i++) {
      cumulative += weights[i];
      if (roll < cumulative) return levels[i];
    }
    return levels[2];
  }

  randomDistribution() {
    const options = worldConfig.species.distributionTypes;
    const weights = [0.3, 0.4, 0.2, 0.1];
    const roll = Math.random();
    let cumulative = 0;
    for (let i = 0; i < weights.length; i++) {
      cumulative += weights[i];
      if (roll < cumulative) return options[i];
    }
    return options[1];
  }

  randomDiet(planet) {
    const diets = ['herbivore', 'carnivore', 'omnivore', 'insectivore', 'filter-feeder'];
    return diets[Math.floor(probabilityEngine.random() * diets.length)];
  }

  randomLifespan() {
    return Math.floor(probabilityEngine.range(10, 200));
  }

  randomReproduction() {
    const methods = ['sexual', 'asexual', 'spore', 'budding'];
    return methods[Math.floor(probabilityEngine.random() * methods.length)];
  }

  randomPressures(planet) {
    const allPressures = worldConfig.pressures;
    const count = Math.floor(probabilityEngine.range(2, 4));
    const shuffled = [...allPressures].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }
}

export default new SpeciesGenerator();
