# Shrinks a 3D character .glb from the generator (e.g. 135 MB with editor
# extras + a 4096 PNG) for the site viewer (public/js/model-spin.js):
# drops extras, welds vertices, 2048 JPEG texture, uint16 UVs.
# Run: python -I scripts/shrink-level-model.py <in.glb> public/images/levels/level-N.glb 2048 84
# then: node scripts/capture-level-model.js public/images/levels/level-N.glb
# (also writes <out>.tex-preview.png next to the output - delete it)
"""Shrink a character .glb for the site's viewer: drop editor extras and
unused attributes, weld vertices, resize the colour texture to a JPEG."""
import io, json, struct, sys
import numpy as np
from PIL import Image

src, dst, tex_size, quality = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
data = open(src, "rb").read()
jlen = struct.unpack_from("<I", data, 12)[0]
gltf = json.loads(data[20:20 + jlen])
bin_off = 20 + jlen + 8
binbuf = data[bin_off:]

COMP = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}
SIZE = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}

def acc(i):
    a = gltf["accessors"][i]
    bv = gltf["bufferViews"][a["bufferView"]]
    n = SIZE[a["type"]]
    dt = np.dtype(COMP[a["componentType"]])
    start = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    stride = bv.get("byteStride", n * dt.itemsize)
    raw = np.frombuffer(binbuf, dtype=np.uint8, count=stride * (a["count"] - 1) + n * dt.itemsize, offset=start)
    out = np.lib.stride_tricks.as_strided(raw, shape=(a["count"], n * dt.itemsize), strides=(stride, 1))
    return np.ascontiguousarray(out).view(dt).reshape(a["count"], n)

assert len(gltf["meshes"]) == 1 and len(gltf["meshes"][0]["primitives"]) == 1
prim = gltf["meshes"][0]["primitives"][0]
pos = acc(prim["attributes"]["POSITION"])
nrm = acc(prim["attributes"]["NORMAL"])
uv = acc(prim["attributes"]["TEXCOORD_0"])
idx = acc(prim["indices"]).reshape(-1)

# Weld identical vertices (position + normal + uv).
allv = np.concatenate([pos, nrm, uv], axis=1).astype(np.float32)
uniq, inverse = np.unique(allv, axis=0, return_inverse=True)
inverse = inverse.reshape(-1)
new_idx = inverse[idx]
print("verts", len(allv), "->", len(uniq), "tris", len(idx) // 3)
pos2 = np.ascontiguousarray(uniq[:, 0:3])
nrm2 = np.ascontiguousarray(uniq[:, 3:6])
uv2 = np.ascontiguousarray(np.round(np.clip(uniq[:, 6:8], 0, 1) * 65535).astype(np.uint16))
itype = np.uint16 if len(uniq) < 65535 else np.uint32
new_idx = new_idx.astype(itype)

# Texture.
mat = gltf["materials"][0]
tex_i = mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]
img_i = gltf["textures"][tex_i]["source"]
ibv = gltf["bufferViews"][gltf["images"][img_i]["bufferView"]]
img = Image.open(io.BytesIO(binbuf[ibv.get("byteOffset", 0):ibv.get("byteOffset", 0) + ibv["byteLength"]]))
print("texture", img.size, img.mode)
img = img.convert("RGB").resize((tex_size, tex_size), Image.LANCZOS)
jb = io.BytesIO()
img.save(jb, "JPEG", quality=quality, optimize=True, progressive=False, subsampling=0)
jpg = jb.getvalue()
img.resize((512, 512)).save(dst + ".tex-preview.png")

# Pack.
blobs, views = [], []
def add(b, target=None, stride=None):
    off = sum(len(x) for x in blobs)
    pad = (-off) % 4
    if pad:
        blobs.append(b"\0" * pad)
        off += pad
    v = {"buffer": 0, "byteOffset": off, "byteLength": len(b)}
    if target: v["target"] = target
    if stride: v["byteStride"] = stride
    blobs.append(b)
    views.append(v)
    return len(views) - 1

bp = add(pos2.tobytes(), 34962)
bn = add(nrm2.tobytes(), 34962)
bu = add(uv2.tobytes(), 34962)
bi = add(new_idx.tobytes(), 34963)
bimg = add(jpg)
accessors = [
    {"bufferView": bp, "componentType": 5126, "count": len(pos2), "type": "VEC3", "min": pos2.min(0).tolist(), "max": pos2.max(0).tolist()},
    {"bufferView": bn, "componentType": 5126, "count": len(nrm2), "type": "VEC3"},
    {"bufferView": bu, "componentType": 5123, "normalized": True, "count": len(uv2), "type": "VEC2"},
    {"bufferView": bi, "componentType": 5123 if itype == np.uint16 else 5125, "count": len(new_idx), "type": "SCALAR"},
]
# Keep the node chain's transforms, nothing else.
def clean_node(n):
    out = {k: n[k] for k in ("matrix", "translation", "rotation", "scale", "children", "mesh") if k in n}
    return out
nodes = [clean_node(n) for n in gltf["nodes"]]
out = {
    "asset": {"version": "2.0", "generator": "pleyi shrink"},
    "scene": 0,
    "scenes": [{"nodes": gltf["scenes"][gltf.get("scene", 0)]["nodes"]}],
    "nodes": nodes,
    "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, "indices": 3, "material": 0, "mode": 4}]}],
    "materials": [{"pbrMetallicRoughness": {"metallicFactor": 0, "roughnessFactor": 1, "baseColorTexture": {"index": 0}}, "doubleSided": True}],
    "textures": [{"sampler": 0, "source": 0}],
    "samplers": [{"magFilter": 9729, "minFilter": 9987, "wrapS": 10497, "wrapT": 10497}],
    "images": [{"mimeType": "image/jpeg", "bufferView": bimg}],
    "accessors": accessors,
    "bufferViews": views,
}
body = b"".join(blobs)
body += b"\0" * ((-len(body)) % 4)
out["buffers"] = [{"byteLength": len(body)}]
js = json.dumps(out, separators=(",", ":")).encode()
js += b" " * ((-len(js)) % 4)
total = 12 + 8 + len(js) + 8 + len(body)
with open(dst, "wb") as f:
    f.write(struct.pack("<III", 0x46546C67, 2, total))
    f.write(struct.pack("<II", len(js), 0x4E4F534A)); f.write(js)
    f.write(struct.pack("<II", len(body), 0x004E4942)); f.write(body)
print("written", dst, total, "bytes; jpeg", len(jpg))
