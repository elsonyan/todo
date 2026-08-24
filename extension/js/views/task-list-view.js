import { VIEW_TYPES, TASK_STATUS, TASK_PRIORITY, FILTER_OPTIONS } from '../constants.js';
import { router } from '../router.js';
import { taskService } from '../services/task-service.js';
import { backupService } from '../services/backup-service.js';
import { createElement, clearElement, debounce, showToast, showModal, confirm } from '../utils/dom-utils.js';
import { formatRelativeDate, getDueDateStatus } from '../utils/date-utils.js';
import { getStatusLabel, getPriorityLabel } from '../models/task.js';
import { t, getLanguage } from '../i18n.js';

let currentFilter = FILTER_OPTIONS.ALL;
let searchQuery = '';
let tasks = [];

export function renderTaskList(container) {
  clearElement(container);

  const header = renderHeader();
  container.appendChild(header);

  const searchBar = renderSearchBar();
  container.appendChild(searchBar);

  const filterBar = renderFilterBar();
  container.appendChild(filterBar);

  const taskList = createElement('div', { className: 'task-list', id: 'task-list' });
  container.appendChild(taskList);

  const footer = renderFooter();
  container.appendChild(footer);

  loadTasks();
}

function renderHeader() {
  const isZh = getLanguage() === 'zh';

  return createElement('div', { className: 'header' }, [
    createElement('h1', { className: 'header-title' }, 'TaskFlow'),
    createElement('button', {
      className: 'btn btn-primary btn-sm',
      onClick: () => router.navigateTo(VIEW_TYPES.TASK_CREATE)
    }, '+ ' + (isZh ? '新建任务' : 'New Task'))
  ]);
}

function renderSearchBar() {
  const searchInput = createElement('input', {
    className: 'search-input',
    type: 'text',
    placeholder: '搜索任务标题或描述...',
    onInput: debounce((e) => {
      searchQuery = e.target.value;
      loadTasks();
    }, 300)
  });
  
  return createElement('div', { className: 'search-bar' }, [
    createElement('div', { className: 'search-input-wrapper' }, [
      createElement('span', { className: 'search-icon' }, '🔍'),
      searchInput
    ])
  ]);
}

function renderFilterBar() {
  const filters = [
    { value: FILTER_OPTIONS.ALL, label: '全部' },
    { value: FILTER_OPTIONS.IN_PROGRESS, label: '进行中' },
    { value: FILTER_OPTIONS.COMPLETED, label: '已完成' },
    { value: FILTER_OPTIONS.OVERDUE, label: '已逾期' }
  ];
  
  const filterButtons = filters.map(filter => {
    const isActive = currentFilter === filter.value;
    return createElement('button', {
      className: `filter-btn ${isActive ? 'active' : ''}`,
      onClick: () => {
        currentFilter = filter.value;
        updateFilterButtons();
        loadTasks();
      },
      dataset: { filter: filter.value }
    }, filter.label);
  });
  
  return createElement('div', { className: 'filter-bar', id: 'filter-bar' }, filterButtons);
}

function updateFilterButtons() {
  const filterBar = document.getElementById('filter-bar');
  if (!filterBar) return;
  
  const buttons = filterBar.querySelectorAll('.filter-btn');
  buttons.forEach(btn => {
    const isActive = btn.dataset.filter === currentFilter;
    btn.classList.toggle('active', isActive);
  });
}

async function loadTasks() {
  try {
    const filter = {};
    
    if (searchQuery) {
      filter.search = searchQuery;
    }
    
    switch (currentFilter) {
      case FILTER_OPTIONS.IN_PROGRESS:
        filter.status = TASK_STATUS.IN_PROGRESS;
        break;
      case FILTER_OPTIONS.COMPLETED:
        filter.status = TASK_STATUS.COMPLETED;
        break;
      case FILTER_OPTIONS.OVERDUE:
        filter.overdue = true;
        break;
    }
    
    tasks = await taskService.getTasks(filter);
    tasks = sortTasks(tasks);
    
    renderTaskItems();
    updateFooter();
  } catch (error) {
    console.error('加载任务失败:', error);
  }
}

function sortTasks(taskList) {
  return [...taskList].sort((a, b) => {
    // 未完成任务优先
    if (a.status === 'COMPLETED' && b.status !== 'COMPLETED') return 1;
    if (a.status !== 'COMPLETED' && b.status === 'COMPLETED') return -1;
    
    // 已逾期任务优先
    const aOverdue = a.dueDate && getDueDateStatus(a.dueDate) === 'overdue';
    const bOverdue = b.dueDate && getDueDateStatus(b.dueDate) === 'overdue';
    if (aOverdue && !bOverdue) return -1;
    if (!aOverdue && bOverdue) return 1;
    
    // 高优先级任务优先
    const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
    const aPriority = priorityOrder[a.priority] || 1;
    const bPriority = priorityOrder[b.priority] || 1;
    if (aPriority !== bPriority) return aPriority - bPriority;
    
    // 截止日期较早的任务优先
    if (a.dueDate && b.dueDate) {
      return new Date(a.dueDate) - new Date(b.dueDate);
    }
    if (a.dueDate && !b.dueDate) return -1;
    if (!a.dueDate && b.dueDate) return 1;
    
    // 最近修改的任务优先
    return new Date(b.updatedAt) - new Date(a.updatedAt);
  });
}

function renderTaskItems() {
  const taskList = document.getElementById('task-list');
  if (!taskList) return;
  
  clearElement(taskList);
  
  if (tasks.length === 0) {
    const emptyState = createElement('div', { className: 'empty-state' }, [
      createElement('div', { className: 'empty-state-icon' }, '📝'),
      createElement('div', { className: 'empty-state-text' }, 
        searchQuery ? '没有找到匹配的任务' : '还没有任务，点击右上角新建'
      )
    ]);
    taskList.appendChild(emptyState);
    return;
  }
  
  tasks.forEach(task => {
    const taskItem = createTaskItem(task);
    taskList.appendChild(taskItem);
  });
}

function createTaskItem(task) {
  const isCompleted = task.status === TASK_STATUS.COMPLETED;
  const dueStatus = getDueDateStatus(task.dueDate);
  
  const checkbox = createElement('input', {
    className: 'task-checkbox',
    type: 'checkbox',
    checked: isCompleted,
    onChange: async (e) => {
      e.stopPropagation();
      await toggleTaskCompletion(task);
    }
  });
  
  const priorityDot = createElement('span', {
    className: `task-priority ${task.priority.toLowerCase()}`
  });
  
  const title = createElement('span', {
    className: `task-title ${isCompleted ? 'completed' : ''}`
  }, task.title);
  
  const dueDate = task.dueDate ? createElement('span', {
    className: `task-due ${dueStatus || ''}`
  }, formatRelativeDate(task.dueDate)) : null;
  
  const taskHeader = createElement('div', { className: 'task-header' }, [
    priorityDot,
    title,
    dueDate
  ].filter(Boolean));
  
  const progressText = createElement('div', { className: 'task-progress-text' }, `${task.progress}%`);
  
  const progressBar = createElement('div', { className: 'progress-bar' }, [
    createElement('div', {
      className: `progress-bar-fill ${isCompleted ? 'completed' : ''}`,
      style: { width: `${task.progress}%` }
    })
  ]);
  
  const taskProgress = createElement('div', { className: 'task-progress' }, [
    progressText,
    progressBar
  ]);
  
  const commentCount = createElement('span', { className: 'task-comment-count' }, [
    createElement('span', {}, '💬'),
    createElement('span', {}, String(task.comments.length))
  ]);
  
  const taskMeta = createElement('div', { className: 'task-meta' }, [
    taskProgress,
    commentCount
  ]);
  
  const taskContent = createElement('div', { className: 'task-content' }, [
    taskHeader,
    taskMeta
  ]);
  
  return createElement('div', {
    className: 'task-item',
    onClick: () => router.navigateTo(VIEW_TYPES.TASK_DETAIL, task.id)
  }, [
    checkbox,
    taskContent
  ]);
}

async function toggleTaskCompletion(task) {
  try {
    const newStatus = task.status === TASK_STATUS.COMPLETED 
      ? TASK_STATUS.NOT_STARTED 
      : TASK_STATUS.COMPLETED;
    
    const newProgress = newStatus === TASK_STATUS.COMPLETED ? 100 : 0;
    
    await taskService.updateTask(task.id, {
      status: newStatus,
      progress: newProgress
    });
    
    await loadTasks();
  } catch (error) {
    console.error('更新任务状态失败:', error);
  }
}

function renderFooter() {
  const isZh = getLanguage() === 'zh';

  return createElement('div', { className: 'footer', id: 'footer' }, [
    createElement('span', { className: 'footer-stats', id: 'footer-stats' }, isZh ? '共 0 项任务' : '0 tasks'),
    createElement('div', { className: 'footer-actions' }, [
      createElement('button', {
        className: 'footer-btn',
        onClick: () => showExportModal()
      }, isZh ? '📤 导出' : '📤 Export'),
      createElement('button', {
        className: 'footer-btn',
        onClick: () => showImportModal()
      }, isZh ? '📥 导入' : '📥 Import'),
      createElement('button', {
        className: 'footer-btn',
        onClick: () => router.navigateTo(VIEW_TYPES.RECYCLE_BIN)
      }, isZh ? '🗑️ 回收站' : '🗑️ Bin')
    ])
  ]);
}

function updateFooter() {
  const statsElement = document.getElementById('footer-stats');
  if (statsElement) {
    statsElement.textContent = `共 ${tasks.length} 项任务`;
  }
}

export function refreshTaskList() {
  loadTasks();
}

async function showExportModal() {
  const isZh = getLanguage() === 'zh';
  const defaultFilename = `taskflow-backup-${new Date().toISOString().split('T')[0].replace(/-/g, '')}.json`;

  const filenameInput = createElement('input', {
    className: 'form-input',
    type: 'text',
    value: defaultFilename,
    id: 'export-filename',
    style: { marginTop: '0.5rem' }
  });

  const content = createElement('div', { className: 'modal' }, [
    createElement('div', { className: 'modal-header' }, [
      createElement('h3', { className: 'modal-title' }, isZh ? '导出数据' : 'Export Data')
    ]),
    createElement('div', { className: 'modal-body' }, [
      createElement('p', { style: { marginBottom: '1rem', color: 'var(--text-secondary)' } },
        isZh ? '将导出所有任务和设置为 JSON 文件' : 'Export all tasks and settings as JSON'),
      createElement('div', { className: 'form-group' }, [
        createElement('label', { className: 'form-label' }, isZh ? '文件名' : 'Filename'),
        filenameInput
      ])
    ]),
    createElement('div', { className: 'modal-footer' }, [
      createElement('button', {
        className: 'btn btn-secondary',
        onClick: (e) => {
          const modal = e.target.closest('.modal-overlay');
          if (modal) modal.remove();
        }
      }, isZh ? '取消' : 'Cancel'),
      createElement('button', {
        className: 'btn btn-primary',
        onClick: async () => {
          try {
            const filename = filenameInput.value.trim() || defaultFilename;
            await backupService.downloadJson(filename);
            showToast(isZh ? '导出成功' : 'Export success', 'success');
            const modal = document.querySelector('.modal-overlay');
            if (modal) modal.remove();
          } catch (error) {
            showToast(isZh ? '导出失败' : 'Export failed', 'error');
          }
        }
      }, isZh ? '导出' : 'Export')
    ])
  ]);

  showModal(content);
}

function showImportModal() {
  const isZh = getLanguage() === 'zh';
  let selectedFile = null;
  let importMode = 'merge'; // 默认增量导入

  const fileInput = createElement('input', {
    className: 'file-input',
    type: 'file',
    accept: '.json',
    id: 'side-import-file',
    onChange: (e) => {
      selectedFile = e.target.files[0];
      if (selectedFile) {
        fileName.textContent = selectedFile.name;
        importBtn.disabled = false;
      }
    }
  });

  const fileName = createElement('span', { className: 'file-input-name' },
    isZh ? '未选择文件' : 'No file selected');

  // 增量导入选项
  const mergeOption = createElement('label', { className: 'import-option selected', style: { cursor: 'pointer' } }, [
    createElement('input', {
      type: 'radio',
      name: 'import-mode',
      value: 'merge',
      checked: true,
      onChange: (e) => { importMode = 'merge'; updateImportOptions(); }
    }),
    createElement('div', { className: 'import-option-content' }, [
      createElement('div', { className: 'import-option-title' }, isZh ? '增量导入' : 'Incremental Import'),
      createElement('div', { className: 'import-option-description' },
        isZh ? '新文件中的任务会更新旧任务，旧任务中没有的保留' : 'Imported tasks update existing, old tasks kept')
    ])
  ]);

  // 全量覆盖选项
  const overwriteOption = createElement('label', { className: 'import-option', style: { cursor: 'pointer' } }, [
    createElement('input', {
      type: 'radio',
      name: 'import-mode',
      value: 'overwrite',
      onChange: (e) => { importMode = 'overwrite'; updateImportOptions(); }
    }),
    createElement('div', { className: 'import-option-content' }, [
      createElement('div', { className: 'import-option-title' }, isZh ? '全量覆盖' : 'Full Overwrite'),
      createElement('div', { className: 'import-option-description' },
        isZh ? '删除所有现有数据，完全替换为导入的数据' : 'Delete all existing data, replace with imported data')
    ])
  ]);

  const optionsContainer = createElement('div', { className: 'import-options', style: { marginTop: '1rem' } }, [
    mergeOption,
    overwriteOption
  ]);

  function updateImportOptions() {
    mergeOption.className = importMode === 'merge' ? 'import-option selected' : 'import-option';
    overwriteOption.className = importMode === 'overwrite' ? 'import-option selected' : 'import-option';
  }

  const importBtn = createElement('button', {
    className: 'btn btn-primary',
    disabled: true,
    onClick: async () => {
      if (!selectedFile) return;

      // 全量覆盖需要确认
      if (importMode === 'overwrite') {
        const confirmed = await confirm(
          isZh ? '全量覆盖将删除所有现有数据，确定继续吗？' : 'Overwrite will delete all existing data. Continue?',
          { title: isZh ? '确认覆盖' : 'Confirm Overwrite', type: 'danger' }
        );
        if (!confirmed) return;
      }

      try {
        showToast(isZh ? '正在导入...' : 'Importing...', 'info');
        const data = await backupService.validateImportFile(selectedFile);
        await backupService.importFromJson(data, importMode);
        showToast(isZh ? '导入成功' : 'Import success', 'success');
        const modal = document.querySelector('.modal-overlay');
        if (modal) modal.remove();
        loadTasks();
      } catch (error) {
        showToast(isZh ? '导入失败' : 'Import failed', 'error');
      }
    }
  }, isZh ? '导入' : 'Import');

  const content = createElement('div', { className: 'modal' }, [
    createElement('div', { className: 'modal-header' }, [
      createElement('h3', { className: 'modal-title' }, isZh ? '导入数据' : 'Import Data')
    ]),
    createElement('div', { className: 'modal-body' }, [
      createElement('p', { style: { marginBottom: '1rem', color: 'var(--text-secondary)' } },
        isZh ? '从 JSON 文件导入任务数据' : 'Import tasks from JSON file'),
      createElement('div', { className: 'form-group' }, [
        createElement('label', { className: 'form-label' }, isZh ? '选择文件' : 'Select file'),
        createElement('div', { style: { display: 'flex', gap: '0.5rem', alignItems: 'center' } }, [
          fileInput,
          fileName
        ])
      ]),
      createElement('div', { className: 'form-group' }, [
        createElement('label', { className: 'form-label' }, isZh ? '导入方式' : 'Import mode'),
        optionsContainer
      ])
    ]),
    createElement('div', { className: 'modal-footer' }, [
      createElement('button', {
        className: 'btn btn-secondary',
        onClick: (e) => {
          const modal = e.target.closest('.modal-overlay');
          if (modal) modal.remove();
        }
      }, isZh ? '取消' : 'Cancel'),
      importBtn
    ])
  ]);

  showModal(content);
}