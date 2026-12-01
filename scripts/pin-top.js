/* ============================================================
   首页文章顺序：置顶 + 手动排序
   ------------------------------------------------------------
   背景：
   1) hexo-generator-index 只按 `sticky` 数值排序，而主题的「置顶」
      角标认的是 `article.top || article.sticky > 0` —— 只写 top: true
      时角标亮了却不排序，所以这里接管首页生成器。
   2) 后台（管理后台 → 文章排序）保存时会给文章写 `sort_index`，
      这里要按它排，两边规则必须完全一致：

      ① 置顶（sticky > 0 或 top: true）永远最前，sticky 大的更前
      ② 没排过序的（没有 sort_index）按日期倒序 —— 新文章自然在最前
      ③ 排过序的按 sort_index 从小到大

   注意：page.posts 必须是 Query（.data 数组），不能直接塞普通数组，
        否则模板里 page.posts.data 拿不到，首页会空。
   ============================================================ */
const pagination = require("hexo-pagination");

function pinnedWeight(post) {
  return Number(post.sticky) || (post.top ? 1 : 0);
}

hexo.extend.generator.register("index", function (locals) {
  const cfg = this.config.index_generator || {};
  const paginationDir = cfg.pagination_dir || this.config.pagination_dir || "page";
  const sorted = locals.posts.sort(cfg.order_by || "-date");

  const pinned = [];
  const rest = [];
  sorted.data.forEach(function (post) {
    if (pinnedWeight(post) > 0) pinned.push(post);
    else rest.push(post);
  });

  pinned.sort(function (a, b) {
    return (pinnedWeight(b) - pinnedWeight(a)) || (b.date - a.date);
  });
  rest.sort(function (a, b) {
    const ai = Number(a.sort_index) || 0;
    const bi = Number(b.sort_index) || 0;
    if (ai !== bi) return ai - bi;      // 排过序的按手动位置
    return b.date - a.date;             // 都没排序（或位置相同）时按日期
  });

  const arranged = pinned.concat(rest);
  sorted.data.length = 0;
  arranged.forEach(function (p) { sorted.data.push(p); });

  return pagination(cfg.path || "", sorted, {
    perPage: cfg.per_page,
    layout: cfg.layout || ["index", "archive"],
    format: paginationDir + "/%d/",
    data: { __index: true }
  });
});
