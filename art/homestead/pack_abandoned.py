"""Pack registered 6C crops. Pass the Homestead and Coast source PNGs in order."""
from pathlib import Path
import subprocess
import sys
import tempfile
from PIL import Image, ImageDraw, ImageFilter

# Native cottage crop coordinates. Stay inside the silhouette, skip the chimney,
# wall in front, gate and foreground meadow. Preserve the original outer edges.
plates = [
    ("homestead", (994, 576), [(183,317),(304,173),(715,104),(717,158),
      (805,156),(902,319),(907,415),(828,422),(692,445),(684,501),
      (532,512),(184,492),(174,419)]),
    ("coast", (682, 364), [(86,184),(169,101),(396,57),(397,91),(451,90),
      (528,178),(483,193),(446,201),(403,213),(353,220),(295,226),
      (247,236),(143,243),(98,242)])
]

if __name__ == "__main__":
    for (name, size, points), src in zip(plates,sys.argv[1:],strict=True):
        with tempfile.TemporaryDirectory() as tmp:
            mask = Image.new("L",size,0)
            ImageDraw.Draw(mask).polygon(points,fill=255)
            matte = Path(tmp)/"mask.png"
            mask.filter(ImageFilter.GaussianBlur(2)).save(matte)
            target = Path(__file__).with_name(f"abandoned-{name}.webp")
            graph = (f"[0:v]scale={size[0]}:{size[1]}:flags=lanczos,format=rgb24[paint];"
                     "[paint][1:v]alphamerge,format=rgba")
            subprocess.run(["ffmpeg","-v","error","-y","-i",src,"-i",str(matte),
                            "-filter_complex",graph,"-frames:v","1","-c:v","libwebp",
                            "-quality","96",str(target)],check=True)
