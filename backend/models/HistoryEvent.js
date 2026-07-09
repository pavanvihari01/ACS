import { v4 as uuidv4 } from 'uuid';

class HistoryEvent {
  constructor(data = {}) {
    this.id = data.id || uuidv4();
    this.type = data.type || 'narration';
    this.content = data.content || 'An event occurred.';
    this.year = data.year || '0 PY';
    this.species = data.species || null;
    this.location = data.location || null;
    this.importance = data.importance || 'normal';
    this.tags = data.tags || [];
    this.metadata = data.metadata || {};
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  // Validate event data
  validate() {
    const errors = [];
    
    if (!this.content || this.content.length < 2) {
      errors.push('Event content must be at least 2 characters');
    }
    if (!this.year) {
      errors.push('Year must be specified');
    }
    if (!['narration', 'milestone', 'threat', 'extinction', 'discovery', 'war', 'cultural'].includes(this.type)) {
      errors.push('Invalid event type');
    }
    if (!['minor', 'normal', 'major', 'epoch-defining'].includes(this.importance)) {
      errors.push('Invalid importance level');
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }

  // Convert to JSON
  toJSON() {
    return {
      id: this.id,
      type: this.type,
      content: this.content,
      year: this.year,
      species: this.species,
      location: this.location,
      importance: this.importance,
      tags: this.tags,
      metadata: this.metadata,
      createdAt: this.createdAt,
    };
  }
}

export default HistoryEvent;
