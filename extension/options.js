const HOME = 'https://dodo.kbrianps.com/app/';
const word = key => chrome.i18n.getMessage(key), field = document.getElementById('home'), said = document.getElementById('said');
document.documentElement.lang = chrome.i18n.getUILanguage();
for (const e of document.querySelectorAll('[data-word]')) e.textContent = word(e.dataset.word);
chrome.storage.local.get({ home: HOME }).then(kept => { field.value = kept.home; });
field.addEventListener('input', () => { said.textContent = ''; });
document.getElementById('form').addEventListener('submit', async ev => {
  ev.preventDefault();
  const url = new URL(field.value);
  if (!/^https?:$/.test(url.protocol)) { said.textContent = word('wrong'); return; }
  const path = url.host === 'dodo.kbrianps.com' ? '/app/' : url.pathname.replace(/\/*$/, '/');
  field.value = url.origin + path;
  await chrome.storage.local.set({ home: field.value });
  said.textContent = word('saved');
});
