<div align="center">

# The Best Liquid Glass · 最好的液態玻璃

[English](README.md) · [简体中文](README.zh-CN.md) · **繁體中文** · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md)

在網頁上**基於物理、即時**重現 Apple 的 **Liquid Glass（液態玻璃）**——
弧面上的真實司乃耳折射、光譜色散、Fresnel 反射、取色高光、液體融合、明暗自適應。純 WebGL2，零依賴。

**[▶ 線上展示](https://glass.f2b7i.my)** · [展示影片](docs/media/demo.mp4) · [用在你的網站上](#用在你的網站上) · [AI Skill](#ai-skill讓-ai-直接幫你套用)

[![展示影片](docs/media/poster.jpg)](docs/media/demo.mp4)

<sub>點擊圖片播放 45 秒展示影片（1080p）。</sub>

</div>

---

## 為什麼還要做一個液態玻璃？

網路上大多數「液態玻璃」只是一層模糊加一圈白邊，頂多再來個 RGB 錯位——那是毛玻璃，不是玻璃。
Apple 的材質本質上是一片**透鏡**：平坦的中心保持清澈，彎曲的邊緣把光線彎折、匯聚，背後的內容沿著輪廓被拉伸、包覆。本專案逐像素求解了這套光學。

| 常見的「AI 液態玻璃」 | 本專案 |
|---|---|
| `backdrop-filter: blur()` + 邊框 | 光線穿過 squircle 剖面弧面的司乃耳折射 |
| RGB 通道錯位 | 7–16 個波長分別折射，依光譜響應重新合成 |
| 疊一層白色高光 | 迎光側邊緣高光 + 背光側內部反射，顏色取自下方內容（OKLab） |
| 白底上幾乎隱形 | 玻璃腳下的陰影被折射進弧面 → 邊緣內側彎曲的灰色環，玻璃才顯得「厚」 |
| 效果固定 | 明暗自適應、Fresnel 邊緣反射、液體融合、觸控發光、果凍物理 |

<p align="center"><img src="docs/media/compare.webp" width="640" alt="一般 AI 毛玻璃 vs 本專案"></p>

## 功能

<table>
<tr>
<td width="50%"><img src="docs/media/lens.webp" alt="透鏡"><br><b>透鏡折射。</b>中心清澈、邊緣放大，文字沿輪廓彎曲。</td>
<td width="50%"><img src="docs/media/dispersion.webp" alt="光譜色散"><br><b>光譜色散。</b>高對比邊緣出現連續彩虹色邊。</td>
</tr>
<tr>
<td><img src="docs/media/merge.webp" alt="液體融合"><br><b>液體融合。</b>有號距離場以平滑最小值混合。</td>
<td><img src="docs/media/tabbar.webp" alt="標籤列水滴"><br><b>標籤列水滴。</b>選取項抬起成放大鏡，並折射下層玻璃。</td>
</tr>
<tr>
<td><img src="docs/media/morph.webp" alt="變形"><br><b>形狀變形。</b>按鈕連續流動成選單。</td>
<td><img src="docs/media/controls.webp" alt="玻璃控制項"><br><b>玻璃控制項。</b>拖曳時滑桿／開關旋鈕變成透明透鏡。</td>
</tr>
<tr>
<td><img src="docs/media/adapt.webp" alt="明暗自適應"><br><b>明暗自適應。</b>玻璃與圖示在深淺間切換，始終清晰。</td>
<td><img src="docs/media/scroll.webp" alt="捲動"><br><b>內容在玻璃下捲動。</b>iOS 式慣性、橡皮筋回彈與捲動邊緣漸隱。</td>
</tr>
<tr>
<td><img src="docs/media/looks.webp" alt="三種觀感"><br><b>三種觀感。</b>同一場景下的 Apple Regular、Apple Clear 與 Siri 式 Crystal。</td>
<td><img src="docs/media/compare.webp" alt="對比"><br><b>對比「AI 毛玻璃」。</b>先是模糊加白邊，再切回真正的玻璃。</td>
</tr>
</table>

展示頁還包含完整的參數面板（折射率、厚度、弧面寬度、色散、霧面、光源、陰影、融合……）、除錯檢視（SDF、法線、位移場、高度圖）、對照模式（按住 <kbd>空格</kbd>）、手機陀螺儀驅動的高光，以及使用你自己的圖片或影片作為背景。

## 對照 Apple 實機

預設參數是對照 Apple 官方材質範例與大量 iOS 實機截圖逐項調出來的。Liquid Glass 其實不是一種效果，而是三種——大多數「AI 液態玻璃」只模仿了第一種，而且沒模仿對：

| | Regular 標準 | Clear 清透 | Crystal 水晶 |
|---|---|---|---|
| 用在哪 | 大多數列、按鈕、面板 | 照片、影片、鎖定畫面、Ask Siri | iOS 27 的 Siri 水滴 |
| 模糊 | 重 | 中等 | 無 |
| 薄紗 | 淺色上乳白、深色上壓暗 | 無 | 無 |
| 邊緣 | 細線 + 內側灰環 | 銳利亮線 | 底緣強高光 |
| 折射 | 窄邊緣帶 | 明顯的邊緣透鏡 | 整體穹頂、倒像、彩虹帶 |
| 預設 | `'regular'` | `'clear'` | `'crystal'` |

<p align="center"><img src="docs/media/apple-scenes.png" width="640" alt="用 crystal / clear / regular 三個預設復刻的 Siri 水滴、Ask Siri 列與 iMessage 列"></p>
<p align="center"><sub>由函式庫算繪的復刻場景 —— <a href="skills/liquid-glass/examples/apple-scenes.html">examples/apple-scenes.html</a></sub></p>

## 原理

```
場景 ──► 13-tap 降取樣 ×6（模糊金字塔）──► 底層玻璃 pass ──► 頂層玻璃 pass ──► 螢幕
（圖文 / 格線 / 桌布 / 照片 / 影片）     標籤列、透鏡、面板     水滴與旋鈕折射底層的結果
```

對玻璃內的每個像素：

1. **形狀** —— 帶超橢圓圓角的圓角矩形 SDF（`R = 1.528·r`、`n ≈ 3.25`，逼近 iOS 連續曲率圓角）。同組形狀以平滑最小值連接 → 液體融合。
2. **表面** —— 邊緣高度遵循凸面 squircle：`h(x) = ⁴√(1 − (1 − x)⁴)`，`x = 向內距離 / 弧面寬度`。法線 `normalize(∇sdf · h′(x) · 厚度 / 弧面寬度, 1)`。
3. **折射** —— 視線 `(0, 0, −1)` 依司乃耳定律折射（`refract(I, N, 1/ior)`），一路傳播到背景平面：`偏移 = R.xy / −R.z · (h · 厚度 + 底座)`。
4. **色散** —— 對 N 個波長重複第 3 步，`ior(λ) = ior + disp · (t − ½)`；取樣依正規化的分通道光譜響應加權，白色仍是白色。
5. **霧面** —— 從高斯金字塔中以 B 樣條雙三次濾波取樣，層級之間連續插值。
6. **光照** —— 被折射進弧面的接觸陰影、通透感、自適應薄紗、把外側內容鏡射進邊緣的 Schlick Fresnel、在 OKLab 中提亮內容顏色的眩光（而不是刷白）、迎光強／背光弱的邊緣細線、觸控發光。
7. **陰影** —— 柔和投影 + 緊貼邊緣的環境遮蔽，由同一個 SDF 計算。

## 用在你的網站上

同一套算繪器打包成即插即用的函式庫：[`dist/liquid-glass.js`](dist/liquid-glass.js)（UMD，98.6 KB，無依賴）。

**玻璃在圖片 / 影片 / canvas / 漸層之上（WebGL 引擎，所有現代瀏覽器）：**

```html
<section class="hero">
  <img id="hero-bg" src="hero.jpg" alt="">
  <nav class="glass-nav">…</nav>
  <button class="glass-btn">開始使用</button>
</section>

<script src="liquid-glass.js"></script>
<script>
  const lg = LiquidGlass.create({ background: '#hero-bg', preset: 'auto' });
  lg.add('.glass-nav', { role: 'navbar' });
  lg.add('.glass-btn', { role: 'button' });
</script>
```

**玻璃在即時網頁內容之上（DOM 引擎）：** Chromium 核心（Chrome、Edge、Opera、Arc、Brave）透過 SVG `backdrop-filter` 實現真折射，Safari 與 Firefox 自動降級為霧面。

```js
const lg = LiquidGlass.create({ engine: 'dom' });
lg.add('header', { role: 'navbar', surface: 'text' });
```

**動畫是內建的**——按壓彈性放大、彈簧跟手拖曳、果凍拉伸、放手甩出、邊界橡皮筋、吸附、液體融合、標籤列水滴：

```js
lg.add('.lens', { draggable: true });                          // 跟手 · 拉伸 · 甩出 · 回彈
lg.add('.chip', { draggable: { snapBack: true } });            // 放手彈回原位
lg.add('.blob', { draggable: true, group: 1 });                // 同組 + mergeK → 像液體一樣融合
lg.tabbar('.tabbar', { onChange: (i) => show(i) });            // 按住滑動 → 玻璃水滴
```

<p align="center"><img src="docs/media/library-drag.webp" width="640" alt="函式庫的動畫層：拖曳、甩出、融合、標籤列水滴"></p>
<p align="center"><sub><a href="docs/media/library-drag.mp4">MP4</a> · <a href="skills/liquid-glass/examples/drag.html">examples/drag.html</a></sub></p>

**讓函式庫依場景自動選擇參數：**

```js
LiquidGlass.recommend({ surface: 'photo', brightness: 0.3, busyness: 0.7, role: 'navbar', size: { w: 390, h: 62 } });
// → {
//   params: { bezel: 29.45, thickness: 44, frost: 1, disp: 0.18, dispN: 10, rimI: 0.88,
//             glareI: 0.65, shadowA: 0.27, veil: 0.05, sat: 1.2 },
//   tone: 'dark', role: 'navbar', material: 'clear',
// }
```

玻璃元素會取得 `data-lg-tone="light|dark"` 以及 CSS 變數 `--lg-fg` / `--lg-fg-2`，裡面的文字寫 `color: var(--lg-fg)` 就能跟著背景自動變色。可執行範例：
[主視覺（WebGL）](skills/liquid-glass/examples/hero-webgl.html) ·
[網頁上的導覽列（DOM）](skills/liquid-glass/examples/navbar-dom.html) ·
[拖曳、甩出、融合、標籤列](skills/liquid-glass/examples/drag.html) ·
[recommend() 調參台](skills/liquid-glass/examples/auto-tune.html)。

<p align="center"><img src="docs/media/example-hero.png" width="720" alt="函式庫範例：主視覺與玻璃導覽列、卡片、按鈕、透鏡"></p>

## AI Skill：讓 AI 直接幫你套用

[`skills/liquid-glass`](skills/liquid-glass) 是一個 AI Skill。你的 AI 程式助理會先看場景（玻璃後面是什麼、多亮、多複雜、是什麼控制項），依明確規則選出折射率、厚度、弧面寬度、霧面、色散與著色，再把函式庫整合進你的網站。

```bash
# Claude Code（個人 skill）
cp -r skills/liquid-glass ~/.claude/skills/
# 或者只給目前專案
cp -r skills/liquid-glass .claude/skills/
```

接著直接說：*「把導覽列和浮動按鈕做成液態玻璃。」*
Skill 包含 [`SKILL.md`](skills/liquid-glass/SKILL.md)（工作流程）、[`references/parameters.md`](skills/liquid-glass/references/parameters.md)（每個參數的物理意義）、[`references/recipes.md`](skills/liquid-glass/references/recipes.md)（場景 → 參數配方）和函式庫本身。任何支援 `SKILL.md` 資料夾的代理都能用；其他 AI 讓它讀 `SKILL.md` 即可。

## 在本機執行

```bash
git clone https://github.com/lzq20121022-tech/the-best-liquid-glass.git
cd the-best-liquid-glass
python -m http.server 5178        # 或任何靜態伺服器
# 開啟 http://localhost:5178
```

展示頁無需建置。其他腳本（先 `npm install`）：

| 指令 | 作用 |
|---|---|
| `npm run build` | 由 `src/` 與展示頁著色器重新建置 `dist/liquid-glass.js` 和 Skill 中的副本 |
| `npm run record` | 用無頭 Chrome 逐格確定性錄製 `docs/media/demo.mp4` 與 30 fps 的 WebP 動畫 |
| `npm run assets` | 重新產生截圖和範例照片 |
| `npm run check` | 儲存庫自檢：JS 語法、`dist/` 與 `src/` + 著色器逐位元組一致、版本號一致、README 中每個相對連結都能解析 |
| `npm run smoke` | 用無頭 Chrome 在生產環境回應標頭下開啟展示頁和全部五個 Skill 範例，遇到頁面報錯、缺少畫布或缺少 WebGL2 即失敗；截圖寫入 `_maintenance/smoke/` |

URL 參數：`?lang=en|zh` · `?timer`（視窗被節流時用 setTimeout 驅動）· `?record`（逐格錄製模式）。

## 瀏覽器支援

| | 展示頁與 WebGL 引擎 | DOM 引擎 |
|---|---|---|
| Chrome / Edge / Opera / Arc | ✅ | ✅ 真折射 |
| Safari 15+（macOS、iOS） | ✅ | 霧面降級 |
| Firefox | ✅ | 霧面降級 |

需要 WebGL2。快速鍵：<kbd>空格</kbd> 對照 · <kbd>P</kbd> 面板 · <kbd>D</kbd> 除錯檢視。

## 專案結構

```
index.html, style.css, js/        展示頁 —— js/shaders.js（GLSL）、js/app.js、js/content.js、js/panel.js、js/i18n.js
src/liquid-glass.src.js           函式庫原始碼（著色器於建置時注入）
dist/liquid-glass.js              建置後的函式庫，UMD，98.6 KB
skills/liquid-glass/              AI Skill：SKILL.md、references/、examples/、assets/liquid-glass.js
tools/                            build-lib.mjs、build-site.mjs、check.mjs、make-assets.mjs、record.mjs、record-lib.mjs、smoke.mjs
docs/media/                       demo.mp4、WebP 動畫、截圖
CHANGELOG.md                      版本歷史
package.json                      npm 腳本（build、serve、check、smoke、record、assets、site、deploy）
```

## 版本記錄

目前版本 **1.2.0** —— 三種 Apple 觀感（Regular / Clear / Crystal）、更順暢的動效，文件動畫改為 30 fps WebP。
完整歷史見 [CHANGELOG.md](CHANGELOG.md)（1.2.0、1.1.0 內建動畫層、1.0.0 首版）。執行時版本可讀 `LiquidGlass.version`。

## 參考資料

- Apple —— Liquid Glass 概覽、WWDC25《Meet Liquid Glass》與 [HIG · Materials](https://developer.apple.com/design/human-interface-guidelines/materials)（regular 與 clear）
- Nick Heer —— [On Liquid Glass](https://pxlnv.com/blog/on-liquid-glass/)（大量實機截圖）
- Chris Feijoo —— [Liquid Glass in the browser: refraction with CSS and SVG](https://kube.io/blog/liquid-glass-css-svg/)（表面剖面、司乃耳位移貼圖）
- [Liquid Glass Studio](https://github.com/iyinchao/liquid-glass-studio)（SDF 融合、邊緣係數）
- Jorge Jimenez —— *Next Generation Post Processing in Call of Duty: Advanced Warfare*（13-tap 降取樣）
- Björn Ottosson —— [OKLab](https://bottosson.github.io/posts/oklab/)

Liquid Glass 為 Apple Inc. 之商標。本專案為獨立、從零實作，與 Apple 無關。

## 授權

[MIT](LICENSE) © lzq20121022-tech
