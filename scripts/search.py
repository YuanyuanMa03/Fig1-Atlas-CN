#!/usr/bin/env python3
"""检索 Fig1 Atlas 索引并输出紧凑候选列表（每行一条：id | venue tier | role | title | claim）。

支持中英文双语检索：
  - --role 支持英文 slug 或中文别名（如 对比、流程图、概念图、核心结果、前后对比、问题定义、框架总览、分析发现）
  - --tags / --q 输入中文学术词（如 蒸馏、扩散、单步、推理、多模态）会自动扩展为对应英文关键词

示例：
  python3 scripts/search.py --role prior-vs-ours --tags one-step,discrete --limit 30
  python3 scripts/search.py --role 对比 --q "单步 蒸馏 扩散" --hosted --limit 20
  python3 scripts/search.py --role prior-vs-ours --role-only --hosted --limit 40
  python3 scripts/search.py --roles
  python3 scripts/search.py --list-tags step
"""
import argparse
import json
import re
import sys
from collections import Counter
from _data import load_index
from _zh import ROLE_LABELS_ZH, expand_zh_terms, resolve_role

ROLES = ["pipeline", "prior-vs-ours", "before-after", "teaser-result", "problem-setup",
         "concept", "overview-framework", "analysis-finding"]
STOP = set("a an the of for and or to in on with via by from is are we our".split())


def words(s):
    return set(re.findall(r"[a-z0-9]+", (s or "").lower()))


def parse_tags(raw_tags):
    """解析逗号分隔的 tags，同时把其中的中文学术词展开为英文 tag。"""
    out = []
    seen = set()
    for part in (raw_tags or "").split(","):
        t = part.strip().lower()
        if not t:
            continue
        expanded = expand_zh_terms(t)
        if expanded:
            for e in expanded:
                if e not in seen:
                    seen.add(e)
                    out.append(e)
        if re.search(r"[a-z0-9]", t) and t not in seen:
            seen.add(t)
            out.append(t)
    return out


def parse_query_words(raw_q):
    """提取英文检索词，并将中文学术词自动扩展为英文词集合。"""
    q = words(raw_q)
    for term in expand_zh_terms(raw_q):
        q |= words(term)
    return q - STOP


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--role", default="", help=f"逗号分隔的角色（支持中英文）：{', '.join(ROLES)}")
    ap.add_argument("--tags", default="", help="逗号分隔的标签（支持中英文），如 one-step,distillation 或 单步,蒸馏")
    ap.add_argument("--q", default="", help="自由文本关键词（支持中英文），匹配标题、主张、布局与标签")
    ap.add_argument("--venue", default="", help="会议子串过滤，如 ICLR 或 'NeurIPS 2026'")
    ap.add_argument("--tier", default="", help="录用等级（逗号分隔）：oral,spotlight,poster")
    ap.add_argument("--hosted", action="store_true", help="仅保留有托管图片（开源协议）的论文")
    ap.add_argument("--role-only", action="store_true",
                    help="跨主题浏览：仅按角色排序，忽略主题匹配（配合 --role 使用）")
    ap.add_argument("--limit", type=int, default=30, help="最多返回条数（默认 30）")
    ap.add_argument("--json", action="store_true", help="以 JSON 数组输出命中结果")
    ap.add_argument("--roles", action="store_true", help="打印各角色与会议统计并退出")
    ap.add_argument("--list-tags", nargs="?", const="", metavar="SUBSTR",
                    help="打印标签词表及频次（可按子串过滤）并退出")
    a = ap.parse_args()
    idx = load_index()
    if a.roles:
        c = Counter(r["role"] for r in idx)
        for k in ROLES:
            print(f"{k:20s} ({ROLE_LABELS_ZH.get(k, ''):8s}) {c.get(k, 0)}")
        print(f"{'total':20s} ({'总计':8s}) {len(idx)}")
        for v, n in sorted(Counter(r["venue"] for r in idx).items()):
            print(f"venue: {v} ({n})")
        return
    if a.list_tags is not None:
        sub = a.list_tags.lower()
        c = Counter(t for r in idx for t in r.get("tags", []) if sub in t)
        print(" ".join(f"{t}({n})" for t, n in c.most_common(300)))
        return
    roles = [resolve_role(r) for r in a.role.split(",") if r.strip()]
    bad = [r for r in roles if r not in ROLES]
    if bad:
        sys.exit(f"未知角色 {bad}；可选：{ROLES}（或中文别名如 对比、流程图、概念图）")
    venues = sorted({r["venue"] for r in idx})
    if a.venue and not any(a.venue.lower() in v.lower() for v in venues):
        sys.exit(f"索引中无会议 '{a.venue}' 的论文；可选：{', '.join(venues)}")
    tags = parse_tags(a.tags)
    tag_words = set().union(*[words(t) for t in tags]) if tags else set()
    q = parse_query_words(a.q)
    if (a.tags.strip() or a.q.strip()) and not tags and not q:
        print("提示：当前内置中文词典未收录该关键词，请改用英文关键词或运行 --list-tags 查看标签词表。", file=sys.stderr)
        if a.json:
            print("[]")
        else:
            print(f"# 命中 0 / {len(idx)} 篇论文 ({', '.join(venues)})，展示前 0 条")
        return
    tiers = {t.strip().lower() for t in a.tier.split(",") if t.strip()}
    topic_query = bool(tags or q) and not a.role_only
    hits = []
    for r in idx:
        if a.venue and a.venue.lower() not in r["venue"].lower():
            continue
        if tiers and r["tier"].lower() not in tiers:
            continue
        if a.hosted and r.get("img", "none") == "none":
            continue
        role_s = 0.0
        if roles:
            role_s = 4 if r["role"] in roles else 2.5 if r.get("role2") in roles else 0
            if role_s == 0 and a.role_only:
                continue
        rtags = [t.lower() for t in r.get("tags", [])]
        rtag_words = set().union(*[words(t) for t in rtags]) if rtags else set()
        text_words = words(r["title"]) | words(r["claim"]) | words(r.get("layout"))
        topic = 3 * len(set(tags) & set(rtags))
        topic += 1 * len(tag_words & rtag_words)
        topic += 0.5 * len(tag_words & text_words)
        topic += 1.5 * len(q & (text_words | rtag_words))
        if topic_query and topic == 0:
            continue
        s = role_s + topic + {"oral": 0.5, "spotlight": 0.3}.get(r["tier"], 0)
        if roles and role_s == 0 and not topic_query:
            continue
        hits.append((s, r))
    hits.sort(key=lambda t: -t[0])
    top = [r for _, r in hits[:a.limit]]
    if a.json:
        print(json.dumps(top, ensure_ascii=False, indent=2))
        return
    print(f"# 命中 {len(hits)} / {len(idx)} 篇论文 ({', '.join(venues)})，展示前 {len(top)} 条")
    for r in top:
        role = r["role"] + (f"/{r['role2']}" if r.get("role2") else "")
        img = "" if r.get("img", "none") != "none" else " [仅文本]"
        print(f"{r['id']} | {r['venue']} {r['tier']} | {role} | {r['title']} | {r['claim']}{img}")


if __name__ == "__main__":
    main()
