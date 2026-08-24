import { VIEW_TYPES, TASK_STATUS, TASK_PRIORITY } from '../constants.js';
import { router } from '../router.js';
import { taskService } from '../services/task-service.js';
import { commentService } from '../services/comment-service.js';
import { createElement, clearElement, showToast, confirm } from '../utils/dom-utils.js';
import { formatDateTime, formatDate, getDueDateStatus, formatRelativeDate } from '../utils/date-utils.js';
import { getStatusLabel, getPriorityLabel } from '../models/task.js';
import { renderComments } from './comments-view.js';

let currentTask = null;

export function renderTaskDetail(container, taskId) {
  clearElement(container);
  
  loadTask(container, taskId);
}

async function loadTask(container, taskId) {
  try {
    currentTask = await taskService.getTask(taskId);
    renderDetailContent(container);
  } catch (error) {
    showToast('加载任务失败', 'error');
    router.goBack();
  }
}

function renderDetailContent(container) {
  const header = renderHeader();
  container.appendChild(header);
  
  const content = createElement('div', { className: 'detail-content' });
  
  const statusSection = renderStatusSection();
  content.appendChild(statusSection);
  
  const progressSection = renderProgressSection();
  content.appendChild(progressSection);
  
  if (currentTask.description) {
    const descriptionSection = renderDescriptionSection();
    content.appendChild(descriptionSection);
  }
  
  if (currentTask.tags.length > 0) {
    const tagsSection = renderTagsSection();
    content.appendChild(tagsSection);
  }
  
  const datesSection = renderDatesSection();
  content.appendChild(datesSection);
  
  container.appendChild(content);
  
  const commentsSection = renderCommentsSection();
  container.appendChild(commentsSection);
}

function renderHeader() {
  return createElement('div', { className: 'view-header' }, [
    createElement('button', {
      className: 'back-btn',
      onClick: () => router.navigateTo(VIEW_TYPES.TASK_LIST)
    }, [
      createElement('span', {}, '←'),
      createElement('span', {}, '返回')
    ]),
    createElement('h2', {
      className: 'view-title truncate',
      style: { flex: 1, margin: 0, fontSize: '1rem', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }
    }, currentTask.title),
    createElement('div', { className: 'view-actions' }, [
      createElement('button', {
        className: 'btn btn-ghost btn-sm',
        onClick: editTask
      }, '✏️ 编辑'),
      createElement('button', {
        className: 'btn btn-ghost btn-sm',
        style: { color: 'var(--danger-color)' },
        onClick: deleteTask
      }, '🗑️ 删除')
    ])
  ]);
}

function renderStatusSection() {
  const dueStatus = getDueDateStatus(currentTask.dueDate);
  let dueDateText = '';
  
  if (currentTask.dueDate) {
    if (dueStatus === 'overdue') {
      dueDateText = '已逾期';
    } else if (dueStatus === 'today') {
      dueDateText = '今天到期';
    } else {
      dueDateText = formatRelativeDate(currentTask.dueDate);
    }
  }
  
  return createElement('div', { className: 'detail-status' }, [
    createElement('span', { 
      className: `status-badge ${currentTask.status.toLowerCase().replace('_', '-')}` 
    }, getStatusLabel(currentTask.status)),
    createElement('span', {
      className: `tag ${currentTask.priority === TASK_PRIORITY.HIGH ? 'tag-danger' : currentTask.priority === TASK_PRIORITY.LOW ? 'tag-success' : 'tag-warning'}`
    }, getPriorityLabel(currentTask.priority)),
    dueDateText ? createElement('span', {
      className: `task-due ${dueStatus || ''}`
    }, dueDateText) : null
  ].filter(Boolean));
}

function renderProgressSection() {
  const progressValue = createElement('span', { 
    className: 'detail-progress-value' 
  }, `${currentTask.progress}%`);
  
  const progressBar = createElement('div', { className: 'progress-bar' }, [
    createElement('div', {
      className: `progress-bar-fill ${currentTask.status === TASK_STATUS.COMPLETED ? 'completed' : ''}`,
      style: { width: `${currentTask.progress}%` }
    })
  ]);
  
  return createElement('div', { className: 'detail-progress' }, [
    createElement('div', { className: 'detail-progress-header' }, [
      createElement('span', { className: 'detail-progress-label' }, '进度'),
      progressValue
    ]),
    progressBar
  ]);
}

function renderDescriptionSection() {
  return createElement('div', { className: 'detail-description' }, [
    createElement('div', { className: 'detail-description-label' }, '描述'),
    createElement('div', { className: 'detail-description-content' }, currentTask.description)
  ]);
}

function renderTagsSection() {
  const tags = currentTask.tags.map(tag => {
    return createElement('span', { className: 'tag' }, tag);
  });
  
  return createElement('div', { className: 'detail-tags' }, [
    createElement('div', { className: 'detail-tags-label' }, '标签'),
    createElement('div', { className: 'detail-tags-list' }, tags)
  ]);
}

function renderDatesSection() {
  return createElement('div', { className: 'detail-dates' }, [
    createElement('div', { className: 'detail-dates-label' }, '时间信息'),
    createElement('div', { className: 'detail-dates-grid' }, [
      createElement('div', { className: 'detail-date-item' }, [
        createElement('div', { className: 'detail-date-label' }, '创建时间'),
        createElement('div', { className: 'detail-date-value' }, formatDateTime(currentTask.createdAt))
      ]),
      createElement('div', { className: 'detail-date-item' }, [
        createElement('div', { className: 'detail-date-label' }, '更新时间'),
        createElement('div', { className: 'detail-date-value' }, formatDateTime(currentTask.updatedAt))
      ]),
      currentTask.completedAt ? createElement('div', { className: 'detail-date-item' }, [
        createElement('div', { className: 'detail-date-label' }, '完成时间'),
        createElement('div', { className: 'detail-date-value' }, formatDateTime(currentTask.completedAt))
      ]) : null
    ].filter(Boolean))
  ]);
}

function renderCommentsSection() {
  const section = createElement('div', { className: 'detail-comments' });

  // 只计算未删除的评论数量
  const activeComments = (currentTask.comments || []).filter(c => !c.deletedAt);
  const header = createElement('div', { className: 'detail-comments-header' }, [
    createElement('span', { className: 'detail-comments-title' }, `评论 (${activeComments.length})`)
  ]);
  section.appendChild(header);

  const commentsContainer = createElement('div', { id: 'comments-container' });
  section.appendChild(commentsContainer);

  renderComments(commentsContainer, currentTask);

  return section;
}

function editTask() {
  router.navigateTo(VIEW_TYPES.TASK_EDIT, currentTask.id);
}

async function deleteTask() {
  const confirmed = await confirm('确定要删除这个任务吗？删除后可以在回收站中恢复。', {
    title: '删除任务',
    confirmText: '删除',
    type: 'danger'
  });
  
  if (confirmed) {
    try {
      await taskService.deleteTask(currentTask.id);
      showToast('任务已删除', 'success');
      router.navigateTo(VIEW_TYPES.TASK_LIST);
    } catch (error) {
      showToast('删除失败，请重试', 'error');
    }
  }
}

export function refreshTaskDetail() {
  if (currentTask) {
    const container = document.getElementById('app');
    if (container) {
      renderTaskDetail(container, currentTask.id);
    }
  }
}