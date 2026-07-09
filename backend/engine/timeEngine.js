/**
 * Time Engine
 * Manages simulation time flow and modes
 */

class TimeEngine {
  constructor() {
    this.mode = 'paused';
    this.currentYear = 0;
    this.isPaused = true;
    this.history = [];
    this.ticksPerYear = 12;
    this.currentTick = 0;
  }

  /**
   * Advance simulation time
   */
  async advance(state, mode, amount = null, condition = null) {
    if (mode === 'paused') {
      return {
        mode: 'paused',
        year: this.currentYear,
        yearDisplay: this.formatYear(this.currentYear),
        events: [],
        narration: [],
      };
    }

    this.mode = mode;
    const yearIncrement = amount || this.getDefaultAdvance(mode);

    // Process ticks
    let ticksProcessed = 0;
    const ticksToProcess = yearIncrement * this.ticksPerYear;
    
    for (let i = 0; i < Math.min(ticksToProcess, 100000); i++) {
      this.currentTick++;
      ticksProcessed++;
      
      if (this.currentTick >= this.ticksPerYear) {
        this.currentYear++;
        this.currentTick = 0;
      }
    }

    // Record history
    this.history.push({
      year: this.currentYear,
      mode: mode,
      ticksProcessed: ticksProcessed,
      timestamp: new Date().toISOString(),
    });

    const yearDisplay = this.formatYear(this.currentYear);
    const narration = [`[${yearDisplay}] Time advanced by ${yearIncrement} years in ${mode} mode.`];

    return {
      mode: mode,
      year: this.currentYear,
      yearDisplay: yearDisplay,
      events: [],
      narration: narration,
      historyLength: this.history.length,
    };
  }

  /**
   * Get default advance amount based on mode
   */
  getDefaultAdvance(mode) {
    const defaults = {
      'real-time': 1000,
      'fast-forward': 1000000,
      'jump-to-event': 100000,
    };
    return defaults[mode] || 1000;
  }

  /**
   * Format year for display
   */
  formatYear(year) {
    if (year >= 1000000000) {
      return `${(year / 1000000000).toFixed(3)} Billion PY`;
    }
    if (year >= 1000000) {
      return `${(year / 1000000).toFixed(3)} Million PY`;
    }
    if (year >= 1000) {
      return `${(year / 1000).toFixed(1)} Thousand PY`;
    }
    return `${year} PY`;
  }

  /**
   * Set time mode
   */
  setMode(mode) {
    if (['paused', 'real-time', 'fast-forward', 'jump-to-event'].includes(mode)) {
      this.mode = mode;
      this.isPaused = mode === 'paused';
      return { success: true, mode: this.mode };
    }
    return { success: false, message: 'Invalid time mode' };
  }

  /**
   * Pause simulation
   */
  pause() {
    this.mode = 'paused';
    this.isPaused = true;
    return { mode: 'paused', message: 'Simulation paused' };
  }

  /**
   * Resume simulation
   */
  resume(mode = 'real-time') {
    this.mode = mode;
    this.isPaused = false;
    return { mode: mode, message: `Simulation resumed in ${mode} mode` };
  }

  /**
   * Reset time engine
   */
  reset() {
    this.mode = 'paused';
    this.currentYear = 0;
    this.isPaused = true;
    this.currentTick = 0;
    this.history = [];
    return { success: true };
  }

  /**
   * Get current time state
   */
  getState() {
    return {
      mode: this.mode,
      year: this.currentYear,
      yearDisplay: this.formatYear(this.currentYear),
      isPaused: this.isPaused,
      currentTick: this.currentTick,
      ticksPerYear: this.ticksPerYear,
    };
  }

  /**
   * Get history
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
   * Get current year
   */
  getYear() {
    return this.currentYear;
  }

  /**
   * Get year display
   */
  getYearDisplay() {
    return this.formatYear(this.currentYear);
  }

  /**
   * Check if paused
   */
  isPausedMode() {
    return this.isPaused;
  }

  /**
   * Calculate jump to event (advanced)
   */
  async calculateJumpToEvent(state, condition) {
    // Simplified: jump to next significant event
    const baseJump = 100000 + Math.floor(Math.random() * 500000);
    return baseJump;
  }
}

export default new TimeEngine();
