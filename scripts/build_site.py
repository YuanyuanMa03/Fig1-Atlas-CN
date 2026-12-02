#!/usr/bin/env python3
"""将静态站点组装到 _site/：复制 site/ 下的静态文件，并从 data/ 生成 index.json、
p/<id>.json 与 llms.txt。仅依赖 Python 标准库（可用于 CI）。

可通过环境变量自定义仓库与站点链接：
  FIG1_ATLAS_REPO=https://github.com/<your-name>/Fig1-Atlas-CN
  FIG1_ATLAS_SITE=https://<your-name>.github.io/Fig1-Atlas-CN
"""
import argparse
import json
import os
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("out", nargs="?", default=str(ROOT / "_site"), help="输出目录（默认 _site）")
ap.add_argument("--local-images", help="预览构建：从指定目录复制 <id>.webp 缩略图并使用相对路径")
ap.add_argument("--bundle", action="store_true", help="预览构建：合并为单个 papers.json 而非 p/<id>.json")
A = ap.parse_args()
OUT = Path(A.out)
_gh_repo = os.environ.get("GITHUB_REPOSITORY", "").strip()
_default_repo = f"https://github.com/{_gh_repo}" if _gh_repo else "https://github.com/YuanyuanMa03/Fig1-Atlas-CN"
if _gh_repo and "/" in _gh_repo:
    _owner, _name = _gh_repo.split("/", 1)
    _default_site = f"https://{_owner.lower()}.github.io/{_name}"
else:
    _default_site = "https://yuanyuanma03.github.io/Fig1-Atlas-CN"
REPO_URL = os.environ.get("FIG1_ATLAS_REPO", _default_repo).rstrip("/")
SITE_URL = os.environ.get("FIG1_ATLAS_SITE", _default_site).rstrip("/")

if OUT.exists():
    shutil.rmtree(OUT)
shutil.copytree(ROOT / "site", OUT)
_cfg_tag = f'<script>window.FIG1_ATLAS_REPO={json.dumps(REPO_URL)};</script>\n<script src="app.js"></script>'
for _html in OUT.glob("*.html"):
    _txt = _html.read_text(encoding="utf-8")
    if '<script src="app.js"></script>' in _txt:
        _html.write_text(_txt.replace('<script src="app.js"></script>', _cfg_tag, 1), encoding="utf-8")
(OUT / "p").mkdir()
recs, bundle = [], {}
asp = ROOT / "data" / "aspect.json"
ASPECT = json.loads(asp.read_text(encoding="utf-8")) if asp.exists() else {}
with open(ROOT / "data" / "index.jsonl", encoding="utf-8") as f:
    for line in f:
        if not line.strip():
            continue
        r = json.loads(line)
        m = json.loads((ROOT / "data" / "papers" / r["id"] / "meta.json").read_text(encoding="utf-8"))
        if A.local_images and m["image_url"]:
            (OUT / "img").mkdir(exist_ok=True)
            src = Path(A.local_images) / f"{r['id']}.webp"
            if src.exists():
                shutil.copy(src, OUT / "img" / src.name)
                m["thumb_url"] = f"img/{src.name}"
                m["image_url"] = m["thumb_url"]
        bundle[r["id"]] = m
        if not A.bundle:
            (OUT / "p" / f"{r['id']}.json").write_text(json.dumps(m, ensure_ascii=False), encoding="utf-8")
        recs.append({
            **r,
            "style": m["style"],
            "thumb_url": m["thumb_url"],
            "image_url": m["image_url"],
            "conf": m.get("role_confidence"),
            **({"ar": ASPECT[r["id"]]} if r["id"] in ASPECT and m["thumb_url"] else {}),
        })

if A.bundle:
    (OUT / "papers.json").write_text(json.dumps(bundle, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    shutil.rmtree(OUT / "p")
(OUT / "index.json").write_text(json.dumps(recs, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
(OUT / "llms.txt").write_text(f"""# Fig1 Atlas 中文版

> 收录 ICLR / ICML / NeurIPS 2026 录用论文的 {len(recs)} 张 Figure 1，按「图在论证什么」（修辞角色）
> 而非主题分类。每条包含 role、一句话 claim、layout、tags、style 与书面描述，帮助写论文时快速找到可借鉴的首图版式。

仓库地址（含 SKILL.md 与中英双语检索脚本）：{REPO_URL}
在线图谱：{SITE_URL}/
全量索引（JSON 数组）：{SITE_URL}/index.json
单篇论文元数据：{SITE_URL}/p/<id>.json
角色定义：{REPO_URL}/blob/main/references/roles.md

## 工作流
1. 阅读用户草稿，用两句话写出 Figure 1 的核心主张，并选出 1-2 个候选角色：
   pipeline, prior-vs-ours, before-after, teaser-result, problem-setup, concept, overview-framework, analysis-finding。
2. 若可运行命令，克隆仓库并按 SKILL.md 执行 scripts/search.py（支持中文关键词与中文角色名）；
   若无法运行命令，可拉取 index.json 按角色、标签与关键词过滤。
3. 拉取约 20 条候选的 p/<id>.json，阅读 description / caption / layout 后精选约 8 条。
4. 查看 image_url（仅开源协议论文提供托管图片；国内可将 huggingface.co 替换为 hf-mirror.com）。
5. 返回 3-5 个模板（论文链接、契合理由、逐面板内容映射），给出 1 个首推方案，待用户选择后绘制可编辑图稿。
""", encoding="utf-8")
(OUT / ".nojekyll").write_text("", encoding="utf-8")
print(f"built {OUT} with {len(recs)} records")
