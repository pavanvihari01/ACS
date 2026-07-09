/**
 * World Configuration
 * Constants and defaults for world generation
 */

export const worldConfig = {
  // Planet generation constants
  planet: {
    sizeRange: { min: 5000, max: 20000 },
    gravityRange: { min: 0.6, max: 1.4 },
    atmosphereDensity: ['thin', 'breathable', 'dense', 'toxic'],
    oceanCoverage: { min: 0.1, max: 0.85 },
    temperatureRange: { min: -50, max: 100 },
    continentsRange: { min: 2, max: 7 },
  },

  // Biome configuration
  biomes: {
    types: ['forest', 'savanna', 'grassland', 'tundra', 'desert', 'wetland', 'jungle', 'taiga'],
    defaultClimateMapping: {
      temperate: ['forest', 'grassland', 'wetland'],
      tropical: ['jungle', 'savanna', 'wetland'],
      arctic: ['tundra', 'taiga'],
      desert: ['desert', 'savanna'],
      mediterranean: ['forest', 'grassland'],
    },
  },

  // Species generation
  species: {
    startingCount: { min: 4, max: 6 },
    populationLevels: ['tiny', 'small', 'medium', 'medium-large', 'large', 'huge'],
    distributionTypes: ['regional', 'continental', 'multi-continental', 'global'],
    tierNames: [
      'Animal',
      'Highly Intelligent Animal',
      'Proto-People',
      'Early Civilization',
      'Developing Civilization',
      'Industrial Civilization',
      'Scientific Civilization',
      'Spacefaring Civilization',
    ],
    locomotion: ['quadrupedal', 'bipedal', 'semi-aquatic', 'burrowing', 'arboreal', 'flying'],
    socialStructures: ['loose packs', 'family groups', 'colonial', 'tribal', 'migratory pods', 'hierarchical'],
    diets: ['herbivore', 'carnivore', 'omnivore', 'insectivore', 'filter-feeder'],
    reproduction: ['sexual', 'asexual', 'spore', 'budding'],
  },

  // Evolutionary pressures
  pressures: [
    'predation',
    'food availability',
    'water scarcity',
    'climate change',
    'territory competition',
    'disease',
    'resource depletion',
    'migration routes',
    'interspecies competition',
    'habitat loss',
  ],

  // Threat generation
  threats: {
    types: ['comet-fragments', 'supervolcano', 'climate-shift', 'pandemic', 'asteroid', 'solar-flare'],
    statuses: ['monitoring', 'escalating', 'critical', 'triggered', 'resolved'],
    probabilityBase: 0.05,
    probabilityVariation: 0.1,
    triggerThreshold: 0.7,
  },

  // Planet types
  planetTypes: ['terrestrial', 'oceanic', 'desert', 'jungle', 'tundra'],

  // Time scales (in Planetary Years)
  timeScales: {
    earlyEvolution: { min: 5000000, max: 50000000 },
    protoPeople: { min: 500000, max: 5000000 },
    civilization: { min: 10000, max: 500000 },
    modern: { min: 1, max: 1000 },
    defaultAdvance: {
      'real-time': 1000,
      'fast-forward': 1000000,
      'jump-to-event': 100000,
    },
  },

  // Simulation limits
  limits: {
    maxSpecies: 50,
    maxThreats: 20,
    maxMilestones: 10000,
    maxObserverLog: 5000,
    maxNarrationHistory: 10000,
  },
};
