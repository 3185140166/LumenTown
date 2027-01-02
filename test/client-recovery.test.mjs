import {orchardInitiativeView} from "../worker/index.js";
import assert from "node:assert/strict";
import {test} from "node:test";
import vm from "node:vm";
import {readFileSync} from "node:fs";

// Executes actual client controller functions and event handlers, replacing
// only the real network, clock, frame rendering and DOM surface.
// Requests remain observable (method, revision, world, automatic flag).
const client=readFileSync("src/client.js","utf8");
const piece=(start,end)=>client.slice(client.indexOf(start),client.indexOf(end,client.indexOf(start)));
const controller=readFileSync("src/state-sync.js","utf8")+"\n"+piece("const VISITOR_FRESH_MS","function remoteRoute(")+
 piece("let freePaused=false","function apply(j)")+
 piece("async function getState()","async function act(")+
 piece("function canAutoLife()",'$("sync").onclick=getState;')+
 piece('$("sync").onclick=getState;','$("addNpc").onclick=()=>');
function harness({storedPause=false,initialMode="rule",world="public",initialLoaded=true}={}){
 let clock=1000000,timerId=0;
 const requests=[],messages=[],timers=new Map(),timeouts=new Map(),bodyClasses=new Set(),items=new Map(),listeners={},storage=new Map(storedPause?[["lumen-free-paused","1"]]:[]),responses=[];
 const node=id=>items.get(id)||items.set(id,{textContent:"",disabled:false,open:false,classList:{toggle(){}},querySelectorAll:()=>[],innerHTML:""}).get(id);
 const state=(revision,minute=480,worldMode=world)=>({world:{minute,player:{x:12,y:12},npcs:[{id:"bai",x:5,y:7}],quest:{status:"available"},events:[]},revision,playerRevision:revision,worldMode,model:{configured:true,canUseAI:true,quotaReached:false}});
 const reply=(data,status=200)=>({status,ok:status>=200&&status<300,json:async()=>data});
 const c=vm.createContext({
  W:initialLoaded?state(0).world:null,rev:0,playerRev:0,worldMode:world,worldEpoch:0,mode:initialMode,socialBusy:false,busy:false,auto:null,model:state(0).model,keyPosition:null,heldKeys:new Map(),mapView:"overview",draft:"",presenceData:null,publicMessages:[],selectedVisitor:null,chatFetchTime:0,journalResident:"all",trackedQuest:"book",navKey:"",navCache:null,wasWalking:false,renderPos:{},walkRoutes:{},
  Date:{now:()=>clock},AbortSignal,crypto:globalThis.crypto,TextEncoder,
  setInterval:(f,ms)=>{const id=++timerId;timers.set(id,{f,ms});return id},clearInterval:id=>timers.delete(id),
  setTimeout:(f,ms)=>{const id=++timerId;timeouts.set(id,{f,due:clock+ms});return id},clearTimeout:id=>timeouts.delete(id),sessionStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
  document:{hidden:false,body:{classList:{toggle:(name,enabled)=>enabled?bodyClasses.add(name):bodyClasses.delete(name)}},addEventListener:(n,f)=>{listeners[n]=f}},window:{addEventListener:(n,f)=>{listeners[n]=f}},
  $:node,editing:()=>false,updateNearbyHUD(){},updateFishingHUD(){},updateFarmHUD(){},updateCoopSignalHUD(){},updateNeedMapLegend(){},renderUI(){},clearLifeEvent(){},clearDestinationFinder(){},sameRouteClears:0,clearSameRoute(){c.sameRouteClears++},houseMoveClears:0,clearHouseMove(){c.houseMoveClears++},farmRainClears:0,clearFarmRainMode(){c.farmRainClears++},clearQuickDrafts(){},gameFarmFX:null,gameFarmCloses:0,closeGameFarm(){c.gameFarmCloses++},releaseKeys(){},updateNavigation(){},loadQuestTracking:()=>"book",setView(){},pollPresence(){},pollPublicChat(){},esc:x=>x,
  show:(s)=>messages.push(s),apply(j){c.W=j.world;c.rev=j.revision;c.playerRev=j.playerRevision;c.model=j.model},
  fetch:async(path,options={})=>{
   requests.push({path,method:options.method||"GET",body:options.body?JSON.parse(options.body):null,headers:options.headers||{}});
   const next=responses.shift();if(!next)throw Error("unexpected request");
   if(typeof next==="function")return await next();
   if(next instanceof Error)throw next;return next;
  }
 });
 vm.runInContext(controller,c);
 const run=source=>vm.runInContext(source,c),flush=()=>new Promise(resolve=>setImmediate(resolve)),advance=ms=>{clock+=ms;for(const [id,t] of [...timeouts])if(t.due<=clock){timeouts.delete(id);t.f()}};
 return {c,run,advance,flush,state,reply,responses,requests,storage,timers,timeouts,bodyClasses,node,listeners,messages};
}
const assertRequests=(h,methods)=>assert.deepEqual(h.requests.map(r=>r.method+" "+r.path),methods);

test("failed free tick leaves no persisted pause, syncs an authoritative committed state before next ordinary POST",async()=>{
 const h=harness();h.responses.push(new Error("network lost"));h.run("startAuto()");await h.flush();
 assert.equal(h.storage.get("lumen-free-paused"),undefined);assert.ok(h.run("!!auto&&!!autoRecovery"));
 assert.match(h.node("autoStatus").textContent,/连接重试中/);
 h.advance(6999);await h.run("autoTick()");assert.equal(h.requests.length,1);
 // A request whose response was lost may already have committed on the server.
 h.responses.push(h.reply(h.state(1,510)));h.advance(1);await h.run("autoTick()");
 assert.equal(h.c.W.minute,510);assert.equal(h.run("autoRecovery"),null);
 assertRequests(h,["POST /api/action","GET /api/state?world=public"]);
 h.responses.push(h.reply(h.state(2,540)));h.advance(7000);await h.run("autoTick()");
 assert.equal(h.requests[2].body.revision,1);assert.equal(h.requests[2].body.automatic,true);assert.equal(h.c.W.minute,540);
 assert.equal(h.requests[2].body.type,"ruleStep");
});
test("temporary failures retry with capped 7/14/28/56-second backoff; 409 syncs instead of stale write",async()=>{
 const h=harness({world:"private"});h.responses.push(h.reply({error:"conflict"},409));h.run("startAuto()");await h.flush();
 assert.equal(h.run("autoRecovery.failures"),1);
 h.responses.push(h.reply({error:"unavailable"},503));h.advance(7000);await h.run("autoTick()");
 assert.equal(h.run("autoRecovery.due-Date.now()"),14000);
 for(const delay of [14000,28000,56000,56000]){
  h.advance(delay-1);const count=h.requests.length;await h.run("autoTick()");assert.equal(h.requests.length,count);
  h.advance(1);h.responses.push(new Error("still offline"));await h.run("autoTick()");
 }
 assert.equal(h.run("autoRecovery.due-Date.now()"),56000);
 assert.equal(h.requests.filter(r=>r.method==="POST").length,1);
 h.advance(56000);h.responses.push(h.reply(h.state(3,570,"private")));await h.run("autoTick()");
 assert.equal(h.run("autoRecovery"),null);assert.equal(h.c.W.minute,570);
});
test("explicit pause persists across reload and cancels recovery, even after a lost response",async()=>{
 const h=harness();h.responses.push(new Error("offline"));h.run("startAuto()");await h.flush();
 h.node("pause").onclick();assert.equal(h.storage.get("lumen-free-paused"),"1");assert.equal(h.run("auto"),null);
 h.advance(60000);await h.run("autoTick()");assert.equal(h.requests.length,1);
 const reload=harness({storedPause:h.storage.get("lumen-free-paused")==="1"});reload.run("startAuto()");await reload.flush();assert.equal(reload.requests.length,0);
 // Existing page resumes by reading first, without resending any lost action.
 h.responses.push(h.reply(h.state(1,510)));h.node("play").onclick();await h.flush();assert.equal(h.storage.get("lumen-free-paused"),"0");assertRequests(h,["POST /api/action","GET /api/state?world=public"]);
});
test("hidden tab and in-flight response cannot write a late snapshot or restart paid planning",async()=>{
 const h=harness();let complete;h.responses.push(()=>new Promise(resolve=>complete=resolve));h.run("startAuto()");await h.flush();
 h.c.document.hidden=true;h.listeners.visibilitychange();assert.equal(h.run("auto"),null);
 h.c.document.hidden=false;h.listeners.visibilitychange();assert.equal(h.run("resumeFreeWhenIdle"),true);
 h.responses.push(h.reply(h.state(2,540)));complete(h.reply(h.state(1,510)));await h.flush();await h.flush();
 assert.equal(h.c.W.minute,540);assertRequests(h,["POST /api/action","GET /api/state?world=public"]);
 assert.equal(h.run("autoRecovery"),null);
 h.c.document.hidden=true;h.listeners.visibilitychange();h.advance(100000);await h.run("autoTick()");assert.equal(h.requests.length,2);
 const paid=harness({initialMode:"ai"});paid.responses.push(new Error("offline"));paid.run("startAuto({explicit:true})");await paid.flush();
 assert.equal(paid.run("mode"),"rule");assert.equal(paid.run("planTimer"),null);
 paid.advance(120000);paid.responses.push(paid.reply(paid.state(1,510)));await paid.run("autoTick()");
 await paid.run("autoPlanTick()");assertRequests(paid,["POST /api/action","GET /api/state?world=public"]);assert.ok(!paid.requests.some(r=>r.body?.type==="aiPlan"));
});
test("permanent auth failure stops automatic requests, visible clear retry reads first, world switch discards prior recovery",async()=>{
 const h=harness();h.responses.push(h.reply({error:"login required"},401));h.run("startAuto()");await h.flush();
 assert.equal(h.run("auto"),null);assert.equal(h.run("autoBlocked"),true);assert.equal(h.storage.get("lumen-free-paused"),undefined);
 h.listeners.visibilitychange();h.advance(60000);await h.run("autoTick()");assert.equal(h.requests.length,1);
 h.responses.push(h.reply(h.state(1,510)));h.node("play").onclick();await h.flush();assertRequests(h,["POST /api/action","GET /api/state?world=public"]);
 h.responses.push(new Error("offline"));h.advance(7000);await h.run("autoTick()");assert.ok(h.run("autoRecovery"));
 h.responses.push(h.reply(h.state(5,600,"private")),h.reply(h.state(6,630,"private")));await h.run('switchWorld("private")');await h.flush();
 assert.equal(h.c.worldMode,"private");assert.equal(h.c.W.minute,630);assert.equal(h.run("autoRecovery"),null);
 assert.deepEqual(h.requests.slice(-2).map(r=>r.path),["/api/state?world=private","/api/action"]);assert.equal(h.requests.at(-1).body.world,"private");assert.equal(h.requests.at(-1).body.revision,5);
});

test("paused public traveler may still observe shared state, but recovery suppresses ordinary polls and blocked login waits",async()=>{
 const h=harness(),poll=[...h.timers.values()].find(t=>t.ms===3500).f;
 h.responses.push(new Error("offline"));h.run("startAuto()");await h.flush();
 await poll();await h.flush();assert.equal(h.requests.length,1);
 h.node("pause").onclick();h.responses.push(h.reply(h.state(3,570)));await poll();await h.flush();
 assert.equal(h.c.W.minute,570);assert.equal(h.run("auto"),null);assertRequests(h,["POST /api/action","GET /api/state?world=public"]);
 const k=harness(),p2=[...k.timers.values()].find(t=>t.ms===3500).f;
 k.responses.push(k.reply({error:"login required"},401));k.run("startAuto()");await k.flush();
 await p2();await k.flush();assert.equal(k.requests.length,1);
});


test("initial load failure shows live retry card, never fake world; successful read starts one free loop",async()=>{
 const h=harness({initialLoaded:false});h.responses.push(h.reply({error:"unavailable"},503));await h.run("loadPendingWorld()");
 assert.equal(h.c.W,null);assert.equal(h.run("worldLoadPhase"),"retry");assert.equal(h.node("retryWorld").disabled,false);
 assert.equal(h.bodyClasses.has("world-pending"),true);assert.equal(h.node("coin").textContent,"—");assert.equal(h.node("worldLoadCard").hidden,false);
 assert.match(h.node("worldLoadText").textContent,/3 秒后自动重试/);assert.equal(h.node("worldPrivate").disabled,false);
 h.advance(2999);await h.flush();assert.equal(h.requests.length,1);
 h.responses.push(h.reply(h.state(1,510)),h.reply(h.state(2,540)));h.advance(1);await h.flush();await h.flush();
 assertRequests(h,["GET /api/state?world=public","GET /api/state?world=public","POST /api/action"]);
 assert.equal(h.requests[2].body.type,"ruleStep");assert.equal(h.requests[2].body.revision,1);
 assert.equal(h.c.W.minute,540);assert.equal(h.bodyClasses.has("world-pending"),false);assert.equal(h.node("worldLoadCard").hidden,true);
 assert.equal([...h.timers.values()].filter(t=>t.ms===7000).length,1);assert.equal(h.run("planTimer"),null);
});
test("initial auth failure waits without retrying; manual retry after sign-in retains explicit pause",async()=>{
 const h=harness({initialLoaded:false,storedPause:true});h.responses.push(h.reply({},401));await h.run("loadPendingWorld()");
 assert.equal(h.run("worldLoadPhase"),"blocked");assert.match(h.node("worldLoadText").textContent,/登录状态/);
 h.advance(60000);h.listeners.visibilitychange();assertRequests(h,["GET /api/state?world=public"]);
 h.responses.push(h.reply(h.state(6,660)));await h.node("retryWorld").onclick();await h.flush();assert.equal(h.c.W.minute,660);
 assertRequests(h,["GET /api/state?world=public","GET /api/state?world=public"]);assert.equal(h.run("auto"),null);assert.equal(h.storage.get("lumen-free-paused"),"1");
});
test("initial retries are capped at three; manual retry cancels and resets the burst",async()=>{
 const h=harness({initialLoaded:false,storedPause:true});h.responses.push(new Error("offline"));await h.run("loadPendingWorld()");
 for(const delay of [3000,7000,14000]){h.responses.push(new Error("offline"));h.advance(delay);await h.flush()}
 assert.equal(h.requests.length,4);assert.equal(h.run("worldLoadPhase"),"blocked");assert.match(h.node("worldLoadText").textContent,/多次连接未成功/);
 h.advance(120000);await h.flush();assert.equal(h.requests.length,4);
 h.responses.push(new Error("offline again"));await h.node("retryWorld").onclick();assert.equal(h.run("worldLoadAttempts"),1);assert.equal(h.timeouts.size,1);
 h.responses.push(h.reply(h.state(7,690)));await h.node("sync").onclick();assert.equal(h.timeouts.size,0);assert.equal(h.c.W.minute,690);h.advance(60000);await h.flush();assert.equal(h.requests.length,6);
});
test("failed world switch hides stale state; selecting another world abandons previous retry generation",async()=>{
 const h=harness({storedPause:true});h.responses.push(h.reply({error:"temporary"},503));await h.run('switchWorld("private")');
 assert.equal(h.c.sameRouteClears,1);assert.equal(h.c.houseMoveClears,1);assert.equal(h.c.farmRainClears,1);assert.equal(h.c.W,null);assert.equal(h.c.worldMode,"private");assert.equal(h.bodyClasses.has("world-pending"),true);assert.equal(h.node("worldPublic").disabled,false);assert.equal(h.node("coin").textContent,"—");
 assert.equal(h.timeouts.size,1);h.responses.push(h.reply(h.state(6,660,"public")));await h.run('switchWorld("public")');assert.equal(h.c.W.minute,660);assert.equal(h.timeouts.size,0);assert.equal(h.c.sameRouteClears,2);assert.equal(h.c.houseMoveClears,2);assert.equal(h.c.farmRainClears,2);
 h.advance(60000);await h.flush();assertRequests(h,["GET /api/state?world=private","GET /api/state?world=public"]);assert.equal(h.run("auto"),null);
});
test("hidden and page-suspended boot stops scheduled reads; visibility restores only the pending world",async()=>{
 const h=harness({initialLoaded:false,storedPause:true});h.responses.push(h.reply({},503));await h.run("loadPendingWorld()");
 h.c.document.hidden=true;h.listeners.visibilitychange();h.advance(30000);await h.flush();assert.equal(h.requests.length,1);
 h.c.document.hidden=false;h.responses.push(h.reply({},503));h.listeners.visibilitychange();await h.flush();assert.equal(h.requests.length,2);assert.equal(h.timeouts.size,1);
 h.listeners.pagehide();h.advance(30000);await h.flush();assert.equal(h.requests.length,2);
 h.responses.push(h.reply(h.state(2,540)));h.listeners.pageshow({persisted:true});await h.flush();assert.equal(h.c.W.minute,540);assert.equal(h.run("auto"),null);assert.equal(h.timeouts.size,0);
});
test("wrong-world or corrupt initial response is not installed, and never starts a paid or free tick",async()=>{
 const h=harness({initialLoaded:false});h.responses.push(h.reply(h.state(3,570,"private")));await h.run("loadPendingWorld()");
 assert.equal(h.c.W,null);assert.equal(h.run("auto"),null);
 const invalid=h.state(4,600);delete invalid.world.quest;
 h.responses.push(h.reply(invalid));await h.node("retryWorld").onclick();assert.equal(h.c.W,null);assert.equal(h.run("worldLoadPhase"),"retry");assert.ok(h.requests.every(r=>r.method==="GET"));
});

test("renderer exception during initial install or ordinary sync retains only the confirmed prior state",async()=>{
 const h=harness({initialLoaded:false,storedPause:true}),apply=h.c.apply;
 h.c.apply=j=>{apply(j);throw Error("render failed")};
 h.responses.push(h.reply(h.state(1,510)));await h.run("loadPendingWorld()");
 assert.equal(h.c.W,null);assert.equal(h.run("worldLoadPhase"),"retry");assert.equal(h.bodyClasses.has("world-pending"),true);
 h.c.apply=apply;h.responses.push(h.reply(h.state(2,540)));await h.node("retryWorld").onclick();assert.equal(h.c.W.minute,540);
 h.c.apply=j=>{apply(j);throw Error("render failed again")};h.responses.push(h.reply(h.state(3,570)));assert.equal(await h.run("getState()"),false);
 assert.equal(h.c.W.minute,540);assert.equal(h.c.rev,2);assert.equal(h.node("save").textContent,"同步失败 · 保留上次画面");
 assert.ok(h.requests.every(r=>r.method==="GET"));
});

// Layout policy is responsive and must not persist or mutate a game save.
function layoutHarness({wide=true,loaded=true,storedFlow=false,storedFeed=false}={}){
 const code=client.slice(client.indexOf("const DESKTOP_LAYOUT_QUERY"),client.indexOf("function renderClimate(")),classes=new Set(),storage=new Map(),calls=[],buttonAttrs={},feedAttrs={};
 if(storedFlow)storage.set("lumen-desktop-flow","1");if(storedFeed)storage.set("lumen-feed-collapsed","1");
 const button={classList:{toggle(){}},setAttribute:(k,v)=>buttonAttrs[k]=v,textContent:"",title:""},feed={setAttribute:(k,v)=>feedAttrs[k]=v,textContent:"",title:""};
 const content={scrollTop:1337},frame={getBoundingClientRect:()=>({top:200,bottom:700})};
 const head={getBoundingClientRect:()=>({bottom:145})},hud={getBoundingClientRect:()=>({top:180,bottom:200})},pane={scrollTop:500,getBoundingClientRect:()=>({top:88,bottom:890}),querySelector:s=>s===".map-hud"?hud:head};
 const strip={scrollLeft:0,getBoundingClientRect:()=>({left:875,right:1338}),querySelector:()=>({getBoundingClientRect:()=>({left:1350,right:1410})})},resident={querySelector:()=>strip};
 const tabNodes=[["people","residents"],["house","living"],["coop","multiplayer"]].map(([tab,group])=>({dataset:{tab,group},classList:{toggle(){}},setAttribute(){}}));
 const ctx=vm.createContext({W:loaded?{}:null,tab:"people",worldMode:"private",renderPanel(){},pollPresence(){},pollPublicChat(){},window:{matchMedia:()=>({matches:wide}),innerHeight:800,scrollBy:o=>calls.push(o)},
  sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},document:{body:{classList:{toggle:(k,v)=>v?classes.add(k):classes.delete(k)}},querySelectorAll:s=>s==="[data-tab]"?tabNodes:[]},
  $:id=>({layoutToggle:button,feedToggle:feed,content,mapPane:pane,map:frame,residentPanel:resident})[id]
 });
 vm.runInContext(code,ctx);return {ctx,run:s=>vm.runInContext(s,ctx),classes,storage,calls,buttonAttrs,feedAttrs,button,feed,content,frame,strip,pane,hud};
}
test("desktop dual pane and collapsed feed preferences stay local and mobile remains natural flow",()=>{
 const a=layoutHarness();assert.equal(a.run("desktopSplitLayout()"),true);
 a.run("applyDesktopLayout(false);applyFeedLayout(true,{persist:true})");assert.equal(a.classes.has("feed-collapsed"),true);assert.equal(a.storage.get("lumen-feed-collapsed"),"1");assert.equal(a.feedAttrs["aria-expanded"],"false");
 a.run("applyDesktopLayout(true,{persist:true})");assert.equal(a.run("desktopSplitLayout()"),false);assert.equal(a.classes.has("desktop-flow"),true);assert.equal(a.storage.get("lumen-desktop-flow"),"1");
 const b=layoutHarness({storedFlow:true,storedFeed:true});b.run("applyDesktopLayout(desktopFlow);applyFeedLayout(feedCollapsed)");assert.equal(b.run("desktopSplitLayout()"),false);assert.equal(b.buttonAttrs["aria-pressed"],"false");assert.equal(b.feedAttrs["aria-expanded"],"false");
 const mobile=layoutHarness({wide:false});assert.equal(mobile.run("desktopSplitLayout()"),false);const pending=layoutHarness({loaded:false});assert.equal(pending.run("desktopSplitLayout()"),false);
});
test("actual desktop controller reveals clipped map frame only on demand and resets only switched tab scroll",()=>{
 const h=layoutHarness();h.run("revealMapForMove()");assert.equal(h.calls.length,0);assert.equal(h.pane.scrollTop,500);
 h.frame.getBoundingClientRect=()=>({top:60,bottom:660});h.run("revealMapForMove()");assert.equal(h.pane.scrollTop,407);assert.equal(h.calls.length,0);
 h.run('setTab("people")');assert.equal(h.content.scrollTop,1337);
 h.run('setTab("house")');assert.equal(h.content.scrollTop,0);assert.equal(h.strip.scrollLeft,0);
 h.run("applyDesktopLayout(true)");h.content.scrollTop=500;h.run('setTab("coop");revealMapForMove()');assert.equal(h.content.scrollTop,500);assert.equal(h.calls.length,0);
});
test("explicit resident observation reveals actual canvas and nearby HUD in split or flow without touching player or right pane",()=>{
 const h=layoutHarness();h.frame.getBoundingClientRect=()=>({top:-305,bottom:278});h.hud.getBoundingClientRect=()=>({top:-345,bottom:-307});
 h.run("revealMapForObservation()");assert.equal(h.pane.scrollTop,2);assert.equal(h.content.scrollTop,1337);assert.equal(h.calls.length,0);
 const m=layoutHarness({wide:false});m.frame.getBoundingClientRect=()=>({top:-450,bottom:100});m.hud.getBoundingClientRect=()=>({top:-490,bottom:-452});m.run("revealMapForMove()");assert.equal(m.calls.length,0);m.run("revealMapForObservation()");assert.equal(m.calls[0].top,-498);assert.equal(m.calls[0].behavior,"instant");assert.equal(m.pane.scrollTop,500);
 // Very tall preceding cards or a narrow viewport must not pull the map out of view.
 h.frame.getBoundingClientRect=()=>({top:180,bottom:680});h.hud.getBoundingClientRect=()=>({top:-1200,bottom:-1000});const before=h.pane.scrollTop;h.run("revealMapForObservation()");assert.equal(h.pane.scrollTop,before);
 assert.equal(h.run("mapRevealDelta({top:400,bottom:1300},153,882)"),247);assert.equal(h.run("mapRevealDelta({top:153,bottom:1053},153,882)"),0);
 const pending=layoutHarness({loaded:false});pending.run("revealMapForObservation()");assert.equal(pending.calls.length,0);assert.equal(pending.pane.scrollTop,500);
});
test("resident profile and conversation observation share explicit camera reveal route; passive updates never scroll",()=>{
 const ctx=vm.createContext({W:{npcs:[{id:"bai"},{id:"xi"}],player:{x:12,y:12}},selected:"bai",draft:"typed",mapView:"overview",observedConversation:null,renderPos:{},T:32,events:[],setView:(...args)=>ctx.events.push(["view",...args]),setTab:n=>ctx.events.push(["tab",n]),renderUI:()=>ctx.events.push(["render"]),revealMapForObservation:()=>ctx.events.push(["reveal"]),conversationObservation:(_w,_p,id)=>id===1?{ids:["xi","bai"]}:null});
 vm.runInContext(piece("function observeResident(","function observedRoute("),ctx);
 ctx.observeResident("unknown");assert.equal(ctx.events.length,0);ctx.observeResident("xi");assert.equal(ctx.selected,"xi");assert.deepEqual(ctx.events,[["view","resident"],["tab","people"],["reveal"]]);assert.equal(ctx.W.player.x,12);assert.equal(ctx.W.player.y,12);
 ctx.events.length=0;ctx.observeLiveConversation(1);assert.deepEqual(ctx.events,[["view","resident",null,1],["render"],["reveal"]]);
 ctx.events.length=0;ctx.mapView="resident";ctx.observedConversation=1;ctx.observeLiveConversation(1);assert.deepEqual(ctx.events,[["view","follow"],["render"],["reveal"]]);
 assert.doesNotMatch(piece("function updateObserverHUD(","for(const [key,id] of Object.entries(VIEW_BUTTONS))"),/revealMap|scrollIntoView|scrollBy/);assert.match(client,/\$\("observerReturn"\)\.onclick=\(\)=>\{setView\("follow"\);renderUI\(\);revealMapForObservation\(\)\}/);
});
test("desktop independent scroll styles are scoped to nonpending wide layout, with aspect-safe map and accessible controls",()=>{
 const html=readFileSync("src/index.html","utf8");
 for(const id of ["mapPane","rightPane","residentPanel","worldFeedPanel","worldFeedBody","layoutToggle","feedToggle","content"])assert.equal((html.match(new RegExp('id="'+id+'"',"g"))||[]).length,1);
 assert.match(html,/@media\(min-width:911px\) and \(min-height:560px\)/);
 assert.match(html,/body:not\(\.world-pending\):not\(\.desktop-flow\)>main>#mapPane\{[^}]*overflow-y:auto/);
 assert.match(html,/body:not\(\.world-pending\):not\(\.desktop-flow\) #content,body:not\(\.world-pending\):not\(\.desktop-flow\) #worldFeedBody\{[^}]*overflow-y:auto/);
 assert.match(html,/\.world-pending main>\.panel/);assert.match(html,/canvas\{width:100%;height:auto;/);assert.match(html,/aria-controls="worldFeedBody"/);assert.match(html,/id="content" tabindex="0" role="region"/);
});

test("every playable panel has exactly one discoverable category, including previously nested exploration pages",()=>{
 const markup=readFileSync("src/index.html","utf8");
 const groups=[...markup.matchAll(/data-tab-group="([^"]+)"/g)].map(m=>m[1]);
 const entries=[...markup.matchAll(/data-tab="([^"]+)" data-group="([^"]+)"/g)].map(m=>[m[1],m[2]]);
 const expected=["people","schedule","needs","relations","memory","quests","mail","journal","bag","farm","fish","market","house","explore","place","collection","aquarium","witness","nature","fair","players","coop"];
 assert.equal(new Set(groups).size,5);assert.equal(entries.length,expected.length);
 assert.deepEqual(entries.map(e=>e[0]).sort(),expected.sort());
 assert.ok(entries.every(([,g])=>groups.includes(g)));
 for(const group of groups)assert.ok(entries.some(([,g])=>g===group));
 assert.equal((markup.match(/data-tab="[^"]+" data-group="[^"]+" aria-pressed="true"/g)||[]).length,1);
});

test("category navigation remembers each last panel and follows cross-category shortcuts without stale selection",()=>{
 const markup=readFileSync("src/index.html","utf8");
 const make=dataset=>({dataset,hidden:false,active:false,pressed:null,classList:{toggle(_key,value){this.owner.active=value}},setAttribute(_key,value){this.pressed=value}});
 const tabs=[...markup.matchAll(/data-tab="([^"]+)" data-group="([^"]+)"/g)].map(m=>make({tab:m[1],group:m[2]}));
 const groups=[...markup.matchAll(/data-tab-group="([^"]+)"/g)].map(m=>make({tabGroup:m[1]}));
 for(const b of [...tabs,...groups])b.classList.owner=b;
 const panel={scrollTop:45};let renders=0,polls=0;
 const context=vm.createContext({tab:"people",desktopSplitLayout:()=>true,document:{querySelectorAll:s=>s==="[data-tab]"?tabs:groups},$:()=>panel,renderPanel:()=>renders++,pollPresence:()=>polls++,pollPublicChat:()=>polls++});
 vm.runInContext(piece("const lastCategoryTab=","function renderClimate()"),context);
 const run=s=>vm.runInContext(s,context);
 const check=(id,group)=>{assert.equal(run("tab"),id);assert.deepEqual(tabs.filter(t=>!t.hidden).map(t=>t.dataset.group),tabs.filter(t=>t.dataset.group===group).map(()=>group));assert.deepEqual(tabs.filter(t=>t.active&&t.pressed==="true").map(t=>t.dataset.tab),[id]);assert.deepEqual(groups.filter(g=>g.active&&g.pressed==="true").map(g=>g.dataset.tabGroup),[group]);};
 run('syncTabSelection(tab)');check("people","residents");
 run('setTab("nature")');check("nature","discover");assert.equal(panel.scrollTop,0);
 run('setCategory("residents")');check("people","residents");
 run('setTab("schedule");setCategory("discover")');check("nature","discover");
 run('setCategory("residents")');check("schedule","residents");
 run('setCategory("multiplayer")');check("players","multiplayer");assert.equal(polls,2);
 run('setTab("witness")');check("witness","discover");
 const count=renders;run('setTab("no-such-panel");setCategory("no-such-category")');check("witness","discover");assert.equal(renders,count);
});

test("gameplay finder indexes actual panels, keyword rank and world-specific availability without exposing puzzle answers",()=>{
 const ctx=vm.createContext({}),nav=readFileSync("src/navigation.js","utf8"),html=readFileSync("src/index.html","utf8");
 vm.runInContext(nav.slice(nav.indexOf("const GAMEPLAY_INDEX="))+"\nthis.index=GAMEPLAY_INDEX;this.search=gameplaySearch",ctx);
 const all=JSON.parse(JSON.stringify(ctx.search("","public")));assert.equal(all.length,70);assert.equal(new Set(all.map(r=>r.id)).size,all.length);
 const titles=rows=>JSON.parse(JSON.stringify(rows)).map(r=>r.id);
 assert.equal(titles(ctx.search("齿轮工坊传动拼图","public"))[0],"workshopCircuit");
 assert.equal(titles(ctx.search("橙璃的街区生活档案","public"))[0],"districtStory");
 assert.equal(titles(ctx.search("星旅纪念架","public"))[0],"medalShelf");
 assert.equal(titles(ctx.search("五鱼放流手册","public"))[0],"fishRelease");
 assert.equal(titles(ctx.search("月铃花束","public"))[0],"moonBouquet");
 assert.equal(titles(ctx.search("双旅人月铃花台","public"))[0],"flowerStand");assert.equal(ctx.search("双旅人月铃花台","private")[0].available,false);
 assert.equal(titles(ctx.search("星谱分享","public"))[0],"stars");
 assert.equal(titles(ctx.search("东溪定向漫跑","public"))[0],"east");
 assert.equal(titles(ctx.search("野餐","private"))[0],"picnic");
 for(const term of ["星灯邮袋接力","邮袋","接力"]){assert.equal(titles(ctx.search(term,"public"))[0],"postRelay");assert.equal(ctx.search(term,"private")[0].available,false);}
 assert.equal(titles(ctx.search("邮局","public"))[0],"mail");
 assert.equal(titles(ctx.search("居民池畔小憩","public"))[0],"residentBench");
 assert.equal(ctx.search("居民池畔小憩","private")[0].available,true);
 assert.equal(titles(ctx.search("居民果园星莓简食","private"))[0],"residentFruit");
 assert.equal(titles(ctx.search("潮岸双潮相测绘","private"))[0],"tideSurvey");
 assert.equal(titles(ctx.search("星羽雀停栖小游戏","private"))[0],"petPerch");
 assert.equal(titles(ctx.search("居民记忆检索预览","public"))[0],"memoryInspect");
 assert.equal(titles(ctx.search("旅人步行足迹地图","private"))[0],"walkAtlas");
 assert.equal(titles(ctx.search("今日可玩清单","public"))[0],"todayOpportunity");assert.equal(ctx.search("今日可玩清单","private")[0].available,true);
 assert.equal(titles(ctx.search("夜铃共绘星图注记","public"))[0],"residentAtlasAnnotation");assert.equal(ctx.search("夜铃共绘星图注记","private")[0].available,false);
 assert.equal(titles(ctx.search("星光邮局分拣小游戏","public"))[0],"postSort");assert.equal(ctx.search("星光邮局分拣小游戏","private")[0].available,true);
 assert.equal(titles(ctx.search("居民七日步行日历","public"))[0],"residentWalkDay");assert.equal(ctx.search("居民七日步行日历","private")[0].available,true);
 assert.equal(titles(ctx.search("四季星图双旅人共绘","public"))[0],"starAtlas");assert.equal(ctx.search("四季星图双旅人共绘","private")[0].available,false);

 assert.ok(titles(ctx.search("图书馆 读书","public")).includes("shelf"));
 assert.ok(titles(ctx.search("ＮＰＣ 需求","private")).includes("needs"));
 assert.equal(ctx.search("不存在的玩法","public").length,0);
 assert.equal(ctx.search("月影旅人荐书架","private")[0].available,false);
 assert.equal(ctx.search("月湾灯道","private")[0].available,true);
 assert.ok(all.every(r=>html.includes('data-tab="'+r.tab+'"')));
 for(const r of all.filter(r=>r.selector)){
  const sel=r.selector;if(sel.startsWith("#"))assert.ok(client.includes('id="'+sel.slice(1)+'"'),r.name);
  else if(sel.startsWith('[aria-label='))assert.ok(client.includes(sel.slice(1,-1)),r.name);
  else if(sel.startsWith("."))assert.ok(client.includes(sel.slice(1)),r.name);
  else assert.ok(client.includes(sel.slice(1,-1)),r.name);
 }
 assert.equal((html.match(/id="gameplayFinder"/g)||[]).length,1);
 assert.match(html,/id="gameplayQuery" type="search"/);
 assert.match(html,/\.world-pending \.gameplay-finder/);
});

test("gameplay finder actual controller opens existing target only, preserves player and rejects disabled private entries",()=>{
 const calls=[],handlers={},markup=readFileSync("src/navigation.js","utf8"),player={x:12,y:12,coins:30},target={setAttribute:(...x)=>calls.push(["attribute",...x]),focus:x=>calls.push(["focus",x]),scrollIntoView:x=>calls.push(["scroll",x])};
 const node=(id,extra={})=>({id,open:false,hidden:false,value:"",textContent:"",innerHTML:"",addEventListener:(n,f)=>handlers[id+":"+n]=f,...extra});
 const content={scrollTop:100,querySelector:s=>["#restBenchPanel","#coop-post-relay","#residentBenchPanel"].includes(s)?target:null,focus:x=>calls.push(["contentFocus",x]),scrollIntoView:x=>calls.push(["contentScroll",x])};
 const box=node("gameplayFinder",{querySelector:()=>({focus:()=>calls.push(["summaryFocus"])})}),input=node("gameplayQuery"),host=node("gameplayResults",{querySelectorAll:()=>[]}),status=node("gameplayStatus");
 const c=vm.createContext({W:{player},worldMode:"private",$:id=>({gameplayFinder:box,gameplayQuery:input,gameplayResults:host,gameplayStatus:status,content})[id],esc:x=>x,setTab:t=>calls.push(["tab",t]),show:s=>calls.push(["show",s])});
 vm.runInContext(markup.slice(markup.indexOf("const GAMEPLAY_INDEX="))+piece("let gameplayFinderWorld=null;","function renderUI()"),c);
 const run=s=>vm.runInContext(s,c);
 run("updateGameplayFinder()");box.open=true;input.value="野餐";run("updateGameplayFinder()");assert.match(host.innerHTML,/三处静坐与野餐手册/);
 const old=host.innerHTML;run("updateGameplayFinder()");assert.equal(host.innerHTML,old);
 assert.equal(run('openGameplayEntry("picnic")'),true);assert.deepEqual(calls.map(x=>x[0]),["tab","attribute","attribute","focus","scroll"]);assert.equal(box.open,false);assert.deepEqual(player,{x:12,y:12,coins:30});
 assert.equal(run('openGameplayEntry("shelf")'),false);assert.equal(run('openGameplayEntry("postRelay")'),false);assert.equal(calls.length,5);
 assert.equal(run('openGameplayEntry("residentBench")'),true);assert.deepEqual(calls.slice(5).map(x=>x[0]),["tab","attribute","attribute","focus","scroll"]);
 c.worldMode="public";box.open=true;input.value="野餐";run("updateGameplayFinder()");assert.equal(box.open,false);assert.equal(input.value,"");
 const prior=calls.length;assert.equal(run('openGameplayEntry("postRelay")'),true);assert.deepEqual(calls.slice(prior).map(x=>x[0]),["tab","attribute","attribute","focus","scroll"]);assert.deepEqual(player,{x:12,y:12,coins:30});
 assert.equal(run('openGameplayEntry("fish")'),true);assert.equal(content.scrollTop,0);
 c.W=null;run("updateGameplayFinder()");assert.equal(box.hidden,true);assert.equal(run('openGameplayEntry("fish")'),false);
});

// Render the actual original ground rectangles into a tiny in-memory pixel
// surface. The animation mask is built only from the final visible colours,
// not from an approximate collision rectangle under the boat or bridges.
test("water motion envelopes use visible pixels in all four water regions and never cover original props",()=>{
 const width=68*32,height=42*32,pixels=new Uint8Array(width*height*4),ctx=vm.createContext({T:32,C:68,R:42,ctx:{},pixels,width,height,
  rect:(_g,x,y,w,h,color)=>{const rgb=/^#[a-f0-9]{6}$/i.test(color)?parseInt(color.slice(1),16):0;for(let yy=Math.max(0,Math.floor(y));yy<Math.min(height,Math.ceil(y+h));yy++)for(let xx=Math.max(0,Math.floor(x));xx<Math.min(width,Math.ceil(x+w));xx++){const i=(yy*width+xx)*4;pixels[i]=rgb>>16; pixels[i+1]=(rgb>>8)&255;pixels[i+2]=rgb&255;pixels[i+3]=255;}}
 });
 const adventureClient=readFileSync("src/adventure-client.js","utf8");
 vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/adventure.js","utf8")+"\n"+adventureClient.slice(adventureClient.indexOf("function adventureTerrainRects("),adventureClient.indexOf("function drawAdventureMonster("))+"\n"+piece("function rnd(","\n")+"\n"+piece("const LAND_PALETTES=","const ground=document.createElement"),ctx);
 for(const season of ["spring","summer","autumn","winter"]){
  ctx.season=season;const anchors=vm.runInContext("mapArtSeason=season;mapBase();buildWaterSurfaceAnchors(pixels,width,height)",ctx),kinds=Object.fromEntries(["river","pond","spring","sea"].map(k=>[k,anchors.filter(a=>a.kind===k).length]));
  // A later flower-valley layer must not overwrite the new highland's
  // original terrain, and the normal flower slope remains outside it.
  const index=((4*32+1)*width+63*32+1)*4,highlandBase=vm.runInContext('parseInt(adventureTerrainRects(63,4,mapArtSeason,false)[0].color.slice(1),16)',ctx);
  assert.equal((pixels[index]<<16)|(pixels[index+1]<<8)|pixels[index+2],highlandBase);
  assert.equal(vm.runInContext('adventureZoneAt({x:63,y:10})',ctx),null);
  assert.ok(kinds.river>=60,JSON.stringify(kinds));assert.ok(kinds.pond>=6,JSON.stringify(kinds));assert.ok(kinds.spring>=4,JSON.stringify(kinds));assert.ok(kinds.sea>=60,JSON.stringify(kinds));assert.ok(anchors.length<250);
  for(const a of anchors){const x=Math.floor(a.x/32),y=Math.floor(a.y/32);assert.ok(a.x+a.w<=(x+1)*32&&a.y+a.h<=(y+1)*32);
   if(a.kind==="river")assert.ok(vm.runInContext(`!mapPassable(${x},${y})` ,ctx));
   if(a.kind==="pond")assert.ok(y>=15,"pond animation never crosses the dry north bank");
   // Inspect every reserved pixel: all motion frames are contained here.
   ctx.kind=a.kind;const inks=new Set(vm.runInContext("WATER_INKS[kind].map(c=>parseInt(c.slice(1),16))",ctx));for(let yy=a.y;yy<a.y+a.h;yy++)for(let xx=a.x;xx<a.x+a.w;xx++){const i=(yy*width+xx)*4;assert.ok(inks.has((pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2]));}
  }
  ctx.anchors=anchors;const sample=vm.runInContext('waterSurfaceStrokes(anchors,"rain",375,false)',ctx);for(const r of sample)assert.ok(anchors.some(a=>a.kind===r.kind&&r.x>=a.x&&r.y>=a.y&&r.x+r.w<=a.x+a.w&&r.y+r.h<=a.y+a.h));
 }
});
test("water animation is deterministic, weather-sensitive, camera-culled and still under reduced motion without writing saves",()=>{
 const ctx=vm.createContext({T:32,C:68,R:42});vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+piece("const WATER_INKS=","function mapBase("),ctx);
 ctx.anchors=[{kind:"river",x:32,y:32,w:24,h:10,seed:2},{kind:"sea",x:320,y:1280,w:24,h:10,seed:6},{kind:"spring",x:1696,y:192,w:24,h:10,seed:11}];
 const run=s=>JSON.parse(JSON.stringify(vm.runInContext(s,ctx)));
 const clear=run('waterSurfaceStrokes(anchors,"clear",0)'),later=run('waterSurfaceStrokes(anchors,"clear",500)');assert.notDeepEqual(clear,later);assert.deepEqual(run('waterSurfaceStrokes(anchors,"clear",50)'),clear);
 assert.deepEqual(run('waterSurfaceStrokes(anchors,"clear",0,true)'),run('waterSurfaceStrokes(anchors,"clear",987654,true)'));
 assert.notDeepEqual(run('waterSurfaceStrokes(anchors,"snow",500)'),later);const rain=run('waterSurfaceStrokes(anchors,"rain",500)');assert.equal(rain.length,11);
 const clipped=run('waterSurfaceStrokes(anchors,"rain",500,false,{left:0,right:100,top:0,bottom:100})');assert.equal(clipped.length,5);assert.ok(clipped.every(r=>r.kind==="river"));
 for(let t=0;t<32;t++){ctx.t=t*125;for(const r of run('waterSurfaceStrokes(anchors,"rain",t)')){assert.ok(r.alpha>=0&&r.alpha<=1);assert.ok(ctx.anchors.some(a=>a.kind===r.kind&&r.x>=a.x&&r.y>=a.y&&r.x+r.w<=a.x+a.w&&r.y+r.h<=a.y+a.h));}}
 assert.match(client,/ctx\.drawImage\(ground,0,0\);drawWaterSurface\(climate,now\);drawBreeze\(climate,now\);drawFootfall\(\)/);
 assert.match(client,/waterSurfaceStrokes\(waterSurfaceAnchors,climate\.weather,now,reducedMotion\.matches,bounds\)/);
 assert.doesNotMatch(piece('function drawWaterSurface(',"let breezeMotion="),/fetch\(|\bact\(|advanceLife|sessionStorage/);assert.match(readFileSync("src/index.html","utf8"),/id="waterMotionToggle"[^>]*aria-pressed="true"/);
});


test("private room move controller selects locally, sends exact verified source and target once, cancels and discards stale selection",async()=>{
 const placements={"1,1":"chest","2,1":"homeAquarium","3,1":"chest"},requests=[],focus=[],ctx=vm.createContext({W:{player:{x:5,y:15}},worldMode:"public",tab:"house",busy:false,heldKeys:new Map(),playerTraveling:()=>false,houseView:()=>({placements}),landmarkNear:()=>true,HOUSE:{location:"cottage",reserved:{"0,0":"bed","2,3":"door"}},houseCell:(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<5&&y>=0&&y<4?x+","+y:null,renderPanel(){},document:{querySelector:s=>({focus:()=>focus.push(s)})},act:async(type,data)=>{requests.push([type,data]);return true}});
 vm.runInContext(piece("let houseTool=null,houseMoveSelection=null;","let exploreFilter="),ctx);const run=code=>vm.runInContext(code,ctx);
 run('selectHouseTool("move")');await ctx.selectHouseCell(0,0,null);await ctx.selectHouseCell(4,0,null);assert.equal(requests.length,0);await ctx.selectHouseCell(1,1,"chest");assert.equal(run("houseMoveSelection.item"),"chest");assert.equal(requests.length,0);await ctx.selectHouseCell(3,1,"chest");assert.equal(requests.length,0);await ctx.selectHouseCell(2,1,"homeAquarium");assert.deepEqual(JSON.parse(JSON.stringify(requests[0])),["house",{operation:"relocate",fromX:1,fromY:1,x:2,y:1,item:"chest",targetItem:"homeAquarium"}]);assert.equal(run("houseMoveSelection"),null);
 await ctx.selectHouseCell(1,1,"chest");await ctx.selectHouseCell(1,1,"chest");assert.equal(run("houseMoveSelection"),null);assert.equal(requests.length,1);await ctx.selectHouseCell(1,1,"chest");ctx.worldMode="private";assert.equal(ctx.houseMoveSource({placements}),null);
 await ctx.selectHouseCell(1,1,"chest");ctx.W.player.x=6;assert.equal(ctx.houseMoveSource({placements}),null);await ctx.selectHouseCell(2,1,"homeAquarium");placements["2,1"]="lamp";assert.equal(ctx.houseMoveSource({placements}),null);await ctx.selectHouseCell(2,1,"homeAquarium");assert.equal(run("houseMoveSelection"),null);
 await ctx.selectHouseCell(1,1,"chest");ctx.clearHouseMove();assert.equal(run("houseTool"),null);assert.equal(run("houseMoveSelection"),null);assert.equal(requests.length,1);assert.ok(focus.length>=5);assert.match(piece("function apply(j)","async function getState()"),/old\.player\.x!==j\.world\.player\.x\|\|old\.player\.y!==j\.world\.player\.y\)\)clearHouseMove\(\)/);
});

test("postal relay cooperative HUD opens a refreshed card without moving, joining or switching world",async()=>{
 const calls=[],target={setAttribute:(...x)=>calls.push(["attribute",...x]),focus:x=>calls.push(["focus",x]),scrollIntoView:x=>calls.push(["scroll",x])};
 const context=vm.createContext({W:{postRelay:{phase:"offer",role:null,approachSteps:4}},worldMode:"public",worldEpoch:4,busy:false,heldKeys:new Set(),playerTraveling:()=>false,presenceData:{},currentCoopSignals:()=>[{kind:"post-relay"}],
  getState:async()=>{calls.push(["sync"]);return true},setTab:t=>calls.push(["tab",t]),$:id=>id==="coop-post-relay"?target:null,show:s=>calls.push(["show",s])});
 vm.runInContext(piece("async function openCoopSignal(kind){","function freshVisitorSeat"),context);
 await vm.runInContext('openCoopSignal("post-relay")',context);
 assert.deepEqual(calls.map(x=>x[0]),["sync","tab","attribute","focus","scroll"]);assert.equal(context.W.postRelay.phase,"offer");
 context.W.postRelay.approachSteps=null;calls.length=0;await vm.runInContext('openCoopSignal("post-relay")',context);assert.deepEqual(calls.map(x=>x[0]),["sync","tab","attribute","focus","scroll","show"]);
 context.worldMode="private";calls.length=0;await vm.runInContext('openCoopSignal("post-relay")',context);assert.deepEqual(calls,[]);
});

test("cooperative HUD countdown and busy changes keep the same actionable button and click binding",()=>{
 let rebuilds=0,button,remaining,markup="",opened=[],rows=[{kind:"post-relay",placeId:"plaza",label:"星灯邮袋交接",remaining:90}];
 const host={get innerHTML(){return markup},set innerHTML(v){markup=v;rebuilds++;button=v?{dataset:{coopSignal:"post-relay"},disabled:false}:null;remaining=v?{textContent:""}:null},
  querySelectorAll:()=>button?[button]:[],querySelector:s=>s.includes("data-coop-remaining")?remaining:button};
 const panel={hidden:false},ctx=vm.createContext({$:id=>id==="coopSignals"?panel:host,W:{},worldMode:"public",document:{hidden:false},presenceData:{},currentCoopSignals:()=>rows,busy:false,playerTraveling:()=>false,heldKeys:new Set(),sites:{plaza:{name:"星灯广场"}},esc:x=>x,openCoopSignal:k=>opened.push(k)});
 vm.runInContext(piece("function updateCoopSignalHUD(){","async function openCoopSignal(kind){"),ctx);
 const run=()=>vm.runInContext("updateCoopSignalHUD()",ctx);run();const first=button;
 assert.equal(rebuilds,1);assert.match(remaining.textContent,/90 秒/);
 rows[0].remaining=89;run();assert.equal(button,first);assert.equal(rebuilds,1);assert.match(remaining.textContent,/89 秒/);
 ctx.busy=true;run();assert.equal(button,first);assert.equal(button.disabled,true);ctx.busy=false;run();assert.equal(button.disabled,false);button.onclick();assert.deepEqual(opened,["post-relay"]);
 rows=[];run();assert.equal(rebuilds,2);assert.equal(panel.hidden,true);assert.equal(button,null);
});

test("memory inspect client rejects in-flight replies from an old world or resident",async()=>{
 let release;const first=new Promise(r=>release=r);
 const ctx=vm.createContext({W:{},tab:"memory",worldEpoch:1,selected:"bai",worldMode:"public",rev:1,playerRev:2,AbortSignal,fetch:()=>first,renderPanel(){},esc:s=>String(s).replace(/</g,"&lt;"),dt:n=>String(n)});
 vm.runInContext(client.slice(client.indexOf("let memoryInspectState=null;"),client.indexOf("function renderPanel(){"))+"\nthis.state=currentMemoryInspect;this.submit=submitMemoryInspect;this.render=memoryInspectHTML",ctx);
 const start=ctx.state();start.query="星光故事集";const pending=ctx.submit();assert.equal(start.pending,true);
 ctx.worldEpoch=2;ctx.worldMode="private";const other=ctx.state();assert.notEqual(other,start);assert.equal(other.query,"");release({ok:true,json:async()=>({npc:"bai",world:"public",minute:480,revision:1,playerRevision:2,count:1,rows:[{text:"不应出现在个人档"}]})});await pending;
 assert.equal(other.result,null);assert.ok(!ctx.render().includes("不应出现在个人档"));
 ctx.fetch=async()=>({ok:true,json:async()=>({npc:"bai",world:"private",minute:480,revision:1,playerRevision:null,kind:"对话证据",count:1,rows:[{eventId:1,at:480,type:"quest",scope:"private",text:"<script>",retained:true}]})});other.query="故事集";await ctx.submit();assert.ok(ctx.render().includes("&lt;script>"));ctx.rev=2;assert.ok(ctx.render().includes("上次检索快照"));
 ctx.selected="cheng";assert.equal(ctx.state().query,"");assert.equal(ctx.state().result,null);
});

test("seasonal breeze reserves actual grass in four districts, not static structures, water, paths or props",()=>{
 const width=68*32,height=42*32,pixels=new Uint8Array(width*height*4),ctx=vm.createContext({T:32,C:68,R:42,ctx:{},pixels,width,height,
  rect:(_g,x,y,w,h,color)=>{const rgb=/^#[a-f0-9]{6}$/i.test(color)?parseInt(color.slice(1),16):0;for(let yy=Math.max(0,Math.floor(y));yy<Math.min(height,Math.ceil(y+h));yy++)for(let xx=Math.max(0,Math.floor(x));xx<Math.min(width,Math.ceil(x+w));xx++){const i=(yy*width+xx)*4;pixels[i]=rgb>>16;pixels[i+1]=(rgb>>8)&255;pixels[i+2]=rgb&255;pixels[i+3]=255;}}
 });
 const adventureClient=readFileSync("src/adventure-client.js","utf8");
 vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/adventure.js","utf8")+"\n"+adventureClient.slice(adventureClient.indexOf("function adventureTerrainRects("),adventureClient.indexOf("function drawAdventureMonster("))+"\n"+piece("function rnd(","\n")+"\n"+piece("const LAND_PALETTES=","const ground=document.createElement"),ctx);
 for(const season of ["spring","summer","autumn","winter"]){
  ctx.season=season;const anchors=vm.runInContext("mapArtSeason=season;mapBase();buildBreezeAnchors(pixels,width,height,season)",ctx);
  if(season==="winter"){assert.equal(anchors.length,0);continue}
  const zones=Object.fromEntries(["garden","park","meadow","forest"].map(k=>[k,anchors.filter(a=>a.zone===k).length]));
  assert.ok(Object.values(zones).every(n=>n>=3),JSON.stringify(zones));assert.ok(anchors.length<=180);
  const colors=new Set(vm.runInContext("LAND_PALETTES[season].grass.map(c=>parseInt(c.slice(1),16))",ctx));
  for(const a of anchors){for(let yy=a.y;yy<a.y+a.h;yy++)for(let xx=a.x;xx<a.x+a.w;xx++){const i=(yy*width+xx)*4;assert.ok(colors.has((pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2]));}}
  ctx.anchors=anchors;const strokes=vm.runInContext('breezeStrokes(anchors,{season,weather:"clear",night:false},1500)',ctx);
  assert.equal(strokes.length,anchors.length*3);for(const r of strokes)assert.ok(anchors.some(a=>a.zone===r.zone&&r.x>=a.x&&r.y>=a.y&&r.x+r.w<=a.x+a.w&&r.y+r.h<=a.y+a.h));
 }
});
test("breeze colors and time vary, camera clips, reduced motion is static and storm/night/winter quiet",()=>{
 const ctx=vm.createContext({T:32,C:68,R:42,anchors:[{zone:"park",x:80,y:80,w:20,h:18,seed:12},{zone:"forest",x:1700,y:900,w:20,h:18,seed:21}]});
 vm.runInContext(piece("const BREEZE_ZONES=","function mapBase("),ctx);
 const run=s=>JSON.parse(JSON.stringify(vm.runInContext(s,ctx)));
 const clear=run('breezeStrokes(anchors,{season:"spring",weather:"clear",night:false},0)');
 assert.notDeepEqual(clear,run('breezeStrokes(anchors,{season:"spring",weather:"clear",night:false},1500)'));
 assert.deepEqual(run('breezeStrokes(anchors,{season:"spring",weather:"clear",night:false},0,true)'),run('breezeStrokes(anchors,{season:"spring",weather:"clear",night:false},10000,true)'));
 assert.notDeepEqual(clear.map(r=>r.color),run('breezeStrokes(anchors,{season:"autumn",weather:"clear",night:false},0)').map(r=>r.color));
 for(const c of [{season:"winter",weather:"clear",night:false},{season:"spring",weather:"rain",night:false},{season:"spring",weather:"snow",night:false},{season:"spring",weather:"clear",night:true}]){ctx.c=c;assert.deepEqual(run("breezeStrokes(anchors,c,1000)"),[])}
 const near=run('breezeStrokes(anchors,{season:"spring",weather:"cloud",night:false},0,false,{left:0,right:200,top:0,bottom:200})');assert.equal(near.length,3);assert.ok(near.every(r=>r.zone==="park"&&r.alpha>=0&&r.alpha<=1));
 for(let t=0;t<32;t++){ctx.t=t*140;for(const r of run('breezeStrokes(anchors,{season:"autumn",weather:"clear",night:false},t)'))assert.ok(ctx.anchors.some(a=>a.zone===r.zone&&r.x>=a.x&&r.y>=a.y&&r.x+r.w<=a.x+a.w&&r.y+r.h<=a.y+a.h))}
 assert.match(client,/breezeStrokes\(breezeAnchors,climate,now,reducedMotion\.matches,bounds\)/);
 assert.doesNotMatch(piece('function drawBreeze(',"// Original seasonal pennants"),/fetch\(|\bact\(|advanceLife|sessionStorage/);
 assert.match(readFileSync("src/index.html","utf8"),/id="breezeMotionToggle"[^>]*aria-pressed="true"/);
});

test("fixed quick phrase bubbles render crisp selectable text only for another sender, with no automatic move",()=>{
 const ctx=vm.createContext({});
 const rel=readFileSync("src/relationships.js","utf8");vm.runInContext(rel.slice(rel.indexOf("const PUBLIC_EMOTES="),rel.indexOf("const PUBLIC_EMOTE_TTL_MS="))+"\nthis.presets=PUBLIC_EMOTES",ctx);
 for(const id of ["together","play","wait"]){assert.equal(ctx.presets[id].phrase,true);assert.ok(ctx.presets[id].icon.length<=5);assert.match(readFileSync("src/index.html","utf8"),new RegExp('data-map-emote="'+id+'"'))}
 const draw=piece("function drawActorEmote(", '$("publicEmoteBar").querySelectorAll');assert.match(draw,/interactive=!!preset\.phrase&&n\.id!=="player"/);assert.match(draw,/expiresAt>Date\.now\(\).*selectVisitorMeetup\(sender/);assert.doesNotMatch(draw,/act\(|goVisitorMeetup\(/);
 assert.match(readFileSync("src/index.html","utf8"),/button\.actor-emote\.actor-phrase\{pointer-events:auto/);
});

test("resident route layer has accessible toggle, read-only observer controls and keeps player/selected routes above overview",()=>{
 const html=readFileSync("src/index.html","utf8"),legend=piece("function updateResidentTravelLegend()","function drawResidentTravelLayer()"),draw=piece("function drawResidentTravelLayer()","let walkAtlasMode=");
 assert.match(html,/id="residentTravelToggle"[^>]*aria-pressed="false"/);assert.match(html,/aria-label="全镇居民实时路线"/);assert.match(legend,/currentResidentTravel\(\)\.some/);assert.match(legend,/observeResident\(b\.dataset\.residentRoute\)/);assert.doesNotMatch(legend,/act\(|fetch\(|goVisitorMeetup\(/);
 assert.match(draw,/mapView==="resident"/);assert.match(draw,/ctx\.moveTo\(r\.x\*T\+16,r\.y\*T\+16\)/);assert.match(draw,/ctx\.setLineDash/);assert.doesNotMatch(draw,/advanceLife|act\(|fetch\(|sessionStorage|walkRoutes/);
 assert.match(client,/drawResidentTravelLayer\(\);drawNavigationRoute\(\);drawObservedRoute\(\);/);
});

test("resident live route rows retain exact focused and pointer-target nodes across ticks and expose dynamic step descriptions",()=>{
 const doc={activeElement:null};let writes=0;
 class Node{
  constructor(tag){this.tag=tag;this.parent=null;this.children=[];this.attrs=new Map();this.dataset={};this.style={setProperty:(k,v)=>this.attrs.set(k,v)};this._text="";this.hidden=false}
  get textContent(){return this._text}set textContent(v){this._text=v;writes++}
  get childElementCount(){return this.children.length}
  append(...nodes){for(const n of nodes){n.remove();this.children.push(n);n.parent=this}}
  remove(){if(this.parent){this.parent.children=this.parent.children.filter(n=>n!==this);this.parent=null;if(doc.activeElement===this)doc.activeElement=null}}
  replaceChildren(){for(const n of [...this.children])n.remove()}
  contains(n){return n===this||this.children.some(c=>c.contains(n))}
  setAttribute(k,v){this.attrs.set(k,v)}getAttribute(k){return this.attrs.get(k)??null}
  focus(options){this.focusOptions=options;doc.activeElement=this}
 }
 doc.createElement=tag=>new Node(tag);
 const list=new Node("div"),label=new Node("b"),toggle=new Node("button"),host=new Node("div"),outside=new Node("input"),observed=[];
 host.append(label,list);
 const c=vm.createContext({document:doc,$:id=>({residentTravelLegend:host,residentTravelRows:list,residentTravelToggle:toggle,residentTravelCount:label}[id]),worldEpoch:0,W:{},worldRows:[],observed,observeResident:id=>observed.push(id),residentTravelLayer:()=>c.worldRows});
 vm.runInContext(piece("let residentTravelMode=","function drawResidentTravelLayer()"),c);const run=x=>vm.runInContext(x,c);
 const row=(id,steps,place="星灯广场")=>({id,name:id==="post"?"小邮":"绘溪",steps,place,kind:"rule",origin:"规则生活安排"});
 const update=rows=>{c.worldRows=rows;c.W={};run("updateResidentTravelLegend()")};
 c.worldRows=[row("post",5),row("hui",7)];run("residentTravelMode=true;updateResidentTravelLegend()");
 const [post,hui]=list.children;post.focus({preventScroll:true});const initialWrites=writes;
 update([row("post",5),row("hui",7)]);assert.equal(writes,initialWrites);
 update([row("hui",3),row("post",5)]);assert.deepEqual(list.children,[post,hui]);assert.equal(doc.activeElement,post);assert.equal(hui.children[1].textContent,"3 格 · 规则生活安排");
 assert.equal(post.getAttribute("aria-describedby"),post.children[1].id);assert.equal(post.children[1].textContent,"5 格 · 规则生活安排");
 update([row("hui",2),row("post",4,"星光邮局")]);assert.equal(doc.activeElement,post);assert.match(post.getAttribute("aria-label"),/星光邮局/);assert.equal(post.children[1].textContent,"4 格 · 规则生活安排");
 // An old pointer-down/keyboard target still identifies the same resident;
 // even when distances change and the order would otherwise reverse.
 post.onclick();assert.deepEqual(observed,["post"]);
 update([row("hui",1)]);assert.equal(doc.activeElement,toggle);assert.equal(toggle.focusOptions.preventScroll,true);assert.deepEqual(list.children,[hui]);post.onclick();assert.deepEqual(observed,["post"]);
 outside.focus({});update([]);assert.equal(doc.activeElement,outside);assert.equal(list.children[0].textContent,"当前没有可核实的在途居民。");const empty=list.children[0];update([]);assert.equal(list.children[0],empty);
 update([row("post",6)]);const fresh=list.children[0];assert.notEqual(fresh,post);assert.equal(doc.activeElement,outside);fresh.focus({});
 c.worldEpoch++;update([row("post",2)]);const otherWorld=list.children[0];assert.notEqual(otherWorld,fresh);assert.equal(doc.activeElement,toggle);fresh.onclick();assert.deepEqual(observed,["post"]);otherWorld.onclick();assert.deepEqual(observed,["post","post"]);
 otherWorld.focus({});run("residentTravelMode=false;updateResidentTravelLegend()");assert.equal(doc.activeElement,toggle);assert.equal(host.hidden,true);assert.equal(list.children.length,0);otherWorld.onclick();assert.equal(observed.length,2);
 assert.match(readFileSync("src/index.html","utf8"),/\.resident-route-chip:focus-visible\{outline:2px/);
});

test("workshop puzzle keyboard focus survives busy background renders and never crosses worlds or steals other focus",()=>{
 const body={},doc={body,activeElement:body};let panel,focusCount=0;
 const make=(disabled=false)=>{
  const cell={disabled,getAttribute:k=>k==="data-circuit-cell"?"2":null,focus:o=>{assert.equal(o.preventScroll,true);doc.activeElement=cell;focusCount++}};
  const p={contains:x=>x===cell||x===p,querySelector:sel=>sel.includes('="2"')&&!cell.disabled?cell:null,focus:o=>{assert.equal(o.preventScroll,true);doc.activeElement=p;focusCount++},cell};return p;
 };
 panel=make();const c=vm.createContext({document:doc,$:()=>panel,worldEpoch:0,tab:"house",busy:false});
 vm.runInContext(piece("let workshopCircuitFocusHold=","async function doWorkshopCircuit(b)"),c);const run=x=>vm.runInContext(x,c);
 doc.activeElement=panel.cell;run("captureWorkshopCircuitFocus()");panel=make(true);doc.activeElement=body;c.busy=true;run("restoreWorkshopCircuitFocus()");assert.equal(doc.activeElement,body);
 run("captureWorkshopCircuitFocus()");panel=make();c.busy=false;run("restoreWorkshopCircuitFocus()");assert.equal(doc.activeElement,panel.cell);assert.equal(focusCount,1);
 run("captureWorkshopCircuitFocus()");panel=make(true);doc.activeElement=body;c.busy=true;run("restoreWorkshopCircuitFocus()");const outside={};doc.activeElement=outside;c.busy=false;panel=make();run("captureWorkshopCircuitFocus();restoreWorkshopCircuitFocus()");assert.equal(doc.activeElement,outside);assert.equal(focusCount,1);
 doc.activeElement=panel.cell;run("captureWorkshopCircuitFocus()");panel=make(true);doc.activeElement=body;c.busy=true;run("restoreWorkshopCircuitFocus()");c.worldEpoch++;panel=make();c.busy=false;run("captureWorkshopCircuitFocus();restoreWorkshopCircuitFocus()");assert.equal(doc.activeElement,body);
 doc.activeElement=panel.cell;run("captureWorkshopCircuitFocus()");panel=make(true);doc.activeElement=body;run("restoreWorkshopCircuitFocus()");assert.equal(doc.activeElement,panel);
});

test("game-first follow camera fills responsive viewport with uniform scale and legal world bounds",()=>{
 const c=vm.createContext({});vm.runInContext(piece("function gameFollowCamera(","function relocateGameNode("),c);
 for(const [width,height] of [[1363,823],[390,739],[2560,1340],[5120,2880]])for(const [x,y] of [[16,16],[1100,670],[2160,1328]]){
  const v=c.gameFollowCamera({x,y},width,height,2176,1344);
  assert.ok(v.scale>=1.35&&Number.isFinite(v.scale));assert.ok(v.x>=0&&v.y>=0);
  assert.ok(v.x+width/v.scale<=2176+1e-8&&v.y+height/v.scale<=1344+1e-8);
  assert.ok(x>=v.x&&x<=v.x+width/v.scale&&y>=v.y&&y<=v.y+height/v.scale);
  assert.equal(v.ox,0);assert.equal(v.oy,0);
 }
});
test("immersive shell moves original controls once, restores their anchors for pending and legacy, and keeps drawers local",()=>{
 const classes=new Set(),nodes=new Map(),changes=[],storage=new Map(),attrs=new Map();
 class Node {
  constructor(id,cls=""){this.id=id;this.className=cls;this.children=[];this.parentNode=null;this.hidden=false;this.dataset={};this.textContent="";this.classList={toggle:(k,v)=>v?classes.add(k):classes.delete(k),add:k=>classes.add(k),remove:k=>classes.delete(k)}}
  insertBefore(n,b){if(n.parentNode){const a=n.parentNode.children;a.splice(a.indexOf(n),1)}const i=b?this.children.indexOf(b):this.children.length;assert.ok(i>=0);this.children.splice(i,0,n);n.parentNode=this;return n}
  remove(){const a=this.parentNode.children;a.splice(a.indexOf(this),1);this.parentNode=null}
  get parentElement(){return this.parentNode}
  matches(selector){return selector.split(",").some(x=>x[0]==="#"?this.id===x.slice(1):x[0]==="."&&this.className.split(" ").includes(x.slice(1)))}
  querySelector(s){return this.children.find(x=>x.matches(s))}
  getBoundingClientRect(){return {width:1363,height:823}}
  setAttribute(k,v){attrs.set(this.id+"."+k,v)}
  focus(){changes.push("focus:"+this.id)}
 }
 const add=(id,cls="",parent=null)=>{const n=new Node(id,cls);nodes.set(id,n);if(parent)parent.insertBefore(n,null);return n};
 const body=add("body"),header=add("header","",body),pane=add("mapPane","",body),head=add("head","panelhead",pane),world=add("world","world-switch",pane),load=add("worldLoadCard","",pane),guide=add("starterJournal","",pane);
 const conversation=add("viewConversation","",world),frame=add("frame","mapframe",pane),box=add("box","mapbox",frame),canvas=add("map","",box);canvas.width=768;canvas.height=608;
 const quest=add("questNav","",pane),main=add("navMain","nav-main",quest),nav=add("navGo","",main);
 const near=add("nearbyBar","",pane);for(const id of ["nearbyLandmarkBar","nearbyTravelerBar","visitorMeetup","eventMapFocus","notice"])add(id,"",pane);
 const save=add("save","tag",header),model=add("modelTag","tag",header),foot=add("foot","foot",body);
 const settings=add("gameSettingsDrawer","",body);for(const id of ["gameSettingWorld","gameSettingCamera","gameSettingTravel","gameSettingSocial","gameSettingAdvanced"]){const group=add(id,"",settings);add(id+"Rows","game-setting-content",group)}
 for(const id of ["gameQuestHUD","gameInteraction","gameFollow","gameOverview","gameMini","gameZoom","miniPanel","gameReturn","gameWorldLabel","gameNews","gameSettingsOpen"])add(id);
 const tabs=["people","bag","quests","explore","players"].map(id=>{const n=add("dock-"+id);n.dataset.gameTab=id;return n});
 const sub=add("tab-place");sub.dataset={tab:"place",group:"discover"};
 const original=[...pane.children],originalHeader=[...header.children];
 const ctx=vm.createContext({W:{},worldMode:"public",gamePreferred:true,gameMounted:false,gameDrawer:null,gameDrawerTab:null,gameAnchors:[],tab:"people",mapView:"overview",canvas,ctx:{imageSmoothingEnabled:true},sessionStorage:{setItem:(k,v)=>storage.set(k,v)},document:{body,createComment:()=>new Node("anchor"),querySelector:()=>foot,querySelectorAll:s=>s==="[data-game-tab]"?tabs:s==="[data-tab]"?[sub]:[]},$:id=>nodes.get(id),
  setView:view=>{ctx.mapView=view;changes.push(view)},updateCamera:()=>changes.push("camera"),releaseKeys:()=>changes.push("release"),cancelAdventureKeyboard:()=>changes.push("cancelAttack"),adventureHeldAttack:{pointerId:1},renderPanel:()=>changes.push("renderPanel")});
 vm.runInContext(piece("function cancelPhysicalInput()",'window.addEventListener("blur",cancelPhysicalInput)') + piece("function gameShellActive()","function wireGameShell()"),ctx);const run=x=>vm.runInContext(x,ctx);
 run("syncGameShell()");assert.ok(classes.has("game-shell"));assert.equal(ctx.mapView,"follow");assert.equal(canvas.width,1363);assert.equal(canvas.height,823);assert.equal(ctx.ctx.imageSmoothingEnabled,false);
 assert.equal(world.parentNode.id,"gameSettingWorldRows");assert.equal(head.parentNode.id,"gameSettingCameraRows");assert.equal(quest.parentNode.id,"gameSettingTravelRows");assert.equal(nav.parentNode,main);assert.equal(main.parentNode.id,"gameQuestHUD");assert.equal(near.parentNode.id,"gameInteraction");assert.equal(conversation.parentNode.id,"gameInteraction");assert.equal(nodes.get("gameInteraction").children[0],conversation);
 const count=ctx.gameAnchors.length;run("syncGameShell()");assert.equal(ctx.gameAnchors.length,count);
 run('openGameDrawer("menu","place")');assert.ok(changes.includes("cancelAttack"));assert.ok(changes.includes("release"));assert.equal(ctx.adventureHeldAttack,null);assert.equal(attrs.get("dock-explore.aria-expanded"),"true");assert.ok(classes.has("game-menu-open"));run('openGameDrawer("settings")');assert.equal(attrs.get("dock-explore.aria-expanded"),"false");assert.ok(classes.has("game-settings-open"));run("closeGameDrawer({focus:true})");assert.equal(ctx.gameDrawer,null);assert.ok(!classes.has("game-settings-open"));assert.equal(changes.at(-1),"focus:map");
 ctx.W=null;run("syncGameShell()");assert.equal(ctx.gameAnchors.length,0);assert.deepEqual(pane.children,original);assert.deepEqual(header.children,originalHeader);assert.equal(main.parentNode,quest);assert.equal(conversation.parentNode,world);assert.equal(foot.parentNode,body);assert.equal(canvas.width,768);assert.equal(canvas.height,608);assert.ok(!classes.has("game-shell"));
 ctx.W={};ctx.worldMode="private";run("syncGameShell()");assert.equal(nodes.get("gameWorldLabel").textContent,"个人");run("setGamePreference(false)");assert.equal(storage.get("lumen-game-shell"),"0");assert.equal(nodes.get("gameReturn").hidden,false);assert.deepEqual(pane.children,original);assert.equal(changes.filter(x=>x==="renderPanel").length,1);run("setGamePreference(true)");assert.equal(storage.get("lumen-game-shell"),"1");assert.ok(classes.has("game-shell"));assert.equal(nodes.get("gameReturn").hidden,true);
});
test("game shell HTML has single authoritative gameplay controls and responsive scene and dock",()=>{
 const html=readFileSync("src/index.html","utf8");
 for(const id of ["map","worldPublic","worldPrivate","step","modeAI","content","navGo","gameDock","gameCamera","gameSettingsDrawer","gameMenuClose","gameReturn"])assert.equal((html.match(new RegExp('id="'+id+'"',"g"))||[]).length,1);
 assert.match(html,/grid-template-rows:54px minmax\(0,1fr\) auto/);assert.match(html,/body\.game-shell #map\{width:100%;height:100%;aspect-ratio:auto/);
 assert.match(html,/body\.game-shell\.game-menu-open/);assert.match(html,/body\.game-shell\.game-settings-open/);assert.match(html,/@media\(max-width:680px\)/);
 assert.match(client,/if\(typeof ResizeObserver==="function"\)new ResizeObserver\(resizeGameViewport\)/);assert.match(client,/gameDrawer.*e\.key==="Escape"/);
 assert.doesNotMatch(piece("function gameShellActive()","function wireGameShell()"),/fetch\(|act\(|localStorage/);
});


test("original building facade emblems and seasonal roof texture stay within each actual blocked footprint, windows and door",()=>{
 const c=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+piece("const FACADE_EMBLEMS=","function house(")+"\nthis.facades=MAP_CONFIG.buildings.map(b=>({b,spring:buildingFacadeRects(b[2],b[3],b[4],b[5],b[7],'spring'),winter:buildingFacadeRects(b[2],b[3],b[4],b[5],b[7],'winter')}));",c);
 const signatures=new Set();
 for(const {b,spring,winter} of c.facades){
  if(b[7]==="lighthouse"){assert.equal(spring.length,0);assert.equal(winter.length,0);continue;}
  const ww=b[2]*32,hh=b[3]*32;assert.ok(spring.length>40);assert.ok(winter.length>spring.length);assert.ok(winter.some(r=>r.kind==="snow"));assert.ok(!spring.some(r=>r.kind==="snow"));
  const sig=JSON.stringify(spring.filter(r=>r.kind==="glyph").map(r=>[r.x-ww/2,r.y,r.w,r.h]));assert.ok(!signatures.has(sig),b[7]);signatures.add(sig);
  for(const r of [...spring,...winter]){
   assert.ok([r.x,r.y,r.w,r.h].every(Number.isInteger));assert.ok(r.x>=0&&r.y>=0&&r.x+r.w<=ww&&r.y+r.h<=hh);assert.match(r.color,/^#[a-f0-9]{6}$/);
   for(const z of [24,ww-42])assert.ok(r.x+r.w<=z+3||r.x>=z+15||r.y+r.h<=42||r.y>=53,"window interior: "+b[7]+" "+JSON.stringify(r));
   assert.ok(r.x+r.w<=ww/2-7||r.x>=ww/2+7||r.y+r.h<=hh-24||r.y>=hh-3,"door interior: "+b[7]+" "+JSON.stringify(r));
  }
 }
 assert.equal(signatures.size,10);
 assert.match(client,/for\(const r of buildingFacadeRects\(w,h,roof,wall,type,mapArtSeason\)\)rect\(ctx,xx\+r.x,yy\+r.y/);
 assert.match(client,/id==="lighthouse"\?36:14/);
});

test("connected road textures preserve legal geography with three original surfaces and seasonal shoulders",()=>{
 const c=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+piece("function pathTile(","// Water art is read")+"\nthis.config=MAP_CONFIG;this.art=pathArtRects;this.kind=pathArtStyle;this.pass=mapPassable;this.road=pathTile;",c);
 const counts={plaza:0,street:0,trail:0};
 for(let y=0;y<c.config.height;y++)for(let x=0;x<c.config.width;x++){
  const kind=c.kind(x,y),spring=c.art(x,y,"spring"),winter=c.art(x,y,"winter");
  if(!c.road(x,y)||!c.pass(x,y)){assert.equal(kind,null);assert.equal(spring.length,0);continue;}
  counts[kind]++;assert.equal(spring[0].kind,"base");assert.deepEqual(spring,c.art(x,y,"spring"));
  for(const r of [...spring,...winter]){assert.ok([r.x,r.y,r.w,r.h].every(Number.isInteger));assert.ok(r.x>=0&&r.y>=0&&r.w>0&&r.h>0&&r.x+r.w<=32&&r.y+r.h<=32);assert.match(r.color,/^#[a-f0-9]{6}$/);}
  const sides=[[0,-1],[1,0],[0,1],[-1,0]].filter(([dx,dy])=>!c.road(x+dx,y+dy)).length;
  assert.equal(spring.filter(r=>r.kind==="edge").length,sides);
  assert.equal(winter.filter(r=>r.kind==="verge"&&r.color==="#d8e5e1").length,sides*4);
  assert.equal(spring.some(r=>r.kind==="stone"),kind!=="trail");
  assert.equal(spring.some(r=>r.kind==="gravel"),kind==="trail");
 }
 assert.ok(Object.values(counts).every(n=>n>10));
 assert.equal(c.kind(12,10),"plaza");assert.equal(c.kind(29,8),"street");assert.equal(c.kind(43,29),"trail");
 assert.equal(c.kind(15,21),null);assert.equal(c.kind(5,5),null);
 assert.match(client,/for\(const a of pathArtRects\(x,y,mapArtSeason\)\)rect\(ctx,xx\+a.x,yy\+a.y/);
});

test("pond bank is one continuous water body, with dry legal bank centers and seasonal decoration",()=>{
 const c=vm.createContext({T:32,C:68,R:42});vm.runInContext(piece("function pondArtRects(","const WATER_INKS=")+"\nthis.art=pondArtRects;",c);
 const raster=season=>{const a=c.art(season),p=Array.from({length:96},()=>Array(160).fill("land"));for(const r of a){
  assert.ok([r.x,r.y,r.w,r.h].every(Number.isInteger));assert.ok(r.x>=0&&r.y>=0&&r.x+r.w<=160&&r.y+r.h<=96);
  for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){assert.ok(y>=32&&y<64||y<32&&x>=32||y>=64&&x<128);p[y][x]=r.kind;}
 }return {a,p}};
 for(const season of ["spring","summer","autumn","winter"]){
  const {a,p}=raster(season),isWater=(x,y)=>["shallows","water","ripple"].includes(p[y]?.[x]);
  // Water at the old internal tile boundaries, with no separated pools.
  for(const x of [31,32,63,64,95,96,127,128])assert.ok(isWater(x,53),"seam "+x);
  for(let x=16;x<160;x+=32){assert.equal(p[16][x],"land");assert.equal(p[80][x],"land");}
  assert.ok(p.slice(0,32).every(row=>row.every(kind=>kind==="land")),"full walkable north bank stays dry");
  const all=[];for(let y=0;y<96;y++)for(let x=0;x<160;x++)if(isWater(x,y))all.push([x,y]);
  const seen=new Set(),q=[all[0]];for(let i=0;i<q.length;i++){const [x,y]=q[i],k=x+","+y;if(seen.has(k)||!isWater(x,y))continue;seen.add(k);q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}
  assert.equal(seen.size,all.length);assert.ok(all.length>5000);
  assert.equal(a.some(r=>r.kind==="lily"),season!=="winter");assert.equal(a.some(r=>r.color==="#f6bac2"),season==="summer");assert.equal(a.some(r=>r.color==="#dce6e0"),season==="winter");
 }
 assert.match(client,/for\(const a of pondArtRects\(mapArtSeason\)\)rect\(ctx,10\*T\+a.x,14\*T\+a.y/);
});

test("game view distance cycles locally without disturbing follow, resident observation, other modes or drawer",()=>{
 const nodes=new Map(),writes=[],attrs=[],c=vm.createContext({gameMounted:true,W:{},gameDrawer:null,mapView:"follow",sessionStorage:{getItem:()=>"invalid",setItem:(k,v)=>writes.push([k,v])},$:(id)=>{if(!nodes.has(id))nodes.set(id,{hidden:true,setAttribute:(k,v)=>attrs.push([id,k,v])});return nodes.get(id)},updateCamera:()=>writes.push("camera")});
 vm.runInContext(piece("function gameShellActive()","function relocateGameNode(")+piece("function updateGameCameraButtons()","function updateGameDrawer()"),c);
 const run=x=>vm.runInContext(x,c),btn=()=>nodes.get("gameZoom");
 run("updateGameCameraButtons()");assert.equal(btn().textContent,"视距 · 标准");assert.equal(btn().disabled,false);
 assert.equal(run("cycleGameZoom()"),true);assert.equal(btn().textContent,"视距 · 近");assert.equal(c.mapView,"follow");
 assert.equal(run("cycleGameZoom()"),true);assert.equal(btn().textContent,"视距 · 远");assert.equal(run("cycleGameZoom()"),true);assert.equal(btn().textContent,"视距 · 标准");
 for(const width of [390,1363,5120]){const values=[0,1,2].map(i=>c.gameZoomScale(width,i));assert.ok(values[0]<values[1]&&values[1]<values[2]);for(const zoom of values){const cam=c.gameFollowCamera({x:1216,y:700},width,739,2176,1344,zoom);assert.ok(cam.x>=0&&cam.x+width/cam.scale<=2176+1e-8&&cam.y+739/cam.scale<=1344+1e-8);}}
 c.mapView="resident";assert.equal(run("cycleGameZoom()"),true);assert.equal(c.mapView,"resident");
 c.gameDrawer="settings";assert.equal(run("cycleGameZoom()"),false);c.gameDrawer=null;
 for(const view of ["overview","survey","forest"]){c.mapView=view;run("updateGameCameraButtons()");assert.equal(btn().disabled,true);assert.equal(run("cycleGameZoom()"),false);assert.equal(c.mapView,view);}
 c.mapView="follow";c.W=null;assert.equal(run("cycleGameZoom()"),false);
 assert.deepEqual(writes.filter(x=>Array.isArray(x)).map(x=>x[1]),["2","0","1","2"]);assert.ok(writes.filter(x=>x==="camera").length===4);
 const html=readFileSync("src/index.html","utf8");assert.equal((html.match(/id="gameZoom"/g)||[]).length,1);assert.match(html,/body\.game-shell #gameZoom\{position:absolute;top:35px;right:0/);
 assert.match(client,/const zoom=gameZoomScale\(canvas.width,gameZoomIndex\),point=mapView==="follow".*?adventureCombatCameraAnchor/);assert.match(client,/gameFollowCamera\(point,canvas.width,canvas.height,ground.width,ground.height,zoom\)/);
 assert.match(client,/key==="z"\).*?cycleGameZoom/);
});

test("quest next-step direction follows the legal path, not the direct target across water, and hides stale hints",()=>{
 const el={hidden:true,textContent:"",title:"",attrs:new Map(),getAttribute(k){return this.attrs.get(k)},setAttribute(k,v){this.attrs.set(k,v)},removeAttribute(k){this.attrs.delete(k)}},c=vm.createContext({$:()=>el});
 vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+piece("function questStepHint(","function updateNavigation()"),c);
 const player={x:12,y:16},target={x:12,y:10};c.player=player;c.target=target;
 const path=vm.runInContext("mapRoute(player,target)",c);assert.ok(path.length>6);assert.ok(path[0].y===16&&Math.abs(path[0].x-12)===1);
 let hint=c.questStepHint(player,path,"follow",false,false);assert.ok(/下一步向[东西]/.test(hint.text));assert.ok(hint.text.endsWith(path.length+"格"));assert.match(hint.label,/目标在视野外/);
 c.updateQuestStep(hint);assert.equal(el.hidden,false);assert.equal(el.textContent,hint.text);assert.equal(el.getAttribute("aria-label"),hint.label);
 const next=path[0],nextHint=c.questStepHint(next,path.slice(1),"follow",false,true);assert.ok(nextHint.text.endsWith((path.length-1)+"格"));assert.doesNotMatch(nextHint.label,/目标在视野外/);
 for(const [p,v,w] of [[path,"overview",false],[path,"resident",false],[path,"survey",false],[path,"follow",true],[null,"follow",false],[[],"follow",false],[[target],"follow",false]])assert.equal(c.questStepHint(player,p,v,w,true),null);
 c.updateQuestStep(null);assert.equal(el.hidden,true);assert.equal(el.textContent,"");assert.equal(el.getAttribute("aria-label"),undefined);
 assert.match(readFileSync("src/index.html","utf8"),/id="navStep" hidden/);assert.match(client,/updateQuestStep\(gameShellActive\(\)\?questStepHint\(W\?\.player,nav.path,mapView,walk\|\|busy,visible\):null\)/);
});

test("district-specific pine, ginkgo and broadleaf tree art keeps the original sprite bounds and seasonal silhouettes",()=>{
 const c=vm.createContext({T:32});vm.runInContext(piece("const LAND_PALETTES=","// Original low-resolution facade emblems:"),c);
 assert.equal(c.treeKind(54*32,20*32-7),"pine");assert.equal(c.treeKind(4*32,27*32-9),"ginkgo");assert.equal(c.treeKind(23*32,17*32-9),"broadleaf");
 const signatures=new Set();
 for(const kind of ["pine","ginkgo","broadleaf"]){
  const all={};for(const season of ["spring","summer","autumn","winter"]){const a=c.treeArtRects(kind,season,0);all[season]=a;
   assert.ok(a.length>=13);for(const r of a){assert.ok([r.x,r.y,r.w,r.h].every(Number.isInteger));assert.ok(r.x>=1&&r.y>=0&&r.x+r.w<=32&&r.y+r.h<=37);assert.match(r.color,/^#[a-f0-9]{6}$/);}
  }
  signatures.add(JSON.stringify(all.spring.filter(r=>r.part!=="trunk"&&r.part!=="highlight").map(r=>[r.x,r.y,r.w,r.h])));
  assert.notDeepEqual(all.spring.map(r=>r.color),all.autumn.map(r=>r.color));assert.notDeepEqual(all.autumn.map(r=>r.color),all.winter.map(r=>r.color));
  assert.ok(all.winter.some(r=>r.color==="#e1eef1"));
 }
 assert.equal(signatures.size,3);assert.notDeepEqual(c.treeArtRects("broadleaf","spring",0),c.treeArtRects("broadleaf","spring",2));
 assert.match(client,/for\(const r of treeArtRects\(kind,mapArtSeason,variant\)\)rect\(ctx,x\+r.x,y\+r.y/);
});

test("farm art uses saved growth phase and water status with four original mature crop shapes in the plot",()=>{
 const c=vm.createContext({});vm.runInContext(piece("function farmArtPhase(","function drawFarmPlot()"),c);c.CROPS={starberry:{color:"#7987d5",highlight:"#c6d7fa"},sunroot:{color:"#ef9e49",highlight:"#ffd093"},moonflower:{color:"#e9c568",highlight:"#fff4b3"},windflower:{color:"#a5b8e3",highlight:"#eee3ff"}};
 const signatures=new Set();
 for(const kind of Object.keys(c.CROPS)){
  for(const [stage,progress,phase] of [["empty",0,"empty"],["growing",0,"seed"],["growing",24,"seed"],["growing",25,"sprout"],["growing",64,"sprout"],["growing",65,"leaf"],["growing",100,"leaf"],["ready",100,"ready"]]){
   const v={kind,stage,progress},a=c.farmPlotRects(v);assert.equal(c.farmArtPhase(v),phase);
   const mature=a.filter(r=>["fruit","root","petal","ripe"].includes(r.part));assert.equal(!!mature.length,phase==="ready");
   if(phase==="ready")signatures.add(JSON.stringify(mature.map(r=>[r.part,r.x,r.y,r.w,r.h])));
   for(const r of a){assert.ok([r.x,r.y,r.w,r.h].every(Number.isInteger));assert.ok(r.x>=1&&r.y>=1&&r.x+r.w<=31&&r.y+r.h<=31,JSON.stringify({kind,r}));assert.match(r.color,/^#[a-f0-9]{6}$/);}
   const wet=c.farmPlotRects({...v,watered:true}),rain=c.farmPlotRects({...v,rainWatered:true});assert.deepEqual(wet,rain);assert.ok(wet.some(r=>r.part==="water"));assert.ok(!a.some(r=>r.part==="water"));
  }
 }
 assert.equal(signatures.size,4);assert.equal(c.farmArtPhase({kind:"fake",stage:"ready",progress:100}),"empty");
 assert.match(client,/for\(const r of farmPlotRects\(c\)\)rect\(ctx,x\+r.x,y\+r.y/);assert.match(client,/c=cropView\(W,id\)/);
});

test("two personal field badges show live separate status near the field, never another mode or locked crop",()=>{
 const c=vm.createContext({CROPS:{starberry:{},sunroot:{}},FARM_PLOTS:{first:{name:"第一块田"},second:{name:"第二块田"}},ITEMS:{starberry:{name:"星莓"},sunroot:{name:"日光萝卜"}}});
 vm.runInContext(piece("function farmArtPhase(","function farmPlotRects(")+piece("function farmLabelState(","function drawFarmPlot("),c);
 const empty={stage:"empty",progress:0,remaining:0},sprout={kind:"starberry",stage:"growing",progress:35,remaining:60},ready={kind:"sunroot",stage:"ready",progress:100,remaining:0};
 assert.equal(c.farmLabelState("first",sprout,true,"second","people","follow",4).text,"田1 · 星莓 · 60分");
 assert.equal(c.farmLabelState("second",ready,true,"first","people","follow",15).text,"田2 · 日光萝卜 可收获");
 assert.equal(c.farmLabelState("second",empty,true,"first","people","follow",4).text,"田2 · 空地");
 assert.equal(c.farmLabelState("first",sprout,true,"second","people","follow",7),null);
 for(const view of ["overview","resident","survey","forest"])assert.equal(c.farmLabelState("second",ready,true,"second","farm",view,0),null);
 assert.equal(c.farmLabelState("first",sprout,false,"second","farm","overview",0),null);assert.equal(c.farmLabelState("second",ready,false,"second","farm","overview",20).label,"第二块田 · 日光萝卜 成熟 · 可收获");
 assert.equal(c.farmLabelState("unknown",empty,true,"first","people","follow",0),null);
 assert.match(client,/if\(!farmPlotUnlocked\(W,id\)\)\{el.hidden=true;continue\}/);assert.match(client,/Object.values\(farmLabels\).*el.hidden=true/);
 assert.match(readFileSync("src/index.html","utf8"),/field-map-status-above\{transform:translate\(-50%,-100%\)\}/);
});

test("direct field model offers only exact legal plot options and prices without mutating saves",()=>{
 const crops={starberry:{seedCost:4,growMinutes:90,yield:2},sunroot:{seedCost:3,growMinutes:60,yield:2},moonflower:{seedCost:8,growMinutes:180,yield:2},windflower:{seedCost:6,growMinutes:120,yield:2}},items=Object.fromEntries(Object.keys(crops).map(k=>[k,{name:k,icon:"🌱",max:20}]));
 const c=vm.createContext({FARM_PLOTS:{first:{name:"第一块田",x:34,y:18,cost:0},second:{name:"第二块田",x:32,y:18,cost:12}},CROPS:crops,ITEMS:items,FARM_ART_LABELS:{seed:"已播种",sprout:"发芽",leaf:"长叶"},farmArtPhase:()=>"sprout",cropView:(w,id)=>w.crops?.[id]||{stage:"empty"},farmPlotUnlocked:(w,id)=>id==="first"||!!w.player.secondPlot,cropUnlocked:(w,id)=>id!=="windflower"||!!w.wind});
 vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+piece("function gameFarmModel(","function closeGameFarm("),c);
 // map.js does not declare FARM_PLOTS; all options come from the real plot coordinates.
 const w={player:{x:34,y:18,coins:4,inventory:{}},crops:{}};const original=JSON.stringify(w);
 let a=c.gameFarmModel(w,"first");assert.equal(a.phase,"empty");assert.equal(a.actions.length,4);assert.deepEqual(Array.from(a.actions.filter(x=>x.enabled),x=>x.item),["starberry","sunroot"]);assert.match(a.actions[0].text,/播种starberry · 4币/);
 assert.equal(c.gameFarmModel(w,"second").phase,"locked");assert.equal(c.gameFarmActionAllowed(c.gameFarmModel(w,"second"),"expand",null),false);
 assert.equal(c.gameFarmModel(w,"unknown"),null);assert.equal(c.gameFarmActionAllowed(a,"water","starberry"),false);assert.equal(JSON.stringify(w),original);
 w.player.coins=12;assert.equal(c.gameFarmActionAllowed(c.gameFarmModel(w,"second"),"expand",null),true);
 w.player.secondPlot=true;w.crops.first={stage:"growing",kind:"starberry",remaining:60,canWater:true};a=c.gameFarmModel(w,"first");assert.deepEqual(Array.from(a.actions,x=>x.op),["water"]);assert.ok(c.gameFarmActionAllowed(a,"water","starberry"));assert.equal(c.gameFarmActionAllowed(a,"water","sunroot"),false);
 w.crops.first.canWater=false;assert.equal(c.gameFarmModel(w,"first").actions.length,0);
 w.crops.second={stage:"ready",kind:"sunroot"};w.player.inventory.sunroot=19;assert.equal(c.gameFarmActionAllowed(c.gameFarmModel(w,"second"),"harvest","sunroot"),false);
 w.player.inventory.sunroot=18;assert.equal(c.gameFarmActionAllowed(c.gameFarmModel(w,"second"),"harvest","sunroot"),true);assert.equal(c.gameFarmActionAllowed(c.gameFarmModel(w,"second"),"harvest","starberry"),false);
 w.player.x=36;assert.equal(c.gameFarmModel(w,"second"),null);w.player.x=34;w.player.y=14;assert.equal(c.gameFarmModel(w,"first"),null);
});
test("direct farm action rejects stale/pending/blocked operations and dispatches exact current plot only after explicit selection",async()=>{
 let resolve,requests=[],updates=0,enabled=true;
 const current={plot:"second",epoch:3,mode:"public"},c=vm.createContext({W:{},gameFarmContext:current,gameFarmPending:null,gameFarmFX:null,worldEpoch:3,worldMode:"public",busy:false,performance:{now:()=>1000},gameFarmBlocked:()=>false,gameFarmModel:(_w,plot)=>({actions:[{op:"plant",item:"starberry",enabled:enabled&&plot==="second"}]}),
  updateGameFarmHUD:()=>updates++,act:(type,data)=>{requests.push([type,data]);return new Promise(r=>{resolve=r})}});
 vm.runInContext(piece("function gameFarmContextMatches(","function closeGameFarm(")+piece("async function runGameFarmAction(","function updateGameFarmHUD(")+piece("function gameFarmEffectRects(","function drawGameFarmEffect("),c);
 assert.equal(await c.runGameFarmAction({...current},"plant","starberry"),false);assert.equal(await c.runGameFarmAction(current,"harvest","starberry"),false);
 enabled=false;assert.equal(await c.runGameFarmAction(current,"plant","starberry"),false);enabled=true;
 const p=c.runGameFarmAction(current,"plant","starberry");assert.equal(requests.length,1);assert.deepEqual(JSON.parse(JSON.stringify(requests[0])),["farm",{operation:"plant",plot:"second",item:"starberry"}]);
 assert.equal(await c.runGameFarmAction(current,"plant","starberry"),false);assert.equal(c.gameFarmFX,null);resolve(true);assert.equal(await p,true);assert.equal(c.gameFarmFX.plot,"second");assert.equal(c.gameFarmFX.op,"plant");assert.equal(c.gameFarmPending,null);
 const fail=c.runGameFarmAction(current,"plant","starberry");c.worldEpoch=4;c.worldMode="private";resolve(true);assert.equal(await fail,false);assert.equal(c.gameFarmFX.epoch,3);assert.equal(await c.runGameFarmAction(current,"plant","starberry"),false);assert.ok(updates>=4);
 for(const op of ["plant","water","harvest","expand"])for(const t of [0,500,949])for(const r of c.gameFarmEffectRects(op,t,false)){assert.ok(r.x>=0&&r.y>=0&&r.x+r.w<=32&&r.y+r.h<=32);assert.ok(r.alpha>0&&r.alpha<=1)}
 assert.equal(c.gameFarmEffectRects("plant",950).length,0);assert.deepEqual(c.gameFarmEffectRects("water",0,true),c.gameFarmEffectRects("water",500,true));
 assert.match(client,/if\(gameShellActive\(\)&&row.entry\?\.startsWith\("farm:"\)&&openGameFarm/);
 assert.match(client,/gameFarmMore.*setTab\("farm"\)/);assert.match(readFileSync("src/index.html","utf8"),/id="gameFarmPanel"[^>]+hidden/);
});

function quickChatHarness(){
 const nodes=new Map(),events={},calls=[];
 let candidates=[{id:"post"},{id:"hui"}],result=true,resolve=null;
 const get=id=>nodes.get(id)||nodes.set(id,{value:"",textContent:"",innerHTML:"",hidden:false,disabled:false,open:false,focus(){},showModal(){this.open=true},close(){this.open=false;events.close?.()},addEventListener(name,handler){events[name]=handler}}).get(id);
 const context=vm.createContext({quickNPC:null,quickSession:null,quickDrafts:new Map(),worldEpoch:1,worldMode:"public",W:{npcs:[{id:"post"},{id:"hui"}]},gameFarmContext:null,gameFishContext:null,gameCookContext:null,mode:"rule",model:{},selected:"bai",draft:"",
  $:get,orchardInitiativeView,nearbyLocked:()=>false,nearbyResidentView:()=>candidates,renderQuickResident(){context.updateQuickDraftControls(candidates.find(n=>n.id===context.quickNPC))},closeGameFarm(){},setTab(){},act:async(type,data)=>{calls.push({type,data});return result===null?await new Promise(r=>resolve=r):result}});
 vm.runInContext(readFileSync("src/diary.js","utf8")+"\n"+piece("function quickSessionCurrent(","function renderQuickResident()")+piece('$("quickClose").onclick=closeQuickResident;','$("quickBook").onclick=')+piece('$("quickForm").onsubmit=','function updateStarterHUD()'),context);
 return {get,events,context,calls,setCandidates:v=>candidates=v,setResult:v=>result=v,resolve:v=>resolve(v),open:id=>context.openQuickResident(id),close:()=>context.closeQuickResident(),send:()=>get("quickForm").onsubmit({preventDefault(){}})};
}
test("quick chat opens with typing focus on desktop but close focus for coarse touch; empty transcript compacts without unmounting history",()=>{
 const h=quickChatHarness(),focus=[];h.get("quickInput").focus=()=>focus.push("input");h.get("quickClose").focus=()=>focus.push("close");h.context.matchMedia=()=>({matches:true});assert.ok(h.open("post"));assert.equal(focus.at(-1),"close");h.close();h.context.matchMedia=()=>({matches:false});assert.ok(h.open("post"));assert.equal(focus.at(-1),"input");const css=readFileSync("src/index.html","utf8"),client=readFileSync("src/client.js","utf8");assert.match(css,/quick-dialog \.chatlog\{height:auto;min-height:0;max-height:min\(235px,36dvh\)/);assert.match(client,/log\.dataset\.empty!==empty/);
});
test("yesterday prompt is available only for a real sealed prior-day diary and never sends or overwrites a draft",()=>{const h=quickChatHarness(),n=h.context.W.npcs[0];h.context.W.minute=1500;h.context.matchMedia=()=>({matches:true});assert.ok(h.open("post"));const b=h.get("quickRecall"),input=h.get("quickInput");assert.equal(b.hidden,true);n.diaries=[{day:0,archivedAt:1440,facts:[{kind:"arrival",eventId:3,at:600,text:"我实际抵达了星灯广场。"}]}];h.context.renderQuickResident();assert.equal(b.hidden,false);input.value="保留我的话";h.context.renderQuickResident();assert.equal(b.disabled,true);b.onclick();assert.equal(input.value,"保留我的话");input.value="";h.context.renderQuickResident();b.onclick();assert.equal(input.value,"昨天过得怎么样？");assert.equal(h.calls.length,0);assert.equal(b.disabled,true);});
test("interrupted nearby chat only restores the same resident draft in this world, never auto-sends",()=>{
 const h=quickChatHarness();assert.equal(h.open("post"),true);h.get("quickInput").value="今天送了哪些信？";
 h.setCandidates([{id:"hui"}]);h.context.renderQuickResident();assert.equal(h.get("quickDiscard").hidden,false);
 assert.equal(h.close(),true);assert.equal(h.open("hui"),true);assert.equal(h.get("quickInput").value,"");h.get("quickInput").value="普通关闭";h.close();
 assert.equal(h.open("hui"),true);assert.equal(h.get("quickInput").value,"");h.close();
 h.setCandidates([{id:"post"},{id:"hui"}]);assert.equal(h.open("post"),true);assert.equal(h.get("quickInput").value,"今天送了哪些信？");assert.match(h.get("quickStatus").textContent,/已恢复/);
 assert.equal(h.calls.length,0);h.get("quickDiscard").onclick();h.close();h.open("post");assert.equal(h.get("quickInput").value,"");h.close();
 h.open("post");h.get("quickInput").value="不跨世界";h.setCandidates([]);h.events.cancel({preventDefault(){}});assert.equal(h.get("quickDialog").open,false);
 h.context.clearQuickDrafts();h.context.worldEpoch++;h.context.worldMode="private";h.setCandidates([{id:"post"}]);h.open("post");assert.equal(h.get("quickInput").value,"");assert.equal(h.calls.length,0);
});
test("short actual resident reunion fits a readable local map, long or occluded routes retain overview",()=>{
 const c=vm.createContext({}),nav=readFileSync("src/navigation.js","utf8");vm.runInContext('const SURVEY_ZOOMS=[.65,1,1.35,1.7];'+nav.slice(nav.indexOf("function surveyCamera("),nav.indexOf("function minimapTarget("))+piece("function localReconnectFrame(","function previewQuickReconnect("),c);
 const player={x:2,y:7},route={kind:"resident",x:10,y:7,path:[3,4,5,6,7].map(x=>({x,y:7}))};
 for(const width of [320,390,1363]){const height=width<600?720:876,frame=c.localReconnectFrame(player,route,32,width,height,76*32,42*32,width);assert.ok(frame,JSON.stringify({width,frame}));assert.ok(frame.zoom>=.65&&frame.view.scale>width/(76*32)*2);if(width<=680){assert.ok(frame.pad>0&&frame.pad<=64);assert.ok(frame.view.oy+(7*32+16-frame.view.y)*frame.view.scale-32*frame.view.scale*1.75-14>=220)}const pts=[player,...route.path,{x:route.x,y:route.y}];for(const p of pts){const x=frame.view.ox+(p.x*32+16-frame.view.x)*frame.view.scale,y=frame.view.oy+(p.y*32+16-frame.view.y)*frame.view.scale;assert.ok(x>16&&x<width-16&&y>(width<=680?220:80)&&y<height-(width<=680?166:100));}}
 assert.equal(c.localReconnectFrame(player,{...route,path:Array.from({length:13},(_,i)=>({x:i+3,y:7}))},32,390,720,76*32,42*32,390),null);
 assert.equal(c.localReconnectFrame({x:2,y:0},{...route,x:10,y:0,path:[3,4,5,6,7].map(x=>({x,y:0}))},32,390,720,76*32,42*32,390),null);
});
test("local reunion nameplate gutter is visual-only and cannot persist across camera changes or world context",()=>{
 const client=readFileSync("src/client.js","utf8");assert.match(client,/if\(!VIEW_BUTTONS\[view\]\)return;\s*reunionSurveyView=null/);assert.match(client,/function clearDestinationFinder\(reset=false\)\{\s*reunionSurveyView=null/);assert.match(client,/v.key===destinationKey&&v.epoch===worldEpoch&&v.mode===worldMode&&v.pad>0/);
});
test("narrow noncombat action receipt reserves space for health and experience without changing combat notice",()=>{
 const html=readFileSync("src/index.html","utf8");assert.match(html,/body\.game-shell:not\(\.game-combat-active\):not\(\.game-dodge-active\) \.mapframe>#notice\{top:116px;max-width:calc\(100% - 16px\)\}/);assert.match(html,/body\.game-shell\.game-combat-active \.mapframe>#notice\{bottom:135px/);
});
test("resident route endpoint is the actual last tile and never repaints unrelated views",()=>{
 const c=vm.createContext({});vm.runInContext(piece("function residentPreviewEndpoint(","function drawResidentPreviewEndpoint("),c);const end={x:7,y:7},plan={kind:"resident",x:10,y:7,path:[{x:6,y:7},end]};
 assert.equal(c.residentPreviewEndpoint(plan,false,"survey",false,1),end);assert.equal(c.residentPreviewEndpoint(plan,false,"follow",false,.65),end);
 for(const args of [[plan,true,"survey",false,1],[plan,false,"resident",false,1],[plan,false,"survey",true,1],[plan,false,"overview",false,.16],[{...plan,kind:"place"},false,"survey",false,1],[{...plan,path:[]},false,"survey",false,1],[null,false,"survey",false,1]])assert.equal(c.residentPreviewEndpoint(...args),null);
 assert.match(client,/drawAdventureTideOutline\(ctx,now\);\s*drawResidentPreviewEndpoint\(\);\s*ctx.restore\(\)/);
});
test("clearing a local reunion returns to gameplay without changing unrelated free camera views",()=>{
 const calls=[],c=vm.createContext({reunionSurveyView:{key:"resident:bai",epoch:4,mode:"public"},destinationKey:"resident:bai",worldEpoch:4,worldMode:"public",mapView:"survey",clearDestinationFinder(){calls.push("clear");c.reunionSurveyView=null},setView(v){calls.push(v)},canvas:{focus:o=>calls.push(o.preventScroll)}});vm.runInContext(piece("function cancelDestinationPreview(",'$("destinationRouteClear").onclick='),c);
 c.cancelDestinationPreview();assert.deepEqual(calls,["clear","follow",true]);calls.length=0;c.cancelDestinationPreview();assert.deepEqual(calls,["clear"]);
 calls.length=0;c.reunionSurveyView={key:"resident:bai",epoch:3,mode:"public"};c.cancelDestinationPreview();assert.deepEqual(calls,["clear"]);
 calls.length=0;c.reunionSurveyView={key:"resident:bai",epoch:4,mode:"private"};c.cancelDestinationPreview();assert.deepEqual(calls,["clear"]);
});
test("interrupted resident chat previews only the latest legal reunion route and preserves an unsent resident-specific draft",()=>{
 const h=quickChatHarness(),c=h.context,previews=[];let route=null;
 Object.assign(c,{keyPosition:null,destinationKey:null,destinationCacheWorld:null,destinationFinderPlan:(w,key)=>route?.key===key?route:null,updateDestinationHUD:()=>previews.push(c.destinationKey),setView:v=>previews.push(v),revealMapForMove:()=>previews.push("map")});
 assert.ok(h.open("post"));h.get("quickInput").value="原草稿";
 assert.equal(c.previewQuickReconnect(),false);h.setCandidates([{id:"hui"}]);
 route={key:"resident:post",kind:"resident",path:[],distance:0};assert.equal(c.previewQuickReconnect(),false);
 route={key:"resident:post",kind:"resident",path:[{x:1,y:2}],distance:1};c.keyPosition={x:1,y:1};assert.equal(c.previewQuickReconnect(),false);c.keyPosition=null;
 assert.equal(c.previewQuickReconnect(),true);assert.deepEqual(previews,["resident:post","overview","map"]);assert.equal(h.get("quickDialog").open,false);assert.equal(h.calls.length,0);
 h.open("hui");assert.equal(h.get("quickInput").value,"");h.close();h.setCandidates([{id:"post"}]);h.open("post");assert.equal(h.get("quickInput").value,"原草稿");assert.equal(h.calls.length,0);
 c.worldEpoch++;assert.equal(c.previewQuickReconnect(),false);
});
test("nearby chat prevents close and duplicate send while pending, clears confirmed receipt, preserves failure and Escape draft",async()=>{
 const h=quickChatHarness();h.open("post");h.get("quickInput").value="你好";h.setResult(null);
 const p=h.send();assert.equal(h.calls.length,1);assert.equal(h.close(),false);h.events.cancel({preventDefault(){}});assert.equal(h.get("quickDialog").open,true);await h.send();assert.equal(h.calls.length,1);
 h.resolve(true);await p;assert.equal(h.get("quickInput").value,"");h.close();h.open("post");assert.equal(h.get("quickInput").value,"");
 h.get("quickInput").value="失败重试";h.setResult(false);await h.send();assert.match(h.get("quickStatus").textContent,/未确认发送/);
 h.events.cancel({preventDefault(){}});h.open("post");assert.equal(h.get("quickInput").value,"失败重试");
 h.setCandidates([]);await h.send();assert.equal(h.calls.length,2);h.close();h.setCandidates([{id:"post"}]);h.open("post");assert.equal(h.get("quickInput").value,"失败重试");h.setResult(true);await h.send();assert.equal(h.calls.length,3);assert.equal(h.get("quickInput").value,"");
});

test("map conversation cue uses validated actual pair, keeps the original control and recovers focus only when hidden",()=>{
 const names=["白曦","橙璃"],attrs=new Map(),classes=new Set(),button={hidden:true,textContent:"",classList:{toggle:(key,active)=>active?classes.add(key):classes.delete(key)},setAttribute:(k,v)=>attrs.set(k,v)};
 const c=vm.createContext({gameDrawer:null,document:{activeElement:null},canvas:{focus(){c.focused++}},focused:0,gameShellActive:()=>true,$:id=>id==="viewConversation"?button:{open:false}});
 vm.runInContext(piece("function updateMapConversationCue(","function updateObserverHUD("),c);
 c.updateMapConversationCue(null,null);assert.equal(button.hidden,true);assert.equal(c.focused,0);
 c.updateMapConversationCue({id:"session",names},{id:"session",names},{id:"session",speaker:"白曦",text:"我们去看书吧。"});assert.match(button.textContent,/返回 · 白曦：我们去看书吧/);assert.match(attrs.get("aria-label"),/结束对话观察/);
 c.updateMapConversationCue({id:"session",names},null,{id:"session",speaker:"橙璃",text:"我正在看书。"});assert.equal(attrs.get("data-dialogue-preview"),"true");assert.match(button.textContent,/观察 · 橙璃：我正在看书/);assert.match(attrs.get("aria-label"),/观察对话： 白曦 ↔ 橙璃/);
 c.updateMapConversationCue({id:"session",names},null,{id:"old",speaker:"旧",text:"旧消息"});assert.equal(attrs.get("data-dialogue-preview"),"false");assert.doesNotMatch(button.textContent,/旧消息/);
 c.updateMapConversationCue({id:"session",names},null);assert.equal(button.hidden,false);assert.match(button.textContent,/白曦 ↔ 橙璃 · 观察对话/);assert.equal(attrs.get("aria-pressed"),"false");assert.match(attrs.get("aria-label"),/观察对话/);
 c.document.activeElement=button;c.updateMapConversationCue({id:"session",names},{id:"session",names});assert.match(button.textContent,/返回旅人/);assert.equal(attrs.get("aria-pressed"),"true");assert.ok(classes.has("active"));assert.equal(c.focused,0);
 c.updateMapConversationCue(null,null);assert.equal(button.hidden,true);assert.equal(c.focused,1);assert.equal(attrs.get("aria-pressed"),"false");
 c.gameDrawer="settings";c.updateMapConversationCue(null,null);assert.equal(c.focused,1);
 c.gameShellActive=()=>false;c.updateMapConversationCue({id:"session",names},null);assert.equal(button.textContent,"观察对话");
 const html=readFileSync("src/index.html","utf8");assert.equal((html.match(/id="viewConversation"/g)||[]).length,1);assert.match(html,/#gameInteraction #viewConversation\[hidden\]/);
});

test("private fishing float stays within the correct rendered-water envelope and only follows verified stages",()=>{
 const c=vm.createContext({T:32});vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\n"+piece("const FISH_FLOAT_WATER=","let fishingFloatCache="),c);
 const anchors=[{kind:"pond",x:12*32+4,y:15*32,w:24,h:10},{kind:"river",x:17*32+4,y:22*32+4,w:24,h:10},{kind:"sea",x:46*32+4,y:40*32+4,w:24,h:10},{kind:"pond",x:0,y:0,w:24,h:10},{kind:"river",x:17*32,y:24*32,w:8,h:6},{kind:"pond",x:12*32+4,y:16*32,w:24,h:10}];
 for(const [i,spot] of ["pond","harbor","reedbank"].entries()){
  const a=c.fishingFloatAnchor(spot,anchors);assert.equal(a,anchors[i]);assert.equal(c.fishingFloatAnchor(spot,[anchors[3],anchors[4]]),null);
  for(const stage of ["waiting","ready"])for(const time of [0,260,650,1300,99999]){
   const f={spot,stage};const rows=c.fishingFloatRects(f,a,time,false);
   for(const r of rows){assert.ok(r.x>=a.x&&r.y>=a.y&&r.x+r.w<=a.x+a.w&&r.y+r.h<=a.y+a.h);assert.ok(r.alpha>0&&r.alpha<=1)}
   assert.equal(rows.some(r=>r.color==="#ffdf62"),stage==="ready");assert.equal(rows.some(r=>r.color==="#f0a580"),stage==="waiting");
  }
  const waiting={spot,stage:"waiting"},ready={spot,stage:"ready"};
  assert.deepEqual(c.fishingFloatRects(waiting,a,0,true),c.fishingFloatRects(waiting,a,90000,true));assert.deepEqual(c.fishingFloatRects(ready,a,0,true),c.fishingFloatRects(ready,a,90000,true));
  assert.notDeepEqual(c.fishingFloatRects(ready,a,0,false),c.fishingFloatRects(ready,a,260,false));assert.equal(c.fishingFloatRects({spot,stage:"idle"},a,0).length,0);
  assert.equal(c.fishingFloatRects(ready,anchors[(i+1)%3],0).length,0);
 }
 assert.equal(c.fishingFloatAnchor("unknown",anchors),null);assert.equal(c.fishingFloatRects({spot:"pond",stage:"ready"},null,0).length,0);
});

test("map fish release uses latest legitimate ready line, never grants fish or bypasses proximity",async()=>{
 const nodes=new Map(),calls=[];
 const node=id=>nodes.get(id)||nodes.set(id,{hidden:false,disabled:false,textContent:""}).get(id);
 const c=vm.createContext({W:{},busy:false,keyPosition:null,heldKeys:new Map(),document:{hidden:false},mapView:"follow",playerTraveling:()=>false,$:node,
  fishingMapStatus:()=>c.status,fishReleaseProof:()=>c.proof,openFishingLine(){},goFishing(){},act:(type,data)=>{calls.push([type,data]);return true}});
 c.status={spot:"pond",item:"silverfish",stage:"waiting",near:true,remaining:30,progress:0};c.proof=true;
 vm.runInContext(piece("function fishingHUDReleaseModel(","async function goFishing("),c);
 c.updateFishingHUD();assert.equal(node("fishingHUDRelease").hidden,true);node("fishingHUDRelease").onclick();assert.equal(calls.length,0);
 c.status={...c.status,stage:"ready",near:false,steps:8,full:false};c.updateFishingHUD();assert.equal(node("fishingHUDRelease").hidden,true);
 c.status={...c.status,near:true,steps:0,full:true,canReel:false};c.proof=false;c.updateFishingHUD();assert.equal(node("fishingHUDRelease").hidden,true);
 c.proof=true;c.updateFishingHUD();assert.equal(node("fishingHUDRelease").hidden,false);assert.equal(node("fishingHUDGo").disabled,true);assert.equal(node("fishingHUDRelease").disabled,false);assert.match(node("fishingHUDDetail").textContent,/放流不获得鱼/);
 c.keyPosition={x:12};node("fishingHUDRelease").onclick();assert.equal(calls.length,0);c.keyPosition=null;c.mapView="resident";node("fishingHUDRelease").onclick();assert.equal(calls.length,0);
 c.mapView="follow";await node("fishingHUDRelease").onclick();assert.deepEqual(JSON.parse(JSON.stringify(calls)),[["fish",{operation:"release",spot:"pond",item:"silverfish"}]]);
 c.status=null;c.updateFishingHUD();assert.equal(node("fishingHUD").hidden,true);assert.equal(node("fishingHUDRelease").hidden,true);node("fishingHUDRelease").onclick();assert.equal(calls.length,1);
});

test("direct waterfront cast model offers exact fish, bait and legal range without spending or auto-casting",()=>{
 const c=vm.createContext({});vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/climate.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\n"+piece("function gameFishCastModel(","function closeGameFish("),c);
 const w={minute:480,player:{x:12,y:16,inventory:{},coins:30}};const before=structuredClone(w),v=c.gameFishCastModel(w,"pond");
 assert.ok(v);assert.equal(c.gameFishCastAllowed(v,"silverfish",null),true);assert.equal(c.gameFishCastAllowed(v,"silverfish","starberry"),false);assert.equal(c.gameFishCastAllowed(v,"raincarp",null),false);assert.deepEqual(w,before);
 assert.equal(c.gameFishCastModel(w,"harbor"),null);w.player.inventory.silverfish=20;assert.equal(c.gameFishCastAllowed(c.gameFishCastModel(w,"pond"),"silverfish",null),false);
 w.player={x:17,y:25,inventory:{starberry:1},coins:30};const h=c.gameFishCastModel(w,"harbor");assert.equal(c.gameFishCastAllowed(h,"moonbass",null),true);assert.equal(c.gameFishCastAllowed(h,"moonbass","starberry"),true);assert.equal(c.gameFishCastAllowed(h,"stareel",null),false);
 w.player.fishing={spot:"harbor",item:"moonbass",startedAt:480,readyAt:540};assert.equal(c.gameFishCastModel(w,"harbor"),null);assert.equal(w.player.inventory.starberry,1);
});
test("direct cast dispatches only current context and one explicit choice even while request awaits",async()=>{
 const calls=[],c=vm.createContext({gameFishContext:{spot:"harbor",epoch:1,mode:"public"},gameFishPending:null,worldEpoch:1,worldMode:"public",W:{},busy:false,gameFarmBlocked:()=>false,gameFarmContextMatches:(s,e,m)=>s.epoch===e&&s.mode===m,gameFishCastModel:()=>({choices:[{item:"moonbass",bait:"starberry",enabled:true}]}),gameFishCastAllowed:(v,i,b)=>v.choices.some(a=>a.item===i&&a.bait===b&&a.enabled),updateGameFishHUD(){},closeGameFish(){c.gameFishContext=null},gameShellActive:()=>true,gameDrawer:null,$:()=>({open:false}),canvas:{focus(){}},act:(type,data)=>{calls.push([type,data]);return new Promise(resolve=>c.resolve=resolve)}});
 vm.runInContext(piece("async function runGameFishCast(","function updateGameFishHUD("),c);
 const session=c.gameFishContext;assert.equal(await c.runGameFishCast({...session},"moonbass","starberry"),false);assert.equal(await c.runGameFishCast(session,"moonbass",null),false);
 const p=c.runGameFishCast(session,"moonbass","starberry");assert.equal(await c.runGameFishCast(session,"moonbass","starberry"),false);
 c.resolve(true);assert.equal(await p,true);assert.deepEqual(JSON.parse(JSON.stringify(calls)),[["fish",{operation:"cast",spot:"harbor",item:"moonbass",bait:"starberry"}]]);assert.equal(c.gameFishPending,null);assert.equal(c.gameFishContext,null);
});

test("direct café model reports actual ingredient quantities, capacity and every existing café recipe",()=>{
 const c=vm.createContext({TRAVELER_MEALS:{honeyBread:40,riverSoup:65,mushroomSoup:55,herbFishStew:75,rainFishSoup:80,nightEelStew:85}});
 vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\n"+"function cafePantryRecord("+readFileSync("src/npc-market.js","utf8").split("function cafePantryRecord(")[1].split("// One real ingredient")[0]+"\n"+piece("function gameCookModel(","function closeGameCook("),c);
 const w={player:{x:19,y:7,coins:30,inventory:{sunroot:2,silverfish:1}}};const before=structuredClone(w);
 const v=c.gameCookModel(w,"cafe");assert.equal(v.ready,1);assert.equal(v.choices.length,5);assert.equal(v.choices[0].recipe,"riverSoup");assert.equal(v.choices[0].gain,65);assert.equal(v.choices[0].playerHeal,16);assert.deepEqual(JSON.parse(JSON.stringify(v.choices[0].ingredients.map(i=>[i.id,i.have,i.needed]))),[["silverfish",1,1],["sunroot",2,1]]);
 assert.equal(c.gameCookAllowed(v,"riverSoup"),true);assert.equal(c.gameCookAllowed(v,"mushroomSoup"),false);assert.deepEqual(w,before);
 w.player.inventory.riverSoup=99;assert.equal(c.gameCookAllowed(c.gameCookModel(w),"riverSoup"),false);w.player.x=12;w.player.y=12;assert.equal(c.gameCookModel(w),null);assert.equal(c.gameCookModel(w,"bakery"),null);
});
test("direct cook dispatch guards current local context and pending, never sends unavailable recipes",async()=>{
 const calls=[],c=vm.createContext({gameCookContext:{place:"cafe",epoch:1,mode:"public"},gameCookPending:null,worldEpoch:1,worldMode:"public",W:{},busy:false,gameFarmBlocked:()=>false,gameFarmContextMatches:(s,e,m)=>s.epoch===e&&s.mode===m,gameCookModel:()=>({choices:[{recipe:"riverSoup",enabled:true}]}),gameCookAllowed:(v,i)=>v.choices.some(a=>a.recipe===i&&a.enabled),updateGameCookHUD(){},act:(type,data)=>{calls.push([type,data]);return new Promise(resolve=>c.resolve=resolve)}});
 vm.runInContext(piece("async function runGameCook(","function updateGameCookHUD("),c);
 const session=c.gameCookContext;assert.equal(await c.runGameCook({...session},"riverSoup"),false);assert.equal(await c.runGameCook(session,"moonBouquet"),false);
 const p=c.runGameCook(session,"riverSoup");assert.equal(await c.runGameCook(session,"riverSoup"),false);
 c.resolve(true);assert.equal(await p,true);assert.deepEqual(JSON.parse(JSON.stringify(calls)),[["economy",{operation:"craft",recipe:"riverSoup"}]]);assert.equal(c.gameCookPending,null);
});

test("direct café pantry uses genuine held meals, daily shared state and actual consumption proof",()=>{
 const c=vm.createContext({TRAVELER_MEALS:{honeyBread:40,riverSoup:65,mushroomSoup:55}});
 const market=readFileSync("src/npc-market.js","utf8");vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\n"+market.slice(market.indexOf("function cafePantryRecord("),market.indexOf("// One real ingredient"))+"\n"+piece("function gameCookModel(","function closeGameCook("),c);
 const w={minute:480,player:{x:19,y:7,inventory:{riverSoup:1,sunroot:2}},npcs:[{id:"blue",name:"蓝团"}]};
 let v=c.gameCookModel(w);assert.equal(v.pantry.status,"餐架空置");assert.deepEqual(JSON.parse(JSON.stringify(v.pantry.choices.map(e=>e.id))),["riverSoup"]);assert.equal(c.gamePantryAllowed(v,"riverSoup",0),true);assert.equal(c.gamePantryAllowed(v,"sunroot",0),false);assert.equal(c.gamePantryAllowed(v,"riverSoup",1),false);
 w.cafePantry={day:0,at:420,eventId:1,itemId:"riverSoup"};v=c.gameCookModel(w);assert.match(v.pantry.status,/等待居民取用/);assert.equal(c.gamePantryAllowed(v,"riverSoup",0),false);
 Object.assign(w.cafePantry,{mealAt:450,mealEventId:2,npcId:"blue"});v=c.gameCookModel(w);assert.equal(v.pantry.status,"蓝团 已实际取用 暖湾鱼汤");assert.equal(c.gamePantryAllowed(v,"riverSoup",0),false);
 w.minute=1500;v=c.gameCookModel(w);assert.equal(c.gamePantryAllowed(v,"riverSoup",1),true);w.player.x=12;w.player.y=12;assert.equal(c.gameCookModel(w),null);
});
test("direct pantry dispatch requires current day, eligible food and single request",async()=>{
 const calls=[],c=vm.createContext({gameCookContext:{place:"cafe",epoch:1,mode:"public"},gameCookPending:null,worldEpoch:1,worldMode:"public",W:{},busy:false,gameFarmBlocked:()=>false,gameFarmContextMatches:(s,e,m)=>s.epoch===e&&s.mode===m,gameCookModel:()=>({pantry:{day:3,choices:[{id:"riverSoup",eligible:true}]}}),gamePantryAllowed:(v,id,day)=>v.pantry.day===day&&v.pantry.choices.some(a=>a.id===id&&a.eligible),updateGameCookHUD(){},act:(type,data)=>{calls.push([type,data]);return new Promise(resolve=>c.resolve=resolve)}});
 vm.runInContext(piece("async function runGamePantry(","function updateGameCookHUD("),c);
 const session=c.gameCookContext;assert.equal(await c.runGamePantry({...session},"riverSoup",3),false);assert.equal(await c.runGamePantry(session,"riverSoup",2),false);assert.equal(await c.runGamePantry(session,"sunroot",3),false);
 const p=c.runGamePantry(session,"riverSoup",3);assert.equal(await c.runGamePantry(session,"riverSoup",3),false);c.resolve(true);assert.equal(await p,true);assert.deepEqual(JSON.parse(JSON.stringify(calls)),[["cafePantryDonate",{day:3,quantity:1,item:"riverSoup"}]]);assert.equal(c.gameCookPending,null);
});

test("nearby Blue story exposes only real accept and finish steps, with truthful pantry waiting",()=>{
 const c=vm.createContext({cafePantryRecord:()=>null});
 vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\n"+piece("function quickSoupStoryModel(","async function runQuickSoupStory("),c);
 const w={minute:480,player:{x:19,y:7,inventory:{riverSoup:1}},npcs:[{id:"lan",name:"蓝团",x:19,y:7},{id:"bai",name:"白曦",x:19,y:7}]};
 assert.equal(c.quickSoupStoryModel(w,"bai"),null);
 let v=c.quickSoupStoryModel(w,"lan");assert.equal(v.operation,"accept");assert.equal(v.eligible,true);
 w.player.x=12;w.player.y=12;assert.equal(c.quickSoupStoryModel(w,"lan").eligible,false);w.player.x=19;w.player.y=7;
 w.player.soupStory={id:"warm-soup-story",acceptedEventId:1,acceptedAt:240};v=c.quickSoupStoryModel(w,"lan");assert.equal(v.status,"accepted");assert.equal(v.operation,null);
 Object.assign(w.player.soupStory,{craftEventId:2,craftedAt:300,pendingPantry:{craftEventId:2,receiptId:4,stockId:3,at:360}});c.cafePantryRecord=()=>({itemId:"riverSoup",eventId:3,at:360});
 v=c.quickSoupStoryModel(w,"lan");assert.match(v.detail,/等待居民实际取用/);assert.equal(v.operation,null);
 Object.assign(w.player.soupStory,{shareEventId:5,sharedAt:420,recipient:"bai",gain:65,mealEventId:4});v=c.quickSoupStoryModel(w,"lan");assert.match(v.detail,/白曦 已实际用餐/);assert.equal(v.operation,"finish");assert.equal(v.reward,12);
 Object.assign(w.player.soupStory,{status:"complete",completionEventId:6,completedAt:480});v=c.quickSoupStoryModel(w,"lan");assert.equal(v.operation,null);assert.equal(v.status,"complete");
});
test("quick soup story action revalidates session, proximity, phase and single flight",async()=>{
 const calls=[],status={textContent:""},session={npc:"lan",epoch:1,mode:"public",pending:false},c=vm.createContext({quickSession:session,quickSessionCurrent:s=>!!s&&s.npc==="lan"&&s.epoch===1,nearbyLocked:()=>false,nearbyResidentView:()=>[{id:"lan"}],W:{},SOUP_STORY:{id:"warm-soup-story"},quickSoupStoryModel:()=>({operation:"accept",eligible:true}),renderQuickResident(){},$:id=>id==="quickDialog"?{open:true}:status,act:(type,data)=>{calls.push([type,data]);return new Promise(resolve=>c.resolve=resolve)}});
 vm.runInContext(piece("async function runQuickSoupStory(","function renderQuickContext("),c);
 assert.equal(await c.runQuickSoupStory({...session},"accept"),false);assert.equal(await c.runQuickSoupStory(session,"finish"),false);
 const p=c.runQuickSoupStory(session,"accept");assert.equal(session.pending,true);assert.equal(await c.runQuickSoupStory(session,"accept"),false);c.resolve(true);assert.equal(await p,true);assert.equal(session.pending,false);assert.match(status.textContent,/已接取/);
 c.quickSoupStoryModel=()=>({operation:"finish",eligible:true});const p2=c.runQuickSoupStory(session,"finish");c.quickSession={...session,epoch:2};c.resolve(true);assert.equal(await p2,true);assert.match(status.textContent,/已接取/);assert.deepEqual(JSON.parse(JSON.stringify(calls)),[["story",{id:"warm-soup-story",operation:"accept"}],["story",{id:"warm-soup-story",operation:"finish"}]]);
});

test("food cue uses real inventory, hunger, rest, daily limit and legal interaction distance",()=>{
 const c=vm.createContext({TRAVELER_MEALS:{honeyBread:40,riverSoup:65}});
 const market=readFileSync("src/npc-market.js","utf8"),base=market.slice(market.indexOf("const SATIETY_INITIAL="),market.indexOf("// The remote residents"));
 const share=market.slice(market.indexOf("function shareMealView("),market.indexOf("// A read-only list"));
 vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\n"+market.slice(0,market.indexOf("// The ledger is tracked prospectively"))+"\n"+base+"\n"+share+"\n"+piece("function gameMealCue(","function updateNearbyHUD("),c);
 const n={id:"bai",x:19,y:7,satiety:25,action:"rest"},w={minute:480,player:{x:19,y:7,inventory:{riverSoup:1,honeyBread:1}},npcs:[n]};
 let v=c.gameMealCue(w,n);assert.equal(v.meal,"riverSoup");assert.equal(v.ready,true);assert.equal(v.gain,65);assert.match(v.detail,/可分享暖湾鱼汤/);
 w.player.inventory.riverSoup=0;assert.equal(c.gameMealCue(w,n).meal,"honeyBread");w.player.inventory.honeyBread=0;assert.equal(c.gameMealCue(w,n),null);
 w.player.inventory.riverSoup=1;n.lastTravelerMealDay=0;assert.equal(c.gameMealCue(w,n),null);delete n.lastTravelerMealDay;n.satiety=46;assert.equal(c.gameMealCue(w,n),null);
 n.satiety=25;n.action="walk";assert.equal(c.gameMealCue(w,n),null);n.action="rest";n.destination="cafe";assert.equal(c.gameMealCue(w,n),null);delete n.destination;
 Object.assign(n,{x:1,y:23});Object.assign(w.player,{x:1,y:20});v=c.gameMealCue(w,n);assert.equal(v.ready,false);assert.match(v.detail,/饥饿/);
 Object.assign(w.player,{x:1,y:23});assert.equal(c.gameMealCue(w,n).ready,true);
});

test("café facade pantry is driven by valid shared stock, actual consumption and current day",()=>{
 const c=vm.createContext({TRAVELER_MEALS:{honeyBread:40,riverSoup:65}});
 const market=readFileSync("src/npc-market.js","utf8");vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/items.js","utf8")+"\n"+market.slice(market.indexOf("function cafePantryRecord("),market.indexOf("function cafePantryCookedStock("))+"\n"+piece("function cafePantrySceneView(","function currentNearbyInteraction(")+piece("function cafePantryShelfRects(","let pantryArtWorld="),c);
 const w={minute:480,player:{x:19,y:7,inventory:{},cafePantryReceipt:{itemId:"riverSoup",eventId:8}},npcs:[]};
 const row={entry:"cook:cafe",status:"查看食材与菜谱"},rows=[row,{entry:"other",status:"其他"}];assert.equal(c.cafePantrySceneView(w).phase,"empty");assert.equal(c.withPantrySceneStatus(w,rows),rows);
 w.player.inventory.riverSoup=1;assert.match(c.withPantrySceneStatus(w,rows)[0].status,/可存放/);assert.equal(row.status,"查看食材与菜谱");
 w.cafePantry={day:0,at:420,eventId:1,itemId:"riverSoup"};let v=c.cafePantrySceneView(w);assert.equal(v.phase,"waiting");assert.equal(v.status,"暖湾鱼汤待取用");
 const filled=c.cafePantryShelfRects(v.phase,v.item),empty=c.cafePantryShelfRects("empty",null),bread=c.cafePantryShelfRects("waiting","honeyBread");
 assert.ok(filled.some(r=>r.kind==="meal"));assert.ok(bread.some(r=>r.kind==="meal"));assert.notDeepEqual(filled,bread);assert.ok(!empty.some(r=>r.kind==="meal"));
 assert.ok(filled.every(r=>r.x>=0&&r.y>=0&&r.x+r.w<=30&&r.y+r.h<=30));assert.equal(c.mapPassable(17,5),false);
 Object.assign(w.cafePantry,{mealAt:450,mealEventId:2,npcId:"lan"});v=c.cafePantrySceneView(w);assert.equal(v.phase,"served");assert.ok(!c.cafePantryShelfRects(v.phase,v.item).some(r=>r.kind==="meal"));assert.ok(c.cafePantryShelfRects(v.phase,v.item).some(r=>r.kind==="check"));
 w.minute=1500;assert.equal(c.cafePantrySceneView(w).phase,"empty");w.cafePantry.itemId="unknown";assert.equal(c.cafePantrySceneView(w).phase,"empty");
});

test("mobile follow camera keeps the southern-edge traveler clear of touch controls without extending walkable map bounds",()=>{
 const c=vm.createContext({});vm.runInContext(piece("function gameFollowCamera(","function relocateGameNode("),c);
 const worldWidth=2176,worldHeight=1344,w=390,h=739,hero={x:65*32+16,y:38*32+16};
 for(const zoom of [1.08,1.35,1.89]){
  const base=c.gameFollowCamera(hero,w,h,worldWidth,worldHeight,zoom),oldScreen=(hero.y-base.y)*base.scale;
  const r=c.gameFollowBottomSafeCamera(base,hero,w,h,w,true,0);
  assert.ok(oldScreen>h*.58);assert.ok(r.pad>0&&r.pad<=h*.43);assert.ok((hero.y-r.camera.y)*r.camera.scale<=h*.58+1e-8);
  assert.equal(r.camera.x,base.x);assert.equal(r.camera.scale,base.scale);assert.equal(r.camera.ox,base.ox);
  const screen=(hero.y-r.camera.y)*r.camera.scale;assert.equal(Math.round(r.camera.y+screen/r.camera.scale),hero.y);assert.ok(r.camera.y+h/r.camera.scale>worldHeight);
  // The actual canvas click inverse still rejects coordinates outside map.
  assert.ok(r.camera.y+(h-2)/r.camera.scale>worldHeight);
  let prev=r.pad;for(let i=0;i<50;i++){const next=c.gameFollowBottomSafeCamera(base,hero,w,h,w,false,prev);assert.ok(next.pad<=prev);prev=next.pad}assert.equal(prev,0);
  assert.equal(c.gameFollowBottomSafeCamera(base,hero,w,h,w,false,r.pad,true).pad,0);
 }
 const middle={x:1000,y:650},base=c.gameFollowCamera(middle,w,h,worldWidth,worldHeight);assert.equal(c.gameFollowBottomSafeCamera(base,middle,w,h,w,true).pad,0);
 const desktop=c.gameFollowCamera(hero,1363,823,worldWidth,worldHeight);assert.equal(c.gameFollowBottomSafeCamera(desktop,hero,1363,823,1363,true,100).camera,desktop);
 assert.match(client,/if\(px<0\|\|py<0\|\|px>=ground.width\|\|py>=ground.height\)return/);
});

test("desktop follow camera exposes actual southeast boss and legal warning area above combat controls",()=>{
 const c=vm.createContext({});vm.runInContext(piece("function gameFollowCamera(","function relocateGameNode("),c);
 const worldWidth=2432,worldHeight=1344,w=1363,h=823,hero={x:71*32+16,y:37*32+16},target={x:71*32+16,y:38*32+16,extent:80};
 for(const zoom of [1.2,1.5,2.1]){
  const base=c.gameFollowCamera(hero,w,h,worldWidth,worldHeight,zoom),safe=c.gameCombatDesktopSafeCamera(base,hero,target,w,h,w,true,0);
  assert.ok(safe.pad>0&&safe.pad<=h*.43);assert.equal(safe.camera.x,base.x);assert.equal(safe.camera.scale,base.scale);
  assert.ok((target.y-safe.camera.y)*safe.camera.scale+target.extent*safe.camera.scale<=h-174+1e-6);
  const screen=(target.y-safe.camera.y)*safe.camera.scale;assert.equal(Math.round(safe.camera.y+screen/safe.camera.scale),target.y);
  assert.ok(safe.camera.y+h/safe.camera.scale>worldHeight);
  const eased=c.gameCombatDesktopSafeCamera(base,hero,null,w,h,w,false,safe.pad);assert.ok(eased.pad<safe.pad);
  assert.equal(c.gameCombatDesktopSafeCamera(base,hero,null,w,h,w,false,safe.pad,true).pad,0);
 }
 const middle={x:1100,y:650},base=c.gameFollowCamera(middle,w,h,worldWidth,worldHeight);assert.equal(c.gameCombatDesktopSafeCamera(base,middle,{...middle,extent:80},w,h,w,true,0).pad,0);
 assert.equal(c.gameCombatDesktopSafeCamera(base,hero,target,w,h,390,true,100).pad,0);
});

test("desktop camera follows actual clipped and offset threat markers instead of a guessed square",()=>{
 const c=vm.createContext({});vm.runInContext(piece("function gameFollowCamera(","function relocateGameNode("),c);
 const w=1363,h=823,ww=2432,wh=1344,hero={x:71*32+16,y:37*32+16},enemy={x:71*32+16,y:38*32+16};
 const base=c.gameFollowCamera(hero,w,h,ww,wh,1.5);
 const old=c.gameCombatDesktopSafeCamera(base,hero,{...enemy,extent:80},w,h,w,true,0);
 const actual={...enemy,extent:26,marks:[{...enemy,extent:16},{x:enemy.x+32,y:enemy.y,extent:16}]};
 const next=c.gameCombatDesktopSafeCamera(base,hero,actual,w,h,w,true,0);
 assert.ok(next.pad>0&&next.pad<old.pad-40);
 for(const m of actual.marks)assert.ok(base.oy+(m.y-next.camera.y+m.extent)*base.scale<=h-174);
 const offset={x:enemy.x-128,y:enemy.y-128,extent:26,marks:[{...enemy,extent:16}]};
 const remote=c.gameCombatDesktopSafeCamera(base,offset,offset,w,h,w,true,0);
 assert.ok(remote.pad>0,"remote fixed aim is protected even when the caster is elsewhere");
 assert.ok(base.oy+(enemy.y-remote.camera.y+16)*base.scale<=h-174);
});

test("a remote station arrival clears the old walking animation without fabricating a new path",()=>{
 const c=vm.createContext({T:32,renderPos:{peer:{x:680,y:336}},walkRoutes:{peer:[{x:710,y:336}]},routes:0,routeTiles(){c.routes++;return [{x:13,y:10}]}});
 vm.runInContext(piece("function remoteRoute(","function updateCoopSignalHUD("),c);
 vm.runInContext('remoteRoute({id:"peer",x:54,y:10},{id:"peer",x:12,y:10,relocated:true})',c);
 assert.equal(c.routes,0);assert.equal(c.walkRoutes.peer.length,0);assert.equal(c.renderPos.peer.x,400);
 vm.runInContext('remoteRoute({id:"peer",x:12,y:10,relocated:true},{id:"peer",x:12,y:10,relocated:true})',c);
 assert.equal(c.routes,0);
 vm.runInContext('remoteRoute({id:"peer",x:12,y:10,relocated:true},{id:"peer",x:13,y:10})',c);
 assert.equal(c.routes,1);assert.equal(c.walkRoutes.peer.length,1);
});


test("nearby traveler map disclosure keeps explicit expansion, accurate count, and resets after departure",()=>{
 const nodes=new Map(),node=id=>nodes.get(id)||nodes.set(id,{dataset:{},hidden:false,textContent:"",innerHTML:"",setAttribute(key,value){this[key]=value},contains(){return false},querySelectorAll(){return []},querySelector(){return null}}).get(id);
 const c=vm.createContext({$:node,rows:[{id:"remote-1234",name:"测试旅人",distance:1},{id:"remote-5678",name:"第二位",distance:2}],currentNearbyTravelers(){return c.rows},nearbyWaveLocked:()=>false,esc:s=>s,document:{activeElement:null}});
 vm.runInContext(piece("function setNearbyTravelerExpansion(","// The public-facing cabinet"),c);
 vm.runInContext("updateNearbyTravelerHUD()",c);
 const bar=node("nearbyTravelerBar"),toggle=node("nearbyTravelerToggle");
 assert.equal(bar.dataset.expanded,"false");assert.equal(toggle["aria-expanded"],"false");assert.equal(node("nearbyTravelerCount").textContent,"2 位");
 toggle.onclick();assert.equal(bar.dataset.expanded,"true");assert.match(node("nearbyTravelerChips").innerHTML,/remote-1234.*remote-5678/);
 c.rows=[{id:"remote-1234",name:"测试旅人",distance:0}];vm.runInContext("updateNearbyTravelerHUD()",c);
 assert.equal(bar.dataset.expanded,"true");assert.equal(node("nearbyTravelerCount").textContent,"1 位");
 c.rows=[];vm.runInContext("updateNearbyTravelerHUD()",c);assert.equal(bar.hidden,true);assert.equal(bar.dataset.expanded,"false");
 c.rows=[{id:"remote-5678",name:"第二位",distance:1}];vm.runInContext("updateNearbyTravelerHUD()",c);
 assert.equal(bar.hidden,false);assert.equal(toggle["aria-expanded"],"false");
});


test("bounded crowd formations keep the local traveler centered and stable independent of arrival order",()=>{
 const c=vm.createContext({});vm.runInContext(piece("function actorCrowdOffsets(","let lastFrame=performance.now()"),c);
 const ids=["player",...Array.from({length:24},(_,i)=>"remote-"+i),...Array.from({length:10},(_,i)=>"npc-"+i)];
 for(const scale of [.45,.8,1.5,2]){
  const offsets=vm.runInContext("actorCrowdOffsets("+JSON.stringify(ids)+","+scale+")",c);
  assert.equal(offsets.get("player").x,0);assert.equal(offsets.get("player").y,0);
  assert.equal(offsets.size,ids.length);assert.equal(new Set([...offsets.values()].map(o=>o.x+","+o.y)).size,ids.length);
  for(const o of offsets.values()){assert.ok(Math.abs(o.x)*scale<=81);assert.ok(Math.abs(o.y)*scale<=59)}
  const again=vm.runInContext("actorCrowdOffsets("+JSON.stringify(ids.slice().reverse())+","+scale+")",c);
  for(const id of ids){assert.equal(offsets.get(id).x,again.get(id).x);assert.equal(offsets.get(id).y,again.get(id).y)}
 }
});

 test("nearby player and same-tile resident have separate visual anchors without moving the player or widening visitor-only clusters",()=>{
 const c=vm.createContext({});vm.runInContext(piece("function actorCrowdOffsets(","let lastFrame=performance.now()"),c);
 for(const scale of [.65,1,1.5,2]){const a=vm.runInContext('actorCrowdOffsets(["mi","player"],'+scale+')',c),b=vm.runInContext('actorCrowdOffsets(["remote-1","player"],'+scale+')',c);assert.equal(a.get("player").x,0);assert.equal(a.get("player").y,0);assert.ok(a.get("mi").x>b.get("remote-1").x);assert.ok(a.get("mi").x*scale>=30);assert.ok(a.get("mi").x*scale<=59);assert.ok(Math.abs(b.get("remote-1").x*scale-24)<=scale);const lift=vm.runInContext('sameTileResidentLabelLift(["mi","player"],"mi",29,'+scale+')',c);assert.ok(lift*scale>=24&&lift*scale<=24+scale);assert.equal(vm.runInContext('sameTileResidentLabelLift(["mi","player"],"player",0,'+scale+')',c),0);}
});

// Equal-sized tolerant hit rectangles overlap in a genuine same-tile group.
test("actor picking selects the nearest rendered sprite, not the first world-array entry",()=>{
 const c=vm.createContext({});vm.runInContext(piece("function nearestMapActor(",'canvas.addEventListener("click"'),c);
 const a={id:"post"},b={id:"cheng"},v={id:"remote-1"},positions={post:{x:90,y:100},cheng:{x:110,y:100},"remote-1":{x:127,y:100}};
 c.actors=[a,b,v];c.positions=positions;
 for(const [x,y,id] of [[90,94,"post"],[110,94,"cheng"],[127,94,"remote-1"],[110,130,"cheng"],[300,300,null]]){
  const result=vm.runInContext(`nearestMapActor(actors,${x},${y},positions,{})`,c);assert.equal(result?.id||null,id);
  const reversed=vm.runInContext(`nearestMapActor([...actors].reverse(),${x},${y},positions,{})`,c);assert.equal(reversed?.id||null,id);
 }
 assert.equal(vm.runInContext('nearestMapActor(actors,110,94,{},positions).id',c),"cheng");
 assert.equal(vm.runInContext('nearestMapActor([],110,94,positions,{} )',c),null);
});


test("game-only hidden resident panel skips heavy HTML and hidden player polling but renders whenever its menu is visible",()=>{
 const c=vm.createContext({gameMounted:true,gameDrawer:null});vm.runInContext(piece("function residentPanelVisible()","function renderPlayerPanel()"),c);
 const visible=()=>vm.runInContext("residentPanelVisible()",c);assert.equal(visible(),false);for(const kind of ["news","settings",null]){c.gameDrawer=kind;assert.equal(visible(),false)}c.gameDrawer="menu";assert.equal(visible(),true);c.gameMounted=false;c.gameDrawer=null;assert.equal(visible(),true);
 assert.match(client,/function renderPanel\(\)\{if\(!W\|\|!residentPanelVisible\(\)\)return/);assert.match(client,/function renderPlayerPanel\(\)\{\s*if\(!W\|\|!residentPanelVisible\(\)\)return/);
});


test("ordinary sync negotiates immutable sections; malformed compact response reads full once without changing prior view on error",async()=>{
 const h=harness({storedPause:true});h.c.W.npcs[0].memory="真".repeat(2000);const saved=JSON.stringify(h.c.W.npcs),base=h.state(1,510);delete base.world.npcs;base.stateOmitted=["npcs"];
 h.responses.push(h.reply(base));assert.equal(await h.run("getState()"),true);assert.equal(JSON.stringify(h.c.W.npcs),saved);assert.equal(h.c.W.minute,510);assert.match(JSON.parse(h.requests[0].headers["x-lumen-state-sections"]).npcs,/^[a-f0-9]{64}$/);
 const bad={...h.state(2,540),stateOmitted:["player"]};h.responses.push(h.reply(bad),h.reply(h.state(2,540)));assert.equal(await h.run("getState()"),true);assert.equal(h.c.W.minute,540);assert.equal(h.requests.length,3);assert.deepEqual(h.requests[2].headers,{});
 h.responses.push(h.reply({...h.state(3,570),stateOmitted:["player"]}),h.reply({},503));assert.equal(await h.run("getState()"),false);assert.equal(h.c.W.minute,540);assert.equal(h.requests.length,5);assert.ok(h.requests.every(r=>r.method==="GET"));
});

test('evening charity shortcut is relevant only to actual bread/parcel and preserves primary mobile action plus two-chip cap',()=>{
 let visible={near:true,held:0,nearMarket:false,parcel:null},mobile=true;
 const c=vm.createContext({marketMealView:()=>visible,mapRoute:()=>[],sites:{bakery:{},market:{}},matchMedia:()=>({matches:mobile})});vm.runInContext(piece('function marketMealRows(','function currentNearbyInteraction('),c);
 const w={player:{}},rows=[{id:'needed-supply'},{id:'bakery-place'},{id:'other'}];
 assert.equal(c.marketMealRows(w,rows),rows);
 visible={...visible,held:1,eligible:true};let next=c.marketMealRows(w,rows);assert.equal(next.length,2);assert.equal(next[0],rows[0]);assert.equal(next[1].id,'market-meal-bakery');assert.equal(next[1].status,'可捐赠1份');
 mobile=false;assert.equal(c.marketMealRows(w,rows).length,3);
 visible={near:false,nearMarket:true,held:0,parcel:null};assert.equal(c.marketMealRows(w,rows),rows);
 visible={...visible,parcel:{phase:'eaten'}};mobile=true;next=c.marketMealRows(w,rows);assert.equal(next.length,2);assert.equal(next[0],rows[0]);assert.equal(next[1].id,'market-meal-market');assert.equal(next[1].status,'已实际用餐');
});

test("mobile destination preview reserves the upper map margin, wraps long text and yields to combat",()=>{
 const html=readFileSync("src/index.html","utf8");
 assert.match(html,/body\.game-shell \.mapframe>#destinationRouteHUD:not\(\[hidden\]\)\{left:7px;right:7px;top:122px;bottom:auto;width:auto;max-width:calc\(100% - 14px\)/);
 assert.match(html,/#destinationRouteHUD>div:first-child\{min-width:0;flex:1 1 100%;overflow-wrap:anywhere/);
 assert.match(html,/body\.game-shell\.game-combat-active \.mapframe>#destinationRouteHUD:not\(\[hidden\]\)\{display:none!important\}/);
 assert.match(html,/#fishingHUD:not\(\[hidden\]\)\{top:78px;bottom:auto/);
 assert.match(client,/const panel=\$\("destinationRouteHUD"\),v=currentDestinationPreview\(\);if\(!panel\)return;panel.hidden=!destinationKey\|\|!W/);
});


test("quick direction chooser only fills one valid question in the current nearby chat and never submits",()=>{
 const input={value:"",dispatchEvent(){seen++}},dialog={open:true},session={npc:"bai",pending:false,epoch:1},calls=[];let seen=0;
 const c=vm.createContext({quickSession:session,quickSessionCurrent:s=>s===session&&s.epoch===1,MAP_CONFIG:{places:{lighthouse:{name:"星潮灯塔"}}},W:{},nearbyResidentView:()=>[{id:"bai"}],nearbyLocked:()=>false,$:id=>id==="quickInput"?input:dialog,Event:class{},act:(...a)=>calls.push(a)});
 vm.runInContext(piece("function fillQuickDirection(", '$("quickDirectionChoice").innerHTML='),c);
 assert.equal(c.fillQuickDirection("fake"),false);input.value="我的话";assert.equal(c.fillQuickDirection("lighthouse"),false);assert.equal(input.value,"我的话");
 input.value="";assert.equal(c.fillQuickDirection("lighthouse"),true);assert.equal(input.value,"星潮灯塔怎么走？");assert.equal(seen,1);assert.deepEqual(calls,[]);
 input.value="";session.epoch=2;assert.equal(c.fillQuickDirection("lighthouse"),false);assert.equal(input.value,"");
});

test("evening commercial action is distinct and never displaces the primary or charity shortcut",()=>{
 let meal={near:true,nearMarket:false},bread={opened:false};const c=vm.createContext({marketMealView:()=>meal,marketBreadView:()=>bread,mapRoute:()=>[],sites:{bakery:{},market:{}},matchMedia:()=>({matches:true})});vm.runInContext(piece('function marketBreadRows(','function currentNearbyInteraction('),c);
 const w={player:{}},rows=[{id:'bakery-procurement'},{id:'bakery-place'}];let result=c.marketBreadRows(w,rows);assert.equal(result[0],rows[0]);assert.equal(result[1].id,"market-bread-bakery");assert.equal(result[1].status,"免费开放");
 const charity=[rows[0],{entry:'market-meal:bakery'}];assert.equal(c.marketBreadRows(w,charity),charity);
 meal={near:false,nearMarket:true};assert.equal(c.marketBreadRows(w,rows),rows);bread={opened:true};result=c.marketBreadRows(w,rows);assert.equal(result[1].id,"market-bread-market");assert.equal(result.length,2);
});

test("evening resident sale receipt separates real outcome, payment and event evidence",()=>{
 const receipt={phase:"sold",loadId:1065,arrivalId:1079,finishId:1080,finishedAt:11310,buyerId:"hui",gain:40};let view={opened:true,parcel:receipt,bread:4,reserve:4,window:{state:"waiting",day:7,next:8*1440+1140,missing:1,charityPending:false}};const c=vm.createContext({marketBreadView:()=>view,busy:false,playerTraveling:()=>false,heldKeys:new Set(),esc:x=>String(x),dt:x=>"第8天 20:30"});vm.runInContext(piece("function marketBreadHTML(","function placeGuideHTML("),c);const html=c.marketBreadHTML({npcs:[{id:"hui",name:"绘溪"}]},"market");assert.match(html,/<b>绘溪 实际买下并用餐<\/b><span class="market-bread-gain">饱腹 \+40 · 实付3星币<\/span>/);assert.match(html,/<small>装载 #1065 · 抵达 #1079<\/small><small>成交 #1080 · 第8天 20:30<\/small>/);assert.doesNotMatch(html,/data-market-bread-open/);const bakery=c.marketBreadHTML({npcs:[{id:"hui",name:"绘溪"}]},"bakery");assert.match(bakery,/下次检查：明日 19:00 · 仅在实际余量与邮路满足时装载；当前距5份差1份/);view.window={...view.window,day:8,charityPending:true};const later=c.marketBreadHTML({npcs:[{id:"hui",name:"绘溪"}]},"bakery");assert.match(later,/上次 · 绘溪 实际买下并用餐/);assert.match(later,/今日 19:00/);assert.match(later,/当前有爱心餐优先/);view={...view,parcel:{...receipt,phase:"transit",finishId:undefined},window:{state:"held",day:8,next:null}};const held=c.marketBreadHTML({npcs:[{id:"hui",name:"绘溪"}]},"bakery");assert.match(held,/本份尚未成交或归回，不会另装一份/);assert.doesNotMatch(held,/下次检查：/);
});

test("star island shore uses real collision, hides non-walkable outer columns, preserves bridge and animates only real new sea",()=>{
 const width=76*32,height=52*32,pixels=new Uint8Array(width*height*4),ctx=vm.createContext({T:32,C:76,R:52,ctx:{},pixels,width,height,
 rect:(_g,x,y,w,h,color)=>{const rgb=/^#[a-f0-9]{6}$/i.test(color)?parseInt(color.slice(1),16):0;for(let yy=Math.max(0,Math.floor(y));yy<Math.min(height,Math.ceil(y+h));yy++)for(let xx=Math.max(0,Math.floor(x));xx<Math.min(width,Math.ceil(x+w));xx++){const i=(yy*width+xx)*4;pixels[i]=rgb>>16;pixels[i+1]=(rgb>>8)&255;pixels[i+2]=rgb&255;pixels[i+3]=255;}}
 });
 const ac=readFileSync("src/adventure-client.js","utf8");vm.runInContext(readFileSync("src/map.js","utf8")+"\n"+readFileSync("src/adventure.js","utf8")+"\n"+ac.slice(ac.indexOf("function adventureTerrainRects("),ac.indexOf("function drawAdventureMonster("))+"\n"+piece("function rnd(","\n")+"\n"+piece("const LAND_PALETTES=","const ground=document.createElement"),ctx);
 const run=code=>vm.runInContext(code,ctx);run("mapArtSeason='spring';mapBase()");
 assert.equal(run("starIslandShoreRects(71,42).length"),0);assert.equal(run("starIslandShoreRects(71,43).length"),0);assert.equal(run("starIslandShoreRects(71,41).length"),0);
 const sample=(x,y,px=16,py=16)=>{const i=((y*32+py)*width+x*32+px)*4;return (pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2]};
 for(const x of [0,75])for(let y=42;y<52;y++){assert.equal(run("mapPassable("+x+","+y+")"),false);assert.ok([0x43869a,0x80b7bf,0x9dcbd0].includes(sample(x,y)))}
 assert.equal(run("starIslandShoreRects(75,47).some(r=>r.kind==='foam')"),true);assert.equal(run("starIslandShoreRects(74,47).some(r=>r.kind==='wet-sand')"),true);assert.notEqual(sample(71,42),0x43869a);
 const a=run("buildWaterSurfaceAnchors(pixels,width,height)").filter(p=>p.kind==="sea"&&p.y>=42*32);assert.ok(a.length>100);for(const p of a)assert.equal(run("mapPassable("+Math.floor(p.x/32)+","+Math.floor(p.y/32)+")"),false);
 const colors=[60,65,73].map(x=>run("adventureTerrainRects("+x+",46,'spring')[0].color"));assert.equal(new Set(colors).size,3);
});

test("real island chart reader or hearsay prompt fills an empty draft only and stays free without a model",async()=>{
 const m=await import("../worker/index.js"),w=m.initialWorld();
 for(const p of m.islandChartView(w).points){m.movePlayer(w,p);m.islandChartObserve(w,{id:p.id,minute:w.minute})}
 m.movePlayer(w,{x:5,y:7});m.islandChartSubmit(w,{evidenceIds:m.islandChartView(w).points.map(p=>p.record.eventId)});
 let relay;for(let i=0;i<180&&!relay;i++){m.advanceLife(w,1);relay=m.islandChartRelays(w)[0]}assert.ok(relay);
 const h=quickChatHarness(),ctx=h.context;ctx.W=w;ctx.islandChartBoard=m.islandChartBoard;ctx.islandChartHeard=m.islandChartHeard;ctx.islandChartReadProof=m.islandChartReadProof;
 const source=readFileSync("src/items.js","utf8");vm.runInContext(source.slice(source.indexOf("function islandChartIntent("),source.indexOf("function islandChartReadText(")),ctx);
 ctx.mapDirectionQuery=()=>null;ctx.patrolReportIntent=()=>false;ctx.freeRuleChatIntent=m.freeRuleChatIntent;ctx.Event=function(name){this.type=name};
 const input=h.get("quickInput"),btn=h.get("quickIslandChart");input.dispatchEvent=()=>ctx.updateQuickDraftControls({id:ctx.quickNPC});
 h.setCandidates([{id:relay.listenerId},{id:relay.speakerId}]);h.open(relay.listenerId);assert.equal(btn.hidden,false);assert.match(btn.textContent,/转述/);
 input.value="已有草稿";ctx.renderQuickResident();assert.equal(btn.disabled,true);assert.equal(btn.onclick(),false);assert.equal(input.value,"已有草稿");
 input.value="";ctx.renderQuickResident();assert.equal(btn.onclick(),true);assert.match(input.value,/听谁说过星潮群岛海图/);assert.equal(h.calls.length,0);assert.equal(btn.disabled,true);
 ctx.mode="ai";ctx.model={configured:false,canUseAI:false,quotaReached:true};await h.send();assert.equal(h.calls.length,1);assert.equal(h.calls[0].data.mode,"ai");assert.match(h.calls[0].data.message,/海图/);h.close();
 h.open(relay.speakerId);assert.match(btn.textContent,/亲自研读/);assert.equal(btn.onclick(),true);assert.match(input.value,/亲自研读过/);h.close();
 h.setCandidates([{id:"shi"}]);h.open("shi");assert.equal(btn.hidden,true);
});

test("draft cost hint distinguishes guaranteed free rule intent from possible model call without sending",async()=>{
 const {freeRuleChatIntent}=await import("../worker/index.js"),ctx=vm.createContext({freeRuleChatIntent});vm.runInContext(piece("function quickFreeQuestion(","function fillQuickIslandChart("),ctx);
 const f=ctx.quickChatModeText;assert.match(f("rule",false,"你好"),/免费规则/);assert.match(f("ai",true,"你最近三天生活怎么样？"),/本条事实问答免费/);assert.match(f("ai",false,"星潮灯塔怎么走？"),/本条事实问答免费/);assert.match(f("ai",true,"讲个原创故事吧"),/可能消耗1次/);assert.match(f("ai",false,"讲个原创故事吧"),/暂不能发送/);assert.match(f("ai",false,""),/事实问答仍免费/);
});

 test("practice circuit markup discloses real progress, locked status, game-day rollover and safe return",()=>{
 const ac=readFileSync("src/adventure-client.js","utf8"),c=vm.createContext({esc:x=>String(x),W:{},adventurePracticeApproachPath:()=>[{x:1,y:1}]});
 vm.runInContext(ac.slice(ac.indexOf("function adventurePracticeCircuitText("),ac.indexOf("function adventureTacticsPanelHTML(")),c);
 const steps=[{key:"J",name:"普攻命中",count:5,goal:3,done:true,locked:false},{key:"K",name:"蓄力命中",count:0,goal:1,done:false,locked:true},{key:"L",name:"成功守势",count:0,goal:1,done:false,locked:true},{key:"H",name:"实际闪避",count:0,goal:1,done:false,locked:true}];
 c.v={practice:{circuit:{steps,count:1,total:4,next:steps[1],complete:false}},zone:null,wildThreat:false};
 const html=vm.runInContext("adventurePracticeCircuitHTML(v,false)",c);assert.match(html,/data-practice-key="J" data-state="done" aria-label="J 普攻命中 已完成 3\/3"/);assert.match(html,/data-practice-key="K" data-state="locked" aria-label="K 蓄力命中 Lv.2解锁 0\/1"/);assert.equal((html.match(/<li class="practice-circuit-step"/g)||[]).length,4);assert.match(html,/游戏日更替后重新计数/);assert.match(html,/前往练习木桩 · 1格/);c.v.wildThreat=true;assert.match(vm.runInContext("adventurePracticeCircuitHTML(v,false)",c),/data-adventure-travel="practice-circuit" disabled>请先安全回镇/);
 });

 test("town economy does not attribute postal charity or commercial escrow to bakery physical stock",()=>{
 const c=vm.createContext({esc:String,marketOffset:0,worldMode:"private",npcBreadStockBreakdown:()=>({bakery:5,cafeTransit:1,cafeShelf:0,cafeCharity:0,postalCharityShelf:0,postalCharityHeld:1,postalCommercialHeld:0,total:7}),cafePantryView:()=>({cookedStock:0}),npcLedgerView:()=>({now:{coins:7,berries:3,bread:7},days:[],currentDay:0}),bakeryDonationHTML:()=>"",cafePantryHTML:()=>"",cafeFeedbackHTML:()=>"",communitySoupHTML:()=>""});vm.runInContext(piece("function marketOverviewHTML(","function updateMealNeedsHUD("),c);const html=vm.runInContext("marketOverviewHTML({npcs:[]})",c);assert.match(html,/面包坊 5 · 蓝团在途 1/);assert.match(html,/夕市爱心餐架 0 · 小邮爱心代运 1 · 小邮商业代售 0/);assert.match(html,/上述合计 7 份/);assert.doesNotMatch(html,/面包坊 6/);
 });

 test("harbor catch receipts show different real catch and meal dates on distinct lines",()=>{
 const c=vm.createContext({harborCatchView:()=>({opened:true,near:true,window:"06:00–10:00",satiety:77,pending:{at:8670,catchId:700,workId:699},history:[{at:540,catchId:25,workId:22,mealId:650,mealAt:7050,gain:40}]}),busy:false,playerTraveling:()=>false,heldKeys:new Set(),esc:String,dt:x=>"第"+(Math.floor(x/1440)+1)+"天 "+x%1440});vm.runInContext(piece("function harborCatchHTML(","function harborBreakHTML("),c);const html=c.harborCatchHTML({});assert.match(html,/aria-label="实际存鱼凭证"><b>已实际收笼 · 自用湾鱼 ×1<\/b><small>收笼 第7天 30 · #700<\/small><small>当天工作 #699/);assert.match(html,/aria-label="实际湾鱼晚餐凭证"><b>✓ 实际晚餐 · 饱腹 \+40<\/b><small>收笼 第1天 540 · #25<\/small><small>烹食 第5天 1290 · #650<\/small>/);
 });

 test("nearby harbor activity reflects only actual stored or today's eaten fish without changing the existing shortcut",()=>{
 const c=vm.createContext({harborBreakView:()=>({near:true,opened:true,history:[]}),harborCatchView:w=>w.catchView,mapRoute:()=>[],sites:{harbor:{}}});vm.runInContext(piece("function harborBreakRows(","function openHarborBreak("),c);const fishing={kind:"service",entry:"fish",id:"fish"},landmark={kind:"landmark",id:"harbor"};const base={player:{},minute:7230,catchView:{pending:null,history:[]}};const rows=[fishing,landmark];assert.equal(c.harborBreakRows(base,rows)[0],fishing);assert.equal(c.harborBreakRows(base,rows)[1].status,"已开放");assert.equal(c.harborBreakRows({...base,catchView:{pending:{catchId:25},history:[]}},rows)[1].status,"已开放 · 湾鱼实存1");assert.equal(c.harborBreakRows({...base,catchView:{pending:null,history:[{mealId:650,mealAt:7220}]}},rows)[1].status,"已开放 · 湾鱼已食");assert.equal(c.harborBreakRows({...base,catchView:{pending:null,history:[{mealId:650,mealAt:7050}]}},rows)[1].status,"已开放");const away=[fishing];assert.equal(c.harborBreakRows(base,away),away);
 });

 test("mobile three nearby services reserve the safe touch-pad gap without changing the crowded traveler branch",()=>{
 const css=readFileSync("src/index.html","utf8"),sel="body.game-shell #gameInteraction:has(#nearbyLandmarkChips>button:nth-child(3)):not(:has(#nearbyTravelerBar:not([hidden])))";assert.ok(css.includes(sel+"{width:min(374px,calc(100% - 16px));grid-template-columns:minmax(0,1fr);max-height:min(31%,214px)}"));assert.ok(css.includes(sel+" #nearbyLandmarkChips{display:grid;grid-template-columns:minmax(0,1fr);flex-basis:100%;gap:4px}"));assert.ok(css.includes(".game-field-meal-active) #gameInteraction:has(#nearbyLandmarkChips>button:nth-child(3)):not(:has(#nearbyTravelerBar:not([hidden]))){bottom:126px}"));assert.ok(css.includes("#nearbyTravelerBar[data-expanded=\"true\"]:not([hidden])){max-height:42%}"));
 });

 test("three dock services and a live conversation share the compact resident row on mobile",()=>{
 const css=readFileSync("src/index.html","utf8"),sel="body.game-shell #gameInteraction:has(#nearbyLandmarkChips>button:nth-child(3)):has(#viewConversation:not([hidden])):has(#nearbyBar button):not(:has(#nearbyTravelerBar:not([hidden])))";assert.ok(css.includes(sel+"{grid-template-columns:minmax(0,1fr) minmax(0,176px)}"));assert.ok(css.includes(sel+" >*{grid-column:1/-1}"));assert.ok(css.includes(sel+" #viewConversation{grid-column:1;grid-row:1;"));assert.ok(css.includes(sel+" #nearbyBar{grid-column:2;grid-row:1;"));assert.match(client,/button.setAttribute\("aria-label",current\?label\+"： "\+names:label\)/);
 });
