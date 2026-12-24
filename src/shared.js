// A distinct shared town, never derived from any private towns row.
// Shared residents/events are public to participants; their own positions, quests,
// conversations, relationships and player memories are stored independently.
const PUBLIC_STEP_MS=7000, PLANNING_LEASE_MS=40000, PERSONAL_EVENT_BASE=1000000000;
function freshSharedWorld(){
 const w=initialWorld();delete w.player;delete w.quest;
 for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 return w;
}
function freshPublicPlayer(){
 const fresh=initialWorld(),publicId=crypto.randomUUID();
 return {player:{...fresh.player,name:"旅人 "+publicId.slice(0,4).toUpperCase(),publicId},quest:fresh.quest,seq:PERSONAL_EVENT_BASE,events:[],npcDetails:{}};
}
async function getShared(db){
 let row=await db.prepare("SELECT revision,state_json,last_step_ms,lease_until_ms,lease_token FROM public_worlds WHERE id=?").bind(1).first();
 if(!row){await db.prepare("INSERT OR IGNORE INTO public_worlds(id,revision,state_json) VALUES(1,0,?)").bind(JSON.stringify(freshSharedWorld())).run();row=await db.prepare("SELECT revision,state_json,last_step_ms,lease_until_ms,lease_token FROM public_worlds WHERE id=?").bind(1).first()}
 return {...row,world:JSON.parse(row.state_json)};
}
async function getPublicPlayer(db,uid){
 let row=await db.prepare("SELECT revision,state_json,active_at_ms FROM public_players WHERE user_id=?").bind(uid).first();
 if(!row){await db.prepare("INSERT OR IGNORE INTO public_players(user_id,revision,state_json,active_at_ms) VALUES(?,0,?,?)").bind(uid,JSON.stringify(freshPublicPlayer()),Date.now()).run();row=await db.prepare("SELECT revision,state_json,active_at_ms FROM public_players WHERE user_id=?").bind(uid).first()}
 return {...row,personal:JSON.parse(row.state_json)};
}
function playerView(shared,p,includeSharedEvents=true){
 const w={...shared,player:{...p.player},quest:{...p.quest},seq:p.seq};
 w.npcs=shared.npcs.map(n=>{const d=p.npcDetails[n.id]||{};return {...n,relationships:{...n.relationships,player:d.relationship||0},chat:(d.chat||[]).slice(),memory:[...n.memory,...(d.memory||[])].sort((a,b)=>a.at-b.at||a.eventId-b.eventId).slice(-80)}});
 w.events=includeSharedEvents?[...shared.events,...p.events].sort((a,b)=>a.at-b.at||a.id-b.id).slice(-100):p.events.slice();
 return w;
}
function extractPersonal(w){
 const npcDetails={};
 for(const n of w.npcs){const memory=n.memory.filter(m=>m.eventId>=PERSONAL_EVENT_BASE).slice(-40),chat=n.chat.slice(-40),relationship=n.relationships.player||0;if(memory.length||chat.length||relationship)npcDetails[n.id]={memory,chat,relationship}}
 return {player:w.player,quest:w.quest,seq:w.seq,events:w.events.filter(e=>e.id>=PERSONAL_EVENT_BASE).slice(-100),npcDetails};
}
async function touchPublicPlayer(db,uid,prior){
 if(Date.now()-prior.active_at_ms>=15000)await db.prepare("UPDATE public_players SET active_at_ms=? WHERE user_id=? AND active_at_ms<=?").bind(Date.now(),uid,Date.now()-15000).run();
}
async function otherVisitors(db,uid){
 const r=await db.prepare("SELECT state_json FROM public_players WHERE user_id<>? AND active_at_ms>=? ORDER BY active_at_ms DESC LIMIT 24").bind(uid,Date.now()-90000).all();
 return (r.results||[]).flatMap(row=>{try{const p=JSON.parse(row.state_json).player;if(!p.publicId||!mapPassable(p.x,p.y))return [];return [{id:"remote-"+p.publicId,name:p.name,x:p.x,y:p.y,role:"其他玩家"}]}catch{return []}});
}
async function publicResponse(env,uid,extra={}){
 const db=env.DB,row=await getShared(db),p=await getPublicPlayer(db,uid);await touchPublicPlayer(db,uid,p);
 const world=playerView(row.world,p.personal);world.visitors=await otherVisitors(db,uid);
 return {world,revision:row.revision,playerRevision:p.revision,worldMode:"public",model:await modelDetails(env,uid,"public"),...extra};
}
async function savePublicPlayer(db,uid,rev,p){
 const result=await db.prepare("UPDATE public_players SET revision=revision+1,state_json=?,active_at_ms=? WHERE user_id=? AND revision=?").bind(JSON.stringify(p),Date.now(),uid,rev).run();
 if(result.meta.changes!==1)throw Object.assign(Error("你的存档刚在另一个窗口变化，请重新同步。"),{status:409});
}
async function publicAction(env,uid,body){
 const db=env.DB,type=body.type;if(!db)throw Object.assign(Error("数据库尚未配置"),{status:503});
 if(type==="aiStep"||type==="chat"&&body.mode!=="rule")requireModel(env,uid,"public");
 const row=await getShared(db),p=await getPublicPlayer(db,uid),now=Date.now();
 // World operations have their own revision and server-side clock. Other players'
 // ordinary movements never invalidate the NPC simulation or consume a model call.
 if(type==="ruleStep"||type==="aiStep"||type==="create"){
  if(body.revision!==row.revision){
   if(type!=="create")return publicResponse(env,uid,{skipped:"共享小镇已由其他玩家推进。"});
   throw Object.assign(Error("共享小镇刚刚变化，请重试。"),{status:409});
  }
  if(row.lease_until_ms>now){if(type==="create")throw Object.assign(Error("小镇正在等待 AI 计划，请稍后。"),{status:409});return publicResponse(env,uid,{skipped:"另一位玩家正在推进 AI 生活。"})}
  const w=row.world;
  if(type==="create"){
   createNPC(w,body);
   const wr=await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1 AND revision=? AND lease_until_ms<=?").bind(JSON.stringify(w),row.revision,now).run();
   if(wr.meta.changes!==1)throw Object.assign(Error("共享小镇刚刚变化，请重试。"),{status:409});
   return publicResponse(env,uid);
  }
  if(type==="ruleStep"){
   if(now-row.last_step_ms<PUBLIC_STEP_MS)return publicResponse(env,uid,{skipped:"共享小镇每 7 秒最多推进一次。"});
   advance(w,rulesDecisions(w),"rule");
   const wr=await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=?,last_step_ms=? WHERE id=1 AND revision=? AND last_step_ms<=? AND lease_until_ms<=?").bind(JSON.stringify(w),now,row.revision,now-PUBLIC_STEP_MS,now).run();
   return publicResponse(env,uid,wr.meta.changes===1?{}:{skipped:"共享小镇已被其他玩家推进。"});
  }
  // Lease protects the world from duplicate simultaneous paid plans across players.
  const token=crypto.randomUUID(),lease=await db.prepare("UPDATE public_worlds SET lease_token=?,lease_until_ms=? WHERE id=1 AND revision=? AND lease_until_ms<=?").bind(token,now+PLANNING_LEASE_MS,row.revision,now).run();
  if(lease.meta.changes!==1)return publicResponse(env,uid,{skipped:"另一位玩家已经在规划。"});
  try{
   await reserve(env,uid);
   const m=await complete(env,NPC_SYSTEM,context({...w,quest:{title:"公共小镇",status:"available"}}),1000,true);
   const {decisions,fallbackIds}=mergeModelDecisions(w,m.parsed);
   advance(w,decisions,fallbackIds.length===w.npcs.length?"rule":"ai",m.parsed?.exchange,fallbackIds);
   w.lastDecision.model=m.model;w.lastDecision.fallbackCount=fallbackIds.length;
   const saved=await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=?,last_step_ms=?,lease_token=NULL,lease_until_ms=0 WHERE id=1 AND revision=? AND lease_token=?").bind(JSON.stringify(w),Date.now(),row.revision,token).run();
   if(saved.meta.changes!==1)throw Object.assign(Error("共享世界已变化，未覆盖其他玩家的状态。"),{status:409});
   return publicResponse(env,uid,{usage:m.usage,fallbackCount:fallbackIds.length});
  }finally{await db.prepare("UPDATE public_worlds SET lease_token=NULL,lease_until_ms=0 WHERE id=1 AND lease_token=?").bind(token).run()}
 }
 // Personal activities read the current public NPC positions but write only this player's data.
 if(body.playerRevision!==p.revision)throw Object.assign(Error("你的存档已变化，请重新同步。"),{status:409});
 const w=playerView(row.world,p.personal,false);let extra={};
 if(type==="move")extra.path=movePlayer(w,body);
 else if(type==="movePath"){extra.path=movePlayerPath(w,body);extra.keyboard=true}
 else if(type==="quest")questAction(w,body.npc);
 else if(type==="chat"){
  const n=w.npcs.find(n=>n.id===body.npc);if(!n||!near(w,n))throw Error("请先走到居民附近");
  const q=sText(body.message,400);if(!q)throw Error("请填写消息");
  if(body.mode==="rule")extra.reply=recordChat(w,n,ruleReply(w,n,q),q,"rule");
  else{await reserve(env,uid);const m=await complete(env,CHAT_SYSTEM,{resident:compactNPC(n,w),player:w.player.name,question:q,relevantMemories:retrieve(n,q),previousChat:n.chat.slice(-6),quest:w.quest,world:row.world.events.slice(-8).map(e=>({kind:e.kind,text:e.text})),location:n.destination?"前往"+PLACES[n.destination].name+"的街道":PLACES[n.location].name,time:clockDisplay(w.minute)},240);extra.reply=recordChat(w,n,m.parsed,q,"ai");extra.usage=m.usage;extra.model=m.model}
 }else throw Error("未知操作");
 await savePublicPlayer(db,uid,p.revision,extractPersonal(w));
 return publicResponse(env,uid,extra);
}
