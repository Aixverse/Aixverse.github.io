/* 仅在首页追加载入环形动效与 hello 动效脚本 */
hexo.extend.filter.register('after_render:html', function (str, data) {
  var path = (data && data.path) || '';
  if (path !== 'index.html' && path !== '') return str;
  if (str.indexOf('id="random-banner"') === -1) return str;
  if (str.indexOf('gallery-ring.js') !== -1) return str;
  str = str.replace('</body>', '<script src="/js/gallery-ring.js" defer></script></body>');
  if (str.indexOf('hello-anim.js') === -1) {
    str = str.replace('</body>', '<script src="/js/hello-anim.js" defer></script></body>');
  }
  return str;
});
