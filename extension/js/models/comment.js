import { generateId, normalizeId } from '../utils/id-utils.js';
import { getNow } from '../utils/date-utils.js';

export function createComment(input = {}) {
  const now = getNow();
  
  return {
    id: input.id || generateId(),
    taskId: normalizeId(input.taskId),
    content: normalizeContent(input.content),
    createdAt: input.createdAt || now,
    updatedAt: input.updatedAt || now,
    deletedAt: input.deletedAt || null
  };
}

export function sanitizeComment(rawComment) {
  if (!rawComment || typeof rawComment !== 'object') {
    return null;
  }
  
  return {
    id: normalizeId(rawComment.id) || generateId(),
    taskId: normalizeId(rawComment.taskId),
    content: normalizeContent(rawComment.content),
    createdAt: normalizeDateTime(rawComment.createdAt),
    updatedAt: normalizeDateTime(rawComment.updatedAt),
    deletedAt: normalizeNullableDateTime(rawComment.deletedAt)
  };
}

export function normalizeContent(content) {
  if (typeof content !== 'string') return '';
  return content.trim().substring(0, 2000);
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

export function isCommentDeleted(comment) {
  return comment.deletedAt !== null;
}

export function softDeleteComment(comment) {
  return {
    ...comment,
    deletedAt: getNow(),
    updatedAt: getNow()
  };
}

export function updateComment(comment, content) {
  return {
    ...comment,
    content: normalizeContent(content),
    updatedAt: getNow()
  };
}

export function getActiveComments(comments) {
  return comments.filter(comment => !isCommentDeleted(comment));
}

export function sortCommentsByCreatedAt(comments, descending = false) {
  return [...comments].sort((a, b) => {
    const dateA = new Date(a.createdAt);
    const dateB = new Date(b.createdAt);
    
    return descending ? dateB - dateA : dateA - dateB;
  });
}

export function sortCommentsByUpdatedAt(comments, descending = false) {
  return [...comments].sort((a, b) => {
    const dateA = new Date(a.updatedAt);
    const dateB = new Date(b.updatedAt);
    
    return descending ? dateB - dateA : dateA - dateB;
  });
}