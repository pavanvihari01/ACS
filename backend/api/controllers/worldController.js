import worldState from '../../world/worldState.js';

const worldController = {
  getState: async (req, res) => {
    try {
      const state = worldState.getState();
      res.json({ success: true, data: state });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  getSpecies: async (req, res) => {
    try {
      const species = worldState.getSpecies();
      res.json({ success: true, data: species });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  getThreats: async (req, res) => {
    try {
      const threats = worldState.getThreats();
      res.json({ success: true, data: threats });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  getMilestones: async (req, res) => {
    try {
      const milestones = worldState.getMilestones();
      res.json({ success: true, data: milestones });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  getEnvironment: async (req, res) => {
    try {
      const environment = worldState.getEnvironment();
      res.json({ success: true, data: environment });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  setFocus: async (req, res) => {
    try {
      const { species } = req.body;
      const result = worldState.setFocusSpecies(species);
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },
};

export default worldController;
