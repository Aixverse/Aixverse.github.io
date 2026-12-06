/* 把中控台弹层从导航栏里挪到 body 下：
   导航栏有 z-index 与 overflow 限制，弹层被首页卡片压住；
   挪到 body 顶层后就能盖住整页（样式见 custom.css 的 #console 规则） */
(function () {
  function lift() {
    var c = document.getElementById('console');
    if (!c) return;
    if (c.parentElement !== document.body) document.body.appendChild(c);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', lift);
  } else {
    lift();
  }
})();
