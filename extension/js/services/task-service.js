import { ERROR_CODES } from '../constants.js';
import { storageRepository } from '../repositories/storage-repository.js';
import { createTask, softDeleteTask, restoreTask, resolveStatus, normalizeProgress, isTaskDeleted } from '../models/task.js';
import { getNow, isOverdue } from '../utils/date-utils.js';

function createError(code, details = null) {
  const messages = {
    [ERROR_CODES.TASK_NOT_FOUND]: '没有找到该任务。',
    [ERROR_CODES.INVALID_TASK_TITLE]: '任务标题不能为空。',
    [ERROR_CODES.INVALID_PROGRESS]: '进度必须在 0% 到 100% 之间。'
  };
  
  const error = new Error(messages[code] || '未知错误');
  error.code = code;
  error.details = details;
  return error;
}

async function retryOperation(operation, maxAttempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 100 * attempt));
      }
    }
  }
  throw lastError;
}

class TaskService {
  constructor() {
    this.listeners = [];
  }
  
  onChange(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }
  
  notifyListeners() {
    this.listeners.forEach(listener => listener());
  }
  
  async createTask(input) {
    if (!input.title || input.title.trim().length === 0) {
      throw createError(ERROR_CODES.INVALID_TASK_TITLE);
    }
    
    const task = createTask(input);
    
    const result = await retryOperation(async () => {
      const tasks = await storageRepository.getTasks();
      const meta = await storageRepository.getMeta();
      const newTasks = [...tasks, task];
      const newRevision = await storageRepository.saveTasks(newTasks, meta.revision);
      return newRevision;
    });
    
    this.notifyListeners();
    return task;
  }
  
  async getTask(taskId) {
    const tasks = await storageRepository.getTasks();
    const task = tasks.find(t => t.id === taskId);
    
    if (!task) {
      throw createError(ERROR_CODES.TASK_NOT_FOUND);
    }
    
    return task;
  }
  
  async getTasks(filter = {}) {
    const tasks = await storageRepository.getTasks();
    let filteredTasks = tasks.filter(t => !isTaskDeleted(t));
    
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      filteredTasks = filteredTasks.filter(t => 
        t.title.toLowerCase().includes(searchLower) ||
        t.description.toLowerCase().includes(searchLower)
      );
    }
    
    if (filter.status) {
      filteredTasks = filteredTasks.filter(t => t.status === filter.status);
    }
    
    if (filter.priority) {
      filteredTasks = filteredTasks.filter(t => t.priority === filter.priority);
    }
    
    if (filter.tags && filter.tags.length > 0) {
      filteredTasks = filteredTasks.filter(t => 
        filter.tags.some(tag => t.tags.includes(tag))
      );
    }
    
    if (filter.overdue) {
      filteredTasks = filteredTasks.filter(t => 
        t.dueDate && isOverdue(t.dueDate) && t.status !== 'COMPLETED'
      );
    }
    
    if (filter.completed) {
      filteredTasks = filteredTasks.filter(t => t.status === 'COMPLETED');
    }
    
    return filteredTasks;
  }
  
  async updateTask(taskId, input) {
    const result = await retryOperation(async () => {
      const tasks = await storageRepository.getTasks();
      const taskIndex = tasks.findIndex(t => t.id === taskId);
      
      if (taskIndex === -1) {
        throw createError(ERROR_CODES.TASK_NOT_FOUND);
      }
      
      const existingTask = tasks[taskIndex];
      
      if (isTaskDeleted(existingTask)) {
        throw createError(ERROR_CODES.TASK_NOT_FOUND);
      }
      
      const updatedTask = {
        ...existingTask,
        ...input,
        id: existingTask.id,
        createdAt: existingTask.createdAt,
        updatedAt: getNow()
      };
      
      if (input.progress !== undefined) {
        updatedTask.progress = normalizeProgress(input.progress);
        updatedTask.status = resolveStatus(updatedTask.progress);
        
        if (updatedTask.status === 'COMPLETED' && existingTask.status !== 'COMPLETED') {
          updatedTask.completedAt = getNow();
        } else if (updatedTask.status !== 'COMPLETED') {
          updatedTask.completedAt = null;
        }
      }
      
      if (input.status === 'COMPLETED' && existingTask.status !== 'COMPLETED') {
        updatedTask.progress = 100;
        updatedTask.completedAt = getNow();
      } else if (input.status && input.status !== 'COMPLETED' && existingTask.status === 'COMPLETED') {
        updatedTask.completedAt = null;
      }
      
      const meta = await storageRepository.getMeta();
      const newTasks = [...tasks];
      newTasks[taskIndex] = updatedTask;
      
      await storageRepository.saveTasks(newTasks, meta.revision);
      return updatedTask;
    });
    
    this.notifyListeners();
    return result;
  }
  
  async deleteTask(taskId) {
    const result = await retryOperation(async () => {
      const tasks = await storageRepository.getTasks();
      const taskIndex = tasks.findIndex(t => t.id === taskId);
      
      if (taskIndex === -1) {
        throw createError(ERROR_CODES.TASK_NOT_FOUND);
      }
      
      const existingTask = tasks[taskIndex];
      
      if (isTaskDeleted(existingTask)) {
        throw createError(ERROR_CODES.TASK_NOT_FOUND);
      }
      
      const deletedTask = softDeleteTask(existingTask);
      const meta = await storageRepository.getMeta();
      const newTasks = [...tasks];
      newTasks[taskIndex] = deletedTask;
      
      await storageRepository.saveTasks(newTasks, meta.revision);
      return deletedTask;
    });
    
    this.notifyListeners();
    return result;
  }
  
  async restoreTask(taskId) {
    const result = await retryOperation(async () => {
      const tasks = await storageRepository.getTasks();
      const taskIndex = tasks.findIndex(t => t.id === taskId);
      
      if (taskIndex === -1) {
        throw createError(ERROR_CODES.TASK_NOT_FOUND);
      }
      
      const existingTask = tasks[taskIndex];
      
      if (!isTaskDeleted(existingTask)) {
        return existingTask;
      }
      
      const restoredTask = restoreTask(existingTask);
      const meta = await storageRepository.getMeta();
      const newTasks = [...tasks];
      newTasks[taskIndex] = restoredTask;
      
      await storageRepository.saveTasks(newTasks, meta.revision);
      return restoredTask;
    });
    
    this.notifyListeners();
    return result;
  }
  
  async permanentlyDeleteTask(taskId) {
    const result = await retryOperation(async () => {
      const tasks = await storageRepository.getTasks();
      const taskIndex = tasks.findIndex(t => t.id === taskId);
      
      if (taskIndex === -1) {
        throw createError(ERROR_CODES.TASK_NOT_FOUND);
      }
      
      const meta = await storageRepository.getMeta();
      const newTasks = tasks.filter(t => t.id !== taskId);
      
      await storageRepository.saveTasks(newTasks, meta.revision);
      return true;
    });
    
    this.notifyListeners();
    return result;
  }
  
  async updateProgress(taskId, progress) {
    const normalizedProgress = normalizeProgress(progress);
    return this.updateTask(taskId, { progress: normalizedProgress });
  }
  
  async getDeletedTasks() {
    const tasks = await storageRepository.getTasks();
    return tasks.filter(t => isTaskDeleted(t));
  }
  
  async clearAllDeletedTasks() {
    const result = await retryOperation(async () => {
      const tasks = await storageRepository.getTasks();
      const activeTasks = tasks.filter(t => !isTaskDeleted(t));
      const meta = await storageRepository.getMeta();
      
      await storageRepository.saveTasks(activeTasks, meta.revision);
      return true;
    });
    
    this.notifyListeners();
    return result;
  }
  
  async clearAllCompletedTasks() {
    const result = await retryOperation(async () => {
      const tasks = await storageRepository.getTasks();
      const activeTasks = tasks.filter(t => 
        !isTaskDeleted(t) && t.status !== 'COMPLETED'
      );
      const meta = await storageRepository.getMeta();
      
      await storageRepository.saveTasks(activeTasks, meta.revision);
      return true;
    });
    
    this.notifyListeners();
    return result;
  }
  
  async getStatistics() {
    const tasks = await storageRepository.getTasks();
    const activeTasks = tasks.filter(t => !isTaskDeleted(t));
    
    const total = activeTasks.length;
    const completed = activeTasks.filter(t => t.status === 'COMPLETED').length;
    const inProgress = activeTasks.filter(t => t.status === 'IN_PROGRESS').length;
    const notStarted = activeTasks.filter(t => t.status === 'NOT_STARTED').length;
    const overdue = activeTasks.filter(t => 
      t.dueDate && isOverdue(t.dueDate) && t.status !== 'COMPLETED'
    ).length;
    
    const priorityCounts = {
      HIGH: activeTasks.filter(t => t.priority === 'HIGH').length,
      MEDIUM: activeTasks.filter(t => t.priority === 'MEDIUM').length,
      LOW: activeTasks.filter(t => t.priority === 'LOW').length
    };
    
    const tagCounts = {};
    activeTasks.forEach(task => {
      task.tags.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });
    
    return {
      total,
      completed,
      inProgress,
      notStarted,
      overdue,
      priorityCounts,
      tagCounts
    };
  }
}

export const taskService = new TaskService();
export default taskService;