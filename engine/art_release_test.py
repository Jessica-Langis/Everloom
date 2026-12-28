"""Validate the registered release sources without altering paintings or archives."""
from pathlib import Path
import csv
import hashlib
import json
from PIL import Image

root = Path(__file__).resolve().parent


def test_registered_art():
    sources = json.loads((root / "artwork.mjs").read_text(encoding="utf8").split("=", 1)[1])
    with (root.parent / "ART_RELEASE.csv").open(encoding="utf-8-sig", newline="") as file:
        rows = [r for r in csv.DictReader(file) if r["Key"] != "listsArt input"]
    keys = {r["Key"] for r in rows}
    assert len(keys) == len(rows), "Duplicate registration"
    assert keys == sources.keys(), keys.symmetric_difference(sources)
    for row in rows:
        key = row["Key"]
        assert row["Source"] == sources[key], key
        path = root / sources[key]
        assert hashlib.sha256(path.read_bytes()).hexdigest() == row["Source SHA256"], key
        with Image.open(path) as image:
            assert row["Pixel size"] == f"{image.width}x{image.height}", key
    print("Verified registered artwork:", len(rows))


if __name__ == "__main__":
    test_registered_art()
