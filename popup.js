const $ = id => document.getElementById(id);
async function applyLang() {
  await loadLang();
  document.documentElement.dir = t('dir');
  document.querySelectorAll('[data-i]').forEach(e => e.textContent = t(e.dataset.i));
}
const activeTab = async () => (await chrome.tabs.query({ active: true, currentWindow: true }))[0];

async function show() {
  const tab = await activeTab();
  if (!tab) return;
  const r = await chrome.runtime.sendMessage({ tabId: tab.id });
  if (!r) return;
  $('title').textContent = t(r.kind);
  $('head').style.setProperty('--c', r.color || '#6e7781');
  $('host').textContent = r.host || '';
  $('reload').hidden = r.kind === 'skip';
  const lines = [];
  if (r.message) lines.push(r.message);
  if (r.chain) lines.push(t('chain') + r.chain, t('rule') + r.rule, t('source') + r.source);
  if (r.cached) lines.push(t('cached') + new Date(r.time).toLocaleTimeString());
  if (r.kind === 'none') lines.push(t('noneHint'));
  $('info').replaceChildren(...lines.map(txt => Object.assign(document.createElement('p'), { textContent: txt })));
}

let reloadTimer;
$('reload').onclick = async () => {
  const tab = await activeTab();
  if (!tab) return;
  clearTimeout(reloadTimer);
  $('title').textContent = t('loading');
  $('info').replaceChildren();
  await chrome.runtime.sendMessage({ action: 'clearHost', url: tab.url });
  await chrome.tabs.reload(tab.id, { bypassCache: true });
  reloadTimer = setTimeout(show, 2000);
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
  try {
    if (!form.api) throw new Error(t('noApi'));
    form.api = new URL(/^https?:\/\//i.test(form.api) ? form.api : 'http://' + form.api).href
      .replace(/[?#].*$/, '').replace(/\/(ui(\/.*)?)?$/, '');
    $('api').value = form.api;
  } catch (e) {
    $('saved').style.color = 'var(--err)';
    $('saved').textContent = e.message;
    return;
  }
  await chrome.storage.local.set(form);
  await chrome.storage.local.remove('draft');
  await chrome.storage.session.clear();
  const res = await chrome.runtime.sendMessage({ action: 'test', api: form.api, secret: form.secret });
  const error = res?.ok ? '' : t('cantConnect') + (res?.error || 'Unknown error');
  $('saved').style.color = error ? 'var(--err)' : 'var(--ok)';
  $('saved').textContent = error ? t('savedBut') + error : '✓ ' + t('saved');
  show();
};

// 版本号与更新检查（每 6 小时最多一次）
const version = chrome.runtime.getManifest().version;
const newer = (a, b) => {
  const pa = a.split('-')[0].split('.').map(Number);
  const pb = b.split('-')[0].split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0;
  }
  return !a.includes('-') && b.includes('-');
};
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
