// Stats > Individual: the hole numbers (and pars) are repeated just above the AVG and Difficulty rows.
const fs = require('fs'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/../HughsGolf.html', 'utf8');
assert(/const holeFootRow = `<tr>/.test(src), 'a footer hole-number row exists');
assert(/<tbody>\$\{dataRows\}\$\{holeFootRow\}\$\{avgRow\}\$\{rankRow\}<\/tbody>/.test(src), 'it sits between the rounds and the AVG row');
const i = src.indexOf('const holeFootRow'), seg = src.slice(i, src.indexOf('</tr>`;', i));
assert(/fn\.slice\(0,9\)\.map/.test(seg) && /bn\.slice\(0,9\)\.map/.test(seg), 'front and back hole numbers');
assert(/fp\[i\]/.test(seg) && /bp\[i\]/.test(seg), 'with the pars');
console.log('ok');
