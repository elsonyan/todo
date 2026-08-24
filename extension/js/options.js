import { storageRepository } from './repositories/storage-repository.js';
import { taskService } from './services/task-service.js';
import { backupService } from './services/backup-service.js';
import { statisticsService } from './services/statistics-service.js';
import { createElement, clearElement, showToast, confirm, showModal, closeModal } from './utils/dom-utils.js';
import { t, setLanguage, getLanguage } from './i18n.js';

class OptionsApp {
  constructor() {
    this.container = document.getElementById('app');
    this.currentSection = 'general';
    this.settings = null;
  }

  async init() {
    try {
      await storageRepository.initialize();
      this.settings = await storageRepository.getSettings();

      // 初始化语言设置
      if (this.settings.language) {
        setLanguage(this.settings.language);
      }

      await this.checkImportInterrupted();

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
    clearElement(this.container);
    
    const sidebar = this.renderSidebar();
    this.container.appendChild(sidebar);
    
    const mainContent = createElement('div', { className: 'main-content', id: 'main-content' });
    this.container.appendChild(mainContent);
    
    this.renderSection();
  }
  
  renderSidebar() {
    const sections = [
      { id: 'general', label: t('settings.general'), icon: '⚙️' },
      { id: 'backup', label: t('settings.backup'), icon: '📥' },
      { id: 'data', label: t('settings.data'), icon: '📊' },
      { id: 'about', label: t('settings.about'), icon: 'ℹ️' }
    ];

    const navItems = sections.map(section => {
      return createElement('div', {
        className: `sidebar-nav-item ${this.currentSection === section.id ? 'active' : ''}`,
        onClick: () => {
          this.currentSection = section.id;
          this.updateSidebarActive();
          this.renderSection();
        }
      }, [
        createElement('span', {}, section.icon),
        createElement('span', {}, section.label)
      ]);
    });
    
    return createElement('div', { className: 'sidebar' }, [
      createElement('div', { className: 'sidebar-title' }, 'Local TaskFlow'),
      createElement('div', { className: 'sidebar-nav' }, navItems)
    ]);
  }
  
  updateSidebarActive() {
    const navItems = document.querySelectorAll('.sidebar-nav-item');
    navItems.forEach((item, index) => {
      const sections = ['general', 'backup', 'data', 'about'];
      item.classList.toggle('active', sections[index] === this.currentSection);
    });
  }
  
  async renderSection() {
    const mainContent = document.getElementById('main-content');
    if (!mainContent) return;
    
    clearElement(mainContent);
    
    switch (this.currentSection) {
      case 'general':
        await this.renderGeneralSection(mainContent);
        break;
      case 'backup':
        await this.renderBackupSection(mainContent);
        break;
      case 'data':
        await this.renderDataSection(mainContent);
        break;
      case 'about':
        this.renderAboutSection(mainContent);
        break;
    }
  }
  
  async renderGeneralSection(container) {
    const header = createElement('div', { className: 'page-header' }, [
      createElement('h1', { className: 'page-title' }, t('settings.general')),
      createElement('p', { className: 'page-description' }, t('settings.general') + ': ' + t('settings.theme') + ', ' + t('settings.language'))
    ]);
    container.appendChild(header);

    const settingsGroup = createElement('div', { className: 'settings-group' });

    // 语言设置
    const langItem = createElement('div', { className: 'settings-item' }, [
      createElement('div', { className: 'settings-item-info' }, [
        createElement('div', { className: 'settings-item-label' }, t('settings.language')),
        createElement('div', { className: 'settings-item-description' }, getLanguage() === 'zh' ? '切换界面语言 / Switch language' : '切换界面语言 / Switch language')
      ]),
      createElement('div', { className: 'settings-item-control' }, [
        this.createSelect('language', [
          { value: 'zh', label: '中文' },
          { value: 'en', label: 'English' }
        ], this.settings.language || 'zh', async (value) => {
          this.settings.language = value;
          setLanguage(value);
          await this.saveSettings();
          this.render();
        })
      ])
    ]);
    settingsGroup.appendChild(langItem);

    // 主题设置
    const themeItem = createElement('div', { className: 'settings-item' }, [
      createElement('div', { className: 'settings-item-info' }, [
        createElement('div', { className: 'settings-item-label' }, t('settings.theme')),
        createElement('div', { className: 'settings-item-description' }, getLanguage() === 'zh' ? '选择界面主题' : 'Select interface theme')
      ]),
      createElement('div', { className: 'settings-item-control' }, [
        this.createSelect('theme', [
          { value: 'SYSTEM', label: getLanguage() === 'zh' ? '跟随系统' : 'System' },
          { value: 'LIGHT', label: getLanguage() === 'zh' ? '浅色' : 'Light' },
          { value: 'DARK', label: getLanguage() === 'zh' ? '深色' : 'Dark' }
        ], this.settings.theme, async (value) => {
          this.settings.theme = value;
          await this.saveSettings();
        })
      ])
    ]);
    settingsGroup.appendChild(themeItem);

    // 默认排序
    const sortItem = createElement('div', { className: 'settings-item' }, [
      createElement('div', { className: 'settings-item-info' }, [
        createElement('div', { className: 'settings-item-label' }, t('settings.defaultSort')),
        createElement('div', { className: 'settings-item-description' }, getLanguage() === 'zh' ? '选择任务列表的默认排序方式' : 'Select default sort order')
      ]),
      createElement('div', { className: 'settings-item-control' }, [
        this.createSelect('defaultSort', [
          { value: 'UPDATED_AT_DESC', label: getLanguage() === 'zh' ? '最近修改' : 'Recently Updated' },
          { value: 'CREATED_AT_DESC', label: getLanguage() === 'zh' ? '最新创建' : 'Newest First' },
          { value: 'CREATED_AT_ASC', label: getLanguage() === 'zh' ? '最早创建' : 'Oldest First' },
          { value: 'DUE_DATE_ASC', label: getLanguage() === 'zh' ? '截止日期（早到晚）' : 'Due Date (Earliest)' },
          { value: 'DUE_DATE_DESC', label: getLanguage() === 'zh' ? '截止日期（晚到早）' : 'Due Date (Latest)' },
          { value: 'PRIORITY_DESC', label: getLanguage() === 'zh' ? '优先级（高到低）' : 'Priority (High to Low)' },
          { value: 'PRIORITY_ASC', label: getLanguage() === 'zh' ? '优先级（低到高）' : 'Priority (Low to High)' }
        ], this.settings.defaultSort, async (value) => {
          this.settings.defaultSort = value;
          await this.saveSettings();
        })
      ])
    ]);
    settingsGroup.appendChild(sortItem);

    // 删除前确认
    const confirmItem = createElement('div', { className: 'settings-item' }, [
      createElement('div', { className: 'settings-item-info' }, [
        createElement('div', { className: 'settings-item-label' }, t('settings.confirmBeforeDelete')),
        createElement('div', { className: 'settings-item-description' }, getLanguage() === 'zh' ? '删除任务前显示确认对话框' : 'Show confirmation before deleting')
      ]),
      createElement('div', { className: 'settings-item-control' }, [
        this.createToggle('confirmBeforeDelete', this.settings.confirmBeforeDelete, async (value) => {
          this.settings.confirmBeforeDelete = value;
          await this.saveSettings();
        })
      ])
    ]);
    settingsGroup.appendChild(confirmItem);

    container.appendChild(settingsGroup);
  }
  
  async renderBackupSection(container) {
    const header = createElement('div', { className: 'page-header' }, [
      createElement('h1', { className: 'page-title' }, '备份与恢复'),
      createElement('p', { className: 'page-description' }, '导出和导入任务数据')
    ]);
    container.appendChild(header);
    
    const backupSection = createElement('div', { className: 'backup-section' });
    
    // 导出数据
    const exportGroup = createElement('div', { className: 'backup-group' }, [
      createElement('div', { className: 'backup-group-title' }, '导出数据'),
      createElement('div', { className: 'backup-group-description' }, '将当前所有任务和设置导出为 JSON 文件'),
      createElement('div', { className: 'backup-actions' }, [
        createElement('button', {
          className: 'btn btn-primary',
          onClick: () => this.showExportModal()
        }, '导出数据')
      ])
    ]);
    backupSection.appendChild(exportGroup);
    
    // 导入数据
    const importGroup = createElement('div', { className: 'backup-group' }, [
      createElement('div', { className: 'backup-group-title' }, '导入数据'),
      createElement('div', { className: 'backup-group-description' }, '从 JSON 文件导入任务和设置'),
      this.renderImportForm()
    ]);
    backupSection.appendChild(importGroup);
    
    container.appendChild(backupSection);
  }
  
  renderImportForm() {
    const fileInput = createElement('input', {
      className: 'file-input',
      type: 'file',
      accept: '.json',
      id: 'import-file-input',
      onChange: (e) => this.handleFileSelect(e)
    });
    
    const fileLabel = createElement('label', { 
      className: 'file-input-label',
      htmlFor: 'import-file-input'
    }, [
      createElement('span', {}, '选择文件'),
      createElement('span', { className: 'file-input-name', id: 'file-name' }, '未选择文件')
    ]);
    
    const mergeOption = createElement('label', { className: 'import-option selected' }, [
      createElement('input', {
        className: 'import-option-radio',
        type: 'radio',
        name: 'import-mode',
        value: 'merge',
        checked: true
      }),
      createElement('div', { className: 'import-option-content' }, [
        createElement('div', { className: 'import-option-title' }, '合并导入（保留现有数据）'),
        createElement('div', { className: 'import-option-description' }, '新增或更新导入的数据，保留现有数据')
      ])
    ]);
    
    const overwriteOption = createElement('label', { className: 'import-option' }, [
      createElement('input', {
        className: 'import-option-radio',
        type: 'radio',
        name: 'import-mode',
        value: 'overwrite'
      }),
      createElement('div', { className: 'import-option-content' }, [
        createElement('div', { className: 'import-option-title' }, '覆盖导入（替换所有数据）'),
        createElement('div', { className: 'import-option-description' }, '替换所有现有数据为导入的数据')
      ])
    ]);
    
    const importBtn = createElement('button', {
      className: 'btn btn-primary',
      id: 'import-btn',
      disabled: true,
      onClick: () => this.handleImport()
    }, '导入数据');
    
    return createElement('div', {}, [
      createElement('div', { style: { display: 'flex', gap: '0.75rem', alignItems: 'center' } }, [
        fileInput,
        fileLabel,
        importBtn
      ]),
      createElement('div', { className: 'import-options' }, [
        mergeOption,
        overwriteOption
      ])
    ]);
  }
  
  handleFileSelect(e) {
    const file = e.target.files[0];
    const fileName = document.getElementById('file-name');
    const importBtn = document.getElementById('import-btn');
    
    if (file) {
      fileName.textContent = file.name;
      importBtn.disabled = false;
    } else {
      fileName.textContent = '未选择文件';
      importBtn.disabled = true;
    }
  }
  
  async handleImport() {
    const fileInput = document.getElementById('import-file-input');
    const file = fileInput.files[0];
    
    if (!file) {
      showToast('请选择要导入的文件', 'error');
      return;
    }
    
    const mode = document.querySelector('input[name="import-mode"]:checked').value;
    
    if (mode === 'overwrite') {
      const confirmed = await confirm('覆盖导入将替换所有现有数据，此操作不可撤销。确定要继续吗？', {
        title: '覆盖导入',
        confirmText: '继续导入',
        type: 'danger'
      });
      
      if (!confirmed) return;
    }
    
    try {
      showToast('正在导入数据...', 'info');
      
      const data = await backupService.validateImportFile(file);
      const result = await backupService.importFromJson(data, mode);
      
      this.showImportReport(result);
    } catch (error) {
      showToast(error.message || '导入失败', 'error');
    }
  }
  
  showImportReport(result) {
    const content = createElement('div', { className: 'import-modal' }, [
      createElement('div', { className: 'import-modal-icon' }, '✅'),
      createElement('div', { className: 'export-modal-title' }, '导入完成'),
      createElement('div', { className: 'import-report' }, [
        this.createReportItem('新增任务', result.newTasks),
        this.createReportItem('更新任务', result.updatedTasks),
        this.createReportItem('跳过任务', result.skippedTasks),
        this.createReportItem('冲突副本', result.conflictTasks),
        this.createReportItem('新增评论', result.newComments),
        this.createReportItem('更新评论', result.updatedComments),
        this.createReportItem('无效记录', result.invalidRecords)
      ]),
      createElement('div', { className: 'modal-footer' }, [
        createElement('button', {
          className: 'btn btn-primary',
          onClick: (e) => {
            const modal = e.target.closest('.modal-overlay');
            if (modal) modal.remove();
            window.location.reload();
          }
        }, '确定')
      ])
    ]);
    
    showModal(content);
  }
  
  createReportItem(label, value) {
    return createElement('div', { className: 'import-report-item' }, [
      createElement('span', { className: 'import-report-label' }, label),
      createElement('span', { className: 'import-report-value' }, String(value))
    ]);
  }
  
  showExportModal() {
    const defaultFilename = backupService.generateDefaultFilename();
    
    const filenameInput = createElement('input', {
      className: 'export-modal-filename',
      type: 'text',
      value: defaultFilename,
      id: 'export-filename'
    });
    
    const content = createElement('div', { className: 'export-modal' }, [
      createElement('div', { className: 'export-modal-icon' }, '📤'),
      createElement('div', { className: 'export-modal-title' }, '导出数据'),
      createElement('div', { className: 'export-modal-message' }, '将导出当前所有任务和设置为 JSON 文件，文件仅保存在本地，不会上传或发送到任何地方。'),
      createElement('div', { className: 'form-group' }, [
        createElement('label', { className: 'form-label' }, '文件名'),
        filenameInput
      ]),
      createElement('div', { className: 'modal-footer' }, [
        createElement('button', {
          className: 'btn btn-secondary',
          onClick: (e) => {
            const modal = e.target.closest('.modal-overlay');
            if (modal) modal.remove();
          }
        }, '取消'),
        createElement('button', {
          className: 'btn btn-primary',
          onClick: async () => {
            const filename = filenameInput.value.trim() || defaultFilename;
            await this.handleExport(filename);
            const modal = document.querySelector('.modal-overlay');
            if (modal) modal.remove();
          }
        }, '导出')
      ])
    ]);
    
    showModal(content);
  }
  
  async handleExport(filename) {
    try {
      await backupService.downloadJson(filename);
      showToast('导出成功', 'success');
    } catch (error) {
      showToast(error.message || '导出失败', 'error');
    }
  }
  
  async renderDataSection(container) {
    const header = createElement('div', { className: 'page-header' }, [
      createElement('h1', { className: 'page-title' }, '数据管理'),
      createElement('p', { className: 'page-description' }, '查看数据统计和管理存储')
    ]);
    container.appendChild(header);
    
    // 数据统计
    const stats = await statisticsService.getDetailedStatistics();
    
    const statisticsSection = createElement('div', { className: 'settings-section' }, [
      createElement('h2', { className: 'settings-section-title' }, '数据统计'),
      this.renderStatisticsGrid(stats.tasks)
    ]);
    container.appendChild(statisticsSection);
    
    // 存储占用
    const storageSection = createElement('div', { className: 'settings-section' }, [
      createElement('h2', { className: 'settings-section-title' }, '存储占用情况'),
      this.renderStorageInfo(stats.storage)
    ]);
    container.appendChild(storageSection);
    
    // 危险操作
    const dangerSection = createElement('div', { className: 'settings-section' }, [
      createElement('h2', { className: 'settings-section-title' }, '危险操作'),
      this.renderDangerZone()
    ]);
    container.appendChild(dangerSection);
  }
  
  renderStatisticsGrid(taskStats) {
    const cards = [
      { value: taskStats.total, label: '总任务数' },
      { value: taskStats.completed, label: '已完成' },
      { value: taskStats.inProgress, label: '进行中' },
      { value: taskStats.overdue, label: '已逾期' }
    ];
    
    const cardElements = cards.map(card => {
      return createElement('div', { className: 'statistic-card' }, [
        createElement('div', { className: 'statistic-value' }, String(card.value)),
        createElement('div', { className: 'statistic-label' }, card.label)
      ]);
    });
    
    return createElement('div', { className: 'statistics-grid' }, cardElements);
  }
  
  renderStorageInfo(storageStats) {
    const barClass = storageStats.status === 'danger' || storageStats.status === 'block' 
      ? 'danger' 
      : storageStats.status === 'warning' ? 'warning' : '';
    
    return createElement('div', { className: 'storage-info' }, [
      createElement('div', { className: 'storage-bar' }, [
        createElement('div', {
          className: `storage-bar-fill ${barClass}`,
          style: { width: storageStats.percentFormatted }
        })
      ]),
      createElement('div', { className: 'storage-text' }, [
        createElement('span', {}, `已使用 ${storageStats.usedFormatted}`),
        createElement('span', {}, `${storageStats.percentFormatted} / ${storageStats.limitFormatted}`)
      ])
    ]);
  }
  
  renderDangerZone() {
    return createElement('div', { className: 'danger-zone' }, [
      createElement('div', { className: 'danger-zone-title' }, '清空全部本地数据'),
      createElement('div', { className: 'danger-zone-description' }, '此操作将删除所有任务、评论和设置，且无法恢复。'),
      createElement('button', {
        className: 'btn btn-danger',
        onClick: () => this.handleClearAllData()
      }, '清空全部数据')
    ]);
  }
  
  async handleClearAllData() {
    const confirmed = await confirm('本地数据清空后无法恢复，请先导出备份。确定要继续吗？', {
      title: '清空全部数据',
      confirmText: '清空',
      type: 'danger'
    });
    
    if (confirmed) {
      try {
        await storageRepository.clearAll();
        showToast('数据已清空', 'success');
        window.location.reload();
      } catch (error) {
        showToast('清空失败', 'error');
      }
    }
  }
  
  renderAboutSection(container) {
    const header = createElement('div', { className: 'page-header' }, [
      createElement('h1', { className: 'page-title' }, '关于插件'),
      createElement('p', { className: 'page-description' }, '插件信息和功能说明')
    ]);
    container.appendChild(header);
    
    const features = [
      '任务增删改查',
      '任务进度管理',
      '任务描述',
      '任务评论',
      '搜索与筛选',
      '数据导出与导入',
      '设置与备份',
      '完全本地存储'
    ];
    
    const aboutContent = createElement('div', { className: 'settings-section' }, [
      createElement('div', { className: 'card' }, [
        createElement('h2', { style: { marginBottom: '0.5rem' } }, 'Local TaskFlow'),
        createElement('p', { style: { color: 'var(--text-secondary)', marginBottom: '1rem' } }, '版本 1.0.0'),
        createElement('p', { style: { marginBottom: '1rem' } }, '完全本地运行的任务管理插件，支持任务进度、描述和评论。'),
        createElement('h3', { style: { marginBottom: '0.5rem' } }, '主要功能'),
        createElement('ul', { style: { paddingLeft: '1.5rem', marginBottom: '1rem' } }, 
          features.map(f => createElement('li', { style: { marginBottom: '0.25rem' } }, f))
        ),
        createElement('p', { 
          style: { 
            padding: '0.75rem', 
            backgroundColor: 'var(--bg-secondary)', 
            borderRadius: 'var(--radius-md)',
            fontSize: '0.875rem',
            color: 'var(--text-secondary)' 
          } 
        }, '所有界面均可在离线状态下使用，不依赖任何网络或服务器。')
      ])
    ]);
    
    container.appendChild(aboutContent);
  }
  
  createSelect(name, options, value, onChange) {
    const select = createElement('select', {
      className: 'form-select',
      onChange: (e) => onChange(e.target.value)
    }, options.map(opt => {
      const option = createElement('option', { value: opt.value }, opt.label);
      if (opt.value === value) {
        option.selected = true;
      }
      return option;
    }));
    
    return select;
  }
  
  createToggle(name, value, onChange) {
    const toggle = createElement('input', {
      type: 'checkbox',
      checked: value,
      style: { width: '40px', height: '20px', cursor: 'pointer' },
      onChange: (e) => onChange(e.target.checked)
    });
    
    return toggle;
  }
  
  async saveSettings() {
    try {
      await storageRepository.saveSettings(this.settings);
      showToast('设置已保存', 'success');
    } catch (error) {
      showToast('保存失败', 'error');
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

const app = new OptionsApp();
app.init();