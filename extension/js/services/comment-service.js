import { ERROR_CODES } from '../constants.js';
import { storageRepository } from '../repositories/storage-repository.js';
import { createComment, softDeleteComment, updateComment, getActiveComments, sortCommentsByCreatedAt } from '../models/comment.js';
import { isTaskDeleted } from '../models/task.js';

function createError(code, details = null) {
  const messages = {
    [ERROR_CODES.TASK_NOT_FOUND]: '没有找到该任务。',
    [ERROR_CODES.COMMENT_NOT_FOUND]: '没有找到该评论。'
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

class CommentService {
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
  
  async addComment(taskId, content) {
    if (!content || content.trim().length === 0) {
      throw createError(ERROR_CODES.COMMENT_EMPTY);
    }
    
    const result = await retryOperation(async () => {
      const tasks = await storageRepository.getTasks();
      const taskIndex = tasks.findIndex(t => t.id === taskId);
      
      if (taskIndex === -1) {
        throw createError(ERROR_CODES.TASK_NOT_FOUND);
      }
      
      const task = tasks[taskIndex];
      
      if (isTaskDeleted(task)) {
        throw createError(ERROR_CODES.TASK_NOT_FOUND);
      }
      
      const comment = createComment({ taskId, content });
      const updatedComments = [...task.comments, comment];
      
      const updatedTask = {
        ...task,
        comments: updatedComments,
        updatedAt: new Date().toISOString()
      };
      
      const meta = await storageRepository.getMeta();
      const newTasks = [...tasks];
      newTasks[taskIndex] = updatedTask;
      
      await storageRepository.saveTasks(newTasks, meta.revision);
      return comment;
    });
    
    this.notifyListeners();
    return result;
  }
  
  async updateComment(taskId, commentId, content) {
    if (!content || content.trim().length === 0) {
      throw createError(ERROR_CODES.COMMENT_EMPTY);
    }
    
    const result = await retryOperation(async () => {
      const tasks = await storageRepository.getTasks();
      const taskIndex = tasks.findIndex(t => t.id === taskId);
      
      if (taskIndex === -1) {
        throw createError(ERROR_CODES.TASK_NOT_FOUND);
      }
      
      const task = tasks[taskIndex];
      
      if (isTaskDeleted(task)) {
        throw createError(ERROR_CODES.TASK_NOT_FOUND);
      }
      
      const commentIndex = task.comments.findIndex(c => c.id === commentId);
      
      if (commentIndex === -1) {
        throw createError(ERROR_CODES.COMMENT_NOT_FOUND);
      }
      
      const existingComment = task.comments[commentIndex];
      const updatedComment = updateComment(existingComment, content);
      
      const updatedComments = [...task.comments];
      updatedComments[commentIndex] = updatedComment;
      
      const updatedTask = {
        ...task,
        comments: updatedComments,
        updatedAt: new Date().toISOString()
      };
      
      const meta = await storageRepository.getMeta();
      const newTasks = [...tasks];
      newTasks[taskIndex] = updatedTask;
      
      await storageRepository.saveTasks(newTasks, meta.revision);
      return updatedComment;
    });
    
    this.notifyListeners();
    return result;
  }
  
  async deleteComment(taskId, commentId) {
    const result = await retryOperation(async () => {
      const tasks = await storageRepository.getTasks();
      const taskIndex = tasks.findIndex(t => t.id === taskId);
      
      if (taskIndex === -1) {
        throw createError(ERROR_CODES.TASK_NOT_FOUND);
      }
      
      const task = tasks[taskIndex];
      
      if (isTaskDeleted(task)) {
        throw createError(ERROR_CODES.TASK_NOT_FOUND);
      }
      
      const commentIndex = task.comments.findIndex(c => c.id === commentId);
      
      if (commentIndex === -1) {
        throw createError(ERROR_CODES.COMMENT_NOT_FOUND);
      }
      
      const existingComment = task.comments[commentIndex];
      const deletedComment = softDeleteComment(existingComment);
      
      const updatedComments = [...task.comments];
      updatedComments[commentIndex] = deletedComment;
      
      const updatedTask = {
        ...task,
        comments: updatedComments,
        updatedAt: new Date().toISOString()
      };
      
      const meta = await storageRepository.getMeta();
      const newTasks = [...tasks];
      newTasks[taskIndex] = updatedTask;
      
      await storageRepository.saveTasks(newTasks, meta.revision);
      return true;
    });
    
    this.notifyListeners();
    return result;
  }
  
  async getComments(taskId) {
    const tasks = await storageRepository.getTasks();
    const task = tasks.find(t => t.id === taskId);
    
    if (!task) {
      throw createError(ERROR_CODES.TASK_NOT_FOUND);
    }
    
    const activeComments = getActiveComments(task.comments);
    return sortCommentsByCreatedAt(activeComments, true);
  }
  
  async getCommentCount(taskId) {
    const comments = await this.getComments(taskId);
    return comments.length;
  }
  
  async getAllComments() {
    const tasks = await storageRepository.getTasks();
    const allComments = [];
    
    tasks.forEach(task => {
      if (!isTaskDeleted(task)) {
        const activeComments = getActiveComments(task.comments);
        allComments.push(...activeComments);
      }
    });
    
    return sortCommentsByCreatedAt(allComments, true);
  }
}

export const commentService = new CommentService();
export default commentService;