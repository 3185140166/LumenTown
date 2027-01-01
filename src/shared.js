// A distinct shared town, never derived from any private towns row.
// Shared residents/events are public to participants; their own positions, quests,
// conversations, relationships and player memories are stored independently.
const PUBLIC_STEP_MS=7000, PLANNING_LEASE_MS=40000, PLAN_INTERVAL_MS=120000, PERSONAL_EVENT_BASE=MEMORY_PERSONAL_EVENT_BASE, PRESENCE_TTL_MS=30000, HEARTBEAT_MS=10000;
const PLAYER_STYLES=[["#e7c98d","#a77945"],["#a8d7bb","#4e8d72"],["#b8b8f2","#7564b3"],["#f0aebf","#af627c"],["#93c8e8","#436f9e"],["#e7bb99","#b26743"]];
function playerStyle(p){return Number.isInteger(p.style)&&p.style>=0&&p.style<PLAYER_STYLES.length?p.style:parseInt((p.publicId||"0").slice(0,2),16)%PLAYER_STYLES.length||0}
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
 const read=()=>db.prepare("SELECT revision,state_json,last_step_ms,last_plan_ms,lease_until_ms,lease_token FROM public_worlds WHERE id=?").bind(1).first();
 for(let retry=0;retry<8;retry++){
  const row=await read();
  if(!row){await db.prepare("INSERT OR IGNORE INTO public_worlds(id,revision,state_json) VALUES(1,0,?)").bind(JSON.stringify(freshSharedWorld())).run();continue}
  const world=JSON.parse(row.state_json);if(!migrateWorld(world))return {...row,world};
  // A lazy migration competes with ordinary shared writes using the same
  // revision; read the winner again and preserve all planner/step clocks.
  await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1 AND revision=?").bind(JSON.stringify(world),row.revision).run();
 }
 throw Object.assign(Error("公共小镇正在升级，请稍后同步。"),{status:409});
}
async function getPublicPlayer(db,uid){
 let row=await db.prepare("SELECT revision,state_json,active_at_ms FROM public_players WHERE user_id=?").bind(uid).first();
 if(!row){await db.prepare("INSERT OR IGNORE INTO public_players(user_id,revision,state_json,active_at_ms) VALUES(?,0,?,?)").bind(uid,JSON.stringify(freshPublicPlayer()),Date.now()).run();row=await db.prepare("SELECT revision,state_json,active_at_ms FROM public_players WHERE user_id=?").bind(uid).first()}
 return {...row,personal:JSON.parse(row.state_json)};
}
// Shared daily event: bounded pseudonymous contributors; never expose the list.
const LANTERN_GOAL=3;
function lanternView(shared,publicId){
 const day=Math.floor(shared.minute/1440),record=shared.lanternContributors;
 const ids=record?.day===day&&Array.isArray(record.ids)?[...new Set(record.ids)].slice(0,LANTERN_GOAL):[];
 return {day,count:ids.length,goal:LANTERN_GOAL,joined:ids.includes(publicId),complete:ids.length===LANTERN_GOAL};
}
async function lightLantern(env,uid,body){
 const db=env.DB;
 for(let retry=0;retry<5;retry++){
  const row=await getShared(db),p=await getPublicPlayer(db,uid),w=row.world,me=p.personal.player,v=lanternView(w,me.publicId);
  if(body.day!==v.day)throw Object.assign(Error("活动已刷新，请查看今日星灯。"),{status:409});
  if(v.joined||v.complete)return publicResponse(env,uid,{receipt:v.joined?"你今天已经点亮了星灯。":"今日星灯已全部点亮！"});
  if(distance(me,PLACES.plaza)>3)throw Error("请先走到星灯广场附近。");
  const ids=v.count?w.lanternContributors.ids.slice(0,LANTERN_GOAL):[];
  w.lanternContributors={day:v.day,ids:[...ids,me.publicId]};
  if(v.count+1===LANTERN_GOAL)event(w,"festival","三位旅人齐心点亮了星灯广场！今日星灯活动圆满完成。");
  // Ensure the position checked belongs to the same personal revision at commit time.
  const result=await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1 AND revision=? AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=?)").bind(JSON.stringify(w),row.revision,uid,p.revision).run();
  if(result.meta.changes===1)return publicResponse(env,uid,{receipt:v.count+1===LANTERN_GOAL?"星灯全部点亮，合作成功！":"你点亮了一盏星灯！"});
 }
 throw Object.assign(Error("小镇正在同步，请再试一次。"),{status:409});
}
// Public patrol board: only an actually completed personal patrol can count.
// The bounded contributor list stays server-side; other travelers see only
// aggregate progress. Reporting is optional and awards no extra resources.
const PATROL_REPORT_GOAL=2;
function patrolReportIds(shared){
 const day=Math.floor(shared.minute/1440),r=shared.patrolReportRecord;
 return r?.day===day&&Array.isArray(r.ids)?[...new Set(r.ids.filter(id=>typeof id==="string"&&id.trim()))].slice(0,PATROL_REPORT_GOAL):[];
}
function patrolReportView(shared,w){
 const day=Math.floor(shared.minute/1440),ids=patrolReportIds(shared),q=w.player?.adventure?.dailyPatrol?.completionEventId?adventureDailyPatrolView(w):null,joined=ids.includes(w.player.publicId);
 const qualified=q?.status==="complete"&&q.day===day&&Math.floor(q.record.completedAt/1440)===day;
 const source=patrolReportSource(shared);
 const readers=source?shared.npcs.filter(n=>n.memory?.some(m=>patrolReportMemory(m)&&m.reportEventId===source.id)).map(n=>({id:n.id,name:n.name})):[];
 const relays=source?patrolNoticeShareView(shared).filter(r=>r.reportId===source.id):[];
 return {day,count:ids.length,goal:PATROL_REPORT_GOAL,complete:ids.length===PATROL_REPORT_GOAL,joined,qualified:!!qualified,near:landmarkNear(w.player,"plaza"),readers,relays};
}
function patrolReportAction(w,body,shared){
 if(shared===w||!w.player?.publicId||body.operation!=="report")throw Error("仅公共小镇可以提交巡护。");
 const v=patrolReportView(shared,w);
 if(body.day!==v.day)throw Object.assign(Error("今日巡护公告已刷新，请重新同步。"),{status:409});
 if(v.joined||v.complete)throw Error("今日已提交或共同目标已完成。");
 if(!v.qualified)throw Error("请先完成今日个人巡护，并向负责居民交付。");
 if(!v.near)throw Error("请实际走到星灯广场3个合法格内。");
 const ids=[...patrolReportIds(shared),w.player.publicId];
 shared.patrolReportRecord={day:v.day,ids};
 const own=event(w,"adventure","我将今日已完成的野外巡护匿名登记到星灯广场公告。");
 Object.assign(own,{eventType:"patrolReportReceipt",day:v.day,placeId:"plaza"});
 if(ids.length===PATROL_REPORT_GOAL){
  const e=event(shared,"festival",PATROL_REPORT_COMPLETED_TEXT);
  Object.assign(e,{eventType:"publicPatrolReportCompleted",day:v.day,placeId:"plaza",participantsCount:PATROL_REPORT_GOAL});
  Object.assign(shared.patrolReportRecord,{completedEventId:e.id,completedAt:e.at});
 }
 return ids.length===PATROL_REPORT_GOAL?"巡护登记完成，共同目标已集齐！":"巡护已匿名登记，等待另一位旅人的真实巡护。";
}
// Unlike the asynchronous plaza lamps, this daily outing requires two
// distinct live travelers to consent while actually standing together.
const SCENIC_PAIR_PLACES=Object.freeze(["pond","park","forest"]),SCENIC_PAIR_TTL=60000;
// Keep the last 28 completed town outings, with participant IDs server-only.
// A legacy current record can be recovered only from its exact retained event.
function scenicAlbumHistory(shared){
 const out=[],days=new Set(),events=new Set(),current=shared.scenicPairRecord,day=Math.floor(shared.minute/1440);
 const oldEvent=shared.events?.find(e=>e.id===current?.eventId&&e.eventType==="scenicPairCompleted"&&e.day===current.day&&e.placeId===current.placeId&&e.participantsCount===2);
 const currentComplete=current&&Array.isArray(current.completedIds)?{...current,at:current.at??oldEvent?.at}:null;
 for(const r of [currentComplete,...(Array.isArray(shared.scenicAlbumRecords)?shared.scenicAlbumRecords:[])].filter(Boolean).sort((a,b)=>b.day-a.day||b.eventId-a.eventId)){
  if(!Number.isSafeInteger(r.day)||r.day<0||r.day>day||r.placeId!==SCENIC_PAIR_PLACES[r.day%SCENIC_PAIR_PLACES.length]||
   !Number.isSafeInteger(r.at)||r.at<0||r.at>shared.minute||Math.floor(r.at/1440)!==r.day||
   !Number.isSafeInteger(r.eventId)||r.eventId<1||r.eventId>shared.seq||r.eventId>=PERSONAL_EVENT_BASE||
   !Array.isArray(r.completedIds)||r.completedIds.length!==2||new Set(r.completedIds).size!==2||r.completedIds.some(id=>typeof id!=="string"||!id.trim())||
   days.has(r.day)||events.has(r.eventId))continue;
  days.add(r.day);events.add(r.eventId);out.push({day:r.day,placeId:r.placeId,at:r.at,eventId:r.eventId,completedIds:r.completedIds.slice()});if(out.length===28)break;
 }
 return out;
}
function scenicAlbumView(shared,publicId){
 const history=scenicAlbumHistory(shared).filter(r=>r.completedIds.includes(publicId)).map(({day,placeId,at,eventId})=>({day,placeId,at,eventId}));
 return {history,stamps:SCENIC_PAIR_PLACES.map(placeId=>({placeId,count:history.filter(r=>r.placeId===placeId).length})),count:history.length,limit:28};
}
function scenicPairView(shared,publicId,now=Date.now()){
 const day=Math.floor(shared.minute/1440),placeId=SCENIC_PAIR_PLACES[day%SCENIC_PAIR_PLACES.length],r=shared.scenicPairRecord;
 const valid=r?.day===day&&r.placeId===placeId;
 const complete=valid&&Array.isArray(r.completedIds)&&r.completedIds.length===2&&new Set(r.completedIds).size===2&&Number.isSafeInteger(r.eventId)&&r.eventId>0;
 const pending=valid&&!complete&&typeof r.waitingId==="string"&&typeof r.token==="string"&&Number.isSafeInteger(r.expiresAt)&&r.expiresAt>now;
 return {day,placeId,album:scenicAlbumView(shared,publicId),count:complete?2:pending?1:0,complete:!!complete,joined:!!complete&&r.completedIds.includes(publicId),waitingMine:!!pending&&r.waitingId===publicId,...(pending?{token:r.token,expiresAt:r.expiresAt,remainingMs:r.expiresAt-now}:{}),...(complete?{eventId:r.eventId}:{})};
}
function scenicPairNear(p,placeId){return landmarkNear(p,placeId)}
// Shortest legal path to the intersection of the scenic landmark's and
// registered traveler's interaction radii. No identity/position is projected.
function scenicMeetupPath(from,peer,placeId){
 if(!mapPassable(from?.x,from?.y)||!scenicPairNear(peer,placeId))return null;
 const key=p=>p.x+","+p.y,dirs=[[1,0],[-1,0],[0,1],[0,-1]],cells=[{x:peer.x,y:peer.y,d:0}],local=new Set([key(peer)]),targets=new Set();
 for(let i=0;i<cells.length;i++){
  const p=cells[i];if(scenicPairNear(p,placeId))targets.add(key(p));if(p.d>=3)continue;
  for(const [dx,dy] of dirs){const n={x:p.x+dx,y:p.y+dy,d:p.d+1},k=key(n);if(mapPassable(n.x,n.y)&&!local.has(k)){local.add(k);cells.push(n)}}
 }
 const queue=[{x:from.x,y:from.y,path:[]}],seen=new Set([key(from)]);
 for(let i=0;i<queue.length;i++){
  const p=queue[i];if(targets.has(key(p)))return p.path;
  for(const [dx,dy] of dirs){const n={x:p.x+dx,y:p.y+dy},k=key(n);if(mapPassable(n.x,n.y)&&!seen.has(k)){seen.add(k);queue.push({...n,path:[...p.path,n]})}}
 }
 return null;
}
async function scenicWaitingPeer(db,uid,waitingId,now){
 return db.prepare("SELECT user_id,revision,active_at_ms,json_extract(state_json,'$.player.x') AS x,json_extract(state_json,'$.player.y') AS y FROM public_players WHERE user_id<>? AND json_extract(state_json,'$.player.publicId')=? AND active_at_ms>=? LIMIT 1").bind(uid,waitingId,now-PRESENCE_TTL_MS).first();
}
async function scenicMeetupStatus(db,uid,shared,me,v,now){
 if(v.count!==1||v.complete)return null;
 if(v.waitingMine)return {state:scenicPairNear(me,v.placeId)?"waiting":"return"};
 const peer=await scenicWaitingPeer(db,uid,shared.scenicPairRecord.waitingId,now),path=scenicMeetupPath(me,peer,v.placeId);
 return path===null?{state:"unavailable"}:{state:path.length?"approach":"ready",steps:path.length};
}
function moveApproachPersonal(p,w,end){
 const projection={...p.personal,minute:w.minute};
 const path=movePlayer(projection,end);
 p.personal.seq=projection.seq;p.personal.events=projection.events;
 return path;
}
async function scenicPairAction(env,uid,body){
 const db=env.DB,row=await getShared(db),p=await getPublicPlayer(db,uid),w=row.world,me=p.personal.player,now=Date.now(),v=scenicPairView(w,me.publicId,now),op=body.operation;
 const conflict=message=>Object.assign(Error(message),{status:409});
 if(body.day!==v.day||body.playerRevision!==p.revision)throw conflict("小镇活动或你的角色状态已变化，请重新同步。");
 if(!["start","confirm","cancel","approach"].includes(op))throw Error("无效同行操作。");
 if(v.complete)throw Error("今日双人观景已完成。");
 let receipt,peer=null;
 if(op==="approach"){
  if(v.count!==1||v.waitingMine||body.token!==v.token)throw conflict("当前没有有效的另一位旅人登记，请重新同步。");
  peer=await scenicWaitingPeer(db,uid,w.scenicPairRecord.waitingId,now);
  const path=scenicMeetupPath(me,peer,v.placeId);
  if(path===null)throw conflict("等待旅人已离开现场或不再在线，请重新同步。");
  if(!path.length)return publicResponse(env,uid,{receipt:"已走到符合双人观景条件的位置，请另外点击确认。",path:[]});
  const end=path.at(-1),actualPath=moveApproachPersonal(p,w,end);
  if(v.expiresAt<=Date.now())throw conflict("当前登记已过期，请重新同步。");
  const result=await db.prepare("UPDATE public_players SET revision=revision+1,state_json=?,active_at_ms=? WHERE user_id=? AND revision=? AND EXISTS(SELECT 1 FROM public_worlds WHERE id=1 AND revision=?) AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=? AND active_at_ms>=?)").bind(JSON.stringify(p.personal),Date.now(),uid,p.revision,row.revision,peer.user_id,peer.revision,now-PRESENCE_TTL_MS).run();
  if(result.meta.changes!==1)throw conflict("小镇或等待旅人的位置已变化，请重新同步。");
  return publicResponse(env,uid,{receipt:"已按等待旅人最新位置规划步行路线，抵达后请单独确认共同观景。",path:actualPath});
 }
 if(op==="cancel"){
  if(!v.waitingMine||body.token!==v.token)throw conflict("当前没有你的等待登记。");
  delete w.scenicPairRecord;receipt="已取消同行等待。";
 }else{
  if(!scenicPairNear(me,v.placeId))throw Error("请实际走到今日观景点3个可通行格内。");
  if(op==="start"){
   if(v.count)throw conflict("已有等待中的旅人，请同步后选择确认。");
   w.scenicAlbumRecords=scenicAlbumHistory(w);
   w.scenicPairRecord={day:v.day,placeId:v.placeId,waitingId:me.publicId,token:crypto.randomUUID(),expiresAt:now+SCENIC_PAIR_TTL};
   receipt="已登记同行意愿，等待另一位在线旅人实际走近并确认（60秒）。";
  }else{
   if(v.count!==1||body.token!==v.token||v.waitingMine)throw conflict("需要另一位旅人的有效同行登记，请重新同步。");
   const waitingId=w.scenicPairRecord.waitingId;
   peer=await scenicWaitingPeer(db,uid,waitingId,now);
   if(!peer||!scenicPairNear(peer,v.placeId))throw conflict("等待旅人已离开现场或不再在线，请等待登记过期或取消。");
   const path=Math.abs(peer.x-me.x)+Math.abs(peer.y-me.y)<=3?mapRoute(me,peer):null;
   if(!path||path.length>3)throw Error("请实际走近等待旅人，双方相距不超过3个可通行格。");
   const e=event(w,"festival","两位旅人共同在"+PLACES[v.placeId].name+"实地观景，留下今日同行纪念。");
   Object.assign(e,{eventType:"scenicPairCompleted",placeId:v.placeId,day:v.day,participantsCount:2});
   w.scenicPairRecord={day:v.day,placeId:v.placeId,completedIds:[waitingId,me.publicId],eventId:e.id,at:e.at};w.scenicAlbumRecords=scenicAlbumHistory(w);receipt="双人观景成功！两位旅行者已共同留下今日同行纪念。";
  }
 }
 const extra=peer?" AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=? AND active_at_ms>=?)":"";
 const result=await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1 AND revision=? AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=?)"+extra)
  .bind(JSON.stringify(w),row.revision,uid,p.revision,...(peer?[peer.user_id,peer.revision,now-PRESENCE_TTL_MS]:[])).run();
 if(result.meta.changes!==1)throw conflict("小镇或参与旅人的位置刚刚变化，请同步后重试。");
 return publicResponse(env,uid,{receipt});
}
// Two *different* online traveler's positions are checked at distant stations.
// Server-only participant IDs never pass the public projection.
const TOWER_SIGNAL_TTL=120000,TOWER_SIGNAL_CAP=14;
function towerSignalHistory(w){
 const result=[],days=new Set(),ids=new Set();
 for(const r of (Array.isArray(w.towerSignalRecords)?w.towerSignalRecords:[]).slice().sort((a,b)=>b?.day-a?.day||b?.eventId-a?.eventId)){
  if(!r||!Number.isSafeInteger(r.day)||r.day<0||r.day>Math.floor(w.minute/1440)||!Number.isSafeInteger(r.at)||Math.floor(r.at/1440)!==r.day||r.at>w.minute||!Number.isInteger(r.pattern)||!TOWER_SIGNAL_PATTERNS[r.pattern]||!Number.isSafeInteger(r.eventId)||r.eventId<=0||r.eventId>w.seq||r.eventId>=PERSONAL_EVENT_BASE||!Array.isArray(r.completedIds)||r.completedIds.length!==2||new Set(r.completedIds).size!==2||r.completedIds.some(id=>typeof id!=="string"||!id.trim())||days.has(r.day)||ids.has(r.eventId))continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.eventType!=="towerSignalCompleted"||e.at!==r.at||e.day!==r.day||e.pattern!==r.pattern||e.participantsCount!==2))continue;
  result.push({day:r.day,at:r.at,pattern:r.pattern,eventId:r.eventId,completedIds:r.completedIds.slice()});days.add(r.day);ids.add(r.eventId);if(result.length===TOWER_SIGNAL_CAP)break;
 }
 return result;
}
function towerSignalView(w,player,now=Date.now()){
 const day=Math.floor(w.minute/1440),rows=towerSignalHistory(w),done=rows.find(r=>r.day===day),r=w.towerSignalPending;
 const valid=!done&&r?.day===day&&typeof r.waitingId==="string"&&typeof r.token==="string"&&Number.isSafeInteger(r.expiresAt)&&r.expiresAt>now&&Number.isInteger(r.pattern)&&!!TOWER_SIGNAL_PATTERNS[r.pattern];
 return {day,complete:!!done,joined:!!done&&done.completedIds.includes(player.publicId),count:done?2:valid?1:0,nearSend:landmarkNear(player,"lighthouse"),nearReply:landmarkNear(player,"observatory"),history:rows.filter(r=>r.completedIds.includes(player.publicId)).map(({day,at,pattern,eventId})=>({day,at,pattern,eventId})),...(done?{pattern:done.pattern,eventId:done.eventId}:valid?{pattern:r.pattern,token:r.token,waitingMine:r.waitingId===player.publicId,remainingMs:r.expiresAt-now}:{}),ready:false};
}
async function towerSignalAction(env,uid,body){
 const db=env.DB,row=await getShared(db),p=await getPublicPlayer(db,uid),w=row.world,me=p.personal.player,now=Date.now(),v=towerSignalView(w,me,now),op=body.operation;
 const conflict=msg=>Object.assign(Error(msg),{status:409});
 if(body.day!==v.day||body.playerRevision!==p.revision)throw conflict("当前游戏日或你的角色位置已变化，请重新同步。");
 if(!["send","reply","cancel"].includes(op))throw Error("未知灯语操作。");
 if(v.complete)throw Error("今日双站灯语已经完成。");
 let peer=null,receipt;
 if(op==="cancel"){
  if(v.count!==1||!v.waitingMine||body.token!==v.token)throw conflict("没有你的有效灯语登记。");
  delete w.towerSignalPending;receipt="已取消灯塔信号。";
 }else if(op==="send"){
  if(!v.nearSend)throw Error("请先实际走到星潮灯塔3个合法通行格内。");
  if(v.count)throw conflict("今日已有等待中的信号，请先同步。");
  if(!Number.isInteger(body.pattern)||!TOWER_SIGNAL_PATTERNS[body.pattern])throw Error("无效灯语。");
  w.towerSignalRecords=towerSignalHistory(w);w.towerSignalPending={day:v.day,pattern:body.pattern,waitingId:me.publicId,token:crypto.randomUUID(),expiresAt:now+TOWER_SIGNAL_TTL};
  receipt="灯语已发出！请在灯塔附近等候另一位旅人在观星台回读（120秒）。";
 }else{
  if(!v.nearReply)throw Error("请先实际走到观星台3个合法通行格内。");
  if(v.count!==1||v.waitingMine||body.token!==v.token)throw conflict("需要另一位旅人的有效灯语登记，请重新同步。");
  if(body.pattern!==v.pattern)throw Error("回读顺序不对，请将三盏灯从右往左读取再试。");
  peer=await scenicWaitingPeer(db,uid,w.towerSignalPending.waitingId,now);
  if(!peer||!landmarkNear(peer,"lighthouse"))throw conflict("灯塔发信旅人已离开或不在线，请等待有效信号。");
  if(w.towerSignalPending.expiresAt<=Date.now())throw conflict("灯语已过期，请重新同步。");
  const e=event(w,"festival","两位旅人分别在星潮灯塔和观星台发信、反向回读，完成今日双站灯语。");
  Object.assign(e,{eventType:"towerSignalCompleted",day:v.day,pattern:v.pattern,participantsCount:2,placeId:"observatory"});
  w.towerSignalRecords=[{day:v.day,at:e.at,pattern:v.pattern,eventId:e.id,completedIds:[w.towerSignalPending.waitingId,me.publicId]},...towerSignalHistory(w)].slice(0,TOWER_SIGNAL_CAP);delete w.towerSignalPending;
  receipt="双站灯语成功！双方留下今天的远距联络纪念。";
 }
 const extra=peer?" AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=? AND active_at_ms>=?)":"";
 const result=await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1 AND revision=? AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=?)"+extra).bind(JSON.stringify(w),row.revision,uid,p.revision,...(peer?[peer.user_id,peer.revision,Date.now()-PRESENCE_TTL_MS]:[])).run();
 if(result.meta.changes!==1)throw conflict("小镇或旅人位置刚刚变化，请同步重试。");
 return publicResponse(env,uid,{receipt});
}
// A physical postal relay, not a parcel or inventory item. The server checks
// every checkpoint and both live travelers at the actual handoff.
const POST_RELAY_TTL=180000,POST_RELAY_OFFER_TTL=90000,POST_RELAY_CAP=14;
function postRelayStamp(w,p,placeId){return {at:w.minute,placeId,x:p.x,y:p.y}}
function postRelayStampValid(w,s,day,placeId){
 return !!s&&s.placeId===placeId&&Number.isSafeInteger(s.at)&&s.at<=w.minute&&Math.floor(s.at/1440)===day&&landmarkNear(s,placeId);
}
function postRelayHistory(w){
 const out=[],days=new Set(),ids=new Set(),day=Math.floor(w.minute/1440);
 for(const r of (Array.isArray(w.postRelayRecords)?w.postRelayRecords:[]).slice().sort((a,b)=>b?.day-a?.day||b?.eventId-a?.eventId)){
  if(!r||!Number.isSafeInteger(r.day)||r.day<0||r.day>day||!Number.isSafeInteger(r.eventId)||r.eventId<=0||r.eventId>w.seq||r.eventId>=PERSONAL_EVENT_BASE||days.has(r.day)||ids.has(r.eventId)||
   !Array.isArray(r.completedIds)||r.completedIds.length!==2||new Set(r.completedIds).size!==2||r.completedIds.some(id=>typeof id!=="string"||!id.trim())||
   !postRelayStampValid(w,r.start,r.day,"postoffice")||!postRelayStampValid(w,r.offer,r.day,"plaza")||!postRelayStampValid(w,r.handoff,r.day,"plaza")||!postRelayStampValid(w,r.handoffFrom,r.day,"plaza")||r.handoffFrom.at!==r.handoff.at||!postRelayNear(r.handoffFrom,r.handoff)||!postRelayStampValid(w,r.finish,r.day,"lighthouse")||
   r.start.at>r.offer.at||r.offer.at>r.handoff.at||r.handoff.at>r.finish.at||r.at!==r.finish.at)continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.eventType!=="postRelayCompleted"||e.at!==r.at||e.day!==r.day||e.placeId!=="lighthouse"||e.participantsCount!==2||e.startAt!==r.start.at||e.handoffAt!==r.handoff.at))continue;
  out.push({...r,completedIds:r.completedIds.slice()});days.add(r.day);ids.add(r.eventId);if(out.length===POST_RELAY_CAP)break;
 }
 return out;
}
function postRelayPending(w,now){
 const r=w.postRelayRecord,day=Math.floor(w.minute/1440);
 if(!r||r.day!==day||!["carry","offer","deliver"].includes(r.phase)||typeof r.firstId!=="string"||!r.firstId||typeof r.token!=="string"||!r.token||
  !Number.isSafeInteger(r.expiresAt)||r.expiresAt<=now||r.expiresAt-now>(r.phase==="offer"?POST_RELAY_OFFER_TTL:POST_RELAY_TTL)||
  !postRelayStampValid(w,r.start,day,"postoffice"))return null;
 if(r.phase!=="carry"&&(!postRelayStampValid(w,r.offer,day,"plaza")||r.offer.at<r.start.at))return null;
 if(r.phase==="deliver"&&(typeof r.secondId!=="string"||!r.secondId||r.secondId===r.firstId||!postRelayStampValid(w,r.handoff,day,"plaza")||!postRelayStampValid(w,r.handoffFrom,day,"plaza")||r.handoffFrom.at!==r.handoff.at||!postRelayNear(r.handoffFrom,r.handoff)||r.handoff.at<r.offer.at))return null;
 return r;
}
function postRelayNear(a,b){
 if(!landmarkNear(a,"plaza")||!landmarkNear(b,"plaza")||Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>3)return false;
 const path=mapRoute(a,b);return !!path&&path.length<=3;
}
function postRelayView(w,player,now=Date.now()){
 const day=Math.floor(w.minute/1440),rows=postRelayHistory(w),done=rows.find(r=>r.day===day),r=done||postRelayPending(w,now);
 const summarize=r=>({day:r.day,at:r.at,eventId:r.eventId,startAt:r.start.at,handoffAt:r.handoff.at,role:r.completedIds[0]===player.publicId?"first":"second"});
 const phase=done?"complete":r?.phase||"empty",role=done?(done.completedIds.includes(player.publicId)?summarize(done).role:null):r?.firstId===player.publicId?"first":r?.secondId===player.publicId?"second":null;
 return {day,phase,role,ready:false,nearStart:landmarkNear(player,"postoffice"),nearHandoff:landmarkNear(player,"plaza"),nearFinish:landmarkNear(player,"lighthouse"),
  history:rows.filter(r=>r.completedIds.includes(player.publicId)).map(summarize),
  ...(done?{eventId:done.eventId,startAt:done.start.at,handoffAt:done.handoff.at,finishAt:done.finish.at}:r?{token:r.token,remainingMs:r.expiresAt-now,startAt:r.start.at,...(r.offer?{offerAt:r.offer.at}:{}),...(r.handoff?{handoffAt:r.handoff.at}:{})}:{})};
}
async function postRelayAction(env,uid,body){
 const db=env.DB,row=await getShared(db),p=await getPublicPlayer(db,uid),w=row.world,me=p.personal.player,now=Date.now(),v=postRelayView(w,me,now),op=body.operation;
 const conflict=msg=>Object.assign(Error(msg),{status:409});
 if(body.day!==v.day||body.playerRevision!==p.revision)throw conflict("游戏日或你的角色位置已变化，请重新同步。");
 if(!["start","offer","approach","accept","finish","cancel"].includes(op))throw Error("未知邮袋接力操作。");
 if(v.phase==="complete")throw Error("今日邮袋接力已完成。");
 const r=postRelayPending(w,now);let peer=null,receipt;
 if(op==="start"){
  if(v.phase!=="empty")throw conflict("已有正在传递的邮袋，请重新同步。");
  if(!v.nearStart)throw Error("请先实际到星光邮局3个合法格内领取邮袋。");
  w.postRelayRecords=postRelayHistory(w);w.postRelayRecord={day:v.day,phase:"carry",firstId:me.publicId,start:postRelayStamp(w,me,"postoffice"),token:crypto.randomUUID(),expiresAt:now+POST_RELAY_TTL};
  receipt="邮袋已领取。请亲自走到星灯广场并登记交接。";
 }else{
  if(!r||body.token!==r.token)throw conflict("这次邮袋状态已变化或过期，请重新同步。");
  if(op==="cancel"){
   if(!(v.role==="first"&&["carry","offer"].includes(r.phase)||v.role==="second"&&r.phase==="deliver"))throw conflict("只有当前持袋人可以取消。");
   delete w.postRelayRecord;receipt="已取消本次接力，邮袋返回邮局。";
  }else if(op==="offer"){
   if(r.phase!=="carry"||v.role!=="first")throw conflict("只有领取邮袋的旅人可以登记交接。");
   if(!v.nearHandoff)throw Error("请带邮袋实际走到星灯广场3个合法格内。");
   r.offer=postRelayStamp(w,me,"plaza");r.phase="offer";r.token=crypto.randomUUID();r.expiresAt=now+POST_RELAY_OFFER_TTL;
   receipt="已登记现场交袋，请留在广场，与另一位旅人实际靠近。";
  }else if(op==="approach"){
   if(r.phase!=="offer"||v.role)throw conflict("当前没有另一位旅人的有效交袋登记。");
   peer=await scenicWaitingPeer(db,uid,r.firstId,now);
   const path=scenicMeetupPath(me,peer,"plaza");
   if(path===null||r.expiresAt<=Date.now())throw conflict("持袋旅人已离开现场、离线或登记过期，请重新同步。");
   if(!path.length)return publicResponse(env,uid,{receipt:"已经走近持袋人，请单独确认接袋。",path:[]});
   const actual=moveApproachPersonal(p,w,path.at(-1));
   const result=await db.prepare("UPDATE public_players SET revision=revision+1,state_json=?,active_at_ms=? WHERE user_id=? AND revision=? AND EXISTS(SELECT 1 FROM public_worlds WHERE id=1 AND revision=?) AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=? AND active_at_ms>=?)").bind(JSON.stringify(p.personal),Date.now(),uid,p.revision,row.revision,peer.user_id,peer.revision,Date.now()-PRESENCE_TTL_MS).run();
   if(result.meta.changes!==1)throw conflict("持袋者位置或小镇状态变化，请重新同步。");
   return publicResponse(env,uid,{receipt:"已规划到持袋旅人附近的合法步行路线，抵达后再明确接袋。",path:actual});
  }else if(op==="accept"){
   if(r.phase!=="offer"||v.role)throw conflict("必须由另一位旅人接过邮袋。");
   if(!v.nearHandoff)throw Error("请先实际走到星灯广场。");
   peer=await scenicWaitingPeer(db,uid,r.firstId,now);
   if(!peer||!postRelayNear(me,peer))throw conflict("持袋旅人不在线或未在3个合法步行格内，请重新同步。");
   if(r.expiresAt<=Date.now())throw conflict("交袋登记已过期，请重新同步。");
   // The actual simultaneous handoff, not the earlier offer position.
   r.handoff=postRelayStamp(w,me,"plaza");r.handoffFrom=postRelayStamp(w,peer,"plaza");r.secondId=me.publicId;r.phase="deliver";r.token=crypto.randomUUID();r.expiresAt=now+POST_RELAY_TTL;
   receipt="你已现场接过邮袋。请亲自送到星潮灯塔。";
  }else{
   if(r.phase!=="deliver"||v.role!=="second")throw conflict("只有已接过邮袋的第二位旅人可以送达。");
   if(!v.nearFinish)throw Error("请携带邮袋实际走到星潮灯塔3个合法格内。");
   const finish=postRelayStamp(w,me,"lighthouse"),e=event(w,"festival","两位旅人从星光邮局出发，在星灯广场当面交袋，最终送达星潮灯塔。今日星灯邮袋接力完成！");
   Object.assign(e,{eventType:"postRelayCompleted",day:v.day,placeId:"lighthouse",participantsCount:2,startAt:r.start.at,handoffAt:r.handoff.at});
   w.postRelayRecords=[{day:v.day,at:e.at,eventId:e.id,start:r.start,offer:r.offer,handoff:r.handoff,handoffFrom:r.handoffFrom,finish,completedIds:[r.firstId,r.secondId]},...postRelayHistory(w)].slice(0,POST_RELAY_CAP);
   delete w.postRelayRecord;receipt="邮袋已送达！两位旅人各自获得今日接力纪念。";
  }
 }
 const extra=peer?" AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=? AND active_at_ms>=?)":"";
 const result=await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1 AND revision=? AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=?)"+extra).bind(JSON.stringify(w),row.revision,uid,p.revision,...(peer?[peer.user_id,peer.revision,Date.now()-PRESENCE_TTL_MS]:[])).run();
 if(result.meta.changes!==1)throw conflict("小镇或旅人的位置刚刚变化，请同步重试。");
 return publicResponse(env,uid,{receipt});
}

// One consent-based shared seat memory per town-day. Raw participant IDs,
// waiting seat ID and first sitter's private receipt stay server-only.
const BENCH_PAIR_TTL=60000,BENCH_PAIR_CAP=28;
function benchPairHistory(w){
 const out=[],days=new Set(),ids=new Set();
 for(const r of (Array.isArray(w.benchPairRecords)?w.benchPairRecords:[]).slice().sort((a,b)=>b?.day-a?.day||b?.eventId-a?.eventId)){
  if(!r||!Object.hasOwn(REST_BENCHES,r.bench)||!Number.isSafeInteger(r.day)||r.day<0||r.day>Math.floor(w.minute/1440)||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute||Math.floor(r.at/1440)!==r.day||!Number.isSafeInteger(r.eventId)||r.eventId<1||r.eventId>w.seq||r.eventId>=PERSONAL_EVENT_BASE||!Array.isArray(r.completedIds)||r.completedIds.length!==2||new Set(r.completedIds).size!==2||r.completedIds.some(id=>typeof id!=="string"||!id.trim())||days.has(r.day)||ids.has(r.eventId))continue;
  const e=w.events?.find(e=>e.id===r.eventId);if(e&&(e.eventType!=="benchPairCompleted"||e.benchId!==r.bench||e.day!==r.day||e.at!==r.at||e.participantsCount!==2))continue;
  days.add(r.day);ids.add(r.eventId);out.push({bench:r.bench,day:r.day,at:r.at,eventId:r.eventId,completedIds:r.completedIds.slice()});if(out.length===BENCH_PAIR_CAP)break;
 }
 return out;
}
function benchPairView(w,publicId,now=Date.now()){
 const day=Math.floor(w.minute/1440),rows=benchPairHistory(w),done=rows.find(r=>r.day===day),r=w.benchPairPending;
 const pending=!done&&r?.day===day&&Object.hasOwn(REST_BENCHES,r.bench)&&typeof r.waitingId==="string"&&typeof r.token==="string"&&Number.isSafeInteger(r.startId)&&r.startId>0&&Number.isSafeInteger(r.expiresAt)&&r.expiresAt>now;
 return {day,complete:!!done,joined:!!done&&done.completedIds.includes(publicId),bench:done?.bench||(pending?r.bench:null),count:done?2:pending?1:0,history:rows.filter(r=>r.completedIds.includes(publicId)).map(({bench,day,at,eventId})=>({bench,day,at,eventId})),cap:BENCH_PAIR_CAP,...(done?{eventId:done.eventId}:{}),...(pending?{waitingMine:r.waitingId===publicId,token:r.token,remainingMs:r.expiresAt-now}:{}),ready:false};
}
function benchPairSeat(w,personal){
 return restBenchCurrent({player:personal.player,events:personal.events,minute:w.minute});
}
async function benchPairPeer(db,uid,w,now){
 const r=w.benchPairPending;if(!r)return null;
 const peer=await db.prepare("SELECT user_id,revision,json_extract(state_json,'$.player.x') AS x,json_extract(state_json,'$.player.y') AS y,json_extract(state_json,'$.player.restBench.id') AS benchId,json_extract(state_json,'$.player.restBench.startId') AS benchStartId,json_extract(state_json,'$.player.restBench.startedAt') AS benchStartedAt FROM public_players WHERE user_id<>? AND json_extract(state_json,'$.player.publicId')=? AND active_at_ms>=? LIMIT 1").bind(uid,r.waitingId,now-PRESENCE_TTL_MS).first();
 return peer&&peer.benchId===r.bench&&peer.benchStartId===r.startId&&publicBenchPose({...peer,worldMinute:w.minute})?peer:null;
}
async function benchPairAction(env,uid,body){
 const db=env.DB,row=await getShared(db),p=await getPublicPlayer(db,uid),w=row.world,me=p.personal.player,now=Date.now(),v=benchPairView(w,me.publicId,now),op=body.operation;
 const conflict=message=>Object.assign(Error(message),{status:409});
 if(body.day!==v.day||body.revision!==row.revision||body.playerRevision!==p.revision)throw conflict("世界或角色状态已变化，请同步后重试。");
 if(!["start","confirm","cancel"].includes(op))throw Error("未知同坐操作。");
 if(v.complete)throw Error("今日同坐纪念已完成。");
 const seat=benchPairSeat(w,p.personal);let receipt,peer=null;
 if(op==="cancel"){
  if(!v.waitingMine||body.token!==v.token)throw conflict("当前没有你的同坐登记。");
  delete w.benchPairPending;receipt="已取消同坐登记。";
 }else{
  if(!seat)throw Error("请实际在一张长椅坐下。");
  if(op==="start"){
   if(v.count)throw conflict("已有旅人登记，请先同步。");
   w.benchPairPending={day:v.day,bench:seat.id,waitingId:me.publicId,startId:seat.startId,token:crypto.randomUUID(),expiresAt:now+BENCH_PAIR_TTL};
   receipt="已登记同坐意愿，等待另一位旅人在同一长椅坐下并确认（60秒）。";
  }else{
   if(v.count!==1||v.waitingMine||body.token!==v.token||v.bench!==seat.id)throw conflict("需不同旅人在同一长椅坐下并确认有效登记。");
   peer=await benchPairPeer(db,uid,w,now);
   if(!peer||w.benchPairPending.expiresAt<=Date.now())throw conflict("等待者已起身、重新入座或离线，请取消并重新登记。");
   const e=event(w,"festival","两位旅人共同坐在"+REST_BENCHES[seat.id].name+"，留下同坐纪念。");
   Object.assign(e,{eventType:"benchPairCompleted",benchId:seat.id,placeId:seat.id,day:v.day,participantsCount:2});
   w.benchPairRecords=[{bench:seat.id,day:v.day,at:e.at,eventId:e.id,completedIds:[w.benchPairPending.waitingId,me.publicId]},...benchPairHistory(w)].slice(0,BENCH_PAIR_CAP);
   delete w.benchPairPending;receipt="双旅人同坐纪念完成！双方都可查看自己的纪念。";
  }
 }
 const extra=peer?" AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=? AND active_at_ms>=?)":"";
 const result=await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1 AND revision=? AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=?)"+extra).bind(JSON.stringify(w),row.revision,uid,p.revision,...(peer?[peer.user_id,peer.revision,Date.now()-PRESENCE_TTL_MS]:[])).run();
 if(result.meta.changes!==1)throw conflict("世界或参与旅人的状态已变化，请同步。");
 return publicResponse(env,uid,{receipt});
}
// A shared mobile target, distinct from the fixed landmark scenic outing.
// Server-only participant identifiers never leave the world row.
const BUTTERFLY_PAIR_TTL=60000;
function butterflyPairNear(player,point){
 return !!point&&mapPassable(player?.x,player?.y)&&(mapRoute(player,point)?.length??Infinity)<=2;
}
// Find the shortest legal endpoint satisfying BOTH the current perch's
// two-tile radius and the waiting partner's three-tile radius. No peer
// identifier, guessed position, or automatic confirmation goes to the client.
function butterflyPairMeetupPath(from,peer,point){
 if(!mapPassable(from?.x,from?.y)||!butterflyPairNear(peer,point))return null;
 const dirs=[[1,0],[-1,0],[0,1],[0,-1]],key=p=>p.x+","+p.y,inner=[{x:point.x,y:point.y,d:0}],seen=new Set([key(point)]),targets=new Set();
 for(let i=0;i<inner.length;i++){
  const p=inner[i];if((mapRoute(p,peer)?.length??Infinity)<=3)targets.add(key(p));
  if(p.d>=2)continue;
  for(const [dx,dy] of dirs){const q={x:p.x+dx,y:p.y+dy,d:p.d+1},k=key(q);if(mapPassable(q.x,q.y)&&!seen.has(k)){seen.add(k);inner.push(q)}}
 }
 const queue=[{x:from.x,y:from.y,path:[]}],visited=new Set([key(from)]);
 for(let i=0;i<queue.length;i++){
  const p=queue[i];if(targets.has(key(p)))return p.path;
  for(const [dx,dy] of dirs){const q={x:p.x+dx,y:p.y+dy},k=key(q);if(mapPassable(q.x,q.y)&&!visited.has(k)){visited.add(k);queue.push({...q,path:[...p.path,q]})}}
 }
 return null;
}
function butterflyPairHistory(w){
 const out=[],keys=new Set(),events=new Set();
 for(const r of (Array.isArray(w.butterflyPairRecords)?w.butterflyPairRecords:[]).filter(r=>r&&typeof r==="object").sort((a,b)=>b.at-a.at||b.eventId-a.eventId)){
  const p=butterflyAt(r?.id,r?.at),key=r?.day+"|"+r?.id;
  if(!p||!Number.isSafeInteger(r.day)||r.day!==Math.floor(r.at/1440)||r.at>w.minute||r.x!==p.x||r.y!==p.y||!Number.isSafeInteger(r.eventId)||r.eventId<1||r.eventId>w.seq||r.eventId>=PERSONAL_EVENT_BASE||keys.has(key)||events.has(r.eventId)||!Array.isArray(r.ids)||r.ids.length!==2||new Set(r.ids).size!==2||r.ids.some(id=>typeof id!=="string"||!id.trim())||!Array.isArray(r.positions)||r.positions.length!==2||!r.positions.every(q=>butterflyPairNear(q,p))||(mapRoute(r.positions[0],r.positions[1])?.length??Infinity)>3)continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.eventType!=="butterflyPairObserved"||e.speciesId!==r.id||e.at!==r.at||e.observedX!==p.x||e.observedY!==p.y||e.participantsCount!==2))continue;
  out.push(r);keys.add(key);events.add(r.eventId);if(out.length>=21)break;
 }
 return out;
}
function butterflyPairView(w,publicId,now=Date.now()){
 const day=Math.floor(w.minute/1440),history=butterflyPairHistory(w),r=w.butterflyPairPending;
 const pending=r?.day===day&&BUTTERFLY_SPECIES.some(s=>s.id===r.id)&&typeof r.token==="string"&&typeof r.waitingId==="string"&&Number.isSafeInteger(r.expiresAt)&&r.expiresAt>now&&!history.some(h=>h.day===day&&h.id===r.id);
 const project=h=>({id:h.id,day:h.day,at:h.at,x:h.x,y:h.y,eventId:h.eventId,joined:h.ids.includes(publicId)});
 return {day,today:history.filter(h=>h.day===day).map(project),mine:history.filter(h=>h.ids.includes(publicId)).map(project),pending:pending?{id:r.id,token:r.token,mine:r.waitingId===publicId,expiresAt:r.expiresAt,remainingMs:r.expiresAt-now}:null};
}
async function butterflyPairAction(env,uid,body){
 const db=env.DB,row=await getShared(db),p=await getPublicPlayer(db,uid),w=row.world,me=p.personal.player,now=Date.now(),v=butterflyPairView(w,me.publicId,now),op=body.operation,id=body.id,conflict=message=>Object.assign(Error(message),{status:409});
 if(body.revision!==row.revision||body.playerRevision!==p.revision||body.day!==v.day)throw conflict("世界或旅人位置已变化，请同步。");
 if(!["start","confirm","cancel","approach"].includes(op))throw Error("无效共同观蝶操作。");
 let peer=null,receipt;
 if(op==="cancel"){
  if(!v.pending?.mine||v.pending.token!==body.token||v.pending.id!==id)throw conflict("当前没有你的观蝶登记。");
  delete w.butterflyPairPending;receipt="已取消共同观蝶登记。";
 }else{
  const point=butterflyAt(id,w.minute),s=BUTTERFLY_SPECIES.find(s=>s.id===id);
  if(!s||!point||body.minute!==w.minute||body.x!==point.x||body.y!==point.y)throw conflict("蝴蝶已经换位或飞走，请重新同步当前栖息格。");
  if(v.today.some(r=>r.id===id))throw Error("今日此种蝴蝶已完成共同观察。");
  if(op==="approach"){
   if(!v.pending||v.pending.id!==id||v.pending.mine||body.token!==v.pending.token)throw conflict("需要另一位旅人的有效观蝶登记。");
   const partner=await scenicWaitingPeer(db,uid,w.butterflyPairPending.waitingId,now),path=butterflyPairMeetupPath(me,partner,point);
   if(path===null)throw conflict("登记者已离开蝴蝶附近或离线，请同步后重试。");
   if(v.pending.expiresAt<=Date.now())throw conflict("观蝶登记已到期。");
   if(!path.length)return publicResponse(env,uid,{receipt:"已在双方共同观蝶范围内，请另行确认。",path:[]});
   const actualPath=moveApproachPersonal(p,w,path.at(-1));
   // Commit only the joiner's movement if the world revision, peer position,
   // and own save revision still agree. Shared waiting token remains intact.
   const result=await db.prepare("UPDATE public_players SET revision=revision+1,state_json=?,active_at_ms=? WHERE user_id=? AND revision=? AND EXISTS(SELECT 1 FROM public_worlds WHERE id=1 AND revision=?) AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=? AND active_at_ms>=?)").bind(JSON.stringify(p.personal),Date.now(),uid,p.revision,row.revision,partner.user_id,partner.revision,now-PRESENCE_TTL_MS).run();
   if(result.meta.changes!==1)throw conflict("蝴蝶或登记者位置刚刚变化，请重新同步。");
   return publicResponse(env,uid,{receipt:"已按当前蝴蝶与登记者的位置规划会合路线，抵达后请单独确认。",path:actualPath});
  }
  if(!butterflyPairNear(me,point))throw Error("请实际走到当前蝴蝶2个可通行格内。");
  if(op==="start"){
   if(v.pending)throw conflict("已有另一组等待，请选择确认或等待登记到期。");
   w.butterflyPairPending={id,day:v.day,waitingId:me.publicId,token:crypto.randomUUID(),expiresAt:now+BUTTERFLY_PAIR_TTL};
   receipt="已登记共同观蝶意愿，另一位在线旅人需实际靠近当前蝴蝶并确认。";
  }else{
   if(!v.pending||v.pending.id!==id||v.pending.mine||body.token!==v.pending.token)throw conflict("需要另一位旅人的有效观蝶登记。");
   peer=await scenicWaitingPeer(db,uid,w.butterflyPairPending.waitingId,now);
   if(!peer||!butterflyPairNear(peer,point))throw conflict("等待旅人不在蝴蝶现有栖息格附近或已离线。");
   if((mapRoute(me,peer)?.length??Infinity)>3)throw Error("两位旅人还需彼此靠近3个可通行格。");
   if(v.pending.expiresAt<=Date.now())throw conflict("观蝶登记已到期。");
   const e=event(w,"festival","两位旅人在"+PLACES[s.place].name+"实际共同观察「"+s.title+"」，留下同行蝶谱纪念。");
   Object.assign(e,{eventType:"butterflyPairObserved",speciesId:id,placeId:s.place,day:v.day,observedX:point.x,observedY:point.y,participantsCount:2});
   const record={id,day:v.day,at:w.minute,x:point.x,y:point.y,eventId:e.id,ids:[w.butterflyPairPending.waitingId,me.publicId],positions:[{x:peer.x,y:peer.y},{x:me.x,y:me.y}]};
   w.butterflyPairRecords=[record,...butterflyPairHistory(w)].slice(0,21);delete w.butterflyPairPending;
   receipt="共同观蝶成功！两位旅人留下了同行蝶谱纪念。";
  }
 }
 const extra=peer?" AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=? AND active_at_ms>=?)":"";
 const result=await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1 AND revision=? AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=?)"+extra).bind(JSON.stringify(w),row.revision,uid,p.revision,...(peer?[peer.user_id,peer.revision,now-PRESENCE_TTL_MS]:[])).run();
 if(result.meta.changes!==1)throw conflict("世界或参与旅人的位置刚刚变化，请重新同步。");
 return publicResponse(env,uid,{receipt});
}
// One public plaza table, separate from the private NPC game. No wager,
// asset transfer or model call. Only the server may advance alternating moves.
const TRAVELER_BOARD_WAIT=60000,TRAVELER_BOARD_IDLE=180000;
function travelerBoardReplay(moves){
 if(!Array.isArray(moves)||moves.length>9)return null;
 const cells=Array(9).fill(null);
 for(let i=0;i<moves.length;i++){
  const cell=moves[i];if(!Number.isInteger(cell)||cell<0||cell>=9||cells[cell]||starLinkResult(cells).status!=="playing")return null;
  cells[cell]=i%2?"moon":"star";
 }
 const r=starLinkResult(cells);
 return {cells,line:r.line,result:r.status==="win"?"star":r.status==="loss"?"moon":r.status==="draw"?"draw":null,turn:r.status==="playing"?(moves.length%2?"moon":"star"):null};
}
function travelerBoardRecord(w,now=Date.now()){
 const r=w.travelerBoardRecord,board=travelerBoardReplay(r?.moves);
 if(!board||!parcelId(r.token)||!parcelId(r.starId)||!Number.isSafeInteger(r.expiresAt)||!Number.isSafeInteger(r.startedAt)||r.startedAt<0||r.startedAt>w.minute)return null;
 if(r.moonId===null){if(r.moves.length||r.finishedId||r.expiresAt<=now)return null;return {...r,board,phase:"waiting"}}
 if(!parcelId(r.moonId)||r.starId===r.moonId)return null;
 if(board.result){
  if(!Number.isSafeInteger(r.finishedId)||r.finishedId<1||r.finishedId>w.seq||r.finishedId>=PERSONAL_EVENT_BASE)return null;
  const e=w.events?.find(e=>e.id===r.finishedId);
  if(e&&(e.eventType!=="travelerStarLinkFinished"||e.placeId!=="plaza"||e.result!==board.result||e.moves!==r.moves.length))return null;
  return {...r,board,phase:"finished"};
 }
 if(r.finishedId||r.expiresAt<=now)return null;
 return {...r,board,phase:"playing"};
}
function travelerBoardPairNear(me,peer){
 return !!me&&!!peer&&landmarkNear(me,"plaza")&&landmarkNear(peer,"plaza")&&Math.abs(me.x-peer.x)+Math.abs(me.y-peer.y)<=3&&(mapRoute(me,peer)?.length??Infinity)<=3;
}
function travelerBoardView(w,me,visitors=[],now=Date.now()){
 const r=travelerBoardRecord(w,now),near=landmarkNear(me,"plaza");
 if(!r)return {phase:"empty",near,role:null,ready:false};
 const role=me.publicId===r.starId?"star":me.publicId===r.moonId?"moon":null,peerId=r.phase==="waiting"&&!role?r.starId:r.phase==="playing"&&role==="star"?r.moonId:r.phase==="playing"&&role==="moon"?r.starId:null;
 const peer=peerId?visitors.find(v=>v.id==="remote-"+peerId):null,ready=travelerBoardPairNear(me,peer),path=!ready&&peer&&landmarkNear(peer,"plaza")?scenicMeetupPath(me,peer,"plaza"):null;
 return {phase:r.phase,near,role,ready,...(path?.length?{approachSteps:path.length}:{}),cells:r.board.cells,line:r.board.line,turn:r.board.turn,result:r.board.result,ply:r.moves.length,
  ...(r.phase==="waiting"||role&&r.phase==="playing"?{token:r.token}:{}),...(r.phase!=="finished"?{remainingMs:Math.max(0,r.expiresAt-now)}:{}),...(r.finishedId?{finishedId:r.finishedId}:{})};
}
async function travelerBoardAction(env,uid,body){
 const db=env.DB,row=await getShared(db),p=await getPublicPlayer(db,uid),w=row.world,me=p.personal.player,now=Date.now(),r=travelerBoardRecord(w,now),op=body.operation;
 const conflict=msg=>Object.assign(Error(msg),{status:409});
 if(body.playerRevision!==p.revision)throw conflict("你的旅人状态已变化，请重新同步。");
 if(!["start","join","move","cancel","approach"].includes(op))throw Error("无效星灯棋操作。");
 const role=r&&(me.publicId===r.starId?"star":me.publicId===r.moonId?"moon":null);
 let peer=null,receipt="";
 if(op==="approach"){
  if(!r||r.phase==="finished"||body.token!==r.token||r.phase==="waiting"&&role||r.phase==="playing"&&!role)throw conflict("没有你的有效棋桌会合目标。");
  const peerId=r.phase==="waiting"?r.starId:role==="star"?r.moonId:r.starId;
  peer=await scenicWaitingPeer(db,uid,peerId,now);
  const path=scenicMeetupPath(me,peer,"plaza");
  if(path===null||r.expiresAt<=Date.now())throw conflict("对方已离开广场、离线或棋局到期，请重新同步。");
  if(!path.length)return publicResponse(env,uid,{receipt:"已在对方3个可通行格内，请另行确认入座或落子。",path:[]});
  const actualPath=moveApproachPersonal(p,w,path.at(-1));
  const result=await db.prepare("UPDATE public_players SET revision=revision+1,state_json=?,active_at_ms=? WHERE user_id=? AND revision=? AND EXISTS(SELECT 1 FROM public_worlds WHERE id=1 AND revision=?) AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=? AND active_at_ms>=?)").bind(JSON.stringify(p.personal),Date.now(),uid,p.revision,row.revision,peer.user_id,peer.revision,now-PRESENCE_TTL_MS).run();
  if(result.meta.changes!==1)throw conflict("棋局或旅人位置刚变化，请重新同步。");
  return publicResponse(env,uid,{receipt:"已规划实际会合路线。抵达后仍需你亲自确认入座或落子。",path:actualPath});
 }
 if(op==="start"){
  if(r&&r.phase!=="finished")throw conflict("棋桌已有活动，请同步后操作。");
  if(!landmarkNear(me,"plaza"))throw Error("请先实际到达星灯广场3格内。");
  w.travelerBoardRecord={token:crypto.randomUUID(),starId:me.publicId,moonId:null,moves:[],startedAt:w.minute,expiresAt:now+TRAVELER_BOARD_WAIT};
  receipt="已坐到星位，等待另一位旅人同意入座。";
 }else{
  if(!r||r.phase==="finished"||body.token!==r.token)throw conflict("棋局已变化或到期，请重新同步。");
  if(op==="cancel"){
   if(!role)throw Error("只有本局旅人可以结束棋局。");
   delete w.travelerBoardRecord;receipt="已结束棋局，没有星币或物品变化。";
  }else{
   if(op==="join"&&(r.phase!=="waiting"||role)||op==="move"&&(r.phase!=="playing"||!role||role!==r.board.turn||body.ply!==r.moves.length))throw conflict("当前不是你的有效入座或落子机会。");
   const peerId=op==="join"?r.starId:role==="star"?r.moonId:r.starId;
   peer=await scenicWaitingPeer(db,uid,peerId,now);
   if(!peer||!travelerBoardPairNear(me,peer))throw Error("双方需要在线、实际在广场3格内且相距3个可通行格以内。");
   if(r.expiresAt<=Date.now())throw conflict("棋局已到期，请重新同步。");
   const {board,phase,...raw}=r;
   if(op==="join"){w.travelerBoardRecord={...raw,moonId:me.publicId,expiresAt:now+TRAVELER_BOARD_IDLE};receipt="已入座月位，等待星位先落子。"}
   else{
    if(!Number.isInteger(body.cell)||body.cell<0||body.cell>8||board.cells[body.cell])throw Error("请选择一个空棋格。");
    const moves=[...raw.moves,body.cell],after=travelerBoardReplay(moves);if(!after)throw Error("无效落子。");
    w.travelerBoardRecord={...raw,moves,expiresAt:now+TRAVELER_BOARD_IDLE};
    if(after.result){
     const e=event(w,"festival","两位旅人在星灯广场完成一局星灯棋："+(after.result==="draw"?"平局":after.result==="star"?"星位获胜":"月位获胜")+"。");
     Object.assign(e,{eventType:"travelerStarLinkFinished",placeId:"plaza",result:after.result,moves:moves.length});
     w.travelerBoardRecord.finishedId=e.id;receipt="棋局结束："+(after.result==="draw"?"平局":after.result===role?"你获胜了":"对方获胜了")+"。";
    }else receipt="落子成功，轮到另一位旅人。";
   }
  }
 }
 const extra=peer?" AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=? AND active_at_ms>=?)":"";
 const result=await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1 AND revision=? AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=?)"+extra).bind(JSON.stringify(w),row.revision,uid,p.revision,...(peer?[peer.user_id,peer.revision,now-PRESENCE_TTL_MS]:[])).run();
 if(result.meta.changes!==1)throw conflict("棋桌或旅人状态刚变化，请同步后重试。");
 return publicResponse(env,uid,{receipt});
}
function lightPuzzleRecord(w,now=Date.now()){
 const r=w.lightPuzzleRecord,board=lightPuzzleReplay(r?.day,r?.moves);
 if(!board||!parcelId(r.token)||!parcelId(r.starId)||!Number.isSafeInteger(r.expiresAt)||!Number.isSafeInteger(r.startedAt)||r.startedAt<0||r.startedAt>w.minute||r.day!==Math.floor(r.startedAt/1440))return null;
 if(r.moonId===null){if(r.moves.length||r.finishedId||r.expiresAt<=now)return null;return {...r,board,phase:"waiting"}}
 if(!parcelId(r.moonId)||r.moonId===r.starId)return null;
 if(board.result){
  if(!Number.isSafeInteger(r.finishedId)||r.finishedId<1||r.finishedId>w.seq||r.finishedId>=PERSONAL_EVENT_BASE)return null;
  const e=w.events?.find(e=>e.id===r.finishedId);if(e&&(e.eventType!=="lightPuzzleFinished"||e.placeId!=="plaza"||e.result!==board.result||e.moves!==r.moves.length||e.puzzleDay!==r.day))return null;
  return {...r,board,phase:"finished"};
 }
 if(r.finishedId||r.expiresAt<=now)return null;
 return {...r,board,phase:"playing"};
}
function lightPuzzleView(w,me,visitors=[],now=Date.now()){
 const r=lightPuzzleRecord(w,now),near=landmarkNear(me,"plaza");
 if(!r)return {phase:"empty",near,role:null,ready:false,cells:lightPuzzleReplay(Math.floor(w.minute/1440),[]).cells,ply:0};
 const role=me.publicId===r.starId?"star":me.publicId===r.moonId?"moon":null,peerId=r.phase==="waiting"&&!role?r.starId:r.phase==="playing"&&role==="star"?r.moonId:r.phase==="playing"&&role==="moon"?r.starId:null;
 const peer=peerId?visitors.find(v=>v.id==="remote-"+peerId):null,ready=travelerBoardPairNear(me,peer);
 return {phase:r.phase,near,role,ready,cells:r.board.cells,result:r.board.result,turn:r.board.turn,ply:r.moves.length,...(r.phase==="waiting"||role&&r.phase==="playing"?{token:r.token}:{}),...(r.phase!=="finished"?{remainingMs:Math.max(0,r.expiresAt-now)}:{}),...(r.finishedId?{finishedId:r.finishedId}:{})};
}
async function lightPuzzleAction(env,uid,body){
 const db=env.DB,row=await getShared(db),p=await getPublicPlayer(db,uid),w=row.world,me=p.personal.player,now=Date.now(),r=lightPuzzleRecord(w,now),op=body.operation,conflict=msg=>Object.assign(Error(msg),{status:409});
 if(body.playerRevision!==p.revision)throw conflict("旅人状态已变化，请同步。");
 if(!["start","join","flip","cancel"].includes(op))throw Error("未知星灯合阵操作。");
 const role=r&&(me.publicId===r.starId?"star":me.publicId===r.moonId?"moon":null);
 let peer=null,receipt;
 if(op==="start"){
  if(r&&r.phase!=="finished")throw conflict("已有活动，请同步。");
  if(!landmarkNear(me,"plaza"))throw Error("请实际走到星灯广场3格内。");
  w.lightPuzzleRecord={token:crypto.randomUUID(),starId:me.publicId,moonId:null,moves:[],day:Math.floor(w.minute/1440),startedAt:w.minute,expiresAt:now+TRAVELER_BOARD_WAIT};
  receipt="已登记星灯合阵，等待另一位旅人同意合作。";
 }else{
  if(!r||r.phase==="finished"||body.token!==r.token)throw conflict("活动已变化或到期，请同步。");
  if(op==="cancel"){
   if(!role)throw Error("仅本局旅人可以取消。");
   delete w.lightPuzzleRecord;receipt="已结束本局合阵，无物品或星币变化。";
  }else{
   if(op==="join"&&(r.phase!=="waiting"||role)||op==="flip"&&(r.phase!=="playing"||!role||role!==r.board.turn||body.ply!==r.moves.length))throw conflict("当前不是你的有效入座或翻灯机会。");
   const peerId=op==="join"?r.starId:role==="star"?r.moonId:r.starId;
   peer=await scenicWaitingPeer(db,uid,peerId,now);
   if(!peer||!travelerBoardPairNear(me,peer))throw Error("两位旅人须同时在线、实际在广场3格内且相距3个合法通行格内。");
   if(r.expiresAt<=Date.now())throw conflict("活动已过期，请同步。");
   const {board,phase,...raw}=r;
   if(op==="join"){w.lightPuzzleRecord={...raw,moonId:me.publicId,expiresAt:now+TRAVELER_BOARD_IDLE};receipt="已同意合作，由星位先翻灯。"}
   else{
    if(!Number.isInteger(body.cell)||body.cell<0||body.cell>8)throw Error("请选择九宫格内的一盏灯。");
    const moves=[...raw.moves,body.cell],after=lightPuzzleReplay(raw.day,moves);if(!after)throw Error("无效翻灯。");
    w.lightPuzzleRecord={...raw,moves,expiresAt:now+TRAVELER_BOARD_IDLE};receipt="已翻转该灯与其上下左右，轮到另一位旅人。";
    if(after.result){
     const e=event(w,"festival",after.result==="solved"?"两位旅人在星灯广场共同点亮九盏灯，成功完成星灯合阵。":"两位旅人的星灯合阵达到12步，可重新开始。");
     Object.assign(e,{eventType:"lightPuzzleFinished",placeId:"plaza",result:after.result,moves:moves.length,puzzleDay:raw.day});
     w.lightPuzzleRecord.finishedId=e.id;receipt=after.result==="solved"?"合作成功！九盏星灯全部点亮。":"已用12步，欢迎再试一局。";
    }
   }
  }
 }
 const extra=peer?" AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=? AND active_at_ms>=?)":"";
 const result=await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1 AND revision=? AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=?)"+extra).bind(JSON.stringify(w),row.revision,uid,p.revision,...(peer?[peer.user_id,peer.revision,now-PRESENCE_TTL_MS]:[])).run();
 if(result.meta.changes!==1)throw conflict("灯阵或旅人位置刚变化，请同步后重试。");return publicResponse(env,uid,{receipt});
}
// Private, asynchronous in-game parcels use the existing atomic
// personal+shared revision transaction. No public event publishes recipients.
const PARCEL_OPEN_CAP=64,PARCEL_HISTORY_CAP=60;
function parcelId(id){return typeof id==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)}
function parcelRecords(shared){
 const out=[],seen=new Set();for(const r of Array.isArray(shared?.parcelRecords)?shared.parcelRecords:[]){
  if(!r||!parcelId(r.id)||seen.has(r.id)||!parcelId(r.senderId)||!parcelId(r.receiverId)||r.senderId===r.receiverId||!PARCEL_ITEMS.includes(r.item)||!["pending","declined","claimed","recalled"].includes(r.status)||
   !Number.isSafeInteger(r.at)||r.at<0||r.at>shared.minute||typeof r.senderName!=="string"||!r.senderName.trim()||typeof r.receiverName!=="string"||!r.receiverName.trim())continue;
  if(r.status!=="pending"&&(!Number.isSafeInteger(r.updatedAt)||r.updatedAt<r.at||r.updatedAt>shared.minute))continue;
  const thanks=r.status==="claimed"&&Object.hasOwn(PARCEL_THANKS,r.thanks?.kind)&&Number.isSafeInteger(r.thanks?.at)&&r.thanks.at>=r.updatedAt&&r.thanks.at<=shared.minute?{kind:r.thanks.kind,at:r.thanks.at}:null;
  seen.add(r.id);out.push({id:r.id,senderId:r.senderId,receiverId:r.receiverId,senderName:sText(r.senderName,12),receiverName:sText(r.receiverName,12),item:r.item,at:r.at,status:r.status,...(r.status!=="pending"?{updatedAt:r.updatedAt}:{}),...(thanks?{thanks}:{})});
 }
 return out;
}
function parcelEscrow(r){return r.status==="pending"||r.status==="declined"}
function parcelView(shared,player){
 const records=parcelRecords(shared),mine=records.filter(r=>r.senderId===player.publicId||r.receiverId===player.publicId),day=Math.floor(shared.minute/1440);
 return {day,near:landmarkNear(player,"postoffice"),sentToday:player.lastParcelDay===day,hasEscrow:mine.some(r=>r.senderId===player.publicId&&parcelEscrow(r)),available:records.filter(parcelEscrow).length<PARCEL_OPEN_CAP,
  incoming:mine.filter(r=>r.receiverId===player.publicId&&r.status==="pending").length,
  records:mine.slice().sort((a,b)=>Number(parcelEscrow(b))-Number(parcelEscrow(a))||(b.updatedAt??b.at)-(a.updatedAt??a.at)).map(r=>{
   const outgoing=r.senderId===player.publicId;
   return {id:r.id,direction:outgoing?"out":"in",other:outgoing?r.receiverName:r.senderName,otherTag:(outgoing?r.receiverId:r.senderId).slice(-4).toUpperCase(),item:r.item,at:r.at,status:r.status,...(r.updatedAt!==undefined?{updatedAt:r.updatedAt}:{}),...(r.thanks?{thanks:{...r.thanks}}:{})};
  })};
}
function parcelAction(w,data,shared,target=null){
 if(!shared||shared===w||shared.player||!parcelId(w.player?.publicId))throw Error("旅人包裹仅在共享小镇开放。");
 if(!landmarkNear(w.player,"postoffice"))throw Error("请先实际走到星光邮局3个可通行格内。");
 const p=w.player,bag={...p.inventory},rows=parcelRecords(shared),op=data.operation,day=Math.floor(shared.minute/1440);
 if(data.quantity!==undefined&&data.quantity!==1)throw Error("每件包裹只能寄一份物品。");
 let item,receipt,row;
 if(op==="thank"){
  row=rows.find(r=>r.id===data.id);
  if(!row||row.status!=="claimed"||row.receiverId!==p.publicId||row.thanks)throw Error("只有已签收的收件人可寄一次感谢卡。");
  if(typeof data.note!=="string"||!Object.hasOwn(PARCEL_THANKS,data.note))throw Error("请选择一张固定感谢卡。");
  row.thanks={kind:data.note,at:shared.minute};
  // No inventory or public event mutations; this is a private reply on the
  // exact delivered parcel, not a second gift. Keep the original claim time.
  shared.parcelRecords=[...rows.filter(parcelEscrow),...rows.filter(r=>!parcelEscrow(r)).sort((a,b)=>(b.thanks?.at??b.updatedAt)-(a.thanks?.at??a.updatedAt)).slice(0,PARCEL_HISTORY_CAP)];
  receipt="已回寄感谢卡给 "+row.senderName+"："+PARCEL_THANKS[data.note];
  const own=event(w,"mail",receipt);Object.assign(own,{eventType:"travelerParcelThanks",note:data.note,placeId:"postoffice"});
  return receipt;
 }
 if(op==="send"){
  if(data.day!==day||p.lastParcelDay===day||rows.some(r=>r.senderId===p.publicId&&parcelEscrow(r)))throw Error("今日已寄出一件包裹，或上一件仍待处理。");
  if(!PARCEL_ITEMS.includes(data.item)||!target||!parcelId(target.id?.slice(7))||target.id!=="remote-"+target.id.slice(7)||target.id==="remote-"+p.publicId)throw Error("请选择在线的另一位旅人和可寄物品。");
  if(rows.filter(parcelEscrow).length>=PARCEL_OPEN_CAP||rows.filter(r=>r.receiverId===target.id.slice(7)&&r.status==="pending").length>=3)throw Error("邮局或收件人的待领包裹已满。");
  item=data.item;if(collectionCount(bag[item])<1)throw Error("背包中没有"+ITEMS[item].name+"。");
  recordCollection(p);bag[item]--;if(!bag[item])delete bag[item];
  row={id:crypto.randomUUID(),senderId:p.publicId,receiverId:target.id.slice(7),senderName:p.name,receiverName:target.name,item,at:shared.minute,status:"pending"};
  rows.push(row);p.lastParcelDay=day;receipt="已寄出 "+ITEMS[item].name+" ×1 给 "+target.name+"。对方尚未签收，可到邮局取回。";
 }else{
  row=rows.find(r=>r.id===data.id);
  if(!row||!parcelEscrow(row))throw Error("包裹不存在或已处理。");
  item=row.item;
  if(op==="decline"){
   if(row.receiverId!==p.publicId||row.status!=="pending")throw Error("只有收件人可以拒收待领包裹。");
   row.status="declined";receipt="已拒收 "+ITEMS[item].name+"，物品保留在邮局等待寄件人取回。";
  }else if(op==="claim"||op==="recall"){
   if(op==="claim"?(row.receiverId!==p.publicId||row.status!=="pending"):row.senderId!==p.publicId)throw Error("只有对应旅人可以签收或取回该包裹。");
   if(collectionCount(bag[item])>=ITEMS[item].max)throw Error("背包容量不足，请先腾出空间。");
   recordCollection(p,...(op==="claim"?[item,1]:[]));bag[item]=collectionCount(bag[item])+1;
   row.status=op==="claim"?"claimed":"recalled";
   receipt=(op==="claim"?"已签收 "+row.senderName+" 的":"已取回 ")+ITEMS[item].name+" ×1。";
  }else throw Error("未知包裹操作。");
  row.updatedAt=shared.minute;
 }
 p.inventory=bag;
 // Never discard escrow while trimming completed receipts.
 shared.parcelRecords=[...rows.filter(parcelEscrow),...rows.filter(r=>!parcelEscrow(r)).sort((a,b)=>b.updatedAt-a.updatedAt).slice(0,PARCEL_HISTORY_CAP)];
 const own=event(w,"mail",receipt);Object.assign(own,{eventType:"travelerParcelReceipt",operation:op,itemId:item,quantity:1,placeId:"postoffice"});
 return receipt;
}
function playerView(shared,p,includeSharedEvents=true){
 const w={...shared,player:{...p.player},quest:{...p.quest},seq:p.seq};
 w.lantern=lanternView(shared,p.player.publicId);delete w.lanternContributors;
 w.postRelay=postRelayView(shared,p.player);delete w.postRelayRecord;delete w.postRelayRecords;
 w.towerSignal=towerSignalView(shared,p.player);delete w.towerSignalPending;delete w.towerSignalRecords;
 w.scenicPair=scenicPairView(shared,p.player.publicId);delete w.scenicPairRecord;delete w.scenicAlbumRecords;
 w.benchPair=benchPairView(shared,p.player.publicId);delete w.benchPairPending;delete w.benchPairRecords;
 w.butterflyPair=butterflyPairView(shared,p.player.publicId);delete w.butterflyPairPending;delete w.butterflyPairRecords;
 w.travelerBoard=travelerBoardView(shared,p.player);delete w.travelerBoardRecord;
 w.lightPuzzle=lightPuzzleView(shared,p.player);delete w.lightPuzzleRecord;
 w.communityGarden=communityGardenView(shared,p.player);delete w.communityGardenRecord;delete w.communityGardenHarvests;
 w.coastMosaic=coastMosaicView(shared,p.player);delete w.coastMosaicRecord;
 w.flowerStand=flowerStandView(shared,p.player);delete w.flowerStandRecords;
 w.readerShelf=readerShelfView(shared,p.player);delete w.readerShelfRecord;
 w.starAtlas=starAtlasView(shared,p.player);delete w.starAtlasRecord;
 w.communitySoup=communitySoupView(shared,p.player);delete w.communitySoupRecord;
 w.parcels=parcelView(shared,p.player);delete w.parcelRecords;
 w.npcs=shared.npcs.map(n=>{const d=p.npcDetails[n.id]||{};return {...n,relationships:{...n.relationships,player:d.relationship||0},chat:(d.chat||[]).slice(),memory:retainMemory([...n.memory,...(d.memory||[])])}});
 w.events=includeSharedEvents?[...shared.events,...p.events].sort((a,b)=>a.at-b.at||a.id-b.id).slice(-100):p.events.slice();
 w.patrolReport=patrolReportView(shared,w);delete w.patrolReportRecord;
 return w;
}
function extractPersonal(w){
 const npcDetails={};
 for(const n of w.npcs){const memory=retainMemory(n.memory.filter(m=>m.eventId>=PERSONAL_EVENT_BASE)),chat=n.chat.slice(-40),relationship=n.relationships.player||0;if(memory.length||chat.length||relationship)npcDetails[n.id]={memory,chat,relationship}}
 return {player:w.player,quest:w.quest,seq:w.seq,events:w.events.filter(e=>e.id>=PERSONAL_EVENT_BASE).slice(-100),npcDetails};
}
async function touchPublicPlayer(db,uid,prior){
 if(Date.now()-prior.active_at_ms>=HEARTBEAT_MS)await db.prepare("UPDATE public_players SET active_at_ms=? WHERE user_id=? AND active_at_ms<=?").bind(Date.now(),uid,Date.now()-HEARTBEAT_MS).run();
}
// Only an expiring boolean is shared. No origin station, private event,
// receipt, atlas, timestamp, or route is exposed to other visitors.
function publicStationArrival(p,now){
 return Number.isSafeInteger(p.stationAt)&&p.stationAt<=now&&now-p.stationAt<=PRESENCE_TTL_MS&&p.stationX===p.x&&p.stationY===p.y&&LANTERN_STATIONS.some(s=>s.x===p.x&&s.y===p.y);
}
async function otherVisitors(db,uid,now=Date.now()){
 const r=await db.prepare("SELECT json_extract(state_json,'$.player.publicId') AS publicId,json_extract(state_json,'$.player.name') AS name,json_extract(state_json,'$.player.x') AS x,json_extract(state_json,'$.player.y') AS y,json_extract(state_json,'$.player.style') AS style, json_extract(state_json,'$.player.stationArrival.x') AS stationX, json_extract(state_json,'$.player.stationArrival.y') AS stationY, json_extract(state_json,'$.player.stationArrival.at') AS stationAt, json_extract(state_json,'$.player.restBench.id') AS benchId, json_extract(state_json,'$.player.restBench.startId') AS benchStartId, json_extract(state_json,'$.player.restBench.startedAt') AS benchStartedAt, json_extract(state_json,'$.player.fishing.spot') AS fishSpot, json_extract(state_json,'$.player.fishing.item') AS fishItem, json_extract(state_json,'$.player.fishing.startedAt') AS fishStartedAt, json_extract(state_json,'$.player.fishing.readyAt') AS fishReadyAt, json_extract(state_json,'$.player.fishing.bait') AS fishBait, json_extract((SELECT state_json FROM public_worlds WHERE id=1),'$.minute') AS worldMinute FROM public_players WHERE user_id<>? AND active_at_ms>=? ORDER BY active_at_ms DESC LIMIT 24").bind(uid,now-PRESENCE_TTL_MS).all();
 return (r.results||[]).flatMap(p=>{if(!p.publicId||!mapPassable(p.x,p.y))return [];const fishingSpot=publicFishingPose(p);return [{id:"remote-"+p.publicId,name:p.name,x:p.x,y:p.y,style:playerStyle(p),role:"其他玩家",...(publicStationArrival(p,now)?{relocated:true}:{}),...(publicBenchPose(p)?{seated:true}:{}),...(fishingSpot?{fishingSpot}:{})}]});
}
const EMOTE_MARKERS=Object.values(PUBLIC_EMOTES).map(e=>e.marker),EMOTE_SQL_SLOTS=EMOTE_MARKERS.map(()=>"?").join(",");
function serverEmote(row){
 const preset=Object.entries(PUBLIC_EMOTES).find(([,e])=>e.marker===row.text)?.[0]||"wave";
 return {id:row.id,senderId:"remote-"+row.public_id,emote:preset,at:row.created_at_ms};
}
async function recentPublicEmotes(db,publicId,visitors,now){
 const allowed=new Set(["remote-"+publicId,...visitors.map(v=>v.id)]),seen=new Set(),out=[];
 const rows=await db.prepare("SELECT id,public_id,text,created_at_ms FROM public_messages WHERE kind='wave' AND created_at_ms>? AND created_at_ms<=? ORDER BY created_at_ms DESC,id DESC LIMIT 60").bind(now-PUBLIC_EMOTE_TTL_MS,now).all();
 for(const row of rows.results||[]){const e=serverEmote(row);if(allowed.has(e.senderId)&&!seen.has(e.senderId)){seen.add(e.senderId);out.push(e)}if(out.length>=25)break}
 return out;
}
// Lightweight anonymous lobby signals. Only a live waiting player at the
// actual activity location qualifies. No participant id, token or position
// is ever returned by the presence summary; joining still uses the CAS route.
function publicCoopSignals(w,visitors,now=Date.now(),benchVerified=false){
 if(!Number.isSafeInteger(w?.minute)||w.minute<0||!Array.isArray(visitors))return [];
 const day=Math.floor(w.minute/1440),out=[],peer=id=>visitors.find(v=>v.id==="remote-"+id),valid=r=>r&&typeof r.token==="string"&&Number.isSafeInteger(r.expiresAt)&&r.expiresAt>now&&r.expiresAt-now<=60000;
 const scenic=w.scenicPairRecord;
 if(valid(scenic)&&scenic.day===day&&scenic.placeId===SCENIC_PAIR_PLACES[day%SCENIC_PAIR_PLACES.length]&&!scenic.completedIds&&peer(scenic.waitingId)&&scenicPairNear(peer(scenic.waitingId),scenic.placeId))
  out.push({kind:"scenic",placeId:scenic.placeId,remainingMs:scenic.expiresAt-now});
 const butterfly=w.butterflyPairPending,point=butterflyAt(butterfly?.id,w.minute),spec=BUTTERFLY_SPECIES.find(s=>s.id===butterfly?.id);
 if(valid(butterfly)&&butterfly.day===day&&spec&&point&&!(w.butterflyPairRecords||[]).some(r=>r.day===day&&r.id===butterfly.id)&&butterflyPairNear(peer(butterfly.waitingId),point))
  out.push({kind:"butterfly",placeId:spec.place,speciesId:spec.id,remainingMs:butterfly.expiresAt-now});
 const board=travelerBoardRecord(w,now),opponent=peer(board?.starId);
 if(board?.phase==="waiting"&&valid(board)&&opponent&&landmarkNear(opponent,"plaza"))
  out.push({kind:"board",placeId:"plaza",remainingMs:board.expiresAt-now});
 const bench=w.benchPairPending,sitter=peer(bench?.waitingId);
 if(benchVerified&&valid(bench)&&bench.day===day&&Object.hasOwn(REST_BENCHES,bench.bench)&&visitorSeatedBench(sitter)?.id===bench.bench&&w.benchDoneDay!==day)
  out.push({kind:"bench",placeId:bench.bench,remainingMs:bench.expiresAt-now});
 // Relay offers are visible only after the bearer has really arrived at
 // the plaza, explicitly offered the bag, and remains live at the plaza.
 const relay=postRelayPending(w,now),bearer=relay?.phase==="offer"?peer(relay.firstId):null;
 if(relay?.phase==="offer"&&(w.postRelayDoneDay??w.postRelayRecords?.[0]?.day)!==day&&bearer&&landmarkNear(bearer,"plaza"))
  out.push({kind:"post-relay",placeId:"plaza",remainingMs:relay.expiresAt-now});
 const tower=w.towerSignalPending,sender=peer(tower?.waitingId);
 if(tower?.day===day&&w.towerSignalDoneDay!==day&&typeof tower.token==="string"&&Number.isSafeInteger(tower.expiresAt)&&tower.expiresAt>now&&tower.expiresAt-now<=TOWER_SIGNAL_TTL&&Number.isInteger(tower.pattern)&&TOWER_SIGNAL_PATTERNS[tower.pattern]&&sender&&landmarkNear(sender,"lighthouse"))
  out.push({kind:"tower-signal",placeId:"observatory",remainingMs:tower.expiresAt-now});
 const puzzle=lightPuzzleRecord(w,now),host=peer(puzzle?.starId);
 if(puzzle?.phase==="waiting"&&valid(puzzle)&&host&&landmarkNear(host,"plaza"))
  out.push({kind:"light-puzzle",placeId:"plaza",remainingMs:puzzle.expiresAt-now});
 return out.sort((a,b)=>a.remainingMs-b.remainingMs||a.kind.localeCompare(b.kind));
}
function lightPuzzleMapSnapshot(w,now){
 const r=lightPuzzleRecord(w,now);
 if(!r)return {phase:"empty",cells:lightPuzzleReplay(Math.floor(w.minute/1440),[]).cells};
 return {phase:r.phase,cells:r.board.cells,result:r.board.result,ply:r.moves.length,...(r.phase!=="finished"?{remainingMs:r.expiresAt-now}:{})};
}
async function presenceCoopSignals(db,uid,visitors,now){
 // Project only the small waiting records from the shared JSON, not a full
 // world read/migration or a second expensive path search on every heartbeat.
 const r=await db.prepare("SELECT json_extract(state_json,'$.minute') AS minute,json_extract(state_json,'$.seq') AS seq,json_extract(state_json,'$.scenicPairRecord') AS scenic,json_extract(state_json,'$.butterflyPairPending') AS butterfly,json_extract(state_json,'$.butterflyPairRecords') AS butterflyRecords,json_extract(state_json,'$.travelerBoardRecord') AS board,json_extract(state_json,'$.lightPuzzleRecord') AS puzzle,json_extract(state_json,'$.residentLampGame') AS residentLamp,json_extract(state_json,'$.benchPairPending') AS bench,json_extract(state_json,'$.benchPairRecords[0].day') AS benchDoneDay,json_extract(state_json,'$.towerSignalPending') AS towerSignal,json_extract(state_json,'$.towerSignalRecords[0].day') AS towerSignalDoneDay,json_extract(state_json,'$.postRelayRecord') AS postRelay,json_extract(state_json,'$.postRelayRecords[0].day') AS postRelayDoneDay FROM public_worlds WHERE id=?").bind(1).first();
 if(!r)return {signals:[],lightPuzzleMap:null,residentLampLive:null,worldMinute:null};
 const parse=x=>{try{return JSON.parse(x)}catch{return null}};
 const w={minute:r.minute,seq:r.seq,scenicPairRecord:parse(r.scenic),butterflyPairPending:parse(r.butterfly),butterflyPairRecords:parse(r.butterflyRecords)||[],travelerBoardRecord:parse(r.board),lightPuzzleRecord:parse(r.puzzle),benchPairPending:parse(r.bench),benchDoneDay:r.benchDoneDay,towerSignalPending:parse(r.towerSignal),towerSignalDoneDay:r.towerSignalDoneDay,postRelayRecord:parse(r.postRelay),postRelayDoneDay:r.postRelayDoneDay};
 // Verify the ORIGINAL registered seat, not merely a current seated boolean.
 // This extra minimal read is used only for another live matching sitter.
 const bench=w.benchPairPending,day=Math.floor(w.minute/1440),sitter=visitors.find(v=>v.id==="remote-"+bench?.waitingId);
 const benchVerified=!!(bench&&bench.day===day&&w.benchDoneDay!==day&&typeof bench.token==="string"&&Number.isSafeInteger(bench.expiresAt)&&bench.expiresAt>now&&bench.expiresAt-now<=BENCH_PAIR_TTL&&Object.hasOwn(REST_BENCHES,bench.bench)&&visitorSeatedBench(sitter)?.id===bench.bench&&await benchPairPeer(db,uid,w,now));
 // Only during the short active scene read authoritative resident state; no
 // private player save or additional client poll is needed. If the tick raced,
 // use the newer confirmed minute and never keep a stale live marker.
 const candidate=parse(r.residentLamp);let residentLampLive=null,worldMinute=r.minute;
 if(candidate&&candidate.startedAt===r.minute){const current=await getShared(db);worldMinute=current.world.minute;residentLampLive=residentLampLiveView(current.world)}
 return {signals:publicCoopSignals(w,visitors,now,benchVerified),lightPuzzleMap:lightPuzzleMapSnapshot(w,now),residentLampLive,worldMinute};
}
async function presence(env,uid){
 const db=env.DB,p=await getPublicPlayer(db,uid);await touchPublicPlayer(db,uid,p);
 const now=Date.now(),visitors=await otherVisitors(db,uid,now);
 const count=await db.prepare("SELECT COUNT(*) AS n FROM public_players WHERE active_at_ms>=?").bind(now-PRESENCE_TTL_MS).first();
 const [emotes,coop]=await Promise.all([recentPublicEmotes(db,p.personal.player.publicId,visitors,now),presenceCoopSignals(db,uid,visitors,now)]);
 return {visitors,online:Number(count?.n||0),at:now,emotes,coopSignals:coop.signals,lightPuzzleMap:coop.lightPuzzleMap,residentLampLive:coop.residentLampLive,worldMinute:coop.worldMinute};
}
async function publicMessages(db){
 const rows=await db.prepare("SELECT id,public_id,display_name,kind,text,created_at_ms FROM public_messages WHERE created_at_ms>=? AND NOT(kind='wave' AND text IN ("+EMOTE_SQL_SLOTS+")) ORDER BY created_at_ms DESC,id DESC LIMIT 60").bind(Date.now()-86400000,...EMOTE_MARKERS).all();
 return (rows.results||[]).reverse().map(r=>({id:r.id,senderId:"remote-"+r.public_id,name:r.display_name,kind:r.kind,text:r.text,at:r.created_at_ms}));
}
async function publicSocial(env,uid,body){
 const db=env.DB,p=await getPublicPlayer(db,uid),me=p.personal.player,now=Date.now();let text,kind;
 if(body.type==="wave"){
  const target=(await otherVisitors(db,uid,now)).find(x=>x.id===body.target);
  if(!target||!nearbyVisitorView(me,[target]).length)throw Object.assign(Error("请先沿3个合法通行格靠近仍在线的玩家。"),{status:400});
  kind="wave";text="向 "+target.name+" 挥了挥手 👋";
 }else if(body.type==="emote"){
  if(typeof body.emote!=="string"||!Object.hasOwn(PUBLIC_EMOTES,body.emote))throw Error("无效地图表情。");
  kind="wave";text=PUBLIC_EMOTES[body.emote].marker;
 }else if(body.type==="message"){
  kind="message";text=sText(body.message,160);if(!text)throw Error("请填写公开消息");
 }else throw Error("未知互动");
 // Atomic per-account cooldown; user IDs never returned by the public read API.
 const inserted=await db.prepare("INSERT INTO public_messages(id,user_id,public_id,display_name,kind,text,created_at_ms) SELECT ?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM public_messages WHERE user_id=? AND created_at_ms>?) RETURNING id").bind(crypto.randomUUID(),uid,me.publicId,me.name,kind,text,now,uid,now-3000).first();
 if(!inserted)throw Object.assign(Error("请间隔 3 秒再发送。"),{status:429});
 await db.prepare("DELETE FROM public_messages WHERE created_at_ms<? OR (kind='wave' AND text IN ("+EMOTE_SQL_SLOTS+") AND created_at_ms<=?)").bind(now-86400000,...EMOTE_MARKERS,now-PUBLIC_EMOTE_TTL_MS).run();
 await touchPublicPlayer(db,uid,p);return {messages:await publicMessages(db),...(kind==="wave"?{emotes:[serverEmote({id:inserted.id,public_id:me.publicId,text,created_at_ms:now})],at:now}:{})};
}
async function publicResponse(env,uid,extra={}){
 const db=env.DB,row=await getShared(db),p=await getPublicPlayer(db,uid);await touchPublicPlayer(db,uid,p);
 const world=playerView(row.world,p.personal);world.relationshipNetwork=relationshipView(row.world);world.relationshipTimeline=residentSocialArchiveView(row.world);delete world.residentSocialArchive;world.player.style=playerStyle(world.player);world.visitors=await otherVisitors(db,uid);
 world.travelerBoard=travelerBoardView(row.world,p.personal.player,world.visitors);
 world.lightPuzzle=lightPuzzleView(row.world,p.personal.player,world.visitors);
 if(world.butterflyPair.pending&&!world.butterflyPair.pending.mine){
 const point=butterflyAt(world.butterflyPair.pending.id,row.world.minute),peer=await scenicWaitingPeer(db,uid,row.world.butterflyPairPending.waitingId,Date.now());
 world.butterflyPair.peerNear=!!peer&&butterflyPairNear(peer,point);
 const path=butterflyPairMeetupPath(world.player,peer,point);
 world.butterflyPair.ready=path?.length===0;world.butterflyPair.approachSteps=path?.length??null;
 }
 if(world.postRelay.phase==="offer"&&!world.postRelay.role){const peer=await scenicWaitingPeer(db,uid,row.world.postRelayRecord.firstId,Date.now()),path=scenicMeetupPath(p.personal.player,peer,"plaza");world.postRelay.ready=path?.length===0;world.postRelay.approachSteps=path?.length??null;}
 if(world.towerSignal.count===1&&!world.towerSignal.waitingMine&&world.towerSignal.nearReply){const peer=await scenicWaitingPeer(db,uid,row.world.towerSignalPending.waitingId,Date.now());world.towerSignal.ready=!!peer&&landmarkNear(peer,"lighthouse");}
 world.scenicPair.meetup=await scenicMeetupStatus(db,uid,row.world,p.personal.player,world.scenicPair,Date.now());
 if(world.benchPair.count===1&&!world.benchPair.waitingMine&&benchPairSeat(row.world,p.personal)?.id===world.benchPair.bench)world.benchPair.ready=!!(await benchPairPeer(db,uid,row.world,Date.now()));
 return {world,revision:row.revision,playerRevision:p.revision,worldMode:"public",model:await modelDetails(env,uid,"public"),...extra};
}
async function savePublicPlayer(db,uid,rev,p,worldRevision){
 const guard=worldRevision===undefined?"":" AND EXISTS(SELECT 1 FROM public_worlds WHERE id=1 AND revision=?)";
 const result=await db.prepare("UPDATE public_players SET revision=revision+1,state_json=?,active_at_ms=? WHERE user_id=? AND revision=?"+guard).bind(JSON.stringify(p),Date.now(),uid,rev,...(worldRevision===undefined?[]:[worldRevision])).run();
 if(result.meta.changes!==1)throw Object.assign(Error("你的存档刚在另一个窗口变化，请重新同步。"),{status:409});
}
// The two save rows must change together. D1 batch executes in a single
// SQLite transaction. The guarded personal write first checks BOTH revisions;
// the shared write checks a unique, private transaction nonce written by it.
// A competing request cannot debit inventory without a meal, recover
// shared needs twice, or write an unmatched private exchange. No migration is needed.
async function sharePublicSupport(env,uid,body,row,p){
 if(body.revision!==row.revision||body.playerRevision!==p.revision)throw Object.assign(Error("小镇状态已变化，请重新同步。"),{status:409});
 const db=env.DB,w=playerView(row.world,p.personal,false);
 const target=body.type==="travelerParcel"&&body.operation==="send"?(await otherVisitors(db,uid)).find(v=>v.id===body.target):null;
 const receipt=body.type==="islandChartSubmit"?islandChartSubmit(w,body,row.world):body.type==="patrolReport"?patrolReportAction(w,body,row.world):body.type==="starAtlas"?starAtlasAction(w,body,row.world):body.type==="readerShelf"?readerShelfAction(w,body,row.world):body.type==="communitySoup"?communitySoupAction(w,body,row.world):body.type==="travelerParcel"?parcelAction(w,body,row.world,target):body.type==="shareMeal"?shareMealAction(w,body,row.world):body.type==="travelerCompany"?travelerCompanyAction(w,body,row.world):body.type==="trailInstall"?trailInstall(w,body,row.world):body.type==="bakeryDonate"?bakeryDonate(w,body,row.world):body.type==="orchardRetail"?orchardRetailAction(w,body,row.world):body.type==="bakeryRetail"?bakeryRetailAction(w,body,row.world):body.type==="marketBreadOpen"?marketBreadOpenAction(w,body,row.world):body.type==="marketMealDonate"?marketMealDonate(w,body,row.world):body.type==="cafePantryDonate"?cafePantryDonate(w,body,row.world):body.type==="workshopMaterial"?workshopMaterialAction(w,body,row.world):body.type==="travelerBasket"?travelerBasketAction(w,body,row.world):body.type==="communityGarden"?communityGardenAction(w,body,row.world):body.type==="coastMosaic"?coastMosaicAction(w,body,row.world):body.type==="flowerStand"?flowerStandAction(w,body,row.world):aquariumDonate(w,body,row.world);
 const personal={...extractPersonal(w),supportCommit:crypto.randomUUID()};
 const now=Date.now();
 const writes=await db.batch([
  db.prepare("UPDATE public_players SET revision=revision+1,state_json=?,active_at_ms=? WHERE user_id=? AND revision=? AND EXISTS(SELECT 1 FROM public_worlds WHERE id=1 AND revision=?)").bind(JSON.stringify(personal),now,uid,p.revision,row.revision),
  db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1 AND revision=? AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=? AND json_extract(state_json,'$.supportCommit')=?)").bind(JSON.stringify(row.world),row.revision,uid,p.revision+1,personal.supportCommit)
 ]);
 if(writes.some(r=>r.meta.changes!==1))throw Object.assign(Error("小镇刚刚变化，请重新同步。"),{status:409});
 return publicResponse(env,uid,{receipt});
}
async function publicAction(env,uid,body){
 const db=env.DB,type=body.type;if(!db)throw Object.assign(Error("数据库尚未配置"),{status:503});
 if(type==="homeRest")throw Error("共享小镇不允许单人跳过夜晚。请切换个人小镇。");
 if(type==="lantern")return lightLantern(env,uid,body);
 if(type==="postRelay")return postRelayAction(env,uid,body);
 if(type==="towerSignal")return towerSignalAction(env,uid,body);
 if(type==="scenicPair")return scenicPairAction(env,uid,body);
 if(type==="benchPair")return benchPairAction(env,uid,body);
 if(type==="butterflyPair")return butterflyPairAction(env,uid,body);
 if(type==="travelerBoard")return travelerBoardAction(env,uid,body);
 if(type==="lightPuzzle")return lightPuzzleAction(env,uid,body);
 if(type==="aiStep"||type==="aiPlan"||type==="chat"&&body.mode!=="rule"&&!residentNeedReflectionIntent(sText(body.message,400))&&!portableRationHeardIntent(sText(body.message,400))&&!harborNoteIntent(sText(body.message,400))&&!mapDirectionQuery(sText(body.message,400))&&!starShareQuery(body.message)&&!flowerStudyQuery(body.message)&&!workshopMaterialIntent(sText(body.message,400))&&!islandChartIntent(sText(body.message,400))&&!patrolReportIntent(sText(body.message,400))&&!ruinsSurveyIntent(sText(body.message,400)))requireModel(env,uid,"public");
 const row=await getShared(db),p=await getPublicPlayer(db,uid),now=Date.now();
 if(type==="residentFruitOpen"||type==="residentBenchOpen"||type==="streetCare"||type==="forestInvite"||type==="localHobbyInvite"||type==="harborWatch"||type==="orchardWeatherOpen"||type==="parkSeasonOpen"||type==="starShareOpen"||type==="portableRationOpen"||type==="harborBreakOpen"||type==="harborNoteOpen"||type==="bayShelterOpen"||type==="bakerySurplusOpen"||type==="bakeryLabOpen"||type==="workshopFollowupOpen"||type==="cafeFeedbackOpen"||type==="cafeStoryOpen"||type==="libraryBookClubOpen"||type==="residentLampOpen"){
  if(body.revision!==row.revision||body.playerRevision!==p.revision)throw Object.assign(Error("小镇状态已变化，请重新同步。"),{status:409});
  const receipt=(type==="residentFruitOpen"?residentFruitOpenAction:type==="residentBenchOpen"?residentBenchOpenAction:type==="streetCare"?streetCareAction:type==="forestInvite"?forestInviteAction:type==="harborWatch"?harborSamplingOpenAction:type==="orchardWeatherOpen"?orchardWeatherOpenAction:type==="harborBreakOpen"?harborBreakOpenAction:type==="harborNoteOpen"?harborNoteOpenAction:type==="bayShelterOpen"?bayShelterOpenAction:type==="bakerySurplusOpen"?bakerySurplusOpenAction:type==="portableRationOpen"?portableRationOpenAction:type==="parkSeasonOpen"?parkSeasonOpenAction:type==="starShareOpen"?starShareOpenAction:type==="bakeryLabOpen"?bakeryLabOpenAction:type==="workshopFollowupOpen"?workshopFollowupOpenAction:type==="cafeStoryOpen"?cafeStoryOpenAction:type==="cafeFeedbackOpen"?cafeFeedbackOpenAction:type==="libraryBookClubOpen"?libraryBookClubOpenAction:type==="residentLampOpen"?residentLampOpenAction:localHobbyInviteAction)({player:p.personal.player},body,row.world);
  const result=await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1 AND revision=? AND EXISTS(SELECT 1 FROM public_players WHERE user_id=? AND revision=?)").bind(JSON.stringify(row.world),row.revision,uid,p.revision).run();
  if(result.meta.changes!==1)throw Object.assign(Error("小镇状态已变化，请重新同步。"),{status:409});
  return publicResponse(env,uid,{receipt});
 }
 if(type==="islandChartSubmit"||type==="patrolReport"||type==="starAtlas"||type==="readerShelf"||type==="shareMeal"||type==="travelerCompany"||type==="aquariumDonate"||type==="trailInstall"||type==="bakeryDonate"||type==="orchardRetail"||type==="bakeryRetail"||type==="marketBreadOpen"||type==="marketMealDonate"||type==="cafePantryDonate"||type==="workshopMaterial"||type==="travelerBasket"||type==="communityGarden"||type==="coastMosaic"||type==="flowerStand"||type==="travelerParcel"||type==="communitySoup")return sharePublicSupport(env,uid,body,row,p);
 // Cheap movement ticks never wait for a provider. Public clock remains a single CAS.
 if(type==="ruleStep"||type==="aiStep"||type==="aiPlan"||type==="create"){
  if(type!=="aiPlan"&&body.revision!==row.revision){
   if(type!=="create")return publicResponse(env,uid,{skipped:"共享小镇已由其他玩家推进。"});
   throw Object.assign(Error("共享小镇刚刚变化，请重试。"),{status:409});
  }
  const w=row.world;
  if(type==="create"){
   createNPC(w,body);
   const wr=await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1 AND revision=?").bind(JSON.stringify(w),row.revision).run();
   if(wr.meta.changes!==1)throw Object.assign(Error("共享小镇刚刚变化，请重试。"),{status:409});
   return publicResponse(env,uid);
  }
  if(type==="ruleStep"){
   if(now-row.last_step_ms<PUBLIC_STEP_MS)return publicResponse(env,uid,{skipped:"共享小镇每 7 秒最多推进一次。"});
   // The region is discovered by any real online visitor. Store only an
   // anonymous world timestamp, never player identity or private stamps.
   if(!valleyExplorationOpen(w)){
    if(!openValleyExploration(w,[p.personal.player]))openValleyExploration(w,await otherVisitors(db,uid,now));
   }
   advanceLife(w,now);
   const wr=await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=?,last_step_ms=? WHERE id=1 AND revision=? AND last_step_ms<=?").bind(JSON.stringify(w),now,row.revision,now-PUBLIC_STEP_MS).run();
   return publicResponse(env,uid,wr.meta.changes===1?{}:{skipped:"共享小镇已被其他玩家推进。"});
  }
  return planLife(env,uid,"public",type==="aiPlan");
 }
 // Personal activities read the current public NPC positions but write only this player's data.
 if(body.playerRevision!==p.revision)throw Object.assign(Error("你的存档已变化，请重新同步。"),{status:409});
 const w=playerView(row.world,p.personal,false);let extra={};const fishTourGuard=type==="fish"&&["cast","reel"].includes(body.operation)&&w.player.fishTour&&fishTourView(w).status==="active";
 if(type==="move"||type==="movePath"){const from={x:w.player.x,y:w.player.y};extra.path=type==="move"?movePlayer(w,body):movePlayerPath(w,body);if(type==="movePath")extra.keyboard=true;const greet=travelerArrivalGreeting(w,from,extra.path);if(greet)extra.greeting=greet}
 else if(type==="adventure"){extra=adventureAction(w,body,now)}
 else if(type==="travelerGreetingAnswer"){
  if(body.revision!==row.revision)throw Object.assign(Error("居民位置或小镇时钟已变化，请同步。"),{status:409});
  extra.receipt=travelerGreetingAnswerAction(w,body);
 }
 else if(type==="meetup"){
  const plan=visitorMeetupRoute(w.player,await otherVisitors(db,uid,now),body.target);
  if(!plan||!plan.path||!plan.destination)throw Error("该旅人不在当前在线名单或没有可通行的会合路线。");
  extra.path=movePlayer(w,plan.destination);extra.meetup={id:plan.target.id,x:plan.target.x,y:plan.target.y};
  extra.receipt=plan.path.length?"已按最新位置规划会合路线。对方继续移动时，请再次点击前往。":"你已在该旅人的2个可通行格内。";
 }
 else if(type==="profile"){
  const name=sText(body.name,12);
  if(!name||name!==String(body.name||"").trim()||!Number.isInteger(body.style)||body.style<0||body.style>=PLAYER_STYLES.length)throw Error("请填写 1–12 字的昵称并选择外观。");
  w.player.name=name;w.player.style=body.style;
 }
 else if(type==="lampPatrol"){if(body.revision!==row.revision)throw Object.assign(Error("夜巡时段已变化，请同步。"),{status:409});extra.receipt=lampPatrolAction(w,body);}
 else if(type==="riverSkip")extra.receipt=riverSkipAction(w,body);
 else if(type==="eastRun")extra.receipt=eastRunAction(w,body);
 else if(type==="bridgeWalkOpen")extra.receipt=bridgeWalkOpenAction(w,body);
 else if(type==="travelBookmark")extra.receipt=travelBookmarkAction(w,body);
 else if(type==="quest")questAction(w,body.npc);
 else if(type==="economy"){if(body.operation==="gift"&&body.item==="moonBouquet"&&body.revision!==row.revision)throw Object.assign(Error("居民位置已变化，请同步。"),{status:409});extra.receipt=economyAction(w,body)}
 else if(type==="marketOrder"){if(body.revision!==row.revision)throw Object.assign(Error("今日料理订单刚刚变化，请重新同步。"),{status:409});extra.receipt=marketOrderAction(w,body)}
 else if(type==="farm"){if(["seedDryStart","seedDryCollect","plantSaved"].includes(body.operation)&&body.revision!==row.revision)throw Object.assign(Error("小镇时钟已变化，请同步。"),{status:409});extra.receipt=farmAction(w,body);}
 else if(type==="postSort"){if(body.revision!==row.revision)throw Object.assign(Error("小镇日期或练习状态已变化，请同步。"),{status:409});extra.receipt=postSortAction(w,body);}
 else if(type==="workshopCircuit"){if(body.revision!==row.revision)throw Object.assign(Error("小镇日期或拼图状态已变化，请同步。"),{status:409});extra.receipt=workshopCircuitAction(w,body);}
 else if(type==="postalReview"){if(body.revision!==row.revision)throw Object.assign(Error("邮路巡访状态已变化，请重新同步。"),{status:409});extra.receipt=postalReviewAction(w,body);}
 else if(type==="harborWitness"){if(body.revision!==row.revision)throw Object.assign(Error("码头试钓状态已变化，请重新同步。"),{status:409});extra.receipt=harborWitnessAction(w,body);}
 else if(type==="fishTour"){if(body.revision!==row.revision)throw Object.assign(Error("汐舟或世界时间已变化，请重新同步。"),{status:409});extra.receipt=fishTourAction(w,body);}
 else if(type==="fish"){if((body.spot==="reedbank"||body.operation==="release"||fishTourGuard)&&body.revision!==row.revision)throw Object.assign(Error("潮岸状态已变化，请重新同步。"),{status:409});extra.receipt=fishAction(w,body);}
 else if(type==="starLink"){if(body.revision!==row.revision)throw Object.assign(Error("居民状态已变化，请重新同步。"),{status:409});extra.receipt=starLinkAction(w,body)}
 else if(type==="gather"){if(seasonalGatherNode(body.node)&&body.revision!==row.revision)throw Object.assign(Error("小镇季节和天气或潮汐已同步，请重新确认采集时机。"),{status:409});extra.receipt=gatherAction(w,body)}
 else if(type==="pet"){if(body.revision!==row.revision)throw Object.assign(Error("小镇时间或天气已变化，请同步。"),{status:409});extra.receipt=travelPetAction(w,body);}
 else if(type==="house")extra.receipt=houseAction(w,body);
 else if(type==="explore")extra.receipt=explorationAction(w,body);
 else if(type==="tour")extra.receipt=tourAction(w,body);
 else if(type==="restBench"){if(body.revision!==row.revision)throw Object.assign(Error("世界时间已变化，请再次确认。"),{status:409});extra.receipt=restBenchAction(w,body);}
 else if(type==="benchPicnic"){if(body.revision!==row.revision)throw Object.assign(Error("野餐时间已变化，请同步。"),{status:409});extra.receipt=picnicAction(w,body);}
 else if(type==="starRiddle")extra.receipt=starRiddleAction(w,body);
 else if(type==="libraryNewsDiscussion"){if(body.revision!==row.revision)throw Object.assign(Error("居民阅读状态已变化，请同步。"),{status:409});extra.receipt=libraryNewsDiscussionAction(w,body,row.world);}
 else if(type==="libraryTrail"){if(body.revision!==row.revision)throw Object.assign(Error("小镇状态已变化，请重新同步。"),{status:409});extra.receipt=libraryTrailAction(w,body)}
 else if(type==="nature")extra.receipt=natureAction(w,body);
 else if(type==="residentPortrait"){if(body.revision!==row.revision)throw Object.assign(Error("居民状态已变化，请同步。"),{status:409});extra.receipt=residentPortraitAction(w,body);}
 else if(type==="driftBottle"){if(body.revision!==row.revision)throw Object.assign(Error("潮汐时段已变化，请重新同步。"),{status:409});extra.receipt=driftBottleAction(w,body);}
 else if(type==="butterfly"){if(body.revision!==row.revision)throw Object.assign(Error("蝴蝶位置刚变化，请同步。"),{status:409});extra.receipt=butterflyAction(w,body);}
 else if(type==="artistExhibit"){if(body.revision!==row.revision)throw Object.assign(Error("画展已变化，请重新同步。"),{status:409});extra.receipt=artistExhibitAction(w,body);}
 else if(type==="starReading"){if(body.revision!==row.revision)throw Object.assign(Error("居民星谱状态已变化，请重新同步。"),{status:409});extra.receipt=starReadingAction(w,body);}
 else if(type==="starChart"){if(body.revision!==row.revision)throw Object.assign(Error("星图时段已变化，请重新同步。"),{status:409});extra.receipt=starChartAction(w,body);}
 else if(type==="islandChartObserve"){if(body.revision!==row.revision)throw Object.assign(Error("小镇状态已变化，请重新同步。"),{status:409});extra.receipt=islandChartObserve(w,body)}
 else if(type==="tideSurvey"){if(body.revision!==row.revision)throw Object.assign(Error("潮相或小镇状态已变化，请重新同步。"),{status:409});extra.receipt=tideSurveyAction(w,body)}
 else if(type==="tideLesson"){if(body.revision!==row.revision)throw Object.assign(Error("潮汐或居民状态已变化，请重新同步。"),{status:409});extra.receipt=tideLessonAction(w,body)}
 else if(type==="professionWitness"){if(body.revision!==row.revision)throw Object.assign(Error("居民状态已变化，请重新同步。"),{status:409});extra.receipt=professionWitnessAction(w,body)}
 else if(type==="seasonFair")extra.receipt=fairAction(w,body);
 else if(type==="courier"||type==="courierApproach"){
  if(body.revision!==row.revision)throw Object.assign(Error("小镇状态已变化，请重新同步。"),{status:409});
  if(type==="courier")extra.receipt=courierAction(w,body);else{extra.path=courierApproach(w,body);extra.receipt=extra.path.length?"已按收件居民当前位置规划路线。":"已在收件居民附近。"}
 }
 else if(type==="mail"){if(body.operation==="reply"&&body.revision!==row.revision)throw Object.assign(Error("居民状态已变化，请重新同步。"),{status:409});extra.receipt=townMailAction(w,body);}
 else if(type==="hobbySignalApproach"){
  if(body.revision!==row.revision)throw Object.assign(Error("居民活动已变化，请重新同步。"),{status:409});
  extra.path=hobbySignalApproach(w,body,row.world);extra.receipt="已按当前实际休闲地点规划会合，抵达后再确认交流。";
 }
 else if(type==="hobbyCompanion"){
  if(body.revision!==row.revision)throw Object.assign(Error("居民活动已变化，请重新同步。"),{status:409});
  extra.receipt=hobbyCompanionAction(w,body,row.world);
 }
 else if(type==="friendshipMoment"||type==="friendshipApproach"){
  if(body.revision!==row.revision)throw Object.assign(Error("小镇状态已变化，请重新同步。"),{status:409});
  if(type==="friendshipMoment")extra.receipt=friendshipMomentAction(w,body);else{extra.path=friendshipApproach(w,body);extra.receipt=extra.path.length?"已规划前往当前空闲居民；抵达后查看小聚话题。":"已在居民附近，可以查看小聚话题。"}
 }
 else if(type==="story"){if(body.id===DISTRICT_STORY.id&&body.revision!==row.revision)throw Object.assign(Error("街区现场已变化，请重新同步。"),{status:409});extra.receipt=storyAction(w,body);}
 else if(type==="daily")extra.receipt=dailyAction(w,body);
 else if(type==="chat"){
  const n=w.npcs.find(n=>n.id===body.npc);if(!n||!near(w,n))throw Error("请先走到居民附近");
  const q=sText(body.message,400);if(!q)throw Error("请填写消息");
  if(friendshipArchiveIntent(q))w.relationshipTimeline=residentSocialArchiveView(row.world);
  const archive=friendshipArchiveChatContext(w,n,q);
  if(body.mode==="rule"||residentNeedReflectionIntent(q)||harborNoteIntent(q)||portableRationHeardIntent(q)||mapDirectionQuery(q)||ruinsSurveyIntent(q)||workshopMaterialIntent(q)||islandChartIntent(q)||patrolReportIntent(q)||adventureDailyPatrolIntent(q)||starShareQuery(q)||flowerStudyQuery(q)||districtStoryQuery(q)||archive&&!archive.records.length||residentAtlasQuery(q)&&(n.id!=="ye"||!residentAtlasHistory(w).length))extra.reply=recordChat(w,n,ruleReply(w,n,q),q,"rule");
  else{await reserve(env,uid);const selection=chatMemorySelection(w,n,q),candidates=selection.candidates,m=await complete(env,CHAT_SYSTEM+(!selection.friendshipArchive&&residentWalkDayQuery(q)?WALK_DAY_CHAT_SYSTEM:"")+(!selection.friendshipArchive&&nightRestQuery(q)?NIGHT_REST_CHAT_SYSTEM:"")+(selection.harborSampling?HARBOR_SAMPLING_CHAT_SYSTEM:"")+(selection.parkSeason?PARK_SEASON_CHAT_SYSTEM:"")+(selection.bakeryLab?BAKERY_LAB_CHAT_SYSTEM:"")+(selection.friendshipArchive?FRIENDSHIP_ARCHIVE_CHAT_SYSTEM:"")+(selection.residentAtlasRecall?ATLAS_CHAT_SYSTEM:""),{resident:selection.friendshipArchive||selection.pastRecall?{id:n.id,name:n.name,role:n.role,personality:n.personality}:compactNPC(n,w,0),player:w.player.name,question:q,residentWalk:selection.friendshipArchive||selection.pastRecall?undefined:residentWalkDayChatContext(w,n,q),nightRest:!selection.friendshipArchive&&!selection.pastRecall&&nightRestQuery(q)?nightRestChatContext(w,n):undefined,relevantMemories:selection.relevantMemories,currentPlan:selection.currentPlan===true||undefined,routineForecast:selection.routineForecast,residentAtlasRecall:selection.residentAtlasRecall===true||undefined,todayActivity:selection.todayActivity,gardenRecall:selection.gardenRecall===true,harborSampling:selection.friendshipArchive||selection.pastRecall?undefined:harborSamplingChatContext(w,n,q),parkSeason:selection.parkSeason,bakeryLab:selection.bakeryLab,friendshipArchive:selection.friendshipArchive,previousChat:selection.residentAtlasRecall||selection.todayActivity||selection.gardenRecall||selection.harborSampling||selection.parkSeason||selection.bakeryLab||selection.friendshipArchive?[]:previousDialogueContext(n,q),quest:selection.friendshipArchive||selection.pastRecall?undefined:w.quest,story:selection.friendshipArchive||selection.pastRecall?undefined:storyContext(w,n),daily:selection.friendshipArchive||selection.pastRecall?undefined:dailyContext(w,n),letters:selection.friendshipArchive||selection.pastRecall?undefined:mailContext(w,n),chronicle:selection.friendshipArchive||selection.pastRecall?undefined:chronicleContext(w,n,q),world:selection.currentPlan||selection.residentAtlasRecall||selection.todayActivity||selection.gardenRecall||selection.harborSampling||selection.parkSeason||selection.bakeryLab||selection.friendshipArchive?[]:row.world.events.slice(-8).map(e=>({kind:e.kind,text:e.text})),location:n.destination?"前往"+PLACES[n.destination].name+"的街道":PLACES[n.location].name,time:clockDisplay(w.minute),climate:climateContext(w.minute)},240);extra.reply=recordChat(w,n,m.parsed,q,"ai",candidates);extra.usage=m.usage;extra.providerModel=m.model}
 }else throw Error("未知操作");
 if(type==="adventure"&&body.operation==="pulse"&&extra.skipped)return publicResponse(env,uid,extra);
 if(extra.path?.adventureMovement)extra.adventureMovement=extra.path.adventureMovement;
 await savePublicPlayer(db,uid,p.revision,extractPersonal(w),(extra.adventureMovement||extra.greeting||["adventure","travelerGreetingAnswer","hobbySignalApproach","hobbyCompanion","libraryNewsDiscussion","friendshipMoment","friendshipApproach","libraryTrail","courier","courierApproach","professionWitness","marketOrder","starLink","islandChartObserve","tideSurvey","tideLesson","starChart","starReading","artistExhibit","fishTour","butterfly","driftBottle","residentPortrait","lampPatrol","harborWitness","postalReview","postSort","workshopCircuit","pet","benchPicnic"].includes(type)||type==="farm"&&["seedDryStart","seedDryCollect","plantSaved"].includes(body.operation)||type==="economy"&&body.operation==="gift"&&body.item==="moonBouquet"||fishTourGuard||type==="fish"&&body.spot==="reedbank"||type==="gather"&&seasonalGatherNode(body.node)||type==="story"&&(body.id===DISTRICT_STORY.id||body.id===SOUP_STORY.id&&body.operation==="finish"))?row.revision:undefined);
 return publicResponse(env,uid,extra);
}
