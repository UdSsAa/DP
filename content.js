// 网页打开或切回时通知后台，用来唤醒后台并更新图标
const ping = () => { try { chrome.runtime.sendMessage({ from: 'page' }).catch(() => {}); } catch {} };
ping();
addEventListener('load', ping);
addEventListener('pageshow', e => { if (e.persisted) ping(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) ping(); });
