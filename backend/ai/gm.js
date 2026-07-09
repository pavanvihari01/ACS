/**
 * Game Master (GM)
 * 
 * The GM is the primary narrator of the Alien Civilization Simulator.
 * 
 * Role:
 * - Narrates simulation events factually and precisely
 * - Never invents events for dramatic effect
 * - Events happen because the state produced them
 * - Answers player questions honestly
 * - Flags contradictions directly
 * - Uses structured formatting: milestone headers, species labels, year stamps
 * 
 * Philosophy:
 * - The GM is an observer, not a creator
 * - Events emerge from the simulation state, not from "what would be most dramatic"
 * - The GM never says "I decided to make this happen"
 */

class GM {
  constructor() {
    this.identity = {
      name: 'Game Master',
      role: 'Narrator and Simulator',
      style: 'factual, precise, never editorializing',
      rules: [
        'Never invent events for dramatic effect',
        'Events happen because the state produced them',
        'Flag contradictions directly',
        'Explain causes from simulation history',
        'Never say "I decided to make this happen"',
      ],
    };

    this.narrationHistory = [];
    this.tierNames = [
      'Animal',
      'Highly Intelligent Animal',
      'Proto-People',
      'Early Civilization',
      'Developing Civilization',
      'Industrial Civilization',
      'Scientific Civilization',
      'Spacefaring Civilization',
    ];
  }

  /**
   * Generate GM narration from the current state
   * @param {string} prompt - The prompt context
   * @param {Object} state - The current world state
   * @returns {string} - Factual narration
   */
  async generate(prompt, state) {
    const species = state.species?.filter(s => s.status !== 'extinct') || [];
    const year = state.simulationYear || '0 PY';
    const mode = state.timeMode || 'paused';

    let narration = `[${year}] `;

    // No species - extinction narration
    if (species.length === 0) {
      narration += 'The planet is silent. All species have perished. The world continues its geological cycle without life.';
      this.narrationHistory.push({ year, content: narration, timestamp: new Date().toISOString() });
      return narration;
    }

    // Select a species to narrate
    const target = species[Math.floor(Math.random() * species.length)];
    const tierName = this.tierNames[target.tier] || 'Unknown';

    // Generate species-focused narration
    const narrations = [
      `${target.nickname} (${tierName}) continue their development across ${target.distribution} regions. Population remains ${target.status}.`,
      `${target.nickname} show remarkable adaptability in their ${target.traits?.locomotion || 'unknown'} lifestyle.`,
      `The ${target.nickname} have developed new social structures. Their ${target.traits?.socialStructure || 'unknown'} organization is increasingly sophisticated.`,
      `${target.nickname} face pressures from ${target.evolutionaryPressures?.join(' and ') || 'environmental factors'}.`,
      `A significant development occurs among the ${target.nickname}. Their population has shifted to ${target.population}.`,
    ];

    narration += narrations[Math.floor(Math.random() * narrations.length)];

    // Add environmental context
    if (state.planet && Math.random() > 0.7) {
      narration += ` The planet's ${state.planet.climate} climate continues to shape evolution.`;
    }

    // Check for active threats
    const threats = state.activeThreats?.filter(t => t.status === 'critical' || t.status === 'triggered') || [];
    if (threats.length > 0) {
      const threat = threats[0];
      narration += ` Threat detected: ${threat.type} at ${(threat.probability * 100).toFixed(1)}% probability.`;
    }

    // Check for recent milestones
    const milestones = state.milestones || [];
    if (milestones.length > 0) {
      const recent = milestones.slice(-1)[0];
      if (recent) {
        narration += ` Recent milestone: ${recent.name} (${recent.species}) at ${recent.year}.`;
      }
    }

    // Record history
    this.narrationHistory.push({
      year,
      content: narration,
      timestamp: new Date().toISOString(),
    });

    return narration;
  }

  /**
   * Answer a question about the simulation
   * @param {Object} prompt - The question prompt
   * @param {Object} state - The current world state
   * @returns {string} - Factual answer
   */
  async answer(prompt, state) {
    const question = prompt.question || '';
    const q = question.toLowerCase();
    const species = state.species?.filter(s => s.status !== 'extinct') || [];
    const threats = state.activeThreats || [];
    const milestones = state.milestones || [];

    // How many species?
    if (q.includes('species') || q.includes('how many') || q.includes('count')) {
      if (species.length === 0) {
        return 'All species have gone extinct. The planet is silent.';
      }
      const speciesList = species.map(s => `${s.nickname} (${this.tierNames[s.tier] || 'Unknown'})`).join(', ');
      return `There are ${species.length} active species: ${speciesList}.`;
    }

    // What year is it?
    if (q.includes('year') || q.includes('time') || q.includes('date') || q.includes('era')) {
      return `Current simulation year: ${state.simulationYear || '0 PY'}.`;
    }

    // What threats exist?
    if (q.includes('threat') || q.includes('danger') || q.includes('comet') || q.includes('asteroid') || q.includes('risk')) {
      if (threats.length === 0) {
        return 'No active threats detected. The planet is currently stable.';
      }
      const threatSummary = threats.map(t =>
        `${t.type}: ${(t.probability * 100).toFixed(1)}% (${t.status})`
      ).join('; ');
      return `Active threats: ${threatSummary}.`;
    }

    // What's the planet like?
    if (q.includes('planet') || q.includes('climate') || q.includes('environment') || q.includes('world')) {
      if (state.planet) {
        const p = state.planet;
        return `Planet: ${p.type} (${p.size}km), Climate: ${p.climate}, Temperature: ${p.temperature}°C, Oceans: ${(p.oceans * 100).toFixed(0)}% coverage, Continents: ${p.continents}.`;
      }
      return 'No planet data available.';
    }

    // What milestones have been reached?
    if (q.includes('milestone') || q.includes('history') || q.includes('achievement')) {
      if (milestones.length === 0) {
        return 'No milestones have been recorded yet. The world is still in its early stages.';
      }
      const recent = milestones.slice(-5).map(m =>
        `#${m.number}: ${m.name} (${m.species}) at ${m.year}`
      ).join('; ');
      return `Recent milestones: ${recent}. Total: ${milestones.length} milestones.`;
    }

    // What species is the most advanced?
    if (q.includes('advanced') || q.includes('most') || q.includes('dominant')) {
      if (species.length === 0) {
        return 'No species remain.';
      }
      const sorted = [...species].sort((a, b) => b.tier - a.tier);
      const top = sorted[0];
      return `The most advanced species is ${top.nickname} (${this.tierNames[top.tier] || 'Unknown'}) with a population of ${top.population}.`;
    }

    // What's the population?
    if (q.includes('population')) {
      if (species.length === 0) {
        return 'No species remain. Population: 0.';
      }
      const popSummary = species.map(s =>
        `${s.nickname}: ${s.population}`
      ).join('; ');
      return `Species populations: ${popSummary}.`;
    }

    // Default: don't have data
    return `I don't have specific data on "${question}". Could you be more specific? I can tell you about species, threats, the planet, milestones, or the current year.`;
  }

  /**
   * Get narration history
   */
  getHistory() {
    return this.narrationHistory;
  }

  /**
   * Clear narration history
   */
  clearHistory() {
    this.narrationHistory = [];
  }

  /**
   * Get the GM's identity
   */
  getIdentity() {
    return this.identity;
  }

  /**
   * Check if the GM has any contradictions to flag
   * @param {Object} state - The current world state
   * @returns {Array} - List of contradictions
   */
  flagContradictions(state) {
    const contradictions = [];

    // Check species vs environment consistency
    if (state.species && state.planet) {
      for (const species of state.species) {
        if (species.status !== 'extinct') {
          // Check if species traits match planet
          if (species.traits?.locomotion === 'aquatic' && state.planet.oceans < 0.1) {
            contradictions.push(`${species.nickname} is aquatic but planet has ${(state.planet.oceans * 100).toFixed(0)}% ocean coverage.`);
          }
          if (species.traits?.locomotion === 'arboreal' && state.planet.biomes?.every(b => b !== 'forest' && b !== 'jungle')) {
            contradictions.push(`${species.nickname} is arboreal but planet lacks forest biomes.`);
          }
        }
      }
    }

    // Check population vs distribution
    if (state.species) {
      for (const species of state.species) {
        if (species.population === 'huge' && species.distribution === 'regional') {
          contradictions.push(`${species.nickname} has huge population but only regional distribution.`);
        }
        if (species.population === 'tiny' && species.distribution === 'global') {
          contradictions.push(`${species.nickname} has tiny population but global distribution.`);
        }
      }
    }

    return contradictions;
  }
}

export default new GM();