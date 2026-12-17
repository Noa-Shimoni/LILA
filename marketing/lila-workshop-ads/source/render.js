const { spawn } = require("child_process");
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9333;
const root = path.resolve(__dirname, "..");
const html = path.join(__dirname, "render.html").replace(/\\/g, "/");
const fileUrl = "file:///" + html;

const jobs = [
  ["1", "square", 1080, "01-lila-original-1080x1080.png"],
  ["1", "portrait", 1350, "01-lila-original-1080x1350.png"],
  ["1", "story", 1920, "01-lila-original-1080x1920.png"],
  ["2", "square", 1080, "02-connection-1080x1080.png"],
  ["2", "portrait", 1350, "02-connection-1080x1350.png"],
  ["2", "story", 1920, "02-connection-1080x1920.png"],
  ["3", "square", 1080, "03-knowledge-1080x1080.png"],
  ["3", "portrait", 1350, "03-knowledge-1080x1350.png"],
  ["3", "story", 1920, "03-knowledge-1080x1920.png"],
  ["4", "square", 1080, "04-experience-1080x1080.png"],
  ["4", "portrait", 1350, "04-experience-1080x1350.png"],
  ["4", "story", 1920, "04-experience-1080x1920.png"],
  ["5", "square", 1080, "05-minimal-1080x1080.png"],
  ["5", "portrait", 1350, "05-minimal-1080x1350.png"],
  ["5", "story", 1920, "05-minimal-1080x1920.png"],
  ["6", "portrait", 1350, "06-being-there-1080x1350.png"],
  ["7", "portrait", 1350, "07-how-to-start-1080x1350.png"],
];

function get(url) {
  return new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        let data = "";
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () => resolve(data));
      })
      .on("error", reject);
  });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.waits = [];
    ws.addEventListener("message", (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result || {});
        return;
      }
      if (msg.method) {
        this.waits
          .filter((wait) => wait.method === msg.method)
          .forEach((wait) => wait.resolve(msg.params));
      }
    });
  }

  send(method, params = {}, timeout = 20000) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error("timeout " + method));
      }, timeout);
      this.pending.set(id, {
        resolve: (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        reject: (error) => {
          clearTimeout(timer);
          reject(error);
        },
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  wait(method, timeout = 20000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("timeout event " + method)), timeout);
      this.waits.push({
        method,
        resolve: (params) => {
          clearTimeout(timer);
          resolve(params);
        },
      });
    });
  }
}

async function main() {
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), "lila-ads-"));
  const proc = spawn(
    chrome,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--remote-debugging-port=" + port,
      "--user-data-dir=" + userData,
      "--no-first-run",
      "--disable-extensions",
      "--allow-file-access-from-files",
      "about:blank",
    ],
    { stdio: "ignore" },
  );

  try {
    let version = "";
    for (let i = 0; i < 40; i += 1) {
      try {
        version = await get("http://127.0.0.1:" + port + "/json/version");
        break;
      } catch {
        await sleep(250);
      }
    }
    if (!version) throw new Error("Chrome debugging port did not open");

    const list = JSON.parse(await get("http://127.0.0.1:" + port + "/json/list"));
    const page = list.find((item) => item.type === "page");
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener("open", resolve);
      ws.addEventListener("error", reject);
    });
    const cdp = new Cdp(ws);
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");

    const only = process.argv[2];
    const queue = only ? jobs.filter((job) => job[3].includes(only)) : jobs;

    for (const [id, format, height, filename] of queue) {
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: 1080,
        height,
        deviceScaleFactor: 1,
        mobile: false,
      });
      const loaded = cdp.wait("Page.loadEventFired");
      await cdp.send("Page.navigate", {
        url: fileUrl + "?ad=" + id + "&format=" + format,
      });
      await loaded;
      await cdp.send("Runtime.evaluate", {
        expression: `Promise.all([
          document.fonts.ready,
          ...[...document.images].map((img) => img.decode ? img.decode().catch(() => {}) : Promise.resolve())
        ]).then(() => new Promise((resolve) => setTimeout(resolve, 40)))`,
        awaitPromise: true,
        returnByValue: true,
      });
      const shot = await cdp.send("Page.captureScreenshot", {
        format: "png",
        fromSurface: true,
        captureBeyondViewport: false,
      });
      const out = path.join(root, filename);
      fs.writeFileSync(out, Buffer.from(shot.data, "base64"));
      const bytes = fs.statSync(out).size;
      console.log(filename, bytes);
    }

    ws.close();
  } finally {
    proc.kill();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
