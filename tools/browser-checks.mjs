// Browser regressions that a screenshot alone cannot catch. Run via npm run smoke.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Independent reference values for the Ask Siri scene and the 1.2 material.
const CLEAR = { frost: 3, veil: 0.08, adapt: 0, bright: 1.06, sat: 1.15, disp: 0.1, dispN: 9 };
const CLASSIC = { frost: 0.5, veil: 0.035, adapt: 1, bright: 1.04, sat: 1.35, disp: 0.16, dispN: 10 };

export async function checkLibrary(browser, base, note) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.setContent(`<main style="width:320px;height:160px">
    <div id="box" style="width:64px;height:40px;background-color:red!important;--lg-fg:orange" data-lg-tone="custom"></div>
    <nav style="display:flex;width:240px;height:48px">
      <button style="flex:1;scale:1;transition:color 1s" aria-pressed="false">A</button>
      <button style="flex:1" disabled>B</button>
      <button style="flex:1">C</button>
    </nav>
  </main>`);
  await page.addScriptTag({ url: base + '/dist/liquid-glass.js' });
  const materials = await page.evaluate((keys) => {
    const pick = (p) => Object.fromEntries(keys.map((k) => [k, p[k]]));
    const result = [pick(LiquidGlass.defaults)];
    for (const engine of ['webgl', 'dom']) {
      for (const preset of [undefined, 'default', 'clear', 'classic']) {
        const lg = LiquidGlass.create({ container: 'main', engine, preset, background: '#321', respectReducedTransparency: false });
        if (!lg.engine.startsWith(engine)) throw Error('Material test could not start ' + engine);
        result.push(pick(lg.params));
        if (engine === 'dom' && preset === undefined) {
          lg.add('#box', { tone: 'dark' });
          const box = document.querySelector('#box');
          if (box.dataset.lgTone !== 'dark' || box.style.backgroundColor !== 'rgba(255, 255, 255, 0.08)') {
            throw Error('Clear must keep its light veil on a dark surface');
          }
        }
        lg.destroy();
      }
    }
    return result;
  }, Object.keys(CLEAR));
  assert.deepEqual(materials, [CLEAR, CLEAR, CLEAR, CLEAR, CLASSIC, CLEAR, CLEAR, CLEAR, CLASSIC]);
  note('Clear by default and classic on request in both engines');
  await page.evaluate(() => {
    const container = document.querySelector('main');
    for (const background of ['#123', '#123456', 'rgb(22,33,50)', 'hsl(90 80% 70%)', 'red']) {
      const lg = LiquidGlass.create({ container, background });
      if (lg.engine !== 'webgl' || !lg._engine.bg) throw Error('Failed CSS background ' + background);
      lg.destroy();
    }
    const bad = LiquidGlass.create({ container, background: { colors: ['invalid-stop'] } });
    if (bad.engine === 'webgl' || container.querySelector('canvas') || container.style.isolation || container.style.position) {
      throw Error('Failed WebGL creation left the page mutated');
    }
    bad.destroy();
  });
  note('CSS colors and WebGL initialization rollback');

  for (const engine of ['dom', 'webgl']) {
    await page.evaluate((kind) => {
      window.lg = LiquidGlass.create({ engine: kind, container: 'main', background: '#123456' });
      if (!lg.engine.startsWith(kind)) throw Error('Unexpected engine ' + lg.engine);
      lg.add('#box', { draggable: true }).add('#box', { draggable: true }).moveTo('#box', 18, 12, false);
      lg.tabbar('nav');
      window.changes = [];
      window.tabs = lg.tabbar('nav', { onChange: (i) => changes.push(i) });
    }, engine);
    await page.waitForFunction(() => tabs.inited);
    assert.equal(await page.$eval('#box', (el) => el.style.translate), '18px 12px');
    await page.focus('button');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'C');
    await page.focus('button');
    await page.keyboard.press('Enter');
    await page.evaluate(() => tabs.select(2, false));
    await page.waitForFunction(() => {
      const center = (el) => el.getBoundingClientRect().left + el.offsetWidth / 2;
      return Math.abs(center(tabs.pill) - center(tabs.items[2])) < 1;
    });
    assert.deepEqual(await page.evaluate(() => changes), [2, 0, 2]);
    await page.evaluate(() => {
      const bar = document.querySelector('nav');
      if (bar.querySelectorAll('.lg-tab-pill').length !== 1) throw Error('Duplicate tab controller');
      if (tabs.items[2].getAttribute('aria-pressed') !== 'true') throw Error('Wrong tab state');
      bar.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 2, clientX: 20 }));
      window.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 2 }));
      if (tabs.sel !== 2) throw Error('Cancelled drag selected an item');
      lg.remove(['#box', 'nav'].map((s) => document.querySelector(s)));
      tabs.select(0);
      const el = document.querySelector('#box'), first = bar.querySelector('button');
      if (document.querySelector('.lg-tab-drop,.lg-tab-pill,.lg-glass,svg filter') ||
          lg._engine.items.length || lg._engine.tabbars.length || changes.length !== 3) throw Error('Controller survived remove()');
      if (el.dataset.lgTone !== 'custom' || el.style.getPropertyValue('--lg-fg') !== 'orange' ||
          el.style.backgroundColor !== 'red' || el.style.getPropertyPriority('background-color') !== 'important' ||
          el.style.translate || first.style.scale !== '1' || first.getAttribute('aria-pressed') !== 'false' ||
          !first.style.transition.includes('color')) throw Error('Lost author styles or attributes');
      lg.destroy();
      lg.destroy();
    });
    note(engine + ' motion, keyboard, cancellation and teardown');
  }

  const result = await page.evaluate(() => {
    window.lg = LiquidGlass.create({ container: 'main', background: '#123456' });
    lg.add('#box', { tone: 'dark' });
    const e = lg._engine, gl = e.gl;
    cancelAnimationFrame(e._raf); // deterministic frames, including the first pixel readback
    const draw = gl.drawArrays.bind(gl);
    let calls = 0;
    gl.drawArrays = (...args) => { calls++; draw(...args); };
    const step = () => { calls = 0; e.render(1 / 60); return calls; };
    const initial = step();
    const rgba = new Uint8Array(4);
    gl.readPixels(280, 20, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    const idle = Array.from({ length: 5 }, step);
    lg.moveTo('#box', 30, 15, false);
    const moved = step();
    lg.set({ lightAngle: 50 });
    const relit = step();
    e.container.style.width = '260px';
    const resized = step();
    const cv = document.createElement('canvas');
    e.setBackground(cv);
    const live = [step(), step()];
    return { initial, pixel: [...rgba], idle, moved, relit, resized, live };
  });
  assert.deepEqual(result, {
    initial: 8, pixel: [18, 52, 86, 255], idle: [0, 0, 0, 0, 0], moved: 1, relit: 1, resized: 8, live: [8, 8],
  });
  note('WebGL pixels, idle frames, glass-only changes, resize and live canvas');
  await page.evaluate(() => {
    const e = lg._engine;
    const ext = e.gl.getExtension('WEBGL_lose_context');
    e.canvas.addEventListener('webglcontextlost', () => setTimeout(() => ext.restoreContext(), 50), { once: true });
    e.canvas.addEventListener('webglcontextrestored', () => {
      e.render(1 / 60);
      window.restored = e.gl.getError() === e.gl.NO_ERROR && e.cw === 260;
    }, { once: true });
    ext.loseContext();
  });
  await page.waitForFunction(() => window.restored);
  await page.evaluate(() => lg.destroy());
  assert.deepEqual(errors, []);
  await page.close();
  note('WebGL context loss and recovery');
}

export async function checkDemo(browser, base, note) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewport({ width: 480, height: 640, hasTouch: true, isMobile: true });
  await page.goto(base + '/?lang=en');
  await page.tap('#openPanel');
  await page.waitForSelector('#panel', { visible: true });
  const looks = await page.evaluate((keys) => {
    const input = (k) => document.querySelector('input[id^="ctrl-' + k + '-"]');
    const read = () => Object.fromEntries(keys.map((k) => [k, Number(input(k).value)]));
    const choose = (label) => [...document.querySelectorAll('#controls button')].find((b) => b.textContent === label).click();
    const initial = read();
    choose('Clear prism');
    const classic = read();
    for (const k of keys) input(k).dispatchEvent(new MouseEvent('dblclick'));
    const reset = read();
    choose('Apple Regular');
    choose('Apple Clear (default)');
    return [initial, classic, reset, read()];
  }, Object.keys(CLEAR));
  assert.deepEqual(looks, [CLEAR, CLASSIC, CLEAR, CLEAR]);
  note('demo defaults, preset switching and double-click reset');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#openPanel', { visible: true });
  await page.keyboard.press('p');
  await page.waitForSelector('#panel', { visible: true });
  assert.equal(await page.$eval('#collapse', (el) => el.getAttribute('aria-expanded')), 'true');
  note('mobile touch panel and keyboard shortcuts');

  // Exercise both legs of the Picsum CDN redirect without requiring internet access.
  const file = new URL('../.site/skills/liquid-glass/examples/assets/photo.jpg', import.meta.url);
  const image = readFileSync(file);
  let offline = false;
  const headers = { 'Access-Control-Allow-Origin': '*' };
  await page.setCacheEnabled(false);
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const host = new URL(req.url()).hostname;
    if (host === 'picsum.photos') return req.respond({ status: 302, headers: { ...headers, location: 'https://fastly.picsum.photos' + new URL(req.url()).pathname } });
    if (host === 'fastly.picsum.photos') return req.respond({ status: 200, headers, contentType: 'image/jpeg', body: offline ? 'invalid image' : image });
    return req.continue();
  });
  const scene = 'select[id^="ctrl-scene-"]';
  const toast = async (text) => {
    try {
      await page.waitForFunction((s) => document.getElementById('toast').textContent.includes(s), { timeout: 12000 }, text);
    } catch (err) {
      const actual = await page.$eval('#toast', (el) => el.textContent);
      throw new Error(`Expected toast containing "${text}", got "${actual}". ${errors.join(', ')}`, { cause: err });
    }
  };
  await page.select(scene, 'photo');
  await toast('Image loaded');
  offline = true;
  await page.evaluate(() => [...document.querySelectorAll('#controls button')].find((el) => el.textContent === 'Next photo').click());
  await toast('bundled photo');
  await (await page.$('#file')).uploadFile(fileURLToPath(file));
  await toast('Image loaded');
  assert.equal(await page.$eval(scene, (el) => el.value), 'upload');
  await page.select(scene, 'grid');
  await page.evaluate(() => {
    const data = new DataTransfer();
    data.items.add(new File(['broken'], 'broken.png', { type: 'image/png' }));
    document.querySelector('#stage').dispatchEvent(new DragEvent('drop', { dataTransfer: data }));
  });
  await toast('Could not load');
  assert.equal(await page.$eval(scene, (el) => el.value), 'grid');
  await page.evaluate(() => {
    const data = new DataTransfer();
    data.items.add(new File(['broken'], 'late.png', { type: 'image/png' }));
    document.querySelector('#stage').dispatchEvent(new DragEvent('drop', { dataTransfer: data }));
    const s = document.querySelector('select[id^="ctrl-scene-"]');
    s.value = 'wallpaper';
    s.dispatchEvent(new Event('change'));
  });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await page.$eval(scene, (el) => el.value), 'wallpaper');
  assert.equal(await page.$eval('#err', (el) => el.hidden), true);
  assert.deepEqual(errors, []);
  await page.close();
  note('photo redirect, offline fallback, failed upload and scene changes');

  const fallback = await browser.newPage();
  await fallback.evaluateOnNewDocument(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : get.call(this, type, ...args);
    };
  });
  await fallback.goto(base + '/?lang=en');
  await fallback.waitForSelector('#err', { visible: true });
  await Promise.all([fallback.waitForNavigation(), fallback.click('button[data-lang="zh"]')]);
  assert.match(await fallback.$eval('#err', (el) => el.textContent), /不支持 WebGL2/);
  await fallback.close();
  note('no-WebGL language switch');
}
