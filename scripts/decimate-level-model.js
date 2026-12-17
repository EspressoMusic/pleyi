// Simplifies a heavy 3D character .glb (e.g. Tripo: ~500k triangles, normal
// and ORM maps) for the site viewer (public/js/model-spin.js): keeps
// position, normal, uv and the colour texture, cuts to <targetTris>.
// Needs meshoptimizer (not a site dependency): npm install meshoptimizer@0.22
// in a temp folder, then MESHOPT=<that folder>/node_modules/meshoptimizer.
// Run: YAW=150 node scripts/decimate-level-model.js <in.glb> public/images/levels/level-N.glb 60000
// (YAW turns the front toward the camera; 180 = straight front for a Tripo model)
// then: node scripts/capture-level-model.js public/images/levels/level-N.glb
const fs = require("fs");
const path = require("path");
const { MeshoptSimplifier: S } = require(process.env.MESHOPT || "meshoptimizer");

const [src, dst, targetTris, texOverride] = process.argv.slice(2);
const b = fs.readFileSync(src);
const jlen = b.readUInt32LE(12);
const g = JSON.parse(b.slice(20, 20 + jlen).toString());
const binOff = 20 + jlen + 8;

function acc(i) {
  const a = g.accessors[i];
  const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
  const bv = g.bufferViews[a.bufferView];
  const start = binOff + (bv.byteOffset || 0) + (a.byteOffset || 0);
  const T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType];
  if (!T) throw new Error("unsupported component " + a.componentType);
  const stride = bv.byteStride || n * T.BYTES_PER_ELEMENT;
  if (stride !== n * T.BYTES_PER_ELEMENT) throw new Error("strided");
  const copy = Buffer.from(b.subarray(start, start + a.count * n * T.BYTES_PER_ELEMENT));
  return new T(copy.buffer, copy.byteOffset, a.count * n);
}

(async () => {
  await S.ready;
  S.useExperimentalFeatures = true;
  const p = g.meshes[0].primitives[0];
  const pos = acc(p.attributes.POSITION);
  const nrm = acc(p.attributes.NORMAL);
  const uv = acc(p.attributes.TEXCOORD_0);
  const idx = new Uint32Array(acc(p.indices));
  const vc = pos.length / 3;
  console.log("in: verts", vc, "tris", idx.length / 3);

  const attrs = new Float32Array(vc * 5);
  for (let i = 0; i < vc; i++) {
    attrs.set(nrm.subarray(i * 3, i * 3 + 3), i * 5);
    attrs.set(uv.subarray(i * 2, i * 2 + 2), i * 5 + 3);
  }
  const target = Math.floor(Number(targetTris)) * 3;
  const [out, err] = S.simplifyWithAttributes(idx, pos, 3, attrs, 5, [0.5, 0.5, 0.5, 1, 1], null, target, 0.05);
  console.log("simplified tris", out.length / 3, "error", err);

  // Keep only used vertices.
  const remap = new Int32Array(vc).fill(-1);
  let n = 0;
  for (let i = 0; i < out.length; i++) if (remap[out[i]] < 0) remap[out[i]] = n++;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Uint16Array(n * 2);
  for (let v = 0; v < vc; v++) {
    const r = remap[v];
    if (r < 0) continue;
    P.set(pos.subarray(v * 3, v * 3 + 3), r * 3);
    N.set(nrm.subarray(v * 3, v * 3 + 3), r * 3);
    U[r * 2] = Math.round(Math.min(1, Math.max(0, uv[v * 2])) * 65535);
    U[r * 2 + 1] = Math.round(Math.min(1, Math.max(0, uv[v * 2 + 1])) * 65535);
  }
  const I = n < 65535 ? new Uint16Array(out.length) : new Uint32Array(out.length);
  for (let i = 0; i < out.length; i++) I[i] = remap[out[i]];
  console.log("out verts", n);

  // Colour texture: the override file, or the original bytes.
  const mat = g.materials[p.material || 0];
  const img = g.images[g.textures[mat.pbrMetallicRoughness.baseColorTexture.index].source];
  let tex, mime;
  if (texOverride) {
    tex = fs.readFileSync(texOverride);
    mime = "image/jpeg";
  } else {
    const bv = g.bufferViews[img.bufferView];
    tex = b.subarray(binOff + (bv.byteOffset || 0), binOff + (bv.byteOffset || 0) + bv.byteLength);
    mime = img.mimeType;
  }

  const blobs = [], views = [];
  let off = 0;
  const add = (buf, target) => {
    const pad = (4 - (off % 4)) % 4;
    if (pad) { blobs.push(Buffer.alloc(pad)); off += pad; }
    const v = { buffer: 0, byteOffset: off, byteLength: buf.byteLength };
    if (target) v.target = target;
    blobs.push(Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength));
    off += buf.byteLength;
    views.push(v);
    return views.length - 1;
  };
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < P.length; i++) { min[i % 3] = Math.min(min[i % 3], P[i]); max[i % 3] = Math.max(max[i % 3], P[i]); }
  const bp = add(P, 34962), bn = add(N, 34962), bu = add(U, 34962), bi = add(I, 34963), bt = add(tex);
  const node = g.nodes[g.scenes[g.scene || 0].nodes[0]];
  const keep = {};
  for (const k of ["matrix", "translation", "rotation", "scale"]) if (node[k]) keep[k] = node[k];
  // YAW=<degrees>: turn the model round the upright axis (a wrapper node).
  const yaw = Number(process.env.YAW || 0) * Math.PI / 180;
  const gltf = {
    asset: { version: "2.0", generator: "pleyi decimate" },
    scene: 0,
    scenes: [{ nodes: [yaw ? 1 : 0] }],
    nodes: yaw ? [{ ...keep, mesh: 0 }, { rotation: [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)], children: [0] }] : [{ ...keep, mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 }, indices: 3, material: 0, mode: 4 }] }],
    materials: [{ pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 1, baseColorTexture: { index: 0 } }, doubleSided: true }],
    textures: [{ sampler: 0, source: 0 }],
    samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }],
    images: [{ mimeType: mime, bufferView: bt }],
    accessors: [
      { bufferView: bp, componentType: 5126, count: n, type: "VEC3", min, max },
      { bufferView: bn, componentType: 5126, count: n, type: "VEC3" },
      { bufferView: bu, componentType: 5123, normalized: true, count: n, type: "VEC2" },
      { bufferView: bi, componentType: n < 65535 ? 5123 : 5125, count: I.length, type: "SCALAR" },
    ],
    bufferViews: views,
  };
  let body = Buffer.concat(blobs);
  body = Buffer.concat([body, Buffer.alloc((4 - (body.length % 4)) % 4)]);
  gltf.buffers = [{ byteLength: body.length }];
  let js = Buffer.from(JSON.stringify(gltf));
  js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
  const head = Buffer.alloc(12);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + body.length, 8);
  const ch = (len, type) => { const c = Buffer.alloc(8); c.writeUInt32LE(len, 0); c.writeUInt32LE(type, 4); return c; };
  fs.writeFileSync(dst, Buffer.concat([head, ch(js.length, 0x4e4f534a), js, ch(body.length, 0x004e4942), body]));
  console.log("written", dst, fs.statSync(dst).size, "bytes; texture", tex.length, mime);
})().catch((e) => { console.error(e); process.exit(1); });
