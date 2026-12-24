import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {route} from '../worker/index.js';
const db=new DatabaseSync(':memory:');
db.exec(readdirSync('drizzle').filter(p=>p.endsWith('.sql')).sort().map(p=>readFileSync('drizzle/'+p,'utf8')).join('\n').replaceAll('--> statement-breakpoint',''));
const DB={prepare(q){return {bind(...vals){return {async run(){return {meta:{changes:Number(db.prepare(q).run(...vals).changes)}}},async first(){return db.prepare(q).get(...vals)||null},async all(){return {results:db.prepare(q).all(...vals)}}}}}}};
const pi=process.argv.indexOf('--port'),hi=process.argv.indexOf('--host');const port=Number(pi>=0?process.argv[pi+1]:process.env.PORT||5173);const host=hi>=0?process.argv[hi+1]:'0.0.0.0';createServer(async(req,res)=>{try{const bufs=[];for await(const b of req)bufs.push(b);const body=Buffer.concat(bufs);let origin="http://"+req.headers.host;let h=new Headers(req.headers);h.set('oai-authenticated-user-id',process.env.PREVIEW_ROLE==='owner'?'preview-owner':'preview-visitor');h.delete('origin');const r=await route(new Request(origin+req.url,{method:req.method,headers:h,...(req.method!=="GET"&&req.method!=="HEAD"?{body}:{} )}),{DB,LLM_OWNER_UID:"preview-owner",LLM_PROVIDER:'本地预览',LLM_PUBLIC_AI:'true',LLM_PER_USER_CAP:'50',LLM_GLOBAL_CAP:'500'});res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}catch(e){res.writeHead(500);res.end('preview error')}}).listen(port,host,()=>console.log('Ready on '+port));
