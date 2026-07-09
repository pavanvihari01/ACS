#!/usr/bin/env node

/**
 * Alien Civilization Simulator - v0.2 Demo
 * 
 * Complete end-to-end simulation demonstration:
 * 1. Generate a complete world
 * 2. Run 10,000 years of simulation
 * 3. Record all events, milestones, and changes
 * 4. Save the state
 * 5. Load and continue
 * 6. Report final results
 * 
 * This demonstrates that the simulation can run without AI.
 */

import worldGenerator from '../world/worldGenerator.js';
import worldState from '../world/worldState.js';
import simulationTick from '../engine/simulationTick.js';
import persistence from '../engine/persistence.js';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../../data');

// Colors for console output
const colors = {
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
  bold: '\x1b[1m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color] || ''}${message}${colors.reset}`);
}

function header(message) {
  console.log('\n' + '='.repeat(60));
  log(`  ${message}`, 'bold');
  console.log('='.repeat(60));
}

function section(message) {
  console.log('\n' + '-'.repeat(40));
  log(`  ${message}`, 'cyan');
  console.log('-'.repeat(40));
}

async function demo() {
  console.clear();
  log('\n🌍 ALIEN CIVILIZATION SIMULATOR - v0.2 DEMO', 'bold');
  log('   Core Simulation Engine - No AI Required\n', 'blue');

  // Ensure data directory exists
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  // ============================================================
  // STEP 1: Generate World
  // ============================================================
  header('STEP 1: Generating World');

  const world = worldGenerator.generate('terrestrial');
  log(`   ✅ Planet: ${world.planet.type} (${world.planet.size}km, ${world.planet.gravity}g)`, 'green');
  log(`   ✅ Climate: ${world.planet.climate}, ${world.planet.temperature}°C`, 'green');
  log(`   ✅ Oceans: ${(world.planet.oceans * 100).toFixed(0)}% coverage`, 'green');
  log(`   ✅ Continents: ${world.planet.continents}`, 'green');
  log(`   ✅ Species: ${world.species.length} species`, 'green');
  log(`   ✅ Threats: ${world.threats.length} threats`, 'green');

  // ============================================================
  // STEP 2: Initialize World State
  // ============================================================
  header('STEP 2: Initializing World State');

  worldState.reset();
  worldState.setPlanet(world.planet);
  worldState.setSpecies(world.species);
  worldState.setThreats(world.threats);
  worldState.setEnvironment(world.environment);
  worldState.setYear(0);

  log(`   ✅ Year: ${worldState.getYearDisplay()}`, 'green');
  log(`   ✅ Species: ${worldState.getSpecies().length}`, 'green');

  // ============================================================
  // STEP 3: Run Simulation (Phase 1)
  // ============================================================
  header('STEP 3: Running Simulation (Phase 1 - 1000 Years)');

  log('   🔄 Advancing 1000 years...', 'yellow');

  const tickCount1 = 10;
  const yearsPerTick = 100;
  const results1 = await simulationTick.runTicks(tickCount1, yearsPerTick, 'real-time');

  const lastTick1 = results1[results1.length - 1];
  log(`   ✅ Completed ${results1.length} ticks`, 'green');
  log(`   ✅ Year: ${lastTick1.yearDisplay}`, 'green');
  log(`   ✅ Events: ${lastTick1.events.length} events`, 'green');
  log(`   ✅ Milestones: ${worldState.getMilestones().length}`, 'green');

  // ============================================================
  // STEP 4: Display Species Status
  // ============================================================
  section('Species Status After 1000 Years');

  const species = worldState.getSpecies();
  for (const s of species) {
    const tierName = s.getTierName ? s.getTierName() : `Tier ${s.tier}`;
    const statusIcon = s.status === 'extinct' ? '💀' : '✅';
    log(`   ${statusIcon} ${s.nickname}: ${tierName} (${s.population})`, 
        s.status === 'extinct' ? 'red' : 'green');
  }

  // ============================================================
  // STEP 5: Save State
  // ============================================================
  header('STEP 4: Saving State');

  const saveResult = await persistence.saveWorldState(worldState.getState());
  log(`   ✅ Saved to: ${saveResult.path}`, 'green');
  log(`   ✅ Save #${saveResult.saveNumber}`, 'green');

  // ============================================================
  // STEP 6: Reset and Load (Simulate App Restart)
  // ============================================================
  header('STEP 5: Simulating App Restart');

  log('   🔄 Resetting world state...', 'yellow');
  const speciesCountBefore = worldState.getSpecies().length;
  worldState.reset();
  log(`   ✅ Reset: ${worldState.getSpecies().length} species`, 'green');

  log('   📂 Loading saved state...', 'yellow');
  const loadedState = await persistence.loadWorldState();
  worldState.updateState(loadedState);
  log(`   ✅ Loaded: ${worldState.getSpecies().length} species`, 'green');
  log(`   ✅ Year: ${worldState.getYearDisplay()}`, 'green');

  // ============================================================
  // STEP 7: Continue Simulation (Phase 2)
  // ============================================================
  header('STEP 6: Continuing Simulation (Phase 2 - 1000 Years)');

  log('   🔄 Advancing another 1000 years...', 'yellow');

  const results2 = await simulationTick.runTicks(tickCount1, yearsPerTick, 'real-time');
  const lastTick2 = results2[results2.length - 1];

  log(`   ✅ Completed ${results2.length} ticks`, 'green');
  log(`   ✅ Year: ${lastTick2.yearDisplay}`, 'green');
  log(`   ✅ Events: ${lastTick2.events.length} events`, 'green');
  log(`   ✅ Milestones: ${worldState.getMilestones().length}`, 'green');

  // ============================================================
  // STEP 8: Final Species Status
  // ============================================================
  section('Final Species Status');

  const finalSpecies = worldState.getSpecies();
  const extinct = finalSpecies.filter(s => s.status === 'extinct');
  const stable = finalSpecies.filter(s => s.status !== 'extinct');

  for (const s of finalSpecies) {
    const tierName = s.getTierName ? s.getTierName() : `Tier ${s.tier}`;
    const statusIcon = s.status === 'extinct' ? '💀' : '✅';
    log(`   ${statusIcon} ${s.nickname}: ${tierName} (${s.population})`, 
        s.status === 'extinct' ? 'red' : 'green');
  }

  log(`\n   📊 Summary: ${stable.length} stable, ${extinct.length} extinct`, 'yellow');

  // ============================================================
  // STEP 9: Milestone Timeline
  // ============================================================
  section('Milestone Timeline');

  const milestones = worldState.getMilestones();
  if (milestones.length === 0) {
    log('   ℹ️ No milestones recorded yet.', 'yellow');
  } else {
    const displayMilestones = milestones.slice(-5).reverse();
    for (const m of displayMilestones) {
      const name = m.name || 'Unnamed Milestone';
      const species = m.species || 'Unknown';
      log(`   📜 #${m.number}: ${name} (${species}) - ${m.year}`, 'cyan');
    }
    if (milestones.length > 5) {
      log(`   📜 ... and ${milestones.length - 5} more`, 'yellow');
    }
  }

  // ============================================================
  // STEP 10: Threat Status
  // ============================================================
  section('Threat Status');

  const threats = worldState.getThreats();
  for (const t of threats) {
    const statusIcon = t.status === 'resolved' ? '✅' : 
                       t.status === 'triggered' ? '⚠️' : 
                       t.status === 'critical' ? '🔴' : '📊';
    const prob = (t.probability * 100).toFixed(1);
    log(`   ${statusIcon} ${t.type}: ${prob}% (${t.status})`, 
        t.status === 'triggered' ? 'red' : 
        t.status === 'critical' ? 'yellow' : 'green');
  }

  // ============================================================
  // STEP 11: Simulation Statistics
  // ============================================================
  header('SIMULATION STATISTICS');

  const stats = simulationTick.getStats();
  log(`   📊 Total Ticks: ${stats.totalTicks}`, 'cyan');
  log(`   📊 Total Events: ${stats.totalEvents}`, 'cyan');
  log(`   📊 Average Tick Duration: ${stats.averageDuration}ms`, 'cyan');
  log(`   📊 Save Count: ${persistence.saveCount}`, 'cyan');
  log(`   📊 Final Year: ${worldState.getYearDisplay()}`, 'cyan');

  // ============================================================
  // STEP 12: Verification
  // ============================================================
  header('VERIFICATION');

  const checks = {
    worldGenerated: worldState.getSpecies().length > 0,
    speciesExist: worldState.getSpecies().some(s => s.status !== 'extinct'),
    yearAdvanced: worldState.getState().simulationYear !== '0 PY',
    stateSaved: fs.existsSync(path.join(DATA_DIR, 'worldState.json')),
    stateLoaded: worldState.getState() !== null,
    hasSpecies: worldState.getSpecies().length > 0,
  };

  let allPassed = true;
  for (const [check, passed] of Object.entries(checks)) {
    const status = passed ? '✅ PASS' : '❌ FAIL';
    log(`   ${status} ${check.replace(/([A-Z])/g, ' $1').trim()}`, passed ? 'green' : 'red');
    if (!passed) allPassed = false;
  }

  // ============================================================
  // FINAL
  // ============================================================
  console.log('\n' + '='.repeat(60));
  if (allPassed) {
    log('🎉 v0.2 Core Simulation - COMPLETE!', 'green');
    log('   The simulation can run without AI.', 'green');
    log('   The world evolves naturally from state changes.', 'green');
  } else {
    log('⚠️ Some checks failed. Please review the output.', 'red');
  }
  console.log('='.repeat(60) + '\n');

  // ============================================================
  // What to do next
  // ============================================================
  log('\n📋 NEXT STEPS:', 'bold');
  log('   1. Run: npm run demo (this script)', 'cyan');
  log('   2. Run: npm test (all tests)', 'cyan');
  log('   3. Run: npm run dev (start the API server)', 'cyan');
  log('   4. Open: http://localhost:3000 (frontend)', 'cyan');
  log('   5. Ready for v0.3 - AI Layer!\n', 'cyan');
}

// Run the demo
demo().catch((error) => {
  console.error('❌ Demo failed:', error);
  process.exit(1);
});
