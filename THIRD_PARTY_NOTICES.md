# Third-party notices

The MIT license at the repository root applies to Fitly's original code only. These upstream projects retain their own terms. License copies are included in [LICENSES/](LICENSES/). The exact versions and transitive notices of several existing bundles have not yet been established; these notices are a starting point, not a certification of full distribution compliance.

| Component | License | Upstream |
| --- | --- | --- |
| pdf-lib | MIT | [Source](https://github.com/Hopding/pdf-lib) |
| QR Code Generator | MIT | [Source](https://github.com/kazuhikoarase/qrcode-generator) |
| JsBarcode (3.11.6) | MIT | [Source](https://github.com/lindell/JsBarcode) |
| PDF.js | Apache-2.0 | [Source](https://github.com/mozilla/pdf.js) |
| MediaPipe | Apache-2.0 (project) | [Source](https://github.com/google-ai-edge/mediapipe) |
| Tesseract.js | Apache-2.0 | [Source](https://github.com/naptha/tesseract.js) |
| Tesseract.js-core | Apache-2.0 (project) | [Source](https://github.com/naptha/tesseract.js-core) |
| Tesseract language data | Apache-2.0 (upstream) | [Source](https://github.com/tesseract-ocr/tessdata) |
| Bricolage Grotesque | SIL OFL 1.1 | [Source](https://github.com/ateliertriay/bricolage) |
| Public Sans | SIL OFL 1.1 | [Source](https://github.com/uswds/public-sans) |

See the [asset inventory](docs/DEPENDENCY_INVENTORY.md) for blob-level evidence and outstanding provenance work.

## Known limitations

- The bundled heic2any/libheif decoder has been removed from the current distribution following an [upstream licensing concern](https://github.com/alexcorvi/heic2any/issues/59). HEIC decoding now relies on browser-native support. Old Git history may still contain the asset; history cleanup and any historical obligations require separate review.
- Exact asset versions, model/data provenance, transitive license obligations and any upstream NOTICE files need verification against the original source/build. Do not infer that every binary or model has the same terms as its parent project.
- The website name and brand artwork are outside the original-code license.
