<h1 align="center">Fig1 Atlas 中文增强版</h1>

<p align="center">
  把你的论文草稿交给 Claude Code、Codex、Cursor、Trae 或 ZCode，<br>
  从 17,563 张顶会录用论文的 Figure 1 中按「论证逻辑」找到最佳版式模板，并直接生成可编辑首图。
</p>

<p align="center">
  <a href="https://yuanyuanma03.github.io/Fig1-Atlas-CN/"><img alt="中文版在线图谱" src="https://img.shields.io/badge/在线图谱-Fig1%20Atlas%20中文版-1a1b1a"></a>
  <a href="https://hf-mirror.com/datasets/fredzzp/fig1-atlas"><img alt="图片数据集（国内镜像）" src="https://img.shields.io/badge/图片数据集-hf--mirror-ffe45c"></a>
  <a href="SKILL.md"><img alt="Agent Skill" src="https://img.shields.io/badge/Agent-SKILL.md-1a1b1a"></a>
</p>

<p align="center">
  <a href="https://yuanyuanma03.github.io/Fig1-Atlas-CN/"><img src="assets/site.png" alt="Fig1 Atlas 网页图库：按叙事角色与核心主张分类的顶会论文 Figure 1" width="900"></a>
</p>

> **致谢与改编声明**：本项目改编并汉化自 [@pengzhangzhi](https://github.com/pengzhangzhi) 开源的 [**Fig1-Atlas**](https://github.com/pengzhangzhi/Fig1-Atlas)（MIT 协议）。感谢原作者构建了如此高质量的顶会 Figure 1 语料与「按论证角色检索」的方法论，以及完整的 [Atlas 家族](https://github.com/pengzhangzhi/Fig1-Atlas#the-atlas-family)工具链。

## 中文增强版做了哪些优化？

针对中国大陆开发者与科研工作者的日常使用痛点，本汉化版在保留原版全部 17,563 条顶会数据与极简设计的基础上，做了以下增强：

1. **国内图片镜像加速 + 自动回退**：
   - 命令行 `scripts/fetch_fig.py` 支持 `--mirror` 参数与 `HF_ENDPOINT=https://hf-mirror.com` 环境变量；即使不传参数，直连 Hugging Face 超时/失败时也会**自动切换国内镜像**重试。
   - 网页端默认使用 `hf-mirror.com` 镜像加载缩略图与原图，顶栏提供**一键切换（国内镜像 / 直连 HF）**，单张图加载失败时自动回退备用源。
2. **中英文双语检索与中文角色名**：
   - `scripts/search.py` 与网页端搜索框内置常见 ML 学术术语中英词典，可直接输入中文关键词（如 `扩散`、`蒸馏`、`单步`、`自纠正`、`推理`、`多模态`、`智能体` 等）检索英文论文库。
   - `--role` 参数支持直接传入中文角色别名（如 `--role 对比,流程图`），并新增 `--json` 输出选项方便二次开发。
3. **移除 Google Fonts 阻塞，国内秒开**：
   - 替换所有页面的 Google Fonts 外链为系统级中英混排字体栈（PingFang SC / 微软雅黑 / 宋体等），首屏零外部字体等待。
4. **激活深色/浅色主题切换 & 适配本土 AI 编程生态**：
   - 补齐顶栏深浅色主题切换按钮；补充 Claude Code、Codex、Cursor、Trae、ZCode 等工具的中文提示词与 `--depth 1` 浅克隆指引。
   - `scripts/build_site.py` 支持通过环境变量 `FIG1_ATLAS_REPO`、`FIG1_ATLAS_SITE` 自定义仓库与站点地址，Fork 后可直接部署自己的 GitHub Pages。

---

## 快速开始：用 AI 编程助手设计你的 Figure 1

在存放论文草稿的目录中打开 **Claude Code / Codex / Cursor / Trae / ZCode**，粘贴以下提示词：

```text
我正在写一篇论文，需要设计 Figure 1（首图）。
我的论文草稿：<填写草稿文件路径，或直接粘贴摘要与方法要点>

请使用 Fig1 Atlas 为我设计：克隆本仓库（加 --depth 1）并严格按照其中的 SKILL.md 工作流执行。
请从顶会录用论文中为我筛选 3 到 5 张与本文论证逻辑一致的 Figure 1 模板，推荐其中最合适的一张，
并规划我的论文内容如何填入各个子图面板。等我选定后再帮我绘制可编辑图稿。
```

Agent 将自动完成四步：

1. **读懂草稿**：提炼出 Figure 1 必须证明的一句话核心主张，并锁定 1-2 个叙事角色。
2. **三路检索并看图**：按「角色+主题 / 纯主题 / 跨领域同角色」检索图库，通过国内镜像拉取候选原图并逐一审阅。
3. **输出 3-5 个模板与首推方案**：给出每篇参考论文的链接、契合理由、面板映射方案与 ASCII 布局草图。
4. **绘制可编辑图稿**：等你拍板后，用你指定的格式（TikZ、matplotlib、SVG 或幻灯片）直接出图。

---

## 为什么按「论证角色」而不是「研究主题」检索？

最适合你论文的 Figure 1 版式，往往不在你自己的细分领域里。例如，一篇做**单步离散文本生成**的论文，最值得借鉴的可能是图像蒸馏里论证「多步变单步」的首图。因此图谱中的每张图都按其**叙事角色（Role）**分类：

| 角色（Role） | 中文名 | 这张图在论证什么 | 收录数量 |
|---|---|---|---:|
| `pipeline` | 方法流程 | 逐步展示我们的方法如何工作 | 4,376 |
| `prior-vs-ours` | 已有方法 vs. 本文 | 已有方法做 X，我们做 Y | 3,035 |
| `analysis-finding` | 实证分析发现 | 我们发现了这一反直觉/关键现象 | 2,821 |
| `teaser-result` | 核心结果展示 | 亮出最具说服力的核心指标或样本效果 | 2,659 |
| `concept` | 核心概念直觉 | 用示意图或几何直觉讲清核心思想 | 1,506 |
| `problem-setup` | 问题定义与痛点 | 我们要解决的任务或既有失败模式 | 1,428 |
| `overview-framework` | 系统/基准总览 | 系统或基准的各组成部分及其关系 | 1,379 |
| `before-after` | 前后效果对比 | 输入或基线输出 vs. 本文输出 | 359 |

详细的角色辨析规则与示例见 [references/roles.md](references/roles.md)。

---

## 其他使用方式

### 1. 安装为长期 Skill（一次安装，随时调用）

```bash
# Claude Code
git clone --depth 1 https://github.com/YuanyuanMa03/Fig1-Atlas-CN ~/.claude/skills/fig1-atlas-cn

# ZCode / 通用 Agent Skills
git clone --depth 1 https://github.com/YuanyuanMa03/Fig1-Atlas-CN ~/.zcode/skills/fig1-atlas-cn
```

### 2. 手动命令行检索（仅依赖 Python 3 标准库，支持中文）

```bash
# 支持中文角色名与中文学术关键词
python3 scripts/search.py --role 对比 --tags 单步,蒸馏 --hosted --limit 20
python3 scripts/search.py --role 流程图,概念图 --q "扩散 自纠正" --limit 20

# 查看全部角色与会议统计
python3 scripts/search.py --roles

# 查看单篇论文完整元数据（同时输出原图与 hf-mirror 国内镜像链接）
python3 scripts/show.py iclr26-0566

# 下载原图（--mirror 强制走国内镜像；不加时直连失败也会自动回退镜像）
python3 scripts/fetch_fig.py --mirror iclr26-0566
```

### 3. 本地构建并预览汉化版网页图库

```bash
python3 scripts/build_site.py _site
python3 -m http.server 8000 --directory _site
# 浏览器打开 http://127.0.0.1:8000
```

如需部署到自己的 GitHub Pages，可在构建时指定环境变量：

```bash
FIG1_ATLAS_REPO="https://github.com/<你的用户名>/Fig1-Atlas-CN" \
FIG1_ATLAS_SITE="https://<你的用户名>.github.io/Fig1-Atlas-CN" \
python3 scripts/build_site.py _site
```

---

## 数据规模与说明

| 会议 | 录用论文总数 | 已收录至图谱 | 含托管原图 |
|---|---:|---:|---:|
| ICLR 2026 | 5,353 | 5,177 | 2,596 |
| ICML 2026 | 6,554 | 6,237 | 3,143 |
| NeurIPS 2026 | 9,002 | 6,149 | 4,009 |
| **合计** | **20,909** | **17,563** | **9,748** |

- **含托管原图**：仅针对 arXiv 开源协议（CC BY / CC BY-SA / CC0 / CC BY-NC / CC BY-NC-SA）允许托管的论文；其余条目提供角色、主张、版式、详细文字描述与原文 PDF 链接。
- **自动标注提示**：角色、主张与描述由大模型生成，可能存在少量误差；约 6% 的图片裁剪在 `qc_flags` 中标记为存在瑕疵。

## 原作者的 Atlas 家族项目

| 项目 | 粒度 | 用途 |
|---|---|---|
| [Fig1 Atlas](https://github.com/pengzhangzhi/Fig1-Atlas) | 单篇论文的 Figure 1 | 设计论文首图 |
| [StoryAtlas](https://github.com/pengzhangzhi/StoryAtlas) | 单篇论文的叙事结构 | 构思论文故事线与立意 |
| [ExperimentAtlas](https://github.com/pengzhangzhi/ExperimentAtlas) | 单个实验设计 | 规划验证核心主张的实验 |
| [PlotAtlas](https://github.com/pengzhangzhi/PlotAtlas) | 单个数据图表子面板 | 绘制高质量实验结果图 |

## 版权声明与致谢

- **原作者致谢**：本仓库基于 [@pengzhangzhi](https://github.com/pengzhangzhi) 的 [Fig1-Atlas](https://github.com/pengzhangzhi/Fig1-Atlas) 进行中文汉化与国内开发者友好优化。
- **代码与标注协议**：代码与项目编写的标注采用 [MIT License](LICENSE)。
- **论文配图版权**：所有论文原图版权仍归原论文作者所有，NC 协议图片仅限非商业用途，本项目同样为非商业开源项目。请**仅借鉴版式与论证结构，切勿照抄原图素材**，并在论文或致谢中注明借鉴来源。
- **作者下架/补充通道**：如原论文作者希望移除或补充配图，请前往上游仓库 [提交 Issue](https://github.com/pengzhangzhi/Fig1-Atlas/issues)。
