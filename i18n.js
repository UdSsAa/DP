// 界面语言：设置里选的语言优先，"auto" 跟随浏览器，其他语言用英文
let MSG = {};
let loadedCode = '';
async function loadLang() {
  const { lang = 'auto' } = await chrome.storage.local.get('lang');
  let code = lang;
  if (code === 'auto') {
    const ui = chrome.i18n.getUILanguage().toLowerCase();
    code = ui.startsWith('zh') ? 'zh_CN' : ui.startsWith('ru') ? 'ru' : ui.startsWith('fa') ? 'fa' : 'en';
  }
  if (code === loadedCode) return;
  MSG = await (await fetch(chrome.runtime.getURL(`_locales/${code}/messages.json`))).json();
  loadedCode = code;
}
const t = k => MSG[k]?.message || k;
