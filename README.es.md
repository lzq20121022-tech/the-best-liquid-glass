<div align="center">

# The Best Liquid Glass

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **Español**

Una recreación **física y en tiempo real** del **Liquid Glass** de Apple para la web:
refracción de Snell real sobre un bisel curvo, dispersión espectral, reflexión de Fresnel, brillo especular teñido por el contenido,
fusión líquida y adaptación claro/oscuro. WebGL2 puro, sin dependencias.

**[▶ Demo en vivo](https://glass.f2b7i.my)** · [Vídeo](docs/media/demo.mp4) · [Úsalo en tu web](#úsalo-en-tu-web) · [Skill para IA](#skill-para-ia)

[![Vídeo de demostración](docs/media/poster.jpg)](docs/media/demo.mp4)

<sub>Haz clic en la imagen para ver el vídeo de 45 segundos (1080p).</sub>

</div>

---

## ¿Por qué otro liquid glass?

Casi todo el "liquid glass" de la web es un desenfoque, un borde blanco y quizá un desplazamiento RGB. Eso es glassmorphism, no vidrio.
El material de Apple es una **lente**: el centro plano queda nítido mientras el borde curvo dobla y concentra la luz, así que el contenido de detrás se estira y envuelve el contorno. Este proyecto resuelve esa óptica píxel a píxel.

| "Liquid glass de IA" típico | Este proyecto |
|---|---|
| `backdrop-filter: blur()` + borde | Refracción de Snell a través de un bisel con perfil squircle |
| Desplazamiento de canales RGB | 7–16 longitudes de onda refractadas por separado y recombinadas con una respuesta espectral |
| Capa de brillo blanco | Borde especular hacia la luz + reflexión interna en el lado opuesto, con el color del contenido (OKLab) |
| Invisible sobre blanco | La sombra bajo el vidrio se refracta en el borde → el anillo gris curvo interior que hace que el vidrio parezca grueso |
| Aspecto fijo | Adaptación claro/oscuro, reflexión de Fresnel, fusión líquida, brillo al tocar, física de gelatina |

<p align="center"><img src="docs/media/compare.webp" width="640" alt="Comparación"></p>

## Funciones

<table>
<tr>
<td width="50%"><img src="docs/media/lens.webp" alt="Lente"><br><b>Lente.</b> Centro nítido, borde que amplía. El texto se curva con el contorno.</td>
<td width="50%"><img src="docs/media/dispersion.webp" alt="Dispersión"><br><b>Dispersión espectral.</b> Arcoíris continuo en bordes de alto contraste.</td>
</tr>
<tr>
<td><img src="docs/media/merge.webp" alt="Fusión"><br><b>Fusión líquida.</b> Campos de distancia con signo mezclados con un mínimo suave.</td>
<td><img src="docs/media/tabbar.webp" alt="Barra de pestañas"><br><b>Gota en la barra de pestañas.</b> La selección se eleva como una lupa que refracta el vidrio de debajo.</td>
</tr>
<tr>
<td><img src="docs/media/morph.webp" alt="Transformación"><br><b>Transformación.</b> Un botón fluye hasta convertirse en menú.</td>
<td><img src="docs/media/controls.webp" alt="Controles"><br><b>Controles de vidrio.</b> Los mandos del deslizador y del interruptor se vuelven lentes al arrastrarlos.</td>
</tr>
<tr>
<td><img src="docs/media/adapt.webp" alt="Adaptación"><br><b>Adaptación.</b> El vidrio y los símbolos cambian entre claro y oscuro para seguir siendo legibles.</td>
<td><img src="docs/media/scroll.webp" alt="Desplazamiento"><br><b>Contenido bajo el vidrio.</b> Inercia estilo iOS, rebote y difuminado del borde de desplazamiento.</td>
</tr>
<tr>
<td><img src="docs/media/looks.webp" alt="Tres aspectos"><br><b>Tres aspectos.</b> Apple Regular, Apple Clear y Crystal estilo Siri en la misma escena.</td>
<td><img src="docs/media/compare.webp" alt="Comparación"><br><b>Frente al "vidrio de IA".</b> Desenfoque y borde, y luego el de verdad.</td>
</tr>
</table>

La demo incluye además un panel completo de parámetros (IOR, grosor, bisel, dispersión, esmerilado, luz, sombra, fusión…), vistas de depuración (SDF, normales, campo de desplazamiento, mapa de altura), modo comparación (mantén <kbd>Space</kbd>), brillos con el giroscopio en el móvil y tu propia imagen o vídeo como fondo.

## Comparado con Apple

Los presets se ajustaron cotejándolos con los ejemplos de material de Apple y con capturas reales de iOS. Liquid Glass no es un solo aspecto sino tres, y casi todo el "liquid glass de IA" imita solo el primero, y mal:

| | Regular estándar | Clear nítido | Crystal cristal |
|---|---|---|---|
| Se usa en | casi todas las barras, botones y hojas | fotos, vídeo, pantalla de bloqueo, Ask Siri | el orbe de Siri de iOS 27 |
| Desenfoque | fuerte | moderado | ninguno |
| Velo | lechoso sobre claro, oscuro sobre oscuro | ninguno | ninguno |
| Borde | línea fina + anillo gris interior | línea clara y nítida | borde inferior muy luminoso |
| Lente | banda estrecha en el borde | lente visible en el borde | cúpula completa, imagen invertida, banda de arcoíris |
| Preset | `'regular'` | `'clear'` | `'crystal'` |

<p align="center"><img src="docs/media/apple-scenes.png" width="640" alt="Orbe de Siri, barra de Ask Siri y barra de iMessage recreados con los presets crystal, clear y regular"></p>
<p align="center"><sub>Escenas recreadas y renderizadas por la biblioteca — <a href="skills/liquid-glass/examples/apple-scenes.html">examples/apple-scenes.html</a></sub></p>

## Cómo funciona

```
escena ──► reducción 13-tap ×6 (pirámide de desenfoque) ──► pase de vidrio base ──► pase de vidrio superior ──► pantalla
(texto / rejilla / fondo / foto / vídeo)                  barras, lente, paneles     la gota y los mandos refractan el pase base
```

Para cada píxel dentro de una forma de vidrio:

1. **Forma**: SDF de un rectángulo redondeado con esquinas superelípticas (`R = 1.528·r`, `n ≈ 3.25` ≈ esquinas continuas de iOS). Las formas de un grupo se unen con un mínimo suave → fusión líquida.
2. **Superficie**: la altura del borde sigue un squircle convexo `h(x) = ⁴√(1 − (1 − x)⁴)`, `x = distancia hacia dentro / bisel`. La normal es `normalize(∇sdf · h′(x) · grosor / bisel, 1)`.
3. **Refracción**: el rayo de visión `(0, 0, −1)` se refracta con la ley de Snell (`refract(I, N, 1/ior)`) hasta el plano del fondo: `offset = R.xy / −R.z · (h · grosor + base)`.
4. **Dispersión**: los pasos 3–4 se repiten para N longitudes de onda con `ior(λ) = ior + disp · (t − ½)`; las muestras se ponderan con respuestas espectrales normalizadas para que el blanco siga siendo blanco.
5. **Esmerilado**: muestreo de una pirámide gaussiana con filtrado bicúbico B-spline e interpolación continua entre niveles.
6. **Luz**: la sombra de contacto bajo el vidrio refractada en el borde, vibrancia, velo adaptativo, Fresnel de Schlick que refleja el contenido exterior en el borde, brillo en OKLab (aclara el color del contenido en lugar de pintar blanco), línea de borde fina (fuerte en el lado de la luz, más débil en el opuesto) y brillo táctil.
7. **Sombra**: sombra suave más una oclusión ambiental ajustada al borde, evaluadas con el mismo SDF.

## Úsalo en tu web

El mismo motor se distribuye como biblioteca lista para usar: [`dist/liquid-glass.js`](dist/liquid-glass.js) (UMD, sin dependencias).

**Vidrio sobre imagen / vídeo / canvas / degradado (motor WebGL, todos los navegadores modernos):**

```html
<section class="hero">
  <img id="hero-bg" src="hero.jpg" alt="">
  <nav class="glass-nav">…</nav>
  <button class="glass-btn">Empezar</button>
</section>

<script src="liquid-glass.js"></script>
<script>
  const lg = LiquidGlass.create({ background: '#hero-bg', preset: 'auto' });
  lg.add('.glass-nav', { role: 'navbar' });
  lg.add('.glass-btn', { role: 'button' });
</script>
```

**Vidrio sobre contenido vivo de la página (motor DOM):** refracción real con `backdrop-filter` de SVG en Chromium (Chrome, Edge, Opera, Arc, Brave) y respaldo esmerilado automático en Safari y Firefox.

```js
const lg = LiquidGlass.create({ engine: 'dom' });
lg.add('header', { role: 'navbar', surface: 'text' });
```

**Las animaciones vienen incluidas**: escala elástica al pulsar, arrastre que sigue con muelle, estiramiento de gelatina, lanzamiento con inercia, rebote en los límites, imantado, fusión líquida y la gota de la barra de pestañas:

```js
lg.add('.lens', { draggable: true });                          // sigue · estira · lanza · oscila
lg.add('.chip', { draggable: { snapBack: true } });            // vuelve a su sitio al soltar
lg.add('.blob', { draggable: true, group: 1 });                // mismo grupo + mergeK → se funde como líquido
lg.tabbar('.tabbar', { onChange: (i) => show(i) });            // pulsar y deslizar → gota de vidrio
```

<p align="center"><img src="docs/media/library-drag.webp" width="640" alt="Capa de animación de la biblioteca: arrastre, lanzamiento, fusión, gota de la barra de pestañas"></p>
<p align="center"><sub><a href="docs/media/library-drag.mp4">MP4</a> · <a href="skills/liquid-glass/examples/drag.html">examples/drag.html</a></sub></p>

**Deja que la biblioteca elija los parámetros de una escena:**

```js
LiquidGlass.recommend({ surface: 'photo', brightness: 0.3, busyness: 0.7, role: 'navbar', size: { w: 390, h: 62 } });
// → {
//   params: { bezel: 29.45, thickness: 44, frost: 1, disp: 0.18, dispN: 10, rimI: 0.88,
//             glareI: 0.65, shadowA: 0.27, veil: 0.05, sat: 1.2 },
//   tone: 'dark', role: 'navbar', material: 'clear',
// }
```

Los elementos de vidrio reciben `data-lg-tone="light|dark"` y las variables CSS `--lg-fg` / `--lg-fg-2`, así el texto de dentro sigue al fondo con `color: var(--lg-fg)`. Ejemplos ejecutables:
[hero (WebGL)](skills/liquid-glass/examples/hero-webgl.html) ·
[barra de navegación sobre una página (DOM)](skills/liquid-glass/examples/navbar-dom.html) ·
[arrastre, lanzamiento, fusión, barra de pestañas](skills/liquid-glass/examples/drag.html) ·
[laboratorio de recommend()](skills/liquid-glass/examples/auto-tune.html)

<p align="center"><img src="docs/media/example-hero.png" width="720" alt="Ejemplo de la biblioteca: hero con barra de vidrio, tarjeta, botón y lente"></p>

## Skill para IA

[`skills/liquid-glass`](skills/liquid-glass) es una skill de agente. Tu asistente de programación lee la escena (qué hay detrás del vidrio, cuánto brillo y detalle, qué elemento es), elige índice de refracción, grosor, bisel, esmerilado, dispersión y tinte con reglas explícitas, e integra la biblioteca en tu web.

```bash
# Claude Code (skills personales)
cp -r skills/liquid-glass ~/.claude/skills/
# o solo para el proyecto
cp -r skills/liquid-glass .claude/skills/
```

Luego pide: *"Convierte la barra de navegación y los botones flotantes en liquid glass."*
La skill contiene [`SKILL.md`](skills/liquid-glass/SKILL.md) (flujo de trabajo), [`references/parameters.md`](skills/liquid-glass/references/parameters.md) (todos los parámetros, explicados físicamente), [`references/recipes.md`](skills/liquid-glass/references/recipes.md) (escena → parámetros) y la propia biblioteca. Funciona con cualquier agente que entienda carpetas `SKILL.md`; para los demás, apunta al `SKILL.md`.

## Ejecutar en local

```bash
git clone https://github.com/lzq20121022-tech/the-best-liquid-glass.git
cd the-best-liquid-glass
python -m http.server 5178        # o cualquier servidor estático
# abre http://localhost:5178
```

La demo no necesita compilación. Otros scripts (primero `npm ci`):

| Comando | Qué hace |
|---|---|
| `npm run build` | Recompila `dist/liquid-glass.js` y la copia de la skill desde `src/` + los shaders de la demo |
| `npm run record` | Graba `docs/media/demo.mp4` y los clips WebP a 30 fps con Chrome sin cabeza (determinista, fotograma a fotograma) |
| `npm run assets` | Regenera las capturas y la foto de ejemplo |
| `npm run check` | Comprueba el repositorio: sintaxis JS, `dist/` idéntico byte a byte a `src/` + shaders, versiones coherentes y todos los enlaces relativos de los README resueltos |
| `npm run smoke` | Genera `.site` y prueba la recuperación de WebGL, el teclado, los gestos táctiles y los cinco ejemplos con las cabeceras de producción. Se puede elegir el navegador con `CHROME_PATH`. Las capturas se guardan en `_maintenance/smoke/`. |
| `npm test` | Ejecuta las comprobaciones del repositorio y las pruebas de navegador. |

Opciones de URL: `?lang=en|zh` · `?timer` (bucle con setTimeout para ventanas limitadas) · `?record` (modo de grabación fotograma a fotograma).

## Compatibilidad

| | Demo y motor WebGL | Motor DOM |
|---|---|---|
| Chrome / Edge / Opera / Arc | ✅ | ✅ refracción real |
| Safari 15+ (macOS, iOS) | ✅ | respaldo esmerilado |
| Firefox | ✅ | respaldo esmerilado |

Requiere WebGL2. Atajos en la demo: <kbd>Space</kbd> comparar · <kbd>P</kbd> panel · <kbd>D</kbd> vistas de depuración.

## Estructura del proyecto

```
index.html, style.css, js/        la demo — js/shaders.js (GLSL), js/app.js, js/content.js, js/panel.js, js/i18n.js
src/liquid-glass.src.js           código fuente de la biblioteca (los shaders se inyectan al compilar)
dist/liquid-glass.js              biblioteca compilada, UMD
skills/liquid-glass/              skill de IA: SKILL.md, references/, examples/, assets/liquid-glass.js
tools/                            build-lib.mjs, build-site.mjs, check.mjs, make-assets.mjs, record.mjs, record-lib.mjs, smoke.mjs, browser-checks.mjs
docs/media/                       demo.mp4, clips WebP, capturas
CHANGELOG.md                      historial de versiones
package.json                      scripts de npm (build, serve, check, smoke, record, assets, site, deploy)
```

## Historial de versiones

La versión **1.2.1** evita renderizados redundantes, corrige los fondos de color y la eliminación de barras de pestañas e incorpora navegación por teclado. Consulta el [historial](CHANGELOG.md) o lee `LiquidGlass.version` en tiempo de ejecución.

## Referencias

- Apple: resumen de Liquid Glass, la sesión WWDC25 "Meet Liquid Glass" y [HIG · Materials](https://developer.apple.com/design/human-interface-guidelines/materials) (regular frente a clear)
- Nick Heer — [On Liquid Glass](https://pxlnv.com/blog/on-liquid-glass/) (capturas reales del material)
- Chris Feijoo — [Liquid Glass in the browser: refraction with CSS and SVG](https://kube.io/blog/liquid-glass-css-svg/) (perfiles de superficie, mapas de desplazamiento de Snell)
- [Liquid Glass Studio](https://github.com/iyinchao/liquid-glass-studio) (fusión de SDF, factores de borde)
- Jorge Jimenez — *Next Generation Post Processing in Call of Duty: Advanced Warfare* (reducción de 13 muestras)
- Björn Ottosson — [OKLab](https://bottosson.github.io/posts/oklab/)

Liquid Glass es una marca de Apple Inc. Este proyecto es una implementación independiente y no está afiliado a Apple.

## Licencia

[MIT](LICENSE) © lzq20121022-tech
