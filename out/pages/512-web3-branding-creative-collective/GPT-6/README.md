# Creative Studio

Source: `data\prompts\512-web3-branding-creative-collective\512-web3-branding-creative-collective.md`.
Actual generator: `gpt-6.1-sol`; display label: `GPT-6`.

React/TypeScript source is `page.ts`, with Lucide React icons and the supplied Tailwind utility names. `index.css` includes the specified Tailwind directives and explicit native CSS equivalents so the static delivery needs no Tailwind compiler. The single static document is prepared using React's server renderer and Node's native TypeScript support (`node .checks\prepare.mjs`), without a production build, package installation or server runtime. `out\index.html` and `out\index.css` are the public deliverable.

The installed Lucide package has no named `Instagram` export; its `createLucideIcon` factory renders the camera-outline icon without changing shared dependencies.

The supplied video URL, logo paths, copy, stats, responsive layout and hover effects are retained. The prompt explicitly requests a visual-only section with no JavaScript state; the controls therefore have no booking, social-network or payment integration. The video and Inter font provider require internet access; no credentials or environment variables are used. The Britanica-Black stylesheet returned HTTP 403, so its failed import was removed and the declared sans-serif fallback is used for the stats. Geist also uses its declared sans-serif fallback when unavailable. Third-party media/fonts retain their original ownership; no license is asserted.

Validation: see `.checks\qa.json` for actual desktop/mobile browser results, resource checks and screenshot-review state. A completed delivery requires `out\preview.png` from the actual 1200 × 900 static-page rendering. Nothing is built, assembled into the gallery or published by this project.

Current status: static public-path validation and ten functional assertions at each desktop/mobile viewport passed. Chromium decoded and displayed the supplied video; cancelled media requests were accepted only after checking successful decoding of the same URL and absence of media errors. The repaired preview generator produced the actual 1200 × 900 `out\preview.png`; desktop/mobile screenshots were visually reviewed. The publication mapping uses `staticDir: "out"`, matching the validated export. Existing publication switches and user-edited tags are preserved. No production build or publication was run.
