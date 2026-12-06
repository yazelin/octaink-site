const Ce = [0, 1, 2, 3, 4, 5, 6, 7], _t = ["A", "B", "C", "D"], An = [0, 1, 2], Rn = [0, 3, 4, 5, 6, 7], He = (e) => [
  e(0),
  e(1),
  e(2),
  e(3),
  e(4),
  e(5),
  e(6),
  e(7)
], bn = () => ({ negate: !1, certainty: 3, intensity: 1 }), ut = (e) => ({
  sectors: He(e),
  core: "void",
  layers: 1
}), Jn = ({ inner: e, outer: n }) => e * 8 + n;
function Ft(e) {
  if (!Number.isInteger(e) || e < 0 || e > 63) throw new Error("Invalid root value");
  return { inner: Ce[Math.floor(e / 8)], outer: Ce[e % 8] };
}
const se = (e) => typeof e != "number" ? e : e <= 2 ? { press: e, reach: 0 } : { press: 0, reach: e }, Kn = (e) => Le(e) && An.some((n) => n === e.press) && Rn.some((n) => n === e.reach), Le = (e) => typeof e == "object" && e !== null && !Array.isArray(e), Ue = (e, n, t) => typeof e == "number" && Number.isInteger(e) && e >= n && e <= t;
function Nn(e) {
  return !Le(e) || !Array.isArray(e.sectors) || e.sectors.length !== 8 || e.core !== "dot" && e.core !== "void" || e.layers !== 1 && e.layers !== 2 ? !1 : e.sectors.every((n) => {
    if (!Le(n) || !(Ue(n.inner, 0, 7) && Ue(n.outer, 0, 7) || Kn(n.inner) && Kn(n.outer))) return !1;
    const { modifier: t, art: r } = n;
    return t !== void 0 && (!Le(t) || typeof t.negate != "boolean" || !Ue(t.certainty, 0, 3) || !Ue(t.intensity, 0, 3)) ? !1 : r === void 0 || Le(r) && Object.entries(r).every(([s, i]) => ["strength", "extension", "branching", "rotation", "bleeding"].includes(s) && typeof i == "number" && Number.isFinite(i));
  });
}
const Dn = { A: 3, B: 6, C: 1, D: 16 }, Ut = ["text", "decimal", "binary", "octal", "hex", "base64", "json"], Ht = { A: 3, B: 6, C: 1 };
function Yt(e, n) {
  return Array.from({ length: 8 }, (t, r) => {
    let s = 0;
    for (let i = 0; i < n; i++) {
      const o = r * n + i;
      s = s << 1 | e[o >> 3] >> 7 - o % 8 & 1;
    }
    return s;
  });
}
function Qn(e, n, t = 0) {
  const r = new Uint8Array(Math.ceil((e.length * n + t) / 8));
  return e.forEach((s, i) => {
    for (let o = 0; o < n; o++) {
      const a = i * n + o;
      r[a >> 3] |= (s >> n - 1 - o & 1) << 7 - a % 8;
    }
  }), r;
}
const ft = { 1: 12, 2: 11, 3: 15 }, jn = { 1: 13, 2: 12, 3: Dn.D };
function Xn(e) {
  const n = e >> 3, t = Ce[e & 7];
  if (n > 2 || t === 1 || t === 2) throw new Error("Invalid semantic gesture bits");
  return { press: n, reach: t };
}
function et(e) {
  return e.press << 3 | e.reach;
}
function qt(e, n = 3) {
  const t = jn[n];
  if (e.length % t !== 0) throw new Error("Invalid semantic byte length");
  const r = [];
  for (let s = 0; s < e.length; s += t) {
    const i = e.subarray(s, s + t), o = i[t - 1];
    if (o & 63) throw new Error("Invalid semantic reserved bits");
    const a = Yt(i, ft[n]), l = ut((h) => {
      const b = n === 1 ? a[h] >> 1 : a[h], f = b >> 5, { inner: m, outer: S } = n === 3 ? { inner: Xn(f >> 5), outer: Xn(f & 31) } : Ft(f);
      return {
        inner: se(m),
        outer: se(S),
        modifier: {
          negate: !!(b & 16),
          certainty: b >> 2 & 3,
          intensity: b & 3
        }
      };
    });
    l.core = o & 128 ? "dot" : "void", r.push(l);
  }
  return r;
}
function on(e) {
  if (typeof e != "number") throw new Error("Expected a single terminal");
  return e;
}
function Vt(e, n, t = n === "D" ? 3 : 2) {
  if (n === "D") {
    const r = Qn(e.sectors.map((s) => {
      const { negate: i, certainty: o, intensity: a } = s.modifier ?? bn(), { inner: l, outer: h } = s, f = (t === 3 ? et(se(l)) << 5 | et(se(h)) : Jn({ inner: on(l), outer: on(h) })) << 5 | Number(i) << 4 | o << 2 | a;
      return t === 1 ? f << 1 | +(s.modifier?.direction !== "in") : f;
    }), ft[t], 8);
    return r[r.length - 1] = +(e.core === "dot") << 7 | +(e.layers === 2) << 6, r;
  }
  return Qn(e.sectors.map((r) => {
    const s = on(r.outer);
    if (n === "B") return Jn({ inner: on(r.inner), outer: s });
    if (n === "A") return s;
    if (s !== 0 && s !== 4) throw new Error("Invalid binary endpoint");
    return +(s === 4);
  }), Ht[n]);
}
function pt(e, n, t = n === "D" ? 3 : 2) {
  const r = n === "D" ? jn[t] : Dn[n], s = new Uint8Array(e.length * r);
  return e.forEach((i, o) => s.set(Vt(i, n, t), o * r)), s;
}
function gt(e) {
  let n = 4294967295;
  for (const t of e) {
    n ^= t;
    for (let r = 0; r < 8; r++) n = n >>> 1 ^ (n & 1 ? 3988292384 : 0);
  }
  return (n ^ 4294967295) >>> 0;
}
function Zt(e, n) {
  return { version: e === "D" ? 3 : 2, mode: e, length: n.length, crc32: gt(n) };
}
function Jt(e) {
  if (!Le(e) || e.format !== "octaink" || !Le(e.header)) return !1;
  const { version: n, mode: t, length: r, crc32: s } = e.header;
  return (n === 1 || n === 2 || n === 3 && t === "D") && _t.some((i) => i === t) && Ue(r, 0, 4294967295) && Ue(s, 0, 4294967295) && Array.isArray(e.glyphs) && e.glyphs.every((i) => Nn(i) && i.sectors.every((o) => typeof o.inner == "number" == (n !== 3))) && (e.source === void 0 || Ut.some((i) => i === e.source));
}
function Kt(e) {
  if (!Jt(e)) throw new Error("Invalid OctaInk document");
  const { version: n, mode: t, length: r, crc32: s } = e.header, i = t === "D" ? jn[n] : Dn[t];
  if (e.glyphs.length !== Math.ceil(r / i) || t === "D" && r % i !== 0)
    throw new Error("Invalid original length");
  const o = pt(e.glyphs, t, n), a = o.subarray(0, r);
  if (gt(a) !== s) throw new Error("CRC-32 checksum mismatch");
  if (o.subarray(r).some((l) => l !== 0)) throw new Error("Invalid nonzero padding");
  return a;
}
function wt(e) {
  if (!e.every(Nn)) throw new Error("Invalid semantic glyph");
  const n = e.map((t) => {
    const r = Qt(t);
    return { ...r, sectors: He((s) => {
      const i = r.sectors[s];
      return { ...i, inner: se(i.inner), outer: se(i.outer) };
    }) };
  });
  return { format: "octaink", header: Zt("D", pt(n, "D")), glyphs: n };
}
function Qt(e) {
  const n = structuredClone(e);
  n.layers = 1;
  for (const t of n.sectors)
    if (t.modifier) {
      const { negate: r, certainty: s, intensity: i } = t.modifier;
      t.modifier = { negate: r, certainty: s, intensity: i };
    }
  return n;
}
const nt = /* @__PURE__ */ JSON.parse('[{"dimension":0,"side":"inner","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":0,"side":"inner","terminal":1,"term":{"zh-TW":"還在","en":"Remain"}},{"dimension":0,"side":"inner","terminal":2,"term":{"zh-TW":"等待","en":"Wait"}},{"dimension":0,"side":"inner","terminal":3,"term":{"zh-TW":"長久","en":"Lasting"}},{"dimension":0,"side":"inner","terminal":4,"term":{"zh-TW":"停止","en":"Stop"}},{"dimension":0,"side":"inner","terminal":5,"term":{"zh-TW":"從前","en":"Past"}},{"dimension":0,"side":"inner","terminal":6,"term":{"zh-TW":"記得","en":"Remember"}},{"dimension":0,"side":"inner","terminal":7,"term":{"zh-TW":"放下","en":"Release"}},{"dimension":0,"side":"outer","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":0,"side":"outer","terminal":1,"term":{"zh-TW":"此刻","en":"Now"}},{"dimension":0,"side":"outer","terminal":2,"term":{"zh-TW":"同時","en":"Together"}},{"dimension":0,"side":"outer","terminal":3,"term":{"zh-TW":"開始","en":"Begin"}},{"dimension":0,"side":"outer","terminal":4,"term":{"zh-TW":"結束","en":"End"}},{"dimension":0,"side":"outer","terminal":5,"term":{"zh-TW":"上次","en":"Before"}},{"dimension":0,"side":"outer","terminal":6,"term":{"zh-TW":"流逝","en":"Pass"}},{"dimension":0,"side":"outer","terminal":7,"term":{"zh-TW":"終結","en":"Final"}},{"dimension":1,"side":"inner","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":1,"side":"inner","terminal":1,"term":{"zh-TW":"深處","en":"Depth"}},{"dimension":1,"side":"inner","terminal":2,"term":{"zh-TW":"之間","en":"Between"}},{"dimension":1,"side":"inner","terminal":3,"term":{"zh-TW":"海","en":"Sea"}},{"dimension":1,"side":"inner","terminal":4,"term":{"zh-TW":"回來","en":"Return"}},{"dimension":1,"side":"inner","terminal":5,"term":{"zh-TW":"裡面","en":"Inside"}},{"dimension":1,"side":"inner","terminal":6,"term":{"zh-TW":"原地","en":"Here"}},{"dimension":1,"side":"inner","terminal":7,"term":{"zh-TW":"心裡","en":"Within"}},{"dimension":1,"side":"outer","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":1,"side":"outer","terminal":1,"term":{"zh-TW":"上方","en":"Above"}},{"dimension":1,"side":"outer","terminal":2,"term":{"zh-TW":"旁邊","en":"Beside"}},{"dimension":1,"side":"outer","terminal":3,"term":{"zh-TW":"大地","en":"Land"}},{"dimension":1,"side":"outer","terminal":4,"term":{"zh-TW":"離開","en":"Leave"}},{"dimension":1,"side":"outer","terminal":5,"term":{"zh-TW":"遠方","en":"Afar"}},{"dimension":1,"side":"outer","terminal":6,"term":{"zh-TW":"前方","en":"Ahead"}},{"dimension":1,"side":"outer","terminal":7,"term":{"zh-TW":"天空","en":"Sky"}},{"dimension":2,"side":"inner","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":2,"side":"inner","terminal":1,"term":{"zh-TW":"你","en":"You"}},{"dimension":2,"side":"inner","terminal":2,"term":{"zh-TW":"你們","en":"You all"}},{"dimension":2,"side":"inner","terminal":3,"term":{"zh-TW":"家人","en":"Family"}},{"dimension":2,"side":"inner","terminal":4,"term":{"zh-TW":"來客","en":"Visitor"}},{"dimension":2,"side":"inner","terminal":5,"term":{"zh-TW":"鄰居","en":"Neighbors"}},{"dimension":2,"side":"inner","terminal":6,"term":{"zh-TW":"先人","en":"Ancestors"}},{"dimension":2,"side":"inner","terminal":7,"term":{"zh-TW":"聽者","en":"Listener"}},{"dimension":2,"side":"outer","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":2,"side":"outer","terminal":1,"term":{"zh-TW":"我","en":"I"}},{"dimension":2,"side":"outer","terminal":2,"term":{"zh-TW":"我們","en":"We"}},{"dimension":2,"side":"outer","terminal":3,"term":{"zh-TW":"孩子","en":"Children"}},{"dimension":2,"side":"outer","terminal":4,"term":{"zh-TW":"行者","en":"Traveler"}},{"dimension":2,"side":"outer","terminal":5,"term":{"zh-TW":"居民","en":"Residents"}},{"dimension":2,"side":"outer","terminal":6,"term":{"zh-TW":"長者","en":"Elders"}},{"dimension":2,"side":"outer","terminal":7,"term":{"zh-TW":"說者","en":"Speaker"}},{"dimension":3,"side":"inner","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":3,"side":"inner","terminal":1,"term":{"zh-TW":"墨痕","en":"Ink trace"}},{"dimension":3,"side":"inner","terminal":2,"term":{"zh-TW":"答案","en":"Answer"}},{"dimension":3,"side":"inner","terminal":3,"term":{"zh-TW":"根","en":"Root"}},{"dimension":3,"side":"inner","terminal":4,"term":{"zh-TW":"書","en":"Book"}},{"dimension":3,"side":"inner","terminal":5,"term":{"zh-TW":"港灣","en":"Harbor"}},{"dimension":3,"side":"inner","terminal":6,"term":{"zh-TW":"往事","en":"Memories"}},{"dimension":3,"side":"inner","terminal":7,"term":{"zh-TW":"回音","en":"Echo"}},{"dimension":3,"side":"outer","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":3,"side":"outer","terminal":1,"term":{"zh-TW":"墨","en":"Ink"}},{"dimension":3,"side":"outer","terminal":2,"term":{"zh-TW":"信","en":"Letter"}},{"dimension":3,"side":"outer","terminal":3,"term":{"zh-TW":"種子","en":"Seed"}},{"dimension":3,"side":"outer","terminal":4,"term":{"zh-TW":"工具","en":"Tool"}},{"dimension":3,"side":"outer","terminal":5,"term":{"zh-TW":"船","en":"Boat"}},{"dimension":3,"side":"outer","terminal":6,"term":{"zh-TW":"故事","en":"Story"}},{"dimension":3,"side":"outer","terminal":7,"term":{"zh-TW":"聲音","en":"Voice"}},{"dimension":4,"side":"inner","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":4,"side":"inner","terminal":1,"term":{"zh-TW":"收下","en":"Accept"}},{"dimension":4,"side":"inner","terminal":2,"term":{"zh-TW":"接收","en":"Receive"}},{"dimension":4,"side":"inner","terminal":3,"term":{"zh-TW":"養育","en":"Nurture"}},{"dimension":4,"side":"inner","terminal":4,"term":{"zh-TW":"讀","en":"Read"}},{"dimension":4,"side":"inner","terminal":5,"term":{"zh-TW":"進來","en":"Enter"}},{"dimension":4,"side":"inner","terminal":6,"term":{"zh-TW":"守候","en":"Watch"}},{"dimension":4,"side":"inner","terminal":7,"term":{"zh-TW":"聆聽","en":"Listen"}},{"dimension":4,"side":"outer","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":4,"side":"outer","terminal":1,"term":{"zh-TW":"留下","en":"Leave mark"}},{"dimension":4,"side":"outer","terminal":2,"term":{"zh-TW":"回應","en":"Respond"}},{"dimension":4,"side":"outer","terminal":3,"term":{"zh-TW":"生長","en":"Grow"}},{"dimension":4,"side":"outer","terminal":4,"term":{"zh-TW":"寫","en":"Write"}},{"dimension":4,"side":"outer","terminal":5,"term":{"zh-TW":"出去","en":"Exit"}},{"dimension":4,"side":"outer","terminal":6,"term":{"zh-TW":"出發","en":"Depart"}},{"dimension":4,"side":"outer","terminal":7,"term":{"zh-TW":"呼喚","en":"Call"}},{"dimension":5,"side":"inner","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":5,"side":"inner","terminal":1,"term":{"zh-TW":"安定","en":"Steady"}},{"dimension":5,"side":"inner","terminal":2,"term":{"zh-TW":"依靠","en":"Rely"}},{"dimension":5,"side":"inner","terminal":3,"term":{"zh-TW":"呼吸","en":"Breathe"}},{"dimension":5,"side":"inner","terminal":4,"term":{"zh-TW":"沉下來","en":"Sink"}},{"dimension":5,"side":"inner","terminal":5,"term":{"zh-TW":"聚攏","en":"Gather"}},{"dimension":5,"side":"inner","terminal":6,"term":{"zh-TW":"留住","en":"Keep"}},{"dimension":5,"side":"inner","terminal":7,"term":{"zh-TW":"入睡","en":"Asleep"}},{"dimension":5,"side":"outer","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":5,"side":"outer","terminal":1,"term":{"zh-TW":"站著","en":"Stand"}},{"dimension":5,"side":"outer","terminal":2,"term":{"zh-TW":"相伴","en":"Accompany"}},{"dimension":5,"side":"outer","terminal":3,"term":{"zh-TW":"活著","en":"Live"}},{"dimension":5,"side":"outer","terminal":4,"term":{"zh-TW":"升起","en":"Rise"}},{"dimension":5,"side":"outer","terminal":5,"term":{"zh-TW":"散開","en":"Spread"}},{"dimension":5,"side":"outer","terminal":6,"term":{"zh-TW":"改變","en":"Change"}},{"dimension":5,"side":"outer","terminal":7,"term":{"zh-TW":"清醒","en":"Awake"}},{"dimension":6,"side":"inner","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":6,"side":"inner","terminal":1,"term":{"zh-TW":"結果","en":"Result"}},{"dimension":6,"side":"inner","terminal":2,"term":{"zh-TW":"感謝","en":"Thank"}},{"dimension":6,"side":"inner","terminal":3,"term":{"zh-TW":"得到","en":"Receive"}},{"dimension":6,"side":"inner","terminal":4,"term":{"zh-TW":"承受","en":"Bear"}},{"dimension":6,"side":"inner","terminal":5,"term":{"zh-TW":"避風","en":"Shelter"}},{"dimension":6,"side":"inner","terminal":6,"term":{"zh-TW":"等到","en":"Eventually"}},{"dimension":6,"side":"inner","terminal":7,"term":{"zh-TW":"明白","en":"Understand"}},{"dimension":6,"side":"outer","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":6,"side":"outer","terminal":1,"term":{"zh-TW":"原因","en":"Cause"}},{"dimension":6,"side":"outer","terminal":2,"term":{"zh-TW":"相助","en":"Help"}},{"dimension":6,"side":"outer","terminal":3,"term":{"zh-TW":"帶來","en":"Bring"}},{"dimension":6,"side":"outer","terminal":4,"term":{"zh-TW":"推動","en":"Move"}},{"dimension":6,"side":"outer","terminal":5,"term":{"zh-TW":"開路","en":"Open way"}},{"dimension":6,"side":"outer","terminal":6,"term":{"zh-TW":"開端","en":"Beginning"}},{"dimension":6,"side":"outer","terminal":7,"term":{"zh-TW":"提醒","en":"Remind"}},{"dimension":7,"side":"inner","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":7,"side":"inner","terminal":1,"term":{"zh-TW":"注意","en":"Notice"}},{"dimension":7,"side":"inner","terminal":2,"term":{"zh-TW":"理解","en":"Relate"}},{"dimension":7,"side":"inner","terminal":3,"term":{"zh-TW":"安心","en":"Peace"}},{"dimension":7,"side":"inner","terminal":4,"term":{"zh-TW":"願意","en":"Willing"}},{"dimension":7,"side":"inner","terminal":5,"term":{"zh-TW":"夢","en":"Dream"}},{"dimension":7,"side":"inner","terminal":6,"term":{"zh-TW":"回想","en":"Recall"}},{"dimension":7,"side":"inner","terminal":7,"term":{"zh-TW":"知道","en":"Know"}},{"dimension":7,"side":"outer","terminal":0,"term":{"zh-TW":"（空）","en":"Empty"}},{"dimension":7,"side":"outer","terminal":1,"term":{"zh-TW":"看見","en":"See"}},{"dimension":7,"side":"outer","terminal":2,"term":{"zh-TW":"分享","en":"Share"}},{"dimension":7,"side":"outer","terminal":3,"term":{"zh-TW":"希望","en":"Hope"}},{"dimension":7,"side":"outer","terminal":4,"term":{"zh-TW":"決定","en":"Decide"}},{"dimension":7,"side":"outer","terminal":5,"term":{"zh-TW":"想像","en":"Imagine"}},{"dimension":7,"side":"outer","terminal":6,"term":{"zh-TW":"惦記","en":"Miss"}},{"dimension":7,"side":"outer","terminal":7,"term":{"zh-TW":"告訴","en":"Tell"}}]'), Xt = [
  { "zh-TW": "時間", en: "Time" },
  { "zh-TW": "空間", en: "Space" },
  { "zh-TW": "主體", en: "Subject" },
  { "zh-TW": "客體", en: "Object" },
  { "zh-TW": "行為", en: "Action" },
  { "zh-TW": "狀態", en: "State" },
  { "zh-TW": "因果", en: "Causality" },
  { "zh-TW": "意識", en: "Consciousness" }
], Bn = He((e) => ({
  inner: He((n) => nt.find((t) => t.dimension === e && t.side === "inner" && t.terminal === n).term),
  outer: He((n) => nt.find((t) => t.dimension === e && t.side === "outer" && t.terminal === n).term)
}));
function bt(e, n, t, r, s = Bn) {
  const i = se(t), o = s[e][n];
  return { press: o[i.press][r], reach: o[i.reach][r] };
}
function er(e, n, t = Bn) {
  return e.sectors.flatMap(({ inner: r, outer: s, modifier: i }, o) => {
    const a = ["inner", "outer"].flatMap((h) => {
      const b = se(h === "inner" ? r : s), f = bt(o, h, b, n, t), m = ["press", "reach"].filter((S) => b[S] !== 0).map((S) => f[S]);
      return m.length ? [m.join("＋")] : [];
    });
    if (!a.length) return [];
    const l = a.join("／");
    return [i?.negate ? "不" + l : l];
  }).join("、");
}
function Ge(e) {
  let n = e >>> 0;
  return () => {
    n = n + 1831565813 >>> 0;
    let t = Math.imul(n ^ n >>> 15, n | 1);
    return t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const $e = (e, n, t) => n + e() * (t - n), rn = (e, n) => (e ^ Math.imul(n + 1, 2654435761)) >>> 0;
function ge(e, n) {
  const t = Math.floor(n), r = n - t, s = r * r * (3 - 2 * r), i = Ge(rn(e, t))(), o = Ge(rn(e, t + 1))();
  return (i + (o - i) * s) * 2 - 1;
}
const K = 256, Tt = Math.PI / 4, Q = (e) => Number(e.toFixed(2)), Oe = (e) => `${Q(e.x)} ${Q(e.y)}`, x = (e, n, t = 1) => ({ x: e.x + n.x * t, y: e.y + n.y * t }), q = (e, n, t) => ({ x: e.x + (n.x - e.x) * t, y: e.y + (n.y - e.y) * t }), nr = (e) => ({ x: Math.cos(e), y: Math.sin(e) }), kt = (e) => e * Tt - Math.PI / 2;
function yt(e) {
  const n = (e.innerRadius + e.outerRadius) / 2;
  return He((t) => {
    const r = kt(t), s = ge(e.seed, t * 1.27) * 7 * e.distortion;
    return x({ x: K, y: K }, nr(r), n + s);
  });
}
const tr = {
  seed: 17421,
  size: 1024,
  strokeWidth: 32,
  density: 0.97,
  bleeding: 0.69,
  water: 0,
  negationSubtlety: 0,
  roughness: 0.62,
  splash: 0.56,
  branchDensity: 0.54,
  branchLength: 16,
  terminalSize: 1,
  distortion: 0.63,
  sharpness: 0.93,
  rotation: 0,
  opacity: 1,
  innerRadius: 149,
  outerRadius: 171,
  background: "#eeece8",
  ink: "#141414"
}, tt = {
  seed: [0, 4294967295, 1],
  size: [32, 8192, 1],
  strokeWidth: [9, 34, 0.5],
  density: [0.25, 1, 0.01],
  bleeding: [0, 1, 0.01],
  water: [0, 1, 0.01],
  negationSubtlety: [0, 1, 0.01],
  roughness: [0, 1, 0.01],
  splash: [0, 1, 0.01],
  branchDensity: [0, 1, 0.01],
  branchLength: [4, 28, 1],
  terminalSize: [0.72, 1.15, 0.01],
  distortion: [0, 1, 0.01],
  sharpness: [0, 1, 0.01],
  rotation: [-180, 180, 1],
  opacity: [0.15, 1, 0.01],
  innerRadius: [109, 177, 1],
  outerRadius: [145, 193, 1]
}, Ie = (e, n, t) => Math.min(t, Math.max(n, e));
function Wt(e = {}) {
  const n = { ...tr };
  for (const t of Object.keys(tt)) {
    const r = e[t];
    if (typeof r == "number" && Number.isFinite(r)) {
      const [s, i] = tt[t];
      n[t] = Ie(r, s, i);
    }
  }
  for (const t of ["ink", "background"]) {
    const r = e[t];
    typeof r == "string" && /^#[0-9a-f]{6}$/i.test(r) && (n[t] = r);
  }
  return n;
}
function $n(e, n) {
  return `<filter id="${e}" filterUnits="userSpaceOnUse" x="-8" y="-8" width="528" height="528"
    color-interpolation-filters="sRGB">${n}</filter>`;
}
function xn(e, n, t) {
  return `<feTurbulence type="fractalNoise" baseFrequency="${n}" numOctaves="${t}"
    seed="${Math.floor(e.seed) % 997 + 1}" result="grain"/>`;
}
function rt(e, n) {
  return `<feDisplacementMap in="SourceGraphic" in2="grain" scale="${Q(e)}"
    xChannelSelector="R" yChannelSelector="G" result="${n}"/>`;
}
function rr(e, n) {
  const t = $n(`${e}-wash`, xn(n, ".08 .116", 3) + rt(6 + n.roughness * 7 + n.water * 9, "wet") + `<feGaussianBlur in="wet" stdDeviation="${Q(2.9 + n.water * 4.2)}"/>`), r = $n(`${e}-surface`, xn(n, ".34 .39", 4) + rt(1.2 + n.roughness * 2.6 + n.water * 2.1, "edge") + `<feColorMatrix in="grain" type="matrix"
      values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .38 .44 .36 0 -.04" result="tooth"/>
    <feComposite in="edge" in2="tooth" operator="arithmetic" k1=".45" k2=".74" result="ink"/>
    <feGaussianBlur in="ink" stdDeviation="${Q(0.23 + n.water * 1.02)}"/>`);
  return t + r;
}
function sr(e) {
  return $n("octaink-paper", xn(e, e.water > 0.5 ? ".29 .35" : ".36 .43", 4) + `<feColorMatrix type="matrix"
      values="0 0 0 0 .31  0 0 0 0 .30  0 0 0 0 .28  .072 .09 .072 0 -.045"/>`);
}
const ke = (e, n) => ({ x: e, y: n }), ne = (e, n) => x(e, n, -1), Be = (e) => Math.hypot(e.x, e.y);
function ye(e) {
  const n = Be(e) || 1;
  return ke(e.x / n, e.y / n);
}
const le = (e, n, t) => e + (n - e) * t;
function re(e) {
  const n = Math.max(0, Math.min(1, e));
  return n * n * (3 - 2 * n);
}
function Ee(e) {
  const n = q(e[e.length - 1], e[0], 0.5);
  return `M${Oe(n)}${e.map((t, r) => `Q${Oe(t)} ${Oe(q(t, e[(r + 1) % e.length], 0.5))}`).join("")}Z`;
}
function Fe(e, n, t) {
  return Ee([
    ...e.map((r) => x(r, r.normal, n(r))),
    ...e.map((r) => x(r, r.normal, t(r))).reverse()
  ]);
}
function we(e, n, t = "") {
  return `<path d="${e}" opacity="${Q(n)}"${t}/>`;
}
function ln(e, n, t, r) {
  return `<linearGradient id="${e}" gradientUnits="userSpaceOnUse" x1="${Q(n.x)}" y1="${Q(n.y)}" x2="${Q(t.x)}" y2="${Q(t.y)}" color-interpolation="sRGB">${r.map(([s, i, o = 1]) => `<stop offset="${Q(s)}" stop-color="${i}" stop-opacity="${Q(o)}"/>`).join("")}</linearGradient>`;
}
function ir(e, n) {
  const t = [];
  for (let s = 0; s < e.length - 1; s++) {
    const i = e[s], o = e[s + 1], a = Be(ne(o, i)), l = x(i, ye(ne(o, e[s - 1] ?? i)), a * 0.31), h = x(o, ye(ne(e[s + 2] ?? o, i)), -a * 0.31), b = Math.max(3, Math.ceil(a / n));
    for (let f = 0; f < b; f++) {
      const m = f / b, S = q(i, l, m), T = q(l, h, m), B = q(h, o, m);
      t.push({ ...q(q(S, T, m), q(T, B, m), m), width: le(i.width, o.width, m) });
    }
  }
  t.push(e[e.length - 1]);
  let r = 0;
  return t.map((s, i) => {
    const o = t[i - 1] ?? s, a = t[i + 1] ?? s, l = ye(ne(a, o));
    return r += Be(ne(s, o)), { ...s, distance: r, normal: ke(l.y, -l.x) };
  });
}
const or = (e) => e === 0 ? 3 : 6;
function Mt(e, n, t, r) {
  const s = Ge(rn(e, n + (t === "inner" ? 8 : 16)));
  return {
    index: Math.floor(s() * or(r)),
    angle: $e(s, -1, 1),
    length: $e(s, 0.88, 1.12),
    weight: $e(s, 0.88, 1.12),
    random: s
  };
}
const Qe = (e, n, t, r) => Ie(e ?? n, t, r);
function zt(e) {
  return Qe(e.art?.strength, 1, 0.35, 1.4);
}
function Sn(e, n) {
  const t = e.modifier ? 0.36 + e.modifier.certainty * 0.21 : 1;
  return Ie(t * n.density * (0.7 + zt(e) * 0.3), 0, 1);
}
const $t = (e, n) => Qe(e.art?.bleeding, n.bleeding, 0, 1), xt = (e) => e.modifier ? 0.64 + e.modifier.intensity * 0.25 : 1, ar = (e) => e === 1 || e === 2, cr = (e) => e === 7 ? 0.32 : 0, dr = (e, n) => e.x * n.x + e.y * n.y, an = (e, n, t) => 1 - re(Math.abs(e - n) / t), mr = 0.135, lr = [
  [0, 1.07, 0.96],
  [0, 1.14, 0.92],
  [-0.37, 1.07, 0.95],
  [0.37, 1.07, 0.95],
  [0, 1.01, 0.99],
  [0.13, 1.1, 0.94]
], hr = [
  [0.91, 0.99, 0],
  [1.02, 0.99, 0],
  [0.82, 0.94, 0],
  [0.92, 1, -0.14],
  [0.92, 1, 0.14],
  [0.99, 1.07, 0]
];
function st(e, n, t, r, s, i, o) {
  const a = Mt(n, t, r, e), l = [0.65, 1, 1.5][a.index % 3];
  if (!ar(e)) return { rounding: l, feather: !1, crest: void 0, swell: () => 0 };
  const [h, b, f] = lr[a.index], [m, S, T] = hr[a.index], B = (f + (a.weight - 1) * 0.15) * s, I = a.angle * 0.065, N = (e === 1 ? h : T - m) + I, Y = T + m + I, V = (e === 1 ? b : S) * (1 + (a.length - 1) * 0.35), ue = (e === 1 ? Math.abs(N) : Math.max(Math.abs(N), Math.abs(Y))) + V, k = Math.min(s, i * o / ue), ae = e === 1 ? 2.05 : 1.6, te = (c, p) => 1 - re((Math.abs(c / k - p) / V) ** ae);
  return {
    rounding: e === 1 ? 2.6 : l,
    feather: e === 1 && a.index === 5,
    // Single blob: its center. Double blob: the notch midway between the two blobs.
    crest: (e === 1 ? N : (N + Y) / 2) * k,
    swell(c) {
      return e === 1 ? (B + 0.013 * s) * te(c, N) : B * Math.max(0.94 * te(c, N), 0.91 * te(c, Y));
    }
  };
}
const Ze = (e, n) => x(e, e.normal, n === "outer" ? e.outside : -e.inside);
function it(e, n, t, r) {
  const s = e.map((a) => Ze(a, n)), i = [...s];
  for (const [a, l] of e.entries()) {
    if (l.t !== 0 && l.t !== 1 || !l.rounding[n]) continue;
    const h = (I) => (a + I + e.length) % e.length, f = (3 + (n === "outer" ? l.outside : l.inside) * 0.38 + (1 - r) * 9) * l.rounding[n];
    let m = 1;
    for (; m < 12 && (t || a - m > 0 && a + m < e.length - 1) && Be(ne(e[h(-m)], l)) < f && Be(ne(e[h(m)], l)) < f; ) m++;
    if (m <= 1) continue;
    const S = s[h(-m)], T = s[a], B = s[h(m)];
    for (let I = 1; I < m * 2; I++) {
      const N = I / (m * 2);
      i[h(I - m)] = q(
        q(q(S, T, N), T, N),
        q(T, q(T, B, N), N),
        N
      );
    }
  }
  const o = n === "outer" ? 1 : -1;
  return i.map((a, l) => x(a, e[l].pressure[n], o));
}
function ur(e, n, t, r, s) {
  const i = n.map((c, p) => {
    const y = n[(p + 1) % n.length], W = ne(y, c);
    return { a: c, b: y, length: Be(W), normal: ye(ke(W.y, -W.x)) };
  }), o = i.map(({ normal: c }, p) => {
    const y = ye(x(c, i[(p + 7) % 8].normal));
    return x(ke(0, 0), y, 1 / dr(y, c));
  }), a = e.sectors.map((c, p) => {
    const y = rn(t.seed, p), W = t.strokeWidth * zt(c) * xt(c) * (0.48 + ge(y, 0.61) * 0.035), M = Math.min(i[p].length, i[(p + 7) % 8].length), j = { inner: se(c.inner), outer: se(c.outer) }, H = Math.max(j.inner.press, j.outer.press), D = c.modifier?.negate ? [mr, 0.27, 0.36][H] : 0.49;
    return {
      radius: W,
      stack: j,
      lip: D,
      pressCount: H,
      outward: ye(ne(n[p], ke(K, K))),
      opacity: Sn(c, t),
      bleed: $t(c, t),
      press: {
        inner: st(
          j.inner.press || j.inner.reach,
          t.seed,
          p,
          "inner",
          W * 2,
          M,
          D
        ),
        outer: st(
          j.outer.press || j.outer.reach,
          t.seed,
          p,
          "outer",
          W * 2,
          M,
          D
        )
      }
    };
  }), l = e.sectors.map((c) => c.modifier?.negate === !0), h = [], b = [], f = [], m = [], S = [], T = [], B = [], I = [], N = [];
  for (const [c, p] of i.entries()) {
    const { a: y, b: W, length: M, normal: j } = p, H = (c + 1) % 8, D = a[c], E = a[H], Me = rn(t.seed, c + 34), _ = Ge(Me), X = 0.4 + _() * 0.36, J = 0.15 + _() * 0.2, O = _() * 16, de = l[c] ? D.radius * 1.96 / M : 0, ie = l[H] ? E.radius * 1.96 / M : 0, fe = 0.87 - (de ? D.lip : 0) - (ie ? E.lip : 0), me = Math.min(1, Math.min(0.6, fe) / (de + ie)), ce = [];
    de && ce.push([D.lip, D.lip + de * me]), ie && ce.push([1 - E.lip - ie * me, 1 - E.lip]), I[c] = ce;
    const Ae = [0, ...ce.flat(), 1], Ve = Ae.filter((d, v) => v % 2 === 0).map((d, v) => [d, Ae[v * 2 + 1]]);
    _();
    const be = (d) => {
      const v = 0.27 - t.sharpness * 0.051, z = an(d, 0, v), g = an(d, 1, v), C = Math.sin(Math.PI * d), $ = ge(Me, O + d * 4.8) * 0.16 + ge(Me ^ 41, O + d * 10.5) * 0.08, w = le(D.radius, E.radius, re(d)) * (1 - J * an(d, X, 0.58) * re(Math.min(d, 1 - d) * 7) + C * $), F = q(y, W, d), oe = (Z) => {
        const kn = Math.min(w * 0.62 / M, Z, 1 - Z);
        return re(Math.abs(d - Z) / kn);
      }, G = Math.min(1, ...ce.map(([Z, kn]) => Math.min(oe(Z), oe(kn)))), pe = x(
        x(j, ne(o[c], j), 1 - re(d * M / 23)),
        ne(o[H], j),
        1 - re((1 - d) * M / 23)
      ), De = { inner: D.press.inner.swell(d * M), outer: D.press.outer.swell(d * M) }, Te = { inner: E.press.inner.swell((d - 1) * M), outer: E.press.outer.swell((d - 1) * M) }, _e = { inner: De.inner + Te.inner, outer: De.outer + Te.outer }, Hn = (Z) => x(
        x(ke(0, 0), D.outward, De[Z] * G),
        E.outward,
        Te[Z] * G
      ), Yn = (Z) => Z.press ? 0 : cr(Z.reach), Tn = (Z) => w + D.radius * Yn(D.stack[Z]) * z + E.radius * Yn(E.stack[Z]) * g, qn = (Z) => an(d, X, 0.48) * (1 - Math.min(0.92, (Tn(Z) + _e[Z] - w) / Math.max(D.radius, E.radius))) * G, Vn = (Z) => t.roughness * (ge(t.seed ^ Z, (c + d) * 29) * 1.35 + ge(t.seed ^ Z + 1, (c + d) * 72) * 0.72), Zn = C * 0.5 + re(Math.min(d, 1 - d) * 40) * 0.5;
      return {
        ...F,
        t: d,
        along: c + d,
        normal: pe,
        edgeNormal: j,
        outside: Math.max(0.8, (Tn("outer") + Vn(81) * Zn) * le(0.14, 1, G)),
        inside: Math.max(0.8, (Tn("inner") + Vn(93) * Zn) * le(0.23, 1, G)),
        opacity: le(D.opacity, E.opacity, re(d)),
        extra: _e,
        pressure: { inner: Hn("inner"), outer: Hn("outer") },
        dry: { inner: qn("inner"), outer: qn("outer") },
        bleed: le(D.bleed, E.bleed, d) * G,
        rounding: { inner: (d === 0 ? D : E).press.inner.rounding, outer: (d === 0 ? D : E).press.outer.rounding }
      };
    }, ze = `${r}-load-${c}`, ee = (d) => "#" + Math.round(Ie(d, 0, 1) * 255).toString(16).padStart(2, "0").repeat(3), Re = le(D.opacity, E.opacity, re(X)) * (1 - (0.17 + _() * 0.18)), Se = (d, v) => Ie(d.radius * [0, 1.8, 2.9][d.pressCount] / M, 0.09, Math.min(0.32, v - 0.08));
    h.push(ln(ze, y, W, [
      [0, ee(D.opacity)],
      [Se(D, X), ee(D.opacity)],
      [X, ee(Re)],
      [1 - Se(E, 1 - X), ee(E.opacity)],
      [1, ee(E.opacity)]
    ]));
    const Ne = ye(ne(W, y)), u = x(y, Ne, -1), P = x(W, Ne, 1);
    b.push(`<polygon fill="url(#${ze})" points="${[
      x(u, o[c], 112),
      x(P, o[H], 112),
      x(P, o[H], -112),
      x(u, o[c], -112)
    ].map(Oe).join(" ")}"/>`);
    const A = be(0);
    T.push({
      inner: x(Ze(A, "inner"), A.pressure.inner, -1),
      outer: x(Ze(A, "outer"), A.pressure.outer),
      pressTips: {}
    });
    for (const [d, [v, z]] of ce.entries()) {
      const g = t.negationSubtlety;
      if (g === 0) continue;
      const C = (z - v) * M, $ = q(y, W, v - C * 0.32 * g / M), w = q(y, W, z + C * 0.32 * g / M), F = `${r}-cut-${c}-${d}`, oe = 0.5 - (0.16 - 0.12 * g), G = be((v + z) / 2).opacity * g;
      h.push(ln(F, $, w, [
        [0, t.ink, 0.14],
        [0.19, t.ink, 0.85],
        [oe, t.ink, 0.46 + 0.38 * g],
        [0.5, t.ink, 0.12 + 0.3 * g],
        [1 - oe, t.ink, 0.46 + 0.38 * g],
        [0.81, t.ink, 0.85],
        [1, t.ink, 0.14]
      ]));
      const pe = [0, 0.16, 0.38, 0.58, 0.84, 1].map((Te) => ({ ...q($, w, Te), normal: j })), De = (Te) => C * [0.18, 0.38, 0.4, 0.33, 0.42, 0.2][Te] * (1 - 0.3 * g);
      f.push(we(Ee([
        ...pe.map((Te, _e) => x(Te, j, De(_e))),
        ...pe.map((Te, _e) => x(Te, j, -De(_e) * 0.84)).reverse()
      ]), G, ` fill="url(#${F})"`));
    }
    for (const [d, v] of Ve) {
      const z = ce.length ? 2 : s ? 3.1 : 7.8, g = (F) => F.pressCount ? F.radius * 0.34 : z, C = Math.max(2, Math.ceil((v - d) * M / Math.min(z, g(D), g(E)))), $ = Array.from({ length: C + 1 }, (F, oe) => be(le(d, v, oe / C)));
      N.push({ index: c, points: $, seed: Me, from: d, to: v, sample: be }), (!B.length || d !== 0) && B.push([]);
      const w = B[B.length - 1];
      w.push(...$.slice(w.length ? 1 : 0));
    }
  }
  const Y = B;
  if (Y.length > 1) {
    const c = Y.shift();
    Y[Y.length - 1].push(...c.slice(1));
  }
  const V = !l.some(Boolean), ue = Y.map((c) => {
    const p = V ? c.slice(0, -1) : c;
    return {
      points: p,
      outer: it(p, "outer", V, t.sharpness),
      inner: it(p, "inner", V, t.sharpness)
    };
  });
  for (const [c, p] of a.entries())
    for (const y of ["inner", "outer"]) {
      const { crest: W } = p.press[y];
      if (W === void 0 || !p.stack[y].reach) continue;
      const M = W < 0 ? (c + 7) % 8 : c, j = c + W / i[M].length;
      let H = 1 / 0;
      for (const D of ue)
        for (const [E, Me] of D.points.entries()) {
          const _ = Math.abs(Me.along - j), X = Math.min(_, Math.abs(_ - 8));
          if (X >= H) continue;
          H = X;
          const J = D[y], O = V ? (E + J.length - 1) % J.length : Math.max(0, E - 1), de = V ? (E + 1) % J.length : Math.min(J.length - 1, E + 1);
          T[c].pressTips[y] = q(J[E], q(J[O], J[de], 0.5), 0.25);
        }
    }
  const k = ue.map(({ outer: c, inner: p }) => (p.reverse(), V ? Ee(c) + Ee(p) : Ee([...c, ...p]))).join("");
  for (const c of N) {
    const { points: p, seed: y, from: W, to: M, sample: j } = c, H = (_, X) => {
      const J = _.extra[X] / (2 * Math.max(a[c.index].radius, a[(c.index + 1) % 8].radius)), O = _.t < 0.5 ? c.index : (c.index + 1) % 8, de = a[O].press[X].feather ? 1.75 : 1;
      return _.bleed * (4 + J * 5 * de + t.water * (9 + J * 5));
    }, D = Math.max(...p.map((_) => _.bleed));
    if (D > 0) {
      const _ = (O) => 0.94 + ge(y ^ 14, O.t * 10) * 0.38, X = p.map((O) => x(x(Ze(O, "inner"), O.pressure.inner, -1), O.normal, -H(O, "inner") * 0.74)), J = p.map((O) => x(x(Ze(O, "outer"), O.pressure.outer), O.normal, H(O, "outer") * _(O)));
      f.push(we(
        Ee([...X, ...J.reverse()]),
        j((W + M) / 2).opacity * (0.13 + t.water * 0.15) * D
      ));
    }
    if (t.roughness === 0) continue;
    const E = Ge(y ^ 913), Me = E() > 0.5 ? 1 : -1;
    for (const _ of [-1, 1]) {
      const X = Math.round((_ === Me ? 10 : 6) * t.roughness * (s ? 1.55 : 0.55));
      let J = -1.7;
      for (let O = 0; O < X; O++) {
        J += 0.25 + E() ** 1.35 * (s ? 2.25 : 4.8);
        const de = J, ie = Math.max(W, 0.08 + E() * 0.48), fe = Math.min(M, ie + 0.12 + E() * 0.51);
        if (fe - ie < 0.035) continue;
        const me = j(0.28 + E() * 0.5), ce = _ === 1 ? me.outside : me.inside, Ae = Math.max(4, Math.ceil((fe - ie) * (s ? 21 : 9))), Ve = Array.from({ length: Ae + 1 }, (u, P) => {
          const A = j(le(ie, fe, P / Ae));
          return { ...A, normal: A.edgeNormal };
        }), be = E() * 29, ze = (0.28 + E() ** 1.55 * 1.7) * (1 - t.water * 0.16), ee = (u) => _ * (le(_ === 1 ? u.outside : u.inside, ce, 0.76) - de + ge(y, be + u.t * 4) * 0.57), Re = (u) => ze * Math.max(0, Math.sin(Math.PI * (u.t - ie) / (fe - ie))) ** 0.58 * u.dry[_ === 1 ? "outer" : "inner"] * (0.65 + ge(y ^ 32, be + u.t * 32) * 0.31), Se = Fe(Ve, (u) => ee(u) - Re(u), (u) => ee(u) + Re(u));
        de < 1.9 && O % 2 === 0 ? S.push(we(Se, j((ie + fe) / 2).opacity * (0.2 + E() * 0.36))) : m.push(we(Se, (0.45 + E() * 0.52) * (1 - t.water * 0.21), ' fill="black"'));
      }
    }
  }
  const ae = fr(
    i,
    a[0].radius,
    I,
    l[0],
    a[0].pressCount > 0 || a[0].stack.inner.reach > 0 || a[0].stack.outer.reach > 0,
    Sn(e.sectors[0], t),
    t
  ), te = `${r}-load`;
  return h.push(`<mask id="${te}" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">${b.join("")}${m.join("")}</mask>`), {
    definitions: h.join(""),
    boundaries: T,
    main: `<path d="${k}" mask="url(#${te})"/>${S.join("")}`,
    wash: f.join(""),
    seam: ae
  };
}
function fr(e, n, t, r, s, i, o) {
  const a = (c) => {
    const p = c >= 0, y = e[p ? 0 : 7], W = p ? c : 1 + c, M = re((c + 0.16) / 0.32), j = ye(x(e[7].normal, ne(e[0].normal, e[7].normal), M));
    return { ...q(y.a, y.b, W), normal: j };
  }, l = r ? t[0][0][1] + 0.035 : s ? 0.2 : 0.12, h = Ie(i * 1.08, 0, 1), b = 0.46, f = (n * 1.1 + 1) / (e[0].length * b), m = (c) => c < f ? Math.sqrt(Math.max(0, 1 - ((c - f) / f) ** 2)) : 1 - 0.5 * re((c - 0.5) / 0.5), S = Array.from({ length: 61 }, (c, p) => a(l + b * p / 60)), T = n * 1.1 + 1, B = Ee([
    ...S.map((c, p) => x(c, c.normal, T * m(p / 60))),
    ...S.map((c, p) => x(c, c.normal, -T * m(p / 60))).reverse()
  ]), I = n * 2 * 0.55, N = r ? t[7][t[7].length - 1][0] - 1 - 0.02 : l + 0.34, Y = r ? N - 0.36 : l - 0.26, V = 3, ue = Array.from({ length: 49 }, (c, p) => {
    const y = p / 48, W = a(Y + (N - Y) * y), M = r ? re(y) * 0.9 * n : I * re((y - 0.05) / 0.3), j = re(y / 0.14) * (1 - re((y - 0.3) / 0.7)) ** 0.8;
    return { ...W, u: y, centre: M, half: n * 0.7 * j + 0.3, taper: j };
  }), k = (c, p) => x(c, c.normal, c.centre + c.half * p), ae = Array.from({ length: V }, (c, p) => {
    const y = (M) => -1 + 2 * p / V + (p ? 0.05 + 0.06 * (ge(o.seed ^ 733, p * 7 + M.u * 5) + 0.5) : 0), W = (M) => -1 + 2 * (p + 1) / V - (p < V - 1 ? 0.05 + 0.06 * (ge(o.seed ^ 737, p * 7 + M.u * 5) + 0.5) : 0);
    return we(
      Ee([...ue.map((M) => k(M, W(M))), ...ue.map((M) => k(M, y(M))).reverse()]),
      Ie(h * 0.95, 0, 1)
    );
  }), te = a(l + b * 0.3);
  return { head: ke(te.x, te.y), markup: we(B, h) + ae.join("") };
}
const pr = {
  0: { kind: "void", count: 0 },
  1: { kind: "press", count: 1 },
  2: { kind: "press", count: 2 },
  3: { kind: "fork", count: 3 },
  4: { kind: "spike", count: 1 },
  5: { kind: "ring", count: 1 },
  6: { kind: "wave", count: 1 },
  7: { kind: "ray", count: 7 }
}, Xe = ke(K, K);
function en(e, n, t, r, s, i = 1, o = "") {
  const a = ke(t.y, -t.x), l = Array.from({ length: 13 }, (h, b) => {
    const f = b * Math.PI * 2 / 13, m = n * (0.78 + r() * 0.42);
    return x(x(e, t, Math.cos(f) * m * i), a, Math.sin(f) * m);
  });
  return we(Ee(l), s, o);
}
function gr(e, n) {
  const t = Ge(e.seed ^ 787), r = 0.98 + t() * 0.2, s = ye(ke(0.5, 1)), i = `${n}-core-stain`;
  return `<radialGradient id="${i}"><stop offset=".53" stop-color="${e.ink}"/>
    <stop offset="1" stop-color="${e.ink}" stop-opacity="0"/></radialGradient>` + en(
    Xe,
    23 + e.bleeding * (8 + 6 * e.water),
    s,
    t,
    0.47 * e.bleeding,
    r,
    ` fill="url(#${i})"`
  ) + en(Xe, 18.6, s, t, e.density, r) + en(x(Xe, s, 27), 2.4, s, t, 0.28);
}
const yn = [
  [[0, -6, 4.4], [0, 4, 6.3], [0.5, 14, 4.4], [1, 28, 2], [1.5, 43, 0.06]],
  [[1, -6, 4.5], [2, 4, 6.2], [1, 15, 4.3], [-4, 27, 2.1], [-12, 42, 0.06]],
  [[-2, -6, 4.5], [-2, 4, 6.2], [-1, 15, 4.5], [5, 28, 2], [13, 42, 0.06]],
  [[-2, -6, 4.4], [2, 4, 6.3], [8, 15, 4.7], [6, 26, 2.8], [-5, 41, 0.06]],
  [[0, -6, 4.5], [0, 4, 7.4], [-1, 12, 4.4], [-2, 19, 2], [-4, 27, 0.06]],
  [[0, -6, 4.1], [0, 4, 5.1], [3, 17, 3.3], [5, 29, 1.1], [6, 48, 0.06]]
], wr = [
  { turn: 1, width: 11, height: 13, offset: 0, open: !1, drop: !1 },
  { turn: -1, width: 11, height: 13, offset: 2, open: !1, drop: !1 },
  { turn: 1, width: 15, height: 15, offset: -6, open: !1, drop: !1 },
  { turn: -1, width: 8, height: 9, offset: 7, open: !1, drop: !1 },
  { turn: 1, width: 12, height: 13, offset: 9, open: !0, drop: !1 },
  { turn: -1, width: 10, height: 18, offset: -4, open: !1, drop: !0 }
], br = [
  { fan: 1.24, lengths: [1, 1, 1], tips: [] },
  { fan: 0.7, lengths: [1.12, 1, 1.12], tips: [] },
  { fan: 0.92, lengths: [0.76, 1.21, 0.8], tips: [1] },
  { fan: 0.99, lengths: [1.17, 0.93, 0.98], tips: [0, 2] },
  { fan: 1.09, lengths: [0.91, 0.91, 1.2], tips: [0, 1, 2] },
  { fan: 0.86, lengths: [1.1, 0.91, 1.02], tips: [2] }
], Tr = [
  [[0, -2, 5.5], [-4, 9, 5.5], [-2, 19, 4.5], [7, 28, 3.6], [19, 35, 2.3], [24, 46, 0.15]],
  [[0, -2, 5.5], [2, 8, 5.3], [13, 18, 4.2], [12, 26, 3.1], [0, 34, 2.6], [-7, 41, 1.4], [-4, 51, 0.15]],
  [
    [0, -2, 5.5],
    [-6, 10, 5.2],
    [-7, 22, 4.5],
    [3, 32, 3.6],
    [14, 29, 2.9],
    [16, 19, 2.4],
    [10, 13, 2],
    [4, 15, 1.45],
    [4, 21, 0.85],
    [8, 24, 0.15]
  ],
  [[0, -2, 5.5], [-1, 8, 5.2], [-9, 17, 4.5], [-23, 25, 3.5], [-27, 35, 1.7], [-28, 46, 0.15]],
  [[0, -2, 5.5], [6, 8, 5.2], [17, 18, 4.5], [25, 28, 3.5], [27, 39, 1.7], [26, 49, 0.15]],
  [
    [0, -2, 5.5],
    [-6, 10, 5.3],
    [-14, 18, 4.5],
    [-12, 26, 3.9],
    [-1, 32, 3],
    [3, 38, 2.2],
    [-1, 43, 1.6],
    [-10, 47, 0.8],
    [-13, 55, 0.15]
  ]
], kr = [
  { lean: 0, fan: 1, count: 1, drop: 1 },
  { lean: -0.5, fan: 0.82, count: 1.05, drop: 1.05 },
  { lean: 0.5, fan: 0.82, count: 1.05, drop: 1.05 },
  { lean: -0.12, fan: 1.1, count: 1.8, drop: 0.63 },
  { lean: 0.16, fan: 0.88, count: 0.53, drop: 1.48 },
  { lean: 0.1, fan: 1.23, count: 0.84, drop: 1.18 }
];
function yr(e, n, t, r, s, i, o, a) {
  const { press: l, reach: h } = se(t[s]);
  if (h === 0) return { shape: "", wash: "", branches: "", particles: "", stacked: !1 };
  const b = Mt(r.seed, i, s, h), { index: f, random: m } = b, S = Math.floor(m() * 4294967296), T = ne(e, Xe), B = Be(T), I = ye(T), N = ke(-I.y, I.x), Y = s === "outer" ? 1 : -1, V = Qe(t.art?.rotation, 0, -40, 40) + b.angle * 11, ue = yn[f][yn[f].length - 1], k = Math.atan2(ue[0], ue[1]) * 180 / Math.PI, ae = (h === 4 ? Ie(V, -25 - k, 25 - k) : V) * Math.PI / 180, te = (n.pressTips[s] ? h === 7 ? 1.75 : 1.3 : 1) * 1.82 * b.length * r.terminalSize * Qe(t.art?.extension, 1, 0.6, 1.12), c = (0.68 + r.branchLength / 45) * (1 + r.water * 0.13), p = (1.4 + r.strokeWidth * 0.013) * xt(t) * r.terminalSize * b.weight, y = $t(t, r), W = n.pressTips[s], M = q(n[s], e, 0.42), j = W ? x(W, ne(M, n[s])) : M, H = ne(j, Xe), D = W ? H.x * I.x + H.y * I.y : Be(H), E = H.x * N.x + H.y * N.y, Me = { 3: 49 * c + 13, 4: 49, 5: 46, 6: 59 * (1 + r.water * 0.13), 7: 65 }[h], _ = { 3: 52, 4: 49, 5: 46, 6: 58, 7: 52 }[h], X = W ? Math.min(
    (K - 7 - Math.sign(I.x) * H.x) / Math.abs(I.x),
    (K - 7 - Math.sign(I.y) * H.y) / Math.abs(I.y)
  ) : (K - 7) / Math.max(Math.abs(I.x), Math.abs(I.y)) - B, J = s === "inner" ? (D - (W ? 20 : 36)) / Me : (X - (W ? 2 : 10)) / _, O = Ie(J, 0.12, te), de = h === 3 || h === 5 ? Math.min(p, O * 1.3) : p, ie = (u, P, A = 0) => {
    const d = (P * Math.cos(ae) - u * Math.sin(ae)) * O, v = 1, z = (u * Math.cos(ae) + P * Math.sin(ae)) * O * le(0.44, 1, v), g = A * de * le(0.47, 1, v), C = Math.max(3, (D + Y * d) * Math.tan(Tt / 2) - g * 1.72 - 10 - (W ? Math.sign(z) * E : 0)), $ = C * 0.68, w = Math.abs(z) <= $ ? z : Math.sign(z) * ($ + (C - $) * Math.tanh((Math.abs(z) - $) / (C - $)));
    return { ...x(x(j, N, w), I, d * Y), width: g };
  }, fe = (u) => ir(u.map(([P, A, d]) => ie(P, A, d)), a ? 2.7 : 7.4);
  let me = "";
  const ce = (u, P, A, d, v, z = 0) => {
    const g = `${o}-${P}`, C = u[u.length - 1], $ = ln(g, u[0], C, d.map(([G, pe]) => [G, r.ink, pe])), w = (G) => G.width * (1 + r.roughness * ge(S, G.distance * 0.47) * 0.43), F = ` fill="url(#${g})"`, oe = z * y * (1 + r.water * 0.9);
    return oe > 0 && (me += we(Fe(
      u,
      (G) => -w(G) * (1.66 + r.water * 0.7),
      (G) => w(G) * (1.72 + r.water * 0.45)
    ), oe, F)), $ + we(Fe(u, (G) => -w(G), (G) => w(G) * 0.88), A, F + v);
  }, Ae = [[0, 1], [0.35, 0.86], [0.68, 0.38], [0.89, 0.12], [1, 0.02]], Ve = [[0, 1], [0.45, 0.95], [0.75, 0.78], [0.92, 0.45], [1, 0.12]], be = (u, P, A, d, v = Ae) => ce(fe(u), P, A, v, d, 0.26), ze = ` data-form="${pr[h].kind}"`;
  let ee = "", Re = "", Se = "";
  switch (h) {
    case 3: {
      const u = Qe(t.art?.branching, 1, 0, 1.5), P = br[f], A = [
        [[-3, -1, 2.7], [-7, 8, 2.65], [-13, 13, 2.3], [-16, 21, 1.35], [-24, 30, 0.14]],
        [[0, 0, 3], [1, 10, 2.7], [-3, 20, 2.2], [2, 30, 1.25], [-2, 40, 0.1]],
        [[3, -1, 2.7], [8, 8, 2.65], [15, 13, 2.3], [19, 22, 1.35], [26, 30, 0.14]]
      ], d = P.fan * (0.78 + u * 0.22), v = A.map((z, g) => z.map(([C, $, w]) => [C * d, $ * c * P.lengths[g], w]));
      ee = v.map((z, g) => be(z, `wick-${g}`, 0.96, ze)).join(""), r.branchDensity > 0 && u > 0 && (Se = P.tips.map((z) => {
        const [g, C] = v[z][3], $ = z === 2 ? -1 : 1;
        return be(
          [
            [g, C, 1.15],
            [g + $ * 4, C + 3, 0.95],
            [g + $ * 5, C + 7, 0.6],
            [g + $ * 9, C + 10, 0.13]
          ],
          `wick-tip-${z}`,
          0.44 + r.branchDensity * u * 0.35,
          ""
        );
      }).join(""));
      break;
    }
    case 4: {
      const u = fe(yn[f]);
      ee = ce(u, "flick", 1, [[0, 1], [0.5, 0.99], [1, 0.69]], ze, 0.1);
      const P = Math.round(r.roughness * 6);
      for (let A = 0; A < P; A++) {
        const d = u.slice(Math.floor(u.length * (0.25 + m() * 0.29))), v = d[0].distance, z = d[d.length - 1].distance - v, g = m() < 0.5 ? -1 : 1, C = (w) => g * (w.width * (0.73 + A * 0.14) + 0.45 + A * 0.35), $ = (w) => (0.22 + A * 0.15) * Math.sin(Math.PI * (w.distance - v) / z);
        ee += we(Fe(d, (w) => C(w) - $(w), (w) => C(w) + $(w)), 0.56);
      }
      break;
    }
    case 5: {
      const { turn: u, width: P, height: A, offset: d, open: v, drop: z } = wr[f], g = [[0, -3, 5.5], [d * 0.35, 4, 5.4], [d, 8, 4.6]], C = v ? 13 : 16;
      for (let F = 1; F <= C; F++) {
        const oe = F / 16 * Math.PI * 2, G = (1 - Math.cos(oe)) / 2, pe = d + Math.sin(oe) * u * P * (z ? 0.42 + G * 0.73 : 1), De = 8 + G * A * 2;
        g.push([pe, De, 4.45 - F * 0.178]);
      }
      const $ = fe(g);
      ee = ce($, "loop", 1, [[0, 0.97], [1, 0.98]], ze, 0.08);
      const w = $.slice(Math.floor($.length * 0.24), Math.floor($.length * 0.82));
      ee += we(Fe(w, (F) => F.width * 1.24, (F) => F.width * 1.37), r.roughness * 0.65);
      break;
    }
    case 6: {
      const u = fe(Tr[f].map(([C, $, w]) => [C, $ * (1 + r.water * 0.13), w])), P = `${o}-smoke-fade`, A = u.length - 1, d = (C) => {
        const $ = u[C].distance / u[A].distance, w = Math.round(le(255, 5, $ ** (W ? 1.48 : 1.09)));
        return `rgb(${w},${w},${w})`;
      }, v = Array.from({ length: 8 }, (C, $) => {
        const w = Math.round($ * A / 8), F = Math.round(($ + 1) * A / 8), oe = u.slice(Math.max(0, w - 1), Math.min(A + 1, F + 2)), G = `${P}-${$}`;
        return ln(G, u[w], u[F], [[0, d(w)], [1, d(F)]]) + we(Fe(oe, (pe) => -pe.width * 3.12, (pe) => pe.width * 3.12), 1, ` fill="url(#${G})"`);
      }).join(""), z = `<mask id="${P}" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">${v}</mask>`, g = ce(u, "smoke", 0.96, [[0, 1], [1, 1]], ze, 0.44);
      ee = z + `<g mask="url(#${P})">${g}</g>`, me = me && `<g mask="url(#${P})">${me}</g>`;
      break;
    }
    case 7: {
      const u = kr[f], P = [[-25, 11], [-20, 21], [-10, 29], [2, 34], [14, 29], [23, 22], [30, 12]], A = (z, g) => z * u.fan + g * u.lean, d = !!W;
      ee = P.map(([z, g], C) => be(
        [
          [0, 0, $e(m, 1.6, 3.45)],
          [A(z, g) * (l ? 0.19 : 0.3), g * (l ? 0.53 : 0.43), $e(m, 1.1, 2.1)],
          [A(z, g) * 0.59, g * 0.7, $e(m, 0.5, 1.04) * (d ? 1.35 : 1)],
          [A(z, g) * 0.91, g * 0.96, d ? 0.3 : 0.11]
        ],
        `jet-${C}`,
        d ? $e(m, 0.82, 1) : $e(m, 0.6, 0.94),
        ze,
        d ? Ve : Ae
      )).join("");
      const v = Math.round(r.splash * u.count * (a ? 43 : 15));
      for (let z = 0; z < v; z++) {
        const g = 10 + m() ** 1.05 * 31, C = (m() - 0.5) * 1.85 * g, $ = (0.19 + m() ** 2.6 * 2.45) * u.drop, w = ie(A(C, g), g, $);
        Re += en(
          w,
          w.width,
          ye(ne(w, e)),
          m,
          $e(m, 0.3, 0.79),
          $e(m, 1.15, 1.51)
        );
      }
      break;
    }
  }
  const Ne = Q(Sn(t, r));
  if (W) {
    const u = x(j, I, Y * 5);
    me += en(
      u,
      11 + r.water * 6,
      I,
      Ge(r.seed ^ i * 31 + 5),
      0.3 * Math.max(0.4, y)
    );
  }
  return {
    stacked: !!W,
    wash: me && `<g opacity="${Ne}">${me}</g>`,
    shape: `<g data-side="${s}" data-terminal="${h}" data-variant="${f}" opacity="${Ne}">${ee}</g>`,
    branches: Se && `<g opacity="${Ne}">${Se}</g>`,
    particles: Re && `<g opacity="${Ne}">${Re}</g>`
  };
}
const Wr = 8, Mr = "http://www.w3.org/2000/svg", zr = (e) => e.replace(/[&<>"']/g, (n) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[n] ?? n);
function $r(e) {
  return e ? `<metadata id="octaink-data">${zr(JSON.stringify(e))}</metadata>` : "";
}
function xr(e, n, t) {
  const r = yt(n), s = `ink-${(t.id ?? "glyph").replace(/[^a-zA-Z0-9_-]/g, "")}`, i = t.texture !== !1, o = i ? ` filter="url(#${s}-wash)"` : "", a = i ? ` filter="url(#${s}-surface)"` : "", { main: l, wash: h, definitions: b, boundaries: f, seam: m } = ur(e, r, n, s, i), S = t.guides ? `<g fill="none" stroke="#568b84" stroke-width=".8" stroke-dasharray="3 6">
    <polygon points="${r.map(Oe).join(" ")}"/>
    ${r.map((k, ae) => `<path d="M 256 256 L ${Oe(k)}"/><text x="${k.x}" y="${k.y}" text-anchor="middle" stroke="none" fill="#316b64" font-size="11">${ae}</text>`).join("")}</g>` : "", T = (k) => e.sectors.map((ae, te) => yr(
    r[te],
    f[te],
    ae,
    n,
    k,
    te,
    `${s}-${k}-${te}`,
    i
  )), B = T("inner"), I = T("outer"), N = [...B, ...I], Y = N.filter((k) => k.stacked), V = N.filter((k) => !k.stacked), ue = Y.length ? `<g data-layer="stacked-terminals">${Y.map((k) => k.shape + k.branches + k.particles).join("")}</g>` : "";
  return `<defs>${b}${i ? rr(s, n) : ""}</defs>
  <g transform="rotate(${Q(n.rotation)} ${K} ${K})" fill="${n.ink}" opacity="${Q(n.opacity)}">
    <g data-layer="bleeding"${o}>${h}${N.map((k) => k.wash).join("")}</g>
    <g${a}>${ue}
      <g data-layer="main-stroke">${l}</g>
      <g data-layer="seam" data-seam-at="${Oe(m.head)}">${m.markup}</g>
      <g data-layer="inner-terminals">${B.filter((k) => !k.stacked).map((k) => k.shape).join("")}</g>
      <g data-layer="outer-terminals">${I.filter((k) => !k.stacked).map((k) => k.shape).join("")}</g>
      <g data-layer="micro-branches">${V.map((k) => k.branches).join("")}</g>
      <g data-layer="particles">${V.map((k) => k.particles).join("")}</g>
      ${e.core === "dot" ? `<g data-layer="core">${gr(n, s)}</g>
    ` : ""}</g>${S ? `
    ` + S : ""}
  </g>`;
}
function Sr(e, n = {}, t = {}) {
  const r = Wt(n), s = Math.round(r.size);
  return `<svg xmlns="${Mr}" version="1.1" viewBox="0 0 512 512" width="${s}" height="${s}" data-renderer="${Wr}">
  ${$r(t.document)}
  ${t.transparent ? "" : `<path fill="${r.background}" d="M0 0H512V512H0Z"/>`}
  ${t.transparent || t.texture === !1 ? "" : `<defs>${sr(r)}</defs><path d="M0 0H512V512H0Z" filter="url(#octaink-paper)"/>`}
  ${xr(e, r, t)}
</svg>`;
}
function Er(e) {
  const n = Kt(e);
  if (e.header.mode !== "D") throw new Error("Expected Mode D");
  const t = qt(n, e.header.version);
  for (const [r, s] of t.entries()) {
    const i = e.glyphs[r];
    for (const [o, a] of s.sectors.entries()) {
      const l = i.sectors[o];
      l.art && (a.art = { ...l.art }), l.modifier || delete a.modifier;
    }
  }
  return t;
}
const St = ["無", "頓筆", "連頓", "滲墨", "出鋒", "迴鋒", "化煙", "甩墨"], ve = ["inner", "outer"], Et = { inner: "內側", outer: "外側" }, hn = Ce.slice(1), vt = ["故事", "長者"], Ct = (e) => !vt.includes(e), It = (e, n, t) => Bn[e][n][t]["zh-TW"], We = (e) => er(e, "zh-TW"), Pn = () => ut(() => ({
  inner: se(0),
  outer: se(0),
  modifier: bn()
})), At = (e) => Er(wt([e]))[0];
function Ye(e) {
  const n = [...e];
  for (let t = n.length - 1; t > 0; t--) {
    const r = Math.floor(Math.random() * (t + 1));
    [n[t], n[r]] = [n[r], n[t]];
  }
  return n;
}
const he = (e) => e[Math.floor(Math.random() * e.length)], Je = (e, n, t) => t.filter((r) => Ct(It(e, n, r)));
function vr(e) {
  const n = Pn(), t = Ye(Ce).slice(0, he(e ? [5, 6, 7] : [2, 3]));
  for (const r of t) {
    const s = he(ve);
    n.sectors[r][s] = se(he(Je(r, s, hn)));
  }
  if (e) {
    const [, r, s, i] = t, o = he(ve);
    n.sectors[r][o] = {
      press: he(Je(r, o, An.slice(1))),
      reach: he(Je(r, o, Rn.slice(1)))
    }, n.sectors[s].modifier = { ...bn(), negate: !0 };
    for (const a of ve)
      n.sectors[i][a] = se(he(Je(i, a, hn)));
  }
  return { glyph: n, focus: t[0], blank: Ce.filter((r) => !t.includes(r)) };
}
function Cr(e) {
  return !e || typeof e != "object" || !("entries" in e) || !Array.isArray(e.entries) ? [] : e.entries.filter((n) => ["謝謝", "晚安"].includes(n?.word) && Nn(n.glyph)).map(({ word: n, glyph: t }) => ({ word: n, glyph: t }));
}
const cn = (e) => ({ label: e });
function Ir(e, n) {
  const t = We(e), r = [cn(t)], s = [], i = Ye(Ce.filter((o) => En(e, o)));
  for (const o of [n, ...i.filter((a) => a !== n)]) {
    const a = ve.find((f) => {
      const { press: m, reach: S } = e.sectors[o][f];
      return m || S;
    }), l = e.sectors[o][a], h = l.reach ? "reach" : "press";
    let b = !1;
    for (const f of Ye(Je(o, a, hn))) {
      if (f === l[h]) continue;
      const m = structuredClone(e), S = se(f);
      m.sectors[o][a] = S[h] ? { ...l, [h]: f } : S;
      const T = We(At(m));
      if (T !== t) {
        if (b) {
          s.push({ label: T, changedCorner: o });
          break;
        }
        if (r.push({ label: T, changedCorner: o }), r.length === 4) return r;
        b = !0;
      }
    }
  }
  return [...r, ...s].slice(0, 4);
}
function En(e, n) {
  const t = Pn();
  return t.sectors[n] = e.sectors[n], We(t);
}
function Ar(e, n) {
  return Ce.find((t) => En(e, t) !== En(n, t)) ?? 0;
}
function Rr(e) {
  return vt.reduce((n, t) => n.replaceAll(t, "〔其他詞〕"), We(e));
}
function Nr(e, n, t = []) {
  const r = n === "hard", s = vr(r), i = e === "write" && !r && t.length && Math.random() < 0.4 ? he(t) : void 0, o = At(i?.glyph ?? s.glyph), a = e === "stroke" && Math.random() < 0.18 ? he(s.blank) : s.focus, l = ve.find((T) => {
    const { press: B, reach: I } = o.sectors[a][T];
    return B || I;
  }) ?? he(ve), h = o.sectors[a][l], b = h.press || h.reach, f = r ? he([-135, -90, -45, 45, 90, 135, 180]) : e === "seam" ? he([0, 90, 180, -90]) : 0;
  let m = 0, S = [];
  switch (e) {
    case "stroke":
      S = St.map(cn), m = b;
      break;
    case "side":
      S = ve.map((T) => cn(Et[T])), m = ve.indexOf(l);
      break;
    case "word": {
      const T = bt(a, l, h, "zh-TW")[h.press ? "press" : "reach"], B = [...new Set(ve.flatMap((N) => hn.map((Y) => It(a, N, Y))))], I = Ye(B.filter((N) => N !== T && Ct(N))).slice(0, 3);
      S = Ye([T, ...I]).map(cn), m = S.findIndex((N) => N.label === T);
      break;
    }
    case "read":
      S = Ye(Ir(o, a)), m = S.findIndex((T) => T.label === We(o));
      break;
  }
  return { glyph: o, rotation: f, focus: a, side: l, choices: S, correct: m, phrase: i?.word };
}
const U = (e) => document.getElementById(e), Rt = U("mode"), Nt = U("difficulty"), ot = U("timing"), nn = U("elapsed"), at = U("question"), Pe = U("instruction"), Wn = U("board"), Mn = U("board-caption"), un = U("detail"), qe = U("answers"), fn = U("feedback"), pn = U("next");
let L, vn, R, xe, je, gn, zn = [], sn = !1, Dt = 0, Ln, ct = !1, Cn;
const In = /* @__PURE__ */ new Map(), dt = /* @__PURE__ */ new Map(), On = () => [L, vn].join("/"), wn = (e) => String(e).replace(/[0-9]/g, (n) => "０１２３４５６７８９"[Number(n)]), dn = (e) => Xt[e]["zh-TW"], jt = ["上方", "右上", "右方", "右下", "下方", "左下", "左方", "左上"], Dr = {
  stroke: "標記處是哪一種筆勢？",
  side: "標記角的筆勢在哪一側？",
  seam: "從哪一角開始讀？",
  word: "標記處讀作哪個詞？",
  read: "這個字怎麼讀？",
  write: "把這組詞寫成一個字"
};
function Gn(e, n) {
  const t = document.createElement("button");
  return t.type = "button", t.textContent = e, t.addEventListener("click", n), t;
}
function Bt() {
  return Wt({
    rotation: R.rotation,
    ink: "#26231e",
    size: 512,
    splash: 0.28,
    branchDensity: 0.38,
    distortion: 0.25
  });
}
function Pt(e, n) {
  const t = kt(e) + R.rotation * Math.PI / 180;
  return [K + Math.cos(t) * n, K + Math.sin(t) * n];
}
function mt(e, n) {
  const t = R.rotation * Math.PI / 180;
  return [
    K + (e - K) * Math.cos(t) - (n - K) * Math.sin(t),
    K + (e - K) * Math.sin(t) + (n - K) * Math.cos(t)
  ];
}
function Lt(e, n) {
  const t = document.createElement("img");
  return t.alt = n, t.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(e), t;
}
function Ot(e, n = !1) {
  return Sr(e, Bt(), {
    texture: !1,
    transparent: !0,
    document: n ? wt([e]) : void 0
  });
}
function tn(e, n, t = !1) {
  const r = Lt(Ot(e, !0), t ? "正解字形" : L === "write" ? "目前字形" : "題目字形");
  Wn.replaceChildren(r);
  for (const s of Ce) {
    const i = L === "seam", o = (i || L === "write") && !sn;
    if (!o && s !== n) continue;
    const a = (s + R.rotation / 45 + 8) % 8, l = i ? jt[a] : dn(s), h = o ? Gn(i ? wn(a + 1) : dn(s)[0], () => {
      i ? Fn(s === 0, s) : (je = s, Ke(), Wn.querySelector(`[data-corner="${s}"]`)?.focus({ preventScroll: !0 }));
    }) : document.createElement("span");
    h.className = o ? "corner-button" : "corner-mark", h.dataset.corner = String(s), h.setAttribute("aria-label", l), L === "write" && o && h.setAttribute("aria-pressed", String(s === n));
    const [b, f] = Pt(s, o ? 213 : 160);
    h.style.left = `${b / 5.12}%`, h.style.top = `${f / 5.12}%`, Wn.append(h);
  }
  Mn.textContent = t ? "正解字形" : L === "write" ? `選取方位：${dn(je)}角` : "", Mn.hidden = !Mn.textContent;
}
function mn(e, n, t = !1) {
  let r = Ot(e);
  const s = yt(Bt())[n], [i, o] = mt(s.x, s.y);
  let a = [i, o];
  if (L === "seam") {
    const B = r.match(/data-seam-at="([\d.]+) ([\d.]+)"/);
    B && (a = mt(Number(B[1]), Number(B[2])));
  } else (L === "stroke" || L === "word" || L === "side" && t) && (a = Pt(n, R.side === "outer" ? 192 : 128));
  const [l, h] = a, b = 176, f = 144;
  if (r = r.replace('viewBox="0 0 512 512"', `viewBox="${Q(l - b / 2)} ${Q(h - f / 2)} ${b} ${f}"`), t) {
    const B = L === "seam" ? 34 : 54;
    r = r.replace("</svg>", `<circle cx="${Q(l)}" cy="${Q(h)}" r="${B}" fill="none" stroke="#903a31" stroke-width="3"/></svg>`);
  }
  const m = L === "seam" ? "接縫放大" : "標記角放大", S = document.createElement("figure"), T = document.createElement("figcaption");
  T.textContent = m, S.append(Lt(r, m), T), un.replaceChildren(S), un.hidden = !1;
}
function lt(e) {
  return e.map((n) => `<option value="${n}">${St[n]}</option>`).join("");
}
function Ke() {
  tn(xe, je);
  const e = xe.sectors[je], n = e[gn];
  U("write-corner").textContent = `${dn(je)}角`, U("write-press").value = String(n.press), U("write-reach").value = String(n.reach), U("write-negate").setAttribute("aria-pressed", String(e.modifier?.negate ?? !1));
  const t = We(xe) === We(R.glyph);
  U("live-reading").textContent = `目前讀法：${Rr(xe) || "（空）"}。 ${t ? "與題目相符。" : "尚未相符。"}`;
}
function jr() {
  qe.innerHTML = `
    <div class="practice-editor">
      <p id="write-corner"></p>
      <label for="write-side">位置
        <select id="write-side"><option value="inner">內側</option><option value="outer">外側</option></select>
      </label>
      <label for="write-press">壓痕<select id="write-press">${lt(An)}</select></label>
      <label for="write-reach">延伸<select id="write-reach">${lt(Rn)}</select></label>
      <button id="write-negate" type="button" aria-pressed="false">否定整角</button>
    </div>
    <p id="live-reading" class="practice-reading" role="status"></p>`, U("write-side").onchange = (r) => {
    gn = r.target.value, Ke();
  };
  const e = U("write-press"), n = U("write-reach");
  e.onchange = n.onchange = () => {
    xe.sectors[je][gn] = {
      press: Number(e.value),
      reach: Number(n.value)
    }, Ke();
  }, U("write-negate").onclick = () => {
    const r = xe.sectors[je];
    r.modifier = { ...bn(), negate: !r.modifier?.negate }, Ke();
  };
  const t = Gn("交卷", () => Fn(We(xe) === We(R.glyph)));
  t.id = "submit-writing", t.className = "practice-primary", qe.append(t), Ke();
}
function Gt() {
  const e = On(), n = In.get(e) ?? { points: 0, streak: 0 };
  return In.set(e, n), U("score").textContent = wn(n.points), U("streak").textContent = wn(n.streak), n;
}
function ht() {
  nn.textContent = `${wn(Math.floor(((Ln ?? performance.now()) - Dt) / 1e3))} 秒`;
}
function Br() {
  window.clearInterval(Cn), Cn = void 0;
}
function _n() {
  Br(), !nn.hidden && (ht(), sn || (Cn = window.setInterval(ht, 250)));
}
function Fn(e, n) {
  if (sn) return;
  sn = !0, Ln = performance.now(), _n();
  const t = On(), r = In.get(t);
  e && r.points++, r.streak = e ? r.streak + 1 : 0, Gt();
  const s = L === "write" ? We(R.glyph) : L === "seam" ? `${jt[(R.rotation / 45 + 8) % 8]}的時間角` : R.choices[R.correct].label;
  if (fn.textContent = e ? "答對了。" : `答錯了。正解：${s}。`, fn.dataset.result = e ? "correct" : "incorrect", L === "write") {
    const i = Ar(xe, R.glyph);
    tn(e ? xe : R.glyph, e ? void 0 : i, !e), qe.querySelectorAll("button, select").forEach((o) => {
      o.disabled = !0;
    }), e || mn(R.glyph, i, !0);
  } else if (L === "seam")
    tn(R.glyph, 0), e || mn(R.glyph, 0, !0);
  else {
    const i = L === "read" ? R.choices[n].changedCorner ?? R.focus : R.focus;
    qe.querySelectorAll("button").forEach((o, a) => {
      o.disabled = !0, a === R.correct && (o.dataset.answer = "correct"), !e && a === n && (o.dataset.answer = "incorrect");
    }), e || (tn(R.glyph, i), mn(R.glyph, i, !0));
  }
  pn.hidden = !1, pn.focus();
}
function Un(e = !1) {
  L = Rt.value, vn = Nt.value;
  const n = On();
  let t;
  do
    R = Nr(L, vn, zn), t = JSON.stringify(R.glyph.sectors);
  while (t === dt.get(n));
  if (dt.set(n, t), sn = !1, fn.textContent = "", delete fn.dataset.result, un.hidden = pn.hidden = !0, un.replaceChildren(), qe.replaceChildren(), at.textContent = Dr[L], Pe.textContent = "", Gt(), L === "write") {
    const r = We(R.glyph);
    Pe.textContent = R.phrase ? `「${R.phrase}」：${r}` : r, xe = Pn(), je = 0, gn = "inner", jr(), ct || (ct = !0, fetch("./data/phrasebook.json").then((s) => s.ok ? s.json() : null).then((s) => {
      zn = Cr(s);
    }).catch(() => {
      zn = [];
    }));
  } else {
    const r = L === "stroke" || L === "side" || L === "word";
    if (tn(R.glyph, r ? R.focus : void 0), r && (mn(R.glyph, R.focus), L !== "side" && (Pe.textContent = `看標記角的${Et[R.side]}。`)), L === "seam" && (Pe.textContent = "點選墨環旁的角。"), L === "read" && (Pe.textContent = "從接縫開始，順時針讀。"), R.choices.length) {
      const s = document.createElement("div");
      s.className = L === "read" ? "practice-options practice-read-options" : "practice-options", R.choices.forEach(({ label: i }, o) => s.append(Gn(i, () => Fn(o === R.correct, o)))), qe.append(s);
    }
  }
  Pe.hidden = !Pe.textContent, Dt = performance.now(), Ln = void 0, _n(), e && at.focus();
}
Rt.onchange = Nt.onchange = () => Un();
pn.onclick = () => Un(!0);
ot.onclick = () => {
  nn.hidden = !nn.hidden, ot.setAttribute("aria-pressed", String(!nn.hidden)), _n();
};
Un();
