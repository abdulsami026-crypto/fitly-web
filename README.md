# Fitly

[![Fitly — 18 free file tools, private processing, open-source original code](og.png)](https://abdulsami026-crypto.github.io/fitly-web/)

**Free, privacy-minded file tools that run in your browser.** Resize images, edit PDFs, generate codes and more — no account needed.

[Open Fitly](https://abdulsami026-crypto.github.io/fitly-web/) · [Report a bug](https://github.com/abdulsami026-crypto/fitly-web/issues) · [Contribute](CONTRIBUTING.md)

If Fitly helps you, consider starring this repository or sharing it with someone who needs a file tool. Feedback and contributions are welcome.

## Tools

| Tool | Tool |
| --- | --- |
| [Image resizer](https://abdulsami026-crypto.github.io/fitly-web/image-resizer/) | [Passport photo maker](https://abdulsami026-crypto.github.io/fitly-web/passport-photo-maker/) |
| [Image converter](https://abdulsami026-crypto.github.io/fitly-web/image-converter/) | [HEIC to JPG (supported browsers)](https://abdulsami026-crypto.github.io/fitly-web/heic-to-jpg/) |
| [Crop & rotate](https://abdulsami026-crypto.github.io/fitly-web/crop-rotate/) | [Background remover](https://abdulsami026-crypto.github.io/fitly-web/background-remover/) |
| [Signature maker](https://abdulsami026-crypto.github.io/fitly-web/signature-maker/) | [Image redactor](https://abdulsami026-crypto.github.io/fitly-web/image-redactor/) |
| [Image metadata remover](https://abdulsami026-crypto.github.io/fitly-web/image-metadata-remover/) | [Merge & split PDF](https://abdulsami026-crypto.github.io/fitly-web/pdf-merge-split/) |
| [Images to PDF](https://abdulsami026-crypto.github.io/fitly-web/image-to-pdf/) | [PDF to JPG](https://abdulsami026-crypto.github.io/fitly-web/pdf-to-jpg/) |
| [PDF pages](https://abdulsami026-crypto.github.io/fitly-web/pdf-pages/) | [PDF compressor](https://abdulsami026-crypto.github.io/fitly-web/pdf-compressor/) |
| [Image to text (OCR)](https://abdulsami026-crypto.github.io/fitly-web/image-to-text/) | [QR code generator](https://abdulsami026-crypto.github.io/fitly-web/qr-code-generator/) |
| [Barcode generator](https://abdulsami026-crypto.github.io/fitly-web/barcode-generator/) | [Word counter](https://abdulsami026-crypto.github.io/fitly-web/word-counter/) |

## Why Fitly?
- File processing takes place on the user's device.
- Static site: HTML, CSS and JavaScript, hosted on GitHub Pages.
- No account or paid API needed for the included tools.
- Offline use after the necessary page and engine assets have been cached.
- Designed for mobile and desktop; accessible controls and keyboard navigation are ongoing priorities.

Optional Google Analytics 4 measures page visits only after consent on the official hosted site; see the [privacy notice](https://abdulsami026-crypto.github.io/fitly-web/privacy/). HEIC conversion currently requires browser-native HEIC decoding and is unavailable on browsers without it. OCR and background removal results should be checked manually.

## Run locally

```sh
git clone https://github.com/abdulsami026-crypto/fitly-web.git
cd fitly-web
python3 -m http.server 8000
```

Open http://localhost:8000 in a browser. Use localhost rather than opening HTML files directly; service workers require a secure context or localhost.

## Checks

[![Static checks](https://github.com/abdulsami026-crypto/fitly-web/actions/workflows/quality.yml/badge.svg)](https://github.com/abdulsami026-crypto/fitly-web/actions/workflows/quality.yml)

The automated GitHub Actions workflow runs the static checks on pushes and pull requests. The [browser audit](https://github.com/abdulsami026-crypto/fitly-web/actions/workflows/browser-audit.yml) measures Lighthouse scores and checks sitemap pages at mobile and desktop widths.

```sh
python3 tests/check_homepage.py
python3 tests/check_site.py
python3 tests/check_links.py
```

These static checks do not replace real browser or assistive-technology testing. See the [audit notes](docs/AUDIT.md).

## Search discovery

Fitly publishes a sitemap and uses [IndexNow notifications](docs/INDEXNOW.md) after successful deployments to inform participating search engines about changed URLs.

## Contributing

Bug fixes, translations, accessibility improvements, tests and well-documented tool ideas are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## Roadmap
- Restore broader HEIC support using a properly licensed decoder and reproducible build.
- Expand mobile, screen reader and cross-browser regression checks.
- Record exact dependency versions and complete transitive license review.
- Measure real-world performance and improve expensive tool initialization.

## License

Fitly's original code is available under the [MIT License](LICENSE), copyright Abdul Sami. Bundled third-party code, fonts, model and language data retain their own licenses; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and the [dependency inventory](docs/DEPENDENCY_INVENTORY.md). The Fitly name and brand artwork are not granted under the code license. Third-party provenance is under review.

Maintained by [Abdul Sami](https://github.com/abdulsami026-crypto).
