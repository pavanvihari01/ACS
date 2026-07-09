import worldValidator from '../world/worldValidator.js';
import { Planet, Species, Threat, Milestone } from '../models/index.js';

describe('World Validator Tests', () => {
  test('Validates complete world state', () => {
    const state = {
      planet: new Planet({ type: 'terrestrial', size: 12000 }),
      species: [
        new Species({ nickname: 'Species A', tier: 0, population: 'medium' }),
        new Species({ nickname: 'Species B', tier: 0, population: 'medium' }),
      ],
      activeThreats: [
        new Threat({ type: 'comet', probability: 0.05 }),
      ],
      milestones: [
        new Milestone({ number: 1, name: 'First', species: 'Species A', year: '0 PY' }),
      ],
    };
    
    const result = worldValidator.validateWorld(state);
    expect(result.valid).toBe(true);
    expect(result.summary.speciesCount).toBe(2);
  });

  test('Detects duplicate species names', () => {
    const state = {
      species: [
        new Species({ nickname: 'Duplicate', tier: 0, population: 'medium' }),
        new Species({ nickname: 'Duplicate', tier: 0, population: 'medium' }),
      ],
    };
    
    const result = worldValidator.validateWorld(state);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('duplicate'))).toBe(true);
  });

  test('Detects invalid planet data', () => {
    const state = {
      planet: new Planet({ 
        type: 'terrestrial', 
        size: 1000,
        gravity: 3.0,
        oceans: 1.5,
      }),
      species: [],
    };
    
    const result = worldValidator.validateWorld(state);
    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThan(0);
  });

  test('Detects ecosystem imbalances', () => {
    const state = {
      species: [
        new Species({ 
          nickname: 'Carnivore Only', 
          tier: 0, 
          population: 'medium',
          traits: { diet: 'carnivore' },
        }),
        new Species({ 
          nickname: 'Another Carnivore', 
          tier: 0, 
          population: 'medium',
          traits: { diet: 'carnivore' },
        }),
      ],
    };
    
    const result = worldValidator.validateWorld(state);
    expect(result.issues.some(i => i.includes('herbivores'))).toBe(true);
  });

  test('Generates status report', () => {
    const state = {
      species: [
        new Species({ nickname: 'Species A', tier: 0, population: 'medium' }),
      ],
    };
    
    const report = worldValidator.getStatusReport(state);
    expect(report.status).toBe('healthy');
    expect(report.summary.speciesCount).toBe(1);
  });
});
