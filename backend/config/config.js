/**
 * Main Configuration
 * Aggregates all configuration modules
 */

import dotenv from 'dotenv';
import { worldConfig } from './worldConfig.js';
import { simulationConfig } from './simulationConfig.js';
import { aiConfig } from './aiConfig.js';

dotenv.config();

export const config = {
  // Server
  port: parseInt(process.env.PORT) || 8000,
  nodeEnv: process.env.NODE_ENV || 'development',

  // Directories
  dataDir: process.env.DATA_DIR || './data',
  logsDir: process.env.LOGS_DIR || './logs',

  // Simulation
  simulation: simulationConfig,

  // World
  world: worldConfig,

  // AI
  ai: aiConfig,

  // Logging
  logLevel: process.env.LOG_LEVEL || 'info',

  // Performance
  autosaveInterval: parseInt(process.env.AUTOSAVE_INTERVAL) || 60000,
  maxContextTokens: parseInt(process.env.MAX_CONTEXT_TOKENS) || 8000,
  compressionThreshold: parseInt(process.env.COMPRESSION_THRESHOLD) || 6000,

  // Version
  version: '0.3.0',

  // Environment helpers
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
};

export default config;
