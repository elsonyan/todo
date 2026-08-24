import { IMPORT_STATUS, SCHEMA_VERSION, ERROR_CODES } from '../constants.js';
import { storageRepository } from '../repositories/storage-repository.js';
import { sanitizeTask } from '../models/task.js';
import { getNow } from '../utils/date-utils.js';

function createError(code, details = null) {
  const messages = {
    [ERROR_CODES.INVALID_IMPORT_FILE]: '备份文件格式无效，未导入任何数据。',
    [ERROR_CODES.UNSUPPORTED_SCHEMA_VERSION]: '当前备份版本不受支持。',
    [ERROR_CODES.IMPORT_INTERRUPTED]: '数据导入未正常完成。'
  };
  
  const error = new Error(messages[code] || '未知错误');
  error.code = code;
  error.details = details;
  return error;
}

class BackupService {
  async exportToJson() {
    const meta = await storageRepository.getMeta();
    const tasks = await storageRepository.getTasks();
    const settings = await storageRepository.getSettings();
    
    const exportData = {
      schemaVersion: SCHEMA_VERSION,
      exportedAt: getNow(),
      meta,
      tasks,
      settings
    };
    
    return JSON.stringify(exportData, null, 2);
  }
  
  async downloadJson(filename = null) {
    const json = await this.exportToJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const defaultFilename = `taskflow-backup-${getNow().split('T')[0].replace(/-/g, '')}.json`;
    const finalFilename = filename || defaultFilename;
    
    const link = document.createElement('a');
    link.href = url;
    link.download = finalFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
    
    return finalFilename;
  }
  
  async validateImportFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (event) => {
        try {
          const json = event.target.result;
          const data = JSON.parse(json);
          
          const validation = this.validateImportData(data);
          
          if (validation.valid) {
            resolve(data);
          } else {
            reject(createError(ERROR_CODES.INVALID_IMPORT_FILE, validation.errors));
          }
        } catch (error) {
          reject(createError(ERROR_CODES.INVALID_IMPORT_FILE, 'JSON 解析失败'));
        }
      };
      
      reader.onerror = () => {
        reject(createError(ERROR_CODES.INVALID_IMPORT_FILE, '文件读取失败'));
      };
      
      reader.readAsText(file);
    });
  }
  
  validateImportData(data) {
    const errors = [];
    
    if (!data || typeof data !== 'object') {
      errors.push('数据格式无效');
      return { valid: false, errors };
    }
    
    if (!data.schemaVersion || typeof data.schemaVersion !== 'number') {
      errors.push('缺少 schemaVersion 字段');
    }
    
    if (data.schemaVersion !== SCHEMA_VERSION) {
      errors.push(`不支持的版本: ${data.schemaVersion}`);
    }
    
    if (!Array.isArray(data.tasks)) {
      errors.push('缺少 tasks 数组');
    }
    
    if (data.settings && typeof data.settings !== 'object') {
      errors.push('settings 格式无效');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }
  
  async importFromJson(data, mode = 'merge') {
    await storageRepository.setImportStatus(IMPORT_STATUS.VALIDATING);
    
    try {
      const currentTasks = await storageRepository.getTasks();
      const currentSettings = await storageRepository.getSettings();
      
      await storageRepository.saveRollbackData();
      await storageRepository.setImportStatus(IMPORT_STATUS.IN_PROGRESS);
      
      const importTasks = data.tasks || [];
      const importSettings = data.settings || currentSettings;
      
      let result;
      
      if (mode === 'overwrite') {
        result = await this.overwriteImport(importTasks, importSettings);
      } else {
        result = await this.mergeImport(currentTasks, importTasks, importSettings);
      }
      
      await storageRepository.setImportStatus(IMPORT_STATUS.VERIFYING);
      
      const verifyTasks = await storageRepository.getTasks();
      if (verifyTasks.length === 0 && importTasks.length > 0) {
        throw createError(ERROR_CODES.IMPORT_INTERRUPTED);
      }
      
      await storageRepository.removeRollbackData();
      await storageRepository.setImportStatus(IMPORT_STATUS.COMPLETED);
      
      return result;
    } catch (error) {
      await storageRepository.setImportStatus(IMPORT_STATUS.FAILED);
      throw error;
    }
  }
  
  async overwriteImport(importTasks, importSettings) {
    const sanitizedTasks = importTasks
      .map(task => sanitizeTask(task))
      .filter(task => task !== null);
    
    const meta = await storageRepository.getMeta();
    await storageRepository.saveTasks(sanitizedTasks, meta.revision);
    await storageRepository.saveSettings(importSettings);
    
    return {
      newTasks: sanitizedTasks.length,
      updatedTasks: 0,
      skippedTasks: 0,
      conflictTasks: 0,
      newComments: sanitizedTasks.reduce((sum, task) => sum + task.comments.length, 0),
      updatedComments: 0,
      invalidRecords: importTasks.length - sanitizedTasks.length
    };
  }
  
  async mergeImport(currentTasks, importTasks, importSettings) {
    const result = {
      newTasks: 0,
      updatedTasks: 0,
      skippedTasks: 0,
      conflictTasks: 0,
      newComments: 0,
      updatedComments: 0,
      invalidRecords: 0
    };
    
    const mergedTasks = [...currentTasks];
    
    for (const rawImportTask of importTasks) {
      const importTask = sanitizeTask(rawImportTask);
      
      if (!importTask) {
        result.invalidRecords++;
        continue;
      }
      
      const existingIndex = mergedTasks.findIndex(t => t.id === importTask.id);
      
      if (existingIndex === -1) {
        mergedTasks.push(importTask);
        result.newTasks++;
        result.newComments += importTask.comments.length;
      } else {
        const existingTask = mergedTasks[existingIndex];
        const importDate = new Date(importTask.updatedAt);
        const existingDate = new Date(existingTask.updatedAt);
        
        if (importDate.getTime() === existingDate.getTime()) {
          if (JSON.stringify(importTask) === JSON.stringify(existingTask)) {
            result.skippedTasks++;
          } else {
            const conflictTask = {
              ...importTask,
              id: `${importTask.id}-import-conflict-${Date.now()}`,
              title: `${importTask.title} (导入冲突副本)`
            };
            mergedTasks.push(conflictTask);
            result.conflictTasks++;
            result.newComments += conflictTask.comments.length;
          }
        } else if (importDate > existingDate) {
          mergedTasks[existingIndex] = importTask;
          result.updatedTasks++;
          
          const existingCommentIds = new Set(existingTask.comments.map(c => c.id));
          const newComments = importTask.comments.filter(c => !existingCommentIds.has(c.id));
          result.updatedComments += importTask.comments.length - newComments.length;
          result.newComments += newComments.length;
        } else {
          result.skippedTasks++;
          
          const existingCommentIds = new Set(existingTask.comments.map(c => c.id));
          const newComments = importTask.comments.filter(c => !existingCommentIds.has(c.id));
          result.newComments += newComments.length;
          
          if (newComments.length > 0) {
            const updatedTask = {
              ...existingTask,
              comments: [...existingTask.comments, ...newComments],
              updatedAt: getNow()
            };
            mergedTasks[existingIndex] = updatedTask;
            result.updatedComments += newComments.length;
          }
        }
      }
    }
    
    const meta = await storageRepository.getMeta();
    await storageRepository.saveTasks(mergedTasks, meta.revision);
    await storageRepository.saveSettings(importSettings);
    
    return result;
  }
  
  async checkImportInterrupted() {
    const status = await storageRepository.getImportStatus();
    return status === IMPORT_STATUS.IN_PROGRESS || status === IMPORT_STATUS.VALIDATING;
  }
  
  async recoverFromInterruptedImport() {
    const rollbackData = await storageRepository.getRollbackData();
    
    if (rollbackData) {
      const meta = await storageRepository.getMeta();
      await storageRepository.saveTasks(rollbackData.tasks, meta.revision);
      await storageRepository.saveSettings(rollbackData.settings);
      await storageRepository.removeRollbackData();
    }
    
    await storageRepository.setImportStatus(IMPORT_STATUS.IDLE);
  }
  
  async discardRollbackData() {
    await storageRepository.removeRollbackData();
    await storageRepository.setImportStatus(IMPORT_STATUS.IDLE);
  }
  
  generateDefaultFilename() {
    const now = getNow();
    const date = now.split('T')[0].replace(/-/g, '');
    return `taskflow-backup-${date}.json`;
  }
}

export const backupService = new BackupService();
export default backupService;