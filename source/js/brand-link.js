/* 由后台生成，请勿手动修改 */
(function(){
  var href="";
  var av={light:"/img/202611/1795895214753-oy2j.jpg",dark:"/img/202611/1795895199190-4hee.jpg"};
  function themeUrl(){
    var t=document.documentElement.getAttribute('data-theme')||'light';
    return t==='dark'?(av.dark||av.light):(av.light||av.dark);
  }
  function applyAvatar(){
    var u=themeUrl(); if(!u) return;
    var imgs=document.querySelectorAll('.author-info-avatar img, img.avatar-img');
    for(var i=0;i<imgs.length;i++){
      if(imgs[i].getAttribute('src')!==u) imgs[i].setAttribute('src',u);
      if(imgs[i].hasAttribute('data-src')) imgs[i].setAttribute('data-src',u);
    }
  }
  function apply(){
    if(href){
      var a=document.querySelector('#blog_name #site-name');
      if(a && a.getAttribute('href')!==href) a.setAttribute('href',href);
    }
    applyAvatar();
  }
  document.addEventListener('DOMContentLoaded',apply);
  document.addEventListener('pjax:success',apply);
  window.addEventListener('load',apply);
  try{ new MutationObserver(applyAvatar).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']}); }catch(e){}
  apply();
})();
