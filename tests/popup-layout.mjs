import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";

const extension = fileURLToPath(new URL("../extension", import.meta.url));
const tabNames = ["connect", "import", "manage", "routing", "guide", "about"];

async function checkTabs(page) {
  for (const name of tabNames) {
    await page.$eval('.tab[data-tab="' + name + '"]', (tab) => tab.click());
    const layout = await page.evaluate(() => {
      const header = document.querySelector(".app-header").getBoundingClientRect();
      const shellElement = document.querySelector(".app-shell");
      const shell = shellElement.getBoundingClientRect();
      const active = document.querySelector(".tab-panel.active");
      const panel = active.getBoundingClientRect();
      return {
        tab: active.id,
        headerTop: header.top,
        headerBottom: header.bottom,
        panelTop: panel.top,
        panelBottom: panel.bottom,
        panelOverflow: active.scrollWidth - active.clientWidth,
        shellLeft: shell.left,
        shellWidth: shell.width,
        shellHeight: shell.height,
        viewportWidth: innerWidth,
        viewportHeight: innerHeight,
        background: getComputedStyle(shellElement).backgroundImage,
      };
    });
    assert.equal(layout.tab, "tab-" + name);
    assert.match(layout.background, /orbit\.webp/);
    assert.equal(layout.headerTop, 0, JSON.stringify(layout));
    assert.equal(layout.shellLeft, 0, JSON.stringify(layout));
    assert.ok(layout.shellWidth <= layout.viewportWidth && layout.shellHeight <= layout.viewportHeight, JSON.stringify(layout));
    assert.ok(Math.abs(layout.panelTop - layout.headerBottom) < 1, JSON.stringify(layout));
    assert.ok(layout.panelBottom <= layout.viewportHeight + 1, JSON.stringify(layout));
    assert.ok(layout.panelOverflow <= 2, JSON.stringify(layout));
  }
}

async function checkConnectDirection(page, direction) {
  const layout = await page.evaluate(() => {
    const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
    const details = [
      { action: rect("#pingSelectedButton"), value: rect("#selectedProtocol") },
      { action: rect("#showLogsButton"), value: rect(".engine-info") },
    ];
    const name = document.querySelector("#selectedProfileName");
    return {
      direction: document.documentElement.dir,
      groups: details.map(({ action, value }) => ({ action: action.x, value: value.x })),
      label: rect(".selected-name > span").toJSON(),
      name: name.getBoundingClientRect().toJSON(),
      nameDirection: getComputedStyle(name).direction,
      nameText: name.textContent,
    };
  });
  assert.equal(layout.direction, direction);
  const rtl = direction === "rtl";
  for (const { action, value } of layout.groups) assert.ok(rtl ? action > value : action < value, JSON.stringify(layout.groups));
  assert.equal(layout.nameText, "DE Test");
  assert.equal(layout.nameDirection, "ltr");
  const edge = rtl ? "right" : "left";
  assert.ok(Math.abs(layout.name[edge] - layout.label[edge]) <= 1);
}

async function checkGuideScroll(page) {
  await page.$eval('.tab[data-tab="guide"]', (tab) => tab.click());
  for (const method of ["store", "github"]) {
    await page.$eval('[data-guide-method="' + method + '"]', (button) => button.click());
    for (const os of ["windows", "macos"]) {
      const route = "#guide-" + method + "-" + os;
      await page.$eval(route + "-button", (button) => button.click());
      const steps = await page.$eval(route, (panel) => ({
        visible: panel.getClientRects().length > 0,
        count: panel.querySelectorAll(".guide-steps > li").length,
        command: panel.querySelector('[data-guide-command="install"]').textContent,
      }));
      assert.ok(steps.visible && steps.count >= 3, route);
      assert.match(steps.command, /kcefgbldpcaoicjpdcmilahhlcbcflpj/);
    }
  }
  const scroll = await page.$eval("#tab-guide", (panel) => {
    panel.scrollTop = panel.scrollHeight;
    return {
      content: panel.scrollTop,
      document: window.scrollY,
      header: document.querySelector(".app-header").getBoundingClientRect().top,
    };
  });
  assert.ok(scroll.content > 0, "Long setup instructions must scroll inside their tab");
  assert.equal(scroll.document, 0);
  assert.equal(scroll.header, 0);

  await page.$eval('.tab[data-tab="about"]', (tab) => tab.click());
  await page.$eval('.tab[data-tab="guide"]', (tab) => tab.click());
  assert.equal(await page.$eval("#tab-guide", (panel) => panel.scrollTop), 0);
}

async function chooseLanguage(page, language) {
  await page.waitForSelector("#languageSelect:enabled");
  assert.deepEqual(await page.select("#languageSelect", language), [language]);
  await page.waitForFunction((lang) => document.documentElement.lang === lang, {}, language);
}

test("Chrome toolbar popup keeps its size and fits the tabs in all four languages", { timeout: 70_000 }, async () => {
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    pipe: true,
    timeout: 20_000,
    protocolTimeout: 15_000,
    enableExtensions: [extension],
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--window-size=1280,900"],
  });
  try {
    const extensionOrigin = "chrome-extension://kcefgbldpcaoicjpdcmilahhlcbcflpj";
    const popupUrl = extensionOrigin + "/popup/popup.html";
    const controller = await browser.newPage();
    await controller.goto(extensionOrigin + "/privacy.html");
    assert.match(await controller.$eval("body", (body) => getComputedStyle(body).backgroundImage), /orbit\.webp/);
    for (const language of ["fa", "ru", "zh-CN", "en"]) {
      await controller.goto(extensionOrigin + "/privacy.html#" + language);
      const visiblePolicies = () => controller.$$eval(".policy", (sections) =>
        sections.filter((section) => section.getClientRects().length > 0).map((section) => section.id));
      assert.deepEqual(await visiblePolicies(), [language]);
      await controller.click("#" + language + " .policy-nav a");
      assert.deepEqual(await visiblePolicies(), [language]);
    }
    await controller.evaluate(() => chrome.action.openPopup());
    const popupTarget = await browser.waitForTarget(
      (target) => target.type() === "page" && target.url() === popupUrl,
    );
    const popup = await popupTarget.asPage();
    await popup.waitForSelector('.tab[role="tab"]');
    await popup.waitForFunction(() => innerWidth >= 440 && innerHeight >= 538);
    const initial = await popup.evaluate(() => ({ width: innerWidth, height: innerHeight }));
    assert.ok(Math.abs(initial.width - 442) <= 2 && Math.abs(initial.height - 540) <= 2, JSON.stringify(initial));
    await checkTabs(popup);
    for (const [language, direction, connectLabel] of [
      ["ru", "ltr", "Подключение"],
      ["zh-CN", "ltr", "连接"],
      ["fa", "rtl", "اتصال"],
    ]) {
      await chooseLanguage(popup, language);
      assert.equal(await popup.$eval("html", (html) => html.dir), direction);
      assert.equal(await popup.$eval("#nav-connect", (tab) => tab.textContent.trim()), connectLabel);
      await checkTabs(popup);
      assert.deepEqual(await popup.evaluate(() => ({ width: innerWidth, height: innerHeight })), initial);
    }
    await checkGuideScroll(popup);
    assert.deepEqual(await popup.evaluate(() => ({ width: innerWidth, height: innerHeight })), initial);

    const narrow = await browser.newPage();
    await browser.defaultBrowserContext().overridePermissions(extensionOrigin, ["clipboard-read", "clipboard-write"]);
    await narrow.evaluateOnNewDocument(() => {
      // Model the browser's permission choice and the native host's version response.
      const request = chrome.permissions.request.bind(chrome.permissions);
      chrome.permissions.request = (details) => {
        if (details.permissions?.length === 1 && details.permissions[0] === "clipboardRead") {
          window.clipboardRequests = (window.clipboardRequests || 0) + 1;
          return Promise.resolve(Boolean(window.allowPaste));
        }
        return request(details);
      };
      const send = chrome.runtime.sendMessage.bind(chrome.runtime);
      chrome.runtime.sendMessage = (message, callback) => {
        if (message.action === "logs") {
          queueMicrotask(() => callback({ ok: true, data: { logs: "Fixture report" } }));
          return;
        }
        if (message.action === "nativeStatus") {
          queueMicrotask(() => callback({
            ok: true,
            data: { version: "Xray 26.11.9 (Xray, Penetrates Everything.) build (go1.26 linux/amd64)" },
          }));
          return;
        }
        return send(message, callback);
      };
    });
    await narrow.setViewport({ width: 320, height: 410, deviceScaleFactor: 1.5 });
    await narrow.goto(popupUrl);
    await narrow.waitForFunction(() => document.documentElement.lang === "fa");
    await narrow.waitForFunction(() => document.querySelector("#engineVersion").textContent === "26.11.9");
    assert.equal(await narrow.$eval(".engine-info", (line) => line.innerText.trim().replace(/\s+/g, " ")), "نسخهٔ ایکس‌ری 26.11.9");
    await checkTabs(narrow);
    await checkGuideScroll(narrow);
    for (const language of ["ru", "zh-CN"]) {
      await chooseLanguage(narrow, language);
      await narrow.reload();
      await narrow.waitForFunction((lang) => document.documentElement.lang === lang, {}, language);
      await checkTabs(narrow);
      assert.equal(await narrow.$eval("#privacyLink", (link) => link.hash), "#" + language);
    }
    await chooseLanguage(narrow, "en");
    assert.equal(await narrow.$eval(".engine-info", (line) => line.innerText.trim().replace(/\s+/g, " ")), "Xray Version 26.11.9");
    await checkTabs(narrow);

    await narrow.evaluate(() => chrome.storage.session.set({
      subscriptionDraft: {
        name: "Test subscription",
        url: "https://sub.example/sub",
        expiresAt: Date.now() + 60_000,
      },
    }));
    await narrow.reload();
    await narrow.waitForSelector("#tab-import:not([hidden])");
    assert.equal(await narrow.$eval("#subscriptionUrl", (field) => field.value), "https://sub.example/sub");
    assert.equal(await narrow.$eval("#subscriptionName", (field) => field.value), "Test subscription");

    await narrow.bringToFront();
    const subscriptionLink = "https://sub.example/pasted";
    const pasteSub = '[data-paste-field="subscriptionUrl"]';
    await narrow.evaluate((text) => navigator.clipboard.writeText(text), subscriptionLink);
    await narrow.click(pasteSub);
    await narrow.waitForFunction((selector) => window.clipboardRequests === 1 && !document.querySelector(selector).disabled, {}, pasteSub);
    assert.equal(await narrow.$eval("#subscriptionUrl", (field) => field.value), "https://sub.example/sub");

    await narrow.evaluate(() => { window.allowPaste = true; });
    await narrow.click(pasteSub);
    await narrow.waitForFunction((text) => document.querySelector("#subscriptionUrl").value === text, {}, subscriptionLink);

    const configs = [
      "vless://11111111-1111-4111-8111-111111111111@de.example:443?security=tls#DE%20Test",
      "vless://22222222-2222-4222-8222-222222222222@fr.example:443?security=tls#%F0%9F%87%AB%F0%9F%87%B7%20Test",
      "vless://33333333-3333-4333-8333-333333333333@other.example:443?security=tls#Unmarked",
    ].join("\n");
    await narrow.evaluate((text) => navigator.clipboard.writeText(text), configs);
    await narrow.click('[data-paste-field="manualLinks"]');
    await narrow.waitForFunction((text) => document.querySelector("#manualLinks").value === text, {}, configs);
    await narrow.click("#importButton");

    await narrow.waitForSelector("#profilePicker:not(.hidden)");
    const options = await narrow.$eval("#profileSelect", (select) => [...select.options].map((option) => option.value));
    assert.equal(options.length, 3);
    for (const [index, code] of [[0, "de"], [1, "fr"]]) {
      await narrow.select("#profileSelect", options[index]);
      await narrow.waitForFunction((country) => {
        const flag = document.querySelector("#selectedProfileEmblem .profile-flag");
        return flag?.src.endsWith("/" + country + ".svg") && flag.naturalWidth > 0;
      }, {}, code);
    }
    await narrow.select("#profileSelect", options[2]);
    await narrow.waitForSelector("#selectedProfileEmblem .icon-server", { visible: true });

    await narrow.select("#profileSelect", options[0]);
    await checkConnectDirection(narrow, "ltr");
    for (const language of ["ru", "zh-CN"]) {
      await chooseLanguage(narrow, language);
      await checkTabs(narrow);
    }
    await narrow.$eval("#nav-connect", (tab) => tab.click());
    await chooseLanguage(narrow, "fa");
    await checkConnectDirection(narrow, "rtl");

    const reportIcon = "#showLogsButton .icon-info-circle";
    await narrow.waitForSelector(reportIcon, { visible: true });
    await narrow.click("#showLogsButton");
    await narrow.waitForSelector('#showLogsButton[aria-expanded="true"]');
    await narrow.waitForSelector(reportIcon, { visible: true });
    await narrow.click("#showLogsButton");
    await narrow.waitForSelector('#showLogsButton[aria-expanded="false"]');
    await narrow.waitForSelector(reportIcon, { visible: true });

    await narrow.$eval('.tab[data-tab="manage"]', (tab) => tab.click());
    const nameLayout = await narrow.$eval("#tab-manage .item-heading", (heading) => {
      const name = heading.querySelector(".item-name");
      return { display: getComputedStyle(heading).display, nameWidth: name.clientWidth, headingWidth: heading.clientWidth };
    });
    assert.equal(nameLayout.display, "block");
    assert.equal(nameLayout.nameWidth, nameLayout.headingWidth);
  } finally {
    await browser.close();
  }
});
