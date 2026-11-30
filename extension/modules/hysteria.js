function ports(value) {
  const parts = value.split(",").map(part => part.trim());
  for (const part of parts) {
    const range = part.match(/^(\d{1,5})(?:-(\d{1,5}))?$/);
    if (!range || +range[1] < 1 || +(range[2] || range[1]) > 65535 || +(range[2] || range[1]) < +range[1]) {
      throw new Error("پورت یا بازهٔ پرش پورت Hysteria2 معتبر نیست.");
    }
  }
  return parts.join(",");
}

// WHATWG URL does not accept the comma-separated ranges in the Hysteria URI spec.
export function hysteriaUrl(raw) {
  const match = raw.match(/^((?:hysteria2|hy2):\/\/[^/?#]*?)(:\d[\d,-]*)([/?#].*)?$/i);
  if (!match || !/[,-]/.test(match[2])) return { url: new URL(raw), hopPorts: "" };
  const hopPorts = ports(match[2].slice(1));
  const firstPort = hopPorts.split(/[,-]/, 1)[0];
  return { url: new URL(match[1] + ":" + firstPort + (match[3] || "")), hopPorts };
}

export function readHysteriaParameters(url, authorityPorts) {
  const q = url.searchParams;
  const first = (...keys) => keys.map(key => q.get(key)).find(Boolean) || "";
  const rawIdle = first("udpIdleTimeout", "udp_idle_timeout");
  const udpIdleTimeout = rawIdle ? Number(rawIdle) : 60;
  if (!Number.isInteger(udpIdleTimeout) || udpIdleTimeout < 2 || udpIdleTimeout > 600) {
    throw new Error("مهلت UDP در Hysteria2 باید بین ۲ تا ۶۰۰ ثانیه باشد.");
  }
  const obfs = first("obfs").toLowerCase();
  if (obfs && !["salamander", "gecko", "none"].includes(obfs)) {
    throw new Error("نوع obfs در Hysteria2 پشتیبانی نمی‌شود.");
  }
  const hopPorts = first("mport", "mports", "hopPorts") || authorityPorts;
  return {
    auth: url.username
      ? decodeURIComponent(url.username) + (url.password ? ":" + decodeURIComponent(url.password) : "")
      : first("auth", "password"),
    udpIdleTimeout,
    obfs,
    obfsPassword: first("obfs-password", "obfs_password", "obfsPassword"),
    minPacketSize: first("minPacketSize"),
    maxPacketSize: first("maxPacketSize"),
    hopPorts: hopPorts ? ports(hopPorts) : "",
    hopInterval: first("hopInterval", "hop-interval"),
    congestion: first("congestion"),
    bbrProfile: first("bbrProfile"),
    up: first("up", "upmbps", "upMbps", "brutalUp"),
    down: first("down", "downmbps", "downMbps", "brutalDown")
  };
}

function packetSize(minimum, maximum) {
  const min = Number(minimum || 512);
  const max = Number(maximum || 1200);
  if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1 || max < min || max > 2048) {
    throw new Error("بازهٔ اندازهٔ بسته Gecko در Hysteria2 معتبر نیست.");
  }
  return min + "-" + max;
}

function bandwidth(value) {
  return /^\d+(?:\.\d+)?$/.test(value) ? value + " mbps" : value;
}

function normalizeQuicNumbers(quic) {
  const limits = {
    initStreamReceiveWindow: [16384, Number.MAX_SAFE_INTEGER],
    maxStreamReceiveWindow: [16384, Number.MAX_SAFE_INTEGER],
    initConnectionReceiveWindow: [16384, Number.MAX_SAFE_INTEGER],
    maxConnectionReceiveWindow: [16384, Number.MAX_SAFE_INTEGER],
    maxIdleTimeout: [4, 120],
    keepAlivePeriod: [2, 60],
    maxIncomingStreams: [8, Number.MAX_SAFE_INTEGER]
  };
  for (const [key, [minimum, maximum]] of Object.entries(limits)) {
    if (!Object.hasOwn(quic, key)) continue;
    const value = quic[key];
    const parsed = typeof value === "string" ? Number(value.trim().replace(/s$/i, "")) : value;
    if (!Number.isSafeInteger(parsed) || parsed < 0) delete quic[key];
    else quic[key] = parsed === 0 ? 0 : Math.min(maximum, Math.max(minimum, parsed));
  }
}

export function applyHysteriaMask(finalmask, hysteria) {
  const udp = Array.isArray(finalmask.udp) ? finalmask.udp : [];
  const quic = finalmask.quicParams ?? {};
  if (typeof quic !== "object" || Array.isArray(quic)) {
    throw new Error("تنظیمات QUIC در Hysteria2 معتبر نیست.");
  }
  const legacyHop = quic.udpHop;
  delete quic.udpHop;
  normalizeQuicNumbers(quic);
  if (["salamander", "gecko"].includes(hysteria.obfs)) {
    let mask = udp.find(item => item?.type === "salamander");
    if (!mask) {
      mask = { type: "salamander", settings: {} };
      udp.push(mask);
    }
    mask.settings ??= {};
    mask.settings.password ||= hysteria.obfsPassword;
    if (!mask.settings.password) throw new Error("رمز obfs در Hysteria2 وجود ندارد.");
    if (hysteria.obfs === "gecko") {
      mask.settings.packetSize ||= packetSize(hysteria.minPacketSize, hysteria.maxPacketSize);
    }
  }
  if (!udp.some(mask => mask?.type === "udphop")) {
    const remotePorts = legacyHop?.ports || hysteria.hopPorts;
    if (remotePorts) {
      const interval = legacyHop?.interval || hysteria.hopInterval || "5-10";
      udp.push({ type: "udphop", settings: { mode: "intervalremote", interval, remotePorts } });
    }
  }
  if (!quic.brutalUp && hysteria.up) quic.brutalUp = bandwidth(hysteria.up);
  if (!quic.brutalDown && hysteria.down) quic.brutalDown = bandwidth(hysteria.down);
  if (!quic.congestion && hysteria.congestion) quic.congestion = hysteria.congestion;
  if (!quic.congestion && (quic.brutalUp || quic.brutalDown)) quic.congestion = "brutal";
  if (!quic.bbrProfile && hysteria.bbrProfile) quic.bbrProfile = hysteria.bbrProfile;
  if (udp.length) finalmask.udp = udp;
  else delete finalmask.udp;
  if (Object.keys(quic).length) finalmask.quicParams = quic;
  else delete finalmask.quicParams;
  return finalmask;
}
