// Host permission is requested by the popup in a direct user gesture.
export function subscriptionOrigin(input) {
  let url;
  try { url = new URL(input); }
  catch { throw new Error("آدرس سابسکریپشن معتبر نیست."); }
  if (url.protocol !== "https:") throw new Error("سابسکریپشن باید با https شروع شود.");
  if (url.username || url.password) throw new Error("این لینک شامل نام کاربری یا رمز در آدرس است؛ لینک HTTPS بدون این بخش وارد کنید.");
  return `https://${url.hostname}/*`;
}

export async function requireSubscriptionAccess(input) {
  const origin = subscriptionOrigin(input);
  if (!await chrome.permissions.contains({ origins: [origin] })) {
    throw new Error("مجوز دریافت این سابسکریپشن داده نشده است؛ از دکمه افزودن یا به‌روزرسانی استفاده کنید.");
  }
}

// Marzban and PasarGuard expose format-specific URLs on the original HTTPS
// origin. Keep the token and query intact, including custom subscription paths.
export function subscriptionCandidates(input) {
  const original = new URL(input);
  const pathname = original.pathname.replace(/\/+$/, "");
  const formatted = pathname.match(/\/(?:v2ray(?:-json)?|links(?:_base64)?|xray|clash(?:[-_]meta)?|sing[-_]box|outline|wireguard|raw)$/i);
  const root = formatted ? pathname.slice(0, formatted.index) : pathname;
  if (root.split("/").filter(Boolean).length < 2) return [original.href];
  return [...new Set([original.href, ...["links", "links_base64", "v2ray"].map(format => {
    const candidate = new URL(original.href);
    candidate.pathname = root + "/" + format;
    return candidate.href;
  })])];
}
