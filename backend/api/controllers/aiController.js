import aiManager from '../../ai/aiManager.js';
import worldState from '../../world/worldState.js';

const aiController = {
  narrate: async (req, res) => {
    try {
      const { mode, context } = req.body;
      const state = worldState.getState();
      const narration = await aiManager.narrate(state, mode || 'real-time', context);
      res.json({ success: true, data: narration });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  ask: async (req, res) => {
    try {
      const { question } = req.body;
      const state = worldState.getState();
      const answer = await aiManager.ask(state, question);
      res.json({ success: true, data: answer });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  o2Respond: async (req, res) => {
    try {
      const { context } = req.body;
      const state = worldState.getState();
      const response = await aiManager.o2Respond(state, context);
      res.json({ success: true, data: response });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  status: async (req, res) => {
    try {
      const status = aiManager.getStatus();
      res.json({ success: true, data: status });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },
};

export default aiController;
