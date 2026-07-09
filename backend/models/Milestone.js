import { v4 as uuidv4 } from 'uuid';

class Milestone {
  constructor(data = {}) {
    this.id = data.id || uuidv4();
    this.number = data.number || 0;
    this.name = data.name || 'Unknown Milestone';
    this.species = data.species || 'Unknown';
    this.year = data.year || '0 PY';
    this.description = data.description || 'A significant event occurred.';
    this.type = data.type || 'development';
    this.tier = data.tier || null;
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  // Validate milestone data
  validate() {
    const errors = [];
    
    if (this.number < 1) {
      errors.push('Milestone number must be positive');
    }
    if (!this.name || this.name.length < 2) {
      errors.push('Milestone name must be at least 2 characters');
    }
    if (!this.species || this.species.length < 2) {
      errors.push('Species name must be at least 2 characters');
    }
    if (!this.year || this.year.length < 2) {
      errors.push('Year must be specified');
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }

  // Get milestone type name
  getTypeName() {
    const types = {
      'development': 'Development',
      'discovery': 'Discovery',
      'invention': 'Invention',
      'extinction': 'Extinction',
      'war': 'War',
      'revolution': 'Revolution',
      'tier_promotion': 'Tier Promotion',
      'cultural': 'Cultural Event',
      'scientific': 'Scientific Breakthrough',
    };
    return types[this.type] || 'Event';
  }

  // Convert to JSON
  toJSON() {
    return {
      id: this.id,
      number: this.number,
      name: this.name,
      species: this.species,
      year: this.year,
      description: this.description,
      type: this.type,
      typeName: this.getTypeName(),
      tier: this.tier,
      createdAt: this.createdAt,
    };
  }
}

export default Milestone;
