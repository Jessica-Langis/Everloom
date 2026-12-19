# 7E field wildlife

The owner supplied Painterly European Rabbit Animation Atlas-1.zip. Its seven unmodified PNGs are in source.zip, with hashes recorded for archive and output in art/inventory.tsv. Only field.webp ships in the page. Run python art/field/prepare.py with Pillow, NumPy and SciPy to reproduce it. These are offline extraction tools.

| Cells | Sheet | Selection |
| --- | --- | --- |
| 0–15 | Painterly European Rabbit Animation Atlas-1 | Adult rabbit bounds, raised and lowered head, grooming |
| 16–29 | Everloom Wild Rabbit Sprite Atlas-2 | Rounder rabbit used at kit scale, including frontal stance |
| 30–47 | European Red Fox Pose Atlas-2 | Walk, scent, alert, quarter and front, seated and curled |
| 48–61 | hare3 | Rest, grazing, alert and turn |
| 62–77 | hare2 | Two adult bounding sequences |
| 78–95 | European hare leveret sprite atlas-1 | Juvenile bounds and idle poses |
| Archived | hare | Paired courtship and boxing, awaiting seasonal behavior |

Frames use connected silhouettes and row-specific body lengths and horizontal anchors. Each tile is 144 × 112 with the weight axis at 72 and ground line at 108. The painter supplies flight height. Soft edge cleanup removes disconnected flecks and replaces fringe colors with interior pigment. Repeated, reversed and unused poses are omitted from playback. The wild rabbit sheet has no explicit age label. Its rounder proportions and lighter coat distinguish kits from adult rabbits and from the separate long-eared leveret.

The original Homestead digging paw remains in use. The landscape, grass, rail masks and original source art are unchanged.
