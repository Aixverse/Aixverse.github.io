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

  var DPR = Math.min(window.devicePixelRatio || 1, 3);

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    N = Math.round(0.3 * W);        /* 星星数量（原版 0.216） */
    /* 位图按屏幕 DPR 放大，否则 Retina 上星点被压成 1px 甚至看不见 */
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
      this.comet = !this.giant && chance(7);
      this.x = rnd(0, W - 10);
      this.y = rnd(0, H);
      this.r = rnd(1.8, 3.4);                    /* 颗粒更大（原版 1.1-2.6） */
      this.dx = rnd(speed, 6 * speed) + (this.comet ? 1 : 0) * speed * rnd(50, 120) + 2 * speed;
      this.dy = -rnd(speed, 6 * speed) - (this.comet ? 1 : 0) * speed * rnd(50, 120);
      this.fadingOut = null;
      this.fadingIn = true;
      this.opacity = 0;
      this.opacityTresh = rnd(0.5, 0.92 - 0.1 * (this.comet ? 1 : 0)); /* 亮度（原版最低 0.2） */
      this.do = rnd(0.008, 0.018) + 0.004 * (this.comet ? 1 : 0);   /* 淡入更快，1 秒内就亮起来 */
    };
    this.fadeIn = function () {
      if (this.fadingIn) {
        this.fadingIn = !(this.opacity > this.opacityTresh);
        this.opacity += this.do;
      }
    };
    this.fadeOut = function () {
      if (this.fadingOut) {
        this.fadingOut = !(this.opacity < 0);
        this.opacity -= this.do / 2;
        if (this.x > W || this.y < 0) { this.fadingOut = false; this.reset(); }
      }
    };
    this.draw = function () {
      ctx.beginPath();
      if (this.giant) {
        ctx.fillStyle = 'rgba(' + colorGiant + ',' + this.opacity + ')';
        ctx.arc(this.x, this.y, 3.0, 0, 2 * Math.PI, false);
      } else if (this.comet) {
        ctx.fillStyle = 'rgba(' + colorComet + ',' + this.opacity + ')';
        ctx.arc(this.x, this.y, 2.4, 0, 2 * Math.PI, false);
        for (var t = 0; t < 14; t++) {
          ctx.fillStyle = 'rgba(' + colorComet + ',' + (this.opacity - this.opacity / 20 * t) + ')';
          ctx.rect(this.x - this.dx / 4 * t, this.y - this.dy / 4 * t - 1, 1.6, 1.6);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = 'rgba(' + colorSmall + ',' + this.opacity + ')';
        ctx.rect(this.x, this.y, this.r, this.r);
      }
      ctx.closePath();
      ctx.fill();
    };
    this.move = function () {
      this.x += this.dx;
      this.y += this.dy;
      if (this.fadingOut === false) this.reset();
      if (this.x > W - W / 4 || this.y < 0) this.fadingOut = true;
    };
  }

  /* 先拿到 ctx，再 resize，否则 setTransform 在首次调用时还没生效 */
  ctx = canvas.getContext('2d');
  resize();
  window.addEventListener('resize', resize, false);

  for (var t = 0; t < N; t++) { stars[t] = new Star(); stars[t].reset(); }

  function render() {
    ctx.clearRect(0, 0, W, H);
    for (var t = stars.length, i = 0; i < t; i++) {
      var s = stars[i];
      s.move(); s.fadeIn(); s.fadeOut(); s.draw();
    }
  }
  function loop() {
    render();
    window.requestAnimationFrame(loop);
  }
  loop();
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
