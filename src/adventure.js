// Optional PvE is personal to each traveler/save. The shared town and its
// residents keep their existing life loop; combat neither calls nor trusts AI.
const ADVENTURE_PRACTICE_WINDUP_MS=1500,ADVENTURE_PRACTICE_STALE_MS=5000;
const ADVENTURE_PRACTICE_DUMMY=Object.freeze({id:"practiceDummy",name:"齿轮工坊练习木桩",x:39,y:9,defense:0});
const ADVENTURE_LEVEL_MAX=20, ADVENTURE_ATTACK_MS=550, ADVENTURE_RESPAWN_MIN=60, ADVENTURE_FOCUS_MAX=3, ADVENTURE_LEASH=5;
const ADVENTURE_AGGRO_RADIUS=3,ADVENTURE_PULSE_GAP_MS=5000,ADVENTURE_DODGE_MS=1800,ADVENTURE_GUARD_WINDOW_MS=900;
const ADVENTURE_PRECISION_GUARD_MS=450;
const ADVENTURE_DODGE_DIRECTIONS=Object.freeze({north:[0,-1],west:[-1,0],east:[1,0],south:[0,1]});
// Enemy-specific rhythms; only the next real action time is persisted.
// Slime retains the introductory timing. Heavy creatures are slower but
// already hit harder, and every creature retains a readable warning.
const ADVENTURE_RHYTHMS=Object.freeze({
 slime:Object.freeze({windup:1100,recover:1500,approach:700,move:"弹跳",attack:"弹跳撞击"}),
 bat:Object.freeze({windup:900,recover:1250,approach:500,move:"盘旋",attack:"俯冲"}),
 crab:Object.freeze({windup:1500,recover:1850,approach:900,move:"横移",attack:"巨钳夹击"}),
 guardian:Object.freeze({windup:2050,recover:2550,approach:1100,move:"踏步",attack:"晶壳重击"}),
 fox:Object.freeze({windup:1200,recover:1450,approach:550,move:"疾跑",attack:"岚尾横扫"}),
 skyWarden:Object.freeze({windup:2400,recover:2300,approach:950,move:"踏风",attack:"裂空重击"}),
 wisp:Object.freeze({windup:1250,recover:1450,approach:600,move:"浮游",attack:"雾火撞击"}),
 ruinSentinel:Object.freeze({windup:2600,recover:2600,approach:1050,move:"巡阵",attack:"回响震荡"}),
 mirrorScuttler:Object.freeze({windup:1650,recover:1900,approach:820,move:"潜行",attack:"镜甲夹击"}),
 tidePhantom:Object.freeze({windup:1350,recover:1600,approach:760,move:"踏浪",attack:"潮光划击"}),
 moonKeeper:Object.freeze({windup:2800,recover:2750,approach:1150,move:"镇浪",attack:"月潮震荡"}),
 frostSnail:Object.freeze({windup:1800,recover:2100,approach:875,move:"滑行",attack:"霜壳冲撞"}),
 starShade:Object.freeze({windup:1300,recover:1700,approach:675,move:"飘移",attack:"星砂扫击"}),
 starColossus:Object.freeze({windup:3000,recover:3000,approach:1200,move:"重踏",attack:"星汐震荡"})
});
const ADVENTURE_LEGACY_RHYTHM=ADVENTURE_RHYTHMS.slime;
// Phase two accelerates only the next actual transition, not an existing warning.
const ADVENTURE_WARDEN_FURY=Object.freeze({windup:1600,recover:1600,approach:750,move:"疾步",attack:"狂岚重击"});
function adventureWardenFury(m,hp=m.currentHP){return m.kind==="skyWarden"&&Number.isSafeInteger(hp)&&hp>0&&hp*2<=m.hp}
// A single original ranged variant keeps the existing wisp species/loot proof.
const ADVENTURE_RUNE_RHYTHM=Object.freeze({windup:2200,recover:1750,approach:800,move:"浮游",attack:"雾纹落印"});
function adventureRuneCaster(m){return ADVENTURE_MONSTERS[m?.id]?.castMode==="rune"}
function adventureRhythm(m,hp=m.currentHP){return adventureRuneCaster(m)?ADVENTURE_RUNE_RHYTHM:adventureWardenFury(m,hp)?ADVENTURE_WARDEN_FURY:ADVENTURE_RHYTHMS[m.kind]}
// Moon Keeper changes only its NEXT complete warning below half health.
// A committed circular wave never changes shape while the player is reacting.
const MOON_CROSS_WINDUP=2400;
function adventureMoonCross(m,hp=m.currentHP){return m?.id==="moonKeeper"&&Number.isSafeInteger(hp)&&hp>0&&hp*2<=m.hp}
// The tide spirit commits its next below-half-health windup to a legal
// two-cell cardinal thrust. Existing ordinary warnings retain their shape.
const TIDE_LINE_WINDUP=1800;
function adventureTideLine(m,t){return m?.id==="tidePhantom"&&t?.id===m.id&&t.phase==="windup"&&typeof t.line==="string"&&Object.hasOwn(ADVENTURE_DODGE_DIRECTIONS,t.line)}
function adventureTideLineCells(m,direction){
 const z=ADVENTURE_ZONES[m?.zone],d=ADVENTURE_DODGE_DIRECTIONS[direction];if(!z||!d||m.id!=="tidePhantom"||!mapPassable(m.x,m.y)||!adventureInside(z,m))return [];
 const cells=[];for(let i=1;i<=2;i++){const q={x:m.x+d[0]*i,y:m.y+d[1]*i};if(!mapPassable(q.x,q.y)||!adventureInside(z,q))break;cells.push(q)}return cells;
}
function adventureTideDirection(m,hp,aim){
 if(m?.id!=="tidePhantom"||!Number.isSafeInteger(hp)||hp<=0||hp*2>m.hp||!aim)return null;
 return Object.keys(ADVENTURE_DODGE_DIRECTIONS).find(d=>{const q=adventureTideLineCells(m,d)[0];return q?.x===aim.x&&q?.y===aim.y})||null;
}
// At half health the Colossus can commit a pressure ring at its actual
// legal two-step perimeter. Adjacent engagements still use the full wave.
function adventureOuterRing(m,t){return m?.id==="starColossus"&&t?.id===m.id&&t.phase==="windup"&&t.outerRing===true}
function adventureOuterRingIntent(m,hp,aim){
 return m?.id==="starColossus"&&Number.isSafeInteger(hp)&&hp>0&&hp*2<=m.hp&&!!aim&&adventureThreatTiles(m,{id:m.id,phase:"windup",outerRing:true}).some(q=>q.x===aim.x&&q.y===aim.y);
}
function adventureThreatAttackLabel(m,t){return adventureOuterRing(m,t)?"星汐外环":adventureTideLine(m,t)?"潮光直刺":t?.cross&&m.id==="moonKeeper"?"月潮十字浪":t?.fury&&m.kind==="skyWarden"?ADVENTURE_WARDEN_FURY.attack:adventureRuneCaster(m)?ADVENTURE_RUNE_RHYTHM.attack:ADVENTURE_RHYTHMS[m.kind].attack}
function adventureCreateThreat(m,phase,now,hp=m.currentHP,aim=null){
 const fury=adventureWardenFury(m,hp),cross=phase==="windup"&&adventureMoonCross(m,hp),line=phase==="windup"?adventureTideDirection(m,hp,aim):null,outerRing=phase==="windup"&&adventureOuterRingIntent(m,hp,aim);
 return {id:m.id,phase,lastAt:now,nextAt:now+(line?TIDE_LINE_WINDUP:cross?MOON_CROSS_WINDUP:adventureRhythm(m,hp)[phase]),...(line?{line}:{}),...(outerRing?{outerRing:true}:{}),...(fury?{fury:true}:{}),...(cross?{cross:true}:{}),...(adventureRuneCaster(m)&&phase==="windup"&&aim?{aimX:aim.x,aimY:aim.y}:{})};
}
function adventureGuardWindow(t,id,now){
 return !!t&&t.id===id&&t.phase==="windup"&&!Number.isSafeInteger(t.guardAt)&&Number.isFinite(now)&&now>=t.lastAt&&now<t.nextAt&&t.nextAt-now<=ADVENTURE_GUARD_WINDOW_MS;
}
// A certified apprentice may fully block a basic melee attack at the final
// 0.45 seconds. The same guard cost/time and actual resolution still apply.
// Bosses, fixed-area magic and other attack patterns keep ordinary guards.
function adventurePrecisionGuardSupported(s,m){
 return !!s?.tactics?.completionEventId&&["slime","bat","crab"].includes(m?.kind)&&Math.floor(Math.max(1,m.attack-adventureStats(s).defense)/2)>0;
}
function adventurePrecisionGuard(s,m,t,at){
 return adventurePrecisionGuardSupported(s,m)&&t?.id===m.id&&t.phase==="windup"&&Number.isFinite(at)&&at>=t.lastAt&&at<t.nextAt&&t.nextAt-at<=ADVENTURE_PRECISION_GUARD_MS;
}
// An opening is earned by an actual resolved shockwave miss, not by input.
// It rewards at most one adjacent attack in the existing boss recovery.
function adventureRecoveryBonus(t,id,now,baseDamage){
 return id==="ruinSentinel"&&t?.id===id&&t.phase==="recover"&&t.counterReady===true&&Number.isFinite(now)&&now>=t.lastAt&&now<t.nextAt?Math.max(2,Math.min(6,Math.floor(baseDamage/4))):0;
}
// The crystal guardian can lose its intact shell only when a real charged
// strike crosses half health while its attack is still warming up. No new
// saved counter is needed: persistent HP prevents repetition in one fight.
function adventureShellBreakWindow(m,t,now,damage){
 return m?.id==="guardian"&&m.currentHP*2>m.hp&&damage>0&&m.currentHP-damage>0&&(m.currentHP-damage)*2<=m.hp&&t?.id===m.id&&t.phase==="windup"&&!Number.isSafeInteger(t.guardAt)&&Number.isFinite(now)&&now>=t.lastAt&&now<t.nextAt;
}
function adventureThreatProgress(t,now){
 if(!t||t.phase!=="windup"||t.nextAt<=t.lastAt)return 0;
 return Math.max(0,Math.min(1,(now-t.lastAt)/(t.nextAt-t.lastAt)));
}
const ADVENTURE_LOOT=Object.freeze({mossGel:{name:"星苔凝胶",icon:"🟢",salePrice:2},wing:{name:"夜林薄翼",icon:"🪽",salePrice:3},shard:{name:"潮晶碎片",icon:"💎",salePrice:4},windCore:{name:"岚息晶核",icon:"✦",salePrice:6},echoShard:{name:"回响碎晶",icon:"🔷",salePrice:8},mirrorPearl:{name:"月镜珍珠",icon:"◈",salePrice:10},starOre:{name:"星砂晶",icon:"✧",salePrice:12}});
// Each sample is a finite community project, backed by a real deposited
// adventure material and a later, actual full work session by the artisan.
const WORKSHOP_MATERIAL_SAMPLES=Object.freeze({
 mossGel:Object.freeze({name:"星苔润滑试片",reward:4}),wing:Object.freeze({name:"薄翼韧性试片",reward:5}),shard:Object.freeze({name:"潮晶研磨试片",reward:6}),windCore:Object.freeze({name:"岚息共鸣试片",reward:8}),mirrorPearl:Object.freeze({name:"月镜折光试片",reward:12})
});
function workshopMaterialRecords(w){
 const source=w?.workshopMaterialRecords,rows=[],validId=v=>Number.isSafeInteger(v)&&v>0&&v<1000000000&&(!Number.isSafeInteger(w.seq)||v<=w.seq),validAt=v=>Number.isSafeInteger(v)&&v>=0&&v<=w.minute;
 if(source===undefined)return {rows,invalid:false};
 if(!source||typeof source!=="object"||Array.isArray(source)||Object.keys(source).some(id=>!Object.hasOwn(WORKSHOP_MATERIAL_SAMPLES,id)))return {rows,invalid:true};
 let invalid=false;const ids=new Set();
 for(const [item,r] of Object.entries(source)){
  if(!r||r.item!==item||!validId(r.depositId)||!validAt(r.at)||ids.has(r.depositId)){invalid=true;continue}
  const deposit=w.events?.find(e=>e.id===r.depositId);
  if(deposit&&(deposit.eventType!=="workshopMaterialStocked"||deposit.itemId!==item||deposit.at!==r.at||deposit.quantity!==1||deposit.placeId!=="workshop")){invalid=true;continue}
  ids.add(r.depositId);const row={item,depositId:r.depositId,at:r.at};
  const complete=r.completedId!==undefined||r.workId!==undefined||r.completedAt!==undefined;
  if(complete){
   const work=w.events?.find(e=>e.id===r.workId),done=w.events?.find(e=>e.id===r.completedId);
   if(!validId(r.workId)||!validId(r.completedId)||r.workId<=r.depositId||r.completedId<=r.workId||!validAt(r.completedAt)||r.completedAt-60<r.at||ids.has(r.workId)||ids.has(r.completedId)||
     work&&(work.eventType!=="professionComplete"||work.npcId!=="shi"||work.placeId!=="workshop"||work.at!==r.completedAt||work.minutes!==60)||
     done&&(done.eventType!=="workshopMaterialSampled"||done.itemId!==item||done.at!==r.completedAt||done.npcId!=="shi"||done.placeId!=="workshop"||done.quantity!==1||done.evidenceIds?.join("|")!==[r.depositId,r.workId].join("|"))){invalid=true;continue}
   ids.add(r.workId);ids.add(r.completedId);Object.assign(row,{completedId:r.completedId,workId:r.workId,completedAt:r.completedAt});
  }
  rows.push(row);
 }
 if(rows.filter(r=>!r.completedId).length>1)invalid=true;
 return {rows,invalid};
}
// A pending sample deposited too late for today's qualifying shift must
// wait for another game day. Only a matching actual work event warrants
// this narrower statement; missing/rotated evidence retains generic wait.
function workshopMaterialWorkdayClosed(w,artisan){
 if(!artisan||!Number.isSafeInteger(w?.minute))return false;
 const v=professionView(w,artisan);
 return !!(v.complete&&v.place==="workshop"&&v.completedAt<=w.minute&&Math.floor(v.completedAt/1440)===v.day&&w.events?.some(e=>e.id===v.eventId&&e.eventType==="professionComplete"&&e.npcId==="shi"&&e.placeId==="workshop"&&e.professionDay===v.day&&e.minutes===60&&e.at===v.completedAt));
}
function workshopMaterialView(w,adventure=null){
 const p=w?.player,record=workshopMaterialRecords(w),pending=record.rows.find(r=>!r.completedId),near=adventureNear(p,MAP_CONFIG.places.workshop,3),artisan=w?.npcs?.find(n=>n.id==="shi"),s=p&&(!adventure?adventureState(w):null);
 const entries=Object.entries(WORKSHOP_MATERIAL_SAMPLES).map(([item,spec])=>{
  const r=record.rows.find(r=>r.item===item),held=adventure?.loot?.[item]??s?.loot[item]??0,reserve=adventure?.sellChoices?.find(c=>c.id===item)?.craftNeed??(s?Object.values(ADVENTURE_GEAR).filter(g=>!s.owned.includes(g.id)).reduce((sum,g)=>sum+(g.materials?.[item]||0),0):0),surplus=Math.max(0,held-reserve);
  const receipt=Array.isArray(p?.workshopMaterialReceipts)&&p.workshopMaterialReceipts.find(q=>q.item===item&&q.depositId===r?.depositId&&q.at===r?.at&&Number.isSafeInteger(q.eventId)&&q.eventId>r.depositId);
  const status=r?.completedId?"complete":r?"waiting":record.invalid?"blocked":"available";
  const wordOfMouth=r?.completedId&&!record.invalid?workshopMaterialWordOfMouth(w,item):[];
  return {item,...spec,material:ADVENTURE_LOOT[item].name,held,reserve,surplus,status,wordOfMouth,record:r||null,contributed:!!receipt,canDeposit:!!p&&!!artisan&&!record.invalid&&!pending&&!r&&near&&surplus>=1&&Number.isSafeInteger(p.coins)&&p.coins>=0&&p.coins<=Number.MAX_SAFE_INTEGER-spec.reward};
 });
 return {near,pending:pending?.item||null,nextWorkDay:!!pending&&!record.invalid&&workshopMaterialWorkdayClosed(w,artisan),invalid:record.invalid,available:!!artisan,complete:entries.filter(e=>e.status==="complete").length,total:entries.length,entries};
}
// A resident who heard about a real exhibit may cite that exchange, not
// claim to have crafted or observed the sample themselves.
function workshopMaterialShares(w){
 const records=workshopMaterialRecords(w);if(records.invalid)return [];
 const seen=new Set(),out=[];
 for(const r of Array.isArray(w?.workshopMaterialShares)?w.workshopMaterialShares:[]){
  const sample=records.rows.find(x=>x.item===r?.item&&x.completedId===r.sampleId);
  if(!sample||seen.has(r.item)||r.listenerId==="shi"||!w.npcs?.some(n=>n.id===r.listenerId)||!Number.isSafeInteger(r.eventId)||r.eventId<=sample.completedId||r.eventId>=1000000000||r.eventId>w.seq||!Number.isSafeInteger(r.at)||r.at<sample.completedAt||r.at>w.minute)continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.kind!=="social"||e.source!=="rule"||e.at!==r.at||e.workshopMaterialShare?.item!==r.item||e.workshopMaterialShare?.sampleId!==r.sampleId||e.workshopMaterialShare?.listenerId!==r.listenerId))continue;
  seen.add(r.item);out.push({item:r.item,sampleId:r.sampleId,listenerId:r.listenerId,eventId:r.eventId,at:r.at});
 }
 return out.slice(0,Object.keys(WORKSHOP_MATERIAL_SAMPLES).length);
}
// One secondary retelling per actual completed sample. The first
// listener may tell a third resident, never inventing a new witness.
function workshopMaterialRelays(w){
 const shares=workshopMaterialShares(w),seen=new Set(),out=[];
 for(const r of Array.isArray(w?.workshopMaterialRelays)?w.workshopMaterialRelays:[]){
  const share=shares.find(a=>a.item===r?.item&&a.sampleId===r.sampleId&&a.eventId===r.shareId&&a.listenerId===r.senderId);
  if(!share||seen.has(r.item)||r.receiverId==="shi"||r.receiverId===r.senderId||!w.npcs?.some(n=>n.id===r.receiverId)||!Number.isSafeInteger(r.eventId)||r.eventId<=r.shareId||r.eventId>=1000000000||r.eventId>w.seq||!Number.isSafeInteger(r.at)||r.at<share.at||r.at>w.minute)continue;
  const e=w.events?.find(e=>e.id===r.eventId),f=e?.workshopMaterialRelay;
  if(e&&(e.kind!=="social"||e.source!=="rule"||e.at!==r.at||!f||f.item!==r.item||f.sampleId!==r.sampleId||f.shareId!==r.shareId||f.senderId!==r.senderId||f.receiverId!==r.receiverId||e.dialogue?.[0]?.id!==r.senderId||e.dialogue?.[1]?.id!==r.receiverId||e.evidenceIds?.slice(0,2).join("|")!==[r.shareId,r.sampleId].join("|")))continue;
  seen.add(r.item);out.push({item:r.item,sampleId:r.sampleId,shareId:r.shareId,senderId:r.senderId,receiverId:r.receiverId,eventId:r.eventId,at:r.at});
 }
 return out.slice(0,Object.keys(WORKSHOP_MATERIAL_SAMPLES).length);
}
function workshopMaterialWordOfMouth(w,item){
 const share=workshopMaterialShares(w).find(r=>r.item===item),relay=workshopMaterialRelays(w).find(r=>r.item===item);
 if(!share)return [];
 const names=[w.npcs.find(n=>n.id==="shi")?.name,w.npcs.find(n=>n.id===share.listenerId)?.name,relay&&w.npcs.find(n=>n.id===relay.receiverId)?.name];
 return names.filter(Boolean);
}
function workshopMaterialIntent(q){return /工坊试片|材料试片|试片(?:架|展示|进度|委托)|星苔润滑试片|薄翼韧性试片|潮晶研磨试片|岚息共鸣试片|月镜折光试片/.test(String(q??""))}
function workshopMaterialReply(w,n){
 if(n?.id!=="shi"){
  const heard=workshopMaterialShares(w).filter(r=>r.listenerId===n?.id&&n.memory?.some(m=>m.eventId===r.eventId&&m.sourceSnapshot?.eventId===r.eventId));
  const relayed=workshopMaterialRelays(w).filter(r=>r.receiverId===n?.id&&n.memory?.some(m=>m.eventId===r.eventId&&m.sourceSnapshot?.eventId===r.eventId&&m.evidenceIds?.includes(r.shareId)));
  const details=[];
  if(heard.length)details.push("砾石曾亲口告诉我他制作了"+heard.map(r=>"《"+WORKSHOP_MATERIAL_SAMPLES[r.item].name+"》").join("、")+"。我是听他分享的，并不是自己制作或亲眼观赏过。");
  for(const r of relayed){const sender=w.npcs.find(n=>n.id===r.senderId);if(sender)details.push(sender.name+"向我转述了砾石制作《"+WORKSHOP_MATERIAL_SAMPLES[r.item].name+"》的消息。我只听过转述，没有参与制作或亲眼看见。")}
  return details.length?{reply:details.join("")+"其余进度请向砾石核实。",evidenceIds:[...heard,...relayed].sort((a,b)=>a.eventId-b.eventId).map(r=>r.eventId).slice(-3)}:{reply:"工坊试片由齿轮工坊的砾石负责，请向他核实制作记录。",evidenceIds:[]};
 }
 const v=workshopMaterialView(w),finished=v.entries.filter(e=>e.status==="complete"),pending=v.entries.find(e=>e.status==="waiting");
 const done=finished.length?"已制作 "+finished.length+"/"+v.total+"："+finished.map(e=>"《"+e.name+"》"+(e.contributed?"（你提供了材料）":"")).join("、")+"。":"目前还没有实际完成的工坊试片。";
 const next=v.invalid?"材料记录需要核实，暂不收购。":pending?"材料架有"+pending.material+" ×1"+(pending.contributed?"（你交付的）":"")+"，等待我在工坊完成后续连续1小时的实际工作，尚未制作。":v.complete===v.total?"全部 "+v.total+" 种试片已经陈列。":"你可以到工坊用超出打造需求的材料交付一份。";
 return {reply:done+next,evidenceIds:finished.map(e=>e.record.completedId).filter(id=>n.memory.some(m=>m.eventId===id)).slice(-3)};
}
function workshopMaterialAction(w,data,shared=w){
 const p=w?.player,v=workshopMaterialView({...shared,player:p}),id=data.item,entry=v.entries.find(e=>e.item===id);
 if(data.operation!=="deposit"||data.quantity!==1||!entry?.canDeposit)throw Error("请在齿轮工坊确认当前空余试片位、真实多余材料及收购数量；打造预留材料不会交付。");
 const s=adventureState(w);s.loot[id]--;p.adventure=s;p.coins+=entry.reward;
 // No personal identity or receipt is written to the community world.
 const e=event(shared,"profession","一位旅人交付"+entry.material+" ×1，齿轮工坊收入待研究材料架；砾石尚未制作试片。");
 Object.assign(e,{eventType:"workshopMaterialStocked",itemId:id,quantity:1,placeId:"workshop"});
 shared.workshopMaterialRecords={...(shared.workshopMaterialRecords||{}),[id]:{item:id,depositId:e.id,at:shared.minute}};
 const own=event(w,"adventure","你向齿轮工坊交付多余的"+entry.material+" ×1，获 "+entry.reward+" 星币；保留打造材料。");
 Object.assign(own,{eventType:"workshopMaterialReceipt",itemId:id,quantity:1,placeId:"workshop",coins:entry.reward,evidenceIds:[e.id]});
 const prior=Array.isArray(p.workshopMaterialReceipts)?p.workshopMaterialReceipts.filter(r=>r&&Object.hasOwn(WORKSHOP_MATERIAL_SAMPLES,r.item)&&r.item!==id).slice(0,Object.keys(WORKSHOP_MATERIAL_SAMPLES).length-1):[];
 p.workshopMaterialReceipts=[...prior,{item:id,depositId:e.id,at:shared.minute,eventId:own.id}];
 return own.text+" 等待砾石下一次完整的1小时实际工坊工作。";
}
function workshopMaterialTick(w,n,work){
 if(n?.id!=="shi"||work?.eventType!=="professionComplete"||work.npcId!==n.id||work.placeId!=="workshop"||work.minutes!==60||work.at!==w.minute||!w.events?.some(e=>e===work)||!professionAt(n,professionSpec(n)))return false;
 const r=workshopMaterialRecords(w);if(r.invalid)return false;
 const pending=r.rows.find(a=>!a.completedId);if(!pending||pending.at>work.at-60||pending.depositId>=work.id)return false;
 const spec=WORKSHOP_MATERIAL_SAMPLES[pending.item],material=ADVENTURE_LOOT[pending.item].name;
 const e=event(w,"profession","砾石在真实工坊工作中消耗待研究的"+material+" ×1，制作了《"+spec.name+"》，收入小镇试片展示架。" );
 Object.assign(e,{eventType:"workshopMaterialSampled",npcId:n.id,placeId:"workshop",itemId:pending.item,quantity:1,evidenceIds:[pending.depositId,work.id]});
 w.workshopMaterialRecords={...w.workshopMaterialRecords,[pending.item]:{...pending,completedId:e.id,completedAt:e.at,workId:work.id}};
 remember(n,e,"我在实际工作中用了"+material+" ×1，制作《"+spec.name+"》并收入展示架。");return true;
}
const ADVENTURE_ZONES=Object.freeze({
 grove:Object.freeze({id:"grove",name:"风铃林外缘",x:53,y:26,minX:52,maxX:58,minY:24,maxY:28,level:1,color:"#d8dfa1"}),
 dusk:Object.freeze({id:"dusk",name:"暮影林地",x:56,y:33,minX:53,maxX:58,minY:32,maxY:35,level:2,color:"#c9b9df"}),
 reef:Object.freeze({id:"reef",name:"潮晶荒滩",x:64,y:36,minX:62,maxX:66,minY:35,maxY:39,level:3,color:"#92d3d4"}),
 highland:Object.freeze({id:"highland",name:"岚石高地",x:63,y:6,minX:60,maxX:66,minY:2,maxY:7,level:5,color:"#d8c6f1"}),
 ruins:Object.freeze({id:"ruins",name:"云廊遗迹",x:71,y:8,minX:68,maxX:74,minY:2,maxY:8,level:7,color:"#c6e2e9"}),
 mirrorCoast:Object.freeze({id:"mirrorCoast",name:"月镜海窟",x:71,y:32,minX:68,maxX:74,minY:32,maxY:39,level:8,color:"#acc9dc"}),
 starIsle:Object.freeze({id:"starIsle",name:"星潮群岛",x:71,y:44,minX:58,maxX:74,minY:44,maxY:50,level:11,color:"#f3dba8"})
});
const ADVENTURE_MONSTERS=Object.freeze({
 moss1:Object.freeze({id:"moss1",kind:"slime",name:"星苔史莱姆",zone:"grove",x:53,y:26,level:1,hp:12,attack:4,defense:0,xp:12,coins:3,loot:"mossGel",quantity:1}),
 moss2:Object.freeze({id:"moss2",kind:"slime",name:"星苔史莱姆",zone:"grove",x:57,y:24,level:1,hp:12,attack:4,defense:0,xp:12,coins:3,loot:"mossGel",quantity:1}),
 moss3:Object.freeze({id:"moss3",kind:"slime",name:"星苔史莱姆",zone:"grove",x:55,y:27,level:1,hp:12,attack:4,defense:0,xp:12,coins:3,loot:"mossGel",quantity:1}),
 bat1:Object.freeze({id:"bat1",kind:"bat",name:"暮影蝙蝠",zone:"dusk",x:56,y:33,level:2,hp:21,attack:7,defense:1,xp:18,coins:4,loot:"wing",quantity:1}),
 bat2:Object.freeze({id:"bat2",kind:"bat",name:"暮影蝙蝠",zone:"dusk",x:54,y:34,level:2,hp:21,attack:7,defense:1,xp:18,coins:4,loot:"wing",quantity:1}),
 crab1:Object.freeze({id:"crab1",kind:"crab",name:"潮晶蟹",zone:"reef",x:64,y:36,level:3,hp:32,attack:10,defense:2,xp:30,coins:6,loot:"shard",quantity:1}),
 crab2:Object.freeze({id:"crab2",kind:"crab",name:"潮晶蟹",zone:"reef",x:66,y:36,level:3,hp:32,attack:10,defense:2,xp:30,coins:6,loot:"shard",quantity:1}),
 guardian:Object.freeze({id:"guardian",kind:"guardian",name:"晶壳守卫",zone:"reef",x:65,y:38,level:4,hp:48,attack:13,defense:3,xp:45,coins:9,loot:"shard",quantity:2}),
 fox1:Object.freeze({id:"fox1",kind:"fox",name:"岚尾灵狐",zone:"highland",x:61,y:6,level:5,hp:65,attack:17,defense:5,xp:60,coins:10,loot:"windCore",quantity:1}),
 fox2:Object.freeze({id:"fox2",kind:"fox",name:"岚尾灵狐",zone:"highland",x:65,y:6,level:5,hp:65,attack:17,defense:5,xp:60,coins:10,loot:"windCore",quantity:1}),
 skyWarden:Object.freeze({id:"skyWarden",kind:"skyWarden",name:"岚石巨像",zone:"highland",x:63,y:3,level:6,hp:90,attack:23,defense:7,xp:90,coins:15,loot:"windCore",quantity:3}),
 wisp1:Object.freeze({id:"wisp1",kind:"wisp",name:"遗迹雾灵",zone:"ruins",x:69,y:6,level:7,hp:80,attack:25,defense:8,xp:84,coins:12,loot:"echoShard",quantity:1}),
 wisp2:Object.freeze({id:"wisp2",kind:"wisp",name:"雾纹咒灵",zone:"ruins",x:73,y:7,level:7,hp:80,attack:25,defense:8,xp:84,coins:12,loot:"echoShard",quantity:1,castMode:"rune"}),
 ruinSentinel:Object.freeze({id:"ruinSentinel",kind:"ruinSentinel",name:"回响守卫",zone:"ruins",x:72,y:3,level:8,hp:135,attack:34,defense:10,xp:135,coins:20,loot:"echoShard",quantity:3,attackRadius:2}),
 mirrorScuttler:Object.freeze({id:"mirrorScuttler",kind:"mirrorScuttler",name:"镜甲蟹",zone:"mirrorCoast",x:69,y:34,level:8,hp:110,attack:29,defense:9,xp:120,coins:16,loot:"mirrorPearl",quantity:2}),
 tidePhantom:Object.freeze({id:"tidePhantom",kind:"tidePhantom",name:"潮光灵",zone:"mirrorCoast",x:73,y:34,level:9,hp:135,attack:34,defense:11,xp:145,coins:19,loot:"mirrorPearl",quantity:2}),
 moonKeeper:Object.freeze({id:"moonKeeper",kind:"moonKeeper",name:"月潮守望者",zone:"mirrorCoast",x:71,y:38,level:10,hp:176,attack:40,defense:13,xp:180,coins:25,loot:"mirrorPearl",quantity:3,attackRadius:2}),
 frostSnail:Object.freeze({id:"frostSnail",kind:"frostSnail",name:"霜晶螺",zone:"starIsle",x:60,y:46,level:11,hp:190,attack:44,defense:14,xp:190,coins:24,loot:"starOre",quantity:2}),
 starShade:Object.freeze({id:"starShade",kind:"starShade",name:"星砂影",zone:"starIsle",x:68,y:46,level:12,hp:210,attack:47,defense:16,xp:220,coins:26,loot:"starOre",quantity:2}),
 starColossus:Object.freeze({id:"starColossus",kind:"starColossus",name:"星汐巨像",zone:"starIsle",x:73,y:49,level:13,hp:250,attack:52,defense:18,xp:270,coins:30,loot:"starOre",quantity:3,attackRadius:2})
});
// Each four-step route is a closed walk, wholly inside its own zone.
const ADVENTURE_PATROLS=Object.freeze(Object.fromEntries(Object.entries({
 moss1:[[53,26],[54,26],[55,26],[54,26]],moss2:[[57,24],[58,24],[58,25],[58,24]],moss3:[[55,27],[55,28],[54,28],[55,28]],
 bat1:[[56,33],[57,33],[58,33],[57,33]],bat2:[[54,34],[55,34],[56,34],[55,34]],
 crab1:[[64,36],[65,36],[65,37],[65,36]],crab2:[[66,36],[66,37],[66,38],[66,37]],guardian:[[65,38],[65,39],[66,39],[65,39]],
 fox1:[[61,6],[62,6],[62,7],[61,7]],fox2:[[65,6],[66,6],[66,7],[65,7]],skyWarden:[[63,3],[63,2],[64,2],[63,2]],
 wisp1:[[69,6],[69,5],[70,5],[70,6]],wisp2:[[73,7],[73,8],[74,8],[74,7]],ruinSentinel:[[72,3],[72,2],[73,2],[73,3]],
 mirrorScuttler:[[69,34],[69,35],[70,35],[70,34]],tidePhantom:[[73,34],[73,35],[74,35],[74,34]],moonKeeper:[[71,38],[71,39],[72,39],[72,38]],
 frostSnail:[[60,46],[61,46],[61,47],[60,47]],starShade:[[68,46],[69,46],[69,47],[68,47]],starColossus:[[73,49],[73,50],[74,50],[74,49]]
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
// A creature moves one legal cell toward the actual player. Never cross
// its own territory or occupy the player's tile.
function adventureChaseStep(m,pos,player){
 const distance=mapRoute(pos,player)?.length??Infinity;
 return ADVENTURE_NEIGHBORS.map(([dx,dy])=>({x:pos.x+dx,y:pos.y+dy})).filter(q=>adventureTerritory(m,q)&&adventureDistance(q,player)>0)
  .map(q=>({q,distance:mapRoute(q,player)?.length??Infinity})).filter(q=>q.distance<distance).sort((a,b)=>a.distance-b.distance)[0]?.q||null;
}
// The second wind fox gives ground once after a real half-health recovery.
 // A legal flank/retreat cell is chosen deterministically; it is not damage,
 // teleportation, or a guarantee of the next hit. Ordinary fox1 is unchanged.
const FOX_RETREAT_MS=1050;
function adventureFoxRetreat(m,pos,player,hp=m?.currentHP){
 if(m?.id!=="fox2"||!Number.isSafeInteger(hp)||hp<1||hp*2>m.hp||!adventureTerritory(m,pos)||!adventureLeash(m,player,pos)||!adventureNear(player,pos,1)||adventureDistance(pos,player)!==1)return null;
 return ADVENTURE_NEIGHBORS.map(([dx,dy])=>({x:pos.x+dx,y:pos.y+dy})).filter(q=>adventureTerritory(m,q)&&adventureLeash(m,player,q)&&mapRoute(q,player)?.length===2&&adventureChaseStep(m,q,player)).sort((a,b)=>adventureDistance(m,a)-adventureDistance(m,b)||a.y-b.y||a.x-b.x)[0]||null;
}
// A ranged curse-spirit is not a melee dummy: after a real completed
// recovery it may give ground exactly one legal cell and prepare a new
// fixed mark. It remains within its territory, leash and three-cell cast
// range, never retreats during a committed warning or a missed/offline turn.
function adventureRuneReposition(m,pos,player){
 if(!adventureRuneCaster(m)||!adventureTerritory(m,pos)||!adventureLeash(m,player,pos)||!adventureNear(player,pos,1))return null;
 const before=mapRoute(pos,player)?.length??Infinity;
 return ADVENTURE_NEIGHBORS.map(([dx,dy])=>({x:pos.x+dx,y:pos.y+dy})).filter(q=>adventureTerritory(m,q)&&adventureLeash(m,player,q)&&adventureThreatInRange(player,m,q))
  .map(q=>({q,d:mapRoute(q,player)?.length??Infinity})).filter(r=>r.d>before&&r.d<=3).sort((a,b)=>b.d-a.d)[0]?.q||null;
}
function adventureLeash(m,player,pos=m){
 const zone=ADVENTURE_ZONES[m.zone];
 return adventureInside(zone,player)&&adventureDistance(m,player)<=ADVENTURE_LEASH&&adventureDistance(pos,player)<=ADVENTURE_LEASH&&(mapRoute(m,player)?.length??Infinity)<=ADVENTURE_LEASH;
}
function adventureThreatRecord(r,rawEnemy=null){
 if(!r||!Object.hasOwn(ADVENTURE_MONSTERS,r.id)||!["approach","windup","recover"].includes(r.phase)||!Number.isSafeInteger(r.lastAt)||r.lastAt<0||!Number.isSafeInteger(r.nextAt)||r.nextAt<r.lastAt)return null;
 const m=ADVENTURE_MONSTERS[r.id],fury=r.fury===true,cross=r.cross===true,rune=adventureRuneCaster(m)&&r.phase==="windup",line=adventureTideLine(m,r),fox=r.foxRetreat===true,outerRing=adventureOuterRing(m,r),durations=r.outerRing!==undefined?(outerRing&&!fury&&!cross&&r.line===undefined&&r.foxRetreat===undefined&&Number.isSafeInteger(rawEnemy?.hp)&&rawEnemy.hp>0&&rawEnemy.hp*2<=m.hp&&adventureTerritory(m,{x:rawEnemy.x,y:rawEnemy.y})&&adventureThreatTiles({...m,...adventureSavedPosition(m,rawEnemy)},r).length?[ADVENTURE_RHYTHMS.starColossus.windup]:[]):r.foxRetreat!==undefined?(fox&&m.id==="fox2"&&r.phase==="approach"&&!fury&&!cross&&r.line===undefined&&Number.isSafeInteger(rawEnemy?.hp)&&rawEnemy.hp>0&&rawEnemy.hp*2<=m.hp&&adventureTerritory(m,{x:rawEnemy.x,y:rawEnemy.y})?[FOX_RETREAT_MS]:[]):r.line!==undefined?(line&&!cross&&!fury&&rawEnemy?.hp>0&&rawEnemy.hp*2<=m.hp&&adventureTideLineCells({...m,...adventureSavedPosition(m,rawEnemy)},r.line).length?[TIDE_LINE_WINDUP]:[]):cross?(r.phase==="windup"&&!fury&&adventureMoonCross(m,rawEnemy?.hp)?[MOON_CROSS_WINDUP]:[]):fury&&m.kind==="skyWarden"?[ADVENTURE_WARDEN_FURY[r.phase]]:fury?[]:adventureRuneCaster(m)?[ADVENTURE_RUNE_RHYTHM[r.phase],...(!rune?[ADVENTURE_LEGACY_RHYTHM[r.phase],ADVENTURE_RHYTHMS[m.kind][r.phase]]:[])]:[ADVENTURE_LEGACY_RHYTHM[r.phase],ADVENTURE_RHYTHMS[m.kind][r.phase]];
 if(rune&&(!Number.isSafeInteger(r.aimX)||!Number.isSafeInteger(r.aimY)||!rawEnemy||!adventureThreatInRange({x:r.aimX,y:r.aimY},m,adventureSavedPosition(m,rawEnemy))))return null;
 if(!durations.includes(r.nextAt-r.lastAt))return null;
 const guarded=r.phase==="windup"&&Number.isSafeInteger(r.guardAt)&&r.guardAt>=r.lastAt&&r.guardAt<r.nextAt&&r.nextAt-r.guardAt<=ADVENTURE_GUARD_WINDOW_MS;
 return {id:r.id,phase:r.phase,lastAt:r.lastAt,nextAt:r.nextAt,...(fury?{fury:true}:{}),...(cross?{cross:true}:{}),...(line?{line:r.line}:{}),...(outerRing?{outerRing:true}:{}),...(fox?{foxRetreat:true}:{}),...(guarded?{guardAt:r.guardAt}:{}),...(rune?{aimX:r.aimX,aimY:r.aimY}:{}),...(r.counterReady===true&&m.id==="ruinSentinel"&&r.phase==="recover"&&r.nextAt-r.lastAt===ADVENTURE_RHYTHMS.ruinSentinel.recover?{counterReady:true}:{})};
}
// An accepted movement path can advance an alerted or previously struck creature.
// Process each actual step, not just a distant clicked destination. Walking
// never awards loot/XP or takes player HP. Crossing the leash resets the
// monster and begins a safe return; future ticks use the shared game clock.
function adventureAdvanceMovement(w,path,{quick=false}={}){
 if(w.player?.adventurePracticeDrill?.startedAt!==undefined&&path.some(p=>!adventureNear(p,ADVENTURE_PRACTICE_DUMMY,1)))adventurePracticeCancelDrill(w);
 if(w.player?.adventurePracticeDodge?.startedAt!==undefined&&path.length)adventurePracticeDodgeCancel(w);
 if(!w.player?.adventure||!path.length)return null;
 const s=adventureState(w),active=Object.values(ADVENTURE_MONSTERS).filter(m=>s.enemies[m.id]?.hp>0&&(s.enemies[m.id].hp<m.hp||s.enemies[m.id].alert||s.enemies[m.id].groupWaiting));
 if(!active.length)return null;
 const routes={},disengaged=[];
 for(const m of active){
  let r=s.enemies[m.id],points=[];
  for(const player of path){
   const pos=adventureSavedPosition(m,r);
   if(!adventureLeash(m,player,pos)){r=adventureReturnRecord(m,r,w.minute);disengaged.push(m.id);break}
   if(s.wildThreat?.id===m.id&&s.wildThreat.foxRetreat===true){r={...r,chasing:false};continue;}
   if((adventureRuneCaster(m)||s.wildThreat?.cross===true||adventureOuterRing(m,s.wildThreat)||adventureTideLine(m,s.wildThreat))&&s.wildThreat?.id===m.id&&s.wildThreat.phase==="windup"){
    if(!adventureThreatHits(player,m,pos,s.wildThreat))delete s.wildThreat.guardAt;
    r={...r,chasing:false};continue;
   }
   if(adventureThreatInRange(player,m,pos)){r={...r,chasing:false};continue}
   if(s.wildThreat?.id===m.id){delete s.wildThreat.guardAt;
    // A wide shockwave stays centered on the foe until its real deadline.
    if(adventureThreatRadius(m)>1&&s.wildThreat.phase==="windup"){r={...r,chasing:false};continue}
   }
   // A real short dodge settles the player steps before the creature's next
   // timed chase. It still checks the leash on every actual tile.
   if(quick){r={...r,chasing:true};continue}
   const distance=mapRoute(pos,player)?.length??Infinity,q=adventureChaseStep(m,pos,player);
   if(q){r={...r,...q,chasing:true};points.push(q)}
   else if(distance>3){r=adventureReturnRecord(m,r,w.minute);disengaged.push(m.id);break}
   else r={...r,chasing:false};
  }
  s.enemies[m.id]=r;if(points.length)routes[m.id]=points;if(disengaged.includes(m.id)&&s.wildThreat?.id===m.id)delete s.wildThreat;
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
 tideGuardBlade:Object.freeze({id:"tideGuardBlade",slot:"weapon",name:"潮纹护刃",icon:"⚔",attack:5,defense:2,level:3,price:0,variantFrom:"forestBlade",proofKind:"crab",proofName:"潮晶蟹"}),
 crystalArmor:Object.freeze({id:"crystalArmor",slot:"armor",name:"潮晶护甲",icon:"🛡",attack:0,defense:5,level:3,price:8,materials:Object.freeze({shard:2,wing:1})}),
 windVest:Object.freeze({id:"windVest",slot:"armor",name:"疾风轻甲",icon:"🛡",attack:2,defense:3,level:5,price:0,variantFrom:"crystalArmor",proofKind:"fox",proofName:"岚尾灵狐"}),
 stormBlade:Object.freeze({id:"stormBlade",slot:"weapon",name:"岚风长刃",icon:"⚔",attack:10,defense:0,level:5,price:10,materials:Object.freeze({windCore:2,shard:2})}),
 skyArmor:Object.freeze({id:"skyArmor",slot:"armor",name:"苍岚护甲",icon:"🛡",attack:0,defense:8,level:6,price:12,materials:Object.freeze({windCore:3,shard:2})}),
 echoBlade:Object.freeze({id:"echoBlade",slot:"weapon",name:"回响长剑",icon:"⚔",attack:13,defense:0,level:7,price:14,materials:Object.freeze({echoShard:2})}),
 echoArmor:Object.freeze({id:"echoArmor",slot:"armor",name:"云纹护甲",icon:"🛡",attack:0,defense:11,level:8,price:15,materials:Object.freeze({echoShard:3})}),
 mirrorBlade:Object.freeze({id:"mirrorBlade",slot:"weapon",name:"月镜长剑",icon:"⚔",attack:16,defense:0,level:9,price:18,materials:Object.freeze({mirrorPearl:2})}),
 mirrorArmor:Object.freeze({id:"mirrorArmor",slot:"armor",name:"月潮护甲",icon:"🛡",attack:0,defense:14,level:10,price:20,materials:Object.freeze({mirrorPearl:3})}),
 starBlade:Object.freeze({id:"starBlade",slot:"weapon",name:"星砂长剑",icon:"⚔",attack:20,defense:0,level:11,price:22,materials:Object.freeze({starOre:2})}),
 starArmor:Object.freeze({id:"starArmor",slot:"armor",name:"星汐护甲",icon:"🛡",attack:0,defense:18,level:12,price:24,materials:Object.freeze({starOre:3})})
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
// Ordered story patrols follow the established first training; all records
// are personal, with chronological evidence and actual equipment at defeat.
const ADVENTURE_EXPEDITIONS=Object.freeze([
 Object.freeze({id:"dusk-patrol",npc:"qing",npcName:"青禾",title:"暮影林地巡护",zone:"dusk",kind:"bat",monsterName:"暮影蝙蝠",level:2,slot:"weapon",gear:Object.freeze(["ironSword","forestBlade"]),gearLabel:"练习铁剑或风铃长剑",reward:16,relation:5,intro:"暮影林地的暮影蝙蝠打扰了林缘采集。请带可靠的剑巡护一次，回来告诉我结果。"}),
 Object.freeze({id:"reef-patrol",npc:"xi",npcName:"汐舟",title:"潮晶荒滩守护",zone:"reef",kind:"guardian",monsterName:"晶壳守卫",level:4,slot:"armor",gear:Object.freeze(["crystalArmor"]),gearLabel:"潮晶护甲",reward:30,relation:7,intro:"潮晶荒滩的晶壳守卫让沿岸探访变得危险。穿好潮晶护甲、确认安全，再挑战守卫并回来交付证明。"}),
 Object.freeze({id:"highland-watch",npc:"ye",npcName:"夜铃",title:"岚石高地守望",zone:"highland",kind:"skyWarden",monsterName:"岚石巨像",level:6,slot:"weapon",gear:Object.freeze(["stormBlade"]),gearLabel:"岚风长刃",reward:44,relation:8,intro:"北面的岚石高地有一尊守望星空的巨像失去了秩序。先从岚尾灵狐收集晶核，打造岚风长刃，再用它击败巨像并把星象记录带回来。"})
]);
function adventurePersonalProofId(w,id){
 return Number.isSafeInteger(id)&&id>0&&id<=w.seq&&(w.player.publicId?id>=1000000000:id<1000000000);
}
// One optional personal apprenticeship: credit actual resolved skills, not
// merely pressed keys. No additional XP, loot, coins or model requests.
const ADVENTURE_TACTICS=Object.freeze({id:"tactical-apprenticeship",npc:"shi",title:"砾石的实战技巧课",badge:"星灯战术学徒",steps:Object.freeze([
 Object.freeze({id:"power",name:"蓄力命中",key:"K",hint:"普攻积满3点战意后，蓄力斩实际命中野怪。"}),
 Object.freeze({id:"guard",name:"实际格挡",key:"L",hint:"敌人预警最后0.9秒守势斩，等实际攻击结算并减伤。"}),
 Object.freeze({id:"dodge",name:"脱离预警",key:"H / Shift",hint:"在真实预警范围内，用闪避离开攻击区域。"})
])});
function adventureTacticsRecord(w,r=w?.player?.adventure?.tactics,training=adventureTrainingRecord(w)){
 if(!w?.player||!training?.completionEventId||r?.id!==ADVENTURE_TACTICS.id||!adventurePersonalProofId(w,training.completionEventId)||!adventurePersonalProofId(w,r.acceptedEventId)||r.acceptedEventId<=training.completionEventId||!Number.isSafeInteger(r.acceptedAt)||r.acceptedAt<training.completedAt||r.acceptedAt>w.minute||!Number.isSafeInteger(r.acceptedLevel)||r.acceptedLevel<2||r.acceptedLevel>ADVENTURE_LEVEL_MAX)return null;
 const accepted=w.events?.find(e=>e.id===r.acceptedEventId);if(accepted&&(accepted.eventType!=="adventureTacticsAccepted"||accepted.tacticsId!==r.id||accepted.npcId!=="shi"||accepted.at!==r.acceptedAt||accepted.level!==r.acceptedLevel))return null;
 const proofs={},ids=new Set();for(const step of ADVENTURE_TACTICS.steps){const p=r.proofs?.[step.id],m=typeof p?.monsterId==="string"&&Object.hasOwn(ADVENTURE_MONSTERS,p.monsterId)?ADVENTURE_MONSTERS[p.monsterId]:null;if(!p||!m||!adventurePersonalProofId(w,p.eventId)||p.eventId<=r.acceptedEventId||ids.has(p.eventId)||!Number.isSafeInteger(p.at)||p.at<r.acceptedAt||p.at>w.minute||!Number.isSafeInteger(p.value)||p.value<1||p.value>(step.id==="dodge"?2:1000))continue;
  const e=w.events?.find(e=>e.id===p.eventId);if(e&&(e.eventType!=="adventureTacticsProof"||e.tacticsId!==r.id||e.tactic!==step.id||e.monsterId!==m.id||e.at!==p.at||e.value!==p.value))continue;
  ids.add(p.eventId);proofs[step.id]={monsterId:m.id,eventId:p.eventId,at:p.at,value:p.value};
 }
 const out={id:r.id,acceptedAt:r.acceptedAt,acceptedEventId:r.acceptedEventId,acceptedLevel:r.acceptedLevel,proofs};const valid=Object.values(proofs);
 if(valid.length===3&&adventurePersonalProofId(w,r.completionEventId)&&r.completionEventId>Math.max(...valid.map(p=>p.eventId))&&Number.isSafeInteger(r.completedAt)&&r.completedAt>=Math.max(...valid.map(p=>p.at))&&r.completedAt<=w.minute){const e=w.events?.find(e=>e.id===r.completionEventId);if(!e||e.eventType==="adventureTacticsCompleted"&&e.tacticsId===r.id&&e.npcId==="shi"&&e.at===r.completedAt&&e.evidenceIds?.join("|")===[r.acceptedEventId,...ADVENTURE_TACTICS.steps.map(x=>proofs[x.id].eventId)].join("|"))Object.assign(out,{completionEventId:r.completionEventId,completedAt:r.completedAt});}
 return out;
}
function adventureTacticsView(w,s=adventureState(w)){
 if(!w?.player||!s?.training?.completionEventId||adventureLevel(s.xp)<2)return null;
 const record=s.tactics||null,progress=Object.keys(record?.proofs||{}).length,status=record?.completionEventId?"complete":progress===3?"ready":record?"active":"available",trainer=w.npcs?.find(n=>n.id===ADVENTURE_TACTICS.npc),near=!!trainer&&adventureNear(w.player,trainer,3),safe=!adventureZoneAt(w.player)&&!s.wildThreat&&!Object.values(s.enemies||{}).some(e=>e.hp>0&&e.alert&&!e.returnMinute);
 return {...ADVENTURE_TACTICS,record,progress,status,near,canAccept:near&&safe&&status==="available",canClaim:near&&safe&&status==="ready",steps:ADVENTURE_TACTICS.steps.map(x=>({...x,done:!!record?.proofs?.[x.id]})),trainer:trainer?{x:trainer.x,y:trainer.y,name:trainer.name}:null};
}
function adventureTacticsProof(w,s,kind,m,value){
 const r=s.tactics,step=ADVENTURE_TACTICS.steps.find(x=>x.id===kind);if(!r||r.completionEventId||!step||r.proofs?.[kind]||!Object.hasOwn(ADVENTURE_MONSTERS,m?.id)||!Number.isSafeInteger(value)||value<1||value>(kind==="dodge"?2:1000))return false;
 const e=event(w,"adventure","旅人完成实战技巧练习："+step.name+" · "+m.name+"。");Object.assign(e,{eventType:"adventureTacticsProof",tacticsId:r.id,tactic:kind,monsterId:m.id,value});
 s.tactics={...r,proofs:{...r.proofs,[kind]:{monsterId:m.id,eventId:e.id,at:e.at,value}}};return true;
}
// Recurring resident patrols are distinct from permanent story credentials.
// Only one personal request can be active; it stays fixed across day and level
// changes, then the completion day governs the next offer.
const ADVENTURE_DAILY_PATROLS=Object.freeze([
 Object.freeze({id:"grove-watch",npc:"shi",npcName:"砾石",zone:"grove",kind:"slime",monsterName:"星苔史莱姆",title:"林缘安全巡护",count:2,level:1,prerequisite:null,reward:6,relation:2}),
 Object.freeze({id:"dusk-watch",npc:"qing",npcName:"青禾",zone:"dusk",kind:"bat",monsterName:"暮影蝙蝠",title:"暮影采集护路",count:2,level:2,prerequisite:"dusk-patrol",reward:10,relation:2}),
 Object.freeze({id:"reef-watch",npc:"xi",npcName:"汐舟",zone:"reef",kind:"crab",monsterName:"潮晶蟹",title:"潮滩步道巡护",count:2,level:4,prerequisite:"reef-patrol",reward:14,relation:2}),
 Object.freeze({id:"highland-watch-daily",npc:"ye",npcName:"夜铃",zone:"highland",kind:"fox",monsterName:"岚尾灵狐",title:"星象观测护路",count:2,level:6,prerequisite:"highland-watch",reward:18,relation:2})
]);
function adventureDailyPatrolRecord(w,r=w?.player?.adventure?.dailyPatrol,training=adventureTrainingRecord(w),expeditions=adventureExpeditionRecords(w)){
 if(!w?.player||!training?.completionEventId||!adventurePersonalProofId(w,training.completionEventId))return null;
 const q=ADVENTURE_DAILY_PATROLS.find(q=>q.id===r?.id);if(!q)return null;
 const gate=q.prerequisite?expeditions[q.prerequisite]:training;
 const validAt=at=>Number.isSafeInteger(at)&&at>=0&&at<=w.minute;
 if(!gate?.completionEventId||!adventurePersonalProofId(w,r.acceptedEventId)||r.acceptedEventId<=gate.completionEventId||!validAt(r.acceptedAt)||r.acceptedAt<gate.completedAt||!Number.isSafeInteger(r.acceptedLevel)||r.acceptedLevel<q.level||r.acceptedLevel>ADVENTURE_LEVEL_MAX)return null;
 const out={id:q.id,acceptedAt:r.acceptedAt,acceptedEventId:r.acceptedEventId,acceptedLevel:r.acceptedLevel,defeats:[]};
 let previous={eventId:r.acceptedEventId,at:r.acceptedAt};
 for(const proof of Array.isArray(r.defeats)?r.defeats.slice(0,q.count):[]){
  const m=typeof proof?.monsterId==="string"&&Object.hasOwn(ADVENTURE_MONSTERS,proof.monsterId)?ADVENTURE_MONSTERS[proof.monsterId]:null;
  if(!m||m.kind!==q.kind||m.zone!==q.zone||!adventurePersonalProofId(w,proof.eventId)||proof.eventId<=previous.eventId||!validAt(proof.at)||proof.at<previous.at)break;
  const found={monsterId:m.id,eventId:proof.eventId,at:proof.at};out.defeats.push(found);previous=found;
 }
 if(out.defeats.length===q.count&&adventurePersonalProofId(w,r.completionEventId)&&r.completionEventId>previous.eventId&&validAt(r.completedAt)&&r.completedAt>=previous.at)Object.assign(out,{completionEventId:r.completionEventId,completedAt:r.completedAt});
 return out;
}
// One explicit return of an unstarted patrol per game day, with a
// personal server-authored receipt. Expired or malformed receipts grant no
// reward, and an old save without one keeps its original behavior.
function adventureDailyPatrolReturn(w,r=w?.player?.adventure?.dailyPatrolReturn){
 if(!r||!ADVENTURE_DAILY_PATROLS.some(q=>q.id===r.id)||!adventurePersonalProofId(w,r.acceptedEventId)||!adventurePersonalProofId(w,r.eventId)||r.eventId<=r.acceptedEventId||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute)return null;
 return {id:r.id,acceptedEventId:r.acceptedEventId,eventId:r.eventId,at:r.at};
}
// Offer choice is a read-only projection. There is still one active patrol
// per traveler, and one reward per completion day; rotation is only a suggestion.
function adventureDailyPatrolView(w,s=adventureState(w),preferred=null){
 if(!w?.player||!s?.training?.completionEventId||!adventurePersonalProofId(w,s.training.completionEventId))return null;
 const day=Math.floor(w.minute/1440),record=s.dailyPatrol,level=adventureLevel(s.xp),returnedToday=s.dailyPatrolReturn&&Math.floor(s.dailyPatrolReturn.at/1440)===day;
 const active=record&&(!record.completionEventId||Math.floor(record.completedAt/1440)===day);
 const offers=ADVENTURE_DAILY_PATROLS.filter(q=>level>=q.level&&(!q.prerequisite||s.expeditions[q.prerequisite]?.completionEventId));
 const row=(q,r)=>{const status=r?r.completionEventId?"complete":r.defeats.length>=q.count?"ready":"accepted":"available",progress=r?r.defeats.length:0,npc=w.npcs?.find(n=>n.id===q.npc),near=adventureNear(w.player,npc,3);
  return {...q,status,progress,day,near,record:r,returnedToday:!!returnedToday,canReturn:status==="accepted"&&progress===0&&!returnedToday&&near,canAccept:status==="available"&&near,canClaim:status==="ready"&&near&&w.player.coins<=Number.MAX_SAFE_INTEGER-q.reward,position:npc?{x:npc.x,y:npc.y}:null};
 };
 if(active){const q=ADVENTURE_DAILY_PATROLS.find(q=>q.id===record.id);return q?row(q,record):null}
 if(!offers.length)return null;
 const start=day%offers.length,options=[...offers.slice(start),...offers.slice(0,start)].map(q=>row(q,null));
 const chosen=options.find(q=>q.id===preferred)||options[0];
 return {...chosen,options};
}
function adventureDailyPatrolForNPC(w,id){
 const q=adventureDailyPatrolView(w);return q?.status==="available"?q.options.find(x=>x.npc===id)||null:q?.npc===id?q:null;
}
// A visual cue uses the same actionable species, zone and living state as the patrol guide.
function adventureDailyPatrolTarget(q,m){
 return !!(q?.status==="accepted"&&q.progress<q.count&&m?.alive&&m.available&&m.zone===q.zone&&m.kind===q.kind&&m.behavior!=="returning");
}
function adventureDailyPatrolGuide(w,preferred=null){
 const v=adventureView(w),q=v?.dailyPatrolView?.status==="available"?adventureDailyPatrolView(w,undefined,preferred):v?.dailyPatrolView;if(!q)return null;
 const common={status:q.status,progress:q.progress,total:q.count,target:null};
 if(q.status==="complete")return {...common,wait:{label:"今日巡护已完成",detail:"已领取奖励，明天可再接取。"}};
 if(q.status==="accepted"){
  const choices=v.monsters.filter(m=>adventureDailyPatrolTarget(q,m)).map(m=>({m,path:mapLegalRadiusRoute(w.player,m,1)})).filter(c=>c.path!==null).sort((a,b)=>a.path.length-b.path.length||a.m.id.localeCompare(b.m.id));
  const chosen=choices[0]?.m;
  return chosen?{...common,target:{kind:"adventureMonster",id:chosen.id,x:chosen.x,y:chosen.y,name:chosen.name,label:"巡护 "+chosen.name+"（"+q.progress+"/"+q.count+"）",detail:"已到相邻格 · 自己决定是否战斗",radius:1,legal:true}}:{...common,wait:{label:"等待可挑战野怪",detail:"当前目标正在归位、复生或无法抵达。"}};
 }
 return q.position&&mapPassable(q.position.x,q.position.y)?{...common,target:{kind:"adventureTrainer",id:q.npc,x:q.position.x,y:q.position.y,name:q.npcName,label:q.status==="ready"?"回访"+q.npcName+"交付巡护":"找"+q.npcName+"接取每日巡护",detail:"已到合法交谈范围 · 与"+q.npcName+"交谈",radius:3,legal:true}}:{...common,wait:{label:"等待居民",detail:"居民当前位置暂时无法抵达。"}};
}
function adventureDailyPatrolVictory(s,m,e){
 const r=s.dailyPatrol,q=ADVENTURE_DAILY_PATROLS.find(q=>q.id===r?.id);
 if(!q||r.completionEventId||r.defeats.length>=q.count||m.kind!==q.kind||m.zone!==q.zone||e.id<=(r.defeats.at(-1)?.eventId??r.acceptedEventId))return null;
 s.dailyPatrol={...r,defeats:[...r.defeats,{monsterId:m.id,eventId:e.id,at:e.at}]};return {...q,progress:s.dailyPatrol.defeats.length};
}
function adventureExpeditionRecords(w,r=w?.player?.adventure?.expeditions,training=adventureTrainingRecord(w)){
 const records={};if(!w?.player||!training?.completionEventId||!adventurePersonalProofId(w,training.completionEventId))return records;
 const validAt=at=>Number.isSafeInteger(at)&&at>=0&&at<=w.minute,validID=id=>adventurePersonalProofId(w,id);
 let previous={id:training.completionEventId,at:training.completedAt};
 for(const spec of ADVENTURE_EXPEDITIONS){
  const a=r?.[spec.id],validLevel=level=>Number.isSafeInteger(level)&&level>=spec.level&&level<=ADVENTURE_LEVEL_MAX;
  if(!a||a.id!==spec.id||!validID(a.acceptedEventId)||a.acceptedEventId<=previous.id||!validAt(a.acceptedAt)||a.acceptedAt<previous.at||!validLevel(a.acceptedLevel)||!spec.gear.includes(a.acceptedGear))break;
  const out={id:spec.id,acceptedAt:a.acceptedAt,acceptedEventId:a.acceptedEventId,acceptedLevel:a.acceptedLevel,acceptedGear:a.acceptedGear};records[spec.id]=out;
  const m=typeof a.monsterId==="string"&&Object.hasOwn(ADVENTURE_MONSTERS,a.monsterId)?ADVENTURE_MONSTERS[a.monsterId]:null;
  if(!m||m.kind!==spec.kind||m.zone!==spec.zone||!validID(a.defeatEventId)||a.defeatEventId<=out.acceptedEventId||!validAt(a.defeatedAt)||a.defeatedAt<out.acceptedAt||!validLevel(a.defeatLevel)||a.defeatLevel<out.acceptedLevel||!spec.gear.includes(a.defeatGear))break;
  Object.assign(out,{monsterId:m.id,defeatEventId:a.defeatEventId,defeatedAt:a.defeatedAt,defeatLevel:a.defeatLevel,defeatGear:a.defeatGear});
  if(!validID(a.completionEventId)||a.completionEventId<=out.defeatEventId||!validAt(a.completedAt)||a.completedAt<out.defeatedAt)break;
  Object.assign(out,{completionEventId:a.completionEventId,completedAt:a.completedAt});previous={id:out.completionEventId,at:out.completedAt};
 }
 return records;
}
function adventureExpeditionView(w,s=adventureState(w)){
 if(!w?.player||!s)return null;
 const level=adventureLevel(s.xp),trained=!!s.training?.completionEventId&&adventurePersonalProofId(w,s.training.completionEventId);
 let unlocked=trained;
 const rows=ADVENTURE_EXPEDITIONS.map((spec,i)=>{
  const r=s.expeditions[spec.id]||null,trainer=w.npcs?.find(n=>n.id===spec.npc),near=adventureNear(w.player,trainer,3),equipped=spec.gear.includes(s.gear[spec.slot]),levelReady=level>=spec.level;
  const status=!unlocked?"locked":r?.completionEventId?"complete":r?.defeatEventId?"ready":r?"accepted":levelReady&&equipped?"available":"prepare";
  const row={...spec,chapter:i+2,status,near,equipped,levelReady,currentLevel:level,record:r,progress:r?.defeatEventId?1:0,canAccept:status==="available"&&near,canClaim:status==="ready"&&near&&w.player.coins<=Number.MAX_SAFE_INTEGER-spec.reward,trainer:trainer?{x:trainer.x,y:trainer.y,name:trainer.name}:null};unlocked=status==="complete";return row;
 });
 const complete=(trained?1:0)+rows.filter(r=>r.status==="complete").length;
 return {rows,current:trained?rows.find(r=>r.status!=="complete")||null:null,trained,complete,total:1+ADVENTURE_EXPEDITIONS.length,title:complete>=4?"岚石守望者":complete===3?"星灯巡护者":complete===2?"林地巡护员":trained?"受训旅人":"初到旅人"};
}
function adventureRecordExpeditionVictory(s,v,m,e){
 const q=v.expeditionView?.current;
 if(q?.status!=="accepted"||q.kind!==m.kind||q.zone!==m.zone||!q.equipped||!q.levelReady||e.id<=q.record.acceptedEventId)return null;
 const r={...q.record,monsterId:m.id,defeatEventId:e.id,defeatedAt:e.at,defeatLevel:v.level,defeatGear:v.gear[q.slot]};
 s.expeditions[q.id]=r;e.expeditionId=q.id;e.expeditionGear=r.defeatGear;return q;
}
function adventureExpeditionDetail(q){
 if(q.status==="locked")return "先完成上一幕冒险认证。";
 if(q.status==="prepare")return "准备 Lv."+q.level+" 与实际装备"+q.gearLabel+"（当前 Lv."+q.currentLevel+"）。";
 if(q.status==="available")return q.intro;
 if(q.status==="accepted")return (q.equipped?"已接取 · ":"请重新装备"+q.gearLabel+" · ")+ADVENTURE_ZONES[q.zone].name+"击败"+q.monsterName+" 0/1。";
 if(q.status==="ready")return "已验证击败 1/1 · 回到"+q.npcName+"身边提交证明。";
 return "已认证 · "+q.reward+" 星币与"+q.npcName+"好感奖励已领取。";
}
// Existing training tracking remains unchanged until the first certificate;
// then the same map path follows the current, real story objective.
function adventureJourneyGuide(w){
 const training=adventureTrainingView(w);if(!training||training.status!=="complete")return adventureTrainingGuide(w);
 const v=adventureView(w),story=v.expeditionView,q=story.current;
 if(!story.trained)return {status:"locked",chapter:1,completed:0,total:story.total,progress:0,target:null,wait:{label:"训练凭证无法核验",detail:"旧训练记录保留，但无法据此解锁后续巡护。"}};
 const common={chapter:q?.chapter||story.total,completed:story.complete,total:story.total,progress:q?.progress??1,status:q?.status||"complete",target:null};
 if(!q)return {...common,wait:{label:story.title+" · 冒险认证完成",detail:"四幕真实冒险均已认证，可自由生活或继续探索。"}};
 const nearest=monsters=>monsters.map(m=>({m,path:mapLegalRadiusRoute(w.player,m,1)})).filter(a=>a.path!==null).sort((a,b)=>a.path.length-b.path.length||a.m.id.localeCompare(b.m.id))[0]?.m;
 const targetMonster=(m,label,detail)=>({...common,target:{kind:"adventureMonster",id:m.id,x:m.x,y:m.y,name:m.name,label,detail,radius:1,legal:true}});
 if(q.status==="prepare"&&!q.levelReady){
  // Practice is optional: recommend only reachable fights the current HP
  // can survive using normal strikes, not hypothetical potions or skills.
  const choices=v.monsters.map(m=>({m,risk:adventureNormalRisk(v,m),path:m.available&&m.behavior!=="returning"?mapLegalRadiusRoute(w.player,m,1):null})).filter(c=>c.risk&&c.path!==null);
  const safe=choices.filter(c=>!c.risk.unsafe).sort((a,b)=>b.m.level-a.m.level||a.path.length-b.path.length||a.m.id.localeCompare(b.m.id))[0];
  if(safe)return targetMonster(safe.m,"提升至 Lv."+q.level+"（当前 Lv."+v.level+"）","单次预警命中 "+safe.risk.loss+" HP · 读秒、闪避后主动挑战");
  if(!choices.length)return {...common,wait:{label:"等待可挑战野怪",detail:"当前没有可达且等级符合的活怪，稍候重生。"}};
  if(v.engaged.length)return {...common,wait:{label:"先撤出野区",detail:"当前生命无法承受一次预警攻击，请先撤退或明确使用恢复道具。"}};
  const meal=v.meals.preferred;
  if(meal)return {...common,target:{kind:"adventureMeal",id:meal.id,expedition:q.id,x:w.player.x,y:w.player.y,name:meal.name,label:"战前补给："+meal.name,detail:"已有 "+meal.held+" 份 · 明确食用1份恢复 "+meal.gain+" HP，或选择免费回镇休整",radius:0,legal:true}};
  const rest=adventureSafeRestTarget(w,v);
  if(rest){const p=adventureRestPoint(rest.id);return {...common,target:{kind:"adventureRest",id:rest.id,x:p.x,y:p.y,name:p.name,label:"先到"+p.name+"休整",detail:"当前生命无法承受一次预警攻击 · 点击免费休整",radius:p.radius||3,legal:true}}}
  return {...common,wait:{label:"先准备战斗装备",detail:"当前生命无法承受一次可达小怪攻击，可换装、恢复或自行选择技能。"}};
 }
 if((q.status==="prepare"||q.status==="accepted")&&!q.equipped){
  // Existing owned equipment may be swapped anywhere. Only acquiring a
  // missing item needs the workshop; choosing a guide does not equip it.
  const gear=v.gearChoices.filter(g=>g.canEquip&&q.gear.includes(g.id)).sort((a,b)=>b.attack+b.defense-a.attack-a.defense||a.id.localeCompare(b.id))[0];
  if(gear)return {...common,target:{kind:"adventureEquip",id:gear.id,expedition:q.id,x:w.player.x,y:w.player.y,name:gear.name,label:"就地装备"+gear.name,detail:"已经拥有 · 明确装备即可，不需要走路或花星币",radius:0,legal:true}};
  if(q.id==="highland-watch"&&q.status==="prepare"){
   const required=v.gearChoices.find(g=>q.gear.includes(g.id)&&!g.owned),missing=required?.materials.find(m=>m.held<m.count);
   if(missing){
    const options=v.monsters.filter(m=>m.available&&!m.trialShield&&m.loot===missing.id&&m.kind!==q.kind&&m.behavior!=="returning"&&!adventureNormalRisk(v,m)?.unsafe);
    const source=nearest(options);if(source)return targetMonster(source,"收集"+missing.name+" "+missing.held+"/"+missing.count,"实际击败野怪收集材料 · 不自动攻击");
    return {...common,wait:{label:"等待"+missing.name+"来源",detail:"等待可安全挑战的活怪复生或先回复生命。"}};
   }
  }
  const p=MAP_CONFIG.places.workshop;return {...common,target:{kind:"adventureWorkshop",id:"workshop",x:p.x,y:p.y,name:p.name,label:"装备"+q.gearLabel,detail:"在齿轮工坊购买或打造，并明确装备",radius:3,legal:true}};
 }
 if(q.status==="accepted"){
  const m=nearest(v.monsters.filter(m=>m.kind===q.kind&&m.zone===q.zone&&m.available&&m.behavior!=="returning"));
  return m?targetMonster(m,"挑战"+q.monsterName+"（0/1）","已到相邻格 · 保持规定装备并主动挑战"):{...common,wait:{label:"等待"+q.monsterName,detail:"等真实野怪复生、归位或出现可通行路线。"}};
 }
 const n=q.trainer;
 return n&&mapPassable(n.x,n.y)?{...common,target:{kind:"adventureTrainer",id:q.npc,x:n.x,y:n.y,name:n.name,label:q.status==="ready"?"返回"+q.npcName+"提交证明（1/1）":"找"+q.npcName+"接取"+q.title,detail:"已到合法交谈范围 · 与"+q.npcName+"交谈",radius:3,legal:true}}:{...common,wait:{label:"等待"+q.npcName,detail:"居民当前位置暂时无法抵达。"}};
}
// Optional post-certificate navigation, not a fifth certification. The
// player chooses it locally and every target follows actual readiness.
function adventureRuinsGuide(w){
 const v=adventureView(w),common={status:"active",target:null};
 const wait=(label,detail,status="waiting")=>({...common,status,wait:{label,detail}});
 if(!v?.expeditionView||v.expeditionView.complete!==v.expeditionView.total)return wait("先完成四幕冒险","自由探索仍可进行；可选遗迹导航在四幕认证后开放。","locked");
 if(v.bestiaryView.rows.find(r=>r.kind==="ruinSentinel")?.unlocked)return wait("云廊遗迹挑战已探索","回响守卫的真实图鉴已有记录。原称号保持，可自由生活或继续探索。","complete");
 const options=v.monsters.filter(m=>m.available&&m.behavior!=="returning").map(m=>({m,risk:adventureNormalRisk(v,m),path:mapLegalRadiusRoute(w.player,m,1)})).filter(a=>a.risk&&a.path!==null);
 const safe=options.filter(a=>!a.risk.unsafe);
 const nearest=items=>items.slice().sort((a,b)=>a.path.length-b.path.length||a.m.id.localeCompare(b.m.id))[0];
 const training=()=>safe.filter(a=>a.m.kind!=="ruinSentinel"&&a.m.zone!=="mirrorCoast"&&a.m.zone!=="starIsle").sort((a,b)=>b.m.level-a.m.level||a.path.length-b.path.length||a.m.id.localeCompare(b.m.id))[0];
 const wisp=()=>nearest(safe.filter(a=>a.m.kind==="wisp"&&a.m.zone==="ruins"));
 const monster=(a,label,detail)=>({...common,target:{kind:"adventureMonster",id:a.m.id,x:a.m.x,y:a.m.y,name:a.m.name,label,detail:detail+" · 单次实际预警命中 "+a.risk.loss+" HP",radius:1,legal:true}});
 const recover=()=>{
  if(v.engaged.length)return wait("先撤出野区","当前生命不足以承受推荐敌攻，请明确撤退或使用药水。");
  const meal=v.meals.preferred;
  if(meal)return {...common,target:{kind:"adventureMeal",id:meal.id,expedition:"ruinsBonus",x:w.player.x,y:w.player.y,name:meal.name,label:"先补给："+meal.name,detail:"明确食用一份恢复 "+meal.gain+" HP，或回镇免费休整。",radius:0,legal:true}};
  const rest=adventureSafeRestTarget(w,v);
  if(rest){const p=adventureRestPoint(rest.id);return {...common,target:{kind:"adventureRest",id:rest.id,x:p.x,y:p.y,name:p.name,label:"先到"+p.name+"休整",detail:"点击免费休整后再探索遗迹。",radius:p.radius||3,legal:true}}}
  return wait("暂时没有安全目标","等待真实复生与归位，或自行准备装备、药水。");
 };
 // If an actual enemy is already warning of lethal damage, never redirect
 // the traveler into another fight just because a distant foe is safe.
 const threat=options.find(a=>a.m.id===v.wildThreat?.id);
 if(threat?.risk.unsafe)return recover();
 if(v.level<7){const a=training();return a?monster(a,"提升至 Lv.7（当前 Lv."+v.level+"）","先练级；云廊遗迹内的野怪仍有等级限制，不自动攻击"):recover()}
 const blade=v.gearChoices.find(g=>g.id==="echoBlade");
 if(v.gear.weapon!=="echoBlade"){
  if(blade?.canEquip)return {...common,target:{kind:"adventureEquip",id:blade.id,expedition:"ruinsBonus",x:w.player.x,y:w.player.y,name:blade.name,label:"就地装备"+blade.name,detail:"已经拥有 · 明确装备，无需重复打造或花钱",radius:0,legal:true}};
  if(!blade?.owned){
   const missing=blade?.materials.find(m=>m.held<m.count);
   if(missing){const a=wisp();if(a)return monster(a,"收集"+missing.name+" "+missing.held+"/"+missing.count,"真实击败遗迹雾灵取得材料 · 不自动攻击");
    if(options.some(a=>a.m.kind==="wisp"&&a.risk.unsafe))return recover();
    return wait("等待遗迹雾灵","当前没有可达的活雾灵，请稍候复生或归位。")}
   if(w.player.coins<blade.price){const a=wisp()||training();return a?monster(a,"准备打造所需星币 "+w.player.coins+"/"+blade.price,"主动挑战或自行通过小镇生活赚取星币"):recover()}
   if(v.engaged.length)return wait("先撤出野区","材料已齐，请安全返回齿轮工坊再明确打造。");
   const p=MAP_CONFIG.places.workshop;return {...common,target:{kind:"adventureWorkshop",id:"workshop",x:p.x,y:p.y,name:p.name,label:"打造"+blade.name,detail:"材料和星币已齐 · 在工坊明确打造并装备，不会自动消耗",radius:3,legal:true}};
  }
 }
 if(v.level<8){const a=wisp()||training();return a?monster(a,"提升至 Lv.8（当前 Lv."+v.level+"）","回响守卫仍有等级限制 · 主动挑战安全目标"):recover()}
 const boss=nearest(safe.filter(a=>a.m.id==="ruinSentinel"));
 if(boss)return monster(boss,"挑战回响守卫","实际相邻格主动攻击；紫色2格震荡需真实走出标记");
 if(options.some(a=>a.m.id==="ruinSentinel"&&a.risk.unsafe))return recover();
 return wait("等待回响守卫","当前守卫尚未复生、正在归位或无法抵达。");
}
// Optional map-first expedition: real bestiary proofs and owned crafted
// equipment are the only milestones, no new rewards or persistent quest state.
function adventureMirrorGuide(w,v=adventureView(w)){
 const ids=["mirrorScuttler","tidePhantom","moonKeeper"],gears=["mirrorBlade","mirrorArmor"],proof=id=>!!v?.bestiary?.[id],owned=id=>!!v?.owned?.includes(id);
 const progress=ids.filter(proof).length+gears.filter(owned).length,common={status:"active",progress,total:5,target:null};
 const wait=(label,detail,status="waiting")=>({...common,status,wait:{label,detail}});
 if(!v||!w?.player)return wait("月镜海窟暂不可用","请等待存档同步。","locked");
 if(v.level<8)return wait("月镜海窟 · 需 Lv.8","可自由探索旧野区；达到等级后开启可选导航。","locked");
 if(progress===5)return wait("月镜远征 5/5","三种真实图鉴与两件装备已完成，继续自由生活。","complete");
 const rest=()=>{if(v.engaged.length||v.wildThreat)return wait("先退出交战","当前生命不足以承受来击，请明确撤退或使用药水。");const r=adventureSafeRestTarget(w,v);if(!r)return wait("等待安全目标","稍后复生、归位或自行准备装备。");const p=adventureRestPoint(r.id);return {...common,target:{kind:"adventureRest",id:r.id,x:p.x,y:p.y,name:p.name,label:"先到"+p.name+"休整",detail:"明确免费休整后再探索。",radius:p.radius||3,legal:true}}};
 const active=v.monsters.find(m=>m.id===v.wildThreat?.id),risk=active&&adventureNormalRisk(v,active);if(risk?.unsafe)return rest();
 const workshop=id=>{const g=v.gearChoices.find(g=>g.id===id);if(!g||g.owned||v.level<g.level||g.materials.some(m=>m.held<m.count))return null;if(w.player.coins<g.price)return wait("准备"+g.name+"星币 "+w.player.coins+"/"+g.price,"材料已齐；通过小镇生活或自选冒险赚取星币。");if(v.engaged.length||v.wildThreat)return wait("安全脱战后打造"+g.name,"材料和星币已齐，先明确撤退再回工坊。");const p=MAP_CONFIG.places.workshop;return {...common,target:{kind:"adventureWorkshop",id:"workshop",x:p.x,y:p.y,name:p.name,label:"打造"+g.name,detail:"到达工坊后明确打造、装备；不会自动扣资源。",radius:3,legal:true}}};
 const options=v.monsters.filter(m=>m.zone==="mirrorCoast"&&m.available&&m.behavior!=="returning").map(m=>({m,risk:adventureNormalRisk(v,m),path:mapLegalRadiusRoute(w.player,m,1)})).filter(a=>a.risk&&a.path!==null),safe=options.filter(a=>!a.risk.unsafe);
 const choose=id=>safe.find(a=>a.m.id===id),show=(a,label)=>({...common,target:{kind:"adventureMonster",id:a.m.id,x:a.m.x,y:a.m.y,name:a.m.name,label,detail:"实际相邻格主动攻击 · 单次来击 "+a.risk.loss+" HP"+(adventureThreatRadius(a.m)>1?" · 2格预警":"")+"；不会自动攻击。",radius:1,legal:true}});
 const gearBefore=proof("mirrorScuttler")&&!owned("mirrorBlade")?workshop("mirrorBlade"):null;if(gearBefore)return gearBefore;
 const next=ids.find(id=>!proof(id));
 if(next){const m=v.monsters.find(m=>m.id===next),a=choose(next);if(a)return show(a,"挑战"+a.m.name+"（Lv."+a.m.level+"）");if(options.some(a=>a.m.id===next&&a.risk.unsafe))return rest();if(m&&m.level>v.level){const train=safe.slice().sort((a,b)=>b.m.level-a.m.level||a.path.length-b.path.length)[0];return train?show(train,"提升至 Lv."+m.level+" · 当前 "+v.level):wait("提升至 Lv."+m.level,"等待可挑战野怪复生或自由练级。")}return wait("等待"+m.name,"真实复生、归位或通行后再挑战。")}
 for(const id of gears){if(owned(id))continue;const goal=workshop(id);if(goal)return goal;const a=safe.slice().sort((a,b)=>a.path.length-b.path.length)[0];if(a)return show(a,"收集月镜珍珠 · "+v.loot.mirrorPearl+"/"+ADVENTURE_GEAR[id].materials.mirrorPearl)}
 return options.length&&!safe.length?rest():wait("准备月镜装备","材料、等级或星币不足，等真实目标恢复后再行动。");
}
// Optional island route uses only real first defeats, current stock and legal
// paths. It grants no quest payout and never initiates combat or purchases.
function adventureStarGuide(w,v=adventureView(w)){
 const ids=["frostSnail","starShade","starColossus"],gears=["starBlade","starArmor"],proof=id=>!!v?.bestiary?.[id],owned=id=>!!v?.owned?.includes(id);
 const progress=ids.filter(proof).length+gears.filter(owned).length,common={status:"active",progress,total:5,target:null};
 const wait=(label,detail,status="waiting")=>({...common,status,wait:{label,detail}});
 if(!v||!w?.player)return wait("星潮群岛暂不可用","请等待存档同步。","locked");
 if(v.level<11)return wait("星潮群岛 · 需 Lv.11","可先探索月镜海窟或其他野区；达到等级后开启可选导航。","locked");
 if(progress===5)return wait("星潮远征 5/5","三种真实图鉴与两件装备已集齐，无额外奖励。","complete");
 const rest=()=>{if(v.engaged.length||v.wildThreat)return wait("先退出交战","当前生命不足以承受来击，请明确撤退或使用药水。");const r=adventureSafeRestTarget(w,v);if(!r)return wait("等待安全目标","稍后复生、归位或自行准备装备。");const p=adventureRestPoint(r.id);return {...common,target:{kind:"adventureRest",id:r.id,x:p.x,y:p.y,name:p.name,label:"先到"+p.name+"休整",detail:"明确免费休整后再探索。",radius:p.radius||3,legal:true}}};
 const active=v.monsters.find(m=>m.id===v.wildThreat?.id);if(active&&adventureNormalRisk(v,active)?.unsafe)return rest();
 const options=v.monsters.filter(m=>m.zone==="starIsle"&&m.available&&m.behavior!=="returning").map(m=>({m,risk:adventureNormalRisk(v,m),path:mapLegalRadiusRoute(w.player,m,1)})).filter(a=>a.risk&&a.path!==null),safe=options.filter(a=>!a.risk.unsafe);
 const show=(a,label)=>({...common,target:{kind:"adventureMonster",id:a.m.id,x:a.m.x,y:a.m.y,name:a.m.name,label,detail:"真实相邻格 · 单次来击 "+a.risk.loss+" HP"+(adventureThreatRadius(a.m)>1?" · 2格预警":"")+"；不会自动攻击。",radius:1,legal:true}});
 const materials=(g)=>{const a=safe.slice().sort((a,b)=>a.path.length-b.path.length||b.m.level-a.m.level)[0];return a?show(a,"收集星砂晶 · "+v.loot.starOre+"/"+ADVENTURE_GEAR[g.id].materials.starOre):options.length?rest():wait("等待星潮野怪","真实复生、归位后再收集材料。")};
 const gear=id=>{const g=v.gearChoices.find(g=>g.id===id);if(!g||g.owned)return null;if(v.level<g.level)return null;if(g.materials.some(m=>m.held<m.count))return materials(g);if(w.player.coins<g.price)return wait("准备"+g.name+"星币 "+w.player.coins+"/"+g.price,"材料已齐；通过小镇生活或自主冒险赚取星币。");if(v.engaged.length||v.wildThreat)return wait("安全脱战后打造"+g.name,"材料和星币已齐，先明确撤退再回工坊。");const p=MAP_CONFIG.places.workshop;return {...common,target:{kind:"adventureWorkshop",id:"workshop",x:p.x,y:p.y,name:p.name,label:"打造"+g.name,detail:"沿合法路线回工坊，明确打造及装备，不自动扣资源。",radius:3,legal:true}}};
 // Prioritize earned equipment before moving onto harder enemies.
 if(proof("frostSnail")&&!owned("starBlade")){const g=gear("starBlade");if(g)return g}
 if(proof("starShade")&&!owned("starArmor")){const g=gear("starArmor");if(g)return g}
 const next=ids.find(id=>!proof(id));
 if(next){const a=safe.find(a=>a.m.id===next),m=v.monsters.find(m=>m.id===next);if(a)return show(a,"挑战"+a.m.name+"（Lv."+a.m.level+"）");if(options.some(a=>a.m.id===next&&a.risk.unsafe))return rest();if(m&&m.level>v.level){const train=safe.slice().sort((a,b)=>b.m.level-a.m.level||a.path.length-b.path.length)[0];return train?show(train,"提升至 Lv."+m.level+" · 当前 "+v.level):wait("提升至 Lv."+m.level,"等待真实复生或自主练级。")}return wait("等待"+m?.name,"真实复生、归位或通行后再挑战。")}
 for(const id of gears){const g=gear(id);if(g)return g}
 return wait("准备星潮装备","等级、材料或星币不足，请自行准备。");
}
// Explicit recurring patrol language must not be conflated with one-time expeditions.
function adventureDailyPatrolIntent(q){return /每日巡护|每天巡护|日常巡护|今日巡护|今天(?:的)?巡护|日巡(?:委托|任务|进度|奖励|完成)|^日巡[？?！!。\s]*$|林缘安全巡护|暮影采集护路|潮滩步道巡护|星象观测护路/.test(String(q??""))}
function adventureDailyPatrolReply(w,n){
 const base=adventureDailyPatrolView(w),q=adventureDailyPatrolForNPC(w,n.id)||base;
 if(!q)return {reply:"每日巡护需要先完成砾石的初次冒险训练认证。完成后可接取真实的每日委托。",evidenceIds:[]};
 if(n.id!==q.npc)return {reply:"你当前的每日巡护由"+q.npcName+"负责，请向本人询问或交付。我没有参与核验。",evidenceIds:[]};
 if(q.status==="complete")return {reply:"我已核验你亲自交付的"+q.title+"战斗证明，发放了"+q.reward+"星币。今天的巡护奖励已经领取，明日可再接取。",evidenceIds:[q.record.completionEventId]};
 if(q.status==="ready")return {reply:"你的当次巡护记录已达到 "+q.progress+"/"+q.count+"。请亲自回来提交，我核验后才会发放"+q.reward+"星币。",evidenceIds:[q.record.acceptedEventId]};
 if(q.status==="accepted")return {reply:"我已经委托你进行"+q.title+"，当次巡护记录为 "+q.progress+"/"+q.count+"。目标是"+ADVENTURE_ZONES[q.zone].name+"的"+q.monsterName+"；全部完成后回来交付。",evidenceIds:[q.record.acceptedEventId]};
 return {reply:"今天可以向我接取"+q.title+"：到"+ADVENTURE_ZONES[q.zone].name+"实际击败"+q.count+"只"+q.monsterName+"，再回来交付，奖励"+q.reward+"星币。请用接取按钮确认。",evidenceIds:[]};
}
function adventureExpeditionIntent(q){return /暮影(?:林地)?巡护|潮晶(?:荒滩)?守护|星灯巡护者|林地巡护员|岚石(?:高地)?守望|岚石守望者|巡护委托/.test(String(q??""))}
function adventureExpeditionReply(w,n,question){
 const v=adventureExpeditionView(w),query=String(question??""),q=/岚石/.test(query)?v?.rows[2]:/暮影|林地巡护员/.test(query)?v?.rows[0]:/潮晶|星灯巡护者/.test(query)?v?.rows[1]:v?.rows.find(r=>r.npc===n.id)||v?.current;
 if(!q)return {reply:"请先完成砾石的初次训练，再了解后续巡护委托。",evidenceIds:[]};
 if(n.id!==q.npc)return {reply:q.title+"由"+q.npcName+"负责，我没有参与认证，请向本人核实。",evidenceIds:[]};
 if(q.status==="complete")return {reply:"我记得你亲自回来交付了"+q.title+"的实际战斗证明。我已经完成认证并给你"+q.reward+"星币。",evidenceIds:[q.record.completionEventId]};
 if(q.status==="ready")return {reply:"任务记录已有击败证明。请亲自回来提交，我会核验后发放奖励。",evidenceIds:[q.record.acceptedEventId]};
 if(q.status==="accepted")return {reply:"我已经委托你完成"+q.title+"。记得实际装备"+q.gearLabel+"，击败"+q.monsterName+"后再回来。",evidenceIds:[q.record.acceptedEventId]};
 return {reply:adventureExpeditionDetail(q),evidenceIds:[]};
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
 for(const kind of [...new Set(Object.values(ADVENTURE_MONSTERS).map(m=>m.kind))]){const q=r.bestiary?.[kind];if(q)add(q.monsterId,q.at,q.eventId,kind)}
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
 const rows=[...new Set(Object.values(ADVENTURE_MONSTERS).map(m=>m.kind))].map(kind=>{
  const m=Object.values(ADVENTURE_MONSTERS).find(x=>x.kind===kind),proof=record[kind]||null;
  return {kind,name:m.name,zone:m.zone,level:m.level,unlocked:!!proof,proof,...(proof?{hp:m.hp,attack:m.attack,defense:m.defense,xp:m.xp,coins:m.coins,loot:ADVENTURE_LOOT[m.loot].name,quantity:m.quantity}:{})};
 });
 return {count:rows.filter(r=>r.unlocked).length,total:rows.length,rows};
}
// Separate optional exploration after a genuine sentinel defeat. All
// evidence, rewards, and visible changes are scoped to the current traveler.
const RUINS_SURVEY_SITES=Object.freeze([
 Object.freeze({id:"wind",name:"风纹碑",glyph:"风",x:69,y:12,clue:"风穿过石廊，纹路指向云间。"}),
 Object.freeze({id:"moon",name:"月纹碑",glyph:"月",x:73,y:15,clue:"月光落入石槽，映出一圈缺口。"}),
 Object.freeze({id:"star",name:"星纹碑",glyph:"星",x:70,y:18,clue:"星纹在古老云石的中心汇合。"})
]);
const RUINS_SURVEY_CONSOLE=Object.freeze({id:"echo-console",name:"回响石台",x:72,y:10,reward:18});
function ruinsSurveyRecord(w){
 const p=w?.player,boss=adventureDefeatLedger(w).ruinSentinel||null,raw=p?.ruinsSurvey;
 if(raw===undefined)return {boss,record:null,invalid:false};
 const validId=id=>adventurePersonalProofId(w,id),validAt=at=>Number.isSafeInteger(at)&&at>=0&&at<=w.minute;
 const invalid=()=>({boss,record:null,invalid:true});
 if(!boss||!raw||typeof raw!=="object"||Array.isArray(raw)||raw.bossEventId!==boss.eventId||!Array.isArray(raw.reads)||raw.reads.length<1||raw.reads.length>RUINS_SURVEY_SITES.length)return invalid();
 const reads=[],seen=new Set();let previous={eventId:boss.eventId,at:boss.at};
 for(const r of raw.reads){
  const site=RUINS_SURVEY_SITES.find(x=>x.id===r?.id),e=w.events?.find(e=>e.id===r?.eventId);
  if(!site||seen.has(site.id)||!validId(r.eventId)||r.eventId<=previous.eventId||!validAt(r.at)||r.at<previous.at||
     (e&&(e.kind!=="adventure"||e.eventType!=="ruinsTabletRead"||e.siteId!==site.id||e.at!==r.at||e.bossEventId!==boss.eventId||e.x!==site.x||e.y!==site.y)))return invalid();
  const proof={id:site.id,eventId:r.eventId,at:r.at};reads.push(proof);seen.add(site.id);previous=proof;
 }
 const record={bossEventId:boss.eventId,reads};
 if(raw.completedId!==undefined||raw.completedAt!==undefined){
  const e=w.events?.find(e=>e.id===raw.completedId),ids=[boss.eventId,...reads.map(r=>r.eventId)];
  if(reads.length!==RUINS_SURVEY_SITES.length||!validId(raw.completedId)||raw.completedId<=previous.eventId||!validAt(raw.completedAt)||raw.completedAt<previous.at||
     (e&&(e.kind!=="adventure"||e.eventType!=="ruinsSurveyComplete"||e.at!==raw.completedAt||e.coins!==RUINS_SURVEY_CONSOLE.reward||e.evidenceIds?.length!==ids.length||!ids.every((id,i)=>e.evidenceIds[i]===id))))return invalid();
  Object.assign(record,{completedId:raw.completedId,completedAt:raw.completedAt});
 }
 return {boss,record,invalid:false};
}
function ruinsSurveyView(w){
 if(!w?.player)return null;
 const {boss,record,invalid}=ruinsSurveyRecord(w),count=record?.reads.length||0,complete=!!record?.completedId;
 const status=invalid?"blocked":!boss?"locked":complete?"complete":count===RUINS_SURVEY_SITES.length?"ready":count?"collecting":"available";
 const sites=RUINS_SURVEY_SITES.map(site=>{const read=record?.reads.find(r=>r.id===site.id),near=adventureNear(w.player,site);return {...site,near,read:!!read,proof:read||null,canRead:!!boss&&!complete&&!invalid&&!read&&near}});
 const nearConsole=adventureNear(w.player,RUINS_SURVEY_CONSOLE),canClaim=status==="ready"&&nearConsole&&Number.isSafeInteger(w.player.coins)&&w.player.coins>=0&&w.player.coins<=Number.MAX_SAFE_INTEGER-RUINS_SURVEY_CONSOLE.reward;
 return {status,count,total:sites.length,sites,console:RUINS_SURVEY_CONSOLE,nearConsole,canClaim,boss,record};
}
function ruinsSurveyIntent(q){return /遗迹勘测|回响石台|风纹碑|月纹碑|星纹碑|遗迹.{0,8}纹路/.test(String(q??""))}
function ruinsSurveyReply(w,n){
 const v=ruinsSurveyView(w);
 if(n?.id!=="ye")return {reply:"云廊的古碑记录属于夜铃研究的星象范围，具体如何勘测请向她咨询。",evidenceIds:[]};
 if(!v||v.status==="blocked")return {reply:"遗迹勘测凭证目前无法核验，先不要重复领取奖励。",evidenceIds:[]};
 if(v.status==="locked")return {reply:"先亲自击败云廊遗迹的回响守卫，才可记录风、月、星三枚古碑。守卫的紫色范围预警要实际避开。",evidenceIds:[]};
 if(v.status==="complete")return {reply:"你的个人勘测记录显示三枚古碑都已经记录，并且回响石台已经点亮，18星币奖励已领取。这是根据你的记录核实的，并非我亲眼看到的过程。",evidenceIds:[v.record.completedId]};
 const remaining=v.sites.filter(s=>!s.read);
 return remaining.length?{reply:"你的个人勘测记录为 "+v.count+"/3。还需实地走到"+remaining.map(s=>s.name).join("、")+"相邻的合法格，按 F 记录纹路；仅仅经过不算。",evidenceIds:v.record?.reads.map(r=>r.eventId).slice(-3)||[]}:{reply:"你的记录显示三枚纹路已齐全。亲自回到回响石台相邻格，按 F 点亮并领取一次性18星币奖励。",evidenceIds:v.record.reads.map(r=>r.eventId)};
}
function ruinsSurveyAction(w,data){
 const v=ruinsSurveyView(w),p=w.player;
 if(data.operation==="readRuinsTablet"){
  const site=v.sites.find(s=>s.id===data.site);if(!site?.canRead)throw Error("请先实际击败回响守卫，再到未记录石碑的相邻合法格内明确勘测。");
  const e=event(w,"adventure","你实地勘测"+site.name+"，记录了"+site.glyph+"纹。");
  Object.assign(e,{eventType:"ruinsTabletRead",siteId:site.id,x:site.x,y:site.y,bossEventId:v.boss.eventId});
  p.ruinsSurvey={bossEventId:v.boss.eventId,reads:[...(v.record?.reads||[]),{id:site.id,eventId:e.id,at:e.at}]};
  return {receipt:e.text+" "+p.ruinsSurvey.reads.length+"/"+v.total+" · "+site.clue};
 }
 if(data.operation==="completeRuinsSurvey"){
  if(!v.canClaim)throw Error("请先实际记录三枚石碑，再亲自到回响石台完成勘测；奖励只领取一次。");
  const e=event(w,"adventure","你将三枚真实纹路记录带回回响石台，点亮个人遗迹勘测徽记，获得 "+RUINS_SURVEY_CONSOLE.reward+" 星币。");
  Object.assign(e,{eventType:"ruinsSurveyComplete",coins:RUINS_SURVEY_CONSOLE.reward,evidenceIds:[v.boss.eventId,...v.record.reads.map(r=>r.eventId)]});
  p.coins+=RUINS_SURVEY_CONSOLE.reward;p.ruinsSurvey={...v.record,completedId:e.id,completedAt:e.at};
  return {receipt:e.text};
 }
 throw Error("未知遗迹勘测操作。");
}
// Optional post-survey trial: three genuine recovery-window counters break
// three seals. It never awards normal victory XP, loot, coins or kill credit.
const ECHO_TRIAL_SEALS=3;
function echoTrialRecord(w){
 const raw=w?.player?.echoTrial;if(raw===undefined)return null;
 const survey=ruinsSurveyRecord(w).record,validId=id=>adventurePersonalProofId(w,id),validAt=at=>Number.isSafeInteger(at)&&at>=0&&at<=w.minute;
 if(!survey?.completedId||!raw||raw.surveyId!==survey.completedId||!validId(raw.acceptedId)||raw.acceptedId<=survey.completedId||!validAt(raw.acceptedAt)||raw.acceptedAt<survey.completedAt||!Array.isArray(raw.proofs)||raw.proofs.length>ECHO_TRIAL_SEALS)return null;
 const accept=w.events?.find(e=>e.id===raw.acceptedId);if(accept&&(accept.eventType!=="echoTrialAccepted"||accept.at!==raw.acceptedAt||accept.surveyId!==raw.surveyId))return null;
 const proofs=[];let prev={eventId:raw.acceptedId,at:raw.acceptedAt};
 for(const q of raw.proofs){const index=proofs.length+1,e=w.events?.find(e=>e.id===q?.eventId);
  if(!q||!validId(q.eventId)||q.eventId<=prev.eventId||!validAt(q.at)||q.at<prev.at||q.index!==index||!Number.isSafeInteger(q.bonus)||q.bonus<2||q.bonus>6||e&&(e.eventType!=="echoTrialSeal"||e.at!==q.at||e.attemptId!==raw.acceptedId||e.sealIndex!==index||e.monsterId!=="ruinSentinel"||e.counterBonus!==q.bonus))return null;
  proofs.push({eventId:q.eventId,at:q.at,index,bonus:q.bonus});prev=q;
 }
 const r={surveyId:raw.surveyId,acceptedId:raw.acceptedId,acceptedAt:raw.acceptedAt,proofs};
 if(raw.completedId!==undefined||raw.completedAt!==undefined){const done=w.events?.find(e=>e.id===raw.completedId),ids=[raw.acceptedId,...proofs.map(q=>q.eventId)];if(proofs.length!==ECHO_TRIAL_SEALS||!validId(raw.completedId)||raw.completedId<=prev.eventId||!validAt(raw.completedAt)||raw.completedAt<prev.at||done&&(done.eventType!=="echoTrialComplete"||done.at!==raw.completedAt||done.attemptId!==raw.acceptedId||done.evidenceIds?.join("|")!==ids.join("|")))return null;Object.assign(r,{completedId:raw.completedId,completedAt:raw.completedAt});}
 else if(proofs.length===ECHO_TRIAL_SEALS)return null;
 if(raw.pausedId!==undefined||raw.pausedAt!==undefined){const e=w.events?.find(e=>e.id===raw.pausedId);if(r.completedId||!validId(raw.pausedId)||raw.pausedId<=prev.eventId||!validAt(raw.pausedAt)||raw.pausedAt<prev.at||e&&(e.eventType!=="echoTrialPaused"||e.at!==raw.pausedAt||e.attemptId!==raw.acceptedId||e.progress!==proofs.length))return null;Object.assign(r,{pausedId:raw.pausedId,pausedAt:raw.pausedAt});}
 return r;
}
function echoTrialView(w,record,v){
 if(!w?.player?.ruinsSurvey&&!w?.player?.echoTrial)return null;
 const survey=ruinsSurveyRecord(w).record,invalid=w.player.echoTrial!==undefined&&!record,unlocked=!!survey?.completedId,near=adventureNear(w.player,RUINS_SURVEY_CONSOLE),safe=!v.zone&&!v.engaged.length&&!v.wildThreat,m=v.monsters.find(m=>m.id==="ruinSentinel");
 const status=invalid?"blocked":!unlocked?"locked":record?.completedId?"complete":record?.pausedId?"paused":record?"active":"available",ready=near&&safe&&!!m?.available&&m.currentHP===m.hp;
 return {status,record,progress:record?.proofs.length||0,total:ECHO_TRIAL_SEALS,near,canStart:status==="available"&&ready,canPause:status==="active"&&near&&safe,canResume:status==="paused"&&ready,canCancel:status==="active"&&near&&safe,waiting:["available","paused"].includes(status)&&(!m?.available||m.currentHP!==m.hp)};
}
function echoTrialAction(w,s,v,operation){
 const q=v.echoTrial;if(operation==="startEchoTrial"){
  if(!q?.canStart)throw Error("请完成遗迹勘测，安全抵达回响石台，等待完好的回响守卫。");
  const surveyId=ruinsSurveyRecord(w).record.completedId,e=event(w,"adventure","你在回响石台开启回响试炼，守卫的三重封印仅能由真实反击打破。");Object.assign(e,{eventType:"echoTrialAccepted",surveyId});
  w.player.echoTrial={surveyId,acceptedId:e.id,acceptedAt:e.at,proofs:[]};w.player.adventure=s;return {receipt:e.text};
 }
 if(operation==="pauseEchoTrial"){
  if(!q?.canPause)throw Error("请安全回到回响石台，才可暂歇试炼。");
  const e=event(w,"adventure","你暂歇回响试炼，已破封印 "+q.progress+"/3 保留；普通守卫恢复。");Object.assign(e,{eventType:"echoTrialPaused",attemptId:q.record.acceptedId,progress:q.progress});w.player.echoTrial={...q.record,pausedId:e.id,pausedAt:e.at};w.player.adventure=s;return {receipt:e.text};
 }
 if(operation==="resumeEchoTrial"){
  if(!q?.canResume)throw Error("请在回响石台安全等守卫恢复完好，再继续试炼。");
  const e=event(w,"adventure","你在回响石台继续试炼，已破封印 "+q.progress+"/3 保持不变。");Object.assign(e,{eventType:"echoTrialResumed",attemptId:q.record.acceptedId,pauseId:q.record.pausedId,progress:q.progress});const r={...q.record};delete r.pausedId;delete r.pausedAt;w.player.echoTrial=r;w.player.adventure=s;return {receipt:e.text};
 }
 if(!q?.canCancel)throw Error("请先安全脱离战斗并回到回响石台，才能结束试炼。");
 const e=event(w,"adventure","你在回响石台结束本次回响试炼，普通守卫恢复。");Object.assign(e,{eventType:"echoTrialCancelled",attemptId:q.record.acceptedId});delete w.player.echoTrial;w.player.adventure=s;return {receipt:e.text};
}
function echoTrialStrike(w,s,v,m,now,power,guard,accompanying,prefix){
 const trial=v.echoTrial.record,bonus=guard?0:m.counterBonus||0;
 s.focus=power?0:guard?s.focus-1:Math.min(ADVENTURE_FOCUS_MAX,s.focus+1);s.lastAttackAt=now;
 if(!s.wildThreat)s.wildThreat=adventureCreateThreat(m,"windup",now,m.currentHP,w.player);
 const current=s.wildThreat?.id===m.id?s.wildThreat:null;
 s.enemies[m.id]={hp:m.currentHP,x:m.x,y:m.y,chasing:false,...(current?{alert:true}:{})};
 const armed=guard&&adventureGuardWindow(current,m.id,now);if(armed)current.guardAt=now;
 let receipt="封印坚固 · 先实际避开回响震荡，再趁金色反击窗口靠近攻击。",broken=false,complete=false;
 if(bonus&&current?.counterReady===true){delete current.counterReady;const index=trial.proofs.length+1,e=event(w,"adventure","你在实际震荡落空后的反击窗口打破第 "+index+" 道回响封印。");Object.assign(e,{eventType:"echoTrialSeal",attemptId:trial.acceptedId,sealIndex:index,monsterId:m.id,counterBonus:bonus});trial.proofs.push({eventId:e.id,at:e.at,index,bonus});broken=true;receipt=e.text+" "+index+"/"+ECHO_TRIAL_SEALS;
  if(index===ECHO_TRIAL_SEALS){const done=event(w,"adventure","三重回响封印已打破，获得个人回响试炼徽记。无额外星币、经验或材料。");Object.assign(done,{eventType:"echoTrialComplete",attemptId:trial.acceptedId,evidenceIds:[trial.acceptedId,...trial.proofs.map(q=>q.eventId)]});Object.assign(trial,{completedId:done.id,completedAt:done.at});s.enemies[m.id]=adventureReturnRecord(ADVENTURE_MONSTERS[m.id],s.enemies[m.id],w.minute);delete s.wildThreat;complete=true;receipt+=" · "+done.text;}
  w.player.echoTrial=trial;
 }
 w.player.adventure=s;return {...accompanying,receipt:prefix+receipt,adventureEffect:{target:m.id,x:m.x,y:m.y,damage:0,counter:0,victory:false,power,guard,blocked:0,trialShield:true,trialSealBroken:broken,trialComplete:complete,...(armed?{guardArmed:true}:{})}};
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
// Three mutually exclusive preparations. Same total attack+defense budget.
const ADVENTURE_STANCES=Object.freeze({
 balance:Object.freeze({id:"balance",name:"均衡",icon:"◇",attack:0,defense:0,detail:"保持原装备属性，稳定面对各种敌人。"}),
 assault:Object.freeze({id:"assault",name:"破阵",icon:"⚔",attack:1,defense:-1,detail:"换取更高伤害，承受更多敌方伤害。"}),
 ward:Object.freeze({id:"ward",name:"坚守",icon:"🛡",attack:-1,defense:1,detail:"降低输出，换取更安全的承伤。"})
});
function adventureStanceDelta(level){return level<3?0:Math.min(5,2+Math.floor((level-3)/4))}
function adventureStanceUnlocked(s){return adventureLevel(s.xp)>=3&&!!s.training?.completionEventId}
function adventureStanceKey(s){return adventureStanceUnlocked(s)&&Object.hasOwn(ADVENTURE_STANCES,s.stance)?s.stance:"balance"}
function adventureStanceView(w,s,v){
 const current=adventureStanceKey(s),unlocked=adventureStanceUnlocked(s),canChange=unlocked&&v.nearWorkshop&&!v.zone&&!v.engaged.length&&!s.wildThreat;
 const choices=Object.values(ADVENTURE_STANCES).map(t=>{
  const stats=adventureStats({...s,stance:t.id});
  return {...t,attack:stats.attack,defense:stats.defense,attackDelta:stats.attack-v.attack,defenseDelta:stats.defense-v.defense,active:t.id===current,canSelect:canChange&&t.id!==current};
 });
 return {current,name:ADVENTURE_STANCES[current].name,unlocked,canChange,detail:!unlocked?"完成砾石初次训练并达到 Lv.3 解锁。":!v.nearWorkshop?"回到齿轮工坊附近切换。":!canChange?"请先安全脱离战斗。":"切换免费，生命、装备、经验与战意保持不变。",choices};
}
function adventureMaxHP(level){return 36+6*(level-1)}
const ADVENTURE_LOADOUT_SLOTS=Object.freeze(["A","B"]);
function adventureLoadouts(raw,owned,level){
 const output={};for(const id of ADVENTURE_LOADOUT_SLOTS){const q=raw?.[id];if(q&&["weapon","armor"].every(slot=>typeof q[slot]==="string"&&owned.includes(q[slot])&&ADVENTURE_GEAR[q[slot]]?.slot===slot&&level>=ADVENTURE_GEAR[q[slot]].level))output[id]={weapon:q.weapon,armor:q.armor}}
 return output;
}
function adventureLoadoutView(w,s,v){
 const safe=!v.zone&&!v.engaged.length&&!s.wildThreat,record=s.loadouts||{};
 return ADVENTURE_LOADOUT_SLOTS.map(id=>{const gear=record[id]||null,active=!!gear&&gear.weapon===s.gear.weapon&&gear.armor===s.gear.armor,stats=gear?adventureStats({...s,gear}):null;return {id,gear,active,canSave:safe&&!active,canApply:safe&&!!gear&&!active,attack:stats?.attack??null,defense:stats?.defense??null}});
}

// A personal field camp on solid ground before the island encounters.
// Deliberately separate from NPC daily destinations and shared landmarks.
const STAR_ISLAND_CAMP=Object.freeze({id:"starCamp",name:"星潮营地",x:70,y:42,radius:1,ore:2,price:12});
function adventureRestPoint(id){return id===STAR_ISLAND_CAMP.id?STAR_ISLAND_CAMP:MAP_CONFIG.places[id]}
function adventureCampRecord(w,r=w?.player?.adventure,proof=adventureDefeatLedger(w,r).frostSnail){
 const q=r?.camp;if(!q||!proof||q.frostEventId!==proof.eventId||!Number.isSafeInteger(q.eventId)||q.eventId<=proof.eventId||q.eventId>w.seq||(w.player.publicId?q.eventId<1000000000:q.eventId>=1000000000)||!Number.isSafeInteger(q.at)||q.at<proof.at||q.at>w.minute)return null;
 return {eventId:q.eventId,at:q.at,frostEventId:q.frostEventId};
}
function adventureCampView(w,s,v){
 const p=STAR_ISLAND_CAMP,near=adventureNear(w.player,p,p.radius)&&!v.zone,quiet=near&&!v.engaged.length&&!s.wildThreat,proof=!!s.bestiary.frostSnail,record=s.camp||null,canRepair=quiet&&!record&&proof&&v.level>=11&&s.loot.starOre>=p.ore&&w.player.coins>=p.price;
 return {...p,near,quiet,proof,record,repaired:!!record,canRepair,canRest:quiet&&!!record&&s.hp<v.maxHP,held:s.loot.starOre,coins:w.player.coins};
}
// Optional personal group patrol. The introductory single-attacker mode is
// preserved; only like-species small monsters take turns after real recovery.
const ADVENTURE_GROUP_KINDS=Object.freeze(["slime","bat","crab"]);
function adventureGroupEnabled(s){return s.groupCombat===true&&adventureStanceUnlocked(s)}
// A one-step approach is not sufficient at a territory boundary. Follow
// the exact deterministic chase for at most the legal aggro radius to
// confirm this candidate can actually reach melee range at this instant.
function adventureGroupReach(w,m){
 const base=ADVENTURE_MONSTERS[m.id],player=w.player;let pos=m;
 for(let i=0;i<=ADVENTURE_AGGRO_RADIUS;i++){
  if(!adventureLeash(base,player,pos))return false;
  if(adventureThreatInRange(player,base,pos))return true;
  if(i===ADVENTURE_AGGRO_RADIUS)return false;
  pos=adventureChaseStep(base,pos,player);if(!pos)return false;
 }
 return false;
}
function adventureGroupOpponent(w,v,active){
 if(!adventureGroupEnabled(v)||!active||!ADVENTURE_GROUP_KINDS.includes(active.kind)||v.zone?.id!==active.zone)return null;
 return v.monsters.filter(m=>m.id!==active.id&&m.kind===active.kind&&m.zone===active.zone&&m.available&&m.behavior!=="returning"&&!!adventureThreatCandidate(w,{...v,monsters:[m],wildThreat:null})&&adventureGroupReach(w,m)).sort((a,b)=>Number(b.groupWaiting===true)-Number(a.groupWaiting===true)||a.id.localeCompare(b.id))[0]||null;
}
function adventureGroupView(w,s,v){
 const enabled=adventureGroupEnabled(s),unlocked=adventureStanceUnlocked(s),canChange=unlocked&&v.nearWorkshop&&!v.zone&&!v.engaged.length&&!s.wildThreat,active=s.wildThreat&&v.monsters.find(m=>m.id===s.wildThreat.id),next=enabled&&active?adventureGroupOpponent(w,{...v,...s},active):null;
 return {enabled,unlocked,canChange,next:next?{id:next.id,name:next.name}:null};
}
function adventureState(w){
 const p=w?.player;if(!p)return null;
 const r=p.adventure&&typeof p.adventure==="object"?p.adventure:{},xp=adventureInt(r.xp,0,adventureXPFor(ADVENTURE_LEVEL_MAX)),level=adventureLevel(xp),maxHP=adventureMaxHP(level);
 const owned=["woodSword","cloth",...Object.keys(ADVENTURE_GEAR).filter(id=>id!=="woodSword"&&id!=="cloth"&&Array.isArray(r.owned)&&r.owned.includes(id))];
 const loadouts=adventureLoadouts(r.loadouts,owned,level);
 const gear={weapon:owned.includes(r.gear?.weapon)&&ADVENTURE_GEAR[r.gear.weapon].slot==="weapon"?r.gear.weapon:"woodSword",armor:owned.includes(r.gear?.armor)&&ADVENTURE_GEAR[r.gear.armor].slot==="armor"?r.gear.armor:"cloth"};
 // Missing old-save data starts at level one, with the initial potion.
 const loot=Object.fromEntries(Object.keys(ADVENTURE_LOOT).map(id=>[id,adventureInt(r.loot?.[id],0,999)]));
 const training=adventureTrainingRecord(w,r.training),stance=adventureStanceKey({xp,training,stance:r.stance}),tactics=adventureTacticsRecord(w,r.tactics,training);
 const groupCombat=adventureGroupEnabled({xp,training,groupCombat:r.groupCombat}),enemies={},threat=adventureThreatRecord(r.wildThreat,r.enemies?.[r.wildThreat?.id]);for(const m of Object.values(ADVENTURE_MONSTERS)){
  const a=r.enemies?.[m.id];if(!a)continue;const waiting=groupCombat&&a.groupWaiting===true&&ADVENTURE_GROUP_KINDS.includes(m.kind)&&level>=m.level&&threat?.id!==m.id&&adventureTerritory(m,a);
  if(a.hp===0&&Number.isSafeInteger(a.respawnAt)&&a.respawnAt>w.minute&&a.respawnAt<=w.minute+ADVENTURE_RESPAWN_MIN)enemies[m.id]={hp:0,respawnAt:a.respawnAt,...adventureSavedPosition(m,a)};
  else if(Number.isSafeInteger(a.hp)&&a.hp>0&&a.hp<=m.hp&&(a.hp<m.hp||a.alert===true&&threat?.id===m.id||waiting))enemies[m.id]={hp:a.hp,...adventureSavedPosition(m,a),chasing:a.chasing===true,...(a.alert===true&&threat?.id===m.id?{alert:true}:{}),...(waiting?{groupWaiting:true}:{})};
  else if(adventureReturning(m,a,w.minute))enemies[m.id]={hp:m.hp,...adventureSavedPosition(m,a),returnMinute:a.returnMinute};
 }
 const bestiary=adventureDefeatLedger(w,r),camp=r.camp?adventureCampRecord(w,r,bestiary.frostSnail):null;
 return {xp,hp:adventureInt(r.hp,1,maxHP,maxHP),owned,gear,...(groupCombat?{groupCombat:true}:{}),...(Object.keys(loadouts).length?{loadouts}:{}),loot,potions:adventureInt(r.potions,0,9,1),focus:adventureInt(r.focus,0,ADVENTURE_FOCUS_MAX),kills:adventureInt(r.kills,0,999999),enemies,...(threat&&enemies[threat.id]?.alert&&(!threat.fury||adventureWardenFury(ADVENTURE_MONSTERS[threat.id],enemies[threat.id].hp))?{wildThreat:threat}:{}),training,...(tactics?{tactics}:{}),expeditions:adventureExpeditionRecords(w,r.expeditions,training),...(stance!=="balance"?{stance}:{}),bestiary,...(camp?{camp}:{}),...(r.dailyPatrol?{dailyPatrol:adventureDailyPatrolRecord(w,r.dailyPatrol)}:{}),...(adventureDailyPatrolReturn(w,r.dailyPatrolReturn)?{dailyPatrolReturn:adventureDailyPatrolReturn(w,r.dailyPatrolReturn)}:{}),lastAttackAt:adventureInt(r.lastAttackAt,0,Number.MAX_SAFE_INTEGER),...(Number.isSafeInteger(r.lastDodgeAt)&&r.lastDodgeAt>=0?{lastDodgeAt:r.lastDodgeAt}:{})};
}
function adventureStats(s){
 const level=adventureLevel(s.xp),weapon=ADVENTURE_GEAR[s.gear.weapon],armor=ADVENTURE_GEAR[s.gear.armor],stance=ADVENTURE_STANCES[adventureStanceKey(s)],delta=adventureStanceDelta(level);
 return {level,maxHP:adventureMaxHP(level),attack:5+(level-1)*2+weapon.attack+armor.attack+stance.attack*delta,defense:1+Math.floor((level-1)/2)+weapon.defense+armor.defense+stance.defense*delta,
  floorXP:adventureXPFor(level),nextXP:level<ADVENTURE_LEVEL_MAX?adventureXPFor(level+1):null};
}
function adventureNear(p,target,radius=1){
 return !!p&&!!target&&Math.abs(p.x-target.x)+Math.abs(p.y-target.y)<=radius&&(mapRoute(p,target)?.length??Infinity)<=radius;
}
// Enemy reach is independent of the player's one-tile melee range.
function adventureThreatRadius(m){return ADVENTURE_MONSTERS[m?.id]?.attackRadius===2?2:1}
function adventureCommittedThreat(m,t=null){return adventureRuneCaster(m)||adventureThreatRadius(m)>1||adventureTideLine(m,t)}
function adventureThreatInRange(player,m,position=m){
 if(adventureRuneCaster(m))return adventureInside(ADVENTURE_ZONES[m.zone],player)&&mapPassable(player.x,player.y)&&adventureNear(player,position,3);
 return adventureThreatRadius(m)===1?adventureNear(player,position):!!player&&adventureThreatTiles({...m,x:position.x,y:position.y}).some(p=>p.x===player.x&&p.y===player.y);
}
function adventureThreatHits(player,m,position,t){
 if(adventureOuterRing(m,t)||adventureTideLine(m,t)||adventureRuneCaster(m)||m?.id==="moonKeeper"&&t?.id===m.id&&t.phase==="windup"&&t.cross===true)return !!player&&adventureThreatTiles({...m,x:position.x,y:position.y},t).some(p=>p.x===player.x&&p.y===player.y);
 return adventureThreatInRange(player,m,position);
}
// The exact marked area uses a tiny legal breadth-first walk inside the
// monster's zone. A wall is never shown as threatened through another wall.
function adventureThreatTiles(m,t=null){
 if(adventureTideLine(m,t))return adventureTideLineCells(m,t.line);
 const z=ADVENTURE_ZONES[m?.zone],rune=adventureRuneCaster(m),cross=m?.id==="moonKeeper"&&t?.id===m.id&&t.phase==="windup"&&t.cross===true,radius=adventureThreatRadius(m);
 if(!z||!mapPassable(m?.x,m?.y)||!adventureInside(z,m))return [];
 const center=rune?{x:t?.aimX,y:t?.aimY}:m;
 if(rune&&(t?.id!==m.id||t.phase!=="windup"||!Number.isSafeInteger(center.x)||!Number.isSafeInteger(center.y)||!adventureThreatInRange(center,m)))return [];
 const q=[{x:center.x,y:center.y,d:0}],seen=new Set([center.x+","+center.y]);
 for(let i=0;i<q.length;i++){const a=q[i];if(a.d>=radius)continue;for(const [dx,dy] of ADVENTURE_NEIGHBORS){const p={x:a.x+dx,y:a.y+dy,d:a.d+1},k=p.x+","+p.y;if(!seen.has(k)&&(!cross||p.x===center.x||p.y===center.y)&&adventureInside(z,p)&&mapPassable(p.x,p.y)){seen.add(k);q.push(p)}}}
 return q.filter(p=>!adventureOuterRing(m,t)||p.d===2).map(({x,y})=>({x,y}));
}
function adventureZoneAt(p){
 return p&&Object.values(ADVENTURE_ZONES).find(z=>p.x>=z.minX&&p.x<=z.maxX&&p.y>=z.minY&&p.y<=z.maxY)||null;
}
function adventureMealView(w,v){
 const missing=Math.max(0,v.maxHP-v.hp),outside=!!v.zone&&!v.engaged.length,inventory=w?.player?.inventory||{};
 const choices=Object.entries(ADVENTURE_MEAL_HP).map(([id,hp])=>{
  const raw=inventory[id],held=Number.isSafeInteger(raw)&&raw>0&&raw<=ITEMS[id].max?raw:0;
  return {id,name:ITEMS[id].name,icon:ITEMS[id].icon,hp,held,gain:Math.min(hp,missing),canEat:outside&&missing>0&&held>0};
 });
 // Recover what we can with one serving, then avoid wasting larger meals.
 const preferred=choices.filter(c=>c.canEat).sort((a,b)=>b.gain-a.gain||a.hp-b.hp||a.id.localeCompare(b.id))[0]||null;
 return {choices,preferred,held:choices.reduce((n,c)=>n+c.held,0),outside,missing};
}
// A passive, real map target for warm-up. Practice has its own receipt,
 // focus and cooldown; no combat stats, loot, quests or NPC memories change.
function adventurePracticeDrillRecord(w){
 const day=Math.floor(w.minute/1440),r=w.player?.adventurePracticeDrill;
 const int=n=>Number.isSafeInteger(n)&&n>=0&&n<=9999;
 if(r?.day!==day||!int(r.attempts)||!int(r.guarded)||!int(r.precise)||!int(r.missed)||r.guarded+r.missed!==r.attempts||r.precise>r.guarded)return {day,attempts:0,guarded:0,precise:0,missed:0};
 const record={day,attempts:r.attempts,guarded:r.guarded,precise:r.precise,missed:r.missed,...(["guard","precise","miss","cancelled","expired"].includes(r.lastResult)?{lastResult:r.lastResult}:{})};
 if(Number.isSafeInteger(r.startedAt)&&r.startedAt>=0&&r.dueAt===r.startedAt+ADVENTURE_PRACTICE_WINDUP_MS){record.startedAt=r.startedAt;record.dueAt=r.dueAt;if(Number.isSafeInteger(r.guardAt)&&r.guardAt>=r.startedAt&&r.guardAt<r.dueAt&&r.dueAt-r.guardAt<=ADVENTURE_GUARD_WINDOW_MS)record.guardAt=r.guardAt;}
 return record;
}
function adventurePracticeCancelDrill(w,result="cancelled"){
 const r=adventurePracticeDrillRecord(w);if(r.startedAt===undefined)return false;
 delete r.startedAt;delete r.dueAt;delete r.guardAt;r.lastResult=result;w.player.adventurePracticeDrill=r;return true;
}
function adventurePracticeDrillView(w,s,now,safe,cooldown,focus,level){
 const r=adventurePracticeDrillRecord(w),active=r.startedAt!==undefined,remaining=active?Math.max(0,r.dueAt-now):0,stale=active&&(now<r.startedAt||now-r.dueAt>ADVENTURE_PRACTICE_STALE_MS),armed=active&&r.guardAt!==undefined,certified=!!s.tactics?.completionEventId;
 const ready=safe&&active&&!stale&&!armed&&remaining>0&&remaining<=ADVENTURE_GUARD_WINDOW_MS&&cooldown===0&&focus>=1&&level>=2;
 return {...r,active,remaining,stale,armed,certified,canStart:safe&&!active&&cooldown===0&&focus>=1&&level>=2&&r.attempts<9999,canGuard:ready,precisionReady:ready&&certified&&remaining<=ADVENTURE_PRECISION_GUARD_MS,canSettle:safe&&active&&(stale||remaining===0)};
}
function adventurePracticeDrillAction(w,s,op,now){
 if(!Number.isSafeInteger(now)||now<0)throw Error("练习时刻无效。");const p=adventurePracticeView(w,s,now),d=p.drill,r=adventurePracticeDrillRecord(w);
 if(op==="practiceDrillCancel"){if(!d.active||!adventurePracticeCancelDrill(w))throw Error("当前没有格挡演练。");return {receipt:"已取消模拟演练 · 不计失败"}}
 if(!p.safe)throw Error("请在实际木桩相邻安全格演练。");
 if(op==="practiceDrillStart"){if(!d.canStart)throw Error("练习格挡需Lv.2、至少1点练习战意及冷却结束。");w.player.adventurePracticeDrill={...r,startedAt:now,dueAt:now+ADVENTURE_PRACTICE_WINDUP_MS};return {receipt:"木桩开始模拟来击 · 最后0.9秒按 L，实际生命不受影响。"}}
 if(op==="practiceGuard"){if(!d.canGuard)throw Error("请等待模拟预警最后0.9秒，且有1点练习战意。");w.player.adventurePractice={...w.player.adventurePractice,focus:p.focus-1,lastAt:now};w.player.adventurePracticeDrill={...r,guardAt:now};return {receipt:d.precisionReady?"已架起精准练习守势 · 等待模拟来击":"已架起练习守势 · 等待模拟来击"}}
 if(op!=="practiceDrillSettle"||!d.canSettle)throw Error("模拟来击尚未到达结算时刻。");
 if(d.stale){adventurePracticeCancelDrill(w,"expired");return {receipt:"模拟演练已过期 · 不计失败"}}
 const guarded=d.armed,precise=guarded&&d.certified&&r.dueAt-r.guardAt<=ADVENTURE_PRECISION_GUARD_MS,result=precise?"precise":guarded?"guard":"miss";
 w.player.adventurePracticeDrill={day:r.day,attempts:r.attempts+1,guarded:r.guarded+Number(guarded),precise:r.precise+Number(precise),missed:r.missed+Number(!guarded),lastResult:result};
 return {receipt:"模拟来击结算 · "+(precise?"精准格挡":guarded?"守势成功":"未接住来击")+" · 真实生命、经验不变",adventurePracticeDrillEffect:{x:p.dummy.x,y:p.dummy.y,result,attempts:r.attempts+1}};
}
function adventurePracticeDodgeRecord(w){
 const day=Math.floor(w.minute/1440),r=w.player?.adventurePracticeDodge,int=n=>Number.isSafeInteger(n)&&n>=0&&n<=9999;
 if(r?.day!==day||!int(r.attempts)||!int(r.successes)||r.successes>r.attempts)return {day,attempts:0,successes:0};
 const record={day,attempts:r.attempts,successes:r.successes,...(["escaped","miss","cancelled","expired"].includes(r.lastResult)?{lastResult:r.lastResult}:{})};
 if(Number.isSafeInteger(r.startedAt)&&r.startedAt>=0&&r.dueAt===r.startedAt+ADVENTURE_PRACTICE_WINDUP_MS&&Number.isInteger(r.origin?.x)&&Number.isInteger(r.origin?.y)&&mapPassable(r.origin.x,r.origin.y)&&adventureDistance(r.origin,ADVENTURE_PRACTICE_DUMMY)===1){record.startedAt=r.startedAt;record.dueAt=r.dueAt;record.origin={x:r.origin.x,y:r.origin.y};}
 return record;
}
function adventurePracticeDodgeCancel(w,result="cancelled"){
 const r=adventurePracticeDodgeRecord(w);if(r.startedAt===undefined)return false;delete r.startedAt;delete r.dueAt;delete r.origin;r.lastResult=result;w.player.adventurePracticeDodge=r;return true;
}
function adventurePracticeDodgePlan(w,direction="away"){
 const p=w?.player;if(!p||adventureDistance(p,ADVENTURE_PRACTICE_DUMMY)!==1||adventureZoneAt(p))return null;
 const route=face=>{const [dx,dy]=ADVENTURE_DODGE_DIRECTIONS[face],path=[1,2].map(k=>({x:p.x+dx*k,y:p.y+dy*k}));if(path.some(q=>!mapPassable(q.x,q.y)||adventureZoneAt(q)||adventureDistance(q,ADVENTURE_PRACTICE_DUMMY)===0))return null;return {face,path}};
 if(direction!=="away")return Object.hasOwn(ADVENTURE_DODGE_DIRECTIONS,direction)?route(direction):null;
 return Object.keys(ADVENTURE_DODGE_DIRECTIONS).map(route).filter(Boolean).sort((a,b)=>adventureDistance(b.path.at(-1),ADVENTURE_PRACTICE_DUMMY)-adventureDistance(a.path.at(-1),ADVENTURE_PRACTICE_DUMMY)||a.face.localeCompare(b.face))[0]||null;
}
function adventurePracticeDodgeView(w,now,safe,level,guardActive){
 const r=adventurePracticeDodgeRecord(w),active=r.startedAt!==undefined,remaining=active?Math.max(0,r.dueAt-now):0,stale=active&&(now<r.startedAt||now-r.dueAt>ADVENTURE_PRACTICE_STALE_MS),same=active&&adventureDistance(w.player,r.origin)===0,plan=safe&&!guardActive&&level>=2?adventurePracticeDodgePlan(w):null;
 return {...r,active,remaining,stale,canStart:!!plan&&!active&&r.attempts<9999,canDodge:!!plan&&active&&same&&!stale&&remaining>0&&remaining<=ADVENTURE_GUARD_WINDOW_MS,canSettle:safe&&active&&(stale||remaining===0),face:plan?.face||null};
}
function adventurePracticeDodgeAction(w,s,op,data,now){
 if(!Number.isSafeInteger(now)||now<0)throw Error("练习时刻无效。");
 const v=adventurePracticeView(w,s,now),d=v.dodgeDrill,r=adventurePracticeDodgeRecord(w);
 if(op==="practiceDodgeCancel"){if(!d.active||!adventurePracticeDodgeCancel(w))throw Error("当前没有闪避演练。");return {receipt:"已取消闪避演练 · 不计失败"}}
 if(!v.safe||v.drill.active)throw Error("请在木桩相邻安全格，先结束其他演练。");
 if(op==="practiceDodgeStart"){if(!d.canStart)throw Error("闪避演练需要Lv.2和连续两个合法落点。");w.player.adventurePracticeDodge={...r,startedAt:now,dueAt:now+ADVENTURE_PRACTICE_WINDUP_MS,origin:{x:w.player.x,y:w.player.y}};return {receipt:"模拟落点来击 · 最后0.9秒按 H，真实生命不变。"}}
 if(op==="practiceDodge"){
  if(!d.canDodge)throw Error("请等待模拟闪避窗口。");
  const plan=adventurePracticeDodgePlan(w,data.direction);if(!plan)throw Error("该方向没有连续两个合法闪避格。");
  const from={x:w.player.x,y:w.player.y};w.player.adventurePracticeDodge={day:r.day,attempts:r.attempts+1,successes:r.successes+1,lastResult:"escaped"};
  const path=movePlayerPath(w,{steps:plan.path},{quick:true});return {receipt:"模拟闪避成功 · 实际移动2格 · 生命、经验与实战冷却不变",path,dodge:{from,to:path.at(-1),direction:plan.face,escaped:true},practiceDodgeEffect:{...from,result:"escaped",attempts:r.attempts+1}};
 }
 if(op!=="practiceDodgeSettle"||!d.canSettle)throw Error("模拟闪避尚未到达结算时刻。");
 if(d.stale){adventurePracticeDodgeCancel(w,"expired");return {receipt:"模拟闪避已过期 · 不计失败"}}
 w.player.adventurePracticeDodge={day:r.day,attempts:r.attempts+1,successes:r.successes,lastResult:"miss"};return {receipt:"模拟闪避未完成 · 真实生命不变",practiceDodgeEffect:{...r.origin,result:"miss",attempts:r.attempts+1}};
}
// Four daily practice milestones derived from the existing authoritative
// personal records. No second counter, grant, model call or claimed reward.
function adventurePracticeCircuitView(level,record,drill,dodge){
 const steps=[{key:"J",name:"普攻命中",count:Math.max(0,record.hits-record.powerHits),goal:3,locked:false},{key:"K",name:"蓄力命中",count:record.powerHits,goal:1,locked:level<2},{key:"L",name:"成功守势",count:drill.guarded,goal:1,locked:level<2},{key:"H",name:"实际闪避",count:dodge.successes,goal:1,locked:level<2}].map(r=>({...r,done:!r.locked&&r.count>=r.goal}));
 const count=steps.filter(r=>r.done).length,next=steps.find(r=>!r.done)||null;return {count,total:4,complete:count===4,steps,next};
}
function adventurePracticeApproachPath(w){
 const p=w?.player,d=ADVENTURE_PRACTICE_DUMMY;if(!p||adventureZoneAt(p))return null;
 if(adventureDistance(p,d)===0){const q=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:p.x+dx,y:p.y+dy})).find(q=>mapPassable(q.x,q.y)&&!adventureZoneAt(q));return q?[q]:null}
 const path=mapLegalRadiusRoute(p,d,1),end=path?.at(-1)||p;return path&&adventureDistance(end,d)===1&&!adventureZoneAt(end)?path:null;
}
function adventurePracticeView(w,s=adventureState(w),now=Date.now()){
 if(!w?.player||!s)return null;const day=Math.floor(w.minute/1440),raw=w.player.adventurePractice,stats=adventureStats(s);
 const record=raw?.day===day&&Number.isSafeInteger(raw.hits)&&raw.hits>=1&&raw.hits<=9999&&Number.isSafeInteger(raw.powerHits)&&raw.powerHits>=0&&raw.powerHits<=raw.hits&&Number.isSafeInteger(raw.totalDamage)&&raw.totalDamage>=raw.hits&&raw.totalDamage<=9999999&&Number.isSafeInteger(raw.focus)&&raw.focus>=0&&raw.focus<=3&&Number.isSafeInteger(raw.lastAt)&&raw.lastAt>=0&&Number.isSafeInteger(raw.lastDamage)&&raw.lastDamage>0&&raw.lastDamage<=raw.totalDamage?raw:{day,hits:0,powerHits:0,totalDamage:0,focus:0,lastAt:null,lastDamage:0};
 const near=adventureNear(w.player,ADVENTURE_PRACTICE_DUMMY,1),safe=near&&!adventureZoneAt(w.player)&&!s.wildThreat&&!Object.values(s.enemies).some(r=>r.hp>0&&r.alert&&!r.returnMinute),cooldown=Number.isSafeInteger(record.lastAt)?Math.max(0,Math.min(ADVENTURE_ATTACK_MS,record.lastAt+ADVENTURE_ATTACK_MS-now)):0,normalDamage=Math.max(1,stats.attack-ADVENTURE_PRACTICE_DUMMY.defense),powerDamage=Math.max(1,stats.attack+Math.ceil(stats.attack*.6)-ADVENTURE_PRACTICE_DUMMY.defense),ready=safe&&cooldown===0&&record.hits<9999&&record.totalDamage+Math.max(normalDamage,powerDamage)<=9999999;
 const drill=adventurePracticeDrillView(w,s,now,safe,cooldown,record.focus,stats.level),dodgeDrill=adventurePracticeDodgeView(w,now,safe,stats.level,drill.active);if(dodgeDrill.active)drill.canStart=false;
 return {dummy:ADVENTURE_PRACTICE_DUMMY,day,near,safe,cooldown,normalDamage,powerDamage,level:stats.level,hits:record.hits,powerHits:record.powerHits,totalDamage:record.totalDamage,focus:record.focus,lastAt:record.lastAt,lastDamage:record.lastDamage,drill,dodgeDrill,circuit:adventurePracticeCircuitView(stats.level,record,drill,dodgeDrill),canStrike:ready&&!drill.active&&!dodgeDrill.active,canPower:ready&&!drill.active&&!dodgeDrill.active&&stats.level>=2&&record.focus===3};
}
function adventurePracticeAction(w,s,op,now){
 if(!Number.isSafeInteger(now)||now<0)throw Error("练习时刻无效。");const v=adventurePracticeView(w,s,now),power=op==="practicePower";
 if(!v.safe)throw Error("请实际站到齿轮工坊练习木桩相邻的安全格。");
 if(!(power?v.canPower:v.canStrike))throw Error(power?"练习蓄力需要Lv.2、3点练习战意及冷却结束。":"练习挥剑冷却中或今日记录已满。");
 const damage=power?v.powerDamage:v.normalDamage,r={day:v.day,hits:v.hits+1,powerHits:v.powerHits+Number(power),totalDamage:v.totalDamage+damage,focus:power?0:Math.min(3,v.focus+1),lastAt:now,lastDamage:damage};w.player.adventurePractice=r;
 return {receipt:(power?"练习蓄力 ":"练习普攻 ")+"命中木桩 · "+damage+" · 无冒险奖励",adventurePracticeEffect:{x:v.dummy.x,y:v.dummy.y,damage,power,hits:r.hits,focus:r.focus}};
}
function adventureView(w,now=Date.now()){
 const s=adventureState(w);if(!s)return null;
 const trial=echoTrialRecord(w),trialActive=!!trial&&!trial.completedId&&!trial.pausedId;
 const stats=adventureStats(s),zone=adventureZoneAt(w.player),nearWorkshop=adventureNear(w.player,MAP_CONFIG.places.workshop,3),nearMarket=adventureNear(w.player,MAP_CONFIG.places.market,3),nearRest=adventureNear(w.player,MAP_CONFIG.places.plaza,3)||adventureNear(w.player,MAP_CONFIG.places.cafe,3);
 const cooldown=Math.max(0,Math.min(ADVENTURE_ATTACK_MS,s.lastAttackAt+ADVENTURE_ATTACK_MS-now)),dodgeCooldown=s.lastDodgeAt===undefined?0:Math.max(0,Math.min(ADVENTURE_DODGE_MS,s.lastDodgeAt+ADVENTURE_DODGE_MS-now));
 const monsters=Object.values(ADVENTURE_MONSTERS).map(m=>{
  const r=s.enemies[m.id],hp=r?.hp??m.hp,returning=adventureReturning(m,r,w.minute),position=returning?.position||(r?adventureSavedPosition(m,r):adventurePatrol(m,w.minute)),near=adventureNear(w.player,position),available=hp>0&&!returning&&stats.level>=m.level;
  const counterBonus=available?adventureRecoveryBonus(s.wildThreat,m.id,now,Math.max(1,stats.attack-m.defense)):0;
  const powerDamage=Math.max(1,stats.attack+Math.ceil(stats.attack*.6)-m.defense),shellBreakReady=available&&near&&cooldown===0&&stats.level>=2&&s.focus===ADVENTURE_FOCUS_MAX&&adventureShellBreakWindow({...m,currentHP:hp},s.wildThreat,now,powerDamage);
  const precisionGuardArmed=adventurePrecisionGuard(s,m,s.wildThreat,s.wildThreat?.guardAt),precisionGuardReady=available&&near&&cooldown===0&&stats.level>=2&&s.focus>=1&&adventureGuardWindow(s.wildThreat,m.id,now)&&adventurePrecisionGuard(s,m,s.wildThreat,now);
  return {...m,...position,...(adventurePrecisionGuardSupported(s,m)?{precisionGuardSupported:true}:{}),...(precisionGuardArmed?{precisionGuardArmed:true}:{}),...(precisionGuardReady?{precisionGuardReady:true}:{}),...(r?.groupWaiting?{groupWaiting:true}:{}),...(shellBreakReady?{shellBreakReady:true}:{}),...(s.wildThreat?.id===m.id&&s.wildThreat.phase==="recover"&&adventureRuneReposition(m,position,w.player)?{skirmishReady:true}:{}),...(s.wildThreat?.id===m.id&&s.wildThreat.phase==="recover"&&adventureFoxRetreat(m,position,w.player,hp)?{foxRetreatReady:true}:{}),...(trialActive&&m.id==="ruinSentinel"?{trialShield:true,trialSeals:ECHO_TRIAL_SEALS-trial.proofs.length}:{}),...(counterBonus?{counterBonus}:{}),...(adventureCommittedThreat(m,s.wildThreat)?{dangerNear:s.wildThreat?.id===m.id&&s.wildThreat.phase==="windup"?adventureThreatHits(w.player,m,position,s.wildThreat):adventureThreatInRange(w.player,m,position)}:{}),behavior:hp===0?"respawning":returning?"returning":r?.chasing?"pursuing":r?"engaged":"patrolling",returnRemaining:returning?.remaining??0,currentHP:hp,alive:hp>0,remaining:r?.respawnAt?Math.max(0,r.respawnAt-w.minute):0,near,available,eligible:near&&available&&cooldown===0,powerEligible:near&&available&&cooldown===0&&stats.level>=2&&s.focus===ADVENTURE_FOCUS_MAX,guardWindow:adventureGuardWindow(s.wildThreat,m.id,now)&&(!(adventureRuneCaster(m)||s.wildThreat?.cross||adventureTideLine(m,s.wildThreat))||adventureThreatHits(w.player,m,position,s.wildThreat)),guardArmed:s.wildThreat?.id===m.id&&s.wildThreat.phase==="windup"&&Number.isSafeInteger(s.wildThreat.guardAt)&&now<s.wildThreat.nextAt,guardEligible:near&&available&&cooldown===0&&stats.level>=2&&s.focus>=1&&adventureGuardWindow(s.wildThreat,m.id,now)&&(!(adventureRuneCaster(m)||s.wildThreat?.cross||adventureTideLine(m,s.wildThreat))||adventureThreatHits(w.player,m,position,s.wildThreat)),guardCounter:precisionGuardArmed?0:Math.floor(Math.max(1,m.attack-stats.defense)/2),powerDamage,damage:Math.max(1,stats.attack-m.defense),retaliation:Math.max(1,m.attack-stats.defense)};
 });
 const engaged=monsters.filter(m=>m.behavior==="engaged"||m.behavior==="pursuing").map(m=>m.id);
 const gear=Object.values(ADVENTURE_GEAR).map(g=>{const owned=s.owned.includes(g.id),equipped=s.gear[g.slot]===g.id,materials=Object.entries(g.materials||{}).map(([id,count])=>({id,name:ADVENTURE_LOOT[id].name,count,held:s.loot[id]}));const variant=g.variantFrom?{sourceOwned:s.owned.includes(g.variantFrom),proof:!!s.bestiary[g.proofKind]}:null;return {...g,owned,equipped,materials,...(variant?{variant}:{}),canEquip:owned&&!equipped&&stats.level>=g.level,canAcquire:!owned&&nearWorkshop&&stats.level>=g.level&&(variant?variant.sourceOwned&&variant.proof: w.player.coins>=g.price&&materials.every(m=>m.held>=m.count))}});
 // Items remain the original personal adventure loot, not general inventory.
 const sellChoices=Object.entries(ADVENTURE_LOOT).map(([id,spec])=>{
  const held=s.loot[id],craftNeed=gear.filter(g=>!g.owned).reduce((n,g)=>n+(g.materials.find(m=>m.id===id)?.count||0),0);
  const surplus=Math.max(0,held-craftNeed);
  return {id,...spec,held,craftNeed,surplus,canSell:nearMarket&&held>0&&w.player.coins<=Number.MAX_SAFE_INTEGER-spec.salePrice,canSellSurplus:nearMarket&&surplus>=2&&w.player.coins<=Number.MAX_SAFE_INTEGER-surplus*spec.salePrice};
 });
 const meals=adventureMealView(w,{...stats,hp:s.hp,zone,engaged});
 const campView=adventureCampView(w,s,{...stats,zone,engaged});
 return {...s,...stats,practice:adventurePracticeView(w,s,now),meals,campView,groupView:adventureGroupView(w,s,{...stats,nearWorkshop,zone,engaged,monsters}),loadoutView:adventureLoadoutView(w,s,{zone,engaged}),echoTrial:echoTrialView(w,trial,{zone,engaged,wildThreat:s.wildThreat,monsters}),stanceView:adventureStanceView(w,s,{...stats,nearWorkshop,zone,engaged}),trainingView:adventureTrainingView(w,s.training),tacticsView:adventureTacticsView(w,s),expeditionView:adventureExpeditionView(w,s),dailyPatrolView:adventureDailyPatrolView(w,s),bestiaryView:adventureBestiaryView(w,s.bestiary),zone,nearWorkshop,nearMarket,nearRest:nearRest||campView.canRest,cooldown,dodgeCooldown,monsters,engaged,retreatPath:zone&&engaged.length?adventureRetreatPath(w.player):null,gearChoices:gear,sellChoices};
}
// Proactive combat is personal and online: only one level-eligible creature
// at a time can notice a player, with legal range/territory and a visible windup.
function adventureThreatCandidate(w,v){
 if(!w?.player||!v?.zone)return null;
 const p=w.player,choices=v.monsters.filter(m=>m.available&&m.zone===v.zone.id&&m.behavior!=="returning").map(m=>{
  const prior=v.wildThreat?.id===m.id,path=mapRoute(m,p),limit=prior?ADVENTURE_LEASH:ADVENTURE_AGGRO_RADIUS,base=ADVENTURE_MONSTERS[m.id];
  return {m,prior,distance:path?.length??Infinity,can:!!path&&path.length<=limit&&adventureLeash(base,p,m)&&((m.dangerNear??m.near)||!!adventureChaseStep(base,m,p)||prior&&adventureCommittedThreat(m,v.wildThreat)&&v.wildThreat?.phase==="windup")};
 }).filter(c=>c.can);
 choices.sort((a,b)=>Number(b.prior)-Number(a.prior)||Number(v.engaged.includes(b.m.id))-Number(v.engaged.includes(a.m.id))||a.distance-b.distance||a.m.id.localeCompare(b.m.id));
 return choices[0]?.m||null;
}
function adventurePulse(w,s,v,now){
 if(!Number.isSafeInteger(now)||now<0)throw Error("战斗时刻无效。");
 const p=w.player,prior=s.wildThreat,chosen=adventureThreatCandidate(w,v),alternate=prior?.id===chosen?.id&&prior?.phase==="recover"&&now>=prior.nextAt&&now-prior.lastAt<=ADVENTURE_PULSE_GAP_MS?adventureGroupOpponent(w,v,chosen):null,m=alternate||chosen,movement={routes:{},disengaged:[]};
 if(prior&&m?.id!==prior.id){
  const old=ADVENTURE_MONSTERS[prior.id],r=s.enemies[prior.id];
  if(r?.hp>0){if(alternate)s.enemies[old.id]={hp:r.hp,x:r.x,y:r.y,chasing:false,groupWaiting:true};else{s.enemies[old.id]=adventureReturnRecord(old,r,w.minute);movement.disengaged.push(old.id)}}
  delete s.wildThreat;
 }
 const commit=(receipt="",extra={})=>{p.adventure=s;return {receipt,...(movement.disengaged.length||Object.keys(movement.routes).length?{adventureMovement:movement}:{}),...extra}};
 if(!m)return prior?commit():{skipped:"无主动威胁"};
 const base=ADVENTURE_MONSTERS[m.id],active=s.wildThreat?.id===m.id?s.wildThreat:null,canStart=adventureThreatInRange(p,m),wide=adventureCommittedThreat(m,active),near=active?.phase==="windup"?adventureThreatHits(p,m,m,active):canStart;
 const set=(phase,point=m)=>{s.wildThreat=adventureCreateThreat(["tidePhantom","starColossus"].includes(m.id)?{...m,x:point.x,y:point.y}:m,phase,now,m.currentHP,p);s.enemies[m.id]={hp:m.currentHP,x:point.x,y:point.y,chasing:phase==="approach",alert:true}};
 // No retroactive damage: first pulse, stale/offline gap, or clock change
 // always starts a fresh readable windup/approach.
 if(!active||now<active.lastAt||now-active.lastAt>ADVENTURE_PULSE_GAP_MS){set(canStart?"windup":"approach");return commit((alternate?"轮攻换手 · ":"")+m.name+"注意到了你 · "+(canStart?"即将攻击，移动可躲避":"正在靠近"))}
 if(!near&&active.phase==="windup"&&!wide){set("approach");return commit()}
 if(now<active.nextAt)return {skipped:"敌人行动冷却中"};
 if(!near&&wide&&active.phase==="windup"){set("recover");if(m.id==="ruinSentinel")s.wildThreat.counterReady=true;return commit("你避开了"+m.name+"的"+adventureThreatAttackLabel(m,active)+" · 未受到伤害"+(s.wildThreat.counterReady?" · 反击机会，趁冷却靠近！":""))}
 if(!near){
  const next=adventureChaseStep(base,m,p);
  if(!next){s.enemies[m.id]=adventureReturnRecord(base,s.enemies[m.id],w.minute);delete s.wildThreat;movement.disengaged.push(m.id);return commit()}
  const close=adventureThreatInRange(p,m,next);set(close?"windup":"approach",next);movement.routes[m.id]=[next];return commit(close?m.name+"准备攻击，注意闪避！":"");
 }
 if(active.phase!=="windup"){
  const retreat=active.phase==="recover"?adventureFoxRetreat(base,m,p,m.currentHP):null;
  if(retreat){set("approach",retreat);s.wildThreat={...s.wildThreat,foxRetreat:true,nextAt:now+FOX_RETREAT_MS};s.enemies[m.id].chasing=false;movement.routes[m.id]=[retreat];return commit(m.name+"半血后退步蓄势，准备回扑！",{adventureReposition:{target:m.id,from:{x:m.x,y:m.y},to:retreat}});}
  const next=active.phase==="recover"?adventureRuneReposition(base,m,p):null;
  if(next){set("windup",next);movement.routes[m.id]=[next];return commit(m.name+"后撤一步，重新固定落印！",{adventureReposition:{target:m.id,from:{x:m.x,y:m.y},to:next}})}
  set("windup");return commit(m.name+"准备攻击，注意闪避！")
 }
 const guarded=Number.isSafeInteger(active.guardAt)&&active.guardAt>=active.lastAt&&active.guardAt<active.nextAt&&active.nextAt-active.guardAt<=ADVENTURE_GUARD_WINDOW_MS;
 const precise=guarded&&adventurePrecisionGuard(s,m,active,active.guardAt),raw=Math.min(s.hp,m.retaliation),damage=Math.min(s.hp,guarded?m.guardCounter:m.retaliation),blocked=Math.max(0,raw-damage);s.hp-=damage;const effect={target:m.id,x:m.x,y:m.y,damage,defeat:s.hp<=0,...(guarded?{guarded:true,blocked}:{}),...(precise&&blocked>0?{precisionGuard:true}:{})};
 if(effect.defeat){
  for(const other of Object.values(ADVENTURE_MONSTERS)){const r=s.enemies[other.id];if(r?.hp>0&&(r.hp<other.hp||r.alert||r.groupWaiting))s.enemies[other.id]=adventureReturnRecord(other,r,w.minute)}
  delete s.wildThreat;s.focus=0;s.hp=Math.ceil(v.maxHP/2);p.x=MAP_CONFIG.places.plaza.x;p.y=MAP_CONFIG.places.plaza.y;delete p.restBench;delete p.harborWitnessPending;
  const receipt=m.name+"主动攻击将你击倒，已安全返回星灯广场，保留经验和物品。",e=event(w,"adventure",receipt);Object.assign(e,{eventType:"adventureFaint",monsterId:m.id});
  return commit(receipt,{adventureThreatEffect:effect,relocated:true});
 }
 const proof=guarded&&blocked>0&&adventureTacticsProof(w,s,"guard",m,blocked);set("recover");return commit(m.name+"主动攻击"+(precise?" · 精准格挡 "+blocked+" HP · 生命未减少":" · 生命 −"+damage+" HP"+(guarded?" · 守势格挡 "+blocked+" HP":""))+(proof?" · 技巧练习：实际格挡 ✓":""),{adventureThreatEffect:effect});
}
// Same deterministic estimates and legal rest route for map guidance and HUD.
function adventureNormalRisk(v,m){
 if(!m?.alive||!m.available||m.trialShield||m.behavior==="returning"||!Number.isSafeInteger(m.currentHP)||m.currentHP<1||!Number.isSafeInteger(m.damage)||m.damage<1||!Number.isSafeInteger(m.retaliation)||m.retaliation<1)return null;
 const hits=Math.ceil(m.currentHP/m.damage),loss=m.retaliation;
 return {hits,loss,unsafe:loss>=v.hp};
}
function adventureSafeRestTarget(w,v){
 if(!w?.player||!v||v.hp>=v.maxHP||v.engaged.length)return null;
 const choices=["plaza","cafe",...(v.campView?.repaired?[STAR_ISLAND_CAMP.id]:[])].map(id=>{const p=adventureRestPoint(id);return {id,name:p.name,path:mapLegalRadiusRoute(w.player,p,p.radius||3)}}).filter(r=>r.path!==null);
 choices.sort((a,b)=>a.path.length-b.path.length||a.id.localeCompare(b.id));
 const first=choices[0];return first?{id:first.id,name:first.name,distance:first.path.length,path:first.path}:null;
}
// One capped reward calculation for HUD forecasts and authoritative victory.
function adventureVictoryReward(v,m,coins){
 if(!v||!m?.alive||!m.available||m.trialShield||m.behavior==="returning")return null;
 const xp=Math.min(m.xp,adventureXPFor(ADVENTURE_LEVEL_MAX)-v.xp),quantity=Math.min(m.quantity,999-v.loot[m.loot]),level=adventureLevel(v.xp+xp);
 return {xp,coins:m.coins,loot:m.loot,quantity,level,levelUp:level>v.level,canSettle:Number.isSafeInteger(coins)&&coins>=0&&coins<=Number.MAX_SAFE_INTEGER-m.coins};
}
// The server chooses a short straight legal route from the actual player.
// The optional away action chooses among these four paths against the
// current threat, never teleports or moves through a creature or obstacle.
function adventureDodgePlan(w,v,direction){
 if(!w?.player||!v?.zone||typeof direction!=="string"||direction!=="away"&&!Object.hasOwn(ADVENTURE_DODGE_DIRECTIONS,direction))return null;
 const p=w.player,occupied=v.monsters.filter(m=>m.alive),threat=v.wildThreat&&occupied.find(m=>m.id===v.wildThreat.id);
 const route=face=>{
  const [dx,dy]=ADVENTURE_DODGE_DIRECTIONS[face],path=[];
  for(let n=1;n<=2;n++){const q={x:p.x+dx*n,y:p.y+dy*n};if(!mapPassable(q.x,q.y)||occupied.some(m=>m.x===q.x&&m.y===q.y))break;path.push(q)}
  return path.length?{face,path}:null;
 };
 if(direction!=="away")return route(direction);
 if(!threat)return null;
 const t=v.wildThreat,mark=adventureRuneCaster(threat)&&t?.phase==="windup"&&Number.isSafeInteger(t.aimX)&&Number.isSafeInteger(t.aimY)?{x:t.aimX,y:t.aimY}:threat;
 const options=Object.keys(ADVENTURE_DODGE_DIRECTIONS).map(route).filter(Boolean).map(c=>({...c,distance:adventureDistance(c.path.at(-1),mark)}));
 const preferred=options.filter(c=>c.distance>adventureDistance(p,mark)||adventureTideLine(threat,t)&&!adventureThreatHits(c.path.at(-1),threat,threat,t)).sort((a,b)=>{
  const line=adventureTideLine(threat,t),marked=t?.cross||line;
  const danger=marked?Number(adventureThreatHits(a.path.at(-1),threat,threat,t))-Number(adventureThreatHits(b.path.at(-1),threat,threat,t)):0;
  if(danger)return danger;
  // H/touch is a dodge, not the separate retreat action. Prefer equally
  // safe sidesteps that stay in this encounter; explicit directional input
  // and all other enemies keep their old behavior.
  if(line&&!adventureThreatHits(a.path.at(-1),threat,threat,t)){
   const base=ADVENTURE_MONSTERS[threat.id],stays=c=>c.path.every(q=>adventureLeash(base,q,threat)),lateral=c=>{const d=ADVENTURE_DODGE_DIRECTIONS[c.face],axis=ADVENTURE_DODGE_DIRECTIONS[t.line];return d[0]*axis[0]+d[1]*axis[1]===0};
   const prefer=Number(stays(b))-Number(stays(a))||Number(lateral(b))-Number(lateral(a));if(prefer)return prefer;
  }
  return b.distance-a.distance||b.path.length-a.path.length||a.face.localeCompare(b.face)
 })[0]||null;
 // Automatic H/touch must prefer a real safe landing that retains the
 // fight. The former furthest-distance heuristic could step into a marked
 // tile or reset a wounded enemy despite another legal safe direction.
 // Directional dodges are unchanged; this only corrects an unsafe or
 // unnecessarily disengaging automatic choice during a real windup.
 if(t?.phase!=="windup"||!adventureThreatHits(p,threat,threat,t))return preferred;
 const base=ADVENTURE_MONSTERS[threat.id],safe=c=>!!c&&!adventureThreatHits(c.path.at(-1),threat,threat,t),stays=c=>!!c&&c.path.every(q=>adventureLeash(base,q,threat));
 if(safe(preferred)&&stays(preferred))return preferred;
 const alternatives=options.filter(safe).sort((a,b)=>Number(stays(b))-Number(stays(a))||b.distance-a.distance||b.path.length-a.path.length||a.face.localeCompare(b.face));
 const best=alternatives[0];
 return best&&(!safe(preferred)||stays(best))?best:preferred;
}
function adventureDodge(w,s,v,data,now){
 if(!Number.isSafeInteger(now)||now<0)throw Error("闪避时刻无效。");
 if(!v.zone)throw Error("请在野区使用闪避。");
 if(v.dodgeCooldown>0)throw Error("闪避冷却中，请稍候。");
 const plan=adventureDodgePlan(w,v,data.direction);if(!plan)throw Error("这个方向没有可闪避的通行格。");
 const from={x:w.player.x,y:w.player.y},oldThreat=s.wildThreat?.id,active=s.wildThreat,oldMonster=active&&v.monsters.find(m=>m.id===active.id),inDanger=!!oldMonster&&active.phase==="windup"&&now>=active.lastAt&&now<active.nextAt&&adventureThreatHits(from,oldMonster,oldMonster,active);
 w.player.adventure={...s,lastDodgeAt:now};
 const path=movePlayerPath(w,{steps:plan.path},{quick:true}),after=adventureState(w);
 let escaped=!!oldThreat&&!after.wildThreat;
 if(oldThreat&&after.wildThreat?.id===oldThreat&&after.wildThreat.phase==="windup"){
  const m=adventureView(w,now).monsters.find(a=>a.id===oldThreat);
  if(m&&!(m.dangerNear??m.near)){if(!adventureCommittedThreat(m,after.wildThreat)){after.wildThreat=adventureCreateThreat(m,"approach",now);after.enemies[m.id].chasing=true}else{after.enemies[m.id].chasing=false}escaped=true}
 }
 const proof=inDanger&&path.length>0&&!adventureThreatHits(path.at(-1),oldMonster,oldMonster,active)&&adventureTacticsProof(w,after,"dodge",oldMonster,path.length);
 w.player.adventure=after;
 const greeting=travelerArrivalGreeting(w,from,path);
 return {receipt:"闪避 "+path.length+" 格"+(escaped?" · 已离开攻击范围":" · 仍须注意敌方范围")+(proof?" · 技巧练习：脱离预警 ✓":""),path,dodge:{from,to:path.at(-1),direction:plan.face,escaped},...(greeting?{greeting}:{})};
}
// Lantern waystations shortcut repeated long walks only after the traveler has
// truly walked over both station tiles. Transit does not create walking proofs.
const LANTERN_STATIONS=Object.freeze([
 {id:"plaza",name:"广场星灯驿站",x:12,y:10},
 {id:"harbor",name:"月湾星灯驿站",x:17,y:25},
 {id:"spring",name:"松语星灯驿站",x:54,y:10},
 {id:"waveDeck",name:"望涛星灯驿站",x:64,y:29},
 {id:"ruins",name:"云廊星灯驿站",x:70,y:10}
].map(Object.freeze));
function lanternStationView(w){
 const p=w?.player;if(!p)return null;
 const a=walkAtlasRead(w),stations=LANTERN_STATIONS.map(s=>{
  const i=s.y*MAP_CONFIG.width+s.x,unlocked=Boolean(a.bytes[i>>3]&(1<<(i&7)));
  return {...s,unlocked,here:p.x===s.x&&p.y===s.y};
 }),origin=stations.find(s=>s.here)||null,state=adventureState(w);
 const dangerous=!!adventureZoneAt(p)||!!state.wildThreat||Object.entries(state.enemies).some(([id,e])=>e.hp>0&&!e.returnMinute&&(e.alert||e.groupWaiting||e.hp<ADVENTURE_MONSTERS[id].hp));
 const blocked=dangerous?"战斗中不能搭乘驿站":eastRunActive(w)?"定向漫跑中不能搭乘驿站":p.fishing?"请先收起鱼线":null;
 return {origin,stations,unlocked:stations.filter(s=>s.unlocked).length,blocked,canTravel:!!origin?.unlocked&&!blocked};
}
function lanternStationAction(w,data,now=Date.now()){
 const v=lanternStationView(w),to=v?.stations.find(s=>s.id===data.destination);
 if(!v?.origin?.unlocked||data.origin!==v.origin.id)throw Error("请先实际步行到已点亮的驿站。");
 if(v.blocked)throw Error(v.blocked);
 if(!to?.unlocked||to.here||!mapPassable(to.x,to.y)||adventureZoneAt(to))throw Error("目的驿站尚未实地点亮或不可搭乘。");
 // No path, XP, coin, stamp, atlas progress or arrival-side interaction is
 // fabricated. The real personal relocation is atomic in the existing CAS.
 const p=w.player;adventurePracticeCancelDrill(w);adventurePracticeDodgeCancel(w);delete p.restBench;delete p.harborWitnessPending;delete p.bridgeWalkPending;
 p.x=to.x;p.y=to.y;p.stationArrival={x:to.x,y:to.y,at:now};
 const e=event(w,"explore","旅人从"+v.origin.name+"搭乘星灯驿车，抵达"+to.name+"。");
 Object.assign(e,{eventType:"lanternStationTransit",origin:v.origin.id,destination:to.id,x:to.x,y:to.y});
 return {receipt:"已搭乘星灯驿车抵达"+to.name+" · 不计步行里程",relocated:true,stationTransit:{origin:v.origin.id,destination:to.id}};
}
function adventureAction(w,data,now=Date.now()){
 if(!w?.player||!Number.isSafeInteger(w.player.coins)||w.player.coins<0||!Number.isSafeInteger(w.minute)||w.minute<0)throw Error("冒险存档无效。");
 const p=w.player,s=adventureState(w),op=data.operation;let v=adventureView(w,now);
 const commit=(receipt,extra={})=>{p.adventure=s;return {receipt,...extra}};
 if(op==="practiceStrike"||op==="practicePower")return adventurePracticeAction(w,s,op,now);
 if(["practiceDrillStart","practiceGuard","practiceDrillSettle","practiceDrillCancel"].includes(op))return adventurePracticeDrillAction(w,s,op,now);
 if(["practiceDodgeStart","practiceDodge","practiceDodgeSettle","practiceDodgeCancel"].includes(op))return adventurePracticeDodgeAction(w,s,op,data,now);
 if(["startEchoTrial","pauseEchoTrial","resumeEchoTrial","cancelEchoTrial"].includes(op))return echoTrialAction(w,s,v,op);
 if(op==="setGroupCombat"){
  if(typeof data.enabled!=="boolean"||!v.groupView.canChange||data.enabled===v.groupView.enabled)throw Error("完成初次训练并达到 Lv.3 后，在齿轮工坊安全切换巡护模式。");
  if(data.enabled)s.groupCombat=true;else delete s.groupCombat;
  return commit(data.enabled?"已启用多怪轮攻：史莱姆、蝙蝠、潮晶蟹同时警戒时轮流预警攻击。":"已恢复单怪巡护。");
 }
 if(op==="setStance"){
  const vStance=v.stanceView,choice=vStance.choices.find(t=>t.id===data.stance);
  if(!choice?.canSelect)throw Error(vStance.unlocked?vStance.canChange?"请选择其他战斗流派。":"请在安全状态下实际回到齿轮工坊3格内。":"完成初次训练并达到 Lv.3 后解锁。");
  const old=vStance.current;if(choice.id==="balance")delete s.stance;else s.stance=choice.id;
  const stats=adventureStats(s),e=event(w,"adventure","旅人在齿轮工坊将战斗准备切换为"+choice.name+"。");
  Object.assign(e,{eventType:"adventureStanceChanged",from:old,stance:choice.id,attack:stats.attack,defense:stats.defense});
  return commit("已切换"+choice.name+" · 攻击 "+stats.attack+" · 防御 "+stats.defense+"，生命和战意不变。");
 }
 if(op==="stationTransit")return lanternStationAction(w,data,now);
 if(op==="readRuinsTablet"||op==="completeRuinsSurvey")return ruinsSurveyAction(w,data);
 if(op==="pulse")return adventurePulse(w,s,v,now);
 if(op==="dodge")return adventureDodge(w,s,v,data,now);
 if(op==="acceptTactics"||op==="claimTactics"){
  const t=v.tacticsView,n=w.npcs.find(n=>n.id===ADVENTURE_TACTICS.npc);
  if(!t||!n||!(op==="acceptTactics"?t.canAccept:t.canClaim))throw Error("完成初次训练并达到 Lv.2 后，在安全状态实际走到砾石3格内，按实战技巧进度接取或认证。");
  if(op==="acceptTactics"){
   const e=event(w,"adventure","砾石请旅行者进行三项真正的实战技巧练习：蓄力命中、实际格挡、脱离预警。");Object.assign(e,{eventType:"adventureTacticsAccepted",tacticsId:t.id,npcId:n.id,level:v.level});
   s.tactics={id:t.id,acceptedEventId:e.id,acceptedAt:e.at,acceptedLevel:v.level,proofs:{}};remember(n,e);return commit("已接取实战技巧课：在真实战斗中自由完成三项练习，再回访砾石。");
  }
  const e=event(w,"adventure","旅行者亲自返回砾石处认证三项实际战术技巧，获得星灯战术学徒徽记。");Object.assign(e,{eventType:"adventureTacticsCompleted",tacticsId:t.id,npcId:n.id,evidenceIds:[s.tactics.acceptedEventId,...ADVENTURE_TACTICS.steps.map(x=>s.tactics.proofs[x.id].eventId)]});
  s.tactics={...s.tactics,completionEventId:e.id,completedAt:e.at};remember(n,e);return commit("获得星灯战术学徒徽记！三项实际战斗技巧已认证。");
 }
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
 if(op==="acceptExpedition"||op==="claimExpedition"){
  const q=v.expeditionView.current,n=q&&w.npcs.find(n=>n.id===q.npc);
  if(!q||data.expedition!==q.id||!n||!q.near)throw Error("请实际到当前巡护委托居民身边3个合法格内。");
  if(op==="acceptExpedition"){
   if(!q.canAccept)throw Error("请完成上一幕认证，并达到当前等级且实际装备"+q.gearLabel+"。");
   const e=event(w,"adventure",n.name+"委托旅行者进行"+q.title+"：实际装备"+q.gearLabel+"挑战"+q.monsterName+"，返回交付证明。");
   Object.assign(e,{eventType:"adventureExpeditionAccepted",expeditionId:q.id,npcId:n.id});
   s.expeditions[q.id]={id:q.id,acceptedEventId:e.id,acceptedAt:e.at,acceptedLevel:v.level,acceptedGear:v.gear[q.slot]};
   remember(n,e,"我请旅行者进行"+q.title+"。实际装备"+q.gearLabel+"并击败"+q.monsterName+"后回来。");
   return commit("已接取"+q.title+"："+ADVENTURE_ZONES[q.zone].name+"实际击败"+q.monsterName+"，再回来找"+n.name+"。");
  }
  if(!q.canClaim)throw Error("需要接取后保持规定装备实际击败"+q.monsterName+"，每幕奖励只能领取一次。");
  const before=n.relationships.player||0;p.coins+=q.reward;changeRelationship(n,"player",q.relation);
  const e=event(w,"adventure","旅行者完成"+q.title+"：实际装备"+q.gearLabel+"击败"+q.monsterName+"并返回向"+n.name+"交付证明，获"+q.reward+"星币。");
  Object.assign(e,{eventType:"adventureExpeditionCompleted",expeditionId:q.id,npcId:n.id,reward:q.reward,evidenceIds:[q.record.acceptedEventId,q.record.defeatEventId]});
  s.expeditions[q.id]={...q.record,completionEventId:e.id,completedAt:e.at};remember(n,e,"旅行者亲自返回提交"+q.title+"的实际战斗证明，我已核验并发放认证奖励。");
  return commit(q.title+"认证完成！"+q.reward+" 星币、"+n.name+"好感 +"+(n.relationships.player-before)+(q.chapter===4?" · 获得岚石守望者称号。":q.chapter===3?" · 获得星灯巡护者称号，开启高地进阶冒险。":" · 开启下一幕冒险准备。"));
 }
 if(op==="acceptDailyPatrol"||op==="claimDailyPatrol"||op==="returnDailyPatrol"){
  const base=v.dailyPatrolView,q=op==="acceptDailyPatrol"&&base?.status==="available"?base.options.find(x=>x.id===data.patrol):base,n=q&&w.npcs.find(n=>n.id===q.npc);
  if(!q||data.patrol!==q.id||!n||!q.near)throw Error("请实际到今日巡护委托居民身边3个合法格内。");
  if(op==="acceptDailyPatrol"){
   if(!q.canAccept)throw Error("今日巡护已接取或领过奖励。");
   const e=event(w,"adventure",n.name+"请旅行者进行"+q.title+"，实际击败"+q.count+"只"+q.monsterName+"后再回访。");
   Object.assign(e,{eventType:"adventureDailyPatrolAccepted",patrolId:q.id,npcId:n.id});s.dailyPatrol={id:q.id,acceptedAt:e.at,acceptedEventId:e.id,acceptedLevel:v.level,defeats:[]};remember(n,e,"我请旅行者进行"+q.title+"，等待当次实际战斗证明及回访。");
   return commit("已接取"+q.title+" · 0/"+q.count+"，完成后回访"+n.name+"。");
  }
  if(op==="returnDailyPatrol"){
   if(!q.canReturn)throw Error("仅可每天一次退回尚未取得战斗证明的巡护；已完成或有进度的委托保留。");
   const e=event(w,"adventure","旅行者亲自向"+n.name+"退回尚未开始战斗的"+q.title+"，未获得奖励。");
   Object.assign(e,{eventType:"adventureDailyPatrolReturned",patrolId:q.id,npcId:n.id,evidenceIds:[q.record.acceptedEventId]});
   s.dailyPatrolReturn={id:q.id,acceptedEventId:q.record.acceptedEventId,eventId:e.id,at:e.at};delete s.dailyPatrol;remember(n,e,"旅行者亲自退回了尚未开始战斗的"+q.title+"；没有发放奖励。");
   return commit("已退回未开战的巡护，可重新选择；今日不能再次退回。");
  }
  if(!q.canClaim)throw Error("请实际完成当次巡护；每天至多领取一次奖励。");
  const before=n.relationships.player||0;p.coins+=q.reward;changeRelationship(n,"player",q.relation);
  const e=event(w,"adventure","旅行者完成"+q.title+"，亲自向"+n.name+"交付"+q.count+"次实际战斗证明，获得"+q.reward+"星币。");
  Object.assign(e,{eventType:"adventureDailyPatrolCompleted",patrolId:q.id,npcId:n.id,reward:q.reward,evidenceIds:[q.record.acceptedEventId,...q.record.defeats.map(p=>p.eventId)]});
  s.dailyPatrol={...q.record,completionEventId:e.id,completedAt:e.at};remember(n,e,"旅行者完成了"+q.title+"并回访，我核验了实际战斗证明。");
  return commit(q.title+"完成！"+q.reward+"星币、"+n.name+"好感 +"+(n.relationships.player-before)+"。明日可再接取。");
 }
 if(op==="strike"||op==="powerStrike"||op==="guardStrike"){
  const power=op==="powerStrike",guard=op==="guardStrike";
  let m=typeof data.target==="string"&&v.monsters.find(m=>m.id===data.target);
  if(!m||!m.near)throw Error("先走到野外小怪相邻的可通行格。");
  if(!m.alive)throw Error("小怪正在重新出现，请稍候。");
  if(m.behavior==="returning")throw Error("小怪正在安全归位，恢复巡逻后再挑战。");
  if(v.level<m.level)throw Error("需要达到 Lv."+m.level+" 再挑战。");
  if(v.cooldown>0)throw Error("攻击冷却中，请稍候。");
  if(power&&(v.level<2||s.focus!==ADVENTURE_FOCUS_MAX))throw Error("蓄力斩需要 Lv.2 并积满3点战意。");
  if(guard&&(v.level<2||s.focus<1))throw Error("守势斩需要 Lv.2 和至少1点战意。");
  if(guard&&!m.guardWindow)throw Error("守势斩需要当前目标正在预警的最后0.9秒，且尚未架起守势。");
  if(!Number.isSafeInteger(now)||now<0)throw Error("攻击时间无效。");
  // Due enemy actions settle first, at the server clock, so repeated
  // sword input cannot skip a telegraph or retroactively block it.
  const lethal=!m.trialShield&&m.currentHP<=(power?m.powerDamage:m.damage)+(guard?0:m.counterBonus||0);
  if(lethal&&!adventureVictoryReward(v,m,p.coins)?.canSettle)throw Error("钱包已满，无法结算。");
  let accompanying={},prefix="";
  const prior=s.wildThreat;
  if(prior&&(now>=prior.nextAt||now<prior.lastAt)){
   const pulse=adventurePulse(w,s,v,now);
   if(pulse.relocated)return pulse;
   if(pulse.adventureThreatEffect)accompanying.adventureThreatEffect=pulse.adventureThreatEffect;
   if(pulse.adventureMovement)accompanying.adventureMovement=pulse.adventureMovement;
   if(pulse.receipt)prefix=pulse.receipt+" · ";
   v=adventureView(w,now);m=v.monsters.find(a=>a.id===data.target);
   if(!m?.near||!m.available)return commit(pulse.receipt||"敌人位置已改变，请重新靠近。",accompanying);
  }
  if(m.trialShield)return echoTrialStrike(w,s,v,m,now,power,guard,accompanying,prefix);
  const baseDamage=power?m.powerDamage:m.damage,bonus=guard?0:m.counterBonus||0;
  const shellBreak=power&&m.shellBreakReady===true&&adventureShellBreakWindow(m,s.wildThreat,now,baseDamage);
  if(bonus&&m.currentHP<=baseDamage+bonus&&!adventureVictoryReward(v,m,p.coins)?.canSettle)throw Error("钱包已满，无法结算。");
  let hp=Math.max(0,m.currentHP-baseDamage-bonus),damage=m.currentHP-hp;
  const recoveryBonus=Math.max(0,damage-Math.min(baseDamage,m.currentHP));
  if(bonus&&s.wildThreat?.id===m.id)delete s.wildThreat.counterReady;
  const counterText=recoveryBonus?" · 时机反击 +"+recoveryBonus+" HP":"";
  s.focus=power?0:guard?s.focus-1:Math.min(ADVENTURE_FOCUS_MAX,s.focus+1);
  s.lastAttackAt=now;
  const skillProof=power&&damage>0&&adventureTacticsProof(w,s,"power",m,damage);if(skillProof)prefix+="技巧练习：蓄力命中 ✓ · ";
  if(hp===0){
   const reward=adventureVictoryReward(v,m,p.coins);if(!reward?.canSettle)throw Error("钱包已满，无法结算。");
   s.enemies[m.id]={hp:0,respawnAt:w.minute+ADVENTURE_RESPAWN_MIN,x:m.x,y:m.y};if(s.wildThreat?.id===m.id)delete s.wildThreat;s.xp+=reward.xp;s.kills=Math.min(999999,s.kills+1);
   s.loot[reward.loot]+=reward.quantity;p.coins+=reward.coins;
   const {level,levelUp,xp:actualXP,quantity:actualLoot}=reward;s.hp=Math.min(adventureMaxHP(level),s.hp+adventureMaxHP(level)-v.maxHP);
   const discovering=!s.bestiary[m.kind],receipt=(power?"蓄力斩 · ":guard?"守势斩 · ":"")+"击败"+m.name+"！经验 +"+actualXP+"，星币 +"+m.coins+"，"+ADVENTURE_LOOT[m.loot].name+" ×"+actualLoot+(levelUp?" · 升至 Lv."+level+"！":"")+(discovering?" · 新图鉴收录":"")+counterText;
   const e=event(w,"adventure",receipt);Object.assign(e,{eventType:"adventureVictory",monsterId:m.id,xp:actualXP,coins:m.coins,loot:m.loot,quantity:actualLoot,level});
   if(discovering)s.bestiary[m.kind]={monsterId:m.id,at:e.at,eventId:e.id};
   if(s.training&&!s.training.defeatEventId&&m.kind==="slime"&&m.zone==="grove"&&e.id>s.training.acceptedEventId)s.training={...s.training,monsterId:m.id,defeatEventId:e.id,defeatedAt:e.at};
   const patrol=adventureRecordExpeditionVictory(s,v,m,e),daily=adventureDailyPatrolVictory(s,m,e);
   return commit(prefix+receipt+(daily?" · "+daily.title+" "+daily.progress+"/"+daily.count+(daily.progress===daily.count?"，回访"+daily.npcName:""):"")+(patrol?" · "+patrol.title+"证明已取得，回访"+patrol.npcName:""),{...accompanying,adventureEffect:{target:m.id,x:m.x,y:m.y,damage,counter:0,victory:true,levelUp,power,guard,blocked:0,...(recoveryBonus?{recoveryBonus}:{})},relocated:false});
  }
  // Attacking never inflicts involuntary damage or postpones an existing
  // enemy windup. The first valid surviving target gets a real telegraph.
  if(shellBreak){s.wildThreat=adventureCreateThreat(m,"recover",now,hp,p);prefix+="晶壳破招！本次敌攻已中断 · ";}
  else if(!s.wildThreat)s.wildThreat=adventureCreateThreat(m,"windup",now,hp,p);
  const current=s.wildThreat?.id===m.id?s.wildThreat:null;
  s.enemies[m.id]={hp,x:m.x,y:m.y,chasing:false,...(current?{alert:true}:m.groupWaiting?{groupWaiting:true}:{})};
  const guarded=guard&&adventureGuardWindow(current,m.id,now);
  if(guarded)current.guardAt=now;
  return commit(prefix+(power?"蓄力斩命中 ":guard?"守势斩命中 ":"命中 ")+m.name+" −"+damage+" HP"+counterText+(guard?(guarded?" · 守势已就绪":" · 尚未接住预警"):""),{...accompanying,adventureEffect:{target:m.id,x:m.x,y:m.y,damage,counter:0,victory:false,power,guard,blocked:0,...(recoveryBonus?{recoveryBonus}:{}),...(guarded?{guardArmed:true}:{}),...(shellBreak?{shellBreak:true}:{})}});
 }
 if(op==="sellLoot"||op==="sellSurplus"){
  const item=typeof data.item==="string"&&v.sellChoices.find(g=>g.id===data.item),batch=op==="sellSurplus";
  if(!item?.canSell)throw Error("请实际到晨曦集市3个合法格内，并持有可出售的战利品。");
  // A separate explicit batch action protects every still-unowned recipe.
  // A stale displayed amount must never sell a different amount silently.
  if(batch&&(!item.canSellSurplus||!Number.isSafeInteger(data.quantity)||data.quantity!==item.surplus))throw Error("可安全出售的余量已变化，请重新确认数量；打造材料不会自动出售。");
  const quantity=batch?item.surplus:1,coins=quantity*item.salePrice;
  s.loot[item.id]-=quantity;p.coins+=coins;
  const receipt="出售"+item.name+" ×"+quantity+"，获得 "+coins+" 星币。"+(batch?" 已保留未打造装备所需材料。":"");
  const e=event(w,"adventure",receipt);Object.assign(e,{eventType:"adventureLootSale",itemId:item.id,quantity,coins});return commit(receipt);
 }
 if(op==="saveLoadout"||op==="applyLoadout"){
  const choice=v.loadoutView.find(x=>x.id===data.loadout),saving=op==="saveLoadout";
  if(!choice||!(saving?choice.canSave:choice.canApply))throw Error("请在小镇安全位置明确选择可保存或可切换的装备方案。");
  if(saving){s.loadouts={...(s.loadouts||{}),[choice.id]:{...s.gear}};return commit("已保存方案 "+choice.id+" · "+ADVENTURE_GEAR[s.gear.weapon].name+"、"+ADVENTURE_GEAR[s.gear.armor].name)}
  s.gear={...choice.gear};const stats=adventureStats(s);return commit("已切换方案 "+choice.id+" · 攻击 "+stats.attack+" · 防御 "+stats.defense+"，生命、战意不变。");
 }
 if(op==="unlockVariant"){
  const g=typeof data.item==="string"&&v.gearChoices.find(g=>g.id===data.item);
  if(!g?.variantFrom||!g.canAcquire)throw Error("请在齿轮工坊达到等级、拥有原装备并保留实际击败证明，再解锁装备变体。");
  s.owned.push(g.id);const receipt="解锁"+g.name+"（尚未装备）；原装备、星币与材料保留。",e=event(w,"adventure",receipt);
  Object.assign(e,{eventType:"adventureVariant",itemId:g.id,source:g.variantFrom,proofEventId:s.bestiary[g.proofKind].eventId});return commit(receipt);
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
 if(op==="eatMeal"){
  const meal=typeof data.item==="string"&&v.meals.choices.find(m=>m.id===data.item);
  if(!meal?.canEat)throw Error("仅在实际野区脱战且生命未满时，可以食用一份实际持有的准备餐。");
  const before=s.hp;recordCollection(p);p.inventory={...p.inventory};if(--p.inventory[meal.id]===0)delete p.inventory[meal.id];s.hp+=meal.gain;
  const receipt="野外食用"+meal.name+" ×1，生命 +"+meal.gain+"（"+before+"→"+s.hp+"）。";
  const e=event(w,"adventure",receipt);Object.assign(e,{eventType:"adventureMeal",itemId:meal.id,quantity:1,healed:meal.gain});
  return commit(receipt,{adventureMealEffect:{itemId:meal.id,gain:meal.gain,x:p.x,y:p.y}});
 }
 if(op==="potion"){
  if(s.hp>=v.maxHP||s.potions<1)throw Error("当前没有可使用的恢复药，或生命值已满。");
  const before=s.hp,gain=Math.min(18,v.maxHP-s.hp);s.potions--;s.hp+=gain;return commit("饮用恢复药 ×1，生命 +"+gain+"。",{adventurePotionEffect:{gain,before,after:s.hp,potions:s.potions,x:p.x,y:p.y}});
 }
 if(op==="repairStarCamp"){
  const c=v.campView;if(!c?.canRepair)throw Error("实际击败霜晶螺、达到 Lv.11，并在星潮营地安全相邻格备齐2星砂晶和12星币；已修复不可重复。");
  s.loot.starOre-=c.ore;p.coins-=c.price;
  const e=event(w,"adventure","旅人用实得星砂晶修复个人星潮营地的补给棚。");Object.assign(e,{eventType:"starCampRepaired",campId:c.id,ore:c.ore,coins:c.price,evidenceId:s.bestiary.frostSnail.eventId});
  s.camp={eventId:e.id,at:e.at,frostEventId:s.bestiary.frostSnail.eventId};
  return commit("星潮营地已修复 · 消耗2星砂晶与12星币；此后在安全近处免费休整。");
 }
 if(op==="rest"){
  if(!v.nearRest||s.hp>=v.maxHP)throw Error("在星灯广场或云朵咖啡馆3个合法格内、已修复的个人星潮营地安全近处可免费休整，生命满时无需休整。");
  s.hp=v.maxHP;return commit("休整完成，生命已恢复至 "+s.hp+"。");
 }
 throw Error("未知冒险操作。");
}
