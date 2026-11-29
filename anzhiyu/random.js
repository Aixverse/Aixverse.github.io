var posts=["2026/11/25/一个安静的下午/","2026/11/28/欢迎来到我的博客/","2026/11/29/同步链路验证/"];function toRandomPost(){
    pjax.loadUrl('/'+posts[Math.floor(Math.random() * posts.length)]);
  };