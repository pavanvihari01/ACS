import { v4 as uuidv4 } from 'uuid';

class Species {
  constructor(data = {}) {
    this.id = data.id || uuidv4();
    this.nickname = data.nickname || 'Unknown Species';
    this.scientificName = data.scientificName || 'Xenopoda novus';
    this.tier = data.tier || 0;
    this.status = data.status || 'stable';
    this.traits = data.traits || {
      locomotion: 'quadrupedal',
      socialStructure: 'loose packs',
      toolUse: 'none',
      fire: 'none',
      language: 'none',
      technology: 'none',
      diet: 'omnivore',
      lifespan: 50,
      reproduction: 'sexual',
    };
    this.population = data.population || 'medium';
    this.distribution = data.distribution || 'regional';
    this.evolutionaryPressures = data.evolutionaryPressures || ['predation', 'food availability'];
    this.milestones = data.milestones || [];
    this.extinctionYear = data.extinctionYear || null;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  // Validate species data
  validate() {
    const errors = [];
    
    if (!this.nickname || this.nickname.length < 2) {
      errors.push('Species nickname must be at least 2 characters');
    }
    if (this.tier < 0 || this.tier > 7) {
      errors.push('Tier must be between 0 and 7');
    }
    if (!['stable', 'at-risk', 'endangered', 'extinct'].includes(this.status)) {
      errors.push('Invalid status value');
    }
    if (!this.traits.locomotion) {
      errors.push('Locomotion trait is required');
    }
    if (!this.traits.diet) {
      errors.push('Diet trait is required');
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }

  // Get tier name
  getTierName() {
    const tierNames = [
      'Animal',
      'Highly Intelligent Animal',
      'Proto-People',
      'Early Civilization',
      'Developing Civilization',
      'Industrial Civilization',
      'Scientific Civilization',
      'Spacefaring Civilization'
    ];
    return tierNames[this.tier] || 'Unknown';
  }

  // Promote species to next tier
  promote() {
    if (this.tier < 7) {
      this.tier += 1;
      this.updatedAt = new Date().toISOString();
      return true;
    }
    return false;
  }

  // Check if species is extinct
  isExtinct() {
    return this.status === 'extinct';
  }

  // Update population
  updatePopulation(newPopulation) {
    if (this.population !== newPopulation) {
      this.population = newPopulation;
      this.updatedAt = new Date().toISOString();
      return true;
    }
    return false;
  }

  // Add milestone
  addMilestone(milestone) {
    this.milestones.push({
      ...milestone,
      timestamp: new Date().toISOString(),
    });
    this.updatedAt = new Date().toISOString();
  }

  // Convert to JSON
  toJSON() {
    return {
      id: this.id,
      nickname: this.nickname,
      scientificName: this.scientificName,
      tier: this.tier,
      tierName: this.getTierName(),
      status: this.status,
      traits: this.traits,
      population: this.population,
      distribution: this.distribution,
      evolutionaryPressures: this.evolutionaryPressures,
      milestones: this.milestones,
      extinctionYear: this.extinctionYear,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

export default Species;
