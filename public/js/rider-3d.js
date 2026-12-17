/* The student's own 3D rider (the user's ask, 2026-12-16): a boy on a
   motorbike made of separate parts, so every item can be swapped — the
   helmet, shirt, trousers, shoes, bag and the bike itself, each in a few
   shapes and colours. No model files: the parts are drawn here from
   simple shapes (rounded boxes, tubes, rings), and model-spin.js shows
   them — PleyiModel.mount takes the built model in place of a .glb url.

   PleyiRider.PARTS    — the items: [{ id, label, styles, colors, accents? }]
   PleyiRider.COLORS   — colour id → hex
   PleyiRider.DEFAULT  — the outfit everyone starts with
   PleyiRider.clean(raw)   → a full, valid outfit (lib/rider.js checks the same ids)
   PleyiRider.build(outfit) → a model for PleyiModel.mount / setModel
   PleyiRider.still(outfit) → Promise<{ src, ratio }>: his still picture
     for the progress map's road (stillNow: the same, at once, or null)
   PleyiRider.ZOOM, PleyiRider.YAW — how big and at what turn to show him */

window.PleyiRider = (() => {
  const TAU = Math.PI * 2;

  /* ── The items ── */

  const COLORS = {
    black: "#25272c",
    white: "#efefeb",
    grey: "#8b929b",
    red: "#d9342b",
    orange: "#f08a24",
    yellow: "#f4c21b",
    green: "#2e9e4f",
    teal: "#13a39e",
    blue: "#2f6bd6",
    navy: "#26365c",
    purple: "#7550c0",
    brown: "#7a5233",
    beige: "#e2d4b8",
    khaki: "#a3956a",
    denim: "#4a6a99",
    // The other characters' (CHARS): hair, a visor, paint.
    blond: "#d9b25c",
    ginger: "#b8582a",
    gold: "#d6a531",
    silver: "#c5cbd3",
    lime: "#8cc63f",
    sky: "#5fb3e6",
  };

  const PARTS = [
    { id: "helmet", label: "קסדה", styles: [["stripe", "פסים"], ["plain", "חלקה"], ["spikes", "קוצים"]], colors: ["black", "white", "red", "blue", "yellow", "green", "orange", "purple"] },
    { id: "shirt", label: "חולצה", styles: [["tee", "קצרה"], ["hoodie", "קפוצ׳ון"], ["jacket", "מעיל"]], colors: ["beige", "white", "black", "red", "blue", "green", "yellow", "teal", "grey"] },
    { id: "pants", label: "מכנסיים", styles: [["cargo", "דגמ״ח"], ["jeans", "ג׳ינס"]], colors: ["black", "grey", "khaki", "denim", "navy", "brown", "green"] },
    { id: "shoes", label: "נעליים", styles: [["sneakers", "ספורט"], ["boots", "מגפיים"]], colors: ["white", "black", "red", "blue", "grey", "yellow"] },
    { id: "bag", label: "תיק", styles: [["backpack", "תיק גב"], ["none", "בלי תיק"]], colors: ["black", "grey", "red", "blue", "green", "orange", "khaki"] },
    { id: "bike", label: "אופנוע", styles: [["sport", "ספורט"], ["dirt", "שטח"], ["scooter", "קטנוע"]], colors: ["black", "white", "red", "blue", "green", "yellow", "orange", "teal"], accents: ["red", "orange", "yellow", "green", "teal", "blue", "white", "black"] },
  ];

  const DEFAULT = {
    helmet: { style: "stripe", color: "black" },
    shirt: { style: "tee", color: "beige" },
    pants: { style: "cargo", color: "black" },
    shoes: { style: "sneakers", color: "white" },
    bag: { style: "backpack", color: "black" },
    bike: { style: "sport", color: "black", accent: "red" },
  };

  // A full, valid outfit: the rider's items on top, `char` — the character
  // he picked (none = the rider) — and every other character's items under
  // `looks`, kept for when he goes back to him.
  function clean(raw) {
    const out = {};
    for (const part of PARTS) {
      const got = raw && typeof raw === "object" && raw[part.id] && typeof raw[part.id] === "object" ? raw[part.id] : {};
      const def = DEFAULT[part.id];
      const item = {
        style: part.styles.some(([id]) => id === got.style) ? got.style : def.style,
        color: part.colors.includes(got.color) ? got.color : def.color,
      };
      if (part.accents) item.accent = part.accents.includes(got.accent) ? got.accent : def.accent;
      out[part.id] = item;
    }
    const id = charOf(raw);
    if (id !== "rider") out.char = id;
    out.looks = {};
    for (const ch of CHARS) if (ch.draw) out.looks[ch.id] = cleanItems(ch, raw?.looks?.[ch.id]);
    return out;
  }

  /* ── Small 3D maths: points are [x, y, z]; x is the bike's front, y up.
     Matrices are 4×4, column after column, as model-spin.js keeps them. ── */

  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const norm = (a) => mul(a, 1 / (len(a) || 1));
  const mix = (a, b, t) => add(mul(a, 1 - t), mul(b, t));

  function mm(a, b) {
    const o = new Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++) {
        let s = 0;
        for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
        o[c * 4 + r] = s;
      }
    return o;
  }
  const M = (...ms) => ms.reduce(mm);
  const T = (p, y, z) => (Array.isArray(p) ? [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, p[0], p[1], p[2], 1] : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, p, y, z, 1]);
  const S = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
  const Rx = (a) => [1, 0, 0, 0, 0, Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1];
  const Ry = (a) => [Math.cos(a), 0, -Math.sin(a), 0, 0, 1, 0, 0, Math.sin(a), 0, Math.cos(a), 0, 0, 0, 0, 1];
  // Turns +x towards +y: Rz(-a) lifts a part's back end.
  const Rz = (a) => [Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const basis = (x, y, z, o) => [x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, o[0], o[1], o[2], 1];
  const apply = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];

  // A frame whose y axis runs from a to b (a tube, a cone's tip).
  function alongY(a, b) {
    const y = norm(sub(b, a));
    const ref = Math.abs(y[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const x = norm(cross(y, ref));
    return basis(x, y, cross(x, y), a);
  }

  // A two-part limb from a to c: where its joint goes, bent towards `pole`.
  // A limb too short to reach grows a little.
  function bend(a, c, l1, l2, pole) {
    const d0 = sub(c, a);
    let d = len(d0);
    const dir = mul(d0, 1 / (d || 1));
    const k = d > (l1 + l2) * 0.97 ? d / ((l1 + l2) * 0.97) : 1;
    l1 *= k;
    l2 *= k;
    d = Math.max(d, Math.abs(l1 - l2) + 1e-3);
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    const p = norm(sub(pole, mul(dir, dot(pole, dir))));
    return add(add(a, mul(dir, x)), mul(p, h));
  }

  /* ── Shapes: rings of points (one point = a pole), joined into a skin ── */

  function lathe(profile, seg = 22, a0 = 0, a1 = TAU, closed = false) {
    const full = a1 - a0 >= TAU - 1e-6;
    const n = full ? seg : seg + 1;
    const rings = profile.map(([r, y]) => {
      if (r < 1e-6) return [[0, y, 0]];
      const ring = [];
      for (let i = 0; i < n; i++) {
        const a = a0 + ((a1 - a0) * i) / seg;
        ring.push([r * Math.cos(a), y, r * Math.sin(a)]);
      }
      return ring;
    });
    return { rings, wrap: full, closed };
  }

  // Half a circle from the bottom pole to the top one.
  function arc(r, steps, y0 = 0) {
    const out = [];
    for (let k = 0; k <= steps; k++) {
      const t = -Math.PI / 2 + (Math.PI * k) / steps;
      out.push([r * Math.cos(t), y0 + r * Math.sin(t)]);
    }
    return out;
  }

  const sphere = (r = 1, seg = 22, steps = 12) => lathe(arc(r, steps), seg);

  // A rounded box: e 1 is an egg, smaller is squarer.
  function rbox(rx, ry, rz, e = 0.45, seg = 24, steps = 14) {
    const sp = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
    const rings = [];
    for (let k = 0; k <= steps; k++) {
      const v = -Math.PI / 2 + (Math.PI * k) / steps;
      if (k === 0 || k === steps) {
        rings.push([[0, ry * Math.sign(v), 0]]);
        continue;
      }
      const ring = [];
      for (let i = 0; i < seg; i++) {
        const u = (TAU * i) / seg;
        const cv = sp(Math.cos(v), e);
        ring.push([rx * cv * sp(Math.cos(u), e), ry * sp(Math.sin(v), e), rz * cv * sp(Math.sin(u), e)]);
      }
      rings.push(ring);
    }
    return { rings, wrap: true, closed: false };
  }

  // A rounded tube along y from 0 to h, radius r0 at the bottom, r1 on top.
  function capsule(h, r0, r1 = r0, seg = 14) {
    const prof = [];
    for (let k = 0; k <= 4; k++) {
      const t = -Math.PI / 2 + (Math.PI / 2) * (k / 4);
      prof.push([r0 * Math.cos(t), r0 * Math.sin(t)]);
    }
    for (let k = 0; k <= 4; k++) {
      const t = (Math.PI / 2) * (k / 4);
      prof.push([r1 * Math.cos(t), h + r1 * Math.sin(t)]);
    }
    return lathe(prof, seg);
  }

  // A flat-ended can along y, centred.
  const can = (r, h, seg = 22) => lathe([[0, -h / 2], [r, -h / 2], [r, -h / 2], [r, h / 2], [r, h / 2], [0, h / 2]], seg);
  const cone = (r, h, seg = 12) => lathe([[0, 0], [r, 0], [r, 0], [0, h]], seg);

  // A ring round the y axis; a0..a1 cuts an arc of it.
  function ring(R, r, seg = 30, seg2 = 10, a0 = 0, a1 = TAU) {
    const prof = [];
    for (let k = 0; k < seg2; k++) {
      const t = (TAU * k) / seg2;
      prof.push([R + r * Math.cos(t), r * Math.sin(t)]);
    }
    return lathe(prof, seg, a0, a1, true);
  }

  /* ── Collecting the parts: one draw for every colour and shine ── */

  const GLOSS = {
    cloth: [0.04, 10],
    skin: [0.08, 16],
    paint: [0.55, 60],
    visor: [0.95, 120],
    rubber: [0.05, 12],
    metal: [0.75, 45],
    seat: [0.12, 24],
    light: [0.9, 90],
  };
  const mat = (hex, gloss = GLOSS.cloth) => ({ hex, gloss });

  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.max(0, Math.min(255, Math.round(k < 1 ? c * k : c + (255 - c) * (k - 1)))));
    return "#" + ch.map((c) => c.toString(16).padStart(2, "0")).join("");
  }

  function linear(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.pow(c / 255, 2.2)).concat(1);
  }

  function Parts() {
    const groups = new Map();

    function add(m, shape, matrix) {
      const key = m.hex + "|" + m.gloss.join(",");
      if (!groups.has(key)) groups.set(key, { m, pos: [], idx: [], nrm: [] });
      const g = groups.get(key);
      const base = g.pos.length / 3;
      const pos = [];
      const idx = [];
      const starts = [];
      for (const r of shape.rings) {
        starts.push(pos.length / 3);
        for (const p of r) pos.push(...apply(matrix, p));
      }
      const join = (ia, ib) => {
        const A = shape.rings[ia], B = shape.rings[ib];
        const sa = starts[ia], sb = starts[ib];
        if (A.length === 1 && B.length === 1) return;
        const n = Math.max(A.length, B.length);
        const steps = shape.wrap ? n : n - 1;
        const at = (s, R, j) => s + (R.length === 1 ? 0 : j % R.length);
        for (let j = 0; j < steps; j++) {
          const a0 = at(sa, A, j), a1 = at(sa, A, j + 1), b0 = at(sb, B, j), b1 = at(sb, B, j + 1);
          if (b0 !== b1) idx.push(a0, b0, b1);
          if (a0 !== a1) idx.push(a0, b1, a1);
        }
      };
      for (let k = 0; k + 1 < shape.rings.length; k++) join(k, k + 1);
      if (shape.closed) join(shape.rings.length - 1, 0);
      // Smooth light over each shape, apart from the others.
      const nrm = new Array(pos.length).fill(0);
      for (let t = 0; t < idx.length; t += 3) {
        const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
        const u = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]];
        const v = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]];
        const f = cross(u, v);
        for (const q of [a, b, c]) {
          nrm[q] += f[0];
          nrm[q + 1] += f[1];
          nrm[q + 2] += f[2];
        }
      }
      for (let i = 0; i < nrm.length; i += 3) {
        const l = Math.hypot(nrm[i], nrm[i + 1], nrm[i + 2]) || 1;
        g.nrm.push(nrm[i] / l, nrm[i + 1] / l, nrm[i + 2] / l);
      }
      for (const p of pos) g.pos.push(p);
      for (const i of idx) g.idx.push(base + i);
    }

    function model() {
      const prims = [...groups.values()].map((g) => ({
        pos: new Float32Array(g.pos),
        nrm: new Float32Array(g.nrm),
        idx: new Uint32Array(g.idx),
        uv: null,
        col: null,
        imageIndex: null,
        factor: linear(g.m.hex),
        gloss: g.m.gloss,
      }));
      return { prims, images: new Map(), ...window.PleyiModel.bounds(prims) };
    }

    return {
      add,
      model,
      tube: (m, a, b, r0, r1 = r0, seg) => add(m, capsule(len(sub(b, a)), r0, r1, seg), alongY(a, b)),
    };
  }

  /* ── The bike: wheels, then the bike's own shape. Each returns where the
     rider sits, holds and puts his feet. ── */

  const C = (id) => COLORS[id] || COLORS.black;
  const DARK = "#2c2f35";
  const TYRE = "#1d1e21";
  const METAL = "#b7bdc5";

  // A wheel standing at c, its axle along z.
  function wheel(P, c, R, tr, rimHex, opts = {}) {
    const at = (m) => M(T(c), Rx(Math.PI / 2), m || S(1));
    P.add(mat(TYRE, GLOSS.rubber), ring(R, tr, 32, 12), at(S(1, opts.wide || 1, 1)));
    if (opts.knobs)
      for (let k = 0; k < 22; k++) {
        const a = (TAU * k) / 22;
        P.add(mat(TYRE, GLOSS.rubber), rbox(0.022, 0.03, 0.02, 0.5, 8, 4), at(M(Ry(-a), T(R + tr * 0.92, 0, 0))));
      }
    const rimR = R - tr * 0.85;
    P.add(mat(rimHex, GLOSS.paint), ring(rimR, 0.02, 30, 8), at());
    P.add(mat(DARK, GLOSS.paint), can(0.055, 0.15, 16), at());
    for (let k = 0; k < (opts.spokes || 5); k++) {
      const a = (TAU * k) / (opts.spokes || 5) + 0.3;
      const tip = [rimR * Math.cos(a), 0, rimR * Math.sin(a)];
      const m = at();
      P.tube(mat(DARK, GLOSS.paint), apply(m, [0.05 * Math.cos(a), 0, 0.05 * Math.sin(a)]), apply(m, tip), 0.016, 0.012, 8);
    }
    if (opts.disc !== false) P.add(mat(METAL, GLOSS.metal), can(R * 0.48, 0.012, 24), at(T(0, 0.055, 0)));
  }

  // A curved guard over a wheel: from `from`° to `to`° (0 = the front, 90 = the top).
  function guard(P, m, c, R, w, from, to, thick = 0.012) {
    const prof = [[R, -w], [R + thick, -w], [R + thick, w], [R, w]];
    const a0 = (-to * Math.PI) / 180, a1 = (-from * Math.PI) / 180;
    P.add(m, lathe(prof, 18, a0, a1, true), M(T(c), Rx(Math.PI / 2)));
  }

  function mirrors(P, x, y, z, m) {
    for (const s of [-1, 1]) {
      P.tube(mat(DARK, GLOSS.paint), [x, y, z * 0.72 * s], [x + 0.03, y + 0.15, z * s], 0.009, 0.009, 6);
      P.add(m, rbox(0.022, 0.04, 0.065, 0.5, 14, 8), M(T(x + 0.035, y + 0.17, (z + 0.02) * s)));
    }
  }

  function handlebar(P, x, y, half, grip = 0.09) {
    P.tube(mat(DARK, GLOSS.paint), [x, y, -half], [x, y, half], 0.016, 0.016, 8);
    for (const s of [-1, 1]) P.tube(mat(TYRE, GLOSS.rubber), [x, y, (half - grip) * s], [x, y, half * s], 0.027, 0.027, 10);
  }

  function sportBike(P, o) {
    const paint = mat(C(o.bike.color), GLOSS.paint);
    const acc = mat(C(o.bike.accent), GLOSS.paint);
    const dark = mat(DARK, GLOSS.seat);
    const metal = mat(METAL, GLOSS.metal);
    const R = 0.27, tr = 0.075, wy = 0.345, fx = 0.72, rx = -0.7;
    wheel(P, [fx, wy, 0], R, tr, C(o.bike.accent));
    wheel(P, [rx, wy, 0], R, tr, C(o.bike.accent), { wide: 1.25 });
    // Fork, frame, swing arm and the spring at the back.
    for (const s of [-1, 1]) {
      P.tube(metal, [fx, wy, 0.085 * s], [0.62, 0.68, 0.085 * s], 0.024);
      P.tube(dark, [0.62, 0.68, 0.085 * s], [0.53, 1.0, 0.085 * s], 0.034);
      P.tube(dark, [rx, wy, 0.1 * s], [-0.1, 0.5, 0.11 * s], 0.03, 0.036);
      P.tube(metal, [-0.08, 0.47, 0.12 * s], [-0.08, 0.47, 0.2 * s], 0.015);
    }
    P.add(dark, rbox(0.05, 0.03, 0.12), T(0.53, 1.0, 0));
    P.tube(acc, [-0.3, 0.52, 0], [-0.14, 0.8, 0], 0.032);
    // The engine.
    P.add(mat("#3b3f46", [0.3, 30]), rbox(0.21, 0.16, 0.13, 0.35), T(0.06, 0.48, 0));
    P.add(mat("#3b3f46", [0.3, 30]), rbox(0.1, 0.1, 0.11, 0.4), M(T(0.17, 0.64, 0), Rz(-0.35)));
    for (let k = 0; k < 3; k++) P.add(metal, rbox(0.11, 0.008, 0.12, 0.4, 16, 6), M(T(0.17, 0.6 + k * 0.035, 0), Rz(-0.35)));
    P.add(metal, can(0.085, 0.03), M(T(0.02, 0.45, 0.13), Rx(Math.PI / 2)));
    // Tank, belly and seat; the tail rises to the back.
    P.add(paint, rbox(0.25, 0.13, 0.17, 0.5), M(T(0.22, 0.92, 0), Rz(0.1)));
    for (const s of [-1, 1]) P.add(acc, rbox(0.19, 0.02, 0.012, 0.5, 14, 6), M(T(0.21, 0.93, 0.168 * s), Rz(0.1)));
    P.add(paint, rbox(0.2, 0.13, 0.15, 0.45), M(T(0.32, 0.68, 0), Rz(0.4)));
    for (const s of [-1, 1]) P.add(acc, rbox(0.13, 0.018, 0.01, 0.5, 14, 6), M(T(0.32, 0.68, 0.152 * s), Rz(0.65)));
    P.add(mat(TYRE, GLOSS.seat), rbox(0.23, 0.05, 0.15, 0.4), M(T(-0.2, 0.88, 0), Rz(-0.05)));
    P.add(paint, rbox(0.23, 0.075, 0.12, 0.45), M(T(-0.52, 0.93, 0), Rz(-0.22)));
    for (const s of [-1, 1]) P.add(acc, rbox(0.16, 0.015, 0.01, 0.5, 14, 6), M(T(-0.52, 0.95, 0.123 * s), Rz(-0.22)));
    P.add(mat("#e0262a", GLOSS.light), rbox(0.02, 0.025, 0.06, 0.5, 12, 6), M(T(-0.745, 0.985, 0), Rz(-0.22)));
    P.add(dark, rbox(0.07, 0.006, 0.06, 0.5, 12, 6), M(T(-0.76, 0.84, 0), Rz(0.95)));
    // The nose: cowl, light, little screen, blinkers.
    P.add(paint, rbox(0.13, 0.12, 0.14, 0.5), M(T(0.6, 1.02, 0), Rz(-0.45)));
    P.add(mat("#fff6d8", GLOSS.light), sphere(1, 18, 10), M(T(0.715, 0.975, 0), Rz(-0.45), S(0.035, 0.055, 0.085)));
    P.add(mat("#3a4352", GLOSS.visor), rbox(0.085, 0.012, 0.1, 0.6), M(T(0.565, 1.14, 0), Rz(-0.65)));
    for (const s of [-1, 1]) P.add(mat("#f39a1e", GLOSS.light), sphere(1, 10, 6), M(T(0.63, 0.97, 0.15 * s), S(0.03, 0.018, 0.018)));
    handlebar(P, 0.48, 1.05, 0.31);
    mirrors(P, 0.53, 1.07, 0.24, paint);
    // Guards over the wheels, and the pipe.
    guard(P, paint, [fx, wy, 0], R + tr + 0.012, 0.06, 40, 125, 0.02);
    guard(P, dark, [rx, wy, 0], R + tr + 0.012, 0.07, 75, 135, 0.02);
    // A panel under the seat, between the tank and the tail.
    P.add(paint, rbox(0.2, 0.08, 0.13, 0.5), M(T(-0.28, 0.76, 0), Rz(-0.15)));
    P.tube(metal, [0.06, 0.32, 0.1], [-0.3, 0.42, 0.17], 0.03);
    P.tube(mat("#4b5058", GLOSS.metal), [-0.3, 0.43, 0.17], [-0.6, 0.56, 0.17], 0.065, 0.058);
    P.add(metal, can(0.045, 0.03, 16), M(T(-0.64, 0.575, 0.17), Rz(Math.PI / 2 - 0.4)));
    return { seat: [-0.2, 0.93, 0], grips: [[0.48, 1.05, -0.27], [0.48, 1.05, 0.27]], pegs: [[-0.08, 0.47, -0.19], [-0.08, 0.47, 0.19]], lean: 0.38, knee: [0.75, 0.55, 0.3] };
  }

  function dirtBike(P, o) {
    const paint = mat(C(o.bike.color), GLOSS.paint);
    const acc = mat(C(o.bike.accent), GLOSS.paint);
    const dark = mat(DARK, GLOSS.seat);
    const metal = mat(METAL, GLOSS.metal);
    const gold = mat("#d9a536", GLOSS.metal);
    const R = 0.32, tr = 0.055, wy = 0.385, fx = 0.76, rx = -0.68;
    wheel(P, [fx, wy, 0], R, tr, METAL, { knobs: true, spokes: 9 });
    wheel(P, [rx, wy, 0], R, tr, METAL, { knobs: true, spokes: 9, wide: 1.3 });
    for (const s of [-1, 1]) {
      P.tube(gold, [fx, wy, 0.09 * s], [0.62, 0.86, 0.09 * s], 0.026);
      P.tube(dark, [0.62, 0.86, 0.09 * s], [0.55, 1.1, 0.09 * s], 0.036);
      P.tube(metal, [rx, wy, 0.1 * s], [-0.1, 0.56, 0.1 * s], 0.026, 0.03);
      P.tube(metal, [-0.04, 0.54, 0.12 * s], [-0.04, 0.54, 0.2 * s], 0.015);
    }
    P.add(dark, rbox(0.05, 0.03, 0.12), T(0.55, 1.1, 0));
    P.tube(acc, [-0.3, 0.58, 0], [-0.12, 0.92, 0], 0.03);
    P.tube(metal, [0.5, 1.02, 0], [-0.1, 0.58, 0], 0.03);
    // A slim engine low in the frame.
    P.add(mat("#3b3f46", [0.3, 30]), rbox(0.16, 0.14, 0.11, 0.35), T(0.07, 0.58, 0));
    for (let k = 0; k < 4; k++) P.add(metal, rbox(0.1, 0.007, 0.11, 0.4, 16, 6), M(T(0.13, 0.66 + k * 0.03, 0), Rz(-0.3)));
    // Narrow tank, long flat seat, side plates, the high tail.
    P.add(paint, rbox(0.2, 0.1, 0.13, 0.5), M(T(0.28, 1.0, 0), Rz(0.25)));
    for (const s of [-1, 1]) P.add(acc, rbox(0.14, 0.05, 0.012, 0.5, 14, 6), M(T(0.3, 0.93, 0.13 * s), Rz(0.25)));
    P.add(mat(TYRE, GLOSS.seat), rbox(0.36, 0.045, 0.12, 0.4), M(T(-0.12, 1.02, 0), Rz(-0.04)));
    for (const s of [-1, 1]) P.add(paint, rbox(0.17, 0.1, 0.02, 0.5, 16, 8), M(T(-0.3, 0.86, 0.11 * s), Rz(-0.1)));
    P.add(paint, rbox(0.25, 0.02, 0.11, 0.6), M(T(-0.62, 1.05, 0), Rz(-0.25)));
    // A beak over the front wheel and a number plate.
    P.add(paint, rbox(0.25, 0.018, 0.1, 0.6), M(T(0.82, 0.86, 0), Rz(-0.25)));
    P.add(mat("#f3f2ec", GLOSS.paint), rbox(0.02, 0.11, 0.12, 0.55), M(T(0.62, 1.12, 0), Rz(-0.3)));
    P.add(acc, rbox(0.024, 0.04, 0.04, 0.6, 12, 6), M(T(0.63, 1.12, 0), Rz(-0.3)));
    handlebar(P, 0.52, 1.18, 0.36);
    // The pipe goes up under the seat.
    P.tube(metal, [0.1, 0.48, 0.1], [-0.2, 0.62, 0.15], 0.028);
    P.tube(mat("#4b5058", GLOSS.metal), [-0.2, 0.64, 0.15], [-0.55, 0.86, 0.15], 0.055, 0.048);
    return { seat: [-0.12, 1.07, 0], grips: [[0.52, 1.18, -0.31], [0.52, 1.18, 0.31]], pegs: [[-0.04, 0.54, -0.19], [-0.04, 0.54, 0.19]], lean: 0.3, knee: [0.75, 0.55, 0.3] };
  }

  function scooter(P, o) {
    const paint = mat(C(o.bike.color), GLOSS.paint);
    const acc = mat(C(o.bike.accent), GLOSS.paint);
    const dark = mat(DARK, GLOSS.seat);
    const metal = mat(METAL, GLOSS.metal);
    const R = 0.17, tr = 0.075, wy = 0.25, fx = 0.62, rx = -0.56;
    wheel(P, [fx, wy, 0], R, tr, METAL, { spokes: 6, disc: false });
    wheel(P, [rx, wy, 0], R, tr, METAL, { spokes: 6, disc: false, wide: 1.2 });
    // The round body at the back over the engine, with the seat on it.
    P.add(paint, rbox(0.37, 0.19, 0.19, 0.6), M(T(-0.36, 0.52, 0), Rz(-0.08)));
    for (const s of [-1, 1]) P.add(acc, rbox(0.25, 0.02, 0.012, 0.5, 14, 6), M(T(-0.38, 0.55, 0.188 * s), Rz(-0.08)));
    P.add(mat("#e0262a", GLOSS.light), rbox(0.02, 0.03, 0.08, 0.5, 12, 6), M(T(-0.73, 0.6, 0)));
    P.add(mat(TYRE, GLOSS.seat), rbox(0.3, 0.06, 0.16, 0.45), M(T(-0.33, 0.75, 0), Rz(-0.05)));
    P.add(dark, rbox(0.2, 0.1, 0.07, 0.5), T(-0.45, 0.3, 0.1));
    // The floor for the feet and the shield in front of the legs.
    P.add(dark, rbox(0.26, 0.035, 0.17, 0.4), T(0.12, 0.33, 0));
    P.add(paint, rbox(0.1, 0.07, 0.17, 0.5), T(0.36, 0.33, 0));
    P.add(paint, rbox(0.075, 0.33, 0.2, 0.5), M(T(0.47, 0.68, 0), Rz(0.25)));
    P.add(acc, rbox(0.02, 0.2, 0.05, 0.6, 12, 6), M(T(0.55, 0.68, 0), Rz(0.25)));
    guard(P, paint, [fx, wy, 0], R + tr + 0.02, 0.08, 20, 150, 0.02);
    for (const s of [-1, 1]) P.tube(metal, [fx, wy, 0.07 * s], [0.55, 0.5, 0.07 * s], 0.022);
    P.tube(dark, [0.53, 0.55, 0], [0.47, 1.06, 0], 0.035);
    // The handlebar cover with the light, and round mirrors.
    P.add(paint, rbox(0.09, 0.05, 0.2, 0.5), T(0.47, 1.08, 0));
    P.add(mat("#fff6d8", GLOSS.light), sphere(1, 18, 10), M(T(0.555, 1.08, 0), S(0.02, 0.05, 0.07)));
    handlebar(P, 0.45, 1.1, 0.29, 0.08);
    for (const s of [-1, 1]) {
      P.tube(mat(DARK, GLOSS.paint), [0.47, 1.12, 0.17 * s], [0.47, 1.27, 0.22 * s], 0.009, 0.009, 6);
      P.add(paint, sphere(1, 14, 8), M(T(0.475, 1.29, 0.23 * s), S(0.015, 0.045, 0.05)));
    }
    return { seat: [-0.3, 0.81, 0], grips: [[0.45, 1.1, -0.25], [0.45, 1.1, 0.25]], pegs: [[0.14, 0.36, -0.12], [0.14, 0.36, 0.12]], lean: 0.25, knee: [0.9, 0.35, 0.2], feetFlat: true };
  }

  const BIKES = { sport: sportBike, dirt: dirtBike, scooter };

  /* ── The rider ── */

  const SKIN = "#c98d66";
  const GLOVE = "#2b2d31";

  function rider(P, o, A) {
    const shirtHex = C(o.shirt.color);
    const shirt = mat(shirtHex);
    const pants = mat(C(o.pants.color));
    const skin = mat(SKIN, GLOSS.skin);
    const helmetHex = C(o.helmet.color);
    // The stripes and spikes take the bike's second colour, unless it is
    // the helmet's own.
    const trimId = o.bike.accent !== o.helmet.color ? o.bike.accent : o.helmet.color === "white" ? "black" : "white";
    const trim = mat(C(trimId), GLOSS.paint);

    const hip = add(A.seat, [0.02, 0.09, 0]);
    const barMid = mix(A.grips[0], A.grips[1], 0.5);
    const up = norm(mix([0, 1, 0], norm(sub(barMid, hip)), A.lean));
    const side = [0, 0, 1];
    const fwd = norm(cross(up, side));
    const at = (u, f = 0, s = 0) => add(add(add(hip, mul(up, u)), mul(fwd, f)), mul(side, s));
    const body = (c) => basis(fwd, up, side, c);

    // Body: hips on the seat, the chest leaning to the bars.
    P.add(pants, rbox(0.15, 0.1, 0.16, 0.6), body(at(0)));
    const bulk = o.shirt.style === "tee" ? 1 : 1.06;
    P.add(shirt, rbox(0.12 * bulk, 0.25, 0.17 * bulk, 0.55), body(at(0.23)));
    P.tube(skin, at(0.42), at(0.56), 0.055);

    if (o.shirt.style === "tee") {
      P.add(mat(shade(shirtHex, 0.85)), ring(0.065, 0.014, 18, 6), M(body(at(0.47, 0.01)), S(1, 1, 1)));
      P.add(trim, can(0.04, 0.008, 16), M(body(at(0.3, 0.123)), Rz(-Math.PI / 2)));
    } else if (o.shirt.style === "hoodie") {
      P.add(shirt, rbox(0.08, 0.08, 0.15, 0.6), body(at(0.47, -0.1)));
      P.add(mat(shade(shirtHex, 0.88)), rbox(0.03, 0.07, 0.12, 0.5), body(at(0.1, 0.12)));
      for (const s of [-1, 1]) P.tube(mat("#f2f2ee"), at(0.44, 0.115, 0.04 * s), at(0.32, 0.13, 0.045 * s), 0.008);
    } else {
      P.add(mat(shade(shirtHex, 0.82)), ring(0.075, 0.03, 18, 8), body(at(0.47, 0.005)));
      P.tube(mat(METAL, GLOSS.metal), at(0.04, 0.128), at(0.42, 0.11), 0.008);
      for (const s of [-1, 1]) P.add(mat("#f2f2ee"), rbox(0.006, 0.2, 0.012, 0.6, 8, 8), body(at(0.24, 0.125, 0.06 * s)));
    }

    // Arms to the grips, elbows out and down.
    for (const [i, s] of [[0, -1], [1, 1]]) {
      const sh = at(0.39, -0.01, 0.19 * s);
      const hand = A.grips[i];
      const el = bend(sh, hand, 0.3, 0.29, [-0.35, -0.6, 0.75 * s]);
      const wrist = add(hand, mul(norm(sub(el, hand)), 0.06));
      P.add(shirt, sphere(0.085, 14, 8), T(sh));
      if (o.shirt.style === "tee") {
        P.tube(shirt, sh, mix(sh, el, 0.55), 0.08, 0.072);
        P.tube(skin, sh, el, 0.054, 0.05);
        P.tube(skin, el, wrist, 0.05, 0.044);
      } else {
        P.tube(shirt, sh, el, 0.074, 0.066);
        P.tube(shirt, el, wrist, 0.066, 0.06);
        P.tube(mat(shade(shirtHex, 0.82)), mix(el, wrist, 0.85), wrist, 0.062);
      }
      P.add(mat(GLOVE, GLOSS.seat), rbox(0.065, 0.055, 0.055, 0.7, 14, 8), M(T(hand), basis(norm(sub(hand, wrist)), [0, 1, 0], side, [0, 0, 0])));
    }

    // Legs to the pegs, knees forward and out.
    const shoeHex = C(o.shoes.color);
    const soleHex = o.shoes.color === "white" ? "#d9d9d4" : o.shoes.style === "boots" ? "#26272a" : "#f2f2ee";
    const pantsHex = C(o.pants.color);
    const baggy = o.pants.style === "cargo" ? 1.1 : 1;
    for (const [i, s] of [[0, -1], [1, 1]]) {
      const hj = at(-0.02, 0.0, 0.1 * s);
      const foot = add(A.pegs[i], [0.03, 0.075, 0]);
      const knee = bend(hj, foot, 0.4, 0.4, [A.knee[0], A.knee[1], A.knee[2] * s]);
      const ankle = add(foot, [0, 0.03, 0]);
      P.tube(pants, hj, knee, 0.095 * baggy, 0.083 * baggy);
      P.tube(pants, knee, ankle, 0.079 * baggy, 0.07 * baggy);
      const thigh = norm(sub(knee, hj));
      const out = norm(cross(thigh, fwd[0] > 0 ? [0, 1, 0] : [0, -1, 0]));
      const sideOut = dot(out, side) * s > 0 ? out : mul(out, -1);
      if (o.pants.style === "cargo") {
        const pc = add(mix(hj, knee, 0.58), mul(sideOut, 0.088));
        P.add(mat(shade(pantsHex, 0.86)), rbox(0.065, 0.075, 0.03, 0.5, 12, 8), basis(thigh, cross(sideOut, thigh), sideOut, pc));
        P.tube(mat(shade(pantsHex, 0.9)), mix(knee, ankle, 0.82), ankle, 0.078);
      } else {
        P.tube(mat(shade(pantsHex, 1.25)), mix(knee, ankle, 0.86), ankle, 0.074);
      }
      // The shoe points forward, flat on the peg.
      const sc = add(foot, [0.05, -0.035, 0]);
      if (o.shoes.style === "boots") P.tube(mat(shoeHex, GLOSS.seat), add(foot, [0, -0.02, 0]), mix(ankle, knee, 0.3), 0.078, 0.082);
      P.add(mat(shoeHex, o.shoes.style === "boots" ? GLOSS.seat : GLOSS.cloth), rbox(0.125, 0.058, 0.066, 0.6), T(sc));
      P.add(mat(soleHex, GLOSS.rubber), rbox(0.13, 0.02, 0.07, 0.5, 18, 6), T(add(sc, [0, -0.05, 0])));
      if (o.shoes.style === "sneakers") P.add(mat(o.shoes.color === "white" ? "#25272c" : "#f2f2ee"), rbox(0.05, 0.012, 0.003, 0.6, 10, 4), T(add(sc, [-0.01, 0.005, 0.066 * s])));
    }

    // The backpack, with straps over the shoulders.
    if (o.bag.style === "backpack") {
      const bagHex = C(o.bag.color);
      P.add(mat(bagHex, GLOSS.seat), rbox(0.085, 0.2, 0.155, 0.4), body(at(0.27, -0.205)));
      P.add(mat(shade(bagHex, 0.82), GLOSS.seat), rbox(0.04, 0.09, 0.11, 0.45), body(at(0.18, -0.29)));
      P.add(mat(shade(bagHex, 0.7), GLOSS.seat), ring(0.035, 0.009, 14, 6), M(body(at(0.475, -0.2)), Rx(Math.PI / 2)));
      for (const s of [-1, 1]) {
        const strap = mat(shade(bagHex, 0.75), GLOSS.seat);
        P.tube(strap, at(0.43, -0.13, 0.1 * s), at(0.47, -0.02, 0.105 * s), 0.02);
        P.tube(strap, at(0.47, -0.02, 0.105 * s), at(0.4, 0.12, 0.105 * s), 0.02);
        P.tube(strap, at(0.4, 0.12, 0.105 * s), at(0.13, 0.13, 0.11 * s), 0.02);
      }
    }

    // The helmet: round, a dark visor in front, and the chosen trim.
    const hc = at(0.65, 0.05);
    const hm = M(T(hc), S(1.06, 1, 0.98));
    const hr = 0.178;
    P.add(mat(helmetHex, GLOSS.paint), sphere(hr, 26, 16), hm);
    const lat = (d) => (d * Math.PI) / 180;
    // The visor: smoked glass over the face, its corners rounded.
    const visor = [];
    for (let k = 0; k <= 6; k++) {
      const row = [];
      for (let i = 0; i <= 20; i++) {
        const t = -1 + (2 * i) / 20;
        const a = lat(66 * t);
        const edge = Math.pow(Math.abs(t), 4);
        const l = lat(-24 + 13 * edge + ((46 - 27 * edge) * k) / 6);
        const r = hr * 1.02;
        row.push([r * Math.cos(l) * Math.cos(a), r * Math.sin(l), r * Math.cos(l) * Math.sin(a)]);
      }
      visor.push(row);
    }
    P.add(mat("#22324a", GLOSS.visor), { rings: visor, wrap: false, closed: false }, hm);
    P.add(mat(DARK, GLOSS.seat), rbox(0.03, 0.03, 0.065, 0.6, 12, 6), M(hm, T(hr * 0.93, -hr * 0.62, 0)));
    if (o.helmet.style === "stripe") {
      for (const z of [-0.045, 0.045]) {
        const R = Math.sqrt(hr * hr - z * z) * 1.01;
        P.add(trim, ring(R, 0.016, 28, 8, lat(-215), lat(-32)), M(hm, T(0, 0, z), Rx(Math.PI / 2)));
      }
    } else if (o.helmet.style === "spikes") {
      for (let k = 0; k < 5; k++) {
        const ph = lat(55 + k * 24);
        const n = [Math.cos(ph), Math.sin(ph), 0];
        const base = apply(hm, mul(n, hr * 0.96));
        const tip = add(base, mul(n, 1));
        const h = k === 0 || k === 4 ? 0.06 : 0.085;
        P.add(trim, cone(0.034, h, 12), alongY(base, tip));
      }
    }
  }

  /* ── More boys (the user's ask, 2026-12-17: "more characters like this
     one, each in a completely different pose, with completely different
     clothes — like a boy with sunglasses, a skateboard and a spray can —
     and let him pick"). The same toy look, drawn from one body (kid) that
     is posed by where its hips, chest, head, hands and feet go; each boy
     has his own six items (CHARS). ── */

  // A frame: f forward, u up (made square to f), r = f × u (his right).
  function frame(f, uHint = [0, 1, 0]) {
    const F = norm(f);
    const U = norm(sub(uHint, mul(F, dot(F, uHint))));
    return { f: F, u: U, r: cross(F, U) };
  }
  const fm = (F, o) => basis(F.f, F.u, F.r, o);
  // o, moved a along f, b along u and c along r.
  const inF = (F, o, a = 0, b = 0, c = 0) => add(add(add(o, mul(F.f, a)), mul(F.u, b)), mul(F.r, c));
  // Rz(-90°): a shape's own y axis (a can's, a ring's) along the frame's f.
  const FACING = Rz(-Math.PI / 2);

  function curve(P, m, pts, r) {
    for (let i = 0; i + 1 < pts.length; i++) P.tube(m, pts[i], pts[i + 1], r, r, 8);
  }

  // A dome: the top half of an egg r wide and r·h high, open underneath.
  function dome(r, h = 1, seg = 26) {
    const prof = [];
    for (let k = 0; k <= 8; k++) {
      const t = (Math.PI / 2) * (k / 8);
      prof.push([k === 8 ? 0 : r * Math.cos(t), r * h * Math.sin(t)]);
    }
    return lathe(prof, seg);
  }

  /* The head: half its depth, height and width. */
  const HEAD = [0.18, 0.19, 0.172];

  // A point on the face's skin, uo up and ro to his right of its middle,
  // `out` in front of it.
  function onFace(H, c, uo, ro, out = 0) {
    const k = 1 - (uo / HEAD[1]) ** 2 - (ro / HEAD[2]) ** 2;
    return inF(H, c, HEAD[0] * Math.sqrt(Math.max(0, k)) + out, uo, ro);
  }

  function hair(P, H, c, h) {
    const m = mat(h.hex, [0.16, 22]);
    const hc = inF(H, c, -0.024, 0.024);
    P.add(m, sphere(1, 26, 16), M(fm(H, hc), S(0.19, 0.19, 0.184)));
    if (h.style === "curly") {
      // Curls all over the top, the back and the sides, none on the face.
      for (let i = 0; i < 5; i++) {
        const lat = (12 + i * 17) * (Math.PI / 180);
        const n = Math.max(1, Math.round(15 * Math.cos(lat)));
        for (let j = 0; j < n; j++) {
          const lon = (TAU * (j + (i % 2) * 0.5)) / n;
          const d = [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)];
          if (d[0] > 0.45 && lat < 0.75) continue;
          const p = inF(H, hc, d[0] * 0.19, d[1] * 0.19, d[2] * 0.184);
          P.add(m, sphere(0.045, 12, 7), T(p));
        }
      }
      for (let k = -2; k <= 2; k++) P.add(m, sphere(0.042, 12, 7), T(onFace(H, c, 0.128 - 0.006 * k * k, 0.045 * k, -0.012)));
    } else {
      // A short fringe over the forehead.
      for (let k = -2; k <= 2; k++) {
        const p = onFace(H, c, 0.122 - 0.008 * k * k, 0.04 * k, -0.014);
        P.add(m, sphere(1, 12, 7), M(fm(H, p), Rx(0.25 * k), S(0.03, 0.036, 0.034)));
      }
    }
  }

  function shades(P, H, c, g) {
    const rim = mat(g.hex, GLOSS.paint);
    const glass = mat("#1b2530", GLOSS.visor);
    for (const s of [-1, 1]) {
      const at = onFace(H, c, 0.016, 0.062 * s, 0.006);
      const a = 0.4 * s;
      const L = frame(add(mul(H.f, Math.cos(a)), mul(H.r, Math.sin(a))), H.u);
      if (g.style === "round") {
        P.add(rim, ring(0.041, 0.0085, 26, 8), M(fm(L, at), FACING));
        P.add(glass, can(0.039, 0.008, 24), M(fm(L, inF(L, at, 0.002)), FACING));
      } else {
        P.add(rim, rbox(0.012, 0.035, 0.054, 0.4, 22, 8), fm(L, at));
        P.add(glass, rbox(0.007, 0.028, 0.046, 0.4, 22, 8), fm(L, inF(L, at, 0.008)));
      }
      // The arm, back to the ear.
      P.tube(rim, onFace(H, c, 0.028, 0.108 * s, 0.004), inF(H, c, -0.06, 0.02, (HEAD[2] + 0.006) * s), 0.0075, 0.0075, 6);
    }
    curve(P, rim, [onFace(H, c, 0.028, -0.022, 0.012), onFace(H, c, 0.034, 0, 0.014), onFace(H, c, 0.028, 0.022, 0.012)], 0.0085);
  }

  function cap(P, H, c, k) {
    const m = mat(k.hex);
    const dark = mat(shade(k.hex, 0.8));
    if (k.style === "beanie") {
      const bc = inF(H, c, -0.016, 0.055);
      P.add(m, dome(0.198, 1.05), M(fm(H, bc), S(1, 1, 0.97)));
      P.add(dark, lathe([[0.194, -0.04], [0.206, -0.034], [0.209, 0], [0.206, 0.034], [0.194, 0.04]], 28, 0, TAU, true), M(fm(H, bc), S(1, 1, 0.97)));
      for (let a = 0; a < 16; a++) {
        const t = (TAU * a) / 16;
        P.add(dark, rbox(0.006, 0.035, 0.006, 0.6, 8, 4), M(fm(H, bc), S(1, 1, 0.97), T(0.207 * Math.cos(t), 0, 0.207 * Math.sin(t))));
      }
      return;
    }
    // Back to front, tipped back a little, the peak behind.
    const t = 0.22;
    const K = frame(add(mul(H.f, Math.cos(t)), mul(H.u, Math.sin(t))), add(mul(H.u, Math.cos(t)), mul(H.f, -Math.sin(t))));
    const bc = inF(H, c, -0.012, 0.062);
    P.add(m, dome(0.2, 0.82), M(fm(K, bc), S(1, 1, 0.96)));
    P.add(dark, ring(0.199, 0.009, 30, 6), M(fm(K, bc), S(1, 1, 0.96)));
    P.add(dark, sphere(0.018, 10, 6), T(inF(K, bc, 0, 0.2 * 0.82)));
    P.add(m, rbox(0.1, 0.011, 0.092, 0.5, 22, 6), M(fm(K, inF(K, bc, -0.255, -0.004)), Rz(0.06)));
    // The strap's opening over the forehead.
    P.add(dark, rbox(0.012, 0.022, 0.04, 0.5, 12, 6), fm(K, inF(K, bc, 0.192, 0.018)));
  }

  function band(P, H, c, hex) {
    P.add(mat(hex), ring(1, 0.14, 36, 8), M(fm(H, inF(H, c, -0.02, 0.1)), S(0.168, 0.2, 0.162)));
  }

  // His head: the skin, ears, face, hair and what he wears on it.
  // look: { hair: { style, hex } | null, shades: { style, hex } | null,
  //   cap: { style, hex } | null, band: hex | null, mouth: smile|smirk|open }
  function head(P, H, c, look) {
    const skin = mat(SKIN, GLOSS.skin);
    P.add(skin, sphere(1, 28, 18), M(fm(H, c), S(...HEAD)));
    for (const s of [-1, 1]) P.add(skin, sphere(1, 14, 8), M(fm(H, inF(H, c, -0.012, -0.01, (HEAD[2] - 0.004) * s)), S(0.026, 0.044, 0.028)));
    P.add(mat(shade(SKIN, 0.95), GLOSS.skin), sphere(1, 14, 8), M(fm(H, onFace(H, c, -0.03, 0, -0.006)), S(0.022, 0.022, 0.026)));
    if (look.mouth === "open") {
      P.add(mat("#5a1f1a", GLOSS.skin), sphere(1, 16, 8), M(fm(H, onFace(H, c, -0.084, 0, -0.012)), S(0.016, 0.024, 0.034)));
      P.add(mat("#f4f1ea", GLOSS.skin), rbox(0.008, 0.007, 0.026, 0.6, 12, 4), fm(H, onFace(H, c, -0.068, 0, -0.004)));
    } else {
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const t = -1 + k / 4;
        const lift = look.mouth === "smirk" ? 0.012 * t : 0;
        pts.push(onFace(H, c, -0.08 + 0.016 * t * t + lift, 0.042 * t, -0.002));
      }
      curve(P, mat("#6e2c22", GLOSS.skin), pts, 0.0085);
    }
    if (!look.shades)
      for (const s of [-1, 1]) {
        const e = onFace(H, c, 0.014, 0.062 * s, -0.012);
        P.add(mat("#1c1d22", [0.7, 90]), sphere(1, 16, 10), M(fm(H, e), S(0.019, 0.033, 0.023)));
        P.add(mat("#ffffff", GLOSS.light), sphere(0.0075, 10, 6), T(inF(H, e, 0.017, 0.013, -0.007)));
      }
    const browHex = look.hair ? shade(look.hair.hex, 0.85) : "#3a2a1e";
    const lift = look.shades ? 0.016 : 0;
    for (const s of [-1, 1])
      curve(P, mat(browHex), [onFace(H, c, 0.066 + lift, 0.028 * s, 0.001), onFace(H, c, 0.074 + lift, 0.06 * s, 0.001), onFace(H, c, 0.07 + lift, 0.09 * s, 0.001)], 0.011);
    if (look.hair) hair(P, H, c, look.hair);
    if (look.shades) shades(P, H, c, look.shades);
    if (look.band) band(P, H, c, look.band);
    if (look.cap) cap(P, H, c, look.cap);
  }

  // A number printed on a shirt: o its middle, n the way it faces, `up`
  // its top, `dir` the way it reads, h the digits' height.
  const SEGS = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
  function number(P, m, str, o, n, up, dir, h) {
    const w = h * 0.55, t = h * 0.16, gap = h * 0.28;
    const at = { a: [h / 2, 0, 1], b: [h / 4, w / 2, 0], c: [-h / 4, w / 2, 0], d: [-h / 2, 0, 1], e: [-h / 4, -w / 2, 0], f: [h / 4, -w / 2, 0], g: [0, 0, 1] };
    [...str].forEach((ch, i) => {
      const z0 = -(str.length * w + (str.length - 1) * gap) / 2 + w / 2 + i * (w + gap);
      for (const l of SEGS[ch] || "") {
        const [y, z, flat] = at[l];
        const shape = flat ? rbox(0.005, t / 2, w / 2 + t * 0.3, 0.5, 12, 6) : rbox(0.005, h / 4 + t * 0.3, t / 2, 0.5, 12, 6);
        P.add(m, shape, basis(n, up, dir, add(add(o, mul(up, y)), mul(dir, z0 + z))));
      }
    });
  }

  /* The body, put where k says: { hip, pf, cf, hf } — the hips, the chest
     and the head's frames; reach: [right, left] — each wrist from its
     shoulder; elbows: the way each elbow points; feet: [right, left] — the
     ankles; knees: the way each knee points; toes: where each foot points,
     tops: the way the top of each foot faces (default up).
     What he wears, w: { shirt: { kind: tee|long|tank|suit, hex, trim, bulk,
     sleeve, hood }, pants: { kind: long|shorts|suit, hex, trim, baggy },
     socks: { hex, high }, shoes: { kind: sneaker|high|cleat|boot, hex,
     sole }, gloves: hex, cuffs: hex, head: a look for head() or null }.
     → { grips (the middle of each hand), dirs (each hand's way), hc, H, at } */
  function kid(P, k, w) {
    const skin = mat(SKIN, GLOSS.skin);
    const { pf, cf } = k;
    const H = k.hf;
    const suit = w.shirt.kind === "suit";
    const puff = suit ? 1.16 : 1;
    const waist = inF(pf, k.hip, 0, 0.08);
    const at = (u, f = 0, r = 0) => inF(cf, waist, f, u, r);
    const shirtHex = w.shirt.hex;
    const shirt = mat(shirtHex, suit ? GLOSS.seat : GLOSS.cloth);
    const pants = mat(w.pants.hex, suit ? GLOSS.seat : GLOSS.cloth);
    const trim = w.shirt.trim ? mat(w.shirt.trim) : mat(shade(shirtHex, 0.85));
    const bulk = (w.shirt.bulk || 1) * puff;

    // Hips and chest; the shirt hangs over the waist.
    P.add(pants, rbox(0.12 * puff, 0.11, 0.158 * puff, 0.6), fm(pf, k.hip));
    P.add(shirt, rbox(0.112 * bulk, 0.22, 0.162 * bulk, 0.55), fm(cf, at(0.15)));
    if (suit) {
      if (w.shirt.trim) P.add(trim, rbox(0.118 * bulk, 0.03, 0.168 * bulk, 0.6), fm(cf, at(-0.01)));
    } else {
      P.add(mat(shade(shirtHex, 0.94)), rbox(0.121 * bulk, 0.045, 0.169 * bulk, 0.6), fm(cf, at(-0.035)));
    }
    const neckTop = at(0.43);
    if (!suit) P.tube(skin, at(0.3), neckTop, 0.05);
    if (w.shirt.kind === "tank") {
      P.add(trim, ring(0.062, 0.013, 20, 6), M(fm(cf, at(0.355, 0.012)), S(1.1, 1, 1.25)));
    } else if (!suit) {
      P.add(trim, ring(0.06, 0.014, 20, 6), fm(cf, at(0.36, 0.006)));
    }
    if (w.shirt.hood) {
      P.add(shirt, rbox(0.07, 0.075, 0.14, 0.6), fm(cf, at(0.36, -0.1)));
      for (const s of [-1, 1]) P.tube(mat("#f2f2ee"), at(0.35, 0.105 * bulk, 0.04 * s), at(0.22, 0.118 * bulk, 0.045 * s), 0.008);
      P.add(mat(shade(shirtHex, 0.88)), rbox(0.03, 0.065, 0.11, 0.5), fm(cf, at(0.07, 0.108 * bulk)));
    }

    // Arms: a sleeve, a short sleeve or bare, and the hands.
    const grips = [];
    const dirs = [];
    for (const [i, s] of [[0, 1], [1, -1]]) {
      const sh = at(0.3, -0.005, 0.178 * s * puff);
      const wrist = add(sh, k.reach[i]);
      const el = bend(sh, wrist, 0.26, 0.24, k.elbows[i]);
      const d = norm(sub(wrist, el));
      if (w.shirt.kind === "tank") {
        P.add(skin, sphere(0.058, 14, 8), T(sh));
        P.add(trim, ring(0.064, 0.012, 18, 6), M(alongY(sh, el), T(0, 0.012, 0)));
      } else {
        P.add(shirt, sphere(0.076 * bulk, 14, 8), T(sh));
      }
      if (w.shirt.kind === "tee" || w.shirt.kind === "tank") {
        if (w.shirt.kind === "tee") {
          const end = mix(sh, el, 0.5 * (w.shirt.sleeve || 1));
          P.tube(shirt, sh, end, 0.074 * bulk, 0.068 * bulk);
          if (w.shirt.trim) P.add(trim, ring(0.068 * bulk, 0.01, 18, 6), alongY(end, el));
        }
        P.tube(skin, sh, el, 0.048, 0.044);
        P.tube(skin, el, wrist, 0.044, 0.038);
      } else {
        P.tube(shirt, sh, el, 0.066 * puff, 0.06 * puff);
        P.tube(shirt, el, wrist, 0.06 * puff, 0.054 * puff);
        if (suit && w.shirt.trim) P.add(trim, ring(0.064 * puff, 0.014, 18, 6), alongY(el, wrist));
        if (!w.gloves) P.add(mat(shade(shirtHex, 0.85)), ring(0.054 * puff, 0.012, 18, 6), alongY(mix(el, wrist, 0.9), wrist));
      }
      if (w.cuffs) P.tube(mat(w.cuffs), mix(el, wrist, 0.7), mix(el, wrist, 0.97), 0.05, 0.05, 14);
      const HF = frame(d, k.palms?.[i] || cf.u);
      const g = w.gloves ? 1.22 : 1;
      const hm = w.gloves ? mat(w.gloves, GLOSS.seat) : skin;
      const hcen = add(wrist, mul(d, 0.042 * g));
      P.add(hm, rbox(0.05 * g, 0.044 * g, 0.042 * g, 0.7, 14, 8), fm(HF, hcen));
      P.add(hm, sphere(1, 10, 6), M(fm(HF, inF(HF, hcen, -0.004, 0.036 * g)), S(0.03 * g, 0.018 * g, 0.02 * g)));
      if (w.gloves) P.tube(hm, mix(el, wrist, 0.82), add(wrist, mul(d, 0.01)), 0.064 * puff, 0.066 * puff, 14);
      grips.push(hcen);
      dirs.push(d);
    }

    // Legs: trousers or shorts, socks, shoes.
    for (const [i, s] of [[0, 1], [1, -1]]) {
      const hj = inF(pf, k.hip, 0, -0.03, 0.085 * s * puff);
      const ankle = k.feet[i];
      const knee = bend(hj, ankle, 0.38, 0.37, k.knees[i]);
      const bag = (w.pants.baggy || 1) * puff;
      if (w.pants.kind === "shorts") {
        const end = mix(hj, knee, 0.9);
        P.tube(pants, hj, end, 0.098 * bag, 0.094 * bag);
        P.add(mat(shade(w.pants.hex, 0.88)), ring(0.094 * bag, 0.01, 18, 6), alongY(end, knee));
        if (w.pants.trim) {
          const thigh = norm(sub(knee, hj));
          const out = norm(sub(mul(pf.r, s), mul(thigh, dot(pf.r, thigh) * s)));
          P.tube(mat(w.pants.trim), add(hj, mul(out, 0.094 * bag)), add(end, mul(out, 0.09 * bag)), 0.016, 0.016, 8);
        }
        P.tube(skin, hj, knee, 0.062, 0.056);
        P.tube(skin, knee, ankle, 0.056, 0.042);
      } else {
        P.tube(pants, hj, knee, 0.09 * bag, 0.08 * bag);
        P.tube(pants, knee, ankle, 0.078 * bag, 0.074 * bag);
        if (suit && w.pants.trim) P.add(mat(w.pants.trim), sphere(1, 14, 8), M(alongY(knee, ankle), S(0.088 * bag, 0.05, 0.088 * bag)));
        if (!suit) P.add(mat(shade(w.pants.hex, 0.85)), ring(0.074 * bag, 0.012, 18, 6), alongY(mix(knee, ankle, 0.94), ankle));
      }
      if (w.socks) {
        const top = w.socks.high ? mix(knee, ankle, 0.14) : mix(ankle, knee, 0.24);
        P.tube(mat(w.socks.hex), top, ankle, 0.06, 0.05, 14);
        P.add(mat(shade(w.socks.hex, 0.85)), ring(0.058, 0.01, 16, 6), alongY(top, ankle));
      }
      const SF = frame(k.toes[i], k.tops?.[i] || [0, 1, 0]);
      const kind = w.shoes.kind;
      const big = kind === "boot" ? 1.2 : 1;
      const shoe = mat(w.shoes.hex, kind === "boot" ? GLOSS.seat : GLOSS.cloth);
      const white = w.shoes.hex === COLORS.white;
      const sole = w.shoes.sole || (white ? "#d9d9d4" : "#f2f2ee");
      const sc = inF(SF, ankle, 0.045 * big, -0.038 * big);
      P.add(shoe, rbox(0.118 * big, 0.05 * big, 0.06 * big, 0.6), fm(SF, sc));
      P.add(mat(sole, GLOSS.rubber), rbox(0.124 * big, 0.017 * big, 0.064 * big, 0.5, 18, 6), fm(SF, inF(SF, sc, 0, -0.045 * big)));
      if (kind === "high" || kind === "boot") P.tube(shoe, inF(SF, ankle, 0, -0.03), inF(SF, ankle, -0.008, 0.075 * big), 0.064 * big, 0.062 * big, 16);
      if (kind === "boot" && w.pants.trim) P.add(mat(w.pants.trim), ring(0.068 * big, 0.012, 18, 6), alongY(inF(SF, ankle, -0.008, 0.06 * big), knee));
      if (kind === "cleat")
        for (const [a, b] of [[0.075, 0.035], [0.075, -0.035], [0.01, 0.035], [0.01, -0.035], [-0.075, 0.03], [-0.075, -0.03]])
          P.add(mat("#ecece6", GLOSS.rubber), can(0.011, 0.03, 10), fm(SF, inF(SF, sc, a, -0.07, b)));
      if (kind !== "boot")
        for (const t of [-1, 1]) P.add(mat(white ? "#25272c" : "#f2f2ee"), rbox(0.05, 0.011, 0.003, 0.6, 10, 4), fm(SF, inF(SF, sc, -0.008, 0.004, 0.06 * t)));
    }

    const hc = inF(H, neckTop, 0.012, 0.145);
    if (w.head) head(P, H, hc, w.head);
    return { grips, dirs, hc, H, at, bulk };
  }

  /* ── The skater: on his board, the spray can up in one hand. ── */
  function skater(P, L) {
    const dy = 0.13;
    const deck = mat(C(L.board.color), GLOSS.paint);
    const grip = mat("#2a2b2f", GLOSS.rubber);
    const metal = mat(METAL, GLOSS.metal);
    P.add(deck, rbox(0.36, 0.014, 0.115, 0.3, 28, 6), T(0, dy, 0));
    P.add(grip, rbox(0.355, 0.006, 0.108, 0.3, 28, 4), T(0, dy + 0.011, 0));
    for (const s of [-1, 1]) {
      P.add(deck, rbox(0.1, 0.014, 0.112, 0.4, 20, 6), M(T(0.435 * s, dy + 0.026, 0), Rz(0.34 * s)));
      P.add(grip, rbox(0.094, 0.006, 0.105, 0.4, 20, 4), M(T(0.435 * s, dy + 0.037, 0), Rz(0.34 * s)));
      // The trucks and wheels.
      const x = 0.27 * s;
      P.add(metal, rbox(0.045, 0.012, 0.04, 0.5, 12, 6), T(x, dy - 0.024, 0));
      P.add(metal, rbox(0.024, 0.024, 0.085, 0.5, 12, 6), T(x, dy - 0.055, 0));
      P.tube(metal, [x, 0.045, -0.13], [x, 0.045, 0.13], 0.009, 0.009, 8);
      for (const z of [-0.105, 0.105]) P.add(mat(C(L.board.accent), GLOSS.seat), can(0.043, 0.042, 20), M(T(x, 0.045, z), Rx(Math.PI / 2)));
    }
    const top = dy + 0.017;
    const k = {
      hip: [-0.01, 0.76, -0.05],
      pf: frame([0.25, 0, 1]),
      cf: frame([0.45, -0.1, 1], [0.12, 1, 0.08]),
      hf: frame([0.75, 0.03, 0.75], [0.04, 1, 0]),
      reach: [[-0.2, 0.42, 0.04], [0.42, -0.14, 0.16]],
      elbows: [[-1, -0.35, -0.3], [0.2, -1, -0.5]],
      feet: [[-0.23, top + 0.1, -0.03], [0.2, top + 0.1, -0.04]],
      knees: [[-0.35, 0.1, 1], [0.35, 0.1, 1]],
      toes: [[-0.05, 0, 1], [0.3, 0, 1]],
    };
    const tee = L.shirt.style !== "hoodie";
    const shorts = L.pants.style === "shorts";
    const sprayHex = C(L.spray.color);
    const out = kid(P, k, {
      shirt: tee ? { kind: "tee", hex: C(L.shirt.color), bulk: 1.08, sleeve: 1.3 } : { kind: "long", hex: C(L.shirt.color), bulk: 1.08, hood: true },
      pants: shorts ? { kind: "shorts", hex: C(L.pants.color), baggy: 1.08 } : { kind: "long", hex: C(L.pants.color), baggy: 1.16 },
      socks: shorts ? { hex: COLORS.white } : null,
      shoes: { kind: "sneaker", hex: "#2a2b30", sole: "#efefeb" },
      head: {
        hair: { style: "short", hex: "#4a3222" },
        shades: { style: L.glasses.style, hex: C(L.glasses.color) },
        cap: L.cap.style === "none" ? null : { style: L.cap.style, hex: C(L.cap.color) },
        mouth: "smirk",
      },
    });
    // A round print on the shirt, in his paint's colour.
    if (tee) P.add(mat(sprayHex), can(0.048, 0.008, 24), M(fm(k.cf, out.at(0.2, 0.112 * out.bulk)), FACING));
    // The spray can in his raised hand, and its puff of paint.
    const up = norm([-0.2, 1, 0.1]);
    const cc = add(out.grips[0], mul(up, 0.03));
    const canM = mat(sprayHex, GLOSS.paint);
    P.add(canM, can(0.04, 0.16, 22), alongY(cc, add(cc, up)));
    P.add(mat("#f2f2ee", GLOSS.paint), can(0.041, 0.02, 22), alongY(add(cc, mul(up, -0.045)), add(cc, up)));
    const topAt = add(cc, mul(up, 0.08));
    P.add(mat(METAL, GLOSS.metal), lathe([[0.04, 0], [0.036, 0.016], [0.022, 0.028], [0, 0.03]], 20), alongY(topAt, add(topAt, up)));
    const nz = add(topAt, mul(up, 0.04));
    P.add(mat("#f2f2ee", GLOSS.paint), can(0.016, 0.02, 12), alongY(nz, add(nz, up)));
    // The paint: fine drops at the nozzle opening into a cloud, away from him.
    const sd = norm([-1, 0.12, 0.45]);
    const side = norm(cross(sd, [0, 1, 0]));
    const mist = mat(shade(sprayHex, 1.15), GLOSS.cloth);
    for (let i = 1; i <= 4; i++) {
      const p = add(nz, mul(sd, 0.03 * i));
      for (const t of [-1, 1]) P.add(mist, sphere(0.008 + 0.003 * i, 10, 6), T(add(add(p, mul(side, 0.008 * i * t)), [0, 0.006 * i * -t, 0])));
    }
    const cloud = add(nz, mul(sd, 0.25));
    [[0, 0, 0, 0.078], [0.055, 0.05, 0.025, 0.06], [0.065, -0.042, -0.025, 0.064], [-0.045, 0.045, -0.04, 0.052], [0.115, 0.005, 0.012, 0.055], [-0.03, -0.05, 0.04, 0.05], [0.02, 0.07, -0.01, 0.045]].forEach(([a, b, c, r]) =>
      P.add(mist, sphere(r, 16, 10), T(add(add(add(cloud, mul(sd, a)), [0, b, 0]), mul(side, c))))
    );
  }

  /* ── The basketball player: up in the air, the ball over his head. ── */
  function hoops(P, L) {
    const accent = C(L.shirt.accent);
    const bandHex = L.band.style === "none" ? null : C(L.band.color);
    const k = {
      hip: [0, 1.0, 0],
      pf: frame([0, 0, 1]),
      cf: frame([0, 0.12, 1], [-0.14, 1, -0.04]),
      hf: frame([0.08, 0.42, 1]),
      reach: [[-0.06, 0.5, 0.08], [0.24, -0.3, 0.16]],
      elbows: [[-1, 0, -0.3], [1, -0.3, -0.6]],
      feet: [[-0.1, 0.25, -0.12], [0.11, 0.58, 0.32]],
      knees: [[0, 0, 1], [0, 0.6, 1]],
      toes: [[0, -0.75, 0.66], [0.05, -0.35, 1]],
      tops: [[0, 0.66, 0.75], null],
    };
    const out = kid(P, k, {
      shirt: { kind: "tank", hex: C(L.shirt.color), trim: accent },
      pants: { kind: "shorts", hex: C(L.pants.color), trim: accent, baggy: 1.14 },
      socks: { hex: COLORS.white },
      shoes: { kind: "high", hex: C(L.shoes.color) },
      cuffs: bandHex,
      head: { hair: { style: L.hair.style, hex: C(L.hair.color) }, band: bandHex, mouth: "open" },
    });
    number(P, mat(accent), "23", out.at(0.19, 0.115), k.cf.f, k.cf.u, mul(k.cf.r, -1), 0.13);
    number(P, mat(accent), "23", out.at(0.2, -0.115), mul(k.cf.f, -1), k.cf.u, k.cf.r, 0.15);
    // The ball on his raised hand.
    const bc = add(add(out.grips[0], mul(out.dirs[0], 0.03)), [0, 0.13, 0.01]);
    const ballHex = C(L.ball.color);
    P.add(mat(ballHex, [0.12, 18]), sphere(0.12, 30, 18), T(bc));
    const seam = mat(shade(ballHex, 0.35), GLOSS.rubber);
    const B = frame([0.3, 0.2, 1], [0.2, 1, -0.1]);
    P.add(seam, ring(0.1205, 0.004, 40, 6), fm(B, bc));
    P.add(seam, ring(0.1205, 0.004, 40, 6), M(fm(B, bc), Rx(Math.PI / 2)));
    for (const s of [-1, 1]) P.add(seam, ring(0.094, 0.004, 36, 6), M(fm(B, bc), Rz(Math.PI / 2), T(0, 0.075 * s, 0)));
  }

  /* ── The football player: about to kick, the ball at his foot. ── */
  function kicker(P, L) {
    const accent = C(L.shirt.accent);
    const shirtHex = C(L.shirt.color);
    const k = {
      hip: [-0.04, 0.8, 0.02],
      pf: frame([1, 0, 0.12]),
      cf: frame([1, 0.06, -0.2], [-0.14, 1, 0]),
      hf: frame([0.85, -0.48, 0.12]),
      reach: [[-0.26, -0.2, 0.27], [0.3, -0.1, -0.28]],
      elbows: [[-0.2, -1, 0.3], [0.3, -1, -0.2]],
      feet: [[-0.47, 0.5, 0.12], [0.07, 0.1, -0.1]],
      knees: [[0.3, -1, 0.1], [1, 0.1, -0.1]],
      toes: [[-0.3, -0.9, 0.05], [1, 0, -0.05]],
      tops: [[-1, 0.3, 0], null],
    };
    const out = kid(P, k, {
      shirt: { kind: "tee", hex: shirtHex, trim: accent },
      pants: { kind: "shorts", hex: C(L.pants.color) },
      socks: { hex: C(L.socks.color), high: true },
      shoes: { kind: "cleat", hex: C(L.shoes.color), sole: "#25272c" },
      head: { hair: { style: L.hair.style, hex: C(L.hair.color) }, mouth: "smile" },
    });
    if (L.shirt.style === "stripes")
      for (const u of [0.04, 0.16, 0.28]) P.add(mat(accent), rbox(0.115 * 1.03, 0.04, 0.162 * 1.03, 0.55), fm(k.cf, out.at(u)));
    // Over stripes the number is white (black when white is taken).
    const numHex = L.shirt.style !== "stripes" ? accent : shirtHex === COLORS.white || accent === COLORS.white ? COLORS.black : COLORS.white;
    number(P, mat(numHex), "10", out.at(0.2, -0.124), mul(k.cf.f, -1), k.cf.u, k.cf.r, 0.15);
    // The ball, black patches over white (or his colour).
    const bc = [0.38, 0.11, 0.07];
    P.add(mat("#f4f4ef", [0.3, 40]), sphere(0.11, 30, 18), T(bc));
    const patch = mat(C(L.ball.color), [0.3, 40]);
    const g = (1 + Math.sqrt(5)) / 2;
    for (const [a, b] of [[1, g], [-1, g], [1, -g], [-1, -g]])
      for (const v of [[0, a, b], [a, b, 0], [b, 0, a]]) {
        const n = norm(v);
        P.add(patch, sphere(1, 12, 6), M(alongY(add(bc, mul(n, 0.1)), add(bc, mul(n, 1))), S(0.04, 0.016, 0.04)));
      }
  }

  /* ── The space flyer: lifting off on his jet pack, a fist up. ── */
  function astro(P, L) {
    const suitHex = C(L.suit.color);
    const accent = C(L.suit.accent);
    const k = {
      hip: [0, 1.0, 0],
      pf: frame([0, -0.05, 1]),
      cf: frame([0, 0.08, 1], [-0.06, 1, -0.06]),
      hf: frame([0.12, 0.22, 1]),
      reach: [[-0.06, 0.47, 0.1], [0.17, -0.41, 0.05]],
      elbows: [[-1, -0.2, 0], [0.4, 0, -1]],
      feet: [[-0.1, 0.27, -0.1], [0.11, 0.32, -0.17]],
      knees: [[0, 0, 1], [0, 0, 1]],
      toes: [[0, -0.6, 0.8], [0, -0.55, 0.85]],
      tops: [[0, 0.8, 0.6], [0, 0.85, 0.55]],
    };
    const out = kid(P, k, {
      shirt: { kind: "suit", hex: suitHex, trim: accent },
      pants: { kind: "suit", hex: suitHex, trim: accent },
      shoes: { kind: "boot", hex: C(L.shoes.color), sole: "#3a3d44" },
      gloves: C(L.gloves.color),
      head: null,
    });
    const { at, H } = out;
    const B = out.bulk;
    // The helmet, its visor and the ring at the neck.
    const hc = add(out.hc, mul(H.u, -0.01));
    const hr = 0.235;
    P.add(mat(suitHex, GLOSS.paint), sphere(hr, 30, 18), T(hc));
    P.add(mat(METAL, GLOSS.metal), ring(0.15, 0.03, 28, 8), fm(k.cf, at(0.39)));
    const visor = [];
    for (let a = 0; a <= 8; a++) {
      const row = [];
      const lat = (-34 + (70 * a) / 8) * (Math.PI / 180);
      for (let b = 0; b <= 24; b++) {
        const t = -1 + (2 * b) / 24;
        const edge = Math.pow(Math.abs(t), 4);
        const lon = t * 62 * (Math.PI / 180) * (1 - 0.18 * Math.pow(Math.abs(-1 + (2 * a) / 8), 3));
        const la = lat * (1 - 0.12 * edge);
        row.push(inF(H, hc, hr * 1.012 * Math.cos(la) * Math.cos(lon), hr * 1.012 * Math.sin(la), hr * 1.012 * Math.cos(la) * Math.sin(lon)));
      }
      visor.push(row);
    }
    P.add(mat(C(L.visor.color), GLOSS.visor), { rings: visor, wrap: false, closed: false }, T(0, 0, 0));
    P.add(mat(accent, GLOSS.paint), ring(hr * 1.0, 0.012, 34, 6), M(fm(H, hc), Rx(Math.PI / 2)));
    P.add(mat(METAL, GLOSS.metal), sphere(1, 12, 6), M(fm(H, inF(H, hc, -0.02, hr * 0.98)), S(0.03, 0.022, 0.03)));
    // A small box on his chest, with buttons.
    P.add(mat("#e9ebee", GLOSS.paint), rbox(0.02, 0.055, 0.075, 0.5), fm(k.cf, at(0.2, 0.128 * B)));
    [["#e0262a", 0.03], ["#f4c21b", 0], [accent === COLORS.white ? "#2f6bd6" : accent, -0.03]].forEach(([hex, r]) =>
      P.add(mat(hex, GLOSS.light), sphere(0.013, 10, 6), T(at(0.21, 0.148 * B, r)))
    );
    // The jet pack: two tanks, the nozzles and their flames.
    const pack = mat(C(L.pack.color), GLOSS.paint);
    const packDark = mat(shade(C(L.pack.color), 0.75), GLOSS.paint);
    P.add(packDark, rbox(0.035, 0.19, 0.15, 0.5), fm(k.cf, at(0.19, -0.145 * B)));
    const flame = C(L.flame.color);
    // The flames go down and a little back, past his legs.
    const down = norm(add(mul(k.cf.u, -1), mul(k.cf.f, -0.35)));
    for (const s of [-1, 1]) {
      const b0 = at(0.02, -0.23 * B, 0.1 * s);
      const b1 = at(0.38, -0.23 * B, 0.1 * s);
      P.tube(pack, b0, b1, 0.085, 0.085, 22);
      P.add(mat(accent, GLOSS.paint), ring(0.086, 0.013, 24, 6), alongY(mix(b0, b1, 0.72), b1));
      const n0 = add(b0, mul(down, 0.07));
      P.add(mat("#4b5058", GLOSS.metal), lathe([[0.034, 0], [0.038, 0.02], [0.062, 0.09], [0.057, 0.094], [0, 0.075]], 20), alongY(n0, add(n0, down)));
      const f0 = add(n0, mul(down, 0.08));
      // Two-tone: a bright bulb at the nozzle, the flame's colour trailing
      // out of it.
      const F = alongY(f0, add(f0, down));
      P.add(mat(shade(flame, 1.7), GLOSS.light), lathe([[0, 0], [0.056, 0.012], [0.07, 0.06], [0.06, 0.12], [0, 0.17]], 22), F);
      P.add(mat(flame, GLOSS.light), lathe([[0, 0.07], [0.06, 0.085], [0.07, 0.13], [0.052, 0.24], [0.022, 0.34], [0, 0.4]], 22), F);
    }
  }

  /* ── Every character: his items (as PARTS), how they start, how big
     and at what turn to show him, and how he faces on the map. ── */
  const HAIR = { id: "hair", label: "שיער", icon: "hair", styles: [["short", "קצר"], ["curly", "מתולתל"]], colors: ["black", "brown", "blond", "ginger"] };
  const CHARS = [
    { id: "rider", label: "רוכב", parts: PARTS, def: DEFAULT, zoom: 1.3, yaw: -0.55, stillYaw: Math.PI + 0.5 },
    {
      id: "skater",
      label: "סקייטר",
      draw: skater,
      zoom: 1.12,
      yaw: -0.35,
      stillYaw: -0.45,
      stillFlip: true,
      parts: [
        { id: "cap", label: "כובע", styles: [["back", "הפוך"], ["beanie", "גרב"], ["none", "בלי"]], colors: ["black", "white", "red", "blue", "yellow", "green", "orange", "purple"] },
        { id: "glasses", label: "משקפיים", styles: [["shades", "מלבניות"], ["round", "עגולות"]], colors: ["black", "white", "red", "blue", "yellow", "orange"] },
        { id: "shirt", label: "חולצה", styles: [["tee", "קצרה"], ["hoodie", "קפוצ׳ון"]], colors: ["white", "black", "red", "blue", "green", "yellow", "teal", "grey", "orange"] },
        { id: "pants", label: "מכנסיים", styles: [["baggy", "ארוכים"], ["shorts", "קצרים"]], colors: ["denim", "black", "grey", "khaki", "navy", "brown", "green"] },
        { id: "board", label: "סקייט", accentLabel: "גלגלים", styles: [], colors: ["red", "blue", "green", "yellow", "orange", "teal", "purple", "black"], accents: ["white", "yellow", "red", "green", "teal", "blue", "orange", "black"] },
        { id: "spray", label: "ספריי", styles: [], colors: ["red", "orange", "yellow", "lime", "green", "teal", "blue", "purple"] },
      ],
      def: { cap: { style: "back", color: "red" }, glasses: { style: "shades", color: "black" }, shirt: { style: "tee", color: "white" }, pants: { style: "baggy", color: "denim" }, board: { color: "teal", accent: "yellow" }, spray: { color: "orange" } },
    },
    {
      id: "hoops",
      label: "כדורסלן",
      draw: hoops,
      zoom: 1.1,
      yaw: -0.4,
      stillYaw: -0.6,
      parts: [
        HAIR,
        { id: "band", label: "סרט", styles: [["band", "סרט ראש"], ["none", "בלי"]], colors: ["white", "red", "blue", "yellow", "green", "orange", "black", "purple"] },
        { id: "shirt", label: "גופייה", icon: "tank", accentLabel: "מספר", styles: [], colors: ["red", "blue", "yellow", "green", "purple", "black", "white", "orange"], accents: ["white", "yellow", "black", "red", "blue", "green"] },
        { id: "pants", label: "מכנסיים", styles: [], colors: ["red", "blue", "yellow", "green", "purple", "black", "white", "orange"] },
        { id: "shoes", label: "נעליים", styles: [], colors: ["white", "black", "red", "blue", "yellow", "grey"] },
        { id: "ball", label: "כדור", styles: [], colors: ["orange", "brown", "red", "blue", "black", "green"] },
      ],
      def: { hair: { style: "curly", color: "black" }, band: { style: "band", color: "white" }, shirt: { color: "purple", accent: "yellow" }, pants: { color: "purple" }, shoes: { color: "white" }, ball: { color: "orange" } },
    },
    {
      id: "kicker",
      label: "כדורגלן",
      draw: kicker,
      zoom: 1.12,
      yaw: -0.75,
      stillYaw: Math.PI + 0.55,
      parts: [
        HAIR,
        { id: "shirt", label: "חולצה", accentLabel: "צבע שני", styles: [["plain", "חלקה"], ["stripes", "פסים"]], colors: ["red", "blue", "green", "yellow", "white", "black", "orange", "purple"], accents: ["white", "yellow", "black", "red", "blue", "green"] },
        { id: "pants", label: "מכנסיים", styles: [], colors: ["white", "black", "blue", "navy", "red", "green"] },
        { id: "socks", label: "גרביים", styles: [], colors: ["white", "black", "red", "blue", "yellow", "green", "orange", "navy"] },
        { id: "shoes", label: "נעליים", styles: [], colors: ["black", "white", "red", "blue", "yellow", "orange", "green", "teal"] },
        { id: "ball", label: "כדור", styles: [], colors: ["black", "blue", "red", "green", "orange", "purple"] },
      ],
      def: { hair: { style: "short", color: "brown" }, shirt: { style: "plain", color: "blue", accent: "white" }, pants: { color: "white" }, socks: { color: "blue" }, shoes: { color: "orange" }, ball: { color: "black" } },
    },
    {
      id: "astro",
      label: "אסטרונאוט",
      draw: astro,
      zoom: 1.08,
      yaw: -0.65,
      stillYaw: -0.75,
      parts: [
        { id: "suit", label: "חליפה", accentLabel: "פסים", styles: [], colors: ["white", "orange", "grey", "blue", "red", "green", "yellow"], accents: ["red", "blue", "orange", "yellow", "green", "black", "white"] },
        { id: "visor", label: "זכוכית", styles: [], colors: ["gold", "sky", "black", "silver", "green", "purple"] },
        { id: "pack", label: "תרמיל", styles: [], colors: ["grey", "white", "red", "blue", "orange", "black", "green", "yellow"] },
        { id: "flame", label: "אש", styles: [], colors: ["orange", "yellow", "red", "blue", "green", "purple"] },
        { id: "gloves", label: "כפפות", styles: [], colors: ["grey", "white", "black", "red", "blue", "orange", "yellow"] },
        { id: "shoes", label: "מגפיים", icon: "boots", styles: [], colors: ["grey", "white", "black", "red", "blue", "orange"] },
      ],
      def: { suit: { color: "white", accent: "orange" }, visor: { color: "gold" }, pack: { color: "grey" }, flame: { color: "orange" }, gloves: { color: "grey" }, shoes: { color: "grey" } },
    },
  ];
  const CHAR_BY = Object.fromEntries(CHARS.map((ch) => [ch.id, ch]));

  // One character's items, each a valid shape and colour (or its default).
  function cleanItems(ch, raw) {
    const out = {};
    for (const part of ch.parts) {
      const got = raw && typeof raw === "object" && raw[part.id] && typeof raw[part.id] === "object" ? raw[part.id] : {};
      const def = ch.def[part.id];
      const item = {};
      if (part.styles.length) item.style = part.styles.some(([id]) => id === got.style) ? got.style : def.style;
      item.color = part.colors.includes(got.color) ? got.color : def.color;
      if (part.accents) item.accent = part.accents.includes(got.accent) ? got.accent : def.accent;
      out[part.id] = item;
    }
    return out;
  }

  // Which character he picked ("rider" when none).
  const charOf = (raw) => (raw && CHAR_BY[raw.char] ? raw.char : "rider");

  // The items of one character in an outfit: the rider's sit on top, the
  // others' under `looks`.
  const itemsOf = (raw, id = charOf(raw)) => (id === "rider" ? clean(raw) : cleanItems(CHAR_BY[id], raw?.looks?.[id]));

  // The outfit with one character's items changed.
  function withItems(raw, id, items) {
    const o = clean(raw);
    if (id === "rider") return clean({ ...o, ...items });
    return clean({ ...o, looks: { ...o.looks, [id]: items } });
  }

  const view = (raw) => {
    const ch = CHAR_BY[charOf(raw)];
    return { zoom: ch.zoom, yaw: ch.yaw };
  };

  function build(raw) {
    const o = clean(raw);
    const P = Parts();
    const ch = CHAR_BY[o.char || "rider"];
    if (ch.draw) {
      ch.draw(P, o.looks[ch.id]);
    } else {
      const anchors = (BIKES[o.bike.style] || sportBike)(P, o);
      rider(P, o, anchors);
    }
    return P.model();
  }

  /* ── A still picture of him (the user's ask, 2026-12-16: he rides the
     progress map's road in place of the fox's car): drawn once off screen
     with model-spin.js, cut to his own edges with a thin ink line round
     him (the map's drawings have one), facing left and a little toward
     us. Kept by outfit — in the page, and the last one in localStorage so
     the next visit shows him at once.
     still(outfit) → Promise<{ src, ratio }>  (ratio = height / width)
     stillNow(outfit) → the same, or null when not drawn yet ── */

  const STILL_YAW = Math.PI + 0.5;
  const STILL_PX = 240; // the box he's drawn in, css px (×2 on a sharp screen)
  const STILL_MAX = 300; // the picture's longest side, px
  const STILL_INK = "#2b1d0e";
  const STILL_STORE = "pleyi-rider-still";
  const stills = new Map(); // key → Promise
  const stillsDone = new Map(); // key → { src, ratio }

  // Only the picked character's items: a change to another one's keeps it.
  const stillKey = (raw) => `3|${charOf(raw)}|${JSON.stringify(itemsOf(raw))}`;

  function stillNow(raw) {
    const key = stillKey(raw);
    if (stillsDone.has(key)) return stillsDone.get(key);
    try {
      const saved = JSON.parse(localStorage.getItem(STILL_STORE) || "null");
      if (saved && saved.key === key && saved.src) {
        const pic = { src: saved.src, ratio: saved.ratio };
        stillsDone.set(key, pic);
        return pic;
      }
    } catch {
      /* no storage */
    }
    return null;
  }

  function still(raw) {
    const key = stillKey(raw);
    const now = stillNow(raw);
    if (now) return Promise.resolve(now);
    if (stills.has(key)) return stills.get(key);
    const job = shoot(clean(raw)).then((pic) => {
      stillsDone.set(key, pic);
      try {
        localStorage.setItem(STILL_STORE, JSON.stringify({ key, ...pic }));
      } catch {
        /* full or blocked: drawn again next time */
      }
      return pic;
    });
    job.catch(() => stills.delete(key));
    stills.set(key, job);
    return job;
  }

  function shoot(o) {
    if (!window.PleyiModel) return Promise.reject(new Error("no viewer"));
    const host = document.createElement("div");
    host.setAttribute("aria-hidden", "true");
    // !important: the site's <body> children are made position:relative.
    host.style.cssText = `position:fixed!important;left:-10000px!important;top:0!important;width:${STILL_PX}px!important;height:${STILL_PX}px!important;pointer-events:none!important;`;
    document.body.appendChild(host);
    const ch = CHAR_BY[charOf(o)];
    const ctl = window.PleyiModel.mount(host, build(o), { yaw: ch.stillYaw ?? STILL_YAW });
    ctl.canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
    const done = () => {
      ctl.destroy();
      host.remove();
    };
    return ctl.ready
      .then(
        () =>
          new Promise((ok, fail) => {
            if (!host.classList.contains("is-3d")) throw new Error("not drawn");
            const img = new Image();
            img.onload = () => ok(img);
            img.onerror = fail;
            img.src = ctl.snapshot("image/png");
          })
      )
      .then((img) => cutOut(img, ch.stillFlip))
      .finally(done);
  }

  // Cut to where he is, smaller, with the ink line round him. `flip`
  // turns him to face left (the skater rides to his own left).
  function cutOut(img, flip) {
    const w = img.naturalWidth, h = img.naturalHeight;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const data = g.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] < 10) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    if (x1 < 0) throw new Error("empty");
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
    const k = Math.min(1, STILL_MAX / Math.max(cw, ch));
    const iw = Math.round(cw * k), ih = Math.round(ch * k);
    const ink = Math.max(2, Math.round(Math.max(iw, ih) / 90)); // ~1px on the map
    // His shape in ink, then him on it, the ink a little out all round.
    const shape = document.createElement("canvas");
    shape.width = iw;
    shape.height = ih;
    const sg = shape.getContext("2d");
    if (flip) {
      sg.translate(iw, 0);
      sg.scale(-1, 1);
    }
    sg.drawImage(c, x0, y0, cw, ch, 0, 0, iw, ih);
    sg.setTransform(1, 0, 0, 1, 0, 0);
    const body = document.createElement("canvas");
    body.width = iw;
    body.height = ih;
    body.getContext("2d").drawImage(shape, 0, 0);
    sg.globalCompositeOperation = "source-in";
    sg.fillStyle = STILL_INK;
    sg.fillRect(0, 0, iw, ih);
    const out = document.createElement("canvas");
    out.width = iw + 2 * ink;
    out.height = ih + 2 * ink;
    const og = out.getContext("2d");
    for (let a = 0; a < 16; a++) {
      const t = (a / 16) * TAU;
      og.drawImage(shape, ink + Math.cos(t) * ink, ink + Math.sin(t) * ink);
    }
    og.drawImage(body, ink, ink);
    return { src: out.toDataURL("image/webp", 0.9), ratio: out.height / out.width };
  }

  // CHARS for the page: { id, label, parts, zoom, yaw } (parts as PARTS;
  // a part with no styles has colours only; `icon` names its picture,
  // `accentLabel` its second colour).
  const CHARS_OUT = CHARS.map(({ id, label, parts, zoom, yaw }) => ({ id, label, parts, zoom, yaw }));

  return { PARTS, COLORS, DEFAULT, CHARS: CHARS_OUT, clean, build, still, stillNow, charOf, itemsOf, withItems, view, ZOOM: 1.3, YAW: -0.55 };
})();
