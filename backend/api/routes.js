/**
 * API Routes
 * All REST endpoints for the simulation
 */

import express from 'express';
import simulationController from './controllers/simulationController.js';
import worldController from './controllers/worldController.js';
import saveController from './controllers/saveController.js';
import aiController from './controllers/aiController.js';

const router = express.Router();

// ============================================================
// Simulation Routes
// ============================================================
router.post('/simulation/init', simulationController.initialize);
router.post('/simulation/advance', simulationController.advance);
router.post('/simulation/pause', simulationController.pause);
router.post('/simulation/resume', simulationController.resume);
router.get('/simulation/status', simulationController.status);

// ============================================================
// World Routes
// ============================================================
router.get('/world/state', worldController.getState);
router.get('/world/species', worldController.getSpecies);
router.get('/world/threats', worldController.getThreats);
router.get('/world/milestones', worldController.getMilestones);
router.get('/world/environment', worldController.getEnvironment);
router.post('/world/focus', worldController.setFocus);

// ============================================================
// Save Routes
// ============================================================
router.get('/saves', saveController.list);
router.post('/saves/save', saveController.save);
router.post('/saves/load/:id', saveController.load);
router.delete('/saves/delete/:id', saveController.delete);

// ============================================================
// AI Routes
// ============================================================
router.post('/ai/narrate', aiController.narrate);
router.post('/ai/ask', aiController.ask);
router.post('/ai/o2', aiController.o2Respond);
router.get('/ai/status', aiController.status);

export default router;
