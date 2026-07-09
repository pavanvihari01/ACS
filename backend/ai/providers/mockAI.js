/**
 * Mock AI Provider
 * For development and testing - no API calls required
 */

class MockAI {
  constructor() {
    this.name = 'mock';
    this.initialized = false;
  }

  async initialize(config = {}) {
    this.initialized = true;
    return { success: true };
  }

  async generate(context) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 300));

    // Extract prompt
    const prompt = typeof context === 'string' ? context :
                   context.prompt || context.fullPrompt || JSON.stringify(context);

    // Simple response generation based on prompt content
    let response = '';

    if (prompt.includes('Game Master') || prompt.includes('GM')) {
      response = this.generateGMResponse(prompt);
    } else if (prompt.includes('Observer 2') || prompt.includes('O2')) {
      response = this.generateO2Response(prompt);
    } else if (prompt.includes('question') || prompt.includes('Question')) {
      response = this.generateAnswerResponse(prompt);
    } else {
      response = this.generateDefaultResponse(prompt);
    }

    return {
      text: response,
      usage: {
        promptTokens: Math.floor(prompt.length / 4),
        completionTokens: Math.floor(response.length / 4),
        totalTokens: Math.floor((prompt.length + response.length) / 4),
      },
    };
  }

  generateGMResponse(prompt) {
    const responses = [
      `[${this.extractYear(prompt)}] The world continues its slow evolution. Species adapt to changing conditions.`,
      `[${this.extractYear(prompt)}] A significant development occurs among the species. New behaviors emerge.`,
      `[${this.extractYear(prompt)}] The ecosystem shows signs of strain. Some species face increasing pressure.`,
      `[${this.extractYear(prompt)}] Climate patterns shift, affecting the distribution of life across the planet.`,
      `[${this.extractYear(prompt)}] The simulation progresses. The world state updates with new developments.`,
      `[${this.extractYear(prompt)}] Several species demonstrate remarkable adaptability in the face of change.`,
      `[${this.extractYear(prompt)}] The planet's environment continues to evolve, creating new niches.`,
      `[${this.extractYear(prompt)}] A milestone is reached in the development of the species.`,
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  }

  generateO2Response(prompt) {
    const responses = [
      `O2: I've been watching these creatures for a while now. They're absolutely fascinating!`,
      `O2: I wonder what they're thinking... if they're thinking at all.`,
      `O2: This is the most interesting thing I've seen all day!`,
      `O2: I'm really starting to root for the little ones. They've got spirit.`,
      `O2: Look at them go! Nature is incredible, isn't it?`,
      `O2: I have a theory about what comes next... but I could be wrong.`,
      `O2: The way they interact is so complex. I could watch this forever.`,
      `O2: I hope they survive whatever's coming. They've come so far.`,
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  }

  generateAnswerResponse(prompt) {
    if (prompt.includes('species') || prompt.includes('how many')) {
      return 'There are 5 active species on this planet. The most prominent is the Curious Gang.';
    }
    if (prompt.includes('year') || prompt.includes('time')) {
      return `Current year: ${this.extractYear(prompt) || '3.7 Billion PY'}.`;
    }
    if (prompt.includes('threat') || prompt.includes('danger')) {
      return 'There is a comet fragment field with a 12% probability of impact. Currently being monitored.';
    }
    return 'Interesting question. Based on the simulation state, I can tell you that the ecosystem is in a state of flux.';
  }

  generateDefaultResponse(prompt) {
    const responses = [
      'The simulation continues. New patterns emerge.',
      'A significant development is underway in the ecosystem.',
      'The world shows signs of change and adaptation.',
      'Life persists in the face of changing conditions.',
      'The simulation progresses steadily.',
      'Interesting developments are occurring across the planet.',
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  extractYear(prompt) {
    const match = prompt.match(/Year:?\s*([\d.]+)\s*(Billion|Million|Thousand)?\s*PY/i);
    if (match) {
      return `${match[1]} ${match[2] || ''} PY`.trim();
    }
    return '3.7 Billion PY';
  }

  async generateStream(context, onChunk) {
    const response = await this.generate(context);
    const text = response.text || response;

    const chunks = text.split(' ');
    for (let i = 0; i < chunks.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 50));
      if (onChunk) {
        onChunk(chunks[i] + (i < chunks.length - 1 ? ' ' : ''));
      }
    }

    return text;
  }
}

export default MockAI;