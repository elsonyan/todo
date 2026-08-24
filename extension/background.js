// Local TaskFlow - Background Script

// 当点击扩展图标时，打开 Side Panel
chrome.action.onClicked.addListener(async (tab) => {
  try {
    await chrome.sidePanel.open({ windowId: tab.windowId });
  } catch (error) {
    console.error('Failed to open side panel:', error);
  }
});

console.log('Local TaskFlow background script loaded');