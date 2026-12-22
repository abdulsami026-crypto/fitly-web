# Bundled dependency inventory — 2026-12-22

This records the actual Git blob IDs and sizes in the current distribution. A blob ID identifies the tracked content; it does not establish source provenance or license compliance. See [third-party notices](../THIRD_PARTY_NOTICES.md).

| Asset | Bytes | Git blob ID | Evidence |
| --- | ---: | --- | --- |
| `fonts/bricolage.woff2` | 41344 | `82152a40802e0646b7a732744394a02c8c72772f` | Source/version not independently matched |
| `fonts/public-sans.woff2` | 26832 | `15b5f3da4dd35d8716a3fdb2dd46e64a332d0bfa` | Source/version not independently matched |
| `js/vendor/jsbarcode.min.js` | 60817 | `94da1c223e8bdec6ca94f3dc95c6e53e6ba27d83` | Exact blob match to [upstream v3.11.6](https://github.com/lindell/JsBarcode/blob/v3.11.6/dist/JsBarcode.all.min.js) |
| `js/vendor/mediapipe/selfie_segmenter.tflite` | 249537 | `a4ebd4777ede40ba04abc8e5c28a73407cb7a1a0` | Source/version not independently matched |
| `js/vendor/mediapipe/vision_bundle.mjs` | 136993 | `f2aa30d27d064478102154e46cbf7f31ebfc8859` | Source/version not independently matched |
| `js/vendor/mediapipe/wasm/vision_wasm_internal.js` | 322044 | `164a2410225ffc8479fe3d57bf8ab04ff5af4827` | Source/version not independently matched |
| `js/vendor/mediapipe/wasm/vision_wasm_internal.wasm` | 11153617 | `7ca3e0582b3bf153fbdbb46ea63d683a1537814a` | Source/version not independently matched |
| `js/vendor/pdf-lib.min.js` | 525099 | `edb12c72cdaa11b608eb5967cf1531892b7f3b31` | Source/version not independently matched |
| `js/vendor/pdfjs/pdf.min.mjs` | 418792 | `66c6f8a61bdaffa58fb208c10b0b0ff28da5223f` | Source/version not independently matched |
| `js/vendor/pdfjs/pdf.worker.min.mjs` | 1046214 | `0850e222af7c1b7b9961be1331146b876445a544` | Source/version not independently matched |
| `js/vendor/qrcode.js` | 56694 | `df13f829bf41f36b82f0ed85751ed3b4c39cfeb8` | Source/version not independently matched |
| `js/vendor/tesseract/eng.traineddata.gz` | 10923060 | `e83c1267675ff3a6641b110002363782db7a1885` | Source/version not independently matched |
| `js/vendor/tesseract/tesseract-core-simd-lstm.wasm` | 2871377 | `e3e16610b1d7e00fb98c36717c1f727570bc9a28` | Source/version not independently matched |
| `js/vendor/tesseract/tesseract-core-simd-lstm.wasm.js` | 3954569 | `9dae06195e3bf8803cf369e449fb80612053aee0` | Source/version not independently matched |
| `js/vendor/tesseract/tesseract.min.js` | 62961 | `449da3bf07dbe1c95c92510175d554d21d8071df` | Embedded version string 7.0.0; upstream tag exists, binary not matched |
| `js/vendor/tesseract/worker.min.js` | 111307 | `de4a93b57987867b5dd42d8b6a5d222644aeab88` | Source/version not independently matched |

## Follow-up

- Obtain and record pinned package artifacts, full license sidecars, NOTICE files and build inputs. Tesseract bundles reference missing `*.LICENSE.txt` sidecars; use exact matching release artifacts rather than substituting generic licenses.
- Verify the MediaPipe model, WASM codecs, OCR trained data and fonts independently.
- PDF-lib bundle contains a Microsoft Apache-2.0 notice; retain it and establish transitive components.
- Do not restore the removed HEIC bundle. Evaluate a reproducible libheif build only after documenting applicable license, corresponding source, relinking requirements, codecs and patent considerations. Review previous distribution and history separately.
