/* 仅在首页横幅追加载入的脚本：Spark Badge 动画 + 标题打字机 */
hexo.extend.filter.register('after_render:html', function (str, data) {
  var path = (data && data.path) || '';
  if (path !== 'index.html' && path !== '') return str;
  if (str.indexOf('id="page-header"') === -1) return str;
  if (str.indexOf('spark-hero.js') === -1) {
    str = str.replace('</body>', '<script src="/js/spark-hero.js?v=20261206" defer></script></body>');
  }
  /* 打字机脚本不放 defer：解析到它时就把标题拆成占位层，
     避免先看到完整标题、再重新从零打一遍的闪动 */
  if (str.indexOf('typewriter-title.js') === -1) {
    str = str.replace('</body>', '<script src="/js/typewriter-title.js"></script></body>');
  }
  return str;
});
