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
    tile: 0.38,      // 卡片边长 = 环半径 × 该比例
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
    /* 深色：深底 + 彩色发光卡片 */
    dark: { bg: '#0a0b12', card: '#1c2030', tint: 0.52, edge: 0.55, blur: 48, glow: 1, label: 0.95, shadow: 0, backRgb: '6,8,16', backMax: 0.42 },
    /* 浅色：白瓷卡片 + 投影，靠阴影和描边立起来，而不是靠发光 */
    light: { bg: '#ffffff', card: '#ffffff', tint: 0.14, edge: 0.1, blur: 0, glow: 1, label: 1, shadow: 0.16, backRgb: '255,255,255', backMax: 0.34 }
  };

  var TS = 256;                       // 贴图分辨率
  var SANS = '"Helvetica Neue",Helvetica,"Inter",Arial,system-ui,sans-serif';

  var textures = { front: [], back: [], shadow: null, shadowSize: 0 };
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
  /* 浅色主题要把品牌色压暗，浅色 logo（SOLANA 薄荷绿之类）压在白底上才读得出来 */
  function darken(hex, k) {
    var h = hex.replace('#', '');
    var r = parseInt(h.substr(0, 2), 16);
    var g = parseInt(h.substr(2, 2), 16);
    var b = parseInt(h.substr(4, 2), 16);
    var t = [16, 19, 28];
    return 'rgb(' + Math.round(r * (1 - k) + t[0] * k) + ',' + Math.round(g * (1 - k) + t[1] * k) + ',' + Math.round(b * (1 - k) + t[2] * k) + ')';
  }

  /* 圆角一次性烘焙进贴图：每帧省掉十几次 clip，clip 比 drawImage 贵得多 */
  function roundify(c) {
    var x = c.getContext('2d');
    var w = c.width, h = c.height, r = w * 0.18;
    x.save();
    x.globalCompositeOperation = 'destination-in';
    x.fillStyle = '#000';   /* 必须显式给不透明色：沿用上一步的高光渐变会把贴图擦成半透明 */
    x.beginPath();
    x.moveTo(r, 0); x.lineTo(w - r, 0); x.quadraticCurveTo(w, 0, w, r);
    x.lineTo(w, h - r); x.quadraticCurveTo(w, h, w - r, h);
    x.lineTo(r, h); x.quadraticCurveTo(0, h, 0, h - r);
    x.lineTo(0, r); x.quadraticCurveTo(0, 0, r, 0);
    x.closePath();
    x.fill();
    x.restore();
    return c;
  }

  function drawTile(x, cfg, pal, size) {
    var isLight = pal === PALETTE.light;
    x.clearRect(0, 0, size, size);

    /* 卡面 */
    x.fillStyle = pal.card;
    x.fillRect(0, 0, size, size);

    /* 主题色：深色是发光色斑，浅色只在左上一抹很淡的色晕 */
    var g;
    if (isLight) {
      g = x.createLinearGradient(0, 0, size, size);
      g.addColorStop(0, hexRgba(cfg.color, pal.tint * 1.5));
      g.addColorStop(0.45, hexRgba(cfg.color, pal.tint * 0.35));
      g.addColorStop(1, hexRgba(cfg.color, 0));
    } else {
      g = x.createRadialGradient(size / 2, size * 0.46, 0, size / 2, size * 0.46, size * 0.62);
      g.addColorStop(0, hexRgba(cfg.color, pal.tint));
      g.addColorStop(0.55, hexRgba(cfg.color, pal.tint * 0.3));
      g.addColorStop(1, hexRgba(cfg.color, 0));
    }
    x.fillStyle = g;
    x.fillRect(0, 0, size, size);

    /* 描边：浅色用中性描边 + 顶部高光，做出白瓷片的厚度 */
    if (isLight) {
      x.strokeStyle = hexRgba(cfg.color, 0.34);
      x.lineWidth = Math.max(1, size * 0.006);
      x.strokeRect(x.lineWidth / 2, x.lineWidth / 2, size - x.lineWidth, size - x.lineWidth);
      var hi = x.createLinearGradient(0, 0, 0, size * 0.5);
      hi.addColorStop(0, 'rgba(255,255,255,0.85)');
      hi.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = hi;
      x.fillRect(0, 0, size, size * 0.5);
    } else {
      x.strokeStyle = hexRgba(cfg.color, pal.edge);
      x.lineWidth = size * 0.0078;
      x.strokeRect(x.lineWidth / 2, x.lineWidth / 2, size - x.lineWidth, size - x.lineWidth);
    }

    /* logo：深色叠一层同色光晕，浅色直接清晰绘制 */
    var src = (pal === PALETTE.dark && cfg.srcDark) ? cfg.srcDark : cfg.src;
    if (src) {
      var lw = size * 0.48;
      var lx = (size - lw) / 2;
      var ly = (size - lw) / 2 - size * 0.05;
      if (!isLight) {
        x.save();
        x.shadowColor = cfg.color;
        x.shadowBlur = pal.blur * (size / TS) * 1.1;
        x.globalAlpha = pal.glow;
        x.drawImage(src, lx, ly, lw, lw);
        x.restore();
      }
      x.drawImage(src, lx, ly, lw, lw);
    }

    /* 底部品牌小字 */
    x.save();
    x.font = (isLight ? '700 ' : '600 ') + (size * (isLight ? 0.07 : 0.062)).toFixed(2) + 'px ' + SANS;
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    if (x.letterSpacing !== undefined) x.letterSpacing = (size * 0.01).toFixed(2) + 'px';
    x.fillStyle = isLight ? darken(cfg.color, 0.62) : hexRgba(cfg.color, pal.label);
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
      textures.front.push(roundify(c));

      /* 背面：压暗一版，转到后半圈时用它 */
      var d = mkc(TS, TS);
      var y = d.getContext('2d');
      y.drawImage(c, 0, 0);
      y.fillStyle = 'rgba(' + pal.backRgb + ',' + pal.backMax + ')';
      y.fillRect(0, 0, TS, TS);
      textures.back.push(roundify(d));

    }

    /* 阴影烘焙成一张贴图：每帧只多一次 drawImage，不再对 12 张卡做实时 shadowBlur */
    textures.shadow = pal.shadow ? buildShadow(pal.shadow) : null;
  }

  /* 卡片投影：只有浅色需要。模糊在这里算一次，之后按卡片形变等比缩放 */
  function buildShadow(alpha) {
    var base = 256;
    var pad = base * 0.19;
    var s2 = Math.round(base + pad * 2);
    var c = mkc(s2, s2);
    var x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, s2, s2);

    /* 先画带模糊的整块 */
    x.save();
    x.translate(s2 / 2, s2 / 2);
    roundRectPath(x, base, base, base * 0.18);
    x.shadowColor = 'rgba(22,28,48,' + alpha + ')';
    x.shadowBlur = base * 0.07;
    x.fillStyle = 'rgba(22,28,48,1)';
    x.fill();
    x.restore();

    /* 再把卡片本体挖掉，只留外圈：否则这块不透明的暗片会盖到相邻卡片上 */
    x.save();
    x.translate(s2 / 2, s2 / 2);
    x.globalCompositeOperation = 'destination-out';
    roundRectPath(x, base, base, base * 0.18);
    x.fillStyle = '#000';
    x.fill();
    x.restore();

    textures.shadowSize = s2;
    return c;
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

  var state = { host: null, canvas: null, ctx: null, W: 0, H: 0, R: 0, tile: 0, mode: 'dark', titleLayer: null, bgLayer: null, raf: 0, visible: true, t0: 0, tNow: 0, ready: false };

  /* 把文字横向缩放到指定宽度，并让大写字高 = cap（和原设计一致的做法） */
  function fitText(x, str, weight, cap, cx, capTop, targetW, color, halo) {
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
    if (halo) {
      /* 浅色底上用白色柔光把字从后面的卡片里“抬”出来 */
      x.shadowColor = 'rgba(255,255,255,0.95)';
      x.shadowBlur = halo;
    }
    x.fillText(str, 0, 0);
    x.restore();
  }

  /* 环心大标题：预渲染到离屏画布，每帧夹在前后卡片之间绘制 */
  function buildTitle() {
    if (!state.W || !state.H) return;
    var W = state.W, H = state.H, R = state.R;
    var isLight = state.mode === 'light';
    var l1 = isLight ? '#767d8a' : '#cdccd7';
    var l2 = isLight ? '#0d1017' : '#ffffff';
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
    var halo = isLight ? R * 0.07 : 0;
    fitText(x, CFG.title1, '700', cap, cx, top, R * 0.98, l1, halo);
    fitText(x, CFG.title2, '700', cap, cx, top + gap, R * 1.24, l2, halo);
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

    /* 卡片转到环的左右极点时，宽度方向与高度方向在屏幕上几乎重合，2×2 矩阵行列式随之
       变负 = 镜像。和原始实现一致：把 x 轴翻过来让行列式恒正，logo 永远正立。
       翻转只发生在极点上，而那里下面那段归正已经让横轴完全由竖轴决定，
       所以翻号对画面没有任何影响，不会闪。 */
    var det = ex * fy - ey * fx;
    if (det < 0) { ex = -ex; ey = -ey; det = -det; }

    var w = Math.sqrt(ex * ex + ey * ey);
    var ht = Math.sqrt(fx * fx + fy * fy);
    if (!(w > 0.01) || !(ht > 0.01) || !(det > 0.5)) return;

    /* 极点附近两个轴会几乎平行：卡片被画成“侧躺”（logo 和品牌字横着），宽度也塌成一条缝。
       这里按两轴的夹角做平滑归正：夹角大时把横轴拉回与竖轴垂直的方向，并把宽度补到 0.62×高度；
       夹角小于 30° 的位置完全不动，立体感照旧；过了极点再顺着真实投影转回去。 */
    var sinT = det / (w * ht);            /* = cos(剪切角) */
    var k = (sinT - 0.70) / 0.20;
    k = k < 0 ? 0 : (k > 1 ? 1 : k);
    k = k * k * (3 - 2 * k);
    if (k < 0.999) {
      var ux = fy / ht, uy = -fx / ht;    /* 与竖轴垂直、行列式恒正 = 卡片正立 */
      var wu = w > ht * 0.62 ? w : ht * 0.62;
      ex = ex * k + ux * wu * (1 - k);
      ey = ey * k + uy * wu * (1 - k);
    }

    var backT = textures.back[i % textures.back.length];
    var img = textures.front[i % textures.front.length];
    if (!img) return;

    var a = ex * 2 / TS, b = ey * 2 / TS, cc = fx * 2 / TS, dd = fy * 2 / TS;

    /* 投影：已烘焙的贴图，按卡片形变绘制；屏幕空间下移一点 */
    if (textures.shadow) {
      var S2 = textures.shadowSize;
      ctx.save();
      ctx.globalAlpha = C[2] < 0 ? 0.55 : 1;
      ctx.setTransform(a, b, cc, dd, p0[0], p0[1] + ht * 0.055);
      ctx.drawImage(textures.shadow, -S2 / 2, -S2 / 2, S2, S2);
      ctx.restore();
    }

    if (C[2] >= 0 || !backT) {
      blit(img, a, b, cc, dd, p0[0], p0[1], 1);
    } else if (C[2] <= -0.14) {
      blit(backT, a, b, cc, dd, p0[0], p0[1], 1);
    } else {
      /* 刚跨过正侧面：正面/背面交叉淡入，避免闪一下 */
      blit(img, a, b, cc, dd, p0[0], p0[1], 1);
      blit(backT, a, b, cc, dd, p0[0], p0[1], -C[2] / 0.14);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  /* 把贴图按卡片的屏幕形变贴上去，alpha < 1 时用来做内容淡出 */
  function blit(img, a, b, cc, dd, px, py, alpha) {
    var ctx = state.ctx;
    if (alpha !== 1) ctx.globalAlpha = alpha;
    ctx.setTransform(a, b, cc, dd, px, py);
    ctx.drawImage(img, -TS / 2, -TS / 2, TS, TS);
    if (alpha !== 1) ctx.globalAlpha = 1;
  }

  /* 底色（渐变 + 光雾）一次性画好，每帧只贴一张图，省掉 4 次全屏填充 */
  function buildBg() {
    if (!state.W || !state.H) return;
    var W = state.W, H = state.H, R = state.R;
    var cx = W * CFG.cx, cy = H * CFG.cy;
    if (!state.bgLayer) state.bgLayer = mkc(W, H);
    var c = state.bgLayer;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    var x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, W, H);
    var pal = PALETTE[state.mode] || PALETTE.dark;

    if (pal === PALETTE.light) {
      /* 白底太亮会把白瓷卡片吃掉：中心提亮 + 四周压一层极淡的冷灰 */
      var rg = x.createRadialGradient(cx, cy, R * 0.25, cx, cy, Math.max(W, H) * 0.78);
      rg.addColorStop(0, 'rgba(255,255,255,1)');
      rg.addColorStop(1, 'rgba(233,237,246,1)');
      x.fillStyle = rg;
      x.fillRect(0, 0, W, H);
      /* 白底白卡会糊成一片，垫一层很淡的三色光雾，白瓷片才有东西可“浮” */
      var blobs = [
        [cx - R * 0.62, cy - R * 0.18, R * 1.15, 'rgba(109,94,252,0.16)'],
        [cx + R * 0.72, cy + R * 0.02, R * 0.95, 'rgba(45,196,235,0.14)'],
        [cx + R * 0.2, cy + R * 0.55, R * 0.85, 'rgba(255,184,77,0.1)']
      ];
      for (var bi = 0; bi < blobs.length; bi++) {
        var b = blobs[bi];
        var bg2 = x.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]);
        bg2.addColorStop(0, b[3]);
        bg2.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = bg2;
        x.fillRect(0, 0, W, H);
      }
    } else {
      x.fillStyle = pal.bg;
      x.fillRect(0, 0, W, H);
    }
  }

  function render(t) {
    if (!state.ctx || !textures.front.length) return;
    var W = state.W, H = state.H, R = state.R, tile = state.tile;

    state.ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (state.bgLayer) state.ctx.drawImage(state.bgLayer, 0, 0);
    else state.ctx.clearRect(0, 0, W, H);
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
    if (state.ctx.imageSmoothingQuality !== undefined) state.ctx.imageSmoothingQuality = 'low';
    buildBg();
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
      buildBg();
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
