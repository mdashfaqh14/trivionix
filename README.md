# TRIVIONIX

Websites people can't stop touching — the studio site of **Md Ashfaq × Claude**.

A long, interactive single page in one red (`#FF2A2A`), one blue (`#2B3BFF`) and white, where every section hands off to the next through its own content.

## Sections
1. Hero — two overlapping texts with a water-wave reveal, teammate cursors
2. Manifesto
3. The Stack — plus **Ink Duel vs Claude**, a 45-second paint battle
4. Print shop · 5 Wheel · 6 Billboard street · 7 Liquid pour · 8 Constellation
9. Camera lens — a 3D lens that turns, comes apart and becomes a blueprint
10. Desktop · 11 Letterpress · 12 Studio desk · 13 Performance
14. Footer — a breathing white dome over a particle energy sea

## Run locally
The scripts are ES modules, so serve the folder over HTTP:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Libraries load from jsDelivr: three.js 0.170, GSAP 3.13 (ScrollTrigger, Flip), Lenis 1.3.

## Files
| File | What it runs |
|---|---|
| `index.html` | Markup, styles, hero script |
| `step2.js` | Smooth scroll, manifesto, stack |
| `duel.js` | Ink Duel game |
| `step3.js` | Print shop, wheel, billboard street |
| `step4.js` | Liquid pour, constellation, iris bridge |
| `step7.js` | Camera lens |
| `step5.js` | Desktop, letterpress, studio desk |
| `step6.js` | Paper fold, performance, dome footer |

## Deploy (GitHub Pages)
Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`. The site is served at `https://<user>.github.io/<repo>/`. `.nojekyll` makes Pages serve the files as-is.
