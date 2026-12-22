# IndexNow notifications

Fitly uses the IndexNow protocol to inform participating search engines when public canonical pages change. The workflow runs only on main branch pushes affecting published content, and waits for that commit's GitHub Pages deployment to succeed before submitting.

The key is a public website ownership verification file (not an account password or API access credential). Its location is scoped to the Fitly GitHub Pages project path.

Only URLs in the current/previous sitemap are eligible. Added, removed, or directly edited pages are selected; shared site assets can affect all current pages. Changes limited to documentation do not submit URLs. A manual workflow run submits the homepage.

To preview the selection without contacting search engines:

```sh
python3 scripts/indexnow.py --dry-run --before HEAD~1
```

The workflow verifies the deployed key file before submitting to `https://api.indexnow.org/indexnow`. HTTP 200 means accepted; HTTP 202 means accepted pending key validation. Other responses are failures and require investigation rather than repeated submission.

Monitor the [IndexNow workflow](https://github.com/abdulsami026-crypto/fitly-web/actions/workflows/indexnow.yml) and Bing Webmaster Tools. Notification is not a guarantee of crawling, indexing, traffic or ranking. Google Search Console is separate.

Source: [IndexNow documentation](https://www.indexnow.org/documentation).
