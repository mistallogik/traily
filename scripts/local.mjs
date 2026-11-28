import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import worker from '../dist/server/index.js';

export function openLocalDatabase(path) {
  const sqlite=new DatabaseSync(path);
  sqlite.exec('PRAGMA foreign_keys=ON;');
  if (!sqlite.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='assets'").get()) {
    sqlite.exec(readFileSync(new URL('../drizzle/0000_facility.sql',import.meta.url),'utf8'));
  }
  const prepare=(sql)=>({bind(...args){
    const stmt=sqlite.prepare(sql);
    return {first:async()=>stmt.get(...args)??null,all:async()=>({results:stmt.all(...args)}),run:async()=>({meta:stmt.run(...args)})};
  }});
  return {prepare,batch:async(list)=>{
    sqlite.exec('BEGIN');
    try{
      const result=[];
      for(const stmt of list)result.push(await stmt.run());
      sqlite.exec('COMMIT');
      return result;
    }catch(error){sqlite.exec('ROLLBACK');throw error;}
  },close:()=>sqlite.close()};
}
if (process.argv[1] && import.meta.url===new URL('file://'+process.argv[1]).href) {
  mkdirSync('.data',{recursive:true});
  const db=openLocalDatabase('.data/traily.sqlite');
  const option=(key,fallback)=>process.argv.includes(key)?process.argv[process.argv.indexOf(key)+1]:fallback;
  const port=Number(option('--port',process.env.PORT||3000));
  const host=option('--host','0.0.0.0');
  createServer(async(req,res)=>{
    try{
      const body=[];
      for await(const chunk of req)body.push(chunk);
      const request=new Request('http://'+req.headers.host+req.url,{method:req.method,headers:req.headers,body:body.length?Buffer.concat(body):undefined});
      const response=await worker.fetch(request,{DB:db,LOCAL_USER:'local-demo'});
      res.writeHead(response.status,Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    }catch(error){console.error(error.message);res.writeHead(500);res.end('Internal server error');}
  }).listen(port,host,()=>console.log('Traily listening on port '+port));
}
