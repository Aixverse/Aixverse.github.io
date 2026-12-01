var posts=["2026/11/25/一个安静的下午/","2026/11/28/欢迎来到我的博客/","2026/11/30/一周卖出 5.7 万枚 ETH，囤币公司开始割肉了/"];function toRandomPost(){
    pjax.loadUrl('/'+posts[Math.floor(Math.random() * posts.length)]);
  };