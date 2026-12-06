/*!
 * 首页左上卡「生活明朗 万物可爱」的 hello 动效
 * 深色：WWDC24 透明 Lottie（矢量，任意缩放都清晰，按需加载 lottie.min.js）
 * 浅色：wwdc24-hello-alpha.webp（1344×676 原图抠成透明后裁切，WebP 不支持时回落到静态 PNG）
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
  var vis = true;

  function applyPlay() {
    if (!anim) return;
    try {
      if (vis && !document.hidden) anim.play(); else anim.pause();
    } catch (e) { /* ignore */ }
  }

  /* 卡片滚出视口就暂停：Lottie 是无限循环的矢量动画，
     看不见还在跑，主线程和合成器都白耗。 */
  function watchVisibility() {
    if (!host || !window.IntersectionObserver || host.__helloVis) return;
    var io = new IntersectionObserver(function (es) {
      vis = es[0].isIntersecting;
      applyPlay();
    }, { threshold: 0 });
    io.observe(host);
    host.__helloVis = io;
  }

  /* 画布里“字”占的宽度比例：Lottie 500×500 的字约 96%，透明 WebP 裁切后约 84.6% */
  var INK = { dark: 0.96, light: 0.821 };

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

  /* 取卡片里所有文字的墨迹右边界（相对卡片左边），用于和右边框一起定中线 */
  function textInkRight(box) {
    var scope = host.querySelector('.banners-title') || host;
    if (!scope) return box.width * 0.38;
    var max = 0;
    if (document.createTreeWalker) {
      var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, null, false);
      var n;
      while ((n = walker.nextNode())) {
        if (!n.nodeValue || !n.nodeValue.trim()) continue;
        var rg = document.createRange();
        rg.selectNodeContents(n);
        var r = rg.getBoundingClientRect();
        if (r.width && r.right - box.left > max) max = r.right - box.left;
      }
    }
    return max || box.width * 0.38;
  }

  /* 让“hello”的字形在「文字右边界 → 卡片右边界」这段空白里居中：
     两侧留白相等，右边不再贴边；空间不够时按可用宽度等比缩小，避免被裁切 */
  function place() {
    if (!wrap || !host || !wrap.parentNode) return;
    var box = host.getBoundingClientRect();
    if (box.width < 260) return;

    wrap.style.width = '';
    var w = wrap.getBoundingClientRect().width;
    var ratio = INK[mode] || 0.95;
    var minGap = Math.max(12, box.width * 0.018);
    var textRight = textInkRight(box);
    var space = box.width - textRight;
    var inkW = w * ratio;

    if (inkW > space - minGap * 2) {
      w = Math.max(120, (space - minGap * 2) / ratio);
      wrap.style.width = w + 'px';
      inkW = w * ratio;
    }

    var gap = Math.max(minGap, (space - inkW) / 2);
    /* 视觉上中文标题的墨迹止于最后一个字的右侧竖笔，右边留白要更多才显得居中，
       所以把剩余空间按 2:8 分配：左 20% / 右 80% */
    var slack = space - inkW - minGap * 2;
    if (slack > 0) gap = minGap + slack * 0.2;
    var inset = w * (1 - ratio) / 2;
    wrap.style.left = Math.round(textRight + gap - inset) + 'px';
    wrap.style.right = 'auto';
  }

  function build() {
    host = document.getElementById('random-banner');
    if (!host) return;
    /* 窄屏这张卡被主题隐藏（宽度为 0），不必加载 300KB 的 lottie */
    if (host.getBoundingClientRect().width < 260) return;

    var m = themeMode();
    if (wrap && m === mode) { place(); return; }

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
        applyPlay();
      });
    } else {
      var img = document.createElement('img');
      img.src = '/img/hello/wwdc24-hello-alpha.webp';
      img.alt = 'WWDC24 hello';
      /* WebP 动图不被支持时退回同尺寸的静态 PNG，别用低分辨率 GIF */
      img.onerror = function () { img.src = '/img/hello/wwdc24-hello-fallback.png'; };
      img.onload = place;
      img.decoding = 'async';
      wrap.appendChild(img);
    }

    host.appendChild(wrap);
    host.classList.add('hello-on');
    watchVisibility();
    place();
    window.requestAnimationFrame ? requestAnimationFrame(place) : setTimeout(place, 30);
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

  window.addEventListener('load', function () { setTimeout(place, 60); });

  var rt = 0;
  window.addEventListener('resize', function () {
    place();
    clearTimeout(rt);
    rt = setTimeout(build, 200);
  });

  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () { place(); });
    var attach = function () {
      var el = document.getElementById('random-banner');
      if (el) ro.observe(el);
    };
    document.addEventListener('DOMContentLoaded', attach);
    document.addEventListener('pjax:complete', attach);
    attach();
  }

  window.__helloAnim = function () { return { host: host, mode: mode, anim: anim }; };
})();
