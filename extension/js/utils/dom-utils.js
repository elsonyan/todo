export function createElement(tag, attrs = {}, children = []) {
  const element = document.createElement(tag);
  
  Object.entries(attrs).forEach(([key, value]) => {
    if (key === 'className') {
      element.className = value;
    } else if (key === 'style' && typeof value === 'object') {
      Object.assign(element.style, value);
    } else if (key.startsWith('on')) {
      const eventName = key.slice(2).toLowerCase();
      element.addEventListener(eventName, value);
    } else if (key === 'dataset') {
      Object.entries(value).forEach(([dataKey, dataValue]) => {
        element.dataset[dataKey] = dataValue;
      });
    } else if (key === 'innerHTML') {
      element.innerHTML = value;
    } else {
      element.setAttribute(key, value);
    }
  });
  
  if (typeof children === 'string') {
    element.textContent = children;
  } else if (Array.isArray(children)) {
    children.forEach(child => {
      if (typeof child === 'string') {
        element.appendChild(document.createTextNode(child));
      } else if (child instanceof Node) {
        element.appendChild(child);
      }
    });
  } else if (children instanceof Node) {
    element.appendChild(children);
  }
  
  return element;
}

export function clearElement(element) {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

export function showElement(element) {
  element.classList.remove('hidden');
}

export function hideElement(element) {
  element.classList.add('hidden');
}

export function toggleElement(element, show) {
  if (show) {
    showElement(element);
  } else {
    hideElement(element);
  }
}

export function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function debounce(fn, delay = 300) {
  let timeoutId;
  
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), delay);
  };
}

export function throttle(fn, limit = 100) {
  let inThrottle;
  
  return function(...args) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

export function showToast(message, type = 'info', duration = 3000) {
  const existingToast = document.querySelector('.toast');
  if (existingToast) {
    existingToast.remove();
  }
  
  const toast = createElement('div', {
    className: `toast ${type}`
  }, message);
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, duration);
}

export function showModal(content, options = {}) {
  const { onClose, className = '' } = options;
  
  const overlay = createElement('div', {
    className: 'modal-overlay',
    onClick: (e) => {
      if (e.target === overlay) {
        closeModal(overlay);
        if (onClose) onClose();
      }
    }
  });
  
  const modal = createElement('div', {
    className: `modal ${className}`
  });
  
  if (typeof content === 'string') {
    modal.innerHTML = content;
  } else if (content instanceof Node) {
    modal.appendChild(content);
  }
  
  overlay.appendChild(modal);
  document.body.appendChild(overlay);
  
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      closeModal(overlay);
      if (onClose) onClose();
      document.removeEventListener('keydown', handleKeyDown);
    }
  };
  
  document.addEventListener('keydown', handleKeyDown);
  
  return overlay;
}

export function closeModal(overlay) {
  if (overlay && overlay.parentNode) {
    overlay.remove();
  }
}

export function confirm(message, options = {}) {
  return new Promise((resolve) => {
    const { title = '确认', confirmText = '确定', cancelText = '取消', type = 'warning' } = options;
    
    const content = createElement('div', {
      className: 'confirm-modal'
    }, [
      createElement('div', { className: 'confirm-modal-icon' }, type === 'danger' ? '⚠' : '?'),
      createElement('div', { className: 'confirm-modal-title' }, title),
      createElement('div', { className: 'confirm-modal-message' }, message),
      createElement('div', { className: 'modal-footer' }, [
        createElement('button', {
          className: 'btn btn-secondary',
          onClick: () => {
            closeModal(overlay);
            resolve(false);
          }
        }, cancelText),
        createElement('button', {
          className: `btn ${type === 'danger' ? 'btn-danger' : 'btn-primary'}`,
          onClick: () => {
            closeModal(overlay);
            resolve(true);
          }
        }, confirmText)
      ])
    ]);
    
    const overlay = showModal(content, {
      onClose: () => resolve(false)
    });
  });
}