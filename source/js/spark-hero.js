/* 首页横幅：Spark Badge 火花粒子动画（透明 Canvas）
   仅在【深色主题】下启用；浅色主题保持博客原本的横幅，不挂载任何动画。
   动画本体在 /spark/spark-badge.html，以 iframe 叠在横幅最底层，不接管滚动与点击。 */
(function () {
  'use strict';

  var SRC = '/spark/spark-badge.html?v=4';
  var frame = null;
  var resizeTimer = 0;

  function heroHeader() {
    var header = document.getElementById('page-header');
    if (!header) return null;
    return header.classList.contains('full_page') ? header : null;
  }

  /* 主题用 html[data-theme="dark"|"light"] 标记，跟随系统时也会写这个属性 */
  function isDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  /* 屏幕越窄粒子越少，避免手机端白烧电 */
  function currentControls() {
    var w = window.innerWidth || document.documentElement.clientWidth || 0;
    if (w < 768) {
      return { speed: 1, particleAmount: 0.6, rainAmount: 0.65, turbulence: 1, spread: 1 };
    }
    if (w < 1180) {
      return { speed: 1, particleAmount: 0.82, rainAmount: 0.9, turbulence: 1, spread: 1 };
    }
    return { speed: 1, particleAmount: 1, rainAmount: 1, turbulence: 1, spread: 1 };
  }

  function pushControls() {
    if (!frame || !frame.contentWindow) return;
    try {
      frame.contentWindow.postMessage(
        { type: 'spark-badge-controls', controls: currentControls() },
        '*'
      );
    } catch (e) {}
  }

  function mount() {
    var header = heroHeader();
    if (!header) return;

    /* 浅色主题：不挂载，顺手把可能残留的动画层清掉 */
    if (!isDark()) {
      unmount(header);
      return;
    }

    if (header.dataset.sparkHero === 'on') {
      /* 已挂载，只同步一次密度预算（切换回深色时也可能走到这里） */
      if (frame && frame.parentNode === header) pushControls();
      return;
    }

    header.dataset.sparkHero = 'on';
    header.classList.add('spark-hero');

    frame = document.createElement('iframe');
    frame.className = 'spark-hero-frame';
    frame.src = SRC;
    frame.title = 'Spark badge';
    frame.setAttribute('scrolling', 'no');
    frame.setAttribute('tabindex', '-1');
    frame.setAttribute('aria-hidden', 'true');
    frame.addEventListener('load', pushControls);
    header.insertBefore(frame, header.firstChild);
  }

  function unmount(header) {
    header = header || heroHeader();
    if (!header) return;
    var el = header.querySelector('.spark-hero-frame');
    if (el && el.parentNode) el.parentNode.removeChild(el);
    header.classList.remove('spark-hero');
    delete header.dataset.sparkHero;
    frame = null;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }

  /* 主题切换：html 上的 data-theme 一变，立刻装卸动画 */
  var themeWatcher = new MutationObserver(function () {
    mount();
  });
  themeWatcher.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  /* 视口变化时同步粒子预算 */
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(pushControls, 250);
  });

  /* 主题开了 PJAX，回首页时横幅是新的节点，得重新挂 */
  document.addEventListener('pjax:complete', function () {
    frame = null;
    mount();
  });
  document.addEventListener('hexo-pjax:complete', function () {
    frame = null;
    mount();
  });
})();
