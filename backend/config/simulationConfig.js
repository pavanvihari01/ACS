/**
 * Simulation Configuration
 * Core simulation parameters and defaults
 */

export const simulationConfig = {
  // Default planet types
  planetTypes: ['terrestrial', 'oceanic', 'desert', 'jungle', 'tundra'],

  // Default planet size in km
  planetSizes: {
    small: 5000,
    medium: 12000,
    large: 20000,
  },

  // Time scales
  timeScales: {
    earlyEvolution: { min: 5000000, max: 50000000 },
    protoPeople: { min: 500000, max: 5000000 },
    civilization: { min: 10000, max: 500000 },
    modern: { min: 1, max: 1000 },
  },

  // Species tiers
  tiers: [
    'Animal',
    'Highly Intelligent Animal',
    'Proto-People',
    'Early Civilization',
    'Developing Civilization',
    'Industrial Civilization',
    'Scientific Civilization',
    'Spacefaring Civilization',
  ],

  // Default threats
  defaultThreats: [
    { type: 'comet-fragments', probability: 0.05, interval: 5000000 },
    { type: 'supervolcano', probability: 0.01, interval: 10000000 },
    { type: 'climate-shift', probability: 0.02, interval: 3000000 },
    { type: 'pandemic', probability: 0.03, interval: 1000000 },
  ],

  // Tick configuration
  tick: {
    defaultYears: 1000,
    fastForwardYears: 100000,
    maxEventsPerTick: 20,
    maxTicksPerBatch: 50,
  },

  // Population thresholds
  population: {
    levels: ['tiny', 'small', 'medium', 'medium-large', 'large', 'huge'],
    thresholds: {
      tiny: 5,
      small: 20,
      medium: 45,
      'medium-large': 65,
      large: 82,
      huge: 95,
    },
  },

  // Extinction
  extinction: {
    baseChance: 0.001,
    maxChance: 0.5,
    minChance: 0.001,
    populationFactors: {
      tiny: 0.05,
      small: 0.02,
      medium: 0.01,
      'medium-large': 0.005,
      large: 0.002,
      huge: 0.001,
    },
  },

  // Evolution
  evolution: {
    tierProgressBase: 0.2,
    tierProgressMax: 1.0,
    mutationBaseChance: 0.001,
    mutationMaxChance: 0.1,
  },

  // Climate
  climate: {
    driftRate: 0.005,
    maxDrift: 0.02,
    geologicalChance: 0.0005,
    temperatureRange: { min: -50, max: 100 },
  },
};
