"""定位 Fig1 Atlas 数据：优先读取本地仓库，未克隆时自动回退到网站接口。仅依赖 Python 标准库。"""
import json
import os
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = os.environ.get("FIG1_ATLAS_SITE", "https://yuanyuanma03.github.io/Fig1-Atlas-CN").rstrip("/")
HF_ORIGIN = "https://huggingface.co"
HF_MIRROR_DEFAULT = "https://hf-mirror.com"


def rewrite_hf_url(url, mirror=False, endpoint=None):
    """将 Hugging Face 链接改写为指定镜像或国内镜像（hf-mirror.com）。"""
    if not url:
        return url
    target = (endpoint or os.environ.get("HF_ENDPOINT", "")).strip().rstrip("/")
    if not target and mirror:
        target = HF_MIRROR_DEFAULT
    if target and url.startswith(HF_ORIGIN + "/"):
        return target + url[len(HF_ORIGIN):]
    return url


def _get(url, timeout=60):
    req = urllib.request.Request(url, headers={"User-Agent": "fig1-atlas-cn-skill"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def load_index():
    p = ROOT / "data" / "index.jsonl"
    if p.exists():
        with open(p, encoding="utf-8") as f:
            return [json.loads(line) for line in f if line.strip()]
    return json.loads(_get(f"{SITE}/index.json").decode("utf-8"))


def load_meta(pid):
    p = ROOT / "data" / "papers" / pid / "meta.json"
    if p.exists():
        return json.loads(p.read_text(encoding="utf-8"))
    return json.loads(_get(f"{SITE}/p/{pid}.json").decode("utf-8"))
