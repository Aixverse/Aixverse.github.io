/* AnZhiYu universe 星空粒子 - 增强版（更多、更大、更亮） */
function universeStars() {
  window.requestAnimationFrame = window.requestAnimationFrame || window.mozRequestAnimationFrame || window.webkitRequestAnimationFrame || window.msRequestAnimationFrame;
  var W, H, N, ctx,
      canvas = document.getElementById('universe'),
      speed = 0.05,
      colorGiant = '205,220,255',   /* 大星：淡蓝白 */
      colorSmall = '255,250,225',   /* 小星：暖白 */
      colorComet = '255,255,255',   /* 彗星：纯白 */
      stars = [];

  var DPR = Math.min(window.devicePixelRatio || 1, 1.5);

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    N = Math.round(0.42 * W);       /* 星星数量（原版 0.216，翻倍） */
    /* 位图按屏幕 DPR 放大，否则 Retina 上星点会被压成亚像素、几乎看不见 */
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    if (ctx) ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function rnd(a, b) { return Math.random() * (b - a) + a; }
  function chance(p) { return Math.floor(1000 * Math.random()) + 1 < 10 * p; }

  function Star() {
    this.reset = function () {
      this.giant = chance(4);
      this.comet = !this.giant && chance(12);
      this.x = rnd(0, W - 10);
      this.y = rnd(0, H);
      this.r = rnd(1.6, 3.6);                    /* 颗粒更大（原版 1.1-2.6） */
      this.dx = rnd(speed, 6 * speed) + (this.comet ? 1 : 0) * speed * rnd(50, 120) + 2 * speed;
      this.dy = -rnd(speed, 6 * speed) - (this.comet ? 1 : 0) * speed * rnd(50, 120);
      this.fadingOut = null;
      this.fadingIn = true;
      this.opacity = 0;
      this.opacityTresh = rnd(0.55, 1 - 0.2 * (this.comet ? 1 : 0)); /* 更亮（原版最低 0.2） */
      this.do = rnd(0.008, 0.018) + 0.004 * (this.comet ? 1 : 0); /* 淡入更快，1 秒内就亮起来 */
    };
    /* k = 距上一帧过了几个「标准帧」，降帧时位置和淡入淡出按比例补偿，速度不变 */
    this.fadeIn = function (k) {
      if (this.fadingIn) {
        this.fadingIn = !(this.opacity > this.opacityTresh);
        this.opacity += this.do * (k || 1);
      }
    };
    this.fadeOut = function (k) {
      if (this.fadingOut) {
        this.fadingOut = !(this.opacity < 0);
        this.opacity -= this.do / 2 * (k || 1);
        if (this.x > W || this.y < 0) { this.fadingOut = false; this.reset(); }
      }
    };
    this.draw = function () {
      ctx.beginPath();
      if (this.giant) {
        ctx.fillStyle = 'rgba(' + colorGiant + ',' + this.opacity + ')';
        ctx.arc(this.x, this.y, 2.6, 0, 2 * Math.PI, false);
      } else if (this.comet) {
        ctx.fillStyle = 'rgba(' + colorComet + ',' + this.opacity + ')';
        ctx.arc(this.x, this.y, 2.2, 0, 2 * Math.PI, false);
        for (var t = 0; t < 30; t++) {
          ctx.fillStyle = 'rgba(' + colorComet + ',' + (this.opacity - this.opacity / 20 * t) + ')';
          ctx.rect(this.x - this.dx / 4 * t, this.y - this.dy / 4 * t - 2, 2, 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = 'rgba(' + colorSmall + ',' + this.opacity + ')';
        ctx.rect(this.x, this.y, this.r, this.r);
      }
      ctx.closePath();
      ctx.fill();
    };
    this.move = function (k) {
      this.x += this.dx * (k || 1);
      this.y += this.dy * (k || 1);
      if (this.fadingOut === false) this.reset();
      if (this.x > W - W / 4 || this.y < 0) this.fadingOut = true;
    };
  }

  ctx = canvas.getContext('2d');
  resize();
  window.addEventListener('resize', resize, false);

  for (var t = 0; t < N; t++) { stars[t] = new Star(); stars[t].reset(); }

  var lastT = 0;

  /* 划过一个屏幕之后，星空已经压在正文底下、几乎看不见了，直接停掉；
     回到顶部再继续。滚动本身不重置，星星位置不会跳。 */
  var pausedByScroll = false;
  function onScroll(){
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    pausedByScroll = y > window.innerHeight * 1.1;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  function render(k) {
    ctx.clearRect(0, 0, W, H);
    for (var t = stars.length, i = 0; i < t; i++) {
      var s = stars[i];
      s.move(k); s.fadeIn(k); s.fadeOut(k); s.draw();
    }
  }
  /* 星星本来就慢，30 帧完全看不出差别；位置按时间补偿，不会变慢 */
  function loop(ts) {
    window.requestAnimationFrame(loop);
    if (document.hidden || pausedByScroll) { lastT = 0; return; }
    if (!lastT) lastT = ts;
    var delta = ts - lastT;
    if (delta < 30) return;
    var k = Math.min(2.6, delta / 16.7);
    lastT = ts;
    render(k);
  }
  window.requestAnimationFrame(loop);
}

/* 延迟到 canvas 一定存在后再启动，避免注入脚本执行顺序问题 */
function startUniverse() {
  if (document.getElementById('universe')) {
    universeStars();
  } else {
    setTimeout(startUniverse, 50);
  }
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startUniverse);
} else {
  startUniverse();
}
