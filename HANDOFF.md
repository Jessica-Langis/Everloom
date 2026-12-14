# The Night World

Built on ae52bf0 using the supplied mockups as lighting references. World time starts at 08:00. No save format or artwork changes. engine/night.mjs derives light, lunar phase, cloud cover and rare events from the existing world. engine/moonlight.mjs lights each completed view before camera blending, sharing water locations with the existing painter. The director scores current conditions. Late owl and fox visits are sparse. Pool visitors, meadow insects and rabbit departures respond to time of day.

Rebuild with python3 engine/build.py . and generate a separate save-free study with python3 engine/night_review.py index.html /tmp/night/index.html. The study uses seed 1 and real world moments. Keep it separate from production.

77 existing Node tests passed with updated wildlife windows. Inspected browser captures across all four views at night and Coast rare events. Adjusted halo clipping and aurora softness afterward. Rebuilt HTML and worker. Full daylight transition review, navigation, offline and recovery reruns, target PC and TV performance, endurance and owner acceptance remain open. No publication.
