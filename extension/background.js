const HOME = 'https://dodo.kbrianps.com/app/';
const word = key => chrome.i18n.getMessage(key);
const home = async () => (await chrome.storage.local.get({ home: HOME })).home;
const web = url => /^https?:/.test(url || '') ? url : '';

const add = async (title, notes) => {
  const what = new URLSearchParams({ quick: '1', title: title.trim().slice(0, 200), notes: notes.filter(Boolean).join('\n\n').slice(0, 5000) });
  await chrome.windows.create({ url: `${await home()}#add?${what}`, type: 'popup', width: 560, height: 720 });
};

chrome.runtime.onInstalled.addListener(() => chrome.contextMenus.removeAll(() => {
  chrome.contextMenus.create({ id: 'page', title: word('add'), contexts: ['page'] });
  chrome.contextMenus.create({ id: 'text', title: word('addText'), contexts: ['selection'] });
  chrome.contextMenus.create({ id: 'link', title: word('addLink'), contexts: ['link'] });
  chrome.contextMenus.create({ id: 'today', title: word('today'), contexts: ['action'] });
}));
chrome.action.onClicked.addListener(tab => add(tab.title || '', [web(tab.url)]));
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const text = info.selectionText?.trim() || '', page = web(info.pageUrl || tab?.url);
  if (info.menuItemId === 'today') chrome.tabs.create({ url: `${await home()}#go=today` });
  else if (info.menuItemId === 'link') add(info.linkText || text || info.linkUrl, [web(info.linkUrl)]);
  else if (info.menuItemId === 'text') add(text.split('\n')[0], [text.length > 200 || text.includes('\n') ? text : '', page]);
  else add(tab?.title || '', [page]);
});
