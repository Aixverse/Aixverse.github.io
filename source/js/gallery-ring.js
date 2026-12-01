/*!
 * 首页右卡「AI × Crypto」环形 logo 动效
 * 改编自 Gallery Heading（ThreeUI Community，MIT，Meng To / Design+Code）
 * 用途：把今日推荐卡 #todayCard 的封面换成会缓慢自转的 logo 圆环（两套配色随主题切换）
 * 左卡 #random-banner 保留背景图（hello 素材），不参与本动效
 */
(function () {
  'use strict';

  var CFG = {
    ring: 0.385,      // 环半径 = 卡片高度 × 该比例
    tile: 0.50,      // 卡片边长 = 环半径 × 该比例
    n: 10,           // 环上卡片数量
    axis: 25.5,      // 环面倾角（度）
    ratio: 0.492,    // 透视压扁比例
    dist: 13,        // 透视距离（越小立体感越强）
    cx: 0.55,        // 环心横向位置（占卡片宽度比例）
    cy: 0.40,        // 环心纵向位置（占卡片高度比例）
    dur: 26,         // 转一圈的秒数
    phase: 93        // 起始相位（度）
  };

  /* 12 个 logo：AI / 加密交替 */
  var LOGOS = [
    { file: 'chatgpt.png', color: '#10a37f', invertDark: true },
    { file: 'bitcoin.png', color: '#f7931a' },
    { file: 'claude.png', color: '#d97757' },
    { file: 'ethereum.png', color: '#627eea', invertDark: true },
    { file: 'codex.png', color: '#818cf8' },
    { file: 'solana.png', color: '#14f195' },
    { file: 'deepseek.png', color: '#4d6bfe' },
    { file: 'binance.png', color: '#f0b90b' },
    { file: 'workbuddy.png', color: '#7c5cf0', invertDark: true },
    { file: 'okx.png', color: '#5eead4', invertDark: true },
    { file: 'paste-color.png', color: '#8b5cf6' },
    { file: 'hype.png', color: '#50e3c2' }
  ];

  var PALETTE = {
    dark: { bg: '#0a0b12', card: '#1b1e2b', tint: 0.46, edge: 0.45, blur: 30, glow: 1 },
    light: { bg: '#ffffff', card: '#ffffff', tint: 0.55, edge: 0.42, blur: 20, glow: 0.5 }
  };

  var TS = 256;                       // 贴图分辨率
  var SANS = '"Helvetica Neue",Helvetica,"Inter",Arial,system-ui,sans-serif';

  var textures = { front: [], back: [] };
  var loaded = 0;

  function mkc(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function hexRgba(hex, a) {
    var h = hex.replace('#', '');
    return 'rgba(' + parseInt(h.substr(0, 2), 16) + ',' + parseInt(h.substr(2, 2), 16) + ',' + parseInt(h.substr(4, 2), 16) + ',' + a + ')';
  }

  /* ---------- 贴图 ---------- */
  function drawTile(x, cfg, pal, size) {
    x.clearRect(0, 0, size, size);

    /* 卡面 */
    x.fillStyle = pal.card;
    x.fillRect(0, 0, size, size);

    /* 中心主题色光斑 */
    var g = x.createRadialGradient(size / 2, size * 0.46, 0, size / 2, size * 0.46, size * 0.62);
    g.addColorStop(0, hexRgba(cfg.color, pal.tint));
    g.addColorStop(0.55, hexRgba(cfg.color, pal.tint * 0.3));
    g.addColorStop(1, hexRgba(cfg.color, 0));
    x.fillStyle = g;
    x.fillRect(0, 0, size, size);

    /* 描边 */
    x.strokeStyle = hexRgba(cfg.color, pal.edge);
    x.lineWidth = 1.5;
    x.strokeRect(0.75, 0.75, size - 1.5, size - 1.5);

    /* logo + 光晕 */
    var src = (pal === PALETTE.dark && cfg.srcDark) ? cfg.srcDark : cfg.src;
    if (src) {
      var lw = size * 0.54;
      var lx = (size - lw) / 2;
      var ly = (size - lw) / 2 - size * 0.01;
      x.save();
      x.shadowColor = cfg.color;
      x.shadowBlur = pal.blur * (size / TS) * 1.1;
      x.globalAlpha = pal.glow;
      x.drawImage(src, lx, ly, lw, lw);
      x.restore();
      x.drawImage(src, lx, ly, lw, lw);
    }
  }

  function buildTextures(mode) {
    var pal = PALETTE[mode] || PALETTE.dark;
    textures.front = [];
    textures.back = [];
    for (var i = 0; i < CFG.n; i++) {
      var cfg = LOGOS[i % LOGOS.length];
      var c = mkc(TS, TS);
      drawTile(c.getContext('2d'), cfg, pal, TS);
      textures.front.push(c);

      /* 背面：加深，转到后面时更暗 */
      var d = mkc(TS, TS);
      var y = d.getContext('2d');
      y.drawImage(c, 0, 0);
      y.fillStyle = mode === 'light' ? 'rgba(120,120,130,0.3)' : 'rgba(4,5,12,0.55)';
      y.fillRect(0, 0, TS, TS);
      textures.back.push(d);
    }
  }

  /* ---------- 素材 ---------- */
  function makeInverted(img) {
    var c = mkc(img.width, img.height);
    var x = c.getContext('2d');
    x.filter = 'invert(1)';
    x.drawImage(img, 0, 0);
    x.filter = 'none';
    return c;
  }
  LOGOS.forEach(function (cfg) {
    var im = new Image();
    im.onload = function () {
      cfg.src = im;
      if (cfg.invertDark) cfg.srcDark = makeInverted(im);
      if (++loaded === LOGOS.length) boot();
    };
    im.onerror = function () {
      cfg.src = null;
      if (++loaded === LOGOS.length) boot();
    };
    im.src = '/img/logos/' + cfg.file;
  });

  /* ---------- 环面几何 ---------- */
  var ax = CFG.axis * Math.PI / 180;
  var cf = CFG.ratio;
  var sf = Math.sqrt(1 - cf * cf);
  var U = [Math.cos(ax), Math.sin(ax), 0];
  var V = [-Math.sin(ax) * cf, Math.cos(ax) * cf, sf];
  var AXIS = [
    U[1] * V[2] - U[2] * V[1],
    U[2] * V[0] - U[0] * V[2],
    U[0] * V[1] - U[1] * V[0]
  ];

  var state = { host: null, canvas: null, ctx: null, W: 0, H: 0, R: 0, tile: 0, mode: 'dark', raf: 0, visible: true, t0: 0, tNow: 0, ready: false };

  function roundRectPath(x, w, h, r) {
    x.beginPath();
    x.moveTo(-w / 2 + r, -h / 2);
    x.lineTo(w / 2 - r, -h / 2);
    x.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    x.lineTo(w / 2, h / 2 - r);
    x.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    x.lineTo(-w / 2 + r, h / 2);
    x.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    x.lineTo(-w / 2, -h / 2 + r);
    x.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    x.closePath();
  }

  function project(p, cx, cy, R) {
    var k = R * CFG.dist / (CFG.dist - p[2]);
    return [cx + k * p[0], cy + k * p[1], k];
  }

  function drawOne(i, psi, cx, cy, R, tile) {
    var ctx = state.ctx;
    var c = Math.cos(psi), s = Math.sin(psi);
    var C = [c * U[0] + s * V[0], c * U[1] + s * V[1], c * U[2] + s * V[2]];
    var T = [-s * U[0] + c * V[0], -s * U[1] + c * V[1], -s * U[2] + c * V[2]];
    var h = tile / (2 * R);

    var p0 = project(C, cx, cy, R);
    var pT = project([C[0] + T[0] * h, C[1] + T[1] * h, C[2] + T[2] * h], cx, cy, R);
    var pA = project([C[0] - AXIS[0] * h, C[1] - AXIS[1] * h, C[2] - AXIS[2] * h], cx, cy, R);

    var ex = pT[0] - p0[0], ey = pT[1] - p0[1];
    var fx = pA[0] - p0[0], fy = pA[1] - p0[1];
    var det = ex * fy - ey * fx;
    if (det < 0) { ex = -ex; ey = -ey; det = -det; }
    if (det < 0.4) return;

    var img = (C[2] > 0 ? textures.front : textures.back)[i % textures.front.length];
    if (!img) return;

    ctx.save();
    ctx.setTransform(ex * 2 / TS, ey * 2 / TS, fx * 2 / TS, fy * 2 / TS, p0[0], p0[1]);
    roundRectPath(ctx, TS, TS, TS * 0.18);
    ctx.clip();
    ctx.drawImage(img, -TS / 2, -TS / 2, TS, TS);
    ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function render(t) {
    if (!state.ctx || !textures.front.length) return;
    var W = state.W, H = state.H, R = state.R, tile = state.tile;
    var pal = PALETTE[state.mode] || PALETTE.dark;

    state.ctx.setTransform(1, 0, 0, 1, 0, 0);
    state.ctx.clearRect(0, 0, W, H);
    state.ctx.fillStyle = pal.bg;
    state.ctx.fillRect(0, 0, W, H);

    var cx = W * CFG.cx, cy = H * CFG.cy;
    var spin = (t / CFG.dur) * Math.PI * 2;
    var list = [], i;
    for (i = 0; i < CFG.n; i++) {
      var psi = CFG.phase * Math.PI / 180 - i * 2 * Math.PI / CFG.n + spin;
      var c = Math.cos(psi), s = Math.sin(psi);
      list.push({ i: i, psi: psi, z: c * U[2] + s * V[2] });
    }
    list.sort(function (a, b) { return a.z - b.z; });
    for (i = 0; i < list.length; i++) drawOne(list[i].i, list[i].psi, cx, cy, R, tile);
  }

  /* ---------- 时钟 ---------- */
  function loop(now) {
    state.raf = requestAnimationFrame(loop);
    if (!state.ready || !state.visible || document.hidden) return;
    if (!state.t0) state.t0 = now;
    state.tNow = (now - state.t0) / 1000;
    render(state.tNow);
  }

  /* ---------- 尺寸 ---------- */
  function measure() {
    if (!state.host) return;
    var rect = state.host.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 40) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.W = Math.round(rect.width * dpr);
    state.H = Math.round(rect.height * dpr);
    state.canvas.width = state.W;
    state.canvas.height = state.H;
    state.R = Math.min(state.H * CFG.ring, state.W * 0.26);
    state.tile = state.R * CFG.tile;
    state.ready = true;
    render(state.tNow);
  }

  /* ---------- 挂载 ---------- */
  function themeMode() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function mount() {
    var host = document.getElementById('todayCard');
    if (!host || host.classList.contains('gh-ring-on')) return;
    if (window.innerWidth <= 1200) return; // 窄屏 todayCard 隐藏，不渲染

    var canvas = document.createElement('canvas');
    canvas.className = 'gh-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.insertBefore(canvas, host.firstChild);
    host.classList.add('gh-ring-on');

    state.host = host;
    state.canvas = canvas;
    state.ctx = canvas.getContext('2d');
    state.mode = themeMode();

    buildTextures(state.mode);
    measure();

    if (!state.raf) state.raf = requestAnimationFrame(loop);

    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { measure(); });
      ro.observe(host);
    }

    /* 主题切换：换配色后重建贴图 */
    var mo = new MutationObserver(function () {
      var m = themeMode();
      if (m === state.mode) return;
      state.mode = m;
      buildTextures(m);
      render(state.tNow);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    /* 卡片不在视口时停掉绘制 */
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) {
        state.visible = es[0].isIntersecting;
      }, { threshold: 0 }).observe(host);
    }
  }

  function boot() {
    buildTextures(themeMode());
    mount();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { if (loaded === LOGOS.length) mount(); });
  } else if (loaded === LOGOS.length) {
    mount();
  }

  /* 主题的 pjax 回到首页时重新挂载 */
  ['pjax:complete', 'pjax:success', 'pjax:end'].forEach(function (ev) {
    document.addEventListener(ev, function () { setTimeout(mount, 60); });
  });

  window.addEventListener('resize', function () { measure(); });

  window.__ghRing = state;
})();
