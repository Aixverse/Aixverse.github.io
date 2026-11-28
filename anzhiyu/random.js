var posts=["2026/11/28/欢迎来到我的博客/","2026/11/25/一个安静的下午/"];function toRandomPost(){
    pjax.loadUrl('/'+posts[Math.floor(Math.random() * posts.length)]);
  };