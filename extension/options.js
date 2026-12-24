import { LOCAL } from './homes.js';

const word = key => chrome.i18n.getMessage(key), field = document.getElementById('home'), said = document.getElementById('said');
document.documentElement.lang = chrome.i18n.getUILanguage();
for (const e of document.querySelectorAll('[data-word]')) e.textContent = word(e.dataset.word);
chrome.storage.local.get({ home: LOCAL }).then(kept => { field.value = kept.home; });
field.addEventListener('input', () => { said.textContent = ''; });
document.getElementById('form').addEventListener('submit', async ev => {
  ev.preventDefault();
  const url = new URL(field.value);
  if (!/^https?:$/.test(url.protocol)) { said.textContent = word('wrong'); return; }
  field.value = url.origin + url.pathname.replace(/\/*$/, '/');
  await chrome.storage.local.set({ home: field.value });
  said.textContent = word('saved');
});
