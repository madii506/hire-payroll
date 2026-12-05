# HIRE: payroll for holders

Static site, no build step. Pages: `/` (home with the 3D payroll floor), `/payroll`, `/careers`, `/badge`, `/stub`, `/docs`, 404.

- `assets/js/core.js`: CONFIG (set `ca`, `x` and `launched` at launch), top bar, the 5-minute slot clock, reveals, background.
- `assets/js/hq.js`: three.js payroll office (vendored `assets/vendor/three.module.min.js`, r170): the machine, 12 desks, the window wall onto the city, a wall clock on local time.
- `assets/js/home.js`, `badge.js`, `stub.js`: page logic. The badge is drawn in the browser; photos are never uploaded. The home payroll board shows the real 5-minute slots (pre-launch only); the punch clock keeps a visitor's own time card in their browser (`localStorage` key `hire:tc`), nothing is sent anywhere.

At launch: set `CONFIG.ca`, `CONFIG.x`, `CONFIG.launched = true`; make `og:image` absolute; build the payroll engine (creator fee sweep, Jupiter swap to USDC, weighted USDC transfers every 5 minutes) before turning `launched` on. Until then every page shows honest pre-launch states.
