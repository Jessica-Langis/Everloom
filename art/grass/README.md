# Tall grass and wheat

The owner supplied the reference PNG in the December 13 water ZIP.
It is an opaque landscape with multiple scales and overlapping stems.
The build uses it as visual guidance. No sheet background or terrain pixels
are included in the animation. The long leaning culms, alternate grains,
delayed tips and changes in sweep follow the reference rows.

In engine/grass.mjs each band is a line of roots with deterministic scatter
on a 600 × 337.5 grid. Shorter hillside bands and taller foreground groups
use the same coastalWeather gust. A second travelling wave and a local
oscillation change the bend continuously. Lower exposure in the yard and
Grove limits motion under cover. The fixed verge, textile border, original
tree motion, meadow and wildlife retain their own drawing passes.

Run node --test engine/grass.test.mjs to check roots, continuity, return
after absence and the difference between exposed and sheltered grass.
Check the packaged build with engine/wind_test.py and engine/tapestry_test.py.
Review the lower hills, cottage edge, foreground flowers and right pond
bank in motion. Older standalone studies do not include this renderer layer.
