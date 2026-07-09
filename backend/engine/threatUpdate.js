/**
 * Threat Update Engine
 * Handles threat evolution: probability changes, triggering, resolution
 */

import probabilityEngine from './probabilityEngine.js';
import { Threat } from '../models/index.js';

class ThreatUpdate {
  /**
   * Update all threats for a given time period
   */
  update(threats, planet, species, years) {
    const updates = [];
    const updatedThreats = [];

    for (const threatData of threats) {
      const threat = threatData instanceof Threat ? threatData : new Threat(threatData);

      // 1. Calculate probability change
      const delta = this.calculateProbabilityDelta(threat, planet, species, years);

      // 2. Apply probability change
      if (Math.abs(delta) > 0.001) {
        const oldProbability = threat.probability;
        const newProbability = Math.max(0, Math.min(1, threat.probability + delta));
        threat.updateProbability(newProbability);

        updates.push({
          type: 'probability_change',
          threat: threat.type,
          oldProbability: oldProbability,
          newProbability: threat.probability,
          delta: delta,
        });
      }

      // 3. Check if threat should trigger
      if (threat.probability > 0.7 && threat.status !== 'triggered' && threat.status !== 'resolved') {
        const triggerChance = (threat.probability - 0.7) * 0.1 * (years / 1000);
        if (probabilityEngine.check(Math.min(0.3, triggerChance))) {
          threat.trigger();
          updates.push({
            type: 'threat_triggered',
            threat: threat.type,
            probability: threat.probability,
            description: `${threat.type} threat has been triggered!`,
            severity: threat.probability,
          });
        }
      }

      // 4. Check if triggered threat should resolve
      if (threat.status === 'triggered') {
        const resolutionChance = 0.01 * (years / 1000);
        if (probabilityEngine.check(resolutionChance)) {
          const outcome = this.selectOutcome(threat.probability);
          threat.resolve(outcome);
          updates.push({
            type: 'threat_resolved',
            threat: threat.type,
            outcome: outcome,
            description: `${threat.type} threat resolved with ${outcome} outcome.`,
          });

          if (outcome === 'major_impact' || outcome === 'catastrophic') {
            updates.push({
              type: 'impact_event',
              threat: threat.type,
              severity: outcome === 'catastrophic' ? 0.8 : 0.5,
              affected: species.map(s => s.nickname),
            });
          }
        }
      }

      updatedThreats.push(threat.toJSON());
    }

    return {
      threats: updatedThreats,
      updates: updates,
    };
  }

  /**
   * Calculate probability delta based on state
   */
  calculateProbabilityDelta(threat, planet, species, years) {
    let delta = 0;

    // Climate influence
    if (planet && planet.temperature !== undefined) {
      if (threat.type === 'climate-shift') {
        delta += (planet.temperature - 15) * 0.0001 * (years / 1000);
      }
      if (threat.type === 'desertification' && planet.temperature > 25) {
        delta += 0.0005 * (years / 1000);
      }
      if (threat.type === 'ice-age' && planet.temperature < 5) {
        delta += 0.0005 * (years / 1000);
      }
    }

    // Species influence
    if (species && species.length > 0) {
      const totalPopulation = species.reduce((sum, s) => sum + this.populationScore(s.population), 0);

      if (threat.type === 'pandemic') {
        delta += (totalPopulation / 100) * 0.001 * (years / 1000);
      }

      if (threat.type === 'resource-depletion') {
        delta += (species.length / 10) * 0.0005 * (years / 1000);
      }

      const carnivores = species.filter(s => s.traits && s.traits.diet === 'carnivore').length;
      if (threat.type === 'conflict') {
        delta += (carnivores / Math.max(1, species.length)) * 0.001 * (years / 1000);
      }
    }

    // Natural drift
    delta += (probabilityEngine.random() - 0.5) * 0.001 * (years / 1000);

    return Math.max(-0.01, Math.min(0.01, delta));
  }

  /**
   * Select outcome based on probability
   */
  selectOutcome(probability) {
    const roll = Math.random();

    if (probability > 0.9) {
      if (roll < 0.3) return 'missed';
      if (roll < 0.6) return 'minor_impact';
      if (roll < 0.8) return 'major_impact';
      return 'catastrophic';
    }

    if (probability > 0.7) {
      if (roll < 0.5) return 'missed';
      if (roll < 0.8) return 'minor_impact';
      if (roll < 0.95) return 'major_impact';
      return 'catastrophic';
    }

    if (roll < 0.6) return 'missed';
    if (roll < 0.85) return 'minor_impact';
    return 'major_impact';
  }

  /**
   * Convert population string to score
   */
  populationScore(population) {
    const map = { 'tiny': 10, 'small': 25, 'medium': 50, 'medium-large': 70, 'large': 85, 'huge': 95 };
    return map[population] || 50;
  }

  /**
   * Get threat status summary
   */
  getStatusSummary(threats) {
    const counts = { monitoring: 0, escalating: 0, critical: 0, triggered: 0, resolved: 0 };

    for (const threat of threats) {
      if (counts[threat.status] !== undefined) {
        counts[threat.status]++;
      }
    }

    return counts;
  }

  /**
   * Get the most critical threat
   */
  getMostCritical(threats) {
    if (!threats || threats.length === 0) return null;

    return threats.reduce((most, current) => {
      if (current.probability > most.probability) return current;
      if (current.probability === most.probability &&
          ['critical', 'escalating', 'monitoring'].indexOf(current.status) <
          ['critical', 'escalating', 'monitoring'].indexOf(most.status)) {
        return current;
      }
      return most;
    }, threats[0]);
  }
}

export default new ThreatUpdate();
