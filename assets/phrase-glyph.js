const on = (t) => [
  t(0),
  t(1),
  t(2),
  t(3),
  t(4),
  t(5),
  t(6),
  t(7)
], hn = () => ({ negate: !1, certainty: 3, intensity: 1 }), un = (t) => ({
  sectors: on(t),
  core: "void",
  layers: 1
}), Gt = (t) => typeof t != "number" ? t : t <= 2 ? { press: t, reach: 0 } : { press: 0, reach: t };
function Pt(t) {
  let o = t >>> 0;
  return () => {
    o = o + 1831565813 >>> 0;
    let n = Math.imul(o ^ o >>> 15, o | 1);
    return n ^= n + Math.imul(n ^ n >>> 7, n | 61), ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
const kt = (t, o, n) => o + t() * (n - o), Nt = (t, o) => (t ^ Math.imul(o + 1, 2654435761)) >>> 0;
function ut(t, o) {
  const n = Math.floor(o), s = o - n, a = s * s * (3 - 2 * s), d = Pt(Nt(t, n))(), R = Pt(Nt(t, n + 1))();
  return (d + (R - d) * a) * 2 - 1;
}
const mt = 256, sn = Math.PI / 4, nt = (t) => Number(t.toFixed(2)), Et = (t) => `${nt(t.x)} ${nt(t.y)}`, w = (t, o, n = 1) => ({ x: t.x + o.x * n, y: t.y + o.y * n }), z = (t, o, n) => ({ x: t.x + (o.x - t.x) * n, y: t.y + (o.y - t.y) * n }), dn = (t) => ({ x: Math.cos(t), y: Math.sin(t) }), ln = (t) => t * sn - Math.PI / 2;
function fn(t) {
  const o = (t.innerRadius + t.outerRadius) / 2;
  return on((n) => {
    const s = ln(n), a = ut(t.seed, n * 1.27) * 7 * t.distortion;
    return w({ x: mt, y: mt }, dn(s), o + a);
  });
}
function Ft(t, o) {
  return `<filter id="${t}" filterUnits="userSpaceOnUse" x="-8" y="-8" width="528" height="528"
    color-interpolation-filters="sRGB">${o}</filter>`;
}
function Ht(t, o, n) {
  return `<feTurbulence type="fractalNoise" baseFrequency="${o}" numOctaves="${n}"
    seed="${Math.floor(t.seed) % 997 + 1}" result="grain"/>`;
}
function Xt(t, o) {
  return `<feDisplacementMap in="SourceGraphic" in2="grain" scale="${nt(t)}"
    xChannelSelector="R" yChannelSelector="G" result="${o}"/>`;
}
function pn(t, o) {
  const n = Ft(`${t}-wash`, Ht(o, ".08 .116", 3) + Xt(6 + o.roughness * 7 + o.water * 9, "wet") + `<feGaussianBlur in="wet" stdDeviation="${nt(2.9 + o.water * 4.2)}"/>`), s = Ft(`${t}-surface`, Ht(o, ".34 .39", 4) + Xt(1.2 + o.roughness * 2.6 + o.water * 2.1, "edge") + `<feColorMatrix in="grain" type="matrix"
      values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .38 .44 .36 0 -.04" result="tooth"/>
    <feComposite in="edge" in2="tooth" operator="arithmetic" k1=".45" k2=".74" result="ink"/>
    <feGaussianBlur in="ink" stdDeviation="${nt(0.23 + o.water * 1.02)}"/>`);
  return n + s;
}
function gn(t) {
  return Ft("octaink-paper", Ht(t, t.water > 0.5 ? ".29 .35" : ".36 .43", 4) + `<feColorMatrix type="matrix"
      values="0 0 0 0 .31  0 0 0 0 .30  0 0 0 0 .28  .072 .09 .072 0 -.045"/>`);
}
const pt = (t, o) => ({ x: t, y: o }), Y = (t, o) => w(t, o, -1), jt = (t) => Math.hypot(t.x, t.y);
function gt(t) {
  const o = jt(t) || 1;
  return pt(t.x / o, t.y / o);
}
const rt = (t, o, n) => t + (o - t) * n;
function X(t) {
  const o = Math.max(0, Math.min(1, t));
  return o * o * (3 - 2 * o);
}
function bt(t) {
  const o = z(t[t.length - 1], t[0], 0.5);
  return `M${Et(o)}${t.map((n, s) => `Q${Et(n)} ${Et(z(n, t[(s + 1) % t.length], 0.5))}`).join("")}Z`;
}
function Ct(t, o, n) {
  return bt([
    ...t.map((s) => w(s, s.normal, o(s))),
    ...t.map((s) => w(s, s.normal, n(s))).reverse()
  ]);
}
function dt(t, o, n = "") {
  return `<path d="${t}" opacity="${nt(o)}"${n}/>`;
}
function Ut(t, o, n, s) {
  return `<linearGradient id="${t}" gradientUnits="userSpaceOnUse" x1="${nt(o.x)}" y1="${nt(o.y)}" x2="${nt(n.x)}" y2="${nt(n.y)}" color-interpolation="sRGB">${s.map(([a, d, R = 1]) => `<stop offset="${nt(a)}" stop-color="${d}" stop-opacity="${nt(R)}"/>`).join("")}</linearGradient>`;
}
function mn(t, o) {
  const n = [];
  for (let a = 0; a < t.length - 1; a++) {
    const d = t[a], R = t[a + 1], l = jt(Y(R, d)), x = w(d, gt(Y(R, t[a - 1] ?? d)), l * 0.31), j = w(R, gt(Y(t[a + 2] ?? R, d)), -l * 0.31), U = Math.max(3, Math.ceil(l / o));
    for (let C = 0; C < U; C++) {
      const h = C / U, J = z(d, x, h), N = z(x, j, h), F = z(j, R, h);
      n.push({ ...z(z(J, N, h), z(N, F, h), h), width: rt(d.width, R.width, h) });
    }
  }
  n.push(t[t.length - 1]);
  let s = 0;
  return n.map((a, d) => {
    const R = n[d - 1] ?? a, l = n[d + 1] ?? a, x = gt(Y(l, R));
    return s += jt(Y(a, R)), { ...a, distance: s, normal: pt(x.y, -x.x) };
  });
}
const $n = (t) => t === 0 ? 3 : 6;
function en(t, o, n, s) {
  const a = Pt(Nt(t, o + (n === "inner" ? 8 : 16)));
  return {
    index: Math.floor(a() * $n(s)),
    angle: kt(a, -1, 1),
    length: kt(a, 0.88, 1.12),
    weight: kt(a, 0.88, 1.12),
    random: a
  };
}
const Mn = {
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
}, Kt = {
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
}, xt = (t, o, n) => Math.min(n, Math.max(o, t));
function kn(t = {}) {
  const o = { ...Mn };
  for (const n of Object.keys(Kt)) {
    const s = t[n];
    if (typeof s == "number" && Number.isFinite(s)) {
      const [a, d] = Kt[n];
      o[n] = xt(s, a, d);
    }
  }
  for (const n of ["ink", "background"]) {
    const s = t[n];
    typeof s == "string" && /^#[0-9a-f]{6}$/i.test(s) && (o[n] = s);
  }
  return o;
}
const Ot = (t, o, n, s) => xt(t ?? o, n, s);
function an(t) {
  return Ot(t.art?.strength, 1, 0.35, 1.4);
}
function Vt(t, o) {
  const n = t.modifier ? 0.36 + t.modifier.certainty * 0.21 : 1;
  return xt(n * o.density * (0.7 + an(t) * 0.3), 0, 1);
}
const rn = (t, o) => Ot(t.art?.bleeding, o.bleeding, 0, 1), cn = (t) => t.modifier ? 0.64 + t.modifier.intensity * 0.25 : 1, wn = (t) => t === 1 || t === 2, bn = (t) => t === 7 ? 0.32 : 0, xn = (t, o) => t.x * o.x + t.y * o.y, Tt = (t, o, n) => 1 - X(Math.abs(t - o) / n), yn = 0.135, Sn = [
  [0, 1.07, 0.96],
  [0, 1.14, 0.92],
  [-0.37, 1.07, 0.95],
  [0.37, 1.07, 0.95],
  [0, 1.01, 0.99],
  [0.13, 1.1, 0.94]
], Rn = [
  [0.91, 0.99, 0],
  [1.02, 0.99, 0],
  [0.82, 0.94, 0],
  [0.92, 1, -0.14],
  [0.92, 1, 0.14],
  [0.99, 1.07, 0]
];
function tn(t, o, n, s, a, d, R) {
  const l = en(o, n, s, t), x = [0.65, 1, 1.5][l.index % 3];
  if (!wn(t)) return { rounding: x, feather: !1, crest: void 0, swell: () => 0 };
  const [j, U, C] = Sn[l.index], [h, J, N] = Rn[l.index], F = (C + (l.weight - 1) * 0.15) * a, P = l.angle * 0.065, O = (t === 1 ? j : N - h) + P, H = N + h + P, W = (t === 1 ? U : J) * (1 + (l.length - 1) * 0.35), ct = (t === 1 ? Math.abs(O) : Math.max(Math.abs(O), Math.abs(H))) + W, p = Math.min(a, d * R / ct), ot = t === 1 ? 2.05 : 1.6, Q = (e, i) => 1 - X((Math.abs(e / p - i) / W) ** ot);
  return {
    rounding: t === 1 ? 2.6 : x,
    feather: t === 1 && l.index === 5,
    // Single blob: its center. Double blob: the notch midway between the two blobs.
    crest: (t === 1 ? O : (O + H) / 2) * p,
    swell(e) {
      return t === 1 ? (F + 0.013 * a) * Q(e, O) : F * Math.max(0.94 * Q(e, O), 0.91 * Q(e, H));
    }
  };
}
const Lt = (t, o) => w(t, t.normal, o === "outer" ? t.outside : -t.inside);
function nn(t, o, n, s) {
  const a = t.map((l) => Lt(l, o)), d = [...a];
  for (const [l, x] of t.entries()) {
    if (x.t !== 0 && x.t !== 1 || !x.rounding[o]) continue;
    const j = (P) => (l + P + t.length) % t.length, C = (3 + (o === "outer" ? x.outside : x.inside) * 0.38 + (1 - s) * 9) * x.rounding[o];
    let h = 1;
    for (; h < 12 && (n || l - h > 0 && l + h < t.length - 1) && jt(Y(t[j(-h)], x)) < C && jt(Y(t[j(h)], x)) < C; ) h++;
    if (h <= 1) continue;
    const J = a[j(-h)], N = a[l], F = a[j(h)];
    for (let P = 1; P < h * 2; P++) {
      const O = P / (h * 2);
      d[j(P - h)] = z(
        z(z(J, N, O), N, O),
        z(N, z(N, F, O), O),
        O
      );
    }
  }
  const R = o === "outer" ? 1 : -1;
  return d.map((l, x) => w(l, t[x].pressure[o], R));
}
function vn(t, o, n, s, a) {
  const d = o.map((e, i) => {
    const g = o[(i + 1) % o.length], m = Y(g, e);
    return { a: e, b: g, length: jt(m), normal: gt(pt(m.y, -m.x)) };
  }), R = d.map(({ normal: e }, i) => {
    const g = gt(w(e, d[(i + 7) % 8].normal));
    return w(pt(0, 0), g, 1 / xn(g, e));
  }), l = t.sectors.map((e, i) => {
    const g = Nt(n.seed, i), m = n.strokeWidth * an(e) * cn(e) * (0.48 + ut(g, 0.61) * 0.035), $ = Math.min(d[i].length, d[(i + 7) % 8].length), I = { inner: Gt(e.inner), outer: Gt(e.outer) }, T = Math.max(I.inner.press, I.outer.press), E = e.modifier?.negate ? [yn, 0.27, 0.36][T] : 0.49;
    return {
      radius: m,
      stack: I,
      lip: E,
      pressCount: T,
      outward: gt(Y(o[i], pt(mt, mt))),
      opacity: Vt(e, n),
      bleed: rn(e, n),
      press: {
        inner: tn(
          I.inner.press || I.inner.reach,
          n.seed,
          i,
          "inner",
          m * 2,
          $,
          E
        ),
        outer: tn(
          I.outer.press || I.outer.reach,
          n.seed,
          i,
          "outer",
          m * 2,
          $,
          E
        )
      }
    };
  }), x = t.sectors.map((e) => e.modifier?.negate === !0), j = [], U = [], C = [], h = [], J = [], N = [], F = [], P = [], O = [];
  for (const [e, i] of d.entries()) {
    const { a: g, b: m, length: $, normal: I } = i, T = (e + 1) % 8, E = l[e], b = l[T], $t = Nt(n.seed, e + 34), _ = Pt($t), Z = 0.4 + _() * 0.36, V = 0.15 + _() * 0.2, A = _() * 16, et = x[e] ? E.radius * 1.96 / $ : 0, K = x[T] ? b.radius * 1.96 / $ : 0, it = 0.87 - (et ? E.lip : 0) - (K ? b.lip : 0), at = Math.min(1, Math.min(0.6, it) / (et + K)), st = [];
    et && st.push([E.lip, E.lip + et * at]), K && st.push([1 - b.lip - K * at, 1 - b.lip]), P[e] = st;
    const yt = [0, ...st.flat(), 1], At = yt.filter((r, y) => y % 2 === 0).map((r, y) => [r, yt[y * 2 + 1]]);
    _();
    const lt = (r) => {
      const y = 0.27 - n.sharpness * 0.051, M = Tt(r, 0, y), u = Tt(r, 1, y), S = Math.sin(Math.PI * r), k = ut($t, A + r * 4.8) * 0.16 + ut($t ^ 41, A + r * 10.5) * 0.08, f = rt(E.radius, b.radius, X(r)) * (1 - V * Tt(r, Z, 0.58) * X(Math.min(r, 1 - r) * 7) + S * k), D = z(g, m, r), tt = (B) => {
        const Wt = Math.min(f * 0.62 / $, B, 1 - B);
        return X(Math.abs(r - B) / Wt);
      }, L = Math.min(1, ...st.map(([B, Wt]) => Math.min(tt(B), tt(Wt)))), ht = w(
        w(I, Y(R[e], I), 1 - X(r * $ / 23)),
        Y(R[T], I),
        1 - X((1 - r) * $ / 23)
      ), vt = { inner: E.press.inner.swell(r * $), outer: E.press.outer.swell(r * $) }, ft = { inner: b.press.inner.swell((r - 1) * $), outer: b.press.outer.swell((r - 1) * $) }, It = { inner: vt.inner + ft.inner, outer: vt.outer + ft.outer }, Zt = (B) => w(
        w(pt(0, 0), E.outward, vt[B] * L),
        b.outward,
        ft[B] * L
      ), qt = (B) => B.press ? 0 : bn(B.reach), zt = (B) => f + E.radius * qt(E.stack[B]) * M + b.radius * qt(b.stack[B]) * u, Yt = (B) => Tt(r, Z, 0.48) * (1 - Math.min(0.92, (zt(B) + It[B] - f) / Math.max(E.radius, b.radius))) * L, Jt = (B) => n.roughness * (ut(n.seed ^ B, (e + r) * 29) * 1.35 + ut(n.seed ^ B + 1, (e + r) * 72) * 0.72), Qt = S * 0.5 + X(Math.min(r, 1 - r) * 40) * 0.5;
      return {
        ...D,
        t: r,
        along: e + r,
        normal: ht,
        edgeNormal: I,
        outside: Math.max(0.8, (zt("outer") + Jt(81) * Qt) * rt(0.14, 1, L)),
        inside: Math.max(0.8, (zt("inner") + Jt(93) * Qt) * rt(0.23, 1, L)),
        opacity: rt(E.opacity, b.opacity, X(r)),
        extra: It,
        pressure: { inner: Zt("inner"), outer: Zt("outer") },
        dry: { inner: Yt("inner"), outer: Yt("outer") },
        bleed: rt(E.bleed, b.bleed, r) * L,
        rounding: { inner: (r === 0 ? E : b).press.inner.rounding, outer: (r === 0 ? E : b).press.outer.rounding }
      };
    }, Mt = `${s}-load-${e}`, q = (r) => "#" + Math.round(xt(r, 0, 1) * 255).toString(16).padStart(2, "0").repeat(3), St = rt(E.opacity, b.opacity, X(Z)) * (1 - (0.17 + _() * 0.18)), wt = (r, y) => xt(r.radius * [0, 1.8, 2.9][r.pressCount] / $, 0.09, Math.min(0.32, y - 0.08));
    j.push(Ut(Mt, g, m, [
      [0, q(E.opacity)],
      [wt(E, Z), q(E.opacity)],
      [Z, q(St)],
      [1 - wt(b, 1 - Z), q(b.opacity)],
      [1, q(b.opacity)]
    ]));
    const Rt = gt(Y(m, g)), c = w(g, Rt, -1), G = w(m, Rt, 1);
    U.push(`<polygon fill="url(#${Mt})" points="${[
      w(c, R[e], 112),
      w(G, R[T], 112),
      w(G, R[T], -112),
      w(c, R[e], -112)
    ].map(Et).join(" ")}"/>`);
    const v = lt(0);
    N.push({
      inner: w(Lt(v, "inner"), v.pressure.inner, -1),
      outer: w(Lt(v, "outer"), v.pressure.outer),
      pressTips: {}
    });
    for (const [r, [y, M]] of st.entries()) {
      const u = n.negationSubtlety;
      if (u === 0) continue;
      const S = (M - y) * $, k = z(g, m, y - S * 0.32 * u / $), f = z(g, m, M + S * 0.32 * u / $), D = `${s}-cut-${e}-${r}`, tt = 0.5 - (0.16 - 0.12 * u), L = lt((y + M) / 2).opacity * u;
      j.push(Ut(D, k, f, [
        [0, n.ink, 0.14],
        [0.19, n.ink, 0.85],
        [tt, n.ink, 0.46 + 0.38 * u],
        [0.5, n.ink, 0.12 + 0.3 * u],
        [1 - tt, n.ink, 0.46 + 0.38 * u],
        [0.81, n.ink, 0.85],
        [1, n.ink, 0.14]
      ]));
      const ht = [0, 0.16, 0.38, 0.58, 0.84, 1].map((ft) => ({ ...z(k, f, ft), normal: I })), vt = (ft) => S * [0.18, 0.38, 0.4, 0.33, 0.42, 0.2][ft] * (1 - 0.3 * u);
      C.push(dt(bt([
        ...ht.map((ft, It) => w(ft, I, vt(It))),
        ...ht.map((ft, It) => w(ft, I, -vt(It) * 0.84)).reverse()
      ]), L, ` fill="url(#${D})"`));
    }
    for (const [r, y] of At) {
      const M = st.length ? 2 : a ? 3.1 : 7.8, u = (D) => D.pressCount ? D.radius * 0.34 : M, S = Math.max(2, Math.ceil((y - r) * $ / Math.min(M, u(E), u(b)))), k = Array.from({ length: S + 1 }, (D, tt) => lt(rt(r, y, tt / S)));
      O.push({ index: e, points: k, seed: $t, from: r, to: y, sample: lt }), (!F.length || r !== 0) && F.push([]);
      const f = F[F.length - 1];
      f.push(...k.slice(f.length ? 1 : 0));
    }
  }
  const H = F;
  if (H.length > 1) {
    const e = H.shift();
    H[H.length - 1].push(...e.slice(1));
  }
  const W = !x.some(Boolean), ct = H.map((e) => {
    const i = W ? e.slice(0, -1) : e;
    return {
      points: i,
      outer: nn(i, "outer", W, n.sharpness),
      inner: nn(i, "inner", W, n.sharpness)
    };
  });
  for (const [e, i] of l.entries())
    for (const g of ["inner", "outer"]) {
      const { crest: m } = i.press[g];
      if (m === void 0 || !i.stack[g].reach) continue;
      const $ = m < 0 ? (e + 7) % 8 : e, I = e + m / d[$].length;
      let T = 1 / 0;
      for (const E of ct)
        for (const [b, $t] of E.points.entries()) {
          const _ = Math.abs($t.along - I), Z = Math.min(_, Math.abs(_ - 8));
          if (Z >= T) continue;
          T = Z;
          const V = E[g], A = W ? (b + V.length - 1) % V.length : Math.max(0, b - 1), et = W ? (b + 1) % V.length : Math.min(V.length - 1, b + 1);
          N[e].pressTips[g] = z(V[b], z(V[A], V[et], 0.5), 0.25);
        }
    }
  const p = ct.map(({ outer: e, inner: i }) => (i.reverse(), W ? bt(e) + bt(i) : bt([...e, ...i]))).join("");
  for (const e of O) {
    const { points: i, seed: g, from: m, to: $, sample: I } = e, T = (_, Z) => {
      const V = _.extra[Z] / (2 * Math.max(l[e.index].radius, l[(e.index + 1) % 8].radius)), A = _.t < 0.5 ? e.index : (e.index + 1) % 8, et = l[A].press[Z].feather ? 1.75 : 1;
      return _.bleed * (4 + V * 5 * et + n.water * (9 + V * 5));
    }, E = Math.max(...i.map((_) => _.bleed));
    if (E > 0) {
      const _ = (A) => 0.94 + ut(g ^ 14, A.t * 10) * 0.38, Z = i.map((A) => w(w(Lt(A, "inner"), A.pressure.inner, -1), A.normal, -T(A, "inner") * 0.74)), V = i.map((A) => w(w(Lt(A, "outer"), A.pressure.outer), A.normal, T(A, "outer") * _(A)));
      C.push(dt(
        bt([...Z, ...V.reverse()]),
        I((m + $) / 2).opacity * (0.13 + n.water * 0.15) * E
      ));
    }
    if (n.roughness === 0) continue;
    const b = Pt(g ^ 913), $t = b() > 0.5 ? 1 : -1;
    for (const _ of [-1, 1]) {
      const Z = Math.round((_ === $t ? 10 : 6) * n.roughness * (a ? 1.55 : 0.55));
      let V = -1.7;
      for (let A = 0; A < Z; A++) {
        V += 0.25 + b() ** 1.35 * (a ? 2.25 : 4.8);
        const et = V, K = Math.max(m, 0.08 + b() * 0.48), it = Math.min($, K + 0.12 + b() * 0.51);
        if (it - K < 0.035) continue;
        const at = I(0.28 + b() * 0.5), st = _ === 1 ? at.outside : at.inside, yt = Math.max(4, Math.ceil((it - K) * (a ? 21 : 9))), At = Array.from({ length: yt + 1 }, (c, G) => {
          const v = I(rt(K, it, G / yt));
          return { ...v, normal: v.edgeNormal };
        }), lt = b() * 29, Mt = (0.28 + b() ** 1.55 * 1.7) * (1 - n.water * 0.16), q = (c) => _ * (rt(_ === 1 ? c.outside : c.inside, st, 0.76) - et + ut(g, lt + c.t * 4) * 0.57), St = (c) => Mt * Math.max(0, Math.sin(Math.PI * (c.t - K) / (it - K))) ** 0.58 * c.dry[_ === 1 ? "outer" : "inner"] * (0.65 + ut(g ^ 32, lt + c.t * 32) * 0.31), wt = Ct(At, (c) => q(c) - St(c), (c) => q(c) + St(c));
        et < 1.9 && A % 2 === 0 ? J.push(dt(wt, I((K + it) / 2).opacity * (0.2 + b() * 0.36))) : h.push(dt(wt, (0.45 + b() * 0.52) * (1 - n.water * 0.21), ' fill="black"'));
      }
    }
  }
  const ot = jn(
    d,
    l[0].radius,
    P,
    x[0],
    l[0].pressCount > 0 || l[0].stack.inner.reach > 0 || l[0].stack.outer.reach > 0,
    Vt(t.sectors[0], n),
    n
  ), Q = `${s}-load`;
  return j.push(`<mask id="${Q}" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">${U.join("")}${h.join("")}</mask>`), {
    definitions: j.join(""),
    boundaries: N,
    main: `<path d="${p}" mask="url(#${Q})"/>${J.join("")}`,
    wash: C.join(""),
    seam: ot
  };
}
function jn(t, o, n, s, a, d, R) {
  const l = (e) => {
    const i = e >= 0, g = t[i ? 0 : 7], m = i ? e : 1 + e, $ = X((e + 0.16) / 0.32), I = gt(w(t[7].normal, Y(t[0].normal, t[7].normal), $));
    return { ...z(g.a, g.b, m), normal: I };
  }, x = s ? n[0][0][1] + 0.035 : a ? 0.2 : 0.12, j = xt(d * 1.08, 0, 1), U = 0.46, C = (o * 1.1 + 1) / (t[0].length * U), h = (e) => e < C ? Math.sqrt(Math.max(0, 1 - ((e - C) / C) ** 2)) : 1 - 0.5 * X((e - 0.5) / 0.5), J = Array.from({ length: 61 }, (e, i) => l(x + U * i / 60)), N = o * 1.1 + 1, F = bt([
    ...J.map((e, i) => w(e, e.normal, N * h(i / 60))),
    ...J.map((e, i) => w(e, e.normal, -N * h(i / 60))).reverse()
  ]), P = o * 2 * 0.55, O = s ? n[7][n[7].length - 1][0] - 1 - 0.02 : x + 0.34, H = s ? O - 0.36 : x - 0.26, W = 3, ct = Array.from({ length: 49 }, (e, i) => {
    const g = i / 48, m = l(H + (O - H) * g), $ = s ? X(g) * 0.9 * o : P * X((g - 0.05) / 0.3), I = X(g / 0.14) * (1 - X((g - 0.3) / 0.7)) ** 0.8;
    return { ...m, u: g, centre: $, half: o * 0.7 * I + 0.3, taper: I };
  }), p = (e, i) => w(e, e.normal, e.centre + e.half * i), ot = Array.from({ length: W }, (e, i) => {
    const g = ($) => -1 + 2 * i / W + (i ? 0.05 + 0.06 * (ut(R.seed ^ 733, i * 7 + $.u * 5) + 0.5) : 0), m = ($) => -1 + 2 * (i + 1) / W - (i < W - 1 ? 0.05 + 0.06 * (ut(R.seed ^ 737, i * 7 + $.u * 5) + 0.5) : 0);
    return dt(
      bt([...ct.map(($) => p($, m($))), ...ct.map(($) => p($, g($))).reverse()]),
      xt(j * 0.95, 0, 1)
    );
  }), Q = l(x + U * 0.3);
  return { head: pt(Q.x, Q.y), markup: dt(F, j) + ot.join("") };
}
const En = {
  0: { kind: "void", count: 0 },
  1: { kind: "press", count: 1 },
  2: { kind: "press", count: 2 },
  3: { kind: "fork", count: 3 },
  4: { kind: "spike", count: 1 },
  5: { kind: "ring", count: 1 },
  6: { kind: "wave", count: 1 },
  7: { kind: "ray", count: 7 }
}, _t = pt(mt, mt);
function Dt(t, o, n, s, a, d = 1, R = "") {
  const l = pt(n.y, -n.x), x = Array.from({ length: 13 }, (j, U) => {
    const C = U * Math.PI * 2 / 13, h = o * (0.78 + s() * 0.42);
    return w(w(t, n, Math.cos(C) * h * d), l, Math.sin(C) * h);
  });
  return dt(bt(x), a, R);
}
function Pn(t, o) {
  const n = Pt(t.seed ^ 787), s = 0.98 + n() * 0.2, a = gt(pt(0.5, 1)), d = `${o}-core-stain`;
  return `<radialGradient id="${d}"><stop offset=".53" stop-color="${t.ink}"/>
    <stop offset="1" stop-color="${t.ink}" stop-opacity="0"/></radialGradient>` + Dt(
    _t,
    23 + t.bleeding * (8 + 6 * t.water),
    a,
    n,
    0.47 * t.bleeding,
    s,
    ` fill="url(#${d})"`
  ) + Dt(_t, 18.6, a, n, t.density, s) + Dt(w(_t, a, 27), 2.4, a, n, 0.28);
}
const Bt = [
  [[0, -6, 4.4], [0, 4, 6.3], [0.5, 14, 4.4], [1, 28, 2], [1.5, 43, 0.06]],
  [[1, -6, 4.5], [2, 4, 6.2], [1, 15, 4.3], [-4, 27, 2.1], [-12, 42, 0.06]],
  [[-2, -6, 4.5], [-2, 4, 6.2], [-1, 15, 4.5], [5, 28, 2], [13, 42, 0.06]],
  [[-2, -6, 4.4], [2, 4, 6.3], [8, 15, 4.7], [6, 26, 2.8], [-5, 41, 0.06]],
  [[0, -6, 4.5], [0, 4, 7.4], [-1, 12, 4.4], [-2, 19, 2], [-4, 27, 0.06]],
  [[0, -6, 4.1], [0, 4, 5.1], [3, 17, 3.3], [5, 29, 1.1], [6, 48, 0.06]]
], In = [
  { turn: 1, width: 11, height: 13, offset: 0, open: !1, drop: !1 },
  { turn: -1, width: 11, height: 13, offset: 2, open: !1, drop: !1 },
  { turn: 1, width: 15, height: 15, offset: -6, open: !1, drop: !1 },
  { turn: -1, width: 8, height: 9, offset: 7, open: !1, drop: !1 },
  { turn: 1, width: 12, height: 13, offset: 9, open: !0, drop: !1 },
  { turn: -1, width: 10, height: 18, offset: -4, open: !1, drop: !0 }
], Cn = [
  { fan: 1.24, lengths: [1, 1, 1], tips: [] },
  { fan: 0.7, lengths: [1.12, 1, 1.12], tips: [] },
  { fan: 0.92, lengths: [0.76, 1.21, 0.8], tips: [1] },
  { fan: 0.99, lengths: [1.17, 0.93, 0.98], tips: [0, 2] },
  { fan: 1.09, lengths: [0.91, 0.91, 1.2], tips: [0, 1, 2] },
  { fan: 0.86, lengths: [1.1, 0.91, 1.02], tips: [2] }
], Gn = [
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
], An = [
  { lean: 0, fan: 1, count: 1, drop: 1 },
  { lean: -0.5, fan: 0.82, count: 1.05, drop: 1.05 },
  { lean: 0.5, fan: 0.82, count: 1.05, drop: 1.05 },
  { lean: -0.12, fan: 1.1, count: 1.8, drop: 0.63 },
  { lean: 0.16, fan: 0.88, count: 0.53, drop: 1.48 },
  { lean: 0.1, fan: 1.23, count: 0.84, drop: 1.18 }
];
function Ln(t, o, n, s, a, d, R, l) {
  const { press: x, reach: j } = Gt(n[a]);
  if (j === 0) return { shape: "", wash: "", branches: "", particles: "", stacked: !1 };
  const U = en(s.seed, d, a, j), { index: C, random: h } = U, J = Math.floor(h() * 4294967296), N = Y(t, _t), F = jt(N), P = gt(N), O = pt(-P.y, P.x), H = a === "outer" ? 1 : -1, W = Ot(n.art?.rotation, 0, -40, 40) + U.angle * 11, ct = Bt[C][Bt[C].length - 1], p = Math.atan2(ct[0], ct[1]) * 180 / Math.PI, ot = (j === 4 ? xt(W, -25 - p, 25 - p) : W) * Math.PI / 180, Q = (o.pressTips[a] ? j === 7 ? 1.75 : 1.3 : 1) * 1.82 * U.length * s.terminalSize * Ot(n.art?.extension, 1, 0.6, 1.12), e = (0.68 + s.branchLength / 45) * (1 + s.water * 0.13), i = (1.4 + s.strokeWidth * 0.013) * cn(n) * s.terminalSize * U.weight, g = rn(n, s), m = o.pressTips[a], $ = z(o[a], t, 0.42), I = m ? w(m, Y($, o[a])) : $, T = Y(I, _t), E = m ? T.x * P.x + T.y * P.y : jt(T), b = T.x * O.x + T.y * O.y, $t = { 3: 49 * e + 13, 4: 49, 5: 46, 6: 59 * (1 + s.water * 0.13), 7: 65 }[j], _ = { 3: 52, 4: 49, 5: 46, 6: 58, 7: 52 }[j], Z = m ? Math.min(
    (mt - 7 - Math.sign(P.x) * T.x) / Math.abs(P.x),
    (mt - 7 - Math.sign(P.y) * T.y) / Math.abs(P.y)
  ) : (mt - 7) / Math.max(Math.abs(P.x), Math.abs(P.y)) - F, V = a === "inner" ? (E - (m ? 20 : 36)) / $t : (Z - (m ? 2 : 10)) / _, A = xt(V, 0.12, Q), et = j === 3 || j === 5 ? Math.min(i, A * 1.3) : i, K = (c, G, v = 0) => {
    const r = (G * Math.cos(ot) - c * Math.sin(ot)) * A, y = 1, M = (c * Math.cos(ot) + G * Math.sin(ot)) * A * rt(0.44, 1, y), u = v * et * rt(0.47, 1, y), S = Math.max(3, (E + H * r) * Math.tan(sn / 2) - u * 1.72 - 10 - (m ? Math.sign(M) * b : 0)), k = S * 0.68, f = Math.abs(M) <= k ? M : Math.sign(M) * (k + (S - k) * Math.tanh((Math.abs(M) - k) / (S - k)));
    return { ...w(w(I, O, f), P, r * H), width: u };
  }, it = (c) => mn(c.map(([G, v, r]) => K(G, v, r)), l ? 2.7 : 7.4);
  let at = "";
  const st = (c, G, v, r, y, M = 0) => {
    const u = `${R}-${G}`, S = c[c.length - 1], k = Ut(u, c[0], S, r.map(([L, ht]) => [L, s.ink, ht])), f = (L) => L.width * (1 + s.roughness * ut(J, L.distance * 0.47) * 0.43), D = ` fill="url(#${u})"`, tt = M * g * (1 + s.water * 0.9);
    return tt > 0 && (at += dt(Ct(
      c,
      (L) => -f(L) * (1.66 + s.water * 0.7),
      (L) => f(L) * (1.72 + s.water * 0.45)
    ), tt, D)), k + dt(Ct(c, (L) => -f(L), (L) => f(L) * 0.88), v, D + y);
  }, yt = [[0, 1], [0.35, 0.86], [0.68, 0.38], [0.89, 0.12], [1, 0.02]], At = [[0, 1], [0.45, 0.95], [0.75, 0.78], [0.92, 0.45], [1, 0.12]], lt = (c, G, v, r, y = yt) => st(it(c), G, v, y, r, 0.26), Mt = ` data-form="${En[j].kind}"`;
  let q = "", St = "", wt = "";
  switch (j) {
    case 3: {
      const c = Ot(n.art?.branching, 1, 0, 1.5), G = Cn[C], v = [
        [[-3, -1, 2.7], [-7, 8, 2.65], [-13, 13, 2.3], [-16, 21, 1.35], [-24, 30, 0.14]],
        [[0, 0, 3], [1, 10, 2.7], [-3, 20, 2.2], [2, 30, 1.25], [-2, 40, 0.1]],
        [[3, -1, 2.7], [8, 8, 2.65], [15, 13, 2.3], [19, 22, 1.35], [26, 30, 0.14]]
      ], r = G.fan * (0.78 + c * 0.22), y = v.map((M, u) => M.map(([S, k, f]) => [S * r, k * e * G.lengths[u], f]));
      q = y.map((M, u) => lt(M, `wick-${u}`, 0.96, Mt)).join(""), s.branchDensity > 0 && c > 0 && (wt = G.tips.map((M) => {
        const [u, S] = y[M][3], k = M === 2 ? -1 : 1;
        return lt(
          [
            [u, S, 1.15],
            [u + k * 4, S + 3, 0.95],
            [u + k * 5, S + 7, 0.6],
            [u + k * 9, S + 10, 0.13]
          ],
          `wick-tip-${M}`,
          0.44 + s.branchDensity * c * 0.35,
          ""
        );
      }).join(""));
      break;
    }
    case 4: {
      const c = it(Bt[C]);
      q = st(c, "flick", 1, [[0, 1], [0.5, 0.99], [1, 0.69]], Mt, 0.1);
      const G = Math.round(s.roughness * 6);
      for (let v = 0; v < G; v++) {
        const r = c.slice(Math.floor(c.length * (0.25 + h() * 0.29))), y = r[0].distance, M = r[r.length - 1].distance - y, u = h() < 0.5 ? -1 : 1, S = (f) => u * (f.width * (0.73 + v * 0.14) + 0.45 + v * 0.35), k = (f) => (0.22 + v * 0.15) * Math.sin(Math.PI * (f.distance - y) / M);
        q += dt(Ct(r, (f) => S(f) - k(f), (f) => S(f) + k(f)), 0.56);
      }
      break;
    }
    case 5: {
      const { turn: c, width: G, height: v, offset: r, open: y, drop: M } = In[C], u = [[0, -3, 5.5], [r * 0.35, 4, 5.4], [r, 8, 4.6]], S = y ? 13 : 16;
      for (let D = 1; D <= S; D++) {
        const tt = D / 16 * Math.PI * 2, L = (1 - Math.cos(tt)) / 2, ht = r + Math.sin(tt) * c * G * (M ? 0.42 + L * 0.73 : 1), vt = 8 + L * v * 2;
        u.push([ht, vt, 4.45 - D * 0.178]);
      }
      const k = it(u);
      q = st(k, "loop", 1, [[0, 0.97], [1, 0.98]], Mt, 0.08);
      const f = k.slice(Math.floor(k.length * 0.24), Math.floor(k.length * 0.82));
      q += dt(Ct(f, (D) => D.width * 1.24, (D) => D.width * 1.37), s.roughness * 0.65);
      break;
    }
    case 6: {
      const c = it(Gn[C].map(([S, k, f]) => [S, k * (1 + s.water * 0.13), f])), G = `${R}-smoke-fade`, v = c.length - 1, r = (S) => {
        const k = c[S].distance / c[v].distance, f = Math.round(rt(255, 5, k ** (m ? 1.48 : 1.09)));
        return `rgb(${f},${f},${f})`;
      }, y = Array.from({ length: 8 }, (S, k) => {
        const f = Math.round(k * v / 8), D = Math.round((k + 1) * v / 8), tt = c.slice(Math.max(0, f - 1), Math.min(v + 1, D + 2)), L = `${G}-${k}`;
        return Ut(L, c[f], c[D], [[0, r(f)], [1, r(D)]]) + dt(Ct(tt, (ht) => -ht.width * 3.12, (ht) => ht.width * 3.12), 1, ` fill="url(#${L})"`);
      }).join(""), M = `<mask id="${G}" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">${y}</mask>`, u = st(c, "smoke", 0.96, [[0, 1], [1, 1]], Mt, 0.44);
      q = M + `<g mask="url(#${G})">${u}</g>`, at = at && `<g mask="url(#${G})">${at}</g>`;
      break;
    }
    case 7: {
      const c = An[C], G = [[-25, 11], [-20, 21], [-10, 29], [2, 34], [14, 29], [23, 22], [30, 12]], v = (M, u) => M * c.fan + u * c.lean, r = !!m;
      q = G.map(([M, u], S) => lt(
        [
          [0, 0, kt(h, 1.6, 3.45)],
          [v(M, u) * (x ? 0.19 : 0.3), u * (x ? 0.53 : 0.43), kt(h, 1.1, 2.1)],
          [v(M, u) * 0.59, u * 0.7, kt(h, 0.5, 1.04) * (r ? 1.35 : 1)],
          [v(M, u) * 0.91, u * 0.96, r ? 0.3 : 0.11]
        ],
        `jet-${S}`,
        r ? kt(h, 0.82, 1) : kt(h, 0.6, 0.94),
        Mt,
        r ? At : yt
      )).join("");
      const y = Math.round(s.splash * c.count * (l ? 43 : 15));
      for (let M = 0; M < y; M++) {
        const u = 10 + h() ** 1.05 * 31, S = (h() - 0.5) * 1.85 * u, k = (0.19 + h() ** 2.6 * 2.45) * c.drop, f = K(v(S, u), u, k);
        St += Dt(
          f,
          f.width,
          gt(Y(f, t)),
          h,
          kt(h, 0.3, 0.79),
          kt(h, 1.15, 1.51)
        );
      }
      break;
    }
  }
  const Rt = nt(Vt(n, s));
  if (m) {
    const c = w(I, P, H * 5);
    at += Dt(
      c,
      11 + s.water * 6,
      P,
      Pt(s.seed ^ d * 31 + 5),
      0.3 * Math.max(0.4, g)
    );
  }
  return {
    stacked: !!m,
    wash: at && `<g opacity="${Rt}">${at}</g>`,
    shape: `<g data-side="${a}" data-terminal="${j}" data-variant="${C}" opacity="${Rt}">${q}</g>`,
    branches: wt && `<g opacity="${Rt}">${wt}</g>`,
    particles: St && `<g opacity="${Rt}">${St}</g>`
  };
}
const On = 8, _n = "http://www.w3.org/2000/svg", Dn = (t) => t.replace(/[&<>"']/g, (o) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[o] ?? o);
function Nn(t) {
  return t ? `<metadata id="octaink-data">${Dn(JSON.stringify(t))}</metadata>` : "";
}
function Tn(t, o, n) {
  const s = fn(o), a = `ink-${(n.id ?? "glyph").replace(/[^a-zA-Z0-9_-]/g, "")}`, d = n.texture !== !1, R = d ? ` filter="url(#${a}-wash)"` : "", l = d ? ` filter="url(#${a}-surface)"` : "", { main: x, wash: j, definitions: U, boundaries: C, seam: h } = vn(t, s, o, a, d), J = n.guides ? `<g fill="none" stroke="#568b84" stroke-width=".8" stroke-dasharray="3 6">
    <polygon points="${s.map(Et).join(" ")}"/>
    ${s.map((p, ot) => `<path d="M 256 256 L ${Et(p)}"/><text x="${p.x}" y="${p.y}" text-anchor="middle" stroke="none" fill="#316b64" font-size="11">${ot}</text>`).join("")}</g>` : "", N = (p) => t.sectors.map((ot, Q) => Ln(
    s[Q],
    C[Q],
    ot,
    o,
    p,
    Q,
    `${a}-${p}-${Q}`,
    d
  )), F = N("inner"), P = N("outer"), O = [...F, ...P], H = O.filter((p) => p.stacked), W = O.filter((p) => !p.stacked), ct = H.length ? `<g data-layer="stacked-terminals">${H.map((p) => p.shape + p.branches + p.particles).join("")}</g>` : "";
  return `<defs>${U}${d ? pn(a, o) : ""}</defs>
  <g transform="rotate(${nt(o.rotation)} ${mt} ${mt})" fill="${o.ink}" opacity="${nt(o.opacity)}">
    <g data-layer="bleeding"${R}>${j}${O.map((p) => p.wash).join("")}</g>
    <g${l}>${ct}
      <g data-layer="main-stroke">${x}</g>
      <g data-layer="seam" data-seam-at="${Et(h.head)}">${h.markup}</g>
      <g data-layer="inner-terminals">${F.filter((p) => !p.stacked).map((p) => p.shape).join("")}</g>
      <g data-layer="outer-terminals">${P.filter((p) => !p.stacked).map((p) => p.shape).join("")}</g>
      <g data-layer="micro-branches">${W.map((p) => p.branches).join("")}</g>
      <g data-layer="particles">${W.map((p) => p.particles).join("")}</g>
      ${t.core === "dot" ? `<g data-layer="core">${Pn(o, a)}</g>
    ` : ""}</g>${J ? `
    ` + J : ""}
  </g>`;
}
function Un(t, o = {}, n = {}) {
  const s = kn(o), a = Math.round(s.size);
  return `<svg xmlns="${_n}" version="1.1" viewBox="0 0 512 512" width="${a}" height="${a}" data-renderer="${On}">
  ${Nn(n.document)}
  ${n.transparent ? "" : `<path fill="${s.background}" d="M0 0H512V512H0Z"/>`}
  ${n.transparent || n.texture === !1 ? "" : `<defs>${gn(s)}</defs><path d="M0 0H512V512H0Z" filter="url(#octaink-paper)"/>`}
  ${Tn(t, s, n)}
</svg>`;
}
function zn({ dimension: t, side: o, terminal: n }) {
  const s = un(() => ({ inner: Gt(0), outer: Gt(0), modifier: hn() }));
  return s.sectors[t][o] = Gt(n), s;
}
async function Wn(t, o) {
  const n = new Image(), s = Un(t, { size: o, ink: "#24211e", splash: 0.34, branchDensity: 0.37 }, { transparent: !0 });
  n.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s), await n.decode();
  const a = document.createElement("canvas");
  return a.width = a.height = o, a.getContext("2d").drawImage(n, 0, 0), a.toDataURL("image/webp", 0.9);
}
export {
  zn as basicGlyph,
  Wn as glyphImage
};
