/* ============================================
   显示模式切换：只有浅色 / 深色两态，默认深色
   （原来的"跟随系统"已去掉）
   主题自带的 #darkmode 按钮也负责浅色/深色，
   这里保留一个文字状态按钮，保证任何时候都能看清当前模式。
   ============================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'theme';
  var MODE_KEY = 'theme-mode-pref'; // light / dark

  function getPref() {
    // 只有明确选过浅色才是浅色；没选过、"跟随系统"遗留值，都按深色
    return localStorage.getItem(MODE_KEY) === 'light' ? 'light' : 'dark';
  }

  // 首次访问或旧的自适应值：统一落到深色（head 内联脚本已先做过一次，这里兜底）
  (function normalize() {
    var p = localStorage.getItem(MODE_KEY);
    if (!p || p === 'auto') {
      localStorage.setItem(MODE_KEY, 'dark');
      localStorage.setItem(STORAGE_KEY, 'dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  })();

  function setPref(mode) {
    localStorage.setItem(MODE_KEY, mode);
    localStorage.setItem(STORAGE_KEY, mode);
  }

  function applyTheme(mode) {
    document.documentElement.setAttribute('data-theme', mode);
    if (window.anzhiyu && typeof window.anzhiyu.handleThemeChange === 'function') {
      window.anzhiyu.handleThemeChange(mode);
    }
  }

  function updateButtons() {
    var pref = getPref();
    var btn = document.getElementById('darkmode-auto');
    if (btn) {
      btn.title = pref === 'dark' ? '当前：深色（点击切浅色）' : '当前：浅色（点击切深色）';
      btn.classList.toggle('active-mode', pref === 'dark');
      var label = btn.querySelector('.mode-label');
      if (label) {
        label.textContent = pref === 'dark' ? 'D' : 'L';
      }
    }
  }

  function injectButton() {
    var container = document.getElementById('rightside-config-hide') ||
                    document.getElementById('rightside-config-show');
    if (!container || document.getElementById('darkmode-auto')) return;

    var btn = document.createElement('button');
    btn.id = 'darkmode-auto';
    btn.type = 'button';
    btn.innerHTML = '<span class="mode-label" style="font-size:0.9em;font-weight:700;">D</span>';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var next = getPref() === 'dark' ? 'light' : 'dark';
      setPref(next);
      applyTheme(next);
      updateButtons();
    });
    container.appendChild(btn);
    updateButtons();
  }

  // 页面加载完成后注入
  function init() {
    injectButton();
    // 主题 Pjax 切换页面后重新注入
    document.addEventListener('pjax:complete', injectButton);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
