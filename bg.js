if (typeof importScripts === 'function') importScripts('i18n.js');
const STYLE = {
  direct: ['gD', '#1a7f37'], proxy: ['gP', '#1f6feb'], mixed: ['gM', '#9a6700'],
  reject: ['gR', '#cf222e'], none: [null, '#6e7781'], error: [null, '#cf222e']
};
const DEFAULT_ICON = { 16: '/icons/16.png', 32: '/icons/32.png' };

// 整个图标就是状态：彩色底 + 大号白字，不再叠加角标
function draw(glyph, color) {
  const out = {};
  for (const n of [16, 32, 48]) {
    const g = new OffscreenCanvas(n, n).getContext('2d');
    g.fillStyle = color;
    g.beginPath();
    g.roundRect(0, 0, n, n, n * 0.2);
    g.fill();
    g.fillStyle = '#fff';
    g.font = `bold ${Math.round(n * 0.8)}px system-ui, sans-serif`;
    g.textAlign = 'center';
    const m = g.measureText(glyph);
    g.fillText(glyph, n / 2, (n + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    out[n] = g.getImageData(0, 0, n, n);
  }
  return out;
}

const kindOf = c => {
  const out = (c.chains && c.chains[0]) || '';
  if (/^DIRECT$/i.test(out)) return 'direct';
  if (/^REJECT/i.test(out)) return 'reject';
  return 'proxy';
};

async function check(tabId) {
  await loadLang();
  let tab;
  try { tab = await chrome.tabs.get(tabId); } catch { return null; }
  if (!/^https?:/.test(tab.url || '')) {
    await chrome.action.setIcon({ tabId, path: DEFAULT_ICON });
    return { kind: 'skip' };
  }
  const host = new URL(tab.url).hostname.replace(/^\[|\]$/g, '');
  const { api, secret = '', myip = '' } = await chrome.storage.local.get(['api', 'secret', 'myip']);
  let result;
  if (!api) {
    result = { kind: 'error', host, message: t('noApi') };
  } else {
    try {
      const res = await fetch(api + '/connections', {
        headers: secret ? { Authorization: 'Bearer ' + secret } : {},
        cache: 'no-store', signal: AbortSignal.timeout(3000)
      });
      if (!res.ok) throw new Error(res.status === 401 ? t('badKey') : 'HTTP ' + res.status);
      const data = await res.json();
      const found = (data.connections || [])
        .filter(c => {
          const m = c.metadata || {};
          return [m.host, m.sniffHost, m.destinationIP].includes(host) && (!myip || m.sourceIP === myip);
        })
        .sort((a, b) => String(b.start).localeCompare(String(a.start)));
      const key = 'h:' + host;
      if (found.length) {
        const kinds = [...new Set(found.map(kindOf))];
        const c = found[0];
        result = {
          kind: kinds.length > 1 ? 'mixed' : kinds[0], host, time: Date.now(),
          chain: [...(c.chains || [])].reverse().join(' → '),
          rule: [c.rule, c.rulePayload].filter(Boolean).join(' , '),
          source: c.metadata.sourceIP
        };
        await chrome.storage.session.set({ [key]: result });
      } else {
        const old = (await chrome.storage.session.get(key))[key];
        result = old && Date.now() - old.time < 600000 ? { ...old, cached: true } : { kind: 'none', host };
      }
    } catch (e) {
      result = { kind: 'error', host, message: t('cantConnect') + e.message };
    }
  }
  const now = await chrome.tabs.get(tabId).catch(() => null);
  if (!now || now.url !== tab.url) return result;
  const [key, color] = STYLE[result.kind];
  const glyph = key ? t(key) : result.kind === 'none' ? '?' : '!';
  try { await chrome.action.setIcon({ tabId, imageData: draw(glyph, color) }); } catch {}
  return result;
}

// 页面跳转时浏览器会把标签页图标重置为默认值，所以分几次重查
const timers = new Map();
const schedule = id => {
  (timers.get(id) || []).forEach(clearTimeout);
  timers.set(id, [300, 3000].map(ms => setTimeout(() => check(id), ms)));
};
const checkActive = async () => (await chrome.tabs.query({ active: true })).forEach(tab => check(tab.id));
const setTooltip = async () => { await loadLang(); await chrome.action.setTitle({ title: t('title') }); };

chrome.tabs.onUpdated.addListener((id, info) => { if (info.status === 'complete' || info.url) schedule(id); });
chrome.tabs.onActivated.addListener(({ tabId }) => schedule(tabId));
chrome.tabs.onReplaced.addListener(id => schedule(id));
chrome.windows?.onFocusChanged.addListener(() => checkActive());
chrome.runtime.onInstalled.addListener(() => { setTooltip(); checkActive(); });
chrome.runtime.onStartup.addListener(() => { setTooltip(); checkActive(); });
chrome.storage.onChanged.addListener(async (changes, area) => {
  if (area !== 'local' || !['api', 'secret', 'myip', 'lang'].some(k => k in changes)) return;
  await chrome.storage.session.clear();
  await setTooltip();
  checkActive();
});
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg.from === 'page') { if (sender.tab) schedule(sender.tab.id); return; }
  check(msg.tabId).then(reply);
  return true;
});

// 定时唤醒后台，并补查各窗口的当前标签页
chrome.alarms.get('wake').then(a => a || chrome.alarms.create('wake', { periodInMinutes: 0.5 }));
chrome.alarms.onAlarm.addListener(checkActive);
