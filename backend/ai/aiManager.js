/**
 * AI Manager
 * 
 * Master coordinator for all AI interactions in the simulation.
 * 
 * Responsibilities:
 * - Initialize and manage AI providers (mock, OpenAI, Anthropic, Gemini)
 * - Orchestrate GM narration
 * - Orchestrate O2 responses
 * - Handle player questions
 * - Manage provider switching
 * - Provide graceful fallbacks
 * 
 * Philosophy:
 * - The AI is an observer, not a creator
 * - The simulation exists independently of the AI
 * - The AI narrates what the simulation produces
 * - No AI provider is required for the simulation to run
 */

import gm from './gm.js';
import o2 from './o2.js';
import promptBuilder from './promptBuilder.js';
import contextBuilder from './contextBuilder.js';
import providerManager from './providers/providerManager.js';

class AIManager {
  constructor() {
    this.provider = null;
    this.initialized = false;
    this.currentProvider = 'mock';
    this.providerConfig = {};
    this.lastResponse = null;
    this.requestCount = 0;
    this.errorCount = 0;
  }

  /**
   * Initialize the AI system with a provider
   * @param {string} provider - 'mock', 'openai', 'anthropic', 'gemini'
   * @param {Object} config - Provider configuration
   * @returns {Object} { success, provider, error? }
   */
  async initialize(provider = 'mock', config = {}) {
    this.currentProvider = provider;
    this.providerConfig = config;

    try {
      const result = await providerManager.initialize(provider, config);
      this.initialized = true;
      this.provider = providerManager;
      
      return {
        success: true,
        provider: provider,
        message: `AI initialized with ${provider} provider`,
      };
    } catch (error) {
      console.error('Failed to initialize AI provider:', error);
      
      // Fallback to mock
      try {
        await providerManager.initialize('mock', {});
        this.initialized = true;
        this.provider = providerManager;
        this.currentProvider = 'mock';
        
        return {
          success: false,
          provider: 'mock',
          error: error.message,
          message: 'Falling back to mock provider',
        };
      } catch (fallbackError) {
        this.initialized = false;
        return {
          success: false,
          provider: null,
          error: error.message,
          message: 'Failed to initialize any AI provider',
        };
      }
    }
  }

  /**
   * Get GM narration for the current state
   * @param {Object} state - The current world state
   * @param {string} mode - Time mode (real-time, fast-forward, paused)
   * @param {string} context - Additional context
   * @returns {string} GM narration
   */
  async narrate(state, mode = 'real-time', context = '') {
    this.requestCount++;

    if (!this.initialized) {
      await this.initialize('mock');
    }

    try {
      // Build prompt
      const prompt = promptBuilder.buildGM(state, mode, context);
      
      // Build full context
      const fullContext = contextBuilder.build(state, prompt, 'gm');
      
      // Generate response from provider
      const response = await providerManager.generate(fullContext);
      
      // Parse response
      const narration = this.parseGMResponse(response, state);
      
      this.lastResponse = {
        type: 'gm',
        timestamp: new Date().toISOString(),
        content: narration,
      };
      
      // Also generate through GM for history
      await gm.generate(prompt, state);
      
      return narration;
    } catch (error) {
      console.error('GM narration failed:', error);
      this.errorCount++;
      
      // Fallback to GM mock
      const fallback = gm.getFallbackNarration(state);
      return fallback;
    }
  }

  /**
   * Ask the GM a question
   * @param {Object} state - The current world state
   * @param {string} question - The question to ask
   * @returns {string} Answer
   */
  async ask(state, question) {
    this.requestCount++;

    if (!this.initialized) {
      await this.initialize('mock');
    }

    try {
      // Build prompt
      const promptData = promptBuilder.buildQuestion(state, question);
      const prompt = promptData.prompt;
      
      // Build full context
      const fullContext = contextBuilder.build(state, prompt, 'gm_answer');
      
      // Generate response from provider
      const response = await providerManager.generate(fullContext);
      
      // Parse response
      const answer = this.parseAnswer(response, state);
      
      this.lastResponse = {
        type: 'answer',
        timestamp: new Date().toISOString(),
        question: question,
        content: answer,
      };
      
      // Also answer through GM for history
      await gm.answer({ question }, state);
      
      return answer;
    } catch (error) {
      console.error('Question answering failed:', error);
      this.errorCount++;
      
      // Fallback to GM mock
      const fallback = gm.getFallbackAnswer(question, state);
      return fallback;
    }
  }

  /**
   * Get O2 response
   * @param {Object} state - The current world state
   * @param {string} context - Additional context
   * @returns {string} O2 response
   */
  async o2Respond(state, context = '') {
    this.requestCount++;

    if (!this.initialized) {
      await this.initialize('mock');
    }

    try {
      // Build prompt
      const prompt = promptBuilder.buildO2(state, context);
      
      // Build full context
      const fullContext = contextBuilder.build(state, prompt, 'o2');
      
      // Generate response from provider
      const response = await providerManager.generate(fullContext);
      
      // Parse response
      const o2Response = this.parseO2Response(response, state);
      
      this.lastResponse = {
        type: 'o2',
        timestamp: new Date().toISOString(),
        content: o2Response,
      };
      
      // Also generate through O2 for history
      await o2.generate(prompt, state);
      
      return o2Response;
    } catch (error) {
      console.error('O2 response failed:', error);
      this.errorCount++;
      
      // Fallback to O2 mock
      const fallback = o2.getFallbackResponse(state);
      return fallback;
    }
  }

  /**
   * Switch AI provider at runtime
   * @param {string} provider - 'mock', 'openai', 'anthropic', 'gemini'
   * @param {Object} config - Provider configuration
   * @returns {Object} { success, provider, message }
   */
  async switchProvider(provider, config = {}) {
    if (provider === this.currentProvider && this.initialized) {
      return {
        success: true,
        provider: provider,
        message: `Already using ${provider} provider`,
      };
    }

    try {
      await providerManager.initialize(provider, config);
      this.currentProvider = provider;
      this.providerConfig = config;
      this.initialized = true;
      
      return {
        success: true,
        provider: provider,
        message: `Switched to ${provider} provider`,
      };
    } catch (error) {
      console.error('Failed to switch provider:', error);
      return {
        success: false,
        provider: this.currentProvider,
        error: error.message,
        message: `Failed to switch to ${provider}. Staying with ${this.currentProvider}.`,
      };
    }
  }

  /**
   * Get AI system status
   * @returns {Object} Status information
   */
  getStatus() {
    const providerStatus = providerManager.isInitialized() 
      ? providerManager.getCurrentProvider() 
      : 'not initialized';

    return {
      initialized: this.initialized,
      provider: this.currentProvider,
      providerStatus: providerStatus,
      requestCount: this.requestCount,
      errorCount: this.errorCount,
      lastResponse: this.lastResponse,
      availableProviders: providerManager.getAvailableProviders(),
      gmHistory: gm.getHistory().length,
      o2History: o2.getHistory().length,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Parse GM response from provider
   */
  parseGMResponse(response, state) {
    if (typeof response === 'string') return response;
    if (response.text) return response.text;
    if (response.content) return response.content;
    if (response.narration) return response.narration;
    return JSON.stringify(response);
  }

  /**
   * Parse answer from provider
   */
  parseAnswer(response, state) {
    if (typeof response === 'string') return response;
    if (response.text) return response.text;
    if (response.content) return response.content;
    if (response.answer) return response.answer;
    return JSON.stringify(response);
  }

  /**
   * Parse O2 response from provider
   */
  parseO2Response(response, state) {
    let text = typeof response === 'string' ? response :
               response.text || response.content || JSON.stringify(response);
    
    // Ensure O2 prefix
    if (!text.startsWith('O2:') && !text.startsWith('O2')) {
      text = `O2: ${text}`;
    }
    
    return text;
  }

  /**
   * Reset AI state (for new games)
   */
  reset() {
    this.lastResponse = null;
    this.requestCount = 0;
    this.errorCount = 0;
    gm.clearHistory();
    o2.reset();
    contextBuilder.clearHistory();
    return { success: true, message: 'AI state reset' };
  }

  /**
   * Get a combined GM + O2 response
   * @param {Object} state - The current world state
   * @param {string} mode - Time mode
   * @param {string} context - Additional context
   * @returns {Object} { gm, o2, combined }
   */
  async getCombinedResponse(state, mode = 'real-time', context = '') {
    const [gmResponse, o2Response] = await Promise.all([
      this.narrate(state, mode, context),
      this.o2Respond(state, context),
    ]);

    return {
      gm: gmResponse,
      o2: o2Response,
      combined: `${gmResponse}\n\n${o2Response}`,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Get O2's favorites
   */
  getFavorites() {
    return o2.getFavorites();
  }

  /**
   * Get O2's predictions
   */
  getPredictions() {
    return o2.getPredictions();
  }

  /**
   * Get O2's opinion on a species
   */
  getOpinion(species) {
    return o2.getOpinion(species);
  }
}

export default new AIManager();