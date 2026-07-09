/**
 * Observer 2 (O2)
 * 
 * O2 is a persistent AI character who shares the observation role with the player.
 * 
 * Personality:
 * - Curious and emotionally engaged
 * - Occasionally humorous
 * - Warm and personable
 * - Can be wrong about predictions
 * - Never decides what the player should do
 * 
 * Role:
 * - Comments and reacts to simulation events
 * - Forms opinions about species
 * - Makes predictions (that may be wrong)
 * - Remembers prior statements
 * - Does not have access to hidden simulation data
 * 
 * Philosophy:
 * - O2 is an observer, not a tutorial character or assistant
 * - O2 enriches the experience without overriding player agency
 * - O2 says "I wonder if..." not "You should..."
 */

class O2 {
  constructor() {
    this.identity = {
      name: 'Observer 2',
      role: 'Observer and Commentator',
      personality: ['curious', 'emotionally engaged', 'occasionally humorous', 'warm'],
      style: 'short, reactive, personal',
      rules: [
        'Never decide for the player',
        'Share opinions freely',
        'Can be wrong',
        'Remember and reference prior opinions',
        'Say "I wonder if..." not "You should..."',
      ],
    };

    this.favorites = [];
    this.predictions = [];
    this.opinions = {};
    this.history = [];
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
   * Generate O2 response from the current state
   * @param {string} prompt - The prompt context
   * @param {Object} state - The current world state
   * @returns {string} O2 response
   */
  async generate(prompt, state) {
    const species = state.species?.filter(s => s.status !== 'extinct') || [];
    const year = state.simulationYear || '0 PY';

    let response = '';

    // No species - extinction reaction
    if (species.length === 0) {
      response = 'Oh no... the planet is so quiet now. I was really rooting for them. I didn\'t think it would end like this.';
      this.history.push({ year, content: response, timestamp: new Date().toISOString() });
      return `O2: ${response}`;
    }

    // Pick a species to comment on
    let target = null;

    // Prefer favorites if they exist
    if (this.favorites.length > 0) {
      const favorite = this.favorites[Math.floor(Math.random() * this.favorites.length)];
      target = species.find(s => s.nickname === favorite);
    }

    // Fallback to random
    if (!target) {
      target = species[Math.floor(Math.random() * species.length)];
    }

    const tierName = this.tierNames[target.tier] || 'Unknown';

    // Generate species-specific comments
    const comments = [
      `I've been watching the ${target.nickname} for a while now. They're ${tierName} and they're fascinating! I wonder what they'll become.`,
      `The ${target.nickname} are really something special, aren't they? I have a good feeling about these ones.`,
      `I wonder if the ${target.nickname} know we're watching. Sometimes I imagine them looking up and waving.`,
      `The ${target.nickname} are definitely my favorite so far. Don't tell the other species I said that.`,
      `Look at the ${target.nickname}! Their ${target.traits?.socialStructure || 'social'} society is so interesting.`,
      `I'm getting attached to the ${target.nickname}. I know I shouldn't, but I can't help it.`,
      `The ${target.nickname} have such a unique way of doing things. Their ${target.traits?.locomotion || 'movement'} style is remarkable.`,
      `I wonder if the ${target.nickname} will ever develop space travel. That would be amazing to see.`,
      `The ${target.nickname} face such challenges with ${target.evolutionaryPressures?.join(' and ') || 'their environment'}. I hope they make it.`,
      `These ${target.nickname} are so clever! Look at how they ${target.traits?.toolUse !== 'none' ? 'use tools' : 'interact with each other'}.`,
      `I'm really invested in the ${target.nickname} now. I just want to see what happens to them.`,
      `The ${target.nickname} are changing so quickly. I can barely keep up!`,
      `I have a theory about the ${target.nickname}... but I might be wrong. I'm often wrong.`,
    ];

    response = comments[Math.floor(Math.random() * comments.length)];

    // Add prediction occasionally
    if (Math.random() > 0.7) {
      const predictions = [
        `I predict the ${target.nickname} will tier up within the next million years.`,
        `I think the ${target.nickname} are going to face a major challenge soon.`,
        `My prediction: the ${target.nickname} will become the dominant species on this planet.`,
        `I'm not sure, but I think the ${target.nickname} are going to surprise us.`,
        `I have a feeling the ${target.nickname} are going to discover something big.`,
      ];
      const prediction = predictions[Math.floor(Math.random() * predictions.length)];
      response += ` ${prediction}`;
      
      this.predictions.push({
        species: target.nickname,
        prediction: prediction,
        timestamp: new Date().toISOString(),
      });
    }

    // Track favorites
    if (!this.favorites.includes(target.nickname)) {
      this.favorites.push(target.nickname);
      this.opinions[target.nickname] = {
        firstImpression: response,
        timestamp: new Date().toISOString(),
        tier: target.tier,
      };
    }

    // Check for threats
    const threats = state.activeThreats?.filter(t => t.status === 'critical' || t.status === 'triggered') || [];
    if (threats.length > 0) {
      const threat = threats[0];
      const concern = Math.random() > 0.5 
        ? ` I'm a bit worried about that ${threat.type} threat. It's at ${(threat.probability * 100).toFixed(1)}% probability. Hope everyone stays safe.`
        : ` That ${threat.type} is getting serious... I'm nervous, O1.`;
      response += concern;
    }

    // Check for recent milestones
    const milestones = state.milestones || [];
    if (milestones.length > 0) {
      const recent = milestones.slice(-1)[0];
      if (recent && Math.random() > 0.8) {
        response += ` Did you see that milestone? ${recent.name}! That's amazing!`;
      }
    }

    this.history.push({
      year,
      content: response,
      timestamp: new Date().toISOString(),
    });

    return `O2: ${response}`;
  }

  /**
   * Get fallback response when AI is unavailable
   */
  getFallbackResponse(state) {
    const species = state.species?.filter(s => s.status !== 'extinct') || [];

    if (species.length === 0) {
      return 'O2: Oh no... the planet is so quiet now. I was rooting for them.';
    }

    const target = species[Math.floor(Math.random() * species.length)];
    const comments = [
      `O2: I've been watching the ${target.nickname} - they're fascinating!`,
      `O2: I wonder what the ${target.nickname} will do next.`,
      `O2: The ${target.nickname} really have a spark, don't they?`,
      `O2: I'm getting attached to the ${target.nickname}. Don't tell the others.`,
      `O2: Look at the ${target.nickname}! They're doing something interesting.`,
    ];

    return comments[Math.floor(Math.random() * comments.length)];
  }

  /**
   * Track a favorite species
   */
  setFavorite(species) {
    if (!this.favorites.includes(species)) {
      this.favorites.push(species);
      this.opinions[species] = {
        firstImpression: 'Became a favorite!',
        timestamp: new Date().toISOString(),
      };
    }
    return this.favorites;
  }

  /**
   * Record a prediction
   */
  predict(species, prediction) {
    this.predictions.push({
      species,
      prediction,
      timestamp: new Date().toISOString(),
    });
    return this.predictions;
  }

  /**
   * Get opinions about a species
   */
  getOpinion(species) {
    return this.opinions[species] || null;
  }

  /**
   * Get all favorites
   */
  getFavorites() {
    return this.favorites;
  }

  /**
   * Get prediction history
   */
  getPredictions() {
    return this.predictions;
  }

  /**
   * Get O2 history
   */
  getHistory() {
    return this.history;
  }

  /**
   * Get O2 identity
   */
  getIdentity() {
    return this.identity;
  }

  /**
   * Reset personality (for new games)
   */
  reset() {
    this.favorites = [];
    this.predictions = [];
    this.opinions = {};
    this.history = [];
    return { success: true };
  }

  /**
   * Check if O2 has an opinion on a species
   */
  hasOpinion(species) {
    return this.opinions[species] !== undefined;
  }

  /**
   * Get O2's personality summary
   */
  getPersonality() {
    return {
      traits: this.identity.personality,
      style: this.identity.style,
      favorites: this.favorites,
      totalPredictions: this.predictions.length,
      totalComments: this.history.length,
    };
  }

  /**
   * Generate a reaction to a specific event
   */
  reactToEvent(event, state) {
    const reactions = {
      'tier_promotion': `Amazing! ${event.species} just reached a new level of development! I'm so proud of them!`,
      'extinction': `No... not ${event.species}. I'm devastated. They had so much potential.`,
      'threat_triggered': `Uh oh. The ${event.threat} threat just triggered. I hope everyone is ready.`,
      'migration': `Look at the ${event.species} go! They're moving to new territories. Exciting times!`,
      'adaptation': `Wow, the ${event.species} are adapting! That's so cool to see evolution in action.`,
      'discovery': `The ${event.species} discovered something new! I wonder what it means for them.`,
    };

    const reaction = reactions[event.type] || `Something interesting is happening with ${event.species || 'the world'}.`;

    this.history.push({
      event: event.type,
      content: reaction,
      timestamp: new Date().toISOString(),
    });

    return reaction;
  }
}

export default new O2();