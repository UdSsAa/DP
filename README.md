<div align="center">

# ToFu DP

**一眼看出当前网站走直连还是代理**

Chrome · Edge · Firefox | mihomo · sing-box (Clash API)

[中文](README.md) | [English](README.en.md) | [Русский](README.ru.md) | [فارسی](README.fa.md)

[![Chrome / Edge](https://img.shields.io/badge/Chrome%20%2F%20Edge-tofu--dp.zip-1f6feb?style=for-the-badge)](https://github.com/YGGYDW/DP/releases/latest/download/tofu-dp.zip)
[![Firefox](https://img.shields.io/badge/Firefox-tofu--dp--firefox.zip-bc4c00?style=for-the-badge)](https://github.com/YGGYDW/DP/releases/latest/download/tofu-dp-firefox.zip)

</div>

---

## ✨ 简介

使用分流规则时，想知道某个网站走直连还是代理，通常要翻日志。ToFu DP 读取代理内核的连接信息，把结果直接显示在浏览器图标上。名称中 **D** 代表 Direct（直连），**P** 代表 Proxy（代理）。

- 打开网页自动显示状态，无需点击
- 弹窗查看代理链路、命中规则、来源设备
- 支持中文、English、Русский、فارسی
- 只读取连接信息，不接管浏览器代理设置
- 有新版本时在弹窗中提醒

## 🎨 图标含义

| 图标 | 非中文界面 | 含义 |
|---|---|---|
| 直 | D | 直连 |
| 代 | P | 代理 |
| 混 | M | 同一域名两种连接都有 |
| 拒 | X | 被规则拦截 |
| ? | ? | 内核中没有匹配的连接 |
| ! | ! | 无法查询控制接口 |
| DP | DP | 默认图标（浏览器内部页面、新标签页等） |

## 🧩 适用软件

| 软件 | 条件 |
|---|---|
| OpenClash（主路由 / 旁路由） | 能访问控制面板接口 |
| Clash Verge Rev | 启用外部控制器 |
| v2rayN | 核心使用 sing-box 或 mihomo |
| 其他 mihomo / sing-box 客户端 | 开放 Clash API（未逐一测试） |

**不支持**：Xray 内核、Shadowrocket、v2rayNG 等没有 Clash API 的软件；手机版 Chrome 不能安装扩展。

## 📦 安装

### Chrome / Edge
1. 下载 `tofu-dp.zip`，解压到一个固定的文件夹（安装后不要删除）。
2. 打开 `chrome://extensions` 或 `edge://extensions`。
3. 开启“开发者模式”（Edge 中为“开发人员模式”）。
4. 点“加载已解压的扩展程序”，选择该文件夹。
5. 将 ToFu DP 固定到工具栏。

### Firefox（128 及以上）
1. 下载 `tofu-dp-firefox.zip` 并解压。
2. 打开 `about:debugging#/runtime/this-firefox`。
3. 点“临时加载附加组件”，选择 `manifest.json`。
4. 在 `about:addons` → ToFu DP → 权限中，允许访问所有网站。

> 临时加载的扩展在 Firefox 重启后失效。长期使用需要经 Mozilla 签名的版本。

## ⚙️ 设置

点击插件图标，展开“设置”，填写后点 **保存并测试**。输入内容会自动存为草稿，切换页面复制密钥也不会丢失。

| 项目 | 说明 |
|---|---|
| 控制接口地址 | 例如 `127.0.0.1:9097` |
| 密钥 | 控制接口的密钥，没有则留空 |
| 本机局域网 IP | 选填。多台设备共用路由器时用来排除其他设备；本地客户端请留空 |
| 语言 | 自动 / 中文 / English / Русский / فارسی |

### OpenClash
地址填 `路由器IP:9090`（端口以你的设置为准），密钥填控制面板密钥。

### Clash Verge Rev
1. 设置 → Clash 设置 → 外部控制，启用外部控制器。
2. 监听地址 `127.0.0.1:9097`，设置一个密钥。
3. 在插件中填写相同的地址和密钥。

### v2rayN
1. 选择支持 sing-box 的节点，核心改为 sing-box 并启用该节点。
2. 浏览器打开 `127.0.0.1:10813`，看到 `{"hello": "clash"}` 即可用。
3. 插件地址填 `127.0.0.1:10813`，密钥留空。

> 10813 = 本地混合监听端口 10808 + 5。改过监听端口请相应换算。

## 📕 详细说明
https://github.com/YGGYDW/DP/issues/2

## ❓ 常见问题

**显示 `?`**
刷新网页重查。连接太短、已关闭，或流量未经过内核（如 OpenClash 开启“绕过大陆 IP”）时查不到。

**显示 `!`**
检查地址、密钥以及客户端是否运行。macOS 需允许浏览器访问“本地网络”。

**结果和实际一致吗？**
插件只判断地址栏的域名，网页内的图片、视频可能走其他线路。查到过的结果最多缓存 10 分钟。直连出口如果被改成 `DIRECT` 以外的名称，会显示为代理。

**为什么提示“可以读取和更改网站数据”？**
插件需要读取当前网址，并访问你填写的控制接口。

## 🔄 更新

弹窗底部出现“有更新”时，点击进入 Releases 下载新版，覆盖原文件夹，再到扩展页面点刷新（重新加载）。

## 🔒 隐私

- 地址和密钥只保存在本地浏览器，密钥只发送给你填写的控制接口。
- 插件会访问 GitHub：加载头像、检查新版本（最多每 6 小时一次）。
- 网页中的脚本只通知后台“页面已打开”，不读取网页内容。
- 不收集、不上传浏览记录。

---

<div align="center">

⭐ **如果 ToFu DP 对你有帮助，欢迎点个小星星！**

[仓库首页](https://github.com/YGGYDW/DP) · [Releases](https://github.com/YGGYDW/DP/releases) · [Issues](https://github.com/YGGYDW/DP/issues)

</div>
