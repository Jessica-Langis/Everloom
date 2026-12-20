# History atlas

Owner-supplied external PNGs. From the repository root run
`python art/history/prepare.py ../attachments` with Pillow and NumPy. Repeated
ZIPs with the same digest are counted once. sources.json lists SHA-256 by
archive and PNG. registered means a byte match to people or field before 9F.
The two Merchant ZIPs exceeded transfer limits. Merchant 1 in Mason matches
the existing ledger. No new human sheet registration.

The manifest joins cells.json by key to sources.json by sheet and to the
placement tables in engine/historical-art.mjs by key or material family.
Source coordinates are exclusive xyxy. Atlas rectangles are xywh. Destination
rectangles are native xywh before shear with a lower centre pivot.
The table gives the compatible IDs, parts and views. No other compatibility
is implied. An unused cell requires alignment. Faces have feathered edges and
must remain inside a painted plane, below motion and people. Silhouettes need
surveyed ground or wall contact. Three pixels of transparent padding separate
samples. Only the atlas and cells.mjs ship.

| Round | Survey and disposition |
| --- | --- |
| Residential | Cottage and Residential supply material faces. Six Stages and whole houses need alignment, including reversed pitch, chimney and porch. |
| Keep | Castle door interiors and ivy usable. Tower replacements and banners conflict with skyline and moving cloth. |
| Infrastructure | Mill road textures usable. Static wheels are cropped below the axle. Bridges include water. Need isolated parts. |
| Lists | Tournament dirt and turf usable. Replacement benches have different spacing and banners. |
| Reclamation | Agricultural fallow, shoots, shrubs and stone usable. Barn and wells have no registered sites. |
| Unrest | Cart and stationary observer usable. Walking groups lack cycles. Exclude burning buildings. |
| Reconstruction | Rebuilding and Reconstruction stacks and cart usable at distance. Mason trowel row reused from people sources. Single worker poses need animation. |
| Remnants | Both pixel relic sheets require painterly refinement. Use fallen stone from Unrest and Agriculture only where history warrants it. |

Run `node art/history/manifest.mjs` after extraction or placement changes.
The resulting manifest.tsv is the offline join. Integrated means a renderer
binding exists. Physical limits can prevent an individual stage in normal
play. Pivots refer to the lower centre of the rectangle before shear.
The renderer uses logical 800 × 450 coordinates for Homestead and native
source coordinates elsewhere. Wheel samples use the existing rotating
unit-circle transforms. The 9F review kept larger source crops on close faces.

## 10G.4 vetting note
`Six Stages of a Medieval Cottage.png` was reviewed again: a soft 3D render with a different roof pitch, chimney and porch than the painted Homestead. It is incompatible, not committed. Missing: a repainted established-state Homestead plate (without the baked ivy and roof holes) and matching window/door overlays.
