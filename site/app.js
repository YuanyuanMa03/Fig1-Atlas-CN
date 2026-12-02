// Fig1 Atlas 中文版：前端图库与检索。一次加载 index.json，在浏览器端过滤。
// 国内优化：默认支持 hf-mirror.com 镜像与自动回退、中文学术关键词扩展检索、深浅色主题切换。
const DEFAULT_REPO = "https://github.com/YuanyuanMa03/Fig1-Atlas-CN";
const REPO = (window.FIG1_ATLAS_REPO || DEFAULT_REPO).replace(/\/+$/, "");
const REPO_SLUG = REPO.replace(/^https?:\/\/github\.com\//i, "").replace(/\/+$/, "") || "YuanyuanMa03/Fig1-Atlas-CN";
const HF_ORIGIN = "https://huggingface.co";
const HF_MIRROR = "https://hf-mirror.com";

const ROLES = {
  "pipeline": {
    name: "方法流程（Pipeline）", short: "方法流程",
    argues: "逐步展示我们的方法如何工作",
    look: "从左到右的方框与箭头、多阶段步骤、数据在各模块间流动",
    pick: "提出的方法创新点在于整体流程与步骤设计"
  },
  "prior-vs-ours": {
    name: "已有方法 vs. 本文（Prior vs. ours）", short: "已有方法 vs. 本文",
    argues: "已有方法做 X，我们做 Y",
    look: "左右/上下并列面板、“(a) 已有方法 / (b) 本文”、对比色、✗ 与 ✓ 对照",
    pick: "在已知范式上做出关键改进，需要让审稿人一眼看出差异"
  },
  "before-after": {
    name: "前后效果对比（Before & after）", short: "前后效果对比",
    argues: "输入或基线输出 vs. 本文输出",
    look: "样本网格、输入→输出对照、基线行与本文行上下对比",
    pick: "解决肉眼可见的缺陷（伪影、幻觉、错误答案等）"
  },
  "teaser-result": {
    name: "核心结果展示（Teaser result）", short: "核心结果展示",
    argues: "亮出最具说服力的核心指标或生成效果",
    look: "高亮“本文”的大型散点/柱状/帕累托图，或高质量生成样本画廊",
    pick: "有一组极具冲击力的核心数字或视觉效果直接“卖”出整篇论文"
  },
  "problem-setup": {
    name: "问题定义与痛点（Problem setup）", short: "问题定义与痛点",
    argues: "我们所要解决的任务、威胁模型或失败模式",
    look: "具体问题示例、对话/交互场景、标注出错误位置的失败案例",
    pick: "提出全新任务、威胁模型，或揭示既有系统的典型失败模式"
  },
  "concept": {
    name: "核心概念直觉（Concept）", short: "核心概念直觉",
    argues: "用示意图或几何直觉讲清核心思想",
    look: "抽象几何、概率分布、损失地形图、二维玩具示意图",
    pick: "拥有理论或概念层面的核心洞见"
  },
  "overview-framework": {
    name: "系统/基准总览（Overview）", short: "系统/基准总览",
    argues: "系统或基准的各个组成部分及其协作关系",
    look: "辐射状结构、组件网格、分类树、基准任务拼图",
    pick: "发布基准测试、数据集、综述或包含多个子模块的系统"
  },
  "analysis-finding": {
    name: "实证分析发现（Analysis finding）", short: "实证分析发现",
    argues: "我们发现了这一反直觉或关键的经验现象",
    look: "实证趋势曲线、缩放定律、揭示意外规律的注意力热力图",
    pick: "以实证分析与新发现为核心贡献的论文"
  },
};

const STYLE_ZH = {
  "minimal": "极简风格 (minimal)",
  "icon-heavy": "图标丰富 (icon-heavy)",
  "math-heavy": "公式密集 (math-heavy)",
  "photo/real data": "真实图像/数据 (photo/real data)",
  "plot": "数据图表 (plot)",
  "text-heavy": "文字密集 (text-heavy)",
  "colorful": "色彩丰富 (colorful)",
  "3d-render": "3D 渲染 (3d-render)",
  "screenshot": "界面截图 (screenshot)",
};

const TIER_ZH = { oral: "Oral（口头报告）", spotlight: "Spotlight（亮点）", poster: "Poster（海报）" };

// 常见中文学术关键词 -> 英文检索词映射
const ZH_EN = [
  ["扩散语言模型", "masked-diffusion diffusion language-model"],
  ["掩码扩散", "masked-diffusion masking"],
  ["离散扩散", "discrete-diffusion discrete diffusion"],
  ["扩散", "diffusion"], ["流匹配", "flow-matching flow"], ["一致性", "consistency"],
  ["蒸馏", "distillation"], ["单步", "one-step"], ["少步", "few-step"],
  ["自纠正", "self-correction correction"], ["重掩码", "remasking re-masking"],
  ["误差累积", "error-accumulation error"], ["强化学习", "reinforcement-learning rl"],
  ["多模态", "multimodal vision-language"], ["视觉语言", "vision-language vlm"],
  ["大模型", "llm language-model"], ["大语言模型", "llm language-model"],
  ["长上下文", "long-context context"], ["注意力", "attention"], ["稀疏", "sparse"],
  ["思维链", "chain-of-thought reasoning"], ["推理", "reasoning inference"],
  ["对齐", "alignment rlhf"], ["微调", "fine-tuning finetuning"], ["预训练", "pretraining"],
  ["量化", "quantization"], ["剪枝", "pruning"], ["压缩", "compression"],
  ["加速", "acceleration efficiency"], ["高效", "efficiency efficient"], ["效率", "efficiency"],
  ["缩放", "scaling"], ["智能体", "agent agents"], ["检索", "retrieval rag"],
  ["基准", "benchmark"], ["数据集", "dataset"], ["幻觉", "hallucination"],
  ["安全", "safety jailbreak"], ["鲁棒", "robustness adversarial"], ["对抗", "adversarial"],
  ["隐私", "privacy"], ["公平", "fairness"], ["可解释", "interpretability"],
  ["因果", "causal"], ["图神经网络", "graph gnn"], ["具身", "embodied robotics"],
  ["机器人", "robotics"], ["视频", "video"], ["图像", "image"], ["三维", "3d"],
  ["音频", "audio speech"], ["语音", "speech audio"], ["代码", "code"],
  ["数学", "math"], ["医疗", "medical"], ["蛋白质", "protein"], ["分子", "molecular"],
  ["统一", "unification unified"], ["失败", "failure"], ["对比", "contrastive comparison"],
  ["采样", "sampling"], ["解码", "decoding"], ["缓存", "cache kv-cache"],
];

const PROMPT = `我正在写一篇论文，需要设计 Figure 1（首图）。
我的论文草稿：{{请填写草稿文件路径，或直接粘贴摘要与方法要点}}

请使用 Fig1 Atlas 为我设计：克隆 ${REPO}（可加 --depth 1），并严格按照其中的 SKILL.md 工作流执行。
请从顶会录用论文中为我筛选 3 到 5 张与本文论证逻辑一致的 Figure 1 模板，推荐其中最合适的一张，并规划我的论文内容如何填入各个子图面板。等我选定后再帮我绘制可编辑图稿。`;

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = n => Number(n).toLocaleString("zh-CN");
const roleName = r => ROLES[r]?.short || r || "";
const venueLine = r => r.tier && r.tier !== "poster" ? `${r.venue}, ${r.tier}` : r.venue;
const TIER = { oral: 0, spotlight: 1, poster: 2 };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const node = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };

// 图片源管理：默认国内镜像（hf-mirror.com），支持一键切换与单图加载失败自动回退
function useMirror() {
  try { return localStorage.getItem("fig1_mirror") !== "0"; } catch { return true; }
}
function setMirror(on) {
  try { localStorage.setItem("fig1_mirror", on ? "1" : "0"); } catch {}
}
function imgUrl(url) {
  if (!url) return url;
  if (useMirror() && url.startsWith(HF_ORIGIN)) return HF_MIRROR + url.slice(HF_ORIGIN.length);
  return url;
}
function fallbackUrl(url) {
  if (!url) return "";
  if (url.startsWith(HF_MIRROR)) return HF_ORIGIN + url.slice(HF_MIRROR.length);
  if (url.startsWith(HF_ORIGIN)) return HF_MIRROR + url.slice(HF_ORIGIN.length);
  return "";
}
window._imgFallback = function(img) {
  if (img.dataset.retried) return;
  const alt = fallbackUrl(img.src);
  if (alt) { img.dataset.retried = "1"; img.src = alt; }
};

// 深浅色主题管理
function initTheme() {
  try {
    const saved = localStorage.getItem("fig1_theme");
    if (saved === "dark" || saved === "light") document.documentElement.dataset.theme = saved;
  } catch {}
}
function currentTheme() {
  const t = document.documentElement.dataset.theme;
  if (t === "dark" || t === "light") return t;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function toggleTheme() {
  const next = currentTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("fig1_theme", next); } catch {}
  const btn = document.getElementById("theme-btn");
  if (btn) btn.textContent = next === "dark" ? "浅色模式" : "深色模式";
}
initTheme();

function expandSearchQuery(raw) {
  const trimmed = (raw || "").trim().toLowerCase();
  if (!trimmed) return { groups: [], highlight: [] };
  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const groups = [];
  const highlight = [];
  for (const tok of tokens) {
    const alts = new Set([tok]);
    for (const [zh, en] of ZH_EN) {
      if (tok.includes(zh)) en.split(/\s+/).forEach(w => alts.add(w));
    }
    groups.push([...alts]);
    alts.forEach(w => { if (/^[a-z0-9-]+$/.test(w)) highlight.push(w); });
  }
  return { groups, highlight };
}

let INDEX = null;
async function loadIndex() { if (!INDEX) INDEX = await (await fetch("index.json")).json(); return INDEX; }

const GH_ICON = `<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>`;
const STAR_ICON = `<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z"/></svg>`;

function hydrateStarCount() {
  const els = document.querySelectorAll("[data-star-count]");
  if (!els.length) return;
  const key = "fig1_stars_" + REPO_SLUG;
  const paint = n => {
    if (typeof n !== "number" || !Number.isFinite(n)) return;
    els.forEach(el => { el.textContent = num(n); el.hidden = false; });
  };
  try {
    const cached = JSON.parse(sessionStorage.getItem(key) || "null");
    if (cached && Date.now() - cached.t < 600000) { paint(cached.n); return; }
  } catch {}
  fetch(`https://api.github.com/repos/${REPO_SLUG}`, { headers: { Accept: "application/vnd.github+json" } })
    .then(r => r.ok ? r.json() : null)
    .then(d => {
      if (d && typeof d.stargazers_count === "number") {
        paint(d.stargazers_count);
        try { sessionStorage.setItem(key, JSON.stringify({ n: d.stargazers_count, t: Date.now() })); } catch {}
      }
    }).catch(() => {});
}

function chrome(active) {
  const nav = [
    ["figures", "./", "图库浏览"],
    ["roles", "roles.html", "八大角色"],
    ["example", "example.html", "实战回放"],
    ["use", "use.html", "配合 Agent 使用"],
  ];
  const mirrorOn = useMirror();
  const darkOn = currentTheme() === "dark";
  document.getElementById("top").outerHTML = `<header class="top"><div class="brandbox"><a class="brand" href="./">Fig1 Atlas 中文版</a></div><nav aria-label="主导航">
    ${nav.map(([k, h, t]) => `<a href="${h}"${k === active ? ' aria-current="page"' : ""}>${t}</a>`).join("")}
    <a class="starbtn" href="${esc(REPO)}" target="_blank" rel="noopener" title="访问 GitHub 仓库并点个 Star 支持">${GH_ICON}<span class="star-ic">${STAR_ICON}</span><span>Star 支持</span><span class="star-n" data-star-count hidden></span></a>
    <button type="button" class="toolbtn" id="mirror-btn" aria-pressed="${mirrorOn}" title="在国内镜像（hf-mirror.com）与直连 Hugging Face 之间切换">${mirrorOn ? "图片：国内镜像" : "图片：直连 HF"}</button>
    <button type="button" class="toolbtn" id="theme-btn" title="切换深色/浅色主题">${darkOn ? "浅色模式" : "深色模式"}</button></nav></header>`;
  document.getElementById("mirror-btn").onclick = () => {
    setMirror(!useMirror());
    location.reload();
  };
  document.getElementById("theme-btn").onclick = toggleTheme;
  document.getElementById("foot").outerHTML = `<footer class="foot">
    <p><strong>Fig1 Atlas 中文版</strong> · 开源仓库：<a href="${esc(REPO)}" target="_blank" rel="noopener">${esc(REPO_SLUG)}</a>（如果觉得有帮助，欢迎前往 GitHub 点个 Star ★）。内置国内图片镜像（hf-mirror.com）自动回退、中英文关键词检索与 AI 编程助手工作流。</p>
    <p>论文配图版权仍归原论文作者所有，仅托管开源协议（CC BY / CC BY-SA / CC0 / CC BY-NC / CC BY-NC-SA）允许的图片；其余论文提供文字描述与原文链接。角色、主张与描述由模型生成，可能存在误差。本项目仅限非商业用途；如需移除或补充论文图，请前往 <a href="${esc(REPO)}/issues" target="_blank" rel="noopener">GitHub 仓库提交 Issue</a>。</p></footer>`;
  const heroRepo = document.getElementById("hero-repo");
  if (heroRepo) {
    heroRepo.innerHTML = `<a class="repo-cta" href="${esc(REPO)}" target="_blank" rel="noopener">${GH_ICON}<span>${esc(REPO_SLUG)}</span><span class="cta-star">${STAR_ICON} 点赞 Star<b data-star-count hidden></b></span></a>`;
  }
  hydrateStarCount();
}

// 可一键复制的 Prompt 卡片，{{…}} 标出需要用户替换的占位符
function promptBox(el, text, label = "粘贴到 Claude Code / Codex / Cursor / Trae / ZCode", note = "") {
  const shown = esc(text).replace(/\{\{(.+?)\}\}/g, '<span class="ph">$1</span>');
  const plain = text.replace(/\{\{(.+?)\}\}/g, "<$1>");
  el.innerHTML = `<div class="lbl"><span>${label}</span><button class="btn" type="button">复制提示词</button></div><pre>${shown}</pre>${note ? `<p class="note">${note}</p>` : ""}`;
  const btn = el.querySelector("button"), pre = el.querySelector("pre");
  btn.onclick = async () => {
    try { await navigator.clipboard.writeText(plain); }
    catch { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand("copy"); } catch {} }
    btn.textContent = "已复制"; btn.classList.add("done");
    setTimeout(() => { btn.textContent = "复制提示词"; btn.classList.remove("done"); }, 1600);
  };
}

function entry(r, words = []) {
  const hl = s => { let h = esc(s); if (words.length) { const re = new RegExp("(" + words.map(w => esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi"); h = h.replace(re, "<mark>$1</mark>"); } return h; };
  const ar = r.ar ? Math.min(Math.max(r.ar, 0.75), 6) : 0;
  const fig = r.thumb_url
    ? `<span class="plate"${ar ? ` style="aspect-ratio:${ar}"` : ""}><img loading="lazy" decoding="async" src="${esc(imgUrl(r.thumb_url))}" onerror="window._imgFallback(this)" alt="Figure 1 of ${esc(r.title)}"></span>`
    : `<span class="plate none">${hl(r.layout)}<small>无托管图片：该论文协议不允许直接托管，详情页提供结构描述与原文 PDF 链接。</small></span>`;
  return `<a class="entry" href="paper.html?id=${encodeURIComponent(r.id)}"${ar ? ` style="--ar:${Math.min(Math.max(r.ar, 1), 3.2)}"` : ""}>${fig}
    <span class="cap"><b>${esc(roleName(r.role))}：</b>${hl(r.claim)}</span>
    <span class="src"><span class="ti">${hl(r.title)}</span>${esc(venueLine(r))}</span></a>`;
}

function masonry(grid) {
  const GAP = 32, MIN = 330; let cols = [], h = [], n = 0, items = [];
  const build = () => { const k = Math.max(1, Math.floor((grid.clientWidth + GAP) / (MIN + GAP))); if (k === n) return false;
    n = k; grid.textContent = ""; cols = []; h = [];
    for (let i = 0; i < k; i++) { const c = document.createElement("div"); c.className = "col"; grid.append(c); cols.push(c); h.push(0); } return true; };
  const place = ([el, r]) => { const w = (grid.clientWidth - GAP * (n - 1)) / n;
    const est = (r.thumb_url ? w / Math.min(Math.max(r.ar || 2.3, 0.75), 6) : 130) + 160;
    let j = 0; for (let i = 1; i < n; i++) if (h[i] < h[j]) j = i; cols[j].append(el); h[j] += est; };
  new ResizeObserver(() => { if (build()) items.forEach(place); }).observe(grid);
  return { clear() { n = 0; items = []; build(); }, add(pairs) { if (!n) build(); pairs.forEach(p => { items.push(p); place(p); }); } };
}

async function gallery() {
  promptBox(document.getElementById("prompt"), PROMPT, "粘贴到 Claude Code / Codex / Cursor / Trae / ZCode", `<a href="example.html">观看完整实战回放：两轮对话从草稿生成 Figure 1</a>`);
  const grid = document.getElementById("grid"), status = document.getElementById("status"), more = document.getElementById("more"), rail = document.getElementById("rail");
  let data;
  try { data = await loadIndex(); } catch { status.textContent = "图库索引加载失败，请刷新页面重试。"; return; }
  document.getElementById("count").textContent = num(data.length);
  const count = { role: {}, venue: {}, tier: {}, style: {} };
  for (const r of data) {
    count.role[r.role] = (count.role[r.role] || 0) + 1; count.venue[r.venue] = (count.venue[r.venue] || 0) + 1; count.tier[r.tier] = (count.tier[r.tier] || 0) + 1;
    (r.style || []).forEach(s => count.style[s] = (count.style[s] || 0) + 1);
    r._h = (r.title + " " + r.claim + " " + (r.tags || []).join(" ") + " " + r.layout).toLowerCase(); r._k = hash(r.id);
  }
  const labelFor = (key, k) => key === "tier" ? (TIER_ZH[k] || k) : key === "style" ? (STYLE_ZH[k] || k) : k;
  const checks = (key, title, keys) => `<h2>${title}</h2>${keys.filter(k => count[key][k]).map(k =>
    `<label class="check"><input type="checkbox" data-f="${key}" value="${esc(k)}">${esc(labelFor(key, k))}<span class="n">${num(count[key][k])}</span></label>`).join("")}`;
  const byCount = key => Object.keys(count[key]).sort((a, b) => count[key][b] - count[key][a]);
  rail.innerHTML = `<input type="search" id="q" placeholder="搜索主张、标题、标签（支持中英文，如 蒸馏 / 扩散 / 单步）" aria-label="搜索主张、标题和标签">
    <h2 class="rolehead">这张图在论证什么</h2>
    <div class="roles"><button class="rolebtn" type="button" data-role=""><span class="nm">全部角色</span><span class="n">${num(data.length)}</span></button>
    ${Object.entries(ROLES).map(([k, v]) => `<button class="rolebtn" type="button" data-role="${k}"><span class="nm">${v.short}</span><span class="n">${num(count.role[k] || 0)}</span><span class="df">${v.argues}</span></button>`).join("")}</div>
    <details id="flt"><summary>会议、等级与视觉风格</summary>
    ${checks("venue", "会议", byCount("venue").sort())}${checks("tier", "录用等级", ["oral", "spotlight", "poster"])}${checks("style", "视觉风格", byCount("style"))}
    <h2>图片</h2><label class="check"><input type="checkbox" id="img">仅看有托管图片的条目</label></details>`;
  const flt = document.getElementById("flt"), q = document.getElementById("q"), img = document.getElementById("img");
  if (matchMedia("(min-width: 901px)").matches) flt.open = true;

  const P = new URLSearchParams(location.search);
  let role = ROLES[P.get("role")] ? P.get("role") : "";
  q.value = P.get("q") || ""; img.checked = P.get("img") === "1";
  for (const key of ["venue", "tier", "style"]) { const want = new Set((P.get(key) || "").split(",").filter(Boolean));
    rail.querySelectorAll(`input[data-f=${key}]`).forEach(i => i.checked = want.has(i.value)); }

  const m = masonry(grid); let hits = [], shown = 0, hlWords = [];
  const page = () => { const next = hits.slice(shown, shown + 48); shown += next.length;
    m.add(next.map(r => [node(entry(r, hlWords)), r])); more.hidden = shown >= hits.length; };
  const apply = () => {
    const sel = {}; rail.querySelectorAll("input[data-f]:checked").forEach(i => (sel[i.dataset.f] ||= new Set()).add(i.value));
    const parsed = expandSearchQuery(q.value);
    hlWords = parsed.highlight;
    hits = data.filter(r => (!role || r.role === role) && (!sel.venue || sel.venue.has(r.venue)) && (!sel.tier || sel.tier.has(r.tier))
      && (!sel.style || (r.style || []).some(s => sel.style.has(s))) && (!img.checked || r.thumb_url)
      && parsed.groups.every(alts => alts.some(w => r._h.includes(w))));
    hits.sort((a, b) => (a.thumb_url ? 0 : 1) - (b.thumb_url ? 0 : 1) || TIER[a.tier] - TIER[b.tier] || a._k - b._k);
    rail.querySelectorAll(".rolebtn").forEach(b => b.setAttribute("aria-pressed", b.dataset.role === role));
    const U = new URLSearchParams(); if (role) U.set("role", role); if (q.value.trim()) U.set("q", q.value.trim()); if (img.checked) U.set("img", "1");
    for (const k in sel) U.set(k, [...sel[k]].join(","));
    const qs = U.toString(); history.replaceState(null, "", qs ? "?" + qs : location.pathname);
    const filtered = !!qs, argues = role ? `（论证：${ROLES[role].argues}）` : "";
    status.innerHTML = hits.length
      ? `共 ${num(hits.length)} 张图${esc(argues)}${filtered ? `<button type="button" id="clear">清空筛选</button>` : ""}`
      : `没有匹配的论文图，请尝试减少关键词或切换其他角色。<button type="button" id="clear">清空筛选</button>`;
    m.clear(); shown = 0; page();
  };
  let t; q.addEventListener("input", () => { clearTimeout(t); t = setTimeout(apply, 140); });
  rail.addEventListener("change", e => { if (e.target.matches("input[type=checkbox]")) apply(); });
  rail.addEventListener("click", e => { const b = e.target.closest(".rolebtn"); if (b) { role = b.dataset.role; apply(); } });
  status.addEventListener("click", e => { if (e.target.id === "clear") { role = ""; q.value = ""; rail.querySelectorAll("input[type=checkbox]").forEach(i => i.checked = false); apply(); } });
  more.onclick = page;
  apply();
}

async function paper() {
  const id = new URLSearchParams(location.search).get("id") || "", el = document.getElementById("paper");
  let m;
  try { m = await (await fetch(`p/${encodeURIComponent(id)}.json`)).json(); }
  catch { try { m = (await (await fetch("papers.json")).json())[id]; } catch {} }
  if (!m) { el.innerHTML = `<p>未找到编号为 <code>${esc(id)}</code> 的论文图。<a href="./">返回全部图库</a>。</p>`; return; }
  document.title = `${m.title} · Fig1 Atlas 中文版`;
  const L = m.links || {}, link = (k, t) => L[k] ? `<li><a href="${esc(L[k])}" target="_blank" rel="noopener">${t}</a></li>` : "";
  const roleLink = r => `<a href="./?role=${encodeURIComponent(r)}">${esc(roleName(r))}</a>`;
  const lic = (m.img || "").toUpperCase().replace(/^CC-/, "CC ");
  el.innerHTML = `<a class="back" href="./">← 返回全部图库</a>
    <h1>${esc(m.title)}</h1>
    <p class="by">${esc((m.authors || []).join(", "))} · ${esc(venueLine(m))}</p>
    <figure class="figure">${m.image_url
      ? `<div class="plate"><img src="${esc(imgUrl(m.image_url))}" onerror="window._imgFallback(this)" alt="Figure 1 of ${esc(m.title)}"></div>
         <figcaption>配图依据 <a href="${esc(m.license)}" target="_blank" rel="noopener">${esc(lic)}</a> 协议转载自原论文，版权归原作者所有。${(m.img || "").includes("nc") ? "仅限非商业用途。" : ""}</figcaption>`
      : `<div class="plate none">${esc(m.layout)}<small>因原论文协议限制未托管图片。Figure 1 位于 ${L.pdf ? `<a href="${esc(L.pdf)}" target="_blank" rel="noopener">论文 PDF</a>` : "原论文"} 第 ${(m.figure_page ?? 0) + 1} 页。</small></div>`}</figure>
    <div class="cols"><div class="read">
      <p class="claim"><b>${esc(roleName(m.role))}：</b>${esc(m.claim)}</p>
      <h2>版式结构（Layout）</h2><p>${esc(m.layout)}</p>
      <h2>画面内容描述（What is drawn）</h2><p>${esc(m.description)}</p>
      <h2>原论文图注（Caption）</h2><p>Figure 1: ${esc(m.caption)} <span class="quote">引自原论文</span></p>
      <details><summary>展开论文摘要（Abstract）</summary><p>${esc(m.abstract)}</p></details>
    </div><aside class="facts">
      <h2>叙事角色</h2><ul><li>${roleLink(m.role)}</li>${m.role2 ? `<li>${roleLink(m.role2)}</li>` : ""}</ul>
      <h2>视觉风格</h2><p>${esc((m.style || []).map(s => STYLE_ZH[s] || s).join("、"))}</p>
      <h2>标签</h2><ul>${(m.tags || []).map(t => `<li><a href="./?q=${encodeURIComponent(t)}">${esc(t)}</a></li>`).join("")}</ul>
      <h2>论文链接</h2><ul>${link("arxiv", "arXiv")}${link("openreview", "OpenReview")}${link("pdf", "PDF")}${link("code", "代码")}</ul>
      <h2>Atlas 编号</h2><p class="id">${esc(m.id)}</p>
    </aside></div>
    <div class="prompt template" id="prompt"></div>
    <section class="related" id="related" hidden></section>`;
  promptBox(document.getElementById("prompt"), `请以 Fig1 Atlas 中的 ${m.id} 作为版式模板，为我的论文设计 Figure 1。
我的论文草稿：{{请填写草稿文件路径，或直接粘贴摘要与方法要点}}

请克隆 ${REPO}，运行 python3 scripts/show.py ${m.id} 和 python3 scripts/fetch_fig.py --mirror ${m.id} 查看该图，将我的论文内容逐面板映射到该版式上，并绘制可编辑图稿。仅借鉴版式逻辑，不要照抄原图素材。`, "以这张图为模板（复制给 Agent）");
  try {
    const data = await loadIndex(), tags = new Set(m.tags || []);
    const rel = data.filter(r => r.id !== m.id && r.thumb_url && r.role === m.role && r.ar >= 1.2 && r.ar <= 3.4).map(r => [r, (r.tags || []).filter(t => tags.has(t)).length])
      .filter(x => x[1] > 0).sort((a, b) => b[1] - a[1] || TIER[a[0].tier] - TIER[b[0].tier]).slice(0, 6).map(x => x[0]);
    if (rel.length >= 3) { const s = document.getElementById("related"); s.hidden = false;
      s.innerHTML = `<h2>同类型论证、相关主题的其他 Figure 1</h2><div class="row">${rel.map(r => entry(r)).join("")}</div>`; }
  } catch {}
}

async function roles() {
  const el = document.getElementById("roles");
  let data; try { data = await loadIndex(); } catch { data = []; }
  el.innerHTML = Object.entries(ROLES).map(([k, v]) => {
    const all = data.filter(x => x.role === k);
    const ex = all.filter(x => x.thumb_url && x.ar >= 1.2 && x.ar <= 3.2).sort((a, b) => (b.conf ?? 0) - (a.conf ?? 0) || TIER[a.tier] - TIER[b.tier] || hash(a.id) - hash(b.id)).slice(0, 4);
    return `<section class="role" id="${k}"><h2>${v.name}</h2><p class="argues">核心论证：${v.argues}。</p>
      <dl><dt>典型视觉特征</dt><dd>${v.look}</dd><dt>适用论文类型</dt><dd>${v.pick}</dd></dl>
      <div class="row">${ex.map(r => entry(r)).join("")}</div>
      ${all.length ? `<p style="margin-top:22px"><a href="./?role=${encodeURIComponent(k)}">查看全部 ${num(all.length)} 张「${v.short}」类图 →</a></p>` : ""}</section>`;
  }).join("");
}

function replay() {
  const btn = document.getElementById("play"), steps = [...document.querySelectorAll("#tl > li")]; let timer = null;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stop = () => { clearTimeout(timer); timer = null; steps.forEach(s => s.hidden = false); btn.textContent = "逐步播放回放"; };
  btn.onclick = () => {
    if (timer) return stop();
    steps.forEach(s => s.hidden = true); btn.textContent = "显示全部步骤"; let i = 0;
    const next = () => { if (i >= steps.length) return stop(); const s = steps[i++]; s.hidden = false;
      s.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: i === 1 ? "center" : "start" });
      timer = setTimeout(next, s.classList.contains("answer") ? 5200 : 2400); };
    next();
  };
  // 同步替换回放页中的 HF 缩略图为当前选择的镜像源
  document.querySelectorAll("img[data-hf]").forEach(img => {
    img.src = imgUrl(img.dataset.hf);
  });
}
