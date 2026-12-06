// user.viv.js v1.0.0
// 影片目录 + 点播：目录来自你自己的服务，点播走云端转存。
// 服务地址不在文件里写死，装好后在模块设置里的“服务地址”自己填一次
// （你的 Worker 地址）；填好打开一次列表，地址就记住了，详情页直接用。
// v1.0.0（2026-12-06）：
//  - 新模块，对标 Watch v1.4.3 的结构和框架（详情只看、点播放才下载；
//    详情页只调 /scene + /stream?peek=1 只读接口；loadResource 只认自家
//    viv: 前缀；分区拆成独立模块、共用一个 loadSection；存储用
//    Widget.storage.get/.set）。
//  - 5 个分区：最新影片 / 评分最高 / 最多观看 / 最多收藏 / 模特，全部带
//    年份筛选（模特栏不带，模特是人不是片）；只做影片，不要写真；只留
//    2020 年以后的数据。
//  - 从 Watch 带过来的、真机证实过的教训（逐条照做）：
//    * relatedItems 里只能放视频（放“查看全部”卡会被 Rex 硬渲染成一部
//      视频的详情页）；模特作品入口只走“模特”分区 + 手动搜索。
//    * 不要给模特名加 genre 标签/分类：点它会回首页。
//    * peoples 项点下去不走 loadDetail（Rex 自带人物页），所以模特链接
//      照留、无害；“团队”栏标题是 Rex 固定的，模块改不了。
//    * 占位流卡没用：Rex 不渲染 url:"" 的流卡，loadResource 非 ready 就
//      throw（状态写在错误文案里）。
//    * loadResource 的 cacheDuration 是 10 秒，不是 60 秒。
//    * 详情页：tags 做 genreItems（原样全上）；模特放 peoples（纯名）；
//      相关作品最多 9 部；副标题“模特 · YYYY-MM-DD · 时长 · 影片”
//      （完整日期，带年份）。
//    * 影片详情页没有剧照：/scene 回 stills:[]，不加 backdropPaths，
//      不编地址；backdropPath 仍用封面。
//    * 模特分区条目必须是 type:"url"（type:"person" 点进去是 Rex 自带
//      人物页，不调 loadDetail）。
//  - 女女站的特点：详情页 peoples 放全部模特（双人、三人都在），相关作
//    品按第一个模特查（和 Watch 一样）。

var WidgetMetadata = {
  id: "user.viv",
  title: "Viv",
  version: "1.0.0",
  requiredVersion: "0.0.7",
  description: "影片目录 + 点播",
  globalParams: [
    { name: "serviceBase", title: "服务地址（Worker 地址）", type: "input", value: "" },
  ],
  modules: [
    {
      id: "latest", title: "最新影片", functionName: "loadLatest", cacheDuration: 21600,
      params: [
        { name: "page", title: "页码", type: "page" },
        { name: "period", title: "年份", type: "enumeration", value: "latest", enumOptions: [
          { title: "最新", value: "latest" },
          { title: "2026", value: "2026" },
          { title: "2025", value: "2025" },
          { title: "2024", value: "2024" },
          { title: "2023", value: "2023" },
          { title: "2022", value: "2022" },
          { title: "2021", value: "2021" },
          { title: "2020", value: "2020" },
        ] },
      ],
    },
    {
      id: "top_rated", title: "评分最高", functionName: "loadTopRated", cacheDuration: 86400,
      params: [
        { name: "page", title: "页码", type: "page" },
        { name: "period", title: "年份", type: "enumeration", value: "latest", enumOptions: [
          { title: "最新", value: "latest" },
          { title: "2026", value: "2026" },
          { title: "2025", value: "2025" },
          { title: "2024", value: "2024" },
          { title: "2023", value: "2023" },
          { title: "2022", value: "2022" },
          { title: "2021", value: "2021" },
          { title: "2020", value: "2020" },
        ] },
      ],
    },
    {
      id: "most_viewed", title: "最多观看", functionName: "loadMostViewed", cacheDuration: 86400,
      params: [
        { name: "page", title: "页码", type: "page" },
        { name: "period", title: "年份", type: "enumeration", value: "latest", enumOptions: [
          { title: "最新", value: "latest" },
          { title: "2026", value: "2026" },
          { title: "2025", value: "2025" },
          { title: "2024", value: "2024" },
          { title: "2023", value: "2023" },
          { title: "2022", value: "2022" },
          { title: "2021", value: "2021" },
          { title: "2020", value: "2020" },
        ] },
      ],
    },
    {
      id: "most_favorited", title: "最多收藏", functionName: "loadMostFavorited", cacheDuration: 86400,
      params: [
        { name: "page", title: "页码", type: "page" },
        { name: "period", title: "年份", type: "enumeration", value: "latest", enumOptions: [
          { title: "最新", value: "latest" },
          { title: "2026", value: "2026" },
          { title: "2025", value: "2025" },
          { title: "2024", value: "2024" },
          { title: "2023", value: "2023" },
          { title: "2022", value: "2022" },
          { title: "2021", value: "2021" },
          { title: "2020", value: "2020" },
        ] },
      ],
    },
    {
      id: "models", title: "模特", functionName: "loadModels", cacheDuration: 86400,
      params: [
        { name: "page", title: "页码", type: "page" },
      ],
    },
    { id: "loadResource", title: "播放资源", functionName: "loadResource", type: "stream", cacheDuration: 10 },
  ],
  search: {
    id: "search", title: "搜索", functionName: "search",
    params: [
      { name: "keyword", title: "关键词", type: "input", value: "" },
      { name: "page", title: "页码", type: "page" },
    ],
  },
};

function base(params) {
  var b = String((params && params.serviceBase) || "").trim().replace(/\/+$/, "");
  if (!b) throw new Error("先在模块设置里填服务地址（你的 Worker 地址）");
  if (!/^https?:\/\//.test(b)) throw new Error("服务地址要以 http:// 或 https:// 开头");
  return b;
}
// 播放地址每次都挂个新鲜时间戳：直链是签名的、约 2 天过期，播放器
// 会把解析后的直链缓存下来第二天接着用，过期就显示失效。地址每次都不一样，
// 播放器就认成新地址、重新走 /playback 拿新鲜直链，不会用旧的。
function freshPlayUrl(u) {
  u = String(u || "");
  if (!u) return u;
  var sep = u.indexOf("?") >= 0 ? "&" : "?";
  return u + sep + "t=" + Date.now();
}
// 类型文案：只做影片，duration 是 "31:22" 这种分:秒串。
function kindLabel(c) {
  var dur = String(c.duration || "");
  if (String(c.kind || "") === "movie") return "影片" + (dur ? " · " + dur : "");
  return dur;
}
function toItem(c) {
  // subtitle 用完整日期“模特 · YYYY-MM-DD”；description 放类型。
  var sub = (c.modelName || c.model || "") + (c.date ? " · " + c.date : "");
  return {
    id: c.id, type: "url", link: c.url || c.id,
    title: c.title || "",
    subtitle: sub, description: kindLabel(c),
    posterPath: c.poster || "",
    releaseDate: c.date || "",
  };
}
async function getJson(url) {
  var r = await Widget.http.get(url);
  var d = r && r.data;
  if (typeof d === "string") {
    try { d = JSON.parse(d); } catch (e) { throw new Error("服务返回的不是 JSON"); }
  }
  if (!d || typeof d !== "object") throw new Error("服务返回为空");
  if (d.ok === false) throw new Error(d.error || "服务报错");
  return d;
}

// 4 个影片分区共用一个加载器，只换 section；各模块的 functionName 不同，
// 客户端才会把它们当成单独的行显示。
// 年份筛选（period，latest 或 YYYY），跟 Watch / spade 一样；
// 模特目录是人不是片，不加 period，走单独的 loadModels。
async function loadSection(params, section) {
  var b = base(params);
  try { Widget.storage.set("serviceBase", b); } catch (e) {}
  var page = parseInt(params.page || "1", 10);
  if (isNaN(page) || page < 1) page = 1;
  var period = String(params.period || "latest");
  var url = b + "/catalog?section=" + encodeURIComponent(section) + "&period=" + encodeURIComponent(period) + "&page=" + page;
  var d = await getJson(url);
  if (!Array.isArray(d.items)) throw new Error("服务没给目录");
  if (!d.items.length) throw new Error("这一分区下暂无内容");
  return d.items.map(toItem);
}

async function loadLatest(params) {
  return loadSection(params, "latest");
}

async function loadTopRated(params) {
  return loadSection(params, "top");
}

async function loadMostViewed(params) {
  return loadSection(params, "viewed");
}

async function loadMostFavorited(params) {
  return loadSection(params, "favorited");
}

// 模特目录：/models?sort=top&page=N，20 人一页。条目必须是 type:"url"
// （type:"person" 点进去是 Rex 自带人物页，不调 loadDetail——Watch
// v1.3.2 真机证实）。头像是她第一部作品的封面（Worker 给 avatar）。
async function loadModels(params) {
  var b = base(params);
  try { Widget.storage.set("serviceBase", b); } catch (e) {}
  var page = parseInt(params.page || "1", 10);
  if (isNaN(page) || page < 1) page = 1;
  var url = b + "/models?sort=top&page=" + page;
  var d = await getJson(url);
  if (!Array.isArray(d.items)) throw new Error("服务没给模特目录");
  if (!d.items.length) throw new Error("暂无模特");
  return d.items.map(function (m) {
    var slug = String(m.slug || "").trim().toLowerCase();
    var name = m.name || slug;
    var count = (typeof m.count === "number") ? m.count : "";
    var sub = (count !== "" ? count + " 部" : "")
      + (m.latestDate ? " · 最近 " + m.latestDate : "");
    return {
      id: "model:" + slug, type: "url", link: "model:" + slug,
      title: name, subtitle: sub,
      posterPath: m.avatar || "",
      releaseDate: m.latestDate || "",
    };
  });
}

// 失败占位卡（抄 Watch v1.1.0 / Catpaw 的做法）：/stream 没给流的时候，
// 不留空白“未加载到相关资源”，而是在简介最前面写清状态 + 下一步。
// 旧服务没给 code/message/nextStep 时用本地文案兜底。
function statusCard(s) {
  var message = s.message;
  var nextStep = s.nextStep;
  if (!message) {
    if (s.status === "downloading") message = "正在转存云端。";
    else if (s.status === "not_found") message = "没找到这部的磁力。";
    else if (s.status === "error") message = "服务出错了。";
  }
  if (!nextStep) {
    if (s.status === "downloading") nextStep = "约 2–5 分钟后重新打开本页就播。";
    else if (s.status === "not_found") nextStep = "可以换个标题再搜，或等种子出现。";
    else if (s.status === "error") nextStep = "稍后再点一次。";
  }
  return "状态：" + (message || "未知状态。") + "\n下一步：" + (nextStep || "稍后再点一次。");
}

// 详情页简介里的转存提示（抄 Watch v1.3.2）：按 peek 到的实时状态写实话，
// 不写静态假话。没 ready 时根本没有播放键，转存是打开详情页时 Rex 调
// loadResource 触发的。downloading / not_started 都按这个实际行为写。
function detailHint(s) {
  var st = String((s && s.status) || "");
  if (st === "downloading") {
    return "状态：正在转存云端，打开本页时已开始。\n下一步：约 2–5 分钟后重新打开本页就播。";
  }
  if (st === "not_started") {
    return "状态：还没开始转存。\n下一步：打开本页时已开始转存，约 2–5 分钟后重新打开本页就播。";
  }
  return statusCard(s);
}

// 诊断卡（抄 Watch v1.1.0）：把 /health 的 JSON 翻译成一眼能看懂的卡片。
function diagCard(h) {
  var pik = h.pikpak === "ok" ? "正常"
    : h.pikpak === "auth_failed" ? "已失效（打开 /oauth/start 重新授权）" : "异常";
  var libCount = (h.lib && typeof h.lib.count === "number") ? h.lib.count + " 部" : "未知";
  var upd = "";
  if (h.lib && h.lib.updatedAt) {
    var d = new Date(h.lib.updatedAt);
    upd = "（更新于 " + d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")
      + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + "）";
  }
  var posters = (typeof h.posters === "number") ? h.posters + " 张" : "未知";
  var models = (h.models && typeof h.models.count === "number") ? h.models.count + " 人" : "未知";
  var lines = "版本：" + (h.version || "?")
    + "\nPikPak 登录：" + pik
    + "\n库索引：" + libCount + upd
    + "\n封面索引：" + posters
    + "\n模特索引：" + models;
  return {
    id: "diag:health", type: "url", link: "diag:health",
    title: "服务状态" + (h.pikpak === "ok" ? " · 正常" : " · 有问题"),
    subtitle: "PikPak 登录" + (h.pikpak === "ok" ? "正常" : "已失效") + " · 库 " + libCount,
    description: lines, posterPath: "", releaseDate: "",
  };
}

async function search(params) {
  var b = base(params);
  try { Widget.storage.set("serviceBase", b); } catch (e) {}
  var kw = String(params.keyword || "").trim();
  if (!kw) return [];
  // 魔法词：搜“检测”不搜片，直接出健康卡。
  if (kw === "检测" || kw === "诊断" || kw === "访问检测") {
    var h = await getJson(b + "/health");
    return [diagCard(h)];
  }
  var page = parseInt(params.page || "1", 10);
  if (isNaN(page) || page < 1) page = 1;
  var url = b + "/search?q=" + encodeURIComponent(kw) + "&page=" + page;
  var d = await getJson(url);
  if (!Array.isArray(d.items)) throw new Error("服务没给搜索结果");
  if (!d.items.length) throw new Error("没搜到“" + kw + "”（试试只搜模特名或片名的一部分）");
  return d.items.map(toItem);
}

// 把 /scene 的模特字段归一化成 [{slug, name}]：
//  - models 是 [{slug, name}] 就直接用（女女双人、三人都进 peoples）；
//  - models 是裸 slug 字符串数组时，名字退回 slug（单个时可用 modelName）；
//  - 没有 models 时退回单个 model / modelName。
function modelEntries(d) {
  var out = [];
  if (Array.isArray(d.models) && d.models.length) {
    for (var i = 0; i < d.models.length; i++) {
      var e = d.models[i];
      if (e && typeof e === "object") {
        var slug = String(e.slug || e.id || e.model || "").trim().toLowerCase();
        if (!slug) continue;
        out.push({ slug: slug, name: e.name || e.modelName || e.title || slug });
      } else if (typeof e === "string" && e.trim()) {
        var s2 = e.trim().toLowerCase();
        out.push({ slug: s2, name: (d.models.length === 1 && d.modelName) ? d.modelName : s2 });
      }
    }
    if (out.length) return out;
  }
  var mSlug = String(d.model || "").trim().toLowerCase();
  if (mSlug) out.push({ slug: mSlug, name: d.modelName || d.model || mSlug });
  return out;
}

async function loadDetail(link) {
  // loadDetail 只收到 link 字符串；服务地址从模块设置里读不到，这里先从缓存里取
  // （打开一次列表时存的）；取不到就提示先打开列表。
  var b = Widget.storage.get("serviceBase") || "";
  if (!b) throw new Error("先打开一次最新影片列表（服务地址存在模块设置里），再点详情");
  b = b.replace(/\/+$/, "");
  // 诊断卡点进来：直接显示健康卡，不走 /scene。
  if (link === "diag:health") {
    var h = await getJson(b + "/health");
    return diagCard(h);
  }
  // 模特作品页：link 形如 model:<slug> 或 model:<slug>:<页码>，点详情页的模特卡进来。
  if (link.indexOf("model:") === 0) {
    return await loadModelPage(b, link);
  }
  // 裸模特名兜底：Rex 点 peoples 时可能只传裸 slug/名字（不带 model: 前缀）；
  // 这种链接没有 viv: 前缀，/scene 只会回骨架。先按模特名查一次目录，查到
  // 作品就按模特页回；查不到再走 /scene（行为与原来一致）。只有不含 : 和 /
  // 的非空裸词才走这里，正常 viv: 链接和 model: 链接不受影响。
  var bare = String(link || "").trim();
  if (bare && bare.indexOf(":") < 0 && bare.indexOf("/") < 0) {
    try {
      var mTry = await getJson(b + "/catalog?model=" + encodeURIComponent(bare.toLowerCase()) + "&page=1");
      if (mTry && Array.isArray(mTry.items) && mTry.items.length) {
        return await loadModelPage(b, "model:" + bare.toLowerCase());
      }
    } catch (e) { /* 查不到就继续走 /scene */ }
  }
  var d = await getJson(b + "/scene?u=" + encodeURIComponent(link));
  var isFilm = String(d.kind || "") === "movie";
  var dur = String(d.duration || "");
  var item = {
    id: d.id || link, type: "url", link: d.url || link,
    title: d.title || "",
    subtitle: (d.modelName || d.model || "")
      + (d.date ? " · " + d.date : "")
      + (dur ? " · " + dur : "")
      + (isFilm ? " · 影片" : ""),
    description: d.description || "",
    posterPath: d.poster || "",
    backdropPath: d.poster || "",
    releaseDate: d.date || "",
  };
  // tags 做成 genreItems（原样全上，不过滤）；没有 tags 就不填。
  // 注意：不要加模特名标签——Watch v1.4.2 真机证实点它回首页，已撤掉。
  if (Array.isArray(d.tags) && d.tags.length) {
    item.genreItems = d.tags.map(function (t) {
      return { id: String(t), title: String(t) };
    });
  }
  // 剧照组：只用 /scene 给的 stills；影片没有 stills 就不加 backdropPaths，
  // 不编地址。backdropPath 仍用封面。
  if (Array.isArray(d.stills) && d.stills.length) {
    item.backdropPaths = d.stills.slice(0, 8);
  }
  // 模特放 peoples，不放 relatedItems——放 relatedItems 会被 Rex 渲染成
  // “暂无评分”的人物卡（Watch 截图证据）。双人、三人的全部模特都放，
  // avatar 用封面。peoples 点下去不走 loadDetail（Rex 自带人物页），
  // 真正的作品入口是“模特”分区 + 搜索。
  var entries = modelEntries(d);
  if (entries.length) {
    item.peoples = entries.map(function (e) {
      return {
        id: "model:" + e.slug, link: "model:" + e.slug,
        title: e.name, avatar: d.poster || "", role: "模特",
      };
    });
  }
  // 详情只看不下：只调只读 peek 看这部在云端好了没，绝不调无 peek 的
  // /stream（那会触发新片转存）。ready 才挂 videoUrl；没 ready 就不挂，
  // 影片在简介末尾加一行 peek 到的实时状态。peek 查不到也不影响详情页
  // 本身（try 包住，什么都不写）。
  try {
    var s = await getJson(b + "/stream?u=" + encodeURIComponent(link) + "&peek=1");
    if (s.status === "ready" && Array.isArray(s.streams) && s.streams.length) {
      var u = String(s.streams[0].url || "");
      if (u.charAt(0) === "/") u = b + u;
      item.videoUrl = freshPlayUrl(u);
      if (s.streams[0].name) item.subtitle = item.subtitle + " · " + s.streams[0].name;
    } else if (isFilm && s.status) {
      item.description = (item.description ? item.description + "\n" : "")
        + detailHint(s);
    }
  } catch (e) { /* peek 查不到不影响详情页，播放时再由 loadResource 查 */ }
  // 相似作品：只放她别的作品（最多 9 部），按第一个模特查。相关行里不放
  // “查看全部”卡——Watch v1.3.9 真机证实 Rex 不接受从 relatedItems 点
  // 进来的 albumList，会把它硬渲染成一部视频的详情页。
  try {
    var mSlug = entries.length ? entries[0].slug : "";
    if (mSlug) {
      var mCat = await getJson(b + "/catalog?model=" + encodeURIComponent(mSlug) + "&page=1");
      if (mCat && Array.isArray(mCat.items) && mCat.items.length) {
        var rel = [];
        for (var ri = 0; ri < mCat.items.length && rel.length < 9; ri++) {
          var rc = mCat.items[ri];
          if (String(rc.url || rc.id || "") === String(d.url || link)) continue;
          rel.push(toItem(rc));
        }
        if (rel.length) item.relatedItems = rel;
      }
    }
  } catch (e) { /* 相似作品失败不影响详情页 */ }
  return item;
}

// 模特作品页（抄 Watch v1.1.1）：返回一个作品列表页，20 部一页，
// 多了在末尾挂一个“下一页”接着翻。link 形如 model:<slug> 或 model:<slug>:<页码>。
async function loadModelPage(b, link) {
  var parts = String(link).split(":");
  var slug = (parts[1] || "").trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
  var page = parseInt(parts[2] || "1", 10);
  if (!slug) throw new Error("模特不存在");
  if (isNaN(page) || page < 1) page = 1;
  var d = await getJson(b + "/catalog?model=" + encodeURIComponent(slug) + "&page=" + page);
  if (!Array.isArray(d.items) || !d.items.length) throw new Error("这个模特还没有作品");
  var mName = d.modelName || (d.items[0] && (d.items[0].modelName || d.items[0].model)) || slug;
  var total = d.total || d.items.length;
  var pages = Math.max(1, Math.ceil(total / 20));
  var kids = d.items.map(toItem);
  if (page < pages) {
    kids.push({
      id: "model:" + slug + ":" + (page + 1), type: "url",
      link: "model:" + slug + ":" + (page + 1),
      title: "下一页 ›", subtitle: "第 " + (page + 1) + " 页 / 共 " + pages + " 页",
      posterPath: "", releaseDate: "",
    });
  }
  return {
    id: "model:" + slug, type: "url", mediaType: "albumList", link: link,
    title: mName,
    subtitle: "共 " + total + " 部" + (pages > 1 ? " · 第 " + page + " / " + pages + " 页" : ""),
    posterPath: (d.items[0] && d.items[0].poster) || "",
    releaseDate: "",
    childItems: kids,
  };
}

async function loadResource(params) {
  var b = base(params);
  var link = String(params.link || params.id || "");
  if (!link) throw new Error("没有影片地址");
  // 只认自家编号：Rex 开详情页会问遍所有已装流模块，别家链接进来直接拒，
  // 不问 Worker、不触发任何下载。2026-12-02 串台：X 曾拿 w: 链接去问 X
  // Worker 并下了别家的片；修法抄 comet-lite v1.1.2 / Watch v1.3.1。
  if (link.indexOf("viv:") !== 0) throw new Error("这部不是 Viv 的影片，Viv 找不到流");
  // 把服务地址记下来给 loadDetail 用（它收不到 params）
  try { Widget.storage.set("serviceBase", b); } catch (e) {}
  var url = b + "/stream?u=" + encodeURIComponent(link);
  var d = await getJson(url);
  if (d.status === "ready" && Array.isArray(d.streams) && d.streams.length) {
    return d.streams.map(function (s) {
      var u = String(s.url || "");
      if (u.charAt(0) === "/") u = b + u;
      return {
        name: s.name || "云端",
        url: freshPlayUrl(u),
        description: s.description || "",
        behaviorHints: s.behaviorHints || {},
      };
    });
  }
  // 非 ready 就 throw（占位流卡已证明没用：Rex 不渲染 url:"" 的流卡）。
  if (d.status) throw new Error(statusCard(d));
  throw new Error("服务没给出流。");
}
