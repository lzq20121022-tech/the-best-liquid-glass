# Parameters

All lengths are CSS pixels. Global parameters go in `create({ params })` or `lg.set()`;
the ones marked **per-element** can also be passed to `lg.add(el, { … })`.

## Lensing

| Param | Default | Range | Meaning / visual effect |
|---|---|---|---|
| `ior` | 1.5 | 1.0–2.4 | Index of refraction. 1.0 = no bend, 1.33 water, 1.5 glass, 2.4 diamond. Changes the *strength* of rim bending non-linearly; prefer `refr` for art direction. |
| `thickness` **per-element** | 44 | 0–90 | Height of the dome. More height = rays travel further = larger displacement at the rim. Scaled down automatically for small elements. |
| `bezel` **per-element** | 30 | 4–70 | Width of the curved rim, measured inward from the edge. Lensing only happens inside it; the rest is flat and clear. Clamped to half the element's short side. |
| `base` | 0 | 0–30 | Extra flat slab under the dome. Adds a sharp, strong band right at the edge (thick-crystal look). |
| `refr` **per-element** | 1.2 | −2–3 | Multiplier on displacement. Negative values sample outward (concave look: the rim shows what is outside). |
| `profile` | 0 | 0, 1, 2 | Surface curve: 0 convex squircle (soft flat→rim transition, Apple-like), 1 convex circle (harsher), 2 lip (raised rim, shallow center dip). |
| `zoom` **per-element** | 1 | 0.6–2 | Magnifies the flat center (magnifier / loupe). |
| `noInvert` | `true` | bool | Keep refracted samples on their side of the shape's medial axis (no rod-like upside-down image in bars). Set `false` for Siri-style droplets. |
| `cornerN` | 3.25 | 2–6 | Superellipse exponent of the corners. 2 = circular `border-radius`; ~3.25 ≈ iOS continuous corners. |

## Dispersion

| Param | Default | Range | Meaning |
|---|---|---|---|
| `disp` | 0.1 | 0–0.5 | IOR spread across the visible spectrum (red → violet). 0.03 subtle, 0.08–0.16 natural, 0.2+ prism. |
| `dispN` | 9 | 1–16 | Spectral samples. 3 = RGB split; 6–9 = smooth rainbow; more costs GPU. DOM engine always uses 3 channels. |

## Material

| Param | Default | Range | Meaning |
|---|---|---|---|
| `frost` **per-element** | 3 | 0–40 | Backdrop blur (σ). Clear uses 3 px. Regular uses 9 px. Zero removes the blur. Too much frost hides the lensing. |
| `sat` | 1.15 | 0–2.5 | Vibrancy — saturation of what is seen through the glass. |
| `bright` | 1.06 | 0.6–1.4 | Brightness multiplier of the backdrop. |
| `tint`, `tintA` **per-element** | `#fff`, 0 | color, 0–1 | Colored glass. Keep `tintA` ≤ 0.35 so the content still shows. |
| `veil` **per-element** | 0.08 | 0–0.5 | A light veil by default. Set `adapt: 1` for a dark veil over dark content. |
| `adapt` | 0 | 0–1 | How much the veil follows the background (0 = always light). Text tone adjusts independently. |

## Light

| Param | Default | Range | Meaning |
|---|---|---|---|
| `lightAngle` | −135 | −180–180 | Direction the light comes from, in screen space (−135 = top-left, −90 = top). |
| `rimI` / `rimW` / `rimFar` | 0.8 / 1.3 / 0.6 | | Thin rim line: intensity, width, strength on the side facing away from the light. |
| `glareI` / `glareR` / `glareConv` / `glareFar` | 0.55 / 9 / 2.6 / 0.55 | | Broad specular inside the rim: intensity, reach inward, angular focus, far-side strength. Colored by the content. |
| `fresnel` | 0.5 | 0–1 | Reflection at grazing angles: outside content mirrored into the very edge. |
| `contact` | 1.2 | 0–3 | The shadow under the glass, refracted into the rim: a curved grey inner ring that makes the glass read as thick on light backgrounds. |

## Shadow & merging

| Param | Default | Range | Meaning |
|---|---|---|---|
| `shadowA` / `shadowR` / `shadowY` | 0.22 / 24 / 8 | | Drop shadow opacity, softness, offset. Per-element `shadow` multiplies opacity. |
| `mergeK` | 0 | 0–140 | Liquid merge distance (smooth-min of SDFs) for elements sharing the same `group`. |

## Performance

| Param | Default | Range | Meaning |
|---|---|---|---|
| `maxDpr` | 2 | 1–3 | Cap on the device pixel ratio of the WebGL canvas. Drop to 1.5 on phones. |

## Motion (per element, both engines)

| Option | Default | Meaning |
|---|---|---|
| `draggable` | `false` | `true` or `{ bounds, inertia, snapBack, axis, snap }`. Spring-follow while dragging (slight lag + overshoot), jelly stretch along the velocity, throw on release. |
| `draggable.bounds` | `'container'` | `'container'` (engine container / offset parent), `'parent'`, `'window'`, a selector or element, or `null` for none. Beyond the bounds the drag rubber-bands; the throw is clamped. |
| `draggable.inertia` | `true` | Project the release velocity (~0.16 s) and glide there with a spring. |
| `draggable.snapBack` | `false` | Spring back to the layout position on release. |
| `draggable.axis` | `null` | `'x'` or `'y'` to lock movement. |
| `draggable.snap` | `null` | Array of `{x, y}` offsets (nearest wins) or `fn({x, y, vx, vy}) → {x, y}`. |
| `pressScale` | 0.05 (0.06 draggable) | Springy energize scale while pressed. 0 disables. |
| `jelly` | 1 | Stretch amount multiplier (0 rigid, 1.5 very wobbly). |
| `interactive` | `true` | Set `false` to disable press animation and glow. |

`lg.tabbar(el, { items, selected, onChange, glass })` uses the bar's children by default.
Use buttons for native Enter and Space activation. Arrow keys, Home and End move the selection and skip disabled items.
The selected item gets `lg-selected`. Buttons expose `aria-pressed` and tabs with `role="tab"` expose `aria-selected`.
Call `tabs.select(index, false)` to snap the pill into place. `lg.remove(el)` detaches the controller and restores the bar.
`lg.moveTo(el, x, y, animate = true)` moves a draggable element. Pass `false` for an immediate update.
Events (bubble): `lg:dragstart`, `lg:drag`, `lg:dragend` (`detail: { x, y, vx, vy }`), `lg:change` (`detail: { index }`).

## Presets

| Preset | Look |
|---|---|
| `default` | Clear material from the Ask Siri example |
| `classic` | Previous default with stronger prism fringes (frost 0.5, dispersion 0.16) |
| `regular` | Apple Regular: frost 9, veil 0.32, crisp grey ring, little dispersion |
| `clear` | Apple Clear (default), frost 3, 8% light veil, dispersion 0.1 |
| `crystal` | Siri orb: no frost, dispersion 0.14 × 16 taps, convex-circle dome, zoom 1.25, inversion allowed |
| `prism` | Exaggerated dispersion for show |
| `thick` | Heavy frosted slab |
| `subtle` | Low-key glass for dense UIs |
| `tinted` | Colored glass |
| `auto` | Measure the background and choose per element (WebGL engine) |

## Engine options (`create`)

| Option | Meaning |
|---|---|
| `background` | `<img>`, `<video>`, `<canvas>`, selector, URL, `{ colors: [...], angle }` or a CSS color → WebGL engine. |
| `container` | Element the canvas is placed in (default: the background's parent). |
| `engine` | `'webgl'` or `'dom'` to force an engine. |
| `preset` | `'default'`, `'classic'`, `'regular'`, `'clear'`, `'crystal'`, `'thick'`, `'prism'`, `'subtle'`, `'tinted'`, or `'auto'` (measure the background and choose per element, WebGL engine). |
| `params` | Parameter overrides. |
| `liveBackground` | Canvas backgrounds refresh every frame by default. Set this to `false` for a still canvas. Images, colors and gradients already reuse their blur textures until the background or layout changes. |
| `respectReducedTransparency` | Default true: heavy frost when the OS asks for reduced transparency. |
