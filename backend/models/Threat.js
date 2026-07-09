import { v4 as uuidv4 } from 'uuid';

class Threat {
  constructor(data = {}) {
    this.id = data.id || uuidv4();
    this.type = data.type || 'unknown';
    this.probability = data.probability || 0.05;
    this.timeToEvent = data.timeToEvent || '~1M PY';
    this.status = data.status || 'monitoring';
    this.affectedArea = data.affectedArea || 'global';
    this.description = data.description || 'A potential threat to the ecosystem.';
    this.resolution = data.resolution || null;
    this.triggeredAt = data.triggeredAt || null;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  // Validate threat data
  validate() {
    const errors = [];
    
    if (!this.type || this.type.length < 2) {
      errors.push('Threat type must be at least 2 characters');
    }
    if (this.probability < 0 || this.probability > 1) {
      errors.push('Probability must be between 0 and 1');
    }
    if (!['monitoring', 'escalating', 'critical', 'triggered', 'resolved'].includes(this.status)) {
      errors.push('Invalid status value');
    }
    if (this.status === 'triggered' && !this.triggeredAt) {
      errors.push('Triggered threats must have a triggeredAt timestamp');
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }

  // Update probability
  updateProbability(newProbability) {
    if (newProbability < 0 || newProbability > 1) {
      throw new Error('Probability must be between 0 and 1');
    }
    this.probability = newProbability;
    this.updatedAt = new Date().toISOString();
    
    // Auto-update status based on probability
    if (this.probability > 0.8) this.status = 'critical';
    else if (this.probability > 0.6) this.status = 'escalating';
    else if (this.status === 'critical' || this.status === 'escalating') {
      this.status = 'monitoring';
    }
    
    return this;
  }

  // Trigger the threat
  trigger() {
    if (this.status === 'triggered' || this.status === 'resolved') {
      throw new Error(`Cannot trigger threat with status: ${this.status}`);
    }
    this.status = 'triggered';
    this.triggeredAt = new Date().toISOString();
    this.updatedAt = new Date().toISOString();
    return this;
  }

  // Resolve the threat
  resolve(outcome) {
    if (this.status !== 'triggered') {
      throw new Error('Only triggered threats can be resolved');
    }
    this.status = 'resolved';
    this.resolution = {
      outcome,
      resolvedAt: new Date().toISOString(),
    };
    this.updatedAt = new Date().toISOString();
    return this;
  }

  // Convert to JSON
  toJSON() {
    return {
      id: this.id,
      type: this.type,
      probability: this.probability,
      timeToEvent: this.timeToEvent,
      status: this.status,
      affectedArea: this.affectedArea,
      description: this.description,
      resolution: this.resolution,
      triggeredAt: this.triggeredAt,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

export default Threat;
