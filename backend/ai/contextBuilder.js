/**
 * Context Builder
 * Manages conversation history and builds context for AI providers
 * Handles compression for long sessions
 */

class ContextBuilder {
  constructor() {
    this.history = [];
    this.maxHistoryLength = 50;
    this.conversationBuffer = [];
    this.o2Memories = {};
  }

  /**
   * Build full context for AI provider
   */
  build(state, prompt, role = 'gm') {
    const context = {
      system: this.getSystemPrompt(role),
      state: this.formatStateSummary(state),
      history: this.getRecentHistory(10),
      prompt: typeof prompt === 'string' ? prompt : prompt.prompt,
      metadata: {
        role: role,
        year: state.simulationYear || '0 PY',
        speciesCount: state.species?.filter(s => s.status !== 'extinct').length || 0,
        timestamp: new Date().toISOString(),
      },
    };

    return context;
  }

  /**
   * Get system prompt for role
   */
  getSystemPrompt(role) {
    const prompts = {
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

    return prompts[role] || prompts.gm;
  }

  /**
   * Format state summary for context
   */
  formatStateSummary(state) {
    const species = state.species?.filter(s => s.status !== 'extinct') || [];
    const threats = state.activeThreats || [];
    const year = state.simulationYear || '0 PY';

    let summary = `=== CURRENT SIMULATION STATE ===\n`;
    summary += `Year: ${year}\n`;

    if (state.planet) {
      summary += `Planet: ${state.planet.type}, ${state.planet.size}km, ${state.planet.temperature}°C\n`;
    }

    summary += `Species: ${species.length} active\n`;
    if (species.length > 0) {
      const tierNames = ['Animal', 'Highly Intelligent Animal', 'Proto-People', 'Early Civilization', 'Developing Civilization', 'Industrial Civilization', 'Scientific Civilization', 'Spacefaring Civilization'];
      summary += species.map(s => {
        const tierName = tierNames[s.tier] || 'Unknown';
        return `  - ${s.nickname}: ${tierName} (${s.status})`;
      }).join('\n');
      summary += '\n';
    }

    if (threats.length > 0) {
      summary += `Threats:\n`;
      summary += threats.map(t =>
        `  - ${t.type}: ${(t.probability * 100).toFixed(1)}% (${t.status})`
      ).join('\n');
      summary += '\n';
    }

    if (state.milestones && state.milestones.length > 0) {
      const recent = state.milestones.slice(-3);
      summary += `Recent Milestones:\n`;
      summary += recent.map(m =>
        `  - #${m.number}: ${m.name} (${m.species})`
      ).join('\n');
      summary += '\n';
    }

    return summary;
  }

  /**
   * Add an entry to conversation history
   */
  addToHistory(role, content, metadata = {}) {
    this.conversationBuffer.push({
      role,
      content,
      metadata,
      timestamp: new Date().toISOString(),
    });

    // Trim history if needed
    if (this.conversationBuffer.length > this.maxHistoryLength * 2) {
      this.conversationBuffer = this.conversationBuffer.slice(-this.maxHistoryLength);
    }
  }

  /**
   * Get recent conversation history
   */
  getRecentHistory(count = 10) {
    return this.conversationBuffer.slice(-Math.min(count, this.conversationBuffer.length));
  }

  /**
   * Get full conversation history
   */
  getFullHistory() {
    return this.conversationBuffer;
  }

  /**
   * Clear conversation history
   */
  clearHistory() {
    this.conversationBuffer = [];
  }

  /**
   * Compress history for long sessions
   */
  compressHistory(maxTokens = 4000) {
    if (this.conversationBuffer.length <= 20) {
      return this.conversationBuffer;
    }

    const recent = this.conversationBuffer.slice(-10);
    const older = this.conversationBuffer.slice(0, -10);

    const summary = this.summarizeConversation(older);

    return [
      { role: 'system', content: summary, isSummary: true },
      ...recent,
    ];
  }

  /**
   * Summarize conversation (simple version)
   */
  summarizeConversation(entries) {
    if (entries.length === 0) return 'No prior conversation.';

    const roles = {};
    let totalMessages = entries.length;

    for (const entry of entries) {
      roles[entry.role] = (roles[entry.role] || 0) + 1;
    }

    const roleSummary = Object.entries(roles)
      .map(([role, count]) => `${role}: ${count} messages`)
      .join(', ');

    return `Prior conversation summary: ${totalMessages} total messages. ${roleSummary}.`;
  }

  /**
   * Build full context string for AI provider
   */
  buildFullContext(state, prompt, role = 'gm') {
    const context = this.build(state, prompt, role);

    let fullPrompt = context.system + '\n\n';
    fullPrompt += context.state + '\n';

    if (context.history.length > 0) {
      fullPrompt += '=== RECENT CONVERSATION ===\n';
      for (const entry of context.history) {
        if (entry.isSummary) {
          fullPrompt += `[Summary] ${entry.content}\n`;
        } else {
          fullPrompt += `${entry.role}: ${entry.content}\n`;
        }
      }
      fullPrompt += '\n';
    }

    fullPrompt += context.prompt + '\n';

    return fullPrompt;
  }

  /**
   * Track important O2 statements for recall
   */
  trackO2Statement(species, statement) {
    if (!this.o2Memories[species]) {
      this.o2Memories[species] = [];
    }
    this.o2Memories[species].push({
      statement,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Get O2 memories for a species
   */
  getO2Memories(species) {
    return (this.o2Memories || {})[species] || [];
  }

  /**
   * Get all O2 memories
   */
  getAllO2Memories() {
    return this.o2Memories || {};
  }
}

export default new ContextBuilder();