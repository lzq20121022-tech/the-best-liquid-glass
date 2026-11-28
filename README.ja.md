<div align="center">

# The Best Liquid Glass

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · **日本語** · [한국어](README.ko.md) · [Español](README.es.md)

Apple の **Liquid Glass** を Web 上で**物理ベース・リアルタイム**に再現します——
曲面ベゼルでの本物のスネル屈折、スペクトル分散、フレネル反射、背景色を拾うスペキュラ、液体のような融合、ライト／ダーク適応。純粋な WebGL2、依存関係ゼロ。

**[▶ ライブデモ](https://glass.f2b7i.my)** · [デモ動画](docs/media/demo.mp4) · [自分のサイトで使う](#自分のサイトで使う) · [AI スキル](#ai-スキル)

[![デモ動画](docs/media/poster.jpg)](docs/media/demo.mp4)

<sub>画像をクリックすると 45 秒のデモ動画（1080p）を再生します。</sub>

</div>

---

## なぜまた Liquid Glass なのか

Web 上の「リキッドグラス」の多くは、ぼかし＋白い枠線（せいぜい RGB ずらし）です。それはグラスモーフィズムであってガラスではありません。
Apple の素材は**レンズ**です。平らな中央は透明なまま、湾曲した縁が光を曲げて集めるので、背後のコンテンツが輪郭に沿って引き伸ばされ、回り込みます。このプロジェクトはその光学をピクセルごとに解いています。

| よくある「AI 製リキッドグラス」 | 本プロジェクト |
|---|---|
| `backdrop-filter: blur()` + 枠線 | スクワークル断面のベゼルを通るスネル屈折 |
| RGB チャンネルずらし | 7〜16 波長を個別に屈折し、分光応答で再合成 |
| 白いハイライトを重ねるだけ | 光源側の縁ハイライト＋反対側の内部反射、色はコンテンツから（OKLab） |
| 白い背景ではほぼ見えない | ガラス足元の影が縁へ屈折し、内側に湾曲した灰色のリング＝「厚み」に見える |
| 固定の見た目 | ライト／ダーク適応、フレネル縁反射、液体融合、タッチ発光、ゼリー物理 |

<p align="center"><img src="docs/media/compare.webp" width="640" alt="比較"></p>

## 機能

<table>
<tr>
<td width="50%"><img src="docs/media/lens.webp" alt="レンズ"><br><b>レンズ効果。</b>中央は透明、縁は拡大。文字が輪郭に沿って曲がります。</td>
<td width="50%"><img src="docs/media/dispersion.webp" alt="分散"><br><b>スペクトル分散。</b>高コントラストの縁に連続した虹色のフリンジ。</td>
</tr>
<tr>
<td><img src="docs/media/merge.webp" alt="融合"><br><b>液体融合。</b>符号付き距離場をスムーズ最小値で合成。</td>
<td><img src="docs/media/tabbar.webp" alt="タブバー"><br><b>タブバーの雫。</b>選択が持ち上がり、下のガラスごと拡大するレンズに。</td>
</tr>
<tr>
<td><img src="docs/media/morph.webp" alt="モーフィング"><br><b>モーフィング。</b>ボタンが一続きの面としてメニューに変形。</td>
<td><img src="docs/media/controls.webp" alt="コントロール"><br><b>ガラスのコントロール。</b>ドラッグ中はスライダー／スイッチのノブが透明レンズに。</td>
</tr>
<tr>
<td><img src="docs/media/adapt.webp" alt="適応"><br><b>ライト／ダーク適応。</b>常に読みやすいようガラスとアイコンが切り替わります。</td>
<td><img src="docs/media/scroll.webp" alt="スクロール"><br><b>ガラスの下をスクロール。</b>iOS 風の慣性、ラバーバンド、スクロールエッジ。</td>
</tr>
<tr>
<td><img src="docs/media/looks.webp" alt="3 つの見た目"><br><b>3 つの見た目。</b>同じシーンで Apple Regular、Apple Clear、Siri 風 Crystal。</td>
<td><img src="docs/media/compare.webp" alt="比較"><br><b>「AI ガラス」との比較。</b>ぼかし＋枠線から、本物へ。</td>
</tr>
</table>

デモにはほかに、フルパラメータパネル（屈折率、厚み、ベゼル、分散、フロスト、光源、影、融合…）、デバッグ表示（SDF、法線、変位場、高さマップ）、比較モード（<kbd>Space</kbd> 長押し）、スマホのジャイロによるハイライト、自分の画像や動画を背景に使う機能もあります。

## Apple との照合

プリセットは Apple 公式の素材例と実際の iOS スクリーンショットを並べて詰めました。Liquid Glass は 1 つの見た目ではなく 3 つ——多くの「AI リキッドグラス」は 1 つ目だけを、しかも雑に真似ています：

| | Regular 標準 | Clear クリア | Crystal クリスタル |
|---|---|---|---|
| 用途 | ほとんどのバー、ボタン、シート | 写真、動画、ロック画面、Ask Siri | iOS 27 の Siri オーブ |
| ぼかし | 強 | 中程度 | なし |
| ベール | 明るい面では乳白、暗い面では暗く | なし | なし |
| 縁 | ヘアライン＋内側の灰色リング | 鋭い明るい線 | 下端の強いハイライト |
| レンズ効果 | 狭い縁の帯 | 目に見える縁のレンズ | ドーム全体、倒立像、虹色の帯 |
| プリセット | `'regular'` | `'clear'` | `'crystal'` |

<p align="center"><img src="docs/media/apple-scenes.png" width="640" alt="crystal / clear / regular の 3 プリセットで再現した Siri オーブ、Ask Siri バー、iMessage バー"></p>
<p align="center"><sub>ライブラリで描画した再現シーン — <a href="skills/liquid-glass/examples/apple-scenes.html">examples/apple-scenes.html</a></sub></p>

## 仕組み

```
シーン ──► 13-tap ダウンサンプル ×6（ブラーピラミッド）──► 下層ガラスパス ──► 上層ガラスパス ──► 画面
（テキスト / グリッド / 壁紙 / 写真 / 動画）        バー、レンズ、パネル      雫とノブは下層を屈折
```

ガラス内の各ピクセルについて：

1. **形状** —— 超楕円コーナーの角丸矩形 SDF（`R = 1.528·r`、`n ≈ 3.25` ≈ iOS の連続曲率コーナー）。同じグループの形状はスムーズ最小値で結合 → 液体融合。
2. **表面** —— 縁の高さは凸スクワークル `h(x) = ⁴√(1 − (1 − x)⁴)`、`x = 内側への距離 / ベゼル`。法線は `normalize(∇sdf · h′(x) · 厚み / ベゼル, 1)`。
3. **屈折** —— 視線 `(0, 0, −1)` をスネルの法則（`refract(I, N, 1/ior)`）で屈折させ、背景平面まで進める：`offset = R.xy / −R.z · (h · 厚み + ベース)`。
4. **分散** —— 3〜4 の手順を N 波長分繰り返し、`ior(λ) = ior + disp · (t − ½)`。サンプルは正規化したチャンネル別分光応答で重み付け（白は白のまま）。
5. **フロスト** —— ガウシアンピラミッドから B スプライン双三次サンプリング、レベル間は連続補間。
6. **ライティング** —— 縁へ屈折した接触影、ビブランシー、適応ベール、外側の内容を縁へ映す Schlick フレネル、コンテンツ色を明るくする OKLab のグレア（白を塗るのではない）、光源側が強く反対側が弱い縁の線、タッチ発光。
7. **影** —— 柔らかいドロップシャドウ＋縁に密着したアンビエント。どちらも同じ SDF から計算。

## 自分のサイトで使う

同じレンダラをそのまま使えるライブラリとして同梱しています：[`dist/liquid-glass.js`](dist/liquid-glass.js)（UMD、98.6 KB、依存なし）。

**画像 / 動画 / canvas / グラデーションの上にガラス（WebGL エンジン、モダンブラウザ全部）：**

```html
<section class="hero">
  <img id="hero-bg" src="hero.jpg" alt="">
  <nav class="glass-nav">…</nav>
  <button class="glass-btn">はじめる</button>
</section>

<script src="liquid-glass.js"></script>
<script>
  const lg = LiquidGlass.create({ background: '#hero-bg', preset: 'auto' });
  lg.add('.glass-nav', { role: 'navbar' });
  lg.add('.glass-btn', { role: 'button' });
</script>
```

**生きたページコンテンツの上にガラス（DOM エンジン）：** Chromium（Chrome、Edge、Opera、Arc、Brave）では SVG `backdrop-filter` による本物の屈折、Safari と Firefox ではフロストに自動フォールバックします。

```js
const lg = LiquidGlass.create({ engine: 'dom' });
lg.add('header', { role: 'navbar', surface: 'text' });
```

**アニメーションは内蔵**——押下時のスプリング拡大、指に追従するドラッグ、ゼリーのような伸縮、慣性で投げる、境界のラバーバンド、スナップ、液体融合、タブバーの雫：

```js
lg.add('.lens', { draggable: true });                          // 追従 · 伸縮 · 投げ · 揺り戻し
lg.add('.chip', { draggable: { snapBack: true } });            // 離すと元の位置へ
lg.add('.blob', { draggable: true, group: 1 });                // 同グループ + mergeK → 液体のように融合
lg.tabbar('.tabbar', { onChange: (i) => show(i) });            // 押してスライド → ガラスの雫
```

<p align="center"><img src="docs/media/library-drag.webp" width="640" alt="ライブラリのアニメーション層：ドラッグ、投げ、融合、タブバーの雫"></p>
<p align="center"><sub><a href="docs/media/library-drag.mp4">MP4</a> · <a href="skills/liquid-glass/examples/drag.html">examples/drag.html</a></sub></p>

**シーンからパラメータを自動で選ばせる：**

```js
LiquidGlass.recommend({ surface: 'photo', brightness: 0.3, busyness: 0.7, role: 'navbar', size: { w: 390, h: 62 } });
// → {
//   params: { bezel: 29.45, thickness: 44, frost: 1, disp: 0.18, dispN: 10, rimI: 0.88,
//             glareI: 0.65, shadowA: 0.27, veil: 0.05, sat: 1.2 },
//   tone: 'dark', role: 'navbar', material: 'clear',
// }
```

ガラス要素には `data-lg-tone="light|dark"` と CSS 変数 `--lg-fg` / `--lg-fg-2` が付くので、中の文字は `color: var(--lg-fg)` で背景に追従します。実行できるサンプル：
[ヒーロー（WebGL）](skills/liquid-glass/examples/hero-webgl.html) ·
[ページ上のナビバー（DOM）](skills/liquid-glass/examples/navbar-dom.html) ·
[ドラッグ、投げ、融合、タブバー](skills/liquid-glass/examples/drag.html) ·
[recommend() プレイグラウンド](skills/liquid-glass/examples/auto-tune.html)

<p align="center"><img src="docs/media/example-hero.png" width="720" alt="ライブラリの例：ガラスのナビバー、カード、ボタン、レンズを載せたヒーロー"></p>

## AI スキル

[`skills/liquid-glass`](skills/liquid-glass) はエージェントスキルです。AI コーディングアシスタントがシーン（ガラスの背後に何があるか、明るさ、情報量、要素の種類）を読み、屈折率・厚み・ベゼル・フロスト・分散・色を明示的なルールで選び、ライブラリをサイトに組み込みます。

```bash
# Claude Code（個人スキル）
cp -r skills/liquid-glass ~/.claude/skills/
# プロジェクト単位なら
cp -r skills/liquid-glass .claude/skills/
```

あとは「ナビバーとフローティングボタンをリキッドグラスにして」と頼むだけです。
スキルには [`SKILL.md`](skills/liquid-glass/SKILL.md)（ワークフロー）、[`references/parameters.md`](skills/liquid-glass/references/parameters.md)（全パラメータの物理的な意味）、[`references/recipes.md`](skills/liquid-glass/references/recipes.md)（シーン → パラメータのレシピ）、そしてライブラリ本体が入っています。`SKILL.md` フォルダを理解するエージェントなら何でも使えます。それ以外の AI には `SKILL.md` を読ませてください。

## ローカルで実行

```bash
git clone https://github.com/lzq20121022-tech/the-best-liquid-glass.git
cd the-best-liquid-glass
python -m http.server 5178        # 任意の静的サーバーで可
# http://localhost:5178 を開く
```

デモにビルドは不要です。その他のスクリプト（先に `npm install`）：

| コマンド | 内容 |
|---|---|
| `npm run build` | `src/` とデモのシェーダーから `dist/liquid-glass.js` とスキル内のコピーを再ビルド |
| `npm run record` | ヘッドレス Chrome で `docs/media/demo.mp4` と 30 fps の WebP クリップをコマ送りで決定的に録画 |
| `npm run assets` | スクリーンショットとサンプル写真を再生成 |
| `npm run check` | リポジトリ検証：JS 構文、`dist/` が `src/` + シェーダーとバイト単位で一致、バージョン文字列の一致、README の相対リンクがすべて解決すること |
| `npm run smoke` | ヘッドレス Chrome で本番レスポンスヘッダーのもとデモと 5 つの Skill 例を開き、ページエラー・キャンバス（canvas）の欠落・WebGL2 非対応で失敗。スクリーンショットは `_maintenance/smoke/` に保存 |

URL オプション：`?lang=en|zh` · `?timer`（スロットリングされたウィンドウ向けの setTimeout ループ）· `?record`（コマ送り録画モード）。

## 対応ブラウザ

| | デモと WebGL エンジン | DOM エンジン |
|---|---|---|
| Chrome / Edge / Opera / Arc | ✅ | ✅ 本物の屈折 |
| Safari 15+（macOS、iOS） | ✅ | フロストにフォールバック |
| Firefox | ✅ | フロストにフォールバック |

WebGL2 が必要です。デモのショートカット：<kbd>Space</kbd> 比較 · <kbd>P</kbd> パネル · <kbd>D</kbd> デバッグ表示。

## プロジェクト構成

```
index.html, style.css, js/        デモ — js/shaders.js（GLSL）、js/app.js、js/content.js、js/panel.js、js/i18n.js
src/liquid-glass.src.js           ライブラリのソース（シェーダーはビルド時に注入）
dist/liquid-glass.js              ビルド済みライブラリ、UMD、98.6 KB
skills/liquid-glass/              AI スキル：SKILL.md、references/、examples/、assets/liquid-glass.js
tools/                            build-lib.mjs、build-site.mjs、check.mjs、make-assets.mjs、record.mjs、record-lib.mjs、smoke.mjs
docs/media/                       demo.mp4、WebP クリップ、スクリーンショット
CHANGELOG.md                      リリース履歴
package.json                      npm スクリプト（build、serve、check、smoke、record、assets、site、deploy）
```

## バージョン履歴

現在のリリースは **1.2.0** —— 3 つの Apple の見た目（Regular / Clear / Crystal）、より滑らかなモーション、ドキュメントのクリップを 30 fps WebP に変更。全履歴は [CHANGELOG.md](CHANGELOG.md)（1.2.0、1.1.0 のアニメーション層、1.0.0 初版）。実行中のバージョンは `LiquidGlass.version` で読めます。

## 参考

- Apple —— Liquid Glass の概要、WWDC25「Meet Liquid Glass」、[HIG · Materials](https://developer.apple.com/design/human-interface-guidelines/materials)（regular と clear）
- Nick Heer —— [On Liquid Glass](https://pxlnv.com/blog/on-liquid-glass/)（実際のスクリーンショット）
- Chris Feijoo —— [Liquid Glass in the browser: refraction with CSS and SVG](https://kube.io/blog/liquid-glass-css-svg/)（表面プロファイル、スネル変位マップ）
- [Liquid Glass Studio](https://github.com/iyinchao/liquid-glass-studio)（SDF 融合、エッジ係数）
- Jorge Jimenez —— *Next Generation Post Processing in Call of Duty: Advanced Warfare*（13-tap ダウンサンプル）
- Björn Ottosson —— [OKLab](https://bottosson.github.io/posts/oklab/)

Liquid Glass は Apple Inc. の商標です。本プロジェクトは独立した実装であり、Apple とは関係ありません。

## ライセンス

[MIT](LICENSE) © lzq20121022-tech
