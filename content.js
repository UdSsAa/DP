// 页面从 bfcache 恢复或标签页切回前台时通知后台，唤醒后台并更新图标
const ping = () => { try { chrome.runtime.sendMessage({ from: 'page' }).catch(() => {}); } catch {} };
addEventListener('pageshow', e => { if (e.persisted) ping(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) ping(); });
