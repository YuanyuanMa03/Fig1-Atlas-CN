"""中文角色别名与常见机器学习学术术语中英映射，供本地检索脚本使用。仅依赖标准库。"""

ROLE_LABELS_ZH = {
    "pipeline": "方法流程",
    "prior-vs-ours": "已有方法 vs. 本文",
    "before-after": "前后效果对比",
    "teaser-result": "核心结果展示",
    "problem-setup": "问题定义与痛点",
    "concept": "核心概念直觉",
    "overview-framework": "系统/基准总览",
    "analysis-finding": "实证分析发现",
}

ROLE_ALIASES = {
    "pipeline": "pipeline",
    "流程": "pipeline",
    "流程图": "pipeline",
    "方法流程": "pipeline",
    "方法": "pipeline",
    "prior-vs-ours": "prior-vs-ours",
    "对比": "prior-vs-ours",
    "方法对比": "prior-vs-ours",
    "已有方法vs本文": "prior-vs-ours",
    "前后": "before-after",
    "before-after": "before-after",
    "前后对比": "before-after",
    "效果对比": "before-after",
    "前后效果对比": "before-after",
    "teaser-result": "teaser-result",
    "结果": "teaser-result",
    "核心结果": "teaser-result",
    "核心结果展示": "teaser-result",
    "teaser": "teaser-result",
    "problem-setup": "problem-setup",
    "问题": "problem-setup",
    "问题定义": "problem-setup",
    "痛点": "problem-setup",
    "失败案例": "problem-setup",
    "concept": "concept",
    "概念": "concept",
    "概念图": "concept",
    "核心概念": "concept",
    "直觉": "concept",
    "overview-framework": "overview-framework",
    "总览": "overview-framework",
    "框架": "overview-framework",
    "框架总览": "overview-framework",
    "系统总览": "overview-framework",
    "基准": "overview-framework",
    "analysis-finding": "analysis-finding",
    "分析": "analysis-finding",
    "发现": "analysis-finding",
    "实证分析": "analysis-finding",
    "分析发现": "analysis-finding",
}

# 按长词优先匹配，覆盖常见顶会论文主题与论证级词汇
ZH_EN_TERMS = [
    ("扩散语言模型", ["masked-diffusion", "diffusion", "language-model"]),
    ("掩码扩散", ["masked-diffusion", "masking"]),
    ("离散扩散", ["discrete-diffusion", "discrete", "diffusion"]),
    ("扩散模型", ["diffusion"]),
    ("扩散", ["diffusion"]),
    ("流匹配", ["flow-matching", "flow"]),
    ("一致性模型", ["consistency", "consistency-model"]),
    ("知识蒸馏", ["distillation", "knowledge-distillation"]),
    ("蒸馏", ["distillation"]),
    ("单步生成", ["one-step", "one-step-generation"]),
    ("单步", ["one-step"]),
    ("少步", ["few-step"]),
    ("自纠正", ["self-correction", "correction"]),
    ("重掩码", ["remasking", "re-masking"]),
    ("误差累积", ["error-accumulation", "error"]),
    ("强化学习", ["reinforcement-learning", "rl"]),
    ("多模态", ["multimodal", "vision-language"]),
    ("视觉语言", ["vision-language", "vlm", "multimodal"]),
    ("大语言模型", ["llm", "language-model"]),
    ("大模型", ["llm", "foundation-model"]),
    ("长上下文", ["long-context", "context"]),
    ("注意力", ["attention"]),
    ("稀疏注意力", ["sparse-attention", "sparse"]),
    ("思维链", ["chain-of-thought", "reasoning"]),
    ("推理", ["reasoning", "inference"]),
    ("对齐", ["alignment", "rlhf"]),
    ("微调", ["fine-tuning", "finetuning"]),
    ("预训练", ["pretraining"]),
    ("量化", ["quantization"]),
    ("剪枝", ["pruning"]),
    ("压缩", ["compression"]),
    ("加速", ["acceleration", "speedup", "efficiency"]),
    ("高效", ["efficiency", "efficient"]),
    ("效率", ["efficiency", "efficient"]),
    ("缩放定律", ["scaling", "scaling-law"]),
    ("缩放", ["scaling"]),
    ("智能体", ["agent", "agents"]),
    ("检索增强", ["rag", "retrieval"]),
    ("检索", ["retrieval"]),
    ("基准", ["benchmark"]),
    ("数据集", ["dataset"]),
    ("幻觉", ["hallucination"]),
    ("安全", ["safety", "jailbreak"]),
    ("鲁棒性", ["robustness", "adversarial"]),
    ("对抗", ["adversarial"]),
    ("隐私", ["privacy"]),
    ("公平性", ["fairness"]),
    ("可解释性", ["interpretability", "explainability"]),
    ("因果", ["causal", "causality"]),
    ("图神经网络", ["graph", "gnn"]),
    ("具身", ["embodied", "robotics"]),
    ("机器人", ["robotics", "manipulation"]),
    ("视频生成", ["video-generation", "video"]),
    ("图像生成", ["image-generation", "generation"]),
    ("三维", ["3d"]),
    ("音频", ["audio", "speech"]),
    ("语音", ["speech", "audio"]),
    ("代码", ["code"]),
    ("数学", ["math", "mathematical"]),
    ("医疗", ["medical", "clinical"]),
    ("蛋白质", ["protein", "molecular"]),
    ("分子", ["molecular", "molecule"]),
    ("统一", ["unification", "unified"]),
    ("失败模式", ["failure-mode", "failure"]),
    ("对比", ["contrastive", "comparison"]),
    ("采样", ["sampling", "sampler"]),
    ("解码", ["decoding"]),
    ("缓存", ["kv-cache", "cache"]),
]


def resolve_role(raw):
    """将英文或中文角色别名解析为标准 role slug；未知则返回原值。"""
    key = (raw or "").strip().lower().replace(" ", "")
    return ROLE_ALIASES.get(key, (raw or "").strip())


def expand_zh_terms(text):
    """从包含中文的查询字符串中提取对应的英文学术关键词列表。"""
    if not text:
        return []
    out = []
    seen = set()
    for zh, en_list in ZH_EN_TERMS:
        if zh in text:
            for term in en_list:
                if term not in seen:
                    seen.add(term)
                    out.append(term)
    return out
