# Aperture North

Original: `data\prompts\631-premium-camera-store\631-premium-camera-store.md`.
Actual generator: `gpt-6.1-sol`; public display label: `GPT-6`.

## Architecture and running

An independent, English-language HTML/CSS/JavaScript website with hash-routed home, catalog/compare, product/configurator, editorial and support views. Serve the model's `out` directory with any static HTTP server. No framework build, install, backend, credentials, runtime API or third-party asset requests are required. The initial home is prerendered and readable without JavaScript; interactive routes require JavaScript.

`data.js` uses JSDoc-typed offering models, shared kit content and a pure pricing function. `site.js` owns routing, product filters, comparisons, native dialogs, safe local kit storage and domain tools. `styles.css` defines the graphite/titanium design system and responsive, reduced-motion, increased-contrast, print and forced-colors treatments. The selectively translucent header, specification panel and bag/dialog overlays have solid fallbacks. `camera.svg` and CSS landscapes are original illustrations, explicitly not camera sample photographs.

`.checks\prepare.mjs` inserts the authored home-view HTML into `index.html`; this is static-document preparation, not a production compilation. The repository preview tool captures the real exported `out\index.html`. Browser QA and screenshots remain private in `.checks`; only HTML, CSS, JS, SVG and the actual preview PNG belong in `out`.

## Fluent Design 2

`fluent.css` and `fluent.js` implement the original prompt's design grammar, not a Microsoft-branded component showcase. Acrylic is limited to the floating navigation, specification overlay and kit-bag drawer. Catalog/comparison use opaque Mica-inspired surfaces; checkout, support forms and other dialogs use elevated solid sheets. Named material, elevation, radius, focus and motion tokens preserve the graphite/titanium camera identity.

Reveal lighting follows the pointer only within enabled controls, is animation-frame throttled, and clears on exit or preference changes. Touch and reduced-motion modes disable it. Control feedback uses 180 ms; sheets use 320 ms. Solid fallbacks cover unsupported blur, increased contrast, forced colors and print. `.checks\verify-fluent.mjs` exercises the actual rendered materials, pointer feedback, touch, live reduced-motion changes and accessibility fallbacks alongside the existing conversion tests.

The original prompt specifies Fluent Design 2, not a particular Fluent UI package; it explicitly permits a coherent native HTML/CSS stack and preserving a working starter. No named component library requirement is replaced by custom components. This is a web interpretation of Acrylic and Mica, not the native Windows materials.

## Demonstration behavior

AN-1 base $3,299; North prime +$1,199; Field zoom +$1,699; 512 GB storage +$129; Creator Care +$249. The Studio example includes the $349 Lumen Pro. Products, prices, specifications, shipping estimates, warranty and returns are fictional and consistent across data, catalog, comparison and checkout. Reservations use an explicit acknowledgement and collect no identity, shipping or payment information. Completion reference `AN-DEMO-001` is deterministic and not a real reservation.

Lens framing, exposure and RAW recovery are educational illustrations. Dealer cities and trade-in values are deterministic local simulations. No geolocation, camera, tracking or notification permissions are requested. Newsletter success sends and saves nothing. Local storage contains only kit choices and quantities under `aperture-north-demo`; Reset demo data clears these. Storage failures fall back to in-memory state.

## Validation and limitations

See `.checks\qa.json` for actual viewport results and visual-review status. Focused checks exercise exact prices, no results and clear-all, comparisons, configuration persistence, keyboard sliders, modal Escape/return focus, quantity updates, primary demo completion, trade-in/dealer tools, newsletter, route metadata, 404, reduced motion and resource/runtime errors. Required desktop/mobile screenshots are visually reviewed before registration.

No production build is run under the user's no-build preference; this native static site needs none. Automated checks are not a formal WCAG conformance audit or validation of real sensor performance. Source-to-export and preview fingerprints are maintained separately. Registration is disabled by default; no gallery assembly, publication or Cloudflare deployment is included.

## Asset credits

Original camera SVG and CSS illustrations generated for this fictional site by `gpt-6.1-sol`. Aperture, menu and close icons are rendered from the installed Lucide React library during static preparation; retain `lucide-license.txt`. System Arial/Helvetica and Georgia/Times font stacks avoid remote font dependencies. No real camera manufacturer's photography, logo or product model is used. Retain the original prompt's source attribution with the project.
