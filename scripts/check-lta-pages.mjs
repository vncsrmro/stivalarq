import fs from 'node:fs';
import assert from 'node:assert/strict';
const cities=JSON.parse(fs.readFileSync('src/data/lta-cities.json','utf8'));
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');
const home=fs.readFileSync('src/pages/Index.tsx','utf8');
const titles=new Set();
for(const city of cities){
 const route=`/lta-vigilancia-sanitaria-em-${city.slug}/`;
 const html=fs.readFileSync(`dist${route}index.html`,'utf8');
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
 assert.ok(html.includes(`rel="canonical" href="https://www.stivalarquitetura.com.br${route}"`));
 assert.ok(sitemap.includes(`<loc>https://www.stivalarquitetura.com.br${route}</loc>`));
 assert.ok(home.includes(`href="${route}"`));
 assert.ok(!home.split('<nav className="desktop-nav"')[1].split('</nav>')[0].includes(route));
 assert.ok(html.includes(city.source));
 assert.ok(html.includes('7.406,24 m²')&&html.includes('Hospital Unimed Americana'));
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
 assert.equal(schema['@graph'].find(x=>x['@type']==='Service').areaServed.name,city.name);
 for(const faq of schema['@graph'].find(x=>x['@type']==='FAQPage').mainEntity){assert.ok(html.includes(faq.name));assert.ok(html.includes(faq.acceptedAnswer.text));}
 for(const match of html.matchAll(/(?:src|href)="(\/[^"#?]*)"/g)){
  const target='dist'+match[1];assert.ok(fs.existsSync(target.endsWith('/')?target+'index.html':target),target);
 }
 titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
 const contact=new URL(html.match(/data-contact="whatsapp" href="([^"]+)"/)[1]);
 assert.equal(contact.hostname,'wa.me');assert.ok(contact.searchParams.get('text').includes(city.name));
}
assert.equal(titles.size,cities.length);
assert.ok(fs.readFileSync('dist/form-controls.css','utf8').includes('[hidden]'));
assert.ok(fs.readFileSync('dist/robots.txt','utf8').includes('Sitemap: https://www.stivalarquitetura.com.br/sitemap.xml'));
console.log(`PASS: ${cities.length} local pages, distinct titles, canonical URLs, sitemap, internal links, visible FAQ/schema parity, city-specific contact and assets.`);
