import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const html=readFileSync(new URL('index.html',import.meta.url),'utf8');
const js=html.split('<script>')[1].split('</script>')[0];
new Function(js);
const {redirects:r,dns:d,products:p,tools}=runInNewContext(js.split('const el=id')[0]+'\n;({redirects,dns,products,tools})');

assert.equal(r('/a /b\n/c/ /d')[3],'source,target,status\r\n/a,/b,301\r\n/c/,/d,301\r\n');
for(const bad of ['','/a /a/','/a /b\n/b /c','/a /b\n/b /a','/a /b\n/a/ /d','/a //example.org','/a /../x','/a /b?c']) assert.equal(r(bad)[2],true,bad);
assert.equal(d('WWW CNAME Foo.\n@ MX 10 Mail.\n@ MX 20 Other','@ MX 20 other.\n@ MX 10 mail\nwww CNAME foo')[1].length,0);
assert.equal(d('@ TXT "A"','@ TXT "a"')[1].length,2);
assert.equal(d('@ A 192.0.2.1','@ A 192.0.2.2')[1].length,2);
assert.equal(d('host MX mail','@ A 192.0.2.1')[2],true);
assert.equal(p('\uFEFFName,SKU,Regular price,Sale price\r\n"Blue, ""large""\nshirt",A,22,0')[2],false);
for(const bad of ['Name\n"unfinished','Name,Name\nA,B','Name,SKU\nX','Name,SKU\n,X','Name,SKU\nA,X\nB,x','Name,Regular price\nA,-1','Name,Sale price\nA,3'])assert.equal(p(bad)[2],true,bad);
assert.equal(p(...tools.products.sample)[1].length,2);
assert.equal(d(...tools.dns.sample)[1].length,3);
assert.ok(r(...tools.redirects.sample)[3]);
console.log('All 3 tools passed.');
