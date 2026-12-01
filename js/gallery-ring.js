/*!
 * 首页右卡「AI × Crypto」环形 logo 动效
 * 改编自 Gallery Heading（ThreeUI Community，MIT，Meng To / Design+Code）
 * 用途：把今日推荐卡 #todayCard 的封面换成会缓慢自转的 logo 圆环（两套配色随主题切换）
 * 左卡 #random-banner 保留背景图（hello 素材），不参与本动效
 */
(function () {
  'use strict';

  var CFG = {
    ring: 0.47,      // 环半径 = 卡片高度 × 该比例
    tile: 0.42,      // 卡片边长 = 环半径 × 该比例
    n: 12,           // 环上卡片数量（6 AI + 6 crypto）
    axis: 18,        // 环面倾角（度）
    ratio: 0.492,    // 透视压扁比例
    dist: 13,        // 透视距离（越小立体感越强）
    cx: 0.485,       // 环心横向位置（占卡片宽度比例）
    cy: 0.468,       // 环心纵向位置（占卡片高度比例）
    dur: 26,         // 转一圈的秒数
    phase: 93,       // 起始相位（度）
    title1: 'AI MEETS',
    title2: 'CRYPTO'
  };

  /* 12 个 logo：AI / 加密交替 */
  var LOGOS = [
    { file: 'chatgpt.png', name: 'CHATGPT', color: '#10a37f', invertDark: true },
    { file: 'bitcoin.png', name: 'BITCOIN', color: '#f7931a' },
    { file: 'claude.png', name: 'CLAUDE', color: '#d97757' },
    { file: 'ethereum.png', name: 'ETHEREUM', color: '#627eea', invertDark: true },
    { file: 'codex.png', name: 'CODEX', color: '#818cf8' },
    { file: 'solana.png', name: 'SOLANA', color: '#14f195' },
    { file: 'deepseek.png', name: 'DEEPSEEK', color: '#4d6bfe' },
    { file: 'binance.png', name: 'BNB CHAIN', color: '#f0b90b' },
    { file: 'workbuddy.png', name: 'WORKBUDDY', color: '#7c5cf0', invertDark: true },
    { file: 'okx.png', name: 'OKX', color: '#5eead4', invertDark: true },
    { file: 'paste-color.png', name: 'AURA', color: '#8b5cf6' },
    { file: 'hype.png', name: 'HYPE', color: '#50e3c2' }
  ];

  var PALETTE = {
    dark: { bg: '#0a0b12', card: '#1c2030', tint: 0.52, edge: 0.55, blur: 32, glow: 1 },
    light: { bg: '#ffffff', card: '#fdfdff', tint: 0.58, edge: 0.3, blur: 22, glow: 0.55 }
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

    /* 描边：浅色底用中性浅灰才看得见，深色底用 logo 主色更亮 */
    x.strokeStyle = pal === PALETTE.light ? 'rgba(22,26,40,0.14)' : hexRgba(cfg.color, pal.edge);
    x.lineWidth = pal === PALETTE.light ? 3 : 2;
    x.strokeRect(1.5, 1.5, size - 3, size - 3);

    /* logo + 光晕 */
    var src = (pal === PALETTE.dark && cfg.srcDark) ? cfg.srcDark : cfg.src;
    if (src) {
      var lw = size * 0.48;
      var lx = (size - lw) / 2;
      var ly = (size - lw) / 2 - size * 0.05;
      x.save();
      x.shadowColor = cfg.color;
      x.shadowBlur = pal.blur * (size / TS) * 1.1;
      x.globalAlpha = pal.glow;
      x.drawImage(src, lx, ly, lw, lw);
      x.restore();
      x.drawImage(src, lx, ly, lw, lw);
    }

    /* 底部品牌小字（卡面缩小后几乎看不清，但按原设计保留） */
    x.save();
    x.font = '600 ' + (size * 0.062).toFixed(2) + 'px ' + SANS;
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    if (x.letterSpacing !== undefined) x.letterSpacing = (size * 0.009).toFixed(2) + 'px';
    x.fillStyle = hexRgba(cfg.color, 0.95);
    x.fillText(cfg.name || '', size / 2, size * 0.9);
    x.restore();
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
      y.fillStyle = mode === 'light' ? 'rgba(120,120,130,0.28)' : 'rgba(6,8,16,0.4)';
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

  var state = { host: null, canvas: null, ctx: null, W: 0, H: 0, R: 0, tile: 0, mode: 'dark', titleLayer: null, raf: 0, visible: true, t0: 0, tNow: 0, ready: false };

  /* 把文字横向缩放到指定宽度，并让大写字高 = cap（和原设计一致的做法） */
  function fitText(x, str, weight, cap, cx, capTop, targetW, color) {
    var probe = 100;
    x.font = weight + ' ' + probe + 'px ' + SANS;
    var m = x.measureText('H');
    var capUnit = (m.actualBoundingBoxAscent || 71) / probe;
    var size = cap / capUnit;
    x.font = weight + ' ' + size.toFixed(2) + 'px ' + SANS;
    var mm = x.measureText(str);
    var inkW = (mm.actualBoundingBoxRight || mm.width) + (mm.actualBoundingBoxLeft || 0);
    var sx = targetW ? targetW / inkW : 1;
    x.save();
    x.fillStyle = color;
    x.textBaseline = 'alphabetic';
    x.textAlign = 'center';
    x.translate(cx, capTop + cap);
    x.scale(sx, 1);
    x.fillText(str, 0, 0);
    x.restore();
  }

  /* 环心大标题：预渲染到离屏画布，每帧夹在前后卡片之间绘制 */
  function buildTitle() {
    if (!state.W || !state.H) return;
    var W = state.W, H = state.H, R = state.R;
    var l1 = state.mode === 'light' ? '#9a9a9e' : '#cdccd7';
    var l2 = state.mode === 'light' ? '#111114' : '#ffffff';
    if (!state.titleLayer) state.titleLayer = mkc(W, H);
    var c = state.titleLayer;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    var x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, W, H);
    var cap = R * 0.148;
    var gap = cap * 1.32;
    var top = H * CFG.cy - (cap + gap) / 2 - R * 0.075;
    var cx = W * CFG.cx;
    fitText(x, CFG.title1, '700', cap, cx, top, R * 0.98, l1);
    fitText(x, CFG.title2, '700', cap, cx, top + gap, R * 1.24, l2);
  }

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
    var drawnTitle = false;
    for (i = 0; i < list.length; i++) {
      if (!drawnTitle && list[i].z > 0) {
        if (state.titleLayer) state.ctx.drawImage(state.titleLayer, 0, 0);
        drawnTitle = true;
      }
      drawOne(list[i].i, list[i].psi, cx, cy, R, tile);
    }
    if (!drawnTitle && state.titleLayer) state.ctx.drawImage(state.titleLayer, 0, 0);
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
    state.R = Math.min(state.H * CFG.ring, state.W * 0.34);
    state.tile = state.R * CFG.tile;
    state.ready = true;
    buildTitle();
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
      buildTitle();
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
