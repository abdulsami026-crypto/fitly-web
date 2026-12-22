# Contributing to Fitly

Thank you for helping make useful file tools available to everyone.

1. Open an issue for larger changes or fork the repository for a small fix.
2. Create a focused branch. Keep processing local and do not introduce trackers or file uploads without maintainer review.
3. Run the site through a local HTTP server; test the changed tool on mobile and desktop, including keyboard controls and error states. Use synthetic or non-sensitive sample files.
4. Run `python3 tests/check_homepage.py`, `python3 tests/check_site.py` and `python3 tests/check_links.py`.
5. Open a pull request describing the change, the tests you ran, limitations and screenshots if relevant.

For new dependencies include upstream source, exact version, license text, transitive components, and reproducible build instructions where applicable. Do not add binary bundles of uncertain provenance.

Use semantic HTML, descriptive labels, visible focus, concise help, reduced-motion support and responsive layouts. Explain limitations rather than promising perfect results.

Be respectful, constructive and inclusive. By submitting original code, you agree to license that contribution under the project's MIT terms; disclose any third-party material separately.
