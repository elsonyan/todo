import { taskService } from './task-service.js';
import { storageRepository } from '../repositories/storage-repository.js';
import { STORAGE_LIMITS } from '../constants.js';

class StatisticsService {
  async getTaskStatistics() {
    return await taskService.getStatistics();
  }
  
  async getStorageStatistics() {
    const usedBytes = await storageRepository.getBytesInUse();
    const limit = await storageRepository.getStorageLimit();
    const usagePercent = usedBytes / limit;
    
    let status = 'normal';
    if (usagePercent >= STORAGE_LIMITS.BLOCK_THRESHOLD) {
      status = 'block';
    } else if (usagePercent >= STORAGE_LIMITS.DANGER_THRESHOLD) {
      status = 'danger';
    } else if (usagePercent >= STORAGE_LIMITS.WARNING_THRESHOLD) {
      status = 'warning';
    }
    
    return {
      usedBytes,
      limit,
      usagePercent,
      status,
      usedFormatted: this.formatBytes(usedBytes),
      limitFormatted: this.formatBytes(limit),
      percentFormatted: Math.round(usagePercent * 100) + '%'
    };
  }
  
  formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
  
  async getDetailedStatistics() {
    const taskStats = await this.getTaskStatistics();
    const storageStats = await this.getStorageStatistics();
    
    return {
      tasks: taskStats,
      storage: storageStats,
      generatedAt: new Date().toISOString()
    };
  }
  
  shouldBlockImport(storageStats) {
    return storageStats.status === 'block';
  }
  
  shouldWarnImport(storageStats) {
    return storageStats.status === 'danger' || storageStats.status === 'warning';
  }
  
  getStorageWarningMessage(storageStats) {
    switch (storageStats.status) {
      case 'warning':
        return `存储空间已使用 ${storageStats.percentFormatted}，建议导出备份并清理回收站。`;
      case 'danger':
        return `存储空间已使用 ${storageStats.percentFormatted}，强烈建议导出备份并清理回收站。`;
      case 'block':
        return `存储空间已使用 ${storageStats.percentFormatted}，无法导入大量数据，请先处理存储空间。`;
      default:
        return null;
    }
  }
}

export const statisticsService = new StatisticsService();
export default statisticsService;