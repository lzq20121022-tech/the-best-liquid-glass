// Repo integrity check — zero dependencies, runs in CI and locally.
//   node tools/check.mjs        (or: npm run check)
//
// Guards the things that silently rot in a repo with a generated artifact and six READMEs:
//   1. every JS file parses
//   2. dist/ and the skill copy are exactly what src/ + js/shaders.js produce (no stale build)
//   3. the version string agrees across package.json, src/ and dist/
//   4. every relative link and image in the READMEs and index.html resolves on disk
//   5. the demo's <script>/<link> references exist and the skill examples point at the bundled library
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const notes = [];
const fail = (msg) => problems.push(msg);
const rel = (p) => path.relative(root, p).split(path.sep).join('/');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

function walk(dir, out = []) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return out;
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (['node_modules', '.git', '.site', '.frames', '.frames-lib', '_maintenance'].includes(e.name)) continue;
      walk(p, out);
    } else out.push(p);
  }
  return out;
}

// ── 1. syntax ────────────────────────────────────────────────────────────────
const jsFiles = ['js', 'src', 'dist', 'tools', 'skills/liquid-glass/examples']
  .flatMap((d) => walk(d).filter((f) => /\.(m?js)$/.test(f)));

for (const f of jsFiles) {
  const abs = path.join(root, f);
  if (f.endsWith('.mjs')) {
    // `node --check` understands ESM; vm.Script does not.
    const r = spawnSync(process.execPath, ['--check', abs], { encoding: 'utf8' });
    if (r.status !== 0) fail(`syntax: ${f}\n${(r.stderr || r.stdout || '').trim()}`);
  } else {
    try {
      new vm.Script(fs.readFileSync(abs, 'utf8'), { filename: abs });
    } catch (e) {
      fail(`syntax: ${f}: ${e.message}`);
    }
  }
}
notes.push(`syntax: ${jsFiles.length} JS files parsed`);

// ── 2. build is reproducible ─────────────────────────────────────────────────
const SHADER_KEYS = ['vert', 'scene', 'down', 'glass'];
const built = (() => {
  const ctx = {};
  ctx.window = ctx;
  vm.createContext(ctx);
  try {
    vm.runInContext(read('js/shaders.js'), ctx);
  } catch (e) {
    fail(`js/shaders.js does not evaluate: ${e.message}`);
    return null;
  }
  const SH = ctx.LG && ctx.LG.SH;
  if (!SH) { fail('js/shaders.js did not define LG.SH'); return null; }
  const missing = SHADER_KEYS.filter((k) => typeof SH[k] !== 'string');
  if (missing.length) { fail(`js/shaders.js missing shaders: ${missing.join(', ')}`); return null; }
  const src = read('src/liquid-glass.src.js');
  if (!src.includes('/*__SHADERS__*/ null')) { fail('src/liquid-glass.src.js: /*__SHADERS__*/ placeholder not found'); return null; }
  return src.replace(
    '/*__SHADERS__*/ null',
    JSON.stringify({ vert: SH.vert, scene: SH.scene, down: SH.down, glass: SH.glass }),
  );
})();

if (built) {
  for (const dest of ['dist/liquid-glass.js', 'skills/liquid-glass/assets/liquid-glass.js']) {
    const abs = path.join(root, dest);
    if (!fs.existsSync(abs)) { fail(`${dest}: missing (run npm run build)`); continue; }
    const cur = fs.readFileSync(abs, 'utf8');
    if (cur !== built) {
      fail(`${dest}: stale build — run npm run build and commit the result`);
    }
  }
  if (!problems.some((p) => p.startsWith('dist/') || p.startsWith('skills/'))) {
    const kb = (Buffer.byteLength(built, 'utf8') / 1024).toFixed(1); // same metric build-lib.mjs prints
    notes.push(`build: dist/liquid-glass.js in sync (${kb} KB)`);
  }
}

// ── 3. version consistency ───────────────────────────────────────────────────
const pkg = JSON.parse(read('package.json'));
const lock = JSON.parse(read('package-lock.json'));
if (lock.version !== pkg.version || lock.packages?.['']?.version !== pkg.version) {
  fail('version: package-lock.json does not match package.json');
}
const srcVersion = (read('src/liquid-glass.src.js').match(/version:\s*'([^']+)'/) || [])[1];
const distVersion = fs.existsSync(path.join(root, 'dist/liquid-glass.js'))
  ? (read('dist/liquid-glass.js').match(/version:\s*'([^']+)'/) || [])[1]
  : undefined;
if (!srcVersion) fail('src/liquid-glass.src.js: no `version:` field found');
for (const [where, v] of [['src/liquid-glass.src.js', srcVersion], ['dist/liquid-glass.js', distVersion]]) {
  if (v && pkg.version !== v) fail(`version: package.json is ${pkg.version} but ${where} says ${v}`);
}
if (srcVersion && distVersion && srcVersion !== distVersion) {
  fail(`version: src says ${srcVersion} but dist says ${distVersion}`);
}
if (srcVersion && pkg.version === srcVersion && distVersion === srcVersion) {
  notes.push(`version: ${pkg.version} consistent across package.json, src, dist`);
}
if (!fs.existsSync(path.join(root, 'CHANGELOG.md'))) {
  fail('CHANGELOG.md: missing');
} else {
  const versions = [...read('CHANGELOG.md').matchAll(/^##\s+\[?v?(\d+\.\d+\.\d+)/gm)].map((m) => m[1]);
  if (!versions.length) fail('CHANGELOG.md: no version heading (## [x.y.z])');
  else if (versions[0] !== pkg.version) fail(`CHANGELOG.md: expected ${pkg.version} as newest release, got ${versions[0]}`);
  else notes.push(`changelog: ${versions.length} version(s), newest ${versions[0]}`);
}

// ── 4/5. links in READMEs and the demo page ──────────────────────────────────
const mdFiles = walk('.').filter((f) => /^README(\.[a-z]{2}(-[A-Z]{2})?)?\.md$/.test(path.basename(f)));
const broken = [];
let linkCount = 0;

const resolveTarget = (fromFile, target) => {
  let t = target.trim().replace(/^<|>$/g, '').split('#')[0].split('?')[0];
  if (!t || /^[a-z]+:/i.test(t) || t.startsWith('//')) return null; // external, anchor-only, mailto:
  try { t = decodeURI(t); } catch { /* keep raw */ }
  return path.normalize(path.join(path.dirname(path.join(root, fromFile)), t));
};

for (const file of mdFiles) {
  if (!read(file).includes('**' + pkg.version + '**')) fail(`version: ${file} does not mention the current build ${pkg.version}`);
  // Ignore fenced blocks and inline code: they contain example markup whose paths are not repo paths.
  const text = read(file).replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  const targets = [
    ...text.matchAll(/!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g),   // [text](target)
    ...text.matchAll(/<img\s[^>]*src="([^"]+)"/g),                    // <img src="…">
    ...text.matchAll(/<a\s[^>]*href="([^"]+)"/g),                     // <a href="…">
  ];
  for (const m of targets) {
    const abs = resolveTarget(file, m[1]);
    if (!abs) continue;
    linkCount++;
    if (!fs.existsSync(abs)) broken.push(`${file}: ${m[1]}`);
  }
}
for (const b of broken) fail(`broken link → ${b}`);
if (!broken.length) notes.push(`links: ${linkCount} relative links in ${mdFiles.length} READMEs resolve`);

const html = read('index.html');
const htmlRefs = [
  ...html.matchAll(/<script\s[^>]*src="([^"]+)"/g),
  ...html.matchAll(/<link\s[^>]*href="([^"]+)"/g),
];
for (const m of htmlRefs) {
  const abs = resolveTarget('index.html', m[1]);
  if (abs && !fs.existsSync(abs)) fail(`index.html references missing file: ${m[1]}`);
}
notes.push(`index.html: ${htmlRefs.length} asset references checked`);

// ── 6. skill packaging ───────────────────────────────────────────────────────
const skillExamples = walk('skills/liquid-glass/examples').filter((f) => f.endsWith('.html'));
let exampleRefs = 0;
for (const f of skillExamples) {
  const text = read(f);
  for (const [, code] of text.matchAll(/<script>([\s\S]*?)<\/script>/gi)) {
    try { new vm.Script(code, { filename: f }); }
    catch (e) { fail(`inline script: ${f}: ${e.message}`); }
  }
  for (const m of text.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const abs = resolveTarget(f, m[1]);
    if (!abs) continue;                     // "#", mailto:, https://…
    exampleRefs++;
    if (!fs.existsSync(abs)) fail(`${rel(path.join(root, f))}: broken reference (${m[1]})`);
  }
}
notes.push(`skill: ${skillExamples.length} example pages, ${exampleRefs} local references resolve`);

// ── report ───────────────────────────────────────────────────────────────────
for (const n of notes) console.log('ok   ' + n);
for (const p of problems) console.log('FAIL ' + p);
console.log(
  problems.length
    ? `\n${problems.length} problem(s) — ${notes.length} check group(s) passed`
    : `\nall checks passed (${notes.length} groups)`,
);
process.exit(problems.length ? 1 : 0);
