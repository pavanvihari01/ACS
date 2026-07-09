/**
 * Provider Manager
 * Orchestrates AI providers with fallback support
 */

import mockAI from './mockAI.js';
import openai from './openai.js';
import anthropic from './anthropic.js';
import gemini from './gemini.js';

class ProviderManager {
  constructor() {
    this.provider = null;
    this.providerName = 'mock';
    this.initialized = false;
    this.providers = {
      mock: mockAI,
      openai: openai,
      anthropic: anthropic,
      gemini: gemini,
    };
  }

  async initialize(provider = 'mock', config = {}) {
    const ProviderClass = this.providers[provider];

    if (!ProviderClass) {
      console.warn(`Provider "${provider}" not found, falling back to mock`);
      this.provider = new this.providers.mock();
      this.providerName = 'mock';
    } else {
      this.provider = new ProviderClass();
      this.providerName = provider;
    }

    await this.provider.initialize(config);
    this.initialized = true;

    return {
      success: true,
      provider: this.providerName,
    };
  }

  async generate(context) {
    if (!this.initialized) {
      await this.initialize('mock');
    }

    try {
      const response = await this.provider.generate(context);
      return response;
    } catch (error) {
      console.error(`Provider "${this.providerName}" failed:`, error.message);

      // Fallback to mock if provider fails
      if (this.providerName !== 'mock') {
        console.warn('Falling back to mock provider');
        const mockProvider = new this.providers.mock();
        return await mockProvider.generate(context);
      }

      throw error;
    }
  }

  async switchProvider(provider, config = {}) {
    return await this.initialize(provider, config);
  }

  getCurrentProvider() {
    return this.providerName;
  }

  isInitialized() {
    return this.initialized;
  }

  getAvailableProviders() {
    return Object.keys(this.providers);
  }

  async generateBatch(contexts) {
    const results = [];
    for (const context of contexts) {
      results.push(await this.generate(context));
    }
    return results;
  }

  async generateStream(context, onChunk) {
    if (!this.initialized) {
      await this.initialize('mock');
    }

    if (typeof this.provider.generateStream === 'function') {
      return await this.provider.generateStream(context, onChunk);
    }

    const response = await this.generate(context);
    if (onChunk) {
      onChunk(response);
    }
    return response;
  }
}

export default new ProviderManager();