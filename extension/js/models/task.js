import { TASK_STATUS, TASK_PRIORITY } from '../constants.js';
import { generateId, normalizeId } from '../utils/id-utils.js';
import { getNow } from '../utils/date-utils.js';

export function createTask(input = {}) {
  const now = getNow();
  
  return {
    id: input.id || generateId(),
    title: normalizeTitle(input.title),
    description: normalizeDescription(input.description),
    status: normalizeStatus(input.status),
    progress: normalizeProgress(input.progress),
    priority: normalizePriority(input.priority),
    dueDate: normalizeDueDate(input.dueDate),
    tags: normalizeTags(input.tags),
    comments: input.comments || [],
    createdAt: input.createdAt || now,
    updatedAt: input.updatedAt || now,
    completedAt: input.completedAt || null,
    deletedAt: input.deletedAt || null
  };
}

export function sanitizeTask(rawTask) {
  if (!rawTask || typeof rawTask !== 'object') {
    return null;
  }
  
  return {
    id: normalizeId(rawTask.id),
    title: normalizeTitle(rawTask.title),
    description: normalizeDescription(rawTask.description),
    status: normalizeStatus(rawTask.status),
    progress: normalizeProgress(rawTask.progress),
    priority: normalizePriority(rawTask.priority),
    dueDate: normalizeDueDate(rawTask.dueDate),
    tags: normalizeTags(rawTask.tags),
    comments: normalizeComments(rawTask.comments),
    createdAt: normalizeDateTime(rawTask.createdAt),
    updatedAt: normalizeDateTime(rawTask.updatedAt),
    completedAt: normalizeNullableDateTime(rawTask.completedAt),
    deletedAt: normalizeNullableDateTime(rawTask.deletedAt)
  };
}

export function normalizeTitle(title) {
  if (typeof title !== 'string') return '';
  return title.trim().substring(0, 100);
}

export function normalizeDescription(description) {
  if (typeof description !== 'string') return '';
  return description.substring(0, 5000);
}

export function normalizeStatus(status) {
  const validStatuses = Object.values(TASK_STATUS);
  if (validStatuses.includes(status)) {
    return status;
  }
  return TASK_STATUS.NOT_STARTED;
}

export function normalizeProgress(progress) {
  const number = Number(progress);
  
  if (!Number.isFinite(number)) {
    return 0;
  }
  
  return Math.min(100, Math.max(0, Math.round(number)));
}

export function normalizePriority(priority) {
  const validPriorities = Object.values(TASK_PRIORITY);
  if (validPriorities.includes(priority)) {
    return priority;
  }
  return TASK_PRIORITY.MEDIUM;
}

export function normalizeDueDate(dueDate) {
  if (!dueDate) return null;
  
  const date = new Date(dueDate);
  if (isNaN(date.getTime())) return null;
  
  return date.toISOString();
}

export function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  
  return tags
    .filter(tag => typeof tag === 'string' && tag.trim().length > 0)
    .map(tag => tag.trim().substring(0, 30))
    .slice(0, 10);
}

export function normalizeComments(comments) {
  if (!Array.isArray(comments)) return [];
  
  return comments
    .map(comment => normalizeComment(comment))
    .filter(comment => comment !== null);
}

export function normalizeComment(comment) {
  if (!comment || typeof comment !== 'object') return null;
  
  return {
    id: normalizeId(comment.id) || generateId(),
    taskId: normalizeId(comment.taskId),
    content: typeof comment.content === 'string' ? comment.content.trim().substring(0, 2000) : '',
    createdAt: normalizeDateTime(comment.createdAt),
    updatedAt: normalizeDateTime(comment.updatedAt),
    deletedAt: normalizeNullableDateTime(comment.deletedAt)
  };
}

export function normalizeDateTime(dateTime) {
  if (!dateTime) return getNow();
  
  const date = new Date(dateTime);
  if (isNaN(date.getTime())) return getNow();
  
  return date.toISOString();
}

export function normalizeNullableDateTime(dateTime) {
  if (!dateTime) return null;
  
  const date = new Date(dateTime);
  if (isNaN(date.getTime())) return null;
  
  return date.toISOString();
}

export function resolveStatus(progress) {
  if (progress >= 100) {
    return TASK_STATUS.COMPLETED;
  }
  
  if (progress > 0) {
    return TASK_STATUS.IN_PROGRESS;
  }
  
  return TASK_STATUS.NOT_STARTED;
}

export function getStatusLabel(status) {
  const labels = {
    [TASK_STATUS.NOT_STARTED]: '未开始',
    [TASK_STATUS.IN_PROGRESS]: '进行中',
    [TASK_STATUS.COMPLETED]: '已完成'
  };
  
  return labels[status] || '未开始';
}

export function getPriorityLabel(priority) {
  const labels = {
    [TASK_PRIORITY.LOW]: '低',
    [TASK_PRIORITY.MEDIUM]: '中',
    [TASK_PRIORITY.HIGH]: '高'
  };
  
  return labels[priority] || '中';
}

export function isTaskDeleted(task) {
  return task.deletedAt !== null;
}

export function softDeleteTask(task) {
  return {
    ...task,
    deletedAt: getNow(),
    updatedAt: getNow()
  };
}

export function restoreTask(task) {
  return {
    ...task,
    deletedAt: null,
    updatedAt: getNow()
  };
}

export function permanentlyDeleteTask(task) {
  return {
    ...task,
    deletedAt: getNow()
  };
}