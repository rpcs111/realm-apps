#!/usr/bin/env python3
"""Fail if SafetyCulture template field boxes overlap."""
from __future__ import annotations

import json
import sys
from pathlib import Path

MANIFEST = Path(__file__).resolve().parents[1] / "plan-assets/sc-templates/manifest.json"


def overlap_area(a: dict, b: dict) -> float:
    ix = max(0.0, min(a["x"] + a["w"], b["x"] + b["w"]) - max(a["x"], b["x"]))
    iy = max(0.0, min(a["y"] + a["h"], b["y"] + b["h"]) - max(a["y"], b["y"]))
    return ix * iy


def main() -> int:
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    templates = data["templates"] if isinstance(data, dict) else data
    pairs = 0
    fields = 0
    for template in templates:
        for page in template.get("pageAssets") or []:
            items = page.get("fields") or []
            fields += len(items)
            for i, left in enumerate(items):
                for right in items[i + 1 :]:
                    area = overlap_area(left, right)
                    if area > 0.02:
                        pairs += 1
                        print(
                            f"OVERLAP {template['id']} {page.get('label')} "
                            f"{left.get('id')} {left.get('label')} | "
                            f"{right.get('id')} {right.get('label')} area={area:.3f}"
                        )
    print(f"fields={fields} overlap_pairs={pairs}")
    return 1 if pairs else 0


if __name__ == "__main__":
    sys.exit(main())
