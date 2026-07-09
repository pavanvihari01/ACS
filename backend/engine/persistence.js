/**
 * Persistence Engine
 * Handles saving and loading simulation state
 */

import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../../data');

class Persistence {
  constructor() {
    this.ensureDataDir();
    this.saveCount = 0;
  }

  ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  getFilePath(filename) {
    return path.join(DATA_DIR, filename);
  }

  /**
   * Save world state
   */
  async saveWorldState(state) {
    this.ensureDataDir();
    const filePath = this.getFilePath('worldState.json');

    const plainState = this.toPlain(state);
    await fs.writeJson(filePath, plainState, { spaces: 2 });
    this.saveCount++;

    return {
      path: filePath,
      saveNumber: this.saveCount,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Load world state
   */
  async loadWorldState() {
    const filePath = this.getFilePath('worldState.json');
    if (await fs.pathExists(filePath)) {
      return await fs.readJson(filePath);
    }
    return null;
  }

  /**
   * Save narration history
   */
  async saveNarrationHistory(entries) {
    const filePath = this.getFilePath('narrationHistory.json');
    let history = [];
    if (await fs.pathExists(filePath)) {
      history = await fs.readJson(filePath);
    }
    history = history.concat(entries);
    await fs.writeJson(filePath, history, { spaces: 2 });
    return history;
  }

  /**
   * Load narration history
   */
  async loadNarrationHistory() {
    const filePath = this.getFilePath('narrationHistory.json');
    if (await fs.pathExists(filePath)) {
      return await fs.readJson(filePath);
    }
    return [];
  }

  /**
   * Save milestones
   */
  async saveMilestones(milestones) {
    const filePath = this.getFilePath('milestones.json');
    let existing = [];
    if (await fs.pathExists(filePath)) {
      existing = await fs.readJson(filePath);
    }
    const all = existing.concat(milestones);
    await fs.writeJson(filePath, all, { spaces: 2 });
    return all;
  }

  /**
   * Load milestones
   */
  async loadMilestones() {
    const filePath = this.getFilePath('milestones.json');
    if (await fs.pathExists(filePath)) {
      return await fs.readJson(filePath);
    }
    return [];
  }

  /**
   * Save observer log
   */
  async saveObserverLog(entries) {
    const filePath = this.getFilePath('observerLog.json');
    let log = [];
    if (await fs.pathExists(filePath)) {
      log = await fs.readJson(filePath);
    }
    log = log.concat(entries);
    await fs.writeJson(filePath, log, { spaces: 2 });
    return log;
  }

  /**
   * Load observer log
   */
  async loadObserverLog() {
    const filePath = this.getFilePath('observerLog.json');
    if (await fs.pathExists(filePath)) {
      return await fs.readJson(filePath);
    }
    return [];
  }

  /**
   * List saves
   */
  async listSaves() {
    const files = await fs.readdir(DATA_DIR);
    const saveFiles = files.filter(f => f.startsWith('save_') && f.endsWith('.json'));
    const saves = [];

    for (const file of saveFiles) {
      const filePath = this.getFilePath(file);
      const stat = await fs.stat(filePath);
      try {
        const data = await fs.readJson(filePath);
        saves.push({
          id: file.replace('save_', '').replace('.json', ''),
          name: data.saveName || 'Unnamed Save',
          year: data.simulationYear || '0 PY',
          speciesCount: data.species?.length || 0,
          createdAt: stat.ctime,
          modifiedAt: stat.mtime,
        });
      } catch (e) {
        // Skip corrupted files
      }
    }

    return saves.sort((a, b) => b.modifiedAt - a.modifiedAt);
  }

  /**
   * Save game
   */
  async saveGame(name) {
    const state = await this.loadWorldState();
    if (!state) {
      throw new Error('No world state to save');
    }

    const id = Date.now().toString();
    const saveData = {
      ...state,
      saveName: name,
      savedAt: new Date().toISOString(),
      saveVersion: '0.3.0',
    };

    const filePath = this.getFilePath(`save_${id}.json`);
    await fs.writeJson(filePath, saveData, { spaces: 2 });

    return {
      id,
      name,
      year: state.simulationYear,
      filePath,
    };
  }

  /**
   * Load game
   */
  async loadGame(id) {
    const filePath = this.getFilePath(`save_${id}.json`);
    if (!await fs.pathExists(filePath)) {
      throw new Error(`Save ${id} not found`);
    }

    const data = await fs.readJson(filePath);
    await this.saveWorldState(data);
    return data;
  }

  /**
   * Delete save
   */
  async deleteSave(id) {
    const filePath = this.getFilePath(`save_${id}.json`);
    if (await fs.pathExists(filePath)) {
      await fs.remove(filePath);
      return true;
    }
    return false;
  }

  /**
   * Clear all data
   */
  async clearAllData() {
    const files = await fs.readdir(DATA_DIR);
    for (const file of files) {
      if (file !== '.gitkeep') {
        await fs.remove(this.getFilePath(file));
      }
    }
    this.saveCount = 0;
    return true;
  }

  /**
   * Convert to plain object
   */
  toPlain(state) {
    return JSON.parse(JSON.stringify(state));
  }

  /**
   * Get stats
   */
  getStats() {
    return {
      saveCount: this.saveCount,
      dataDirectory: DATA_DIR,
      files: fs.readdirSync(DATA_DIR).filter(f => f !== '.gitkeep'),
    };
  }
}

export default new Persistence();
