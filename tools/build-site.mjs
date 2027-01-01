// Collects the files the live demo needs into .site/ (for Cloudflare Pages or any static host).
//   node tools/build-site.mjs && npx wrangler pages deploy .site --project-name the-best-liquid-glass
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, '.site');

const REQUIRED = ['index.html', 'style.css', 'js', 'dist', 'skills/liquid-glass', 'LICENSE', 'favicon.svg', 'docs/media/poster.jpg'];
const missing = REQUIRED.filter((rel) => !fs.existsSync(path.join(root, rel)));
if (missing.length) {
  console.error('build-site: missing inputs: ' + missing.join(', '));
  process.exit(1);
}

fs.rmSync(out, { recursive: true, force: true });
const copy = (rel) => {
  const src = path.join(root, rel), dst = path.join(out, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.cpSync(src, dst, { recursive: true });
};
REQUIRED.forEach(copy);

// A custom domain can keep the old script in its edge cache after a Pages
// deployment. Only change references in the built HTML, keeping the original
// asset paths available to people embedding the library directly.
const examples = 'skills/liquid-glass/examples';
const pages = ['index.html', ...fs.readdirSync(path.join(out, examples))
  .filter((name) => name.endsWith('.html')).map((name) => examples + '/' + name)];
for (const page of pages) {
  const file = path.join(out, page);
  const html = fs.readFileSync(file, 'utf8').replace(/\b(src|href)="([\w./-]+\.(?:js|css))"/g, (_, attr, rel) => {
    const asset = path.resolve(path.dirname(file), rel);
    if (!asset.startsWith(out + path.sep)) throw new Error('Asset outside site: ' + rel);
    const hash = createHash('sha256').update(fs.readFileSync(asset)).digest('hex').slice(0, 12);
    return `${attr}="${rel}?v=${hash}"`;
  });
  fs.writeFileSync(file, html);
}

// Picsum redirects image requests to its CDN. The bundled example photo also works offline.
const CSP = [
  "default-src 'self'",
  // Cloudflare Web Analytics injects the beacon on the custom domain only.
  // Automatic reporting uses the same-origin /cdn-cgi/rum endpoint.
  "script-src 'self' https://static.cloudflareinsights.com/beacon.min.js https://static.cloudflareinsights.com/beacon.min.js/",
  // The engine sets inline style attributes on the elements it manages (transform, opacity, custom properties).
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://picsum.photos https://fastly.picsum.photos",
  "media-src 'self' blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'self'",
  'upgrade-insecure-requests',
].join('; ');

// The skill examples are single-file teaching pages with their scene setup in an inline <script>.
// They get their own policy instead of relaxing the demo's: same origins, inline script allowed.
const CSP_EXAMPLES = CSP.replace("script-src 'self'", "script-src 'self' 'unsafe-inline'").replace(
  "form-action 'none'", "form-action 'self'",
);

fs.writeFileSync(path.join(out, '_headers'), [
  // Exactly one rule per document path sets Content-Security-Policy, so the result does not depend on
  // how a host merges overlapping rules for the same header name.
  '/*',
  '  X-Content-Type-Options: nosniff',
  '  Referrer-Policy: strict-origin-when-cross-origin',
  '  X-Frame-Options: SAMEORIGIN',
  '  Cross-Origin-Opener-Policy: same-origin',
  '  Strict-Transport-Security: max-age=31536000; includeSubDomains',
  // gyroscope/accelerometer drive the phone highlight, so they stay available to the page itself
  '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), midi=(), serial=(), hid=(), accelerometer=(self), gyroscope=(self), magnetometer=(self)',
  '',
  '/',
  `  Content-Security-Policy: ${CSP}`,
  '  Cross-Origin-Resource-Policy: same-origin',
  '  Cache-Control: public, max-age=0, must-revalidate',
  '',
  '/index.html',
  `  Content-Security-Policy: ${CSP}`,
  '  Cross-Origin-Resource-Policy: same-origin',
  '  Cache-Control: public, max-age=0, must-revalidate',
  '',
  '/style.css',
  '  Cross-Origin-Resource-Policy: same-origin',
  '  Cache-Control: public, max-age=300, must-revalidate',
  '/js/*',
  '  Cross-Origin-Resource-Policy: same-origin',
  '  Cache-Control: public, max-age=300, must-revalidate',
  '/dist/*',
  '  Access-Control-Allow-Origin: *',
  '  Cross-Origin-Resource-Policy: cross-origin',
  '  Cache-Control: public, max-age=0, must-revalidate',
  '/skills/liquid-glass/assets/*',
  '  Access-Control-Allow-Origin: *',
  '  Cross-Origin-Resource-Policy: cross-origin',
  '  Cache-Control: public, max-age=0, must-revalidate',
  '/skills/liquid-glass/examples/*',
  `  Content-Security-Policy: ${CSP_EXAMPLES}`,
  '  Cross-Origin-Resource-Policy: same-site',
  '/docs/*',
  '  Cache-Control: public, max-age=86400',
  '',
].join('\n'));

// Pages already falls back to index.html for unmatched routes. A catch-all
// rewrite would also intercept real files, including the library and demo scripts.

let n = 0, bytes = 0;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { n++; bytes += fs.statSync(p).size; } });
walk(out);
console.log(`.site ready: ${n} files, ${(bytes / 1048576).toFixed(1)} MB`);
