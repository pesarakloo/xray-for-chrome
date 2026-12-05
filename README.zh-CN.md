# AniVPN-for-chrome

<img src="extension/assets/icon-128.png" alt="AniVPN" width="72" height="72">

在 Windows 或 macOS 上，通过您自己的 Xray 配置和订阅为 Google Chrome 建立连接。

**版本 0.7.13** · **Chrome 116 或更高版本**

🛒 [Chrome 应用商店](https://chromewebstore.google.com/detail/lifddnekhjaikimaajejkdbhfnifpcoo) · 🌐 [AniVPN 官网](https://anivpn.net/) · 🚀 [GitHub 发行版](https://github.com/pesarakloo/AniVPN-for-chrome/releases) · 🛠️ [安装](#安装) · 🌐 [English](README.md) · [فارسی](README.fa.md) · [Русский](README.ru.md)

## 界面预览

![AniVPN-for-chrome 0.7.13 的连接、添加和管理页面](docs/screenshots/anivpn-for-chrome-0.7.13-overview.jpg)

[Chrome 应用商店截图](docs/screenshots/store)

## 功能

1. **在 Chrome 中连接。** 选择配置，通过工具栏连接或断开。代理应用于 Chrome 的普通用户个人资料。
2. **导入配置。** 在 **添加** 页使用 **粘贴** 导入一条或多条 Hysteria2、VLESS、VMess AEAD、Shadowsocks 或 Trojan 链接。Hysteria2 支持基于 QUIC 的 TLS、证书指纹校验及兼容的 3x-ui 选项。
3. **管理订阅。** 添加来自 Marzban、PasarGuard 或其他兼容提供商的直连 HTTPS 订阅。在 **管理** 页刷新或移除订阅。
4. **比较配置延迟。** 单独或批量运行 HTTPS 延迟测试，最多同时运行两项测试。选择配置前可以比较结果，也可以随时停止队列。
5. **按域名分流。** 让指定网站使用常规连接，其余通过代理的 Chrome 流量使用所选配置。
6. **选择英语、波斯语、俄语或简体中文。** 语言选择会保存在设备上。配置名称包含受支持的国家或地区标识时，会显示旗帜。
7. **在扩展内完成设置和故障排除。** 从 **设置** 复制配套程序的安装命令，或在 **连接** 中查看 Xray 版本和 **诊断**。

## 安装

您需要 Chrome 扩展、适合操作系统的配套程序，以及提供商提供的有效配置或订阅。配套程序在设备上运行 Xray，并通过 Native Messaging 与扩展通信。

| 平台 | 要求 |
| --- | --- |
| Windows | Windows 10 或 11、Windows PowerShell 5.1 和 .NET Framework 4.8 |
| macOS | 搭载 Intel 或 Apple 芯片，运行 macOS 12 或更高版本 |

### 1. 安装扩展

- **Chrome 应用商店。** 点击 **添加至 Chrome**，再点击 **添加扩展程序**。[打开商店页面](https://chromewebstore.google.com/detail/lifddnekhjaikimaajejkdbhfnifpcoo)
- **GitHub。** 下载并完整解压 `-github.zip` 发行包。打开 `chrome://extensions`，启用 **开发者模式**，点击 **加载已解压的扩展程序**，然后选择 `extension` 文件夹。请保留解压后项目的存放位置。[下载 GitHub 安装包](https://github.com/pesarakloo/AniVPN-for-chrome/releases)

### 2. 安装配套程序

1. 打开已安装的扩展，进入 **设置**。选择 **Chrome 应用商店** 或 **从 GitHub 安装**，然后选择您的操作系统。
2. 商店版请解压对应平台的配套程序 ZIP，打开包含 `install-windows.cmd` 或 `install.command` 的文件夹。GitHub 版请使用解压后的项目根文件夹。[Windows 配套程序](downloads/anivpn-for-chrome-companion-windows.zip) · [macOS 配套程序](downloads/anivpn-for-chrome-companion-macos.zip)
3. 在此文件夹中打开命令行。Windows 上，在文件夹地址栏输入 `powershell` 并按 Enter。macOS 上，在终端输入 `cd` 和一个空格，将文件夹拖入终端，然后按 Enter。
4. 从 **设置** 复制安装命令并在安装文件夹中运行。该命令包含已安装扩展的 ID。
5. 安装成功后，彻底退出并重新打开 Chrome。在 macOS 上使用 **⌘Q**。在 **连接** 中查看 **Xray 版本**。

配套程序安装在您的用户账号下。全新安装会从 GitHub 下载固定版本 Xray **26.11.9**。在 Windows 上，常规安装会升级旧版核心，并保留固定版本或更新版本的核心。macOS 安装程序使用系统自带工具并选择适用于 Intel 或 Apple 芯片的构建。

### 手动安装命令和本地核心文件

对于 GitHub 安装包中的扩展 ID，请在解压后的项目根目录运行以下基本命令。商店版或其他扩展 ID 请从 **设置** 复制完整命令。

**Windows**

```powershell
.\install-windows.cmd
```

**macOS**

```bash
/bin/zsh ./native-hosts/macos/install.command
```

如果自动下载失败，请下载并解压对应平台的官方核心。在 **设置** 中展开 **下载失败或使用本地文件**，将示例路径替换为实际路径，然后在安装文件夹中运行命令。[下载 Xray 26.11.9](https://github.com/XTLS/Xray-core/releases/tag/v26.11.9)

| 平台 | 使用本地 Xray 可执行文件的选项 |
| --- | --- |
| Windows | `-XrayExe "C:\Path\To\xray.exe"` |
| macOS | `--xray "/path/to/xray"` |

在 Windows 上，`-ForceDownload` 会用固定版本替换已安装的核心。请单独使用该选项，避免同时传入 `-SkipDownload` 或 `-XrayExe`。在 macOS 上，重新运行常规安装命令即可再次下载固定版本。

## 添加配置并连接

- **配置链接。** 打开 **添加**，在 **添加配置** 中粘贴链接，每行一条，然后点击 **添加配置**。
- **订阅网址。** 在 **添加订阅** 中输入无需重定向的直连 HTTPS 网址，也可填写名称。点击 **获取并添加订阅**。如果 Chrome 请求访问权限，请授权该订阅域名。如果扩展弹窗关闭，请重新打开并再次点击获取按钮。

打开 **连接**，选择配置后点击 **连接**。如需先检查配置，可点击 **测试延迟**。如需比较配置或刷新订阅，请前往 **管理**。使用完毕后，点击 **断开连接** 可停止该连接的核心并恢复 Chrome 原有的代理设置。

## 协议和输入格式

| 协议 | 链接格式 | 兼容性 |
| --- | --- | --- |
| **Hysteria2** | `hysteria2://` 或 `hy2://` | 基于 QUIC 的 TLS，支持证书指纹、Salamander、Gecko 和 UDP 端口跳跃 |
| VLESS | `vless://` | 导入链接并生成 Xray 出站配置 |
| VMess AEAD | `vmess://` | Base64 编码的 JSON，要求 `alterId = 0` |
| Shadowsocks | `ss://` | 加密方式须得到已安装核心支持 |
| Trojan | `trojan://` | 出站配置兼容 Xray 25.8.3 和 26.11.9 |

订阅提供纯文本配置链接列表（每行一条），或该列表的 Base64 编码。请先使用提供商提供的固定 HTTPS 订阅网址。遇到格式错误时，扩展可以尝试同一来源的链接列表端点。兼容的端点包括 Marzban 的 `/v2ray`，以及 PasarGuard 的 `/links` 和 `/links_base64`。

### 传输方式和 TLS 兼容性

| 传输方式 | 识别的值 |
| --- | --- |
| RAW / TCP | `raw`、`tcp` |
| WebSocket | `ws`、`websocket` |
| gRPC | `grpc`、`gun` |
| HTTPUpgrade | `httpupgrade`、`http-upgrade` |
| XHTTP | `xhttp`、`splithttp` |
| mKCP | `kcp`、`mkcp` |
| Hysteria2 / QUIC | `hysteria`、`hysteria2` |

旧版 `http` 和 `h2` 值会按 XHTTP 解析。可用功能取决于协议、已安装的核心及提供商的设置。解析器可读取 TLS 和 REALITY 设置、SNI、ALPN、指纹、路径、主机、服务名称和 XHTTP 附加参数。Shadowsocks 插件转换仅支持 `obfs-local;obfs=http`，会将其映射为 RAW HTTP 设置。

Hysteria2 链接可以包含 SNI、ALPN、ECH、备用证书验证名称、十六进制或 Base64 格式的证书 SHA-256 指纹，以及 3x-ui 导出的数据包大小和端口跳跃选项。在 Xray 26.11.9 中，请使用可信证书或 SHA-256 指纹替代已移除的 `allowInsecure` 选项。

## 流量分流

打开 **流量分流**，启用 **直接连接**，每行输入一个域名或网址，然后点击 **保存设置**。

- 域名规则同时覆盖其子域名。例如，`example.com` 覆盖 `www.example.com`。网址会提取为主机名，支持 IP 地址和国际化域名。
- 列表最多可添加 200 个网站。保存前会标出无效条目的行号。关闭功能会保留列表。
- 规则对已连接时的新请求生效，或在下次连接时应用。请重新加载网站以使用新路由。现有连接可能会继续沿用原路由，直到关闭。其他域名上的网页资源需要单独添加规则。
- 列表中的网站使用常规连接，可以看到其公网 IP。HTTPS 延迟测试仍通过被测配置执行。

## HTTPS 延迟测试

测试通过独立本地端口上的临时 Xray 实例，向 `https://www.gstatic.com/generate_204` 发送 HTTPS 请求。收到 HTTP `204` 响应即为成功。结果衡量请求耗时，请求超时时间为八秒，核心启动耗时单独计算。

**测试全部** 最多同时测试两个配置。**停止测试** 会取消排队任务并保留已完成的结果。运行中的测试会在其超时期限内结束。成功表示测试端点可通过该配置访问。

## 更新

- **Chrome 应用商店。** 继续使用当前安装的扩展。需要更新或注册配套程序时，请使用扩展中的 **设置** 指南。
- **GitHub。** 先断开连接，再用新版文件替换原路径下的解压扩展文件，并在 `chrome://extensions` 中重新加载扩展。使用 **设置** 中的命令运行新版配套程序安装程序，然后重启 Chrome。

保留同一 Chrome 用户个人资料和扩展 ID，可继续使用已存储的数据。商店版和 GitHub 版的不同 ID 各自使用独立的存储空间。切换前请复制所需配置。

## 故障排除

| 问题 | 检查方法 |
| --- | --- |
| 缺少 `manifest.json` | 完整解压 GitHub 安装包，然后仅加载 `extension` 文件夹。 |
| 配套程序不可用 | 使用相同的用户账号和已注册的扩展 ID 运行安装程序，然后彻底退出并重新打开 Chrome。 |
| Xray 下载卡住 | 检查能否访问 GitHub，或使用上文的本地核心安装方式。 |
| Windows 安装程序找不到 `XrayChromeHost.cs` 或 .NET 编译器 | 完整解压安装包并检查是否满足 .NET Framework 4.8 的要求。 |
| 配置连接失败 | 打开 **诊断**，核对协议、传输方式、TLS 设置、核心版本和提供商的配置。对于 VMess AEAD，请检查系统时间和 `alterId = 0`。 |
| 代理由其他扩展控制 | 暂时停用其他代理扩展，然后重新连接。 |
| 订阅导入失败 | 检查网址、访问令牌以及纯文本或 Base64 格式的链接列表。 |
| 更新后延迟测试失效 | 从 **设置** 重新安装配套程序，并重新加载扩展。 |
| 延迟测试成功，但网站无法打开 | 检查代理服务器能否访问该网站，并查看 **诊断**。 |

## 隐私和权限

扩展将配置、订阅、分流规则和测试结果保存在设备上。配套程序将当前配置写入 `runtime` 文件夹，以便 Xray 建立连接。运行时配置和订阅网址可能包含连接凭据。

获取订阅时会联系您的提供商，延迟测试会通过所选配置访问 gstatic，下载核心时会访问 GitHub。代理流量会经过配置中指定的服务器。配套程序默认在 `127.0.0.1:10808` 运行本地 SOCKS5 代理。本地地址直接连接。

| 权限 | 用途 |
| --- | --- |
| `nativeMessaging` | 与设备上的配套程序通信 |
| `proxy` | 设置或清除 Chrome 代理 |
| `storage` | 保存配置、订阅和本地设置 |
| `alarms` | 定期检查本地活动连接 |
| `privacy` | 在 Chrome 允许的情况下，连接时限制未通过代理的 WebRTC |
| 可选 HTTPS 访问 | 在 Chrome 请求授权时，访问域名以获取订阅 |
| 可选 `clipboardRead` | 在配置或订阅字段选择 **粘贴** 时读取文本 |

[阅读完整隐私政策（英文）](PRIVACY.md)

## 卸载

配套程序将运行时文件和日志保存在 Windows 的 `%LOCALAPPDATA%\XrayChrome` 或 macOS 的 `~/Library/Application Support/XrayChrome` 中。其 Native Messaging 主机名为 `com.anicloud.xray_chrome`。

断开连接并退出 Chrome，然后在解压后的项目根目录中运行对应平台的卸载命令。

- **Windows** 上运行 `.\uninstall-windows.cmd`。
- **macOS** 上运行 `/bin/zsh ./native-hosts/macos/uninstall.command`。

在 Windows 上请使用启动脚本运行安装包附带的卸载程序。卸载配套程序后，在 `chrome://extensions` 中移除扩展。

## 支持

提交问题时，请说明扩展和核心版本、操作系统、协议与错误信息。发布前请删除密码、UUID、订阅令牌和其他配置中的隐私信息。

[GitHub 问题反馈](https://github.com/pesarakloo/AniVPN-for-chrome/issues) · [Anisoft](https://anisoft.ir) · [Telegram](https://t.me/xray_chrome) · [XTLS/Xray-core](https://github.com/XTLS/Xray-core)

## 开发

### 项目结构

| 路径 | 内容 |
| --- | --- |
| `extension/` | Manifest V3 扩展、界面和连接模块 |
| `native-hosts/windows/` 和 `native-hosts/macos/` | 配套程序及各平台脚本 |
| `tools/preview/` | 本地界面预览 |
| `tests/` | 自动化测试 |
| `downloads/` | 配套程序 ZIP 文件和校验和 |

### 本地预览

使用 Node.js 22 或更高版本启动本地预览。该服务在 4173 端口提供扩展界面，并使用示例数据和模拟连接。

```sh
npm run dev
```

### 测试

在项目根目录运行 JavaScript 测试和语法检查。

```sh
npm test
npm run check
```

可选的 `npm run test:mac-helper` 检查需要 Python 3 和 zsh。发布前，请在两个目标平台上使用有效配置验证安装和连接行为。

### 打包

更改原生主机或启动脚本后，重新生成配套程序安装包及校验和。

```sh
npm run companion
```

从发布提交构建两个发行包。

```sh
npm run release -- --output /path/to/store.zip --github-output /path/to/github.zip
```

GitHub Actions 会在发布前运行检查。对应触发方式为推送与清单版本匹配的数字标签，或向 main 推送标题为 `Publish release <version>` 的提交。更新 `downloads/` 中的配套程序 ZIP 后，将 Chrome 应用商店 ZIP 上传至现有的商店条目。

[第三方声明与界面资源许可](THIRD-PARTY-NOTICES.md)
