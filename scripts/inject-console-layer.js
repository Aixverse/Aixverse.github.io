/* 全站注入：把中控台弹层挪出导航栏（避免被首页卡片压住） */
hexo.extend.filter.register('after_render:html', function (str) {
  if (str.indexOf('id="console"') === -1) return str;
  if (str.indexOf('console-layer.js') !== -1) return str;
  return str.replace('</body>', '<script src="/js/console-layer.js" defer></script></body>');
});
