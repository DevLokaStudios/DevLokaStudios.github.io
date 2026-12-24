# DevLoka Studios

**Built for the world.** DevLoka Studios Private Limited is a game studio from New Delhi, India, making fun games anyone can pick up and play, on phones and in the browser.

Website: https://devlokastudios.com

## Games

- **Bone & Thunder** (playable now, PC, in the browser): a sword fighting game with real physics. https://boneandthunder.devlokastudios.com/
- **Ring Fight** (working title, in development): shove, throw and belly-flop rivals into the sea. Short, funny rounds for phones.
- **Under the Counter** (prototype): an idle tycoon. Run an honest laundromat upstairs and a secret business in the basement.

## Contact

- Business and publishing: aditya.devlokastudios@gmail.com
- Player support: devlokstudiossupport@gmail.com

## Editing the website

The site is plain HTML, CSS and JavaScript with no build step. Edit the files and push to `main`; GitHub Pages publishes them.

| File | What it is |
| --- | --- |
| `index.html` | Home page: hero, the two game panels, PC & browser games (Bone & Thunder), mobile games (Ring Fight, Under the Counter), studio, contact |
| `privacy-policy.html` | List of every app's privacy policy |
| `privacy-policy-*.html` | One privacy policy per app. **Keep these URLs unchanged**: the Play Store listings link to them |
| `404.html` | "Page not found" page (uses absolute `/` links on purpose) |
| `assets/css/site.css` | All styles. Colours and fonts are at the top under `:root` |
| `assets/js/site.js` | Menu, scroll reveals, gameplay video, screenshot viewer, copy-email buttons |
| `assets/img/bone-and-thunder/` | Bone & Thunder poster, panel picture, icon and screenshots (WebP) |
| `assets/img/ring-fight/` | Ring Fight poster, screenshots, icon and video poster (WebP) |
| `assets/video/ring-fight-gameplay.mp4` | 30-second gameplay loop (muted until the visitor turns sound on) |
| `assets/img/og/og-home.jpg` | Link-preview image for WhatsApp, LinkedIn, X and the like |
| `favicon.svg`, `assets/img/*.png` | Logo mark and app icons |
| `app-ads.txt`, `ping.json` | Ad network verification and status check: **keep these** |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

**After changing `site.css` or `site.js`:** change the `?v=2026-12-24` tag on their links in every `.html` file (for example to today's date), so visitors' browsers fetch the new file instead of a cached one.

**Adding a new privacy policy:** copy one of the `privacy-policy-*.html` files, change the game name and text, then add a row for it in `privacy-policy.html` and a line in `sitemap.xml`.

## Legal

© 2026 DevLoka Studios Private Limited. All rights reserved. All trademarks, logos and game content belong to DevLoka Studios.

Fonts: [Inter](https://github.com/rsms/inter) (SIL Open Font License, in `assets/fonts/`) and [Anton](https://fonts.google.com/specimen/Anton) (SIL Open Font License, loaded from Google Fonts).
