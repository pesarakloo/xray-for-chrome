# 0.7.14 — 2026-12-06

- Fix the Telegram channel link and show `@anivpn` in About.
- Update the support and privacy links to use the current Telegram channel.
- Use AniVPN for Chrome in the extension and update the release ZIP filenames.

# 0.7.13 — 2026-12-06

- Rename the extension to AniVPN-for-chrome and use the AniVPN logo on the toolbar, popup and privacy page.
- Update the four languages, the project website, GitHub links, installer downloads and screenshots.
- Keep the existing extension IDs and native host registration for upgrades.

# 0.7.12 — 2026-12-02

- Add Russian and Simplified Chinese for the extension, setup guide, error messages, and privacy page.
- Save the selected language across popup sessions and fit longer labels in narrow layouts.
- Add Russian and Simplified Chinese READMEs with links between all four languages.

# 0.7.11 — 2026-11-30

- Place Ping test and Report error at the reading start in each language, with protocol details and the Xray core version opposite.
- Align profile names with their labels and flags while preserving their original text direction.

# 0.7.10 — 2026-11-30

- Show the selected profile’s country flag on Connect when its name contains a supported country marker.
- Fix both Paste buttons by requesting optional clipboard read access on click.
- Show only the installed Xray core version beside Report error.

# 0.7.9 — 2026-11-30

- Restored the step-by-step setup guide with the install source and operating system selected before the full instructions.
- Extended the orbital background to every tab and the privacy page.
- Restored Chrome's domain-specific permission prompt from Add or Refresh. An unfinished addition can be resumed after reopening the popup.

# 0.7.8 — 2026-11-30

- Fixed toolbar popup sizing and kept navigation visible while scrolling through tab content in English or Persian.

# 0.7.7 — 2026-11-30

- Redesigned Connect, Add, Manage, Split tunneling, Setup, About and Privacy, with the original logo and top navigation.
- A circular Connect button above the selected profile, protocol and latency. Profile and subscription fields have paste controls.
- Anisoft, GitHub and Chrome Web Store are the first three links in About.
- Subscriptions that permit cross-origin reads import directly. If Chrome requires access, the request continues in a separate tab for that domain.

# 0.7.6 — 2026-11-30

- Added Hysteria2 links with TLS certificate pins, Salamander, Gecko and UDP port hopping.
- Updated the pinned Xray core to 26.11.9 on Windows and macOS.
- Fixed Trojan outbound compatibility and stale Chrome proxy state after the core stops.
- Added Marzban and PasarGuard link-list formats and preserved profiles shared between subscriptions.
- Made the popup more compact and added the Chrome Web Store link to About.
- Restored macOS executable bits and added GitHub checks and release packaging.

# 0.7.5 — 2026-10-03

- Setup guide split into **Chrome Web Store** and **GitHub installation**, each with separate Windows and macOS steps and the correct command paths.
- **Split tunneling** in its own top-menu tab: save up to 200 domains that should bypass this extension's proxy, including their subdomains.
- macOS automatic Xray downloads pinned to **26.6.27** for Intel and Apple Silicon; rebuilt companion ZIPs.
- Matching English and Persian instructions, updated privacy information and version labels.

# 0.7.4

- Companion packages are now downloaded from the repository itself: the ZIPs live in `downloads/` and the extension links to `raw/main/downloads/<name>` instead of a GitHub release page. `tools/build-companion.py` writes there.
- New logo everywhere: extension icons (16/32/48/128), the in-app brand mark, the vector icon and the Web Store promo image (`store/promo-440x280.png`) now use the new Xray logo, with transparent rounded corners.
- Version bumped to 0.7.4 across the extension, package, documentation and dev preview.

# 0.7.3

- English is confirmed as the first-run language across the extension, the release script and the test suite (previously only the runtime default had been switched; `tools/build-release.py` and `tests/languages.test.mjs` still assumed Persian and were out of sync).
- `extension/privacy.html` and `PRIVACY.md` now show the English section first, with `lang="en" dir="ltr"` as the page default; the Persian section remains available below.
- Restored the executable permission on the macOS installer scripts (`install.command`, `uninstall.command`, `XrayChromeHost.command`, `TcpProbe.command`), which had been stripped when this source archive was packaged.
- Synced the stale `0.7.0` version references across `README.fa.md`, `PRIVACY.md`/`PRIVACY.fa.md`, `START-HERE.fa.md`, `VALIDATION.md`, `design-qa.md`, `release/README.md`, `store/LISTING.md`, `store/README.md`, `store/PUBLISH.fa.md` and the dev-preview tool to the current `0.7.3`.
- `README.md` is now a full English translation of the detailed `README.fa.md` (it was previously a short stub), with the language feature line updated to English-by-default.
- Simpler companion install: new `tools/build-companion.py` (`npm run companion`) builds small `xray-companion-windows.zip` and `xray-companion-macos.zip` packages with fixed names and correct executable bits; the Setup guide now links straight to the package for your computer and describes double-click installation (Windows) and right-click Open (macOS), keeping the ID-carrying command for the Store version.
- macOS guide commands now use the flat package layout (`./install.command`, `./uninstall.command`).
- All 54 Node.js tests pass again (`npm test`).

# 0.7.2

- Fixed first-run language to English.

# 0.7.1

- Fixed default language initialization to English.

# تغییرات

## 0.7.0 — 2026-09-27

- بازطراحی هر پنج تب با تم سرمه‌ای و آبی نئون مطابق تصاویر مرجع
- افزودن تصاویر محلی سپر، کره زمین، لپ‌تاپ و وضعیت‌های خالی با فرمت بهینه WebP
- فونت وزیرمتن و آیکون‌های محلی، تب‌های آیکون‌دار، وضعیت اتصال و دکمه‌های خواناتر
- کارت‌های کانفیگ با پینگ، انتخاب و منوی سه‌نقطه برای تست تکی و حذف
- نمایش پرچم فقط بر اساس نشانه موجود در نام کانفیگ، بدون موقعیت‌یابی شبکه
- طراحی تازه راهنمای نصب Windows/macOS و صفحه درباره ما
- حفظ ترجمه فارسی و انگلیسی، کنترل با صفحه‌کلید، کنتراست و کاهش حرکت
- حفظ منطق اتصال، پردازش کانفیگ، سابسکریپشن، پینگ و Native Messaging
- حفظ شناسه افزونه برای ارتقای نسخه دستی و برنامه مکمل سازگار 0.7.0
- افزودن پیش‌نمایش توسعه مستقل با داده‌های نمونه؛ فایل‌های پیش‌نمایش در اجرای افزونه استفاده نمی‌شوند

**ارتقا:** اتصال را قطع کنید، پوشه `extension` را در همان مسیر قبلی جایگزین کنید و در `chrome://extensions` روی Reload بزنید. افزونه را حذف نکنید تا داده‌های محلی حفظ شوند. این خروجی مخصوص گیت‌هاب است و بسته جدید استور در آن تولید نشده است.

## 0.7.0 — 2026-09-27

- فارسی پیش‌فرض و تغییر فوری به انگلیسی با دکمه زبان؛ ذخیره انتخاب و تغییر جهت RTL/LTR
- ترجمه تب‌ها، وضعیت‌ها، خطاهای برنامه، برچسب‌ها، راهنمای نصب و دستورهای کپی
- راه‌اندازهای install-windows.cmd و uninstall-windows.cmd برای رفع مسدودی همان اسکریپت دانلودشده، بدون تغییر سیاست دائمی سیستم
- پشتیبانی شناسه واقعی نسخه Chrome Web Store در نصب‌کننده‌های Windows و macOS و درج خودکار آن در دستور راهنما
- حذف دسترسی اجباری همه وب‌سایت‌ها؛ دریافت مجوز اختیاری دامنه اشتراک در زمان افزودن یا به‌روزرسانی
- دریافت سابسکریپشن فقط از لینک مستقیم HTTPS، بدون کوکی و بدون دنبال‌کردن تغییر مسیر؛ لینک‌های HTTP قبلی باید جایگزین شوند
- افزودن حریم خصوصی فارسی و انگلیسی، متن استور، راهنمای ناشر و بسته اختصاصی استور با manifest در ریشه
- حفظ پینگ HTTPS، اجرای دو تست هم‌زمان و رابط ساده مدیریت نسخه 0.4.1
- تست زبان و مجوز دریافت اشتراک؛ افزودن گردش‌کار GitHub برای بررسی کد و راه‌انداز Windows

**ارتقا:** اتصال را قطع کنید، فایل‌ها را در مسیر قبلی جایگزین کنید و Reload بزنید. برای نسخه استور، نصب‌کننده همراه را با دستور تب آموزش همان افزونه اجرا کنید تا شناسه درست ثبت شود. داده‌های نسخه دستی و استور با شناسه متفاوت خودکار منتقل نمی‌شوند. این بسته امضای معتبر Windows ندارد؛ رفع همه هشدارهای سیستم یا پذیرش استور تضمین نشده است.

## 0.4.1 — 2026-09-27

- بازگرداندن مبنای پینگ به درخواست HTTPS از مسیر خود کانفیگ به مقصد آزمایش، با Xray موقت و پورت جدا
- بازگرداندن اجرای گروهی به روش قبلی با حداکثر دو تست هم‌زمان و مهلت ۸ ثانیه برای درخواست HTTPS
- جلوگیری از نمایش یا استفاده مجدد از نتیجه‌های TCP نسخه 0.4.0
- تست مستقل کانفیگ‌های دارای آدرس یکسان و اطلاعات ورود متفاوت
- حذف نوار جست‌وجو، نوار مرتب‌سازی و نوار پیشرفت از صفحه مدیریت
- حذف اسکرول داخلی فهرست‌ها و راهنما؛ استفاده از اسکرول یکپارچه صفحه با دسترسی ثابت به تب‌ها
- بازچینی ردیف‌ها با نام و پینگ خواناتر، دکمه‌های متنی انتخاب، تست پینگ و حذف
- نمایش واضح کانفیگ انتخاب‌شده و متصل، و جداسازی وضعیت «در انتظار» از «در حال تست»
- بهبود فاصله‌ها، وضعیت خالی، برچسب فیلدها، خوانایی متن، راهنمای نصب موتور و باز و بسته‌کردن گزارش خطا
- حفظ تم تیره، لینک‌های درباره ما، شناسه افزونه و منطق اتصال
- به‌روزرسانی تست‌ها و راهنما و شماره نسخه افزونه و بسته به `0.4.1`

**ارتقا از 0.4.0:** اتصال را قطع کنید، پوشه `extension` را در مسیر قبلی جایگزین کنید و در `chrome://extensions` روی Reload بزنید. برنامه مکمل 0.4.0 سازگار است و برای این اصلاح نصب مجدد لازم نیست. در نصب دستی تازه، حتماً پوشه `extension` را برای Load unpacked انتخاب کنید.

## 0.4.0 — 2026-09-27

- جایگزینی پینگ HTTPS رابط افزونه با اندازه‌گیری اتصال TCP به آدرس و پورت سرور؛ شامل زمان DNS در صورت نیاز
- آغاز تست همه مقصدهای یکتا به صورت هم‌زمان، حذف صف دو‌تایی و حذف نیاز به اجرای Xray موقت برای پینگ
- استفاده از نتیجه مشترک برای کانفیگ‌هایی با آدرس و پورت یکسان، بدون حذف یا ادغام کانفیگ‌ها
- تعیین مهلت ۴ ثانیه برای هر مقصد و نمایش جداگانه نتیجه موفق، بی‌پاسخ و خطا
- افزودن ارتباط گروهی Native Messaging، نمایش تدریجی نتایج و توقف تست‌های باقی‌مانده با حفظ نتایج کامل‌شده
- جلوگیری از استفاده از نتیجه قدیمی HTTPS و جلوگیری از ثبت نتیجه برای کانفیگ حذف‌شده یا تغییریافته
- افزودن جست‌وجو و مرتب‌سازی کانفیگ‌ها بر اساس نام یا کمترین پینگ
- فشرده‌سازی فهرست‌های طولانی، جلوگیری از بیرون‌زدگی متن و دکمه‌ها و مشخص‌کردن کانفیگ متصل
- افزودن نوار پیشرفت، بهبود وضعیت دکمه‌های تست و تکمیل پیمایش تب‌ها با صفحه‌کلید
- جلوگیری از تغییر نمایشی کانفیگ متصل از داخل تب مدیریت؛ انتخاب جدید بعد از قطع اتصال انجام می‌شود
- افزودن پشتیبانی تست گروهی TCP به برنامه‌های همراه Windows و macOS و هماهنگی نسخه‌ها روی `0.4.0`
- حفظ شناسه ثابت افزونه و ساختار کانفیگ اتصال، بدون افزودن مجوز جدید
- به‌روزرسانی راهنمای داخل افزونه، README و تست‌های مرتبط با قابلیت TCP

**ارتقا از 0.3.9:** اتصال را قطع کنید، فایل‌های نسخه جدید را در مسیر قبلی جایگزین کنید، نصب‌کننده برنامه مکمل همین بسته را دوباره اجرا کنید و سپس افزونه را Reload کنید. حذف افزونه لازم نیست. نصب مجدد برنامه مکمل برای پینگ TCP ضروری است؛ نصب عادی Windows همچنان هسته موجود را حفظ می‌کند.

**معنای پینگ:** پاسخ TCP فقط دسترسی به پورت سرور را نشان می‌دهد و به معنی تأیید UUID، رمز، TLS/REALITY، انتقال UDP یا اتصال اینترنت کانفیگ نیست.

## 0.3.9

- اصلاح ساختار کانفیگ خروجی VLESS با استفاده از `settings.vnext` و `users`
- اصلاح ساختار کانفیگ خروجی VMess AEAD با استفاده از `settings.vnext`، `users` و `alterId: 0`
- اصلاح ساختار کانفیگ خروجی Shadowsocks با استفاده از `settings.servers`
- اصلاح تعیین نوع انتقال در کانفیگ Xray با استفاده از `streamSettings.network`
- تنظیم دانلود خودکار نصب‌کننده Windows روی نسخه `v25.8.3` هسته Xray
- حفظ هسته Xray موجود هنگام نصب مجدد در حالت عادی، بدون دانلود غیرضروری
- افزودن گزینه `-ForceDownload` برای دانلود مجدد هسته و حفظ امکان نصب با فایل محلی از طریق `-XrayExe`
- بهبود دریافت فایل در Windows PowerShell 5.1 با `-UseBasicParsing`، نمایش مراحل نصب و پیام‌های خطای روشن‌تر
- تعیین مهلت پیش‌فرض ۳۰ ثانیه برای دریافت اطلاعات انتشار و ۱۸۰ ثانیه برای دانلود؛ قابل تنظیم با `-MetadataTimeoutSec` و `-DownloadTimeoutSec`
- نمایش مسیر دقیق پوشه `extension` در پایان نصب Windows برای انتخاب در `Load unpacked`
- افزودن تب «آموزش اتصال» با راهنمای جداگانه Windows و macOS، نصب برنامه مکمل، افزودن کانفیگ و سابسکریپشن، تست اتصال و رفع خطا
- افزودن دکمه کپی دستورهای نصب و حذف برنامه مکمل در تب آموزش
- توضیح تفاوت نصب افزونه از Chrome Web Store و بارگذاری دستی نسخه GitHub در راهنما
- افزودن لینک وب‌سایت [آنی‌سافت](https://anisoft.ir) به بخش «درباره ما»
- فشرده‌سازی چیدمان «درباره ما»، کاهش فاصله‌های خالی و اصلاح ارتفاع صفحه با حفظ تم تیره
- هماهنگ‌کردن شماره نسخه در `manifest.json` و `package.json` روی `0.3.9`
- حفظ شناسه ثابت افزونه برای ادامه استفاده از کانفیگ‌های ذخیره‌شده هنگام به‌روزرسانی بدون حذف افزونه
- به‌روزرسانی README و راهنمای نصب، استفاده و عیب‌یابی

**راهنمای ارتقا:** ابتدا اتصال را قطع کنید، فایل‌های نسخه جدید را در مسیر قبلی جایگزین کنید، نصب‌کننده برنامه مکمل سیستم‌عامل خود را دوباره اجرا کنید و سپس افزونه را در `chrome://extensions` با **Reload** به‌روزرسانی کنید. حذف افزونه لازم نیست.

**هسته Windows:** در نصب مجدد عادی، هسته موجود حفظ می‌شود؛ گزینه `-ForceDownload` نسخه `v25.8.3` را دوباره دانلود می‌کند و به معنی دریافت جدیدترین نسخه Xray نیست.

## 0.3.3 — 2026-09-24

- افزودن تب «درباره ما» با لینک‌های [گیت‌هاب](https://github.com/pesarakloo) و [تلگرام](https://t.me/anivpn)
- حفظ تم تیره، رنگ‌بندی و کارت‌های رابط فارسی
- نمایش پینگ HTTPS هر کانفیگ در فهرست مدیریت، منوی انتخاب و صفحه اتصال
- تست تکی و گروهی با حداکثر دو اجرای هم‌زمان، توقف صف و ذخیره زمان آخرین نتیجه
- اندازه‌گیری مستقل از اتصال فعال با Xray موقت روی پورت Loopback جدا در Windows و macOS
- مدیریت Timeout، کانفیگ نامعتبر، حذف پروفایل حین تست و برنامه همراه قدیمی
- افزودن قابلیت تست پینگ به برنامه‌های همراه Windows و macOS
- به‌روزرسانی تست قدیمی WMI برای هماهنگی با اجرای مستقیم پردازش در Windows

برای فعال‌شدن پینگ، برنامه همراه این بسته باید دوباره نصب و افزونه Reload شود.

## 0.3.1

- حذف استفاده از WMI برای ایجاد پردازش Xray در Windows
- به‌روزرسانی راه‌اندازی هسته با اجرای مستقیم پردازش در برنامه همراه Windows
- حفظ تغییرات Parser و پردازش پارامترهای کانفیگ

## 0.3.0 — 2026-09-24

- تغییر راه‌اندازی Xray در Windows برای جلوگیری از بسته‌شدن آن پس از پایان پیام Native Messaging، با استفاده از WMI در این نسخه
- افزودن پردازش پارامترهای لینک اشتراک‌گذاری 3x-ui برای XHTTP، TLS، REALITY، FinalMask و mKCP
- تبدیل `headerType` و `seed` قدیمی mKCP به `finalmask.udp` از نوع `mkcp-legacy`
- افزودن پردازش `obfs-local;obfs=http` در لینک Shadowsocks
- افزودن نگاشت پارامترهای پیشرفته TLS و REALITY به کانفیگ خروجی
- اعتبارسنجی ترکیب REALITY و نوع انتقال و حالت XHTTP پیش از اجرای هسته
- افزودن تست‌های VMess gRPC، XHTTP، FinalMask، TLS پیشرفته و چرخه اجرای برنامه همراه Windows

## 0.2.1 — 2026-09-24

- رفع خطای Parse نصب‌کننده در Windows PowerShell 5.1 با حذف وابستگی متن اسکریپت به کدگذاری فارسی
- مشخص‌کردن UTF-8 برای کامپایل برنامه همراه Windows
- حذف وابستگی macOS به Xcode، Swift و Command Line Tools
- جایگزینی برنامه همراه macOS با نسخه‌ای بر پایه ابزارهای داخلی سیستم
- دانلود بسته Xray متناسب با معماری Apple Silicon یا Intel

## 0.2.0 — 2026-09-24

- ارائه یک افزونه مشترک برای Windows و macOS
- تفکیک برنامه‌های همراه در `native-hosts/windows` و `native-hosts/macos`
- ارائه نخستین Native Host بومی macOS با Swift
- نصب خودکار Xray برای Apple Silicon و Intel
- ثبت Native Messaging در مسیر کاربر Google Chrome روی macOS
- بررسی SHA-256 بسته Xray در صورت ارائه digest رسمی
- نصب و حذف مستقل برنامه همراه برای هر سیستم‌عامل

## 0.1.0 — 2026-09-24

- انتشار نسخه اولیه Windows
- افزونه Chrome Manifest V3 با رابط فارسی
- افزودن ورود لینک‌های VLESS، VMess AEAD، Shadowsocks و Trojan
- افزودن Subscription و مدیریت کانفیگ‌ها
- برنامه همراه Native Messaging برای اجرای Xray
- اعمال پراکسی در Chrome با اتصال محلی Loopback
- محدودسازی WebRTC غیرپراکسی هنگام اتصال و نمایش گزارش خطا
- نصب برنامه همراه در حساب کاربری بدون نیاز به Administrator

