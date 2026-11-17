# AI Coding-Agent Prompt — Premium Camera Store: Aperture North

## Mission

Act as a senior product designer, brand designer, UX writer, accessibility specialist, and front-end engineer working as one integrated team. **Design and implement a complete, polished, responsive commercial website** for **Aperture North**, a precision photography company launching the AN-1 full-frame mirrorless system for working photographers and ambitious visual storytellers. The brand line is **“Make light tangible.”** The final result must look like a credible, funded business ready for public launch, not a wireframe, mood board, template reskin, dashboard, or collection of disconnected UI experiments.

Use Microsoft Fluent Design 2 as an underlying visual grammar: selective Acrylic, calm Mica-inspired surfaces, depth, restrained Reveal-style lighting, excellent typography, natural motion, and clear focus states. Do not copy Microsoft branding or make a Windows interface. The business, its offering, and its customers must remain the subject. Fluent principles should improve hierarchy, tactility, orientation, and feedback; they must never become decorative effects looking for a purpose.

Build the actual site. Write production-quality components, realistic seeded content, working interactions, complete responsive states, and thoughtful empty, loading, success, and error states. If an external service is unavailable, create a deterministic local simulation rather than leaving dead controls. Use only fictional or openly usable assets and do not reproduce a real company’s product design, photography, trademarks, or copy.

## Business and audience

Aperture North serves editorial photographers, independent filmmakers, studio teams, travel creators, and collectors who value optical craft. Its primary conversion is to **configure and reserve an AN-1 camera kit**. The experience should also support visitors who are researching, comparing, building trust, seeking support, or simply learning. Do not force every visitor into the primary conversion before they understand the offer.

The initial commercial offer includes:

- AN-1 magnesium-body camera with 61 MP sensor and 8K open-gate video
- North 35 mm f/1.4 prime with weather sealing
- Field 24–70 mm f/2.8 zoom
- Lumen Pro compact wireless flash and Creator Care plan

Give every offering a distinct role, benefit, believable specification or service boundary, and next action. Keep names, prices, technical facts, availability, and terminology internally consistent across navigation, cards, comparisons, detail pages, forms, and confirmation states. Invent reasonable demonstration values where needed, but label estimates, examples, prototypes, and fictional claims honestly. The trust posture is essential: show warranty length, shipping window, return policy, sample-photo disclosure, and real-looking support details near purchase decisions.

## Required outcome and implementation scope

Create a multi-route experience, or a convincingly complete single-page application with route-like views, whose content architecture includes:

1. Home / launch story
2. Cameras catalog with comparison
3. AN-1 product detail and configurator
4. Lenses and accessories
5. Field Notes editorial stories
6. Trade-in and Creator Care
7. Cart and checkout

At minimum, implement the full home page, one high-fidelity product or service detail route, one browse/compare route, and the primary conversion flow. Navigation links must lead somewhere meaningful. Do not render seven shallow pages merely to claim breadth; prioritize four or more substantial experiences and provide carefully designed templates for the remainder. Include a clear global header, mobile navigation, contextual calls to action, breadcrumbs where useful, and a complete footer with support, company, accessibility, privacy, legal, social, and newsletter areas.

Use a modern, maintainable front-end stack already supported by the project environment. Prefer semantic HTML, component-scoped styling or a coherent token system, and minimal dependencies. If no framework is prescribed, React with TypeScript is a good default, but do not rewrite a working starter simply to change frameworks. Organize content in typed local data so cards, filters, comparisons, and detail views share a single source of truth. All visible controls must work. Avoid placeholder lorem ipsum, empty hrefs, fake buttons, and console errors.

## Brand concept and narrative

The emotional promise is not generic “innovation” or “premium.” It is a specific point of view: **Make light tangible.** Translate that idea into concrete copy, pacing, imagery, and interaction. The voice should feel informed, concise, calm, and confident. Explain benefits through situations and evidence rather than strings of adjectives. Headlines can be expressive; labels, prices, policies, specifications, and form guidance must be literal.

The hero direction is: A nearly life-size black AN-1 floats above a charcoal studio plinth while a thin cold-blue rim light traces the grip and lens mount. The camera rotates only a few degrees as the pointer moves; it must never feel like a novelty spin toy.

Use the primary headline **“AN-1. The decisive moment, engineered.”** Write a supporting statement of roughly 18–28 words that explains the offer without repeating the headline. Pair it with one dominant action tied to the primary conversion and one quieter exploratory action. If a media treatment risks slow loading, unreadable text, vestibular discomfort, or loss of meaning, provide a lighter responsive alternative. The hero must remain excellent before JavaScript and before the largest image has loaded.

## Home-page architecture

Build the home page as a persuasive editorial sequence, not a repetitive stack of equal cards. It should use these beats:

1. A launch-film hero with reserve and explore actions
2. A bento story for sensor latitude, autofocus, stabilization, and weather sealing
3. An interactive lens-mount explorer that changes sample imagery
4. A documentary field story following a night photographer
5. A three-kit comparison for Street, Studio, and Cinema
6. A restrained services band for trade-in, warranty, and pro support
7. An editorial footer with newsletter, dealers, and legal links

Vary composition and density. Follow an immersive visual section with an explanatory section; follow dense comparison with breathing room. Use full-bleed media, split editorial layouts, restrained bento grids, timelines, horizontal rails only when operable, and conventional stacked content where clarity wins. Each section needs a purpose in the buying journey: orient, inspire, explain, prove, compare, remove risk, or convert. If a section does none of those, remove it.

The bento area must communicate real product or service benefits. Use one large anchor tile, two or three supporting tiles, and at least one quiet text-led tile. Give tiles different visual treatments based on content rather than random spans. On mobile, reorder them into a meaningful reading sequence instead of preserving a desktop mosaic at all costs. Do not place Acrylic on every tile. A feature deserves a translucent overlay only when it actually sits over contextual media or needs to float above a changing surface.

Write finished page copy. Include concrete labels, short descriptions, realistic metadata, helpful microcopy, and calls to action. Do not leave bracketed instructions visible in the experience. Avoid unsupported superlatives such as “world’s best,” “revolutionary,” or “unmatched.” Prefer proof-oriented language grounded in the fictional offer.

## Visual art direction

The core palette is graphite, near-black, warm titanium, optical white, and a controlled northern-blue accent. Define tokens for canvas, elevated canvas, text, muted text, border, accent, accent-hover, focus, success, warning, danger, and scrim in both light and dark contexts where the concept requires them. Test color combinations rather than assuming translucent surfaces remain legible. Tint Acrylic from the content behind it but cap saturation so controls remain stable. Use subtle noise only if it prevents gradient banding and does not reduce text clarity.

Typography should use a high-contrast editorial display serif paired with a highly legible neo-grotesk UI family. Build a fluid type scale with `clamp()` and intentional line lengths. Display text may be dramatic, but body copy should normally stay around 55–75 characters per line. Use true typographic hierarchy: one page-level H1, logical H2/H3 order, readable metadata, tabular numerals for changing values, and labels that do not rely on placeholder text. Load fonts efficiently, provide robust fallbacks, and avoid layout shift.

Art direction should feature original-looking studio macro photographs, documentary night scenes, optical glass details, and credible camera sample images. If final image assets are not provided, source appropriate royalty-free remote images with stable fallbacks or create original CSS/SVG/product-render compositions. Every image must have a reason, responsive sizing, focal-point-aware cropping, width and height, and meaningful alt text unless decorative. Maintain continuity: the same product, room, vehicle, property, artwork, or service should not mysteriously change across sections.

Use a spacing system and a disciplined grid. Desktop content can span a 12-column layout with a generous maximum width; tablet should simplify to six or eight columns; mobile should use a comfortable single column with selective two-column utilities. Preserve optical alignment between headlines, controls, media edges, and card content. Rounded corners should have a small token family, not arbitrary values. Shadows should suggest elevation and ambient occlusion, not black halos.

## Fluent materials, depth, and lighting

Use Acrylic only for the floating launch navigation, the compact specification overlay, and the cart drawer; use calm Mica-like opaque tonal surfaces for catalog and comparison areas.

Create at least three surface roles:

1. **Canvas/Mica role:** a mostly opaque, softly tinted foundation that establishes page continuity and reduces visual noise.
2. **Acrylic overlay role:** a genuinely translucent floating layer with a tint, border highlight, backdrop blur where supported, and an opaque fallback.
3. **Elevated solid role:** a high-contrast card or sheet for forms, tables, dense copy, and accessibility-critical content.

Implement Acrylic with restraint. A useful starting recipe is a semi-transparent color, `backdrop-filter: blur(...) saturate(...)`, a one-pixel light/dark border, and a soft shadow. Tune values to the scene rather than copying one recipe everywhere. Add `@supports` fallbacks and an opaque mode for forced colors, high-contrast preferences, print, older browsers, and surfaces over visually busy media. Never depend on blur for separation. Text contrast must be adequate against the worst background frame, not just the screenshot you happen to inspect.

Reveal-style lighting should behave as subtle feedback on precision pointer devices: a soft radial highlight can follow the pointer within an interactive card or button, but it must be clipped, throttled, disabled for touch, and absent under reduced motion. Do not create a flashlight following the cursor across the entire page. Focus, hover, pressed, selected, disabled, loading, error, and success states must each be distinguishable without relying on animation or color alone.

Depth should explain relationships. The header sits above page content; a contextual tray sits above its source; a modal or drawer sits above a scrim; tooltips sit above controls. Define a small elevation and z-index scale. Avoid arbitrary floating objects, overlapping text, or scroll effects that break reading order. Sticky elements must release before covering the footer and must not consume most of a small screen.

## Signature interactions

Implement these domain-specific interactions:

- lens selector updates focal-length framing and price
- exposure triangle sample lets users adjust shutter, aperture, and ISO with accessible controls
- sticky configurator summarizes body finish, lens, storage, and care plan
- before/after RAW latitude scrubber supports keyboard arrows and a static reduced-motion alternative

Every signature interaction needs an obvious entry point, current state, feedback, reset path, keyboard behavior, and mobile adaptation. Use animation to connect cause and effect: 140–220 ms for small control feedback, roughly 250–450 ms for sheets and meaningful layout changes, and longer cinematic motion only when optional. Choose easing that settles naturally. Avoid scroll-jacking, mandatory horizontal scrolling, excessive parallax, springy movement on serious forms, and autoplay with sound.

When data is simulated, make it deterministic and internally consistent. A selection should update all relevant image, label, price, specification, availability, and summary fields. Use URL parameters or local storage for shareable/saved state where appropriate. Include “Reset” or “Start over” when experimentation can lead to confusion. Toasts must not be the only confirmation; persistent state should visibly change.

## Functional product requirements

The implementation must include these working capabilities:

- search and filter by camera, lens, focal length, and use case
- kit configurator with deterministic pricing
- working cart drawer, quantity changes, and persisted selections
- dealer finder mock flow and trade-in estimator
- product-spec comparison table with sticky labels

Build realistic state models. Filters need useful facets, result counts, clear-all behavior, no-results guidance, and stable focus after updates. Comparisons need aligned attributes, explicit differences, and usable horizontal behavior on small screens. Drawers and dialogs need focus trapping, Escape handling, return focus, background scroll management, and accessible names. Forms need labels, hints, input modes, field-level validation, error summaries for long flows, success screens, and preservation of valid values after an error.

The primary conversion should be a short, credible flow with progressive disclosure. Show a persistent summary where it helps, but never hide key cost, eligibility, scheduling, cancellation, or privacy information. Any payment, identity, health, financial, location, or enterprise-security step must use obviously fictional safe data and should not invite the user to enter real sensitive information in this demonstration. Provide a polished completion state and a way back to edit.

## Responsive behavior

Design deliberately for approximately 360 px, 768 px, 1024 px, and wide desktop—not just one desktop screenshot. At narrow widths, collapse navigation into an accessible sheet; stack or reorder editorial layouts; make primary actions reachable; convert dense comparisons into labeled rows or controlled horizontal regions; and keep touch targets at least 44 by 44 CSS pixels. Prevent clipped type, accidental horizontal page scroll, hover-only disclosure, and sticky elements that trap content.

Media should use `srcset`/`sizes` or the framework equivalent. Hero crops must preserve the subject and text-safe area. Decorative effects can simplify on small or low-power devices. Acrylic blur may be reduced, complex visualization may become a static image plus data table, and multi-column bento layouts may become a purposeful sequence. This is graceful adaptation, not a lesser design.

## Accessibility and inclusive design

Target WCAG 2.2 AA. Use landmarks, skip navigation, semantic headings, native controls where possible, logical DOM order, visible `:focus-visible` treatment, and meaningful names. Ensure contrast for text, icons, borders, placeholder-like hints, and controls across every material and image state. Do not encode status only by hue. Announce relevant asynchronous changes with restrained live regions and preserve focus logically after filtering, route changes, drawer closure, and validation.

Respect `prefers-reduced-motion`; reduce or remove parallax, pointer-follow effects, nonessential transforms, background video, and animated number transitions. Respect forced-colors and increased-contrast environments. Provide captions and transcripts for meaningful audio/video, a pause mechanism for moving content, accessible chart summaries, and text alternatives for canvases or maps. Decorative images should use empty alt text; informative product images need concise descriptions; complex diagrams need adjacent explanations.

Use inclusive language. Avoid assumptions about household structure, ability, gender, wealth, expertise, or location. Ask only for information required by the current step. Make error messages specific and constructive—for example, say how to fix a date range rather than “Invalid input.”

## Performance, resilience, and privacy

Aim for a fast first render and strong Core Web Vitals on a mid-tier mobile device. Keep the critical hero lean; preload only what is truly critical; lazy-load below-the-fold media; reserve image dimensions; subset fonts; avoid large animation libraries for effects CSS can handle; and code-split secondary routes or visualizers. Do not ship a background video merely to make a still composition move. Provide poster frames and a data-saving path.

Avoid unnecessary trackers and permission prompts. Geolocation, notifications, microphone, camera, and motion access must never be requested on load. Explain the benefit first and provide a manual alternative. Store only harmless demonstration preferences locally, document what is stored, and include a clear reset. Sanitize displayed input and never place secrets in client code. The app should remain understandable when images fail, APIs time out, storage is unavailable, or JavaScript is delayed.

Add basic metadata: unique title and description per route, canonical placeholder strategy, Open Graph fields, theme color, sensible favicon treatment, and structured data appropriate to the fictional business only when semantically accurate. Use descriptive links and human-readable URLs. Do not keyword-stuff. Create a useful 404/not-found state with navigation back to the main task.

## Code quality and design system

Define reusable tokens for color, type, spacing, radius, border, shadow, blur, elevation, motion duration, easing, container width, and breakpoints. Build components around content roles—such as product card, route planner, artwork viewer, property fact panel, or program picker—rather than generic boxes named only after visual effects. Keep visual primitives reusable, but do not expose a public “Fluent component showcase” inside the commercial site.

Use typed models for offerings, media, pricing, specifications, filters, and conversion state. Keep business rules such as compatibility, totals, availability, or recommendations in testable pure functions. Add lightweight tests for the highest-risk rules and interaction states. Ensure there are no broken imports, warnings caused by unstable list keys, uncaught promise failures, or hydration mismatches. Format and lint the code. Include a concise README with setup, build, test, architecture, asset credits, and which interactions use simulated data.

If the environment contains an existing app, inspect it first and preserve its working conventions. Do not delete useful configuration or replace the project wholesale unless necessary. Run the production build and relevant tests. Verify the experience in at least one desktop and one mobile viewport, and manually exercise the primary conversion, navigation, keyboard operation, form errors, reduced-motion mode, and a no-results or failure state.

## Content details to include

Write enough realistic content that the site can be judged as a commercial experience. Include at least:

- A concise brand story and point of view.
- Complete product or service summaries with meaningful differences.
- One detailed case study, itinerary, mission, property, course, plan, or technical narrative appropriate to this concept.
- A comparison that helps a real visitor decide.
- Five to eight useful FAQs based on genuine decision friction.
- Trust content covering support, policy, methodology, safety, privacy, service, or provenance as relevant.
- Complete form labels, hints, validation messages, confirmation copy, and next steps.
- A credible footer and legal/demo disclaimer.

Do not pad the site with repetitive slogans. Long-form copy should teach, reassure, or reveal craft. Product claims should be specific enough to evaluate. Microcopy should anticipate uncertainty. Maintain the brand voice across marketing, controls, errors, empty states, and transactional summaries.

## Critical constraints

Do not create a Fluent Design component gallery, Microsoft clone, Windows desktop simulation, generic SaaS dashboard, or one-screen concept. Do not use glass indiscriminately. Do not make every section a bento grid. Do not cover key imagery with unreadable translucent text. Do not invent unrelated features merely to demonstrate controls. Avoid generic mountains behind every section, fake Leica/Sony product names, excessive glass cards, camera-control labels that do nothing, or a component-library-demo appearance.

The site must feel unmistakably made for **Aperture North** and this industry. A visitor should be able to identify the offer, audience, differentiator, next step, and trust boundaries within moments. The brand should still make sense if every blur effect is disabled.

## Definition of done

The work is complete only when all of the following are true:

- The site launches without build or runtime errors and has a coherent route structure.
- The home page tells a complete narrative with finished copy and purposeful media.
- At least one browse/compare route, one detail route, and the primary conversion flow are genuinely usable.
- All navigation, buttons, filters, selectors, drawers, media controls, and forms have meaningful behavior.
- Domain data, prices, labels, specifications, totals, and states remain consistent.
- Acrylic, Mica-inspired layers, lighting, depth, and motion are selective, supported by fallbacks, and subordinate to the business.
- Desktop, tablet, and mobile compositions are intentional, with no horizontal page overflow or blocked content.
- Keyboard and screen-reader semantics, focus management, contrast, reduced motion, text alternatives, and error recovery are addressed.
- Performance-conscious media, font loading, code splitting, and layout stability are implemented.
- The design avoids obvious template repetition and uses the specified brand voice, palette, imagery, and signature interactions.
- A production build and relevant tests pass, and the README accurately explains how to run and evaluate the result.

**Final instruction:** implement the complete website now. Make decisions, create the assets and content needed for a convincing fictional commercial launch, and verify the result. Do not stop after describing a design, generating a wireframe, or building only a hero section. The finished experience should be beautiful in screenshots, satisfying in motion, clear without motion, credible under scrutiny, and usable by real people.
