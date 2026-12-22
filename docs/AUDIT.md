# Fitly audit — 2026-12-22

## Search visibility

Reviewed 32 HTML pages; corrected eight repeated tool descriptions and duplicate help sections, corrected WebApplication canonical URLs, removed FAQ structured data that did not consistently match visible text, and marked the 404 page noindex. Search indexing and rankings are not guaranteed; Google Search Console ownership and crawl results have not been checked.

## Accessibility

Initial static inspection found one main heading per page, labels for visible form controls and alt attributes on static images. The primary text palette contrast pairs reviewed met WCAG AA's normal-text threshold (minimum measured 5.09:1 among those reviewed). Added stronger control borders and focus indicators, status live regions and canvas labels where missing. Full WCAG 2.2 AA compliance is not certified: screen readers, dynamic generated controls, canvas keyboard alternatives, mobile touch/zoom and real-browser testing remain necessary.

## Performance and offline

Updated shared cache version, avoided duplicate startup cache downloads, batched optional precaching, and retained lazy loading of heavy rendering and OCR assets. Removed the disputed 1.35 MB HEIC decoder from the current distribution; native support is limited. Large engines are intentionally loaded only when needed. Browser Lighthouse scores, transfer timing, and real-user Core Web Vitals were not measured.

## Open source

Added MIT for original code and separate upstream license copies; see THIRD_PARTY_NOTICES.md for unresolved binary provenance and historic HEIC licensing review. Added contribution and security documentation.

## Next checks

- Run Lighthouse mobile and desktop on the published site; investigate LCP, INP and CLS with measured evidence.
- Test real mobile browsers and desktop browsers, keyboard-only use, screen readers, 200% zoom, contrast and dynamic states.
- Complete version and source inventories and license obligations for every bundled asset.
