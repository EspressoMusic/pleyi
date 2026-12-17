/* A 3D character the student turns with a finger (the user's ask,
   2026-12-16: the level character in the personal area is a 3D model).

   Small on purpose: no 3D library (model-viewer alone is ~1 MB). It reads
   a .glb file (meshes, node transforms, base colour, a colour texture,
   vertex colours — what character generators export; Draco/meshopt
   compressed files are not read, and the picture stays instead).

   PleyiModel.mount(host, src, { color, intro, yaw, onReady }) → controller
     host: a positioned box with the still picture (<img>) inside — the
     canvas covers it, and the box gets `is-3d` once the model is drawn.
     src: a .glb url, or a model built in the page (rider-3d.js), or a
     promise of one.
     A drag turns the character round (with a little glide); a tap without
     a drag still reaches the host's own click. Arrow keys turn it too.
   controller.setModel(model) → draws another model, same turn (a swapped item)
   controller.snapshot(type, quality) → data URL of the current frame
   controller.fitAspect → width/height that frames the model at any turn
   controller.destroy()
   PleyiModel.bounds(prims) → { center, half, reach } of a built model

   A model: { prims: [{ pos, nrm, idx, uv, col, imageIndex, factor, gloss }],
   images: Map, center, half, reach } — `gloss` is [strength, sharpness]
   of the shine (a .glb's parts get a soft one). */

window.PleyiModel = (() => {
  const cache = new Map(); // url → Promise<model>
  const live = new Set();
  let introShown = false;

  /* ── Reading the .glb ── */

  const COMP = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
  const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  const NORM_MAX = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 };

  function readAccessor(gltf, bin, index, asInt) {
    const a = gltf.accessors[index];
    const n = SIZE[a.type];
    const out = asInt ? new Uint32Array(a.count * n) : new Float32Array(a.count * n);
    if (a.bufferView == null) return out;
    const bv = gltf.bufferViews[a.bufferView];
    const T = COMP[a.componentType];
    const bpe = T.BYTES_PER_ELEMENT;
    const stride = bv.byteStride || n * bpe;
    const start = bin.byteOffset + (bv.byteOffset || 0) + (a.byteOffset || 0);
    const div = a.normalized ? NORM_MAX[a.componentType] : 0;
    if (stride === n * bpe && start % bpe === 0) {
      const src = new T(bin.buffer, start, a.count * n);
      for (let i = 0; i < src.length; i++) out[i] = div ? Math.max(src[i] / div, -1) : src[i];
      return out;
    }
    const dv = new DataView(bin.buffer);
    const get = {
      5120: (o) => dv.getInt8(o),
      5121: (o) => dv.getUint8(o),
      5122: (o) => dv.getInt16(o, true),
      5123: (o) => dv.getUint16(o, true),
      5125: (o) => dv.getUint32(o, true),
      5126: (o) => dv.getFloat32(o, true),
    }[a.componentType];
    for (let i = 0; i < a.count; i++)
      for (let k = 0; k < n; k++) {
        const v = get(start + i * stride + k * bpe);
        out[i * n + k] = div ? Math.max(v / div, -1) : v;
      }
    return out;
  }

  // Column-major 4×4 matrices, as glTF keeps them.
  function mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++) {
        let s = 0;
        for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
        o[c * 4 + r] = s;
      }
    return o;
  }

  function nodeMatrix(node) {
    if (node.matrix) return new Float32Array(node.matrix);
    const [x, y, z, w] = node.rotation || [0, 0, 0, 1];
    const [sx, sy, sz] = node.scale || [1, 1, 1];
    const [tx, ty, tz] = node.translation || [0, 0, 0];
    return new Float32Array([
      (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
      2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
      2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
      tx, ty, tz, 1,
    ]);
  }

  // Smooth normals for a mesh that came without them.
  function makeNormals(pos, idx) {
    const nrm = new Float32Array(pos.length);
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
      const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const p of [a, b, c]) {
        nrm[p] += nx;
        nrm[p + 1] += ny;
        nrm[p + 2] += nz;
      }
    }
    for (let i = 0; i < nrm.length; i += 3) {
      const l = Math.hypot(nrm[i], nrm[i + 1], nrm[i + 2]) || 1;
      nrm[i] /= l;
      nrm[i + 1] /= l;
      nrm[i + 2] /= l;
    }
    return nrm;
  }

  async function decodeImage(gltf, bin, imageIndex) {
    const im = gltf.images?.[imageIndex];
    if (!im || im.bufferView == null) return null;
    const bv = gltf.bufferViews[im.bufferView];
    const bytes = new Uint8Array(bin.buffer, bin.byteOffset + (bv.byteOffset || 0), bv.byteLength);
    const blob = new Blob([bytes], { type: im.mimeType || "image/png" });
    if (window.createImageBitmap) {
      try {
        return await createImageBitmap(blob, { premultiplyAlpha: "none", colorSpaceConversion: "none" });
      } catch {
        /* the <img> way below */
      }
    }
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function parse(buf) {
    const dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x46546c67) throw new Error("not a glb");
    let gltf = null;
    let bin = null;
    for (let o = 12; o < buf.byteLength; ) {
      const len = dv.getUint32(o, true);
      const type = dv.getUint32(o + 4, true);
      if (type === 0x4e4f534a) gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, o + 8, len)));
      else if (type === 0x004e4942) bin = new Uint8Array(buf, o + 8, len);
      o += 8 + len;
    }
    if (!gltf) throw new Error("no json");
    const need = (gltf.extensionsRequired || []).filter((e) => e !== "KHR_materials_unlit");
    if (need.length) throw new Error("unsupported: " + need.join(","));

    const prims = [];
    const images = new Map();
    const walk = (ni, parent) => {
      const node = gltf.nodes[ni];
      const m = parent ? mul(parent, nodeMatrix(node)) : nodeMatrix(node);
      if (node.mesh != null)
        for (const p of gltf.meshes[node.mesh].primitives) {
          if ((p.mode ?? 4) !== 4 || p.attributes.POSITION == null) continue;
          const pos = readAccessor(gltf, bin, p.attributes.POSITION);
          const count = pos.length / 3;
          let idx = p.indices != null ? readAccessor(gltf, bin, p.indices, true) : null;
          if (!idx) {
            idx = new Uint32Array(count);
            for (let i = 0; i < count; i++) idx[i] = i;
          }
          let nrm = p.attributes.NORMAL != null ? readAccessor(gltf, bin, p.attributes.NORMAL) : null;
          for (let i = 0; i < pos.length; i += 3) {
            const x = pos[i], y = pos[i + 1], z = pos[i + 2];
            pos[i] = m[0] * x + m[4] * y + m[8] * z + m[12];
            pos[i + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
            pos[i + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
            if (nrm) {
              const a = nrm[i], b = nrm[i + 1], c = nrm[i + 2];
              const nx = m[0] * a + m[4] * b + m[8] * c, ny = m[1] * a + m[5] * b + m[9] * c, nz = m[2] * a + m[6] * b + m[10] * c;
              const l = Math.hypot(nx, ny, nz) || 1;
              nrm[i] = nx / l;
              nrm[i + 1] = ny / l;
              nrm[i + 2] = nz / l;
            }
          }
          if (!nrm) nrm = makeNormals(pos, idx);
          const mat = p.material != null ? gltf.materials?.[p.material] : null;
          const pbr = mat?.pbrMetallicRoughness || {};
          const texIndex = pbr.baseColorTexture?.index;
          const imageIndex = texIndex != null ? gltf.textures?.[texIndex]?.source : null;
          if (imageIndex != null && !images.has(imageIndex)) images.set(imageIndex, decodeImage(gltf, bin, imageIndex));
          const uvSet = pbr.baseColorTexture?.texCoord || 0;
          const uvKey = `TEXCOORD_${uvSet}`;
          let col = null;
          if (p.attributes.COLOR_0 != null) {
            const raw = readAccessor(gltf, bin, p.attributes.COLOR_0);
            const n = raw.length / count;
            col = new Float32Array(count * 4);
            for (let i = 0; i < count; i++) {
              col[i * 4] = raw[i * n];
              col[i * 4 + 1] = raw[i * n + 1];
              col[i * 4 + 2] = raw[i * n + 2];
              col[i * 4 + 3] = n === 4 ? raw[i * n + 3] : 1;
            }
          }
          prims.push({
            pos,
            nrm,
            idx,
            uv: imageIndex != null && p.attributes[uvKey] != null ? readAccessor(gltf, bin, p.attributes[uvKey]) : null,
            col,
            imageIndex,
            factor: mat ? pbr.baseColorFactor || [1, 1, 1, 1] : null,
          });
        }
      for (const c of node.children || []) walk(c, m);
    };
    const scene = gltf.scenes?.[gltf.scene || 0];
    const roots = scene ? scene.nodes : gltf.nodes.map((_, i) => i);
    for (const r of roots) walk(r, null);
    if (!prims.length) throw new Error("empty");

    const decoded = new Map();
    for (const [k, v] of images) decoded.set(k, await v.catch(() => null));
    return { prims, images: decoded, ...bounds(prims) };
  }

  // The upright axis goes through the middle of the model; how far it
  // reaches from that axis decides the frame's width at any turn.
  function bounds(prims) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const p of prims)
      for (let i = 0; i < p.pos.length; i += 3) {
        x0 = Math.min(x0, p.pos[i]);
        x1 = Math.max(x1, p.pos[i]);
        y0 = Math.min(y0, p.pos[i + 1]);
        y1 = Math.max(y1, p.pos[i + 1]);
        z0 = Math.min(z0, p.pos[i + 2]);
        z1 = Math.max(z1, p.pos[i + 2]);
      }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
    let reach = 0;
    for (const p of prims)
      for (let i = 0; i < p.pos.length; i += 3) reach = Math.max(reach, Math.hypot(p.pos[i] - cx, p.pos[i + 2] - cz));
    return { center: [cx, cy, cz], half: (y1 - y0) / 2, reach };
  }

  function load(url) {
    if (!cache.has(url)) {
      const p = fetch(url)
        .then((r) => {
          if (!r.ok) throw new Error(r.status);
          return r.arrayBuffer();
        })
        .then(parse);
      p.catch(() => cache.delete(url));
      cache.set(url, p);
    }
    return cache.get(url);
  }

  /* ── Drawing ── */

  const VS = `
    attribute vec3 aPos; attribute vec3 aNrm; attribute vec2 aUv; attribute vec4 aCol;
    uniform mat4 uModel; uniform mat4 uProj;
    varying vec3 vNrm; varying vec2 vUv; varying vec4 vCol; varying vec3 vView;
    void main() {
      vec4 p = uModel * vec4(aPos, 1.0);
      vNrm = (uModel * vec4(aNrm, 0.0)).xyz;
      vView = -p.xyz;
      vUv = aUv; vCol = aCol;
      gl_Position = uProj * p;
    }`;

  // Lights stay with the camera: a warm key light from the upper left, a
  // soft fill from the right, a light rim round the edge, sky/ground fill.
  const FS = `
    precision mediump float;
    uniform vec4 uBase; uniform sampler2D uTex; uniform float uHasTex; uniform vec2 uGloss;
    varying vec3 vNrm; varying vec2 vUv; varying vec4 vCol; varying vec3 vView;
    vec3 toLin(vec3 c) { return pow(c, vec3(2.2)); }
    void main() {
      vec3 n = normalize(vNrm);
      if (!gl_FrontFacing) n = -n;
      vec3 v = normalize(vView);
      vec4 base = uBase * vCol;
      if (uHasTex > 0.5) { vec4 t = texture2D(uTex, vUv); base *= vec4(toLin(t.rgb), t.a); }
      vec3 key = normalize(vec3(-0.55, 0.75, 0.9));
      vec3 fill = normalize(vec3(0.8, 0.15, 0.45));
      float hemi = n.y * 0.5 + 0.5;
      vec3 light = mix(vec3(0.16, 0.15, 0.14), vec3(0.4, 0.42, 0.46), hemi);
      light += vec3(1.0, 0.96, 0.9) * max(dot(n, key), 0.0) * 0.85;
      light += vec3(0.75, 0.82, 1.0) * max(dot(n, fill), 0.0) * 0.28;
      float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.3;
      float spec = pow(max(dot(n, normalize(key + v)), 0.0), uGloss.y) * uGloss.x;
      spec += pow(max(dot(n, normalize(fill + v)), 0.0), uGloss.y) * uGloss.x * 0.35;
      vec3 c = base.rgb * light + rim + spec;
      gl_FragColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
    }`;

  function shader(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function hexColor(hex) {
    const n = parseInt(String(hex || "#d8dce3").replace("#", ""), 16);
    // The base colour is sRGB; the light is worked out in linear.
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.pow(c / 255, 2.2)).concat(1);
  }

  const FOV = (24 * Math.PI) / 180;
  const PAD = 1.05;

  const SOFT_GLOSS = [0.12, 40];

  function mount(host, src, opts = {}) {
    for (const c of [...live]) if (!c.canvas.isConnected) c.destroy();

    const canvas = document.createElement("canvas");
    canvas.className = "pm-canvas";
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);

    const ctl = { canvas, fitAspect: 0.5, ready: null, destroy, snapshot, setModel };
    live.add(ctl);

    let gl = null;
    let model = null;
    let draws = [];
    let owned = []; // the buffers and textures of the model drawn now
    let prog = null;
    let loc = {};
    let yaw = Number(opts.yaw) || 0;
    let spin = 0; // radians per ms, after a drag
    let raf = 0;
    let last = 0;
    let intro = null;
    let dead = false;
    let ro = null;

    function destroy() {
      if (dead) return;
      dead = true;
      live.delete(ctl);
      cancelAnimationFrame(raf);
      ro?.disconnect();
      host.removeEventListener("click", eatClick, true);
      host.removeEventListener("keydown", onKey);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
      host.classList.remove("is-3d");
    }

    function setup() {
      gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false });
      if (!gl) throw new Error("no webgl");
      // A phone may drop the 3D when the app goes to the background: the
      // still picture comes back instead of an empty box.
      canvas.addEventListener("webglcontextlost", () => destroy());
      prog = gl.createProgram();
      gl.attachShader(prog, shader(gl, gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, shader(gl, gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      for (const a of ["aPos", "aNrm", "aUv", "aCol"]) loc[a] = gl.getAttribLocation(prog, a);
      for (const u of ["uModel", "uProj", "uBase", "uTex", "uHasTex", "uGloss"]) loc[u] = gl.getUniformLocation(prog, u);
      upload();
    }

    // The model's buffers and textures onto the card — again for a swap.
    function upload() {
      for (const o of owned) (o.tex ? gl.deleteTexture(o.tex) : gl.deleteBuffer(o));
      owned = [];
      const big = model.prims.some((p) => p.pos.length / 3 > 65535);
      if (big && !gl.getExtension("OES_element_index_uint")) throw new Error("no uint32 indices");

      const textures = new Map();
      for (const [k, img] of model.images) {
        if (!img) continue;
        const t = gl.createTexture();
        owned.push({ tex: t });
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        const pot = (v) => (v & (v - 1)) === 0;
        if (pot(img.width) && pot(img.height)) {
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        } else {
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        textures.set(k, t);
      }

      const fallback = hexColor(opts.color);
      const [cx, cy, cz] = model.center;
      draws = model.prims.map((p) => {
        const buf = (data) => {
          const b = gl.createBuffer();
          owned.push(b);
          gl.bindBuffer(gl.ARRAY_BUFFER, b);
          gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
          return b;
        };
        // Centred on the upright axis, so it turns on the spot.
        const pos = new Float32Array(p.pos.length);
        for (let i = 0; i < pos.length; i += 3) {
          pos[i] = p.pos[i] - cx;
          pos[i + 1] = p.pos[i + 1] - cy;
          pos[i + 2] = p.pos[i + 2] - cz;
        }
        const small = !big;
        const ib = gl.createBuffer();
        owned.push(ib);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, small ? new Uint16Array(p.idx) : p.idx, gl.STATIC_DRAW);
        const tex = p.uv && textures.get(p.imageIndex);
        return {
          pos: buf(pos),
          nrm: buf(p.nrm),
          uv: tex ? buf(p.uv) : null,
          col: p.col ? buf(p.col) : null,
          ib,
          count: p.idx.length,
          type: small ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT,
          tex,
          gloss: p.gloss || SOFT_GLOSS,
          base: p.factor
            ? // A texture or vertex colours carry the colour; a plain factor of
              // white with neither means "no colour" — the default shows then.
              !tex && !p.col && p.factor.slice(0, 3).every((v) => v === 1)
              ? fallback
              : p.factor
            : fallback,
        };
      });
    }

    function frame() {
      const { half, reach } = model;
      const t = Math.tan(FOV / 2);
      // Fits the height and, at any turn, the width.
      ctl.fitAspect = reach / half;
      const w = canvas.width, h = canvas.height;
      const aspect = w / h || 1;
      const dist = Math.max((half * PAD) / t, (reach * PAD) / (t * aspect)) + reach;
      return { dist, aspect, t };
    }

    function render() {
      if (dead || !gl) return;
      const { dist, aspect, t } = frame();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.useProgram(prog);
      const near = Math.max(0.001, dist - model.reach * 2 - model.half);
      const far = dist + model.reach * 2 + model.half;
      const f = 1 / t;
      gl.uniformMatrix4fv(loc.uProj, false, new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]));
      const c = Math.cos(yaw), s = Math.sin(yaw);
      gl.uniformMatrix4fv(loc.uModel, false, new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, -dist, 1]));
      gl.uniform1i(loc.uTex, 0);
      for (const d of draws) {
        const attr = (l, b, n) => {
          if (l < 0) return;
          if (b) {
            gl.bindBuffer(gl.ARRAY_BUFFER, b);
            gl.enableVertexAttribArray(l);
            gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0);
          } else {
            gl.disableVertexAttribArray(l);
          }
        };
        attr(loc.aPos, d.pos, 3);
        attr(loc.aNrm, d.nrm, 3);
        attr(loc.aUv, d.uv, 2);
        attr(loc.aCol, d.col, 4);
        if (!d.uv && loc.aUv >= 0) gl.vertexAttrib2f(loc.aUv, 0, 0);
        if (!d.col && loc.aCol >= 0) gl.vertexAttrib4f(loc.aCol, 1, 1, 1, 1);
        gl.uniform4fv(loc.uBase, d.base);
        gl.uniform2fv(loc.uGloss, d.gloss);
        gl.uniform1f(loc.uHasTex, d.tex ? 1 : 0);
        if (d.tex) {
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, d.tex);
        }
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, d.ib);
        gl.drawElements(gl.TRIANGLES, d.count, d.type, 0);
      }
    }

    function resize() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(r.width * dpr));
      const h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      render();
    }

    // Animation only while something moves: the first turn, a glide.
    function tick(now) {
      raf = 0;
      const dt = Math.min(48, now - (last || now));
      last = now;
      let more = false;
      if (intro) {
        const k = Math.min(1, (now - intro.start) / intro.ms);
        if (k > 0) yaw = intro.from + Math.PI * 2 * (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
        if (k >= 1) intro = null;
        else more = true;
      } else if (Math.abs(spin) > 0.00002 && !drag) {
        yaw += spin * dt;
        spin *= Math.pow(0.994, dt);
        more = true;
      }
      render();
      if (more) wake();
    }

    function wake() {
      if (!raf && !dead) {
        if (!last) last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }

    // A drag turns him; a tap that didn't move still reaches the host.
    let drag = null;
    let eatUntil = 0;

    function eatClick(e) {
      if (performance.now() < eatUntil) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    }

    canvas.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      intro = null;
      spin = 0;
      drag = { id: e.pointerId, x0: e.clientX, x: e.clientX, t: performance.now(), moved: false, v: 0 };
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const now = performance.now();
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(e.clientX - drag.x0) > 6) {
        drag.moved = true;
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
      }
      if (!drag.moved) return;
      const rad = (dx / Math.max(120, canvas.clientWidth)) * Math.PI * 1.6;
      yaw += rad;
      const dt = Math.max(1, now - drag.t);
      drag.v = drag.v * 0.6 + (rad / dt) * 0.4;
      drag.x = e.clientX;
      drag.t = now;
      render();
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.moved) {
        eatUntil = performance.now() + 400;
        spin = performance.now() - drag.t < 80 ? Math.max(-0.012, Math.min(0.012, drag.v)) : 0;
      }
      drag = null;
      last = 0;
      wake();
    };
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
    host.addEventListener("click", eatClick, true);

    function onKey(e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      intro = null;
      spin = 0;
      yaw += (e.key === "ArrowLeft" ? -1 : 1) * (Math.PI / 6);
      render();
    }
    host.addEventListener("keydown", onKey);

    function snapshot(type = "image/webp", quality = 0.9) {
      render();
      return canvas.toDataURL(type, quality);
    }

    // Another model in the same place and turn (an item swapped).
    function setModel(m) {
      ctl.ready
        .then(() => {
          if (dead || !gl) return;
          model = m;
          upload();
          render();
        })
        .catch(() => {});
    }

    ctl.ready = (typeof src === "string" ? load(src) : Promise.resolve(src)).then((m) => {
      if (dead) return ctl;
      model = m;
      setup();
      ro = new ResizeObserver(resize);
      ro.observe(canvas);
      resize();
      host.classList.add("is-3d");
      const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (opts.intro && !introShown && !calm) {
        introShown = true;
        intro = { start: performance.now() + 350, ms: 1600, from: yaw };
        wake();
      }
      opts.onReady?.(ctl);
      return ctl;
    });
    ctl.ready.catch(() => destroy());
    return ctl;
  }

  return { mount, load, bounds };
})();
