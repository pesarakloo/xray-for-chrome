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

test("Chrome toolbar popup keeps its size and fits the tabs in both languages", { timeout: 70_000 }, async () => {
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
    await popup.$eval("#languageButton", (button) => button.click());
    await popup.waitForFunction(() => document.documentElement.lang === "fa");
    await checkTabs(popup);
    await checkGuideScroll(popup);
    assert.deepEqual(await popup.evaluate(() => ({ width: innerWidth, height: innerHeight })), initial);

    const narrow = await browser.newPage();
    await narrow.setViewport({ width: 320, height: 410, deviceScaleFactor: 1.5 });
    await narrow.goto(popupUrl);
    await narrow.waitForFunction(() => document.documentElement.lang === "fa");
    await checkTabs(narrow);
    await checkGuideScroll(narrow);
    await narrow.$eval("#languageButton", (button) => button.click());
    await narrow.waitForFunction(() => document.documentElement.lang === "en");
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
  } finally {
    await browser.close();
  }
});
