/* ============================================================
   让 front-matter 里的 `top: true` 真正置顶
   ------------------------------------------------------------
   背景：hexo-generator-index 只按 `sticky`（数值）排序
        （lib/generator.js: posts.data.sort((a,b)=>(b.sticky||0)-(a.sticky||0))），
        而主题的「置顶」角标认的是 `article.top || article.sticky > 0`。
        结果：只写 top: true 时角标亮了，文章却还按日期排。

   做法：接管首页 index 生成器，排序规则改为
        ① top / sticky 的（置顶）在前，数值大的更前
        ② 其余按原 order_by（默认 -date）保持日期顺序
        这样 `top: true` 一个字段就够用，也兼容手写的 sticky: 2 / 3。
   ============================================================ */
const pagination = require("hexo-pagination");

hexo.extend.generator.register("index", function (locals) {
  const cfg = this.config.index_generator || {};
  const paginationDir = cfg.pagination_dir || this.config.pagination_dir || "page";
  const sorted = locals.posts.sort(cfg.order_by || "-date");

  const pinned = [];
  const normal = [];
  sorted.data.forEach(function (post) {
    const weight = Number(post.sticky) || (post.top ? 1 : 0);
    if (weight > 0) pinned.push({ post, weight });
    else normal.push(post);
  });
  pinned.sort((a, b) => b.weight - a.weight);

  const arranged = pinned.map((x) => x.post).concat(normal);
  sorted.data.length = 0;
  arranged.forEach((p) => sorted.data.push(p));

  return pagination(cfg.path || "", sorted, {
    perPage: cfg.per_page,
    layout: cfg.layout || ["index", "archive"],
    format: paginationDir + "/%d/",
    data: { __index: true }
  });
});
