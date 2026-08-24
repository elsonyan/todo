import { VIEW_TYPES } from './constants.js';

class Router {
  constructor() {
    this.currentView = {
      type: VIEW_TYPES.TASK_LIST,
      taskId: null
    };
    this.listeners = [];
  }
  
  onChange(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }
  
  notifyListeners() {
    this.listeners.forEach(listener => listener(this.currentView));
  }
  
  navigateTo(type, taskId = null) {
    this.currentView = { type, taskId };
    this.notifyListeners();
  }
  
  goBack() {
    this.navigateTo(VIEW_TYPES.TASK_LIST);
  }
  
  getCurrentView() {
    return { ...this.currentView };
  }
  
  isView(type) {
    return this.currentView.type === type;
  }
  
  getTaskId() {
    return this.currentView.taskId;
  }
}

export const router = new Router();
export default router;