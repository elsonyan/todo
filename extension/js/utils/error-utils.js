import { ERROR_CODES } from '../constants.js';

export class AppError extends Error {
  constructor(code, message, details = null) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.details = details;
  }
}

export function createError(code, details = null) {
  const messages = {
    [ERROR_CODES.TASK_NOT_FOUND]: '没有找到该任务。',
    [ERROR_CODES.COMMENT_NOT_FOUND]: '没有找到该评论。',
    [ERROR_CODES.INVALID_TASK_TITLE]: '任务标题不能为空。',
    [ERROR_CODES.INVALID_PROGRESS]: '进度必须在 0% 到 100% 之间。',
    [ERROR_CODES.INVALID_IMPORT_FILE]: '备份文件格式无效，未导入任何数据。',
    [ERROR_CODES.UNSUPPORTED_SCHEMA_VERSION]: '当前备份版本不受支持。',
    [ERROR_CODES.STORAGE_READ_FAILED]: '存储读取失败，请重试。',
    [ERROR_CODES.STORAGE_WRITE_FAILED]: '存储写入失败，请重试。',
    [ERROR_CODES.STORAGE_QUOTA_EXCEEDED]: '存储空间不足，请先导出备份并清理回收站。',
    [ERROR_CODES.STORAGE_REVISION_CONFLICT]: '数据版本冲突，请刷新后重试。',
    [ERROR_CODES.IMPORT_INTERRUPTED]: '数据导入未正常完成。',
    [ERROR_CODES.IMPORT_CONFLICT]: '导入数据存在冲突。',
    [ERROR_CODES.DATA_MIGRATION_FAILED]: '数据迁移失败，请先导出备份。',
    [ERROR_CODES.INVALID_DUE_DATE]: '截止日期格式无效。'
  };
  
  return new AppError(code, messages[code] || '未知错误', details);
}

export function isRetryableError(error) {
  if (error instanceof AppError) {
    return error.code === ERROR_CODES.STORAGE_WRITE_FAILED ||
           error.code === ERROR_CODES.STORAGE_READ_FAILED;
  }
  
  return false;
}

export async function retryOperation(operation, maxAttempts = 3) {
  let lastError;
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      if (!isRetryableError(error)) {
        throw error;
      }
      
      if (attempt < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 100 * attempt));
      }
    }
  }
  
  throw lastError;
}

export function handleError(error, context = '') {
  console.error(`Error ${context}:`, error);
  
  if (error instanceof AppError) {
    return error.message;
  }
  
  if (error.message) {
    return error.message;
  }
  
  return '发生未知错误，请重试。';
}