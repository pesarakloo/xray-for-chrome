import test from "node:test";
import assert from "node:assert/strict";
import { buildOutbound } from "../extension/modules/xray-config.js";
import { decodeSubscriptionPayload, parseLinkList, parseProfileLink } from "../extension/modules/parser.js";

const pin = "ab".repeat(32);
const base64Pin = Buffer.from(pin, "hex").toString("base64");
const base = "hysteria2://fixture@edge.example:443";
const link = (prefix, query) => prefix + "?" + new URLSearchParams(query);

test("imports a 3x-ui Hysteria2 URI with TLS names, hex pins, Gecko and port hopping", () => {
  const uri = link(base, {
    security: "tls", fp: "chrome", alpn: "h3", sni: "edge.example",
    vcn: "alt.example,edge.example", pinSHA256: pin, ech: "fixture-ech",
    obfs: "gecko", "obfs-password": "demo+token", minPacketSize: "512", maxPacketSize: "1200",
    mport: "20000-20010,24000"
  }) + "#%D8%AA%D8%B3%D8%AA";
  const profile = parseProfileLink(uri);
  assert.equal(profile.name, "تست");
  const outbound = buildOutbound(profile);
  assert.equal(outbound.protocol, "hysteria");
  assert.deepEqual(outbound.settings, { address: "edge.example", port: 443, version: 2 });
  const stream = outbound.streamSettings;
  assert.equal(stream.network, "hysteria");
  assert.equal(stream.security, "tls");
  assert.deepEqual(stream.hysteriaSettings, { version: 2, auth: "fixture", udpIdleTimeout: 60 });
  assert.equal(stream.tlsSettings.serverName, "edge.example");
  assert.equal(stream.tlsSettings.verifyPeerCertByName, "alt.example,edge.example");
  assert.equal(stream.tlsSettings.pinnedPeerCertSha256, pin);
  assert.equal(stream.tlsSettings.echConfigList, "fixture-ech");
  assert.equal(stream.tlsSettings.fingerprint, "chrome");
  assert.deepEqual(stream.tlsSettings.alpn, ["h3"]);
  assert.deepEqual(stream.finalmask.udp, [
    { type: "salamander", settings: { password: "demo+token", packetSize: "512-1200" } },
    { type: "udphop", settings: { mode: "intervalremote", interval: "5-10", remotePorts: "20000-20010,24000" } }
  ]);
});

test("imports Hysteria2 alias, IPv6, encoded user/password and ports in the authority", () => {
  const uri = "hy2://alice:some%3Athing@[2001:db8::10]:443,444-448/?udpIdleTimeout=120&upMbps=30&down=50";
  const outbound = buildOutbound(parseProfileLink(uri));
  assert.equal(outbound.settings.address, "2001:db8::10");
  assert.equal(outbound.settings.port, 443);
  const { finalmask, tlsSettings, hysteriaSettings } = outbound.streamSettings;
  assert.equal(hysteriaSettings.auth, "alice:some:thing");
  assert.equal(hysteriaSettings.udpIdleTimeout, 120);
  assert.deepEqual(tlsSettings.alpn, ["h3"]);
  assert.equal(finalmask.udp[0].settings.remotePorts, "443,444-448");
  assert.deepEqual(finalmask.quicParams, { brutalUp: "30 mbps", brutalDown: "50 mbps", congestion: "brutal" });
});

test("imports PasarGuard Hysteria2 syntax and migrates legacy FinalMask port hopping", () => {
  const fm = JSON.stringify({
    udp: [{ type: "salamander", settings: { password: "from-mask" } }],
    quicParams: { congestion: "bbr", keepAlivePeriod: "10s", udpHop: { ports: "4000-4010", interval: "10-20" } }
  });
  const uri = link("hysteria2://alice:fixture@pw.example:8443", {
    allowInsecure: "1", pcs: base64Pin, pinSHA256: base64Pin, sni: "pw.example",
    mports: "3000-3010", obfs: "salamander", "obfs-password": "other-value", fm
  });
  const outbound = buildOutbound(parseProfileLink(uri));
  const stream = outbound.streamSettings;
  assert.equal(stream.tlsSettings.pinnedPeerCertSha256, pin);
  assert.equal(stream.tlsSettings.allowInsecure, undefined);
  assert.equal(stream.hysteriaSettings.auth, "alice:fixture");
  assert.equal(stream.finalmask.udp[0].settings.password, "from-mask");
  assert.equal(stream.finalmask.udp[1].settings.remotePorts, "4000-4010");
  assert.equal(stream.finalmask.udp[1].settings.interval, "10-20");
  assert.deepEqual(stream.finalmask.quicParams, { congestion: "bbr", keepAlivePeriod: 10 });
  assert.equal(buildOutbound(parseProfileLink(link(base, { mports: "3040-3050" })))
    .streamSettings.finalmask.udp[0].settings.remotePorts, "3040-3050");
});

test("reads Hysteria2-only Base64 subscriptions and rejects invalid TLS and port options", () => {
  const encoded = Buffer.from("#profile-title: fixture\r" + base + "#demo", "utf8").toString("base64url");
  assert.equal(parseLinkList(decodeSubscriptionPayload(encoded)).profiles[0].protocol, "hysteria");
  assert.throws(() => parseProfileLink(link(base, { security: "reality" })), /TLS/);
  assert.throws(() => parseProfileLink(link(base, { mport: "443-65536" })), /Hysteria2/);
  assert.throws(() => buildOutbound(parseProfileLink(link(base, { insecure: "1" }))), /allowInsecure/);
  assert.throws(() => buildOutbound(parseProfileLink(link(base, { pinSHA256: "bad-pin" }))), /SHA-256/);
});
