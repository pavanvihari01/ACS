/**
 * Species Update Engine
 * Handles species evolution: population, extinction, migration, adaptation
 */

import probabilityEngine from './probabilityEngine.js';
import { Species } from '../models/index.js';

class SpeciesUpdate {
  /**
   * Update all species for a given time period
   */
  update(speciesList, planet, years) {
    const updates = [];
    const updatedSpecies = [];

    for (const speciesData of speciesList) {
      if (speciesData.status === 'extinct') {
        updatedSpecies.push(speciesData);
        continue;
      }

      const species = speciesData instanceof Species ? speciesData : new Species(speciesData);

      // 1. Calculate population change
      const popChange = this.calculatePopulationChange(species, speciesList, planet, years);

      // 2. Apply population change
      if (Math.abs(popChange) > 0.001) {
        const currentPop = this.populationToNumber(species.population);
        const newPop = Math.max(1, Math.min(100, currentPop + popChange * 20 * (years / 1000)));
        const newPopulation = this.numberToPopulation(newPop);

        if (newPopulation !== species.population) {
          species.population = newPopulation;
          updates.push({
            type: 'population_change',
            species: species.nickname,
            change: popChange > 0 ? 'increase' : 'decrease',
            amount: Math.abs(popChange),
            newPopulation: newPopulation,
          });
        }
      }

      // 3. Check for extinction
      const extinctionRisk = this.calculateExtinctionRisk(species, speciesList, planet);
      if (extinctionRisk > 0.6 && probabilityEngine.check(0.02 * (years / 1000))) {
        species.status = 'extinct';
        species.extinctionYear = years;
        updates.push({
          type: 'extinction',
          species: species.nickname,
          risk: extinctionRisk,
          description: `${species.nickname} went extinct due to environmental pressures.`,
        });
        updatedSpecies.push(species.toJSON());
        continue;
      }

      // 4. Migration
      if (species.population === 'large' || species.population === 'huge') {
        if (species.distribution === 'regional' && probabilityEngine.check(0.01 * (years / 1000))) {
          const oldDistribution = species.distribution;
          const distOptions = ['regional', 'continental', 'multi-continental', 'global'];
          const currentIdx = distOptions.indexOf(species.distribution);
          if (currentIdx < distOptions.length - 1) {
            species.distribution = distOptions[currentIdx + 1];
            updates.push({
              type: 'migration',
              species: species.nickname,
              from: oldDistribution,
              to: species.distribution,
              description: `${species.nickname} expanded from ${oldDistribution} to ${species.distribution}.`,
            });
          }
        }
      }

      // 5. Adaptation
      if (probabilityEngine.check(0.001 * (years / 1000))) {
        const traitUpdate = this.mutateTrait(species, planet);
        if (traitUpdate) {
          updates.push({
            type: 'adaptation',
            species: species.nickname,
            trait: traitUpdate.trait,
            oldValue: traitUpdate.oldValue,
            newValue: traitUpdate.newValue,
            description: `${species.nickname} adapted: ${traitUpdate.trait} changed from ${traitUpdate.oldValue} to ${traitUpdate.newValue}.`,
          });
        }
      }

      updatedSpecies.push(species.toJSON());
    }

    return {
      species: updatedSpecies,
      updates: updates,
    };
  }

  /**
   * Calculate population change
   */
  calculatePopulationChange(species, speciesList, planet, years) {
    let change = (probabilityEngine.random() - 0.5) * 0.03;

    // Food availability
    const foodScore = this.calculateFoodAvailability(species, speciesList, planet);
    change += (foodScore - 0.5) * 0.02;

    // Competition
    const competitors = speciesList.filter(s =>
      s.nickname !== species.nickname &&
      s.traits?.diet === species.traits?.diet &&
      s.status !== 'extinct'
    );
    change -= competitors.length * 0.005;

    // Threat impact
    const threatLevel = 0; // Will be passed from threatUpdate
    change -= threatLevel * 0.005;

    // Climate impact
    const tempImpact = (planet.temperature - 15) * 0.001;
    change -= tempImpact * 0.01;

    // Tier impact
    change *= (1 - species.tier * 0.01);

    // Scale by time
    change *= (years / 1000);

    return change;
  }

  /**
   * Calculate food availability
   */
  calculateFoodAvailability(species, speciesList, planet) {
    let score = 0.5;

    if (planet.temperature > 10 && planet.temperature < 30) {
      score += 0.2;
    } else if (planet.temperature < 0 || planet.temperature > 40) {
      score -= 0.2;
    }

    if (species.traits?.locomotion === 'aquatic' || species.traits?.locomotion === 'semi-aquatic') {
      score += (planet.oceans - 0.3) * 0.5;
    }

    const sameDiet = speciesList.filter(s =>
      s.nickname !== species.nickname &&
      s.traits?.diet === species.traits?.diet &&
      s.status !== 'extinct'
    );
    score -= sameDiet.length * 0.05;

    return Math.max(0, Math.min(1, score));
  }

  /**
   * Calculate extinction risk
   */
  calculateExtinctionRisk(species, speciesList, planet) {
    let risk = 0;
    const popRisk = { 'tiny': 0.8, 'small': 0.5, 'medium': 0.2, 'medium-large': 0.1, 'large': 0.05, 'huge': 0.02 };
    risk += popRisk[species.population] || 0.3;

    const tempRisk = Math.abs(planet.temperature - 15) / 30;
    risk += tempRisk * 0.2;

    const competitors = speciesList.filter(s =>
      s.nickname !== species.nickname &&
      s.traits?.diet === species.traits?.diet &&
      s.status !== 'extinct'
    );
    risk += competitors.length * 0.03;

    risk *= (1 - species.tier * 0.05);
    return Math.min(0.95, risk);
  }

  /**
   * Mutate a trait
   */
  mutateTrait(species, planet) {
    const traitOptions = {
      locomotion: ['quadrupedal', 'bipedal', 'semi-aquatic', 'burrowing', 'arboreal', 'flying'],
      socialStructure: ['loose packs', 'family groups', 'colonial', 'tribal', 'migratory pods', 'hierarchical'],
      diet: ['herbivore', 'carnivore', 'omnivore', 'insectivore', 'filter-feeder'],
      toolUse: ['none', 'basic', 'standardized', 'advanced'],
      language: ['none', 'basic calls', 'complex calls', 'early signals', 'arbitrary signals'],
    };

    const traits = species.traits || {};
    const availableTraits = Object.keys(traitOptions).filter(t => traits[t] !== undefined);

    if (availableTraits.length === 0) return null;

    const traitName = probabilityEngine.pick(availableTraits);
    const currentValue = traits[traitName];
    const options = traitOptions[traitName];
    const currentIdx = options.indexOf(currentValue);

    if (currentIdx === -1 || currentIdx >= options.length - 1) return null;

    const steps = probabilityEngine.check(0.1) ? 2 : 1;
    const newIdx = Math.min(options.length - 1, currentIdx + steps);

    if (newIdx === currentIdx) return null;

    return {
      trait: traitName,
      oldValue: currentValue,
      newValue: options[newIdx],
    };
  }

  /**
   * Convert population string to number
   */
  populationToNumber(population) {
    const map = { 'tiny': 5, 'small': 20, 'medium': 45, 'medium-large': 65, 'large': 82, 'huge': 95 };
    return map[population] || 45;
  }

  /**
   * Convert number to population string
   */
  numberToPopulation(num) {
    if (num > 90) return 'huge';
    if (num > 75) return 'large';
    if (num > 60) return 'medium-large';
    if (num > 35) return 'medium';
    if (num > 15) return 'small';
    return 'tiny';
  }
}

export default new SpeciesUpdate();
