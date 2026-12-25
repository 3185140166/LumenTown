import assert from "node:assert/strict";
import {test} from "node:test";
import vm from "node:vm";
import {readFileSync} from "node:fs";

// Executes actual client controller functions and event handlers, replacing
// only the real network, clock, frame rendering and DOM surface.
// Requests remain observable (method, revision, world, automatic flag).
const client=readFileSync("src/client.js","utf8");
const piece=(start,end)=>client.slice(client.indexOf(start),client.indexOf(end,client.indexOf(start)));
const controller=piece("let freePaused=false","function apply(j)")+
 piece("async function getState()","async function act(")+
 piece("function canAutoLife()",'$("sync").onclick=getState;')+
 piece('$("sync").onclick=getState;','$("addNpc").onclick=()=>');
function harness({storedPause=false,initialMode="rule",world="public"}={}){
 let clock=1000000,timerId=0;
 const requests=[],messages=[],timers=new Map(),items=new Map(),listeners={},storage=new Map(storedPause?[["lumen-free-paused","1"]]:[]),responses=[];
 const node=id=>items.get(id)||items.set(id,{textContent:"",disabled:false,open:false,classList:{toggle(){}},querySelectorAll:()=>[],innerHTML:""}).get(id);
 const state=(revision,minute=480,worldMode=world)=>({world:{minute,player:{x:12,y:12},npcs:[{id:"bai",x:5,y:7}],events:[]},revision,playerRevision:revision,worldMode,model:{configured:true,canUseAI:true,quotaReached:false}});
 const reply=(data,status=200)=>({status,ok:status>=200&&status<300,json:async()=>data});
 const c=vm.createContext({
  W:state(0).world,rev:0,playerRev:0,worldMode:world,worldEpoch:0,mode:initialMode,busy:false,auto:null,model:state(0).model,keyPosition:null,heldKeys:new Map(),mapView:"overview",draft:"",presenceData:null,publicMessages:[],selectedVisitor:null,chatFetchTime:0,journalResident:"all",trackedQuest:"book",navKey:"",navCache:null,wasWalking:false,renderPos:{},walkRoutes:{},
  Date:{now:()=>clock},AbortSignal,
  setInterval:(f,ms)=>{const id=++timerId;timers.set(id,{f,ms});return id},clearInterval:id=>timers.delete(id),
  setTimeout:()=>0,clearTimeout(){},sessionStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
  document:{hidden:false,addEventListener:(n,f)=>{listeners[n]=f}},window:{addEventListener:(n,f)=>{listeners[n]=f}},
  $:node,editing:()=>false,updateNearbyHUD(){},renderUI(){},clearLifeEvent(){},releaseKeys(){},updateNavigation(){},loadQuestTracking:()=>"book",setView(){},pollPresence(){},pollPublicChat(){},esc:x=>x,
  show:(s)=>messages.push(s),apply(j){c.W=j.world;c.rev=j.revision;c.playerRev=j.playerRevision;c.model=j.model},
  fetch:async(path,options={})=>{
   requests.push({path,method:options.method||"GET",body:options.body?JSON.parse(options.body):null});
   const next=responses.shift();if(!next)throw Error("unexpected request");
   if(typeof next==="function")return await next();
   if(next instanceof Error)throw next;return next;
  }
 });
 vm.runInContext(controller,c);
 const run=source=>vm.runInContext(source,c),flush=()=>new Promise(resolve=>setImmediate(resolve)),advance=ms=>{clock+=ms};
 return {c,run,advance,flush,state,reply,responses,requests,storage,timers,node,listeners,messages};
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
