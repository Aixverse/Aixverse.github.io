/* 由后台生成，请勿手动修改 */
(function(){
  var href="";
  function apply(){
    if(!href) return;
    var a=document.querySelector('#blog_name #site-name');
    if(a && a.getAttribute('href')!==href) a.setAttribute('href',href);
  }
  document.addEventListener('DOMContentLoaded',apply);
  document.addEventListener('pjax:success',apply);
  window.addEventListener('load',apply);
  apply();
})();
