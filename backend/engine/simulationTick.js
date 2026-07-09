/**
 * Simulation Tick
 * Executes a single tick of the simulation
 * Flow: Validate → Advance Time → Update Planet → Update Species → Update Threats → Generate Events → Validate → Save
 */

import worldState from '../world/worldState.js';
import timeEngine from './timeEngine.js';
import eventEngine from './eventEngine.js';
import probabilityEngine from './probabilityEngine.js';
import milestoneEngine from './milestoneEngine.js';
import persistence from './persistence.js';
import worldValidator from '../world/worldValidator.js';
import planetUpdate from './planetUpdate.js';
import speciesUpdate from './speciesUpdate.js';
import threatUpdate from './threatUpdate.js';
import { HistoryEvent } from '../models/index.js';

class SimulationTick {
  constructor() {
    this.tickCount = 0;
    this.lastTickTime = null;
    this.tickHistory = [];
    this.isRunning = false;
    this.activeEvents = [];
  }

  /**
   * Execute a single simulation tick
   */
  async executeTick(years, mode = 'real-time') {
    const startTime = Date.now();
    this.isRunning = true;
    this.tickCount++;

    try {
      // 1. Get current state
      const state = worldState.getState();

      // 2. Validate state before tick
      const preValidation = worldValidator.validateWorld(state);
      if (!preValidation.valid) {
        console.warn(`⚠️ Pre-tick validation warnings: ${preValidation.issues?.length || 0} issues`);
      }

      // 3. Advance time
      const timeResult = await timeEngine.advance(state, mode, years);

      // 4. Update planet
      const planetUpdates = await planetUpdate.update(state.planet, timeResult.year);

      // 5. Update species
      const speciesResult = await speciesUpdate.update(
        state.species || [],
        state.planet,
        timeResult.year
      );

      // 6. Update threats
      const threatResult = await threatUpdate.update(
        state.activeThreats || [],
        state.planet,
        state.species || [],
        timeResult.year
      );

      // 7. Generate events from state changes
      const events = await eventEngine.generateEvents(
        state,
        timeResult.year,
        planetUpdates,
        speciesResult.updates || [],
        threatResult.updates || []
      );

      // 8. Process milestone events
      const milestones = [];
      for (const event of events) {
        if (event.type === 'tier_promotion' || event.type === 'milestone') {
          const milestone = milestoneEngine.recordMilestone(state, event);
          if (milestone) {
            milestones.push(milestone);
            const historyEvent = new HistoryEvent({
              type: 'milestone',
              content: event.description || `${event.species} achieved a milestone.`,
              year: timeResult.yearDisplay,
              species: event.species || null,
              importance: 'major',
              tags: ['milestone', 'evolution'],
            });
            this.activeEvents.push(historyEvent);
          }
        }
        if (event.type === 'extinction' || event.type === 'threat_triggered') {
          const historyEvent = new HistoryEvent({
            type: event.type,
            content: event.description || `${event.species || 'Unknown'} event occurred.`,
            year: timeResult.yearDisplay,
            species: event.species || null,
            importance: 'major',
            tags: [event.type],
          });
          this.activeEvents.push(historyEvent);
        }
      }

      // 9. Update world state
      const updatedState = {
        ...state,
        species: speciesResult.species || state.species,
        activeThreats: threatResult.threats || state.activeThreats,
        milestones: [...(state.milestones || []), ...milestones],
        simulationYear: timeResult.yearDisplay,
        timeMode: mode,
      };

      worldState.updateState(updatedState);

      // 10. Validate state after tick
      const postValidation = worldValidator.validateWorld(worldState.getState());
      if (!postValidation.valid) {
        console.warn(`⚠️ Post-tick validation issues: ${postValidation.issues?.length || 0} issues`);
      }

      // 11. Persist state
      await persistence.saveWorldState(worldState.getState());
      if (this.activeEvents.length > 0) {
        await persistence.saveNarrationHistory(
          this.activeEvents.map((e) => ({ type: e.type, content: e.content }))
        );
        this.activeEvents = [];
      }

      // 12. Record tick history
      const tickResult = {
        tickNumber: this.tickCount,
        year: timeResult.year,
        yearDisplay: timeResult.yearDisplay,
        mode: mode,
        duration: Date.now() - startTime,
        events: events,
        milestones: milestones,
        planetUpdates: planetUpdates.length,
        speciesUpdates: speciesResult.updates ? speciesResult.updates.filter((u) => u.type === 'population_change').length : 0,
        threatUpdates: threatResult.updates ? threatResult.updates.length : 0,
        validationStatus: {
          preTick: preValidation.valid,
          postTick: postValidation.valid,
          issues: postValidation.issues,
        },
        timestamp: new Date().toISOString(),
      };

      this.tickHistory.push(tickResult);
      this.lastTickTime = Date.now();
      this.isRunning = false;

      return tickResult;
    } catch (error) {
      this.isRunning = false;
      console.error('❌ Tick execution failed:', error);
      throw error;
    }
  }

  /**
   * Run multiple ticks
   */
  async runTicks(count, yearsPerTick = 1000, mode = 'real-time') {
    const results = [];
    for (let i = 0; i < count; i++) {
      const result = await this.executeTick(yearsPerTick, mode);
      results.push(result);
      if (i < count - 1) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    }
    return results;
  }

  /**
   * Get tick history
   */
  getHistory() {
    return this.tickHistory;
  }

  /**
   * Get last tick result
   */
  getLastTick() {
    return this.tickHistory[this.tickHistory.length - 1] || null;
  }

  /**
   * Get tick statistics
   */
  getStats() {
    if (this.tickHistory.length === 0) {
      return { totalTicks: 0, averageDuration: 0, eventsProcessed: 0 };
    }
    const totalDuration = this.tickHistory.reduce((sum, t) => sum + t.duration, 0);
    const totalEvents = this.tickHistory.reduce((sum, t) => sum + t.events.length, 0);
    return {
      totalTicks: this.tickHistory.length,
      averageDuration: Math.round(totalDuration / this.tickHistory.length),
      totalEvents: totalEvents,
      lastTick: this.getLastTick(),
      isRunning: this.isRunning,
    };
  }

  /**
   * Reset tick history
   */
  reset() {
    this.tickCount = 0;
    this.tickHistory = [];
    this.lastTickTime = null;
    this.isRunning = false;
    this.activeEvents = [];
  }
}

export default new SimulationTick();
