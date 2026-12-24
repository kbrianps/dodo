const word = key => chrome.i18n.getMessage(key);

chrome.runtime.onInstalled.addListener(() => chrome.contextMenus.removeAll(() => {
  chrome.contextMenus.create({ id: 'page', title: word('add'), contexts: ['page'] });
  chrome.contextMenus.create({ id: 'text', title: word('addText'), contexts: ['selection'] });
  chrome.contextMenus.create({ id: 'link', title: word('addLink'), contexts: ['link'] });
  chrome.contextMenus.create({ id: 'image', title: word('addImage'), contexts: ['image'] });
}));
chrome.contextMenus.onClicked.addListener(({ menuItemId, selectionText, linkUrl, srcUrl }) => {
  chrome.storage.session.set({ picked: { text: menuItemId === 'text' ? selectionText : '', link: menuItemId === 'link' ? linkUrl : '', image: menuItemId === 'image' ? srcUrl : '' } });
  chrome.action.openPopup();
});
