// Stats > Rankings: "Regulars Only" (checked by default) leaves out players who are not on a Teams roster for the chosen season; unchecked shows everyone.
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/../HughsGolf.html', 'utf8');
function extract(name) {
  const i = src.indexOf('function ' + name + '('); assert(i >= 0, name);
  let d = 0, j = src.indexOf('{', i);
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; if (src[k] === '}' && --d === 0) return src.slice(i, k + 1); }
}
assert(/id="rankingsRegularsOnly" checked onchange="loadRankings\(\)"/.test(src), 'a Regulars Only box, on by default, that reloads the screen');
const scores = ['Reg One', 'Reg Two', 'Sub Guy'].map((p, i) => ({ Player: p, FrontBack: 'Front', Gross: 38 + i, Net: 35 + i, ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map(h => [String(h), 4])) }));
const run = (checked, seasonValue) => {
  const body = { innerHTML: '' }, queries = [];
  const els = { rankingsBody: body, rankingsRegularsOnly: { checked }, rankingsSeason: { value: seasonValue, options: [{}, {}] } };
  const c = vm.createContext({ Math, window: {}, courseData: { front: { pars: [4, 4, 4, 4, 4, 4, 4, 4, 4] }, back: { pars: [4, 4, 4, 4, 4, 4, 4, 4, 4] } }, db: {}, escapeHtml: x => x, document: { getElementById: id => els[id] || { innerHTML: '', style: {}, textContent: '' } },
    query: sql => { queries.push(sql); if (/FROM Teams/.test(sql)) return /Year=2027/.test(sql) ? [{ Player: 'Reg One' }] : [{ Player: 'Reg One' }, { Player: 'Reg Two' }]; if (/FROM Scores/.test(sql)) return scores; return []; } });
  vm.runInContext(extract('rankWithTies') + extract('loadRankings'), c);
  try { c.loadRankings(); } catch (e) { if (process.env.DEBUG) console.log(e.message); }
  return { html: body.innerHTML, queries };
};
const names = html => ['Reg One', 'Reg Two', 'Sub Guy'].filter(n => html.includes(n));
let r = run(true, '');
assert.deepStrictEqual(names(r.html), ['Reg One', 'Reg Two'], 'Career + Regulars Only: anyone on any roster, no subs');
r = run(true, '2027'); assert.deepStrictEqual(names(r.html), ['Reg One'], 'a season: only that season\'s roster');
assert(r.queries.some(q => /FROM Teams[^`]*Year=2027/.test(q)));
r = run(false, ''); assert.deepStrictEqual(names(r.html), ['Reg One', 'Reg Two', 'Sub Guy'], 'unchecked: everyone, subs included');
console.log('ok');
