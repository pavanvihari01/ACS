/**
 * Milestone Engine
 * Records and manages historical milestones
 */

import { Milestone } from '../models/index.js';
import worldState from '../world/worldState.js';

class MilestoneEngine {
  constructor() {
    this.milestones = [];
  }

  /**
   * Record a milestone from an event
   */
  recordMilestone(state, event) {
    const milestone = new Milestone({
      number: (state.milestoneCount || 0) + 1,
      name: this.generateMilestoneName(event),
      species: event.species || 'Unknown',
      year: state.simulationYear || '0 PY',
      description: event.description || 'A significant event occurred.',
      type: event.type || 'development',
      tier: event.newTier || null,
    });

    // Save to world state
    if (worldState.addMilestone) {
      worldState.addMilestone(milestone);
    }
    this.milestones.push(milestone);

    return milestone;
  }

  /**
   * Generate a milestone name
   */
  generateMilestoneName(event) {
    const prefixes = {
      'tier_promotion': ['Evolutionary Leap', 'Breakthrough', 'Ascension', 'Transformation'],
      'discovery': ['Discovery of', 'Invention of', 'First', 'Great'],
      'extinction': ['Fall of', 'End of', 'Last'],
      'threat_triggered': ['Catastrophe', 'Crisis', 'Warning'],
      'adaptation': ['Adaptation', 'Evolution', 'Transformation'],
      'migration': ['Expansion', 'Migration', 'Diaspora'],
    };

    const suffixes = {
      'tier_promotion': ['Consciousness', 'Cooperation', 'Technology', 'Civilization'],
      'discovery': ['Fire', 'Language', 'Tools', 'Agriculture', 'Writing'],
      'extinction': ['Era', 'Lineage', 'Dominance'],
      'threat_triggered': ['Impact', 'Eruption', 'Collapse'],
      'adaptation': ['Survival', 'Resilience'],
      'migration': ['New World', 'Frontier'],
    };

    const type = event.type || 'development';
    const prefixList = prefixes[type] || ['Significant'];
    const suffixList = suffixes[type] || ['Event'];

    const prefix = probabilityEngine.pick(prefixList);
    const suffix = probabilityEngine.pick(suffixList);

    if (event.name) return event.name;
    return `${prefix} ${suffix}`;
  }

  /**
   * Get all milestones
   */
  getMilestones() {
    return this.milestones;
  }

  /**
   * Get milestones by species
   */
  getMilestonesBySpecies(species) {
    return this.milestones.filter(m => m.species === species);
  }

  /**
   * Get recent milestones
   */
  getRecentMilestones(count = 5) {
    return this.milestones.slice(-count).reverse();
  }

  /**
   * Get milestone count
   */
  getMilestoneCount() {
    return this.milestones.length;
  }

  /**
   * Get milestones by type
   */
  getMilestonesByType(type) {
    return this.milestones.filter(m => m.type === type);
  }

  /**
   * Get milestones by tier
   */
  getMilestonesByTier(tier) {
    return this.milestones.filter(m => m.tier === tier);
  }

  /**
   * Check if a species has a milestone
   */
  hasMilestone(species, milestoneName) {
    return this.milestones.some(m =>
      m.species === species && m.name.includes(milestoneName)
    );
  }

  /**
   * Get timeline
   */
  getTimeline() {
    return this.milestones
      .sort((a, b) => a.number - b.number)
      .map(m => ({
        number: m.number,
        year: m.year,
        name: m.name,
        species: m.species,
        description: m.description,
      }));
  }

  /**
   * Clear milestones
   */
  clearMilestones() {
    this.milestones = [];
  }
}

export default new MilestoneEngine();
