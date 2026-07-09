/**
 * Probability Engine
 * Seeded RNG for deterministic randomness
 * All randomness in the simulation flows through this engine
 */

class ProbabilityEngine {
  constructor(seed = null) {
    this.seed = seed || Date.now();
    this.rng = this.createRNG(this.seed);
    this.history = [];
    this.callCount = 0;
  }

  /**
   * Create a deterministic RNG using LCG
   */
  createRNG(seed) {
    let state = seed;
    return function() {
      state = (state * 9301 + 49297) % 233280;
      return state / 233280;
    };
  }

  /**
   * Generate a random number
   */
  random(seed = null) {
    if (seed !== null) {
      const tempRNG = this.createRNG(seed);
      return tempRNG();
    }
    this.callCount++;
    return this.rng();
  }

  /**
   * Check if an event occurs with given probability
   */
  check(probability, seed = null) {
    const roll = this.random(seed);
    const result = roll < probability;
    this.history.push({
      type: 'check',
      probability,
      roll,
      result,
      call: this.callCount,
    });
    return result;
  }

  /**
   * Weighted random selection
   */
  weightedRandom(weights, seed = null) {
    const total = Object.values(weights).reduce((sum, w) => sum + w, 0);
    const roll = this.random(seed) * total;
    let cumulative = 0;
    
    for (const [key, weight] of Object.entries(weights)) {
      cumulative += weight;
      if (roll < cumulative) {
        this.history.push({
          type: 'weighted',
          weights,
          selected: key,
          call: this.callCount,
        });
        return key;
      }
    }
    
    const keys = Object.keys(weights);
    return keys[keys.length - 1];
  }

  /**
   * Generate random number in range
   */
  range(min, max, seed = null) {
    return min + this.random(seed) * (max - min);
  }

  /**
   * Generate random integer in range (inclusive)
   */
  rangeInt(min, max, seed = null) {
    return Math.floor(this.range(min, max + 1, seed));
  }

  /**
   * Pick random item from array
   */
  pick(arr, seed = null) {
    if (!arr || arr.length === 0) return null;
    return arr[this.rangeInt(0, arr.length - 1, seed)];
  }

  /**
   * Shuffle array
   */
  shuffle(arr, seed = null) {
    const result = [...arr];
    for (let i = result.length - 1; i > 0; i--) {
      const j = this.rangeInt(0, i, seed !== null ? seed + i : null);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  /**
   * Roll dice
   */
  rollDice(sides, count = 1, seed = null) {
    let total = 0;
    const rolls = [];
    for (let i = 0; i < count; i++) {
      const roll = this.rangeInt(1, sides, seed !== null ? seed + i : null);
      rolls.push(roll);
      total += roll;
    }
    return { total, rolls, sides, count };
  }

  /**
   * Calculate mutation probability
   */
  mutationProbability(generations) {
    const base = 0.001;
    const growth = 0.00001;
    return Math.min(0.1, base + (generations * growth));
  }

  /**
   * Calculate extinction probability
   */
  extinctionProbability(threatLevel, population) {
    const popFactors = {
      'tiny': 2.0,
      'small': 1.5,
      'medium': 1.0,
      'medium-large': 0.7,
      'large': 0.5,
      'huge': 0.3,
    };
    const popFactor = popFactors[population] || 1.0;
    return Math.min(0.95, threatLevel * popFactor);
  }

  /**
   * Get randomness history
   */
  getHistory() {
    return this.history;
  }

  /**
   * Clear history
   */
  clearHistory() {
    this.history = [];
  }

  /**
   * Set new seed
   */
  setSeed(seed) {
    this.seed = seed;
    this.rng = this.createRNG(seed);
    this.callCount = 0;
    return this;
  }

  /**
   * Get current seed
   */
  getSeed() {
    return this.seed;
  }

  /**
   * Get statistics
   */
  getStats() {
    const checks = this.history.filter(h => h.type === 'check');
    const weighted = this.history.filter(h => h.type === 'weighted');
    return {
      totalCalls: this.callCount,
      totalChecks: checks.length,
      totalWeighted: weighted.length,
      checksPassed: checks.filter(c => c.result).length,
    };
  }
}

export default new ProbabilityEngine();
