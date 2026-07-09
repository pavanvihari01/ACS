/**
 * Planet Update Engine
 * Handles planet evolution: climate, geology, oceans, ice caps
 */

import probabilityEngine from './probabilityEngine.js';

class PlanetUpdate {
  /**
   * Update planet state for a given time period
   */
  update(planet, years) {
    const updates = [];

    if (!planet) return updates;

    // 1. Climate drift
    const climateDrift = (probabilityEngine.random() - 0.5) * 0.005 * (years / 1000);
    if (Math.abs(climateDrift) > 0.001) {
      const oldTemperature = planet.temperature;
      const newTemperature = Math.max(-50, Math.min(100, planet.temperature + climateDrift));
      planet.temperature = parseFloat(newTemperature.toFixed(2));

      updates.push({
        type: 'climate_drift',
        oldTemperature: oldTemperature,
        newTemperature: planet.temperature,
        drift: climateDrift,
        year: years,
      });
    }

    // 2. Geological activity
    const geoChance = 0.0005 * (years / 1000);
    if (probabilityEngine.check(geoChance)) {
      const severity = probabilityEngine.range(0.3, 0.8);
      updates.push({
        type: 'geological_event',
        description: `Significant geological activity detected (severity: ${(severity * 100).toFixed(0)}%)`,
        severity: severity,
        year: years,
        affected: ['global'],
      });

      // Major geological events affect climate
      if (severity > 0.6) {
        const impact = (severity - 0.5) * 2;
        const tempChange = -impact * 2;
        planet.temperature = Math.max(-50, Math.min(100, planet.temperature + tempChange));
        updates.push({
          type: 'climate_impact',
          source: 'geological_event',
          temperatureChange: tempChange,
          newTemperature: planet.temperature,
        });
      }
    }

    // 3. Ocean level changes
    const oceanDrift = (probabilityEngine.random() - 0.5) * 0.001 * (years / 1000);
    if (Math.abs(oceanDrift) > 0.001) {
      const newOceans = Math.max(0.01, Math.min(0.95, planet.oceans + oceanDrift));
      planet.oceans = parseFloat(newOceans.toFixed(3));
      updates.push({
        type: 'ocean_change',
        drift: oceanDrift,
        newOceans: planet.oceans,
      });
    }

    // 4. Ice cap changes
    const iceChange = (15 - planet.temperature) * 0.001 * (years / 1000);
    if (Math.abs(iceChange) > 0.001) {
      updates.push({
        type: 'ice_cap_change',
        change: iceChange,
        currentTemperature: planet.temperature,
      });
    }

    return updates;
  }

  /**
   * Get resource availability
   */
  getResourceAvailability(planet) {
    const baseResources = {
      food: 0.5,
      water: 0.5,
      minerals: 0.5,
      energy: 0.5,
    };

    if (planet.temperature < 0 || planet.temperature > 40) {
      baseResources.food *= 0.5;
    } else if (planet.temperature > 10 && planet.temperature < 30) {
      baseResources.food *= 1.2;
    }

    if (planet.oceans > 0.5) {
      baseResources.water *= 1.3;
    } else if (planet.oceans < 0.2) {
      baseResources.water *= 0.6;
    }

    if (planet.continents > 5) {
      baseResources.minerals *= 1.2;
    } else if (planet.continents < 3) {
      baseResources.minerals *= 0.7;
    }

    return baseResources;
  }
}

export default new PlanetUpdate();
