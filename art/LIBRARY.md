# Everloom artwork

Keep Everloom and Everloom Art Library side by side under Documents/Claude Cowork/Everloom Project. Only the former is a Git working tree. Back up the library independently, especially new artwork that never entered Git.

## Production

[Inventory](inventory.tsv) lists the 42 required images with hashes. The root index.html embeds the artwork. Its matching sw.js verifies the package. The normal build, including the optional field and almanac bundles, uses repository files alone. Run `python3 engine/build.py .` from the root with FFmpeg. Keep the same tool versions for byte comparisons.

- engine/artwork.mjs maps 22 direct inputs including full paintings, masks, borders, horses, flowers, lights and cloth. Several original sheets are live dependencies.
- art/grove/approved.sha256 validates five protected images. Botany and visitors are already mapped. The other three are hollow, turn and pool.
- engine/build.py also includes the water, deer, fox and bird atlases, six study/art images, gallery/fold.png, the meadow and forage images and three seasonal WebPs. Keep study/art even though it has a study name.
- engine/renderer.mjs uses the same files for unbundled playback. study/package.py also uses the study and gallery images.

## Original art and studies

[Archive register](library.tsv) records each old path, destination relative to the library, byte length and SHA-256. World, Untamed Coast, Forgotten Kingdom and Shared separate destinations and asset types. Duplicate source copies retain independent paths. Archival location implies no change to owner approval.

With the cleanup branch checked out, run `python3 art/export_library.py` from the repository root. On Windows use `py -3 art/export_library.py`. The exporter needs the original Git objects from 368b8e8. It checks existing files, stops on a mismatch, creates missing files exclusively and verifies every new copy. It never deletes files or changes Git. A full clone already has the originals. If using a shallow checkout, obtain the original history first. A second run verifies the archive.

Only optional source processing uses the library. Run art/animals/pack-*.mjs, art/{bird,doe,fox,water}/pack.mjs, art/grove/prepare.py or art/medieval/prepare.sh individually from the repository root when deliberately regenerating a derivative. These tools write production files. Review their diffs before rebuilding. Historical documentation can refer to the old locations in the register.

## Storage

Removing tracked artwork shrinks the current checkout. Previous commits still reference it. For a smaller additional checkout after library backup, use a fresh Git clone with --filter=blob:none and select the cleaned branch. Old file contents download on demand. Keep the original checkout and remote intact. Ordinary Git maintenance may compress loose objects but cannot discard reachable history. No history rewrite is part of this migration.

## 10A · Offline preparation

[Inventory, atlas registry and exclusions](evolution/README.md) cover the four new collections. These derivatives are outside the production inventory.
