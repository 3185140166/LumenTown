// Optional PvE is personal to each traveler/save. The shared town and its
// residents keep their existing life loop; combat neither calls nor trusts AI.
const ADVENTURE_LEVEL_MAX=20, ADVENTURE_ATTACK_MS=550, ADVENTURE_RESPAWN_MIN=60, ADVENTURE_FOCUS_MAX=3, ADVENTURE_LEASH=5;
const ADVENTURE_LOOT=Object.freeze({mossGel:{name:"星苔凝胶",icon:"🟢",salePrice:2},wing:{name:"夜林薄翼",icon:"🪽",salePrice:3},shard:{name:"潮晶碎片",icon:"💎",salePrice:4}});
const ADVENTURE_ZONES=Object.freeze({
 grove:Object.freeze({id:"grove",name:"风铃林外缘",x:53,y:26,minX:52,maxX:58,minY:24,maxY:28,level:1,color:"#d8dfa1"}),
 dusk:Object.freeze({id:"dusk",name:"暮影林地",x:56,y:33,minX:53,maxX:58,minY:32,maxY:35,level:2,color:"#c9b9df"}),
 reef:Object.freeze({id:"reef",name:"潮晶荒滩",x:64,y:36,minX:62,maxX:66,minY:35,maxY:39,level:3,color:"#92d3d4"})
});
const ADVENTURE_MONSTERS=Object.freeze({
 moss1:Object.freeze({id:"moss1",kind:"slime",name:"星苔史莱姆",zone:"grove",x:53,y:26,level:1,hp:12,attack:4,defense:0,xp:12,coins:3,loot:"mossGel",quantity:1}),
 moss2:Object.freeze({id:"moss2",kind:"slime",name:"星苔史莱姆",zone:"grove",x:57,y:24,level:1,hp:12,attack:4,defense:0,xp:12,coins:3,loot:"mossGel",quantity:1}),
 moss3:Object.freeze({id:"moss3",kind:"slime",name:"星苔史莱姆",zone:"grove",x:55,y:27,level:1,hp:12,attack:4,defense:0,xp:12,coins:3,loot:"mossGel",quantity:1}),
 bat1:Object.freeze({id:"bat1",kind:"bat",name:"暮影蝙蝠",zone:"dusk",x:56,y:33,level:2,hp:21,attack:7,defense:1,xp:18,coins:4,loot:"wing",quantity:1}),
 bat2:Object.freeze({id:"bat2",kind:"bat",name:"暮影蝙蝠",zone:"dusk",x:54,y:34,level:2,hp:21,attack:7,defense:1,xp:18,coins:4,loot:"wing",quantity:1}),
 crab1:Object.freeze({id:"crab1",kind:"crab",name:"潮晶蟹",zone:"reef",x:64,y:36,level:3,hp:32,attack:10,defense:2,xp:30,coins:6,loot:"shard",quantity:1}),
 crab2:Object.freeze({id:"crab2",kind:"crab",name:"潮晶蟹",zone:"reef",x:66,y:36,level:3,hp:32,attack:10,defense:2,xp:30,coins:6,loot:"shard",quantity:1}),
 guardian:Object.freeze({id:"guardian",kind:"guardian",name:"晶壳守卫",zone:"reef",x:65,y:38,level:4,hp:48,attack:13,defense:3,xp:45,coins:9,loot:"shard",quantity:2})
});
// Each four-step route is a closed walk, wholly inside its own zone.
const ADVENTURE_PATROLS=Object.freeze(Object.fromEntries(Object.entries({
 moss1:[[53,26],[54,26],[55,26],[54,26]],moss2:[[57,24],[58,24],[58,25],[58,24]],moss3:[[55,27],[55,28],[54,28],[55,28]],
 bat1:[[56,33],[57,33],[58,33],[57,33]],bat2:[[54,34],[55,34],[56,34],[55,34]],
 crab1:[[64,36],[65,36],[65,37],[65,36]],crab2:[[66,36],[66,37],[66,38],[66,37]],guardian:[[65,38],[65,39],[66,39],[65,39]]
}).map(([id,points])=>[id,Object.freeze(points.map(([x,y])=>Object.freeze({x,y})))])));
function adventurePatrol(m,minute){
 const points=ADVENTURE_PATROLS[m.id],step=Math.floor((minute-480)/30);
 return points[((step%points.length)+points.length)%points.length];
}
// Each creature has an exclusive, connected territory around its own
// patrol cells. Chase/return never enter another creature's territory or
// the town, even when multiple encounters are active for one traveler.
const ADVENTURE_NEIGHBORS=Object.freeze([[0,-1],[-1,0],[1,0],[0,1]].map(v=>Object.freeze(v)));
function adventureDistance(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y)}
function adventureInside(z,p){return !!p&&p.x>=z.minX&&p.x<=z.maxX&&p.y>=z.minY&&p.y<=z.maxY}
function adventureTerritoryOwner(zone,p){
 if(!adventureInside(ADVENTURE_ZONES[zone],p)||!mapPassable(p.x,p.y))return null;
 let best=null,distance=Infinity;
 for(const m of Object.values(ADVENTURE_MONSTERS)){
  if(m.zone!==zone)continue;
  const d=Math.min(...ADVENTURE_PATROLS[m.id].map(t=>adventureDistance(t,p)));
  if(d<distance||d===distance&&m.id<best){distance=d;best=m.id}
 }
 return best;
}
function adventureTerritory(m,p){return adventureTerritoryOwner(m.zone,p)===m.id&&adventureDistance(m,p)<=ADVENTURE_LEASH}
function adventureTerritoryRoute(m,from,to){
 if(!adventureTerritory(m,from)||!adventureTerritory(m,to))return null;
 const queue=[{x:from.x,y:from.y,path:[]}],seen=new Set([from.x+","+from.y]);
 for(let i=0;i<queue.length;i++){
  const q=queue[i];if(q.x===to.x&&q.y===to.y)return q.path;
  for(const [dx,dy] of ADVENTURE_NEIGHBORS){const next={x:q.x+dx,y:q.y+dy},key=next.x+","+next.y;if(seen.has(key)||!adventureTerritory(m,next))continue;seen.add(key);queue.push({...next,path:[...q.path,next]})}
 }
 return null;
}
function adventureSavedPosition(m,r){
 const point={x:r?.x,y:r?.y};
 return Number.isInteger(point.x)&&Number.isInteger(point.y)&&adventureTerritoryRoute(m,m,point)?point:ADVENTURE_PATROLS[m.id][0];
}
// Meet a future actual patrol tile exactly, rather than teleport at the
// end of the return. The first legal path with enough time is deterministic.
function adventureReturnPlan(m,from,minute){
 for(let n=1;n<=20;n++){
  const end=minute+n*30,path=adventureTerritoryRoute(m,from,adventurePatrol(m,end));
  if(path&&path.length<=n)return {end,path};
 }
 return null;
}
function adventureReturning(m,r,minute){
 if(!Number.isSafeInteger(r?.returnMinute)||r?.hp!==m.hp||r.returnMinute<0||r.returnMinute>minute||minute-r.returnMinute>600)return null;
 const start=adventureSavedPosition(m,r),plan=adventureReturnPlan(m,start,r.returnMinute);
 if(!plan||minute>=plan.end)return null;
 const step=Math.min(plan.path.length,Math.floor((minute-r.returnMinute)/30));
 return {position:step?plan.path[step-1]:start,remaining:plan.end-minute};
}
function adventureReturnRecord(m,r,minute){return {hp:m.hp,...adventureSavedPosition(m,r),returnMinute:minute}}
function adventureRetreatPath(p){
 const z=adventureZoneAt(p);if(!z||!mapPassable(p.x,p.y))return null;
 const queue=[{x:p.x,y:p.y,path:[]}],seen=new Set([p.x+","+p.y]);
 for(let i=0;i<queue.length;i++){
  const q=queue[i];if(!adventureZoneAt(q))return q.path;
  for(const [dx,dy] of ADVENTURE_NEIGHBORS){const next={x:q.x+dx,y:q.y+dy},key=next.x+","+next.y;if(seen.has(key)||!mapPassable(next.x,next.y))continue;seen.add(key);queue.push({...next,path:[...q.path,next]})}
 }
 return null;
}
// Only an accepted movement path can advance a previously struck creature.
// Process each actual step, not just a distant clicked destination. Walking
// never awards loot/XP or takes player HP. Crossing the leash resets the
// monster and begins a safe return; future ticks use the shared game clock.
function adventureAdvanceMovement(w,path){
 if(!w.player?.adventure||!path.length)return null;
 const s=adventureState(w),active=Object.values(ADVENTURE_MONSTERS).filter(m=>s.enemies[m.id]?.hp>0&&s.enemies[m.id].hp<m.hp);
 if(!active.length)return null;
 const routes={},disengaged=[];
 for(const m of active){
  let r=s.enemies[m.id],points=[];
  for(const player of path){
   const pos=adventureSavedPosition(m,r),dist=adventureDistance(pos,player),zone=ADVENTURE_ZONES[m.zone];
   const leash=adventureInside(zone,player)&&adventureDistance(m,player)<=ADVENTURE_LEASH&&(mapRoute(m,player)?.length??Infinity)<=ADVENTURE_LEASH;
   if(!leash||dist>ADVENTURE_LEASH){r=adventureReturnRecord(m,r,w.minute);disengaged.push(m.id);break}
   if(adventureNear(pos,player)){r={...r,chasing:false};continue}
   const distance=mapRoute(pos,player)?.length??Infinity;
   const candidates=ADVENTURE_NEIGHBORS.map(([dx,dy])=>({x:pos.x+dx,y:pos.y+dy})).filter(q=>adventureTerritory(m,q)&&adventureDistance(q,player)>0)
    .map(q=>({q,distance:mapRoute(q,player)?.length??Infinity})).filter(q=>q.distance<distance).sort((a,b)=>a.distance-b.distance);
   if(candidates.length){const q=candidates[0].q;r={hp:r.hp,...q,chasing:true};points.push(q)}
   else if(distance>3){r=adventureReturnRecord(m,r,w.minute);disengaged.push(m.id);break}
   else r={...r,chasing:false};
  }
  s.enemies[m.id]=r;if(points.length)routes[m.id]=points;
 }
 w.player.adventure=s;
 return {routes,disengaged};
}
const ADVENTURE_GEAR=Object.freeze({
 woodSword:Object.freeze({id:"woodSword",slot:"weapon",name:"木剑",icon:"🗡",attack:1,defense:0,level:1,price:0}),
 cloth:Object.freeze({id:"cloth",slot:"armor",name:"旅行布衣",icon:"🧥",attack:0,defense:0,level:1,price:0}),
 ironSword:Object.freeze({id:"ironSword",slot:"weapon",name:"练习铁剑",icon:"⚔",attack:4,defense:0,level:1,price:10}),
 leather:Object.freeze({id:"leather",slot:"armor",name:"轻皮护甲",icon:"🛡",attack:0,defense:2,level:1,price:9}),
 forestBlade:Object.freeze({id:"forestBlade",slot:"weapon",name:"风铃长剑",icon:"⚔",attack:7,defense:0,level:2,price:6,materials:Object.freeze({mossGel:3,wing:1})}),
 crystalArmor:Object.freeze({id:"crystalArmor",slot:"armor",name:"潮晶护甲",icon:"🛡",attack:0,defense:5,level:3,price:8,materials:Object.freeze({shard:2,wing:1})})
});
const ADVENTURE_TRAINING=Object.freeze({id:"first-adventure",npc:"shi",title:"砾石的初次冒险训练",reward:8,relation:4});
function adventureTrainingRecord(w,r=w?.player?.adventure?.training){
 const validAt=at=>Number.isSafeInteger(at)&&at>=0&&at<=w.minute,validId=id=>Number.isSafeInteger(id)&&id>0&&id<=w.seq;
 if(!w?.player||r?.id!==ADVENTURE_TRAINING.id||!validAt(r.acceptedAt)||!validId(r.acceptedEventId))return null;
 const out={id:r.id,acceptedAt:r.acceptedAt,acceptedEventId:r.acceptedEventId};
 const monster=Object.hasOwn(ADVENTURE_MONSTERS,r.monsterId)?ADVENTURE_MONSTERS[r.monsterId]:null;
 if(monster?.kind==="slime"&&monster.zone==="grove"&&validId(r.defeatEventId)&&r.defeatEventId>r.acceptedEventId&&validAt(r.defeatedAt)&&r.defeatedAt>=r.acceptedAt){
  Object.assign(out,{monsterId:monster.id,defeatEventId:r.defeatEventId,defeatedAt:r.defeatedAt});
  if(validId(r.completionEventId)&&r.completionEventId>r.defeatEventId&&validAt(r.completedAt)&&r.completedAt>=r.defeatedAt)Object.assign(out,{completionEventId:r.completionEventId,completedAt:r.completedAt});
 }
 return out;
}
function adventureTrainingView(w,r=adventureTrainingRecord(w)){
 if(!w?.player)return null;
 const trainer=w.npcs?.find(n=>n.id===ADVENTURE_TRAINING.npc),near=adventureNear(w.player,trainer,3);
 const status=r?.completionEventId?"complete":r?.defeatEventId?"ready":r?"accepted":"available";
 return {...ADVENTURE_TRAINING,status,near,canAccept:near&&status==="available",canClaim:near&&status==="ready"&&w.player.coins<=Number.MAX_SAFE_INTEGER-ADVENTURE_TRAINING.reward,progress:r?.defeatEventId?1:0,record:r,trainer:trainer?{x:trainer.x,y:trainer.y,name:trainer.name}:null};
}
// A guide describes the current authoritative objective, never an attack or an award.
function adventureTrainingGuide(w){
 const v=adventureTrainingView(w);if(!v)return null;
 const guide={status:v.status,progress:v.progress,target:null};
 if(v.status==="complete")return {...guide,wait:{label:"冒险训练已认证",detail:"已领取训练奖励，可停止追踪。"}};
 if(v.status==="accepted"){
  const candidates=adventureView(w).monsters.filter(m=>m.zone==="grove"&&m.kind==="slime"&&m.available).map(m=>({m,path:mapLegalRadiusRoute(w.player,m,1)})).filter(c=>c.path!==null);
  candidates.sort((a,b)=>a.path.length-b.path.length||a.m.id.localeCompare(b.m.id));
  const m=candidates[0]?.m;
  return m?{...guide,target:{kind:"adventureMonster",id:m.id,x:m.x,y:m.y,name:m.name,label:"挑战"+m.name+"（0/1）",detail:"已到相邻格 · 选择小怪后主动攻击",radius:1,legal:true}}:{...guide,wait:{label:"等待星苔史莱姆",detail:"等待野怪复生、归位或出现可通行路线。"}};
 }
 const n=v.trainer;
 return n&&mapPassable(n.x,n.y)?{...guide,target:{kind:"adventureTrainer",id:v.npc,x:n.x,y:n.y,name:n.name,label:v.status==="ready"?"返回砾石提交训练（1/1）":"找砾石接取冒险训练",detail:"已到合法交谈范围 · 与砾石交谈",radius:3,legal:true}}:{...guide,wait:{label:"等待砾石",detail:"居民当前位置暂时无法抵达。"}};
}
// Personal, durable evidence: one earliest verified defeat per species.
function adventureDefeatLedger(w,r=w?.player?.adventure){
 const out={};if(!w?.player||!Number.isSafeInteger(r?.kills)||r.kills<1)return out;
 const validId=id=>Number.isSafeInteger(id)&&id>0&&id<=w.seq&&(w.player.publicId?id>=1000000000:id<1000000000);
 const add=(id,at,eventId,kind)=>{
  const m=Object.hasOwn(ADVENTURE_MONSTERS,id)?ADVENTURE_MONSTERS[id]:null;
  if(!m||kind&&m.kind!==kind||!validId(eventId)||!Number.isSafeInteger(at)||at<0||at>w.minute)return;
  const old=out[m.kind];if(!old||eventId<old.eventId)out[m.kind]={monsterId:m.id,at,eventId};
 };
 for(const kind of ["slime","bat","crab","guardian"]){const q=r.bestiary?.[kind];if(q)add(q.monsterId,q.at,q.eventId,kind)}
 // Older saves can recover only actual, still-retained personal victory
 // events or the durable first-training proof. Missing history stays unknown.
 for(const e of w.events||[]){
  const m=Object.hasOwn(ADVENTURE_MONSTERS,e.monsterId)?ADVENTURE_MONSTERS[e.monsterId]:null;
  if(e.kind!=="adventure"||e.eventType!=="adventureVictory"||!m||e.coins!==m.coins||e.loot!==m.loot||!Number.isSafeInteger(e.quantity)||e.quantity<0||e.quantity>m.quantity||!Number.isSafeInteger(e.xp)||e.xp<0||e.xp>m.xp)continue;
  add(m.id,e.at,e.id,m.kind);
 }
 const t=adventureTrainingRecord(w,r.training);if(t?.defeatEventId)add(t.monsterId,t.defeatedAt,t.defeatEventId,"slime");
 return out;
}
function adventurePreserveDefeats(w){
 const r=w?.player?.adventure;if(Number.isSafeInteger(r?.kills)&&r.kills>0&&!Object.hasOwn(r,"bestiary"))r.bestiary=adventureDefeatLedger(w,r);
}
function adventureBestiaryView(w,record=adventureDefeatLedger(w)){
 const rows=["slime","bat","crab","guardian"].map(kind=>{
  const m=Object.values(ADVENTURE_MONSTERS).find(x=>x.kind===kind),proof=record[kind]||null;
  return {kind,name:m.name,zone:m.zone,level:m.level,unlocked:!!proof,proof,...(proof?{hp:m.hp,attack:m.attack,defense:m.defense,xp:m.xp,coins:m.coins,loot:ADVENTURE_LOOT[m.loot].name,quantity:m.quantity}:{})};
 });
 return {count:rows.filter(r=>r.unlocked).length,total:rows.length,rows};
}
function adventureTrainingIntent(q){return /初次冒险训练|冒险训练|训练认证|砾石.{0,6}(?:冒险|训练)|星苔史莱姆.{0,7}(?:委托|任务)/.test(String(q??""))}
function adventureTrainingReply(w,n){
 const v=adventureTrainingView(w);if(n.id!==ADVENTURE_TRAINING.npc)return {reply:"冒险训练由砾石负责，我没有参与认证，请去找他核实。",evidenceIds:[]};
 if(v.status==="complete")return {reply:"我记得，你实际击败了星苔史莱姆，并回来向我提交了训练证明。冒险训练认证已经完成，奖励也已发放。",evidenceIds:[v.record.completionEventId]};
 if(v.status==="ready")return {reply:"你已实际击败一只星苔史莱姆。回来找我提交训练证明吧，材料可以留作打造或出售。",evidenceIds:[v.record.defeatEventId]};
 if(v.status==="accepted")return {reply:"我已委托你到风铃林外缘挑战一只星苔史莱姆。先注意自己的生命值，受不了就撤回安全区。",evidenceIds:[v.record.acceptedEventId]};
 return {reply:"要练习冒险，可以先来找我接取初次训练。到风铃林外缘击败一只星苔史莱姆，再回来领取认证。",evidenceIds:[]};
}
function adventureInt(value,min,max,fallback=min){return Number.isSafeInteger(value)&&value>=min&&value<=max?value:fallback}
function adventureXPFor(level){return 12*(level-1)*level}
function adventureLevel(xp){
 let level=1;while(level<ADVENTURE_LEVEL_MAX&&xp>=adventureXPFor(level+1))level++;return level;
}
function adventureMaxHP(level){return 36+6*(level-1)}
function adventureState(w){
 const p=w?.player;if(!p)return null;
 const r=p.adventure&&typeof p.adventure==="object"?p.adventure:{},xp=adventureInt(r.xp,0,adventureXPFor(ADVENTURE_LEVEL_MAX)),level=adventureLevel(xp),maxHP=adventureMaxHP(level);
 const owned=["woodSword","cloth",...Object.keys(ADVENTURE_GEAR).filter(id=>id!=="woodSword"&&id!=="cloth"&&Array.isArray(r.owned)&&r.owned.includes(id))];
 const gear={weapon:owned.includes(r.gear?.weapon)&&ADVENTURE_GEAR[r.gear.weapon].slot==="weapon"?r.gear.weapon:"woodSword",armor:owned.includes(r.gear?.armor)&&ADVENTURE_GEAR[r.gear.armor].slot==="armor"?r.gear.armor:"cloth"};
 // Missing old-save data starts at level one, with the initial potion.
 const loot=Object.fromEntries(Object.keys(ADVENTURE_LOOT).map(id=>[id,adventureInt(r.loot?.[id],0,999)]));
 const enemies={};for(const m of Object.values(ADVENTURE_MONSTERS)){
  const a=r.enemies?.[m.id];if(!a)continue;
  if(a.hp===0&&Number.isSafeInteger(a.respawnAt)&&a.respawnAt>w.minute&&a.respawnAt<=w.minute+ADVENTURE_RESPAWN_MIN)enemies[m.id]={hp:0,respawnAt:a.respawnAt,...adventureSavedPosition(m,a)};
  else if(Number.isSafeInteger(a.hp)&&a.hp>0&&a.hp<m.hp)enemies[m.id]={hp:a.hp,...adventureSavedPosition(m,a),chasing:a.chasing===true};
  else if(adventureReturning(m,a,w.minute))enemies[m.id]={hp:m.hp,...adventureSavedPosition(m,a),returnMinute:a.returnMinute};
 }
 return {xp,hp:adventureInt(r.hp,1,maxHP,maxHP),owned,gear,loot,potions:adventureInt(r.potions,0,9,1),focus:adventureInt(r.focus,0,ADVENTURE_FOCUS_MAX),kills:adventureInt(r.kills,0,999999),enemies,training:adventureTrainingRecord(w,r.training),bestiary:adventureDefeatLedger(w,r),lastAttackAt:adventureInt(r.lastAttackAt,0,Number.MAX_SAFE_INTEGER)};
}
function adventureStats(s){
 const level=adventureLevel(s.xp),weapon=ADVENTURE_GEAR[s.gear.weapon],armor=ADVENTURE_GEAR[s.gear.armor];
 return {level,maxHP:adventureMaxHP(level),attack:5+(level-1)*2+weapon.attack,defense:1+Math.floor((level-1)/2)+armor.defense,
  floorXP:adventureXPFor(level),nextXP:level<ADVENTURE_LEVEL_MAX?adventureXPFor(level+1):null};
}
function adventureNear(p,target,radius=1){
 return !!p&&!!target&&Math.abs(p.x-target.x)+Math.abs(p.y-target.y)<=radius&&(mapRoute(p,target)?.length??Infinity)<=radius;
}
function adventureZoneAt(p){
 return p&&Object.values(ADVENTURE_ZONES).find(z=>p.x>=z.minX&&p.x<=z.maxX&&p.y>=z.minY&&p.y<=z.maxY)||null;
}
function adventureView(w,now=Date.now()){
 const s=adventureState(w);if(!s)return null;
 const stats=adventureStats(s),zone=adventureZoneAt(w.player),nearWorkshop=adventureNear(w.player,MAP_CONFIG.places.workshop,3),nearMarket=adventureNear(w.player,MAP_CONFIG.places.market,3),nearRest=adventureNear(w.player,MAP_CONFIG.places.plaza,3)||adventureNear(w.player,MAP_CONFIG.places.cafe,3);
 const cooldown=Math.max(0,Math.min(ADVENTURE_ATTACK_MS,s.lastAttackAt+ADVENTURE_ATTACK_MS-now));
 const monsters=Object.values(ADVENTURE_MONSTERS).map(m=>{
  const r=s.enemies[m.id],hp=r?.hp??m.hp,returning=adventureReturning(m,r,w.minute),position=returning?.position||(r?adventureSavedPosition(m,r):adventurePatrol(m,w.minute)),near=adventureNear(w.player,position),available=hp>0&&!returning&&stats.level>=m.level;
  return {...m,...position,behavior:hp===0?"respawning":returning?"returning":r?.chasing?"pursuing":r?"engaged":"patrolling",returnRemaining:returning?.remaining??0,currentHP:hp,alive:hp>0,remaining:r?.respawnAt?Math.max(0,r.respawnAt-w.minute):0,near,available,eligible:near&&available&&cooldown===0,powerEligible:near&&available&&cooldown===0&&stats.level>=2&&s.focus===ADVENTURE_FOCUS_MAX,guardEligible:near&&available&&cooldown===0&&stats.level>=2&&s.focus>=1,guardCounter:Math.floor(Math.max(1,m.attack-stats.defense)/2),powerDamage:Math.max(1,stats.attack+Math.ceil(stats.attack*.6)-m.defense),damage:Math.max(1,stats.attack-m.defense),retaliation:Math.max(1,m.attack-stats.defense)};
 });
 const engaged=monsters.filter(m=>m.behavior==="engaged"||m.behavior==="pursuing").map(m=>m.id);
 const gear=Object.values(ADVENTURE_GEAR).map(g=>{const owned=s.owned.includes(g.id),equipped=s.gear[g.slot]===g.id,materials=Object.entries(g.materials||{}).map(([id,count])=>({id,name:ADVENTURE_LOOT[id].name,count,held:s.loot[id]}));return {...g,owned,equipped,materials,canEquip:owned&&!equipped&&stats.level>=g.level,canAcquire:!owned&&nearWorkshop&&stats.level>=g.level&&w.player.coins>=g.price&&materials.every(m=>m.held>=m.count)}});
 // Items remain the original personal adventure loot, not general inventory.
 const sellChoices=Object.entries(ADVENTURE_LOOT).map(([id,spec])=>{
  const held=s.loot[id],craftNeed=gear.filter(g=>!g.owned).reduce((n,g)=>n+(g.materials.find(m=>m.id===id)?.count||0),0);
  return {id,...spec,held,craftNeed,canSell:nearMarket&&held>0&&w.player.coins<=Number.MAX_SAFE_INTEGER-spec.salePrice};
 });
 return {...s,...stats,trainingView:adventureTrainingView(w,s.training),bestiaryView:adventureBestiaryView(w,s.bestiary),zone,nearWorkshop,nearMarket,nearRest,cooldown,monsters,engaged,retreatPath:zone&&engaged.length?adventureRetreatPath(w.player):null,gearChoices:gear,sellChoices};
}
// One capped reward calculation for HUD forecasts and authoritative victory.
function adventureVictoryReward(v,m,coins){
 if(!v||!m?.alive||!m.available||m.behavior==="returning")return null;
 const xp=Math.min(m.xp,adventureXPFor(ADVENTURE_LEVEL_MAX)-v.xp),quantity=Math.min(m.quantity,999-v.loot[m.loot]),level=adventureLevel(v.xp+xp);
 return {xp,coins:m.coins,loot:m.loot,quantity,level,levelUp:level>v.level,canSettle:Number.isSafeInteger(coins)&&coins>=0&&coins<=Number.MAX_SAFE_INTEGER-m.coins};
}
function adventureAction(w,data,now=Date.now()){
 if(!w?.player||!Number.isSafeInteger(w.player.coins)||w.player.coins<0||!Number.isSafeInteger(w.minute)||w.minute<0)throw Error("冒险存档无效。");
 const p=w.player,s=adventureState(w),v=adventureView(w,now),op=data.operation;
 const commit=(receipt,extra={})=>{p.adventure=s;return {receipt,...extra}};
 if(op==="acceptTraining"||op==="claimTraining"){
  const t=v.trainingView,n=w.npcs.find(n=>n.id===ADVENTURE_TRAINING.npc);
  if(!n||!t.near)throw Error("请实际沿合法路线到砾石身边3格内。");
  if(op==="acceptTraining"){
   if(!t.canAccept)throw Error("冒险训练已接取或完成。");
   const e=event(w,"adventure","砾石委托旅行者前往风铃林外缘实际击败一只星苔史莱姆，再回来完成训练认证。");
   Object.assign(e,{eventType:"adventureTrainingAccepted",trainingId:t.id,npcId:n.id});s.training={id:t.id,acceptedEventId:e.id,acceptedAt:e.at};
   remember(n,e,"我请旅行者到风铃林外缘实际挑战一只星苔史莱姆，确保安全后回来完成训练认证。");
   return commit("已接取初次冒险训练：击败一只星苔史莱姆，再回来找砾石。");
  }
  if(!t.canClaim)throw Error("需要接取后实际击败星苔史莱姆，训练奖励只能领取一次。");
  const before=n.relationships.player||0;p.coins+=t.reward;changeRelationship(n,"player",t.relation);
  const e=event(w,"adventure","旅行者完成初次冒险训练：实际击败星苔史莱姆，亲自返回向砾石提交战斗证明，获得 "+t.reward+" 星币。");
  Object.assign(e,{eventType:"adventureTrainingCompleted",trainingId:t.id,npcId:n.id,reward:t.reward,evidenceIds:[s.training.acceptedEventId,s.training.defeatEventId]});
  s.training={...s.training,completionEventId:e.id,completedAt:e.at};remember(n,e,"旅行者在接取训练后实际击败了星苔史莱姆，并亲自回来向我提交训练证明，我已颁发冒险训练认证。");
  return commit("获得初次冒险训练认证！"+t.reward+" 星币、砾石好感 +"+(n.relationships.player-before)+"。");
 }
 if(op==="strike"||op==="powerStrike"||op==="guardStrike"){
  const power=op==="powerStrike",guard=op==="guardStrike";
  const m=typeof data.target==="string"&&v.monsters.find(m=>m.id===data.target);
  if(!m||!m.near)throw Error("先走到野外小怪相邻的可通行格。");
  if(!m.alive)throw Error("小怪正在重新出现，请稍候。");
  if(m.behavior==="returning")throw Error("小怪正在安全归位，恢复巡逻后再挑战。");
  if(v.level<m.level)throw Error("需要达到 Lv."+m.level+" 再挑战。");
  if(v.cooldown>0)throw Error("攻击冷却中，请稍候。");
  if(power&&(v.level<2||s.focus!==ADVENTURE_FOCUS_MAX))throw Error("蓄力斩需要 Lv.2 并积满3点战意。");
  if(guard&&(v.level<2||s.focus<1))throw Error("守势斩需要 Lv.2 和至少1点战意。");
  if(!Number.isSafeInteger(now)||now<0)throw Error("攻击时间无效。");
  let hp=Math.max(0,m.currentHP-(power?m.powerDamage:m.damage)),damage=m.currentHP-hp,counter=0;
  s.focus=power?0:guard?s.focus-1:Math.min(ADVENTURE_FOCUS_MAX,s.focus+1);
  s.lastAttackAt=now;
  if(hp===0){
   const reward=adventureVictoryReward(v,m,p.coins);if(!reward?.canSettle)throw Error("钱包已满，无法结算。");
   s.enemies[m.id]={hp:0,respawnAt:w.minute+ADVENTURE_RESPAWN_MIN,x:m.x,y:m.y};s.xp+=reward.xp;s.kills=Math.min(999999,s.kills+1);
   s.loot[reward.loot]+=reward.quantity;p.coins+=reward.coins;
   const {level,levelUp,xp:actualXP,quantity:actualLoot}=reward;s.hp=Math.min(adventureMaxHP(level),s.hp+adventureMaxHP(level)-v.maxHP);
   const discovering=!s.bestiary[m.kind],receipt=(power?"蓄力斩 · ":guard?"守势斩 · ":"")+"击败"+m.name+"！经验 +"+actualXP+"，星币 +"+m.coins+"，"+ADVENTURE_LOOT[m.loot].name+" ×"+actualLoot+(levelUp?" · 升至 Lv."+level+"！":"")+(discovering?" · 新图鉴收录":"");
   const e=event(w,"adventure",receipt);Object.assign(e,{eventType:"adventureVictory",monsterId:m.id,xp:actualXP,coins:m.coins,loot:m.loot,quantity:actualLoot,level});
   if(discovering)s.bestiary[m.kind]={monsterId:m.id,at:e.at,eventId:e.id};
   if(s.training&&!s.training.defeatEventId&&m.kind==="slime"&&m.zone==="grove"&&e.id>s.training.acceptedEventId)s.training={...s.training,monsterId:m.id,defeatEventId:e.id,defeatedAt:e.at};
   return commit(receipt,{adventureEffect:{target:m.id,x:m.x,y:m.y,damage,counter:0,victory:true,levelUp,power,guard,blocked:0},relocated:false});
  }
  counter=Math.min(s.hp,guard?m.guardCounter:m.retaliation);const blocked=guard?Math.max(0,Math.min(s.hp,m.retaliation)-counter):0;s.hp-=counter;
  if(s.hp<=0){
   // A defeat resets this encounter and returns the traveler to safety, not a
   // fraudulent travel/visit proof. No XP, item, or coin loss and no reward.
   delete s.enemies[m.id];for(const other of Object.values(ADVENTURE_MONSTERS)){const r=s.enemies[other.id];if(r?.hp>0&&r.hp<other.hp)s.enemies[other.id]=adventureReturnRecord(other,r,w.minute)}s.focus=0;s.hp=Math.ceil(v.maxHP/2);p.x=MAP_CONFIG.places.plaza.x;p.y=MAP_CONFIG.places.plaza.y;delete p.restBench;delete p.harborWitnessPending;
   const receipt="你被"+m.name+"击倒，已安全回到星灯广场；保留经验和装备，可在广场休整。";
   const e=event(w,"adventure",receipt);Object.assign(e,{eventType:"adventureFaint",monsterId:m.id});
   return commit(receipt,{adventureEffect:{target:m.id,x:m.x,y:m.y,damage,counter,defeat:true,power,guard,blocked},relocated:true});
  }
  s.enemies[m.id]={hp,x:m.x,y:m.y,chasing:false};return commit((power?"蓄力斩命中 ":guard?"守势斩命中 ":"命中 ")+m.name+" −"+damage+" HP · 受到反击 −"+counter+" HP"+(guard?" · 格挡 "+blocked+" HP":"") ,{adventureEffect:{target:m.id,x:m.x,y:m.y,damage,counter,victory:false,power,guard,blocked}});
 }
 if(op==="sellLoot"){
  const item=typeof data.item==="string"&&v.sellChoices.find(g=>g.id===data.item);
  if(!item?.canSell)throw Error("请实际到晨曦集市3个合法格内，并持有可出售的战利品。");
  s.loot[item.id]--;p.coins+=item.salePrice;
  const receipt="出售"+item.name+" ×1，获得 "+item.salePrice+" 星币。";
  const e=event(w,"adventure",receipt);Object.assign(e,{eventType:"adventureLootSale",itemId:item.id,quantity:1,coins:item.salePrice});return commit(receipt);
 }
 if(op==="buy"||op==="forge"){
  const g=typeof data.item==="string"&&v.gearChoices.find(g=>g.id===data.item);
  if(!g||g.price<=0||!!ADVENTURE_GEAR[g.id].materials!==(op==="forge")||!g.canAcquire)throw Error("请在齿轮工坊确认等级、材料、星币和未拥有的装备。");
  p.coins-=g.price;for(const m of g.materials)s.loot[m.id]-=m.count;s.owned.push(g.id);
  const receipt="获得"+g.name+"（尚未装备），花费 "+g.price+" 星币。";
  const e=event(w,"adventure",receipt);Object.assign(e,{eventType:"adventureEquipment",itemId:g.id,operation:op});return commit(receipt);
 }
 if(op==="equip"){
  const g=typeof data.item==="string"&&v.gearChoices.find(g=>g.id===data.item);
  if(!g?.canEquip)throw Error("只能装备已经拥有且达到等级要求的物品。");
  s.gear[g.slot]=g.id;return commit("已装备"+g.name+"。");
 }
 if(op==="buyPotion"){
  if(!v.nearWorkshop||p.coins<4||s.potions>=9)throw Error("在齿轮工坊用4星币购买恢复药，最多携带9瓶。");
  p.coins-=4;s.potions++;return commit("获得恢复药 ×1，花费4星币。");
 }
 if(op==="potion"){
  if(s.hp>=v.maxHP||s.potions<1)throw Error("当前没有可使用的恢复药，或生命值已满。");
  const gain=Math.min(18,v.maxHP-s.hp);s.potions--;s.hp+=gain;return commit("饮用恢复药 ×1，生命 +"+gain+"。");
 }
 if(op==="rest"){
  if(!v.nearRest||s.hp>=v.maxHP)throw Error("在星灯广场或云朵咖啡馆3个合法格内可免费休整，生命满时无需休整。");
  s.hp=v.maxHP;return commit("休整完成，生命已恢复至 "+s.hp+"。");
 }
 throw Error("未知冒险操作。");
}
