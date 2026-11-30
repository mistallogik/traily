import {mkdir, readFile, writeFile, copyFile, rm, cp, readdir} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await mkdir('dist/server',{recursive:true});
await mkdir('dist/.openai',{recursive:true});
await cp('drizzle','dist/.openai/drizzle',{recursive:true});
await copyFile('.openai/hosting.json','dist/.openai/hosting.json');
const assets = Object.fromEntries(await Promise.all(
  [['/','index.html'],['/app.css','app.css'],['/app.js','app.js']].map(async ([path,file])=>[path,await readFile('web/'+file,'utf8')])
));
const binary = Object.fromEntries(await Promise.all((await readdir('web/assets')).filter(name => /\.(woff2?|png|jpg|svg)$/.test(name)).map(async name => [
  '/assets/' + name, (await readFile('web/assets/' + name)).toString('base64')
])));
if (Object.hasOwn(binary,'/assets/sharp-grotesk-medium-20.woff2')) {
  assets['/app.css'] += '\n@font-face{font-family:"Sharp Grotesk UI";src:url("/assets/sharp-grotesk-medium-20.woff2") format("woff2");font-weight:500 600;font-display:swap}';
}
if (process.argv.includes('--vercel')) {
  await mkdir('dist/vercel',{recursive:true});
  await writeFile('dist/vercel/app.css',assets['/app.css']);
  await copyFile('web/app.js','dist/vercel/app.js');
  await cp('web/assets','dist/vercel/assets',{recursive:true});
}
const model=await readFile('server/model.js','utf8');
const handler=await readFile('server/worker.js','utf8');
await writeFile('dist/server/index.js',model+'\nconst files='+JSON.stringify(assets)+';\nconst binary='+JSON.stringify(binary)+';\n'+handler);
