"""Export archived originals from the pre-cleanup commit without changing Git."""
import csv
import hashlib
from pathlib import Path
import subprocess

BASE = '368b8e8716c1d364c5d02f261167260b5f575583'
repo = Path(__file__).resolve().parents[1]
library = repo.parent / 'Everloom Art Library'


def check(data, row):
    if len(data) != int(row['bytes']) or hashlib.sha256(data).hexdigest() != row['sha256']:
        raise SystemExit('Unexpected content, stopped without replacing anything: ' + row['library'])


def export():
    with (repo/'art/library.tsv').open(encoding='utf-8', newline='') as stream:
        rows = list(csv.DictReader(stream, delimiter='\t'))
    pending = []
    for row in rows:
        dest = library / row['library']
        if library.resolve() not in dest.resolve().parents or repo in dest.resolve().parents:
            raise SystemExit(f'Unsafe library path: {dest}')
        source = repo / row['original']
        if source.exists():
            check(source.read_bytes(), row)
        if dest.exists():
            check(dest.read_bytes(), row)
        else:
            pending.append((row, dest))
    for row, dest in pending:
        data = subprocess.check_output(['git','show',BASE+':'+row['original']], cwd=repo)
        check(data, row)
        dest.parent.mkdir(parents=True, exist_ok=True)
        with dest.open('xb') as stream:
            stream.write(data)
        check(dest.read_bytes(), row)
    print(f"Verified {len(rows)} files in {library}, {len(pending)} newly copied.")


if __name__ == '__main__':
    export()
