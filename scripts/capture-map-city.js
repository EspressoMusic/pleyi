/* Paints the city pictures behind the progress map's stages (progress-road.css,
   .pr-zone::before): 8 parts of the PAT city (road-city.js) — houses, the
   downtown's cafés and shops — with cars on their roads, saved as
   public/images/map-city/city-<n>.webp (1200×576).

   Run: node scripts/capture-map-city.js  (no server needed)
   Then bump the ?v= of the pictures in public/css/progress-road.css.

   Uses the installed Chrome over the DevTools protocol (no extra packages). */

const { spawn } = require("child_process");
const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");
const WebSocket = require("ws");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "public", "images", "map-city");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const W = 1000;
const H = 480;
const DPR = 1.2;
const ZOOM = 0.6;
const QUALITY = 55;
const CARS = 16;

// The camera of each picture (PAT tiles), in the stages' order: houses and
// downtown by turns.
const CAMS = [
  [0, 10],
  [43, 57],
  [18, -9],
  [22, 40],
  [-8, 62],
  [60, 40],
  [80, 60],
  [52, 63],
];

const toUrl = (file) => "file:///" + file.split(path.sep).join("/");

// Cars on the city's roads round (cx, cy): two lanes on every straight bit
// of street, never on a crossing, never two too close (seeded, so a picture
// comes out the same every run).
const CARS_JS = `
window.carsAround = function (cx, cy, r, seed, count) {
  let s = Math.abs(seed) % 2147483646 + 1;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const road = RoadCity.isRoad;
  const spots = [];
  for (let x = Math.floor(cx - r); x <= cx + r; x++)
    for (let y = Math.floor(cy - r); y <= cy + r; y++) {
      if (!road(x, y)) continue;
      if (road(x, y + 1) && !road(x, y - 1) && !road(x, y + 2) && !road(x - 2, y - 1) && !road(x + 2, y - 1) && !road(x - 2, y + 2) && !road(x + 2, y + 2))
        spots.push({ x: x + 0.5, y: y + 0.5, h: 2 }, { x: x + 0.5, y: y + 1.5, h: 0 });
      if (road(x + 1, y) && !road(x - 1, y) && !road(x + 2, y) && !road(x - 1, y - 2) && !road(x - 1, y + 2) && !road(x + 2, y - 2) && !road(x + 2, y + 2))
        spots.push({ x: x + 0.5, y: y + 0.5, h: 1 }, { x: x + 1.5, y: y + 0.5, h: 3 });
    }
  const cars = [];
  for (let tries = 0; cars.length < count && spots.length && tries < 500; tries++) {
    const p = spots[Math.floor(rnd() * spots.length)];
    if (cars.some((c) => Math.hypot(c.x - p.x, c.y - p.y) < 3.2)) continue;
    cars.push({ type: "car", x: p.x, y: p.y, h: p.h, look: Math.floor(rnd() * RoadCity.CAR_LOOKS) });
  }
  return cars;
};`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getJSON(url) {
  return new Promise((resolve, reject) =>
    http
      .get(url, (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () => resolve(JSON.parse(body)));
      })
      .on("error", reject)
  );
}

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "map-city-"));
  const page = path.join(tmp, "city.html");
  fs.writeFileSync(path.join(tmp, "cars.js"), CARS_JS);
  fs.writeFileSync(
    page,
    `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0}canvas{display:block;width:100vw;height:100vh}</style></head>
     <body><canvas id="c"></canvas><script src="${toUrl(path.join(ROOT, "public", "js", "road-city.js"))}"></script><script src="cars.js"></script></body></html>`
  );

  const port = 9300 + Math.floor(Math.random() * 500);
  const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, "--no-first-run", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", `--user-data-dir=${path.join(tmp, "chrome")}`, "about:blank"], { stdio: "ignore" });
  try {
    let targets;
    for (let i = 0; i < 40 && !targets; i++) {
      targets = await getJSON(`http://127.0.0.1:${port}/json`).catch(() => sleep(250));
    }
    const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
    await new Promise((resolve) => ws.on("open", resolve));
    let id = 0;
    const pending = new Map();
    ws.on("message", (m) => {
      const msg = JSON.parse(m);
      if (pending.has(msg.id)) pending.get(msg.id)(msg.result || msg.error);
      pending.delete(msg.id);
    });
    const send = (method, params = {}) => new Promise((resolve) => { pending.set(++id, resolve); ws.send(JSON.stringify({ id, method, params })); });
    const js = async (expression) => {
      const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };

    fs.mkdirSync(OUT, { recursive: true });
    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: DPR, mobile: false });
    await send("Page.navigate", { url: toUrl(page) });
    await sleep(1500);
    await js(`window.S = new RoadCity.Scene(document.getElementById("c")); 1`);
    for (const [n, [x, y]] of CAMS.entries()) {
      await js(`S.cam = { x: ${x}, y: ${y}, zoom: ${ZOOM} }; S.draw(0, carsAround(${x}, ${y}, 20, ${x * 131 + y * 7 + 11}, ${CARS})); 1`);
      await sleep(150);
      const { data } = await send("Page.captureScreenshot", { format: "webp", quality: QUALITY });
      fs.writeFileSync(path.join(OUT, `city-${n + 1}.webp`), Buffer.from(data, "base64"));
      console.log("saved", `city-${n + 1}.webp`);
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

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
