import persistence from '../../engine/persistence.js';

const saveController = {
  list: async (req, res) => {
    try {
      const saves = await persistence.listSaves();
      res.json({ success: true, data: saves });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  save: async (req, res) => {
    try {
      const { name } = req.body;
      const result = await persistence.saveGame(name || 'Auto-Save');
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  load: async (req, res) => {
    try {
      const { id } = req.params;
      const result = await persistence.loadGame(id);
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  delete: async (req, res) => {
    try {
      const { id } = req.params;
      await persistence.deleteSave(id);
      res.json({ success: true, message: 'Save deleted' });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },
};

export default saveController;
