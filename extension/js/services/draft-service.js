import { storageRepository } from '../repositories/storage-repository.js';
import { getNow } from '../utils/date-utils.js';

class DraftService {
  constructor() {
    this.saveTimeout = null;
    this.debounceDelay = 500;
  }
  
  async saveDraft(draft) {
    const draftData = {
      ...draft,
      savedAt: getNow()
    };
    
    await storageRepository.saveDraft(draftData);
  }
  
  async getDraft() {
    return await storageRepository.getDraft();
  }
  
  async removeDraft() {
    await storageRepository.removeDraft();
  }
  
  async hasRecoverableDraft() {
    const draft = await this.getDraft();
    return draft !== null;
  }
  
  debounceSave(draft) {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
    }
    
    this.saveTimeout = setTimeout(async () => {
      await this.saveDraft(draft);
    }, this.debounceDelay);
  }
  
  async createDraft(taskId = null, mode = 'CREATE', formData = {}) {
    const draft = {
      taskId,
      mode,
      formData: {
        title: formData.title || '',
        description: formData.description || '',
        status: formData.status || 'NOT_STARTED',
        progress: formData.progress || 0,
        priority: formData.priority || 'MEDIUM',
        dueDate: formData.dueDate || null,
        tags: formData.tags || []
      },
      savedAt: getNow()
    };
    
    await this.saveDraft(draft);
    return draft;
  }
  
  async updateDraftFormData(formData) {
    const draft = await this.getDraft();
    
    if (!draft) {
      return null;
    }
    
    const updatedDraft = {
      ...draft,
      formData: {
        ...draft.formData,
        ...formData
      },
      savedAt: getNow()
    };
    
    this.debounceSave(updatedDraft);
    return updatedDraft;
  }
  
  async clearDraft() {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
      this.saveTimeout = null;
    }
    
    await this.removeDraft();
  }
}

export const draftService = new DraftService();
export default draftService;