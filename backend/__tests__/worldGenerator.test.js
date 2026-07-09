import worldGenerator from '../world/worldGenerator.js';
import planetGenerator from '../world/planetGenerator.js';
import speciesGenerator from '../world/speciesGenerator.js';

describe('World Generator Tests', () => {
  test('Generates a complete world', () => {
    const world = worldGenerator.generate('terrestrial');
    
    expect(world.planet).toBeDefined();
    expect(world.species).toBeDefined();
    expect(world.environment).toBeDefined();
    expect(world.threats).toBeDefined();
    expect(world.generation).toBeDefined();
    expect(world.generation.speciesCount).toBe(world.species.length);
  });

  test('Generates different planet types', () => {
    const terrestrial = worldGenerator.generate('terrestrial');
    const oceanic = worldGenerator.generate('oceanic');
    const desert = worldGenerator.generate('desert');
    const jungle = worldGenerator.generate('jungle');
    
    expect(terrestrial.planet.type).toBe('terrestrial');
    expect(oceanic.planet.type).toBe('oceanic');
    expect(desert.planet.type).toBe('desert');
    expect(jungle.planet.type).toBe('jungle');
    
    // Oceanic planets should have more water
    expect(oceanic.planet.oceans).toBeGreaterThan(0.5);
    expect(desert.planet.oceans).toBeLessThan(0.3);
  });

  test('Generates appropriate species for planet type', () => {
    const oceanic = worldGenerator.generate('oceanic');
    const jungle = worldGenerator.generate('jungle');
    
    // Oceanic species should have aquatic traits
    const hasAquatic = oceanic.species.some(s => 
      s.traits.locomotion === 'semi-aquatic' || s.traits.locomotion === 'aquatic'
    );
    expect(hasAquatic).toBe(true);
    
    // Jungle species should have arboreal traits
    const hasArboreal = jungle.species.some(s => 
      s.traits.locomotion === 'arboreal' || s.traits.locomotion === 'bipedal'
    );
    expect(hasArboreal).toBe(true);
  });

  test('Generates threats for each planet', () => {
    const world = worldGenerator.generate('terrestrial');
    expect(world.threats.length).toBeGreaterThan(0);
    
    // Should always have a comet threat
    const hasComet = world.threats.some(t => t.type === 'comet-fragments');
    expect(hasComet).toBe(true);
  });

  test('Species have valid traits', () => {
    const world = worldGenerator.generate('terrestrial');
    
    for (const species of world.species) {
      expect(species.nickname).toBeDefined();
      expect(species.tier).toBe(0);
      expect(species.status).toBe('stable');
      expect(species.traits.locomotion).toBeDefined();
      expect(species.traits.diet).toBeDefined();
      expect(species.population).toBeDefined();
      expect(species.distribution).toBeDefined();
    }
  });
});
