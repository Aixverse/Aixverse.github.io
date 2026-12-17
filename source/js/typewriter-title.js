/* ============================================
   首页标题打字机效果
   - 只作用于首页横幅的 #site-title
   - 底层放一行透明占位文字，保证标题居中位置不抖
   - 只在首次打开首页时打一遍；pjax 切页回来不再重播
   - 系统开启"减少动态效果"时直接显示完整标题
   ============================================ */
(function () {
  'use strict';

  var START_DELAY = 450;   // 进入页面后停顿多久开始打字
  var TYPE_SPEED = 75;     // 每个字符 75ms
  var SPACE_SPEED = 55;    // 空格稍快
  var PUNCT_PAUSE = 320;   // 逗号句号后停一下
  var CARET_HOLD = 1300;   // 打完光标停留多久后淡出

  var PUNCT = ',.;:!?，。；：！？';

  function reduced() {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  }

  /* 样式由脚本自带一份。
     custom.css 在 Cloudflare 上有 4 小时浏览器缓存，老访客可能还是旧样式；
     若只靠 custom.css，旧样式下占位层不会被隐藏，标题会重影。
     这里直接把规则写进页面，保证任何缓存状态下都正常。 */
  var CSS = [
    '#site-title[data-tw="on"]{text-align:center;white-space:nowrap}',
    '#site-title[data-tw="on"] .tw-box{position:relative;display:inline-block;vertical-align:top;max-width:100%}',
    '#site-title[data-tw="on"] .tw-ghost{visibility:hidden}',
    '#site-title[data-tw="on"] .tw-shown{position:absolute;left:0;top:0;white-space:nowrap}',
    '#site-title[data-tw="on"] .tw-caret{display:inline-block;width:2px;height:0.88em;margin-left:0.07em;background:currentColor;vertical-align:-0.08em;animation:tw-caret-blink 1s steps(1) infinite}',
    '@keyframes tw-caret-blink{0%,49%{opacity:1}50%,100%{opacity:0}}',
    '#site-title.tw-caret-fade .tw-caret{animation:none;opacity:0;transition:opacity 0.6s ease}',
    '@media screen and (max-width:768px){',
    '#site-title[data-tw="on"],#site-title[data-tw="on"] .tw-shown{white-space:normal !important;position:static !important}',
    '#site-title[data-tw="on"] .tw-ghost{display:none !important}',
    'html[data-theme="dark"] #page-header.spark-hero #site-title{font-size:clamp(1.25rem,5.5vw,1.8rem) !important}',
    'html:not([data-theme="dark"]) #page-header.full_page #site-title{font-size:clamp(1.25rem,5.5vw,1.8rem) !important}',
    '}'
  ].join('');

  function ensureStyle() {
    if (document.getElementById('tw-style')) return;
    var st = document.createElement('style');
    st.id = 'tw-style';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function init() {
    var h = document.getElementById('site-title');
    if (!h) return;
    if (h.getAttribute('data-tw') === 'on') return;

    var text = (h.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text) return;

    // 不在首页横幅上就不处理（文章页等其他页面没有 #site-title）
    var header = h.closest ? h.closest('#page-header') : null;
    if (!header) return;

    ensureStyle();

    // 手机端或减少动态效果时直接展示完整标题，避免初始清空导致首屏 H1 不可见或 nowrap 溢出
    var isMobile = window.innerWidth <= 768;
    if (reduced() || isMobile) {
      h.setAttribute('aria-label', text);
      h.textContent = text;
      h.classList.add('tw-done');
      return;
    }

    h.setAttribute('data-tw', 'on');
    h.setAttribute('aria-label', text);

    var box = document.createElement('span');
    box.className = 'tw-box';
    box.setAttribute('aria-hidden', 'true');

    var ghost = document.createElement('span');
    ghost.className = 'tw-ghost';
    ghost.textContent = text;

    var shown = document.createElement('span');
    shown.className = 'tw-shown';

    var caret = document.createElement('span');
    caret.className = 'tw-caret';

    shown.appendChild(caret);
    box.appendChild(ghost);
    box.appendChild(shown);

    h.textContent = '';
    h.appendChild(box);

    function finish() {
      // 确保文字完整（防止中途被打断）
      while (shown.firstChild !== caret) shown.removeChild(shown.firstChild);
      shown.insertBefore(document.createTextNode(text), caret);
      h.classList.add('tw-done');
    }

    if (reduced()) {
      finish();
      caret.style.display = 'none';
      return;
    }

    var i = 0;
    function step() {
      if (i >= text.length) {
        h.classList.add('tw-done');
        return;
      }
      var ch = text.charAt(i);
      i += 1;

      var node = document.createTextNode(ch);
      shown.insertBefore(node, caret);

      var delay = TYPE_SPEED;
      if (ch === ' ') delay = SPACE_SPEED;
      else if (PUNCT.indexOf(ch) !== -1) delay = PUNCT_PAUSE;

      setTimeout(step, delay);
    }

    setTimeout(step, START_DELAY);

    // 打完一段时间后把光标淡掉（类加上后由 CSS 处理过渡）
    setTimeout(function () {
      if (h.classList.contains('tw-done')) {
        h.classList.add('tw-caret-fade');
      }
    }, START_DELAY + text.length * TYPE_SPEED + CARET_HOLD);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
