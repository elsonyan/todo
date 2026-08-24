import { commentService } from '../services/comment-service.js';
import { createElement, clearElement, showToast, confirm } from '../utils/dom-utils.js';
import { formatDateTime } from '../utils/date-utils.js';
import { validateComment } from '../services/validation-service.js';
import { getActiveComments } from '../models/comment.js';

export function renderComments(container, task) {
  clearElement(container);

  // 过滤已删除的评论
  const comments = getActiveComments(task.comments || []);

  if (comments.length === 0) {
    const emptyState = createElement('div', { 
      className: 'empty-state',
      style: { padding: '1rem' }
    }, [
      createElement('div', { className: 'empty-state-text' }, '暂无评论')
    ]);
    container.appendChild(emptyState);
  } else {
    const commentList = createElement('div', { className: 'comment-list' });
    
    comments.forEach(comment => {
      const commentItem = createCommentItem(comment, task.id);
      commentList.appendChild(commentItem);
    });
    
    container.appendChild(commentList);
  }
  
  const addCommentForm = renderAddCommentForm(task.id);
  container.appendChild(addCommentForm);
}

function createCommentItem(comment, taskId) {
  const header = createElement('div', { className: 'comment-header' }, [
    createElement('span', { className: 'comment-author' }, '我'),
    createElement('span', { className: 'comment-time' }, formatDateTime(comment.createdAt))
  ]);
  
  const content = createElement('div', { className: 'comment-content' }, comment.content);
  
  const actions = createElement('div', { className: 'comment-actions' }, [
    createElement('button', {
      className: 'comment-action-btn',
      onClick: () => editComment(comment, taskId)
    }, '编辑'),
    createElement('button', {
      className: 'comment-action-btn danger',
      onClick: () => deleteComment(comment, taskId)
    }, '删除')
  ]);
  
  return createElement('div', { 
    className: 'comment-item',
    dataset: { commentId: comment.id }
  }, [
    header,
    content,
    actions
  ]);
}

function renderAddCommentForm(taskId) {
  const textarea = createElement('textarea', {
    className: 'add-comment-input',
    id: 'new-comment-input',
    placeholder: '输入评论内容...',
    rows: 3
  });
  
  const count = createElement('span', { 
    className: 'add-comment-count',
    id: 'comment-count'
  }, '0/2000');
  
  textarea.addEventListener('input', () => {
    count.textContent = `${textarea.value.length}/2000`;
  });
  
  const submitBtn = createElement('button', {
    className: 'btn btn-primary btn-sm',
    onClick: () => addComment(taskId, textarea)
  }, '发送评论');
  
  return createElement('div', { className: 'add-comment' }, [
    createElement('div', { className: 'add-comment-header' }, '添加评论'),
    createElement('div', { className: 'add-comment-form' }, [
      textarea,
      createElement('div', { className: 'add-comment-footer' }, [
        count,
        submitBtn
      ])
    ])
  ]);
}

async function addComment(taskId, textarea) {
  const content = textarea.value.trim();
  
  const result = validateComment(content);
  if (!result.valid) {
    showToast(result.error, 'error');
    return;
  }
  
  try {
    await commentService.addComment(taskId, result.value);
    textarea.value = '';
    document.getElementById('comment-count').textContent = '0/2000';
    showToast('评论添加成功', 'success');
    
    // 刷新评论列表
    refreshComments(taskId);
  } catch (error) {
    showToast(error.message || '添加评论失败', 'error');
  }
}

async function editComment(comment, taskId) {
  const newContent = prompt('编辑评论', comment.content);
  
  if (newContent === null) return;
  
  const result = validateComment(newContent);
  if (!result.valid) {
    showToast(result.error, 'error');
    return;
  }
  
  try {
    await commentService.updateComment(taskId, comment.id, result.value);
    showToast('评论更新成功', 'success');
    
    refreshComments(taskId);
  } catch (error) {
    showToast(error.message || '更新评论失败', 'error');
  }
}

async function deleteComment(comment, taskId) {
  const confirmed = await confirm('确定要删除这条评论吗？', {
    title: '删除评论',
    confirmText: '删除',
    type: 'danger'
  });
  
  if (confirmed) {
    try {
      await commentService.deleteComment(taskId, comment.id);
      showToast('评论已删除', 'success');
      
      refreshComments(taskId);
    } catch (error) {
      showToast(error.message || '删除评论失败', 'error');
    }
  }
}

async function refreshComments(taskId) {
  const commentsContainer = document.getElementById('comments-container');
  if (!commentsContainer) return;

  try {
    const task = await (await import('../services/task-service.js')).taskService.getTask(taskId);
    renderComments(commentsContainer, task);

    // 更新评论数量标题（只计算未删除的评论）
    const activeComments = getActiveComments(task.comments || []);
    const commentsTitle = document.querySelector('.detail-comments-title');
    if (commentsTitle) {
      commentsTitle.textContent = `评论 (${activeComments.length})`;
    }
  } catch (error) {
    console.error('刷新评论失败:', error);
  }
}