/* 仅在首页追加载入环形动效脚本 */
hexo.extend.filter.register('after_render:html', function (str, data) {
  var path = (data && data.path) || '';
  if (path !== 'index.html' && path !== '') return str;
  if (str.indexOf('id="random-banner"') === -1) return str;
  if (str.indexOf('gallery-ring.js') !== -1) return str;
  return str.replace('</body>', '<script src="/js/gallery-ring.js" defer></script></body>');
});
