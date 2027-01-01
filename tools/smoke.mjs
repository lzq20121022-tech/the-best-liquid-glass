// Headless smoke test: builds and serves .site, opens the demo and every skill example, and fails on
// uncaught errors, WebGL2 being unavailable, or a page that renders nothing.
//   node tools/smoke.mjs            (npm run smoke)
//   CHROME_PATH=/path/to/chrome node tools/smoke.mjs
//
// Needs the dev dependency (puppeteer-core) and a local Chrome/Chromium/Edge — it does not download one.
import './build-site.mjs';
import { checkLibrary, checkDemo } from './browser-checks.mjs';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, '.site');
const PORT = Number(process.env.SMOKE_PORT || 0);
const SHOTS = path.join(root, '_maintenance', 'smoke');

const PAGES = [
  { url: '/?lang=en', name: 'demo', wait: 900 },
  { url: '/index.html?lang=zh', name: 'demo-zh', wait: 1500, viewport: { width: 1024, height: 700 } },
  { url: '/?lang=zh', name: 'demo-mobile', wait: 900, viewport: { width: 390, height: 844, isMobile: true, hasTouch: true } },
  { url: '/skills/liquid-glass/examples/hero-webgl.html', name: 'ex-hero-webgl', wait: 1800 },
  { url: '/skills/liquid-glass/examples/navbar-dom.html', name: 'ex-navbar-dom', wait: 1200, canvas: false },
  { url: '/skills/liquid-glass/examples/drag.html', name: 'ex-drag', wait: 1500 },
  { url: '/skills/liquid-glass/examples/auto-tune.html', name: 'ex-auto-tune', wait: 1200 },
  { url: '/skills/liquid-glass/examples/apple-scenes.html', name: 'ex-apple-scenes', wait: 1800 },
];

function findChrome() {
  const fromEnv = process.env.CHROME_PATH;
  if (fromEnv) return fromEnv;
  const candidates = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    `${process.env.LOCALAPPDATA || ''}/Google/Chrome/Application/chrome.exe`,
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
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

// Pages starts a rule on every unindented path, even without a blank line.
const headerRules = [];
for (const line of fs.readFileSync(path.join(site, '_headers'), 'utf8').split(/\r?\n/)) {
  if (line.startsWith('/')) {
    headerRules.push({ pattern: line.trim(), headers: {} });
  } else if (line.trim() && !line.startsWith('#')) {
    const i = line.indexOf(':');
    if (i < 1 || !headerRules.length) throw new Error('Bad _headers line: ' + line);
    headerRules.at(-1).headers[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
}

function headersFor(pathname) {
  const out = {};
  for (const r of headerRules) {
    const hit = r.pattern.endsWith('*') ? pathname.startsWith(r.pattern.slice(0, -1)) : pathname === r.pattern;
    if (hit) {
      for (const [key, value] of Object.entries(r.headers)) {
        out[key] = out[key] ? out[key] + ', ' + value : value;
      }
    }
  }
  return out;
}

for (const file of ['/dist/liquid-glass.js', '/skills/liquid-glass/assets/liquid-glass.js']) {
  const h = headersFor(file);
  if (h['cross-origin-resource-policy'] !== 'cross-origin' || h['access-control-allow-origin'] !== '*') {
    throw new Error('Unexpected library headers for ' + file);
  }
}
for (const page of PAGES) {
  const policy = headersFor(new URL(page.url, 'http://localhost').pathname)['content-security-policy'];
  if (!policy || policy.includes("script-src 'self' 'unsafe-inline'") !== page.name.startsWith('ex-')) {
    throw new Error('Unexpected script policy for ' + page.url);
  }
  const pathname = new URL(page.url, 'http://localhost').pathname;
  const html = fs.readFileSync(path.join(site, pathname === '/' ? 'index.html' : pathname), 'utf8');
  const assets = [...html.matchAll(/\b(?:src|href)="([^"]+\.(?:js|css)(?:\?[^"]*)?)"/g)];
  if (!assets.length || assets.some(([, url]) => !/\?v=[a-f0-9]{12}$/.test(url))) {
    throw new Error('Missing asset version in ' + page.url);
  }
}

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const rel = pathname.replace(/^\/+/, '') || 'index.html';
  const abs = path.join(site, rel);
  if (!abs.startsWith(site + path.sep) || !fs.existsSync(abs) || fs.statSync(abs).isDirectory()) {
    res.writeHead(404).end('not found');
    return;
  }
  const headers = { 'Content-Type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream' };
  Object.assign(headers, headersFor(pathname));
  res.writeHead(200, headers);
  fs.createReadStream(abs).pipe(res);
});

const failures = [];
const note = (m) => console.log('ok   ' + m);

const chromePath = findChrome();
if (!chromePath) throw new Error('No Chrome/Chromium found — set CHROME_PATH');
const puppeteer = (await import('puppeteer-core')).default;
fs.mkdirSync(SHOTS, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: chromePath,
  headless: true,
  args: [...(process.env.CI && process.platform === 'linux' ? ['--no-sandbox'] : []), '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--hide-scrollbars', '--mute-audio'],
});

try {
  await new Promise((resolve, reject) => server.once('error', reject).listen(PORT, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  console.log('Serving .site with production headers at ' + base);
  await checkLibrary(browser, base, note);
  await checkDemo(browser, base, note);
  for (const page of PAGES) {
    const tab = await browser.newPage();
    await tab.setViewport(page.viewport || { width: 1280, height: 800 });
    const errors = [];
    tab.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    tab.on('console', (m) => {
      if (m.type() !== 'error') return;
      errors.push('console: ' + m.text());
    });
    tab.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));
    await tab.goto(base + page.url, { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise((r) => setTimeout(r, page.wait));
    const info = await tab.evaluate(() => {
      const canvas = document.querySelector('canvas#gl,canvas.lg-canvas');
      const gl = canvas && canvas.getContext('webgl2');
      const err = document.getElementById('err');
      return {
        webgl2: !!gl && !gl.isContextLost() && gl.getError() === gl.NO_ERROR && canvas.clientWidth > 1 && canvas.clientHeight > 1,
        dom: !!document.querySelector('header.lg-glass') && !!document.querySelector('svg filter'),
        mobile: navigator.maxTouchPoints > 0,
        lang: document.documentElement.lang,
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
    const before = failures.length;
    if (page.canvas !== false && !info.webgl2) failures.push(label + ': no healthy WebGL2 renderer');
    if (page.canvas === false && !info.dom) failures.push(label + ': missing DOM glass filter');
    if (page.name === 'demo-mobile' && !info.mobile) failures.push(label + ': touch emulation disabled');
    if (page.name.startsWith('demo') && info.lang !== (page.name === 'demo' ? 'en' : 'zh-CN')) failures.push(label + ': wrong language');
    if (info.errorBox) failures.push(`${label}: page error box visible → ${info.errorBox}`);
    if (page.canvas !== false && info.canvasCount === 0) failures.push(`${label}: no <canvas> in the page`);
    if (info.textLength < 20) failures.push(`${label}: page body has almost no text (${info.textLength} chars) — did it render?`);
    for (const e of errors) failures.push(`${label}: ${e}`);
    if (failures.length === before) {
      note(`${label} — ${info.canvasCount} canvas, title "${info.title.slice(0, 40)}", ${info.renderer || 'SVG'}`);
    }
  }
} finally {
  await browser.close();
  server.close();
}

for (const f of failures) console.log('FAIL ' + f);
console.log(failures.length ? `\n${failures.length} smoke failure(s)` : '\nsmoke test passed');
process.exit(failures.length ? 1 : 0);
