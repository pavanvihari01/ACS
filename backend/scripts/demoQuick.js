#!/usr/bin/env node

/**
 * Quick Demo - Shows the simulation loop in action
 * Run with: npm run demo:quick
 */

import worldGenerator from '../world/worldGenerator.js';
import worldState from '../world/worldState.js';
import simulationTick from '../engine/simulationTick.js';

async function quickDemo() {
  console.log('🌍 Generating world...');
  const world = worldGenerator.generate('terrestrial');
  
  worldState.reset();
  worldState.setPlanet(world.planet);
  worldState.setSpecies(world.species);
  worldState.setThreats(world.threats);
  worldState.setEnvironment(world.environment);
  worldState.setYear(0);
  
  console.log(`   ${world.species.length} species created`);
  console.log(`   ${world.threats.length} threats detected`);
  console.log('\n🔄 Running 5 ticks...\n');
  
  const results = await simulationTick.runTicks(5, 100, 'real-time');
  
  const lastTick = results[results.length - 1];
  console.log(`✅ Completed ${results.length} ticks`);
  console.log(`📅 Year: ${lastTick.yearDisplay}`);
  console.log(`📊 Events: ${lastTick.events.length}`);
  console.log(`🏆 Milestones: ${worldState.getMilestones().length}`);
  
  const species = worldState.getSpecies();
  console.log('\n🔬 Species Status:');
  for (const s of species) {
    const tierName = s.getTierName ? s.getTierName() : `Tier ${s.tier}`;
    console.log(`   ${s.nickname}: ${tierName} (${s.population})`);
  }
  
  console.log('\n✅ Quick demo complete!');
}

quickDemo().catch(console.error);
