"""Fig1 Atlas 中文版脚本单元测试（仅依赖 Python 标准库）。"""
import json
import os
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import _data  # noqa: E402
import _zh  # noqa: E402
import search  # noqa: E402


class TestZhAndMirror(unittest.TestCase):
    def test_rewrite_hf_url(self):
        url = "https://huggingface.co/datasets/fredzzp/fig1-atlas/resolve/main/thumbs/iclr26-0001.webp"
        old_ep = os.environ.pop("HF_ENDPOINT", None)
        try:
            self.assertEqual(_data.rewrite_hf_url(url, mirror=False), url)
            self.assertEqual(
                _data.rewrite_hf_url(url, mirror=True),
                "https://hf-mirror.com/datasets/fredzzp/fig1-atlas/resolve/main/thumbs/iclr26-0001.webp",
            )
            self.assertEqual(
                _data.rewrite_hf_url(url, endpoint="https://custom.mirror.example/"),
                "https://custom.mirror.example/datasets/fredzzp/fig1-atlas/resolve/main/thumbs/iclr26-0001.webp",
            )
            self.assertEqual(_data.rewrite_hf_url("https://arxiv.org/abs/1234", mirror=True), "https://arxiv.org/abs/1234")
        finally:
            if old_ep is not None:
                os.environ["HF_ENDPOINT"] = old_ep

    def test_resolve_role(self):
        self.assertEqual(_zh.resolve_role("对比"), "prior-vs-ours")
        self.assertEqual(_zh.resolve_role("流程图"), "pipeline")
        self.assertEqual(_zh.resolve_role("概念图"), "concept")
        self.assertEqual(_zh.resolve_role("prior-vs-ours"), "prior-vs-ours")
        self.assertEqual(_zh.resolve_role("unknown-role"), "unknown-role")

    def test_expand_zh_terms(self):
        terms = _zh.expand_zh_terms("单步 蒸馏 扩散")
        self.assertIn("one-step", terms)
        self.assertIn("distillation", terms)
        self.assertIn("diffusion", terms)

    def test_parse_tags_and_query(self):
        tags = search.parse_tags("单步,distillation")
        self.assertIn("one-step", tags)
        self.assertIn("distillation", tags)
        qw = search.parse_query_words("扩散 自纠正")
        self.assertIn("diffusion", qw)
        self.assertIn("correction", qw)

    def test_search_cli_chinese_and_json(self):
        res = subprocess.run(
            [sys.executable, str(ROOT / "scripts" / "search.py"), "--role", "对比", "--tags", "单步,蒸馏", "--limit", "5", "--json"],
            capture_output=True, text=True, check=True,
        )
        items = json.loads(res.stdout)
        self.assertEqual(len(items), 5)
        self.assertTrue(all("id" in x and "title" in x for x in items))

    def test_show_cli_mirror_hint(self):
        res = subprocess.run(
            [sys.executable, str(ROOT / "scripts" / "show.py"), "iclr26-0001"],
            capture_output=True, text=True, check=True,
        )
        self.assertIn("iclr26-0001", res.stdout)
        self.assertIn("hf-mirror.com", res.stdout)


if __name__ == "__main__":
    unittest.main()
