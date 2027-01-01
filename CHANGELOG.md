# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
The version reported by `LiquidGlass.version` is the source of truth.

## [Unreleased]

## [1.3.0] — 2027-01-01

### Changed

- The demo, WebGL library, DOM library and bundled skill now start with the Clear material from the
  Ask Siri example. The scene layout and controls stay in place. Text still adapts to the background.
- Omit `preset` or choose `'default'` or `'clear'` for 3 px frost, an 8% light veil, 1.15 saturation,
  1.06 brightness and 0.1 dispersion over nine spectral samples in WebGL.
- The DOM engine respects `adapt` when computing the veil on dark backgrounds.

### Compatibility

- Use `preset: 'classic'` or the demo's **Clear prism** button for the previous default appearance.
  Other named presets and automatic tuning retain their original starting parameters.

## [1.2.1] — 2027-01-01

### Added

- Keyboard activation, arrow keys, Home and End for tab bars. Selected state is exposed to assistive technology.
- `npm test` checks the repository and runs Chrome against the actual site build, including WebGL pixels and
  recovery, keyboard and touch controls, media fallback and the five examples. CI runs these checks too.

- `npm run check` (`tools/check.mjs`) — zero-dependency repository check: JS syntax, `dist/` is byte-identical to
  `src/` + `js/shaders.js`, the version string agrees across `package.json` / `src/` / `dist/`, and every relative
  link in the six READMEs and every asset reference in `index.html` resolves on disk.
- GitHub Actions: `CI` runs on main, maintenance branches and pull requests. `Release` publishes a GitHub Release with
  `dist/liquid-glass.js` attached when a `v*` tag is pushed.
- `.editorconfig` so line endings, indentation and trailing whitespace stay consistent across editors.
- `CHANGELOG.md` (this file).
- Deployment headers: the `.site/` build now emits a Content-Security-Policy,
  `Permissions-Policy`, `Cross-Origin-Opener-Policy`/`Cross-Origin-Resource-Policy`, and long-lived caching for
  hashed-free static assets next to the existing `nosniff` / `Referrer-Policy` / CORS rules.

### Changed

- Static WebGL scenes reuse the background and blur pyramid. A change to the glass alone needs one base pass.
  The DOM animation loop sleeps once motion settles. The playground reuses its renderer across slider changes.
- The demo reuses unchanged backgrounds, reports frame rate from elapsed time and fits the controls on narrow screens.

- `package.json`: version aligned to the library, plus `repository`, `homepage`,
  `bugs`, `keywords`, `engines`, `files`, `main`/`browser`/`unpkg`/`jsdelivr` entry points and the `check`/`verify`
  scripts.
- Documentation: file sizes, version numbers and directory listings corrected against the actual build; the
  traditional-Chinese README brought up to the same section structure as the other languages.

### Fixed

- CSS colors no longer go through the selector parser. Failed gradients roll back the canvas and container.
- Removing a tab bar clears its controls, filters and listeners. Existing inline styles and tone attributes survive.
- Immediate moves and selections work in the DOM engine. Cancelled gestures do not change tabs.
- A stale media load cannot replace a newer selection. Unavailable online photos fall back to the bundled image.
- Cloudflare Pages serves scripts and examples without a catch-all rewrite or overlapping resource policies.
- The release workflow selects the changelog section matching the tag.

**Engine (`src/liquid-glass.src.js` → `dist/liquid-glass.js`)**

- A failed `getContext('webgl2')` or shader compile used to leave the page mutated — stray canvas, container
  forced to `position`/`isolation`, background `<img>` stuck at `opacity: 0` — when `create()` fell back to the
  DOM engine. The constructor now rolls all of that back before throwing.
- `webglcontextlost` / `webglcontextrestored` are handled: the loop stops while the context is gone and
  `_reinit()` rebuilds programs, VAO, render targets, the placeholder texture and the static background, so the
  glass comes back instead of staying grey. `destroy()` now detaches those listeners before releasing the context.
- `destroy()` is idempotent and a late `img.onload` / `loadeddata` after it no longer uploads into a dead context.
- `add()` is idempotent per element; a second call used to draw two shapes, run two `Motion` instances that
  fought over `style.translate`, and record the already-blanked inline styles as the "original".
- `tabbar()` replaces an existing controller for the same bar instead of stacking a second pill / droplet and
  emitting `lg:change` twice per slide; destroying it restores the items' inline `transition`.
- `remove()` / `destroy()` now clear `data-lg-tone` and `--lg-fg` / `--lg-fg-2` / `--lg-pill`, and the DOM engine
  no longer re-attaches a filter from a pending `_schedule()` timer after removal.
- Non-finite numbers (`NaN`, `±Infinity`) in `create({ params })`, `add(el, opts)` and `set()` are dropped with a
  warning instead of propagating into the uniform arrays and blanking a whole merge group; `thickness: 0` no
  longer divides by zero; `maxDpr: 0` no longer collapses the canvas to 1×1.
- `hexRGB()` handles `#rrggbbaa` and `#rgba` and falls back to a neutral tint for unusable colours (they used to
  resolve to black).
- Shader compile / link failures name the program and say `(no info log)` when the driver reports nothing.
- One failing frame no longer stops the renderer for the rest of the page's life — three consecutive failures do,
  each logged.
- The WebGL engine honours the documented per-element `tone` option instead of silently ignoring it.
- The DOM engine's bake key includes `rimFar`, `glareConv` and `glareFar`, so `set()` re-bakes the maps.
- More than `MAXS` glass shapes warns once instead of silently dropping the tail of the array.
- `supports.webgl2` gives back the context it probes with instead of holding one of the browser's ~16 slots.
- Background failures are diagnosable: unmatched selector, failed URL, unloaded `<img>`, a video without a frame
  and unsupported types each log what went wrong (with the CORS hint where it applies).

**Demo (`js/`, `index.html`, `style.css`)**

- Recovering from a lost WebGL context used to leave a white canvas and a flood of
  `object does not belong to this context` warnings, because `resize()` returned early on unchanged dimensions and
  the stale render targets were never rebuilt. `resize(true)` now forces the reallocation.
- Resize is coalesced per frame, watches `visualViewport` and polls the device pixel ratio, so mobile URL-bar
  collapse, the soft keyboard, rotation and dragging the window to another display all settle on one rebuild.
- Blob URLs from repeated image / video uploads are revoked and the previous video is paused.
- The drop overlay no longer flickers out while the pointer is still over the stage (enter/leave counting), and a
  file dropped outside the stage no longer navigates the page away.
- Space is no longer stolen from a focused form control (the panel's checkboxes are usable with the keyboard);
  opening/closing the panel keeps focus on a visible button and updates `aria-expanded`.
- The gyroscope listener is bound once instead of on every switch to gyroscope lighting.
- Panel sliders, selects and colour inputs have real `<label for>` / `id` pairs; live regions for the toast and the
  error box; static UI strings are localised through `data-zh-aria` / `data-zh-title`, so screen-reader labels
  follow the language switch.
- Without WebGL2 the error message used to be hidden behind the mobile parameter sheet (a 58 %-tall fixed panel
  with no controls in it) and the language buttons were dead, because their wiring lived in code the failed boot
  never reached. `body.fatal` now clears the panel/HUD/overlay chrome and the language switch is wired in
  `i18n.js`, so it survives a failed engine boot.
- Narrow screens: the hint bar was shrink-to-fit and collapsed into a five-line column, and the open mobile sheet
  covered the entire canvas. It is `width: max-content` with a cap, sits beside the Tune button, and the canvas
  keeps 42 % of the height while the sheet is open.

**Repository**

- Added an SVG favicon; the demo and the five skill examples no longer request a missing `/favicon.ico`.
- `.site/` now ships a Content-Security-Policy (strict for the demo, inline-script-allowed for the single-file
  examples), `Permissions-Policy`, COOP/CORP, and HSTS next to the existing `nosniff` /
  `Referrer-Policy` / CORS rules.

## [1.2.0] — 2026-11-07

### Added

- Apple's three Liquid Glass looks as presets: `'regular'`, `'clear'` and `'crystal'`, tuned side by side against
  Apple's material examples and real iOS screenshots, plus `preset: 'auto'` which measures the background.
- Clearer default look with prism fringes at the rim.

### Changed

- Motion is smoother: spring-follow drag, throw with inertia, jelly stretch and the tab bar droplet no longer
  overshoot on short frames.
- The motion example was redesigned: one stage per interaction against a calm background, instead of everything
  moving at once.
- README animations are 30 fps animated WebP — same motion, a fraction of the bytes of the old GIFs.

## [1.1.0] — 2026-11-06

### Added

- Built-in animation layer: `draggable` lenses (follow, stretch, throw, wobble), `draggable: { snapBack: true }`,
  group merging via `group` + `mergeK`, `tabbar()` with a press-and-slide droplet, and `moveTo()`.
- `LiquidGlass.recommend(scene)` — scene description in, glass parameters + tone + material out.
- `LiquidGlass.bakeMaps()` for pre-baking displacement/specular/shading maps.
- Three runnable examples: `hero-webgl.html`, `navbar-dom.html`, `drag.html`, `auto-tune.html`.

## [1.0.0] — 2026-11-06

### Added

- First release: WebGL2 glass engine (Snell refraction on a squircle bevel, per-wavelength dispersion, Gaussian
  frost pyramid, Fresnel rim, OKLab glare, SDF smooth-min merging) and the DOM engine (SVG `backdrop-filter`
  refraction in Chromium with a frosted fallback elsewhere).
- The demo: parameter panel, debug views, comparison mode, light/dark adaptivity, gyroscope highlights.
