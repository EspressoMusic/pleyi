/* "במה אני חזק?" by skill (the user's ask, 2026-12-24): a 3D radar on a
   round plate — a slab whose corner for each skill reaches as far as the
   skill's score — with a sticker for each skill around it. The slab rises
   and turns into place once; a tap on a sticker (or on the skill's slice
   of the plate) calls onPick(index). Drawn here in SVG with its own
   projection, no library. The skills come from the server
   (lib/english-skills.js): [{ id, title, pct (null: not practiced) }]. */
(function () {
  const ICONS = {
    vocab: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
    listen: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
    build: '<rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/><rect x="8" y="4" width="8" height="7" rx="1.5"/>',
    grammar: '<path d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4z"/>',
    read: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    speak: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>',
  };

  // From this score a skill is strong; from OK "כמעט"; under it, weak.
  const STRONG = 85;
  const OK = 60;
  const LEVELS = {
    strong: { word: "חזק", color: "#51cf66" },
    ok: { word: "כמעט", color: "#ffd43b" },
    weak: { word: "צריך חיזוק", color: "#ff6b6b" },
    none: { word: "עוד לא", color: "#ced4da" },
  };
  const levelOf = (pct) => (pct == null ? "none" : pct >= STRONG ? "strong" : pct >= OK ? "ok" : "weak");

  // The picture: a W × H box, the plate's middle at (CX, CY). A skill at
  // 100% reaches R from the middle; the plate is PLATE wide, seen from above
  // at TILT (1 = straight down), PLATE_T thick. The slab is a crystal: each
  // corner as tall as its skill (LOW at 0, LOW + TALL at 100%), its middle
  // a little higher, each face lit by its slope.
  const W = 440;
  const H = 300;
  const CX = 220;
  const CY = 150;
  const R = 98;
  const PLATE = 128;
  const TILT = 0.54;
  const PLATE_T = 16;
  const LOW = 7;
  const TALL = 30;
  const PEAK = 12;
  // A skill not practiced (or at 0) still keeps a little corner.
  const MIN = 0.1;
  // The stickers: this far from the middle (more at the sides, clear of a
  // full corner), more spread up and down than the plate.
  const LABEL_R = 170;
  const LABEL_R_SIDE = 178;
  const LABEL_TILT = 0.7;

  const SLAB_TOP = "#5fb3f9";
  const SLAB_SIDE = "#2f8fe6";
  const SLAB_EDGE = "#1864ab";
  // The light: from the front left, above.
  const LIGHT = (() => {
    const v = [-0.45, 0.55, 0.7];
    const l = Math.hypot(...v);
    return v.map((c) => c / l);
  })();

  function icon(id) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id] || ICONS.vocab}</svg>`;
  }

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }

  // A colour darker by k (0 – 1).
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.round(v * (1 - k));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }

  // A colour in light b: under 1 darker, over 1 towards white.
  function lit(hex, b) {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.round(b <= 1 ? v * b : v + (255 - v) * (b - 1));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }

  const fx = (v) => v.toFixed(1);

  // The angle of skill i of n: the first at the back, then clockwise.
  const angleOf = (i, n, turn) => -Math.PI / 2 + (i * 2 * Math.PI) / n + turn;

  // A point on the plate (x across, y towards the viewer) z up → the box.
  const project = (x, y, z) => [CX + x, CY + y * TILT - z];

  // The plate: its shadow, its side (darker towards the right, away from the
  // light), its top with a lighter bevel inside the rim.
  function plateSvg() {
    const ry = PLATE * TILT;
    const side = `M${CX - PLATE} ${CY} A${PLATE} ${fx(ry)} 0 0 0 ${CX + PLATE} ${CY} L${CX + PLATE} ${CY + PLATE_T} A${PLATE} ${fx(ry)} 0 0 1 ${CX - PLATE} ${CY + PLATE_T} Z`;
    const dark = `M${CX + 20} ${fx(CY + ry - 0.5)} A${PLATE} ${fx(ry)} 0 0 0 ${CX + PLATE} ${CY} L${CX + PLATE} ${CY + PLATE_T} A${PLATE} ${fx(ry)} 0 0 1 ${CX + 20} ${fx(CY + ry + PLATE_T - 0.5)} Z`;
    return `
      <ellipse cx="${CX + 4}" cy="${CY + PLATE_T + 7}" rx="${PLATE + 2}" ry="${fx(ry + 3)}" fill="rgba(0,0,0,0.14)"/>
      <path d="${side}" fill="#4fbfb0"/>
      <path d="${dark}" fill="#3aa596"/>
      <path d="${side}" fill="none" stroke="#1f7a6f" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="${CX}" cy="${CY}" rx="${PLATE}" ry="${fx(ry)}" fill="#c3f0ea" stroke="#1f7a6f" stroke-width="2"/>
      <ellipse cx="${CX}" cy="${CY + 1}" rx="${PLATE - 7}" ry="${fx(ry - 4.5)}" fill="none" stroke="#e3fbf7" stroke-width="2.5"/>`;
  }

  // The rings at 25%, 50%, 75% and 100%, and a spoke for each skill.
  function gridSvg(n, turn) {
    let out = "";
    [0.25, 0.5, 0.75, 1].forEach((f) => {
      const pts = [];
      for (let i = 0; i < n; i++) {
        const a = angleOf(i, n, turn);
        pts.push(project(Math.cos(a) * R * f, Math.sin(a) * R * f, 0).map(fx).join(","));
      }
      out += `<polygon points="${pts.join(" ")}" fill="none" stroke="#5cc3b5" stroke-width="${f === 1 ? 2 : 1.3}" stroke-linejoin="round"/>`;
    });
    for (let i = 0; i < n; i++) {
      const a = angleOf(i, n, turn);
      const [x, y] = project(Math.cos(a) * R, Math.sin(a) * R, 0);
      out += `<line x1="${CX}" y1="${CY}" x2="${fx(x)}" y2="${fx(y)}" stroke="#5cc3b5" stroke-width="1.3"/>`;
    }
    return out;
  }

  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (v) => {
    const l = Math.hypot(...v) || 1;
    return v.map((c) => c / l);
  };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  // The crystal: its shadow on the plate, the walls that face the viewer
  // (far ones first), the top's faces from its middle to each edge — each
  // lit by its slope — its ridges, and a dot in the skill's colour on each
  // corner.
  function slabSvg(skills, turn, grow) {
    const n = skills.length;
    const corners = skills.map((skill, i) => {
      const a = angleOf(i, n, turn);
      const p = Math.max(MIN, (skill.pct || 0) / 100);
      const r = R * p * grow;
      return { x: Math.cos(a) * r, y: Math.sin(a) * r, z: (LOW + TALL * p) * grow, level: levelOf(skill.pct) };
    });
    const mid = { x: 0, y: 0, z: corners.reduce((sum, c) => sum + c.z, 0) / n + PEAK * grow };
    const at = (c, z = c.z) => project(c.x, c.y, z);
    const poly = (pts) => pts.map((p) => p.map(fx).join(",")).join(" ");
    let out = `<polygon points="${poly(corners.map((c) => at(c, 0)).map(([x, y]) => [x + 6, y + 5]))}" fill="rgba(0,0,0,0.15)"/>`;
    const walls = [];
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % n];
      let nx = b.y - a.y;
      let ny = -(b.x - a.x);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      if (nx * mx + ny * my < 0) {
        nx = -nx;
        ny = -ny;
      }
      const len = Math.hypot(nx, ny) || 1;
      if (ny / len <= 0.02) return;
      const light = Math.max(0, dot([nx / len, ny / len, 0], LIGHT));
      walls.push({ depth: my, pts: [at(a, 0), at(b, 0), at(b), at(a)], fill: lit(SLAB_SIDE, 0.62 + 0.5 * light) });
    });
    walls
      .sort((p, q) => p.depth - q.depth)
      .forEach((wall) => {
        out += `<polygon points="${poly(wall.pts)}" fill="${wall.fill}" stroke="${SLAB_EDGE}" stroke-width="1.4" stroke-linejoin="round"/>`;
      });
    corners
      .map((a, i) => {
        const b = corners[(i + 1) % n];
        let normal = unit(cross([a.x - mid.x, a.y - mid.y, a.z - mid.z], [b.x - mid.x, b.y - mid.y, b.z - mid.z]));
        if (normal[2] < 0) normal = normal.map((c) => -c);
        const light = 0.5 + 0.8 * Math.max(0, dot(normal, LIGHT));
        return { depth: (a.y + b.y) / 3, pts: [at(mid), at(a), at(b)], fill: lit(SLAB_TOP, light) };
      })
      .sort((p, q) => p.depth - q.depth)
      .forEach((face) => {
        out += `<polygon points="${poly(face.pts)}" fill="${face.fill}" stroke="${face.fill}" stroke-width="0.8" stroke-linejoin="round"/>`;
      });
    const [mx, my] = at(mid);
    corners.forEach((c) => {
      const [x, y] = at(c);
      out += `<line x1="${fx(mx)}" y1="${fx(my)}" x2="${fx(x)}" y2="${fx(y)}" stroke="#d0ebff" stroke-width="1.3" stroke-linecap="round" opacity="${fx(0.75 * grow)}"/>`;
    });
    out += `<polygon points="${poly(corners.map((c) => at(c)))}" fill="none" stroke="${SLAB_EDGE}" stroke-width="2" stroke-linejoin="round"/>`;
    corners.forEach((c) => {
      const [x, y] = at(c);
      const color = LEVELS[c.level].color;
      out += `<circle cx="${fx(x)}" cy="${fx(y)}" r="6.5" fill="${color}" stroke="${shade(color.length === 7 ? color : "#888888", 0.45)}" stroke-width="2"/>`;
      out += `<circle cx="${fx(x - 2)}" cy="${fx(y - 2.2)}" r="1.8" fill="rgba(255,255,255,0.75)"/>`;
    });
    return out;
  }

  // A slice of the plate for each skill, to tap.
  function hitSvg(n) {
    let out = "";
    for (let i = 0; i < n; i++) {
      const a = angleOf(i, n, 0);
      const half = Math.PI / n;
      const p = (ang) => project(Math.cos(ang) * PLATE, Math.sin(ang) * PLATE, 0).map(fx).join(",");
      out += `<polygon class="skr-hit" data-skill="${i}" points="${CX},${CY} ${p(a - half)} ${p(a)} ${p(a + half)}" fill="transparent"/>`;
    }
    return out;
  }

  function labelsHtml(skills) {
    const n = skills.length;
    return skills
      .map((skill, i) => {
        const a = angleOf(i, n, 0);
        const x = CX + Math.cos(a) * (Math.abs(Math.cos(a)) > 0.3 ? LABEL_R_SIDE : LABEL_R);
        const y = CY + Math.sin(a) * LABEL_R * LABEL_TILT;
        const level = levelOf(skill.pct);
        const pct = skill.pct == null ? "עוד לא" : `${skill.pct}%`;
        return `
          <button type="button" class="skr-label is-${level}" data-skill="${i}" style="left:${fx((x / W) * 100)}%;top:${fx((y / H) * 100)}%;--d:${i * 0.06}s" aria-label="${esc(`${skill.title}: ${pct}`)}">
            <span class="skr-label-top">${icon(skill.id)}<b><bdi>${esc(pct)}</bdi></b></span>
            <span class="skr-label-name">${esc(skill.title)}</span>
          </button>`;
      })
      .join("");
  }

  // Draws the radar into `box`; onPick(index) on a tap.
  function draw(box, skills, { onPick } = {}) {
    const n = skills.length;
    if (n < 3) return;
    const summary = skills.map((s) => `${s.title} ${s.pct == null ? "עוד לא" : `${s.pct}%`}`).join(", ");
    box.innerHTML = `
      <div class="skr">
        <svg class="skr-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`המיומנויות שלי: ${summary}`)}"></svg>
        <div class="skr-labels">${labelsHtml(skills)}</div>
      </div>`;
    const root = box.querySelector(".skr");
    const svg = root.querySelector(".skr-svg");
    const frame = (turn, grow) => {
      svg.innerHTML = plateSvg() + gridSvg(n, turn) + slabSvg(skills, turn, grow) + (grow >= 1 ? hitSvg(n) : "");
    };
    const pick = (e) => {
      const hit = e.target.closest("[data-skill]");
      if (hit && onPick) onPick(Number(hit.dataset.skill));
    };
    root.addEventListener("click", pick);
    // A slice under the finger lights its sticker.
    svg.addEventListener("pointerover", (e) => {
      const hit = e.target.closest(".skr-hit");
      root.querySelectorAll(".skr-label").forEach((btn) => btn.classList.toggle("is-hot", !!hit && btn.dataset.skill === hit.dataset.skill));
    });
    svg.addEventListener("pointerleave", () => root.querySelectorAll(".is-hot").forEach((btn) => btn.classList.remove("is-hot")));

    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (still) {
      frame(0, 1);
      root.classList.add("is-ready");
      return;
    }
    // It rises and turns into place once.
    const TIME = 1100;
    const start = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const step = (now) => {
      if (!svg.isConnected) return;
      const t = Math.min(1, (now - start) / TIME);
      const e = ease(t);
      frame((1 - e) * -0.9, e);
      if (t > 0.7) root.classList.add("is-ready");
      if (t < 1) requestAnimationFrame(step);
    };
    frame(-0.9, 0);
    requestAnimationFrame(step);
  }

  window.SkillRadar = { draw, icon, levelOf, LEVELS };
})();
