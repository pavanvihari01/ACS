#!/usr/bin/env node

/**
 * Alien Civilization Simulator - Backend Server
 * Entry point for the application
 */

import dotenv from 'dotenv';
import app from './app.js';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 8000;

// Start server
app.listen(PORT, () => {
  console.log('\n🚀 Alien Civilization Simulator Backend');
  console.log('============================================');
  console.log(`📍 Server running on: http://localhost:${PORT}`);
  console.log(`📡 API available at: http://localhost:${PORT}/api/v1`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🤖 AI Provider: ${process.env.AI_PROVIDER || 'mock'}`);
  console.log('============================================\n');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Received SIGTERM, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 Received SIGINT, shutting down gracefully...');
  process.exit(0);
});
