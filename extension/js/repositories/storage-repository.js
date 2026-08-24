import { STORAGE_KEYS, SCHEMA_VERSION, ERROR_CODES } from '../constants.js';
import { getNow } from '../utils/date-utils.js';

function createError(code, details = null) {
  const messages = {
    [ERROR_CODES.STORAGE_READ_FAILED]: '存储读取失败，请重试。',
    [ERROR_CODES.STORAGE_WRITE_FAILED]: '存储写入失败，请重试。',
    [ERROR_CODES.STORAGE_QUOTA_EXCEEDED]: '存储空间不足，请先导出备份并清理回收站。',
    [ERROR_CODES.STORAGE_REVISION_CONFLICT]: '数据版本冲突，请刷新后重试。'
  };
  
  const error = new Error(messages[code] || '未知错误');
  error.code = code;
  error.details = details;
  return error;
}

class StorageRepository {
  constructor() {
    this.initialized = false;
    this.meta = null;
    this.tasks = null;
    this.settings = null;
  }
  
  async initialize() {
    if (this.initialized) return;
    
    try {
      const data = await chrome.storage.local.get([
        STORAGE_KEYS.META,
        STORAGE_KEYS.TASKS,
        STORAGE_KEYS.SETTINGS
      ]);
      
      this.meta = data[STORAGE_KEYS.META] || this.createDefaultMeta();
      this.tasks = data[STORAGE_KEYS.TASKS] || [];
      this.settings = data[STORAGE_KEYS.SETTINGS] || this.createDefaultSettings();
      
      if (this.meta.schemaVersion < SCHEMA_VERSION) {
        await this.migrateData();
      }
      
      this.initialized = true;
    } catch (error) {
      throw createError(ERROR_CODES.STORAGE_READ_FAILED, error);
    }
  }
  
  createDefaultMeta() {
    const now = getNow();
    return {
      schemaVersion: SCHEMA_VERSION,
      revision: 1,
      createdAt: now,
      updatedAt: now
    };
  }
  
  createDefaultSettings() {
    return {
      theme: 'SYSTEM',
      defaultSort: 'UPDATED_AT_DESC',
      confirmBeforeDelete: true
    };
  }
  
  async migrateData() {
    const currentVersion = this.meta.schemaVersion;
    
    for (let version = currentVersion; version < SCHEMA_VERSION; version++) {
      await this.migrateToVersion(version + 1);
    }
    
    this.meta.schemaVersion = SCHEMA_VERSION;
    this.meta.updatedAt = getNow();
    
    await chrome.storage.local.set({
      [STORAGE_KEYS.META]: this.meta
    });
  }
  
  async migrateToVersion(targetVersion) {
    switch (targetVersion) {
      case 2:
        await this.migrateToV2();
        break;
      default:
        break;
    }
  }
  
  async migrateToV2() {
    // 预留：v1 到 v2 的迁移逻辑
  }
  
  async getMeta() {
    if (!this.initialized) {
      await this.initialize();
    }
    return { ...this.meta };
  }
  
  async getTasks() {
    if (!this.initialized) {
      await this.initialize();
    }
    return [...this.tasks];
  }
  
  async saveTasks(tasks, expectedRevision) {
    if (!this.initialized) {
      await this.initialize();
    }
    
    if (this.meta.revision !== expectedRevision) {
      throw createError(ERROR_CODES.STORAGE_REVISION_CONFLICT);
    }
    
    try {
      this.tasks = tasks;
      this.meta.revision += 1;
      this.meta.updatedAt = getNow();
      
      await chrome.storage.local.set({
        [STORAGE_KEYS.TASKS]: this.tasks,
        [STORAGE_KEYS.META]: this.meta
      });
      
      return this.meta.revision;
    } catch (error) {
      if (error.message.includes('quota')) {
        throw createError(ERROR_CODES.STORAGE_QUOTA_EXCEEDED, error);
      }
      throw createError(ERROR_CODES.STORAGE_WRITE_FAILED, error);
    }
  }
  
  async getSettings() {
    if (!this.initialized) {
      await this.initialize();
    }
    return { ...this.settings };
  }
  
  async saveSettings(settings) {
    if (!this.initialized) {
      await this.initialize();
    }
    
    try {
      this.settings = settings;
      await chrome.storage.local.set({
        [STORAGE_KEYS.SETTINGS]: this.settings
      });
    } catch (error) {
      throw createError(ERROR_CODES.STORAGE_WRITE_FAILED, error);
    }
  }
  
  async getDraft() {
    try {
      const data = await chrome.storage.local.get(STORAGE_KEYS.DRAFT);
      return data[STORAGE_KEYS.DRAFT] || null;
    } catch (error) {
      return null;
    }
  }
  
  async saveDraft(draft) {
    try {
      await chrome.storage.local.set({
        [STORAGE_KEYS.DRAFT]: draft
      });
    } catch (error) {
      // 草稿保存失败不影响主要功能
    }
  }
  
  async removeDraft() {
    try {
      await chrome.storage.local.remove(STORAGE_KEYS.DRAFT);
    } catch (error) {
      // 草稿删除失败不影响主要功能
    }
  }
  
  async getBytesInUse() {
    try {
      const bytesInUse = await chrome.storage.local.getBytesInUse(null);
      return bytesInUse;
    } catch (error) {
      return 0;
    }
  }
  
  async getStorageLimit() {
    // Chrome 默认 10MB
    return 10 * 1024 * 1024;
  }
  
  async getStorageUsagePercent() {
    const usedBytes = await this.getBytesInUse();
    const limit = await this.getStorageLimit();
    return usedBytes / limit;
  }
  
  async clearAll() {
    try {
      await chrome.storage.local.clear();
      this.meta = this.createDefaultMeta();
      this.tasks = [];
      this.settings = this.createDefaultSettings();
      this.initialized = false;
    } catch (error) {
      throw createError(ERROR_CODES.STORAGE_WRITE_FAILED, error);
    }
  }
  
  async saveRollbackData() {
    try {
      const data = {
        meta: this.meta,
        tasks: this.tasks,
        settings: this.settings,
        savedAt: getNow()
      };
      
      await chrome.storage.local.set({
        [STORAGE_KEYS.IMPORT_ROLLBACK]: data
      });
    } catch (error) {
      // 回滚数据保存失败不影响主要功能
    }
  }
  
  async getRollbackData() {
    try {
      const data = await chrome.storage.local.get(STORAGE_KEYS.IMPORT_ROLLBACK);
      return data[STORAGE_KEYS.IMPORT_ROLLBACK] || null;
    } catch (error) {
      return null;
    }
  }
  
  async removeRollbackData() {
    try {
      await chrome.storage.local.remove(STORAGE_KEYS.IMPORT_ROLLBACK);
    } catch (error) {
      // 回滚数据删除失败不影响主要功能
    }
  }
  
  async getImportStatus() {
    try {
      const data = await chrome.storage.local.get(STORAGE_KEYS.IMPORT_STATUS);
      return data[STORAGE_KEYS.IMPORT_STATUS] || 'IDLE';
    } catch (error) {
      return 'IDLE';
    }
  }
  
  async setImportStatus(status) {
    try {
      await chrome.storage.local.set({
        [STORAGE_KEYS.IMPORT_STATUS]: status
      });
    } catch (error) {
      // 导入状态保存失败不影响主要功能
    }
  }
}

export const storageRepository = new StorageRepository();
export default storageRepository;