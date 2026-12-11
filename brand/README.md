# My Guy — brand images

- `mascot.jpg` — the official mascot.
- `crew/` — one mascot per agent: intake (the caller), auditor (visibility monitor), strategist, copywriter, critic; coming next: reviews, video, press. `team_sheet.jpg` shows them all.
- `explorations/` — every version made on the way: dot logos (logo_*, myguy_*), halftone guy (guy_*), detailed plush (guyplush_*), simple plush (guysimple_*).

All made with Google Flow (Nano Banana). The plush style used the OpenAI Dots mascots as a style reference; those reference photos are not included.
- `anim/` — 8-second animated loops of the mascot and each agent (made with Google Flow video from the crew images). Square 480px web versions here, original 1280x720 in `anim/hd/`.
- `anim/transparent/` — the same loops with the background removed (macOS Vision subject masks, frame by frame): `<name>.webm` (VP9 with alpha, Chrome/Firefox) and `<name>-hevc.mp4` (HEVC with alpha, Safari). Use both as `<source>` in one `<video>`, HEVC first.
