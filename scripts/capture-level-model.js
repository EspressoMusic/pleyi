/* The still picture of a level's 3D character (student-level.js `art`):
   draws the .glb with the site's own viewer (public/js/model-spin.js),
   facing front, and saves it as a see-through .webp of the same framing —
   it shows while the model loads, in the levels window, and where there's
   no WebGL.

   Run: node scripts/capture-level-model.js public/images/levels/level-1.glb
   (no server needed; saves level-1.webp next to the .glb)
   Then bump the ?v= of the level files in public/js/student-level.js.

   node scripts/capture-level-model.js rider — every built character
   (public/js/rider-3d.js CHARS: the rider, the skater…) in his default
   items, each at his own turn, saved as public/images/rider/<id>.webp;
   then bump charArt's ?v= in public/js/student-portal.js.

   Uses the installed Chrome over the DevTools protocol (no extra packages). */

const { spawn } = require("child_process");
const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");
const WebSocket = require("ws");

const ROOT = path.join(__dirname, "..");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const HEIGHT = 720; // px of the picture
const QUALITY = 0.86;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const toUrl = (file) => "file:///" + file.split(path.sep).join("/");
const getJSON = (url) =>
  new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        let s = "";
        res.on("data", (d) => (s += d));
        res.on("end", () => {
          try {
            resolve(JSON.parse(s));
          } catch (e) {
            reject(e);
          }
        });
      })
      .on("error", reject);
  });

async function main() {
  const rider = process.argv[2] === "rider";
  const glb = rider ? null : path.resolve(process.argv[2] || path.join(ROOT, "public", "images", "levels", "level-1.glb"));
  const outDir = path.join(ROOT, "public", "images", "rider");
  const out = rider ? outDir : glb.replace(/\.glb$/i, ".webp");
  fs.mkdirSync(rider ? outDir : path.dirname(out), { recursive: true });
  const riderScript = rider ? `<script src="${toUrl(path.join(ROOT, "public", "js", "rider-3d.js"))}"></script>` : "";
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "level-model-"));
  const page = path.join(tmp, "model.html");
  fs.writeFileSync(
    page,
    `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:transparent}#h{position:relative;height:${HEIGHT}px;width:${HEIGHT}px}.pm-canvas{position:absolute;inset:0;width:100%;height:100%}</style></head>
     <body><div id="h"></div><script src="${toUrl(path.join(ROOT, "public", "js", "model-spin.js"))}"></script>${riderScript}</body></html>`
  );

  const port = 9300 + Math.floor(Math.random() * 500);
  const chrome = spawn(
    CHROME,
    ["--headless=new", `--remote-debugging-port=${port}`, "--no-first-run", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars", "--allow-file-access-from-files", `--user-data-dir=${path.join(tmp, "chrome")}`, "about:blank"],
    { stdio: "ignore" }
  );
  try {
    let targets;
    for (let i = 0; i < 40 && !targets; i++) targets = await getJSON(`http://127.0.0.1:${port}/json`).catch(() => sleep(250));
    const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
    await new Promise((resolve) => ws.on("open", resolve));
    let id = 0;
    const pending = new Map();
    ws.on("message", (m) => {
      const msg = JSON.parse(m);
      if (pending.has(msg.id)) pending.get(msg.id)(msg.result || msg.error);
      pending.delete(msg.id);
    });
    const send = (method, params = {}) =>
      new Promise((resolve) => {
        pending.set(++id, resolve);
        ws.send(JSON.stringify({ id, method, params }));
      });
    const js = async (expression) => {
      const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };

    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: HEIGHT * 2, height: HEIGHT + 40, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url: toUrl(page) });
    await sleep(1200);
    const shoot = async (src, opts) =>
      js(`(async () => {
      const h = document.getElementById("h");
      h.innerHTML = "";
      h.style.width = "${HEIGHT}px";
      const c = PleyiModel.mount(h, ${src}, ${opts});
      await c.ready;
      if (!h.classList.contains("is-3d")) throw new Error("the model did not draw");
      h.style.width = Math.round(${HEIGHT} * c.fitAspect) + "px";
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const url = c.snapshot("image/webp", ${QUALITY});
      c.destroy();
      return url;
    })()`);
    const save = (file, url) => {
      fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
      console.log("saved", path.relative(ROOT, file), fs.statSync(file).size, "bytes");
    };
    if (rider) {
      const ids = await js("PleyiRider.CHARS.map((c) => c.id)");
      for (const id of ids) {
        const o = JSON.stringify({ char: id });
        save(path.join(outDir, id + ".webp"), await shoot(`PleyiRider.build(${o})`, `{ yaw: PleyiRider.view(${o}).yaw }`));
      }
    } else {
      // A data: address, since a file:// page can't fetch() the file.
      save(out, await shoot(JSON.stringify("data:application/octet-stream;base64," + fs.readFileSync(glb).toString("base64")), "{}"));
    }
    ws.close();
  } finally {
    chrome.kill();
    await sleep(1500);
    try {
      fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
    } catch {
      // Chrome may still hold a file of its profile; the temp folder is left.
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
