// Optional asset preparation: npm install --no-save --package-lock=false sharp
// Source files stay outside public/. Only resized, metadata-free WebP is exported.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const selection=JSON.parse(fs.readFileSync(path.join(root,'scripts/project-media-sources.json'),'utf8'));
for(const {name,source} of selection){
 for(const width of [800,1600])await sharp(path.resolve(root,'..',source)).rotate().resize({width,withoutEnlargement:true}).webp({quality:82,effort:6}).toFile(path.join(root,`public/media/${name}-${width}.webp`));
}
console.log(`Prepared ${selection.length} images without EXIF metadata`);
