/* ============================================
   显示模式三态切换：浅色 → 深色 → 跟随系统
   主题自带的 #darkmode 按钮负责浅色/深色，
   这里新增一个 #darkmode-auto 按钮负责跟随系统。
   ============================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'theme';
  var MODE_KEY = 'theme-mode-pref'; // light / dark / auto

  function getPref() {
    return localStorage.getItem(MODE_KEY) || 'dark'; // 默认深色
  }

  // 首次访问：默认深色（heo 蓝调）——初始化已在 head 内联脚本完成，这里兜底
  if (!localStorage.getItem(MODE_KEY) && !localStorage.getItem(STORAGE_KEY)) {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem(STORAGE_KEY, 'dark');
  }

  function setPref(mode) {
    localStorage.setItem(MODE_KEY, mode);
  }

  // 跟随系统：清除主题的手动锁定，让 autoChangeMode 接管
  function followSystem() {
    localStorage.removeItem(STORAGE_KEY);
    setPref('auto');
    var dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(dark ? 'dark' : 'light');
    updateButtons();
  }

  function applyTheme(mode) {
    document.documentElement.setAttribute('data-theme', mode);
    if (window.anzhiyu && typeof window.anzhiyu.handleThemeChange === 'function') {
      window.anzhiyu.handleThemeChange(mode);
    }
  }

  // 监听系统主题变化（仅 auto 模式下生效）
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var listener = function (e) {
      if (getPref() === 'auto') {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    };
    if (mq.addEventListener) {
      mq.addEventListener('change', listener);
    } else if (mq.addListener) {
      mq.addListener(listener);
    }
  }

  function updateButtons() {
    var pref = getPref();
    var btn = document.getElementById('darkmode-auto');
    if (btn) {
      btn.title = pref === 'auto' ? '当前：跟随系统（点击切浅色）' :
                  pref === 'dark' ? '当前：深色（点击切跟随系统）' :
                                    '当前：浅色（点击切深色）';
      btn.classList.toggle('active-mode', pref === 'auto');
      // 用文字符号标识状态（不依赖主题图标字体，保证一定显示）
      var label = btn.querySelector('.mode-label');
      if (label) {
        label.textContent = pref === 'auto' ? 'A' : pref === 'dark' ? 'D' : 'L';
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
    btn.innerHTML = '<span class="mode-label" style="font-size:0.9em;font-weight:700;">A</span>';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var pref = getPref();
      if (pref === 'light') {
        // 浅色 -> 深色
        setPref('dark');
        localStorage.setItem(STORAGE_KEY, 'dark');
        applyTheme('dark');
      } else if (pref === 'dark') {
        // 深色 -> 跟随系统
        followSystem();
      } else {
        // 跟随系统 -> 浅色
        setPref('light');
        localStorage.setItem(STORAGE_KEY, 'light');
        applyTheme('light');
      }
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
