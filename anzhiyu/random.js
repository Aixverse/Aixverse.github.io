var posts=["2026/11/25/一个安静的下午/","2026/11/29/2026-11-29-手机写作测试/","2026/11/28/欢迎来到我的博客/"];function toRandomPost(){
    pjax.loadUrl('/'+posts[Math.floor(Math.random() * posts.length)]);
  };