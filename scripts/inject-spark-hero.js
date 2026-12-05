/* 仅在首页横幅追加载入 Spark Badge 动画脚本 */
hexo.extend.filter.register('after_render:html', function (str, data) {
  var path = (data && data.path) || '';
  if (path !== 'index.html' && path !== '') return str;
  if (str.indexOf('id="page-header"') === -1) return str;
  if (str.indexOf('spark-hero.js') !== -1) return str;
  str = str.replace('</body>', '<script src="/js/spark-hero.js" defer></script></body>');
  return str;
});
