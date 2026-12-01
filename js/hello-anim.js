/*!
 * 首页左上卡「生活明朗 万物可爱」的 hello 动效
 * 深色：WWDC24 透明 Lottie（矢量，任意缩放都清晰，按需加载 lottie.min.js）
 * 浅色：wwdc24-hello-white.webp（白底动图，WebP 不支持时回落到 .gif）
 * 只在首页、且卡片可见时挂载；pjax 回首页会重新挂载
 */
(function () {
  'use strict';

  var host = null;
  var wrap = null;
  var anim = null;
  var mode = null;
  var loading = false;
  var pending = null;

  function themeMode() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function loadLottie(cb) {
    if (window.lottie) return cb();
    if (loading) { pending = cb; return; }
    loading = true;
    var s = document.createElement('script');
    s.src = '/js/lottie.min.js';
    s.onload = function () {
      loading = false;
      var p = pending; pending = null;
      cb();
      if (p && p !== cb) p();
    };
    s.onerror = function () { loading = false; pending = null; };
    document.head.appendChild(s);
  }

  function clear() {
    if (anim) {
      try { anim.destroy(); } catch (e) { /* ignore */ }
      anim = null;
    }
    if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
    wrap = null;
  }

  function build() {
    host = document.getElementById('random-banner');
    if (!host) return;
    /* 窄屏这张卡被主题隐藏（宽度为 0），不必加载 300KB 的 lottie */
    if (host.getBoundingClientRect().width < 260) return;

    var m = themeMode();
    if (wrap && m === mode) return;

    clear();
    mode = m;
    wrap = document.createElement('div');
    wrap.className = 'hello-anim';

    if (m === 'dark') {
      loadLottie(function () {
        if (!wrap || !window.lottie) return;
        anim = window.lottie.loadAnimation({
          container: wrap,
          renderer: 'svg',
          loop: true,
          autoplay: true,
          path: '/img/hello/wwdc24-hello-transparent.json'
        });
      });
    } else {
      var img = document.createElement('img');
      img.src = '/img/hello/wwdc24-hello-white.webp';
      img.alt = 'WWDC24 hello';
      img.onerror = function () { img.src = '/img/hello/wwdc24-hello-white.gif'; };
      img.decoding = 'async';
      wrap.appendChild(img);
    }

    host.appendChild(wrap);
    host.classList.add('hello-on');
  }

  function start() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', build);
    } else {
      build();
    }
  }

  start();

  ['pjax:complete', 'pjax:success', 'pjax:end'].forEach(function (ev) {
    document.addEventListener(ev, function () { setTimeout(build, 80); });
  });

  if (window.MutationObserver) {
    new MutationObserver(function () {
      if (!host || !host.isConnected) return;
      if (themeMode() !== mode) build();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  var rt = 0;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(build, 200);
  });

  window.__helloAnim = function () { return { host: host, mode: mode, anim: anim }; };
})();
