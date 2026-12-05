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

  function init() {
    var h = document.getElementById('site-title');
    if (!h) return;
    if (h.getAttribute('data-tw') === 'on') return;

    var text = (h.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text) return;

    // 不在首页横幅上就不处理（文章页等其他页面没有 #site-title）
    var header = h.closest ? h.closest('#page-header') : null;
    if (!header) return;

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
