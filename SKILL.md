---
name: fig1-atlas-cn
description: 为正在撰写的机器学习论文寻找并设计 Figure 1（首图/概览图）模板。从 17,563 张 ICLR / ICML / NeurIPS 2026 录用论文的 Figure 1 中按「图在论证什么」（叙事角色）而非主题检索，给出 3-5 套具体版式映射方案，并在用户选定后绘制可编辑图稿。适用于用户要求设计、构思、规划或绘制论文 Figure 1、teaser 图、方法总览图时使用。
---

# Fig1 Atlas 中文版：论文 Figure 1 设计工作流

图谱中每张 Figure 1 都标注了 **role（叙事角色）**、一句话 **claim（核心主张）**、**layout（版式结构）**、**tags（标签）**、**style（视觉风格）** 以及 80-150 词的书面 **description（画面描述）**。
核心原则：**角色优先，主题其次**——例如一篇做单步离散生成的论文，应参考图像蒸馏中论证「多步 → 单步」的 Figure 1，而不必局限于同领域论文。

所有命令均在仓库根目录使用 `python3` 运行（仅依赖标准库，无需 API Key）。
国内网络环境下，下载图片请优先加 `--mirror`（或设置 `HF_ENDPOINT=https://hf-mirror.com`），直连失败也会自动回退国内镜像。

## 六步工作流

1. **明确 Figure 1 的核心论证**。阅读用户草稿、摘要或方法笔记，写出两行结论：
   (a) Figure 1 必须证明的唯一核心主张；
   (b) 从下表选出 1-2 个候选角色（`role`）。
   若论文有多个贡献点，以标题和摘要最先强调的主线作为 Figure 1 主体，其余贡献可作为角落小图（inset）。
   同时列出 3-5 个检索词：几个*论证级*词（如 `one-step`、`distillation`、`efficiency`、`failure-mode`、`scaling`、`unification`）加上 1-2 个*主题*词。可用 `python3 scripts/search.py --list-tags <子串>` 查看真实标签词表。

2. **三路检索**（脚本支持中英文关键词与中文角色别名，每行输出 `id | venue tier | role | title | claim`）：
   ```bash
   # a) 角色 + 主题：同论证逻辑、相关主题（主力候选）
   python3 scripts/search.py --role prior-vs-ours,concept --tags one-step,distillation,discrete --limit 30
   # 也支持直接用中文角色和中文词：
   python3 scripts/search.py --role 对比,概念图 --q "单步 蒸馏 扩散" --limit 30

   # b) 纯主题：不限角色找最接近的论文（防止角色漏标或误标）
   python3 scripts/search.py --tags self-correction,remasking --q "remask wrong tokens" --limit 20

   # c) 跨领域同角色：不限主题找同种论证的高质量版式灵感
   python3 scripts/search.py --role prior-vs-ours --role-only --hosted --limit 40
   ```
   常用参数：`--hosted` 仅保留有托管图片的条目；`--venue` / `--tier` 过滤会议与等级；`--roles` 查看覆盖统计；`--json` 输出 JSON。

3. **精读候选元数据**。运行 `python3 scripts/show.py <id1> <id2> ...` 阅读 `description`、`caption`、`layout` 与链接，筛选出约 8 篇论证与版式最契合的候选。

4. **拉取并审阅原图**。运行 `python3 scripts/fetch_fig.py --mirror <ids> [--out DIR]` 下载开源托管图片（默认保存到 `<系统临时目录>/fig1_atlas_figs/`，不污染仓库），逐一查看图片内容。标记 `[仅文本]` 的论文无托管图，可打开 arXiv/PDF 链接（输出中会标注 Figure 1 所在页码）或根据 `description` 判断。**注意**：与用户工作高度撞车的直接竞品不适合照搬其版式，需明确提醒用户。

5. **返回 3-5 套模板与首推方案**。每套模板包含：
   - 论文标题、会议、链接（arXiv 或 OpenReview）以及本地图片路径（若已下载）
   - 契合理由：它论证了什么，为什么与用户论文的论证一致
   - 逐面板映射：用户的具体内容（标签、箭头、曲线、模块）分别放在哪个区域
   最后给出 **1 个首推方案**与理由，并画出一份填入用户内容的 ASCII 布局草图。**在此停下来等待用户选择**。

6. **按用户选定方案绘制可编辑图稿**。使用用户偏好的格式（TikZ、matplotlib、SVG 或幻灯片；若不确定则先询问），保持代码/源文件清晰可改。**只借鉴版式与论证结构，绝不复用原图素材**，并告知用户借鉴来源以便致谢。

## 八大叙事角色

| role（英文 slug） | 中文名 | 这张图在论证什么 |
|---|---|---|
| `pipeline` | 方法流程 | 逐步展示我们的方法如何工作 |
| `prior-vs-ours` | 已有方法 vs. 本文 | 已有方法做 X，我们做 Y |
| `before-after` | 前后效果对比 | 输入或基线输出 vs. 本文输出 |
| `teaser-result` | 核心结果展示 | 亮出最具说服力的核心指标或样本效果 |
| `problem-setup` | 问题定义与痛点 | 我们要解决的任务或失败模式 |
| `concept` | 核心概念直觉 | 用示意图或几何直觉讲清核心思想 |
| `overview-framework` | 系统/基准总览 | 系统或基准的各组成部分及其关系 |
| `analysis-finding` | 实证分析发现 | 我们发现了这一经验现象（实证分析类论文） |

完整定义、辨析规则与高置信度示例见 [references/roles.md](references/roles.md)。
