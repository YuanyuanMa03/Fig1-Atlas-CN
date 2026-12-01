# Figure 1 八大叙事角色定义（v1 中文版）

每张 Figure 1 均按**它所做的论证**而非研究主题分类，拥有唯一主角色 `role`（若同时承担两种明显功能，则附加次角色 `role2`）。请先按角色、再按主题跨领域寻找最佳版式模板。

| 角色（role） | 中文名 | 这张图在论证什么 | 典型视觉特征 | 适用论文类型 |
|---|---|---|---|---|
| `pipeline` | 方法流程 | 逐步展示我们的方法如何工作 | 从左到右的方框与箭头、多阶段流程、数据在模块间流转 | 创新点在于整体流程与步骤设计的方法类论文 |
| `prior-vs-ours` | 已有方法 vs. 本文 | 已有方法做 X，我们做 Y | 左右/上下并列面板、“(a) 已有 / (b) 本文”、对比色、✗ 与 ✓ | 在已知范式上做出关键改进，需要一眼看出差异 |
| `before-after` | 前后效果对比 | 输入或基线输出 vs. 本文输出 | 样本网格、输入→输出对照、基线行 vs. 本文行 | 解决肉眼可见的缺陷（伪影、幻觉、错误答案等） |
| `teaser-result` | 核心结果展示 | 亮出最具说服力的核心指标或样本效果 | 高亮“本文”的大型散点/柱状/帕累托图，或生成样本画廊 | 有一组极具冲击力的核心数字或视觉效果直接“卖”出论文 |
| `problem-setup` | 问题定义与痛点 | 我们要解决的任务或失败模式 | 问题具体示例、对话/交互流程、标注出错位置的失败案例 | 提出全新任务、威胁模型或揭示既有系统失败模式 |
| `concept` | 核心概念直觉 | 用示意图或几何直觉讲清核心思想 | 抽象几何、概率分布、损失地形图、二维玩具示意图 | 拥有理论或概念层面的核心洞见 |
| `overview-framework` | 系统/基准总览 | 系统或基准的各组成部分及其关系 | 辐射状结构、组件网格、分类树、基准任务拼图 | 发布基准测试、数据集、综述或多模块系统 |
| `analysis-finding` | 实证分析发现 | 我们发现了这一经验现象 | 实证趋势曲线、缩放定律、揭示意外规律的注意力热力图 | 以实证分析与新发现为核心贡献的论文 |

## 角色辨析规则
* **方法流程图附带一个很小的“已有方法”小窗** → 归为 `pipeline`，除非两者对比占据主要视觉权重（此时归 `prior-vs-ours`）。
* **用来证明“本文方法赢了”的结果图** → `teaser-result`；**用来揭示某种普遍规律或现象的图表** → `analysis-finding`。
* **基准/数据集论文** → 默认 `overview-framework`，除非整张图只展示单个任务示例（此时归 `problem-setup`）。
* **没有具体模块的抽象概念漫画** → `concept`；**包含具体模块与数据流的示意图** → `pipeline`。

## 版式描述（Layout）示例
`layout` 为简短自由文本，例如：
- `"2 panels, left-to-right, math under arrows"`（左右双面板，箭头下方配公式）
- `"3x4 image grid, rows = methods"`（3×4 图像网格，每行代表一个方法）
- `"single scatter plot, ours highlighted top-left"`（单张散点图，本文方法高亮于左上角）
- `"top: pipeline strip; bottom: results bar chart"`（上方为方法流程条，下方为结果柱状图）

## 视觉风格标签（Style tags）
`minimal`（极简）、`icon-heavy`（图标丰富）、`math-heavy`（公式密集）、`photo/real data`（真实图像/数据）、`plot`（数据图表）、`text-heavy`（文字密集）、`colorful`（色彩丰富）、`3d-render`（3D 渲染）、`screenshot`（界面截图）。

## 高置信度示例（ICLR 2026）
可用 `python3 scripts/show.py <id>` 查看详情：

* `pipeline`：`iclr26-0847`、`iclr26-4036`、`iclr26-4565`
* `prior-vs-ours`：`iclr26-0748`、`iclr26-0660`、`iclr26-0996`
* `before-after`：`iclr26-1810`、`iclr26-2284`、`iclr26-2783`
* `teaser-result`：`iclr26-0555`、`iclr26-4768`、`iclr26-0115`
* `problem-setup`：`iclr26-5152`、`iclr26-0765`、`iclr26-1141`
* `concept`：`iclr26-2934`、`iclr26-3992`、`iclr26-4968`
* `overview-framework`：`iclr26-4396`、`iclr26-1545`、`iclr26-3627`
* `analysis-finding`：`iclr26-2014`、`iclr26-3007`、`iclr26-3461`
