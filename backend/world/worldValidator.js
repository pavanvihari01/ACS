/**
 * World Validator
 * Validates the integrity of the world state
 * Checks: planet, species, threats, milestones, environment
 */

//import { Planet, Species, Threat, Milestone } from '../models/index.js';

class WorldValidator {
  /**
   * Validate the entire world state
   * @param {Object} state - The world state to validate
   * @returns {Object} { valid, errors, issues, summary }
   */
  validateWorld(state) {
    const issues = [];
    const errors = [];

    // 1. Check if state exists
    if (!state) {
      errors.push('World state is null or undefined');
      return { valid: false, errors, issues, summary: { speciesCount: 0, threatCount: 0, milestoneCount: 0, hasIssues: true, hasErrors: true } };
    }

    // 2. Validate planet
    if (state.planet) {
      const planetResult = this.validatePlanet(state.planet);
      issues.push(...planetResult.issues);
      errors.push(...planetResult.errors);
    } else {
      issues.push('No planet defined in world state');
    }

    // 3. Validate species
    if (state.species && state.species.length > 0) {
      const speciesResults = this.validateSpecies(state.species);
      issues.push(...speciesResults.issues);
      errors.push(...speciesResults.errors);
    } else {
      issues.push('No species defined in world state');
    }

    // 4. Validate threats
    if (state.activeThreats && state.activeThreats.length > 0) {
      const threatResults = this.validateThreats(state.activeThreats);
      issues.push(...threatResults.issues);
      errors.push(...threatResults.errors);
    }

    // 5. Validate milestones
    if (state.milestones && state.milestones.length > 0) {
      const milestoneResults = this.validateMilestones(state.milestones);
      issues.push(...milestoneResults.issues);
      errors.push(...milestoneResults.errors);
    }

    // 6. Check invariants
    const invariantIssues = this.checkInvariants(state);
    issues.push(...invariantIssues);

    return {
      //valid: errors.length === 0 && issues.length === 0,
      valid: errors.length === 0,
      errors,
      issues,
      summary: {
        speciesCount: state.species?.length || 0,
        threatCount: state.activeThreats?.length || 0,
        milestoneCount: state.milestones?.length || 0,
        hasIssues: issues.length > 0,
        hasErrors: errors.length > 0,
      }
    };
  }

  /**
   * Validate a planet object
   */
  validatePlanet(planet) {
    const issues = [];
    const errors = [];

    if (!planet) {
      errors.push('Planet is null or undefined');
      return { issues, errors };
    }

    // Required fields
    const required = ['type', 'size', 'gravity', 'oceans', 'continents', 'climate'];
    for (const field of required) {
      if (planet[field] === undefined || planet[field] === null) {
        errors.push(`Planet missing required field: ${field}`);
      }
    }

    // Value ranges
    if (planet.size !== undefined && planet.size < 3000) {
      issues.push('Planet is too small for complex life (< 3000 km)');
    }
    if (planet.size !== undefined && planet.size > 30000) {
      issues.push('Planet is very large (> 30000 km)');
    }

    if (planet.gravity !== undefined && (planet.gravity < 0.2 || planet.gravity > 2.5)) {
      issues.push('Gravity is outside habitable range for complex life');
    }

    if (planet.oceans !== undefined && (planet.oceans < 0 || planet.oceans > 1)) {
      errors.push('Ocean coverage must be between 0 and 1');
    }

    if (planet.continents !== undefined && planet.continents < 1) {
      issues.push('At least one continent required for biodiversity');
    }

    if (planet.temperature !== undefined && (planet.temperature < -50 || planet.temperature > 100)) {
      issues.push('Temperature is outside habitable range for liquid water');
    }

    return { issues, errors };
  }

  /**
   * Validate a list of species
   */
  validateSpecies(speciesList) {
    const issues = [];
    const errors = [];

    if (!Array.isArray(speciesList)) {
      errors.push('Species must be an array');
      return { issues, errors };
    }

    if (speciesList.length === 0) {
      issues.push('No species in list');
      return { issues, errors };
    }

    // Check for duplicate names
    const names = speciesList.map(s => s.nickname);
    const duplicates = names.filter((name, index) => names.indexOf(name) !== index);
    if (duplicates.length > 0) {
      errors.push(`Duplicate species names found: ${duplicates.join(', ')}`);
    }

    // Validate each species
    for (const species of speciesList) {
      // Required fields
      const required = ['nickname', 'tier', 'status', 'traits', 'population'];
      for (const field of required) {
        if (species[field] === undefined || species[field] === null) {
          errors.push(`Species ${species.nickname || 'unknown'} missing required field: ${field}`);
        }
      }

      // Tier range
      if (species.tier !== undefined && (species.tier < 0 || species.tier > 7)) {
        issues.push(`Species ${species.nickname} has invalid tier: ${species.tier}`);
      }

      // Status
      if (species.status && !['stable', 'at-risk', 'endangered', 'extinct'].includes(species.status)) {
        issues.push(`Species ${species.nickname} has invalid status: ${species.status}`);
      }

      // Traits
      if (species.traits) {
        if (!species.traits.locomotion) {
          issues.push(`Species ${species.nickname} missing locomotion trait`);
        }
        if (!species.traits.diet) {
          issues.push(`Species ${species.nickname} missing diet trait`);
        }
      }
    }

    // Ecosystem balance check
    const hasHerbivores = speciesList.some(s => s.traits?.diet === 'herbivore');
    const hasCarnivores = speciesList.some(s => s.traits?.diet === 'carnivore');
    if (speciesList.length > 1 && !hasHerbivores) {
      issues.push('No herbivores found in ecosystem - carnivores may struggle for food');
    }
    if (speciesList.length > 2 && !hasCarnivores) {
      issues.push('No carnivores found in ecosystem - herbivores may overpopulate');
    }

    return { issues, errors };
  }

  /**
   * Validate a list of threats
   */
  validateThreats(threatsList) {
    const issues = [];
    const errors = [];

    if (!Array.isArray(threatsList)) {
      errors.push('Threats must be an array');
      return { issues, errors };
    }

    for (const threat of threatsList) {
      const required = ['type', 'probability', 'status'];
      for (const field of required) {
        if (threat[field] === undefined || threat[field] === null) {
          errors.push(`Threat ${threat.type || 'unknown'} missing required field: ${field}`);
        }
      }

      if (threat.probability !== undefined && (threat.probability < 0 || threat.probability > 1)) {
        errors.push(`Threat ${threat.type} has invalid probability: ${threat.probability}`);
      }

      if (threat.status && !['monitoring', 'escalating', 'critical', 'triggered', 'resolved'].includes(threat.status)) {
        issues.push(`Threat ${threat.type} has invalid status: ${threat.status}`);
      }
    }

    return { issues, errors };
  }

  /**
   * Validate a list of milestones
   */
  validateMilestones(milestonesList) {
    const issues = [];
    const errors = [];

    if (!Array.isArray(milestonesList)) {
      errors.push('Milestones must be an array');
      return { issues, errors };
    }

    if (milestonesList.length === 0) return { issues, errors };

    // Check for duplicate numbers
    const numbers = milestonesList.map(m => m.number);
    const duplicates = numbers.filter((num, index) => numbers.indexOf(num) !== index);
    if (duplicates.length > 0) {
      errors.push(`Duplicate milestone numbers found: ${duplicates.join(', ')}`);
    }

    for (const milestone of milestonesList) {
      const required = ['number', 'name', 'species', 'year'];
      for (const field of required) {
        if (milestone[field] === undefined || milestone[field] === null) {
          errors.push(`Milestone ${milestone.name || 'unknown'} missing required field: ${field}`);
        }
      }
    }

    return { issues, errors };
  }

  /**
   * Check invariants across the entire state
   */
  checkInvariants(state) {
    const issues = [];

    // All species extinct?
    if (state.species) {
      const extinct = state.species.filter(s => s.status === 'extinct');
      if (extinct.length > 0 && state.species.length === extinct.length) {
        issues.push('All species are extinct - world has no life');
      }
    }

    // Threats consistency
    if (state.activeThreats) {
      const triggered = state.activeThreats.filter(t => t.status === 'triggered');
      const resolved = state.activeThreats.filter(t => t.status === 'resolved');
      if (triggered.length > 0 && resolved.length === 0) {
        issues.push(`${triggered.length} threats triggered but not resolved`);
      }
    }

    // Year format
    if (state.simulationYear !== undefined && state.simulationYear !== null) {
      const yearMatch = /([\d.]+)\s*(Billion|Million|Thousand)?\s*PY/.exec(state.simulationYear);
      if (!yearMatch) {
        issues.push(`Invalid year format: ${state.simulationYear}`);
      }
    }

    // Planet and environment consistency
    if (state.planet.climate?.toLowerCase() !== state.environment.climate?.toLowerCase()) {
      issues.push(`Planet climate (${state.planet.climate}) differs from environment climate (${state.environment.climate})`);
    }

    return issues;
  }

  /**
   * Quick check if world is ready for simulation
   */
  isWorldReady(state) {
    const result = this.validateWorld(state);
    return result.valid;
  }

  /**
   * Get a human-readable status report
   */
  getStatusReport(state) {
    const result = this.validateWorld(state);
    return {
      status: result.valid ? 'healthy' : 'needs_attention',
      issues: result.issues.length,
      errors: result.errors.length,
      summary: result.summary,
      details: {
        issues: result.issues.slice(0, 5),
        errors: result.errors.slice(0, 5),
      },
      timestamp: new Date().toISOString(),
    };
  }
}

export default new WorldValidator();