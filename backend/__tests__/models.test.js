import { Planet, Species, Threat, Milestone, HistoryEvent } from '../models/index.js';

describe('Model Tests', () => {
  test('Planet model validates correctly', () => {
    const planet = new Planet({
      type: 'terrestrial',
      size: 12000,
      gravity: 1.0,
      oceans: 0.3,
      continents: 4,
    });
    
    const result = planet.validate();
    expect(result.valid).toBe(true);
  });

  test('Planet model catches invalid data', () => {
    const planet = new Planet({
      type: 'terrestrial',
      size: 1000,
      gravity: 3.0,
      oceans: 1.5,
      continents: 0,
    });
    
    const result = planet.validate();
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  test('Species model validates correctly', () => {
    const species = new Species({
      nickname: 'Curious Gang',
      tier: 0,
      status: 'stable',
      traits: {
        locomotion: 'bipedal',
        diet: 'omnivore',
      },
      population: 'medium',
    });
    
    const result = species.validate();
    expect(result.valid).toBe(true);
  });

  test('Species model promotes correctly', () => {
    const species = new Species({ tier: 0 });
    expect(species.getTierName()).toBe('Animal');
    
    const promoted = species.promote();
    expect(promoted).toBe(true);
    expect(species.tier).toBe(1);
    expect(species.getTierName()).toBe('Highly Intelligent Animal');
  });

  test('Threat model updates probability', () => {
    const threat = new Threat({ probability: 0.05 });
    threat.updateProbability(0.5);
    expect(threat.probability).toBe(0.5);
    expect(threat.status).toBe('escalating');
  });

  test('Threat model triggers correctly', () => {
    const threat = new Threat({ probability: 0.8 });
    threat.trigger();
    expect(threat.status).toBe('triggered');
    expect(threat.triggeredAt).toBeDefined();
    
    threat.resolve('missed');
    expect(threat.status).toBe('resolved');
    expect(threat.resolution).toBeDefined();
  });

  test('Milestone model validates correctly', () => {
    const milestone = new Milestone({
      number: 1,
      name: 'First Fire',
      species: 'Curious Gang',
      year: '3.7 Billion PY',
    });
    
    const result = milestone.validate();
    expect(result.valid).toBe(true);
  });
});
