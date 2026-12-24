// Runs the page's test case in Node, using the engine inside invert.html.
// Usage: node test-invert.mjs   (with invert.html in the same folder)
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('./invert.html', import.meta.url), 'utf8');
const engine = /<script id="engine">([\s\S]*?)<\/script>/.exec(html)[1];
const NL = new Function(engine + '\nreturn NL;')();
const results = NL.selfTest();
for (const r of results) console.log((r.pass ? 'PASS  ' : 'FAIL  ') + r.name + '\n      ' + r.detail);
const failed = results.filter(r => !r.pass).length;
console.log(`\n${results.length - failed} of ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
