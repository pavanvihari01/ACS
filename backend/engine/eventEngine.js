/**
 * Event Engine
 * Generates events from state changes - NOT random time rolls
 * Events emerge from: climate changes, population pressures, resource availability
 */

import probabilityEngine from './probabilityEngine.js';

class EventEngine {
  constructor() {
    this.events = [];
    this.tierNames = [
      'Animal',
      'Highly Intelligent Animal',
      'Proto-People',
      'Early Civilization',
      'Developing Civilization',
      'Industrial Civilization',
      'Scientific Civilization',
      'Spacefaring Civilization',
    ];
  }

  /**
   * Generate events from state changes
   */
  async generateEvents(state, year, planetUpdates, speciesUpdates, threatUpdates) {
    const events = [];
    const species = state.species?.filter(s => s.status !== 'extinct') || [];
    const threats = state.activeThreats || [];

    // 1. Climate-driven events
    if (planetUpdates && planetUpdates.length > 0) {
      for (const update of planetUpdates) {
        if (update.type === 'climate_drift') {
          const severity = Math.abs(update.drift);
          if (severity > 0.02) {
            events.push({
              type: 'climate_event',
              description: `Climate shifted by ${(update.drift * 100).toFixed(1)}°C.`,
              severity: severity,
              affected: species.map(s => s.nickname),
              year: year,
            });
          }
        }
        if (update.type === 'geological_event') {
          events.push({
            type: 'geological_event',
            description: update.description || 'Significant geological activity detected.',
            severity: update.severity || 0.5,
            affected: 'global',
            year: year,
          });
        }
      }
    }

    // 2. Species-driven events (population pressures)
    if (speciesUpdates && speciesUpdates.length > 0) {
      for (const update of speciesUpdates) {
        if (update.type === 'population_change') {
          const speciesData = species.find(s => s.nickname === update.species);
          if (speciesData) {
            if (update.change === 'increase' && update.amount > 0.1) {
              events.push({
                type: 'migration_pressure',
                species: update.species,
                description: `${update.species} population growth is creating migration pressure.`,
                year: year,
              });
            }
            if (update.change === 'decrease' && update.amount > 0.1) {
              events.push({
                type: 'population_stress',
                species: update.species,
                description: `${update.species} population is under significant stress.`,
                year: year,
              });
            }
          }
        }
        if (update.type === 'adaptation') {
          events.push({
            type: 'adaptation',
            species: update.species,
            description: update.description || `${update.species} adapted to changing conditions.`,
            year: year,
          });
        }
        if (update.type === 'migration') {
          events.push({
            type: 'migration',
            species: update.species,
            description: update.description || `${update.species} migrated to new territories.`,
            year: year,
          });
        }
      }
    }

    // 3. Threat-driven events
    if (threatUpdates && threatUpdates.length > 0) {
      for (const update of threatUpdates) {
        if (update.type === 'threat_triggered') {
          events.push({
            type: 'threat_event',
            threat: update.threat,
            description: update.description || `${update.threat} threat has been triggered!`,
            severity: update.probability || 0.5,
            year: year,
          });
        }
        if (update.type === 'threat_resolved') {
          events.push({
            type: 'threat_resolved',
            threat: update.threat,
            description: update.description || `${update.threat} threat resolved.`,
            outcome: update.outcome || 'resolved',
            year: year,
          });
        }
        if (update.type === 'impact_event') {
          events.push({
            type: 'impact_event',
            threat: update.threat,
            description: update.description || `${update.threat} caused significant impact.`,
            severity: update.severity || 0.5,
            affected: update.affected || 'unknown',
            year: year,
          });
        }
      }
    }

    // 4. Check for milestone conditions (tier promotion)
    for (const speciesData of species) {
      if (speciesData.tier < 7) {
        const tierProgress = this.calculateTierProgress(speciesData, state);
        if (tierProgress > 0.8 && probabilityEngine.check(0.01)) {
          events.push({
            type: 'tier_promotion',
            species: speciesData.nickname,
            oldTier: speciesData.tier,
            newTier: speciesData.tier + 1,
            description: `${speciesData.nickname} achieved a significant evolutionary breakthrough.`,
            year: year,
          });
        }
      }
    }

    // 5. Check for extinction conditions
    for (const speciesData of species) {
      const extinctionRisk = this.calculateExtinctionRisk(speciesData, state);
      if (extinctionRisk > 0.7 && probabilityEngine.check(0.02)) {
        events.push({
          type: 'extinction',
          species: speciesData.nickname,
          description: `${speciesData.nickname} is facing extinction.`,
          year: year,
          risk: extinctionRisk,
        });
      }
    }

    // 6. Resource scarcity events
    const resourceStress = this.calculateResourceStress(state);
    if (resourceStress > 0.5 && probabilityEngine.check(0.005)) {
      events.push({
        type: 'resource_crisis',
        description: 'Global resource scarcity is causing widespread stress.',
        severity: resourceStress,
        year: year,
      });
    }

    this.events.push(...events);
    return events;
  }

  /**
   * Calculate tier progress for a species
   */
  calculateTierProgress(species, state) {
    let progress = 0;
    const popScores = { 'tiny': 0.1, 'small': 0.2, 'medium': 0.4, 'medium-large': 0.6, 'large': 0.8, 'huge': 0.9 };
    const distScores = { 'regional': 0.2, 'continental': 0.4, 'multi-continental': 0.6, 'global': 0.8 };
    const socialScores = {
      'loose packs': 0.2,
      'family groups': 0.3,
      'colonial': 0.4,
      'tribal': 0.5,
      'migratory pods': 0.6,
      'hierarchical': 0.7,
    };

    progress += popScores[species.population] || 0.3;
    progress += distScores[species.distribution] || 0.3;
    progress += socialScores[species.traits?.socialStructure] || 0.3;

    const tierModifiers = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8];
    progress *= (1 + (tierModifiers[species.tier] || 0.2));

    return Math.min(1, progress);
  }

  /**
   * Calculate extinction risk
   */
  calculateExtinctionRisk(species, state) {
    let risk = 0;
    const popRisk = { 'tiny': 0.8, 'small': 0.5, 'medium': 0.2, 'medium-large': 0.1, 'large': 0.05, 'huge': 0.02 };
    risk += popRisk[species.population] || 0.3;

    const threats = state.activeThreats || [];
    const threatRisk = threats.reduce((sum, t) => sum + t.probability, 0) * 0.3;
    risk += Math.min(0.5, threatRisk);

    const competitors = state.species?.filter(s =>
      s.nickname !== species.nickname &&
      s.traits?.diet === species.traits?.diet &&
      s.status !== 'extinct'
    ) || [];
    risk += competitors.length * 0.03;

    risk *= (1 - species.tier * 0.05);
    return Math.min(0.95, risk);
  }

  /**
   * Calculate resource stress
   */
  calculateResourceStress(state) {
    const species = state.species?.filter(s => s.status !== 'extinct') || [];
    if (species.length === 0) return 0;

    let stress = species.length / 10;
    const carnivores = species.filter(s => s.traits?.diet === 'carnivore').length;
    stress += carnivores * 0.05;

    if (state.planet && state.planet.temperature !== undefined) {
      const tempStress = Math.abs(state.planet.temperature - 15) / 50;
      stress += tempStress * 0.2;
    }

    return Math.min(1, stress);
  }

  /**
   * Get all events
   */
  getEvents() {
    return this.events;
  }

  /**
   * Clear events
   */
  clearEvents() {
    this.events = [];
  }

  /**
   * Get events by type
   */
  getEventsByType(type) {
    return this.events.filter(e => e.type === type);
  }

  /**
   * Get recent events
   */
  getRecentEvents(count = 10) {
    return this.events.slice(-count);
  }
}

export default new EventEngine();
