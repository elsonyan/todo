const messages = {
  zh: {
    app: {
      title: 'Local TaskFlow',
      description: '完全本地运行的任务管理插件'
    },
    task: {
      title: '任务',
      newTask: '新建任务',
      editTask: '编辑任务',
      taskTitle: '任务标题',
      titlePlaceholder: '请输入任务标题',
      description: '描述',
      descriptionPlaceholder: '请输入详细描述...',
      status: '状态',
      priority: '优先级',
      progress: '进度',
      dueDate: '截止日期',
      selectDate: '选择日期（可选）',
      tags: '标签（可选）',
      addTag: '添加标签',
      createdAt: '创建时间',
      updatedAt: '更新时间',
      notStarted: '未开始',
      inProgress: '进行中',
      completed: '已完成',
      low: '低',
      medium: '中',
      high: '高',
      save: '保存',
      cancel: '取消',
      delete: '删除',
      edit: '编辑',
      back: '返回',
      noTasks: '还没有任务，点击右上角新建',
      noResults: '没有找到匹配的任务',
      taskCount: '共 {count} 项任务',
      confirmDelete: '确定要删除这个任务吗？',
      confirmDeleteDescription: '删除后可以在回收站中恢复。'
    },
    comment: {
      title: '评论',
      addComment: '添加评论',
      commentPlaceholder: '输入评论内容...',
      author: '我',
      emptyComments: '暂无评论',
      confirmDelete: '确定要删除这条评论吗？'
    },
    filter: {
      all: '全部',
      inProgress: '进行中',
      completed: '已完成',
      overdue: '已逾期',
      search: '搜索任务标题或描述...'
    },
    settings: {
      title: '设置',
      general: '常规设置',
      backup: '备份与恢复',
      data: '数据管理',
      about: '关于插件',
      theme: '主题设置',
      language: '语言设置',
      defaultSort: '默认排序',
      confirmBeforeDelete: '删除前确认',
      exportData: '导出数据',
      exportDescription: '将当前所有任务和设置导出为 JSON 文件',
      importData: '导入数据',
      importDescription: '从 JSON 文件导入任务和设置',
      selectFile: '选择文件',
      noFileSelected: '未选择文件',
      mergeImport: '合并导入（保留现有数据）',
      overwriteImport: '覆盖导入（替换所有数据）',
      clearAllData: '清空全部本地数据',
      clearAllDescription: '此操作将删除所有任务、评论和设置，且无法恢复。',
      storageUsage: '存储占用情况',
      statistics: '数据统计'
    },
    backup: {
      exportTitle: '导出数据',
      exportMessage: '将导出当前所有任务和设置为 JSON 文件，文件仅保存在本地，不会上传或发送到任何地方。',
      importTitle: '导入数据',
      importMessage: '将导入任务和设置数据，请选择操作方式：',
      mergeImport: '合并导入',
      mergeDescription: '保留现有数据，新增或更新导入的数据',
      overwriteImport: '覆盖导入',
      overwriteDescription: '替换所有现有数据为导入的数据',
      confirmImport: '确定要导入数据吗？',
      importWarning: '覆盖导入将替换所有现有数据，此操作不可撤销。',
      importSuccess: '导入成功',
      importReport: '导入报告',
      newTasks: '新增任务',
      updatedTasks: '更新任务',
      skippedTasks: '跳过任务',
      conflictTasks: '冲突副本',
      newComments: '新增评论',
      updatedComments: '更新评论',
      invalidRecords: '无效记录',
      importInterrupted: '检测到上一次数据导入未正常完成。',
      recoverData: '恢复旧数据',
      keepData: '保留当前数据',
      exportCurrentData: '导出当前数据'
    },
    error: {
      taskSaveFailed: '任务保存失败，请重试。',
      commentEmpty: '评论内容不能为空。',
      taskNotFound: '没有找到该任务。',
      progressInvalid: '进度必须在 0% 到 100% 之间。',
      importFileInvalid: '备份文件格式无效，未导入任何数据。',
      schemaVersionUnsupported: '当前备份版本不受支持。',
      clearDataWarning: '本地数据清空后无法恢复，请先导出备份。',
      storageQuotaExceeded: '存储空间不足，请先导出备份并清理回收站。',
      titleRequired: '任务标题不能为空',
      titleTooLong: '任务标题不能超过 100 个字符',
      descriptionTooLong: '任务描述不能超过 5000 个字符',
      commentTooLong: '评论内容不能超过 2000 个字符',
      tagTooLong: '标签不能超过 30 个字符',
      tooManyTags: '每个任务最多 10 个标签',
      invalidDueDate: '截止日期格式无效'
    },
    date: {
      today: '今天',
      tomorrow: '明天',
      yesterday: '昨天',
      daysAgo: '{days} 天前',
      daysLater: '{days} 天后',
      overdue: '已逾期',
      dueToday: '今天到期',
      dueTomorrow: '明天到期',
      formatDate: '{year}-{month}-{day}'
    },
    about: {
      title: '关于插件',
      name: 'Local TaskFlow',
      version: '版本 {version}',
      description: '完全本地运行的任务管理插件，支持任务进度、描述和评论。',
      features: '主要功能',
      featureList: [
        '任务增删改查',
        '任务进度管理',
        '任务描述',
        '任务评论',
        '搜索与筛选',
        '数据导出与导入',
        '设置与备份',
        '完全本地存储'
      ],
      note: '所有界面均可在离线状态下使用，不依赖任何网络或服务器。'
    },
    pin: {
      pinWindow: '置顶窗口',
      unpinWindow: '取消置顶'
    }
  },
  en: {
    app: {
      title: 'Local TaskFlow',
      description: 'Fully local task management plugin'
    },
    task: {
      title: 'Task',
      newTask: 'New Task',
      editTask: 'Edit Task',
      taskTitle: 'Task Title',
      titlePlaceholder: 'Enter task title',
      description: 'Description',
      descriptionPlaceholder: 'Enter detailed description...',
      status: 'Status',
      priority: 'Priority',
      progress: 'Progress',
      dueDate: 'Due Date',
      selectDate: 'Select date (optional)',
      tags: 'Tags (optional)',
      addTag: 'Add Tag',
      createdAt: 'Created',
      updatedAt: 'Updated',
      notStarted: 'Not Started',
      inProgress: 'In Progress',
      completed: 'Completed',
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      back: 'Back',
      noTasks: 'No tasks yet, click + to create',
      noResults: 'No matching tasks found',
      taskCount: '{count} tasks total',
      confirmDelete: 'Are you sure you want to delete this task?',
      confirmDeleteDescription: 'It can be restored from the recycle bin.'
    },
    comment: {
      title: 'Comments',
      addComment: 'Add Comment',
      commentPlaceholder: 'Enter comment...',
      author: 'Me',
      emptyComments: 'No comments yet',
      confirmDelete: 'Are you sure you want to delete this comment?'
    },
    filter: {
      all: 'All',
      inProgress: 'In Progress',
      completed: 'Completed',
      overdue: 'Overdue',
      search: 'Search task title or description...'
    },
    settings: {
      title: 'Settings',
      general: 'General',
      backup: 'Backup & Restore',
      data: 'Data Management',
      about: 'About',
      theme: 'Theme',
      language: 'Language',
      defaultSort: 'Default Sort',
      confirmBeforeDelete: 'Confirm Before Delete',
      exportData: 'Export Data',
      exportDescription: 'Export all tasks and settings as JSON file',
      importData: 'Import Data',
      importDescription: 'Import tasks and settings from JSON file',
      selectFile: 'Select File',
      noFileSelected: 'No file selected',
      mergeImport: 'Merge (Keep existing data)',
      overwriteImport: 'Overwrite (Replace all data)',
      clearAllData: 'Clear All Data',
      clearAllDescription: 'This will delete all tasks, comments and settings. Cannot be undone.',
      storageUsage: 'Storage Usage',
      statistics: 'Statistics'
    },
    backup: {
      exportTitle: 'Export Data',
      exportMessage: 'Export all tasks and settings as JSON file. File stays local only.',
      importTitle: 'Import Data',
      importMessage: 'Import tasks and settings. Choose import mode:',
      mergeImport: 'Merge',
      mergeDescription: 'Keep existing data, add or update imported data',
      overwriteImport: 'Overwrite',
      overwriteDescription: 'Replace all existing data with imported data',
      confirmImport: 'Are you sure you want to import?',
      importWarning: 'Overwrite will replace all existing data. This cannot be undone.',
      importSuccess: 'Import Successful',
      importReport: 'Import Report',
      newTasks: 'New Tasks',
      updatedTasks: 'Updated Tasks',
      skippedTasks: 'Skipped Tasks',
      conflictTasks: 'Conflict Copies',
      newComments: 'New Comments',
      updatedComments: 'Updated Comments',
      invalidRecords: 'Invalid Records',
      importInterrupted: 'Previous import was interrupted.',
      recoverData: 'Recover Old Data',
      keepData: 'Keep Current Data',
      exportCurrentData: 'Export Current Data'
    },
    error: {
      taskSaveFailed: 'Failed to save task. Please try again.',
      commentEmpty: 'Comment cannot be empty.',
      taskNotFound: 'Task not found.',
      progressInvalid: 'Progress must be between 0% and 100%.',
      importFileInvalid: 'Invalid backup file format.',
      schemaVersionUnsupported: 'Unsupported backup version.',
      clearDataWarning: 'Cannot recover after clearing. Please export backup first.',
      storageQuotaExceeded: 'Storage full. Please export and clear data.',
      titleRequired: 'Task title is required',
      titleTooLong: 'Title cannot exceed 100 characters',
      descriptionTooLong: 'Description cannot exceed 5000 characters',
      commentTooLong: 'Comment cannot exceed 2000 characters',
      tagTooLong: 'Tag cannot exceed 30 characters',
      tooManyTags: 'Maximum 10 tags per task',
      invalidDueDate: 'Invalid due date'
    },
    date: {
      today: 'Today',
      tomorrow: 'Tomorrow',
      yesterday: 'Yesterday',
      daysAgo: '{days} days ago',
      daysLater: 'in {days} days',
      overdue: 'Overdue',
      dueToday: 'Due today',
      dueTomorrow: 'Due tomorrow',
      formatDate: '{month}/{day}/{year}'
    },
    about: {
      title: 'About',
      name: 'Local TaskFlow',
      version: 'Version {version}',
      description: 'Fully local task management plugin with progress, description and comments.',
      features: 'Features',
      featureList: [
        'Task CRUD operations',
        'Progress management',
        'Task descriptions',
        'Task comments',
        'Search and filter',
        'Data export/import',
        'Settings and backup',
        'Fully local storage'
      ],
      note: 'All features work offline without any network or server.'
    },
    pin: {
      pinWindow: 'Pin Window',
      unpinWindow: 'Unpin Window'
    }
  }
};

let currentLang = 'zh';

function getNestedValue(obj, path) {
  return path.split('.').reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : null;
  }, obj);
}

export function setLanguage(lang) {
  if (lang === 'zh' || lang === 'en') {
    currentLang = lang;
    localStorage.setItem('taskflow-language', lang);
  }
}

export function getLanguage() {
  const saved = localStorage.getItem('taskflow-language');
  if (saved && (saved === 'zh' || saved === 'en')) {
    currentLang = saved;
  }
  return currentLang;
}

export function t(key, params = {}) {
  const value = getNestedValue(messages[currentLang], key);

  if (value === null) {
    // Fallback to Chinese
    const fallback = getNestedValue(messages.zh, key);
    if (fallback === null) {
      console.warn(`Translation not found: ${key}`);
      return key;
    }
    return formatValue(fallback, params);
  }

  return formatValue(value, params);
}

function formatValue(value, params) {
  if (typeof value === 'string') {
    return Object.entries(params).reduce((result, [param, val]) => {
      return result.replace(`{${param}}`, val);
    }, value);
  }

  if (Array.isArray(value)) {
    return value;
  }

  return value;
}

export function getLangLabel() {
  return currentLang === 'zh' ? '中文' : 'English';
}

export function toggleLanguage() {
  const newLang = currentLang === 'zh' ? 'en' : 'zh';
  setLanguage(newLang);
  return newLang;
}

export default messages;