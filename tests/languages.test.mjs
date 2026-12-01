import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { english, getLanguage, setLanguage, locale, t, localizeError } from '../extension/modules/i18n.js';
import { subscriptionOrigin } from '../extension/modules/subscription-access.js';
import { russian } from '../extension/modules/translations/ru.js';
import { simplifiedChinese } from '../extension/modules/translations/zh-CN.js';

test('first-run English default, Persian toggle, interpolation and error details', () => {
  assert.equal(getLanguage(), 'en');
  assert.equal(locale(), 'en-US');
  assert.equal(t('اتصال'), 'Connect');
  assert.equal(t('کانفیگ «{name}» حذف شود؟', { name: 'کاربر <script>' }), 'Delete profile “کاربر <script>”?');
  assert.equal(localizeError('خطای دریافت سابسکریپشن: HTTP 403'), 'Subscription request failed: HTTP 403');
  assert.equal(localizeError('کانفیگ توسط Xray رد شد: TLS handshake failed'), 'Xray rejected the configuration: TLS handshake failed');
  assert.equal(localizeError('هسته Xray نصب نیست؛ نصب‌کننده را دوباره اجرا کنید.'), 'Xray is missing. Run the companion installer again.');
  assert.equal(localizeError('external diagnostic 0x123'), 'external diagnostic 0x123');
  setLanguage('fa');
  assert.equal(locale(), 'fa-IR');
  assert.equal(t('اتصال'), 'اتصال');
  assert.equal(localizeError('خطای دریافت سابسکریپشن: HTTP 403'), 'خطای دریافت سابسکریپشن: HTTP 403');
  setLanguage('invalid');
  assert.equal(getLanguage(), 'fa');
  setLanguage('en');
  assert.equal(getLanguage(), 'en');
});

test('Russian and Simplified Chinese cover all messages and preserve interpolation', () => {
  const placeholders = (message) => [...message.matchAll(/\{\w+\}/g)].map(([key]) => key).sort();
  for (const [language, catalog, intlLocale, connect, error] of [
    ['ru', russian, 'ru-RU', 'Подключение', 'Xray отклонил конфигурацию: '],
    ['zh-CN', simplifiedChinese, 'zh-CN', '连接', 'Xray 拒绝了此配置：'],
  ]) {
    assert.deepEqual(Object.keys(catalog).sort(), Object.keys(english).sort());
    for (const [key, message] of Object.entries(english)) {
      assert.ok(catalog[key].trim(), key);
      assert.deepEqual(placeholders(catalog[key]), placeholders(message), key);
    }

    setLanguage(language);
    assert.equal(getLanguage(), language);
    assert.equal(locale(), intlLocale);
    assert.equal(t('اتصال'), connect);
    const raw = 'TLS handshake failed\nremote diagnostic {constructor} {code}';
    assert.equal(localizeError('کانفیگ توسط Xray رد شد: ' + raw), error + raw);
    assert.equal(localizeError(raw), raw);
  }
  setLanguage('en');
});

test('every static translatable label and attribute has a message in each catalog', async () => {
  const html = await readFile(new URL('../extension/popup/popup.html', import.meta.url), 'utf8');
  const keys = [...html.matchAll(/data-i18n(?:-placeholder|-aria-label|-title)?="([^"]+)"/g)];
  assert.ok(keys.length > 70);
  for (const [, encoded] of keys) {
    const key = encoded.replaceAll('&quot;', '"').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>');
    for (const catalog of [english, russian, simplifiedChinese]) assert.ok(catalog[key], key);
  }
  for (const lang of ['en', 'fa', 'ru', 'zh_CN']) {
    const file = JSON.parse(await readFile(new URL(`../extension/_locales/${lang}/messages.json`, import.meta.url), 'utf8'));
    assert.ok(file.appDescription.message.length > 0 && file.appDescription.message.length <= 132);
  }
});

test('subscription grants cover the requested HTTPS host without credentials', () => {
  assert.equal(subscriptionOrigin('https://sub.example:8443/private?token=secret'), 'https://sub.example/*');
  assert.equal(subscriptionOrigin('https://[::1]:8443/sub'), 'https://[::1]/*');
  for (const url of ['http://sub.example', 'file:///tmp/sub', 'javascript:alert(1)', 'https://user:pass@sub.example', 'broken']) {
    assert.throws(() => subscriptionOrigin(url));
  }
});

test('release manifest keeps optional site access, local code and no Incognito', async () => {
  const manifest = JSON.parse(await readFile(new URL('../extension/manifest.json', import.meta.url), 'utf8'));
  assert.equal(manifest.default_locale, 'en');
  assert.equal(manifest.incognito, 'not_allowed');
  assert.equal(manifest.host_permissions, undefined);
  assert.deepEqual(manifest.optional_host_permissions, ['https://*/*']);
  assert.equal(manifest.permissions.includes('clipboardRead'), false);
  assert.ok(manifest.optional_permissions.includes('clipboardRead'));
  assert.equal(manifest.content_security_policy.extension_pages, "script-src 'self'; object-src 'none'; base-uri 'none'");
});
