import simulationEngine from '../../engine/simulationEngine.js';
import simulationTick from '../../engine/simulationTick.js';

const simulationController = {
  initialize: async (req, res) => {
    try {
      const { planetType } = req.body;
      const result = await simulationEngine.initialize(planetType);
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  advance: async (req, res) => {
    try {
      const { mode, amount, condition } = req.body;
      const result = await simulationEngine.advance(mode, amount, condition);
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  pause: async (req, res) => {
    try {
      const result = simulationEngine.pause();
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  resume: async (req, res) => {
    try {
      const result = simulationEngine.resume();
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  status: async (req, res) => {
    try {
      const status = simulationEngine.getStatus();
      const tickStats = simulationTick.getStats();
      res.json({
        success: true,
        data: {
          ...status,
          ticks: tickStats,
        },
      });
    } catch (error) {
      //res.status(500).json({ success: false, error: error.message });
      console.error("===== SIMULATION ERROR =====");
  console.error(error);
  console.error(error.stack);

  res.status(500).json({
    success: false,
    error: error.message,
  });
    }
  },
};

export default simulationController;
