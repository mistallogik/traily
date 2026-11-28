import {mkdir, readFile, writeFile, copyFile, rm, cp} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await mkdir('dist/server',{recursive:true});
await mkdir('dist/.openai',{recursive:true});
await cp('drizzle','dist/.openai/drizzle',{recursive:true});
await copyFile('.openai/hosting.json','dist/.openai/hosting.json');
const assets = Object.fromEntries(await Promise.all(
  [['/','index.html'],['/app.css','app.css'],['/app.js','app.js']].map(async ([path,file])=>[path,await readFile('web/'+file,'utf8')])
));
const model=await readFile('server/model.js','utf8');
const handler=await readFile('server/worker.js','utf8');
await writeFile('dist/server/index.js',model+'\nconst files='+JSON.stringify(assets)+';\n'+handler);
