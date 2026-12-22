# Fitly audit — 2026-12-22

## Results

[Baseline real-browser run](https://github.com/abdulsami026-crypto/fitly-web/actions/runs/50989546415): Lighthouse on the deployed website, mobile and desktop.

| Page | Mobile performance | Desktop performance | Mobile accessibility | Desktop accessibility | SEO (both) | Best practices (both) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | 95 | 94 | 95 | 90 | 100 | 100 |
| Image resizer | 100 | 100 | 100 | 100 | 100 | 100 |
| PDF compressor | 94 | 100 | 100 | 100 | 100 | 100 |

These are lab scores, not real-user metrics. Baseline axe-core scan: 31 sitemap URLs × 2 viewports (360 and 1280 px), 62 runs, 42 violating runs, one overflow run. Fixed 20 file drop zone labels, homepage contrast and ARIA group, and signature canvas sizing. [Checkout retest](https://github.com/abdulsami026-crypto/fitly-web/actions/runs/50989853394): 62 runs, zero detected violations, overflow or page loading errors. Static checks passed.

## Other work

- SEO: unique descriptions, canonical links, sitemap, WebApplication metadata, 404 noindex; Google and Bing verification initiated and indexing submissions made. Indexing and rankings are not guaranteed.
- Performance: cache versioning, lazy initialization of expensive engines, and removal of disputed HEIC bundle. Further improvements target unused startup PDF library code and showcase reflow; measure again after deployment.
- Accessibility: corrected footer heading order, strengthened control contrast and focus, status live regions, and canvas labels. The automated scan does not certify WCAG 2.2 AA; manual screen reader, keyboard, touch, zoom, dynamic states and real-device testing remain.
- Licensing: MIT for original code; upstream licenses and [dependency inventory](DEPENDENCY_INVENTORY.md). Exact binary and transitive provenance remains incomplete. Native HEIC support remains limited.

Repeat the browser audit with the workflow's manual dispatch to measure the published site. On push, axe-core measures the checkout so it does not race GitHub Pages deployment.
