import { v4 as uuidv4 } from 'uuid';

class Planet {
  constructor(data = {}) {
    this.id = data.id || uuidv4();
    this.type = data.type || 'terrestrial';
    this.size = data.size || 12000;
    this.gravity = data.gravity || 1.0;
    this.atmosphere = data.atmosphere || 'breathable';
    this.oceans = data.oceans || 0.3;
    this.continents = data.continents || 4;
    this.climate = data.climate || 'temperate';
    this.biomes = data.biomes || ['forest', 'grassland'];
    this.temperature = data.temperature || 15;
    this.axialTilt = data.axialTilt || 23.5;
    this.rotationPeriod = data.rotationPeriod || 24;
    this.hasMoons = data.hasMoons || false;
    this.moonCount = data.moonCount || 0;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  // Validate planet data
  validate() {
    const errors = [];
    
    if (this.size < 3000) errors.push('Planet is too small for complex life');
    if (this.size > 30000) errors.push('Planet is too large for terrestrial life');
    if (this.gravity < 0.2) errors.push('Gravity is too low for atmosphere retention');
    if (this.gravity > 2.5) errors.push('Gravity is too high for complex life');
    if (this.oceans < 0 || this.oceans > 1) errors.push('Ocean coverage must be between 0 and 1');
    if (this.continents < 1) errors.push('At least one continent required');
    if (this.temperature < -50 || this.temperature > 100) errors.push('Temperature outside habitable range');
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }

  // Update planet data
  update(data) {
    Object.assign(this, data);
    this.updatedAt = new Date().toISOString();
    return this;
  }

  // Convert to JSON
  toJSON() {
    return {
      id: this.id,
      type: this.type,
      size: this.size,
      gravity: this.gravity,
      atmosphere: this.atmosphere,
      oceans: this.oceans,
      continents: this.continents,
      climate: this.climate,
      biomes: this.biomes,
      temperature: this.temperature,
      axialTilt: this.axialTilt,
      rotationPeriod: this.rotationPeriod,
      hasMoons: this.hasMoons,
      moonCount: this.moonCount,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

export default Planet;
