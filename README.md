# AniVPN-for-chrome

<img src="extension/assets/icon-128.png" alt="AniVPN" width="72" height="72">

Connect Google Chrome through your own Xray profiles and subscriptions on Windows or macOS.

**Version 0.7.13** · **Chrome 116 or later**

🛒 [Chrome Web Store](https://chromewebstore.google.com/detail/lifddnekhjaikimaajejkdbhfnifpcoo) · 🌐 [AniVPN website](https://anivpn.net/) · 🚀 [GitHub Releases](https://github.com/pesarakloo/AniVPN-for-chrome/releases) · 🛠️ [Installation](#installation) · 🌐 [فارسی](README.fa.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md)

## Interface preview

![Connect, Add, and Manage screens in AniVPN-for-chrome 0.7.13](docs/screenshots/anivpn-for-chrome-0.7.13-overview.jpg)

[Chrome Web Store screenshots](docs/screenshots/store)

## Features

1. **Connect from Chrome.** Select a profile and connect or disconnect from the toolbar. The proxy applies to the regular Chrome profile.
2. **Import profiles.** Use **Paste** on the **Add** tab to import one or more Hysteria2, VLESS, VMess AEAD, Shadowsocks, or Trojan links. Hysteria2 supports TLS over QUIC, certificate pins, and compatible 3x-ui options.
3. **Manage subscriptions.** Add a direct HTTPS subscription from Marzban, PasarGuard, or another compatible provider. Refresh and remove subscriptions from **Manage**.
4. **Compare profile latency.** Run individual or batch HTTPS latency tests, with up to two running at once. Check results before choosing a profile and stop the queue when you need to.
5. **Split traffic by domain.** Send selected sites through your regular connection while other proxied Chrome traffic uses your chosen profile.
6. **Choose English, Persian, Russian or Simplified Chinese.** Your language choice is saved on the device. Profiles with a supported country marker in their name display a flag.
7. **Set up and troubleshoot in the extension.** Copy the companion install command from **Setup** and check the installed Xray version or open **Diagnostics** in **Connect**.

## Installation

You need the Chrome extension, the companion app for your operating system, and a valid profile or subscription from your provider. The companion runs Xray on your device and communicates with the extension through Native Messaging.

| Platform | Requirements |
| --- | --- |
| Windows | Windows 10 or 11, Windows PowerShell 5.1, and .NET Framework 4.8 |
| macOS | macOS 12 or later on Intel or Apple Silicon |

### 1. Install the extension

- **Chrome Web Store.** Select **Add to Chrome**, then **Add extension**. [Open the store listing](https://chromewebstore.google.com/detail/lifddnekhjaikimaajejkdbhfnifpcoo)
- **GitHub.** Download and extract the full `-github.zip` release package. Open `chrome://extensions`, enable **Developer mode**, select **Load unpacked**, and choose the `extension` folder. Keep the extracted project at that path. [Download the GitHub package](https://github.com/pesarakloo/AniVPN-for-chrome/releases)

### 2. Install the companion app

1. Open the installed extension and go to **Setup**. Choose **Chrome Web Store** or **GitHub installation**, then select your operating system.
2. For a Store install, extract the platform's companion ZIP and open the folder containing `install-windows.cmd` or `install.command`. For a GitHub install, use the extracted project root. [Windows companion](downloads/anivpn-for-chrome-companion-windows.zip) · [macOS companion](downloads/anivpn-for-chrome-companion-macos.zip)
3. Open a shell in that folder. On Windows, type `powershell` in File Explorer's address bar and press Enter. On macOS, type `cd` followed by a space in Terminal, drag the folder into Terminal, and press Enter.
4. Copy the install command from **Setup** and run it in that shell. The command includes the ID of the installed extension.
5. After installation succeeds, quit Chrome completely and reopen it. On macOS, use **⌘Q**. Check **Xray Version** in **Connect**.

The companion installs under your user account. A fresh setup downloads the pinned Xray **26.11.9** build from GitHub. On Windows, standard installs upgrade older cores and retain a core at the pinned version or newer. The macOS installer selects the Intel or Apple Silicon build and uses built-in system tools.

### Manual installer commands and local core files

For the bundled GitHub extension ID, use the following base commands from the extracted project root. For the Store package or a different extension ID, copy the full command from the installed extension's **Setup** tab.

**Windows**

```powershell
.\install-windows.cmd
```

**macOS**

```bash
/bin/zsh ./native-hosts/macos/install.command
```

If the automatic download fails, download and extract the official core for your platform. In **Setup**, expand **Download failed or use a local file**, replace the sample path, and run the command from the installation folder. [Xray 26.11.9 downloads](https://github.com/XTLS/Xray-core/releases/tag/v26.11.9)

| Platform | Option for a local Xray binary |
| --- | --- |
| Windows | `-XrayExe "C:\Path\To\xray.exe"` |
| macOS | `--xray "/path/to/xray"` |

On Windows, `-ForceDownload` replaces the installed core with the pinned build. Use it without `-SkipDownload` or `-XrayExe`. On macOS, run the regular install command to download the pinned build again.

## Add a profile and connect

- **Profile links.** Open **Add**, paste one link per line in **Add profiles**, and select **Add profiles**.
- **Subscription URL.** Under **Add subscription**, enter a direct HTTPS URL that does not redirect and an optional name. Select **Fetch and add subscription**. If Chrome requests access, approve the subscription domain. If the popup closes, reopen the extension and select the fetch button again.

Open **Connect**, choose a profile, and select **Connect**. Use **Test latency** to check it first, or **Manage** to compare profiles and refresh subscriptions. Select **Disconnect** when finished to stop the core for that connection and restore Chrome's underlying proxy settings.

## Protocols and input formats

| Protocol | Link format | Compatibility |
| --- | --- | --- |
| **Hysteria2** | `hysteria2://` or `hy2://` | TLS over QUIC, including certificate pins, Salamander, Gecko, and UDP port hopping |
| VLESS | `vless://` | Import a link and generate an Xray outbound |
| VMess AEAD | `vmess://` | Base64-encoded JSON with `alterId = 0` |
| Shadowsocks | `ss://` | The encryption method must be supported by the installed core |
| Trojan | `trojan://` | Outbound configuration compatible with Xray 25.8.3 and 26.11.9 |

Subscriptions contain a plain-text list with one profile link per line or that list encoded in Base64. Start with the provider's fixed HTTPS subscription URL. For format-related failures, the extension can try link-list endpoints on the same origin. Compatible explicit endpoints include Marzban's `/v2ray` and PasarGuard's `/links` or `/links_base64`.

### Transport and TLS compatibility

| Transport | Recognized values |
| --- | --- |
| RAW / TCP | `raw`, `tcp` |
| WebSocket | `ws`, `websocket` |
| gRPC | `grpc`, `gun` |
| HTTPUpgrade | `httpupgrade`, `http-upgrade` |
| XHTTP | `xhttp`, `splithttp` |
| mKCP | `kcp`, `mkcp` |
| Hysteria2 / QUIC | `hysteria`, `hysteria2` |

Legacy `http` and `h2` values are interpreted as XHTTP. Available features depend on the protocol, the installed core, and the settings offered by your provider. The parser reads TLS and REALITY settings, SNI, ALPN, fingerprints, path, host, service name, and XHTTP extras. Shadowsocks plugin conversion is limited to `obfs-local;obfs=http`, which maps to RAW HTTP settings.

Hysteria2 links can carry SNI, ALPN, ECH, alternate certificate verification names, SHA-256 certificate pins in hex or Base64, and packet-size and port-hopping options exported by 3x-ui. With Xray 26.11.9, use a trusted certificate or a SHA-256 pin in place of the removed `allowInsecure` option.

## Split tunneling

Open **Split tunneling**, enable **Direct connection**, enter one domain or URL per line, and select **Save settings**.

- A domain also matches its subdomains. For example, `example.com` covers `www.example.com`. URLs are reduced to their hostnames, and IP addresses and internationalized domains are supported.
- The list accepts up to 200 sites. Invalid entries are identified by line number before saving. Turning the option off retains the list.
- Rules apply to new requests while connected or on the next connection. Reload open sites to use the new route. Existing connections can keep their previous route until closed, and resources from other domains need their own entries.
- Listed sites use the underlying connection and can see its public IP. HTTPS profile tests continue to use the tested profile.

## HTTPS latency tests

A test sends an HTTPS request to `https://www.gstatic.com/generate_204` through a temporary Xray instance on a separate local port. An HTTP `204` response counts as success. The result measures request time, with an eight-second request timeout and separate core startup timing.

**Test all** runs up to two profiles at once. **Stop tests** cancels queued work and retains completed results. Active tests finish within their timeout. Each successful result describes reachability to the test endpoint through that profile.

## Updating

- **Chrome Web Store.** Keep the same installed extension. Use its **Setup** guide to update or register the companion when needed.
- **GitHub.** Disconnect, replace the unpacked extension files at their existing path with the new release, and reload the extension in `chrome://extensions`. Run the new companion installer using the command in **Setup**, then restart Chrome.

Keep the same Chrome profile and extension ID to retain stored data. Copy the profiles you need before switching between the Store and GitHub builds, since each ID has its own storage.

## Troubleshooting

| Problem | What to check |
| --- | --- |
| `manifest.json` is missing | Fully extract the GitHub package and load only the `extension` folder. |
| Companion app is unavailable | Run the installer for the same user account and registered extension ID, then fully restart Chrome. |
| Xray download stalls | Check access to GitHub or use the local core install option above. |
| Windows installer cannot find `XrayChromeHost.cs` or the .NET compiler | Fully extract the package and check the .NET Framework 4.8 prerequisites. |
| A profile fails to connect | Open **Diagnostics**. Check the protocol, transport, TLS settings, and core version against the provider's configuration. For VMess AEAD, verify the system clock and `alterId = 0`. |
| Another extension controls the proxy | Temporarily disable the other proxy extension and reconnect. |
| A subscription fails to import | Check the URL, access token, and plain-text or Base64 link-list format. |
| Latency tests stop working after an update | Reinstall the companion from **Setup** and reload the extension. |
| A site fails despite a successful latency test | Check the proxy server's access to that site and review **Diagnostics**. |

## Privacy and permissions

The extension stores profiles, subscriptions, routing rules, and test results on the device. The companion writes the active profile to its `runtime` folder so Xray can connect. The runtime configuration and subscription URLs can contain connection credentials.

Subscription fetches contact your provider, latency tests contact gstatic through the selected profile, and core downloads contact GitHub. Proxied traffic goes through the profile's server. The companion runs a local SOCKS5 proxy on `127.0.0.1:10808` by default. Local addresses bypass the proxy.

| Permission | Purpose |
| --- | --- |
| `nativeMessaging` | Communicate with the companion on this device |
| `proxy` | Set or clear the Chrome proxy |
| `storage` | Store profiles, subscriptions, and local settings |
| `alarms` | Check the active local connection periodically |
| `privacy` | Restrict non-proxied WebRTC where Chrome permits it while connected |
| Optional HTTPS access | Fetch a subscription from its domain when Chrome requests access |
| Optional `clipboardRead` | Read text when you select **Paste** in a profile or subscription field |

[Read the full privacy policy](PRIVACY.md)

## Uninstalling

The companion keeps its runtime files and logs in `%LOCALAPPDATA%\XrayChrome` on Windows or `~/Library/Application Support/XrayChrome` on macOS. Its Native Messaging host is `com.anicloud.xray_chrome`.

Disconnect and quit Chrome, then run the uninstall command for your platform from the extracted project root.

- On **Windows**, run `.\uninstall-windows.cmd`.
- On **macOS**, run `/bin/zsh ./native-hosts/macos/uninstall.command`.

Use the Windows launcher to run the bundled uninstall script. After uninstalling the companion, remove the extension in `chrome://extensions`.

## Support

Include the extension and core versions, operating system, protocol, and error text in an issue. Remove passwords, UUIDs, subscription tokens, and other private profile details before posting.

[GitHub Issues](https://github.com/pesarakloo/AniVPN-for-chrome/issues) · [Anisoft](https://anisoft.ir) · [Telegram](https://t.me/xray_chrome) · [XTLS/Xray-core](https://github.com/XTLS/Xray-core)

## Development

### Project structure

| Path | Contents |
| --- | --- |
| `extension/` | Manifest V3 extension, interface, and connection modules |
| `native-hosts/windows/` and `native-hosts/macos/` | Companion apps and platform scripts |
| `tools/preview/` | Local UI preview |
| `tests/` | Automated tests |
| `downloads/` | Companion ZIPs and checksums |

### Local preview

Run the local preview with Node.js 22 or later. It serves the extension interface with sample data and simulated connections on port 4173.

```sh
npm run dev
```

### Tests

Run the JavaScript tests and syntax checks from the project root.

```sh
npm test
npm run check
```

The optional `npm run test:mac-helper` check uses Python 3 and zsh. Verify install and connection behavior on both target platforms with a valid profile before publishing.

### Packaging

Rebuild the companion downloads and checksums after changing native hosts or launcher scripts.

```sh
npm run companion
```

Build both release archives from the release commit.

```sh
npm run release -- --output /path/to/store.zip --github-output /path/to/github.zip
```

GitHub Actions runs checks before publishing packages from a numeric tag matching the manifest or a main-branch commit titled `Publish release <version>`. Upload the Chrome Web Store ZIP to the existing store item after updating the companion ZIPs in `downloads/`.

[Third-party notices and interface asset licenses](THIRD-PARTY-NOTICES.md)
