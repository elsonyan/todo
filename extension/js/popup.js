import { VIEW_TYPES } from './constants.js';
import { router } from './router.js';
import { storageRepository } from './repositories/storage-repository.js';
import { taskService } from './services/task-service.js';
import { backupService } from './services/backup-service.js';
import { createElement, clearElement } from './utils/dom-utils.js';
import { renderTaskList, refreshTaskList } from './views/task-list-view.js';
import { renderTaskForm } from './views/task-form-view.js';
import { renderTaskDetail } from './views/task-detail-view.js';
import { renderRecycleBin } from './views/recycle-bin-view.js';

class App {
  constructor() {
    this.container = document.getElementById('app');
    this.initialized = false;
  }

  async init() {
    try {
      await storageRepository.initialize();

      await this.checkImportInterrupted();

      router.onChange(() => this.render());

      taskService.onChange(() => {
        if (router.isView(VIEW_TYPES.TASK_LIST)) {
          refreshTaskList();
        }
      });

      this.initialized = true;
      this.render();
    } catch (error) {
      console.error('初始化失败:', error);
      this.renderError(error);
    }
  }
  
  async checkImportInterrupted() {
    const isInterrupted = await backupService.checkImportInterrupted();
    if (isInterrupted) {
      this.showImportInterruptedDialog();
    }
  }
  
  showImportInterruptedDialog() {
    const dialog = createElement('div', { className: 'modal-overlay' }, [
      createElement('div', { className: 'modal' }, [
        createElement('div', { className: 'modal-header' }, [
          createElement('h3', { className: 'modal-title' }, '检测到未完成的导入')
        ]),
        createElement('div', { className: 'modal-body' }, [
          createElement('p', { style: { marginBottom: '1rem' } }, '检测到上一次数据导入未正常完成。'),
          createElement('p', {}, '你可以恢复导入前的数据，或者检查当前数据。')
        ]),
        createElement('div', { className: 'modal-footer' }, [
          createElement('button', {
            className: 'btn btn-secondary',
            onClick: async () => {
              await backupService.discardRollbackData();
              dialog.remove();
            }
          }, '保留当前数据'),
          createElement('button', {
            className: 'btn btn-primary',
            onClick: async () => {
              await backupService.recoverFromInterruptedImport();
              dialog.remove();
              window.location.reload();
            }
          }, '恢复旧数据')
        ])
      ])
    ]);
    
    document.body.appendChild(dialog);
  }
  
  render() {
    if (!this.initialized) return;
    
    clearElement(this.container);
    
    const view = router.getCurrentView();
    
    switch (view.type) {
      case VIEW_TYPES.TASK_LIST:
        renderTaskList(this.container);
        break;
      case VIEW_TYPES.TASK_CREATE:
        renderTaskForm(this.container, 'CREATE');
        break;
      case VIEW_TYPES.TASK_EDIT:
        renderTaskForm(this.container, 'EDIT', view.taskId);
        break;
      case VIEW_TYPES.TASK_DETAIL:
        renderTaskDetail(this.container, view.taskId);
        break;
      case VIEW_TYPES.RECYCLE_BIN:
        renderRecycleBin(this.container);
        break;
      default:
        renderTaskList(this.container);
    }
  }
  
  renderError(error) {
    clearElement(this.container);
    
    const errorView = createElement('div', { 
      className: 'empty-state',
      style: { padding: '2rem' }
    }, [
      createElement('div', { className: 'empty-state-icon' }, '⚠️'),
      createElement('div', { className: 'empty-state-text' }, '加载失败'),
      createElement('div', { 
        className: 'empty-state-text',
        style: { marginTop: '0.5rem', fontSize: '0.75rem' }
      }, error.message),
      createElement('button', {
        className: 'btn btn-primary',
        style: { marginTop: '1rem' },
        onClick: () => window.location.reload()
      }, '刷新重试')
    ]);
    
    this.container.appendChild(errorView);
  }
}

const app = new App();
app.init();