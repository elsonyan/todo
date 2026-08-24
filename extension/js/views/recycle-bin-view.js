import { VIEW_TYPES } from '../constants.js';
import { router } from '../router.js';
import { taskService } from '../services/task-service.js';
import { createElement, clearElement, showToast, confirm } from '../utils/dom-utils.js';
import { formatDateTime } from '../utils/date-utils.js';
import { getStatusLabel, getPriorityLabel } from '../models/task.js';

let deletedTasks = [];

export function renderRecycleBin(container) {
  clearElement(container);
  
  const header = renderHeader();
  container.appendChild(header);
  
  const content = createElement('div', { className: 'task-list', id: 'recycle-bin-list' });
  container.appendChild(content);
  
  const footer = renderFooter();
  container.appendChild(footer);
  
  loadDeletedTasks();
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
      className: 'view-title',
      style: { flex: 1, margin: 0, fontSize: '1rem', fontWeight: '600' }
    }, '回收站'),
    createElement('div', { className: 'view-actions' })
  ]);
}

function renderFooter() {
  return createElement('div', { className: 'footer' }, [
    createElement('span', { className: 'footer-stats', id: 'recycle-bin-stats' }, '共 0 项任务'),
    createElement('div', { className: 'footer-actions' }, [
      createElement('button', {
        className: 'btn btn-danger btn-sm',
        onClick: clearAllDeletedTasks
      }, '清空回收站')
    ])
  ]);
}

async function loadDeletedTasks() {
  try {
    deletedTasks = await taskService.getDeletedTasks();
    renderDeletedTaskItems();
    updateStats();
  } catch (error) {
    console.error('加载删除任务失败:', error);
  }
}

function renderDeletedTaskItems() {
  const container = document.getElementById('recycle-bin-list');
  if (!container) return;
  
  clearElement(container);
  
  if (deletedTasks.length === 0) {
    const emptyState = createElement('div', { className: 'empty-state' }, [
      createElement('div', { className: 'empty-state-icon' }, '🗑️'),
      createElement('div', { className: 'empty-state-text' }, '回收站是空的')
    ]);
    container.appendChild(emptyState);
    return;
  }
  
  deletedTasks.forEach(task => {
    const taskItem = createDeletedTaskItem(task);
    container.appendChild(taskItem);
  });
}

function createDeletedTaskItem(task) {
  const title = createElement('span', { className: 'task-title' }, task.title);
  
  const meta = createElement('div', { className: 'task-meta' }, [
    createElement('span', { className: 'task-due' }, `删除于 ${formatDateTime(task.deletedAt)}`)
  ]);
  
  const taskContent = createElement('div', { className: 'task-content' }, [
    title,
    meta
  ]);
  
  const actions = createElement('div', { 
    className: 'task-actions',
    style: { display: 'flex', gap: '0.5rem' }
  }, [
    createElement('button', {
      className: 'btn btn-secondary btn-sm',
      onClick: (e) => {
        e.stopPropagation();
        restoreTask(task);
      }
    }, '恢复'),
    createElement('button', {
      className: 'btn btn-danger btn-sm',
      onClick: (e) => {
        e.stopPropagation();
        permanentlyDeleteTask(task);
      }
    }, '彻底删除')
  ]);
  
  return createElement('div', { className: 'task-item' }, [
    taskContent,
    actions
  ]);
}

async function restoreTask(task) {
  try {
    await taskService.restoreTask(task.id);
    showToast('任务已恢复', 'success');
    loadDeletedTasks();
  } catch (error) {
    showToast('恢复失败，请重试', 'error');
  }
}

async function permanentlyDeleteTask(task) {
  const confirmed = await confirm('确定要彻底删除这个任务吗？此操作不可恢复。', {
    title: '彻底删除',
    confirmText: '彻底删除',
    type: 'danger'
  });
  
  if (confirmed) {
    try {
      await taskService.permanentlyDeleteTask(task.id);
      showToast('任务已彻底删除', 'success');
      loadDeletedTasks();
    } catch (error) {
      showToast('删除失败，请重试', 'error');
    }
  }
}

async function clearAllDeletedTasks() {
  if (deletedTasks.length === 0) {
    showToast('回收站已经是空的', 'info');
    return;
  }
  
  const confirmed = await confirm('确定要清空回收站吗？所有已删除的任务将被彻底删除，此操作不可恢复。', {
    title: '清空回收站',
    confirmText: '清空',
    type: 'danger'
  });
  
  if (confirmed) {
    try {
      await taskService.clearAllDeletedTasks();
      showToast('回收站已清空', 'success');
      loadDeletedTasks();
    } catch (error) {
      showToast('清空失败，请重试', 'error');
    }
  }
}

function updateStats() {
  const statsElement = document.getElementById('recycle-bin-stats');
  if (statsElement) {
    statsElement.textContent = `共 ${deletedTasks.length} 项任务`;
  }
}