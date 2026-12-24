import { DatabaseSync } from "node:sqlite";
import { readFileSync,readdirSync } from "node:fs";
import readline from "node:readline";
import { route } from "../worker/index.js";
const rl=readline.createInterface({input:process.stdin,terminal:false});
console.log("Ready for secret via stdin");
rl.once("line", async key=>{
 rl.close();let sql=new DatabaseSync(":memory:");sql.exec(readdirSync("drizzle").filter(p=>p.endsWith(".sql")).sort().map(p=>readFileSync("drizzle/"+p,"utf8")).join("\n").replaceAll("--> statement-breakpoint",""));
 const DB={prepare(query){return{bind(...vals){return{async run(){return {meta:{changes:Number(sql.prepare(query).run(...vals).changes)}}},async first(){return sql.prepare(query).get(...vals)||null},async all(){return {results:sql.prepare(query).all(...vals)}}}}}}};
 const env={DB,LLM_OWNER_UID:"live-test",LLM_ENDPOINT:"https://api.siliconflow.cn/v1/chat/completions",LLM_API_KEY:key.trim(),LLM_MODEL:"deepseek-ai/DeepSeek-V4.1-Flash",LLM_PROVIDER:"SiliconFlow"};
 const call=async(path,body)=>{const r=await route(new Request("https://test.example"+path,{headers:{"oai-authenticated-user-id":"live-test",...(body?{"origin":"https://test.example","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{})}),env);let j=await r.json();if(!r.ok)throw Error("HTTP "+r.status+": "+j.error);return j};
 try {let j=await call("/api/state");j=await call("/api/action",{revision:j.revision,type:"aiStep"});console.log(JSON.stringify({step:"success",model:j.world.lastDecision.model,source:j.world.lastDecision.source,time:j.world.minute,npcs:j.world.npcs.map(n=>({name:n.name,location:n.location,action:n.action,goal:n.goal})),usage:j.usage}));let n=j.world.npcs[0];j=await call("/api/action",{revision:j.revision,type:"move",x:n.x,y:n.y});j=await call("/api/action",{revision:j.revision,type:"chat",npc:n.id,mode:"ai",message:"你好，今天想做什么？"});console.log(JSON.stringify({chat:"success",model:j.model.model,reply:j.reply,usage:j.usage,memory:j.world.npcs[0].memory.length}));}catch(e){console.log(JSON.stringify({ok:false,reason:e.message}));process.exitCode=1}
});
