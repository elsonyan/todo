import { STORAGE_LIMITS } from '../constants.js';

export function validateTaskTitle(title) {
  if (!title || typeof title !== 'string') {
    return { valid: false, error: '任务标题不能为空' };
  }
  
  const trimmed = title.trim();
  
  if (trimmed.length === 0) {
    return { valid: false, error: '任务标题不能为空' };
  }
  
  if (trimmed.length > STORAGE_LIMITS.MAX_TITLE_LENGTH) {
    return { valid: false, error: `任务标题不能超过 ${STORAGE_LIMITS.MAX_TITLE_LENGTH} 个字符` };
  }
  
  return { valid: true, value: trimmed };
}

export function validateDescription(description) {
  if (!description || typeof description !== 'string') {
    return { valid: true, value: '' };
  }
  
  if (description.length > STORAGE_LIMITS.MAX_DESCRIPTION_LENGTH) {
    return { valid: false, error: `任务描述不能超过 ${STORAGE_LIMITS.MAX_DESCRIPTION_LENGTH} 个字符` };
  }
  
  return { valid: true, value: description };
}

export function validateProgress(progress) {
  const number = Number(progress);
  
  if (!Number.isFinite(number)) {
    return { valid: false, error: '进度必须是有效数字' };
  }
  
  if (number < 0 || number > 100) {
    return { valid: false, error: '进度必须在 0% 到 100% 之间' };
  }
  
  if (!Number.isInteger(number)) {
    return { valid: false, error: '进度必须是整数' };
  }
  
  return { valid: true, value: number };
}

export function validateComment(content) {
  if (!content || typeof content !== 'string') {
    return { valid: false, error: '评论内容不能为空' };
  }
  
  const trimmed = content.trim();
  
  if (trimmed.length === 0) {
    return { valid: false, error: '评论内容不能为空' };
  }
  
  if (trimmed.length > STORAGE_LIMITS.MAX_COMMENT_LENGTH) {
    return { valid: false, error: `评论内容不能超过 ${STORAGE_LIMITS.MAX_COMMENT_LENGTH} 个字符` };
  }
  
  return { valid: true, value: trimmed };
}

export function validateTag(tag) {
  if (!tag || typeof tag !== 'string') {
    return { valid: false, error: '标签不能为空' };
  }
  
  const trimmed = tag.trim();
  
  if (trimmed.length === 0) {
    return { valid: false, error: '标签不能为空' };
  }
  
  if (trimmed.length > STORAGE_LIMITS.MAX_TAG_LENGTH) {
    return { valid: false, error: `标签不能超过 ${STORAGE_LIMITS.MAX_TAG_LENGTH} 个字符` };
  }
  
  return { valid: true, value: trimmed };
}

export function validateTags(tags) {
  if (!Array.isArray(tags)) {
    return { valid: true, value: [] };
  }
  
  if (tags.length > STORAGE_LIMITS.MAX_TAGS_COUNT) {
    return { valid: false, error: `每个任务最多 ${STORAGE_LIMITS.MAX_TAGS_COUNT} 个标签` };
  }
  
  const validatedTags = [];
  
  for (const tag of tags) {
    const result = validateTag(tag);
    if (result.valid) {
      validatedTags.push(result.value);
    } else {
      return { valid: false, error: result.error };
    }
  }
  
  return { valid: true, value: validatedTags };
}

export function validateDueDate(dueDate) {
  if (!dueDate) {
    return { valid: true, value: null };
  }
  
  const date = new Date(dueDate);
  
  if (isNaN(date.getTime())) {
    return { valid: false, error: '截止日期格式无效' };
  }
  
  return { valid: true, value: date.toISOString() };
}

export function validateTask(task) {
  const errors = [];
  
  const titleResult = validateTaskTitle(task.title);
  if (!titleResult.valid) {
    errors.push(titleResult.error);
  }
  
  const descriptionResult = validateDescription(task.description);
  if (!descriptionResult.valid) {
    errors.push(descriptionResult.error);
  }
  
  const progressResult = validateProgress(task.progress);
  if (!progressResult.valid) {
    errors.push(progressResult.error);
  }
  
  const tagsResult = validateTags(task.tags);
  if (!tagsResult.valid) {
    errors.push(tagsResult.error);
  }
  
  const dueDateResult = validateDueDate(task.dueDate);
  if (!dueDateResult.valid) {
    errors.push(dueDateResult.error);
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

export function validateImportData(data) {
  const errors = [];
  
  if (!data || typeof data !== 'object') {
    errors.push('数据格式无效');
    return { valid: false, errors };
  }
  
  if (!Array.isArray(data.tasks)) {
    errors.push('缺少 tasks 数组');
  }
  
  if (data.tasks) {
    for (let i = 0; i < data.tasks.length; i++) {
      const task = data.tasks[i];
      const taskResult = validateTask(task);
      
      if (!taskResult.valid) {
        errors.push(`任务 ${i + 1}: ${taskResult.errors.join(', ')}`);
      }
      
      if (task.comments && Array.isArray(task.comments)) {
        for (let j = 0; j < task.comments.length; j++) {
          const comment = task.comments[j];
          const commentResult = validateComment(comment.content);
          
          if (!commentResult.valid) {
            errors.push(`任务 ${i + 1} 评论 ${j + 1}: ${commentResult.error}`);
          }
        }
      }
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}