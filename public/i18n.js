import { PT } from './pt.js';
const saved = () => { try { return localStorage.getItem('dodo-lang'); } catch { return ''; } };
export const LANGS = { en: 'English', pt: 'Português' };
export const lang = saved() === 'pt' ? 'pt' : 'en';
export const locale = { en: 'en-US', pt: 'pt-BR' }[lang];
const fill = (text, values) => values ? text.replace(/\{(\w+)\}/g, (all, key) => values[key] ?? all) : text;
export const translate = (text, values, words = {}) => fill(lang === 'pt' && Object.hasOwn(words, text) ? words[text] : text.replace(/\|\w+$/, ''), values);
export const t = (text, values) => translate(text, values, PT);
