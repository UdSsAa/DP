<div align="center">

# ToFu DP

**See at a glance whether the current site goes Direct or Proxy**

Chrome · Edge · Firefox | mihomo · sing-box (Clash API)

[中文](README.md) | [English](README.en.md) | [Русский](README.ru.md) | [فارسی](README.fa.md)

[![Chrome / Edge](https://img.shields.io/badge/Chrome%20%2F%20Edge-tofu--dp.zip-1f6feb?style=for-the-badge)](https://github.com/YGGYDW/DP/releases/latest/download/tofu-dp.zip)
[![Firefox](https://img.shields.io/badge/Firefox-tofu--dp--firefox.zip-bc4c00?style=for-the-badge)](https://github.com/YGGYDW/DP/releases/latest/download/tofu-dp-firefox.zip)

</div>

---

## ✨ Overview

With rule-based routing, finding out whether a site goes direct or through a proxy usually means reading logs. ToFu DP reads the connection list from your proxy core and shows the answer on the toolbar icon. **D** stands for Direct, **P** for Proxy.

- Status appears automatically when a page opens
- Popup shows the proxy chain, matched rule and source device
- Available in 中文, English, Русский and فارسی
- Read-only: it does not change your browser's proxy settings
- Notifies you in the popup when a new version is out

## 🎨 Icons

| Icon | Chinese UI | Meaning |
|---|---|---|
| D | 直 | Direct |
| P | 代 | Proxy |
| M | 混 | Both kinds of connection for the same domain |
| X | 拒 | Blocked by a rule |
| ? | ? | No matching connection in the core |
| ! | ! | The controller cannot be queried |
| DP | DP | Default (internal browser pages, new tab, etc.) |

## 🧩 Compatible software

| Software | Requirement |
|---|---|
| OpenClash (main or side router) | Controller API reachable |
| Clash Verge Rev | External controller enabled |
| v2rayN | sing-box or mihomo core |
| Other mihomo / sing-box clients | Clash API exposed (not individually tested) |

**Not supported:** the Xray core, Shadowrocket, v2rayNG and other software without the Clash API. Chrome on phones cannot install extensions.

## 📦 Installation

### Chrome / Edge
1. Download `tofu-dp.zip` and unzip it into a permanent folder (do not delete it afterwards).
2. Open `chrome://extensions` or `edge://extensions`.
3. Turn on Developer mode.
4. Click “Load unpacked” and choose the folder.
5. Pin ToFu DP to the toolbar.

### Firefox (128 or later)
1. Download `tofu-dp-firefox.zip` and unzip it.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click “Load Temporary Add-on” and select `manifest.json`.
4. In `about:addons` → ToFu DP → Permissions, allow access to all websites.

> Temporary add-ons are removed when Firefox restarts. Permanent use requires a version signed by Mozilla.

## ⚙️ Settings

Click the icon, open “Settings”, fill in the fields and click **Save & test**. Your input is kept as a draft, so it is not lost if the popup closes while you copy the secret.

| Field | Description |
|---|---|
| Controller address | e.g. `127.0.0.1:9097` |
| Secret | Controller secret; leave empty if there is none |
| This computer's LAN IP | Optional. Filters out other devices behind the same router; leave empty for local clients |
| Language | Auto / 中文 / English / Русский / فارسی |

### OpenClash
Address: `ROUTER_IP:9090` (use your configured port). Secret: the dashboard secret.

### Clash Verge Rev
1. Settings → Clash settings → External controller, and enable it.
2. Listen address `127.0.0.1:9097`; set a secret.
3. Enter the same address and secret in the extension.

### v2rayN
1. Pick a node that sing-box supports, switch its core to sing-box and activate it.
2. Open `127.0.0.1:10813` in the browser; `{"hello": "clash"}` means it works.
3. Use `127.0.0.1:10813` as the address and leave the secret empty.

> 10813 = local mixed port 10808 + 5. Adjust if you changed the port.

## 📕 Detailed Description
https://github.com/YGGYDW/DP/issues/2

## ❓ FAQ

**The icon shows `?`**
Reload the page. Very short or closed connections, and traffic that bypasses the core , cannot be found.

**The icon shows `!`**
Check the address, the secret and that the client is running. On macOS, allow the browser to access the local network.

**How accurate is it?**
Only the domain in the address bar is checked; images and videos may take other routes. A found result is cached for up to 10 minutes. A direct outbound renamed to something other than `DIRECT` is shown as proxy.

**Why does it ask to read and change site data?**
It needs the current address and access to the controller you configure.

## 🔄 Updating

When “Update” appears at the bottom of the popup, click it, download the new release, overwrite the old folder and reload the extension.

## 🔒 Privacy

- The address and secret are stored only in your browser; the secret is sent only to your controller.
- The extension contacts GitHub to load the avatar and to check for new versions (at most every 6 hours).
- The page script only tells the background that a page was opened; it does not read page content.
- No browsing history is collected or uploaded.

---

<div align="center">

⭐ **If ToFu DP helps you, please give it a star!**

[Repository](https://github.com/YGGYDW/DP) · [Releases](https://github.com/YGGYDW/DP/releases) · [Issues](https://github.com/YGGYDW/DP/issues)

</div>
