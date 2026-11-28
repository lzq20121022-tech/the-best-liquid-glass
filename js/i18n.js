/* =====================================================================
 *  i18n：中文 / English
 *  优先级：?lang=xx  >  localStorage  >  浏览器语言
 *  静态文案：data-zh / data-en（innerHTML）、data-zh-aria / data-en-aria、
 *            data-zh-title / data-en-title
 * ===================================================================== */
(function () {
  const LG = (window.LG = window.LG || {});
  let lang = 'en';
  try {
    const q = new URLSearchParams(location.search).get('lang');
    const saved = localStorage.getItem('lg-lang');
    lang = q || saved || ((navigator.language || 'en').toLowerCase().startsWith('zh') ? 'zh' : 'en');
  } catch (e) {
    lang = (navigator.language || 'en').toLowerCase().startsWith('zh') ? 'zh' : 'en';
  }
  if (lang !== 'zh') lang = 'en';
  LG.lang = lang;
  LG.t = (zh, en) => (lang === 'zh' ? zh : en);
  LG.setLang = (l) => {
    try { localStorage.setItem('lg-lang', l); } catch (e) { /* 隐私模式下 localStorage 不可写，忽略 */ }
    const u = new URL(location.href);
    u.searchParams.set('lang', l);
    location.href = u.toString();
  };
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';

  /* 静态 DOM 文案：三类属性一次过 */
  const ATTRS = [
    ['data-zh', 'data-en', (el, v) => { el.innerHTML = v; }],
    ['data-zh-aria', 'data-en-aria', (el, v) => el.setAttribute('aria-label', v)],
    ['data-zh-title', 'data-en-title', (el, v) => el.setAttribute('title', v)],
  ];
  function applyI18n(root) {
    const scope = root || document;
    for (const [zhAttr, enAttr, set] of ATTRS) {
      scope.querySelectorAll(`[${zhAttr}]`).forEach((el) => {
        const v = lang === 'zh' ? el.getAttribute(zhAttr) : el.getAttribute(enAttr);
        if (v !== null) set(el, v);
      });
    }
    document.title = LG.t('液态玻璃实验室 · The Best Liquid Glass', 'The Best Liquid Glass · Lab');
  }
  LG.applyI18n = applyI18n;

  /* 语言按钮的接线放在这里：即使 WebGL 初始化失败、app.js 提前退出，
     语言切换也必须可用（降级页面上这是唯一的可交互控件）。 */
  function wireLangButtons() {
    document.querySelectorAll('.lang button').forEach((b) => {
      const on = b.dataset.lang === lang;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
      b.addEventListener('click', () => { if (b.dataset.lang !== LG.lang) LG.setLang(b.dataset.lang); });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyI18n();
    wireLangButtons();
  });
})();
