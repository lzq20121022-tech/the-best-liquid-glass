<div align="center">

# The Best Liquid Glass

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · **한국어** · [Español](README.es.md)

Apple **Liquid Glass**를 웹에서 **물리 기반·실시간**으로 재현합니다 —
곡면 베젤에서의 실제 스넬 굴절, 스펙트럼 분산, 프레넬 반사, 콘텐츠 색을 띠는 스페큘러, 액체처럼 합쳐지는 모양, 라이트/다크 적응. 순수 WebGL2, 의존성 없음.

**[▶ 라이브 데모](https://glass.f2b7i.my)** · [데모 영상](docs/media/demo.mp4) · [내 사이트에 적용하기](#내-사이트에-적용하기) · [AI 스킬](#ai-스킬)

[![데모 영상](docs/media/poster.jpg)](docs/media/demo.mp4)

<sub>이미지를 클릭하면 45초 데모 영상(1080p)이 재생됩니다.</sub>

</div>

---

## 왜 또 리퀴드 글래스인가

웹의 "리퀴드 글래스"는 대부분 블러 + 흰 테두리(기껏해야 RGB 분리)입니다. 그것은 글래스모피즘이지 유리가 아닙니다.
Apple의 소재는 **렌즈**입니다. 평평한 가운데는 투명하게 유지되고 휘어진 가장자리가 빛을 굴절·집중시켜, 뒤의 콘텐츠가 윤곽을 따라 늘어나고 감싸집니다. 이 프로젝트는 그 광학을 픽셀 단위로 계산합니다.

| 흔한 "AI 리퀴드 글래스" | 이 프로젝트 |
|---|---|
| `backdrop-filter: blur()` + 테두리 | 스쿼클 단면 베젤을 통과하는 스넬 굴절 |
| RGB 채널 오프셋 | 7–16개 파장을 각각 굴절시키고 분광 응답으로 재합성 |
| 흰 하이라이트 오버레이 | 광원 쪽 림 하이라이트 + 반대쪽 내부 반사, 색은 콘텐츠에서(OKLab) |
| 흰 배경에서 거의 안 보임 | 유리 아래 그림자가 가장자리로 굴절되어 안쪽에 휘어진 회색 링 → 유리가 "두껍게" 읽힘 |
| 고정된 모습 | 라이트/다크 적응, 프레넬 가장자리 반사, 액체 병합, 터치 발광, 젤리 물리 |

<p align="center"><img src="docs/media/compare.webp" width="640" alt="비교"></p>

## 기능

<table>
<tr>
<td width="50%"><img src="docs/media/lens.webp" alt="렌즈"><br><b>렌즈 효과.</b> 가운데는 투명, 가장자리는 확대. 글자가 윤곽을 따라 휩니다.</td>
<td width="50%"><img src="docs/media/dispersion.webp" alt="분산"><br><b>스펙트럼 분산.</b> 고대비 가장자리에 연속적인 무지개 프린지.</td>
</tr>
<tr>
<td><img src="docs/media/merge.webp" alt="병합"><br><b>액체 병합.</b> 부호 거리장을 스무스 최소값으로 합성.</td>
<td><img src="docs/media/tabbar.webp" alt="탭 바"><br><b>탭 바 물방울.</b> 선택 항목이 떠올라 아래 유리까지 굴절시키는 렌즈가 됩니다.</td>
</tr>
<tr>
<td><img src="docs/media/morph.webp" alt="모핑"><br><b>모핑.</b> 버튼이 하나의 연속된 면으로 메뉴가 됩니다.</td>
<td><img src="docs/media/controls.webp" alt="컨트롤"><br><b>유리 컨트롤.</b> 드래그하는 동안 슬라이더/스위치 노브가 투명 렌즈로.</td>
</tr>
<tr>
<td><img src="docs/media/adapt.webp" alt="적응"><br><b>라이트/다크 적응.</b> 항상 읽기 쉽도록 유리와 아이콘이 전환됩니다.</td>
<td><img src="docs/media/scroll.webp" alt="스크롤"><br><b>유리 아래 스크롤.</b> iOS식 관성, 러버밴드, 스크롤 가장자리 효과.</td>
</tr>
<tr>
<td><img src="docs/media/looks.webp" alt="세 가지 모습"><br><b>세 가지 모습.</b> 같은 장면에서 Apple Regular, Apple Clear, Siri 스타일 Crystal.</td>
<td><img src="docs/media/compare.webp" alt="비교"><br><b>"AI 유리"와 비교.</b> 블러 + 테두리에서 진짜로.</td>
</tr>
</table>

데모에는 전체 파라미터 패널(굴절률, 두께, 베젤, 분산, 프로스트, 광원, 그림자, 병합…), 디버그 뷰(SDF, 법선, 변위장, 높이맵), 비교 모드(<kbd>Space</kbd> 길게 누르기), 휴대폰 자이로 기반 하이라이트, 내 이미지나 영상을 배경으로 쓰는 기능도 들어 있습니다.

## Apple과 대조

프리셋은 Apple 공식 소재 예시와 실제 iOS 스크린샷을 나란히 놓고 다듬었습니다. Liquid Glass는 하나의 모습이 아니라 셋입니다 — 대부분의 "AI 리퀴드 글래스"는 첫 번째만, 그것도 어설프게 흉내 냅니다:

| | Regular 표준 | Clear 클리어 | Crystal 크리스털 |
|---|---|---|---|
| 쓰이는 곳 | 대부분의 바, 버튼, 시트 | 사진, 영상, 잠금 화면, Ask Siri | iOS 27의 Siri 오브 |
| 블러 | 강함 | 중간 | 없음 |
| 베일 | 밝은 면은 우윳빛, 어두운 면은 어둡게 | 흰색 8% | 없음 |
| 가장자리 | 헤어라인 + 안쪽 회색 링 | 또렷한 밝은 선 | 아래쪽 강한 하이라이트 |
| 굴절 | 좁은 가장자리 띠 | 뚜렷한 가장자리 렌즈 | 돔 전체, 상이 뒤집힘, 무지개 띠 |
| 프리셋 | `'regular'` | `'clear'` | `'crystal'` |

<p align="center"><img src="docs/media/apple-scenes.png" width="640" alt="crystal / clear / regular 프리셋으로 재현한 Siri 오브, Ask Siri 바, iMessage 바"></p>
<p align="center"><sub>라이브러리로 렌더한 재현 장면 — <a href="skills/liquid-glass/examples/apple-scenes.html">examples/apple-scenes.html</a></sub></p>

## 원리

```
장면 ──► 13-tap 다운샘플 ×6(블러 피라미드) ──► 하위 유리 패스 ──► 상위 유리 패스 ──► 화면
(텍스트 / 그리드 / 배경화면 / 사진 / 영상)      바, 렌즈, 패널      물방울과 노브는 하위 패스를 굴절
```

유리 안의 모든 픽셀에 대해:

1. **형태** —— 초타원 모서리를 가진 둥근 사각형 SDF(`R = 1.528·r`, `n ≈ 3.25` ≈ iOS 연속 곡률 모서리). 같은 그룹의 형태는 스무스 최소값으로 연결 → 액체 병합.
2. **표면** —— 가장자리 높이는 볼록 스쿼클 `h(x) = ⁴√(1 − (1 − x)⁴)`, `x = 안쪽 거리 / 베젤`. 법선은 `normalize(∇sdf · h′(x) · 두께 / 베젤, 1)`.
3. **굴절** —— 시선 `(0, 0, −1)`을 스넬 법칙(`refract(I, N, 1/ior)`)으로 굴절시켜 배경 평면까지 진행: `offset = R.xy / −R.z · (h · 두께 + 베이스)`.
4. **분산** —— 3~4단계를 N개 파장에 대해 반복, `ior(λ) = ior + disp · (t − ½)`. 샘플은 정규화된 채널별 분광 응답으로 가중(흰색은 흰색 유지).
5. **프로스트** —— 가우시안 피라미드에서 B-스플라인 바이큐빅 샘플링, 레벨 사이는 연속 보간.
6. **조명** —— 가장자리로 굴절된 접촉 그림자, 비브런시, 적응형 베일, 바깥 콘텐츠를 가장자리로 비추는 슐릭 프레넬, 콘텐츠 색을 밝히는 OKLab 글레어(흰색을 칠하지 않음), 광원 쪽이 강하고 반대쪽이 약한 림 라인, 터치 발광.
7. **그림자** —— 부드러운 드롭 섀도 + 가장자리에 붙은 앰비언트. 둘 다 같은 SDF에서 계산.

## 내 사이트에 적용하기

같은 렌더러를 그대로 쓰는 라이브러리로 들어 있습니다: [`dist/liquid-glass.js`](dist/liquid-glass.js) (UMD, 의존성 없음).

**이미지 / 영상 / canvas / 그라디언트 위의 유리(WebGL 엔진, 모든 최신 브라우저):**

```html
<section class="hero">
  <img id="hero-bg" src="hero.jpg" alt="">
  <nav class="glass-nav">…</nav>
  <button class="glass-btn">시작하기</button>
</section>

<script src="liquid-glass.js"></script>
<script>
  const lg = LiquidGlass.create({ background: '#hero-bg' });
  lg.add('.glass-nav', { role: 'navbar' });
  lg.add('.glass-btn', { role: 'button' });
</script>
```

**실제 페이지 콘텐츠 위의 유리(DOM 엔진):** Chromium(Chrome, Edge, Opera, Arc, Brave)에서는 SVG `backdrop-filter`로 진짜 굴절, Safari와 Firefox는 프로스트로 자동 대체됩니다.

```js
const lg = LiquidGlass.create({ engine: 'dom' });
lg.add('header', { role: 'navbar', surface: 'text' });
```

**애니메이션은 내장** — 누를 때 스프링 확대, 손가락을 따라오는 드래그, 젤리 같은 늘어남, 관성 던지기, 경계 러버밴드, 스냅, 액체 병합, 탭 바 물방울:

```js
lg.add('.lens', { draggable: true });                          // 추적 · 늘어남 · 던지기 · 흔들림
lg.add('.chip', { draggable: { snapBack: true } });            // 놓으면 제자리로
lg.add('.blob', { draggable: true, group: 1 });                // 같은 그룹 + mergeK → 액체처럼 병합
lg.tabbar('.tabbar', { onChange: (i) => show(i) });            // 누르고 슬라이드 → 유리 물방울
```

<p align="center"><img src="docs/media/library-drag.webp" width="640" alt="라이브러리 애니메이션 레이어: 드래그, 던지기, 병합, 탭 바 물방울"></p>
<p align="center"><sub><a href="docs/media/library-drag.mp4">MP4</a> · <a href="skills/liquid-glass/examples/drag.html">examples/drag.html</a></sub></p>

**장면을 보고 파라미터를 자동으로 고르게 하기:**

```js
LiquidGlass.recommend({ surface: 'photo', brightness: 0.3, busyness: 0.7, role: 'navbar', size: { w: 390, h: 62 } });
// → {
//   params: { bezel: 29.45, thickness: 44, frost: 1, disp: 0.18, dispN: 10, rimI: 0.88,
//             glareI: 0.65, shadowA: 0.27, veil: 0.05, sat: 1.2 },
//   tone: 'dark', role: 'navbar', material: 'clear',
// }
```

유리 요소에는 `data-lg-tone="light|dark"`와 CSS 변수 `--lg-fg` / `--lg-fg-2`가 설정되므로, 안의 글자는 `color: var(--lg-fg)`로 배경을 따라갑니다. 실행 가능한 예제:
[히어로(WebGL)](skills/liquid-glass/examples/hero-webgl.html) ·
[페이지 위 내비게이션 바(DOM)](skills/liquid-glass/examples/navbar-dom.html) ·
[드래그, 던지기, 병합, 탭 바](skills/liquid-glass/examples/drag.html) ·
[recommend() 플레이그라운드](skills/liquid-glass/examples/auto-tune.html)

<p align="center"><img src="docs/media/example-hero.png" width="720" alt="라이브러리 예제: 유리 내비게이션 바, 카드, 버튼, 렌즈가 올라간 히어로"></p>

## AI 스킬

[`skills/liquid-glass`](skills/liquid-glass)는 에이전트 스킬입니다. AI 코딩 어시스턴트가 장면(유리 뒤에 무엇이 있는지, 밝기, 복잡도, 요소 종류)을 읽고 굴절률·두께·베젤·프로스트·분산·색조를 명확한 규칙으로 고른 뒤 사이트에 통합합니다.

```bash
# Claude Code(개인 스킬)
cp -r skills/liquid-glass ~/.claude/skills/
# 프로젝트 단위로
cp -r skills/liquid-glass .claude/skills/
```

그다음 "내비게이션 바와 플로팅 버튼을 리퀴드 글래스로 만들어 줘"라고 요청하세요.
스킬에는 [`SKILL.md`](skills/liquid-glass/SKILL.md)(워크플로), [`references/parameters.md`](skills/liquid-glass/references/parameters.md)(모든 파라미터의 물리적 의미), [`references/recipes.md`](skills/liquid-glass/references/recipes.md)(장면 → 파라미터 레시피)와 라이브러리 본체가 들어 있습니다. `SKILL.md` 폴더를 이해하는 에이전트라면 무엇이든 쓸 수 있고, 그 외 AI에는 `SKILL.md`를 읽게 하면 됩니다.

## 로컬 실행

```bash
git clone https://github.com/lzq20121022-tech/the-best-liquid-glass.git
cd the-best-liquid-glass
python -m http.server 5178        # 아무 정적 서버나 가능
# http://localhost:5178 열기
```

데모는 빌드가 필요 없습니다. 나머지 스크립트(먼저 `npm ci`):

| 명령 | 하는 일 |
|---|---|
| `npm run build` | `src/`와 데모 셰이더로 `dist/liquid-glass.js`와 스킬 안의 사본을 다시 빌드 |
| `npm run record` | 헤드리스 Chrome으로 `docs/media/demo.mp4`와 30 fps WebP 클립을 프레임 단위로 결정적으로 녹화 |
| `npm run assets` | 스크린샷과 예제 사진 재생성 |
| `npm run check` | 저장소 검사: JS 문법, `dist/`가 `src/` + 셰이더와 바이트 단위로 동일한지, 버전 문자열 일치, README의 모든 상대 링크 해석 |
| `npm run smoke` | `.site`를 빌드한 뒤 운영 환경 헤더로 WebGL 복구, 키보드와 터치 입력, 예제 5개를 테스트합니다. `CHROME_PATH`로 브라우저를 지정할 수 있습니다. 스크린샷은 `_maintenance/smoke/`에 저장합니다. |
| `npm test` | 저장소 검사와 브라우저 테스트를 실행합니다. |

URL 옵션: `?lang=en|zh` · `?timer`(스로틀된 창을 위한 setTimeout 루프) · `?record`(프레임 단위 녹화 모드).

## 브라우저 지원

| | 데모와 WebGL 엔진 | DOM 엔진 |
|---|---|---|
| Chrome / Edge / Opera / Arc | ✅ | ✅ 실제 굴절 |
| Safari 15+(macOS, iOS) | ✅ | 프로스트 대체 |
| Firefox | ✅ | 프로스트 대체 |

WebGL2가 필요합니다. 데모 단축키: <kbd>Space</kbd> 비교 · <kbd>P</kbd> 패널 · <kbd>D</kbd> 디버그 뷰.

## 프로젝트 구조

```
index.html, style.css, js/        데모 — js/shaders.js(GLSL), js/app.js, js/content.js, js/panel.js, js/i18n.js
src/liquid-glass.src.js           라이브러리 소스(셰이더는 빌드 시 주입)
dist/liquid-glass.js              빌드된 라이브러리, UMD
skills/liquid-glass/              AI 스킬: SKILL.md, references/, examples/, assets/liquid-glass.js
tools/                            build-lib.mjs, build-site.mjs, check.mjs, make-assets.mjs, record.mjs, record-lib.mjs, smoke.mjs, browser-checks.mjs
docs/media/                       demo.mp4, WebP 클립, 스크린샷
CHANGELOG.md                      릴리스 이력
package.json                      npm 스크립트(build, serve, check, smoke, record, assets, site, deploy)
```

## 버전 기록

**1.3.0**부터 Ask Siri 예제의 Clear 유리 재질이 기본값입니다. 이전 효과를 사용하려면 `preset: 'classic'`을 지정하세요. 자세한 내용은 [CHANGELOG.md](CHANGELOG.md)를 참고하세요. 실행 중인 버전은 `LiquidGlass.version`에서 확인할 수 있습니다.

## 참고

- Apple — Liquid Glass 개요, WWDC25 "Meet Liquid Glass", [HIG · Materials](https://developer.apple.com/design/human-interface-guidelines/materials)(regular와 clear)
- Nick Heer — [On Liquid Glass](https://pxlnv.com/blog/on-liquid-glass/)(실제 스크린샷)
- Chris Feijoo — [Liquid Glass in the browser: refraction with CSS and SVG](https://kube.io/blog/liquid-glass-css-svg/)(표면 프로파일, 스넬 변위 맵)
- [Liquid Glass Studio](https://github.com/iyinchao/liquid-glass-studio)(SDF 병합, 가장자리 계수)
- Jorge Jimenez — *Next Generation Post Processing in Call of Duty: Advanced Warfare*(13-tap 다운샘플)
- Björn Ottosson — [OKLab](https://bottosson.github.io/posts/oklab/)

Liquid Glass는 Apple Inc.의 상표입니다. 이 프로젝트는 독립적인 구현이며 Apple과 관련이 없습니다.

## 라이선스

[MIT](LICENSE) © lzq20121022-tech
