/**
 * AI Configuration
 * Settings for AI providers and prompts
 */

export const aiConfig = {
  // Default provider
  provider: process.env.AI_PROVIDER || 'mock',

  // OpenAI
  openai: {
    apiKey: process.env.OPENAI_API_KEY || null,
    model: process.env.OPENAI_MODEL || 'gpt-4',
    maxTokens: 2000,
    temperature: 0.7,
    timeout: 30000,
  },

  // Anthropic
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY || null,
    model: process.env.ANTHROPIC_MODEL || 'claude-3-opus-20240229',
    maxTokens: 2000,
    temperature: 0.7,
    timeout: 30000,
  },

  // Google Gemini
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || null,
    model: process.env.GEMINI_MODEL || 'gemini-1.5-pro',
    maxTokens: 2000,
    temperature: 0.7,
    timeout: 30000,
  },

  // Mock (development)
  mock: {
    enabled: true,
    delay: 500,
    simulateErrors: false,
    errorRate: 0.0,
  },

  // Prompt settings
  prompts: {
    maxContextTokens: 8000,
    maxHistoryMessages: 50,
    compressionThreshold: 6000,
    includeState: true,
    includeMilestones: true,
    includeThreats: true,
    includeEnvironment: true,
  },

  // GM settings
  gm: {
    style: 'factual',
    maxNarrationLength: 500,
    includeYearStamps: true,
    flagContradictions: true,
  },

  // O2 settings
  o2: {
    personality: ['curious', 'emotional', 'humorous', 'warm'],
    maxResponseLength: 200,
    canBeWrong: true,
    rememberFavorites: true,
  },

  // Context management
  context: {
    maxHistoryLength: 50,
    compressAfter: 30,
    includeSystemPrompt: true,
    includeStateSummary: true,
  },
};
