import assert from "node:assert/strict";
import {test} from "node:test";
import {DatabaseSync} from "node:sqlite";
import {readFileSync,readdirSync} from "node:fs";
import vm from "node:vm";
import {gzipSync} from "node:zlib";
import {prepareStateSections,compactStateResponse,expandStateResponse} from "../worker/index.js";
import {harborCatchView,harborBreakView,harborBreakOpenAction,professionView,RUINS_SURVEY_SITES,RUINS_SURVEY_CONSOLE,ruinsSurveyRecord,ruinsSurveyView,ruinsSurveyReply,adventureThreatTiles,adventureThreatRadius,adventureThreatInRange,adventureRuneCaster,adventureTideLine,adventureOuterRing,adventureThreatHits,workshopMaterialShares,workshopMaterialRelays,workshopMaterialWordOfMouth,workshopMaterialReply,workshopMaterialView,workshopMaterialAction,workshopMaterialRecords,workshopMaterialTick,ADVENTURE_DAILY_PATROLS,adventureDailyPatrolView,adventureDailyPatrolForNPC,adventureDailyPatrolGuide,initialWorld,pathTo,movePlayer,movePlayerPath,route,farmAction,fishAction,economyAction,advanceLife,recipeIngredientGuide,ADVENTURE_ZONES,ADVENTURE_MONSTERS,ADVENTURE_GEAR,adventureLevel,adventureState,adventureView,adventureThreatCandidate,adventureDodgePlan,adventureThreatProgress,ADVENTURE_RHYTHMS,adventureAction,adventureNear,adventureTerritory,adventureTerritoryOwner,adventureTerritoryRoute,adventureReturnPlan,adventureReturning,adventureRetreatPath,adventureDistance,adventurePatrol,ADVENTURE_TRAINING,adventureTrainingRecord,adventureTrainingView,adventureTrainingGuide,adventureDefeatLedger,adventureBestiaryView,questAction,mapLegalRadiusRoute,adventureTrainingReply,retainMemory,ruleReply,adventureVictoryReward,adventureNormalRisk,adventureSafeRestTarget,adventureMealView,ADVENTURE_MEAL_HP,breadShopView,ADVENTURE_EXPEDITIONS,adventureExpeditionRecords,adventureExpeditionView,adventureJourneyGuide,adventureRuinsGuide,adventureMirrorGuide,adventureStarGuide,STAR_ISLAND_CAMP,adventureCampRecord,adventureExpeditionReply} from "../worker/index.js";

const find=(w,id,now=100000)=>adventureView(w,now).monsters.find(m=>m.id===id);
const go=(w,id)=>movePlayer(w,find(w,id));
const strike=(w,id,now)=>adventureAction(w,{operation:"strike",target:id,damage:999,level:99,xp:99999,coins:99999},now);
const defeat=(w,id,now)=>{go(w,id);let result;for(let i=0;i<30;i++){result=strike(w,id,now+=600);if(result.adventureEffect.victory)return now;if(result.relocated)throw Error("defeated in fixture")}throw Error("combat never finished")};

test("legacy saves get a read-only starter profile; all twenty monsters are on reachable wild tiles",()=>{
 const w=initialWorld(),before=structuredClone(w),v=adventureView(w,100000);
 assert.equal(v.level,1);assert.equal(v.hp,36);assert.equal(v.attack,6);assert.equal(v.defense,1);assert.equal(v.potions,1);assert.deepEqual(w,before);
 assert.equal(v.monsters.length,20);assert.equal(new Set(v.monsters.map(m=>m.id)).size,20);
 for(const m of v.monsters){assert.ok(pathTo(w.player,m)?.length>0);const z=ADVENTURE_ZONES[m.zone];assert.ok(m.x>=z.minX&&m.x<=z.maxX&&m.y>=z.minY&&m.y<=z.maxY);assert.equal(m.near,false);assert.equal(m.eligible,false)}
 assert.throws(()=>strike(w,"moss1",100000),/相邻/);assert.throws(()=>strike(w,"bai",100000),/相邻/);assert.deepEqual(w,before);
 assert.equal(adventureLevel(23),1);assert.equal(adventureLevel(24),2);assert.equal(adventureLevel(72),3);
});

test("authoritative damage, cooldown, loot, experience, one reward and timed respawn",()=>{
 let w=initialWorld();go(w,"moss1");
 const a=strike(w,"moss1",100000);assert.equal(a.adventureEffect.damage,6);assert.equal(a.adventureEffect.counter,0);assert.equal(find(w,"moss1",100000).currentHP,6);assert.equal(adventureState(w).hp,36);assert.equal(adventureState(w).wildThreat.nextAt,101100);
 const prior=structuredClone(w);assert.throws(()=>strike(w,"moss1",100100),/冷却/);assert.deepEqual(w,prior);
 const win=strike(w,"moss1",100600);assert.equal(win.adventureEffect.victory,true);assert.equal(adventureState(w).xp,12);assert.equal(w.player.coins,33);assert.equal(adventureState(w).loot.mossGel,1);assert.equal(find(w,"moss1").alive,false);assert.equal(find(w,"moss1").remaining,60);
 const after=structuredClone(w);assert.throws(()=>strike(w,"moss1",101200),/重新出现/);assert.deepEqual(w,after);
 w=JSON.parse(JSON.stringify(w));assert.equal(adventureState(w).kills,1);
 w.minute+=59;assert.equal(find(w,"moss1").alive,false);w.minute++;assert.equal(find(w,"moss1").currentHP,12);
 const xp=adventureState(w).xp;go(w,"moss2");let now=defeat(w,"moss2",101200);assert.equal(adventureState(w).xp,xp+12);assert.equal(adventureView(w,now).level,2);assert.equal(adventureView(w,now).maxHP,42);
 assert.equal(w.events.filter(e=>e.eventType==="adventureVictory").length,2);
});

test("gear, forge and healing are gated by actual location, owned materials, cost and phase",()=>{
 const w=initialWorld(),inventory={sunroot:2};w.player.inventory=inventory;
 assert.throws(()=>adventureAction(w,{operation:"buy",item:"ironSword"},100000),/工坊/);
 assert.throws(()=>adventureAction(w,{operation:"equip",item:"ironSword"},100000),/拥有/);
 movePlayer(w,{x:36,y:8});assert.throws(()=>adventureAction(w,{operation:"forge",item:"forestBlade"},100000),/材料/);
 adventureAction(w,{operation:"buy",item:"ironSword"},100000);assert.equal(w.player.coins,20);assert.equal(adventureView(w).attack,6);
 assert.throws(()=>adventureAction(w,{operation:"buy",item:"ironSword"},100001),/未拥有/);
 adventureAction(w,{operation:"equip",item:"ironSword"},100000);assert.equal(adventureView(w).attack,9);
 adventureAction(w,{operation:"buy",item:"leather"},100000);adventureAction(w,{operation:"equip",item:"leather"},100000);assert.equal(adventureView(w).defense,3);
 let now=100000;go(w,"bat1");assert.throws(()=>strike(w,"bat1",now),/Lv.2/);
 for(const id of ["moss1","moss2","moss3","bat1"])now=defeat(w,id,now);
 assert.equal(adventureView(w,now).level,2);assert.equal(adventureState(w).loot.mossGel,3);assert.equal(adventureState(w).loot.wing,1);
 movePlayer(w,{x:36,y:8});const coins=w.player.coins;adventureAction(w,{operation:"forge",item:"forestBlade"},now);
 assert.equal(w.player.coins,coins-6);assert.equal(adventureState(w).loot.mossGel,0);assert.equal(adventureState(w).loot.wing,0);
 const atk=adventureView(w,now).attack;adventureAction(w,{operation:"equip",item:"forestBlade"},now);assert.equal(adventureView(w,now).attack,atk+3);
 adventureAction(w,{operation:"buyPotion"},now);assert.equal(adventureState(w).potions,2);
 const hp=adventureState(w).hp;if(hp<adventureView(w).maxHP){adventureAction(w,{operation:"potion"},now);assert.equal(adventureState(w).hp,Math.min(adventureView(w).maxHP,hp+18));assert.equal(adventureState(w).potions,1)}
 assert.deepEqual(w.player.inventory,inventory);
});

test("defeat is bounded, retains inventory and progress, and recovers without forged travel evidence",()=>{
 const w=initialWorld();w.player.inventory={honeyBread:2};go(w,"moss1");w.player.adventure={...adventureState(w),hp:1};w.player.restBench={id:"pond"};
 const before={coins:w.player.coins,inventory:structuredClone(w.player.inventory),quest:structuredClone(w.quest)};const opener=strike(w,"moss1",100000);assert.equal(opener.adventureEffect.counter,0);assert.equal(adventureState(w).hp,1);const res=strike(w,"moss1",101100);
 assert.equal(res.relocated,true);assert.equal(res.adventureThreatEffect.defeat,true);assert.equal(res.adventureEffect,undefined);assert.deepEqual([w.player.x,w.player.y],[12,10]);assert.equal(adventureState(w).hp,18);assert.equal(adventureState(w).xp,0);assert.equal(adventureState(w).kills,0);assert.equal(find(w,"moss1").currentHP,12);
 assert.equal(w.player.coins,before.coins);assert.deepEqual(w.player.inventory,before.inventory);assert.deepEqual(w.quest,before.quest);assert.equal(w.player.restBench,undefined);
 assert.equal(w.events.at(-1).eventType,"adventureFaint");
 adventureAction(w,{operation:"rest"},101000);assert.equal(adventureState(w).hp,36);assert.throws(()=>adventureAction(w,{operation:"rest"},101000),/生命满/);
 assert.throws(()=>adventureAction(w,{operation:"potion"},101000),/已满/);
});

const mkDB=()=>{let db=new DatabaseSync(":memory:");db.exec(readdirSync("drizzle").filter(p=>p.endsWith(".sql")).sort().map(p=>readFileSync("drizzle/"+p,"utf8")).join("\n").replaceAll("--> statement-breakpoint",""));return {prepare(sql){return{bind(...vals){const execute=()=>({meta:{changes:Number(db.prepare(sql).run(...vals).changes)}});return{execute,async run(){return execute()},async first(){return db.prepare(sql).get(...vals)||null},async all(){return {results:db.prepare(sql).all(...vals)}}}}}},async batch(stmts){db.exec("BEGIN");try{const results=stmts.map(s=>s.execute());db.exec("COMMIT");return results}catch(e){db.exec("ROLLBACK");throw e}}}};
test("real API isolates PvE per player and world; simultaneous strike cannot double debit or reward",async()=>{
 const env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,world="public",body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const action=async(uid,state,world,type,data)=>call(uid,world,{revision:state.revision,playerRevision:state.playerRevision,type,...data});
 try{
  let a=(await call("a")).j,b=(await call("b")).j;
  const m=ADVENTURE_MONSTERS.moss1,aGo=await action("a",a,"public","move",{x:m.x,y:m.y});assert.equal(aGo.status,200);a=aGo.j;
  const bGo=await action("b",b,"public","move",{x:m.x,y:m.y});assert.equal(bGo.status,200);b=bGo.j;
  const hits=await Promise.all([action("a",a,"public","adventure",{operation:"strike",target:"moss1",damage:999}),action("a",a,"public","adventure",{operation:"strike",target:"moss1",damage:999})]);
  assert.deepEqual(hits.map(r=>r.status).sort(),[200,409]);a=hits.find(r=>r.status===200).j;assert.equal(a.adventureEffect.damage,6);assert.equal(find(a.world,"moss1",now).currentHP,6);
  now+=600;const win=await action("a",a,"public","adventure",{operation:"strike",target:"moss1",xp:9999});assert.equal(win.status,200);assert.equal(win.j.adventureEffect.victory,true);assert.equal(adventureState(win.j.world).xp,12);assert.equal(win.j.world.player.coins,33);
  const reload=(await call("a")).j;assert.equal(adventureState(reload.world).kills,1);assert.equal(find(reload.world,"moss1",now).alive,false);
  const other=(await call("b")).j;assert.equal(adventureState(other.world).xp,0);assert.equal(find(other.world,"moss1",now).currentHP,12);assert.equal(other.world.player.coins,30);assert.ok(other.world.visitors.every(p=>!("adventure" in p)));
  const personal=(await call("a","private")).j;assert.equal(adventureState(personal.world).xp,0);assert.equal(personal.world.player.coins,30);
  const pGo=await action("a",personal,"private","move",{x:m.x,y:m.y});assert.equal(pGo.status,200);
  const pHit=await action("a",pGo.j,"private","adventure",{operation:"strike",target:"moss1"});assert.equal(pHit.status,200);assert.equal(find(pHit.j.world,"moss1",now).currentHP,6);assert.equal(find((await call("a")).j.world,"moss1",now).alive,false);
  assert.equal(win.j.model.used,0);
 }finally{Date.now=origNow}
});

test("client target selection uses actual nearby enemy and explicit selection; stale UI cannot dispatch",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),piece=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
 const calls=[],s={epoch:1,mode:"public"},c=vm.createContext({adventureControlNow:()=>Date.now(),worldEpoch:1,worldMode:"public",W:{player:{x:53,y:26,coins:30}},adventurePending:null,ADVENTURE_GEAR,adventureUILocked:()=>false,updateAdventureHUD(){},adventureView:()=>({hp:30,maxHP:36,potions:1,nearWorkshop:false,nearRest:false,monsters:[{id:"moss1",eligible:true,available:true,alive:true,near:true,x:53,y:26},{id:"moss2",eligible:false,available:true,alive:true,near:false,x:57,y:24}],gearChoices:[]}),act:(type,data)=>{calls.push([type,data]);return new Promise(resolve=>c.resolve=resolve)}});
 vm.runInContext(piece("function adventureContextCurrent(","function adventureUILocked(")+piece("function adventureTargetModel(","function adventureProgress(")+piece("async function runAdventureAction(","async function adventureTravel("),c);
 assert.equal(c.adventureTargetModel(c.W,c.adventureView(),"moss2").id,"moss2");assert.equal(c.adventureTargetModel(c.W,c.adventureView(),null).id,"moss1");
 assert.equal(await c.runAdventureAction({epoch:0,mode:"public"},"strike","moss1"),false);assert.equal(await c.runAdventureAction(s,"strike","moss2"),false);
 const p=c.runAdventureAction(s,"strike","moss1");assert.notEqual(c.adventurePending,null);c.adventureUILocked=()=>!!c.adventurePending;assert.equal(await c.runAdventureAction(s,"strike","moss1"),false);
 c.resolve(true);assert.equal(await p,true);assert.equal(c.adventurePending,null);assert.deepEqual(JSON.parse(JSON.stringify(calls)),[["adventure",{operation:"strike",target:"moss1"}]]);
});

test("Lv.2 charged slash consumes three actual normal-hit focus points, applies authoritative bonus and shares cooldown",()=>{
 const w=initialWorld(),view=(t=100000)=>adventureView(w,t),power=(id,t)=>adventureAction(w,{operation:"powerStrike",target:id,damage:999,focus:999},t);
 go(w,"moss1");assert.equal(view().focus,0);assert.throws(()=>power("moss1",100000),/Lv.2/);assert.equal(view().focus,0);
 let now=defeat(w,"moss1",100000);assert.equal(view(now).focus,2);go(w,"moss2");strike(w,"moss2",now+=600);assert.equal(view(now).focus,3);assert.throws(()=>power("moss2",now+=600),/Lv.2/);
 strike(w,"moss2",now+=600);assert.equal(view(now).level,2);assert.equal(view(now).focus,3);
 go(w,"bat1");assert.throws(()=>power("bat1",now),/冷却/);const predicted=view(now+600).monsters.find(m=>m.id==="bat1");assert.equal(predicted.damage,7);assert.equal(predicted.powerDamage,12);assert.equal(predicted.powerEligible,true);
 const before=w.player.coins,r=power("bat1",now+=600);assert.equal(r.adventureEffect.power,true);assert.equal(r.adventureEffect.damage,12);assert.equal(view(now).focus,0);assert.equal(find(w,"bat1",now).currentHP,9);assert.equal(w.player.coins,before);
 const prior=structuredClone(w);assert.throws(()=>power("bat1",now+600),/战意/);assert.deepEqual(w,prior);
 strike(w,"bat1",now+=600);assert.equal(view(now).focus,1);strike(w,"bat1",now+=600);assert.equal(view(now).focus,2);assert.equal(w.player.coins,before+4);
 assert.equal(adventureState(JSON.parse(JSON.stringify(w))).focus,2);
});

test("battle shortcuts preserve native focused controls, default-prevented events and actual canvas keys",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),piece=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a))),seen=[];
 const map={closest:()=>null},button={closest:()=>({tagName:"BUTTON"})},c=vm.createContext({adventureControlNow:()=>Date.now(),gameShellActive:()=>true,adventurePanelOpen:false,gameDrawer:null,$:()=>({hidden:false}),adventureUILocked:()=>false,W:{},adventureView:()=>({}),adventureSelected:"moss1",adventureTargetModel:()=>({id:"moss1",eligible:true,powerEligible:true,guardEligible:true}),worldEpoch:1,worldMode:"public",document:{activeElement:map},runAdventureAction:(ctx,op,id)=>seen.push([op,id]),adventureFreeAttack:repeat=>seen.push(["free",!!repeat]),closeAdventurePanel:()=>seen.push(["close"])});
 Object.assign(c,{worldEpoch:1,worldMode:"public",adventureQuickDodge:null,mapView:"follow",gameFarmContext:null,gameFishContext:null,gameCookContext:null,adventureKeyboardHeld:new Map(),adventureKeyboardTap:null,adventureShiftIntent:null,adventureQueuedStrike:null,adventureStrideAttack:null,adventurePending:null,adventureStridePending:()=>false,adventureFreeSwing:null,ADVENTURE_TAP_BUFFER_MS:300,performance:{now:()=>1000},adventureSwingFacing:()=>"south",adventureContextCurrent:()=>true,adventureSwingCooldown:()=>false,adventureView:()=>({cooldown:0}),requestAdventureInput:(context,op,id)=>seen.push(op==="freeStrike"?["free",context.repeat]:[op,id]),adventureKeyboardTarget:(w,v,id,op)=>c.adventureTargetModel(w,v,id)});
 vm.runInContext(piece("function adventureNativeFocus(","function captureAdventureEffect("),c);
 const key=(k,target=map,opt={})=>{let prevented=0;const event={target,defaultPrevented:false,repeat:false,preventDefault(){prevented++},...opt};return {handled:c.handleAdventureKey(k,event),prevented}};
 for(const k of [" ","q","g"]){c.document.activeElement=button;assert.deepEqual(key(k,button),{handled:false,prevented:0});assert.deepEqual(key(k,map),{handled:false,prevented:0})}
 c.document.activeElement=map;assert.deepEqual(key(" ",button),{handled:false,prevented:0});
 assert.deepEqual(key(" ",map,{defaultPrevented:true}),{handled:false,prevented:0});assert.equal(seen.length,0);
 assert.deepEqual(key(" "),{handled:true,prevented:1});assert.deepEqual(key("q"),{handled:true,prevented:1});assert.deepEqual(key("g"),{handled:true,prevented:1});assert.deepEqual(seen,[["free",false],["powerStrike","moss1"],["guardStrike","moss1"]]);
 assert.deepEqual(key(" ",map,{repeat:true}),{handled:true,prevented:1});c.adventureTargetModel=()=>({id:"moss1",eligible:false,powerEligible:false});assert.deepEqual(key("q"),{handled:true,prevented:1});assert.deepEqual(key("g"),{handled:true,prevented:1});assert.deepEqual(seen.at(-1),["guardStrike","moss1"]);assert.equal(seen.length,3);
 c.adventurePanelOpen=true;c.document.activeElement=button;assert.deepEqual(key("escape",button),{handled:true,prevented:1});assert.deepEqual(seen.at(-1),["close"]);
});


test("all eight wild monsters patrol actual adjacent, distinct and passable tiles on the world clock",()=>{
 const w=initialWorld(),origin=structuredClone(w),positions=new Map();
 for(let step=0;step<=4;step++){
  w.minute=480+step*30;const view=adventureView(w,100000),next=new Set();
  for(const m of view.monsters){
   const prev=positions.get(m.id),z=ADVENTURE_ZONES[m.zone];
   assert.equal(m.behavior,"patrolling");assert.ok(m.x>=z.minX&&m.x<=z.maxX&&m.y>=z.minY&&m.y<=z.maxY);
   assert.ok(pathTo(w.player,m)?.length>0);
   assert.ok(!next.has(m.x+","+m.y));next.add(m.x+","+m.y);
   if(prev)assert.equal(pathTo(prev,m)?.length,1);
   if(step===4)assert.deepEqual([m.x,m.y],[ADVENTURE_MONSTERS[m.id].x,ADVENTURE_MONSTERS[m.id].y]);
   positions.set(m.id,m);
  }
 }
 w.minute=480;assert.deepEqual(w,origin);
});

test("moving target range is authoritative, injured targets hold position and respawn resumes patrol",()=>{
 let w=initialWorld();w.minute=540;movePlayer(w,ADVENTURE_MONSTERS.moss1);
 const moving=find(w,"moss1");assert.deepEqual([moving.x,moving.y],[55,26]);assert.equal(moving.near,false);
 assert.throws(()=>strike(w,"moss1",100000),/相邻/);assert.equal(adventureState(w).hp,36);
 go(w,"moss1");strike(w,"moss1",100000);w.minute+=30;
 w=JSON.parse(JSON.stringify(w));const hurt=find(w,"moss1");assert.deepEqual([hurt.x,hurt.y],[55,26]);assert.equal(hurt.behavior,"engaged");assert.equal(hurt.currentHP,6);
 const win=strike(w,"moss1",100600);assert.equal(win.adventureEffect.victory,true);assert.deepEqual([win.adventureEffect.x,win.adventureEffect.y],[55,26]);
 w.minute+=30;const dead=find(w,"moss1");assert.equal(dead.alive,false);assert.deepEqual([dead.x,dead.y],[55,26]);w.minute+=30;assert.equal(find(w,"moss1").behavior,"patrolling");assert.equal(find(w,"moss1").currentHP,12);
});


test("local adventure workshop entry uses legal range and real purchasable or craftable equipment, preserving prior services",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),w=initialWorld(),rows=[{id:"workshop-shop"},{id:"workshop-puzzle"},{id:"workshop"}],ctx=vm.createContext({adventureControlNow:()=>Date.now(),MAP_CONFIG:{places:{workshop:{x:36,y:8}}},adventureNear,adventureView,workshopMaterialView,mapRoute:pathTo});
 vm.runInContext(source.slice(source.indexOf("function adventureWorkshopRows("),source.indexOf("function openAdventurePanel("))+source.slice(source.indexOf("function adventureMirrorWorkshopChoice("),source.indexOf("function adventureMirrorWorkshopHTML(")),ctx);
 assert.equal(ctx.adventureWorkshopRows(w,rows),rows);movePlayer(w,{x:36,y:8});
 const before=structuredClone(w),local=ctx.adventureWorkshopRows(w,rows);assert.equal(local[0].entry,"adventure:workshop");assert.equal(local[0].status,"可购买 2 件");assert.equal(local[0].distance,0);assert.equal(local[1].entry,"adventure:samples");assert.deepEqual([...local.slice(2)],rows);assert.deepEqual(w,before);
 adventureAction(w,{operation:"buy",item:"ironSword"},100000);assert.equal(ctx.adventureWorkshopRows(w,rows)[0].status,"可购买 1 件");
 w.player.adventure={...adventureState(w),xp:24,loot:{mossGel:3,wing:1,shard:0}};assert.equal(ctx.adventureWorkshopRows(w,rows)[0].status,"可打造 1 件");
 movePlayer(w,{x:40,y:8});assert.equal(ctx.adventureWorkshopRows(w,rows),rows);
});


test("wild chase is triggered only by a real attack and follows legal accepted steps; safe retreat returns without reward",()=>{
 let w=initialWorld();movePlayer(w,{x:53,y:25});
 assert.equal(find(w,"moss1").behavior,"patrolling");const passive=movePlayerPath(w,{steps:[{x:53,y:24}]});assert.equal(passive.adventureMovement,undefined);assert.equal(adventureState(w).hp,36);
 movePlayer(w,{x:53,y:25});strike(w,"moss1",100000);
 const prior=structuredClone(w);assert.throws(()=>movePlayerPath(w,{steps:[{x:53,y:24},{x:50,y:24}]}),/不可通行/);assert.deepEqual(w,prior);
 const chase=movePlayerPath(w,{steps:[{x:53,y:24},{x:52,y:24}]});
 assert.deepEqual(chase.adventureMovement.routes.moss1,[{x:53,y:25},{x:53,y:24}]);assert.deepEqual(chase.adventureMovement.disengaged,[]);
 const hunted=find(w,"moss1");assert.equal(hunted.behavior,"pursuing");assert.equal(hunted.currentHP,6);assert.deepEqual([hunted.x,hunted.y],[53,24]);assert.ok(hunted.near);assert.equal(adventureState(w).hp,36);
 const route=adventureView(w).retreatPath;assert.ok(route?.length);assert.equal(route.length,1);assert.equal(route[0].y,23);
 const escaped=movePlayer(w,route.at(-1));assert.deepEqual(escaped.adventureMovement.disengaged,["moss1"]);assert.equal(adventureView(w).zone,null);assert.equal(adventureView(w).retreatPath,null);assert.equal(adventureState(w).hp,36);assert.equal(w.player.coins,30);assert.equal(adventureState(w).xp,0);assert.equal(adventureState(w).kills,0);
 let m=find(w,"moss1");assert.equal(m.behavior,"returning");assert.equal(m.currentHP,12);assert.equal(m.available,false);const returnStart={x:m.x,y:m.y};
 w=JSON.parse(JSON.stringify(w));movePlayer(w,returnStart);assert.throws(()=>strike(w,"moss1",101000),/归位/);
 let count=0;
 while(m.behavior==="returning"&&count++<20){w.minute+=30;let next=find(w,"moss1");assert.ok(adventureDistance(m,next)<=1);assert.ok(adventureTerritory(ADVENTURE_MONSTERS.moss1,next));m=next}
 assert.equal(m.behavior,"patrolling");assert.equal(m.currentHP,12);assert.deepEqual([m.x,m.y],[adventurePatrol(ADVENTURE_MONSTERS.moss1,w.minute).x,adventurePatrol(ADVENTURE_MONSTERS.moss1,w.minute).y]);
 assert.equal(adventureState(w).hp,36);assert.equal(w.events.filter(e=>e.eventType==="adventureVictory").length,0);
});

test("all territories are disjoint and connected; return plans use actual adjacent paths to scheduled patrol points",()=>{
 const count={};for(const zone of Object.values(ADVENTURE_ZONES)){
  for(let y=zone.minY;y<=zone.maxY;y++)for(let x=zone.minX;x<=zone.maxX;x++){
   const p={x,y},id=adventureTerritoryOwner(zone.id,p);if(!id)continue;
   const m=ADVENTURE_MONSTERS[id];if(!adventureTerritory(m,p))continue;
   count[id]=(count[id]||0)+1;assert.ok(adventureTerritoryRoute(m,m,p));
   assert.equal(Object.values(ADVENTURE_MONSTERS).filter(q=>adventureTerritory(q,p)).length,1);
   for(let phase=0;phase<4;phase++){
    const minute=480+phase*30,plan=adventureReturnPlan(m,p,minute);assert.ok(plan);assert.ok(plan.path.length<=(plan.end-minute)/30);
    let prior=p;for(const q of plan.path){assert.equal(adventureDistance(prior,q),1);assert.ok(adventureTerritory(m,q));prior=q}
    assert.deepEqual(prior,adventurePatrol(m,plan.end));const record={hp:m.hp,x,y,returnMinute:minute};
    assert.deepEqual(adventureReturning(m,record,minute)?.position,p);assert.equal(adventureReturning(m,record,plan.end),null);
   }
  }
 }assert.equal(Object.keys(count).length,20);assert.ok(Object.values(count).every(n=>n>=4));
 const w=initialWorld();assert.equal(adventureRetreatPath(w.player),null);
});

test("public API returns personal chase path and retreat receipt without leaking to another account or private save",async()=>{
 const env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,world="public",body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const act=async(uid,state,world,type,data)=>call(uid,world,{revision:state.revision,playerRevision:state.playerRevision,type,...data});
 try{
  let a=(await call("chaser")).j,b=(await call("other")).j;
  const to={x:53,y:25};a=(await act("chaser",a,"public","move",to)).j;b=(await act("other",b,"public","move",to)).j;
  const hit=await act("chaser",a,"public","adventure",{operation:"strike",target:"moss1"});assert.equal(hit.status,200);a=hit.j;
  const steps=[{x:53,y:24},{x:52,y:24}],moved=await act("chaser",a,"public","movePath",{steps,adventureMovement:{disengaged:["moss2"]}});assert.equal(moved.status,200);a=moved.j;
  assert.deepEqual(a.adventureMovement.routes.moss1,[{x:53,y:25},{x:53,y:24}]);assert.deepEqual(a.adventureMovement.disengaged,[]);assert.deepEqual(a.path,steps);
  const neutral=await act("other",b,"public","movePath",{steps});assert.equal(neutral.status,200);assert.equal(neutral.j.adventureMovement,undefined);assert.equal(find(neutral.j.world,"moss1").behavior,"patrolling");assert.equal(find(neutral.j.world,"moss1").currentHP,12);assert.equal(adventureState(neutral.j.world).hp,36);assert.ok(neutral.j.world.visitors.every(p=>!("adventure" in p)));
  const exit=await act("chaser",a,"public","move",{x:52,y:23});assert.equal(exit.status,200);assert.deepEqual(exit.j.adventureMovement.disengaged,["moss1"]);assert.equal(find(exit.j.world,"moss1").behavior,"returning");assert.equal(adventureState(exit.j.world).hp,36);assert.equal(exit.j.world.player.coins,30);
  const personal=(await call("chaser","private")).j;assert.equal(find(personal.world,"moss1").behavior,"patrolling");assert.equal(adventureState(personal.world).hp,36);assert.equal(exit.j.model.used,0);
 }finally{Date.now=origNow}
});

test("client animation consumes only actual contiguous chase receipt ending at authoritative position",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),context=vm.createContext({T:32,adventureTerritory,adventureDistance,ADVENTURE_MONSTERS});
 vm.runInContext(source.slice(source.indexOf("function adventureVisualRoute("),source.indexOf("function drawAdventureMap(")),context);
 const old={...ADVENTURE_MONSTERS.moss1,alive:true},m={...old,x:53,y:24},step=[{x:53,y:25},{x:53,y:24}];
 assert.deepEqual(JSON.parse(JSON.stringify(context.adventureVisualRoute(old,m,step))),[{x:1712,y:848},{x:1712,y:816},{x:1712,y:784}]);
 assert.equal(context.adventureVisualRoute(old,m,[{x:52,y:25}]),null);assert.equal(context.adventureVisualRoute(old,m,[{x:53,y:25}]),null);assert.equal(context.adventureVisualRoute(old,m,[{x:54,y:26},{x:55,y:26},{x:55,y:27}]),null);
});


test("adventure minimap uses actual living monster coordinates and status, omits defeated targets and keeps player save isolation",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),ctx=vm.createContext({adventureControlNow:()=>Date.now(),ADVENTURE_ZONES,adventureView});
 vm.runInContext(source.slice(source.indexOf("function adventureMiniMapModel("),source.indexOf("function currentAdventureMiniMap(")),ctx);
 let w=initialWorld();w.minute=510;const initial=ctx.adventureMiniMapModel(w);assert.equal(initial.markers.length,20);assert.equal(initial.active,0);assert.deepEqual([initial.markers[0].x,initial.markers[0].y],[54,26]);
 go(w,"moss1");strike(w,"moss1",100000);const later=ctx.adventureMiniMapModel(w);assert.equal(later.active,1);assert.equal(later.markers[0].state,"active");assert.equal(ctx.adventureMiniMapModel(initialWorld()).active,0);
 movePlayer(w,{x:53,y:23});const retreat=ctx.adventureMiniMapModel(w);assert.equal(retreat.active,0);assert.equal(retreat.returning,1);assert.equal(retreat.markers[0].state,"returning");
 w.minute+=120;go(w,"moss1");strike(w,"moss1",100600);strike(w,"moss1",101200);const won=ctx.adventureMiniMapModel(w);assert.equal(won.markers.length,19);assert.ok(won.markers.every(m=>m.id!=="moss1"));assert.equal(won.zones[0].count,2);assert.match(won.description,/风铃林外缘 Lv.1 2只/);assert.equal(ctx.adventureMiniMapModel(null),null);
});

test("adventure minimap draws scaled zone boxes and state-specific diamonds at actual world tile centers",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),ctx=vm.createContext({});
 vm.runInContext(source.slice(source.indexOf("function drawAdventureMiniMap("),source.indexOf("function updateAdventureMiniMap(")),ctx);
 const calls=[],g={save(){},restore(){},fillRect(...a){calls.push(["box",...a])},strokeRect(){},beginPath(){},moveTo(...a){calls.push(["top",...a])},lineTo(){},closePath(){},fill(){calls.push(["fill",this.fillStyle])},stroke(){calls.push(["stroke",this.strokeStyle])}};
 ctx.drawAdventureMiniMap(g,{zones:[ADVENTURE_ZONES.grove],markers:[{x:53,y:25,state:"active"},{x:54,y:26,state:"returning"},{x:58,y:24,state:"idle"}]},272,168,68*32,42*32,32);
 assert.deepEqual(calls[0],["box",208,96,28,20]);assert.deepEqual(calls[1],["top",214,98.9]);assert.ok(calls.some(c=>c[0]==="fill"&&c[1]==="#ff765e"));assert.ok(calls.some(c=>c[0]==="stroke"&&c[1]==="#b8ebba"));assert.ok(calls.some(c=>c[0]==="fill"&&c[1]==="#f5b658"));assert.equal(calls.filter(c=>c[0]==="fill").length,2);
});

test("market loot trade requires actual legal arrival, consumes exactly one authentic material, and reports future forging needs",()=>{
 const w=initialWorld();assert.equal(adventureView(w).sellChoices.find(g=>g.id==="mossGel").craftNeed,3);
 go(w,"moss1");strike(w,"moss1",100000);strike(w,"moss1",100600);assert.equal(adventureState(w).loot.mossGel,1);
 const prior=structuredClone(w);assert.throws(()=>adventureAction(w,{operation:"sellLoot",item:"mossGel",quantity:99,price:999},100600),/集市/);assert.deepEqual(w,prior);
 movePlayer(w,{x:29,y:8});const view=adventureView(w);assert.equal(view.nearMarket,true);assert.equal(view.sellChoices.find(g=>g.id==="mossGel").canSell,true);assert.equal(view.sellChoices.find(g=>g.id==="wing").craftNeed,2);
 const before={kills:view.kills,xp:view.xp,hp:view.hp,coins:w.player.coins,inventory:structuredClone(w.player.inventory)};
 const result=adventureAction(w,{operation:"sellLoot",item:"mossGel",quantity:99,price:999},101200);assert.match(result.receipt,/星莓|星苔/);assert.match(result.receipt,/2 星币/);
 assert.equal(w.player.coins,before.coins+2);assert.equal(adventureState(w).loot.mossGel,0);assert.equal(adventureState(w).kills,before.kills);assert.equal(adventureState(w).xp,before.xp);assert.equal(adventureState(w).hp,before.hp);assert.deepEqual(w.player.inventory,before.inventory);
 assert.throws(()=>adventureAction(w,{operation:"sellLoot",item:"mossGel"},101800),/持有/);assert.throws(()=>adventureAction(w,{operation:"sellLoot",item:"__proto__"},101800),/持有/);
 const events=w.events.filter(e=>e.eventType==="adventureLootSale");assert.equal(events.length,1);assert.deepEqual([events[0].itemId,events[0].quantity,events[0].coins],["mossGel",1,2]);assert.equal(adventureState(JSON.parse(JSON.stringify(w))).loot.mossGel,0);
});

test("local market shortcut preserves produce sale priority and never appears without actual loot or legal range",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),w=initialWorld(),rows=[{id:"market-shop",entry:"sell:starberry"},{id:"market",kind:"landmark"}],ctx=vm.createContext({adventureControlNow:()=>Date.now(),MAP_CONFIG:{places:{market:{x:29,y:8}}},adventureNear,adventureView,mapRoute:pathTo});
 vm.runInContext(source.slice(source.indexOf("function adventureMarketRows("),source.indexOf("function openAdventurePanel(")),ctx);
 assert.equal(ctx.adventureMarketRows(w,rows),rows);go(w,"moss1");strike(w,"moss1",100000);strike(w,"moss1",100600);assert.equal(ctx.adventureMarketRows(w,rows),rows);
 movePlayer(w,{x:29,y:8});let list=ctx.adventureMarketRows(w,rows);assert.equal(list[0],rows[0]);assert.equal(list[1].entry,"adventure:market");assert.equal(list[2],rows[1]);assert.equal(list[1].status,"持有 1 份");
 const order=[{id:"market-shop",entry:"order"},rows[1]];assert.equal(ctx.adventureMarketRows(w,order)[0].entry,"adventure:market");
 adventureAction(w,{operation:"sellLoot",item:"mossGel"},101200);assert.equal(ctx.adventureMarketRows(w,rows),rows);
});

test("public D1 loot selling is atomic for one real earned material and private to the individual save",async()=>{
 const env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,world="public",body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const act=async(uid,state,world,type,data)=>call(uid,world,{revision:state.revision,playerRevision:state.playerRevision,type,...data});
 try{
  let a=(await call("seller")).j,b=(await call("other")).j;
  a=(await act("seller",a,"public","move",{x:53,y:26})).j;a=(await act("seller",a,"public","adventure",{operation:"strike",target:"moss1"})).j;now+=600;a=(await act("seller",a,"public","adventure",{operation:"strike",target:"moss1"})).j;
  assert.equal(a.world.player.coins,33);assert.equal(adventureState(a.world).loot.mossGel,1);a=(await act("seller",a,"public","move",{x:29,y:8})).j;b=(await act("other",b,"public","move",{x:29,y:8})).j;
  const input={operation:"sellLoot",item:"mossGel",quantity:999,salePrice:999},attempts=await Promise.all([act("seller",a,"public","adventure",input),act("seller",a,"public","adventure",input)]);
  assert.deepEqual(attempts.map(r=>r.status).sort(),[200,409]);a=attempts.find(r=>r.status===200).j;assert.equal(a.world.player.coins,35);assert.equal(adventureState(a.world).loot.mossGel,0);assert.equal(a.model.used,0);
  const rejected=await act("other",b,"public","adventure",input);assert.notEqual(rejected.status,200);assert.equal((await call("other")).j.world.player.coins,30);assert.equal((await call("seller","private")).j.world.player.coins,30);
 }finally{Date.now=origNow}
});


test("first adventure training accepts at actual trainer, counts only a subsequent defeat, and certifies once with durable personal evidence",()=>{
 let w=initialWorld(),shi=w.npcs.find(n=>n.id==="shi");
 const v=()=>adventureTrainingView(w);assert.equal(v().status,"available");assert.throws(()=>adventureAction(w,{operation:"acceptTraining"},100000),/砾石/);
 let now=defeat(w,"moss1",100000);assert.equal(v().progress,0);assert.equal(v().status,"available");
 movePlayer(w,shi);const accept=adventureAction(w,{operation:"acceptTraining",target:"guardian",reward:999},now);assert.match(accept.receipt,/接取/);assert.equal(v().status,"accepted");assert.equal(v().progress,0);
 const start=v().record;assert.ok(start.acceptedEventId);assert.equal(shi.memory.find(m=>m.eventId===start.acceptedEventId).type,"adventureTraining");assert.throws(()=>adventureAction(w,{operation:"claimTraining"},now),/实际击败/);
 now=defeat(w,"moss2",now);assert.equal(v().status,"ready");assert.equal(v().progress,1);const ready=v().record;assert.ok(ready.defeatEventId>start.acceptedEventId);assert.equal(ready.monsterId,"moss2");
 assert.throws(()=>adventureAction(w,{operation:"claimTraining"},now),/砾石/);
 w=JSON.parse(JSON.stringify(w));shi=w.npcs.find(n=>n.id==="shi");w.events=[];assert.equal(v().status,"ready");
 movePlayer(w,shi);const coins=w.player.coins,priorRelation=shi.relationships.player||0,xp=adventureState(w).xp,loot=structuredClone(adventureState(w).loot);
 const finish=adventureAction(w,{operation:"claimTraining",reward:999,quantity:100},now);assert.match(finish.receipt,/8 星币/);assert.equal(w.player.coins,coins+8);assert.equal(shi.relationships.player,priorRelation+4);assert.equal(adventureState(w).xp,xp);assert.deepEqual(adventureState(w).loot,loot);
 const completed=v().record;assert.equal(v().status,"complete");assert.ok(completed.completionEventId>ready.defeatEventId);assert.throws(()=>adventureAction(w,{operation:"claimTraining"},now),/一次/);assert.throws(()=>adventureAction(w,{operation:"acceptTraining"},now),/已经|已接取/);
 const typed=retainMemory([...shi.memory,...Array.from({length:60},(_,i)=>({eventId:w.seq+i+1,at:w.minute,text:"后来生活 "+i}))]);assert.ok(typed.some(m=>m.trainingStatus==="accepted"&&m.eventId===start.acceptedEventId));assert.ok(typed.some(m=>m.trainingStatus==="complete"&&m.evidenceIds?.includes(ready.defeatEventId)));
 assert.deepEqual(ruleReply(w,shi,"还记得初次冒险训练吗").evidenceIds,[completed.completionEventId]);assert.deepEqual(adventureTrainingReply(w,w.npcs.find(n=>n.id==="bai")).evidenceIds,[]);
 assert.equal(adventureTrainingView(JSON.parse(JSON.stringify(w))).status,"complete");
});

test("adventure training rejects merely Manhattan near across a river and malformed old records never prove a defeat",()=>{
 const w=initialWorld(),shi=w.npcs.find(n=>n.id==="shi");shi.x=10;shi.y=20;movePlayer(w,{x:10,y:23});
 assert.equal(adventureTrainingView(w).near,false);assert.throws(()=>adventureAction(w,{operation:"acceptTraining"},100000),/合法/);
 shi.x=36;shi.y=8;movePlayer(w,shi);adventureAction(w,{operation:"acceptTraining"},100000);const accepted=adventureTrainingView(w).record;
 const corrupt={...accepted,defeatEventId:accepted.acceptedEventId,defeatedAt:w.minute,monsterId:"moss1",completionEventId:999999};
 assert.equal(adventureTrainingRecord(w,corrupt).defeatEventId,undefined);assert.equal(adventureTrainingRecord(w,{...accepted,acceptedEventId:w.seq+100}),null);
 assert.equal(adventureTrainingRecord(w,{...accepted,defeatEventId:w.seq,defeatedAt:w.minute,monsterId:"bat1"}).defeatEventId,undefined);
});

test("real public training accept and claim are individual, actual proof-based and concurrent claims cannot double reward",async()=>{
 const env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,world="public",body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const act=async(uid,state,world,type,data)=>call(uid,world,{revision:state.revision,playerRevision:state.playerRevision,type,...data});
 try{
  let a=(await call("trainee")).j,b=(await call("other")).j;const shi=a.world.npcs.find(n=>n.id==="shi"),to={x:shi.x,y:shi.y};
  a=(await act("trainee",a,"public","move",to)).j;b=(await act("other",b,"public","move",to)).j;
  const accepted=await act("trainee",a,"public","adventure",{operation:"acceptTraining"});assert.equal(accepted.status,200);a=accepted.j;assert.equal(adventureTrainingView(a.world).status,"accepted");assert.equal(adventureTrainingView(b.world).status,"available");
  a=(await act("trainee",a,"public","move",{x:53,y:26})).j;a=(await act("trainee",a,"public","adventure",{operation:"strike",target:"moss1"})).j;now+=600;a=(await act("trainee",a,"public","adventure",{operation:"strike",target:"moss1"})).j;
  assert.equal(adventureTrainingView(a.world).status,"ready");assert.equal(a.world.player.coins,33);a=(await act("trainee",a,"public","move",to)).j;
  const bad=await act("other",b,"public","adventure",{operation:"claimTraining",reward:999});assert.notEqual(bad.status,200);
  const responses=await Promise.all([act("trainee",a,"public","adventure",{operation:"claimTraining"}),act("trainee",a,"public","adventure",{operation:"claimTraining"})]);assert.deepEqual(responses.map(r=>r.status).sort(),[200,409]);a=responses.find(r=>r.status===200).j;
  assert.equal(a.world.player.coins,41);assert.equal(adventureTrainingView(a.world).status,"complete");assert.equal(a.world.npcs.find(n=>n.id==="shi").relationships.player,4);assert.equal(a.model.used,0);
  const other=(await call("other")).j,privateSave=(await call("trainee","private")).j;assert.equal(adventureTrainingView(other.world).status,"available");assert.equal(adventureTrainingView(privateSave.world).status,"available");assert.equal(other.world.npcs.find(n=>n.id==="shi").relationships.player,0);assert.ok(!other.world.npcs.find(n=>n.id==="shi").memory.some(m=>m.type==="adventureTraining"));assert.equal(other.world.player.coins,30);
 }finally{Date.now=origNow}
});

test("quick adventure task UI checks exact current session, eligible phase and single flight",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),s={npc:"shi",pending:false},w={},calls=[],ctx=vm.createContext({quickSession:s,W:w,ADVENTURE_TRAINING,quickSessionCurrent:x=>x===s,nearbyLocked:()=>false,nearbyResidentView:()=>[{id:"shi"}],adventureTrainingView:()=>({canAccept:true,canClaim:false}),renderQuickResident(){},$:()=>({open:true}),act:(type,data)=>{calls.push([type,data]);return new Promise(resolve=>ctx.finish=resolve)}});
 vm.runInContext(source.slice(source.indexOf("async function runQuickAdventureTraining("),source.indexOf("function adventurePanelHTML(")),ctx);
 assert.equal(await ctx.runQuickAdventureTraining({npc:"shi"},"acceptTraining"),false);assert.equal(await ctx.runQuickAdventureTraining(s,"claimTraining"),false);
 const pending=ctx.runQuickAdventureTraining(s,"acceptTraining");assert.equal(s.pending,true);assert.equal(await ctx.runQuickAdventureTraining(s,"acceptTraining"),false);
 ctx.finish(true);assert.equal(await pending,true);assert.equal(s.pending,false);assert.deepEqual(JSON.parse(JSON.stringify(calls)),[["adventure",{operation:"acceptTraining"}]]);
});

test("training guide follows actual trainer and shortest reachable live slime, waits during respawn, and never mutates the world",()=>{
 const w=initialWorld(),shi=w.npcs.find(n=>n.id==="shi");
 const guide=()=>adventureTrainingGuide(w),initial=structuredClone(w);
 assert.equal(guide().status,"available");assert.deepEqual([guide().target.x,guide().target.y],[shi.x,shi.y]);assert.deepEqual(w,initial);
 shi.x=36;shi.y=8;assert.deepEqual([guide().target.x,guide().target.y],[36,8]);
 movePlayer(w,shi);adventureAction(w,{operation:"acceptTraining"},100000);
 const nearest=()=>adventureView(w).monsters.filter(m=>m.zone==="grove"&&m.available).map(m=>({m,path:mapLegalRadiusRoute(w.player,m,1)})).filter(c=>c.path!==null).sort((a,b)=>a.path.length-b.path.length||a.m.id.localeCompare(b.m.id))[0].m;
 for(let i=0;i<4;i++){w.minute+=30;const m=nearest(),before=structuredClone(w);assert.deepEqual([guide().target.id,guide().target.x,guide().target.y],[m.id,m.x,m.y]);assert.equal(guide().target.radius,1);assert.deepEqual(w,before)}
 const unavailable=structuredClone(w);unavailable.player.adventure.enemies=Object.fromEntries(adventureView(w).monsters.filter(m=>m.zone==="grove").map(m=>[m.id,{hp:0,respawnAt:w.minute+30,x:m.x,y:m.y}]));
 assert.equal(adventureTrainingGuide(unavailable).target,null);assert.match(adventureTrainingGuide(unavailable).wait.label,/等待/);
 unavailable.minute+=30;assert.ok(adventureTrainingGuide(unavailable).target);
 const id=guide().target.id,now=defeat(w,id,100000);assert.equal(guide().status,"ready");assert.equal(guide().progress,1);assert.equal(guide().target.id,"shi");
 movePlayer(w,shi);adventureAction(w,{operation:"claimTraining"},now);assert.equal(guide().target,null);assert.match(guide().wait.label,/已认证/);
});

test("tracked adventure map objective only walks or selects a current resident or monster; waiting never attacks",async()=>{
 const source=readFileSync("src/client.js","utf8"),calls=[],c=vm.createContext({trackedQuest:"adventure",W:{},busy:false,keyPosition:null,playerTraveling:()=>false,adventureSelected:"moss3",closeAdventurePanel:()=>calls.push("close"),mapView:"follow",navigation:()=>c.nav,currentQuestGuide:()=>c.guide,journeyTrack:()=>false,openQuickResident:id=>calls.push(["resident",id]),focusAdventureMonster:id=>calls.push(["select",id]),act:async(type,data)=>calls.push([type,data]),show(){},setView(){}});
 vm.runInContext(source.slice(source.indexOf("function openTrackedObjective("),source.indexOf("const T=32")),c);
 c.guide={target:{kind:"adventureTrainer",id:"shi"}};c.nav={path:[{x:1,y:2}],destination:{x:1,y:2}};await c.goTracked();assert.deepEqual(JSON.parse(JSON.stringify(calls)),["close",["move",{x:1,y:2}]]);assert.equal(c.adventureSelected,null);
 calls.length=0;c.nav={path:[]};await c.goTracked();assert.deepEqual(calls,[["resident","shi"]]);
 calls.length=0;c.guide={target:{kind:"adventureMonster",id:"moss2"}};await c.goTracked();assert.deepEqual(calls,[["select","moss2"]]);
 calls.length=0;c.guide={wait:{label:"等待"}};c.nav=null;await c.goTracked();assert.deepEqual(calls,[]);
});

test("gear comparisons show actual total stats before and after explicit equip, not after merely buying",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),ctx=vm.createContext({ADVENTURE_GEAR});
 vm.runInContext(source.slice(source.indexOf("function adventureGearComparison("),source.indexOf("function adventurePanelHTML(")),ctx);
 const w=initialWorld(),view=()=>adventureView(w),gear=id=>view().gearChoices.find(g=>g.id===id),preview=id=>ctx.adventureGearComparison(view(),gear(id));
 assert.equal(preview("woodSword"),"当前攻击 6");assert.equal(preview("ironSword"),"换装攻击 6 → 9");assert.equal(preview("leather"),"换装防御 1 → 3");
 movePlayer(w,{x:37,y:8});adventureAction(w,{operation:"buy",item:"ironSword"},100000);assert.equal(preview("ironSword"),"换装攻击 6 → 9");assert.equal(view().attack,6);
 adventureAction(w,{operation:"equip",item:"ironSword"},100000);assert.equal(view().attack,9);assert.equal(preview("ironSword"),"当前攻击 9");assert.equal(preview("woodSword"),"换装攻击 9 → 6");
});

test("combat forecast shows actual normal hit count and single telegraph risk without claiming guaranteed damage",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),ctx=vm.createContext({ADVENTURE_GEAR,adventureNormalRisk});
 vm.runInContext(source.slice(source.indexOf("function adventureCombatForecast("),source.indexOf("function adventurePanelHTML(")),ctx);
 const w=initialWorld(),m=()=>find(w,"moss1"),f=()=>ctx.adventureCombatForecast(adventureView(w),m());
 const before=structuredClone(w);assert.deepEqual([f().hits,f().loss,f().unsafe],[2,3,false]);assert.match(f().text,/敌人单次 3 HP/);assert.deepEqual(w,before);
 go(w,"moss1");strike(w,"moss1",100000);assert.deepEqual([f().hits,f().loss,f().unsafe],[1,3,false]);assert.equal(adventureState(w).hp,36);
 strike(w,"moss1",100600);assert.equal(f(),null);assert.equal(adventureState(w).hp,36);
 const target={alive:true,available:true,currentHP:13,damage:6,retaliation:4,behavior:"engaged"};
 assert.equal(ctx.adventureCombatForecast({hp:4},target).unsafe,true);assert.equal(ctx.adventureCombatForecast({hp:5},target).unsafe,false);
 assert.deepEqual([ctx.adventureCombatForecast({hp:5},target).hits,ctx.adventureCombatForecast({hp:5},target).loss],[3,4]);
 assert.equal(ctx.adventureCombatForecast({hp:5},{...target,available:false}),null);assert.equal(ctx.adventureCombatForecast({hp:5},{...target,behavior:"returning"}),null);
});

test("confirmed strike visual turns in all four directions and rejects stale, moved, relocated or walking poses",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({});
 vm.runInContext(source.slice(source.indexOf("function adventureStrikePose("),source.indexOf("function currentAdventureStrikePose(")),c);
 const p={x:53,y:25},pose={facing:"south",lift:0,moving:false},base={fromX:53,fromY:25,damage:6,start:100};
 for(const [x,y,face] of [[54,25,"east"],[52,25,"west"],[53,24,"north"],[53,26,"south"]]){
  const hit={...base,x,y};const visual=c.adventureStrikePose(p,pose,hit,150,true);assert.equal(visual.facing,face);assert.equal(visual.attack,true);assert.ok(visual.attackProgress>0);assert.equal(pose.attack,undefined);
  assert.equal(c.adventureStrikePose(p,pose,hit,320,true),pose);assert.equal(c.adventureStrikePose(p,pose,hit,150,false),pose);assert.equal(c.adventureStrikePose({...p,x:50},pose,hit,150,true),pose);assert.equal(c.adventureStrikePose(p,pose,{...hit,defeat:true},150,true),pose);
 }
 const walking={...pose,moving:true};assert.equal(c.adventureStrikePose(p,walking,{...base,x:54,y:25},150,true),walking);
 assert.equal(c.adventureStrikePose(p,pose,{...base,x:55,y:25},150,true),pose);
});

test("original weapon pixel silhouettes differ in length and armor layers use the actual equipped material",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),rects=[],ctx=vm.createContext({rect:(g,x,y,w,h,c)=>rects.push({x,y,w,h,c})});
 vm.runInContext(source.slice(source.indexOf("function drawAdventureArmorPixels("),source.indexOf("function drawAdventureEquipped(")),ctx);
 const g={save(){},restore(){},scale(){}},weapon=id=>{rects.length=0;ctx.drawAdventureWeaponPixels(g,id);return {tip:Math.min(...rects.map(r=>r.y)),colors:rects.map(r=>r.c)}};
 const wood=weapon("woodSword"),iron=weapon("ironSword"),forest=weapon("forestBlade");
 assert.ok(forest.tip<iron.tip&&iron.tip<wood.tip);assert.ok(wood.colors.includes("#bb8e5c"));assert.ok(iron.colors.includes("#a4b6c0"));assert.ok(forest.colors.includes("#67a990"));
 const armor=id=>{rects.length=0;ctx.drawAdventureArmorPixels(g,id,"south");return rects.map(r=>r.c)};
 assert.deepEqual(armor("cloth"),[]);assert.ok(armor("leather").includes("#b18b59"));assert.ok(armor("crystalArmor").includes("#79b7b7"));assert.deepEqual(armor("invalid"),[]);
});

test("wild terrain artwork is deterministic and distinct, only within legal cells, leaves paths open, and changes in winter",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),map=readFileSync("src/map.js","utf8"),adventure=readFileSync("src/adventure.js","utf8"),ctx=vm.createContext({});
 vm.runInContext(map+adventure.slice(0,adventure.indexOf("const ADVENTURE_MONSTERS"))+adventure.slice(adventure.indexOf("function adventureZoneAt("),adventure.indexOf("function adventureView("))+source.slice(source.indexOf("function adventureTerrainRects("),source.indexOf("function drawAdventureMonster("))+"\nthis.pass=mapPassable;this.zones=ADVENTURE_ZONES;",ctx);
 const signatures=new Set();
 for(const z of Object.values(ctx.zones)){
  const a=ctx.adventureTerrainRects(z.x,z.y,"spring"),b=ctx.adventureTerrainRects(z.x,z.y,"winter"),road=ctx.adventureTerrainRects(z.x,z.y,"spring",true);
  assert.equal(a[0].kind,"base");assert.equal(a[0].w,32);assert.ok(b.some(r=>r.kind==="frost"));assert.notEqual(a[0].color,b[0].color);assert.ok(road.every(r=>r.kind!=="base"&&(r.x<10||r.x>=24)));
  assert.equal(JSON.stringify(a),JSON.stringify(ctx.adventureTerrainRects(z.x,z.y,"spring")));signatures.add(a.map(r=>r.kind).join(","));
  for(let y=z.minY;y<=z.maxY;y++)for(let x=z.minX;x<=z.maxX;x++){
   const art=ctx.adventureTerrainRects(x,y,"spring");assert.equal(art.length>0,ctx.pass(x,y));for(const r of art)assert.ok(r.x>=0&&r.y>=0&&r.x+r.w<=32&&r.y+r.h<=32);
  }
 }
 assert.equal(signatures.size,7);assert.equal(ctx.adventureTerrainRects(12,10,"spring").length,0);assert.equal(ctx.adventureTerrainRects(62,40,"spring").length,0);
 const client=readFileSync("src/client.js","utf8");assert.match(client,/adventureTerrainRects\(x,y,mapArtSeason,p\)/);assert.match(client,/mapPassable\(x,y\)&&adventureZoneAt\(\{x,y\}\)/);
});

test("bestiary unlocks only actual first species victory, preserves proof after log rotation and never awards again",()=>{
 const w=initialWorld(),v=()=>adventureBestiaryView(w);assert.equal(v().count,0);go(w,"moss1");strike(w,"moss1",100000);assert.equal(v().count,0);
 const win=strike(w,"moss1",100600);assert.match(win.receipt,/新图鉴收录/);assert.equal(v().count,1);const proof=structuredClone(v().rows[0].proof);
 assert.equal(proof.monsterId,"moss1");assert.equal(v().rows[0].loot,"星苔凝胶");assert.equal(v().rows[1].hp,undefined);
 let now=defeat(w,"moss2",101200);assert.equal(v().count,1);assert.deepEqual(v().rows[0].proof,proof);assert.equal(adventureState(w).kills,2);
 now=defeat(w,"bat1",now);assert.equal(v().count,2);assert.equal(v().rows[1].unlocked,true);w.events=[];assert.equal(v().count,2);assert.deepEqual(adventureBestiaryView(JSON.parse(JSON.stringify(w))).rows[0].proof,proof);
 assert.equal(v().rows[2].unlocked,false);assert.equal(v().rows[3].unlocked,false);
});

test("legacy bestiary only recovers verifiable personal events or training evidence and normalizes malformed records",()=>{
 const w=initialWorld();defeat(w,"moss1",100000);const proof=adventureBestiaryView(w).rows[0].proof;delete w.player.adventure.bestiary;
 assert.deepEqual(adventureDefeatLedger(w).slime,proof);movePlayer(w,w.npcs.find(n=>n.id==="bai"));questAction(w,"bai"); // a real quest event preserves legacy proof before rotation
 assert.deepEqual(w.player.adventure.bestiary.slime,proof);w.events=[];assert.equal(adventureBestiaryView(w).count,1);
 w.player.adventure.bestiary={bat:{...proof},slime:{...proof,eventId:w.seq+1}};assert.equal(adventureBestiaryView(w).count,0);
 const publicWorld=initialWorld();publicWorld.player.publicId="fixture";publicWorld.seq=1000000010;publicWorld.player.adventure={kills:1,bestiary:{slime:proof}};publicWorld.events=[{id:proof.eventId,at:proof.at,kind:"adventure",eventType:"adventureVictory",monsterId:"moss1",coins:3,loot:"mossGel",quantity:1,xp:12}];
 assert.equal(adventureBestiaryView(publicWorld).count,0);
});

test("public bestiary evidence is durable and private to the traveler and distinct private save",async()=>{
 const env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,world="public",body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const act=async(uid,s,type,data)=>call(uid,"public",{revision:s.revision,playerRevision:s.playerRevision,type,...data});
 try{
  let a=(await call("collector")).j,b=(await call("peer")).j;a=(await act("collector",a,"move",{x:53,y:26})).j;
  a=(await act("collector",a,"adventure",{operation:"strike",target:"moss1"})).j;now+=600;
  const hits=await Promise.all([act("collector",a,"adventure",{operation:"strike",target:"moss1"}),act("collector",a,"adventure",{operation:"strike",target:"moss1"})]);assert.deepEqual(hits.map(r=>r.status).sort(),[200,409]);a=hits.find(r=>r.status===200).j;assert.equal(adventureBestiaryView(a.world).count,1);assert.equal(a.world.player.coins,33);
  const reload=(await call("collector")).j;assert.equal(adventureBestiaryView(reload.world).count,1);assert.ok(reload.world.player.adventure.bestiary.slime.eventId>=1000000000);
  b=(await call("peer")).j;assert.equal(adventureBestiaryView(b.world).count,0);assert.equal(adventureBestiaryView((await call("collector","private")).j.world).count,0);assert.ok(b.world.visitors.every(v=>!Object.hasOwn(v,"adventure")));assert.equal(a.model.used,0);
 }finally{Date.now=origNow}
});

test("next wild target chooses nearest legal reachable living mob in the same zone, skips gated or returning and never mutates",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({mapLegalRadiusRoute});
 vm.runInContext(source.slice(source.indexOf("function adventureNextTarget("),source.indexOf("async function runAdventureNext(")),c);
 const w=initialWorld();go(w,"moss1");assert.equal(c.adventureNextTarget(w,adventureView(w),find(w,"moss1")),null);
 strike(w,"moss1",100000);strike(w,"moss1",100600);
 const before=structuredClone(w),v=adventureView(w),from=v.monsters.find(m=>m.id==="moss1"),expected=v.monsters.filter(m=>m.id!==from.id&&m.zone===from.zone&&m.available).map(m=>({m,path:mapLegalRadiusRoute(w.player,m,1)})).filter(r=>r.path!==null).sort((a,b)=>a.path.length-b.path.length||a.m.id.localeCompare(b.m.id))[0];
 const next=c.adventureNextTarget(w,v,from);assert.equal(next.id,expected.m.id);assert.equal(next.distance,expected.path.length);assert.deepEqual(w,before);
 const other=v.monsters.find(m=>m.id!==from.id&&m.zone===from.zone&&m.id!==next.id);v.monsters.find(m=>m.id===next.id).available=false;assert.equal(c.adventureNextTarget(w,v,from).id,other.id);
 other.behavior="returning";assert.equal(c.adventureNextTarget(w,v,from),null);assert.equal(c.adventureNextTarget(w,{...adventureView(w),zone:null},from),null);
});

test("next-target dispatch only passes the currently matching explicit target to travel, rejects stale or blocked contexts",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],ctx=vm.createContext({adventureControlNow:()=>Date.now(),W:{},adventureSelected:"moss1",adventurePanelOpen:false,adventureContextCurrent:c=>c?.epoch===1,adventureUILocked:()=>ctx.locked,locked:false,$:()=>({hidden:ctx.hidden}),hidden:false,adventureView:()=>({}),adventureTargetModel:()=>({id:ctx.adventureSelected}),adventureNextTarget:()=>ctx.next,next:{id:"moss2"},adventureTravel:async(c,id)=>{calls.push(id);return true}});
 vm.runInContext(source.slice(source.indexOf("async function runAdventureNext("),source.indexOf("function adventureProgress(")),ctx);
 const context={epoch:1};assert.equal(await ctx.runAdventureNext({epoch:0},"moss1","moss2"),false);
 assert.equal(await ctx.runAdventureNext(context,"moss3","moss2"),false);assert.equal(await ctx.runAdventureNext(context,"moss1","moss3"),false);
 ctx.locked=true;assert.equal(await ctx.runAdventureNext(context,"moss1","moss2"),false);ctx.locked=false;ctx.hidden=true;assert.equal(await ctx.runAdventureNext(context,"moss1","moss2"),false);
 ctx.hidden=false;ctx.next=null;assert.equal(await ctx.runAdventureNext(context,"moss1","moss2"),false);assert.deepEqual(calls,[]);
 ctx.next={id:"moss2"};assert.equal(await ctx.runAdventureNext(context,"moss1","moss2"),true);assert.deepEqual(calls,["moss2"]);
});

test("craft material guidance derives real missing quantity, level gate, nearest live eligible source, and stops when held or owned",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),ctx=vm.createContext({mapLegalRadiusRoute,ADVENTURE_ZONES});
 vm.runInContext(source.slice(source.indexOf("function adventureCraftSource("),source.indexOf("function adventureCraftSourceHTML(")),ctx);
 const w=initialWorld(),view=()=>adventureView(w),plan=(g,l)=>ctx.adventureCraftSource(w,view(),g,l);
 let s=plan("forestBlade","mossGel");assert.equal(s.missing,3);assert.equal(s.status,"ready");assert.match(s.detail,/风铃林外缘/);
 assert.equal(plan("forestBlade","wing").status,"locked");assert.match(plan("forestBlade","wing").detail,/Lv.2/);assert.equal(plan("crystalArmor","shard").status,"locked");assert.equal(plan("woodSword","mossGel"),null);
 const v=view(),before=structuredClone(w),expected=v.monsters.filter(m=>m.loot==="mossGel"&&m.available).map(m=>({m,path:mapLegalRadiusRoute(w.player,m,1)})).filter(a=>a.path!==null).sort((a,b)=>a.path.length-b.path.length||a.m.id.localeCompare(b.m.id))[0];assert.equal(s.id,expected.m.id);assert.equal(s.distance,expected.path.length);assert.deepEqual(w,before);
 for(const m of v.monsters.filter(m=>m.loot==="mossGel")){m.available=false;m.behavior="returning"}assert.equal(ctx.adventureCraftSource(w,v,"forestBlade","mossGel").status,"waiting");
 let now=defeat(w,"moss1",100000);assert.equal(plan("forestBlade","mossGel").missing,2);now=defeat(w,"moss2",now);assert.equal(plan("forestBlade","wing").status,"ready");now=defeat(w,"moss3",now);assert.equal(plan("forestBlade","mossGel"),null);
 now=defeat(w,"bat1",now);assert.equal(plan("forestBlade","wing"),null);movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"forge",item:"forestBlade"},now);assert.equal(plan("forestBlade","mossGel"),null);
});

test("material source dispatch revalidates exact gear/material/source in current open panel and delegates only travel",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],c={epoch:1,mode:"public",workshop:true},ctx=vm.createContext({adventureControlNow:()=>Date.now(),W:{},adventureContextCurrent:x=>x?.epoch===1,adventureUILocked:()=>false,adventurePanelOpen:true,adventurePanelContext:c,adventureView:()=>({nearWorkshop:ctx.near}),near:true,adventureCraftSource:()=>ctx.source,source:{status:"ready",id:"moss1"},adventureTravel:async(c,id)=>{calls.push(id);return true}});
 vm.runInContext(source.slice(source.indexOf("async function runAdventureCraftSource("),source.indexOf("function adventurePanelHTML(")),ctx);
 assert.equal(await ctx.runAdventureCraftSource({...c},"forestBlade","mossGel","moss1"),false);
 assert.equal(await ctx.runAdventureCraftSource(c,"forestBlade","mossGel","moss2"),false);ctx.near=false;assert.equal(await ctx.runAdventureCraftSource(c,"forestBlade","mossGel","moss1"),false);ctx.near=true;
 ctx.source=null;assert.equal(await ctx.runAdventureCraftSource(c,"forestBlade","mossGel","moss1"),false);assert.deepEqual(calls,[]);ctx.source={status:"ready",id:"moss1"};
 assert.equal(await ctx.runAdventureCraftSource(c,"forestBlade","mossGel","moss1"),true);assert.deepEqual(calls,["moss1"]);
});

test("guard strike is a timed level-two focus tradeoff that halves a real incoming attack once",()=>{
 const w=initialWorld(),guard=(id,now)=>adventureAction(w,{operation:"guardStrike",target:id,damage:999,blocked:99},now),pulse=now=>adventureAction(w,{operation:"pulse"},now);
 go(w,"moss1");assert.throws(()=>guard("moss1",100000),/Lv.2/);
 let now=defeat(w,"moss1",100000);now=defeat(w,"moss2",now);assert.equal(adventureState(w).focus,3);
 go(w,"bat1");now+=600;const noWarning=structuredClone(w);assert.throws(()=>guard("bat1",now),/预警/);assert.deepEqual(w,noWarning);
 pulse(now);const due=adventureState(w).wildThreat.nextAt;now+=100;const m=find(w,"bat1",now),before=adventureState(w),cash=w.player.coins;
 assert.equal(m.guardCounter,3);assert.equal(m.guardEligible,true);
 const r=guard("bat1",now);assert.equal(r.adventureEffect.damage,m.damage);assert.equal(r.adventureEffect.counter,0);assert.equal(r.adventureEffect.blocked,0);assert.equal(r.adventureEffect.guardArmed,true);assert.equal(adventureState(w).focus,2);assert.equal(adventureState(w).hp,before.hp);assert.equal(w.player.coins,cash);
 const locked=structuredClone(w);assert.throws(()=>strike(w,"bat1",now),/冷却/);assert.throws(()=>adventureAction(w,{operation:"powerStrike",target:"bat1"},now),/冷却/);assert.deepEqual(w,locked);
 assert.throws(()=>guard("bat1",now+600),/预警/);assert.equal(adventureState(w).focus,2);
 assert.equal(pulse(due-1).adventureThreatEffect,undefined);assert.equal(adventureState(w).hp,before.hp);
 const block=pulse(due);assert.equal(block.adventureThreatEffect.damage,3);assert.equal(block.adventureThreatEffect.blocked,3);assert.equal(adventureState(w).hp,before.hp-3);assert.equal(adventureState(w).wildThreat.guardAt,undefined);
 assert.equal(pulse(due).adventureThreatEffect,undefined);
 strike(w,"bat1",due+50);assert.equal(adventureState(w).focus,3);const kill=strike(w,"bat1",due+650);assert.equal(kill.adventureEffect.victory,true);assert.equal(kill.adventureEffect.counter,0);assert.equal(adventureState(w).focus,3);assert.equal(w.player.coins,cash+4);assert.equal(adventureState(w).loot.wing,1);
 go(w,"bat2");w.player.adventure.focus=0;const empty=structuredClone(w);assert.throws(()=>guard("bat2",due+1250),/战意/);assert.deepEqual(w,empty);
});

test("public guard strike shares cooldown and player revision; concurrent attempts spend at most one focus",async()=>{
 const env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world=public"),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world:"public"})}:{})}),env);return {status:r.status,j:await r.json()}};
 const act=async(uid,s,type,data)=>call(uid,{revision:s.revision,playerRevision:s.playerRevision,type,...data});
 try{
  let a=(await call("guard-user")).j;for(const [id,x,y] of [["moss1",53,26],["moss2",57,24]]){a=(await act("guard-user",a,"move",{x,y})).j;now+=600;a=(await act("guard-user",a,"adventure",{operation:"strike",target:id})).j;now+=600;a=(await act("guard-user",a,"adventure",{operation:"strike",target:id})).j}
  a=(await act("guard-user",a,"move",{x:56,y:33})).j;now+=600;a=(await act("guard-user",a,"adventure",{operation:"pulse"})).j;const due=adventureState(a.world).wildThreat.nextAt;now+=100;const before=adventureState(a.world);assert.equal(before.focus,3);
  const hits=await Promise.all([act("guard-user",a,"adventure",{operation:"guardStrike",target:"bat1"}),act("guard-user",a,"adventure",{operation:"guardStrike",target:"bat1"})]);assert.deepEqual(hits.map(r=>r.status).sort(),[200,409]);a=hits.find(r=>r.status===200).j;
  assert.equal(a.adventureEffect.counter,0);assert.equal(a.adventureEffect.guardArmed,true);assert.equal(adventureState(a.world).focus,2);assert.equal(adventureState(a.world).hp,before.hp);now=due;const block=await act("guard-user",a,"adventure",{operation:"pulse"});assert.equal(block.status,200);a=block.j;assert.equal(a.adventureThreatEffect.damage,3);assert.equal(a.adventureThreatEffect.blocked,3);assert.equal(adventureState(a.world).hp,before.hp-3);assert.equal(a.world.player.coins,36);assert.equal(adventureState((await call("other-guard")).j.world).focus,0);assert.equal(a.model.used,0);
 }finally{Date.now=origNow}
});

test("injured traveler's recovery guidance chooses the closest legal rest radius without automatic recovery",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({adventureControlNow:()=>Date.now(),adventureView,adventureNear,adventureSafeRestTarget});
 vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+source.slice(source.indexOf("function adventureRestTarget("),source.indexOf("function adventureProgress(")),c);
 const w=initialWorld(),v=()=>adventureView(w),target=()=>c.adventureRestTarget(w,v()),rows=()=>c.adventureRestRows(w,[]);
 assert.equal(target(),null);assert.deepEqual(rows(),[]);
 go(w,"moss1");strike(w,"moss1",100000);assert.equal(target(),null);adventureAction(w,{operation:"pulse"},101100);strike(w,"moss1",101200);
 const before=structuredClone(w),rest=target(),places=[{x:12,y:10},{x:19,y:7}],expected=Math.min(...places.map(p=>mapLegalRadiusRoute(w.player,p,3).length));
 assert.equal(rest.distance,expected);assert.ok(rest.distance>0);assert.equal(rows().length,0);assert.deepEqual(w,before);
 assert.throws(()=>adventureAction(w,{operation:"rest"},101200),/3个合法格/);
 movePlayer(w,rest.path.at(-1));assert.equal(adventureState(w).hp,33);assert.equal(v().nearRest,true);assert.equal(target().distance,0);
 assert.equal(rows()[0].entry,"adventure:rest");assert.match(rows()[0].status,/3 HP/);
 const important={kind:"service",entry:"sell:starberry",priority:0};assert.equal(c.adventureRestRows(w,[important])[0],important);
 adventureAction(w,{operation:"rest"},101200);assert.equal(v().hp,36);assert.equal(v().potions,1);assert.equal(w.player.coins,33);assert.equal(target(),null);assert.equal(rows().length,0);
});

test("rest path dispatch rejects stale, locked, already-near and unsupported recovery targets",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],c=vm.createContext({adventureControlNow:()=>Date.now(),W:{},ADVENTURE_ZONES:{},MAP_CONFIG:{places:{}},adventureContextCurrent:x=>x?.epoch===1,adventureUILocked:()=>c.locked,locked:false,adventureView:()=>({monsters:[]}),adventureRestTarget:()=>c.rest,rest:{id:"cafe",distance:1,path:[{x:1,y:2}]},adventureSelected:"moss1",closeAdventurePanel:()=>{},act:async(op,p)=>{calls.push([op,p.x,p.y]);return true}});
 vm.runInContext(source.slice(source.indexOf("async function adventureTravel("),source.indexOf("function adventureTrainingDetail(")),c);
 assert.equal(await c.adventureTravel({epoch:0},"rest:cafe"),false);assert.equal(await c.adventureTravel({epoch:1},"rest:plaza"),false);
 c.locked=true;assert.equal(await c.adventureTravel({epoch:1},"rest:cafe"),false);c.locked=false;c.rest.distance=0;
 assert.equal(await c.adventureTravel({epoch:1},"rest:cafe"),false);assert.deepEqual(calls,[]);
 c.rest.distance=1;assert.equal(await c.adventureTravel({epoch:1},"rest:cafe"),true);assert.deepEqual(calls,[["move",1,2]]);assert.equal(c.adventureSelected,null);
});

test("trainer cue is based on the moving resident and current personal training evidence, not general kills",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({adventureTrainingView,ADVENTURE_TRAINING,ADVENTURE_EXPEDITIONS,adventureExpeditionView,expeditionCueWorld:null,expeditionCueView:null});
 vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+source.slice(source.indexOf("function adventureTrainerCue("),source.indexOf("function adventureTrainingDetail(")),c);
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="shi"),cue=()=>c.adventureTrainerCue(w,"shi");
 assert.equal(c.adventureTrainerCue(w,"bai"),null);assert.equal(cue().status,"available");assert.equal(cue().mark,"! 训练");
 let now=defeat(w,"moss1",100000);assert.equal(cue().status,"available");
 movePlayer(w,n);assert.equal(cue().near,true);adventureAction(w,{operation:"acceptTraining"},now);assert.equal(cue(),null);
 now=defeat(w,"moss2",now);assert.equal(cue().status,"ready");assert.equal(cue().mark,"✓ 交付");assert.equal(cue().near,false);
 movePlayer(w,n);assert.equal(cue().near,true);const before=structuredClone(w);assert.equal(cue().near,true);assert.deepEqual(w,before);
 adventureAction(w,{operation:"claimTraining"},now);assert.equal(cue(),null);
 const other=initialWorld();assert.equal(c.adventureTrainerCue(other,"shi").status,"available");delete other.npcs[other.npcs.findIndex(n=>n.id==="shi")];other.npcs=other.npcs.filter(Boolean);assert.equal(c.adventureTrainerCue(other,"shi"),null);
});

test("conditional victory forecast matches authoritative XP, loot and coin receipt including level boundaries",()=>{
 const w=initialWorld(),source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({adventureVictoryReward,ADVENTURE_LOOT:{mossGel:{name:"星苔凝胶"},wing:{name:"夜林薄翼"},shard:{name:"潮晶碎片"}}});
 vm.runInContext(source.slice(source.indexOf("function adventureRewardForecast("),source.indexOf("function adventureBestiaryHTML(")),c);
 const forecast=id=>{const v=adventureView(w);return adventureVictoryReward(v,find(w,id),w.player.coins)},render=id=>c.adventureRewardForecast(w,adventureView(w),find(w,id));
 assert.equal(forecast("bat1"),null);assert.equal(render("bat1"),null);
 const before=structuredClone(w),first=forecast("moss1");assert.deepEqual(first,{xp:12,coins:3,loot:"mossGel",quantity:1,level:1,levelUp:false,canSettle:true});assert.match(render("moss1").text,/胜利后 \+12经验.*星苔凝胶×1/);assert.deepEqual(w,before);
 let now=defeat(w,"moss1",100000);assert.equal(forecast("moss1"),null);assert.equal(render("moss1"),null);
 const second=forecast("moss2");assert.equal(second.level,2);assert.equal(second.levelUp,true);assert.match(render("moss2").text,/可升 Lv.2/);
 now=defeat(w,"moss2",now);const e=w.events.at(-1);assert.equal(e.eventType,"adventureVictory");for(const key of ["xp","coins","loot","quantity","level"])assert.equal(e[key],second[key]);assert.equal(adventureView(w).level,2);
 w.player.adventure.xp=4560;w.player.adventure.loot.mossGel=999;const cap=forecast("moss3");assert.equal(cap.xp,0);assert.equal(cap.quantity,0);assert.match(render("moss3").text,/\+0经验.*×0（容量限制）/);
 now=defeat(w,"moss3",now);const max=w.events.at(-1);for(const key of ["xp","coins","loot","quantity","level"])assert.equal(max[key],cap[key]);
 w.player.coins=Number.MAX_SAFE_INTEGER;assert.equal(forecast("bat1").canSettle,false);assert.equal(render("bat1").blocked,true);assert.match(render("bat1").text,/钱包已满/);
});

test("four-act expedition preserves the three prior certificates, requires actual midgame gear and boss victory",()=>{
 const w=initialWorld(),n=id=>w.npcs.find(x=>x.id===id),story=()=>adventureExpeditionView(w),current=()=>story().current,guide=()=>adventureJourneyGuide(w),act=(op,id)=>adventureAction(w,{operation:op,expedition:id},now),move=id=>movePlayer(w,n(id));
 let now=100000;
 assert.equal(story().complete,0);assert.equal(story().rows[0].status,"locked");assert.equal(story().rows[1].status,"locked");assert.equal(guide().target.id,"shi");
 move("qing");assert.throws(()=>act("acceptExpedition","dusk-patrol"),/当前巡护委托/);
 move("shi");adventureAction(w,{operation:"acceptTraining"},now);now=defeat(w,"moss1",now);move("shi");adventureAction(w,{operation:"claimTraining"},now);
 assert.equal(story().complete,1);assert.equal(current().status,"prepare");assert.equal(guide().target.kind,"adventureMonster");assert.equal(guide().progress,0);
 move("qing");assert.throws(()=>act("acceptExpedition","dusk-patrol"),/等级且实际装备/);
 now=defeat(w,"moss2",now);assert.equal(adventureView(w).level,2);assert.equal(current().status,"prepare");assert.equal(guide().target.kind,"adventureWorkshop");
 movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"buy",item:"ironSword"},now);assert.equal(current().status,"prepare");
 adventureAction(w,{operation:"equip",item:"ironSword"},now);adventureAction(w,{operation:"buy",item:"leather"},now);adventureAction(w,{operation:"equip",item:"leather"},now);
 assert.equal(current().status,"available");assert.equal(guide().target.id,"qing");move("qing");act("acceptExpedition","dusk-patrol");
 const accept=current().record;assert.equal(accept.acceptedLevel,2);assert.equal(accept.acceptedGear,"ironSword");assert.equal(n("qing").memory.find(m=>m.eventId===accept.acceptedEventId).type,"adventureExpedition");
 assert.throws(()=>act("claimExpedition","dusk-patrol"),/实际击败/);assert.equal(guide().target.kind,"adventureMonster");
 adventureAction(w,{operation:"equip",item:"woodSword"},now);assert.equal(guide().target.kind,"adventureEquip");assert.equal(guide().target.id,"ironSword");now=defeat(w,"bat1",now);assert.equal(current().status,"accepted");assert.equal(current().record.defeatEventId,undefined);
 adventureAction(w,{operation:"equip",item:"ironSword"},now);now=defeat(w,"bat2",now);assert.equal(current().status,"ready");assert.equal(current().record.defeatGear,"ironSword");assert.equal(guide().target.id,"qing");
 assert.throws(()=>act("claimExpedition","dusk-patrol"),/当前巡护委托/);move("qing");const before=w.player.coins;act("claimExpedition","dusk-patrol");assert.equal(w.player.coins,before+16);assert.equal(story().complete,2);assert.equal(n("qing").relationships.player,5);
 const first=story().rows[0].record;assert.deepEqual(ruleReply(w,n("qing"),"还记得暮影林地巡护吗").evidenceIds,[first.completionEventId]);assert.deepEqual(adventureExpeditionReply(w,n("bai"),"暮影巡护").evidenceIds,[]);
 assert.throws(()=>act("claimExpedition","dusk-patrol"),/当前巡护委托/);
 assert.equal(current().status,"prepare");assert.equal(current().id,"reef-patrol");
 now=defeat(w,"moss3",now);assert.equal(adventureView(w).level,3);movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"forge",item:"forestBlade"},now);adventureAction(w,{operation:"equip",item:"forestBlade"},now);
 movePlayer(w,{x:12,y:10});if(adventureView(w).hp<adventureView(w).maxHP)adventureAction(w,{operation:"rest"},now);
 now=defeat(w,"crab1",now);now=defeat(w,"crab2",now);assert.equal(adventureView(w).level,3);
 movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"forge",item:"crystalArmor"},now);adventureAction(w,{operation:"equip",item:"crystalArmor"},now);
 assert.equal(current().status,"prepare");assert.equal(current().equipped,true);
 w.minute+=60;movePlayer(w,{x:12,y:10});if(adventureView(w).hp<adventureView(w).maxHP)adventureAction(w,{operation:"rest"},now);
 now=defeat(w,"crab1",now);assert.equal(adventureView(w).level,4);assert.equal(current().status,"available");
 move("xi");act("acceptExpedition","reef-patrol");assert.equal(current().status,"accepted");assert.equal(guide().target.id,"guardian");
 now=defeat(w,"guardian",now);assert.equal(current().record.defeatGear,"crystalArmor");assert.equal(current().status,"ready");
 move("xi");const money=w.player.coins;act("claimExpedition","reef-patrol");assert.equal(w.player.coins,money+30);assert.equal(story().complete,3);assert.equal(story().title,"星灯巡护者");assert.equal(n("xi").relationships.player,7);assert.equal(guide().status,"prepare");assert.equal(current().id,"highland-watch");
 assert.equal(adventureExpeditionView(JSON.parse(JSON.stringify(w))).complete,3);assert.deepEqual(ruleReply(w,n("xi"),"潮晶荒滩守护").evidenceIds,[story().rows[1].record.completionEventId]);
 // The former third-act save stays certified and unlocks chapter four
 // preparation rather than granting it retroactively.
 assert.equal(story().total,4);assert.equal(current().id,"highland-watch");
 const recover=()=>{movePlayer(w,{x:12,y:10});if(adventureView(w).hp<adventureView(w).maxHP)adventureAction(w,{operation:"rest"},now)};
 for(let i=0;adventureView(w).level<5&&i<5;i++){w.minute+=60;recover();now=defeat(w,"guardian",now+600)}
 assert.ok(adventureView(w).level>=5);recover();now=defeat(w,"fox1",now+600);recover();now=defeat(w,"fox2",now+600);
 assert.ok(adventureView(w).level>=6);assert.equal(current().status,"prepare");
 movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"forge",item:"stormBlade"},now);adventureAction(w,{operation:"equip",item:"stormBlade"},now);
 assert.equal(current().status,"available");assert.equal(guide().target.id,"ye");
 recover();now=defeat(w,"skyWarden",now+600);assert.equal(current().status,"available");
 move("ye");act("acceptExpedition","highland-watch");assert.equal(current().status,"accepted");assert.throws(()=>act("claimExpedition","highland-watch"),/实际击败/);
 w.minute+=60;recover();adventureAction(w,{operation:"equip",item:"forestBlade"},now);now=defeat(w,"skyWarden",now+600);assert.equal(current().status,"accepted");
 adventureAction(w,{operation:"equip",item:"stormBlade"},now);w.minute+=60;recover();now=defeat(w,"skyWarden",now+600);assert.equal(current().status,"ready");assert.equal(current().record.defeatGear,"stormBlade");
 move("ye");const coinsBefore=w.player.coins;act("claimExpedition","highland-watch");assert.equal(w.player.coins,coinsBefore+44);assert.equal(story().complete,4);assert.equal(story().title,"岚石守望者");assert.equal(guide().status,"complete");assert.equal(story().rows[1].status,"complete");assert.throws(()=>act("claimExpedition","highland-watch"),/当前巡护委托/);
 const fourth=story().rows[2].record;assert.deepEqual(ruleReply(w,n("ye"),"岚石高地守望").evidenceIds,[fourth.completionEventId]);
 // Real four-certificate save unlocks only the optional guide, not a new quest.
 const original=structuredClone(w),recordBefore=structuredClone(w.player.adventure.expeditions);
 const newGuide=adventureRuinsGuide(w);assert.ok(newGuide);assert.deepEqual(w,original);assert.equal(guide().status,"complete");assert.equal(adventureRuinsGuide(initialWorld()).status,"locked");
 const old=structuredClone(w);old.player.adventure.xp=360;old.player.adventure.hp=adventureMax(old);old.player.adventure.enemies={};delete old.player.adventure.wildThreat;
 function adventureMax(world){return adventureView(world).maxHP}
 const low=adventureRuinsGuide(old);assert.equal(low.target.kind,"adventureMonster");assert.match(low.target.label,/提升至 Lv.7/);assert.ok(find(old,low.target.id).level<=6);assert.notEqual(find(old,low.target.id).zone,"ruins");
 const hungry=structuredClone(old);hungry.player.adventure.hp=1;movePlayer(hungry,{x:12,y:10});assert.equal(adventureRuinsGuide(hungry).target.kind,"adventureRest");
 const later=structuredClone(w);later.player.adventure.xp=504;later.player.adventure.hp=adventureMax(later);later.player.adventure.loot.echoShard=0;later.player.adventure.enemies={};delete later.player.adventure.wildThreat;
 const collect=adventureRuinsGuide(later);assert.equal(collect.target.kind,"adventureMonster");assert.equal(find(later,collect.target.id).kind,"wisp");assert.match(collect.target.label,/回响碎晶 0\/2/);
 let laterNow=now+600;laterNow=defeat(later,"wisp1",laterNow);movePlayer(later,{x:12,y:10});if(adventureView(later).hp<adventureView(later).maxHP)adventureAction(later,{operation:"rest"},laterNow+=600);laterNow=defeat(later,"wisp2",laterNow);assert.equal(adventureView(later).level,8);
 assert.equal(adventureRuinsGuide(later).target.kind,"adventureWorkshop");assert.match(adventureRuinsGuide(later).target.label,/打造回响长剑/);
 movePlayer(later,{x:36,y:8});adventureAction(later,{operation:"forge",item:"echoBlade"},laterNow+=600);assert.equal(adventureRuinsGuide(later).target.kind,"adventureEquip");assert.equal(adventureRuinsGuide(later).target.id,"echoBlade");assert.equal(adventureState(later).loot.echoShard,0);
 adventureAction(later,{operation:"equip",item:"echoBlade"},laterNow+=600);
 movePlayer(later,{x:12,y:10});if(adventureView(later).hp<adventureView(later).maxHP)adventureAction(later,{operation:"rest"},laterNow+=600);assert.equal(adventureRuinsGuide(later).target.id,"ruinSentinel");
 const justLooking=structuredClone(later);adventureRuinsGuide(later);assert.deepEqual(later,justLooking);assert.equal(adventureState(later).gear.weapon,"echoBlade");
 laterNow=defeat(later,"ruinSentinel",laterNow+600);assert.equal(adventureRuinsGuide(later).status,"complete");assert.equal(adventureRuinsGuide(later).target,null);assert.equal(adventureExpeditionView(later).title,"岚石守望者");assert.deepEqual(later.player.adventure.expeditions,recordBefore);
 assert.equal(adventureRuinsGuide(JSON.parse(JSON.stringify(later))).status,"complete");assert.deepEqual(w.player.adventure.expeditions,recordBefore);


 const records=structuredClone(w.player.adventure.expeditions);w.events=[];assert.equal(story().complete,4);w.player.adventure.expeditions["reef-patrol"].defeatGear="cloth";assert.equal(story().complete,2);assert.equal(current().status,"accepted");w.player.adventure.expeditions=records;
 w.player.adventure.expeditions["dusk-patrol"].completionEventId=records["dusk-patrol"].acceptedEventId;assert.equal(story().complete,1);assert.equal(current().status,"ready");assert.equal(adventureExpeditionRecords(w)["reef-patrol"],undefined);
});

test("old training cert remains independent and foreign namespace cannot unlock new expeditions",()=>{
 const w=initialWorld(),shi=w.npcs.find(n=>n.id==="shi");movePlayer(w,shi);adventureAction(w,{operation:"acceptTraining"},100000);
 const now=defeat(w,"moss1",100000);movePlayer(w,shi);adventureAction(w,{operation:"claimTraining"},now);
 assert.equal(adventureExpeditionView(w).complete,1);const old=structuredClone(w);delete old.player.adventure.expeditions;assert.equal(adventureExpeditionView(old).complete,1);
 old.player.publicId="other";old.seq=1000000010;assert.equal(adventureExpeditionView(old).complete,0);assert.equal(adventureExpeditionView(old).rows[0].status,"locked");
});

test("public patrol quest accepts and claims only current player's real evidence; stale concurrent certification cannot duplicate rewards",async()=>{
 const env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,world="public",body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const act=(uid,s,type,data)=>call(uid,"public",{revision:s.revision,playerRevision:s.playerRevision,type,...data});
 try{
  let a=(await call("story-user")).j,b=(await call("story-peer")).j;
  const apply=async(type,data)=>{const r=await act("story-user",a,type,data);assert.equal(r.status,200,r.j.error);a=r.j;return a},adv=async(operation,data={})=>apply("adventure",{operation,...data});
  const go=async target=>apply("move",{x:target.x,y:target.y}),goNPC=id=>go(a.world.npcs.find(n=>n.id===id));
  const win=async id=>{await go(find(a.world,id,now));for(let i=0;i<12;i++){now+=600;await adv("strike",{target:id});if(a.adventureEffect?.victory)return}throw Error("fixture did not win")};
  await goNPC("shi");await adv("acceptTraining");await win("moss1");await goNPC("shi");await adv("claimTraining");await win("moss2");
  await go({x:36,y:8});await adv("buy",{item:"ironSword"});await adv("equip",{item:"ironSword"});await goNPC("qing");
  const accept=await Promise.all([act("story-user",a,"adventure",{operation:"acceptExpedition",expedition:"dusk-patrol"}),act("story-user",a,"adventure",{operation:"acceptExpedition",expedition:"dusk-patrol"})]);
  assert.deepEqual(accept.map(r=>r.status).sort(),[200,409]);a=accept.find(r=>r.status===200).j;
  assert.equal(adventureExpeditionView(a.world).current.status,"accepted");assert.equal(adventureExpeditionView(b.world).rows[0].status,"locked");
  await win("bat1");assert.equal(adventureExpeditionView(a.world).current.status,"ready");await goNPC("qing");const before=a.world.player.coins;
  const claim=await Promise.all([act("story-user",a,"adventure",{operation:"claimExpedition",expedition:"dusk-patrol"}),act("story-user",a,"adventure",{operation:"claimExpedition",expedition:"dusk-patrol"})]);
  assert.deepEqual(claim.map(r=>r.status).sort(),[200,409]);a=claim.find(r=>r.status===200).j;assert.equal(a.world.player.coins,before+16);
  const saved=adventureExpeditionView((await call("story-user")).j.world);assert.equal(saved.complete,2);assert.ok(saved.rows[0].record.completionEventId>=1000000000);
  b=(await call("story-peer")).j;assert.equal(adventureExpeditionView(b.world).complete,0);assert.equal(adventureExpeditionView((await call("story-user","private")).j.world).complete,0);
  assert.equal(b.world.npcs.find(n=>n.id==="qing").relationships.player,0);assert.ok(!b.world.npcs.find(n=>n.id==="qing").memory.some(m=>m.type==="adventureExpedition"));assert.ok(!b.world.events.some(e=>e.expeditionId));assert.equal(a.model.used,0);
  // A new unlocked option is visible only in this personal projection. The
  // original recommendation cannot be concurrently accepted with it.
  assert.deepEqual(adventureDailyPatrolView(a.world).options.map(x=>x.id),["grove-watch","dusk-watch"]);
  const chosen=await Promise.all([act("story-user",a,"adventure",{operation:"acceptDailyPatrol",patrol:"dusk-watch"}),act("story-user",a,"adventure",{operation:"acceptDailyPatrol",patrol:"dusk-watch"})]);
  assert.deepEqual(chosen.map(r=>r.status).sort(),[200,409]);a=chosen.find(r=>r.status===200).j;
  assert.equal(adventureDailyPatrolView(a.world).id,"dusk-watch");assert.equal(adventureDailyPatrolView(a.world).options,undefined);
  const unchanged={coins:a.world.player.coins,affinity:a.world.npcs.find(n=>n.id==="qing").relationships.player,xp:adventureState(a.world).xp,hp:adventureState(a.world).hp};
  const returned=await Promise.all([act("story-user",a,"adventure",{operation:"returnDailyPatrol",patrol:"dusk-watch"}),act("story-user",a,"adventure",{operation:"returnDailyPatrol",patrol:"dusk-watch"})]);
  assert.deepEqual(returned.map(r=>r.status).sort(),[200,409]);a=returned.find(r=>r.status===200).j;assert.equal(adventureDailyPatrolView(a.world).status,"available");assert.equal(adventureDailyPatrolView(a.world).returnedToday,true);assert.deepEqual({coins:a.world.player.coins,affinity:a.world.npcs.find(n=>n.id==="qing").relationships.player,xp:adventureState(a.world).xp,hp:adventureState(a.world).hp},unchanged);
  const privateReturn=(await call("story-user","private")).j,peerReturn=(await call("story-peer")).j;assert.equal(adventureState(privateReturn.world).dailyPatrolReturn,undefined);assert.equal(adventureState(peerReturn.world).dailyPatrolReturn,undefined);for(const other of [privateReturn,peerReturn])assert.ok(!other.world.events.some(e=>e.eventType==="adventureDailyPatrolReturned"));
  await adv("acceptDailyPatrol",{patrol:"dusk-watch"});assert.equal(adventureDailyPatrolView(a.world).canReturn,false);const denied=await act("story-user",a,"adventure",{operation:"returnDailyPatrol",patrol:"dusk-watch"});assert.equal(denied.status,400);

  assert.equal(adventureDailyPatrolView((await call("story-peer")).j.world),null);assert.equal(adventureDailyPatrolView((await call("story-user","private")).j.world),null);
  // Synthetic midgame gear/level fixture only; prior quest proofs above and
  // the following two chapter accept/defeat/claim are real server actions.
  const personal=JSON.parse((await env.DB.prepare("SELECT state_json FROM public_players WHERE user_id=?").bind("story-user").first()).state_json);
  personal.player.adventure={...personal.player.adventure,xp:360,hp:66,owned:["woodSword","cloth","ironSword","crystalArmor","stormBlade"],gear:{weapon:"stormBlade",armor:"crystalArmor"},loot:{shard:2}};
  await env.DB.prepare("UPDATE public_players SET state_json=? WHERE user_id=?").bind(JSON.stringify(personal),"story-user").run();a=(await call("story-user")).j;
  await goNPC("xi");await adv("acceptExpedition",{expedition:"reef-patrol"});await win("guardian");await goNPC("xi");await adv("claimExpedition",{expedition:"reef-patrol"});assert.equal(adventureExpeditionView(a.world).complete,3);
  await go({x:12,y:10});if(adventureView(a.world).hp<adventureView(a.world).maxHP)await adv("rest");
  await goNPC("ye");await adv("acceptExpedition",{expedition:"highland-watch"});assert.equal(adventureExpeditionView(a.world).current.status,"accepted");
  await win("skyWarden");assert.equal(adventureExpeditionView(a.world).current.status,"ready");assert.equal(adventureState(a.world).loot.windCore,3);
  await goNPC("ye");const highCoins=a.world.player.coins;
  const highClaim=await Promise.all([act("story-user",a,"adventure",{operation:"claimExpedition",expedition:"highland-watch"}),act("story-user",a,"adventure",{operation:"claimExpedition",expedition:"highland-watch"})]);assert.deepEqual(highClaim.map(r=>r.status).sort(),[200,409]);a=highClaim.find(r=>r.status===200).j;
  assert.equal(a.world.player.coins,highCoins+44);const savedHigh=(await call("story-user")).j;assert.equal(adventureExpeditionView(savedHigh.world).title,"岚石守望者");assert.ok(adventureExpeditionView(savedHigh.world).rows[2].record.completionEventId>=1000000000);
  b=(await call("story-peer")).j;let priv=(await call("story-user","private")).j;
  for(const other of [b,priv]){assert.equal(adventureState(other.world).loot.windCore,0);assert.equal(adventureExpeditionView(other.world).complete,0);assert.equal(adventureBestiaryView(other.world).rows.find(x=>x.kind==="skyWarden").unlocked,false);assert.equal(other.world.npcs.find(n=>n.id==="ye").relationships.player,0);assert.ok(!other.world.events.some(e=>e.expeditionId==="highland-watch"))}
  assert.equal(savedHigh.model.used,0);
 }finally{Date.now=origNow}
});

test("quick expedition command checks current NPC, stage, exact quest id and pending flight",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),s={npc:"qing",pending:false},q={npc:"qing",id:"dusk-patrol",title:"暮影林地巡护",canAccept:true,canClaim:false},calls=[],c=vm.createContext({quickSession:s,W:{},quickSessionCurrent:x=>x===s,nearbyLocked:()=>c.locked,locked:false,nearbyResidentView:()=>[{id:"qing"}],adventureExpeditionView:()=>({current:q}),renderQuickResident(){},$:()=>({open:true}),act:(type,data)=>{calls.push([type,data]);return new Promise(resolve=>c.finish=resolve)}});
 vm.runInContext(source.slice(source.indexOf("async function runQuickAdventureExpedition("),source.indexOf("// Read-only comparisons")),c);
 assert.equal(await c.runQuickAdventureExpedition(s,"acceptExpedition","reef-patrol"),false);assert.equal(await c.runQuickAdventureExpedition(s,"claimExpedition","dusk-patrol"),false);
 c.locked=true;assert.equal(await c.runQuickAdventureExpedition(s,"acceptExpedition","dusk-patrol"),false);c.locked=false;
 const p=c.runQuickAdventureExpedition(s,"acceptExpedition","dusk-patrol");assert.equal(s.pending,true);assert.equal(await c.runQuickAdventureExpedition(s,"acceptExpedition","dusk-patrol"),false);c.finish(true);assert.equal(await p,true);assert.deepEqual(JSON.parse(JSON.stringify(calls)),[["adventure",{operation:"acceptExpedition",expedition:"dusk-patrol"}]]);
});

test("new expedition map dispatch validates exact current stage and only routes or opens a legal local interaction",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],ctx=vm.createContext({adventureControlNow:()=>Date.now(),W:{player:{}},ADVENTURE_ZONES:{},MAP_CONFIG:{places:{}},adventureContextCurrent:c=>c?.epoch===1,adventureUILocked:()=>ctx.locked,locked:false,adventureView:()=>({monsters:[],expeditionView:{current:{id:"reef-patrol"}}}),adventureJourneyGuide:()=>({target:ctx.target}),target:{kind:"adventureWorkshop",id:"workshop",radius:3},mapLegalRadiusRoute:()=>ctx.path,path:[{x:36,y:8}],adventureSelected:null,closeAdventurePanel(){},updateAdventureHUD(){},openQuickResident:id=>{calls.push(["chat",id]);return true},openAdventurePanel:p=>{calls.push(["workshop",p.workshop]);return true},act:async(op,p)=>{calls.push([op,p.x,p.y]);return true}});
 vm.runInContext(source.slice(source.indexOf("async function adventureTravel("),source.indexOf("// Scene-local cue")),ctx);
 const c={epoch:1};assert.equal(await ctx.adventureTravel(c,"expedition:dusk-patrol"),false);assert.equal(await ctx.adventureTravel({epoch:0},"expedition:reef-patrol"),false);ctx.locked=true;assert.equal(await ctx.adventureTravel(c,"expedition:reef-patrol"),false);ctx.locked=false;
 assert.equal(await ctx.adventureTravel(c,"expedition:reef-patrol"),true);assert.deepEqual(calls,[["move",36,8]]);
 ctx.path=[];assert.equal(await ctx.adventureTravel(c,"expedition:reef-patrol"),true);assert.deepEqual(calls.at(-1),["workshop",true]);
 ctx.target={kind:"adventureTrainer",id:"xi",radius:3};assert.equal(await ctx.adventureTravel(c,"expedition:reef-patrol"),true);assert.deepEqual(calls.at(-1),["chat","xi"]);
 ctx.target={kind:"adventureMonster",id:"guardian",radius:1};assert.equal(await ctx.adventureTravel(c,"expedition:reef-patrol"),true);assert.equal(ctx.adventureSelected,"guardian");assert.equal(calls.length,3);
 ctx.path=null;assert.equal(await ctx.adventureTravel(c,"expedition:reef-patrol"),false);assert.equal(calls.length,3);
});

test("tracked story after a victory prioritizes the next legal quest step over unrelated idle combat",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),start=source.indexOf(" const ready=adventureFreeTarget(W,v,adventureSelected,adventureSwingFacing()),target=visible?"),end=source.indexOf("\n hud.dataset.practice=",start);assert.ok(start>=0&&end>start);
 const c=vm.createContext({visible:true,W:{},v:{engaged:[]},adventureSelected:null,trackedQuest:"adventure",adventureTargetModel:()=>c.candidate,adventureFreeTarget:()=>c.ready||null,adventureSwingFacing:()=>"east",candidate:{id:"crab2"},currentQuestGuide:()=>c.guide,guide:{target:{kind:"adventureTrainer",id:"xi"}}});
 const plan=new vm.Script("(()=>{"+source.slice(start,end)+";return m})()");
 assert.equal(plan.runInContext(c),null);c.guide.target={kind:"adventureWorkshop",id:"workshop"};assert.equal(plan.runInContext(c),null);
 c.guide.target={kind:"adventureMonster",id:"guardian"};assert.equal(plan.runInContext(c),null);c.candidate={id:"guardian"};assert.equal(plan.runInContext(c).id,"guardian");
 c.candidate={id:"crab2"};c.adventureSelected="crab2";assert.equal(plan.runInContext(c).id,"crab2");c.adventureSelected=null;c.v.engaged=["crab2"];assert.equal(plan.runInContext(c).id,"crab2");
 c.v.engaged=[];c.trackedQuest="journey";assert.equal(plan.runInContext(c).id,"crab2");c.ready={id:"guardian"};assert.equal(plan.runInContext(c).id,"guardian");
 // A nearby curse-spirit cannot hide the real Sentinel counter opportunity.
 c.v.monsters=[{id:"ruinSentinel",available:true,counterBonus:5},{id:"guardian",available:true}];c.v.wildThreat={id:"ruinSentinel",phase:"recover"};assert.equal(plan.runInContext(c).id,"ruinSentinel");c.v.monsters[0].counterBonus=0;assert.equal(plan.runInContext(c).id,"guardian");c.v.monsters[0].counterBonus=5;c.adventureSelected="guardian";assert.equal(plan.runInContext(c).id,"guardian");
 // The practice HUD is a separate, actually adjacent safe target; a real
 // enemy/explicit lock always takes priority, and a distant dummy never does.
 const practicePlan=new vm.Script("(()=>{"+source.slice(start,end)+";return practice})()");
 c.v.practice={safe:true,dummy:{id:"practiceDummy"}};assert.equal(practicePlan.runInContext(c),null);
 c.adventureSelected=null;c.ready=null;c.candidate=null;c.v.monsters=[];c.v.wildThreat=null;c.trackedQuest="adventure";c.guide.target={kind:"adventureWorkshop",id:"workshop"};assert.equal(plan.runInContext(c),null);assert.equal(practicePlan.runInContext(c).dummy.id,"practiceDummy");
 c.v.practice.safe=false;assert.equal(practicePlan.runInContext(c),null);

});

test("main story distinguishes acquiring missing gear at the shop from equipping owned gear anywhere",()=>{
 const w=initialWorld(),n=id=>w.npcs.find(n=>n.id===id),guide=()=>adventureJourneyGuide(w);let now=100000;
 movePlayer(w,n("shi"));adventureAction(w,{operation:"acceptTraining"},now);now=defeat(w,"moss1",now);movePlayer(w,n("shi"));adventureAction(w,{operation:"claimTraining"},now);now=defeat(w,"moss2",now);
 assert.equal(guide().target.kind,"adventureWorkshop");
 movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"buy",item:"ironSword"},now);movePlayer(w,{x:53,y:26});
 const before=structuredClone(w),t=guide().target;assert.equal(t.kind,"adventureEquip");assert.equal(t.id,"ironSword");assert.equal(t.expedition,"dusk-patrol");assert.equal(t.radius,0);assert.deepEqual(mapLegalRadiusRoute(w.player,t,t.radius),[]);assert.deepEqual(w,before);
 adventureAction(w,{operation:"equip",item:t.id},now);assert.deepEqual([w.player.x,w.player.y,w.player.coins],[before.player.x,before.player.y,before.player.coins]);assert.equal(guide().target.id,"qing");
 movePlayer(w,n("qing"));adventureAction(w,{operation:"acceptExpedition",expedition:"dusk-patrol"},now);adventureAction(w,{operation:"equip",item:"woodSword"},now);movePlayer(w,{x:53,y:26});
 assert.equal(guide().target.kind,"adventureEquip");adventureAction(w,{operation:"equip",item:guide().target.id},now);assert.equal(guide().target.kind,"adventureMonster");
});

test("local expedition equipment action rejects stale stage, wrong item, already changed target and locks",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],ctx=vm.createContext({W:{},adventureContextCurrent:c=>c?.epoch===1,adventureUILocked:()=>ctx.locked,locked:false,adventureJourneyGuide:()=>ctx.guide,guide:{target:{kind:"adventureEquip",expedition:"dusk-patrol",id:"ironSword"}},runAdventureAction:async(c,op,id)=>{calls.push([op,id]);return true}});
 vm.runInContext(source.slice(source.indexOf("async function runAdventureExpeditionEquip("),source.indexOf("async function adventureTravel(")),ctx);
 assert.equal(await ctx.runAdventureExpeditionEquip({epoch:0},"dusk-patrol","ironSword"),false);assert.equal(await ctx.runAdventureExpeditionEquip({epoch:1},"reef-patrol","ironSword"),false);assert.equal(await ctx.runAdventureExpeditionEquip({epoch:1},"dusk-patrol","forestBlade"),false);
 ctx.locked=true;assert.equal(await ctx.runAdventureExpeditionEquip({epoch:1},"dusk-patrol","ironSword"),false);ctx.locked=false;
 assert.equal(await ctx.runAdventureExpeditionEquip({epoch:1},"dusk-patrol","ironSword"),true);assert.deepEqual(calls,[["equip","ironSword"]]);ctx.guide={target:{kind:"adventureTrainer",id:"qing"}};assert.equal(await ctx.runAdventureExpeditionEquip({epoch:1},"dusk-patrol","ironSword"),false);assert.equal(calls.length,1);
});

test("level preparation prefers survivable reachable practice, routes to explicit rest if needed, and never changes player state",()=>{
 const w=initialWorld(),n=id=>w.npcs.find(n=>n.id===id),guide=()=>adventureJourneyGuide(w),view=()=>adventureView(w);let now=100000;
 movePlayer(w,n("shi"));adventureAction(w,{operation:"acceptTraining"},now);now=defeat(w,"moss1",now);movePlayer(w,n("shi"));adventureAction(w,{operation:"claimTraining"},now);
 w.player.adventure.hp=1;
 const before=structuredClone(w),rest=adventureSafeRestTarget(w,view()),target=guide().target;
 assert.equal(target.kind,"adventureRest");assert.equal(target.id,rest.id);assert.deepEqual(w,before);
 if(rest.path.length)movePlayer(w,rest.path.at(-1));assert.equal(view().hp,1);assert.equal(guide().target.kind,"adventureRest");
 adventureAction(w,{operation:"rest"},now);assert.equal(view().hp,view().maxHP);assert.equal(guide().target.kind,"adventureMonster");
 now=defeat(w,"moss2",now);movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"buy",item:"ironSword"},now);adventureAction(w,{operation:"equip",item:"ironSword"},now);
 movePlayer(w,n("qing"));adventureAction(w,{operation:"acceptExpedition",expedition:"dusk-patrol"},now);now=defeat(w,"bat1",now);movePlayer(w,{x:12,y:10});adventureAction(w,{operation:"rest"},now);now=defeat(w,"bat2",now);movePlayer(w,n("qing"));adventureAction(w,{operation:"claimExpedition",expedition:"dusk-patrol"},now);
 now=defeat(w,"moss3",now);movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"forge",item:"forestBlade"},now);adventureAction(w,{operation:"equip",item:"forestBlade"},now);
 w.minute+=60;movePlayer(w,{x:56,y:32});w.player.adventure.hp=8;
 const v=view();assert.equal(v.level,3);assert.equal(v.expeditionView.current.id,"reef-patrol");
 const candidates=v.monsters.filter(m=>m.available&&m.behavior!=="returning"&&mapLegalRadiusRoute(w.player,m,1)!==null);
 assert.ok(candidates.some(m=>m.kind==="crab"&&adventureNormalRisk(v,m).unsafe));assert.ok(candidates.some(m=>m.kind==="bat"&&!adventureNormalRisk(v,m).unsafe));
 const frozen=structuredClone(w),safe=guide().target;assert.equal(safe.kind,"adventureMonster");assert.equal(find(w,safe.id).kind,"bat");assert.equal(adventureNormalRisk(v,find(w,safe.id)).unsafe,false);assert.deepEqual(w,frozen);
 w.player.adventure.hp=v.maxHP;assert.equal(find(w,guide().target.id).kind,"crab");
});

test("real-grown carrots and caught fish become one existing soup serving for explicit out-of-combat healing",()=>{
 const w=initialWorld(),view=()=>adventureView(w),now=100000;
 movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant",item:"sunroot"});advanceLife(w);advanceLife(w);farmAction(w,{operation:"harvest",item:"sunroot"});
 assert.equal(w.player.inventory.sunroot,2);
 movePlayer(w,{x:12,y:17});fishAction(w,{operation:"cast",spot:"pond"});advanceLife(w);fishAction(w,{operation:"reel",spot:"pond"});assert.equal(w.player.inventory.silverfish,1);
 movePlayer(w,{x:19,y:7});const coins=w.player.coins;economyAction(w,{operation:"craft",recipe:"riverSoup"});assert.equal(w.player.inventory.riverSoup,1);assert.equal(w.player.inventory.silverfish??0,0);assert.equal(w.player.inventory.sunroot,1);assert.equal(w.player.coins,coins);
 const eat=item=>adventureAction(w,{operation:"eatMeal",item,quantity:99,healed:999},now+1800);
 const full=structuredClone(w);assert.throws(()=>eat("riverSoup"),/脱战/);assert.deepEqual(w,full);
 go(w,"moss1");strike(w,"moss1",now);const engaged=structuredClone(w);assert.throws(()=>eat("riverSoup"),/脱战/);assert.deepEqual(w,engaged);assert.equal(view().meals.preferred,null);
 adventureAction(w,{operation:"pulse"},now+1100);strike(w,"moss1",now+1200);assert.equal(view().hp,33);assert.equal(view().meals.preferred.id,"riverSoup");assert.equal(view().meals.preferred.gain,3);
 const before={xp:view().xp,coins:w.player.coins,kills:view().kills,potions:view().potions,focus:view().focus};const res=eat("riverSoup");assert.match(res.receipt,/暖湾鱼汤 ×1.*生命 \+3/);assert.deepEqual(res.adventureMealEffect,{itemId:"riverSoup",gain:3,x:w.player.x,y:w.player.y});assert.equal(view().hp,36);assert.equal(w.player.inventory.riverSoup??0,0);
 assert.deepEqual({xp:view().xp,coins:w.player.coins,kills:view().kills,potions:view().potions,focus:view().focus},before);
 assert.deepEqual([w.events.at(-1).eventType,w.events.at(-1).itemId,w.events.at(-1).quantity,w.events.at(-1).healed],["adventureMeal","riverSoup",1,3]);
 const after=structuredClone(w);assert.throws(()=>eat("riverSoup"),/脱战/);assert.throws(()=>eat("sunroot"),/脱战/);assert.deepEqual(w,after);
 assert.equal(adventureView(JSON.parse(JSON.stringify(w))).hp,36);
});

test("field meal choice is honest, minimizes wasted healing, rejects corrupt inventory and stays opt-in",()=>{
 const w=initialWorld();movePlayer(w,{x:53,y:26});w.player.adventure={hp:31};w.player.inventory={honeyBread:1,riverSoup:2,nightEelStew:21,sunroot:9};
 const v=adventureView(w),m=v.meals,before=structuredClone(w);
 assert.equal(m.preferred.id,"honeyBread");assert.equal(m.preferred.gain,5);assert.equal(m.choices.find(c=>c.id==="nightEelStew").held,0);assert.equal(m.held,3);assert.deepEqual(w,before);
 w.player.adventure.hp=16;assert.equal(adventureView(w).meals.preferred.id,"riverSoup");assert.equal(adventureView(w).meals.preferred.gain,16);
 assert.throws(()=>adventureAction(w,{operation:"eatMeal",item:"nightEelStew"},100000),/实际持有/);
 const old=structuredClone(w);delete old.player.adventure;assert.equal(adventureView(old).meals.preferred,null);
 movePlayer(w,{x:12,y:10});assert.equal(adventureView(w).meals.preferred,null);assert.throws(()=>adventureAction(w,{operation:"eatMeal",item:"honeyBread"},100000),/实际野区/);
 assert.equal(ADVENTURE_MEAL_HP.riverSoup,16);
});

test("main story field meal recommendation is explicit, uses actual prepared food and falls back to safe rest",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="shi");movePlayer(w,n);adventureAction(w,{operation:"acceptTraining"},100000);const now=defeat(w,"moss1",100000);movePlayer(w,n);adventureAction(w,{operation:"claimTraining"},now);
 movePlayer(w,{x:53,y:26});w.player.adventure.hp=1;w.player.inventory.riverSoup=1;
 const before=structuredClone(w),t=adventureJourneyGuide(w).target;assert.equal(t.kind,"adventureMeal");assert.equal(t.id,"riverSoup");assert.equal(t.radius,0);assert.deepEqual(w,before);
 adventureAction(w,{operation:"eatMeal",item:t.id},now);assert.equal(adventureView(w).hp,17);assert.equal(adventureJourneyGuide(w).target.kind,"adventureMonster");assert.equal(w.player.inventory.riverSoup??0,0);
 w.player.adventure.hp=1;assert.equal(adventureJourneyGuide(w).target.kind,"adventureRest");
});

test("explicit field meal controls reject stale world, stale choice, and locked interaction",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],c=vm.createContext({W:{},worldEpoch:1,worldMode:"private",adventurePanelOpen:false,adventureUILocked:()=>c.locked,locked:false,adventureContextCurrent:x=>x?.epoch===1,adventureMealRows:()=>c.rows,rows:[{entry:"adventure:meal:riverSoup"}],adventureJourneyGuide:()=>c.guide,guide:{target:{kind:"adventureMeal",id:"riverSoup",expedition:"dusk-patrol"}},runAdventureAction:async(c,op,id)=>{calls.push([op,id]);return true}});
 vm.runInContext(source.slice(source.indexOf("async function runNearbyAdventureMeal("),source.indexOf("function adventureProgress("))+"\n"+source.slice(source.indexOf("async function runAdventureExpeditionMeal("),source.indexOf("async function adventureTravel(")),c);
 assert.equal(await c.runNearbyAdventureMeal("honeyBread"),false);assert.equal(await c.runAdventureExpeditionMeal({epoch:0},"dusk-patrol","riverSoup"),false);assert.equal(await c.runAdventureExpeditionMeal({epoch:1},"reef-patrol","riverSoup"),false);
 c.locked=true;assert.equal(await c.runNearbyAdventureMeal("riverSoup"),false);assert.equal(await c.runAdventureExpeditionMeal({epoch:1},"dusk-patrol","riverSoup"),false);c.locked=false;
 assert.equal(await c.runNearbyAdventureMeal("riverSoup"),true);c.rows=[];assert.equal(await c.runNearbyAdventureMeal("riverSoup"),false);
 assert.equal(await c.runAdventureExpeditionMeal({epoch:1},"dusk-patrol","riverSoup"),true);c.guide={target:{kind:"adventureRest"}};assert.equal(await c.runAdventureExpeditionMeal({epoch:1},"dusk-patrol","riverSoup"),false);assert.deepEqual(calls,[["eatMeal","riverSoup"],["eatMeal","riverSoup"]]);
});

test("public field meal consumes only one personal serving on concurrent stale clicks, cannot affect another player or private save",async()=>{
 const env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,world="public",body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const act=(uid,s,type,data)=>call(uid,"public",{revision:s.revision,playerRevision:s.playerRevision,type,...data});
 try{
  let a=(await call("meal-user")).j,b=(await call("meal-peer")).j;
  const moved=await act("meal-user",a,"move",{x:53,y:26});assert.equal(moved.status,200);
  // Fictional test fixture only, never the production player's data.
  const row=await env.DB.prepare("SELECT state_json FROM public_players WHERE user_id=?").bind("meal-user").first(),p=JSON.parse(row.state_json);
  p.player.inventory={riverSoup:1};p.player.adventure={hp:12};await env.DB.prepare("UPDATE public_players SET state_json=? WHERE user_id=?").bind(JSON.stringify(p),"meal-user").run();
  a=(await call("meal-user")).j;assert.equal(adventureView(a.world).hp,12);assert.equal(adventureView(a.world).meals.preferred.id,"riverSoup");
  const actions=await Promise.all([act("meal-user",a,"adventure",{operation:"eatMeal",item:"riverSoup"}),act("meal-user",a,"adventure",{operation:"eatMeal",item:"riverSoup"})]);assert.deepEqual(actions.map(x=>x.status).sort(),[200,409]);a=actions.find(x=>x.status===200).j;
  assert.equal(adventureView(a.world).hp,28);assert.equal(a.adventureMealEffect?.gain,16);assert.equal(a.world.player.inventory.riverSoup??0,0);assert.equal(a.world.events.filter(e=>e.eventType==="adventureMeal").length,1);
  const peer=(await call("meal-peer")).j;assert.equal(adventureView(peer.world).hp,36);assert.equal(peer.adventureMealEffect,undefined);assert.equal(peer.world.player.inventory.riverSoup??0,0);assert.equal(peer.world.events.some(e=>e.eventType==="adventureMeal"),false);assert.equal(peer.world.player.coins,b.world.player.coins);
  const personal=(await call("meal-user","private")).j;assert.equal(adventureView(personal.world).hp,36);assert.equal(personal.world.events.some(e=>e.eventType==="adventureMeal"),false);assert.equal(a.model.used,0);
 }finally{Date.now=origNow}
});

test("field contextual meal row requires actual wild position and held preparation; it never hides higher-priority interactions",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({adventureControlNow:()=>Date.now(),adventureView,ADVENTURE_ZONES});
 vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\n"+readFileSync("src/adventure.js","utf8").split("function adventureZoneAt(")[1].split("function adventureMealView(")[0].replace(/^/,"function adventureZoneAt(")+"\n"+source.slice(source.indexOf("function adventureMealRows("),source.indexOf("async function runNearbyAdventureMeal(")),c);
 const w=initialWorld();w.player.inventory.riverSoup=1;w.player.adventure={hp:5};
 assert.deepEqual(c.adventureMealRows(w,[]),[]);movePlayer(w,{x:53,y:26});
 // Supply the same authoritative zone bounds for the isolated client VM.
 const rows=c.adventureMealRows(w,[]);assert.equal(rows[0].entry,"adventure:meal:riverSoup");assert.match(rows[0].status,/恢复 16 HP/);
 const important={kind:"service",entry:"sell:starberry",priority:0};assert.equal(c.adventureMealRows(w,[important])[0],important);
 w.player.adventure.hp=36;assert.deepEqual(c.adventureMealRows(w,[]),[]);
});

test("basic soup source links follow authoritative crop and active fishing line then disappear when held",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],w=initialWorld();
 const c=vm.createContext({W:w,recipeIngredientGuide,mapLegalRadiusRoute,FARM_PLOTS:{first:{x:34,y:18},second:{x:32,y:18}},FISHING:{pond:{x:12,y:17},harbor:{x:17,y:25}},adventureContextCurrent:c=>c?.epoch===1,adventureUILocked:()=>c.locked,locked:false,adventureSelected:"moss1",closeAdventurePanel(){},openGameFarm:id=>{calls.push(["farm",id]);return true},openGameFish:id=>{calls.push(["fish",id]);return true},act:async(op,p)=>{calls.push([op,p.x,p.y]);return true}});
 vm.runInContext(source.slice(source.indexOf("function adventureSupplySources("),source.indexOf("async function adventureTravel(")),c);
 const list=()=>c.adventureSupplySources(w),farm=()=>list().find(r=>r.id==="sunroot"),fish=()=>list().find(r=>r.id==="silverfish");
 assert.equal(farm().source.target,"first");assert.equal(fish().source.target,"pond");assert.ok(farm().path.length>0);
 const key=farm().key;assert.equal(await c.runAdventureMealSource({epoch:0},key),false);assert.equal(await c.runAdventureMealSource({epoch:1},key),true);assert.equal(calls[0][0],"move");
 movePlayer(w,{x:34,y:18});assert.equal(await c.runAdventureMealSource({epoch:1},key),true);assert.deepEqual(calls.at(-1),["farm","first"]);
 movePlayer(w,{x:17,y:25});fishAction(w,{operation:"cast",spot:"harbor"});assert.equal(fish().source.target,"harbor");assert.equal(await c.runAdventureMealSource({epoch:1},"meal-source:silverfish:fish:pond"),false);assert.equal(await c.runAdventureMealSource({epoch:1},fish().key),true);assert.deepEqual(calls.at(-1),["fish","harbor"]);
 w.player.inventory.sunroot=1;w.player.inventory.silverfish=1;assert.equal(list().length,0);assert.equal(await c.runAdventureMealSource({epoch:1},key),false);
});

test("personal meal animation requires accepted receipt at same tile, world, and epoch; expires and respects reduced motion",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({ADVENTURE_MEAL_HP});
 vm.runInContext(source.slice(source.indexOf("function adventureMealEffectReceipt("),source.indexOf("function drawAdventureFieldMeal(")),c);
 const w={player:{x:53,y:26}},j={world:w,adventureMealEffect:{itemId:"riverSoup",gain:3,x:53,y:26}};
 const effect=c.adventureMealEffectReceipt(j,1,"public",1000);assert.equal(effect.itemId,"riverSoup");assert.equal(effect.gain,3);
 for(const a of [{...j.adventureMealEffect,gain:17},{...j.adventureMealEffect,gain:0},{...j.adventureMealEffect,x:52},{...j.adventureMealEffect,itemId:"sunroot"}])assert.equal(c.adventureMealEffectReceipt({world:w,adventureMealEffect:a},1,"public",1000),null);
 assert.equal(c.adventureMealEffectReceipt({world:w},1,"public",1000),null);
 const cam={x:20,ox:0,scale:1.35},worldX=20+195/1.35;
 assert.equal(c.adventureMealLabelX(worldX,1363,cam,true),worldX);assert.equal(c.adventureMealLabelX(worldX,390,cam,false),worldX);
 const shifted=c.adventureMealLabelX(worldX,390,cam,true);assert.ok((shifted-cam.x)*cam.scale>=250-1e-6);assert.ok((shifted-cam.x)*cam.scale<=352);
 const f=c.adventureMealEffectFrame(effect,w,1500,1,"public");assert.equal(f.lift,7);assert.equal(f.gain,3);assert.equal(f.showPlate,true);
 const still=c.adventureMealEffectFrame(effect,w,1900,1,"public",true);assert.equal(still.lift,0);assert.equal(still.alpha,1);assert.equal(still.showPlate,true);
 assert.equal(c.adventureMealEffectFrame(effect,w,2000,1,"public"),null);assert.equal(c.adventureMealEffectFrame(effect,w,1500,2,"public"),null);assert.equal(c.adventureMealEffectFrame(effect,w,1500,1,"private"),null);assert.equal(c.adventureMealEffectFrame(effect,{player:{x:54,y:26}},1500,1,"public"),null);
});

test("travel bread source only suggests legal route, explicit bakery purchase costs exactly three coins and feeds the existing inventory",()=>{
 const w=initialWorld(),before=structuredClone(w),v=breadShopView(w,true);
 assert.equal(v.canBuy,false);assert.ok(v.path.length>0);assert.equal(v.heal,6);assert.deepEqual(w,before);
 assert.throws(()=>economyAction(w,{operation:"buy",item:"honeyBread",quantity:1}),/前往/);assert.deepEqual(w,before);
 movePlayer(w,v.path.at(-1));assert.equal(breadShopView(w,true).canBuy,true);assert.deepEqual(breadShopView(w,true).path,[]);assert.equal(w.player.coins,before.player.coins);
 economyAction(w,{operation:"buy",item:"honeyBread",quantity:1,price:0});assert.equal(w.player.coins,before.player.coins-3);assert.equal(w.player.inventory.honeyBread,1);
 movePlayer(w,{x:53,y:26});w.player.adventure={hp:26};assert.equal(adventureView(w).meals.preferred.id,"honeyBread");adventureAction(w,{operation:"eatMeal",item:"honeyBread"},100000);
 assert.equal(adventureView(w).hp,32);assert.equal(w.player.inventory.honeyBread??0,0);assert.equal(w.player.coins,before.player.coins-3);
 movePlayer(w,{x:28,y:15});for(const count of [-1,1.5,"2",20,21]){w.player.inventory.honeyBread=count;const snapshot=structuredClone(w);assert.equal(breadShopView(w).canBuy,false);assert.throws(()=>economyAction(w,{operation:"buy",item:"honeyBread"}),/上限|无效/);assert.deepEqual(w,snapshot)}
 w.player.inventory.honeyBread=0;w.player.coins=2;assert.equal(breadShopView(w,true).canBuy,false);assert.throws(()=>economyAction(w,{operation:"buy",item:"honeyBread"}),/不足/);
});

test("adventure-only local bread cue retains original shop in other journeys and rejects stale purchase controls",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],w=initialWorld(),ctx=vm.createContext({W:w,breadShopView,worldEpoch:1,worldMode:"private",adventureContextCurrent:c=>c?.epoch===1,adventureUILocked:()=>ctx.locked,locked:false,adventurePanelOpen:false,adventurePanelContext:null,adventurePending:null,trackedQuest:"adventure",updateAdventureHUD(){},act:async(op,p)=>{calls.push([op,p]);return true}});
 vm.runInContext(source.slice(source.indexOf("function adventureBreadRows("),source.indexOf("function adventureProgress(")),ctx);
 const rows=[{entry:"bread",id:"bakery-shop",name:"面包房商店",priority:1},{entry:"place:bakery",id:"bakery"}];assert.equal(ctx.adventureBreadRows(w,rows,true),rows);movePlayer(w,{x:28,y:15});assert.equal(ctx.adventureBreadRows(w,rows,false),rows);const updated=ctx.adventureBreadRows(w,rows,true);assert.equal(updated[0].entry,"adventure:buy-bread");assert.match(updated[0].status,/3星币/);assert.equal(updated[1],rows[1]);assert.equal(rows[0].entry,"bread");
 assert.equal(await ctx.runAdventureBreadPurchase({epoch:0},{nearby:true}),false);ctx.trackedQuest="journey";assert.equal(await ctx.runNearbyAdventureBread(),false);ctx.trackedQuest="adventure";ctx.locked=true;assert.equal(await ctx.runNearbyAdventureBread(),false);ctx.locked=false;
 assert.equal(await ctx.runNearbyAdventureBread(),true);assert.deepEqual(JSON.parse(JSON.stringify(calls)),[["economy",{operation:"buy",item:"honeyBread",quantity:1}]]);
 const c={epoch:1};ctx.adventurePanelOpen=true;ctx.adventurePanelContext=c;assert.equal(await ctx.runAdventureBreadPurchase({epoch:1}),false);assert.equal(await ctx.runAdventureBreadPurchase(c),true);ctx.adventurePanelOpen=false;assert.equal(await ctx.runAdventureBreadPurchase(c),false);
 w.player.coins=2;assert.equal(ctx.adventureBreadRows(w,rows,true),rows);assert.equal(await ctx.runNearbyAdventureBread(),false);assert.equal(calls.length,2);
});

test("public bakery purchase near legal counter is one revision-protected personal transaction",async()=>{
 const env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,world="public",body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const act=(uid,s,type,data)=>call(uid,"public",{revision:s.revision,playerRevision:s.playerRevision,type,...data});
 try{
  let a=(await call("bread-user")).j,b=(await call("bread-peer")).j;const path=breadShopView(a.world,true).path;
  let r=await act("bread-user",a,"move",path.at(-1));assert.equal(r.status,200);a=r.j;assert.equal(breadShopView(a.world).canBuy,true);assert.equal(a.world.player.coins,30);
  const data={operation:"buy",item:"honeyBread",quantity:1};
  const rs=await Promise.all([act("bread-user",a,"economy",data),act("bread-user",a,"economy",data)]);assert.deepEqual(rs.map(x=>x.status).sort(),[200,409]);a=rs.find(x=>x.status===200).j;
  assert.equal(a.world.player.inventory.honeyBread,1);assert.equal(a.world.player.coins,27);
  const peer=(await call("bread-peer")).j;assert.equal(peer.world.player.coins,b.world.player.coins);assert.equal(peer.world.player.inventory.honeyBread??0,0);const privateSave=(await call("bread-user","private")).j;assert.equal(privateSave.world.player.inventory.honeyBread??0,0);assert.equal(privateSave.world.player.coins,30);
  assert.equal(a.model.used,0);
 }finally{Date.now=origNow}
});

test("full health wild monster proactively notices, telegraphs and attacks once per real cooldown, no offline catch-up",()=>{
 const w=initialWorld(),pulse=now=>adventureAction(w,{operation:"pulse",damage:999},now),v=()=>adventureView(w,100000),coins=w.player.coins;
 movePlayer(w,{x:53,y:26});assert.equal(adventureThreatCandidate(w,v()).id,"moss1");
 const first=pulse(100000);assert.match(first.receipt,/注意到了你/);assert.equal(v().hp,36);assert.equal(v().wildThreat.phase,"windup");assert.equal(v().monsters.find(m=>m.id==="moss1").currentHP,12);assert.ok(v().engaged.includes("moss1"));
 assert.equal(pulse(100500).adventureThreatEffect,undefined);assert.equal(v().hp,36);
 const hit=pulse(101100);assert.deepEqual(hit.adventureThreatEffect,{target:"moss1",x:53,y:26,damage:3,defeat:false});assert.equal(v().hp,33);assert.equal(v().wildThreat.phase,"recover");
 assert.equal(pulse(101100).adventureThreatEffect,undefined);assert.equal(v().hp,33);assert.equal(pulse(102600).adventureThreatEffect,undefined);assert.equal(v().wildThreat.phase,"windup");
 const resumed=pulse(200000);assert.equal(resumed.adventureThreatEffect,undefined);assert.equal(v().hp,33);assert.equal(v().wildThreat.phase,"windup");assert.equal(v().xp,0);assert.equal(w.player.coins,coins);
 pulse(201100);assert.equal(v().hp,30);movePlayer(w,{x:12,y:10});assert.equal(v().wildThreat,undefined);assert.equal(v().zone,null);assert.equal(pulse(202500).adventureThreatEffect,undefined);assert.equal(v().hp,30);
});

test("automatic wild pursuit uses actual legal single steps; stop/leave dodges windup; stronger ineligible enemies do not trap low levels",()=>{
 const w=initialWorld(),pulse=now=>adventureAction(w,{operation:"pulse"},now),v=()=>adventureView(w,100000);let start=null;
 for(let x=52;x<=58&&!start;x++)for(let y=24;y<=28&&!start;y++){const candidate=initialWorld();try{movePlayer(candidate,{x,y})}catch{continue}const t=adventureThreatCandidate(candidate,adventureView(candidate));if(t&&!t.near)start={x,y}}
 assert.ok(start);movePlayer(w,start);const target=adventureThreatCandidate(w,v()),base=ADVENTURE_MONSTERS[target.id];
 pulse(100000);assert.equal(v().wildThreat.phase,"approach");const r=pulse(100700),step=r.adventureMovement.routes[target.id][0];assert.equal(r.adventureMovement.routes[target.id].length,1);assert.ok(adventureTerritory(base,step));assert.equal(adventureDistance(target,step),1);assert.equal(v().hp,36);
 const h=v().hp;movePlayer(w,{x:12,y:10});assert.equal(v().wildThreat,undefined);assert.equal(pulse(102000).adventureThreatEffect,undefined);assert.equal(v().hp,h);
 movePlayer(w,{x:64,y:36});assert.equal(v().level,1);assert.equal(adventureThreatCandidate(w,v()),null);assert.equal(pulse(103000).adventureThreatEffect,undefined);
});

test("normal strikes preserve a real telegraph and a due enemy attack settles before late lethal player input",()=>{
 const w=initialWorld(),pulse=now=>adventureAction(w,{operation:"pulse"},now),v=()=>adventureView(w,100000);
 movePlayer(w,{x:53,y:26});pulse(100000);const a=strike(w,"moss1",100100);assert.equal(a.adventureEffect.counter,0);assert.equal(v().hp,36);assert.equal(v().wildThreat.phase,"windup");assert.equal(v().wildThreat.nextAt,101100);assert.equal(pulse(101099).adventureThreatEffect,undefined);
 const win=strike(w,"moss1",101100);assert.equal(win.adventureEffect.victory,true);assert.equal(win.adventureThreatEffect.damage,3);assert.equal(v().hp,33);assert.equal(v().wildThreat,undefined);assert.equal(v().xp,12);
 const other=initialWorld();movePlayer(other,{x:53,y:26});other.player.adventure={hp:2};const opener=strike(other,"moss1",100000);assert.equal(opener.adventureEffect.counter,0);const faint=strike(other,"moss1",101100);assert.equal(faint.adventureThreatEffect.defeat,true);assert.equal(faint.adventureEffect,undefined);assert.equal(faint.relocated,true);assert.equal(adventureView(other).hp,18);assert.equal(adventureView(other).xp,0);assert.equal(other.player.coins,30);assert.deepEqual([other.player.x,other.player.y],[12,10]);assert.equal(adventureView(other).wildThreat,undefined);
});

test("public active enemy pulse is authoritative and concurrent stale requests cannot double hit, other saves unaffected",async()=>{
 const env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,world="public",body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const act=(uid,s,type,data)=>call(uid,"public",{revision:s.revision,playerRevision:s.playerRevision,type,...data});
 try{
  let a=(await call("wild-user")).j,b=(await call("wild-peer")).j;
  a=(await act("wild-user",a,"move",{x:53,y:26})).j;assert.equal(adventureView(a.world).hp,36);
  a=(await act("wild-user",a,"adventure",{operation:"pulse",now:999999999999})).j;assert.equal(adventureView(a.world).wildThreat.phase,"windup");assert.equal(adventureView(a.world).hp,36);const revision=a.playerRevision,fast=await act("wild-user",a,"adventure",{operation:"pulse"});assert.equal(fast.status,200);assert.equal(fast.j.playerRevision,revision);assert.equal(fast.j.skipped,"敌人行动冷却中");a=fast.j;
  now+=1100;const rs=await Promise.all([act("wild-user",a,"adventure",{operation:"pulse",damage:999}),act("wild-user",a,"adventure",{operation:"pulse",damage:999})]);assert.deepEqual(rs.map(x=>x.status).sort(),[200,409]);a=rs.find(x=>x.status===200).j;
  assert.equal(a.adventureThreatEffect.damage,3);assert.equal(adventureView(a.world).hp,33);assert.equal(a.model.used,0);assert.equal(a.world.player.coins,30);
  b=(await call("wild-peer")).j;assert.equal(adventureView(b.world).hp,36);assert.equal(adventureView(b.world).wildThreat,undefined);assert.equal(b.adventureThreatEffect,undefined);
  const own=(await call("wild-user","private")).j;assert.equal(adventureView(own.world).hp,36);assert.equal(adventureView(own.world).wildThreat,undefined);
  now+=60000;a=(await call("wild-user")).j;assert.equal(adventureView(a.world).hp,33);a=(await act("wild-user",a,"adventure",{operation:"pulse"})).j;assert.equal(adventureView(a.world).hp,33);assert.equal(a.adventureThreatEffect,undefined);
 }finally{Date.now=origNow}
});

test("target cycling uses real reachable level-eligible targets, prioritizes the active threat and excludes dead or returning",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({mapLegalRadiusRoute});
 vm.runInContext(source.slice(source.indexOf("function adventureTargetModel("),source.indexOf("function cycleAdventureTarget(")),c);
 const w=initialWorld();movePlayer(w,{x:53,y:26});let v=adventureView(w,100000);
 const choices=c.adventureLockCandidates(w,v);assert.ok(choices.length>=2);assert.ok(choices.every(x=>x.m.level===1&&x.path!==null));assert.equal(c.adventureCycleChoice(w,v,null).id,choices[0].m.id);const second=c.adventureCycleChoice(w,v,choices[0].m.id);assert.equal(second.id,choices[1].m.id);assert.equal(c.adventureCycleChoice(w,v,choices.at(-1).m.id).id,choices[0].m.id);
 adventureAction(w,{operation:"pulse"},100000);v=adventureView(w,100000);assert.equal(c.adventureTargetModel(w,v,null).id,v.wildThreat.id);assert.equal(c.adventureLockCandidates(w,v)[0].m.id,v.wildThreat.id);
 strike(w,"moss1",100100);strike(w,"moss1",100700);v=adventureView(w,100700);assert.ok(!c.adventureLockCandidates(w,v).some(x=>x.m.id==="moss1"));
 assert.equal(c.adventureTargetModel(w,v,"moss1").alive,false); // explicit target can show respawn, J selects a new eligible target
 movePlayer(w,{x:64,y:36});assert.equal(c.adventureCycleChoice(w,adventureView(w),null),null);
});

test("JKL control dispatch preserves legacy and native form behavior, T cycles and U remains outside battle handler",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),map={closest:()=>null},native={closest:()=>({tagName:"BUTTON"})},calls=[];
 const c=vm.createContext({adventureControlNow:()=>Date.now(),gameShellActive:()=>true,adventurePanelOpen:false,gameDrawer:null,$:()=>({hidden:false}),adventureUILocked:()=>false,W:{player:{}},adventureZoneAt:()=>({id:"grove"}),adventureView:()=>({}),adventureLockCandidates:()=>[{m:{id:"moss1"}}],adventureStridePending:()=>false,adventureSelected:null,document:{activeElement:map},canvas:map,cycleAdventureTarget:()=>calls.push("cycle"),adventureKeyboardAction:op=>calls.push(op),adventureFreeAttack:repeat=>calls.push(repeat?"free-repeat":"free"),adventureRequestPotion:()=>calls.push("potion")});
 Object.assign(c,{worldEpoch:1,worldMode:"public",adventureQuickDodge:null,mapView:"follow",gameFarmContext:null,gameFishContext:null,gameCookContext:null,adventureKeyboardHeld:new Map(),adventureKeyboardTap:null,adventureShiftIntent:null,adventureQuickDodge:null,adventureQueuedStrike:null,adventureStrideAttack:null,adventurePending:null,adventureFreeSwing:null,ADVENTURE_TAP_BUFFER_MS:300,performance:{now:()=>1000},adventureSwingFacing:()=>"south",adventureContextCurrent:()=>true,adventureSwingCooldown:()=>false,adventureView:()=>({cooldown:0}),requestAdventureInput:(context,op)=>calls.push(context.repeat?"free-repeat":"free")});
 vm.runInContext(source.slice(source.indexOf("function adventureNativeFocus("),source.indexOf("// Visual feedback",source.indexOf("function adventureNativeFocus("))),c);
 const key=(k,target=map,opt={})=>{let stopped=0;const e={target,defaultPrevented:false,repeat:false,shiftKey:false,preventDefault(){stopped++},...opt};return [c.handleAdventureKey(k,e),stopped]};
 for(const k of ["j","k","l","t","tab"])assert.deepEqual(key(k),[true,1]);assert.deepEqual(calls,["free","powerStrike","guardStrike","cycle","cycle"]);
 assert.deepEqual(key("u"),[false,0]);assert.deepEqual(key("tab",map,{shiftKey:true}),[false,0]);assert.deepEqual(key("j",map,{repeat:true}),[true,1]);assert.equal(calls.at(-1),"cycle");c.adventureKeyboardRelease({key:"j"});assert.deepEqual(key(" "),[true,1]);assert.equal(calls.at(-1),"free");c.adventureKeyboardRelease({key:" "});c.adventureZoneAt=()=>null;c.$=()=>({hidden:true});assert.deepEqual(key("j"),[true,1]);assert.equal(calls.at(-1),"free");assert.deepEqual(key("p"),[true,1]);assert.equal(calls.at(-1),"potion");const count=calls.length;assert.deepEqual(key("p",map,{repeat:true}),[true,1]);assert.equal(calls.length,count);
 c.document.activeElement=native;const form={closest:sel=>sel.includes("#gameCombat")?null:{tagName:"BUTTON"}};assert.deepEqual(key("j",form),[false,0]);assert.deepEqual(key("tab",form),[false,0]);
});

test("directional combat buffers exactly one explicit attack until synchronized position, J never auto-walks or silently switches targets",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],messages=[],c=vm.createContext({adventureControlNow:()=>Date.now(),W:{player:{}},worldEpoch:1,worldMode:"public",adventurePanelOpen:false,adventurePulseInFlight:false,adventureQueuedStrike:null,adventureStrideAttack:null,adventureStrideCommit:false,adventureSelected:"moss1",heldKeys:new Set(["d"]),keyPosition:{x:53,y:26},keyboardSending:true,performance:{now:()=>c.now},now:1000,document:{hidden:false},adventureContextCurrent:x=>x?.epoch===1&&x?.mode==="public",adventureUILocked:()=>false,adventureView:()=>c.v,v:{monsters:[{id:"moss1",available:true,alive:true,near:false,eligible:false},{id:"moss2",available:true,alive:true,near:true,eligible:true}],hp:12,maxHP:36,potions:1,retreatPath:[{x:52,y:23}]},adventureTargetModel:(w,v,id)=>v.monsters.find(m=>m.id===id),adventureLockCandidates:()=>[{m:c.v.monsters[1]}],runAdventureAction:async(ctx,op,id)=>{calls.push([op,id]);return true},adventureTravel:async(ctx,id)=>{calls.push(["move",id]);return true},show:x=>messages.push(x),updateAdventureHUD(){}});
 vm.runInContext(source.slice(source.indexOf("function adventureKeyboardTarget("),source.indexOf("function adventureNativeFocus(")),c);
 assert.equal(await c.adventureKeyboardAction("strike"),true);assert.equal(c.adventureStridePending(),true);assert.equal(c.adventureStrideAttack.id,"moss1");assert.deepEqual(calls,[]);
 assert.equal(await c.adventureKeyboardAction("strike"),false);assert.equal(calls.length,0);
 // Actual authoritative movement arrives, but the direction pointer is held.
 c.keyPosition=null;c.keyboardSending=false;c.v.monsters[0].near=true;c.v.monsters[0].eligible=true;await c.finishAdventureStride();assert.deepEqual(calls,[["strike","moss1"]]);assert.equal(c.adventureStridePending(),false);assert.equal(c.heldKeys.size,1);
 c.heldKeys.clear();c.v.monsters[0].near=false;c.v.monsters[0].eligible=false;assert.equal(await c.adventureKeyboardAction("strike"),false);assert.match(messages.at(-1),/移动到相邻格/);assert.equal(calls.length,1);
 c.v.monsters[0].alive=false;c.v.monsters[0].available=false;assert.equal(await c.adventureKeyboardAction("strike"),false);assert.match(messages.at(-1),/重新锁定/);assert.equal(calls.length,1);assert.equal(c.adventureSelected,"moss1");
 c.adventureSelected="moss2";c.adventurePulseInFlight=true;assert.equal(await c.adventureKeyboardAction("strike"),true);assert.equal(c.adventureQueuedStrike.id,"moss2");assert.equal(await c.requestAdventureInput({epoch:1,mode:"public"},"retreat"),true);assert.equal(c.adventureQueuedStrike.op,"retreat");assert.equal(calls.length,1);
 c.adventurePulseInFlight=false;c.adventureQueuedStrike=null;c.heldKeys.add("w");assert.equal(await c.adventureKeyboardAction("strike"),true);c.now=4000;await c.finishAdventureStride();assert.equal(calls.length,1);assert.equal(c.adventureStridePending(),false);
});

test("keyboard movement pauses prediction, flushes actual queued steps and resumes held direction after one combat intent",()=>{
 const source=readFileSync("src/client.js","utf8"),calls=[],c=vm.createContext({W:{player:{x:10,y:10}},document:{hidden:false},$:()=>({open:false}),adventureStridePending:()=>c.pending,pending:true,keyQueue:[{x:11,y:10}],keyPosition:{x:11,y:10},keyboardSending:false,busy:false,playerTraveling:()=>c.travel,travel:true,heldKeys:new Map([["d",[1,0]]]),flushKeyboard:()=>calls.push("flush"),finishAdventureStride:()=>calls.push("attack"),walkRoutes:{player:[]},mapPassable:()=>true,renderPos:{player:{x:0,y:0}},T:32,performance:{now:()=>1000},lastFlush:1000});
 vm.runInContext(source.slice(source.indexOf("function keyboardTick("),source.indexOf("function releaseKeys(")),c);
 c.keyboardTick();assert.deepEqual(calls,["flush"]);assert.equal(c.heldKeys.size,1);c.keyQueue=[];c.keyboardSending=true;c.keyboardTick();assert.deepEqual(calls,["flush"]);c.keyboardSending=false;c.keyboardTick();assert.equal(c.keyPosition,null);assert.deepEqual(calls,["flush"]);c.travel=false;c.keyboardTick();assert.deepEqual(calls,["flush","attack"]);assert.equal(c.heldKeys.size,1);
 c.pending=false;c.keyboardTick();assert.deepEqual(JSON.parse(JSON.stringify(c.keyPosition)),{x:11,y:10});assert.equal(c.heldKeys.size,1);
});

test("eleven enemy species have distinct actual windup and recovery rhythms without damage or reward changes",()=>{
 const types=[["moss1",0,1100,1500],["bat1",24,900,1250],["crab1",72,1500,1850],["guardian",144,2050,2550],["fox1",240,1200,1450],["skyWarden",360,2400,2300],["wisp1",504,1250,1450],["ruinSentinel",672,2600,2600],["frostSnail",1320,1800,2100],["starShade",1584,1300,1700],["starColossus",1872,3000,3000]];
 for(const [id,xp,windup,recover] of types){
  const w=initialWorld();w.player.adventure={xp};go(w,id);
  const pulse=now=>adventureAction(w,{operation:"pulse",windup:1,damage:999},now),v=()=>adventureView(w,100000);
  const hp=v().hp,coins=w.player.coins,target=adventureThreatCandidate(w,v());assert.equal(target.id,id);
  pulse(100000);let t=v().wildThreat;assert.equal(t.phase,"windup");assert.equal(t.nextAt-t.lastAt,windup);
  assert.equal(adventureThreatProgress(t,100000),0);assert.equal(adventureThreatProgress(t,100000+windup/2),.5);assert.equal(adventureThreatProgress(t,t.nextAt),1);
  assert.equal(pulse(t.nextAt-1).adventureThreatEffect,undefined);assert.equal(v().hp,hp);
  const hit=pulse(t.nextAt);assert.equal(hit.adventureThreatEffect.damage,target.retaliation);assert.equal(v().hp,hp-target.retaliation);
  t=v().wildThreat;assert.equal(t.phase,"recover");assert.equal(t.nextAt-t.lastAt,recover);assert.equal(pulse(t.nextAt-1).adventureThreatEffect,undefined);
  pulse(t.nextAt);assert.equal(v().wildThreat.phase,"windup");assert.equal(v().wildThreat.nextAt-v().wildThreat.lastAt,windup);
  assert.equal(v().xp,xp);assert.equal(w.player.coins,coins);
  pulse(200000);assert.equal(v().hp,hp-target.retaliation);assert.equal(v().wildThreat.nextAt,200000+windup);
 }
 assert.equal(new Set(Object.values(ADVENTURE_RHYTHMS).map(r=>r.approach)).size,14);
});

test("legacy active threat timing survives a save migration; future warning uses species-specific duration",()=>{
 const w=initialWorld();w.player.adventure={xp:24};go(w,"bat1");adventureAction(w,{operation:"pulse"},100000);
 w.player.adventure.wildThreat.nextAt=101100;let loaded=JSON.parse(JSON.stringify(w));
 assert.equal(adventureView(loaded,100000).wildThreat.nextAt,101100);
 assert.equal(adventureThreatProgress(adventureView(loaded,100000).wildThreat,100550),.5);
 assert.equal(adventureAction(loaded,{operation:"pulse"},100900).adventureThreatEffect,undefined);
 assert.ok(adventureAction(loaded,{operation:"pulse"},101100).adventureThreatEffect);
 assert.equal(adventureView(loaded,101100).wildThreat.nextAt,102350);
 loaded.player.adventure.wildThreat.nextAt=Number.MAX_SAFE_INTEGER;
 assert.equal(adventureView(loaded,101100).wildThreat,undefined);
});

test("same-cell monster and traveler render separate selectable anchors while authoritative positions stay intact",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),w={player:{x:65,y:38}},m={id:"guardian",alive:true,x:65,y:38},other={id:"crab",alive:true,x:66,y:38},center={x:65*32+16,y:38*32+16},positions={guardian:center,crab:{x:center.x+32,y:center.y}},snapshot=structuredClone({w,m,other,positions});
 const ctx=vm.createContext({W:w,adventureContactFrame:null,gameShellActive:()=>true,mapView:"follow",adventureMapView:{monsters:[m,other]},adventureRenderPosition:q=>positions[q.id],performance:{now:()=>1000}});
 vm.runInContext(source.slice(source.indexOf("function adventureContactLayout("),source.indexOf("// A confirmed hit")),ctx);
 const calc=(p=w.player,v=center,monsters=[m,other],pos=positions,follow=true)=>JSON.parse(JSON.stringify(ctx.adventureContactLayout(p,v,monsters,pos,follow)));
 const separated=calc();assert.deepEqual(separated,{player:-14,monsterId:"guardian",monster:14});
 assert.equal(calc(w.player,{x:center.x-6,y:center.y}).player,-7);
 assert.equal(calc(w.player,{x:center.x-12,y:center.y}).player,0);
 assert.equal(calc(w.player,center,[{...m,alive:false}]).player,0);
 assert.equal(calc(w.player,center,[other]).player,0);
 assert.equal(calc(w.player,center,[m],positions,false).player,0);
 const tall={id:"ruinSentinel",kind:"ruinSentinel",alive:true,x:65,y:37},adjacent={ruinSentinel:{x:center.x,y:center.y-32}};
 assert.deepEqual(calc(w.player,center,[tall],adjacent),{player:-14,monsterId:"ruinSentinel",monster:14});
 assert.equal(calc(w.player,center,[tall],{ruinSentinel:{x:center.x,y:center.y-26}}).player,-7);
 assert.equal(calc(w.player,center,[{...tall,kind:"slime"}],adjacent).player,0);
 assert.equal(calc(w.player,center,[{...tall,x:66}],adjacent).player,0);
 assert.equal(calc(w.player,center,[tall],adjacent,false).player,0);
 assert.equal(calc(w.player,center,[tall,m],{...adjacent,...positions}).monsterId,"guardian");
 ctx.adventureContactFrame={world:w,...separated};
 assert.equal(ctx.adventureMonsterAt(center.x+14,center.y).id,"guardian");
 assert.equal(ctx.adventureMonsterAt(center.x+32,center.y).id,"crab");
 assert.equal(ctx.adventureMonsterAt(center.x-14,center.y),null);
 ctx.W={player:{x:12,y:10}};assert.equal(ctx.adventureContactPlayerOffset(),0);assert.equal(ctx.adventureContactMonsterOffset("guardian"),0);
 assert.deepEqual({w,m,other,positions},snapshot);
});

test("free attacks are visible independent of an enemy, local cooldown and chain never award or send empty swings",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],feedback=[],player={x:12,y:10},w={player};
 const c=vm.createContext({adventureControlNow:()=>Date.now(),W:w,worldEpoch:1,worldMode:"private",adventureSelected:null,adventureFreeSwing:null,adventurePanelOpen:false,adventurePulseInFlight:false,adventureQueuedStrike:null,adventureStrideAttack:null,adventureStrideCommit:false,adventurePending:null,heldKeys:new Map(),keyPosition:null,keyboardSending:false,renderPos:{player:{pose:{facing:"west"}}},performance:{now:()=>c.now},now:1000,document:{hidden:false},adventureContextCurrent:x=>x?.epoch===c.worldEpoch&&x?.mode===c.worldMode,adventureUILocked:()=>false,adventureView:()=>c.v,v:{monsters:[],zone:null,cooldown:0},adventureDistance:(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y),ADVENTURE_ATTACK_MS:550,ADVENTURE_SWING_MS:420,runAdventureAction:async(ctx,op,id)=>{calls.push([op,id]);return true},adventureTravel:async(ctx,id)=>{calls.push(["move",id]);return true},show:x=>feedback.push(x),updateAdventureHUD(){}});
 vm.runInContext(source.slice(source.indexOf("function adventureFreeTarget("),source.indexOf("function adventureNativeFocus(")),c);
 assert.equal(await c.adventureFreeAttack(),true);assert.equal(c.adventureFreeSwing.facing,"west");assert.equal(c.adventureFreeSwing.target,null);assert.equal(c.adventureFreeSwing.chain,1);assert.deepEqual(calls,[]);
 assert.equal(c.adventureSwingFrame(c.adventureFreeSwing,w,1210,1,"private").progress,.5);
 assert.equal(c.adventureSwingFrame(c.adventureFreeSwing,w,1420,1,"private"),null);
 c.now=1300;assert.equal(await c.adventureFreeAttack(true),false);
 c.now=1550;assert.equal(await c.adventureFreeAttack(true),true);assert.equal(c.adventureFreeSwing.chain,2);
 c.now=2100;assert.equal(await c.adventureFreeAttack(true),true);assert.equal(c.adventureFreeSwing.chain,3);
 c.now=4000;assert.equal(await c.adventureFreeAttack(),true);assert.equal(c.adventureFreeSwing.chain,1);
 assert.deepEqual(w,{player:{x:12,y:10}});assert.deepEqual(calls,[]);
 assert.equal(c.adventureSwingFrame(c.adventureFreeSwing,w,4100,2,"private"),null);
});

test("unlocked attacks select only real eligible adjacent monsters, honor facing and do not lock or silently switch",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],messages=[],w={player:{x:54,y:26}},east={id:"east",zone:"grove",x:55,y:26,near:true,alive:true,available:true,eligible:true},west={id:"west",zone:"grove",x:53,y:26,near:true,alive:true,available:true,eligible:true};
 const far={...east,id:"far",x:57,near:false,eligible:false},wrong={...east,id:"wrong",zone:"reef"},dead={...east,id:"dead",alive:false};
 const c=vm.createContext({adventureControlNow:()=>Date.now(),W:w,worldEpoch:1,worldMode:"public",adventureSelected:null,adventureFreeSwing:null,adventurePanelOpen:false,adventurePulseInFlight:false,adventureQueuedStrike:null,adventureStrideAttack:null,adventureStrideCommit:false,adventurePending:null,heldKeys:new Map(),keyPosition:null,keyboardSending:false,renderPos:{player:{pose:{facing:"west"}}},performance:{now:()=>c.now},now:1000,document:{hidden:false},adventureContextCurrent:x=>x?.epoch===c.worldEpoch&&x?.mode===c.worldMode,adventureUILocked:()=>false,adventureView:()=>c.v,v:{monsters:[east,west,far,wrong,dead],zone:{id:"grove"},cooldown:0,wildThreat:{id:"east"}},adventureDistance:(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y),ADVENTURE_ATTACK_MS:550,ADVENTURE_SWING_MS:420,runAdventureAction:async(ctx,op,id)=>{calls.push([op,id]);return true},adventureTravel:async(ctx,id)=>{calls.push(["move",id]);return true},show:x=>messages.push(x),updateAdventureHUD(){}});
 vm.runInContext(source.slice(source.indexOf("function adventureFreeTarget("),source.indexOf("function adventureNativeFocus(")),c);
 assert.equal(c.adventureFreeTarget(w,c.v,null,"west").id,"west");assert.equal(c.adventureFreeTarget(w,c.v,"east","west").id,"east");
 assert.equal(await c.adventureFreeAttack(),true);assert.deepEqual(calls,[["strike","west"]]);assert.equal(c.adventureSelected,null);assert.equal(c.adventureFreeSwing.facing,"west");
 c.now=1600;c.adventureSelected="far";assert.equal(await c.adventureFreeAttack(),true);assert.equal(c.adventureFreeSwing.target,null);assert.match(messages.at(-1),/相邻格/);assert.equal(c.adventureSelected,"far");assert.equal(calls.length,1);
 c.now=2200;c.adventureSelected="dead";assert.equal(await c.adventureFreeAttack(),true);assert.equal(calls.length,1);assert.equal(c.adventureSelected,"dead");
 c.now=2800;c.adventureSelected=null;c.v.zone=null;assert.equal(await c.adventureFreeAttack(),true);assert.equal(calls.length,1); // safe tile even with adjacent monster
 c.now=3400;c.v.zone={id:"grove"};c.heldKeys.set("d",[1,0]);c.keyPosition={x:55,y:26};c.keyboardSending=true;
 assert.equal(await c.adventureFreeAttack(),true);assert.equal(c.adventureStrideAttack.op,"freeStrike");assert.equal(c.adventureStrideAttack.id,null);assert.equal(await c.adventureFreeAttack(),false);assert.equal(calls.length,1);
 c.keyPosition=null;c.keyboardSending=false;w.player.x=55;west.near=false;east.near=true;
 await c.finishAdventureStride();assert.deepEqual(calls.at(-1),["strike","east"]);assert.equal(c.adventureFreeSwing.x,55);assert.equal(c.adventureSelected,null);assert.equal(c.heldKeys.size,1);
 c.now=4000;c.heldKeys.clear();c.adventurePulseInFlight=true;assert.equal(await c.adventureFreeAttack(),true);assert.equal(c.adventureQueuedStrike.op,"freeStrike");assert.equal(calls.length,2);
});

test("touch attack hold starts once, repeats while pressed, and cancels on release, hidden controls or world switch",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),events={},calls=[],b={addEventListener:(type,fn)=>events[type]=fn,setPointerCapture:id=>calls.push("capture:"+id)},c=vm.createContext({adventureHeldAttack:null,worldEpoch:1,worldMode:"private",document:{hidden:false},$:()=>({hidden:c.hidden}),hidden:false,adventureKeyboardTap:null,adventureStrideAttack:null,adventureQueuedStrike:null,adventureButtonAttackTap:()=>{calls.push("attack");return true},adventureFreeAttack:repeat=>calls.push(repeat?"repeat":"attack"),adventureContextCurrent:x=>x.epoch===c.worldEpoch&&x.mode===c.worldMode});
 vm.runInContext(source.slice(source.indexOf("function releaseAdventurePointer("),source.indexOf("function wireAdventure(){")),c);
 c.wireAdventureAttackButton(b);const event={button:0,pointerId:10,preventDefault(){}};
 events.pointerdown(event);events.pointerdown(event);c.adventureHeldAttackTick();assert.deepEqual(calls,["capture:10","attack","repeat"]);
 events.pointerup(event);c.adventureHeldAttackTick();assert.equal(calls.length,3);
 events.pointerdown(event);c.hidden=true;c.adventureHeldAttackTick();assert.equal(c.adventureHeldAttack,null);assert.equal(calls.at(-1),"attack");
 c.hidden=false;events.pointerdown(event);c.worldEpoch=2;c.adventureHeldAttackTick();assert.equal(c.adventureHeldAttack,null);assert.equal(calls.at(-1),"attack");
 events.pointerdown(event);events.pointercancel(event);c.adventureHeldAttackTick();assert.equal(c.adventureHeldAttack,null);
});

test("mobile combat camera smoothly nudges the hero clear of the HUD without altering world coordinates",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({});
 vm.runInContext(source.slice(source.indexOf("function adventureCombatCameraBias("),source.indexOf("function adventureCombatCameraAnchor(")),c);
 let offset=0;for(let i=0;i<60;i++){const next=c.adventureCombatCameraBias(offset,390,true);assert.ok(next>=offset&&next<=52);offset=next}
 assert.equal(offset,52);for(let i=0;i<60;i++){const next=c.adventureCombatCameraBias(offset,390,false);assert.ok(next<=offset&&next>=0);offset=next}
 assert.equal(offset,0);assert.equal(c.adventureCombatCameraBias(0,1363,true),0);assert.equal(c.adventureCombatCameraBias(0,390,true,true),52);assert.equal(c.adventureCombatCameraBias(0,320,true,true),52);assert.equal(c.adventureCombatCameraBias(0,580,true,true),24);
 // Active voluntary training keeps its existing single task row visible; untracked inactive combat still hides it.
 assert.match(source,/combatQuestSummary"\)\.dataset\.untracked=String\(trackedQuest==="off"&&!activeTactics\)/);assert.match(source,/activeTactics=v\.tacticsView\?\.status==="active"/);assert.match(readFileSync("src/index.html","utf8"),/#combatQuestSummary\[data-untracked="true"\]\{display:none!important\}/);
});

test("moving after a real free swing preserves its fixed visual trail for the whole 420 ms while restoring walking pose",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({ADVENTURE_SWING_MS:420});
 vm.runInContext(source.slice(source.indexOf("function adventureSwingTrailFrame("),source.indexOf("function adventureSwingCooldown(")),c);
 const swing={epoch:1,mode:"public",x:53,y:26,offset:-14,facing:"east",chain:2,start:1000,target:"moss1"},at={player:{x:53,y:26}},moving={player:{x:55,y:26}},before=structuredClone(swing);
 const pose=c.adventureSwingFrame(swing,at,1100,1,"public");assert.ok(pose);assert.equal(c.adventureSwingFrame(swing,moving,1100,1,"public"),null);
 const trail=c.adventureSwingTrailFrame(swing,moving,1210,1,"public");assert.equal(trail.drawX,53*32+16-14);assert.equal(trail.drawY,26*32+16-3);assert.equal(trail.progress,.5);assert.equal(trail.facing,"east");
 assert.ok(c.adventureSwingTrailFrame(swing,moving,1419,1,"public"));assert.equal(c.adventureSwingTrailFrame(swing,moving,1420,1,"public"),null);
 assert.equal(c.adventureSwingTrailFrame(swing,moving,1100,2,"public"),null);assert.equal(c.adventureSwingTrailFrame(swing,moving,1100,1,"private"),null);
 assert.deepEqual(swing,before);assert.deepEqual(moving,{player:{x:55,y:26}});
});

test("short dodge is legal, bounded, retains progress, and cancels a genuine windup only when the traveler leaves its reach",()=>{
 const w=initialWorld(),v=now=>adventureView(w,now),pulse=now=>adventureAction(w,{operation:"pulse"},now);
 assert.throws(()=>adventureAction(w,{operation:"dodge",direction:"east"},100000),/野区/);
 movePlayer(w,{x:53,y:26});pulse(100000);const before=v(100000),target=before.monsters.find(m=>m.id===before.wildThreat.id),coins=w.player.coins;
 assert.equal(before.wildThreat.phase,"windup");const plan=adventureDodgePlan(w,before,"away");assert.ok(plan?.path.length>=1&&plan.path.length<=2);
 const start={x:w.player.x,y:w.player.y},r=adventureAction(w,{operation:"dodge",direction:"away",steps:[{x:1,y:1}],invulnerable:true,duration:999999},100500);
 assert.deepEqual(r.path,plan.path);assert.deepEqual(r.dodge.from,start);assert.deepEqual(r.dodge.to,plan.path.at(-1));assert.deepEqual({x:w.player.x,y:w.player.y},r.dodge.to);
 let prior=start;for(const q of r.path){assert.equal(adventureDistance(prior,q),1);assert.ok(adventureTerritoryOwner(target.zone,q)||!adventureView(w).zone||pathTo(prior,q)?.length===1);prior=q}
 assert.equal(v(100500).hp,before.hp);assert.equal(v(100500).xp,before.xp);assert.equal(v(100500).focus,before.focus);assert.equal(w.player.coins,coins);
 assert.equal(v(100500).dodgeCooldown,1800);assert.equal(v(101100).dodgeCooldown,1200);
 assert.equal(pulse(101100).adventureThreatEffect,undefined);
 const saved=JSON.parse(JSON.stringify(w));assert.equal(adventureView(saved,101100).dodgeCooldown,1200);
 assert.equal(adventureView(saved,102300).dodgeCooldown,0);
 if(v(101100).zone)assert.throws(()=>adventureAction(w,{operation:"dodge",direction:"east"},101100),/冷却/);
});

test("automatic dodge avoids unnecessary sentinel boundary reset while retaining exact directional input",()=>{
 const w=initialWorld(),id="ruinSentinel",time=100000;w.player.adventure={...adventureState(w),xp:672,hp:78,owned:["woodSword","cloth","echoBlade"],gear:{weapon:"echoBlade",armor:"cloth"}};
 movePlayer(w,{x:71,y:3});strike(w,id,time);
 const v=adventureView(w,time),m=v.monsters.find(q=>q.id===id),t=structuredClone(v.wildThreat),before=structuredClone(w),explicit=adventureDodgePlan(w,v,"north"),automatic=adventureDodgePlan(w,v,"away");
 assert.equal(t.id,id);assert.ok(m.currentHP<m.hp);assert.deepEqual(explicit.path,[{x:71,y:2},{x:71,y:1}]);assert.notEqual(automatic.face,"north");assert.deepEqual(w,before);
 const old=structuredClone(w),manual=adventureAction(old,{operation:"dodge",direction:"north"},time+500);assert.deepEqual(manual.path,explicit.path);assert.equal(adventureState(old).wildThreat,undefined);
 const d=adventureAction(w,{operation:"dodge",direction:"away"},time+500);assert.deepEqual(d.path,automatic.path);assert.equal(d.dodge.escaped,true);assert.ok(d.path.every(q=>q.y>=ADVENTURE_ZONES.ruins.minY&&q.y<=ADVENTURE_ZONES.ruins.maxY));
 assert.deepEqual(adventureState(w).wildThreat,t);const next=adventureView(w,time+500);assert.equal(next.monsters.find(q=>q.id===id).currentHP,m.currentHP);assert.equal(next.monsters.find(q=>q.id===id).dangerNear,false);
 const hp=next.hp,coins=w.player.coins,p=adventureAction(w,{operation:"pulse"},t.nextAt);assert.match(p.receipt,/未受到伤害/);assert.equal(adventureState(w).wildThreat.counterReady,true);assert.equal(adventureState(w).hp,hp);assert.equal(adventureState(w).xp,v.xp);assert.equal(w.player.coins,coins);
});

test("automatic dodge prioritizes true escape over retaining a fight when only the boundary is safe",()=>{
 const w=initialWorld(),id="ruinSentinel",time=100000;w.player.adventure={...adventureState(w),xp:672,hp:78,owned:["woodSword","cloth","echoBlade"],gear:{weapon:"echoBlade",armor:"cloth"}};
 movePlayer(w,{x:72,y:3});strike(w,id,time);const v=adventureView(w,time),m=v.monsters.find(q=>q.id===id),t=v.wildThreat;
 assert.ok(adventureThreatHits(w.player,m,m,t));const explicit=adventureDodgePlan(w,v,"east"),automatic=adventureDodgePlan(w,v,"away");assert.ok(adventureThreatHits(explicit.path.at(-1),m,m,t));assert.deepEqual(automatic.path,[{x:72,y:2},{x:72,y:1}]);
 const manual=structuredClone(w);adventureAction(manual,{operation:"dodge",direction:"east"},time+500);const hit=adventureAction(manual,{operation:"pulse"},t.nextAt);assert.ok(hit.adventureThreatEffect.damage>0);
 const d=adventureAction(w,{operation:"dodge",direction:"away"},time+500);assert.equal(d.dodge.escaped,true);assert.equal(adventureState(w).wildThreat,undefined);assert.equal(adventureState(w).hp,v.hp);assert.equal(adventureState(w).xp,v.xp);
 assert.equal(adventureAction(w,{operation:"pulse"},t.nextAt).adventureThreatEffect,undefined);assert.equal(adventureState(w).hp,v.hp);
});

test("dodge direction hint uses current safe legal plan and vanishes with manual input, expiry or movement",()=>{
 const w=initialWorld(),id="ruinSentinel",time=100000;w.player.adventure={...adventureState(w),xp:672,hp:78};movePlayer(w,{x:71,y:3});strike(w,id,time);
 const v=adventureView(w,time),source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({adventureThreatHits,adventureDodgePlan});
 vm.runInContext(source.slice(source.indexOf("function adventureDodgeCue("),source.indexOf("function updateAdventureHUD(")),c);const before=structuredClone(w),plan=adventureDodgePlan(w,v,"away"),cue=c.adventureDodgeCue(w,v,time);
 assert.equal(cue.face,plan.face);assert.deepEqual(cue.end,plan.path.at(-1));assert.match(cue.text,/闪避 · H/);assert.deepEqual(w,before);
 assert.equal(c.adventureDodgeCue(w,v,time,true),null);assert.equal(c.adventureDodgeCue(w,v,null),null);assert.equal(c.adventureDodgeCue(w,v,v.wildThreat.nextAt),null);
 assert.equal(c.adventureDodgeCue(w,{...v,dodgeCooldown:1},time),null);assert.equal(c.adventureDodgeCue(w,{...v,wildThreat:{...v.wildThreat,phase:"recover"}},time),null);
 adventureAction(w,{operation:"dodge",direction:"away"},time+200);assert.equal(c.adventureDodgeCue(w,adventureView(w,time+200),time+200),null);
});

test("dodge route never crosses a blocked tile or live monster; invalid direction and cooldown mutate nothing",()=>{
 const w=initialWorld();movePlayer(w,{x:53,y:26});let v=adventureView(w,100000);
 for(const dir of ["north","east","south","west"]){
  const plan=adventureDodgePlan(w,v,dir);if(!plan)continue;
  let p=w.player;for(const q of plan.path){assert.equal(adventureDistance(p,q),1);assert.ok(pathTo(p,q)?.length===1);assert.ok(!v.monsters.some(m=>m.alive&&m.x===q.x&&m.y===q.y));p=q}assert.ok(plan.path.length<=2);
 }
 const before=structuredClone(w);assert.throws(()=>adventureAction(w,{operation:"dodge",direction:"teleport"},100000),/合法|通行/);assert.deepEqual(w,before);
 assert.throws(()=>adventureAction(w,{operation:"dodge",direction:"away"},100000),/通行/);assert.deepEqual(w,before);
 const legal=adventureDodgePlan(w,v,"east")||adventureDodgePlan(w,v,"south")||adventureDodgePlan(w,v,"north");
 assert.ok(legal);adventureAction(w,{operation:"dodge",direction:legal.face},100000);const pos=structuredClone(w);
 assert.throws(()=>adventureAction(w,{operation:"dodge",direction:legal.face},100001),/冷却|野区/);assert.deepEqual(w,pos);
 const old=initialWorld();assert.equal(adventureView(old,100000).dodgeCooldown,0);assert.equal(adventureState(old).lastDodgeAt,undefined);
});

test("public dodge is personal, actual and CAS-authoritative; stale or forged requests cannot double move",async()=>{
 const env={DB:mkDB()},origin="https://example.test",call=async(uid,body)=>{const r=await route(new Request(origin+(body?"/api/action":"/api/state?world=public"),{headers:{"oai-authenticated-user-id":uid,...(body?{origin,"content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world:"public"})}:{})}),env);return {status:r.status,j:await r.json()}};
 const act=(uid,s,type,data)=>call(uid,{revision:s.revision,playerRevision:s.playerRevision,type,...data});
 let a=(await call("dodge-player")).j,b=(await call("dodge-peer")).j;
 a=(await act("dodge-player",a,"move",{x:53,y:26})).j;
 const v=adventureView(a.world),plan=["east","north","south","west"].map(d=>adventureDodgePlan(a.world,v,d)).find(Boolean);assert.ok(plan);
 const rs=await Promise.all([act("dodge-player",a,"adventure",{operation:"dodge",direction:plan.face,now:1}),act("dodge-player",a,"adventure",{operation:"dodge",direction:plan.face,steps:[{x:12,y:10}]})]);
 assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);a=rs.find(r=>r.status===200).j;
 assert.deepEqual([a.world.player.x,a.world.player.y],[plan.path.at(-1).x,plan.path.at(-1).y]);assert.equal(adventureView(a.world).hp,36);assert.equal(a.model.used,0);assert.equal(a.world.player.coins,30);
 const peerBefore=[b.world.player.x,b.world.player.y];b=(await call("dodge-peer")).j;assert.deepEqual([b.world.player.x,b.world.player.y],peerBefore);assert.equal(adventureView(b.world).dodgeCooldown,0);assert.equal(b.dodge,undefined);
});

test("a dodge within the same wild zone can escape the timed warning without an immediate creature step or fake invulnerability",()=>{
 let found=null;
 for(let x=52;x<=58&&!found;x++)for(let y=24;y<=28&&!found;y++){
  const w=initialWorld();try{movePlayer(w,{x,y})}catch{continue}
  let v=adventureView(w,100000),m=adventureThreatCandidate(w,v);if(!m?.near)continue;
  adventureAction(w,{operation:"pulse"},100000);v=adventureView(w,100000);
  for(const face of ["north","east","south","west"]){const plan=adventureDodgePlan(w,v,face),end=plan?.path.at(-1);if(end&&end.x>=52&&end.x<=58&&end.y>=24&&end.y<=28&&adventureDistance(end,m)>1&&adventureDistance(end,ADVENTURE_MONSTERS[m.id])<=4){found={w,m,face};break}}
 }
 assert.ok(found);const {w,m,face}=found,old=adventureView(w,100000);
 const result=adventureAction(w,{operation:"dodge",direction:face},100400),v=adventureView(w,100400),enemy=v.monsters.find(a=>a.id===m.id);
 assert.equal(v.zone.id,"grove");assert.equal(result.dodge.escaped,true);assert.equal(v.wildThreat.phase,"approach");assert.deepEqual([enemy.x,enemy.y],[m.x,m.y]);assert.equal(v.hp,old.hp);assert.equal(enemy.near,false);
 assert.equal(adventureAction(w,{operation:"pulse"},100600).adventureThreatEffect,undefined);
 // Ordinary movement has no privilege to request quick pursuit suppression from the payload.
 assert.equal(v.xp,0);
});

test("dodge input uses actual direction with buffered keyboard movement and gives an explicit retreat priority",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],c=vm.createContext({adventureControlNow:()=>Date.now(),W:{player:{x:53,y:26}},worldEpoch:1,worldMode:"public",adventureSelected:"moss1",adventureFreeSwing:null,adventurePanelOpen:false,adventurePulseInFlight:false,adventureQueuedStrike:null,adventureStrideAttack:null,adventureStrideCommit:false,adventurePending:null,heldKeys:new Map([["d",[1,0]]]),keyPosition:{x:54,y:26},keyboardSending:true,renderPos:{player:{pose:{facing:"south"}}},performance:{now:()=>1000},document:{hidden:false},adventureContextCurrent:x=>x?.epoch===1&&x?.mode==="public",adventureUILocked:()=>false,adventureView:()=>c.v,v:{zone:{id:"grove"},dodgeCooldown:0,cooldown:0,monsters:[],wildThreat:{id:"moss1"},retreatPath:[{x:51,y:26}]},ADVENTURE_ATTACK_MS:550,adventureDodgePlan:(w,v,d)=>({face:d,path:[{x:55,y:26}]}),act:async(type,data)=>{calls.push([type,data]);return true},show(){},updateAdventureHUD(){}});
 vm.runInContext(source.slice(source.indexOf("function adventureFreeTarget("),source.indexOf("function adventureNativeFocus(")),c);
 assert.equal(await c.adventureRequestDodge(),true);assert.equal(c.adventureStrideAttack.op,"dodge");assert.equal(c.adventureStrideAttack.id,"east");assert.equal(calls.length,0);assert.equal(c.adventureSelected,"moss1");
 c.keyPosition=null;c.keyboardSending=false;await c.finishAdventureStride();assert.deepEqual(JSON.parse(JSON.stringify(calls)),[["adventure",{operation:"dodge",direction:"east"}]]);assert.equal(c.heldKeys.size,1);
 c.heldKeys.clear();c.adventurePulseInFlight=true;assert.equal(await c.adventureRequestDodge(),true);assert.equal(c.adventureQueuedStrike.id,"away");assert.equal(await c.requestAdventureInput({epoch:1,mode:"public"},"retreat"),true);assert.equal(c.adventureQueuedStrike.op,"retreat");
 c.adventurePulseInFlight=false;c.adventureQueuedStrike=null;c.v.dodgeCooldown=1000;assert.equal(await c.adventureRequestDodge(),false);assert.equal(calls.length,1);
});

test("potion receipt gives only actual capped recovery and one consumed potion; invalid uses produce no mutation",()=>{
 const w=initialWorld();w.player.adventure={hp:32,potions:2};const before=adventureView(w,100000);
 const r=adventureAction(w,{operation:"potion",gain:999,potions:999},100000);
 assert.deepEqual(r.adventurePotionEffect,{gain:4,before:32,after:36,potions:1,x:w.player.x,y:w.player.y});assert.equal(adventureView(w).hp,36);assert.equal(adventureView(w).potions,1);assert.equal(adventureView(w).xp,before.xp);assert.equal(w.player.coins,30);
 const snapshot=structuredClone(w);assert.throws(()=>adventureAction(w,{operation:"potion"},100600),/已满/);assert.deepEqual(w,snapshot);
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({});
 vm.runInContext(source.slice(source.indexOf("function adventurePotionEffectReceipt("),source.indexOf("function drawAdventurePotion(")),c);
 const j={...r,world:w},f=c.adventurePotionEffectReceipt(j,1,"public",1000);assert.equal(f.gain,4);assert.equal(f.potions,1);
 for(const a of [{...r.adventurePotionEffect,gain:18},{...r.adventurePotionEffect,potions:2},{...r.adventurePotionEffect,after:38},{...r.adventurePotionEffect,x:-1}])assert.equal(c.adventurePotionEffectReceipt({world:w,adventurePotionEffect:a},1,"public",1000),null);
 assert.equal(c.adventurePotionEffectReceipt({world:w},1,"public",1000),null);
 const moved={...w,player:{...w.player,x:w.player.x+1}};assert.equal(c.adventurePotionEffectFrame(f,moved,1300,1,"public").gain,4);assert.equal(c.adventurePotionEffectFrame(f,moved,1900,1,"public"),null);assert.equal(c.adventurePotionEffectFrame(f,w,1300,2,"public"),null);
});

test("potion quick action is single explicit input, queues after real movement, and is lower priority than escape",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],messages=[],c=vm.createContext({adventureControlNow:()=>Date.now(),W:{player:{x:53,y:26}},worldEpoch:1,worldMode:"public",adventureSelected:"moss1",adventureFreeSwing:null,adventurePanelOpen:false,adventurePulseInFlight:false,adventureQueuedStrike:null,adventureStrideAttack:null,adventureStrideCommit:false,adventurePending:null,heldKeys:new Map([["d",[1,0]]]),keyPosition:{x:54,y:26},keyboardSending:true,renderPos:{player:{pose:{facing:"south"}}},performance:{now:()=>1000},document:{hidden:false},adventureContextCurrent:x=>x?.epoch===1&&x?.mode==="public",adventureUILocked:()=>false,adventureView:()=>c.v,v:{zone:{id:"grove"},dodgeCooldown:0,cooldown:0,hp:14,maxHP:36,potions:1,monsters:[],wildThreat:{id:"moss1"},retreatPath:[{x:51,y:26}]},ADVENTURE_ATTACK_MS:550,adventureDodgePlan:(w,v,d)=>({face:d,path:[{x:55,y:26}]}),runAdventureAction:async(ctx,op,id)=>{calls.push(op);return true},act:async()=>true,show:x=>messages.push(x),updateAdventureHUD(){}});
 vm.runInContext(source.slice(source.indexOf("function adventureFreeTarget("),source.indexOf("function adventureNativeFocus(")),c);
 c.adventureKeyboardTap={buttonInput:true,pointerId:4};assert.equal(await c.adventureRequestPotion(),true);assert.equal(c.adventureKeyboardTap,null);assert.equal(c.adventureStrideAttack.op,"potion");assert.equal(await c.adventureRequestPotion(),false);assert.equal(calls.length,0);assert.equal(c.adventureSelected,"moss1");
 c.keyPosition=null;c.keyboardSending=false;await c.finishAdventureStride();assert.deepEqual(calls,["potion"]);assert.equal(c.heldKeys.size,1);
 c.heldKeys.clear();c.adventurePulseInFlight=true;assert.equal(await c.adventureRequestPotion(),true);assert.equal(c.adventureQueuedStrike.op,"potion");assert.equal(await c.adventureRequestDodge(),true);assert.equal(c.adventureQueuedStrike.op,"dodge");assert.equal(await c.adventureRequestPotion(),false);assert.equal(await c.requestAdventureInput({epoch:1,mode:"public"},"retreat"),true);assert.equal(c.adventureQueuedStrike.op,"retreat");
 c.adventurePulseInFlight=false;c.adventureQueuedStrike=null;c.v.hp=36;assert.equal(await c.adventureRequestPotion(),false);assert.match(messages.at(-1),/已满/);
 c.v.hp=14;c.v.potions=0;assert.equal(await c.adventureRequestPotion(),false);assert.match(messages.at(-1),/没有恢复药/);assert.equal(calls.length,1);
});


function combatPhysicalHarness(){
 const source=readFileSync("src/adventure-client.js","utf8"),map={closest:()=>null},button={closest:sel=>sel.includes("#gameCombat")?null:{tagName:"BUTTON"}},calls=[];
 const c=vm.createContext({adventureControlNow:()=>Date.now(),W:{player:{x:53,y:26}},worldEpoch:1,worldMode:"private",mapView:"follow",gameShellActive:()=>true,adventurePanelOpen:false,gameDrawer:null,gameFarmContext:null,gameFishContext:null,gameCookContext:null,document:{activeElement:map,hidden:false},$:()=>({open:false}),adventureKeyboardHeld:new Map(),adventureKeyboardTap:null,adventureShiftIntent:null,adventureQuickDodge:null,adventureQueuedStrike:null,adventureStrideAttack:null,adventurePending:null,adventureFreeSwing:null,ADVENTURE_TAP_BUFFER_MS:300,performance:{now:()=>c.now},now:1000,adventureSwingFacing:()=>"east",adventureContextCurrent:x=>x?.epoch===c.worldEpoch&&x?.mode===c.worldMode,adventureSwingCooldown:()=>c.now<c.cooldownUntil,adventureView:()=>({cooldown:0}),adventureStridePending:()=>!!c.adventureStrideAttack,adventureUILocked:()=>c.locked,adventureSelected:null,locked:false,cooldownUntil:0,heldKeys:new Map(),DIRECTIONS:{w:[0,-1],d:[1,0]},adventureZoneAt:()=>({id:"grove"}),adventureRequestDodge:d=>calls.push({op:"dodge",direction:d}),requestAdventureInput:(ctx,op,id)=>{calls.push({op,id,repeat:ctx.repeat,at:c.now});c.cooldownUntil=c.now+550},canvas:{focus(){}},updateAdventureHUD(){}});
 vm.runInContext(source.slice(source.indexOf("function adventureNativeFocus("),source.indexOf("// Visual feedback",source.indexOf("function adventureNativeFocus("))),c);
 const event=(key,options={})=>({key,target:map,defaultPrevented:false,repeat:false,preventDefault(){this.prevented=true},...options});
 return {c,calls,map,button,event};
}
test("physical J hold works without OS repeats, honors original 550ms cooldown, and stops promptly on release",()=>{
 const {c,calls,event}=combatPhysicalHarness();
 assert.equal(c.handleAdventureKey("j",event("j")),true);assert.equal(calls.length,1);
 c.now=1200;c.adventureKeyboardAttackTick();assert.equal(calls.length,1);
 c.now=1550;c.adventureKeyboardAttackTick();assert.equal(calls.length,2);assert.equal(calls[1].repeat,true);
 c.now=2100;c.handleAdventureKey("j",event("j",{repeat:true}));assert.equal(calls.length,2);c.adventureKeyboardAttackTick();assert.equal(calls.length,3);
 c.adventureKeyboardRelease(event("j"));c.now=2800;c.adventureKeyboardAttackTick();assert.equal(calls.length,3);
 // A held-repeat intent that has not reached the server is cancelled at keyup.
 c.handleAdventureKey("j",event("j"));c.adventureStrideAttack={keyboardInput:true,keyboardHold:true,op:"freeStrike"};c.adventureKeyboardRelease(event("j"));assert.equal(c.adventureStrideAttack,null);
});
test("one short attack tap buffers through recovery; expiry, focus, world and menu cancel it without extra damage",()=>{
 const {c,calls,event,button,map}=combatPhysicalHarness();
 c.cooldownUntil=1200;c.handleAdventureKey("j",event("j"));c.adventureKeyboardRelease(event("j"));assert.ok(c.adventureKeyboardTap);assert.equal(calls.length,0);
 c.now=1200;c.adventureKeyboardAttackTick();assert.equal(calls.length,1);assert.equal(calls[0].repeat,false);c.adventureKeyboardAttackTick();assert.equal(calls.length,1);
 c.now=1250;c.handleAdventureKey("j",event("j"));c.adventureKeyboardRelease(event("j"));c.now=1800;c.adventureKeyboardAttackTick();assert.equal(calls.length,1);assert.equal(c.adventureKeyboardTap,null);
 c.locked=true;c.handleAdventureKey("j",event("j"));c.document.activeElement=button;c.adventureKeyboardAttackTick();assert.equal(c.adventureKeyboardHeld.size,0);assert.equal(c.adventureKeyboardTap,null);
 c.document.activeElement=map;c.handleAdventureKey("j",event("j"));c.gameDrawer="menu";c.adventureKeyboardAttackTick();assert.equal(c.adventureKeyboardHeld.size,0);
 c.gameDrawer=null;c.handleAdventureKey("j",event("j"));c.worldEpoch=2;c.adventureKeyboardAttackTick();assert.equal(c.adventureKeyboardHeld.size,0);assert.equal(calls.length,1);
});
test("attack HUD schedules only actual buffer and recovery boundary refreshes, cancels stale world and hidden UI",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),timers=new Map(),refresh=[],controls={hidden:false},dialog={open:false};let next=0;
 const c=vm.createContext({W:{},worldEpoch:1,worldMode:"private",ADVENTURE_TAP_BUFFER_MS:300,adventurePrimaryRefresh:null,document:{hidden:false},gameShellActive:()=>true,adventurePanelOpen:false,gameDrawer:null,mapView:"follow",gameFarmContext:null,gameFishContext:null,gameCookContext:null,$:id=>id==="gameCombatControls"?controls:dialog,performance:{now:()=>c.now},now:1000,adventureContextCurrent:x=>x.epoch===c.worldEpoch&&x.mode===c.worldMode,setTimeout:(f,ms)=>{timers.set(++next,{f,at:c.now+ms});return next},clearTimeout:id=>timers.delete(id),updateAdventureHUD:()=>refresh.push(c.now)});
 vm.runInContext(source.slice(source.indexOf("function cancelAdventurePrimaryRefresh("),source.indexOf("async function executeAdventureFreeStrike(")),c);
 const ctx=()=>({epoch:c.worldEpoch,mode:c.worldMode}),schedule=(remaining,visible=true)=>c.scheduleAdventurePrimaryRefresh(ctx(),remaining,visible),fire=()=>{const [id,t]=[...timers][0];timers.delete(id);c.now=t.at;t.f()};
 schedule(550);assert.equal(timers.size,1);assert.equal([...timers.values()][0].at,1250);
 c.now=1100;schedule(450);assert.equal(timers.size,1);assert.equal(next,1);fire();assert.deepEqual(refresh,[1250]);
 schedule(300);assert.equal([...timers.values()][0].at,1550);fire();assert.deepEqual(refresh,[1250,1550]);schedule(0);assert.equal(timers.size,0);
 schedule(200);const stale=[...timers.values()][0].f;c.worldEpoch++;schedule(200);stale();assert.equal(timers.size,1);assert.equal(refresh.length,2);c.W={};fire();assert.equal(refresh.length,2);
 schedule(200);controls.hidden=true;fire();assert.equal(refresh.length,2);controls.hidden=false;
 schedule(200);c.gameDrawer="menu";fire();assert.equal(refresh.length,2);c.gameDrawer=null;
 schedule(200);schedule(200,false);assert.equal(timers.size,0);c.document.hidden=true;schedule(200);assert.equal(timers.size,0);
});
test("last-300ms physical tap survives the first eligible delayed frame without shortening real cooldown",()=>{
 for(const kind of ["key","touch"]){
  const {c,calls,event}=combatPhysicalHarness();c.cooldownUntil=1300;c.adventureView=()=>({cooldown:Math.max(0,c.cooldownUntil-c.now)});
  const tap=()=>{if(kind==="key"){c.handleAdventureKey("j",event("j"));c.adventureKeyboardRelease(event("j"));}else assert.equal(c.adventureButtonAttackTap(),true);};
  tap();assert.equal(c.adventureKeyboardTap.expires,1348);c.now=1298;c.adventureKeyboardAttackTick();assert.equal(calls.length,0);c.now=1316;c.adventureKeyboardAttackTick();assert.equal(calls.length,1);assert.equal(calls[0].at,1316);assert.equal(calls[0].repeat,false);c.adventureKeyboardAttackTick();assert.equal(calls.length,1);
  c.now=2000;c.cooldownUntil=2301;tap();assert.equal(c.adventureKeyboardTap.expires,2300);c.now=2316;c.adventureKeyboardAttackTick();assert.equal(calls.length,1);assert.equal(c.adventureKeyboardTap,null);
  c.now=3000;c.cooldownUntil=3300;tap();c.now=3349;c.adventureKeyboardAttackTick();assert.equal(calls.length,1);
  c.now=4000;c.cooldownUntil=4300;tap();c.worldEpoch++;c.now=4316;c.adventureKeyboardAttackTick();assert.equal(calls.length,1);
 }
});
test("Shift+Tab and other modifier chords never spend dodge; release alone preserves direction and X clears only the actual lock",()=>{
 const {c,calls,event}=combatPhysicalHarness();
 const down=event("Shift");assert.equal(c.handleAdventureKey("shift",down),true);assert.equal(down.prevented,undefined);assert.equal(calls.length,0);
 const tab=event("Tab",{shiftKey:true});c.adventureCancelShiftChord(tab);assert.equal(c.handleAdventureKey("tab",tab),false);c.adventureKeyboardRelease(event("Shift"));assert.equal(calls.length,0);
 c.handleAdventureKey("shift",event("Shift"));c.adventureCancelShiftChord(event("w",{shiftKey:true}));c.adventureKeyboardRelease(event("w"));c.adventureKeyboardRelease(event("Shift"));assert.deepEqual(calls,[{op:"dodge",direction:"north"}]);
 c.handleAdventureKey("shift",event("Shift"));c.cancelAdventureKeyboard();c.adventureKeyboardRelease(event("Shift"));assert.equal(calls.length,1);
 c.handleAdventureKey("shift",event("Shift"));c.adventureCancelShiftChord(event("P",{shiftKey:true}));c.adventureKeyboardRelease(event("Shift"));assert.equal(calls.length,1);
 c.handleAdventureKey("shift",event("Shift"));c.adventureKeyboardRelease(event("Shift"));assert.equal(calls.length,2);assert.equal(calls[1].direction,null);
 c.adventureSelected="moss1";assert.equal(c.handleAdventureKey("x",event("x")),true);assert.equal(c.adventureSelected,null);assert.equal(calls.length,2);
});


test("a dodge pressed during an actual strike request is buffered once and has priority over held J",async()=>{
 const {c,calls,event}=combatPhysicalHarness(),source=readFileSync("src/adventure-client.js","utf8");
 vm.runInContext(source.slice(source.indexOf("function adventureCanBufferDodge("),source.indexOf("async function executeAdventureDodge(")),c);
 c.adventureView=()=>({zone:{id:"grove"},dodgeCooldown:0,cooldown:0,wildThreat:{id:"moss1"}});
 c.adventurePending={epoch:1,mode:"private",op:"strike"};c.locked=true;
 assert.equal(await c.adventureRequestDodge("east"),true);assert.equal(await c.adventureRequestDodge("east"),false);assert.ok(c.adventureQuickDodge);assert.equal(calls.length,0);
 c.handleAdventureKey("j",event("j"));c.now=1200;c.adventureKeyboardAttackTick();assert.equal(calls.length,0);
 c.adventurePending=null;c.locked=false;c.adventureKeyboardAttackTick();assert.equal(calls.length,1);assert.equal(calls[0].op,"dodge");assert.equal(calls[0].id,"east");assert.equal(c.adventureQuickDodge,null);
 c.cancelAdventureKeyboard();c.adventurePending={epoch:1,mode:"private",op:"strike"};c.locked=true;c.now=2000;assert.equal(await c.adventureRequestDodge("north"),true);
 c.now=2600;c.adventurePending=null;c.locked=false;c.adventureQuickDodgeTick();assert.equal(calls.length,1);assert.equal(c.adventureQuickDodge,null);
});


test("an automatic target never lingers on a defeated or returning monster; an explicit lock is preserved",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({adventureLockCandidates:()=>[{m:livingFar}]});
 vm.runInContext(source.slice(source.indexOf("function adventureTargetModel("),source.indexOf("function adventureLockCandidates(")),c);
 const w={player:{x:53,y:26}},dead={id:"moss1",alive:false,available:false,x:53,y:26,near:true,behavior:"respawning"},returning={id:"moss2",alive:true,available:false,x:54,y:26,near:true,behavior:"returning"},livingFar={id:"moss3",alive:true,available:true,x:57,y:26,near:false,behavior:"patrolling"},v={monsters:[dead,returning,livingFar],zone:{id:"grove"}};
 assert.equal(c.adventureTargetModel(w,v,null).id,"moss3");assert.equal(c.adventureTargetModel(w,v,"moss1").id,"moss1");
 assert.equal(c.adventureTargetModel(w,{...v,zone:null},null),null);
});

test("real combat impact frames distinguish a confirmed hit, victory, hostile damage and blocked damage; no fabricated or stale feedback",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({ADVENTURE_MONSTERS,adventureTerritory});
 vm.runInContext(source.slice(source.indexOf("function adventureImpactFrame("),source.indexOf("function drawAdventureImpactPixels(")),c);
 const w=initialWorld();movePlayer(w,{x:53,y:26});
 const a=strike(w,"moss1",100000),hit={...a.adventureEffect,epoch:3,mode:"private",start:1000};
 const before=structuredClone(w),f=c.adventureImpactFrame(hit,w,1100,3,"private");
 assert.equal(f.damage,6);assert.equal(f.counter,0);assert.equal(f.victory,false);assert.equal(f.blocked,0);assert.ok(f.burst>0);assert.deepEqual(w,before);
 for(const invalid of [{...hit,target:"fake"},{...hit,x:3},{...hit,damage:0},{...hit,damage:1000},{...hit,defeat:true},{...hit,victory:true,counter:3},{...hit,epoch:2},{...hit,mode:"public"}])assert.equal(c.adventureImpactFrame(invalid,w,1100,3,"private"),null);
 assert.equal(c.adventureImpactFrame(hit,w,999,3,"private"),null);assert.equal(c.adventureImpactFrame(hit,w,1700,3,"private"),null);assert.equal(c.adventureImpactFrame(null,w,1100,3,"private"),null);
 const staticA=c.adventureImpactFrame(hit,w,1100,3,"private",true),staticB=c.adventureImpactFrame(hit,w,1400,3,"private",true);assert.equal(staticA.burst,staticB.burst);assert.equal(staticA.lift,0);assert.equal(staticA.alpha,1);
 const win=strike(w,"moss1",100600),victory={...win.adventureEffect,epoch:3,mode:"private",start:1600};assert.equal(c.adventureImpactFrame(victory,w,2400,3,"private").victory,true);assert.equal(c.adventureImpactFrame(victory,w,2600,3,"private"),null);assert.equal(c.adventurePlayerImpactFrame(victory,null,w,1700,3,"private"),null);
 const guard={...hit,guard:true,blocked:3,counter:1};assert.equal(c.adventurePlayerImpactFrame(guard,null,w,1100,3,"private").blocked,3);
 const enemy={target:"moss1",x:53,y:26,damage:1,guarded:true,blocked:2,epoch:3,mode:"private",start:1080};assert.equal(c.adventurePlayerImpactFrame(hit,enemy,w,1200,3,"private").counter,1);assert.equal(c.adventurePlayerImpactFrame(hit,enemy,w,1200,3,"private").blocked,2);assert.equal(c.adventurePlayerImpactFrame(hit,enemy,w,1200,3,"public"),null);assert.equal(c.adventurePlayerImpactFrame(hit,{...enemy,damage:0,blocked:1},w,1200,3,"private").blocked,1);assert.equal(c.adventurePlayerImpactFrame(hit,{...enemy,damage:0,blocked:0},w,1200,3,"private"),null);
});

test("all eight actual wild threat windups draw distinct bounded postures and countdown; the deadline cannot invent damage",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({ADVENTURE_RHYTHMS,ADVENTURE_PULSE_GAP_MS:5000,adventureThreatProgress,adventureRuneCaster,adventureTideLine,adventureOuterRing});
 vm.runInContext(source.slice(source.indexOf("function adventureWarningPose("),source.indexOf("function drawAdventureWarningClock(")),c);
 const kinds=[["moss1",0,"压身蓄跳"],["bat1",24,"展翼俯冲"],["crab1",72,"张钳蓄力"],["guardian",144,"晶核聚能"],["fox1",240,"岚尾蓄势"],["skyWarden",360,"岚核凝聚"],["wisp1",504,"聚雾生火"],["ruinSentinel",672,"共鸣环蓄能"]];
 for(const [id,xp,name] of kinds){
  const w=initialWorld();w.player.adventure={xp};go(w,id);adventureAction(w,{operation:"pulse"},100000);
  const view=adventureView(w,100000),m=view.monsters.find(a=>a.id===id),t=view.wildThreat;
  assert.equal(t.id,id);assert.equal(t.phase,"windup");const snapshot=structuredClone(w);
  const a=c.adventureWarningPose(t,m,t.lastAt),half=c.adventureWarningPose(t,m,(t.lastAt+t.nextAt)/2),due=c.adventureWarningPose(t,m,t.nextAt);
  assert.equal(a.pose,name);assert.equal(a.progress,0);assert.equal(half.progress,.5);assert.ok(half.amount>a.amount&&due.amount>half.amount);assert.equal(a.label,(Math.ceil(ADVENTURE_RHYTHMS[m.kind].windup/100)/10).toFixed(1)+"秒");assert.equal(due.waiting,true);assert.equal(due.label,"待结算");
  assert.equal(c.adventureWarningPose(t,m,t.lastAt+5100),null);assert.equal(c.adventureWarningPose(t,{...m,alive:false},t.lastAt),null);assert.equal(c.adventureWarningPose({...t,phase:"recover"},m,t.lastAt),null);assert.equal(c.adventureWarningPose({...t,id:"different"},m,t.lastAt),null);
  assert.equal(c.adventureWarningPose(t,m,t.lastAt,true).amount,c.adventureWarningPose(t,m,t.nextAt,true).amount);assert.deepEqual(w,snapshot);
  // The actual server action remains the only HP settlement.
  const hp=adventureView(w,t.nextAt).hp;assert.equal(hp,adventureView(w,t.lastAt).hp);assert.ok(adventureAction(w,{operation:"pulse"},t.nextAt).adventureThreatEffect);
  assert.ok(adventureView(w,t.nextAt).hp<hp);
 }
});


test("enemy warning clock is anchored to the exact response and monotonic elapsed time, not device wall clock",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({ADVENTURE_RHYTHMS,ADVENTURE_PULSE_GAP_MS:5000,adventureThreatProgress,adventureRuneCaster,adventureTideLine,adventureOuterRing,Date:{now:()=>101150}});
 vm.runInContext(source.slice(source.indexOf("function adventureClockSample("),source.indexOf("function captureAdventureClock(")),c);
 vm.runInContext(source.slice(source.indexOf("function adventureWarningPose("),source.indexOf("function drawAdventureWarningClock(")),c);
 const w=initialWorld();w.player.adventure={xp:24};go(w,"bat1");adventureAction(w,{operation:"pulse"},100000);
 const v=adventureView(w,100000),m=v.monsters.find(a=>a.id==="bat1"),t=v.wildThreat;
 const sample=c.adventureClockSample({world:w,serverNow:100150},200,4,"private");
 const now=c.adventureClockEstimate(sample,w,250,4,"private");assert.equal(now,100200);
 assert.equal(c.adventureWarningPose(t,m,now).label,"0.7秒");
 c.Date.now=()=>99150;assert.equal(c.adventureWarningPose(t,m,c.adventureClockEstimate(sample,w,250,4,"private")).label,"0.7秒");
 assert.equal(c.adventureClockEstimate(sample,w,250,5,"private"),null);
 assert.equal(c.adventureClockEstimate(sample,w,250,4,"public"),null);
 assert.equal(c.adventureClockEstimate(sample,structuredClone(w),250,4,"private"),null);
 assert.equal(c.adventureClockEstimate(sample,w,199,4,"private"),null);
 assert.equal(c.adventureClockEstimate(sample,w,30201,4,"private"),null);
 for(const bad of [undefined,null,-1,NaN,Infinity,"100150"])assert.equal(c.adventureClockSample({world:w,serverNow:bad},200,4,"private"),null);
 const staticWarning=c.adventureWarningPose(t,m,null);assert.equal(staticWarning.label,"同步中");assert.equal(staticWarning.remaining,null);assert.equal(staticWarning.waiting,false);
 assert.equal(c.adventureWarningPose(t,m,c.adventureClockEstimate(sample,w,950,4,"private")).label,"待结算");
 assert.equal(adventureView(w,101000).hp,v.hp);
});

test("device clock skew does not shorten or extend client attack/dodge readiness or send early enemy pulses",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),w=initialWorld();go(w,"moss1");
 strike(w,"moss1",100000);const t=adventureAction(w,{operation:"pulse"},100010);const state=adventureView(w,100010);
 assert.equal(state.cooldown,540);assert.equal(state.wildThreat.phase,"windup");
 w.player.adventure.lastDodgeAt=100000;const calls=[];
 const c=vm.createContext({W:w,worldMode:"private",worldEpoch:1,adventureWarningClock:null,clock:1000,wall:101010,performance:{now:()=>c.clock},Date:{now:()=>c.wall},adventureView,adventureThreatCandidate,adventurePulseInFlight:false,adventurePanelOpen:false,adventureStridePending:()=>false,adventureUILocked:()=>false,adventureQueuedStrike:null,adventureContextCurrent:()=>true,act:async(_,data)=>{calls.push(data.operation);return true}});
 vm.runInContext(source.slice(source.indexOf("function adventureClockSample("),source.indexOf("function adventureContextCurrent(")),c);
 vm.runInContext(source.slice(source.indexOf("async function maybeAdventurePulse("),source.indexOf("function adventureNativeFocus(")),c);
 c.captureAdventureClock({world:w,serverNow:100010});
 // A fast wall clock incorrectly says ready; slow incorrectly says fully cooling.
 assert.equal(adventureView(w,c.wall).cooldown,0);assert.equal(adventureView(w,c.adventureControlNow()).cooldown,540);
 assert.equal(adventureView(w,c.adventureControlNow()).dodgeCooldown,1790);
 assert.equal(await c.maybeAdventurePulse(),false);assert.deepEqual(calls,[]);
 c.wall=99010;c.clock=1540;assert.equal(adventureView(w,c.adventureControlNow()).cooldown,0);assert.equal(adventureView(w,c.wall).cooldown,550);
 assert.equal(adventureView(w,c.adventureControlNow()).dodgeCooldown,1250);
 c.clock=1000+state.wildThreat.nextAt-100010;assert.equal(await c.maybeAdventurePulse(),true);assert.deepEqual(calls,["pulse"]);
 c.clock=2790;assert.equal(adventureView(w,c.adventureControlNow()).dodgeCooldown,0);
 // Removing a timestamp or switching worlds restores the legacy fallback without spoofing the server.
 c.worldEpoch=2;assert.equal(c.adventureControlNow(),c.wall);c.captureAdventureClock({world:w});assert.equal(c.adventureControlNow(),c.wall);
});

test("visible recovery meter uses real bounded remaining time and clears after world change or exact deadline",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({ADVENTURE_ATTACK_MS:550});
 vm.runInContext(source.slice(source.indexOf("function adventureSwingRemaining("),source.indexOf("async function executeAdventureFreeStrike(")),c);
 const s={epoch:2,mode:"private",start:100},ctx={epoch:2,mode:"private"},serialize=v=>JSON.parse(JSON.stringify(v));
 assert.equal(c.adventureSwingRemaining(s,ctx,100),550);
 assert.equal(c.adventureSwingRemaining(s,ctx,325),325);
 assert.equal(c.adventureSwingRemaining(s,ctx,650),0);
 assert.equal(c.adventureSwingRemaining(s,{...ctx,epoch:3},325),0);
 assert.equal(c.adventureSwingRemaining(s,{...ctx,mode:"public"},325),0);
 assert.equal(c.adventureSwingRemaining(s,ctx,99),0);
 assert.deepEqual(serialize(c.adventureRecoveryMeter(550,550)),{seconds:"0.6",progress:0});
 assert.deepEqual(serialize(c.adventureRecoveryMeter(1,550)),{seconds:"0.1",progress:99});
 assert.deepEqual(serialize(c.adventureRecoveryMeter(900,1800)),{seconds:"0.9",progress:50});
 assert.equal(c.adventureRecoveryMeter(0,1800),null);assert.equal(c.adventureRecoveryMeter(NaN,1800),null);
 const props=new Map(),button={dataset:{},style:{setProperty:(k,v)=>props.set(k,v),removeProperty:k=>props.delete(k)}};
 c.updateAdventureRecoveryMeter(button,c.adventureRecoveryMeter(900,1800));assert.equal(button.dataset.recovery,"true");assert.equal(props.get("--recovery-progress"),"50%");
 c.updateAdventureRecoveryMeter(button,null);assert.equal(button.dataset.recovery,undefined);assert.equal(props.size,0);
});

test("guard has an exact 900ms server window, does not spend focus early/late or protect another target",()=>{
 const w=initialWorld();w.player.adventure={xp:144,focus:3};go(w,"guardian");
 const G=(now,id="guardian")=>adventureAction(w,{operation:"guardStrike",target:id,guardAt:100000},now),pulse=now=>adventureAction(w,{operation:"pulse"},now);
 pulse(100000);const d=adventureState(w).wildThreat.nextAt;assert.equal(d,102050);
 const before=structuredClone(w);assert.throws(()=>G(d-901),/预警/);assert.deepEqual(w,before);assert.throws(()=>G(d),/预警/);assert.deepEqual(w,before);
 const r=G(d-900);assert.equal(r.adventureEffect.guardArmed,true);assert.equal(adventureView(w,d-900).focus,2);assert.equal(adventureState(w).wildThreat.guardAt,d-900);
 assert.throws(()=>G(d-200),/预警/);assert.equal(adventureState(w).focus,2);
 const hit=pulse(d);assert.equal(hit.adventureThreatEffect.damage,5);assert.equal(hit.adventureThreatEffect.blocked,6);assert.equal(adventureView(w,d).hp,49);
 assert.equal(adventureState(w).wildThreat.guardAt,undefined);
 assert.equal(pulse(d).adventureThreatEffect,undefined);
 pulse(d+2550);const next=adventureState(w).wildThreat.nextAt;assert.equal(adventureState(w).wildThreat.guardAt,undefined);const full=pulse(next);assert.equal(full.adventureThreatEffect.damage,11);assert.equal(full.adventureThreatEffect.blocked,undefined);
});
test("armed guard and active telegraph cannot leak across actual retreat, stale/offline time or malformed old save",()=>{
 const fixture=()=>{const w=initialWorld();w.player.adventure={xp:144,focus:3};go(w,"guardian");adventureAction(w,{operation:"pulse"},100000);adventureAction(w,{operation:"guardStrike",target:"guardian"},101500);return w};
 const w=fixture();assert.equal(adventureState(JSON.parse(JSON.stringify(w))).wildThreat.guardAt,101500);
 w.player.adventure.wildThreat.guardAt=100000;assert.equal(adventureState(w).wildThreat.guardAt,undefined);w.player.adventure.wildThreat.guardAt=102050;assert.equal(adventureState(w).wildThreat.guardAt,undefined);
 const stale=fixture(),hp=adventureView(stale,101500).hp,res=adventureAction(stale,{operation:"pulse"},200000);assert.equal(res.adventureThreatEffect,undefined);assert.equal(adventureView(stale,200000).hp,hp);assert.equal(adventureState(stale).wildThreat.guardAt,undefined);
 const retreat=fixture();movePlayer(retreat,{x:12,y:10});assert.equal(adventureState(retreat).wildThreat,undefined);assert.equal(adventureView(retreat).hp,54);assert.equal(adventureAction(retreat,{operation:"pulse"},102050).adventureThreatEffect,undefined);
});

test("guard control distinguishes real readiness from wrong lock, distance, countdown, cooldown, stale clock, and armed state",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({ADVENTURE_GUARD_WINDOW_MS:900,ADVENTURE_PRECISION_GUARD_MS:450,adventureRuneCaster});
 vm.runInContext(source.slice(source.indexOf("function adventureGuardCue("),source.indexOf("function adventureKeyboardTarget(")),c);
 const base={level:2,focus:2,cooldown:0,wildThreat:{id:"guardian",phase:"windup",lastAt:1000,nextAt:3050}},m={id:"guardian",alive:true,available:true,near:true,guardEligible:false,guardWindow:false},cue=(v=base,target=m,now=1700)=>c.adventureGuardCue(v,target,now);
 assert.match(cue().label,/0.5s后/);
 assert.equal(cue(base,{...m,guardEligible:true,guardWindow:true},2200).state,"ready");
 assert.match(cue({...base,cooldown:120},{...m,guardWindow:true},2300).label,/冷却 0.2s/);
 assert.match(cue(base,m,3050).label,/待结算/);
 assert.match(cue(base,m,null).label,/同步中/);
 assert.match(cue(base,{...m,id:"other"}).label,/切换 T/);
 assert.match(cue(base,{...m,near:false}).label,/先靠近/);
 assert.match(cue(base,{...m,alive:false}).label,/换目标/);
 assert.match(cue({...base,focus:0}).label,/缺战意/);
 assert.match(cue({...base,level:1}).label,/Lv.2/);
 assert.equal(cue(base,{...m,guardArmed:true},2500).state,"armed");
 const trained={...m,id:"bat2",precisionGuardSupported:true,guardEligible:true,guardWindow:true},v={...base,wildThreat:{id:"bat2",phase:"windup",lastAt:1000,nextAt:1900}};
 const early=cue(v,trained,1200);assert.equal(early.precision,"prepare");assert.match(early.label,/0.3s到精准/);assert.ok(early.progress<50);assert.equal(early.state,"ready");
 const ready=cue(v,{...trained,precisionGuardReady:true},1450);assert.equal(ready.precision,"ready");assert.equal(ready.progress,50);assert.equal(ready.label,"🛡 精准 L");
 assert.equal(cue(v,{...trained,guardArmed:true,precisionGuardArmed:true},1500).precision,"armed");assert.equal(cue(v,{...trained,precisionGuardSupported:false},1500).precision,undefined);

 assert.match(cue({...base,wildThreat:null}).label,/等预警/);
});

test("explicit valid K and timed L replace queued normal swing, but not an escape or invalid/duplicate skill",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],c=vm.createContext({adventureControlNow:()=>Date.now(),W:{player:{}},worldEpoch:1,worldMode:"public",adventurePanelOpen:false,adventurePulseInFlight:false,adventureQueuedStrike:null,adventureStrideAttack:null,adventureStrideCommit:false,adventureFreeSwing:null,adventureSelected:"guardian",heldKeys:new Set(["d"]),keyPosition:{x:65,y:38},keyboardSending:true,performance:{now:()=>c.now},now:1000,document:{hidden:false},adventureContextCurrent:x=>x?.epoch===1&&x?.mode==="public",adventureUILocked:()=>false,adventureView:()=>c.v,v:{zone:{id:"coast"},dodgeCooldown:0,cooldown:0,monsters:[{id:"guardian",available:true,alive:true,near:true,eligible:true,powerEligible:true,guardEligible:false}],hp:12,maxHP:54,potions:1,retreatPath:[{x:65,y:37}]},adventureTargetModel:(w,v,id)=>v.monsters.find(m=>m.id===id),runAdventureAction:async(ctx,op,id)=>{calls.push([op,id]);return true},show(){},updateAdventureHUD(){}});
 vm.runInContext(source.slice(source.indexOf("function adventureKeyboardTarget("),source.indexOf("function adventureNativeFocus(")),c);
 const ctx={epoch:1,mode:"public"},request=(op)=>c.requestAdventureInput(ctx,op,op==="dodge"?"away":"guardian");
 assert.equal(await request("freeStrike"),true);assert.equal(await request("guardStrike"),false);assert.equal(c.adventureStrideAttack.op,"freeStrike");
 assert.equal(await request("powerStrike"),true);assert.equal(c.adventureStrideAttack.op,"powerStrike");
 c.v.monsters[0].guardEligible=true;assert.equal(await request("guardStrike"),true);assert.equal(c.adventureStrideAttack.op,"guardStrike");
 assert.equal(await request("freeStrike"),false);assert.equal(await request("guardStrike"),false);assert.equal(calls.length,0);
 c.keyPosition=null;c.keyboardSending=false;await c.finishAdventureStride();assert.deepEqual(calls,[["guardStrike","guardian"]]);
 c.heldKeys.clear();c.adventurePulseInFlight=true;assert.equal(await request("freeStrike"),true);assert.equal(await request("powerStrike"),true);assert.equal(await request("guardStrike"),true);
 assert.equal(await request("dodge"),true);assert.equal(await request("guardStrike"),false);assert.equal(c.adventureQueuedStrike.op,"dodge");
});

test("highland midgame is optional, old terrain stays reachable, actual fox drops unlock new weapon and boss armor",()=>{
 const w=initialWorld(),old=structuredClone(w);
 go(w,"fox1");const low=adventureView(w,100000);assert.equal(low.zone.id,"highland");assert.equal(low.level,1);assert.equal(adventureThreatCandidate(w,low),null);assert.throws(()=>strike(w,"fox1",100000),/Lv.5/);assert.equal(adventureState(w).kills,0);
 // The flower slope and normal routes remain safe.
 movePlayer(w,{x:63,y:10});assert.equal(adventureView(w).zone,null);assert.equal(adventureThreatCandidate(w,adventureView(w)),null);
 w.player.adventure={xp:240,owned:["forestBlade","crystalArmor"],gear:{weapon:"forestBlade",armor:"crystalArmor"},loot:{shard:4},potions:2};
 let now=100000;const first=defeat(w,"fox1",now);now=first;assert.equal(adventureState(w).loot.windCore,1);assert.equal(adventureBestiaryView(w).rows.find(x=>x.kind==="fox").unlocked,true);
 now=defeat(w,"fox2",now+600);assert.equal(adventureView(w).level,6);assert.equal(adventureState(w).loot.windCore,2);
 movePlayer(w,{x:36,y:8});const before=adventureState(w),coins=w.player.coins;adventureAction(w,{operation:"forge",item:"stormBlade"},now+=600);assert.equal(w.player.coins,coins-10);assert.equal(adventureState(w).loot.windCore,0);assert.equal(adventureState(w).loot.shard,before.loot.shard-2);
 adventureAction(w,{operation:"equip",item:"stormBlade"},now+=600);assert.equal(adventureState(w).gear.weapon,"stormBlade");assert.throws(()=>adventureAction(w,{operation:"forge",item:"skyArmor"},now+=600),/材料/);
 if(adventureView(w).hp<adventureView(w).maxHP)adventureAction(w,{operation:"potion"},now+=600);
 now=defeat(w,"skyWarden",now+600);assert.equal(adventureState(w).loot.windCore,3);assert.equal(adventureBestiaryView(w).rows.find(x=>x.kind==="skyWarden").unlocked,true);
 movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"forge",item:"skyArmor"},now+=600);adventureAction(w,{operation:"equip",item:"skyArmor"},now+=600);const v=adventureView(w);
 assert.equal(v.gear.armor,"skyArmor");assert.equal(v.loot.windCore,0);assert.equal(v.loot.shard,0);assert.equal(v.kills,3);assert.equal(adventureState(JSON.parse(JSON.stringify(w))).gear.armor,"skyArmor");assert.equal(adventureExpeditionView(w).total,4);
 assert.equal(adventureState(old).owned.includes("stormBlade"),false);assert.equal(adventureBestiaryView(old).total,14);
});

test("ordinary landmark routes never enter the new highland arena; old residents and free life remain unaffected",()=>{
 const ctx=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8")+"\nthis.places=MAP_CONFIG.places;",ctx);
 const z=ADVENTURE_ZONES.highland,inside=p=>p.x>=z.minX&&p.x<=z.maxX&&p.y>=z.minY&&p.y<=z.maxY,places=Object.entries(ctx.places);
 for(const [id,p] of places){assert.equal(inside(p),false,id);for(const [other,q] of places){const path=pathTo(p,q);assert.ok(path,id+"→"+other);assert.ok(path.every(r=>!inside(r)),id+"→"+other)}}
 const w=initialWorld(),snapshot=structuredClone(w.npcs);movePlayer(w,ctx.places.flowerSlope);assert.equal(adventureView(w).zone,null);assert.equal(adventureThreatCandidate(w,adventureView(w)),null);assert.deepEqual(w.npcs,snapshot);
});

test("highland boss changes rhythm only on next genuine phase after half HP, preserves notice and guarded settlement",()=>{
 let w=initialWorld();w.player.adventure={xp:360,owned:["stormBlade","crystalArmor"],gear:{weapon:"stormBlade",armor:"crystalArmor"}};go(w,"skyWarden");
 const pulse=t=>adventureAction(w,{operation:"pulse",fury:true,damage:999},t),state=()=>adventureState(w),view=t=>adventureView(w,t);
 pulse(100000);const original=structuredClone(state().wildThreat);assert.equal(original.nextAt,102400);assert.equal(original.fury,undefined);
 for(const t of [100000,100600,101200])strike(w,"skyWarden",t);
 assert.equal(find(w,"skyWarden").currentHP,36);assert.deepEqual(state().wildThreat,original,"crossing half HP cannot shorten shown windup");
 const health=state().hp;assert.equal(pulse(102399).adventureThreatEffect,undefined);assert.equal(state().hp,health);
 const hit=pulse(102400);assert.equal(hit.adventureThreatEffect.damage,find(w,"skyWarden").retaliation);assert.equal(state().wildThreat.phase,"recover");assert.equal(state().wildThreat.nextAt,104000);assert.equal(state().wildThreat.fury,true);
 w=JSON.parse(JSON.stringify(w));assert.equal(state().wildThreat.fury,true);
 pulse(104000);const next=state().wildThreat;assert.equal(next.phase,"windup");assert.equal(next.nextAt,105600);assert.equal(next.fury,true);
 const c=vm.createContext({ADVENTURE_RHYTHMS,ADVENTURE_PULSE_GAP_MS:5000,adventureThreatProgress,adventureRuneCaster,adventureTideLine,adventureOuterRing}),source=readFileSync("src/adventure-client.js","utf8");
 vm.runInContext(source.slice(source.indexOf("function adventureWarningPose("),source.indexOf("function drawAdventureWarningClock(")),c);
 const shown=c.adventureWarningPose(next,find(w,"skyWarden"),104000);assert.equal(shown.pose,"狂岚聚能");assert.equal(shown.label,"1.6秒");

 const early=structuredClone(w);assert.throws(()=>adventureAction(w,{operation:"guardStrike",target:"skyWarden"},104699),/预警/);assert.deepEqual(w,early);
 const guard=adventureAction(w,{operation:"guardStrike",target:"skyWarden"},104700);assert.equal(guard.adventureEffect.guardArmed,true);
 const hp=state().hp;assert.equal(pulse(105599).adventureThreatEffect,undefined);const blocked=pulse(105600).adventureThreatEffect;
 assert.ok(blocked.guarded);assert.equal(blocked.damage,Math.floor(find(w,"skyWarden").retaliation/2));assert.equal(state().hp,hp-blocked.damage);assert.equal(state().loot.windCore,0);
 const staleHP=state().hp;assert.equal(pulse(115000).adventureThreatEffect,undefined);assert.equal(state().hp,staleHP);assert.equal(state().wildThreat.nextAt,116600);
 const malformed=structuredClone(w);malformed.player.adventure.enemies.skyWarden.hp=90;assert.equal(adventureState(malformed).wildThreat,undefined);
 // Early phase record cannot be forged by modifier fields for another species.
 const old=initialWorld();go(old,"moss1");adventureAction(old,{operation:"pulse"},100000);old.player.adventure.wildThreat.fury=true;assert.equal(adventureState(old).wildThreat,undefined);
});

test("a deliberately fresh free attack releases only a confirmed locally defeated lock, never an existing hold",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],messages=[],w={player:{x:54,y:26}},dead={id:"moss1",zone:"grove",x:53,y:26,near:true,alive:false,available:false},live={id:"moss2",zone:"grove",x:55,y:26,near:true,alive:true,available:true,eligible:true};
 const c=vm.createContext({W:w,worldEpoch:1,worldMode:"public",adventureSelected:dead.id,adventureEffect:{target:dead.id,victory:true,epoch:1,mode:"public"},adventureFreeSwing:null,adventurePanelOpen:false,adventurePulseInFlight:false,adventureQueuedStrike:null,adventureStrideAttack:null,adventureStrideCommit:false,adventurePending:null,heldKeys:new Map(),keyPosition:null,keyboardSending:false,renderPos:{player:{pose:{facing:"east"}}},performance:{now:()=>c.now},now:1000,document:{hidden:false},adventureControlNow:()=>100000,adventureContextCurrent:x=>x?.epoch===c.worldEpoch&&x?.mode===c.worldMode,adventureUILocked:()=>false,adventureView:()=>c.v,v:{monsters:[dead,live],zone:{id:"grove"},cooldown:0},adventureDistance:(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y),ADVENTURE_ATTACK_MS:550,ADVENTURE_SWING_MS:420,runAdventureAction:async(ctx,op,id)=>{calls.push([op,id]);return true},show:x=>messages.push(x),updateAdventureHUD(){}});
 vm.runInContext(source.slice(source.indexOf("function adventureFreeTarget("),source.indexOf("function adventureNativeFocus(")),c);
 assert.equal(await c.adventureFreeAttack(true),true);assert.equal(c.adventureSelected,dead.id);assert.deepEqual(calls,[]);
 c.now=1600;assert.equal(await c.adventureFreeAttack(false),true);assert.equal(c.adventureSelected,null);assert.deepEqual(calls,[["strike",live.id]]);assert.match(messages.at(-1),/恢复自由挥剑/);
 for(const effect of [null,{target:dead.id,victory:false,epoch:1,mode:"public"},{target:dead.id,victory:true,epoch:2,mode:"public"},{target:dead.id,victory:true,epoch:1,mode:"private"},{target:live.id,victory:true,epoch:1,mode:"public"}]){c.adventureEffect=effect;c.adventureSelected=dead.id;c.now+=600;assert.equal(await c.adventureFreeAttack(false),true);assert.equal(c.adventureSelected,dead.id);assert.equal(calls.length,1)}
 c.adventureEffect={target:dead.id,victory:true,epoch:1,mode:"public"};c.now+=600;c.v.zone=null;assert.equal(await c.adventureFreeAttack(false),true);assert.equal(c.adventureSelected,dead.id);assert.equal(calls.length,1);
 c.v.zone={id:"grove"};c.adventureSelected=live.id;c.now+=600;assert.equal(await c.adventureFreeAttack(false),true);assert.equal(c.adventureSelected,live.id);assert.deepEqual(calls.at(-1),["strike",live.id]);
 // A fresh attack with no adjacent next enemy releases the spent lock, but
 // is only a local swing (no network, travel, XP, or damage).
 c.adventureSelected=dead.id;live.near=false;c.now+=600;assert.equal(await c.adventureFreeAttack(false),true);assert.equal(c.adventureSelected,null);assert.equal(calls.length,2);
 // A delayed fresh tap must not change a new lock selected during a pulse.
 live.near=true;c.adventureSelected=dead.id;c.now+=600;c.adventurePulseInFlight=true;
 assert.equal(await c.adventureFreeAttack(false),true);const delayed=c.adventureQueuedStrike;
 c.adventurePulseInFlight=false;c.adventureQueuedStrike=null;c.adventureSelected=live.id;
 assert.equal(await c.executeAdventureInput(delayed,delayed.op,delayed.id),false);
 assert.equal(c.adventureSelected,live.id);assert.equal(calls.length,2);
 // If the old target is still selected, a synchronized fresh request can
 // resolve against updated adjacency, never against the predicted movement.
 c.adventureSelected=dead.id;c.now+=600;c.heldKeys.set("d",[1,0]);c.keyPosition={x:55,y:26};c.keyboardSending=true;
 assert.equal(await c.adventureFreeAttack(false),true);assert.equal(c.adventureStrideAttack.id,dead.id);
 c.keyPosition=null;c.keyboardSending=false;live.near=false;await c.finishAdventureStride();assert.equal(c.adventureSelected,null);assert.equal(calls.length,2);
});

test("physical press and mobile pointer release then re-press restore free combat after the actual victory receipt",async()=>{
 const {c,event}=combatPhysicalHarness(),source=readFileSync("src/adventure-client.js","utf8"),calls=[];
 const dead={id:"moss1",zone:"grove",x:53,y:26,near:true,alive:false,available:false},live={id:"moss2",zone:"grove",x:55,y:26,near:true,alive:true,available:true,eligible:true};
 Object.assign(c,{W:{player:{x:54,y:26}},adventureSelected:dead.id,adventureEffect:{target:dead.id,victory:true,epoch:1,mode:"private"},adventureView:()=>c.v,v:{monsters:[dead,live],zone:{id:"grove"},cooldown:0},adventureDistance:(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y),adventurePanelOpen:false,adventurePulseInFlight:false,adventureStrideCommit:false,keyPosition:null,keyboardSending:false,renderPos:{player:{pose:{facing:"east"}}},ADVENTURE_ATTACK_MS:550,ADVENTURE_SWING_MS:420,adventureHeldAttack:null,runAdventureAction:async(ctx,op,id)=>{calls.push([op,id]);return true},show(){}});
 vm.runInContext(source.slice(source.indexOf("function adventureFreeTarget("),source.indexOf("function adventureNativeFocus(")),c);
 // The gesture that killed the locked target must not attack another one on repeat.
 c.adventureKeyboardHeld.set("j",{epoch:1,mode:"private",keyboardInput:true,key:"j",lock:dead.id,facing:"east",expires:950});c.adventureKeyboardAttackTick();assert.equal(c.adventureSelected,dead.id);assert.equal(calls.length,0);
 c.adventureKeyboardRelease(event("j"));c.now=1600;c.handleAdventureKey("j",event("j"));assert.equal(c.adventureSelected,null);assert.deepEqual(calls,[["strike",live.id]]);c.adventureKeyboardRelease(event("j"));
 const handlers={},button={addEventListener:(k,fn)=>handlers[k]=fn,setPointerCapture(){}};vm.runInContext(source.slice(source.indexOf("function releaseAdventurePointer("),source.indexOf("function wireAdventure(){")),c);c.wireAdventureAttackButton(button);
 c.adventureSelected=dead.id;c.adventureHeldAttack={epoch:1,mode:"private",pointerId:1};c.now=2200;c.adventureHeldAttackTick();assert.equal(c.adventureSelected,dead.id);assert.equal(calls.length,1);
 handlers.pointerup({pointerId:1});assert.equal(c.adventureHeldAttack,null);c.now=2800;handlers.pointerdown({button:0,pointerId:2,preventDefault(){}});assert.equal(c.adventureSelected,null);assert.deepEqual(calls,[["strike",live.id],["strike",live.id]]);
 handlers.pointerup({pointerId:2});c.now=3400;c.adventureHeldAttackTick();assert.equal(calls.length,2);
});

test("daily resident patrol requires training and fresh real victories, survives midnight, and awards once per completion day",()=>{
 let w=initialWorld(),now=100000;const q=()=>adventureView(w,now).dailyPatrolView,n=()=>w.npcs.find(x=>x.id==="shi"),near=()=>movePlayer(w,n()),act=(operation,patrol="grove-watch")=>adventureAction(w,{operation,patrol},now);
 assert.equal(q(),null);near();assert.throws(()=>act("acceptDailyPatrol"),/今日巡护/);
 adventureAction(w,{operation:"acceptTraining"},now);now=defeat(w,"moss1",now);near();adventureAction(w,{operation:"claimTraining"},now);assert.equal(q().status,"available");
 assert.equal(q().progress,0);assert.equal(q().id,"grove-watch");const before=structuredClone(w);assert.throws(()=>act("acceptDailyPatrol","reef-watch"),/今日巡护/);assert.deepEqual(w,before);
 now=defeat(w,"moss2",now);assert.equal(q().progress,0);assert.throws(()=>act("acceptDailyPatrol"),/今日巡护/);near();act("acceptDailyPatrol");assert.equal(q().status,"accepted");assert.throws(()=>act("claimDailyPatrol"),/实际完成/);assert.equal(q().progress,0);
 now=defeat(w,"moss3",now);assert.equal(q().progress,1);assert.equal(q().status,"accepted");
 const proof=structuredClone(adventureState(w).dailyPatrol);w.minute+=1440;w=JSON.parse(JSON.stringify(w));assert.equal(q().id,"grove-watch");assert.deepEqual(adventureState(w).dailyPatrol,proof);assert.equal(q().progress,1);
 now=defeat(w,"moss1",now);assert.equal(q().progress,2);assert.equal(q().status,"ready");assert.throws(()=>act("claimDailyPatrol"),/今日巡护/);near();const money=w.player.coins,relation=n().relationships.player,story=adventureExpeditionView(w).complete;
 act("claimDailyPatrol");assert.equal(w.player.coins,money+6);assert.equal(n().relationships.player,relation+2);assert.equal(q().status,"complete");assert.equal(adventureExpeditionView(w).complete,story);const completed=structuredClone(w);assert.throws(()=>act("claimDailyPatrol"),/每天至多/);assert.throws(()=>act("acceptDailyPatrol"),/今日巡护已接取/);assert.deepEqual(w,completed);
 w.minute+=1440;assert.equal(q().status,"available");assert.equal(q().progress,0);near();act("acceptDailyPatrol");assert.equal(q().progress,0);
 const foreign=structuredClone(w);foreign.player.publicId="foreign";foreign.seq=1000000010;assert.equal(adventureView(foreign).dailyPatrolView,null);
});

test("public daily patrol rewards use only own victories and one concurrent claim, private worlds stay independent",async()=>{
 const env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,world="public",body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const action=(uid,s,type,data)=>call(uid,"public",{revision:s.revision,playerRevision:s.playerRevision,type,...data});
 try{
  let a=(await call("daily-a")).j,b=(await call("daily-b")).j;
  const apply=async(type,data)=>{const r=await action("daily-a",a,type,data);assert.equal(r.status,200,r.j.error);a=r.j;return a},adv=async(operation,data={})=>apply("adventure",{operation,...data});
  const go=async target=>apply("move",{x:target.x,y:target.y}),goNPC=()=>go(a.world.npcs.find(n=>n.id==="shi"));
  const win=async id=>{await go(find(a.world,id,now));for(let i=0;i<12;i++){now+=600;await adv("strike",{target:id});if(a.adventureEffect?.victory)return}throw Error("fixture did not win")};
  await goNPC();await adv("acceptTraining");await win("moss1");await goNPC();await adv("claimTraining");assert.equal(adventureView(a.world).dailyPatrolView.status,"available");
  await adv("acceptDailyPatrol",{patrol:"grove-watch"});await win("moss2");assert.equal(adventureView(a.world).dailyPatrolView.progress,1);b=(await call("daily-b")).j;assert.equal(adventureView(b.world).dailyPatrolView,null);
  await win("moss3");await goNPC();const coins=a.world.player.coins;
  const claims=await Promise.all([action("daily-a",a,"adventure",{operation:"claimDailyPatrol",patrol:"grove-watch"}),action("daily-a",a,"adventure",{operation:"claimDailyPatrol",patrol:"grove-watch"})]);assert.deepEqual(claims.map(r=>r.status).sort(),[200,409]);a=claims.find(r=>r.status===200).j;
  assert.equal(a.world.player.coins,coins+6);assert.equal(adventureView(a.world).dailyPatrolView.status,"complete");
  for(const other of [(await call("daily-b")).j,(await call("daily-a","private")).j]){assert.equal(adventureView(other.world).dailyPatrolView,null);assert.equal(other.world.npcs.find(n=>n.id==="shi").relationships.player,0);assert.ok(!other.world.events.some(e=>e.eventType==="adventureDailyPatrolCompleted"))}
 }finally{Date.now=origNow}
});

test("daily patrol guide follows real nearby interaction and living monsters, quick card cannot send a stale request",async()=>{
 const w=initialWorld(),npc=()=>w.npcs.find(n=>n.id==="shi"),g=()=>adventureDailyPatrolGuide(w);let now=100000;
 assert.equal(g(),null);movePlayer(w,npc());adventureAction(w,{operation:"acceptTraining"},now);now=defeat(w,"moss1",now);movePlayer(w,npc());adventureAction(w,{operation:"claimTraining"},now);
 assert.equal(g().target.id,"shi");assert.equal(g().target.radius,3);assert.ok(adventureNear(w.player,g().target,3));
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],s={npc:"shi",pending:false},status={},c=vm.createContext({W:w,ADVENTURE_DAILY_PATROLS,ADVENTURE_ZONES,adventureDailyPatrolView,adventureDailyPatrolForNPC,esc:String,trackedQuest:"off",quickSession:s,quickSessionCurrent:x=>x===s,nearbyLocked:()=>false,$:id=>id==="quickDialog"?{open:true}:status,nearbyResidentView:w=>w.npcs.filter(n=>adventureNear(w.player,n,3)),renderQuickResident(){},act:async(t,data)=>{calls.push({t,data});adventureAction(w,data,now);return true}});
 vm.runInContext(source.slice(source.indexOf("function adventureDailyPatrolDetail("),source.indexOf("// Read-only comparisons",source.indexOf("function adventureDailyPatrolDetail("))),c);
 assert.match(c.quickAdventureDailyPatrolMarkup(w,"shi",true),/接取巡护/);assert.equal(c.quickAdventureDailyPatrolMarkup(w,"qing",true),"");assert.match(c.adventureDailyPatrolPanelHTML(adventureDailyPatrolView(w),false),/地图追踪每日巡护/);
 assert.equal(await c.runQuickAdventureDailyPatrol(s,"acceptDailyPatrol","highland-watch-daily"),false);assert.equal(calls.length,0);
 assert.equal(await c.runQuickAdventureDailyPatrol(s,"acceptDailyPatrol","grove-watch"),true);assert.equal(calls.length,1);assert.match(c.quickAdventureDailyPatrolMarkup(w,"shi",true),/0\/2/);assert.equal(s.pending,false);
 const tracks=[];Object.assign(c,{adventureSelected:"moss1",trackQuest:id=>tracks.push(id),closeQuickResident:()=>tracks.push("close")});assert.match(c.quickAdventureDailyPatrolMarkup(w,"shi",true),/地图追踪每日巡护/);assert.equal(c.runQuickDailyPatrolTrack(s,"reef-watch"),false);assert.deepEqual(tracks,[]);assert.equal(c.runQuickDailyPatrolTrack(s,"grove-watch"),true);assert.deepEqual(tracks,["close","dailyPatrol"]);assert.equal(c.adventureSelected,null);
 assert.equal(g().target.kind,"adventureMonster");assert.notEqual(g().target.id,"moss1");assert.ok(mapLegalRadiusRoute(w.player,g().target,1));
 now=defeat(w,g().target.id,now);assert.equal(g().progress,1);assert.ok(g().target.kind==="adventureMonster");now=defeat(w,g().target.id,now);assert.equal(g().status,"ready");assert.equal(g().target.id,"shi");assert.equal(await c.runQuickAdventureDailyPatrol(s,"claimDailyPatrol","grove-watch"),false);movePlayer(w,npc());assert.match(c.quickAdventureDailyPatrolMarkup(w,"shi",true),/交付巡护证明/);assert.equal(await c.runQuickAdventureDailyPatrol(s,"claimDailyPatrol","grove-watch"),true);assert.equal(calls.length,2);assert.equal(g().target,null);assert.equal(g().status,"complete");assert.match(g().wait.label,/完成/);
});

test("tracked daily patrol map cues match only actual available living species, turn off without state changes, and stay personal",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),rules=readFileSync("src/adventure.js","utf8"),c=vm.createContext({ADVENTURE_ZONES,adventureView,trackedQuest:"off"});
 vm.runInContext(rules.slice(rules.indexOf("function adventureDailyPatrolTarget("),rules.indexOf("function adventureDailyPatrolGuide(")),c);
 vm.runInContext(source.slice(source.indexOf("let adventureMiniWorld="),source.indexOf("function drawAdventureMiniMap(")),c);
 const w=initialWorld(),npc=()=>w.npcs.find(n=>n.id==="shi");let now=100000;const marked=m=>m.markers.filter(m=>m.patrol).map(m=>m.id).sort();
 assert.deepEqual(Array.from(marked(c.currentAdventureMiniMap(w))),[]);
 movePlayer(w,npc());adventureAction(w,{operation:"acceptTraining"},now);now=defeat(w,"moss1",now);movePlayer(w,npc());adventureAction(w,{operation:"claimTraining"},now);
 c.trackedQuest="dailyPatrol";assert.deepEqual(Array.from(marked(c.currentAdventureMiniMap(structuredClone(w)))),[]);
 adventureAction(w,{operation:"acceptDailyPatrol",patrol:"grove-watch"},now);const accepted=structuredClone(w),before=structuredClone(accepted),q=adventureDailyPatrolView(accepted);
 const m=find(accepted,"moss2");assert.ok(c.adventureDailyPatrolTarget(q,m));for(const override of [{alive:false},{available:false},{kind:"fake"},{zone:"fake"},{behavior:"returning"}])assert.equal(c.adventureDailyPatrolTarget(q,{...m,...override}),false);
 assert.deepEqual(Array.from(marked(c.currentAdventureMiniMap(accepted))),["moss2","moss3"]);assert.match(c.currentAdventureMiniMap(accepted).description,/青色外框为巡护目标 2只/);assert.deepEqual(accepted,before);
 c.trackedQuest="off";assert.deepEqual(Array.from(marked(c.currentAdventureMiniMap(accepted))),[]);c.trackedQuest="dailyPatrol";assert.deepEqual(Array.from(marked(c.currentAdventureMiniMap(accepted))),["moss2","moss3"]);
 assert.deepEqual(Array.from(marked(c.currentAdventureMiniMap(initialWorld()))),[]);
 now=defeat(w,"moss2",now);assert.deepEqual(Array.from(marked(c.currentAdventureMiniMap(structuredClone(w)))),["moss3"]);
 now=defeat(w,"moss3",now);assert.equal(adventureDailyPatrolView(w).status,"ready");assert.deepEqual(Array.from(marked(c.currentAdventureMiniMap(structuredClone(w)))),[]);
 movePlayer(w,npc());adventureAction(w,{operation:"claimDailyPatrol",patrol:"grove-watch"},now);assert.deepEqual(Array.from(marked(c.currentAdventureMiniMap(structuredClone(w)))),[]);
});

test("patrol minimap outline is added only to qualifying marker, retaining the normal attack/return state colors",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({});vm.runInContext(source.slice(source.indexOf("function drawAdventureMiniMap("),source.indexOf("function updateAdventureMiniMap(")),c);
 const calls=[],g={save(){},restore(){},fillRect(){},strokeRect(...a){calls.push(["box",this.strokeStyle,...a])},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){calls.push(["fill",this.fillStyle])},stroke(){calls.push(["stroke",this.strokeStyle])}};
 c.drawAdventureMiniMap(g,{zones:[],markers:[{x:53,y:25,state:"active",patrol:true},{x:54,y:26,state:"returning"},{x:58,y:24,state:"idle"}]},272,168,68*32,42*32,32);const boxes=calls.filter(x=>x[0]==="box");assert.equal(boxes.length,1);assert.equal(boxes[0][1],"#8eefd4");assert.ok(Math.abs(boxes[0][2]-209.3)<1e-5);assert.ok(calls.some(x=>x[0]==="fill"&&x[1]==="#ff765e"));assert.ok(calls.some(x=>x[0]==="stroke"&&x[1]==="#b8ebba"));assert.ok(calls.some(x=>x[0]==="fill"&&x[1]==="#f5b658"));
});

test("explicit recurring patrol questions distinguish story certification and report only the player's actual current status",()=>{
 const w=initialWorld(),shi=()=>w.npcs.find(n=>n.id==="shi"),qing=()=>w.npcs.find(n=>n.id==="qing"),ask=(n=shi(),q="每日巡护委托")=>ruleReply(w,n,q);let now=100000;
 assert.match(ask().reply,/先完成砾石/);assert.deepEqual(ask().evidenceIds,[]);
 movePlayer(w,shi());adventureAction(w,{operation:"acceptTraining"},now);now=defeat(w,"moss1",now);movePlayer(w,shi());adventureAction(w,{operation:"claimTraining"},now);
 const before=structuredClone(w);assert.match(ask().reply,/林缘安全巡护.*2只星苔史莱姆.*6星币/);assert.deepEqual(w,before);assert.match(ask(qing()).reply,/砾石负责/);assert.deepEqual(ask(qing()).evidenceIds,[]);
 assert.match(ask(qing(),"暮影林地巡护").reply,/暮影林地|练习铁剑|Lv\.2|等级/);assert.doesNotMatch(ask(shi(),"每日巡逻路线").reply,/每日巡护需要|今天可以向我接取/);
 adventureAction(w,{operation:"acceptDailyPatrol",patrol:"grove-watch"},now);let q=adventureDailyPatrolView(w);assert.match(ask().reply,/0\/2/);assert.deepEqual(ask().evidenceIds,[q.record.acceptedEventId]);assert.ok(shi().memory.some(m=>m.eventId===q.record.acceptedEventId));
 now=defeat(w,"moss2",now);assert.match(ask(shi(),"今日巡护进度").reply,/1\/2/);assert.deepEqual(ask().evidenceIds,[q.record.acceptedEventId]);
 now=defeat(w,"moss3",now);assert.match(ask().reply,/2\/2.*核验后才会发放/);assert.doesNotMatch(ask().reply,/已核验/);const coins=w.player.coins;movePlayer(w,shi());adventureAction(w,{operation:"claimDailyPatrol",patrol:"grove-watch"},now);q=adventureDailyPatrolView(w);assert.match(ask().reply,/发放了6星币.*已经领取/);assert.deepEqual(ask().evidenceIds,[q.record.completionEventId]);assert.equal(w.player.coins,coins+6);assert.deepEqual(ask(qing()).evidenceIds,[]);
 w.minute+=1440;assert.match(ask().reply,/今天可以向我接取/);assert.deepEqual(ask().evidenceIds,[]);
});

test("both public and private explicit patrol chat uses real rule facts even in requested AI mode, without provider calls or cross-player progress",async()=>{
 const env={DB:mkDB(),LLM_OWNER_UID:"dialog-a",LLM_PUBLIC_AI:"true",LLM_PER_USER_CAP:"50",LLM_GLOBAL_CAP:"500",LLM_API_KEY:"test-only",LLM_ENDPOINT:"https://api.siliconflow.cn/v1/chat/completions",LLM_MODEL:"test-model"},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,world="public",body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const action=(uid,w,s,type,data)=>call(uid,w,{revision:s.revision,playerRevision:s.playerRevision,type,...data});
 const walkNPC=(uid,w,s)=>{const n=s.world.npcs.find(n=>n.id==="shi");return action(uid,w,s,"move",{x:n.x,y:n.y})};
 const chat=(uid,w,s)=>action(uid,w,s,"chat",{npc:"shi",message:"每日巡护委托进度",mode:"ai"});
 const oldFetch=globalThis.fetch;let providerCalls=0;globalThis.fetch=async()=>{providerCalls++;throw Error("explicit status must not call provider")};
 try{
  let a=(await call("dialog-a")).j,b=(await call("dialog-b")).j;
  const apply=async(type,data)=>{const r=await action("dialog-a","public",a,type,data);assert.equal(r.status,200,r.j.error);a=r.j;return a};const adv=(operation,data={})=>apply("adventure",{operation,...data});
  const goNPC=async()=>{const n=a.world.npcs.find(n=>n.id==="shi");await apply("move",{x:n.x,y:n.y})};
  const win=async id=>{const m=find(a.world,id,now);await apply("move",{x:m.x,y:m.y});for(let i=0;i<12;i++){now+=600;await adv("strike",{target:id});if(a.adventureEffect?.victory)return}throw Error("fixture did not win")};
  await goNPC();await adv("acceptTraining");await win("moss1");await goNPC();await adv("claimTraining");await adv("acceptDailyPatrol",{patrol:"grove-watch"});await win("moss2");await goNPC();
  const before=structuredClone(adventureView(a.world).dailyPatrolView.record),reply=await chat("dialog-a","public",a);assert.equal(reply.status,200,reply.j.error);a=reply.j;assert.match(a.reply,/1\/2/);assert.deepEqual(adventureView(a.world).dailyPatrolView.record,before);const message=a.world.npcs.find(n=>n.id==="shi").chat.at(-1);assert.equal(message.source,"rule");assert.deepEqual(message.evidenceIds,[before.acceptedEventId]);assert.equal(a.usage,undefined);
  b=(await call("dialog-b")).j;b=(await walkNPC("dialog-b","public",b)).j;const other=await chat("dialog-b","public",b);assert.equal(other.status,200,other.j.error);assert.match(other.j.reply,/先完成砾石/);assert.equal(adventureView(other.j.world).dailyPatrolView,null);assert.ok(!other.j.world.npcs.find(n=>n.id==="shi").chat.at(-1).evidenceIds);
  let privateState=(await call("dialog-a","private")).j;privateState=(await walkNPC("dialog-a","private",privateState)).j;const personal=await chat("dialog-a","private",privateState);assert.equal(personal.status,200,personal.j.error);assert.match(personal.j.reply,/先完成砾石/);assert.equal(adventureView(personal.j.world).dailyPatrolView,null);assert.equal(providerCalls,0);
 }finally{Date.now=origNow;globalThis.fetch=oldFetch}
});

test("anonymous welcome uses current map, residents and wilderness counts without database or model access and keeps the sign-in boundary",async()=>{
 const source=readFileSync("src/map.js","utf8"),context=vm.createContext({});vm.runInContext(source.slice(source.indexOf("const MAP_CONFIG="),source.indexOf("// Original static street-lamp"))+"\nthis.count=Object.keys(MAP_CONFIG.places).length",context);
 const env={DB:{prepare(){throw Error("welcome must not read or create player data")}}};const landing=await route(new Request("https://example.test/"),env);assert.equal(landing.status,200);assert.match(landing.headers.get("cache-control"),/no-store/);const html=await landing.text();
 assert.match(html,new RegExp("探索 "+context.count+" 处地标"));assert.match(html,new RegExp("认识 "+initialWorld().npcs.length+" 位默认居民"));assert.match(html,new RegExp(Object.keys(ADVENTURE_ZONES).length+" 处野外冒险"));assert.doesNotMatch(html,/探索 17 处地点/);assert.match(html,/自由生活.*野外冒险.*AI 居民/s);assert.match(html,/登录后免费游玩.*公共小镇共享.*私人聊天独立.*每日额度/s);assert.match(html,/href="\/signin-with-chatgpt\?return_to=\/" target="_top"/);assert.match(html,/meta name="viewport"/);assert.match(html,/\.start:focus-visible/);assert.match(html,/aria-hidden="true"/);assert.doesNotMatch(html,/<script|https?:\/\/(?!www\.w3\.org\/2000\/svg)/);
 const denied=await route(new Request("https://example.test/api/state"),env);assert.equal(denied.status,401);const auth=await route(new Request("https://example.test/",{headers:{"oai-authenticated-user-id":"fixture"}}),env);assert.equal(auth.status,200);assert.doesNotMatch(await auth.text(),/class="eyebrow">像素生活/);
});

test("market batch sale uses only real surplus and rejects remote, stale, forged and duplicate amounts without touching crafting stock",()=>{
 const w=initialWorld();let now=100000;
 for(const id of ["moss1","moss2","moss3"])now=defeat(w,id,now);
 w.minute+=60;for(const id of ["moss1","moss2"])now=defeat(w,id,now);
 let view=adventureView(w,now),g=view.sellChoices.find(x=>x.id==="mossGel");assert.equal(g.held,5);assert.equal(g.craftNeed,3);assert.equal(g.surplus,2);assert.equal(g.canSellSurplus,false);
 const attempt=q=>adventureAction(w,{operation:"sellSurplus",item:"mossGel",quantity:q,price:999},now);
 let before=structuredClone(w);assert.throws(()=>attempt(2),/集市/);assert.deepEqual(w,before);
 movePlayer(w,{x:29,y:8});view=adventureView(w,now);g=view.sellChoices.find(x=>x.id==="mossGel");assert.equal(g.canSellSurplus,true);
 before=structuredClone(w);for(const q of [1,3,999,"2",undefined,NaN]){assert.throws(()=>attempt(q),/余量/);assert.deepEqual(w,before)}
 const other=initialWorld();assert.match(attempt(2).receipt,/×2，获得 4 星币.*保留/);assert.equal(w.player.coins,before.player.coins+4);assert.equal(adventureState(w).loot.mossGel,3);assert.equal(adventureState(other).loot.mossGel,0);assert.equal(adventureState(w).xp,adventureState(before).xp);assert.deepEqual(w.player.inventory,before.player.inventory);assert.equal(adventureState(JSON.parse(JSON.stringify(w))).loot.mossGel,3);
 const e=w.events.filter(e=>e.eventType==="adventureLootSale");assert.equal(e.length,1);assert.deepEqual([e[0].itemId,e[0].quantity,e[0].coins],["mossGel",2,4]);
 before=structuredClone(w);assert.throws(()=>attempt(2),/余量/);assert.deepEqual(w,before);
 w.player.adventure.loot.mossGel=5;w.player.coins=Number.MAX_SAFE_INTEGER-3;before=structuredClone(w);assert.throws(()=>attempt(2),/余量/);assert.deepEqual(w,before);
});

test("market surplus buttons show the exact quantity and price and reject stale or wrong-world inputs before dispatch",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],w=initialWorld();movePlayer(w,{x:29,y:8});w.player.adventure=adventureState(w);w.player.adventure.loot.mossGel=5;
 const ctx=vm.createContext({W:w,adventureControlNow:()=>100000,adventurePanelOpen:true,adventurePending:null,adventureUILocked:()=>false,adventureContextCurrent:c=>c.epoch===1&&c.mode==="public",adventureView,act:async(type,data)=>{calls.push([type,data]);return true},updateAdventureHUD(){},esc:x=>String(x)});const c={epoch:1,mode:"public",market:true};ctx.adventurePanelContext=c;
 const piece=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b));vm.runInContext(piece("async function runAdventureAction(","async function runAdventureExpeditionEquip(")+piece("function adventurePanelHTML(","function adventurePlayerHUD("),ctx);
 const markup=ctx.adventurePanelHTML(adventureView(w),false,false,true);assert.match(markup,/data-adventure-op="sellSurplus" data-adventure-item="mossGel" data-adventure-quantity="2"/);assert.match(markup,/出售余量 ×2 · \+4币/);assert.match(markup,/未打造装备共需 3 份/);
 assert.equal(await ctx.runAdventureAction(c,"sellSurplus","mossGel",3),false);assert.equal(await ctx.runAdventureAction({...c,mode:"private"},"sellSurplus","mossGel",2),false);assert.equal(calls.length,0);
 assert.equal(await ctx.runAdventureAction(c,"sellSurplus","mossGel",2),true);assert.deepEqual(JSON.parse(JSON.stringify(calls)),[["adventure",{operation:"sellSurplus",item:"mossGel",quantity:2}]]);
 w.player.adventure.loot.mossGel=3;const reserved=ctx.adventurePanelHTML(adventureView(w),false,false,true);assert.doesNotMatch(reserved,/data-adventure-op="sellSurplus"/);assert.match(reserved,/出售将减少打造所需材料/);assert.equal(await ctx.runAdventureAction(c,"sellSurplus","mossGel",2),false);assert.equal(calls.length,1);
});

test("public surplus sale settles once at the displayed amount across concurrent requests and stays private",async()=>{
 const env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,world="public",body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const act=async(uid,state,type,data)=>call(uid,"public",{revision:state.revision,playerRevision:state.playerRevision,type,...data});
 try{
  let a=(await call("batch-seller")).j,b=(await call("batch-other")).j;
  const step=async(type,data)=>{const r=await act("batch-seller",a,type,data);assert.equal(r.status,200,JSON.stringify(r.j));a=r.j;return a};
  const kill=async id=>{const m=adventureView(a.world,now).monsters.find(x=>x.id===id);await step("move",{x:m.x,y:m.y});for(let i=0;i<10;i++){now+=600;await step("adventure",{operation:"strike",target:id});if(!adventureView(a.world,now).monsters.find(x=>x.id===id).alive)return}assert.fail("expected actual defeat")};
  // Three initial gel drops, two further after sufficient real clock advance.
  for(const id of ["moss1","moss2","moss3"])await kill(id);
  for(let i=0;i<2;i++){now+=8000;await step("ruleStep",{})}
  for(const id of ["moss1","moss2"])await kill(id);
  assert.equal(adventureState(a.world).loot.mossGel,5);await step("move",{x:29,y:8});b=(await act("batch-other",b,"move",{x:29,y:8})).j;
  const coins=a.world.player.coins,input={operation:"sellSurplus",item:"mossGel",quantity:2,price:999};
  const wrong=await act("batch-seller",a,"adventure",{...input,quantity:3});assert.notEqual(wrong.status,200);
  a=(await call("batch-seller")).j;
  const attempts=await Promise.all([act("batch-seller",a,"adventure",input),act("batch-seller",a,"adventure",input)]);assert.deepEqual(attempts.map(r=>r.status).sort(),[200,409]);a=attempts.find(r=>r.status===200).j;
  assert.equal(a.world.player.coins,coins+4);assert.equal(adventureState(a.world).loot.mossGel,3);assert.equal(a.model.used,0);
  assert.notEqual((await act("batch-other",b,"adventure",input)).status,200);assert.equal((await call("batch-other")).j.world.player.coins,30);assert.equal((await call("batch-seller","private")).j.world.player.coins,30);
 }finally{Date.now=origNow}
});

test("actual spare monster drops enter the workshop, then become a sample only after the artisan truly completes a later full work session",()=>{
 let w=initialWorld(),now=100000;for(const id of ["moss1","moss2","moss3"])now=defeat(w,id,now);
 const ask=()=>workshopMaterialView(w).entries.find(e=>e.item==="mossGel"),deposit=()=>workshopMaterialAction(w,{operation:"deposit",item:"mossGel",quantity:1});
 assert.equal(ask().held,3);assert.equal(ask().surplus,0);movePlayer(w,{x:36,y:8});let before=structuredClone(w);assert.throws(deposit,/余量|多余/);assert.deepEqual(w,before);
 w.minute+=60;now=defeat(w,"moss1",now);before=structuredClone(w);assert.throws(deposit,/工坊/);assert.deepEqual(w,before);
 movePlayer(w,{x:36,y:8});assert.equal(ask().surplus,1);const coins=w.player.coins;
 const msg=deposit();assert.match(msg,/等待砾石下一次完整/);assert.equal(w.player.coins,coins+4);assert.equal(ask().held,3);assert.equal(ask().status,"waiting");assert.equal(ask().contributed,true);assert.equal(workshopMaterialView(w).complete,0);
 const at=ask().record.at;before=structuredClone(w);assert.throws(deposit,/工坊/);assert.deepEqual(w,before);
 advanceLife(w);assert.equal(ask().status,"waiting");
 for(let i=0;i<7*48&&ask().status==="waiting";i++)advanceLife(w);
 assert.equal(ask().status,"complete");assert.equal(ask().contributed,true);const r=ask().record;assert.ok(r.completedAt-60>=at);const event=w.events.find(e=>e.id===r.completedId);assert.equal(event.eventType,"workshopMaterialSampled");assert.deepEqual(event.evidenceIds,[r.depositId,r.workId]);assert.equal(w.npcs.find(n=>n.id==="shi").memory.find(m=>m.eventId===r.completedId).type,"workshopMaterial");
 assert.equal(w.player.coins,coins+4);assert.equal(ask().held,3);w=JSON.parse(JSON.stringify(w));w.events=[];assert.equal(ask().status,"complete");assert.equal(ask().contributed,true);assert.equal(workshopMaterialView(initialWorld()).complete,0);
});

test("public workshop deposits are a real two-row transaction, two competing travelers retain their own loot and proof, and completed sample is anonymous",async()=>{
 const env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,world="public",body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const owners=["sample-traveler-a","sample-traveler-b"],state={};
 const refresh=async uid=>{const r=await call(uid);assert.equal(r.status,200);state[uid]=r.j;return r.j};
 const act=async(uid,type,data,s=state[uid])=>call(uid,"public",{revision:s.revision,playerRevision:s.playerRevision,type,...data});
 const step=async(uid,type,data)=>{const r=await act(uid,type,data);assert.equal(r.status,200,JSON.stringify(r.j));state[uid]=r.j;return r.j};
 const kill=async(uid,id)=>{const m=adventureView(state[uid].world,now).monsters.find(x=>x.id===id);await step(uid,"move",{x:m.x,y:m.y});for(let i=0;i<10;i++){now+=600;await step(uid,"adventure",{operation:"strike",target:id});if(!adventureView(state[uid].world,now).monsters.find(x=>x.id===id).alive)return}assert.fail("expected actual defeat")};
 try{
  for(const uid of owners){await refresh(uid);for(const id of ["moss1","moss2","moss3"])await kill(uid,id);for(let i=0;i<2;i++){now+=8000;await step(uid,"ruleStep",{})}await kill(uid,"moss1");assert.equal(adventureState(state[uid].world).loot.mossGel,4);await step(uid,"move",{x:36,y:8})}
  for(const uid of owners)await refresh(uid);
  const before=Object.fromEntries(owners.map(uid=>[uid,state[uid].world.player.coins])),input={operation:"deposit",item:"mossGel",quantity:1,reward:999};
  const bad=await act(owners[0],"workshopMaterial",{...input,quantity:99});assert.notEqual(bad.status,200);await refresh(owners[0]);
  const attempts=await Promise.all(owners.map(uid=>act(uid,"workshopMaterial",input)));assert.deepEqual(attempts.map(r=>r.status).sort(),[200,409]);
  const winner=owners[attempts.findIndex(r=>r.status===200)],loser=owners.find(uid=>uid!==winner);
  for(const uid of owners){const r=await refresh(uid),v=workshopMaterialView(r.world).entries.find(e=>e.item==="mossGel");assert.equal(v.status,"waiting");assert.equal(v.contributed,uid===winner);assert.equal(r.world.player.coins,before[uid]+(uid===winner?4:0));assert.equal(adventureState(r.world).loot.mossGel,uid===winner?3:4);assert.equal(r.model.used,0);assert.deepEqual(Object.keys(r.world.workshopMaterialRecords.mossGel).sort(),["at","depositId","item"]);if(uid===loser)assert.equal(r.world.player.workshopMaterialReceipts,undefined)}
  assert.notEqual((await act(loser,"workshopMaterial",input)).status,200);
  for(let i=0;i<7*48&&workshopMaterialView(state[winner].world).pending;i++){now+=8000;await step(winner,"ruleStep",{})}
  for(const uid of owners){const r=await refresh(uid),v=workshopMaterialView(r.world).entries.find(e=>e.item==="mossGel");assert.equal(v.status,"complete");assert.equal(v.contributed,uid===winner);assert.deepEqual(Object.keys(r.world.workshopMaterialRecords.mossGel).sort(),["at","completedAt","completedId","depositId","item","workId"]);assert.equal(r.world.events.filter(e=>e.eventType==="workshopMaterialSampled").length,1);assert.equal(r.model.used,0)}
  const r=await refresh(loser),shi=r.world.npcs.find(n=>n.id==="shi");await step(loser,"move",{x:shi.x,y:shi.y});const response=await step(loser,"chat",{npc:"shi",mode:"ai",message:"工坊试片进度？"});assert.match(response.reply,/已制作 1\/5/);assert.doesNotMatch(response.reply,/你提供了材料/);assert.equal(response.model.used,0);
  const isolated=await call(winner,"private");assert.equal(workshopMaterialView(isolated.j.world).complete,0);assert.equal(isolated.j.world.player.coins,30);
 }finally{Date.now=origNow}
});

test("workshop shelf art draws distinct pending and complete phases, no fake sample, and local dispatch checks exact current context",async()=>{
 const w=initialWorld(),source=readFileSync("src/adventure-client.js","utf8"),calls=[];movePlayer(w,{x:36,y:8});w.player.adventure=adventureState(w);w.player.adventure.loot.mossGel=4;
 const ctx=vm.createContext({W:w,WORKSHOP_MATERIAL_SAMPLES:{mossGel:1,wing:1,shard:1,windCore:1,mirrorPearl:1},ADVENTURE_ZONES,mapLegalRadiusRoute,workshopMaterialRecords,workshopMaterialView,adventureUILocked:()=>false,adventurePanelOpen:true,adventurePending:null,adventureContextCurrent:c=>c.epoch===1&&c.mode==="public",adventurePanelContext:null,esc:x=>String(x),act:async(type,data)=>{calls.push([type,data]);return true},updateAdventureHUD(){}});
 const c={epoch:1,mode:"public",workshop:true,sample:true};ctx.adventurePanelContext=c;vm.runInContext(source.slice(source.indexOf("function workshopMaterialShelfModel("),source.indexOf("function adventurePanelHTML(")),ctx);
 const empty=ctx.workshopMaterialShelfModel(w);assert.equal(empty.complete,0);assert.equal(ctx.workshopMaterialShelfRects(empty).filter(x=>x.kind==="sample").length,0);
 const html=ctx.workshopMaterialHTML(w,adventureView(w),false);assert.match(html,/工坊试片 · 0\/5/);assert.match(html,/data-workshop-material="mossGel"  aria-label="交付 星苔凝胶 一份，获得 4 星币"/);
 assert.equal(await ctx.runWorkshopMaterial({...c,mode:"private"},"mossGel"),false);assert.equal(await ctx.runWorkshopMaterial(c,"wing"),false);assert.equal(calls.length,0);assert.equal(await ctx.runWorkshopMaterial(c,"mossGel"),true);assert.deepEqual(JSON.parse(JSON.stringify(calls)),[["workshopMaterial",{operation:"deposit",item:"mossGel",quantity:1}]]);
 workshopMaterialAction(w,{operation:"deposit",item:"mossGel",quantity:1});const waiting=ctx.workshopMaterialShelfModel(w),rects=ctx.workshopMaterialShelfRects(waiting);assert.equal(waiting.pending,true);assert.equal(rects.filter(x=>x.kind==="sample").length,0);assert.equal(rects.filter(x=>x.kind==="pending").length,2);assert.equal(await ctx.runWorkshopMaterial(c,"mossGel"),false);assert.equal(calls.length,1);
 assert.ok(rects.every(r=>r.x>=0&&r.y>=0&&r.x+r.w<=54&&r.y+r.h<=26));assert.match(ctx.workshopMaterialHTML(w,adventureView(w),false),/等待砾石完成下一次完整1小时实际工作/);
 const real=ruleReply(w,w.npcs.find(n=>n.id==="shi"),"工坊试片进度");assert.match(real.reply,/尚未制作/);assert.match(real.reply,/你交付的/);assert.deepEqual(real.evidenceIds,[]);
 for(let i=0;i<7*48&&workshopMaterialView(w).pending;i++)advanceLife(w);
 const done=ctx.workshopMaterialShelfModel(w);assert.equal(done.complete,1);assert.equal(done.pending,false);assert.ok(ctx.workshopMaterialShelfRects(done).some(r=>r.kind==="sample"));assert.match(ruleReply(w,w.npcs.find(n=>n.id==="shi"),"工坊试片进度").reply,/你提供了材料/);
 const invalid=structuredClone(w);invalid.workshopMaterialRecords.mossGel.completedId=invalid.seq+1;assert.equal(workshopMaterialRecords(invalid).invalid,true);assert.equal(workshopMaterialView(invalid).entries.some(e=>e.canDeposit),false);
});

test("moon keeper commits old round warning then a real second-phase cross with legal diagonal escape and hit",()=>{
 const w=initialWorld();w.player.adventure={...adventureState(w),xp:1093,hp:90,owned:["woodSword","cloth","mirrorBlade","mirrorArmor"],gear:{weapon:"mirrorBlade",armor:"mirrorArmor"}};
 const id="moonKeeper",boss=()=>find(w,id,now);let now=100000;const goNorth=()=>movePlayer(w,{x:boss().x,y:boss().y-1});goNorth();
 let a=strike(w,id,now);assert.ok(a.adventureEffect.damage>0);let first=structuredClone(adventureState(w).wildThreat);assert.equal(first.cross,undefined);assert.equal(first.nextAt-first.lastAt,2800);
 while(boss().currentHP*2>boss().hp){now+=600;a=strike(w,id,now);assert.ok(!a.adventureEffect.victory)}
 assert.deepEqual(adventureState(w).wildThreat,first);assert.equal(adventureThreatTiles(boss(),first).some(c=>c.x===boss().x+1&&c.y===boss().y-1),true);
 now=first.nextAt;const firstHit=adventureAction(w,{operation:"pulse"},now);assert.ok(firstHit.adventureThreatEffect.damage>0);
 now=adventureState(w).wildThreat.nextAt;adventureAction(w,{operation:"pulse"},now);const cross=structuredClone(adventureState(w).wildThreat);assert.equal(cross.cross,true);assert.equal(cross.nextAt-cross.lastAt,2400);
 const m=boss(),diagonal={x:m.x+1,y:m.y-1};assert.equal(adventureThreatTiles(m,cross).some(c=>c.x===diagonal.x&&c.y===diagonal.y),false);assert.equal(adventureThreatHits(w.player,m,m,cross),true);
 assert.ok(adventureThreatTiles(m,cross).every(c=>c.x===m.x||c.y===m.y));const old=structuredClone(w);old.player.adventure.wildThreat.cross=false;assert.equal(adventureState(old).wildThreat,undefined);assert.deepEqual(adventureState(JSON.parse(JSON.stringify(w))).wildThreat,cross);
 movePlayer(w,diagonal);assert.deepEqual(adventureState(w).wildThreat,cross);assert.equal(boss().dangerNear,false);const hp=adventureState(w).hp;
 now=cross.nextAt;const miss=adventureAction(w,{operation:"pulse"},now);assert.match(miss.receipt,/月潮十字浪.*未受到伤害/);assert.equal(adventureState(w).hp,hp);assert.equal(miss.adventureThreatEffect,undefined);
 now=adventureState(w).wildThreat.nextAt;goNorth();adventureAction(w,{operation:"pulse"},now);const next=adventureState(w).wildThreat;assert.equal(next.cross,true);assert.equal(adventureThreatHits(w.player,boss(),boss(),next),true);now=next.nextAt;const hit=adventureAction(w,{operation:"pulse"},now);assert.ok(hit.adventureThreatEffect.damage>0);assert.ok(adventureState(w).hp<hp);
});

test("local harbor break entry preserves fishing priority, is read only and refuses distant locations",()=>{
 const w=initialWorld(),src=readFileSync("src/client.js","utf8");const c=vm.createContext({harborBreakView,harborCatchView,mapRoute:pathTo,sites:{harbor:{x:17,y:25}},matchMedia:()=>({matches:true})});
 vm.runInContext(src.slice(src.indexOf("function harborBreakRows("),src.indexOf("function openHarborBreak(")),c);
 const fish={kind:"service",id:"fish-bay",entry:"fish:bay"},station={kind:"service",id:"station",entry:"adventure:station"},landmark={id:"harbor",kind:"landmark"};
 assert.deepEqual(Array.from(c.harborBreakRows(w,[landmark]),r=>r.id),["harbor"]);
 movePlayer(w,{x:17,y:25});const before=JSON.stringify(w);assert.deepEqual(Array.from(c.harborBreakRows(w,[fish,landmark]),r=>r.id),["fish-bay","harbor-break","harbor"]);assert.equal(c.harborBreakRows(w,[fish,landmark])[1].status,"可开放");assert.equal(JSON.stringify(w),before);assert.deepEqual(Array.from(c.harborBreakRows(w,[station,fish,landmark]),r=>r.id),["station","harbor-break","fish-bay"]);
 harborBreakOpenAction(w,{operation:"open"});assert.equal(c.harborBreakRows(w,[landmark])[0].status,"已开放");
 movePlayer(w,{x:12,y:10});assert.deepEqual(Array.from(c.harborBreakRows(w,[landmark]),r=>r.id),["harbor"]);
});

test("workshop tab navigation is local, resets scroll and rejects stale or distant contexts",async()=>{
 const src=readFileSync("src/adventure-client.js","utf8"),panel={scrollTop:700},close={focus(){this.focused=true}},ctx=vm.createContext({W:{},worldEpoch:1,worldMode:"private",adventurePanelOpen:true,adventurePanelContext:null,near:true,busy:false,heldKeys:new Set(),keyPosition:null,mapView:"follow",adventureContextCurrent:c=>c?.epoch===1&&c.mode==="private",adventureUILocked:()=>false,adventureView:()=>({nearWorkshop:ctx.near}),adventureControlNow:()=>100,playerTraveling:()=>false,gameShellActive:()=>true,closeGameFarm(){},closeGameFish(){},closeGameCook(){},closeGameDrawer(){},updateAdventureHUD(){},$:id=>id==="gameAdventurePanel"?panel:id==="adventureClose"?close:{open:false}});
 vm.runInContext(src.slice(src.indexOf("function openAdventurePanel("),src.indexOf("function focusAdventureMonster("))+src.slice(src.indexOf("async function adventureTravel("),src.indexOf(" const v=adventureView(W,adventureControlNow()),monsters=",src.indexOf("async function adventureTravel(")))+"}",ctx);
 const c={epoch:1,mode:"private",workshop:true,sample:true};ctx.adventurePanelContext=c;
 assert.equal(await ctx.adventureTravel(c,"workshop-gear"),true);assert.equal(panel.scrollTop,0);assert.equal(close.focused,true);assert.equal(ctx.adventurePanelContext.sample,false);
 panel.scrollTop=300;assert.equal(await ctx.adventureTravel(c,"workshop-samples"),false);assert.equal(panel.scrollTop,300);
 assert.equal(await ctx.adventureTravel(ctx.adventurePanelContext,"workshop-samples"),true);assert.equal(panel.scrollTop,0);assert.equal(ctx.adventurePanelContext.sample,true);
 ctx.near=false;assert.equal(await ctx.adventureTravel(ctx.adventurePanelContext,"workshop-gear"),false);assert.equal(ctx.adventurePanelContext.sample,true);
});

test("workshop samples prioritize real actionable surplus, pending work and own completion without mutating state",()=>{
 const w=initialWorld(),src=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({workshopMaterialView,workshopMaterialSourceHTML:()=>"",esc:String});
 vm.runInContext(src.slice(src.indexOf("function workshopMaterialHTML("),src.indexOf("async function runWorkshopMaterial(")),c);
 movePlayer(w,{x:36,y:8});w.player.adventure=adventureState(w);w.player.adventure.loot.mossGel=4;w.player.adventure.loot.mirrorPearl=6;
 const rowIds=()=>[...c.workshopMaterialHTML(w,adventureView(w),false).matchAll(/data-workshop-sample="([^"]+)"/g)].map(x=>x[1]);
 const before=JSON.stringify(w);assert.deepEqual(rowIds().slice(0,2),["mirrorPearl","mossGel"]);assert.equal(JSON.stringify(w),before);
 workshopMaterialAction(w,{operation:"deposit",item:"mirrorPearl",quantity:1});assert.equal(rowIds()[0],"mirrorPearl");assert.equal(workshopMaterialView(w).pending,"mirrorPearl");
 for(let i=0;i<7*48&&workshopMaterialView(w).pending;i++)advanceLife(w);
 assert.equal(workshopMaterialView(w).pending,null);assert.deepEqual(rowIds().slice(0,2),["mossGel","mirrorPearl"]);assert.equal(workshopMaterialView(w).entries.find(e=>e.item==="mirrorPearl").status,"complete");
});

test("workshop sample sourcing points to actual live eligible drops without selling crafting reserve or issuing stale movement",async()=>{
 const w=initialWorld(),source=readFileSync("src/adventure-client.js","utf8"),calls=[];movePlayer(w,{x:36,y:8});
 const ctx=vm.createContext({W:w,ADVENTURE_ZONES,mapLegalRadiusRoute,workshopMaterialView,adventureView,adventureControlNow:()=>100000,adventureUILocked:()=>false,adventurePanelOpen:true,adventureContextCurrent:c=>c.epoch===1&&c.mode==="public",adventurePanelContext:null,esc:x=>String(x),adventureTravel:async(c,id)=>{calls.push(id);return true}});
 const c={epoch:1,mode:"public",workshop:true,sample:true};ctx.adventurePanelContext=c;vm.runInContext(source.slice(source.indexOf("function workshopMaterialSource("),source.indexOf("function workshopMaterialHTML(")),ctx);
 let v=adventureView(w),g=ctx.workshopMaterialSource(w,v,"mossGel");assert.equal(g.missing,4);assert.equal(g.status,"ready");assert.ok(v.monsters.some(m=>m.id===g.id&&m.loot==="mossGel"&&m.available));assert.equal(ctx.workshopMaterialSource(w,v,"windCore").status,"locked");
 assert.equal(await ctx.runWorkshopMaterialSource(c,"mossGel","bat1"),false);assert.equal(await ctx.runWorkshopMaterialSource({...c,sample:false},"mossGel",g.id),false);assert.equal(await ctx.runWorkshopMaterialSource(c,"mossGel",g.id),true);assert.deepEqual(calls,[g.id]);
 w.player.adventure=adventureState(w);w.player.adventure.loot.mossGel=4;assert.equal(ctx.workshopMaterialSource(w,adventureView(w),"mossGel"),null);assert.equal(await ctx.runWorkshopMaterialSource(c,"mossGel",g.id),false);assert.deepEqual(calls,[g.id]);
 workshopMaterialAction(w,{operation:"deposit",item:"mossGel",quantity:1});assert.equal(ctx.workshopMaterialSource(w,adventureView(w),"windCore"),null);assert.equal(await ctx.runWorkshopMaterialSource(c,"mossGel",g.id),false);
});

test("four workshop samples can be completed by a real beginning-to-highland traveler through earned loot, normal gear and resident work",()=>{
 const w=initialWorld();let now=100000;const workshop=()=>movePlayer(w,{x:36,y:8});
 const rest=()=>{movePlayer(w,{x:12,y:10});if(adventureView(w,now).hp<adventureView(w,now).maxHP)adventureAction(w,{operation:"rest"},now)};
 const defeatOne=id=>{rest();for(let i=0;i<3&&!find(w,id,now).alive;i++)advanceLife(w);now=defeat(w,id,now+600)};
 const buyEquip=(op,id)=>{workshop();adventureAction(w,{operation:op,item:id},now);adventureAction(w,{operation:"equip",item:id},now)};
 const submit=item=>{workshop();const v=workshopMaterialView(w).entries.find(e=>e.item===item);assert.ok(v.canDeposit,JSON.stringify(v));const before=adventureState(w).loot[item],coins=w.player.coins;workshopMaterialAction(w,{operation:"deposit",item,quantity:1});assert.equal(adventureState(w).loot[item],before-1);assert.ok(adventureState(w).loot[item]>=v.reserve);assert.equal(w.player.coins,coins+v.reward);const deposited=workshopMaterialView(w).entries.find(e=>e.item===item);assert.equal(deposited.status,"waiting");
  for(let i=0;i<7*48&&workshopMaterialView(w).pending;i++)advanceLife(w);
  const actual=workshopMaterialView(w).entries.find(e=>e.item===item);assert.equal(actual.status,"complete");assert.ok(actual.record.completedAt>=actual.record.at+60);assert.equal(actual.contributed,true);
 };
 buyEquip("buy","ironSword");buyEquip("buy","leather");
 for(const id of ["moss1","moss2","moss3","moss1"])defeatOne(id);submit("mossGel");assert.equal(adventureView(w).level,2);
 for(const id of ["bat1","bat2","bat1"])defeatOne(id);submit("wing");buyEquip("forge","forestBlade");assert.ok(adventureView(w).level>=3);
 for(const id of ["crab1","crab2"])defeatOne(id);buyEquip("forge","crystalArmor");for(const id of ["crab1","crab2","crab1","crab2","crab1"])defeatOne(id);submit("shard");assert.ok(adventureView(w).level>=5);
 for(const id of ["fox1","fox2","fox1","fox2","fox1","fox2"])defeatOne(id);submit("windCore");assert.ok(adventureView(w).level>=6);
 const v=workshopMaterialView(w);assert.equal(v.complete,4);assert.equal(v.pending,null);assert.equal(v.total,5);const finished=v.entries.filter(e=>e.status==="complete");assert.ok(finished.every(e=>e.contributed&&!e.canDeposit));assert.equal(new Set(finished.map(e=>e.record.workId)).size,4);assert.equal(new Set(finished.map(e=>e.record.completedId)).size,4);assert.equal(v.entries.find(e=>e.item==="mirrorPearl").status,"available");assert.equal(w.npcs.find(n=>n.id==="shi").memory.filter(m=>m.type==="workshopMaterial").length,4);assert.match(ruleReply(w,w.npcs.find(n=>n.id==="shi"),"工坊试片进度").reply,/已制作 4\/5/);assert.equal(adventureState(w).gear.weapon,"forestBlade");assert.equal(adventureState(w).gear.armor,"crystalArmor");
 const saved=JSON.parse(JSON.stringify(w));saved.events=[];assert.equal(workshopMaterialView(saved).complete,4);
});

test("artisan naturally shares a completed sample only once with an actual nearby resident, whose later reply distinguishes hearsay from making or visiting",()=>{
 const w=initialWorld();let now=100000;for(const id of ["moss1","moss2","moss3"])now=defeat(w,id,now);w.minute+=60;now=defeat(w,"moss1",now);movePlayer(w,{x:36,y:8});workshopMaterialAction(w,{operation:"deposit",item:"mossGel",quantity:1});
 assert.equal(workshopMaterialShares(w).length,0);let heard;
 for(let i=0;i<14*48&&!heard;i++){advanceLife(w);heard=workshopMaterialShares(w).find(r=>r.item==="mossGel")}
 assert.ok(heard,"expected a genuine naturally opened and spoken exchange within 14 game days");const sample=workshopMaterialView(w).entries[0].record;
 assert.equal(heard.sampleId,sample.completedId);assert.ok(heard.eventId>sample.completedId);assert.ok(heard.at>=sample.completedAt);const e=w.events.find(e=>e.id===heard.eventId);assert.equal(e.kind,"social");assert.equal(e.source,"rule");assert.equal(e.dialogue[0].id,"shi");assert.equal(e.dialogue[1].id,heard.listenerId);assert.match(e.dialogue[0].text,/制作了《星苔润滑试片》/);assert.match(e.dialogue[1].text,/听你分享/);assert.equal(e.evidenceSnapshots[0].eventId,sample.completedId);
 const listener=w.npcs.find(n=>n.id===heard.listenerId),answer=ruleReply(w,listener,"工坊试片进度？");assert.match(answer.reply,/砾石曾亲口告诉我/);assert.match(answer.reply,/并不是自己制作或亲眼观赏过/);assert.deepEqual(answer.evidenceIds,[heard.eventId]);
 const unrelated=w.npcs.find(n=>n.id!=="shi"&&n.id!==heard.listenerId);assert.doesNotMatch(ruleReply(w,unrelated,"工坊试片进度？").reply,/曾亲口告诉我/);assert.equal(listener.memory.filter(m=>m.type==="workshopMaterial").length,0);
 for(let i=0;i<7*48;i++)advanceLife(w);assert.equal(workshopMaterialShares(w).filter(r=>r.item==="mossGel").length,1);const restored=JSON.parse(JSON.stringify(w));restored.events=[];assert.equal(workshopMaterialShares(restored).length,1);
});

test("brief mobile pointer and native button presses share the exact keyboard tap window, settle once, and discard cancelled or stale gestures",()=>{
 const {c,calls,map}=combatPhysicalHarness(),source=readFileSync("src/adventure-client.js","utf8"),handlers={},button={addEventListener:(k,fn)=>handlers[k]=fn,setPointerCapture(){},closest:sel=>sel.includes("#gameCombat")?button:{tagName:"BUTTON"}};
 Object.assign(c,{adventureHeldAttack:null,hidden:false,$:id=>id==="combatPrimary"?button:{hidden:c.hidden,open:false},adventureFreeAttack:()=>{assert.fail("a released press must not repeat")}});
 vm.runInContext(source.slice(source.indexOf("function releaseAdventurePointer("),source.indexOf("function wireAdventure(){")),c);c.wireAdventureAttackButton(button);
 const pointerId=1,p={button:0,pointerId,preventDefault(){}};
 c.cooldownUntil=1200;handlers.pointerdown(p);assert.ok(c.adventureKeyboardTap?.buttonInput);assert.equal(c.adventureKeyboardTap.expires,1300);assert.equal(calls.length,0);
 handlers.pointerup(p);handlers.lostpointercapture(p);assert.equal(c.adventureHeldAttack,null);assert.ok(c.adventureKeyboardTap);c.now=1199;c.adventureKeyboardAttackTick();assert.equal(calls.length,0);c.now=1200;c.adventureKeyboardAttackTick();assert.equal(calls.length,1);assert.equal(calls[0].repeat,false);c.adventureHeldAttackTick();c.adventureKeyboardAttackTick();assert.equal(calls.length,1);
 c.now=1250;handlers.pointerdown(p);handlers.pointerup(p);c.now=1800;c.adventureKeyboardAttackTick();assert.equal(calls.length,1);assert.equal(c.adventureKeyboardTap,null);
 c.now=1900;c.cooldownUntil=2000;handlers.pointerdown(p);handlers.pointercancel(p);c.now=2000;c.adventureKeyboardAttackTick();assert.equal(calls.length,1);
 c.now=2100;c.cooldownUntil=2200;handlers.pointerdown(p);handlers.lostpointercapture(p);c.now=2200;c.adventureKeyboardAttackTick();assert.equal(calls.length,1);
 c.now=2300;c.cooldownUntil=2400;handlers.pointerdown(p);handlers.pointerup(p);c.adventureSelected="moss2";c.now=2400;c.adventureKeyboardAttackTick();assert.equal(calls.length,1);
 c.adventureSelected=null;c.now=2500;c.cooldownUntil=2600;handlers.pointerdown(p);handlers.pointerup(p);c.worldMode="public";c.now=2600;c.adventureKeyboardAttackTick();assert.equal(calls.length,1);
 c.now=2700;c.cooldownUntil=2800;c.document.activeElement=button;assert.equal(c.adventureButtonAttackTap(),true);c.now=2800;c.adventureKeyboardAttackTick();assert.equal(calls.length,2);assert.equal(calls[1].repeat,false);
 c.now=2900;c.cooldownUntil=3000;c.document.activeElement=map;handlers.pointerdown(p);handlers.pointerup(p);c.hidden=true;c.now=3000;c.adventureKeyboardAttackTick();assert.equal(calls.length,2);assert.equal(c.adventureKeyboardTap,null);
});

test("normal pointer release drops only undelivered held repeats, whereas cancelled pointer releases clear explicit queued actions too",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({adventureHeldAttack:{pointerId:3},adventureKeyboardTap:{buttonInput:true,pointerId:3},adventureStrideAttack:{pointerId:3,pointerHold:true},adventureQueuedStrike:{pointerId:3,pointerHold:false}});
 vm.runInContext(source.slice(source.indexOf("function releaseAdventurePointer("),source.indexOf("function wireAdventureAttackButton(")),c);
 c.releaseAdventurePointer(9,false);assert.ok(c.adventureHeldAttack);c.releaseAdventurePointer(3,false);assert.equal(c.adventureHeldAttack,null);assert.ok(c.adventureKeyboardTap);assert.equal(c.adventureStrideAttack,null);assert.ok(c.adventureQueuedStrike);c.releaseAdventurePointer(3,true);assert.ok(c.adventureQueuedStrike); // auto lost-capture after ordinary up is harmless
 c.adventureHeldAttack={pointerId:3};c.adventureStrideAttack={pointerId:3,pointerHold:false};c.releaseAdventurePointer(3,true);assert.equal(c.adventureHeldAttack,null);assert.equal(c.adventureStrideAttack,null);assert.equal(c.adventureQueuedStrike,null);assert.equal(c.adventureKeyboardTap,null);
});

test("free K uses facing while L uses the real threat; neither changes manual lock, and pending skill cancels on explicit target change",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],messages=[],east={id:"moss1",x:54,y:26,zone:"grove",available:true,alive:true,near:true,eligible:true,powerEligible:true,guardEligible:false},west={id:"moss2",x:52,y:26,zone:"grove",available:true,alive:true,near:true,eligible:true,powerEligible:true,guardEligible:true};
 const c=vm.createContext({W:{player:{x:53,y:26}},worldEpoch:1,worldMode:"public",adventurePanelOpen:false,adventurePulseInFlight:false,adventureQueuedStrike:null,adventureStrideAttack:null,adventureStrideCommit:false,adventureSelected:null,adventureKeyboardTap:null,adventurePending:null,adventureFreeSwing:null,heldKeys:new Map(),keyPosition:null,keyboardSending:false,renderPos:{player:{pose:{facing:"east"}}},performance:{now:()=>c.now},now:1000,document:{hidden:false},adventureControlNow:()=>100000,adventureContextCurrent:x=>x?.epoch===1&&x?.mode==="public",adventureUILocked:()=>false,adventureView:()=>c.v,v:{monsters:[east,west],zone:{id:"grove"},wildThreat:{id:west.id},cooldown:0,focus:3,level:2},adventureTargetModel:(w,v,id)=>v.monsters.find(m=>m.id===(id||v.wildThreat.id)),adventureDistance:(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y),runAdventureAction:async(ctx,op,id)=>{calls.push([op,id,ctx.skillLock]);return true},show:x=>messages.push(x),updateAdventureHUD(){}});
 vm.runInContext(source.slice(source.indexOf("function adventureKeyboardTarget("),source.indexOf("function adventureNativeFocus(")),c);
 assert.equal(c.adventureKeyboardTarget(c.W,c.v,null,"powerStrike").id,east.id);assert.equal(c.adventureKeyboardTarget(c.W,c.v,null,"guardStrike").id,west.id);
 assert.equal(await c.adventureKeyboardAction("powerStrike"),true);assert.equal(c.adventureSelected,null);assert.equal(await c.adventureKeyboardAction("guardStrike"),true);assert.equal(c.adventureSelected,null);
 assert.deepEqual(calls,[["powerStrike",east.id,null],["guardStrike",west.id,null]]);
 c.adventureSelected=east.id;assert.equal(await c.adventureKeyboardAction("guardStrike"),false);assert.match(messages.at(-1),/预警/);assert.equal(c.adventureSelected,east.id);
 const ctx={epoch:1,mode:"public"};assert.equal(await c.requestAdventureInput(ctx,"powerStrike",west.id),false);assert.equal(await c.adventureKeyboardAction("powerStrike"),true);assert.equal(c.adventureSelected,east.id);assert.deepEqual(calls.at(-1),["powerStrike",east.id,east.id]);
 c.adventureSelected=null;c.heldKeys.set("d",[1,0]);c.keyPosition={x:54,y:26};c.keyboardSending=true;assert.equal(await c.adventureKeyboardAction("powerStrike"),true);assert.equal(c.adventureSelected,null);assert.equal(c.adventureStrideAttack.skillLock,null);assert.equal(c.adventureStrideAttack.id,east.id);c.adventureSelected=west.id;c.keyPosition=null;c.keyboardSending=false;await c.finishAdventureStride();assert.equal(calls.length,3);assert.equal(c.adventureSelected,west.id);
 c.heldKeys.clear();c.adventureSelected=null;c.adventurePulseInFlight=true;assert.equal(await c.adventureKeyboardAction("guardStrike"),true);const queued=c.adventureQueuedStrike;c.adventureSelected=east.id;c.adventurePulseInFlight=false;c.adventureQueuedStrike=null;assert.equal(await c.requestAdventureInput(queued,queued.op,queued.id),false);assert.equal(calls.length,3);
 c.adventureSelected=null;c.heldKeys.set("d",[1,0]);c.keyPosition={x:54,y:26};c.keyboardSending=true;assert.equal(await c.adventureKeyboardAction("powerStrike"),true);c.keyPosition=null;c.keyboardSending=false;east.near=false;east.powerEligible=false;await c.finishAdventureStride();assert.equal(calls.length,3);assert.equal(c.adventureSelected,null);assert.match(messages.at(-1),/移动到相邻格/);
});

test("persistent HP danger uses actual adjacent enemy windup and genuine guard mitigation, without inventing or settling a hit",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({adventureThreatRadius,adventureRuneCaster,ADVENTURE_PULSE_GAP_MS:5000,ADVENTURE_GUARD_WINDOW_MS:900});vm.runInContext(source.slice(source.indexOf("function adventureHealthRisk("),source.indexOf("function adventurePlayerHUD(")),c);
 const w=initialWorld();w.player.adventure={xp:24,hp:3,focus:1,potions:1};go(w,"moss1");adventureAction(w,{operation:"pulse"},100000);let v=adventureView(w,100000);const before=structuredClone(w),danger=c.adventureHealthRisk(v,100000);
 assert.equal(danger.severity,"lethal");assert.equal(danger.label,"致命风险");assert.match(danger.detail,/若实际命中将击倒.*3 HP/);assert.match(danger.detail,/恢复药/);assert.deepEqual(w,before);
 // Neither a stale server clock nor an out-of-range enemy is said to be lethal.
 assert.equal(c.adventureHealthRisk(v,106000).severity,"critical");assert.equal(c.adventureHealthRisk(v,99999).severity,"critical");const distant=structuredClone(v);distant.monsters.find(m=>m.id===v.wildThreat.id).near=false;assert.equal(c.adventureHealthRisk(distant,100000).severity,"critical");
 // A real late guard reduces the pending strike rather than showing raw damage.
 const guard=adventureAction(w,{operation:"guardStrike",target:"moss1"},100300);assert.equal(guard.adventureEffect.guardArmed,true);v=adventureView(w,100300);assert.equal(v.hp,3);assert.equal(c.adventureHealthRisk(v,100300).severity,"critical");
 const settled=adventureAction(w,{operation:"pulse"},101100);assert.equal(settled.adventureThreatEffect.damage,1);assert.equal(adventureView(w,101100).hp,2);assert.equal(c.adventureHealthRisk(adventureView(w,101100),101100).severity,"critical");
 movePlayer(w,{x:12,y:10});adventureAction(w,{operation:"rest"},101200);assert.equal(c.adventureHealthRisk(adventureView(w,101200),101200).severity,"normal");
});

test("HP HUD retains numeric life and XP while presenting textual severity, accessibility label and resetting after recovery or world close",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),nodes={},ctx=vm.createContext({adventureThreatRadius,adventureRuneCaster,ADVENTURE_PULSE_GAP_MS:5000,ADVENTURE_GUARD_WINDOW_MS:900,$:id=>nodes[id]||(nodes[id]={hidden:true,dataset:{},textContent:"",title:"",innerHTML:"",setAttribute(k,v){this[k]=v}}),esc:x=>String(x)});const piece=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b));vm.runInContext(piece("function adventureProgress(","function closeAdventurePanel(")+piece("function adventureHealthRisk(","function updateAdventureHUD("),ctx);
 const w=initialWorld(),v=adventureView(w,100000);ctx.adventurePlayerHUD(v,100000);assert.equal(nodes.hudHealthText.textContent,"生命 36/36");assert.equal(nodes.gamePlayerHUD.dataset.healthRisk,"normal");assert.match(nodes.hudHealthBar.innerHTML,/aria-valuenow="36"/);const xp=nodes.hudExperienceText.textContent;
 ctx.adventurePlayerHUD({...v,hp:18},100000);assert.equal(nodes.gamePlayerHUD.dataset.healthRisk,"low");assert.equal(nodes.hudHealthText.textContent,"生命 18/36 · 低血量");assert.match(nodes.hudHealthText["aria-label"],/低血量/);assert.equal(nodes.hudExperienceText.textContent,xp);
 ctx.adventurePlayerHUD({...v,hp:9,potions:0},100000);assert.equal(nodes.gamePlayerHUD.dataset.healthRisk,"critical");assert.match(nodes.hudHealthText.title,/免费休整/);assert.equal(nodes.hudHealthText.textContent,"生命 9/36 · 生命危急");
 ctx.adventurePlayerHUD(v,100000);assert.equal(nodes.gamePlayerHUD.dataset.healthRisk,"normal");assert.equal(nodes.hudHealthText.title,"");assert.equal(nodes.hudHealthText.textContent,"生命 36/36");ctx.adventurePlayerHUD(null,100000);assert.equal(nodes.gamePlayerHUD.hidden,true);assert.equal(nodes.gamePlayerHUD.dataset.healthRisk,undefined);
 const css=readFileSync("src/index.html","utf8");assert.match(css,/data-health-risk="lethal"/);assert.match(css,/data-health-risk="low"/);
});

test("actual K/L skill receipts draw distinct bounded sword trails at authoritative origin, even as walking resumes, without inventing hits",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],c=vm.createContext({ADVENTURE_MONSTERS,rect:(g,x,y,w,h,color)=>calls.push(["pixel",x,y,w,h,color])});vm.runInContext(readFileSync("src/map.js","utf8"),c);vm.runInContext(source.slice(source.indexOf("function adventureSkillTrailFrame("),source.indexOf("function drawAdventureFreeSwing(")),c);vm.runInContext(source.slice(source.indexOf("function adventureStrikePose("),source.indexOf("function currentAdventureStrikePose(")),c);
 const a=initialWorld();a.player.adventure={xp:24,focus:3};go(a,"moss1");const k=adventureAction(a,{operation:"powerStrike",target:"moss1"},100000);assert.ok(k.adventureEffect.power);const hit={...k.adventureEffect,fromX:a.player.x,fromY:a.player.y,epoch:1,mode:"public",start:1000};
 const frame=c.adventureSkillTrailFrame(hit,a,1170,1,"public");assert.equal(frame.skill,"power");assert.equal(frame.progress,.5);assert.equal(frame.drawX,a.player.x*32+16);assert.equal(frame.drawY,a.player.y*32+13);assert.equal(c.adventureSkillTrailFrame(hit,a,1340,1,"public"),null);assert.equal(c.adventureSkillTrailFrame(hit,a,1170,2,"public"),null);assert.equal(c.adventureSkillTrailFrame(hit,a,1170,1,"private"),null);
 const p={moving:false,seated:false,facing:"west"};assert.equal(c.adventureStrikePose(a.player,p,hit,1280,true).skill,"power");assert.equal(c.adventureStrikePose(a.player,p,hit,1340,true),p);
 const moved=structuredClone(a);moved.player.x++;assert.equal(c.adventureSkillTrailFrame(hit,moved,1170,1,"public").drawX,frame.drawX);assert.equal(c.adventureStrikePose(moved.player,p,hit,1170,true),p);
 for(const bad of [{...hit,power:false},{...hit,guard:true},{...hit,damage:0},{...hit,target:"fake"},{...hit,x:hit.fromX+2},{...hit,defeat:true}])assert.equal(c.adventureSkillTrailFrame(bad,a,1170,1,"public"),null);
 const b=initialWorld();b.player.adventure={xp:24,focus:1};go(b,"moss1");adventureAction(b,{operation:"pulse"},100000);const l=adventureAction(b,{operation:"guardStrike",target:"moss1"},100300);assert.equal(l.adventureEffect.guardArmed,true);const guard={...l.adventureEffect,fromX:b.player.x,fromY:b.player.y,epoch:1,mode:"public",start:1000},f=c.adventureSkillTrailFrame(guard,b,1140,1,"public");assert.equal(f.skill,"guard");assert.equal(f.progress,.5);assert.equal(c.adventureSkillTrailFrame(guard,b,1280,1,"public"),null);
 const g={save(){},restore(){},translate(...a){calls.push(["translate",...a])},beginPath(){},arc(...a){calls.push(["arc",...a])},stroke(){calls.push(["stroke",this.strokeStyle,this.lineWidth])}};
 c.drawAdventureSkillTrail(g,frame,false);const gold=[...calls];assert.ok(gold.some(x=>x[0]==="stroke"&&x[1]==="#ffd47e"&&x[2]===5));calls.length=0;c.drawAdventureSkillTrail(g,f,false);assert.ok(calls.some(x=>x[0]==="stroke"&&x[1]==="#a2ebcd"&&x[2]===3));assert.ok(calls.some(x=>x[0]==="arc"&&x[3]===27));
 calls.length=0;c.drawAdventureSkillTrail(g,{...frame,progress:.1},true);const reduced=[...calls];calls.length=0;c.drawAdventureSkillTrail(g,{...frame,progress:.9},true);assert.deepEqual(calls,reduced);
});

test("on-map combat guidance follows actual free range, level, and confirmed victory without locking",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({});
 c.adventureThreatRadius=adventureThreatRadius;c.adventureRuneCaster=adventureRuneCaster;vm.runInContext(source.slice(source.indexOf("function adventureCombatInstruction("),source.indexOf("function updateAdventureHUD(")),c);
 const w=initialWorld(),cue=(id,selected=null,confirmed=false,now=100000)=>{const v=adventureView(w,now);return c.adventureCombatInstruction(v,v.monsters.find(m=>m.id===id),selected,confirmed)};
 assert.match(cue("moss1").text,/无需锁定.*靠近/);assert.match(cue("moss1").detail,/不自动攻击/);
 go(w,"moss1");const before=structuredClone(w);assert.match(cue("moss1").text,/无需锁定.*长按 J\/攻击/);assert.match(cue("moss1").detail,/松开停止/);assert.match(cue("moss1","moss1").text,/已锁定.*长按/);assert.match(cue("moss1","moss1").detail,/X.*解锁/);assert.deepEqual(w,before);
 strike(w,"moss1",100000);const hit=cue("moss1",null,false,100100);assert.match(hit.text,/无需锁定.*长按/);assert.match(hit.detail,/实际离开相邻范围/);
 const win=strike(w,"moss1",100600);assert.equal(win.adventureEffect.victory,true);assert.match(cue("moss1","moss1",false,100600).text,/等待重生/);assert.match(cue("moss1","moss1",true,100600).text,/松开再攻击/);assert.match(cue("moss1",null,false,100600).text,/等待重生/);
 go(w,"bat1");assert.match(cue("bat1",null,false,101200).text,/需 Lv.2/);
 assert.match(source,/id="combatLockText" title="'\+esc\(instruction.detail\)/);assert.match(source,/预警 · 闪避\/移动/);
});

test("nearby battle nameplates expose authoritative visible health without adding overview or dead labels",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),html=readFileSync("src/index.html","utf8"),c=vm.createContext({});
 vm.runInContext(source.slice(source.indexOf("function adventureNameplateHealth("),source.indexOf("function drawAdventureMap(")),c);
 const w=initialWorld(),health=(id,target=null,follow=true,now=100000)=>{const v=adventureView(w,now);return c.adventureNameplateHealth(v.monsters.find(m=>m.id===id),v.zone,follow,target)};
 assert.equal(health("moss1","moss1"),null);go(w,"moss1");assert.equal(health("moss1"),null);assert.equal(health("moss1","moss1").percent,100);assert.equal(health("moss1","moss1",false),null);assert.equal(health("bat1","bat1"),null);
 strike(w,"moss1",100000);const before=structuredClone(w);assert.equal(health("moss1",null,true,100100).percent,50);assert.equal(health("moss1",null,true,100100).risk,"wounded");assert.deepEqual(w,before);
 const real=find(w,"moss1",100100),zone=adventureView(w,100100).zone;assert.equal(c.adventureNameplateHealth({...real,currentHP:1},zone,true,null).risk,"critical");assert.equal(c.adventureNameplateHealth({...real,behavior:"returning"},zone,true,"moss1"),null);
 strike(w,"moss1",100600);assert.equal(health("moss1","moss1",true,100600),null);assert.equal(health("moss2"),null);
 assert.match(source,/el\.dataset\.monsterHealth=risk/);assert.match(source,/el\.style\.removeProperty\("--monster-hp"\)/);assert.match(html,/linear-gradient\(to right,var\(--monster-health-fill\) var\(--monster-hp,0%\)/);
});

test("H requests one immediate real dodge without stealing modifiers, menus or Shift release",async()=>{
 const {c,calls,event,button}=combatPhysicalHarness();
 const press=event("h");assert.equal(c.handleAdventureKey("h",press),true);assert.equal(press.prevented,true);assert.equal(calls.length,1);assert.equal(calls[0].op,"dodge");
 c.handleAdventureKey("h",event("h",{repeat:true}));c.adventureKeyboardRelease(event("h"));assert.equal(calls.length,1);
 for(const modifier of [{ctrlKey:true},{metaKey:true},{altKey:true},{defaultPrevented:true}]){const e=event("h",modifier);assert.equal(c.handleAdventureKey("h",e),false);assert.equal(e.prevented,undefined)}
 c.document.activeElement=button;assert.equal(c.handleAdventureKey("h",event("h",{target:button})),false);c.document.activeElement=event("h").target;c.gameDrawer="menu";assert.equal(c.handleAdventureKey("h",event("h")),false);c.gameDrawer=null;
 c.handleAdventureKey("shift",event("Shift"));c.handleAdventureKey("h",event("h"));c.adventureKeyboardRelease(event("Shift"));assert.equal(calls.length,2);
 // Integrate the actual existing dodge endpoint and held direction. The
 // key is down, not released; exactly one authoritative displacement.
 const w=initialWorld();go(w,"moss1");const at=100000;adventureAction(w,{operation:"pulse"},at);const before={...w.player};
 const d=adventureDodgePlan(w,adventureView(w,at),"east");assert.ok(d?.length||d?.path?.length||d?.to);
 c.adventureRequestDodge=()=>{adventureAction(w,{operation:"dodge",direction:"east"},at+100);};
 c.handleAdventureKey("h",event("h"));assert.notDeepEqual([w.player.x,w.player.y],[before.x,before.y]);assert.equal(adventureView(w,at+100).dodgeCooldown,1800);
 const after=structuredClone(w);c.handleAdventureKey("h",event("h",{repeat:true}));c.adventureKeyboardRelease(event("h"));assert.deepEqual(w,after);
});

test("ruins sentinel's two-tile legal telegraph holds its position, never hits early, and dodge succeeds only outside its footprint",()=>{
 const setup=(x,y)=>{const w=initialWorld();w.player.adventure={xp:672,focus:3};movePlayer(w,{x,y});const v=adventureView(w,100000);assert.equal(adventureThreatCandidate(w,v).id,"ruinSentinel");return w};
 const pulse=(w,now)=>adventureAction(w,{operation:"pulse"},now),m=(w)=>find(w,"ruinSentinel",100000);
 const outside=setup(72,5),hp=adventureView(outside).hp;assert.equal(m(outside).near,false);assert.equal(m(outside).dangerNear,true);
 const tiles=adventureThreatTiles(m(outside));assert.equal(adventureThreatRadius(m(outside)),2);assert.equal(tiles.length,12);assert.ok(tiles.some(p=>p.x===72&&p.y===5));assert.ok(tiles.every(p=>p.y>=2&&p.y<=8&&p.x>=68&&p.x<=74));
 pulse(outside,100000);assert.equal(adventureView(outside,100000).wildThreat.nextAt,102600);assert.throws(()=>strike(outside,"ruinSentinel",100300),/相邻/);
 const before=structuredClone(m(outside)),dodge=adventureAction(outside,{operation:"dodge",direction:"south"},101000);assert.equal(dodge.dodge.escaped,true);assert.deepEqual(dodge.dodge.to,{x:72,y:7});
 assert.equal(m(outside).dangerNear,false);assert.deepEqual([m(outside).x,m(outside).y],[before.x,before.y]);assert.equal(adventureView(outside,101000).wildThreat.phase,"windup");assert.equal(pulse(outside,102599).adventureThreatEffect,undefined);
 const miss=pulse(outside,102600);assert.match(miss.receipt,/未受到伤害/);assert.equal(adventureView(outside,102600).hp,hp);assert.equal(adventureView(outside,102600).wildThreat.phase,"recover");
 const inside=setup(72,3);pulse(inside,100000);const still=adventureAction(inside,{operation:"dodge",direction:"east"},101000);assert.equal(still.dodge.escaped,false);assert.deepEqual(still.dodge.to,{x:74,y:3});assert.equal(m(inside).near,false);assert.equal(m(inside).dangerNear,true);assert.equal(pulse(inside,102599).adventureThreatEffect,undefined);
 const hit=pulse(inside,102600);assert.equal(hit.adventureThreatEffect.damage,m(inside).retaliation);assert.equal(adventureView(inside,102600).hp,hp-hit.adventureThreatEffect.damage);
 const walk=setup(72,5);pulse(walk,100000);movePlayerPath(walk,{steps:[{x:72,y:6},{x:72,y:7}]});assert.equal(m(walk).dangerNear,false);assert.deepEqual([m(walk).x,m(walk).y],[72,3]);assert.match(pulse(walk,102600).receipt,/未受到伤害/);
});

test("new ruins loot supports actual level-seven/eight forge progression without touching existing workshop reserves or other saves",()=>{
 const w=initialWorld(),peer=initialWorld();go(w,"wisp1");assert.equal(adventureView(w).zone.id,"ruins");assert.throws(()=>strike(w,"wisp1",100000),/Lv.7/);
 w.player.adventure={xp:504,owned:["stormBlade","skyArmor"],gear:{weapon:"stormBlade",armor:"skyArmor"},potions:9};
 const old=workshopMaterialView(w).entries.map(e=>[e.item,e.reserve]),before=adventureState(w);let now=100000;
 now=defeat(w,"wisp1",now);now=defeat(w,"wisp2",now);
 assert.ok(adventureView(w).level>=8);assert.equal(adventureState(w).loot.echoShard,2);assert.ok(adventureBestiaryView(w).rows.find(e=>e.kind==="wisp").unlocked);
 movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"forge",item:"echoBlade"},now+=600);adventureAction(w,{operation:"equip",item:"echoBlade"},now+=600);assert.equal(adventureView(w).gear.weapon,"echoBlade");assert.equal(adventureState(w).loot.echoShard,0);
 movePlayer(w,{x:12,y:10});if(adventureView(w).hp<adventureView(w).maxHP)adventureAction(w,{operation:"rest"},now+=600);
 now=defeat(w,"ruinSentinel",now);assert.equal(adventureState(w).loot.echoShard,3);assert.ok(adventureBestiaryView(w).rows.find(e=>e.kind==="ruinSentinel").unlocked);
 movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"forge",item:"echoArmor"},now+=600);adventureAction(w,{operation:"equip",item:"echoArmor"},now+=600);
 const loaded=JSON.parse(JSON.stringify(w));assert.equal(adventureView(loaded).gear.armor,"echoArmor");assert.equal(adventureState(loaded).loot.echoShard,0);assert.deepEqual(workshopMaterialView(loaded).entries.map(e=>[e.item,e.reserve]),old);assert.equal(adventureState(loaded).kills,before.kills+3);assert.equal(adventureState(peer).loot.echoShard,0);assert.equal(adventureBestiaryView(peer).rows.find(e=>e.kind==="ruinSentinel").unlocked,false);
});

test("wide sentinel warning clock avoids traveler label and clips safely while legacy warnings retain their position",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({});
 vm.runInContext(source.slice(source.indexOf("function adventureWarningClockPoint("),source.indexOf("function drawAdventureWarningClock(")),c);
 vm.runInContext(source.slice(source.indexOf("function adventureCombatCameraBias("),source.indexOf("function adventureCombatCameraAnchor(")),c);
 const cam={x:0,ox:0,scale:1},point=(...a)=>JSON.parse(JSON.stringify(c.adventureWarningClockPoint(...a)));
 assert.deepEqual(point(140,80,44,false,{x:140,y:144},cam,390),{x:140,y:109});
 assert.deepEqual(point(140,80,44,true,{x:140,y:144},cam,390),{x:184,y:87});
 assert.deepEqual(point(350,80,44,true,{x:350,y:144},cam,390),{x:306,y:87});
 assert.deepEqual(point(140,80,44,true,{x:184,y:107},cam,390),{x:96,y:87});
 assert.equal(c.adventureWarningClockPoint(50,80,44,true,{x:94,y:107},cam,125),null);
 assert.equal(c.adventureCombatCameraBias(0,390,true,true,true),80);assert.equal(c.adventureCombatCameraBias(0,320,true,true,true),80);assert.equal(c.adventureCombatCameraBias(0,580,true,true,true),36);assert.equal(c.adventureCombatCameraBias(0,1363,true,true,true),0);assert.equal(c.adventureCombatCameraBias(0,390,true,true,false),52);
});

test("ruins survey requires genuine personal sentinel defeat, three unique legal map reads and single on-site reward, with persistent evidence",()=>{
 const w=initialWorld(),read=(site)=>adventureAction(w,{operation:"readRuinsTablet",site},100000),finish=()=>adventureAction(w,{operation:"completeRuinsSurvey",reward:999},100000);
 movePlayer(w,RUINS_SURVEY_SITES[0]);let snap=structuredClone(w);assert.equal(ruinsSurveyView(w).status,"locked");assert.throws(()=>read("wind"),/击败/);assert.deepEqual(w,snap);
 // High level and forged gear by themselves are not proof of beating the boss.
 w.player.adventure={xp:672,owned:["echoBlade","skyArmor"],gear:{weapon:"echoBlade",armor:"skyArmor"}};
 assert.equal(ruinsSurveyView(w).status,"locked");assert.throws(()=>read("wind"),/击败/);
 let now=defeat(w,"ruinSentinel",100000);assert.equal(ruinsSurveyView(w).status,"available");assert.equal(ruinsSurveyView(w).count,0);
 snap=structuredClone(w);assert.throws(()=>read("wind"),/相邻/);assert.deepEqual(w,snap);
 const coins=w.player.coins,loot=adventureState(w).loot;
 for(const site of [RUINS_SURVEY_SITES[2],RUINS_SURVEY_SITES[0],RUINS_SURVEY_SITES[1]]){movePlayer(w,site);assert.ok(ruinsSurveyView(w).sites.find(s=>s.id===site.id).canRead);const r=read(site.id);assert.match(r.receipt,new RegExp(site.name));assert.throws(()=>read(site.id),/未记录/);}
 assert.equal(ruinsSurveyView(w).status,"ready");assert.equal(ruinsSurveyView(w).count,3);assert.throws(finish,/回响石台/);
 movePlayer(w,RUINS_SURVEY_CONSOLE);const r=finish();assert.match(r.receipt,/18 星币/);assert.equal(w.player.coins,coins+18);assert.deepEqual(adventureState(w).loot,loot);assert.equal(ruinsSurveyView(w).status,"complete");
 assert.throws(finish,/只领取一次/);const saved=structuredClone(w);saved.events=[];assert.equal(ruinsSurveyView(saved).status,"complete");assert.equal(ruinsSurveyView(saved).count,3);assert.equal(ruinsSurveyView(initialWorld()).status,"locked");
 const forged=structuredClone(w);forged.player.ruinsSurvey.reads[1].id=forged.player.ruinsSurvey.reads[0].id;assert.equal(ruinsSurveyView(forged).status,"blocked");assert.throws(()=>adventureAction(forged,{operation:"completeRuinsSurvey"}),/只领取一次/);
 const wrong=structuredClone(w);wrong.events.find(e=>e.eventType==="ruinsTabletRead").x=0;assert.equal(ruinsSurveyRecord(wrong).invalid,true);
 const fake=structuredClone(w);fake.player.ruinsSurvey.completedId=Number.MAX_SAFE_INTEGER;assert.equal(ruinsSurveyView(fake).status,"blocked");
});

test("ruins survey public actions use personal CAS and do not expose boss/read/reward evidence to peer or personal save",async()=>{
 const env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,body,mode="public")=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+mode),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world:mode})}:{})}),env);return {status:r.status,j:await r.json()}};
 const act=async(uid,j,type,extra)=>call(uid,{revision:j.revision,playerRevision:j.playerRevision,type,...extra});
 try{
  let a=(await call("ruin-player")).j,b=(await call("ruin-peer")).j;
  const row=JSON.parse((await env.DB.prepare("SELECT state_json FROM public_players WHERE user_id=?").bind("ruin-player").first()).state_json);
  row.player.adventure={xp:672,owned:["echoBlade","skyArmor"],gear:{weapon:"echoBlade",armor:"skyArmor"}};
  await env.DB.prepare("UPDATE public_players SET state_json=? WHERE user_id=?").bind(JSON.stringify(row),"ruin-player").run();a=(await call("ruin-player")).j;
  const m=adventureView(a.world,now).monsters.find(m=>m.id==="ruinSentinel");a=(await act("ruin-player",a,"move",{x:m.x,y:m.y})).j;
  for(let i=0;i<14;i++){now+=600;const r=await act("ruin-player",a,"adventure",{operation:"strike",target:m.id});assert.equal(r.status,200);a=r.j;if(r.j.adventureEffect.victory)break}
  assert.equal(ruinsSurveyView(a.world).status,"available");
  const coins=a.world.player.coins;
  for(const site of RUINS_SURVEY_SITES){a=(await act("ruin-player",a,"move",{x:site.x,y:site.y})).j;const r=await act("ruin-player",a,"adventure",{operation:"readRuinsTablet",site:site.id});assert.equal(r.status,200);a=r.j}
  a=(await act("ruin-player",a,"move",{x:RUINS_SURVEY_CONSOLE.x,y:RUINS_SURVEY_CONSOLE.y})).j;
  const req={operation:"completeRuinsSurvey",reward:999};const races=await Promise.all([act("ruin-player",a,"adventure",req),act("ruin-player",a,"adventure",req)]);assert.deepEqual(races.map(r=>r.status).sort(),[200,409]);
  a=(await call("ruin-player")).j;b=(await call("ruin-peer")).j;
  assert.equal(ruinsSurveyView(a.world).status,"complete");assert.equal(a.world.player.coins,coins+18);assert.ok(a.world.player.ruinsSurvey.completedId>=1000000000);
  assert.equal(ruinsSurveyView(b.world).status,"locked");assert.equal(b.world.player.ruinsSurvey,undefined);assert.ok(!b.world.events.some(e=>["ruinsTabletRead","ruinsSurveyComplete"].includes(e.eventType)));assert.ok(b.world.visitors.every(v=>!v.ruinsSurvey));
  const privateSave=(await call("ruin-player",null,"private")).j;assert.equal(ruinsSurveyView(privateSave.world).status,"locked");assert.equal(privateSave.world.player.coins,30);assert.equal(a.model.used,0);
  for(let tick=0;tick<4&&!adventureView(a.world,now).echoTrial?.canStart;tick++){now+=7500;const step=await act("ruin-player",a,"ruleStep",{});assert.equal(step.status,200);a=step.j;}
  assert.ok(adventureView(a.world,now).echoTrial.canStart);const starts=await Promise.all([act("ruin-player",a,"adventure",{operation:"startEchoTrial"}),act("ruin-player",a,"adventure",{operation:"startEchoTrial"})]);assert.deepEqual(starts.map(r=>r.status).sort(),[200,409]);a=(await call("ruin-player")).j;b=(await call("ruin-peer")).j;assert.equal(adventureView(a.world,now).echoTrial.status,"active");assert.equal(adventureView(b.world,now).echoTrial,null);assert.equal(b.world.player.echoTrial,undefined);assert.ok(!b.world.events.some(e=>e.eventType==="echoTrialAccepted"));assert.ok(b.world.visitors.every(v=>!v.echoTrial));assert.equal(adventureView((await call("ruin-player",null,"private")).j.world,now).echoTrial,null);assert.equal(a.model.used,0);
  const pauses=await Promise.all([act("ruin-player",a,"adventure",{operation:"pauseEchoTrial"}),act("ruin-player",a,"adventure",{operation:"pauseEchoTrial"})]);assert.deepEqual(pauses.map(r=>r.status).sort(),[200,409]);a=(await call("ruin-player")).j;assert.equal(adventureView(a.world,now).echoTrial.status,"paused");assert.equal(adventureView(a.world,now).monsters.find(m=>m.id==="ruinSentinel").trialShield,undefined);assert.equal(adventureView((await call("ruin-peer")).j.world,now).echoTrial,null);
  const resumes=await Promise.all([act("ruin-player",a,"adventure",{operation:"resumeEchoTrial"}),act("ruin-player",a,"adventure",{operation:"resumeEchoTrial"})]);assert.deepEqual(resumes.map(r=>r.status).sort(),[200,409]);a=(await call("ruin-player")).j;assert.equal(adventureView(a.world,now).echoTrial.status,"active");
  const cancelled=await act("ruin-player",a,"adventure",{operation:"cancelEchoTrial"});assert.equal(cancelled.status,200);a=cancelled.j;assert.equal(adventureView(a.world,now).echoTrial.status,"available");
  const night=a.world.npcs.find(n=>n.id==="ye");a=(await act("ruin-player",a,"move",{x:night.x,y:night.y})).j;
  const chat=await act("ruin-player",a,"chat",{npc:"ye",mode:"ai",message:"遗迹勘测进度？"});assert.equal(chat.status,200);assert.match(chat.j.reply,/18星币奖励已领取/);assert.match(chat.j.reply,/并非我亲眼/);assert.equal(chat.j.model.used,0);

 }finally{Date.now=origNow}
});

test("ruins map chips and original pixel glyphs reflect actual local proof and never remotely activate",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),w=initialWorld(),calls=[];
 const ctx=vm.createContext({W:w,RUINS_SURVEY_SITES,RUINS_SURVEY_CONSOLE,ruinsSurveyView,adventureNear,mapLegalRadiusRoute,mapRoute:(a,b)=>pathTo(a,b),adventureUILocked:()=>false,adventurePanelOpen:false,adventurePending:null,worldEpoch:1,worldMode:"private",adventureSelected:null,updateAdventureHUD(){},act:async(type,body)=>{calls.push([type,body]);return true}});
 vm.runInContext(source.slice(source.indexOf("function ruinsSurveyNext("),source.indexOf("function adventureMarketRows(")),ctx);
 vm.runInContext(source.slice(source.indexOf("function ruinsSurveyPixelRects("),source.indexOf("function drawRuinsSurveyMap(")),ctx);
 const rows=[{kind:"landmark",id:"example"}];movePlayer(w,RUINS_SURVEY_SITES[0]);assert.deepEqual(ctx.ruinsSurveyRows(w,rows),rows);assert.equal(await ctx.runNearbyRuinsSurvey("wind"),false);assert.equal(calls.length,0);
 w.player.adventure={xp:672,owned:["echoBlade","skyArmor"],gear:{weapon:"echoBlade",armor:"skyArmor"}};defeat(w,"ruinSentinel",100000);assert.equal(await ctx.runNearbyRuinsSurvey("wind"),false);
 assert.equal(await ctx.travelRuinsSurvey("wind"),true);assert.equal(calls.at(-1)[0],"move");assert.equal(calls.at(-1)[1].x>=68,true);movePlayer(w,RUINS_SURVEY_SITES[0]);const read=ctx.ruinsSurveyRows(w,rows)[0];assert.equal(read.entry,"adventure:ruins:wind");assert.equal(await ctx.runNearbyRuinsSurvey("wind"),true);assert.deepEqual(JSON.parse(JSON.stringify(calls.at(-1))),["adventure",{operation:"readRuinsTablet",site:"wind"}]);
 adventureAction(w,{operation:"readRuinsTablet",site:"wind"},101000);assert.deepEqual(ctx.ruinsSurveyRows(w,rows),rows);assert.equal(await ctx.runNearbyRuinsSurvey("wind"),false);
 for(const site of RUINS_SURVEY_SITES.slice(1)){movePlayer(w,site);adventureAction(w,{operation:"readRuinsTablet",site:site.id},101000)}
 movePlayer(w,RUINS_SURVEY_CONSOLE);assert.equal(ctx.ruinsSurveyRows(w,rows)[0].entry,"adventure:ruins:console");assert.equal(await ctx.runNearbyRuinsSurvey("console"),true);assert.deepEqual(JSON.parse(JSON.stringify(calls.at(-1))),["adventure",{operation:"completeRuinsSurvey"}]);
 const shapes=new Set();for(const id of ["wind","moon","star","console"]){const off=ctx.ruinsSurveyPixelRects(id,false,id==="console"),on=ctx.ruinsSurveyPixelRects(id,true,id==="console");assert.notEqual(JSON.stringify(off),JSON.stringify(on));assert.ok([...off,...on].every(r=>r.x>=0&&r.y>=0&&r.x+r.w<=32&&r.y+r.h<=32));shapes.add(JSON.stringify(off))}assert.equal(shapes.size,4);
 assert.match(readFileSync("src/client.js","utf8"),/row\.entry\?\.startsWith\("adventure:ruins:"\)/);
});

test("ruins guide chooses actual nearest unread tablet and approaches only, Night Bell answers only authenticated personal records",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),w=initialWorld(),calls=[];
 const ctx=vm.createContext({W:w,RUINS_SURVEY_SITES,RUINS_SURVEY_CONSOLE,ruinsSurveyView,adventureView,adventureNear,mapLegalRadiusRoute,mapRoute:(a,b)=>pathTo(a,b),adventureUILocked:()=>false,adventurePanelOpen:false,adventurePending:null,worldEpoch:1,worldMode:"private",adventureSelected:null,updateAdventureHUD(){},esc:String,act:async(type,body)=>{calls.push([type,body]);return true}});
 vm.runInContext(source.slice(source.indexOf("function ruinsSurveyNext("),source.indexOf("function adventureMarketRows(")),ctx);
 const night=w.npcs.find(n=>n.id==="ye");assert.equal(ctx.ruinsSurveyNext(w),null);assert.match(ctx.ruinsSurveyGuideHTML(w,adventureView(w),false),/先亲自击败 Lv.8/);assert.match(ruinsSurveyReply(w,night).reply,/先亲自击败/);
 w.player.adventure={xp:672,owned:["echoBlade","skyArmor"],gear:{weapon:"echoBlade",armor:"skyArmor"}};
 assert.equal(ctx.ruinsSurveyNext(w).id,"ruinSentinel");assert.match(ctx.ruinsSurveyGuideHTML(w,adventureView(w),false),/前往回响守卫/);defeat(w,"ruinSentinel",100000);
 movePlayer(w,RUINS_SURVEY_CONSOLE);const next=ctx.ruinsSurveyNext(w),row=ctx.ruinsSurveyRows(w,[])[0];assert.equal(next.id,"wind");assert.equal(row.entry,"adventure:ruins-next:wind");assert.equal(await ctx.runRuinsSurveyGuide("star"),false);assert.equal(await ctx.runRuinsSurveyGuide(next.id),true);assert.equal(calls.at(-1)[0],"move");assert.deepEqual(JSON.parse(JSON.stringify(calls.at(-1)[1])),next.path.at(-1));
 movePlayer(w,RUINS_SURVEY_SITES[0]);const nowHere=ctx.ruinsSurveyNext(w);assert.equal(nowHere.path.length,0);const before=calls.length;assert.equal(await ctx.runRuinsSurveyGuide(nowHere.id),true);assert.equal(calls.length,before);assert.equal(ruinsSurveyView(w).count,0);adventureAction(w,{operation:"readRuinsTablet",site:"wind"},100000);
 assert.notEqual(ctx.ruinsSurveyNext(w).id,"wind");assert.match(ruinsSurveyReply(w,night).reply,/1\/3.*月纹碑.*星纹碑/);assert.match(ruinsSurveyReply(w,w.npcs.find(n=>n.id==="shi")).reply,/夜铃/);
 for(const site of RUINS_SURVEY_SITES.slice(1)){movePlayer(w,site);adventureAction(w,{operation:"readRuinsTablet",site:site.id},100000)}
 assert.equal(ctx.ruinsSurveyNext(w).id,"console");assert.match(ruinsSurveyReply(w,night).reply,/齐全/);movePlayer(w,RUINS_SURVEY_CONSOLE);adventureAction(w,{operation:"completeRuinsSurvey"},100000);assert.equal(ctx.ruinsSurveyNext(w),null);assert.match(ctx.ruinsSurveyGuideHTML(w,adventureView(w),false),/奖励|18星币已领取/);assert.match(ruinsSurveyReply(w,night).reply,/并非我亲眼/);
});

test("ruins visual paving connects only real legal sites, console beacon is proof-only and tablet label avoids same-column traveler",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8"),c);vm.runInContext(source.slice(source.indexOf("const RUINS_SURVEY_PAVING="),source.indexOf("function ruinsSurveyPixelRects("))+"\nthis.points=RUINS_SURVEY_PAVING;this.pass=mapPassable;",c);
 assert.equal(c.points.length,15);for(const p of c.points){assert.ok(c.pass(p.x,p.y));const art=c.ruinsSurveyPavingRects(p.x,p.y,"spring");assert.ok(art.length&&art.every(r=>r.x>=0&&r.y>=0&&r.x+r.w<=32&&r.y+r.h<=32));assert.notEqual(JSON.stringify(art),JSON.stringify(c.ruinsSurveyPavingRects(p.x,p.y,"winter")))}
 assert.ok([RUINS_SURVEY_CONSOLE,...RUINS_SURVEY_SITES].every(s=>c.points.some(p=>p.x===s.x&&p.y===s.y)));assert.equal(c.ruinsSurveyPavingRects(67,11,"spring").length,0);assert.equal(c.ruinsSurveyPavingRects(12,12,"spring").length,0);
 assert.equal(c.ruinsSurveyBeaconRects(false,1000).length,0);assert.notEqual(JSON.stringify(c.ruinsSurveyBeaconRects(true,1000)),JSON.stringify(c.ruinsSurveyBeaconRects(true,1100)));assert.equal(JSON.stringify(c.ruinsSurveyBeaconRects(true,1000,true)),JSON.stringify(c.ruinsSurveyBeaconRects(true,1100,true)));
 const tablet=RUINS_SURVEY_SITES[0],cam={x:tablet.x*32-150,ox:0,scale:1};const normal=c.ruinsSurveyLabelPoint(tablet,{x:68,y:12},cam,390),above=c.ruinsSurveyLabelPoint(tablet,{x:69,y:11},cam,390);assert.equal(above.x-normal.x,32);assert.equal(above.y,normal.y);
});

test("lantern transit requires real walking on both safe station cells and preserves walking evidence",async()=>{
 const {LANTERN_STATIONS,lanternStationView}=await import("../worker/index.js");
 const w=initialWorld(),go=id=>movePlayer(w,LANTERN_STATIONS.find(s=>s.id===id));
 assert.equal(lanternStationView(w).unlocked,0);
 go("plaza");assert.equal(lanternStationView(w).unlocked,1);
 assert.throws(()=>adventureAction(w,{operation:"stationTransit",origin:"plaza",destination:"spring"},1000),/尚未/);
 go("spring");assert.equal(lanternStationView(w).stations.find(s=>s.id==="spring").unlocked,true);
 const before=structuredClone(w.player.walkAtlas),coins=w.player.coins,adventure=structuredClone(w.player.adventure);
 assert.throws(()=>adventureAction(w,{operation:"stationTransit",origin:"plaza",destination:"spring"},1000),/实际步行/);
 w.player.fishing={spot:"pond"};assert.throws(()=>adventureAction(w,{operation:"stationTransit",origin:"spring",destination:"plaza"},1000),/鱼线/);delete w.player.fishing;
 w.player.eastRun={steps:0,checks:[],startedAt:w.minute,startId:1};assert.throws(()=>adventureAction(w,{operation:"stationTransit",origin:"spring",destination:"plaza"},1000),/漫跑/);delete w.player.eastRun;
 const r=adventureAction(w,{operation:"stationTransit",origin:"spring",destination:"plaza"},1000);
 assert.equal(r.relocated,true);assert.equal(r.path,undefined);assert.deepEqual([w.player.x,w.player.y],[12,10]);
 assert.deepEqual(w.player.walkAtlas,before);assert.deepEqual(w.player.adventure,adventure);assert.equal(w.player.coins,coins);
 assert.equal(w.events.at(-1).eventType,"lanternStationTransit");
 assert.equal(lanternStationView(initialWorld()).unlocked,0);
 for(const s of LANTERN_STATIONS){const peer=initialWorld();assert.ok(pathTo(peer.player,s)?.length>0)}
});

test("combat stances require proven training and safe workshop; actual attack and defense use a balanced tradeoff",()=>{
 const w=initialWorld(),at=100000,shi=w.npcs.find(n=>n.id==="shi");
 assert.equal(adventureView(w,at).stanceView.current,"balance");assert.equal(adventureView(w,at).stanceView.unlocked,false);
 assert.throws(()=>adventureAction(w,{operation:"setStance",stance:"assault"},at),/初次训练/);
 movePlayer(w,shi);adventureAction(w,{operation:"acceptTraining"},at);
 movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"buy",item:"ironSword"},at);adventureAction(w,{operation:"equip",item:"ironSword"},at);
 adventureAction(w,{operation:"buy",item:"leather"},at);adventureAction(w,{operation:"equip",item:"leather"},at);
 let now=defeat(w,"moss1",at);movePlayer(w,shi);adventureAction(w,{operation:"claimTraining"},now);
 for(const id of ["moss2","moss3","bat1","bat2"])now=defeat(w,id,now);
 assert.ok(adventureView(w,now).level>=3);assert.equal(adventureView(w,now).stanceView.unlocked,true);
 assert.throws(()=>adventureAction(w,{operation:"setStance",stance:"assault"},now),/安全状态/);
 movePlayer(w,{x:36,y:8});const base=adventureView(w,now),coins=w.player.coins,hp=base.hp,xp=base.xp,focus=base.focus;
 const set=stance=>adventureAction(w,{operation:"setStance",stance,attack:999,defense:999},now);
 set("assault");const offensive=adventureView(w,now);assert.ok(offensive.attack>base.attack&&offensive.defense<base.defense);assert.equal(offensive.attack+offensive.defense,base.attack+base.defense);
 assert.equal(offensive.hp,hp);assert.equal(offensive.xp,xp);assert.equal(offensive.focus,focus);assert.equal(w.player.coins,coins);
 const afterJSON=JSON.parse(JSON.stringify(w));assert.equal(adventureView(afterJSON,now).stanceView.current,"assault");
 const assaultWorld=structuredClone(w);
 assert.equal(adventureView(initialWorld(),now).stanceView.current,"balance");
 set("ward");const defensive=adventureView(w,now);assert.ok(defensive.defense>base.defense&&defensive.attack<base.attack);
 assert.equal(defensive.attack+defensive.defense,base.attack+base.defense);
 assert.equal(defensive.hp,hp);assert.equal(defensive.xp,xp);
 // Strike the same real monster from each identical save; it survives.
 const actual=(q)=>{go(q,"crab1");const m=find(q,"crab1",now+600),strikeResult=strike(q,"crab1",now+600);assert.equal(strikeResult.adventureEffect.damage,Math.min(m.damage,m.currentHP));assert.equal(strikeResult.adventureEffect.victory,false);const before=adventureView(q,now+600),deadline=before.wildThreat.nextAt;const threat=adventureAction(q,{operation:"pulse"},deadline);assert.equal(threat.adventureThreatEffect.damage,m.retaliation);return {damage:strikeResult.adventureEffect.damage,retaliation:threat.adventureThreatEffect.damage}};
 const a=actual(assaultWorld),d=actual(structuredClone(w));assert.ok(a.damage>d.damage);assert.ok(a.retaliation>d.retaliation);

 set("balance");assert.equal(adventureView(w,now).attack,base.attack);assert.equal(adventureView(w,now).defense,base.defense);
 assert.throws(()=>set("invalid"),/请选择/);
});

test("optional group patrol alternates real small enemies after complete recovery without healing or overlapping attacks",()=>{
 const w=initialWorld(),t=100000,shi=w.npcs.find(n=>n.id==="shi");
 assert.equal(adventureView(w,t).groupView.enabled,false);assert.throws(()=>adventureAction(w,{operation:"setGroupCombat",enabled:true},t),/初次训练/);
 movePlayer(w,shi);adventureAction(w,{operation:"acceptTraining"},t);let now=defeat(w,"moss1",t);movePlayer(w,shi);adventureAction(w,{operation:"claimTraining"},now);
 movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"buy",item:"ironSword"},now);adventureAction(w,{operation:"equip",item:"ironSword"},now);
 for(const id of ["moss2","moss3","bat1","bat2"]){movePlayer(w,{x:12,y:10});if(adventureView(w,now).hp<adventureView(w,now).maxHP)adventureAction(w,{operation:"rest"},now);now=defeat(w,id,now)}
 movePlayer(w,{x:12,y:10});if(adventureView(w,now).hp<adventureView(w,now).maxHP)adventureAction(w,{operation:"rest"},now);
 movePlayer(w,{x:36,y:8});const normal=structuredClone(w),before=adventureView(w,now),coins=w.player.coins;assert.equal(before.groupView.canChange,true);
 adventureAction(w,{operation:"setGroupCombat",enabled:true},now);assert.equal(adventureView(w,now).groupView.enabled,true);assert.equal(w.player.coins,coins);
 const enabled=JSON.parse(JSON.stringify(w));assert.equal(adventureState(enabled).groupCombat,true);assert.equal(adventureState(normal).groupCombat,undefined);
 for(const q of [enabled,normal])movePlayer(q,{x:65,y:36});now+=10000;
 const a=adventureAction(enabled,{operation:"pulse"},now),b=adventureAction(normal,{operation:"pulse"},now);assert.equal(adventureState(enabled).wildThreat.id,"crab1");assert.equal(adventureState(normal).wildThreat.id,"crab1");assert.equal(a.adventureThreatEffect,undefined);assert.equal(b.adventureThreatEffect,undefined);
 assert.equal(adventureView(enabled,now).groupView.next.id,"crab2");assert.throws(()=>adventureAction(enabled,{operation:"setGroupCombat",enabled:false},now),/安全切换/);
 const strikeResult=strike(enabled,"crab1",now+550),hp1=find(enabled,"crab1",now+550).currentHP;assert.ok(strikeResult.adventureEffect.damage>0&&hp1<32);
 const due=adventureState(enabled).wildThreat.nextAt;for(const q of [enabled,normal]){const hit=adventureAction(q,{operation:"pulse"},due);assert.equal(hit.adventureThreatEffect.target,"crab1")}
 const recover=adventureState(enabled).wildThreat.nextAt,playerHP=adventureState(enabled).hp;
 assert.equal(adventureAction(enabled,{operation:"pulse"},recover-1).skipped,"敌人行动冷却中");assert.equal(adventureState(enabled).wildThreat.id,"crab1");
 const rotated=adventureAction(enabled,{operation:"pulse"},recover);assert.match(rotated.receipt,/轮攻换手/);assert.equal(rotated.adventureThreatEffect,undefined);assert.equal(adventureState(enabled).hp,playerHP);
 adventureAction(normal,{operation:"pulse"},recover);assert.equal(adventureState(normal).wildThreat.id,"crab1");
 const state=adventureState(JSON.parse(JSON.stringify(enabled)));assert.equal(state.enemies.crab1.hp,hp1);assert.equal(state.enemies.crab1.groupWaiting,true);assert.equal(state.wildThreat.id,"crab2");assert.equal(state.wildThreat.nextAt-recover,ADVENTURE_RHYTHMS.crab.windup);
 const hit2=adventureAction(enabled,{operation:"pulse"},state.wildThreat.nextAt);assert.equal(hit2.adventureThreatEffect.target,"crab2");assert.equal(adventureState(enabled).hp,playerHP-hit2.adventureThreatEffect.damage);
 const next=adventureState(enabled).wildThreat.nextAt;adventureAction(enabled,{operation:"pulse"},next);assert.equal(adventureState(enabled).wildThreat.id,"crab1");assert.equal(find(enabled,"crab1",next).currentHP,hp1);
 movePlayer(enabled,{x:12,y:10});assert.equal(adventureState(enabled).wildThreat,undefined);assert.equal(adventureState(enabled).enemies.crab1.groupWaiting,undefined);assert.equal(adventureState(enabled).enemies.crab2.groupWaiting,undefined);
 movePlayer(enabled,{x:36,y:8});adventureAction(enabled,{operation:"setGroupCombat",enabled:false},next);assert.equal(adventureState(enabled).groupCombat,undefined);assert.equal(adventureView(enabled,next).groupView.enabled,false);
});

test("actual public group mode and alternating enemy state are isolated from peer and private save",async()=>{
 const env={DB:mkDB()},old=Date.now;let now=old();Date.now=()=>now;
 const call=async(uid,world="public",body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const read=async(uid,world="public")=>(await call(uid,world)).j;
 const act=async(uid,state,type,data)=>call(uid,"public",{revision:state.revision,playerRevision:state.playerRevision,type,...data});
 try{
  const uid="group-a",peer="group-b";let a=await read(uid);await read(peer);
  const action=async(type,data)=>{a=await read(uid);const r=await act(uid,a,type,data);assert.equal(r.status,200,JSON.stringify(r.j));a=r.j;return a};
  const adv=(operation,data={})=>action("adventure",{operation,...data}),move=(x,y)=>action("move",{x,y});
  const trainer=async()=>{a=await read(uid);const s=a.world.npcs.find(n=>n.id==="shi");return move(s.x,s.y)};
  const kill=async(id)=>{a=await read(uid);const m=find(a.world,id,now);await move(m.x,m.y);for(let i=0;i<12;i++){now+=600;const r=await adv("strike",{target:id});if(r.adventureEffect?.victory)return}assert.fail("monster not defeated")};
  await trainer();await adv("acceptTraining");await move(36,8);await adv("buy",{item:"ironSword"});await adv("equip",{item:"ironSword"});await kill("moss1");await trainer();await adv("claimTraining");
  for(const id of ["moss2","moss3","bat1","bat2"]){await move(12,10);const v=adventureView(a.world,now);if(v.hp<v.maxHP)await adv("rest");await kill(id)}
  await move(36,8);const previous=a;const paired=await Promise.all([act(uid,previous,"adventure",{operation:"setGroupCombat",enabled:true}),act(uid,previous,"adventure",{operation:"setGroupCombat",enabled:true})]);assert.deepEqual(paired.map(r=>r.status).sort(),[200,409]);
  a=await read(uid);assert.equal(adventureView(a.world,now).groupView.enabled,true);assert.equal(a.world.player.coins,previous.world.player.coins);
  await move(12,10);if(adventureView(a.world,now).hp<adventureView(a.world,now).maxHP)await adv("rest");await move(65,36);const pos={x:65,y:36};let b=await read(peer);const moved=await act(peer,b,"move",pos);assert.equal(moved.status,200);
  now+=5000;await adv("pulse");const first=adventureState(a.world).wildThreat;assert.equal(first.id,"crab1");now=first.nextAt;await adv("pulse");now=adventureState(a.world).wildThreat.nextAt;await adv("pulse");assert.equal(adventureState(a.world).wildThreat.id,"crab2");assert.equal(adventureState(a.world).enemies.crab1.groupWaiting,true);
  const other=await read(peer),privateState=await read(uid,"private");for(const q of [other,privateState]){const v=adventureView(q.world,now);assert.equal(v.groupView.enabled,false);assert.equal(v.wildThreat,undefined);assert.ok(!v.monsters.some(m=>m.groupWaiting));assert.equal(v.hp,36);assert.equal(v.xp,0);assert.ok(q.world.visitors?.every(v=>!("adventure" in v))??true)}
  assert.equal(a.model.used,0);
 }finally{Date.now=old}
});

test("group patrol does not promise an impossible territory crossing and a reachable rival actually approaches and strikes",()=>{
 const setup=(x,y)=>{const w=initialWorld();w.seq=3;w.minute=480;Object.assign(w.player,{x,y,adventure:{xp:72,training:{id:"first-adventure",acceptedAt:0,acceptedEventId:1,monsterId:"moss1",defeatEventId:2,defeatedAt:0,completionEventId:3,completedAt:0},groupCombat:true}});return w};
 const blocked=setup(54,24);let at=10000;adventureAction(blocked,{operation:"pulse"},at);assert.equal(adventureState(blocked).wildThreat.id,"moss1");assert.equal(adventureView(blocked,at).groupView.next,null);
 for(let i=0;i<7;i++){at=adventureState(blocked).wildThreat.nextAt;adventureAction(blocked,{operation:"pulse"},at);assert.equal(adventureState(blocked).wildThreat.id,"moss1");assert.equal(adventureView(blocked,at).groupView.next,null);assert.equal(adventureState(blocked).enemies.moss2,undefined)}
 const legal=setup(55,26),hits=new Set(),paths=[];at=10000;let switched=false;
 for(let i=0;i<12;i++){const before=adventureState(legal).hp,r=adventureAction(legal,{operation:"pulse"},at),v=adventureView(legal,at);if(r.receipt?.startsWith("轮攻换手")){assert.equal(v.hp,before);switched=true}if(r.adventureThreatEffect)hits.add(r.adventureThreatEffect.target);for(const [id,steps] of Object.entries(r.adventureMovement?.routes||{}))for(const p of steps){assert.ok(adventureTerritory(ADVENTURE_MONSTERS[id],p));paths.push(id)}at=v.wildThreat.nextAt}
 assert.equal(switched,true);assert.deepEqual([...hits].sort(),["moss1","moss3"]);assert.ok(paths.includes("moss1"));
});

test("two-foe T lock prioritizes current attacker then alternates only the legal pair across attack order changes",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),context=vm.createContext({mapLegalRadiusRoute:()=>[]});vm.runInContext(source.slice(source.indexOf("function adventureTargetModel("),source.indexOf("function cycleAdventureTarget(")),context);
 const w={player:{x:65,y:36}},a={id:"crab1",x:64,y:36,alive:true,available:true,zone:"reef"},b={id:"crab2",x:66,y:36,alive:true,available:true,zone:"reef"},c={id:"guardian",x:65,y:38,alive:true,available:true,zone:"reef"},v={zone:{id:"reef"},wildThreat:{id:a.id},groupView:{next:{id:b.id}},monsters:[a,b,c]};
 const pick=id=>context.adventureCycleChoice(w,v,id)?.id;assert.equal(pick(null),a.id);assert.equal(pick(a.id),b.id);assert.equal(pick(b.id),a.id);assert.equal(pick(c.id),a.id);
 v.wildThreat.id=b.id;v.groupView.next.id=a.id;assert.equal(pick(null),b.id);assert.equal(pick(a.id),b.id);assert.equal(pick(b.id),a.id);a.available=false;assert.notEqual(pick(b.id),a.id);
 a.available=true;v.groupView.next=null;assert.equal(context.adventureLockCandidates(w,v).length,3);assert.equal(pick(c.id),b.id);
});

test("same-species group combat directions use authoritative position, swap with active enemy, and vanish on stale candidates",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),context=vm.createContext({});vm.runInContext(source.slice(source.indexOf("function adventureGroupDirections("),source.indexOf("function adventureDodgeCue(")),context);
 const w={player:{x:65,y:36}},a={id:"crab1",x:64,y:36,alive:true,available:true},b={id:"crab2",x:66,y:36,alive:true,available:true},v={wildThreat:{id:a.id},groupView:{next:{id:b.id}},monsters:[a,b]};
 const view=()=>JSON.parse(JSON.stringify(context.adventureGroupDirections(w,v)));
 assert.deepEqual(view(),{active:"西侧",next:"东侧",activeId:a.id,nextId:b.id});v.wildThreat.id=b.id;v.groupView.next.id=a.id;assert.deepEqual(view(),{active:"东侧",next:"西侧",activeId:b.id,nextId:a.id});
 w.player.y=35;assert.equal(view().active,"东南侧");a.available=false;assert.equal(view(),null);a.available=true;v.groupView.next=null;assert.equal(view(),null);
});

test("mobile combat intel excludes dangerous forecasts and blocked rewards from optional disclosure",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),nodes={},c=vm.createContext({esc:x=>String(x),$:id=>nodes[id]??=( {dataset:{},textContent:"",setAttribute(k,v){this[k]=v}} )});
 vm.runInContext(source.slice(source.indexOf("function adventureCombatIntelHTML("),source.indexOf("function updateAdventureHUD(")),c);
 const f=c.adventureCombatIntelHTML;
 assert.match(f({unsafe:false,text:"safe"},{text:"reward"}),/<div id="combatIntel">.*safe.*reward.*<\/div>$/);
 const urgent=f({unsafe:true,text:"lethal"},{blocked:true,text:"wallet full"});
 assert.ok(urgent.indexOf("lethal")<urgent.indexOf('id="combatIntel"'));assert.ok(urgent.indexOf("wallet full")<urgent.indexOf('id="combatIntel"'));assert.match(urgent,/<div id="combatIntel" hidden><\/div>$/);
 const mixed=f({unsafe:true,text:"lethal"},{text:"loot"});
 assert.ok(mixed.indexOf("lethal")<mixed.indexOf('id="combatIntel"')&&mixed.indexOf("loot")>mixed.indexOf('id="combatIntel"'));
 c.setAdventureIntelExpanded(true);assert.equal(nodes.gameCombatHUD.dataset.intelExpanded,"true");assert.equal(nodes.combatIntelToggle["aria-expanded"],"true");
 c.setAdventureIntelExpanded(false);assert.equal(nodes.gameCombatHUD.dataset.intelExpanded,"false");assert.equal(nodes.combatIntelToggle["aria-expanded"],"false");
});

test("quick field meal uses one currently recommended serving and rejects changed context or active danger",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],c=vm.createContext({W:{},adventurePanelOpen:false,adventureKeyboardHeld:new Set(),adventureHeldAttack:null,adventureQueuedStrike:null,adventureStrideAttack:null,adventureContextCurrent:x=>x?.epoch===1,adventureUILocked:()=>c.locked,locked:false,adventureView:()=>c.v,adventureControlNow:()=>100,runAdventureAction:async(_,op,id)=>{calls.push([op,id]);return true},v:{meals:{preferred:{id:"honeyBread",gain:3}}}});
 vm.runInContext(source.slice(source.indexOf("function adventureQuickMeal("),source.indexOf("async function adventureRequestPotion(")),c);
 assert.equal(await c.adventureRequestMeal({epoch:1},"honeyBread"),true);
 c.v.meals.preferred={id:"riverSoup",gain:12};assert.equal(await c.adventureRequestMeal({epoch:1},"honeyBread"),false);
 assert.equal(await c.adventureRequestMeal({epoch:1}),true);
 c.v.wildThreat={id:"moss1"};assert.equal(await c.adventureRequestMeal({epoch:1}),false);delete c.v.wildThreat;
 assert.equal(await c.adventureRequestMeal({epoch:2}),false);c.locked=true;assert.equal(await c.adventureRequestMeal({epoch:1}),false);c.locked=false;
 c.adventureKeyboardHeld.add("j");assert.equal(await c.adventureRequestMeal({epoch:1}),false);c.adventureKeyboardHeld.clear();
 c.v.meals.preferred=null;assert.equal(await c.adventureRequestMeal({epoch:1}),false);
 assert.deepEqual(calls,[["eatMeal","honeyBread"],["eatMeal","riverSoup"]]);
});

test("workshop pending cue waits for another game day after actual completed shift and clears after midnight",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="shi");let now=100000;for(const id of ["moss1","moss2","moss3"])now=defeat(w,id,now);
 advanceLife(w);advanceLife(w);assert.equal(professionView(w,n).minutes,30);now=defeat(w,"moss1",now);
 movePlayer(w,{x:36,y:8});assert.equal(workshopMaterialView(w).entries.find(e=>e.item==="mossGel").surplus,1);
 const coins=w.player.coins;workshopMaterialAction(w,{operation:"deposit",item:"mossGel",quantity:1});assert.equal(workshopMaterialView(w).nextWorkDay,false);
 advanceLife(w);const work=professionView(w,n);assert.equal(work.complete,true);const v=workshopMaterialView(w);assert.equal(v.pending,"mossGel");assert.equal(v.nextWorkDay,true);assert.equal(v.complete,0);
 const noProof=structuredClone(w);noProof.events=noProof.events.filter(e=>e.id!==work.eventId);assert.equal(workshopMaterialView(noProof).nextWorkDay,false);
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({workshopMaterialView,workshopMaterialSourceHTML:()=>"",esc:String});vm.runInContext(source.slice(source.indexOf("function workshopMaterialHTML("),source.indexOf("async function runWorkshopMaterial(")),c);
 assert.match(c.workshopMaterialHTML(w,adventureView(w),false),/今日完整工坊工作已完成；需等待下个游戏日的完整工作/);assert.doesNotMatch(c.workshopMaterialHTML(noProof,adventureView(noProof),false),/需等待下个游戏日/);
 while(w.minute<1440)advanceLife(w);assert.equal(workshopMaterialView(w).pending,"mossGel");assert.equal(workshopMaterialView(w).nextWorkDay,false);
 for(let i=0;i<7*48&&workshopMaterialView(w).pending;i++)advanceLife(w);assert.equal(workshopMaterialView(w).complete,1);assert.equal(workshopMaterialView(w).nextWorkDay,false);assert.equal(w.player.coins,coins+4);
});

test("rune wisp targets a fixed legal ground cross from three cells and never tracks a moving player",()=>{
 const make=(x=73,y=5)=>{const w=initialWorld();w.player.adventure={xp:504,focus:3};movePlayer(w,{x,y});const v=adventureView(w,100000);assert.equal(adventureThreatCandidate(w,v).id,"wisp2");return w};
 const pulse=(w,n)=>adventureAction(w,{operation:"pulse",aimX:0,aimY:0,damage:999},n);
 const m=w=>find(w,"wisp2"),hp=w=>adventureState(w).hp,t=w=>adventureState(w).wildThreat;
 let w=make(),base=hp(w),coins=w.player.coins,peer=initialWorld(),peerBefore=structuredClone(peer);
 assert.equal(m(w).near,false);assert.equal(m(w).dangerNear,true);assert.throws(()=>strike(w,"wisp2",100000),/相邻/);
 pulse(w,100000);assert.deepEqual([t(w).aimX,t(w).aimY,t(w).nextAt],[73,5,102200]);assert.equal(adventureThreatTiles(m(w),t(w)).length,5);assert.equal(adventureThreatTiles(m(w)).length,0);
 const marks=adventureThreatTiles(m(w),t(w)),pos={x:m(w).x,y:m(w).y};assert.ok(marks.every(p=>adventureDistance({x:73,y:5},p)<=1));assert.equal(adventureThreatHits(w.player,m(w),m(w),t(w)),true);
 movePlayerPath(w,{steps:[{x:74,y:5},{x:74,y:6}]});assert.equal(m(w).dangerNear,false);assert.deepEqual({x:m(w).x,y:m(w).y},pos);assert.deepEqual(adventureThreatTiles(m(w),t(w)),marks);
 w=JSON.parse(JSON.stringify(w));assert.deepEqual(adventureThreatTiles(m(w),t(w)),marks);
 assert.equal(pulse(w,102199).adventureThreatEffect,undefined);assert.match(pulse(w,102200).receipt,/未受到伤害/);assert.equal(hp(w),base);assert.equal(t(w).phase,"recover");assert.equal(w.player.coins,coins);assert.deepEqual(peer,peerBefore);
 pulse(w,t(w).nextAt);assert.deepEqual([t(w).aimX,t(w).aimY],[74,6]);
 const stay=make();pulse(stay,100000);movePlayerPath(stay,{steps:[{x:74,y:5}]});assert.equal(m(stay).dangerNear,true);assert.equal(pulse(stay,102199).adventureThreatEffect,undefined);assert.equal(pulse(stay,102200).adventureThreatEffect.damage,m(stay).retaliation);assert.equal(hp(stay),base-m(stay).retaliation);
 const back=make();pulse(back,100000);movePlayerPath(back,{steps:[{x:74,y:5},{x:74,y:6},{x:73,y:6},{x:73,y:5}]});assert.equal(m(back).dangerNear,true);assert.ok(pulse(back,102200).adventureThreatEffect);
 const away=make();pulse(away,100000);const d=adventureAction(away,{operation:"dodge",direction:"away"},101000);assert.equal(d.dodge.escaped,true);assert.equal(m(away).dangerNear,false);assert.match(pulse(away,102200).receipt,/未受到伤害/);
 const edge=make(74,5);pulse(edge,100000);assert.ok(adventureThreatTiles(m(edge),t(edge)).every(p=>p.x<=74&&p.x>=68&&p.y>=2&&p.y<=8));assert.equal(adventureThreatTiles(m(edge),t(edge)).length,4);
});

test("rune warnings reject bad old or out-of-zone aim, preserve real active marks, and require actual threatened melee guard",()=>{
 const make=()=>{const w=initialWorld();w.player.adventure={xp:504,focus:3};movePlayer(w,{x:73,y:5});adventureAction(w,{operation:"pulse"},100000);return w};
 for(const bad of [{aimX:99},{aimX:68,aimY:2},{aimY:2.5},{aimX:undefined},{nextAt:101250}]){
  const w=make(),hp=adventureState(w).hp;Object.assign(w.player.adventure.wildThreat,bad);
  assert.equal(adventureState(w).wildThreat,undefined);const r=adventureAction(w,{operation:"pulse"},102200);assert.equal(r.adventureThreatEffect,undefined);assert.equal(adventureState(w).hp,hp);
 }
 const w=make(),m=()=>find(w,"wisp2",101600);
 movePlayerPath(w,{steps:[{x:74,y:5},{x:74,y:6},{x:74,y:7}]});assert.equal(m().near,true);assert.equal(m().dangerNear,false);assert.equal(m().guardEligible,false);assert.throws(()=>adventureAction(w,{operation:"guardStrike",target:"wisp2"},101600),/预警/);
 const eligible=initialWorld();eligible.player.adventure={xp:504,focus:3};movePlayer(eligible,{x:73,y:6});adventureAction(eligible,{operation:"pulse"},100000);assert.equal(find(eligible,"wisp2",101600).guardEligible,true);adventureAction(eligible,{operation:"guardStrike",target:"wisp2"},101600);const hit=adventureAction(eligible,{operation:"pulse"},102200).adventureThreatEffect;assert.equal(hit.guarded,true);assert.equal(hit.damage,find(eligible,"wisp2").guardCounter);
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({ADVENTURE_RHYTHMS,ADVENTURE_PULSE_GAP_MS:5000,adventureThreatProgress,adventureRuneCaster,adventureTideLine,adventureOuterRing});vm.runInContext(source.slice(source.indexOf("function adventureWarningPose("),source.indexOf("function drawAdventureWarningClock(")),c);
 const active=make(),view=adventureView(active,100000),warning=c.adventureWarningPose(view.wildThreat,find(active,"wisp2"),100000);
 assert.equal(warning.pose,"雾纹定印");assert.equal(warning.rune,true);assert.equal(warning.label,"2.2秒");
});

test("current mark escape HUD stays conditional on actual marked range, keeps a live cast and rewarns on return",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({});
 vm.runInContext(source.slice(source.indexOf("function adventureMarkEscaped("),source.indexOf("function updateAdventureHUD(")),c);
 const w=initialWorld();w.player.adventure={xp:672};movePlayer(w,{x:72,y:5});adventureAction(w,{operation:"pulse"},100000);
 const read=()=>{const v=adventureView(w,100000),t=v.wildThreat,m=v.monsters.find(a=>a.id===t?.id);return {v,t,m,result:c.adventureMarkEscaped(v,t,m)}};
 assert.equal(read().result,false);const before=adventureState(w).hp;
 movePlayerPath(w,{steps:[{x:72,y:6},{x:72,y:7}]});let state=read();assert.equal(state.t.phase,"windup");assert.equal(state.m.dangerNear,false);assert.equal(state.result,true);assert.equal(adventureState(w).hp,before);
 const {v,t,m}=state;assert.equal(c.adventureMarkEscaped(v,t,{...m,dangerNear:undefined}),false);assert.equal(c.adventureMarkEscaped(v,t,{...m,dangerNear:true}),false);assert.equal(c.adventureMarkEscaped(v,{...t,phase:"recover"},m),false);assert.equal(c.adventureMarkEscaped(v,t,{...m,available:false}),false);assert.equal(c.adventureMarkEscaped({...v,zone:null},t,m),false);
 movePlayerPath(w,{steps:[{x:72,y:6},{x:72,y:5}]});assert.equal(read().result,false);assert.equal(adventureState(w).hp,before);
 const hit=adventureAction(w,{operation:"pulse"},102600);assert.ok(hit.adventureThreatEffect.damage>0);assert.equal(read().result,false);
 const css=readFileSync("src/index.html","utf8");assert.match(css,/#combatThreatStatus\[data-safe-mark="true"\]/);assert.match(source,/已离开标记，勿返回/);assert.match(source,/threat\.dataset\.danger=String\(t\?\.phase==="windup"&&!safeMark\)/);
});

test("real sample news passes from artisan to a listener and then one distinct neighbor, with bounded evidence and no fabricated witness",()=>{
 const w=initialWorld();let now=100000;for(const id of ["moss1","moss2","moss3"])now=defeat(w,id,now);w.minute+=60;now=defeat(w,"moss1",now);movePlayer(w,{x:36,y:8});workshopMaterialAction(w,{operation:"deposit",item:"mossGel",quantity:1});
 const coinsAfterDeposit=w.player.coins;assert.deepEqual(workshopMaterialRelays(w),[]);assert.deepEqual(workshopMaterialWordOfMouth(w,"mossGel"),[]);let relay;
 for(let i=0;i<21*48&&!relay;i++){advanceLife(w);relay=workshopMaterialRelays(w)[0]}
 assert.ok(relay,"naturally occurring second actual conversation");
 const sample=workshopMaterialView(w).entries[0].record,share=workshopMaterialShares(w).find(r=>r.item==="mossGel");
 assert.equal(relay.item,"mossGel");assert.equal(relay.sampleId,sample.completedId);assert.equal(relay.shareId,share.eventId);assert.equal(relay.senderId,share.listenerId);assert.equal(new Set(["shi",relay.senderId,relay.receiverId]).size,3);assert.ok(relay.eventId>share.eventId);assert.ok(relay.at>=share.at);
 const e=w.events.find(e=>e.id===relay.eventId);assert.equal(e.kind,"social");assert.equal(e.source,"rule");assert.equal(e.dialogue[0].id,relay.senderId);assert.equal(e.dialogue[1].id,relay.receiverId);assert.match(e.dialogue[0].text,/砾石亲口告诉我/);assert.match(e.dialogue[1].text,/没有自己亲眼看见/);assert.deepEqual(e.evidenceIds.slice(0,2),[share.eventId,sample.completedId]);assert.equal(e.evidenceSnapshots[0].eventId,share.eventId);
 const sender=w.npcs.find(n=>n.id===relay.senderId),receiver=w.npcs.find(n=>n.id===relay.receiverId),other=w.npcs.find(n=>!["shi",relay.senderId,relay.receiverId].includes(n.id));
 assert.match(ruleReply(w,sender,"工坊试片进度").reply,/砾石曾亲口告诉我/);
 const answer=ruleReply(w,receiver,"工坊试片进度");assert.ok(answer.reply.includes(sender.name+"向我转述"));assert.match(answer.reply,/没有参与制作或亲眼看见/);assert.deepEqual(answer.evidenceIds,[relay.eventId]);assert.doesNotMatch(ruleReply(w,other,"工坊试片进度").reply,/转述了|亲口告诉我/);
 assert.deepEqual(workshopMaterialView(w).entries[0].wordOfMouth,["砾石",sender.name,receiver.name]);assert.equal(w.player.coins,coinsAfterDeposit);assert.equal(receiver.memory.some(m=>m.type==="workshopMaterial"&&m.itemId==="mossGel"),false);
 const restored=JSON.parse(JSON.stringify(w));restored.events=[];assert.deepEqual(workshopMaterialRelays(restored),[relay]);assert.match(ruleReply(restored,restored.npcs.find(n=>n.id===receiver.id),"工坊试片进度").reply,/转述/);
 for(const bad of [{receiverId:"shi"},{receiverId:relay.senderId},{senderId:"shi"},{shareId:relay.sampleId},{eventId:relay.shareId},{at:share.at-30}]){
  const malformed=structuredClone(w);Object.assign(malformed.workshopMaterialRelays[0],bad);assert.deepEqual(workshopMaterialRelays(malformed),[]);assert.equal(workshopMaterialWordOfMouth(malformed,"mossGel").length,2);
 }
 const missing=structuredClone(w);missing.workshopMaterialShares=[];assert.deepEqual(workshopMaterialRelays(missing),[]);
 const mismatch=structuredClone(w);mismatch.events.find(e=>e.id===relay.eventId).evidenceIds=[];assert.deepEqual(workshopMaterialRelays(mismatch),[]);
 const unaware=structuredClone(w);unaware.npcs.find(n=>n.id===receiver.id).memory=[];assert.doesNotMatch(workshopMaterialReply(unaware,unaware.npcs.find(n=>n.id===receiver.id)).reply,/向我转述/);
 for(let i=0;i<7*48;i++)advanceLife(w);assert.equal(workshopMaterialRelays(w).filter(r=>r.item==="mossGel").length,1);
 const before=structuredClone(w);delete w.workshopMaterialRelays;assert.deepEqual(workshopMaterialRelays(w),[]);assert.equal(Object.hasOwn(w,"workshopMaterialRelays"),false);assert.equal(before.workshopMaterialRelays.length,1);
});

test("optional ruins route is explicitly opt-in from the completed handbook and has independent map tracking",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({trackedQuest:"off",esc:s=>String(s)});
 vm.runInContext(source.slice(source.indexOf("function adventureTrainingPanelHTML("),source.indexOf("function quickAdventureTrainingMarkup(")),c);
 const story={trained:true,current:null,complete:4,total:4,title:"岚石守望者"},v={status:"complete"};
 let html=c.adventureTrainingPanelHTML(v,false,story);assert.match(html,/data-ruins-adventure-track aria-pressed="false"/);assert.match(html,/继续探索云廊遗迹/);assert.match(html,/四幕冒险均已认证/);
 c.trackedQuest="ruinsAdventure";html=c.adventureTrainingPanelHTML(v,false,story);assert.match(html,/data-ruins-adventure-track aria-pressed="true"/);assert.match(html,/结束遗迹探索 · 自由生活/);assert.match(html,/冒险主线 4\/4/);
 const w=initialWorld(),target={kind:"adventureEquip",id:"echoBlade",x:w.player.x,y:w.player.y,radius:0,legal:true};
 const nav=readFileSync("src/navigation.js","utf8"),n=vm.createContext({adventureRuinsGuide:()=>({target}),mapLegalRadiusRoute});
 vm.runInContext(nav.slice(nav.indexOf("function questTarget("),nav.indexOf("function visualTravel(")),n);
 assert.equal(n.questTarget(w,"ruinsAdventure").id,"echoBlade");assert.equal(n.questRoute(w,"ruinsAdventure").path.length,0);
});

test("public patrol board requires two different real daily completions, a legal plaza visit, and explicit anonymous reporting",async()=>{
 const env={DB:mkDB()},origNow=Date.now,oldFetch=globalThis.fetch;let now=origNow(),providerCalls=0;Date.now=()=>now;globalThis.fetch=async()=>{providerCalls++;throw Error("public notice must stay free")};
 const call=async(uid,world="public",body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const request=(uid,s,type,data,world="public")=>call(uid,world,{revision:s.revision,playerRevision:s.playerRevision,type,...data});
 const state=async uid=>(await call(uid)).j;
 const report=(uid,s,extra={})=>request(uid,s,"patrolReport",{operation:"report",day:s.world.patrolReport.day,...extra});
 async function finish(uid){
  let a=await state(uid);
  const act=async(type,data)=>{const r=await request(uid,a,type,data);assert.equal(r.status,200,r.j.error);a=r.j;return a};
  const adv=(operation,data={})=>act("adventure",{operation,...data}),go=p=>act("move",{x:p.x,y:p.y}),near=()=>go(a.world.npcs.find(n=>n.id==="shi"));
  const win=async id=>{await go(find(a.world,id,now));for(let i=0;i<12;i++){now+=600;await adv("strike",{target:id});if(a.adventureEffect?.victory)return}throw Error("fixture did not win")};
  await near();await adv("acceptTraining");await win("moss1");await near();await adv("claimTraining");
  await adv("acceptDailyPatrol",{patrol:"grove-watch"});await win("moss2");await win("moss3");await near();await adv("claimDailyPatrol",{patrol:"grove-watch"});
  assert.equal(a.world.patrolReport.qualified,true);assert.equal(a.world.patrolReport.count,0);
  assert.equal((await report(uid,a)).status,400); // workshop is not the plaza
  await go({x:12,y:10});assert.equal(a.world.patrolReport.near,true);return a;
 }
 try{
  let c=await state("report-observer");assert.equal(c.world.patrolReport.qualified,false);
  assert.equal((await report("report-observer",c,{proof:999999,publicId:"fake"})).status,400);
  let a=await finish("report-a"),b=await finish("report-b");
  a=await state("report-a");b=await state("report-b");const coinsA=a.world.player.coins,coinsB=b.world.player.coins;
  const concurrent=await Promise.all([report("report-a",a),report("report-a",a)]);
  assert.deepEqual(concurrent.map(r=>r.status).sort(),[200,409]);
  a=await state("report-a");b=await state("report-b");c=await state("report-observer");
  assert.equal(a.world.patrolReport.joined,true);assert.equal(a.world.patrolReport.count,1);assert.equal(b.world.patrolReport.joined,false);
  assert.equal((await report("report-a",a)).status,400);assert.equal(c.world.patrolReport.count,1);
  assert.equal((await report("report-b",b)).status,200);a=await state("report-a");b=await state("report-b");c=await state("report-observer");
  for(const v of [a,b,c]){assert.equal(v.world.patrolReport.count,2);assert.equal(v.world.patrolReport.complete,true);assert.equal(v.world.events.filter(e=>e.eventType==="publicPatrolReportCompleted").length,1);assert.ok(!("patrolReportRecord" in v.world));assert.equal(v.model.canUseAI,false);assert.ok(!JSON.stringify(v.world.patrolReport).includes(a.world.player.publicId));}
  assert.equal(a.world.player.coins,coinsA);assert.equal(b.world.player.coins,coinsB);
  assert.equal(a.world.events.filter(e=>e.eventType==="patrolReportReceipt").length,1);assert.equal(b.world.events.filter(e=>e.eventType==="patrolReportReceipt").length,1);assert.equal(c.world.events.filter(e=>e.eventType==="patrolReportReceipt").length,0);
  assert.deepEqual(c.world.patrolReport.readers,[]);
  for(let i=0;i<10&&!c.world.patrolReport.readers.length;i++){now+=8000;const tick=await request("report-observer",c,"ruleStep",{});assert.equal(tick.status,200,tick.j.error);c=tick.j;}
  assert.ok(c.world.patrolReport.readers.length,"a resident must actually encounter the plaza notice");
  const reader=c.world.npcs.find(n=>n.id===c.world.patrolReport.readers[0].id),m=reader.memory.find(m=>m.type==="patrolNotice");assert.ok(m?.evidenceIds?.length===1);
  const visited=await request("report-observer",c,"move",{x:reader.x,y:reader.y});assert.equal(visited.status,200,visited.j.error);c=visited.j;
  const chat=await request("report-observer",c,"chat",{npc:reader.id,message:"共同巡护公告",mode:"ai"});assert.equal(chat.status,200,chat.j.error);assert.match(chat.j.reply,/没有亲眼见到战斗/);assert.equal(chat.j.usage,undefined);assert.deepEqual(chat.j.world.npcs.find(n=>n.id===reader.id).chat.at(-1).evidenceIds,[m.eventId]);
  assert.ok(!JSON.stringify(chat.j.world.patrolReport).includes(a.world.player.publicId));
  c=chat.j;for(let i=0;i<16&&!c.world.patrolReport.relays?.length;i++){now+=8000;const tick=await request("report-observer",c,"ruleStep",{});assert.equal(tick.status,200,tick.j.error);c=tick.j;}
  const relay=c.world.patrolReport.relays[0];assert.ok(relay&&relay.reportId<relay.readId&&relay.readId<relay.eventId);const hearer=c.world.npcs.find(n=>n.id===relay.listenerId),sourceReader=c.world.npcs.find(n=>n.id===relay.speakerId);assert.ok(hearer.memory.some(m=>m.eventId===relay.eventId&&m.patrolNoticeShare?.readId===relay.readId));assert.ok(sourceReader.memory.some(m=>m.eventId===relay.readId&&m.type==="patrolNotice"));assert.ok(!JSON.stringify(c.world.patrolReport).includes(a.world.player.publicId)&&!JSON.stringify(c.world.patrolReport).includes(b.world.player.publicId));
  Object.assign(env,{LLM_PUBLIC_AI:"true",LLM_PER_USER_CAP:"50",LLM_GLOBAL_CAP:"500",LLM_API_KEY:"test-only",LLM_ENDPOINT:"https://api.siliconflow.cn/v1/chat/completions",LLM_MODEL:"test-model"});const approach=await request("report-observer",c,"move",{x:hearer.x,y:hearer.y});assert.equal(approach.status,200);const heard=await request("report-observer",approach.j,"chat",{npc:hearer.id,message:"听谁说过共同巡护公告？",mode:"ai"});assert.equal(heard.status,200,heard.j.error);assert.match(heard.j.reply,/听来的消息，不是我亲自看见公告或战斗/);assert.deepEqual(heard.j.world.npcs.find(n=>n.id===hearer.id).chat.at(-1).evidenceIds,[relay.eventId]);assert.equal(heard.j.model.globalUsed,0);assert.equal(heard.j.usage,undefined);
  const personal=(await call("report-a","private")).j;assert.equal(personal.world.patrolReport,undefined);assert.equal((await request("report-a",personal,"patrolReport",{operation:"report",day:0},"private")).status,400);
  await env.DB.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.minute',1440) WHERE id=1").bind().run();
  a=await state("report-a");assert.equal(a.world.patrolReport.day,1);assert.equal(a.world.patrolReport.count,0);assert.equal(a.world.patrolReport.qualified,false);assert.equal((await report("report-a",a,{day:0})).status,409);
 assert.equal(providerCalls,0);
 }finally{Date.now=origNow;globalThis.fetch=oldFetch}
});

test("residents acquire anonymous patrol notice only from legal actual traces after verifiable public completion",async()=>{
 const {patrolReportSource,patrolReportReadDistance,residentPatrolReportTick,patrolReportMemory,PUBLIC_PATROL_BOARD,ruleReply}=await import("../worker/index.js");
 const w=initialWorld();delete w.player;delete w.quest;const day=Math.floor(w.minute/1440),prior=w.minute;
 for(const n of w.npcs){n.action="rest";delete n.destination}
 const [a,b,c]=w.npcs;a.action="wander";b.action="wander";c.action="wander";
 Object.assign(a,PUBLIC_PATROL_BOARD);Object.assign(b,PUBLIC_PATROL_BOARD);Object.assign(c,{x:40,y:10});
 assert.equal(patrolReportReadDistance(a),0);assert.equal(patrolReportReadDistance(c),null);
 const traces=new Map([[a.id,[{x:a.x,y:a.y}]],[b.id,[{x:2,y:7},{x:b.x,y:b.y}]],[c.id,[{x:c.x,y:c.y}]]]);
 w.minute+=30;residentPatrolReportTick(w,prior,traces);assert.equal(a.memory.filter(patrolReportMemory).length,0);
 const source={id:++w.seq,at:w.minute,eventType:"publicPatrolReportCompleted",kind:"festival",day,placeId:"plaza",participantsCount:2,text:"两位旅人分别完成了今日野外巡护，星灯广场的共同巡护公告已集齐！"};
 w.patrolReportRecord={day,ids:["synthetic-a","synthetic-b"]};assert.equal(patrolReportSource(w),null);
 w.events.push(source);assert.equal(patrolReportSource(w).id,source.id); // exact old saved completion
 residentPatrolReportTick(w,prior,traces);assert.equal(a.memory.filter(patrolReportMemory).length,0); // before the completion
 w.patrolReportRecord.completedEventId=source.id;w.patrolReportRecord.completedAt=source.at;
 const now=w.minute;w.minute+=30;residentPatrolReportTick(w,now,traces);
 const m=a.memory.find(patrolReportMemory);assert.ok(m);assert.deepEqual(m.evidenceIds,[source.id]);assert.equal(m.evidenceSnapshots[0].text,source.text);assert.equal(b.memory.filter(patrolReportMemory).length,0);assert.equal(c.memory.filter(patrolReportMemory).length,0);
 assert.match(m.text,/没有亲眼见到战斗/);assert.ok(!m.text.includes("synthetic-"));
 residentPatrolReportTick(w,now,traces);assert.equal(a.memory.filter(patrolReportMemory).length,1);
 // After log rotation, new-format source records retain the original public evidence.
 w.events=[];assert.equal(patrolReportSource(w).id,source.id);
 const p={...w,player:{name:"tester"},patrolReport:{complete:true}};
 assert.match(ruleReply(p,a,"共同巡护公告").reply,/匿名登记/);assert.deepEqual(ruleReply(p,a,"共同巡护公告").evidenceIds,[m.eventId]);
 assert.match(ruleReply(p,b,"共同巡护公告").reply,/还没有亲自看到/);assert.deepEqual(ruleReply(p,b,"共同巡护公告").evidenceIds,[]);
 assert.match(ruleReply({...p,patrolReport:undefined},a,"共同巡护公告").reply,/只在公共小镇/);
 w.minute=1440;residentPatrolReportTick(w,1410,traces);assert.equal(a.memory.filter(patrolReportMemory).length,1);assert.equal(patrolReportSource(w),null);
});


test("accepted deferred normal attack updates the existing buffer button before movement or pulse resolves",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),b={dataset:{input:"idle"},textContent:"⚔ 普攻 · J"},calls=[],c=vm.createContext({$:()=>b,W:{player:{}},worldEpoch:1,worldMode:"public",adventurePanelOpen:false,adventurePulseInFlight:false,adventureQueuedStrike:null,adventureStrideAttack:null,adventureStrideCommit:false,adventureSelected:null,adventureFreeSwing:null,heldKeys:new Map([["d",[1,0]]]),keyPosition:{x:53,y:26},keyboardSending:true,performance:{now:()=>1000},adventureControlNow:()=>100000,adventureContextCurrent:x=>x?.epoch===1&&x?.mode==="public",adventureUILocked:()=>false,adventureView:()=>({zone:{id:"grove"},cooldown:0,monsters:[]}),adventureSwingCooldown:()=>false,keyboardTick:()=>calls.push(b.dataset.input),runAdventureAction:()=>calls.push("hit")});
 vm.runInContext(source.split("let lastAdventureTick")[0].replace(/^[\s\S]*?(?=function adventureShowQueuedAttack)/,"").split("function adventureStridePending")[0],c);
 // Dependencies evaluated by the full fixture below; isolate the narrow UI
 // helper without assuming a simulated attack or server response.
 c.adventureMayReplaceIntent=()=>true;c.adventureInputAllowed=()=>true;
 const session={epoch:1,mode:"public",keyboardInput:true};
 assert.equal(await c.requestAdventureInput(session,"freeStrike",null),true);assert.equal(b.dataset.input,"queued");assert.equal(b.textContent,"⚔ 已缓冲 · J");assert.deepEqual(calls,["queued"]);assert.equal(c.adventureStrideAttack.op,"freeStrike");
 c.adventureStrideAttack=null;c.heldKeys.clear();c.keyPosition=null;c.keyboardSending=false;c.adventurePulseInFlight=true;b.dataset.input="idle";b.textContent="⚔ 普攻 · J";
 assert.equal(await c.requestAdventureInput(session,"freeStrike",null),true);assert.equal(b.dataset.input,"queued");assert.equal(c.adventureQueuedStrike.op,"freeStrike");assert.deepEqual(calls,["queued"]);
 b.dataset.input="idle";b.textContent="保持";c.adventureShowQueuedAttack("dodge");assert.equal(b.textContent,"保持");
});

test("sentinel real shockwave miss opens exactly one timed counter, hit and expired opportunities do not",()=>{
 const mk=()=>{const w=initialWorld();w.player.adventure={xp:672,focus:3,owned:["echoBlade","skyArmor"],gear:{weapon:"echoBlade",armor:"skyArmor"}};movePlayer(w,{x:72,y:5});return w};
 const pulse=(w,t)=>adventureAction(w,{operation:"pulse"},t),start=100000,end=102600;
 const prepare=()=>{const w=mk();pulse(w,start);adventureAction(w,{operation:"dodge",direction:"south"},101000);const hp=adventureState(w).hp;
  assert.equal(find(w,"ruinSentinel",102599).counterBonus,undefined);assert.match(pulse(w,end).receipt,/反击机会/);assert.equal(adventureState(w).hp,hp);
  assert.equal(adventureState(w).wildThreat.counterReady,true);const saved=JSON.parse(JSON.stringify(w));movePlayerPath(saved,{steps:[{x:72,y:6},{x:72,y:5},{x:72,y:4}]});assert.equal(find(saved,"ruinSentinel",end+300).near,true);return saved};
 const w=prepare(),t=end+300,m=find(w,"ruinSentinel",t),before=adventureState(w),coins=w.player.coins;assert.equal(m.counterBonus,Math.max(2,Math.min(6,Math.floor(m.damage/4))));assert.equal(find(w,"ruinSentinel",t+0.25).counterBonus,m.counterBonus,"browser server-clamped fractional performance clock must display the same opening");assert.equal(find(w,"ruinSentinel",end+2600).counterBonus,undefined);
 const one=strike(w,"ruinSentinel",t);assert.equal(one.adventureEffect.damage,m.damage+m.counterBonus);assert.equal(one.adventureEffect.recoveryBonus,m.counterBonus);assert.equal(w.player.coins,coins);assert.equal(adventureState(w).xp,before.xp);assert.equal(adventureState(w).loot.echoShard,0);assert.equal(adventureState(w).wildThreat.counterReady,undefined);
 const next=strike(w,"ruinSentinel",t+600);assert.equal(next.adventureEffect.damage,m.damage);assert.equal(next.adventureEffect.recoveryBonus,undefined);
 const power=prepare(),pm=find(power,"ruinSentinel",t),ps=adventureAction(power,{operation:"powerStrike",target:"ruinSentinel"},t);assert.equal(ps.adventureEffect.damage,pm.powerDamage+pm.counterBonus);assert.equal(adventureState(power).focus,0);assert.equal(adventureState(power).wildThreat.counterReady,undefined);
 const late=prepare(),expired=end+2600;assert.equal(find(late,"ruinSentinel",expired).counterBonus,undefined);const lateHit=strike(late,"ruinSentinel",expired);assert.equal(lateHit.adventureEffect.recoveryBonus,undefined);assert.equal(lateHit.adventureEffect.damage,m.damage);
 const hit=mk();pulse(hit,start);const received=pulse(hit,end);assert.ok(received.adventureThreatEffect.damage>0);assert.equal(adventureState(hit).wildThreat.counterReady,undefined);movePlayerPath(hit,{steps:[{x:72,y:4}]});assert.equal(strike(hit,"ruinSentinel",t).adventureEffect.recoveryBonus,undefined);
 const old=prepare();delete old.player.adventure.wildThreat.counterReady;assert.equal(find(old,"ruinSentinel",t).counterBonus,undefined);
 const escaped=prepare();movePlayer(escaped,{x:12,y:10});assert.equal(adventureState(escaped).wildThreat,undefined);assert.equal(find(escaped,"ruinSentinel",t).counterBonus,undefined);
 const invalid=prepare();invalid.player.adventure.wildThreat.phase="windup";assert.equal(find(invalid,"ruinSentinel",t).counterBonus,undefined);
});

test('tactical apprenticeship records real K damage, resolved L block and H escape, not button presses or free rewards',async()=>{
 const {adventureTacticsView,adventureTacticsRecord}=await import('../worker/index.js'),w=initialWorld();let now=100000;const V=()=>adventureView(w,now),S=()=>adventureState(w),act=(operation,extra={},ms=600)=>adventureAction(w,{operation,...extra},now+=ms),shi=()=>movePlayer(w,w.npcs.find(n=>n.id==='shi'));
 shi();assert.throws(()=>act('acceptTactics'),/Lv.2/);act('acceptTraining');now=defeat(w,'moss1',now);now=defeat(w,'moss2',now);shi();act('claimTraining');assert.ok(V().tacticsView.canAccept);act('acceptTactics');assert.equal(V().tacticsView.status,'active');assert.throws(()=>act('claimTactics'),/技巧进度/);go(w,'bat1');act('pulse',{},100);const due=S().wildThreat.nextAt;now=due-350;const armed=adventureAction(w,{operation:'guardStrike',target:'bat1'},now);assert.ok(armed.adventureEffect.guardArmed);assert.equal(V().tacticsView.progress,0);now=due;const blocked=adventureAction(w,{operation:'pulse'},now);assert.ok(blocked.adventureThreatEffect.blocked>0);assert.equal(V().tacticsView.record.proofs.guard.value,blocked.adventureThreatEffect.blocked);assert.equal(V().tacticsView.progress,1);act('strike',{target:'bat1'});assert.equal(V().focus,3);act('powerStrike',{target:'bat1'});assert.equal(V().tacticsView.progress,2);
 go(w,'bat2');act('dodge',{direction:'east'});assert.equal(V().tacticsView.progress,2);go(w,'bat2');act('pulse',{},1900);assert.equal(S().wildThreat.phase,'windup');act('dodge',{direction:'away'},100);assert.equal(V().tacticsView.progress,3);assert.equal(V().tacticsView.status,'ready');assert.throws(()=>act('claimTactics'),/技巧进度/);shi();const before={xp:V().xp,coins:w.player.coins,loot:structuredClone(V().loot),hp:V().hp,focus:V().focus};act('claimTactics');assert.equal(V().tacticsView.status,'complete');assert.deepEqual({xp:V().xp,coins:w.player.coins,loot:V().loot,hp:V().hp,focus:V().focus},before);assert.throws(()=>act('claimTactics'));assert.equal(adventureTacticsView(JSON.parse(JSON.stringify(w))).status,'complete');const malformed=structuredClone(w);malformed.player.adventure.tactics.proofs.power.monsterId='__proto__';assert.equal(adventureTacticsRecord(malformed).proofs.power,undefined);assert.equal(adventureTacticsRecord(malformed).completionEventId,undefined);
 const record=structuredClone(V().tacticsView.record);for(let i=0;i<100;i++)advanceLife(w,200000+i*7000);assert.ok(!w.events.some(e=>e.id===record.acceptedEventId));assert.deepEqual(adventureTacticsView(JSON.parse(JSON.stringify(w))).record,record);
});
test('certified precision guard requires real basic-melee warning, exact server-time window, and one spent focus',()=>{
 const w=initialWorld();let now=100000;const V=()=>adventureView(w,now),S=()=>adventureState(w),act=(operation,extra={},ms=600)=>adventureAction(w,{operation,...extra},now+=ms),shi=()=>movePlayer(w,w.npcs.find(n=>n.id==='shi'));
 shi();act('acceptTraining');now=defeat(w,'moss1',now);now=defeat(w,'moss2',now);shi();act('claimTraining');act('acceptTactics');
 go(w,'bat1');act('pulse',{},100);now=S().wildThreat.nextAt-350;adventureAction(w,{operation:'guardStrike',target:'bat1'},now);now=S().wildThreat.nextAt;assert.equal(adventureAction(w,{operation:'pulse'},now).adventureThreatEffect.precisionGuard,undefined);
 act('strike',{target:'bat1'});act('powerStrike',{target:'bat1'});go(w,'bat2');act('dodge',{direction:'east'});go(w,'bat2');act('pulse',{},1900);act('dodge',{direction:'away'},100);assert.equal(V().tacticsView.status,'ready');shi();act('claimTactics');assert.equal(V().tacticsView.status,'complete');
 for(let i=0;i<6&&V().monsters.find(m=>m.id==='bat2').behavior==='returning';i++)advanceLife(w,now+=7000);assert.notEqual(V().monsters.find(m=>m.id==='bat2').behavior,'returning');go(w,'bat2');const strike=act('strike',{target:'bat2'});assert.equal(strike.adventureEffect.victory,false);assert.ok(S().focus>=1);now=S().wildThreat.nextAt;adventureAction(w,{operation:'pulse'},now);now=S().wildThreat.nextAt;adventureAction(w,{operation:'pulse'},now);assert.equal(S().wildThreat.phase,'windup');
 const due=S().wildThreat.nextAt,base=JSON.parse(JSON.stringify(w)),pick=(q,t)=>adventureView(q,t).monsters.find(m=>m.id==='bat2');
 assert.equal(pick(base,due-451).precisionGuardReady,undefined);assert.equal(pick(base,due-450).precisionGuardReady,true);assert.equal(pick(base,due-1).precisionGuardReady,true);assert.equal(pick(base,due).precisionGuardReady,undefined);
 for(const [offset,precise,trained] of [[451,false,true],[450,true,true],[1,true,true],[200,false,false]]){
  const q=structuredClone(base);if(!trained)delete q.player.adventure.tactics;
  const before=adventureState(q),coins=q.player.coins,expected=pick(q,due-offset);
  assert.equal(!!expected.precisionGuardReady,precise);const guard=adventureAction(q,{operation:'guardStrike',target:'bat2'},due-offset);assert.equal(guard.adventureEffect.victory,false);assert.ok(guard.adventureEffect.guardArmed);assert.equal(adventureState(q).focus,before.focus-1);assert.equal(adventureState(q).hp,before.hp);
  const saved=JSON.parse(JSON.stringify(q));assert.equal(!!pick(saved,due-offset).precisionGuardArmed,precise);const expectedLoss=precise?0:expected.guardCounter;
  const resolved=adventureAction(saved,{operation:'pulse'},due);assert.equal(!!resolved.adventureThreatEffect.precisionGuard,precise);if(precise)assert.match(resolved.receipt,/精准格挡 .*生命未减少/);assert.equal(resolved.adventureThreatEffect.damage,expectedLoss);assert.equal(adventureState(saved).hp,before.hp-expectedLoss);assert.equal(saved.player.coins,coins);assert.equal(adventureState(saved).xp,before.xp);assert.deepEqual(adventureState(saved).loot,before.loot);assert.equal(adventureState(saved).wildThreat.phase,'recover');
  assert.equal(adventureAction(saved,{operation:'pulse'},due+1).adventureThreatEffect,undefined);
 }
 const late=structuredClone(base);assert.throws(()=>adventureAction(late,{operation:'guardStrike',target:'bat2'},due),/最后0.9秒/);
 const stale=structuredClone(base);adventureAction(stale,{operation:'guardStrike',target:'bat2'},due-200);assert.equal(adventureAction(stale,{operation:'pulse'},due+6000).adventureThreatEffect,undefined);
 // The same already-certified player can rehearse a precise L in the
 // workshop without gaining certification again or altering real combat.
 const practice=structuredClone(base);movePlayer(practice,{x:40,y:9});const normal=adventureState(practice),clock=due+7000;adventureAction(practice,{operation:"practiceStrike"},clock);adventureAction(practice,{operation:"practiceDrillStart"},clock+600);const ready=adventureView(practice,clock+1650).practice.drill;assert.ok(ready.precisionReady);adventureAction(practice,{operation:"practiceGuard"},clock+1650);const completed=adventureAction(practice,{operation:"practiceDrillSettle"},clock+2100);assert.equal(completed.adventurePracticeDrillEffect.result,"precise");assert.deepEqual(adventureState(practice),normal);

});
test('public tactical apprenticeship uses personal revision and does not share records or award resources',async()=>{
 const {adventureTacticsView}=await import('../worker/index.js'),env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;const call=async(uid,body,world='public')=>{const r=await route(new Request('https://example.test'+(body?'/api/action':'/api/state?world='+world),{headers:{'oai-authenticated-user-id':uid,...(body?{origin:'https://example.test','content-type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify({...body,world})}:{})}),env);return{status:r.status,j:await r.json()}};const act=(uid,s,type,data)=>call(uid,{revision:s.revision,playerRevision:s.playerRevision,type,...data});const A='tactics-a',B='tactics-b';
 try{let a=(await call(A)).j,b=(await call(B)).j;let shi=a.world.npcs.find(n=>n.id==='shi');a=(await act(A,a,'move',{x:shi.x,y:shi.y})).j;a=(await act(A,a,'adventure',{operation:'acceptTraining'})).j;for(const id of ['moss1','moss2']){const m=adventureView(a.world,now).monsters.find(x=>x.id===id);a=(await act(A,a,'move',{x:m.x,y:m.y})).j;for(let i=0;i<5;i++){now+=600;const result=await act(A,a,'adventure',{operation:'strike',target:id});assert.equal(result.status,200,result.j.error);a=result.j;if(a.adventureEffect?.victory)break;}}
 shi=a.world.npcs.find(n=>n.id==='shi');a=(await act(A,a,'move',{x:shi.x,y:shi.y})).j;a=(await act(A,a,'adventure',{operation:'claimTraining'})).j;assert.ok(adventureTacticsView(a.world)?.canAccept);const coins=a.world.player.coins;const race=await Promise.all([act(A,a,'adventure',{operation:'acceptTactics'}),act(A,a,'adventure',{operation:'acceptTactics'})]);assert.deepEqual(race.map(x=>x.status).sort(),[200,409]);a=race.find(r=>r.status===200).j;b=(await call(B)).j;const priv=(await call(A,null,'private')).j;assert.equal(adventureTacticsView(a.world).status,'active');assert.equal(adventureTacticsView(b.world),null);assert.equal(adventureTacticsView(priv.world),null);assert.ok(a.world.events.some(e=>e.eventType==='adventureTacticsAccepted'));assert.ok(!b.world.events.some(e=>e.eventType==='adventureTacticsAccepted'));assert.equal(a.world.player.coins,coins);assert.equal(a.model.configured,false);assert.equal(a.model.used??0,0);
 }finally{Date.now=origNow;}
});

test('optional echo trial requires actual survey, three distinct real counters and no ordinary kill rewards',()=>{
 const w=initialWorld(),peer=initialWorld();let now=100000;
 const A=(operation,extra={},ms=600)=>adventureAction(w,{operation,...extra},now+=ms),V=()=>adventureView(w,now),S=()=>adventureState(w);
 w.player.adventure={xp:1584,owned:['echoBlade','echoArmor'],gear:{weapon:'echoBlade',armor:'echoArmor'}};
 movePlayer(w,RUINS_SURVEY_CONSOLE);assert.throws(()=>A('startEchoTrial'),/勘测/);now=defeat(w,'ruinSentinel',now);
 for(const site of RUINS_SURVEY_SITES){movePlayer(w,site);A('readRuinsTablet',{site:site.id});}movePlayer(w,RUINS_SURVEY_CONSOLE);A('completeRuinsSurvey');assert.throws(()=>A('startEchoTrial'),/完好/);
 while(!V().echoTrial.canStart&&w.minute<600)advanceLife(w,now+=1000);assert.ok(V().echoTrial.canStart);const before={xp:S().xp,coins:w.player.coins,loot:structuredClone(S().loot),kills:S().kills};
 A('startEchoTrial',{proofs:[1,2,3],reward:999});assert.equal(V().echoTrial.progress,0);assert.equal(V().echoTrial.status,'active');assert.equal(adventureView(peer).echoTrial,null);
 const sentinel=()=>V().monsters.find(m=>m.id==='ruinSentinel');assert.equal(sentinel().trialShield,true);
 const initial=structuredClone(w);A('cancelEchoTrial');assert.equal(V().echoTrial.status,'available');Object.assign(w,initial);
 const boss=sentinel(),near={x:boss.x,y:boss.y+1};movePlayer(w,near);assert.equal(sentinel().near,true);const first=A('strike',{target:'ruinSentinel'});assert.equal(first.adventureEffect.damage,0);assert.equal(sentinel().currentHP,135);assert.equal(V().echoTrial.progress,0);assert.equal(adventureNormalRisk(V(),sentinel()),null);assert.equal(adventureVictoryReward(V(),sentinel(),w.player.coins),null);
 const branch=structuredClone(w),hitDue=adventureState(branch).wildThreat.nextAt;branch.player.coins=Number.MAX_SAFE_INTEGER;const hit=adventureAction(branch,{operation:'pulse'},hitDue);assert.ok(hit.adventureThreatEffect.damage>0);assert.equal(adventureView(branch,hitDue).echoTrial.progress,0);const shield=adventureAction(branch,{operation:'strike',target:'ruinSentinel'},hitDue+600);assert.equal(shield.adventureEffect.damage,0);assert.equal(shield.adventureEffect.trialSealBroken,false);assert.equal(branch.player.coins,Number.MAX_SAFE_INTEGER);
 const expiry=structuredClone(w),expiryDue=adventureState(expiry).wildThreat.nextAt;adventureAction(expiry,{operation:'dodge',direction:'south'},expiryDue-1000);adventureAction(expiry,{operation:'pulse'},expiryDue);movePlayer(expiry,near);const expired=adventureAction(expiry,{operation:'strike',target:'ruinSentinel'},expiryDue+2600);assert.equal(expired.adventureEffect.trialSealBroken,false);assert.equal(adventureView(expiry,expiryDue+2600).echoTrial.progress,0);
 const breakSeal=()=>{const due=S().wildThreat.nextAt;now=due-1000;const dodge=A('dodge',{direction:'south'},0);assert.equal(dodge.dodge.escaped,true);now=due;assert.match(A('pulse',{},0).receipt,/反击机会/);movePlayer(w,near);assert.equal(sentinel().near,true);return A('strike',{target:'ruinSentinel'},300);};
 const seal=breakSeal();assert.equal(seal.adventureEffect.trialSealBroken,true);assert.equal(V().echoTrial.progress,1);assert.equal(sentinel().currentHP,135);A('strike',{target:'ruinSentinel'});assert.equal(V().echoTrial.progress,1);
 const savedTrial=structuredClone(w),paused=structuredClone(w);let pt=now;const pv=()=>adventureView(paused,pt),pa=(operation,extra={})=>adventureAction(paused,{operation,...extra},pt+=600);assert.throws(()=>pa('pauseEchoTrial'),/石台/);movePlayer(paused,RUINS_SURVEY_CONSOLE);pa('pauseEchoTrial');assert.equal(pv().echoTrial.status,'paused');assert.equal(pv().echoTrial.progress,1);assert.deepEqual(pv().echoTrial.record.proofs,savedTrial.player.echoTrial.proofs);assert.equal(adventureView(JSON.parse(JSON.stringify(paused)),pt).echoTrial.status,'paused');assert.equal(pv().monsters.find(m=>m.id==='ruinSentinel').trialShield,undefined);
 // While paused the same sentinel uses ordinary damage, never trial proof.
 for(let i=0;i<4&&!pv().echoTrial.canResume;i++)advanceLife(paused,pt+=1000);assert.ok(pv().echoTrial.canResume);const ordinary=pv().monsters.find(m=>m.id==='ruinSentinel');movePlayer(paused,ordinary);const normal=pa('strike',{target:ordinary.id});assert.ok(normal.adventureEffect.damage>0);assert.equal(pv().echoTrial.progress,1);movePlayer(paused,RUINS_SURVEY_CONSOLE);for(let i=0;i<4&&!pv().echoTrial.canResume;i++)advanceLife(paused,pt+=1000);assert.ok(pv().echoTrial.canResume);pa('resumeEchoTrial');assert.equal(pv().echoTrial.status,'active');assert.deepEqual(pv().echoTrial.record.proofs,savedTrial.player.echoTrial.proofs);assert.equal(pv().monsters.find(m=>m.id==='ruinSentinel').trialShield,true);assert.deepEqual({xp:pv().xp,coins:paused.player.coins,loot:pv().loot,kills:pv().kills},before);
 for(let i=2;i<=3;i++){now=S().wildThreat.nextAt;A('pulse',{},0);assert.equal(S().wildThreat.phase,'windup');assert.equal(breakSeal().adventureEffect.trialSealBroken,true);assert.equal(V().echoTrial.progress,i);}
 assert.equal(V().echoTrial.status,'complete');assert.deepEqual({xp:S().xp,coins:w.player.coins,loot:S().loot,kills:S().kills},before);assert.equal(sentinel().trialShield,undefined);assert.equal(w.events.filter(e=>e.eventType==='echoTrialSeal').length,3);assert.equal(w.events.filter(e=>e.eventType==='echoTrialComplete').length,1);assert.equal(adventureView(JSON.parse(JSON.stringify(w))).echoTrial.status,'complete');
 const bad=structuredClone(w);bad.player.echoTrial.proofs[1].eventId=bad.player.echoTrial.proofs[0].eventId;assert.equal(adventureView(bad).echoTrial.status,'blocked');assert.equal(adventureView(peer).echoTrial,null);
});


test("hot snapshot sections omit exact bytes only; changed, missing, unknown and malformed sections fail safe",async()=>{
 const world=initialWorld();for(let i=0;i<48;i++)advanceLife(world);
 const base=await prepareStateSections(world),result={world,worldMode:"private",revision:1,model:{used:0},path:[]};
 assert.ok(base.have.npcs);const compact=await compactStateResponse(result,base.have);assert.ok(compact.stateOmitted.includes("npcs"));assert.equal(Object.hasOwn(compact.world,"npcs"),false);assert.deepEqual(expandStateResponse(compact,base,"private").world,world);
 world.npcs[0].goal="changed";const changed=await compactStateResponse(result,base.have);assert.ok(changed.world.npcs);assert.equal(changed.world.npcs[0].goal,"changed");
 assert.deepEqual(await compactStateResponse(result,null),result);assert.deepEqual(await compactStateResponse(result,{npcs:"0".repeat(64),player:base.have.npcs,__proto__:null}),result);
 for(const bad of [{...compact,worldMode:"public"},{...compact,stateOmitted:["npcs","npcs"]},{...compact,stateOmitted:["player"]},{...compact,world:{...compact.world,npcs:[]}}])assert.throws(()=>expandStateResponse(bad,base,"private"),/增量响应无效/);
 assert.throws(()=>expandStateResponse(compact,null,"private"),/增量响应无效/);
});

test("authoritative private and shared movement compact old-memory payload, preserves save/CAS and never reuses another account private chat",async()=>{
 const db=mkDB(),env={DB:db},call=async(uid,world,body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const act=(uid,world,s,type,data={})=>call(uid,world,{revision:s.revision,playerRevision:s.playerRevision,type,...data});
 for(const world of ["private","public"]){
  let a=(await call("a",world)).j;const observed=initialWorld();for(let i=0;i<336;i++)advanceLife(observed);
  const seeded=structuredClone(observed);if(world==="public"){delete seeded.player;delete seeded.quest;for(const n of seeded.npcs){delete n.relationships.player;n.chat=[]}await db.prepare("UPDATE public_worlds SET state_json=?,revision=revision+1 WHERE id=1").bind(JSON.stringify(seeded)).run()}else await db.prepare("UPDATE towns SET state_json=?,revision=revision+1 WHERE user_id=?").bind(JSON.stringify(seeded),"a").run();
  a=(await call("a",world)).j;const base=await prepareStateSections(a.world),moved=await act("a",world,a,"movePath",{steps:[{x:13,y:12}],stateSections:base.have});assert.equal(moved.status,200,JSON.stringify(moved.j));assert.ok(moved.j.stateOmitted?.includes("npcs"),JSON.stringify(moved.j.stateOmitted));
  const complete=expandStateResponse(moved.j,base,world),fresh=(await call("a",world)).j;assert.equal(complete.world.player.x,a.world.player.x+1);assert.equal(complete.revision,fresh.revision);assert.equal(complete.playerRevision,fresh.playerRevision);assert.deepEqual(complete.world.npcs,fresh.world.npcs);assert.deepEqual(complete.world.events,fresh.world.events);assert.deepEqual(complete.world.player,fresh.world.player);
  const oldBytes=Buffer.byteLength(JSON.stringify(complete)),newBytes=Buffer.byteLength(JSON.stringify(moved.j)),oldGzip=gzipSync(JSON.stringify(complete)).length,newGzip=gzipSync(JSON.stringify(moved.j)).length;assert.ok(newBytes<oldBytes*.2&&newGzip<oldGzip*.4,JSON.stringify({world,oldBytes,newBytes,oldGzip,newGzip}));console.log("compact actual 7-day API movement",JSON.stringify({world,oldBytes,newBytes,oldGzip,newGzip,omitted:moved.j.stateOmitted}));
  assert.equal((await act("a",world,a,"movePath",{steps:[{x:13,y:12}],stateSections:base.have})).status,409);
  const legacy=await act("a",world,fresh,"move",{x:12,y:12});assert.equal(legacy.status,200);assert.ok(legacy.j.world.npcs);assert.equal(legacy.j.stateOmitted,undefined);assert.equal(legacy.j.model.used,0);
 }
 const oldB=(await call("b","public")).j,oldBBase=await prepareStateSections(oldB.world);let shared=(await call("a","public")).j;await db.prepare("UPDATE public_worlds SET last_step_ms=0 WHERE id=1").bind().run();const advanced=await act("a","public",shared,"ruleStep",{automatic:true});assert.equal(advanced.status,200);assert.ok(advanced.j.world.minute>shared.world.minute);
 const stale=await act("b","public",oldB,"movePath",{steps:[{x:13,y:12}],stateSections:oldBBase.have});assert.equal(stale.status,200);assert.ok(stale.j.world.npcs);assert.equal(stale.j.world.minute,advanced.j.world.minute);assert.deepEqual(expandStateResponse(stale.j,oldBBase,"public").world.npcs,(await call("b","public")).j.world.npcs);
 const ret=await act("b","public",(await call("b","public")).j,"move",{x:12,y:12});assert.equal(ret.status,200);
 const a=(await call("a","public")).j,n=a.world.npcs.find(n=>n.id==="bai"),go=(await act("a","public",a,"move",{x:n.x,y:n.y})).j;
 const chatted=(await act("a","public",go,"chat",{npc:"bai",message:"仅A实验室对话",mode:"rule"})).j,base=await prepareStateSections(chatted.world),b=(await call("b","public")).j;
 const moved=await act("b","public",b,"movePath",{steps:[{x:13,y:12}],stateSections:base.have});assert.equal(moved.status,200);assert.ok(moved.j.world.npcs);assert.doesNotMatch(JSON.stringify(moved.j.world.npcs),/仅A实验室对话/);assert.equal(moved.j.model.used,0);assert.equal((await call("a","private")).j.world.player.x,12);
});


test("read-only compact state negotiation preserves current clock, player and quotas and rejects malformed hints safely",async()=>{
 const db=mkDB(),env={DB:db,LLM_OWNER_UID:"a",LLM_PUBLIC_AI:"true",LLM_PER_USER_CAP:"50",LLM_GLOBAL_CAP:"500"};
 const call=async(uid,world,have,body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(have===undefined?{}:{"x-lumen-state-sections":typeof have==="string"?have:JSON.stringify(have)}),...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,cache:r.headers.get("cache-control"),j:await r.json()}};
 const world=initialWorld();for(let i=0;i<336;i++)advanceLife(world);await call("a","private");await call("a","public");await call("b","public");await db.prepare("UPDATE towns SET state_json=?,revision=revision+1 WHERE user_id=?").bind(JSON.stringify(world),"a").run();const shared=structuredClone(world);delete shared.player;delete shared.quest;for(const n of shared.npcs){delete n.relationships.player;n.chat=[]}await db.prepare("UPDATE public_worlds SET state_json=?,revision=revision+1 WHERE id=1").bind(JSON.stringify(shared)).run();
 const today=new Date().toISOString().slice(0,10),previous={};
 for(const mode of ["private","public"]){const first=await call("a",mode),base=await prepareStateSections(first.j.world),compact=await call("a",mode,base.have);assert.equal(compact.status,200);assert.equal(compact.cache,"no-store");assert.ok(compact.j.stateOmitted?.includes("npcs"));const expanded=expandStateResponse(compact.j,base,mode);assert.deepEqual(expanded.world.npcs,first.j.world.npcs);assert.equal(expanded.revision,first.j.revision);assert.equal(expanded.world.minute,first.j.world.minute);assert.equal(expanded.model.used,0);assert.deepEqual(expanded.world.player,first.j.world.player);
 const fullBytes=Buffer.byteLength(JSON.stringify(first.j)),compactBytes=Buffer.byteLength(JSON.stringify(compact.j));assert.ok(compactBytes<fullBytes*.2,JSON.stringify({mode,fullBytes,compactBytes}));console.log("compact idle 7-day GET",JSON.stringify({mode,fullBytes,compactBytes,gzipFull:gzipSync(JSON.stringify(first.j)).length,gzipCompact:gzipSync(JSON.stringify(compact.j)).length}));
 for(const malformed of ["not-json","x".repeat(1025),"[]","null",{npcs:"not-digest"}]){const r=await call("a",mode,malformed);assert.equal(r.status,200);assert.ok(r.j.world.npcs);assert.equal(r.j.stateOmitted,undefined)}previous[mode]={base,first:first.j};}
 await db.prepare("INSERT INTO usage(user_id,usage_day,calls) VALUES(?,?,?)").bind("a",today,50).run();for(const mode of ["private","public"]){const c=await call("a",mode,previous[mode].base.have);assert.ok(c.j.stateOmitted?.includes("npcs"));assert.equal(c.j.model.used,50);assert.equal(c.j.model.quotaReached,true);assert.equal(c.j.model.globalUsed,50)}
 const b=await call("b","public"),n=b.j.world.npcs.find(n=>n.id==="bai"),go=await call("b","public",undefined,{type:"move",revision:b.j.revision,playerRevision:b.j.playerRevision,x:n.x,y:n.y});assert.equal(go.status,200);const chat=await call("b","public",undefined,{type:"chat",revision:go.j.revision,playerRevision:go.j.playerRevision,npc:"bai",message:"B个人测试话语",mode:"rule"});assert.equal(chat.status,200);const bBase=await prepareStateSections(chat.j.world),a=await call("a","public",bBase.have);assert.ok(a.j.world.npcs);assert.doesNotMatch(JSON.stringify(a.j.world.npcs),/B个人测试话语/);
 const old=previous.public,advanced=await call("b","public",undefined,{type:"ruleStep",revision:chat.j.revision,playerRevision:chat.j.playerRevision,automatic:true});assert.equal(advanced.status,200);assert.ok(advanced.j.world.minute>old.first.world.minute);const updated=await call("a","public",old.base.have);assert.ok(updated.j.world.npcs);assert.equal(updated.j.world.minute,advanced.j.world.minute);assert.equal(updated.j.model.used,50);assert.equal((await call("a","private")).j.world.minute,previous.private.first.world.minute);
 const unauth=await route(new Request("https://example.test/api/state?world=public",{headers:{"x-lumen-state-sections":JSON.stringify(previous.public.base.have)}}),env);assert.equal(unauth.status,401);
});


test("earned equipment variants preserve the original item and stat budget, require personal real victory and change actual outgoing damage",()=>{
 const w=initialWorld();w.player.coins=100;w.player.adventure={xp:240,hp:60,loot:{mossGel:3,wing:2,shard:2}};let now=100000;movePlayer(w,{x:36,y:8});const act=(operation,item)=>adventureAction(w,{operation,item},now+=600),v=()=>adventureView(w,now),g=id=>v().gearChoices.find(x=>x.id===id);
 act("forge","forestBlade");act("forge","crystalArmor");act("equip","forestBlade");act("equip","crystalArmor");assert.equal(g("tideGuardBlade").variant.sourceOwned,true);assert.equal(g("tideGuardBlade").variant.proof,false);assert.throws(()=>act("unlockVariant","tideGuardBlade"),/实际击败证明/);assert.throws(()=>act("buy","tideGuardBlade"),/等级、材料/);
 now=defeat(w,"crab1",now+600);assert.ok(v().bestiary.crab);assert.throws(()=>act("unlockVariant","tideGuardBlade"),/齿轮工坊/);movePlayer(w,{x:36,y:8});const before=v(),coins=w.player.coins,loot=structuredClone(before.loot),origin=before.gear.weapon;assert.equal(g("tideGuardBlade").canAcquire,true);act("unlockVariant","tideGuardBlade");assert.equal(v().gear.weapon,origin);assert.equal(v().attack,before.attack);assert.equal(w.player.coins,coins);assert.deepEqual(v().loot,loot);assert.ok(v().owned.includes("forestBlade")&&v().owned.includes("tideGuardBlade"));assert.throws(()=>act("unlockVariant","tideGuardBlade"),/实际击败证明/);assert.equal(w.events.at(-1).proofEventId,v().bestiary.crab.eventId);
 act("equip","tideGuardBlade");let modified=v();assert.equal(modified.attack,before.attack-2);assert.equal(modified.defense,before.defense+2);assert.equal(modified.attack+modified.defense,before.attack+before.defense);assert.equal(modified.hp,before.hp);
 // Both alternatives strike the same actual kind, using the saved gear.
 const damageTest=structuredClone(w),normal=structuredClone(w);normal.player.adventure.gear.weapon="forestBlade";for(const world of [normal,damageTest])movePlayer(world,find(world,"fox1",now));const hitOld=strike(normal,"fox1",now+2000),hitNew=strike(damageTest,"fox1",now+2000);assert.equal(hitOld.adventureEffect.damage-hitNew.adventureEffect.damage,2);assert.equal(find(normal,"fox1",now+2000).retaliation-find(damageTest,"fox1",now+2000).retaliation,2);
 movePlayer(w,{x:12,y:10});if(v().hp<v().maxHP)act("rest");now=defeat(w,"fox1",now+600);movePlayer(w,{x:36,y:8});const prior=v();assert.equal(g("windVest").canAcquire,true);act("unlockVariant","windVest");act("equip","windVest");modified=v();assert.equal(modified.attack,prior.attack+2);assert.equal(modified.defense,prior.defense-2);assert.equal(modified.attack+modified.defense,prior.attack+prior.defense);assert.equal(modified.hp,prior.hp);assert.equal(modified.xp,prior.xp);assert.deepEqual(modified.loot,prior.loot);assert.ok(modified.owned.includes("crystalArmor"));
 const saved=JSON.parse(JSON.stringify(w)),loaded=adventureView(saved,now);assert.deepEqual(loaded.gear,modified.gear);assert.equal(loaded.attack,modified.attack);assert.equal(loaded.defense,modified.defense);act("equip","crystalArmor");assert.equal(v().attack,prior.attack);assert.equal(v().defense,prior.defense);
 const source=readFileSync("src/adventure-client.js","utf8"),ctx=vm.createContext({ADVENTURE_GEAR});vm.runInContext(source.slice(source.indexOf("function adventureGearComparison("),source.indexOf("function adventureCombatForecast(")),ctx);assert.match(ctx.adventureGearComparison(v(),g("windVest")),/攻击 .* → .* · 防御 .* →/);
});


test("equipment filters show only authoritative owned or currently obtainable choices without mutating the state",()=>{
 const w=initialWorld();movePlayer(w,{x:36,y:8});const v=adventureView(w),before=structuredClone(v.gearChoices),source=readFileSync("src/adventure-client.js","utf8");const ctx=vm.createContext({ADVENTURE_GEAR,esc:String});vm.runInContext(source.slice(source.indexOf("const ADVENTURE_GEAR_FILTERS="),source.indexOf("function adventurePanelHTML(")),ctx);const rows=key=>Array.from(ctx.adventureGearList(v,key).rows,g=>g.id);assert.deepEqual(rows("owned"),["woodSword","cloth"]);assert.deepEqual(rows("ready"),["ironSword","leather"]);assert.equal(rows("unknown").length,before.length);assert.deepEqual(v.gearChoices,before);assert.match(ctx.adventureGearQuick(v),/木剑 · 旅行布衣/);assert.match(ctx.adventureGearQuick(v),/当前攻击 6 · 防御 1/);movePlayer(w,{x:12,y:10});assert.equal(ctx.adventureGearList(adventureView(w),"ready").rows.length,0);
});


test("two personal equipment presets capture current choices, switch both slots atomically in town and reject unsafe or forged equipment",()=>{
 const w=initialWorld();let now=100000;const act=(operation,loadout,data={})=>adventureAction(w,{operation,loadout,...data},now+=600),v=()=>adventureView(w,now);assert.equal(v().loadouts,undefined);movePlayer(w,{x:36,y:8});act("saveLoadout","A",{weapon:"echoBlade",armor:"echoArmor"});assert.deepEqual(v().loadouts.A,{weapon:"woodSword",armor:"cloth"});assert.throws(()=>act("saveLoadout","A"),/可保存/);assert.throws(()=>act("applyLoadout","B"),/可保存/);assert.throws(()=>act("saveLoadout","__proto__"),/可保存/);
 act("buy",null,{item:"ironSword"});act("buy",null,{item:"leather"});act("equip",null,{item:"ironSword"});act("equip",null,{item:"leather"});act("saveLoadout","B");const before=v(),coins=w.player.coins;assert.equal(before.loadoutView.find(q=>q.id==="B").active,true);assert.equal(before.loadoutView.find(q=>q.id==="A").attack,6);act("applyLoadout","A",{weapon:"echoBlade",armor:"echoArmor"});const after=v();assert.deepEqual(after.gear,{weapon:"woodSword",armor:"cloth"});assert.deepEqual([after.attack,after.defense],[6,1]);assert.equal(after.hp,before.hp);assert.equal(after.focus,before.focus);assert.equal(after.xp,before.xp);assert.equal(w.player.coins,coins);assert.deepEqual(after.loot,before.loot);assert.equal(after.lastAttackAt,before.lastAttackAt);assert.deepEqual(adventureView(JSON.parse(JSON.stringify(w)),now).loadouts,after.loadouts);
 movePlayer(w,find(w,"moss1",now));assert.ok(v().zone);const old=structuredClone(w);assert.throws(()=>act("applyLoadout","B"),/小镇安全/);assert.throws(()=>act("saveLoadout","B"),/小镇安全/);assert.deepEqual(w,old);movePlayer(w,{x:12,y:10});act("applyLoadout","B");assert.deepEqual(v().gear,{weapon:"ironSword",armor:"leather"});assert.deepEqual([v().attack,v().defense],[9,3]);
 w.player.adventure.loadouts.A={weapon:"echoBlade",armor:"leather"};assert.equal(v().loadoutView.find(q=>q.id==="A").gear,null);assert.throws(()=>act("applyLoadout","A"),/可保存/);
});

test("shared loadout remains personal, rejects stale concurrent save and never leaks to public visitor or independent private save",async()=>{
 const env={DB:mkDB()},call=async(uid,world,body)=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+world),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};
 const a=(await call("a","public")).j;await call("b","public");const write={type:"adventure",operation:"saveLoadout",loadout:"A",revision:a.revision,playerRevision:a.playerRevision};const result=await Promise.all([call("a","public",write),call("a","public",write)]);assert.deepEqual(result.map(r=>r.status).sort(),[200,409]);const saved=(await call("a","public")).j,b=(await call("b","public")).j,p=(await call("a","private")).j;assert.deepEqual(adventureView(saved.world).loadouts.A,{weapon:"woodSword",armor:"cloth"});assert.equal(adventureView(b.world).loadouts,undefined);assert.equal(adventureView(p.world).loadouts,undefined);assert.ok(b.world.visitors.every(x=>!("loadouts" in x)&&!("adventure" in x)));assert.equal((await call("b","public",{type:"adventure",operation:"applyLoadout",loadout:"A",revision:b.revision,playerRevision:b.playerRevision})).status,400);assert.equal(saved.model.used,0);
});


test("daily patrol choice is optional after real expedition, routes to the chosen resident and locks one personal reward",()=>{
 const w=initialWorld(),n=id=>w.npcs.find(x=>x.id===id),move=id=>movePlayer(w,n(id));let now=100000;
 const a=(operation,extra={})=>adventureAction(w,{operation,...extra},now),q=()=>adventureDailyPatrolView(w);
 move("shi");a("acceptTraining");now=defeat(w,"moss1",now);move("shi");a("claimTraining");now=defeat(w,"moss2",now);
 movePlayer(w,{x:36,y:8});a("buy",{item:"ironSword"});a("equip",{item:"ironSword"});a("buy",{item:"leather"});a("equip",{item:"leather"});
 move("qing");a("acceptExpedition",{expedition:"dusk-patrol"});now=defeat(w,"bat1",now);move("qing");a("claimExpedition",{expedition:"dusk-patrol"});
 const before=structuredClone(w);assert.equal(q().id,"grove-watch");assert.deepEqual(q().options.map(x=>x.id),["grove-watch","dusk-watch"]);assert.deepEqual(w,before);
 const source=readFileSync("src/adventure-client.js","utf8"),ui=vm.createContext({esc:String,trackedQuest:"off",mapLegalRadiusRoute});
 vm.runInContext(source.slice(source.indexOf("function adventurePatrolOfferCard("),source.indexOf("function quickAdventureDailyPatrolMarkup(")),ui);
 const markup=ui.adventureDailyPatrolPanelHTML(q(),false,w);assert.match(markup,/找青禾 · 已在交谈范围/);const route=mapLegalRadiusRoute(w.player,q().options[0].position,3);assert.ok(route?.length>0);assert.ok(markup.includes("找砾石 · "+route.length+" 格步行至交谈范围"));assert.match(markup,/今日轮换/);assert.doesNotMatch(markup,/星币前往/);assert.deepEqual(w,before);
 const alternate=structuredClone(w),nearAlt=id=>movePlayer(alternate,alternate.npcs.find(n=>n.id===id)),actAlt=(operation,patrol)=>adventureAction(alternate,{operation,patrol},now);nearAlt("qing");actAlt("acceptDailyPatrol","dusk-watch");assert.equal(adventureDailyPatrolView(alternate).canReturn,true);const beforeReturn=structuredClone(alternate);
 nearAlt("shi");assert.throws(()=>actAlt("returnDailyPatrol","dusk-watch"),/今日巡护/);nearAlt("qing");actAlt("returnDailyPatrol","dusk-watch");assert.equal(adventureDailyPatrolView(alternate).status,"available");assert.equal(adventureDailyPatrolView(alternate).returnedToday,true);assert.equal(alternate.player.coins,beforeReturn.player.coins);assert.equal(adventureState(alternate).xp,adventureState(beforeReturn).xp);assert.deepEqual(adventureState(alternate).loot,adventureState(beforeReturn).loot);
 nearAlt("shi");actAlt("acceptDailyPatrol","grove-watch");assert.equal(adventureDailyPatrolView(alternate).id,"grove-watch");assert.equal(adventureDailyPatrolView(alternate).progress,0);assert.equal(adventureDailyPatrolView(alternate).canReturn,false);assert.throws(()=>actAlt("returnDailyPatrol","grove-watch"),/每天一次/);alternate.minute+=1440;assert.equal(adventureDailyPatrolView(alternate).canReturn,true);actAlt("returnDailyPatrol","grove-watch");assert.equal(adventureDailyPatrolView(alternate).status,"available");
 assert.equal(adventureDailyPatrolForNPC(w,"qing").id,"dusk-watch");assert.equal(adventureDailyPatrolForNPC(w,"xi"),null);assert.equal(adventureDailyPatrolGuide(w,"dusk-watch").target.id,"qing");assert.equal(adventureDailyPatrolGuide(w,"reef-watch").target.id,"shi");
 assert.match(ruleReply(w,n("qing"),"今日巡护").reply,/暮影采集护路/);assert.match(ruleReply(w,n("shi"),"今日巡护").reply,/林缘安全巡护/);
 move("shi");assert.throws(()=>a("acceptDailyPatrol",{patrol:"dusk-watch"}),/今日巡护/);move("qing");a("acceptDailyPatrol",{patrol:"dusk-watch"});assert.equal(q().id,"dusk-watch");assert.equal(q().options,undefined);assert.equal(q().progress,0);assert.equal(adventureDailyPatrolForNPC(w,"shi"),null);assert.equal(adventureDailyPatrolGuide(w,"grove-watch").target.kind,"adventureMonster");assert.match(ruleReply(w,n("shi"),"今日巡护").reply,/由青禾负责/);
 move("shi");assert.throws(()=>a("acceptDailyPatrol",{patrol:"grove-watch"}),/今日巡护/);movePlayer(w,{x:12,y:10});a("rest");now=defeat(w,"bat2",now);assert.equal(q().progress,1);move("qing");assert.equal(q().canReturn,false);assert.throws(()=>a("returnDailyPatrol",{patrol:"dusk-watch"}),/有进度/);w.minute+=1440;assert.equal(q().id,"dusk-watch");assert.equal(q().progress,1);
 movePlayer(w,{x:12,y:10});a("rest");now=defeat(w,"bat1",now);move("qing");const coins=w.player.coins;a("claimDailyPatrol",{patrol:"dusk-watch"});assert.equal(w.player.coins,coins+10);assert.equal(q().status,"complete");assert.equal(q().options,undefined);assert.throws(()=>a("claimDailyPatrol",{patrol:"dusk-watch"}),/每天至多/);w.minute+=1440;assert.equal(q().options.length,2);
});


test("rune skirmisher gives ground only after actual recovery, preserves legal threat range and starts a fresh warning",async()=>{
 const {adventureRuneReposition,ADVENTURE_MONSTERS}=await import('../worker/index.js'),w=initialWorld();w.player.adventure={xp:504,focus:3};movePlayer(w,{x:73,y:6});const pulse=n=>adventureAction(w,{operation:'pulse'},n),read=n=>adventureView(w,n),base=ADVENTURE_MONSTERS.wisp2;const p=()=>read(100000).monsters.find(m=>m.id==='wisp2');
 const start={x:p().x,y:p().y},next=adventureRuneReposition(base,start,w.player);assert.ok(next);assert.equal(adventureRuneReposition(ADVENTURE_MONSTERS.wisp1,start,w.player),null);pulse(100000);assert.deepEqual({x:p().x,y:p().y},start);assert.equal(pulse(102199).adventureMovement,undefined);assert.deepEqual({x:p().x,y:p().y},start);const impact=pulse(102200);assert.ok(impact.adventureThreatEffect.damage>0);const recovering=read(102200),hp=recovering.hp,coins=w.player.coins,xp=recovering.xp;assert.ok(recovering.monsters.find(m=>m.id==='wisp2').skirmishReady);assert.equal(pulse(103949).adventureMovement,undefined);const shift=pulse(103950),v=read(103950),m=v.monsters.find(m=>m.id==='wisp2');assert.deepEqual(shift.adventureReposition,{target:'wisp2',from:start,to:next});assert.deepEqual(shift.adventureMovement.routes.wisp2,[next]);assert.equal(adventureDistance(start,next),1);assert.equal(m.near,false);assert.equal(m.dangerNear,true);assert.equal(v.hp,hp);assert.equal(v.xp,xp);assert.equal(w.player.coins,coins);assert.equal(v.wildThreat.phase,'windup');assert.equal(v.wildThreat.nextAt,106150);assert.deepEqual([v.wildThreat.aimX,v.wildThreat.aimY],[w.player.x,w.player.y]);assert.ok(adventureThreatTiles(m,v.wildThreat).some(q=>q.x===w.player.x&&q.y===w.player.y));assert.equal(pulse(104000).adventureMovement,undefined);assert.equal(read(104000).hp,hp);assert.equal(adventureView(JSON.parse(JSON.stringify(w)),104000).wildThreat.nextAt,106150);
 const stale=initialWorld();stale.player.adventure={xp:504};movePlayer(stale,{x:73,y:6});adventureAction(stale,{operation:'pulse'},100000);adventureAction(stale,{operation:'pulse'},102200);const before=adventureView(stale,102200),late=adventureAction(stale,{operation:'pulse'},109000);assert.equal(late.adventureReposition,undefined);assert.equal(adventureView(stale,109000).hp,before.hp);
});

test("known combat deadline accelerates one real dispatch without polling idle or bypassing blocked actions",async()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),calls=[],t={id:"ruinSentinel",phase:"windup",lastAt:100000,nextAt:102600},c=vm.createContext({ADVENTURE_PULSE_GAP_MS:5000,W:{player:{adventure:{wildThreat:t}}},worldEpoch:4,worldMode:"private",document:{hidden:false},adventurePulseInFlight:false,adventureFastPulseStamp:null,adventureWarningNow:()=>c.now,now:102599,blocked:false,maybeAdventurePulse:()=>{if(c.blocked)return Promise.resolve(false);c.adventurePulseInFlight=true;calls.push(c.now);return Promise.resolve(true)}});
 vm.runInContext(source.slice(source.indexOf("function adventureDuePulseStamp("),source.indexOf("async function maybeAdventurePulse(")),c);
 assert.equal(c.adventureDuePulseStamp(c.W,null,4,"private"),null);assert.equal(c.adventureDuePulseStamp(c.W,102599,4,"private"),null);assert.equal(c.adventureDuePulseStamp(c.W,105001,4,"private"),null);
 c.maybeAdventureDeadlinePulse();assert.equal(calls.length,0);c.now=102600;c.blocked=true;await c.maybeAdventureDeadlinePulse();assert.equal(calls.length,0);assert.equal(c.adventureFastPulseStamp,null);c.blocked=false;c.now=102780;await c.maybeAdventureDeadlinePulse();assert.deepEqual(calls,[102780]);c.maybeAdventureDeadlinePulse();c.adventurePulseInFlight=false;await c.maybeAdventureDeadlinePulse();assert.equal(calls.length,1);
 t.phase="recover";t.lastAt=102780;t.nextAt=105380;c.now=105380;c.document.hidden=true;c.maybeAdventureDeadlinePulse();assert.equal(calls.length,1);c.document.hidden=false;await c.maybeAdventureDeadlinePulse();assert.equal(calls.length,2);c.adventurePulseInFlight=false;c.worldEpoch=5;await c.maybeAdventureDeadlinePulse();assert.equal(calls.length,3);c.adventurePulseInFlight=false;delete c.W.player.adventure.wildThreat;c.maybeAdventureDeadlinePulse();assert.equal(calls.length,3);
 // Compare all possible phase offsets in deterministic scheduler grid,
 // excluding transport, UI locks, and server compute.
 let old=0,next=0;for(let offset=1;offset<=850;offset++){old=Math.max(old,Math.ceil(offset/850)*850-offset);next=Math.max(next,Math.ceil(offset/180)*180-offset)}assert.deepEqual([old,next],[849,179]);
});

test("moon mirror coast extends earned level-eight progress without repetitive old boss grinding",()=>{
 const w=initialWorld(),prev=structuredClone(w),v=()=>adventureView(w,now);let now=100000;
 assert.equal(find(w,"mirrorScuttler").available,false);go(w,"mirrorScuttler");assert.throws(()=>strike(w,"mirrorScuttler",now),/Lv.8/);assert.equal(adventureState(w).xp,0);
 w.player.adventure={xp:828,owned:["echoBlade","echoArmor"],gear:{weapon:"echoBlade",armor:"echoArmor"}};w.player.coins=100;
 assert.equal(v().level,8);assert.equal(v().loot.mirrorPearl,0);assert.equal(adventureMirrorGuide(w).target.id,"mirrorScuttler");assert.equal(adventureMirrorGuide(w).progress,0);assert.equal(v().monsters.find(m=>m.id==="tidePhantom").available,false);
 movePlayer(w,{x:12,y:10});now=defeat(w,"mirrorScuttler",now);assert.equal(v().level,9);assert.equal(v().loot.mirrorPearl,2);assert.ok(adventureDefeatLedger(w).mirrorScuttler);assert.equal(adventureMirrorGuide(w).progress,1);assert.match(adventureMirrorGuide(w).target.label,/打造月镜长剑/);
 movePlayer(w,{x:36,y:8});const before=w.player.coins;adventureAction(w,{operation:"forge",item:"mirrorBlade"},now+=600);adventureAction(w,{operation:"equip",item:"mirrorBlade"},now+=600);assert.equal(w.player.coins,before-18);assert.equal(v().gear.weapon,"mirrorBlade");assert.equal(v().loot.mirrorPearl,0);assert.equal(adventureMirrorGuide(w).progress,2);assert.equal(adventureMirrorGuide(w).target.id,"tidePhantom");
 movePlayer(w,{x:12,y:10});adventureAction(w,{operation:"rest"},now+=600);now=defeat(w,"tidePhantom",now);assert.equal(v().level,10);assert.equal(v().loot.mirrorPearl,2);assert.ok(adventureDefeatLedger(w).tidePhantom);assert.equal(adventureMirrorGuide(w).target.id,"moonKeeper");assert.equal(adventureMirrorGuide(w).progress,3);
 movePlayer(w,{x:12,y:10});if(v().hp<v().maxHP)adventureAction(w,{operation:"rest"},now+=600);
 now=defeat(w,"moonKeeper",now);assert.equal(v().loot.mirrorPearl,5);assert.ok(adventureDefeatLedger(w).moonKeeper);assert.equal(v().xp,1273);assert.match(adventureMirrorGuide(w).target.label,/打造月潮护甲/);assert.equal(adventureMirrorGuide(w).progress,4);
 movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"forge",item:"mirrorArmor"},now+=600);adventureAction(w,{operation:"equip",item:"mirrorArmor"},now+=600);assert.equal(v().loot.mirrorPearl,2);assert.equal(v().gear.armor,"mirrorArmor");
 const loaded=JSON.parse(JSON.stringify(w));assert.equal(adventureView(loaded,now).gear.armor,"mirrorArmor");assert.equal(adventureBestiaryView(loaded).count,3);assert.equal(adventureMirrorGuide(loaded).status,"complete");assert.equal(adventureMirrorGuide(loaded).progress,5);assert.equal(adventureMirrorGuide(prev).status,"locked");assert.equal(adventureView(prev,now).loot.mirrorPearl,0);assert.equal(adventureView(prev,now).gear.weapon,"woodSword");
 const research=workshopMaterialView(w).entries.find(e=>e.item==="mirrorPearl");assert.equal(research.reserve,0);assert.equal(research.held,2);assert.equal(research.canDeposit,true);const coins=w.player.coins;
 workshopMaterialAction(w,{operation:"deposit",item:"mirrorPearl",quantity:1});assert.equal(w.player.coins,coins+12);assert.equal(v().loot.mirrorPearl,1);assert.equal(workshopMaterialView(w).pending,"mirrorPearl");assert.equal(workshopMaterialView(w).complete,0);
 for(let i=0;i<7*48&&workshopMaterialView(w).pending;i++)advanceLife(w);
 const sample=workshopMaterialView(w).entries.find(e=>e.item==="mirrorPearl");assert.equal(sample.status,"complete");assert.ok(sample.record.completedAt>=sample.record.at+60);assert.equal(sample.contributed,true);assert.match(ruleReply(w,w.npcs.find(n=>n.id==="shi"),"月镜折光试片").reply,/月镜折光试片/);assert.equal(w.player.coins,coins+12);
 let relay;for(let i=0;i<21*48&&!relay;i++){advanceLife(w);relay=workshopMaterialRelays(w).find(r=>r.item==="mirrorPearl")}assert.ok(relay);assert.match(ruleReply(w,w.npcs.find(n=>n.id===relay.receiverId),"月镜折光试片").reply,/没有参与制作或亲眼看见/);

});

test("moon mirror guide is a read-only optional legal route, with low-health rest and proof gate",()=>{
 const w=initialWorld();w.player.adventure={xp:828,hp:1,owned:["echoBlade","echoArmor"],gear:{weapon:"echoBlade",armor:"echoArmor"}};
 const before=structuredClone(w),g=adventureMirrorGuide(w);assert.equal(g.status,"active");assert.equal(g.target.kind,"adventureRest");assert.deepEqual(w,before);
 w.player.adventure.hp=78;const goal=adventureMirrorGuide(w);assert.equal(goal.target.id,"mirrorScuttler");assert.equal(goal.progress,0);const span=mapLegalRadiusRoute(w.player,goal.target,1);assert.ok(span.length>20);assert.ok(adventureNear(span.at(-1),goal.target));assert.equal(adventureMirrorGuide(w).progress,0);
 const src=readFileSync("src/navigation.js","utf8"),ctx=vm.createContext({adventureMirrorGuide,mapLegalRadiusRoute,mapRoute:(a,b)=>pathTo(a,b),journeyTrack:()=>false});vm.runInContext(src.slice(src.indexOf("function questTarget("),src.indexOf("function visualTravel(")),ctx);assert.equal(ctx.questTarget(w,"mirrorAdventure").id,"mirrorScuttler");assert.deepEqual(JSON.parse(JSON.stringify(ctx.questRoute(w,"mirrorAdventure").path)),span);assert.equal(ctx.questTarget(w,"off"),null);
});

test("moon gear workshop shortcut uses actual crafting requirements and explicit equip after purchase",()=>{
 const w=initialWorld();w.player.adventure={xp:948,owned:["echoBlade","echoArmor"],gear:{weapon:"echoBlade",armor:"echoArmor"},loot:{mirrorPearl:2}};w.player.coins=18;
 const src=readFileSync("src/adventure-client.js","utf8"),ctx=vm.createContext({ADVENTURE_GEAR,esc:String});vm.runInContext(src.slice(src.indexOf("function adventureGearComparison("),src.indexOf("function adventureCombatForecast("))+src.slice(src.indexOf("function adventureMirrorWorkshopChoice("),src.indexOf("function adventureMirrorGuideHTML(")),ctx);
 const html=()=>ctx.adventureMirrorWorkshopHTML(w,adventureView(w),false);
 assert.equal(html(),"");movePlayer(w,{x:36,y:8});const before=structuredClone(w);assert.match(html(),/月镜珍珠 2\/2 · 星币 18\/18/);assert.match(html(),/data-adventure-op="forge" data-adventure-item="mirrorBlade"/);assert.match(html(),/换装攻击 34 → 37/);assert.deepEqual(w,before);
 adventureAction(w,{operation:"forge",item:"mirrorBlade"},100000);assert.match(html(),/data-adventure-op="equip" data-adventure-item="mirrorBlade"/);assert.match(html(),/已拥有 · 装备不花费/);assert.equal(adventureView(w).gear.weapon,"echoBlade");assert.equal(w.player.coins,0);adventureAction(w,{operation:"equip",item:"mirrorBlade"},100600);assert.equal(adventureView(w).gear.weapon,"mirrorBlade");assert.equal(html(),"");assert.equal(w.player.coins,0);
});

test("five real artisan samples retain every receipt and anonymous rumor after the fifth addition",()=>{
 const w=initialWorld();w.player.adventure={xp:1080,loot:{mossGel:8,wing:8,shard:12,windCore:10,mirrorPearl:8}};movePlayer(w,{x:36,y:8});const ids=["mossGel","wing","shard","windCore","mirrorPearl"];
 for(const item of ids){
  const entry=workshopMaterialView(w).entries.find(e=>e.item===item);assert.equal(entry.canDeposit,true);workshopMaterialAction(w,{operation:"deposit",item,quantity:1});
  for(let i=0;i<7*48&&workshopMaterialView(w).pending;i++)advanceLife(w);
  assert.equal(workshopMaterialView(w).entries.find(e=>e.item===item).status,"complete");
 }
 let v=workshopMaterialView(w);assert.equal(v.complete,5);assert.equal(v.total,5);assert.ok(v.entries.every(e=>e.contributed&&!e.canDeposit));assert.equal(w.player.workshopMaterialReceipts.length,5);assert.equal(w.npcs.find(n=>n.id==="shi").memory.filter(m=>m.type==="workshopMaterial").length,5);assert.match(ruleReply(w,w.npcs.find(n=>n.id==="shi"),"工坊试片进度").reply,/已制作 5\/5/);
 for(let i=0;i<28*48&&workshopMaterialRelays(w).length<5;i++)advanceLife(w);
 assert.equal(workshopMaterialShares(w).length,5);assert.equal(workshopMaterialRelays(w).length,5);
 const restored=JSON.parse(JSON.stringify(w));restored.events=[];v=workshopMaterialView(restored);assert.equal(v.complete,5);assert.ok(v.entries.every(e=>e.contributed));assert.equal(workshopMaterialShares(restored).length,5);assert.equal(workshopMaterialRelays(restored).length,5);
});

test("crystal guardian charged threshold break interrupts an actual pending warning once, with unchanged damage and rewards",()=>{
 const make=()=>{const w=initialWorld();w.player.adventure={xp:144,hp:54,focus:3,owned:["forestBlade"],gear:{weapon:"forestBlade",armor:"cloth"}};go(w,"guardian");return w},pulse=(w,t)=>adventureAction(w,{operation:"pulse"},t),power=(w,t)=>adventureAction(w,{operation:"powerStrike",target:"guardian",shellBreak:true,damage:999},t);
 const w=make(),before=adventureState(w),cash=w.player.coins;assert.equal(find(w,"guardian").shellBreakReady,undefined);
 pulse(w,100000);const pending=adventureState(w).wildThreat,m=find(w,"guardian",100600);assert.equal(pending.id,"guardian");assert.equal(m.shellBreakReady,true);assert.ok(m.powerDamage>=24&&m.powerDamage<48);
 const r=power(w,100600),after=adventureState(w);assert.equal(r.adventureEffect.shellBreak,true);assert.equal(r.adventureEffect.damage,m.powerDamage);assert.equal(after.enemies.guardian.hp,48-m.powerDamage);assert.equal(after.focus,0);assert.equal(after.hp,before.hp);assert.equal(after.xp,before.xp);assert.equal(w.player.coins,cash);assert.deepEqual(after.loot,before.loot);assert.equal(after.wildThreat.phase,"recover");assert.equal(after.wildThreat.nextAt,100600+ADVENTURE_RHYTHMS.guardian.recover);
 const loaded=JSON.parse(JSON.stringify(w));assert.deepEqual(adventureState(loaded),after);assert.equal(pulse(loaded,pending.nextAt).adventureThreatEffect,undefined);assert.equal(adventureState(loaded).hp,before.hp);pulse(loaded,after.wildThreat.nextAt);assert.equal(adventureState(loaded).wildThreat.phase,"windup");assert.equal(find(loaded,"guardian",after.wildThreat.nextAt).shellBreakReady,undefined);
 const fresh=make(),early=power(fresh,100000);assert.equal(early.adventureEffect.shellBreak,undefined);assert.equal(adventureState(fresh).wildThreat.phase,"windup");
 const late=make();pulse(late,100000);const due=adventureState(late).wildThreat.nextAt,expired=power(late,due);assert.equal(expired.adventureEffect.shellBreak,undefined);assert.ok(expired.adventureThreatEffect.damage>0);assert.ok(adventureState(late).hp<before.hp);
 const normal=make();pulse(normal,100000);strike(normal,"guardian",100100);strike(normal,"guardian",100700);assert.ok(find(normal,"guardian",100700).currentHP<=24);assert.equal(adventureState(normal).wildThreat.phase,"windup");assert.equal(adventureState(normal).wildThreat.nextAt,pending.nextAt);assert.equal(find(normal,"guardian",101300).shellBreakReady,undefined);
 const other=make();movePlayer(other,find(other,"crab1"));pulse(other,100000);assert.equal(find(other,"crab1",100600).shellBreakReady,undefined);
});

test("guardian preparation guidance uses real HP threshold, focus, computed power and active warning without new attacks",()=>{
 const c=vm.createContext({adventureThreatRadius,adventureRuneCaster}),source=readFileSync("src/adventure-client.js","utf8");vm.runInContext(source.slice(source.indexOf("function adventureCombatInstruction("),source.indexOf("function adventureCombatIntelHTML(")),c);
 const w=initialWorld();w.player.adventure={xp:144,hp:54,focus:1,owned:["forestBlade"],gear:{weapon:"forestBlade",armor:"cloth"}};go(w,"guardian");
 const cue=(override={})=>{const v=adventureView(w,100600),m={...v.monsters.find(m=>m.id==="guardian"),...override};return c.adventureCombatInstruction(v,m,null)};
 assert.match(cue().text,/破招需满战意 · 1\/3/);assert.match(cue().detail,/不强制破招/);w.player.adventure.focus=3;assert.match(cue({powerDamage:10}).text,/尚不能跨半血/);assert.match(cue().text,/等预警\/冷却/);assert.match(cue({near:false}).text,/靠近后攻击/);assert.match(cue({powerDamage:50}).text,/长按 J/);assert.match(cue({currentHP:24}).text,/长按 J/);
 adventureAction(w,{operation:"pulse"},100000);const before=structuredClone(w);assert.match(cue().text,/晶壳破招 · 蓄力 K/);assert.deepEqual(w,before);
});

test("anonymous notice travels once from actual reading through a complete natural conversation, never a private or guessed identity",async()=>{
 const {initialWorld,advanceLife,patrolNoticeShareView,patrolNoticeHeardRecords,patrolNoticeReadProof,patrolNoticeShareCandidate,ruleReply}=await import('../worker/index.js');
 const w=initialWorld();delete w.player;w.seq=2;w.events.push({id:2,at:480,kind:'festival',eventType:'publicPatrolReportCompleted',day:0,placeId:'plaza',participantsCount:2,text:'两位旅人分别完成了今日野外巡护，星灯广场的共同巡护公告已集齐！'});w.patrolReportRecord={day:0,ids:['fixture-a','fixture-b'],completedEventId:2,completedAt:480};const base=structuredClone(w);for(const n of base.npcs)n.lastPatrolNoticeSharedEventId=Number.MAX_SAFE_INTEGER;
 let relay=null;for(let i=0;i<20&&!relay;i++){const time=100000+i*8000;advanceLife(w,time);advanceLife(base,time);assert.deepEqual(w.npcs.map(n=>[n.x,n.y,n.action,n.energy,n.satiety,n.social,n.location,n.destination,n.relationships]),base.npcs.map(n=>[n.x,n.y,n.action,n.energy,n.satiety,n.social,n.location,n.destination,n.relationships]));relay=patrolNoticeShareView(w)[0];}
 assert.ok(relay&&relay.speakerId==='bai'&&relay.listenerId==='post'&&relay.reportId===2);assert.ok(relay.readId<relay.eventId);assert.equal(patrolNoticeShareView(base).length,0);assert.ok(!JSON.stringify(relay).includes('fixture-'));
 const a=w.npcs.find(n=>n.id===relay.speakerId),b=w.npcs.find(n=>n.id===relay.listenerId),m=b.memory.find(m=>m.eventId===relay.eventId);assert.ok(patrolNoticeReadProof(w,a,a.memory.find(m=>m.eventId===relay.readId)));assert.deepEqual(m.evidenceIds.slice(0,2),[relay.readId,relay.reportId]);assert.equal(m.sharedConversation.ids.length,2);assert.equal(b.memory.some(m=>m.type==='patrolNotice'&&m.reportEventId===relay.reportId),false);assert.equal(a.lastPatrolNoticeSharedEventId,relay.readId);
 const publicView={...w,player:{name:'fixture'},patrolReport:{complete:true}},reply=ruleReply(publicView,b,'听谁说过共同巡护公告？');assert.match(reply.reply,/听来的消息，不是我亲自看见公告或战斗/);assert.deepEqual(reply.evidenceIds,[relay.eventId]);assert.match(ruleReply({...w,player:{name:'fixture'}},b,'听谁说过共同巡护公告？').reply,/只在公共小镇/);
 const changed=structuredClone(w);changed.events.find(e=>e.id===relay.eventId).patrolNoticeShare.reportId=999;assert.equal(patrolNoticeHeardRecords(changed,changed.npcs.find(n=>n.id===b.id)).length,0);const rotated=structuredClone(w);rotated.events=[];assert.equal(patrolNoticeHeardRecords(rotated,rotated.npcs.find(n=>n.id===b.id)).length,1);const damaged=rotated.npcs.find(n=>n.id===b.id);damaged.memory.find(m=>m.eventId===relay.eventId).evidenceSnapshots[0].text='虚构';assert.equal(patrolNoticeHeardRecords(rotated,damaged).length,0);
 const session={openedAt:w.minute,topic:{key:'daily',evidenceIds:[]},dialogue:[]};const c=w.npcs.find(n=>n.id==='xi');assert.equal(patrolNoticeShareCandidate(w,session,b,c),null);assert.equal(patrolNoticeShareCandidate(w,session,a,c),null);
});

test("notice witness navigation validates actual shared receipt and route; explicit rule question remains free",async()=>{
 const {initialWorld,advanceLife,patrolNoticeShareView,patrolNoticeHeardRecords,patrolReportIntent,mapDirectionQuery,freeRuleChatIntent}=await import('../worker/index.js');const w=initialWorld(),player=w.player;delete w.player;w.seq=2;w.events.push({id:2,at:480,kind:'festival',eventType:'publicPatrolReportCompleted',day:0,placeId:'plaza',participantsCount:2,text:'两位旅人分别完成了今日野外巡护，星灯广场的共同巡护公告已集齐！'});w.patrolReportRecord={day:0,ids:['fixture-a','fixture-b'],completedEventId:2,completedAt:480};let relay;for(let i=0;i<20&&!relay;i++){advanceLife(w,100000+i*8000);relay=patrolNoticeShareView(w)[0]}assert.ok(relay);const n=w.npcs.find(n=>n.id===relay.listenerId),v={...w,player,patrolReport:{complete:true,relays:[relay]}};
 const source=readFileSync('src/client.js','utf8'),c=vm.createContext({freeRuleChatIntent});vm.runInContext(readFileSync("src/map.js","utf8"),c);vm.runInContext(source.slice(source.indexOf('function patrolRelayDestination('),source.indexOf('async function runPatrolRelayDestination(')),c);vm.runInContext(source.slice(source.indexOf('function quickPatrolRelayFor('),source.indexOf('function fillQuickPatrolRelay(')),c);
 const p=c.patrolRelayDestination(v,relay.eventId);assert.equal(p.id,n.id);assert.deepEqual(JSON.parse(JSON.stringify(p.path)),mapLegalRadiusRoute(player,n,3));assert.equal(c.patrolRelayDestination({...v,patrolReport:{complete:false,relays:[relay]}},relay.eventId),null);assert.equal(c.patrolRelayDestination(v,relay.eventId+1),null);assert.equal(c.patrolRelayDestination({...v,patrolReport:{complete:true,relays:[{...relay,listenerId:'xi'}]}},relay.eventId),null);assert.equal(c.quickPatrolRelayFor({...v,patrolReport:undefined},n.id),null);assert.equal(c.quickPatrolRelayFor(v,n.id).eventId,relay.eventId);assert.equal(c.quickFreeQuestion('听谁说过共同巡护公告？'),true);assert.equal(c.quickFreeQuestion('今天心情如何？'),false);
});

test("completed public patrol receipt prioritizes actual evidence while uncompleted form remains actionable",async()=>{
 const {initialWorld}=await import('../worker/index.js'),w=initialWorld(),source=readFileSync('src/client.js','utf8');
 const c=vm.createContext({W:w,worldMode:'public',busy:false,playerTraveling:()=>false,heldKeys:new Map(),landmarkNear:()=>true,esc:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;'),patrolRelayDestination:()=>null});
 vm.runInContext(source.slice(source.indexOf('function patrolReportHTML('),source.indexOf('function lanternHTML(')),c);
 w.patrolReport={count:1,goal:2,complete:false,joined:false,qualified:true,readers:[],relays:[]};let html=c.patrolReportHTML();assert.match(html,/id="patrolReportSubmit" class="primary" >登记我的巡护/);assert.match(html,/class="progress"/);assert.doesNotMatch(html,/patrol-report-complete/);
 w.patrolReport={...w.patrolReport,count:2,complete:true,readers:[{name:'白曦'}],relays:[{speakerId:'bai',listenerId:'post',eventId:38}]};w.npcs.push({id:'post',name:'小邮'});
 const before=JSON.stringify(w);html=c.patrolReportHTML();assert.match(html,/patrol-report-complete/);assert.match(html,/今日共同目标已集齐/);assert.match(html,/已读公告：<b>白曦/);assert.match(html,/邻里转述：白曦 → 小邮/);assert.match(html,/#38/);assert.match(html,/id="patrolReportSubmit" disabled/);assert.doesNotMatch(html,/class="progress"/);assert.match(html,/午夜刷新/);assert.match(html,/不公开身份或战斗记录/);assert.equal(JSON.stringify(w),before);
 w.patrolReport.joined=true;assert.match(c.patrolReportHTML(),/我的巡护已登记/);c.worldMode='private';assert.equal(c.patrolReportHTML(),'');
});

test("tide spirit locks its next below-half straight warning; a sideways dodge escapes but straight retreat still hits",()=>{
 const w=initialWorld();w.player.adventure={...adventureState(w),xp:1093,hp:90,owned:["woodSword","cloth","mirrorBlade","mirrorArmor"],gear:{weapon:"mirrorBlade",armor:"mirrorArmor"}};
 const id="tidePhantom";let now=100000;const enemy=()=>find(w,id,now);
 movePlayer(w,{x:enemy().x,y:enemy().y-1});let a=strike(w,id,now),old=structuredClone(adventureState(w).wildThreat);assert.ok(a.adventureEffect.damage>0);assert.equal(old.line,undefined);assert.equal(old.nextAt-old.lastAt,1350);
 while(enemy().currentHP*2>enemy().hp){now+=600;a=strike(w,id,now);assert.equal(a.adventureEffect.victory,false)}
 assert.deepEqual(adventureState(w).wildThreat,old);now=old.nextAt;assert.ok(adventureAction(w,{operation:"pulse"},now).adventureThreatEffect.damage>0);
 now=adventureState(w).wildThreat.nextAt;adventureAction(w,{operation:"pulse"},now);
 const line=structuredClone(adventureState(w).wildThreat),m=enemy(),hp=adventureState(w).hp;
 assert.equal(line.line,"north");assert.equal(line.nextAt-line.lastAt,1800);assert.deepEqual(adventureThreatTiles(m,line),[{x:m.x,y:m.y-1},{x:m.x,y:m.y-2}]);
 assert.deepEqual(adventureState(JSON.parse(JSON.stringify(w))).wildThreat,line);
 const malformed=structuredClone(w);malformed.player.adventure.wildThreat.line="diagonal";assert.equal(adventureState(malformed).wildThreat,undefined);
 const hit=structuredClone(w);movePlayer(hit,{x:m.x,y:m.y-2});assert.deepEqual(adventureState(hit).wildThreat,line);assert.equal(find(hit,id,now).dangerNear,true);const damage=adventureAction(hit,{operation:"pulse"},line.nextAt);assert.ok(damage.adventureThreatEffect.damage>0);assert.ok(adventureState(hit).hp<hp);
 const miss=structuredClone(w);movePlayer(miss,{x:m.x-1,y:m.y-1});assert.deepEqual(adventureState(miss).wildThreat,line);assert.equal(find(miss,id,now).dangerNear,false);const result=adventureAction(miss,{operation:"pulse"},line.nextAt);assert.match(result.receipt,/潮光直刺.*未受到伤害/);assert.equal(adventureState(miss).hp,hp);
 const automatic=adventureDodgePlan(w,adventureView(w,now),"away");assert.equal(automatic.face,"west");assert.ok(automatic.path.every(q=>q.y===w.player.y));
 const dodged=structuredClone(w),dodge=adventureAction(dodged,{operation:"dodge",direction:"away"},now+100);assert.equal(dodge.dodge.escaped,true);assert.deepEqual(adventureState(dodged).wildThreat,line);assert.equal(find(dodged,id,now).dangerNear,false);assert.equal(adventureState(dodged).hp,hp);
 const stale=structuredClone(w);adventureAction(stale,{operation:"pulse"},line.lastAt+6000);assert.equal(adventureState(stale).hp,hp);assert.equal(adventureState(stale).wildThreat.line,"north");
});

test("tide line edge arrows remain inside exactly marked cells for each cardinal direction",()=>{
 const src=readFileSync("src/adventure-client.js","utf8"),engine=readFileSync("src/adventure.js","utf8"),c=vm.createContext({adventureTideLine,adventureThreatTiles});
 vm.runInContext(engine.slice(engine.indexOf("const ADVENTURE_DODGE_DIRECTIONS="),engine.indexOf("// Enemy-specific rhythms")),c);
 vm.runInContext(src.slice(src.indexOf("function adventureTideOutlineSegments("),src.indexOf("function drawAdventureTideOutline(")),c);
 const m=ADVENTURE_MONSTERS.tidePhantom;
 for(const dir of ["north","west","east","south"]){const t={id:m.id,phase:"windup",line:dir},actual=adventureThreatTiles(m,t),segments=c.adventureTideOutlineSegments(m,t,32);assert.equal(segments.length,actual.length*2);for(const s of segments){assert.ok(actual.some(q=>q.x===s.cell.x&&q.y===s.cell.y));assert.ok(s.points.every(p=>p.x>s.cell.x*32&&p.x<(s.cell.x+1)*32&&p.y>s.cell.y*32&&p.y<(s.cell.y+1)*32))}}
 assert.equal(c.adventureTideOutlineSegments(m,{id:m.id,phase:"recover",line:"north"},32).length,0);assert.equal(c.adventureTideOutlineSegments(m,{id:m.id,phase:"windup",line:"invalid"},32).length,0);
});

test("half-health eastern fox uses a timed legal retreat, no damage or movement until real pounce warning",async()=>{
 const {adventureFoxRetreat,ADVENTURE_MONSTERS}=await import('../worker/index.js'),w=initialWorld();w.player.adventure={xp:504};movePlayer(w,{x:65,y:5});
 const start=adventureView(w,100000).monsters.find(m=>m.id==='fox2'),base=ADVENTURE_MONSTERS.fox2;
 assert.equal(adventureFoxRetreat(base,start,w.player,65),null);assert.equal(adventureFoxRetreat(ADVENTURE_MONSTERS.fox1,start,w.player,26),null);
 for(let i=0;i<3;i++)adventureAction(w,{operation:'strike',target:'fox2'},100000+i*560);
 assert.equal(adventureView(w,101120).monsters.find(m=>m.id==='fox2').currentHP,26);const expected=adventureFoxRetreat(base,start,w.player,26);assert.ok(expected);
 const pulse=now=>adventureAction(w,{operation:'pulse'},now);
 assert.ok(pulse(101200).adventureThreatEffect.damage>0);const recover=adventureView(w,101200),hp=recover.hp,coins=w.player.coins,xp=recover.xp,loot=structuredClone(recover.loot);
 assert.equal(recover.monsters.find(m=>m.id==='fox2').foxRetreatReady,true);assert.equal(pulse(102649).adventureMovement,undefined);
 const beforeRetreat=structuredClone(w),shift=pulse(102650),v=adventureView(w,102650);assert.deepEqual(shift.adventureReposition,{target:'fox2',from:{x:start.x,y:start.y},to:expected});assert.deepEqual(shift.adventureMovement.routes.fox2,[expected]);assert.equal(shift.adventureThreatEffect,undefined);assert.equal(v.hp,hp);assert.equal(w.player.coins,coins);assert.equal(v.xp,xp);assert.deepEqual(v.loot,loot);assert.equal(v.wildThreat.foxRetreat,true);assert.equal(v.wildThreat.nextAt-v.wildThreat.lastAt,1050);assert.equal(adventureView(JSON.parse(JSON.stringify(w)),102650).wildThreat.foxRetreat,true);
 const invalid=structuredClone(w);invalid.player.adventure.wildThreat.nextAt+=1;assert.equal(adventureView(invalid,102650).wildThreat,undefined);
 const walking=structuredClone(w);movePlayer(walking,{x:66,y:5});assert.deepEqual([adventureView(walking,102700).monsters.find(m=>m.id==='fox2').x,adventureView(walking,102700).monsters.find(m=>m.id==='fox2').y],[expected.x,expected.y]);assert.equal(adventureView(walking,102700).hp,hp);
 assert.equal(pulse(103699).adventureMovement,undefined);const pounce=pulse(103700),warning=adventureView(w,103700);assert.equal(pounce.adventureThreatEffect,undefined);assert.equal(warning.wildThreat.foxRetreat,undefined);assert.equal(warning.wildThreat.phase,'windup');assert.equal(warning.wildThreat.nextAt-warning.wildThreat.lastAt,1200);assert.equal(warning.hp,hp);assert.equal(pounce.adventureMovement.routes.fox2.length,1);
 const stale=adventureAction(beforeRetreat,{operation:'pulse'},108000);assert.equal(stale.adventureReposition,undefined);assert.equal(adventureView(beforeRetreat,108000).hp,hp);
});

test("half-health eastern fox camera clearance is stable on narrow screens without moving the actual traveler",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({W:{player:{adventure:{enemies:{fox2:{hp:21}}}}},ADVENTURE_MONSTERS:{fox2:{hp:65}},adventureMobileBias:0,adventureRenderedTarget:"fox2",adventureCommittedThreat:()=>false,reducedMotion:{matches:true}});
 vm.runInContext(source.slice(source.indexOf("function adventureCombatCameraBias("),source.indexOf("// Actual committed enemy coordinate")),c);
 const p={x:2000,y:200};for(const phase of ["approach","windup","recover"]){const a=c.adventureCombatCameraAnchor(p,1,390,390,true,{id:"fox2",phase});assert.equal(a.x,1904);assert.equal(a.y,200)}assert.deepEqual(p,{x:2000,y:200});assert.equal(c.adventureCombatCameraAnchor(p,1,390,390,false,{id:"fox2"}).x,2000);assert.equal(c.adventureCombatCameraAnchor(p,1,320,320,true,{id:"fox2"}).x,1904);c.W.player.adventure.enemies.fox2.hp=40;assert.equal(c.adventureCombatCameraAnchor(p,1,390,390,true,{id:"fox2"}).x,1948);
});


test("star islands offer actual level-gated battles, loot, forge, equipment and old-save proof without changing earlier region rewards",()=>{
 const w=initialWorld(),base=adventureState(w);
 w.player.coins=120;w.player.adventure={...base,xp:1550,hp:90,owned:["woodSword","cloth","mirrorBlade","mirrorArmor"],gear:{weapon:"mirrorBlade",armor:"mirrorArmor"}};
 const original=structuredClone(w),start=adventureView(w,100000);assert.equal(start.level,11);assert.equal(start.loot.starOre,0);assert.equal(start.bestiaryView.total,14);
 for(const m of start.monsters.filter(m=>m.zone==="starIsle")){assert.ok(pathTo(w.player,m).length);assert.equal(m.eligible,false)}
 let now=100000;
 const rest=()=>{movePlayer(w,{x:12,y:10});if(adventureView(w,now).hp<adventureView(w,now).maxHP)adventureAction(w,{operation:"rest"},now+=600);};
 const battle=id=>{const m=find(w,id,now);movePlayer(w,{x:m.x,y:m.y});for(let i=0;i<40;i++){const v=adventureView(w,now),t=v.wildThreat;now+=600;
  if(t?.id===id&&t.phase==="windup"&&t.nextAt<=now&&v.hp<=m.retaliation){throw Error("unsafe battle "+id)}
  const r=strike(w,id,now);if(r.adventureEffect?.victory)return;
  assert.ok(!r.relocated,"player defeated");
 }throw Error("not defeated "+id)};
 battle("frostSnail");assert.equal(adventureView(w,now).loot.starOre,2);assert.equal(adventureView(w,now).level,12);assert.ok(adventureDefeatLedger(w).frostSnail);
 rest();movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"forge",item:"starBlade"},now+=600);adventureAction(w,{operation:"equip",item:"starBlade"},now+=600);assert.equal(adventureView(w,now).gear.weapon,"starBlade");assert.equal(adventureView(w,now).loot.starOre,0);
 rest();battle("starShade");assert.equal(adventureView(w,now).loot.starOre,2);assert.ok(adventureDefeatLedger(w).starShade);
 rest(); w.minute+=60;battle("frostSnail");assert.equal(adventureView(w,now).level,13);assert.equal(adventureView(w,now).loot.starOre,4);
 rest();movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"forge",item:"starArmor"},now+=600);adventureAction(w,{operation:"equip",item:"starArmor"},now+=600);
 rest();battle("starColossus");const end=adventureView(JSON.parse(JSON.stringify(w)),now);assert.equal(end.gear.armor,"starArmor");assert.equal(end.loot.starOre,4);assert.ok(end.bestiary.starColossus);assert.equal(end.bestiaryView.count,3);
 assert.equal(adventureView(original).loot.starOre,0);assert.equal(adventureView(original).gear.weapon,"mirrorBlade");
 assert.equal(adventureStarGuide(w).status,"complete");assert.equal(adventureStarGuide(w).progress,5);
});

test("star expedition guide previews real paths, respects level, unsafe HP, actual material and coin targets, without changing the save",()=>{
 const w=initialWorld();assert.equal(adventureStarGuide(w).status,"locked");
 w.player.adventure={xp:1320,hp:1,owned:["mirrorBlade","mirrorArmor"],gear:{weapon:"mirrorBlade",armor:"mirrorArmor"}};
 const before=structuredClone(w);assert.equal(adventureStarGuide(w).target.kind,"adventureRest");assert.deepEqual(w,before);
 w.player.adventure.hp=96;const g=adventureStarGuide(w),path=mapLegalRadiusRoute(w.player,g.target,1);assert.equal(g.target.id,"frostSnail");assert.equal(g.progress,0);assert.ok(path.length>30);assert.equal(path.find(p=>p.y===41).x,71);
 const src=readFileSync("src/navigation.js","utf8"),ctx=vm.createContext({adventureStarGuide,mapLegalRadiusRoute,mapRoute:(a,b)=>pathTo(a,b),journeyTrack:()=>false});vm.runInContext(src.slice(src.indexOf("function questTarget("),src.indexOf("function visualTravel(")),ctx);
 assert.deepEqual(JSON.parse(JSON.stringify(ctx.questRoute(w,"starAdventure").path)),path);assert.equal(ctx.questTarget(w,"off"),null);
 const now=defeat(w,"frostSnail",100000);movePlayer(w,{x:12,y:10});adventureAction(w,{operation:"rest"},now+600);
 const after=structuredClone(w),guide=adventureStarGuide(w);assert.equal(guide.progress,1);assert.match(guide.target.label,/打造星砂长剑/);assert.deepEqual(w,after);
 w.player.coins=0;const poor=adventureStarGuide(w);assert.equal(poor.target,null);assert.match(poor.wait.label,/星币 0\/22/);assert.equal(poor.progress,1);
 w.player.coins=100;movePlayer(w,{x:36,y:8});adventureAction(w,{operation:"forge",item:"starBlade"},now+1000);assert.equal(adventureStarGuide(w).progress,2);assert.match(adventureStarGuide(w).wait.label,/提升至 Lv.12/);w.minute+=60;assert.match(adventureStarGuide(w).target.label,/提升至 Lv.12/);
});

test("personal star camp requires earned frost proof and resources, repairs once, and enables actual safe free rest",()=>{
 const w=initialWorld(),c=STAR_ISLAND_CAMP,now=100000;
 w.player.coins=100;w.player.adventure={xp:1440,hp:96,owned:["mirrorBlade","mirrorArmor"],gear:{weapon:"mirrorBlade",armor:"mirrorArmor"}};
 movePlayer(w,c);assert.equal(adventureView(w).campView.near,true);assert.equal(adventureView(w).campView.canRepair,false);
 assert.throws(()=>adventureAction(w,{operation:"repairStarCamp",coins:0,ore:0},now),/实际击败/);
 const t=defeat(w,"frostSnail",now);movePlayer(w,{x:12,y:10});if(adventureView(w).hp<adventureView(w).maxHP)adventureAction(w,{operation:"rest"},t+600);
 assert.equal(adventureView(w).loot.starOre,2);assert.throws(()=>adventureAction(w,{operation:"repairStarCamp"},t+1000),/安全相邻格/);
 movePlayer(w,c);const coins=w.player.coins,pre=adventureView(w),r=adventureAction(w,{operation:"repairStarCamp",ore:999,coins:999},t+1600),v=adventureView(w);
 assert.match(r.receipt,/已修复/);assert.equal(w.player.coins,coins-12);assert.equal(v.loot.starOre,0);assert.equal(v.xp,pre.xp);assert.equal(v.campView.repaired,true);assert.equal(v.campView.canRepair,false);assert.ok(adventureCampRecord(w));
 const saved=JSON.parse(JSON.stringify(w));assert.equal(adventureView(saved).campView.repaired,true);assert.throws(()=>adventureAction(saved,{operation:"repairStarCamp"},t+2200),/不可重复/);
 saved.player.adventure.hp=32;assert.equal(adventureView(saved).campView.canRest,true);const cost=saved.player.coins,rest=adventureAction(saved,{operation:"rest"},t+2800);assert.match(rest.receipt,/恢复/);assert.equal(adventureView(saved).hp,adventureView(saved).maxHP);assert.equal(saved.player.coins,cost);assert.equal(adventureView(saved).loot.starOre,0);
 saved.player.adventure.hp=1;movePlayer(saved,{x:70,y:44});assert.equal(adventureView(saved).campView.canRest,false);assert.throws(()=>adventureAction(saved,{operation:"rest"},t+3400),/安全近处/);const target=adventureSafeRestTarget(saved,adventureView(saved));assert.equal(target.id,"starCamp");assert.equal(target.distance,1);assert.deepEqual(target.path,[{x:70,y:43}]);
 assert.equal(adventureStarGuide(saved).target.id,"starCamp");assert.equal(adventureStarGuide(saved).target.radius,1);
 const bad=structuredClone(saved);bad.player.adventure.camp.eventId=bad.seq+1;assert.equal(adventureCampRecord(bad),null);assert.equal(adventureView(bad).campView.repaired,false);
});

test("public star camp repair uses personal CAS, actual victory and private save isolation",async()=>{
 const env={DB:mkDB()},origNow=Date.now;let now=origNow();Date.now=()=>now;
 const call=async(uid,body,mode="public")=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+mode),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world:mode})}:{})}),env);return {status:r.status,j:await r.json()}};
 const act=async(uid,j,type,extra)=>call(uid,{revision:j.revision,playerRevision:j.playerRevision,type,...extra});
 try{
  let a=(await call("camp-a")).j,b=(await call("camp-b")).j;
  const row=JSON.parse((await env.DB.prepare("SELECT state_json FROM public_players WHERE user_id=?").bind("camp-a").first()).state_json);
  row.player.adventure={xp:1440,owned:["mirrorBlade","mirrorArmor"],gear:{weapon:"mirrorBlade",armor:"mirrorArmor"}};
  await env.DB.prepare("UPDATE public_players SET state_json=? WHERE user_id=?").bind(JSON.stringify(row),"camp-a").run();a=(await call("camp-a")).j;
  const m=adventureView(a.world,now).monsters.find(m=>m.id==="frostSnail");
  let rr=await act("camp-a",a,"move",{x:m.x,y:m.y});assert.equal(rr.status,200);a=rr.j;
  for(let i=0;i<15;i++){now+=600;const result=await act("camp-a",a,"adventure",{operation:"strike",target:m.id});assert.equal(result.status,200,JSON.stringify(result.j));a=result.j;if(a.adventureEffect?.victory)break}
  assert.ok(adventureView(a.world,now).bestiary.frostSnail);rr=await act("camp-a",a,"move",{x:70,y:42});assert.equal(rr.status,200);a=rr.j;
  const before=a.world.player.coins;assert.ok(adventureView(a.world,now).campView.canRepair);
  const results=await Promise.all([act("camp-a",a,"adventure",{operation:"repairStarCamp"}),act("camp-a",a,"adventure",{operation:"repairStarCamp"})]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);a=(await call("camp-a")).j;b=(await call("camp-b")).j;assert.equal(a.world.player.coins,before-12);assert.equal(adventureView(a.world,now).campView.repaired,true);assert.equal(adventureView(a.world,now).loot.starOre,0);assert.equal(adventureView(b.world,now).campView.repaired,false);assert.ok(b.world.visitors.every(v=>!v.adventure&&!v.camp));assert.ok(!b.world.events.some(e=>e.eventType==="starCampRepaired"));assert.equal(adventureView((await call("camp-a",null,"private")).j.world,now).campView.repaired,false);assert.equal(a.model.used,0);
 }finally{Date.now=origNow}
});

test("star camp route and compact interaction use legal adjacent arrival and reject stale contexts",async()=>{
 const w=initialWorld(),calls=[],source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({W:w,STAR_ISLAND_CAMP,mapLegalRadiusRoute,worldEpoch:1,worldMode:"private",adventureContextCurrent:c=>c.epoch===1&&c.mode==="private",adventureUILocked:()=>false,closeAdventurePanel:()=>calls.push(["close"]),openAdventurePanel:x=>calls.push(["open",x.camp])&&true,act:(type,data)=>{calls.push([type,data.x,data.y]);return true},esc:String});
 vm.runInContext(source.slice(source.indexOf("function adventureCampPath("),source.indexOf("function adventureCampRows("))+source.slice(source.indexOf("function adventureCampHTML("),source.indexOf("function adventurePanelHTML(")),c);
 const path=JSON.parse(JSON.stringify(c.adventureCampPath(w)));assert.ok(path.length>20);assert.equal(path.find(p=>p.y===41).x,71);
 assert.equal(await c.travelStarCamp({epoch:0,mode:"private"}),false);assert.deepEqual(calls,[]);
 await c.travelStarCamp();assert.deepEqual(calls,[["close"],["move",path.at(-1).x,path.at(-1).y]]);assert.deepEqual([w.player.x,w.player.y],[12,12]);movePlayer(w,path.at(-1));assert.equal(await c.travelStarCamp(),true);assert.deepEqual(calls.slice(-2),[["close"],["open",true]]);
 const html=c.adventureCampHTML(adventureView(w),false);assert.match(html,/星潮营地/);assert.match(html,/生命 36\/36/);assert.match(html,/data-adventure-op="repairStarCamp" disabled/);assert.doesNotMatch(html,/装备方案|冒险主线|adventureGearSection/);
});

test("camp sign placement keeps the true anchor close and avoids player name and HUD",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),nav=readFileSync("src/navigation.js","utf8"),c=vm.createContext({});
 vm.runInContext(nav.slice(nav.indexOf("function readableMapLabels("),nav.indexOf("// Classification of recorded events"))+source.slice(source.indexOf("function starCampLabelPlacement("),source.indexOf("function drawStarCamp(")),c);
 const r={left:140,top:114,right:250,bottom:136},name={left:165,top:112,right:220,bottom:134},hud={left:0,top:0,right:180,bottom:104};
 const fit=c.starCampLabelPlacement(r,320,700,[name,hud]);assert.ok(fit);assert.notEqual(fit.x===0&&fit.y===0,true);
 assert.deepEqual([...c.readableMapLabels([{...fit.box,id:"camp",priority:1}],320,700,[name,hud])],["camp"]);
 const clean=c.starCampLabelPlacement(r,390,700,[]);assert.equal(clean.x,0);assert.equal(clean.y,0);
 assert.equal(c.starCampLabelPlacement(r,320,700,[{left:0,top:0,right:320,bottom:700}]),null);
});

test("harbor note sign extends its local search only when original slots are blocked",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),nav=readFileSync("src/navigation.js","utf8"),c=vm.createContext({});
 vm.runInContext(nav.slice(nav.indexOf("function readableMapLabels("),nav.indexOf("// Classification of recorded events"))+source.slice(source.indexOf("function starCampLabelPlacement("),source.indexOf("function drawIslandChart(")),c);
 const r={left:130,top:390,right:255,bottom:416},crowded={left:0,top:313,right:390,bottom:700};
 assert.equal(c.starCampLabelPlacement(r,390,700,[crowded]),null);const fit=c.harborNoteLabelPlacement(r,390,700,[crowded]);assert.ok(fit);assert.ok(fit.y<0&&fit.y>=-152);assert.ok(fit.box.bottom<crowded.top);assert.deepEqual([...c.readableMapLabels([{...fit.box,id:"note",priority:1}],390,700,[crowded])],["note"]);
 const clean=c.harborNoteLabelPlacement(r,390,700,[]);assert.equal(clean.x,0);assert.equal(clean.y,0);assert.equal(c.harborNoteLabelPlacement(r,390,700,[{left:0,top:0,right:390,bottom:700}]),null);
});

test("island chart observes real exact tiles, anonymous publication and genuine library reading",async()=>{
 const {ISLAND_CHART_POINTS,islandChartView,islandChartObserve,islandChartSubmit,islandChartReaders,islandChartBoard}=await import("../worker/index.js");
 const w=initialWorld(),old=structuredClone(w),coins=w.player.coins;assert.equal(islandChartView(w).count,0);assert.deepEqual(w,old);
 assert.throws(()=>islandChartObserve(w,{id:"west",minute:w.minute}),/实际望台/);
 for(const p of ISLAND_CHART_POINTS){movePlayer(w,p);assert.throws(()=>islandChartObserve(w,{id:p.id,minute:w.minute-30}),/重新同步/);islandChartObserve(w,{id:p.id,minute:w.minute});assert.throws(()=>islandChartObserve(w,{id:p.id,minute:w.minute}),/实际望台/)}
 const evidenceIds=islandChartView(w).points.map(p=>p.record.eventId);
 assert.throws(()=>islandChartSubmit(w,{evidenceIds}),/亲自到图书馆/);movePlayer(w,{x:5,y:7});
 assert.throws(()=>islandChartSubmit(w,{evidenceIds:[-1,evidenceIds[1]]}),/两个实际/);islandChartSubmit(w,{evidenceIds});assert.deepEqual(Object.keys(islandChartBoard(w)).sort(),["at","eventId","weather"]);assert.equal(islandChartReaders(w).length,0);assert.throws(()=>islandChartSubmit(w,{evidenceIds}),/尚未提交/);
 for(let i=0;i<48;i++)advanceLife(w,1);
 assert.ok(islandChartReaders(w).some(n=>n.id==="bai"));assert.equal(w.player.coins,coins);
 const reply=ruleReply(w,w.npcs.find(n=>n.id==="bai"),"星潮群岛实地海图看过吗");assert.match(reply.reply,/没有亲自去过群岛/);assert.equal(reply.evidenceIds.length,1);
 const other=w.npcs.find(n=>n.id==="shi");assert.match(ruleReply(w,other,"星潮海图看过吗").reply,/还没有亲自研读/);
 for(let i=0;i<48;i++)advanceLife(w,1);assert.equal(w.npcs.find(n=>n.id==="bai").memory.filter(m=>m.type==="islandChartRead").length,1);
});
test("public island chart publication is atomic and does not leak personal observation evidence",async()=>{
 const {ISLAND_CHART_POINTS,islandChartView,islandChartBoard,islandChartReaders}=await import("../worker/index.js"),env={DB:mkDB()},orig=Date.now;let now=orig();Date.now=()=>now;
 const call=async(uid,body,mode="public")=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+mode),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world:mode})}:{})}),env);return {status:r.status,j:await r.json()}};
 const act=(uid,j,type,data={})=>call(uid,{type,revision:j.revision,playerRevision:j.playerRevision,...data});
 try{
  let a=(await call("island-a")).j,b=(await call("island-b")).j;
  const coins=a.world.player.coins,expectOK=async(p)=>{const r=await p;assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
  for(const p of ISLAND_CHART_POINTS){a=await expectOK(act("island-a",a,"move",{x:p.x,y:p.y}));a=await expectOK(act("island-a",a,"islandChartObserve",{id:p.id,minute:a.world.minute}))}
  assert.equal(islandChartView(a.world).count,2);assert.equal(islandChartView((await call("island-b")).j.world).count,0);
  const ids=islandChartView(a.world).points.map(p=>p.record.eventId);assert.ok(ids.every(id=>id>=1e9));
  a=await expectOK(act("island-a",a,"move",{x:5,y:7}));
  const parallel=await Promise.all([act("island-a",a,"islandChartSubmit",{evidenceIds:ids}),act("island-a",a,"islandChartSubmit",{evidenceIds:ids})]);assert.deepEqual(parallel.map(r=>r.status).sort(),[200,409]);
  a=(await call("island-a")).j;b=(await call("island-b")).j;assert.equal(a.world.player.coins,coins);assert.equal(islandChartView(a.world).count,2);assert.equal(islandChartView(b.world).count,0);assert.ok(islandChartBoard(b.world));assert.equal(islandChartReaders(b.world).length,0);assert.ok(!b.world.events.some(e=>["islandChartObserved","islandChartReceipt"].includes(e.eventType)));assert.ok(b.world.visitors.every(v=>!v.islandChartNotes));assert.ok(!JSON.stringify(b.world.islandChartBoardRecord).includes(String(ids[0])));assert.equal(islandChartBoard((await call("island-a",null,"private")).j.world),null);
  for(let i=0;i<14;i++){now+=7100;b=await expectOK(act("island-b",b,"ruleStep"))}
  assert.ok(islandChartReaders(b.world).some(n=>n.id==="bai"));assert.equal(b.model.used,0);
 }finally{Date.now=orig}
});

test("library island chart compact panel validates context and never submits automatically",async()=>{
 const {islandChartView,islandChartObserve,islandChartBoard,islandChartSubmit}=await import("../worker/index.js"),w=initialWorld(),calls=[],context={chart:true,epoch:1,mode:"private"};
 const source=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({W:w,islandChartView,islandChartBoardText:b=>"匿名提交海图",esc:String,adventureContextCurrent:x=>x===context,adventurePanelOpen:true,adventurePanelContext:context,adventureUILocked:()=>false,act:(type,data)=>{calls.push([type,data]);return true},closeAdventurePanel:()=>{},mapRoute:pathTo,openPlaceGuide:id=>calls.push(id),$:()=>null});
 vm.runInContext(source.slice(source.indexOf("function adventureIslandChartHTML("),source.indexOf("function adventureCampHTML(")),c);
 assert.equal(c.adventureIslandChartHTML(w,false),"");assert.equal(await c.runAdventureChart(context,"submit"),false);assert.deepEqual(calls,[]);
 for(const p of islandChartView(w).points){movePlayer(w,p);islandChartObserve(w,{id:p.id,minute:w.minute})}
 movePlayer(w,{x:5,y:7});const html=c.adventureIslandChartHTML(w,false);assert.match(html,/实地海图 2\/2/);assert.match(html,/匿名提交海图/);assert.doesNotMatch(html,/装备方案|旅人手册/);assert.deepEqual(calls,[]);
 assert.equal(await c.runAdventureChart({chart:true},"submit"),false);assert.deepEqual(calls,[]);assert.equal(await c.runAdventureChart(context,"submit"),true);assert.equal(calls[0][0],"islandChartSubmit");assert.deepEqual([...calls[0][1].evidenceIds],islandChartView(w).points.map(p=>p.record.eventId));assert.equal(islandChartBoard(w),null);
 islandChartSubmit(w,calls[0][1]);assert.match(c.adventureIslandChartHTML(w,false),/真实研读/);assert.equal(await c.runAdventureChart(context,"submit"),false);assert.equal(calls.length,1);
});

test("real island chart relay requires completed dialogue, only actual readers speak, evidence survives 28 days",async()=>{
 const {islandChartView,islandChartObserve,islandChartSubmit,islandChartReaders,islandChartRelays,islandChartHeard}=await import("../worker/index.js"),w=initialWorld();
 for(const p of islandChartView(w).points){movePlayer(w,p);islandChartObserve(w,{id:p.id,minute:w.minute})}movePlayer(w,{x:5,y:7});islandChartSubmit(w,{evidenceIds:islandChartView(w).points.map(p=>p.record.eventId)});
 const seen=new Set(),completed=[];let abort=0;
 for(let i=0;i<48*28;i++){
  advanceLife(w,1);
  for(const e of w.events.filter(e=>e.topicLabel==="聊聊群岛实地海图"&&!seen.has(e.id))){
   seen.add(e.id);
   if(e.dialogue?.length<4){abort++;assert.equal(e.islandChartRelay,undefined)}
   else if(e.islandChartRelay){const r=e.islandChartRelay;assert.equal(e.source,"rule");assert.equal(e.dialogue.length,4);assert.deepEqual(e.dialogue.map(d=>d.id),[r.speakerId,r.listenerId,r.speakerId,r.listenerId]);assert.deepEqual(e.evidenceIds.slice(0,2),[r.readId,r.boardId]);assert.ok(r.boardId<r.readId&&r.readId<e.id);completed.push(r)}
  }
 }
 assert.ok(abort>0);assert.equal(completed.length,2);const read=new Set(islandChartReaders(w).map(n=>n.id)),heard=islandChartRelays(w);assert.equal(heard.length,2);
 assert.equal(new Set(heard.map(r=>r.speakerId)).size,2);assert.ok(heard.every(r=>read.has(r.speakerId)&&!read.has(r.listenerId)));
 for(const r of heard){const n=w.npcs.find(n=>n.id===r.listenerId),sender=w.npcs.find(n=>n.id===r.speakerId);assert.equal(islandChartHeard(w,n).eventId,r.eventId);const reply=ruleReply(w,n,"星潮群岛海图听说过吗");assert.match(reply.reply,new RegExp("听"+sender.name+"说"));assert.match(reply.reply,/不是我亲自观测或亲自研读/);assert.deepEqual(reply.evidenceIds,[r.eventId]);const forged=structuredClone(w),m=forged.npcs.find(n=>n.id===r.listenerId).memory.find(m=>m.eventId===r.eventId);m.evidenceSnapshots[0].text="没有真实来源";assert.equal(islandChartHeard(forged,forged.npcs.find(n=>n.id===r.listenerId)),null)}
});

test("public island chart relay hearsay is shared evidence, private chats and personal records stay isolated",async()=>{
 const {ISLAND_CHART_POINTS,islandChartView,islandChartRelays,islandChartBoard}=await import("../worker/index.js"),env={DB:mkDB()},orig=Date.now;let now=orig();Date.now=()=>now;
 const call=async(uid,body,mode="public")=>{const r=await route(new Request("https://example.test"+(body?"/api/action":"/api/state?world="+mode),{headers:{"oai-authenticated-user-id":uid,...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify({...body,world:mode})}:{})}),env);assert.equal(r.status,200,await r.clone().text());return r.json()};
 const act=(uid,j,type,data={})=>call(uid,{type,revision:j.revision,playerRevision:j.playerRevision,...data});
 try{
  let a=await call("chart-relay-a"),b=await call("chart-relay-b");
  for(const p of ISLAND_CHART_POINTS){a=await act("chart-relay-a",a,"move",{x:p.x,y:p.y});a=await act("chart-relay-a",a,"islandChartObserve",{id:p.id,minute:a.world.minute})}
  a=await act("chart-relay-a",a,"move",{x:5,y:7});a=await act("chart-relay-a",a,"islandChartSubmit",{evidenceIds:islandChartView(a.world).points.map(p=>p.record.eventId)});b=await call("chart-relay-b");
  let share;for(let i=0;i<180&&!share;i++){now+=7100;b=await act("chart-relay-b",b,"ruleStep");share=islandChartRelays(b.world)[0]}
  assert.ok(share);assert.equal(share.boardId,islandChartBoard(b.world).eventId);assert.equal(islandChartView(b.world).count,0);const hearing=b.world.npcs.find(n=>n.id===share.listenerId),speaker=b.world.npcs.find(n=>n.id===share.speakerId);assert.ok(hearing.memory.some(m=>m.eventId===share.eventId));assert.ok(speaker.memory.some(m=>m.eventId===share.readId));b=await act("chart-relay-b",b,"move",{x:hearing.x,y:hearing.y});
  // Specific factual query is answered from real receipts even if AI mode
  // is selected, without spending the user's model quota or inventing a visit.
  b=await act("chart-relay-b",b,"chat",{npc:hearing.id,message:"星潮群岛海图听说过吗",mode:"ai"});const answer=b.world.npcs.find(n=>n.id===hearing.id).chat.at(-1);assert.match(answer.text,new RegExp("听"+speaker.name+"说"));assert.deepEqual(answer.evidenceIds,[share.eventId]);assert.equal(b.model.used,0);
  a=await call("chart-relay-a");assert.equal(a.world.npcs.find(n=>n.id===hearing.id).chat.length,0);assert.equal(islandChartView(a.world).count,2);assert.equal(islandChartBoard((await call("chart-relay-b",null,"private")).world),null);assert.deepEqual(islandChartRelays(a.world),islandChartRelays(b.world));
 }finally{Date.now=orig}
});

test("actual island chart listener navigation revalidates receipt and route; arrival never sends chat",async()=>{
 const m=await import("../worker/index.js"),w=m.initialWorld();
 for(const p of m.islandChartView(w).points){m.movePlayer(w,p);m.islandChartObserve(w,{id:p.id,minute:w.minute})}
 m.movePlayer(w,{x:5,y:7});m.islandChartSubmit(w,{evidenceIds:m.islandChartView(w).points.map(p=>p.record.eventId)});
 let relay;for(let i=0;i<180&&!relay;i++){m.advanceLife(w,1);relay=m.islandChartRelays(w)[0]}assert.ok(relay);
 const code=readFileSync("src/client.js","utf8"),calls=[],ctx=vm.createContext({W:w,islandChartRelays:m.islandChartRelays,islandChartHeard:m.islandChartHeard,islandChartView:m.islandChartView,mapLegalRadiusRoute:m.mapLegalRadiusRoute,worldEpoch:1,worldMode:"private",nearbyLocked:()=>false,keyPosition:null,$:()=>({open:false}),closeAdventurePanel:()=>{},closeGameDrawer:()=>{},setView:()=>{},act:(type,data)=>{calls.push([type,data]);return true},openQuickResident:id=>{calls.push(["open",id]);return true}});
 vm.runInContext(code.slice(code.indexOf("function islandChartRelayDestination("),code.indexOf("function islandChartRelaySummary(")),ctx);
 const n=w.npcs.find(n=>n.id===relay.listenerId),path=m.mapLegalRadiusRoute(w.player,n,3),d=ctx.islandChartRelayDestination(w,relay.eventId);assert.equal(d.id,n.id);assert.deepEqual(JSON.parse(JSON.stringify(d.path)),path);assert.ok(path.length);assert.equal(ctx.islandChartRelayDestination(w,relay.eventId+1),null);
 assert.equal(await ctx.runIslandChartRelayDestination(relay.eventId,{epoch:2,mode:"private"}),false);assert.deepEqual(calls,[]);assert.equal(await ctx.runIslandChartRelayDestination(relay.eventId),true);assert.deepEqual(JSON.parse(JSON.stringify(calls)),[["move",path.at(-1)]]);assert.deepEqual([w.player.x,w.player.y],[5,7]);m.movePlayer(w,path.at(-1));
 assert.equal(await ctx.runIslandChartRelayDestination(relay.eventId),true);assert.deepEqual(calls.at(-1),["open",n.id]);assert.ok(!calls.some(r=>r[0]==="chat"));
 const bad=structuredClone(w);bad.npcs.find(n=>n.id===relay.listenerId).memory.find(m=>m.eventId===relay.eventId).evidenceSnapshots[0].text="missing";assert.equal(ctx.islandChartRelayDestination(bad,relay.eventId),null);
});

test("workshop dummy practice uses actual legal reach and separate authoritative damage, focus and cooldown",async()=>{
 const {ADVENTURE_PRACTICE_DUMMY,adventurePracticeView}=await import("../worker/index.js"),w=initialWorld(),dummy=ADVENTURE_PRACTICE_DUMMY;let now=100000;
 assert.equal(adventurePracticeView(w,undefined,now).near,false);
 const act=(operation,t=now)=>adventureAction(w,{operation},t);
 assert.throws(()=>act("practiceStrike"),/相邻/);movePlayer(w,{x:40,y:9});
 assert.equal(adventurePracticeView(w,undefined,now).near,true);const old=structuredClone(w.player),seq=w.seq;
 const j=act("practiceStrike");assert.equal(j.adventurePracticeEffect.damage,adventureView(w,now).attack);assert.equal(j.adventurePracticeEffect.focus,1);assert.equal(w.seq,seq);assert.deepEqual({...w.player,adventurePractice:undefined},{...old,adventurePractice:undefined});assert.throws(()=>act("practiceStrike",now+549),/冷却/);
 now+=550;act("practiceStrike");now+=550;act("practiceStrike");assert.equal(adventurePracticeView(w,undefined,now).focus,3);assert.throws(()=>act("practicePower",now+550),/Lv.2/);
 now+=600;now=defeat(w,"moss1",now);now=defeat(w,"moss2",now);movePlayer(w,{x:40,y:9});now+=600;
 const trained=structuredClone(w.player.adventure),coins=w.player.coins,power=act("practicePower");assert.equal(power.adventurePracticeEffect.damage,adventureView(w,now).attack+Math.ceil(adventureView(w,now).attack*.6));assert.equal(power.adventurePracticeEffect.focus,0);assert.equal(w.player.coins,coins);assert.deepEqual(w.player.adventure,trained);assert.equal(adventurePracticeView(w,undefined,now).hits,4);assert.equal(adventurePracticeView(JSON.parse(JSON.stringify(w)),undefined,now).powerHits,1);
 movePlayer(w,{x:36,y:8});assert.throws(()=>act("practiceStrike",now+600),/相邻/);const next=structuredClone(w);next.minute+=1440;assert.equal(adventurePracticeView(next,undefined,now+600).hits,0);assert.deepEqual(ADVENTURE_PRACTICE_DUMMY,dummy);
});
test("workshop practice is private even in the shared town and honors personal CAS",async()=>{
 const env={DB:mkDB()},call=async(uid,body,world='public')=>{const r=await route(new Request('https://example.test'+(body?'/api/action':'/api/state?world='+world),{headers:{'oai-authenticated-user-id':uid,...(body?{origin:'https://example.test','content-type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify({...body,world})}:{})}),env);return {status:r.status,j:await r.json()}};const act=(uid,s,type,data)=>call(uid,{revision:s.revision,playerRevision:s.playerRevision,type,...data});
 let a=(await call("practice-a")).j;let b=(await call("practice-b")).j;a=(await act("practice-a",a,"move",{x:40,y:9})).j;const race=await Promise.all([act("practice-a",a,"adventure",{operation:"practiceStrike"}),act("practice-a",a,"adventure",{operation:"practiceStrike"})]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);a=race.find(r=>r.status===200).j;b=(await call("practice-b")).j;const priv=(await call("practice-a",null,"private")).j;assert.equal(a.world.player.adventurePractice.hits,1);assert.equal(a.world.player.coins,30);assert.equal(b.world.player.adventurePractice,undefined);assert.equal(priv.world.player.adventurePractice,undefined);assert.equal(a.model.used??0,0);assert.equal(b.model.used??0,0);
});

test("explicit workshop L drill resolves real 900ms timing, ordinary block, miss, movement cancel and stale expiry without combat changes",()=>{
 const w=initialWorld();let now=100000;now=defeat(w,'moss1',now);now=defeat(w,'moss2',now);movePlayer(w,{x:40,y:9});now+=600;const real=structuredClone(w.player.adventure),coins=w.player.coins,seq=w.seq;
 const act=(operation,t)=>adventureAction(w,{operation},t),V=t=>adventureView(w,t).practice;
 assert.throws(()=>act('practiceDrillStart',now),/练习战意/);act('practiceStrike',now);assert.throws(()=>act('practiceDrillStart',now+549),/冷却/);
 const start=now+550,due=start+1500;act('practiceDrillStart',start);assert.equal(V(start).drill.active,true);assert.equal(V(start).canStrike,false);assert.throws(()=>act('practiceStrike',start+1));assert.throws(()=>act('practiceGuard',due-901),/最后0.9秒/);assert.throws(()=>act('practiceDrillSettle',due-1),/尚未/);
 assert.equal(V(due-900).drill.canGuard,true);act('practiceGuard',due-900);assert.equal(V(due-900).focus,0);assert.equal(V(due-900).drill.armed,true);assert.throws(()=>act('practiceGuard',due-1));
 const guarded=act('practiceDrillSettle',due);assert.equal(guarded.adventurePracticeDrillEffect.result,"guard");assert.equal(V(due).drill.guarded,1);assert.equal(V(due).drill.precise,0);assert.equal(V(due).drill.active,false);assert.throws(()=>act('practiceDrillSettle',due));
 act('practiceStrike',due+600);act('practiceDrillStart',due+1200);assert.equal(act('practiceDrillSettle',due+2700).adventurePracticeDrillEffect.result,"miss");assert.equal(V(due+2700).drill.missed,1);
 act('practiceDrillStart',due+3300);movePlayer(w,{x:41,y:9});assert.equal(V(due+3400).drill.lastResult,"cancelled");assert.equal(V(due+3400).drill.attempts,2);movePlayer(w,{x:40,y:9});act('practiceDrillStart',due+4000);assert.equal(act('practiceDrillSettle',due+11000).adventurePracticeDrillEffect,undefined);assert.equal(V(due+11000).drill.lastResult,"expired");assert.equal(V(due+11000).drill.attempts,2);
 assert.deepEqual(w.player.adventure,real);assert.equal(w.player.coins,coins);assert.equal(w.seq,seq);assert.equal(V(due+11000).hits,2);
});

test("safe workshop H dodge drill validates real legal two-tile displacement and timing without modifying combat state",()=>{
 const w=initialWorld();movePlayer(w,{x:40,y:9});assert.throws(()=>adventureAction(w,{operation:"practiceDodgeStart"},10000),/Lv.2/);
 let now=100000;now=defeat(w,'moss1',now);now=defeat(w,'moss2',now);movePlayer(w,{x:40,y:9});now+=600;const real=structuredClone(w.player.adventure),coins=w.player.coins,seq=w.seq;
 const act=(operation,t,data={})=>adventureAction(w,{operation,...data},t),V=t=>adventureView(w,t).practice;
 assert.ok(V(now).dodgeDrill.canStart);act("practiceDodgeStart",now);assert.equal(V(now).canStrike,false);assert.equal(V(now).drill.canStart,false);
 assert.throws(()=>act("practiceDodge",now+599,{direction:"away"}),/窗口/);assert.throws(()=>act("practiceDodge",now+600,{direction:"west"}),/合法/);assert.deepEqual([w.player.x,w.player.y],[40,9]);
 const hit=act("practiceDodge",now+600,{direction:"away"});assert.equal(hit.path.length,2);assert.deepEqual(hit.path.at(-1),{x:w.player.x,y:w.player.y});assert.equal(adventureDistance({x:40,y:9},w.player),2);assert.equal(hit.practiceDodgeEffect.result,"escaped");assert.equal(V(now+600).dodgeDrill.successes,1);assert.deepEqual(w.player.adventure,real);assert.equal(w.player.coins,coins);assert.equal(w.seq,seq);
 assert.throws(()=>act("practiceDodge",now+601,{direction:"away"}));movePlayer(w,{x:40,y:9});act("practiceDodgeStart",now+2100);assert.equal(act("practiceDodgeSettle",now+3600).practiceDodgeEffect.result,"miss");assert.equal(V(now+3600).dodgeDrill.attempts,2);assert.equal(V(now+3600).dodgeDrill.successes,1);
 act("practiceDodgeStart",now+4200);movePlayer(w,{x:41,y:9});assert.equal(V(now+4250).dodgeDrill.lastResult,"cancelled");assert.equal(V(now+4250).dodgeDrill.attempts,2);movePlayer(w,{x:40,y:9});act("practiceDodgeStart",now+4800);act("practiceDodgeSettle",now+12000);assert.equal(V(now+12000).dodgeDrill.lastResult,"expired");assert.equal(V(now+12000).dodgeDrill.attempts,2);
 assert.equal(adventureView(JSON.parse(JSON.stringify(w)),now+12000).practice.dodgeDrill.successes,1);const tomorrow=structuredClone(w);tomorrow.minute+=1440;assert.equal(adventureView(tomorrow,now+12000).practice.dodgeDrill.successes,0);assert.deepEqual(w.player.adventure,real);
});

 test("daily safe practice circuit uses actual personal records, level gate, real guard/dodge and daily reset",()=>{
 const w=initialWorld(),before=structuredClone(w);let now=100000;const V=()=>adventureView(w,now).practice,act=(operation,data={})=>adventureAction(w,{operation,...data},now);
 assert.equal(V().circuit.count,0);assert.equal(V().circuit.total,4);assert.equal(V().circuit.next.key,"J");assert.deepEqual(w,before);
 movePlayer(w,{x:40,y:9});for(let i=0;i<3;i++){act("practiceStrike");now+=600}assert.equal(V().circuit.count,1);assert.equal(V().circuit.next.key,"K");assert.equal(V().circuit.next.locked,true);assert.equal(adventureView(w,now).xp,0);
 now=defeat(w,"moss1",now);now=defeat(w,"moss2",now);movePlayer(w,{x:40,y:9});now+=600;const real=structuredClone(w.player.adventure),coins=w.player.coins;
 act("practicePower");now+=600;assert.equal(V().circuit.count,2);assert.equal(V().circuit.next.key,"L");act("practiceStrike");now+=600;act("practiceDrillStart");now+=700;act("practiceGuard");now+=800;act("practiceDrillSettle");assert.equal(V().circuit.count,3);assert.equal(V().circuit.next.key,"H");act("practiceDodgeStart");now+=700;const d=act("practiceDodge",{direction:"away"});assert.equal(d.path.length,2);assert.ok(V().circuit.complete);assert.equal(V().circuit.count,4);assert.deepEqual(w.player.adventure,real);assert.equal(w.player.coins,coins);assert.equal(adventureView(JSON.parse(JSON.stringify(w)),now).practice.circuit.count,4);const snapshot=structuredClone(w);V();assert.deepEqual(w,snapshot);w.minute+=1440;assert.equal(V().circuit.count,0);assert.equal(w.player.coins,coins);
 });

test("star colossus commits its below-half legal outer ring only from actual two-step range",()=>{
 const w=initialWorld();w.player.adventure={...adventureState(w),xp:2400,hp:90,owned:["woodSword","cloth","starBlade","starArmor"],gear:{weapon:"starBlade",armor:"starArmor"}};
 const id="starColossus";let now=100000,m=find(w,id,now);movePlayer(w,{x:m.x-1,y:m.y});
 const first=strike(w,id,now),old=structuredClone(adventureState(w).wildThreat);assert.ok(first.adventureEffect.damage>0);assert.equal(old.outerRing,undefined);
 while(find(w,id,now).currentHP*2>m.hp){now+=600;assert.equal(strike(w,id,now).adventureEffect.victory,false)}
 assert.deepEqual(adventureState(w).wildThreat,old);now=old.nextAt;assert.ok(adventureAction(w,{operation:"pulse"},now).adventureThreatEffect.damage>0);
 const recover=adventureState(w).wildThreat,adjacent=structuredClone(w);adventureAction(adjacent,{operation:"pulse"},recover.nextAt);assert.equal(adventureState(adjacent).wildThreat.outerRing,undefined);
 movePlayer(w,{x:m.x-2,y:m.y});now=recover.nextAt;adventureAction(w,{operation:"pulse"},now);
 const ring=structuredClone(adventureState(w).wildThreat),enemy=find(w,id,now),tiles=adventureThreatTiles(enemy,ring),hp=adventureState(w).hp,coins=w.player.coins,xp=adventureState(w).xp,loot=structuredClone(adventureState(w).loot);
 assert.equal(ring.outerRing,true);assert.equal(ring.nextAt-ring.lastAt,3000);const client=readFileSync("src/adventure-client.js","utf8"),context=vm.createContext({ADVENTURE_RHYTHMS,ADVENTURE_PULSE_GAP_MS:5000,adventureThreatProgress,adventureRuneCaster,adventureTideLine,adventureOuterRing});vm.runInContext(client.slice(client.indexOf("function adventureWarningPose("),client.indexOf("function drawAdventureWarningClock(")),context);assert.equal(context.adventureWarningPose(ring,enemy,now).pose,"星汐外环聚能");assert.ok(tiles.length>=3&&tiles.length<=8);assert.ok(tiles.every(q=>pathTo(enemy,q)?.length===2));assert.ok(tiles.some(q=>q.x===w.player.x&&q.y===w.player.y));assert.ok(!tiles.some(q=>q.x===enemy.x&&q.y===enemy.y));assert.deepEqual(adventureState(JSON.parse(JSON.stringify(w))).wildThreat,ring);
 for(const mutate of [t=>t.nextAt++,t=>t.outerRing=false,t=>t.cross=true,t=>t.phase="recover",t=>t.id="moonKeeper"]){const bad=structuredClone(w);mutate(bad.player.adventure.wildThreat);assert.equal(adventureState(bad).wildThreat,undefined)}
 const full=structuredClone(w);full.player.adventure.enemies[id].hp=m.hp;assert.equal(adventureState(full).wildThreat,undefined);
 const hit=structuredClone(w);assert.ok(adventureAction(hit,{operation:"pulse"},ring.nextAt).adventureThreatEffect.damage>0);assert.ok(adventureState(hit).hp<hp);
 const inside=structuredClone(w);movePlayer(inside,{x:enemy.x-1,y:enemy.y});assert.deepEqual(adventureState(inside).wildThreat,ring);assert.equal(find(inside,id,now).dangerNear,false);const miss=adventureAction(inside,{operation:"pulse"},ring.nextAt);assert.match(miss.receipt,/星汐外环.*未受到伤害/);assert.equal(adventureState(inside).hp,hp);
 const dodge=structuredClone(w),d=adventureAction(dodge,{operation:"dodge",direction:"away"},now+100);assert.equal(d.dodge.escaped,true);assert.deepEqual(adventureState(dodge).wildThreat,ring);assert.equal(find(dodge,id,now).dangerNear,false);assert.deepEqual([find(dodge,id,now).x,find(dodge,id,now).y],[enemy.x,enemy.y]);assert.match(adventureAction(dodge,{operation:"pulse"},ring.nextAt).receipt,/星汐外环.*未受到伤害/);assert.equal(adventureState(dodge).hp,hp);
 for(const branch of [inside,dodge]){assert.equal(branch.player.coins,coins);assert.equal(adventureState(branch).xp,xp);assert.deepEqual(adventureState(branch).loot,loot)}
 const stale=structuredClone(w);adventureAction(stale,{operation:"pulse"},ring.lastAt+6000);assert.equal(adventureState(stale).hp,hp);assert.equal(adventureState(stale).wildThreat.outerRing,true);
});


test("star outer ring marker brackets use four high-contrast corner paths inside each actual legal marked tile",()=>{
 const source=readFileSync("src/adventure-client.js","utf8"),ctx=vm.createContext({adventureOuterRing,adventureThreatTiles});
 vm.runInContext(source.slice(source.indexOf("function adventureOuterRingOutlineSegments("),source.indexOf("function drawAdventureTideOutline(")),ctx);
 const m=ADVENTURE_MONSTERS.starColossus,t={id:m.id,phase:"windup",outerRing:true},tiles=adventureThreatTiles(m,t),lines=ctx.adventureOuterRingOutlineSegments(m,t,32);
 assert.equal(lines.length,4*tiles.length);for(const q of tiles){const segments=lines.filter(s=>s.cell.x===q.x&&s.cell.y===q.y);assert.equal(segments.length,4);for(const s of segments)assert.ok(s.points.every(p=>p.x>=q.x*32+3&&p.x<=(q.x+1)*32-3&&p.y>=q.y*32+3&&p.y<=(q.y+1)*32-3))}
 assert.equal(ctx.adventureOuterRingOutlineSegments(m,{...t,outerRing:false}).length,0);assert.equal(ctx.adventureOuterRingOutlineSegments(m,{...t,phase:"recover"}).length,0);assert.equal(ctx.adventureOuterRingOutlineSegments(ADVENTURE_MONSTERS.moonKeeper,t).length,0);
});
