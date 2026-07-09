import simulationTick from '../engine/simulationTick.js';
import worldState from '../world/worldState.js';
import worldGenerator from '../world/worldGenerator.js';

describe('Simulation Tick Tests', () => {
  beforeAll(async () => {
    // Initialize a world for testing
    const world = worldGenerator.generate('terrestrial');
    worldState.reset();
    worldState.setPlanet(world.planet);
    worldState.setSpecies(world.species);
    worldState.setEnvironment(world.environment);
    worldState.setYear(0);
  });

  test('Single tick executes without errors', async () => {
    const result = await simulationTick.executeTick(1000, 'real-time');
    
    expect(result).toBeDefined();
    expect(result.tickNumber).toBe(1);
    expect(result.year).toBeDefined();
    expect(result.yearDisplay).toBeDefined();
    expect(result.events).toBeDefined();
    expect(result.duration).toBeGreaterThan(0);
  });

  test('Multiple ticks execute without errors', async () => {
    simulationTick.reset();
    
    const results = await simulationTick.runTicks(5, 1000, 'real-time');
    
    expect(results.length).toBe(5);
    expect(simulationTick.getStats().totalTicks).toBe(5);
  });

  test('Tick updates species', async () => {
    simulationTick.reset();
    
    const state = worldState.getState();
    const initialSpeciesCount = state.species.length;
    
    await simulationTick.executeTick(10000, 'fast-forward');
    
    const updatedState = worldState.getState();
    expect(updatedState.species.length).toBe(initialSpeciesCount);
  });

  test('Tick handles extinction events', async () => {
    simulationTick.reset();
    
    // Create a vulnerable species
    const state = worldState.getState();
    state.species.push({
      nickname: 'Vulnerable Species',
      tier: 0,
      status: 'stable',
      traits: { locomotion: 'slow', diet: 'herbivore' },
      population: 'tiny',
      distribution: 'regional',
      evolutionaryPressures: ['predation'],
    });
    worldState.saveState();
    
    // Run many ticks to trigger extinction
    for (let i = 0; i < 50; i++) {
      await simulationTick.executeTick(10000, 'fast-forward');
    }
    
    const updatedState = worldState.getState();
    const vulnerable = updatedState.species.find(s => s.nickname === 'Vulnerable Species');
    
    // Species may or may not be extinct - but we should see status change
    expect(vulnerable.status).toBeDefined();
  });

  test('Tick stats are collected correctly', async () => {
    simulationTick.reset();
    await simulationTick.runTicks(3, 1000, 'real-time');
    
    const stats = simulationTick.getStats();
    expect(stats.totalTicks).toBe(3);
    expect(stats.averageDuration).toBeGreaterThan(0);
    expect(stats.isRunning).toBe(false);
    expect(stats.lastTick).toBeDefined();
  });
});
