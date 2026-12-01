#!/usr/bin/env python3
"""下载候选论文的 Figure 1 原图或缩略图（仅限开源协议允许托管的论文）。

用法：
  python3 scripts/fetch_fig.py iclr26-0412 neurips26-2401 [--out DIR] [--thumb] [--mirror]

国内网络优化：
  - 可传入 --mirror 或设置环境变量 HF_ENDPOINT=https://hf-mirror.com 直接走国内镜像。
  - 未指定镜像时，若直连 huggingface.co 失败/超时，会自动回退到 hf-mirror.com 重试。
"""
import argparse
import os
import tempfile
import urllib.error
import urllib.request
from pathlib import Path
from _data import HF_MIRROR_DEFAULT, HF_ORIGIN, load_meta, rewrite_hf_url


def hf_token():
    """可选：仅在访问私有数据集时需要。"""
    t = os.environ.get("HF_TOKEN")
    for p in (Path(os.environ.get("HF_HOME", Path.home() / ".cache/huggingface")) / "token",):
        if not t and p.exists():
            t = p.read_text(encoding="utf-8").strip()
    return t


def _download(url, timeout=60):
    headers = {"User-Agent": "fig1-atlas-cn-skill"}
    token = hf_token()
    if token and url.startswith(HF_ORIGIN + "/"):
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def fetch_bytes(url, mirror=False, timeout=60):
    """下载图片字节流；直连 HF 失败时自动回退到国内镜像。"""
    primary = rewrite_hf_url(url, mirror=mirror)
    try:
        return _download(primary, timeout=timeout), primary
    except (urllib.error.URLError, TimeoutError, OSError) as first_err:
        if primary.startswith(HF_ORIGIN):
            fallback = rewrite_hf_url(url, mirror=True, endpoint=HF_MIRROR_DEFAULT)
            try:
                return _download(fallback, timeout=timeout), fallback
            except Exception as second_err:
                raise RuntimeError(f"直连与镜像均失败: {first_err} / {second_err}") from second_err
        raise


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("ids", nargs="+", help="论文 ID，如 iclr26-0412")
    ap.add_argument("--out", default=os.path.join(tempfile.gettempdir(), "fig1_atlas_figs"),
                    help="下载目录（默认系统临时目录下的 fig1_atlas_figs，不污染仓库）")
    ap.add_argument("--thumb", action="store_true", help="下载 480px WebP 缩略图而非 1600px PNG 原图")
    ap.add_argument("--mirror", action="store_true", help="强制使用国内镜像（hf-mirror.com）下载")
    ap.add_argument("--timeout", type=int, default=60, help="单次下载超时时间（秒，默认 60）")
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    for pid in a.ids:
        try:
            m = load_meta(pid)
        except Exception as e:
            print(f"{pid}: 未找到 ({e})")
            continue
        url = m.get("thumb_url" if a.thumb else "image_url")
        if not url:
            link = m["links"].get("arxiv") or m["links"].get("pdf")
            print(f"{pid}: 无托管图片（协议: {m.get('img')}）；请查看 {link}（Figure 1 在第 {(m.get('figure_page') or 0) + 1} 页）")
            continue
        dest = out / (pid + (".webp" if a.thumb else ".png"))
        if not dest.exists():
            try:
                data, used_url = fetch_bytes(url, mirror=a.mirror, timeout=a.timeout)
                dest.write_bytes(data)
                if used_url != url and not a.mirror:
                    print(f"{pid}: {dest}（已自动切换至国内镜像下载）")
                    continue
            except Exception as e:
                print(f"{pid}: 下载失败 ({e})")
                continue
        print(f"{pid}: {dest}")


if __name__ == "__main__":
    main()
