const fs = require('node:fs');
const report = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const categories = Object.fromEntries(Object.entries(report.categories).map(([k, v]) => [k, Math.round(v.score * 100)]));
console.log('LIGHTHOUSE', process.argv[2], JSON.stringify(categories));
const metrics = ['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift','speed-index'];
console.log('METRICS', JSON.stringify(Object.fromEntries(metrics.map(k => [k, report.audits[k]?.displayValue]))));
for (const [id,a] of Object.entries(report.audits)) {
  if (a.score !== null && a.score < 0.9 && ['binary','numeric','metricSavings','informative'].includes(a.scoreDisplayMode)) {
    const nodes = a.details?.items?.slice(0,4).map(i => i.node?.selector || i.url || i.label || i.source?.url || i.source || '');
    console.log('AUDIT', id, a.displayValue || '', JSON.stringify(nodes || []));
  }
}
