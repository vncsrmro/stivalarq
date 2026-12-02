import fs from 'node:fs';
import assert from 'node:assert/strict';
const projects=JSON.parse(fs.readFileSync('src/data/project-pages.json','utf8').replace(/^\uFEFF/,''));
for(const p of projects){const file=`public/projetos/${p.slug}/index.html`;const html=fs.readFileSync(file,'utf8');assert.equal((html.match(/<h1[ >]/g)||[]).length,1);assert.ok(html.includes(`rel="canonical" href="https://www.stivalarquitetura.com.br/projetos/${p.slug}/"`));for(const match of html.matchAll(/(?:src|href)="(\/[^"#?]*)"/g)){const target='public'+match[1];if(match[1]==='/')continue;assert.ok(fs.existsSync(target.endsWith('/')?target+'index.html':target),target);}for(const match of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g))JSON.parse(match[1]);assert.ok(!/Unimed|Unicoo|Santa Cruz|\.pdf|MATERIAIS PARA/i.test(html));}
console.log(`PASS: ${projects.length} pages, canonical URLs, headings, structured data, asset/internal links, no customer names or PDFs.`);
const files=fs.readdirSync('public/media').filter(f=>f.startsWith('laboratorio-'));
console.log('New assets:',files.length,'Total MB:',(files.reduce((n,f)=>n+fs.statSync('public/media/'+f).size,0)/1024/1024).toFixed(2));
