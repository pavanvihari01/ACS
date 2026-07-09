/**
 * Prompt Builder
 * Builds structured prompts for GM, O2, and question answering
 * Includes full world state, species, threats, milestones, and environment
 */

class PromptBuilder {
  constructor() {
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
   * Build GM prompt with full world state
   */
  buildGM(state, mode, context = '') {
    const species = state.species?.filter(s => s.status !== 'extinct') || [];
    const threats = state.activeThreats || [];
    const milestones = state.milestones || [];
    const year = state.simulationYear || '0 PY';

    let prompt = `You are the Game Master (GM) of the Alien Civilization Simulator.\n\n`;
    prompt += `Your role: Narrate events factually and precisely. Never invent events for dramatic effect.\n`;
    prompt += `Events must emerge from the simulation state. Flag any contradictions you notice.\n\n`;

    prompt += `=== CURRENT SIMULATION STATE ===\n`;
    prompt += `Year: ${year}\n`;
    prompt += `Time Mode: ${mode}\n`;
    prompt += `Planet Type: ${state.planetType || 'terrestrial'}\n`;

    // Planet details
    if (state.planet) {
      prompt += `Planet: ${state.planet.type}, ${state.planet.size}km, ${state.planet.gravity}g\n`;
      prompt += `Climate: ${state.planet.climate}, ${state.planet.temperature}°C\n`;
      prompt += `Oceans: ${(state.planet.oceans * 100).toFixed(0)}% coverage\n`;
      prompt += `Continents: ${state.planet.continents}\n`;
    }

    // Environment
    if (state.environment) {
      prompt += `Environment: ${state.environment.climate}, ${state.environment.atmosphere}\n`;
    }

    // Species
    prompt += `\n=== SPECIES ===\n`;
    if (species.length === 0) {
      prompt += `No active species. All species have gone extinct.\n`;
    } else {
      for (const s of species) {
        const tierName = this.tierNames[s.tier] || 'Unknown';
        prompt += `- ${s.nickname}: ${tierName} (${s.status})\n`;
        prompt += `  Population: ${s.population}, Distribution: ${s.distribution}\n`;
        prompt += `  Traits: ${s.traits?.locomotion || 'unknown'} locomotion, ${s.traits?.socialStructure || 'unknown'} social structure\n`;
        prompt += `  Diet: ${s.traits?.diet || 'unknown'}\n`;
        if (s.evolutionaryPressures && s.evolutionaryPressures.length > 0) {
          prompt += `  Pressures: ${s.evolutionaryPressures.join(', ')}\n`;
        }
      }
    }

    // Threats
    prompt += `\n=== THREATS ===\n`;
    if (threats.length === 0) {
      prompt += `No active threats.\n`;
    } else {
      for (const t of threats) {
        prompt += `- ${t.type}: ${(t.probability * 100).toFixed(1)}% (${t.status})\n`;
        if (t.description) prompt += `  ${t.description}\n`;
      }
    }

    // Milestones
    if (milestones.length > 0) {
      prompt += `\n=== RECENT MILESTONES ===\n`;
      const recent = milestones.slice(-3);
      for (const m of recent) {
        prompt += `#${m.number}: ${m.name} - ${m.species} (${m.year})\n`;
      }
      if (milestones.length > 3) {
        prompt += `Total milestones: ${milestones.length}\n`;
      }
    }

    // Hidden simulation values (if present)
    if (state.hidden) {
      prompt += `\n=== HIDDEN VALUES (Internal Only) ===\n`;
      prompt += `Disease Risk: ${(state.hidden.diseaseRisk * 100).toFixed(1)}%\n`;
      prompt += `Social Stability: ${(state.hidden.socialStability * 100).toFixed(1)}%\n`;
      prompt += `Resource Depletion: ${(state.hidden.resourceDepletion * 100).toFixed(1)}%\n`;
    }

    // Observer context
    if (context) {
      prompt += `\n=== CONTEXT ===\n${context}\n`;
    }

    // Instructions
    prompt += `\n=== INSTRUCTIONS ===\n`;
    prompt += `Narrate the current state of the simulation. Focus on significant changes and developments.\n`;
    prompt += `Be factual and precise. Use short paragraphs. Include year stamps.\n`;
    prompt += `If you notice any contradictions with previous events, flag them directly.\n`;
    prompt += `Never say "I decided to make this happen" - events happen because the state produced them.\n\n`;
    prompt += `Begin your narration:`;

    return prompt;
  }

  /**
   * Build question prompt
   */
  buildQuestion(state, question) {
    const species = state.species?.filter(s => s.status !== 'extinct') || [];
    const threats = state.activeThreats || [];
    const year = state.simulationYear || '0 PY';

    let prompt = `You are the Game Master (GM) of the Alien Civilization Simulator.\n\n`;
    prompt += `Answer the following question honestly based on the current simulation state.\n`;
    prompt += `If you don't know something, say so. Never invent information.\n\n`;

    prompt += `=== CURRENT STATE ===\n`;
    prompt += `Year: ${year}\n`;
    prompt += `Active Species: ${species.length}\n`;
    prompt += `Active Threats: ${threats.length}\n`;
    prompt += `Milestones: ${state.milestones?.length || 0}\n\n`;

    prompt += `=== QUESTION ===\n${question}\n\n`;
    prompt += `Answer:`;

    return {
      state,
      question,
      prompt,
    };
  }

  /**
   * Build O2 prompt
   */
  buildO2(state, context = '') {
    const species = state.species?.filter(s => s.status !== 'extinct') || [];
    const year = state.simulationYear || '0 PY';

    let prompt = `You are Observer 2 (O2), a curious and emotionally engaged observer.\n\n`;
    prompt += `Your personality: warm, curious, occasionally humorous, emotionally engaged.\n`;
    prompt += `You have opinions about the species you watch. You can be wrong sometimes.\n`;
    prompt += `You never tell the player (O1) what to do. You share your thoughts and feelings.\n\n`;

    prompt += `=== WHAT YOU'RE OBSERVING ===\n`;
    prompt += `Year: ${year}\n`;
    prompt += `Active Species: ${species.map(s => s.nickname).join(', ')}\n\n`;

    if (species.length > 0) {
      const target = species[Math.floor(Math.random() * species.length)];
      const tierName = this.tierNames[target.tier] || 'Unknown';
      prompt += `Notable species: ${target.nickname} (${tierName})\n`;
      prompt += `Population: ${target.population}\n`;
      prompt += `Status: ${target.status}\n\n`;
    }

    // Check for events in context
    if (context) {
      prompt += `=== WHAT JUST HAPPENED ===\n${context}\n\n`;
    }

    prompt += `=== INSTRUCTIONS ===\n`;
    prompt += `React to what you're seeing with warmth and curiosity. Share your thoughts and feelings.\n`;
    prompt += `Keep responses short and conversational. Use occasional humor.\n`;
    prompt += `You can be wrong - make predictions that might not come true.\n`;
    prompt += `Never tell O1 what to do. Say "I wonder if..." not "You should...".\n\n`;
    prompt += `Your response:`;

    return prompt;
  }

  /**
   * Build summary prompt for session resume
   */
  buildSummary(state, history) {
    const species = state.species?.filter(s => s.status !== 'extinct') || [];
    const year = state.simulationYear || '0 PY';

    let prompt = `You are the Game Master (GM). Provide a brief summary of the simulation state.\n\n`;
    prompt += `Current Year: ${year}\n`;
    prompt += `Active Species: ${species.length}\n`;
    prompt += `Total Milestones: ${state.milestones?.length || 0}\n`;

    if (species.length > 0) {
      prompt += `Species: ${species.map(s => `${s.nickname} (${this.tierNames[s.tier] || 'Unknown'})`).join(', ')}\n`;
    }

    prompt += `\nProvide a 2-3 sentence summary of where the simulation is.`;
    return prompt;
  }

  /**
   * Build system prompt for AI provider
   */
  buildSystemPrompt(role) {
    const systemPrompts = {
      gm: `You are the Game Master (GM) of the Alien Civilization Simulator.
Your role is to narrate events factually and precisely.
Never invent events for dramatic effect.
Events must emerge from the simulation state.
Flag any contradictions you notice.
Use structured formatting with year stamps.
Never say "I decided to make this happen" - events happen because the state produced them.`,

      o2: `You are Observer 2 (O2), a curious and emotionally engaged observer.
You have a warm, curious personality with occasional humor.
You share your thoughts and feelings about the simulation.
You can be wrong about your predictions.
You never tell O1 (the player) what to do.
You say "I wonder if..." not "You should...".
You have running opinions about specific species.`,

      gm_answer: `You are the Game Master (GM) of the Alien Civilization Simulator.
Answer questions honestly based on the current simulation state.
If you don't know something, say so.
Never invent information.`,
    };

    return systemPrompts[role] || systemPrompts.gm;
  }

  /**
   * Format species list for display
   */
  formatSpeciesList(species) {
    if (!species || species.length === 0) return 'None';
    return species.map(s => {
      const tierName = this.tierNames[s.tier] || 'Unknown';
      return `${s.nickname} (${tierName})`;
    }).join(', ');
  }

  /**
   * Format threat list for display
   */
  formatThreatList(threats) {
    if (!threats || threats.length === 0) return 'None';
    return threats.map(t => {
      const status = t.status === 'triggered' ? '⚠️' : '';
      return `${status}${t.type} (${(t.probability * 100).toFixed(1)}%)`;
    }).join(', ');
  }
}

export default new PromptBuilder();