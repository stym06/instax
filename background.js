// Only a fresh install introduces Reels. Updates preserve discovery state.
chrome.runtime.onInstalled.addListener(({reason}) => {
  if (reason === 'install') chrome.storage.local.set({reelsDiscovered: false});
});
