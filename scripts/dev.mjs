import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {route,initialWorld} from '../worker/index.js';
const db=new DatabaseSync(':memory:');
db.exec(readdirSync('drizzle').filter(p=>p.endsWith('.sql')).sort().map(p=>readFileSync('drizzle/'+p,'utf8')).join('\n').replaceAll('--> statement-breakpoint',''));
const DB={prepare(q){return {bind(...vals){const execute=()=>({meta:{changes:Number(db.prepare(q).run(...vals).changes)}});return {execute,async run(){return execute()},async first(){return db.prepare(q).get(...vals)||null},async all(){return {results:db.prepare(q).all(...vals)}}}}}},async batch(stmts){db.exec("BEGIN");try{const results=stmts.map(s=>s.execute());db.exec("COMMIT");return results}catch(e){db.exec("ROLLBACK");throw e}}};
// Explicit local-only fixture; no provider credentials or external inference.
const mockAI=process.env.PREVIEW_MOCK_AI==="1"||existsSync(".local-preview-ai");
const mockConfig=mockAI?{LLM_ENDPOINT:"https://api.siliconflow.cn/v1/chat/completions",LLM_API_KEY:"local-fake-only",LLM_MODEL:"本地模拟模型"}:{};
if(mockAI){
 const w=initialWorld();w.minute=21*60;delete w.player;delete w.quest;
 for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 Object.assign(w.npcs[0],{x:5,y:7,location:"library",action:"wander",energy:80});
 Object.assign(w.npcs[1],{x:13,y:7,location:"library",action:"wander",energy:80});
 db.prepare("INSERT INTO public_worlds(id,revision,state_json) VALUES(1,0,?)").run(JSON.stringify(w));
 globalThis.fetch=async(url,options)=>{
  if(String(url)!==mockConfig.LLM_ENDPOINT)throw Error("Local preview does not make network requests");
  const request=JSON.parse(options.body);
  const data=JSON.parse(request.messages[1].content);
  const result=Array.isArray(data.residents)?{decisions:data.residents.map(n=>({id:n.id,destination:["bai","cheng"].includes(n.id)?"library":(n.destination||(n.location==="street"?"cottage":n.location)),action:n.id==="bai"?"read":n.id==="cheng"?"socialize":"rest",goal:n.id==="bai"?"查阅故事":"本地模拟行动",...(n.id==="bai"?{next:{destination:"cafe",action:"socialize",goal:"分享阅读心得"}}:{})})),meeting:{ids:["bai","cheng"],destination:"library",topic:"ideas"},...(data.commissionOptions?.available?.length?{commission:{day:data.commissionOptions.day,id:"library-bread"}}:{})}:{reply:"这是本地模拟回复，不调用真实 API。"};
  return new Response(JSON.stringify({model:mockConfig.LLM_MODEL,choices:[{message:{content:JSON.stringify(result)}}],usage:{prompt_tokens:2000,completion_tokens:500,total_tokens:2500}}),{status:200});
 };
}
const pi=process.argv.indexOf('--port'),hi=process.argv.indexOf('--host');const port=Number(pi>=0?process.argv[pi+1]:process.env.PORT||5173);const host=hi>=0?process.argv[hi+1]:'127.0.0.1';const server=createServer(async(req,res)=>{try{const bufs=[];for await(const b of req)bufs.push(b);const body=Buffer.concat(bufs);let origin="http://"+req.headers.host;let h=new Headers(req.headers);h.set('oai-authenticated-user-id',/^preview-[a-z0-9-]{1,32}$/.test(String(req.headers['x-lumen-preview-user']||''))?req.headers['x-lumen-preview-user']:process.env.PREVIEW_ROLE==='owner'?'preview-owner':'preview-visitor');h.delete('origin');const r=await route(new Request(origin+req.url,{method:req.method,headers:h,...(req.method!=="GET"&&req.method!=="HEAD"?{body}:{} )}),{DB,LLM_OWNER_UID:"preview-owner",LLM_PROVIDER:'本地预览',LLM_PUBLIC_AI:'true',LLM_PER_USER_CAP:'50',LLM_GLOBAL_CAP:'500',...mockConfig});res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}catch(e){res.writeHead(500);res.end('preview error')}});
server.listen(port,host,()=>{const addr=server.address();console.log('Ready on '+addr.port+' · http://'+(host.includes(':')?'['+host+']':host)+':'+addr.port+'/ (local preview only)')});
