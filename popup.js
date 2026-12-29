const $ = id => document.getElementById(id);
const COLOR = {
  direct: '#1a7f37', proxy: '#1f6feb', mixed: '#9a6700', reject: '#cf222e',
  none: '#6e7781', error: '#cf222e', skip: '#6e7781'
};
async function applyLang() {
  await loadLang();
  document.documentElement.dir = t('dir');
  document.querySelectorAll('[data-i]').forEach(e => e.textContent = t(e.dataset.i));
}
const activeTab = async () => (await chrome.tabs.query({ active: true, currentWindow: true }))[0];

async function show() {
  const tab = await activeTab();
  const r = await chrome.runtime.sendMessage({ tabId: tab.id });
  if (!r) return;
  const color = COLOR[r.kind];
  $('title').textContent = t(r.kind);
  $('head').style.setProperty('--c', color);
  $('host').textContent = r.host || '';
  const lines = [];
  if (r.message) lines.push(r.message);
  if (r.chain) lines.push(t('chain') + r.chain, t('rule') + r.rule, t('source') + r.source);
  if (r.cached) lines.push(t('cached') + new Date(r.time).toLocaleTimeString());
  if (r.kind === 'none') lines.push(t('noneHint'));
  $('info').replaceChildren(...lines.map(t => Object.assign(document.createElement('p'), { textContent: t })));
}

$('reload').onclick = async () => {
  const tab = await activeTab();
  if (/^https?:/.test(tab.url || '')) await chrome.storage.session.remove('h:' + new URL(tab.url).hostname.replace(/^\[|\]$/g, ''));
  await chrome.tabs.reload(tab.id, { bypassCache: true });
  setTimeout(show, 2000);
};

// 输入时只存草稿：弹窗关闭也不丢，也不会把密钥发给没输完的地址
const FIELDS = ['api', 'secret', 'myip'];
const readForm = () => Object.fromEntries(FIELDS.map(k => [k, $(k).value.trim()]));
FIELDS.forEach(k => $(k).oninput = () => {
  $('saved').textContent = '';
  chrome.storage.local.set({ draft: readForm() });
});

$('save').onclick = async () => {
  const form = readForm();
  let error = '';
  try {
    if (!form.api) throw new Error(t('noApi'));
    form.api = new URL(/^https?:\/\//i.test(form.api) ? form.api : 'http://' + form.api).href
      .replace(/[?#].*$/, '').replace(/\/(ui(\/.*)?)?$/, '');
    $('api').value = form.api;
  } catch (e) { error = e.message; }
  await chrome.storage.local.set(form);
  await chrome.storage.local.remove('draft');
  await chrome.storage.session.clear();
  if (!error) {
    try {
      const res = await fetch(form.api + '/connections', {
        headers: form.secret ? { Authorization: 'Bearer ' + form.secret } : {},
        cache: 'no-store', signal: AbortSignal.timeout(3000)
      });
      if (!res.ok) throw new Error(res.status === 401 ? t('badKey') : 'HTTP ' + res.status);
      if (!Array.isArray((await res.json()).connections ?? [])) throw new Error('Clash API?');
    } catch (e) { error = t('cantConnect') + e.message; }
  }
  $('saved').style.color = error ? '#cf222e' : '#1a7f37';
  $('saved').textContent = error ? t('savedBut') + error : '✓ ' + t('saved');
  show();
};

// 版本号与更新检查（每 6 小时最多一次）
const version = chrome.runtime.getManifest().version;
const newer = (a, b) => a.localeCompare(b, undefined, { numeric: true }) > 0;
async function checkUpdate() {
  $('version').textContent = 'v' + version;
  let { release } = await chrome.storage.local.get('release');
  if (!release || Date.now() - release.time > 6 * 3600e3) {
    try {
      const res = await fetch('https://api.github.com/repos/YGGYDW/DP/releases/latest', { signal: AbortSignal.timeout(5000) });
      if (!res.ok) return;
      release = { time: Date.now(), tag: String((await res.json()).tag_name || '').replace(/^v/i, '') };
      await chrome.storage.local.set({ release });
    } catch { return; }
  }
  $('update').hidden = !newer(release.tag, version);
}
checkUpdate();

$('lang').onchange = async () => {
  await chrome.storage.local.set({ lang: $('lang').value });
  await applyLang();
  $('saved').textContent = '';
  show();
};
chrome.storage.local.get([...FIELDS, 'lang', 'draft']).then(async s => {
  for (const k of FIELDS) $(k).value = (s.draft || s)[k] || '';
  $('lang').value = s.lang || 'auto';
  $('settings').open = !s.api || !!s.draft;
  await applyLang();
  $('title').textContent = t('loading');
  show();
});

addEventListener('load', () => setTimeout(() => { document.querySelector('#repo img').src = 'https://github.com/github.png?size=44'; }, 100));
