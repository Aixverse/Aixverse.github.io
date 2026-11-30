/* ============================================================
   深色模式卡片的两个小增强（参考 asorn.cn 的实现）
   1) 鼠标跟随光晕：把指针位置写进卡片 CSS 变量 --mouse-x / --mouse-y
   2) 分类标签配色：按分类名给 .article-categories-original 打 data-tag
   pjax 切换页面后自动重新执行，无需刷新。
   ============================================================ */
(function () {
  'use strict';

  var CARD_SEL = '#random-banner, #home_top .categoryItem, #recent-posts > .recent-post-item';
  var TAG_MAP = {
    '生活': 'green',
    '随笔': 'blue',
    '记录': 'orange',
    'Blockchain': 'purple'
  };

  function isDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  /* ---------- 1. 标签配色 ---------- */
  function paintTags() {
    var els = document.querySelectorAll('#recent-posts .article-categories-original');
    for (var i = 0; i < els.length; i++) {
      var name = (els[i].textContent || '').trim();
      els[i].setAttribute('data-tag', TAG_MAP[name] || 'gray');
    }
  }

  /* ---------- 2. 光晕位置 ---------- */
  document.addEventListener('mousemove', function (e) {
    if (!isDark()) return;
    var target = e.target;
    var el = target && target.closest ? target.closest(CARD_SEL) : null;
    if (!el) return;
    var rect = el.getBoundingClientRect();
    el.style.setProperty('--mouse-x', (e.clientX - rect.left) + 'px');
    el.style.setProperty('--mouse-y', (e.clientY - rect.top) + 'px');
  }, { passive: true });

  /* ---------- 启动 / pjax 重跑 ---------- */
  function boot() {
    paintTags();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  document.addEventListener('pjax:complete', boot);
  document.addEventListener('pjax:success', boot);
  /* 主题在深色/浅色切换后也会重排，补一次 */
  document.addEventListener('themeChange', boot);
})();
