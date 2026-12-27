import assert from "node:assert/strict";
import {test} from "node:test";
import vm from "node:vm";
import {DatabaseSync} from "node:sqlite";
import {readFileSync,readdirSync} from "node:fs";
import {landmarkHobbyVisits,benchPairView,benchPairHistory,fishJournalView,fishJournalHistory,hobbyShareView,residentLampLiveView,residentLampPresenceView,residentLampReplayView,homePortraitWallView,homePortraitWallAction,residentLampNextMoves,residentLampView,residentLampHistory,residentLampActive,residentLampOpenAction,residentLampGameTick,lampPatrolNight,lampPatrolView,lampPatrolReports,lampPatrolAction,farmSeedView,farmSeedStock,farmSeedDrying,bridgeWalkView,bridgeWalkHistory,bridgeWalkOpenAction,libraryBookDiscussionHistory,libraryBookClubHistory,libraryBookClubView,libraryBookClubOpenAction,residentPortraitAt,residentPortraitHistory,residentPortraitView,residentPortraitAction,lightPuzzleReplay,lightPuzzleRecord,lightPuzzleView,cafeFeedbackHistory,cafeFeedbackView,cafeFeedbackOpenAction,driftBottleAt,driftBottleHistory,driftBottleView,driftBottleAction,starReadingHistory,starReadingView,starReadingAction,orchardWeatherShares,passportRoutePlan,multiLandmarkRoute,residentFootfall,residentRecentTrail,homeAquariumView,homeAquariumAction,workshopFollowupView,workshopFollowupHistory,workshopFollowupOpenAction,publicFishingPose,visitorFishingSpot,ownFishingPose,mailReplyOpportunity,orchardWeatherView,orchardWeatherAt,orchardWeatherHistory,orchardWeatherTick,orchardWeatherOpenAction,publicCoopSignals,libraryNewsDiscussionView,libraryNewsDiscussionAction,residentMealVisual,farmStudyCropStatus,farmMapStatus,travelPetRoutePlan,visitorSeatedBench,publicBenchPose,hobbySignalView,hobbySignalApproach,travelPetAlbumView,travelPetView,travelPetVisual,travelPetAction,postalReviewView,postalReviewAction,harborSamplingIntent,harborSamplingChatContext,harborWitnessAction,harborWitnessView,harborWitnessHistory,harborSamplingOpen,harborSamplingOpenAction,harborSamplingActive,harborSamplingView,harborSamplingHistory,harborSamplingTick,farmStudyView,butterflyPairMeetupPath,butterflyPairHistory,butterflyPairView,butterflyAt,butterflyView,butterflyAction,residentValleyVisit,valleyHobbyCandidate,valleyExplorationOpen,openValleyExploration,restBenchView,restBenchAction,restBenchHistory,restBenchCurrent,residentLibraryNews,libraryNewsAt,libraryNewsBefore,libraryNewsTick,residentNeedMap,soloStarLinkChoices,fishingMapStatus,travelerBoardMapVisual,residentStarNotebook,residentStarAt,residentStarTick,homeRestTarget,homeRestView,homeRestAction,travelerBoardReplay,travelerBoardRecord,travelerBoardView,travelerBoardPairNear,artistFeedbackHistory,artistFeedbackCandidate,recordArtistFeedback,fishWindowForecast,residentArtVisits,residentArtTick,residentArtAt,medalShelfView,medalShelfAction,fishTourView,fishTourAction,nightRestDay,nightRestRecords,residentNightRestAt,residentNightRestView,trackResidentNightRest,artistExhibitView,artistExhibitHistory,artistExhibitTick,artistExhibitAction,communitySoupView,communitySoupAction,starChartView,starChartAction,starChartCondition,starChartHistory,bakeryRetailView,bakeryRetailAction,residentHistorySite,workshopRepairHistory,artistGallery,artistStudyTick,scenicMeetupPath,residentBulletinShares,coastFieldTripView,tideLessonView,tideLessonAction,postalLiveView,professionReportView,recipeBasketPlan,cafeDeliveryVisual,recipeIngredientGuide,quickHobbyOpportunity,communityGardenHarvestHistory,communityGardenHarvestAlbum,gardenPrivateReceipts,hobbyCompanionView,hobbyCompanionAction,hobbyCompanionRecord,postalBulletinHistory,postalBulletinHeadline,residentPantryMeals,residentFireflyHistory,residentFireflyTick,summerFishingOuting,residentAquariumHistory,residentAquariumTick,residentPlanAuditView,soupStoryView,travelBookmarkView,travelBookmarkAction,residentCoastHistory,residentCoastTick,coastMosaicView,coastMosaicAction,travelerGreetingHistory,travelerArrivalGreeting,coastTide,starLinkView,starLinkAction,starLinkBoard,starLinkOpponentMove,orchardRetailView,orchardRetailAction,starRiddleView,starRiddleAction,residentGardenHistory,residentGardenTick,residentGardenHarvestWitness,communityGardenView,communityGardenAction,residentRoutineAt,residentScheduleView,marketOrderView,marketOrderAction,localHobbyInviteChoices,localHobbyInviteAction,townLightProfile,mapLightAnchors,professionWitnessView,professionWitnessAction,travelerBasketView,travelerBasketAction,residentActivityVisual,residentActivityFrame,cafePantryView,cafePantryDonate,cafePantryTick,farmPlotUnlocked,farmPlotNear,quickResidentActions,bakeryDonationView,bakeryDonate,courierView,courierAction,courierApproach,todayRecallContext,chatMemorySelection,libraryTrailView,libraryTrailAction,cafeChronicleHistory,libraryChronicleView,chronicleSite,chronicleChapters,gatherAvailability,friendshipOpportunityView,friendshipApproach,friendshipMomentView,friendshipMomentAction,mergePublicEmotes,visitorMeetupRoute,mapLegalRadiusRoute,forestStoryView,cropUnlocked,forestStoryAction,forestInviteAction,forestInviteChoices,residentForestHistory,residentForestTick,residentTrailHistory,residentTrailTick,trailView,trailInstall,gatherView,gatherAction,homeStoryView,fairSocialView,fairSocialHistory,residentFairHistory,residentFairView,fairView,fairAction,aquariumView,aquariumDonate,fishAvailableAt,fishOfferView,actualPathEncounter,travelerCompanyView,travelerCompanyAction,companyNeedsBoard,mealNeedsBoard,cafeStockView,cafeSupplyTick,postalRouteView,postalStationAt,bakeryCommunityMeal,residentMarketTick,shareMealView,shareMealAction,nearbyVisitorView,freshNearbyVisitors,nearbyResidentView,starterView,recordChat,professionFocus,hobbyView,hobbyCandidates,hobbyPlans,residentAspiration,startResidentAspirations,progressResidentAspirations,postcardAction,postcardView,natureAction,natureView,tourAction,tourView,neighborGreeting,residentSocialLevel,residentSocialView,residentSatiety,residentNeedView,npcLedgerView,shoppingCandidates,shoppingPlans,residentMarketView,diaryHistory,professionView,townMailAction,mailView,explorationAction,explorationView,landmarkNear,storyAction,storyView,friendMeetingCandidate,socialPairs,relationshipView,ownAffinityView,climateAt,climateForecast,climateContext,initialWorld,rulesDecisions,advance,questAction,economyAction,farmAction,cropView,fishAction,fishingView,collectionView,houseAction,houseView,dailyAction,dailyView,createNPC,normalizeDecisions,route,complete,pathTo,movePlayer,migrateWorld,mergeModelDecisions,movePlayerPath,installLifePlan,advanceLife,remember,retainMemory,retrieve,recentMemory,bookStatus,ruleReply} from "../worker/index.js";
const mkDB=(through=Infinity)=>{let db=new DatabaseSync(":memory:");db.exec(readdirSync("drizzle").filter(p=>p.endsWith(".sql")&&Number(p.slice(0,4))<=through).sort().map(p=>readFileSync("drizzle/"+p,"utf8")).join("\n").replaceAll("--> statement-breakpoint",""));return {prepare(sql){return{bind(...vals){const execute=()=>({meta:{changes:Number(db.prepare(sql).run(...vals).changes)}});return{execute,async run(){return execute()},async first(){return db.prepare(sql).get(...vals)||null},async all(){return {results:db.prepare(sql).all(...vals)}}}}}},async batch(stmts){db.exec("BEGIN");try{const results=stmts.map(s=>s.execute());db.exec("COMMIT");return results}catch(e){db.exec("ROLLBACK");throw e}}}};
test("authoritative simulation and quest memory",()=>{const w=initialWorld();const p=pathTo(w.player,w.npcs[0]);assert.ok(p.length>0);w.player.x=5;w.player.y=7;questAction(w,"bai");w.player.x=19;w.player.y=7;questAction(w,"cheng");assert.equal(w.quest.status,"complete");assert.equal(w.player.coins,50);assert.throws(()=>questAction(w,"cheng"));assert.equal(w.player.coins,50);assert.ok(w.npcs.every(n=>n.memory.some(x=>x.text.includes("故事集")||x.text.includes("送书"))));advance(w,rulesDecisions(w),"rule");assert.equal(w.minute,510);assert.ok(w.events.length>1);createNPC(w,{name:"测试居民",personality:"热爱阅读"});assert.equal(w.npcs.length,11);assert.throws(()=>normalizeDecisions(w,{decisions:[{id:"bai",destination:"external"}]}))});
test("worker endpoints persist state, reject anonymous and invalid rev",async()=>{const env={DB:mkDB()};const call=async(path,uid,body)=>{let r=await route(new Request("https://example.test"+path,{headers:{...(uid?{"oai-authenticated-user-id":uid}:{}),...(body?{"content-type":"application/json","origin":"https://example.test"}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{})}),env);return {status:r.status,data:await r.json()}};assert.equal((await call("/api/state",null)).status,401);let first=await call("/api/state","one");assert.equal(first.data.world.minute,480);let tick=await call("/api/action","one",{revision:0,type:"ruleStep"});assert.equal(tick.status,200);assert.equal(tick.data.world.minute,510);assert.equal((await call("/api/state","one")).data.world.minute,510);assert.equal((await call("/api/state","two")).data.world.minute,480);assert.equal((await call("/api/action","one",{revision:0,type:"ruleStep"})).status,409)});
test("model adapter sends JSON, validates outputs; no actual external calls in unit tests",async()=>{const orig=globalThis.fetch;let seen;globalThis.fetch=async(url,options)=>{seen={url:String(url),body:JSON.parse(options.body)};return new Response(JSON.stringify({model:"unit-test",choices:[{message:{content:JSON.stringify({reply:"欢迎来到小镇！"})}}],usage:{total_tokens:35}}),{status:200})};try{let r=await complete({LLM_ENDPOINT:"https://api.siliconflow.cn/v1/chat/completions",LLM_API_KEY:"test-only",LLM_MODEL:"unit-test"},"system",{query:"你好"});assert.equal(r.parsed.reply,"欢迎来到小镇！");assert.equal(seen.body.enable_thinking,false);assert.equal(seen.url,"https://api.siliconflow.cn/v1/chat/completions")}finally{globalThis.fetch=orig}});
test("real model dispatch route simulated provider",async()=>{const env={DB:mkDB(),LLM_OWNER_UID:"one",LLM_ENDPOINT:"https://api.siliconflow.cn/v1/chat/completions",LLM_API_KEY:"test-only",LLM_MODEL:"unit-test",LLM_PROVIDER:"test"};const orig=globalThis.fetch;const makeReq=(path,body)=>new Request("https://example.test"+path,{headers:{"oai-authenticated-user-id":"one",...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{})});try{globalThis.fetch=async()=>new Response(JSON.stringify({model:"unit-test",choices:[{message:{content:JSON.stringify({decisions:rulesDecisions(initialWorld())})}}],usage:{total_tokens:100}}),{status:200});const state=await (await route(makeReq("/api/state"),env)).json();let r=await route(makeReq("/api/action",{revision:state.revision,type:"aiStep"}),env);let j=await r.json();assert.equal(r.status,200,JSON.stringify(j));assert.equal(j.world.lastDecision.source,"ai");assert.equal(j.world.lastDecision.model,"unit-test");assert.equal(j.model.used,1);assert.equal(j.world.minute,510);assert.equal((await (await route(makeReq("/api/state"),env)).json()).world.minute,510)}finally{globalThis.fetch=orig}});
const together=(w)=>w.npcs.map((n,i)=>({id:n.id,destination:i===2?"garden":"cafe",action:"socialize",goal:"与朋友相处",say:""}));
const legacyRoster=()=>{const w=initialWorld();w.npcs=w.npcs.slice(0,3);return w};
const cafeFixture=(all=false)=>{const w=legacyRoster();for(const n of w.npcs.slice(0,all?3:2))Object.assign(n,{x:19,y:7,location:"cafe"});return w};
const socials=w=>w.events.filter(e=>e.kind==="social");
test("co-located session is persisted, closes once and cannot farm repetitive greetings over ten ticks",()=>{
 let w=cafeFixture();delete w.socialCooldowns;delete w.socialHistory;delete w.conversation;
 advance(w,together(w),"rule");
 assert.ok(w.conversation);assert.equal(w.conversation.phase,"participating");assert.equal(w.conversation.dialogue.length,2);assert.equal(socials(w).length,0);
 assert.equal(w.npcs[0].relationships.cheng,undefined);
 const sessionId=w.conversation.id,opening=structuredClone(w.conversation.dialogue);
 w=JSON.parse(JSON.stringify(w));advance(w,together(w),"rule");
 assert.equal(w.conversation.id,sessionId);assert.equal(w.conversation.phase,"continuing");assert.equal(w.conversation.dialogue.length,4);assert.deepEqual(w.conversation.dialogue.slice(0,2),opening);
 assert.equal(new Set(w.conversation.dialogue.map(l=>l.text)).size,4);assert.equal(socials(w).length,0);
 w=JSON.parse(JSON.stringify(w));advance(w,together(w),"rule");const [e]=socials(w);
 assert.equal(w.conversation,undefined);assert.equal(socials(w).length,1);assert.equal(e.sessionId,sessionId);
 assert.equal(e.dialogue.length,4);assert.equal(e.source,"rule");assert.equal(e.location,"cafe");assert.equal(e.closeReason,"话题聊完");
 for(const n of w.npcs.slice(0,2)){assert.equal(n.memory.filter(m=>m.eventId===e.id).length,1);assert.equal(n.memory.find(m=>m.eventId===e.id).type,"chat")}
 assert.equal(w.npcs[0].relationships.cheng,2);assert.equal(w.npcs[1].relationships.bai,2);assert.ok(!w.npcs[2].memory.some(m=>m.eventId===e.id));
 for(let i=3;i<10;i++)advance(w,together(w),"rule");
 assert.equal(socials(w).length,1);assert.equal(w.npcs[0].relationships.cheng,2);assert.equal(w.socialCooldowns["bai|cheng"],3);
});
test("no social exchange across locations or when one resident is resting",()=>{
 const w=legacyRoster(),plans=together(w);plans[1].destination="library";
 advance(w,plans,"ai",[{id:"bai",text:"你好"},{id:"cheng",text:"你好"}]);assert.equal(socials(w).length,0);assert.equal(w.conversation,undefined);
 plans[1].destination="cafe";plans[1].action="rest";advance(w,plans,"rule");assert.equal(socials(w).length,0);assert.equal(w.conversation,undefined);
 assert.equal(w.npcs[0].relationships.cheng,undefined);
});
test("valid model exchange is used; invalid optional exchange falls back without losing the plans",()=>{
 const lines=[{id:"cheng",text:"这本书很有趣。"},{id:"bai",text:"那我们下次一起阅读吧。"}];
 const w=cafeFixture();advance(w,together(w),"ai",lines);
 assert.ok(w.conversation.dialogue.every(l=>l.source==="ai"));assert.deepEqual(w.conversation.dialogue.map(({id,text})=>({id,text})),lines);
 advance(w,together(w),"rule");advance(w,together(w),"rule");assert.equal(socials(w)[0].source,"mixed");assert.equal(socials(w)[0].dialogue.length,4);
 for(const invalid of [[{id:"bai",text:"x"},{id:"bai",text:"y"}],[{id:"bai",text:"x"},{id:"lan",text:"y"}],[{id:"bai",text:"x"},{id:"unknown",text:"y"}],[{id:"bai",text:{}},{id:"cheng",text:"y"}],null]){
  const v=cafeFixture();advance(v,together(v),"ai",invalid);assert.equal(v.npcs[0].location,"cafe");assert.ok(v.conversation.dialogue.every(l=>l.source==="rule"));assert.equal(v.conversation.dialogue.length,2);
 }
});
test("only one bounded session at a time and fair pair rotation when all three gather",()=>{
 const w=cafeFixture(true),plans=together(w).map(d=>({...d,destination:"cafe"}));
 for(let i=0;i<9;i++){advance(w,plans,"rule");if(w.conversation){assert.equal(w.conversation.participants.length,2);assert.equal(new Set(w.conversation.dialogue.map(l=>l.id)).size,2)}}
 assert.equal(socials(w).length,3);assert.equal(new Set(socials(w).map(e=>e.dialogue.map(l=>l.id).sort().join("|"))).size,3);
});
test("API step uses one batched provider call for NPC dialogue and rule mode costs zero",async()=>{
 const env={DB:mkDB(),LLM_OWNER_UID:"one",LLM_ENDPOINT:"https://api.siliconflow.cn/v1/chat/completions",LLM_API_KEY:"test-only",LLM_MODEL:"unit-test",LLM_PROVIDER:"test"};
 const orig=globalThis.fetch;let count=0;
 const req=(path,body)=>new Request("https://example.test"+path,{headers:{"oai-authenticated-user-id":"one",...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{})});
 try {
  globalThis.fetch=async(_url,opt)=>{count++;const payload=JSON.parse(opt.body);assert.match(payload.messages[0].content,/exchange/);return new Response(JSON.stringify({model:"unit-test",choices:[{message:{content:JSON.stringify({decisions:together(legacyRoster()),exchange:[{id:"bai",text:"你在研究什么？"},{id:"cheng",text:"星光故事的来历。"}]})}}],usage:{total_tokens:100}}),{status:200})};
  const state=await(await route(req("/api/state"),env)).json();
  await env.DB.prepare("UPDATE towns SET state_json=? WHERE user_id=?").bind(JSON.stringify(cafeFixture()),"one").run();
  const response=await route(req("/api/action",{revision:state.revision,type:"aiStep"}),env),j=await response.json();assert.equal(response.status,200,JSON.stringify(j));assert.equal(count,1);assert.equal(j.model.used,1);assert.equal(j.world.conversation.dialogue[0].source,"ai");assert.equal(socials(j.world).length,0);
  const reload=await(await route(req("/api/state"),env)).json();assert.equal(reload.world.conversation.id,j.world.conversation.id);assert.equal(reload.world.conversation.dialogue.length,2);assert.equal(socials(reload.world).length,0);
  const rule=await(await route(req("/api/action",{revision:reload.revision,type:"ruleStep"}),env)).json();assert.equal(rule.model.used,1);assert.equal(rule.world.conversation.dialogue.length,4);
  const closed=await(await route(req("/api/action",{revision:rule.revision,type:"ruleStep"}),env)).json();assert.equal(closed.model.used,1);assert.equal(socials(closed.world).length,1);assert.equal(socials(closed.world)[0].source,"mixed");assert.equal(count,1);
 }finally{globalThis.fetch=orig}
});

test("real movement is bounded, traverses legal path, and resumes an in-flight destination after reload",()=>{
 let w=legacyRoster();const start={...w.npcs[0]},path=pathTo(start,{x:19,y:7});
 advance(w,together(w),"rule");const n=w.npcs[0];
 assert.deepEqual({x:n.x,y:n.y},path[4]);assert.equal(n.location,"library");assert.equal(n.destination,"cafe");assert.equal(n.action,"walk");
 assert.equal(socials(w).length,0,"same destination is not proximity");assert.equal(w.conversation,undefined);
 w=JSON.parse(JSON.stringify(w));const changes=together(w);changes[0].destination="library";
 advance(w,changes,"rule");assert.deepEqual({x:w.npcs[0].x,y:w.npcs[0].y},path[9]);assert.equal(w.npcs[0].destination,"cafe");
 advance(w,changes,"rule");assert.equal(w.npcs[0].destination,undefined);assert.equal(w.npcs[0].location,"cafe");assert.equal(w.npcs[0].action,"socialize");assert.ok(w.conversation||socials(w).length>=1);
});
test("nearby walkers with different destinations may converse, distant walkers cannot",()=>{
 const w=legacyRoster();
 // From these start points they walk toward different locations and finish two tiles apart.
 Object.assign(w.npcs[0],{x:10,y:10,location:"library"});
 Object.assign(w.npcs[1],{x:19,y:10,location:"cafe"});
 const plans=together(w);plans[0].destination="cafe";plans[1].destination="library";
 advance(w,plans,"ai",[{id:"bai",text:"早上好"},{id:"cheng",text:"早安"}]);
 assert.equal(w.npcs[0].destination,"cafe");assert.equal(w.npcs[1].destination,"library");
 assert.ok(Math.abs(w.npcs[0].x-w.npcs[1].x)+Math.abs(w.npcs[0].y-w.npcs[1].y)<=2);
 assert.equal(w.conversation.dialogue[0].source,"ai");assert.equal(w.conversation.locationLabel,"小镇街道");
});

test("morning schedule sends residents out of their homes immediately at new world entry",()=>{
 const w=initialWorld(),before=w.npcs.map(n=>({x:n.x,y:n.y}));
 advance(w,rulesDecisions(w),"rule");
 assert.ok(w.npcs.slice(0,3).every((n,i)=>Math.abs(n.x-before[i].x)+Math.abs(n.y-before[i].y)>0));
 assert.ok(w.npcs.slice(3).some(n=>n.action==="work"));
 assert.ok(w.npcs.some(n=>n.action==="walk"&&n.destination));
});

test("legacy district destinations reachable; historic crossings still use original two bridge corridors",()=>{
 const w=initialWorld(),origin={x:12,y:12};const newPlaces=[{x:29,y:8},{x:36,y:8},{x:28,y:15},{x:36,y:18},{x:6,y:25},{x:17,y:25},{x:32,y:28}];
 for(const p of newPlaces){
  const path=pathTo(origin,p);assert.ok(path?.length>0);
  let prev=origin;for(const tile of path){assert.equal(Math.abs(tile.x-prev.x)+Math.abs(tile.y-prev.y),1);if(tile.y===21||tile.y===22)assert.ok(tile.x>=11&&tile.x<=13||tile.x>=27&&tile.x<=29);prev=tile}
  assert.deepEqual(prev,p);
 }
 assert.throws(()=>movePlayer(w,{x:20,y:21}));assert.throws(()=>movePlayer(w,{x:50,y:42}));assert.throws(()=>movePlayer(w,{x:50,y:40}));assert.throws(()=>movePlayer(w,{x:28,y:4}));
 const route=movePlayer(w,{x:32,y:28});assert.ok(route.length>20);assert.equal(w.player.x,32);assert.equal(w.player.y,28);
});
test("enlarged map preserves legacy save coordinates and quest endpoints",()=>{
 const old=initialWorld();old.player={...old.player,x:22,y:17,coins:50};old.quest.status="complete";const restored=JSON.parse(JSON.stringify(old));
 assert.ok(pathTo(restored.player,{x:5,y:7}));assert.ok(pathTo(restored.player,{x:19,y:7}));
 assert.equal(restored.player.coins,50);assert.equal(restored.quest.status,"complete");
 for(let y=1;y<=17;y++)for(let x=1;x<=22;x++){
  const wasBlocked=[[2,2,8,5],[16,2,22,5],[2,11,7,13],[10,15,14,15]].some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d);
  if(!wasBlocked)assert.ok(pathTo({x,y},{x:12,y:12}),`legacy coordinate ${x},${y}`);
 }
});

test("ten defaults occupy new districts and dwell at their roles across a 48-turn simulated day",()=>{
 const w=initialWorld();assert.equal(w.npcs.length,10);
 assert.equal(new Set(w.npcs.map(n=>n.id)).size,10);
 const expected={mi:"bakery",shi:"workshop",qing:"orchard",xi:"harbor",ye:"observatory"},dwell=new Set(),parkVisits=new Set();
 for(let t=0;t<48;t++){
  advance(w,rulesDecisions(w),"rule");
  for(const n of w.npcs){
   if(!n.destination&&n.action==="work"&&expected[n.id]===n.location)dwell.add(n.id);
   if(!n.destination&&n.location==="park")parkVisits.add(n.id);
  }
 }
 assert.equal(dwell.size,5,JSON.stringify([...dwell]));assert.ok(parkVisits.has("xi"));
});
test("old saves migrate idempotently while preserving three custom slots, people, quest and coins",async()=>{
 const db=mkDB(),w=legacyRoster();w.schema=1;w.player.x=5;w.player.y=7;questAction(w,"bai");w.player.x=19;w.player.y=7;questAction(w,"cheng");
 for(const name of ["蜜芽","旧居民二","旧居民三"])createNPC(w,{name,personality:"旧存档人物"});
 const snapshot=structuredClone(w);await db.prepare("INSERT INTO towns(user_id,revision,state_json,updated_at) VALUES(?,0,?,?)").bind("legacy",JSON.stringify(w),"now").run();
 const call=async()=>await(await route(new Request("https://example.test/api/state",{headers:{"oai-authenticated-user-id":"legacy"}}),{DB:db})).json();
 const first=await call(),second=await call();assert.equal(first.world.schema,3);assert.equal(first.world.npcs.length,13);assert.equal(first.revision,1);assert.equal(second.revision,1);
 assert.equal(new Set(first.world.npcs.map(n=>n.id)).size,13);assert.equal(new Set(first.world.npcs.map(n=>n.name)).size,13);assert.deepEqual(first.world.npcs.slice(0,6),snapshot.npcs);
 assert.deepEqual(first.world.player,snapshot.player);assert.deepEqual(first.world.quest,snapshot.quest);assert.deepEqual(first.world,second.world);
 assert.throws(()=>createNPC(first.world,{name:"超额",personality:"自定义"}));assert.equal(migrateWorld(first.world),false);
 const fresh=initialWorld();for(let i=0;i<3;i++)createNPC(fresh,{name:"自定义"+i,personality:"热爱生活"});assert.equal(fresh.npcs.length,13);
});
test("ten-resident AI step remains one call even if a plan is missing or JSON response truncated",async()=>{
 const env={DB:mkDB(),LLM_OWNER_UID:"one",LLM_ENDPOINT:"https://api.siliconflow.cn/v1/chat/completions",LLM_API_KEY:"test-only",LLM_MODEL:"unit-test"};const original=globalThis.fetch;let count=0;
 const req=(path,body)=>new Request("https://example.test"+path,{headers:{"oai-authenticated-user-id":"one",...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{})});
 try{
  globalThis.fetch=async(_url,opt)=>{count++;const payload=JSON.parse(opt.body);assert.equal(JSON.parse(payload.messages[1].content).residents.length,10);assert.equal(payload.max_tokens,1000);
   const content=count===1?JSON.stringify({decisions:rulesDecisions(initialWorld()).slice(0,8)}):"{";
   return new Response(JSON.stringify({choices:[{message:{content}}],usage:{total_tokens:120}}),{status:200})};
  let w=await(await route(req("/api/state"),env)).json();
  let r=await route(req("/api/action",{revision:w.revision,type:"aiStep"}),env);w=await r.json();assert.equal(r.status,200,JSON.stringify(w));assert.equal(count,1);assert.equal(w.fallbackCount,2);assert.equal(w.model.used,1);
  r=await route(req("/api/action",{revision:w.revision,type:"aiStep"}),env);w=await r.json();assert.equal(r.status,200,JSON.stringify(w));assert.equal(count,2);assert.equal(w.fallbackCount,10);assert.equal(w.world.lastDecision.source,"rule");assert.equal(w.model.used,2);
 }finally{globalThis.fetch=original}
});
test("keyboard path batches validate each adjacent tile atomically and persist without model charge",async()=>{
 const w=initialWorld(),path=[{x:13,y:12},{x:14,y:12},{x:14,y:13}];
 assert.deepEqual(movePlayerPath(w,{steps:path}),path);assert.deepEqual({x:w.player.x,y:w.player.y},path.at(-1));
 assert.throws(()=>movePlayerPath(w,{steps:[{x:15,y:13},{x:17,y:13}]}));assert.deepEqual({x:w.player.x,y:w.player.y},path.at(-1));
 const env={DB:mkDB()},req=(path,body)=>new Request("https://example.test"+path,{headers:{"oai-authenticated-user-id":"player",...(body?{"origin":"https://example.test","content-type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{})});
 const state=await(await route(req("/api/state"),env)).json();
 const r=await route(req("/api/action",{revision:state.revision,type:"movePath",steps:path}),env),j=await r.json();assert.equal(r.status,200,JSON.stringify(j));assert.equal(j.keyboard,true);assert.equal(j.model.used,0);assert.equal(j.world.player.x,14);assert.equal(j.world.player.y,13);
 const invalid=await route(req("/api/action",{revision:j.revision,type:"movePath",steps:[{x:14,y:14},{x:14,y:15}]}),env);assert.equal(invalid.status,400);
 const reload=await(await route(req("/api/state"),env)).json();assert.equal(reload.revision,j.revision);assert.equal(reload.world.player.y,13);
});

test("public guests have independent saves and cannot reserve or call the owner's model",async()=>{
 const db=mkDB(),env={DB:db,LLM_OWNER_UID:"sole-owner",LLM_ENDPOINT:"https://api.siliconflow.cn/v1/chat/completions",LLM_API_KEY:"test-secret-not-real",LLM_MODEL:"unit-test",LLM_PROVIDER:"test"};
 const original=globalThis.fetch;let attempted=0;
 const call=async(path,uid,body)=>{const resp=await route(new Request("https://example.test"+path,{headers:{...(uid?{"oai-authenticated-user-id":uid}:{}),...(body?{"content-type":"application/json","origin":"https://example.test"}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{})}),env);return {status:resp.status,j:await resp.json()}};
 try {
  globalThis.fetch=async()=>{attempted++;throw Error("unexpected real model")};
  const landing=await route(new Request("https://example.test/"),env);assert.match(await landing.text(),/signin-with-chatgpt\?return_to=\//);
  assert.equal((await call("/api/state",null)).status,401);
  assert.equal((await call("/api/action",null,{revision:0,type:"aiStep"})).status,401);
  const owner=await call("/api/state","sole-owner");assert.equal(owner.j.model.access,"owner");assert.equal(owner.j.model.configured,true);assert.equal(owner.j.model.cap,24);
  const guest=await call("/api/state","visitor");assert.equal(guest.j.model.access,"visitor");assert.equal(guest.j.model.configured,false);assert.equal(guest.j.model.cap,0);
  const h=await call("/api/health",null);assert.equal(h.j.model.configured,false);assert.doesNotMatch(JSON.stringify(h.j),/test-secret|unit-test/);
  const denied=await call("/api/action","visitor",{revision:0,type:"aiStep",user_id:"sole-owner"});assert.equal(denied.status,403);
  const chatDenied=await call("/api/action","visitor",{revision:0,type:"chat",mode:"ai",npc:"bai",message:"你好"});assert.equal(chatDenied.status,403);
  const implicitDenied=await call("/api/action","visitor",{revision:0,type:"chat",npc:"bai",message:"你好"});assert.equal(implicitDenied.status,403);
  assert.equal(attempted,0);assert.equal(await db.prepare("SELECT calls FROM usage WHERE user_id=?").bind("visitor").first(),null);
  const move=await call("/api/action","visitor",{revision:0,type:"move",x:5,y:7});assert.equal(move.status,200);
  const chat=await call("/api/action","visitor",{revision:1,type:"chat",mode:"rule",npc:"bai",message:"访客的独立聊天"});assert.equal(chat.status,200);
  const rule=await call("/api/action","visitor",{revision:2,type:"ruleStep"});assert.equal(rule.status,200);assert.equal(rule.j.model.used,0);
  const untouched=await call("/api/state","sole-owner");assert.equal(untouched.j.revision,0);assert.equal(untouched.j.world.minute,480);assert.equal(untouched.j.world.npcs[0].chat.length,0);
  assert.equal(attempted,0);
  delete env.LLM_OWNER_UID;const failClosed=await call("/api/action","sole-owner",{revision:0,type:"aiStep"});assert.equal(failClosed.status,403);
 }finally{globalThis.fetch=original}
});
test("public world is shared while positions, quests, conversations and old private save remain isolated",async()=>{
 const db=mkDB(),env={DB:db,LLM_OWNER_UID:"owner"};
 const call=async(path,uid,body)=>{const r=await route(new Request("https://example.test"+path,{headers:{"oai-authenticated-user-id":uid,...(body?{"content-type":"application/json","origin":"https://example.test"}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{})}),env);return {status:r.status,j:await r.json()}};
 const private0=await call("/api/state","owner");
 const privateMove=await call("/api/action","owner",{revision:private0.j.revision,type:"move",x:5,y:7});
 const a=await call("/api/state?world=public","owner"),b=await call("/api/state?world=public","visitor");
 assert.equal(a.j.world.minute,b.j.world.minute);assert.equal(a.j.world.player.x,12);assert.equal(a.j.world.npcs.length,10);assert.notEqual(a.j.world.player.publicId,b.j.world.player.publicId);
 const body=(state,type,extras={})=>({world:"public",revision:state.revision,playerRevision:state.playerRevision,type,...extras});
 let aMove=await call("/api/action","owner",body(a.j,"move",{x:5,y:7}));assert.equal(aMove.status,200);assert.equal(aMove.j.world.player.x,5);
 let bAfter=await call("/api/state?world=public","visitor");assert.equal(bAfter.j.world.player.x,12);assert.equal(bAfter.j.world.visitors[0].x,5);assert.ok(!JSON.stringify(bAfter.j.world.visitors).includes('"owner"'));
 let aChat=await call("/api/action","owner",body(aMove.j,"chat",{npc:"bai",mode:"rule",message:"只属于甲玩家的聊天 ABC"}));assert.equal(aChat.status,200,JSON.stringify(aChat.j));
 let aQuest=await call("/api/action","owner",body(aChat.j,"quest",{npc:"bai"}));assert.equal(aQuest.status,200);assert.equal(aQuest.j.world.quest.status,"accepted");
 bAfter=await call("/api/state?world=public","visitor");assert.equal(bAfter.j.world.quest.status,"available");
 assert.equal(bAfter.j.world.npcs[0].chat.length,0);assert.doesNotMatch(JSON.stringify(bAfter.j.world),/只属于甲玩家/);
 const results=await Promise.all([call("/api/action","owner",body(aQuest.j,"ruleStep")),call("/api/action","visitor",body(bAfter.j,"ruleStep"))]);
 assert.equal(results.filter(r=>!r.j.skipped).length,1);
 const first=await call("/api/state?world=public","owner"),second=await call("/api/state?world=public","visitor");
 assert.equal(first.j.world.minute,510);assert.equal(second.j.world.minute,510);assert.deepEqual(first.j.world.npcs.map(n=>[n.id,n.x,n.y]),second.j.world.npcs.map(n=>[n.id,n.x,n.y]));
 const old=await call("/api/state","owner");assert.equal(old.j.revision,privateMove.j.revision);assert.equal(old.j.world.minute,480);assert.equal(old.j.world.quest.status,"available");
});
test("public per-account and global model caps count legacy attempts and deny concurrent overrun",async()=>{
 const db=mkDB(),env={DB:db,LLM_OWNER_UID:"owner",LLM_ENDPOINT:"https://api.siliconflow.cn/v1/chat/completions",LLM_API_KEY:"mock-only",LLM_MODEL:"test",LLM_PUBLIC_AI:"true",LLM_PER_USER_CAP:"50",LLM_GLOBAL_CAP:"500"};
 const today=new Date().toISOString().slice(0,10);let called=0;
 await db.prepare("INSERT INTO usage(user_id,usage_day,calls) VALUES(?,?,?)").bind("owner",today,49).run();
 await db.prepare("INSERT INTO usage(user_id,usage_day,calls) VALUES(?,?,?)").bind("previous",today,450).run();
 const original=globalThis.fetch;
 const call=async(path,uid,body)=>{const r=await route(new Request("https://example.test"+path,{headers:{"oai-authenticated-user-id":uid,...(body?{"content-type":"application/json","origin":"https://example.test"}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{})}),env);return {status:r.status,j:await r.json()}};
 try{
  globalThis.fetch=async()=>{called++;return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({decisions:rulesDecisions(initialWorld())})}}],usage:{total_tokens:40}}),{status:200})};
  const a=await call("/api/state","owner"),b=await call("/api/state?world=public","guest");
  assert.equal(a.j.model.used,49);assert.equal(b.j.model.globalUsed,499);assert.equal(b.j.model.cap,50);assert.equal(b.j.model.globalCap,500);
  assert.equal(b.j.model.canUseAI,true);
  const results=await Promise.all([call("/api/action","owner",{revision:a.j.revision,type:"aiStep"}),call("/api/action","guest",{world:"public",revision:b.j.revision,playerRevision:b.j.playerRevision,type:"aiStep"})]);
  assert.equal(results.filter(r=>r.status===200).length,1);assert.equal(results.filter(r=>r.status===429).length,1);assert.equal(called,1);
  const final=await call("/api/state?world=public","guest");assert.equal(final.j.model.globalUsed,500);assert.equal(final.j.model.quotaReached,true);
  const denied=await call("/api/action","guest",{world:"public",revision:final.j.revision,playerRevision:final.j.playerRevision,type:"aiStep"});assert.equal(denied.status,429);assert.equal(called,1);
  assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM model_attempts").bind().first()).n,1);
  const free=await call("/api/action","guest",{world:"public",revision:final.j.revision,playerRevision:final.j.playerRevision,type:"move",x:13,y:12});assert.equal(free.status,200);
 }finally{globalThis.fetch=original}
});
test("public per-user cap 50 still applies with remaining global budget",async()=>{
 const db=mkDB(),env={DB:db,LLM_OWNER_UID:"owner",LLM_ENDPOINT:"https://api.siliconflow.cn/v1/chat/completions",LLM_API_KEY:"mock",LLM_MODEL:"test",LLM_PUBLIC_AI:"true",LLM_PER_USER_CAP:"50",LLM_GLOBAL_CAP:"500"};
 const today=new Date().toISOString().slice(0,10);await db.prepare("INSERT INTO usage(user_id,usage_day,calls) VALUES(?,?,?)").bind("guest",today,50).run();
 const original=globalThis.fetch;
 try{globalThis.fetch=async()=>{throw Error("must not call")};
  const headers={"oai-authenticated-user-id":"guest","content-type":"application/json","origin":"https://example.test"};
  const state=await(await route(new Request("https://example.test/api/state?world=public",{headers}),env)).json();
  assert.equal(state.model.used,50);assert.equal(state.model.globalUsed,50);assert.equal(state.model.quotaReached,true);
  const response=await route(new Request("https://example.test/api/action",{method:"POST",headers,body:JSON.stringify({world:"public",revision:state.revision,playerRevision:state.playerRevision,type:"aiStep"})}),env);assert.equal(response.status,429);
  assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM model_attempts").bind().first()).n,0);
 }finally{globalThis.fetch=original}
});

test("fast presence gives independent roles, latest position and style without private data or world advancement",async()=>{
 const db=mkDB(),env={DB:db};
 const call=async(path,uid,body)=>{const r=await route(new Request("https://example.test"+path,{headers:{...(uid?{"oai-authenticated-user-id":uid}:{}),...(body?{"content-type":"application/json","origin":"https://example.test"}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{})}),env);return {status:r.status,j:await r.json()}};
 assert.equal((await call("/api/presence",null)).status,401);
 const a=await call("/api/state?world=public","A-private-id"),b=await call("/api/state?world=public","B-private-id");
 const profile=await call("/api/action","A-private-id",{world:"public",type:"profile",revision:a.j.revision,playerRevision:a.j.playerRevision,name:"小星",style:3});assert.equal(profile.status,200,JSON.stringify(profile.j));
 const moved=await call("/api/action","A-private-id",{world:"public",type:"movePath",playerRevision:profile.j.playerRevision,steps:[{x:13,y:12},{x:14,y:12}]});assert.equal(moved.status,200);
 const present=await call("/api/presence","B-private-id");assert.equal(present.status,200);assert.equal(present.j.online,2);assert.equal(present.j.visitors.length,1);
 assert.deepEqual(present.j.visitors[0],{id:"remote-"+a.j.world.player.publicId,name:"小星",x:14,y:12,style:3,role:"其他玩家"});
 assert.doesNotMatch(JSON.stringify(present.j),/A-private-id|B-private-id|coins|chat|quest/);
 const own=await call("/api/state?world=public","A-private-id");assert.equal(own.j.world.player.name,"小星");assert.equal(own.j.world.player.style,3);assert.equal(own.j.revision,a.j.revision);assert.equal(own.j.world.minute,a.j.world.minute);
 const invalid=await call("/api/action","A-private-id",{world:"public",type:"profile",playerRevision:own.j.playerRevision,name:"超长昵称超过十二个字测试一下",style:99});assert.equal(invalid.status,400);
 await db.prepare("UPDATE public_players SET active_at_ms=? WHERE user_id=?").bind(Date.now()-31000,"A-private-id").run();
 const gone=await call("/api/presence","B-private-id");assert.equal(gone.j.online,1);assert.equal(gone.j.visitors.length,0);
 const returned=await call("/api/presence","A-private-id");assert.equal(returned.j.online,2);
 assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM model_attempts").bind().first()).n,0);
});
test("public player messages and nearby waves are authenticated, rate-limited and never included in NPC private state",async()=>{
 const db=mkDB(),env={DB:db};
 const call=async(path,uid,body)=>{const r=await route(new Request("https://example.test"+path,{headers:{...(uid?{"oai-authenticated-user-id":uid}:{}),...(body?{"content-type":"application/json","origin":"https://example.test"}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{})}),env);return {status:r.status,j:await r.json()}};
 const a=await call("/api/state?world=public","alpha-secret"),b=await call("/api/state?world=public","beta-secret");
 assert.equal((await call("/api/public-chat",null)).status,401);
 assert.equal((await call("/api/public-chat",null,{type:"message",message:"匿名"})).status,401);
 const msg=await call("/api/public-chat","alpha-secret",{type:"message",message:"公共测试 ABC",name:"伪造",user_id:"beta-secret"});
 assert.equal(msg.status,200);assert.equal(msg.j.messages[0].name,a.j.world.player.name);assert.doesNotMatch(JSON.stringify(msg.j),/alpha-secret|beta-secret|伪造/);
 assert.equal((await call("/api/public-chat","alpha-secret",{type:"message",message:"立即重复"})).status,429);
 assert.equal((await call("/api/public-chat","beta-secret")).j.messages[0].text,"公共测试 ABC");
 const wave=await call("/api/public-chat","beta-secret",{type:"wave",target:"remote-"+a.j.world.player.publicId});assert.equal(wave.status,200,JSON.stringify(wave.j));assert.ok(wave.j.messages.some(m=>m.kind==="wave"));
 const moved=await call("/api/action","beta-secret",{world:"public",type:"move",playerRevision:b.j.playerRevision,x:19,y:7});assert.equal(moved.status,200);
 assert.equal((await call("/api/public-chat","beta-secret",{type:"wave",target:"remote-"+a.j.world.player.publicId})).status,400);
 const privateState=await call("/api/state","alpha-secret");assert.doesNotMatch(JSON.stringify(privateState.j),/公共测试 ABC/);
 const publicState=await call("/api/state?world=public","beta-secret");assert.doesNotMatch(JSON.stringify(publicState.j),/公共测试 ABC/);
 await db.prepare("UPDATE public_messages SET created_at_ms=?").bind(Date.now()-86400001).run();
 assert.equal((await call("/api/public-chat","beta-secret")).j.messages.length,0);
 assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM model_attempts").bind().first()).n,0);
});

function cadenceFixture(){
 const db=mkDB(),env={DB:db,LLM_OWNER_UID:"owner",LLM_ENDPOINT:"https://api.siliconflow.cn/v1/chat/completions",LLM_API_KEY:"fixture-only",LLM_MODEL:"test",LLM_PUBLIC_AI:"true",LLM_PER_USER_CAP:"50",LLM_GLOBAL_CAP:"500"};
 const call=async(path,uid,body)=>{const r=await route(new Request("https://example.test"+path,{headers:{"oai-authenticated-user-id":uid,...(body?{"content-type":"application/json","origin":"https://example.test"}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{})}),env);return {status:r.status,j:await r.json()}};
 return {db,env,call};
}
function delayedProvider(){
 let start,finish,count=0;const started=new Promise(r=>start=r),gate=new Promise(r=>finish=r);
 return {started,finish,get count(){return count},fetch:async()=>{count++;start();return gate}};
}
const planResult=(decisions=rulesDecisions(initialWorld()))=>new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({decisions})}}],usage:{total_tokens:75}}),{status:200});
test("public free world and player movement continue during delayed AI planning, and staggered clients share one paid cadence",{timeout:5000},async()=>{
 const {db,call}=cadenceFixture(),p=delayedProvider(),original=globalThis.fetch;
 const body=(state,type,extra={})=>({type,world:"public",revision:state.revision,playerRevision:state.playerRevision,...extra});
 try{
  globalThis.fetch=p.fetch;
  const a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
  const pending=call("/api/action","owner",body(a,"aiPlan"));await p.started;
  const first=await call("/api/action","guest",body(b,"ruleStep",{automatic:true}));assert.equal(first.status,200);assert.equal(first.j.world.minute,510);
  assert.ok(first.j.world.npcs.some((n,i)=>n.x!==b.world.npcs[i].x||n.y!==b.world.npcs[i].y));
  const movement=await call("/api/action","owner",body(a,"movePath",{steps:[{x:13,y:12},{x:14,y:12}]}));assert.equal(movement.status,200);
  const duplicate=await call("/api/action","guest",body(first.j,"aiPlan"));assert.equal(duplicate.status,200);assert.ok(duplicate.j.skipped);assert.equal(p.count,1);
  const created=await call("/api/action","guest",body(first.j,"create",{name:"规划期间入住",personality:"新居民"}));assert.equal(created.status,200);
  await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();
  const second=await call("/api/action","guest",body(created.j,"ruleStep",{automatic:true}));assert.equal(second.j.world.minute,540);
  const positions=second.j.world.npcs.map(n=>[n.id,n.x,n.y]);
  const decisions=rulesDecisions(initialWorld());decisions.find(d=>d.id==="mi").say="一次性的烘焙计划";
  p.finish(planResult(decisions));const planned=await pending;assert.equal(planned.status,200,JSON.stringify(planned.j));
  assert.equal(planned.j.planReady,true);assert.equal(planned.j.advanced,false);assert.equal(planned.j.world.minute,540);
  assert.deepEqual(planned.j.world.npcs.map(n=>[n.id,n.x,n.y]),positions);assert.equal(planned.j.world.player.x,14);assert.equal(planned.j.fallbackCount,1);
  assert.equal(planned.j.model.used,1);assert.equal(planned.j.model.globalUsed,1);
  const after=await call("/api/action","guest",body(planned.j,"aiPlan"));assert.ok(after.j.skipped);assert.equal(p.count,1);
  await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();
  const tick=await call("/api/action","guest",body(planned.j,"ruleStep",{automatic:true}));assert.equal(tick.j.world.minute,570);assert.equal(tick.j.world.lastDecision.source,"ai");assert.equal(tick.j.world.lastDecision.fallbackCount,1);
  assert.equal(tick.j.model.globalUsed,1);assert.equal(tick.j.world.events.filter(e=>e.text.includes("一次性的烘焙计划")).length,1);
  await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();
  const next=await call("/api/action","guest",body(tick.j,"ruleStep",{automatic:true}));assert.equal(next.j.world.minute,600);assert.equal(next.j.world.events.filter(e=>e.text.includes("一次性的烘焙计划")).length,1);assert.equal(p.count,1);
  assert.equal((await db.prepare("SELECT lease_token FROM public_worlds WHERE id=1").bind().first()).lease_token,null);
 }finally{globalThis.fetch=original}
});
test("private asynchronous plan preserves player movement and advances free ticks without blocking",{timeout:5000},async()=>{
 const {db,call}=cadenceFixture(),p=delayedProvider(),original=globalThis.fetch;
 try{
  globalThis.fetch=p.fetch;
  const a=(await call("/api/state","owner")).j,pending=call("/api/action","owner",{type:"aiPlan",revision:a.revision});await p.started;
  const moved=await call("/api/action","owner",{type:"movePath",revision:a.revision,steps:[{x:13,y:12}]});assert.equal(moved.status,200);
  const step=await call("/api/action","owner",{type:"ruleStep",revision:moved.j.revision,automatic:true});assert.equal(step.j.world.minute,510);
  const early=await call("/api/action","owner",{type:"ruleStep",revision:step.j.revision,automatic:true});assert.ok(early.j.skipped);
  p.finish(planResult());const planned=await pending;assert.equal(planned.status,200);
  assert.equal(planned.j.world.player.x,13);assert.equal(planned.j.world.minute,510);assert.equal(planned.j.model.used,1);
  const again=await call("/api/action","owner",{type:"aiPlan",revision:planned.j.revision});assert.ok(again.j.skipped);assert.equal(p.count,1);
  await db.prepare("UPDATE towns SET last_step_ms=? WHERE user_id=?").bind(Date.now()-8000,"owner").run();
  const cheap=await call("/api/action","owner",{type:"ruleStep",revision:planned.j.revision,automatic:true});assert.equal(cheap.j.world.minute,540);assert.equal(cheap.j.world.lastDecision.source,"ai");assert.equal(cheap.j.model.used,1);
  const guest=await call("/api/action","guest",{type:"aiPlan",revision:0});assert.equal(guest.status,403);assert.equal(p.count,1);
 }finally{globalThis.fetch=original}
});
test("failed or expired paid planning releases its own lease, keeps the advanced world and counts one attempt",{timeout:5000},async()=>{
 const {db,call}=cadenceFixture(),original=globalThis.fetch;
 try{
  const p=delayedProvider();globalThis.fetch=p.fetch;
  const a=(await call("/api/state?world=public","owner")).j;
  let pending=call("/api/action","owner",{type:"aiPlan",world:"public",revision:a.revision});await p.started;
  const tick=await call("/api/action","owner",{type:"ruleStep",world:"public",revision:a.revision});assert.equal(tick.j.world.minute,510);
  p.finish(new Response("mock unavailable",{status:503}));const failed=await pending;assert.equal(failed.status,502);
  const lease=await db.prepare("SELECT lease_token,lease_until_ms FROM public_worlds WHERE id=1").bind().first();assert.equal(lease.lease_token,null);assert.equal(lease.lease_until_ms,0);
  const state=(await call("/api/state?world=public","owner")).j;assert.equal(state.world.minute,510);assert.equal(state.model.used,1);
  const skip=await call("/api/action","owner",{type:"aiPlan",world:"public",revision:state.revision});assert.ok(skip.j.skipped);assert.equal(p.count,1);
  const q=delayedProvider();globalThis.fetch=q.fetch;
  pending=call("/api/action","owner",{type:"aiStep",world:"public",revision:state.revision});await q.started;
  await db.prepare("UPDATE public_worlds SET lease_token=?,lease_until_ms=? WHERE id=1").bind("newer-lease",Date.now()+40000).run();
  q.finish(planResult());const late=await pending;assert.equal(late.status,200);assert.ok(late.j.skipped);assert.equal(late.j.world.minute,510);assert.equal(late.j.model.used,2);
  assert.equal((await db.prepare("SELECT lease_token FROM public_worlds WHERE id=1").bind().first()).lease_token,"newer-lease");
 }finally{globalThis.fetch=original}
});
test("cached bounded AI intents expire, one-shot speech never repeats, and invalid actions fall back",()=>{
 const w=initialWorld(),now=Date.now(),ds=rulesDecisions(w);
 ds.find(d=>d.id==="mi").say="只说一次";
 ds.find(d=>d.id==="bai").destination="invalid";
 assert.equal(installLifePlan(w,{decisions:ds},"mock",now),1);
 for(let i=0;i<18;i++)advanceLife(w,now+i*7000);
 assert.equal(w.events.filter(e=>e.text.includes("只说一次")).length,1);assert.equal(w.turn,18);assert.equal(w.lastDecision.fallbackCount,1);
 advanceLife(w,now+126000);assert.equal(w.lifePlan,undefined);assert.equal(w.lastDecision.source,"rule");
 installLifePlan(w,{decisions:ds},"mock",now);
 advanceLife(w,now+135001);assert.equal(w.lifePlan,undefined);
});
test("actual client cadence code starts no new paid request in hidden, paused or free mode and keeps cheap ticks during paid inference",async()=>{
 const code=readFileSync("src/client.js","utf8"),part=code.slice(code.indexOf("function canAutoLife()"),code.indexOf("function startAuto("));
 let requests=0,steps=0,resolveFetch;
 const context=vm.createContext({W:{},auto:1,autoRecovery:null,autoBlocked:false,worldPageSuspended:false,busy:false,keyPosition:null,heldKeys:new Set(),document:{hidden:false},editing:()=>false,$:()=>({open:false}),mode:"ai",planTimer:1,planPending:false,model:{canUseAI:true,configured:true,quotaReached:false},lastPlanAttempt:0,Date,AbortSignal,worldEpoch:1,autoGeneration:1,rev:0,playerRev:0,worldMode:"public",setControls:()=>{},show:()=>{},getState:async()=>{},renderUI:()=>{},stopPlanTimer:()=>{},stopAuto:()=>{},resumeVisibleFree:()=>{},apply:()=>{},fetch:async(path,options)=>{const data=JSON.parse(options.body);if(data.type==="ruleStep"){assert.equal(data.automatic,true);steps++;return {ok:true,status:200,json:async()=>({world:{player:{},npcs:[]},revision:1})}}assert.equal(data.type,"aiPlan");requests++;return new Promise(r=>resolveFetch=r)}});
 vm.runInContext(part,context);
 context.document.hidden=true;await vm.runInContext("autoPlanTick()",context);assert.equal(requests,0);
 context.document.hidden=false;context.mode="rule";await vm.runInContext("autoPlanTick()",context);assert.equal(requests,0);
 context.mode="ai";context.auto=null;await vm.runInContext("autoPlanTick()",context);assert.equal(requests,0);
 context.auto=1;const pending=vm.runInContext("autoPlanTick()",context);assert.equal(requests,1);assert.equal(context.planPending,true);
 await vm.runInContext("autoTick()",context);assert.equal(steps,1);
 await vm.runInContext("autoPlanTick()",context);assert.equal(requests,1);
 context.document.hidden=true;resolveFetch({ok:true,json:async()=>({usage:{total:40},planReady:true})});await pending;assert.equal(context.planPending,false);
 await vm.runInContext("autoPlanTick()",context);assert.equal(requests,1);
});
test("cadence migration adds default clocks without rewriting existing private or public saves",async()=>{
 const db=mkDB(2),old=initialWorld();old.player.coins=81;old.minute=990;old.quest.status="complete";
 const shared=structuredClone(old);delete shared.player;delete shared.quest;
 await db.prepare("INSERT INTO towns(user_id,revision,state_json,updated_at) VALUES(?,7,?,?)").bind("old",JSON.stringify(old),"oldtime").run();
 await db.prepare("INSERT INTO public_worlds(id,revision,state_json,last_step_ms) VALUES(1,9,?,123)").bind(JSON.stringify(shared)).run();
 for(const sql of readFileSync("drizzle/0003_life_cadence.sql","utf8").split("--> statement-breakpoint"))if(sql.trim())await db.prepare(sql.trim()).bind().run();
 const a=await db.prepare("SELECT revision,state_json,last_plan_ms,last_step_ms,lease_until_ms,lease_token FROM towns WHERE user_id=?").bind("old").first();
 assert.equal(a.revision,7);assert.deepEqual(JSON.parse(a.state_json),old);assert.equal(a.last_plan_ms,0);assert.equal(a.last_step_ms,0);assert.equal(a.lease_until_ms,0);assert.equal(a.lease_token,null);
 const b=await db.prepare("SELECT revision,state_json,last_plan_ms,last_step_ms FROM public_worlds WHERE id=1").bind().first();
 assert.equal(b.revision,9);assert.deepEqual(JSON.parse(b.state_json),shared);assert.equal(b.last_plan_ms,0);assert.equal(b.last_step_ms,123);
});

test("a resident departing or resting closes only the spoken lines, without adding a third speaker",()=>{
 for(const reason of ["rest","leave"]){
  const w=cafeFixture(true),plans=together(w).map(d=>({...d,destination:"cafe"}));
  advance(w,plans,"rule");const first=structuredClone(w.conversation);
  assert.equal(first.dialogue.length,2);assert.equal(first.participants.length,2);
  const d=plans.find(d=>d.id===first.participants[1].id);
  if(reason==="rest")d.action="rest";else d.destination="library";
  advance(w,plans,"ai",[{id:first.participants[0].id,text:"伪造的后续"},{id:"lan",text:"第三人插话"}]);
  assert.equal(w.conversation,undefined);const e=socials(w)[0];assert.equal(e.sessionId,first.id);assert.deepEqual(e.dialogue,first.dialogue);
  assert.match(e.closeReason,/休息|走远|离开/);assert.equal(new Set(e.dialogue.map(l=>l.id)).size,2);
  assert.ok(!w.npcs.find(n=>n.id==="lan").memory.some(m=>m.eventId===e.id));
 }
});
test("session picks up an actual arrival and preserves its evidence ID through continuation and both memories",()=>{
 const w=initialWorld();w.npcs=w.npcs.filter(n=>["mi","qing"].includes(n.id));
 const q=w.npcs.find(n=>n.id==="qing");Object.assign(q,{x:29,y:15,location:"orchard"});
 const plans=w.npcs.map(n=>({id:n.id,destination:"bakery",action:"socialize",goal:"和朋友交流",say:""}));
 advance(w,plans,"rule");const arrival=w.events.find(e=>e.eventType==="arrival"&&e.npcId==="qing");assert.ok(arrival);
 const c=w.conversation;assert.equal(c.topic.placeId,"bakery");assert.deepEqual(c.topic.evidenceIds,[arrival.id]);assert.equal(c.dialogue[0].id,"qing");assert.match(c.dialogue[0].text,/蜜糖面包坊/);
 advance(w,plans,"rule");assert.match(w.conversation.dialogue[2].text,/刚才说到蜜糖面包坊/);assert.deepEqual(w.conversation.topic.evidenceIds,[arrival.id]);
 advance(w,plans,"rule");const e=socials(w)[0];assert.deepEqual(e.evidenceIds,[arrival.id]);assert.equal(e.dialogue.length,4);
 for(const n of w.npcs){const m=n.memory.find(m=>m.eventId===e.id);assert.equal(m.type,"chat");assert.deepEqual(m.evidenceIds,[arrival.id]);assert.match(m.text,/蜜糖面包坊/)}
});
test("unspoken AI proposal becomes a short-lived approach intent; reaching range uses fresh grounded lines",()=>{
 const w=legacyRoster();Object.assign(w.npcs[0],{x:9,y:7,location:"library"});Object.assign(w.npcs[1],{x:19,y:7,location:"cafe"});
 const plans=together(w),proposal=[{id:"bai",text:"陈旧不可重放的话A"},{id:"cheng",text:"陈旧不可重放的话B"}];
 const now=Date.now();installLifePlan(w,{decisions:plans,exchange:proposal},"mock",now);
 advanceLife(w,now);assert.equal(w.conversation,undefined);assert.ok(w.socialInvitation);assert.equal(w.lifePlan.exchange,null);assert.doesNotMatch(JSON.stringify(w.socialInvitation),/陈旧不可重放/);
 const invite=structuredClone(w.socialInvitation);
 advanceLife(w,now+7000);assert.ok(w.conversation);assert.equal(w.socialInvitation,undefined);assert.deepEqual(w.conversation.participants.map(p=>p.id).sort(),invite.ids.sort());assert.doesNotMatch(JSON.stringify(w.conversation),/陈旧不可重放/);assert.ok(w.conversation.dialogue.every(l=>l.source==="rule"));
});
test("expired invitation and model plan do not replay proposed text or force a route",()=>{
 const w=legacyRoster();Object.assign(w.npcs[0],{x:9,y:7,location:"library"});Object.assign(w.npcs[1],{x:19,y:7,location:"cafe"});
 const now=Date.now(),proposal=[{id:"bai",text:"不应该出现的旧句子"},{id:"cheng",text:"过期模型回答"}];
 installLifePlan(w,{decisions:together(w),exchange:proposal},"mock",now);
 advanceLife(w,now);assert.ok(w.socialInvitation);
 w.socialInvitation.expiresAt=Date.now()-1;
 advanceLife(w,now+135001);assert.equal(w.lifePlan,undefined);assert.equal(w.socialInvitation,undefined);assert.doesNotMatch(JSON.stringify(w.events),/不应该出现的旧句子|过期模型回答/);if(w.conversation)assert.ok(w.conversation.dialogue.every(l=>l.source==="rule"));
});
test("shared NPC sessions use raw shared evidence, never a participant's private NPC conversations",async()=>{
 const {db,call}=cadenceFixture(),a=(await call("/api/state?world=public","owner")).j;
 const fixture=cafeFixture();delete fixture.player;delete fixture.quest;fixture.minute=720;
 for(const n of fixture.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=? WHERE id=1").bind(JSON.stringify(fixture)).run();
 const moved=await call("/api/action","owner",{type:"move",world:"public",revision:a.revision,playerRevision:a.playerRevision,x:19,y:7});assert.equal(moved.status,200);
 const secret="仅属于本人私聊 ZX91";
 const chat=await call("/api/action","owner",{type:"chat",world:"public",mode:"rule",npc:"bai",message:secret,playerRevision:moved.j.playerRevision});assert.equal(chat.status,200);
 const b=(await call("/api/state?world=public","guest")).j;
 let tick=await call("/api/action","guest",{type:"ruleStep",world:"public",revision:b.revision});assert.equal(tick.status,200);assert.ok(tick.j.world.conversation);assert.doesNotMatch(JSON.stringify(tick.j.world),/ZX91/);
 for(let i=0;i<2;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();tick=await call("/api/action","guest",{type:"ruleStep",world:"public",revision:tick.j.revision});assert.equal(tick.status,200)}
 assert.equal(socials(tick.j.world).length,1);assert.doesNotMatch(JSON.stringify(tick.j.world),/ZX91/);
 const owner=(await call("/api/state?world=public","owner")).j;assert.match(JSON.stringify(owner.world.npcs.find(n=>n.id==="bai").chat),/ZX91/);assert.doesNotMatch(JSON.stringify(socials(owner.world)),/ZX91/);
 assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM model_attempts").bind().first()).n,0);
});

const bookQueries=["星光故事集","还记得我把书交给谁吗？","我上次把书交给了谁","送书任务"];
const legacyRetrieve=(n,q)=>{const terms=String(q).toLowerCase().match(/[\p{L}\p{N}]{2,}/gu)||[];return n.memory.map((m,i)=>({m,score:terms.reduce((a,t)=>a+(m.text.toLowerCase().includes(t)?3:0),0)+i/(n.memory.length||1)})).sort((a,b)=>b.score-a.score).slice(0,8).map(o=>o.m)};
test("Chinese memory benchmark: older book evidence wins exact and three colloquial paraphrases; unknown query gets no evidence",()=>{
 const n={memory:[{eventId:7,at:480,text:"旅行者把白曦的《星光故事集》送给了我。"}]};
 for(let i=0;i<12;i++)n.memory.push({eventId:100+i,at:510+i*30,text:["我在云朵咖啡馆工作。","蜜芽准备新鲜面包。","今天去了萤火花园散步。"][i%3]});
 assert.equal(bookQueries.filter(q=>legacyRetrieve(n,q).slice(0,3).some(m=>m.eventId===7)).length,1);
 for(const q of bookQueries)assert.equal(retrieve(n,q)[0]?.eventId,7,q);
 assert.equal(retrieve(n,"飞船什么时候修好？").length,0);
 assert.equal(legacyRetrieve(n,"飞船什么时候修好？").length,8);
 assert.ok(retrieve(n,"咖啡馆最近怎么样？").length>0);
 assert.ok(retrieve(n,"咖啡馆最近怎么样？").every(m=>m.text.includes("咖啡馆")));
 assert.equal(retrieve(n,"你还记得吗？").length,0);
 // A close lexical echo from an unverified chat must not outrank actual quest evidence.
 n.memory.push({eventId:999,at:999,text:"旅行者问我：还记得我把书交给谁吗？",type:"playerChat"});
 assert.equal(retrieve(n,bookQueries[1])[0].eventId,7);n.memory.pop();
 assert.deepEqual(recentMemory(n,3).map(m=>m.eventId),[111,110,109]);
 const en={memory:[{eventId:1,at:1,text:"Starlight bakery inventory updated"},{eventId:2,at:2,text:"New orchard schedule"}]};
 assert.equal(retrieve(en,"BAKERY inventory")[0].eventId,1);assert.equal(retrieve(en,"spaceship repair").length,0);
});
test("actual quest and selected session evidence survive 60 routine writes and JSON reload within separate bounded tiers",()=>{
 let w=initialWorld();Object.assign(w.player,{x:5,y:7});questAction(w,"bai");Object.assign(w.player,{x:19,y:7});questAction(w,"cheng");
 let n=w.npcs.find(n=>n.id==="cheng"),proof=n.memory.find(m=>bookStatus(m)==="complete"),id=proof.eventId;
 assert.equal(proof.type,"quest");assert.equal(proof.sourceSnapshot.eventId,id);assert.match(proof.sourceSnapshot.text,/橙璃/);
 for(let i=0;i<20;i++)remember(n,{id:100+i,at:600+i*30,kind:"social",sessionId:"social-"+i+"-bai|cheng",evidenceIds:[],text:"居民完成交流"+i});
 for(let i=0;i<60;i++)remember(n,{id:200+i,at:1800+i*30,kind:"rule",text:"在花园散步"+i});
 w=JSON.parse(JSON.stringify(w));n=w.npcs.find(n=>n.id==="cheng");
 assert.equal(n.memory.filter(m=>m.type==="chat").length,12);
 assert.equal(n.memory.filter(m=>!m.type).length,40);
 assert.ok(n.memory.length<=56);assert.equal(retrieve(n,bookQueries[1])[0].eventId,id);
 assert.equal(ruleReply(w,n,bookQueries[1]).evidenceIds[0],id);
 assert.match(ruleReply(w,n,bookQueries[1]).reply,/橙璃.*任务已经完成/);
});
test("accepted and completed quest state remain distinct; missing old evidence does not invent an ID",()=>{
 let w=initialWorld(),bai=w.npcs.find(n=>n.id==="bai");
 const available=ruleReply(w,bai,"我上次把书交给了谁");assert.match(available.reply,/还没有接取/);assert.equal(available.evidenceIds,undefined);
 Object.assign(w.player,{x:5,y:7});questAction(w,"bai");const accepted=bai.memory.find(m=>bookStatus(m)==="accepted");assert.ok(accepted);
 const answer=ruleReply(w,bai,"还记得我把书交给谁吗？");assert.match(answer.reply,/还没有交付/);assert.deepEqual(answer.evidenceIds,[accepted.eventId]);assert.notEqual(answer.reply.includes("任务已经完成"),true);
 Object.assign(w.player,{x:19,y:7});questAction(w,"cheng");bai.memory=[];w.events=[];
 const legacy=ruleReply(w,bai,"送书任务");assert.match(legacy.reply,/任务已经完成/);assert.deepEqual(legacy.evidenceIds,[]);
 assert.match(ruleReply(w,bai,"你现在在做什么？").reply,/我现在/);
 const unknown=ruleReply(w,bai,"飞船什么时候修好？");assert.match(unknown.reply,/没有找到/);assert.equal(unknown.evidenceIds,undefined);
});
test("public player evidence retains personal quest through shared and personal rotation; another account cannot retrieve it",async()=>{
 const {db,call}=cadenceFixture();
 const a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(state,type,extra={})=>({world:"public",type,revision:state.revision,playerRevision:state.playerRevision,...extra});
 const atBai=await call("/api/action","owner",body(a,"move",{x:5,y:7}));
 const accepted=await call("/api/action","owner",body(atBai.j,"quest",{npc:"bai"}));assert.equal(accepted.status,200);
 const atCheng=await call("/api/action","owner",body(accepted.j,"move",{x:19,y:7}));
 const completed=await call("/api/action","owner",body(atCheng.j,"quest",{npc:"cheng"}));assert.equal(completed.status,200);
 const id=completed.j.world.npcs.find(n=>n.id==="cheng").memory.find(m=>bookStatus(m)==="complete").eventId;assert.ok(id>=1000000000);
 // Rotate both scopes independently, then exercise the ordinary action writeback.
 const row=await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first(),shared=JSON.parse(row.state_json);
 const pRow=await db.prepare("SELECT state_json FROM public_players WHERE user_id=?").bind("owner").first(),personal=JSON.parse(pRow.state_json);
 const n=shared.npcs.find(n=>n.id==="cheng"),p=personal.npcDetails.cheng;
 for(let i=0;i<60;i++){
  remember(n,{id:100+i,at:900+i*30,kind:"rule",text:"公共咖啡馆日常"+i});
  remember(p,{id:1000000100+i,at:900+i*30,kind:"rule",eventType:"playerChat",text:"本人私有记录 ZX"+i});
 }
 await db.prepare("UPDATE public_worlds SET state_json=? WHERE id=1").bind(JSON.stringify(shared)).run();
 // align the test's private event sequence ahead of its synthetic memory IDs
 personal.seq=1000000200;
 await db.prepare("UPDATE public_players SET state_json=? WHERE user_id=?").bind(JSON.stringify(personal),"owner").run();
 const owner=(await call("/api/state?world=public","owner")).j;
 assert.equal(owner.world.npcs.find(n=>n.id==="cheng").memory.filter(m=>m.eventId>=1000000000).length,41);
 const reply=await call("/api/action","owner",body(owner,"chat",{mode:"rule",npc:"cheng",message:bookQueries[1]}));assert.equal(reply.status,200);
 const chat=reply.j.world.npcs.find(n=>n.id==="cheng").chat.at(-1);assert.deepEqual(chat.evidenceIds,[id]);assert.match(chat.text,/任务已经完成/);
 const ownerReload=(await call("/api/state?world=public","owner")).j;assert.equal(retrieve(ownerReload.world.npcs.find(n=>n.id==="cheng"),bookQueries[1])[0].eventId,id);
 const guest=(await call("/api/state?world=public","guest")).j;assert.equal(guest.world.quest.status,"available");assert.doesNotMatch(JSON.stringify(guest.world),/本人私有记录|1000000200/);
 const guestMove=await call("/api/action","guest",body(guest,"move",{x:19,y:7}));
 const gReply=await call("/api/action","guest",body(guestMove.j,"chat",{mode:"rule",npc:"cheng",message:bookQueries[1]}));assert.equal(gReply.status,200);
 const gChat=gReply.j.world.npcs.find(n=>n.id==="cheng").chat.at(-1);assert.match(gChat.text,/还没有接取/);assert.equal(gChat.evidenceIds,undefined);
 assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM model_attempts").bind().first()).n,0);
});
test("planning receives bounded explicitly recent memory; AI chat receives only relevant candidates and cannot forge cited IDs",async()=>{
 const {db,call}=cadenceFixture(),original=globalThis.fetch;let calls=0;
 try{
  const initial=(await call("/api/state","owner")).j,w=initial.world;
  Object.assign(w.player,{x:5,y:7});questAction(w,"bai");Object.assign(w.player,{x:19,y:7});questAction(w,"cheng");
  const n=w.npcs.find(n=>n.id==="cheng"),id=n.memory.find(m=>bookStatus(m)==="complete").eventId;
  for(let i=0;i<12;i++)remember(n,{id:100+i,at:510+i*30,kind:"rule",text:"咖啡馆普通工作"+i});
  await db.prepare("UPDATE towns SET state_json=? WHERE user_id=?").bind(JSON.stringify(w),"owner").run();
  globalThis.fetch=async(_url,opt)=>{
   calls++;const payload=JSON.parse(opt.body),ctx=JSON.parse(payload.messages[1].content);
   if(calls===1){assert.equal(ctx.resident.recentMemories.length,0);assert.equal(ctx.relevantMemories[0].eventId,id);assert.ok(ctx.relevantMemories.length<=8);return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({reply:"你送给了橙璃。",evidenceIds:[999999]})}}],usage:{total_tokens:12}}),{status:200})}
   assert.ok(ctx.residents.every(n=>n.recentMemories.length<=3));assert.ok(ctx.residents.every(n=>!Object.hasOwn(n,"memories")));return planResult(rulesDecisions(w));
  };
  const chatted=await call("/api/action","owner",{type:"chat",mode:"ai",revision:initial.revision,npc:"cheng",message:bookQueries[1]});assert.equal(chatted.status,200,JSON.stringify(chatted.j));assert.equal(chatted.j.model.used,1);assert.equal(chatted.j.model.cap,50);assert.equal(chatted.j.providerModel,"test");let m=chatted.j.world.npcs.find(n=>n.id==="cheng").chat.at(-1);assert.ok(m.retrievedIds.includes(id));assert.equal(m.evidenceIds,undefined);assert.ok(!m.retrievedIds.includes(999999));
  const planned=await call("/api/action","owner",{type:"aiPlan",revision:chatted.j.revision});assert.equal(planned.status,200);assert.equal(calls,2);
 }finally{globalThis.fetch=original}
});

test("fruit errand works for old saves; static counters, one reward, independent book quest",()=>{
 const w=initialWorld();delete w.player.inventory;delete w.player.fruitErrand;w.quest.status="accepted";w.player.coins=42;
 const action=(operation,data={})=>economyAction(w,{operation,...data});
 const go=(x,y)=>movePlayer(w,{x,y});
 assert.throws(()=>action("accept"),/前往/);go(28,15);action("accept");
 assert.equal(w.player.fruitErrand,"accepted");assert.throws(()=>action("accept"));assert.throws(()=>action("deliver"));
 assert.throws(()=>action("pickup"),/前往/);go(36,18);action("pickup");
 assert.equal(w.player.inventory.fruitBasket,1);assert.throws(()=>action("pickup"));
 assert.throws(()=>action("deliver"),/前往/);go(28,15);action("deliver");
 assert.equal(w.player.fruitErrand,"complete");assert.equal(w.player.inventory.fruitBasket,undefined);
 assert.equal(w.player.coins,50);assert.throws(()=>action("deliver"));assert.equal(w.player.coins,50);assert.equal(w.quest.status,"accepted");
});
test("server-owned item price, range, quantity, balance, bag bound and gift validation",()=>{
 const w=initialWorld(),buy=(extra={})=>economyAction(w,{operation:"buy",item:"honeyBread",...extra});
 assert.throws(()=>buy(),/前往/);movePlayer(w,{x:28,y:15});
 for(const data of [{item:"fruitBasket"},{item:"__proto__"},{quantity:0},{quantity:-1},{quantity:2},{quantity:"1"}])assert.throws(()=>buy(data));
 w.player.coins=2;assert.throws(()=>buy(),/余额|不足/);assert.equal(w.player.coins,2);assert.deepEqual(w.player.inventory,{});
 w.player.coins=30;buy({price:0,coins:9999});assert.equal(w.player.coins,27);assert.equal(w.player.inventory.honeyBread,1);
 const gift=(npc)=>economyAction(w,{operation:"gift",item:"honeyBread",npc});
 assert.throws(()=>gift("bai"),/附近/);assert.equal(w.player.inventory.honeyBread,1);movePlayer(w,{x:5,y:7});gift("bai");
 assert.equal(w.player.inventory.honeyBread,undefined);assert.equal(w.npcs[0].relationships.player,3);assert.ok(w.npcs[0].memory.some(m=>m.text.includes("蜜果面包")));assert.throws(()=>gift("bai"));assert.equal(w.npcs[0].relationships.player,3);
 movePlayer(w,{x:28,y:15});w.player.inventory.honeyBread=20;assert.throws(()=>buy(),/上限/);assert.equal(w.player.coins,27);
});
test("private economy persists old wallet and book quest; concurrent purchase commits once",async()=>{
 const {db,call}=cadenceFixture();let state=(await call("/api/state","owner")).j;
 const old=state.world;delete old.player.inventory;delete old.player.fruitErrand;old.player.coins=47;old.quest.status="complete";
 await db.prepare("UPDATE towns SET state_json=? WHERE user_id=?").bind(JSON.stringify(old),"owner").run();
 const body=(s,type,data={})=>({type,revision:s.revision,...data});
 const act=async(type,data)=>{const x=await call("/api/action","owner",body(state,type,data));assert.equal(x.status,200,JSON.stringify(x.j));state=x.j;return x.j};
 await act("move",{x:28,y:15});await act("economy",{operation:"accept"});await act("move",{x:36,y:18});await act("economy",{operation:"pickup"});
 state=(await call("/api/state","owner")).j;assert.equal(state.world.player.inventory.fruitBasket,1);assert.equal(state.world.player.coins,47);
 await act("move",{x:28,y:15});await act("economy",{operation:"deliver"});
 const stale=body(state,"economy",{operation:"buy",item:"honeyBread"});const results=await Promise.all([call("/api/action","owner",stale),call("/api/action","owner",stale)]);
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);state=(await call("/api/state","owner")).j;
 assert.equal(state.world.player.coins,52);assert.equal(state.world.player.inventory.honeyBread,1);assert.equal(state.world.quest.status,"complete");assert.equal(state.model.used,0);assert.equal(state.model.globalUsed,0);
});
test("public economy has separate old-player bag, private events and one atomic delivery reward",async()=>{
 const {db,call}=cadenceFixture();
 let a=(await call("/api/state?world=public","owner")).j;
 let b=(await call("/api/state?world=public","guest")).j;
 const row=await db.prepare("SELECT state_json FROM public_players WHERE user_id=?").bind("owner").first();
 const old=JSON.parse(row.state_json);delete old.player.inventory;delete old.player.fruitErrand;
 await db.prepare("UPDATE public_players SET state_json=? WHERE user_id=?").bind(JSON.stringify(old),"owner").run();
 const body=(s,type,data={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...data});
 const act=async(type,data)=>{const x=await call("/api/action","owner",body(a,type,data));assert.equal(x.status,200,JSON.stringify(x.j));a=x.j;return x.j};
 await act("move",{x:28,y:15});await act("economy",{operation:"accept"});await act("move",{x:36,y:18});await act("economy",{operation:"pickup"});
 b=(await call("/api/state?world=public","guest")).j;
 assert.equal(b.world.player.fruitErrand,"available");assert.deepEqual(b.world.player.inventory,{});assert.equal(b.world.player.coins,30);
 assert.ok(!b.world.events.some(e=>e.kind==="economy"));assert.ok(b.world.visitors.every(v=>!("inventory" in v)&&!("coins" in v)&&!("fruitErrand" in v)));
 await act("move",{x:28,y:15});const stale=body(a,"economy",{operation:"deliver",reward:9999});
 const results=await Promise.all([call("/api/action","owner",stale),call("/api/action","owner",stale)]);
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);a=(await call("/api/state?world=public","owner")).j;
 assert.equal(a.world.player.coins,38);assert.equal(a.world.player.fruitErrand,"complete");
 assert.equal((await call("/api/action","owner",body(a,"economy",{operation:"deliver"}))).status,400);
 await act("economy",{operation:"buy",item:"honeyBread"});const n=a.world.npcs[0];await act("move",{x:n.x,y:n.y});await act("economy",{operation:"gift",item:"honeyBread",npc:n.id});
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(a.world.player.coins,35);assert.equal(a.world.player.inventory.honeyBread,undefined);assert.equal(a.world.npcs[0].relationships.player,3);
 assert.equal(b.world.player.coins,30);assert.equal(b.world.npcs[0].relationships.player,0);assert.ok(!b.world.npcs[0].memory.some(m=>m.text.includes("蜜果面包")));
 const raw=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);assert.equal(raw.player,undefined);assert.ok(!raw.events.some(e=>e.kind==="economy"));
 const privateGame=(await call("/api/state","owner")).j;assert.equal(privateGame.world.player.coins,30);assert.equal(privateGame.world.player.fruitErrand,"available");assert.equal(a.model.globalUsed,0);
});

function navigationFixture(){
 const ctx=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/climate.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\n"+readFileSync("src/navigation.js","utf8")+"\nthis.nav={gatherTravelView,gatherOpenWindow,benchPairJourney,currentLightPuzzleMap,currentCoopSignals,residentMeetingPlan,residentMeetingOption,destinationFinderChoices,destinationFinderPlan,mapActorLabelTarget,questTarget,questRoute,advancedStoryGuide,mapLegalRadiusRoute,residentObservation,surveyCamera,surveyZoomStep,minimapTarget,minimapViewport,mapRoute,mapPassable,visualTravel,actorMotion,actorWeatherGear,advanceActorVisual,conversationObservation,mapConversationBubble,speechBubblePlacement,readableMapLabels,lifeEventFeed,lifeEventParticipants,classifyLifeEvent,lifeEventSite,eventSiteRoute,residentTodayTimeline,placeGuide,placeBuildingAt}",ctx);return ctx.nav;
}
test("quest tracking uses actual moving resident and all private fruit stages, none after completion",()=>{
 const nav=navigationFixture(),w=initialWorld();delete w.player.fruitErrand;
 assert.equal(nav.questTarget(w,"book").id,"bai");assert.equal(nav.questTarget(w,"fruit").id,"bakery");
 movePlayer(w,{x:28,y:15});economyAction(w,{operation:"accept"});assert.equal(nav.questTarget(w,"fruit").id,"orchard");
 movePlayer(w,{x:36,y:18});economyAction(w,{operation:"pickup"});assert.equal(nav.questTarget(w,"fruit").id,"bakery");
 const loaded=JSON.parse(JSON.stringify(w));assert.equal(nav.questTarget(loaded,"fruit").label,"面包坊交付果篮");
 movePlayer(w,{x:28,y:15});economyAction(w,{operation:"deliver"});assert.equal(nav.questTarget(w,"fruit"),null);
 assert.equal(nav.questTarget(w,"off"),null);w.quest.status="accepted";
 const cheng=w.npcs.find(n=>n.id==="cheng");Object.assign(cheng,{x:29,y:8});assert.equal(nav.questTarget(w,"book").x,29);assert.equal(nav.questTarget(w,"book").id,"cheng");
 w.quest.status="complete";assert.equal(nav.questTarget(w,"book"),null);
 assert.equal(nav.questTarget(initialWorld(),"fruit").id,"bakery");
});
test("shortest route to the interaction radius is legal and matches authoritative walks",()=>{
 const nav=navigationFixture(),w=initialWorld();movePlayer(w,{x:28,y:15});w.player.fruitErrand="accepted";
 const plan=nav.questRoute(w,"fruit");assert.equal(plan.path.length,8);
 const serverPath=movePlayer(w,plan.destination);assert.deepEqual(JSON.parse(JSON.stringify(plan.path)),serverPath);
 assert.equal(Math.abs(w.player.x-36)+Math.abs(w.player.y-18),3);
 economyAction(w,{operation:"pickup"});let previous={x:w.player.x,y:w.player.y};
 for(const p of nav.questRoute(w,"fruit").path){assert.ok(nav.mapPassable(p.x,p.y));assert.equal(Math.abs(p.x-previous.x)+Math.abs(p.y-previous.y),1);previous=p}
 assert.equal(nav.mapRoute({x:12,y:12},{x:3,y:3}),null);assert.equal(nav.mapRoute({x:12,y:12},{x:900,y:900}),null);
 const river=nav.mapRoute({x:20,y:20},{x:20,y:24});assert.ok(river.length>4);assert.ok(river.every(p=>nav.mapPassable(p.x,p.y)));
 const q=initialWorld();q.player.x=35;q.player.y=18;q.player.fruitErrand="accepted";const arrived=nav.questRoute(q,"fruit");assert.equal(arrived.path.length,0);assert.deepEqual(JSON.parse(JSON.stringify(arrived.destination)),{x:35,y:18});
});
test("visual travel remains true after server committed destination until route playback ends",()=>{
 const nav=navigationFixture(),p={x:28,y:15};
 assert.equal(nav.visualTravel(p,{x:12*32+16,y:12*32+16},8,false),true);
 assert.equal(nav.visualTravel(p,{x:28*32+16,y:15*32+16},1,false),true);
 assert.equal(nav.visualTravel(p,{x:28*32+16,y:15*32+16},0,true),true);
 assert.equal(nav.visualTravel(p,{x:28*32+16,y:15*32+16},0,false),false);
 assert.equal(nav.visualTravel(p,null,0,false),false);assert.equal(nav.visualTravel(null,null,0,false),false);
});

test("plant, grow by exactly three world ticks, harvest, sell and repeat without touching quests",()=>{
 const w=initialWorld();delete w.player.crop;delete w.player.inventory;w.player.coins=30;w.quest.status="accepted";w.player.fruitErrand="carrying";
 const act=(operation,extra={})=>farmAction(w,{operation,...extra});
 assert.equal(cropView(w).stage,"empty");assert.throws(()=>act("plant"),/前往/);
 movePlayer(w,{x:34,y:18});act("plant",{cost:0,readyAt:0,coins:1000});assert.equal(w.player.coins,26);assert.equal(cropView(w).remaining,90);
 assert.throws(()=>act("plant"),/已有/);assert.throws(()=>act("harvest"),/尚未/);
 for(let i=0;i<2;i++)advanceLife(w);assert.equal(cropView(w).remaining,30);assert.equal(cropView(w).progress,67);assert.throws(()=>act("harvest"));
 advanceLife(w);assert.equal(cropView(w).stage,"ready");assert.equal(cropView(w).progress,100);
 act("harvest",{yield:999});assert.equal(w.player.inventory.starberry,2);assert.equal(cropView(w).stage,"empty");assert.throws(()=>act("harvest"));
 assert.throws(()=>act("sell"),/前往/);movePlayer(w,{x:29,y:8});act("sell",{price:999});act("sell");assert.equal(w.player.coins,34);
 assert.equal(w.player.inventory.starberry,undefined);assert.throws(()=>act("sell"));assert.equal(w.quest.status,"accepted");assert.equal(w.player.fruitErrand,"carrying");
 movePlayer(w,{x:34,y:18});act("plant");assert.equal(w.player.coins,30);assert.equal(cropView(w).remaining,90);
});
test("invalid farm actions, seed balance, and full inventory never mutate crop or wallet",()=>{
 const w=initialWorld();movePlayer(w,{x:34,y:18});
 for(const data of [{item:"fruitBasket"},{quantity:0},{quantity:2},{quantity:"1"}])assert.throws(()=>farmAction(w,{operation:"plant",...data}));
 w.player.coins=3;assert.throws(()=>farmAction(w,{operation:"plant"}),/不足/);assert.equal(cropView(w).stage,"empty");assert.equal(w.player.coins,3);
 w.player.coins=30;farmAction(w,{operation:"plant"});for(let i=0;i<3;i++)advanceLife(w);
 w.player.inventory.starberry=19;const saved=JSON.stringify(w.player);assert.throws(()=>farmAction(w,{operation:"harvest"}),/容量/);assert.equal(JSON.stringify(w.player),saved);
 w.player.inventory.starberry=18;farmAction(w,{operation:"harvest"});assert.equal(w.player.inventory.starberry,20);
});
test("private plot uses in-game clock, survives reload and rejects concurrent harvest and sell",async()=>{
 const {call}=cadenceFixture();let s=(await call("/api/state","owner")).j;
 const body=(type,extra={})=>({type,revision:s.revision,...extra});
 const act=async(type,extra)=>{const r=await call("/api/action","owner",body(type,extra));assert.equal(r.status,200,JSON.stringify(r.j));s=r.j;return s};
 await act("move",{x:34,y:18});await act("farm",{operation:"plant"});s=(await call("/api/state","owner")).j;
 assert.equal(cropView(s.world).remaining,90);
 for(let i=0;i<3;i++)await act("ruleStep");assert.equal(cropView(s.world).stage,"ready");
 let same=body("farm",{operation:"harvest"}),rs=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 s=(await call("/api/state","owner")).j;assert.equal(s.world.player.inventory.starberry,2);assert.equal(cropView(s.world).stage,"empty");
 await act("move",{x:29,y:8});same=body("farm",{operation:"sell"});rs=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 s=(await call("/api/state","owner")).j;assert.equal(s.world.player.coins,30);assert.equal(s.world.player.inventory.starberry,1);assert.equal(s.model.globalUsed,0);
});
test("shared clock ripens independent player crops; another user cannot harvest or observe them",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:34,y:18});a=await act("owner",a,"farm",{operation:"plant"});
 b=await act("guest",b,"move",{x:34,y:18});assert.equal(cropView(b.world).stage,"empty");assert.equal(b.world.player.coins,30);
 assert.equal((await call("/api/action","guest",body(b,"farm",{operation:"harvest"}))).status,400);
 for(let i=0;i<3;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();b=await act("guest",b,"ruleStep")}
 a=(await call("/api/state?world=public","owner")).j;assert.equal(cropView(a.world).stage,"ready");assert.equal(cropView(b.world).stage,"empty");
 const same=body(a,"farm",{operation:"harvest"}),results=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;assert.equal(a.world.player.inventory.starberry,2);
 assert.equal(b.world.player.inventory.starberry,undefined);assert.ok(!b.world.events.some(e=>e.kind==="farm"));assert.ok(b.world.visitors.every(v=>!("crop" in v)&&!("inventory" in v)));
 const shared=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);assert.equal(shared.player,undefined);assert.ok(!shared.events.some(e=>e.kind==="farm"));
 const personal=(await call("/api/state","owner")).j;assert.equal(cropView(personal.world).stage,"empty");assert.equal(personal.world.player.coins,30);assert.equal(a.model.globalUsed,0);
});

test("bakery crafting consumes authoritative recipe inputs, not quest items or coins; invalid inputs are atomic",()=>{
 const w=initialWorld();w.player.inventory={starberry:2,honeyBread:2,fruitBasket:1};w.player.fruitErrand="carrying";
 const craft=(extra={})=>economyAction(w,{operation:"craft",recipe:"starberryTart",...extra});
 assert.throws(()=>craft(),/前往/);movePlayer(w,{x:28,y:15});
 for(const data of [{recipe:"__proto__"},{recipe:"fruitBasket"},{quantity:0},{quantity:2},{quantity:"1"}])assert.throws(()=>craft(data));
 const save=JSON.stringify(w.player);w.player.inventory.starberryTart=20;assert.throws(()=>craft(),/上限/);assert.equal(w.player.inventory.honeyBread,2);assert.equal(w.player.inventory.starberry,2);delete w.player.inventory.starberryTart;assert.equal(JSON.stringify(w.player),save);
 craft({inputs:{},price:999,output:"fruitBasket"});assert.deepEqual(w.player.inventory,{starberry:1,honeyBread:1,fruitBasket:1,starberryTart:1});assert.equal(w.player.coins,30);
 craft();assert.deepEqual(w.player.inventory,{fruitBasket:1,starberryTart:2});assert.throws(()=>craft(),/缺少/);assert.equal(w.player.fruitErrand,"carrying");assert.equal(w.quest.status,"available");
});
test("different resident gift preferences, cap and real memory evidence; no arbitrary gifts",()=>{
 const w=initialWorld();w.player.inventory={starberryTart:4,honeyBread:1,starberry:1};
 const gift=(npc,item,extra={})=>economyAction(w,{operation:"gift",npc,item,...extra});
 assert.throws(()=>gift("mi","starberryTart"),/附近/);movePlayer(w,{x:28,y:15});assert.throws(()=>gift("mi","starberry"),/无效/);assert.throws(()=>gift("mi","starberryTart",{quantity:2}),/无效/);
 gift("mi","starberryTart");assert.equal(w.npcs.find(n=>n.id==="mi").relationships.player,10);
 movePlayer(w,{x:5,y:7});gift("bai","starberryTart");assert.equal(w.npcs[0].relationships.player,7);
 gift("bai","honeyBread");assert.equal(w.npcs[0].relationships.player,10);
 const mem=retrieve(w.npcs[0],"你还记得我送你的星莓挞吗");assert.ok(mem.some(m=>m.text.includes("星莓挞")));
 w.npcs[0].relationships.player=98;gift("bai","starberryTart",{points:999});assert.equal(w.npcs[0].relationships.player,100);
 assert.equal(w.player.inventory.starberryTart,1);assert.ok(w.events.some(e=>e.text.includes("好感 +2")));assert.equal(w.player.inventory.starberry,1);
});
test("public crafting and gifts derive from a real harvest, persist, reject concurrent duplication, and isolate others",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:34,y:18});a=await act("owner",a,"farm",{operation:"plant"});
 for(let i=0;i<3;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();b=await act("guest",b,"ruleStep")}
 a=(await call("/api/state?world=public","owner")).j;a=await act("owner",a,"farm",{operation:"harvest"});a=await act("owner",a,"move",{x:28,y:15});
 a=await act("owner",a,"economy",{operation:"buy",item:"honeyBread"});
 const same=body(a,"economy",{operation:"craft",recipe:"starberryTart"});const results=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;assert.deepEqual(a.world.player.inventory,{starberry:1,starberryTart:1});assert.equal(a.world.player.coins,23);
 const mi=a.world.npcs.find(n=>n.id==="mi");a=await act("owner",a,"move",{x:mi.x,y:mi.y});a=await act("owner",a,"economy",{operation:"gift",item:"starberryTart",npc:mi.id});
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(a.world.player.inventory.starberryTart,undefined);assert.equal(a.world.npcs.find(n=>n.id==="mi").relationships.player,10);
 assert.equal(b.world.player.inventory.starberryTart,undefined);assert.equal(b.world.player.coins,30);assert.equal(b.world.npcs.find(n=>n.id==="mi").relationships.player,0);
 assert.ok(!b.world.events.some(e=>e.text.includes("星莓挞")));assert.ok(!b.world.npcs.find(n=>n.id==="mi").memory.some(m=>m.text.includes("星莓挞")));assert.equal(a.model.globalUsed,0);
 assert.equal(mailView(a.world).letters.find(l=>l.id==="mi-friend").status,"locked");
 a=await act("owner",a,"move",{x:28,y:15});a=await act("owner",a,"economy",{operation:"buy",item:"honeyBread"});a=await act("owner",a,"economy",{operation:"craft",recipe:"starberryTart"});a=await act("owner",a,"move",{x:mi.x,y:mi.y});a=await act("owner",a,"economy",{operation:"gift",item:"starberryTart",npc:mi.id});
 const l=mailView(a.world).letters.find(l=>l.id==="mi-friend");assert.equal(l.status,"ready");assert.equal(l.friendship.score,20);assert.ok(l.sourceEventId>=1000000000);
 a=await act("owner",a,"move",{x:43,y:16});const collect=body(a,"mail",{operation:"collect",id:l.id}),race=await Promise.all([call("/api/action","owner",collect),call("/api/action","owner",collect)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);a=race.find(r=>r.status===200).j;a=await act("owner",a,"mail",{operation:"read",id:l.id});
 b=(await call("/api/state?world=public","guest")).j;assert.equal(mailView(a.world).letters.find(x=>x.id===l.id).status,"read");assert.equal(mailView(b.world).letters.find(x=>x.id===l.id).status,"locked");assert.ok(!b.world.events.some(e=>e.letterId===l.id));assert.equal(a.model.globalUsed,0);
 for(let i=0;i<6;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();a=await act("owner",a,"ruleStep")}
 const currentMi=a.world.npcs.find(n=>n.id==="mi");assert.equal(a.world.minute,750);assert.equal(friendshipMomentView(a.world,currentMi).free,true);
 assert.equal(friendshipOpportunityView(a.world)[0].npc,"mi");assert.deepEqual(friendshipOpportunityView(b.world),[]);
 const approach=body(a,"friendshipApproach",{npc:"mi",x:54,y:29}),oldApproach=await call("/api/action","owner",{...approach,revision:a.revision-1});assert.equal(oldApproach.status,409);
 const moveRace=await Promise.all([call("/api/action","owner",approach),call("/api/action","owner",approach)]);assert.deepEqual(moveRace.map(r=>r.status).sort(),[200,409]);a=moveRace.find(r=>r.status===200).j;
 assert.ok(pathTo(a.world.player,currentMi).length<=3);assert.notDeepEqual([a.world.player.x,a.world.player.y],[54,29]);assert.equal(a.world.npcs.find(n=>n.id==="mi").relationships.player,20);assert.equal(friendshipOpportunityView(a.world)[0].nearby,true);
 const beforeShared=await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first(),moment=body(a,"friendshipMoment",{npc:"mi",choice:"color"});
 const stale=await call("/api/action","owner",{...moment,revision:a.revision-1});assert.equal(stale.status,409);
 const moments=await Promise.all([call("/api/action","owner",moment),call("/api/action","owner",moment)]);assert.deepEqual(moments.map(r=>r.status).sort(),[200,409]);
 a=moments.find(r=>r.status===200).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(a.world.npcs.find(n=>n.id==="mi").relationships.player,25);assert.equal(friendshipMomentView(a.world,a.world.npcs.find(n=>n.id==="mi")).record.choice,"color");
 assert.equal(friendshipMomentView(b.world,b.world.npcs.find(n=>n.id==="mi")).record,null);assert.ok(!b.world.events.some(e=>e.eventType==="friendshipMoment"));assert.deepEqual(await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first(),beforeShared);assert.equal(a.model.globalUsed,0);


});

test("fishing cycle at two distinct spots uses authoritative world time and market price",()=>{
 const w=initialWorld(),act=(operation,extra={})=>fishAction(w,{operation,...extra});
 assert.equal(fishingView(w).stage,"idle");assert.throws(()=>act("cast",{spot:"harbor"}),/前往/);
 movePlayer(w,{x:12,y:17});act("cast",{spot:"pond",readyAt:0,price:999});assert.equal(fishingView(w).remaining,30);
 assert.throws(()=>act("cast",{spot:"pond"}),/已有/);assert.throws(()=>act("reel",{spot:"pond"}),/等待/);
 advanceLife(w);assert.equal(fishingView(w).stage,"ready");movePlayer(w,{x:17,y:25});
 assert.throws(()=>act("reel",{spot:"harbor"}),/等待/);assert.throws(()=>act("reel",{spot:"pond"}),/前往/);
 movePlayer(w,{x:12,y:17});act("reel",{spot:"pond"});assert.equal(w.player.inventory.silverfish,1);assert.throws(()=>act("reel",{spot:"pond"}));
 movePlayer(w,{x:17,y:25});act("cast",{spot:"harbor"});advanceLife(w);assert.equal(fishingView(w).progress,50);advanceLife(w);act("reel",{spot:"harbor"});
 assert.equal(w.player.inventory.moonbass,1);movePlayer(w,{x:29,y:8});act("sell",{item:"silverfish",price:999});act("sell",{item:"moonbass"});assert.equal(w.player.coins,39);assert.deepEqual(w.player.inventory,{});
});
test("fish invalid inputs and full bag are atomic; cancel releases the line without reward",()=>{
 const w=initialWorld();movePlayer(w,{x:12,y:17});const act=(operation,extra={})=>fishAction(w,{operation,...extra});
 for(const args of [{spot:"__proto__"},{spot:"pond",quantity:2},{spot:"pond",quantity:"1"}])assert.throws(()=>act("cast",args));
 w.player.inventory={silverfish:20};assert.throws(()=>act("cast",{spot:"pond"}),/上限/);w.player.inventory.silverfish=19;
 act("cast",{spot:"pond"});advanceLife(w);w.player.inventory.silverfish=20;
 const saved=JSON.stringify(w.player);assert.throws(()=>act("reel",{spot:"pond"}),/上限/);assert.equal(JSON.stringify(w.player),saved);
 movePlayer(w,{x:29,y:8});assert.throws(()=>act("sell",{item:"honeyBread"}),/鱼种/);act("cancel");assert.equal(fishingView(w).stage,"idle");assert.equal(w.player.inventory.silverfish,20);assert.equal(w.player.coins,30);
});
test("public fishing is personal, reload-safe, and catch/sale cannot duplicate under concurrent requests",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:17,y:25});a=await act("owner",a,"fish",{operation:"cast",spot:"harbor"});
 b=await act("guest",b,"move",{x:17,y:25});assert.equal(fishingView(b.world).stage,"idle");
 assert.equal((await call("/api/action","guest",body(b,"fish",{operation:"reel",spot:"harbor"}))).status,400);
 for(let i=0;i<2;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();b=await act("guest",b,"ruleStep")}
 a=(await call("/api/state?world=public","owner")).j;assert.equal(fishingView(a.world).stage,"ready");
 let same=body(a,"fish",{operation:"reel",spot:"harbor"});let rs=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;assert.equal(a.world.player.inventory.moonbass,1);assert.equal(fishingView(a.world).stage,"idle");
 a=await act("owner",a,"move",{x:29,y:8});same=body(a,"fish",{operation:"sell",item:"moonbass"});rs=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(a.world.player.coins,36);assert.equal(b.world.player.coins,30);assert.equal(b.world.player.inventory.moonbass,undefined);assert.ok(!b.world.events.some(e=>e.kind==="fish"));assert.ok(b.world.visitors.every(v=>!("fishing" in v)&&!("inventory" in v)));assert.equal(a.model.globalUsed,0);
 const personal=(await call("/api/state","owner")).j;assert.equal(fishingView(personal.world).stage,"idle");assert.equal(personal.world.player.coins,30);
});

test("collection records authoritative acquisitions and remains after gift, sale and ingredient consumption",()=>{
 const w=initialWorld(),view=()=>collectionView(w),entry=id=>view().entries.find(e=>e.id===id),badge=id=>view().badges.find(b=>b.id===id);
 assert.equal(view().discovered,0);assert.equal(view().earned,0);
 movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant"});for(let i=0;i<3;i++)advanceLife(w);farmAction(w,{operation:"harvest",yield:999});
 assert.equal(entry("starberry").count,2);assert.equal(entry("starberry").held,2);
 movePlayer(w,{x:28,y:15});economyAction(w,{operation:"buy",item:"honeyBread"});
 economyAction(w,{operation:"craft",recipe:"starberryTart"});assert.equal(view().discovered,3);assert.equal(entry("honeyBread").held,0);assert.equal(entry("honeyBread").count,1);
 const mi=w.npcs.find(n=>n.id==="mi");movePlayer(w,mi);economyAction(w,{operation:"gift",npc:mi.id,item:"starberryTart"});assert.equal(entry("starberryTart").held,0);assert.equal(entry("starberryTart").count,1);assert.equal(badge("friend").value,1);
 movePlayer(w,{x:12,y:17});fishAction(w,{operation:"cast",spot:"pond"});advanceLife(w);fishAction(w,{operation:"reel",spot:"pond"});
 movePlayer(w,{x:17,y:25});fishAction(w,{operation:"cast",spot:"harbor"});advanceLife(w);advanceLife(w);fishAction(w,{operation:"reel",spot:"harbor"});assert.equal(view().discovered,5);assert.ok(badge("collector").earned);assert.ok(badge("angling").earned);
 movePlayer(w,{x:29,y:8});fishAction(w,{operation:"sell",item:"silverfish"});fishAction(w,{operation:"sell",item:"moonbass"});farmAction(w,{operation:"sell"});
 assert.equal(entry("silverfish").held,0);assert.equal(entry("moonbass").held,0);assert.equal(entry("starberry").held,0);assert.equal(view().discovered,5);assert.equal(view().earned,2);
});
test("legacy inventory is a lower bound; consuming existing items preserves it, invalid recipes do not mutate history",()=>{
 const w=initialWorld();w.player.inventory={honeyBread:3,starberry:2,moonbass:1};w.quest.status="complete";w.player.fruitErrand="complete";const get=id=>collectionView(w).entries.find(e=>e.id===id);
 assert.equal(collectionView(w).discovered,3);assert.ok(collectionView(w).badges.find(b=>b.id==="errand").earned);assert.equal(w.player.collection,undefined);
 movePlayer(w,{x:28,y:15});const saved=JSON.stringify(w.player);for(const recipe of ["silverfish","moonbass","__proto__"])assert.throws(()=>economyAction(w,{operation:"craft",recipe}),/配方/);assert.equal(JSON.stringify(w.player),saved);
 economyAction(w,{operation:"craft",recipe:"starberryTart"});assert.equal(get("starberry").count,2);assert.equal(get("starberry").held,1);assert.equal(get("starberryTart").count,1);assert.equal(get("honeyBread").count,3);
 economyAction(w,{operation:"buy",item:"honeyBread"});assert.equal(get("honeyBread").count,4);
 movePlayer(w,{x:29,y:8});fishAction(w,{operation:"sell",item:"moonbass"});assert.equal(get("moonbass").held,0);assert.equal(get("moonbass").count,1);
});
test("gift achievement counts distinct residents, not repeated gifts to one resident",()=>{
 const w=initialWorld();w.player.inventory={honeyBread:4};const gift=id=>{movePlayer(w,w.npcs.find(n=>n.id===id));economyAction(w,{operation:"gift",npc:id,item:"honeyBread"})};
 gift("bai");gift("bai");assert.equal(collectionView(w).badges.find(b=>b.id==="friend").value,1);
 gift("cheng");gift("lan");assert.ok(collectionView(w).badges.find(b=>b.id==="friend").earned);assert.equal(collectionView(w).entries.find(e=>e.id==="honeyBread").count,4);
});
test("public collection persists after sale and counts one concurrent catch; guests and private saves remain isolated",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:12,y:17});a=await act("owner",a,"fish",{operation:"cast",spot:"pond"});
 await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();b=await act("guest",b,"ruleStep");
 a=(await call("/api/state?world=public","owner")).j;const same=body(a,"fish",{operation:"reel",spot:"pond",collection:{acquired:{silverfish:999}}});const rs=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;a=await act("owner",a,"move",{x:29,y:8});a=await act("owner",a,"fish",{operation:"sell",item:"silverfish"});a=(await call("/api/state?world=public","owner")).j;
 assert.equal(collectionView(a.world).discovered,1);assert.equal(collectionView(a.world).entries.find(e=>e.id==="silverfish").count,1);assert.equal(collectionView(a.world).entries.find(e=>e.id==="silverfish").held,0);
 b=(await call("/api/state?world=public","guest")).j;assert.equal(collectionView(b.world).discovered,0);assert.ok(b.world.visitors.every(v=>!("collection" in v)));const own=(await call("/api/state","owner")).j;assert.equal(collectionView(own.world).discovered,0);assert.equal(a.model.globalUsed,0);
});

test("free cottage works with old saves; furniture purchase, placement, storage and redecorating preserve ownership",()=>{
 const w=initialWorld(),act=(operation,extra={})=>houseAction(w,{operation,...extra}),view=()=>houseView(w);
 assert.equal(w.player.house,undefined);assert.equal(view().count,0);assert.throws(()=>act("buy",{item:"lamp"}),/前往/);
 movePlayer(w,{x:36,y:8});act("buy",{item:"lamp",price:0});act("buy",{item:"table"});act("buy",{item:"plant"});assert.equal(w.player.coins,13);
 assert.deepEqual(view().available,{lamp:1,table:1,plant:1,chest:0,stove:0,riverLantern:0,windChime:0,moonVase:0,medalShelf:0,homeAquarium:0});assert.throws(()=>act("place",{item:"lamp",x:1,y:1}),/前往/);
 movePlayer(w,{x:5,y:15});act("place",{item:"lamp",x:1,y:1});act("place",{item:"table",x:2,y:1});act("place",{item:"plant",x:4,y:2});assert.equal(view().count,3);
 assert.equal(w.player.coins,13);assert.deepEqual(view().available,{lamp:0,table:0,plant:0,chest:0,stove:0,riverLantern:0,windChime:0,moonVase:0,medalShelf:0,homeAquarium:0});assert.deepEqual(view().owned,{lamp:1,table:1,plant:1,chest:0,stove:0,riverLantern:0,windChime:0,moonVase:0,medalShelf:0,homeAquarium:0});
 act("remove",{x:1,y:1});assert.equal(view().available.lamp,1);act("place",{item:"lamp",x:3,y:2});assert.equal(view().placements["3,2"],"lamp");assert.equal(view().placements["1,1"],undefined);assert.equal(view().count,3);assert.equal(w.player.coins,13);
});
test("housing rejects illegal position, occupied cells, insufficient inventory, unknown product and forged pricing",()=>{
 const w=initialWorld(),act=(operation,extra={})=>houseAction(w,{operation,...extra});
 movePlayer(w,{x:36,y:8});const original=JSON.stringify(w.player);
 for(const extra of [{item:"__proto__"},{item:"bed"},{item:"table",quantity:2},{item:"lamp",quantity:"1"}])assert.throws(()=>act("buy",extra));assert.equal(JSON.stringify(w.player),original);
 for(let i=0;i<3;i++)act("buy",{item:"plant"});assert.throws(()=>act("buy",{item:"plant"}),/上限/);assert.equal(w.player.coins,18);
 w.player.coins=4;assert.throws(()=>act("buy",{item:"table",price:0}),/不足/);
 movePlayer(w,{x:5,y:15});const saved=JSON.stringify(w.player);
 for(const extra of [{item:"plant",x:-1,y:0},{item:"plant",x:0,y:0},{item:"plant",x:2,y:3},{item:"plant",x:5,y:0},{item:"plant",x:"1",y:1},{item:"lamp",x:1,y:1},{item:"__proto__",x:1,y:1}])assert.throws(()=>act("place",extra));assert.equal(JSON.stringify(w.player),saved);
 act("place",{item:"plant",x:1,y:1});assert.throws(()=>act("place",{item:"plant",x:1,y:1}),/已有/);assert.throws(()=>act("remove",{x:0,y:0}),/不可/);assert.throws(()=>act("remove",{x:4,y:3}),/没有/);
 act("remove",{x:1,y:1});assert.equal(houseView(w).available.plant,3);
});
test("public house uses personal revisions and no public disclosure, survives reload and duplicate requests",async()=>{
 const {call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:36,y:8});let same=body(a,"house",{operation:"buy",item:"lamp",price:0});let rs=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;assert.equal(a.world.player.coins,25);assert.equal(houseView(a.world).owned.lamp,1);
 a=await act("owner",a,"move",{x:5,y:15});same=body(a,"house",{operation:"place",item:"lamp",x:1,y:1});rs=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;assert.equal(houseView(a.world).placements["1,1"],"lamp");assert.equal(houseView(a.world).available.lamp,0);
 b=await act("guest",b,"move",{x:5,y:15});assert.equal(houseView(b.world).count,0);assert.equal(b.world.player.coins,30);assert.ok(b.world.visitors.every(v=>!("house" in v)));assert.ok(!b.world.events.some(e=>e.kind==="house"));assert.equal((await call("/api/action","guest",body(b,"house",{operation:"remove",x:1,y:1}))).status,400);
 const p=(await call("/api/state","owner")).j;assert.equal(houseView(p.world).count,0);assert.equal(p.world.player.coins,30);
 same=body(a,"house",{operation:"remove",x:1,y:1});rs=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;assert.equal(houseView(a.world).count,0);assert.equal(houseView(a.world).available.lamp,1);assert.equal(a.model.globalUsed,0);
});

test("daily board uses authoritative game day, item and reward, actual resident location and private memory",()=>{
 const w=initialWorld(),d=dailyView(w),act=(operation,extra={})=>dailyAction(w,{operation,day:d.day,id:d.id,...extra});
 assert.equal(d.id,"bakery-berries");assert.equal(d.status,"available");assert.equal(d.item,"starberry");assert.equal(d.remaining,960);
 assert.throws(()=>act("deliver"),/先接取/);act("accept");assert.equal(w.player.coins,30);assert.throws(()=>act("accept"),/已经/);assert.throws(()=>act("deliver"),/身边/);
 const n=w.npcs.find(n=>n.id==="mi");movePlayer(w,n);assert.throws(()=>act("deliver"),/背包/);
 movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant"});for(let i=0;i<3;i++)advanceLife(w);farmAction(w,{operation:"harvest"});
 movePlayer(w,n);act("deliver",{item:"fruitBasket",reward:999,relation:999});assert.equal(w.player.coins,33);assert.equal(w.player.inventory.starberry,1);assert.equal(n.relationships.player,5);assert.equal(dailyView(w).status,"complete");
 const evidence=n.memory.find(m=>m.type==="daily");assert.ok(evidence.text.includes("交付给我一份星莓"));assert.equal(evidence.requestDay,0);assert.ok(evidence.sourceSnapshot.text.includes("完成日常委托"));
 assert.ok(retrieve(n,"你还记得我交付的星莓委托吗？").some(m=>m.eventId===evidence.eventId));assert.equal(ruleReply(w,n,"你还记得我交付的星莓委托吗？").evidenceIds[0],evidence.eventId);
 assert.equal(collectionView(w).entries.find(e=>e.id==="starberry").count,2);assert.throws(()=>act("deliver"),/先接取/);
 for(let i=0;i<60;i++)remember(n,{id:10000+i,at:w.minute+i,kind:"world",text:"散步记录"+i});assert.ok(n.memory.some(m=>m.eventId===evidence.eventId));
 assert.equal(w.quest.status,"available");assert.equal(w.player.fruitErrand,"available");
});
test("midnight rotates daily offers, expires incomplete prior requests safely and rejects forged dates and quantities",()=>{
 const w=initialWorld(),nav=navigationFixture();let d=dailyView(w);
 const act=(operation,extra={})=>dailyAction(w,{operation,day:d.day,id:d.id,...extra});
 for(const extra of [{day:1},{day:"0"},{id:"__proto__"},{quantity:2},{quantity:"1"}])assert.throws(()=>act("accept",extra));assert.equal(w.player.dailyRequest,undefined);
 act("accept");const n=w.npcs.find(n=>n.id==="mi");Object.assign(n,{x:29,y:8});assert.equal(nav.questTarget(w,"daily").x,29);assert.equal(nav.questTarget(w,"daily").id,"mi");
 w.minute=1440;assert.equal(dailyView(w).id,"kitchen-fish");assert.equal(dailyView(w).status,"available");assert.equal(nav.questTarget(w,"daily"),null);assert.throws(()=>act("deliver"),/到期/);
 d=dailyView(w);act("accept");movePlayer(w,w.npcs.find(n=>n.id==="lan"));w.player.inventory.moonbass=1;act("deliver");assert.equal(w.player.coins,39);assert.equal(w.player.inventory.moonbass,undefined);assert.equal(dailyView(w).status,"complete");
 w.minute=2880;d=dailyView(w);assert.equal(d.id,"orchard-tart");act("accept");movePlayer(w,w.npcs.find(n=>n.id==="qing"));w.player.inventory.starberryTart=1;act("deliver");assert.equal(w.player.coins,51);assert.equal(w.player.inventory.starberryTart,undefined);
 w.minute=4320;d=dailyView(w);assert.equal(d.id,"bakery-berries");assert.equal(d.status,"available");
});
test("public daily delivery is once per player per game day, isolated and persists after concurrent calls",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 const accept={operation:"accept",day:0,id:"bakery-berries"},deliver={...accept,operation:"deliver"};
 a=await act("owner",a,"daily",accept);a=await act("owner",a,"move",{x:34,y:18});a=await act("owner",a,"farm",{operation:"plant"});
 for(let i=0;i<3;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();b=await act("guest",b,"ruleStep")}
 a=(await call("/api/state?world=public","owner")).j;a=await act("owner",a,"farm",{operation:"harvest"});const mi=a.world.npcs.find(n=>n.id==="mi");a=await act("owner",a,"move",{x:mi.x,y:mi.y});
 const same=body(a,"daily",deliver),rs=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(dailyView(a.world).status,"complete");assert.equal(a.world.player.coins,33);assert.equal(a.world.player.inventory.starberry,1);assert.equal(dailyView(b.world).status,"available");assert.equal(b.world.player.coins,30);assert.ok(!b.world.events.some(e=>e.kind==="daily"));assert.ok(!b.world.npcs.find(n=>n.id==="mi").memory.some(m=>m.type==="daily"));
 b=await act("guest",b,"daily",accept);assert.equal(dailyView(b.world).status,"accepted");assert.equal(dailyView((await call("/api/state","owner")).j.world).status,"available");assert.equal(a.model.globalUsed,0);
});

test("shared lantern event counts distinct players atomically, emits one shared completion, and never spends model or player resources",async()=>{
 const {db,call}=cadenceFixture(),users=["owner","guest","third","fourth"];
 const state=async uid=>(await call("/api/state?world=public",uid)).j;
 const a=await state("owner"), b=await state("guest");await state("third");await state("fourth");
 const light=uid=>call("/api/action",uid,{world:"public",type:"lantern",day:0,publicId:a.world.player.publicId,quantity:99});
 assert.deepEqual(a.world.lantern,{day:0,count:0,goal:3,joined:false,complete:false});
 await db.prepare("UPDATE public_worlds SET last_step_ms=?, last_plan_ms=?, lease_until_ms=?,lease_token=? WHERE id=1").bind(123,456,789,"fixture").run();
 const rs=await Promise.all([light("owner"),light("owner"),light("guest"),light("third"),light("fourth")]);assert.ok(rs.every(r=>r.status===200),JSON.stringify(rs.map(r=>r.j.error)));
 const results=await Promise.all(users.map(state));assert.equal(results.filter(s=>s.world.lantern.joined).length,3);
 for(const s of results){assert.equal(s.world.lantern.count,3);assert.equal(s.world.lantern.complete,true);assert.equal(s.world.events.filter(e=>e.kind==="festival").length,1);assert.equal(s.world.minute,a.world.minute);assert.equal(s.world.player.coins,30);assert.deepEqual(s.world.player.inventory,{});assert.equal(s.model.globalUsed,0);assert.ok(!("lanternContributors" in s.world));assert.deepEqual(s.world.npcs.map(n=>[n.id,n.x,n.y]),a.world.npcs.map(n=>[n.id,n.x,n.y]));}
 const row=await db.prepare("SELECT revision,state_json,last_step_ms,last_plan_ms,lease_until_ms,lease_token FROM public_worlds WHERE id=1").bind().first();assert.equal(row.revision,3);assert.equal(row.last_step_ms,123);assert.equal(row.last_plan_ms,456);assert.equal(row.lease_until_ms,789);assert.equal(row.lease_token,"fixture");
 assert.equal(JSON.parse(row.state_json).lanternContributors.ids.length,3);assert.equal((await light("owner")).status,200);
 assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM model_attempts").bind().first()).n,0);
 const privateState=(await call("/api/state","owner")).j;assert.ok(!privateState.world.lantern);assert.equal((await call("/api/action","owner",{world:"private",type:"lantern",day:0,revision:privateState.revision})).status,400);
});
test("lantern validates actual plaza distance and game day, refreshes at midnight without losing history",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j;
 const move=async(x,y)=>{const r=await call("/api/action","owner",{world:"public",type:"move",x,y,playerRevision:a.playerRevision});assert.equal(r.status,200);a=r.j};
 const light=(day,extra={})=>call("/api/action","owner",{world:"public",type:"lantern",day,...extra});
 await move(36,18);assert.equal((await light(0,{x:12,y:10})).status,400);assert.equal((await light("0")).status,409);
 await move(12,10);assert.equal((await light(0)).j.world.lantern.count,1);assert.equal((await light(0)).j.world.lantern.count,1);
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.minute',1440) WHERE id=1").bind().run();
 a=(await call("/api/state?world=public","owner")).j;assert.deepEqual(a.world.lantern,{day:1,count:0,goal:3,joined:false,complete:false});assert.equal((await light(0)).status,409);
 const next=await light(1);assert.equal(next.status,200);assert.equal(next.j.world.lantern.count,1);assert.equal(next.j.world.lantern.joined,true);assert.equal(next.j.model.globalUsed,0);
});

test("three crops keep legacy growth and provide distinct costs, yields, prices and collection discoveries",()=>{
 const w=initialWorld(),act=(operation,item,extra={})=>farmAction(w,{operation,item,...extra});
 movePlayer(w,{x:34,y:18});w.player.crop={kind:"starberry",plantedAt:390,readyAt:480};act("harvest","starberry");assert.equal(w.player.inventory.starberry,2);
 act("plant","sunroot",{cost:0,readyAt:0});assert.equal(w.player.coins,27);assert.equal(cropView(w).remaining,60);assert.equal(cropView(w).kind,"sunroot");
 assert.throws(()=>act("plant","moonflower"),/已有/);assert.throws(()=>act("harvest","starberry"),/不同/);advanceLife(w);assert.equal(cropView(w).progress,50);assert.throws(()=>act("harvest","sunroot"),/尚未/);
 advanceLife(w);act("harvest","sunroot",{yield:99});assert.equal(w.player.inventory.sunroot,2);
 act("plant","moonflower");assert.equal(w.player.coins,19);assert.equal(cropView(w).remaining,180);for(let i=0;i<6;i++)advanceLife(w);assert.equal(cropView(w).stage,"ready");
 w.player.inventory.moonflower=19;const saved=JSON.stringify(w.player);assert.throws(()=>act("harvest","moonflower"),/容量/);assert.equal(JSON.stringify(w.player),saved);delete w.player.inventory.moonflower;
 act("harvest","moonflower");assert.equal(w.player.inventory.moonflower,2);assert.equal(collectionView(w).total,24);assert.ok(collectionView(w).badges.find(b=>b.id==="gardener").earned);
 movePlayer(w,{x:29,y:8});act("sell","sunroot",{price:999});act("sell","sunroot");act("sell","moonflower");assert.equal(w.player.coins,35);
 const ye=w.npcs.find(n=>n.id==="ye");movePlayer(w,ye);economyAction(w,{operation:"gift",npc:"ye",item:"moonflower"});assert.equal(ye.relationships.player,9);assert.ok(ye.memory.some(m=>m.text.includes("月光花")));assert.equal(w.player.inventory.moonflower,undefined);
 assert.equal(collectionView(w).entries.find(e=>e.id==="moonflower").count,2);assert.ok(collectionView(w).badges.find(b=>b.id==="gardener").earned);
 for(const id of ["__proto__","honeyBread","moonbass",null])assert.throws(()=>act("plant",id));
});
test("public multi-crop farm preserves personal growth and rejects duplicate harvest with shared time",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:34,y:18});b=await act("guest",b,"move",{x:34,y:18});
 a=await act("owner",a,"farm",{operation:"plant",item:"sunroot"});b=await act("guest",b,"farm",{operation:"plant",item:"moonflower"});
 for(let i=0;i<2;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();b=await act("guest",b,"ruleStep")}
 a=(await call("/api/state?world=public","owner")).j;assert.equal(cropView(a.world).kind,"sunroot");assert.equal(cropView(a.world).stage,"ready");assert.equal(cropView(b.world).kind,"moonflower");assert.equal(cropView(b.world).remaining,120);
 const same=body(a,"farm",{operation:"harvest",item:"sunroot"});const rs=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;assert.equal(a.world.player.inventory.sunroot,2);assert.equal(a.world.player.coins,27);assert.equal(b.world.player.coins,22);assert.equal(b.world.player.inventory.sunroot,undefined);assert.equal(cropView(b.world).remaining,120);assert.ok(b.world.visitors.every(v=>!("crop" in v)));assert.equal(a.model.globalUsed,0);
 assert.equal(cropView((await call("/api/state","owner")).j.world).stage,"empty");
});

test("calendar has four seven-day seasons, deterministic daily weather and cross-season forecast",()=>{
 const days=Array.from({length:28},(_,d)=>climateAt(d*1440+480));assert.deepEqual([...new Set(days.map(d=>d.season))],["spring","summer","autumn","winter"]);assert.deepEqual([...new Set(days.map(d=>d.weather))].sort(),["clear","cloud","rain","snow"]);
 for(let d=0;d<28;d++){const c=days[d];assert.equal(c.seasonDay,d%7+1);assert.equal(c.year,1);assert.equal(climateAt(d*1440+1439).weather,c.weather);assert.equal(climateAt(d*1440).night,true);assert.equal(c.night,false);if(c.weather==="snow")assert.equal(c.season,"winter");assert.deepEqual(climateForecast(d*1440+300).map(c=>c.day),[d,d+1,d+2]);}
 assert.equal(climateAt(28*1440).year,2);assert.equal(climateAt(28*1440).season,"spring");assert.equal(climateForecast(6*1440)[1].season,"summer");assert.equal(climateForecast(20*1440)[1].weather,"snow");assert.equal(climateAt(-1).day,0);
 const ctx=vm.createContext({});vm.runInContext(readFileSync("src/climate.js","utf8")+"\nthis.calculate=climateAt",ctx);
 for(let d=0;d<40;d++)assert.equal(JSON.stringify(ctx.calculate(d*1440+480)),JSON.stringify(climateAt(d*1440+480)));
});
test("weather query reads actual forecast rather than inventing memory; season changes don't alter existing crop timing",()=>{
 const w=initialWorld(),n=w.npcs[0];w.minute=7*1440-30;movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant"});
 const ready=w.player.crop.readyAt;const pastEvents=w.events.length;
 assert.ok(ruleReply(w,n,"明天天气怎么样？").reply.includes("夏季"));
 advanceLife(w);assert.equal(w.minute,7*1440);assert.equal(climateAt(w.minute).season,"summer");assert.equal(w.player.crop.readyAt,ready);assert.equal(cropView(w).remaining,60);
 const es=w.events.filter(e=>e.kind==="weather");assert.equal(es.length,1);assert.equal(es[0].eventType,"calendarDay");assert.equal(es[0].day,7);assert.match(es[0].text,/夏季/);
 assert.ok(ruleReply(w,n,"今天天气怎么样？").reply.includes(climateAt(w.minute).weatherName));assert.equal(climateContext(w.minute).tomorrow,climateForecast(w.minute)[1].weatherName);
 advanceLife(w);assert.equal(w.events.filter(e=>e.kind==="weather").length,1);advanceLife(w);assert.equal(cropView(w).stage,"ready");assert.ok(w.events.length>=pastEvents);
});
test("shared midnight produces a single calendar event under concurrent free ticks, private day remains separate",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.minute',1410), last_step_ms=0 WHERE id=1").bind().run();
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 const body=s=>({world:"public",type:"ruleStep",revision:s.revision,playerRevision:s.playerRevision});
 const r=await Promise.all([call("/api/action","owner",body(a)),call("/api/action","guest",body(b))]);assert.ok(r.every(x=>x.status===200));
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(a.world.minute,1440);assert.equal(b.world.minute,1440);assert.deepEqual(climateAt(a.world.minute),climateAt(b.world.minute));assert.equal(climateAt(a.world.minute).weather,"rain");
 assert.equal(a.world.events.filter(e=>e.kind==="weather").length,1);assert.deepEqual(a.world.events.filter(e=>e.kind==="weather"),b.world.events.filter(e=>e.kind==="weather"));
 const own=(await call("/api/state","owner")).j;assert.equal(climateAt(own.world.minute).weather,"clear");assert.ok(!own.world.events.some(e=>e.kind==="weather"));assert.equal(a.model.globalUsed,0);
});

test("wet-weather schedule redirects optional outdoor leisure only, preserves work, rest, valid model plans and journeys",()=>{
 const w=initialWorld(),byId=()=>Object.fromEntries(rulesDecisions(w).map(d=>[d.id,d]));
 const compare=(hour,d)=>{w.minute=d*1440+hour*60;return byId()};
 const clear=compare(7,0),rain=compare(7,1),snow=compare(7,21);
 assert.equal(clear.bai.destination,"plaza");assert.equal(clear.cheng.destination,"garden");for(const x of [rain,snow]){assert.equal(x.bai.destination,"library");assert.equal(x.bai.action,"read");assert.equal(x.cheng.destination,"library");assert.equal(x.mi.action,"work");assert.equal(x.qing.destination,"orchard");assert.equal(x.xi.destination,"harbor");assert.equal(x.ye.action,"rest");}
 assert.match(rain.bai.goal,/雨天/);assert.match(snow.bai.goal,/雪天/);
 assert.equal(compare(12,1).xi.destination,"cafe");assert.equal(compare(12,0).xi.destination,"park");
 assert.equal(compare(17,1).mi.destination,"bakery");assert.equal(compare(20,1).mi.action,"rest");assert.equal(compare(18,1).shi.action,"socialize");assert.equal(compare(18,1).shi.destination,"workshop");
 w.minute=1440+420;const b=w.npcs.find(n=>n.id==="bai");b.energy=20;assert.equal(byId().bai.action,"rest");b.energy=80;
 const model={decisions:[{id:"bai",destination:"plaza",action:"wander",goal:"独立计划"}]};const merged=mergeModelDecisions(w,model);
 assert.equal(merged.decisions.find(d=>d.id==="bai").destination,"plaza");assert.equal(merged.decisions.find(d=>d.id==="cheng").destination,"library");
 Object.assign(b,{x:5,y:7,location:"library",destination:"plaza",arrivalAction:"wander",arrivalGoal:"原来的旅程"});advance(w,rulesDecisions(w),"rule");assert.equal(b.destination,"plaza");assert.match(b.goal,/原来的旅程/);
});
test("rain conversation uses real calendar evidence, closes once with real memory and retains per-day cooldown",()=>{
 const w=cafeFixture(true);w.minute=1440+720;w.events.push({id:++w.seq,at:1440,kind:"weather",eventType:"calendarDay",day:1,weather:"rain",text:"新的一天开始了。今日天气：雨天。"});const weatherId=w.seq;
 const plans=w.npcs.map(n=>({id:n.id,destination:"cafe",action:"socialize",goal:"喝热茶"}));
 advance(w,plans,"rule");let c=w.conversation;assert.equal(c.topic.weather,"rain");assert.deepEqual(c.topic.evidenceIds,[weatherId]);assert.match(c.dialogue[0].text,/雨天/);const pair=c.participants.map(p=>p.id).sort().join("|");assert.match(c.dialogue[1].text,/喝热茶/);
 advance(w,plans,"rule");advance(w,plans,"rule");assert.equal(w.events.filter(e=>e.kind==="social").length,1);
 const e=w.events.find(e=>e.kind==="social");assert.equal(e.topicLabel,"聊聊今天的雨天");assert.deepEqual(e.evidenceIds,[weatherId]);assert.equal(e.evidenceSnapshots[0].eventId,weatherId);assert.equal(e.dialogue.length,4);assert.equal(w.socialHistory[pair].weatherDay,1);
 for(const p of c.participants)assert.ok(w.npcs.find(n=>n.id===p.id).memory.some(m=>m.eventId===e.id));
 for(let i=0;i<18;i++)advance(w,plans,"rule");assert.equal(w.events.filter(e=>e.kind==="social"&&e.topicLabel==="聊聊今天的雨天"&&e.sessionId.endsWith(pair)).length,1);
});
test("old rainy save or snowy world can mention current weather without inventing a missing event",()=>{
 const w=cafeFixture(true);w.minute=21*1440+720;const plans=w.npcs.map(n=>({id:n.id,destination:"cafe",action:"socialize",goal:"喝热茶"}));advance(w,plans,"rule");
 assert.equal(w.conversation.topic.weather,"snow");assert.deepEqual(w.conversation.topic.evidenceIds,[]);assert.match(w.conversation.dialogue[0].text,/雪天/);
 advance(w,plans,"rule");advance(w,plans,"rule");const e=w.events.find(e=>e.kind==="social");assert.deepEqual(e.evidenceIds,[]);assert.deepEqual(e.evidenceSnapshots,[]);
});

test("sparse relationship projection preserves directional and neutral scores, reads no private affinity",()=>{
 const w=initialWorld();let net=relationshipView(w);assert.equal(net.nodes.length,10);assert.equal(net.possible,45);assert.equal(net.edges.length,0);
 const [a,b]=w.npcs;Object.assign(a.relationships,{[b.id]:4,player:99,unknown:90});Object.assign(b.relationships,{[a.id]:-2,player:5});
 net=relationshipView(w);assert.equal(net.edges.length,1);assert.deepEqual(net.edges[0],{key:"bai|cheng",a:"bai",b:"cheng",ab:4,ba:-2,evidence:null});assert.equal(ownAffinityView(w)[0].score,99);assert.doesNotMatch(JSON.stringify(net),/99|unknown|player/);
 const before=JSON.stringify(w);relationshipView(w);assert.equal(JSON.stringify(w),before);delete a.relationships;assert.equal(relationshipView(w).edges[0].ab,0);
});
test("relationship evidence only uses actual closed both-speaker exact-ID sessions; snapshot fallback is explicitly distinct",()=>{
 const w=cafeFixture(true),plans=w.npcs.map(n=>({id:n.id,destination:"cafe",action:"socialize",goal:"喝茶"}));
 advance(w,plans,"rule");assert.equal(relationshipView(w).edges.length,0);advance(w,plans,"rule");advance(w,plans,"rule");
 const edge=relationshipView(w).edges[0],e=w.events.find(e=>e.kind==="social");assert.equal(edge.ab,2);assert.equal(edge.ba,2);assert.equal(edge.evidence.eventId,e.id);assert.equal(edge.evidence.kind,"session");assert.equal(edge.evidence.dialogue.length,4);
 w.events.push({...e,id:e.id+100,at:e.at+1,dialogue:[e.dialogue[0]]},{...e,id:e.id+101,at:e.at+2,sessionId:"social-99-bai|lan"},{...e,id:1000000000,at:e.at+3});
 assert.equal(relationshipView(w).edges[0].evidence.eventId,e.id);
 w.events=[];assert.equal(relationshipView(w).edges[0].evidence.kind,"snapshot");assert.equal(relationshipView(w).edges[0].evidence.eventId,e.id);
 w.npcs.find(n=>n.id==="cheng").memory=[];assert.equal(relationshipView(w).edges[0].evidence,null);
});
test("public relationship graph is derived from shared world and independent of differing private affinity and private event rotation",async()=>{
 const {db,call}=cadenceFixture();await call("/api/state?world=public","owner");await call("/api/state?world=public","guest");
 const w=cafeFixture(true),plans=w.npcs.map(n=>({id:n.id,destination:"cafe",action:"socialize",goal:"喝茶"}));delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 advance(w,plans,"rule");advance(w,plans,"rule");advance(w,plans,"rule");
 await db.prepare("UPDATE public_worlds SET state_json=? WHERE id=1").bind(JSON.stringify(w)).run();
 const s1=(await call("/api/state?world=public","owner")).j,s2=(await call("/api/state?world=public","guest")).j;
 assert.deepEqual(s1.world.relationshipNetwork,s2.world.relationshipNetwork);assert.equal(s1.world.relationshipNetwork.edges[0].evidence.kind,"session");
 const pr=await db.prepare("SELECT state_json FROM public_players WHERE user_id=?").bind("owner").first(),p=JSON.parse(pr.state_json);p.npcDetails.bai={relationship:39,memory:[],chat:[]};p.events=Array.from({length:100},(_,i)=>({id:1000000000+i,at:w.minute+i,kind:"economy",text:"only-owner"}));
 await db.prepare("UPDATE public_players SET state_json=? WHERE user_id=?").bind(JSON.stringify(p),"owner").run();
 const a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 assert.deepEqual(a.world.relationshipNetwork,b.world.relationshipNetwork);assert.deepEqual(a.world.relationshipNetwork,s1.world.relationshipNetwork);assert.equal(a.world.events.some(e=>e.kind==="social"),false);assert.equal(ownAffinityView(a.world)[0].score,39);assert.equal(ownAffinityView(b.world)[0].score,0);assert.doesNotMatch(JSON.stringify(b.world),/only-owner/);assert.equal(a.model.globalUsed,0);
 const personal=(await call("/api/state","owner")).j;assert.equal(relationshipView(personal.world).edges.length,0);
});

test("friend meeting is bounded by legal routes, reciprocal affinity, free time, energy and ongoing plans",()=>{
 const w=initialWorld(),[a,b]=w.npcs;w.minute=720;w.npcs=[a,b];Object.assign(a,{x:5,y:7,location:"library",action:"read",energy:80});Object.assign(b,{x:12,y:7,location:"library",action:"wander",energy:80});
 a.relationships[b.id]=18;b.relationships[a.id]=18;
 const choice=()=>friendMeetingCandidate(w,rulesDecisions(w));const c=choice();assert.ok(c);assert.equal(c.destination,"library");assert.equal(c.ticks,2);
 for(const n of [a,b])assert.ok(pathTo(n,{x:5,y:7}).length<=10);
 b.relationships[a.id]=0;assert.equal(choice(),null);b.relationships[a.id]=18;
 a.relationships.player=100;b.relationships.player=-100;assert.deepEqual(choice(),c);
 b.energy=30;assert.equal(choice(),null);b.energy=80;b.destination="cafe";assert.equal(choice(),null);delete b.destination;
 w.conversation={participants:[{id:a.id},{id:b.id}]};assert.equal(choice(),null);delete w.conversation;
 w.minute=9*60;assert.equal(choice(),null);w.minute=13*60+30;assert.equal(choice(),null);
 w.minute=1440+720;const wet=choice();assert.ok(wet);assert.equal(wet.destination,"library");w.minute=21*1440+720;assert.equal(choice().destination,"library");
 w.minute=720;Object.assign(a,{x:20,y:20,location:"plaza"});Object.assign(b,{x:20,y:23,location:"garden"});assert.equal(pathTo(a,b).length,17);assert.equal(choice(),null);
});
test("optional friend meeting logs only intent until actual arrival, then closes ordinary evidence-backed conversation",()=>{
 const w=initialWorld(),[a,b]=w.npcs;w.minute=720;w.npcs=[a,b];Object.assign(a,{x:5,y:7,location:"library",action:"read",energy:80});Object.assign(b,{x:13,y:7,location:"library",action:"wander",energy:80});a.relationships[b.id]=18;b.relationships[a.id]=18;
 advanceLife(w);assert.ok(w.friendMeeting);assert.equal(w.friendMeeting.phase,"walking");const intent=w.events.find(e=>e.eventType==="friendMeetingIntent");assert.equal(intent.id,w.friendMeeting.eventId);assert.equal(w.conversation,undefined);assert.equal(a.relationships[b.id],18);assert.ok(pathTo(b,a).length===3); // only five legal steps traveled
 // The next tick ends the planned journey at the meeting site, not a fabricated arrival.
 advanceLife(w);assert.equal(w.conversation.meetingEventId,intent.id);assert.ok(w.conversation.topic.evidenceIds.includes(intent.id));assert.equal(w.friendMeeting.phase,"talking");assert.equal(w.conversation.location,"library");assert.equal(a.relationships[b.id],18);
 advanceLife(w);advanceLife(w);const e=w.events.find(e=>e.meetingEventId===intent.id);assert.ok(e);assert.equal(e.dialogue.length,4);assert.equal(a.relationships[b.id],20);assert.equal(b.relationships[a.id],20);assert.equal(w.friendMeeting,undefined);assert.equal(relationshipView(w).edges[0].evidence.eventId,e.id);
 assert.equal(friendMeetingCandidate(w,rulesDecisions(w)),null);
});
test("capped friend preference preserves unfamiliar social opportunities and natural growth over three days",()=>{
 const w=cafeFixture(true),[a,b,c]=w.npcs;w.turn=20;w.minute=720;for(const n of w.npcs)n.action="socialize";a.relationships[b.id]=18;b.relationships[a.id]=18;w.socialCooldowns={"bai|cheng":12};
 assert.notEqual(socialPairs(w)[0].key,"bai|cheng");w.socialCooldowns={"bai|cheng":12,"bai|lan":11,"cheng|lan":11};assert.equal(socialPairs(w)[0].key,"bai|cheng");assert.notEqual(socialPairs(w,21)[0].key,"bai|cheng");
 const world=initialWorld(),intents=new Set(),completed=new Set(),counts=[];world.npcs=world.npcs.slice(0,8);
 for(let step=1;step<=144;step++){advanceLife(world);for(const e of world.events){if(e.eventType==="friendMeetingIntent")intents.add(e.id);if(e.kind==="social"&&e.meetingEventId)completed.add(e.meetingEventId)}if(step%48===0)counts.push(relationshipView(world).edges.length)}
 assert.deepEqual(counts,[6,6,7]);assert.equal(intents.size,2);assert.ok(completed.size>=1);assert.ok([...completed].every(id=>intents.has(id)));
});

test("moonflower story requires actual NPC acceptance, observatory pressing, then finish; evidence remains across days",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="ye"),nav=navigationFixture(),act=(operation,extra={})=>storyAction(w,{operation,id:"moonflower-journal",...extra});
 assert.equal(storyView(w).status,"available");assert.equal(nav.questTarget(w,"story").id,"ye");assert.throws(()=>act("accept"),/夜铃/);assert.throws(()=>act("press"),/接取/);assert.throws(()=>act("finish"),/制作/);
 movePlayer(w,n);assert.throws(()=>act("accept",{quantity:2}));act("accept");assert.equal(storyView(w).status,"accepted");assert.throws(()=>act("accept"));assert.equal(nav.questTarget(w,"story").id,"farm");
 movePlayer(w,{x:32,y:28});assert.throws(()=>act("press"),/月光花/);assert.match(ruleReply(w,n,"你还留着我那朵做标本的月光花吗？").reply,/还没有完成/);
 movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant",item:"moonflower"});for(let i=0;i<6;i++)advanceLife(w);farmAction(w,{operation:"harvest",item:"moonflower"});assert.equal(storyView(w).held,2);assert.equal(nav.questTarget(w,"story").id,"observatory");assert.throws(()=>act("press"),/观星台/);
 movePlayer(w,{x:32,y:28});act("press",{reward:999});assert.equal(w.player.inventory.moonflower,1);assert.equal(w.player.coins,22);assert.equal(storyView(w).status,"pressed");assert.throws(()=>act("press"));w.minute=1440;Object.assign(n,{x:17,y:25});assert.equal(nav.questTarget(w,"story").id,"ye");assert.equal(nav.questTarget(w,"story").y,25);assert.throws(()=>act("finish"),/夜铃/);
 movePlayer(w,n);act("finish",{reward:999,relation:999});assert.equal(w.player.coins,38);assert.equal(n.relationships.player,8);assert.equal(storyView(w).status,"complete");assert.equal(nav.questTarget(w,"story"),null);assert.throws(()=>act("finish"));
 const q="你还留着我那朵做标本的月光花吗？",m=n.memory.find(m=>m.storyStatus==="complete");assert.equal(m.eventId,storyView(w).completionEventId);assert.equal(m.sourceSnapshot.eventId,m.eventId);assert.match(m.text,/观星日记/);assert.equal(retrieve(n,q)[0].eventId,m.eventId);assert.equal(ruleReply(w,n,q).evidenceIds[0],m.eventId);
 for(let i=0;i<100;i++)remember(n,{id:10000+i,at:w.minute+i,kind:"world",text:"新的普通观察 "+i});assert.ok(n.memory.some(x=>x.eventId===m.eventId));
 assert.equal(ruleReply(w,n,q).evidenceIds[0],m.eventId);assert.match(ruleReply(w,w.npcs[0],q).reply,/没有亲历/);assert.equal(w.quest.status,"available");assert.equal(w.player.fruitErrand,"available");assert.equal(collectionView(w).entries.find(e=>e.id==="moonflower").count,2);
});
test("legacy moonflower stock and ordinary gifts cannot impersonate story completion",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="ye"),q="你还留着我那朵做标本的月光花吗？",act=operation=>storyAction(w,{operation,id:"moonflower-journal"});
 w.player.inventory={moonflower:2};movePlayer(w,n);economyAction(w,{operation:"gift",npc:"ye",item:"moonflower"});assert.equal(n.relationships.player,9);assert.match(ruleReply(w,n,q).reply,/还没有请你/);assert.equal(ruleReply(w,n,q).evidenceIds,undefined);
 act("accept");act("press");assert.equal(w.player.inventory.moonflower,undefined);assert.match(ruleReply(w,n,q).reply,/还没有来告诉我/);act("finish");assert.equal(w.player.coins,46);assert.equal(n.relationships.player,17);
 assert.equal(storyView(JSON.parse(JSON.stringify(w))).status,"complete");assert.ok(ruleReply(w,n,q).evidenceIds.length);
});
test("public story stages and completion memory remain private and reject concurrent duplicate processing",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 const story=operation=>({operation,id:"moonflower-journal"});
 a=await act("owner",a,"move",{x:32,y:28});a=await act("owner",a,"story",story("accept"));
 a=await act("owner",a,"move",{x:34,y:18});a=await act("owner",a,"farm",{operation:"plant",item:"moonflower"});
 for(let i=0;i<6;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();b=await act("guest",b,"ruleStep")}
 a=(await call("/api/state?world=public","owner")).j;a=await act("owner",a,"farm",{operation:"harvest",item:"moonflower"});a=await act("owner",a,"move",{x:32,y:28});const dup=body(a,"story",story("press"));
 let rs=await Promise.all([call("/api/action","owner",dup),call("/api/action","owner",dup)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;assert.equal(storyView(a.world).status,"pressed");assert.equal(a.world.player.inventory.moonflower,1);
 const n=a.world.npcs.find(n=>n.id==="ye");a=await act("owner",a,"move",{x:n.x,y:n.y});const end=body(a,"story",story("finish"));
 rs=await Promise.all([call("/api/action","owner",end),call("/api/action","owner",end)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(a.world.player.coins,38);assert.equal(storyView(a.world).status,"complete");assert.equal(storyView(b.world).status,"available");assert.equal(b.world.player.coins,30);assert.ok(!b.world.events.some(e=>e.kind==="story"));assert.ok(!b.world.npcs.find(n=>n.id==="ye").memory.some(m=>m.type==="story"));assert.ok(b.world.visitors.every(v=>!("story" in v)));
 const q="你还留着我那朵做标本的月光花吗？";b=await act("guest",b,"move",{x:n.x,y:n.y});b=await act("guest",b,"chat",{npc:"ye",mode:"rule",message:q});assert.match(b.reply,/还没有请你/);a=await act("owner",a,"chat",{npc:"ye",mode:"rule",message:q});assert.match(a.reply,/当然记得/);assert.equal(a.world.npcs.find(n=>n.id==="ye").chat.at(-1).evidenceIds[0],a.world.player.story.completionEventId);
 assert.equal(storyView((await call("/api/state","owner")).j.world).status,"available");assert.equal(a.model.globalUsed,0);
});

const aiMeetingFixture=()=>{
 const w=initialWorld();w.minute=720;w.npcs=w.npcs.slice(0,2);const [a,b]=w.npcs;
 Object.assign(a,{x:5,y:7,location:"library",action:"wander",energy:80});
 Object.assign(b,{x:13,y:7,location:"library",action:"wander",energy:80});
 const decisions=w.npcs.map(n=>({id:n.id,destination:"library",action:"socialize",goal:"交流"}));
 return {w,a,b,decisions,meeting:{ids:["bai","cheng"],destination:"library",topic:"ideas"}};
};
test("AI creates a new social agenda between strangers, with verified travel, dialogue, memory, and no repeat",()=>{
 const {w,a,b,decisions,meeting}=aiMeetingFixture(),now=Date.now();
 assert.equal(a.relationships[b.id],undefined);installLifePlan(w,{decisions,meeting},"mock",now);
 assert.equal(w.events.some(e=>e.eventType==="aiMeetingIntent"),false);
 advanceLife(w,now);const intent=w.events.find(e=>e.eventType==="aiMeetingIntent");
 assert.ok(intent);assert.equal(w.friendMeeting.origin,"ai");assert.equal(w.friendMeeting.topicLabel,"交流新想法");assert.equal(w.conversation,undefined);
 assert.equal(pathTo(b,a).length,3);assert.equal(a.relationships[b.id],undefined);assert.equal(w.lifePlan.meeting,null);
 advanceLife(w,now+7000);assert.equal(w.conversation.meetingOrigin,"ai");assert.equal(w.conversation.meetingEventId,intent.id);
 assert.deepEqual(w.conversation.topic.evidenceIds,[intent.id]);assert.equal(w.conversation.topic.label,"交流新想法");assert.equal(w.conversation.location,"library");
 assert.equal(a.relationships[b.id],undefined);
 advanceLife(w,now+14000);advanceLife(w,now+21000);
 const e=w.events.find(e=>e.meetingEventId===intent.id);assert.equal(e.meetingOrigin,"ai");assert.equal(e.dialogue.length,4);assert.equal(e.source,"rule");
 assert.equal(a.relationships[b.id],2);assert.equal(b.relationships[a.id],2);assert.equal(w.friendMeeting,undefined);
 for(const n of w.npcs)assert.ok(n.memory.some(m=>m.eventId===e.id&&m.evidenceIds.includes(intent.id)));
 for(let i=4;i<18;i++)advanceLife(w,now+i*7000);
 assert.equal(w.events.filter(e=>e.eventType==="aiMeetingIntent").length,1);
});
test("AI meeting rejects unknown topics, missing decisions, rest, work, long paths, weather and stale proposals",()=>{
 const cases=[
  ({meeting})=>{meeting.topic="made-up"},
  ({meeting})=>{meeting.ids=["bai","bai"]},
  ({meeting})=>{meeting.destination="outside"},
  ({decisions})=>{decisions.pop()},
  ({decisions})=>{decisions[0].action="rest"},
  ({b})=>{b.energy=30},
  ({b})=>{b.destination="cafe"},
  ({w})=>{w.minute=9*60},
  ({w})=>{w.minute=13*60+30},
  ({w,meeting})=>{w.minute+=1440;meeting.destination="garden"},
  ({a,b,meeting})=>{Object.assign(a,{x:20,y:20});Object.assign(b,{x:20,y:23});meeting.destination="park"},
  ({w})=>{w.socialCooldowns={"bai|cheng":0}}
 ];
 for(const change of cases){
  const f=aiMeetingFixture();change(f);installLifePlan(f.w,f,"mock",Date.now());advanceLife(f.w);
  assert.equal(f.w.events.some(e=>e.eventType==="aiMeetingIntent"),false,change.toString());
 }
 const f=aiMeetingFixture(),now=Date.now();installLifePlan(f.w,f,"mock",now);advanceLife(f.w,now+135001);
 assert.equal(f.w.events.some(e=>e.eventType==="aiMeetingIntent"),false);
});
test("public planning uses one shared two-minute gate, original 50/500 caps, one bounded request and no private data",async()=>{
 const {db,call}=cadenceFixture(),original=globalThis.fetch;let count=0,request;
 try {
  const a=(await call("/api/state?world=public","owner")).j;await call("/api/state?world=public","guest");
  const f=aiMeetingFixture(),w=f.w;delete w.player;delete w.quest;for(const n of w.npcs)delete n.relationships.player;
  await db.prepare("UPDATE public_worlds SET state_json=? WHERE id=1").bind(JSON.stringify(w)).run();
  const personal=await db.prepare("SELECT state_json FROM public_players WHERE user_id=?").bind("owner").first(),p=JSON.parse(personal.state_json);p.events.push({id:1000000001,kind:"rule",text:"owner-private"});await db.prepare("UPDATE public_players SET state_json=? WHERE user_id=?").bind(JSON.stringify(p),"owner").run();
  globalThis.fetch=async(_,options)=>{count++;request=JSON.parse(options.body);return new Response(JSON.stringify({model:"mock",choices:[{message:{content:JSON.stringify({decisions:f.decisions,meeting:f.meeting})}}],usage:{prompt_tokens:2000,completion_tokens:500,total_tokens:2500}}),{status:200})};
  const first=await call("/api/action","owner",{type:"aiPlan",world:"public",revision:a.revision});assert.equal(first.status,200);assert.equal(first.j.planReady,true);assert.equal(first.j.usage.total,2500);assert.equal(first.j.model.cap,50);assert.equal(first.j.model.globalCap,500);
  assert.equal(request.max_tokens,1000);assert.equal(request.enable_thinking,false);assert.doesNotMatch(JSON.stringify(request),/owner-private/);const ctx=JSON.parse(request.messages[1].content);assert.equal(ctx.residents.length,2);assert.ok(ctx.residents.every(n=>typeof n.routineAction==="string"&&Number.isInteger(n.freeTimeHalfHours)));
  await db.prepare("UPDATE public_worlds SET last_plan_ms=? WHERE id=1").bind(Date.now()-46000).run();
  const early=await call("/api/action","guest",{type:"aiPlan",world:"public",revision:first.j.revision});assert.ok(early.j.skipped);assert.ok(early.j.retryAfterMs>=73000&&early.j.retryAfterMs<=74000);assert.equal(count,1);
  const tick=await call("/api/action","guest",{type:"ruleStep",world:"public",revision:first.j.revision});assert.ok(tick.j.world.friendMeeting);assert.equal(tick.j.world.friendMeeting.origin,"ai");assert.equal(tick.j.model.globalUsed,1);
  await db.prepare("UPDATE public_worlds SET last_plan_ms=? WHERE id=1").bind(Date.now()-120100).run();
  const second=await call("/api/action","guest",{type:"aiPlan",world:"public",revision:tick.j.revision});assert.equal(second.j.planReady,true);assert.equal(count,2);assert.equal(second.j.model.globalUsed,2);
 }finally{globalThis.fetch=original}
});
test("joining client aligns automatic retries with the server's remaining two-minute cooldown",async()=>{
 const code=readFileSync("src/client.js","utf8"),part=code.slice(code.indexOf("function canAutoLife()"),code.indexOf("function startAuto("));
 let now=1000000,calls=0;const ctx=vm.createContext({W:{},auto:1,worldPageSuspended:false,busy:false,keyPosition:null,heldKeys:new Set(),document:{hidden:false},editing:()=>false,$:()=>({open:false}),mode:"ai",planTimer:1,planPending:false,model:{canUseAI:true,configured:true,quotaReached:false},lastPlanAttempt:0,Date:{now:()=>now},worldEpoch:1,autoGeneration:1,rev:0,playerRev:0,worldMode:"public",setControls:()=>{},show:()=>{},getState:async()=>{},renderUI:()=>{},stopPlanTimer:()=>{},fetch:async()=>{calls++;return {ok:true,json:async()=>calls===1?{skipped:"shared clock",retryAfterMs:74000}:{usage:{total:2500,input:2000,output:500},planReady:true}}}});
 vm.runInContext(part,ctx);await vm.runInContext("autoPlanTick()",ctx);assert.equal(calls,1);
 now+=73999;await vm.runInContext("autoPlanTick()",ctx);assert.equal(calls,1);
 now++;await vm.runInContext("autoPlanTick()",ctx);assert.equal(calls,2);
 now+=119999;await vm.runInContext("autoPlanTick()",ctx);assert.equal(calls,2);
 now++;await vm.runInContext("autoPlanTick()",ctx);assert.equal(calls,3);
});

function itineraryFixture(){
 const w=initialWorld(),n=w.npcs[0];w.npcs=[n];w.minute=720;
 Object.assign(n,{x:5,y:7,location:"library",action:"read",energy:80});
 const d={id:n.id,destination:"library",action:"read",goal:"查阅故事",say:"先准备资料",next:{destination:"cafe",action:"socialize",goal:"分享阅读心得"}};
 return {w,n,d};
}
test("AI two-stop itinerary waits one real activity tick, moves legally, records only actual arrivals and stops repeating",()=>{
 const {w,n,d}=itineraryFixture(),now=Date.now();
 installLifePlan(w,{decisions:[d]},"mock",now);let a=w.lifePlan.agendas[0];assert.equal(a.stage,"first");
 assert.equal(w.events.filter(e=>e.eventType==="aiAgendaMilestone").length,0);
 advanceLife(w,now);assert.equal(a.stage,"stay");assert.ok(a.firstEventId);assert.equal(n.location,"library");assert.equal(n.action,"read");
 const first=w.events.find(e=>e.id===a.firstEventId);assert.equal(first.placeId,"library");assert.equal(first.agendaStage,"first");
 advanceLife(w,now+7000);assert.equal(a.stage,"second");assert.equal(n.location,"library");assert.equal(a.secondEventId,undefined);
 const pos={x:n.x,y:n.y};advanceLife(w,now+14000);assert.equal(n.destination,"cafe");assert.ok(pathTo(pos,n).length<=5);assert.equal(a.secondEventId,undefined);
 w.lifePlan=JSON.parse(JSON.stringify(w.lifePlan));a=w.lifePlan.agendas[0];
 for(let i=3;i<14&&a.stage!=="done";i++){const start={x:n.x,y:n.y};advanceLife(w,now+i*7000);assert.ok(pathTo(start,n).length<=5)}
 assert.equal(a.stage,"done");assert.equal(n.location,"cafe");assert.equal(n.action,"socialize");
 const second=w.events.find(e=>e.id===a.secondEventId);assert.equal(second.placeId,"cafe");assert.deepEqual(second.evidenceIds,[first.id]);assert.equal(second.agendaStage,"second");
 assert.ok(n.memory.some(m=>m.eventId===first.id));assert.ok(n.memory.some(m=>m.eventId===second.id&&m.type==="agenda"&&m.evidenceIds.includes(first.id)&&m.evidenceSnapshots[0].eventId===first.id));
 for(let i=14;i<18;i++)advanceLife(w,now+i*7000);
 assert.equal(w.events.filter(e=>e.eventType==="aiAgendaMilestone").length,2);
 assert.equal(w.events.filter(e=>e.text.includes("先准备资料")).length,1);assert.equal(w.lastDecision.source,"rule");
});
test("AI itinerary rejects invalid or implausible next stops and respects expiry, weather and low energy",()=>{
 const bad=[
  d=>{d.next.destination="external"},d=>{d.next.destination="library"},d=>{d.next.action="teleport"},
  d=>{d.next.action="rest"},d=>{d.next.goal=""},d=>{d.next.id="cheng"},d=>{d.next.destination="observatory"}
 ];
 for(const change of bad){const {w,d}=itineraryFixture();change(d);installLifePlan(w,{decisions:[d]},"mock");assert.equal(w.lifePlan.agendas.length,0,change.toString());}
 const now=Date.now(),f=itineraryFixture();installLifePlan(f.w,{decisions:[f.d]},"mock",now);advanceLife(f.w,now);f.n.energy=20;advanceLife(f.w,now+7000);
 assert.equal(f.w.lifePlan.agendas[0].stage,"cancelled");assert.equal(f.n.action,"rest");assert.equal(f.w.events.filter(e=>e.eventType==="aiAgendaMilestone").length,1);
 const wet=itineraryFixture();wet.d.next={destination:"plaza",action:"wander",goal:"散步"};installLifePlan(wet.w,{decisions:[wet.d]},"mock",now);advanceLife(wet.w,now);advanceLife(wet.w,now+7000);wet.w.minute+=1440;advanceLife(wet.w,now+14000);
 assert.equal(wet.w.lifePlan.agendas[0].stage,"cancelled");assert.equal(wet.w.events.filter(e=>e.eventType==="aiAgendaMilestone").length,1);
 const expired=itineraryFixture();installLifePlan(expired.w,{decisions:[expired.d]},"mock",now);advanceLife(expired.w,now+135001);assert.equal(expired.w.events.filter(e=>e.eventType==="aiAgendaMilestone").length,0);
});
test("AI optional itineraries are capped at two per batch, preserve legacy single steps and are replaced safely by new plans",()=>{
 const w=initialWorld();w.minute=720;
 const decisions=w.npcs.map(n=>({id:n.id,destination:n.home,action:"read",goal:"读资料",next:{destination:n.home==="library"?"cafe":"library",action:"wander",goal:"休闲"}}));
 installLifePlan(w,{decisions},"mock");assert.equal(w.lifePlan.decisions.length,10);assert.equal(w.lifePlan.agendas.length,2);
 const f=itineraryFixture(),now=Date.now();installLifePlan(f.w,{decisions:[f.d]},"mock",now);advanceLife(f.w,now);
 installLifePlan(f.w,{decisions:[{id:f.n.id,destination:"library",action:"read",goal:"新计划"}]},"mock-new",now+7000);
 assert.equal(f.w.lifePlan.agendas.length,0);advanceLife(f.w,now+7000);
 assert.equal(f.w.events.filter(e=>e.eventType==="aiAgendaMilestone").length,1);assert.equal(f.n.goal,"新计划");
});
test("public AI two-stop itinerary uses existing single call, shared state and no personal changes",async()=>{
 const {db,call}=cadenceFixture(),orig=globalThis.fetch;let calls=0;
 try {
  const s=(await call("/api/state?world=public","owner")).j;const guest=(await call("/api/state?world=public","guest")).j;
  const {w,d}=itineraryFixture();delete w.player;delete w.quest;for(const n of w.npcs)delete n.relationships.player;
  await db.prepare("UPDATE public_worlds SET state_json=? WHERE id=1").bind(JSON.stringify(w)).run();
  globalThis.fetch=async(_,options)=>{calls++;const request=JSON.parse(options.body);assert.equal(request.max_tokens,1000);assert.equal(request.enable_thinking,false);
   return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({decisions:[d]})}}],usage:{total_tokens:1200}}),{status:200})};
  const plan=await call("/api/action","owner",{world:"public",type:"aiPlan",revision:s.revision});assert.equal(plan.status,200);assert.equal(plan.j.planReady,true);assert.equal(calls,1);
  const tick=await call("/api/action","guest",{world:"public",type:"ruleStep",revision:plan.j.revision});assert.equal(tick.status,200);
  const p=(await call("/api/state?world=public","owner")).j;assert.deepEqual(p.world.lifePlan.agendas,tick.j.world.lifePlan.agendas);assert.equal(p.world.lifePlan.agendas[0].stage,"stay");
  assert.equal(p.world.player.coins,s.world.player.coins);assert.equal(tick.j.world.player.coins,guest.world.player.coins);assert.equal(tick.j.model.globalUsed,1);assert.equal(calls,1);
 }finally{globalThis.fetch=orig}
});

test("AI commission locks one next-day template, preserves today's accepted request and opens at midnight through free ticks",()=>{
 const w=initialWorld(),now=Date.now(),d=dailyView(w);
 dailyAction(w,{operation:"accept",day:d.day,id:d.id});
 const original=structuredClone(w.player.dailyRequest),plan=(commission)=>installLifePlan(w,{decisions:rulesDecisions(w),commission},"mock",now);
 plan({day:1,id:"library-bread",reward:999,quantity:25,item:"fruitBasket"});
 assert.deepEqual(w.player.dailyRequest,original);assert.equal(dailyView(w).id,"bakery-berries");assert.equal(dailyView(w).status,"accepted");
 const e=w.events.find(e=>e.eventType==="aiCommissionPlanned");assert.ok(e);assert.equal(e.requestDay,1);assert.equal(w.aiDailyRequests[0].id,"library-bread");
 assert.match(ruleReply(w,w.npcs[0],"明天有什么委托？").reply,/读书会点心/);
 assert.deepEqual(ruleReply(w,w.npcs[0],"明天有什么委托？").evidenceIds,[e.id]);
 plan({day:1,id:"cafe-sunroot"});assert.equal(w.aiDailyRequests[0].id,"library-bread");assert.equal(w.events.filter(e=>e.eventType==="aiCommissionPlanned").length,1);
 assert.throws(()=>dailyAction(w,{operation:"accept",day:1,id:"library-bread"}),/到期/);
 w.minute=1410;advanceLife(w,now+135001);const open=w.events.find(e=>e.eventType==="aiCommissionOpened");assert.equal(w.minute,1440);assert.equal(open.requestId,"library-bread");assert.deepEqual(open.evidenceIds,[e.id]);
 const today=dailyView(w);assert.equal(today.id,"library-bread");assert.equal(today.origin,"ai");assert.equal(today.status,"available");assert.equal(today.reward,6);assert.equal(today.item,"honeyBread");assert.equal(today.planningEventId,e.id);
 assert.throws(()=>dailyAction(w,{operation:"deliver",day:d.day,id:d.id}),/到期/);
 dailyAction(w,{operation:"accept",day:today.day,id:today.id});assert.equal(w.player.coins,30);
 const bai=w.npcs.find(n=>n.id==="bai");movePlayer(w,bai);assert.throws(()=>dailyAction(w,{operation:"deliver",day:today.day,id:today.id}),/背包/);
 movePlayer(w,{x:28,y:15});economyAction(w,{operation:"buy",item:"honeyBread"});movePlayer(w,bai);
 dailyAction(w,{operation:"deliver",day:today.day,id:today.id,reward:999,relation:999});assert.equal(w.player.coins,33);assert.equal(bai.relationships.player,4);assert.equal(w.player.inventory.honeyBread,undefined);assert.equal(dailyView(w).status,"complete");
 const memory=bai.memory.find(m=>m.type==="daily");assert.equal(memory.requestId,today.id);assert.deepEqual(memory.evidenceIds,[e.id]);assert.deepEqual(ruleReply(w,bai,"你还记得我交付的读书会点心委托吗？").evidenceIds,[memory.eventId]);
 assert.throws(()=>dailyAction(w,{operation:"deliver",day:today.day,id:today.id}),/先接取/);
 w.minute=2870;advanceLife(w,now+135001);assert.equal(dailyView(w).id,"orchard-tart");assert.equal(dailyView(w).origin,"rule");assert.equal(w.aiDailyRequests.length,0);
});
test("invalid AI commission proposals cannot mutate board, reward, day, personal state or produce fake events",()=>{
 const w=initialWorld();
 for(const commission of [{day:0,id:"library-bread"},{day:2,id:"library-bread"},{day:"1",id:"library-bread"},{day:1,id:"__proto__"},{day:1,id:"weapon"},{day:1,npc:"bai",item:"honeyBread"}]){
  installLifePlan(w,{decisions:rulesDecisions(w),commission},"mock");
  assert.equal(w.aiDailyRequests,undefined);assert.equal(w.events.filter(e=>e.eventType==="aiCommissionPlanned").length,0);
  assert.equal(dailyView(w).id,"bakery-berries");assert.equal(w.player.coins,30);
 }
 w.npcs=w.npcs.filter(n=>n.id!=="bai");installLifePlan(w,{decisions:rulesDecisions(w),commission:{day:1,id:"library-bread"}},"mock");
 assert.equal(w.aiDailyRequests,undefined);
});
test("public AI commission planning is one batch for all visitors, next-day activation is shared and rewards remain personal",async()=>{
 const {db,call}=cadenceFixture(),orig=globalThis.fetch,body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});let calls=0;
 try{
  let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
  const w=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);w.minute=1410;
  await db.prepare("UPDATE public_worlds SET state_json=? WHERE id=1").bind(JSON.stringify(w)).run();
  globalThis.fetch=async(_,opts)=>{calls++;const request=JSON.parse(opts.body),ctx=JSON.parse(request.messages[1].content);assert.equal(ctx.commissionOptions.day,1);assert.ok(ctx.commissionOptions.available.some(x=>x.id==="library-bread"));assert.equal(request.max_tokens,1000);
   return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({decisions:rulesDecisions(w),commission:{day:1,id:"library-bread"}})}}],usage:{total_tokens:500}}),{status:200})};
  const plan=await call("/api/action","owner",body(a,"aiPlan"));assert.equal(plan.status,200);assert.equal(calls,1);assert.equal(plan.j.world.aiDailyRequests[0].id,"library-bread");
  b=(await call("/api/state?world=public","guest")).j;assert.deepEqual(b.world.aiDailyRequests,plan.j.world.aiDailyRequests);assert.equal(dailyView(b.world).id,"bakery-berries");
  const tick=await call("/api/action","guest",body(b,"ruleStep"));assert.equal(tick.status,200);assert.equal(dailyView(tick.j.world).id,"library-bread");assert.equal(tick.j.model.globalUsed,1);
  a=(await call("/api/state?world=public","owner")).j;b=tick.j;assert.deepEqual(a.world.aiDailyRequests,b.world.aiDailyRequests);
  const action=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
  const accept={operation:"accept",day:1,id:"library-bread"},deliver={...accept,operation:"deliver"};
  a=await action("owner",a,"daily",accept);a=await action("owner",a,"move",{x:28,y:15});a=await action("owner",a,"economy",{operation:"buy",item:"honeyBread"});
  const bai=a.world.npcs.find(n=>n.id==="bai");a=await action("owner",a,"move",{x:bai.x,y:bai.y});
  const same=body(a,"daily",deliver),rs=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
  a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
  assert.equal(dailyView(a.world).status,"complete");assert.equal(dailyView(b.world).status,"available");assert.equal(a.world.player.coins,33);assert.equal(b.world.player.coins,30);
  assert.ok(a.world.npcs.find(n=>n.id==="bai").memory.some(m=>m.type==="daily"&&m.requestId==="library-bread"));
  assert.ok(!b.world.npcs.find(n=>n.id==="bai").memory.some(m=>m.type==="daily"&&m.requestId==="library-bread"));
  assert.equal(dailyView((await call("/api/state","owner")).j.world).id,"bakery-berries");assert.equal(calls,1);assert.equal(a.model.globalUsed,1);
 }finally{globalThis.fetch=orig}
});
test("delayed model commission cannot overwrite a board after midnight or invent a new unrequested proposal date",async()=>{
 const {db,call}=cadenceFixture(),orig=globalThis.fetch,p=delayedProvider();
 try{
  const s=(await call("/api/state?world=public","owner")).j;
  const w=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);w.minute=1410;
  await db.prepare("UPDATE public_worlds SET state_json=? WHERE id=1").bind(JSON.stringify(w)).run();
  globalThis.fetch=p.fetch;const pending=call("/api/action","owner",{type:"aiPlan",world:"public",revision:s.revision});await p.started;
  const tick=await call("/api/action","guest",{type:"ruleStep",world:"public",revision:s.revision});assert.equal(tick.j.world.minute,1440);
  p.finish(new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({decisions:rulesDecisions(w),commission:{day:2,id:"library-bread"}})}}],usage:{total_tokens:500}}),{status:200}));
  const done=await pending;assert.equal(done.status,200);assert.equal(done.j.world.aiDailyRequests,undefined);assert.equal(dailyView(done.j.world).id,"kitchen-fish");
  assert.equal(done.j.world.events.filter(e=>e.eventType==="aiCommissionPlanned").length,0);assert.equal(done.j.model.globalUsed,1);
 }finally{globalThis.fetch=orig}
});

test("new artist and mail carrier have distinct reachable jobs, weather shelter, relationships and real schedules",()=>{
 const w=initialWorld(),hui=w.npcs.find(n=>n.id==="hui"),post=w.npcs.find(n=>n.id==="post");
 assert.equal(hui.name,"绘溪");assert.equal(post.name,"小邮");assert.notEqual(hui.color,post.color);assert.notEqual(hui.home,post.home);
 const visited={hui:new Set(),post:new Set()},work={hui:new Set(),post:new Set()};
 for(let i=0;i<48;i++){const prev=w.npcs.map(n=>({id:n.id,x:n.x,y:n.y}));advance(w,rulesDecisions(w),"rule");
  for(const n of [hui,post]){assert.ok(pathTo(prev.find(p=>p.id===n.id),n).length<=5);if(!n.destination){visited[n.id].add(n.location);if(n.action==="work")work[n.id].add(n.location)}}
 }
 assert.ok(visited.hui.has("orchard"));assert.ok(visited.hui.has("market"));assert.ok(work.hui.has("atelier"));
 assert.ok(work.post.has("library"));assert.ok(work.post.has("bakery"));assert.ok(work.post.has("postoffice"));
 w.minute=1440+14*60;const wet=rulesDecisions(w).find(d=>d.id==="hui");assert.equal(wet.destination,"atelier");assert.match(wet.goal,/雨天/);
 w.minute=1440+11*60;const mail=rulesDecisions(w).find(d=>d.id==="post");assert.equal(mail.destination,"cafe");
 w.minute=1440+19*60;assert.equal(rulesDecisions(w).find(d=>d.id==="post").destination,"library");
 w.minute=21*1440+19*60;assert.match(rulesDecisions(w).find(d=>d.id==="post").goal,/雪天/);
 const sim=initialWorld();for(let i=0;i<144;i++)advanceLife(sim);
 const net=relationshipView(sim);assert.equal(net.nodes.length,10);assert.equal(net.possible,45);assert.ok(net.edges.some(e=>[e.a,e.b].includes("hui")));assert.ok(net.edges.some(e=>[e.a,e.b].includes("post")));
});
test("schema 2 private migration preserves active plans, player details, existing custom names and lease under concurrent reads",async()=>{
 const {db,call}=cadenceFixture(),w=initialWorld();w.schema=2;w.npcs=w.npcs.slice(0,8);w.player.coins=81;w.quest.status="complete";
 w.player.story={id:"moonflower-journal",status:"pressed",acceptedAt:12,pressedAt:18};w.player.inventory={honeyBread:3,moonflower:1};
 for(const name of ["绘溪","自定义二","自定义三"])createNPC(w,{name,personality:"原来的居民"});
 const now=Date.now();installLifePlan(w,{decisions:rulesDecisions(w)},"mock",now);const old=structuredClone(w);
 await db.prepare("INSERT INTO towns(user_id,revision,state_json,updated_at,last_step_ms,last_plan_ms,lease_until_ms,lease_token) VALUES(?,7,?,?,?,?,?,?)").bind("owner",JSON.stringify(w),"old",123,456,now+40000,"active-lease").run();
 const [a,b]=await Promise.all([call("/api/state","owner"),call("/api/state","owner")]);
 for(const r of [a,b]){assert.equal(r.status,200);assert.equal(r.j.revision,8);assert.equal(r.j.world.schema,3);assert.equal(r.j.world.npcs.length,13);
  assert.deepEqual(r.j.world.npcs.slice(0,11),old.npcs);assert.deepEqual(r.j.world.player,old.player);assert.deepEqual(r.j.world.quest,old.quest);assert.deepEqual(r.j.world.lifePlan,old.lifePlan);
  assert.equal(r.j.world.minute,old.minute);assert.equal(r.j.world.turn,old.turn);assert.equal(new Set(r.j.world.npcs.map(n=>n.name)).size,13);assert.match(r.j.world.npcs.find(n=>n.id==="hui").name,/绘溪（/);
 }
 const row=await db.prepare("SELECT revision,last_step_ms,last_plan_ms,lease_until_ms,lease_token,state_json FROM towns WHERE user_id=?").bind("owner").first();
 assert.deepEqual([row.revision,row.last_step_ms,row.last_plan_ms,row.lease_until_ms,row.lease_token],[8,123,456,now+40000,"active-lease"]);
 const stored=JSON.parse(row.state_json);assert.equal(stored.events.filter(e=>e.text.includes("搬进了小镇")&&e.text.includes("小邮")).length,1);assert.equal(stored.player.coins,81);
 advanceLife(stored,now+7000);assert.equal(stored.lastDecision.fallbackCount,2);assert.equal(stored.npcs.length,13);
});
test("schema 2 public migration is atomic, retains public plans and real player separation, adds no private fields",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j;await call("/api/state?world=public","guest");
 const w=initialWorld();w.schema=2;w.npcs=w.npcs.slice(0,8);w.minute=930;w.turn=15;
 createNPC(w,{name:"小邮",personality:"旧的自定义角色"});
 delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 const now=Date.now();installLifePlan(w,{decisions:rulesDecisions(w),commission:{day:1,id:"library-bread"}},"mock",now);
 const previous=structuredClone(w);await db.prepare("UPDATE public_worlds SET revision=9,state_json=?,last_step_ms=?,last_plan_ms=?,lease_until_ms=?,lease_token=? WHERE id=1").bind(JSON.stringify(w),123,456,now+40000,"shared-lease").run();
 const owner=JSON.parse((await db.prepare("SELECT state_json FROM public_players WHERE user_id=?").bind("owner").first()).state_json);owner.player.coins=59;owner.npcDetails.bai={relationship:13,chat:[],memory:[]};await db.prepare("UPDATE public_players SET state_json=? WHERE user_id=?").bind(JSON.stringify(owner),"owner").run();
 const [x,y]=await Promise.all([call("/api/state?world=public","owner"),call("/api/state?world=public","guest")]);assert.equal(x.status,200);assert.equal(y.status,200);
 assert.equal(x.j.revision,10);assert.equal(y.j.revision,10);assert.equal(x.j.world.npcs.length,11);assert.deepEqual(x.j.world.lifePlan,previous.lifePlan);assert.deepEqual(x.j.world.aiDailyRequests,previous.aiDailyRequests);assert.equal(x.j.world.player.coins,59);assert.equal(y.j.world.player.coins,30);
 assert.equal(x.j.world.npcs.find(n=>n.id==="bai").relationships.player,13);assert.equal(y.j.world.npcs.find(n=>n.id==="bai").relationships.player,0);
 assert.deepEqual(x.j.world.relationshipNetwork,y.j.world.relationshipNetwork);assert.equal(x.j.model.globalUsed,0);
 const row=await db.prepare("SELECT revision,last_step_ms,last_plan_ms,lease_until_ms,lease_token,state_json FROM public_worlds WHERE id=1").bind().first(),stored=JSON.parse(row.state_json);
 assert.deepEqual([row.revision,row.last_step_ms,row.last_plan_ms,row.lease_until_ms,row.lease_token],[10,123,456,now+40000,"shared-lease"]);
 assert.equal(stored.player,undefined);assert.equal(stored.quest,undefined);assert.deepEqual(stored.npcs.slice(0,9),previous.npcs);
 assert.ok(stored.npcs.every(n=>!Object.hasOwn(n.relationships,"player")&&n.chat.length===0));assert.match(stored.npcs.find(n=>n.id==="post").name,/小邮（/);
 assert.equal(stored.events.filter(e=>e.text.includes("搬进了小镇")&&e.text.includes("绘溪")).length,1);
 const next=await call("/api/state?world=public","owner");assert.equal(next.j.revision,10);assert.equal(next.j.world.npcs.length,11);
});
test("ten defaults plus three custom residents retain all gift discovery and stay within one paid model batch",async()=>{
 const {db,call}=cadenceFixture(),origin=globalThis.fetch;let calls=0;
 try{
  const w=initialWorld();for(let i=0;i<3;i++)createNPC(w,{name:"友邻"+i,personality:"热爱小镇"});
  w.player.inventory.honeyBread=13;for(const n of w.npcs){movePlayer(w,n);economyAction(w,{operation:"gift",item:"honeyBread",npc:n.id});}
  assert.equal(w.player.collection.gifted.length,13);assert.equal(collectionView(w).badges.find(b=>b.id==="friend").earned,true);assert.throws(()=>createNPC(w,{name:"超额",personality:"新居民"}));
  await db.prepare("INSERT INTO towns(user_id,revision,state_json,updated_at) VALUES(?,0,?,?)").bind("owner",JSON.stringify(w),"now").run();
  globalThis.fetch=async(_,req)=>{calls++;const parsed=JSON.parse(req.body),ctx=JSON.parse(parsed.messages[1].content);assert.equal(ctx.residents.length,13);assert.equal(parsed.max_tokens,1000);assert.ok(ctx.commissionOptions.available.some(r=>r.id==="artist-flower"));assert.ok(ctx.commissionOptions.available.some(r=>r.id==="post-bread"));return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({decisions:rulesDecisions(w).slice(0,8)})}}],usage:{total_tokens:750}}),{status:200})};
  const r=await call("/api/action","owner",{type:"aiStep",revision:0});assert.equal(r.status,200);assert.equal(r.j.fallbackCount,5);assert.equal(calls,1);assert.equal(r.j.world.npcs.length,13);assert.equal(r.j.model.used,1);
 }finally{globalThis.fetch=origin}
});

test("68x42 map retains the exact old interior collision map, all 23 destinations, and five bridges",()=>{
 const ctx=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8")+"\nthis.map=MAP_CONFIG;this.pass=mapPassable;this.route=mapRoute;",ctx);
 assert.equal(ctx.map.width,68);assert.equal(ctx.map.height,42);assert.equal(Object.keys(ctx.map.places).length,23);assert.deepEqual(Array.from(ctx.map.bridges),[11,27,41,53,62]);
 const oldBlocked=[[2,2,8,5],[16,2,22,5],[2,11,7,13],[10,15,14,15],[26,3,32,6],[34,3,38,6],[25,11,31,13],[30,24,35,27],[1,21,10,22],[14,21,26,22],[30,21,38,22]];
 for(let y=1;y<=28;y++)for(let x=1;x<=38;x++){
  const expected=!oldBlocked.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d);
  assert.equal(ctx.pass(x,y),expected,"old tile "+x+","+y);
 }
 const origin={x:12,y:12},queue=[origin],seen=new Set(["12,12"]);
 for(let i=0;i<queue.length;i++){const a=queue[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=a.x+dx,y=a.y+dy,k=x+","+y;if(ctx.pass(x,y)&&!seen.has(k)){seen.add(k);queue.push({x,y})}}}
 for(let y=1;y<=40;y++)for(let x=1;x<=66;x++)if(ctx.pass(x,y))assert.ok(seen.has(x+","+y),"unreachable tile "+x+","+y);
 for(const [id,p] of Object.entries(ctx.map.places)){assert.ok(ctx.pass(p.x,p.y),id);assert.ok(ctx.route(origin,p)?.length,id)}
 for(let x=1;x<=66;x++)for(const y of [21,22])assert.equal(ctx.pass(x,y),[11,27,41,53,62].some(a=>x>=a&&x<=a+2));
 for(const b of ctx.map.buildings)for(let y=b[1];y<b[1]+b[3];y++)for(let x=b[0];x<b[0]+b[2];x++)assert.equal(ctx.pass(x,y),false);
 const route=ctx.route(ctx.map.places.postoffice,ctx.map.places.meadow);
 assert.ok(route.some(p=>p.y===21&&p.x>=41&&p.x<=43));assert.ok(route.every(p=>ctx.pass(p.x,p.y)));
});
test("new dedicated districts support actual server movement and persisted explorer coordinates without model use",async()=>{
 const {call}=cadenceFixture();
 let a=(await call("/api/state?world=public","owner")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 for(const target of [{x:44,y:8},{x:43,y:16},{x:43,y:31},{x:11,y:34}]){
  const r=await call("/api/action","owner",body(a,"move",target));assert.equal(r.status,200);assert.deepEqual({x:r.j.world.player.x,y:r.j.world.player.y},target);assert.ok(r.j.path.length);
  a=r.j;const again=(await call("/api/state?world=public","owner")).j;assert.deepEqual({x:again.world.player.x,y:again.world.player.y},target);assert.equal(again.model.globalUsed,0);
 }
 const invalid=await call("/api/action","owner",body(a,"move",{x:45,y:21}));assert.equal(invalid.status,400);
 const guest=(await call("/api/state?world=public","guest")).j;assert.deepEqual({x:guest.world.player.x,y:guest.world.player.y},{x:12,y:12});assert.equal(guest.model.globalUsed,0);
});
test("new places are valid AI itinerary and meeting destinations while wet outdoor meadow still cancels",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="hui");w.minute=720;w.npcs=[n];Object.assign(n,{x:44,y:8,location:"atelier",action:"read",energy:100});
 const d={id:n.id,destination:"atelier",action:"read",goal:"准备画稿",next:{destination:"postoffice",action:"socialize",goal:"交流画稿"}},now=Date.now();
 installLifePlan(w,{decisions:[d]},"mock",now);assert.equal(w.lifePlan.agendas.length,1);advanceLife(w,now);advanceLife(w,now+7000);
 for(let i=2;i<12&&w.lifePlan.agendas[0].stage!=="done";i++)advanceLife(w,now+i*7000);
 assert.equal(w.lifePlan.agendas[0].stage,"done");assert.equal(n.location,"postoffice");
 w.minute=1440+720;Object.assign(n,{x:43,y:16,location:"postoffice",action:"work",energy:100});
 const next={id:n.id,destination:"postoffice",action:"read",goal:"读资料",next:{destination:"meadow",action:"wander",goal:"花田散步"}};
 installLifePlan(w,{decisions:[next]},"mock",now);assert.equal(w.lifePlan.agendas.length,1);advanceLife(w,now);advanceLife(w,now+7000);advanceLife(w,now+14000);assert.equal(w.lifePlan.agendas[0].stage,"cancelled");assert.notEqual(n.destination,"meadow");
});
test("AI social invitations can actually reach a new district, while rain blocks optional meadow meetings",()=>{
 const w=initialWorld();w.minute=720;w.npcs=w.npcs.slice(0,2);const [a,b]=w.npcs;Object.assign(a,{x:44,y:8,location:"atelier",energy:85,action:"wander"});Object.assign(b,{x:40,y:8,location:"atelier",energy:85,action:"wander"});
 const decisions=w.npcs.map(n=>({id:n.id,destination:"atelier",action:"socialize",goal:"聊画"}));
 installLifePlan(w,{decisions,meeting:{ids:["bai","cheng"],destination:"atelier",topic:"ideas"}},"mock");advanceLife(w);
 const intent=w.events.find(e=>e.eventType==="aiMeetingIntent");assert.ok(intent);assert.equal(w.conversation.location,"atelier");assert.equal(w.conversation.meetingEventId,intent.id);
 const wet=initialWorld();wet.minute=1440+720;wet.npcs=wet.npcs.slice(0,2);for(const [i,n] of wet.npcs.entries())Object.assign(n,{x:43,y:31-i,location:"meadow",energy:85,action:"wander"});
 installLifePlan(wet,{decisions:wet.npcs.map(n=>({id:n.id,destination:"meadow",action:"socialize",goal:"散步"})),meeting:{ids:["bai","cheng"],destination:"meadow",topic:"ideas"}},"mock");advanceLife(wet);
 assert.ok(!wet.events.some(e=>e.eventType==="aiMeetingIntent"));
});

test("travel passport starts empty, requires real nearby walkable position and records only one actual stamp",()=>{
 const w=initialWorld(),v=explorationView(w);
 assert.equal(v.count,0);assert.equal(v.total,23);assert.deepEqual(v.areas.map(a=>a.total),[6,6,5,2,2,2]);assert.equal(v.completedAreas,0);
 const old=structuredClone(w.player),seq=w.seq;
 for(const place of ["__proto__","constructor","outside",12,undefined])assert.throws(()=>explorationAction(w,{place}));
 assert.throws(()=>explorationAction(w,{place:"atelier",x:44,y:8,player:{x:44,y:8}}),/3 格内/);
 movePlayer(w,{x:12,y:14});assert.equal(landmarkNear(w.player,"pond"),false);assert.throws(()=>explorationAction(w,{place:"pond"}),/可通行路线/);
 assert.equal(w.seq,seq);assert.equal(w.player.exploration,undefined);assert.equal(w.player.coins,old.coins);
 movePlayer(w,{x:12,y:12});assert.equal(landmarkNear(w.player,"plaza"),true);
 assert.match(explorationAction(w,{place:"plaza",at:999,eventId:999,reward:1000}),/1\/23/);
 const [stamp]=w.player.exploration,e=w.events.find(e=>e.id===stamp.eventId);
 assert.equal(stamp.id,"plaza");assert.equal(stamp.at,w.minute);assert.equal(e.eventType,"landmarkVisited");assert.equal(e.placeId,"plaza");
 const count=w.events.length;assert.match(explorationAction(w,{place:"plaza"}),/已经收集/);assert.equal(w.events.length,count);assert.equal(explorationView(w).count,1);
 assert.equal(w.player.coins,30);assert.deepEqual(w.player.inventory,{});assert.equal(w.quest.status,"available");
});
test("all 23 landmark stamps and area milestones persist through save reload and recent event rotation",()=>{
 const w=initialWorld(),v=explorationView(w);const ctx=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8")+"\nthis.places=MAP_CONFIG.places;",ctx);
 const seen=new Set();for(const area of v.areas){
  for(const place of area.places){
   assert.ok(!seen.has(place));seen.add(place);const p=ctx.places[place];movePlayer(w,p);explorationAction(w,{place});
  }
 }
 assert.equal(seen.size,23);const completed=explorationView(w);
 assert.equal(completed.count,23);assert.equal(completed.completedAreas,6);assert.equal(completed.complete,true);assert.equal(w.player.coins,30);
 const history=structuredClone(w.player.exploration);assert.equal(new Set(history.map(x=>x.eventId)).size,23);
 for(let i=0;i<120;i++)advance(w,rulesDecisions(w),"rule");
 assert.ok(!w.events.some(e=>e.id===history[0].eventId));
 const reloaded=JSON.parse(JSON.stringify(w));assert.deepEqual(explorationView(reloaded).history,history);assert.equal(explorationView(reloaded).complete,true);
 assert.equal(collectionView(reloaded).earned,0);assert.equal(reloaded.player.inventory.honeyBread,undefined);
});
test("invalid legacy travel records never invent discoveries or remove already valid stamps",()=>{
 const w=initialWorld();
 w.player.exploration=[{id:"plaza",at:480,eventId:5},{id:"plaza",at:600,eventId:6},{id:"unknown",at:0,eventId:7},{id:"library",at:-1,eventId:4},{id:"cafe",at:0,eventId:"8"},null];
 const view=explorationView(w);assert.equal(view.count,1);assert.deepEqual(view.history,[{id:"plaza",at:480,eventId:5}]);
 movePlayer(w,{x:5,y:7});explorationAction(w,{place:"library",at:0,eventId:99});assert.equal(explorationView(w).count,2);assert.deepEqual(w.player.exploration[0],{id:"plaza",at:480,eventId:5});assert.equal(w.player.exploration[1].at,480);
});
test("public passport remains personal, resists duplicate concurrent requests and does not touch shared NPCs or quotas",async()=>{
 const {db,call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 assert.equal(explorationView(a.world).count,0);assert.equal(explorationView(b.world).count,0);
 const rawBefore=(await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first());
 assert.equal((await call("/api/action","owner",body(a,"explore",{place:"atelier"}))).status,400);
 a=(await call("/api/action","owner",body(a,"move",{x:44,y:8}))).j;
 const same=body(a,"explore",{place:"atelier"}),rs=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(explorationView(a.world).count,1);assert.equal(explorationView(b.world).count,0);
 assert.ok(a.world.events.some(e=>e.eventType==="landmarkVisited"&&e.id>=1000000000));assert.ok(!b.world.events.some(e=>e.eventType==="landmarkVisited"));
 assert.deepEqual(await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first(),rawBefore);
 assert.equal(a.world.player.coins,30);assert.equal(b.world.player.coins,30);assert.equal(a.model.globalUsed,0);
 assert.ok(b.world.visitors.every(v=>!("exploration" in v)));assert.equal(explorationView((await call("/api/state","owner")).j.world).count,0);
 const dup=await call("/api/action","owner",body(a,"explore",{place:"atelier"}));assert.equal(dup.status,200);assert.equal(explorationView(dup.j.world).count,1);assert.equal(dup.j.world.events.filter(e=>e.eventType==="landmarkVisited").length,1);
 b=(await call("/api/action","guest",body(b,"move",{x:43,y:31}))).j;b=(await call("/api/action","guest",body(b,"explore",{place:"meadow"}))).j;
 assert.equal(explorationView(b.world).count,1);assert.equal(explorationView(b.world).history[0].id,"meadow");assert.equal(explorationView((await call("/api/state?world=public","owner")).j.world).history[0].id,"atelier");
});
test("private passport independently persists without charge or public state disclosure",async()=>{
 const {call}=cadenceFixture();
 let a=(await call("/api/state","owner")).j;const r=await call("/api/action","owner",{type:"explore",place:"plaza",revision:a.revision});
 assert.equal(r.status,200);assert.equal(explorationView(r.j.world).count,1);assert.equal(r.j.model.used,0);
 const own=(await call("/api/state","owner")).j,other=(await call("/api/state","guest")).j;
 assert.deepEqual(explorationView(own.world).history,explorationView(r.j.world).history);assert.equal(explorationView(other.world).count,0);
 assert.equal(explorationView((await call("/api/state?world=public","owner")).j.world).count,0);
});

const mailLetter=(w,id)=>mailView(w).letters.find(l=>l.id===id);
test("fictional post office welcomes the player, requires actual collection, permits reading anywhere, and never pays twice",()=>{
 const w=initialWorld(),before=w.seq,view=mailView(w);assert.equal(view.ready,1);assert.equal(view.unread,0);assert.equal(view.read,0);assert.equal(view.total,8);
 assert.equal(mailLetter(w,"welcome-post").status,"ready");assert.equal(mailLetter(w,"welcome-post").text,undefined);assert.equal(mailLetter(w,"book-thanks").status,"locked");
 assert.throws(()=>townMailAction(w,{id:"welcome-post",operation:"collect",x:43,y:16}),/邮局/);
 assert.throws(()=>townMailAction(w,{id:"welcome-post",operation:"read"}),/先到/);
 assert.throws(()=>townMailAction(w,{id:"__proto__",operation:"collect"}),/未知/);
 movePlayer(w,{x:43,y:16});assert.throws(()=>townMailAction(w,{id:"book-thanks",operation:"collect",completed:true}),/没有解锁/);
 assert.equal(w.seq,before);assert.equal(w.player.mailbox,undefined);
 const receipt=townMailAction(w,{id:"welcome-post",operation:"collect",eventId:999,receivedAt:999,reward:999});assert.match(receipt,/已领取/);
 assert.equal(mailLetter(w,"welcome-post").status,"unread");assert.equal(mailLetter(w,"welcome-post").text,undefined);
 const collected=mailLetter(w,"welcome-post").record;const e=w.events.find(e=>e.id===collected.eventId);
 assert.equal(e.eventType,"townMailCollected");assert.equal(collected.receivedAt,w.minute);assert.equal(w.player.coins,30);
 assert.match(townMailAction(w,{id:"welcome-post",operation:"collect"}),/已经领取/);assert.equal(w.events.filter(e=>e.eventType==="townMailCollected").length,1);
 movePlayer(w,{x:12,y:10});townMailAction(w,{id:"welcome-post",operation:"read"});const read=mailLetter(w,"welcome-post");
 assert.equal(read.status,"read");assert.match(read.text,/我是小邮/);assert.equal(read.record.readAt,w.minute);
 assert.deepEqual(w.events.find(e=>e.id===read.record.readEventId).evidenceIds,[collected.eventId]);assert.match(townMailAction(w,{id:"welcome-post",operation:"read"}),/已经阅读/);
 assert.equal(w.events.filter(e=>e.eventType==="townMailRead").length,1);assert.equal(w.player.coins,30);assert.deepEqual(w.player.inventory,{});
 assert.match(ruleReply(w,w.npcs.find(n=>n.id==="post"),"我还有未读来信吗？").reply,/0 封未读/);
 const reloaded=JSON.parse(JSON.stringify(w));assert.deepEqual(mailView(reloaded),mailView(w));
});
test("resident letters unlock only on true personal quest and landmark milestones, with real evidence and no fabricated history",()=>{
 const w=initialWorld(),bai=w.npcs.find(n=>n.id==="bai"),cheng=w.npcs.find(n=>n.id==="cheng"),ye=w.npcs.find(n=>n.id==="ye");
 movePlayer(w,bai);questAction(w,"bai");assert.equal(mailLetter(w,"book-thanks").status,"locked");
 movePlayer(w,cheng);questAction(w,"cheng");const book=w.events.find(e=>e.eventType==="questCompleted");
 assert.equal(mailLetter(w,"book-thanks").status,"ready");assert.equal(mailLetter(w,"book-thanks").sourceEventId,book.id);
 w.player.inventory.moonflower=2;movePlayer(w,ye);economyAction(w,{operation:"gift",item:"moonflower",npc:"ye"});assert.equal(mailLetter(w,"moonflower-note").status,"locked");
 storyAction(w,{operation:"accept",id:"moonflower-journal"});storyAction(w,{operation:"press",id:"moonflower-journal"});assert.equal(mailLetter(w,"moonflower-note").status,"locked");
 storyAction(w,{operation:"finish",id:"moonflower-journal"});assert.equal(mailLetter(w,"moonflower-note").status,"ready");assert.equal(mailLetter(w,"moonflower-note").sourceEventId,w.player.story.completionEventId);
 movePlayer(w,{x:44,y:8});assert.equal(mailLetter(w,"atelier-note").status,"locked");explorationAction(w,{place:"atelier"});
 const stamp=w.player.exploration.find(r=>r.id==="atelier");assert.equal(mailLetter(w,"atelier-note").sourceEventId,stamp.eventId);
 movePlayer(w,{x:43,y:16});for(const l of mailView(w).letters.filter(l=>!l.friendship)){assert.equal(l.status,"ready");townMailAction(w,{id:l.id,operation:"collect"});}
 assert.equal(mailView(w).unread,4);const coins=w.player.coins;
 for(const l of mailView(w).letters.filter(l=>!l.friendship))townMailAction(w,{id:l.id,operation:"read"});
 assert.equal(mailView(w).read,4);assert.equal(w.player.coins,coins);assert.equal(mailLetter(w,"atelier-note").record.sourceEventId,stamp.eventId);
 assert.equal(mailLetter(w,"book-thanks").record.sourceEventId,book.id);
 for(let i=0;i<120;i++)advance(w,rulesDecisions(w),"rule");
 assert.equal(mailView(w).read,4);assert.equal(mailLetter(w,"book-thanks").record.sourceEventId,book.id);
 const old=initialWorld();old.quest.status="complete";assert.equal(mailLetter(old,"book-thanks").status,"ready");assert.equal(mailLetter(old,"book-thanks").sourceEventId,undefined);
});
test("friendship letters require both affinity and a retained actual favorite gift; all three are one-time private mail",()=>{
 const w=initialWorld(),specs=[["qing","qing-friend","windflower"],["mi","mi-friend","starberryTart"],["cheng","cheng-friend","starberryTea"]];
 for(const [npc,id,item] of specs){
  const n=w.npcs.find(n=>n.id===npc),view=()=>mailLetter(w,id),gift=()=>economyAction(w,{operation:"gift",item,npc});
  assert.equal(view().status,"locked");n.relationships.player=20;
  recordChat(w,n,{reply:"谢谢你的礼物！"},"我已经送了你很多礼物","rule");assert.equal(view().status,"locked");assert.equal(view().friendship.gifted,false);
  n.relationships.player=0;w.player.inventory[item]=1;movePlayer(w,n);gift();const e=w.events.at(-1);assert.equal(view().status,"locked");assert.equal(view().friendship.gifted,true);assert.equal(view().friendship.score,n.relationships.player);
  const before=w.player.coins;while(n.relationships.player<20)recordChat(w,n,{reply:"你好呀"},"你好","rule");
  assert.equal(view().status,"ready");assert.equal(view().sourceEventId,e.id);assert.ok(view().friendship.score>=20);assert.equal(view().text,undefined);
  w.player.inventory.honeyBread=6;for(let i=0;i<6;i++)economyAction(w,{operation:"gift",item:"honeyBread",npc});
  for(let i=0;i<50;i++)remember(n,{id:100000+i,at:w.minute+i,kind:"rule",text:"经过街道"});assert.equal(view().sourceEventId,e.id);assert.equal(view().status,"ready");assert.equal(w.player.coins,before);
  assert.throws(()=>townMailAction(w,{id,operation:"collect",gifted:true,affinity:100}),/邮局/);movePlayer(w,{x:43,y:16});townMailAction(w,{id,operation:"collect"});assert.equal(view().status,"unread");assert.deepEqual(w.events.find(x=>x.id===view().record.eventId).evidenceIds,[e.id]);
  townMailAction(w,{id,operation:"read"});assert.equal(view().status,"read");assert.match(view().text,/谢谢|收到/);assert.equal(view().record.sourceEventId,e.id);assert.match(townMailAction(w,{id,operation:"collect"}),/已经领取/);
 }
 assert.equal(mailView(w).read,3);assert.equal(w.player.coins,30);
 assert.deepEqual(mailView(JSON.parse(JSON.stringify(w))),mailView(w));
});
test("friendship moment is an actual one-time leisure conversation after read letter; no imaginary meeting or relocation",()=>{
 const w=initialWorld(),mi=w.npcs.find(n=>n.id==="mi"),view=()=>friendshipMomentView(w,mi),act=choice=>friendshipMomentAction(w,{npc:"mi",choice,eventId:999,place:"forest",affinity:100}),q="你还记得我们的甜点小聚吗？";
 assert.equal(view().unlocked,false);assert.throws(()=>act("taste"),/来信/);
 w.player.inventory.starberryTart=2;movePlayer(w,mi);economyAction(w,{operation:"gift",npc:mi.id,item:"starberryTart"});economyAction(w,{operation:"gift",npc:mi.id,item:"starberryTart"});
 movePlayer(w,{x:43,y:16});townMailAction(w,{id:"mi-friend",operation:"collect"});assert.equal(view().unlocked,false);townMailAction(w,{id:"mi-friend",operation:"read"});assert.equal(view().unlocked,true);
 recordChat(w,mi,{reply:"当然记得"},"还记得我们在森林小聚吗","rule");assert.deepEqual(retrieve(mi,q),[]);assert.match(ruleReply(w,mi,q).reply,/还没有/);
 movePlayer(w,mi);assert.throws(()=>act("taste"),/空闲/);assert.throws(()=>act("__proto__"),/未知/);
 for(let i=0;i<9;i++)advanceLife(w,i*7000);assert.equal(w.minute,750);assert.equal(mi.location,"market");assert.equal(view().free,true);
 movePlayer(w,{x:12,y:12});assert.equal(view().ready,false);assert.throws(()=>act("taste"),/身边/);movePlayer(w,mi);assert.equal(view().ready,true);
 const before={coins:w.player.coins,score:mi.relationships.player,pos:[mi.x,mi.y],action:mi.action,minute:w.minute,energy:mi.energy};
 assert.match(act("taste"),/好感 \+5/);const r=view().record,e=w.events.at(-1);assert.equal(e.eventType,"friendshipMoment");assert.equal(r.place,"market");assert.equal(navigationFixture().classifyLifeEvent(e,false).scope,"mine");assert.equal(navigationFixture().lifeEventSite(e).placeId,"market");assert.equal(r.eventId,e.id);assert.deepEqual(e.evidenceIds,[r.letterReadEventId]);assert.equal(mi.relationships.player,before.score+5);assert.equal(w.player.coins,before.coins);assert.deepEqual([mi.x,mi.y],before.pos);assert.equal(w.minute,before.minute);assert.equal(mi.action,before.action);assert.equal(mi.energy,before.energy);
 assert.throws(()=>act("color"),/已经记录/);assert.equal(mi.chat.at(-1).evidenceIds[0],r.eventId);assert.equal(retrieve(mi,q)[0].eventId,r.eventId);assert.deepEqual(ruleReply(w,mi,q).evidenceIds,[r.eventId]);assert.deepEqual(retrieve(mi,"还记得我们的花草小聚吗？"),[]);
 for(let i=0;i<60;i++)remember(mi,{id:10000+i,at:w.minute+i,kind:"rule",text:"日常街道"});assert.deepEqual(ruleReply(w,mi,q).evidenceIds,[r.eventId]);const reload=JSON.parse(JSON.stringify(w));assert.deepEqual(friendshipMomentView(reload,reload.npcs.find(n=>n.id==="mi")).record,r);
 const forged=structuredClone(w);forged.player.friendshipMoments.mi.letterReadEventId=999;assert.equal(friendshipMomentView(forged,forged.npcs.find(n=>n.id==="mi")).record,null);
});
test("live friendship guide shows only unread-completed exclusions, waiting reasons, legal routes and explicit movement",()=>{
 const w=initialWorld(),mi=w.npcs.find(n=>n.id==="mi"),rows=()=>friendshipOpportunityView(w),go=()=>friendshipApproach(w,{npc:"mi",x:1,y:1});
 assert.deepEqual(friendshipOpportunityView(null),[]);assert.deepEqual(rows(),[]);assert.throws(go,/尚未完成/);
 w.player.inventory.starberryTart=2;movePlayer(w,mi);economyAction(w,{operation:"gift",npc:mi.id,item:"starberryTart"});economyAction(w,{operation:"gift",npc:mi.id,item:"starberryTart"});
 assert.deepEqual(rows(),[]);movePlayer(w,{x:43,y:16});townMailAction(w,{id:"mi-friend",operation:"collect"});assert.deepEqual(rows(),[]);townMailAction(w,{id:"mi-friend",operation:"read"});
 let row=rows()[0];assert.equal(row.available,false);assert.ok(row.waitReason);assert.equal(row.steps,null);assert.throws(go,/职业尚未完成|尚未进入休闲/);
 for(let i=0;i<9;i++)advanceLife(w,i*7000);row=rows()[0];assert.equal(row.available,true);assert.equal(row.location,"晨曦集市");assert.ok(row.steps>0);assert.equal(row.nearby,false);
 const before=structuredClone(w);assert.deepEqual(rows()[0],row);assert.deepEqual(w,before);mi.destination="market";assert.equal(rows()[0].waitReason,"正在行走");assert.throws(go,/行走/);delete mi.destination;
 const path=go();assert.equal(path.length,row.steps);assert.deepEqual({x:w.player.x,y:w.player.y},row.destination);assert.ok(pathTo(w.player,mi).length<=3);assert.equal(rows()[0].nearby,true);assert.equal(w.player.coins,before.player.coins);assert.equal(mi.relationships.player,20);friendshipMomentAction(w,{npc:"mi",choice:"taste"});assert.deepEqual(rows(),[]);
});
test("public in-game letters remain personal, concurrent collection/read only commits once, and old private save stays separate",async()=>{
 const {db,call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 assert.equal(mailView(a.world).ready,1);assert.equal(mailView(b.world).ready,1);
 const rawBefore=(await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first());
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:44,y:8});a=await act("owner",a,"explore",{place:"atelier"});
 assert.equal(mailView(a.world).ready,2);assert.equal(mailView(b.world).ready,1);
 a=await act("owner",a,"move",{x:43,y:16});
 const same=body(a,"mail",{id:"atelier-note",operation:"collect"}),rs=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(mailLetter(a.world,"atelier-note").status,"unread");assert.equal(mailLetter(b.world,"atelier-note").status,"locked");
 const sameRead=body(a,"mail",{id:"atelier-note",operation:"read"}),readRs=await Promise.all([call("/api/action","owner",sameRead),call("/api/action","owner",sameRead)]);assert.deepEqual(readRs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(mailLetter(a.world,"atelier-note").status,"read");assert.equal(mailLetter(a.world,"atelier-note").record.sourceEventId,a.world.player.exploration[0].eventId);
 assert.equal(mailView(b.world).read,0);assert.ok(!b.world.events.some(e=>e.kind==="mail"));assert.ok(!b.world.visitors.some(v=>"mailbox" in v));
 assert.equal(mailView((await call("/api/state","owner")).j.world).ready,1);assert.equal(a.model.globalUsed,0);
 assert.deepEqual(await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first(),rawBefore);
});
test("model chat receives only the current player's sender-specific fictional letter state and no other player's letter",async()=>{
 const {call}=cadenceFixture(),orig=globalThis.fetch;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};let hits=[];
 try{
  let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
  a=await act("owner",a,"move",{x:43,y:16});a=await act("owner",a,"mail",{id:"welcome-post",operation:"collect"});a=await act("owner",a,"mail",{id:"welcome-post",operation:"read"});
  const post=a.world.npcs.find(n=>n.id==="post");a=await act("owner",a,"move",{x:post.x,y:post.y});b=await act("guest",b,"move",{x:post.x,y:post.y});
  globalThis.fetch=async(_,opts)=>{const req=JSON.parse(opts.body),ctx=JSON.parse(req.messages[1].content);hits.push(ctx.letters);assert.equal(ctx.letters.length,1);assert.equal(ctx.letters[0].title,"欢迎来到星灯小镇");assert.equal(req.max_tokens,240);return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({reply:"游戏内信箱状态已经确认。"})}}],usage:{total_tokens:20}}),{status:200})};
  a=await act("owner",a,"chat",{npc:"post",message:"你寄给我的来信呢",mode:"ai"});
  b=await act("guest",b,"chat",{npc:"post",message:"你寄给我的来信呢",mode:"ai"});
  assert.deepEqual(hits.map(l=>l[0].status),["read","ready"]);assert.equal(a.model.used,1);assert.equal(b.model.used,1);assert.equal(b.model.globalUsed,2);assert.equal(b.model.globalCap,500);assert.equal(b.providerModel,"test");
 }finally{globalThis.fetch=orig}
});

test("tea pavilion uses a real single-berry recipe and rejects remote, missing and full-bag actions atomically",()=>{
 const w=initialWorld(),brew=(extra={})=>economyAction(w,{operation:"craft",recipe:"starberryTea",...extra});
 w.player.inventory={starberry:4,honeyBread:1};assert.throws(()=>brew(),/前往/);movePlayer(w,{x:11,y:34});
 for(const data of [{quantity:2},{quantity:"1"},{recipe:"__proto__"}])assert.throws(()=>brew(data));
 const saved=JSON.stringify(w.player);w.player.inventory.starberryTea=20;const full=JSON.stringify(w.player);assert.throws(()=>brew(),/上限/);assert.equal(JSON.stringify(w.player),full);delete w.player.inventory.starberryTea;
 assert.equal(JSON.stringify(w.player),saved);assert.match(brew({fee:999,price:999,inputs:{},output:"fruitBasket"}),/冲泡星莓茶/);assert.deepEqual(w.player.inventory,{starberry:3,honeyBread:1,starberryTea:1});assert.equal(w.player.coins,30);
 brew();brew();assert.ok(collectionView(w).badges.find(b=>b.id==="tea").earned);assert.equal(collectionView(w).badges.find(b=>b.id==="collector").value,2);assert.equal(collectionView(w).entries.find(e=>e.id==="starberryTea").count,3);
 brew();const before=JSON.stringify(w.player);assert.throws(()=>brew(),/缺少/);assert.equal(JSON.stringify(w.player),before);
 const cheng=w.npcs.find(n=>n.id==="cheng");movePlayer(w,cheng);economyAction(w,{operation:"gift",item:"starberryTea",npc:cheng.id});
 assert.equal(cheng.relationships.player,9);assert.ok(cheng.memory.some(m=>m.text.includes("星莓茶")));assert.equal(w.player.inventory.starberryTea,3);
 const bai=w.npcs.find(n=>n.id==="bai");movePlayer(w,bai);economyAction(w,{operation:"gift",item:"starberryTea",npc:bai.id});assert.equal(bai.relationships.player,6);
 assert.equal(collectionView(w).entries.find(e=>e.id==="starberryTea").count,4);assert.equal(w.player.coins,30);
});

test("public tea crafting and gift evidence stay personal and concurrent brews commit only once",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:34,y:18});a=await act("owner",a,"farm",{operation:"plant"});
 for(let i=0;i<3;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();b=await act("guest",b,"ruleStep")}
 a=(await call("/api/state?world=public","owner")).j;a=await act("owner",a,"farm",{operation:"harvest"});a=await act("owner",a,"move",{x:11,y:34});
 const same=body(a,"economy",{operation:"craft",recipe:"starberryTea"});const results=await Promise.all([call("/api/action","owner",same),call("/api/action","owner",same)]);assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;assert.deepEqual(a.world.player.inventory,{starberry:1,starberryTea:1});assert.equal(a.world.player.coins,26);
 const post=a.world.npcs.find(n=>n.id==="post");a=await act("owner",a,"move",{x:post.x,y:post.y});a=await act("owner",a,"economy",{operation:"gift",item:"starberryTea",npc:post.id});
 b=(await call("/api/state?world=public","guest")).j;assert.equal(a.world.player.inventory.starberryTea,undefined);assert.equal(a.world.npcs.find(n=>n.id==="post").relationships.player,9);assert.ok(a.world.npcs.find(n=>n.id==="post").memory.some(m=>m.text.includes("星莓茶")));
 assert.equal(b.world.player.inventory.starberryTea,undefined);assert.equal(b.world.player.coins,30);assert.equal(b.world.npcs.find(n=>n.id==="post").relationships.player,0);assert.ok(!b.world.events.some(e=>e.text.includes("星莓茶")));assert.equal(a.model.globalUsed,0);
 assert.equal(collectionView(a.world).entries.find(e=>e.id==="starberryTea").count,1);assert.equal(collectionView(b.world).entries.find(e=>e.id==="starberryTea").count,0);
});

test("exhausted resident travels to nearest safe rest station, stays until recovered and records actual milestones once",()=>{
 const w=initialWorld(),n=w.npcs[0];w.minute=720;w.npcs=[n];
 Object.assign(n,{x:6,y:25,location:"park",energy:20,action:"wander",destination:"library",arrivalAction:"read",arrivalGoal:"原计划"});
 const plan=()=>rulesDecisions(w)[0];
 assert.equal(plan().destination,"tea");assert.equal(plan().action,"rest");assert.equal(w.events.length,1);assert.equal(n.recovery,undefined);
 const tick=()=>advance(w,rulesDecisions(w),"rule");
 tick();assert.equal(n.destination,"tea");assert.equal(n.energy,17);assert.equal(n.recovery.place,"tea");assert.equal(w.events.filter(e=>e.eventType==="recoveryStarted").length,0);
 assert.match(ruleReply(w,n,"你现在体力怎么样").reply,/17\/100.*正在前往.*林间茶亭/);
 tick();tick();assert.equal(n.location,"tea");assert.equal(n.energy,28);assert.equal(n.action,"rest");assert.equal(plan().destination,"tea");const start=w.events.find(e=>e.eventType==="recoveryStarted");
 assert.ok(start);assert.ok(n.memory.some(m=>m.eventId===start.id&&m.type==="recovery"));assert.equal(w.events.filter(e=>e.eventType==="recoveryComplete").length,0);
 tick();assert.equal(n.energy,42);assert.equal(plan().destination,"tea");tick();assert.equal(n.energy,56);assert.equal(plan().destination,"tea");
 tick();assert.equal(n.energy,70);assert.equal(n.recovery,undefined);assert.match(n.goal,/休整完成/);const end=w.events.find(e=>e.eventType==="recoveryComplete");assert.deepEqual(end.evidenceIds,[start.id]);
 assert.ok(n.memory.some(m=>m.eventId===end.id&&m.evidenceSnapshots[0].eventId===start.id));tick();assert.notEqual(n.destination,"tea");assert.equal(w.events.filter(e=>e.eventType==="recoveryStarted").length,1);assert.equal(w.events.filter(e=>e.eventType==="recoveryComplete").length,1);
});

test("urgent recovery overrides new or continuing model intents, persists across reload, and nighttime chooses home",()=>{
 const w=initialWorld(),n=w.npcs[0];w.npcs=[n];w.minute=21*60;
 Object.assign(n,{x:11,y:34,location:"tea",energy:20,action:"wander"});
 assert.equal(rulesDecisions(w)[0].destination,"library");
 w.minute=720;const plan={id:n.id,destination:"atelier",action:"work",goal:"不合理地继续长途工作",say:"我已经在画室完成工作"};
 assert.equal(mergeModelDecisions(w,{decisions:[plan]}).fallbackIds[0],n.id);
 installLifePlan(w,{decisions:[plan]},"mock",1000);advanceLife(w,1000);
 assert.equal(n.location,"tea");assert.equal(n.action,"rest");assert.equal(n.energy,34);assert.ok(n.recovery.eventId);assert.ok(!w.events.some(e=>e.text.includes(plan.say)));
 const saved=JSON.parse(JSON.stringify(w));const resident=saved.npcs[0];advanceLife(saved,8000);assert.equal(resident.energy,48);assert.ok(resident.recovery);assert.equal(resident.location,"tea");
 advanceLife(saved,15000);assert.equal(resident.energy,62);assert.equal(resident.recovery,undefined);assert.equal(saved.events.filter(e=>e.eventType==="recoveryComplete").length,1);assert.equal(saved.events.filter(e=>e.eventType==="recoveryStarted").length,1);
});

test("shared recovery state and real completion are synchronized across public players without model calls or private town changes",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.minute',720,'$.npcs[0].x',11,'$.npcs[0].y',34,'$.npcs[0].location','tea','$.npcs[0].energy',20), last_step_ms=0 WHERE id=1").bind().run();
 for(let i=0;i<3;i++){
  await db.prepare("UPDATE public_worlds SET last_step_ms=0 WHERE id=1").bind().run();
  a=(await call("/api/state?world=public","owner")).j;
  const r=await call("/api/action","owner",{world:"public",type:"ruleStep",revision:a.revision,playerRevision:a.playerRevision});assert.equal(r.status,200);a=r.j;
  b=(await call("/api/state?world=public","guest")).j;assert.deepEqual(a.world.npcs[0].recovery,b.world.npcs[0].recovery);assert.equal(a.world.npcs[0].energy,b.world.npcs[0].energy);
 }
 assert.equal(a.world.npcs[0].energy,62);assert.ok(!a.world.npcs[0].recovery);assert.equal(a.world.events.filter(e=>e.eventType==="recoveryComplete").length,1);assert.equal(b.world.events.filter(e=>e.eventType==="recoveryComplete").length,1);
 assert.equal(a.world.player.coins,30);assert.equal(b.world.player.coins,30);assert.equal(a.model.globalUsed,0);assert.equal((await call("/api/state","owner")).j.world.npcs[0].energy,85);
});

test("profession progress requires two complete stationary intervals at the actual workplace and resets if interrupted",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="mi");w.npcs=[n];w.minute=540;
 Object.assign(n,{x:28,y:15,location:"bakery",action:"rest",energy:90});
 const tick=(action="work",destination="bakery")=>advance(w,[{id:n.id,destination,action,goal:"模型目标声称完成烘焙"}],"rule");
 assert.equal(professionView(w,n).minutes,0);
 tick();assert.equal(professionView(w,n).minutes,0); // starting work itself is not a full interval
 tick();assert.equal(professionView(w,n).minutes,30);assert.equal(professionView(w,n).complete,false);
 assert.match(ruleReply(w,n,"今天工作完成了吗").reply,/30\/60.*还没有完成/);
 tick("rest");assert.equal(professionView(w,n).minutes,0);
 tick();tick();assert.equal(professionView(w,n).minutes,30);tick();
 const done=professionView(w,n);assert.equal(done.minutes,60);assert.ok(done.complete);assert.ok(done.eventId);
 assert.equal(w.player.coins,30);assert.deepEqual(w.player.inventory,{});assert.ok(n.memory.some(m=>m.eventId===done.eventId&&m.type==="profession"));
 assert.deepEqual(ruleReply(w,n,"今天工作完成了吗").evidenceIds,[done.eventId]);
 tick();assert.equal(w.events.filter(e=>e.eventType==="professionComplete").length,1);
 w.minute=1410;tick();assert.equal(professionView(w,n).minutes,0);assert.equal(professionView(w,n).complete,false);
 assert.ok(n.memory.some(m=>m.eventId===done.eventId));
});

test("wrong workplace, travelling, AI claims, and urgent recovery cannot manufacture profession completion",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="hui");w.npcs=[n];w.minute=540;Object.assign(n,{x:36,y:8,location:"workshop",action:"work",energy:90});
 const tick=place=>advance(w,[{id:n.id,destination:place,action:"work",goal:"我完成了画室创作"}],"ai");
 tick("workshop");tick("workshop");assert.equal(professionView(w,n).minutes,0);
 tick("atelier");assert.equal(n.destination,"atelier");assert.equal(professionView(w,n).minutes,0);
 tick("atelier");assert.equal(n.location,"atelier");assert.equal(professionView(w,n).minutes,0);
 tick("atelier");assert.equal(professionView(w,n).minutes,30);
 n.energy=20;tick("atelier");assert.equal(professionView(w,n).minutes,0);assert.equal(professionView(w,n).complete,false);
 assert.ok(!w.events.some(e=>e.eventType==="professionComplete"));
});

test("professional activity is shared across public views, counts only engine steps, survives reload and leaves private save unchanged",async()=>{
 const {db,call}=cadenceFixture();
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.minute',540,'$.npcs[3].action','work'), last_step_ms=0 WHERE id=1").bind().run();
 for(let i=0;i<2;i++){
  await db.prepare("UPDATE public_worlds SET last_step_ms=0 WHERE id=1").bind().run();
  a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
  const body=s=>({world:"public",type:"ruleStep",revision:s.revision,playerRevision:s.playerRevision});
  const attempts=await Promise.all([call("/api/action","owner",body(a)),call("/api/action","guest",body(b))]);assert.ok(attempts.every(r=>r.status===200));
  a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
  assert.deepEqual(professionView(a.world,a.world.npcs[3]),professionView(b.world,b.world.npcs[3]));
  assert.equal(professionView(a.world,a.world.npcs[3]).minutes,(i+1)*30);
 }
 assert.equal(a.world.events.filter(e=>e.eventType==="professionComplete"&&e.npcId==="mi").length,1);assert.equal(a.model.globalUsed,0);assert.equal(a.world.player.coins,30);assert.equal(b.world.player.coins,30);
 const own=(await call("/api/state","owner")).j;assert.equal(professionView(own.world,own.world.npcs[3]).minutes,0);
});

test("midnight resident diaries summarize actual profession, resident chat and arrival, never private player messages or AI claims",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="mi");w.npcs=[n];w.minute=540;
 Object.assign(n,{x:28,y:15,location:"bakery",action:"work",energy:90});
 const step=(action="work")=>advance(w,[{id:n.id,destination:"bakery",action,goal:"已完成未经验证的虚构事件"}],"rule");
 step();step();const work=professionView(w,n);assert.ok(work.complete);
 // Only a legitimate shared NPC conversation is an eligible chat memory.
 const social={id:++w.seq,at:w.minute,kind:"social",sessionId:"social-actual",text:"蜜芽和蓝团的真实对话"};
 remember(n,social,"我和蓝团聊了面包房：蓝团：今天早上好。");
 remember(n,{id:++w.seq,at:w.minute,kind:"rule",eventType:"arrival",placeId:"bakery",text:"抵达真实面包坊"});
 remember(n,{id:++w.seq,at:w.minute,kind:"rule",eventType:"playerChat",text:"PRIVATE diary poison"}, "玩家私聊 PRIVATE diary poison");
 remember(n,{id:1000000001,at:w.minute,kind:"rule",eventType:"arrival",placeId:"tea",text:"其他玩家私人内容"});
 assert.equal(diaryHistory(n).length,0);
 w.minute=1410;step("rest");const d=diaryHistory(n)[0];assert.equal(d.day,0);assert.equal(d.archivedAt,1440);assert.deepEqual(d.facts.map(f=>f.kind),["profession","chat","arrival"]);assert.equal(d.facts[0].eventId,work.eventId);
 assert.equal(d.facts[1].eventId,social.id);assert.match(d.facts[1].text,/蓝团/);assert.doesNotMatch(JSON.stringify(d),/PRIVATE|私人内容|未经验证|今天早上好/);
 assert.match(ruleReply(w,n,"昨天做了什么").reply,/面包房烘焙/);assert.deepEqual(ruleReply(w,n,"第1天日记").evidenceIds,d.facts.map(f=>f.eventId));
 assert.match(ruleReply(w,n,"第2天日记").reply,/没有这一天/);step("rest");assert.equal(diaryHistory(n).length,1);
 const clone=JSON.parse(JSON.stringify(w));clone.npcs[0].memory=[];assert.deepEqual(diaryHistory(clone.npcs[0]),[d]);
});

test("only observed days are archived, diary retention is seven days and no player-only day creates a false diary",()=>{
 const w=initialWorld(),n=w.npcs[0];w.npcs=[n];
 const tick=()=>advance(w,[{id:n.id,destination:"library",action:"rest",goal:"休息"}],"rule");
 for(let d=0;d<9;d++){
  w.minute=d*1440+1410;
  remember(n,{id:++w.seq,at:w.minute,kind:"rule",eventType:"arrival",placeId:"library",text:"真实抵达图书馆"});
  tick();
 }
 assert.deepEqual(diaryHistory(n).map(d=>d.day),[8,7,6,5,4,3,2]);
 w.minute=9*1440+1410;remember(n,{id:++w.seq,at:w.minute,kind:"rule",eventType:"playerChat",text:"私聊不应记录"});tick();
 assert.deepEqual(diaryHistory(n).map(d=>d.day),[8,7,6,5,4,3,2]);
});

test("shared midnight diaries are synchronized, coalesced under concurrent ticks and exclude private memory and other saves",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 // Player chat is real but not a shared resident-life observation.
 const mi=a.world.npcs.find(n=>n.id==="mi");
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,{world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:mi.x,y:mi.y});a=await act("owner",a,"chat",{npc:mi.id,mode:"rule",message:"OWNER_PRIVATE_DIARY"});
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.minute',540,'$.npcs[3].action','work'), last_step_ms=0 WHERE id=1").bind().run();
 for(let i=0;i<2;i++){
  await db.prepare("UPDATE public_worlds SET last_step_ms=0 WHERE id=1").bind().run();a=(await call("/api/state?world=public","owner")).j;a=await act("owner",a,"ruleStep",{});
 }
 const work=professionView(a.world,a.world.npcs[3]);assert.ok(work.complete);
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.minute',1410), last_step_ms=0 WHERE id=1").bind().run();
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 const body=s=>({world:"public",type:"ruleStep",revision:s.revision,playerRevision:s.playerRevision});await Promise.all([call("/api/action","owner",body(a)),call("/api/action","guest",body(b))]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 const da=diaryHistory(a.world.npcs[3]),dbb=diaryHistory(b.world.npcs[3]);assert.equal(da.length,1);assert.deepEqual(da,dbb);assert.equal(da[0].facts[0].eventId,work.eventId);assert.doesNotMatch(JSON.stringify(da),/OWNER_PRIVATE_DIARY/);
 assert.equal(a.model.globalUsed,0);assert.equal(diaryHistory((await call("/api/state","owner")).j.world.npcs[3]).length,0);
});

test("actual work produces bounded NPC wages and bakery stock, then natural sales transfer money and consume real stock",()=>{
 const w=initialWorld(),mi=w.npcs.find(n=>n.id==="mi"),lan=w.npcs.find(n=>n.id==="lan"),qing=w.npcs.find(n=>n.id==="qing");
 assert.equal(residentMarketView(mi).coins,0);assert.equal(residentMarketView(mi).bread,0);assert.equal(w.player.coins,30);
 for(let i=0;i<9;i++)advance(w,rulesDecisions(w),"rule");
 const sales=w.events.filter(e=>e.eventType==="npcTrade");assert.equal(sales.length,2);
 assert.deepEqual(sales.map(e=>e.buyerId),["lan","qing"]);for(const e of sales){assert.equal(e.price,3);assert.equal(e.energyGained,8)}
 assert.equal(residentMarketView(mi).coins,8);assert.equal(residentMarketView(mi).bread,1);assert.equal(residentMarketView(lan).coins,1);assert.equal(residentMarketView(qing).coins,3);
 assert.equal(w.npcs.reduce((sum,n)=>sum+residentMarketView(n).coins,0),w.events.filter(e=>e.eventType==="professionComplete").reduce((sum,e)=>sum+e.npcWage,0));
 assert.ok(mi.memory.some(m=>m.eventId===sales[0].id&&m.type==="npcTrade"));assert.ok(lan.memory.some(m=>m.eventId===sales[0].id));assert.match(ruleReply(w,mi,"你有多少星币").reply,/8 星币.*库存 1 份/);
 assert.equal(w.player.coins,30);assert.deepEqual(w.player.inventory,{});
 for(let i=0;i<23;i++)advance(w,rulesDecisions(w),"rule");assert.ok(diaryHistory(mi)[0].facts.some(f=>f.kind==="npcTrade"));
});

test("resident-only counter refuses wrong location, no stock, insufficient money, buyer rest and repeat purchases; wallet and stock cap",()=>{
 const w=initialWorld(),mi=w.npcs.find(n=>n.id==="mi"),lan=w.npcs.find(n=>n.id==="lan");w.npcs=[mi,lan];w.minute=540;
 Object.assign(mi,{x:28,y:15,location:"bakery",action:"work",energy:90,residentMarket:{coins:499,bread:11}});
 Object.assign(lan,{x:19,y:7,location:"cafe",action:"socialize",energy:60,residentMarket:{coins:10}});
 const tick=(dst="cafe",action="socialize")=>advance(w,[{id:mi.id,destination:"bakery",action:"work",goal:"烘焙"},{id:lan.id,destination:dst,action,goal:"闲逛"}],"rule");
 tick();tick();assert.equal(residentMarketView(mi).coins,500);assert.equal(residentMarketView(mi).bread,12);assert.equal(w.events.filter(e=>e.eventType==="npcTrade").length,0);
 Object.assign(lan,{x:28,y:15,location:"bakery",action:"socialize",energy:60});tick("bakery");assert.equal(w.events.filter(e=>e.eventType==="npcTrade").length,0);
 mi.residentMarket.coins=4;mi.residentMarket.bread=0;tick("bakery");assert.equal(residentMarketView(lan).coins,10);
 mi.residentMarket.bread=2;lan.residentMarket.coins=2;tick("bakery");assert.equal(w.events.filter(e=>e.eventType==="npcTrade").length,0);
 lan.residentMarket.coins=10;tick("bakery","rest");assert.equal(w.events.filter(e=>e.eventType==="npcTrade").length,0);
 lan.energy=60;tick("bakery");assert.equal(residentMarketView(lan).coins,7);assert.equal(residentMarketView(mi).coins,7);assert.equal(residentMarketView(mi).bread,1);
 lan.energy=60;tick("bakery");assert.equal(w.events.filter(e=>e.eventType==="npcTrade").length,1);assert.equal(residentMarketView(lan).coins,7);
});

test("public NPC wages and stock synchronize once across accounts and do not affect legacy player purchases or private world",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 for(let i=0;i<9;i++){
  await db.prepare("UPDATE public_worlds SET last_step_ms=0 WHERE id=1").bind().run();a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
  const body=s=>({world:"public",type:"ruleStep",revision:s.revision,playerRevision:s.playerRevision});
  const rr=await Promise.all([call("/api/action","owner",body(a)),call("/api/action","guest",body(b))]);assert.ok(rr.every(r=>r.status===200));
 }
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 const get=s=>residentMarketView(s.world.npcs.find(n=>n.id==="mi"));assert.deepEqual(get(a),get(b));assert.equal(get(a).coins,8);assert.equal(get(a).bread,1);
 const act=async(s,type,extra)=>{const r=await call("/api/action","owner",{world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});assert.equal(r.status,200);return r.j};
 a=await act(a,"move",{x:28,y:15});a=await act(a,"economy",{operation:"buy",item:"honeyBread"});
 assert.equal(a.world.player.coins,27);assert.equal(a.world.player.inventory.honeyBread,1);assert.equal(get(a).bread,1);assert.equal(get(a).coins,8);
 assert.equal(b.world.player.coins,30);const own=(await call("/api/state","owner")).j;assert.equal(get(own).coins,0);assert.equal(get(own).bread,0);assert.equal(a.model.globalUsed,0);
});

function shoppingFixture(){
 const w=initialWorld(),mi=w.npcs.find(n=>n.id==="mi"),hui=w.npcs.find(n=>n.id==="hui");w.npcs=[mi,hui];w.minute=840;
 Object.assign(mi,{x:28,y:15,location:"bakery",action:"work",energy:90,residentMarket:{coins:10,bread:3,lastWageDay:0,lastWage:4},professionDay:{day:0,minutes:60,eventId:1,completedAt:600}});
 Object.assign(hui,{x:29,y:8,location:"market",action:"wander",energy:54,residentMarket:{coins:4,lastWageDay:0,lastWage:4}});
 return {w,mi,hui};
}
test("free NPC shopping takes a bounded real route and records a purchase only at arrival",()=>{
 const {w,mi,hui}=shoppingFixture();
 assert.deepEqual(shoppingCandidates(w,rulesDecisions(w)),[{id:"hui",steps:14,energy:54}]);advanceLife(w,1000);
 assert.equal(w.shoppingTrip.origin,"rule");const id=w.shoppingTrip.eventId;assert.equal(w.shoppingTrip.id,"hui");assert.equal(hui.destination,"bakery");assert.equal(hui.routeOrigin,"shopping");assert.equal(residentMarketView(hui).coins,4);assert.equal(residentMarketView(mi).bread,3);
 assert.equal(w.events.filter(e=>e.eventType==="npcTrade").length,0);
 advanceLife(w,8000);assert.equal(hui.destination,"bakery");assert.equal(residentMarketView(hui).coins,4);
 advanceLife(w,15000);assert.equal(hui.location,"bakery");assert.equal(w.events.find(e=>e.eventType==="arrival"&&e.npcId==="hui").journeyOrigin,"shopping");assert.match(hui.goal,/采购完成/);assert.equal(w.shoppingTrip,undefined);assert.equal(residentMarketView(hui).coins,1);assert.equal(residentMarketView(mi).bread,2);
 const sale=w.events.find(e=>e.eventType==="npcTrade");assert.equal(sale.shoppingOrigin,"rule");assert.deepEqual(sale.evidenceIds,[id]);assert.ok(hui.memory.some(m=>m.eventId===sale.id&&m.evidenceSnapshots[0].eventId===id));
 advanceLife(w,22000);assert.equal(w.events.filter(e=>e.eventType==="npcTrade").length,1);assert.equal(w.player.coins,30);
});
test("model shopping choice is validated, one-shot, and cancels safely if stock or schedule becomes invalid",()=>{
 for(const change of [({mi})=>mi.residentMarket.bread=0,({hui})=>hui.residentMarket.coins=2,({hui})=>hui.energy=20,({w})=>w.minute=9*60,({hui})=>{hui.x=5;hui.y=7;hui.location="library"}]){
  const f=shoppingFixture();change(f);installLifePlan(f.w,{decisions:rulesDecisions(f.w),shopping:{id:"hui"}},"mock",1000);assert.equal(f.w.lifePlan.shopping,null);
 }
 const f=shoppingFixture(),now=1000;installLifePlan(f.w,{decisions:rulesDecisions(f.w),shopping:{id:"hui"}},"mock",now);assert.equal(f.w.lifePlan.shopping,"hui");
 advanceLife(f.w,now);assert.equal(f.w.shoppingTrip.origin,"ai");assert.equal(f.hui.routeOrigin,"aiShopping");assert.equal(f.w.lifePlan.shopping,null);const id=f.w.shoppingTrip.eventId;
 advanceLife(f.w,now+7000);advanceLife(f.w,now+14000);const sale=f.w.events.find(e=>e.eventType==="npcTrade");assert.equal(f.w.events.find(e=>e.eventType==="arrival"&&e.npcId==="hui").journeyOrigin,"aiShopping");assert.equal(sale.shoppingOrigin,"ai");assert.deepEqual(sale.evidenceIds,[id]);
 const cancel=shoppingFixture();installLifePlan(cancel.w,{decisions:rulesDecisions(cancel.w),shopping:{id:"hui"}},"mock",now);advanceLife(cancel.w,now);cancel.mi.residentMarket.bread=0;advanceLife(cancel.w,now+7000);
 assert.equal(cancel.w.shoppingTrip,undefined);assert.notEqual(cancel.hui.arrivalGoal,"购买面包补充体力");assert.notEqual(cancel.hui.routeOrigin,"aiShopping");assert.equal(residentMarketView(cancel.hui).coins,4);assert.equal(cancel.w.events.filter(e=>e.eventType==="shoppingCancelled").length,1);assert.equal(cancel.w.events.filter(e=>e.eventType==="npcTrade").length,0);
});
test("public rule shopping plan and evidence-backed purchase are shared once despite concurrent ticks",async()=>{
 const {db,call}=cadenceFixture();let a,b,tripId;
 for(let i=0;i<15;i++){
  await db.prepare("UPDATE public_worlds SET last_step_ms=0 WHERE id=1").bind().run();a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
  const body=s=>({world:"public",type:"ruleStep",revision:s.revision,playerRevision:s.playerRevision});
  const rr=await Promise.all([call("/api/action","owner",body(a)),call("/api/action","guest",body(b))]);assert.ok(rr.every(r=>r.status===200));
  a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
  assert.deepEqual(a.world.shoppingTrip,b.world.shoppingTrip);
  if(a.world.shoppingTrip){assert.equal(a.world.shoppingTrip.id,"hui");tripId=a.world.shoppingTrip.eventId;}
 }
 assert.ok(tripId);const sale=a.world.events.find(e=>e.shoppingOrigin==="rule");assert.equal(sale.buyerId,"hui");assert.deepEqual(sale.evidenceIds,[tripId]);assert.equal(b.world.events.filter(e=>e.id===sale.id).length,1);
 assert.equal(a.world.player.coins,30);assert.equal(b.world.player.coins,30);assert.equal(a.model.globalUsed,0);assert.equal((await call("/api/state","owner")).j.world.shoppingTrip,undefined);
});

test("resident supply chain produces berries, transfers actual funds and ingredients at delivery, and consumes them after a full bake interval",()=>{
 const w=initialWorld(),mi=w.npcs.find(n=>n.id==="mi"),qing=w.npcs.find(n=>n.id==="qing");w.npcs=[mi,qing];w.minute=540;
 Object.assign(mi,{action:"work",energy:90});Object.assign(qing,{action:"work",energy:90});
 const tick=(destination="orchard",action="work")=>advance(w,[{id:mi.id,destination:"bakery",action:"work",goal:"工作"},{id:qing.id,destination,action,goal:"供货"}],"rule");
 tick();tick();assert.equal(residentMarketView(qing).berries,4);assert.equal(residentMarketView(qing).coins,4);assert.equal(residentMarketView(mi).bread,3);assert.equal(residentMarketView(mi).berries,0);assert.equal(residentMarketView(mi).coins,4);
 qing.energy=100;tick("bakery","socialize");assert.equal(qing.destination,"bakery");assert.equal(residentMarketView(qing).berries,4);assert.ok(!w.events.some(e=>e.eventType==="npcSupply"));
 tick("bakery","socialize");tick("bakery","socialize");assert.equal(qing.location,"bakery");assert.equal(residentMarketView(qing).berries,2);assert.equal(residentMarketView(qing).coins,6);assert.equal(residentMarketView(mi).berries,2);assert.equal(residentMarketView(mi).coins,2);
 const supply=w.events.find(e=>e.eventType==="npcSupply");assert.equal(supply.quantity,2);assert.equal(supply.price,2);assert.equal(residentMarketView(mi).bread,3);assert.ok(!w.events.some(e=>e.eventType==="npcBatch"));
 for(let i=0;i<5&&!w.events.some(e=>e.eventType==="npcBatch");i++)tick("bakery","socialize");assert.equal(residentMarketView(mi).berries,0);assert.equal(residentMarketView(mi).bread,5);const batch=w.events.find(e=>e.eventType==="npcBatch");assert.equal(batch.inputQty,2);assert.equal(batch.outputQty,2);assert.ok(mi.memory.some(m=>m.eventId===batch.id));assert.ok(qing.memory.some(m=>m.eventId===supply.id));assert.equal(residentMarketView(mi).coins,2);
 tick("bakery","socialize");assert.equal(w.events.filter(e=>e.eventType==="npcSupply").length,1);assert.equal(w.events.filter(e=>e.eventType==="npcBatch").length,1);assert.equal(w.player.coins,30);assert.deepEqual(w.player.inventory,{});
});
test("supply and extra production respect stock/cash caps and cannot create false receipts",()=>{
 const w=initialWorld(),mi=w.npcs.find(n=>n.id==="mi"),qing=w.npcs.find(n=>n.id==="qing");w.npcs=[mi,qing];w.minute=720;
 Object.assign(mi,{action:"work",energy:90,residentMarket:{coins:1,bread:12,berries:10,lastWageDay:0,lastWage:4},professionDay:{day:0,minutes:60,eventId:1,completedAt:600}});
 Object.assign(qing,{x:28,y:15,location:"bakery",action:"socialize",energy:100,residentMarket:{coins:10,berries:4}});
 const tick=()=>advance(w,[{id:mi.id,destination:"bakery",action:"work",goal:"工作"},{id:qing.id,destination:"bakery",action:"socialize",goal:"供货"}],"rule");
 tick();assert.ok(!w.events.some(e=>e.eventType==="npcSupply"||e.eventType==="npcBatch"));mi.residentMarket.coins=5;mi.residentMarket.berries=11;tick();assert.ok(!w.events.some(e=>e.eventType==="npcSupply"||e.eventType==="npcBatch"));
 mi.residentMarket.berries=10;qing.residentMarket.coins=499;tick();assert.ok(!w.events.some(e=>e.eventType==="npcSupply"||e.eventType==="npcBatch"));
 qing.residentMarket.coins=10;tick();assert.equal(residentMarketView(mi).berries,12);assert.equal(residentMarketView(mi).bread,12);assert.equal(w.events.filter(e=>e.eventType==="npcSupply").length,1);assert.ok(!w.events.some(e=>e.eventType==="npcBatch"));
 mi.residentMarket.bread=10;tick();assert.equal(residentMarketView(mi).berries,10);assert.equal(residentMarketView(mi).bread,12);assert.equal(w.events.filter(e=>e.eventType==="npcBatch").length,1);
});
test("two public accounts observe exactly one supply and extra bakery batch after natural work, without player changes",async()=>{
 const {db,call}=cadenceFixture();let a,b;
 for(let i=0;i<16;i++){
  await db.prepare("UPDATE public_worlds SET last_step_ms=0 WHERE id=1").bind().run();a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
  const body=s=>({world:"public",type:"ruleStep",revision:s.revision,playerRevision:s.playerRevision});
  const r=await Promise.all([call("/api/action","owner",body(a)),call("/api/action","guest",body(b))]);assert.ok(r.every(x=>x.status===200));
 }
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 const get=s=>residentMarketView(s.world.npcs.find(n=>n.id==="mi"));assert.deepEqual(get(a),get(b));assert.equal(get(a).bread,2);assert.equal(get(a).berries,0);assert.equal(get(a).coins,11);
 for(const kind of ["npcSupply","npcBatch"]){const matches=a.world.events.filter(e=>e.eventType===kind);assert.equal(matches.length,1);assert.equal(b.world.events.filter(e=>e.id===matches[0].id).length,1)}
 assert.equal(a.world.player.coins,30);assert.equal(b.world.player.coins,30);assert.equal(a.model.globalUsed,0);assert.equal(get((await call("/api/state","owner")).j).berries,0);
});

test("economic ledger records actual day deltas and verifies conservation independent of rotated generic events",()=>{
 const w=initialWorld();assert.deepEqual(npcLedgerView(w),{now:{coins:0,berries:0,bread:0},days:[],currentDay:0});
 for(let i=0;i<16;i++)advanceLife(w,1000+i*7000);
 const view=npcLedgerView(w),d=view.days[0];assert.equal(d.from,480);assert.ok(d.partial);assert.ok(d.balanced);
 assert.deepEqual(d.stats,{wages:28,berriesHarvested:4,berriesDonated:0,berriesDelivered:2,berriesUsed:2,berriesRetailSold:0,orchardRetailRevenue:0,breadRetailSold:0,bakeryRetailRevenue:0,breadBaked:5,breadDonated:0,breadEaten:3,pantryCookedDonated:0,pantryCookedEaten:0,pantryMealCount:0,supplyPaid:2,breadRevenue:9,supplyCount:1,saleCount:3,batchCount:1,selfMealCount:0,communityMealCount:0,cafeDispatchCount:0,cafeDeliveryCount:0,cafeReturnCount:0,cafeSaleCount:0});
 assert.deepEqual(view.now,{coins:28,berries:2,bread:2});assert.ok(d.records.some(r=>r.type==="npcBatch"&&r.id===75));assert.equal(d.records.length,12);
 w.events=[];const restored=JSON.parse(JSON.stringify(w));assert.deepEqual(npcLedgerView(restored),view);restored.player.coins=999;restored.player.inventory={starberry:20,honeyBread:20};assert.deepEqual(npcLedgerView(restored),view);
});
test("legacy market balances initialize prospective partial-day accounting without inventing historical flows; ledger retains seven days",()=>{
 const w=initialWorld(),mi=w.npcs.find(n=>n.id==="mi");w.minute=600;
 mi.residentMarket={coins:47,bread:6,berries:2,lastWageDay:0,lastWage:4};mi.professionDay={day:0,minutes:60,eventId:1,completedAt:570};
 let v=npcLedgerView(w);assert.deepEqual(v.now,{coins:47,berries:2,bread:6});assert.equal(v.days.length,0);
 advanceLife(w,1000);v=npcLedgerView(w);assert.deepEqual(v.days[0].start,{coins:47,bread:6,berries:2});assert.equal(v.days[0].from,600);assert.ok(v.days[0].partial);assert.ok(v.days[0].balanced);assert.equal(v.days[0].stats.wages,0);
 for(let i=0;i<48*8;i++)advanceLife(w,8000+i*7000);
 v=npcLedgerView(w);assert.equal(v.days.length,7);assert.deepEqual(v.days.map(d=>d.day),[8,7,6,5,4,3,2]);assert.ok(v.days.every(d=>d.balanced&&d.records.length<=12&&!d.partial));
});
test("public resident ledger is synchronized atomically, and private player transactions do not enter it",async()=>{
 const {db,call}=cadenceFixture();let a,b;
 for(let i=0;i<16;i++){
  await db.prepare("UPDATE public_worlds SET last_step_ms=0 WHERE id=1").bind().run();a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
  const body=s=>({world:"public",type:"ruleStep",revision:s.revision,playerRevision:s.playerRevision});
  await Promise.all([call("/api/action","owner",body(a)),call("/api/action","guest",body(b))]);
 }
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 const view=npcLedgerView(a.world);assert.deepEqual(view,npcLedgerView(b.world));assert.equal(view.days[0].stats.saleCount,3);assert.ok(view.days[0].balanced);
 const move=await call("/api/action","owner",{world:"public",type:"move",revision:a.revision,playerRevision:a.playerRevision,x:28,y:15});assert.equal(move.status,200);
 const buy=await call("/api/action","owner",{world:"public",type:"economy",revision:move.j.revision,playerRevision:move.j.playerRevision,operation:"buy",item:"honeyBread"});assert.equal(buy.status,200);assert.equal(buy.j.world.player.coins,27);assert.deepEqual(npcLedgerView(buy.j.world),view);
 const own=(await call("/api/state","owner")).j;assert.equal(npcLedgerView(own.world).days.length,0);assert.equal(a.model.globalUsed,0);
});

test("resident observer route is derived only from actual ID, current tile and legal destination, without mutating player or quest",()=>{
 const w=initialWorld(),nav=navigationFixture(),n=w.npcs.find(n=>n.id==="hui");
 Object.assign(n,{x:29,y:8,location:"market",destination:"bakery",action:"walk",arrivalAction:"socialize",arrivalGoal:"购买面包补充体力"});
 const before=JSON.stringify(w),ob=nav.residentObservation(w,n.id);assert.equal(ob.destination,"bakery");assert.equal(ob.path.length,14);
 let prev=n;for(const p of ob.path){assert.ok(nav.mapPassable(p.x,p.y));assert.equal(Math.abs(prev.x-p.x)+Math.abs(prev.y-p.y),1);prev=p}
 assert.deepEqual({x:prev.x,y:prev.y},{x:28,y:15});assert.equal(JSON.stringify(w),before);assert.ok(nav.questRoute(w,"book"));assert.equal(nav.residentObservation(w,"remote-unrelated"),null);
 const p=ob.path[4];n.x=p.x;n.y=p.y;assert.equal(nav.residentObservation(w,n.id).path.length,9);
 delete n.destination;n.action="read";assert.equal(nav.residentObservation(w,n.id).path.length,0);assert.equal(nav.residentObservation(w,n.id).destination,null);
 n.destination="__proto__";assert.equal(nav.residentObservation(w,n.id).destination,null);n.x=0;n.y=0;assert.equal(nav.residentObservation(w,n.id),null);
});
test("observer follows real engine movement across steps and stops route at actual arrival, not model goal text",()=>{
 const w=initialWorld(),nav=navigationFixture(),n=w.npcs.find(n=>n.id==="hui");w.npcs=[n];w.minute=720;
 Object.assign(n,{x:29,y:8,location:"market",action:"wander",energy:100});
 const plan={id:n.id,destination:"bakery",action:"socialize",goal:"已经到了面包坊"};
 const first=nav.residentObservation(w,n.id);assert.equal(first.destination,null);
 advance(w,[plan],"ai");const a=nav.residentObservation(w,n.id);assert.equal(a.destination,"bakery");assert.equal(a.path.length,9);
 advance(w,[plan],"ai");const b=nav.residentObservation(w,n.id);assert.equal(b.path.length,4);
 advance(w,[plan],"ai");const c=nav.residentObservation(w,n.id);assert.equal(c.location,"bakery");assert.equal(c.destination,null);assert.equal(c.path.length,0);assert.deepEqual({x:w.player.x,y:w.player.y},{x:12,y:12});
});

function touchFixture(coarse=false){
 const buttons=["arrowup","arrowleft","arrowdown","arrowright"].map(dir=>({dataset:{direction:dir},attrs:{},handlers:{},disabled:false,setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this.handlers[k]=f},setPointerCapture(id){this.captured=id}}));
 const controls={hidden:true,querySelectorAll:()=>buttons},toggle={classList:{toggle(){}},setAttribute(){}},doc={hidden:false,handlers:{},addEventListener(k,f){this.handlers[k]=f}},win={handlers:{},matchMedia:q=>({matches:coarse&&q.includes("coarse")}),addEventListener(k,f){this.handlers[k]=f}};
 const context=vm.createContext({document:doc,window:win,$:id=>id==="touchControls"?controls:id==="touchToggle"?toggle:{open:false},setInterval(){},console});
 const text=readFileSync("src/client.js","utf8"),start=text.indexOf("const DIRECTIONS="),end=text.indexOf("applyDesktopLayout(desktopFlow);",start);
 vm.runInContext(`let W={player:{x:12,y:12}},mapView="resident",heldKeys=new Map(),keyQueue=[],keyPosition=null,keyboardSending=false,busy=false,ticks=0,flushes=0;function setView(v){mapView=v};function updateNearbyHUD(){};function revealMapForMove(){};function nearbyLocked(){return heldKeys.size>0||mapView==="resident"};function nearbyResidentView(){return [{id:"bai"}]};let quickOpened=[];function openQuickResident(id){quickOpened.push(id)};`+text.slice(start,end).replace(/async function flushKeyboard\(\)\{[\s\S]*?\n\}/,"function flushKeyboard(){flushes++}").replace(/function keyboardTick\(\)\{[\s\S]*?\n\}/,"function keyboardTick(){ticks++}")+`;globalThis.state=()=>({keys:[...heldKeys.keys()],mapView,ticks,flushes,quickOpened:[...quickOpened]});`,context);
 const send=(i,type,id=5,extra={})=>buttons[i].handlers[type]({pointerId:id,button:0,detail:1,preventDefault(){},...extra});
 return {buttons,controls,toggle,doc,win,send,state:context.state};
}
test("touch controls default on coarse pointer, opt in on desktop; shared held input releases on cancel and hide",()=>{
 const a=touchFixture(true),b=touchFixture();assert.equal(a.controls.hidden,false);assert.equal(b.controls.hidden,true);
 b.toggle.onclick();assert.equal(b.controls.hidden,false);
 a.send(0,"pointerdown",1);assert.equal(a.state().mapView,"follow");assert.deepEqual([...a.state().keys],["touch:1"]);assert.equal(a.buttons[0].captured,1);assert.equal(a.buttons[0].attrs["aria-pressed"],"true");
 a.send(3,"pointerdown",2);assert.deepEqual([...a.state().keys],["touch:1","touch:2"]);
 a.send(0,"pointercancel",1);assert.deepEqual([...a.state().keys],["touch:2"]);assert.equal(a.buttons[0].attrs["aria-pressed"],"false");
 a.toggle.onclick();assert.equal(a.controls.hidden,true);assert.equal(a.state().keys.length,0);assert.equal(a.buttons[3].attrs["aria-pressed"],"false");assert.equal(a.state().flushes,1);
});
test("touch pointerup/lost capture and blur never leave directions held or duplicate pointer click",()=>{
 const a=touchFixture(true);
 a.send(0,"pointerdown",1);a.send(0,"pointerup",1);a.send(0,"click",1);assert.equal(a.state().ticks,1);assert.equal(a.state().keys.length,0);
 a.send(1,"pointerdown",2);a.send(1,"lostpointercapture",2);assert.equal(a.state().keys.length,0);
 a.send(0,"click",1,{detail:0});assert.equal(a.state().ticks,3);assert.equal(a.state().keys.length,0);
 a.send(2,"pointerdown",3);a.win.handlers.blur();assert.equal(a.state().keys.length,0);assert.equal(a.buttons[2].attrs["aria-pressed"],"false");
 a.send(3,"pointerdown",4);a.doc.hidden=true;a.doc.handlers.visibilitychange();assert.equal(a.state().keys.length,0);
});
test("touch cancellation does not clear independently held keyboard key",()=>{
 const a=touchFixture(true);
 a.doc.handlers.keydown({key:"w",target:{tagName:"BODY"},preventDefault(){}});
 a.send(3,"pointerdown",9);a.send(3,"pointerup",9);assert.deepEqual([...a.state().keys],["w"]);
 a.doc.handlers.keyup({key:"w"});assert.equal(a.state().keys.length,0);
});

test("smart map labels preserve higher-priority actors and avoid quest marker and viewport overlap",()=>{
 const nav=navigationFixture(),r=(id,priority,left,top,right,bottom)=>({id,priority,left,top,right,bottom});
 const labels=[r("cafe",20,20,20,90,40),r("player",95,30,21,80,39),r("observed",100,110,20,180,39),r("talking",80,115,24,175,42),r("plaza",20,100,70,160,90),r("unclipped",40,210,20,260,45),r("clipped",100,-5,20,20,45)];
 const shown=nav.readableMapLabels(labels,300,200,[r("quest",0,100,65,170,100)]);
 assert.deepEqual([...shown],["observed","player","unclipped"]);assert.equal(labels.length,7);
});
test("label sorting is deterministic and uses CSS-pixel gaps at narrow map sizes",()=>{
 const nav=navigationFixture(),r=(id,l,t,rr,b)=>({id,priority:40,left:l,top:t,right:rr,bottom:b});
 const labels=[r("b",10,10,100,28),r("a",20,10,90,28),r("c",92,10,160,28),r("d",94,35,160,53),r("x",NaN,10,20,30),r("outside",164,50,204,70)];
 const first=nav.readableMapLabels(labels,170,80);
 assert.deepEqual([...first],["a","d"]);assert.deepEqual([...nav.readableMapLabels(labels.slice().reverse(),170,80)],["a","d"]);
 assert.ok(nav.readableMapLabels(labels,220,80).includes("outside"));
});

test("life highlights surface completed events buried under travel in a natural two-day rule simulation",()=>{
 const w=initialWorld(),nav=navigationFixture();
 for(let i=0;i<96;i++){
  advanceLife(w,Date.now());
  if(i===47||i===95){
   const highlights=nav.lifeEventFeed(w,false,"highlights"),all=nav.lifeEventFeed(w,false,"all");
   assert.ok(highlights.length>0);assert.equal(all.length,w.events.length);
   assert.ok(all.slice(0,3).some(x=>x.category==="travel"));
   assert.ok(all.slice(0,3).every(x=>x.category==="travel"||x.event.eventType==="aspirationCompleted"));
   assert.ok(highlights.slice(0,3).every(x=>x.highlight&&x.category!=="travel"));
   assert.ok(highlights.every(x=>w.events.some(e=>e===x.event)));
   assert.ok(highlights.some(x=>x.category==="social"||x.category==="activity"));
  }
 }
});
test("life journal separates purchase intent and completion and filters both participants by IDs, not names",()=>{
 const nav=navigationFixture(),events=[
  {id:1,at:100,kind:"npcMarket",eventType:"shoppingIntent",npcId:"hui",text:"planned"},
  {id:2,at:130,kind:"npcMarket",eventType:"shoppingCancelled",npcId:"hui",text:"cancelled"},
  {id:3,at:140,kind:"npcMarket",eventType:"npcTrade",buyerId:"hui",sellerId:"mi",text:"actual"},
  {id:4,at:150,kind:"npcMarket",eventType:"npcSupply",buyerId:"mi",sellerId:"qing",text:"actual"},
  {id:5,at:150,kind:"social",sessionId:"c5",dialogue:[{id:"bai"},{id:"cheng"}]},
  {id:6,at:180,kind:"rule",text:"蜜芽 实际成交（未结构化）"}
 ],w={events};
 const get=(filter,resident="all")=>[...nav.lifeEventFeed(w,true,filter,resident)].map(x=>x.event.id);
 assert.deepEqual(get("highlights"),[5,4,3]);assert.deepEqual(get("market","mi"),[4,3]);assert.deepEqual(get("market","qing"),[4]);assert.deepEqual(get("plans","hui"),[2,1]);assert.deepEqual(get("social","cheng"),[5]);assert.deepEqual(get("all"),[6,5,4,3,2,1]);
 assert.equal(nav.classifyLifeEvent(events[0],true).highlight,false);assert.equal(nav.classifyLifeEvent(events[1],true).highlight,false);
});
test("life journal excludes private records from town highlights, and can display only own events in either world",()=>{
 const nav=navigationFixture(),shared={id:99,at:140,kind:"daily",eventType:"aiCommissionOpened",npcId:"mi"};
 const work={id:98,at:130,kind:"profession",eventType:"professionComplete",npcId:"mi"};
 const one={id:1000000001,at:140,kind:"ai",eventType:"playerChat",text:"only1"};
 const two={id:1000000002,at:140,kind:"quest",eventType:"questCompleted",text:"only2"};
 for(const me of [one,two]){
  const w={events:[work,shared,me]};
  const feed=(filter)=>[...nav.lifeEventFeed(w,true,filter)].map(r=>r.event.id);
  assert.deepEqual(feed("highlights"),[98]);assert.deepEqual(feed("mine"),[me.id]);assert.deepEqual(feed("all"),[me.id,99,98]);assert.deepEqual(feed("plans"),[99]);
 }
 const privateEvents={events:[work,shared,{...one,id:100},{...two,id:101}]};
 assert.deepEqual([...nav.lifeEventFeed(privateEvents,false,"mine")].map(x=>x.event.id),[101,100]);
 assert.deepEqual([...nav.lifeEventFeed(privateEvents,false,"highlights")].map(x=>x.event.id),[98]);
});

test("hungry high-energy resident initiates a real shopping trip, does not eat until arrival and restores satiety once",()=>{
 const {w,mi,hui}=shoppingFixture();hui.energy=95;hui.satiety=32;
 assert.equal(shoppingCandidates(w,rulesDecisions(w))[0].id,hui.id);
 const initial=residentMarketView(mi);advanceLife(w,1000);
 assert.equal(w.shoppingTrip.reason,"hunger");assert.equal(hui.satiety,30);assert.equal(residentMarketView(mi).bread,initial.bread);
 assert.equal(w.events.find(e=>e.eventType==="shoppingIntent").shoppingReason,"hunger");assert.equal(hui.lastMeal,undefined);
 advanceLife(w,8000);assert.equal(hui.satiety,28);assert.equal(hui.lastMeal,undefined);
 advanceLife(w,15000);assert.equal(hui.satiety,66);assert.equal(residentMarketView(mi).bread,initial.bread-1);assert.equal(residentMarketView(hui).coins,1);
 const e=w.events.find(e=>e.eventType==="npcTrade");assert.equal(e.satietyGained,40);assert.equal(hui.lastMeal.eventId,e.id);assert.equal(residentNeedView(hui).hungry,false);assert.match(ruleReply(w,hui,"你饿吗").reply,/66\/100.*蜜果面包/);
 advanceLife(w,22000);assert.equal(w.events.filter(e=>e.eventType==="npcTrade").length,1);assert.ok(npcLedgerView(w).days[0].balanced);assert.equal(w.player.coins,30);
});
test("legacy appetite initializes prospectively and household meals require actual rest at home without market goods or repeat credits",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="bai");w.npcs=[n];delete n.satiety;w.minute=21*60+30;
 const step=(destination,action)=>advance(w,[{id:n.id,destination,action,goal:"测试"}],"rule");
 assert.equal(residentSatiety(n),90);step(n.home,"rest");assert.equal(n.satiety,89);assert.equal(n.lastMeal,undefined);
 n.satiety=35;step(n.home,"read");assert.equal(n.satiety,33);assert.equal(n.lastMeal,undefined);
 step(n.home,"rest");assert.equal(n.satiety,92);const meal=w.events.find(e=>e.eventType==="homeMeal");assert.equal(meal.satietyGained,60);assert.equal(n.lastMeal.eventId,meal.id);assert.equal(n.memory.find(m=>m.eventId===meal.id).type,"meal");
 n.satiety=35;step(n.home,"rest");assert.equal(n.satiety,34);assert.equal(w.events.filter(e=>e.eventType==="homeMeal").length,1);
 assert.equal(residentMarketView(n).coins,0);assert.equal(w.player.coins,30);assert.ok(npcLedgerView(w).days[0].balanced);
 assert.equal(residentNeedView(JSON.parse(JSON.stringify(n))).lastMeal.eventId,meal.id);assert.equal(ruleReply(w,n,"你饿不饿").evidenceIds[0],meal.id);
 step(n.home,"rest");assert.equal(w.events.filter(e=>e.eventType==="homeMeal").length,2); // midnight, new ration
});
test("public hunger and meal are shared atomically with independent player wallets",async()=>{
 const {db,call}=cadenceFixture();await call("/api/state?world=public","owner");
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.minute',1320,'$.npcs[0].satiety',35), last_step_ms=0 WHERE id=1").bind().run();
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=s=>({world:"public",type:"ruleStep",revision:s.revision,playerRevision:s.playerRevision});
 const rr=await Promise.all([call("/api/action","owner",body(a)),call("/api/action","guest",body(b))]);assert.ok(rr.every(r=>r.status===200));
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 const av=residentNeedView(a.world.npcs[0]);assert.deepEqual(av,residentNeedView(b.world.npcs[0]));assert.equal(av.satiety,94);
 assert.equal(a.world.events.filter(e=>e.eventType==="homeMeal"&&e.npcId==="bai").length,1);assert.equal(a.world.player.coins,30);assert.equal(b.world.player.coins,30);assert.equal(a.model.globalUsed,0);
 assert.equal(residentSatiety((await call("/api/state","owner")).j.world.npcs[0]),90);
});

function socialNeedFixture(){
 const w=initialWorld(),[a,b]=w.npcs;w.minute=720;w.npcs=[a,b];Object.assign(a,{x:5,y:7,location:"library",action:"read",energy:80,socialLevel:20});Object.assign(b,{x:13,y:7,location:"library",action:"wander",energy:80,socialLevel:75});return {w,a,b};
}
test("needy resident can arrange a legal meeting with a non-hostile acquaintance and satisfaction only recovers on reciprocal conversation",()=>{
 const {w,a,b}=socialNeedFixture();
 const c=friendMeetingCandidate(w,rulesDecisions(w));assert.deepEqual(c.needIds,[a.id]);assert.ok(c.ticks<=2);
 advanceLife(w);const intent=w.events.find(e=>e.eventType==="socialNeedMeetingIntent");assert.ok(intent);assert.equal(a.socialLevel,19);assert.equal(a.lastSocial,undefined);assert.equal(w.conversation,undefined);assert.equal(a.relationships[b.id],undefined);
 advanceLife(w);assert.equal(w.conversation?.meetingEventId,intent.id);assert.equal(a.socialLevel,18);assert.equal(a.lastSocial,undefined);
 advanceLife(w);advanceLife(w);const e=w.events.find(e=>e.kind==="social"&&e.meetingEventId===intent.id);assert.ok(e);assert.equal(e.meetingOrigin,"need");assert.equal(e.dialogue.length,4);assert.equal(a.socialLevel,51);
 assert.equal(a.lastSocial.eventId,e.id);assert.equal(b.lastSocial.eventId,e.id);assert.equal(a.lastSocial.gained,35);assert.equal(a.relationships[b.id],2);assert.equal(ruleReply(w,a,"你孤单吗").evidenceIds[0],e.id);
 assert.equal(residentSocialView(JSON.parse(JSON.stringify(a))).lastSocial.eventId,e.id);
});
test("need meetings respect negative affinity, actual work, hunger, exhaustion, routes and cancellation; no false gains",()=>{
 for(const mod of [({a,b})=>a.relationships[b.id]=-1,({w})=>w.minute=9*60,({a})=>a.satiety=18,({b})=>b.energy=22,({b})=>b.destination="cafe",({w,a})=>w.shoppingTrip={id:a.id}]){
  const f=socialNeedFixture();mod(f);assert.equal(friendMeetingCandidate(f.w,rulesDecisions(f.w)),null);
 }
 const f=socialNeedFixture();advanceLife(f.w);f.a.satiety=10;advanceLife(f.w);
 assert.equal(f.w.friendMeeting,undefined);assert.ok(f.w.events.some(e=>e.eventType==="socialNeedMeetingCancelled"));assert.equal(f.a.lastSocial,undefined);assert.equal(f.b.lastSocial,undefined);
});
test("social satisfaction old saves initialize without fake evidence and need meeting works during a mock model plan",()=>{
 const f=socialNeedFixture();delete f.b.socialLevel;assert.equal(residentSocialLevel(f.b),90);assert.equal(residentSocialView(f.b).lastSocial,null);
 // Model didn't request a meeting: the no-extra-call need fallback uses the same validated free plans.
 installLifePlan(f.w,{decisions:rulesDecisions(f.w)},"mock",1000);advanceLife(f.w,1000);assert.equal(f.w.friendMeeting.origin,"need");
 advanceLife(f.w,8000);advanceLife(f.w,15000);advanceLife(f.w,22000);assert.ok(f.w.events.some(e=>e.meetingOrigin==="need"&&e.socialGains?.length===2));
});

test("two nearby residents can greet while another pair is talking without interrupting work, changing affinity or granting repeat contact",()=>{
 const w=initialWorld(),[a,b,c,d]=w.npcs;w.npcs=[a,b,c,d];w.turn=5;
 for(const n of [a,b])Object.assign(n,{x:19,y:7,location:"cafe",action:"socialize",socialLevel:50});
 for(const n of [c,d])Object.assign(n,{x:28,y:15,location:"bakery",action:"work",socialLevel:10});
 w.conversation={participants:[{id:a.id},{id:b.id}],phase:"continuing"};
 const before=structuredClone(w.conversation);neighborGreeting(w);
 const e=w.events.find(x=>x.eventType==="neighborGreeting");
 assert.ok(e);assert.deepEqual(e.participants,[c.id,d.id]);assert.equal(e.dialogue.length,2);assert.deepEqual(w.conversation,before);
 assert.equal(c.socialLevel,30);assert.equal(d.socialLevel,30);assert.equal(c.action,"work");assert.equal(d.action,"work");assert.equal(c.relationships[d.id],undefined);assert.equal(c.memory.at(-1).type,"greeting");assert.equal(c.lastSocial.eventId,e.id);
 assert.match(ruleReply(w,c,"你孤单吗").reply,/互相问好/);
 neighborGreeting(w);w.turn+=6;w.minute+=180;neighborGreeting(w);assert.equal(w.events.filter(x=>x.eventType==="neighborGreeting").length,1);
 assert.equal(navigationFixture().classifyLifeEvent(e,false).category,"social");
});
test("greetings never appear for distant, resting, hostile, currently planned or well-socialized residents",()=>{
 for(const modify of [(a,b,w)=>{b.x=1;b.y=1},(a,b,w)=>{b.action="rest"},(a,b,w)=>{b.relationships[a.id]=-1},(a,b,w)=>{w.friendMeeting={ids:[a.id,b.id]}},(a,b,w)=>{a.socialLevel=90;b.socialLevel=90}]){
  const w=initialWorld(),[a,b]=w.npcs;w.npcs=[a,b];for(const n of [a,b])Object.assign(n,{x:19,y:7,location:"cafe",action:"work",socialLevel:20});modify(a,b,w);neighborGreeting(w);assert.ok(!w.events.some(x=>x.eventType==="neighborGreeting"));
 }
});
test("seven-day benchmark reduces isolation exposure while preserving work and bounded dialogue",()=>{
 const w=initialWorld(),seen=new Set(),participants=new Set(),needed=new Set(),allSocial=new Set();let zero=0,meanSum=0,works=0,full=0,greetings=0;
 for(let i=0;i<336;i++){
  advanceLife(w,1000+i*7000);
  for(const n of w.npcs){const level=residentSocialLevel(n);zero+=Number(level===0);meanSum+=level;if(level<=35)needed.add(n.id)}
  for(const e of w.events){if(seen.has(e.id))continue;seen.add(e.id);if(e.eventType==="professionComplete")works++;if(e.kind==="social"&&e.sessionId){full++;for(const l of e.dialogue)allSocial.add(l.id)}if(e.eventType==="neighborGreeting"){greetings++;for(const id of e.participants){participants.add(id);allSocial.add(id)}}}
 }
 // v0.44 fixed same 336-tick fixture: zero=813, mean=42.18, 60 work and 71 full chats.
 assert.ok(zero<650);assert.ok(meanSum/3360>48);assert.ok(works>=60);assert.ok(full>=70);
 // v0.61: zero=483, mean=50.21; v0.62: well-socialized Bai/Cheng no longer need a short greeting.
 assert.ok(zero<=328);assert.ok(meanSum/3360>=55.4);assert.ok(greetings>=20);assert.ok([...needed].every(id=>participants.has(id)));assert.equal(allSocial.size,10);
});

test("place directory covers all 19 actual map sites, reachable by legal paths with no mutation or invented stamp",()=>{
 const w=initialWorld(),nav=navigationFixture(),snapshot=JSON.stringify(w);
 const ids=["plaza","library","cafe","garden","cottage","pond","market","workshop","bakery","orchard","park","harbor","observatory","atelier","postoffice","meadow","tea","spring","forest"];
 for(const id of ids){
  const g=nav.placeGuide(w,id);assert.equal(g.id,id);assert.ok(g.services.length);assert.ok(nav.mapPassable(g.x,g.y));assert.equal(g.distance,nav.mapRoute(w.player,g).length);assert.equal(g.stamp,null);
 }
 assert.equal(nav.placeGuide(w,"__proto__"),null);assert.equal(nav.placeGuide(w,"farm"),null);assert.equal(JSON.stringify(w),snapshot);
});
test("location guide reports physically nearby versus distant en-route residents and independent personal stamps",()=>{
 const w=initialWorld(),nav=navigationFixture(),[a,b,c]=w.npcs;
 Object.assign(a,{x:28,y:15,location:"bakery",action:"read"});Object.assign(b,{x:29,y:8,location:"market",action:"walk",destination:"bakery"});Object.assign(c,{x:5,y:7,location:"bakery",action:"read"});
 const g=nav.placeGuide(w,"bakery");assert.ok(g.local.some(n=>n.id===a.id&&n.tiles===0));assert.ok(!g.local.some(n=>n.id===b.id||n.id===c.id));assert.ok(g.coming.some(n=>n.id===b.id&&n.tiles>0));assert.ok(!g.coming.some(n=>n.id===c.id));assert.equal(g.near,false);
 movePlayer(w,{x:28,y:15});explorationAction(w,{place:"bakery"});const arrived=nav.placeGuide(w,"bakery");assert.equal(arrived.near,true);assert.equal(arrived.distance,0);assert.equal(arrived.stamp.id,"bakery");assert.equal(nav.placeGuide(initialWorld(),"bakery").stamp,null);
});
test("building clicks resolve only actual blocked building footprint, never roads, pond, trees or river",()=>{
 const nav=navigationFixture();assert.equal(nav.placeBuildingAt(4,4),"library");assert.equal(nav.placeBuildingAt(43,12),"postoffice");assert.equal(nav.placeBuildingAt(9,31),"tea");assert.equal(nav.placeBuildingAt(5,7),null);assert.equal(nav.placeBuildingAt(12,15),null);assert.equal(nav.placeBuildingAt(20,21),null);assert.equal(nav.placeBuildingAt(3.5,4),null);
});

test("scenic tour requires ordered real visits, pays exactly once, and is independent of passport",()=>{
 const w=initialWorld();assert.equal(tourView(w).count,0);
 assert.throws(()=>tourAction(w,{place:"park"}),/顺序/);
 assert.throws(()=>tourAction(w,{place:"__proto__"}),/未知/);
 explorationAction(w,{place:"plaza"});assert.equal(tourView(w).count,0);
 tourAction(w,{place:"plaza",reward:10000});assert.equal(tourView(w).count,1);assert.equal(w.player.coins,30);
 const seq=w.seq;tourAction(w,{place:"plaza"});assert.equal(w.seq,seq);
 assert.throws(()=>tourAction(w,{place:"pond"}),/3 格内/);
 movePlayer(w,{x:12,y:16});tourAction(w,{place:"pond"});assert.equal(w.player.coins,30);
 movePlayer(w,{x:6,y:25});tourAction(w,{place:"park"});assert.equal(w.player.coins,42);
 const v=tourView(w),e=w.events.find(e=>e.eventType==="tourCompleted");
 assert.equal(v.complete,true);assert.equal(e.reward,12);assert.deepEqual(e.evidenceIds,v.history.slice(0,2).map(s=>s.eventId));
 assert.equal(explorationView(w).count,1);assert.equal(navigationFixture().classifyLifeEvent(e,false).scope,"mine");
 tourAction(w,{place:"park"});assert.equal(w.player.coins,42);assert.equal(w.events.filter(e=>e.eventType==="tourCompleted").length,1);
 assert.deepEqual(tourView(JSON.parse(JSON.stringify(w))),v);
});
test("scenic route rejects blocked coordinates and corrupted nonsequential progress",()=>{
 const w=initialWorld();w.player.tour=[{id:"pond",at:480,eventId:1}];assert.equal(tourView(w).count,0);
 tourAction(w,{place:"plaza"});Object.assign(w.player,{x:12,y:15});assert.equal(landmarkNear(w.player,"pond"),false);assert.throws(()=>tourAction(w,{place:"pond"}),/3 格内/);
});
test("public scenic reward is personal and atomic under repeated final-stop submissions",async()=>{
 const {db,call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const raw=await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first();
 a=(await call("/api/action","owner",body(a,"tour",{place:"plaza"}))).j;
 a=(await call("/api/action","owner",body(a,"move",{x:12,y:16}))).j;
 a=(await call("/api/action","owner",body(a,"tour",{place:"pond"}))).j;
 a=(await call("/api/action","owner",body(a,"move",{x:6,y:25}))).j;
 const request=body(a,"tour",{place:"park"}),rs=await Promise.all([call("/api/action","owner",request),call("/api/action","owner",request)]);
 assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(tourView(a.world).complete,true);assert.equal(a.world.player.coins,42);assert.equal(tourView(b.world).count,0);assert.equal(b.world.player.coins,30);
 assert.equal(tourView((await call("/api/state","owner")).j.world).count,0);assert.ok(!b.world.events.some(e=>e.kind==="tour"));assert.ok(b.world.visitors.every(v=>!("tour" in v)));
 assert.equal(a.model.globalUsed,0);assert.deepEqual(await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first(),raw);
});

test("nature field guide requires actual reachable location and current clock/weather, records once and no coin reward",()=>{
 const w=initialWorld();const entry=id=>natureView(w).entries.find(x=>x.id===id);
 assert.equal(natureView(w).count,0);assert.equal(entry("pond-light").available,true);assert.equal(entry("pond-light").near,false);
 assert.throws(()=>natureAction(w,{id:"pond-light",x:12,y:16,minute:480}),/3 格内/);
 movePlayer(w,{x:12,y:16});const seq=w.seq;natureAction(w,{id:"pond-light",reward:999});assert.equal(w.seq,seq+1);
 const v=natureView(w),e=w.events.find(x=>x.eventType==="natureObserved");assert.equal(v.count,1);assert.equal(e.placeId,"pond");assert.equal(e.weather,"clear");assert.equal(e.season,"spring");assert.equal(v.history[0].eventId,e.id);
 natureAction(w,{id:"pond-light"});assert.equal(w.seq,seq+1);assert.equal(w.player.coins,30);
 movePlayer(w,{x:6,y:25});assert.throws(()=>natureAction(w,{id:"park-rain",minute:1920,weather:"rain"}),/条件/);
 assert.equal(natureView(w).count,1);assert.equal(navigationFixture().classifyLifeEvent(e,false).scope,"mine");
});
test("all five observations use exclusive seasonal clock boundaries and survive history rotation",()=>{
 const w=initialWorld();
 movePlayer(w,{x:12,y:16});w.minute=1140;assert.throws(()=>natureAction(w,{id:"pond-light"}),/条件/);w.minute=360;natureAction(w,{id:"pond-light"});
 movePlayer(w,{x:6,y:25});w.minute=1440+720;natureAction(w,{id:"park-rain"});w.minute=21*1440+720;natureAction(w,{id:"park-snow"});
 movePlayer(w,{x:43,y:31});w.minute=28*1440+660;assert.throws(()=>natureAction(w,{id:"meadow-morning"}),/条件/);w.minute=28*1440+600;natureAction(w,{id:"meadow-morning"});
 movePlayer(w,{x:32,y:28});w.minute=28*1440+1139;assert.throws(()=>natureAction(w,{id:"observatory-stars"}),/条件/);w.minute=28*1440+1140;natureAction(w,{id:"observatory-stars"});
 w.events=[];const restored=JSON.parse(JSON.stringify(w));assert.equal(natureView(restored).classicComplete,true);assert.equal(natureView(restored).complete,false);assert.equal(natureView(restored).history.length,5);assert.equal(restored.player.coins,30);assert.equal(explorationView(restored).count,0);
 restored.player.natureNotes.push({id:"park-rain",at:480,eventId:999});assert.equal(natureView(restored).count,5);
 restored.minute=28*1440+480;movePlayer(restored,{x:54,y:10});natureAction(restored,{id:"spring-mist"});movePlayer(restored,{x:54,y:29});natureAction(restored,{id:"forest-chimes"});assert.equal(natureView(restored).classicComplete,true);assert.equal(natureView(restored).forestComplete,true);assert.equal(natureView(restored).complete,false);assert.equal(natureView(restored).count,7);
 const malformed=initialWorld();malformed.player.natureNotes=[{id:"park-snow",at:480,eventId:10}];assert.equal(natureView(malformed).count,0);
});
test("public nature observations are isolated and duplicate concurrent request grants one record only",async()=>{
 const {db,call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const raw=await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first();
 a=(await call("/api/action","owner",body(a,"move",{x:12,y:16}))).j;
 const req=body(a,"nature",{id:"pond-light"}),rs=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(natureView(a.world).count,1);assert.equal(natureView(b.world).count,0);assert.equal(a.world.player.coins,30);
 assert.ok(!b.world.events.some(e=>e.kind==="nature"));assert.ok(b.world.visitors.every(v=>!("natureNotes" in v)));assert.equal(natureView((await call("/api/state","owner")).j.world).count,0);assert.equal(a.model.globalUsed,0);
 assert.deepEqual(await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first(),raw);
});

test("artist story uses two selected verified nature notes, actual atelier and resident, and keeps postcard evidence and affinity",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="hui"),act=(operation,data={})=>storyAction(w,{id:"scenery-postcard",operation,...data});
 assert.equal(postcardView(w).status,"available");assert.throws(()=>act("accept"),/绘溪/);assert.throws(()=>act("draft"),/接取/);
 movePlayer(w,n);act("accept");assert.equal(storyView(w).status,"available");assert.throws(()=>act("finish"),/制作/);
 movePlayer(w,{x:44,y:8});assert.throws(()=>act("draft",{scenes:["pond-light","meadow-morning"]}),/实际收录/);
 movePlayer(w,{x:12,y:16});natureAction(w,{id:"pond-light"});movePlayer(w,{x:43,y:31});natureAction(w,{id:"meadow-morning"});
 assert.throws(()=>act("draft",{scenes:["pond-light","meadow-morning"]}),/画室/);
 movePlayer(w,{x:44,y:8});assert.throws(()=>act("draft",{scenes:["pond-light","pond-light"]}),/不同/);
 act("draft",{scenes:["meadow-morning","pond-light"],reward:10000});assert.equal(postcardView(w).status,"drafted");assert.equal(w.player.coins,30);
 assert.equal(natureView(w).count,2);assert.deepEqual(postcardView(w).selected.map(s=>s.title),["晨风花影","晴日水波"]);
 Object.assign(n,{x:29,y:8});assert.throws(()=>act("finish"),/绘溪/);movePlayer(w,n);act("finish");
 assert.equal(postcardView(w).status,"complete");assert.equal(w.player.coins,40);assert.equal(n.relationships.player,8);
 assert.throws(()=>act("finish"));assert.equal(w.player.coins,40);
 const e=w.events.find(e=>e.eventType==="storyCompleted"&&e.storyId==="scenery-postcard"),m=n.memory.find(m=>m.eventId===e.id);
 assert.equal(e.evidenceIds.length,3);assert.equal(m.storyStatus,"complete");assert.deepEqual(m.evidenceIds,e.evidenceIds);
 assert.equal(retrieve(n,"你还记得风景明信片吗？")[0].eventId,e.id);assert.equal(ruleReply(w,n,"你还记得风景明信片吗？").evidenceIds[0],e.id);assert.match(ruleReply(w,n,"明信片").reply,/晨风花影.*晴日水波/);
 assert.match(ruleReply(w,w.npcs.find(n=>n.id==="ye"),"明信片").reply,/没有亲历/);assert.equal(storyView(w).status,"available");
 for(let i=0;i<60;i++)remember(n,{id:100+i,at:w.minute+i,text:"日常观察"+i});assert.ok(n.memory.some(s=>s.eventId===e.id));
 assert.equal(postcardView(JSON.parse(JSON.stringify(w))).completionEventId,e.id);
});
test("artist story rejects cross-type and unsafe note inputs",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="hui");movePlayer(w,n);
 storyAction(w,{id:"scenery-postcard",operation:"accept"});
 assert.throws(()=>storyAction(w,{id:"scenery-postcard",operation:"draft",scenes:null}));
 assert.throws(()=>storyAction(w,{id:"scenery-postcard",operation:"press"}),/未知/);
 assert.equal(postcardView(w).status,"accepted");
 assert.match(ruleReply(w,n,"还记得明信片故事吗？").reply,/约好了/);
 assert.match(ruleReply(w,n,"月光标本").reply,/没有亲历/);
});
test("public artist story has isolated memories, selected observations and one-time atomic reward",async()=>{
 const {db,call}=cadenceFixture(),req=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const raw=await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first();
 const doAct=async(type,extra)=>{const r=await call("/api/action","owner",req(a,type,extra));assert.equal(r.status,200,r.j.error);a=r.j;};
 const n=a.world.npcs.find(n=>n.id==="hui");await doAct("move",{x:n.x,y:n.y});await doAct("story",{id:"scenery-postcard",operation:"accept"});
 await doAct("move",{x:12,y:16});await doAct("nature",{id:"pond-light"});await doAct("move",{x:43,y:31});await doAct("nature",{id:"meadow-morning"});
 await doAct("move",{x:44,y:8});await doAct("story",{id:"scenery-postcard",operation:"draft",scenes:["pond-light","meadow-morning"]});
 await doAct("move",{x:n.x,y:n.y});
 const finish=req(a,"story",{id:"scenery-postcard",operation:"finish"}),rs=await Promise.all([call("/api/action","owner",finish),call("/api/action","owner",finish)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(postcardView(a.world).status,"complete");assert.equal(a.world.player.coins,40);assert.equal(postcardView(b.world).status,"available");assert.equal(b.world.player.coins,30);
 assert.equal(b.world.npcs.find(n=>n.id==="hui").relationships.player,0);assert.ok(!b.world.npcs.find(n=>n.id==="hui").memory.some(m=>m.storyId==="scenery-postcard"));
 assert.ok(b.world.visitors.every(v=>!("postcardStory" in v)));assert.ok(!b.world.events.some(e=>e.storyId==="scenery-postcard"));
 assert.equal(postcardView((await call("/api/state","owner")).j.world).status,"available");assert.equal(a.model.globalUsed,0);assert.deepEqual(await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first(),raw);
});

test("resident aspirations start prospectively, count only matching actual distinct days, complete with evidence and retain history",()=>{
 const w=initialWorld(),[a,b,c]=w.npcs;w.minute=480;b.socialLevel=10;c.satiety=15;
 startResidentAspirations(w);assert.equal(residentAspiration(w,a).kind,"craft");assert.equal(residentAspiration(w,b).kind,"social");assert.equal(residentAspiration(w,c).kind,"wellness");
 const before=w.seq;progressResidentAspirations(w,[{id:before+1,at:479,eventType:"professionComplete",npcId:a.id},{id:before+2,at:480,eventType:"departure",npcId:a.id}]);assert.equal(residentAspiration(w,a).progress.length,0);
 function simulate(e){w.seq=Math.max(w.seq,e.id);w.minute=e.at;progressResidentAspirations(w,[e])}
 simulate({id:10,at:540,eventType:"professionComplete",npcId:a.id});
 simulate({id:11,at:600,eventType:"professionComplete",npcId:a.id});assert.equal(residentAspiration(w,a).progress.length,1);
 simulate({id:12,at:630,kind:"social",dialogue:[{id:b.id},{id:a.id}],eventType:"neighborGreeting"});assert.equal(residentAspiration(w,b).progress.length,0);
 simulate({id:13,at:660,kind:"social",sessionId:"social-1",dialogue:[{id:b.id}]});assert.equal(residentAspiration(w,b).progress.length,0);
 simulate({id:14,at:690,kind:"social",sessionId:"social-2",dialogue:[{id:b.id},{id:a.id}]});assert.equal(residentAspiration(w,b).progress.length,1);
 simulate({id:15,at:720,eventType:"npcTrade",buyerId:c.id,satietyGained:0});assert.equal(residentAspiration(w,c).progress.length,0);
 simulate({id:16,at:750,eventType:"homeMeal",npcId:c.id});assert.equal(residentAspiration(w,c).progress.length,1);
 simulate({id:17,at:1440+540,eventType:"professionComplete",npcId:a.id});const g=residentAspiration(w,a);assert.equal(g.complete,true);assert.equal(g.progress.length,2);const e=w.events.find(e=>e.id===g.completedEventId);assert.deepEqual(e.evidenceIds,[10,17]);assert.equal(a.memory.find(m=>m.eventId===e.id).type,"aspiration");assert.equal(ruleReply(w,a,"你的三日目标是什么？").evidenceIds[0],e.id);assert.match(ruleReply(w,a,"你的三日目标是什么？").reply,/我的三日生活目标/);
 simulate({id:19,at:1440+600,eventType:"professionComplete",npcId:a.id});assert.equal(w.events.filter(e=>e.eventType==="aspirationCompleted").length,1);
 w.minute=3*1440;startResidentAspirations(w);assert.equal(residentAspiration(w,a).history[0].complete,true);assert.equal(residentAspiration(w,b).history[0].complete,false);assert.equal(residentAspiration(w,a).progress.length,0);assert.equal(residentAspiration(w,a).untilDay,6);
 assert.equal(residentAspiration(JSON.parse(JSON.stringify(w)),JSON.parse(JSON.stringify(a))).history[0].completedEventId,e.id);
});
test("seven-day simulation fulfills aspirations while preserving profession and meals and bounded social activity",()=>{
 const w=initialWorld(),seen=new Set(),goals=new Set(),kinds=new Set();let work=0,chat=0,meals=0,greetings=0,completed=0;
 for(let i=0;i<336;i++){
  advanceLife(w,1000+i*7000);
  for(const n of w.npcs){const v=residentAspiration(w,n);kinds.add(v.kind);assert.ok(v.progress.length<=2);assert.ok(v.history.length<=3);}
  for(const e of w.events){if(seen.has(e.id))continue;seen.add(e.id);if(e.eventType==="professionComplete")work++;if(e.kind==="social"&&e.sessionId)chat++;if(["homeMeal","npcTrade","bakerySelfMeal","neighborMeal"].includes(e.eventType))meals++;if(e.eventType==="neighborGreeting")greetings++;if(e.eventType==="aspirationCompleted"){completed++;goals.add(e.npcId);assert.equal(e.evidenceIds.length,2);assert.ok(e.evidenceIds.every(id=>seen.has(id)));}}
 }
 assert.ok(work>=60);assert.ok(meals>=86);assert.ok(chat>=70);// Greeting count dropped from 19 to 15 after the postal worker gained legitimate wages; long chats stayed at 70.
 assert.ok(greetings>=15);assert.ok(completed>=15);assert.ok(goals.size>=8);// With regular postal wages, this natural run no longer starts a wellness aspiration; the targeted test above still covers it.
 assert.deepEqual([...kinds].sort(),["craft","social"]);assert.equal(w.player.coins,30);
});
test("public aspirations synchronize shared facts without touching players, and old private save starts prospectively",async()=>{
 const {db,call}=cadenceFixture();await call("/api/state?world=public","owner");
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 assert.equal(residentAspiration(a.world,a.world.npcs[0]),null);
 const r=await call("/api/action","owner",{world:"public",type:"ruleStep",revision:a.revision,playerRevision:a.playerRevision});assert.equal(r.status,200);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.deepEqual(a.world.npcs.map(n=>n.aspiration),b.world.npcs.map(n=>n.aspiration));assert.equal(a.world.npcs[0].aspiration.kind,"craft");assert.equal(a.world.player.coins,30);assert.equal(b.world.player.coins,30);
 const own=(await call("/api/state","owner")).j;assert.equal(residentAspiration(own.world,own.world.npcs[0]),null);assert.equal(a.model.globalUsed,0);
});

function goalVisitFixture(){
 const f=socialNeedFixture();f.a.socialLevel=20;f.a.satiety=90;f.b.satiety=90;startResidentAspirations(f.w);f.a.socialLevel=60;return f;
}
test("unfinished social aspiration initiates a real short visit even without immediate need, but only actual reciprocal conversation advances it",()=>{
 const {w,a,b}=goalVisitFixture(),v=residentAspiration(w,a);assert.equal(v.kind,"social");assert.equal(v.progress.length,0);assert.equal(a.relationships[b.id],undefined);
 const c=friendMeetingCandidate(w,rulesDecisions(w));assert.deepEqual(c.goalIds,[a.id]);assert.equal(c.needIds,undefined);assert.ok(c.ticks<=3);
 advanceLife(w,1000);const intent=w.events.find(e=>e.eventType==="aspirationMeetingIntent");assert.ok(intent);assert.equal(w.friendMeeting.origin,"aspiration");assert.equal(residentAspiration(w,a).progress.length,0);
 for(let i=1;i<=5&&!w.events.some(e=>e.meetingOrigin==="aspiration");i++)advanceLife(w,1000+i*7000);
 const closed=w.events.find(e=>e.meetingOrigin==="aspiration");assert.ok(closed);assert.equal(closed.meetingEventId,intent.id);assert.ok(closed.evidenceIds.includes(intent.id));assert.equal(new Set(closed.dialogue.map(l=>l.id)).size,2);
 assert.equal(residentAspiration(w,a).progress[0].eventId,closed.id);assert.ok(a.memory.some(m=>m.eventId===closed.id&&m.evidenceIds.includes(intent.id)));assert.equal(w.lastGoalVisitDay,Math.floor(w.minute/1440));assert.equal(w.events.filter(e=>e.eventType==="aspirationMeetingIntent").length,1);
});
test("goal visit must respect routine, food, hostile ties, existing agendas and attempt caps; cancel without progress",()=>{
 for(const change of [({a,b})=>a.relationships[b.id]=-1,({w})=>w.minute=9*60,({a})=>a.satiety=18,({a})=>a.energy=25,({w,a})=>w.lifePlan={agendas:[{id:a.id,stage:"first"}]},({w})=>w.lastGoalVisitDay=Math.floor(w.minute/1440),({w,a})=>a.lastGoalVisitDay=Math.floor(w.minute/1440)]){
  const f=goalVisitFixture();change(f);assert.equal(friendMeetingCandidate(f.w,rulesDecisions(f.w)),null);
 }
 const f=goalVisitFixture();advanceLife(f.w,1000);f.a.satiety=10;advanceLife(f.w,8000);
 assert.ok(f.w.events.some(e=>e.eventType==="aspirationMeetingCancelled"));assert.equal(residentAspiration(f.w,f.a).progress.length,0);
});
test("two-week natural simulation verifies goal-directed appointments and preserves underlying work",()=>{
 const w=initialWorld(),seen=new Set(),intents=new Map(),closed=new Set();let work=0,chat=0,meal=0;
 for(let i=0;i<672;i++){advanceLife(w,1000+i*7000);for(const e of w.events){if(seen.has(e.id))continue;seen.add(e.id);
  if(e.eventType==="professionComplete")work++;if(e.kind==="social"&&e.sessionId)chat++;if(["homeMeal","npcTrade","bakerySelfMeal","neighborMeal"].includes(e.eventType))meal++;
  if(e.eventType==="aspirationMeetingIntent"){assert.ok(![...intents.values()].some(x=>Math.floor(x.at/1440)===Math.floor(e.at/1440)));intents.set(e.id,e);}
  if(e.meetingOrigin==="aspiration"){assert.ok(intents.has(e.meetingEventId));assert.ok(e.evidenceIds.includes(e.meetingEventId));assert.equal(new Set(e.dialogue.map(l=>l.id)).size,2);closed.add(e.meetingEventId)}
 }}
 assert.ok(intents.size>=2);assert.ok(closed.size>=2);assert.ok(work>=119);assert.ok(chat>=140);assert.ok(meal>=167);assert.equal(w.player.coins,30);
});

function hobbyFixture(){
 const w=initialWorld();w.minute=15*60;const n=w.npcs.find(n=>n.id==="lan");w.npcs=[n];
 Object.assign(n,{x:18,y:15,location:"garden",action:"wander",energy:85,satiety:90,socialLevel:90,professionDay:{day:0,minutes:60,eventId:1,completedAt:600}});
 return {w,n};
}
test("role-specific hobby requires real route and full stationary half-hour, stores evidence and no player reward",()=>{
 const {w,n}=hobbyFixture(),c=hobbyCandidates(w,rulesDecisions(w));assert.equal(c[0].id,n.id);assert.equal(c[0].place,"pond");assert.ok(c[0].steps<=10);
 advanceLife(w,1000);const intent=w.events.find(e=>e.eventType==="hobbyIntent");assert.ok(intent);assert.equal(hobbyView(w,n).last,null);
 for(let i=1;i<=3&&!hobbyView(w,n).last;i++)advanceLife(w,1000+i*7000);
 const last=hobbyView(w,n).last;assert.ok(last);const done=w.events.find(e=>e.id===last.eventId),arrived=w.events.find(e=>e.id===done.evidenceIds[1]);assert.equal(done.minutes,30);assert.equal(done.at-arrived.at,30);assert.equal(done.evidenceIds[0],intent.id);assert.equal(n.location,"pond");assert.equal(w.player.coins,30);
 assert.equal(ruleReply(w,n,"你的爱好是什么？").evidenceIds[0],done.id);assert.ok(n.memory.some(m=>m.eventId===done.id&&m.evidenceIds.includes(intent.id)));assert.equal(hobbyView(JSON.parse(JSON.stringify(w)),JSON.parse(JSON.stringify(n))).last.eventId,done.id);
 assert.equal(hobbyCandidates(w,rulesDecisions(w)).length,0);
});
test("hobby plans protect job, urgent needs, schedules and cancel if a higher priority arises",()=>{
 for(const change of [({n})=>n.professionDay=null,({n})=>n.energy=25,({n})=>n.satiety=20,({n})=>n.socialLevel=30,({w})=>w.minute=9*60,({w,n})=>w.shoppingTrip={id:n.id},({w,n})=>w.lifePlan={agendas:[{id:n.id,stage:"first"}]}]){
  const f=hobbyFixture();change(f);assert.equal(hobbyCandidates(f.w,rulesDecisions(f.w)).length,0);
 }
 const f=hobbyFixture();advanceLife(f.w,1000);f.n.satiety=15;advanceLife(f.w,8000);
 assert.ok(f.w.events.some(e=>e.eventType==="hobbyCancelled"));assert.equal(hobbyView(f.w,f.n).last,null);assert.equal(f.w.hobbyTrip,undefined);
 const second=hobbyFixture();const artist=initialWorld().npcs.find(n=>n.id==="hui");assert.match(hobbyView(second.w,artist).label,/写生/);assert.notEqual(hobbyView(second.w,artist).label,hobbyView(second.w,second.n).label);
});
test("fourteen-day integrated simulation preserves core lifecycle and records at least four actual hobby experiences",()=>{
 const w=initialWorld(),seen=new Set(),intents=new Map(),done=new Set();let work=0,chat=0,meals=0,goalMeet=0;
 for(let i=0;i<672;i++){advanceLife(w,1000+i*7000);
  for(const e of w.events){if(seen.has(e.id))continue;seen.add(e.id);if(e.eventType==="professionComplete")work++;if(e.kind==="social"&&e.sessionId)chat++;if(["homeMeal","npcTrade","bakerySelfMeal","neighborMeal"].includes(e.eventType))meals++;if(e.meetingOrigin==="aspiration")goalMeet++;
   if(e.eventType==="hobbyIntent"){assert.ok(![...intents.values()].some(x=>Math.floor(x.at/1440)===Math.floor(e.at/1440)));intents.set(e.id,e);}
   if(e.eventType==="hobbyCompleted"){assert.ok(intents.has(e.evidenceIds[0]));assert.ok(seen.has(e.evidenceIds[1]));assert.equal(e.minutes,30);done.add(e.evidenceIds[0]);}
  }
 }
 assert.ok(work>=119);assert.ok(chat>=140);assert.ok(meals>=168);assert.ok(goalMeet>=2);assert.ok(done.size>=4);assert.equal(w.player.coins,30);
});

function focusFixture(){
 const w=initialWorld(),lan=w.npcs.find(n=>n.id==="lan"),mi=w.npcs.find(n=>n.id==="mi");w.npcs=[lan,mi];w.minute=1440+660;
 for(const n of [lan,mi])Object.assign(n,{x:28,y:15,location:"bakery",action:"work",energy:80,satiety:80,socialLevel:80});
 lan.aspiration={kind:"craft",startedAt:480,untilDay:3,progress:[]};
 mi.aspiration={kind:"craft",startedAt:480,untilDay:3,progress:[{eventId:1,at:600,label:"面包房烘焙"}]};
 const plans=w.npcs.map(n=>({id:n.id,destination:"bakery",action:"work",goal:"实际工作",say:""}));
 const exchange=[{id:lan.id,text:"现在聊聊吗？"},{id:mi.id,text:"可以聊几句。"}];
 return {w,lan,mi,plans,exchange};
}
test("last-half-hour career focus gates new rule and mock model long sessions, then rechecks real proximity next tick",()=>{
 for(const source of ["rule","ai"]){
  const {w,lan,mi,plans,exchange}=focusFixture();advance(w,plans,source,exchange);
  assert.equal(professionView(w,lan).minutes,30);assert.equal(professionFocus(w,lan),true);assert.equal(w.conversation,undefined);assert.equal(w.socialInvitation,undefined);assert.equal(w.focusDeferred.key,"lan|mi");
  const wallet=w.player.coins;recordChat(w,lan,{reply:"我正在工作，但可以聊。"},"你好","rule");assert.equal(lan.chat.length,2);assert.equal(w.player.coins,wallet);
  advance(w,plans,"rule");assert.equal(professionView(w,lan).complete,true);assert.equal(professionFocus(w,lan),false);assert.ok(w.conversation?.participants.some(p=>p.id===lan.id));assert.equal(w.focusDeferred,undefined);
 }
});
test("focus is limited to imminent work boundary and preserves short greetings, active conversations and urgent needs",()=>{
 const {w,lan,mi,plans}=focusFixture();mi.socialLevel=12;advance(w,plans,"rule");
 assert.equal(professionFocus(w,lan),true);assert.ok(w.events.some(e=>e.eventType==="neighborGreeting"));assert.equal(w.conversation,undefined);
 const active=focusFixture();active.w.conversation={id:"social-test-focus",participants:[{id:active.lan.id,name:active.lan.name},{id:active.mi.id,name:active.mi.name}],topic:{key:"daily",label:"聊聊今天的生活",evidenceIds:[]},phase:"continuing",openedTurn:0,openedAt:active.w.minute,expiresTurn:3,dialogue:[{id:active.lan.id,name:active.lan.name,text:"早",source:"rule"},{id:active.mi.id,name:active.mi.name,text:"你好",source:"rule"}]};
 advance(active.w,active.plans,"rule");assert.equal(active.w.conversation?.id,"social-test-focus");assert.equal(professionView(active.w,active.lan).minutes,0);
 const hungry=focusFixture();hungry.lan.satiety=18;advance(hungry.w,hungry.plans,"rule");assert.equal(professionFocus(hungry.w,hungry.lan),false);
 const early=focusFixture();early.w.minute=1440+600;advance(early.w,early.plans,"rule");assert.equal(professionFocus(early.w,early.lan),false);
});
test("natural fourteen-day focus rescues career target without suppressing overall social diversity",()=>{
 const w=initialWorld(),seen=new Set(),pairs=new Set(),last=new Map(),career=[0,0];let work=0,chat=0,meal=0,lanDays=[],defer=0;
 for(let i=0;i<672;i++){advanceLife(w,1000+i*7000);if(w.focusDeferred)defer++;
  for(const n of w.npcs){const g=residentAspiration(w,n),old=last.get(n.id);if(old&&g&&old.startedAt!==g.startedAt&&old.kind==="craft"){career[1]++;career[0]+=+old.complete}if(g)last.set(n.id,g)}
  for(const e of w.events){if(seen.has(e.id))continue;seen.add(e.id);if(e.eventType==="professionComplete"){work++;if(e.npcId==="lan")lanDays.push(e.professionDay+1)}if(e.kind==="social"&&e.sessionId){chat++;pairs.add([...new Set(e.dialogue.map(l=>l.id))].sort().join("|"))}if(["homeMeal","npcTrade","bakerySelfMeal","neighborMeal"].includes(e.eventType))meal++;}
 }
 assert.ok(defer>=1);assert.ok(career[1]>=26);assert.ok(career[0]>=24&&career[0]/career[1]>=24/26);assert.ok(lanDays.includes(5));assert.ok(work>=120);assert.ok(chat>=140);assert.ok(pairs.size>=17);assert.ok(meal>=170);
});


test("starter journal tracks actual personal save progress without awarding or mutating anything",()=>{
 const w=initialWorld(),other=initialWorld();
 assert.equal(starterView(w).count,0);assert.equal(starterView(w).next.id,"stamp");
 // Simply standing at plaza does not count; real stamp does.
 const before=JSON.stringify(w);starterView(w);assert.equal(JSON.stringify(w),before);
 explorationAction(w,{place:"plaza"});assert.equal(starterView(w).count,1);assert.equal(starterView(w).next.id,"accept");
 movePlayer(w,{x:5,y:7});questAction(w,"bai");assert.equal(starterView(w).count,2);assert.equal(starterView(w).next.id,"deliver");
 movePlayer(w,{x:19,y:7});questAction(w,"cheng");assert.equal(starterView(w).count,3);assert.equal(w.player.coins,50);
 movePlayer(w,{x:28,y:15});economyAction(w,{operation:"buy",item:"honeyBread"});
 const end=starterView(w);assert.equal(end.count,4);assert.equal(end.complete,true);assert.equal(end.next,null);assert.equal(w.player.coins,47);
 assert.deepEqual(starterView(JSON.parse(JSON.stringify(w))),end);
 assert.equal(starterView(other).count,0);
});

test("starter progress accepts actual out-of-order discovery and legacy evidence, not invalid stamps or guessed visits",()=>{
 const w=initialWorld();w.player.exploration=[{id:"plaza",at:0,eventId:0},{id:"unknown",at:480,eventId:2}];
 w.player.inventory={silverfish:1};assert.equal(starterView(w).count,1);assert.equal(starterView(w).next.id,"stamp");assert.equal(starterView(w).steps[3].done,true);
 w.quest.status="complete";assert.equal(starterView(w).count,3);
 explorationAction(w,{place:"plaza"});assert.equal(starterView(w).complete,true);
 // Historic acquisitions remain even if sold or gifted.
 w.player.inventory={};w.player.collection={acquired:{silverfish:1}};assert.equal(starterView(w).complete,true);
});


test("nearby interaction lists actual residents at radius three in deterministic order, not visitors or predicted position",()=>{
 const w=initialWorld();w.player.x=12;w.player.y=12;
 const [a,b,c,d]=w.npcs;
 Object.assign(a,{x:12,y:12});Object.assign(b,{x:13,y:12});Object.assign(c,{x:12,y:13});Object.assign(d,{x:15,y:12});
 w.npcs=[d,c,b,a];w.visitors=[{id:"remote-test",x:12,y:12}];w.player.predicted={x:50,y:35};
 const before=JSON.stringify(w),v=nearbyResidentView(w);
 assert.equal(v[0].id,a.id);assert.equal(v[0].distance,0);assert.equal(v[0].book,"accept");
 assert.deepEqual(v.slice(1,3).map(x=>x.id),[b.id,c.id].sort());assert.equal(v.at(-1).distance,3);
 assert.ok(!v.some(x=>x.id==="remote-test"));assert.equal(JSON.stringify(w),before);
 w.player.x=16;w.player.y=12;assert.ok(!nearbyResidentView(w).some(x=>x.id===a.id));
});

test("nearby quest context follows real quest state, and server still rejects out-of-range actions",()=>{
 const w=initialWorld();movePlayer(w,{x:5,y:7});
 assert.equal(nearbyResidentView(w).find(x=>x.id==="bai").book,"accept");
 questAction(w,"bai");assert.equal(nearbyResidentView(w).find(x=>x.id==="bai").book,null);
 assert.throws(()=>questAction(w,"cheng"),/居民身边/);
 movePlayer(w,{x:19,y:7});assert.equal(nearbyResidentView(w).find(x=>x.id==="cheng").book,"deliver");
 questAction(w,"cheng");assert.equal(nearbyResidentView(w).find(x=>x.id==="cheng").book,null);
 assert.equal(w.player.coins,50);assert.equal(nearbyResidentView(null).length,0);
});


test("E only opens nearby interaction in player view, not while moving, typing, repeating or using modifier shortcuts",()=>{
 const a=touchFixture(true),send=(key,extra={})=>a.doc.handlers.keydown({key,target:{tagName:"BODY"},preventDefault(){},...extra});
 send("e");assert.equal(a.state().quickOpened.length,0);
 send("w");send("e");assert.equal(a.state().quickOpened.length,0);a.doc.handlers.keyup({key:"w"});
 send("e",{target:{tagName:"INPUT"}});send("e",{repeat:true});send("e",{ctrlKey:true});assert.equal(a.state().quickOpened.length,0);
 send("e");assert.deepEqual([...a.state().quickOpened],["bai"]);
});


test("sharing a player-owned meal requires actual hunger, stationary proximity and inventory, counts only once daily",()=>{
 const w=initialWorld(),n=w.npcs[0];movePlayer(w,{x:5,y:7});w.player.inventory={honeyBread:2};
 const action={npc:n.id,item:"honeyBread"};
 assert.throws(()=>shareMealAction(w,action),/不需要/);n.satiety=20;n.destination="plaza";
 assert.throws(()=>shareMealAction(w,action),/停下/);delete n.destination;movePlayer(w,{x:12,y:12});
 assert.throws(()=>shareMealAction(w,action),/附近/);movePlayer(w,{x:5,y:7});
 assert.throws(()=>shareMealAction(w,{...action,quantity:2}));assert.equal(w.player.inventory.honeyBread,2);
 const market=npcLedgerView(w);assert.equal(shareMealView(w,n).eligible,true);
 shareMealAction(w,action);assert.equal(n.satiety,60);assert.equal(w.player.inventory.honeyBread,1);assert.equal(w.player.coins,30);
 assert.equal(n.relationships.player,2);assert.equal(npcLedgerView(w).now.coins,market.now.coins);assert.equal(npcLedgerView(w).now.bread,market.now.bread);
 const e=w.events.find(e=>e.eventType==="travelerMeal");assert.equal(n.lastMeal.eventId,e.id);assert.equal(ruleReply(w,n,"你饿不饿").evidenceIds[0],e.id);
 n.satiety=0;assert.throws(()=>shareMealAction(w,action),/今日/);assert.equal(w.player.inventory.honeyBread,1);
 w.minute+=1440;shareMealAction(w,action);assert.equal(n.satiety,40);assert.equal(w.player.inventory.honeyBread,undefined);
});

test("public shared meal debits exactly one simultaneous contributor, hides personal memory and preserves the private world",async()=>{
 const {db,call}=cadenceFixture();
 const ids=["owner","guest"];for(const id of ids)await call("/api/state?world=public",id);
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.npcs[0].satiety',20) WHERE id=1").bind().run();
 for(const id of ids)await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',5,'$.player.y',7,'$.player.inventory.honeyBread',1) WHERE user_id=?").bind(id).run();
 const states=await Promise.all(ids.map(async id=>(await call("/api/state?world=public",id)).j));
 const body=s=>({type:"shareMeal",world:"public",revision:s.revision,playerRevision:s.playerRevision,npc:"bai",item:"honeyBread"});
 const results=await Promise.all(ids.map((id,i)=>call("/api/action",id,body(states[i]))));
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 const winner=results[0].status===200?0:1,loser=1-winner;
 const views=await Promise.all(ids.map(async id=>(await call("/api/state?world=public",id)).j));
 for(const s of views){assert.equal(s.world.npcs[0].satiety,60);assert.equal(s.world.events.filter(e=>e.eventType==="travelerMeal").length,1);assert.equal(s.model.globalUsed,0);assert.equal(s.world.player.coins,30);assert.ok(!("mealCommit" in s.world));}
 assert.equal(views[winner].world.player.inventory.honeyBread,undefined);
 assert.equal(views[loser].world.player.inventory.honeyBread,1);
 assert.equal(views[winner].world.npcs[0].relationships.player,2);assert.equal(views[loser].world.npcs[0].relationships.player,0);
 assert.equal(views[winner].world.events.filter(e=>e.eventType==="mealContribution").length,1);
 assert.equal(views[loser].world.events.filter(e=>e.eventType==="mealContribution").length,0);
 assert.ok(!views[loser].world.npcs[0].memory.some(m=>m.eventId>=1000000000));
 assert.equal((await call("/api/action",ids[loser],body(views[loser]))).status,400);
 assert.equal((await call("/api/state?world=public",ids[loser])).j.world.player.inventory.honeyBread,1);
 assert.equal((await call("/api/state",ids[winner])).j.world.npcs[0].satiety,90);
});

test("failed D1 batch rolls back private debit and avoids partial shared meal",async()=>{
 const {db,call}=cadenceFixture();await call("/api/state?world=public","owner");
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.npcs[0].satiety',20) WHERE id=1").bind().run();
 await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',5,'$.player.y',7,'$.player.inventory.honeyBread',1) WHERE user_id='owner'").bind().run();
 const s=(await call("/api/state?world=public","owner")).j;
 const orig=db.batch;db.batch=async stmts=>orig([stmts[0],db.prepare("SELECT * FROM non_existent_transaction_fixture").bind()]);
 const r=await call("/api/action","owner",{world:"public",type:"shareMeal",revision:s.revision,playerRevision:s.playerRevision,npc:"bai",item:"honeyBread"});assert.notEqual(r.status,200);
 db.batch=orig;const after=(await call("/api/state?world=public","owner")).j;assert.equal(after.world.player.inventory.honeyBread,1);assert.equal(after.world.npcs[0].satiety,20);assert.equal(after.playerRevision,s.playerRevision);assert.equal(after.revision,s.revision);
});

function communityBakeryFixture(){
 const w=initialWorld(),seller=w.npcs.find(n=>n.id==="mi"),recipient=w.npcs.find(n=>n.id==="post"),other=w.npcs.find(n=>n.id==="bai");w.minute=660;w.npcs=[seller,recipient,other];
 for(const n of w.npcs)Object.assign(n,{x:28,y:15,location:"bakery",action:"socialize",energy:70});
 seller.residentMarket={coins:9,bread:6};seller.satiety=35;recipient.residentMarket={coins:0};recipient.satiety=20;other.residentMarket={coins:0};other.satiety=90;
 const plans=w.npcs.map(n=>({id:n.id,destination:"bakery",action:"socialize",goal:"在面包坊休息",say:""}));return {w,seller,recipient,other,plans};
}
test("bakery self meal precedes emergency charity, consumes actual stock, preserves currency and uses one loaf per tick",()=>{
 const {w,seller,recipient,plans}=communityBakeryFixture(),coins=npcLedgerView(w).now.coins;
 advance(w,plans,"rule");let events=w.events.filter(e=>["bakerySelfMeal","neighborMeal"].includes(e.eventType));
 assert.equal(events.length,1);assert.equal(events[0].eventType,"bakerySelfMeal");assert.equal(seller.satiety,73);assert.equal(residentMarketView(seller).bread,5);
 advance(w,plans,"rule");events=w.events.filter(e=>["bakerySelfMeal","neighborMeal"].includes(e.eventType));
 assert.equal(events.length,2);const e=events[1];assert.equal(e.eventType,"neighborMeal");assert.equal(e.npcId,"post");assert.equal(recipient.satiety,56);assert.equal(seller.relationships.post,2);assert.equal(recipient.relationships.mi,2);
 assert.equal(residentMarketView(seller).bread,4);assert.equal(npcLedgerView(w).now.coins,coins);assert.equal(w.player.coins,30);assert.equal(w.player.inventory.honeyBread,undefined);
 const day=npcLedgerView(w).days[0];assert.equal(day.stats.selfMealCount,1);assert.equal(day.stats.communityMealCount,1);assert.equal(day.stats.breadEaten,2);assert.equal(day.stats.breadRevenue,0);assert.equal(day.stats.saleCount,0);assert.equal(day.balanced,true);
 assert.equal(recipient.lastMeal.eventId,e.id);assert.equal(ruleReply(w,recipient,"你饿吗").evidenceIds[0],e.id);assert.ok(seller.memory.some(m=>m.eventId===e.id));
 recipient.satiety=0;seller.satiety=0;advance(w,plans,"rule");assert.equal(w.events.filter(x=>["bakerySelfMeal","neighborMeal"].includes(x.eventType)).length,2);
});
test("normal paid sales retain priority; emergency aid requires actual staffed bakery, stock reserve, hunger, low funds and non-hostility",()=>{
 const f=communityBakeryFixture();f.other.residentMarket={coins:3};f.other.satiety=20;advance(f.w,f.plans,"rule");assert.equal(f.w.events.filter(e=>e.eventType==="npcTrade").length,1);assert.equal(f.w.events.filter(e=>["bakerySelfMeal","neighborMeal"].includes(e.eventType)).length,0);
 const invalid=[
  ({seller})=>{seller.x=27},
  ({seller})=>{seller.destination="cafe"},
  ({seller})=>{seller.residentMarket.bread=3},
  ({recipient})=>{recipient.satiety=30},
  ({recipient})=>{recipient.x=27},
  ({seller,recipient})=>{seller.relationships[recipient.id]=-1},
  ({seller,recipient})=>{recipient.relationships[seller.id]=-1},
  ({seller})=>{seller.lastCommunityMealDay=0},
  ({seller})=>{seller.satiety=10},
 ];
 for(const alter of invalid){
  const f=communityBakeryFixture();f.seller.satiety=70;alter(f);f.seller.lastBakerySelfMealDay=0;
  const stock=residentMarketView(f.seller).bread;residentMarketTick(f.w);assert.equal(residentMarketView(f.seller).bread,stock);assert.ok(!f.w.events.some(e=>e.eventType==="neighborMeal"));
 }
});
test("natural two-week simulation reduces hunger without fabricated stock, paid-sale displacement or lost core interactions",()=>{
 const w=initialWorld(),seen=new Set();let zero=0,hungry=0,self=0,aid=0,paid=0,work=0,chat=0,meals=0;
 for(let i=0;i<672;i++){advanceLife(w,1000+i*7000);for(const n of w.npcs){zero+=n.satiety===0;hungry+=n.satiety<=45}
  for(const e of w.events){if(seen.has(e.id))continue;seen.add(e.id);if(e.eventType==="bakerySelfMeal")self++;if(e.eventType==="neighborMeal")aid++;if(e.eventType==="npcTrade")paid++;if(["homeMeal","npcTrade","bakerySelfMeal","neighborMeal"].includes(e.eventType))meals++;if(e.eventType==="professionComplete")work++;if(e.kind==="social"&&e.sessionId)chat++;}
  assert.ok(npcLedgerView(w).days.every(d=>d.balanced));
 }
 // The recipient now earns actual wages; charity can remain unused when nobody qualifies. Its separate guarded fixture is above.
 assert.ok(self>=10&&paid>=32);assert.ok(zero<=450&&hungry<=2400);assert.ok(work>=120&&chat>=140&&meals>=180);assert.equal(w.player.coins,30);
});

test("postal carrier earns one profession wage from two distinct genuine scheduled half-hour stops",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="post");w.npcs=[n];w.minute=540;
 Object.assign(n,{x:5,y:7,location:"library",action:"rest",energy:90});
 const run=(place,action="work")=>advance(w,[{id:n.id,destination:place,action,goal:"今天完成送信（仅为目标）",say:""}],"rule");
 run("library");assert.equal(postalRouteView(w,n).count,0);run("library");assert.equal(postalRouteView(w,n).count,1);
 const one=postalRouteView(w,n).stops[0];assert.equal(one.place,"library");run("library");assert.equal(postalRouteView(w,n).count,1);assert.equal(residentMarketView(n).coins,0);
 w.minute=780;Object.assign(n,{x:43,y:16,location:"postoffice",action:"rest",energy:90});run("postoffice");assert.equal(postalRouteView(w,n).count,1);
 run("postoffice");const v=professionView(w,n);assert.equal(v.complete,true);assert.equal(v.minutes,60);assert.equal(v.postal.count,2);assert.equal(residentMarketView(n).coins,4);
 const event=w.events.find(e=>e.eventType==="professionComplete");assert.deepEqual(event.evidenceIds,v.postal.stops.map(s=>s.eventId));assert.equal(event.evidenceIds[0],one.eventId);assert.deepEqual(event.postalStops,["library","postoffice"]);assert.ok(n.memory.some(m=>m.eventId===event.id));
 assert.equal(ruleReply(w,n,"今天工作完成了吗").evidenceIds.length,3);assert.match(ruleReply(w,n,"今天工作完成了吗").reply,/图书馆.*邮局/);
 run("postoffice");assert.equal(residentMarketView(n).coins,4);assert.equal(w.events.filter(e=>e.eventType==="professionComplete").length,1);
 const restored=JSON.parse(JSON.stringify(w));assert.deepEqual(professionView(restored,restored.npcs[0]),v);w.minute=1440;assert.equal(postalRouteView(w,n).count,0);assert.equal(professionView(w,n).complete,false);
});
test("postal stops cannot be fabricated through travel, wrong routine, midnight, repeated stop or unverified legacy progress",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="post");w.npcs=[n];w.minute=540;Object.assign(n,{x:28,y:15,location:"bakery",action:"work",energy:100});
 const tick=place=>advance(w,[{id:n.id,destination:place,action:"work",goal:"声称送信完成"}],"ai");
 tick("bakery");assert.equal(postalRouteView(w,n).count,0);assert.equal(residentMarketView(n).coins,0);
 n.professionDay={day:0,minutes:30};assert.equal(professionView(w,n).minutes,0);
 w.minute=1410;Object.assign(n,{x:43,y:16,location:"postoffice",action:"work",energy:100});tick("postoffice");assert.equal(postalRouteView(w,n).count,0);assert.equal(residentMarketView(n).coins,0);
 w.minute=1440+780;n.professionDay={day:1,minutes:60,eventId:99,completedAt:1440+720};n.residentMarket={coins:4,lastWageDay:1,lastWage:4};tick("postoffice");assert.equal(professionView(w,n).complete,true);assert.equal(residentMarketView(n).coins,4);assert.equal(postalRouteView(w,n).count,0);
});
test("natural postal career succeeds and creates real economic access without sacrificing full dialogues",()=>{
 const w=initialWorld(),seen=new Set();let work=0,postWork=0,wages=0,zero=0,postZero=0,chat=0,socZero=0,allGreetings=0,paid=0;const receipts=new Map();
 for(let i=0;i<672;i++){advanceLife(w,1000+i*7000);for(const n of w.npcs){zero+=n.satiety===0;socZero+=n.socialLevel===0;if(n.id==="post")postZero+=n.satiety===0;}
  for(const e of w.events){if(seen.has(e.id))continue;seen.add(e.id);if(e.eventType==="postalStop")receipts.set(e.id,e);if(e.eventType==="professionComplete"){work++;if(e.npcId==="post"){postWork++;wages+=e.npcWage;assert.equal(e.evidenceIds.length,2);const a=e.evidenceIds.map(id=>receipts.get(id));assert.ok(a.every(r=>r?.professionDay===e.professionDay));assert.notEqual(a[0].placeId,a[1].placeId);}}if(e.kind==="social"&&e.sessionId)chat++;if(e.eventType==="neighborGreeting")allGreetings++;if(e.eventType==="npcTrade")paid++;}
 }
 assert.equal(postWork,13);assert.equal(wages,52);assert.ok(postZero<=1&&zero<=386);assert.ok(chat>=140&&work>=133&&paid>=45);assert.ok(allGreetings>=35&&socZero<=1151);assert.ok(residentMarketView(w.npcs.find(n=>n.id==="post")).coins>0);assert.equal(w.player.coins,30);
});


function cafeSupplyFixture(stock=5){
 const w=initialWorld(),carrier=w.npcs.find(n=>n.id==="lan"),seller=w.npcs.find(n=>n.id==="mi"),buyer=w.npcs.find(n=>n.id==="cheng");
 w.minute=690;w.npcs=[carrier,seller,buyer];
 Object.assign(carrier,{x:28,y:15,location:"bakery",action:"work",energy:80});
 Object.assign(seller,{x:28,y:15,location:"bakery",action:"socialize",energy:90,satiety:90,residentMarket:{coins:9,bread:stock}});
 Object.assign(buyer,{x:19,y:7,location:"cafe",action:"socialize",energy:70,satiety:20,residentMarket:{coins:3}});
 const plans=[{id:carrier.id,destination:"bakery",action:"work",goal:"备餐"},{id:seller.id,destination:"bakery",action:"socialize",goal:"休闲"},{id:buyer.id,destination:"cafe",action:"socialize",goal:"休闲"}];
 return {w,carrier,seller,buyer,plans};
}

test("cafe consignment moves actual stock once, never sells in transit, and only pays after real arrival",()=>{
 const {w,carrier,seller,buyer,plans}=cafeSupplyFixture();
 advance(w,plans,"rule");const load=w.events.find(e=>e.eventType==="cafeDispatch");
 assert.ok(load);assert.equal(cafeStockView(w).transit,1);assert.equal(residentMarketView(seller).bread,4);
 assert.equal(npcLedgerView(w).now.bread,5);assert.ok(npcLedgerView(w).days[0].balanced);
 cafeSupplyTick(w);assert.equal(w.events.filter(e=>e.eventType==="cafeDispatch").length,1);
 w.minute+=30;Object.assign(carrier,{x:23,y:15,destination:"cafe",action:"walk"});
 const before=buyer.satiety;cafeSupplyTick(w);assert.equal(cafeStockView(w).transit,1);assert.equal(buyer.satiety,before);
 w.minute+=90;Object.assign(carrier,{location:"cafe",action:"socialize",x:19,y:7});delete carrier.destination;cafeSupplyTick(w);
 const sale=w.events.find(e=>e.eventType==="npcTrade"&&e.placeId==="cafe");
 assert.ok(sale);assert.equal(sale.evidenceIds[0],load.id);assert.equal(sale.evidenceIds.length,2);
 assert.equal(buyer.satiety,before+40);assert.equal(residentMarketView(buyer).coins,0);assert.equal(residentMarketView(seller).coins,12);
 assert.equal(npcLedgerView(w).now.bread,4);assert.equal(npcLedgerView(w).now.coins,12);
 assert.equal(cafeStockView(w).cafe,0);assert.equal(cafeStockView(w).transit,0);assert.equal(npcLedgerView(w).days[0].stats.cafeSaleCount,1);assert.ok(npcLedgerView(w).days[0].balanced);
 assert.equal(ruleReply(w,buyer,"你饿不饿").evidenceIds[0],sale.id);assert.equal(w.player.coins,30);
});

test("diverted café parcel persists until actual return to bakery, and reserve prevents shipment",()=>{
 let {w,carrier,seller,plans}=cafeSupplyFixture();advance(w,plans,"rule");
 w.minute+=30;Object.assign(carrier,{x:23,y:15,destination:"library",action:"walk"});cafeSupplyTick(w);assert.equal(cafeStockView(w).transit,1);
 w=JSON.parse(JSON.stringify(w));carrier=w.npcs.find(n=>n.id==="lan");seller=w.npcs.find(n=>n.id==="mi");
 w.minute+=30;Object.assign(carrier,{x:28,y:15,location:"bakery",action:"work"});delete carrier.destination;cafeSupplyTick(w);
 assert.equal(cafeStockView(w).transit,0);assert.deepEqual(cafeChronicleHistory(w),[]);assert.equal(residentMarketView(seller).bread,5);assert.equal(npcLedgerView(w).days[0].stats.cafeReturnCount,1);assert.ok(npcLedgerView(w).days[0].balanced);
 const reserve=cafeSupplyFixture(3);advance(reserve.w,reserve.plans,"rule");assert.equal(cafeStockView(reserve.w).transit,0);assert.equal(residentMarketView(reserve.seller).bread,3);
});

test("economic chronicle retains real delivery and later sale through rollover, without plans or private data",()=>{
 const w=initialWorld(),view=()=>libraryChronicleView(w);assert.deepEqual(cafeChronicleHistory(w),[]);assert.equal(view().deliveryCount,0);
 for(let i=0;i<56;i++)advanceLife(w,i*7000);assert.equal(w.minute,2160);assert.ok(w.events.some(e=>e.eventType==="cafeDispatch"));assert.deepEqual(cafeChronicleHistory(w),[]);
 for(let i=0;i<4;i++)advanceLife(w,400000+i*7000);assert.equal(w.minute,2280);
 const r=cafeChronicleHistory(w)[0];assert.equal(r.loadedAt,2160);assert.equal(r.arrivedAt,2280);assert.equal(r.sale,undefined);assert.equal(view().deliveryCount,1);assert.equal(view().deliveries,undefined);
 movePlayer(w,{x:5,y:7});const init=structuredClone(w);assert.deepEqual(view().deliveries,[r]);assert.deepEqual(w,init);assert.equal(chronicleSite(w,r.loadEventId).placeId,"bakery");assert.equal(chronicleSite(w,r.arrivalEventId).placeId,"cafe");
 const old=structuredClone(w);delete old.cafeChronicle;assert.deepEqual(cafeChronicleHistory(old),[r]);
 for(let i=0;i<41;i++)advanceLife(w,500000+i*7000);assert.equal(w.minute,3510);const done=cafeChronicleHistory(w).find(x=>x.loadEventId===r.loadEventId);
 assert.equal(done.sale.at,3510);assert.equal(done.sale.buyerId,"cheng");assert.equal(done.sale.price,3);assert.equal(done.sale.satietyGained,40);assert.equal(chronicleSite(w,done.sale.eventId).placeId,"cafe");assert.equal(w.player.coins,30);
 // Simulate recent log rollover: already stored receipts retain actual milestones.
 const rolled=structuredClone(w);rolled.events=[];assert.deepEqual(cafeChronicleHistory(rolled),[done]);assert.equal(chronicleSite(rolled,r.loadEventId).at,2160);
 const forged=structuredClone(rolled);delete forged.cafeChronicle;forged.events=[{id:1000000011,at:2160,eventType:"cafeDispatch",npcId:"lan",placeId:"bakery",itemId:"honeyBread"},{id:1000000012,at:2280,eventType:"cafeDelivery",npcId:"lan",placeId:"cafe",itemId:"honeyBread",evidenceIds:[1000000011]}];assert.deepEqual(cafeChronicleHistory(forged),[]);
 const oldText=JSON.stringify(view().deliveries);assert.doesNotMatch(oldText,/text|旅行者/);assert.ok(w.npcs.every(n=>n.id!=="mi"||n.residentMarket.bread>=0));
 for(let i=0;i<14*48;i++)advanceLife(w,1000000+i*7000);const history=cafeChronicleHistory(w);assert.equal(history.length,3);assert.ok(w.cafeChronicle.length<=3);assert.ok(history.every(x=>x.arrivedAt>x.loadedAt));assert.ok(npcLedgerView(w).days.every(d=>d.balanced));
});
test("public economic chronicle is canonical between players and does not modify other worlds",async()=>{
 const {db,call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const w=initialWorld();delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 for(let i=0;i<101;i++)advanceLife(w,i*7000);assert.equal(cafeChronicleHistory(w).length,1);
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0,revision=revision+1 WHERE id=1").bind(JSON.stringify(w)).run();
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 const ma=await call("/api/action","owner",body(a,"move",{x:5,y:7})),mb=await call("/api/action","guest",body(b,"move",{x:5,y:7}));assert.equal(ma.status,200);assert.equal(mb.status,200);assert.deepEqual(libraryChronicleView(ma.j.world).deliveries,libraryChronicleView(mb.j.world).deliveries);assert.equal(ma.j.model.globalUsed,0);assert.equal(cafeChronicleHistory((await call("/api/state","owner")).j.world).length,0);
});
test("natural two-week no-detour cafe network conserves inventory and preserves bakery trade",()=>{
 const w=initialWorld(),seen=new Set();let zero=0,hungry=0,work=0,chat=0,dispatch=0,arrival=0,cafe=0,bakery=0;
 const source=new Map();
 for(let i=0;i<672;i++){advanceLife(w,1000+i*7000);for(const n of w.npcs){zero+=n.satiety===0;hungry+=n.satiety<=45;}
  for(const e of w.events){if(seen.has(e.id))continue;seen.add(e.id);source.set(e.id,e);
   if(e.eventType==="professionComplete")work++;if(e.kind==="social"&&e.sessionId)chat++;
   if(e.eventType==="cafeDispatch")dispatch++;
   if(e.eventType==="cafeDelivery"){arrival++;assert.equal(source.get(e.evidenceIds[0])?.eventType,"cafeDispatch");}
   if(e.eventType==="npcTrade"){if(e.placeId==="cafe"){cafe++;assert.equal(source.get(e.evidenceIds[1])?.eventType,"cafeDelivery");}else bakery++;}
  }
  assert.ok(npcLedgerView(w).days.every(d=>d.balanced));
 }
 assert.equal(dispatch,12);assert.equal(arrival,12);assert.equal(cafe,12);assert.equal(bakery,45);
 assert.ok(zero<=210&&hungry<=1673&&work>=133&&chat>=140);assert.equal(w.player.coins,30);
});

test("meal needs board uses actual hunger, daily status and shortest legal route without mutating save",()=>{
 const w=initialWorld(),[a,b,c,d]=w.npcs;
 for(const n of w.npcs)n.satiety=90;
 Object.assign(a,{satiety:10,x:5,y:7,location:"library",destination:null,action:"read"});
 Object.assign(b,{satiety:45,x:19,y:7,location:"cafe",destination:null,action:"work"});
 Object.assign(c,{satiety:0,lastTravelerMealDay:Math.floor(w.minute/1440)});
 Object.assign(d,{satiety:46});
 w.player.inventory.honeyBread=1;Object.assign(w.player,{x:5,y:7});
 const before=structuredClone(w),v=mealNeedsBoard(w);
 assert.deepEqual(w,before);assert.deepEqual(v.residents.map(n=>n.id),[a.id,b.id,c.id]);
 assert.equal(v.held,1);assert.equal(v.unserved,2);assert.equal(v.eligible,1);
 assert.equal(v.residents[0].steps,0);assert.equal(v.residents[0].eligible,true);
 const route=v.residents[1];assert.ok(route.steps>0);assert.equal(pathTo(w.player,route.approach).length,route.steps);
 assert.ok(Math.abs(route.approach.x-b.x)+Math.abs(route.approach.y-b.y)<=3);
 assert.equal(v.residents[2].served,true);
 shareMealAction(w,{npc:a.id,item:"honeyBread"});assert.equal(mealNeedsBoard(w).held,0);
 assert.ok(!mealNeedsBoard(w).residents.some(n=>n.id===a.id));
});
test("needs board never treats a moving or already served resident as eligible, handles absent route and old saves",()=>{
 const w=initialWorld(),[a,b]=w.npcs;for(const n of w.npcs)delete n.satiety;
 assert.deepEqual(mealNeedsBoard(w).residents,[]);
 Object.assign(a,{satiety:25,x:5,y:7,destination:"cafe",action:"walk"});
 Object.assign(b,{satiety:25,x:0,y:0,destination:null,action:"work"});
 Object.assign(w.player,{x:5,y:7});w.player.inventory.honeyBread=3;
 const v=mealNeedsBoard(w);assert.equal(v.eligible,0);
 assert.equal(v.residents.find(n=>n.id===a.id).stationary,false);assert.equal(v.residents.find(n=>n.id===b.id).steps,null);
 w.minute+=1440;a.destination=null;a.action="rest";a.lastTravelerMealDay=Math.floor(w.minute/1440)-1;
 assert.ok(mealNeedsBoard(w).residents.find(n=>n.id===a.id).eligible);
});

test("traveler reciprocal greeting is real, free, once per resident-day and never interrupts active conversation",()=>{
 const w=initialWorld(),n=w.npcs[0],body={npc:n.id};
 Object.assign(w.player,{x:5,y:7});Object.assign(n,{x:5,y:7,location:"library",action:"read",socialLevel:20,energy:80});
 const original=structuredClone(w);assert.equal(companyNeedsBoard(w).unserved,1);assert.equal(travelerCompanyView(w,n).eligible,true);assert.deepEqual(w,original);
 n.action="rest";assert.throws(()=>travelerCompanyAction(w,body),/休息/);
 n.action="walk";assert.throws(()=>travelerCompanyAction(w,body),/移动/);
 n.action="read";w.conversation={participants:[{id:n.id}]};assert.throws(()=>travelerCompanyAction(w,body),/交谈/);delete w.conversation;
 n.recovery={place:"library"};assert.throws(()=>travelerCompanyAction(w,body),/休息/);delete n.recovery;
 w.player.x=12;w.player.y=12;assert.throws(()=>travelerCompanyAction(w,body),/附近/);Object.assign(w.player,{x:5,y:7});
 const schedule=[n.action,n.goal,n.energy,n.x,n.y],wallet=w.player.coins,affinity=n.relationships.player;
 travelerCompanyAction(w,body);
 assert.equal(n.socialLevel,45);assert.deepEqual([n.action,n.goal,n.energy,n.x,n.y],schedule);assert.equal(w.player.coins,wallet);assert.equal(n.relationships.player,affinity);
 const e=w.events.find(x=>x.eventType==="travelerCompany");assert.equal(n.lastSocial.eventId,e.id);assert.equal(n.chat.length,2);assert.deepEqual(n.chat[1].evidenceIds,[e.id]);
 assert.match(ruleReply(w,n,"你孤单吗").reply,/一位旅人/);assert.deepEqual(ruleReply(w,n,"你孤单吗").evidenceIds,[e.id]);
 n.socialLevel=0;assert.throws(()=>travelerCompanyAction(w,body),/今日/);w.minute+=1440;travelerCompanyAction(w,body);assert.equal(n.socialLevel,25);
});
test("concurrent public company greeting commits one anonymous world event and one private exchange only",async()=>{
 const {db,call}=cadenceFixture(),ids=["owner","guest"];for(const id of ids)await call("/api/state?world=public",id);
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.npcs[0].socialLevel',20,'$.npcs[0].action','read') WHERE id=1").bind().run();
 for(const id of ids)await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',5,'$.player.y',7) WHERE user_id=?").bind(id).run();
 const states=await Promise.all(ids.map(async id=>(await call("/api/state?world=public",id)).j));
 const body=s=>({type:"travelerCompany",world:"public",revision:s.revision,playerRevision:s.playerRevision,npc:"bai"});
 const results=await Promise.all(ids.map((id,i)=>call("/api/action",id,body(states[i]))));assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 const winner=results[0].status===200?0:1,loser=1-winner,views=await Promise.all(ids.map(async id=>(await call("/api/state?world=public",id)).j));
 for(const v of views){assert.equal(v.world.npcs[0].socialLevel,45);assert.equal(v.world.events.filter(e=>e.eventType==="travelerCompany").length,1);assert.equal(v.model.globalUsed,0);assert.equal(v.world.player.coins,30);assert.equal(v.world.npcs[0].relationships.player,0);assert.ok(!("supportCommit" in v.world));}
 assert.equal(views[winner].world.npcs[0].chat.length,2);assert.equal(views[loser].world.npcs[0].chat.length,0);assert.ok(!views[loser].world.npcs[0].memory.some(m=>m.eventId>=1000000000));
 assert.equal(views[winner].world.events.filter(e=>e.eventType==="companyContribution").length,1);assert.equal(views[loser].world.events.filter(e=>e.eventType==="companyContribution").length,0);
 assert.equal((await call("/api/action",ids[loser],body(views[loser]))).status,400);
 assert.equal((await call("/api/state",ids[winner])).j.world.npcs[0].socialLevel,90);
});
test("company board uses actual social needs and route with no state mutation or artificial task",()=>{
 const w=initialWorld();for(let i=0;i<46;i++)advanceLife(w);const before=structuredClone(w),v=companyNeedsBoard(w),mi=v.residents.find(n=>n.id==="mi");
 assert.equal(mi.level,34);assert.equal(mi.available,true);assert.equal(mi.steps,16);assert.deepEqual(w,before);
 movePlayer(w,mi.approach);assert.equal(companyNeedsBoard(w).residents.find(n=>n.id==="mi").eligible,true);travelerCompanyAction(w,{npc:"mi"});assert.equal(w.npcs.find(n=>n.id==="mi").socialLevel,59);assert.ok(!companyNeedsBoard(w).residents.some(n=>n.id==="mi"));
});

test("actual same-microstep path encounter restores social needs even when endpoints are far apart",()=>{
 const w=initialWorld(),[a,b]=w.npcs;w.npcs=[a,b];
 Object.assign(a,{x:10,y:7,location:"library",action:"work",socialLevel:10});
 Object.assign(b,{x:15,y:7,location:"cafe",action:"work",socialLevel:10});
 const pa=[{x:a.x,y:a.y},...pathTo(a,{x:19,y:7}).slice(0,5)],pb=[{x:b.x,y:b.y},...pathTo(b,{x:5,y:7}).slice(0,5)];
 const plans=[{id:a.id,destination:"cafe",action:"work",goal:"原有工作",say:""},{id:b.id,destination:"library",action:"work",goal:"原有工作",say:""}];
 advance(w,plans,"rule");const e=w.events.find(e=>e.eventType==="neighborGreeting"&&e.encounter);
 assert.ok(e);assert.deepEqual(e.participants,[a.id,b.id]);assert.equal(e.encounter.step,2);assert.deepEqual(e.encounter.a,pa[2]);assert.deepEqual(e.encounter.b,pb[2]);
 assert.ok(Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>2);assert.equal(e.socialGains[0].gained,20);assert.equal(e.socialGains[1].gained,20);
 assert.deepEqual([a.x,a.y,b.x,b.y],[15,7,10,7]);assert.equal(a.destination,"cafe");assert.equal(b.destination,"library");assert.equal(w.conversation,undefined);assert.equal(a.relationships[b.id],undefined);assert.equal(a.lastSocial.eventId,e.id);
 assert.match(a.memory.find(m=>m.eventId===e.id).text,/擦肩/);
 assert.equal(navigationFixture().classifyLifeEvent(e,false).label,"途中擦肩问候");
 // The normal per-person and pair cooldown prevents an immediate duplicate.
 neighborGreeting(w,new Map([[a.id,pa],[b.id,pb]]));assert.equal(w.events.filter(x=>x.eventType==="neighborGreeting").length,1);
});
test("path encounter excludes same tiles at different microsteps and proximity separated by blocked tiles",()=>{
 const a={id:"a"},b={id:"b"},row=(x,y,len)=>Array.from({length:len},(_,i)=>({x:x+i,y}));
 assert.equal(actualPathEncounter(a,b,new Map([[a.id,row(12,7,6)],[b.id,row(8,7,6)]])),null);
 assert.equal(actualPathEncounter(a,b,new Map([[a.id,row(11,14,3)],[b.id,row(11,16,3)]])),null);
 assert.equal(actualPathEncounter(a,b,new Map([[a.id,[{x:12,y:7}]],[b.id,[{x:12,y:7}]]])),null);
});
test("fourteen-day natural path encounters relieve isolation without sacrificing work, meals or long dialogue",()=>{
 const w=initialWorld(),seen=new Set();let zero=0,low=0,hungry=0,work=0,chat=0,meal=0,greet=0,cross=0,goals=0,postal=0,hobby=0,cafe=0;
 for(let i=0;i<672;i++){
  advanceLife(w,1000+i*7000);
  for(const n of w.npcs){const l=residentSocialLevel(n);zero+=+(l===0);low+=+(l<=35);hungry+=+(residentSatiety(n)<=45)}
  for(const e of w.events){if(seen.has(e.id))continue;seen.add(e.id);
   if(e.eventType==="neighborGreeting"){greet++;if(e.encounter){cross++;assert.ok(e.encounter.step>=1&&e.encounter.step<=5);assert.ok(pathTo(e.encounter.a,e.encounter.b)?.length<=2)}}
   if(e.kind==="social"&&e.sessionId)chat++;if(e.eventType==="professionComplete"){work++;postal+=+(e.npcId==="post")}if(e.eventType==="hobbyCompleted")hobby++;if(e.eventType==="aspirationCompleted")goals++;
   if(["homeMeal","npcTrade","bakerySelfMeal","neighborMeal"].includes(e.eventType))meal++;if(e.eventType==="npcTrade"&&e.placeId==="cafe")cafe++;
  }
 }
 assert.ok(zero<=815&&low<=2057);assert.equal(hungry,1646);assert.equal(work,133);assert.equal(chat,140);assert.equal(meal,196);assert.equal(postal,13);assert.equal(hobby,4);assert.equal(cafe,12);assert.equal(goals,40);assert.ok(greet>=46&&cross>=23);
});

function farewellFixture(levels=[10,10]){
 const w=initialWorld(),[a,b]=w.npcs;w.npcs=[a,b];w.minute=12*60;
 for(const [i,n] of [a,b].entries())Object.assign(n,{x:19,y:7,location:"cafe",action:"socialize",socialLevel:levels[i],satiety:80,energy:90});
 const open=w.npcs.map(n=>({id:n.id,destination:"cafe",action:"socialize",goal:"午间闲聊",say:""}));
 advance(w,open,"rule");assert.equal(w.conversation?.phase,"participating");assert.equal(w.conversation.dialogue.length,2);
 return {w,a,b,leave:[{id:a.id,destination:"library",action:"read",goal:"前往图书馆阅读",say:""},{id:b.id,destination:"cafe",action:"work",goal:"原有工作",say:""}]};
}
test("two low-social residents can finish an actual two-sided farewell on the departure step without changing route",()=>{
 const {w,a,b,leave}=farewellFixture(),session=w.conversation.id,seq=w.seq;
 advance(w,leave,"rule");const e=w.events.find(e=>e.id>seq&&e.sessionId===session);
 assert.ok(e);assert.equal(e.closeReason,"途中道别");assert.deepEqual(e.farewellEncounter,{step:1,a:{x:18,y:7},b:{x:19,y:7}});
 assert.equal(e.dialogue.length,4);assert.equal(e.dialogue[2].id,a.id);assert.match(e.dialogue[2].text,/继续赶路/);assert.equal(e.dialogue[3].id,b.id);assert.equal(e.socialGains[0].gained,35);assert.equal(e.socialGains[1].gained,35);
 assert.equal(a.x,14);assert.equal(a.destination,"library");assert.equal(b.action,"work");assert.equal(b.x,19);assert.equal(w.conversation,undefined);assert.equal(a.relationships[b.id],2);assert.equal(b.relationships[a.id],2);assert.equal(a.memory.filter(m=>m.eventId===e.id).length,1);
 assert.equal(navigationFixture().classifyLifeEvent(e,false).label,"途中道别");
});
test("no extra farewell when only one resident needs company, proximity lost, sleeping, or expired",()=>{
 for(const change of [
  f=>{f.b.socialLevel=90},
  f=>{Object.assign(f.a,{x:5,y:7,location:"library"})},
  f=>{f.leave[0].action="rest"},
  f=>{f.w.conversation.expiresTurn=f.w.turn+1}
 ]){
  const f=farewellFixture(),id=f.w.conversation.id;change(f);advance(f.w,f.leave,"rule");
  const e=f.w.events.find(x=>x.sessionId===id);assert.ok(e);assert.equal(e.dialogue.length,2);assert.equal(e.farewellEncounter,undefined);assert.equal(e.socialGains[0].gained,18);
 }
});
test("fourteen-day natural farewell helps isolated harbor pair without changing trade, work or chat totals",()=>{
 const w=initialWorld(),seen=new Set(),zeros={xi:0,ye:0};let zero=0,low=0,hunger=0,work=0,chat=0,meal=0,farewell=0,trade=0,goals=0;
 for(let i=0;i<672;i++){advanceLife(w,1000+i*7000);
  for(const n of w.npcs){const l=residentSocialLevel(n);zero+=+(l===0);low+=+(l<=35);hunger+=+(residentSatiety(n)<=45);if(Object.hasOwn(zeros,n.id))zeros[n.id]+=+(l===0)}
  for(const e of w.events){if(seen.has(e.id))continue;seen.add(e.id);
   if(e.kind==="social"&&e.sessionId){chat++;if(e.farewellEncounter){farewell++;assert.equal(e.dialogue.length,4);assert.ok(pathTo(e.farewellEncounter.a,e.farewellEncounter.b)?.length<=2);assert.equal(e.closeReason,"途中道别")}}
   if(e.eventType==="professionComplete")work++;if(["homeMeal","npcTrade","bakerySelfMeal","neighborMeal"].includes(e.eventType))meal++;if(e.eventType==="npcTrade")trade++;if(e.eventType==="aspirationCompleted")goals++;
  }
 }
 assert.ok(zero<=645&&low<=2040);assert.deepEqual(zeros,{xi:275,ye:328});assert.equal(farewell,5);assert.equal(hunger,1646);assert.equal(work,133);assert.equal(chat,140);assert.equal(meal,196);assert.equal(trade,57);assert.equal(goals,40);
});

test("historical event locations use recorded coordinates or actual structured site, never current residents or planned destinations",()=>{
 const nav=navigationFixture(),w=initialWorld(),base={id:7,at:500};
 const arr=nav.lifeEventSite({...base,eventType:"arrival",placeId:"library",npcId:"bai"});
 assert.deepEqual(JSON.parse(JSON.stringify(arr)),{eventId:7,at:500,x:5,y:7,placeId:"library",name:"月影图书馆",precision:"事件记录地标中心"});
 for(const e of [{eventType:"departure",placeId:"library"},{eventType:"hobbyIntent",placeId:"cafe"},{eventType:"shoppingIntent",placeId:"bakery"},{eventType:"hobbyCancelled",placeId:"cafe"},{eventType:"arrival",placeId:"invalid"},{eventType:"playerChat",npcId:"bai"},{kind:"rule",text:"白曦抵达月影图书馆"},{eventType:"travelerMeal",npcId:"bai"}])assert.equal(nav.lifeEventSite({...base,...e}),null);
 const e={...base,kind:"social",sessionId:"social-7-bai|cheng",location:"cafe",dialogue:[{id:"bai"},{id:"cheng"}],farewellEncounter:{step:1,a:{x:18,y:7},b:{x:19,y:7}}};
 const site=nav.lifeEventSite(e);assert.equal(site.x,18);assert.equal(site.y,7);assert.equal(site.precision,"真实相遇坐标");assert.equal(site.step,1);
 w.npcs[0].x=35;w.npcs[0].y=18;assert.deepEqual(nav.lifeEventSite(e),site);
 assert.equal(nav.lifeEventSite({...e,farewellEncounter:{step:1,a:{x:12,y:14},b:{x:12,y:16}}}),null);
 assert.equal(nav.lifeEventSite({...e,farewellEncounter:{step:9,a:{x:18,y:7},b:{x:19,y:7}}}),null);
 const before=structuredClone(w),route=nav.eventSiteRoute(w,site);assert.deepEqual(w,before);assert.ok(route.path.length>0);
 assert.deepEqual(JSON.parse(JSON.stringify(route.path)),movePlayer(w,route.destination));assert.deepEqual([w.player.x,w.player.y],[18,7]);
 assert.equal(nav.eventSiteRoute(w,site).path.length,0);
});
test("world event map navigation resolves actual natural farewell, marks location not new NPC position",()=>{
 const nav=navigationFixture(),w=initialWorld();for(let i=0;i<105;i++)advanceLife(w,1000+i*7000);
 const event=w.events.find(e=>e.farewellEncounter);assert.equal(event.id,318);const site=nav.lifeEventSite(event);assert.equal(site.x,16);assert.equal(site.y,25);assert.equal(site.name,"月湾码头");assert.equal(site.step,1);
 assert.equal(w.npcs.find(n=>n.id==="xi").x,12);const route=nav.eventSiteRoute(w,site);assert.ok(route.path.length>0);
 assert.equal(nav.lifeEventSite({...event,farewellEncounter:undefined}).x,17);
 const planned=w.events.find(e=>e.eventType==="departure");assert.equal(nav.lifeEventSite(planned),null);
});

test("weather and night fish lock cast-time availability, target, wait and sale price across changing conditions",()=>{
 const w=initialWorld();movePlayer(w,{x:12,y:17});
 const act=(operation,extra={})=>fishAction(w,{operation,...extra});
 assert.equal(fishOfferView(w,"pond").find(o=>o.id==="raincarp").available,false);
 assert.throws(()=>act("cast",{spot:"pond",item:"raincarp"}),/条件/);assert.throws(()=>act("cast",{spot:"pond",item:"stareel"}),/鱼种/);
 w.minute=2*1440-30;assert.equal(fishAvailableAt("raincarp",w.minute),true);
 act("cast",{spot:"pond",item:"raincarp",readyAt:0,price:999});
 assert.equal(fishingView(w).item,"raincarp");assert.equal(fishingView(w).remaining,60);
 w.minute+=30;assert.equal(fishingView(w).progress,50);assert.equal(fishAvailableAt("raincarp",w.minute),false);assert.throws(()=>act("reel",{spot:"pond"}),/等待/);
 w.minute+=30;assert.throws(()=>act("reel",{spot:"pond",item:"silverfish"}),/鱼种/);
 act("reel",{spot:"pond",item:"raincarp"});assert.equal(w.player.inventory.raincarp,1);assert.throws(()=>act("reel",{spot:"pond"}));
 movePlayer(w,{x:17,y:25});w.minute=2*1440+5*60+30;
 assert.equal(fishAvailableAt("stareel",w.minute),true);act("cast",{spot:"harbor",item:"stareel"});
 w.minute+=90;assert.equal(fishAvailableAt("stareel",w.minute),false);assert.equal(fishingView(w).stage,"ready");act("reel",{spot:"harbor"});assert.equal(w.player.inventory.stareel,1);
 assert.ok(collectionView(w).badges.find(b=>b.id==="specialFishing").earned);
 movePlayer(w,{x:29,y:8});act("sell",{item:"raincarp",price:999});act("sell",{item:"stareel",price:999});assert.equal(w.player.coins,45);assert.ok(collectionView(w).badges.find(b=>b.id==="specialFishing").earned);
 assert.equal(w.events.filter(e=>e.eventType==="fishCaught").length,2);
});
test("legacy fishing line remains compatible, special targets refuse full inventory and impossible persisted eligibility",()=>{
 const w=initialWorld();movePlayer(w,{x:12,y:17});w.player.fishing={spot:"pond",startedAt:480,readyAt:510};w.minute=510;
 assert.equal(fishingView(w).item,"silverfish");fishAction(w,{operation:"reel",spot:"pond"});assert.equal(w.player.inventory.silverfish,1);
 w.minute=1440+720;w.player.inventory.raincarp=20;assert.throws(()=>fishAction(w,{operation:"cast",spot:"pond",item:"raincarp"}),/上限/);
 w.player.fishing={spot:"pond",item:"raincarp",startedAt:480,readyAt:540};assert.equal(fishingView(w).stage,"idle");
 w.player.fishing={spot:"pond",item:"stareel",startedAt:0,readyAt:90};assert.equal(fishingView(w).stage,"idle");
});
test("public special fish stays with owner and one reel under concurrent attempts after the weather changes",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j;await call("/api/state?world=public","guest");
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.minute',2850) WHERE id=1").bind().run();
 await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',12,'$.player.y',17) WHERE user_id='owner'").bind().run();
 a=(await call("/api/state?world=public","owner")).j;
 const body=(s,extra)=>({type:"fish",world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let cast=await call("/api/action","owner",body(a,{operation:"cast",spot:"pond",item:"raincarp"}));assert.equal(cast.status,200);
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',2910) WHERE id=1").bind().run();
 a=(await call("/api/state?world=public","owner")).j;assert.equal(fishingView(a.world).stage,"ready");const req=body(a,{operation:"reel",spot:"pond",item:"raincarp"});
 const results=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;const b=(await call("/api/state?world=public","guest")).j;
 assert.equal(a.world.player.inventory.raincarp,1);assert.equal(b.world.player.inventory.raincarp,undefined);assert.equal(fishingView(b.world).stage,"idle");assert.ok(!b.world.events.some(e=>e.eventType==="fishCaught"));assert.equal(a.model.globalUsed,0);
 assert.equal((await call("/api/state","owner")).j.world.player.inventory.raincarp,undefined);
});

test("aquarium actual exhibit consumes one owned fish, preserves discovery, no reward or duplicate",()=>{
 const w=initialWorld(),before=structuredClone(w);assert.equal(aquariumView(w).count,0);assert.deepEqual(w,before);
 w.player.inventory={silverfish:2};
 assert.throws(()=>aquariumDonate(w,{item:"silverfish"}),/码头/);movePlayer(w,{x:17,y:25});
 assert.throws(()=>aquariumDonate(w,{item:"stareel"}),/背包/);assert.throws(()=>aquariumDonate(w,{item:"honeyBread"}),/无效/);assert.throws(()=>aquariumDonate(w,{item:"silverfish",quantity:2}),/无效/);
 aquariumDonate(w,{item:"silverfish"});assert.equal(w.player.inventory.silverfish,1);assert.equal(w.player.coins,30);assert.equal(aquariumView(w).count,1);assert.equal(aquariumView(w).contributed,1);
 const e=w.events.find(e=>e.eventType==="aquariumExhibited"),own=w.events.find(e=>e.eventType==="aquariumContribution");
 assert.ok(e);assert.equal(e.placeId,"harbor");assert.deepEqual(own.evidenceIds,[e.id]);assert.equal(collectionView(w).entries.find(e=>e.id==="silverfish").count,2);
 const after=structuredClone(w);assert.throws(()=>aquariumDonate(w,{item:"silverfish"}),/已经入驻/);assert.deepEqual(w,after);
 assert.equal(navigationFixture().classifyLifeEvent(e,false).label,"水族展品入驻");assert.equal(navigationFixture().lifeEventSite(e).placeId,"harbor");
 for(const id of ["moonbass","raincarp","stareel"]){w.player.inventory[id]=1;aquariumDonate(w,{item:id});assert.equal(w.player.inventory[id],undefined)}
 assert.equal(aquariumView(w).count,4);assert.equal(aquariumView(w).contributed,4);assert.equal(w.player.coins,30);assert.match(ruleReply(w,w.npcs[0],"水族展柜进度").reply,/4\/5/);
 w.player.inventory.summerGlow=1;aquariumDonate(w,{item:"summerGlow"});assert.equal(aquariumView(w).count,5);assert.equal(aquariumView(w).contributed,5);assert.equal(w.player.inventory.summerGlow,undefined);assert.match(ruleReply(w,w.npcs[0],"水族展柜进度").reply,/5\/5/);
});
test("public aquarium commits one actual donation under competing accounts without revealing identity or private receipt",async()=>{
 const {db,call}=cadenceFixture(),ids=["owner","guest"];for(const id of ids){await call("/api/state?world=public",id);await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',17,'$.player.y',25,'$.player.inventory.raincarp',1) WHERE user_id=?").bind(id).run()}
 const states=await Promise.all(ids.map(async id=>(await call("/api/state?world=public",id)).j));
 const body=s=>({type:"aquariumDonate",world:"public",revision:s.revision,playerRevision:s.playerRevision,item:"raincarp"});
 const results=await Promise.all(ids.map((id,i)=>call("/api/action",id,body(states[i]))));assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 const winner=results[0].status===200?0:1,loser=1-winner,views=await Promise.all(ids.map(async id=>(await call("/api/state?world=public",id)).j));
 for(const s of views){assert.equal(aquariumView(s.world).count,1);assert.equal(s.world.events.filter(e=>e.eventType==="aquariumExhibited").length,1);assert.equal(s.model.globalUsed,0);assert.equal(s.world.player.coins,30);assert.deepEqual(Object.keys(s.world.aquarium[0]).sort(),["at","eventId","item"]);}
 assert.equal(aquariumView(views[winner].world).contributed,1);assert.equal(aquariumView(views[loser].world).contributed,0);assert.equal(views[winner].world.player.inventory.raincarp,undefined);assert.equal(views[loser].world.player.inventory.raincarp,1);
 assert.equal(views[winner].world.events.filter(e=>e.eventType==="aquariumContribution").length,1);assert.equal(views[loser].world.events.filter(e=>e.eventType==="aquariumContribution").length,0);
 assert.equal((await call("/api/action",ids[loser],body(views[loser]))).status,400);assert.equal(aquariumView((await call("/api/state",ids[winner])).j.world).count,0);
});
test("failed shared aquarium transaction rolls back inventory and exhibit",async()=>{
 const {db,call}=cadenceFixture();await call("/api/state?world=public","owner");await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',17,'$.player.y',25,'$.player.inventory.stareel',1) WHERE user_id='owner'").bind().run();
 const s=(await call("/api/state?world=public","owner")).j,orig=db.batch;db.batch=async stmts=>orig([stmts[0],db.prepare("SELECT * FROM non_existent_transaction_fixture").bind()]);
 const r=await call("/api/action","owner",{type:"aquariumDonate",world:"public",revision:s.revision,playerRevision:s.playerRevision,item:"stareel"});assert.notEqual(r.status,200);db.batch=orig;
 const after=(await call("/api/state?world=public","owner")).j;assert.equal(after.world.player.inventory.stareel,1);assert.equal(aquariumView(after.world).count,0);assert.equal(after.playerRevision,s.playerRevision);assert.equal(after.revision,s.revision);
});

test("fish soup craft joins actual fish and crop inventory; stronger sharing preserves restaurant and daily cap",()=>{
 const w=initialWorld(),n=w.npcs[0];w.player.inventory={silverfish:1,sunroot:1,honeyBread:1};
 const craft=()=>economyAction(w,{operation:"craft",recipe:"riverSoup"});
 assert.throws(craft,/柜台/);movePlayer(w,{x:19,y:7});craft();assert.deepEqual(w.player.inventory,{honeyBread:1,riverSoup:1});assert.equal(w.player.coins,30);
 assert.equal(collectionView(w).entries.find(e=>e.id==="riverSoup").count,1);const crafted=w.events.find(e=>e.eventType==="recipeCrafted");assert.equal(crafted.itemId,"riverSoup");assert.equal(navigationFixture().lifeEventSite(crafted).placeId,"cafe");
 assert.throws(craft,/原料/);
 Object.assign(n,{x:19,y:7,location:"cafe",action:"read",satiety:20});
 assert.equal(shareMealView(w,n,"riverSoup").gain,65);assert.equal(mealNeedsBoard(w).food.find(e=>e.id==="riverSoup").held,1);
 const stock=npcLedgerView(w).now;shareMealAction(w,{npc:n.id,item:"riverSoup"});
 assert.equal(n.satiety,85);assert.equal(w.player.inventory.riverSoup,undefined);assert.equal(w.player.inventory.honeyBread,1);assert.equal(n.lastMeal.itemId,"riverSoup");assert.equal(n.relationships.player,2);assert.deepEqual(npcLedgerView(w).now,stock);
 const e=w.events.find(e=>e.eventType==="travelerMeal");assert.equal(e.itemId,"riverSoup");assert.match(ruleReply(w,n,"你饿吗").reply,/暖湾鱼汤/);assert.deepEqual(ruleReply(w,n,"你饿吗").evidenceIds,[e.id]);
 n.satiety=0;assert.throws(()=>shareMealAction(w,{npc:n.id,item:"honeyBread"}),/今日/);assert.equal(w.player.inventory.honeyBread,1);
 w.minute+=1440;shareMealAction(w,{npc:n.id,item:"honeyBread"});assert.equal(n.satiety,40);
});
test("meal board recognizes soup-only inventory and cannot share invalid items or a full resident",()=>{
 const w=initialWorld(),n=w.npcs[0];for(const a of w.npcs)a.satiety=90;Object.assign(n,{x:5,y:7,location:"library",action:"read",satiety:40});
 movePlayer(w,n);w.player.inventory={riverSoup:1,silverfish:1};const v=mealNeedsBoard(w);assert.equal(v.held,1);assert.equal(v.eligible,1);
 assert.equal(shareMealView(w,n).eligible,false);assert.equal(shareMealView(w,n,"riverSoup").gain,60);assert.throws(()=>shareMealAction(w,{npc:n.id,item:"silverfish"}),/无效/);
 shareMealAction(w,{npc:n.id,item:"riverSoup"});assert.equal(n.satiety,100);assert.equal(mealNeedsBoard(w).residents.length,0);
});
test("shared soup and bread compete for the same daily slot; losing contributor retains inventory and privacy",async()=>{
 const {db,call}=cadenceFixture(),ids=["owner","guest"];for(const id of ids)await call("/api/state?world=public",id);
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.npcs[0].satiety',20) WHERE id=1").bind().run();
 for(const [i,id] of ids.entries())await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',5,'$.player.y',7,?,1) WHERE user_id=?").bind(i===0?"$.player.inventory.riverSoup":"$.player.inventory.honeyBread",id).run();
 const states=await Promise.all(ids.map(async id=>(await call("/api/state?world=public",id)).j)),items=["riverSoup","honeyBread"];
 const requests=states.map((s,i)=>({type:"shareMeal",world:"public",revision:s.revision,playerRevision:s.playerRevision,npc:"bai",item:items[i]}));
 const results=await Promise.all(ids.map((id,i)=>call("/api/action",id,requests[i])));assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 const winner=results[0].status===200?0:1,loser=1-winner,views=await Promise.all(ids.map(async id=>(await call("/api/state?world=public",id)).j));
 for(const v of views){assert.equal(v.world.npcs[0].satiety,winner===0?85:60);assert.equal(v.world.events.filter(e=>e.eventType==="travelerMeal").length,1);assert.equal(v.world.npcs[0].lastMeal.itemId,items[winner]);assert.equal(v.model.globalUsed,0);}
 assert.equal(views[winner].world.player.inventory[items[winner]],undefined);assert.equal(views[loser].world.player.inventory[items[loser]],1);assert.equal(views[loser].world.events.filter(e=>e.eventType==="mealContribution").length,0);assert.equal(views[winner].world.events.filter(e=>e.eventType==="mealContribution").length,1);
});

test("season fair validates exact season, inventory, route and boundaries; no duplicate or old inferred stamps",()=>{
 const w=initialWorld();assert.equal(fairView(w).count,0);assert.equal(fairView(w).daysUntil,5);
 w.player.inventory.sunroot=2;w.minute=5*1440-1;assert.throws(()=>fairAction(w,{id:"spring"}),/开放/);
 w.minute++;movePlayer(w,{x:17,y:25});assert.throws(()=>fairAction(w,{id:"spring"}),/广场/);
 const plaza=fairView(w).current;assert.equal(plaza.id,"spring");movePlayer(w,{x:12,y:12});assert.ok(fairView(w).current.near);
 const pre=structuredClone(w);assert.throws(()=>fairAction(w,{id:"spring",quantity:2}),/数量/);assert.deepEqual(w,pre);
 assert.throws(()=>fairAction(w,{id:"summer"}),/开放/);fairAction(w,{id:"spring"});assert.equal(w.player.inventory.sunroot,1);
 const e=w.events.at(-1);assert.equal(e.eventType,"seasonFairCollected");assert.equal(e.placeId,"plaza");assert.equal(e.quantity,1);assert.equal(navigationFixture().classifyLifeEvent(e,false).scope,"mine");
 assert.equal(navigationFixture().lifeEventSite(e).placeId,"plaza");
 w.minute=33*1440;assert.throws(()=>fairAction(w,{id:"spring"}),/已登记/);assert.equal(w.player.inventory.sunroot,1);assert.equal(w.player.coins,30);
 assert.equal(fairView(w).history[0].eventId,e.id);assert.equal(collectionView(w).entries.find(x=>x.id==="sunroot").count,2);
});
test("all four fair stamps survive year rotation, event pruning and malformed legacy entries",()=>{
 const w=initialWorld();
 const places={spring:[12,12],summer:[17,25],autumn:[29,8],winter:[19,7]};
 for(const [i,id] of ["spring","summer","autumn","winter"].entries()){
  w.minute=(i*7+6)*1440+1439;const s=fairView(w).current;assert.equal(s.id,id);
  // The final instant remains open; the next season invalidates the request.
  movePlayer(w,{x:places[id][0],y:places[id][1]});assert.ok(fairView(w).current.near,id);
  assert.throws(()=>fairAction(w,{id}),/背包/);w.player.inventory[s.item]=1;fairAction(w,{id});assert.equal(w.player.inventory[s.item],undefined);
 }
 w.events=[];w.minute=28*1440;const restored=JSON.parse(JSON.stringify(w));assert.equal(fairView(restored).count,4);assert.equal(restored.player.coins,30);
 const invalid=initialWorld();invalid.player.seasonFairs=[{id:"spring",item:"sunroot",at:0,eventId:1},{id:"summer",item:"sunroot",at:12*1440,eventId:2}];assert.equal(fairView(invalid).count,0);
});
test("public seasonal collections are private and concurrent duplicate submission consumes exactly one item",async()=>{
 const {db,call}=cadenceFixture();for(const id of ["owner","guest"]){await call("/api/state?world=public",id);await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',12,'$.player.y',12,'$.player.inventory.sunroot',2) WHERE user_id=?").bind(id).run()}
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.minute',?) WHERE id=1").bind(5*1440).run();
 const raw=await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first(),a=(await call("/api/state?world=public","owner")).j;
 const req={type:"seasonFair",world:"public",revision:a.revision,playerRevision:a.playerRevision,id:"spring"};
 const r=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(r.map(x=>x.status).sort(),[200,409]);
 const after=(await call("/api/state?world=public","owner")).j,guest=(await call("/api/state?world=public","guest")).j;
 assert.equal(fairView(after.world).count,1);assert.equal(after.world.player.inventory.sunroot,1);assert.equal(after.model.globalUsed,0);assert.equal(fairView(guest.world).count,0);assert.equal(guest.world.player.inventory.sunroot,2);
 assert.ok(!guest.world.events.some(e=>e.eventType==="seasonFairCollected"));assert.ok(guest.world.visitors.every(v=>!("seasonFairs" in v)));assert.equal(fairView((await call("/api/state","owner")).j.world).count,0);
 assert.deepEqual(await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first(),raw);
});

test("resident fair requires full stationary leisure interval at an open location, not arrival, work, rest or a plan",()=>{
 const w=initialWorld(),n=w.npcs[0];w.npcs=[n];w.minute=5*1440+480;
 const plan=(dest="plaza",action="wander")=>[{id:n.id,destination:dest,action,goal:"原有日程",say:""}];
 Object.assign(n,{x:12,y:11,location:"plaza",action:"wander",energy:90,satiety:90});
 advance(w,plan(),"rule");assert.equal(residentFairHistory(n).length,0);assert.equal(residentFairView(w,"spring").participants[0].onSite,true);
 advance(w,plan("plaza","work"),"rule");assert.equal(residentFairHistory(n).length,0);
 advance(w,plan(),"rule");assert.equal(residentFairHistory(n).length,0);
 advance(w,plan("plaza","rest"),"rule");assert.equal(residentFairHistory(n).length,0);
 advance(w,plan(),"rule");assert.equal(residentFairHistory(n).length,0);
 advance(w,plan(),"rule");const e=w.events.find(e=>e.eventType==="residentFairVisited");
 assert.equal(e.minutes,30);assert.equal(e.placeId,"plaza");assert.equal(residentFairView(w,"spring").completed,1);assert.equal(n.goal,"原有日程");assert.equal(w.player.coins,30);
 assert.equal(navigationFixture().classifyLifeEvent(e,true).label,"居民节庆见闻");assert.equal(navigationFixture().lifeEventSite(e).placeId,"plaza");
 assert.equal(ruleReply(w,n,"今年参加过什么节庆").evidenceIds[0],e.id);assert.match(ruleReply(w,n,"今年参加过什么节庆").reply,/春芽花会/);
 advance(w,plan(),"rule");assert.equal(w.events.filter(x=>x.eventType==="residentFairVisited").length,1);
 const r=JSON.parse(JSON.stringify(w));r.events=[];assert.equal(residentFairView(r,"spring").completed,1);
 r.minute=33*1440+480;assert.equal(residentFairView(r,"spring").completed,0);advance(r,plan(),"rule");assert.equal(residentFairView(r,"spring").completed,1);assert.equal(residentFairHistory(r.npcs[0]).length,1);
});
test("resident fair does not credit time crossing opening or season boundaries, unknown or invalid receipts",()=>{
 const w=initialWorld(),n=w.npcs[0];w.npcs=[n];Object.assign(n,{x:12,y:10,location:"plaza",action:"wander",energy:90,satiety:90});
 const plan=[{id:n.id,destination:"plaza",action:"wander",goal:"散步",say:""}];
 w.minute=5*1440-30;advance(w,plan,"rule");assert.equal(residentFairHistory(n).length,0);
 w.minute=7*1440-30;advance(w,plan,"rule");assert.equal(residentFairHistory(n).length,0);
 n.fairVisits=[{id:"spring",at:5*1440,eventId:1},{id:"bad",at:5*1440+30,eventId:2}];assert.equal(residentFairHistory(n).length,0);assert.equal(residentFairView(w,"spring").completed,0);
 assert.match(ruleReply(w,n,"今年参加过什么节庆").reply,/没有核实/);
});
test("one year of natural resident festivals covers every season without sacrificing work, trade or needs",()=>{
 const w=initialWorld(),seen=new Set(),attendance={},counts={};let hunger=0,zero=0,low=0,chat=0;
 for(let i=0;i<1344;i++){
  advanceLife(w,1000+i*7000);
  for(const n of w.npcs){hunger+=+(n.satiety<=45);zero+=+(n.socialLevel===0);low+=+(n.socialLevel<=35)}
  for(const e of w.events){if(seen.has(e.id))continue;seen.add(e.id);counts[e.eventType]=(counts[e.eventType]||0)+1;if(e.kind==="social"&&e.sessionId)chat++;
   if(e.eventType==="residentFairVisited"){const n=w.npcs.find(n=>n.id===e.npcId);assert.equal(n.location,e.placeId);assert.equal(n.destination,undefined);assert.ok(["wander","socialize","read"].includes(n.action));(attendance[e.season]||=[]).push(e.npcId);}
  }
 }
 assert.deepEqual(attendance,{spring:["bai","cheng","lan"],summer:["ye"],autumn:["hui","mi","post"],winter:["cheng","lan","post","bai"]});
 assert.equal(hunger,3850);assert.equal(zero,1539);assert.equal(low,4350);assert.equal(counts.professionComplete,264);assert.equal(counts.npcTrade,116);assert.equal(counts.homeMeal,251);assert.equal(counts.neighborGreeting,99);assert.equal(counts.hobbyCompleted,6);assert.equal(counts.aspirationCompleted,73);assert.ok(chat>250);
 assert.equal(w.player.coins,30);assert.equal(fairView(w).count,0);assert.equal(residentFairHistory(w.npcs[0]).length,2);
});
test("shared resident fair attendance is visible to both accounts without creating personal traveler stamps or spending API",async()=>{
 const {db,call}=cadenceFixture();for(const id of ["owner","guest"])await call("/api/state?world=public",id);
 const w=initialWorld();for(let i=0;i<240;i++)advanceLife(w,1000+i*7000);
 delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(w)).run();
 const a=(await call("/api/state?world=public","owner")).j;
 const r=await call("/api/action","owner",{type:"ruleStep",world:"public",revision:a.revision,playerRevision:a.playerRevision});assert.equal(r.status,200);
 const b=(await call("/api/state?world=public","guest")).j;
 const v=residentFairView(b.world,"spring");assert.equal(v.completed,1);assert.equal(v.participants.find(n=>n.record).id,"bai");assert.equal(residentFairView(r.j.world,"spring").completed,1);assert.equal(fairView(b.world).count,0);assert.equal(fairView(r.j.world).count,0);assert.equal(b.model.globalUsed,0);
 assert.equal(residentFairView((await call("/api/state","owner")).j.world,"spring").completed,0);
});

test("actual festival greeting uses the selected pair and real prior attendance evidence, without extra social gains",()=>{
 const w=initialWorld();for(let i=0;i<922;i++)advanceLife(w,1000+i*7000);
 const [a,b]=["mi","hui"].map(id=>w.npcs.find(n=>n.id===id));assert.equal(w.minute,19*1440+780);
 const before=w.seq;assert.equal(fairSocialView(w,"autumn"),null);advanceLife(w,1000+922*7000);
 const event=w.events.find(e=>e.id>before&&e.fairExchange);assert.equal(event.eventType,"neighborGreeting");assert.deepEqual(event.participants,[a.id,b.id]);assert.equal(event.encounter,undefined);assert.equal(event.location,"market");
 assert.deepEqual(event.evidenceIds,[2655,2609]);assert.deepEqual(event.evidenceSnapshots.map(x=>x.eventId),event.evidenceIds);assert.match(event.dialogue[0].text,/秋实集市/);assert.match(event.dialogue[1].text,/画册/);
 assert.equal(navigationFixture().classifyLifeEvent(event,true).label,"节庆问候");assert.equal(navigationFixture().lifeEventSite(event).placeId,"market");
 for(const n of [a,b])assert.deepEqual(n.memory.find(m=>m.eventId===event.id).evidenceIds,event.evidenceIds);
 const view=fairSocialView(w,"autumn");assert.equal(view.kind,"greeting");assert.equal(view.eventId,event.id);assert.equal(view.lines.length,2);
 w.events=[];assert.equal(fairSocialView(JSON.parse(JSON.stringify(w)),"autumn").eventId,event.id);
 w.minute+=28*1440;assert.equal(fairSocialView(w,"autumn"),null);assert.equal(fairSocialHistory(w).length,2);
});
test("actual shared festival dialogue is not inferred from proximity or an invalid attendance receipt",()=>{
 const make=()=>{const w=initialWorld();for(let i=0;i<922;i++)advanceLife(w,1000+i*7000);return w};
 for(const alter of [w=>{delete w.npcs.find(n=>n.id==="mi").fairVisits},w=>{const n=w.npcs.find(n=>n.id==="hui");n.memory=n.memory.filter(m=>m.type!=="residentFair")},w=>{w.fairSocial=[{id:"autumn",at:w.minute,eventId:99999,kind:"greeting",evidenceIds:[1,2],lines:[{id:"mi",name:"蜜芽",text:"旧问候"},{id:"hui",name:"绘溪",text:"旧回答"}]}]}]){
  const w=make();alter(w);const seq=w.seq;advanceLife(w,1000+922*7000);const e=w.events.find(e=>e.id>seq&&e.eventType==="neighborGreeting"&&e.participants.includes("mi")&&e.participants.includes("hui"));assert.ok(e);assert.equal(e.fairExchange,undefined);assert.match(e.dialogue[0].text,/见到你真好/);
 }
});
test("full natural year enriches only actual three seasonal exchanges, preserves all baseline social/economic activity",()=>{
 const w=initialWorld(),seen=new Set(),counts={},fair=[];let hunger=0,zero=0,low=0;
 for(let i=0;i<1344;i++){advanceLife(w,1000+i*7000);for(const n of w.npcs){hunger+=+(n.satiety<=45);zero+=+(n.socialLevel===0);low+=+(n.socialLevel<=35)}
  for(const e of w.events){if(seen.has(e.id))continue;seen.add(e.id);const k=e.eventType||e.kind;counts[k]=(counts[k]||0)+1;
   if(e.fairExchange){fair.push([e.fairExchange.id,k]);assert.equal(e.evidenceSnapshots.slice(0,2).length,2);assert.equal(e.evidenceIds.slice(0,2).length,2);assert.equal(e.dialogue.filter(l=>l.at===e.fairExchange.at).length,2);if(k==="social"){assert.equal(e.dialogue.length,4);assert.equal(navigationFixture().classifyLifeEvent(e,true).label,"节庆会话")}}
  }
 }
 assert.deepEqual(fair,[["spring","social"],["autumn","neighborGreeting"],["winter","social"]]);
 assert.equal(counts.social,281);assert.equal(counts.neighborGreeting,99);assert.equal(counts.professionComplete,264);assert.equal(counts.npcTrade,116);assert.equal(counts.residentFairVisited,11);assert.equal(hunger,3850);assert.equal(zero,1539);assert.equal(low,4350);assert.equal(fairSocialHistory(w).length,3);
});
test("shared festival evidence is available to both accounts, never records a traveler's private stamp",async()=>{
 const {db,call}=cadenceFixture();for(const id of ["owner","guest"])await call("/api/state?world=public",id);
 const w=initialWorld();for(let i=0;i<922;i++)advanceLife(w,1000+i*7000);delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(w)).run();
 const a=(await call("/api/state?world=public","owner")).j,r=await call("/api/action","owner",{type:"ruleStep",world:"public",revision:a.revision,playerRevision:a.playerRevision});assert.equal(r.status,200);
 const b=(await call("/api/state?world=public","guest")).j;assert.deepEqual(fairSocialView(r.j.world,"autumn"),fairSocialView(b.world,"autumn"));assert.equal(fairSocialView(b.world,"autumn").eventId,2661);assert.equal(fairView(b.world).count,0);assert.equal(b.model.globalUsed,0);
 assert.equal(fairSocialView((await call("/api/state","owner")).j.world,"autumn"),null);
});

test("functional cottage chest conserves real bag items and discovery; placed chest, distance, limits and empty removal are enforced",()=>{
 const w=initialWorld(),act=(operation,item,quantity=1)=>houseAction(w,{operation,item,quantity}),view=()=>houseView(w);
 w.player.inventory={sunroot:20,silverfish:20,moonflower:1,fruitBasket:1};
 assert.equal(view().stored,0);assert.equal(view().chestPlaced,false);
 assert.throws(()=>act("deposit","sunroot"),/小屋/);movePlayer(w,{x:5,y:15});assert.throws(()=>act("deposit","sunroot"),/摆放/);
 movePlayer(w,{x:36,y:8});act("buy","chest");assert.equal(w.player.coins,20);assert.throws(()=>act("buy","chest"),/上限/);
 movePlayer(w,{x:5,y:15});houseAction(w,{operation:"place",item:"chest",x:1,y:1});assert.equal(view().chestPlaced,true);
 for(const extra of [{item:"fruitBasket",quantity:1},{item:"__proto__",quantity:1},{item:"sunroot",quantity:0},{item:"sunroot",quantity:21},{item:"sunroot",quantity:"1"},{item:"sunroot",quantity:1.5}])assert.throws(()=>houseAction(w,{operation:"deposit",...extra}),/无效/);
 act("deposit","sunroot",20);act("deposit","silverfish",20);assert.equal(view().stored,40);assert.equal(w.player.inventory.sunroot,undefined);assert.equal(w.player.inventory.silverfish,undefined);
 const receipt=w.events.at(-1);assert.equal(receipt.eventType,"chestDeposited");assert.equal(receipt.quantity,20);assert.equal(navigationFixture().classifyLifeEvent(receipt,false).scope,"mine");assert.equal(navigationFixture().lifeEventSite(receipt).placeId,"cottage");
 const before=structuredClone(w);assert.throws(()=>act("deposit","moonflower"),/空间/);assert.throws(()=>act("withdraw","moonflower"),/不足/);assert.throws(()=>houseAction(w,{operation:"remove",x:1,y:1}),/取空/);assert.deepEqual(w,before);
 // A purchased new furniture item cannot erase chest contents.
 movePlayer(w,{x:36,y:8});act("buy","lamp");assert.equal(view().stored,40);assert.throws(()=>act("withdraw","sunroot",20),/小屋/);movePlayer(w,{x:5,y:15});
 act("withdraw","sunroot",20);assert.equal(view().stored,20);assert.equal(w.player.inventory.sunroot,20);assert.equal(collectionView(w).entries.find(e=>e.id==="sunroot").count,20);
 act("withdraw","silverfish",20);assert.equal(w.player.inventory.silverfish,20);assert.equal(view().stored,0);assert.equal(collectionView(w).entries.find(e=>e.id==="silverfish").count,20);
 houseAction(w,{operation:"remove",x:1,y:1});assert.equal(view().available.chest,1);assert.equal(view().chestPlaced,false);assert.equal(w.player.coins,15);
});
test("stored goods cannot be used from a distance and withdraw never exceeds per-item bag cap; old saves unchanged",()=>{
 const w=initialWorld();movePlayer(w,{x:36,y:8});houseAction(w,{operation:"buy",item:"chest"});movePlayer(w,{x:5,y:15});houseAction(w,{operation:"place",item:"chest",x:1,y:1});
 w.player.inventory={sunroot:20,silverfish:2};
 houseAction(w,{operation:"deposit",item:"sunroot",quantity:20});w.player.inventory.sunroot=19;
 const snapshot=structuredClone(w);assert.throws(()=>houseAction(w,{operation:"withdraw",item:"sunroot",quantity:2}),/背包空间/);assert.deepEqual(w,snapshot);
 houseAction(w,{operation:"withdraw",item:"sunroot",quantity:1});assert.equal(w.player.inventory.sunroot,20);assert.equal(houseView(w).storage.sunroot,19);
 houseAction(w,{operation:"deposit",item:"silverfish",quantity:2});movePlayer(w,{x:19,y:7});assert.throws(()=>economyAction(w,{operation:"craft",recipe:"riverSoup"}),/原料/);assert.equal(houseView(w).storage.silverfish,2);
 const restored=JSON.parse(JSON.stringify(w));assert.deepEqual(houseView(restored).storage,{sunroot:19,silverfish:2});assert.equal(houseView(initialWorld()).stored,0);
});
test("shared-town personal chest transactions are isolated and simultaneous duplicate transfer is applied at most once",async()=>{
 const {call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const act=async(type,extra)=>{const r=await call("/api/action","owner",body(a,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 await act("move",{x:28,y:15});await act("economy",{operation:"buy",item:"honeyBread"});await act("economy",{operation:"buy",item:"honeyBread"});
 await act("move",{x:36,y:8});await act("house",{operation:"buy",item:"chest"});await act("move",{x:5,y:15});await act("house",{operation:"place",item:"chest",x:1,y:1});
 const req=body(a,"house",{operation:"deposit",item:"honeyBread",quantity:1}),r=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(r.map(x=>x.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;assert.equal(a.world.player.inventory.honeyBread,1);assert.equal(houseView(a.world).storage.honeyBread,1);
 assert.equal(houseView(b.world).stored,0);assert.equal(b.world.player.coins,30);assert.ok(!b.world.events.some(e=>e.eventType==="chestDeposited"));assert.ok(b.world.visitors.every(v=>!("house" in v)));
 await act("house",{operation:"withdraw",item:"honeyBread",quantity:1});assert.equal(a.world.player.inventory.honeyBread,2);assert.equal(houseView(a.world).stored,0);assert.equal(a.model.globalUsed,0);
 assert.equal(houseView((await call("/api/state","owner")).j.world).owned.chest,0);
});

test("home stove requires real owned and placed furniture and legal presence; three recipes preserve their exact ingredients, prices and evidence",()=>{
 const w=initialWorld(),cook=recipe=>economyAction(w,{operation:"craft",recipe,station:"cottage"});
 w.player.inventory={starberry:2,honeyBread:1,silverfish:1,sunroot:1};
 assert.throws(()=>cook("starberryTart"),/小屋/);movePlayer(w,{x:5,y:15});assert.throws(()=>cook("starberryTart"),/摆放/);
 movePlayer(w,{x:36,y:8});houseAction(w,{operation:"buy",item:"stove"});assert.equal(w.player.coins,18);assert.equal(houseView(w).stovePlaced,false);
 assert.throws(()=>houseAction(w,{operation:"buy",item:"stove"}),/拥有上限/);
 movePlayer(w,{x:5,y:15});assert.throws(()=>cook("starberryTea"),/摆放/);houseAction(w,{operation:"place",item:"stove",x:2,y:1});
 assert.equal(houseView(w).stovePlaced,true);const before=structuredClone(w);
 assert.throws(()=>economyAction(w,{operation:"craft",recipe:"starberryTea",station:"market"}),/地点无效/);assert.throws(()=>economyAction(w,{operation:"craft",recipe:"starberryTea",station:"cottage",quantity:2}),/数量无效/);assert.deepEqual(w,before);
 for(const recipe of ["starberryTart","starberryTea","riverSoup"]){
  cook(recipe);assert.equal(w.player.inventory[recipe],1);const e=w.events.at(-1);assert.equal(e.placeId,"cottage");assert.equal(e.stationKind,"homeStove");assert.equal(e.itemId,recipe);assert.equal(navigationFixture().lifeEventSite(e).placeId,"cottage");assert.equal(navigationFixture().classifyLifeEvent(e,false).scope,"mine");
 }
 assert.deepEqual(w.player.inventory,{starberryTart:1,starberryTea:1,riverSoup:1});assert.equal(w.player.coins,18);
 assert.throws(()=>cook("riverSoup"),/缺少制作原料/);assert.equal(collectionView(w).entries.find(e=>e.id==="riverSoup").count,1);
 houseAction(w,{operation:"remove",x:2,y:1});assert.equal(houseView(w).stovePlaced,false);assert.throws(()=>cook("starberryTea"),/摆放/);
});
test("stove cannot craft with stored ingredients or a full result stack, and original stations remain usable",()=>{
 const w=initialWorld();movePlayer(w,{x:36,y:8});houseAction(w,{operation:"buy",item:"stove"});houseAction(w,{operation:"buy",item:"chest"});
 movePlayer(w,{x:5,y:15});houseAction(w,{operation:"place",item:"stove",x:2,y:1});houseAction(w,{operation:"place",item:"chest",x:1,y:1});w.player.inventory={starberry:1};
 houseAction(w,{operation:"deposit",item:"starberry",quantity:1});const craft=()=>economyAction(w,{operation:"craft",recipe:"starberryTea",station:"cottage"});assert.throws(craft,/缺少制作原料/);
 houseAction(w,{operation:"withdraw",item:"starberry",quantity:1});w.player.inventory.starberryTea=20;const before=structuredClone(w);assert.throws(craft,/背包上限/);assert.deepEqual(w,before);
 delete w.player.inventory.starberryTea;movePlayer(w,{x:19,y:7});assert.throws(craft,/小屋/);
 w.player.inventory.silverfish=1;w.player.inventory.sunroot=1;economyAction(w,{operation:"craft",recipe:"riverSoup"});assert.equal(w.events.at(-1).placeId,"cafe");assert.equal(w.events.at(-1).stationKind,undefined);assert.equal(w.player.inventory.riverSoup,1);assert.equal(w.player.coins,8);
});
test("public home stove is private and a concurrent craft consumes ingredients once",async()=>{
 const {db,call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const act=async(type,extra)=>{const r=await call("/api/action","owner",body(a,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 await act("move",{x:36,y:8});await act("house",{operation:"buy",item:"stove"});await act("move",{x:5,y:15});await act("house",{operation:"place",item:"stove",x:1,y:1});
 await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.inventory.starberry',2) WHERE user_id='owner'").bind().run();
 await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',5,'$.player.y',15,'$.player.inventory.starberry',1) WHERE user_id='guest'").bind().run();
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 const req=s=>body(s,"economy",{operation:"craft",recipe:"starberryTea",station:"cottage"}),rs=await Promise.all([call("/api/action","owner",req(a)),call("/api/action","owner",req(a))]);assert.deepEqual(rs.map(x=>x.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;assert.equal(a.world.player.inventory.starberry,1);assert.equal(a.world.player.inventory.starberryTea,1);
 assert.equal(a.model.globalUsed,0);assert.equal(a.world.player.coins,18);assert.equal(houseView(b.world).stovePlaced,false);assert.equal(b.world.player.inventory.starberry,1);assert.equal((await call("/api/action","guest",req(b))).status,400);
 assert.ok(!b.world.events.some(e=>e.stationKind==="homeStove"));assert.ok(b.world.visitors.every(v=>!("house" in v)));assert.equal(houseView((await call("/api/state","owner")).j.world).stovePlaced,false);
});

test("third resident story requires acceptance, both placed furniture and an actual new home tea, one-time reward and evidence",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="shi"),act=operation=>storyAction(w,{id:"warm-home",operation}),view=()=>homeStoryView(w),cook=()=>economyAction(w,{operation:"craft",recipe:"starberryTea",station:"cottage"});
 assert.equal(view().status,"available");assert.throws(()=>act("accept"),/砾石身边/);movePlayer(w,{x:n.x,y:n.y});assert.throws(()=>act("finish"),/先实际/);act("accept");const opened=view().acceptedEventId;
 assert.equal(view().status,"accepted");assert.throws(()=>act("accept"),/已经/);assert.ok(n.memory.some(m=>m.eventId===opened&&m.storyId==="warm-home"));
 movePlayer(w,{x:36,y:8});houseAction(w,{operation:"buy",item:"stove"});houseAction(w,{operation:"buy",item:"chest"});assert.equal(w.player.coins,8);
 movePlayer(w,{x:5,y:15});houseAction(w,{operation:"place",item:"stove",x:2,y:1});w.player.inventory.starberry=2;
 cook();assert.equal(view().status,"accepted");assert.equal(w.player.inventory.starberryTea,1);
 houseAction(w,{operation:"place",item:"chest",x:1,y:1});
 cook();assert.equal(view().status,"brewed");const crafted=w.events.at(-1);assert.equal(crafted.homeStoryId,"warm-home");assert.deepEqual(crafted.homeLayout,{chest:"1,1",stove:"2,1"});assert.equal(view().craftEventId,crafted.id);assert.equal(w.player.inventory.starberryTea,2);
 assert.throws(()=>act("finish"),/砾石身边/);movePlayer(w,{x:n.x,y:n.y});
 act("finish");assert.equal(view().status,"complete");assert.equal(w.player.coins,22);assert.equal(w.player.inventory.starberryTea,1);assert.equal(n.relationships.player,8);
 const e=w.events.at(-1);assert.deepEqual(e.evidenceIds,[opened,crafted.id]);assert.equal(view().completionEventId,e.id);
 assert.equal(ruleReply(w,n,"还记得家园认证吗").evidenceIds[0],e.id);assert.match(ruleReply(w,n,"还记得家园认证吗").reply,/颁发了认证/);
 assert.equal(retrieve(n,"家园认证")[0].eventId,e.id);
 const saved=structuredClone(w);assert.throws(()=>act("finish"),/一次/);assert.deepEqual(w,saved);
 w.events=[];assert.equal(homeStoryView(JSON.parse(JSON.stringify(w))).status,"complete");
 assert.equal(storyView(w).status,"available");assert.equal(postcardView(w).status,"available");
});
test("public tea recipe, old prepared tea, and crafting before story acceptance do not forge the home milestone",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="shi");movePlayer(w,{x:36,y:8});houseAction(w,{operation:"buy",item:"stove"});houseAction(w,{operation:"buy",item:"chest"});
 movePlayer(w,{x:5,y:15});houseAction(w,{operation:"place",item:"stove",x:2,y:1});houseAction(w,{operation:"place",item:"chest",x:1,y:1});
 w.player.inventory.starberry=2;economyAction(w,{operation:"craft",recipe:"starberryTea",station:"cottage"});assert.equal(homeStoryView(w).status,"available");
 movePlayer(w,{x:n.x,y:n.y});storyAction(w,{id:"warm-home",operation:"accept"});assert.throws(()=>storyAction(w,{id:"warm-home",operation:"finish"}),/先实际/);
 // The tea pavilion remains valid but does not count toward home brewing.
 movePlayer(w,{x:11,y:34});
 economyAction(w,{operation:"craft",recipe:"starberryTea"});assert.equal(homeStoryView(w).status,"accepted");assert.equal(w.player.inventory.starberryTea,2);
});
test("public personal home story, memory and one-time reward remain isolated under duplicate final submit",async()=>{
 const {db,call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const act=async(type,extra)=>{const r=await call("/api/action","owner",body(a,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 let shi=a.world.npcs.find(n=>n.id==="shi");await act("move",{x:shi.x,y:shi.y});await act("story",{id:"warm-home",operation:"accept"});await act("move",{x:36,y:8});await act("house",{operation:"buy",item:"chest"});await act("house",{operation:"buy",item:"stove"});await act("move",{x:5,y:15});await act("house",{operation:"place",item:"chest",x:1,y:1});await act("house",{operation:"place",item:"stove",x:2,y:1});
 await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.inventory.starberry',1) WHERE user_id='owner'").bind().run();a=(await call("/api/state?world=public","owner")).j;
 await act("economy",{operation:"craft",recipe:"starberryTea",station:"cottage"});shi=a.world.npcs.find(n=>n.id==="shi");await act("move",{x:shi.x,y:shi.y});const req=body(a,"story",{id:"warm-home",operation:"finish"});
 const rs=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(homeStoryView(a.world).status,"complete");assert.equal(a.world.player.coins,22);assert.equal(a.world.player.inventory.starberryTea,undefined);assert.equal(a.model.globalUsed,0);
 assert.equal(homeStoryView(b.world).status,"available");assert.equal(b.world.player.coins,30);assert.ok(!b.world.events.some(e=>e.storyId==="warm-home"));assert.ok(!b.world.npcs.find(n=>n.id==="shi").memory.some(m=>m.storyId==="warm-home"));assert.equal(b.world.npcs.find(n=>n.id==="shi").relationships.player,0);
 assert.equal(homeStoryView((await call("/api/state","owner")).j.world).status,"available");
});

test("home story guide tracks actual missing furniture, placement, resources, brewing, stored tea and moving recipient",()=>{
 const nav=navigationFixture(),w=initialWorld(),shi=w.npcs.find(n=>n.id==="shi"),guide=()=>nav.advancedStoryGuide(w,"home"),target=()=>nav.questTarget(w,"home");
 assert.equal(target().id,"shi");assert.equal(target().tab,"people");movePlayer(w,nav.questRoute(w,"home").destination);storyAction(w,{id:"warm-home",operation:"accept"});
 assert.equal(target().id,"workshop");const before=structuredClone(w);guide();assert.deepEqual(w,before);
 w.player.coins=3;assert.equal(target(),null);assert.match(guide().wait.label,/星币不足/);
 w.player.inventory.sunroot=1;assert.equal(target().id,"market");assert.equal(target().tab,"farm");
 w.player.coins=30;delete w.player.inventory.sunroot;movePlayer(w,nav.questRoute(w,"home").destination);houseAction(w,{operation:"buy",item:"chest"});houseAction(w,{operation:"buy",item:"stove"});
 assert.equal(target().id,"cottage");movePlayer(w,nav.questRoute(w,"home").destination);houseAction(w,{operation:"place",item:"chest",x:1,y:1});assert.equal(target().id,"cottage");houseAction(w,{operation:"place",item:"stove",x:2,y:1});assert.equal(target().id,"farm");
 w.player.inventory.starberry=1;houseAction(w,{operation:"deposit",item:"starberry",quantity:1});assert.match(target().label,/取出星莓/);
 houseAction(w,{operation:"withdraw",item:"starberry",quantity:1});assert.match(target().label,/冲泡星莓茶/);
 economyAction(w,{operation:"craft",recipe:"starberryTea",station:"cottage"});assert.equal(target().id,"shi");
 houseAction(w,{operation:"deposit",item:"starberryTea",quantity:1});assert.match(target().label,/取出星莓茶/);houseAction(w,{operation:"withdraw",item:"starberryTea",quantity:1});
 Object.assign(shi,{x:29,y:8});assert.equal(target().x,29);
 const route=nav.questRoute(w,"home");assert.ok(route.path.length>0);movePlayer(w,route.destination);storyAction(w,{id:"warm-home",operation:"finish"});assert.equal(target(),null);assert.equal(guide(),null);
});
test("postcard guide uses eligible actual observations, waits without fake marker, then points to atelier and current Hui",()=>{
 const nav=navigationFixture(),w=initialWorld(),hui=w.npcs.find(n=>n.id==="hui"),guide=()=>nav.advancedStoryGuide(w,"postcard"),target=()=>nav.questTarget(w,"postcard");
 assert.equal(target().id,"hui");movePlayer(w,nav.questRoute(w,"postcard").destination);storyAction(w,{id:"scenery-postcard",operation:"accept"});
 assert.ok(["pond","meadow","spring","forest"].includes(target().id));assert.equal(target().tab,"nature");
 // Verify the closest of the four actual available routes is chosen.
 const options=[{id:"pond",x:12,y:16},{id:"meadow",x:43,y:31},{id:"spring",x:54,y:10},{id:"forest",x:54,y:29}].map(p=>({id:p.id,size:nav.mapLegalRadiusRoute(w.player,p,3).length})).sort((a,b)=>a.size-b.size||a.id.localeCompare(b.id));
 assert.equal(target().id,options[0].id);
 movePlayer(w,{x:12,y:16});natureAction(w,{id:"pond-light"});assert.equal(target().id,"meadow");
 w.minute=21*1440+1140;assert.equal(target().id,"plaza");assert.match(target().label,/星灯雪夜/);w.minute=21*1440+1320;assert.equal(target(),null);assert.equal(nav.questRoute(w,"postcard"),null);assert.match(guide().wait.detail,/1\/2/);assert.equal(guide().wait.tab,"nature");
 w.minute=28*1440+1140;assert.equal(target().id,"garden");assert.equal(target().tab,"nature");
 // After the new evening observation window closes, the legacy starry-sky route remains.
 w.minute=28*1440+1320;assert.equal(target().id,"observatory");movePlayer(w,nav.questRoute(w,"postcard").destination);natureAction(w,{id:"observatory-stars"});
 assert.equal(target().id,"atelier");movePlayer(w,nav.questRoute(w,"postcard").destination);storyAction(w,{id:"scenery-postcard",operation:"draft",scenes:["pond-light","observatory-stars"]});assert.equal(target().id,"hui");
 Object.assign(hui,{x:29,y:8});assert.equal(target().x,29);movePlayer(w,nav.questRoute(w,"postcard").destination);storyAction(w,{id:"scenery-postcard",operation:"finish"});assert.equal(guide(),null);assert.equal(target(),null);
});
test("advanced story target is read-only, never points to a completed or impossible task and is independent of other tracks",()=>{
 const nav=navigationFixture(),w=initialWorld();const before=structuredClone(w);
 for(const id of ["home","postcard","story","book","fruit","daily","off"]){const route=nav.questRoute(w,id);if(route?.path)assert.ok(route.path.every(p=>nav.mapPassable(p.x,p.y)))}
 assert.deepEqual(w,before);assert.equal(nav.questTarget(w,"story").id,"ye");assert.equal(nav.questTarget(w,"book").id,"bai");assert.equal(nav.questTarget(w,"off"),null);
});

test("advanced waypoint stops at legal interaction radius, not a Manhattan-near tile across a blocker",()=>{
 const nav=navigationFixture(),w=initialWorld(),hui=w.npcs.find(n=>n.id==="hui");movePlayer(w,{x:hui.x,y:hui.y});storyAction(w,{id:"scenery-postcard",operation:"accept"});movePlayer(w,{x:13,y:14});w.minute=570;
 assert.equal(nav.questTarget(w,"postcard").id,"pond");assert.equal(nav.mapRoute(w.player,{x:12,y:16},3).length,0);
 assert.equal(landmarkNear(w.player,"pond"),false);const route=nav.questRoute(w,"postcard");assert.ok(route.path.length>0);movePlayer(w,route.destination);assert.equal(landmarkNear(w.player,"pond"),true);natureAction(w,{id:"pond-light"});assert.equal(nav.questTarget(w,"postcard").id,"meadow");
});

test("natural material nodes require an actual reachable interaction; daily renewal and discovery persist",()=>{
 const w=initialWorld(),g=node=>gatherAction(w,{node}),nav=navigationFixture();
 assert.equal(gatherView(w).length,6);assert.throws(()=>g("wood"),/3格/);assert.throws(()=>g("__proto__"),/无效/);
 for(const v of gatherView(w).filter(v=>v.available)){
  assert.ok(nav.mapPassable(v.x,v.y));const path=nav.mapLegalRadiusRoute(w.player,v,3);assert.ok(path.length);
  movePlayer(w,path.at(-1));assert.ok(gatherView(w).find(r=>r.id===v.id).near);
  const before=w.player.coins;g(v.id);assert.equal(w.player.inventory[v.item],1);assert.equal(w.player.coins,before);
  const e=w.events.at(-1),site=nav.lifeEventSite(e);assert.equal(e.eventType,"naturalMaterialGathered");assert.equal(site.x,v.x);assert.equal(site.y,v.y);
  const snapshot=structuredClone(w);assert.throws(()=>g(v.id),/今天已经/);assert.deepEqual(w,snapshot);
 }
 assert.equal(collectionView(w).discovered,5);
 const reloaded=JSON.parse(JSON.stringify(w));assert.ok(gatherView(reloaded).filter(r=>r.available).every(r=>r.record));
 reloaded.minute=1440;assert.ok(gatherView(reloaded).every(r=>!r.record));
 movePlayer(reloaded,{x:6,y:27});reloaded.player.inventory.fallenwood=20;const before=structuredClone(reloaded);assert.throws(()=>gatherAction(reloaded,{node:"wood"}),/背包/);assert.deepEqual(reloaded,before);
 reloaded.player.inventory.fallenwood=1;gatherAction(reloaded,{node:"wood"});assert.equal(reloaded.player.inventory.fallenwood,2);assert.equal(collectionView(reloaded).entries.find(r=>r.id==="fallenwood").count,2);
});
test("seasonal pine mint harvest is daylight, weather and season constrained; tea crafting and actual gift preserve discoveries",()=>{
 const w=initialWorld(),spec={x:56,y:12},gift=()=>economyAction(w,{operation:"gift",item:"pineMintTea",npc:"bai"}),craft=()=>economyAction(w,{operation:"craft",recipe:"pineMintTea"}),g=()=>gatherAction(w,{node:"mint"}),view=()=>gatherView(w).find(n=>n.id==="mint");
 assert.equal(view().available,true);assert.throws(g,/3格/);movePlayer(w,spec);assert.throws(()=>gatherAction(w,{node:"mint",quantity:2}),/无效/);
 assert.equal(gatherAvailability("mint",0).available,false);assert.equal(gatherAvailability("mint",480).available,true);assert.equal(gatherAvailability("mint",1440+480).available,false);assert.equal(gatherAvailability("mint",2880+480).available,true);assert.equal(gatherAvailability("mint",7*1440+480).available,true);assert.equal(gatherAvailability("mint",14*1440+480).available,false);assert.equal(gatherAvailability("mint",21*1440+480).available,false);
 w.minute=1140;const night=structuredClone(w);assert.throws(g,/夜间/);assert.deepEqual(w,night);w.minute=1440+480;assert.throws(g,/雨雪/);w.minute=2880+480;
 assert.equal(view().available,true);g();const event=w.events.at(-1);assert.equal(event.season,"spring");assert.equal(event.weather,"cloud");assert.equal(event.itemId,"pineMint");assert.equal(w.player.inventory.pineMint,1);assert.deepEqual({x:navigationFixture().lifeEventSite(event).x,y:navigationFixture().lifeEventSite(event).y},spec);
 assert.throws(g,/今天已经/);movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant",item:"starberry"});for(let i=0;i<3;i++)advanceLife(w,i*7000);farmAction(w,{operation:"harvest"});assert.equal(w.player.inventory.starberry,2);assert.throws(craft,/茶亭/);
 w.minute=14*1440+480;movePlayer(w,spec);assert.throws(g,/秋冬/);assert.equal(w.player.inventory.pineMint,1);movePlayer(w,{x:11,y:34});craft();assert.deepEqual(w.player.inventory,{starberry:1,pineMintTea:1});assert.equal(w.player.coins,26);
 assert.equal(collectionView(w).entries.find(e=>e.id==="pineMint").count,1);assert.equal(collectionView(w).badges.find(b=>b.id==="pineTea").earned,true);assert.throws(craft,/原料/);
 const bai=w.npcs.find(n=>n.id==="bai"),before=bai.relationships.player||0;movePlayer(w,bai);gift();assert.equal(bai.relationships.player,before+10);assert.equal(w.player.inventory.pineMintTea,undefined);assert.equal(collectionView(w).entries.find(e=>e.id==="pineMintTea").count,1);assert.equal(w.player.coins,26);
});
test("public seasonal gathering uses a current shared calendar and atomic private collection, not global depletion",async()=>{
 const {db,call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:56,y:12});b=await act("guest",b,"move",{x:56,y:12});const g=body(a,"gather",{node:"mint",season:"summer"});
 assert.equal((await call("/api/action","owner",{...g,revision:a.revision-1})).status,409);const both=await Promise.all([call("/api/action","owner",g),call("/api/action","owner",g)]);assert.deepEqual(both.map(r=>r.status).sort(),[200,409]);
 a=both.find(r=>r.status===200).j;assert.equal(a.world.player.inventory.pineMint,1);b=(await call("/api/state?world=public","guest")).j;assert.equal(b.world.player.inventory.pineMint,undefined);assert.equal(gatherView(b.world).find(n=>n.id==="mint").record,null);
 b=await act("guest",b,"gather",{node:"mint"});assert.equal(b.world.player.inventory.pineMint,1);assert.equal(a.world.player.coins,30);assert.equal(a.model.globalUsed,0);
 const row=await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first(),w=JSON.parse(row.state_json);w.minute=1440+480;
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1").bind(JSON.stringify(w)).run();a=(await call("/api/state?world=public","owner")).j;
 const rain=await call("/api/action","owner",body(a,"gather",{node:"mint",weather:"clear"}));assert.equal(rain.status,400);assert.match(rain.j.error,/雨雪/);
 const after=(await call("/api/state?world=public","owner")).j;assert.equal(after.world.player.inventory.pineMint,1);assert.equal(after.playerRevision,a.playerRevision);
});
test("craft-only lantern requires actual workshop, consumes backpack materials, preserves discoveries and ownership",()=>{
 const w=initialWorld(),craft=()=>houseAction(w,{operation:"craft",item:"riverLantern"});
 assert.throws(craft,/工坊/);movePlayer(w,{x:36,y:8});assert.throws(()=>houseAction(w,{operation:"buy",item:"riverLantern"}),/只能/);
 assert.throws(craft,/原料/);movePlayer(w,{x:6,y:27});gatherAction(w,{node:"wood"});movePlayer(w,{x:19,y:27});gatherAction(w,{node:"stone"});
 movePlayer(w,{x:36,y:8});craft();assert.deepEqual(w.player.inventory,{});assert.equal(w.player.coins,30);assert.equal(houseView(w).available.riverLantern,1);
 assert.equal(w.events.at(-1).eventType,"furnitureCrafted");assert.equal(collectionView(w).discovered,2);assert.throws(craft,/原料/);
 movePlayer(w,{x:5,y:15});houseAction(w,{operation:"place",item:"riverLantern",x:1,y:1});assert.equal(houseView(w).placements["1,1"],"riverLantern");
 assert.equal(houseView(JSON.parse(JSON.stringify(w))).owned.riverLantern,1);
 movePlayer(w,{x:36,y:8});w.player.house.owned.riverLantern=3;w.player.inventory={fallenwood:1,riverstone:1};const snapshot=structuredClone(w);assert.throws(craft,/拥有上限/);assert.deepEqual(w,snapshot);
});
test("public gathering is per traveler, revision-safe and private, and crafting uses no AI quota",async()=>{
 const {call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const act=async(type,extra)=>{const r=await call("/api/action","owner",body(a,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 await act("move",{x:6,y:27});const req=body(a,"gather",{node:"wood"}),race=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(race.map(x=>x.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(a.world.player.inventory.fallenwood,1);assert.equal(b.world.player.inventory.fallenwood,undefined);assert.ok(!b.world.events.some(e=>e.eventType==="naturalMaterialGathered"));
 let r=await call("/api/action","guest",body(b,"move",{x:6,y:27}));assert.equal(r.status,200);r=await call("/api/action","guest",body(r.j,"gather",{node:"wood"}));assert.equal(r.status,200);assert.equal(r.j.world.player.inventory.fallenwood,1);
 await act("move",{x:19,y:27});await act("gather",{node:"stone"});await act("move",{x:36,y:8});await act("house",{operation:"craft",item:"riverLantern"});
 b=(await call("/api/state?world=public","guest")).j;assert.equal(houseView(a.world).owned.riverLantern,1);assert.equal(houseView(b.world).owned.riverLantern,0);assert.ok(!b.world.events.some(e=>e.eventType==="furnitureCrafted"));assert.equal(a.model.globalUsed,0);assert.equal(houseView((await call("/api/state","owner")).j.world).owned.riverLantern,0);
});
test("actual gather panel renders state-specific controls for arrival, daily depletion and material-ready crafting",()=>{
 const client=readFileSync("src/client.js","utf8"),furniture=client.slice(client.indexOf("function furnitureArt("),client.indexOf("\n",client.indexOf("function furnitureArt("))),gather=client.slice(client.indexOf("function gatheringHTML(){"),client.indexOf("async function goGather("));
 const w=initialWorld(),ctx=vm.createContext({W:w,busy:false,playerTraveling:()=>false,heldKeys:new Set()});
 const textHelpers=client.slice(client.indexOf("const esc=s=>"),client.indexOf("\n",client.indexOf("const dt=t=>")));
 vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/climate.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\n"+readFileSync("src/navigation.js","utf8")+"\nconst sites=MAP_CONFIG.places;\n"+textHelpers+"\n"+furniture+"\n"+gather+"\nthis.render=gatheringHTML;",ctx);
 assert.match(ctx.render(),/data-gather="wood" disabled/);assert.match(ctx.render(),/data-house-craft="riverLantern" disabled/);
 assert.match(ctx.render(),/退潮，可拾贝/);assert.match(ctx.render(),/今日退潮 06:00–10:00 · 明日 15:00–19:00/);
 movePlayer(w,{x:44,y:39});assert.match(ctx.render(),/data-gather="shell" >/);w.minute=600;
 assert.match(ctx.render(),/涨潮，等待退潮/);assert.match(ctx.render(),/data-gather="shell" disabled/);assert.match(ctx.render(),/data-gather-go="shell" disabled/);assert.match(ctx.render(),/下一开放 第2天 15:00–第2天 19:00/);
 movePlayer(w,{x:12,y:12});assert.match(ctx.render(),/data-gather-go="shell" >/);assert.match(ctx.render(),/下一开放 第2天 06:00–第2天 19:00/);w.minute=480;
 movePlayer(w,{x:6,y:27});assert.match(ctx.render(),/data-gather="wood" >/);gatherAction(w,{node:"wood"});assert.match(ctx.render(),/今日已采集/);assert.match(ctx.render(),/data-gather="wood" disabled/);
 movePlayer(w,{x:19,y:27});assert.match(ctx.render(),/data-gather="stone" >/);gatherAction(w,{node:"stone"});assert.match(ctx.render(),/材料齐全，前往工坊/);
 movePlayer(w,{x:36,y:8});assert.match(ctx.render(),/data-house-craft="riverLantern" >/);houseAction(w,{operation:"craft",item:"riverLantern"});assert.match(ctx.render(),/data-house-craft="riverLantern" disabled/);assert.match(ctx.render(),/储物 1 · 已拥有 1\/3/);
 assert.match(ctx.render(),/data-house-craft="windChime" disabled/);w.minute=1440;
 movePlayer(w,{x:6,y:27});gatherAction(w,{node:"wood"});movePlayer(w,{x:57,y:31});assert.match(ctx.render(),/data-gather="fiber" >/);gatherAction(w,{node:"fiber"});assert.match(ctx.render(),/data-gather="fiber" disabled/);
 movePlayer(w,{x:36,y:8});assert.match(ctx.render(),/data-house-craft="windChime" >/);assert.match(ctx.render(),/data-house-craft="riverLantern" disabled/);
 houseAction(w,{operation:"craft",item:"windChime"});assert.match(ctx.render(),/data-house-craft="windChime" disabled/);
});

test("moonbay trail uses actual unplaced lanterns at three legal slots, permanent evidence and exact ownership",()=>{
 const w=initialWorld(),nav=navigationFixture(),install=slot=>trailInstall(w,{slot});
 const craft=()=>{
  movePlayer(w,{x:6,y:27});gatherAction(w,{node:"wood"});movePlayer(w,{x:19,y:27});gatherAction(w,{node:"stone"});
  movePlayer(w,{x:36,y:8});houseAction(w,{operation:"craft",item:"riverLantern"});
 };
 assert.equal(trailView(w).count,0);assert.throws(()=>install("west"),/3格/);assert.throws(()=>install("__proto__"),/无效/);
 craft();movePlayer(w,{x:5,y:15});houseAction(w,{operation:"place",item:"riverLantern",x:1,y:1});
 movePlayer(w,{x:8,y:24});const before=structuredClone(w);assert.throws(()=>install("west"),/尚未摆放/);assert.deepEqual(w,before);
 movePlayer(w,{x:5,y:15});houseAction(w,{operation:"remove",x:1,y:1});
 for(const [i,slot] of trailView(w).entries.entries()){
  if(i){w.minute+=1440;craft()}
  assert.ok(nav.mapPassable(slot.x,slot.y));const path=nav.mapLegalRadiusRoute(w.player,slot,3);assert.ok(path.length);movePlayer(w,path.at(-1));assert.ok(trailView(w).entries.find(e=>e.id===slot.id).near);
  const pre=structuredClone(w);assert.throws(()=>trailInstall(w,{slot:slot.id,quantity:2}),/无效/);assert.deepEqual(w,pre);
  install(slot.id);assert.equal(houseView(w).owned.riverLantern,0);assert.equal(w.player.coins,30);assert.equal(trailView(w).count,i+1);assert.equal(trailView(w).contributed,i+1);
  const built=w.events.at(-2),own=w.events.at(-1),site=nav.lifeEventSite(built);assert.equal(built.eventType,"lanternTrailBuilt");assert.equal(own.eventType,"lanternTrailContribution");assert.equal(site.x,slot.x);assert.equal(site.y,slot.y);assert.deepEqual(own.evidenceIds,[built.id]);assert.equal(built.trailComplete,i===2);assert.equal(nav.classifyLifeEvent(built,false).highlight,true);
  const snapshot=structuredClone(w);assert.throws(()=>install(slot.id),/已经建成/);assert.deepEqual(w,snapshot);
 }
 const restored=JSON.parse(JSON.stringify(w));restored.events=[];restored.minute+=1440*30;
 assert.equal(trailView(restored).count,3);assert.equal(trailView(restored).contributed,3);assert.equal(collectionView(restored).discovered,2);
 for(const row of restored.lanternTrail)assert.deepEqual(Object.keys(row).sort(),["at","eventId","slot"]);
 assert.equal(trailView(initialWorld()).count,0);
});
test("shared trail concurrent contributors preserve losing lamp, owner-only receipts, next slot and personal world isolation",async()=>{
 const {call}=cadenceFixture(),ids=["owner","guest"],body=(s,type,extra)=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const states=await Promise.all(ids.map(async id=>(await call("/api/state?world=public",id)).j));
 const act=async(i,type,extra)=>{const r=await call("/api/action",ids[i],body(states[i],type,extra));assert.equal(r.status,200,JSON.stringify(r.j));states[i]=r.j};
 for(let i=0;i<ids.length;i++){
  await act(i,"move",{x:6,y:27});await act(i,"gather",{node:"wood"});await act(i,"move",{x:19,y:27});await act(i,"gather",{node:"stone"});
  await act(i,"move",{x:36,y:8});await act(i,"house",{operation:"craft",item:"riverLantern"});await act(i,"move",{x:8,y:24});
 }
 for(let i=0;i<ids.length;i++)states[i]=(await call("/api/state?world=public",ids[i])).j;
 const results=await Promise.all(ids.map((id,i)=>call("/api/action",id,body(states[i],"trailInstall",{slot:"west"}))));
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 const winner=results[0].status===200?0:1,loser=1-winner;
 for(let i=0;i<ids.length;i++){
  states[i]=(await call("/api/state?world=public",ids[i])).j;const w=states[i].world,view=trailView(w);
  assert.equal(view.count,1);assert.equal(view.contributed,i===winner?1:0);assert.equal(view.available,i===winner?0:1);assert.equal(states[i].model.globalUsed,0);assert.equal(w.player.coins,30);
  assert.deepEqual(Object.keys(w.lanternTrail[0]).sort(),["at","eventId","slot"]);assert.equal(w.events.filter(e=>e.eventType==="lanternTrailBuilt").length,1);
  assert.equal(w.events.filter(e=>e.eventType==="lanternTrailContribution").length,i===winner?1:0);assert.ok(w.visitors.every(v=>!("trailContributions" in v)&&!("house" in v)));
 }
 assert.equal((await call("/api/action",ids[loser],body(states[loser],"trailInstall",{slot:"west"}))).status,400);
 await act(loser,"move",{x:14,y:24});await act(loser,"trailInstall",{slot:"bridge"});
 assert.equal(trailView(states[loser].world).count,2);assert.equal(trailView(states[loser].world).available,0);
 const after=(await call("/api/state?world=public",ids[winner])).j;assert.equal(trailView(after.world).count,2);assert.equal(trailView(after.world).contributed,1);assert.equal(after.model.globalUsed,0);
 assert.equal(trailView((await call("/api/state",ids[winner])).j.world).count,0);
});
test("shared trail rollback preserves lamp and slot if atomic batch fails",async()=>{
 const {db,call}=cadenceFixture();await call("/api/state?world=public","owner");await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',8,'$.player.y',24,'$.player.house.owned.riverLantern',1) WHERE user_id='owner'").bind().run();
 const s=(await call("/api/state?world=public","owner")).j,orig=db.batch;
 db.batch=async stmts=>orig([stmts[0],db.prepare("SELECT * FROM nonexistent_trail_fixture").bind()]);
 const r=await call("/api/action","owner",{type:"trailInstall",world:"public",revision:s.revision,playerRevision:s.playerRevision,slot:"west"});assert.notEqual(r.status,200);db.batch=orig;
 const after=(await call("/api/state?world=public","owner")).j;assert.equal(trailView(after.world).available,1);assert.equal(trailView(after.world).count,0);assert.equal(after.playerRevision,s.playerRevision);assert.equal(after.revision,s.revision);
});
test("trail panel shows permanent contribution status and disables placed or depleted lamps",()=>{
 const client=readFileSync("src/client.js","utf8"),markup=client.slice(client.indexOf("function trailHTML(){"),client.indexOf("async function goTrail("));
 const w=initialWorld(),ctx=vm.createContext({W:w,worldMode:"public",busy:false,playerTraveling:()=>false,heldKeys:new Map(),dt:x=>String(x)});
 vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/climate.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\n"+markup+"\nthis.render=trailHTML;",ctx);
 assert.match(ctx.render(),/0 \/ 3 已建成/);assert.match(ctx.render(),/data-trail-install="west" disabled/);
 w.player.house={owned:{riverLantern:1},placements:{"1,1":"riverLantern"}};movePlayer(w,{x:8,y:24});assert.match(ctx.render(),/data-trail-install="west" disabled/);
 w.player.house.placements={};assert.match(ctx.render(),/data-trail-install="west" >/);trailInstall(w,{slot:"west"});
 assert.match(ctx.render(),/1 \/ 3 已建成/);assert.match(ctx.render(),/我的贡献 1/);assert.match(ctx.render(),/data-trail-install="west" disabled/);
});
test("donating one of two owned lanterns preserves the already placed home lantern",()=>{
 const w=initialWorld();
 w.player.house={owned:{riverLantern:2},placements:{"1,1":"riverLantern"},storage:{sunroot:3}};movePlayer(w,{x:8,y:24});
 assert.equal(trailView(w).available,1);trailInstall(w,{slot:"west"});const h=houseView(w);
 assert.equal(h.owned.riverLantern,1);assert.equal(h.available.riverLantern,0);assert.equal(h.placements["1,1"],"riverLantern");assert.equal(h.storage.sunroot,3);
 movePlayer(w,{x:14,y:24});assert.throws(()=>trailInstall(w,{slot:"bridge"}),/尚未摆放/);
});

test("natural 28-day residents observe built trail along actual path and night work without changing need or activity counts",()=>{
 const w=initialWorld();w.player.house={owned:{riverLantern:3}};
 for(const slot of trailView(w).entries){movePlayer(w,{x:slot.x,y:slot.y});trailInstall(w,{slot:slot.id})}
 movePlayer(w,{x:12,y:12});const seen=new Set(),counts={},sights=[];let hunger=0,zero=0,low=0;
 for(let i=0;i<1344;i++){
  advanceLife(w,1000+i*7000);for(const n of w.npcs){hunger+=+(n.satiety<=45);zero+=+(n.socialLevel===0);low+=+(n.socialLevel<=35)}
  for(const e of w.events){if(seen.has(e.id))continue;seen.add(e.id);const k=e.eventType||e.kind;counts[k]=(counts[k]||0)+1;
   if(k==="residentTrailSighted"){sights.push([e.npcId,e.slotId,e.phase,e.traceStep,e.observedX,e.observedY]);const r=w.lanternTrail.find(r=>r.slot===e.slotId);assert.deepEqual(e.evidenceIds,[r.eventId]);assert.ok(r.at<=e.at-30);const s=navigationFixture().lifeEventSite(e);assert.deepEqual([s.x,s.y],[e.observedX,e.observedY]);}
  }
 }
 assert.deepEqual(sights,[["xi","bridge","day",3,14,25],["xi","west","day",4,8,25],["ye","east","day",4,21,25],["xi","bridge","night",0,17,25],["xi","east","night",0,17,25]]);
 assert.equal(hunger,3850);assert.equal(zero,1539);assert.equal(low,4350);assert.equal(counts.social,281);assert.equal(counts.neighborGreeting,99);assert.equal(counts.professionComplete,264);assert.equal(counts.npcTrade,116);assert.equal(counts.residentFairVisited,11);
 const xi=w.npcs.find(n=>n.id==="xi"),ye=w.npcs.find(n=>n.id==="ye");assert.equal(residentTrailHistory(w,xi).length,4);assert.equal(residentTrailHistory(w,ye).length,1);assert.equal(w.player.coins,30);
 w.events=[];const restored=JSON.parse(JSON.stringify(w)),x=restored.npcs.find(n=>n.id==="xi"),y=restored.npcs.find(n=>n.id==="ye");
 const reply=ruleReply(restored,x,"见过夜间拾光灯吗");assert.match(reply.reply,/月湾东岸.*蓝色光晕/);assert.match(reply.reply,/月湾桥畔.*蓝色光晕/);assert.equal(reply.evidenceIds.length,2);
 const m=retrieve(x,"夜里月湾桥畔的拾光灯")[0];assert.equal(m.type,"trailSight");assert.equal(m.phase,"night");assert.equal(m.slotId,"bridge");assert.equal(m.sourceSnapshot.eventId,m.eventId);assert.ok(m.evidenceIds.includes(restored.lanternTrail.find(r=>r.slot==="bridge").eventId));assert.equal(retrieve(y,"见过夜间拾光灯吗").length,0);
 assert.match(ruleReply(restored,y,"见过夜间拾光灯吗").reply,/没有.*亲眼见闻/);assert.equal(ruleReply(restored,y,"见过夜间拾光灯吗").evidenceIds,undefined);
});
test("trail sighting requires real built lamp before full phase tick, actual valid traversed tile or stationary active resident",()=>{
 const w=initialWorld(),n=w.npcs[0];w.npcs=[n];w.minute=20*60+30;
 Object.assign(n,{x:10,y:24,action:"wander",location:"park"});delete n.destination;
 const trace=()=>new Map([[n.id,[{x:n.x,y:n.y}]]]);residentTrailTick(w,w.minute-30,trace());assert.equal(residentTrailHistory(w,n).length,0);
 w.player.house={owned:{riverLantern:1}};movePlayer(w,{x:8,y:24});trailInstall(w,{slot:"west"});
 // Lamp was not yet built for this interval.
 residentTrailTick(w,w.minute-30,trace());assert.equal(residentTrailHistory(w,n).length,0);
 w.minute+=30;n.action="rest";residentTrailTick(w,w.minute-30,trace());assert.equal(residentTrailHistory(w,n).length,0);
 n.action="wander";n.recovery={place:"cottage"};residentTrailTick(w,w.minute-30,trace());assert.equal(residentTrailHistory(w,n).length,0);delete n.recovery;
 residentTrailTick(w,w.minute-30,new Map([[n.id,[{x:5,y:24},{x:10,y:24}]]]));assert.equal(residentTrailHistory(w,n).length,0);
 residentTrailTick(w,w.minute-30,new Map([[n.id,[{x:10,y:22},{x:10,y:23},{x:10,y:24}]]]));assert.equal(residentTrailHistory(w,n).length,0);
 residentTrailTick(w,w.minute-30,trace());const v=residentTrailHistory(w,n);assert.equal(v.length,1);assert.equal(v[0].step,0);assert.equal(v[0].phase,"night");
 w.minute+=30;residentTrailTick(w,w.minute-30,trace());assert.equal(residentTrailHistory(w,n).length,1);
 // Phase boundary cannot attribute an entire path to the new lighting.
 w.minute=1440+360;residentTrailTick(w,w.minute-30,trace());assert.equal(residentTrailHistory(w,n).length,1);
 w.minute+=30;residentTrailTick(w,w.minute-30,new Map([[n.id,[{x:11,y:24},{x:10,y:24}]]]));assert.equal(residentTrailHistory(w,n).length,2);assert.equal(residentTrailHistory(w,n)[0].step,1);
 // A wrong build reference does not validate even though the location is near.
 n.trailSightings[0].buildEventId=999999;assert.equal(residentTrailHistory(w,n).length,1);
});
test("library chronicle derives bounded signed chapters from actual world sightings, not building, plans or private chats",()=>{
 const w=initialWorld(),view=()=>libraryChronicleView(w),bai=w.npcs.find(n=>n.id==="bai"),ye=w.npcs.find(n=>n.id==="ye"),xi=w.npcs.find(n=>n.id==="xi");
 assert.equal(view().available,0);assert.equal(view().near,false);assert.ok(view().chapters.every(c=>c.status==="unbuilt"&&!Object.hasOwn(c,"observations")));
 movePlayer(w,{x:5,y:7});assert.equal(view().near,true);assert.equal(view().available,0);
 w.player.house={owned:{riverLantern:1}};movePlayer(w,{x:21,y:24});trailInstall(w,{slot:"east"});const build=w.lanternTrail[0];assert.equal(view().chapters.find(c=>c.id==="east").status,"unseen");assert.equal(chronicleSite(w,build.eventId),null);assert.match(ruleReply(w,bai,"月影镇志有什么？").reply,/0\/3/);
 recordChat(w,bai,{reply:"我看见了蓝色光晕。"},"我在月湾东岸看见了灯","rule");assert.equal(view().available,0);
 for(let i=0;i<23;i++)advanceLife(w,i*7000);
 assert.equal(view().available,1);assert.equal(view().near,false);assert.ok(!Object.hasOwn(view().chapters.find(c=>c.id==="east"),"observations"));
 movePlayer(w,{x:5,y:7});const before=structuredClone(w),chapter=view().chapters.find(c=>c.id==="east");assert.deepEqual(chapter.observations.map(r=>[r.observerId,r.phase]),[["ye","day"],["xi","night"]]);assert.equal(chapter.observations.length,2);assert.deepEqual(w,before);
 for(const r of chapter.observations){assert.equal(r.buildEventId,build.eventId);assert.deepEqual([chronicleSite(w,r.eventId).x,chronicleSite(w,r.eventId).y],[r.x,r.y]);assert.ok(!Object.hasOwn(r,"text"))}
 assert.match(ruleReply(w,bai,"月影镇志怎么样？").reply,/1\/3/);assert.doesNotMatch(ruleReply(w,bai,"月影镇志怎么样？").reply,/我亲眼看见/);
 w.events=[];const restored=JSON.parse(JSON.stringify(w));assert.deepEqual(libraryChronicleView(restored),view());assert.ok(chronicleSite(restored,chapter.observations[0].eventId));
 const fake=structuredClone(restored);fake.npcs.find(n=>n.id==="ye").memory.find(m=>m.type==="trailSight").observedX=99;assert.deepEqual(libraryChronicleView(fake).chapters.find(c=>c.id==="east").observations.map(r=>r.observerId),["xi"]);
 const invalid=structuredClone(restored);invalid.npcs.find(n=>n.id==="ye").trailSightings[0].eventId=1000000010;assert.deepEqual(libraryChronicleView(invalid).chapters.find(c=>c.id==="east").observations.map(r=>r.observerId),["xi"]);
 movePlayer(restored,{x:12,y:12});assert.equal(chronicleSite(restored,chapter.observations[0].eventId),null);
});
test("public residents share grounded lantern observations; private chat evidence and personal world remain isolated",async()=>{
 const {db,call}=cadenceFixture();for(const id of ["owner","guest"])await call("/api/state?world=public",id);
 const w=initialWorld();w.player.house={owned:{riverLantern:3}};for(const slot of trailView(w).entries){movePlayer(w,{x:slot.x,y:slot.y});trailInstall(w,{slot:slot.id})}
 w.events=w.events.filter(e=>e.eventType!=="lanternTrailContribution");delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 for(let i=0;i<23;i++)advanceLife(w,1000+i*7000);await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(w)).run();
 const a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const xi=s=>s.world.npcs.find(n=>n.id==="xi");assert.deepEqual(residentTrailHistory(a.world,xi(a)),residentTrailHistory(b.world,xi(b)));assert.equal(residentTrailHistory(a.world,xi(a)).length,4);
 assert.equal(a.world.player.trailContributions,undefined);assert.equal(b.world.player.trailContributions,undefined);
 const body=(x,type,extra)=>({world:"public",revision:x.revision,playerRevision:x.playerRevision,type,...extra});
 const moved=await call("/api/action","owner",body(a,"move",{x:xi(a).x,y:xi(a).y}));assert.equal(moved.status,200);
 const chatted=await call("/api/action","owner",body(moved.j,"chat",{npc:"xi",message:"月湾桥畔夜晚见过拾光灯吗",mode:"rule"}));assert.equal(chatted.status,200,JSON.stringify(chatted.j));assert.match(chatted.j.reply,/月湾桥畔.*光晕/);
 const answer=xi(chatted.j).chat.at(-1);assert.deepEqual(answer.evidenceIds,[residentTrailHistory(chatted.j.world,xi(chatted.j)).find(r=>r.slot==="bridge"&&r.phase==="night").eventId]);
 const after=(await call("/api/state?world=public","guest")).j;assert.equal(xi(after).chat.length,0);assert.equal(after.model.globalUsed,0);
 const own=(await call("/api/state","owner")).j;assert.equal(residentTrailHistory(own.world,xi(own)).length,0);
 const l1=await call("/api/action","owner",body(chatted.j,"move",{x:5,y:7})),l2=await call("/api/action","guest",body(after,"move",{x:5,y:7}));
 assert.equal(l1.status,200);assert.equal(l2.status,200);assert.deepEqual(libraryChronicleView(l1.j.world),libraryChronicleView(l2.j.world));assert.equal(libraryChronicleView(l1.j.world).available,3);assert.equal(libraryChronicleView(own.world).available,0);assert.doesNotMatch(JSON.stringify(chronicleChapters(l1.j.world)),/月湾桥畔夜晚见过拾光灯吗|旅行者|private-name/);

 // An actual paid-mode request goes through the original model adapter only
 // with a fully mocked provider. The prompt receives the matching typed
 // observation, not the owner's private chat or a false visit.
 const guestMoved=await call("/api/action","guest",body(l2.j,"move",{x:xi(after).x,y:xi(after).y}));assert.equal(guestMoved.status,200);
 const original=globalThis.fetch;let captured;
 try{globalThis.fetch=async(_url,options)=>{captured=JSON.parse(JSON.parse(options.body).messages[1].content);return new Response(JSON.stringify({model:"test",choices:[{message:{content:JSON.stringify({reply:"夜间在月湾东岸看见了灯光。"})}}],usage:{total_tokens:26}}),{status:200})};
  const ai=await call("/api/action","guest",body(guestMoved.j,"chat",{npc:"xi",message:"月湾东岸夜晚见过拾光灯吗",mode:"ai"}));assert.equal(ai.status,200,JSON.stringify(ai.j));assert.equal(ai.j.model.globalUsed,1);
  assert.equal(captured.relevantMemories.length,1);const m=captured.relevantMemories[0];assert.equal(m.type,"trailSight");assert.equal(m.slotId,"east");assert.equal(m.phase,"night");assert.deepEqual([m.observedX,m.observedY,m.traceStep],[17,25,0]);assert.ok(m.evidenceIds.length);assert.equal(captured.previousChat.length,0);assert.deepEqual(xi(ai.j).chat.at(-1).retrievedIds,[m.eventId]);
  const bai=ai.j.world.npcs.find(n=>n.id==="bai"),nearBai=await call("/api/action","guest",body(ai.j,"move",{x:bai.x,y:bai.y}));assert.equal(nearBai.status,200);
  const reading=await call("/api/action","guest",body(nearBai.j,"chat",{npc:"bai",message:"月影镇志有哪些见闻",mode:"ai"}));assert.equal(reading.status,200);assert.equal(captured.chronicle.kind,"worldArchive");assert.equal(captured.chronicle.chapters.length,3);assert.ok(captured.chronicle.chapters.some(c=>c.observations.some(r=>r.observer==="夜铃")));assert.match(captured.chronicle.note,/不是白曦的亲历/);assert.doesNotMatch(JSON.stringify(captured.chronicle),/旅行者|月湾桥畔夜晚见过拾光灯吗/);

 }finally{globalThis.fetch=original}
});

test("forest expansion preserves every prior interior collision, passport badge and natural observation badge",()=>{
 const nav=navigationFixture(),w=initialWorld();
 const oldBlocked=[[2,2,8,5],[16,2,22,5],[2,11,7,13],[10,15,14,15],[26,3,32,6],[34,3,38,6],[25,11,31,13],[30,24,35,27],[1,21,10,22],[14,21,26,22],[30,21,40,22],[44,21,48,22],[41,3,46,6],[41,11,46,14],[8,30,13,32]];
 for(let x=1;x<=48;x++)for(let y=1;y<=34;y++)assert.equal(nav.mapPassable(x,y),!oldBlocked.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d),x+","+y);
 for(const area of explorationView(w).areas.filter(a=>["center","east","south"].includes(a.id)))for(const e of area.entries){const p=nav.placeGuide(w,e.id);movePlayer(w,p);explorationAction(w,{place:e.id})}
 const reloaded=JSON.parse(JSON.stringify(w));assert.equal(explorationView(reloaded).classicComplete,true);assert.equal(explorationView(reloaded).complete,false);assert.equal(explorationView(reloaded).count,17);
 const a=nav.placeGuide(reloaded,"spring"),b=nav.placeGuide(reloaded,"forest");
 movePlayer(reloaded,a);explorationAction(reloaded,{place:"spring"});natureAction(reloaded,{id:"spring-mist"});
 const route=movePlayer(reloaded,b);assert.ok(route.some(p=>p.y===21&&p.x>=53&&p.x<=55));assert.ok(route.every(p=>nav.mapPassable(p.x,p.y)));
 explorationAction(reloaded,{place:"forest"});natureAction(reloaded,{id:"forest-chimes"});
 assert.equal(explorationView(reloaded).count,19);assert.equal(explorationView(reloaded).forestComplete,true);assert.equal(explorationView(reloaded).complete,false);assert.equal(natureView(reloaded).count,2);assert.equal(reloaded.player.coins,30);
 assert.throws(()=>movePlayer(reloaded,{x:54,y:7}));assert.throws(()=>movePlayer(reloaded,{x:57,y:22}));
});
test("new nature notes require actual location and daylight; persist private evidence, no rewards or paid calls",async()=>{
 const {call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 assert.equal((await call("/api/action","owner",body(a,"nature",{id:"spring-mist",x:54,y:10}))).status,400);
 a=(await call("/api/action","owner",body(a,"move",{x:54,y:10}))).j;
 a=(await call("/api/action","owner",body(a,"explore",{place:"spring"}))).j;
 a=(await call("/api/action","owner",body(a,"nature",{id:"spring-mist"}))).j;
 assert.equal(natureView(a.world).count,1);assert.equal(explorationView(a.world).count,1);assert.equal(a.world.player.coins,30);assert.equal(a.model.globalUsed,0);
 const dup=await call("/api/action","owner",body(a,"nature",{id:"spring-mist"}));assert.equal(dup.status,200);assert.equal(natureView(dup.j.world).count,1);
 b=(await call("/api/state?world=public","guest")).j;assert.equal(natureView(b.world).count,0);assert.equal(explorationView(b.world).count,0);assert.ok(!b.world.events.some(e=>e.observationId==="spring-mist"));
 const w=initialWorld();movePlayer(w,{x:54,y:29});w.minute=1140;assert.throws(()=>natureAction(w,{id:"forest-chimes"}),/条件/);w.minute=1440+480;assert.throws(()=>natureAction(w,{id:"forest-chimes"}),/条件/);
 const fresh=(await call("/api/state?world=public","owner")).j;assert.equal(natureView(fresh.world).history[0].id,"spring-mist");assert.ok(fresh.world.events.some(e=>e.eventType==="natureObserved"&&e.placeId==="spring"));
});

test("actual forest invitation is an optional autonomous 12-tile journey, requires proximity and schedule, and saves a true half-hour visit",()=>{
 const w=initialWorld();for(let i=0;i<8;i++)advanceLife(w,1000+i*7000);
 const n=w.npcs.find(n=>n.id==="hui"),intent={npc:n.id,place:"spring"};assert.equal(w.minute,720);
 assert.throws(()=>forestInviteAction(w,intent),/不适合/);movePlayer(w,n);
 assert.equal(forestInviteChoices(w,n).find(x=>x.place==="spring").ready,true);assert.equal(forestInviteChoices(w,n).find(x=>x.place==="forest").ready,false);
 const initialSeq=w.seq;assert.match(forestInviteAction(w,intent),/接受/);assert.equal(w.seq,initialSeq+1);assert.equal(n.x,44);assert.equal(n.y,8);assert.equal(residentForestHistory(n).length,0);assert.match(ruleReply(w,n,"你去过松语泉吗？").reply,/没有/);
 assert.throws(()=>forestInviteAction(w,intent),/不适合/);
 for(let i=8;i<11;i++){const before={x:n.x,y:n.y};advanceLife(w,1000+i*7000);assert.ok(pathTo(before,n).length<=5);assert.equal(residentForestHistory(n).length,0);}
 assert.equal(n.location,"spring");assert.equal(w.hobbyTrip.phase,"staying");advanceLife(w,1000+11*7000);
 const [r]=residentForestHistory(n),e=w.events.find(e=>e.id===r.eventId);assert.equal(r.at,840);assert.equal(r.place,"spring");assert.equal(r.weather,"clear");assert.equal(e.minutes,30);assert.equal(e.evidenceIds.length,1);assert.equal(w.events.find(x=>x.id===e.evidenceIds[0]).eventType,"hobbyCompleted");
 assert.equal(w.player.coins,30);assert.equal(explorationView(w).count,0);assert.equal(natureView(w).count,0);
 assert.deepEqual(ruleReply(w,n,"你去过松语泉吗？").evidenceIds,[r.eventId]);assert.equal(retrieve(n,"还记得松语泉的见闻吗？")[0].eventId,r.eventId);
 assert.match(ruleReply(w,n,"你去过风铃林地吗？").reply,/没有/);assert.equal(retrieve(n,"你去过风铃林地吗？").length,0);
 assert.equal(navigationFixture().lifeEventSite(e).x,54);assert.equal(navigationFixture().lifeEventSite(e).y,10);
 for(let i=0;i<80;i++)remember(n,{id:20000+i,at:1000+i,text:"日常经过小镇街道"});
 assert.equal(retrieve(n,"你去过松语泉吗？")[0].eventId,r.eventId);assert.equal(residentForestHistory(JSON.parse(JSON.stringify(n)))[0].eventId,r.eventId);
});
test("forest invitation is cancelable, forest observation is actual stationary leisure in suitable daylight even for model plans",()=>{
 const w=initialWorld();for(let i=0;i<8;i++)advanceLife(w,1000+i*7000);
 const n=w.npcs.find(n=>n.id==="hui");movePlayer(w,n);n.energy=59;assert.throws(()=>forestInviteAction(w,{npc:n.id,place:"spring"}));n.energy=90;forestInviteAction(w,{npc:n.id,place:"spring"});n.satiety=15;advanceLife(w,57000);
 assert.ok(w.events.some(e=>e.eventType==="hobbyCancelled"));assert.equal(residentForestHistory(n).length,0);
 const a=initialWorld(),q=a.npcs.find(x=>x.id==="qing");a.npcs=[q];a.minute=720;Object.assign(q,{x:54,y:29,location:"forest",action:"wander",energy:90,satiety:90});
 const plan=[{id:q.id,destination:"forest",action:"wander",goal:"观察风铃"}];advance(a,plan,"ai");assert.equal(residentForestHistory(q).length,1);assert.equal(residentForestHistory(q)[0].place,"forest");
 advance(a,plan,"ai");assert.equal(residentForestHistory(q).length,1);
 const rain=initialWorld(),z=rain.npcs[0];rain.npcs=[z];rain.minute=1440+720;Object.assign(z,{x:54,y:29,location:"forest",action:"wander",energy:90,satiety:90});advance(rain,[{id:z.id,destination:"forest",action:"wander",goal:"观察风铃"}],"ai");assert.equal(residentForestHistory(z).length,0);
 rain.minute=1140-30;advance(rain,[{id:z.id,destination:"forest",action:"wander",goal:"观察风铃"}],"ai");assert.equal(residentForestHistory(z).length,0);
});
test("shared forest suggestion checks both player and world revisions, anonymous plan visible to both accounts and private stamps unchanged",async()=>{
 const {db,call}=cadenceFixture();
 for(const id of ["owner","guest"])await call("/api/state?world=public",id);
 const shared=initialWorld();for(let i=0;i<8;i++)advanceLife(shared,1000+i*7000);delete shared.player;delete shared.quest;for(const n of shared.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(shared)).run();
 let a=(await call("/api/state?world=public","owner")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 assert.equal((await call("/api/action","owner",body(a,"forestInvite",{npc:"hui",place:"spring"}))).status,400);
 a=(await call("/api/action","owner",body(a,"move",{x:44,y:8}))).j;
 const request=body(a,"forestInvite",{npc:"hui",place:"spring",name:"private-name",at:999});
 const responses=await Promise.all([call("/api/action","owner",request),call("/api/action","owner",request)]);assert.deepEqual(responses.map(r=>r.status).sort(),[200,409]);
 const b=(await call("/api/state?world=public","guest")).j;assert.equal(b.world.hobbyTrip.id,"hui");assert.equal(b.world.hobbyTrip.place,"spring");assert.equal(b.world.events.filter(e=>e.travelerSuggested).length,1);assert.ok(!JSON.stringify(b.world.events).includes("private-name"));assert.equal(b.model.globalUsed,0);assert.equal(natureView(b.world).count,0);assert.equal(explorationView(b.world).count,0);
});

test("eastern fiber is a real renewable personal material; wind chime crafting preserves all existing inventory and achievement rules",()=>{
 const w=initialWorld(),nav=navigationFixture(),g=()=>gatherAction(w,{node:"fiber"}),craft=()=>houseAction(w,{operation:"craft",item:"windChime"});
 assert.throws(g,/3格/);assert.throws(craft,/工坊/);assert.equal(collectionView(w).badges.find(b=>b.id==="windArtisan").earned,false);
 const point={x:57,y:31};assert.ok(nav.mapPassable(point.x,point.y));movePlayer(w,point);g();
 const e=w.events.at(-1);assert.equal(e.placeId,"forest");assert.equal(e.itemId,"windfiber");assert.deepEqual({x:nav.lifeEventSite(e).x,y:nav.lifeEventSite(e).y},point);
 assert.equal(w.player.inventory.windfiber,1);assert.equal(collectionView(w).entries.find(x=>x.id==="windfiber").count,1);assert.throws(g,/今天已经/);
 movePlayer(w,{x:6,y:27});gatherAction(w,{node:"wood"});movePlayer(w,{x:36,y:8});
 assert.throws(()=>houseAction(w,{operation:"buy",item:"windChime"}),/只能/);assert.throws(()=>houseAction(w,{operation:"craft",item:"riverLantern"}),/原料/);
 assert.equal(w.player.coins,30);craft();assert.equal(w.player.coins,30);assert.deepEqual(w.player.inventory,{});assert.equal(houseView(w).owned.windChime,1);assert.equal(houseView(w).owned.riverLantern,0);assert.ok(collectionView(w).badges.find(b=>b.id==="windArtisan").earned);
 assert.equal(collectionView(w).entries.find(x=>x.id==="windfiber").count,1);assert.deepEqual(w.events.at(-1).inputs,{fallenwood:1,windfiber:1});
 assert.throws(craft,/原料/);assert.throws(()=>houseAction(w,{operation:"place",item:"windChime",x:1,y:1}),/小屋/);
 movePlayer(w,{x:5,y:15});houseAction(w,{operation:"place",item:"windChime",x:1,y:1});assert.equal(houseView(w).placements["1,1"],"windChime");
 const persisted=JSON.parse(JSON.stringify(w));assert.equal(houseView(persisted).available.windChime,0);assert.ok(collectionView(persisted).badges.find(b=>b.id==="windArtisan").earned);
 houseAction(persisted,{operation:"remove",x:1,y:1});assert.equal(houseView(persisted).available.windChime,1);assert.ok(collectionView(persisted).badges.find(b=>b.id==="windArtisan").earned);
 persisted.minute=1440;movePlayer(persisted,point);gatherAction(persisted,{node:"fiber"});assert.equal(collectionView(persisted).entries.find(x=>x.id==="windfiber").count,2);
 movePlayer(persisted,{x:36,y:8});persisted.player.house.owned.windChime=3;persisted.player.inventory.fallenwood=1;const before=structuredClone(persisted);
 assert.throws(()=>houseAction(persisted,{operation:"craft",item:"windChime"}),/拥有上限/);assert.deepEqual(persisted,before);
});
test("forest fiber concurrent gathering and craft are isolated; other traveler and world never receive furniture or reward",async()=>{
 const {call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const act=async(type,extra)=>{const r=await call("/api/action","owner",body(a,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 await act("move",{x:57,y:31});const req=body(a,"gather",{node:"fiber"}),race=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(race.map(x=>x.status).sort(),[200,409]);a=(await call("/api/state?world=public","owner")).j;
 b=(await call("/api/state?world=public","guest")).j;assert.equal(b.world.player.inventory.windfiber,undefined);
 let own=(await call("/api/action","guest",body(b,"move",{x:57,y:31}))).j;own=(await call("/api/action","guest",body(own,"gather",{node:"fiber"}))).j;assert.equal(own.world.player.inventory.windfiber,1);
 await act("move",{x:6,y:27});await act("gather",{node:"wood"});await act("move",{x:36,y:8});
 const crafting=body(a,"house",{operation:"craft",item:"windChime"}),rs=await Promise.all([call("/api/action","owner",crafting),call("/api/action","owner",crafting)]);assert.deepEqual(rs.map(x=>x.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(houseView(a.world).owned.windChime,1);assert.equal(houseView(b.world).owned.windChime,0);assert.equal(b.world.player.inventory.windfiber,1);assert.ok(!b.world.events.some(e=>e.itemId==="windChime"));
 assert.equal(a.world.player.coins,30);assert.equal(a.model.globalUsed,0);assert.equal(trailView(a.world).count,0);assert.equal(houseView((await call("/api/state","owner")).j.world).owned.windChime,0);
});

test("forest fiber may be stored but only actual backpack materials can craft the wind chime",()=>{
 const w=initialWorld();movePlayer(w,{x:57,y:31});gatherAction(w,{node:"fiber"});movePlayer(w,{x:6,y:27});gatherAction(w,{node:"wood"});
 movePlayer(w,{x:36,y:8});houseAction(w,{operation:"buy",item:"chest"});movePlayer(w,{x:5,y:15});houseAction(w,{operation:"place",item:"chest",x:1,y:1});
 houseAction(w,{operation:"deposit",item:"windfiber",quantity:1});assert.equal(houseView(w).storage.windfiber,1);assert.equal(w.player.inventory.windfiber,undefined);assert.equal(collectionView(w).entries.find(e=>e.id==="windfiber").count,1);
 movePlayer(w,{x:36,y:8});const before=structuredClone(w);assert.throws(()=>houseAction(w,{operation:"craft",item:"windChime"}),/原料/);assert.deepEqual(w,before);
 movePlayer(w,{x:5,y:15});houseAction(w,{operation:"withdraw",item:"windfiber",quantity:1});movePlayer(w,{x:36,y:8});houseAction(w,{operation:"craft",item:"windChime"});
 assert.equal(w.player.coins,20);assert.equal(houseView(w).stored,0);assert.equal(houseView(w).owned.windChime,1);assert.equal(collectionView(w).entries.find(e=>e.id==="windfiber").count,1);
});

test("forest breeding requires two exact actual observations and one fiber; unlocks a distinct fixed-economy crop permanently",()=>{
 const w=initialWorld(),qing=w.npcs.find(n=>n.id==="qing"),act=(operation,extra={})=>storyAction(w,{id:"forest-breeding",operation,...extra});
 movePlayer(w,{x:34,y:18});const saved=structuredClone(w);assert.throws(()=>farmAction(w,{operation:"plant",item:"windflower"}),/解锁/);assert.deepEqual(w,saved);assert.equal(cropUnlocked(w,"windflower"),false);
 movePlayer(w,qing);act("accept");assert.equal(forestStoryView(w).status,"accepted");assert.throws(()=>act("finish",{notes:["spring-mist","forest-chimes"],reward:999}),/实际收录/);
 movePlayer(w,{x:54,y:10});natureAction(w,{id:"spring-mist"});movePlayer(w,{x:54,y:29});natureAction(w,{id:"forest-chimes"});movePlayer(w,qing);assert.throws(()=>act("finish"),/风铃藤丝/);
 movePlayer(w,{x:57,y:31});gatherAction(w,{node:"fiber"});assert.throws(()=>act("finish"),/青禾身边/);movePlayer(w,qing);act("finish",{reward:999,relation:100,crop:"moonflower"});
 const v=forestStoryView(w),e=w.events.find(e=>e.id===v.completionEventId);assert.equal(v.status,"complete");assert.equal(v.count,2);assert.equal(w.player.coins,38);assert.equal(qing.relationships.player,6);assert.equal(w.player.inventory.windfiber,undefined);assert.equal(natureView(w).count,2);
 assert.deepEqual(e.evidenceIds,[v.acceptedEventId,...v.notes.map(s=>s.record.eventId)]);assert.equal(e.cropUnlocked,"windflower");assert.equal(collectionView(w).entries.find(e=>e.id==="windfiber").count,1);
 assert.throws(()=>act("finish"),/只可领取一次/);assert.equal(cropUnlocked(w,"windflower"),true);assert.equal(retrieve(qing,"还记得林间育种计划吗？")[0].eventId,e.id);assert.deepEqual(ruleReply(w,qing,"林间育种计划怎么样？").evidenceIds,[e.id]);
 const reloaded=JSON.parse(JSON.stringify(w));assert.equal(cropUnlocked(reloaded,"windflower"),true);movePlayer(reloaded,{x:34,y:18});farmAction(reloaded,{operation:"plant",item:"windflower"});assert.equal(reloaded.player.coins,32);assert.equal(cropView(reloaded).remaining,120);assert.throws(()=>farmAction(reloaded,{operation:"harvest"}),/尚未成熟/);
 for(let i=0;i<4;i++)advanceLife(reloaded,1000+i*7000);assert.equal(cropView(reloaded).stage,"ready");farmAction(reloaded,{operation:"harvest"});assert.equal(reloaded.player.inventory.windflower,2);
 assert.equal(collectionView(reloaded).badges.find(b=>b.id==="gardener").value,0);movePlayer(reloaded,{x:29,y:8});farmAction(reloaded,{operation:"sell",item:"windflower",price:999});farmAction(reloaded,{operation:"sell",item:"windflower"});assert.equal(reloaded.player.coins,42);
 assert.equal(collectionView(reloaded).entries.find(e=>e.id==="windflower").count,2);assert.equal(cropUnlocked(reloaded,"windflower"),true);
 const malformed=structuredClone(reloaded);malformed.player.forestStory.noteEventIds=[999,1000];assert.equal(cropUnlocked(malformed,"windflower"),false);
});
test("windflower harvest becomes an actual private gift and Qing remembers the breeding story",()=>{
 const w=initialWorld(),qing=w.npcs.find(n=>n.id==="qing"),bai=w.npcs.find(n=>n.id==="bai"),q="你还记得我送的风铃花吗？",give=(npc,extra={})=>economyAction(w,{operation:"gift",item:"windflower",npc:npc.id,...extra});
 assert.match(ruleReply(w,qing,q).reply,/没有收到/);assert.deepEqual(retrieve(qing,q),[]);
 movePlayer(w,qing);storyAction(w,{id:"forest-breeding",operation:"accept"});movePlayer(w,{x:54,y:10});natureAction(w,{id:"spring-mist"});movePlayer(w,{x:54,y:29});natureAction(w,{id:"forest-chimes"});movePlayer(w,{x:57,y:31});gatherAction(w,{node:"fiber"});movePlayer(w,qing);storyAction(w,{id:"forest-breeding",operation:"finish"});
 const storyId=forestStoryView(w).completionEventId;assert.throws(()=>give(qing),/背包/);
 movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant",item:"windflower"});for(let i=0;i<4;i++)advanceLife(w,1000+i*7000);farmAction(w,{operation:"harvest"});assert.equal(w.player.inventory.windflower,2);
 movePlayer(w,{x:5,y:7});const before=structuredClone(w);assert.throws(()=>give(qing),/附近/);assert.deepEqual(w,before);
 movePlayer(w,qing);assert.throws(()=>give(qing,{quantity:2}),/无效/);assert.match(give(qing,{points:999}),/育种调查/);assert.equal(qing.relationships.player,14);assert.equal(w.player.coins,32);assert.equal(w.player.inventory.windflower,1);
 const event=w.events.at(-1);assert.equal(event.eventType,"playerGift");assert.equal(event.affinityGained,8);assert.deepEqual(event.evidenceIds,[storyId]);assert.deepEqual(qing.chat.at(-1).evidenceIds,[event.id]);assert.equal(retrieve(qing,q)[0].eventId,event.id);assert.deepEqual(ruleReply(w,qing,q).evidenceIds,[event.id]);assert.deepEqual(retrieve(bai,q),[]);assert.match(ruleReply(w,bai,q).reply,/没有收到/);
 for(let i=0;i<60;i++)remember(qing,{id:10000+i,at:w.minute+i,kind:"rule",text:"日常活动"});assert.equal(retrieve(qing,q)[0].eventId,event.id);
 assert.deepEqual(ruleReply(w,JSON.parse(JSON.stringify(qing)),q).evidenceIds,[event.id]);movePlayer(w,{x:29,y:8});farmAction(w,{operation:"sell",item:"windflower"});assert.equal(w.player.coins,37);assert.equal(collectionView(w).entries.find(e=>e.id==="windflower").count,2);
});
test("windflower gift points are fixed, bounded, and no fictional receipt is inferred from chat",()=>{
 const w=initialWorld(),bai=w.npcs.find(n=>n.id==="bai"),qing=w.npcs.find(n=>n.id==="qing"),q="我送的风铃花你还记得吗？";
 recordChat(w,bai,{reply:"当然收到了风铃花！"},"我送你的风铃花","rule");assert.deepEqual(retrieve(bai,q),[]);assert.match(ruleReply(w,bai,q).reply,/没有收到/);
 w.player.inventory.windflower=2;movePlayer(w,bai);const before=bai.relationships.player;economyAction(w,{operation:"gift",npc:bai.id,item:"windflower"});assert.equal(bai.relationships.player,before+4);
 movePlayer(w,qing);qing.relationships.player=98;const receipt=economyAction(w,{operation:"gift",npc:qing.id,item:"windflower"});assert.equal(qing.relationships.player,100);assert.equal(w.events.at(-1).affinityGained,2);assert.doesNotMatch(receipt,/育种调查/);assert.equal(w.player.inventory.windflower,undefined);assert.equal(w.player.coins,30);
});
test("forest quest navigation selects currently possible missing notes, actual fiber or Qing, and waits when conditions fail",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="qing"),nav=navigationFixture(),target=()=>nav.questTarget(w,"forest"),go=()=>movePlayer(w,nav.questRoute(w,"forest").destination);
 assert.equal(target().id,"qing");go();storyAction(w,{id:"forest-breeding",operation:"accept"});assert.ok(["spring","forest"].includes(target().id));
 for(let i=0;i<2;i++){const id=target().id;go();natureAction(w,{id:id==="spring"?"spring-mist":"forest-chimes"})}
 assert.equal(target().id,"fiber");assert.equal(target().x,57);assert.equal(target().y,31);go();gatherAction(w,{node:"fiber"});assert.equal(target().id,"qing");
 Object.assign(n,{x:29,y:8,location:"market"});assert.equal(target().x,29);go();storyAction(w,{id:"forest-breeding",operation:"finish"});assert.equal(target(),null);
 const wet=initialWorld(),q=wet.npcs.find(n=>n.id==="qing");wet.minute=1440+480;movePlayer(wet,q);storyAction(wet,{id:"forest-breeding",operation:"accept"});movePlayer(wet,{x:57,y:31});gatherAction(wet,{node:"fiber"});
 assert.equal(nav.questTarget(wet,"forest"),null);assert.match(nav.advancedStoryGuide(wet,"forest").wait.detail,/0\/2/);
});
test("public breeding completion is personal, idempotent under concurrent submissions, and does not unlock other players' crop",async()=>{
 const {db,call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const act=async(type,extra)=>{const r=await call("/api/action","owner",body(a,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 const story=operation=>({id:"forest-breeding",operation});
 await act("move",{x:36,y:18});await act("story",story("accept"));
 await act("move",{x:54,y:10});await act("nature",{id:"spring-mist"});await act("move",{x:54,y:29});await act("nature",{id:"forest-chimes"});await act("move",{x:57,y:31});await act("gather",{node:"fiber"});await act("move",{x:36,y:18});
 const req=body(a,"story",story("finish")),race=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(a.world.player.coins,38);assert.equal(cropUnlocked(a.world,"windflower"),true);assert.equal(cropUnlocked(b.world,"windflower"),false);assert.equal(b.world.player.coins,30);assert.ok(!b.world.events.some(e=>e.storyId==="forest-breeding"));
 assert.equal(a.model.globalUsed,0);assert.equal(cropUnlocked((await call("/api/state","owner")).j.world,"windflower"),false);
 await act("move",{x:34,y:18});await act("farm",{operation:"plant",item:"windflower"});assert.equal(a.world.player.coins,32);assert.equal(a.world.player.crop.kind,"windflower");
 b=(await call("/api/action","guest",body(b,"move",{x:34,y:18}))).j;assert.equal((await call("/api/action","guest",body(b,"farm",{operation:"plant",item:"windflower"}))).status,400);
 for(let i=0;i<4;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();await act("ruleStep",{automatic:true})}
 await act("farm",{operation:"harvest"});const qing=a.world.npcs.find(n=>n.id==="qing");await act("move",{x:qing.x,y:qing.y});
 const gift=body(a,"economy",{operation:"gift",npc:"qing",item:"windflower"}),gifts=await Promise.all([call("/api/action","owner",gift),call("/api/action","owner",gift)]);assert.deepEqual(gifts.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;assert.equal(a.world.player.inventory.windflower,1);assert.equal(a.world.player.coins,32);assert.equal(a.world.npcs.find(n=>n.id==="qing").relationships.player,14);assert.equal(b.world.npcs.find(n=>n.id==="qing").relationships.player,0);
 const q="还记得我送的风铃花吗？";assert.equal(retrieve(a.world.npcs.find(n=>n.id==="qing"),q)[0].type,"gift");assert.deepEqual(retrieve(b.world.npcs.find(n=>n.id==="qing"),q),[]);assert.ok(!b.world.events.some(e=>e.eventType==="playerGift"));assert.equal(a.model.globalUsed,0);

});

test("visitor rendezvous uses legal radius and latest coordinate without mutating the player",()=>{
 const w=initialWorld(),me={x:12,y:14},id="remote-qa",target={id,name:"旅人甲",x:12,y:16,inventory:{secret:1}};
 const v=visitorMeetupRoute(me,[target],id);assert.ok(v.path.length>0,"the pond blocks straight distance two");assert.ok(pathTo(v.destination,target).length<=2);assert.ok(v.path.every(p=>navigationFixture().mapPassable(p.x,p.y)));
 assert.deepEqual(me,{x:12,y:14});assert.deepEqual(Object.keys(v.target).sort(),["id","name","x","y"]);
 const two=visitorMeetupRoute(me,[{...target,x:54,y:29}],id);assert.notDeepEqual(two.destination,v.destination);assert.ok(two.path.length>v.path.length);
 assert.equal(visitorMeetupRoute(me,[{...target,x:12,y:15}],id),null);assert.equal(visitorMeetupRoute(me,[],id),null);assert.equal(visitorMeetupRoute(me,[target],"id"),null);
 const near=visitorMeetupRoute({x:12,y:12},[{...target,x:13,y:12}],id);assert.equal(near.path.length,0);assert.deepEqual(near.destination,{x:12,y:12});assert.equal(w.player.coins,30);
});
test("server meetup resolves the live public target rather than stale client coordinates, personal movement only",async()=>{
 const {db,call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 b=(await call("/api/action","guest",body(b,"move",{x:44,y:8}))).j;let old=(await call("/api/presence","owner")).j.visitors[0];assert.equal(old.x,44);
 b=(await call("/api/action","guest",body(b,"move",{x:54,y:29}))).j;
 const req=body(a,"meetup",{target:old.id,x:old.x,y:old.y}),race=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
 const result=race.find(r=>r.status===200).j;assert.deepEqual(result.meetup,{id:old.id,x:54,y:29});assert.ok(result.path.length>0);assert.ok(pathTo(result.world.player,{x:54,y:29}).length<=2);
 a=(await call("/api/state?world=public","owner")).j;const current=(await call("/api/state?world=public","guest")).j;
 assert.equal(current.world.player.x,54);assert.equal(current.world.player.y,29);assert.equal(a.world.minute,b.world.minute);assert.equal(a.revision,b.revision);assert.equal(a.world.player.coins,30);assert.equal(a.model.globalUsed,0);assert.equal(current.playerRevision,b.playerRevision);
 await db.prepare("UPDATE public_players SET active_at_ms=? WHERE user_id=?").bind(Date.now()-31000,"guest").run();
 const offline=await call("/api/action","owner",body(a,"meetup",{target:old.id}));assert.equal(offline.status,400);const again=(await call("/api/state?world=public","owner")).j;assert.equal(again.playerRevision,a.playerRevision);assert.deepEqual(again.world.player,a.world.player);
 const privateSave=(await call("/api/state","owner")).j;assert.equal((await call("/api/action","owner",{type:"meetup",world:"private",revision:privateSave.revision,target:old.id})).status,400);
});
test("actual visitor controls recalculate preview, never act on position updates, and block stale/hidden targets",async()=>{
 const src=readFileSync("src/client.js","utf8"),snippet=src.slice(src.indexOf("const VISITOR_FRESH_MS"),src.indexOf("let emoteEffects="));
 const elements=new Map(),get=id=>{if(!elements.has(id))elements.set(id,{hidden:false,textContent:"",disabled:false,style:{},getAttribute(){return ""},setAttribute(){}});return elements.get(id)};
 const target={id:"remote-test",name:"甲",x:44,y:8},w=initialWorld();w.visitors=[target];
 const calls=[],ctx=vm.createContext({W:w,worldMode:"public",selectedVisitor:null,tab:"players",presenceData:{visitors:[target],receivedAt:1000},Date:{now:()=>ctx.now},now:1000,document:{hidden:false},busy:false,keyPosition:null,heldKeys:new Map(),playerTraveling:()=>false,show:()=>{},setView:()=>{},revealMapForMove:()=>{},renderPlayerPanel:()=>{},$:get,act:async(type,data)=>{calls.push({type,data});return true},eventPin:null});
 vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+snippet+"\nthis.controls={currentVisitorMeetup,selectVisitorMeetup,goVisitorMeetup,clearVisitorMeetup,updateVisitorHUD};",ctx);
 const c=ctx.controls;assert.ok(c.selectVisitorMeetup(target.id,{overview:true}));const one=c.currentVisitorMeetup();assert.equal(one.state,"fresh");assert.equal(calls.length,0);
 const next={...target,x:54,y:29};ctx.W.visitors=[next];ctx.presenceData={visitors:[next],receivedAt:2000};ctx.now=2000;c.updateVisitorHUD();assert.notEqual(c.currentVisitorMeetup().path.length,one.path.length);assert.equal(calls.length,0);
 await c.goVisitorMeetup();assert.equal(calls.length,1);assert.equal(calls[0].type,"meetup");assert.deepEqual(Object.keys(calls[0].data),["target"]);
 ctx.now=7001;c.updateVisitorHUD();assert.equal(c.currentVisitorMeetup().state,"stale");assert.equal(get("visitorMeetupGo").disabled,true);await c.goVisitorMeetup();assert.equal(calls.length,1);
 ctx.now=2200;ctx.document.hidden=true;await c.goVisitorMeetup();assert.equal(calls.length,1);ctx.document.hidden=false;ctx.worldMode="private";c.updateVisitorHUD();assert.equal(get("visitorMeetup").hidden,true);c.clearVisitorMeetup();assert.equal(c.currentVisitorMeetup(),null);
});

test("fixed public emotes are ephemeral presence data, authenticated with shared rate limit, no chat or private-state spoofing",async()=>{
 const {db,call}=cadenceFixture();
 const a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body={type:"emote",emote:"cheer",text:"secret-spoof",senderId:"remote-forged",target:"remote-forged",at:0};
 assert.equal((await call("/api/public-chat","owner",{type:"emote",emote:"spam"})).status,400);
 const race=await Promise.all([call("/api/public-chat","owner",body),call("/api/public-chat","owner",body)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,429]);
 const shown=race.find(r=>r.status===200).j;assert.equal(shown.messages.length,0);assert.equal(shown.emotes[0].emote,"cheer");assert.equal(shown.emotes[0].senderId,"remote-"+a.world.player.publicId);assert.doesNotMatch(JSON.stringify(shown),/secret-spoof|remote-forged|@lumentown/);
 assert.equal((await call("/api/public-chat","owner",{type:"message",message:"blocked during shared cooldown"})).status,429);
 let presence=(await call("/api/presence","guest")).j;assert.equal(presence.emotes.length,1);assert.deepEqual(presence.emotes[0],shown.emotes[0]);assert.deepEqual(Object.keys(presence.emotes[0]).sort(),["at","emote","id","senderId"]);
 assert.equal((await call("/api/public-chat","guest")).j.messages.length,0);
 // Chat text resembling a reserved marker is still plain chat, not an emote.
 const plain=await call("/api/public-chat","guest",{type:"message",message:"@lumentown:emote:thanks"});assert.equal(plain.status,200);assert.equal(plain.j.messages[0].kind,"message");
 presence=(await call("/api/presence","owner")).j;assert.equal(presence.emotes.length,1);assert.equal(presence.emotes[0].emote,"cheer");
 await db.prepare("UPDATE public_messages SET created_at_ms=? WHERE user_id=? AND kind='wave'").bind(Date.now()-6001,"owner").run();
 assert.equal((await call("/api/presence","guest")).j.emotes.length,0);
 let next=await call("/api/public-chat","owner",{type:"emote",emote:"thanks"});assert.equal(next.status,200);assert.equal(next.j.emotes[0].emote,"thanks");
 await db.prepare("UPDATE public_players SET active_at_ms=? WHERE user_id=?").bind(Date.now()-31000,"owner").run();assert.equal((await call("/api/presence","guest")).j.emotes.length,0);
 const own=(await call("/api/state?world=public","owner")).j,other=(await call("/api/state?world=public","guest")).j;
 assert.equal(own.world.minute,a.world.minute);assert.equal(own.world.player.coins,30);assert.equal(other.world.player.coins,30);assert.equal(other.revision,b.revision);assert.equal(own.model.globalUsed,0);assert.ok(!own.world.events.some(e=>e.eventType==="emote"));assert.ok(!(await call("/api/state","owner")).j.world.events.some(e=>e.eventType==="emote"));
});
test("emote merge uses server relative TTL, never resurrects an expired or invalid expression, and keeps newest per sender",()=>{
 const a={id:"id1",senderId:"remote-a",emote:"wave",at:100000},b={...a,id:"id2",emote:"cheer",at:103000};
 const first=mergePublicEmotes([], [a],100200,1000,1200);assert.equal(first[0].expiresAt,6800);
 const again=mergePublicEmotes(first,[a],102000,3000,3200);assert.equal(again[0].expiresAt,6800);
 const second=mergePublicEmotes(again,[b,a],103100,4000,4100);assert.equal(second.length,1);assert.equal(second[0].emote,"cheer");assert.equal(second[0].expiresAt,9900);
 const delayed=mergePublicEmotes(second,[a],105000,6000,6500);assert.equal(delayed[0].emote,"cheer");
 assert.deepEqual(mergePublicEmotes(delayed,[b],109100,10000,10100),[]);
 assert.deepEqual(mergePublicEmotes([], [{...b,id:"x",emote:"bogus"},{...b,id:"z",at:110000}],109000,10000,10000),[]);
 assert.deepEqual(mergePublicEmotes([], [a],100500,1000,7000),[]);
 const rows=Array.from({length:40},(_,i)=>({...b,id:"id"+i,senderId:"remote-"+i}));assert.equal(mergePublicEmotes([],rows,103000,1000,1000).length,25);
});


test("actor poses follow actual travel, retain facing when stopped and reduce motion without freezing travel",()=>{
 const {actorMotion}=navigationFixture();
 let p=actorMotion(null,0,0);assert.equal(p.facing,"south");assert.equal(p.moving,false);assert.equal(p.step,0);
 p=actorMotion(p,0,-8);assert.equal(p.facing,"north");assert.equal(p.step,2);assert.equal(p.lift,1);
 p=actorMotion(p,0,-8);assert.equal(p.step,0);p=actorMotion(p,0,-8);assert.equal(p.step,-2);
 p=actorMotion(p,0,0);assert.equal(p.facing,"north");assert.equal(p.distance,0);assert.equal(p.step,0);assert.equal(p.lift,0);
 p=actorMotion(p,-9,0);assert.equal(p.facing,"west");assert.equal(p.step,2);p=actorMotion(p,9,0);assert.equal(p.facing,"east");assert.equal(p.step,0);
 p=actorMotion(p,0,8,32,true);assert.equal(p.facing,"south");assert.equal(p.step,0);assert.equal(p.moving,true);
 assert.equal(actorMotion(null,16,0,64).step,2);assert.equal(actorMotion(null,16,0,32).step,0);assert.equal(actorMotion(p,0,0).moving,false);
});
test("original sprite art distinguishes four headings and neutral portraits without changing world coordinates",()=>{
 const src=readFileSync("src/client.js","utf8");const start=src.indexOf("function rect("),end=src.indexOf("const LAND_PALETTES=",start);
 const vmCtx=vm.createContext({});vm.runInContext(src.slice(start,end)+";this.sprite=sprite",vmCtx);
 const draw=facing=>{const ops=[];const g={save(){},restore(){},translate(...a){ops.push(["translate",...a])},scale(...a){ops.push(["scale",...a])},fillRect(...a){ops.push(["rect",this.fillStyle,...a])}};vmCtx.sprite(g,100,200,{id:"bai",color:"#dca",accent:"#847"},2,facing?{facing,step:2,lift:1}:null);return ops};
 const south=draw("south"),north=draw("north"),east=draw("east"),west=draw("west"),portrait=draw(null);
 const face=ops=>ops.filter(x=>x[0]==="rect"&&x[1]==="#f9dfca");
 assert.equal(face(south).length,1);assert.equal(face(north).length,0);assert.equal(face(east).length,2);assert.equal(face(west).length,2);assert.ok(west.some(x=>x[0]==="scale"&&x[1]===-1));assert.ok(!east.some(x=>x[0]==="scale"&&x[1]===-1));assert.equal(face(portrait).length,1);
 for(const ops of [south,north,east,west,portrait])assert.deepEqual(ops[0],["translate",100,200]);
});


test("display interpolation turns at actual path corners, stops on arrival and never mutates authoritative tiles",()=>{
 const {advanceActorVisual}=navigationFixture(),p={x:16,y:16},dst=Object.freeze({x:48,y:48}),route=[{x:48,y:16},dst];
 let observed=new Set();
 for(let i=0;i<64;i++){advanceActorVisual(p,route,dst,2,32,false);observed.add(p.pose.facing);if(i<16)assert.equal(p.y,16);if(i===15)assert.equal(p.pose.facing,"east");if(i===16)assert.equal(p.pose.facing,"south")}
 assert.deepEqual([...observed],["east","south"]);assert.equal(p.x,48);assert.equal(p.y,48);assert.equal(route.length,0);assert.equal(p.pose.moving,false);assert.equal(p.pose.step,0);assert.equal(p.pose.facing,"south");assert.deepEqual(dst,{x:48,y:48});
 const next={x:48,y:16},reduced=[next];advanceActorVisual(p,reduced,next,5.5,64,true);assert.equal(p.y,42.5);assert.equal(p.pose.facing,"north");assert.equal(p.pose.step,0);assert.equal(p.pose.moving,true);
});


test("map conversation excerpt follows the last actual NPC line, requires visible true proximity and hides closed sessions",()=>{
 const {mapConversationBubble:view}=navigationFixture(),a={id:"a",name:"甲",x:3,y:3},b={id:"b",name:"乙",x:4,y:3},w={turn:3,npcs:[a,b],conversation:{id:"actual",phase:"participating",expiresTurn:5,participants:[{id:"a"},{id:"b"}],dialogue:[{id:"a",text:"你好！",source:"rule"},{id:"b",text:"今天去散步。",source:"ai"}]}},pos={a:{x:112,y:112},b:{x:144,y:112}},cam={x:0,y:0,ox:0,oy:0,scale:1};
 const get=()=>view(w,pos,cam,320,240);assert.equal(get().speaker,"乙");assert.equal(get().text,"今天去散步。");assert.equal(get().source,"ai");assert.equal(get().x,144);assert.equal(get().y,112);
 w.conversation.dialogue.push({id:"a",text:"星".repeat(60),source:"rule"});assert.equal(get().speaker,"甲");assert.equal(get().text,"星".repeat(44)+"…");
 pos.b.x=300;assert.equal(get(),null,"interpolation has not reached the true encounter");pos.b.x=144;b.x=8;assert.equal(get(),null);b.x=4;
 cam.scale=.4;assert.equal(get(),null);cam.scale=1;cam.x=140;assert.equal(get(),null);cam.x=0;
 w.conversation.dialogue.push({id:"private-player",text:"not public",source:"rule"});assert.equal(get(),null);w.conversation.dialogue.pop();w.turn=5;assert.equal(get(),null);w.turn=3;delete w.conversation;assert.equal(get(),null);
});
test("map conversation placement uses actual box size, avoids important markers and safely falls back below",()=>{
 const {speechBubblePlacement:place}=navigationFixture(),a={x:150,y:150};
 let p=place(a,320,260,130,55);assert.equal(p.below,false);assert.equal(p.left,85);assert.equal(p.bottom,101);
 p=place(a,320,260,130,55,[{left:70,right:230,top:40,bottom:110}]);assert.equal(p.below,true);assert.equal(p.top,177);
 assert.equal(place(a,320,260,130,55,[{left:70,right:230,top:40,bottom:110},{left:60,right:250,top:170,bottom:250}]),null);
 assert.equal(place({x:12,y:120},320,260,140,40).left,6);assert.equal(place({x:310,y:45},320,260,140,40).right,314);
});


test("rain mushrooms require spring/autumn rain daylight, real gather, ingredients and hunger; all meals share one daily limit",()=>{
 const w=initialWorld(),g=()=>gatherAction(w,{node:"mushroom"}),c=()=>economyAction(w,{operation:"craft",recipe:"mushroomSoup"}),node={x:8,y:28},clock=(d,h=480)=>d*1440+h;
 assert.equal(gatherAvailability("mushroom",clock(0)).available,false);assert.equal(gatherAvailability("mushroom",clock(1)).available,true);assert.equal(gatherAvailability("mushroom",clock(1,1140)).available,false);assert.equal(gatherAvailability("mushroom",clock(9)).available,false);assert.equal(gatherAvailability("mushroom",clock(16)).available,true);assert.equal(gatherAvailability("mushroom",clock(21)).available,false);
 movePlayer(w,node);assert.throws(g,/雨天/);w.minute=clock(1);g();assert.equal(w.player.inventory.rainMushroom,1);const e=w.events.at(-1);assert.equal(e.weather,"rain");assert.equal(e.season,"spring");assert.equal(navigationFixture().lifeEventSite(e).x,8);assert.throws(g,/今天已经/);assert.throws(c,/柜台/);
 movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant",item:"sunroot"});advanceLife(w,1000);advanceLife(w,8000);farmAction(w,{operation:"harvest"});assert.equal(w.player.inventory.sunroot,2);
 movePlayer(w,{x:19,y:7});c();assert.deepEqual(w.player.inventory,{sunroot:1,mushroomSoup:1});assert.equal(w.player.coins,27);assert.equal(collectionView(w).badges.find(b=>b.id==="rainSoup").earned,true);
 const n=w.npcs[0];Object.assign(n,{x:19,y:7,destination:null,action:"idle",satiety:20});const share=()=>shareMealAction(w,{npc:n.id,item:"mushroomSoup"});share();assert.equal(n.satiety,75);assert.equal(n.lastMeal.itemId,"mushroomSoup");assert.equal(w.player.inventory.mushroomSoup,undefined);assert.equal(collectionView(w).entries.find(e=>e.id==="mushroomSoup").count,1);n.satiety=15;w.player.inventory.honeyBread=1;assert.throws(()=>shareMealAction(w,{npc:n.id,item:"honeyBread"}),/今日已/);
});
test("public rain mushroom collection rejects stale calendar, preserves private receipts and never trusts supplied weather",async()=>{
 const {db,call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const move=async(uid,s)=>(await call("/api/action",uid,body(s,"move",{x:8,y:28}))).j;
 a=await move("owner",a);b=await move("guest",b);
 assert.equal((await call("/api/action","owner",body(a,"gather",{node:"mushroom",weather:"rain"}))).status,400);
 const row=await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first(),w=JSON.parse(row.state_json);w.minute=1440+480;
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1").bind(JSON.stringify(w)).run();
 assert.equal((await call("/api/action","owner",body(a,"gather",{node:"mushroom"}))).status,409);
 a=(await call("/api/state?world=public","owner")).j;const request=body(a,"gather",{node:"mushroom"});const both=await Promise.all([call("/api/action","owner",request),call("/api/action","owner",request)]);assert.deepEqual(both.map(r=>r.status).sort(),[200,409]);assert.equal(both.find(r=>r.status===200).j.world.player.inventory.rainMushroom,1);
 b=(await call("/api/state?world=public","guest")).j;assert.equal(b.world.player.inventory.rainMushroom,undefined);const br=await call("/api/action","guest",body(b,"gather",{node:"mushroom"}));assert.equal(br.status,200);assert.equal(br.j.world.player.inventory.rainMushroom,1);assert.equal(br.j.model.globalUsed,0);
});


test("library reading trails require borrowing, location-specific reading, return and strict one-book private receipts",()=>{
 const w=initialWorld(),a=(id,operation)=>libraryTrailAction(w,{id,operation}),v=()=>libraryTrailView(w);assert.equal(v().count,0);assert.throws(()=>a("water-pages","borrow"),/图书馆/);
 movePlayer(w,{x:5,y:7});a("water-pages","borrow");assert.equal(v().active.phase,"borrowed");assert.throws(()=>a("post-pages","borrow"),/只能/);assert.throws(()=>a("water-pages","return"),/还没有/);assert.throws(()=>a("water-pages","read"),/星海池塘/);
 a("water-pages","cancel");assert.equal(v().active,null);a("water-pages","borrow");
 movePlayer(w,{x:12,y:16});a("water-pages","read");assert.equal(v().active.phase,"read");assert.throws(()=>a("water-pages","read"),/已经/);assert.throws(()=>a("water-pages","return"),/图书馆/);assert.equal(w.events.at(-1).placeId,"pond");
 movePlayer(w,{x:5,y:7});a("water-pages","return");assert.equal(v().count,1);assert.equal(v().active,null);assert.equal(w.player.coins,30);assert.throws(()=>a("water-pages","borrow"),/已完成/);
 const r=v().records[0];assert.ok(r.borrowEventId<r.readEventId&&r.readEventId<r.returnEventId);assert.deepEqual(w.events.at(-1).evidenceIds,[r.borrowEventId,r.readEventId]);assert.equal(navigationFixture().lifeEventSite(w.events.at(-1)).placeId,"library");assert.equal(navigationFixture().classifyLifeEvent(w.events.at(-1),false).scope,"mine");
 for(const [id,pos] of [["post-pages",{x:43,y:16}],["forest-pages",{x:54,y:29}]]){a(id,"borrow");movePlayer(w,pos);a(id,"read");movePlayer(w,{x:5,y:7});a(id,"return")}
 assert.equal(v().count,3);assert.equal(libraryTrailView(JSON.parse(JSON.stringify(w))).count,3);assert.equal(w.player.coins,30);assert.equal(medalShelfView(w).entries.find(e=>e.id==="reading").earned,true);
 const fake=structuredClone(w);fake.player.libraryTrail.records[0].readEventId=fake.player.libraryTrail.records[0].borrowEventId;assert.equal(libraryTrailView(fake).count,2);
});
test("public library loan and reading stay personal, reject stale shared version and simultaneous returns",async()=>{
 const {call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const act=async(type,extra)=>{const r=await call("/api/action","owner",body(a,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 await act("move",{x:5,y:7});const q={id:"water-pages",operation:"borrow"};
 assert.equal((await call("/api/action","owner",{...body(a,"libraryTrail",q),revision:a.revision-1})).status,409);await act("libraryTrail",q);
 b=(await call("/api/state?world=public","guest")).j;assert.equal(libraryTrailView(b.world).active,null);assert.equal(a.revision,b.revision);assert.ok(!b.world.events.some(e=>e.eventType==="libraryBookBorrowed"));
 await act("move",{x:12,y:16});await act("libraryTrail",{...q,operation:"read"});await act("move",{x:5,y:7});
 const req=body(a,"libraryTrail",{...q,operation:"return"}),both=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(both.map(r=>r.status).sort(),[200,409]);
 a=both.find(r=>r.status===200).j;assert.equal(libraryTrailView(a.world).count,1);assert.equal(a.model.globalUsed,0);b=(await call("/api/state?world=public","guest")).j;assert.equal(libraryTrailView(b.world).count,0);assert.equal(a.revision,b.revision);
});


test("resident today timeline separates current route, actual events and private or planned activity",()=>{
 const nav=navigationFixture(),w=initialWorld(),n=w.npcs.find(n=>n.id==="bai"),a=nav.residentTodayTimeline(w,"bai");
 assert.equal(a.retained,0);assert.equal(a.current.destination,null);const before=structuredClone(w);
 advanceLife(w,1000);const walking=nav.residentTodayTimeline(w,"bai");assert.equal(walking.current.destination,"星灯广场");assert.ok(walking.current.steps>0);assert.ok(!walking.entries.some(e=>e.label==="实际抵达"&&e.detail==="星灯广场"));
 advanceLife(w,8000);const arrived=nav.residentTodayTimeline(w,"bai");assert.equal(arrived.current.destination,null);assert.ok(arrived.entries.some(e=>e.label==="实际抵达"&&e.detail==="星灯广场"&&e.locatable));
 const now=w.minute,add=(e)=>w.events.push({id:++w.seq,at:now,...e});
 add({kind:"rule",eventType:"departure",npcId:n.id,placeId:"park",text:"plan"});add({kind:"rule",eventType:"playerChat",npcId:n.id,text:"private"});add({kind:"economy",eventType:"playerGift",npcId:n.id,text:"private gift"});
 add({kind:"social",sessionId:"social-test",dialogue:[{id:"bai",text:"真实一句"},{id:"cheng",text:"真实回复"}],location:"plaza"});add({kind:"social",sessionId:"social-fake",dialogue:[{id:"bai",text:"private"},{id:"player",text:"secret"}]});
 const p=nav.residentTodayTimeline(w,"bai",false);assert.ok(p.entries.some(e=>e.label==="居民会话结束"&&e.detail.includes("橙璃")));assert.ok(!JSON.stringify(p.entries).includes("private"));assert.ok(!p.entries.some(e=>e.detail==="银杏公园"));assert.deepEqual(before.player,w.player);
 w.minute=1440;assert.equal(nav.residentTodayTimeline(w,"bai").retained,0);
});
test("resident today uses bounded real records, no raw text or personal public event leakage",()=>{
 const nav=navigationFixture(),w=initialWorld();w.events=[];
 for(let i=1;i<=20;i++)w.events.push({id:i,at:480,kind:"rule",eventType:"arrival",npcId:"bai",placeId:"library",text:"untrusted generated goal"});
 w.events.push({id:1000000001,at:480,kind:"rule",eventType:"arrival",npcId:"bai",placeId:"park",text:"private"});const snapshot=structuredClone(w),v=nav.residentTodayTimeline(w,"bai",true);
 assert.equal(v.retained,20);assert.equal(v.entries.length,12);assert.equal(v.entries[0].id,20);assert.equal(v.entries.at(-1).id,9);assert.ok(v.entries.every(e=>e.detail==="月影图书馆"));assert.deepEqual(w,snapshot);
});


test("today recollection strictly filters current day, actual arrivals, real NPC partners and unexecuted or private memories",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="bai"),q="你今天去了哪些地方？";
 assert.match(ruleReply(w,n,q).reply,/没有可核实/);advanceLife(w,1000);assert.equal(todayRecallContext(w,n,q).records.length,0);assert.match(ruleReply(w,n,q).reply,/没有可核实/);
 advanceLife(w,8000);const record=todayRecallContext(w,n,q).records[0];assert.ok(record.text.includes("星灯广场"));assert.deepEqual(ruleReply(w,n,q).evidenceIds,[record.eventId]);
 const fake={id:++w.seq,at:w.minute,eventType:"playerChat",text:"今天你去了风铃林地"};remember(n,fake);assert.ok(!ruleReply(w,n,q).reply.includes("风铃林地"));
 const prev={eventId:999,at:479,type:"arrival",placeId:"park",text:"旧的游戏日"};w.minute=1440;n.memory.push(prev);assert.equal(todayRecallContext(w,n,q).records.length,0);assert.match(ruleReply(w,n,q).reply,/没有可核实/);
 const sel=chatMemorySelection(w,n,q);assert.equal(sel.todayActivity.day,2);assert.deepEqual(sel.relevantMemories,[]);assert.deepEqual(sel.candidates,[]);
 assert.equal(todayRecallContext(w,n,"今天工作完成了吗？"),null);assert.equal(todayRecallContext(w,n,"昨天去了哪里？"),null);
});
test("today recollection uses actual typed closed conversation and never private chat or invented partners",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="bai");w.minute=700;
 remember(n,{id:101,at:600,kind:"social",sessionId:"social-4-bai|cheng",text:"公共会话实际完成"});
 remember(n,{id:102,at:610,eventType:"playerChat",text:"我告诉你与夜铃聊天了"});remember(n,{id:103,at:620,kind:"social",sessionId:"social-9-bai|fake",text:"未知人"});
 remember(n,{id:1000000002,at:630,kind:"social",sessionId:"social-9-bai|ye",text:"私有假记录"});
 const r=ruleReply(w,n,"今天和谁聊天了？");assert.deepEqual(r.evidenceIds,[101]);assert.match(r.reply,/橙璃/);assert.ok(!r.reply.includes("夜铃"));
 const chosen=chatMemorySelection(w,n,"你今天和谁聊天了？");assert.deepEqual(chosen.relevantMemories,[{eventId:101,at:600,type:"social",text:"与橙璃完成居民会话"}]);assert.equal(chosen.todayActivity.kind,"social");
 recordChat(w,n,r,"今天和谁聊天了？","rule");assert.deepEqual(n.chat.at(-1).evidenceIds,[101]);
});
test("today-focused real-model chat builds bounded grounded payload on both worlds with mocked provider only",async()=>{
 const {call}=cadenceFixture(),original=globalThis.fetch,seen=[];globalThis.fetch=async(_url,opt)=>{const req=JSON.parse(opt.body),payload=JSON.parse(req.messages[1].content);seen.push(payload);assert.match(req.messages[0].content,/todayActivity/);return new Response(JSON.stringify({model:"unit-test",choices:[{message:{content:JSON.stringify({reply:"今天还没有可核实的到达记录。"})}}],usage:{total_tokens:30}}),{status:200})};
 try{
  for(const world of ["private","public"]){
   let s=(await call("/api/state?world="+world,"owner")).j;
   const body=(type,extra)=>({type,world,revision:s.revision,playerRevision:s.playerRevision,...extra});
   let r=await call("/api/action","owner",body("move",{x:5,y:7}));assert.equal(r.status,200);s=r.j;
   r=await call("/api/action","owner",body("chat",{npc:"bai",message:"今天去了哪里？",mode:"ai"}));assert.equal(r.status,200,JSON.stringify(r.j));
  }
  assert.equal(seen.length,2);for(const p of seen){assert.deepEqual(p.todayActivity,{day:1,kind:"places",retainedOnly:true});assert.deepEqual(p.relevantMemories,[]);assert.deepEqual(p.previousChat,[]);assert.deepEqual(p.world,[])}
 }finally{globalThis.fetch=original}
});

test("accepted journey provenance persists across reload and model/rule switches in both directions",()=>{
 const nav=navigationFixture();
 for(const first of ["rule","ai"]){
  let w=legacyRoster(),plans=together(w),next=first==="ai"?"rule":"ai";
  advance(w,plans,first);
  const dep=w.events.find(e=>e.eventType==="departure"&&e.npcId==="bai");
  assert.equal(dep.journeyOrigin,first);assert.equal(dep.kind,first);
  assert.equal(w.npcs[0].routeOrigin,first);
  assert.match(nav.residentTodayTimeline(w,"bai").current.origin,first==="ai"?/AI 行动/:/规则生活/);
  w=JSON.parse(JSON.stringify(w));plans[0].destination="library";advance(w,plans,next);advance(w,plans,next);
  const arrival=w.events.find(e=>e.eventType==="arrival"&&e.npcId==="bai");
  assert.equal(arrival.journeyOrigin,first);assert.equal(arrival.kind,first);assert.equal(w.npcs[0].routeOrigin,undefined);
  assert.match(nav.residentTodayTimeline(w,"bai").entries.find(e=>e.id===arrival.id).origin,first==="ai"?/AI 行动/:/规则生活/);
 }
});
test("legacy in-flight routes are unknown, and urgent rest replaces rather than inherits a model origin",()=>{
 const nav=navigationFixture(),w=legacyRoster(),plans=together(w);
 advance(w,plans,"rule");delete w.npcs[0].routeOrigin;
 assert.equal(nav.residentTodayTimeline(w,"bai").current.origin,"旧旅程来源未知");
 advance(w,plans,"ai");advance(w,plans,"ai");
 const arrival=w.events.find(e=>e.eventType==="arrival"&&e.npcId==="bai");
 assert.equal(arrival.journeyOrigin,"unknown");assert.equal(arrival.kind,"journey");
 const v=legacyRoster();advance(v,together(v),"ai");v.npcs[0].energy=20;
 advance(v,together(v),"ai");
 const n=v.npcs[0],e=v.events.filter(e=>e.npcId==="bai"&&["arrival","departure"].includes(e.eventType)).at(-1);
 assert.equal(e.journeyOrigin,"recovery");assert.equal(e.kind,"rule");assert.ok(n.recovery);
 if(n.destination)assert.equal(n.routeOrigin,"recovery");
});
test("partial model plan never credits fallback residents to AI; AI meeting keeps accepted specialized origin",()=>{
 const w=legacyRoster();installLifePlan(w,{decisions:[together(w)[0]]},"mock",1000);
 advanceLife(w,1000);
 assert.equal(w.npcs[0].routeOrigin,"ai");
 assert.ok(w.events.some(e=>e.npcId==="cheng"&&["departure","arrival"].includes(e.eventType)&&e.journeyOrigin==="rule"));
 const f=aiMeetingFixture();installLifePlan(f.w,{decisions:f.decisions,meeting:f.meeting},"mock",1000);
 advanceLife(f.w,1000);assert.equal(f.b.routeOrigin,"aiMeeting");
 advanceLife(f.w,8000);
 const arrival=f.w.events.find(e=>e.eventType==="arrival"&&e.npcId==="cheng");
 assert.equal(arrival.journeyOrigin,"aiMeeting");assert.equal(arrival.kind,"ai");
});
test("actual hobby journey retains its own origin even in a mixed plan and clears on cancellation",()=>{
 const f=hobbyFixture();advanceLife(f.w,1000);const h=f.w.events.find(e=>e.npcId===f.n.id&&["departure","arrival"].includes(e.eventType));
 assert.equal(h.journeyOrigin,"hobby");assert.equal(h.kind,"rule");
 if(f.n.destination)assert.equal(f.n.routeOrigin,"hobby");
 f.n.satiety=15;advanceLife(f.w,8000);
 assert.ok(f.w.events.some(e=>e.eventType==="hobbyCancelled"));
 assert.notEqual(f.n.routeOrigin,"hobby");
});


test("severely hungry idle resident returns by a short real route to eat the existing daily home ration",()=>{
 const nav=navigationFixture(),w=initialWorld(),n=w.npcs.find(n=>n.id==="bai");w.npcs=[n];w.minute=19*60;
 Object.assign(n,{x:8,y:7,location:"plaza",action:"wander",energy:70,satiety:30,residentMarket:{coins:0}});
 const before=structuredClone(w.player);advanceLife(w,1000);
 assert.equal(n.x,5);assert.equal(n.y,7);assert.equal(n.location,"library");assert.equal(n.action,"rest");assert.equal(n.satiety,89);
 const e=w.events.find(e=>e.eventType==="homeMeal"),arr=w.events.find(e=>e.eventType==="arrival");
 assert.equal(e.mealOrigin,"homeLunch");assert.equal(e.satietyGained,60);assert.equal(n.lastMeal.eventId,e.id);assert.equal(arr.journeyOrigin,"homeLunch");assert.equal(arr.kind,"rule");
 assert.ok(nav.residentTodayTimeline(w,n.id).entries.some(r=>r.id===e.id&&r.label==="主动提前用餐"));
 assert.match(ruleReply(w,n,"今天吃了什么").reply,/简餐/);assert.deepEqual(w.player,before);assert.ok(npcLedgerView(w).days.every(d=>d.balanced));
 n.satiety=20;advanceLife(w,8000);assert.equal(w.events.filter(e=>e.eventType==="homeMeal").length,1);assert.notEqual(n.goal,"因饥饿回家享用每日简餐");
});
test("home lunch cannot disrupt work, an in-flight trip, valid appointment or a consumed ration; model text cannot spoof engine origin",()=>{
 const make=()=>{const w=initialWorld(),n=w.npcs[0];w.npcs=[n];w.minute=19*60;Object.assign(n,{x:8,y:7,location:"plaza",action:"wander",energy:70,satiety:25});return {w,n}};
 for(const alter of [({w})=>w.minute=10*60,({n})=>n.lastHomeMealDay=0,({n})=>{n.x=19;n.y=7},({n})=>{n.destination="plaza";n.arrivalAction="wander";n.arrivalGoal="原来的旅程"},({n})=>n.energy=30,({n})=>n.satiety=31]){
  const f=make();alter(f);advanceLife(f.w,1000);assert.ok(!f.w.events.some(e=>e.mealOrigin==="homeLunch"||e.journeyOrigin==="homeLunch"));
 }
 const occupied=cafeFixture();occupied.minute=18*60+30;advance(occupied,together(occupied),"rule");
 assert.ok(occupied.conversation?.participants.some(p=>p.id==="cheng"));
 occupied.npcs.find(n=>n.id==="cheng").satiety=25;advanceLife(occupied,1000);
 assert.ok(!occupied.events.some(e=>e.npcId==="cheng"&&e.mealOrigin==="homeLunch"));
 const f=make();const model=[{id:f.n.id,destination:f.n.home,action:"rest",goal:"因饥饿回家享用每日简餐"}];
 installLifePlan(f.w,{decisions:model},"mock",1000);advanceLife(f.w,1000);
 assert.equal(f.w.events.find(e=>e.eventType==="arrival").journeyOrigin,"ai");
 assert.equal(f.w.events.find(e=>e.eventType==="homeMeal").mealOrigin,undefined);
 const value=make();installLifePlan(value.w,{decisions:[{id:value.n.id,destination:"plaza",action:"wander",goal:"散步"}]},"mock",1000);advanceLife(value.w,1000);
 assert.equal(value.w.events.find(e=>e.eventType==="homeMeal").mealOrigin,"homeLunch");assert.equal(value.w.events.find(e=>e.eventType==="arrival").journeyOrigin,"homeLunch");
});

test("volunteer courier physically picks up and delivers one sealed envelope to the current awake resident, records memory once",()=>{
 const w=initialWorld(),id="orchard-envelope",n=w.npcs.find(n=>n.id==="qing"),b=op=>courierAction(w,{id,operation:op}),v=()=>courierView(w);
 assert.equal(v().count,0);assert.throws(()=>b("pickup"),/邮局/);assert.throws(()=>b("deliver"),/领取/);
 movePlayer(w,{x:43,y:16});b("pickup");assert.equal(v().active.id,id);assert.throws(()=>courierAction(w,{id:"moon-envelope",operation:"pickup"}),/只能/);
 assert.throws(()=>b("deliver"));b("cancel");assert.equal(v().active,null);b("pickup");
 n.destination="bakery";n.arrivalAction="socialize";n.action="walk";courierApproach(w,{id,x:5,y:7});assert.throws(()=>b("deliver"),/行走/);
 delete n.destination;delete n.arrivalAction;n.action="rest";assert.throws(()=>b("deliver"),/休息/);
 Object.assign(n,{x:28,y:15,location:"bakery",action:"socialize"});assert.throws(()=>b("deliver"),/靠近|走到/);assert.ok(courierApproach(w,{id,x:1,y:1}).length>0);
 w.conversation={participants:[{id:n.id},{id:"mi"}]};assert.throws(()=>b("deliver"),/交谈/);delete w.conversation;
 b("deliver");const record=v().records[0],e=w.events.at(-1);
 assert.equal(e.eventType,"courierDelivered");assert.deepEqual(e.evidenceIds,[record.pickEventId]);assert.equal(record.deliverEventId,e.id);assert.equal(record.x,n.x);assert.equal(record.y,n.y);assert.equal(n.relationships.player,3);assert.equal(w.player.coins,30);assert.deepEqual(w.player.inventory,{});
 assert.equal(v().active,null);assert.throws(()=>b("deliver"),/已送达/);assert.throws(()=>b("pickup"),/已送达/);
 assert.deepEqual(ruleReply(w,n,"你还记得我送的信吗？").evidenceIds,[e.id]);assert.match(ruleReply(w,n,"你还记得我送的信吗？").reply,/果园种植便笺/);
 assert.match(ruleReply(w,w.npcs[0],"你还记得我送的信吗？").reply,/没有/);
 assert.equal(navigationFixture().classifyLifeEvent(e,false).scope,"mine");
 const copied=JSON.parse(JSON.stringify(w));assert.equal(courierView(copied).count,1);
 copied.player.courier.records[0].deliverEventId=copied.player.courier.records[0].pickEventId;assert.equal(courierView(copied).count,0);
 for(const [id,npc] of [["atelier-envelope","hui"],["moon-envelope","ye"]]){
  movePlayer(w,{x:43,y:16});courierAction(w,{id,operation:"pickup"});const t=w.npcs.find(n=>n.id===npc);t.action="wander";courierApproach(w,{id});courierAction(w,{id,operation:"deliver"});
 }
 assert.equal(v().count,3);assert.equal(w.player.coins,30);
});
test("public courier route and delivery use dual revisions and isolate receipts, affinity and memory under concurrent delivery",async()=>{
 const {db,call}=cadenceFixture(),id="orchard-envelope",body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const act=async(type,extra)=>{const r=await call("/api/action","owner",body(a,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 await act("move",{x:43,y:16});assert.equal((await call("/api/action","owner",{...body(a,"courier",{id,operation:"pickup"}),revision:a.revision-1})).status,409);
 await act("courier",{id,operation:"pickup"});assert.equal(courierView(a.world).active.id,id);
 b=(await call("/api/state?world=public","guest")).j;assert.equal(courierView(b.world).active,null);
 await act("ruleStep",{});await act("courierApproach",{id,x:5,y:7});assert.ok(courierView(a.world).letters.find(l=>l.id===id).ready);
 const raw=await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first(),req=body(a,"courier",{id,operation:"deliver"});
 const both=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(both.map(r=>r.status).sort(),[200,409]);
 a=both.find(r=>r.status===200).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(courierView(a.world).count,1);assert.equal(courierView(b.world).count,0);assert.equal(a.world.npcs.find(n=>n.id==="qing").relationships.player,3);assert.equal(b.world.npcs.find(n=>n.id==="qing").relationships.player,0);
 assert.ok(a.world.npcs.find(n=>n.id==="qing").memory.some(m=>m.type==="courier"));assert.ok(!b.world.npcs.find(n=>n.id==="qing").memory.some(m=>m.type==="courier"));assert.ok(!b.world.events.some(e=>e.eventType==="courierDelivered"));
 assert.equal(a.model.globalUsed,0);assert.deepEqual(await db.prepare("SELECT revision,state_json FROM public_worlds WHERE id=1").bind().first(),raw);
});

test("a community donation consumes actual harvested berries once and becomes bread only after real baker work with a balanced ledger",()=>{
 const w=initialWorld(),v=()=>bakeryDonationView(w),donate=()=>bakeryDonate(w,{day:v().day,quantity:2}),mi=w.npcs.find(n=>n.id==="mi");
 assert.throws(donate,/面包坊3/);movePlayer(w,{x:28,y:15});assert.throws(donate,/背包/);
 movePlayer(w,{x:36,y:18});farmAction(w,{operation:"plant",item:"starberry"});
 for(let i=0;i<3;i++)advanceLife(w,1000+i*7000);
 farmAction(w,{operation:"harvest"});assert.equal(w.player.inventory.starberry,2);movePlayer(w,{x:28,y:15});assert.ok(v().eligible);
 const before=residentMarketView(mi);assert.equal(before.berries,0);assert.throws(()=>bakeryDonate(w,{day:99,quantity:2}),/日期/);assert.throws(()=>bakeryDonate(w,{day:0,quantity:100}),/数量/);
 donate();assert.equal(w.player.inventory.starberry,undefined);assert.equal(residentMarketView(mi).berries,2);assert.equal(residentMarketView(mi).bread,before.bread);const r=v().record;assert.equal(r.batchEventId,undefined);assert.ok(v().personal.eventId>r.eventId);
 assert.equal(npcLedgerView(w).days[0].stats.berriesDonated,2);assert.ok(npcLedgerView(w).days[0].balanced);
 assert.throws(donate,/尚待/);
 advanceLife(w,30000);const after=residentMarketView(mi),used=v().record;assert.equal(after.berries,0);assert.ok(used.batchEventId>r.eventId);const batch=w.events.find(e=>e.id===used.batchEventId);
 assert.equal(batch.eventType,"npcBatch");assert.equal(batch.outputQty,2);assert.deepEqual(batch.evidenceIds,[r.eventId]);assert.ok(mi.memory.some(m=>m.eventId===batch.id&&m.evidenceIds.includes(r.eventId)));
 assert.ok(npcLedgerView(w).days[0].balanced);assert.throws(donate,/今日/);assert.equal(w.player.coins,26);
 const reload=JSON.parse(JSON.stringify(w));assert.equal(bakeryDonationView(reload).record.batchEventId,batch.id);
});
test("public community ingredient support atomically changes both saves once, keeps losing inventory private and links real later baking",async()=>{
 const {db,call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 for(const uid of ["owner","guest"]){
  const s=(await call("/api/state?world=public",uid)).j;
  const moved=await call("/api/action",uid,body(s,"move",{x:28,y:15}));assert.equal(moved.status,200);
  await db.prepare("UPDATE public_players SET state_json=json_set(state_json, '$.player.inventory.starberry', 2) WHERE user_id=?").bind(uid).run();
 }
 let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const both=await Promise.all([call("/api/action","owner",body(a,"bakeryDonate",{day:0,quantity:2})),call("/api/action","guest",body(b,"bakeryDonate",{day:0,quantity:2}))]);assert.deepEqual(both.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal((a.world.player.inventory.starberry||0)+(b.world.player.inventory.starberry||0),2);
 assert.equal(Number(!!a.world.player.bakeryDonationReceipt)+Number(!!b.world.player.bakeryDonationReceipt),1);
 const record=bakeryDonationView(a.world).record;assert.equal(bakeryDonationView(b.world).record.eventId,record.eventId);
 assert.equal(residentMarketView(a.world.npcs.find(n=>n.id==="mi")).berries,2);assert.equal(npcLedgerView(a.world).days[0].stats.berriesDonated,2);assert.ok(npcLedgerView(a.world).days[0].balanced);
 const e=a.world.events.find(e=>e.id===record.eventId);assert.equal(e.eventType,"bakeryIngredientDonation");assert.equal(e.quantity,2);assert.ok(!JSON.stringify(e).includes(a.world.player.publicId));assert.ok(!JSON.stringify(e).includes(b.world.player.publicId));
 for(let i=0;i<2;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=0 WHERE id=1").bind().run();a=(await call("/api/state?world=public","owner")).j;const r=await call("/api/action","owner",body(a,"ruleStep"));assert.equal(r.status,200);a=r.j}
 const used=bakeryDonationView(a.world).record;assert.ok(used.batchEventId>record.eventId);assert.ok(npcLedgerView(a.world).days[0].balanced);assert.equal(a.model.globalUsed,0);
});

test("a valid cached AI itinerary postpones departure for the last real half-hour of a scheduled career, then resumes without paying again",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="mi"),nav=navigationFixture();w.npcs=[n];w.minute=9*60+30;
 Object.assign(n,{x:28,y:15,location:"bakery",action:"work",energy:80,satiety:80,professionDay:{day:0,minutes:30}});
 const plan={id:n.id,destination:"market",action:"wander",goal:"观察集市",say:"我现在要出发",next:{destination:"cafe",action:"socialize",goal:"分享新想法"}};
 installLifePlan(w,{decisions:[plan]},"mock",1000);assert.equal(w.lifePlan.agendas.length,1);
 const player=structuredClone(w.player);advanceLife(w,1000);
 assert.equal(n.location,"bakery");assert.equal(n.action,"work");assert.equal(n.destination,undefined);
 const done=w.events.find(e=>e.eventType==="professionComplete");assert.equal(done.completionOrigin,"modelWorkContinuity");assert.equal(done.npcWage,4);assert.equal(done.npcBreadProduced,3);
 assert.equal(w.lifePlan.agendas[0].stage,"first");assert.equal(w.lastDecision.source,"rule");assert.equal(w.lastDecision.protectedWorkCount,1);assert.equal(w.lastDecision.fallbackCount,1);assert.ok(!w.events.some(e=>e.text.includes(plan.say)));
 assert.ok(nav.residentTodayTimeline(w,n.id).entries.some(e=>e.id===done.id&&e.label==="职业专注完成"));
 assert.equal(nav.classifyLifeEvent(done,true).label,"职业专注完成");assert.deepEqual(w.player,player);
 advanceLife(w,8000);assert.equal(w.lastDecision.protectedWorkCount,0);assert.equal(w.lastDecision.source,"ai");assert.ok(n.destination==="market"||n.location==="market");
 assert.equal(w.events.filter(e=>e.eventType==="professionComplete").length,1);
 assert.ok(w.events.some(e=>e.npcId===n.id&&e.journeyOrigin==="ai"&&e.placeId==="market"));
});
test("AI continuity guard does not force a career when routine ended, urgent needs or ongoing conversation intervene, or no progress exists",()=>{
 const setup=()=>{const w=initialWorld(),n=w.npcs.find(n=>n.id==="mi");w.npcs=[n];w.minute=9*60+30;Object.assign(n,{x:28,y:15,location:"bakery",action:"work",energy:80,satiety:80,professionDay:{day:0,minutes:30}});return {w,n}};
 const intent=n=>({id:n.id,destination:"market",action:"wander",goal:"观察集市"});
 for(const alter of [({w})=>w.minute=11*60,({n})=>n.energy=34,({n})=>n.satiety=20,({n})=>n.professionDay.minutes=0,({n})=>n.energy=20,({n})=>{n.destination="market";n.arrivalGoal="原行程";n.arrivalAction="wander"}]){
  const {w,n}=setup();alter({w,n});installLifePlan(w,{decisions:[intent(n)]},"mock",1000);advanceLife(w,1000);
  assert.equal(w.lastDecision.protectedWorkCount,0);assert.ok(!w.events.some(e=>e.completionOrigin==="modelWorkContinuity"));
 }
 const occupied=setup(),partner=initialWorld().npcs.find(p=>p.id==="lan");occupied.w.npcs.push(partner);occupied.w.minute=9*60;
 Object.assign(partner,{x:28,y:15,location:"bakery",action:"socialize",energy:80,satiety:80});
 occupied.n.professionDay={day:0,minutes:0};advance(occupied.w,[{id:"mi",destination:"bakery",action:"work",goal:"烘焙"},{id:"lan",destination:"bakery",action:"socialize",goal:"聊天"}],"rule");
 assert.equal(professionView(occupied.w,occupied.n).minutes,30);assert.ok(occupied.w.conversation?.participants.some(p=>p.id==="mi"));
 installLifePlan(occupied.w,{decisions:[intent(occupied.n),{id:"lan",destination:"bakery",action:"socialize",goal:"聊天"}]},"mock",1000);advanceLife(occupied.w,1000);
 assert.equal(occupied.w.lastDecision.protectedWorkCount,0);assert.ok(!occupied.w.events.some(e=>e.completionOrigin==="modelWorkContinuity"));
 const {w,n}=setup();installLifePlan(w,{decisions:[{id:n.id,destination:"bakery",action:"work",goal:"继续烘焙"}]},"mock",1000);advanceLife(w,1000);
 assert.equal(w.lastDecision.protectedWorkCount,0);assert.ok(w.events.some(e=>e.eventType==="professionComplete"));assert.ok(!w.events.some(e=>e.completionOrigin==="modelWorkContinuity"));
});

test("AI replans keep a physical leisure conversation for its original two ticks, preserve actual four-line memory, then continue travel",()=>{
 const w=cafeFixture();w.npcs=w.npcs.slice(0,2);w.minute=12*60;
 const a=w.npcs[0],b=w.npcs[1];for(const n of w.npcs)Object.assign(n,{x:19,y:7,location:"cafe",action:"socialize",energy:80,satiety:80});
 advance(w,w.npcs.map(n=>({id:n.id,destination:"cafe",action:"socialize",goal:"午间聊天"})),"ai",[{id:a.id,text:"我想分享一本书。"}, {id:b.id,text:"好呀，请说。"}]);
 const session=w.conversation.id,expires=w.conversation.expiresTurn,decisions=[{id:a.id,destination:"plaza",action:"walk",goal:"逛广场",say:"我马上走"},{id:b.id,destination:"garden",action:"wander",goal:"去花园"}];
 installLifePlan(w,{decisions},"mock",1000);assert.equal(w.lifePlan.decisions[0].action,"wander");
 advanceLife(w,1000);assert.equal(w.conversation.id,session);assert.equal(w.conversation.dialogue.length,4);assert.equal(w.conversation.expiresTurn,expires);assert.equal(w.conversation.continuityProtectedTicks,1);
 assert.ok(w.npcs.every(n=>n.x===19&&n.y===7&&!n.destination));assert.equal(w.lastDecision.protectedConversation,true);
 advanceLife(w,8000);assert.equal(w.conversation,undefined);const e=socials(w)[0];assert.equal(e.closeReason,"话题聊完");assert.equal(e.continuityProtectedTicks,2);assert.equal(e.dialogue.length,4);assert.equal(e.source,"mixed");
 assert.ok(w.npcs.every(n=>n.memory.some(m=>m.eventId===e.id)));assert.ok(!w.events.some(e=>e.text.includes("我马上走")));
 advanceLife(w,15000);assert.equal(w.lastDecision.protectedConversation,false);assert.equal(a.destination,"plaza");assert.ok(b.location==="garden"||b.destination==="garden");
 assert.equal(a.arrivalAction,"wander");assert.equal(a.action,"walk");
 for(let i=0;i<5&&a.destination;i++)advanceLife(w,22000+i*7000);
 assert.equal(a.destination,undefined);assert.equal(a.location,"plaza");assert.equal(a.action,"wander");assert.ok(w.events.some(e=>e.eventType==="arrival"&&e.npcId==="bai"&&e.journeyOrigin==="ai"));
});
test("conversation priority never delays work, rest, hunger or a real trip, and legacy walk arrivals settle",()=>{
 function fixture(){const w=cafeFixture();w.npcs=w.npcs.slice(0,2);w.minute=12*60;for(const n of w.npcs)Object.assign(n,{x:19,y:7,location:"cafe",action:"socialize",energy:80,satiety:80});advance(w,w.npcs.map(n=>({id:n.id,destination:"cafe",action:"socialize",goal:"午间聊聊"})),"rule");return w;}
 for(const alter of [w=>w.minute=14*60,w=>w.npcs[0].energy=20,w=>w.npcs[0].satiety=30,w=>{w.npcs[0].destination="plaza";w.npcs[0].arrivalAction="wander";w.npcs[0].arrivalGoal="在途"}]){
  const w=fixture();alter(w);installLifePlan(w,{decisions:[{id:"bai",destination:"plaza",action:"wander",goal:"散步"},{id:"cheng",destination:"garden",action:"wander",goal:"散步"}]},"mock",1000);advanceLife(w,1000);
  assert.equal(w.lastDecision.protectedConversation,false);assert.ok(!w.events.some(e=>e.continuityProtectedTicks));
 }
 const w=fixture();installLifePlan(w,{decisions:[{id:"bai",destination:"library",action:"rest",goal:"回家休息"},{id:"cheng",destination:"garden",action:"wander",goal:"散步"}]},"mock",1000);advanceLife(w,1000);assert.equal(w.lastDecision.protectedConversation,false);
 const legacy=initialWorld(),n=legacy.npcs[0];legacy.npcs=[n];Object.assign(n,{x:10,y:7,destination:"plaza",arrivalAction:"walk",arrivalGoal:"旧模型走路",action:"walk",routeOrigin:"ai"});
 advance(legacy,rulesDecisions(legacy),"rule");assert.equal(n.location,"plaza");assert.equal(n.destination,undefined);assert.equal(n.action,"wander");
 const plan={id:n.id,destination:"plaza",action:"walk",goal:"在广场散步",next:{destination:"library",action:"walk",goal:"去图书馆走走"}};installLifePlan(legacy,{decisions:[plan]},"mock",1000);
 assert.equal(legacy.lifePlan.agendas[0].first.action,"wander");assert.equal(legacy.lifePlan.agendas[0].next.action,"wander");
});


test("nearby interaction context reflects actual held gifts, daily request, and recipient readiness without changing saves",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="qing"),id="orchard-envelope";
 movePlayer(w,{x:43,y:16});courierAction(w,{id,operation:"pickup"});
 w.player.inventory={moonflower:2,starberry:1,fruitBasket:1};
 movePlayer(w,{x:n.x,y:n.y});
 const before=JSON.stringify(w),v=quickResidentActions(w,n.id);
 assert.equal(JSON.stringify(w),before);assert.equal(v.gifts.find(g=>g.id==="moonflower").favorite,true);
 assert.equal(v.gifts.find(g=>g.id==="moonflower").gain,9);assert.equal(v.gifts.find(g=>g.id==="moonflower").held,2);
 assert.ok(!v.gifts.some(g=>g.id==="fruitBasket"));assert.equal(v.courier.ready,false);assert.match(v.courier.wait,/休息/);
 n.action="wander";assert.equal(quickResidentActions(w,n.id).courier.ready,true);
 courierAction(w,{id,operation:"deliver"});assert.equal(quickResidentActions(w,n.id).courier,null);
 n.relationships.player=99;economyAction(w,{operation:"gift",npc:n.id,item:"moonflower"});
 assert.equal(w.player.inventory.moonflower,1);assert.equal(quickResidentActions(w,n.id).gifts.find(g=>g.id==="moonflower").gain,0);
 movePlayer(w,{x:12,y:12});assert.deepEqual(quickResidentActions(w,n.id),{gifts:[],daily:null,courier:null});
 const d=dailyView(w),target=w.npcs.find(n=>n.id===d.npc);movePlayer(w,{x:target.x,y:target.y});
 assert.equal(quickResidentActions(w,target.id).daily.status,"available");
 dailyAction(w,{operation:"accept",day:d.day,id:d.id});assert.equal(quickResidentActions(w,target.id).daily.status,"accepted");
 w.player.inventory[d.item]=1;assert.equal(quickResidentActions(w,target.id).daily.held,1);
 dailyAction(w,{operation:"deliver",day:d.day,id:d.id});assert.equal(quickResidentActions(w,target.id).daily,null);
 assert.deepEqual(quickResidentActions(null,"qing"),{gifts:[],daily:null,courier:null});
});

test("second plot is a permanent paid personal expansion with independent crop timers and old-save compatibility",()=>{
 const w=initialWorld(),act=(operation,extra={})=>farmAction(w,{operation,...extra});
 assert.equal(farmPlotUnlocked(w,"first"),true);assert.equal(farmPlotUnlocked(w,"second"),false);
 assert.throws(()=>act("expand",{plot:"second"}),/前往|走到/);
 movePlayer(w,{x:34,y:18});act("plant",{item:"starberry"});
 const original=JSON.stringify(w.player.crop);
 assert.throws(()=>act("plant",{plot:"second",item:"sunroot"}),/开垦/);
 assert.throws(()=>act("expand",{plot:"first"}),/目标/);assert.throws(()=>act("expand",{plot:"__proto__"}),/无效/);
 const coins=w.player.coins;w.player.coins=11;assert.throws(()=>act("expand",{plot:"second"}),/不足/);w.player.coins=coins;
 assert.equal(farmPlotNear(w,"second"),true);act("expand",{plot:"second",cost:0});assert.equal(w.player.coins,14);
 assert.equal(JSON.stringify(w.player.crop),original);assert.throws(()=>act("expand",{plot:"second"}),/已开垦/);
 act("plant",{plot:"second",item:"sunroot"});assert.equal(w.player.coins,11);
 assert.equal(cropView(w).remaining,90);assert.equal(cropView(w,"second").remaining,60);
 for(let i=0;i<2;i++)advanceLife(w);
 assert.equal(cropView(w).stage,"growing");assert.equal(cropView(w,"second").stage,"ready");
 assert.throws(()=>act("harvest",{plot:"second",item:"starberry"}),/不同/);
 w.player.inventory.sunroot=19;assert.throws(()=>act("harvest",{plot:"second"}),/容量/);
 w.player.inventory.sunroot=0;act("harvest",{plot:"second"});assert.equal(w.player.inventory.sunroot,2);assert.equal(cropView(w,"second").stage,"empty");
 advanceLife(w);act("harvest");assert.equal(w.player.inventory.starberry,2);
 const restored=JSON.parse(JSON.stringify(w));assert.equal(farmPlotUnlocked(restored,"second"),true);assert.equal(cropView(restored,"second").stage,"empty");
});
test("public second plot expansion and harvest are atomic and do not disclose a player's crops",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:32,y:18});let req=body(a,"farm",{operation:"expand",plot:"second"});
 let rs=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;assert.equal(a.world.player.coins,18);assert.equal(farmPlotUnlocked(a.world,"second"),true);
 a=await act("owner",a,"farm",{operation:"plant",plot:"second",item:"sunroot"});
 b=(await call("/api/state?world=public","guest")).j;assert.equal(farmPlotUnlocked(b.world,"second"),false);assert.equal(cropView(b.world,"second").stage,"empty");assert.equal(b.world.player.coins,30);
 b=await act("guest",b,"move",{x:32,y:18});assert.equal((await call("/api/action","guest",body(b,"farm",{operation:"harvest",plot:"second"}))).status,400);
 for(let i=0;i<2;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();b=await act("guest",b,"ruleStep")}
 a=(await call("/api/state?world=public","owner")).j;assert.equal(cropView(a.world,"second").stage,"ready");req=body(a,"farm",{operation:"harvest",plot:"second"});
 rs=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;assert.equal(a.world.player.inventory.sunroot,2);assert.equal(b.world.player.inventory.sunroot,undefined);
 assert.ok(b.world.visitors.every(v=>!("crop2" in v)&&!("secondPlot" in v)));assert.ok(!b.world.events.some(e=>e.eventType==="farmExpanded"));
 const shared=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);assert.equal(shared.player,undefined);assert.ok(!shared.events.some(e=>e.eventType==="farmExpanded"));
 assert.equal(farmPlotUnlocked((await call("/api/state","owner")).j.world,"second"),false);
});

test("community cafe shelf takes a real loaf and feeds only a physically present eligible hungry resident, with balanced stock",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="lan"),other=w.npcs.find(n=>n.id==="bai"),day=Math.floor(w.minute/1440);
 movePlayer(w,{x:28,y:15});economyAction(w,{operation:"buy",item:"honeyBread"});economyAction(w,{operation:"buy",item:"honeyBread"});
 assert.throws(()=>cafePantryDonate(w,{day}),/走到/);movePlayer(w,{x:19,y:7});
 assert.throws(()=>cafePantryDonate(w,{day:day+1}),/日期/);
 const coins=w.player.coins,account=residentMarketView(n);cafePantryDonate(w,{day,quantity:1});
 const r=cafePantryView(w).record;assert.equal(w.player.inventory.honeyBread,1);assert.equal(cafePantryView(w).stock,1);
 assert.ok(npcLedgerView(w).days[0].balanced);assert.equal(npcLedgerView(w).now.bread,1);assert.equal(npcLedgerView(w).days[0].stats.breadDonated,1);
 Object.assign(n,{x:19,y:7,location:"cafe",action:"walk",destination:"cafe",satiety:22});
 Object.assign(other,{x:19,y:7,location:"cafe",action:"socialize",satiety:20,lastTravelerMealDay:day});
 cafePantryTick(w);assert.equal(cafePantryView(w).stock,1);
 delete n.destination;n.action="rest";cafePantryTick(w);assert.equal(cafePantryView(w).stock,1);
 n.action="socialize";cafePantryTick(w);
 const v=cafePantryView(w),e=w.events.find(e=>e.id===v.record.mealEventId);
 assert.equal(v.stock,0);assert.equal(n.satiety,62);assert.equal(n.lastTravelerMealDay,day);assert.equal(other.satiety,20);
 assert.equal(e.mealOrigin,"cafePantry");assert.deepEqual(e.evidenceIds,[r.eventId]);assert.equal(e.placeId,"cafe");
 assert.deepEqual(residentMarketView(n),account);assert.equal(w.player.coins,coins);assert.equal(n.relationships.player,0);
 assert.equal(npcLedgerView(w).now.bread,0);assert.equal(npcLedgerView(w).days[0].stats.pantryMealCount,1);assert.equal(npcLedgerView(w).days[0].stats.breadEaten,1);assert.ok(npcLedgerView(w).days[0].balanced);
 assert.match(ruleReply(w,n,"你饿不饿").reply,/爱心餐架/);assert.equal(ruleReply(w,n,"你饿不饿").evidenceIds[0],e.id);
 assert.equal(navigationFixture().lifeEventSite(e).placeId,"cafe");
 cafePantryTick(w);assert.equal(n.satiety,62);assert.throws(()=>cafePantryDonate(w,{day}),/今日/);
 w.minute+=1440;assert.equal(cafePantryView(w).eligible,true);
});
test("public pantry contributions use dual CAS; shared meal evidence is anonymous and receipts stay private",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 for(const uid of ["owner","guest"]){let s=uid==="owner"?a:b;s=await act(uid,s,"move",{x:28,y:15});s=await act(uid,s,"economy",{operation:"buy",item:"honeyBread"});s=await act(uid,s,"move",{x:19,y:7});if(uid==="owner")a=s;else b=s}
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 const rs=await Promise.all([call("/api/action","owner",body(a,"cafePantryDonate",{day:0})),call("/api/action","guest",body(b,"cafePantryDonate",{day:0}))]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 const winner=rs[0].status===200?"owner":"guest",loser=winner==="owner"?"guest":"owner";
 const own=(await call("/api/state?world=public",winner)).j,other=(await call("/api/state?world=public",loser)).j;
 assert.equal(cafePantryView(own.world).stock,1);assert.equal(cafePantryView(other.world).stock,1);assert.ok(cafePantryView(own.world).personal);assert.equal(cafePantryView(other.world).personal,null);
 assert.equal(own.world.player.inventory.honeyBread,undefined);assert.equal(other.world.player.inventory.honeyBread,1);assert.ok(!other.world.events.some(e=>e.eventType==="cafePantryReceipt"));
 const row=await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first(),state=JSON.parse(row.state_json);assert.ok(!JSON.stringify(state.cafePantry).includes(winner));assert.equal(state.player,undefined);
 const n=state.npcs.find(n=>n.id==="lan");Object.assign(n,{x:19,y:7,location:"cafe",action:"socialize",satiety:15});
 delete n.destination;cafePantryTick(state);assert.equal(cafePantryView(state).stock,0);assert.equal(n.satiety,55);assert.ok(npcLedgerView(state).days[0].balanced);
 assert.equal(cafePantryView((await call("/api/state",winner)).j.world).stock,0);
});

test("minimap free-camera views clamp at town boundaries and preserve exact viewport geometry without changing actors",()=>{
 const nav=navigationFixture(),w=initialWorld(),saved=JSON.stringify(w),ww=1920,wh=1152,cw=768,ch=608,mw=240,mh=144;
 const edge=nav.minimapTarget(1,1,ww,wh);assert.equal(edge.x,1919);assert.equal(edge.y,1151);
 const corner=nav.surveyCamera(edge,1.35,ww,wh,cw,ch);
 assert.ok(Math.abs(corner.x+cw/corner.scale-ww)<1e-9);assert.ok(Math.abs(corner.y+ch/corner.scale-wh)<1e-9);
 const vr=nav.minimapViewport(corner,ww,wh,cw,ch,mw,mh);assert.ok(Math.abs(vr.x+vr.w-mw)<1e-9);assert.ok(Math.abs(vr.y+vr.h-mh)<1e-9);
 const left=nav.surveyCamera(nav.minimapTarget(-.2,-.5,ww,wh),.65,ww,wh,cw,ch);assert.equal(left.x,0);assert.equal(left.y,0);
 const center=nav.surveyCamera(nav.minimapTarget(.5,.5,ww,wh),1.7,ww,wh,cw,ch);assert.ok(Math.abs(center.x+cw/center.scale/2-960)<1e-9);assert.ok(Math.abs(center.y+ch/center.scale/2-576)<1e-9);
 const overview=nav.minimapViewport({x:0,y:0,scale:.4,ox:0,oy:73.6},ww,wh,cw,ch,mw,mh);assert.equal(overview.x,0);assert.equal(overview.y,0);assert.equal(overview.w,mw);assert.equal(overview.h,mh);
 assert.equal(nav.surveyZoomStep(.4,1),.65);assert.equal(nav.surveyZoomStep(.4,-1),null);assert.equal(nav.surveyZoomStep(1.7,1),null);assert.equal(nav.surveyZoomStep(1,-1),.65);assert.equal(nav.surveyZoomStep(1,1),1.35);assert.equal(nav.surveyZoomStep(.85,-1),.65);assert.equal(nav.minimapTarget(NaN,0,ww,wh),null);assert.equal(JSON.stringify(w),saved);
});

test("resident job props are gated by actual occupied profession station, visual arrival and no active conversation",()=>{
 const w=initialWorld(),v=n=>({x:n.x*32+16,y:n.y*32+16,pose:{moving:false}});
 const cases={bai:[5,7,"library","read"],cheng:[19,7,"cafe","work"],lan:[28,15,"bakery","work"],mi:[28,15,"bakery","work"],shi:[36,8,"workshop","work"],qing:[36,18,"orchard","work"],xi:[17,25,"harbor","work"],ye:[32,28,"observatory","work"],hui:[44,8,"atelier","work"],post:[12,10,"plaza","work"]};
 for(const n of w.npcs){const [x,y,location,action]=cases[n.id];Object.assign(n,{x,y,location,action});assert.equal(residentActivityVisual(w,n,v(n)).kind,n.id);assert.equal(residentActivityVisual(w,n,v(n)).professional,true)}
 const mi=w.npcs.find(n=>n.id==="mi"),p=v(mi),before=JSON.stringify(w);assert.equal(residentActivityVisual(w,mi,p).label,"面包房烘焙");assert.equal(JSON.stringify(w),before);
 assert.equal(residentActivityVisual(w,mi,{...p,x:p.x-5}),null);assert.equal(residentActivityVisual(w,mi,{...p,pose:{moving:true}}),null);
 mi.destination="bakery";assert.equal(residentActivityVisual(w,mi,p),null);delete mi.destination;
 mi.recovery={place:"bakery"};assert.equal(residentActivityVisual(w,mi,p),null);delete mi.recovery;
 w.conversation={participants:[{id:"mi"},{id:"lan"}]};assert.equal(residentActivityVisual(w,mi,p),null);delete w.conversation;
 mi.action="wander";assert.equal(residentActivityVisual(w,mi,p),null);mi.action="work";mi.x--;assert.equal(residentActivityVisual(w,mi,v(mi)),null);
 mi.action="read";Object.assign(mi,{x:18,y:15,location:"garden"});assert.deepEqual(residentActivityVisual(w,mi,v(mi)),{kind:"bai",label:"安静阅读",icon:"📖",professional:false});
 assert.equal(residentActivityVisual(w,{id:"remote-x",x:18,y:15,location:"garden",action:"read"},v(mi)),null);
 assert.equal(residentActivityFrame(0),0);assert.equal(residentActivityFrame(350),1);assert.equal(residentActivityFrame(700),0);assert.equal(residentActivityFrame(350,0,true),0);
});

test("public basket conserves items, isolates receipts and atomically rejects competing claims, with no coin or AI gain",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 let a=await state("giver"),b=await state("receiver"),c=await state("third");
 const req=(s,operation,item="honeyBread")=>body(s,"travelerBasket",{day:Math.floor(s.world.minute/1440),operation,item,quantity:1});
 assert.equal((await call("/api/action","giver",req(a,"deposit"))).status,400);
 a=await act("giver",a,"move",{x:28,y:15});a=await act("giver",a,"economy",{operation:"buy",item:"honeyBread"});a=await act("giver",a,"economy",{operation:"buy",item:"honeyBread"});
 a=await act("giver",a,"move",{x:14,y:10});
 assert.equal((await call("/api/action","giver",req(a,"deposit","fruitBasket"))).status,400);
 const rr=await Promise.all([call("/api/action","giver",req(a,"deposit")),call("/api/action","giver",req(a,"deposit"))]);assert.deepEqual(rr.map(r=>r.status).sort(),[200,409]);
 a=await state("giver");assert.equal(a.world.player.inventory.honeyBread,1);assert.equal(a.world.player.coins,24);assert.equal(travelerBasketView(a.world).stock.honeyBread,1);assert.ok(travelerBasketView(a.world).deposit);
 assert.equal((await call("/api/action","giver",req(a,"deposit"))).status,400);
 b=await state("receiver");c=await state("third");assert.equal(travelerBasketView(b.world).stock.honeyBread,1);assert.equal(travelerBasketView(b.world).deposit,null);
 b=await act("receiver",b,"move",{x:14,y:10});c=await act("third",c,"move",{x:14,y:10});
 b=await state("receiver");c=await state("third");
 const claims=await Promise.all([call("/api/action","receiver",req(b,"take")),call("/api/action","third",req(c,"take"))]);assert.deepEqual(claims.map(r=>r.status).sort(),[200,409]);
 const winner=claims[0].status===200?"receiver":"third",loser=winner==="receiver"?"third":"receiver";
 b=await state(winner);c=await state(loser);a=await state("giver");
 assert.equal(b.world.player.inventory.honeyBread,1);assert.equal(c.world.player.inventory.honeyBread,undefined);assert.equal(b.world.player.coins,30);assert.equal(travelerBasketView(b.world).total,0);assert.ok(travelerBasketView(b.world).take);
 assert.equal(travelerBasketView(c.world).take,null);assert.equal(travelerBasketView(a.world).take,null);
 assert.equal((await call("/api/action",winner,req(b,"take"))).status,400);assert.ok(!a.world.events.some(e=>e.eventType==="travelerBasketReceipt"&&e.operation==="take"));
 assert.equal(a.world.events.filter(e=>e.eventType==="travelerBasketTransfer").length,2);assert.equal(b.model.globalUsed,0);
 const raw=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);assert.equal(raw.player,undefined);assert.deepEqual(raw.travelerBasket,{starberry:0,sunroot:0,honeyBread:0,pineMint:0,rainMushroom:0,silverfish:0,moonbass:0,raincarp:0,stareel:0,summerGlow:0});
 assert.ok(!raw.events.some(e=>e.eventType==="travelerBasketReceipt"));assert.ok(!JSON.stringify(raw.events.filter(e=>e.eventType==="travelerBasketTransfer")).includes(winner));
 const privateState=(await call("/api/state",winner)).j;assert.equal(travelerBasketView(privateState.world).total,0);assert.equal(privateState.world.player.inventory.honeyBread,undefined);
 assert.equal((await call("/api/action",winner,{revision:privateState.revision,type:"travelerBasket",day:0,operation:"take",item:"honeyBread"})).status,400);
});
test("basket daily caps reset without clearing real shared stock and full bags never lose items",()=>{
 const shared=initialWorld();delete shared.player;const a={...initialWorld()};a.player.publicId="test-player";a.player.inventory={starberry:2,sunroot:20};a.player.x=14;a.player.y=10;
 const op=(operation,item,day=Math.floor(shared.minute/1440))=>travelerBasketAction(a,{operation,item,day},shared);
 op("deposit","starberry");assert.equal(a.player.inventory.starberry,1);assert.throws(()=>op("deposit","sunroot"),/今日/);
 shared.minute+=1440;a.minute=shared.minute;assert.equal(travelerBasketView({...shared,player:a.player}).stock.starberry,1);
 op("deposit","starberry");assert.equal(shared.travelerBasket.starberry,2);shared.minute+=1440;a.minute=shared.minute;
 a.player.inventory.starberry=1;assert.throws(()=>op("deposit","starberry"),/已满/);shared.travelerBasket.sunroot=1;
 assert.throws(()=>op("take","sunroot"),/容量/);assert.equal(shared.travelerBasket.sunroot,1);
 op("take","starberry");assert.equal(a.player.inventory.starberry,2);assert.equal(shared.travelerBasket.starberry,1);
});

test("spontaneous rule conversations share only same-day completed work, retaining original evidence and unchanged schedules",()=>{
 const w=initialWorld(),seen=new Map(),pairs=new Set(),counts={};let seq=0,work=0;
 for(let i=0;i<48*28;i++){
  advanceLife(w,1000+i*7000);
  for(const e of w.events.filter(e=>e.id>seq)){
   seen.set(e.id,e);const kind=e.eventType||e.kind;counts[kind]=(counts[kind]||0)+1;
   if(!e.workExchange)continue;
   work++;assert.equal(e.kind,"social");assert.equal(e.source,"rule");assert.equal(e.dialogue.length,4);
   const day=e.workExchange.day,ids=[...new Set(e.dialogue.map(l=>l.id))].sort(),key=day+":"+ids.join("|");
   assert.ok(!pairs.has(key));pairs.add(key);assert.match(e.topicLabel,/今日工作/);assert.ok(!e.meetingEventId&&!e.meetingOrigin&&!e.fairExchange);
   const actual=e.evidenceIds.map(id=>seen.get(id)).filter(r=>r?.eventType==="professionComplete");
   assert.ok(actual.length>=1&&actual.length<=2);
   for(const r of actual){assert.ok(ids.includes(r.npcId));assert.equal(r.professionDay,day);assert.equal(r.minutes,60);assert.ok(r.at<=e.openedAt);assert.ok(e.evidenceSnapshots.some(s=>s.eventId===r.id&&s.at===r.at));}
   for(const id of ids){const n=w.npcs.find(n=>n.id===id),m=n.memory.find(m=>m.eventId===e.id);assert.ok(m?.evidenceIds.some(id=>actual.some(r=>r.id===id)));}
  }
  seq=w.seq;
 }
 assert.ok(work>=40);assert.deepEqual([counts.professionComplete,counts.npcTrade,counts.homeMeal,counts.social,counts.residentFairVisited],[264,116,251,281,11]);
});
test("work conversation refuses uncompleted, mismatched, previous-day and private evidence; keeps regular dialogue",()=>{
 const make=()=>{const w=initialWorld(),a=w.npcs.find(n=>n.id==="bai"),b=w.npcs.find(n=>n.id==="cheng");
  for(const n of [a,b]){Object.assign(n,{x:12,y:12,location:"plaza",action:"socialize",energy:90});}
  w.conversation={id:"social-work-test",participants:[a,b].map(n=>({id:n.id,name:n.name})),topic:{key:"daily",label:"聊聊今天的生活",evidenceIds:[]},phase:"participating",openedTurn:0,openedAt:w.minute,expiresTurn:2,location:"plaza",locationLabel:"星灯广场",dialogue:[a,b].map(n=>({id:n.id,name:n.name,text:"你好",source:"rule",at:w.minute}))};
  const e={id:2,eventType:"professionComplete",npcId:a.id,placeId:"library",professionDay:0,at:450,minutes:60,kind:"profession",text:"实际研读故事集"};w.events.push(e);w.seq=2;a.professionDay={day:0,minutes:60,eventId:2,completedAt:450};
  const plans=w.npcs.map(n=>({id:n.id,destination:n.location,action:"socialize",goal:"聊天"}));return {w,a,b,e,plans};};
 for(const change of [f=>f.a.professionDay.minutes=30,f=>f.e.npcId="qing",f=>f.e.professionDay=-1,f=>{f.e.id=1000000001;f.a.professionDay.eventId=f.e.id},f=>f.e.at=510,f=>f.w.conversation.dialogue[0].source="ai",f=>f.w.conversation.meetingEventId=1]){
  const f=make();change(f);advance(f.w,f.plans,"rule");assert.equal(f.w.conversation?.workExchange,undefined);assert.ok(!f.w.events.some(e=>e.workExchange));
 }
 const f=make();advance(f.w,f.plans,"rule");assert.equal(f.w.conversation?.workExchange?.day,0);assert.deepEqual(f.w.conversation.topic.evidenceIds,[2]);assert.match(f.w.conversation.dialogue[2].text,/研读故事集/);
});

test("herb fish stew combines a real catch and seasonal herb at an authorized kitchen, retains discovery and feeds one hungry resident",()=>{
 const w=initialWorld(),craft=()=>economyAction(w,{operation:"craft",recipe:"herbFishStew"});
 movePlayer(w,{x:56,y:12});gatherAction(w,{node:"mint"});assert.equal(w.player.inventory.pineMint,1);assert.throws(craft,/柜台/);
 movePlayer(w,{x:17,y:25});fishAction(w,{operation:"cast",spot:"harbor",item:"moonbass"});advanceLife(w,1000);advanceLife(w,8000);fishAction(w,{operation:"reel",spot:"harbor"});assert.equal(w.player.inventory.moonbass,1);
 movePlayer(w,{x:19,y:7});craft();assert.deepEqual(w.player.inventory,{herbFishStew:1});assert.equal(w.player.coins,30);assert.throws(craft,/缺少/);
 assert.equal(collectionView(w).badges.find(b=>b.id==="herbFish").earned,true);
 const n=w.npcs[0];Object.assign(n,{x:19,y:7,location:"cafe",destination:null,recovery:null,action:"socialize",satiety:90});assert.throws(()=>shareMealAction(w,{npc:n.id,item:"herbFishStew"}),/不需要/);
 n.satiety=10;assert.equal(mealNeedsBoard(w).held,1);assert.equal(shareMealView(w,n,"herbFishStew").gain,75);shareMealAction(w,{npc:n.id,item:"herbFishStew"});assert.equal(n.satiety,85);assert.equal(n.lastMeal.itemId,"herbFishStew");assert.equal(w.player.inventory.herbFishStew,undefined);assert.ok(collectionView(w).entries.find(e=>e.id==="herbFishStew").count===1);
 const meal=w.events.find(e=>e.eventType==="travelerMeal");assert.equal(meal.satietyGained,75);assert.match(ruleReply(w,n,"你饿吗").reply,/月湾香草鱼煲/);assert.deepEqual(ruleReply(w,n,"你饿吗").evidenceIds,[meal.id]);
 n.satiety=5;w.player.inventory.honeyBread=1;assert.throws(()=>shareMealAction(w,{npc:n.id,item:"honeyBread"}),/今日已/);
});

test("public herb fish stew recipe is private and competing meal types share the same atomic daily slot",async()=>{
 const {db,call}=cadenceFixture(),ids=["owner","guest"];for(const id of ids)await call("/api/state?world=public",id);
 const state=async id=>(await call("/api/state?world=public",id)).j;
 const body=(s,type,x)=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...x});
 await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',19,'$.player.y',7,'$.player.inventory.moonbass',1,'$.player.inventory.pineMint',1) WHERE user_id='owner'").bind().run();
 let a=await state("owner"),request=body(a,"economy",{operation:"craft",recipe:"herbFishStew"});const recipes=await Promise.all([call("/api/action","owner",request),call("/api/action","owner",request)]);
 assert.deepEqual(recipes.map(r=>r.status).sort(),[200,409]);a=await state("owner");assert.deepEqual(a.world.player.inventory,{herbFishStew:1});assert.equal((await state("guest")).world.player.inventory.herbFishStew,undefined);
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.npcs[0].satiety',10) WHERE id=1").bind().run();
 for(const id of ids)await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',5,'$.player.y',7) WHERE user_id=?").bind(id).run();
 await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.inventory.honeyBread',1) WHERE user_id='guest'").bind().run();
 const states=await Promise.all(ids.map(state)),items=["herbFishStew","honeyBread"],results=await Promise.all(ids.map((id,i)=>call("/api/action",id,body(states[i],"shareMeal",{npc:"bai",item:items[i]}))));
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);const winner=results[0].status===200?0:1,loser=1-winner,views=await Promise.all(ids.map(state));
 assert.equal(views[winner].world.npcs[0].satiety,winner===0?85:50);assert.equal(views[winner].world.player.inventory[items[winner]],undefined);assert.equal(views[loser].world.player.inventory[items[loser]],1);assert.equal(views[loser].world.events.filter(e=>e.eventType==="mealContribution").length,0);assert.equal(views[winner].model.globalUsed,0);
});

test("cafe meal shelf stores actual prepared meals, consumes across day boundary once, and reconciles cooked stock separately from bread",()=>{
 const w=initialWorld(),day=Math.floor(w.minute/1440),n=w.npcs.find(n=>n.id==="lan");movePlayer(w,{x:19,y:7});
 w.player.inventory={herbFishStew:1,moonbass:1,honeyBread:1};
 assert.throws(()=>cafePantryDonate(w,{day,item:"moonbass"}),/无效餐食/);
 assert.throws(()=>cafePantryDonate(w,{day,item:"riverSoup"}),/背包需要/);
 cafePantryDonate(w,{day,item:"herbFishStew"});let view=cafePantryView(w),stockId=view.record.eventId;
 assert.equal(view.record.itemId,"herbFishStew");assert.equal(view.stock,1);assert.equal(view.breadStock,0);assert.equal(view.cookedStock,1);assert.equal(w.player.inventory.herbFishStew,undefined);assert.equal(view.personal.itemId,"herbFishStew");
 assert.equal(npcLedgerView(w).now.bread,0);let d=npcLedgerView(w).days[0];assert.equal(d.stats.pantryCookedDonated,1);assert.equal(d.stats.breadDonated,0);assert.equal(d.cookedEnd,1);assert.ok(d.balanced);
 assert.throws(()=>cafePantryDonate(w,{day,item:"honeyBread"}),/餐架已有/);
 w.minute+=1440;assert.throws(()=>cafePantryDonate(w,{day:1,item:"honeyBread"}),/餐架已有/);
 Object.assign(n,{x:19,y:7,location:"cafe",action:"socialize",satiety:12,lastTravelerMealDay:1});delete n.destination;cafePantryTick(w);assert.equal(cafePantryView(w).stock,1);
 delete n.lastTravelerMealDay;cafePantryTick(w);view=cafePantryView(w);assert.equal(view.stock,0);assert.equal(n.satiety,87);assert.equal(n.lastMeal.itemId,"herbFishStew");assert.equal(n.lastTravelerMealDay,1);assert.equal(n.relationships.player,0);
 const meal=w.events.find(e=>e.id===view.record.mealEventId);assert.deepEqual(meal.evidenceIds,[stockId]);assert.equal(meal.itemId,"herbFishStew");assert.equal(meal.satietyGained,75);
 const ds=npcLedgerView(w).days;assert.equal(ds[0].cookedStart,1);assert.equal(ds[0].cookedEnd,0);assert.equal(ds[0].stats.pantryCookedEaten,1);assert.equal(ds[0].stats.breadEaten,0);assert.equal(ds[0].stats.pantryMealCount,1);assert.ok(ds.every(d=>d.balanced));
 assert.match(ruleReply(w,n,"你饿吗").reply,/爱心餐架.*月湾香草鱼煲/);
 cafePantryTick(w);assert.equal(n.satiety,87);assert.equal(w.player.inventory.honeyBread,1);
 const legacy=initialWorld();legacy.cafePantry={day:0,at:480,eventId:1};assert.equal(cafePantryView(legacy).record.itemId,"honeyBread");assert.equal(npcLedgerView(legacy).now.bread,1);
});

test("public mixed pantry contributions compete for one slot, preserve actual selected meal and isolate receipts",async()=>{
 const {db,call}=cadenceFixture(),ids=["owner","guest"];for(const id of ids)await call("/api/state?world=public",id);
 const items=["herbFishStew","riverSoup"],state=async id=>(await call("/api/state?world=public",id)).j;
 for(const [i,id] of ids.entries())await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',19,'$.player.y',7,?,1) WHERE user_id=?").bind("$.player.inventory."+items[i],id).run();
 const states=await Promise.all(ids.map(state)),r=await Promise.all(ids.map((id,i)=>call("/api/action",id,{type:"cafePantryDonate",world:"public",day:0,item:items[i],revision:states[i].revision,playerRevision:states[i].playerRevision})));
 assert.deepEqual(r.map(q=>q.status).sort(),[200,409]);const winner=r[0].status===200?0:1,loser=1-winner,views=await Promise.all(ids.map(state));
 assert.equal(cafePantryView(views[0].world).record.itemId,items[winner]);assert.equal(cafePantryView(views[1].world).record.itemId,items[winner]);assert.equal(views[winner].world.player.inventory[items[winner]],undefined);assert.equal(views[loser].world.player.inventory[items[loser]],1);assert.equal(cafePantryView(views[loser].world).personal,null);assert.equal(views[loser].model.globalUsed,0);
 assert.ok(npcLedgerView(views[0].world).days[0].balanced);assert.equal(npcLedgerView(views[0].world).now.bread,0);
});

test("profession witness journal records only actual nearby occupied work stations, not a plan or career completion",()=>{
 const w=initialWorld(),mi=w.npcs.find(n=>n.id==="mi"),post=w.npcs.find(n=>n.id==="post"),v=()=>professionWitnessView(w),act=npc=>professionWitnessAction(w,{npc});
 assert.equal(v().total,10);assert.equal(v().count,0);assert.throws(()=>act("custom"),/未知/);
 // Natural first tick: Mi has arrived and is kneading, not yet credited for 60 minutes.
 advanceLife(w,1000);assert.equal(v().entries.find(r=>r.id==="mi").active,true);
 assert.throws(()=>act("mi"),/3格/);movePlayer(w,{x:28,y:15});
 mi.destination="market";assert.throws(()=>act("mi"),/尚未/);delete mi.destination;
 mi.recovery={eventId:1};assert.throws(()=>act("mi"),/尚未/);delete mi.recovery;
 const before=w.conversation;w.conversation={participants:[{id:"mi"}]};assert.throws(()=>act("mi"),/尚未/);w.conversation=before;
 const n=structuredClone(mi),coins=w.player.coins;act("mi");const r=v().records[0],e=w.events.at(-1);
 assert.equal(r.placeId,"bakery");assert.equal(r.minutes,0);assert.equal(r.eventId,e.id);assert.equal(e.eventType,"professionWitnessed");assert.equal(e.professionMinutes,0);assert.deepEqual(mi,n);assert.equal(w.player.coins,coins);assert.equal(navigationFixture().lifeEventSite(e).placeId,"bakery");
 assert.throws(()=>act("mi"),/已收录/);assert.equal(v().count,1);
 // Postal observations require an actual route station, not only work action.
 Object.assign(post,{location:"market",x:29,y:8,action:"work"});delete post.destination;assert.throws(()=>act("post"),/尚未/);
 Object.assign(post,{location:"plaza",x:12,y:10,action:"work"});movePlayer(w,{x:12,y:12});if(w.conversation?.participants.some(p=>p.id==="post"))delete w.conversation;act("post");assert.equal(v().count,2);assert.equal(v().records[1].placeId,"plaza");
 const reloaded=JSON.parse(JSON.stringify(w));assert.equal(professionWitnessView(reloaded).count,2);reloaded.player.professionWitness[1].x=3;assert.equal(professionWitnessView(reloaded).count,1);
});
test("public career witness validates current shared revision and keeps receipt in the individual save",async()=>{
 const {db,call}=cadenceFixture(),ids=["owner","guest"];for(const id of ids)await call("/api/state?world=public",id);
 const state=async id=>(await call("/api/state?world=public",id)).j,body=s=>({world:"public",type:"professionWitness",npc:"mi",revision:s.revision,playerRevision:s.playerRevision});
 for(const id of ids)await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',28,'$.player.y',15) WHERE user_id=?").bind(id).run();
 let a=await state("owner");
 assert.equal((await call("/api/action","owner",body(a))).status,400);
 const row=await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first(),w=JSON.parse(row.state_json);advanceLife(w,1000);
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1").bind(JSON.stringify(w)).run();
 assert.equal((await call("/api/action","owner",body(a))).status,409);
 a=await state("owner");const request=body(a),r=await Promise.all([call("/api/action","owner",request),call("/api/action","owner",request)]);assert.deepEqual(r.map(x=>x.status).sort(),[200,409]);
 const own=await state("owner"),b=await state("guest");assert.equal(professionWitnessView(own.world).count,1);assert.equal(professionWitnessView(b.world).count,0);
 assert.ok(own.world.events.some(e=>e.eventType==="professionWitnessed"&&e.id>=1000000000));assert.ok(!b.world.events.some(e=>e.eventType==="professionWitnessed"));assert.equal(own.revision,a.revision);assert.equal(own.world.player.coins,30);assert.equal(own.model.globalUsed,0);
});

// The journal must refresh the proximity button when a visible walking animation ends.
test("career witness panel is refreshed on actual client arrival",()=>{const src=readFileSync("src/client.js","utf8"),start=src.indexOf("if(walking!==wasWalking)"),end=src.indexOf("\n",start);assert.match(src.slice(start,end),/"witness".*includes\(tab\)\)renderPanel\(\)/);});

test("reunions recall exact shared previous conversation after log rotation, without altering natural simulation metrics",()=>{
 const w=initialWorld(),seen=new Map(),lastByPair=new Map();let seq=0,count=0,rotated=0,stats={};
 for(let i=0;i<48*28;i++){
  advanceLife(w,1000+i*7000);
  for(const e of w.events.filter(e=>e.id>seq)){
   seen.set(e.id,e);const kind=e.eventType||e.kind;stats[kind]=(stats[kind]||0)+1;
   if(!e.reunionExchange)continue;
   count++;const prior=seen.get(e.reunionExchange.priorEventId),ids=[...new Set(e.dialogue.map(l=>l.id))].sort(),key=ids.join("|"),last=lastByPair.get(key);
   assert.ok(prior&&!prior.reunionExchange);assert.deepEqual([...new Set(prior.dialogue.map(l=>l.id))].sort(),ids);assert.equal(prior.dialogue.length,4);
   assert.ok(Math.floor(prior.at/1440)<e.reunionExchange.day&&e.at-prior.at<=7*1440+30);
   if(last){assert.ok(e.reunionExchange.day-last.day>=2);assert.ok(prior.id>last.id);}
   lastByPair.set(key,{day:e.reunionExchange.day,id:prior.id});
   assert.equal(e.dialogue.length,4);assert.equal(e.source,"rule");assert.match(e.topicLabel,/上次相遇/);assert.equal(e.evidenceIds[0],prior.id);assert.equal(e.evidenceSnapshots[0].eventId,prior.id);
   assert.ok(!e.workExchange&&!e.fairExchange&&!e.meetingEventId);if(!w.events.some(r=>r.id===prior.id))rotated++;
   for(const id of ids){const m=w.npcs.find(n=>n.id===id).memory.find(m=>m.eventId===e.id);assert.equal(m.evidenceSnapshots[0].eventId,prior.id);assert.equal(m.sharedConversation,undefined);}
  }
  seq=w.seq;
 }
 assert.ok(count>=6&&rotated>=6);assert.deepEqual([stats.professionComplete,stats.npcTrade,stats.homeMeal,stats.social,stats.residentFairVisited],[264,116,251,281,11]);
});
test("reunion refuses private, mismatched, current-day, recursive or one-sided memories and protects model/weather sessions",()=>{
 const make=()=>{const w=initialWorld(),a=w.npcs.find(n=>n.id==="bai"),b=w.npcs.find(n=>n.id==="cheng");w.minute=1440+720;w.turn=56;w.seq=100;
  for(const n of [a,b])Object.assign(n,{x:12,y:10,location:"plaza",action:"socialize",energy:95});
  const prior={id:20,at:600,openedAt:540,kind:"social",location:"library",topicLabel:"聊聊月影图书馆",sessionId:"social-2-bai|cheng",dialogue:[a,b,a,b].map(n=>({id:n.id,name:n.name,text:"真实发言",source:"rule",at:560})),text:"一段真实的双向会话"};
  for(const n of [a,b])remember(n,prior);
  w.conversation={id:"social-56-bai|cheng",participants:[a,b].map(n=>({id:n.id,name:n.name})),topic:{key:"daily",label:"聊聊今天的生活",evidenceIds:[]},phase:"participating",openedTurn:56,openedAt:w.minute,expiresTurn:58,location:"plaza",locationLabel:"星灯广场",dialogue:[a,b].map(n=>({id:n.id,name:n.name,text:"你好",source:"rule",at:w.minute}))};
  const plans=w.npcs.map(n=>({id:n.id,destination:n.location,action:"socialize",goal:"聊天"}));return {w,a,b,plans};};
 for(const change of [
  f=>f.b.memory=f.b.memory.filter(m=>m.eventId!==20),
  f=>f.b.memory.find(m=>m.eventId===20).sourceSnapshot.text="不一致",
  f=>{for(const n of [f.a,f.b]){const m=n.memory.find(m=>m.eventId===20);m.eventId=1000000001;m.sourceSnapshot.eventId=m.eventId}},
  f=>{for(const n of [f.a,f.b]){const m=n.memory.find(m=>m.eventId===20);m.at=1440+600;m.sourceSnapshot.at=m.at}},
  f=>{for(const n of [f.a,f.b])delete n.memory.find(m=>m.eventId===20).sharedConversation},
  f=>f.w.conversation.dialogue[0].source="ai",
  f=>f.w.conversation.topic.weather="rain",
  f=>f.w.conversation.meetingEventId=5,
  f=>f.w.socialHistory={"bai|cheng":{reunionDay:0,reunionEventId:20}}
 ]){const f=make();change(f);advance(f.w,f.plans,"rule");assert.equal(f.w.conversation?.reunionExchange,undefined);}
 const f=make();advance(f.w,f.plans,"rule");assert.equal(f.w.conversation.reunionExchange.snapshot.eventId,20);assert.match(f.w.conversation.dialogue[2].text,/第1天.*月影图书馆/);assert.deepEqual(f.w.conversation.topic.evidenceIds,[20]);
});

test("live scenic pair requires explicit consent from two distinct nearby travelers and exposes no participant list",async()=>{
 const {db,call}=cadenceFixture(),ids=["owner","guest","other"],state=async id=>(await call("/api/state?world=public",id)).j;
 for(const id of ids)await state(id);
 const send=async(id,s,operation,extra={})=>call("/api/action",id,{world:"public",type:"scenicPair",day:s.world.scenicPair.day,playerRevision:s.playerRevision,operation,token:s.world.scenicPair.token,...extra});
 const move=async(id,x,y)=>{const s=await state(id);const r=await call("/api/action",id,{world:"public",type:"move",playerRevision:s.playerRevision,x,y});assert.equal(r.status,200);return r.j};
 let a=await state("owner");assert.equal(a.world.scenicPair.placeId,"pond");assert.equal((await send("owner",a,"start")).status,400);
 a=await move("owner",12,16);let r=await send("owner",a,"start");assert.equal(r.status,200);a=r.j;assert.equal(a.world.scenicPair.count,1);assert.equal(a.world.scenicPair.waitingMine,true);assert.equal(a.world.scenicPairRecord,undefined);
 assert.equal((await send("owner",a,"confirm")).status,409);
 let b=await state("guest");assert.equal(b.world.scenicPair.waitingMine,false);assert.equal((await send("guest",b,"confirm")).status,400);assert.equal((await send("guest",b,"cancel")).status,409);
 // Even near the scenic point, a guest must be physically near the registrant.
 a=await move("owner",9,16);b=await move("guest",15,16);assert.equal((await send("guest",b,"confirm")).status,400);
 a=await move("owner",12,16);b=await move("guest",12,17);const c=await move("other",12,17);
 assert.equal((await send("guest",b,"confirm",{token:"wrong"})).status,409);
 await db.prepare("UPDATE public_players SET active_at_ms=? WHERE user_id='owner'").bind(Date.now()-60000).run();b=await state("guest");assert.equal((await send("guest",b,"confirm")).status,409);
 a=await state("owner");b=await state("guest");const c2=await state("other");
 const both=await Promise.all([send("guest",b,"confirm"),send("other",c2,"confirm")]);assert.ok(both.some(x=>x.status===200));assert.ok(both.every(x=>[200,400,409].includes(x.status)));assert.equal(both.filter(x=>x.status===200).length,1);
 const views=await Promise.all(ids.map(state));for(const s of views){assert.equal(s.world.scenicPair.count,2);assert.equal(s.world.scenicPairRecord,undefined);assert.equal(s.world.scenicPair.token,undefined);assert.equal(s.world.events.filter(e=>e.eventType==="scenicPairCompleted").length,1);assert.equal(s.world.player.coins,30);assert.equal(s.model.globalUsed,0);}
 assert.equal(views.filter(s=>s.world.scenicPair.joined).length,2);assert.equal(views[0].world.scenicPair.joined,true);
 const e=views[0].world.events.find(e=>e.eventType==="scenicPairCompleted");assert.equal(e.participantsCount,2);assert.equal(e.participants,undefined);assert.equal(navigationFixture().lifeEventSite(e).placeId,"pond");assert.ok(!JSON.stringify(e).includes(a.world.player.publicId));
 const privateWorld=(await call("/api/state","owner")).j;assert.equal(privateWorld.world.scenicPair,undefined);
});

test("scenic pair registration expires, cancels only by owner, and rotates the landmark at game midnight",async()=>{
 const {db,call}=cadenceFixture(),state=async id=>(await call("/api/state?world=public",id)).j;
 await state("owner");await state("guest");
 for(const id of ["owner","guest"])await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',12,'$.player.y',16) WHERE user_id=?").bind(id).run();
 const send=(id,s,operation,extra={})=>call("/api/action",id,{world:"public",type:"scenicPair",day:s.world.scenicPair.day,playerRevision:s.playerRevision,operation,token:s.world.scenicPair.token,...extra});
 let a=await state("owner"),r=await send("owner",a,"start");assert.equal(r.status,200);a=r.j;let token=a.world.scenicPair.token;
 r=await send("owner",a,"cancel");assert.equal(r.status,200);assert.equal(r.j.world.scenicPair.count,0);
 a=await state("owner");r=await send("owner",a,"start");assert.equal(r.status,200);assert.notEqual(r.j.world.scenicPair.token,token);
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.scenicPairRecord.expiresAt',?) WHERE id=1").bind(Date.now()-1).run();
 let b=await state("guest");assert.equal(b.world.scenicPair.count,0);assert.equal((await send("guest",b,"confirm",{token:r.j.world.scenicPair.token})).status,409);
 r=await send("guest",b,"start");assert.equal(r.status,200);assert.equal(r.j.world.scenicPair.waitingMine,true);
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',1440) WHERE id=1").bind().run();
 a=await state("owner");assert.equal(a.world.scenicPair.count,0);assert.equal(a.world.scenicPair.placeId,"park");assert.equal((await send("owner",a,"start",{day:0})).status,409);
});

test("game-clock ambient lighting transitions smoothly and does not alter authoritative day/night conditions",()=>{
 const p=townLightProfile;assert.equal(p(720).shade,0);assert.equal(p(720).glow,0);assert.equal(p(1080).label,"黄昏");assert.ok(p(1080).shade>0&&p(1080).shade<p(1140).shade);assert.ok(p(1080).glow>0&&p(1080).glow<1);
 assert.equal(p(1140).glow,1);assert.equal(p(1140).label,"夜晚");assert.equal(p(330).label,"晨曦");assert.ok(p(330).shade<p(270).shade);assert.equal(p(420).glow,0);
 assert.deepEqual(p(0),p(1440));assert.equal(climateAt(1080).night,false);assert.equal(climateAt(1140).night,true);assert.equal(climateAt(330).night,true);assert.equal(climateAt(360).night,false);
 for(let m=0;m<1440;m+=30){const v=p(m);assert.ok(v.shade>=0&&v.shade<=.30&&v.glow>=0&&v.glow<=1);assert.ok(v.rgb.every(n=>Number.isInteger(n)&&n>=0&&n<=255))}
});
test("lighting anchors align with the original map's fixed street lamps and building windows, not player constructions",()=>{
 const a=mapLightAnchors(),half=mapLightAnchors(16);assert.equal(a.filter(x=>x.kind==="lamp").length,27);assert.equal(a.filter(x=>x.kind==="window").length,20);assert.equal(a.filter(x=>x.kind==="beacon").length,1);
 assert.deepEqual(a[0],{kind:"lamp",x:303,y:204.5,radius:45,w:8,h:7});assert.deepEqual(half[0],{kind:"lamp",x:151.5,y:102.25,radius:22.5,w:4,h:3.5});
 assert.equal(a.find(x=>x.kind==="window").x,97);assert.equal(a.find(x=>x.kind==="window").y,111.5);
 assert.ok(a.every(x=>x.x>0&&x.x<2176&&x.y>0&&x.y<1344));assert.equal(new Set(a.map(x=>x.x+","+x.y)).size,a.length);
 const src=readFileSync("src/client.js","utf8"),start=src.indexOf("function drawTownLight("),end=src.indexOf("let surveyCenter=",start);assert.match(src.slice(start,end),/if\(key!==lastLightKey\)/);assert.match(src,/drawTownLight\(W.minute\);drawTrail\(climate\)/);
});

test("local hobby suggestion is a real optional leisure trip with private proximity, schedule and actual completion",()=>{
 const w=initialWorld();for(let i=0;i<8;i++)advanceLife(w,1000+i*7000);
 const n=w.npcs.find(n=>n.id==="cheng"),data={npc:n.id,place:"plaza"};
 assert.equal(w.minute,720);assert.equal(localHobbyInviteChoices(w,n).find(x=>x.place==="plaza").available,true);assert.throws(()=>localHobbyInviteAction(w,data),/不适合/);
 movePlayer(w,n);assert.equal(localHobbyInviteChoices(w,n).find(x=>x.place==="plaza").ready,true);
 const prior=JSON.stringify(n),coins=w.player.coins;
 assert.throws(()=>localHobbyInviteAction(w,{npc:n.id,place:"forest"}),/不适合/);
 n.satiety=49;assert.throws(()=>localHobbyInviteAction(w,data),/不适合/);n.satiety=JSON.parse(prior).satiety;
 assert.match(localHobbyInviteAction(w,data),/接受/);assert.equal(n.x,19);assert.equal(n.y,7);assert.equal(hobbyView(w,n).last,null);
 assert.throws(()=>localHobbyInviteAction(w,data),/不适合/);
 for(let i=8;i<10;i++){const pos={x:n.x,y:n.y};advanceLife(w,1000+i*7000);assert.ok(pathTo(pos,n).length<=5);assert.equal(hobbyView(w,n).last,null)}
 assert.equal(w.hobbyTrip.phase,"staying");advanceLife(w,1000+10*7000);
 const last=hobbyView(w,n).last,e=w.events.find(x=>x.id===last.eventId);assert.equal(last.place,"plaza");assert.equal(e.minutes,30);assert.equal(w.minute,810);assert.equal(w.player.coins,coins);assert.equal(ruleReply(w,n,"你的爱好是什么？").evidenceIds[0],e.id);
 assert.equal(hobbyView(JSON.parse(JSON.stringify(w)),n).last.eventId,e.id);
});
test("local leisure remains optional: cancellation, schedule, shared world CAS and anonymous event",async()=>{
 const w=initialWorld();for(let i=0;i<8;i++)advanceLife(w,1000+i*7000);const n=w.npcs.find(n=>n.id==="cheng");movePlayer(w,n);
 w.minute=810;assert.ok(localHobbyInviteChoices(w,n).every(c=>!c.ready));w.minute=720;
 localHobbyInviteAction(w,{npc:n.id,place:"plaza"});n.satiety=15;advanceLife(w,1000+8*7000);assert.ok(w.events.some(e=>e.eventType==="hobbyCancelled"));assert.equal(hobbyView(w,n).last,null);
 const {db,call}=cadenceFixture();for(const id of ["owner","guest"])await call("/api/state?world=public",id);
 const shared=initialWorld();for(let i=0;i<8;i++)advanceLife(shared,1000+i*7000);delete shared.player;delete shared.quest;for(const r of shared.npcs){delete r.relationships.player;r.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(shared)).run();
 let a=(await call("/api/state?world=public","owner")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const d={npc:"cheng",place:"plaza",name:"private-name"};
 assert.equal((await call("/api/action","owner",body(a,"localHobbyInvite",d))).status,400);
 a=(await call("/api/action","owner",body(a,"move",{x:19,y:7}))).j;
 const request=body(a,"localHobbyInvite",d),responses=await Promise.all([call("/api/action","owner",request),call("/api/action","owner",request)]);
 assert.deepEqual(responses.map(r=>r.status).sort(),[200,409]);const b=(await call("/api/state?world=public","guest")).j;
 assert.equal(b.world.hobbyTrip.id,"cheng");assert.equal(b.world.hobbyTrip.place,"plaza");assert.equal(b.world.events.filter(e=>e.travelerSuggested).length,1);assert.ok(!JSON.stringify(b.world.events).includes("private-name"));assert.equal(b.model.globalUsed,0);
});

test("daily cooking counter requires actual crafted goods; one personal order, next-day rotation, actual receipt",()=>{
 const w=initialWorld(),d={day:0,item:"starberryTart"};
 assert.equal(marketOrderView(w).item,d.item);assert.equal(marketOrderView(w).tomorrow.item,"riverSoup");assert.throws(()=>marketOrderAction(w,d),/集市/);
 movePlayer(w,{x:29,y:8});assert.throws(()=>marketOrderAction(w,d),/背包/);
 movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant"});for(let i=0;i<3;i++)advanceLife(w,1000+i*7000);farmAction(w,{operation:"harvest"});
 movePlayer(w,{x:28,y:15});economyAction(w,{operation:"buy",item:"honeyBread"});economyAction(w,{operation:"craft",recipe:"starberryTart"});
 assert.equal(w.player.coins,23);assert.throws(()=>marketOrderAction(w,d),/集市/);
 movePlayer(w,{x:29,y:8});const ledger=JSON.stringify(npcLedgerView(w)),before=JSON.stringify(w);
 assert.throws(()=>marketOrderAction(w,{...d,quantity:2}),/变化/);assert.throws(()=>marketOrderAction(w,{...d,item:"riverSoup"}),/变化/);assert.equal(JSON.stringify(w),before);
 assert.match(marketOrderAction(w,d),/9 星币/);assert.equal(w.player.coins,32);assert.equal(w.player.inventory.starberryTart,undefined);assert.equal(w.player.inventory.starberry,1);
 const v=marketOrderView(w),e=w.events.find(e=>e.id===v.receipt.eventId);assert.equal(e.eventType,"marketOrderDelivered");assert.equal(e.placeId,"market");assert.equal(navigationFixture().lifeEventSite(e).placeId,"market");assert.equal(JSON.stringify(npcLedgerView(w)),ledger);
 assert.equal(collectionView(w).entries.find(x=>x.id==="starberryTart").count,1);assert.throws(()=>marketOrderAction(w,d),/已完成/);
 assert.equal(marketOrderView(JSON.parse(JSON.stringify(w))).receipt.eventId,e.id);
 w.minute=1440+480;assert.equal(marketOrderView(w).receipt,null);assert.equal(marketOrderView(w).item,"riverSoup");assert.throws(()=>marketOrderAction(w,d),/变化/);
 w.minute=2880+480;assert.equal(marketOrderView(w).item,"starberryTea");assert.equal(marketOrderView(w).history.length,1);
});
test("public market order is private and cannot double pay with concurrent, stale player or stale world revision",async()=>{
 const {db,call}=cadenceFixture();for(const id of ["owner","guest"])await call("/api/state?world=public",id);
 const initial=initialWorld();initial.player.inventory={starberryTart:2};initial.player.x=29;initial.player.y=8;
 const owner=(await call("/api/state?world=public","owner")).j;
 const row=await db.prepare("SELECT state_json FROM public_players WHERE user_id=?").bind("owner").first(),p=JSON.parse(row.state_json);
 Object.assign(p.player,{inventory:initial.player.inventory,x:29,y:8});await db.prepare("UPDATE public_players SET state_json=? WHERE user_id=?").bind(JSON.stringify(p),"owner").run();
 let a=(await call("/api/state?world=public","owner")).j;
 const body={type:"marketOrder",world:"public",revision:a.revision,playerRevision:a.playerRevision,day:0,item:"starberryTart"};
 assert.equal((await call("/api/action","owner",{...body,revision:a.revision-1})).status,409);
 const results=await Promise.all([call("/api/action","owner",body),call("/api/action","owner",body)]);assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;const b=(await call("/api/state?world=public","guest")).j;
 assert.equal(a.world.player.coins,39);assert.equal(a.world.player.inventory.starberryTart,1);assert.equal(marketOrderView(a.world).receipt.price,9);
 assert.equal(b.world.player.coins,30);assert.equal(marketOrderView(b.world).receipt,null);assert.ok(!b.world.events.some(e=>e.eventType==="marketOrderDelivered"));assert.equal(b.model.globalUsed,0);
 const dup=await call("/api/action","owner",{...body,revision:a.revision,playerRevision:a.playerRevision});assert.equal(dup.status,400);
});

test("resident timetable shares exact weather-adapted base plans with engine across an entire in-game year",()=>{
 const w=initialWorld(),before=JSON.stringify(w);for(let day=0;day<28;day++){
  for(let hour=0;hour<24;hour++){
   const minute=day*1440+hour*60,view=residentScheduleView(w,minute),snapshot={...w,minute};
   const plans=rulesDecisions(snapshot);
   assert.equal(view.rows.length,10);
   for(const row of view.rows){
    const actual=plans.find(p=>p.id===row.id),r=row.current;
    assert.deepEqual([actual.destination,actual.action,actual.goal],[r.place,r.action,r.goal]);
    assert.ok(r.from<=minute&&r.until>minute);assert.equal(row.next.from,r.until);
   }
  }
 }
 assert.equal(JSON.stringify(w),before);assert.equal(residentScheduleView(w,-1),null);
 const bai=w.npcs.find(n=>n.id==="bai"),rain=residentRoutineAt(bai,1440+480);
 assert.deepEqual([rain.basePlace,rain.place,rain.sheltered,rain.action],["plaza","library",true,"read"]);
 assert.deepEqual([residentRoutineAt(bai,480).place,residentRoutineAt(bai,480).sheltered],["plaza",false]);
 const overnight=residentScheduleView(w,23*60).rows.find(r=>r.id==="bai");assert.equal(overnight.next.from,1440);assert.equal(overnight.next.place,"library");
});
test("routine remains a forecast not actual NPC arrival, recovery or private memory; custom resident schedule preserved",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="bai");n.energy=10;n.recovery={place:"library"};n.destination="cafe";
 const prior=JSON.stringify(w),forecast=residentScheduleView(w);
 assert.equal(forecast.rows[0].current.place,"plaza");assert.equal(rulesDecisions(w)[0].destination,"library");assert.equal(rulesDecisions(w)[0].action,"rest");assert.equal(n.destination,"cafe");assert.equal(JSON.stringify(w),prior);
 const custom={id:"custom-42"},row=residentRoutineAt(custom,12*60);assert.equal(row.place,"market");assert.equal(row.action,"work");
 const next=residentRoutineAt(custom,1440+17*60);assert.equal(next.basePlace,"garden");assert.equal(next.place,"cafe");assert.equal(next.sheltered,true);
});

test("public garden requires two real travelers, actual clock growth, no lost crops when basket is full, and refundable unwatered seed",()=>{
 const shared=initialWorld();delete shared.player;const a=initialWorld(),b=initialWorld();a.player.publicId="A-test";b.player.publicId="B-test";
 const invoke=(w,operation)=>{w.minute=shared.minute;const v=communityGardenView(shared,w.player);return communityGardenAction(w,{operation,day:v.day,plantEventId:v.plantEventId},shared)};
 assert.throws(()=>invoke(a,"plant"),/走到/);movePlayer(a,{x:16,y:11});movePlayer(b,{x:16,y:11});
 invoke(a,"plant");assert.equal(a.player.coins,26);assert.equal(communityGardenView(shared,b.player).stage,"waiting");assert.throws(()=>invoke(a,"water"),/另一位/);assert.throws(()=>invoke(b,"cancel"),/播种者/);assert.throws(()=>invoke(b,"plant"),/今天/);
 invoke(a,"cancel");assert.equal(a.player.coins,30);assert.equal(communityGardenView(shared,a.player).stage,"empty");assert.throws(()=>invoke(a,"plant"),/今天/);
 shared.minute+=1440;invoke(a,"plant");const plant=communityGardenView(shared,a.player).plantEventId;invoke(b,"water");const v=communityGardenView(shared,b.player);assert.equal(v.stage,"growing");assert.equal(v.remaining,90);assert.equal(b.player.coins,30);
 assert.throws(()=>invoke(a,"cancel"),/播种者/);shared.minute+=60;assert.throws(()=>invoke(b,"harvest"),/尚未成熟/);shared.minute+=30;
 shared.travelerBasket={starberry:1};assert.throws(()=>invoke(b,"harvest"),/空位/);assert.equal(communityGardenView(shared,b.player).stage,"ready");
 shared.travelerBasket.starberry=0;invoke(b,"harvest");assert.equal(shared.travelerBasket.starberry,2);assert.equal(communityGardenView(shared,b.player).stage,"empty");assert.deepEqual(a.player.inventory,{});assert.deepEqual(b.player.inventory,{});assert.equal(a.player.coins,26);assert.equal(b.player.coins,30);
 const e=shared.events.find(e=>e.eventType==="communityGardenHarvested");assert.equal(e.quantity,2);assert.deepEqual(e.evidenceIds,[plant,v.waterEventId]);assert.equal(navigationFixture().lifeEventSite(e).x,16);
 assert.ok(!JSON.stringify(shared.events).includes("A-test"));assert.ok(!JSON.stringify(shared.events).includes("B-test"));assert.throws(()=>invoke(b,"harvest"),/尚未成熟/);
});
test("shared garden atomic plant/water/harvest and anonymous projection with separate private receipts",async()=>{
 const {db,call}=cadenceFixture();for(const id of ["owner","guest","third"])await call("/api/state?world=public",id);
 const read=async id=>(await call("/api/state?world=public",id)).j;
 const action=async(id,s,type,d)=>(await call("/api/action",id,{type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...d}));
 const move=async(id)=>{let s=await read(id);return (await action(id,s,"move",{x:16,y:11})).j};
 let a=await move("owner"),b=await move("guest"),c=await move("third");
 const req=(s,operation)=>({day:s.world.communityGarden.day,operation,plantEventId:s.world.communityGarden.plantEventId});
 let r=await Promise.all([action("owner",a,"communityGarden",req(a,"plant")),action("owner",a,"communityGarden",req(a,"plant"))]);assert.deepEqual(r.map(x=>x.status).sort(),[200,409]);
 a=await read("owner");b=await read("guest");c=await read("third");
 assert.equal(a.world.player.coins,26);assert.equal(a.world.communityGarden.mine,true);assert.equal(b.world.communityGarden.mine,false);assert.equal(b.world.communityGarden.canWater,true);
 assert.ok(!("communityGardenRecord" in b.world));assert.ok(!("gardenReceipt" in b.world.player));assert.ok(!JSON.stringify(b.world.communityGarden).includes(a.world.player.publicId));
 assert.equal((await action("owner",a,"communityGarden",req(a,"water"))).status,400);
 r=await Promise.all([action("guest",b,"communityGarden",req(b,"water")),action("third",c,"communityGarden",req(c,"water"))]);assert.deepEqual(r.map(x=>x.status).sort(),[200,409]);
 b=await read("guest");assert.equal(b.world.communityGarden.stage,"growing");
 const row=await db.prepare("SELECT state_json FROM public_worlds WHERE id=?").bind(1).first(),raw=JSON.parse(row.state_json);raw.minute+=90;
 await db.prepare("UPDATE public_worlds SET state_json=?,revision=revision+1 WHERE id=1").bind(JSON.stringify(raw)).run();
 a=await read("owner");b=await read("guest");
 assert.equal(a.world.communityGarden.stage,"ready");r=await Promise.all([action("owner",a,"communityGarden",req(a,"harvest")),action("guest",b,"communityGarden",req(b,"harvest"))]);assert.deepEqual(r.map(x=>x.status).sort(),[200,409]);
 a=await read("owner");b=await read("guest");c=await read("third");
 assert.equal(c.world.communityGarden.stock,2);assert.equal(c.world.communityGarden.stage,"empty");assert.equal(c.world.events.filter(e=>e.eventType==="communityGardenHarvested").length,1);assert.equal(a.world.player.coins,26);assert.equal(b.world.player.coins,30);assert.equal(c.world.model,undefined);assert.equal(c.model.globalUsed,0);
 assert.ok(c.world.events.filter(e=>e.eventType==="communityGardenReceipt").every(e=>e.operation==="water")); // third could only have watered
 assert.ok(a.world.player.inventory.starberry===undefined&&b.world.player.inventory.starberry===undefined);
});

test("actual public garden observations follow real traces, preserve distinct crop stages and grounded recall after log rotation",()=>{
 const w=initialWorld(),a=initialWorld(),b=initialWorld();delete w.player;Object.assign(a.player,{publicId:"private-a",x:16,y:11});Object.assign(b.player,{publicId:"private-b",x:16,y:11});
 advanceLife(w,1000);a.minute=w.minute;communityGardenAction(a,{operation:"plant",day:0},w);const plant=w.communityGardenRecord.plantEventId;
 advanceLife(w,8000);const ch=w.npcs.find(n=>n.id==="cheng"),wait=residentGardenHistory(ch).find(m=>m.phase==="waiting");assert.ok(wait);assert.equal(wait.plantEventId,plant);
 b.minute=w.minute;communityGardenAction(b,{operation:"water",day:0,plantEventId:plant},w);const water=w.communityGardenRecord.waterEventId;
 advanceLife(w,15000);const growing=residentGardenHistory(ch).find(m=>m.phase==="growing");assert.ok(growing);assert.deepEqual(growing.evidenceIds,[plant,water]);assert.ok(growing.traceStep>=1);
 const e=w.events.find(e=>e.id===growing.eventId);assert.equal(e.eventType,"residentGardenSighted");assert.equal(navigationFixture().lifeEventSite(e).x,growing.observedX);
 for(let i=3;i<5;i++)advanceLife(w,1000+i*7000);assert.equal(residentGardenHistory(ch).filter(m=>m.phase==="growing").length,1);
 assert.equal(retrieve(ch,"你见过公共花圃待浇水的星莓吗？")[0].eventId,wait.eventId);
 assert.equal(ruleReply(w,ch,"你看见公共星莓花圃生长了吗？").evidenceIds[0],growing.eventId);
 assert.deepEqual(ruleReply(w,ch,"你目睹公共花圃采收吗？").evidenceIds,[]);
 const sel=chatMemorySelection(w,ch,"你见过公共星莓花圃吗？");assert.equal(sel.gardenRecall,true);assert.deepEqual(sel.relevantMemories.map(m=>m.type),["gardenSight","gardenSight"]);
 assert.ok(!JSON.stringify([sel,w.events]).includes("private-a"));assert.ok(!JSON.stringify([sel,w.events]).includes("private-b"));
 for(let i=0;i<80;i++)remember(ch,{id:20000+i,at:w.minute+i,text:"走在小镇街道"});w.events=[];
 assert.equal(residentGardenHistory(JSON.parse(JSON.stringify(ch))).length,2);assert.equal(retrieve(ch,"你见过公共花圃生长吗？")[0].eventId,growing.eventId);
});
test("garden harvest is witnessed only by actual awake residents at legal distance; no nighttime, fake or retrospective witnesses",()=>{
 const w=initialWorld(),a=initialWorld(),b=initialWorld();delete w.player;Object.assign(a.player,{publicId:"test-a",x:16,y:11});Object.assign(b.player,{publicId:"test-b",x:16,y:11});
 communityGardenAction(a,{operation:"plant",day:0},w);const plant=w.communityGardenRecord.plantEventId;communityGardenAction(b,{operation:"water",day:0,plantEventId:plant},w);
 const n=w.npcs.find(n=>n.id==="bai"),other=w.npcs.find(n=>n.id==="cheng"),distant=w.npcs.find(n=>n.id==="lan");
 Object.assign(n,{x:16,y:11,action:"wander"});Object.assign(other,{x:16,y:11,action:"rest"});Object.assign(distant,{x:29,y:8,action:"wander"});
 w.minute=540;residentGardenTick(w,510,new Map([[n.id,[{x:10,y:10},{x:16,y:11}]]]));assert.equal(residentGardenHistory(n).length,0);
 w.minute=1200;residentGardenTick(w,1170,new Map([[n.id,[{x:16,y:11}]]]));assert.equal(residentGardenHistory(n).length,0); // no nighttime observations
 w.minute=570;residentGardenTick(w,540,new Map([[n.id,[{x:16,y:11}]]]));assert.equal(residentGardenHistory(n).length,0); // crosses maturity boundary, not witnessed
 residentGardenTick(w,570,new Map([[n.id,[{x:16,y:11}]]]));assert.equal(residentGardenHistory(n).length,0); // invalid tick
 w.minute=600;residentGardenTick(w,570,new Map([[n.id,[{x:16,y:11}]]]));assert.equal(residentGardenHistory(n)[0].phase,"ready");
 a.minute=w.minute;communityGardenAction(a,{operation:"harvest",day:0,plantEventId:plant},w);
 const m=residentGardenHistory(n)[0];assert.equal(m.phase,"harvested");assert.equal(m.evidenceIds[2],w.communityGardenRecord.harvestEventId);assert.deepEqual(ruleReply(w,n,"你亲眼见过公共花圃采收吗？").evidenceIds,[m.eventId]);
 assert.equal(residentGardenHistory(other).length,0);assert.equal(residentGardenHistory(distant).length,0);
 remember(distant,{id:2000,kind:"chat",eventType:"playerChat",at:w.minute,text:"我看见你在公共花圃收获"});assert.deepEqual(retrieve(distant,"你见过公共花圃收获吗？"),[]);
 w.minute=630;other.action="wander";residentGardenHarvestWitness(w);assert.equal(residentGardenHistory(other).length,0);
});

test("garden recall sends only verified resident memories to the model in both worlds, mocked provider only",async()=>{
 const {db,call}=cadenceFixture(),original=globalThis.fetch,seen=[];
 globalThis.fetch=async(_url,opt)=>{const req=JSON.parse(opt.body),payload=JSON.parse(req.messages[1].content);seen.push(payload);assert.match(req.messages[0].content,/gardenRecall/);return new Response(JSON.stringify({model:"unit-test",choices:[{message:{content:JSON.stringify({reply:"我只根据亲眼见闻回答。"})}}],usage:{total_tokens:30}}),{status:200})};
 try{
  const request=async(world,npc,point)=>{let s=(await call("/api/state?world="+world,"owner")).j;
   const action=(type,d)=>call("/api/action","owner",{type,world,revision:s.revision,playerRevision:s.playerRevision,...d});
   let r=await action("move",point);assert.equal(r.status,200);s=r.j;r=await action("chat",{npc,message:"你见过公共花圃吗？",mode:"ai"});assert.equal(r.status,200,JSON.stringify(r.j));
  };
  await request("private","bai",{x:5,y:7});
  await call("/api/state?world=public","owner");
  const shared=initialWorld(),a=initialWorld(),b=initialWorld();delete shared.player;delete shared.quest;for(const n of shared.npcs){delete n.relationships.player;n.chat=[]}
  Object.assign(a.player,{publicId:"private-a",x:16,y:11});Object.assign(b.player,{publicId:"private-b",x:16,y:11});
  communityGardenAction(a,{operation:"plant",day:0},shared);communityGardenAction(b,{operation:"water",day:0,plantEventId:shared.communityGardenRecord.plantEventId},shared);
  advanceLife(shared,1000);const n=shared.npcs.find(n=>n.id==="cheng"),m=residentGardenHistory(n)[0];assert.ok(m);
  await db.prepare("UPDATE public_worlds SET state_json=? WHERE id=1").bind(JSON.stringify(shared)).run();
  await request("public","cheng",{x:n.x,y:n.y});
  assert.equal(seen.length,2);for(const p of seen){assert.equal(p.gardenRecall,true);assert.deepEqual(p.world,[]);assert.deepEqual(p.previousChat,[]);assert.ok(!JSON.stringify(p).includes("private-a")&&!JSON.stringify(p).includes("private-b"))}
  assert.deepEqual(seen[0].relevantMemories,[]);assert.deepEqual(seen[1].relevantMemories.map(m=>m.type),["gardenSight"]);assert.equal(seen[1].relevantMemories[0].eventId,m.eventId);
 }finally{globalThis.fetch=original}
});

test("star riddle is an original ordered physical exploration with final glyph puzzle and one-time personal reward",()=>{
 const w=initialWorld(),invoke=(operation,extra={})=>starRiddleAction(w,{operation,stage:starRiddleView(w).count,...extra});
 const before=JSON.stringify(w);assert.throws(()=>invoke("inspect",{place:"library"}),/走到/);assert.throws(()=>invoke("inspect",{place:"plaza"}),/没有当前星纹/);assert.throws(()=>invoke("solve",{answer:"泉星月"}),/全部三枚/);assert.equal(JSON.stringify(w),before);
 for(const [place,x,y,glyph] of [["library",5,7,"月"],["observatory",32,28,"星"],["spring",54,10,"泉"]]){
  movePlayer(w,{x,y});const old=starRiddleView(w).count;assert.match(invoke("inspect",{place}),new RegExp(glyph));assert.equal(starRiddleView(w).count,old+1);
  assert.throws(()=>starRiddleAction(w,{operation:"inspect",place,stage:old}),/已经更新/);
 }
 assert.equal(w.player.coins,30);assert.equal(explorationView(w).count,0);assert.throws(()=>invoke("solve",{answer:"泉星月"}),/广场/);movePlayer(w,{x:12,y:10});
 assert.throws(()=>invoke("solve",{answer:"月星泉"}),/排列不正确/);assert.equal(w.player.coins,30);
 invoke("solve",{answer:"泉星月",reward:999});const v=starRiddleView(w);assert.ok(v.complete);assert.equal(w.player.coins,42);assert.equal(v.history.map(x=>x.glyph).join(""),"月星泉");
 const e=w.events.find(e=>e.id===v.completionEventId);assert.deepEqual(e.evidenceIds,v.history.map(x=>x.eventId));assert.equal(navigationFixture().lifeEventSite(e).placeId,"plaza");
 assert.throws(()=>invoke("solve",{answer:"泉星月"}),/已经完成/);assert.equal(w.player.coins,42);assert.equal(starRiddleView(JSON.parse(JSON.stringify(w))).completionEventId,e.id);
});
test("shared star riddle private progress and concurrent final answer award at most once",async()=>{
 const {call}=cadenceFixture(),read=async id=>(await call("/api/state?world=public",id)).j;
 let a=await read("owner"),b=await read("guest");
 const body=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra}),act=async(s,type,extra)=>{const r=await call("/api/action","owner",body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 for(const [stage,place,x,y] of [[0,"library",5,7],[1,"observatory",32,28],[2,"spring",54,10]]){
  a=await act(a,"move",{x,y});a=await act(a,"starRiddle",{stage,operation:"inspect",place});assert.equal(starRiddleView(a.world).count,stage+1);
 }
 a=await act(a,"move",{x:12,y:10});const request=body(a,"starRiddle",{stage:3,operation:"solve",answer:"泉星月"});
 const results=await Promise.all([call("/api/action","owner",request),call("/api/action","owner",request)]);assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 a=await read("owner");b=await read("guest");assert.equal(a.world.player.coins,42);assert.equal(starRiddleView(a.world).complete,true);assert.equal(b.world.player.coins,30);assert.equal(starRiddleView(b.world).count,0);assert.ok(!b.world.events.some(e=>["starRiddleClue","starRiddleCompleted"].includes(e.eventType)));assert.equal(b.model.globalUsed,0);
});

test("fruit grower direct sale transfers actual inventory and money, reserves bakery supply and grounds resident recall",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="qing"),op=()=>orchardRetailAction(w,{day:0,quantity:1});
 movePlayer(w,{x:36,y:18});assert.throws(op,/停驻|完成/);
 for(let i=0;i<3;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.minute,570);assert.equal(orchardRetailView(w).eligible,true);assert.equal(residentMarketView(n).berries,4);assert.equal(residentMarketView(n).coins,4);
 movePlayer(w,{x:12,y:10});assert.throws(op,/走到/);movePlayer(w,{x:36,y:18});
 const orig={...n.residentMarket};n.residentMarket.berries=2;assert.throws(op,/预留2份/);n.residentMarket={...orig,coins:495};assert.throws(op,/钱包/);n.residentMarket={...orig};
 const before=JSON.stringify(w);assert.throws(()=>orchardRetailAction(w,{day:0,quantity:2}),/数量/);assert.equal(JSON.stringify(w),before);
 assert.match(op(),/购得/);assert.equal(w.player.coins,26);assert.equal(w.player.inventory.starberry,1);assert.equal(residentMarketView(n).coins,8);assert.equal(residentMarketView(n).berries,3);assert.equal(w.player.coins+residentMarketView(n).coins,34);
 const e=w.events.find(x=>x.eventType==="orchardRetailSale");assert.deepEqual(e.evidenceIds,[professionView(w,n).eventId]);assert.equal(e.price,4);assert.equal(e.quantity,1);assert.equal(navigationFixture().lifeEventSite(e).placeId,"orchard");
 assert.equal(ruleReply(w,n,"你记得果园直售吗？").evidenceIds[0],e.id);assert.equal(retrieve(n,"你记得果园直售吗？")[0].eventId,e.id);assert.match(ruleReply(w,w.npcs[0],"你记得果园直售吗？").reply,/没有/);
 let d=npcLedgerView(w).days[0];assert.equal(d.stats.berriesRetailSold,1);assert.equal(d.stats.orchardRetailRevenue,4);assert.ok(d.balanced);assert.throws(op,/今日/);
 for(let i=3;i<14;i++)advanceLife(w,1000+i*7000);
 assert.equal(residentMarketView(n).lastSupplyDay,0);assert.equal(residentMarketView(n).berries,1);d=npcLedgerView(w).days[0];assert.equal(d.stats.berriesDelivered,2);assert.ok(d.balanced);assert.equal(w.player.inventory.starberry,1);
 for(let i=14;i<33;i++)advanceLife(w,1000+i*7000);assert.ok(npcLedgerView(w).days.every(d=>d.balanced));
});
test("public orchard transaction races are atomic with private buyer receipt, no duplicate payout or identity leak",async()=>{
 const {db,call}=cadenceFixture();for(const id of ["owner","guest"])await call("/api/state?world=public",id);
 const shared=initialWorld();for(let i=0;i<3;i++)advanceLife(shared,1000+i*7000);delete shared.player;delete shared.quest;for(const n of shared.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=? WHERE id=1").bind(JSON.stringify(shared)).run();
 const read=async id=>(await call("/api/state?world=public",id)).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const move=async id=>{let s=await read(id);return (await call("/api/action",id,body(s,"move",{x:36,y:18}))).j};
 let a=await move("owner"),b=await move("guest");
 const rs=await Promise.all([call("/api/action","owner",body(a,"orchardRetail",{day:0,buyer:"private-owner"})),call("/api/action","guest",body(b,"orchardRetail",{day:0,buyer:"private-guest"}))]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=await read("owner");b=await read("guest");const winner=rs[0].status===200?a:b,loser=rs[0].status===200?b:a;
 assert.equal(winner.world.player.coins,26);assert.equal(winner.world.player.inventory.starberry,1);assert.equal(loser.world.player.coins,30);assert.equal(loser.world.player.inventory.starberry,undefined);
 for(const s of [a,b]){const n=s.world.npcs.find(n=>n.id==="qing");assert.equal(residentMarketView(n).berries,3);assert.equal(residentMarketView(n).coins,8);assert.ok(npcLedgerView(s.world).days[0].balanced);assert.equal(s.world.events.filter(x=>x.eventType==="orchardRetailSale").length,1);assert.ok(!JSON.stringify(s.world.events).includes("private-owner")&&!JSON.stringify(s.world.events).includes("private-guest"));assert.equal(s.model.globalUsed,0)}
 assert.ok(winner.world.player.orchardRetailReceipt);assert.equal(loser.world.player.orchardRetailReceipt,undefined);assert.ok(!loser.world.events.some(e=>e.eventType==="orchardRetailReceipt"));
});

test("starberry bait connects actual farm harvest to shorter fishing while preserving weather, fish and collection",()=>{
 const w=initialWorld(),act=(operation,extra={})=>fishAction(w,{operation,...extra});
 movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant"});for(let i=0;i<3;i++)advanceLife(w);farmAction(w,{operation:"harvest"});
 assert.equal(w.player.inventory.starberry,2);const originalCount=collectionView(w).entries.find(e=>e.id==="starberry").count;
 movePlayer(w,{x:17,y:25});
 const view=()=>fishingView(w),before=structuredClone(w);
 assert.equal(fishOfferView(w,"harbor").find(o=>o.id==="moonbass").baitMinutes,30);
 assert.throws(()=>act("cast",{spot:"harbor",item:"stareel",bait:"starberry"}),/条件/);
 assert.throws(()=>act("cast",{spot:"harbor",item:"moonbass",bait:"invalid"}),/鱼饵/);assert.deepEqual(w,before);
 act("cast",{spot:"harbor",item:"moonbass",bait:"starberry",readyAt:0});assert.equal(w.player.inventory.starberry,1);
 assert.equal(view().remaining,30);assert.equal(view().bait,"starberry");assert.equal(w.events.at(-1).baitQuantity,1);
 assert.throws(()=>act("cast",{spot:"harbor",item:"moonbass",bait:"starberry"}),/已有/);
 assert.throws(()=>act("reel",{spot:"harbor"}),/等待/);
 advanceLife(w);assert.equal(view().progress,100);act("reel",{spot:"harbor",item:"moonbass"});
 assert.equal(w.player.inventory.moonbass,1);assert.equal(w.events.at(-1).bait,"starberry");
 assert.equal(collectionView(w).entries.find(e=>e.id==="starberry").count,originalCount);
 w.minute=19*60;act("cast",{spot:"harbor",item:"stareel",bait:"starberry"});assert.equal(view().remaining,60);
 assert.equal(w.player.inventory.starberry,undefined);act("cancel");assert.equal(view().stage,"idle");assert.equal(w.player.inventory.stareel,undefined);
 const after=structuredClone(w);assert.throws(()=>act("cast",{spot:"harbor",item:"stareel",bait:"starberry"}),/星莓/);assert.deepEqual(w,after);
 movePlayer(w,{x:12,y:17});w.player.inventory.starberry=1;assert.throws(()=>act("cast",{spot:"pond",item:"silverfish",bait:"starberry"}),/无需/);
 assert.equal(w.player.inventory.starberry,1);act("cast",{spot:"pond"});assert.equal(view().remaining,30);
});

test("public baited cast and reel are atomic across competing requests and private from other travelers",async()=>{
 const {db,call}=cadenceFixture();await call("/api/state?world=public","owner");await call("/api/state?world=public","guest");
 await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',17,'$.player.y',25,'$.player.inventory.starberry',2) WHERE user_id='owner'").bind().run();
 const state=async id=>(await call("/api/state?world=public",id)).j,body=(s,extra)=>({type:"fish",world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner");let req=body(a,{operation:"cast",spot:"harbor",item:"moonbass",bait:"starberry"});
 let rs=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=await state("owner");assert.equal(a.world.player.inventory.starberry,1);assert.equal(fishingView(a.world).remaining,30);
 assert.equal(fishingView((await state("guest")).world).stage,"idle");
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',?) WHERE id=1").bind(a.world.minute+30).run();
 a=await state("owner");assert.equal(fishingView(a.world).stage,"ready");req=body(a,{operation:"reel",spot:"harbor",item:"moonbass"});
 rs=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=await state("owner");const b=await state("guest");
 assert.equal(a.world.player.inventory.starberry,1);assert.equal(a.world.player.inventory.moonbass,1);assert.equal(b.world.player.inventory.starberry,undefined);assert.equal(b.world.player.inventory.moonbass,undefined);
 assert.ok(!b.world.events.some(e=>e.bait));assert.equal(a.model.globalUsed,0);
 const personal=(await call("/api/state","owner")).j;assert.equal(personal.world.player.inventory.starberry,undefined);
});

test("baited and old fish line durations are derived from validated species and never from forged save metadata",()=>{
 const w=initialWorld();w.minute=12*60;
 for(const line of [
  {spot:"pond",item:"silverfish",startedAt:480,readyAt:480,bait:"starberry"},
  {spot:"harbor",item:"moonbass",startedAt:480,readyAt:490,bait:"starberry"},
  {spot:"harbor",item:"moonbass",startedAt:480,readyAt:510,bait:"other"},
  {spot:"harbor",item:"stareel",startedAt:480,readyAt:540,bait:"starberry"}
 ]){w.player.fishing=line;assert.equal(fishingView(w).stage,"idle")}
 w.player.fishing={spot:"harbor",item:"moonbass",startedAt:480,readyAt:540};assert.equal(fishingView(w).stage,"ready");
 w.player.fishing={spot:"harbor",item:"moonbass",startedAt:480,readyAt:510,bait:"starberry"};assert.equal(fishingView(w).stage,"ready");
});

test("hungry resident actively walks a real short route to a stocked pantry without changing its work or wallet",()=>{
 const w=initialWorld();for(let i=0;i<736;i++)advanceLife(w,1000+i*7000);
 const n=w.npcs.find(n=>n.id==="lan"),before=residentMarketView(n),day=Math.floor(w.minute/1440);
 assert.equal(n.location,"garden");assert.equal(n.satiety,41);assert.equal(n.destination,undefined);
 const baseline=structuredClone(w);advanceLife(baseline,1000+736*7000);assert.notEqual(baseline.npcs.find(n=>n.id==="lan").routeOrigin,"pantryVisit");
 movePlayer(w,{x:28,y:15});economyAction(w,{operation:"buy",item:"honeyBread"});movePlayer(w,{x:19,y:7});cafePantryDonate(w,{day});
 const stock=cafePantryView(w).record,coins=w.player.coins;
 advanceLife(w,1000+736*7000);
 assert.equal(n.destination,"cafe");assert.equal(n.routeOrigin,"pantryVisit");assert.equal(n.satiety,39);assert.equal(cafePantryView(w).stock,1);
 const departure=w.events.findLast(e=>e.eventType==="departure"&&e.npcId==="lan");assert.equal(departure.journeyOrigin,"pantryVisit");
 const inTransit=structuredClone(w);
 advanceLife(w,1000+737*7000);
 const record=cafePantryView(w).record,meal=w.events.find(e=>e.id===record.mealEventId),arrival=w.events.find(e=>e.id===record.visitEventId);
 assert.equal(n.location,"cafe");assert.deepEqual([n.x,n.y],[19,7]);assert.equal(n.satiety,77);assert.equal(record.npcId,"lan");assert.equal(cafePantryView(w).stock,0);
 assert.equal(arrival.journeyOrigin,"pantryVisit");assert.deepEqual(meal.evidenceIds,[stock.eventId,arrival.id]);assert.equal(meal.pantryVisitEventId,arrival.id);
 assert.deepEqual(residentMarketView(n),before);assert.equal(w.player.coins,coins);assert.ok(npcLedgerView(w).days.every(d=>d.balanced));
 assert.ok(navigationFixture().residentTodayTimeline(w,n.id).entries.some(e=>e.id===meal.id&&e.label==="主动寻找爱心餐后用餐"));
 // A second resident really consumes the stock before the walk finishes.
 const recipient=inTransit.npcs.find(n=>n.id==="bai");Object.assign(recipient,{x:19,y:7,location:"cafe",action:"socialize",satiety:10});delete recipient.destination;delete recipient.recovery;delete recipient.lastTravelerMealDay;delete recipient.lastMeal;
 cafePantryTick(inTransit);assert.equal(cafePantryView(inTransit).record.npcId,"bai");
 advanceLife(inTransit,1000+737*7000);
 const abandoned=inTransit.npcs.find(n=>n.id==="lan");assert.notEqual(abandoned.routeOrigin,"pantryVisit");assert.equal(cafePantryView(inTransit).record.npcId,"bai");
 assert.ok(inTransit.events.some(e=>e.eventType==="pantryVisitCancelled"&&e.npcId==="lan"));assert.ok(!inTransit.events.some(e=>e.eventType==="travelerMeal"&&e.npcId==="lan"&&e.at===inTransit.minute));
});

test("a donated meal does not redirect an on-duty resident",()=>{
 const w=initialWorld();for(let i=0;i<736;i++)advanceLife(w,1000+i*7000);
 const n=w.npcs.find(n=>n.id==="lan");movePlayer(w,{x:28,y:15});economyAction(w,{operation:"buy",item:"honeyBread"});movePlayer(w,{x:19,y:7});cafePantryDonate(w,{day:15});
 // An on-duty resident cannot be redirected by this optional rule.
 n.action="work";const plans=rulesDecisions(w);advance(w,plans,"rule");
 assert.notEqual(n.routeOrigin,"pantryVisit");assert.notEqual(cafePantryView(w).record.npcId,"lan");
 assert.ok(!w.events.some(e=>e.journeyOrigin==="pantryVisit"&&e.npcId==="lan"));
});

test("star-link board mini-game validates proximity, alternation and exact completed result, persists without currency or NPC motion",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="bai"),act=(operation,extra={})=>starLinkAction(w,{operation,...extra});
 assert.throws(()=>act("start",{npc:n.id}),/忙碌/);
 advanceLife(w,1000);advanceLife(w,8000);const pos=[n.x,n.y,n.action],coins=w.player.coins;
 act("start",{npc:n.id});let r=starLinkView(w,n.id).record;const game=r.id;
 assert.deepEqual(r.cells,Array(9).fill(null));assert.throws(()=>act("start",{npc:n.id}),/已有/);
 const next=cell=>{const row=starLinkView(w,n.id).record;return act("move",{game,ply:row.moves.length,cell})};
 next(0);r=starLinkView(w,n.id).record;assert.deepEqual(r.moves,[0,4]);
 const frozen=structuredClone(w);assert.throws(()=>next(4),/空格/);assert.throws(()=>act("move",{game,ply:0,cell:7}),/变化/);assert.deepEqual(w,frozen);
 movePlayer(w,{x:36,y:18});assert.throws(()=>next(7),/3格/);movePlayer(w,n);
 n.action="work";assert.throws(()=>next(7),/忙碌/);n.action=pos[2];
 next(7);next(6);next(8);r=starLinkView(w,n.id).record;
 assert.equal(r.status,"win");assert.deepEqual(r.moves,[0,4,7,2,6,3,8]);assert.deepEqual(r.line,[6,7,8]);
 assert.equal(w.player.coins,coins);assert.deepEqual([n.x,n.y,n.action],pos);
 const e=w.events.find(e=>e.id===r.completedId);assert.equal(e.result,"win");assert.deepEqual(e.evidenceIds,[game]);
 assert.match(ruleReply(w,n,"还记得星灯连线谁赢了吗").reply,/旅行者获胜/);assert.deepEqual(ruleReply(w,n,"上次星灯连线结果").evidenceIds,[e.id]);
 assert.equal(ruleReply(w,w.npcs.find(n=>n.id==="cheng"),"上次星灯连线结果").evidenceIds,undefined);
 assert.throws(()=>next(1),/变化/);assert.equal(starLinkView(JSON.parse(JSON.stringify(w)),n.id).record.status,"win");
 act("start",{npc:n.id});r=starLinkView(w,n.id).record;assert.notEqual(r.id,game);act("cancel",{game:r.id});assert.equal(starLinkView(w,n.id).record,null);
});

test("star-link rule opponent wins or blocks when possible, invalid or partial saves are not accepted",()=>{
 assert.equal(starLinkOpponentMove(["moon","moon",null,"star","star",null,null,null,null],"bai"),2);
 assert.equal(starLinkOpponentMove(["star","star",null,null,"moon",null,null,null,null],"bai"),2);
 for(const moves of [[0,0],[9],[-1,0],[0],[0,4,1,3,2,5],[0,{}]])assert.equal(starLinkBoard(moves),null);
 assert.equal(starLinkBoard([0,4,1,3,2]).status,"win");
 assert.equal(starLinkBoard([0,3,1,4,8,5]).status,"loss");
 assert.equal(starLinkBoard([0,1,2,4,3,5,7,6,8]).status,"draw");
});

test("public star-link is private, actual NPC state is checked, duplicate player turns cannot commit",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const req=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 for(let i=0;i<2;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();a=(await call("/api/action","owner",req(a,"ruleStep"))).j}
 const start=await call("/api/action","owner",req(a,"starLink",{operation:"start",npc:"bai"}));assert.equal(start.status,200);a=start.j;
 const r=starLinkView(a.world,"bai").record,cmd=req(a,"starLink",{operation:"move",game:r.id,ply:0,cell:0});
 const rr=await Promise.all([call("/api/action","owner",cmd),call("/api/action","owner",cmd)]);assert.deepEqual(rr.map(x=>x.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.deepEqual(starLinkView(a.world,"bai").record.moves,[0,4]);assert.equal(starLinkView(b.world,"bai").record,null);
 for(const cell of [7,6,8]){const row=starLinkView(a.world,"bai").record;const x=await call("/api/action","owner",req(a,"starLink",{operation:"move",game:row.id,ply:row.moves.length,cell}));assert.equal(x.status,200);a=x.j}
 assert.equal(starLinkView(a.world,"bai").record.status,"win");
 b=(await call("/api/state?world=public","guest")).j;assert.ok(!b.world.events.some(e=>e.kind==="boardGame"));assert.ok(!b.world.npcs.find(n=>n.id==="bai").memory.some(m=>m.type==="starLink"));
 assert.ok(a.world.npcs.find(n=>n.id==="bai").memory.some(m=>m.type==="starLink"));assert.equal((await call("/api/state","owner")).j.world.player.starLink,undefined);assert.equal(a.model.globalUsed,0);
 const raw=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);
 assert.equal(raw.player,undefined);assert.ok(!raw.events.some(e=>e.kind==="boardGame"));assert.equal(a.world.player.coins,30);
});

test("weather clothing only follows actual outdoor activity, preserves indoor professions and never mutates state",()=>{
 const nav=navigationFixture(),w=initialWorld(),n=w.npcs.find(n=>n.id==="bai");
 const pose={moving:false,step:0},moving={moving:true,step:2};
 n.action="read";n.location="library";
 assert.equal(nav.actorWeatherGear("rain",n,pose),null);assert.equal(nav.actorWeatherGear("snow",n,pose),null);
 assert.equal(nav.actorWeatherGear("clear",n,moving),null);assert.equal(nav.actorWeatherGear("cloud",n,moving),null);
 assert.equal(nav.actorWeatherGear("rain",n,moving).kind,"umbrella");assert.equal(nav.actorWeatherGear("rain",n,moving).splash,true);
 assert.equal(nav.actorWeatherGear("snow",n,moving).kind,"scarf");
 Object.assign(n,{action:"wander",location:"plaza"});const old=JSON.stringify(w),rain=nav.actorWeatherGear("rain",n,pose);
 assert.equal(rain.kind,"umbrella");assert.equal(rain.splash,false);assert.ok(rain.labelHeight>nav.actorWeatherGear("snow",n,pose).labelHeight);
 assert.equal(JSON.stringify(w),old);n.action="work";n.location="orchard";
 assert.equal(nav.actorWeatherGear("rain",n,pose,{kind:"qing"}),null);assert.equal(nav.actorWeatherGear("snow",n,pose,{kind:"qing"}).kind,"scarf");
 n.location="library";assert.equal(nav.actorWeatherGear("snow",n,pose,{kind:"bai"}),null);
 assert.equal(nav.actorWeatherGear("rain",{id:"player"},pose).kind,"umbrella");assert.equal(nav.actorWeatherGear("snow",{id:"remote-test"},pose).kind,"scarf");
 n.destination="cafe";assert.equal(nav.actorWeatherGear("rain",n,pose).kind,"umbrella");
});

test("original weather accessories draw independently from portraits and keep the face/hat silhouette",()=>{
 const source=readFileSync("src/client.js","utf8"),start=source.indexOf("function rect("),end=source.indexOf("// Original small job props",start);
 const ctx=vm.createContext({});vm.runInContext(source.slice(start,end)+";this.sprite=sprite",ctx);
 const n={id:"bai",color:"#d5b6fa",accent:"#a28ae1"},pose={facing:"south",step:2,lift:1,moving:true};
 const draw=gear=>{const ops=[],g={save(){},restore(){},translate(){},scale(){},fillRect(...a){ops.push([this.fillStyle,...a])}};ctx.sprite(g,100,100,n,1.75,pose,null,0,gear);return ops};
 const plain=draw(null),rain=draw({kind:"umbrella",splash:true}),snow=draw({kind:"scarf",splash:false});
 assert.deepEqual(rain.slice(3,3+plain.length),plain);assert.deepEqual(snow.slice(0,plain.length),plain);
 assert.ok(rain.some(([,x,y])=>y<=-28&&x<0));assert.ok(snow.some(([color])=>color==="#b6e5f4"));assert.ok(!plain.some(([,x,y])=>y<=-28&&x<0));assert.ok(rain.length>plain.length&&snow.length>plain.length);
});

test("southern coast is an actual extension with preserved classic badges, reachable landmarks, blocked sea and timed dusk record",()=>{
 const w=initialWorld(),nav=navigationFixture(),startCoins=w.player.coins;
 const before=explorationView(w);assert.equal(before.total,23);
 assert.equal(nav.placeGuide(w,"lighthouse").area,"南境潮岸");assert.equal(nav.placeGuide(w,"reedbank").area,"南境潮岸");
 assert.equal(nav.placeBuildingAt(22,36),"lighthouse");assert.equal(nav.mapPassable(44,37),false);assert.equal(nav.mapPassable(22,40),false);
 for(const a of before.areas.filter(a=>a.id!=="coast"&&a.id!=="farEast"))for(const e of a.entries){movePlayer(w,nav.placeGuide(w,e.id));explorationAction(w,{place:e.id})}
 assert.equal(explorationView(w).count,19);assert.ok(explorationView(w).classicComplete&&explorationView(w).forestComplete);assert.equal(explorationView(w).complete,false);
 assert.throws(()=>movePlayer(w,{x:22,y:40}));
 let route=movePlayer(w,{x:22,y:38});assert.ok(route.some(p=>p.y>34));assert.ok(route.every(p=>nav.mapPassable(p.x,p.y)));
 explorationAction(w,{place:"lighthouse"});assert.equal(explorationView(w).count,20);
 assert.throws(()=>natureAction(w,{id:"coast-dusk"}),/条件/);w.minute=1050;natureAction(w,{id:"coast-dusk"});
 assert.equal(natureView(w).history.find(r=>r.id==="coast-dusk").at,1050);const e=w.events.findLast(e=>e.eventType==="natureObserved");assert.equal(e.placeId,"lighthouse");
 movePlayer(w,{x:44,y:38});explorationAction(w,{place:"reedbank"});assert.equal(explorationView(w).count,21);assert.equal(explorationView(w).coastComplete,true);assert.equal(explorationView(w).complete,false);
 assert.ok(explorationView(w).areas.find(a=>a.id==="coast").count===2);assert.equal(w.player.coins,startCoins);
 const restored=JSON.parse(JSON.stringify(w));assert.equal(explorationView(restored).count,21);assert.ok(natureView(restored).history.some(r=>r.id==="coast-dusk"));
});
test("coast movement and sunset observation persist in one public traveler without moving other players",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j;await call("/api/state?world=public","guest");
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',1050) WHERE id=1").bind().run();
 a=(await call("/api/state?world=public","owner")).j;
 const act=async(type,extra)=>{const r=await call("/api/action","owner",{type,world:"public",revision:a.revision,playerRevision:a.playerRevision,...extra});assert.equal(r.status,200,JSON.stringify(r.j));a=r.j;};
 await act("move",{x:22,y:38});await act("explore",{place:"lighthouse"});await act("nature",{id:"coast-dusk"});await act("move",{x:44,y:38});await act("explore",{place:"reedbank"});
 const b=(await call("/api/state?world=public","guest")).j;a=(await call("/api/state?world=public","owner")).j;
 assert.deepEqual([a.world.player.x,a.world.player.y],[44,38]);assert.equal(explorationView(a.world).count,2);assert.equal(natureView(a.world).count,1);
 assert.deepEqual([b.world.player.x,b.world.player.y],[12,12]);assert.equal(explorationView(b.world).count,0);assert.equal(natureView(b.world).count,0);assert.equal(a.model.globalUsed,0);
});

test("coastal tide alternates daily windows; shells are actual personal gifts and discovery persists",()=>{
 const w=initialWorld(),nav=navigationFixture(),g=()=>gatherAction(w,{node:"shell"});
 assert.deepEqual(coastTide(359),{low:false,today:"06:00–10:00",tomorrow:"15:00–19:00",next:360});
 assert.equal(coastTide(360).low,true);assert.equal(coastTide(599).low,true);assert.equal(coastTide(600).low,false);
 assert.equal(coastTide(1440+899).low,false);assert.equal(coastTide(1440+900).low,true);assert.equal(coastTide(1440+1140).low,false);
 assert.equal(nav.mapPassable(44,40),false);assert.equal(nav.mapPassable(44,39),true);assert.throws(g,/采集点/);
 movePlayer(w,{x:44,y:39});w.minute=600;const before=structuredClone(w);assert.throws(g,/涨潮/);assert.deepEqual(w,before);
 w.minute=480;g();const e=w.events.at(-1);assert.equal(e.tide,"low");assert.equal(e.placeId,"reedbank");assert.equal(e.itemId,"tideShell");assert.equal(w.player.inventory.tideShell,1);
 assert.throws(g,/今天已经/);const n=w.npcs.find(n=>n.id==="xi");movePlayer(w,n);const affinity=n.relationships.player||0;
 economyAction(w,{operation:"gift",npc:n.id,item:"tideShell"});assert.equal(n.relationships.player,affinity+7);assert.equal(w.player.inventory.tideShell,undefined);
 const saved=JSON.parse(JSON.stringify(w));assert.equal(collectionView(saved).entries.find(e=>e.id==="tideShell").count,1);assert.ok(JSON.stringify(n.memory).includes("潮音贝"));
 w.minute=1440+900;movePlayer(w,{x:44,y:39});g();assert.equal(collectionView(w).entries.find(e=>e.id==="tideShell").count,2);
});
test("coast shell uses private per-traveler daily stock and concurrent CAS, no model usage",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j;await call("/api/state?world=public","guest");
 const body=(s,type,extra)=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 a=(await call("/api/action","owner",body(a,"move",{x:44,y:39}))).j;
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',600) WHERE id=1").bind().run();
 assert.equal((await call("/api/action","owner",body(a,"gather",{node:"shell"}))).status,409);
 a=(await call("/api/state?world=public","owner")).j;
 assert.equal((await call("/api/action","owner",body(a,"gather",{node:"shell",tide:"low"}))).status,400);
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',2340) WHERE id=1").bind().run();
 a=(await call("/api/state?world=public","owner")).j;
 const req=body(a,"gather",{node:"shell"}),race=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);
 assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);a=race.find(r=>r.status===200).j;assert.equal(a.world.player.inventory.tideShell,1);
 let b=(await call("/api/state?world=public","guest")).j;assert.equal(b.world.player.inventory.tideShell,undefined);assert.equal(gatherView(b.world).find(n=>n.id==="shell").record,null);
 b=(await call("/api/action","guest",body(b,"move",{x:44,y:39}))).j;b=(await call("/api/action","guest",body(b,"gather",{node:"shell"}))).j;assert.equal(b.world.player.inventory.tideShell,1);assert.equal(b.model.globalUsed,0);
});

test("resident arrival greetings are real near-distance private encounters, no rewards or interruption",()=>{
 const w=initialWorld(),n=w.npcs[0];Object.assign(n,{x:14,y:8,location:"plaza",action:"wander",energy:80,satiety:80});w.minute=540;
 const approach=()=>{const from={x:w.player.x,y:w.player.y},path=movePlayer(w,{x:14,y:10});return travelerArrivalGreeting(w,from,path)};
 const oldCoins=w.player.coins,oldAffinity=n.relationships.player;
 assert.equal(approach().npcId,"bai");const e=w.events.at(-1);assert.equal(e.eventType,"travelerGreeting");assert.equal(e.playerY,10);assert.equal(e.residentY,8);
 assert.equal(n.chat.at(-1).evidenceIds[0],e.id);assert.ok(n.memory.some(m=>m.eventId===e.id&&m.type==="travelerGreeting"));assert.equal(n.relationships.player,oldAffinity);assert.equal(w.player.coins,oldCoins);assert.equal(n.action,"wander");
 movePlayer(w,{x:12,y:12});assert.equal(approach(),null);assert.equal(travelerGreetingHistory(w).length,1);
 w.minute+=1440;movePlayer(w,{x:12,y:12});n.action="work";assert.equal(approach(),null);movePlayer(w,{x:12,y:12});n.action="wander";w.conversation={participants:[{id:"bai"}]};assert.equal(approach(),null);
 delete w.conversation;Object.assign(n,{x:5,y:7,location:"library",action:"read"});let start={x:w.player.x,y:w.player.y},route=movePlayer(w,{x:5,y:7});assert.equal(travelerArrivalGreeting(w,start,route),null);Object.assign(n,{x:14,y:8,location:"plaza",action:"wander"});movePlayer(w,{x:14,y:11});const from={x:14,y:11},path=movePlayerPath(w,{steps:[{x:14,y:10}]});assert.equal(travelerArrivalGreeting(w,from,path).npcId,"bai");assert.equal(travelerGreetingHistory(JSON.parse(JSON.stringify(w))).length,1);
});
test("public walk-up greeting is atomic and personal, another traveler never receives the first traveler's chat or evidence",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j;await call("/api/state?world=public","guest");
 const row=await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first(),w=JSON.parse(row.state_json);w.minute=540;Object.assign(w.npcs[0],{x:14,y:8,location:"plaza",action:"wander",energy:80,satiety:80});
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1").bind(JSON.stringify(w)).run();
 a=(await call("/api/state?world=public","owner")).j;const req={type:"move",world:"public",revision:a.revision,playerRevision:a.playerRevision,x:14,y:10};
 const race=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);a=race.find(r=>r.status===200).j;
 assert.equal(a.greeting.npcId,"bai");assert.equal(a.world.npcs[0].chat.length,1);assert.equal(travelerGreetingHistory(a.world).length,1);
 const b=(await call("/api/state?world=public","guest")).j;assert.equal(b.world.npcs[0].chat.length,0);assert.equal(travelerGreetingHistory(b.world).length,0);assert.equal(b.world.events.filter(e=>e.eventType==="travelerGreeting").length,0);assert.equal(b.model.globalUsed,0);
});

test("coastal mosaic uses exactly two distinct legitimate shells, actual arrival and persistent anonymous construction",()=>{
 const shared=initialWorld();delete shared.player;const a=initialWorld(),b=initialWorld();a.player.publicId="a";b.player.publicId="b";a.player.inventory.tideShell=1;b.player.inventory.tideShell=1;
 assert.throws(()=>coastMosaicAction(a,{},shared),/3格/);movePlayer(a,{x:48,y:38});movePlayer(b,{x:48,y:38});assert.throws(()=>coastMosaicAction(a,{quantity:2},shared),/一枚/);
 coastMosaicAction(a,{},shared);assert.equal(a.player.inventory.tideShell,undefined);assert.equal(coastMosaicView(shared,a.player).joined,true);assert.equal(coastMosaicView(shared,b.player).count,1);assert.throws(()=>coastMosaicAction(a,{},shared),/已经留下/);
 coastMosaicAction(b,{},shared);assert.equal(b.player.inventory.tideShell,undefined);assert.equal(coastMosaicView(shared,b.player).complete,true);assert.equal(shared.events.at(-1).eventType,"coastMosaicCompleted");assert.equal(shared.events.at(-1).evidenceIds.length,1);
 const restored=JSON.parse(JSON.stringify(shared));restored.minute+=1440;const v=coastMosaicView(restored,null);assert.equal(v.complete,true);assert.equal(v.count,2);assert.equal(v.joined,false);assert.equal(v.canDonate,false);assert.equal(a.player.coins,30);assert.equal(b.player.coins,30);
});
test("public mosaic requires actual gathered shells and atomically hides contributor ids from all projections",async()=>{
 const {call}=cadenceFixture();const state=async uid=>(await call("/api/state?world=public",uid)).j;
 const act=async(uid,s,type,extra)=>call("/api/action",uid,{type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner"),b=await state("guest");
 const collect=async(uid,s)=>{s=(await act(uid,s,"move",{x:44,y:39})).j;s=(await act(uid,s,"gather",{node:"shell"})).j;assert.equal(s.world.player.inventory.tideShell,1);return (await act(uid,s,"move",{x:48,y:38})).j};
 a=await collect("owner",a);b=await collect("guest",b);a=await state("owner");
 const race=await Promise.all([act("owner",a,"coastMosaic",{quantity:1}),act("owner",a,"coastMosaic",{quantity:1})]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);a=race.find(r=>r.status===200).j;assert.equal(a.world.coastMosaic.count,1);assert.equal(a.world.player.inventory.tideShell,undefined);
 assert.equal((await act("owner",a,"coastMosaic",{})).status,400);b=await state("guest");assert.equal(b.world.coastMosaic.joined,false);assert.equal(Object.hasOwn(b.world,"coastMosaicRecord"),false);
 b=(await act("guest",b,"coastMosaic",{quantity:1})).j;assert.equal(b.world.coastMosaic.complete,true);assert.equal(b.world.player.inventory.tideShell,undefined);assert.equal(Object.hasOwn(b.world,"coastMosaicRecord"),false);assert.equal(b.model.globalUsed,0);
 a=await state("owner");assert.equal(a.world.coastMosaic.complete,true);assert.equal(a.world.coastMosaic.joined,true);assert.equal(a.world.events.filter(e=>e.eventType==="coastMosaicReceipt").length,1);
});

test("completed public mosaic inspires a real fair-day reedbank outing while base routines and occupation are protected",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="ye"),a=initialWorld(),b=initialWorld();delete w.player;delete w.quest;
 assert.equal(residentRoutineAt(n,600,w).place,"harbor");
 for(const [p,id] of [[a,"a"],[b,"b"]]){p.player.publicId=id;movePlayer(p,{x:44,y:39});gatherAction(p,{node:"shell"});movePlayer(p,{x:48,y:38});coastMosaicAction(p,{},w);}
 assert.equal(residentRoutineAt(n,600,w).place,"reedbank");assert.equal(residentRoutineAt(n,1440+600,w).place,"observatory");
 assert.equal(residentCoastHistory(n).length,0);assert.match(ruleReply(w,n,"你去过月影芦苇滩吗？").reply,/没有/);
 let arrival=null,record=null,job=false;
 for(let i=0;i<32;i++){const before={x:n.x,y:n.y},last=w.seq;advanceLife(w,1000+i*7000);assert.ok(pathTo(before,n).length<=5);for(const e of w.events.filter(e=>e.id>last&&e.npcId==="ye")){if(e.eventType==="arrival"&&e.placeId==="reedbank")arrival=e;if(e.eventType==="residentCoastVisited"){record=e;assert.ok(arrival);assert.ok(e.at>=arrival.at+30);assert.equal(e.minutes,30);assert.equal(e.placeId,"reedbank");}if(e.eventType==="professionComplete")job=true;}}
 assert.ok(record);assert.equal(residentCoastHistory(n).length,1);assert.ok(job);
 const reply=ruleReply(w,n,"你去过月影芦苇滩吗？");assert.ok(reply.evidenceIds.includes(record.id));assert.equal(retrieve(n,"你去过月影芦苇滩吗？")[0].eventId,record.id);assert.equal(residentCoastHistory(JSON.parse(JSON.stringify(n)))[0].eventId,record.id);
});
test("coast records only true uninterrupted daytime leisure, never plan, first arrival or rain",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="ye");w.npcs=[n];w.minute=720;Object.assign(n,{x:22,y:38,location:"lighthouse",action:"wander",energy:90,satiety:90});
 residentCoastTick(w,new Map([[n.id,null]]),690);assert.equal(residentCoastHistory(n).length,0);
 w.conversation={participants:[{id:n.id}]};residentCoastTick(w,new Map([[n.id,"lighthouse"]]),690);assert.equal(residentCoastHistory(n).length,0);delete w.conversation;
 w.minute=1440+720;residentCoastTick(w,new Map([[n.id,"lighthouse"]]),w.minute-30);assert.equal(residentCoastHistory(n).length,0);
 w.minute=2*1440+720;residentCoastTick(w,new Map([[n.id,"lighthouse"]]),w.minute-30);assert.equal(residentCoastHistory(n).length,1);
 residentCoastTick(w,new Map([[n.id,"lighthouse"]]),w.minute-30);assert.equal(residentCoastHistory(n).length,1);
 assert.match(ruleReply(w,n,"你去过月影芦苇滩吗？").reply,/没有/);
});

test("travel bookmarks preserve actual passable cells, names, exact routes and a four-location limit",()=>{
 const w=initialWorld(),add=(name)=>travelBookmarkAction(w,{operation:"save",name});
 assert.throws(()=>travelBookmarkAction(w,{operation:"save",x:44,y:39}),/当前位置/);assert.throws(()=>add("a".repeat(17)),/16字/);
 add("起点");assert.equal(travelBookmarkView(w).entries[0].steps,0);assert.throws(()=>add("重复"),/已收藏/);
 for(const [x,y] of [[5,7],[19,7],[44,39]]){movePlayer(w,{x,y});add("风景"+x);}
 assert.equal(travelBookmarkView(w).count,4);movePlayer(w,{x:48,y:38});assert.throws(()=>add("第五处"),/已满/);
 const saved=JSON.parse(JSON.stringify(w)),mark=travelBookmarkView(saved).entries.find(r=>r.name==="起点"),path=movePlayer(saved,mark);assert.equal(path.length,mark.steps);assert.deepEqual([saved.player.x,saved.player.y],[12,12]);
 travelBookmarkAction(saved,{operation:"remove",id:mark.id});assert.equal(travelBookmarkView(saved).count,3);saved.player.travelBookmarks.push({id:"44,40",x:44,y:40,name:"无效",at:480});assert.equal(travelBookmarkView(saved).count,3);travelBookmarkAction(saved,{operation:"save"});assert.equal(travelBookmarkView(saved).entries.at(-1).name,"坐标 12,12");
});
test("public and private bookmarks remain isolated and same-account competing saves commit only once",async()=>{
 const {call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j;
 const req={type:"travelBookmark",operation:"save",name:"私人海岸",world:"public",revision:a.revision,playerRevision:a.playerRevision};
 const race=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);a=race.find(r=>r.status===200).j;
 assert.equal(travelBookmarkView(a.world).count,1);assert.equal(travelBookmarkView(a.world).entries[0].name,"私人海岸");assert.equal(a.model.globalUsed,0);
 const b=(await call("/api/state?world=public","guest")).j,privateSave=(await call("/api/state","owner")).j;assert.equal(travelBookmarkView(b.world).count,0);assert.equal(travelBookmarkView(privateSave.world).count,0);assert.ok(!JSON.stringify(b.world).includes("私人海岸"));
});

test("Blue's warm soup story requires actual post-acceptance craft and genuine hungry resident sharing before one reward",()=>{
 const w=initialWorld(),blue=w.npcs.find(n=>n.id==="lan"),bai=w.npcs.find(n=>n.id==="bai"),act=operation=>storyAction(w,{id:"warm-soup-story",operation}),cook=()=>economyAction(w,{operation:"craft",recipe:"riverSoup"});
 movePlayer(w,{x:19,y:7});w.player.inventory={silverfish:2,sunroot:2};cook();assert.equal(soupStoryView(w).status,"available");
 movePlayer(w,blue);act("accept");assert.throws(()=>act("finish"),/真实|实际/);
 movePlayer(w,bai);bai.satiety=20;shareMealAction(w,{npc:bai.id,item:"riverSoup"});assert.equal(soupStoryView(w).status,"accepted");
 movePlayer(w,{x:19,y:7});cook();const v=soupStoryView(w);assert.equal(v.status,"cooked");assert.ok(v.craftEventId>v.acceptedEventId);
 const xi=w.npcs.find(n=>n.id==="xi");movePlayer(w,xi);assert.throws(()=>shareMealAction(w,{npc:xi.id,item:"riverSoup"}),/目前不需要/);
 xi.satiety=25;const prior={x:xi.x,y:xi.y};Object.assign(xi,{x:1,y:23});movePlayer(w,{x:1,y:20});assert.throws(()=>shareMealAction(w,{npc:xi.id,item:"riverSoup"}),/尚未消耗/);assert.equal(w.player.inventory.riverSoup,1);Object.assign(xi,prior);movePlayer(w,xi);shareMealAction(w,{npc:xi.id,item:"riverSoup"});assert.equal(soupStoryView(w).status,"shared");assert.equal(soupStoryView(w).gain,65);
 movePlayer(w,blue);act("finish");const done=soupStoryView(w);assert.equal(done.status,"complete");assert.equal(w.player.coins,42);assert.equal(blue.relationships.player,6);assert.throws(()=>act("finish"),/奖励/);
 assert.deepEqual(w.events.at(-1).evidenceIds,[done.acceptedEventId,done.craftEventId,done.shareEventId]);assert.match(ruleReply(w,blue,"你记得暖汤故事吗？").reply,/汐舟/);assert.equal(soupStoryView(JSON.parse(JSON.stringify(w))).completionEventId,done.completionEventId);
});
test("warm soup story public craft and actual shared meal receipt are private; completion atomic and cannot double reward",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 const req=(s,type,extra)=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const doAct=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,req(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 let a=await state("owner");await state("guest");let blue=a.world.npcs.find(n=>n.id==="lan");
 a=await doAct("owner",a,"move",{x:blue.x,y:blue.y});a=await doAct("owner",a,"story",{id:"warm-soup-story",operation:"accept"});assert.equal(soupStoryView(a.world).status,"accepted");
 await db.prepare("UPDATE public_players SET revision=revision+1,state_json=json_set(state_json,'$.player.inventory',json(?)) WHERE user_id=?").bind(JSON.stringify({silverfish:1,sunroot:1}),"owner").run();
 a=await state("owner");a=await doAct("owner",a,"move",{x:19,y:7});a=await doAct("owner",a,"economy",{operation:"craft",recipe:"riverSoup"});
 const row=await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first(),w=JSON.parse(row.state_json);w.npcs.find(n=>n.id==="xi").satiety=20;
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1").bind(JSON.stringify(w)).run();a=await state("owner");const xi=a.world.npcs.find(n=>n.id==="xi");
 a=await doAct("owner",a,"move",{x:xi.x,y:xi.y});a=await doAct("owner",a,"shareMeal",{npc:xi.id,item:"riverSoup"});assert.equal(soupStoryView(a.world).status,"shared");
 blue=a.world.npcs.find(n=>n.id==="lan");a=await doAct("owner",a,"move",{x:blue.x,y:blue.y});const finish=req(a,"story",{id:"warm-soup-story",operation:"finish"});
 const race=await Promise.all([call("/api/action","owner",finish),call("/api/action","owner",finish)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);a=race.find(r=>r.status===200).j;assert.equal(a.world.player.coins,42);assert.equal(soupStoryView(a.world).status,"complete");
 const b=await state("guest");assert.equal(soupStoryView(b.world).status,"available");assert.equal(b.world.player.coins,30);assert.equal(b.world.npcs.find(n=>n.id==="lan").relationships.player,0);assert.equal(b.world.events.filter(e=>e.storyId==="warm-soup-story").length,0);assert.equal(b.model.globalUsed,0);
});

test("AI audit distinguishes a pending batch, effective authorized decision, actual movement and rule fallback",()=>{
 const w=initialWorld(),n=w.npcs[0],other=w.npcs[1];const plan={id:n.id,destination:"lighthouse",action:"wander",goal:"观察海边",say:"不要把说话放入审计"};
 assert.equal(residentPlanAuditView(w,n,1000),null);installLifePlan(w,{decisions:[plan]},"mock-audit",1000);
 let v=residentPlanAuditView(w,n,1000);assert.equal(v.state,"pending");assert.equal(v.proposed.destination,"lighthouse");assert.equal(v.effective,null);assert.equal(Object.hasOwn(v.proposed,"say"),false);
 advanceLife(w,1000);v=residentPlanAuditView(w,n,1000);assert.equal(v.reason,"model");assert.equal(v.effective.destination,"lighthouse");assert.equal(v.state,"executed");assert.equal(n.destination,"lighthouse");assert.notEqual(n.location,"lighthouse");
 assert.equal(residentPlanAuditView(w,other,1000).reason,"fallback");assert.equal(residentPlanAuditView(w,other,1000).proposed,null);assert.equal(w.lastDecision.residentPlans.length,w.npcs.length);
 assert.equal(residentPlanAuditView(JSON.parse(JSON.stringify(w)),n,1000).reason,"model");assert.equal(residentPlanAuditView(w,n,137000).state,"expired");
 installLifePlan(w,{decisions:[{...plan,destination:"park"}]},"new-mock",8000);v=residentPlanAuditView(w,n,8000);assert.equal(v.state,"pending");assert.equal(v.proposed.destination,"park");assert.equal(v.effective,null);
 advanceLife(w,200000);assert.equal(residentPlanAuditView(w,n,200000),null);
});
test("AI transparency reports exact career continuity protection then model execution without labeling a proposed trip as arrival",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="mi");w.npcs=[n];w.minute=570;
 Object.assign(n,{x:28,y:15,location:"bakery",action:"work",energy:80,satiety:80,professionDay:{day:0,minutes:30}});
 installLifePlan(w,{decisions:[{id:n.id,destination:"market",action:"wander",goal:"集市灵感"}]},"mock-audit",1000);
 advanceLife(w,1000);let v=residentPlanAuditView(w,n,1000);assert.equal(v.reason,"work");assert.equal(v.proposed.destination,"market");assert.equal(v.effective.destination,"bakery");assert.equal(n.location,"bakery");
 advanceLife(w,8000);v=residentPlanAuditView(w,n,8000);assert.equal(v.reason,"model");assert.equal(v.effective.destination,"market");assert.ok(n.destination==="market"||n.location==="market");
});

test("moon tide vase links actual low-tide shell, harvested flower and private furnishing without extra coins",()=>{
 const w=initialWorld(),craft=()=>houseAction(w,{operation:"craft",item:"moonVase"});
 movePlayer(w,{x:44,y:38});gatherAction(w,{node:"shell"});assert.equal(w.player.inventory.tideShell,1);
 movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant",item:"moonflower"});assert.equal(w.player.coins,22);
 assert.throws(()=>farmAction(w,{operation:"harvest",item:"moonflower"}),/尚未成熟/);
 for(let i=0;i<6;i++)advanceLife(w,1000+i*7000);
 farmAction(w,{operation:"harvest",item:"moonflower"});assert.equal(w.player.inventory.moonflower,2);
 assert.throws(craft,/工坊/);movePlayer(w,{x:36,y:8});
 assert.throws(()=>houseAction(w,{operation:"buy",item:"moonVase"}),/只能/);
 craft();assert.equal(w.player.coins,22);assert.deepEqual(w.player.inventory,{moonflower:1});
 assert.deepEqual(w.events.at(-1).inputs,{moonflower:1,tideShell:1});assert.equal(w.events.at(-1).itemId,"moonVase");
 const before=structuredClone(w);assert.throws(craft,/原料/);assert.deepEqual(w,before);
 movePlayer(w,{x:5,y:15});houseAction(w,{operation:"place",item:"moonVase",x:1,y:1});
 const saved=JSON.parse(JSON.stringify(w));assert.equal(houseView(saved).placements["1,1"],"moonVase");
 assert.equal(houseView(saved).available.moonVase,0);houseAction(saved,{operation:"remove",x:1,y:1});assert.equal(houseView(saved).available.moonVase,1);
 assert.equal(houseView(initialWorld()).owned.moonVase,0);
 saved.player.house.owned.moonVase=3;saved.player.inventory.tideShell=1;movePlayer(saved,{x:36,y:8});const capped=structuredClone(saved);
 assert.throws(()=>houseAction(saved,{operation:"craft",item:"moonVase"}),/拥有上限/);assert.deepEqual(saved,capped);
});
test("moon tide vase public craft uses private revision, private materials and bounded ownership",async()=>{
 const {db,call}=cadenceFixture(),body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=(await call("/api/state?world=public","owner")).j;
 const act=async(type,extra)=>{const r=await call("/api/action","owner",body(a,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 await act("move",{x:44,y:38});await act("gather",{node:"shell"});
 await act("move",{x:34,y:18});await act("farm",{operation:"plant",item:"moonflower"});
 // Advance the real game clock via the fixture's timed public ticks.
 for(let i=0;i<6;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();const r=await call("/api/action","owner",body(a,"ruleStep"));assert.equal(r.status,200,JSON.stringify(r.j));a=r.j}
 await act("farm",{operation:"harvest",item:"moonflower"});await act("move",{x:36,y:8});
 const request=body(a,"house",{operation:"craft",item:"moonVase"}),rs=await Promise.all([call("/api/action","owner",request),call("/api/action","owner",request)]);
 assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 const b=(await call("/api/state?world=public","guest")).j;a=(await call("/api/state?world=public","owner")).j;
 assert.equal(houseView(a.world).owned.moonVase,1);assert.equal(houseView(b.world).owned.moonVase,0);assert.ok(!b.world.events.some(e=>e.itemId==="moonVase"));assert.equal(a.model.globalUsed,0);
 assert.equal(houseView((await call("/api/state","owner")).j.world).owned.moonVase,0);
});

test("residents celebrate a verified completed three-day aspiration once in a natural rule conversation",()=>{
 const w=initialWorld(),all=new Map(),shared=new Set();let seq=0,count=0;
 for(let i=0;i<48*28;i++){
  advanceLife(w,1000+i*7000);
  for(const e of w.events.filter(e=>e.id>seq)){
   all.set(e.id,e);if(!e.aspirationExchange)continue;
   count++;const {npcId,completedEventId}=e.aspirationExchange,goal=all.get(completedEventId);
   assert.equal(goal.eventType,"aspirationCompleted");assert.equal(goal.npcId,npcId);assert.ok(goal.at<=e.openedAt);
   assert.equal(goal.evidenceIds.length,2);assert.ok(goal.evidenceIds.every(id=>id<completedEventId));
   assert.notEqual(Math.floor(all.get(goal.evidenceIds[0]).at/1440),Math.floor(all.get(goal.evidenceIds[1]).at/1440));
   assert.ok(!shared.has(completedEventId));shared.add(completedEventId);
   assert.equal(e.dialogue.length,4);assert.equal(e.source,"rule");assert.equal(e.dialogue[2].id,npcId);assert.match(e.dialogue[2].text,/完成了三日生活目标/);
   assert.match(e.dialogue[3].text,/恭喜你/);assert.match(e.topicLabel,/三日生活目标/);assert.equal(e.evidenceIds[0],completedEventId);
   assert.equal(e.evidenceSnapshots[0].eventId,completedEventId);assert.ok(!e.workExchange&&!e.reunionExchange&&!e.fairExchange&&!e.meetingEventId);
   for(const id of new Set(e.dialogue.map(l=>l.id)))assert.ok(w.npcs.find(n=>n.id===id).memory.some(m=>m.eventId===e.id&&m.evidenceIds[0]===completedEventId));
   assert.equal(w.npcs.find(n=>n.id===npcId).lastAspirationSharedEventId,completedEventId);
  }seq=w.seq;
 }
 assert.ok(count>=4);
});
test("aspiration dialogue refuses missing, mismatched, private, already shared and model-origin evidence",()=>{
 const make=()=>{const w=initialWorld();for(let i=0;i<245;i++)advanceLife(w,1000+i*7000);return {w,n:w.npcs.find(n=>n.id==="post"),proof:w.events.find(e=>e.id===628)}};
 for(const mutate of [f=>f.w.events=f.w.events.filter(e=>e.id!==628),f=>f.proof.npcId="bai",f=>f.proof.evidenceIds=[1,2],
   f=>f.n.lastAspirationSharedEventId=628,f=>f.w.conversation.dialogue[0].source="ai",
   f=>{f.proof.id=1000000628;for(const r of [f.n.aspiration,...f.n.aspirationHistory])if(r?.completedEventId===628)r.completedEventId=1000000628}]){
  const f=make();mutate(f);advanceLife(f.w,1000+245*7000);assert.equal(f.w.conversation?.aspirationExchange,undefined);
 }
 const f=make();advanceLife(f.w,1000+245*7000);assert.equal(f.w.conversation?.aspirationExchange?.snapshot.eventId,628);
 const saved=JSON.parse(JSON.stringify(f.w));advanceLife(saved,1000+246*7000);assert.equal(saved.events.find(e=>e.id===705).aspirationExchange.completedEventId,628);
});

test("scenic album preserves actual two-day outings after the daily record and log rotate, without exposing fellow traveler IDs",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 const send=(uid,s,operation)=>call("/api/action",uid,{world:"public",type:"scenicPair",day:s.world.scenicPair.day,playerRevision:s.playerRevision,operation,token:s.world.scenicPair.token});
 const move=async(uid,x,y)=>{const s=await state(uid),r=await call("/api/action",uid,{world:"public",type:"move",playerRevision:s.playerRevision,x,y});assert.equal(r.status,200);return r.j};
 let a=await move("owner",12,16),b=await move("guest",12,16),c=await state("other");
 assert.equal(a.world.scenicPair.album.count,0);assert.equal((await send("owner",a,"start")).status,200);
 b=await state("guest");assert.equal((await send("guest",b,"confirm")).status,200);a=await state("owner");b=await state("guest");c=await state("other");
 const first=a.world.scenicPair.album.history[0];assert.deepEqual(first,{day:0,placeId:"pond",at:480,eventId:a.world.scenicPair.eventId});
 assert.deepEqual(a.world.scenicPair.album.history,b.world.scenicPair.album.history);assert.equal(c.world.scenicPair.album.count,0);
 for(const x of [a,b,c]){assert.equal(x.world.scenicAlbumRecords,undefined);assert.equal(x.world.scenicPairRecord,undefined);assert.ok(!JSON.stringify(x.world.scenicPair.album).includes(a.world.player.publicId));assert.ok(!JSON.stringify(x.world.scenicPair.album).includes(b.world.player.publicId));}
 // Advance the clock and rotate the event window; the stored proof remains.
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',1440,'$.events',json('[]')) WHERE id=1").bind().run();
 a=await move("owner",6,26);c=await move("other",6,26);assert.equal(a.world.scenicPair.placeId,"park");assert.equal(a.world.scenicPair.count,0);assert.equal(a.world.scenicPair.album.count,1);
 assert.equal((await send("owner",a,"start")).status,200);c=await state("other");assert.equal((await send("other",c,"confirm")).status,200);
 a=await state("owner");b=await state("guest");c=await state("other");
 assert.deepEqual(a.world.scenicPair.album.stamps.map(s=>s.count),[1,1,0]);assert.equal(a.world.scenicPair.album.count,2);
 assert.deepEqual(b.world.scenicPair.album.history,[first]);assert.equal(c.world.scenicPair.album.count,1);assert.equal(c.world.scenicPair.album.history[0].placeId,"park");
 assert.equal(a.world.player.coins,30);assert.equal(a.model.globalUsed,0);assert.equal((await call("/api/state","owner")).j.world.scenicPair,undefined);
});
test("scenic album only restores an exact legacy completion, rejects malformed private receipts and bounds history to 28 completed outings",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 const a=await state("owner"),b=await state("guest"),ids=[a.world.player.publicId,b.world.player.publicId];
 const old={day:0,placeId:"pond",completedIds:ids,eventId:2};
 const legacy={id:2,at:480,day:0,eventType:"scenicPairCompleted",kind:"festival",placeId:"pond",participantsCount:2,text:"两位旅人实地同行"};
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.seq',2,'$.scenicPairRecord',json(?),'$.events',json(?)) WHERE id=1").bind(JSON.stringify(old),JSON.stringify([legacy])).run();
 assert.equal((await state("owner")).world.scenicPair.album.count,1);
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.events',json('[]')) WHERE id=1").bind().run();
 assert.equal((await state("owner")).world.scenicPair.album.count,0);
 const records=Array.from({length:35},(_,day)=>({day,placeId:["pond","park","forest"][day%3],at:day*1440+480,eventId:10+day,completedIds:ids}));
 records.push({...records.at(-1),eventId:1000000001},{...records.at(-1),completedIds:[ids[0],ids[0]],eventId:90},{...records.at(-1),placeId:"library",eventId:91});
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',51000,'$.seq',100,'$.scenicAlbumRecords',json(?)) WHERE id=1").bind(JSON.stringify(records)).run();
 const album=(await state("owner")).world.scenicPair.album;assert.equal(album.count,28);assert.equal(album.history[0].day,34);assert.equal(album.history.at(-1).day,7);assert.ok(album.history.every(r=>r.eventId<100&&r.placeId!=="library"));
 assert.equal((await state("other")).world.scenicPair.album.count,0);
});

test("scenic album retains the expanded history panel during ordinary world rerenders",()=>{
 const src=readFileSync("src/client.js","utf8"),start=src.indexOf("function scenicAlbumHTML("),end=src.indexOf("function scenicPairHTML(",start);
 let open=false;const context=vm.createContext({$:id=>id==="scenicAlbumDetails"?{open}:null,sites:{pond:{name:"星海池塘"}},esc:s=>String(s),dt:m=>String(m)});
 vm.runInContext(src.slice(start,end)+";this.render=scenicAlbumHTML",context);
 const v={album:{stamps:[{placeId:"pond",count:1}],history:[{placeId:"pond",at:480,eventId:2}],count:1,limit:28}};
 assert.match(context.render(v),/<details id="scenicAlbumDetails" ><summary>/);
 open=true;assert.match(context.render(v),/<details id="scenicAlbumDetails" open><summary>/);
 assert.match(context.render(v),/星海池塘 · 480/);
});

test("garden fireflies share exact seasonal weather and night window with the ninth observation, with reduced-motion still art",()=>{
 const ctx=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/climate.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\nthis.field=gardenFireflies",ctx);
 const w=initialWorld(),field=ctx.field,entry=()=>natureView(w).entries.find(s=>s.id==="garden-fireflies");
 assert.equal(natureView(w).total,13);
 for(let day=0;day<28;day++)for(let min of [0,1139,1140,1200,1319,1320,1439]){
  w.minute=day*1440+min;
  const c=climateAt(w.minute),expected=["spring","summer"].includes(c.season)&&["clear","cloud"].includes(c.weather)&&min>=1140&&min<1320;
  assert.equal(entry().available,expected);assert.equal(field(w.minute,0).length,expected?10:0);
 }
 const a=field(1140,0),b=field(1140,70);assert.notDeepEqual(a,b);
 assert.deepEqual(field(1140,0,true),field(1140,70,true));assert.ok(a.every(p=>p.x>16&&p.x<22&&p.y>13&&p.y<19&&p.light>=.5&&p.light<=1));
 w.minute=1140;assert.throws(()=>natureAction(w,{id:"garden-fireflies"}),/3 格内/);
 movePlayer(w,{x:18,y:15});w.minute=1139;assert.throws(()=>natureAction(w,{id:"garden-fireflies"}),/条件/);
 w.minute=1440+1140;assert.throws(()=>natureAction(w,{id:"garden-fireflies"}),/条件/);
 w.minute=1140;natureAction(w,{id:"garden-fireflies"});assert.equal(natureView(w).count,1);assert.equal(w.events.at(-1).placeId,"garden");assert.ok(postcardView(w).records.some(r=>r.id==="garden-fireflies"));
 natureAction(w,{id:"garden-fireflies"});assert.equal(natureView(w).count,1);assert.equal(w.player.coins,30);
 const restored=JSON.parse(JSON.stringify(w));assert.equal(natureView(restored).entries.find(s=>s.id==="garden-fireflies").record.at,1140);
});
test("public firefly observation is private and valid only on the shared clock",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 let a=await state("owner");await state("guest");
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',1140) WHERE id=1").bind().run();
 a=await state("owner");const req=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let r=await call("/api/action","owner",req(a,"move",{x:18,y:15}));assert.equal(r.status,200);a=r.j;
 r=await call("/api/action","owner",req(a,"nature",{id:"garden-fireflies"}));assert.equal(r.status,200);a=r.j;
 const b=await state("guest");assert.equal(natureView(a.world).count,1);assert.equal(natureView(b.world).count,0);assert.ok(!b.world.events.some(e=>e.observationId==="garden-fireflies"));
 assert.equal(a.model.globalUsed,0);assert.equal(natureView((await call("/api/state","owner")).j.world).count,0);assert.equal(a.world.player.coins,30);
 // Old eight observations remain recognizable after expanding the guide.
 const w=initialWorld();const notes=[
  ["pond-light",480],["park-rain",1440+480],["park-snow",21*1440+480],["meadow-morning",480],
  ["observatory-stars",1140],["spring-mist",480],["forest-chimes",480],["coast-dusk",1050]];
 w.player.natureNotes=notes.map(([id,at],i)=>({id,at,eventId:i+1}));const v=natureView(w);
 assert.equal(v.coastComplete,true);assert.equal(v.classicComplete,true);assert.equal(v.count,8);assert.equal(v.complete,false);
});

test("planning response distinguishes paid malformed, empty, partial, auxiliary-only and stale results without new calls",async()=>{
 const {db,call}=cadenceFixture(),original=globalThis.fetch;let calls=0,payload=null,stale=false;
 try {
  globalThis.fetch=async()=>{calls++;if(stale)await db.prepare("UPDATE public_worlds SET lease_token=NULL,lease_until_ms=0 WHERE id=1").bind().run();
   return new Response(JSON.stringify({model:"mock",choices:[{message:{content:typeof payload==="string"?payload:JSON.stringify(payload)}}],usage:{prompt_tokens:2000,completion_tokens:500,total_tokens:2500}}),{status:200})};
  const state=async()=>(await call("/api/state?world=public","owner")).j;
  let a=await state();const plan=async()=>{await db.prepare("UPDATE public_worlds SET last_plan_ms=? WHERE id=1").bind(Date.now()-120100).run();const r=await call("/api/action","owner",{type:"aiPlan",world:"public",revision:a.revision});assert.equal(r.status,200,JSON.stringify(r.j));a=r.j;return a};
  for(const p of ["bad JSON",{decisions:[]}]){
   payload=p;const r=await plan();assert.equal(r.planReady,true);assert.equal(r.planOutcome.acceptedResidents,0);assert.equal(r.planOutcome.residentCount,10);assert.equal(r.planOutcome.fallbackResidents,10);assert.equal(r.planOutcome.commission,false);assert.equal(r.usage.total,2500);assert.equal(r.advanced,false);assert.equal(r.planOutcome.executedResidents,undefined);
   const before=calls,tick=await call("/api/action","owner",{type:"ruleStep",world:"public",revision:r.revision});assert.equal(tick.j.world.lastDecision.source,"rule");assert.equal(calls,before);a=tick.j;
  }
  payload={decisions:[{id:"bai",destination:"park",action:"wander",goal:"看风景"}]};let r=await plan();
  assert.deepEqual([r.planOutcome.acceptedResidents,r.planOutcome.fallbackResidents,r.planOutcome.residentCount],[1,9,10]);assert.equal(r.advanced,false);
  payload={decisions:[],commission:{day:1,id:"post-bread"},exchange:[{id:"bai",text:"你好"},{id:"cheng",text:"你好呀"}],meeting:{ids:["bai","cheng"],destination:"park",topic:"ideas"}};
  r=await plan();assert.equal(r.planOutcome.acceptedResidents,0);assert.equal(r.planOutcome.commission,true);assert.equal(r.planOutcome.exchangeCandidate,true);assert.equal(r.planOutcome.meetingCandidate,true);assert.ok(r.world.aiDailyRequests.some(q=>q.id==="post-bread"));
  r=await plan();assert.equal(r.planOutcome.commission,false); // locked, cannot claim a duplicate
  stale=true;r=await plan();assert.ok(r.skipped);assert.equal(r.planReady,undefined);assert.equal(r.planOutcome,undefined);assert.equal(r.usage.total,2500);
  assert.equal(calls,6);assert.equal(r.model.used,6);assert.equal(r.model.globalUsed,6);
 }finally{globalThis.fetch=original}
});
test("manual AI outcome does not equate a valid proposal with actual execution when work is protected",async()=>{
 const {db,call}=cadenceFixture(),original=globalThis.fetch;const w=initialWorld();advanceLife(w,1000);advanceLife(w,8000);
 const mi=w.npcs.find(n=>n.id==="mi");assert.equal(professionView(w,mi).minutes,30);let count=0;
 await db.prepare("INSERT INTO towns(user_id,revision,state_json,updated_at) VALUES(?,0,?,?)").bind("owner",JSON.stringify(w),"now").run();
 try{
  globalThis.fetch=async()=>{count++;return new Response(JSON.stringify({model:"mock",choices:[{message:{content:JSON.stringify({decisions:[{id:"mi",destination:"market",action:"wander",goal:"集市灵感"}]})}}],usage:{total_tokens:750}}),{status:200});};
  const r=await call("/api/action","owner",{type:"aiStep",revision:0});
  assert.equal(r.status,200,JSON.stringify(r.j));assert.equal(r.j.planOutcome.acceptedResidents,1);assert.equal(r.j.planOutcome.fallbackResidents,9);assert.equal(r.j.planOutcome.executedResidents,0);assert.equal(r.j.advanced,true);assert.equal(r.j.world.lastDecision.protectedWorkCount,1);assert.equal(count,1);
 }finally{globalThis.fetch=original}
});
test("plan outcome text labels zero, partial, auxiliary candidate and expired receipts honestly; no additional billing",()=>{
 const src=readFileSync("src/client.js","utf8"),start=src.indexOf("function formatPlanOutcome("),end=src.indexOf("async function autoPlanTick(",start);
 const element={hidden:true},notices=[],ctx=vm.createContext({$:()=>element,show:s=>notices.push(s),model:{}});
 vm.runInContext(src.slice(start,end)+";this.format=formatPlanOutcome;this.report=reportPlanOutcome",ctx);
 const j={planReady:true,advanced:false,usage:{input:2000,output:500,total:2500},planOutcome:{residentCount:10,acceptedResidents:0,fallbackResidents:10}};
 assert.match(ctx.format(j),/本次未生成有效居民行动（0\/10）.*10 位居民使用规则补全.*本次请求 2500 tokens.*输入 2000 \/ 输出 500/);
 ctx.report(j);assert.equal(element.hidden,false);assert.match(element.textContent,/最近一次本机规划/);assert.doesNotMatch(notices[0],/规划已更新/);
 Object.assign(j.planOutcome,{acceptedResidents:1,fallbackResidents:9});assert.match(ctx.format(j),/有效居民行动 1\/10.*9 位规则补全.*等待下一次/);
 j.advanced=true;j.planOutcome.executedResidents=0;assert.match(ctx.format(j),/本节拍未转规则补全 0\/10/);
 j.advanced=false;Object.assign(j.planOutcome,{acceptedResidents:0,fallbackResidents:10,commission:true,exchangeCandidate:true,meetingCandidate:true});
 assert.match(ctx.format(j),/未生成有效居民行动.*已锁定明日委托.*暂存会面／对话建议，仍须引擎核验/);
 assert.match(ctx.format({usage:j.usage,skipped:"stale"}),/结果未应用.*2500 tokens/);
 assert.match(ctx.format({planReady:true,usage:{total:null}}),/采纳数未确认.*总量未返回/);
});

test("Xizhou tide letter requires genuine shell gift and affinity; actual leisure meetup links a personal memory",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="xi"),letter=()=>mailLetter(w,"xi-friend"),moment=()=>friendshipMomentView(w,n);
 assert.equal(letter().status,"locked");n.relationships.player=20;recordChat(w,n,{reply:"谢谢！"},"我送过潮音贝","rule");assert.equal(letter().status,"locked");n.relationships.player=0;
 movePlayer(w,{x:44,y:38});gatherAction(w,{node:"shell"});assert.equal(w.player.inventory.tideShell,1);
 movePlayer(w,n);economyAction(w,{operation:"gift",npc:n.id,item:"tideShell"});const gift=w.events.at(-1);assert.equal(n.relationships.player,7);assert.equal(letter().status,"locked");
 movePlayer(w,{x:28,y:15});for(let i=0;i<5;i++)economyAction(w,{operation:"buy",item:"honeyBread"});movePlayer(w,n);for(let i=0;i<5;i++)economyAction(w,{operation:"gift",npc:n.id,item:"honeyBread"});
 assert.equal(n.relationships.player,22);assert.equal(letter().status,"ready");assert.equal(letter().sourceEventId,gift.id);assert.equal(letter().text,undefined);
 movePlayer(w,{x:43,y:16});townMailAction(w,{id:"xi-friend",operation:"collect"});assert.equal(moment().unlocked,false);townMailAction(w,{id:"xi-friend",operation:"read"});assert.equal(moment().unlocked,true);assert.match(letter().text,/潮音贝/);
 movePlayer(w,n);assert.throws(()=>friendshipMomentAction(w,{npc:"xi",choice:"tide"}),/空闲/);
 for(let i=0;i<11;i++)advanceLife(w,1000+i*7000);assert.equal(w.minute,810);assert.equal(moment().free,true);
 movePlayer(w,n);const before=n.relationships.player,position=[n.x,n.y];assert.match(friendshipMomentAction(w,{npc:"xi",choice:"tide"}),/好感 \+5/);
 const record=moment().record;assert.equal(record.place,"park");assert.equal(n.relationships.player,before+5);assert.deepEqual([n.x,n.y],position);assert.equal(w.player.coins,15);
 assert.throws(()=>friendshipMomentAction(w,{npc:"xi",choice:"boat"}),/已经记录/);
 assert.deepEqual(ruleReply(w,n,"你记得我们的潮岸小聚吗？").evidenceIds,[record.eventId]);assert.deepEqual(ruleReply(w,w.npcs.find(x=>x.id==="bai"),"你记得我们的潮岸小聚吗？").evidenceIds,[]);
 const saved=JSON.parse(JSON.stringify(w));assert.deepEqual(friendshipMomentView(saved,saved.npcs.find(x=>x.id==="xi")).record,record);
});
test("public shell friendship letter and leisure moment remain private to the gifting traveler",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 let a=await state("owner");await state("guest");
 const act=async(type,extra={})=>{const r=await call("/api/action","owner",{type,world:"public",revision:a.revision,playerRevision:a.playerRevision,...extra});assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 await act("move",{x:44,y:38});await act("gather",{node:"shell"});
 const n=a.world.npcs.find(n=>n.id==="xi");await act("move",{x:n.x,y:n.y});await act("economy",{operation:"gift",npc:"xi",item:"tideShell"});
 await act("move",{x:28,y:15});for(let i=0;i<5;i++)await act("economy",{operation:"buy",item:"honeyBread"});await act("move",{x:n.x,y:n.y});for(let i=0;i<5;i++)await act("economy",{operation:"gift",npc:"xi",item:"honeyBread"});
 assert.equal(mailLetter(a.world,"xi-friend").status,"ready");assert.equal(mailLetter((await state("guest")).world,"xi-friend").status,"locked");
 await act("move",{x:43,y:16});await act("mail",{id:"xi-friend",operation:"collect"});await act("mail",{id:"xi-friend",operation:"read"});
 for(let i=0;i<11;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();await act("ruleStep")}
 const current=a.world.npcs.find(n=>n.id==="xi");await act("move",{x:current.x,y:current.y});
 const body={type:"friendshipMoment",world:"public",revision:a.revision,playerRevision:a.playerRevision,npc:"xi",choice:"boat"};
 const race=await Promise.all([call("/api/action","owner",body),call("/api/action","owner",body)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
 a=await state("owner");const b=await state("guest");assert.equal(friendshipMomentView(a.world,a.world.npcs.find(n=>n.id==="xi")).record.choice,"boat");assert.equal(friendshipMomentView(b.world,b.world.npcs.find(n=>n.id==="xi")).record,null);assert.equal(mailLetter(b.world,"xi-friend").status,"locked");
 assert.ok(!b.world.events.some(e=>e.letterId==="xi-friend"||e.eventType==="friendshipMoment"));assert.equal(a.model.globalUsed,0);
});


test("summer glow fish requires actual summer fair dusk, preserves cast and collectible evidence",()=>{
 const w=initialWorld(),act=(operation,data={})=>fishAction(w,{operation,...data});
 movePlayer(w,{x:12,y:17});const day=7*1440;
 for(const minute of [480,day+1139,day+1320,9*1440+1140,14*1440+1140]){w.minute=minute;assert.equal(fishAvailableAt("summerGlow",minute),false);assert.throws(()=>act("cast",{spot:"pond",item:"summerGlow"}),/条件/)}
 for(const minute of [day+1140,8*1440+1319])assert.equal(fishAvailableAt("summerGlow",minute),true);
 w.minute=day+1290;movePlayer(w,{x:12,y:14});assert.throws(()=>act("cast",{spot:"pond",item:"summerGlow"}),/可通行路线/);movePlayer(w,{x:12,y:17});act("cast",{spot:"pond",item:"summerGlow"});assert.equal(fishingView(w).remaining,60);
 w.minute+=30;assert.equal(fishAvailableAt("summerGlow",w.minute),false);assert.throws(()=>act("reel",{spot:"pond"}),/等待/);
 w.minute+=30;act("reel",{spot:"pond",item:"summerGlow"});assert.equal(w.player.inventory.summerGlow,1);assert.throws(()=>act("reel",{spot:"pond"}));
 movePlayer(w,{x:29,y:8});act("sell",{item:"summerGlow"});assert.equal(w.player.coins,38);assert.equal(w.player.inventory.summerGlow,undefined);assert.equal(collectionView(w).entries.find(e=>e.id==="summerGlow").count,1);
});


test("resident aquarium sight requires actual exhibit before continuous harbor stay, persists after rotation",()=>{
 const w=initialWorld(),xi=w.npcs.find(n=>n.id==="xi"),bai=w.npcs.find(n=>n.id==="bai");
 movePlayer(w,{x:17,y:25});w.player.inventory.silverfish=1;aquariumDonate(w,{item:"silverfish"});
 const exhibit=w.aquarium[0],start=w.minute;
 Object.assign(xi,{location:"harbor",x:17,y:25,action:"work"});delete xi.destination;delete xi.recovery;
 w.minute=start+30;residentAquariumTick(w,new Set(),start);assert.equal(residentAquariumHistory(w,xi).length,0);
 w.conversation={participants:[{id:xi.id}]};residentAquariumTick(w,new Set([xi.id]),start);assert.equal(residentAquariumHistory(w,xi).length,0);delete w.conversation;
 residentAquariumTick(w,new Set([xi.id]),start);let rows=residentAquariumHistory(w,xi);assert.equal(rows.length,1);assert.equal(rows[0].exhibitId,exhibit.eventId);assert.equal(rows[0].item,"silverfish");
 const e=w.events.find(e=>e.id===rows[0].eventId);assert.equal(navigationFixture().classifyLifeEvent(e,false).label,"居民水族见闻");assert.equal(navigationFixture().lifeEventSite(e).placeId,"harbor");
 w.minute+=30;residentAquariumTick(w,new Set([xi.id]),start+30);assert.equal(residentAquariumHistory(w,xi).length,1);
 w.events=[];assert.match(ruleReply(w,xi,"你见过水族展柜吗？").reply,/星池银鱼/);assert.deepEqual(ruleReply(w,xi,"你见过水族展柜吗？").evidenceIds,[e.id]);assert.match(ruleReply(w,bai,"你见过水族展柜吗？").reply,/还没有亲眼/);
 assert.equal(w.player.coins,30);assert.equal(w.player.inventory.silverfish,undefined);
});
test("natural harbor work observes real donated fish, empty aquarium does not produce witnesses",()=>{
 const w=initialWorld();movePlayer(w,{x:17,y:25});w.player.inventory.silverfish=1;aquariumDonate(w,{item:"silverfish"});
 const xi=w.npcs.find(n=>n.id==="xi");for(let i=0;i<8;i++)advanceLife(w,1000+i*7000);
 assert.ok(residentAquariumHistory(w,xi).some(r=>r.item==="silverfish"));
 const empty=initialWorld();for(let i=0;i<8;i++)advanceLife(empty,1000+i*7000);assert.ok(!empty.events.some(e=>e.eventType==="residentAquariumSighted"));
});


test("natural aquarium witness reaches another resident in a completed rule conversation only once",()=>{
 const w=initialWorld();movePlayer(w,{x:17,y:25});w.player.inventory.silverfish=1;aquariumDonate(w,{item:"silverfish"});
 const xi=w.npcs.find(n=>n.id==="xi");let last=0,shares=[];
 for(let i=0;i<48*14;i++){
  advanceLife(w,1000+i*7000);shares.push(...w.events.filter(e=>e.id>last&&e.aquariumExchange));last=w.seq;
 }
 const e=shares.find(e=>e.aquariumExchange.npcId===xi.id);assert.ok(e);
 const r=e.aquariumExchange;assert.equal(r.item,"silverfish");assert.equal(r.exhibitId,w.aquarium[0].eventId);assert.ok(e.dialogue.length>=2);assert.equal(e.dialogue[0].id,xi.id);assert.match(e.dialogue[0].text,/亲眼看到了/);assert.equal(e.dialogue[1].id,r.otherId);assert.match(e.dialogue[1].text,/你告诉我|你也看过/);
 assert.equal(shares.filter(e=>e.aquariumExchange.npcId===xi.id&&e.aquariumExchange.item==="silverfish").length,1);
 assert.ok(xi.aquariumShared.includes("silverfish"));assert.ok(e.evidenceIds.includes(r.sightEventId));assert.equal(navigationFixture().classifyLifeEvent(e,false).label,"水族见闻交流");
 const other=w.npcs.find(n=>n.id===r.otherId);assert.ok(!residentAquariumHistory(w,other).some(m=>m.eventId===r.sightEventId));
});


test("summer fishing outing joins actual garden observation and legal return without changing line",()=>{
 const w=initialWorld();movePlayer(w,{x:12,y:17});w.minute=7*1440+1140;
 assert.equal(summerFishingOuting(w),null);fishAction(w,{operation:"cast",spot:"pond",item:"summerGlow"});
 const original=structuredClone(w.player.fishing),v=summerFishingOuting(w);assert.equal(v.canVisit,true);assert.ok(v.garden.length>0);
 movePlayer(w,v.garden.at(-1));w.minute+=30;assert.deepEqual(w.player.fishing,original);assert.equal(summerFishingOuting(w).garden.length,0);
 natureAction(w,{id:"garden-fireflies"});const back=summerFishingOuting(w);assert.equal(back.collected,true);assert.equal(back.canVisit,false);assert.ok(back.back.length>0);
 movePlayer(w,back.back.at(-1));w.minute+=30;assert.equal(summerFishingOuting(w).stage,"ready");fishAction(w,{operation:"reel",spot:"pond"});assert.equal(w.player.inventory.summerGlow,1);assert.equal(summerFishingOuting(w),null);
 const late=initialWorld();movePlayer(late,{x:12,y:17});late.minute=7*1440+1290;fishAction(late,{operation:"cast",spot:"pond",item:"summerGlow"});assert.equal(summerFishingOuting(late).canVisit,true);
 late.minute+=30;assert.equal(summerFishingOuting(late).available,false);assert.equal(summerFishingOuting(late).stage,"waiting");late.minute+=30;assert.equal(summerFishingOuting(late).stage,"ready");fishAction(late,{operation:"reel",spot:"pond"});assert.equal(late.player.inventory.summerGlow,1);
 const rain=initialWorld();movePlayer(rain,{x:12,y:17});rain.minute=9*1440+1140;assert.throws(()=>fishAction(rain,{operation:"cast",spot:"pond",item:"summerGlow"}));assert.equal(summerFishingOuting(rain),null);
});


test("watering accelerates a real growing crop by exactly one tick and preserves independent plots",()=>{
 const w=initialWorld(),act=(operation,extra={})=>farmAction(w,{operation,...extra});
 movePlayer(w,{x:34,y:18});act("plant",{item:"starberry"});assert.equal(cropView(w).remaining,90);assert.equal(cropView(w).canWater,true);
 act("expand",{plot:"second"});act("plant",{plot:"second",item:"sunroot"});const before=w.player.coins;
 movePlayer(w,{x:12,y:12});assert.throws(()=>act("water"),/可通行路线/);movePlayer(w,{x:34,y:18});
 act("water",{item:"starberry",readyAt:0});assert.equal(cropView(w).remaining,60);assert.equal(cropView(w).watered,true);assert.equal(cropView(w,"second").remaining,60);assert.equal(w.player.coins,before);
 assert.throws(()=>act("water"),/尚未浇水/);w.minute+=30;assert.equal(cropView(w).progress,50);assert.equal(cropView(w,"second").canWater,false);assert.throws(()=>act("water",{plot:"second"}),/超过30分钟/);
 w.minute+=30;assert.equal(cropView(w).progress,100);act("harvest");act("harvest",{plot:"second"});assert.equal(w.player.inventory.starberry,2);assert.equal(w.player.inventory.sunroot,2);
 act("plant",{item:"sunroot"});assert.equal(cropView(w).canWater,true);assert.equal(cropView(w).watered,false);act("water");assert.equal(cropView(w).remaining,30);
 const saved=JSON.parse(JSON.stringify(w));assert.equal(cropView(saved).watered,true);assert.throws(()=>farmAction(saved,{operation:"water"}));
});
test("public watering uses private revision, one-time action and keeps both other traveler and private world separate",async()=>{
 const {call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:34,y:18});a=await act("owner",a,"farm",{operation:"plant",item:"starberry"});
 const req=body(a,"farm",{operation:"water",item:"starberry"}),rs=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(cropView(a.world).remaining,60);assert.equal(cropView(a.world).watered,true);assert.equal(cropView(b.world).stage,"empty");assert.ok(!b.world.events.some(e=>e.eventType==="farmWatered"));assert.equal(cropView((await call("/api/state","owner")).j.world).stage,"empty");assert.equal(a.model.globalUsed,0);
});


test("map nameplates resolve current resident and public visitor only, never change player state",()=>{
 const nav=navigationFixture(),w=initialWorld(),snapshot=structuredClone(w);
 assert.equal(nav.mapActorLabelTarget(w,"bai","private"),"resident");assert.equal(nav.mapActorLabelTarget(w,"player","private"),null);assert.equal(nav.mapActorLabelTarget(w,"remote-ghost","public"),null);
 assert.deepEqual(w,snapshot);w.visitors=[{id:"remote-abcd",name:"Test",x:12,y:12}];
 assert.equal(nav.mapActorLabelTarget(w,"remote-abcd","public"),"visitor");assert.equal(nav.mapActorLabelTarget(w,"remote-abcd","private"),null);w.visitors=[];assert.equal(nav.mapActorLabelTarget(w,"remote-abcd","public"),null);assert.equal(nav.mapActorLabelTarget(null,"bai","private"),null);
});


test("blue resident summer evening visit creates real firefly witness only after continuous eligible stay",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="lan");let last=0,records=[];
 for(let i=0;i<48*14;i++){advanceLife(w,1000+i*7000);if(i===21){movePlayer(w,{x:18,y:15});natureAction(w,{id:"garden-fireflies"})}records.push(...w.events.filter(e=>e.id>last&&e.eventType==="residentFireflySighted"));last=w.seq}
 const e=records.find(e=>e.npcId===n.id);assert.ok(e);assert.equal(Math.floor(e.at/1440),7);assert.equal(e.at%1440,1170);assert.equal(e.placeId,"garden");assert.equal(records.filter(e=>e.npcId===n.id).length,1);
 assert.equal(residentFireflyHistory(n)[0].eventId,e.id);assert.match(ruleReply(w,n,"你见过萤火夜舞吗？").reply,/亲眼看到了/);assert.deepEqual(ruleReply(w,n,"你见过萤火夜舞吗？").evidenceIds,[e.id]);
 assert.equal(navigationFixture().classifyLifeEvent(e,false).label,"居民萤火夜游");assert.equal(navigationFixture().lifeEventSite(e).placeId,"garden");
});
test("firefly witness rejects daylight, rain, arrival-only and conversation",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="lan");Object.assign(n,{location:"garden",x:18,y:15,action:"wander"});delete n.destination;delete n.recovery;
 for(const start of [7*1440+1110,9*1440+1140,7*1440+1320]){w.minute=start+30;residentFireflyTick(w,new Set([n.id]),start);assert.equal(residentFireflyHistory(n).length,0)}
 w.minute=7*1440+1170;residentFireflyTick(w,new Set(),w.minute-30);assert.equal(residentFireflyHistory(n).length,0);w.conversation={participants:[{id:n.id}]};residentFireflyTick(w,new Set([n.id]),w.minute-30);assert.equal(residentFireflyHistory(n).length,0);
});


test("public summer stroll unlocks only through actual shared harvest and private notes stay isolated",()=>{
 const w=initialWorld(),a=initialWorld(),b=initialWorld();delete w.player;const n=w.npcs.find(n=>n.id==="lan");
 const summer=7*1440+18*60;assert.equal(residentRoutineAt(n,summer,w).place,"plaza");
 Object.assign(a.player,{publicId:"A-test",x:16,y:11});Object.assign(b.player,{publicId:"B-test",x:16,y:11});
 communityGardenAction(a,{operation:"plant",day:0},w);communityGardenAction(b,{operation:"water",day:0,plantEventId:w.communityGardenRecord.plantEventId},w);
 w.minute+=90;a.minute=w.minute;communityGardenAction(a,{operation:"harvest",day:0,plantEventId:w.communityGardenRecord.plantEventId},w);
 assert.equal(residentRoutineAt(n,summer,w).place,"garden");assert.equal(residentRoutineAt(n,8*1440+18*60,w).place,"plaza");
 const view={...w,player:b.player,communityGarden:communityGardenView(w,b.player)};delete view.communityGardenRecord;assert.equal(residentRoutineAt(n,summer,view).place,"garden");
 const privateWorld=initialWorld();assert.equal(residentRoutineAt(n,summer,privateWorld).place,"plaza");
});

test("rainy day actual fishing and mushroom gathering produce a new meal, discovery and genuine pantry consumption",()=>{
 const w=initialWorld(),craft=()=>economyAction(w,{operation:"craft",recipe:"rainFishSoup"});
 for(let i=0;i<48;i++)advanceLife(w,1000+i*7000);
 assert.equal(climateAt(w.minute).weather,"rain");
 movePlayer(w,{x:12,y:17});fishAction(w,{operation:"cast",spot:"pond",item:"raincarp"});
 movePlayer(w,{x:8,y:28});gatherAction(w,{node:"mushroom"});assert.throws(craft,/柜台/);
 advanceLife(w,337000);advanceLife(w,344000);movePlayer(w,{x:12,y:17});fishAction(w,{operation:"reel",spot:"pond"});
 assert.deepEqual(w.player.inventory,{rainMushroom:1,raincarp:1});movePlayer(w,{x:19,y:7});craft();
 assert.deepEqual(w.player.inventory,{rainFishSoup:1});assert.equal(w.player.coins,30);assert.throws(craft,/缺少/);
 const id=w.events.at(-1).id;assert.equal(w.events.at(-1).itemId,"rainFishSoup");
 assert.equal(collectionView(w).entries.find(e=>e.id==="rainFishSoup").count,1);
 cafePantryDonate(w,{day:Math.floor(w.minute/1440),item:"rainFishSoup"});const record=cafePantryView(w).record;
 assert.equal(record.itemId,"rainFishSoup");assert.equal(w.player.inventory.rainFishSoup,undefined);
 const n=w.npcs.find(n=>n.id==="lan");Object.assign(n,{x:19,y:7,location:"cafe",action:"socialize",satiety:15,destination:null,recovery:null});delete n.lastTravelerMealDay;
 for(const other of w.npcs)if(other!==n)other.satiety=100;cafePantryTick(w);assert.equal(n.satiety,95);assert.equal(n.lastMeal.itemId,"rainFishSoup");assert.match(ruleReply(w,n,"你饿吗").reply,/雨湾鲜鱼汤/);
 assert.equal(cafePantryView(w).stock,0);assert.equal(collectionView(w).entries.find(e=>e.id==="rainFishSoup").count,1);assert.ok(npcLedgerView(w).days[0].balanced);assert.ok(record.eventId>id);
});
test("rain fish soup has private inventory and the public daily meal CAS limit",async()=>{
 const {db,call}=cadenceFixture(),ids=["owner","guest"],state=async id=>(await call("/api/state?world=public",id)).j;
 const body=(s,type,x)=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...x});
 for(const id of ids)await state(id);
 await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',19,'$.player.y',7,'$.player.inventory.raincarp',1,'$.player.inventory.rainMushroom',1) WHERE user_id='owner'").bind().run();
 const a=await state("owner"),request=body(a,"economy",{operation:"craft",recipe:"rainFishSoup"}),recipes=await Promise.all([call("/api/action","owner",request),call("/api/action","owner",request)]);
 assert.deepEqual(recipes.map(r=>r.status).sort(),[200,409]);assert.deepEqual((await state("owner")).world.player.inventory,{rainFishSoup:1});assert.equal((await state("guest")).world.player.inventory.rainFishSoup,undefined);
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.npcs[0].satiety',10) WHERE id=1").bind().run();
 for(const id of ids)await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',5,'$.player.y',7) WHERE user_id=?").bind(id).run();
 await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.inventory.honeyBread',1) WHERE user_id='guest'").bind().run();
 const states=await Promise.all(ids.map(state)),items=["rainFishSoup","honeyBread"],results=await Promise.all(ids.map((id,i)=>call("/api/action",id,body(states[i],"shareMeal",{npc:"bai",item:items[i]}))));
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);const winner=results[0].status===200?0:1,loser=1-winner,views=await Promise.all(ids.map(state));assert.equal(views[winner].world.npcs[0].satiety,winner===0?90:50);assert.equal(views[winner].world.player.inventory[items[winner]],undefined);assert.equal(views[loser].world.player.inventory[items[loser]],1);assert.equal(views[winner].model.globalUsed,0);
});

test("a natural pantry recipient shares real anonymous food with a neighbor, never creates a second recipient, and remembers it after log rotation",()=>{
 const w=initialWorld();for(let i=0;i<48;i++)advanceLife(w,1000+i*7000);
 movePlayer(w,{x:12,y:17});fishAction(w,{operation:"cast",spot:"pond",item:"raincarp"});movePlayer(w,{x:8,y:28});gatherAction(w,{node:"mushroom"});
 for(let i=48;i<50;i++)advanceLife(w,1000+i*7000);
 movePlayer(w,{x:12,y:17});fishAction(w,{operation:"reel",spot:"pond"});movePlayer(w,{x:19,y:7});economyAction(w,{operation:"craft",recipe:"rainFishSoup"});cafePantryDonate(w,{day:1,item:"rainFishSoup"});
 const lan=w.npcs.find(n=>n.id==="lan"),bai=w.npcs.find(n=>n.id==="bai");assert.deepEqual(residentPantryMeals(w,lan),[]);
 let last=w.seq,meals=[],shares=[];
 for(let i=50;i<48*9;i++){
  advanceLife(w,1000+i*7000);meals.push(...w.events.filter(e=>e.id>last&&e.mealOrigin==="cafePantry"));shares.push(...w.events.filter(e=>e.id>last&&e.pantryExchange));last=w.seq;
 }
 assert.equal(meals.length,1);assert.equal(meals[0].npcId,"lan");assert.equal(shares.length,1);const e=shares[0],m=meals[0];assert.deepEqual(e.pantryExchange,{npcId:"lan",otherId:"bai",item:"rainFishSoup",mealEventId:m.id,donationId:m.evidenceIds[0]});
 assert.deepEqual(e.evidenceIds.slice(0,2),[m.id,m.evidenceIds[0]]);assert.ok(e.dialogue.length>=2);assert.equal(e.dialogue[0].id,lan.id);assert.match(e.dialogue[0].text,/雨湾鲜鱼汤/);assert.equal(e.dialogue[1].id,bai.id);assert.match(e.dialogue[1].text,/帮到了你/);assert.ok(e.evidenceSnapshots.some(r=>r.eventId===m.id));assert.ok(!w.events.some(x=>x.id===m.id));
 const rows=residentPantryMeals(w,lan);assert.deepEqual(rows,[{item:"rainFishSoup",at:m.at,eventId:m.id,donationId:m.evidenceIds[0],gain:55,shared:true}]);assert.deepEqual(residentPantryMeals(w,bai),[]);
 const restored=JSON.parse(JSON.stringify(w));migrateWorld(restored);const l=restored.npcs.find(n=>n.id==="lan"),b=restored.npcs.find(n=>n.id==="bai");
 assert.deepEqual(residentPantryMeals(restored,l),rows);assert.deepEqual(ruleReply(restored,l,"你记得爱心餐架吗？").evidenceIds,[m.id]);assert.match(ruleReply(restored,l,"你记得爱心餐架吗？").reply,/雨湾鲜鱼汤.*55饱腹/);assert.deepEqual(ruleReply(restored,b,"你记得爱心餐架吗？").evidenceIds,[]);
});
test("pantry meal history rejects planned or private evidence, preserves five real public receipts independently of routine memory",()=>{
 const w=initialWorld(),n=w.npcs[0],base={at:480,kind:"meal",eventType:"travelerMeal",mealOrigin:"cafePantry",npcId:n.id,text:"匿名真实餐食",placeId:"cafe",itemId:"honeyBread",satietyGained:40};
 remember(n,{...base,id:1000000010,evidenceIds:[1]});remember(n,{...base,id:10,mealOrigin:undefined,evidenceIds:[1]});remember(n,{...base,id:11,npcId:"lan",evidenceIds:[1]});remember(n,{...base,id:12,evidenceIds:[13]});remember(n,{...base,id:13,satietyGained:99,evidenceIds:[1]});
 assert.deepEqual(residentPantryMeals(w,n),[]);
 for(let i=0;i<7;i++)remember(n,{...base,id:20+i*2,evidenceIds:[19+i*2]});
 for(let i=0;i<70;i++)remember(n,{id:100+i,at:480,text:"普通日常记录 "+i,kind:"rule"});
 assert.deepEqual(residentPantryMeals(w,n).map(r=>r.eventId),[32,30,28,26,24]);
});

test("warm soup story accepts actual pantry consumption only after the player's post-accept craft and persists after log and shelf replacement",()=>{
 const w=initialWorld(),blue=w.npcs.find(n=>n.id==="lan"),act=operation=>storyAction(w,{id:"warm-soup-story",operation}),view=()=>soupStoryView(w);
 movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant",item:"sunroot"});movePlayer(w,{x:12,y:17});fishAction(w,{operation:"cast",spot:"pond",item:"silverfish"});
 for(let i=0;i<2;i++)advanceLife(w,1000+i*7000);
 fishAction(w,{operation:"reel",spot:"pond"});movePlayer(w,{x:34,y:18});farmAction(w,{operation:"harvest"});
 for(let i=2;i<56;i++)advanceLife(w,1000+i*7000);
 movePlayer(w,blue);act("accept");movePlayer(w,{x:19,y:7});economyAction(w,{operation:"craft",recipe:"riverSoup"});cafePantryDonate(w,{day:1,item:"riverSoup"});
 const pending=view();assert.equal(pending.status,"cooked");assert.equal(pending.pantryState,"waiting");assert.equal(pending.held,0);assert.equal(w.player.coins,27);
 movePlayer(w,blue);assert.throws(()=>act("finish"),/实际/);assert.match(ruleReply(w,blue,"暖汤故事进度？").reply,/等待|等居民/);
 for(let i=56;i<72;i++)advanceLife(w,1000+i*7000);
 const shared=view();assert.equal(shared.status,"shared");assert.equal(shared.delivery,"pantry");assert.equal(shared.recipient,"lan");assert.equal(shared.gain,55);assert.equal(shared.shareEventId,pending.pantryReceiptId);assert.equal(shared.pantryStockId,pending.pantryStockId);
 const proof=w.soupPantryProofs[0];assert.equal(proof.mealId,shared.mealEventId);assert.deepEqual(Object.keys(proof).sort(),["gain","item","mealAt","mealId","recipient","stockId","stockedAt"].sort());
 for(let i=72;i<48*5;i++)advanceLife(w,1000+i*7000);
 // A different subsequent donation replaces the shelf. The old linked proof persists.
 movePlayer(w,{x:19,y:7});w.player.inventory.honeyBread=1;cafePantryDonate(w,{day:Math.floor(w.minute/1440),item:"honeyBread"});
 assert.ok(!w.events.some(e=>e.id===shared.mealEventId));assert.notEqual(cafePantryView(w).record.eventId,pending.pantryStockId);assert.equal(view().mealEventId,shared.mealEventId);
 movePlayer(w,blue);act("finish");assert.equal(view().status,"complete");assert.equal(w.player.coins,39);assert.equal(blue.relationships.player,6);assert.throws(()=>act("finish"),/奖励/);
 delete w.soupPantryProofs;assert.equal(soupStoryView(JSON.parse(JSON.stringify(w))).status,"complete");assert.equal(view().mealEventId,shared.mealEventId);
});
test("public pantry story uses only the donor's exact private receipt; another cooked story sees no credit, and finish is idempotent",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,req=(s,type,extra)=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const doAct=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,req(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 let a=await state("owner"),b=await state("guest");
 const row=await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first(),w=JSON.parse(row.state_json);
 for(let i=0;i<56;i++)advanceLife(w,1000+i*7000);
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1").bind(JSON.stringify(w)).run();
 for(const uid of ["owner","guest"]){
  let s=await state(uid),lan=s.world.npcs.find(n=>n.id==="lan");s=await doAct(uid,s,"move",{x:lan.x,y:lan.y});s=await doAct(uid,s,"story",{id:"warm-soup-story",operation:"accept"});
  await db.prepare("UPDATE public_players SET revision=revision+1,state_json=json_set(state_json,'$.player.inventory',json(?)) WHERE user_id=?").bind(JSON.stringify({silverfish:1,sunroot:1}),uid).run();
  s=await state(uid);s=await doAct(uid,s,"move",{x:19,y:7});s=await doAct(uid,s,"economy",{operation:"craft",recipe:"riverSoup"});
 }
 a=await state("owner");const donation=req(a,"cafePantryDonate",{day:1,item:"riverSoup"}),d=await Promise.all([call("/api/action","owner",donation),call("/api/action","owner",donation)]);
 assert.deepEqual(d.map(r=>r.status).sort(),[200,409]);a=await state("owner");b=await state("guest");const pending=soupStoryView(a.world);assert.equal(pending.pantryState,"waiting");assert.equal(soupStoryView(b.world).pantryState,undefined);assert.equal(b.world.player.soupStory.pendingPantry,undefined);
 assert.equal(soupStoryView((await call("/api/state","owner")).j.world).status,"available");
 // Only the shared engine advances while owner is absent. No private update is needed.
 for(let i=56;i<72;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();b=await doAct("guest",b,"ruleStep",{})}
 b=await state("guest");a=await state("owner");const shared=soupStoryView(a.world);assert.equal(shared.status,"shared");assert.equal(shared.delivery,"pantry");assert.equal(shared.pantryStockId,pending.pantryStockId);assert.equal(shared.shareEventId,pending.pantryReceiptId);assert.equal(soupStoryView(b.world).status,"cooked");assert.equal(b.world.player.inventory.riverSoup,1);
 assert.ok(!JSON.stringify(b.world.soupPantryProofs).includes(a.world.player.publicId));
 let lan=a.world.npcs.find(n=>n.id==="lan");b=await doAct("guest",b,"move",{x:lan.x,y:lan.y});assert.equal((await call("/api/action","guest",req(b,"story",{id:"warm-soup-story",operation:"finish"}))).status,400);
 a=await state("owner");a=await doAct("owner",a,"move",{x:lan.x,y:lan.y});const finish=req(a,"story",{id:"warm-soup-story",operation:"finish"}),race=await Promise.all([call("/api/action","owner",finish),call("/api/action","owner",finish)]);
 assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);a=await state("owner");assert.equal(a.world.player.coins,42);assert.equal(soupStoryView(a.world).status,"complete");assert.equal((await state("guest")).world.player.coins,30);assert.equal(a.model.globalUsed,0);
});
test("unmatched pantry proof, wrong recipe, and mere stocking cannot advance soup story; direct handoff remains valid while waiting",()=>{
 const w=initialWorld(),blue=w.npcs.find(n=>n.id==="lan"),bai=w.npcs.find(n=>n.id==="bai"),act=operation=>storyAction(w,{id:"warm-soup-story",operation});
 movePlayer(w,blue);act("accept");movePlayer(w,{x:19,y:7});w.player.inventory={silverfish:2,sunroot:2,rainFishSoup:1};economyAction(w,{operation:"craft",recipe:"riverSoup"});economyAction(w,{operation:"craft",recipe:"riverSoup"});
 cafePantryDonate(w,{item:"rainFishSoup",day:0});assert.equal(soupStoryView(w).pantryState,undefined);assert.equal(soupStoryView(w).status,"cooked");
 // Isolated fixture for next day; unrelated actual meal proof from another shelf.
 w.minute+=1440;delete w.cafePantry;w.soupPantryProofs=[{item:"riverSoup",stockId:2,stockedAt:480,mealId:3,mealAt:510,recipient:"lan",gain:50}];
 cafePantryDonate(w,{item:"riverSoup",day:1});assert.equal(soupStoryView(w).status,"cooked");assert.equal(soupStoryView(w).pantryState,"waiting");bai.satiety=20;movePlayer(w,bai);shareMealAction(w,{npc:bai.id,item:"riverSoup"});assert.equal(soupStoryView(w).delivery,"direct");assert.equal(soupStoryView(w).status,"shared");assert.equal(w.player.soupStory.pendingPantry,undefined);
});

test("winter snowy plaza lights and observation share exact window, are visual-only and preserve nine earlier notes",()=>{
 const ctx=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/climate.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\nthis.field=plazaSnowLights",ctx);
 const w=initialWorld(),field=ctx.field,entry=()=>natureView(w).entries.find(s=>s.id==="plaza-snowlight");
 assert.equal(natureView(w).total,13);
 for(let day=0;day<28;day++)for(const min of [0,1139,1140,1200,1319,1320,1439]){
  w.minute=day*1440+min;const c=climateAt(w.minute),expected=c.season==="winter"&&c.weather==="snow"&&min>=1140&&min<1320;
  assert.equal(entry().available,expected);assert.equal(field(w.minute,0).length,expected?4:0);
 }
 const at=21*1440+1140,lights=field(at,0);assert.equal(lights.length,4);assert.ok(lights.every(l=>l.flakes.length===7&&[9+15/32,14+15/32].includes(l.x)&&[6+12.5/32,13+12.5/32].includes(l.y)));assert.notDeepEqual(lights,field(at,70));assert.deepEqual(field(at,0,true),field(at,70,true));
 w.minute=at;movePlayer(w,{x:54,y:29});assert.throws(()=>natureAction(w,{id:"plaza-snowlight"}),/3 格内/);
 movePlayer(w,{x:12,y:10});w.minute=at-1;assert.throws(()=>natureAction(w,{id:"plaza-snowlight"}),/条件/);
 w.minute=22*1440+1140;assert.throws(()=>natureAction(w,{id:"plaza-snowlight"}),/条件/);
 w.minute=at;const existing=[["pond-light",480],["park-rain",1440+480],["park-snow",21*1440+480],["meadow-morning",480],["observatory-stars",1140],["spring-mist",480],["forest-chimes",480],["coast-dusk",1050],["garden-fireflies",1140]];
 w.player.natureNotes=existing.map(([id,at],i)=>({id,at,eventId:i+2}));w.seq=20;assert.ok(natureView(w).fireflyComplete);assert.equal(natureView(w).complete,false);
 natureAction(w,{id:"plaza-snowlight"});assert.equal(natureView(w).count,10);assert.equal(natureView(w).snowlightComplete,true);assert.equal(natureView(w).complete,false);assert.equal(w.events.at(-1).placeId,"plaza");assert.equal(w.player.coins,30);assert.equal(w.lanternContributors,undefined);
 w.minute=at+180;natureAction(w,{id:"plaza-snowlight"});assert.equal(natureView(w).count,10);assert.equal(field(w.minute,0).length,0);assert.ok(postcardView(w).records.some(r=>r.id==="plaza-snowlight"));assert.ok(natureView(JSON.parse(JSON.stringify(w))).fireflyComplete);
});
test("winter snowlight public observations use server clock and independent private collection without altering shared lantern progress",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,req=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner");await state("guest");const at=21*1440+1110;
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',?) WHERE id=1").bind(at).run();
 a=await state("owner");a=(await call("/api/action","owner",req(a,"move",{x:12,y:10}))).j;
 assert.equal((await call("/api/action","owner",req(a,"nature",{id:"plaza-snowlight",minute:at+30,weather:"snow"}))).status,400);
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',?) WHERE id=1").bind(at+30).run();a=await state("owner");
 const observe=req(a,"nature",{id:"plaza-snowlight"}),r=await Promise.all([call("/api/action","owner",observe),call("/api/action","owner",observe)]);
 assert.deepEqual(r.map(x=>x.status).sort(),[200,409]);a=await state("owner");const b=await state("guest");assert.equal(natureView(a.world).count,1);assert.equal(natureView(b.world).count,0);assert.equal(a.world.lantern.count,0);assert.equal(b.world.lantern.count,0);
 assert.ok(!b.world.events.some(e=>e.observationId==="plaza-snowlight"));assert.equal(natureView((await call("/api/state","owner")).j.world).count,0);assert.equal(a.model.globalUsed,0);
});

test("two public travelers share an actual fish catch, preserve ordinary daily caps, and the recipient can donate to aquarium without fake catch",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,req=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra={})=>{const r=await call("/api/action",uid,req(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 let a=await state("giver"),b=await state("receiver"),c=await state("third");assert.equal(travelerBasketView(a.world).capacity,20);assert.equal(travelerBasketView(a.world).fishCapacity,10);
 // Legacy three-slot basket retains its existing contents when first expanded.
 const old=initialWorld();old.travelerBasket={starberry:1,sunroot:2,honeyBread:1};assert.equal(travelerBasketView(old).total,4);assert.equal(travelerBasketView(old).fishTotal,0);
 a=await act("giver",a,"move",{x:12,y:17});a=await act("giver",a,"fish",{operation:"cast",spot:"pond",item:"silverfish"});
 await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();
 a=await act("giver",a,"ruleStep");a=await act("giver",a,"fish",{operation:"reel",spot:"pond"});assert.equal(a.world.player.inventory.silverfish,1);assert.ok(a.world.events.some(e=>e.eventType==="fishCaught"&&e.itemId==="silverfish"));
 a=await act("giver",a,"move",{x:14,y:10});const deposit=req(a,"travelerBasket",{operation:"deposit",item:"silverfish",day:0});
 const dr=await Promise.all([call("/api/action","giver",deposit),call("/api/action","giver",deposit)]);assert.deepEqual(dr.map(r=>r.status).sort(),[200,409]);a=await state("giver");assert.equal(a.world.player.inventory.silverfish,undefined);assert.equal(travelerBasketView(a.world).fishTotal,1);
 assert.equal((await call("/api/action","giver",req(a,"travelerBasket",{operation:"deposit",item:"starberry",day:0}))).status,400);
 b=await state("receiver");c=await state("third");b=await act("receiver",b,"move",{x:14,y:10});c=await act("third",c,"move",{x:14,y:10});b=await state("receiver");c=await state("third");
 const take=(s)=>req(s,"travelerBasket",{operation:"take",item:"silverfish",day:0}),claims=await Promise.all([call("/api/action","receiver",take(b)),call("/api/action","third",take(c))]);assert.deepEqual(claims.map(r=>r.status).sort(),[200,409]);
 const winner=claims[0].status===200?"receiver":"third",loser=winner==="receiver"?"third":"receiver";b=await state(winner);c=await state(loser);
 assert.equal(b.world.player.inventory.silverfish,1);assert.equal(c.world.player.inventory.silverfish,undefined);assert.equal(travelerBasketView(b.world).fishTotal,0);assert.equal(b.world.player.coins,30);assert.ok(!b.world.events.some(e=>e.eventType==="fishCaught"));assert.equal(fishingView(b.world).stage,"idle");
 b=await act(winner,b,"move",{x:17,y:25});b=await act(winner,b,"aquariumDonate",{item:"silverfish"});assert.equal(aquariumView(b.world).contributed,1);assert.equal(aquariumView((await state("giver")).world).count,1);assert.equal(aquariumView((await state("giver")).world).contributed,0);assert.equal(b.world.player.inventory.silverfish,undefined);assert.equal(collectionView(b.world).entries.find(e=>e.id==="silverfish").count,1);
 const privateState=(await call("/api/state",winner)).j;assert.equal(travelerBasketView(privateState.world).fishTotal,0);assert.equal(privateState.world.player.inventory.silverfish,undefined);assert.equal(b.model.globalUsed,0);
});
test("seasonal fish already held can be shared across days, respect per-fish capacity and shared daily limits",()=>{
 const shared=initialWorld();delete shared.player;const a=initialWorld();a.player.publicId="fixture";a.player.x=14;a.player.y=10;a.player.inventory={summerGlow:3,sunroot:1};
 const op=(operation,item)=>travelerBasketAction(a,{operation,item,day:Math.floor(shared.minute/1440)},shared);
 assert.equal(fishAvailableAt("summerGlow",shared.minute),false);op("deposit","summerGlow");assert.equal(shared.travelerBasket.summerGlow,1);assert.throws(()=>op("deposit","sunroot"),/今日/);
 shared.minute+=1440;a.minute=shared.minute;op("deposit","summerGlow");assert.equal(shared.travelerBasket.summerGlow,2);shared.minute+=1440;a.minute=shared.minute;assert.throws(()=>op("deposit","summerGlow"),/已满/);assert.equal(a.player.inventory.summerGlow,1);
 op("take","summerGlow");assert.equal(a.player.inventory.summerGlow,2);assert.equal(shared.travelerBasket.summerGlow,1);shared.travelerBasket.stareel=1;assert.throws(()=>op("take","stareel"),/今日/);
 assert.ok(!a.events.some(e=>e.eventType==="fishCaught"));
});

test("postal bulletin is published only after actual two-stop route and holds verified same-day and since-last-issue public facts, not private chat",()=>{
 const w=initialWorld(),post=w.npcs.find(n=>n.id==="post"),blue=w.npcs.find(n=>n.id==="lan");let last=0,issues=[],events=new Map();
 for(let i=0;i<48*14;i++){
  if(i===60){recordChat(w,blue,{reply:"私聊内容不应见报"},"秘密玩家消息","rule");}
  advanceLife(w,1000+i*7000);for(const e of w.events.filter(e=>e.id>last))events.set(e.id,e);last=w.seq;
  const r=postalBulletinHistory(w)[0];
  if(r&&r.eventId!==issues.at(-1)?.eventId){
   const done=events.get(r.eventId);assert.equal(done.eventType,"professionComplete");assert.equal(done.npcId,"post");assert.deepEqual(done.evidenceIds,r.stops.map(s=>s.eventId));assert.deepEqual(done.postalStops,r.stops.map(s=>s.place));assert.equal(done.at,r.at);
   for(const stop of r.stops){const e=events.get(stop.eventId);assert.equal(e.eventType,"postalStop");assert.equal(e.placeId,stop.place);assert.equal(e.minutes,30);}
   for(const h of r.highlights){const e=events.get(h.eventId);assert.ok(e);assert.equal(e.at,h.at);if(h.carry){const prior=issues.at(-1);assert.equal(prior.day,r.day-1);assert.deepEqual(r.priorIssue,{eventId:prior.eventId,at:prior.at});assert.equal(Math.floor(h.at/1440),r.day-1);assert.ok(h.at>prior.at&&h.eventId>prior.eventId);assert.equal(r.highlights.filter(x=>x.carry).length,1)}else assert.equal(Math.floor(h.at/1440),r.day);assert.ok(h.eventId<r.eventId);assert.ok(!JSON.stringify(h).includes("秘密"));assert.ok(!Object.hasOwn(h,"text"));assert.match(postalBulletinHeadline(w,h),/实际完成|购买|真实会话/);}
   issues.push(r);
  }
 }
 assert.equal(issues[0].day,1);assert.equal(issues[0].at,2460);assert.equal(issues[0].highlights.length,3);assert.deepEqual(issues[0].highlights.map(h=>h.kind),["work","trade","conversation"]);
 assert.equal(new Set(issues.map(r=>r.day)).size,issues.length);assert.equal(postalBulletinHistory(w).length,7);assert.deepEqual(postalBulletinHistory(w).map(r=>r.eventId),issues.slice(-7).reverse().map(r=>r.eventId));
 const latest=postalBulletinHistory(w)[0],old=postalBulletinHistory(w).at(-1);assert.ok(!w.events.some(e=>e.id===old.eventId));assert.equal(postalBulletinHistory(JSON.parse(JSON.stringify(w))).at(-1).eventId,old.eventId);
 assert.match(ruleReply(w,post,"星灯镇报").reply,/最新一期/);assert.deepEqual(ruleReply(w,post,"星灯镇报").evidenceIds,[latest.eventId]);
 assert.match(ruleReply(w,blue,"星灯镇报").reply,/小邮整理/);
});
test("town bulletin rejects malformed or private highlights and isolates each world without leaking personal chat",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 let a=await state("owner");await state("guest");const row=await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first(),w=JSON.parse(row.state_json);
 for(let i=0;i<66;i++)advanceLife(w,1000+i*7000);
 const post=w.npcs.find(n=>n.id==="post"),r=postalBulletinHistory(w)[0];assert.ok(r);post.bulletins[0].highlights.unshift({eventId:1000000001,at:r.at,kind:"work",residentIds:["bai"],placeId:"library",text:"private"});
 assert.equal(postalBulletinHistory(w)[0].highlights.length,3);assert.ok(!JSON.stringify(postalBulletinHistory(w)).includes("private"));
 // Remove the bogus fixture before saving; actual shared issue only.
 post.bulletins[0].highlights.shift();await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1").bind(JSON.stringify(w)).run();
 a=await state("owner");const b=await state("guest");assert.deepEqual(postalBulletinHistory(a.world),postalBulletinHistory(b.world));assert.equal(postalBulletinHistory((await call("/api/state","owner")).j.world).length,0);assert.equal(a.model.globalUsed,0);assert.equal(a.world.player.coins,30);
});

test("leisure visuals require an actual active arrival receipt and settled feet, not an intention, profession or completed trip",()=>{
 const w=initialWorld(),v=n=>({x:n.x*32+16,y:n.y*32+16,pose:{moving:false}});
 for(const n of w.npcs){
  const h=hobbyView(w,n),place=h.places[0],p=PLACES_FOR_TEST(place);
  Object.assign(n,{x:p.x,y:p.y,location:place,action:h.action,goal:"休闲爱好 · "+h.label});
  w.hobbyTrip={id:n.id,place,phase:"walking",eventId:100,arrivedEventId:101};
  assert.notEqual(residentActivityVisual(w,n,v(n))?.kind,"hobby-"+n.id);
  w.hobbyTrip.phase="staying";assert.notEqual(residentActivityVisual(w,n,v(n))?.kind,"hobby-"+n.id);
  w.events=[{id:101,eventType:"hobbyArrived",npcId:n.id,placeId:place,evidenceIds:[100]}];
  const snap=JSON.stringify(w),a=residentActivityVisual(w,n,v(n));
  assert.deepEqual(a,{kind:"hobby-"+n.id,label:h.label,icon:h.icon,professional:false});assert.equal(JSON.stringify(w),snap);
  assert.equal(residentActivityVisual(w,n,{...v(n),pose:{moving:true}}),null);
  w.conversation={participants:[{id:n.id}]};assert.equal(residentActivityVisual(w,n,v(n)),null);delete w.conversation;
  delete w.hobbyTrip;assert.notEqual(residentActivityVisual(w,n,v(n))?.kind,"hobby-"+n.id);w.events=[];
 }
 function PLACES_FOR_TEST(id){return ({pond:{x:12,y:16},garden:{x:18,y:15},market:{x:29,y:8},park:{x:6,y:25},harbor:{x:17,y:25},meadow:{x:43,y:31},cafe:{x:19,y:7}})[id]}
});

test("town bulletin bridges the midnight boundary once with actual retained prior-edition facts and original date",()=>{
 const w=initialWorld(),post=w.npcs.find(n=>n.id==="post");
 for(let i=0;i<100;i++)advanceLife(w,1000+i*7000);
 const missing=structuredClone(w);delete missing.npcs.find(n=>n.id==="post").bulletins;
 advanceLife(missing,1000+100*7000);assert.equal(postalBulletinHistory(missing)[0].eventId,290);
 assert.ok(postalBulletinHistory(missing)[0].highlights.every(h=>!h.carry&&Math.floor(h.at/1440)===2));
 for(let i=100;i<102;i++)advanceLife(w,1000+i*7000);
 const [r,prior]=postalBulletinHistory(w),carry=r.highlights.find(h=>h.carry),event=w.events.find(e=>e.id===carry.eventId);
 assert.deepEqual([prior.eventId,prior.at,r.eventId,r.at],[217,2460,290,3510]);
 assert.deepEqual(r.priorIssue,{eventId:217,at:2460});assert.equal(r.highlights.length,3);
 assert.deepEqual(carry,{eventId:237,at:2700,kind:"conversation",residentIds:["bai","cheng"],placeId:"library",carry:true});
 assert.equal(event.at,2700);assert.equal(event.kind,"social");assert.equal(event.location,"library");assert.ok(!prior.highlights.some(h=>h.eventId===237));
 assert.equal(r.highlights.filter(h=>Math.floor(h.at/1440)===r.day).length,2);
 assert.match(postalBulletinHeadline(w,carry),/上期之后.*白曦与橙璃.*月影图书馆/);
 assert.match(ruleReply(w,post,"星灯镇报").reply,/21:00.*上期之后/);
 assert.deepEqual(postalBulletinHistory(JSON.parse(JSON.stringify(w))),postalBulletinHistory(w));
 const saved=structuredClone(post.bulletins);
 for(const alter of [
  p=>p[0].priorIssue.eventId--,
  p=>p[0].highlights.find(h=>h.carry).at=2460,
  p=>p[0].highlights.find(h=>h.carry).eventId=217,
  p=>p[0].highlights.find(h=>h.carry).at=1400,
  p=>p[0].highlights.find(h=>h.carry).eventId=1000000001,
  p=>p.splice(1,1)
 ]){
  post.bulletins=structuredClone(saved);alter(post.bulletins);assert.equal(postalBulletinHistory(w)[0].highlights.filter(h=>h.carry).length,0);
 }
 post.bulletins=structuredClone(saved);
 post.bulletins[0].highlights.unshift({...carry,eventId:231,at:2610});assert.equal(postalBulletinHistory(w)[0].highlights.filter(h=>h.carry).length,1);
 post.bulletins=structuredClone(saved);
 // The earliest retained issue preserves the original cutoff even after
 // its preceding issue has rotated out; it does not depend on the event feed.
 for(let i=102;i<48*9;i++)advanceLife(w,1000+i*7000);
 const oldest=postalBulletinHistory(w).at(-1);assert.equal(postalBulletinHistory(w).length,7);
 assert.equal(oldest.eventId,290);assert.deepEqual(oldest.priorIssue,{eventId:217,at:2460});assert.ok(!w.events.some(e=>e.id===237));assert.equal(postalBulletinHistory(w).flatMap(x=>x.highlights).filter(h=>h.eventId===237&&h.carry).length,1);
 assert.deepEqual(postalBulletinHistory(JSON.parse(JSON.stringify(w))).at(-1),oldest);
});

test("actual hobby arrival unlocks one personal conversation, not a false hobby completion or shared need gain",()=>{
 const w=initialWorld();for(let i=0;i<8;i++)advanceLife(w,1000+i*7000);
 const n=w.npcs.find(n=>n.id==="cheng");movePlayer(w,n);
 localHobbyInviteAction(w,{npc:n.id,place:"plaza"});
 assert.throws(()=>hobbyCompanionAction(w,{npc:n.id,arrivalId:w.hobbyTrip.eventId}),/真实爱好/);
 for(let i=8;i<10;i++)advanceLife(w,1000+i*7000);
 const v=hobbyCompanionView(w,n),arrival=w.events.find(e=>e.id===v.active.arrivalId),data={npc:n.id,arrivalId:v.active.arrivalId};
 assert.equal(arrival.eventType,"hobbyArrived");assert.equal(v.near,false);
 assert.throws(()=>hobbyCompanionAction(w,data),/3格/);movePlayer(w,n);
 assert.throws(()=>hobbyCompanionAction(w,{...data,arrivalId:data.arrivalId-1}),/真实爱好/);
 assert.equal(hobbyCompanionView(w,n).ready,true);
 const before=structuredClone(n),trip=structuredClone(w.hobbyTrip),coins=w.player.coins;
 assert.match(hobbyCompanionAction(w,data),/好感 \+3/);assert.deepEqual(w.hobbyTrip,trip);
 for(const key of ["x","y","energy","satiety","social","goal","action","location"])assert.deepEqual(n[key],before[key]);
 assert.equal(w.player.coins,coins);assert.equal(n.relationships.player,3);assert.equal(hobbyView(w,n).last,null);
 const r=hobbyCompanionRecord(w,n),e=w.events.find(e=>e.id===r.eventId);
 assert.equal(r.place,"plaza");assert.equal(r.arrivalId,arrival.id);assert.deepEqual(e.evidenceIds,[arrival.id]);assert.equal(e.eventType,"hobbyCompanion");
 assert.equal(navigationFixture().classifyLifeEvent(e,false).scope,"mine");assert.equal(navigationFixture().lifeEventSite(e).placeId,"plaza");
 assert.throws(()=>hobbyCompanionAction(w,data),/已记录/);assert.equal(n.relationships.player,3);
 advanceLife(w,1000+10*7000);assert.equal(hobbyView(w,n).last.place,"plaza");assert.equal(hobbyCompanionView(w,n).active,null);
 assert.deepEqual(ruleReply(w,n,"你还记得我们的爱好交流吗").evidenceIds,[r.eventId]);assert.equal(retrieve(n,"爱好交流")[0].eventId,r.eventId);
 assert.deepEqual(hobbyCompanionRecord(JSON.parse(JSON.stringify(w)),n),r);
});
test("public hobby companion uses shared arrival evidence with atomic revisions, independent personal memories and identical shared state",async()=>{
 const {db,call}=cadenceFixture(),state=async id=>(await call("/api/state?world=public",id)).j;
 await state("owner");await state("guest");
 const shared=initialWorld();for(let i=0;i<8;i++)advanceLife(shared,1000+i*7000);const n=shared.npcs.find(n=>n.id==="cheng");movePlayer(shared,n);localHobbyInviteAction(shared,{npc:n.id,place:"plaza"});
 for(let i=8;i<10;i++)advanceLife(shared,1000+i*7000);
 const arrivalId=shared.hobbyTrip.arrivedEventId;delete shared.player;delete shared.quest;for(const r of shared.npcs){delete r.relationships.player;r.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(shared)).run();
 const request=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner"),b=await state("guest");const data={npc:"cheng",arrivalId};
 assert.equal((await call("/api/action","owner",request(a,"hobbyCompanion",{...data,arrivalId:arrivalId-1}))).status,400);
 a=(await call("/api/action","owner",request(a,"move",{x:19,y:7}))).j;
 assert.equal((await call("/api/action","owner",request(a,"hobbyCompanion",data))).status,400);
 a=(await call("/api/action","owner",request(a,"move",{x:12,y:10}))).j;
 const q=request(a,"hobbyCompanion",data),res=await Promise.all([call("/api/action","owner",q),call("/api/action","owner",q)]);
 assert.deepEqual(res.map(r=>r.status).sort(),[200,409]);a=await state("owner");b=await state("guest");
 const resident=x=>x.world.npcs.find(n=>n.id==="cheng"),r=hobbyCompanionRecord(a.world,resident(a));
 assert.ok(r.eventId>=1000000000);assert.equal(r.arrivalId,arrivalId);assert.equal(resident(a).relationships.player,3);
 assert.equal(hobbyCompanionRecord(b.world,resident(b)),null);assert.equal(resident(b).relationships.player,0);
 assert.ok(!resident(b).memory.some(m=>m.type==="hobbyCompanion"));assert.ok(!b.world.events.some(e=>e.eventType==="hobbyCompanion"));
 b=(await call("/api/action","guest",request(b,"move",{x:12,y:10}))).j;b=(await call("/api/action","guest",request(b,"hobbyCompanion",data))).j;
 assert.equal(resident(b).relationships.player,3);assert.ok(hobbyCompanionRecord(b.world,resident(b)));assert.equal(b.model.globalUsed,0);
 const actual=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);assert.deepEqual(actual,shared);
 const privateState=(await call("/api/state","owner")).j;assert.equal(hobbyCompanionRecord(privateState.world,resident(privateState)),null);
});

test("southern tide bank offers existing bass and eel only at high tide and honors the original cast across tide reversal",()=>{
 const w=initialWorld(),spot="reedbank",op=(operation,item="moonbass",extra={})=>fishAction(w,{operation,spot,item,...extra});
 assert.deepEqual(fishOfferView(w,spot).map(o=>o.id),["moonbass","stareel"]);
 assert.equal(fishAvailableAt("moonbass",480),true);assert.equal(fishAvailableAt("moonbass",480,spot),false);
 assert.equal(fishAvailableAt("silverfish",600,spot),false);assert.equal(fishAvailableAt("stareel",1140,spot),true);assert.equal(fishAvailableAt("stareel",600,spot),false);
 movePlayer(w,{x:46,y:39});assert.throws(()=>op("cast"),/涨潮/);
 w.minute=1440+870;assert.equal(coastTide(w.minute).low,false);
 movePlayer(w,{x:19,y:7});assert.throws(()=>op("cast"),/附近/);
 movePlayer(w,{x:46,y:39});assert.throws(()=>op("cast","silverfish"),/鱼种/);
 assert.throws(()=>op("cast","stareel"),/夜晚/);
 op("cast");assert.equal(fishingView(w).spot,spot);assert.equal(fishingView(w).remaining,60);
 w.minute+=30;assert.equal(coastTide(w.minute).low,true);assert.equal(fishingView(w).stage,"waiting");assert.throws(()=>op("reel"),/等待/);
 w.minute+=30;assert.equal(fishingView(w).stage,"ready");movePlayer(w,{x:17,y:25});assert.throws(()=>fishAction(w,{operation:"reel",spot:"harbor"}),/没有/);
 movePlayer(w,{x:46,y:39});op("reel");assert.equal(w.player.inventory.moonbass,1);
 const e=w.events.find(e=>e.eventType==="fishCaught");assert.equal(e.placeId,"reedbank");assert.equal(e.itemId,"moonbass");assert.equal(navigationFixture().lifeEventSite(e).placeId,"reedbank");assert.throws(()=>op("reel"),/没有/);assert.throws(()=>op("cast"),/涨潮/);
 assert.equal(aquariumView(w).total,5);assert.equal(travelerBasketView(w).fishCapacity,10);
 w.minute=1440+1200;w.player.inventory.starberry=1;op("cast","stareel",{bait:"starberry"});assert.equal(fishingView(w).remaining,60);assert.equal(w.player.inventory.starberry,undefined);
});
test("shared tide bank uses current shared revisions and keeps private hooked lines across clock changes",async()=>{
 const {db,call}=cadenceFixture(),state=async id=>(await call("/api/state?world=public",id)).j;
 await state("owner");await state("guest");
 const w=initialWorld();for(let i=0;i<61;i++)advanceLife(w,1000+i*7000);assert.equal(w.minute,2310);delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(w)).run();
 const request=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra}),act=async(id,s,type,extra={})=>{const r=await call("/api/action",id,request(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 let a=await state("owner"),b=await state("guest");a=await act("owner",a,"move",{x:46,y:39});b=await act("guest",b,"move",{x:46,y:39});
 const cast={operation:"cast",spot:"reedbank",item:"moonbass"},reel={operation:"reel",spot:"reedbank",item:"moonbass"};
 a=await act("owner",a,"fish",cast);assert.equal(fishingView(a.world).remaining,60);assert.equal(fishingView(b.world).stage,"idle");
 const oldB=b;b=await act("guest",b,"ruleStep");assert.equal(b.world.minute,2340);
 assert.equal((await call("/api/action","guest",request(oldB,"fish",cast))).status,409);
 assert.equal((await call("/api/action","guest",request(b,"fish",cast))).status,400);
 assert.equal((await call("/api/action","owner",request(a,"fish",reel))).status,409);
 await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();b=await act("guest",b,"ruleStep");a=await state("owner");
 assert.equal(fishingView(a.world).stage,"ready");a=await act("owner",a,"fish",reel);assert.equal(a.world.player.inventory.moonbass,1);
 b=await state("guest");assert.equal(b.world.player.inventory.moonbass,undefined);assert.equal(fishingView(b.world).stage,"idle");assert.ok(!b.world.events.some(e=>e.eventType==="fishCaught"));assert.equal(b.model.globalUsed,0);
});

test("completed garden album persists across a new crop and matches only the traveler's actual role receipts",()=>{
 const shared=initialWorld(),a=initialWorld(),b=initialWorld();delete shared.player;delete shared.quest;
 for(const x of [a,b]){x.seq=1000000000;movePlayer(x,{x:16,y:11});}
 a.player.publicId="flower-a";b.player.publicId="flower-b";
 let tick=0;const step=()=>advanceLife(shared,1000+tick++*7000);
 const action=(x,operation)=>{x.minute=shared.minute;const v=communityGardenView(shared,x.player);return communityGardenAction(x,{operation,day:v.day,plantEventId:v.plantEventId},shared)};
 action(a,"plant");assert.equal(communityGardenHarvestHistory(shared).length,0);action(b,"water");
 for(let i=0;i<3;i++)step();action(b,"harvest");
 const first=communityGardenHarvestHistory(shared)[0];assert.equal(first.harvestedAt-first.wateredAt,90);
 assert.deepEqual(communityGardenHarvestAlbum(shared,a.player)[0].myRoles.map(x=>x.operation),["plant"]);
 assert.deepEqual(communityGardenHarvestAlbum(shared,b.player)[0].myRoles.map(x=>x.operation),["water","harvest"]);
 assert.deepEqual(communityGardenHarvestAlbum(shared,{publicId:"unrelated"})[0].myRoles,[]);
 assert.ok(!JSON.stringify(communityGardenHarvestHistory(shared)).includes("flower-"));
 for(const x of [a,b]){x.minute=shared.minute;travelerBasketAction(x,{operation:"take",item:"starberry",day:0},shared)}
 // Legacy saves before this update retain only the latest cycle. Recover it
 // faithfully at the next planting instead of fabricating earlier cycles.
 delete shared.communityGardenHarvests;
 while(tick<48)step();action(b,"plant");
 assert.deepEqual(communityGardenHarvestHistory(shared),[first]);assert.equal(communityGardenView(shared,a.player).harvestAlbum.length,1);
 action(a,"water");for(let i=0;i<3;i++)step();action(a,"harvest");
 const va=communityGardenHarvestAlbum(shared,a.player),vb=communityGardenHarvestAlbum(shared,b.player);
 assert.equal(va.length,2);assert.deepEqual(va.map(r=>r.myRoles.map(x=>x.operation)),[["water","harvest"],["plant"]]);assert.deepEqual(vb.map(r=>r.myRoles.map(x=>x.operation)),[["plant"],["water","harvest"]]);
 assert.equal(shared.travelerBasket.starberry,2);assert.equal(a.player.coins,26);assert.equal(b.player.coins,26);assert.equal(a.player.inventory.starberry,1);assert.equal(b.player.inventory.starberry,1);
 assert.deepEqual(communityGardenHarvestAlbum(JSON.parse(JSON.stringify(shared)),JSON.parse(JSON.stringify(a.player))),va);
 assert.deepEqual(communityGardenHarvestAlbum(shared,{gardenReceipt:{...a.player.gardenReceipt,at:a.player.gardenReceipt.at-1}})[0].myRoles,[]);
 const saved=structuredClone(shared.communityGardenHarvests);
 shared.communityGardenHarvests=[...saved,{...first,plantEventId:1,harvestedAt:first.wateredAt+30},{...first,plantEventId:2,cancelEventId:3},{...first,plantEventId:3}];
 assert.equal(communityGardenHarvestHistory(shared).length,2);assert.ok(gardenPrivateReceipts(a.player,shared.minute).length<=28);
});

test("public garden album is projected without contributor IDs while real private receipts persist per player and world",async()=>{
 const {db,call}=cadenceFixture(),state=async id=>(await call("/api/state?world=public",id)).j;
 const req=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra}),act=async(id,s,type,extra={})=>{const r=await call("/api/action",id,req(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 const garden=(id,s,operation)=>act(id,s,"communityGarden",{operation,day:s.world.communityGarden.day,plantEventId:s.world.communityGarden.plantEventId});
 let a=await state("owner"),b=await state("guest");a=await act("owner",a,"move",{x:16,y:11});b=await act("guest",b,"move",{x:16,y:11});a=await garden("owner",a,"plant");b=await state("guest");b=await garden("guest",b,"water");
 for(let i=0;i<3;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();b=await act("guest",b,"ruleStep");}
 b=await garden("guest",b,"harvest");a=await state("owner");
 const va=a.world.communityGarden.harvestAlbum,vb=b.world.communityGarden.harvestAlbum;
 assert.equal(va.length,1);assert.deepEqual(va[0].myRoles.map(r=>r.operation),["plant"]);assert.deepEqual(vb[0].myRoles.map(r=>r.operation),["water","harvest"]);
 assert.equal(va[0].harvestEventId,vb[0].harvestEventId);assert.equal(va[0].quantity,2);assert.ok(!JSON.stringify(vb).includes(a.world.player.publicId));assert.ok(!Object.hasOwn(b.world,"communityGardenHarvests"));assert.ok(!Object.hasOwn(b.world,"communityGardenRecord"));assert.ok(!Object.hasOwn(b.world.player,"planterId"));
 assert.deepEqual((await state("owner")).world.communityGarden.harvestAlbum,va);
 assert.equal((await call("/api/state","owner")).j.world.player.gardenReceipts,undefined);
 assert.equal(a.model.globalUsed,0);
});

test("nearby hobby quick opportunity shows only current legal suggestions and actual unrecorded arrived exchanges, without any state change",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="cheng");
 assert.equal(quickHobbyOpportunity(null,"cheng"),null);assert.equal(quickHobbyOpportunity(w,"not-real"),null);
 for(let i=0;i<8;i++)advanceLife(w,1000+i*7000);
 assert.equal(n.location,"cafe");assert.equal(quickHobbyOpportunity(w,n.id),null);movePlayer(w,n);
 const before=JSON.stringify(w),choice=quickHobbyOpportunity(w,n.id);assert.equal(choice.kind,"suggestion");assert.ok(choice.choices.some(c=>c.kind==="local"&&c.place==="plaza"));
 assert.equal(JSON.stringify(w),before);
 n.satiety=49;assert.equal(quickHobbyOpportunity(w,n.id),null);n.satiety=JSON.parse(before).npcs.find(a=>a.id===n.id).satiety;
 localHobbyInviteAction(w,{npc:n.id,place:"plaza"});assert.equal(quickHobbyOpportunity(w,n.id),null);
 for(let i=8;i<10;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.hobbyTrip.phase,"staying");assert.equal(quickHobbyOpportunity(w,n.id),null);movePlayer(w,n);
 const h=quickHobbyOpportunity(w,n.id),snap=JSON.stringify(w);assert.equal(h.kind,"exchange");assert.equal(h.arrivalId,w.hobbyTrip.arrivedEventId);assert.equal(h.place,"plaza");assert.match(h.question,/花草笔记/);assert.equal(JSON.stringify(w),snap);
 const events=w.events;w.events=events.filter(e=>e.id!==h.arrivalId);assert.equal(quickHobbyOpportunity(w,n.id),null);w.events=events;
 w.conversation={participants:[{id:n.id}]};assert.equal(quickHobbyOpportunity(w,n.id),null);delete w.conversation;
 hobbyCompanionAction(w,{npc:n.id,arrivalId:h.arrivalId});assert.equal(quickHobbyOpportunity(w,n.id),null);
 advanceLife(w,1000+10*7000);assert.equal(quickHobbyOpportunity(w,n.id),null);assert.ok(hobbyCompanionRecord(w,n));
});

test("returned field books unlock only real in-library reading discussions with Bai, durable private evidence and bounded affinity",()=>{
 const w=initialWorld(),bai=w.npcs.find(n=>n.id==="bai"),id="water-pages",act=(operation,extra={})=>libraryTrailAction(w,{id,operation,...extra}),v=()=>libraryTrailView(w).books.find(b=>b.id===id);
 assert.throws(()=>act("discuss"),/归还/);movePlayer(w,{x:5,y:7});act("borrow");movePlayer(w,{x:12,y:16});act("read");movePlayer(w,{x:5,y:7});act("return");
 let proof=v().record.returnEventId;assert.equal(v().canDiscuss,false);assert.throws(()=>act("discuss",{returnEventId:proof}),/白曦/);
 for(let i=0;i<4;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.minute,600);assert.equal(v().canDiscuss,true);
 assert.throws(()=>act("discuss",{returnEventId:proof+1}),/凭证/);
 movePlayer(w,{x:12,y:16});assert.equal(v().canDiscuss,false);movePlayer(w,bai);
 const state=structuredClone(w);act("discuss",{returnEventId:proof});const r=v().discussion;
 assert.equal(r.gain,2);assert.equal(r.returnEventId,proof);assert.equal(bai.relationships.player,2);assert.equal(w.player.coins,state.player.coins);
 assert.equal(bai.action,state.npcs[0].action);assert.equal(bai.energy,state.npcs[0].energy);assert.equal(bai.socialLevel,state.npcs[0].socialLevel);
 assert.throws(()=>act("discuss",{returnEventId:proof}),/已经/);assert.equal(navigationFixture().lifeEventSite(w.events.at(-1)).placeId,"library");assert.equal(navigationFixture().classifyLifeEvent(w.events.at(-1),false).scope,"mine");
 for(let i=0;i<80;i++)remember(bai,{id:10000+i,at:w.minute,kind:"rule",text:"日常杂项"});
 assert.equal(retrieve(bai,"记得阅读交流吗")[0].eventId,r.eventId);assert.deepEqual(ruleReply(w,bai,"阅读交流").evidenceIds,[r.eventId]);
 assert.deepEqual(ruleReply(w,w.npcs[1],"阅读交流").evidenceIds,[]);
 const saved=JSON.parse(JSON.stringify(w));assert.deepEqual(libraryTrailView(saved).books[0].discussion,r);
 saved.player.libraryDiscussions[id].returnEventId++;assert.equal(libraryTrailView(saved).books[0].discussion,null);
});

test("public librarian reading discussion uses current shared version, exactly once and never shares private receipts or memories",async()=>{
 const {db,call}=cadenceFixture(),state=async id=>(await call("/api/state?world=public",id)).j;
 const request=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra}),act=async(id,s,type,extra={})=>{const r=await call("/api/action",id,request(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 let a=await state("owner"),b=await state("guest");
 const book={id:"water-pages"};
 a=await act("owner",a,"move",{x:5,y:7});a=await act("owner",a,"libraryTrail",{...book,operation:"borrow"});a=await act("owner",a,"move",{x:12,y:16});a=await act("owner",a,"libraryTrail",{...book,operation:"read"});a=await act("owner",a,"move",{x:5,y:7});a=await act("owner",a,"libraryTrail",{...book,operation:"return"});
 for(let i=0;i<4;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();b=await act("guest",b,"ruleStep");}
 const now=await state("owner"),v=libraryTrailView(now.world).books[0];assert.equal(v.canDiscuss,true);
 const discuss={...book,operation:"discuss",returnEventId:v.record.returnEventId};assert.equal((await call("/api/action","owner",request(a,"libraryTrail",discuss))).status,409);
 const req=request(now,"libraryTrail",discuss),both=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(both.map(r=>r.status).sort(),[200,409]);a=both.find(r=>r.status===200).j;
 assert.ok(libraryTrailView(a.world).books[0].discussion);assert.equal(a.world.npcs[0].relationships.player,2);b=await state("guest");assert.equal(libraryTrailView(b.world).books[0].record,null);assert.equal(b.world.npcs[0].relationships.player,0);assert.ok(!b.world.events.some(e=>e.eventType==="libraryBookDiscussed"));assert.ok(!b.world.npcs[0].memory.some(m=>m.type==="libraryDiscussion"));assert.equal(a.model.globalUsed,0);
});

test("ingredient guides derive missing inputs, actual crop maturation, current fish lines and seasonal gather conditions without mutating the save",()=>{
 const w=initialWorld(),guide=(recipe,id)=>recipeIngredientGuide(w,recipe).find(r=>r.id===id),status=(r,id)=>guide(r,id).sources[0],before=JSON.stringify(w);
 assert.equal(status("starberryTart","starberry").target,"first");assert.match(status("starberryTart","starberry").status,/空地.*4 星币/);
 assert.match(status("starberryTart","honeyBread").status,/3 星币.*可购买/);
 assert.match(status("rainFishSoup","rainMushroom").status,/雨天/);assert.equal(status("rainFishSoup","rainMushroom").travel,false);
 assert.equal(status("rainFishSoup","raincarp").travel,false);assert.equal(status("riverSoup","silverfish").travel,true);
 assert.equal(JSON.stringify(w),before);assert.deepEqual(recipeIngredientGuide(w,"unknown"),[]);
 movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant",item:"starberry"});assert.match(status("starberryTea","starberry").status,/还需 90/);
 farmAction(w,{operation:"water",item:"starberry"});assert.match(status("starberryTea","starberry").status,/还需 60/);
 w.minute+=60;assert.match(status("starberryTea","starberry").status,/已成熟/);farmAction(w,{operation:"harvest",item:"starberry"});assert.equal(guide("starberryTea","starberry"),undefined);
 movePlayer(w,{x:12,y:17});fishAction(w,{operation:"cast",spot:"pond",item:"silverfish"});
 assert.match(status("riverSoup","silverfish").status,/已有鱼线.*30/);assert.match(status("herbFishStew","moonbass").status,/已有星池银鱼鱼线/);assert.equal(status("herbFishStew","moonbass").target,"pond");
 w.minute+=30;assert.match(status("riverSoup","silverfish").status,/已咬钩/);fishAction(w,{operation:"reel",spot:"pond"});assert.equal(guide("riverSoup","silverfish"),undefined);
 w.minute=1440+480;assert.equal(status("rainFishSoup","rainMushroom").travel,true);assert.equal(status("rainFishSoup","raincarp").travel,true);movePlayer(w,{x:8,y:28});gatherAction(w,{node:"mushroom"});assert.equal(guide("rainFishSoup","rainMushroom"),undefined);delete w.player.inventory.rainMushroom;assert.match(status("rainFishSoup","rainMushroom").status,/今日已采集/);
});
test("ingredient guides prioritize actual stored supplies but never count them as ready in the backpack",()=>{
 const w=initialWorld();w.player.house={owned:{chest:1},placements:{"1,1":"chest"},storage:{starberry:1}};
 const v=recipeIngredientGuide(w,"starberryTea")[0];assert.equal(v.missing,1);assert.equal(v.sources[0].kind,"chest");assert.match(v.sources[0].status,/箱内 1/);assert.equal(v.sources[1].kind,"farm");assert.equal(w.player.inventory.starberry,undefined);
 w.player.inventory.starberry=1;assert.deepEqual(recipeIngredientGuide(w,"starberryTea"),[]);delete w.player.inventory.starberry;
 w.player.house.placements={};assert.equal(recipeIngredientGuide(w,"starberryTea")[0].sources[0].kind,"farm");
 w.player.secondPlot=true;w.player.crop={kind:"sunroot",plantedAt:w.minute,readyAt:w.minute+60};w.player.crop2={kind:"starberry",plantedAt:w.minute-90,readyAt:w.minute};assert.equal(recipeIngredientGuide(w,"starberryTea")[0].sources[0].target,"second");assert.match(recipeIngredientGuide(w,"starberryTea")[0].sources[0].status,/已成熟/);
});

test("actual loaf cargo visual follows loaded receipt through transport, café display and sale, without altering world or NPC gait",()=>{
 const w=initialWorld(),step=i=>advanceLife(w,1000+i*7000),v=()=>cafeDeliveryVisual(w);
 for(let i=0;i<55;i++)step(i);assert.equal(v(),null);
 step(55);const a=v(),snap=JSON.stringify(w);assert.equal(a.phase,"transit");assert.equal(a.carrierId,"lan");assert.equal(a.at,w.minute);assert.equal(a.label,"携带蜜果面包 ×1");assert.equal(JSON.stringify(w),snap);
 assert.equal(cafeDeliveryVisual({...w,cafeParcel:{...w.cafeParcel,loadEventId:1000000001}}),null);
 const corrupted=structuredClone(w);corrupted.events.find(e=>e.id===a.eventId).itemId="starberry";assert.equal(cafeDeliveryVisual(corrupted),null);
 const rotated=structuredClone(w);rotated.events=[];assert.deepEqual(cafeDeliveryVisual(rotated),a);
 rotated.npcs.find(n=>n.id==="lan").memory=[];assert.equal(cafeDeliveryVisual(rotated),null);
 for(let i=56;i<59;i++){step(i);assert.equal(v().phase,"transit");assert.equal(w.npcs.find(n=>n.id==="lan").destination,"cafe");}
 step(59);const b=v();assert.equal(b.phase,"cafe");assert.equal(b.loadEventId,a.eventId);assert.equal(b.eventId,w.cafeParcel.arrivalEventId);assert.equal(b.status,"实际已卸货 · 等待居民购买");
 assert.deepEqual(cafeDeliveryVisual({...w,events:[],npcs:w.npcs.map(n=>({...n,memory:[]}))}),b);
 assert.equal(cafeDeliveryVisual({...w,cafeParcel:{...w.cafeParcel,arrivedAt:w.minute+30}}),null);
 assert.deepEqual(cafeDeliveryVisual(JSON.parse(JSON.stringify(w))),b);
 let sale=null;
 for(let i=60;i<104;i++){step(i);sale=w.events.find(e=>e.eventType==="npcTrade"&&e.evidenceIds?.includes(b.eventId));if(sale)break;}
 assert.ok(sale);assert.equal(v(),null);assert.equal(cafeDeliveryVisual({...w,cafeParcel:{day:1,loadedAt:a.at,loadEventId:a.eventId,phase:"transit",departed:true}}),null);
});

test("diverted parcel carries the actual loaf even off route, removes visual only on returned receipt",()=>{
 const {w,carrier,plans}=cafeSupplyFixture();advance(w,plans,"rule");const a=cafeDeliveryVisual(w);assert.equal(a.phase,"transit");
 w.minute+=30;Object.assign(carrier,{x:23,y:15,destination:"library",action:"walk"});cafeSupplyTick(w);assert.deepEqual(cafeDeliveryVisual(w),a);
 w.minute+=30;Object.assign(carrier,{x:28,y:15,location:"bakery",action:"work"});delete carrier.destination;cafeSupplyTick(w);assert.equal(cafeDeliveryVisual(w),null);
});

test("public seasonal ingredient exchange uses actual harvests, shared recipes and one common daily limit",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,req=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra={})=>{const r=await call("/api/action",uid,req(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 let a=await state("giver"),b=await state("receiver");
 assert.equal(travelerBasketView(a.world).ingredientCapacity,4);assert.equal(travelerBasketView(a.world).capacity,20);
 a=await act("giver",a,"move",{x:56,y:12});a=await act("giver",a,"gather",{node:"mint"});
 assert.equal(a.world.player.inventory.pineMint,1);a=await act("giver",a,"move",{x:14,y:10});
 const d=req(a,"travelerBasket",{operation:"deposit",item:"pineMint",day:0}),dr=await Promise.all([call("/api/action","giver",d),call("/api/action","giver",d)]);assert.deepEqual(dr.map(x=>x.status).sort(),[200,409]);a=await state("giver");assert.equal(a.world.player.inventory.pineMint,undefined);
 assert.equal((await call("/api/action","giver",req(a,"travelerBasket",{operation:"deposit",item:"sunroot",day:0}))).status,400);
 b=await state("receiver");const info=recipeIngredientGuide(b.world,"pineMintTea",true).find(m=>m.id==="pineMint");assert.equal(info.sources[0].kind,"basket");assert.equal(info.sources[0].travel,true);assert.equal(recipeIngredientGuide(b.world,"pineMintTea").find(m=>m.id==="pineMint").sources[0].kind,"gather");
 b=await act("receiver",b,"move",{x:14,y:10});b=await act("receiver",b,"travelerBasket",{operation:"take",item:"pineMint",day:0});assert.equal(b.world.player.inventory.pineMint,1);assert.equal(travelerBasketView(b.world).ingredientTotal,0);
 assert.ok(!b.world.events.some(e=>e.eventType==="gathered"&&e.itemId==="pineMint"&&e.id>=1000000000));assert.equal(b.world.player.gathered?.mint,undefined);
 assert.equal((await call("/api/action","receiver",req(b,"travelerBasket",{operation:"take",item:"honeyBread",day:0}))).status,400);
 b=await act("receiver",b,"move",{x:34,y:18});b=await act("receiver",b,"farm",{operation:"plant",item:"starberry"});b=await act("receiver",b,"farm",{operation:"water",item:"starberry"});
 for(let i=0;i<2;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();b=await act("receiver",b,"ruleStep");}
 b=await act("receiver",b,"farm",{operation:"harvest",item:"starberry"});
 // Use the actual tea pavilion location from the shared map.
 const tea=navTeaPoint();b=await act("receiver",b,"move",tea);b=await act("receiver",b,"economy",{operation:"craft",recipe:"pineMintTea"});assert.equal(b.world.player.inventory.pineMintTea,1);assert.equal(b.world.player.inventory.pineMint,undefined);
 assert.equal((await call("/api/state","receiver")).j.world.player.inventory.pineMintTea,undefined);assert.equal((await state("giver")).world.player.inventory.pineMintTea,undefined);assert.equal(b.model.globalUsed,0);
});
function navTeaPoint(){const ctx=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8")+"\nthis.tea=MAP_CONFIG.places.tea",ctx);return {x:ctx.tea.x,y:ctx.tea.y}}
test("stored seasonal ingredients can be shared out of season across days, with no fabricated gather or extra allowance",()=>{
 const shared=initialWorld(),a=initialWorld(),b=initialWorld();delete shared.player;
 for(const p of [a,b]){p.seq=1000000000;p.player.publicId=p===a?"donor":"receiver";movePlayer(p,{x:14,y:10});}
 // Real gather receipt on a spring rain day, then transfer after the season.
 a.minute=1440+480;movePlayer(a,{x:8,y:28});gatherAction(a,{node:"mushroom"});movePlayer(a,{x:14,y:10});a.minute=shared.minute=7*1440+480;
 travelerBasketAction(a,{operation:"deposit",item:"rainMushroom",day:7},shared);assert.equal(travelerBasketView(shared).ingredientTotal,1);
 const view={...shared,player:b.player};assert.equal(recipeIngredientGuide(view,"rainFishSoup",true).find(r=>r.id==="rainMushroom").sources[0].kind,"basket");
 b.minute=shared.minute;travelerBasketAction(b,{operation:"take",item:"rainMushroom",day:7},shared);assert.equal(b.player.inventory.rainMushroom,1);assert.equal(b.player.gathered,undefined);assert.equal(travelerBasketView(shared).ingredientTotal,0);
 assert.throws(()=>travelerBasketAction(b,{operation:"take",item:"pineMint",day:7},shared),/今日/);
 assert.equal(b.player.coins,30);
});

test("recipe stake is one daily basket claim across all missing ingredients, with honest alternative suggestions",()=>{
 const w=initialWorld();w.player.publicId="fixture";w.travelerBasket={raincarp:1,rainMushroom:1};
 w.minute=7*1440+480;const before=JSON.stringify(w),plan=()=>recipeBasketPlan(w,"rainFishSoup",true);
 assert.deepEqual(plan().options,["raincarp","rainMushroom"]);assert.equal(plan().remaining,1);assert.equal(plan().recommended,null);assert.equal(plan().needLater,true);
 assert.equal(recipeBasketPlan(w,"rainFishSoup",false),null);assert.equal(JSON.stringify(w),before);
 w.minute=9*1440+480;assert.equal(plan().recommended,"rainMushroom");assert.deepEqual(plan().unmet,["rainMushroom"]);assert.equal(plan().needLater,false);
 // A current fish line for another fish is not a promise of the requested carp.
 movePlayer(w,{x:12,y:17});fishAction(w,{operation:"cast",spot:"pond",item:"silverfish"});assert.equal(plan().recommended,null);assert.equal(plan().needLater,true);fishAction(w,{operation:"cancel"});
 w.player.house={owned:{chest:1},placements:{"1,1":"chest"},storage:{rainMushroom:1}};assert.equal(plan().recommended,null);assert.deepEqual(plan().unmet,[]);
 w.player.house.storage={rainMushroom:0};w.minute=9*1440+1410;assert.equal(plan().needLater,true);
 w.minute=9*1440+480;w.player.inventory.raincarp=1;assert.deepEqual(plan().options,["rainMushroom"]);assert.equal(plan().recommended,null);
 delete w.player.inventory.raincarp;w.travelerBasket.rainMushroom=0;assert.deepEqual(plan().options,["raincarp"]);assert.equal(plan().recommended,null);
 w.travelerBasket.rainMushroom=1;w.player.basketActivity={day:9,take:{item:"starberry",at:w.minute,eventId:4}};assert.equal(plan().remaining,0);assert.deepEqual(plan().options,[]);
 w.minute+=1440;assert.equal(plan().remaining,1);assert.equal(plan().needLater,true);
});
test("two stocked rainy soup ingredients stay alternatives even across actual transfers and next-day reset",()=>{
 const shared=initialWorld();delete shared.player;const a=initialWorld(),b=initialWorld();for(const p of [a,b]){p.seq=1000000000;p.player.publicId=p===a?"A":"B";movePlayer(p,{x:14,y:10});}
 a.minute=b.minute=shared.minute=7*1440+480;
 // Isolated preloaded donor stock mirrors a prior real deposit scenario. Taking
 // uses the exact public transfer engine; first claim cannot reserve the rest.
 shared.travelerBasket={raincarp:1,rainMushroom:1};
 const plan=p=>recipeBasketPlan({...shared,player:p.player},"rainFishSoup",true);
 assert.equal(plan(a).needLater,true);
 travelerBasketAction(a,{operation:"take",item:"rainMushroom",day:7},shared);assert.equal(plan(a).remaining,0);assert.deepEqual(plan(a).stocked,["raincarp"]);assert.throws(()=>travelerBasketAction(a,{operation:"take",item:"raincarp",day:7},shared),/今日/);
 travelerBasketAction(b,{operation:"take",item:"raincarp",day:7},shared);assert.equal(plan(a),null);
 // New day and new actual donation from B; no stale claim or phantom reserve.
 a.minute=b.minute=shared.minute=8*1440+480;travelerBasketAction(b,{operation:"deposit",item:"raincarp",day:8},shared);assert.equal(plan(a).remaining,1);travelerBasketAction(a,{operation:"take",item:"raincarp",day:8},shared);movePlayer(a,{x:19,y:7});economyAction(a,{operation:"craft",recipe:"rainFishSoup"});assert.equal(a.player.inventory.rainFishSoup,1);assert.equal(a.player.inventory.raincarp,undefined);assert.equal(a.player.inventory.rainMushroom,undefined);
});

test("Cheng's field-study discussion requires three distinct actual career witnesses, proximity and a free resident, and remembers exact evidence",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="cheng"),v=()=>professionReportView(w),review=ids=>professionWitnessAction(w,{operation:"review",witnessIds:ids});
 assert.equal(v().count,0);assert.throws(()=>review([]),/三位/);
 advanceLife(w,1000);
 for(const id of ["mi","shi","qing"]){const e=professionWitnessView(w).entries.find(x=>x.id===id);assert.equal(e.active,true);movePlayer(w,w.npcs.find(p=>p.id===id));professionWitnessAction(w,{npc:id});}
 const r=v();assert.equal(r.ready,true);assert.equal(r.count,3);assert.equal(r.record,null);assert.deepEqual(r.notes.map(x=>x.npcId),["mi","shi","qing"]);assert.throws(()=>review(r.ids),/空闲/);
 for(let i=1;i<9;i++)advanceLife(w,1000+i*7000);assert.equal(w.minute,750);assert.equal(v().available,true);assert.equal(v().near,false);
 movePlayer(w,n);assert.equal(v().canReview,true);assert.throws(()=>review(r.ids.slice().reverse()),/凭证/);
 w.conversation={participants:[{id:"cheng"}]};assert.equal(v().canReview,false);assert.throws(()=>review(r.ids),/空闲/);delete w.conversation;
 const before=structuredClone(n),wallet=w.player.coins;review(r.ids);const result=v().record;assert.equal(result.gain,4);assert.deepEqual(result.witnessIds,r.ids);assert.equal(n.relationships.player,before.relationships.player+4);assert.equal(n.energy,before.energy);assert.equal(n.action,before.action);assert.equal(n.socialLevel,before.socialLevel);assert.equal(w.player.coins,wallet);
 assert.throws(()=>review(r.ids),/已完成/);assert.equal(n.chat.at(-1).source,"rule");assert.deepEqual(n.chat.at(-1).evidenceIds,[result.eventId]);
 const e=w.events.at(-1);assert.deepEqual(e.evidenceIds,r.ids);assert.equal(navigationFixture().lifeEventSite(e).placeId,"cafe");assert.equal(navigationFixture().classifyLifeEvent(e,false).scope,"mine");
 for(let i=0;i<80;i++)remember(n,{id:10000+i,at:w.minute,kind:"rule",text:"日常活动"});
 assert.deepEqual(ruleReply(w,n,"你还记得职业访学吗").evidenceIds,[result.eventId]);assert.deepEqual(ruleReply(w,w.npcs[0],"职业访学").evidenceIds,[]);assert.equal(retrieve(n,"访学报告")[0].eventId,result.eventId);
 assert.deepEqual(professionReportView(JSON.parse(JSON.stringify(w))).record,result);const corrupted=structuredClone(w);corrupted.player.professionReport.witnessIds[0]++;assert.equal(professionReportView(corrupted).record,null);
});

test("public field-study review preserves the authoritative resident revision and concurrent private isolation",async()=>{
 const {db,call}=cadenceFixture(),state=async id=>(await call("/api/state?world=public",id)).j,req=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(id,s,type,extra={})=>{const r=await call("/api/action",id,req(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 let a=await state("owner"),b=await state("guest");
 b=await act("guest",b,"ruleStep");a=await state("owner");
 for(const id of ["mi","shi","qing"]){const n=a.world.npcs.find(n=>n.id===id);a=await act("owner",a,"move",{x:n.x,y:n.y});a=await act("owner",a,"professionWitness",{npc:id});}
 const ids=professionReportView(a.world).ids;assert.equal(ids.length,3);
 for(let i=1;i<9;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();b=await act("guest",b,"ruleStep");}
 const now=await state("owner"),n=now.world.npcs.find(n=>n.id==="cheng");assert.equal(professionReportView(now.world).available,true);
 assert.equal((await call("/api/action","owner",req(a,"professionWitness",{operation:"review",witnessIds:ids}))).status,409);
 a=await act("owner",now,"move",{x:n.x,y:n.y});const request=req(a,"professionWitness",{operation:"review",witnessIds:ids}),both=await Promise.all([call("/api/action","owner",request),call("/api/action","owner",request)]);assert.deepEqual(both.map(r=>r.status).sort(),[200,409]);a=both.find(r=>r.status===200).j;b=await state("guest");
 assert.ok(professionReportView(a.world).record);assert.equal(professionReportView(b.world).record,null);assert.equal(professionReportView(b.world).count,0);assert.equal(b.world.npcs.find(n=>n.id==="cheng").relationships.player,0);assert.ok(!b.world.events.some(e=>e.eventType==="professionReport"));assert.equal(a.model.globalUsed,0);
});

test("live postal route separates actual walking, arrival, first credited stop and publication",()=>{
 const w=initialWorld(),views=new Map();
 for(let i=0;i<=67;i++){const before=JSON.stringify(w),v=postalLiveView(w);assert.equal(JSON.stringify(w),before);views.set(i,v);advanceLife(w,1000+i*7000);}
 const walk=views.get(47),arrive=views.get(49),first=views.get(50),secondWalk=views.get(59),secondArrive=views.get(65),issued=views.get(66);
 assert.deepEqual([walk.phase,walk.place,walk.count,walk.issued],["travel","plaza",0,null]);
 assert.deepEqual([arrive.phase,arrive.place,arrive.count,arrive.qualifying],["work","plaza",0,true]);
 assert.deepEqual([first.count,first.qualifying,first.stops[0].place],[1,false,"plaza"]);
 assert.deepEqual([secondWalk.phase,secondWalk.place,secondWalk.count],["travel","postoffice",1]);
 assert.deepEqual([secondArrive.phase,secondArrive.count,secondArrive.issued],["work",1,null]);
 assert.deepEqual([issued.count,issued.done,issued.issued.eventId],[2,true,217]);assert.deepEqual(issued.stops,issued.issued.stops);
 assert.equal(views.get(67).qualifying,false);assert.equal(views.get(67).issued.eventId,217);
});
test("postal live view never mistakes recreation, recovery, wrong stations, stale issue or interrupted work for eligible postal progress",()=>{
 const w=initialWorld();for(let i=0;i<50;i++)advanceLife(w,1000+i*7000);
 const post=w.npcs.find(n=>n.id==="post"),good=postalLiveView(w);
 assert.equal(good.count,1);assert.equal(good.qualifying,false);
 post.recovery={place:"cafe"};assert.equal(postalLiveView(w).phase,"recovery");delete post.recovery;
 w.conversation={participants:[{id:"post"}]};assert.equal(postalLiveView(w).phase,"conversation");delete w.conversation;
 Object.assign(post,{action:"walk",destination:"library",arrivalAction:"socialize"});assert.equal(postalLiveView(w).phase,"other");
 post.arrivalAction="work";assert.equal(postalLiveView(w).phase,"travel");assert.equal(postalLiveView(w).qualifying,true);
 post.destination="cafe";assert.equal(postalLiveView(w).place,null);
 post.x=0;assert.equal(postalLiveView(w),null);
 const rotated=initialWorld();for(let i=0;i<67;i++)advanceLife(rotated,1000+i*7000);
 assert.equal(postalLiveView(rotated).issued.eventId,217);rotated.minute=2880;assert.equal(postalLiveView(rotated).count,0);assert.equal(postalLiveView(rotated).issued,null);
});

test("coastal mirror observation and pools share exact low-tide clear/cloud window without changing the legal grid, and retain old milestones",()=>{
 const ctx=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/climate.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\nthis.field=coastMirrorPools;this.passable=mapPassable",ctx);
 const w=initialWorld(),field=ctx.field,entry=()=>natureView(w).entries.find(s=>s.id==="coast-mirror");
 assert.equal(natureView(w).total,13);
 for(let day=0;day<28;day++)for(const min of [359,360,599,600,899,900,1139,1140]){
  w.minute=day*1440+min;const expected=["clear","cloud"].includes(climateAt(w.minute).weather)&&coastTide(w.minute).low;
  assert.equal(entry().available,expected);assert.equal(field(w.minute,0).length,expected?3:0);
  assert.ok(field(w.minute,0).every(p=>!ctx.passable(Math.floor(p.x),Math.floor(p.y))));
 }
 const a=field(480,0);assert.equal(a.length,3);assert.notDeepEqual(a,field(480,70));assert.deepEqual(field(480,0,true),field(480,70,true));
 w.minute=480;assert.throws(()=>natureAction(w,{id:"coast-mirror"}),/3 格内/);movePlayer(w,{x:44,y:38});
 w.minute=600;assert.throws(()=>natureAction(w,{id:"coast-mirror"}),/条件/);w.minute=1440+900;assert.throws(()=>natureAction(w,{id:"coast-mirror"}),/条件/);
 w.minute=480;natureAction(w,{id:"coast-mirror"});assert.equal(natureView(w).count,1);assert.equal(w.events.at(-1).tide,"low");assert.equal(w.events.at(-1).placeId,"reedbank");assert.equal(entry().record.tide,"low");assert.equal(w.player.coins,30);
 assert.ok(postcardView(w).records.some(r=>r.id==="coast-mirror"));w.minute=600;natureAction(w,{id:"coast-mirror"});assert.equal(natureView(w).count,1);assert.equal(field(w.minute,0).length,0);
 assert.equal(natureView(JSON.parse(JSON.stringify(w))).entries.find(s=>s.id==="coast-mirror").record.at,480);
});
test("shared tide mirrors use server time, location and private evidence while high tide rejects attempts",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,req=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner");await state("guest");assert.equal((await call("/api/action","owner",req(a,"nature",{id:"coast-mirror"}))).status,400);
 let r=await call("/api/action","owner",req(a,"move",{x:44,y:38}));assert.equal(r.status,200);a=await state("owner");
 r=await call("/api/action","owner",req(a,"nature",{id:"coast-mirror"}));assert.equal(r.status,200);a=await state("owner");let b=await state("guest");
 assert.equal(natureView(a.world).count,1);assert.equal(natureView(b.world).count,0);assert.ok(!b.world.events.some(e=>e.observationId==="coast-mirror"));assert.equal(a.model.globalUsed,0);
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',600) WHERE id=1").bind().run();
 b=await state("guest");r=await call("/api/action","guest",req(b,"move",{x:44,y:38}));assert.equal(r.status,200);b=await state("guest");assert.equal((await call("/api/action","guest",req(b,"nature",{id:"coast-mirror"}))).status,400);
 assert.equal(natureView((await state("owner")).world).count,1);assert.equal(natureView((await call("/api/state","owner")).j.world).count,0);
});

test("Xi tide lesson requires two real tide phases and nearby actual activity, rejects stale/wrong answers, awards one durable private memory",()=>{
 const w=initialWorld(),xi=w.npcs.find(n=>n.id==="xi"),go=()=>movePlayer(w,xi),answer=(a,at=w.minute,phase=tideLessonView(w).phase)=>tideLessonAction(w,{answer:a,at,phase});
 go();assert.throws(()=>answer("shell"),/停下/);
 advanceLife(w,1000);movePlayer(w,{x:12,y:12});assert.throws(()=>answer("shell"),/3格内/);go();
 const before=JSON.stringify(w);assert.throws(()=>answer("fish"),/答错不扣分/);assert.equal(JSON.stringify(w),before);
 assert.throws(()=>answer("shell",480),/时间已变化/);answer("shell");const first=tideLessonView(w);assert.equal(first.count,1);assert.equal(first.records[0].phase,"low");assert.equal(xi.relationships.player,0);
 assert.throws(()=>answer("shell"),/已通过/);
 for(let i=1;i<4;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.minute,600);assert.equal(tideLessonView(w).phase,"high");assert.throws(()=>answer("fish",570,"low"),/时间已变化/);
 w.conversation={participants:[{id:"xi"}]};assert.throws(()=>answer("fish"),/停下/);delete w.conversation;
 assert.throws(()=>answer("shell"),/答错不扣分/);answer("fish");const v=tideLessonView(w);
 assert.equal(v.count,2);assert.equal(v.complete.gain,4);assert.equal(xi.relationships.player,4);assert.equal(w.player.coins,30);assert.deepEqual(v.complete.evidenceIds,v.records.map(r=>r.eventId));assert.throws(()=>answer("fish"),/已完成/);
 assert.equal(retrieve(xi,"潮汐实践课")[0].eventId,v.complete.eventId);assert.deepEqual(ruleReply(w,xi,"还记得潮汐实践课吗").evidenceIds,[v.complete.eventId]);assert.match(ruleReply(w,xi,"还记得潮汐实践课吗").reply,/退潮拾贝.*涨潮抛竿/);
 for(let i=0;i<80;i++)remember(xi,{id:1000+i,at:w.minute+i,text:"普通聊天"});assert.equal(retrieve(xi,"潮岸学徒")[0].eventId,v.complete.eventId);assert.deepEqual(tideLessonView(JSON.parse(JSON.stringify(w))).complete,v.complete);
});
test("public tide lesson checks shared revision and player revision and keeps two visitors' receipts, memory and rewards isolated",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,req=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner");await state("guest");
 const row=await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first(),w=JSON.parse(row.state_json);advanceLife(w,1000);
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1").bind(JSON.stringify(w)).run();
 a=await state("owner");let r=await call("/api/action","owner",req(a,"move",{x:17,y:25}));assert.equal(r.status,200);a=await state("owner");
 const low=req(a,"tideLesson",{answer:"shell",phase:"low",at:510});const race=await Promise.all([call("/api/action","owner",low),call("/api/action","owner",low)]);
 assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);a=await state("owner");let b=await state("guest");assert.equal(tideLessonView(a.world).count,1);assert.equal(tideLessonView(b.world).count,0);
 for(let i=1;i<4;i++)advanceLife(w,1000+i*7000);
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1").bind(JSON.stringify(w)).run();
 assert.equal((await call("/api/action","owner",req(a,"tideLesson",{answer:"fish",phase:"high",at:600}))).status,409);
 a=await state("owner");r=await call("/api/action","owner",req(a,"tideLesson",{answer:"fish",phase:"high",at:600}));assert.equal(r.status,200);a=await state("owner");b=await state("guest");
 assert.equal(tideLessonView(a.world).complete.gain,4);assert.equal(tideLessonView(b.world).count,0);assert.equal(a.world.npcs.find(n=>n.id==="xi").relationships.player,4);assert.equal(b.world.npcs.find(n=>n.id==="xi").relationships.player,0);assert.equal(retrieve(b.world.npcs.find(n=>n.id==="xi"),"潮汐实践课").length,0);
 assert.ok(!b.world.events.some(e=>e.eventType==="tideLessonCompleted"));assert.equal(tideLessonView((await call("/api/state","owner")).j.world).count,0);assert.equal(a.model.globalUsed,0);
});

test("one coastal field-trip tile supports actual shell, mirror and high-night eel across the tide boundary, with no added rewards",()=>{
 const w=initialWorld(),tick=i=>advanceLife(w,1000+i*7000),v=()=>coastFieldTripView(w);
 for(let i=0;i<165;i++)tick(i);
 assert.equal(w.minute,3*1440+1110);assert.equal(climateAt(w.minute).weather,"clear");
 const before=JSON.stringify(w),a=v();assert.equal(JSON.stringify(w),before);assert.deepEqual(a.point,{x:44,y:38});assert.ok(a.steps>0);assert.equal(a.shell.status,"approach");assert.equal(a.mirror.status,"approach");assert.ok(a.fish.every(f=>f.status==="closed"));
 movePlayer(w,a.point);assert.equal(v().steps,0);assert.equal(v().shell.status,"ready");assert.equal(v().mirror.status,"ready");
 gatherAction(w,{node:"shell"});natureAction(w,{id:"coast-mirror"});assert.equal(v().shell.status,"recorded");assert.equal(v().mirror.status,"recorded");assert.equal(w.player.inventory.tideShell,1);
 tick(165);assert.equal(w.minute,3*1440+1140);assert.equal(v().tide.low,false);assert.ok(v().fish.every(f=>f.status==="cast"));
 fishAction(w,{operation:"cast",spot:"reedbank",item:"stareel"});assert.equal(v().fish.find(f=>f.id==="stareel").status,"waiting");assert.equal(v().fish.find(f=>f.id==="moonbass").status,"otherLine");
 for(let i=166;i<169;i++)tick(i);assert.equal(w.minute,3*1440+1230);assert.equal(v().fish.find(f=>f.id==="stareel").status,"reel");
 fishAction(w,{operation:"reel",spot:"reedbank",item:"stareel"});assert.equal(w.player.inventory.stareel,1);assert.equal(v().line.stage,"idle");assert.equal(w.player.coins,30);assert.deepEqual([w.player.x,w.player.y],[44,38]);assert.equal(tideLessonView(w).count,0);
 assert.equal(v().shell.status,"recorded");assert.equal(v().mirror.status,"recorded");assert.ok(w.events.some(e=>e.eventType==="fishCaught"&&e.itemId==="stareel"));
});
test("coast field-trip view is honest about other lines, capacity, rain and past evidence, retaining a hooked line across tide changes",()=>{
 const w=initialWorld();movePlayer(w,{x:44,y:38});w.player.inventory={tideShell:20,moonbass:20};const v=()=>coastFieldTripView(w);
 assert.equal(v().shell.status,"full");assert.equal(v().mirror.status,"ready");w.minute=1440+900;assert.equal(v().mirror.status,"closed");assert.equal(v().shell.status,"full");
 w.player.inventory={tideShell:0,moonbass:0};assert.equal(v().shell.status,"ready");
 movePlayer(w,{x:12,y:16});fishAction(w,{operation:"cast",spot:"pond",item:"silverfish"});movePlayer(w,{x:44,y:38});assert.ok(v().fish.every(f=>f.status==="otherLine"));fishAction(w,{operation:"cancel"});
 w.minute=3*1440+1140;fishAction(w,{operation:"cast",spot:"reedbank",item:"stareel"});w.minute=4*1440+360;assert.equal(v().tide.low,true);assert.equal(v().fish.find(f=>f.id==="stareel").status,"reel");w.player.inventory.stareel=20;assert.equal(v().fish.find(f=>f.id==="stareel").status,"full");delete w.player.inventory.stareel;movePlayer(w,{x:12,y:12});assert.equal(v().fish.find(f=>f.id==="stareel").status,"reelApproach");
});

test("post carrier shares verified published news in actual spontaneous conversations once per issue, listeners do not claim eyewitnessing",()=>{
 const w=initialWorld(),events=new Map(),issues=new Map(),shared=new Set(),stats={work:0,reunion:0,aspiration:0};let last=0,count=0;
 for(let i=0;i<48*28;i++){
  advanceLife(w,1000+i*7000);for(const issue of postalBulletinHistory(w))issues.set(issue.eventId,issue);
  for(const e of w.events.filter(e=>e.id>last)){
   events.set(e.id,e);for(const k of Object.keys(stats))if(e[k+"Exchange"])stats[k]++;
   const r=e.bulletinExchange;if(!r)continue;count++;
   assert.equal(e.kind,"social");assert.equal(e.source,"rule");assert.ok(!e.meetingOrigin&&!e.meetingEventId);assert.match(e.topicLabel,/镇报消息/);
   assert.ok(!shared.has(r.issueEventId));shared.add(r.issueEventId);
   const issue=issues.get(r.issueEventId),fact=issue.highlights.find(h=>h.eventId===r.factEventId),raw=events.get(fact.eventId),published=events.get(issue.eventId);
   assert.equal(published.npcId,"post");assert.equal(published.eventType,"professionComplete");assert.equal(issue.at,r.issueAt);assert.equal(raw.at,r.factAt);assert.ok(issue.at<=e.openedAt&&e.openedAt-issue.at<=1440);
   assert.ok(!fact.residentIds.includes(r.listenerId));assert.equal(e.dialogue[0].id,"post");assert.match(e.dialogue[0].text,/镇报记下了/);assert.equal(e.dialogue[1].id,r.listenerId);assert.match(e.dialogue[1].text,/不.*亲眼看过/);
   const post=w.npcs.find(n=>n.id==="post"),listener=w.npcs.find(n=>n.id===r.listenerId),other=w.npcs.find(n=>n.id!=="post"&&n.id!==r.listenerId);
   assert.equal(post.lastBulletinSharedEventId,r.issueEventId);
   assert.equal(residentBulletinShares(w,post)[0].role,"speaker");assert.equal(residentBulletinShares(w,listener)[0].role,"listener");
   assert.equal(residentBulletinShares(w,listener)[0].eventId,e.id);assert.ok(!residentBulletinShares(w,other).some(x=>x.eventId===e.id));
   assert.deepEqual(ruleReply(w,listener,"听过小邮的镇报消息吗").evidenceIds[0],e.id);assert.match(ruleReply(w,listener,"听过小邮的镇报消息吗").reply,/不代表亲眼见到/);
   assert.equal(retrieve(listener,"镇报消息")[0].eventId,e.id);assert.deepEqual(residentBulletinShares(JSON.parse(JSON.stringify(w)),listener),residentBulletinShares(w,listener));
  }last=w.seq;
 }
 assert.equal(count,16);assert.deepEqual(stats,{work:78,reunion:8,aspiration:4});assert.ok(residentBulletinShares(w,w.npcs.find(n=>n.id==="post")).length<=3);
});
test("town bulletin share requires exact spoken lines and retained genuine issue; no private or malformed event earns a news receipt",()=>{
 const make=()=>{const w=initialWorld();for(let i=0;i<101;i++)advanceLife(w,1000+i*7000);assert.ok(w.conversation?.bulletinExchange);return w};
 for(const tamper of [
  w=>{w.conversation.dialogue[0].text="私聊伪造稿";},
  w=>{w.conversation.bulletinExchange.factEventId=1000000001;},
  w=>{w.npcs.find(n=>n.id==="post").bulletins.find(r=>r.eventId===w.conversation.bulletinExchange.issueEventId).highlights=[];},
  w=>{w.conversation.dialogue[0].source="ai";}
 ]){
  const w=make(),id=w.conversation.id,post=w.npcs.find(n=>n.id==="post");tamper(w);
  advanceLife(w,1000+101*7000);advanceLife(w,1000+102*7000);
  const e=w.events.find(x=>x.sessionId===id);assert.ok(e);assert.equal(e.bulletinExchange,undefined);assert.equal(post.lastBulletinSharedEventId,undefined);
  assert.equal(residentBulletinShares(w,post).length,0);
 }
 const w=make();advanceLife(w,1000+101*7000);advanceLife(w,1000+102*7000);const listener=w.npcs.find(n=>n.id==="bai");assert.equal(residentBulletinShares(w,listener).length,1);
 w.events=[];assert.equal(residentBulletinShares(w,listener).length,1);w.npcs.find(n=>n.id==="post").bulletins=[];assert.equal(residentBulletinShares(w,listener).length,0);
});

test("scenic approach finds the shortest legal intersection of both three-grid radii, not just proximity to the other traveler",()=>{
 const from={x:15,y:16},peer={x:9,y:16},path=scenicMeetupPath(from,peer,"pond");
 assert.equal(path.length,3);assert.deepEqual(path.at(-1),{x:12,y:16});assert.ok(landmarkNear(path.at(-1),"pond"));assert.deepEqual(scenicMeetupPath(path.at(-1),peer,"pond"),[]);
 assert.equal(scenicMeetupPath(from,{x:12,y:15},"pond"),null);
 assert.equal(scenicMeetupPath(from,{x:40,y:12},"pond"),null);assert.equal(scenicMeetupPath({x:0,y:0},peer,"pond"),null);
 // All real radii near the pond, including accessible detours around the pond water.
 for(let x=9;x<=15;x++)for(let y=13;y<=19;y++){
  const p={x,y};if(!landmarkNear(p,"pond"))continue;
  const route=scenicMeetupPath({x:12,y:12},p,"pond"),end=route.at(-1)||{x:12,y:12};
  assert.ok(landmarkNear(end,"pond"));assert.equal(scenicMeetupPath(end,p,"pond").length,0);
 }
});
test("anonymous scenic meetup moves only the volunteer, retains explicit consent, rejects stale/offline/out-of-range waiters and does not expose identity",async()=>{
 const {db,call}=cadenceFixture(),state=async u=>(await call("/api/state?world=public",u)).j,send=(u,s,operation,extra={})=>call("/api/action",u,{world:"public",type:"scenicPair",day:s.world.scenicPair.day,playerRevision:s.playerRevision,operation,token:s.world.scenicPair.token,...extra}),move=async(u,x,y)=>{const s=await state(u),r=await call("/api/action",u,{world:"public",type:"move",playerRevision:s.playerRevision,x,y});assert.equal(r.status,200);return r.j};
 let a=await move("owner",9,16),b=await move("guest",15,16);await state("other");
 let r=await send("owner",a,"start");assert.equal(r.status,200);a=r.j;b=await state("guest");
 assert.deepEqual(a.world.scenicPair.meetup,{state:"waiting"});assert.deepEqual(b.world.scenicPair.meetup,{state:"approach",steps:3});assert.ok(b.world.scenicPair.remainingMs>0);assert.ok(!JSON.stringify(b.world.scenicPair).includes(a.world.player.publicId));assert.equal((await send("owner",a,"approach")).status,409);
 assert.equal((await send("guest",b,"confirm")).status,400);assert.equal((await send("guest",b,"approach",{token:"wrong"})).status,409);
 a=await move("owner",12,12);b=await state("guest");assert.equal(b.world.scenicPair.meetup.state,"unavailable");assert.equal((await send("guest",b,"approach")).status,409);assert.deepEqual([b.world.player.x,b.world.player.y],[15,16]);
 a=await move("owner",9,16);await db.prepare("UPDATE public_players SET active_at_ms=? WHERE user_id='owner'").bind(Date.now()-60000).run();b=await state("guest");assert.equal(b.world.scenicPair.meetup.state,"unavailable");assert.equal((await send("guest",b,"approach")).status,409);
 a=await state("owner");b=await state("guest");const rev=b.revision,token=b.world.scenicPair.token;const races=await Promise.all([send("guest",b,"approach"),send("guest",b,"approach")]);assert.deepEqual(races.map(x=>x.status).sort(),[200,409]);
 b=await state("guest");a=await state("owner");assert.equal(b.revision,rev);assert.deepEqual([a.world.player.x,a.world.player.y],[9,16]);assert.deepEqual([b.world.player.x,b.world.player.y],[12,16]);assert.equal(b.world.scenicPair.token,token);assert.equal(b.world.scenicPair.count,1);assert.equal(b.world.scenicPair.complete,false);assert.equal(b.world.scenicPair.meetup.state,"ready");assert.equal(b.world.scenicPair.album.count,0);
 r=await send("guest",b,"confirm");assert.equal(r.status,200);a=await state("owner");b=await state("guest");assert.equal(a.world.scenicPair.complete,true);assert.equal(a.world.scenicPair.meetup,null);assert.equal(b.world.scenicPair.album.count,1);assert.equal(b.world.scenicPair.token,undefined);assert.equal(b.model.globalUsed,0);
 assert.equal((await call("/api/state","guest")).j.world.scenicPair,undefined);
});

test("绘溪自然小镇写生先于画室作品，实际工作凭证独立并永久保留",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="hui");
 assert.deepEqual(artistGallery(w,n),[]);
 assert.match(ruleReply(w,n,"你的写生画册有哪些作品？").reply,/还没有/);
 for(let i=0;i<97;i++)advanceLife(w,1000+i*7000);
 const [study]=artistGallery(w,n);assert.equal(study.place,"market");assert.equal(study.study.at,3390);assert.equal(study.painting,null);
 const observed=w.events.find(e=>e.id===study.study.eventId);assert.equal(observed.eventType,"artistStudy");assert.equal(observed.minutes,30);
 assert.match(ruleReply(w,n,"你的写生画册有哪些作品？").reply,/等待下次完成画室工作/);
 for(let i=97;i<103;i++)advanceLife(w,1000+i*7000);
 const [row]=artistGallery(w,n);assert.equal(row.painting.at,3570);
 const work=w.events.find(e=>e.id===row.painting.workEventId),painting=w.events.find(e=>e.id===row.painting.eventId);
 assert.equal(work.eventType,"professionComplete");assert.equal(work.npcId,"hui");assert.equal(work.minutes,60);assert.equal(painting.placeId,"atelier");assert.deepEqual(painting.evidenceIds,[observed.id,work.id]);
 assert.deepEqual(ruleReply(w,n,"你的写生画册有哪些作品？").evidenceIds,[painting.id]);
 assert.deepEqual(retrieve(n,"你的写生画册有哪些作品？").map(m=>m.eventId),[painting.id]);
 assert.equal(retrieve(w.npcs.find(n=>n.id==="bai"),"绘溪的画室作品").length,0);
 for(let i=103;i<48*10;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.events.some(e=>e.id===painting.id),false);assert.deepEqual(artistGallery(w,n).find(r=>r.place==="market"),row);
 assert.deepEqual(artistGallery(JSON.parse(JSON.stringify(w)),JSON.parse(JSON.stringify(n))).find(r=>r.place==="market"),row);
 assert.equal(w.player.coins,30);
});
test("松语泉实际行走停留后才写生，雨天、在途、会话及重复无虚假草图",()=>{
 const w=initialWorld();for(let i=0;i<8;i++)advanceLife(w,1000+i*7000);
 const n=w.npcs.find(n=>n.id==="hui");movePlayer(w,n);forestInviteAction(w,{npc:n.id,place:"spring"});
 assert.equal(artistGallery(w,n).length,0);
 for(let i=8;i<11;i++){advanceLife(w,1000+i*7000);assert.equal(artistGallery(w,n).length,0)}
 advanceLife(w,1000+11*7000);const [study]=artistGallery(w,n);assert.equal(study.place,"spring");assert.equal(study.painting,null);
 artistStudyTick(w,"spring",w.minute-30);assert.equal(artistGallery(w,n).length,1);
 for(let i=12;i<60;i++)advanceLife(w,1000+i*7000);
 const row=artistGallery(w,n).find(r=>r.place==="spring");assert.ok(row.painting);assert.equal(row.painting.at,2070);
 const x=initialWorld(),a=x.npcs.find(n=>n.id==="hui");Object.assign(a,{location:"spring",x:54,y:10,action:"wander"});
 x.minute=1440+720;artistStudyTick(x,"spring",x.minute-30);assert.equal(artistGallery(x,a).length,0);
 x.minute=720;a.destination="forest";artistStudyTick(x,"spring",x.minute-30);assert.equal(artistGallery(x,a).length,0);
 delete a.destination;x.conversation={participants:[{id:a.id}]};artistStudyTick(x,"spring",x.minute-30);assert.equal(artistGallery(x,a).length,0);
});
test("actual shared artist gallery shows identical NPC evidence to both accounts, not private observations",async()=>{
 const {db,call}=cadenceFixture();for(const id of ["owner","guest"])await call("/api/state?world=public",id);
 const w=initialWorld();for(let i=0;i<103;i++)advanceLife(w,1000+i*7000);delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(w)).run();
 const a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const gallery=x=>artistGallery(x.world,x.world.npcs.find(n=>n.id==="hui"));
 assert.equal(gallery(a)[0].painting.eventId,299);assert.deepEqual(gallery(a),gallery(b));assert.equal(natureView(a.world).count,0);assert.equal(natureView(b.world).count,0);assert.equal(a.model.globalUsed,0);
 assert.equal(gallery((await call("/api/state","owner")).j).length,0);
});

test("natural workshop handoff requires spoken receipt and later completed work, preserves three public occupational repair chains",()=>{
 const w=initialWorld(),shi=w.npcs.find(n=>n.id==="shi");let priorSeq=0,events=new Map();
 for(let i=0;i<48*28;i++){
  advanceLife(w,1000+i*7000);
  for(const e of w.events.filter(e=>e.id>priorSeq))events.set(e.id,structuredClone(e));priorSeq=w.seq;
  if(i===2){assert.equal(w.conversation.repairExchange.npcId,"hui");assert.equal(workshopRepairHistory(w).length,0);}
  if(i===3){const [r]=workshopRepairHistory(w);assert.equal(r.npcId,"hui");assert.equal(r.handoff.eventId,24);assert.equal(r.work.eventId,16);assert.equal(r.use,null);}
  if(i===6){const [r]=workshopRepairHistory(w);assert.equal(r.use.eventId,34);assert.equal(r.use.placeId,"atelier");}
 }
 const rows=workshopRepairHistory(w);assert.equal(rows.length,3);assert.equal(new Set(rows.map(r=>r.work.eventId)).size,3);assert.equal(new Set(rows.map(r=>r.npcId)).size,3);
 for(const r of rows){const work=events.get(r.work.eventId),hand=events.get(r.handoff.eventId),use=events.get(r.use.eventId);
  assert.equal(work.eventType,"professionComplete");assert.equal(work.npcId,"shi");assert.equal(work.minutes,60);assert.equal(hand.kind,"social");assert.equal(hand.source,"rule");
  assert.deepEqual(hand.dialogue.slice(0,2).map(l=>l.id),["shi",r.npcId]);assert.equal(hand.repairExchange.workEventId,work.id);assert.ok(hand.openedAt>=work.at);assert.equal(use.eventType,"professionComplete");assert.equal(use.npcId,r.npcId);assert.ok(use.at-60>=hand.at);assert.equal(use.repairedToolUse.handoffEventId,hand.id);assert.equal(use.minutes,60);
  assert.deepEqual(ruleReply(w,w.npcs.find(n=>n.id===r.npcId),"你还记得工坊修理记录吗？").evidenceIds,[hand.id,use.id]);
 }
 assert.equal(ruleReply(w,shi,"工坊修理记录").evidenceIds.length,6);
 assert.equal(chatMemorySelection(w,shi,"工坊修理记录").candidates.length,6);
 assert.deepEqual(workshopRepairHistory(JSON.parse(JSON.stringify(w))),rows);assert.equal(w.player.coins,30);
});
test("unfinished, altered, private-id or missing source repair talk does not become a handoff or a false use",()=>{
 const make=()=>{const w=initialWorld();for(let i=0;i<3;i++)advanceLife(w,1000+i*7000);return w};
 for(const mutate of [
  w=>{w.conversation.dialogue[0].text="只是打个招呼"},
  w=>{w.npcs.find(n=>n.id==="shi").memory=[];w.events=w.events.filter(e=>e.id!==16)},
  w=>{w.conversation.repairExchange.workEventId=1000000016},
  w=>{w.conversation.dialogue[1].source="ai"}
 ]){const w=make();mutate(w);advanceLife(w,1000+3*7000);assert.equal(workshopRepairHistory(w).length,0);}
 const w=make();advanceLife(w,1000+3*7000);const [r]=workshopRepairHistory(w);assert.equal(r.use,null);
 const bad=structuredClone(w);bad.workshopRepairs[0].work.eventId=1000000016;assert.equal(workshopRepairHistory(bad).length,0);
 const mismatch=structuredClone(w);mismatch.workshopRepairs[0].handoff.eventId=23;assert.equal(workshopRepairHistory(mismatch).length,0);
 const fake=structuredClone(w);fake.workshopRepairs[0].use={eventId:25,at:w.minute,placeId:"atelier"};assert.equal(workshopRepairHistory(fake)[0].use,null);
});
test("shared repair receipt persists across both synthetic identities without player tools, coins or private history",async()=>{
 const {db,call}=cadenceFixture();for(const id of ["owner","guest"])await call("/api/state?world=public",id);
 const w=initialWorld();for(let i=0;i<7;i++)advanceLife(w,1000+i*7000);delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(w)).run();
 const a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 assert.deepEqual(workshopRepairHistory(a.world),workshopRepairHistory(b.world));assert.equal(workshopRepairHistory(a.world)[0].use.eventId,34);assert.equal(a.world.player.coins,30);assert.deepEqual(a.world.player.inventory,b.world.player.inventory);assert.equal(a.model.globalUsed,0);
 assert.equal(workshopRepairHistory((await call("/api/state","owner")).j.world).length,0);
});

test("private traveler parcel uses actual purchased inventory, online recipient, office distance, same revision, and exactly one signature or recall",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 const body=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 let a=await state("owner"),b=await state("guest"),c=await state("other");
 a=await act("owner",a,"move",{x:28,y:15});a=await act("owner",a,"economy",{operation:"buy",item:"honeyBread"});
 const req=s=>body(s,"travelerParcel",{operation:"send",day:0,target:"remote-"+b.world.player.publicId,item:"honeyBread"});
 assert.equal((await call("/api/action","owner",req(a))).status,400);
 a=await act("owner",a,"move",{x:43,y:16});
 assert.equal((await call("/api/action","owner",{...req(a),target:"remote-"+a.world.player.publicId})).status,400);
 assert.equal((await call("/api/action","owner",{...req(a),item:"fruitBasket"})).status,400);
 assert.equal((await call("/api/action","owner",{...req(a),quantity:2})).status,400);
 const sent=await call("/api/action","owner",req(a));assert.equal(sent.status,200,JSON.stringify(sent.j));a=sent.j;
 const r=a.world.parcels.records[0];assert.equal(r.status,"pending");assert.equal(r.direction,"out");assert.equal(a.world.player.inventory.honeyBread,undefined);assert.equal(a.world.player.coins,27);
 assert.equal(a.world.parcelRecords,undefined);assert.equal(a.world.parcels.sentToday,true);assert.equal(a.world.parcels.hasEscrow,true);
 b=await state("guest");c=await state("other");assert.equal(b.world.parcels.incoming,1);assert.equal(b.world.parcels.records[0].id,r.id);assert.equal(b.world.parcels.records[0].direction,"in");assert.equal(b.world.parcels.records[0].senderId,undefined);assert.deepEqual(c.world.parcels.records,[]);assert.equal(c.world.parcelRecords,undefined);assert.ok(!JSON.stringify(c.world).includes(r.id));
 const request=(s,operation)=>body(s,"travelerParcel",{operation,id:r.id});
 assert.equal((await call("/api/action","guest",request(b,"claim"))).status,400); // not at office
 assert.equal((await call("/api/action","owner",request(a,"claim"))).status,400);
 b=await act("guest",b,"move",{x:43,y:16});c=await act("other",c,"move",{x:43,y:16});
 assert.equal((await call("/api/action","other",request(c,"claim"))).status,400);
 assert.equal((await call("/api/action","other",request(c,"recall"))).status,400);
 const before=a.world.minute;const race=await Promise.all([call("/api/action","owner",request(a,"recall")),call("/api/action","guest",request(b,"claim"))]);assert.deepEqual(race.map(x=>x.status).sort(),[200,409]);
 a=await state("owner");b=await state("guest");c=await state("other");
 assert.equal((a.world.player.inventory.honeyBread||0)+(b.world.player.inventory.honeyBread||0),1);
 const final=a.world.parcels.records[0];assert.ok(["claimed","recalled"].includes(final.status));assert.equal(final.status,b.world.parcels.records[0].status);assert.equal(a.world.parcels.hasEscrow,false);assert.equal(b.world.parcels.incoming,0);assert.deepEqual(c.world.parcels.records,[]);
 assert.equal(a.world.minute,before);assert.equal(a.world.player.coins,27);assert.equal(b.world.player.coins,30);assert.equal(a.model.globalUsed,0);
 assert.equal((await call("/api/action","guest",request(b,"claim"))).status,400);
 const privateState=(await call("/api/state","owner")).j;assert.equal(privateState.world.parcels,undefined);assert.equal(privateState.world.player.inventory.honeyBread,undefined);
 const shared=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);
 assert.ok(!shared.events.some(e=>e.eventType==="travelerParcelReceipt"||e.text.includes("寄出")));assert.equal(shared.parcelRecords[0].status,final.status);
});
test("a claimed parcel allows only its actual receiver to return one private preset thank-you card",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 const body=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 let a=await state("owner"),b=await state("guest"),c=await state("other");
 a=await act("owner",a,"move",{x:28,y:15});a=await act("owner",a,"economy",{operation:"buy",item:"honeyBread"});a=await act("owner",a,"move",{x:43,y:16});b=await act("guest",b,"move",{x:43,y:16});c=await act("other",c,"move",{x:43,y:16});
 a=await act("owner",a,"travelerParcel",{operation:"send",day:0,target:"remote-"+b.world.player.publicId,item:"honeyBread"});
 const id=a.world.parcels.records[0].id,thank=(s,note="warm")=>body(s,"travelerParcel",{operation:"thank",id,note});
 b=await state("guest");assert.equal((await call("/api/action","guest",thank(b))).status,400);
 b=await act("guest",b,"travelerParcel",{operation:"claim",id});const claim=b.world.parcels.records[0].updatedAt;
 a=await state("owner");c=await state("other");assert.equal((await call("/api/action","owner",thank(a))).status,400);assert.equal((await call("/api/action","other",thank(c))).status,400);
 assert.equal((await call("/api/action","guest",thank(b,"arbitrary message"))).status,400);assert.equal((await call("/api/action","guest",thank(b,"__proto__"))).status,400);
 b=await act("guest",b,"move",{x:12,y:12});assert.equal((await call("/api/action","guest",thank(b))).status,400);
 b=await act("guest",b,"move",{x:43,y:16});const rs=await Promise.all([call("/api/action","guest",thank(b)),call("/api/action","guest",thank(b,"journey"))]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=await state("owner");b=await state("guest");c=await state("other");const card=a.world.parcels.records[0].thanks;
 assert.ok(["warm","journey"].includes(card.kind));assert.equal(card.at,b.world.minute);assert.deepEqual(b.world.parcels.records[0].thanks,card);assert.equal(a.world.parcels.records[0].updatedAt,claim);assert.equal(b.world.player.inventory.honeyBread,1);assert.equal(a.world.player.coins,27);assert.equal(b.world.player.coins,30);
 assert.equal((await call("/api/action","guest",thank(b,"neighbors"))).status,400);assert.deepEqual(c.world.parcels.records,[]);assert.ok(!JSON.stringify(c.world).includes(id));assert.equal(c.world.events.some(e=>e.eventType==="travelerParcelThanks"),false);assert.equal(a.world.events.some(e=>e.eventType==="travelerParcelThanks"),false);assert.equal(b.world.events.filter(e=>e.eventType==="travelerParcelThanks").length,1);
 assert.equal((await call("/api/state","guest")).j.world.parcels,undefined);assert.equal(b.model.globalUsed,0);
});
test("declined parcels are safely held until sender recalls, capacity blocks claim, daily limit holds and third parties cannot view records",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 const body=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 let a=await state("owner"),b=await state("guest");
 a=await act("owner",a,"move",{x:28,y:15});for(let i=0;i<2;i++)a=await act("owner",a,"economy",{operation:"buy",item:"honeyBread"});a=await act("owner",a,"move",{x:43,y:16});b=await act("guest",b,"move",{x:43,y:16});
 const send=s=>body(s,"travelerParcel",{operation:"send",day:Math.floor(s.world.minute/1440),target:"remote-"+b.world.player.publicId,item:"honeyBread"});
 a=(await call("/api/action","owner",send(a))).j;const id=a.world.parcels.records[0].id;assert.equal(a.world.player.inventory.honeyBread,1);
 assert.equal((await call("/api/action","owner",send(a))).status,400);
 b=await state("guest");
 await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.inventory.honeyBread',20),revision=revision+1 WHERE user_id=?").bind("guest").run();
 b=await state("guest");assert.equal((await call("/api/action","guest",body(b,"travelerParcel",{operation:"claim",id}))).status,400);
 b=await act("guest",b,"travelerParcel",{operation:"decline",id});assert.equal(b.world.player.inventory.honeyBread,20);assert.equal(b.world.parcels.records[0].status,"declined");assert.equal(b.world.parcels.incoming,0);
 a=await state("owner");assert.equal(a.world.parcels.hasEscrow,true);assert.equal(a.world.parcels.records[0].status,"declined");
 a=await act("owner",a,"travelerParcel",{operation:"recall",id});assert.equal(a.world.player.inventory.honeyBread,2);assert.equal(a.world.parcels.hasEscrow,false);assert.equal(a.world.parcels.records[0].status,"recalled");
 assert.equal((await call("/api/action","owner",send(a))).status,400);
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.minute',1440),revision=revision+1 WHERE id=1").bind().run();a=await state("owner");
 const next=await call("/api/action","owner",send(a));assert.equal(next.status,200);assert.equal(next.j.world.parcels.records[0].status,"pending");assert.equal(next.j.world.player.inventory.honeyBread,1);
 assert.deepEqual((await state("other")).world.parcels.records,[]);
});

test("durable historical workshop locations remain distinct from residents today, reject plans and preserve legal quest routes after feed rotates",()=>{
 const w=initialWorld(),nav=navigationFixture();assert.equal(residentHistorySite(w,"repair","hui","handoff"),null);
 for(let i=0;i<3;i++)advanceLife(w,1000+i*7000);assert.equal(residentHistorySite(w,"repair","hui","work"),null); // Pending talk is not a repair receipt.
 advanceLife(w,1000+3*7000);
 const work=residentHistorySite(w,"repair","hui","work"),handoff=residentHistorySite(w,"repair","hui","handoff");
 assert.deepEqual([work.eventId,work.at,work.placeId],[16,570,"workshop"]);
 assert.deepEqual([handoff.eventId,handoff.at,handoff.placeId],[24,600,"workshop"]);
 assert.equal(residentHistorySite(w,"repair","hui","use"),null);
 for(let i=4;i<7;i++)advanceLife(w,1000+i*7000);
 const use=residentHistorySite(w,"repair","hui","use");assert.deepEqual([use.eventId,use.at,use.placeId],[34,690,"atelier"]);
 for(let i=7;i<48*28;i++)advanceLife(w,1000+i*7000);
 assert.ok(!w.events.some(e=>[16,24,34].includes(e.id)));
 assert.deepEqual(residentHistorySite(w,"repair","hui","work"),work);assert.deepEqual(residentHistorySite(w,"repair","hui","handoff"),handoff);assert.deepEqual(residentHistorySite(w,"repair","hui","use"),use);
 const route=nav.eventSiteRoute(w,handoff),before=JSON.stringify(w.quest);assert.equal(route.path.length,25);
 const exact=nav.mapRoute(w.player,handoff);assert.ok(exact.length>route.path.length);assert.ok(nav.mapRoute(route.destination,handoff).length<=3);
 assert.deepEqual(JSON.parse(JSON.stringify(route.path)),movePlayer(w,route.destination));assert.equal(nav.eventSiteRoute(w,handoff).path.length,0);
 const second=nav.eventSiteRoute(w,use);assert.ok(second.path.length>0);assert.deepEqual(JSON.parse(JSON.stringify(second.path)),movePlayer(w,second.destination));assert.equal(nav.eventSiteRoute(w,use).path.length,0);assert.equal(JSON.stringify(w.quest),before);assert.equal(w.player.coins,30);
 const post=residentHistorySite(w,"repair","post","use");assert.equal(post.placeId,"library");assert.match(post.precision,/邮路完成站.*并非唯一/);
 assert.equal(residentHistorySite(initialWorld(),"repair","unknown","use"),null);
 const bad=structuredClone(w);bad.workshopRepairs[0].handoff.eventId=1000000024;assert.equal(residentHistorySite(bad,"repair","hui","handoff"),null);
});
test("artist study and painting provenance locate only independently certified sites, not repaired tool use",()=>{
 const w=initialWorld(),nav=navigationFixture();for(let i=0;i<97;i++)advanceLife(w,1000+i*7000);
 const study=residentHistorySite(w,"art","market","study");assert.deepEqual([study.eventId,study.placeId,study.at],[274,"market",3390]);
 assert.equal(residentHistorySite(w,"art","market","painting"),null);
 for(let i=97;i<103;i++)advanceLife(w,1000+i*7000);
 const painting=residentHistorySite(w,"art","market","painting"),repair=residentHistorySite(w,"repair","hui","use");
 assert.deepEqual([painting.eventId,painting.placeId,painting.at],[299,"atelier",3570]);assert.equal(repair.eventId,34);assert.notEqual(painting.eventId,repair.eventId);
 const wrong=structuredClone(w);wrong.events.find(e=>e.id===299).landscapePlace="forest";assert.equal(residentHistorySite(wrong,"art","market","painting"),null);
 const fake=structuredClone(w);fake.npcs.find(n=>n.id==="hui").memory=fake.npcs.find(n=>n.id==="hui").memory.filter(m=>m.eventId!==274);assert.equal(residentHistorySite(fake,"art","market","painting"),null);
 for(let i=103;i<220;i++)advanceLife(w,1000+i*7000);
 assert.deepEqual(residentHistorySite(w,"art","market","study"),study);assert.deepEqual(residentHistorySite(w,"art","market","painting"),painting);
 assert.ok(nav.eventSiteRoute(w,painting).path.length>0);
});

test("actual baker retail preserves resident reserve, charges the same price into resident wallet, and balances the separate ledger",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="mi");
 for(let i=0;i<3;i++)advanceLife(w,1000+i*7000);
 movePlayer(w,{x:28,y:15});assert.equal(bakeryRetailView(w).stock,3);assert.match(bakeryRetailView(w).reason,/预留6份/);
 const beforeShop=residentMarketView(n);economyAction(w,{operation:"buy",item:"honeyBread"});assert.deepEqual(residentMarketView(n),beforeShop);
 for(let i=3;i<47;i++)advanceLife(w,1000+i*7000);
 const early=bakeryRetailView(w);assert.equal(w.minute,1890);assert.equal(early.stock,5);assert.equal(early.reserve,6);assert.equal(early.eligible,false);assert.throws(()=>bakeryRetailAction(w,{day:early.day,quantity:1}),/预留6份/);
 for(let i=47;i<191;i++)advanceLife(w,1000+i*7000);
 const v=bakeryRetailView(w),day=v.day;assert.equal(w.minute,6210);assert.equal(v.stock,7);assert.equal(v.reserve,6);assert.equal(v.surplus,1);assert.equal(v.eligible,true);
 for(const bread of [4,5,6]){const x=structuredClone(w);x.npcs.find(n=>n.id==="mi").residentMarket.bread=bread;assert.equal(bakeryRetailView(x).surplus,0);assert.throws(()=>bakeryRetailAction(x,{day,quantity:1}),/预留6份/)}
 const wrong=structuredClone(w);wrong.shoppingTrip={id:"bai"};assert.equal(bakeryRetailView(wrong).reserve,7);assert.equal(bakeryRetailView(wrong).shopperReserve,1);assert.throws(()=>bakeryRetailAction(wrong,{day,quantity:1}),/预留7份/);
 for(const alter of [
  x=>{x.player.inventory.honeyBread=20},x=>{x.player.coins=2},x=>{x.npcs.find(n=>n.id==="mi").destination="market"},x=>{x.npcs.find(n=>n.id==="mi").residentMarket.coins=498},x=>{x.conversation={participants:[{id:"mi"}]}}
 ]){const x=structuredClone(w);alter(x);assert.throws(()=>bakeryRetailAction(x,{day,quantity:1}));}
 assert.throws(()=>bakeryRetailAction(w,{day:day-1,quantity:1}),/日期/);
 assert.throws(()=>bakeryRetailAction(w,{day,quantity:2}),/数量/);
 const coins=w.player.coins,stock=residentMarketView(n);bakeryRetailAction(w,{day,quantity:1});
 assert.equal(w.player.coins,coins-3);assert.equal(w.player.inventory.honeyBread,2);assert.equal(residentMarketView(n).bread,6);assert.equal(residentMarketView(n).coins,stock.coins+3);
 const e=w.events.find(e=>e.eventType==="bakeryRetailSale");assert.equal(e.reserve,6);assert.deepEqual(e.evidenceIds,[professionView(w,n).eventId]);assert.equal(navigationFixture().lifeEventSite(e).placeId,"bakery");
 assert.match(ruleReply(w,n,"你还记得面包直售吗？").reply,/收到 3 星币/);assert.deepEqual(ruleReply(w,n,"你还记得面包直售吗？").evidenceIds,[e.id]);assert.equal(retrieve(n,"你还记得面包直售吗？")[0].eventId,e.id);
 assert.equal(retrieve(w.npcs.find(x=>x.id==="qing"),"你还记得面包直售吗？").length,0);
 const ledger=npcLedgerView(w).days[0];assert.equal(ledger.stats.breadRetailSold,1);assert.equal(ledger.stats.bakeryRetailRevenue,3);assert.equal(ledger.stats.breadEaten,0);assert.ok(ledger.balanced);
 assert.throws(()=>bakeryRetailAction(w,{day,quantity:1}),/今日/);
 for(let i=191;i<48*8;i++){advanceLife(w,1000+i*7000);if(i===203){const delivery=w.events.find(x=>x.eventType==="cafeDelivery"&&x.at===6600);assert.ok(delivery);}}
 assert.ok(npcLedgerView(w).days.every(d=>d.balanced));assert.ok(!w.events.some(x=>x.id===e.id));assert.deepEqual(ruleReply(w,n,"你还记得面包直售吗？").evidenceIds,[e.id]);
});
test("public bakery retail competing visitors transfer exactly one loaf and payment, preserve private receipts and separate personal shop",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner"),b=await state("guest");
 const seed=initialWorld();for(let i=0;i<191;i++)advanceLife(seed,1000+i*7000);delete seed.player;delete seed.quest;for(const n of seed.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(seed)).run();
 a=await state("owner");b=await state("guest");
 const move=async(uid,s)=>{const r=await call("/api/action",uid,body(s,"move",{x:28,y:15}));assert.equal(r.status,200);return r.j};
 a=await move("owner",a);b=await move("guest",b);
 assert.equal(bakeryRetailView(a.world).eligible,true);assert.equal(bakeryRetailView(b.world).eligible,true);
 const request=s=>body(s,"bakeryRetail",{quantity:1,day:4});
 const result=await Promise.all([call("/api/action","owner",request(a)),call("/api/action","guest",request(b))]);assert.deepEqual(result.map(r=>r.status).sort(),[200,409]);
 a=await state("owner");b=await state("guest");
 const stock=s=>residentMarketView(s.world.npcs.find(n=>n.id==="mi"));
 assert.deepEqual(stock(a),stock(b));assert.equal(stock(a).bread,6);assert.equal(stock(a).coins,54);
 const winner=result[0].status===200?a:b,loser=result[0].status===200?b:a;
 assert.equal(winner.world.player.inventory.honeyBread,1);assert.equal(winner.world.player.coins,27);assert.equal(loser.world.player.inventory.honeyBread,undefined);assert.equal(loser.world.player.coins,30);
 assert.ok(winner.world.player.bakeryRetailReceipt);assert.equal(loser.world.player.bakeryRetailReceipt,undefined);
 assert.ok(npcLedgerView(a.world).days[0].balanced);assert.equal(npcLedgerView(b.world).days[0].stats.breadRetailSold,1);
 assert.equal(a.world.events.filter(e=>e.eventType==="bakeryRetailSale").length,1);assert.equal(loser.world.events.filter(e=>e.eventType==="bakeryRetailReceipt").length,0);assert.equal(a.model.globalUsed,0);
 const privateState=(await call("/api/state","owner")).j;assert.equal(privateState.world.player.bakeryRetailReceipt,undefined);assert.equal(stock(privateState).bread,0);
});

test("four original seasonal sky charts require real clear night, observatory proximity, current time and correct identification",()=>{
 const w=initialWorld(),v=()=>starChartView(w),action=(choice,minute=w.minute)=>starChartAction(w,{choice,minute});
 assert.equal(v().available,false);assert.equal(v().nextAt,1140);assert.equal(v().count,0);
 for(let i=0;i<22;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.minute,1140);assert.equal(v().available,true);assert.equal(v().near,false);
 assert.throws(()=>action("spring-bell"),/观星台/);
 movePlayer(w,{x:32,y:28});const pre=structuredClone(w);
 assert.throws(()=>action("summer-sail"),/没有匹配/);assert.deepEqual(w,pre);
 assert.throws(()=>action("spring-bell",1110),/时段/);assert.deepEqual(w,pre);
 assert.match(action("spring-bell"),/1\/4/);assert.equal(v().count,1);assert.equal(v().record.orientation,"normal");assert.equal(w.player.coins,30);assert.equal(natureView(w).count,0);
 const e=w.events.at(-1);assert.equal(e.eventType,"starChartObserved");assert.equal(e.placeId,"observatory");assert.equal(e.weather,"clear");assert.equal(navigationFixture().lifeEventSite(e).placeId,"observatory");assert.throws(()=>action("spring-bell"),/已经收录/);
 w.minute=7*1440;assert.equal(v().available,true);assert.equal(v().orientation,"mirror");assert.match(action("summer-sail"),/2\/4/);
 w.minute=14*1440+1140;assert.equal(v().available,false);assert.equal(v().nextAt,15*1440);
 assert.throws(()=>action("autumn-leaf"),/晴朗夜晚/);
 w.minute=15*1440;assert.match(action("autumn-leaf"),/3\/4/);
 w.minute=21*1440+1140;assert.equal(v().available,false);assert.throws(()=>action("winter-crystal"),/晴朗夜晚/);
 w.minute=23*1440+1140;assert.match(action("winter-crystal"),/四季观星纪念完成/);
 assert.equal(v().count,4);assert.equal(v().nextAt,null);assert.equal(w.player.coins,30);assert.equal(natureView(w).count,0);assert.equal(medalShelfView(w).entries.find(e=>e.id==="starCharts").earned,true);
 const ye=w.npcs.find(n=>n.id==="ye");assert.equal(ruleReply(w,ye,"四季星图").evidenceIds.length,4);
 w.events=[];assert.equal(starChartHistory(w).length,4);assert.equal(starChartView(JSON.parse(JSON.stringify(w))).count,4);
 const invalid=structuredClone(w);invalid.player.starCharts[0].at=360;assert.equal(starChartHistory(invalid).length,3);
 const duplicate=structuredClone(w);duplicate.player.starCharts[1].eventId=duplicate.player.starCharts[0].eventId;assert.equal(starChartHistory(duplicate).length,3);
});
test("public seasonal sky chart uses shared time/revision and independent player records with no shared rewards or event",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 const body=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner"),b=await state("guest");const w=initialWorld();for(let i=0;i<22;i++)advanceLife(w,1000+i*7000);delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,revision=revision+1,last_step_ms=0 WHERE id=1").bind(JSON.stringify(w)).run();
 a=await state("owner");b=await state("guest");
 const move=async(uid,s)=>{const r=await call("/api/action",uid,body(s,"move",{x:32,y:28}));assert.equal(r.status,200);return r.j};
 a=await move("owner",a);
 const req=s=>body(s,"starChart",{minute:s.world.minute,choice:"spring-bell"});
 assert.equal((await call("/api/action","owner",{...req(a),revision:a.revision-1})).status,409);
 assert.equal((await call("/api/action","guest",req(b))).status,400);
 const ar=await call("/api/action","owner",req(a));assert.equal(ar.status,200,JSON.stringify(ar.j));a=ar.j;
 assert.equal(starChartView(a.world).count,1);assert.equal(a.world.player.coins,30);assert.equal(a.model.globalUsed,0);
 b=await state("guest");assert.equal(starChartView(b.world).count,0);assert.ok(!b.world.events.some(e=>e.eventType==="starChartObserved"));
 b=await move("guest",b);const br=await call("/api/action","guest",req(b));assert.equal(br.status,200);assert.equal(starChartView(br.j.world).count,1);assert.equal(br.j.world.player.coins,30);
 const raw=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);
 assert.ok(!raw.events.some(e=>e.eventType==="starChartObserved"));assert.equal(starChartView((await call("/api/state","owner")).j.world).count,0);
});

test("shared community soup escrows either real ingredient, allows exact reclaim, and feeds only through the existing pantry",()=>{
 const shared=initialWorld(),a=initialWorld(),b=initialWorld();delete shared.player;delete shared.quest;
 a.player.publicId="synthetic-a";b.player.publicId="synthetic-b";a.player.inventory={silverfish:1,sunroot:1};b.player.inventory={sunroot:2};
 const view=w=>communitySoupView(shared,w.player),op=(w,operation,item,eventId=view(w).eventId)=>communitySoupAction(w,{operation,item,eventId,day:view(w).day,quantity:1},shared);
 assert.throws(()=>op(a,"offer","silverfish"),/咖啡馆/);movePlayer(a,{x:19,y:7});movePlayer(b,{x:19,y:7});
 assert.throws(()=>communitySoupAction(a,{operation:"offer",item:"silverfish",day:0},a),/共享/);
 op(a,"offer","silverfish");assert.equal(a.player.inventory.silverfish,undefined);assert.equal(view(a).mine,true);assert.equal(view(b).mine,false);assert.equal(view(b).missing,"sunroot");assert.equal(cafePantryView(shared).stock,0);
 const old=view(a).eventId;assert.throws(()=>op(a,"finish","sunroot"),/参与条件/);assert.throws(()=>op(b,"reclaim","silverfish"),/参与条件/);assert.throws(()=>op(b,"finish","sunroot",old+1),/状态/);
 shared.minute+=1440;a.minute=b.minute=shared.minute;assert.equal(view(a).pending,true);op(a,"reclaim","silverfish");assert.equal(a.player.inventory.silverfish,1);assert.equal(view(b).pending,false);
 op(a,"offer","silverfish");assert.notEqual(view(a).eventId,old);const pledge=view(a).eventId;op(b,"finish","sunroot");
 assert.equal(b.player.inventory.sunroot,1);assert.equal(a.player.inventory.sunroot,1);assert.equal(view(a).participated,true);assert.equal(view(b).participated,true);assert.equal(cafePantryView(shared).record.itemId,"riverSoup");
 assert.equal(cafePantryView(shared).stock,1);assert.equal(a.player.inventory.riverSoup,undefined);assert.equal(b.player.inventory.riverSoup,undefined);
 const stock=shared.events.at(-1);assert.equal(stock.communitySoup,true);assert.deepEqual(stock.evidenceIds,[pledge]);assert.throws(()=>op(a,"reclaim","silverfish"),/参与条件/);assert.ok(npcLedgerView(shared).days[0].balanced);
 const n=shared.npcs.find(n=>n.id==="lan");for(const other of shared.npcs)other.satiety=100;Object.assign(n,{x:19,y:7,location:"cafe",action:"socialize",satiety:20});delete n.destination;
 cafePantryTick(shared);assert.equal(n.satiety,85);assert.equal(cafePantryView(shared).stock,0);assert.ok(view(b).mealEventId);assert.equal(n.lastMeal.itemId,"riverSoup");assert.ok(npcLedgerView(shared).days[0].balanced);assert.throws(()=>op(a,"offer","sunroot"),/参与条件/);
 assert.equal(a.player.coins,30);assert.equal(b.player.coins,30);assert.equal(n.relationships.player,0);
 const mealId=view(b).mealEventId;shared.minute+=1440;a.minute=b.minute=shared.minute;
 a.player.inventory.honeyBread=1;cafePantryDonate(a,{day:view(a).day},shared);assert.equal(view(b).mealEventId,mealId);assert.equal(view(b).mealNpcId,"lan");
 assert.throws(()=>op(a,"offer","sunroot"),/参与条件/);assert.equal(cafePantryView(shared).record.itemId,"honeyBread");
});
test("public community soup uses dual-revision CAS, anonymous shared state and independent personal receipts",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,body=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 const seed=async(uid,item)=>{let s=await state(uid),own=JSON.parse((await db.prepare("SELECT state_json FROM public_players WHERE user_id=?").bind(uid).first()).state_json);own.player.inventory[item]=1;await db.prepare("UPDATE public_players SET state_json=?,revision=revision+1 WHERE user_id=?").bind(JSON.stringify(own),uid).run();return act(uid,await state(uid),"move",{x:19,y:7})};
 let a=await seed("owner","silverfish"),b=await seed("guest","sunroot"),c=await seed("third","sunroot");
 const req=(s,operation,item)=>body(s,"communitySoup",{operation,item,day:s.world.communitySoup.day,eventId:s.world.communitySoup.eventId,quantity:1});
 a=(await call("/api/action","owner",req(a,"offer","silverfish"))).j;
 assert.equal(a.world.communitySoup.pending,true);assert.equal(a.world.player.inventory.silverfish,undefined);b=await state("guest");c=await state("third");
 assert.ok(!Object.hasOwn(b.world,"communitySoupRecord"));assert.ok(!JSON.stringify(b.world.communitySoup).includes(a.world.player.publicId));assert.equal(b.world.player.communitySoupReceipt,undefined);
 const result=await Promise.all([call("/api/action","guest",req(b,"finish","sunroot")),call("/api/action","third",req(c,"finish","sunroot")),call("/api/action","owner",req(a,"reclaim","silverfish"))]);
 assert.equal(result.filter(r=>r.status===200).length,1);assert.equal(result.filter(r=>r.status===409).length,2);
 a=await state("owner");b=await state("guest");c=await state("third");
 if(result[2].status===200){assert.equal(a.world.player.inventory.silverfish,1);assert.equal(b.world.player.inventory.sunroot,1);assert.equal(c.world.player.inventory.sunroot,1);assert.equal(cafePantryView(a.world).stock,0)}
 else{assert.equal(a.world.player.inventory.silverfish,undefined);assert.equal((b.world.player.inventory.sunroot||0)+(c.world.player.inventory.sunroot||0),1);assert.equal(cafePantryView(a.world).stock,1);assert.equal(a.world.communitySoup.participated,true);assert.equal(b.world.communitySoup.participated!==c.world.communitySoup.participated,true);assert.equal(a.world.events.filter(e=>e.communitySoup).length,1)}
 assert.equal(a.model.globalUsed,0);const privateTown=(await call("/api/state","owner")).j.world;assert.equal(privateTown.communitySoup,undefined);assert.equal(privateTown.player.communitySoupReceipt,undefined);
});

test("Hui naturally exhibits a completed artwork at the market only after actual settled time, with independent visit evidence",()=>{
 const w=initialWorld(),n=w.npcs.find(x=>x.id==="hui");for(let i=0;i<103;i++)advanceLife(w,1000+i*7000);
 const paint=artistGallery(w,n)[0].painting;assert.ok(paint);assert.equal(artistExhibitHistory(w).length,0);assert.match(ruleReply(w,n,"集市画展").reply,/还没有/);
 assert.throws(()=>artistExhibitAction(w,{place:"market",exhibitId:paint.eventId}),/尚无/);
 for(let i=103;i<144;i++)advanceLife(w,1000+i*7000);assert.equal(artistExhibitHistory(w).length,0);
 advanceLife(w,1000+144*7000);const ex=artistExhibitHistory(w)[0];assert.equal(ex.at,4830);assert.equal(ex.paintingId,paint.eventId);const e=w.events.find(e=>e.id===ex.eventId);
 assert.equal(e.eventType,"artistExhibited");assert.equal(e.placeId,"market");assert.deepEqual(e.evidenceIds,[paint.eventId]);assert.equal(e.minutes,30);assert.equal(n.location,"market");
 assert.deepEqual(retrieve(n,"集市画廊").map(m=>m.eventId),[ex.eventId]);assert.equal(retrieve(w.npcs[0],"集市画廊").length,0);
 assert.throws(()=>artistExhibitAction(w,{place:"market",exhibitId:ex.eventId}),/集市/);movePlayer(w,{x:29,y:8});
 assert.throws(()=>artistExhibitAction(w,{place:"market",exhibitId:paint.eventId}),/尚无/);
 assert.match(artistExhibitAction(w,{place:"market",exhibitId:ex.eventId}),/1\/7/);const v=artistExhibitView(w);assert.equal(v.count,1);assert.equal(v.history[0].exhibitId,ex.eventId);assert.equal(w.player.coins,30);assert.equal(ex.paintingId,paint.eventId);assert.throws(()=>artistExhibitAction(w,{place:"market",exhibitId:ex.eventId}),/已经/);
 assert.deepEqual(ruleReply(w,n,"集市画展").evidenceIds,[ex.eventId,v.history[0].eventId]);assert.equal(navigationFixture().lifeEventSite(e).placeId,"market");
 for(let i=145;i<48*12;i++)advanceLife(w,1000+i*7000);assert.equal(w.events.some(e=>e.id===ex.eventId),false);assert.deepEqual(artistExhibitHistory(w),[ex]);assert.equal(artistExhibitView(JSON.parse(JSON.stringify(w))).count,1);
 const bad=structuredClone(w);bad.artistExhibits[0].paintingId=paint.eventId+1;assert.equal(artistExhibitHistory(bad).length,0);assert.equal(artistExhibitView(bad).count,0);
});
test("public market exhibition is shared, actual viewing private and guarded by shared revision",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,body=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner"),b=await state("guest");const w=initialWorld();for(let i=0;i<145;i++)advanceLife(w,1000+i*7000);delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,revision=revision+1,last_step_ms=0 WHERE id=1").bind(JSON.stringify(w)).run();
 a=await state("owner");b=await state("guest");const ex=artistExhibitHistory(a.world)[0];assert.deepEqual(artistExhibitHistory(a.world),artistExhibitHistory(b.world));
 const go=async(uid,s)=>{const r=await call("/api/action",uid,body(s,"move",{x:29,y:8}));assert.equal(r.status,200);return r.j};
 a=await go("owner",a);const req=s=>body(s,"artistExhibit",{place:ex.place,exhibitId:ex.eventId});
 assert.equal((await call("/api/action","owner",{...req(a),revision:a.revision-1})).status,409);assert.equal((await call("/api/action","guest",req(b))).status,400);
 const result=await call("/api/action","owner",req(a));assert.equal(result.status,200,JSON.stringify(result.j));assert.equal(artistExhibitView(result.j.world).count,1);
 b=await state("guest");assert.equal(artistExhibitView(b.world).count,0);assert.ok(!b.world.events.some(e=>e.eventType==="artistExhibitViewed"));
 b=await go("guest",b);const br=await call("/api/action","guest",req(b));assert.equal(br.status,200);assert.equal(artistExhibitView(br.j.world).count,1);assert.equal(br.j.world.player.coins,30);assert.equal(br.j.model.globalUsed,0);
 const raw=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);assert.ok(!raw.events.some(e=>e.eventType==="artistExhibitViewed"));assert.equal(artistExhibitView((await call("/api/state","owner")).j.world).count,0);
});

test("night rest derives actual settled home intervals across midnight, not forecast or immediate arrival",()=>{
 const w=initialWorld(),bai=w.npcs.find(n=>n.id==="bai"),post=w.npcs.find(n=>n.id==="post"),lan=w.npcs.find(n=>n.id==="lan"),view=n=>residentNightRestView(w,n);
 assert.equal(view(bai).night,false);assert.equal(view(bai).last,null);assert.equal(nightRestDay(1319),null);
 for(let i=0;i<28;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.minute,1320);assert.equal(view(bai).active,true);assert.equal(view(post).active,false);assert.equal(view(bai).current.minutes,0);assert.equal(view(bai).current.observed,0);
 advanceLife(w,1000+28*7000);assert.equal(view(bai).current.minutes,30);assert.equal(view(lan).active,true);assert.equal(view(lan).current.minutes,0);assert.equal(view(lan).current.observed,30);
 for(let i=29;i<44;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.minute,1800);assert.equal(view(bai).night,false);assert.equal(view(bai).last.minutes,480);assert.equal(view(bai).last.longest,480);assert.equal(view(post).last.minutes,270);assert.equal(view(post).last.observed,480);assert.equal(view(post).last.complete,true);assert.equal(view(post).last.slots.filter(s=>s==="rest").length,9);
 assert.match(ruleReply(w,post,"昨晚休息了多久？").reply,/4.5小时/);assert.equal(ruleReply(w,post,"昨晚休息了多久？").evidenceIds.length,0);
 assert.deepEqual(residentNightRestView(JSON.parse(JSON.stringify(w)),JSON.parse(JSON.stringify(post))),view(post));
 for(let i=44;i<48*10;i++)advanceLife(w,1000+i*7000);
 assert.ok(view(bai).history.length<=7);assert.ok(bai.nightRestRecords.length<=8);assert.equal(w.player.coins,30);
});
test("night rest partial old save, duplicate tick, interrupted rest, nonhome recovery and corrupt future slots remain conservative",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="bai"),view=()=>residentNightRestView(w,n);
 w.minute=1500;assert.equal(nightRestDay(w.minute),0);assert.equal(view().current.observed,0);assert.equal(residentNightRestAt(w,n),true);
 // The first available snapshot is at 01:00, not the start of the night.
 w.minute=1530;trackResidentNightRest(w,new Map([[n.id,true]]),1500);assert.equal(view().current.observed,30);assert.equal(view().current.minutes,30);assert.equal(view().current.slots.slice(0,6).every(s=>s==="unknown"),true);
 trackResidentNightRest(w,new Map([[n.id,true]]),1500);assert.equal(view().current.minutes,30);
 n.destination="plaza";assert.equal(residentNightRestAt(w,n),false);w.minute=1560;trackResidentNightRest(w,new Map([[n.id,true]]),1530);assert.equal(view().current.minutes,30);assert.equal(view().current.observed,60);
 delete n.destination;n.recovery={place:"library"};w.minute=1590;trackResidentNightRest(w,new Map([[n.id,false]]),1560);assert.equal(view().current.minutes,30);
 delete n.recovery;n.location="plaza";assert.equal(residentNightRestAt(w,n),false);n.location="library";
 w.conversation={participants:[{id:n.id}]};assert.equal(residentNightRestAt(w,n),false);delete w.conversation;
 w.minute=1800;assert.equal(view().last.observed,90);assert.equal(view().last.minutes,30);assert.equal(view().last.complete,false);assert.match(ruleReply(w,n,"昨晚睡得怎么样").reply,/未观察的时间不能判断/);
 const bad=structuredClone(w);bad.npcs[0].nightRestRecords=[{day:1,observed:1,rest:1},{day:0,observed:1,rest:2}];assert.equal(nightRestRecords(bad,bad.npcs[0]).length,0);
 const fresh=initialWorld();fresh.minute=1800;assert.equal(residentNightRestView(fresh,fresh.npcs[0]).last,null);assert.match(ruleReply(fresh,fresh.npcs[0],"昨晚休息了多久").reply,/还没有/);
});
test("shared night rest metrics are identical to both visitors, no private world history is imported",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 let a=await state("owner"),b=await state("guest");const w=initialWorld();for(let i=0;i<44;i++)advanceLife(w,1000+i*7000);delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,revision=revision+1 WHERE id=1").bind(JSON.stringify(w)).run();
 a=await state("owner");b=await state("guest");const v=s=>residentNightRestView(s.world,s.world.npcs.find(n=>n.id==="post"));assert.deepEqual(v(a),v(b));assert.equal(v(a).last.minutes,270);
 assert.equal(v((await call("/api/state","owner")).j).last,null);assert.equal(a.world.player.coins,30);assert.equal(a.model.globalUsed,0);
});

test("night rest model chat gets actual bounded metrics only for a relevant explicit question via mock provider",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;let a=await state("owner");
 const w=initialWorld();for(let i=0;i<44;i++)advanceLife(w,1000+i*7000);delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,revision=revision+1 WHERE id=1").bind(JSON.stringify(w)).run();a=await state("owner");
 const move=await call("/api/action","owner",{world:"public",type:"move",playerRevision:a.playerRevision,revision:a.revision,x:5,y:15});assert.equal(move.status,200);a=move.j;
 const captured=[],orig=globalThis.fetch;
 try{
  globalThis.fetch=async(url,options)=>{const m=JSON.parse(options.body).messages;captured.push({system:m[0].content,payload:JSON.parse(m[1].content)});return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({reply:"这是模拟供应商回复"})}}],usage:{total_tokens:15}}),{status:200})};
  for(const message of ["昨晚休息了多久？","你好"]){const r=await call("/api/action","owner",{world:"public",type:"chat",mode:"ai",npc:"post",message,playerRevision:a.playerRevision,revision:a.revision});assert.equal(r.status,200,JSON.stringify(r.j));a=r.j}
  assert.equal(captured.length,2);assert.equal(captured[0].payload.nightRest.lastCompleted.actualHomeRestMinutes,270);assert.equal(captured[0].payload.nightRest.lastCompleted.observedMinutes,480);assert.equal(captured[0].payload.nightRest.lastCompleted.longestContinuousMinutes,270);assert.match(captured[0].system,/未观测或空值/);assert.equal(captured[1].payload.nightRest,undefined);assert.doesNotMatch(captured[1].system,/未观测或空值/);
 }finally{globalThis.fetch=orig}
});

test("three-water fishing tour requires new real casts and legal catches at all three distinct points, preserves fish and rewards once",()=>{
 const w=initialWorld(),xi=w.npcs.find(n=>n.id==="xi"),view=()=>fishTourView(w),act=(operation)=>fishTourAction(w,{operation,acceptedId:view().acceptedEventId}),fish=(operation,spot,item)=>fishAction(w,{operation,spot,item});
 assert.throws(()=>act("accept"),/汐舟/);advanceLife(w,1000);
 movePlayer(w,{x:12,y:17});fish("cast","pond","silverfish");movePlayer(w,{x:17,y:25});act("accept");assert.equal(view().status,"active");assert.equal(view().count,0);
 const accept=view().acceptedEventId;assert.throws(()=>act("finish"),/需要/);assert.throws(()=>act("accept"),/已接取/);
 movePlayer(w,{x:12,y:17});w.minute+=30;fish("reel","pond","silverfish");assert.equal(view().count,0);
 // Legacy ordinary pond fishing may reach over a blocked bank; this tour never credits it.
 movePlayer(w,{x:12,y:14});fish("cast","pond","silverfish");w.minute+=30;fish("reel","pond","silverfish");assert.equal(view().count,0);
 movePlayer(w,{x:12,y:17});fish("cast","pond","silverfish");w.minute+=30;fish("reel","pond","silverfish");assert.equal(view().count,1);assert.ok(view().records[0].castId>accept);
 fish("cast","pond","silverfish");w.minute+=30;fish("reel","pond","silverfish");assert.equal(view().count,1);
 movePlayer(w,{x:17,y:25});fish("cast","harbor","moonbass");w.minute+=60;fish("reel","harbor","moonbass");assert.equal(view().count,2);
 movePlayer(w,{x:46,y:39});fish("cast","reedbank","moonbass");w.minute+=60;fish("reel","reedbank","moonbass");assert.equal(view().count,3);assert.equal(view().status,"ready");assert.equal(w.player.inventory.silverfish,4);assert.equal(w.player.inventory.moonbass,2);
 assert.throws(()=>act("finish"),/汐舟/);movePlayer(w,{x:17,y:25});const before=w.player.coins,aff=xi.relationships.player;assert.match(act("finish"),/完成/);assert.equal(w.player.coins,before+10);assert.equal(xi.relationships.player,aff+5);assert.equal(view().status,"complete");assert.equal(w.player.inventory.moonbass,2);
 const complete=view().complete;assert.equal(complete.evidenceIds.length,3);assert.equal(medalShelfView(w).entries.find(e=>e.id==="fishTour").earned,true);assert.throws(()=>act("finish"),/仅限一次/);assert.equal(w.player.coins,before+10);
 assert.match(ruleReply(w,xi,"三水钓鱼巡礼").reply,/亲自完成/);assert.deepEqual(retrieve(xi,"三水钓鱼巡礼").map(m=>m.eventId),[complete.eventId]);w.events=[];assert.equal(fishTourView(JSON.parse(JSON.stringify(w))).status,"complete");
 const bad=structuredClone(w);bad.player.fishTour.records[0].x=12;bad.player.fishTour.records[0].y=14;assert.equal(fishTourView(bad).count,2);
});
test("public fishing tour remains private, requires current shared revision, and serializes duplicate reward",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,body=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner"),b=await state("guest");
 const step=async s=>{await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();return use("owner",s,"ruleStep")};
 const use=async(uid,s,type,extra={})=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await step(a);a=await use("owner",a,"move",{x:17,y:25});
 assert.equal((await call("/api/action","owner",{...body(a,"fishTour",{operation:"accept"}),revision:a.revision-1})).status,409);
 a=await use("owner",a,"fishTour",{operation:"accept"});assert.equal(fishTourView(a.world).status,"active");
 b=await state("guest");assert.equal(fishTourView(b.world).status,"available");assert.equal(b.world.player.fishTour,undefined);
 for(const [spot,item,x,y,steps] of [["pond","silverfish",12,17,1],["harbor","moonbass",17,25,2],["reedbank","moonbass",46,39,2]]){
  a=await use("owner",a,"move",{x,y});if(spot==="reedbank")while(!fishAvailableAt(item,a.world.minute,spot))a=await step(a);
  a=await use("owner",a,"fish",{operation:"cast",spot,item});for(let i=0;i<steps;i++)a=await step(a);
  a=await use("owner",a,"fish",{operation:"reel",spot,item});
 }
 assert.equal(fishTourView(a.world).status,"ready");const xi=a.world.npcs.find(n=>n.id==="xi");a=await use("owner",a,"move",{x:xi.x,y:xi.y});assert.ok(fishTourView(a.world).near);
 const req=body(a,"fishTour",{operation:"finish",acceptedId:fishTourView(a.world).acceptedEventId}),result=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(result.map(r=>r.status).sort(),[200,409]);a=await state("owner");b=await state("guest");
 assert.equal(a.world.player.coins,40);assert.equal(a.world.player.inventory.moonbass,2);assert.equal(fishTourView(a.world).status,"complete");assert.equal(fishTourView(b.world).count,0);assert.equal(b.world.player.coins,30);assert.ok(!b.world.events.some(e=>e.eventType==="fishTourCompleted"));assert.equal(b.world.npcs.find(n=>n.id==="xi").relationships.player,0);
 const personal=(await call("/api/state","owner")).j;assert.equal(fishTourView(personal.world).status,"available");assert.equal(a.model.globalUsed,0);
});

test("repeated resident bakery retail stress protects supply and meals on both fresh and mature towns with real three-traveler purchases",()=>{
 function simulate(warm,buy){
  const w=initialWorld();delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
  for(let i=0;i<warm;i++)advanceLife(w,1000+i*7000);
  const buyers=buy?Array.from({length:3},(_,i)=>{const p=initialWorld();p.player.publicId="retail-stress-"+i;movePlayer(p,{x:28,y:15});return p}):[];
  let last=w.seq,sales=0,delivery=0,trade=0,zero=0,hungry=0,work=0,chat=0;
  for(let i=0;i<48*28;i++){
   advanceLife(w,1000+(warm+i)*7000);
   const p=buyers.find(p=>p.player.coins>=3&&(p.player.inventory.honeyBread||0)<20);
   if(p){p.minute=w.minute;const v=bakeryRetailView({...w,player:p.player});if(v.eligible){const before=residentMarketView(w.npcs.find(n=>n.id==="mi"));bakeryRetailAction(p,{day:v.day,quantity:1},w);const after=residentMarketView(w.npcs.find(n=>n.id==="mi"));assert.equal(after.bread,before.bread-1);assert.ok(after.bread>=v.reserve);assert.equal(after.coins,before.coins+3);sales++}}
   for(const e of w.events.filter(e=>e.id>last)){if(e.eventType==="cafeDelivery")delivery++;if(e.eventType==="npcTrade")trade++;if(e.eventType==="professionComplete")work++;if(e.kind==="social")chat++}last=w.seq;
   for(const n of w.npcs){zero+=+(n.satiety===0);hungry+=+(n.satiety<=45)}
   assert.ok(npcLedgerView(w).days.every(d=>d.balanced));
  }
  assert.equal(buyers.reduce((s,p)=>s+p.player.coins,0),buyers.length*30-sales*3);assert.equal(buyers.reduce((s,p)=>s+(p.player.inventory.honeyBread||0),0),sales);
  return {sales,delivery,trade,zero,hungry,work,chat};
 }
 const fresh=simulate(0,false),withFresh=simulate(0,true),mature=simulate(48*28,false),withMature=simulate(48*28,true);
 assert.deepEqual({sales:fresh.sales,delivery:fresh.delivery,trade:fresh.trade,zero:fresh.zero,hungry:fresh.hungry,work:fresh.work},{sales:0,delivery:26,trade:116,zero:610,hungry:3850,work:264});
 assert.deepEqual({sales:withFresh.sales,delivery:withFresh.delivery,trade:withFresh.trade,zero:withFresh.zero,hungry:withFresh.hungry,work:withFresh.work},{sales:2,delivery:24,trade:114,zero:620,hungry:3952,work:264});
 assert.deepEqual({sales:mature.sales,delivery:mature.delivery,trade:mature.trade,zero:mature.zero,hungry:mature.hungry,work:mature.work},{sales:0,delivery:8,trade:26,zero:2022,hungry:7206,work:263});
 assert.deepEqual({sales:withMature.sales,delivery:withMature.delivery,trade:withMature.trade,zero:withMature.zero,hungry:withMature.hungry,work:withMature.work},{sales:1,delivery:8,trade:25,zero:2042,hungry:7250,work:263});assert.equal(fresh.chat,withFresh.chat);assert.equal(mature.chat,withMature.chat);
});

test("personal medal shelf uses physically crafted furniture and only actual earned challenge evidence, three unique slots with no reward or consumption",()=>{
 const w=initialWorld(),view=()=>medalShelfView(w),house=(operation,extra={})=>houseAction(w,{operation,...extra}),display=(slot,medal)=>house("medalDisplay",{slot,medal});
 assert.equal(view().owned,false);assert.equal(view().earned,0);assert.throws(()=>display(0,"waterTour"),/摆放/);
 movePlayer(w,{x:36,y:8});assert.throws(()=>house("craft",{item:"medalShelf"}),/原料/);assert.throws(()=>house("buy",{item:"medalShelf"}),/只能/);
 movePlayer(w,{x:6,y:27});gatherAction(w,{node:"wood"});movePlayer(w,{x:19,y:27});gatherAction(w,{node:"stone"});movePlayer(w,{x:36,y:8});house("craft",{item:"medalShelf"});assert.equal(view().owned,true);assert.equal(w.player.coins,30);assert.deepEqual(w.player.inventory,{});
 movePlayer(w,{x:5,y:15});house("place",{item:"medalShelf",x:1,y:1});assert.equal(view().placed,true);assert.throws(()=>display(0,"waterTour"),/真实获得/);assert.throws(()=>display(3,"waterTour"),/位置/);
 for(const [place,x,y] of [["plaza",12,10],["pond",12,16],["park",6,25]]){movePlayer(w,{x,y});tourAction(w,{place})}
 for(const [i,place,x,y] of [[0,"library",5,7],[1,"observatory",32,28],[2,"spring",54,10]]){movePlayer(w,{x,y});starRiddleAction(w,{operation:"inspect",place,stage:i})}
 movePlayer(w,{x:12,y:10});starRiddleAction(w,{operation:"solve",stage:3,answer:"泉星月"});assert.equal(view().earned,2);
 const coins=w.player.coins;assert.equal(coins,54);assert.throws(()=>display(0,"waterTour"),/小屋/);
 movePlayer(w,{x:5,y:15});display(0,"waterTour");display(1,"riddle");assert.equal(view().slots[0].id,"waterTour");assert.equal(view().slots[1].id,"riddle");assert.deepEqual(view().slots[0].evidenceIds,tourView(w).history.map(r=>r.eventId));assert.throws(()=>display(2,"waterTour"),/已经展示/);assert.throws(()=>display(2,"fishTour"),/真实获得/);
 house("medalClear",{slot:0});assert.equal(view().slots[0],null);display(1,"waterTour");assert.equal(view().slots[1].id,"waterTour");assert.equal(view().entries.find(e=>e.id==="riddle").earned,true);display(2,"riddle");assert.equal(w.player.coins,coins);assert.deepEqual(w.player.inventory,{});
 house("remove",{x:1,y:1});assert.equal(view().placed,false);assert.equal(view().slots[1].id,"waterTour");assert.throws(()=>house("medalClear",{slot:1}),/摆放/);
 house("place",{item:"medalShelf",x:4,y:2});assert.equal(view().placed,true);assert.equal(view().slots[2].id,"riddle");assert.equal(houseView(w).owned.medalShelf,1);
 w.events=[];assert.deepEqual(medalShelfView(JSON.parse(JSON.stringify(w))).slots,view().slots);const bad=structuredClone(w);bad.player.medalShelf.push({slot:0,id:"starCharts",at:w.minute,eventId:w.seq+1,evidenceIds:[1]});assert.equal(medalShelfView(bad).slots[0],null);
});
test("public travelers own independent medal shelves and CAS prevents duplicate display or sharing of private milestones",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,body=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner"),b=await state("guest");
 const use=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 for(const [place,x,y] of [["plaza",12,10],["pond",12,16],["park",6,25]]){a=await use("owner",a,"move",{x,y});a=await use("owner",a,"tour",{place})}
 const createShelf=async(uid,s)=>{for(const [node,x,y] of [["wood",6,27],["stone",19,27]]){s=await use(uid,s,"move",{x,y});s=await use(uid,s,"gather",{node})}s=await use(uid,s,"move",{x:36,y:8});s=await use(uid,s,"house",{operation:"craft",item:"medalShelf"});s=await use(uid,s,"move",{x:5,y:15});return use(uid,s,"house",{operation:"place",item:"medalShelf",x:1,y:1})};
 a=await createShelf("owner",a);b=await createShelf("guest",b);
 assert.equal(medalShelfView(b.world).earned,0);assert.equal((await call("/api/action","guest",body(b,"house",{operation:"medalDisplay",slot:0,medal:"waterTour"}))).status,400);
 const req=body(a,"house",{operation:"medalDisplay",slot:0,medal:"waterTour"}),results=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 a=await state("owner");b=await state("guest");assert.equal(medalShelfView(a.world).slots[0].id,"waterTour");assert.equal(medalShelfView(b.world).slots[0],null);assert.equal(b.world.player.medalShelf,undefined);assert.equal(a.world.player.coins,42);assert.equal(b.world.player.coins,30);assert.ok(!b.world.events.some(e=>e.eventType==="medalShelfDisplayed"));
 const shared=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);assert.ok(!shared.events.some(e=>e.eventType==="medalShelfDisplayed"));assert.equal(medalShelfView((await call("/api/state","owner")).j.world).owned,false);assert.equal(a.model.globalUsed,0);
});

test("居民观赏真实展画需完整半小时、保留独立证据且不抢占生活",()=>{
 const w=initialWorld();for(let i=0;i<153;i++)advanceLife(w,1000+i*7000);
 const ex=artistExhibitHistory(w)[0],mi=w.npcs.find(n=>n.id==="mi"),hui=w.npcs.find(n=>n.id==="hui");
 assert.ok(ex);assert.equal(w.minute,5070);assert.equal(residentArtAt(w,mi),true);assert.equal(residentArtVisits(w,mi).length,0);
 assert.deepEqual(ruleReply(w,mi,"你看过什么画？").evidenceIds,[]);
 const checks=structuredClone(w),viewer=checks.npcs.find(n=>n.id==="mi");checks.minute+=30;
 residentArtTick(checks,new Set(),5070);assert.equal(residentArtVisits(checks,viewer).length,0);
 viewer.destination="bakery";residentArtTick(checks,new Set(["mi"]),5070);assert.equal(residentArtVisits(checks,viewer).length,0);
 viewer.destination=null;viewer.action="work";residentArtTick(checks,new Set(["mi"]),5070);assert.equal(residentArtVisits(checks,viewer).length,0);
 advanceLife(w,1000+153*7000);
 const r=residentArtVisits(w,mi)[0],e=w.events.find(e=>e.id===r.eventId);
 assert.equal(r.at,5100);assert.equal(r.exhibitId,ex.eventId);assert.equal(e.minutes,30);assert.equal(e.npcId,mi.id);
 assert.equal(artistExhibitView(w).entries[0].visitors[0].npcId,mi.id);assert.equal(artistExhibitView(w).count,0);assert.equal(w.player.coins,30);
 assert.deepEqual(ruleReply(w,mi,"你看过什么画？").evidenceIds,[r.eventId]);assert.deepEqual(ruleReply(w,hui,"画廊访客").evidenceIds,[r.eventId]);
 assert.deepEqual(chatMemorySelection(w,mi,"观画经历").candidates.map(m=>m.eventId),[r.eventId]);assert.equal(navigationFixture().lifeEventSite(e).placeId,"market");
 for(let i=154;i<48*12;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.events.some(e=>e.id===r.eventId),false);assert.deepEqual(residentArtVisits(w,mi),[r]);assert.deepEqual(residentArtVisits(JSON.parse(JSON.stringify(w)),JSON.parse(JSON.stringify(mi))),[r]);
 const bad=structuredClone(w),copy=bad.npcs.find(n=>n.id==="mi");copy.memory.find(m=>m.eventId===r.eventId).evidenceIds=[ex.eventId+1];assert.equal(residentArtVisits(bad,copy).length,0);assert.deepEqual(chatMemorySelection(bad,copy,"观画经历").candidates,[]);
 const impostor=w.npcs.find(n=>n.id==="bai"),impostorCopy=structuredClone(impostor);impostorCopy.memory.push(structuredClone(mi.memory.find(m=>m.eventId===r.eventId)));assert.equal(residentArtVisits(w,impostorCopy).length,0);
});
test("公共居民观画证据跨旅人共享但不生成私人观画纪念",async()=>{
 const {db,call}=cadenceFixture();for(const id of ["owner","guest"])await call("/api/state?world=public",id);
 const w=initialWorld();for(let i=0;i<153;i++)advanceLife(w,1000+i*7000);delete w.player;delete w.quest;
 for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(w)).run();
 const a=(await call("/api/state?world=public","owner")).j;
 assert.equal(artistExhibitView(a.world).entries[0].visitors.length,0);
 const stepped=await call("/api/action","owner",{type:"ruleStep",world:"public",revision:a.revision,playerRevision:a.playerRevision});assert.equal(stepped.status,200);
 const b=(await call("/api/state?world=public","guest")).j,v=artistExhibitView(stepped.j.world),bv=artistExhibitView(b.world);
 assert.deepEqual(v.entries[0].visitors,bv.entries[0].visitors);assert.equal(v.entries[0].visitors[0].npcId,"mi");
 assert.equal(v.count,0);assert.equal(bv.count,0);assert.equal(b.model.globalUsed,0);assert.equal(artistExhibitView((await call("/api/state","owner")).j.world).entries.length,0);
});

test("特殊鱼抛竿时刻表精确跨午夜、天气、季节和涨退潮边界",()=>{
 const f=(id,spot,t)=>fishWindowForecast(id,spot,t),r=(from,to)=>({from,to});
 assert.equal(f("silverfish","pond",480).always,true);
 assert.equal(f("moonbass","pond",480),null);assert.equal(f("stareel","harbor",NaN),null);
 assert.deepEqual(f("raincarp","pond",480),{always:false,current:null,next:r(1440,2880)});
 assert.deepEqual(f("raincarp","pond",1440),{always:false,current:r(1440,2880),next:r(5760,7200)});
 assert.equal(f("raincarp","pond",2880).current,null);
 assert.deepEqual(f("stareel","harbor",480),{always:false,current:null,next:r(1140,1800)});
 assert.deepEqual(f("stareel","harbor",1440).current,r(1140,1800));
 assert.equal(f("stareel","harbor",1800).current,null);
 assert.deepEqual(f("moonbass","reedbank",480),{always:false,current:null,next:r(600,2340)});
 assert.deepEqual(f("moonbass","reedbank",600).current,r(600,2340));
 assert.equal(f("moonbass","reedbank",2340).current,null);
 assert.deepEqual(f("stareel","reedbank",480).next,r(1140,1800));
 assert.deepEqual(f("summerGlow","pond",480).next,r(7*1440+1140,7*1440+1320));
 const summer=7*1440+1320;assert.equal(f("summerGlow","pond",summer).current,null);
 for(const [id,spot] of [["raincarp","pond"],["summerGlow","pond"],["stareel","harbor"],["moonbass","reedbank"],["stareel","reedbank"]]){
  for(let t=0;t<28*1440;t+=137){
   const v=f(id,spot,t);assert.equal(!!v.current,fishAvailableAt(id,t,spot));
   if(v.current){assert.ok(v.current.from<=t&&v.current.to>t);assert.equal(fishAvailableAt(id,v.current.to-1,spot),true);assert.equal(fishAvailableAt(id,v.current.to,spot),false)}
   assert.ok(v.next&&v.next.from>t&&v.next.from-t<=28*1440);
   assert.equal(fishAvailableAt(id,v.next.from,spot),true);assert.equal(fishAvailableAt(id,v.next.from-1,spot),false);assert.equal(fishAvailableAt(id,v.next.to-1,spot),true);assert.equal(fishAvailableAt(id,v.next.to,spot),false);
  }
 }
});
test("时刻表只读，开放与结束仍由真实抛竿规则校验，锁定鱼线跨午夜收竿",()=>{
 const w=initialWorld();movePlayer(w,{x:12,y:16});
 const original=JSON.stringify(w);fishWindowForecast("raincarp","pond",w.minute);assert.equal(JSON.stringify(w),original);
 assert.throws(()=>fishAction(w,{operation:"cast",spot:"pond",item:"raincarp"}),/雨天|条件/);
 w.minute=1440;assert.equal(fishWindowForecast("raincarp","pond",w.minute).current.from,1440);
 fishAction(w,{operation:"cast",spot:"pond",item:"raincarp"});assert.equal(fishingView(w).item,"raincarp");
 w.minute=2880;assert.equal(fishWindowForecast("raincarp","pond",w.minute).current,null);assert.equal(fishingView(w).stage,"ready");
 fishAction(w,{operation:"reel",spot:"pond",item:"raincarp"});assert.equal(w.player.inventory.raincarp,1);
 assert.throws(()=>fishAction(w,{operation:"cast",spot:"pond",item:"raincarp"}),/雨天|条件/);
});

test("居民观画后自然遇见绘溪才分享亲眼见闻，双方真实对话与永久画展记录",()=>{
 const w=initialWorld();for(let i=0;i<157;i++)advanceLife(w,1000+i*7000);
 const mi=w.npcs.find(n=>n.id==="mi"),hui=w.npcs.find(n=>n.id==="hui");
 assert.equal(artistFeedbackHistory(w).length,0);assert.equal(residentArtVisits(w,mi)[0].eventId,467);assert.equal(w.conversation?.artFeedback,undefined);
 advanceLife(w,1000+157*7000);const c=w.conversation;
 assert.deepEqual(c.participants.map(p=>p.id).sort(),["hui","mi"]);assert.equal(c.artFeedback.visitId,467);assert.equal(c.artFeedback.exhibitId,424);assert.equal(c.dialogue.length,2);assert.deepEqual(c.dialogue.map(l=>l.id),["mi","hui"]);assert.match(c.dialogue[0].text,/炉火/);assert.match(c.dialogue[1].text,/谢谢/);assert.equal(artistFeedbackHistory(w).length,0);
 for(const change of [v=>v.dialogue[0].source="ai",v=>v.dialogue[1].text="随便聊聊天",v=>v.artFeedback.visitId++,v=>v.participants[0].id="post"]){
  const bad=structuredClone(w),session=bad.conversation;change(session);const e={id:999999,at:bad.minute+30,kind:"social",source:"rule",location:null};recordArtistFeedback(bad,session,e);assert.equal(artistFeedbackHistory(bad).length,0);assert.equal(e.artFeedback,undefined);
 }
 const no=structuredClone(w),n=no.npcs.find(n=>n.id==="mi"),h=no.npcs.find(n=>n.id==="hui");n.memory=n.memory.filter(m=>m.eventId!==467);assert.equal(artistFeedbackCandidate(no,no.conversation,n,h),null);
 advanceLife(w,1000+158*7000);const r=artistFeedbackHistory(w)[0],e=w.events.find(e=>e.id===r.eventId);
 assert.equal(r.eventId,491);assert.equal(r.at,5250);assert.equal(r.openedAt,5220);assert.equal(r.visitId,467);assert.equal(r.exhibitId,424);assert.equal(e.artFeedback.snapshot.eventId,467);assert.equal(e.dialogue.length,2);assert.equal(artistExhibitView(w).entries[0].feedback[0].eventId,491);assert.equal(artistExhibitView(w).count,0);assert.equal(w.player.coins,30);
 assert.deepEqual(ruleReply(w,hui,"画展感想").evidenceIds,[491]);assert.deepEqual(ruleReply(w,mi,"艺术交流").evidenceIds,[491]);assert.deepEqual(ruleReply(w,w.npcs.find(n=>n.id==="bai"),"画展感想").evidenceIds,[]);assert.deepEqual(chatMemorySelection(w,hui,"画作反馈").candidates.map(m=>m.eventId),[491]);
 const wrong=structuredClone(w);wrong.artistFeedback[0].visitId=468;assert.equal(artistFeedbackHistory(wrong).length,0);
 const wrongLine=structuredClone(w);wrongLine.events.find(e=>e.id===491).dialogue[1].text="伪造";assert.equal(artistFeedbackHistory(wrongLine).length,0);
 for(let i=159;i<48*12;i++)advanceLife(w,1000+i*7000);assert.equal(w.events.some(e=>e.id===491),false);assert.deepEqual(artistFeedbackHistory(JSON.parse(JSON.stringify(w))),[r]);assert.equal(residentArtVisits(w,mi).length,1);assert.equal(artistFeedbackCandidate(w,c,mi,hui),null);
});
test("画展反馈在公共世界共享，玩家私人聊天和个人画展记录不混入",async()=>{
 const {db,call}=cadenceFixture();for(const id of ["owner","guest"])await call("/api/state?world=public",id);
 const w=initialWorld();for(let i=0;i<158;i++)advanceLife(w,1000+i*7000);delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(w)).run();
 const a=(await call("/api/state?world=public","owner")).j;assert.equal(artistFeedbackHistory(a.world).length,0);
 const stepped=await call("/api/action","owner",{type:"ruleStep",world:"public",revision:a.revision,playerRevision:a.playerRevision});assert.equal(stepped.status,200);
 const b=(await call("/api/state?world=public","guest")).j,v=artistFeedbackHistory(stepped.j.world);assert.equal(v[0].eventId,491);assert.deepEqual(artistFeedbackHistory(b.world),v);assert.equal(artistExhibitView(b.world).count,0);assert.equal(b.model.globalUsed,0);assert.equal(artistFeedbackHistory((await call("/api/state","owner")).j.world).length,0);
});

test("双旅人星灯棋服务端从合法交替落子重建棋盘，拒绝重复和终局后的落子",()=>{
 assert.equal(travelerBoardReplay([]).turn,"star");assert.equal(travelerBoardReplay([0]).turn,"moon");
 assert.equal(travelerBoardReplay([0,3,1,4,2]).result,"star");assert.deepEqual(travelerBoardReplay([0,3,1,4,2]).line,[0,1,2]);
 assert.equal(travelerBoardReplay([0,3,1,4,8,5]).result,"moon");
 assert.equal(travelerBoardReplay([0,1,2,4,3,5,7,6,8]).result,"draw");
 for(const moves of [[0,0],[9],["1"],[0,3,1,4,2,5],new Array(10).fill(0)]) assert.equal(travelerBoardReplay(moves),null);
 assert.equal(travelerBoardPairNear({x:12,y:12},{x:12,y:10}),true);
 assert.equal(travelerBoardPairNear({x:12,y:13},{x:12,y:7}),false);
});
test("双旅人真实同意与相距校验、轮流落子、并发、匿名旁观、胜负和私人隔离",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 const send=(uid,s,operation,extra={})=>call("/api/action",uid,{world:"public",type:"travelerBoard",playerRevision:s.playerRevision,token:s.world.travelerBoard.token,ply:s.world.travelerBoard.ply,operation,...extra});
 const move=async(uid,x,y)=>{const s=await state(uid),r=await call("/api/action",uid,{world:"public",type:"move",playerRevision:s.playerRevision,x,y});assert.equal(r.status,200);return r.j;};
 let a=await move("owner",12,12),b=await move("guest",12,7),c=await state("other");assert.equal(a.world.travelerBoard.phase,"empty");
 const start=await send("owner",a,"start");assert.equal(start.status,200);a=start.j;b=await state("guest");
 assert.equal(a.world.travelerBoard.role,"star");assert.equal(b.world.travelerBoard.ready,false);assert.equal((await send("guest",b,"join")).status,400);assert.equal((await send("owner",a,"join")).status,409);
 b=await move("guest",12,10);a=await state("owner");assert.equal(b.world.travelerBoard.ready,true);
 const joined=await send("guest",b,"join");assert.equal(joined.status,200);b=joined.j;a=await state("owner");c=await state("other");
 assert.equal(a.world.travelerBoard.phase,"playing");assert.equal(b.world.travelerBoard.role,"moon");assert.equal(c.world.travelerBoard.role,null);assert.equal(c.world.travelerBoard.token,undefined);
 for(const s of [a,b,c]){assert.equal(s.world.travelerBoardRecord,undefined);for(const id of [a.world.player.publicId,b.world.player.publicId])assert.ok(!JSON.stringify(s.world.travelerBoard).includes(id))}
 assert.equal((await send("guest",b,"move",{cell:3})).status,409);assert.equal((await send("other",c,"cancel",{token:a.world.travelerBoard.token})).status,400);
 const race=await Promise.all([send("owner",a,"move",{cell:0}),send("owner",a,"move",{cell:1})]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
 a=await state("owner");b=await state("guest");const first=a.world.travelerBoard.cells.findIndex(x=>x==="star");assert.ok([0,1].includes(first));assert.equal((await send("guest",b,"move",{cell:first})).status,400);
 b=await move("guest",12,7);a=await state("owner");assert.equal(b.world.travelerBoard.ready,false);assert.equal((await send("guest",b,"move",{cell:3})).status,400);b=await move("guest",12,10);
 for(const [uid,cell] of [["guest",3],["owner",first===0?1:0],["guest",4],["owner",2]]){
  const s=await state(uid),r=await send(uid,s,"move",{cell});assert.equal(r.status,200,JSON.stringify(r.j));
 }
 a=await state("owner");b=await state("guest");c=await state("other");
 assert.equal(a.world.travelerBoard.phase,"finished");assert.equal(a.world.travelerBoard.result,"star");assert.deepEqual(a.world.travelerBoard.line,[0,1,2]);assert.deepEqual(a.world.travelerBoard.cells,b.world.travelerBoard.cells);assert.equal(c.world.travelerBoard.finishedId,a.world.travelerBoard.finishedId);assert.equal((await send("owner",a,"move",{cell:8})).status,409);
 assert.equal(a.world.player.coins,30);assert.equal(b.world.player.coins,30);assert.equal(a.model.globalUsed,0);assert.equal(a.world.player.starLink,undefined);assert.equal((await call("/api/state","owner")).j.world.travelerBoard,undefined);
 const e=a.world.events.find(e=>e.id===a.world.travelerBoard.finishedId);assert.equal(e.eventType,"travelerStarLinkFinished");assert.equal(e.result,"star");assert.ok(!JSON.stringify(e).includes(a.world.player.publicId));assert.ok(!JSON.stringify(e).includes(b.world.player.publicId));
 const next=await send("guest",b,"start");assert.equal(next.status,200);b=next.j;assert.equal(b.world.travelerBoard.role,"star");
 const raw=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);raw.travelerBoardRecord.expiresAt=Date.now()-1;await db.prepare("UPDATE public_worlds SET state_json=?,revision=revision+1 WHERE id=1").bind(JSON.stringify(raw)).run();
 a=await state("owner");assert.equal(a.world.travelerBoard.phase,"empty");assert.equal((await send("owner",a,"start")).status,200);a=await state("owner");assert.equal((await send("owner",a,"cancel")).status,200);assert.equal((await state("guest")).world.travelerBoard.phase,"empty");
});

test("私人小屋睡到清晨只在夜间及合法近距开放，逐步推进真实生活而非跳过模拟",()=>{
 assert.equal(homeRestTarget(1310),null);assert.equal(homeRestTarget(1320),1800);assert.equal(homeRestTarget(1410),1800);assert.equal(homeRestTarget(1440),1800);assert.equal(homeRestTarget(1770),1800);assert.equal(homeRestTarget(1800),null);
 const w=initialWorld();assert.equal(homeRestView(w).available,false);assert.throws(()=>homeRestAction(w,{targetAt:1800}),/小屋/);
 for(let i=0;i<28;i++)advanceLife(w,1000+i*7000);assert.equal(w.minute,1320);
 movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant",item:"starberry"});movePlayer(w,{x:17,y:25});fishAction(w,{operation:"cast",spot:"harbor",item:"stareel"});movePlayer(w,{x:5,y:15});
 const v=homeRestView(w);assert.equal(v.steps,16);assert.equal(v.available,true);assert.equal(cropView(w).stage,"growing");assert.equal(fishingView(w).stage,"waiting");
 assert.throws(()=>homeRestAction(w,{targetAt:999999},300000),/变化/);assert.equal(w.minute,1320);
 const normal=structuredClone(w);for(let i=0;i<16;i++)advanceLife(normal,300000+i*7000);
 const turn=w.turn;assert.match(homeRestAction(w,{targetAt:1800},300000),/16次/);assert.equal(w.minute,1800);assert.equal(w.turn,turn+16);
 assert.deepEqual(w.npcs,normal.npcs);assert.deepEqual(w.events.filter(e=>e.eventType!=="homeRested"),normal.events.slice(1));assert.equal(w.seq,normal.seq+1);
 assert.equal(w.player.coins,26);assert.deepEqual(w.player.inventory,normal.player.inventory);assert.deepEqual([w.player.x,w.player.y],[5,15]);assert.equal(cropView(w).stage,"ready");assert.equal(fishingView(w).stage,"ready");assert.equal(climateAt(w.minute).weather,"rain");
 assert.equal(homeRestView(w).available,false);const last=homeRestView(w).last;assert.equal(last.steps,16);assert.equal(last.from,1320);assert.equal(last.at,1800);assert.equal(navigationFixture().lifeEventSite(w.events.at(-1)).placeId,"cottage");assert.equal(navigationFixture().classifyLifeEvent(w.events.at(-1),false).scope,"mine");
 assert.throws(()=>homeRestAction(w,{targetAt:1800}),/22:00/);assert.deepEqual(homeRestView(JSON.parse(JSON.stringify(w))).last,last);
 const bad=structuredClone(w);bad.player.lastHomeRest.steps=999;assert.equal(homeRestView(bad).last,null);
});
test("私人休息API原子保存、拒绝陈旧请求，公共世界绝不被单人睡眠改变",async()=>{
 const {db,call}=cadenceFixture();await call("/api/state","owner");await call("/api/state?world=public","guest");
 const w=initialWorld();for(let i=0;i<28;i++)advanceLife(w,1000+i*7000);movePlayer(w,{x:5,y:15});
 await db.prepare("UPDATE towns SET state_json=? WHERE user_id=?").bind(JSON.stringify(w),"owner").run();
 const a=(await call("/api/state","owner")).j,p=(await call("/api/state?world=public","guest")).j;
 const req={type:"homeRest",world:"private",revision:a.revision,targetAt:1800};
 assert.equal((await call("/api/action","guest",{...req,world:"public",revision:p.revision,playerRevision:p.playerRevision})).status,400);
 const results=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 const resumed=(await call("/api/state","owner")).j;assert.equal(resumed.world.minute,1800);assert.equal(homeRestView(resumed.world).last.steps,16);assert.equal(resumed.model.globalUsed,0);
 const pub=(await call("/api/state?world=public","guest")).j;assert.equal(pub.world.minute,p.world.minute);assert.equal(pub.world.player.lastHomeRest,undefined);assert.ok(!pub.world.events.some(e=>e.eventType==="homeRested"));
 const guest=(await call("/api/state","guest")).j;assert.equal(guest.world.minute,480);assert.equal(guest.world.player.lastHomeRest,undefined);
});

test("夜铃真实晴夜研读四季星谱，独立于旅人星图且长期保存",()=>{
 const w=initialWorld();for(let i=0;i<25;i++)advanceLife(w,1000+i*7000);const n=w.npcs.find(n=>n.id==="ye");
 assert.equal(w.minute,1230);assert.equal(residentStarAt(w,n),true);assert.equal(residentStarNotebook(w).length,0);assert.deepEqual(ruleReply(w,n,"观星笔记").evidenceIds,[]);
 const blank=structuredClone(w),b=blank.npcs.find(n=>n.id==="ye");blank.minute=1260;residentStarTick(blank,false,1230);assert.equal(residentStarNotebook(blank).length,0);
 b.destination="harbor";residentStarTick(blank,true,1230);assert.equal(residentStarNotebook(blank).length,0);b.destination=null;b.action="work";residentStarTick(blank,true,1230);assert.equal(residentStarNotebook(blank).length,0);
 advanceLife(w,1000+25*7000);const first=residentStarNotebook(w)[0],e=w.events.find(e=>e.id===first.eventId);assert.equal(first.id,"spring-bell");assert.equal(first.eventId,124);assert.equal(first.at,1260);assert.equal(e.minutes,30);assert.equal(e.placeId,"observatory");assert.equal(starChartView(w).count,0);assert.deepEqual(ruleReply(w,n,"观星笔记").evidenceIds,[124]);assert.deepEqual(chatMemorySelection(w,n,"观星笔记").candidates.map(m=>m.eventId),[124]);assert.equal(navigationFixture().lifeEventSite(e).placeId,"observatory");
 for(let i=26;i<48*28;i++)advanceLife(w,1000+i*7000);const rows=residentStarNotebook(w);assert.deepEqual(rows.map(r=>r.id),["spring-bell","summer-sail","autumn-leaf","winter-crystal"]);assert.deepEqual(rows.map(r=>r.eventId),[124,1080,2171,3221]);assert.equal(w.events.some(e=>e.id===124),false);assert.equal(starChartView(w).count,0);assert.deepEqual(residentStarNotebook(JSON.parse(JSON.stringify(w))),rows);
 const bad=structuredClone(w),m=bad.npcs.find(n=>n.id==="ye").memory.find(m=>m.eventId===124);m.orientation="mirror";assert.equal(residentStarNotebook(bad).length,3);assert.equal(chatMemorySelection(bad,bad.npcs.find(n=>n.id==="ye"),"观星笔记").candidates.length,3);
});
test("夜铃自主星谱共享，个人观星图鉴与私人世界不混入",async()=>{
 const {db,call}=cadenceFixture();for(const id of ["owner","guest"])await call("/api/state?world=public",id);
 const w=initialWorld();for(let i=0;i<25;i++)advanceLife(w,1000+i*7000);delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(w)).run();
 const a=(await call("/api/state?world=public","owner")).j;assert.equal(residentStarNotebook(a.world).length,0);
 const r=await call("/api/action","owner",{type:"ruleStep",world:"public",revision:a.revision,playerRevision:a.playerRevision});assert.equal(r.status,200);
 const b=(await call("/api/state?world=public","guest")).j;assert.deepEqual(residentStarNotebook(r.j.world),residentStarNotebook(b.world));assert.equal(residentStarNotebook(b.world)[0].eventId,124);assert.equal(starChartView(b.world).count,0);assert.equal(b.model.globalUsed,0);assert.equal(residentStarNotebook((await call("/api/state","owner")).j.world).length,0);
});

test("cooperative light puzzle deterministically flips only orthogonal neighbors, solvable daily, stops at 12",()=>{
 const seeds=[[0,2,4,8],[1,3,5,7],[0,4,6,8]];
 for(let d=0;d<21;d++){const start=lightPuzzleReplay(d,[]);assert.equal(start.result,null);assert.equal(start.turn,"star");const after=lightPuzzleReplay(d,[4]);assert.deepEqual(after.cells.map((x,i)=>x!==start.cells[i]?i:null).filter(x=>x!==null),[1,3,4,5,7]);assert.equal(after.turn,"moon");assert.equal(lightPuzzleReplay(d,seeds[d%3]).result,"solved");assert.equal(lightPuzzleReplay(d,[...seeds[d%3],0]),null);}
 assert.equal(lightPuzzleReplay(0,Array(12).fill(0)).result,"retry");assert.equal(lightPuzzleReplay(0,Array(13).fill(0)),null);assert.equal(lightPuzzleReplay(0,[9]),null);assert.equal(lightPuzzleReplay(-1,[]),null);
});
test("two visitors cooperatively solve light puzzle with consent, alternating actions, live proximity, CAS and no identity leak",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,send=(uid,s,operation,x={})=>call("/api/action",uid,{world:"public",type:"lightPuzzle",playerRevision:s.playerRevision,token:s.world.lightPuzzle.token,ply:s.world.lightPuzzle.ply,operation,...x});
 let a=await state("owner"),b=await state("guest"),c=await state("other");
 const move=async(uid,s,x,y)=>(await call("/api/action",uid,{world:"public",type:"move",revision:s.revision,playerRevision:s.playerRevision,x,y})).j;
 a=await move("owner",a,5,15);assert.equal((await send("owner",a,"start")).status,400);a=await move("owner",a,12,10);b=await move("guest",b,12,10);c=await move("other",c,12,10);
 a=(await send("owner",a,"start")).j;assert.equal(a.world.lightPuzzle.phase,"waiting");assert.equal((await send("owner",a,"join")).status,409);b=await state("guest");assert.equal(b.world.lightPuzzle.ready,true);
 b=(await send("guest",b,"join")).j;assert.equal(b.world.lightPuzzle.phase,"playing");assert.equal(b.world.lightPuzzle.role,"moon");
 a=await state("owner");c=await state("other");assert.equal(c.world.lightPuzzle.token,undefined);assert.equal(c.world.lightPuzzleRecord,undefined);assert.ok(!JSON.stringify(c.world.lightPuzzle).includes(a.world.player.publicId));
 assert.equal((await send("guest",b,"flip",{cell:0})).status,409);assert.equal((await send("other",c,"flip",{token:a.world.lightPuzzle.token,cell:0})).status,409);assert.equal((await send("owner",a,"flip",{cell:9})).status,400);
 b=await move("guest",b,5,15);assert.equal((await send("owner",a,"flip",{cell:0})).status,400);b=await move("guest",b,12,10);a=await state("owner");
 const race=await Promise.all([send("owner",a,"flip",{cell:0}),send("owner",a,"flip",{cell:0})]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);a=await state("owner");b=await state("guest");assert.equal(a.world.lightPuzzle.ply,1);assert.equal(b.world.lightPuzzle.turn,"moon");
 for(const [uid,cell] of [["guest",2],["owner",4],["guest",8]]){const s=await state(uid),r=await send(uid,s,"flip",{cell});assert.equal(r.status,200,JSON.stringify(r.j));}
 a=await state("owner");b=await state("guest");assert.equal(a.world.lightPuzzle.result,"solved");assert.equal(a.world.lightPuzzle.ply,4);assert.ok(a.world.lightPuzzle.cells.every(Boolean));assert.deepEqual(a.world.lightPuzzle.cells,b.world.lightPuzzle.cells);const e=a.world.events.find(e=>e.id===a.world.lightPuzzle.finishedId);assert.equal(e.eventType,"lightPuzzleFinished");assert.ok(!JSON.stringify(e).includes(a.world.player.publicId));assert.equal(a.world.player.coins,30);assert.equal(b.world.player.coins,30);assert.equal(a.model.globalUsed,0);assert.equal((await call("/api/state","owner")).j.world.lightPuzzle,undefined);
 a=(await send("owner",a,"start")).j;assert.equal(a.world.lightPuzzle.phase,"waiting");a=(await send("owner",a,"cancel")).j;assert.equal(a.world.lightPuzzle.phase,"empty");
});
test("cafe feedback needs actual completed sale and natural carrier/seller conversation, not a delivery plan",()=>{
 const w=initialWorld();assert.throws(()=>cafeFeedbackOpenAction(w,{operation:"open"}),/3个/);
 for(let i=0;i<148;i++)advanceLife(w,1000+i*7000);assert.equal(w.minute,4920);assert.equal(cafeFeedbackHistory(w).length,0);
 movePlayer(w,{x:19,y:7});cafeFeedbackOpenAction(w,{operation:"open"});assert.throws(()=>cafeFeedbackOpenAction(w,{operation:"open"}),/已开放/);
 advanceLife(w,1000+148*7000);assert.equal(w.conversation?.cafeFeedback?.saleId,291);assert.equal(cafeFeedbackHistory(w).length,0);
 for(let i=149;i<=150;i++)advanceLife(w,1000+i*7000);
 const [r]=cafeFeedbackHistory(w);assert.equal(r.eventId,450);assert.equal(r.deliveryId,200);assert.equal(r.saleId,291);assert.equal(r.buyerId,"cheng");assert.equal(r.at,5010);
 const lan=w.npcs.find(n=>n.id==="lan"),mi=w.npcs.find(n=>n.id==="mi"),cheng=w.npcs.find(n=>n.id==="cheng");
 assert.match(ruleReply(w,lan,"代售反馈").reply,/蜜芽.*告诉我/);assert.deepEqual(ruleReply(w,mi,"代售反馈").evidenceIds,[450]);assert.equal(chatMemorySelection(w,cheng,"代售反馈").candidates.length,0);assert.deepEqual(chatMemorySelection(w,lan,"代售反馈").candidates.map(r=>r.eventId),[450]);
 const bad=structuredClone(w);bad.cafeFeedbacks[0].buyerId="bai";assert.equal(cafeFeedbackHistory(bad).length,0);const rotated=structuredClone(w);rotated.events=[];assert.deepEqual(cafeFeedbackHistory(rotated),[r]);assert.equal(w.player.coins,30);
 const ctx=vm.createContext({});vm.runInContext(["map","items","climate","relationships","profession","diary","npc-market","navigation"].map(x=>readFileSync("src/"+x+".js","utf8")).join("\n")+"\nthis.view=cafeFeedbackView",ctx);assert.equal(ctx.view(w).rows[0].saleId,291);
});
test("public cafe feedback opening is world scoped, revision guarded and free",async()=>{
 const {call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,body=(s,type,x)=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...x});
 let a=await state("owner");await state("guest");a=(await call("/api/action","owner",body(a,"move",{x:19,y:7}))).j;const req=body(a,"cafeFeedbackOpen",{operation:"open"});const rs=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);const b=await state("guest");assert.equal(cafeFeedbackView(b.world).opened,true);assert.equal(cafeFeedbackView((await call("/api/state","owner")).j.world).opened,false);assert.equal(b.model.globalUsed,0);
});
test("drift bottles rotate three safe shore sites only at low tide and require actual two-grid pickup",()=>{
 const w=initialWorld(),first=driftBottleView(w);assert.deepEqual(first.point,{id:"beacon",day:0,x:19,y:39,place:"lighthouse"});assert.equal(first.route.length,36);assert.equal(driftBottleAt(600),null);assert.equal(driftBottleAt(1440+899),null);assert.equal(driftBottleAt(1440+900).id,"horizon");assert.equal(driftBottleAt(2880+360).id,"reeds");
 assert.throws(()=>driftBottleAction(w,{...first.point,minute:w.minute}),/2个/);movePlayer(w,first.route.at(-1));assert.throws(()=>driftBottleAction(w,{...first.point,minute:w.minute-30}),/变化/);driftBottleAction(w,{...first.point,minute:w.minute});assert.equal(driftBottleHistory(w).length,1);assert.throws(()=>driftBottleAction(w,{...first.point,minute:w.minute}),/已经/);
 for(const minute of [1440+900,2880+360]){w.minute=minute;const v=driftBottleView(w);assert.ok(v.route.length>0);movePlayer(w,v.route.at(-1));driftBottleAction(w,{...v.point,minute});}
 assert.deepEqual(driftBottleHistory(w).map(r=>r.id),["beacon","horizon","reeds"]);assert.equal(driftBottleView(w).next,null);assert.equal(w.player.coins,30);assert.deepEqual(w.player.inventory,{});
 const bad=structuredClone(w);bad.player.driftBottleNotes[0].x=20;assert.equal(driftBottleHistory(bad).length,2);
 const rotated=structuredClone(w);rotated.events=[];assert.deepEqual(driftBottleHistory(rotated),driftBottleHistory(w));
 const ctx=vm.createContext({});vm.runInContext(["map","items","climate"].map(x=>readFileSync("src/"+x+".js","utf8")).join("\n")+"\nthis.view=driftBottleView",ctx);assert.equal(ctx.view(w).count,3);
});
test("public drift bottles share tide position but never another visitor's pickup, record or inventory",async()=>{
 const {call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,body=(s,type,x)=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...x});
 let a=await state("owner"),b=await state("guest");assert.deepEqual(driftBottleAt(a.world.minute),driftBottleAt(b.world.minute));
 a=(await call("/api/action","owner",body(a,"move",{x:19,y:37}))).j;let v=driftBottleView(a.world),req=body(a,"driftBottle",{...v.point,minute:a.world.minute});assert.equal((await call("/api/action","owner",{...req,revision:a.revision-1})).status,409);
 let rs=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(rs.map(x=>x.status).sort(),[200,409]);
 a=await state("owner");b=await state("guest");assert.equal(driftBottleHistory(a.world).length,1);assert.equal(driftBottleHistory(b.world).length,0);assert.ok(!b.world.events.some(e=>e.eventType==="driftBottleFound"));
 b=(await call("/api/action","guest",body(b,"move",{x:19,y:37}))).j;v=driftBottleView(b.world);b=(await call("/api/action","guest",body(b,"driftBottle",{...v.point,minute:b.world.minute}))).j;assert.equal(driftBottleHistory(b.world).length,1);assert.equal(b.world.player.coins,30);assert.deepEqual(b.world.player.inventory,{});assert.equal(b.model.globalUsed,0);assert.equal(driftBottleHistory((await call("/api/state","owner")).j.world).length,0);
});
test("Night Bell seasonal reading requires both independent actual charts, current clear night and personal arrival",()=>{
 const w=initialWorld();for(let i=0;i<26;i++)advanceLife(w,1000+i*7000);const n=w.npcs.find(n=>n.id==="ye");movePlayer(w,{x:32,y:28});
 assert.equal(starReadingView(w).resident.eventId,124);assert.equal(starReadingView(w).ready,false);
 starChartAction(w,{minute:w.minute,choice:"spring-bell"});const v=starReadingView(w),body={minute:w.minute,id:v.spec.id,playerChartId:v.personal.eventId,residentChartId:v.resident.eventId};
 assert.equal(v.ready,true);assert.throws(()=>starReadingAction(w,{...body,residentChartId:999}),/双方/);
 const away=structuredClone(w);movePlayer(away,{x:12,y:12});assert.throws(()=>starReadingAction(away,body),/亲自/);
 const busy=structuredClone(w);busy.npcs.find(n=>n.id==="ye").action="rest";assert.throws(()=>starReadingAction(busy,body),/研读/);
 const before=n.relationships.player;starReadingAction(w,body);const [r]=starReadingHistory(w);assert.equal(r.eventId,126);assert.equal(r.residentChartId,124);assert.equal(r.playerChartId,125);assert.equal(r.gain,2);assert.equal(n.relationships.player,before+2);assert.equal(w.player.coins,30);assert.equal(n.action,"read");assert.throws(()=>starReadingAction(w,body),/已记录/);
 assert.deepEqual(ruleReply(w,n,"星谱对读").evidenceIds,[126]);assert.deepEqual(chatMemorySelection(w,n,"星谱对读").candidates.map(r=>r.eventId),[126]);assert.deepEqual(ruleReply(w,w.npcs.find(n=>n.id==="bai"),"星谱对读").evidenceIds,[]);
 const bad=structuredClone(w);bad.player.starReadings[0].residentChartId=125;assert.equal(starReadingHistory(bad).length,0);const rotated=structuredClone(w);rotated.events=[];assert.deepEqual(starReadingHistory(rotated),[r]);
 const ctx=vm.createContext({});vm.runInContext(["map","items","climate"].map(x=>readFileSync("src/"+x+".js","utf8")).join("\n")+"\nthis.view=starReadingView",ctx);assert.equal(ctx.view(w).count,1);
});
test("public seasonal reading is revision guarded and private to actual traveler",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 await state("owner");await state("guest");const w=initialWorld();for(let i=0;i<26;i++)advanceLife(w,1000+i*7000);delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(w)).run();
 const body=(s,type,x)=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...x});
 const act=async(s,type,x)=>{const r=await call("/api/action","owner",body(s,type,x));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 let a=await state("owner");a=await act(a,"move",{x:32,y:28});a=await act(a,"starChart",{minute:a.world.minute,choice:"spring-bell"});
 const v=starReadingView(a.world),req=body(a,"starReading",{id:v.spec.id,minute:a.world.minute,playerChartId:v.personal.eventId,residentChartId:v.resident.eventId});
 assert.equal((await call("/api/action","owner",{...req,revision:a.revision-1})).status,409);const rs=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=await state("owner");const b=await state("guest");assert.equal(starReadingHistory(a.world).length,1);assert.equal(starReadingHistory(b.world).length,0);assert.equal(starReadingHistory((await call("/api/state","owner")).j.world).length,0);assert.equal(b.world.npcs.find(n=>n.id==="ye").relationships.player,0);assert.equal(a.world.npcs.find(n=>n.id==="ye").relationships.player,2);assert.ok(!b.world.events.some(e=>e.eventType==="starReadingDiscussed"));assert.equal(a.model.globalUsed,0);
});
test("广场棋桌地图标记只投影真实棋子，原合法通路不变",()=>{
 const empty=travelerBoardMapVisual({phase:"empty"});assert.equal(empty.label,"星灯棋 · 空闲");assert.equal(empty.cells.length,9);assert.ok(empty.cells.every(c=>c===null));assert.equal(travelerBoardPairNear({x:12,y:10},{x:empty.x,y:empty.y}),true);
 const replay=travelerBoardReplay([0,3,1,4,2]),board=travelerBoardMapVisual({phase:"finished",...replay});
 assert.deepEqual(board.cells,replay.cells);assert.deepEqual(board.line,[0,1,2]);assert.equal(board.label,"星灯棋 · 星位胜");assert.equal(travelerBoardMapVisual({phase:"playing",cells:["bogus"]}),null);assert.equal(travelerBoardMapVisual(null),null);
 const before=JSON.stringify(replay);travelerBoardMapVisual({phase:"finished",...replay});assert.equal(JSON.stringify(replay),before);
});
test("匿名棋友会合只移动点击人，守卫当前棋局、回合和双方位置，不自动入座或落子",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j;
 const send=(uid,s,operation,extra={})=>call("/api/action",uid,{world:"public",type:"travelerBoard",playerRevision:s.playerRevision,token:s.world.travelerBoard.token,ply:s.world.travelerBoard.ply,operation,...extra});
 const move=async(uid,x,y)=>{const s=await state(uid),r=await call("/api/action",uid,{world:"public",type:"move",playerRevision:s.playerRevision,x,y});assert.equal(r.status,200);return r.j;};
 let a=await move("owner",12,12),b=await move("guest",12,7);
 assert.equal((await send("owner",a,"start")).status,200);a=await state("owner");b=await state("guest");
 assert.equal(b.world.travelerBoard.approachSteps,2);assert.equal(b.world.travelerBoard.ready,false);assert.ok(!JSON.stringify(b.world.travelerBoard).includes(a.world.player.publicId));assert.equal((await send("owner",a,"approach")).status,409);
 const races=await Promise.all([send("guest",b,"approach"),send("guest",b,"approach")]);assert.deepEqual(races.map(r=>r.status).sort(),[200,409]);b=await state("guest");a=await state("owner");
 assert.deepEqual([b.world.player.x,b.world.player.y],[12,9]);assert.deepEqual([a.world.player.x,a.world.player.y],[12,12]);assert.equal(b.world.travelerBoard.phase,"waiting");assert.equal(b.world.travelerBoard.role,null);assert.equal(b.world.travelerBoard.ready,true);assert.equal(b.world.travelerBoard.ply,0);assert.equal(b.world.travelerBoard.approachSteps,undefined);
 assert.equal((await send("guest",b,"join")).status,200);a=await state("owner");b=await move("guest",12,7);assert.equal(b.world.travelerBoard.approachSteps,2);
 let c=await state("other");assert.equal(c.world.travelerBoard.approachSteps,undefined);assert.equal((await send("other",c,"approach",{token:a.world.travelerBoard.token})).status,409);
 const returnMove=await send("guest",b,"approach");assert.equal(returnMove.status,200);b=returnMove.j;a=await state("owner");assert.equal(b.world.travelerBoard.phase,"playing");assert.equal(b.world.travelerBoard.turn,"star");assert.equal(b.world.travelerBoard.ply,0);assert.equal(b.world.travelerBoard.ready,true);assert.equal(a.world.player.coins,30);assert.equal(b.model.globalUsed,0);
 b=await move("guest",12,7);a=await move("owner",5,15);b=await state("guest");assert.equal(b.world.travelerBoard.approachSteps,undefined);assert.equal((await send("guest",b,"approach")).status,409);
});


test("private fishing map status follows actual cast, travel, bite, capacity and reel",()=>{
 const w=initialWorld();assert.equal(fishingMapStatus(w),null);
 movePlayer(w,{x:14,y:16});fishAction(w,{operation:"cast",spot:"pond",item:"silverfish"});
 const a=fishingMapStatus(w);assert.equal(a.stage,"waiting");assert.equal(a.remaining,30);assert.equal(a.canReel,false);assert.equal(a.steps,0);
 movePlayer(w,{x:5,y:7});advanceLife(w,1000);
 const b=fishingMapStatus(w);assert.equal(b.stage,"ready");assert.ok(b.steps>0);assert.equal(b.canReel,false);
 assert.equal(fishingMapStatus(initialWorld()),null);
 movePlayer(w,{x:14,y:16});assert.equal(fishingMapStatus(w).canReel,true);
 const held=w.player.inventory.silverfish||0;w.player.inventory.silverfish=99;assert.equal(fishingMapStatus(w).canReel,false);
 w.player.inventory.silverfish=held;fishAction(w,{operation:"reel",spot:"pond",item:"silverfish"});
 assert.equal(fishingMapStatus(w),null);assert.equal(w.player.inventory.silverfish,held+1);
});
test("fishing map projection rejects invalid or cancelled line and survives JSON",()=>{
 const w=initialWorld();movePlayer(w,{x:14,y:16});fishAction(w,{operation:"cast",spot:"pond"});
 assert.deepEqual(fishingMapStatus(JSON.parse(JSON.stringify(w))),fishingMapStatus(w));
 const bad=JSON.parse(JSON.stringify(w));bad.player.fishing.readyAt++;assert.equal(fishingMapStatus(bad),null);
 fishAction(w,{operation:"cancel"});assert.equal(fishingMapStatus(w),null);
});


test("solo board discovers real nearby idle opponents; only active private chess resumes",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="bai");
 advanceLife(w,1000);advanceLife(w,8000);
 const before=structuredClone(w),v=soloStarLinkChoices(w),bai=v.choices.find(x=>x.id==="bai");
 assert.equal(bai.ready,true);assert.equal(bai.steps,0);assert.deepEqual(w,before);
 const original=n.action;n.action="work";assert.ok(!soloStarLinkChoices(w).choices.some(x=>x.id==="bai"));
 n.action=original;w.socialInvitation={ids:["bai","cheng"]};assert.ok(!soloStarLinkChoices(w).choices.some(x=>x.id==="bai"));assert.throws(()=>starLinkAction(w,{operation:"start",npc:"bai"}),/忙碌/);delete w.socialInvitation;
 starLinkAction(w,{operation:"start",npc:"bai"});const resume=soloStarLinkChoices(w);
 assert.equal(resume.resume.id,"bai");assert.equal(resume.resume.ready,true);assert.equal(resume.choices.length,0);
 movePlayer(w,{x:36,y:18});const distant=soloStarLinkChoices(w).resume;assert.ok(distant.steps>12);assert.equal(distant.ready,false);
 movePlayer(w,distant.point);assert.equal(soloStarLinkChoices(w).resume.ready,true);
 n.action="work";assert.equal(soloStarLinkChoices(w).resume.idle,false);assert.equal(soloStarLinkChoices(w).resume.steps,null);
 assert.deepEqual(soloStarLinkChoices(JSON.parse(JSON.stringify(w))),soloStarLinkChoices(w));
 starLinkAction(w,{operation:"cancel",game:resume.resume.gameId});assert.equal(soloStarLinkChoices(w).resume,null);
});
test("solo board route is legal, sorted, bounded and independent of public chess",()=>{
 const w=initialWorld();advanceLife(w,1000);advanceLife(w,8000);movePlayer(w,{x:5,y:7});
 const v=soloStarLinkChoices(w),bai=v.choices.find(x=>x.id==="bai");assert.ok(bai?.steps>0);assert.ok(v.choices.length<=3);
 assert.ok(v.choices.every((x,i)=>x.steps<=12&&(!i||x.steps>=v.choices[i-1].steps)));
 const before=structuredClone(w);w.travelerBoard={phase:"waiting",role:"star",token:"test"};assert.deepEqual(soloStarLinkChoices(w),v);
 delete w.travelerBoard;assert.deepEqual(w,before);
 const actual=movePlayer(w,bai.point);assert.equal(actual.length,bai.steps);assert.equal(soloStarLinkChoices(w).choices.find(x=>x.id==="bai").ready,true);
});


test("resident need map uses actual low needs, daily aid marks and no visitor or healthy NPC false positives",()=>{
 const w=initialWorld(),bai=w.npcs.find(x=>x.id==="bai"),lan=w.npcs.find(x=>x.id==="lan"),mi=w.npcs.find(x=>x.id==="mi");
 assert.equal(residentNeedMap(w).length,0);
 bai.satiety=45;bai.socialLevel=35;lan.satiety=15;lan.socialLevel=90;mi.satiety=46;mi.socialLevel=36;
 w.visitors=[{id:"remote-test",satiety:0,socialLevel:0}];bai.lastTravelerMealDay=0;
 const before=structuredClone(w),v=residentNeedMap(w);assert.equal(v.length,2);assert.deepEqual(w,before);
 const a=v.find(r=>r.id==="bai"),b=v.find(r=>r.id==="lan");
 assert.equal(a.label,"🍞45✓ 💬35");assert.equal(a.primary,"company");assert.equal(a.urgent,false);
 assert.equal(b.label,"🍞15");assert.equal(b.urgent,true);assert.equal(b.primary,"food");
 w.minute=1440;assert.equal(residentNeedMap(w).find(r=>r.id==="bai").label,"🍞45 💬35");
 bai.satiety=46;bai.socialLevel=36;assert.equal(residentNeedMap(w).length,1);
 assert.deepEqual(residentNeedMap(JSON.parse(JSON.stringify(w))),residentNeedMap(w));
});
test("map need projection naturally matches actual meal and company boards over a day",()=>{
 const w=initialWorld();let low=0;
 for(let i=0;i<48;i++){
  advanceLife(w,1000+i*7000);const v=residentNeedMap(w);
  assert.deepEqual(v.filter(r=>r.food).map(r=>r.id).sort(),mealNeedsBoard(w).residents.map(r=>r.id).sort());
  assert.deepEqual(v.filter(r=>r.company).map(r=>r.id).sort(),companyNeedsBoard(w).residents.map(r=>r.id).sort());
  low+=v.length;
 }
 assert.ok(low>0);
});


test("natural library readers record a real published issue after half hour leisure only, not eyewitness",()=>{
 const w=initialWorld();for(let i=0;i<67;i++)advanceLife(w,1000+i*7000);
 const bai=w.npcs.find(n=>n.id==="bai"),cheng=w.npcs.find(n=>n.id==="cheng");
 assert.equal(residentLibraryNews(w,bai),null);assert.equal(residentLibraryNews(w,cheng),null);assert.equal(libraryNewsAt(w,bai),true);
 const before=libraryNewsBefore(w);assert.ok(before.readers.includes("bai"));assert.ok(before.readers.includes("cheng"));
 advanceLife(w,1000+67*7000);
 const a=residentLibraryNews(w,bai),b=residentLibraryNews(w,cheng);assert.ok(a&&b);assert.equal(a.issueId,b.issueId);assert.notEqual(a.fact.eventId,b.fact.eventId);
 assert.equal(a.at,w.minute);assert.equal(w.events.find(e=>e.id===a.eventId).minutes,30);
 assert.match(ruleReply(w,bai,"图书馆读报笔记").reply,/不代表我亲眼见过/);assert.deepEqual(ruleReply(w,bai,"图书馆读报笔记").evidenceIds,[a.eventId]);
 assert.equal(chatMemorySelection(w,bai,"图书馆读报笔记").candidates[0].eventId,a.eventId);
 assert.equal(residentLibraryNews(w,w.npcs.find(n=>n.id==="post")),null);assert.deepEqual(ruleReply(w,w.npcs.find(n=>n.id==="post"),"图书馆读报笔记").evidenceIds,[]);
 for(let i=68;i<48*28;i++)advanceLife(w,1000+i*7000);
 assert.equal(residentLibraryNews(w,bai).eventId,a.eventId);assert.equal(residentLibraryNews(w,cheng).eventId,b.eventId);
});
test("library news refuses interrupted, wrong place, wrong issue and wrong length",()=>{
 const w=initialWorld();for(let i=0;i<67;i++)advanceLife(w,1000+i*7000);
 const before=libraryNewsBefore(w),at=w.minute,wcopy=structuredClone(w);wcopy.minute+=30;
 const bai=wcopy.npcs.find(n=>n.id==="bai");bai.destination="cafe";
 libraryNewsTick(wcopy,before,at);assert.equal(residentLibraryNews(wcopy,bai),null);
 const wrong=structuredClone(w);wrong.minute+=30;libraryNewsTick(wrong,{...before,issueId:999},at);assert.equal(residentLibraryNews(wrong,wrong.npcs.find(n=>n.id==="bai")),null);
 const short=structuredClone(w);short.minute+=15;libraryNewsTick(short,before,at);assert.equal(residentLibraryNews(short,short.npcs.find(n=>n.id==="bai")),null);
});


test("library reading evidence is shared between visitors, preserved after log rotation, not private history",async()=>{
 const {db,call}=cadenceFixture();for(const id of ["owner","guest"])await call("/api/state?world=public",id);
 const w=initialWorld();for(let i=0;i<67;i++)advanceLife(w,1000+i*7000);
 delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(w)).run();
 const a=(await call("/api/state?world=public","owner")).j,reader=x=>x.world.npcs.find(n=>n.id==="bai");
 assert.equal(residentLibraryNews(a.world,reader(a)),null);
 const r=await call("/api/action","owner",{type:"ruleStep",world:"public",revision:a.revision,playerRevision:a.playerRevision});assert.equal(r.status,200);
 const b=(await call("/api/state?world=public","guest")).j,proof=residentLibraryNews(r.j.world,reader(r.j));
 assert.equal(proof.eventId,221);assert.deepEqual(residentLibraryNews(b.world,reader(b)),proof);
 const bad=structuredClone(b.world),n=bad.npcs.find(n=>n.id==="bai");n.memory.find(m=>m.eventId===221).libraryNews.fact.eventId=193;
 assert.equal(residentLibraryNews(bad,n),null);
 const personal=(await call("/api/state","owner")).j;assert.equal(residentLibraryNews(personal.world,reader(personal)),null);assert.equal(b.model.globalUsed,0);
});


test("scenic bench requires exact tile, uninterrupted stationary half hour and explicit record, no reward",()=>{
 const w=initialWorld(),op=(operation,bench="pond",startId)=>restBenchAction(w,{operation,bench,startId});
 assert.throws(()=>op("start"),/长椅所在格/);movePlayer(w,{x:15,y:17});
 const coins=w.player.coins;op("start");const a=restBenchCurrent(w);assert.equal(a.remaining,30);
 assert.throws(()=>op("finish","pond",a.startId),/30游戏分钟/);
 movePlayerPath(w,{steps:[{x:16,y:17},{x:15,y:17}]});assert.equal(restBenchCurrent(w),null);
 assert.throws(()=>op("finish","pond",a.startId),/30游戏分钟/);
 op("start");const b=restBenchCurrent(w);advanceLife(w,1000);assert.equal(restBenchCurrent(w).ready,true);
 assert.throws(()=>op("finish","pond",a.startId),/30游戏分钟/);op("finish","pond",b.startId);
 assert.equal(restBenchView(w).count,1);assert.equal(restBenchCurrent(w),null);assert.throws(()=>op("start"),/已记录/);assert.equal(w.player.coins,coins);
 for(const [id,x,y] of [["spring",52,10],["forest",55,30]]){const path=movePlayer(w,{x,y});assert.ok(path.length>0);op("start",id);advanceLife(w,8000+w.turn*7000);op("finish",id,restBenchCurrent(w).startId)}
 assert.equal(restBenchView(w).complete,true);assert.equal(w.player.coins,coins);assert.deepEqual(restBenchHistory(JSON.parse(JSON.stringify(w))),restBenchHistory(w));
});
test("public bench sits remain private and revision-guarded; moving away invalidates",async()=>{
 const {call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j;await call("/api/state?world=public","guest");
 const cmd=(s,type,fields)=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...fields});
 let r=await call("/api/action","owner",cmd(a,"move",{x:15,y:17}));assert.equal(r.status,200);a=r.j;
 r=await call("/api/action","owner",cmd(a,"restBench",{operation:"start",bench:"pond"}));assert.equal(r.status,200);a=r.j;
 const start=restBenchCurrent(a.world).startId;let b=(await call("/api/state?world=public","guest")).j;assert.equal(restBenchCurrent(b.world),null);
 r=await call("/api/action","guest",cmd(b,"ruleStep",{}));assert.equal(r.status,200);b=r.j;a=(await call("/api/state?world=public","owner")).j;assert.equal(restBenchCurrent(a.world).ready,true);
 const finish=cmd(a,"restBench",{operation:"finish",bench:"pond",startId:start});const both=await Promise.all([call("/api/action","owner",finish),call("/api/action","owner",finish)]);assert.deepEqual(both.map(r=>r.status).sort(),[200,409]);a=both.find(x=>x.status===200).j;
 assert.equal(restBenchView(a.world).count,1);assert.equal(restBenchView((await call("/api/state?world=public","guest")).j.world).count,0);assert.equal(restBenchView((await call("/api/state","owner")).j.world).count,0);
});


test("far eastern valley retains all prior interior collision, fifth bridge is real, and old 21 stamps stay earned",()=>{
 const ctx=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8")+"\nthis.map=MAP_CONFIG;this.pass=mapPassable;this.route=mapRoute;",ctx);
 const prior=[[2,2,8,5],[16,2,22,5],[2,11,7,13],[10,15,14,15],[26,3,32,6],[34,3,38,6],[25,11,31,13],[30,24,35,27],[1,21,10,22],[14,21,26,22],[30,21,40,22],[44,21,52,22],[56,21,58,22],[41,3,46,6],[41,11,46,14],[8,30,13,32],[53,6,56,8],[50,13,51,15],[57,11,58,15],[50,25,51,27],[56,26,57,28],[51,31,52,32],[21,36,23,37],[40,36,47,37],[1,40,58,40]];
 for(let y=1;y<=40;y++)for(let x=1;x<=58;x++)assert.equal(ctx.pass(x,y),!prior.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d),"legacy "+x+","+y);
 const w=initialWorld(),nav=navigationFixture(),a=nav.placeGuide(w,"flowerSlope"),b=nav.placeGuide(w,"waveDeck");
 assert.equal(a.area,"远东溪谷");assert.equal(b.area,a.area);const route=ctx.route(a,b);assert.ok(route.some(p=>p.y===21&&p.x>=62&&p.x<=64));assert.ok(route.every(p=>ctx.pass(p.x,p.y)));
 for(const area of explorationView(w).areas.filter(a=>a.id!=="farEast"))for(const e of area.entries){movePlayer(w,nav.placeGuide(w,e.id));explorationAction(w,{place:e.id})}
 const legacy=explorationView(w);assert.equal(legacy.count,21);assert.equal(legacy.coastComplete,true);assert.equal(legacy.forestComplete,true);assert.equal(legacy.classicComplete,true);assert.equal(legacy.complete,false);
 for(const spot of [a,b]){movePlayer(w,spot);explorationAction(w,{place:spot.id})}
 assert.equal(explorationView(w).count,23);assert.equal(explorationView(w).complete,true);assert.equal(explorationView(JSON.parse(JSON.stringify(w))).completedAreas,6);
 assert.throws(()=>movePlayer(w,{x:60,y:21}));assert.throws(()=>movePlayer(w,{x:66,y:40}));
});
test("new valley paths persist across shared travelers with independent stamps and no API",async()=>{
 const {call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j;await call("/api/state?world=public","guest");
 const op=(type,extra)=>call("/api/action","owner",{type,world:"public",revision:a.revision,playerRevision:a.playerRevision,...extra});
 for(const [id,x,y] of [["flowerSlope",63,10],["waveDeck",64,29]]){
  let r=await op("move",{x,y});assert.equal(r.status,200);if(id==="waveDeck")assert.ok(r.j.path.some(p=>p.y===21&&p.x>=62&&p.x<=64));
  a=r.j;r=await op("explore",{place:id});assert.equal(r.status,200);a=r.j;
 }
 assert.equal(explorationView(a.world).areas.find(v=>v.id==="farEast").count,2);
 const b=(await call("/api/state?world=public","guest")).j;assert.deepEqual([b.world.player.x,b.world.player.y],[12,12]);assert.equal(explorationView(b.world).count,0);assert.equal(b.model.globalUsed,0);
});

test("valley dew and sunset visuals share exact seasonal weather and time gates, preserve earlier nature milestones",()=>{
 const ctx=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/climate.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\nthis.field=valleyNatureVisual",ctx);
 const w=initialWorld(),visual=ctx.field;
 for(let d=0;d<28;d++)for(const m of [359,360,599,600,1049,1050,1139,1140]){
  w.minute=d*1440+m;const c=climateAt(w.minute),clear=["clear","cloud"].includes(c.weather),dew=clear&&["spring","summer"].includes(c.season)&&m>=360&&m<600,dusk=clear&&m>=1050&&m<1140;
  const v=natureView(w),f=visual(w.minute,0);
  assert.equal(v.entries.find(s=>s.id==="valley-dew").available,dew);assert.equal(v.entries.find(s=>s.id==="valley-dusk").available,dusk);
  assert.equal(f.dew.length,dew?32:0);assert.equal(f.dusk.length,dusk?8:0);
  assert.ok(f.dew.every(p=>p.x>=61&&p.x<66&&p.y>=8&&p.y<14));assert.ok(f.dusk.every(p=>p.x>63&&p.x<66&&p.y>28&&p.y<31));
 }
 assert.notDeepEqual(visual(480,0),visual(480,70));assert.deepEqual(visual(480,0,true),visual(480,70,true));assert.deepEqual(visual(1050,0,true),visual(1050,70,true));
 w.minute=480;assert.throws(()=>natureAction(w,{id:"valley-dew"}),/3 格内/);movePlayer(w,{x:63,y:10});
 w.minute=600;assert.throws(()=>natureAction(w,{id:"valley-dew"}),/条件/);w.minute=1440+480;assert.throws(()=>natureAction(w,{id:"valley-dew"}),/条件/);
 w.minute=480;natureAction(w,{id:"valley-dew"});const originalId=w.events.at(-1).id;assert.equal(w.events.at(-1).placeId,"flowerSlope");assert.equal(natureView(w).count,1);
 natureAction(w,{id:"valley-dew"});assert.equal(w.events.at(-1).id,originalId);movePlayer(w,{x:64,y:29});assert.throws(()=>natureAction(w,{id:"valley-dusk"}),/条件/);
 w.minute=1050;natureAction(w,{id:"valley-dusk"});assert.equal(natureView(w).valleyComplete,true);assert.equal(w.events.at(-1).placeId,"waveDeck");assert.equal(w.player.coins,30);
 assert.equal(natureView(JSON.parse(JSON.stringify(w))).valleyComplete,true);
 const existing=[["pond-light",480],["park-rain",1920],["park-snow",21*1440+480],["meadow-morning",480],["observatory-stars",1140],["spring-mist",480],["forest-chimes",480],["coast-dusk",1050],["garden-fireflies",1140],["plaza-snowlight",21*1440+1140],["coast-mirror",480]];
 const old=initialWorld();old.minute=22*1440;old.player.natureNotes=existing.map(([id,at],i)=>({id,at,eventId:i+2}));assert.equal(natureView(old).count,11);assert.equal(natureView(old).mirrorComplete,true);assert.equal(natureView(old).classicComplete,true);assert.equal(natureView(old).complete,false);
});
test("public valley observations stay private and reject remote or stale windows",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,req=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner");await state("guest");assert.equal((await call("/api/action","owner",req(a,"nature",{id:"valley-dew"}))).status,400);
 let r=await call("/api/action","owner",req(a,"move",{x:63,y:10}));assert.equal(r.status,200);a=await state("owner");
 const request=req(a,"nature",{id:"valley-dew"});const results=await Promise.all([call("/api/action","owner",request),call("/api/action","owner",request)]);assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 a=await state("owner");r=await call("/api/action","owner",req(a,"move",{x:64,y:29}));assert.equal(r.status,200);a=await state("owner");assert.equal((await call("/api/action","owner",req(a,"nature",{id:"valley-dusk",minute:1050}))).status,400);
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',?) WHERE id=1").bind(1050).run();
 a=await state("owner");r=await call("/api/action","owner",req(a,"nature",{id:"valley-dusk"}));assert.equal(r.status,200);a=await state("owner");const b=await state("guest");assert.equal(natureView(a.world).valleyComplete,true);assert.equal(natureView(b.world).count,0);assert.ok(!b.world.events.some(e=>e.observationId?.startsWith("valley-")));assert.equal(natureView((await call("/api/state","owner")).j.world).count,0);assert.equal(a.model.globalUsed,0);
});

test("artist takes a real independent valley excursion after work, stays for a half hour, and returns to studio",()=>{
 let w=initialWorld(),n=()=>w.npcs.find(n=>n.id==="hui");for(let i=0;i<152;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.minute,5040);assert.equal(professionView(w,n()).complete,true);assert.equal(n().x,44);assert.equal(n().y,8);
 assert.equal(valleyHobbyCandidate(w,rulesDecisions(w)),null);assert.equal(openValleyExploration(w,[{x:67,y:10}]),false);
 movePlayer(w,{x:63,y:10});assert.equal(openValleyExploration(w,[w.player]),true);assert.equal(valleyExplorationOpen(w),true);
 assert.equal(valleyHobbyCandidate(w,rulesDecisions(w)).steps,21);
 const weather=structuredClone(w);weather.minute=1440+720;assert.equal(valleyHobbyCandidate(weather,rulesDecisions(weather)),null);
 const blocked=structuredClone(w);blocked.friendMeeting={ids:["hui","qing"]};assert.equal(valleyHobbyCandidate(blocked,rulesDecisions(blocked)),null);
 const hungry=structuredClone(w);hungry.npcs.find(n=>n.id==="hui").satiety=40;assert.equal(valleyHobbyCandidate(hungry,rulesDecisions(hungry)),null);
 const busy=structuredClone(w);busy.hobbyTrip={id:"qing",place:"spring"};assert.equal(valleyHobbyCandidate(busy,rulesDecisions(busy)),null);
 for(let i=152;i<157;i++){const before={x:n().x,y:n().y};advanceLife(w,1000+i*7000);assert.ok(pathTo(before,n()).length<=5);assert.equal(residentValleyVisit(w,n()),null);assert.equal(ruleReply(w,n(),"你去过晴岚花坡写生吗？").evidenceIds.length,0);w=JSON.parse(JSON.stringify(w));}
 assert.deepEqual([n().x,n().y],[63,10]);assert.equal(w.hobbyTrip.phase,"staying");
 const intent=w.events.find(e=>e.eventType==="hobbyIntent"&&e.valleySketch),arrive=w.events.find(e=>e.eventType==="hobbyArrived"&&e.placeId==="flowerSlope");
 assert.ok(intent&&arrive);assert.equal(arrive.at,5190);
 advanceLife(w,1000+157*7000);const v=residentValleyVisit(w,n());assert.equal(v.at,5220);assert.deepEqual(v.evidenceIds,[intent.id,arrive.id]);assert.equal(ruleReply(w,n(),"你去过晴岚花坡写生吗？").evidenceIds[0],v.eventId);
 assert.deepEqual(chatMemorySelection(w,n(),"你去过晴岚花坡写生吗？").candidates.map(m=>m.eventId),[v.eventId]);
 assert.equal(residentValleyVisit(w,w.npcs.find(n=>n.id==="qing")),null);
 const mismatched=structuredClone(w);mismatched.events.find(e=>e.id===arrive.id).placeId="forest";assert.equal(residentValleyVisit(mismatched,mismatched.npcs.find(n=>n.id==="hui")),null);
 for(let i=158;i<164;i++)advanceLife(w,1000+i*7000);assert.deepEqual([n().x,n().y,n().location,n().action],[44,8,"atelier","work"]);assert.equal(professionView(w,n()).complete,true);
 for(let i=164;i<48*12;i++)advanceLife(w,1000+i*7000);assert.equal(residentValleyVisit(w,n()).eventId,v.eventId);assert.ok(!w.events.some(e=>e.id===v.eventId));assert.equal(w.player.coins,30);
});

test("public valley opens through actual online position without exposing private stamp or identity",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,req=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner"),b=await state("guest");assert.equal(valleyExplorationOpen(a.world),false);
 let r=await call("/api/action","guest",req(b,"move",{x:63,y:10}));assert.equal(r.status,200);b=await state("guest");
 assert.equal(valleyExplorationOpen(b.world),false);a=await state("owner");r=await call("/api/action","owner",req(a,"ruleStep"));assert.equal(r.status,200);a=await state("owner");b=await state("guest");
 assert.equal(valleyExplorationOpen(a.world),true);assert.equal(a.world.valleyOpenedAt,b.world.valleyOpenedAt);assert.equal(explorationView(a.world).count,0);assert.equal(explorationView(b.world).count,0);assert.equal(valleyExplorationOpen((await call("/api/state","owner")).j.world),false);assert.equal(a.model.globalUsed,0);
});

test("valley sketch evidence becomes the seventh landscape only after real studio work and market exhibit",()=>{
 let w=initialWorld(),hui=()=>w.npcs.find(n=>n.id==="hui"),row=()=>artistGallery(w,hui()).find(r=>r.place==="flowerSlope"),ex=()=>artistExhibitHistory(w).find(r=>r.place==="flowerSlope");
 // A mere location or unexecuted outing doesn't create a landscape.
 const fake=initialWorld(),n=fake.npcs.find(n=>n.id==="hui");fake.minute=720;Object.assign(n,{x:63,y:10,action:"wander",location:"flowerSlope"});
 artistStudyTick(fake,"flowerSlope",690);assert.ok(!artistGallery(fake,n).some(r=>r.place==="flowerSlope"));
 for(let i=0;i<152;i++)advanceLife(w,1000+i*7000);movePlayer(w,{x:63,y:10});assert.equal(row(),undefined);
 for(let i=152;i<157;i++)advanceLife(w,1000+i*7000);assert.equal(row(),undefined);
 advanceLife(w,1000+157*7000);const sketch=residentValleyVisit(w,hui()),draft=row();assert.equal(sketch.eventId,482);assert.equal(draft.study.eventId,sketch.eventId);assert.equal(draft.painting,null);
 assert.equal(residentHistorySite(w,"art","flowerSlope","study").eventId,sketch.eventId);
 const bad=structuredClone(w);bad.npcs.find(n=>n.id==="hui").memory.find(m=>m.eventId===sketch.eventId).evidenceIds=[454,999];assert.ok(!artistGallery(bad,bad.npcs.find(n=>n.id==="hui")).some(r=>r.place==="flowerSlope"));
 for(let i=158;i<196;i++)advanceLife(w,1000+i*7000);assert.equal(row().painting,null);assert.equal(ex(),undefined);
 advanceLife(w,1000+196*7000);const paint=row().painting;assert.equal(paint.eventId,583);assert.equal(paint.workEventId,582);assert.equal(w.events.find(e=>e.id===paint.workEventId).eventType,"professionComplete");assert.equal(w.events.find(e=>e.id===paint.eventId).evidenceIds[0],sketch.eventId);
 assert.equal(ex(),undefined);assert.throws(()=>artistExhibitAction(w,{place:"flowerSlope",exhibitId:paint.eventId}),/尚无/);
 for(let i=197;i<240;i++)advanceLife(w,1000+i*7000);assert.equal(ex(),undefined);
 advanceLife(w,1000+240*7000);const exhibit=ex();assert.equal(exhibit.eventId,683);assert.equal(exhibit.paintingId,paint.eventId);assert.equal(w.events.find(e=>e.id===exhibit.eventId).minutes,30);
 assert.equal(artistExhibitView(w).total,7);assert.throws(()=>artistExhibitAction(w,{place:"flowerSlope",exhibitId:exhibit.eventId}),/集市/);
 movePlayer(w,{x:29,y:8});assert.match(artistExhibitAction(w,{place:"flowerSlope",exhibitId:exhibit.eventId}),/1\/7/);assert.equal(artistExhibitView(w).classicCount,0);assert.equal(w.player.coins,30);
 assert.throws(()=>artistExhibitAction(w,{place:"flowerSlope",exhibitId:exhibit.eventId}),/已经/);
 assert.ok(ruleReply(w,hui(),"你的写生画册有哪些作品？").evidenceIds.includes(paint.eventId));
 for(let i=241;i<48*12;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.events.some(e=>e.id===sketch.eventId),false);assert.deepEqual(row().painting,paint);assert.deepEqual(ex(),exhibit);assert.equal(artistExhibitView(JSON.parse(JSON.stringify(w))).entries.find(r=>r.place==="flowerSlope").viewed.exhibitId,exhibit.eventId);
});
test("shared seventh landscape artwork and NPC viewing evidence stay public, traveler observation independent",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,req=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 await state("owner");await state("guest");let w=initialWorld();openValleyExploration(w,[{x:63,y:10}]);for(let i=0;i<250;i++)advanceLife(w,1000+i*7000);
 delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1").bind(JSON.stringify(w)).run();
 let a=await state("owner"),b=await state("guest"),entry=s=>artistExhibitView(s.world).entries.find(r=>r.place==="flowerSlope");
 assert.equal(entry(a).eventId,683);assert.deepEqual(entry(a),entry(b));assert.ok(entry(a).visitors.some(r=>r.npcId==="mi"&&r.eventId===731));
 let r=await call("/api/action","owner",req(a,"move",{x:29,y:8}));assert.equal(r.status,200);a=await state("owner");
 r=await call("/api/action","owner",req(a,"artistExhibit",{place:"flowerSlope",exhibitId:683}));assert.equal(r.status,200);a=await state("owner");b=await state("guest");
 assert.equal(entry(a).viewed.exhibitId,683);assert.equal(entry(b).viewed,null);assert.equal(artistExhibitView((await call("/api/state","owner")).j.world).count,0);assert.equal(a.model.globalUsed,0);
});

test("three fictional butterflies use shared time, legal changing perches, exact receipt and no rewards",()=>{
 const ctx=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/climate.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\nthis.passable=mapPassable;this.spec=BUTTERFLY_SPECIES",ctx);
 for(let d=0;d<28;d++)for(const minute of [359,360,539,540,659,660,779,780,959,960,1079,1080]){
  const at=d*1440+minute,c=climateAt(at);
  for(const s of ctx.spec){const p=butterflyAt(s.id,at);assert.equal(!!p,["clear","cloud"].includes(c.weather)&&s.seasons.includes(c.season)&&minute>=s.from&&minute<s.to);if(p)assert.ok(ctx.passable(p.x,p.y))}
 }
 let w=initialWorld();const op=(id,at=w.minute)=>{const p=butterflyAt(id,at);return butterflyAction(w,{id,minute:at,x:p?.x,y:p?.y})};
 assert.throws(()=>op("rosewing"),/2个可通行格/);const a=butterflyAt("rosewing",480),b=butterflyAt("rosewing",510);assert.notDeepEqual(a,b);movePlayer(w,a);
 w.minute=510;assert.throws(()=>op("rosewing",480),/换位/);assert.throws(()=>op("rosewing"),/2个可通行格/);
 const before=butterflyView(w).entries.find(s=>s.id==="rosewing");assert.ok(before.route.length>0);movePlayer(w,before.route.at(-1));assert.equal(butterflyView(w).entries[0].near,true);
 op("rosewing");const receipt=w.events.at(-1);assert.equal(receipt.eventType,"butterflyObserved");assert.deepEqual([receipt.observedX,receipt.observedY],[b.x,b.y]);assert.throws(()=>op("rosewing"),/已经记录/);
 assert.deepEqual(butterflyAt("rosewing",510),b);w.minute=540;movePlayer(w,butterflyAt("jadewing",540));op("jadewing");w.minute=780;movePlayer(w,butterflyAt("goldwing",780));op("goldwing");assert.equal(butterflyView(w).complete,true);assert.equal(w.player.coins,30);assert.deepEqual(w.player.inventory,{});
 let loaded=JSON.parse(JSON.stringify(w));assert.equal(butterflyView(loaded).count,3);loaded.events=[];assert.equal(butterflyView(loaded).count,3);loaded.player.butterflyNotes[0].x+=1;assert.equal(butterflyView(loaded).count,2);
 const wet=initialWorld();wet.minute=1440+480;assert.equal(butterflyView(wet).entries.every(s=>s.point===null),true);
});
test("public butterfly race guards stale world and player revisions, separate private notes",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,req=(s,type,extra={})=>({world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner"),b=await state("guest");const p=butterflyAt("rosewing",a.world.minute);
 assert.deepEqual(butterflyView(a.world).entries[0].point,butterflyView(b.world).entries[0].point);
 const payload={id:"rosewing",minute:a.world.minute,x:p.x,y:p.y};assert.equal((await call("/api/action","owner",req(a,"butterfly",payload))).status,400);
 let r=await call("/api/action","owner",req(a,"move",p));assert.equal(r.status,200);a=await state("owner");
 assert.equal((await call("/api/action","owner",{...req(a,"butterfly",payload),revision:a.revision-1})).status,409);
 const req1=req(a,"butterfly",payload),race=await Promise.all([call("/api/action","owner",req1),call("/api/action","owner",req1)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);a=await state("owner");b=await state("guest");
 assert.equal(butterflyView(a.world).count,1);assert.equal(butterflyView(b.world).count,0);assert.equal(butterflyView((await call("/api/state","owner")).j.world).count,0);assert.equal(a.model.globalUsed,0);assert.ok(!b.world.events.some(e=>e.eventType==="butterflyObserved"));
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',?) WHERE id=1").bind(a.world.minute+30).run();b=await state("guest");
 assert.equal((await call("/api/action","guest",req(b,"butterfly",payload))).status,409);
});

test("shared butterfly partners must consent and follow the moving target, one anonymous receipt per species/day",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,req=(s,op,extra={})=>({world:"public",type:"butterflyPair",operation:op,revision:s.revision,playerRevision:s.playerRevision,day:s.world.butterflyPair.day,id:"rosewing",minute:s.world.minute,x:butterflyAt("rosewing",s.world.minute)?.x,y:butterflyAt("rosewing",s.world.minute)?.y,token:s.world.butterflyPair.pending?.token,...extra});
 const send=(uid,s,op)=>call("/api/action",uid,req(s,op)),go=async(uid,s,point)=>{const r=await call("/api/action",uid,{world:"public",type:"move",revision:s.revision,playerRevision:s.playerRevision,x:point.x,y:point.y});assert.equal(r.status,200);return state(uid)};
 let a=await state("owner"),b=await state("guest"),c=await state("third");assert.equal((await send("owner",a,"start")).status,400);
 a=await go("owner",a,butterflyAt("rosewing",a.world.minute));let r=await send("owner",a,"start");assert.equal(r.status,200);a=await state("owner");b=await state("guest");assert.equal(a.world.butterflyPair.pending.mine,true);assert.equal(b.world.butterflyPair.pending.mine,false);assert.equal(b.world.butterflyPairPending,undefined);assert.ok(!JSON.stringify(b.world.butterflyPair).includes(a.world.player.publicId));assert.equal((await send("owner",a,"confirm")).status,409);
 b=await go("guest",b,butterflyAt("rosewing",b.world.minute));assert.equal(b.world.butterflyPair.ready,true);
 let old=req(b,"confirm");await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',?) WHERE id=1").bind(a.world.minute+30).run();
 a=await state("owner");b=await state("guest");assert.equal(b.world.butterflyPair.ready,false);assert.equal((await call("/api/action","guest",old)).status,409);assert.equal((await send("guest",b,"confirm")).status,400);
 b=await go("guest",b,butterflyAt("rosewing",b.world.minute));assert.equal(b.world.butterflyPair.peerNear,false);assert.equal((await send("guest",b,"confirm")).status,409);
 a=await go("owner",a,butterflyAt("rosewing",a.world.minute));b=await state("guest");assert.equal(b.world.butterflyPair.ready,true);c=await go("third",c,butterflyAt("rosewing",b.world.minute));
 let race=await Promise.all([send("guest",b,"confirm"),send("third",c,"confirm")]);assert.equal(race.filter(r=>r.status===200).length,1);assert.equal(race.filter(r=>r.status===409).length,1);
 a=await state("owner");b=await state("guest");c=await state("third");
 for(const s of [a,b,c]){const v=s.world.butterflyPair;assert.equal(v.today.length,1);assert.equal(v.pending,null);assert.equal(s.world.butterflyPairRecords,undefined);assert.equal(butterflyView(s.world).count,0);assert.equal(s.world.player.coins,30);assert.equal(s.model.globalUsed,0)}
 assert.equal(a.world.butterflyPair.mine.length,1);assert.equal(b.world.butterflyPair.mine.length+c.world.butterflyPair.mine.length,1);
 const e=a.world.events.find(e=>e.eventType==="butterflyPairObserved");assert.equal(e.participantsCount,2);assert.equal(e.speciesId,"rosewing");assert.equal(e.observedX,65);assert.ok(!JSON.stringify(e).includes(a.world.player.publicId));
 assert.equal((await send("owner",a,"start")).status,400);assert.equal((await call("/api/state","owner")).j.world.butterflyPair,undefined);
 const raw=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);assert.equal(butterflyPairHistory(raw).length,1);raw.events=[];assert.equal(butterflyPairHistory(raw).length,1);raw.butterflyPairRecords[0].positions[0].x=12;assert.equal(butterflyPairHistory(raw).length,0);
});
test("butterfly waiting registration expires, is cancelable only by owner and no longer available when flights end",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,req=(s,operation,extra={})=>({world:"public",type:"butterflyPair",operation,revision:s.revision,playerRevision:s.playerRevision,day:s.world.butterflyPair.day,id:"rosewing",minute:s.world.minute,x:61,y:8,token:s.world.butterflyPair.pending?.token,...extra});
 let a=await state("owner"),b=await state("guest");let r=await call("/api/action","owner",{world:"public",type:"move",revision:a.revision,playerRevision:a.playerRevision,x:61,y:8});assert.equal(r.status,200);a=await state("owner");
 assert.equal((await call("/api/action","owner",req(a,"start"))).status,200);a=await state("owner");b=await state("guest");assert.equal((await call("/api/action","guest",req(b,"cancel"))).status,409);
 assert.equal((await call("/api/action","owner",req(a,"cancel"))).status,200);a=await state("owner");assert.equal(a.world.butterflyPair.pending,null);
 assert.equal((await call("/api/action","owner",req(a,"start"))).status,200);
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.butterflyPairPending.expiresAt',?) WHERE id=1").bind(Date.now()-1000).run();
 a=await state("owner");assert.equal(a.world.butterflyPair.pending,null);assert.equal((await call("/api/action","owner",req(a,"start"))).status,200);
 await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=json_set(state_json,'$.minute',?) WHERE id=1").bind(660).run();
 a=await state("owner");b=await state("guest");assert.equal(b.world.butterflyPair.ready,false);assert.equal((await call("/api/action","guest",req(b,"confirm"))).status,409);assert.equal((await call("/api/action","owner",req(a,"cancel"))).status,200);assert.equal((await state("owner")).world.butterflyPair.today.length,0);
});

test("destination finder searches names services and areas, exact shortest legal routes from one field match server navigation",()=>{
 const nav=navigationFixture(),w=initialWorld(),before=JSON.stringify(w);
 const all=nav.destinationFinderChoices(w);assert.equal(all.length,33);assert.equal(JSON.stringify(w),before);
 assert.ok(all.every((r,i)=>i===0||all[i-1].distance<=r.distance));
 const valley=nav.destinationFinderChoices(w,"远东溪谷","place");assert.deepEqual(Array.from(valley,r=>r.id).sort(),["flowerSlope","waveDeck"]);
 assert.equal(nav.destinationFinderChoices(w,"晴岚花坡","place")[0].id,"flowerSlope");
 assert.equal(nav.destinationFinderChoices(w,"绘溪","resident")[0].id,"hui");
 assert.ok(nav.destinationFinderChoices(w,"面包","place").some(r=>r.id==="bakery"));
 assert.equal(nav.destinationFinderChoices(w,"不会存在的名称").length,0);
 for(const player of [{x:12,y:12},{x:63,y:10},{x:64,y:29},{x:44,y:38},{x:54,y:10},{x:6,y:25}]){
  w.player={...w.player,...player};
  for(const r of nav.destinationFinderChoices(w)){
   const expected=r.radius?nav.mapLegalRadiusRoute(w.player,r,r.radius):nav.mapRoute(w.player,r);
   assert.equal(r.distance,expected.length);assert.deepEqual(Array.from(r.path,p=>[p.x,p.y]),Array.from(expected,p=>[p.x,p.y]));
   const current=nav.destinationFinderPlan(w,r.key);assert.deepEqual(Array.from(current.path,p=>[p.x,p.y]),Array.from(expected,p=>[p.x,p.y]));
  }
 }
 const n=w.npcs.find(n=>n.id==="hui");Object.assign(n,{x:63,y:10,destination:"flowerSlope"});const plan=nav.destinationFinderPlan(w,"resident:hui");assert.equal(plan.x,63);assert.equal(plan.y,10);assert.match(plan.detail,/正在前往 晴岚花坡/);
 Object.assign(n,{x:64,y:29,destination:"waveDeck"});assert.equal(nav.destinationFinderPlan(w,"resident:hui").x,64);assert.notDeepEqual(nav.destinationFinderPlan(w,"resident:hui").path,plan.path);
 assert.equal(nav.destinationFinderPlan(w,"resident:unknown"),null);assert.equal(nav.destinationFinderChoices(null).length,0);assert.equal(nav.destinationFinderChoices(w,"","invalid").length,0);
});
test("destination preview endpoint is an actual server-validated walk, no new persistence or paid action",()=>{
 const nav=navigationFixture(),w=initialWorld(),v=nav.destinationFinderPlan(w,"place:waveDeck");
 assert.equal(w.player.x,12);assert.equal(w.player.y,12);assert.ok(v.path.some(p=>p.y===21&&nav.mapPassable(p.x,p.y)));
 const received=movePlayer(w,v.path.at(-1));assert.deepEqual(Array.from(received,p=>[p.x,p.y]),Array.from(v.path,p=>[p.x,p.y]));assert.deepEqual([w.player.x,w.player.y],[64,29]);assert.equal(nav.destinationFinderPlan(w,"place:waveDeck").distance,0);assert.equal(w.player.coins,30);assert.equal(w.quest.status,"available");movePlayer(w,{x:63,y:10});assert.ok(nav.destinationFinderPlan(w,"place:waveDeck").path.some(p=>p.y===21&&p.x>=62&&p.x<=64));
 const n=w.npcs.find(n=>n.id==="hui");Object.assign(n,{x:44,y:8});let r=nav.destinationFinderPlan(w,"resident:hui");movePlayer(w,r.path.at(-1));assert.ok(pathTo(w.player,n).length<=3);assert.equal(nav.destinationFinderPlan(w,"resident:hui").distance,0);
});

test("butterfly meetup route finds shortest intersection even if both travelers already near moving butterfly",()=>{
 const point=butterflyAt("rosewing",480),host={x:60,y:7},guest={x:61,y:10};
 assert.deepEqual([point.x,point.y],[61,8]);assert.equal(pathTo(host,point).length,2);assert.equal(pathTo(guest,point).length,2);assert.equal(pathTo(host,guest).length,4);
 const path=butterflyPairMeetupPath(guest,host,point);assert.equal(path.length,1);const end=path.at(-1);assert.equal(pathTo(guest,end).length,1);assert.ok(pathTo(end,host).length<=3&&pathTo(end,point).length<=2);assert.deepEqual(butterflyPairMeetupPath(end,host,point),[]);
 for(const t of [480,510,540,570,600,630,780,810])for(const id of ["rosewing","jadewing","goldwing"]){
  const p=butterflyAt(id,t);if(!p)continue;
  const h={x:p.x,y:p.y},from={x:12,y:12},route=butterflyPairMeetupPath(from,h,p);assert.ok(route?.length);
  const q=route.at(-1),expected=mapLegalRadiusRoute(from,p,2);assert.equal(route.length,expected.length);assert.ok(pathTo(q,p).length<=2);
 }
 assert.equal(butterflyPairMeetupPath(guest,{x:12,y:12},point),null);assert.equal(butterflyPairMeetupPath(guest,host,null),null);assert.equal(butterflyPairMeetupPath({x:0,y:0},host,point),null);
});
test("public one-step butterfly partner approach is server checked, moves only joiner, and never confirms automatically",async()=>{
 const {db,call}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,req=(s,op,extra={})=>({world:"public",type:"butterflyPair",operation:op,revision:s.revision,playerRevision:s.playerRevision,day:s.world.butterflyPair.day,id:"rosewing",minute:s.world.minute,x:butterflyAt("rosewing",s.world.minute)?.x,y:butterflyAt("rosewing",s.world.minute)?.y,token:s.world.butterflyPair.pending?.token,...extra}),send=(uid,s,op,extra)=>call("/api/action",uid,req(s,op,extra));
 const go=async(uid,s,x,y)=>{const r=await call("/api/action",uid,{world:"public",type:"move",revision:s.revision,playerRevision:s.playerRevision,x,y});assert.equal(r.status,200);return state(uid)};
 let a=await state("owner"),b=await state("guest");a=await go("owner",a,60,7);b=await go("guest",b,61,10);
 assert.equal((await send("owner",a,"start")).status,200);a=await state("owner");b=await state("guest");
 assert.equal(b.world.butterflyPair.peerNear,true);assert.equal(b.world.butterflyPair.ready,false);assert.equal(b.world.butterflyPair.approachSteps,1);assert.equal((await send("guest",b,"confirm")).status,400);
 assert.equal((await send("owner",a,"approach")).status,409);assert.equal((await send("guest",b,"approach",{minute:b.world.minute-30})).status,409);
 // A stale waiting partner cannot cause movement, even if the shared revision has not changed.
 a=await go("owner",a,12,12);assert.equal((await send("guest",b,"approach")).status,409);b=await state("guest");assert.deepEqual([b.world.player.x,b.world.player.y],[61,10]);assert.equal(b.world.butterflyPair.approachSteps,null);
 a=await go("owner",a,60,7);b=await state("guest");const worldRevision=b.revision,hostRevision=a.playerRevision;
 const r=await send("guest",b,"approach");assert.equal(r.status,200);assert.deepEqual(r.j.path,[{x:61,y:9}]);b=await state("guest");a=await state("owner");
 assert.equal(b.revision,worldRevision);assert.equal(a.playerRevision,hostRevision);assert.deepEqual([a.world.player.x,a.world.player.y],[60,7]);assert.deepEqual([b.world.player.x,b.world.player.y],[61,9]);assert.equal(b.world.butterflyPair.ready,true);assert.equal(b.world.butterflyPair.approachSteps,0);assert.equal(b.world.butterflyPair.today.length,0);assert.ok(b.world.butterflyPair.pending);assert.equal(butterflyView(b.world).count,0);
 assert.equal((await send("guest",b,"confirm")).status,200);a=await state("owner");b=await state("guest");assert.equal(a.world.butterflyPair.mine.length,1);assert.equal(b.world.butterflyPair.mine.length,1);assert.equal(b.world.player.coins,30);assert.equal(b.model.globalUsed,0);
});

test("farm apprenticeship requires actual planted-watered-harvested evidence, two crops and a nearby mentor",()=>{
 const w=initialWorld(),act=(operation,item,extra={})=>farmAction(w,{operation,item,...extra});
 movePlayer(w,{x:34,y:18});w.player.inventory={sunroot:3,starberry:3};
 assert.equal(farmStudyView(w).count,0);assert.throws(()=>act("studyReview"),/先完成/);
 act("plant","sunroot");w.minute+=60;act("harvest","sunroot");assert.equal(farmStudyView(w).count,0);
 act("plant","sunroot");act("water","sunroot");assert.throws(()=>act("harvest","sunroot"),/尚未成熟/);w.minute+=30;act("harvest","sunroot");
 assert.equal(farmStudyView(w).count,1);const first=farmStudyView(w).records[0];assert.deepEqual(w.events.find(e=>e.id===first.harvestEventId).evidenceIds,[first.plantEventId,first.waterEventId]);
 act("expand",undefined,{plot:"second"});act("plant","starberry",{plot:"second"});act("water","starberry",{plot:"second"});w.minute+=60;act("harvest","starberry",{plot:"second"});assert.equal(farmStudyView(w).count,2);
 const q=w.npcs.find(n=>n.id==="qing");movePlayer(w,{x:12,y:12});assert.throws(()=>act("studyReview"),/青禾3格/);const endpoint=farmStudyView(w).path.at(-1);movePlayer(w,endpoint);
 const before=w.player.coins,bag=structuredClone(w.player.inventory);act("studyReview");let v=farmStudyView(w);assert.ok(v.done);assert.equal(v.records.length,2);assert.deepEqual(w.player.inventory,bag);assert.equal(w.player.coins,before);assert.throws(()=>act("studyReview"),/已经领取/);
 const reload=JSON.parse(JSON.stringify(w));reload.events=[];v=farmStudyView(reload);assert.ok(v.done);assert.deepEqual(ruleReply(reload,q,"农事实习证书").evidenceIds,[v.certificate.eventId,...v.certificate.evidenceIds]);
 for(let i=0;i<60;i++)remember(reload.npcs.find(n=>n.id==="qing"),{id:reload.seq+1+i,at:reload.minute+i,kind:"world",text:"日常记录"});
 assert.equal(retrieve(reload.npcs.find(n=>n.id==="qing"),"农事实习证书")[0].eventId,v.certificate.eventId);
 assert.equal(retrieve(reload.npcs.find(n=>n.id==="bai"),"农事实习证书").length,0);
 assert.equal(farmStudyView(initialWorld()).count,0);
});
test("legacy watered crops still harvest normally without inventing planting receipts",()=>{
 const w=initialWorld();movePlayer(w,{x:34,y:18});
 w.player.crop={kind:"sunroot",plantedAt:450,readyAt:480,wateredAt:450};
 assert.equal(cropView(w).watered,true);farmAction(w,{operation:"harvest"});assert.equal(w.player.inventory.sunroot,2);assert.equal(farmStudyView(w).count,0);
});

test("public farm apprenticeship is private, shared clock advances normally and certificate is single-write",async()=>{
 const {call,db}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j;
 await call("/api/state?world=public","guest");
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(type,extra)=>{const r=await call("/api/action","owner",body(a,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 const tick=async()=>{await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();await act("ruleStep",{automatic:true})};
 await act("move",{x:34,y:18});for(const [item,ticks] of [["sunroot",1],["starberry",2]]){
  await act("farm",{operation:"plant",item});await act("farm",{operation:"water",item});for(let i=0;i<ticks;i++)await tick();await act("farm",{operation:"harvest",item});
 }
 assert.equal(farmStudyView(a.world).count,2);const dest=farmStudyView(a.world).path.at(-1);if(dest)await act("move",dest);assert.ok(farmStudyView(a.world).canReview);
 const request=body(a,"farm",{operation:"studyReview"}),r=await Promise.all([call("/api/action","owner",request),call("/api/action","owner",request)]);
 assert.deepEqual(r.map(x=>x.status).sort(),[200,409]);a=(await call("/api/state?world=public","owner")).j;
 assert.ok(farmStudyView(a.world).done);const b=(await call("/api/state?world=public","guest")).j;
 assert.equal(farmStudyView(b.world).count,0);assert.equal(farmStudyView(b.world).done,false);
 assert.ok(!b.world.events.some(e=>e.eventType==="farmStudyCertified"||e.eventType==="farmHarvested"));
 assert.ok(!b.world.npcs.find(n=>n.id==="qing").memory.some(m=>m.eventId===a.world.player.farmStudyCertificate.eventId));
 assert.equal(farmStudyView((await call("/api/state","owner")).j.world).count,0);assert.equal(a.model.globalUsed,0);
});

test("resident meeting preview pins a currently active destination, distinguishes waiting and actual arrival, invalidates a changed agenda",()=>{
 const nav=navigationFixture(),w=initialWorld(),n=w.npcs.find(a=>a.id==="hui");
 assert.equal(nav.residentMeetingOption(w,"hui"),null);
 Object.assign(n,{x:44,y:8,destination:"market",location:"workshop"});const before=JSON.stringify(w),v=nav.residentMeetingOption(w,"hui");
 assert.equal(v.state,"approaching");assert.equal(v.key,"meeting:hui:market");assert.equal(v.residentRemaining,pathTo(n,{x:v.x,y:v.y}).length);assert.equal(JSON.stringify(w),before);
 assert.deepEqual(Array.from(v.path,p=>[p.x,p.y]),Array.from(mapLegalRadiusRoute(w.player,v,3),p=>[p.x,p.y]));
 movePlayer(w,v.path.at(-1));let live=nav.destinationFinderPlan(w,v.key);assert.equal(live.distance,0);assert.equal(live.state,"approaching");assert.equal(w.player.coins,30);assert.equal(w.quest.status,"available");
 Object.assign(n,{x:v.x,y:v.y});assert.equal(nav.destinationFinderPlan(w,v.key).state,"approaching");
 delete n.destination;n.location="market";assert.equal(nav.destinationFinderPlan(w,v.key).state,"arrived");
 n.destination="workshop";live=nav.destinationFinderPlan(w,v.key);assert.equal(live.state,"changed");assert.equal(live.path,null);assert.equal(nav.residentMeetingOption(w,"hui").placeId,"workshop");
 assert.equal(nav.destinationFinderPlan(w,"meeting:hui:__proto__"),null);assert.equal(nav.destinationFinderPlan(w,"meeting:unknown:market"),null);assert.equal(nav.destinationFinderPlan(w,"meeting:hui:market:extra"),null);
});

test("Xi's harbor observation board enables autonomous actual cast, two settled ticks and catch-release only after work",()=>{
 const w=initialWorld(),n=w.npcs.find(a=>a.id==="xi");assert.throws(()=>harborSamplingOpenAction(w,{operation:"open"}),/码头3格/);
 movePlayer(w,{x:17,y:25});harborSamplingOpenAction(w,{operation:"open"});assert.ok(harborSamplingOpen(w));assert.throws(()=>harborSamplingOpenAction(w,{operation:"open"}),/已开放/);
 for(let i=0;i<2;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.minute,540);assert.equal(harborSamplingActive(w),null);assert.equal(harborSamplingHistory(w).length,0);
 advanceLife(w,15000);let active=harborSamplingActive(w);assert.ok(active);assert.equal(active.startedAt,570);assert.equal(professionView(w,n).eventId,active.workEventId);
 assert.equal(residentActivityVisual(w,n,{x:17*32+16,y:25*32+16}).kind,"harbor-sampling");
 assert.equal(residentActivityVisual(w,n,{x:17*32+16,y:25*32+16,pose:{moving:true}}),null);
 advanceLife(w,22000);assert.equal(harborSamplingActive(w).lastAt,600);assert.equal(harborSamplingHistory(w).length,0);
 advanceLife(w,29000);assert.equal(harborSamplingActive(w),null);const r=harborSamplingHistory(w)[0];assert.equal(r.at,630);assert.equal(r.at-r.startedAt,60);assert.deepEqual(w.events.find(e=>e.id===r.eventId).evidenceIds,[r.castEventId,r.workEventId]);
 assert.equal(w.player.coins,30);assert.deepEqual(w.player.inventory,{});assert.equal(fishingView(w).stage,"idle");
 assert.deepEqual(ruleReply(w,n,"码头试钓").evidenceIds,[r.eventId]);assert.equal(retrieve(n,"码头试钓")[0].eventId,r.eventId);assert.equal(retrieve(w.npcs[0],"码头试钓").length,0);
 const saved=JSON.parse(JSON.stringify(w));saved.events=[];assert.equal(harborSamplingHistory(saved)[0].eventId,r.eventId);
 for(let i=0;i<9;i++)advanceLife(w,36000+i*7000);assert.equal(harborSamplingHistory(w).length,1);
});
test("interruption, bad weather and absent observation cannot fabricate resident fish",()=>{
 const w=initialWorld();movePlayer(w,{x:17,y:25});harborSamplingOpenAction(w,{operation:"open"});for(let i=0;i<3;i++)advanceLife(w,1000+i*7000);
 assert.ok(harborSamplingActive(w));const old=w.minute,n=w.npcs.find(a=>a.id==="xi");w.minute+=30;n.destination="park";
 harborSamplingTick(w,true,old);assert.equal(w.harborSampling,undefined);assert.equal(harborSamplingHistory(w).length,0);assert.ok(w.events.some(e=>e.eventType==="residentHarborSamplingCancelled"));
 const untouched=initialWorld();for(let i=0;i<10;i++)advanceLife(untouched,1000+i*7000);assert.equal(harborSamplingHistory(untouched).length,0);assert.ok(!untouched.events.some(e=>e.eventType==="residentHarborSamplingCast"));
 const rain=initialWorld();rain.minute=1440+600;movePlayer(rain,{x:17,y:25});harborSamplingOpenAction(rain,{operation:"open"});for(let i=0;i<4;i++)advanceLife(rain,1000+i*7000);assert.equal(harborSamplingActive(rain),null);assert.equal(harborSamplingHistory(rain).length,0);
});
test("public harbor observation board shares only anonymous world activation and NPC evidence, preserves personal fish",async()=>{
 const {call,db}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let r=await call("/api/action","owner",body(a,"move",{x:17,y:25}));assert.equal(r.status,200);a=r.j;
 r=await call("/api/action","guest",body(b,"harborWatch",{operation:"open"}));assert.equal(r.status,400);assert.equal(harborSamplingOpen((await call("/api/state?world=public","guest")).j.world),false);
 const request=body(a,"harborWatch",{operation:"open"}),open=await Promise.all([call("/api/action","owner",request),call("/api/action","owner",request)]);assert.deepEqual(open.map(x=>x.status).sort(),[200,409]);
 b=(await call("/api/state?world=public","guest")).j;assert.ok(harborSamplingOpen(b.world));assert.equal(b.world.harborSamplingOpenedAt,480);assert.equal(b.world.player.coins,30);
 for(let i=0;i<5;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();r=await call("/api/action","guest",body(b,"ruleStep",{automatic:true}));assert.equal(r.status,200);b=r.j}
 a=(await call("/api/state?world=public","owner")).j;assert.equal(harborSamplingHistory(a.world)[0].eventId,harborSamplingHistory(b.world)[0].eventId);assert.deepEqual(a.world.player.inventory,{});assert.deepEqual(b.world.player.inventory,{});assert.equal(harborSamplingOpen((await call("/api/state","owner")).j.world),false);assert.equal(a.model.globalUsed,0);
});

test("personal harbor witness requires real active cast, continuous position and actual release, never retroactively records",()=>{
 const w=initialWorld();movePlayer(w,{x:17,y:25});harborSamplingOpenAction(w,{operation:"open"});const act=(operation,extra={})=>harborWitnessAction(w,{operation,...extra});
 assert.throws(()=>act("start",{castEventId:1}),/实际试钓/);
 for(let i=0;i<3;i++)advanceLife(w,1000+i*7000);const cast=harborSamplingActive(w).castEventId;
 assert.throws(()=>act("start",{castEventId:cast+1}),/实际试钓/);
 act("start",{castEventId:cast});assert.equal(harborWitnessView(w).state,"waiting");
 assert.throws(()=>act("finish",{castEventId:cast,releaseEventId:99}),/真实放流/);
 movePlayer(w,{x:16,y:25});assert.equal(harborWitnessView(w).state,"idle");act("start",{castEventId:cast});
 movePlayerPath(w,{steps:[{x:17,y:25},{x:16,y:25}]});assert.equal(harborWitnessView(w).pending,undefined);
 advanceLife(w,22000);act("start",{castEventId:cast});const q=structuredClone(w.player.harborWitnessPending);
 advanceLife(w,29000);const r=harborSamplingHistory(w)[0];assert.equal(harborWitnessView(w).state,"ready");assert.throws(()=>act("finish",{castEventId:cast,releaseEventId:r.eventId+1}),/真实放流/);
 act("finish",{castEventId:cast,releaseEventId:r.eventId});const row=harborWitnessHistory(w)[0];assert.equal(row.releasedAt-row.startedAt,30);assert.equal(row.startEventId,q.startEventId);assert.equal(row.releaseEventId,r.eventId);assert.deepEqual(w.events.find(e=>e.id===row.eventId).evidenceIds,[q.startEventId,cast,r.eventId]);
 assert.throws(()=>act("finish",{castEventId:cast,releaseEventId:r.eventId}),/真实放流/);assert.throws(()=>act("start",{castEventId:cast}),/实际试钓/);assert.deepEqual(w.player.inventory,{});assert.equal(w.player.coins,30);
 const saved=JSON.parse(JSON.stringify(w));saved.events=[];saved.harborSamples=[];assert.equal(harborWitnessHistory(saved)[0].eventId,row.eventId);
});
test("cancelled or expired harbor observation cannot become a personal witness",()=>{
 const w=initialWorld();movePlayer(w,{x:17,y:25});harborSamplingOpenAction(w,{operation:"open"});for(let i=0;i<3;i++)advanceLife(w,1000+i*7000);
 const cast=harborSamplingActive(w).castEventId;harborWitnessAction(w,{operation:"start",castEventId:cast});
 const cancelled=structuredClone(w);cancelled.minute+=30;cancelled.npcs.find(n=>n.id==="xi").destination="park";harborSamplingTick(cancelled,true,w.minute);assert.equal(harborWitnessView(cancelled).state,"expired");assert.throws(()=>harborWitnessAction(cancelled,{operation:"finish",castEventId:cast,releaseEventId:999}),/真实放流/);
 harborWitnessAction(cancelled,{operation:"cancel"});assert.equal(harborWitnessView(cancelled).state,"idle");
 for(let i=0;i<4;i++)advanceLife(w,22000+i*7000);assert.equal(harborWitnessView(w).state,"expired");assert.throws(()=>harborWitnessAction(w,{operation:"finish",castEventId:cast,releaseEventId:harborSamplingHistory(w)[0].eventId}),/真实放流/);
 assert.equal(harborWitnessHistory(w).length,0);
});
test("public harbor witness remains private despite shared actual release and guards concurrent claims",async()=>{
 const {call,db}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,body(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:17,y:25});a=await act("owner",a,"harborWatch",{operation:"open"});
 for(let i=0;i<3;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();a=await act("owner",a,"ruleStep",{automatic:true})}
 const cast=harborSamplingActive(a.world).castEventId;a=await act("owner",a,"harborWitness",{operation:"start",castEventId:cast});b=(await call("/api/state?world=public","guest")).j;assert.equal(harborWitnessView(b.world).pending,undefined);
 for(let i=0;i<2;i++){await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();a=await act("owner",a,"ruleStep",{automatic:true})}
 const release=harborSamplingHistory(a.world)[0].eventId,req=body(a,"harborWitness",{operation:"finish",castEventId:cast,releaseEventId:release});
 const rs=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;assert.equal(harborWitnessHistory(a.world).length,1);assert.equal(harborWitnessHistory(b.world).length,0);assert.equal(harborSamplingHistory(b.world)[0].eventId,release);assert.ok(!b.world.events.some(e=>e.eventType==="harborWitnessCompleted"));assert.equal(harborWitnessHistory((await call("/api/state","owner")).j.world).length,0);assert.equal(a.model.globalUsed,0);
});

function secondHarborSampleFixture(){
 const w=initialWorld();movePlayer(w,{x:17,y:25});harborSamplingOpenAction(w,{operation:"open"});
 for(let i=0;i<338;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.minute,7*1440+540);assert.ok(harborSamplingActive(w));assert.equal(harborSamplingHistory(w).length,1);return w;
}
test("natural second harbor cast distinguishes current from last release and supports explicit dual questions",()=>{
 const w=secondHarborSampleFixture(),n=w.npcs.find(a=>a.id==="xi"),last=harborSamplingHistory(w)[0],active=harborSamplingActive(w);
 assert.equal(last.eventId,30);assert.equal(active.castEventId,973);
 const now="你现在正在码头试钓吗？",past="还记得上一次码头试钓放流吗？",both="你正在试钓吗？上次何时放流鲈鱼？";
 assert.equal(harborSamplingIntent(now),"current");assert.equal(harborSamplingIntent(past),"past");assert.equal(harborSamplingIntent(both),"both");assert.equal(harborSamplingIntent("你现在还记得上次码头试钓吗？"),"past");
 const cur=ruleReply(w,n,now);assert.match(cur.reply,/0\/60/);assert.match(cur.reply,/尚未收竿放流/);assert.doesNotMatch(cur.reply,/第1天/);assert.deepEqual(cur.evidenceIds,[]);
 const his=ruleReply(w,n,past);assert.match(his.reply,/第1天 10:30/);assert.deepEqual(his.evidenceIds,[last.eventId]);assert.doesNotMatch(his.reply,/正在/);
 const combined=ruleReply(w,n,both);assert.match(combined.reply,/尚未收竿放流.*上次记录.*第1天/);assert.deepEqual(combined.evidenceIds,[last.eventId]);
 assert.deepEqual(retrieve(n,now),[]);assert.equal(retrieve(n,past)[0].eventId,last.eventId);
 assert.deepEqual(chatMemorySelection(w,n,now).relevantMemories,[]);assert.equal(chatMemorySelection(w,n,past).relevantMemories[0].eventId,last.eventId);
 assert.equal(harborSamplingChatContext(w,n,now).current.state,"in_progress");assert.deepEqual(harborSamplingChatContext(w,n,now).completed,[]);assert.equal(harborSamplingChatContext(w,n,past).completed[0].eventId,last.eventId);
 recordChat(w,n,cur,now,"rule");assert.equal(n.chat.at(-1).evidenceIds,undefined);recordChat(w,n,his,past,"rule");assert.deepEqual(n.chat.at(-1).evidenceIds,[last.eventId]);
 assert.equal(harborSamplingChatContext(w,w.npcs[0],now).participant,false);assert.deepEqual(ruleReply(w,w.npcs[0],now).evidenceIds,[]);
 const interrupted=structuredClone(w);interrupted.npcs.find(a=>a.id==="xi").destination="park";assert.match(ruleReply(interrupted,interrupted.npcs.find(a=>a.id==="xi"),now).reply,/现在没有/);
 const unopened=initialWorld();assert.match(ruleReply(unopened,unopened.npcs.find(a=>a.id==="xi"),now).reply,/现在没有/);
 advanceLife(w,1000+338*7000);assert.match(ruleReply(w,n,now).reply,/30\/60/);advanceLife(w,1000+339*7000);assert.match(ruleReply(w,n,now).reply,/现在没有/);assert.equal(harborSamplingHistory(w).length,2);assert.deepEqual(ruleReply(w,n,past).evidenceIds,[harborSamplingHistory(w)[0].eventId]);
});
test("harbor status uses authoritative scoped model payload, excludes stale memories and past chat on both worlds (mock only)",async()=>{
 const {call,db}=cadenceFixture(),original=globalThis.fetch,seed=secondHarborSampleFixture(),last=harborSamplingHistory(seed)[0],seen=[];
 globalThis.fetch=async(_url,opt)=>{const req=JSON.parse(opt.body),p=JSON.parse(req.messages[1].content);seen.push(p);assert.match(req.messages[0].content,/harborSampling/);return new Response(JSON.stringify({model:"unit-test",choices:[{message:{content:JSON.stringify({reply:"模拟回复：根据当前试钓状态回答。"})}}],usage:{total_tokens:30}}),{status:200})};
 try{
  for(const world of ["private","public"]){
   let s=(await call("/api/state?world="+world,"owner")).j;
   if(world==="private")await db.prepare("UPDATE towns SET state_json=? WHERE user_id=?").bind(JSON.stringify(seed),"owner").run();
   else{const shared=structuredClone(seed);delete shared.player;delete shared.quest;for(const n of shared.npcs){delete n.relationships.player;n.chat=[]}await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(shared)).run()}
   s=(await call("/api/state?world="+world,"owner")).j;
   const body=(type,extra)=>({type,world,revision:s.revision,playerRevision:s.playerRevision,...extra});
   let r=await call("/api/action","owner",body("move",{x:17,y:25}));assert.equal(r.status,200);s=r.j;
   for(const message of ["你现在正在码头试钓吗？","还记得上一次码头试钓放流吗？"]){r=await call("/api/action","owner",body("chat",{npc:"xi",message,mode:"ai"}));assert.equal(r.status,200,JSON.stringify(r.j));s=r.j}
  }
  assert.equal(seen.length,4);for(let i=0;i<4;i++){const p=seen[i],current=i%2===0;assert.equal(p.harborSampling.current.state,"in_progress");assert.deepEqual(p.previousChat,[]);assert.deepEqual(p.world,[]);assert.equal(p.harborSampling.intent,current?"current":"past");if(current){assert.deepEqual(p.harborSampling.completed,[]);assert.deepEqual(p.relevantMemories,[])}else{assert.equal(p.harborSampling.completed[0].eventId,last.eventId);assert.equal(p.relevantMemories[0].eventId,last.eventId)}}
 }finally{globalThis.fetch=original}
});

function postalReviewSeed(){const w=initialWorld();for(let i=0;i<66;i++)advanceLife(w,1000+i*7000);assert.equal(postalBulletinHistory(w)[0].eventId,217);return w;}
test("postal review snapshots a real issued two-station route, enforces ordered walk and one private report",()=>{
 const w=postalReviewSeed(),n=w.npcs.find(a=>a.id==="post"),issue=postalBulletinHistory(w)[0],act=(operation,extra={})=>postalReviewAction(w,{operation,...extra});
 assert.equal(postalReviewView(initialWorld()).issue,null);assert.throws(()=>act("accept",{issueId:issue.eventId}),/邮局/);movePlayer(w,{x:43,y:16});
 assert.throws(()=>act("accept",{issueId:issue.eventId-1}),/最新/);act("accept",{issueId:issue.eventId});assert.deepEqual(postalReviewView(w).record.stops,issue.stops);
 assert.throws(()=>act("visit",{place:"postoffice",stopEventId:issue.stops[1].eventId}),/顺序/);assert.throws(()=>act("finish"),/两站/);
 // The already accepted snapshot stays valid after the shared bulletin rotates.
 n.bulletins=[];for(const s of issue.stops){let v=postalReviewView(w);assert.equal(v.next.place,s.place);if(v.path.length)movePlayer(w,v.path.at(-1));assert.ok(postalReviewView(w).canVisit);act("visit",{place:s.place,stopEventId:s.eventId})}
 assert.equal(postalReviewView(w).visits.length,2);const v=postalReviewView(w);if(v.path.length)movePlayer(w,v.path.at(-1));assert.ok(postalReviewView(w).canFinish);
 const before=n.relationships.player||0;act("finish");const done=postalReviewView(w);assert.ok(done.done);assert.equal(n.relationships.player-before,3);assert.equal(w.player.coins,30);assert.deepEqual(w.player.inventory,{});assert.throws(()=>act("finish"),/暂无/);
 assert.deepEqual(ruleReply(w,n,"邮路巡访").evidenceIds,[done.record.finishEventId]);assert.equal(retrieve(n,"邮路巡访")[0].eventId,done.record.finishEventId);
 const reloaded=JSON.parse(JSON.stringify(w));reloaded.events=[];assert.equal(postalReviewView(reloaded).record.finishEventId,done.record.finishEventId);assert.ok(postalReviewView(reloaded).done);
});
test("public postal tour is private, shares only actual source issue and guards competing claims",async()=>{
 const {call,db}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const seed=postalReviewSeed();delete seed.player;delete seed.quest;for(const n of seed.npcs){delete n.relationships.player;n.chat=[]}await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(seed)).run();
 a=(await call("/api/state?world=public","owner")).j;const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(type,extra)=>{const r=await call("/api/action","owner",body(a,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 await act("move",{x:43,y:16});await act("postalReview",{operation:"accept",issueId:217});
 for(let i=0;i<2;i++){const v=postalReviewView(a.world),d=v.path.at(-1);if(d)await act("move",d);await act("postalReview",{operation:"visit",place:v.next.place,stopEventId:v.next.eventId})}
 const v=postalReviewView(a.world),d=v.path.at(-1);if(d)await act("move",d);assert.ok(postalReviewView(a.world).canFinish);
 const req=body(a,"postalReview",{operation:"finish"}),result=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(result.map(r=>r.status).sort(),[200,409]);a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.ok(postalReviewView(a.world).done);assert.equal(postalReviewView(b.world).record,null);assert.equal(postalReviewView(b.world).issue.eventId,217);assert.equal(a.world.npcs.find(n=>n.id==="post").relationships.player,3);assert.equal(b.world.npcs.find(n=>n.id==="post").relationships.player,0);
 assert.ok(!b.world.events.some(e=>e.eventType==="postalReviewCompleted"));assert.equal(postalReviewView((await call("/api/state","owner")).j.world).record,null);assert.equal(a.model.globalUsed,0);
});

test("private postal review dispatch runs all three actions on the real route and persists",async()=>{
 const {call,db}=cadenceFixture();let a=(await call("/api/state","owner")).j;const seed=postalReviewSeed();await db.prepare("UPDATE towns SET state_json=? WHERE user_id=?").bind(JSON.stringify(seed),"owner").run();a=(await call("/api/state","owner")).j;
 const act=async(type,extra)=>{const r=await call("/api/action","owner",{type,revision:a.revision,world:"private",...extra});assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 await act("move",{x:43,y:16});await act("postalReview",{operation:"accept",issueId:217});for(let i=0;i<2;i++){const v=postalReviewView(a.world),d=v.path.at(-1);if(d)await act("move",d);await act("postalReview",{operation:"visit",place:v.next.place,stopEventId:v.next.eventId})}
 const v=postalReviewView(a.world),d=v.path.at(-1);if(d)await act("move",d);await act("postalReview",{operation:"finish"});assert.ok(postalReviewView(a.world).done);assert.ok(postalReviewView((await call("/api/state","owner")).j.world).done);assert.equal(postalReviewView((await call("/api/state","guest")).j.world).record,null);
});

test("fictional private starfinch adoption requires legal meadow arrival, optional feeding is bounded and home rest persists",()=>{
 const w=initialWorld(),act=operation=>travelPetAction(w,{operation});
 assert.throws(()=>act("adopt"),/晨风花径/);movePlayer(w,{x:43,y:31});w.minute=1200;assert.throws(()=>act("adopt"),/晴天/);w.minute=480;
 act("adopt");assert.equal(travelPetVisual(w).name,"星羽雀");assert.throws(()=>act("adopt"),/已经领养/);assert.throws(()=>act("feed"),/星莓/);assert.throws(()=>act("home"),/小屋/);assert.equal(w.player.coins,30);
 movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant",item:"starberry"});farmAction(w,{operation:"water",item:"starberry"});w.minute+=60;farmAction(w,{operation:"harvest"});act("feed");assert.equal(w.player.inventory.starberry,1);assert.equal(travelPetView(w).pet.care,1);assert.throws(()=>act("feed"),/今天已经/);
 movePlayer(w,{x:5,y:15});act("home");assert.equal(travelPetVisual(w),null);movePlayer(w,{x:12,y:12});assert.throws(()=>act("follow"),/小屋/);w.minute+=1440;assert.throws(()=>act("feed"),/小屋/);movePlayer(w,{x:5,y:15});act("feed");assert.equal(travelPetView(w).pet.care,2);act("follow");
 const saved=JSON.parse(JSON.stringify(w));assert.equal(travelPetVisual(saved).name,"星羽雀");assert.equal(travelPetView(saved).pet.care,2);assert.equal(saved.player.coins,26);assert.equal(saved.player.inventory.starberry,undefined);
 for(let i=0;i<10;i++)saved.minute+=1440;assert.equal(travelPetView(saved).pet.care,2);
});
test("private and public pet endpoints persist independently, public adoption race and visitor privacy",async()=>{
 const {call,db}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const body=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let r=await call("/api/action","owner",body(a,"move",{x:43,y:31}));assert.equal(r.status,200);a=r.j;
 const req=body(a,"pet",{operation:"adopt"});const race=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(race.map(j=>j.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;assert.ok(travelPetVisual(a.world));assert.equal(travelPetVisual(b.world),null);assert.ok(!b.world.visitors.some(v=>v.travelPet||v.pet));assert.ok(!b.world.events.some(e=>e.eventType==="travelPetAdopted"));
 let p=(await call("/api/state","owner")).j;r=await call("/api/action","owner",{type:"move",revision:p.revision,x:43,y:31});assert.equal(r.status,200);p=r.j;assert.equal(travelPetVisual(p.world),null);
 r=await call("/api/action","owner",{type:"pet",revision:p.revision,operation:"adopt"});assert.equal(r.status,200,JSON.stringify(r.j));assert.ok(travelPetVisual(r.j.world));assert.equal(a.model.globalUsed,0);
});

test("starfinch travel album records four real visits once, rejects distant and home-mode records, retains bounded private evidence",()=>{
 const w=initialWorld(),act=(operation,place)=>travelPetAction(w,{operation,place});
 assert.equal(travelPetAlbumView(w).count,0);assert.throws(()=>act("scene","pond"),/领养/);
 movePlayer(w,{x:43,y:31});act("adopt");assert.throws(()=>act("scene","pond"),/合法道路/);assert.throws(()=>act("scene","__proto__"),/未知/);
 movePlayer(w,{x:5,y:15});act("home");movePlayer(w,{x:12,y:16});assert.throws(()=>act("scene","pond"),/出游/);
 movePlayer(w,{x:5,y:15});act("follow");
 for(const [place,point] of Object.entries({pond:{x:12,y:16},park:{x:6,y:25},spring:{x:54,y:10},observatory:{x:32,y:28}})){
  movePlayer(w,point);act("scene",place);assert.throws(()=>act("scene",place),/已经登记/);
  const r=travelPetAlbumView(w).entries.find(e=>e.place===place).record;assert.ok(r);assert.equal(w.events.find(e=>e.id===r.eventId).evidenceIds[0],w.player.travelPet.adoptEventId);
 }
 const save=JSON.parse(JSON.stringify(w));save.events=[];assert.equal(travelPetAlbumView(save).count,4);assert.equal(w.player.coins,30);assert.deepEqual(w.player.inventory,{});assert.equal(w.player.travelPet.care,0);
});
test("starfinch scene service validates public race and independent private-and-public albums",async()=>{
 const {call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j;
 const pub=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const action=async(type,extra)=>{const r=await call("/api/action","owner",pub(a,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 await action("move",{x:43,y:31});await action("pet",{operation:"adopt"});await action("move",{x:12,y:16});
 const req=pub(a,"pet",{operation:"scene",place:"pond"});const race=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);assert.deepEqual(race.map(j=>j.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;const b=(await call("/api/state?world=public","guest")).j;
 assert.equal(travelPetAlbumView(a.world).count,1);assert.equal(travelPetAlbumView(b.world).count,0);assert.ok(!b.world.events.some(e=>e.eventType==="travelPetScene"));assert.ok(!b.world.visitors.some(v=>v.travelPet));
 let p=(await call("/api/state","owner")).j;const own=async(type,extra)=>{const r=await call("/api/action","owner",{type,revision:p.revision,...extra});assert.equal(r.status,200,JSON.stringify(r.j));p=r.j};
 await own("move",{x:43,y:31});await own("pet",{operation:"adopt"});await own("move",{x:6,y:25});await own("pet",{operation:"scene",place:"park"});
 assert.equal(travelPetAlbumView(p.world).entries.find(e=>e.place==="park").record.place,"park");assert.equal(travelPetAlbumView((await call("/api/state?world=public","owner")).j.world).entries.find(e=>e.place==="park").record,null);assert.equal(a.model.globalUsed,0);
});

test("global leisure signal distinguishes natural walking, actual arrival and completion, with explicit legal approach and chat",()=>{
 const w=initialWorld();assert.equal(hobbySignalView(w),null);
 for(let i=0;i<17;i++)advanceLife(w,1000+i*7000);
 let v=hobbySignalView(w);assert.equal(v.state,"walking");assert.equal(v.npc,"lan");assert.equal(v.arrivalId,null);assert.throws(()=>hobbySignalApproach(w,{npc:v.npc,arrivalId:87}),/已变化/);
 advanceLife(w,1000+17*7000);v=hobbySignalView(w);assert.equal(v.state,"arrived");assert.equal(v.arrivalId,87);assert.ok(v.steps>0);const before=structuredClone(w.hobbyTrip);
 assert.throws(()=>hobbySignalApproach(w,{npc:v.npc,arrivalId:v.arrivalId-1}),/已变化/);
 const path=hobbySignalApproach(w,{npc:v.npc,arrivalId:v.arrivalId,x:65,y:35});assert.equal(path.length,v.steps);assert.deepEqual(w.hobbyTrip,before);assert.equal(hobbySignalView(w).ready,true);
 hobbyCompanionAction(w,{npc:v.npc,arrivalId:v.arrivalId});assert.ok(hobbySignalView(w).recorded);assert.throws(()=>hobbySignalApproach(w,{npc:v.npc,arrivalId:v.arrivalId}),/已纪念/);
 advanceLife(w,1000+18*7000);assert.equal(hobbySignalView(w),null);assert.throws(()=>hobbySignalApproach(w,{npc:v.npc,arrivalId:v.arrivalId}),/已变化/);
});
test("real private and public leisure signal approach dispatch uses current shared arrival and preserves private chat",async()=>{
 const {db,call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j;await call("/api/state?world=public","guest");let p=(await call("/api/state","owner")).j;
 const seed=initialWorld();for(let i=0;i<18;i++)advanceLife(seed,1000+i*7000);const v=hobbySignalView(seed);assert.equal(v.state,"arrived");
 await db.prepare("UPDATE towns SET state_json=? WHERE user_id=?").bind(JSON.stringify(seed),"owner").run();
 const shared=structuredClone(seed);delete shared.player;delete shared.quest;for(const n of shared.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(shared)).run();
 p=(await call("/api/state","owner")).j;a=(await call("/api/state?world=public","owner")).j;
 const data={npc:v.npc,arrivalId:v.arrivalId},pub=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 let r=await call("/api/action","owner",{type:"hobbySignalApproach",revision:p.revision,...data});assert.equal(r.status,200,JSON.stringify(r.j));assert.ok(hobbySignalView(r.j.world).ready);
 assert.equal((await call("/api/action","owner",pub(a,"hobbySignalApproach",{...data,arrivalId:v.arrivalId-1}))).status,400);
 const race=await Promise.all([call("/api/action","owner",pub(a,"hobbySignalApproach",data)),call("/api/action","owner",pub(a,"hobbySignalApproach",data))]);assert.deepEqual(race.map(x=>x.status).sort(),[200,409]);a=(await call("/api/state?world=public","owner")).j;assert.ok(hobbySignalView(a.world).ready);
 r=await call("/api/action","owner",pub(a,"hobbyCompanion",data));assert.equal(r.status,200);assert.ok(hobbySignalView(r.j.world).recorded);
 const b=(await call("/api/state?world=public","guest")).j;assert.equal(hobbySignalView(b.world).recorded,false);assert.equal(b.model.globalUsed,0);
 const actual=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);assert.deepEqual(actual,shared);
});

test("public bench pose requires exact active seat coordinate and current world time",()=>{
 const p={x:15,y:17,benchId:"pond",benchStartId:1000000001,benchStartedAt:480,worldMinute:510};
 assert.equal(publicBenchPose(p),true);assert.equal(publicBenchPose({...p,x:16}),false);
 assert.equal(publicBenchPose({...p,worldMinute:479}),false);assert.equal(publicBenchPose({...p,benchStartId:0}),false);
 assert.equal(publicBenchPose({...p,benchId:"__proto__"}),false);assert.equal(visitorSeatedBench({x:15,y:17,seated:true}).id,"pond");
 assert.equal(visitorSeatedBench({x:15,y:17}),null);assert.equal(visitorSeatedBench({x:16,y:17,seated:true}),null);
});
test("two public travelers see current seat pose in fast presence, moving or finishing removes pose, no private receipts leak",async()=>{
 const {call,db}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const cmd=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,cmd(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 const presence=async uid=>(await call("/api/presence",uid)).j.visitors[0];
 a=await act("owner",a,"move",{x:15,y:17});a=await act("owner",a,"restBench",{operation:"start",bench:"pond"});
 assert.equal((await presence("guest")).seated,true);assert.deepEqual(Object.keys(await presence("guest")).sort(),["id","name","role","seated","style","x","y"]);
 b=await act("guest",b,"move",{x:15,y:17});b=await act("guest",b,"restBench",{operation:"start",bench:"pond"});
 assert.equal(visitorSeatedBench(await presence("owner")).id,"pond");assert.equal(visitorSeatedBench(await presence("guest")).id,"pond");
 assert.ok(!JSON.stringify(await presence("owner")).includes("benchStart"));assert.equal(restBenchView((await call("/api/state","owner")).j.world).count,0);
 assert.ok(!(await call("/api/state","owner")).j.world.visitors?.length);
 a=await act("owner",a,"movePath",{steps:[{x:16,y:17}]});assert.equal((await presence("guest")).seated,undefined);
 a=await act("owner",a,"move",{x:15,y:17});a=await act("owner",a,"restBench",{operation:"start",bench:"pond"});
 b=await act("guest",b,"ruleStep",{});a=(await call("/api/state?world=public","owner")).j;
 a=await act("owner",a,"restBench",{operation:"finish",bench:"pond",startId:restBenchCurrent(a.world).startId});
 assert.equal((await presence("guest")).seated,undefined);assert.equal(restBenchView(a.world).count,1);assert.equal(restBenchView((await call("/api/state?world=public","guest")).j.world).count,0);
 await db.prepare("UPDATE public_players SET active_at_ms=? WHERE user_id=?").bind(Date.now()-31000,"guest").run();assert.equal(await presence("owner"),undefined);
});

test("starfinch route uses exact legal scenic radius, compares open and home loop, and does not claim memories automatically",()=>{
 const w=initialWorld();assert.equal(travelPetRoutePlan(w),null);
 movePlayer(w,{x:43,y:28});travelPetAction(w,{operation:"adopt"});
 const snapshot=structuredClone(w),home=travelPetRoutePlan(w,true),open=travelPetRoutePlan(w,false);
 assert.deepEqual(w,snapshot);assert.equal(home.steps,104);assert.equal(open.steps,94);
 assert.equal(home.visits.at(-1).place,"cottage");assert.equal(home.visits.length,5);assert.equal(open.visits.length,4);
 let sum=0;for(const v of home.visits){
  const path=movePlayer(w,v.point);sum+=path.length;
  if(v.place==="cottage"){assert.equal(travelPetView(w).nearHome,true);assert.equal(travelPetView(w).following,true);continue}
  const before=travelPetAlbumView(w).count;assert.ok(travelPetAlbumView(w).entries.find(e=>e.place===v.place).available);assert.equal(travelPetAlbumView(w).count,before);
  travelPetAction(w,{operation:"scene",place:v.place});const next=travelPetRoutePlan(w,true);assert.ok(!next.visits.some(e=>e.place===v.place));
 }
 assert.equal(sum,home.steps);assert.equal(travelPetAlbumView(w).count,4);assert.equal(travelPetRoutePlan(w,true).steps,0);assert.equal(w.player.coins,30);
 travelPetAction(w,{operation:"home"});assert.equal(travelPetRoutePlan(w,true),null);
});
test("starfinch route replans from actual current place and only missing memories, without impossible or automatic steps",()=>{
 const w=initialWorld();movePlayer(w,{x:43,y:31});travelPetAction(w,{operation:"adopt"});
 movePlayer(w,{x:12,y:16});const next=travelPetRoutePlan(w,false);assert.equal(next.next.place,"pond");assert.equal(next.next.steps,0);
 travelPetAction(w,{operation:"scene",place:"pond"});const plan=travelPetRoutePlan(w,false);assert.equal(plan.visits.length,3);assert.ok(!plan.visits.some(v=>v.place==="pond"));
 let p=w.player;for(const step of plan.path){assert.equal(Math.abs(step.x-p.x)+Math.abs(step.y-p.y),1);assert.equal(pathTo(p,step)?.length,1);p=step}
 assert.equal(travelPetAlbumView(w).count,1);
});

test("two resident conversation camera uses true proximity, same live session and valid visual midpoint without mutation",()=>{
 const {conversationObservation:focus}=navigationFixture(),a={id:"a",name:"甲",x:9,y:10},b={id:"b",name:"乙",x:10,y:10},w={turn:3,npcs:[a,b],conversation:{id:"session-one",phase:"participating",expiresTurn:5,participants:[{id:"a"},{id:"b"}]}},pos={a:{x:304,y:336},b:{x:336,y:336}},copy=structuredClone(w);
 let f=focus(w,pos,"session-one");assert.equal(f.center.x,320);assert.equal(f.center.y,336);assert.deepEqual(Array.from(f.ids),["a","b"]);assert.deepEqual(w,copy);
 pos.b.x=999;f=focus(w,pos,"session-one");assert.equal(f.center.x,320);assert.equal(focus(w,pos,"different"),null);
 b.x=12;assert.equal(focus(w),null);b.x=10;
 w.conversation.phase="walkingOver";assert.equal(focus(w),null);w.conversation.phase="continuing";assert.ok(focus(w));
 w.turn=5;assert.equal(focus(w),null);w.turn=3;w.conversation.participants[1].id="player";assert.equal(focus(w),null);
});
test("camera reads a naturally started NPC conversation but does not carry focus into a subsequent session",()=>{
 const {conversationObservation:focus}=navigationFixture(),w=initialWorld();
 advanceLife(w,1000);const c=focus(w);assert.ok(c);const initial=structuredClone(w);assert.equal(c.ids.length,2);assert.deepEqual(w,initial);
 for(let i=1;i<12&&w.conversation?.id===c.id;i++)advanceLife(w,1000+i*7000);
 assert.equal(focus(w,{},c.id),null);assert.equal(w.player.x,12);assert.equal(w.player.y,12);
});

test("two planted plot status shows actual maturity, irrigation, capacity and legal return, not locked or empty fields",()=>{
 const w=initialWorld();assert.deepEqual(farmMapStatus(w),[]);
 movePlayer(w,{x:34,y:18});farmAction(w,{operation:"expand",plot:"second"});farmAction(w,{operation:"plant",plot:"first",item:"sunroot"});farmAction(w,{operation:"water",plot:"first",item:"sunroot"});farmAction(w,{operation:"plant",plot:"second",item:"starberry"});
 w.minute+=30;movePlayer(w,{x:12,y:12});let rows=farmMapStatus(w);assert.equal(rows.length,2);assert.equal(rows[0].plot,"first");assert.equal(rows[0].stage,"ready");assert.ok(rows[0].steps>0);assert.equal(rows[0].canHarvest,false);assert.equal(rows[1].remaining,60);assert.equal(rows[1].waterAvailable,true);
 movePlayer(w,rows[0].path.at(-1));rows=farmMapStatus(w);assert.ok(rows[0].canHarvest);w.player.inventory.sunroot=19;assert.equal(farmMapStatus(w)[0].canHarvest,false);delete w.player.inventory.sunroot;
 farmAction(w,{operation:"harvest",plot:"first",item:"sunroot"});rows=farmMapStatus(w);assert.equal(rows.length,1);assert.equal(rows[0].plot,"second");
 if(!rows[0].near)movePlayer(w,rows[0].path.at(-1));assert.ok(farmMapStatus(w)[0].canWater);farmAction(w,{operation:"water",plot:"second",item:"starberry"});
 assert.equal(farmMapStatus(w)[0].remaining,30);w.minute+=30;assert.ok(farmMapStatus(w)[0].canHarvest);farmAction(w,{operation:"harvest",plot:"second",item:"starberry"});assert.deepEqual(farmMapStatus(w),[]);
});
test("farm shortcut uses existing public plot actions and each visitor sees only their own status",async()=>{
 const {call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const cmd=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,cmd(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:34,y:18});a=await act("owner",a,"farm",{operation:"plant",plot:"first",item:"sunroot"});
 a=await act("owner",a,"farm",{operation:"water",plot:"first",item:"sunroot"});a=await act("owner",a,"move",{x:12,y:12});assert.equal(farmMapStatus(a.world).length,1);
 b=await act("guest",b,"ruleStep",{});a=(await call("/api/state?world=public","owner")).j;assert.equal(farmMapStatus(b.world).length,0);
 const row=farmMapStatus(a.world)[0];assert.equal(row.stage,"ready");a=await act("owner",a,"move",row.path.at(-1));assert.equal(farmMapStatus(a.world)[0].canHarvest,true);
 a=await act("owner",a,"farm",{operation:"harvest",plot:"first",item:"sunroot"});assert.equal(farmMapStatus(a.world).length,0);assert.equal(a.world.player.inventory.sunroot,2);assert.equal(b.world.player.inventory.sunroot,undefined);
 assert.deepEqual(farmMapStatus((await call("/api/state","owner")).j.world),[]);assert.equal(a.model.globalUsed,0);
});

test("study watering window distinguishes immediate sunroot deadline, ordinary missed harvest, valid watered and old evidence",()=>{
 const w=initialWorld();movePlayer(w,{x:34,y:18});assert.equal(farmStudyCropStatus(w),null);assert.equal(farmStudyCropStatus(w,"second"),null);
 farmAction(w,{operation:"plant",item:"sunroot"});assert.equal(farmStudyCropStatus(w).state,"urgent");assert.match(farmMapStatus(w)[0].study.text,/下一生活节拍/);
 const legacy=structuredClone(w);delete legacy.player.crop.plantEventId;assert.equal(farmStudyCropStatus(legacy).state,"legacy");
 movePlayer(w,{x:12,y:12});advanceLife(w,1000);assert.equal(farmStudyCropStatus(w).state,"missed");assert.match(farmMapStatus(w)[0].study.text,/仍可正常收获/);
 movePlayer(w,{x:34,y:18});assert.throws(()=>farmAction(w,{operation:"water",item:"sunroot"}),/超过30分钟/);advanceLife(w,8000);farmAction(w,{operation:"harvest",item:"sunroot"});assert.equal(farmStudyView(w).count,0);assert.equal(w.player.inventory.sunroot,2);
 farmAction(w,{operation:"plant",item:"sunroot"});farmAction(w,{operation:"water",item:"sunroot"});assert.equal(farmStudyCropStatus(w).state,"watered");
 const missing=structuredClone(w);delete missing.player.crop.waterEventId;assert.equal(farmStudyCropStatus(missing).state,"legacy");
 advanceLife(w,15000);farmAction(w,{operation:"harvest",item:"sunroot"});assert.equal(farmStudyView(w).count,1);
 farmAction(w,{operation:"plant",item:"sunroot"});assert.equal(farmStudyCropStatus(w),null);
});
test("one plot seven-coin compulsory farm guide and second plot status are independent, respect actual study evidence",()=>{
 const w=initialWorld();movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant",item:"sunroot"});farmAction(w,{operation:"water",item:"sunroot"});advanceLife(w,1000);farmAction(w,{operation:"harvest",item:"sunroot"});
 farmAction(w,{operation:"plant",item:"starberry"});assert.equal(farmStudyCropStatus(w).state,"pending");farmAction(w,{operation:"water",item:"starberry"});advanceLife(w,8000);advanceLife(w,15000);farmAction(w,{operation:"harvest",item:"starberry"});assert.equal(farmStudyView(w).count,2);assert.equal(w.player.coins,23);assert.equal(w.player.secondPlot,undefined);
 const q=initialWorld();movePlayer(q,{x:32,y:18});farmAction(q,{operation:"expand",plot:"second"});farmAction(q,{operation:"plant",plot:"second",item:"starberry"});assert.equal(farmStudyCropStatus(q,"second").state,"pending");advanceLife(q,1000);assert.equal(farmStudyCropStatus(q,"second").state,"urgent");advanceLife(q,8000);assert.equal(farmStudyCropStatus(q,"second").state,"missed");assert.equal(farmStudyCropStatus(q,"first"),null);
 const ready=JSON.parse(JSON.stringify(q));assert.deepEqual(farmStudyCropStatus(ready,"second"),farmStudyCropStatus(q,"second"));assert.equal(farmStudyCropStatus(initialWorld(),"second"),null);
});
test("public farm study reminder follows only current player's private planted evidence and world ticks",async()=>{
 const {call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const cmd=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,cmd(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:34,y:18});a=await act("owner",a,"farm",{operation:"plant",plot:"first",item:"sunroot"});assert.equal(farmMapStatus(a.world)[0].study.state,"urgent");
 b=await act("guest",b,"ruleStep",{});a=(await call("/api/state?world=public","owner")).j;
 assert.equal(farmMapStatus(a.world)[0].study.state,"missed");assert.equal(farmMapStatus(b.world).length,0);assert.equal(farmMapStatus((await call("/api/state","owner")).j.world).length,0);assert.equal(a.model.globalUsed,0);
});

test("resident meal scene uses only the actual current anonymous meal receipt",()=>{
 const w=initialWorld();let found;
 for(let i=0;i<144&&!found;i++){advanceLife(w,1000+i*7000);found=w.npcs.map(n=>residentMealVisual(w,n)).find(m=>m?.item==="honeyBread");}
 assert.ok(found);const n=w.npcs.find(n=>n.id===found.npcId),before=JSON.stringify(w),p={x:n.x*32+16,y:n.y*32+16};
 assert.deepEqual(residentMealVisual(w,n,p),found);assert.ok(found.gain>0);assert.equal(JSON.stringify(w),before);
 for(const visual of [{...p,x:p.x+2},{...p,pose:{moving:true}}])assert.equal(residentMealVisual(w,n,visual),null);
 assert.equal(residentMealVisual({...w,minute:w.minute+30},n),null);
 assert.equal(residentMealVisual({...w,events:[]},n),null);
 assert.equal(residentMealVisual(w,{...n,destination:"plaza"}),null);
 assert.equal(residentMealVisual(w,{...n,lastMeal:{...n.lastMeal,source:"travelMeal",pantry:false}}),null);
 assert.equal(residentMealVisual(w,{...n,x:n.x+1}),null);
 assert.equal(residentMealVisual(w,{...n,lastMeal:{...n.lastMeal,gained:0}}),null);
});
test("autonomous meal scene distinguishes home, pantry and direct traveler meal",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="lan"),places=vm.runInNewContext(readFileSync("src/map.js","utf8")+"\nMAP_CONFIG.places");
 function receipt(place,source,eventType,props={},mealProps={}){
  Object.assign(n,{x:places[place].x,y:places[place].y,location:place});delete n.destination;
  n.lastMeal={source,at:w.minute,eventId:999,gained:40,...mealProps};
  w.events=[{id:999,at:w.minute,placeId:place,eventType,npcId:n.id,satietyGained:40,...props}];
  return residentMealVisual(w,n);
 }
 assert.equal(receipt(n.home,"home","homeMeal").label,"家中简餐");
 assert.equal(receipt("bakery","neighborBread","neighborMeal",{itemId:"honeyBread"}).label,"面包坊公益餐");
 assert.equal(receipt("cafe","travelMeal","travelerMeal",{mealOrigin:"cafePantry",itemId:"mushroomSoup"},{pantry:true,itemId:"mushroomSoup"}).label,"爱心餐架 · 雨露菇汤");
 assert.equal(receipt("cafe","travelMeal","travelerMeal",{itemId:"honeyBread"},{itemId:"honeyBread"}),null);
 assert.equal(receipt("cafe","travelMeal","travelerMeal",{mealOrigin:"cafePantry",itemId:"starberry"},{pantry:true,itemId:"starberry"}),null);
});

test("night eel warm stew connects real crop, cast-time night fish, crafting and pantry receipt",()=>{
 const w=initialWorld(),craft=()=>economyAction(w,{operation:"craft",recipe:"nightEelStew"});
 movePlayer(w,{x:34,y:15});farmAction(w,{operation:"plant",item:"sunroot"});farmAction(w,{operation:"water"});
 advanceLife(w,1000);farmAction(w,{operation:"harvest"});
 assert.equal(w.player.inventory.sunroot,2);assert.equal(w.player.coins,27);
 movePlayer(w,{x:17,y:25});assert.throws(()=>fishAction(w,{operation:"cast",spot:"harbor",item:"stareel"}),/条件/);
 for(let i=1;i<22;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.minute,1140);fishAction(w,{operation:"cast",spot:"harbor",item:"stareel"});
 assert.throws(()=>fishAction(w,{operation:"reel",spot:"harbor"}),/咬钩/);
 for(let i=22;i<25;i++)advanceLife(w,1000+i*7000);
 fishAction(w,{operation:"reel",spot:"harbor"});
 assert.deepEqual(w.player.inventory,{sunroot:2,stareel:1});assert.throws(craft,/柜台/);
 movePlayer(w,{x:19,y:7});craft();assert.deepEqual(w.player.inventory,{sunroot:1,nightEelStew:1});assert.throws(craft,/缺少/);
 assert.equal(collectionView(w).entries.find(e=>e.id==="nightEelStew").count,1);assert.ok(collectionView(w).badges.find(b=>b.id==="nightEelCook").earned);
 cafePantryDonate(w,{day:0,item:"nightEelStew"});const r=cafePantryView(w).record;assert.equal(r.itemId,"nightEelStew");assert.equal(w.player.inventory.nightEelStew,undefined);
 const n=w.npcs.find(n=>n.id==="lan");Object.assign(n,{x:19,y:7,location:"cafe",action:"socialize",satiety:10,destination:null,recovery:null});delete n.lastTravelerMealDay;
 for(const other of w.npcs)if(other!==n)other.satiety=100;cafePantryTick(w);assert.equal(n.satiety,95);assert.equal(n.lastMeal.itemId,"nightEelStew");assert.match(ruleReply(w,n,"你饿吗").reply,/星夜鳗暖煲/);
 assert.equal(cafePantryView(w).stock,0);assert.deepEqual(w.events.find(e=>e.id===n.lastMeal.eventId).evidenceIds,[r.eventId]);assert.equal(residentMealVisual(w,n).gain,85);assert.ok(npcLedgerView(w).days[0].balanced);
 assert.equal(collectionView(w).entries.find(e=>e.id==="nightEelStew").count,1);
});
test("night eel stew public craft and share use CAS and independent backpacks",async()=>{
 const {db,call}=cadenceFixture(),ids=["owner","guest"],state=async id=>(await call("/api/state?world=public",id)).j;
 const body=(s,type,x)=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...x});
 for(const id of ids)await state(id);
 await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',19,'$.player.y',7,'$.player.inventory.stareel',1,'$.player.inventory.sunroot',1) WHERE user_id='owner'").bind().run();
 const a=await state("owner"),req=body(a,"economy",{operation:"craft",recipe:"nightEelStew"}),race=await Promise.all([call("/api/action","owner",req),call("/api/action","owner",req)]);
 assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);assert.deepEqual((await state("owner")).world.player.inventory,{nightEelStew:1});assert.equal((await state("guest")).world.player.inventory.nightEelStew,undefined);
 await db.prepare("UPDATE public_worlds SET state_json=json_set(state_json,'$.npcs[0].satiety',5) WHERE id=1").bind().run();
 for(const id of ids)await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',5,'$.player.y',7) WHERE user_id=?").bind(id).run();
 await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.inventory.honeyBread',1) WHERE user_id='guest'").bind().run();
 const states=await Promise.all(ids.map(state)),items=["nightEelStew","honeyBread"],results=await Promise.all(ids.map((id,i)=>call("/api/action",id,body(states[i],"shareMeal",{npc:"bai",item:items[i]}))));
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);const winner=results[0].status===200?0:1,loser=1-winner,views=await Promise.all(ids.map(state));assert.equal(views[winner].world.npcs[0].satiety,winner===0?90:45);assert.equal(views[winner].world.player.inventory[items[winner]],undefined);assert.equal(views[loser].world.player.inventory[items[loser]],1);assert.equal(views[winner].model.globalUsed,0);
});

test("actual reading meeting uses each real reader report, legal location and one personal receipt",()=>{
 const w=initialWorld(),a=()=>w.npcs.find(n=>n.id==="bai"),b=()=>w.npcs.find(n=>n.id==="cheng");
 assert.equal(libraryNewsDiscussionView(w,a()).note,null);assert.throws(()=>libraryNewsDiscussionAction(w,{npc:"bai",readEventId:999}),/读报/);
 for(let i=0;i<68;i++)advanceLife(w,1000+i*7000);
 const v=libraryNewsDiscussionView(w,a());assert.ok(v.available);assert.equal(v.near,false);assert.throws(()=>libraryNewsDiscussionAction(w,{npc:"bai",readEventId:v.note.eventId}),/3格/);
 movePlayer(w,{x:5,y:7});assert.ok(libraryNewsDiscussionView(w,a()).ready);assert.throws(()=>libraryNewsDiscussionAction(w,{npc:"bai",readEventId:999}),/读报/);
 libraryNewsDiscussionAction(w,{npc:"bai",readEventId:v.note.eventId});const r=libraryNewsDiscussionView(w,a()).record;assert.equal(r.gain,3);assert.equal(a().relationships.player,3);
 assert.deepEqual(w.events.at(-1).evidenceIds,[v.note.eventId,v.note.issueId,v.note.fact.eventId]);
 assert.equal(libraryNewsDiscussionView(w,b()).record,null);assert.throws(()=>libraryNewsDiscussionAction(w,{npc:"bai",readEventId:v.note.eventId}),/已记录/);
 const other=libraryNewsDiscussionView(w,b());assert.ok(other.ready);libraryNewsDiscussionAction(w,{npc:"cheng",readEventId:other.note.eventId});assert.equal(b().relationships.player,3);
 assert.notEqual(other.note.fact.eventId,v.note.fact.eventId);assert.match(ruleReply(w,a(),"镇报读书会").reply,/不是我亲眼目击/);assert.deepEqual(ruleReply(w,a(),"镇报读书会").evidenceIds,[r.eventId,r.readerEventId]);
 assert.equal(chatMemorySelection(w,a(),"镇报读书会").candidates[0].eventId,r.eventId);assert.equal(w.player.coins,30);
});
test("public reading meeting ties shared source to private CAS, private chats and independent affinity",async()=>{
 const {db,call}=cadenceFixture(),state=async id=>(await call("/api/state?world=public",id)).j;
 for(const id of ["owner","guest"])await state(id);
 const w=initialWorld();for(let i=0;i<68;i++)advanceLife(w,1000+i*7000);
 delete w.player;delete w.quest;for(const n of w.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=? WHERE id=1").bind(JSON.stringify(w)).run();
 for(const id of ["owner","guest"])await db.prepare("UPDATE public_players SET state_json=json_set(state_json,'$.player.x',5,'$.player.y',7) WHERE user_id=?").bind(id).run();
 let a=await state("owner"),n=a.world.npcs.find(n=>n.id==="bai"),v=libraryNewsDiscussionView(a.world,n);assert.ok(v.ready);
 const data={type:"libraryNewsDiscussion",world:"public",revision:a.revision,playerRevision:a.playerRevision,npc:"bai",readEventId:v.note.eventId};
 const race=await Promise.all([call("/api/action","owner",data),call("/api/action","owner",data)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
 a=await state("owner");n=a.world.npcs.find(n=>n.id==="bai");assert.equal(n.relationships.player,3);const r=libraryNewsDiscussionView(a.world,n).record;assert.ok(r.eventId>=1000000000);assert.equal(n.chat.length,2);
 const b=await state("guest"),other=b.world.npcs.find(n=>n.id==="bai");assert.equal(libraryNewsDiscussionView(b.world,other).record,null);assert.equal(other.relationships.player,0);assert.equal(other.chat.length,0);assert.equal(b.model.globalUsed,0);
});
test("browser-shared library discussion predicate works without server PLACES alias",()=>{
 const w=initialWorld();for(let i=0;i<68;i++)advanceLife(w,1000+i*7000);movePlayer(w,{x:5,y:7});
 const ctx=vm.createContext({});vm.runInContext(["map","items","climate","relationships","profession","diary","npc-market","navigation"].map(x=>readFileSync("src/"+x+".js","utf8")).join("\n")+"\nthis.reading=libraryNewsDiscussionView",ctx);
 assert.equal(ctx.reading(w,w.npcs.find(n=>n.id==="bai")).ready,true);assert.equal(ctx.reading(w,w.npcs.find(n=>n.id==="cheng")).ready,true);
});

test("anonymous public cooperative signals require live nearby partner and expire conservatively",()=>{
 const w=initialWorld(),now=1000000,id="10000000-0000-0000-0000-000000000001",token="20000000-0000-0000-0000-000000000002",visitor={id:"remote-"+id,name:"private-notice",x:12,y:17};
 w.scenicPairRecord={day:0,placeId:"pond",waitingId:id,token,expiresAt:now+60000};
 const live=()=>publicCoopSignals(w,[visitor],now),rows=live();assert.deepEqual(rows,[{kind:"scenic",placeId:"pond",remainingMs:60000}]);assert.ok(!JSON.stringify(rows).includes(id));assert.ok(!JSON.stringify(rows).includes(token));
 assert.deepEqual(publicCoopSignals(w,[],now),[]);assert.deepEqual(publicCoopSignals(w,[{...visitor,x:5,y:7}],now),[]);assert.deepEqual(publicCoopSignals(w,[visitor],now+60000),[]);
 const nav=navigationFixture(),data={coopSignals:rows,sentAt:now,receivedAt:now+500};
 assert.equal(nav.currentCoopSignals(data,now+2500)[0].remaining,58);assert.equal(nav.currentCoopSignals(data,now+6000).length,0);assert.equal(nav.currentCoopSignals({...data,coopSignals:[{kind:"scenic",placeId:"bogus",remainingMs:60000}]},now+500).length,0);
 w.scenicPairRecord.completedIds=[id,token];assert.deepEqual(live(),[]);
 w.travelerBoardRecord={token,starId:id,moonId:null,moves:[],startedAt:w.minute,expiresAt:now+60000};
 assert.deepEqual(publicCoopSignals(w,[{...visitor,x:12,y:10}],now),[{kind:"board",placeId:"plaza",remainingMs:60000}]);
 const species="rosewing",point=butterflyAt(species,w.minute);assert.ok(point);
 w.butterflyPairPending={id:species,day:0,waitingId:id,token,expiresAt:now+60000};
 assert.deepEqual(publicCoopSignals(w,[{...visitor,x:point.x,y:point.y}],now),[{kind:"butterfly",placeId:"flowerSlope",speciesId:species,remainingMs:60000}]);
 w.minute=720;assert.deepEqual(publicCoopSignals(w,[{...visitor,x:point.x,y:point.y}],now),[]);
});
test("presence publishes only other's real scenic waiting signal, clears departure, cancel and confirmation",async()=>{
 const {call}=cadenceFixture(),state=async id=>(await call("/api/state?world=public",id)).j;
 const body=(s,type,x)=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...x});
 let a=await state("owner"),b=await state("guest");
 a=(await call("/api/action","owner",body(a,"move",{x:12,y:17}))).j;
 const start=await call("/api/action","owner",body(a,"scenicPair",{operation:"start",day:a.world.scenicPair.day}));assert.equal(start.status,200);a=start.j;
 const presence=async id=>{const p=await call("/api/presence",id);assert.equal(p.status,200,JSON.stringify(p.j));return p.j.coopSignals};
 assert.deepEqual(await presence("owner"),[]);let signals=await presence("guest");assert.equal(signals[0].kind,"scenic");assert.equal(signals[0].placeId,"pond");assert.deepEqual(Object.keys(signals[0]).sort(),["kind","placeId","remainingMs"]);assert.ok(signals[0].remainingMs>0);
 a=(await call("/api/action","owner",body(a,"move",{x:5,y:7}))).j;assert.deepEqual(await presence("guest"),[]);
 a=(await call("/api/action","owner",body(a,"move",{x:12,y:17}))).j;assert.equal((await presence("guest"))[0].kind,"scenic");
 a=(await call("/api/action","owner",body(a,"scenicPair",{operation:"cancel",day:a.world.scenicPair.day,token:a.world.scenicPair.token}))).j;assert.deepEqual(await presence("guest"),[]);
 a=(await call("/api/action","owner",body(a,"scenicPair",{operation:"start",day:a.world.scenicPair.day}))).j;
 b=await state("guest");b=(await call("/api/action","guest",body(b,"move",{x:12,y:17}))).j;
 const confirm=await call("/api/action","guest",body(b,"scenicPair",{operation:"confirm",day:b.world.scenicPair.day,token:b.world.scenicPair.token}));assert.equal(confirm.status,200);assert.deepEqual(await presence("guest"),[]);assert.deepEqual(await presence("owner"),[]);
});

test("orchard weather sign yields actual qualified weather notes and retained evidence",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="qing");assert.throws(()=>orchardWeatherOpenAction(w,{operation:"open"}),/3个/);
 movePlayer(w,{x:36,y:18});orchardWeatherOpenAction(w,{operation:"open"});assert.throws(()=>orchardWeatherOpenAction(w,{operation:"open"}),/已经/);assert.equal(orchardWeatherView(w).count,0);
 let events=[];
 for(let i=0;i<48*28;i++){const last=w.seq;advanceLife(w,1000+i*7000);events.push(...w.events.filter(e=>e.id>last&&e.eventType==="residentOrchardWeather"));}
 const rows=orchardWeatherHistory(w);assert.equal(rows.length,4);assert.equal(events.length,4);assert.equal(new Set(rows.map(r=>r.weather)).size,4);assert.ok(rows.every(r=>r.workAt<=r.at-30&&r.workId<r.eventId));assert.equal(orchardWeatherHistory(JSON.parse(JSON.stringify(w))).length,4);
 assert.deepEqual(ruleReply(w,n,"果园气象笔记").evidenceIds,rows.map(r=>r.eventId));assert.equal(chatMemorySelection(w,n,"果园气象笔记").candidates.length,4);assert.equal(w.player.coins,30);
});
test("orchard weather sharing is real reciprocal hearing, never firsthand observation",()=>{
 const w=initialWorld();movePlayer(w,{x:36,y:18});orchardWeatherOpenAction(w,{operation:"open"});
 for(let i=0;i<8;i++)advanceLife(w,1000+i*7000);
 assert.equal(orchardWeatherShares(w).length,0);assert.ok(w.conversation?.orchardWeatherShare);
 assert.equal(w.conversation.orchardWeatherShare.noteId,25);
 advanceLife(w,1000+8*7000);
 const [r]=orchardWeatherShares(w);assert.equal(r.eventId,51);assert.equal(r.listenerId,"lan");assert.equal(r.weather,"clear");assert.equal(r.noteId,25);
 const q=w.npcs.find(n=>n.id==="qing"),lan=w.npcs.find(n=>n.id==="lan"),mi=w.npcs.find(n=>n.id==="mi");
 assert.match(ruleReply(w,lan,"果园气象分享").reply,/听闻，不是我亲眼见过/);assert.deepEqual(ruleReply(w,lan,"果园气象分享").evidenceIds,[51]);assert.deepEqual(ruleReply(w,mi,"果园气象分享").evidenceIds,[]);assert.deepEqual(ruleReply(w,q,"果园气象分享").evidenceIds,[51]);assert.deepEqual(ruleReply(w,lan,"果园气象笔记").evidenceIds,[]);
 assert.deepEqual(chatMemorySelection(w,lan,"果园气象分享").candidates.map(r=>r.eventId),[51]);
 const bad=structuredClone(w);bad.orchardWeatherShares[0].listenerId="mi";assert.equal(orchardWeatherShares(bad).length,0);
 const rotated=structuredClone(w);rotated.events=[];assert.deepEqual(orchardWeatherShares(rotated),[r]);assert.equal(orchardWeatherShares(initialWorld()).length,0);
 const ctx=vm.createContext({});vm.runInContext(["map","items","climate","relationships","profession","diary","npc-market","navigation"].map(x=>readFileSync("src/"+x+".js","utf8")).join("\n")+"\nthis.view=orchardWeatherView",ctx);assert.equal(ctx.view(w).shares[0].eventId,51);
});
test("orchard weather needs a real continuous post-work interval and opt-in",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="qing");
 assert.equal(orchardWeatherAt(w,n),null);movePlayer(w,{x:36,y:18});orchardWeatherOpenAction(w,{operation:"open"});
 let before;for(let i=0;i<40&&!before;i++){advanceLife(w,1000+i*7000);before=orchardWeatherAt(w,n);}
 assert.ok(before);const at=w.minute,copy=structuredClone(w);copy.minute+=30;copy.npcs.find(n=>n.id==="qing").destination="bakery";orchardWeatherTick(copy,before,at);assert.equal(orchardWeatherHistory(copy).length,0);
 const short=structuredClone(w);short.minute+=15;orchardWeatherTick(short,before,at);assert.equal(orchardWeatherHistory(short).length,0);
 const ctx=vm.createContext({});vm.runInContext(["map","items","climate","relationships","profession","diary","npc-market","navigation"].map(x=>readFileSync("src/"+x+".js","utf8")).join("\n")+"\nthis.view=orchardWeatherView",ctx);assert.equal(ctx.view(w).active.workId,before.workId);
});
test("public orchard weather opening is world-scoped CAS and does not open personal save",async()=>{
 const {call}=cadenceFixture(),state=async id=>(await call("/api/state?world=public",id)).j,body=(s,type,x)=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...x});
 let a=await state("owner");await state("guest");a=(await call("/api/action","owner",body(a,"move",{x:36,y:18}))).j;
 const data=body(a,"orchardWeatherOpen",{operation:"open"}),rs=await Promise.all([call("/api/action","owner",data),call("/api/action","owner",data)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 assert.equal(orchardWeatherView((await state("guest")).world).opened,true);assert.equal(orchardWeatherView((await call("/api/state","owner")).j.world).opened,false);assert.equal((await state("guest")).model.globalUsed,0);
});

test("commemorative mail replies require actual read receipt, stationary sender and legal arrival, preserve personal evidence",()=>{
 const w=initialWorld(),id="welcome-post",letter=()=>mailView(w).letters.find(l=>l.id===id),v=()=>mailReplyOpportunity(w,letter()),reply=()=>townMailAction(w,{id,operation:"reply"});
 assert.equal(v(),null);assert.throws(reply,/先阅读/);movePlayer(w,{x:43,y:16});townMailAction(w,{id,operation:"collect"});assert.throws(reply,/先阅读/);townMailAction(w,{id,operation:"read"});assert.throws(reply,/休息/);
 for(let i=0;i<3;i++)advanceLife(w,i*7000);assert.ok(v().target);assert.throws(reply,/走到/);const n=w.npcs.find(n=>n.id==="post");const before={...n},coins=w.player.coins,read=letter().record.readEventId;movePlayer(w,v().target);assert.equal(v().ready,true);
 const oldAction=n.action;n.action="walk";assert.throws(reply,/行走/);n.action=oldAction;
 assert.match(reply(),/好感 \+2/);const record=v().record;assert.equal(record.readEventId,read);assert.deepEqual([record.x,record.y],[n.x,n.y]);assert.equal(n.relationships.player,2);assert.equal(n.action,before.action);assert.equal(n.destination,before.destination);assert.equal(w.player.coins,coins);assert.throws(reply,/已经/);
 assert.equal(n.chat.at(-1).evidenceIds[0],record.eventId);assert.equal(ruleReply(w,n,"你记得我的回信吗").evidenceIds[0],record.eventId);
 for(let i=0;i<120;i++)advanceLife(w,100000+i*7000);assert.equal(mailReplyOpportunity(JSON.parse(JSON.stringify(w)),letter()).record.eventId,record.eventId);assert.equal(ruleReply(w,n,"你记得我的回信吗").evidenceIds[0],record.eventId);
});
test("public and private actual mail reply dispatch, personal CAS and no guest or shared memory leakage",async()=>{
 const {db,call}=cadenceFixture();
 const state=async(uid,mode)=>(await call("/api/state?world="+mode,uid)).j;
 const body=(s,mode,type,extra={})=>({type,world:mode,revision:s.revision,playerRevision:s.playerRevision,...extra});
 async function act(uid,s,mode,type,extra={}){const r=await call("/api/action",uid,body(s,mode,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j}
 for(const mode of ["public","private"]){
  let a=await state("owner",mode);const id="welcome-post",get=()=>mailView(a.world).letters.find(l=>l.id===id);
  a=await act("owner",a,mode,"move",{x:43,y:16});a=await act("owner",a,mode,"mail",{id,operation:"collect"});a=await act("owner",a,mode,"mail",{id,operation:"read"});
  for(let i=0;i<3;i++){if(mode==="public")await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();a=await act("owner",a,mode,"ruleStep")}
  const v=mailReplyOpportunity(a.world,get());assert.ok(v.target);a=await act("owner",a,mode,"move",v.target);
  const payload=body(a,mode,"mail",{id,operation:"reply"}),results=await Promise.all([call("/api/action","owner",payload),call("/api/action","owner",payload)]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);a=await state("owner",mode);assert.equal(get().record.reply.affinityGained,2);assert.equal(a.model.globalUsed,0);
  const guest=await state("guest",mode);assert.equal(mailView(guest.world).letters[0].record,null);assert.ok(!guest.world.events.some(e=>e.eventType==="townMailReplied"));assert.equal(guest.world.npcs.find(n=>n.id==="post").relationships.player,0);assert.ok(!guest.world.npcs.find(n=>n.id==="post").chat.length);
 }
});

test("public fishing pose requires a real active cast, valid game time and actual legal proximity",()=>{
 const w=initialWorld();movePlayer(w,{x:12,y:16});assert.equal(ownFishingPose(w),null);fishAction(w,{operation:"cast",spot:"pond",item:"silverfish"});
 const line=w.player.fishing,p={x:w.player.x,y:w.player.y,worldMinute:w.minute,fishSpot:line.spot,fishItem:line.item,fishStartedAt:line.startedAt,fishReadyAt:line.readyAt};
 assert.equal(ownFishingPose(w),"pond");assert.equal(publicFishingPose(p),"pond");assert.equal(visitorFishingSpot({x:p.x,y:p.y,fishingSpot:"pond"}),"pond");
 assert.equal(publicFishingPose({...p,worldMinute:p.fishStartedAt-1}),null);assert.equal(publicFishingPose({...p,fishReadyAt:p.fishStartedAt+300}),null);assert.equal(publicFishingPose({...p,fishSpot:"__proto__"}),null);assert.equal(publicFishingPose({...p,x:12,y:12}),null);assert.equal(visitorFishingSpot({x:12,y:12,fishingSpot:"pond"}),null);
 movePlayer(w,{x:12,y:12});assert.equal(ownFishingPose(w),null);assert.notEqual(fishingView(w).stage,"idle");movePlayer(w,{x:12,y:16});assert.equal(ownFishingPose(w),"pond");fishAction(w,{operation:"cancel"});assert.equal(ownFishingPose(w),null);
});
test("two public travelers can independently fish together, presence exposes spot only and departure/reel/cancel/expiry clears",async()=>{
 const {call,db}=cadenceFixture(),get=async uid=>(await call("/api/state?world=public",uid)).j;
 let a=await get("owner"),b=await get("guest");
 const act=async(uid,s,type,extra={})=>{const r=await call("/api/action",uid,{type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 const presence=async uid=>(await call("/api/presence",uid)).j.visitors[0];
 a=await act("owner",a,"move",{x:12,y:16});a=await act("owner",a,"fish",{operation:"cast",spot:"pond",item:"silverfish"});
 assert.equal((await presence("guest")).fishingSpot,"pond");assert.deepEqual(Object.keys(await presence("guest")).sort(),["fishingSpot","id","name","role","style","x","y"]);
 b=await act("guest",b,"move",{x:12,y:17});b=await act("guest",b,"fish",{operation:"cast",spot:"pond",item:"silverfish"});assert.equal((await presence("owner")).fishingSpot,"pond");
 a=await act("owner",a,"move",{x:12,y:12});assert.equal((await presence("guest")).fishingSpot,undefined);assert.equal(fishingView(a.world).stage,"waiting");
 a=await act("owner",a,"move",{x:12,y:16});assert.equal((await presence("guest")).fishingSpot,"pond");
 b=await act("guest",b,"ruleStep");a=await get("owner");a=await act("owner",a,"fish",{operation:"reel",spot:"pond"});assert.equal((await presence("guest")).fishingSpot,undefined);assert.equal(a.world.player.inventory.silverfish,1);assert.equal(b.world.player.inventory.silverfish||0,0);
 b=await act("guest",b,"fish",{operation:"cancel"});assert.equal((await presence("owner")).fishingSpot,undefined);assert.equal(b.world.player.inventory.silverfish||0,0);
 b=await act("guest",b,"fish",{operation:"cast",spot:"pond",item:"silverfish"});await db.prepare("UPDATE public_players SET active_at_ms=? WHERE user_id=?").bind(Date.now()-31000,"guest").run();assert.equal(await presence("owner"),undefined);
 const privateWorld=(await call("/api/state","owner")).j.world;assert.equal(ownFishingPose(privateWorld),null);assert.equal(privateWorld.player.inventory.silverfish||0,0);assert.equal(a.model.globalUsed,0);
});

test("natural workshop follow-up requires actual first use and a later real two-resident conversation, no fabricated backfill",()=>{
 const w=initialWorld(),v=()=>workshopFollowupView(w),open=()=>workshopFollowupOpenAction(w,{operation:"open"});
 assert.throws(open,/实际走到/);movePlayer(w,v().path.at(-1));open();assert.throws(open,/已经/);
 let before=0;for(let i=0;i<48*28;i++){
  advanceLife(w,i*7000);const rows=workshopFollowupHistory(w);
  if(rows.length>before){const r=rows.at(-1),e=w.events.find(x=>x.id===r.eventId),repair=workshopRepairHistory(w).find(x=>x.npcId===r.npcId);assert.ok(e&&e.dialogue.length>=2);assert.equal(e.dialogue[0].id,r.npcId);assert.equal(e.dialogue[1].id,"shi");assert.equal(r.useId,repair.use.eventId);assert.ok(r.openedAt>=repair.use.at);assert.equal(r.handoffId,repair.handoff.eventId);before=rows.length}
 }
 assert.deepEqual(v().rows.map(r=>r.npcId),["hui","post","mi"]);assert.deepEqual(v().rows.map(r=>r.eventId),[285,1244,2284]);assert.equal(w.player.coins,30);
 assert.deepEqual(workshopFollowupHistory(JSON.parse(JSON.stringify(w))),v().rows);
 assert.deepEqual(ruleReply(w,w.npcs.find(n=>n.id==="shi"),"工具回访").evidenceIds,v().rows.map(r=>r.eventId));assert.deepEqual(ruleReply(w,w.npcs.find(n=>n.id==="hui"),"工具回访").evidenceIds,[285]);assert.deepEqual(ruleReply(w,w.npcs.find(n=>n.id==="qing"),"工具回访").evidenceIds,[]);
 const bad=structuredClone(w);bad.workshopFollowups[0].useId=999;assert.equal(workshopFollowupHistory(bad).length,2);delete bad.workshopFollowupOpenedAt;assert.deepEqual(workshopFollowupHistory(bad),[]);
});
test("workshop follow-up opening requires current location and public world CAS, no personal save leak",async()=>{
 const {call}=cadenceFixture(),get=async(uid,mode)=>(await call("/api/state?world="+mode,uid)).j;
 for(const mode of ["public","private"]){
  let a=await get("owner",mode),body=(type,extra={})=>({type,world:mode,revision:a.revision,playerRevision:a.playerRevision,...extra});
  assert.equal((await call("/api/action","owner",body("workshopFollowupOpen",{operation:"open"}))).status,400);
  const pos=workshopFollowupView(a.world).path.at(-1);a=(await call("/api/action","owner",body("move",pos))).j;
  const payload=body("workshopFollowupOpen",{operation:"open"}),res=await Promise.all([call("/api/action","owner",payload),call("/api/action","owner",payload)]);
  assert.deepEqual(res.map(x=>x.status).sort(),[200,409]);a=await get("owner",mode);assert.equal(workshopFollowupView(a.world).opened,true);assert.equal(workshopFollowupView((await get("guest",mode)).world).opened,mode==="public");assert.equal(a.model.globalUsed,0);
 }
});

test("home aquarium craft, actual fish escrow, full-bag protection and reversible display",()=>{
 const w=initialWorld(),v=()=>homeAquariumView(w),act=(operation,extra={})=>houseAction(w,{operation,...extra});
 assert.throws(()=>act("tankStock",{item:"silverfish"}),/先摆放/);
 movePlayer(w,{x:6,y:27});gatherAction(w,{node:"wood"});movePlayer(w,{x:19,y:27});gatherAction(w,{node:"stone"});
 movePlayer(w,{x:36,y:8});act("craft",{item:"homeAquarium"});assert.equal(v().owned,true);assert.equal(w.player.coins,30);assert.equal(w.player.inventory.fallenwood,undefined);
 movePlayer(w,{x:12,y:16});fishAction(w,{operation:"cast",spot:"pond",item:"silverfish"});advanceLife(w,1000);fishAction(w,{operation:"reel",spot:"pond"});assert.equal(w.player.inventory.silverfish,1);
 movePlayer(w,{x:5,y:15});act("place",{item:"homeAquarium",x:1,y:1});assert.equal(v().placed,true);const before=collectionView(w);
 assert.throws(()=>act("tankStock",{item:"moonbass"}),/背包没有/);assert.throws(()=>act("tankStock",{item:"silverfish",quantity:2}),/数量/);
 act("tankStock",{item:"silverfish"});assert.equal(v().fish.item,"silverfish");assert.equal(w.player.inventory.silverfish,undefined);assert.equal(v().fish.eventId,w.seq);assert.equal(collectionView(w).discovered,before.discovered);assert.equal(collectionView(w).entries.find(e=>e.id==="silverfish").count,before.entries.find(e=>e.id==="silverfish").count);assert.equal(aquariumView(w).count,0);assert.equal(fishTourView(w).count,0);
 assert.throws(()=>act("remove",{x:1,y:1}),/先取回/);assert.throws(()=>act("tankStock",{item:"silverfish"}),/已有/);assert.throws(()=>act("tankWithdraw",{item:"moonbass"}),/没有/);
 w.player.inventory.silverfish=20;assert.throws(()=>act("tankWithdraw",{item:"silverfish"}),/空间不足/);assert.equal(v().fish.item,"silverfish");
 w.player.inventory.silverfish=0;w.events=[];assert.equal(homeAquariumView(JSON.parse(JSON.stringify(w))).fish.item,"silverfish");act("tankWithdraw",{item:"silverfish"});assert.equal(v().fish,null);assert.equal(w.player.inventory.silverfish,1);assert.deepEqual(collectionView(w),before);
 act("remove",{x:1,y:1});assert.equal(v().placed,false);assert.equal(houseView(w).available.homeAquarium,1);
});
test("public home aquarium fish ownership is private and CAS prevents duplicate transfers",async()=>{
 const {call,db}=cadenceFixture(),state=async(uid,mode="public")=>(await call("/api/state?world="+mode,uid)).j;let a=await state("owner"),b=await state("guest");
 const body=(type,extra={})=>({type,world:"public",revision:a.revision,playerRevision:a.playerRevision,...extra});
 const act=async(type,extra={})=>{const r=await call("/api/action","owner",body(type,extra));assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 for(const [node,x,y] of [["wood",6,27],["stone",19,27]]){await act("move",{x,y});await act("gather",{node})}
 await act("move",{x:36,y:8});await act("house",{operation:"craft",item:"homeAquarium"});await act("move",{x:12,y:16});await act("fish",{operation:"cast",spot:"pond",item:"silverfish"});await act("ruleStep");await act("fish",{operation:"reel",spot:"pond"});await act("move",{x:5,y:15});await act("house",{operation:"place",item:"homeAquarium",x:1,y:1});
 const payload=body("house",{operation:"tankStock",item:"silverfish"}),rs=await Promise.all([call("/api/action","owner",payload),call("/api/action","owner",payload)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
 a=await state("owner");b=await state("guest");assert.equal(homeAquariumView(a.world).fish.item,"silverfish");assert.equal(homeAquariumView(b.world).fish,null);assert.equal(homeAquariumView(await state("owner","private").then(x=>x.world)).owned,false);assert.equal(a.world.player.inventory.silverfish,undefined);assert.ok(!b.world.events.some(e=>e.eventType==="homeAquariumStocked"));assert.equal(aquariumView(a.world).count,0);
 await act("house",{operation:"tankWithdraw",item:"silverfish"});assert.equal(a.world.player.inventory.silverfish,1);assert.equal(homeAquariumView(a.world).fish,null);assert.equal(a.model.globalUsed,0);
 const shared=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);assert.ok(!shared.events.some(e=>e.eventType?.startsWith("homeAquarium")));
});

test("resident actual footsteps are bounded continuous engine traces, never inferred from plans or old saves",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="bai");
 assert.deepEqual(residentRecentTrail(w,n),{rows:[],steps:0,minutes:0});
 for(let i=0;i<12;i++){
  const before={x:n.x,y:n.y};advanceLife(w,i*7000);const v=residentRecentTrail(w,n),r=v.rows.at(-1);
  assert.equal(r.at,w.minute);assert.deepEqual(r.points[0],before);assert.deepEqual(r.points.at(-1),{x:n.x,y:n.y});
  assert.ok(r.points.length<=6);for(let j=1;j<r.points.length;j++){assert.equal(pathTo(r.points[j-1],r.points[j]).length,1)}
  assert.equal(v.minutes,Math.min(i+1,6)*30);assert.equal(v.steps,v.rows.reduce((a,r)=>a+r.points.length-1,0));assert.ok(v.rows.length<=6);
 }
 const saved=JSON.parse(JSON.stringify(w)),s=saved.npcs.find(n=>n.id==="bai");
 assert.deepEqual(residentRecentTrail(saved,s),residentRecentTrail(w,n));
 s.recentFootsteps.at(-1).points.at(-1).x=999;assert.deepEqual(residentRecentTrail(saved,s),{rows:[],steps:0,minutes:0});
 delete s.recentFootsteps;assert.deepEqual(residentRecentTrail(saved,s),{rows:[],steps:0,minutes:0});
});
test("public NPC trail is shared, private trail is independently paced and never includes travelers",async()=>{
 const {call,db}=cadenceFixture(),state=async(uid,world)=>(await call("/api/state?world="+world,uid)).j;
 let a=await state("owner","public"),b=await state("guest","public");const find=s=>s.world.npcs.find(n=>n.id==="bai");
 const act=async(s,uid,world,type,extra={})=>{const r=await call("/api/action",uid,{world,type,revision:s.revision,playerRevision:s.playerRevision,...extra});assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 assert.equal(residentRecentTrail(a.world,find(a)).minutes,0);a=await act(a,"owner","public","move",{x:14,y:12});assert.equal(residentRecentTrail(a.world,find(a)).minutes,0);
 a=await act(a,"owner","public","ruleStep");b=await state("guest","public");assert.deepEqual(residentRecentTrail(a.world,find(a)),residentRecentTrail(b.world,find(b)));assert.equal(residentRecentTrail(a.world,find(a)).steps,5);
 assert.equal(a.world.player.recentFootsteps,undefined);assert.equal(b.world.player.recentFootsteps,undefined);assert.ok(!b.world.visitors.some(v=>v.recentFootsteps));
 let p=await state("owner","private");assert.equal(residentRecentTrail(p.world,find(p)).minutes,0);p=await act(p,"owner","private","ruleStep");p=await act(p,"owner","private","ruleStep");assert.equal(residentRecentTrail(p.world,find(p)).minutes,60);assert.equal(residentRecentTrail((await state("guest","public")).world,find(b)).minutes,30);assert.equal(a.model.globalUsed,0);
});

test("passport multi-stop plan computes exact legal route and waits for explicit actual landmark stamps",()=>{
 const w=initialWorld(),ids=["library","harbor","orchard","spring"],before=structuredClone(w),p=passportRoutePlan(w,ids);
 assert.deepEqual(w,before);assert.equal(p.steps,81);assert.deepEqual(p.visits.map(r=>r.place),ids);assert.deepEqual(p.visits.map(r=>r.steps),[9,33,55,81]);
 let prev=w.player;for(const point of p.path){assert.equal(pathTo(prev,point).length,1);prev=point}
 let plan=p,total=0;for(const id of ids){
  assert.equal(plan.next.place,id);const route=movePlayer(w,plan.next.point);total+=route.length;assert.equal(landmarkNear(w.player,id),true);
  assert.equal(explorationView(w).history.some(r=>r.id===id),false);assert.equal(passportRoutePlan(w,ids).remaining,plan.remaining);
  explorationAction(w,{place:id});plan=passportRoutePlan(w,ids);
 }
 assert.equal(total,81);assert.equal(plan.completed,4);assert.equal(plan.steps,0);assert.equal(plan.next,null);assert.equal(w.player.coins,30);
 assert.equal(passportRoutePlan(w,["library","library"]),null);assert.equal(passportRoutePlan(w,["__proto__"]),null);assert.equal(passportRoutePlan(w,["library","harbor","orchard","spring","garden"]),null);
 assert.equal(passportRoutePlan(w,[]).steps,0);assert.equal(multiLandmarkRoute({x:-1,y:-1},["library"]),null);
});
test("passport route chooses current legal interaction radius and reacts to actual saved stamps, not other player's progress",async()=>{
 const {call}=cadenceFixture(),state=async(uid,world)=>(await call("/api/state?world="+world,uid)).j;let a=await state("owner","public"),b=await state("guest","public");
 const ids=["plaza","library","garden"],plan=()=>passportRoutePlan(a.world,ids);
 assert.equal(plan().next.steps,0);assert.equal(plan().next.place,"plaza");assert.equal(plan().completed,0);
 const act=async(type,extra)=>{const r=await call("/api/action","owner",{world:"public",revision:a.revision,playerRevision:a.playerRevision,type,...extra});assert.equal(r.status,200,JSON.stringify(r.j));a=r.j};
 await act("explore",{place:plan().next.place});assert.equal(plan().completed,1);let next=plan().next;await act("move",next.point);assert.equal(plan().completed,1);assert.equal(plan().next.steps,0);await act("explore",{place:plan().next.place});assert.equal(plan().completed,2);
 b=await state("guest","public");assert.equal(passportRoutePlan(b.world,ids).completed,0);assert.equal(passportRoutePlan((await state("owner","private")).world,ids).completed,0);assert.equal(a.model.globalUsed,0);
});

test("live light puzzle map projection and waiting signals synchronize without identities or tokens",async()=>{
 const {call}=cadenceFixture(),state=async id=>(await call("/api/state?world=public",id)).j,presence=async id=>{const r=await call("/api/presence",id);assert.equal(r.status,200);return r.j};
 const send=async(id,s,operation,extra={})=>{const r=await call("/api/action",id,{world:"public",type:"lightPuzzle",revision:s.revision,playerRevision:s.playerRevision,operation,token:s.world.lightPuzzle.token,ply:s.world.lightPuzzle.ply,...extra});assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 let a=await state("owner"),b=await state("guest");assert.equal((await presence("guest")).lightPuzzleMap.phase,"empty");
 a=await send("owner",a,"start");let p=await presence("guest");assert.deepEqual(p.coopSignals.map(r=>r.kind),["light-puzzle"]);assert.equal(p.lightPuzzleMap.phase,"waiting");assert.deepEqual(Object.keys(p.lightPuzzleMap).sort(),["cells","phase","ply","remainingMs","result"]);assert.ok(!JSON.stringify(p.lightPuzzleMap).includes(a.world.lightPuzzle.token));assert.deepEqual((await presence("owner")).coopSignals,[]);
 let nav=navigationFixture(),now=1000000,snap={...p,sentAt:now,receivedAt:now};assert.equal(nav.currentLightPuzzleMap(snap,now).label,"合阵 · 等候合作 3/9");assert.equal(nav.currentCoopSignals(snap,now)[0].label,"星灯合阵");assert.equal(nav.currentLightPuzzleMap(snap,now+6000),null);assert.equal(nav.currentCoopSignals(snap,now+6000).length,0);assert.equal(nav.currentLightPuzzleMap({...snap,lightPuzzleMap:{...p.lightPuzzleMap,remainingMs:10}},now+11),null);
 b=await state("guest");b=await send("guest",b,"join");p=await presence("owner");assert.deepEqual(p.coopSignals,[]);assert.equal(p.lightPuzzleMap.phase,"playing");
 a=await state("owner");a=await send("owner",a,"flip",{cell:0});p=await presence("guest");assert.equal(p.lightPuzzleMap.ply,1);assert.deepEqual(p.lightPuzzleMap.cells,a.world.lightPuzzle.cells);assert.equal(nav.currentLightPuzzleMap({...snap,lightPuzzleMap:p.lightPuzzleMap},now).label,"合阵 · 合作中 4/9");
 b=await state("guest");b=await send("guest",b,"cancel");assert.equal((await presence("owner")).lightPuzzleMap.phase,"empty");
});

test("footfall heat distinguishes distinct actual NPC arrivals from repeated steps, old and player traces",()=>{
 const w=initialWorld();assert.equal(residentFootfall(w).steps,0);const n=w.npcs[0],m=w.npcs[1];w.minute=600;
 const row=(at,...xs)=>({at,points:xs.map(x=>({x,y:10}))});Object.assign(n,{x:12,y:10,recentFootsteps:[row(540,11,12),row(570,12,11,12),row(600,12)]});
 Object.assign(m,{x:12,y:10,recentFootsteps:[row(600,11,12)]});w.player.recentFootsteps=[row(600,11,12)];w.visitors=[{id:"visitor",x:12,y:10,recentFootsteps:[row(600,11,12)]}];
 const before=structuredClone(w),all=residentFootfall(w,90),one=residentFootfall(w,30);
 assert.equal(all.steps,4);assert.equal(all.movers,2);assert.equal(all.observedMinutes,90);assert.equal(all.observedResidents,2);assert.deepEqual(all.points[0],{x:12,y:10,steps:3,ids:[n.id,m.id].sort(),count:2});assert.equal(all.points[1].steps,1);assert.equal(one.steps,1);assert.equal(one.points[0].count,1);assert.deepEqual(w,before);
 n.recentFootsteps[2].points[0].x=999;assert.equal(residentFootfall(w,90).steps,1);
 const ctx=vm.createContext({});vm.runInContext(["map","items","climate","relationships","profession"].map(x=>readFileSync("src/"+x+".js","utf8")).join("\n")+"\nthis.heat=residentFootfall",ctx);assert.equal(ctx.heat(w,90).steps,1);
});
test("footfall heat is a bounded read-only union of natural motion, excludes idle and tracks requested window",()=>{
 const w=initialWorld();for(let i=0;i<8;i++)advanceLife(w,1000+i*7000);
 const full=residentFootfall(w),short=residentFootfall(w,30);
 assert.equal(full.steps,w.npcs.reduce((s,n)=>s+residentRecentTrail(w,n).steps,0));assert.equal(full.observedMinutes,180);assert.ok(full.points.every(p=>p.count<=p.steps&&p.ids.length===p.count&&pathTo(p,p)?.length===0));assert.ok(full.points.reduce((s,p)=>s+p.steps,0)===full.steps);assert.ok(short.steps<=full.steps);assert.equal(short.observedMinutes,30);
});

test("private portrait souvenir requires real idle resident landmark proximity and captures persistent pose",()=>{
 const w=initialWorld(),n=w.npcs.find(n=>n.id==="bai");assert.throws(()=>residentPortraitAction(w,{id:"bai",place:"plaza",minute:w.minute}),/不在/);
 for(let i=0;i<2;i++)advanceLife(w,1000+i*7000);
 assert.equal(residentPortraitAt(w,n).place,"plaza");movePlayer(w,{x:5,y:7});assert.throws(()=>residentPortraitAction(w,{id:"bai",place:"plaza",minute:w.minute}),/3个/);
 movePlayer(w,{x:12,y:12});assert.equal(residentPortraitView(w).entries.find(r=>r.id==="bai").ready,true);const before=structuredClone(n);residentPortraitAction(w,{id:"bai",place:"plaza",minute:w.minute});assert.deepEqual(n,before);
 const [r]=residentPortraitHistory(w);assert.equal(r.id,"bai");assert.equal(r.at,540);assert.equal(r.place,"plaza");assert.equal(w.player.coins,30);assert.equal(residentPortraitView(w).count,1);assert.throws(()=>residentPortraitAction(w,{id:"bai",place:"plaza",minute:w.minute}),/已收录/);
 const saved=structuredClone(w);saved.events=[];assert.deepEqual(residentPortraitHistory(saved),[r]);saved.player.residentPortraits[0].playerX=0;assert.equal(residentPortraitHistory(saved).length,0);
 const ctx=vm.createContext({});vm.runInContext(["map","items","climate","relationships","profession"].map(x=>readFileSync("src/"+x+".js","utf8")).join("\n")+"\nthis.portrait=residentPortraitView",ctx);assert.equal(ctx.portrait(w).count,1);
});
test("public portrait CAS isolates player records, uses true shared clock and permits independent souvenirs",async()=>{
 const {call,db}=cadenceFixture(),state=async(id,world="public")=>(await call("/api/state?world="+world,id)).j;
 const act=(id,s,type,extra={})=>call("/api/action",id,{world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner"),b=await state("guest");a=(await act("owner",a,"ruleStep")).j;await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();a=(await act("owner",a,"ruleStep")).j;assert.equal(residentPortraitAt(a.world,a.world.npcs.find(n=>n.id==="bai")).place,"plaza");
 const body={id:"bai",place:"plaza",minute:a.world.minute};
 const race=await Promise.all([act("owner",a,"residentPortrait",body),act("owner",a,"residentPortrait",body)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
 a=await state("owner");b=await state("guest");assert.equal(residentPortraitHistory(a.world).length,1);assert.equal(residentPortraitHistory(b.world).length,0);assert.equal(residentPortraitHistory((await state("owner","private")).world).length,0);assert.ok(!b.world.events.some(e=>e.eventType==="residentPortraitTaken"));const br=await act("guest",b,"residentPortrait",body);assert.equal(br.status,200,JSON.stringify(br.j));assert.equal(residentPortraitHistory(br.j.world).length,1);assert.equal(br.j.model.globalUsed,0);
});

test("all ten default residents naturally offer a portrait opportunity during first game day",()=>{
 const w=initialWorld(),seen=new Set();for(let i=0;i<48;i++){advanceLife(w,1000+i*7000);for(const n of w.npcs){const r=residentPortraitAt(w,n);if(r)seen.add(r.id)}}
 assert.equal(seen.size,10);assert.equal(residentPortraitHistory(w).length,0);assert.equal(w.player.coins,30);
});

test("optional library co-reading has six genuine post-work idle intervals on distinct days with reciprocal shelf evidence",()=>{
 const w=initialWorld();assert.throws(()=>libraryBookClubOpenAction(w,{operation:"open"}),/3个/);movePlayer(w,{x:5,y:7});libraryBookClubOpenAction(w,{operation:"open"});assert.throws(()=>libraryBookClubOpenAction(w,{operation:"open"}),/已开放/);
 for(let i=0;i<48*7;i++)advanceLife(w,1000+i*7000);
 const v=libraryBookClubView(w);assert.equal(v.count,6);assert.equal(v.pairs,3);assert.equal(new Set(v.rows.map(r=>r.readerId+"|"+Math.floor(r.at/1440))).size,6);
 for(const r of v.rows){assert.ok(r.workAt<=r.at-30&&r.workId<r.eventId);const n=w.npcs.find(n=>n.id===r.readerId);assert.ok(n.memory.some(m=>m.eventId===r.eventId&&m.type==="residentClubBookRead"));if(r.priorId)assert.ok(v.rows.some(p=>p.eventId===r.priorId&&p.bookId===r.bookId&&p.readerId!==r.readerId&&p.at<=r.at-30));}
 assert.equal(v.rows.filter(r=>r.priorId!==null).length,3);assert.equal(w.player.coins,30);
 assert.equal(v.discussed,3);assert.deepEqual(v.discussions.map(r=>[r.bookId,r.baiId,r.chengId,r.eventId]),[["forest-pages",96,78,223],["water-pages",186,217,241],["post-pages",456,351,511]]);
 for(const d of v.discussions){assert.equal(d.placeId,"library");assert.ok(v.rows.filter(r=>r.bookId===d.bookId).every(r=>r.at<=d.openedAt&&r.eventId<d.eventId));}
 assert.deepEqual(ruleReply(w,w.npcs.find(n=>n.id==="bai"),"共读交流").evidenceIds,[223,241,511]);assert.deepEqual(ruleReply(w,w.npcs.find(n=>n.id==="qing"),"共读交流").evidenceIds,[]);
 const invalid=structuredClone(w);invalid.libraryBookDiscussions[0].baiId=78;assert.equal(libraryBookDiscussionHistory(invalid).length,2);invalid.libraryBookDiscussions[1].openedAt=1800;assert.equal(libraryBookDiscussionHistory(invalid).length,1);
 const retained=structuredClone(w);retained.events=[];assert.deepEqual(libraryBookDiscussionHistory(retained),v.discussions);

 const saved=structuredClone(w);saved.events=[];assert.deepEqual(libraryBookClubHistory(saved),v.rows);assert.deepEqual(ruleReply(w,w.npcs.find(n=>n.id==="bai"),"共读书架").evidenceIds,v.rows.filter(r=>r.readerId==="bai").map(r=>r.eventId));
 const ctx=vm.createContext({});vm.runInContext(["map","items","climate","relationships","profession"].map(x=>readFileSync("src/"+x+".js","utf8")).join("\n")+"\nthis.club=libraryBookClubView",ctx);assert.equal(ctx.club(w).pairs,3);assert.equal(ctx.club(w).discussed,3);
});
test("shared co-reading board opens once via authoritative revision, private save remains unopened",async()=>{
 const {call}=cadenceFixture(),state=async(id,world="public")=>(await call("/api/state?world="+world,id)).j;
 const act=(id,s,type,extra={})=>call("/api/action",id,{world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner"),b=await state("guest");assert.notEqual((await act("owner",a,"libraryBookClubOpen",{operation:"open"})).status,200);a=(await act("owner",a,"move",{x:5,y:7})).j;
 const rs=await Promise.all([act("owner",a,"libraryBookClubOpen",{operation:"open"}),act("owner",a,"libraryBookClubOpen",{operation:"open"})]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);b=await state("guest");assert.equal(libraryBookClubView(b.world).opened,true);assert.equal(libraryBookClubView((await state("owner","private")).world).opened,false);assert.equal(b.model.globalUsed,0);
});

test("five bridge stamps require actual fully crossed banks across accepted moves and keyboard segments",()=>{
 const w=initialWorld();movePlayer(w,{x:12,y:23});assert.deepEqual(bridgeWalkHistory(w),[]);bridgeWalkOpenAction(w,{operation:"open"});
 movePlayer(w,{x:12,y:22});assert.equal(bridgeWalkView(w).count,0);assert.equal(bridgeWalkView(w).pending.side,"south");movePlayerPath(w,{steps:[{x:12,y:23}]});assert.equal(bridgeWalkView(w).pending,null);assert.equal(bridgeWalkView(w).count,0);
 movePlayerPath(w,{steps:[{x:12,y:22},{x:13,y:22}]});assert.equal(bridgeWalkView(w).pending.side,"south");movePlayerPath(w,{steps:[{x:13,y:21},{x:13,y:20}]});assert.equal(bridgeWalkView(w).count,1);assert.equal(bridgeWalkHistory(w)[0].direction,"north");assert.equal(bridgeWalkHistory(w)[0].fromX,12);assert.equal(bridgeWalkHistory(w)[0].toX,13);
 movePlayer(w,{x:13,y:23});assert.equal(bridgeWalkHistory(w).length,1);
 for(const i of [1,2,3,4]){let r=bridgeWalkView(w).entries[i];movePlayer(w,r.entry);r=bridgeWalkView(w).entries[i];assert.equal(r.ready,true);movePlayer(w,r.exit);}
 assert.equal(bridgeWalkView(w).count,5);assert.equal(w.player.coins,30);assert.ok(!w.player.footsteps);
 const saved=structuredClone(w);saved.events=[];assert.deepEqual(bridgeWalkHistory(saved),bridgeWalkHistory(w));saved.player.bridgeWalkStamps[0].toX=1;assert.equal(bridgeWalkHistory(saved).length,4);
 const ctx=vm.createContext({});vm.runInContext(["map","items","climate"].map(x=>readFileSync("src/"+x+".js","utf8")).join("\n")+"\nthis.bridge=bridgeWalkView",ctx);assert.equal(ctx.bridge(w).count,5);
});
test("shared bridge movement receipts are private and race-safe; partial crossings persist, no invented midbridge start",async()=>{
 const {call}=cadenceFixture(),state=async(id,world="public")=>(await call("/api/state?world="+world,id)).j;
 const act=(id,s,type,extra={})=>call("/api/action",id,{world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner"),b=await state("guest");a=(await act("owner",a,"move",{x:12,y:21})).j;a=(await act("owner",a,"bridgeWalkOpen",{operation:"open"})).j;
 a=(await act("owner",a,"move",{x:12,y:23})).j;assert.equal(bridgeWalkView(a.world).count,0);a=(await act("owner",a,"movePath",{steps:[{x:12,y:22},{x:12,y:21}]})).j;
 a=await state("owner");assert.equal(bridgeWalkView(a.world).pending.side,"south");
 const payload={steps:[{x:12,y:20}]},race=await Promise.all([act("owner",a,"movePath",payload),act("owner",a,"movePath",payload)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
 a=await state("owner");b=await state("guest");assert.equal(bridgeWalkView(a.world).count,1);assert.equal(bridgeWalkView(b.world).count,0);assert.equal(bridgeWalkView((await state("owner","private")).world).opened,false);assert.ok(!b.world.events.some(e=>e.eventType==="bridgeWalkCrossed"));assert.equal(a.model.globalUsed,0);
});

test("one actual crop dries into one private seed packet and plants without spending coins; growth and harvest preserved",()=>{
 const w=initialWorld();movePlayer(w,{x:34,y:18});farmAction(w,{operation:"plant",item:"starberry"});farmAction(w,{operation:"water",item:"starberry"});for(let i=0;i<2;i++)advanceLife(w,i*7000);
 farmAction(w,{operation:"harvest",item:"starberry"});assert.equal(w.player.inventory.starberry,2);assert.equal(w.player.coins,26);
 movePlayer(w,{x:12,y:12});assert.throws(()=>farmAction(w,{operation:"seedDryStart",item:"starberry"}),/3个/);movePlayer(w,{x:34,y:18});farmAction(w,{operation:"seedDryStart",item:"starberry"});assert.equal(w.player.inventory.starberry,1);assert.equal(farmSeedStock(w).starberry,0);assert.equal(farmSeedDrying(w).remaining,30);
 assert.throws(()=>farmAction(w,{operation:"seedDryStart",item:"starberry"}),/已有/);assert.throws(()=>farmAction(w,{operation:"seedDryCollect",item:"starberry"}),/尚未/);assert.throws(()=>farmAction(w,{operation:"plantSaved",item:"starberry"}),/没有/);
 advanceLife(w,14000);assert.equal(farmSeedView(w).canCollect,true);const saved=structuredClone(w);saved.events=[];assert.equal(farmSeedView(saved).canCollect,true);
 farmAction(w,{operation:"seedDryCollect",item:"starberry"});assert.equal(farmSeedStock(w).starberry,1);assert.equal(farmSeedDrying(w),null);assert.equal(w.player.coins,26);
 farmAction(w,{operation:"plantSaved",item:"starberry"});assert.equal(w.player.coins,26);assert.equal(farmSeedStock(w).starberry,0);assert.equal(cropView(w).remaining,90);farmAction(w,{operation:"water",item:"starberry"});for(let i=0;i<2;i++)advanceLife(w,21000+i*7000);farmAction(w,{operation:"harvest",item:"starberry"});assert.equal(w.player.inventory.starberry,3);
 const ctx=vm.createContext({});vm.runInContext(["map","items","climate"].map(x=>readFileSync("src/"+x+".js","utf8")).join("\n")+"\nthis.seed=farmSeedView",ctx);assert.equal(ctx.seed(w).entries.find(x=>x.id==="starberry").held,3);
});
test("public drying collection and seed planting are isolated and compare-and-swap safe",async()=>{
 const {call,db}=cadenceFixture(),state=async(id,world="public")=>(await call("/api/state?world="+world,id)).j;
 const act=(id,s,type,extra={})=>call("/api/action",id,{world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});const farm=(id,s,operation,item="sunroot")=>act(id,s,"farm",{operation,item});
 let a=await state("owner"),b=await state("guest");a=(await act("owner",a,"move",{x:34,y:18})).j;a=(await farm("owner",a,"plant")).j;a=(await farm("owner",a,"water")).j;
 a=(await act("owner",a,"ruleStep")).j;a=(await farm("owner",a,"harvest")).j;
 a=(await farm("owner",a,"seedDryStart")).j;await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();a=(await act("owner",a,"ruleStep")).j;
 const race=await Promise.all([farm("owner",a,"seedDryCollect"),farm("owner",a,"seedDryCollect")]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);a=await state("owner");b=await state("guest");assert.equal(farmSeedStock(a.world).sunroot,1);assert.equal(farmSeedStock(b.world).sunroot,0);assert.equal(farmSeedStock((await state("owner","private")).world).sunroot,0);
 const plant=await farm("owner",a,"plantSaved");assert.equal(plant.status,200,JSON.stringify(plant.j));assert.equal(plant.j.world.player.coins,27);assert.equal(farmSeedStock(plant.j.world).sunroot,0);assert.equal(plant.j.model.globalUsed,0);assert.ok(!b.world.events.some(e=>e.eventType==="farmSeedCollected"));
});

test("seed drying caps stock, blocks locked crops, and one collected seed can plant at zero coins",()=>{
 const w=initialWorld();movePlayer(w,{x:34,y:18});w.player.inventory={starberry:1,windflower:1,sunroot:1};w.player.savedSeeds={starberry:3,sunroot:1};
 assert.throws(()=>farmAction(w,{operation:"seedDryStart",item:"starberry"}),/已满/);assert.throws(()=>farmAction(w,{operation:"seedDryStart",item:"windflower"}),/尚未解锁/);assert.throws(()=>farmAction(w,{operation:"seedDryStart",item:"sunroot",quantity:2}),/无效/);
 w.player.coins=0;farmAction(w,{operation:"plantSaved",item:"sunroot"});assert.equal(w.player.coins,0);assert.equal(farmSeedStock(w).sunroot,0);assert.throws(()=>farmAction(w,{operation:"plantSaved",item:"starberry",plot:"second"}),/开垦/);assert.equal(w.player.inventory.starberry,1);
});

test("co-reading discussion waits for actual conversation closure and validates both reader lines",()=>{
 const w=initialWorld();movePlayer(w,{x:5,y:7});libraryBookClubOpenAction(w,{operation:"open"});
 for(let i=0;i<65;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.minute,2430);assert.equal(w.conversation?.libraryBookDiscussion?.bookId,"forest-pages");assert.equal(libraryBookDiscussionHistory(w).length,0);
 const bad=structuredClone(w);bad.conversation.dialogue[0].text="未实际阅读的虚假交流";
 for(let i=65;i<67;i++){advanceLife(w,1000+i*7000);advanceLife(bad,1000+i*7000)}
 assert.equal(libraryBookDiscussionHistory(bad).length,0);const [r]=libraryBookDiscussionHistory(w);assert.equal(r.eventId,223);
 const e=w.events.find(e=>e.id===r.eventId);assert.ok(e.dialogue[0].text.includes("风铃林间小册"));assert.equal(e.dialogue[1].id,"cheng");assert.deepEqual(e.libraryBookDiscussion,{bookId:"forest-pages",baiId:96,chengId:78});
 assert.ok(w.npcs.filter(n=>["bai","cheng"].includes(n.id)).every(n=>n.memory.some(m=>m.eventId===r.eventId)));
 const corrupted=structuredClone(w);corrupted.events.find(e=>e.id===r.eventId).dialogue[0].text="错误的书";assert.equal(libraryBookDiscussionHistory(corrupted).length,0);
});

test("streetlamp night patrol requires three physical inspections and a same-night workshop report spanning midnight",()=>{
 const w=initialWorld();assert.equal(lampPatrolNight(w.minute),null);assert.throws(()=>lampPatrolAction(w,{operation:"check",id:"plaza",night:0}),/19:00/);
 for(let i=0;i<22;i++)advanceLife(w,1000+i*7000);assert.equal(w.minute,1140);assert.equal(lampPatrolNight(w.minute),0);
 assert.throws(()=>lampPatrolAction(w,{operation:"check",id:"plaza",night:0}),/1个/);movePlayer(w,{x:14,y:13});lampPatrolAction(w,{operation:"check",id:"plaza",night:0});
 assert.throws(()=>lampPatrolAction(w,{operation:"check",id:"plaza",night:0}),/已经检查/);assert.throws(()=>lampPatrolAction(w,{operation:"report",night:0}),/三处/);
 movePlayer(w,{x:28,y:20});lampPatrolAction(w,{operation:"check",id:"bridge",night:0});for(let i=22;i<32;i++)advanceLife(w,1000+i*7000);assert.equal(w.minute,1440);assert.equal(lampPatrolView(w).count,2);
 movePlayer(w,{x:43,y:31});lampPatrolAction(w,{operation:"check",id:"meadow",night:0});assert.throws(()=>lampPatrolAction(w,{operation:"report",night:0}),/工坊/);
 movePlayer(w,{x:36,y:8});lampPatrolAction(w,{operation:"report",night:0});const [r]=lampPatrolReports(w);assert.equal(r.checks.length,3);assert.equal(r.night,0);assert.equal(r.at,1440);assert.equal(w.player.coins,30);assert.equal(lampPatrolView(w).complete.eventId,r.eventId);assert.throws(()=>lampPatrolAction(w,{operation:"report",night:0}),/已经|已登记/);
 const rotated=structuredClone(w);rotated.events=[];assert.deepEqual(lampPatrolReports(rotated),[r]);rotated.player.lampPatrolReports[0].checks[0].playerX=1;assert.equal(lampPatrolReports(rotated).length,0);
 const ctx=vm.createContext({});vm.runInContext(["map","items","climate"].map(x=>readFileSync("src/"+x+".js","utf8")).join("\n")+"\nthis.patrol=lampPatrolView",ctx);assert.equal(ctx.patrol(w).complete.eventId,r.eventId);
 for(let i=32;i<41;i++)advanceLife(w,1000+i*7000);assert.equal(w.minute,1710);assert.equal(lampPatrolView(w).night,null);assert.equal(lampPatrolView(w).count,0);assert.equal(lampPatrolReports(w).length,1);assert.equal(lampPatrolNight(2580),1);
});
test("expired incomplete lamp patrol cannot carry into dawn or another night, and public receipts are isolated and CAS safe",async()=>{
 const {db,call}=cadenceFixture(),state=async(id,world="public")=>(await call("/api/state?world="+world,id)).j;
 const act=(id,s,type,extra={})=>call("/api/action",id,{world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner");await state("guest");const seed=initialWorld();for(let i=0;i<22;i++)advanceLife(seed,1000+i*7000);delete seed.player;delete seed.quest;for(const n of seed.npcs){delete n.relationships.player;n.chat=[]}
 await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(seed)).run();
 a=await state("owner");a=(await act("owner",a,"move",{x:14,y:13})).j;const payload={operation:"check",id:"plaza",night:0};
 const race=await Promise.all([act("owner",a,"lampPatrol",payload),act("owner",a,"lampPatrol",payload)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
 a=await state("owner");const b=await state("guest");assert.equal(lampPatrolView(a.world).count,1);assert.equal(lampPatrolView(b.world).count,0);assert.ok(!b.world.events.some(e=>e.eventType==="lampPatrolChecked"));assert.equal(lampPatrolView((await state("owner","private")).world).count,0);assert.equal(a.model.globalUsed,0);
 const raw=structuredClone(a.world);raw.minute=1710;assert.equal(lampPatrolView(raw).count,0);assert.throws(()=>lampPatrolAction(raw,payload),/19:00/);raw.minute=2580;assert.equal(lampPatrolView(raw).count,0);assert.throws(()=>lampPatrolAction(raw,payload),/19:00/);
});

test("nearby traveler projection uses bounded legal steps, fresh public presence only, and no hidden identities",()=>{
 const me={x:10,y:20,publicId:"self"},visitors=[{id:"remote-self",name:"自己",x:10,y:20},{id:"remote-bridge",name:"桥北",x:11,y:20,privateId:"never"},{id:"remote-across",name:"隔河",x:10,y:23},{id:"remote-same",name:"同格",x:10,y:20},{id:"remote-bridge",name:"重复",x:10,y:20},{id:"invalid",name:"无效",x:10,y:20},{id:"remote-blocked",name:"水里",x:10,y:21}];
 assert.deepEqual(nearbyVisitorView(me,visitors).map(v=>[v.id,v.distance]),[["remote-same",0],["remote-bridge",1]]);
 const snapshot={visitors,receivedAt:10000};assert.deepEqual(freshNearbyVisitors(me,snapshot,15000,"public"),nearbyVisitorView(me,visitors));assert.deepEqual(freshNearbyVisitors(me,snapshot,15001,"public"),[]);assert.deepEqual(freshNearbyVisitors(me,snapshot,9999,"public"),[]);assert.deepEqual(freshNearbyVisitors(me,snapshot,10000,"private"),[]);assert.deepEqual(freshNearbyVisitors(me,snapshot,10000,"public",true),[]);
 assert.ok(!JSON.stringify(nearbyVisitorView(me,visitors)).includes("never"));
 assert.deepEqual(nearbyVisitorView({x:11,y:20},[{id:"remote-peer",name:"桥南",x:11,y:23}]).map(v=>v.distance),[3]);
 const ctx=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8")+"\nthis.fresh=freshNearbyVisitors",ctx);assert.deepEqual(JSON.parse(JSON.stringify(ctx.fresh(me,snapshot,15000,"public"))),nearbyVisitorView(me,visitors));
});
test("targeted public waving rejects three Manhattan steps across an impassable river, accepts real bridge path and expires online peer",async()=>{
 const {db,call}=cadenceFixture(),state=async id=>(await call("/api/state?world=public",id)).j;const move=async(id,s,x,y)=>(await call("/api/action",id,{world:"public",type:"move",revision:s.revision,playerRevision:s.playerRevision,x,y})).j;
 let a=await state("owner"),b=await state("guest");a=await move("owner",a,10,20);b=await move("guest",b,10,23);const target="remote-"+b.world.player.publicId;
 assert.equal((await call("/api/public-chat","owner",{type:"wave",target})).status,400);assert.equal((await call("/api/public-chat","owner")).j.messages.length,0);
 a=await move("owner",a,11,20);b=await move("guest",b,11,23);const wave=await call("/api/public-chat","owner",{type:"wave",target});assert.equal(wave.status,200);assert.equal(wave.j.messages.length,1);assert.equal(wave.j.emotes[0].emote,"wave");assert.equal((await call("/api/presence","guest")).j.emotes[0].senderId,"remote-"+a.world.player.publicId);
 await db.prepare("UPDATE public_players SET active_at_ms=? WHERE user_id=?").bind(Date.now()-31000,"guest").run();assert.equal((await call("/api/public-chat","owner",{type:"wave",target})).status,400);assert.equal((await state("owner")).model.globalUsed,0);
 assert.equal((await call("/api/state","owner")).j.world.events.some(e=>e.text?.includes("挥了挥手")),false);
});

test("resident cooperative lamps solve by two real idle ticks, cancel after departure, retain exact separate records",()=>{
 const w=initialWorld();movePlayer(w,{x:36,y:8});assert.throws(()=>residentLampOpenAction(w,{operation:"open"}),/3个/);
 movePlayer(w,{x:12,y:10});residentLampOpenAction(w,{operation:"open"});assert.throws(()=>residentLampOpenAction(w,{operation:"open"}),/已开放/);
 for(let i=0;i<98;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.minute,3420);assert.equal(residentLampActive(w).startId,277);assert.equal(residentLampHistory(w).length,0);
 advanceLife(w,1000+98*7000);assert.equal(residentLampActive(w),null);assert.equal(residentLampHistory(w).length,0);assert.ok(w.events.some(e=>e.eventType==="residentLampGameCancelled"&&e.evidenceIds[0]===277));
 for(let i=99;i<120;i++)advanceLife(w,1000+i*7000);
 assert.equal(w.minute,4080);const active=residentLampActive(w);assert.equal(active.startId,377);assert.equal(active.moves.length,2);assert.equal(residentLampHistory(w).length,0);
 const bad=structuredClone(w);bad.residentLampGame.positions[0].x=1;assert.equal(residentLampActive(bad),null);
 advanceLife(w,1000+120*7000);const [r]=residentLampHistory(w);assert.equal(r.eventId,384);assert.deepEqual(r.ids,["bai","cheng"]);assert.deepEqual(r.moves,[0,4,6,8]);assert.equal(lightPuzzleReplay(r.day,r.moves).result,"solved");
 assert.ok(w.npcs.filter(n=>r.ids.includes(n.id)).every(n=>n.memory.some(m=>m.eventId===r.eventId)));assert.deepEqual(ruleReply(w,w.npcs.find(n=>n.id==="bai"),"居民合阵").evidenceIds,[384]);assert.equal(w.player.coins,30);
 const rotated=structuredClone(w);rotated.events=[];assert.deepEqual(residentLampHistory(rotated),[r]);const corrupted=structuredClone(w);corrupted.events.find(e=>e.id===r.eventId).moves=[0,0,0,0];assert.equal(residentLampHistory(corrupted).length,0);
 for(let i=121;i<48*7;i++)advanceLife(w,1000+i*7000);assert.deepEqual(residentLampHistory(w).map(r=>r.eventId),[939,799,384]);assert.equal(residentLampView(initialWorld()).opened,false);
 const ctx=vm.createContext({});vm.runInContext(["map","items","climate","profession"].map(x=>readFileSync("src/"+x+".js","utf8")).join("\n")+"\nthis.board=residentLampView",ctx);assert.equal(ctx.board(w).history.length,3);
 for(let d=0;d<7;d++){const a=residentLampNextMoves(d,[]),b=residentLampNextMoves(d,a);assert.equal(a.length,2);assert.equal(b.length,2);assert.equal(lightPuzzleReplay(d,[...a,...b]).result,"solved")}
});
test("resident independent puzzle opens once via shared revision, not on player board or private town",async()=>{
 const {call}=cadenceFixture(),state=async(id,world="public")=>(await call("/api/state?world="+world,id)).j,act=(id,s,type,extra={})=>call("/api/action",id,{world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner");await state("guest");a=(await act("owner",a,"move",{x:12,y:10})).j;
 const r=await Promise.all([act("owner",a,"residentLampOpen",{operation:"open"}),act("owner",a,"residentLampOpen",{operation:"open"})]);assert.deepEqual(r.map(x=>x.status).sort(),[200,409]);const b=await state("guest");assert.equal(residentLampView(b.world).opened,true);assert.equal(residentLampView((await state("owner","private")).world).opened,false);assert.equal(b.world.lightPuzzle.phase,"empty");assert.equal(b.model.globalUsed,0);
});

test("home photo wall displays only existing portrait evidence, replaces and removes without consuming originals",()=>{
 const w=initialWorld();assert.equal(homePortraitWallView(w).count,0);
 for(let i=0;i<2;i++)advanceLife(w,1000+i*7000);
 for(const id of ["bai","cheng","lan"]){const n=w.npcs.find(n=>n.id===id),a=residentPortraitAt(w,n);assert.ok(a,id);movePlayer(w,{x:a.x,y:a.y});residentPortraitAction(w,{id,place:a.place,minute:w.minute})}
 const originals=residentPortraitHistory(w),find=id=>originals.find(p=>p.id===id),show=(slot,id,displayId=null)=>houseAction(w,{operation:"portraitDisplay",slot,id,portraitId:find(id).eventId,displayId});
 assert.throws(()=>show("left","bai"),/3个/);movePlayer(w,{x:5,y:15});
 assert.throws(()=>houseAction(w,{operation:"portraitDisplay",slot:"left",id:"qing",portraitId:1,displayId:null}),/原始合影/);
 show("left","bai");let v=homePortraitWallView(w);const first=v.slots.left.eventId;assert.equal(v.slots.left.photo.eventId,find("bai").eventId);
 assert.throws(()=>show("right","bai"),/已挂/);assert.throws(()=>show("left","cheng"),/变化/);show("right","cheng");assert.equal(homePortraitWallView(w).count,2);
 show("left","lan",first);v=homePortraitWallView(w);assert.equal(v.slots.left.id,"lan");assert.equal(v.slots.right.id,"cheng");assert.throws(()=>houseAction(w,{operation:"portraitClear",slot:"left",displayId:first}),/变化/);
 const rotated=structuredClone(w);rotated.events=[];assert.deepEqual(homePortraitWallView(rotated).slots,v.slots);rotated.player.homePortraitWall.left.portraitId=find("bai").eventId;assert.equal(homePortraitWallView(rotated).count,1);
 houseAction(w,{operation:"portraitClear",slot:"left",displayId:v.slots.left.eventId});assert.equal(homePortraitWallView(w).count,1);assert.deepEqual(residentPortraitHistory(w),originals);assert.equal(w.player.coins,30);assert.deepEqual(w.player.inventory,{});
 const ctx=vm.createContext({});vm.runInContext(["map","items","climate","relationships","profession"].map(x=>readFileSync("src/"+x+".js","utf8")).join("\n")+"\nthis.wall=homePortraitWallView",ctx);assert.equal(ctx.wall(w).slots.right.photo.eventId,find("cheng").eventId);
});
test("public house portrait wall mutations use player CAS and never expose private portraits or frames to another traveler",async()=>{
 const {call,db}=cadenceFixture(),state=async(id,world="public")=>(await call("/api/state?world="+world,id)).j,act=(id,s,type,extra={})=>call("/api/action",id,{world:"public",type,revision:s.revision,playerRevision:s.playerRevision,...extra});
 let a=await state("owner");await state("guest");a=(await act("owner",a,"ruleStep")).j;await db.prepare("UPDATE public_worlds SET last_step_ms=? WHERE id=1").bind(Date.now()-8000).run();a=(await act("owner",a,"ruleStep")).j;
 a=(await act("owner",a,"residentPortrait",{id:"bai",place:"plaza",minute:a.world.minute})).j;const photo=residentPortraitHistory(a.world)[0];a=(await act("owner",a,"move",{x:5,y:15})).j;
 const payload={operation:"portraitDisplay",slot:"left",id:"bai",portraitId:photo.eventId,displayId:null};
 const race=await Promise.all([act("owner",a,"house",payload),act("owner",a,"house",payload)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
 a=await state("owner");let b=await state("guest");assert.equal(homePortraitWallView(a.world).count,1);assert.equal(homePortraitWallView(b.world).count,0);assert.equal(residentPortraitHistory(b.world).length,0);assert.ok(!b.world.events.some(e=>e.eventType==="homePortraitDisplayed"));assert.ok(!b.world.visitors.some(v=>v.homePortraitWall));assert.equal(homePortraitWallView((await state("owner","private")).world).count,0);assert.equal(a.model.globalUsed,0);
});

test("resident lamp live projection expires after cancel or elapsed tick and only committed moves enter historical replay",()=>{
 const w=initialWorld();movePlayer(w,{x:12,y:10});residentLampOpenAction(w,{operation:"open"});for(let i=0;i<98;i++)advanceLife(w,1000+i*7000);
 const live=residentLampLiveView(w);assert.equal(live.startId,277);assert.equal(live.moves.length,2);assert.equal(residentLampReplayView(w,277,2),null);
 const expired=structuredClone(w);expired.minute+=30;assert.equal(residentLampLiveView(expired),null);const moved=structuredClone(w);moved.npcs.find(n=>n.id===live.ids[0]).x++;assert.equal(residentLampLiveView(moved),null);
 advanceLife(w,1000+98*7000);assert.equal(residentLampLiveView(w),null);assert.equal(residentLampReplayView(w,277,4),null);
 for(let i=99;i<120;i++)advanceLife(w,1000+i*7000);assert.equal(residentLampLiveView(w).startId,377);assert.equal(residentLampReplayView(w,377,4),null);
 advanceLife(w,1000+120*7000);assert.equal(residentLampLiveView(w),null);const before=structuredClone(w),frames=Array.from({length:5},(_,i)=>residentLampReplayView(w,384,i));
 assert.deepEqual(frames.map(x=>x.lit),[3,4,5,6,9]);assert.deepEqual(frames.map(x=>x.solved),[false,false,false,false,true]);assert.equal(frames[0].step,null);assert.deepEqual(frames.slice(1).map(x=>[x.step.residentId,x.step.cell,x.step.at,x.step.eventId]),[["bai",0,4080,377],["cheng",4,4080,377],["bai",6,4110,384],["cheng",8,4110,384]]);
 assert.equal(residentLampReplayView(w,384,5),null);assert.equal(residentLampReplayView(w,283,1),null);assert.deepEqual(w,before);
 const ctx=vm.createContext({});vm.runInContext(["map","items","climate","profession"].map(x=>readFileSync("src/"+x+".js","utf8")).join("\n")+"\nthis.replay=residentLampReplayView",ctx);assert.equal(ctx.replay(w,384,4).lit,9);
});
test("shared heartbeat projects only current resident lamp scene, fresh TTL, cancellation/completion invalidates even without full sync",async()=>{
 const {db,call}=cadenceFixture(),state=async id=>(await call("/api/state?world=public",id)).j,seed=initialWorld();movePlayer(seed,{x:12,y:10});residentLampOpenAction(seed,{operation:"open"});for(let i=0;i<120;i++)advanceLife(seed,1000+i*7000);
 const shared=structuredClone(seed);delete shared.player;delete shared.quest;for(const n of shared.npcs){delete n.relationships.player;n.chat=[]}
 await state("owner");await state("guest");await db.prepare("UPDATE public_worlds SET state_json=?,last_step_ms=0 WHERE id=1").bind(JSON.stringify(shared)).run();
 const p=(await call("/api/presence","guest")).j;assert.equal(p.worldMinute,4080);assert.equal(p.residentLampLive.startId,377);assert.equal(p.residentLampLive.lit,5);assert.deepEqual(Object.keys(p.residentLampLive).sort(),["at","cells","ids","lit","moves","positions","startId"]);assert.equal(p.lightPuzzleMap.phase,"empty");
 const snap={...p,receivedAt:1000};assert.deepEqual(residentLampPresenceView(snap,6000),p.residentLampLive);assert.equal(residentLampPresenceView(snap,6001),null);assert.equal(residentLampPresenceView(snap,1000,true),null);assert.equal(residentLampPresenceView({...snap,worldMinute:4110},1000),null);assert.equal(residentLampPresenceView({...snap,residentLampLive:{...p.residentLampLive,lit:9}},1000),null);
 const a=await state("owner"),step=await call("/api/action","owner",{world:"public",type:"ruleStep",revision:a.revision,playerRevision:a.playerRevision});assert.equal(step.status,200);const after=(await call("/api/presence","guest")).j;assert.equal(after.worldMinute,4110);assert.equal(after.residentLampLive,null);assert.equal(after.lightPuzzleMap.phase,"empty");assert.equal((await state("guest")).model.globalUsed,0);
});

test("recorded bench supports repeat free relaxation without a second collectible, movement or cancellation ends it",()=>{
 const w=initialWorld(),op=(operation,bench="pond",startId)=>restBenchAction(w,{operation,bench,startId});
 movePlayer(w,{x:43,y:31});travelPetAction(w,{operation:"adopt"});
 movePlayer(w,{x:15,y:17});assert.throws(()=>op("relax"),/先完成/);
 op("start");advanceLife(w,1000);op("finish","pond",restBenchCurrent(w).startId);
 const notes=structuredClone(restBenchHistory(w)),inventory=structuredClone(w.player.inventory),coins=w.player.coins;
 assert.throws(()=>op("start"),/已记录/);op("relax");const a=restBenchCurrent(w);
 assert.equal(a.relax,true);assert.equal(a.ready,false);assert.equal(a.remaining,0);assert.ok(travelPetVisual(w));
 assert.equal(w.events.find(e=>e.id===a.startId).evidenceIds[0],notes[0].eventId);
 assert.throws(()=>op("relax"),/已有/);assert.throws(()=>op("finish","pond",a.startId),/已记录/);
 advanceLife(w,8000);assert.equal(restBenchCurrent(w).ready,false);
 const saved=JSON.parse(JSON.stringify(w));assert.equal(restBenchCurrent(saved).relax,true);
 const tampered=structuredClone(saved);tampered.player.restBench.startId=notes[0].eventId;assert.equal(restBenchCurrent(tampered),null);
 assert.throws(()=>op("cancel","pond",notes[0].startId),/已变化/);op("cancel","pond",a.startId);assert.equal(restBenchCurrent(w),null);
 op("relax");movePlayerPath(w,{steps:[{x:16,y:17},{x:15,y:17}]});assert.equal(restBenchCurrent(w),null);assert.deepEqual(restBenchHistory(w),notes);
 movePlayer(w,{x:12,y:12});assert.throws(()=>op("relax"),/长椅所在格/);assert.equal(w.player.coins,coins);assert.deepEqual(w.player.inventory,inventory);
 assert.equal(w.events.filter(e=>e.eventType==="restBenchRecorded").length,1);
});
test("repeat relax public pose remains visible without exposing notes, pet, or relaxing mode; private saves and stale revisions stay isolated",async()=>{
 const {call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const cmd=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,cmd(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:43,y:31});a=await act("owner",a,"pet",{operation:"adopt"});
 a=await act("owner",a,"move",{x:15,y:17});a=await act("owner",a,"restBench",{operation:"start",bench:"pond"});
 b=await act("guest",b,"ruleStep",{});a=(await call("/api/state?world=public","owner")).j;
 a=await act("owner",a,"restBench",{operation:"finish",bench:"pond",startId:restBenchCurrent(a.world).startId});
 const race=await Promise.all([call("/api/action","owner",cmd(a,"restBench",{operation:"relax",bench:"pond"})),call("/api/action","owner",cmd(a,"restBench",{operation:"relax",bench:"pond"}))]);assert.deepEqual(race.map(x=>x.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;assert.equal(restBenchCurrent(a.world).relax,true);
 const guest=(await call("/api/presence","guest")).j.visitors[0];assert.equal(guest.seated,true);assert.deepEqual(Object.keys(guest).sort(),["id","name","role","seated","style","x","y"]);
 b=(await call("/api/state?world=public","guest")).j;assert.equal(restBenchView(b.world).count,0);assert.equal(travelPetVisual(b.world),null);assert.equal(restBenchView((await call("/api/state","owner")).j.world).count,0);
 a=await act("owner",a,"restBench",{operation:"cancel",bench:"pond",startId:restBenchCurrent(a.world).startId});
 assert.equal((await call("/api/presence","guest")).j.visitors[0].seated,undefined);assert.equal(restBenchView(a.world).count,1);assert.equal(a.model.globalUsed,0);
});

test("natural resident hobby sharing cites real half-hour completed leisure, listener heard not witnessed, no repeated completion",()=>{
 const w=initialWorld(),seen=new Set(),hobbies=new Map(),shares=[],expected=[93,759];
 for(let i=0;i<48*7;i++){
  advanceLife(w,1000+i*7000);
  for(const e of w.events){
   if(seen.has(e.id))continue;seen.add(e.id);
   if(e.eventType==="hobbyCompleted")hobbies.set(e.id,e);
   if(!e.hobbyShare)continue;
   const r=e.hobbyShare,h=hobbies.get(r.hobbyEventId);assert.ok(h&&h.minutes===30&&h.placeId===r.place&&h.npcId===r.npcId);
   assert.equal(r.hobbyAt,h.at);assert.ok(r.hobbyAt<=e.openedAt&&e.openedAt-r.hobbyAt<=3*1440);
   assert.equal(e.source,"rule");assert.equal(e.dialogue[0].id,r.npcId);assert.equal(e.dialogue[1].id,r.listenerId);
   assert.match(e.dialogue[0].text,/实际待了半小时/);assert.match(e.dialogue[1].text,/只是听你讲述/);
   assert.equal(r.snapshot.eventId,h.id);assert.equal(r.snapshot.text,h.text);assert.ok(!shares.some(x=>x.hobbyShare.hobbyEventId===r.hobbyEventId));
   const speaker=w.npcs.find(n=>n.id===r.npcId),listener=w.npcs.find(n=>n.id===r.listenerId);
   assert.equal(hobbyShareView(w,speaker).eventId,e.id);assert.equal(hobbyShareView(w,listener),null);
   assert.equal(speaker.memory.find(m=>m.eventId===e.id).hobbyShare.hobbyEventId,h.id);
   assert.equal(listener.memory.find(m=>m.eventId===e.id).hobbyShare.npcId,speaker.id);
   assert.ok(!listener.memory.some(m=>m.eventId===h.id&&["hobby","valleySketch"].includes(m.type)));
   shares.push(e);
  }
 }
 assert.deepEqual(shares.map(e=>e.hobbyShare.hobbyEventId),expected);
 const n=w.npcs.find(n=>n.id==="lan"),receipt=structuredClone(hobbyShareView(w,n));assert.equal(receipt.eventId,787);
 const saved=JSON.parse(JSON.stringify(w));saved.events=[];assert.deepEqual(hobbyShareView(saved,saved.npcs.find(n=>n.id==="lan")),receipt);
 const bad=structuredClone(saved),speaker=bad.npcs.find(n=>n.id==="lan");speaker.lastHobbyShare.snapshot.text="伪造的爱好";assert.equal(hobbyShareView(bad,speaker),null);
});
test("natural hobby plans without valid completion memory never fabricate a share",()=>{
 const w=initialWorld(),seen=new Set();let reached=false,attempts=0;
 for(let i=0;i<48*4;i++){
  advanceLife(w,1000+i*7000);
  const lan=w.npcs.find(n=>n.id==="lan");
  // Remove only the real hobby completion memory; retain schedule, lastHobby and raw events.
  if(lan.lastHobby){reached=true;lan.memory=lan.memory.filter(m=>m.eventId!==lan.lastHobby.eventId);}
  for(const e of w.events){if(seen.has(e.id))continue;seen.add(e.id);if(e.kind==="social"&&e.dialogue?.some(l=>l.id==="lan"))attempts++;assert.equal(e.hobbyShare,undefined);}
 }
 assert.ok(reached&&attempts>0);assert.equal(hobbyShareView(w,w.npcs.find(n=>n.id==="lan")),null);
});

test("private fish journal records actual new cast/reel, locked weather, bait and wait; no cancellation or legacy backfill, bounded after sales",()=>{
 const w=initialWorld(),op=(operation,extra={})=>fishAction(w,{operation,...extra});
 movePlayer(w,{x:12,y:17});w.player.fishing={spot:"pond",startedAt:480,readyAt:510};w.minute=510;op("reel",{spot:"pond"});assert.equal(fishJournalView(w).rows.length,0);
 op("cast",{spot:"pond",item:"silverfish"});op("cancel");assert.equal(fishJournalHistory(w).length,0);
 w.minute=2850;w.player.inventory.starberry=1;op("cast",{spot:"pond",item:"raincarp",bait:"starberry"});const castId=w.player.fishing.journalCastId;
 w.minute+=60;op("reel",{spot:"pond"});let r=fishJournalHistory(w)[0];
 assert.deepEqual(r,{spot:"pond",item:"raincarp",castId,castAt:2850,readyAt:2880,eventId:w.seq,at:2910,bait:"starberry"});assert.equal(climateAt(r.castAt).weather,"rain");assert.notEqual(climateAt(r.at).weather,"rain");
 assert.equal(w.events.find(e=>e.id===r.eventId).journalCastId,castId);const saved=JSON.parse(JSON.stringify(w));saved.events=[];assert.deepEqual(fishJournalHistory(saved),[r]);
 const tamper=structuredClone(w);tamper.player.fishJournal[0].castAt=480;assert.equal(fishJournalHistory(tamper).length,0);
 for(let i=0;i<13;i++){op("cast",{spot:"pond",item:"silverfish"});w.minute+=30;op("reel",{spot:"pond"});}
 assert.equal(fishJournalView(w).rows.length,12);assert.equal(new Set(fishJournalHistory(w).map(x=>x.castId)).size,12);assert.ok(!fishJournalHistory(w).some(x=>x.item==="raincarp"));
 const before=structuredClone(fishJournalHistory(w));movePlayer(w,{x:29,y:8});op("sell",{item:"silverfish"});assert.deepEqual(fishJournalHistory(w),before);assert.equal(w.player.coins,33);
});
test("public catch logs stay private and exactly-once across concurrent reels, other travelers and personal save",async()=>{
 const {call}=cadenceFixture();let a=(await call("/api/state?world=public","owner")).j,b=(await call("/api/state?world=public","guest")).j;
 const cmd=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,cmd(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 a=await act("owner",a,"move",{x:12,y:17});a=await act("owner",a,"fish",{operation:"cast",spot:"pond",item:"silverfish"});
 assert.equal(fishJournalView(a.world).rows.length,0);const p=(await call("/api/presence","guest")).j.visitors[0];assert.ok(!p.fishJournal&&!p.journalCastId);
 b=await act("guest",b,"ruleStep",{});a=(await call("/api/state?world=public","owner")).j;
 const body=cmd(a,"fish",{operation:"reel",spot:"pond"}),race=await Promise.all([call("/api/action","owner",body),call("/api/action","owner",body)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
 a=(await call("/api/state?world=public","owner")).j;b=(await call("/api/state?world=public","guest")).j;
 assert.equal(fishJournalHistory(a.world).length,1);assert.ok(fishJournalHistory(a.world)[0].castId>=1000000000);assert.equal(fishJournalView(b.world).rows.length,0);
 assert.equal(fishJournalView((await call("/api/state","owner")).j.world).rows.length,0);assert.equal(a.model.globalUsed,0);
});

test("bench pair requires two distinct actual seats, original uninterrupted seat, mutual consent and one daily public completion",async()=>{
 const {call,db}=cadenceFixture();const state=async uid=>(await call("/api/state?world=public",uid)).j;
 const cmd=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,cmd(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 const pair=(s,operation)=>cmd(s,"benchPair",{operation,day:s.world.benchPair.day,token:s.world.benchPair.token});
 let a=await state("owner"),b=await state("guest");
 assert.equal((await call("/api/action","owner",pair(a,"start"))).status,400);
 a=await act("owner",a,"move",{x:15,y:17});a=await act("owner",a,"restBench",{operation:"start",bench:"pond"});
 a=await act("owner",a,"benchPair",{operation:"start",day:a.world.benchPair.day});assert.equal(a.world.benchPair.waitingMine,true);assert.ok(!a.world.benchPairPending&&!a.world.benchPairRecords);
 assert.equal((await call("/api/action","owner",pair(a,"confirm"))).status,409);
 b=await state("guest");b=await act("guest",b,"move",{x:52,y:10});b=await act("guest",b,"restBench",{operation:"start",bench:"spring"});
 assert.equal(b.world.benchPair.ready,false);assert.equal((await call("/api/action","guest",pair(b,"confirm"))).status,409);
 b=await act("guest",b,"move",{x:15,y:17});b=await act("guest",b,"restBench",{operation:"start",bench:"pond"});assert.equal(b.world.benchPair.ready,true);
 // The original waiter leaves, returns and sits again: the old consent is stale.
 a=await state("owner");a=await act("owner",a,"movePath",{steps:[{x:16,y:17},{x:15,y:17}]});a=await act("owner",a,"restBench",{operation:"start",bench:"pond"});
 b=await state("guest");assert.equal(b.world.benchPair.ready,false);assert.equal((await call("/api/action","guest",pair(b,"confirm"))).status,409);
 a=await state("owner");a=await act("owner",a,"benchPair",{operation:"cancel",day:a.world.benchPair.day,token:a.world.benchPair.token});a=await act("owner",a,"benchPair",{operation:"start",day:a.world.benchPair.day});
 b=await state("guest");assert.equal(b.world.benchPair.ready,true);
 const body=pair(b,"confirm"),r=await Promise.all([call("/api/action","guest",body),call("/api/action","guest",body)]);assert.deepEqual(r.map(j=>j.status).sort(),[200,409]);
 a=await state("owner");b=await state("guest");const c=await state("third");
 assert.equal(a.world.benchPair.joined,true);assert.equal(b.world.benchPair.joined,true);assert.equal(c.world.benchPair.joined,false);assert.deepEqual(c.world.benchPair.history,[]);
 assert.deepEqual(a.world.benchPair.history,b.world.benchPair.history);assert.equal(a.world.benchPair.history.length,1);assert.equal(a.world.benchPair.history[0].bench,"pond");
 assert.ok(!JSON.stringify(c.world.benchPair).includes("completedIds")&&!JSON.stringify(c.world.benchPair).includes(a.world.player.publicId));assert.ok(!c.world.benchPairPending&&!c.world.benchPairRecords);
 assert.equal(a.world.player.coins,30);assert.equal(restBenchView(a.world).count,0);assert.ok(restBenchCurrent(a.world));assert.equal(a.model.globalUsed,0);
 assert.equal((await call("/api/action","owner",pair(a,"start"))).status,400);
 const raw=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);assert.equal(benchPairHistory(raw).length,1);assert.equal(raw.events.filter(e=>e.eventType==="benchPairCompleted").length,1);
 const privateState=(await call("/api/state","owner")).j;assert.equal(privateState.world.benchPair,undefined);
});
test("bench pair expiry, offline first sitter and raw public history validation",async()=>{
 const {call,db}=cadenceFixture();const state=async uid=>(await call("/api/state?world=public",uid)).j;
 const cmd=(s,type,extra={})=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...extra});
 const act=async(uid,s,type,extra)=>{const r=await call("/api/action",uid,cmd(s,type,extra));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 let a=await state("owner"),b=await state("guest");
 for(const uid of ["owner","guest"]){let s=await state(uid);s=await act(uid,s,"move",{x:15,y:17});s=await act(uid,s,"restBench",{operation:"start",bench:"pond"});}
 a=await state("owner");a=await act("owner",a,"benchPair",{operation:"start",day:a.world.benchPair.day});
 await db.prepare("UPDATE public_players SET active_at_ms=? WHERE user_id=?").bind(Date.now()-31000,"owner").run();b=await state("guest");assert.equal(b.world.benchPair.ready,false);
 assert.equal((await call("/api/action","guest",cmd(b,"benchPair",{operation:"confirm",day:b.world.benchPair.day,token:b.world.benchPair.token}))).status,409);
 const raw=JSON.parse((await db.prepare("SELECT state_json FROM public_worlds WHERE id=1").bind().first()).state_json);
 raw.benchPairPending.expiresAt=Date.now()-1;await db.prepare("UPDATE public_worlds SET revision=revision+1,state_json=? WHERE id=1").bind(JSON.stringify(raw)).run();b=await state("guest");assert.equal(b.world.benchPair.count,0);assert.equal(benchPairView(raw,"fake").count,0);
 b=await act("guest",b,"benchPair",{operation:"start",day:b.world.benchPair.day});assert.equal(b.world.benchPair.waitingMine,true);
 assert.equal((await call("/api/action","guest",cmd(b,"benchPair",{operation:"confirm",day:b.world.benchPair.day,token:b.world.benchPair.token}))).status,409);
});

test("anonymous bench invitation projection requires verified original seat, fresh TTL and a legal bench",()=>{
 const w=initialWorld(),now=1000000,id="test-waiter",token="private-token",visitor={id:"remote-"+id,x:15,y:17,seated:true};
 w.benchPairPending={day:0,bench:"pond",waitingId:id,token,startId:1000000001,expiresAt:now+60000};
 const rows=publicCoopSignals(w,[visitor],now,true);
 assert.deepEqual(rows,[{kind:"bench",placeId:"pond",remainingMs:60000}]);assert.ok(!JSON.stringify(rows).includes(id)&&!JSON.stringify(rows).includes(token));
 assert.deepEqual(publicCoopSignals(w,[visitor],now,false),[]);assert.deepEqual(publicCoopSignals(w,[{...visitor,seated:false}],now,true),[]);
 assert.deepEqual(publicCoopSignals(w,[],now,true),[]);assert.deepEqual(publicCoopSignals(w,[visitor],now+60000,true),[]);
 const nav=navigationFixture(),snapshot={coopSignals:rows,sentAt:now,receivedAt:now+100};
 assert.deepEqual(JSON.parse(JSON.stringify(nav.currentCoopSignals(snapshot,now+1100))),[{kind:"bench",placeId:"pond",label:"双旅人同坐纪念",remaining:59}]);
 assert.equal(nav.currentCoopSignals(snapshot,now+6000).length,0);
 assert.equal(nav.currentCoopSignals({...snapshot,coopSignals:[{kind:"bench",placeId:"plaza",remainingMs:60000}]},now+100).length,0);
 w.benchDoneDay=0;assert.deepEqual(publicCoopSignals(w,[visitor],now,true),[]);
});
test("bench invitation heartbeat hides original seat departure/reseat, cancellation, offline and completed pair; no private identifiers",async()=>{
 const {call,db}=cadenceFixture(),state=async uid=>(await call("/api/state?world=public",uid)).j,presence=async uid=>(await call("/api/presence",uid)).j.coopSignals;
 const cmd=(s,type,x)=>({type,world:"public",revision:s.revision,playerRevision:s.playerRevision,...x});
 const act=async(uid,s,type,x)=>{const r=await call("/api/action",uid,cmd(s,type,x));assert.equal(r.status,200,JSON.stringify(r.j));return r.j};
 let a=await state("owner"),b=await state("guest");a=await act("owner",a,"move",{x:15,y:17});a=await act("owner",a,"restBench",{operation:"start",bench:"pond"});
 a=await act("owner",a,"benchPair",{operation:"start",day:a.world.benchPair.day});
 const rows=await presence("guest");assert.equal(rows[0].kind,"bench");assert.deepEqual(Object.keys(rows[0]).sort(),["kind","placeId","remainingMs"]);assert.deepEqual(await presence("owner"),[]);assert.ok(!JSON.stringify(rows).includes(a.world.benchPair.token));
 a=await act("owner",a,"restBench",{operation:"cancel",bench:"pond",startId:restBenchCurrent(a.world).startId});assert.deepEqual(await presence("guest"),[]);
 a=await act("owner",a,"restBench",{operation:"start",bench:"pond"});assert.deepEqual(await presence("guest"),[]);
 a=await act("owner",a,"benchPair",{operation:"cancel",day:a.world.benchPair.day,token:a.world.benchPair.token});assert.deepEqual(await presence("guest"),[]);
 a=await act("owner",a,"benchPair",{operation:"start",day:a.world.benchPair.day});assert.equal((await presence("guest"))[0].kind,"bench");
 await db.prepare("UPDATE public_players SET active_at_ms=? WHERE user_id=?").bind(Date.now()-31000,"owner").run();assert.deepEqual(await presence("guest"),[]);
 a=await state("owner");assert.equal((await presence("guest"))[0].kind,"bench");
 b=await state("guest");b=await act("guest",b,"move",{x:15,y:17});b=await act("guest",b,"restBench",{operation:"start",bench:"pond"});b=await act("guest",b,"benchPair",{operation:"confirm",day:b.world.benchPair.day,token:b.world.benchPair.token});
 assert.equal(b.world.benchPair.joined,true);assert.deepEqual(await presence("owner"),[]);assert.deepEqual(await presence("guest"),[]);assert.equal(b.model.globalUsed,0);
});

test("bench invitation journey gives exact legal route from another occupied seat, then explicit sit and confirm guidance",()=>{
 const w=initialWorld(),nav=navigationFixture();
 movePlayer(w,{x:15,y:17});restBenchAction(w,{operation:"start",bench:"pond"});
 advanceLife(w,1000);restBenchAction(w,{operation:"finish",bench:"pond",startId:restBenchCurrent(w).startId});
 const notes=structuredClone(restBenchHistory(w));restBenchAction(w,{operation:"relax",bench:"pond"});
 w.benchPair={bench:"spring",count:1,remainingMs:60000,waitingMine:false,complete:false};
 const snap=JSON.stringify(w),route=nav.benchPairJourney(w);
 assert.equal(route.kind,"route");assert.equal(route.standingUp,true);assert.equal(route.distance,44);assert.equal(JSON.stringify(w),snap);
 assert.equal(movePlayer(w,{x:52,y:10}).length,route.distance);
 assert.equal(restBenchCurrent(w),null);assert.deepEqual(restBenchHistory(w),notes);
 const seat=nav.benchPairJourney(w);assert.equal(seat.kind,"seat");assert.equal(seat.operation,"start");
 restBenchAction(w,{operation:"start",bench:"spring"});assert.equal(nav.benchPairJourney(w).kind,"seated");
 advanceLife(w,8000);restBenchAction(w,{operation:"finish",bench:"spring",startId:restBenchCurrent(w).startId});
 assert.equal(nav.benchPairJourney(w).operation,"relax");assert.equal(restBenchCurrent(w),null);
});
test("bench journey is absent for self, expired or completed invitation, and never offers remote sitting",()=>{
 const w=initialWorld(),nav=navigationFixture(),pending={bench:"pond",count:1,remainingMs:60000,waitingMine:false,complete:false};
 for(const override of [{waitingMine:true},{complete:true},{remainingMs:0},{count:0},{bench:"unknown"}]){w.benchPair={...pending,...override};assert.equal(nav.benchPairJourney(w),null)}
 w.benchPair=pending;assert.equal(nav.benchPairJourney(w).kind,"route");assert.equal(nav.benchPairJourney(w).standingUp,false);
 movePlayer(w,{x:15,y:17});assert.equal(nav.benchPairJourney(w).kind,"seat");
});

test("landmark leisure history uses real natural completion and retained resident memory without changing world",()=>{
 const w=initialWorld();for(let i=0;i<21;i++)advanceLife(w,1000+i*7000);
 const snap=JSON.stringify(w),rows=landmarkHobbyVisits(w,"pond");assert.equal(rows.length,1);
 assert.deepEqual(rows[0],{npcId:"lan",name:"蓝团",place:"pond",label:"在水边寻找食谱灵感",icon:"🥣",at:1050,eventId:93,minutes:30,source:"event"});
 assert.deepEqual(landmarkHobbyVisits(w,"garden"),[]);assert.equal(JSON.stringify(w),snap);
 const saved=JSON.parse(snap);saved.events=[];assert.deepEqual(landmarkHobbyVisits(saved,"pond"),[{...rows[0],source:"memory"}]);
 saved.minute=1050+7*1440+1;assert.deepEqual(landmarkHobbyVisits(saved,"pond"),[]);
});
test("landmark leisure history rejects plans, private conversations, heard experience and conflicting evidence",()=>{
 const w=initialWorld();for(let i=0;i<21;i++)advanceLife(w,1000+i*7000);
 const n=w.npcs.find(n=>n.id==="lan"),m=structuredClone(n.memory.find(m=>m.eventId===93)),e=w.events.find(e=>e.id===93);
 e.minutes=15;assert.deepEqual(landmarkHobbyVisits(w,"pond"),[]);e.minutes=30;e.evidenceIds={};assert.deepEqual(landmarkHobbyVisits(w,"pond"),[]);
 w.events=[];n.memory=n.memory.filter(m=>m.eventId!==93);
 n.memory.push({...m,type:"hobbyCompanion"},{...m,eventId:1000000001,sourceSnapshot:{...m.sourceSnapshot,eventId:1000000001}},{...m,at:w.minute+30,sourceSnapshot:{...m.sourceSnapshot,at:w.minute+30}},{...m,sourceSnapshot:{...m.sourceSnapshot,text:"听蓝团讲过"}});
 assert.deepEqual(landmarkHobbyVisits(w,"pond"),[]);assert.deepEqual(landmarkHobbyVisits(w,"not-a-place"),[]);
});

test("gather windows follow authoritative season weather tide and personal daily depletion",()=>{
 const nav=navigationFixture(),w=initialWorld(),get=id=>nav.gatherOpenWindow(w,id),normal=r=>JSON.parse(JSON.stringify(r));
 assert.deepEqual(normal(get("mint")),{from:360,to:1140,open:true});
 assert.deepEqual(normal(get("mushroom")),{from:1800,to:2580,open:false});
 assert.deepEqual(normal(get("shell")),{from:360,to:600,open:true});
 movePlayer(w,{x:6,y:27});gatherAction(w,{node:"wood"});
 assert.deepEqual(normal(get("wood")),{from:1440,to:2880,open:false});
 w.minute=600;assert.deepEqual(normal(get("shell")),{from:2340,to:2580,open:false});
 w.minute=1440+360;assert.deepEqual(normal(get("mint")),{from:3240,to:4020,open:false});
 w.minute=21*1440;assert.equal(get("mint").from,28*1440+360);assert.equal(get("mushroom").from,29*1440+360);
});
test("gather route overview reports exact legal interaction distance, independent of availability and never moves or collects",()=>{
 const w=initialWorld(),nav=navigationFixture(),snap=JSON.stringify(w),rows=nav.gatherTravelView(w);
 assert.equal(rows.length,6);
 for(const r of rows){const path=nav.mapLegalRadiusRoute(w.player,{x:r.x,y:r.y},3);assert.equal(r.steps,path?.length??null)}
 assert.equal(JSON.stringify(w),snap);
 const m=rows.find(r=>r.id==="mushroom");assert.equal(m.available,false);assert.ok(m.steps>0);
 const path=nav.mapLegalRadiusRoute(w.player,m,3);movePlayer(w,path.at(-1));const after=nav.gatherTravelView(w).find(r=>r.id==="mushroom");assert.equal(after.steps,0);assert.equal(after.available,false);assert.throws(()=>gatherAction(w,{node:"mushroom"}),/雨天/);assert.equal(w.player.inventory.rainMushroom,undefined);
});
