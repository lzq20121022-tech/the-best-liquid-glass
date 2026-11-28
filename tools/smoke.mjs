// Headless smoke test: serves the repo, opens the demo and every skill example, and fails on
// uncaught errors, WebGL2 being unavailable, or a page that renders nothing.
//   node tools/smoke.mjs            (npm run smoke)
//   CHROME_PATH=/path/to/chrome node tools/smoke.mjs
//
// Needs the dev dependency (puppeteer-core) and a local Chrome/Chromium/Edge — it does not download one.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.SMOKE_PORT || 5392);
const SHOTS = path.join(root, '_maintenance', 'smoke');

const PAGES = [
  { url: '/index.html', name: 'demo', wait: 2500 },
  { url: '/index.html?lang=zh', name: 'demo-zh', wait: 1500, viewport: { width: 1024, height: 700 } },
  { url: '/index.html', name: 'demo-mobile', wait: 2000, viewport: { width: 390, height: 844 }, mobile: true },
  { url: '/skills/liquid-glass/examples/hero-webgl.html', name: 'ex-hero-webgl', wait: 1800 },
  { url: '/skills/liquid-glass/examples/navbar-dom.html', name: 'ex-navbar-dom', wait: 1200, canvas: false },
  { url: '/skills/liquid-glass/examples/drag.html', name: 'ex-drag', wait: 1500 },
  { url: '/skills/liquid-glass/examples/auto-tune.html', name: 'ex-auto-tune', wait: 1200 },
  { url: '/skills/liquid-glass/examples/apple-scenes.html', name: 'ex-apple-scenes', wait: 1800 },
];

function findChrome() {
  const fromEnv = process.env.CHROME_PATH;
  if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
  const candidates = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    `${process.env.LOCALAPPDATA || ''}/Google/Chrome/Application/chrome.exe`,
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  return candidates.find((p) => p && fs.existsSync(p));
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.mp4': 'video/mp4', '.svg': 'image/svg+xml', '.md': 'text/markdown; charset=utf-8',
};

// Serve every page under the same response headers that tools/build-site.mjs ships (parsed from .site/_headers),
// so a Content-Security-Policy that breaks a page fails here instead of in production. No .site/ build → dev serve.
const headerRules = (() => {
  const f = path.join(root, '.site', '_headers');
  if (!fs.existsSync(f)) return [];
  return fs.readFileSync(f, 'utf8')
    .split(/\r?\n\s*\r?\n/)
    .map((block) => {
      const lines = block.split(/\r?\n/).filter((l) => l.trim());
      if (!lines.length || !/^\//.test(lines[0].trim())) return null;
      const headers = {};
      for (const l of lines.slice(1)) {
        const i = l.indexOf(':');
        if (i > 0) headers[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim();
      }
      return { pattern: lines[0].trim(), headers };
    })
    .filter(Boolean);
})();

function headersFor(pathname) {
  const out = {};
  for (const r of headerRules) {
    const hit = r.pattern.endsWith('*') ? pathname.startsWith(r.pattern.slice(0, -1)) : pathname === r.pattern;
    if (hit) Object.assign(out, r.headers);
  }
  return out;
}

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const rel = pathname.replace(/^\/+/, '') || 'index.html';
  const abs = path.join(root, rel);
  if (!abs.startsWith(root) || !fs.existsSync(abs) || fs.statSync(abs).isDirectory()) {
    res.writeHead(404).end('not found');
    return;
  }
  const headers = { 'Content-Type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream' };
  Object.assign(headers, headersFor(pathname === '/' ? '/' : pathname));
  // A browser only enforces CSP on documents; keep it off scripts/styles so the test stays readable.
  if (!/\.html?$/i.test(abs) && pathname !== '/') delete headers['content-security-policy'];
  res.writeHead(200, headers);
  fs.createReadStream(abs).pipe(res);
});

const failures = [];
const note = (m) => console.log('ok   ' + m);

const chromePath = findChrome();
if (!chromePath) {
  console.log('skip: no Chrome/Chromium found — set CHROME_PATH to run the smoke test');
  process.exit(0);
}
let puppeteer;
try {
  puppeteer = (await import('puppeteer-core')).default;
} catch {
  console.log('skip: puppeteer-core is not installed — run npm install');
  process.exit(0);
}

await new Promise((r) => server.listen(PORT, r));
if (headerRules.some((r) => r.headers['content-security-policy'])) {
  console.log('note: serving every page with the production headers from .site/_headers (CSP included)');
}
const base = `http://127.0.0.1:${PORT}`;
fs.mkdirSync(SHOTS, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: chromePath,
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--hide-scrollbars', '--mute-audio'],
});

try {
  for (const page of PAGES) {
    const tab = await browser.newPage();
    await tab.setViewport(page.viewport || { width: 1280, height: 800, isMobile: !!page.mobile, hasTouch: !!page.mobile });
    const errors = [];
    tab.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    tab.on('console', (m) => {
      if (m.type() !== 'error') return;
      const t = m.text();
      // picsum.photos is a live third-party sample image; offline runs log a network error, not a code bug.
      if (/picsum\.photos|net::ERR_/i.test(t)) return;
      errors.push('console: ' + t);
    });
    tab.on('requestfailed', (r) => {
      if (/picsum\.photos/i.test(r.url())) return;
      errors.push(`requestfailed: ${r.url()}`);
    });

    await tab.goto(base + page.url, { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise((r) => setTimeout(r, page.wait));
    const info = await tab.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      const err = document.getElementById('err');
      return {
        webgl2: !!gl,
        renderer: gl ? gl.getParameter(gl.RENDERER) : null,
        errorBox: err && !err.hidden ? (err.textContent || '').trim().slice(0, 160) : '',
        canvasCount: document.querySelectorAll('canvas').length,
        textLength: (document.body.innerText || '').trim().length,
        title: document.title,
      };
    });
    await tab.screenshot({ path: path.join(SHOTS, page.name + '.png') });
    await tab.close();

    const label = `${page.name} (${page.url})`;
    if (!info.webgl2) failures.push(`${label}: no WebGL2 context (Chrome may need --enable-unsafe-swiftshader)`);
    if (info.errorBox) failures.push(`${label}: page error box visible → ${info.errorBox}`);
    if (page.canvas !== false && info.canvasCount === 0) failures.push(`${label}: no <canvas> in the page`);
    if (info.textLength < 20) failures.push(`${label}: page body has almost no text (${info.textLength} chars) — did it render?`);
    for (const e of errors) failures.push(`${label}: ${e}`);
    if (!errors.length && !info.errorBox && info.textLength >= 20) {
      note(`${label} — ${info.canvasCount} canvas, title "${info.title.slice(0, 40)}", webgl2 ${info.renderer || 'yes'}`);
    }
  }
} finally {
  await browser.close();
  server.close();
}

for (const f of failures) console.log('FAIL ' + f);
console.log(failures.length ? `\n${failures.length} smoke failure(s)` : '\nsmoke test passed');
process.exit(failures.length ? 1 : 0);
