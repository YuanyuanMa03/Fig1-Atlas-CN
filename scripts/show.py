#!/usr/bin/env python3
"""打印候选论文的完整元数据：角色、主张、布局、图像描述、论文图注、链接与图片地址。

用法：
  python3 scripts/show.py iclr26-0412 neurips26-2401
  python3 scripts/show.py --json iclr26-0412
  python3 scripts/show.py --abstract iclr26-0412
"""
import argparse
import json
import textwrap
from _data import load_meta, rewrite_hf_url
from _zh import ROLE_LABELS_ZH


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("ids", nargs="+", help="论文 ID")
    ap.add_argument("--json", action="store_true", help="输出原始 JSON")
    ap.add_argument("--abstract", action="store_true", help="同时打印论文摘要")
    a = ap.parse_args()
    for pid in a.ids:
        try:
            m = load_meta(pid)
        except Exception as e:
            print(f"== {pid}: 未找到 ({e})\n")
            continue
        if a.json:
            print(json.dumps(m, ensure_ascii=False, indent=1))
            continue
        w = lambda s: textwrap.fill(s or "", 110, initial_indent="  ", subsequent_indent="  ")
        L = m["links"]
        r1 = f"{m['role']}（{ROLE_LABELS_ZH.get(m['role'], m['role'])}）"
        r2 = f" (+{m['role2']} / {ROLE_LABELS_ZH.get(m['role2'], m['role2'])})" if m.get("role2") else ""
        print(f"== {m['id']} | {m['venue']} {m['tier']} | {m['title']}")
        print(f"role: {r1}{r2} | style: {', '.join(m['style'])} | tags: {', '.join(m['tags'])}")
        print(f"claim: {m['claim']}")
        print(f"layout: {m['layout']}")
        print("description:")
        print(w(m["description"]))
        print("caption:")
        print(w(m.get("caption")))
        if a.abstract:
            print("abstract:")
            print(w(m.get("abstract")))
        print(f"links: arxiv={L.get('arxiv')} openreview={L.get('openreview')} pdf={L.get('pdf')}")
        if m.get("image_url"):
            mirror_url = rewrite_hf_url(m["image_url"], mirror=True)
            print(f"image: {m['image_url']}")
            if mirror_url != m["image_url"]:
                print(f"image (国内镜像): {mirror_url}")
        else:
            print(f"image: 未托管（协议 {m.get('img')}）；请打开 arXiv/PDF 链接，Figure 1 位于第 {(m.get('figure_page') or 0) + 1} 页")
        print()


if __name__ == "__main__":
    main()
