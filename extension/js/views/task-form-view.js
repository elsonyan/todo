import { VIEW_TYPES, TASK_STATUS, TASK_PRIORITY } from '../constants.js';
import { router } from '../router.js';
import { taskService } from '../services/task-service.js';
import { draftService } from '../services/draft-service.js';
import { createElement, clearElement, showToast } from '../utils/dom-utils.js';
import { validateTaskTitle, validateDescription, validateProgress, validateTags, validateDueDate } from '../services/validation-service.js';
import { formatDate, getNow } from '../utils/date-utils.js';

let currentMode = 'CREATE';
let currentTaskId = null;
let formData = {
  title: '',
  description: '',
  status: TASK_STATUS.NOT_STARTED,
  progress: 0,
  priority: TASK_PRIORITY.MEDIUM,
  dueDate: null,
  tags: []
};

export function renderTaskForm(container, mode = 'CREATE', taskId = null) {
  currentMode = mode;
  currentTaskId = taskId;
  
  clearElement(container);
  
  const header = renderHeader();
  container.appendChild(header);
  
  const form = renderForm();
  container.appendChild(form);
  
  const actions = renderActions();
  container.appendChild(actions);
  
  loadFormData();
}

function renderHeader() {
  const title = currentMode === 'CREATE' ? '新建任务' : '编辑任务';

  return createElement('div', { className: 'view-header' }, [
    createElement('button', {
      className: 'back-btn',
      onClick: () => router.goBack()
    }, [
      createElement('span', {}, '←'),
      createElement('span', {}, '返回')
    ]),
    createElement('h2', {
      className: 'view-title',
      style: { flex: 1, margin: 0, fontSize: '1rem', fontWeight: '600' }
    }, title),
    createElement('div', { className: 'view-actions' })
  ]);
}

function renderForm() {
  const form = createElement('div', { className: 'form-content' });
  
  // 任务标题
  const titleGroup = createElement('div', { className: 'form-group' }, [
    createElement('label', { className: 'form-label' }, [
      createElement('span', {}, '任务标题'),
      createElement('span', { style: { color: 'var(--danger-color)' } }, ' *')
    ]),
    createElement('input', {
      className: 'form-input',
      type: 'text',
      id: 'task-title',
      placeholder: '请输入任务标题',
      value: formData.title,
      onInput: (e) => {
        formData.title = e.target.value;
        autoSaveDraft();
      }
    })
  ]);
  form.appendChild(titleGroup);
  
  // 描述
  const descriptionGroup = createElement('div', { className: 'form-group' }, [
    createElement('label', { className: 'form-label' }, '描述'),
    createElement('textarea', {
      className: 'form-textarea',
      id: 'task-description',
      placeholder: '请输入详细描述...',
      rows: 4,
      onInput: (e) => {
        formData.description = e.target.value;
        autoSaveDraft();
      }
    })
  ]);
  form.appendChild(descriptionGroup);
  
  // 状态和优先级
  const statusPriorityRow = createElement('div', { 
    className: 'form-row',
    style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }
  }, [
    renderStatusSelect(),
    renderPrioritySelect()
  ]);
  form.appendChild(statusPriorityRow);
  
  // 进度
  const progressGroup = renderProgressInput();
  form.appendChild(progressGroup);
  
  // 截止日期
  const dueDateGroup = createElement('div', { className: 'form-group' }, [
    createElement('label', { className: 'form-label' }, '截止日期'),
    createElement('input', {
      className: 'form-input',
      type: 'date',
      id: 'task-due-date',
      value: formData.dueDate ? formatDate(formData.dueDate) : '',
      onChange: (e) => {
        formData.dueDate = e.target.value || null;
        autoSaveDraft();
      }
    })
  ]);
  form.appendChild(dueDateGroup);
  
  // 标签
  const tagsGroup = renderTagsInput();
  form.appendChild(tagsGroup);
  
  return form;
}

function renderStatusSelect() {
  const options = [
    { value: TASK_STATUS.NOT_STARTED, label: '未开始' },
    { value: TASK_STATUS.IN_PROGRESS, label: '进行中' },
    { value: TASK_STATUS.COMPLETED, label: '已完成' }
  ];
  
  const select = createElement('select', {
    className: 'form-select',
    id: 'task-status',
    onChange: (e) => {
      formData.status = e.target.value;
      if (formData.status === TASK_STATUS.COMPLETED) {
        formData.progress = 100;
        updateProgressDisplay();
      }
      autoSaveDraft();
    }
  }, options.map(opt => {
    const option = createElement('option', { value: opt.value }, opt.label);
    if (opt.value === formData.status) {
      option.selected = true;
    }
    return option;
  }));
  
  return createElement('div', { className: 'form-group' }, [
    createElement('label', { className: 'form-label' }, '状态'),
    select
  ]);
}

function renderPrioritySelect() {
  const options = [
    { value: TASK_PRIORITY.LOW, label: '低' },
    { value: TASK_PRIORITY.MEDIUM, label: '中' },
    { value: TASK_PRIORITY.HIGH, label: '高' }
  ];
  
  const select = createElement('select', {
    className: 'form-select',
    id: 'task-priority',
    onChange: (e) => {
      formData.priority = e.target.value;
      autoSaveDraft();
    }
  }, options.map(opt => {
    const option = createElement('option', { value: opt.value }, opt.label);
    if (opt.value === formData.priority) {
      option.selected = true;
    }
    return option;
  }));
  
  return createElement('div', { className: 'form-group' }, [
    createElement('label', { className: 'form-label' }, '优先级'),
    select
  ]);
}

function renderProgressInput() {
  const progressValue = createElement('span', { 
    className: 'detail-progress-value',
    id: 'progress-value'
  }, `${formData.progress}%`);
  
  const slider = createElement('input', {
    className: 'progress-slider',
    type: 'range',
    id: 'task-progress',
    min: '0',
    max: '100',
    value: formData.progress,
    onInput: (e) => {
      formData.progress = parseInt(e.target.value, 10);
      updateProgressDisplay();
      autoSaveDraft();
    }
  });
  
  const shortcuts = [0, 25, 50, 75, 100].map(value => {
    return createElement('button', {
      className: `progress-shortcut ${formData.progress === value ? 'active' : ''}`,
      type: 'button',
      onClick: () => {
        formData.progress = value;
        updateProgressDisplay();
        autoSaveDraft();
      }
    }, `${value}%`);
  });
  
  return createElement('div', { className: 'form-group' }, [
    createElement('label', { className: 'form-label' }, '进度'),
    createElement('div', { className: 'detail-progress-header' }, [
      createElement('span', { className: 'detail-progress-label' }, '进度'),
      progressValue
    ]),
    slider,
    createElement('div', { className: 'progress-shortcuts' }, shortcuts)
  ]);
}

function updateProgressDisplay() {
  const progressValue = document.getElementById('progress-value');
  const slider = document.getElementById('task-progress');
  const shortcuts = document.querySelectorAll('.progress-shortcut');
  
  if (progressValue) {
    progressValue.textContent = `${formData.progress}%`;
  }
  
  if (slider) {
    slider.value = formData.progress;
  }
  
  shortcuts.forEach(shortcut => {
    const value = parseInt(shortcut.textContent, 10);
    shortcut.classList.toggle('active', value === formData.progress);
  });
  
  // 更新状态
  if (formData.progress >= 100) {
    formData.status = TASK_STATUS.COMPLETED;
  } else if (formData.progress > 0) {
    formData.status = TASK_STATUS.IN_PROGRESS;
  } else {
    formData.status = TASK_STATUS.NOT_STARTED;
  }
  
  const statusSelect = document.getElementById('task-status');
  if (statusSelect) {
    statusSelect.value = formData.status;
  }
}

function renderTagsInput() {
  const tagsContainer = createElement('div', { 
    className: 'tags-input',
    id: 'tags-container'
  });
  
  formData.tags.forEach((tag, index) => {
    const tagElement = createElement('span', { className: 'tag-item' }, [
      createElement('span', {}, tag),
      createElement('span', {
        className: 'tag-remove',
        onClick: () => removeTag(index)
      }, '×')
    ]);
    tagsContainer.appendChild(tagElement);
  });
  
  const input = createElement('input', {
    className: 'tags-input-field',
    type: 'text',
    placeholder: formData.tags.length === 0 ? '添加标签' : '',
    onkeydown: (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addTag(e.target.value);
        e.target.value = '';
      }
    }
  });
  
  tagsContainer.appendChild(input);
  
  return createElement('div', { className: 'form-group' }, [
    createElement('label', { className: 'form-label' }, '标签（可选）'),
    tagsContainer
  ]);
}

function addTag(tagValue) {
  const result = validateTagForForm(tagValue);
  if (!result.valid) {
    showToast(result.error, 'error');
    return;
  }
  
  if (formData.tags.length >= 10) {
    showToast('每个任务最多 10 个标签', 'error');
    return;
  }
  
  if (formData.tags.includes(result.value)) {
    showToast('标签已存在', 'warning');
    return;
  }
  
  formData.tags.push(result.value);
  renderTagsInput();
  autoSaveDraft();
}

function validateTagForForm(tag) {
  if (!tag || typeof tag !== 'string') {
    return { valid: false, error: '标签不能为空' };
  }
  
  const trimmed = tag.trim();
  
  if (trimmed.length === 0) {
    return { valid: false, error: '标签不能为空' };
  }
  
  if (trimmed.length > 30) {
    return { valid: false, error: '标签不能超过 30 个字符' };
  }
  
  return { valid: true, value: trimmed };
}

function removeTag(index) {
  formData.tags.splice(index, 1);
  renderTagsInput();
  autoSaveDraft();
}

function renderActions() {
  return createElement('div', { className: 'form-actions' }, [
    createElement('button', {
      className: 'btn btn-secondary',
      onClick: () => {
        draftService.clearDraft();
        router.goBack();
      }
    }, '取消'),
    createElement('button', {
      className: 'btn btn-primary',
      onClick: saveTask
    }, '保存')
  ]);
}

async function loadFormData() {
  if (currentMode === 'EDIT' && currentTaskId) {
    try {
      const task = await taskService.getTask(currentTaskId);
      formData = {
        title: task.title,
        description: task.description,
        status: task.status,
        progress: task.progress,
        priority: task.priority,
        dueDate: task.dueDate,
        tags: [...task.tags]
      };
      updateFormFields();
    } catch (error) {
      showToast('加载任务失败', 'error');
      router.goBack();
    }
  } else {
    const draft = await draftService.getDraft();
    if (draft && draft.mode === currentMode) {
      formData = { ...formData, ...draft.formData };
      updateFormFields();
    }
  }
}

function updateFormFields() {
  const titleInput = document.getElementById('task-title');
  const descriptionInput = document.getElementById('task-description');
  const statusSelect = document.getElementById('task-status');
  const prioritySelect = document.getElementById('task-priority');
  const dueDateInput = document.getElementById('task-due-date');
  
  if (titleInput) titleInput.value = formData.title;
  if (descriptionInput) descriptionInput.value = formData.description;
  if (statusSelect) statusSelect.value = formData.status;
  if (prioritySelect) prioritySelect.value = formData.priority;
  if (dueDateInput) dueDateInput.value = formData.dueDate ? formatDate(formData.dueDate) : '';
  
  updateProgressDisplay();
  renderTagsInput();
}

function autoSaveDraft() {
  draftService.debounceSave({
    taskId: currentTaskId,
    mode: currentMode,
    formData: { ...formData }
  });
}

async function saveTask() {
  // 验证
  const titleResult = validateTaskTitle(formData.title);
  if (!titleResult.valid) {
    showToast(titleResult.error, 'error');
    return;
  }
  
  const descriptionResult = validateDescription(formData.description);
  if (!descriptionResult.valid) {
    showToast(descriptionResult.error, 'error');
    return;
  }
  
  const progressResult = validateProgress(formData.progress);
  if (!progressResult.valid) {
    showToast(progressResult.error, 'error');
    return;
  }
  
  const tagsResult = validateTags(formData.tags);
  if (!tagsResult.valid) {
    showToast(tagsResult.error, 'error');
    return;
  }
  
  const dueDateResult = validateDueDate(formData.dueDate);
  if (!dueDateResult.valid) {
    showToast(dueDateResult.error, 'error');
    return;
  }
  
  try {
    const taskData = {
      title: titleResult.value,
      description: descriptionResult.value,
      status: formData.status,
      progress: progressResult.value,
      priority: formData.priority,
      dueDate: dueDateResult.value,
      tags: tagsResult.value
    };
    
    if (currentMode === 'CREATE') {
      await taskService.createTask(taskData);
      showToast('任务创建成功', 'success');
    } else {
      await taskService.updateTask(currentTaskId, taskData);
      showToast('任务更新成功', 'success');
    }
    
    await draftService.clearDraft();
    router.navigateTo(VIEW_TYPES.TASK_DETAIL, currentMode === 'CREATE' ? null : currentTaskId);
  } catch (error) {
    showToast(error.message || '保存失败，请重试', 'error');
  }
}