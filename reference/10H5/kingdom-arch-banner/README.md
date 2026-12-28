# Bridge pier repair

The reference comes from the active Kingdom painting at main f08dde6.
Built-in image generation was used only for the missing masonry. Prompt:

Edit this small Everloom bridge crop. Remove only the central red and gold lion banner, including its gold edging and dark hanging shadow. Reveal the continuous stone bridge pier behind it. Carry the curved arch stones of BOTH adjoining arches into the center meeting at the cutwater, and continue the short horizontal courses of warm ochre stone directly below the parapet. Match the original weathered golden impasto brushwork, warm sunlight from the upper left and irregular dark mortar. Keep the parapet, fence, both arches, water and all surrounding pixels in exactly their existing positions. No other change, no new objects or markings. Preserve the original 159:186 crop and camera exactly.

The generated crop was scaled to 159 × 186 using Lanczos. Only the 39 × 66 rectangle at (60,60) was kept, with the corresponding mask as alpha. The resulting arch-repair.png is the source for the palette-matched release asset. Repack from the repo root:

```
ffmpeg -i reference/10H5/kingdom-arch-banner/arch-repair.png -vf "format=yuva444p,eq=saturation=0.64:contrast=0.89:brightness=0.035,format=bgra" -c:v libwebp -lossless 1 -frames:v 1 art/structure/arch-repair.webp
```
