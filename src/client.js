const $=id=>document.getElementById(id),canvas=$("map");let ctx=canvas.getContext("2d");ctx.imageSmoothingEnabled=false;
let gamePreferred=true,gameMounted=false,gameDrawer=null,gameDrawerTab=null;
let gameFarmContext=null,gameFarmPending=null,gameFarmFX=null;
let gameFishContext=null,gameFishPending=null;
let gameCookContext=null,gameCookPending=null;
try{gamePreferred=sessionStorage.getItem("lumen-game-shell")!=="0"}catch{}
const gameAnchors=[];
let farmPlot="first",farmRainMode=false,guidePlace="plaza",feedMode="highlights",journalFilter="highlights",journalResident="all",marketOffset=0,diaryOffsets={},W=null,rev=0,playerRev=0,worldMode="public",model={},selected="bai",tab="people",mode="rule",busy=false,auto=null,noticeTimer=null,renderPos={},walkRoutes={},draft="";
let riddleGuessPlace="plaza",parcelRecipient="",parcelItem="";
let scheduleOffset=0,scheduleHour="now",bookmarkDraft="";
let quickNPC=null,quickSession=null;const quickDrafts=new Map();
let eventPin=null,eventPinKey="",eventPinRoute=null;
let destinationKey=null,destinationCacheWorld=null,destinationCacheKey=null,destinationCache=null,destinationLastHUD=0;
let keyPosition=null,keyQueue=[],keyboardSending=false,lastFlush=0;const heldKeys=new Map(),hitPos={};
const sites=MAP_CONFIG.places;
const AVATARS=[["#e7c98d","#a77945","金砂"],["#a8d7bb","#4e8d72","薄荷"],["#b8b8f2","#7564b3","紫藤"],["#f0aebf","#af627c","樱桃"],["#93c8e8","#436f9e","晴空"],["#e7bb99","#b26743","暖橙"]];
const palette=p=>AVATARS[p.style]||AVATARS[0];
let presenceData=null,presenceBusy=false,worldEpoch=0,publicMessages=[],socialBusy=false,selectedVisitor=null,chatFetchTime=0,chatPolling=false,socialGeneration=0;
const editing=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||"");
const VISITOR_FRESH_MS=5000;
let visitorRouteKey="",visitorRouteCache=null,lastVisitorHUDUpdate=0;
function currentVisitorMeetup(){
 if(!W||worldMode!=="public"||!selectedVisitor)return null;
 const fresh=presenceData&&Date.now()-presenceData.receivedAt<=VISITOR_FRESH_MS&&!document.hidden;
 const v=(fresh?presenceData.visitors:W.visitors||[]).find(a=>a.id===selectedVisitor);
 if(!fresh)return {state:"stale",target:v?{id:v.id,name:v.name}:null,path:null};
 if(!v)return {state:"missing",target:null,path:null};
 const key=[selectedVisitor,W.player.x,W.player.y,v.x,v.y,v.name].join("|");
 if(key!==visitorRouteKey){visitorRouteKey=key;const plan=visitorMeetupRoute(W.player,presenceData.visitors,selectedVisitor);visitorRouteCache=plan?{state:"fresh",...plan}:{state:"missing",target:null,path:null}}
 return visitorRouteCache;
}
function clearVisitorMeetup(message){
 selectedVisitor=null;visitorRouteKey="";visitorRouteCache=null;updateVisitorHUD();
 if(message&&W)show(message);
}
function selectVisitorMeetup(id,{overview=false}={}){
 if(!W||worldMode!=="public"||!W.visitors?.some(v=>v.id===id))return false;
 selectedVisitor=id;visitorRouteKey="";visitorRouteCache=null;
 if(overview){setView("overview");revealMapForMove()}
 updateVisitorHUD();if(tab==="players")renderPlayerPanel();
 return true;
}
function visitorMoveAllowed(plan){return plan?.state==="fresh"&&!!plan.path?.length&&!busy&&!keyPosition&&!heldKeys.size&&!playerTraveling()&&!document.hidden}
async function goVisitorMeetup(){
 const plan=currentVisitorMeetup();if(!visitorMoveAllowed(plan))return false;
 setView("follow");return act("meetup",{target:plan.target.id});
}
function updateVisitorHUD(){
 const panel=$("visitorMeetup"),pin=$("visitorMapPin"),plan=currentVisitorMeetup();
 panel.hidden=!plan;if(!plan){pin.hidden=true;return}
 const name=plan.target?.name||"所选旅人",suffix=selectedVisitor?.slice(-4).toUpperCase()||"";
 const title="👥 会合目标："+name+" · #"+suffix;
 if($("visitorMeetupTitle").textContent!==title)$("visitorMeetupTitle").textContent=title;
 const status=plan.state!=="fresh"?"正在等待最新在线位置，暂不前往。":playerTraveling()?"正在行走；抵达后可再次查看对方最新位置。":!plan.path?"暂无可通行路线。":!plan.path.length?"已在对方2个可通行格内，可以打招呼。":"实际位置 ("+plan.target.x+", "+plan.target.y+") · 步行 "+plan.path.length+" 格 · 绿色虚线预览"+(eventPin?"（历史定位路线优先显示）":"")+"。对方移动时路线会更新，只有点击前往才移动；原任务追踪保留。";
 if($("visitorMeetupStatus").textContent!==status)$("visitorMeetupStatus").textContent=status;
 $("visitorMeetupGo").disabled=!visitorMoveAllowed(plan);$("visitorMeetupOverview").disabled=plan.state!=="fresh";
 if(plan.state!=="fresh")pin.hidden=true;
}
function updateVisitorMarker(){
 const el=$("visitorMapPin"),plan=currentVisitorMeetup();
 if(plan?.state!=="fresh"||mapView==="resident"){el.hidden=true;return}
 const p=plan.target,x=camera.ox+(p.x*T+16-camera.x)*camera.scale,y=camera.oy+(p.y*T+30-camera.y)*camera.scale;
 el.hidden=x<10||x>canvas.width-10||y<10||y>canvas.height-10;if(el.hidden)return;
 const half=el.offsetWidth/(canvas.clientWidth||canvas.width)*canvas.width/2+3,left=(clamp(x,half,canvas.width-half)/canvas.width*100).toFixed(2)+"%",top=(y/canvas.height*100).toFixed(2)+"%";
 if(el.style.left!==left)el.style.left=left;if(el.style.top!==top)el.style.top=top;
 el.disabled=!visitorMoveAllowed(plan);const label="前往 "+p.name+" 最新位置附近";if(el.getAttribute("aria-label")!==label)el.setAttribute("aria-label",label);
}
$("visitorMeetupGo").onclick=goVisitorMeetup;$("visitorMapPin").onclick=goVisitorMeetup;
$("visitorMeetupOverview").onclick=()=>{if(currentVisitorMeetup()?.state==="fresh"){setView("overview");revealMapForMove()}};
$("visitorMeetupClear").onclick=()=>{clearVisitorMeetup();if(tab==="players")renderPlayerPanel()};
let emoteEffects=[],emoteCooldownUntil=0,lastEmoteHUD=0;
const emoteBubbles=new Map();
function clearEmoteEffects(){
 emoteEffects=[];emoteCooldownUntil=0;
 for(const el of emoteBubbles.values())el.remove();emoteBubbles.clear();updateEmoteControls();
}
function updateEmoteControls(){
 const bar=$("publicEmoteBar");bar.hidden=!W||worldMode!=="public";if(bar.hidden)return;
 const remaining=Math.max(0,Math.ceil((emoteCooldownUntil-Date.now())/1000));
 for(const b of bar.querySelectorAll("[data-map-emote]"))b.disabled=socialBusy||remaining>0||document.hidden;
 const label=remaining?"等待 "+remaining+" 秒":"公开可见 · 6秒消失";
 if($("emoteStatus").textContent!==label)$("emoteStatus").textContent=label;
}
function updateMapEmotes(rows,serverAt,anchor,now=Date.now()){
 if(!W||worldMode!=="public")return;
 emoteEffects=mergePublicEmotes(emoteEffects,rows,serverAt,anchor,now);
}
function drawActorEmote(n,x,y){
 const sender=n.id==="player"?"remote-"+W.player.publicId:n.id;
 const effect=worldMode==="public"&&sender.startsWith("remote-")?emoteEffects.find(e=>e.senderId===sender&&e.expiresAt>Date.now()):null;
 let el=emoteBubbles.get(n.id);
 if(!effect){if(el){el.remove();emoteBubbles.delete(n.id)}return}
 const preset=PUBLIC_EMOTES[effect.emote],interactive=!!preset.phrase&&n.id!=="player",tag=interactive?"BUTTON":"SPAN";
 if(el&&el.tagName!==tag){el.remove();emoteBubbles.delete(n.id);el=null}
 if(!el){el=document.createElement(tag.toLowerCase());el.className="actor-emote";el.dataset.actorEmote=n.id;
  if(interactive){el.type="button";el.onclick=e=>{e.stopPropagation();if(W&&worldMode==="public"&&emoteEffects.some(r=>r.senderId===sender&&r.expiresAt>Date.now()&&PUBLIC_EMOTES[r.emote]?.phrase))selectVisitorMeetup(sender,{overview:false})};}
  else el.setAttribute("aria-hidden","true");
  $("mapLabels").parentElement.append(el);emoteBubbles.set(n.id,el)}
 el.classList.toggle("actor-phrase",!!preset.phrase);
 if(interactive){const label=n.name+"："+preset.label+" · 预览会合路线";if(el.getAttribute("aria-label")!==label)el.setAttribute("aria-label",label)}
 if(el.textContent!==preset.icon)el.textContent=preset.icon;
 const sx=camera.ox+(x-camera.x)*camera.scale,sy=camera.oy+(y-camera.y)*camera.scale-18;
 el.hidden=sx<10||sx>canvas.width-10||sy<12||sy>canvas.height-12;if(el.hidden)return;
 const half=preset.phrase?Math.min(canvas.width/2,((el.offsetWidth||90)+8)*canvas.width/(canvas.clientWidth||canvas.width)/2):0;
 const left=(Math.max(half,Math.min(canvas.width-half,sx))/canvas.width*100).toFixed(2)+"%",top=(sy/canvas.height*100).toFixed(2)+"%";
 if(el.style.left!==left)el.style.left=left;if(el.style.top!==top)el.style.top=top;
}
$("publicEmoteBar").querySelectorAll("[data-map-emote]").forEach(b=>b.onclick=()=>{if(W&&worldMode==="public"&&!socialBusy&&Date.now()>=emoteCooldownUntil)social("emote",{emote:b.dataset.mapEmote})});
function remoteRoute(old,n){
 // An authoritative station arrival interrupts pending remote walk animation.
 // Repeated presence polls for the same arrival do not move it again.
 if(n.relocated===true&&(!old||old.relocated!==true||old.x!==n.x||old.y!==n.y)){
  renderPos[n.id]={x:n.x*T+16,y:n.y*T+16};walkRoutes[n.id]=[];return;
 }
 if(!old||old.x===n.x&&old.y===n.y)return;
 const remaining=walkRoutes[n.id]||[];
 if(!renderPos[n.id])renderPos[n.id]={x:old.x*T+16,y:old.y*T+16};
 const next=routeTiles(old,n).map(v=>({x:v.x*T+16,y:v.y*T+16}));
 if(remaining.length>20){renderPos[n.id]={x:old.x*T+16,y:old.y*T+16};walkRoutes[n.id]=next}else walkRoutes[n.id]=[...remaining,...next];
}
function updateCoopSignalHUD(){
 const panel=$("coopSignals"),host=$("coopSignalRows"),rows=W&&worldMode==="public"&&!document.hidden?currentCoopSignals(presenceData,Date.now()):[];
 panel.hidden=!rows.length;
 if(!rows.length){if(host.renderedSignalKey||host.innerHTML)host.innerHTML="";host.renderedSignalKey="";return;}
 const locked=busy||playerTraveling()||heldKeys.size>0;
 // Countdown/lock changes must not destroy the user's focused or pressed
 // button. Only rebuild when the actual advertised activity list changes.
 const key=rows.map(r=>r.kind+":"+r.placeId+":"+r.label).join("|");
 if(host.renderedSignalKey!==key){
  host.renderedSignalKey=key;host.innerHTML=rows.map(r=>'<div class="coop-signal-row"><div><b>'+esc(r.label)+'</b><small data-coop-remaining="'+r.kind+'"></small></div><button data-coop-signal="'+r.kind+'" aria-label="打开'+esc(r.label)+'活动">打开活动</button></div>').join("");
  host.querySelectorAll("[data-coop-signal]").forEach(b=>b.onclick=()=>openCoopSignal(b.dataset.coopSignal));
 }
 for(const r of rows){
  const remaining=host.querySelector('[data-coop-remaining="'+r.kind+'"]'),button=host.querySelector('[data-coop-signal="'+r.kind+'"]'),label=" · "+(r.kind==="bench"?REST_BENCHES[r.placeId].name:sites[r.placeId].name)+" · "+r.remaining+" 秒";
  if(remaining&&remaining.textContent!==label)remaining.textContent=label;
  if(button&&button.disabled!==locked)button.disabled=locked;
 }
}
async function openCoopSignal(kind){
 if(!W||worldMode!=="public"||busy||playerTraveling()||heldKeys.size||!currentCoopSignals(presenceData,Date.now()).some(r=>r.kind===kind))return;
 const epoch=worldEpoch;if(!await getState()||worldMode!=="public"||worldEpoch!==epoch)return;
 const active=kind==="post-relay"?W.postRelay?.phase==="offer"&&!W.postRelay.role&&Number.isInteger(W.postRelay.approachSteps):kind==="tower-signal"?W.towerSignal?.count===1&&!W.towerSignal.waitingMine&&!W.towerSignal.complete:kind==="bench"?W.benchPair?.count===1&&!W.benchPair.waitingMine&&!W.benchPair.complete:kind==="scenic"?W.scenicPair?.count===1&&!W.scenicPair.waitingMine&&!W.scenicPair.complete:kind==="board"?W.travelerBoard?.phase==="waiting"&&!W.travelerBoard.role:kind==="light-puzzle"?W.lightPuzzle?.phase==="waiting"&&!W.lightPuzzle.role:W.butterflyPair?.pending&&!W.butterflyPair.pending.mine;
 setTab("coop");const target=$("coop-"+kind);if(kind==="post-relay"&&target){target.setAttribute("tabindex","-1");target.focus({preventScroll:true});}target?.scrollIntoView({block:"start"});
 if(!active)show("协作登记已变化，请查看当前活动状态。");
}
function freshVisitorSeat(v){
 return worldMode==="public"&&presenceData&&Date.now()-presenceData.receivedAt<=VISITOR_FRESH_MS&&!document.hidden?visitorSeatedBench(v):null;
}
function freshVisitorFishing(v){
 return worldMode==="public"&&presenceData&&Date.now()-presenceData.receivedAt<=VISITOR_FRESH_MS&&!document.hidden?visitorFishingSpot(v):null;
}
function fishingPeerText(id){
 const count=(W?.visitors||[]).filter(v=>freshVisitorFishing(v)===id).length;
 return "🎣 同钓 · "+count+" 位其他旅人正在此处垂钓";
}
function updateFishingPeerLabels(){
 for(const el of document.querySelectorAll("[data-fishing-peers]")){const t=fishingPeerText(el.dataset.fishingPeers);if(el.textContent!==t)el.textContent=t}
}
function benchPeerCount(id){return (W?.visitors||[]).filter(v=>freshVisitorSeat(v)?.id===id).length}
function benchPeerText(id){return "其他旅人 · "+benchPeerCount(id)+" 位正在静坐"}
function updateBenchPeerLabels(){
 for(const el of document.querySelectorAll("[data-bench-peers]")){const t=benchPeerText(el.dataset.benchPeers);if(el.textContent!==t)el.textContent=t}
 updateFishingPeerLabels();
}
function updatePresence(j){
 if(!W||worldMode!=="public")return;
 const previous=W.visitors||[];
 for(const n of j.visitors)remoteRoute(previous.find(p=>p.id===n.id),n);
 const oldLamp=presenceData?.residentLampLive?.startId||null;W.visitors=j.visitors;presenceData=j;updateMapEmotes(j.emotes,j.at,j.sentAt??j.receivedAt,j.receivedAt);updateEmoteControls();if(selectedVisitor&&!j.visitors.some(v=>v.id===selectedVisitor))clearVisitorMeetup("所选旅人已不在当前在线名单，定位已结束。");updatePresenceLabel();updateVisitorHUD();updateBenchPeerLabels();updateCoopSignalHUD();updateNearbyTravelerHUD();updateResidentLampLiveHUD();if(tab==="players")renderPlayerPanel();else if(tab==="place"&&guidePlace==="plaza"&&oldLamp!==(j.residentLampLive?.startId||null)&&!busy&&!editing())renderPanel();
}
function updatePresenceLabel(){
 $("worldHint").textContent=worldMode==="public"?(presenceData?("公共小镇 · "+presenceData.online+" 位在线 · "+(Date.now()-presenceData.receivedAt>5000?"重连中":"约 1 秒位置同步")):"公共小镇 · 正在同步玩家…"):"个人小镇 · 独立旧存档";
}
async function pollPresence(){
 if(!W||worldMode!=="public"||document.hidden||presenceBusy)return;
 const epoch=worldEpoch,sentAt=Date.now();presenceBusy=true;
 try{
  const r=await fetch("/api/presence",{cache:"no-store",signal:AbortSignal.timeout(5000)});if(!r.ok)throw Error("同步失败");const j=await r.json();
  if(worldMode!=="public"||epoch!==worldEpoch||document.hidden)return;
  updatePresence({...j,sentAt,receivedAt:Date.now()});
 }catch{if(epoch===worldEpoch){if(presenceData&&Date.now()-presenceData.receivedAt>30000){W.visitors=[];presenceData=null;clearVisitorMeetup();if(tab==="players")renderPlayerPanel()}updatePresenceLabel();updateVisitorHUD();updateBenchPeerLabels();updateCoopSignalHUD();updateNearbyTravelerHUD();updateResidentLampLiveHUD();if(tab==="players")renderPlayerPanel()}}finally{presenceBusy=false}
}
async function pollPublicChat(){
 if(!W||worldMode!=="public"||tab!=="players"||document.hidden||chatPolling||socialBusy||Date.now()-chatFetchTime<1800)return;
 chatPolling=true;const epoch=worldEpoch,generation=socialGeneration;try{
  const c=await fetch("/api/public-chat",{cache:"no-store",signal:AbortSignal.timeout(5000)});
  if(c.ok){const j=await c.json();if(epoch===worldEpoch&&worldMode==="public"&&!socialBusy&&generation===socialGeneration){publicMessages=j.messages;chatFetchTime=Date.now();renderPlayerPanel()}}
 }catch{}finally{chatPolling=false}
}
async function social(type,data={}){
 if(!W||worldMode!=="public"||socialBusy||document.hidden)return false;const epoch=worldEpoch,sentAt=Date.now();socialBusy=true;socialGeneration++;updateEmoteControls();updateNearbyTravelerHUD();
 try{const r=await fetch("/api/public-chat",{method:"POST",signal:AbortSignal.timeout(10000),headers:{"Content-Type":"application/json"},body:JSON.stringify({type,...data})}),j=await r.json();if(!r.ok)throw Error(j.error||"发送失败");if(epoch===worldEpoch&&worldMode==="public"){publicMessages=j.messages;emoteCooldownUntil=Date.now()+3000;updateMapEmotes(j.emotes,j.at,sentAt);if(tab==="players")renderPlayerPanel();if(type==="emote"||type==="wave")revealMapForMove();show(type==="wave"?"已向玩家打招呼！":type==="emote"?"已发送地图表情 · "+PUBLIC_EMOTES[data.emote].label:"消息已发到公共频道。")}return true}catch(e){if(epoch===worldEpoch)show(e.message);return false}finally{socialBusy=false;updateEmoteControls();updateNearbyTravelerHUD()}
}
function residentPanelVisible(){return !gameMounted||gameDrawer==="menu"}
function renderPlayerPanel(){
 if(!W||!residentPanelVisible())return;const host=$("content");
 if(worldMode!=="public"){host.innerHTML='<div class="empty">个人小镇是独立存档。进入共享小镇后即可见到其他玩家。</div>';return}
 if(!$("playerList")){
  host.innerHTML='<div class="profile player-profile"><div class="row"><h3>我的旅行者</h3><span class="pill">独立角色</span></div><form id="profileForm"><label>公开昵称<input id="nickname" maxlength="12" required></label><label>外观<select id="avatarStyle">'+AVATARS.map((a,i)=>'<option value="'+i+'">'+a[2]+'</option>').join("")+'</select></label><button class="primary" type="submit">保存角色</button></form><p class="tiny">昵称与外观仅在共享小镇公开，请勿使用真实隐私信息。</p></div><div class="row multiplayer-title"><h3>在线旅人</h3><span class="pill" id="onlineCount"></span></div><div class="player-list" id="playerList"></div><div class="actions"><button id="parcelMailOpen">旅人包裹 · 星光邮局</button></div><div class="chat"><div class="row chat-heading"><b>小镇公共频道</b><span class="pill">免费 · 所有玩家可见</span></div><div class="chatlog" id="publicChatLog"></div><form class="chatinput" id="publicChatForm"><input id="publicMessage" maxlength="160" placeholder="与其他旅人打招呼…" required><button type="submit" class="primary">发送</button></form></div><p class="tiny">消息公开显示最多 24 小时；不要分享私人信息。与 NPC 的私人聊天不会出现在这里。</p>';
  $("parcelMailOpen").onclick=()=>{setTab("mail");document.getElementById("travelerParcelPanel")?.scrollIntoView({block:"nearest"})};
 $("nickname").value=W.player.name;$("avatarStyle").value=W.player.style??0;
  $("profileForm").onsubmit=async e=>{e.preventDefault();const ok=await act("profile",{name:$("nickname").value.trim(),style:Number($("avatarStyle").value)});if(ok)show("旅行者形象已更新")};
  $("publicChatForm").onsubmit=async e=>{e.preventDefault();const input=$("publicMessage"),v=input.value.trim();if(v&&await social("message",{message:v})){if(input.value.trim()===v)input.value=""}};
 }
 $("onlineCount").textContent=(presenceData?.online??(1+(W.visitors||[]).length))+" 位在线";
 const list=$("playerList"),visitors=W.visitors||[],nearby=new Map(currentNearbyTravelers().map(v=>[v.id,v.distance])),waveLocked=nearbyWaveLocked();
 const html=visitors.length?visitors.map(v=>{const d=Math.abs(W.player.x-v.x)+Math.abs(W.player.y-v.y);return '<div class="online-player '+(v.id===selectedVisitor?"chosen":"")+'"><span class="avatar-dot" style="background:'+palette(v)[0]+'"></span><div><b>'+esc(v.name)+'</b><small>旅人 #'+esc(v.id.slice(-4).toUpperCase())+' · '+(nearby.has(v.id)?nearby.get(v.id)+" 格合法步行距离":d+" 格直线距离")+(freshVisitorSeat(v)?" · 🪑 "+esc(freshVisitorSeat(v).name)+"静坐":"")+(freshVisitorFishing(v)?" · 🎣 "+esc(FISHING[freshVisitorFishing(v)].name)+"钓鱼":"")+'</small></div><button data-locate-visitor="'+esc(v.id)+'" aria-pressed="'+(v.id===selectedVisitor)+'" aria-label="定位'+esc(v.name)+' #'+esc(v.id.slice(-4).toUpperCase())+'">定位</button><button data-approach="'+esc(v.id)+'" aria-label="前往'+esc(v.name)+' #'+esc(v.id.slice(-4).toUpperCase())+'" '+(!presenceData||Date.now()-presenceData.receivedAt>VISITOR_FRESH_MS||busy||playerTraveling()||heldKeys.size?"disabled":"")+'>前往</button><button data-wave="'+esc(v.id)+'" '+(!nearby.has(v.id)||waveLocked?"disabled":"")+'>👋</button></div>'}).join(""):'<div class="empty">目前只有你在线，邀请朋友进入共享小镇即可相遇。</div>';
 if(list.renderedHTML!==html){list.renderedHTML=html;list.innerHTML=html;list.querySelectorAll("[data-locate-visitor]").forEach(b=>b.onclick=()=>selectVisitorMeetup(b.dataset.locateVisitor,{overview:true}));list.querySelectorAll("[data-approach]").forEach(b=>b.onclick=()=>{if(selectVisitorMeetup(b.dataset.approach))goVisitorMeetup()});list.querySelectorAll("[data-wave]").forEach(b=>b.onclick=()=>waveNearbyTraveler(b.dataset.wave))}
 const log=$("publicChatLog"),messages=publicMessages.map(m=>'<div class="bubble '+(m.senderId==="remote-"+W.player.publicId?"player":"")+'"><small>'+esc(m.name)+' #'+esc(m.senderId.slice(-4).toUpperCase())+' · '+new Date(m.at).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})+'</small>'+esc(m.text)+'</div>').join("")||'<div class="empty">还没有公开消息。</div>';
 if(log.renderedHTML!==messages){log.renderedHTML=messages;const nearBottom=log.scrollHeight-log.scrollTop-log.clientHeight<40;log.innerHTML=messages;if(nearBottom)log.scrollTop=log.scrollHeight}
}

function loadQuestTracking(){try{const s=sessionStorage.getItem("lumen-track-"+worldMode);return ["book","fruit","daily","story","postcard","home","forest","journey","journey-farm","journey-fish","adventure","dailyPatrol","ruinsAdventure","mirrorAdventure","starAdventure","off"].includes(s)?s:"journey"}catch{return "journey"}}
let trackedQuest=loadQuestTracking(),navCache=null,navKey="",wasWalking=false,guideWorld=null,guideCache=new Map(),dailyPatrolSelection=null;
function currentPatrolChoice(){return dailyPatrolSelection?.epoch===worldEpoch&&dailyPatrolSelection?.mode===worldMode&&dailyPatrolSelection?.day===Math.floor((W?.minute||0)/1440)?dailyPatrolSelection.id:null}
function choosePatrolOffer(id){const q=adventureDailyPatrolView(W);if(q?.status!=="available"||!q.options.some(o=>o.id===id))return false;dailyPatrolSelection={epoch:worldEpoch,mode:worldMode,day:q.day,id};guideCache.delete("dailyPatrol");navKey="";trackQuest("dailyPatrol");return true}
function currentQuestGuide(id){if(W!==guideWorld){guideWorld=W;guideCache=new Map()}if(!guideCache.has(id))guideCache.set(id,id==="adventure"?adventureJourneyGuide(W):id==="ruinsAdventure"?adventureRuinsGuide(W):id==="mirrorAdventure"?adventureMirrorGuide(W):id==="starAdventure"?adventureStarGuide(W):id==="dailyPatrol"?adventureDailyPatrolGuide(W,currentPatrolChoice()):journeyTrack(id)?travelerJourneyGuide(W,id):["postcard","home","forest"].includes(id)?advancedStoryGuide(W,id):{target:questTarget(W,id)});return guideCache.get(id)}
function playerTraveling(){return visualTravel(W?.player,renderPos.player,(walkRoutes.player||[]).length,!!keyPosition||keyboardSending,T)}
function navigation(){if(!W)return null;const target=currentQuestGuide(trackedQuest)?.target;const k=target?[trackedQuest,W.player.x,W.player.y,target.x,target.y,target.id,target.label,target.kind==="adventureMeal"?target.detail:""].join("|"):"none";if(k!==navKey){navKey=k;navCache=questRoute(W,trackedQuest,currentPatrolChoice())}return navCache}
function trackQuest(id){trackedQuest=id;navKey="";try{sessionStorage.setItem("lumen-track-"+worldMode,id)}catch{}updateNavigation();if(tab==="quests")renderPanel()}
function questTrackButton(id){return '<button data-track-quest="'+id+'"'+(id==="home"?' aria-label="追踪砾石故事"':id==="postcard"?' aria-label="追踪绘溪故事"':id==="forest"?' aria-label="追踪东境育种"':"")+' aria-pressed="'+(trackedQuest===id)+'" class="'+(trackedQuest===id?"active":"")+'">'+(trackedQuest===id?"正在追踪":"地图追踪")+'</button>'}
function openTrackedObjective(){const guide=currentQuestGuide(trackedQuest),t=guide?.target;if(trackedQuest==="adventure"||trackedQuest==="dailyPatrol"||trackedQuest==="ruinsAdventure"||trackedQuest==="mirrorAdventure"||trackedQuest==="starAdventure"){if(t?.kind==="adventureTrainer"){adventureSelected=null;openQuickResident(t.id)}else if(t?.kind==="adventureMonster")focusAdventureMonster(t.id);else if(t?.kind==="adventureWorkshop")openAdventurePanel({workshop:true});else if(t?.kind==="adventureMeal"){if(mapView!=="follow")setView("follow");runAdventureExpeditionMeal({epoch:worldEpoch,mode:worldMode},t.expedition,t.id)}else if(t?.kind==="adventureRest"){if(mapView!=="follow")setView("follow");runNearbyAdventureRest()}else if(t?.kind==="adventureEquip"){if(mapView!=="follow")setView("follow");runAdventureExpeditionEquip({epoch:worldEpoch,mode:worldMode},t.expedition,t.id)}return}if(journeyTrack(trackedQuest)){openJourneyEntry(t||guide?.wait);return}if(t?.kind==="book"||t?.tab==="people"){selected=t.id;draft="";setTab("people")}else if(t)setTab(t.tab||"quests");else if(guide?.wait)setTab(guide.wait.tab)}
async function goTracked(){
 if(!W||busy||keyPosition||playerTraveling())return;
 const nav=navigation();if(!nav||!nav.path){if(currentQuestGuide(trackedQuest)?.wait)openTrackedObjective();return}
 if(journeyTrack(trackedQuest)||trackedQuest==="adventure"||trackedQuest==="dailyPatrol"||trackedQuest==="ruinsAdventure"||trackedQuest==="mirrorAdventure"||trackedQuest==="starAdventure"){if(!nav.path.length){openTrackedObjective();return}}else openTrackedObjective();
 if(!nav.path.length){show("已在任务目标附近");return}
 if(trackedQuest==="adventure"||trackedQuest==="dailyPatrol"||trackedQuest==="ruinsAdventure"||trackedQuest==="mirrorAdventure"||trackedQuest==="starAdventure"){adventureSelected=null;closeAdventurePanel()}
 if(mapView==="resident")setView("follow");
 // Route preview ends at the closest legal tile within interaction range.
 const {x,y}=nav.destination;await act("move",{x,y});
}
const T=32,C=MAP_CONFIG.width,R=MAP_CONFIG.height;let tick=0;const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dt=t=>"第"+(Math.floor(t/1440)+1)+"天 "+String(Math.floor(t%1440/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0");
const actionNames={walk:"移动",read:"读书",work:"工作",rest:"休息",socialize:"社交",wander:"散步"};
const npcLocation=n=>n.destination?"前往 "+sites[n.destination].name:sites[n.location]?.name||"街道";
const isNear=n=>!!W&&mapResidentDistance(W.player,n)!==null;
function show(msg,keep=false){clearTimeout(noticeTimer);$("notice").className="notice show";$("notice").textContent=msg;if(!keep)noticeTimer=setTimeout(()=>$("notice").className="notice",7000)}
let freePaused=false,planTimer=null,planPending=false,lastPlanAttempt=0,autoGeneration=0,autoRecovery=null,autoBlocked=false,resumeFreeWhenIdle=false;
try{freePaused=sessionStorage.getItem("lumen-free-paused")==="1"}catch{}
let worldLoadPhase="loading",worldLoadAttempts=0,worldLoadRetry=null,worldLoadDetail="",worldPageSuspended=false;
const WORLD_LOAD_DELAYS=[3000,7000,14000];
function clearWorldLoadRetry(){if(worldLoadRetry!==null)clearTimeout(worldLoadRetry);worldLoadRetry=null}
function resetWorldLoad(){clearWorldLoadRetry();worldLoadPhase="loading";worldLoadAttempts=0;worldLoadDetail=""}
function worldName(){return worldMode==="public"?"共享小镇":"个人小镇"}
function renderWorldLoad(){
 const pending=!W;
 document.body.classList.toggle("world-pending",pending);$("worldLoadCard").hidden=!pending;
 if(typeof syncGameShell==="function")syncGameShell();
 if(!pending)return;
 $("worldLoadTitle").textContent=worldLoadPhase==="blocked"?worldName()+"尚未打开":worldLoadPhase==="retry"?worldName()+"正在重连":"正在打开"+worldName();
 $("worldLoadText").textContent=worldLoadDetail||(worldLoadPhase==="loading"?"正在读取云端存档，请稍等。":"请检查连接后点击重试。");
 $("retryWorld").disabled=busy;$("retryWorld").textContent=busy?"同步中…":"重试同步";
 $("worldHint").textContent=worldName()+" · 尚未同步";
 $("clock").textContent="时间 —";$("coin").textContent="—";$("save").textContent=worldLoadPhase==="blocked"?"未同步 · 等待重试":"正在连接云端存档";$("modelTag").className="tag";$("modelTag").textContent="模型状态待同步";
}
function validWorldResponse(j,target){
 return j?.worldMode===target&&Number.isSafeInteger(j.revision)&&j.revision>=0&&
  (target!=="public"||Number.isSafeInteger(j.playerRevision)&&j.playerRevision>=0)&&
  j.world?.player&&Number.isInteger(j.world.player.x)&&Number.isInteger(j.world.player.y)&&j.world.quest&&Array.isArray(j.world.events)&&Array.isArray(j.world.npcs)&&j.world.npcs.length>0&&Number.isFinite(j.world.minute);
}
function scheduleWorldLoadRetry(status){
 const wait=WORLD_LOAD_DELAYS[worldLoadAttempts-1];
 if(!transientAutoStatus(status)||wait===undefined){
  worldLoadPhase="blocked";
  worldLoadDetail=status===401||status===403?"无法读取存档，请确认 ChatGPT 登录状态，再点击重试同步。":!transientAutoStatus(status)?"暂时无法打开该存档，可以重试同步或选择另一座小镇。":"多次连接未成功，请检查网络后手动重试，也可以选择另一座小镇。";
  return;
 }
 worldLoadPhase="retry";worldLoadDetail="暂时无法读取存档，将在 "+wait/1000+" 秒后自动重试（"+worldLoadAttempts+"/3）。也可以立即重试或切换小镇。";
 if(document.hidden||worldPageSuspended)return;
 const epoch=worldEpoch,target=worldMode;
 const timer=setTimeout(()=>{if(worldLoadRetry!==timer)return;worldLoadRetry=null;if(epoch===worldEpoch&&target===worldMode&&!document.hidden&&!worldPageSuspended&&!W&&!busy&&worldLoadPhase==="retry")loadPendingWorld()},wait);
 worldLoadRetry=timer;
}
async function loadPendingWorld({manual=false}={}){
 if(W||busy||keyPosition||document.hidden||worldPageSuspended)return false;
 if(!manual&&worldLoadPhase==="blocked")return false;
 if(manual)resetWorldLoad();else clearWorldLoadRetry();
 const epoch=worldEpoch,target=worldMode,current=()=>epoch===worldEpoch&&target===worldMode;
 worldLoadPhase="loading";worldLoadDetail="正在读取云端存档，请稍等。";worldLoadAttempts++;busy=true;setControls();
 let status=0,loaded=false;
 try{
  const response=await fetch("/api/state?world="+target,{cache:"no-store",signal:AbortSignal.timeout(10000)});status=response.status;
  if(!current())return false;
  if(!response.ok){scheduleWorldLoadRetry(status);return false}
  const j=await response.json();if(!current())return false;
  if(!validWorldResponse(j,target))throw Error("无效存档响应");
  apply(j);loaded=true;resetWorldLoad();$("save").textContent="云端存档已同步";return true;
 }catch(e){if(current()&&!loaded){W=null;model={};renderPos={};walkRoutes={};scheduleWorldLoadRetry(transientAutoStatus(status)?status:0)}return false}
 finally{
  busy=false;setControls();
  if(loaded&&current()){renderUI();startAuto();pollPresence()}
 }
}
function visibleWorldResume(){
 if(worldPageSuspended||document.hidden)return;
 if(!W){if(!busy&&worldLoadPhase!=="blocked")loadPendingWorld();return}
 if(mode==="rule"&&!freePaused&&!autoBlocked){resumeFreeWhenIdle=true;resumeVisibleFree()}
}
function setFreePaused(v){freePaused=v;try{sessionStorage.setItem("lumen-free-paused",v?"1":"0")}catch{}}
function stopPlanTimer(){if(planTimer)clearInterval(planTimer);planTimer=null}
function stopAuto(msg,{preserveRecovery=false}={}){if(auto)clearInterval(auto);auto=null;stopPlanTimer();autoGeneration++;if(!preserveRecovery)autoRecovery=null;resumeFreeWhenIdle=false;if(msg)show(msg);setControls()}
function resumeVisibleFree(){if(!resumeFreeWhenIdle||busy||document.hidden)return;resumeFreeWhenIdle=false;if(mode==="rule"&&!freePaused&&!autoBlocked)startAuto()}
function transientAutoStatus(status){return status===0||status===409||status===408||status===425||status===429||status>=500&&status<=599}
function scheduleAutoRecovery(status){
 // A lost response may have committed the tick. The next request must be a
 // read, not a replay. Never resume an AI timer after a connection failure.
 if(mode==="ai"){mode="rule";stopPlanTimer();autoGeneration++}
 const failures=(autoRecovery?.failures||0)+1,delay=status===409?0:Math.min(56000,7000*2**Math.min(failures-1,3));
 autoRecovery={failures,due:Date.now()+delay};
 $("save").textContent="连接待确认 · 保留当前画面";
 setControls();
}
function setControls(){
 for(const b of $("touchControls").querySelectorAll("[data-direction]"))b.disabled=!W;
 for(const id of ["step","addNpc","modeAI","modeRule"])$(id).disabled=busy||!W;
 for(const id of ["sync","worldPublic","worldPrivate"])$(id).disabled=busy;
 $("sync").textContent=W?"同步":"同步存档";renderWorldLoad();
 $("play").disabled=busy||!W||!!auto;$("pause").disabled=!auto;
 $("play").textContent=auto?(mode==="ai"?"AI 自动生活中":"免费生活运行中"):mode==="ai"?"▶ AI 自动生活":"▶ 免费自动生活";
 $("autoStatus").textContent=auto?(autoRecovery?"◌ 连接重试中 · 恢复前先同步":mode==="ai"?(planPending?"● 正在 AI 规划 · NPC 继续走动":"● AI 规划 + 连续模拟"):"● 免费生活模拟"):autoBlocked?"Ⅱ 连接失败 · 点击开始重试":"Ⅱ 已暂停";
 $("modeAI").disabled=busy||!W||!model.canUseAI||model.quotaReached;$("modeAI").textContent=model.quotaReached?"真实大模型 · 今日额度已满":model.canUseAI?"真实大模型":"真实大模型 · 免费试玩";$("modeAI").classList.toggle("active",mode==="ai");$("modeRule").classList.toggle("active",mode==="rule");$("worldPublic").classList.toggle("active",worldMode==="public");$("worldPrivate").classList.toggle("active",worldMode==="private");
 $("step").disabled=busy||!W||mode==="ai"&&planPending;updateNearbyHUD();updateVisitorHUD();updateFishingHUD();updateFarmHUD();updateCoopSignalHUD();updateNeedMapLegend();
 $("step").textContent=busy?"处理中…":mode==="ai"?(planPending?"AI 规划中…":"AI 推进 30 分钟"):"模拟推进 30 分钟";
}
function apply(j){const old=W;if(old&&(old.player.x!==j.world.player.x||old.player.y!==j.world.player.y))clearHouseMove();W=j.world;if(typeof captureAdventureClock==="function")captureAdventureClock(j);if(typeof captureAdventureEffect==="function")captureAdventureEffect(j);if(worldMode==="public"&&presenceData)W.visitors=presenceData.visitors;rev=j.revision;playerRev=j.playerRevision??0;if(j.model&&typeof j.model==="object")model=j.model;if(mode==="ai"&&model.quotaReached){mode="rule";stopPlanTimer()}if(!old){renderPos={};walkRoutes={};for(const el of actorLabels.values())el.remove();actorLabels.clear()}else{for(const n of [...W.npcs,...(W.visitors||[]),{...W.player,id:"player"}]){const p=n.id==="player"?old.player:[...old.npcs,...(old.visitors||[])].find(a=>a.id===n.id);if(n.id==="player"&&j.relocated){renderPos.player={x:n.x*T+16,y:n.y*T+16};walkRoutes.player=[];continue}if(n.id==="player"&&j.keyboard&&keyPosition)continue;if(p&&(p.x!==n.x||p.y!==n.y)){if(!renderPos[n.id])renderPos[n.id]={x:p.x*T+16,y:p.y*T+16};let route= n.id==="player"&&j.path?j.path:routeTiles(p,n);const next=route.map(v=>({x:v.x*T+16,y:v.y*T+16}));if(n.id==="player"&&(walkRoutes.player||[]).length)walkRoutes.player=[...walkRoutes.player,...next];else walkRoutes[n.id]=next}}};if(!W.npcs.some(n=>n.id===selected))selected=W.npcs[0].id;renderUI()}
async function getState(){
 if(busy||keyPosition)return false;
 if(!W)return loadPendingWorld({manual:true});
 const previous={world:W,revision:rev,playerRevision:playerRev,model},epoch=worldEpoch,target=worldMode,path="/api/state?world="+target;let installing=false;
 busy=true;setControls();
 try{
  const base=await prepareStateSections(previous.world),options={cache:"no-store",signal:AbortSignal.timeout(10000)};
  const r=await fetch(path,{...options,...(base?{headers:{[STATE_SECTIONS_HEADER]:JSON.stringify(base.have)}}:{})});let j=await r.json();
  if(epoch!==worldEpoch||target!==worldMode)return false;
  const valid=v=>validWorldResponse(v,target)&&v.revision>=previous.revision&&(target!=="public"||v.playerRevision>=previous.playerRevision);
  if(!r.ok)throw Error("同步失败，请检查连接后重试。");
  if(Object.hasOwn(j||{},"stateOmitted")){try{j=expandStateResponse(j,base,target);if(!valid(j))throw Error("存档增量响应无效")}catch{const full=await fetch(path,{cache:"no-store",signal:AbortSignal.timeout(10000)});j=await full.json();if(epoch!==worldEpoch||target!==worldMode)return false;if(!full.ok||Object.hasOwn(j||{},"stateOmitted"))throw Error("同步失败，请检查连接后重试。")}}
  if(!valid(j))throw Error("同步失败，请检查连接后重试。");
  installing=true;apply(j);$("save").textContent="云端存档已同步";return true;
 }catch(e){if(installing){W=previous.world;rev=previous.revision;playerRev=previous.playerRevision;model=previous.model;renderPos={};walkRoutes={}}show(e.message,true);$("save").textContent="同步失败 · 保留上次画面";return false}
 finally{busy=false;setControls();if(W)renderUI();resumeVisibleFree()}
}
async function act(type,data={}){if(!W||busy)return false;if((type==="move"||type==="movePath"||type==="meetup"||type==="friendshipApproach"||type==="hobbySignalApproach"||type==="courierApproach"||(type==="postRelay"||type==="scenicPair"||type==="travelerBoard"||type==="butterflyPair")&&data.operation==="approach")&&mapView==="resident")setView("follow");if(type==="move"||type==="meetup"||type==="friendshipApproach"||type==="hobbySignalApproach"||type==="courierApproach"||(type==="postRelay"||type==="scenicPair"||type==="travelerBoard"||type==="butterflyPair")&&data.operation==="approach")revealMapForMove();if(type!=="movePath"&&keyPosition){show("请先松开方向键，等待移动同步。");return false;}busy=true;setControls();$("save").textContent="保存中…";let acknowledged=false;try{const epoch=worldEpoch,target=worldMode,base=(type==="move"||type==="movePath"||type==="adventure"&&["strike","powerStrike","guardStrike","dodge","pulse"].includes(data.operation))?await prepareStateSections(W):null;const r=await fetch("/api/action",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type,revision:rev,playerRevision:playerRev,world:worldMode,...data,...(base?{stateSections:base.have}:{})})});let j=await r.json();if(!r.ok){if(r.status===429&&(type==="aiStep"||type==="chat"&&mode==="ai")){const latest=await fetch("/api/state?world="+worldMode);if(latest.ok)apply(await latest.json());mode="rule";stopPlanTimer();renderUI();setControls();show("今日模型额度已用尽，切回免费模拟。",true);return false}if(r.status===409){const latest=await fetch("/api/state?world="+worldMode);if(latest.ok)apply(await latest.json());if(type==="ruleStep"&&data.automatic||type==="adventure"&&data.operation==="pulse")return true}if(type==="aiStep"||type==="chat"&&mode==="ai"){mode="rule";stopPlanTimer()}throw Error(j.error||"操作失败")}acknowledged=true;if(epoch!==worldEpoch||target!==worldMode)return false;if(Object.hasOwn(j||{},"stateOmitted")){try{j=expandStateResponse(j,base,target);if(!validWorldResponse(j,target)||j.revision<rev||target==="public"&&j.playerRevision<playerRev)throw Error("存档增量响应无效")}catch{const latest=await fetch("/api/state?world="+target,{cache:"no-store",signal:AbortSignal.timeout(10000)});const full=await latest.json();if(epoch===worldEpoch&&target===worldMode&&latest.ok&&validWorldResponse(full,target)){apply(full);$("save").textContent="云端存档已同步";show("已重新同步操作结果，请查看当前位置和状态。",true);return false}throw Error("操作结果待同步，请手动同步存档。")}}apply(j);if(type==="aiStep"&&j.usage){reportPlanOutcome(j);}else if(j.skipped&&type==="aiStep"){show(j.skipped)}else if(j.usage){show("真实模型返回 · "+(j.usage.total??"未知")+" tokens"+(model.quotaReached?" · 已达上限，切回免费模式":""));}else if(type==="adventure"&&data.operation==="pulse"){if(j.receipt)show(j.receipt)}else if(type==="quest")show(W.quest.status==="complete"?"任务完成！获得 20 星币":"任务已接受：找到橙璃归还故事集");else if((type==="adventure"||type==="meetup"||type==="forestInvite"||type==="localHobbyInvite"||type==="hobbyCompanion"||type==="hobbySignalApproach"||type==="economy"||type==="marketOrder"||type==="shareMeal"||type==="travelerCompany"||type==="farm"||type==="fish"||type==="gather"||type==="aquariumDonate"||type==="trailInstall"||type==="house"||type==="pet"||type==="daily"||type==="lantern"||type==="patrolReport"||type==="story"||type==="explore"||type==="tour"||type==="starRiddle"||type==="libraryTrail"||type==="libraryNewsDiscussion"||type==="nature"||type==="starChart"||type==="tideSurvey"||type==="tideLesson"||type==="seasonFair"||type==="mail"||type==="bakeryDonate"||type==="orchardRetail"||type==="bakeryRetail"||type==="cafePantryDonate"||type==="travelerBasket"||type==="communityGarden"||type==="courier"||type==="courierApproach"||type==="postalReview"||type==="professionWitness"||type==="scenicPair"||type==="postRelay"||type==="towerSignal"||type==="coastMosaic"||type==="travelBookmark"||type==="travelerParcel"||type==="communitySoup"||type==="artistExhibit"||type==="fishTour"||type==="harborWatch"||type==="orchardWeatherOpen"||type==="portableRationOpen"||type==="harborBreakOpen"||type==="bakerySurplusOpen"||type==="streetCare"||type==="residentBenchOpen"||type==="residentFruitOpen"||type==="workshopFollowupOpen"||type==="harborWitness"||type==="travelerBoard"||type==="homeRest"||type==="restBench"||type==="lampPatrol"||type==="riverSkip"||type==="butterfly"||type==="butterflyPair"))show(j.receipt||"已完成交易");else if(type==="create")show("新居民已经入住！");$("save").textContent="云端存档已同步";return true}catch(e){show(e.message,true);$("save").textContent=acknowledged?"操作结果待确认 · 请同步":"未执行该操作";return false}finally{busy=false;setControls();if(W)renderUI();resumeVisibleFree()}}
const DESKTOP_LAYOUT_QUERY="(min-width: 911px) and (min-height: 560px)";
let desktopFlow=false,feedCollapsed=false;try{desktopFlow=sessionStorage.getItem("lumen-desktop-flow")==="1";feedCollapsed=sessionStorage.getItem("lumen-feed-collapsed")==="1"}catch{}
function desktopSplitLayout(){return !(typeof gameShellActive==="function"&&gameShellActive())&&!desktopFlow&&!!W&&window.matchMedia(DESKTOP_LAYOUT_QUERY).matches}
function applyDesktopLayout(flow,{persist=false}={}){
 desktopFlow=!!flow;document.body.classList.toggle("desktop-flow",desktopFlow);
 const button=$("layoutToggle");button.classList.toggle("active",!desktopFlow);button.setAttribute("aria-pressed",String(!desktopFlow));button.textContent=desktopFlow?"整页视图":"双栏视图";button.title=desktopFlow?"切换为地图与居民独立滚动":"切换为整页滚动";
 if(persist){try{sessionStorage.setItem("lumen-desktop-flow",desktopFlow?"1":"0")}catch{}}
}
function applyFeedLayout(collapsed,{persist=false}={}){
 feedCollapsed=!!collapsed;document.body.classList.toggle("feed-collapsed",feedCollapsed);
 const button=$("feedToggle");button.textContent=feedCollapsed?"展开":"收起";button.setAttribute("aria-expanded",String(!feedCollapsed));button.title=feedCollapsed?"展开世界动态":"收起世界动态以扩大居民面板";
 if(persist){try{sessionStorage.setItem("lumen-feed-collapsed",feedCollapsed?"1":"0")}catch{}}
}
// Explicit camera actions reveal the *canvas*, not a potentially tall container
// full of unrelated cards. Only the map pane scrolls in split layout.
function mapRevealDelta(target,top,bottom){
 if(bottom<=top||target.bottom<=target.top)return 0;
 if(target.bottom-target.top>bottom-top)return target.top<top-2||target.top>top+2?target.top-top:0;
 if(target.top<top-2)return target.top-top;
 if(target.bottom>bottom+2)return target.bottom-bottom;
 return 0;
}
function revealMap({flow=false}={}){
 if(!W)return;
 if(typeof gameShellActive==="function"&&gameShellActive()){closeGameDrawer({focus:true});return;}
 const split=desktopSplitLayout();if(!split&&!flow)return;
 const pane=$("mapPane"),canvasBox=$("map").getBoundingClientRect(),hud=pane.querySelector(".map-hud")?.getBoundingClientRect();
 const area=split?pane.getBoundingClientRect():{top:0,bottom:window.innerHeight},head=split?pane.querySelector(".panelhead")?.getBoundingClientRect():null;
 const top=Math.max(area.top,head?.bottom??area.top)+8,bottom=area.bottom-8;
 // Include the nearby camera HUD when both fit. Never sacrifice the canvas
 // to a long expanded card or a very short viewport.
 const target={top:hud&&canvasBox.bottom-Math.min(canvasBox.top,hud.top)<=bottom-top?Math.min(canvasBox.top,hud.top):canvasBox.top,bottom:canvasBox.bottom};
 const delta=mapRevealDelta(target,top,bottom);if(Math.abs(delta)<1)return;
 if(split)pane.scrollTop+=delta;else window.scrollBy({top:delta,behavior:"instant"});
}
function revealMapForMove(){revealMap()}
function revealMapForObservation(){revealMap({flow:true})}
// One category is visible at a time; shortcuts and map links use the same
// selection path, so the highlighted category always matches actual content.
const lastCategoryTab=new Map();
function syncTabSelection(name){
 const buttons=[...document.querySelectorAll("[data-tab]")],target=buttons.find(b=>b.dataset.tab===name);
 if(!target)return false;
 const group=target.dataset.group;lastCategoryTab.set(group,name);
 for(const b of buttons){const active=b===target;b.hidden=b.dataset.group!==group;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))}
 for(const b of document.querySelectorAll("[data-tab-group]")){const active=b.dataset.tabGroup===group;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))}
 return true;
}
function setCategory(group){
 const entries=[...document.querySelectorAll("[data-tab]")].filter(b=>b.dataset.group===group);
 if(!entries.length)return;
 const saved=lastCategoryTab.get(group);setTab(entries.find(b=>b.dataset.tab===saved)?.dataset.tab||entries[0].dataset.tab);
}
function setTab(name){
 const changed=tab!==name;if(!syncTabSelection(name))return;tab=name;
 if(typeof gameShellActive==="function"&&gameShellActive())openGameDrawer("menu",name);
 renderPanel();
 if(changed&&(desktopSplitLayout()||typeof gameShellActive==="function"&&gameShellActive()))$("content").scrollTop=0;
 if(tab==="players"){pollPresence();pollPublicChat()}
}
function renderClimate(){
 const c=climateAt(W.minute),forecast=climateForecast(W.minute),fair=fairView(W);
 $("season").textContent=c.weatherIcon+" "+c.weatherName+" · "+c.seasonName+" · "+townLightProfile(W.minute).label+(natureCondition(GARDEN_FIREFLY_NOTE,W.minute)?" · ✨ 萤火时刻":natureCondition(PLAZA_SNOW_NOTE,W.minute)?" · ❄ 星灯雪夜":natureCondition(COAST_MIRROR_NOTE,W.minute)?" · 🌊 月影潮镜":"")+(natureCondition(VALLEY_DEW_NOTE,W.minute)?" · 💧 晴岚花露":"")+(natureCondition(VALLEY_DUSK_NOTE,W.minute)?" · 🌇 望涛金辉":"")+(starChartCondition(W.minute)?" · ✦ 星图可观测":"");
 const host=$("climateForecast"),markup='<div class="calendar-heading"><b>'+c.seasonIcon+' 第 '+c.year+' 年 · '+c.seasonName+' '+c.seasonDay+'/'+c.seasonDays+' 日</b><span>下次换季还有 '+(c.seasonDays-c.seasonDay+1)+' 游戏日</span></div><div class="weather-grid">'+forecast.map((d,i)=>'<div class="weather-tile '+(i===0?"current":"")+'"><small>'+["今日","明日","后日"][i]+' · 第 '+(d.day+1)+' 天</small><b>'+d.weatherIcon+' '+d.weatherName+'</b><small>'+d.seasonName+' '+d.seasonDay+' 日</small></div>').join("")+'</div>'+(c.weather==="rain"||c.weather==="snow"?'<p class="weather-note">居民的规则日程会将部分户外休闲改为室内活动，工作与原有行程照常。</p>':'');
 const withFair=markup+'<div class="row"><small>'+fair.current.icon+' '+esc(fair.current.name)+' · '+(fair.current.record?"已收录":fair.current.open?"风物登记开放":"还有 "+fair.daysUntil+" 游戏日开放")+'</small><button id="calendarFair">四季风物册 '+fair.count+'/'+fair.total+'</button></div>';
 if(host.renderedHTML!==withFair){host.renderedHTML=withFair;host.innerHTML=withFair;$("calendarFair").onclick=()=>setTab("fair")}
}
let gameplayFinderWorld=null;
function updateGameplayFinder(){
 const box=$("gameplayFinder"),input=$("gameplayQuery"),host=$("gameplayResults"),status=$("gameplayStatus");
 if(!box||!input||!host||!status)return;
 box.hidden=!W;if(!W)return;
 if(gameplayFinderWorld!==worldMode){gameplayFinderWorld=worldMode;input.value="";box.open=false;host.renderedHTML=null}
 if(!box.open)return;
 const rows=gameplaySearch(input.value,worldMode),markup=rows.map(r=>'<button type="button" class="gameplay-result" data-gameplay-open="'+r.id+'" '+(r.available?"":"disabled")+'><b>'+esc(r.name)+'</b><small>'+esc(r.section)+(r.available?"":" · 仅共享小镇")+'</small></button>').join("");
 const message=rows.length?rows.length+" 项玩法"+(rows.some(r=>!r.available)?" · 灰色项目仅共享小镇":""):"没有匹配玩法，试试「野餐」「钓鱼」「读书」。";if(status.textContent!==message)status.textContent=message;
 if(host.renderedHTML===markup)return;
 host.renderedHTML=markup;host.innerHTML=markup;
 host.querySelectorAll("[data-gameplay-open]").forEach(b=>b.onclick=()=>openGameplayEntry(b.dataset.gameplayOpen));
}
function openGameplayEntry(id){
 if(!W)return false;
 const r=gameplaySearch("",worldMode).find(x=>x.id===id);
 if(!r?.available)return false;
 const box=$("gameplayFinder");box.open=false;
 setTab(r.tab);
 const content=$("content"),target=r.selector?content.querySelector(r.selector):content;
 if(!target){show("已打开"+r.section+"，请查看当前玩法。");content.focus({preventScroll:true});return true}
 if(target!==content){target.setAttribute("tabindex","-1");target.setAttribute("data-gameplay-focus",r.id)}else content.scrollTop=0;
 target.focus({preventScroll:true});target.scrollIntoView({block:"start",inline:"nearest",behavior:"instant"});
 return true;
}
$("gameplayFinder").addEventListener("toggle",updateGameplayFinder);
$("gameplayQuery").addEventListener("input",updateGameplayFinder);
$("gameplayFinder").addEventListener("keydown",e=>{
 // Typing/navigation inside the finder must not move the player's character.
 e.stopPropagation();
 if(e.key==="Escape"){e.preventDefault();$("gameplayFinder").open=false;$("gameplayFinder").querySelector("summary").focus()}
 else if(e.key==="Enter"&&e.target===$("gameplayQuery")&&e.target.value.trim()){e.preventDefault();const first=gameplaySearch(e.target.value,worldMode).find(r=>r.available);if(first)openGameplayEntry(first.id)}
});
if($("todayOpportunityOpen"))$("todayOpportunityOpen").onclick=()=>{if(W)openGameplayEntry("todayOpportunity")};
function renderUI(){if(!W)return;updateGameplayFinder();updateResidentLampLiveHUD();updateDestinationFinder();updateResidentLocator();if(mapView==="resident"&&observedConversation&&!conversationObservation(W,renderPos,observedConversation,T))setView("follow");else if(mapView==="resident"&&!W.npcs.some(n=>n.id===observedNPC))setView("overview");updateObserverHUD();updateNavigation();updatePresenceLabel();updateVisitorHUD();updateEmoteControls();updateExplorationHUD();updateStarterHUD();updateNearbyHUD();updateMealNeedsHUD();updateEventLocationHUD();updateFishingHUD();updateFarmHUD();$("clock").textContent=dt(W.minute);$("coin").textContent=W.player.coins;$("playerPos").textContent="位置 ("+W.player.x+", "+W.player.y+")";renderClimate();$("modelTag").className="tag "+(model.configured||!model.canUseAI?"ok":"bad");$("modelTag").textContent=model.canUseAI?(model.configured?"● 真实模型可用":"○ 模型未配置"):"● 免费生活模式";$("usage").textContent=model.canUseAI?"个人 "+model.used+"/"+model.cap+" ｜ 全站 "+model.globalUsed+"/"+model.globalCap:"免费 · 0 API 费用";$("residentCount").textContent=W.npcs.length+" 位居民";$("modelNote").textContent=model.quotaReached?"今日模型额度已达上限，免费模拟仍可继续。":!model.canUseAI?"当前为免费生活模式。可探索、聊天和完成任务，不产生模型请求。":mode==="ai"?"模型："+model.model+" · 行动引擎每 7 秒继续走动；AI 自动规划约每 2 分钟最多一次（全镇一批、公共世界共享节拍）；可自主安排居民会面，发言另计。每日上限 "+model.cap+" 次。":"免费生活模拟每 7 秒推进一次，NPC 会按日程或仍有效的共享 AI 意图走动和交流；不会产生新模型请求。切换真实大模型后需主动点击推进或开启 AI 自动生活。";const src=W.lastDecision?.source;$("source").textContent=(src==="ai"?"AI 决策 · "+(W.lastDecision.model||model.model):src==="rule"?"规则模拟":"等待决策")+(W.lastDecision?.protectedWorkCount?" · 职业保护 "+W.lastDecision.protectedWorkCount+" 位":"")+(W.lastDecision?.protectedConversation?" · 会话优先":"");const conversationMarkup=conversationHTML(W),conversationNode=$("conversationStatus");if(conversationNode.renderedHTML!==conversationMarkup){conversationNode.renderedHTML=conversationMarkup;conversationNode.innerHTML=conversationMarkup;const observe=conversationNode.querySelector("[data-conversation-observe]");if(observe)observe.onclick=()=>observeLiveConversation(observe.dataset.conversationObserve);}renderLifeFeed();renderPanel()}
function dialogueHTML(lines){return lines.map(l=>'<div class="social-line"><b>'+esc(l.name)+'：</b>'+esc(l.text)+(l.source?'<span class="line-origin">'+(l.source==="ai"?"AI":"规则")+'</span>':'')+'</div>').join("")}
function evidenceHTML(ids){return Array.isArray(ids)&&ids.length?'<div class="evidence">记忆依据：真实事件 '+ids.map(id=>"#"+esc(id)).join("、")+'</div>':""}
function chatEvidenceHTML(m){
 const ids=m.evidenceIds||[],retrieved=m.retrievedIds||[];
 if(ids.length)return '<div class="evidence">引用记忆 '+ids.map(id=>"#"+esc(id)).join("、")+'</div>';
 if(retrieved.length)return '<div class="evidence">检索候选（未确认采用） '+retrieved.map(id=>"#"+esc(id)).join("、")+'</div>';
 return "";
}
function repairEvidenceHTML(r,pending=false){
 if(!r||!Object.hasOwn(WORKSHOP_REPAIRS,r.npcId)||!Number.isSafeInteger(r.workEventId)||r.workEventId<=0||r.workEventId>=1000000000)return "";
 return '<div class="evidence">🔧 '+esc(WORKSHOP_REPAIRS[r.npcId].tool)+' · 工坊工作 #'+r.workEventId+(pending?' · 等待会话结束确认':' · 已交接')+'</div>';
}
function repairUseHTML(r){
 if(!r||!Object.hasOwn(WORKSHOP_REPAIRS,r.npcId)||!Number.isSafeInteger(r.handoffEventId)||r.handoffEventId<=0||r.handoffEventId>=1000000000)return "";
 return '<div class="evidence">🔧 实际工作中使用 '+esc(WORKSHOP_REPAIRS[r.npcId].tool)+' · 交接 #'+r.handoffEventId+'</div>';
}
function bulletinEvidenceHTML(r){
 return r&&Number.isSafeInteger(r.issueEventId)&&r.issueEventId>0&&r.issueEventId<1000000000&&Number.isSafeInteger(r.factEventId)&&r.factEventId>0&&r.factEventId<r.issueEventId?'<div class="evidence">镇报依据：发行 #'+r.issueEventId+' · 原消息 #'+r.factEventId+'</div>':"";
}
function memoryCard(m){
 const tag=m.type==="lampSpectator"?"九灯亲眼观战 · ":m.type==="quest"?"任务证据 · "+(m.questStatus==="complete"?"完成":"接取")+" · ":m.type==="daily"?"日常委托证据 · ":m.type==="story"?"居民故事证据 · ":m.type==="commission"?"AI 委托计划 · ":m.type==="agenda"?"AI 行程记忆 · ":m.type==="chat"?"会话记忆 · ":m.type==="playerChat"?"私人聊天记忆 · ":m.type==="gardenSight"?"公共花圃见闻 · ":m.type==="trailSight"?"灯道亲眼见闻 · ":m.type==="company"?"陪伴问候 · ":m.type==="gift"?"真实赠礼 · ":m.type==="friendshipMoment"?"友谊小聚 · ":m.type==="courier"?"志愿邮差送达 · ":"";
 const snapshot=m.sourceSnapshot?'<details class="memory-source"><summary>保存的原始记录 #'+esc(m.sourceSnapshot.eventId)+'</summary>'+esc(m.sourceSnapshot.text)+'</details>':"";
 const supporting=m.evidenceSnapshots?.length?'<details class="memory-source"><summary>保存的关联事件 '+m.evidenceSnapshots.map(e=>"#"+esc(e.eventId)).join("、")+'</summary>'+m.evidenceSnapshots.map(e=>'<div>'+esc(e.text)+'</div>').join("")+'</details>':m.evidenceIds?.length?'<div class="evidence">关联事件 ID（旧日志可能已轮转）：'+m.evidenceIds.map(id=>"#"+esc(id)).join("、")+'</div>':"";
 return '<div class="event"><span class="stamp">'+tag+'事件 #'+esc(m.eventId)+' · '+esc(dt(m.at))+'</span>'+esc(m.text)+snapshot+supporting+bulletinEvidenceHTML(m.bulletinExchange)+hobbyShareEvidenceHTML(m.hobbyShare)+'</div>';
}
function hobbyShareEvidenceHTML(r){
 if(!r||!sites[r.place]||!Number.isSafeInteger(r.hobbyEventId))return "";
 const speaker=W?.npcs.find(n=>n.id===r.npcId),listener=W?.npcs.find(n=>n.id===r.listenerId);
 if(!speaker||!listener)return "";
 return '<div class="tiny">🎨 爱好亲历：'+esc(speaker.name)+' · '+esc(sites[r.place].name)+' · '+esc(dt(r.hobbyAt))+' · #'+esc(r.hobbyEventId)+'；'+esc(listener.name)+'仅听闻。</div>';
}
function conversationHTML(w){
 const c=w.conversation,i=w.socialInvitation,m=w.friendMeeting;
 if(c)return '<div class="conversation-card"><div class="row"><b>💬 '+esc(c.participants.map(p=>p.name).join(" · "))+'</b><span class="pill">'+(c.phase==="continuing"?"继续交谈":"刚刚开始")+'</span></div><div class="social-place">'+esc(c.locationLabel)+' · '+(c.meetingOrigin==="ai"?"AI 自主安排 · ":c.meetingOrigin==="need"?"社交需求 · ":c.meetingOrigin==="aspiration"?"生活目标约见 · ":"")+esc(c.topic.label)+'</div>'+evidenceHTML(c.topic.evidenceIds)+bulletinEvidenceHTML(c.bulletinExchange)+hobbyShareEvidenceHTML(c.hobbyShare)+repairEvidenceHTML(c.repairExchange,true)+dialogueHTML(c.dialogue)+(conversationObservation(w)?'<div class="actions"><button data-conversation-observe="'+esc(c.id)+'" aria-pressed="'+(observedConversation===c.id)+'">'+(observedConversation===c.id?"结束对话观察":"观察当前对话") +'</button></div>':"")+'<div class="tiny">会话进行中 · 结束后形成一条共同记忆'+(c.continuityProtectedTicks?' · 可选AI行程暂缓':'')+'</div></div>';
 if(m&&m.phase==="walking"&&m.expiresTurn>=w.turn)return '<div class="conversation-card invitation"><b>🤝 '+esc(m.names.join(" · "))+'</b><div class="tiny">'+(m.origin==="ai"?"AI 自主会面 · "+esc(m.topicLabel)+" · ":(m.origin==="need"?"社交需求 · 主动会面 · ":m.origin==="aspiration"?"生活目标约见 · ":"好友会面计划 · "))+esc(sites[m.destination]?.name||"小镇")+' · 等待实际抵达，尚未开始交谈</div></div>';
 if(i&&i.expiresAt>Date.now()&&i.expiresTurn>=w.turn)return '<div class="conversation-card invitation"><b>🤝 '+esc(i.names.join(" · "))+'</b><div class="tiny">计划交流 · 等待实际走近，未开始对话</div></div>';
 return "";
}
function eventHTML(e,meta=null,withPeople=false){
 const greeting=e.eventType==="neighborGreeting"&&Array.isArray(e.dialogue),social=e.kind==="social"&&e.dialogue;
 const tag=["departure","arrival"].includes(e.eventType)?journeyOriginLabel(e.journeyOrigin):greeting?(e.encounter?"途中问候":"规则问候"):social?(e.sessionId?"会话结束":"居民对话")+" · "+(e.source==="mixed"?"AI + 规则":e.source==="ai"?"AI":"规则"):({ai:"大模型",rule:"规则",quest:"任务",economy:"生活交易",farm:"农事",fish:"钓鱼",house:"家园",daily:"日常委托",story:"居民故事",explore:"旅行印章",tour:"水岸漫游",nature:"自然观察",seasonFair:"四季风物",residentFair:"居民节庆",trailSight:"灯道见闻",mail:"小镇来信",profession:"职业活动",aspiration:"生活目标",hobby:"休闲爱好",npcMarket:"居民交易",meal:"用餐",aquarium:"水族展柜",company:"旅人陪伴",festival:"多人活动",weather:"天气日历",meeting:e.origin==="ai"?"AI 自主邀约":"好友邀约",social:"社交",world:"世界"}[e.kind]||"记录");
 const body=greeting?'<div class="social-place">'+esc(e.locationLabel||"小镇街道")+(e.encounter?' · 实际路径第 '+esc(e.encounter.step)+' 步擦肩 · 不停下行程':' · 短暂互相问候，不占用长会话')+'</div>'+evidenceHTML(e.evidenceIds)+dialogueHTML(e.dialogue):social?'<div class="social-place">'+esc(e.locationLabel||sites[e.location]?.name||"小镇街道")+(e.meetingOrigin==="ai"?" · AI 自主安排":e.meetingOrigin==="need"?" · 社交需求":e.meetingOrigin==="aspiration"?" · 生活目标约见":"")+(e.topicLabel?" · "+esc(e.topicLabel):"")+(e.continuityProtectedTicks?" · 闲聊优先（暂缓计划）":"")+'</div>'+evidenceHTML(e.evidenceIds)+bulletinEvidenceHTML(e.bulletinExchange)+hobbyShareEvidenceHTML(e.hobbyShare)+repairEvidenceHTML(e.repairExchange)+dialogueHTML(e.dialogue)+(e.closeReason?'<div class="tiny">结束：'+esc(e.closeReason)+(e.farewellEncounter?' · 实际路径第 '+esc(e.farewellEncounter.step)+' 步，继续各自行程':'')+'</div>':""):esc(e.text)+repairUseHTML(e.repairedToolUse);
 const extra=meta?' life-event '+(meta.highlight?'highlight':meta.category==="plans"?"plan":meta.scope==="mine"?"mine":""):"";
 const status=meta?'<b class="event-status">'+esc(meta.label)+'</b> · ':"";
 const pin=meta&&lifeEventSite(e),locate=pin?'<button data-event-locate="'+esc(e.id)+'" aria-label="定位历史地点 #'+esc(e.id)+'">📍 '+esc(pin.name)+'</button>':"";
 const people=withPeople&&meta?meta.participants.map(id=>W.npcs.find(n=>n.id===id)).filter(Boolean).map(n=>'<button data-event-observe="'+esc(n.id)+'" aria-label="观察'+esc(n.name)+'">观察 '+esc(n.name)+'</button>').join(""):"";
 return '<div class="event '+esc(e.kind)+extra+'"><span class="stamp">'+status+esc(dt(e.at))+' · '+esc(meta&&social&&meta.label==="会话结束"?(e.source==="mixed"?"AI + 规则":e.source==="ai"?"AI":"规则"):meta?.category==="plans"&&e.kind==="npcMarket"?"居民采购":tag)+(meta?' · #'+esc(e.id):'')+'</span>'+body+(locate||people?'<div class="event-people">'+locate+people+'</div>':"")+'</div>'
}

function renderLifeFeed(){
 if(!W)return;
 const events=lifeEventFeed(W,worldMode==="public",feedMode).slice(0,3);
 const markup='<p class="feed-note">'+(feedMode==="highlights"?"近期真实完成的居民活动 · 不把行走计划当作成果":"最近三个事件 · 含当前旅行者自己的记录")+'</p>'+(events.length?events.map(x=>eventHTML(x.event,x)).join(""):'<div class="empty">近期保留的日志中尚无生活亮点，推进模拟后再看看。也可切换全部动态。</div>');
 const host=$("recent");if(host.renderedHTML!==markup){host.renderedHTML=markup;host.innerHTML=markup}
 for(const [id,mode] of [["feedHighlights","highlights"],["feedAll","all"]]){$(id).classList.toggle("active",feedMode===mode);$(id).setAttribute("aria-pressed",String(feedMode===mode))}
}
$("recent").onclick=e=>{const b=e.target.closest("[data-event-locate]");if(b)locateLifeEvent(Number(b.dataset.eventLocate))};
$("feedHighlights").onclick=()=>{feedMode="highlights";renderLifeFeed()};
$("feedAll").onclick=()=>{feedMode="all";renderLifeFeed()};
$("openJournal").onclick=()=>{journalFilter=feedMode;journalResident="all";setTab("journal")};
function renderLifeJournal(){
 const host=$("content");
 if(!document.getElementById("lifeJournal")){
  host.innerHTML='<section id="lifeJournal"><h3 style="margin:0">生活动态日志</h3><div class="life-journal-tools" role="group" aria-label="日志分类">'+Object.entries(LIFE_FILTERS).map(([id,label])=>'<button data-life-filter="'+id+'" aria-pressed="false">'+label+'</button>').join("")+'</div><div class="life-journal-tools"><label for="journalResident">按居民筛选</label><select id="journalResident"></select></div><p id="lifeCount" class="feed-note"></p><div class="journal" id="lifeRows"></div><p class="tiny">只显示最近保留的最多100条真实事件；记录轮转后不代表过去未发生。我的记录仅当前旅行者可见。</p></section>';
  host.querySelectorAll("[data-life-filter]").forEach(b=>b.onclick=()=>{journalFilter=b.dataset.lifeFilter;renderLifeJournal()});
  $("journalResident").onchange=e=>{journalResident=e.target.value;renderLifeJournal()};
  $("lifeRows").onclick=e=>{const loc=e.target.closest("[data-event-locate]");if(loc){locateLifeEvent(Number(loc.dataset.eventLocate));return}const b=e.target.closest("[data-event-observe]");if(b)observeResident(b.dataset.eventObserve)};
 }
 const select=$("journalResident"),ids=W.npcs.map(n=>n.id);
 if(journalResident!=="all"&&!ids.includes(journalResident))journalResident="all";
 const options='<option value="all">所有居民</option>'+W.npcs.map(n=>'<option value="'+esc(n.id)+'">'+esc(n.name)+'</option>').join("");
 if(select.renderedHTML!==options&&document.activeElement!==select){select.renderedHTML=options;select.innerHTML=options;}
 if(select.value!==journalResident)select.value=journalResident;
 for(const b of host.querySelectorAll("[data-life-filter]")){const active=b.dataset.lifeFilter===journalFilter;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))}
 const hits=lifeEventFeed(W,worldMode==="public",journalFilter,journalResident),rows=$("lifeRows");
 const desc=(worldMode==="public"?"共享小镇":"个人小镇")+" · 匹配 "+hits.length+" / "+W.events.length+" 条保留记录";
 if($("lifeCount").textContent!==desc)$("lifeCount").textContent=desc;
 const markup=hits.length?hits.map(x=>eventHTML(x.event,x,true)).join(""):'<div class="empty">当前保留的日志中没有匹配记录。尝试「全部」或选择其他居民。</div>';
 if(rows.renderedHTML!==markup){
  // Keep controls and current scroll; don't remove a focused action during automatic polling.
  if(rows.contains(document.activeElement))return;
  const scroll=rows.scrollTop;rows.renderedHTML=markup;rows.innerHTML=markup;rows.scrollTop=scroll;
 }
}

function economyNear(place){const p=sites[place];return !playerTraveling()&&(place==="bakery"?landmarkNear(W.player,place):Math.abs(W.player.x-p.x)+Math.abs(W.player.y-p.y)<=3)}
function economyButton(op,place,label){
 return '<div class="actions"><button data-economy-go="'+place+'" '+(busy||playerTraveling()?'disabled':'')+'>前往'+esc(sites[place].name)+'</button><button class="primary" data-economy="'+op+'" '+(busy||!economyNear(place)?"disabled":"")+'>'+label+'</button></div><p class="tiny">'+(playerTraveling()?"正在行走，抵达后即可操作":economyNear(place)?"已到柜台附近":"抵达柜台 3 格内即可操作")+'</p>';
}
function fruitQuestHTML(){
 const stage=W.player.fruitErrand||"available",steps=["available","accepted","carrying","complete"],progress=steps.indexOf(stage);
 const labels=["接取面包房的委托","在果园领取晨露果篮","送回面包房并领取奖励"];
 let next=stage==="available"?economyButton("accept","bakery","接取委托"):stage==="accepted"?economyButton("pickup","orchard","领取果篮"):stage==="carrying"?economyButton("deliver","bakery","交付果篮"):'<span class="pill">✓ 奖励已领取</span><button data-open-bag>打开背包与商店</button>';
 return '<div class="quest economy-card"><span class="eyebrow">生活支线 · '+(stage==="complete"?"已完成":stage==="available"?"待接取":"进行中")+'</span><div class="quest-title">🧺 '+FRUIT_ERRAND.title+'</div><p>蜜芽需要果园的新鲜果实来烘焙。柜台全天开放，居民外出也能办理。</p><ol>'+labels.map((label,i)=>'<li class="'+(progress>i?"done":"")+'">'+label+'</li>').join("")+'</ol><div class="row"><b>奖励：'+FRUIT_ERRAND.reward+' 星币（一次性）</b>'+(stage==='complete'?'':questTrackButton('fruit'))+'</div>'+next+'</div>';
}
let recipeSourceReturn=null,dailySourceReturn=null;
function recipeIngredientGuideHTML(recipe){
 const missing=recipeIngredientGuide(W,recipe.output,worldMode==="public"),locked=busy||playerTraveling()||heldKeys.size>0;
 if(!missing.length)return "";
 const plan=recipeBasketPlan(W,recipe.output,worldMode==="public",missing);
 const planHTML=plan?'<div class="basket-plan" role="note"><b>🧺 互助篮：每人每游戏日所有物资合计限领1份</b><small>'+esc(plan.remaining===0?"今日领取已用完；游戏日刷新后若库存仍在，可再领取。":plan.recommended?"建议把今日唯一领取机会留给"+ITEMS[plan.recommended].name+"，其他原料目前有正常获取途径。":plan.needLater?"这几种原料当前缺少可在今日完成的其他途径：今天只能选1份，剩余可等以后开放或下一游戏日库存仍在时领取。":plan.options.length>1?"以下是可选项，今天最多选择其中1份；其他原料请通过普通方式获取。":"今日还可选择1份。")+'</small><small>建议仅供参考，不预留库存；天气、时段及其他旅人操作可能改变可用性。</small></div>':"";
 return '<div class="ingredient-guide" aria-label="'+esc(recipe.name)+'原料指南"><b>🧭 补齐原料</b>'+planHTML+missing.map(m=>'<div class="ingredient-source"><strong>'+esc(ITEMS[m.id].name)+' · 缺 '+m.missing+' 份</strong>'+m.sources.map(src=>'<div><small>'+esc(src.label)+' · '+esc(src.status)+'</small><button data-recipe-source="'+src.kind+'" data-source-recipe="'+recipe.output+'" data-source-item="'+m.id+'" data-source-target="'+src.target+'" '+(locked?"disabled":"")+'>'+esc(src.travel?"前往"+src.label:"查看"+src.label)+'</button></div>').join("")+'</div>').join("")+'<p class="tiny">根据当前存档和世界时间提示；只导航，不自动购买、收获或消耗物品。</p></div>';
}
function recipeSourceReturnHTML(){
 const daily=dailySourceReturnHTML(),r=recipeSourceReturn;if(!r||r.world!==worldMode||r.tab!==tab||!Object.hasOwn(RECIPES,r.recipe))return daily;
 const recipe=RECIPES[r.recipe],missing=recipeIngredientGuide(W,r.recipe,worldMode==="public").find(m=>m.id===r.item);
 return daily+'<section class="collection-overview recipe-return"><div class="row"><b>🧭 正在寻料：'+esc(recipe.name)+'</b><button data-return-recipe="'+r.recipe+'">返回'+esc(recipe.name)+'配方</button></div><small>'+esc(ITEMS[r.item].name)+' · '+(missing?"还缺 "+missing.missing+" 份":"✓ 原料已齐")+'</small></section>';
}
function returnToRecipe(key){
 if(!Object.hasOwn(RECIPES,key))return;
 recipeSourceReturn=null;setTab("bag");document.querySelector('[data-recipe-card="'+key+'"]')?.scrollIntoView({block:"start"});
}
async function goRecipeSource(b){
 if(!W||busy||playerTraveling()||heldKeys.size)return;
 const key=b.dataset.sourceRecipe,id=b.dataset.sourceItem,src=recipeIngredientGuide(W,key,worldMode==="public").find(m=>m.id===id)?.sources.find(a=>a.kind===b.dataset.recipeSource&&a.target===b.dataset.sourceTarget);
 if(!src)return;
 const targetTab=itemSourceTab(src);
 recipeSourceReturn={world:worldMode,tab:targetTab,recipe:key,item:id};
 await openItemSource(src,id);
}
function itemSourceTab(src){return {farm:"farm",fish:"fish",gather:"house",chest:"house",shop:"bag",basket:"coop",recipe:"bag"}[src.kind]}
async function openItemSource(src,id){
 const targetTab=itemSourceTab(src);if(!targetTab)return;
 if(src.kind==="farm")farmPlot=src.target;
 setTab(targetTab);
 if(src.kind==="farm"){if(src.travel)await goFarm("plot");}
 else if(src.kind==="fish"){if(src.travel)await goFishing(src.target);document.querySelector('[data-fish-go="'+src.target+'"]')?.scrollIntoView({block:"nearest"});}
 else if(src.kind==="gather"){if(src.travel)await goGather(src.target);document.querySelector('[data-gather-go="'+src.target+'"]')?.scrollIntoView({block:"nearest"});}
 else if(src.kind==="chest"){if(src.travel)await goHouse("cottage");document.querySelector(".chest-card")?.scrollIntoView({block:"nearest"});}
 else if(src.kind==="shop"){if(src.travel)await goExplore("bakery");$("recipeShop")?.scrollIntoView({block:"nearest"});}
 else if(src.kind==="basket"&&worldMode==="public"){if(src.travel){const path=mapLegalRadiusRoute(W.player,TRAVELER_BASKET,3);if(path?.length){setView("follow");await act("move",path.at(-1))}}document.querySelector('[data-basket-op="take"][data-basket-item="'+id+'"]')?.scrollIntoView({block:"nearest"});}
 else if(src.kind==="recipe")document.querySelector('[data-recipe-card="'+src.target+'"]')?.scrollIntoView({block:"start"});
}
function dailySourceReturnHTML(){
 const r=dailySourceReturn,d=dailyView(W);if(!r||!d||r.world!==worldMode||r.day!==d.day||r.id!==d.id||d.status==="complete")return "";
 return '<section class="collection-overview recipe-return" aria-label="委托寻物进度"><div class="row"><b>🧭 日常委托 · '+esc(d.name)+'</b><button data-return-daily>返回今日委托</button></div><small>'+esc(ITEMS[d.item].name)+' · '+(d.held>0?"✓ 已备齐，仍须实际交付":"还缺 1 份")+' · 今日尚余 '+d.remaining+' 游戏分钟</small></section>';
}
function dailySupplyHTML(w){
 const v=dailySupplyGuide(w,worldMode==="public");if(!v)return "";
 const locked=busy||playerTraveling()||heldKeys.size>0;
 return '<div class="ingredient-guide" aria-label="日常委托寻物指南"><b>🧭 委托寻物指南</b><p class="tiny">今日尚余 '+v.remaining+' 游戏分钟。'+(v.ready?(v.status==="accepted"?"✓ 背包已备齐；仍须实际交付。":"✓ 背包已备齐；仍须接取并实际交付。"):"按当前背包、储藏、库存及成熟时间提示来源，不保证能在午夜前交付。")+'</p>'+(v.ready?"":v.sources.map(s=>'<div class="ingredient-source"><div><small>'+esc(s.label)+' · '+esc(s.status)+(s.canSupplyToday?' · 现有条件可准备':' · 仍需等待或确认条件')+(s.faster?'<br>可选加速：'+esc(s.faster.label)+'，最早 '+s.faster.minutes+' 游戏分钟后可取得（若立即操作） · '+(s.faster.canSupplyToday?'有机会在午夜前备齐，仍须留出交付时间':'至少到午夜，今日委托仍会过期'):'')+'</small><button data-daily-source="'+s.kind+'" data-daily-target="'+esc(s.target)+'" data-daily-day="'+v.day+'" data-daily-id="'+v.id+'" '+(locked?"disabled":"")+'>'+esc(s.travel?"前往"+s.label:"查看"+s.label)+'</button></div></div>').join(""))+'<small>只导航，不代为播种、购买、领取、制作或交付。</small></div>';
}
async function goDailySource(b){
 if(!W||busy||playerTraveling()||heldKeys.size)return;
 const v=dailySupplyGuide(W,worldMode==="public");if(!v||v.day!==Number(b.dataset.dailyDay)||v.id!==b.dataset.dailyId)return;
 const src=v.sources.find(s=>s.kind===b.dataset.dailySource&&s.target===b.dataset.dailyTarget);if(!src)return;
 dailySourceReturn={world:worldMode,day:v.day,id:v.id};await openItemSource(src,v.item);
}
function recipeHTML(bag,recipe){
 const item=ITEMS[recipe.output],state=recipeStatus(bag,recipe),at=["tea","cafe","atelier"].includes(recipe.place)?(!playerTraveling()&&landmarkNear(W.player,recipe.place)):economyNear(recipe.place);
 const available=!busy&&at&&!state.missing.length&&!state.full;
 const ingredients=Object.entries(recipe.inputs).map(([id,count])=>{const have=bag[id]||0,def=ITEMS[id];return '<div class="recipe-ingredient '+(have>=count?"supplied":"missing")+'"><span class="recipe-icon" aria-hidden="true">'+def.icon+'</span><b>'+def.name+'</b><span>'+(have>=count?"✓ ":"缺少 · ")+have+'/'+count+'</span></div>'}).join("");
 const message=playerTraveling()?"正在行走，抵达后即可制作":state.full?item.name+"背包已满":state.missing.length?"原料不足，补齐后即可制作":!at?"在"+recipe.station+"附近 3 格内可以制作":"原料齐全 · 可以制作";
 return '<section class="recipe-card '+(recipe.place==="tea"?"tea-recipe":"")+'" data-recipe-card="'+recipe.output+'"'+(recipe.output==="moonBouquet"?' id="moonBouquetRecipe"':"")+'><div class="recipe-heading"><span class="recipe-result" aria-hidden="true">'+item.icon+'</span><div><span class="eyebrow">'+recipe.label+' · '+recipe.station+'</span><h3>'+item.name+'</h3><p>'+(Object.hasOwn(TRAVELER_MEALS,recipe.output)?"餐食援助：实际饱腹 +"+TRAVELER_MEALS[recipe.output]+"（上限100） · 好感 +2":("手工礼物：好感 +"+item.gift+"，偏好此礼物的居民 +"+item.favoriteGift))+'</p></div></div><div class="recipe-ingredients">'+ingredients+'</div>'+recipeIngredientGuideHTML(recipe)+'<p class="recipe-story">'+recipe.story+'</p><div class="actions"><button data-economy-go="'+recipe.place+'" '+(busy||playerTraveling()?"disabled":"")+'>前往'+recipe.station+(recipe.output==='pineMintTea'?'冲泡松泉清茶':recipe.output==='mushroomSoup'?'熬制雨露菇汤':recipe.output==='herbFishStew'?'熬制月湾香草鱼煲':recipe.output==='rainFishSoup'?'熬制雨湾鲜鱼汤':'制作')+'</button><button class="primary" data-economy="craft" data-recipe="'+recipe.output+'" '+(available?"":"disabled")+'>'+(recipe.place==="tea"?"冲泡":recipe.place==="cafe"?"熬制":"制作")+item.name+' ×1</button></div><p class="recipe-status">'+message+'</p><p class="tiny">已拥有'+item.name+'：'+(bag[recipe.output]||0)+'/'+item.max+(Object.hasOwn(TRAVELER_MEALS,recipe.output)?' · 在附近居民的餐食援助中分享。':' · 选中附近居民即可赠送。')+'</p></section>';
}
function bagHTML(){
 const bag=W.player.inventory||{},items=Object.entries(ITEMS).filter(([id])=>bag[id]>0);
 const bread=ITEMS.honeyBread,canBuy=economyNear(bread.place)&&W.player.coins>=bread.price&&(bag.honeyBread||0)<bread.max&&!busy;
 return recipeSourceReturnHTML()+'<div class="row"><h3>我的背包</h3><span class="pill">'+W.player.coins+' 星币</span></div><p class="tiny">物品与星币属于当前角色，不与其他玩家共享。</p><div class="actions"><button data-collection-tab="house">小屋储藏箱 · '+houseView(W).stored+'/'+houseView(W).capacity+'</button><button data-collection-tab="market">今日集市料理订单</button><button data-open-kitchen>小屋料理台 · '+(houseView(W).stovePlaced?"已摆放":"未摆放")+'</button></div><div class="inventory">'+(items.length?items.map(([id,item])=>'<div class="inventory-item"><span class="item-icon" aria-hidden="true">'+item.icon+'</span><div><b>'+item.name+'</b><p>'+item.description+'</p></div><strong>×'+bag[id]+'</strong></div>').join(""):'<div class="empty">背包为空。完成生活支线或到面包房购买物品，也可以种植星莓。</div>')+'</div><div class="quest economy-card" id="recipeShop"><span class="eyebrow">常驻商店 · '+(economyNear(bread.place)?"已到柜台":"需要前往柜台")+'</span><div class="quest-title">🍞 蜜芽面包房</div><div class="inventory-item"><span class="item-icon" aria-hidden="true">'+bread.icon+'</span><div><b>'+bread.name+'</b><p>'+bread.description+'</p></div><strong>'+bread.price+' 星币</strong></div><div class="actions"><button data-economy-go="bakery">前往面包房</button><button class="primary" data-economy="buy" '+(canBuy?"":"disabled")+'>购买 ×1 · '+bread.price+' 星币</button></div><p class="tiny">最多携带 '+bread.max+' 个。常驻商店与蜜芽的实际居民库存独立。选中附近居民即可赠送点心。</p></div>'+bakeryRetailHTML(W)+Object.values(RECIPES).map(recipe=>recipeHTML(bag,recipe)).join("")+'<div class="actions"><button data-open-quests>查看生活支线</button><button data-open-farm>我的农田</button><button data-open-fish>去钓鱼</button><button data-collection-tab="collection">查看图鉴</button></div>';
}
function farmNear(point){return W&&!playerTraveling()&&Math.abs(W.player.x-point.x)+Math.abs(W.player.y-point.y)<=3}
function farmStudyHTML(){
 const v=farmStudyView(W),disabled=busy||playerTraveling()||heldKeys.size>0;
 const rows=Object.keys(CROPS).map(id=>{const r=v.records.find(r=>r.itemId===id);return '<div class="diary-fact"><b>'+ITEMS[id].icon+' '+ITEMS[id].name+' · '+(FARM_STUDY_REQUIRED.includes(id)?"必修":"选修")+'</b><p>'+(r?'✓ '+esc(FARM_PLOTS[r.plotId].name)+' · '+esc(dt(r.harvestedAt))+' 收获<br><small>播种 #'+r.plantEventId+' → 浇水 #'+r.waterEventId+' → 收获 #'+r.harvestEventId+'</small>':'尚无完整实习记录')+'</p></div>'}).join("");
 return '<section class="farm-card" id="farmStudyPanel"><div class="row"><h3>🌱 青禾的农事实习手册</h3><span class="pill">必修 '+v.count+'/2</span></div><p>亲手播种、及时浇水、成熟后收获日光萝卜和星莓。已有库存或旧版缺少证据的作物不会自动补记；选修花卉可继续收录。</p><p class="tiny">只用第一块田即可完成必修，种子共7星币：日光萝卜3星币，播种当刻浇水后1个生活节拍收获；星莓4星币，播种当刻浇水后2个节拍收获。无需开垦第二块田，实际成熟以小镇时钟为准。</p>'+rows+(v.done?'<p class="pill">🏅 星灯农事实习证书 #'+v.certificate.eventId+' · '+esc(dt(v.certificate.at))+'</p>':v.count===2?'<div class="actions"><button data-farm-go="mentor" '+(disabled||!v.path?.length?"disabled":"")+'>走近青禾'+(v.path?.length?' · '+v.path.length+' 格':'')+'</button><button class="primary" data-farm-action="studyReview" '+(disabled||!v.canReview?"disabled":"")+'>请青禾核验实习手册</button></div>':'<p class="tiny">完成两种必修作物后，可找青禾领取一次私人纪念证书，不消耗作物。</p>')+'</section>';
}
function farmStudyStatusHTML(v){
 if(!v)return "";
 return '<small class="farm-study-status '+esc(v.state)+'">'+esc(v.text)+'</small>';
}
function farmSeedSavingHTML(w){
 const v=farmSeedView(w),locked=busy||playerTraveling()||heldKeys.size>0,a=v.active;
 const status=a?(a.ready?"可以收取"+ITEMS[a.item].name+"种子包":"正在晾晒"+ITEMS[a.item].name+" · 还需 "+a.remaining+" 游戏分钟"):"晾晒台空闲";
 return '<section class="farm-card" aria-label="果园留种台"><div class="row"><h3>🌱 果园留种台</h3><span class="pill">'+esc(status)+'</span></div><p>带背包中的1份作物到晨露果园晾晒，30游戏分钟后回来收取1个种子包，可在任意已开垦空田免费播种。每种最多3包，一次晾晒一份。不会自动扣币或改变收成。</p><button data-seed-dry-go '+(locked||!v.path?.length?"disabled":"")+'>前往晨露果园留种台</button>'+(a?'<div class="row"><small>晾晒 #'+a.eventId+' · '+esc(dt(a.readyAt))+'</small><button class="primary" data-seed-dry-collect="'+a.item+'" '+(locked||!v.canCollect?"disabled":"")+' aria-label="收取'+ITEMS[a.item].name+'种子包">收取种子包</button></div>':"")+v.entries.map(r=>'<div class="inventory-item"><span class="item-icon">'+ITEMS[r.id].icon+'</span><div><b>'+ITEMS[r.id].name+'</b><p>背包 '+r.held+' · 自留种子 '+r.count+'/'+v.cap+(r.unlocked?"":" · 尚未解锁")+'</p></div><button data-seed-dry-start="'+r.id+'" '+(locked||!r.canStart?"disabled":"")+' aria-label="晾晒'+ITEMS[r.id].name+'种子">晾晒 1份</button></div>').join("")+'<small>种子包只供自己播种，不属于公共库存、交易、赠礼或料理；两块田共享同一私人种子库存。</small></section>';
}
function farmRainSeedHint(id){const f=farmRainForecast(W.minute,id);return farmRainMode?'<small class="farm-rain-hint">'+(f?'☔ 预计 '+esc(dt(f.at))+' 完成自然浇灌，最早 '+esc(dt(f.readyAt))+' 成熟。':'暂未预报成熟前有效降雨，仍可原样生长或手动浇水。')+'</small>':"";}
function farmRainStatus(c){if(!c.rainEnabled)return "";if(c.rainWatered)return '<p class="meal-note">☔ 实际雨水已浇灌 · '+esc(dt(c.rainAt))+' · 提前30分钟；不计亲手实习。</p>';if(c.watered)return '<p class="tiny">已先亲手浇水，不再重复接受雨水加速。</p>';return '<p class="tiny">☔ 接雨种植 · '+(c.rainForecast?'等待 '+esc(dt(c.rainForecast.at))+' 的完整降雨半小时；预计 '+esc(dt(c.rainForecast.readyAt))+' 成熟。尚未浇灌。':'成熟窗口内暂无有效降雨；不影响正常生长。')+'</p>';}
function clearFarmRainMode(){farmRainMode=false}
function farmHTML(){
 const plot=FARM_PLOTS[farmPlot],unlocked=farmPlotUnlocked(W,farmPlot),c=cropView(W,farmPlot),bag=W.player.inventory||{},atPlot=!playerTraveling()&&farmPlotNear(W,farmPlot),atMarket=farmNear(sites[FARM.market]),walk=playerTraveling(),empty=c.stage==="empty";
 const cropName=!unlocked?"待开垦":empty?"空地":ITEMS[c.kind].name,ready=c.stage==="ready";
 const status=!unlocked?"永久开垦后可独立种植":empty?"选择种子":ready?"已成熟 · 可以收获":"生长中 · "+c.remaining+" 游戏分钟后成熟";
 const seedStock=farmSeedStock(W),seeds=unlocked?Object.entries(CROPS).map(([id,s])=>{const i=ITEMS[id],locked=!cropUnlocked(W,id);return '<div class="inventory-item seed-option"><span class="item-icon">'+i.icon+'</span><div><b>'+i.name+' · '+s.hint+'</b><p>'+s.seedCost+' 星币种子 · '+s.growMinutes+' 分钟 · 产量 '+s.yield+'<br>出售 '+i.sellPrice+' 星币/份 · 一轮净收益 '+(s.yield*i.sellPrice-s.seedCost)+'</p>'+(locked?'<small class="pill">未解锁 · 完成青禾育种计划</small><button data-open-forest>查看育种计划</button>':farmRainSeedHint(id))+'</div><button class="primary" data-farm-action="plant" data-item="'+id+'" '+(busy||!atPlot||!empty||locked||W.player.coins<s.seedCost?"disabled":"")+' aria-label="播种'+i.name+'">播种</button>'+(seedStock[id]>0?'<button data-farm-action="plantSaved" data-item="'+id+'" '+(busy||!atPlot||!empty||locked?"disabled":"")+' aria-label="用自留种播种'+i.name+'">自留种 '+seedStock[id]+' 包</button>':"")+'</div>'}).join(""):'<p>花费 '+plot.cost+' 星币永久开垦第二块田。可与第一块田同时种植，独立成熟和收获。</p><button class="primary" data-farm-action="expand" '+(busy||!atPlot||W.player.coins<plot.cost?"disabled":"")+'>开垦第二块田 · '+plot.cost+' 星币</button>';
 const active=empty?"":'<p>成熟时间：'+dt(c.readyAt)+' · 收获 '+CROPS[c.kind].yield+' 份</p>'+farmRainStatus(c)+farmStudyStatusHTML(farmStudyCropStatus(W,farmPlot,c))+'<div class="farm-progress" role="progressbar" aria-label="作物成熟度" aria-valuenow="'+c.progress+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+c.progress+'%"></i></div><div class="actions"><button class="primary" data-farm-action="harvest" data-item="'+c.kind+'" '+(busy||!atPlot||!ready||(bag[c.kind]||0)+CROPS[c.kind].yield>ITEMS[c.kind].max?"disabled":"")+'>收获'+cropName+' ×'+CROPS[c.kind].yield+'</button>'+(c.canWater?'<button data-farm-action="water" data-item="'+c.kind+'" '+(busy||walk||(mapRoute(W.player,plot)?.length??Infinity)>3?"disabled":"")+' aria-label="浇水'+cropName+'">💧 浇水 · 提前30分钟</button>':c.watered?'<span class="pill">💧 已浇水 · 提前30分钟</span>':c.rainWatered?'<span class="pill">☔ 雨水已浇灌</span>':'')+'</div>'+((bag[c.kind]||0)+CROPS[c.kind].yield>ITEMS[c.kind].max?'<p>背包容量不足，请先出售。</p>':"");
 const market=Object.entries(CROPS).map(([id,s])=>{const i=ITEMS[id],count=bag[id]||0;return '<div class="inventory-item"><span class="item-icon">'+i.icon+'</span><div><b>'+i.name+'</b><p>每份 '+i.sellPrice+' 星币 · 背包 '+count+'/'+i.max+'</p></div><button data-farm-action="sell" data-item="'+id+'" '+(busy||!atMarket||count<1?"disabled":"")+' aria-label="出售'+i.name+' ×1">出售 +'+i.sellPrice+'</button></div>'}).join("");
 return recipeSourceReturnHTML()+'<div class="row"><h3>我的农田</h3><span class="pill">'+W.player.coins+' 星币</span></div><p class="tiny">晨露果园的个人田地 · '+(farmPlotUnlocked(W,"second")?"2/2 块已开垦":"1/2 块已开垦")+'。每块田可选择独立作物，生长按小镇时钟计算。仍需超过30分钟时可免费浇水一次，提前30分钟成熟，不改变产量。</p><div class="farm-plot-tabs">'+Object.entries(FARM_PLOTS).map(([id,p])=>{const v=cropView(W,id),state=!farmPlotUnlocked(W,id)?"可开垦":v.stage==="empty"?"空地":ITEMS[v.kind].name+" · "+(v.stage==="ready"?"成熟":v.remaining+"分钟");return '<button data-farm-plot="'+id+'" aria-pressed="'+String(farmPlot===id)+'" class="'+(farmPlot===id?"active":"")+'"><b>'+p.name+'</b><small>'+state+'</small></button>'}).join("")+'</div><section class="farm-card"><div class="farm-header"><div class="farm-plot '+c.stage+'" aria-hidden="true">'+(empty?"🟫":ready?ITEMS[c.kind].icon:"🌱")+'</div><div><h3 class="farm-title">'+cropName+'</h3><div class="farm-status">'+status+'</div><p>'+(!unlocked?"需一次性开垦才能播种。":empty?"选择合适的种子开启收获。":"成熟后可随时收获。")+'</p></div></div>'+active+'<div class="actions"><button data-farm-go="plot" '+(busy||walk?"disabled":"")+'>前往'+(farmPlot==="first"?"我的田地":"第二块田")+'</button></div><p>'+(walk?"正在行走，抵达后即可操作":atPlot?"已到田地附近":"抵达田地 3 格内即可操作")+'</p></section><section class="farm-card"><h3 class="farm-title">种子选择</h3>'+((empty&&unlocked)?'<div class="town-letter" aria-label="下次播种方式"><div class="row"><b>下次播种方式</b><button id="farmRainMode" aria-pressed="'+farmRainMode+'" class="'+(farmRainMode?"active":"")+'">'+(farmRainMode?"☔ 接雨种植 · 开":"☔ 可选接雨种植")+'</button></div><small>默认亲手模式。开启后，实际雨天完整30分钟且仍有浇水窗口时自动提前30分钟；手动浇水先发生则优先手动。雨水不记亲手实习；下一茬需重新选。</small></div>':"")+seeds+'<p class="tiny">星莓可制作甜点；日光萝卜适合快速收获；月光花和风铃花可赠送居民，青禾尤其喜欢风铃花。</p></section>'+farmSeedSavingHTML(W)+farmStudyHTML()+'<section class="farm-card farm-market"><div class="row"><h3 class="farm-title">晨曦集市</h3><span class="pill">'+(atMarket?"已到集市附近":"需要前往集市")+'</span></div>'+market+'<div class="actions"><button data-farm-go="market" '+(busy||walk?"disabled":"")+'>前往晨曦集市</button></div></section><div class="actions"><button data-open-bag>打开背包与制作</button></div>';
}
async function goFarm(id){
 if(!W||busy||playerTraveling())return;const point=id==="plot"?FARM_PLOTS[farmPlot]:sites[FARM.market],path=id==="mentor"?farmStudyView(W).path:id==="plot"?mapLegalRadiusRoute(W.player,point,3):mapRoute(W.player,point,3);
 if(!path){show("暂无可通行路线");return}if(!path.length){show("已在目标附近");return}
 const d=path.at(-1);setView("follow");await act("move",{x:d.x,y:d.y});
}
function summerFishingOutingHTML(){
 const v=summerFishingOuting(W);if(!v)return "";
 const disabled=busy||playerTraveling()||heldKeys.size>0;
 const go=v.canVisit&&v.garden.length?'<button data-fish-outing="garden" '+(disabled?"disabled":"")+'>前往萤火花园 · '+v.garden.length+' 格</button>':v.canVisit?'<button data-nature-observe="garden-fireflies" '+(disabled?"disabled":"")+'>收录萤火夜舞</button>':"";
 const back=v.back?.length?'<button data-fish-go="pond" '+(disabled?"disabled":"")+'>返回星海池塘 · '+v.back.length+' 格</button>':"";
 const status=v.stage==="ready"?"鱼已咬钩，回到原钓点再收竿。":v.collected?"萤火夜舞已收录，可以慢慢走回钓点。":v.canVisit?"现在可以去花园看萤火，回来再收竿。":"当前萤火观察窗口已结束或不可达，保持鱼线即可。";
 return '<section class="farm-card"><b>✨ 夏夜钓鱼小旅行</b><p>'+status+'</p><p class="tiny">只要在22:00前满足抛竿条件，已经锁定的鱼线在22:00后仍可收竿。走到花园不会取消鱼线；游戏时间可能继续推进，观察受当前时段限制。</p><div class="actions">'+go+back+'</div></section>';
}
function fishTimingHTML(id,spot,minute){
 const v=fishWindowForecast(id,spot,minute);if(!v||v.always)return "";
 const range=r=>esc(dt(r.from))+" – "+esc(dt(r.to))+" 前";
 const span=t=>[Math.floor(t/1440)?Math.floor(t/1440)+"日":"",Math.floor(t%1440/60)?Math.floor(t%1440/60)+"小时":"",t%60?t%60+"分钟":""].filter(Boolean).join("")||"0分钟";
 return '<div class="fish-timing '+(v.current?'open':'waiting')+'"><b class="fish-window-status">'+(v.current?'当前开放 · 剩余 '+span(v.current.to-minute):v.next?'下次开放 · '+span(v.next.from-minute)+'后':'本周期暂无预测')+'</b>'+(v.current?'<br><span>本次截止 '+esc(dt(v.current.to))+'（不含）</span>':'')+(v.next?'<br><span>下一窗口：'+range(v.next)+'</span>':'')+'</div>';
}
function harborWitnessHTML(w){
 const v=harborWitnessView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 const status=v.state==="waiting"?"你的角色正在原地观察，等待实际放流。":v.state==="ready"?"汐舟已实际放流，可登记本次现场笔记。":v.state==="expired"?"试钓中断或已超过放流后30分钟，无法补记。":"在实际试钓时走到码头附近开始观察。移动会取消观察；只查看历史不能补记。";
 const start=v.state==="idle"&&v.active?'<button data-harbor-witness="start" data-cast-id="'+v.active.castEventId+'" '+(locked||!v.canStart?"disabled":"")+'>开始现场观察</button>':'';
 const finish=v.state==="ready"?'<button class="primary" data-harbor-witness="finish" data-cast-id="'+v.pending.castEventId+'" data-release-id="'+v.release.eventId+'" '+(locked?"disabled":"")+'>登记放流观察笔记</button>':'';
 const cancel=v.pending?'<button data-harbor-witness="cancel" '+(locked?"disabled":"")+'>结束本次观察</button>':'';
 return '<div class="diary-card"><div class="row"><b>📓 我的现场试钓笔记</b><span class="pill">已收录 '+v.history.length+'</span></div><p>'+status+'</p><div class="actions">'+start+finish+cancel+'</div>'+v.history.map(r=>'<div class="diary-fact"><b>✓ 驻留 '+(r.releasedAt-r.startedAt)+' 分钟 · 观察放流</b><p>'+esc(dt(r.releasedAt))+' · 抛竿 #'+r.castEventId+' → 开始观察 #'+r.startEventId+' → 放流 #'+r.releaseEventId+' → 个人笔记 #'+r.eventId+'</p></div>').join("")+'<small>仅保存当前角色的最近4次现场笔记，不等于本人捕获鱼类。</small></div>';
}
function harborSamplingHTML(w){
 const v=harborSamplingView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="farm-card"><div class="row"><h3>🎣 汐舟的码头试钓</h3><span class="pill">'+(v.active?"试钓中":v.opened?"观察牌开放":"待开启")+'</span></div><p>晴天或多云的上午，汐舟完成当天职业活动后，可在码头自主试钓60分钟，观察鲈鱼后放流。完成后至少间隔7游戏日才会再次试钓。不占你的鱼线，不增加鱼获或星币。</p>'+(v.opened?(v.active?'<p>正在试钓 · '+(w.minute-v.active.startedAt)+'/60 游戏分钟 · 抛竿 #'+v.active.castEventId+'</p>':'<p>暂无正在进行的试钓；等汐舟自行完成工作且条件合适。</p>'):'<div class="actions"><button data-fish-go="harbor" '+(locked?"disabled":"")+'>前往试钓观察牌</button><button class="primary" data-harbor-watch '+(locked||!v.near?"disabled":"")+'>开放码头试钓观察牌</button></div>')+(v.history.length?v.history.map(r=>'<div class="diary-fact"><b>✓ 月湾鲈鱼已观察并放流</b><p>'+esc(dt(r.at))+' · 工作 #'+r.workEventId+' → 抛竿 #'+r.castEventId+' → 放流 #'+r.eventId+'</p></div>').join(""):'<p class="tiny">尚无完成证据。试钓中断不会补造鱼获。</p>')+harborWitnessHTML(w)+'</section>';
}
function fishJournalHTML(w){
 const v=fishJournalView(w);
 return '<section class="farm-card" aria-label="私人垂钓日志"><div class="row"><h3>📓 私人垂钓日志</h3><span class="pill">'+v.rows.length+'/'+v.cap+' 条</span></div><p class="tiny">只记录你亲手抛竿并收竿的新鱼获。鱼获出售、赠送或食用后仍保留最近12次真实记录；旧鱼线、互助篮、其他旅人与居民鱼获不补记。</p><div class="actions">'+v.spots.map(s=>'<span class="pill">'+esc(FISHING[s.spot].name)+' '+s.count+' 次</span>').join("")+'</div>'+(v.rows.length?'<details><summary>查看最近'+v.rows.length+'次鱼获 · '+v.species+'种鱼</summary>'+v.rows.map(r=>{const c=climateAt(r.castAt),tide=r.spot==="reedbank"?(coastTide(r.castAt).low?" · 退潮":" · 涨潮"):"";return '<div class="diary-fact"><div class="row"><b>'+esc(ITEMS[r.item].icon+' '+ITEMS[r.item].name)+'</b><span class="pill">'+esc(FISHING[r.spot].name)+'</span></div><small>抛竿 '+esc(dt(r.castAt))+' · '+esc(c.weatherName)+' · '+(c.night?"夜晚":"白天")+tide+' · '+(r.bait?"星莓鱼饵":"无鱼饵")+' · #'+r.castId+'</small><p>收竿 '+esc(dt(r.at))+' · #'+r.eventId+'</p><small>咬钩需 '+(r.readyAt-r.castAt)+' 游戏分钟；实等 '+(r.at-r.castAt)+' 分钟。</small></div>'}).join("")+'</details>':'<div class="empty">暂无新鱼获日志，实际抛竿并收竿后自动登记。</div>')+'</section>';
}
function fishReleaseHTML(w){
 const v=fishReleaseView(w);
 return '<section class="farm-card" id="fishReleasePanel" aria-label="五鱼放流手册"><div class="row"><h3>🐟 五鱼放流手册</h3><span class="pill">'+v.rows.length+'/5 '+(v.complete?"· 水岸守护者":"")+'</span></div><p class="tiny">在真实钓点合法抛竿，等咬钩后回到原钓点选择「放流」而不是收进背包。每种鱼保存第一份实际凭证；放流不给鱼获、星币、钓鱼巡礼进度或普通图鉴。已有鱼线的鱼饵不退还。</p>'+(v.complete?'<button data-medal-shelf-open>在小屋纪念架展示水岸守护者</button>':"")+v.entries.map(({item,record:r})=>'<div class="diary-fact row"><b>'+esc(ITEMS[item].icon+" "+ITEMS[item].name)+'</b><small>'+(r?'✓ '+esc(FISHING[r.spot].name)+" · "+esc(dt(r.at))+" · 抛竿 #"+r.castId+" → 放流 #"+r.eventId:"尚未放流")+'</small></div>').join("")+'<small>旧鱼线没有新版合法抛竿凭证时依原规则收竿或取消；手册仅属于当前存档。</small></section>';
}
function fishingHTML(){
 const f=fishingView(W),bag=W.player.inventory||{},walk=playerTraveling(),atMarket=farmNear(sites.market),climate=climateAt(W.minute);
 const disabled=(ok)=>busy||walk||!ok?"disabled":"";
 const cards=Object.entries(FISHING).map(([id,spot])=>{
  const active=f.spot===id,ready=active&&f.stage==="ready",here=id==="reedbank"?(mapRoute(W.player,spot)?.length??Infinity)<=3:farmNear(spot),target=active?ITEMS[f.item]:null,full=active&&(bag[f.item]||0)>=target.max;
  const state=active?(ready?"鱼咬钩了！":"等待咬钩 · "+f.remaining+" 游戏分钟"):(f.stage==="idle"?"选择鱼种":"另一处鱼线正在使用");
  const tide=id==="reedbank"?coastTide(W.minute):null;
  const offers=fishOfferView(W,id).map(o=>{
   const item=ITEMS[o.id],limit=(bag[o.id]||0)>=item.max,ordinary=o.window==="all",legalHere=(mapRoute(W.player,spot)?.length??Infinity)<=3;
   return '<div class="inventory-item fish-offer"><span class="item-icon">'+item.icon+'</span><div><b>'+item.name+'</b><p>'+o.minutes+' 游戏分钟 · '+item.sellPrice+' 星币/条<br>'+esc(o.hint)+(o.available?' · 可选':' · 当前不可选')+(limit?' · 背包已满':'')+'</p>'+fishTimingHTML(o.id,id,W.minute)+'</div><div class="actions fish-cast-actions"><button class="primary" data-fish-action="cast" data-spot="'+id+'" data-item="'+o.id+'" '+disabled(here&&(o.id!=="summerGlow"||legalHere)&&!limit&&o.available&&f.stage==="idle")+' aria-label="抛竿 '+item.name+(id==="reedbank"?"（芦苇滩）":"")+'">'+(ordinary?"抛竿":"选择抛竿")+'</button>'+(o.baitMinutes!==null?'<button data-fish-action="cast" data-spot="'+id+'" data-item="'+o.id+'" data-bait="starberry" '+disabled(here&&!limit&&o.available&&f.stage==="idle"&&o.baitHeld>0&&mapRoute(W.player,spot)?.length<=3)+' aria-label="用星莓抛竿 '+item.name+(id==="reedbank"?"（芦苇滩）":"")+'">🫐 '+o.baitMinutes+' 分钟 · 星莓×1</button>':'')+'</div></div>';
  }).join("");
  return '<section class="farm-card fish-card" id="fishSpot-'+id+'"><div class="farm-header"><div class="fish-art '+(ready?"ready":"")+'" aria-hidden="true">'+(ready?target.icon:active?"🎣":"🌊")+'</div><div><h3 class="farm-title">'+spot.name+'</h3>'+(worldMode==="public"?'<small data-fishing-peers="'+id+'">'+esc(fishingPeerText(id))+'</small>':"")+'<div class="farm-status">'+state+'</div>'+(active?'<p>已锁定 '+target.icon+' '+target.name+' · '+esc(dt(f.readyAt))+' 后可收竿'+(f.bait?' · 已消耗星莓鱼饵':'')+'</p>':'<p>此处有'+fishOfferView(W,id).length+'种鱼类，抛竿条件如下。'+'</p>')+(tide?'<p class="tiny">'+(tide.low?"当前退潮":"当前涨潮")+' · 今日退潮 '+tide.today+' · 明日 '+tide.tomorrow+'</p>':"")+'</div></div>'+(active?'<div class="farm-progress" role="progressbar" aria-label="咬钩进度" aria-valuenow="'+f.progress+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+f.progress+'%"></i></div>':'')+'<div class="actions"><button data-fish-go="'+id+'" '+disabled(true)+'>前往'+spot.name+'</button>'+(active?'<button class="primary" data-fish-action="reel" data-spot="'+id+'" data-item="'+f.item+'" '+disabled(here&&(f.item!=="summerGlow"||(mapRoute(W.player,spot)?.length??Infinity)<=3)&&!full&&ready)+'>收竿</button><button data-fish-action="release" data-spot="'+id+'" data-item="'+f.item+'" '+disabled(ready&&fishReleaseProof(W))+'>放流（不获得鱼）</button><button data-fish-action="cancel" '+disabled(true)+'>取消鱼线</button>':'')+'</div><p>'+(walk?"正在行走，抵达后可操作":here?"已到钓点附近":"到钓点 3 格内可操作")+(full?(ready&&fishReleaseProof(W)?" · 背包已满，仍可放流；收竿需先出售":" · 背包已满，请先出售"):"")+'</p>'+(!active?offers:'')+'</section>';
 }).join("");
 return recipeSourceReturnHTML()+'<div class="row"><h3>休闲钓鱼</h3><span class="pill">'+W.player.coins+' 星币</span></div><p class="tiny">免费借用鱼竿。'+climate.weatherIcon+' '+climate.weatherName+' · '+(climate.night?"夜晚":"白天")+'。原有常规钓点的普通鱼全天可钓，特殊鱼按抛竿时的季节、天气、时段和钓点潮汐判定。特殊鱼种显示本次截止及下一抛竿窗口，按小镇固定日历计算（游戏时间，截止点不含）。鱼线锁定目标，条件变化不影响收竿。鱼线与鱼获由自己独立保存；共享小镇实时显示在场垂钓的旅人及同钓人数，可以自行前往，不公开鱼种、鱼饵、等待时间或背包；可主动把鱼获存入互助篮。较长鱼线可选择消耗 1 颗星莓作鱼饵，提前 30 游戏分钟咬钩（取消不返还）；目前持有 '+ (bag.starberry||0) +' 颗。</p>'+(worldMode==="public"?'<section class="farm-card"><div class="row"><b>🐟 旅人鱼获互助</b><span class="pill">'+travelerBasketView(W).fishTotal+'/'+travelerBasketView(W).fishCapacity+' 份共享鱼获</span></div><p class="tiny">自愿存入实际持有的鱼，其他旅人可领取用于料理或展柜。领取不是自己抛竿，不会创建钓鱼事件；与作物、面包共享每日存入/领取限制。</p><button data-open-fish-basket>打开鱼获互助篮</button></section>':"")+fishJournalHTML(W)+fishReleaseHTML(W)+fishTourHTML(W)+harborSamplingHTML(W)+summerFishingOutingHTML()+cards+'<section class="farm-card farm-market"><h3 class="farm-title">晨曦集市 · 鱼获收购</h3><div class="actions"><button data-fish-go="market" '+disabled(true)+'>前往晨曦集市</button></div>'+Object.entries(FISH_SPECIES).map(([id])=>{const item=ITEMS[id],count=bag[id]||0;return '<div class="inventory-item"><span class="item-icon">'+item.icon+'</span><div><b>'+item.name+'</b><p>背包 '+count+'/'+item.max+'</p></div><button data-fish-action="sell" data-item="'+id+'" '+disabled(atMarket&&count>0)+' aria-label="出售'+item.name+' ×1">出售 ×1 · +'+item.sellPrice+'</button></div>'}).join("")+'</section><div class="actions"><button data-open-bag>打开背包</button><button data-collection-tab="collection">查看鱼类图鉴</button><button data-collection-tab="aquarium">打开水族展柜</button></div>';
}
function openFishingLine(){
 const v=fishingMapStatus(W);if(!v)return;
 setTab("fish");document.getElementById("fishSpot-"+v.spot)?.scrollIntoView({block:"nearest"});
}
function updateFarmHUD(){
 const host=$("farmGuide");if(!host)return;
 const locked=busy||playerTraveling()||heldKeys.size>0||!W;
 if(host.snapshot===W&&host.lastLocked===locked)return;
 host.snapshot=W;host.lastLocked=locked;
 const rows=farmMapStatus(W),summary=$("farmGuideSummary"),body=$("farmGuideBody");host.hidden=!rows.length;
 if(!rows.length){host.open=false;body.innerHTML="";body.renderedHTML=null;host.classList.remove("has-ready");return}
 const ready=rows.filter(r=>r.stage==="ready").length,urgent=rows.filter(r=>r.study?.state==="urgent").length,missed=rows.filter(r=>r.study?.state==="missed"||r.study?.state==="legacy"||r.study?.state==="rain").length;host.classList.toggle("has-ready",ready>0||urgent>0);
 const title='🌱 我的农田 · <span class="'+(ready?"ready-count":"")+'">'+ready+' 块成熟</span> · '+(rows.length-ready)+' 块生长中'+(urgent?' · <span class="ready-count">'+urgent+' 块实习需及时浇水</span>':"")+(missed?' · '+missed+' 块本轮不计实习':"");
 if(summary.innerHTML!==title)summary.innerHTML=title;
 const markup=rows.map(r=>{
  const status=(r.stage==="ready"?"已成熟 · 可收获 "+r.yield+" 份":"距成熟 "+r.remaining+" 游戏分钟 · "+r.progress+"%"+(r.waterAvailable?" · 可浇水提前30分钟":r.watered?" · 已浇水":""))+(r.rainWatered?" · ☔ 实际雨水已浇灌":r.rainEnabled&&r.rainForecast?" · 等待实际雨水":"");
  const primary=!r.near?(r.steps===null?"":'<button class="primary" data-farm-guide="go:'+r.plot+'" '+(locked?"disabled":"")+'>返回'+esc(r.name)+' · '+r.steps+'格</button>'):r.stage==="ready"?'<button class="primary" data-farm-guide="harvest:'+r.plot+'" '+(locked||!r.canHarvest?"disabled":"")+'>收获'+esc(r.name)+esc(r.itemName)+' ×'+r.yield+'</button>':r.canWater?'<button class="primary" data-farm-guide="water:'+r.plot+'" '+(locked?"disabled":"")+'>浇水'+esc(r.name)+esc(r.itemName)+'</button>':"";
  return '<div class="friendship-opportunity-row"><div><b>'+r.icon+' '+esc(r.name)+' · '+esc(r.itemName)+'</b><small>'+esc(status)+'</small><small>'+esc(r.near?"已在田地附近":r.steps===null?"暂无合法路线":"步行 "+r.steps+" 格")+(r.full&&r.stage==="ready"?" · 背包容量不足（"+r.held+"/"+r.limit+"）":"")+'</small>'+farmStudyStatusHTML(r.study)+'</div><div class="actions"><button data-farm-guide="view:'+r.plot+'">查看'+esc(r.name)+'</button>'+primary+'</div></div>';
 }).join("")+'<p class="tiny">仅当前角色两块已种植农田；收获、亲手浇水需实际走近并明确点击。接雨种植仅在实际雨水窗口自然受益。</p>';
 if(body.renderedHTML===markup)return;
 const prior=document.activeElement?.dataset?.farmGuide;body.renderedHTML=markup;body.innerHTML=markup;
 body.querySelectorAll("[data-farm-guide]").forEach(b=>b.onclick=()=>{
  const [op,plot]=b.dataset.farmGuide.split(":"),r=farmMapStatus(W).find(x=>x.plot===plot);if(!r)return;
  if(op==="view"){farmPlot=plot;setTab("farm");return}if(busy||playerTraveling()||heldKeys.size)return;
  if(op==="go"&&r.path?.length){setView("follow");act("move",r.path.at(-1))}
  if(op==="harvest"&&r.canHarvest||op==="water"&&r.canWater)act("farm",{operation:op,plot,item:r.item});
 });
 if(prior)[...body.querySelectorAll("button")].find(b=>b.dataset.farmGuide===prior&&!b.disabled)?.focus({preventScroll:true});
}
function fishingHUDReleaseModel(w){
 const v=fishingMapStatus(w);
 return v?.stage==="ready"&&v.near&&fishReleaseProof(w)?{spot:v.spot,item:v.item}:null;
}
function fishingHUDLocked(){return busy||playerTraveling()||heldKeys.size>0||!!keyPosition||document.hidden}
function updateFishingHUD(){
 const host=$("fishingHUD"),v=fishingMapStatus(W),release=$("fishingHUDRelease");host.hidden=!v;
 const option=fishingHUDReleaseModel(W);release.hidden=!option;release.disabled=!option||fishingHUDLocked()||mapView==="resident";
 if(!v)return;
 const title=v.placeName+" · "+v.label,detail=v.stage==="ready"?"已咬钩，等待你选择":("还有 "+v.remaining+" 游戏分钟（"+v.progress+"%）");
 $("fishingHUDTitle").textContent=title;$("fishingHUDDetail").textContent=detail+(v.full?" · 背包已满":"")+(v.steps===null?" · 暂无路线":v.near?" · 已靠近钓点":" · 返回 "+v.steps+" 格")+(option?" · 放流不获得鱼":"");
 const b=$("fishingHUDGo");b.textContent=v.near?"收竿":"返回钓点";
 b.disabled=fishingHUDLocked()||(v.near?!v.canReel:v.steps===null);
}
$("fishingHUDOpen").onclick=openFishingLine;
$("fishingHUDGo").onclick=()=>{const v=fishingMapStatus(W);if(!v||fishingHUDLocked())return;if(v.canReel)act("fish",{operation:"reel",spot:v.spot,item:v.item});else if(!v.near&&v.steps!==null)goFishing(v.spot)};
$("fishingHUDRelease").onclick=()=>{const v=fishingHUDReleaseModel(W);if(!v||fishingHUDLocked()||mapView==="resident")return false;return act("fish",{operation:"release",spot:v.spot,item:v.item})};
async function goFishing(id){
 if(!W||busy||playerTraveling())return;const point=id==="market"?sites.market:FISHING[id],path=mapLegalRadiusRoute(W.player,point,3);
 if(!path){show("暂无可通行路线");return}if(!path.length){show("已在目标附近");return}
 const d=path.at(-1);setView("follow");await act("move",{x:d.x,y:d.y});
}
function aquariumHTML(){
 const v=aquariumView(W),locked=busy||playerTraveling()||heldKeys.size>0;
 const cards=v.entries.map(e=>{
  const item=ITEMS[e.id],r=e.record,witnesses=W.npcs.flatMap(n=>residentAquariumHistory(W,n).filter(m=>m.item===e.id).map(m=>({n,m})));
  return '<article class="aquarium-card"><div class="aquarium-tank '+(r?"":"empty")+'" aria-label="'+esc(item.name)+(r?' 已入驻':' 尚未入驻')+'">'+(r?'<span class="aquarium-swimmer '+esc(e.id)+'" aria-hidden="true"></span>':'<span>待入驻</span>')+'</div><h4>'+esc(item.name)+'</h4><p>'+(r?'✓ 已入驻 · #'+r.eventId+'<br>'+esc(dt(r.at))+(e.mine?' · 我的贡献':''):'你的背包 ×'+e.held+'<br>'+esc(FISH_SPECIES[e.id].hint))+'</p>'+(witnesses.length?'<p>居民亲眼见闻：'+witnesses.map(({n,m})=>esc(n.name)+' #'+m.eventId).join('、')+'</p>':'')+'<button data-aquarium-donate="'+e.id+'" '+(locked||!v.near||r||!e.held?"disabled":"")+' aria-label="捐赠'+esc(item.name)+' ×1">'+(r?"已入驻":!e.held?"尚无鱼获":"捐赠 ×1")+'</button></article>';
 }).join("");
 return '<section class="collection-overview"><span class="eyebrow">'+(worldMode==="public"?"共享全镇展柜":"个人小镇展柜")+'</span><h3>🐟 月湾水族展柜</h3><p>展品 '+v.count+' / '+v.total+' · 我的贡献 '+v.contributed+' 种</p><div class="farm-progress" role="progressbar" aria-label="水族展柜进度" aria-valuenow="'+v.count+'" aria-valuemin="0" aria-valuemax="'+v.total+'"><i style="width:'+v.count/v.total*100+'%"></i></div><p class="tiny">'+(v.count===v.total?"✓ 展柜已集齐，感谢所有旅人！":"每种只需一条。明确捐赠后从自己的背包扣除，永久展示；不会发放金币，也不会消除图鉴发现。")+'</p></section><div class="actions"><button id="aquariumGo" '+(locked||v.near?"disabled":"")+'>前往月湾展柜</button><button data-collection-tab="fish">去钓鱼</button></div><p class="tiny">'+(v.near?"已在码头展柜3格内，可捐赠。":"需实际到达码头展柜3格内。")+(worldMode==="public"?"所有旅人共享展品进度；贡献者身份、背包与私人收据不公开。":"个人小镇展品独立。")+'</p><div class="aquarium-grid">'+cards+'</div>';
}
function collectionHTML(){
 const c=collectionView(W),pct=Math.round(c.discovered/c.total*100);
 const items=c.entries.map(e=>{const item=ITEMS[e.id],found=e.count>0;return '<article class="collection-item '+(found?"discovered":"undiscovered")+'"><span class="collection-icon" aria-hidden="true">'+(found?item.icon:"?")+'</span><div><div class="row"><b>'+item.name+'</b><span class="pill">'+(found?"已发现":"未发现")+'</span></div><p>'+e.group+' · '+e.hint+'</p>'+(found?'<small>已知累计 '+e.count+' · 当前持有 '+e.held+'</small>':'<small>找到第一份即可点亮图鉴</small>')+'</div><button data-collection-tab="'+e.tab+'">'+e.action+'</button></article>'}).join("");
 const badges=c.badges.map(b=>'<article class="badge-card '+(b.earned?"earned":"")+'"><div class="badge-title"><span aria-hidden="true">'+b.icon+'</span><div><b>'+b.title+'</b><p>'+b.desc+'</p></div><strong>'+ (b.earned?"✓":b.value+"/"+b.target)+'</strong></div><div class="farm-progress" role="progressbar" aria-label="'+b.title+'" aria-valuenow="'+b.value+'" aria-valuemin="0" aria-valuemax="'+b.target+'"><i style="width:'+Math.round(b.value/b.target*100)+'%"></i></div><div class="row"><small>'+(b.earned?"已达成":b.value+" / "+b.target)+'</small>'+(b.tab!=="collection"&&!b.earned?'<button data-collection-tab="'+b.tab+'">继续探索</button>':'')+'</div></article>').join("");
 return '<section class="collection-overview"><span class="eyebrow">个人生活档案</span><h3>我的收藏图鉴</h3><p>已发现 '+c.discovered+' / '+c.total+' 种 · 成就 '+c.earned+' / '+c.badges.length+'</p><div class="farm-progress" role="progressbar" aria-label="物品图鉴" aria-valuenow="'+c.discovered+'" aria-valuemin="0" aria-valuemax="'+c.total+'"><i style="width:'+pct+'%"></i></div><small>出售、赠送或消耗物品后也保留已发现记录。各角色存档独立。</small></section><h3>生活物品</h3><div class="collection-grid">'+items+'</div><h3>生活成就</h3><div class="badge-grid">'+badges+'</div><p class="tiny">旧存档仅补记已有背包物品及已完成委托；无法验证的历史不计入累计。成就为个人纪念徽章，不额外发放星币。</p>';
}
let houseTool=null,houseMoveSelection=null;
function clearHouseMove(){houseMoveSelection=null;if(houseTool==="move")houseTool=null}
function houseMoveSource(h){const a=houseMoveSelection;if(houseTool!=="move"||!a)return null;if(!W||a.world!==worldMode||a.px!==W.player.x||a.py!==W.player.y||h.placements[houseCell(a.x,a.y)]!==a.item){houseMoveSelection=null;return null}return a;}
function selectHouseTool(tool){houseMoveSelection=null;houseTool=houseTool===tool&&tool==="move"?null:tool;renderPanel()}
function focusHouseCell(x,y){document.querySelector('[data-house-x="'+x+'"][data-house-y="'+y+'"]')?.focus({preventScroll:true})}
async function selectHouseCell(x,y,expected){
 if(!W||busy||playerTraveling()||heldKeys.size)return;
 if(houseTool!=="move")return act("house",{operation:houseTool==="remove"?"remove":"place",item:houseTool,x,y});
 const h=houseView(W),key=houseCell(x,y),item=h.placements[key]??null;if(!landmarkNear(W.player,HOUSE.location)||!key||Object.hasOwn(HOUSE.reserved,key)||item!==expected)return renderPanel();
 const a=houseMoveSource(h);if(!a){if(!item)return;houseMoveSelection={world:worldMode,x,y,item,px:W.player.x,py:W.player.y};renderPanel();focusHouseCell(x,y);return;}
 if(a.x===x&&a.y===y){houseMoveSelection=null;renderPanel();focusHouseCell(x,y);return;}
 if(item===a.item)return;
 houseMoveSelection=null;const ok=await act("house",{operation:"relocate",fromX:a.x,fromY:a.y,x,y,item:a.item,targetItem:item});if(ok&&tab==="house")focusHouseCell(x,y);
}
let exploreFilter="all";
function nearbyLocked(){return !W||busy||playerTraveling()||heldKeys.size>0||mapView==="resident"}
function openFriendshipProfile(id,scroll=true){
 if(!W?.npcs.some(n=>n.id===id))return false;selected=id;draft="";setTab("people");
 if(scroll)$("content").querySelector(".friendship-moment")?.scrollIntoView({block:"nearest"});
 return true;
}
function updateFriendshipHUD(){
 const host=$("friendshipGuide");if(!host)return;
 const locked=busy||playerTraveling()||heldKeys.size>0||!W;
 if(host.snapshot===W&&host.lastLocked===locked)return;
 host.snapshot=W;host.lastLocked=locked;
 const rows=friendshipOpportunityView(W),summary=$("friendshipGuideSummary"),body=$("friendshipGuideBody");
 host.hidden=!rows.length;if(!rows.length){host.open=false;body.innerHTML="";body.renderedHTML=null;host.classList.remove("has-ready");return}
 const count=rows.filter(r=>r.available).length;host.classList.toggle("has-ready",count>0);
 const title='☕ 友谊小聚机会 · <span class="'+(count?"ready-count":"")+'">'+count+'/'+rows.length+' 可小聚</span>';
 if(summary.innerHTML!==title)summary.innerHTML=title;
 const markup=rows.map(r=>'<div class="friendship-opportunity-row"><div><b>'+esc(r.name)+' · '+esc(r.title)+'</b><small>'+esc(r.location)+' · <span class="'+(r.available?"available":"")+'">'+esc(r.available?(r.nearby?"已在身边":"现在空闲 · 步行 "+r.steps+" 格"):r.waitReason)+'</span></small></div><div class="actions"><button data-friendship-profile="'+esc(r.npc)+'" aria-label="查看'+esc(r.name)+'小聚">查看</button>'+(r.available&&!r.nearby?'<button class="primary" data-friendship-approach="'+esc(r.npc)+'" '+(locked?"disabled":"")+' aria-label="前往'+esc(r.name)+'小聚">前往</button>':"")+'</div></div>').join("")+'<p class="tiny">仅显示已读友谊来信、尚未完成的小聚。按当前真实居民状态刷新；到达后再选话题，不会自动打断居民生活。</p>';
 if(body.renderedHTML===markup)return;
 const active=document.activeElement,attr=active?.dataset?.friendshipApproach!==undefined?"friendshipApproach":active?.dataset?.friendshipProfile!==undefined?"friendshipProfile":null,prior=attr?active.dataset[attr]:null;
 body.renderedHTML=markup;body.innerHTML=markup;
 body.querySelectorAll("[data-friendship-profile]").forEach(b=>b.onclick=()=>openFriendshipProfile(b.dataset.friendshipProfile));
 body.querySelectorAll("[data-friendship-approach]").forEach(b=>b.onclick=()=>{
  if(!W||busy||playerTraveling()||heldKeys.size)return;
  const r=friendshipOpportunityView(W).find(r=>r.npc===b.dataset.friendshipApproach);
  if(!r?.available)return;if(r.nearby){openFriendshipProfile(r.npc);return}
  openFriendshipProfile(r.npc,false);setView("follow");act("friendshipApproach",{npc:r.npc});
 });
 if(prior&&attr){const target=[...body.querySelectorAll("button")].find(b=>b.dataset[attr]===prior&&!b.disabled);target?.focus({preventScroll:true})}
}
function updateHobbySignal(){
 const host=$("hobbySignal");if(!host)return;
 const locked=busy||playerTraveling()||heldKeys.size>0||!W;
 if(host.snapshot===W&&host.lastLocked===locked)return;
 host.snapshot=W;host.lastLocked=locked;
 const v=hobbySignalView(W),summary=$("hobbySignalSummary"),body=$("hobbySignalBody");host.hidden=!v;
 if(!v){host.open=false;body.innerHTML="";body.renderedHTML=null;host.classList.remove("has-ready");return}
 const active=v.state==="arrived";host.classList.toggle("has-ready",active&&!v.recorded);
 const title='✧ 居民休闲信号 · '+esc(v.name)+' · <span class="'+(active?"ready-count":"")+'">'+(active?"已抵达":"正在前往")+'</span>';
 if(summary.innerHTML!==title)summary.innerHTML=title;
 const info=active?(v.recorded?"已交流纪念；仍可观察真实活动。":v.near?"已在3个可通行格内，可以交流。":v.steps===null?"暂时没有可通行路线。":"步行 "+v.steps+" 格即可会合；抵达后再确认。"):"只有实际抵达后才能交流，居民可能因生活需求改变行程。";
 const markup='<div class="friendship-opportunity-row"><div><b>'+esc(v.icon)+" "+esc(v.label)+'</b><small>'+esc(sites[v.place].name)+' · '+(active?"真实抵达 #"+v.arrivalId:"在途计划 #"+v.intentId)+'</small><small>'+esc(info)+'</small></div><div class="actions"><button data-hobby-signal="profile">查看'+esc(v.name)+'档案</button><button data-hobby-signal="observe">观察'+esc(v.name)+'</button>'+(active&&!v.recorded?(v.near?'<button class="primary" data-hobby-signal="chat" '+(locked?"disabled":"")+'>'+esc(v.question)+'</button>':v.steps!==null?'<button class="primary" data-hobby-signal="approach" '+(locked?"disabled":"")+'>前往'+esc(v.name)+'休闲现场</button>':""):"")+'</div></div><small class="tiny">实时读取居民行程，观察不移动旅人；不暂停、强迫或延长居民休闲。</small>';
 if(body.renderedHTML===markup)return;
 const prior=document.activeElement?.dataset?.hobbySignal;body.renderedHTML=markup;body.innerHTML=markup;
 body.querySelectorAll("[data-hobby-signal]").forEach(b=>b.onclick=()=>{
  const now=hobbySignalView(W);if(!now||now.npc!==v.npc||now.intentId!==v.intentId)return;
  const op=b.dataset.hobbySignal;
  if(op==="profile"){selected=now.npc;draft="";setTab("people");$("content").querySelector('[aria-label="居民休闲爱好"]')?.scrollIntoView({block:"nearest"});return}
  if(op==="observe"){observeResident(now.npc);return}
  if(busy||playerTraveling()||heldKeys.size||now.state!=="arrived"||now.arrivalId!==v.arrivalId||now.recorded)return;
  if(op==="approach"&&now.path?.length){setView("follow");act("hobbySignalApproach",{npc:now.npc,arrivalId:now.arrivalId})}
  if(op==="chat"&&now.ready){setView("follow");act("hobbyCompanion",{npc:now.npc,arrivalId:now.arrivalId})}
 });
 if(prior)[...body.querySelectorAll("button")].find(b=>b.dataset.hobbySignal===prior&&!b.disabled)?.focus({preventScroll:true});
}
function currentNearbyTravelers(){return W?freshNearbyVisitors(W.player,presenceData,Date.now(),worldMode,document.hidden):[]}
function nearbyWaveLocked(){return !W||busy||socialBusy||playerTraveling()||heldKeys.size>0||keyPosition||mapView==="resident"||Date.now()<emoteCooldownUntil}
function waveNearbyTraveler(id){
 if(nearbyWaveLocked()||!currentNearbyTravelers().some(v=>v.id===id))return false;
 return social("wave",{target:id});
}
function setNearbyTravelerExpansion(bar,button,expanded){
 bar.dataset.expanded=String(!!expanded);button.setAttribute("aria-expanded",String(!!expanded));button.textContent=expanded?"收起":"展开";
 button.setAttribute("aria-label",expanded?"收起附近旅人快捷互动":"展开附近旅人快捷互动");
}
function updateNearbyTravelerHUD(){
 const bar=$("nearbyTravelerBar"),host=$("nearbyTravelerChips"),toggle=$("nearbyTravelerToggle"),rows=currentNearbyTravelers();if(!bar||!host||!toggle)return;
 if(!bar.dataset.expanded)setNearbyTravelerExpansion(bar,toggle,false);
 toggle.onclick=()=>{if(currentNearbyTravelers().length)setNearbyTravelerExpansion(bar,toggle,bar.dataset.expanded!=="true")};
 bar.hidden=!rows.length;if(!rows.length){host.renderedHTML=null;host.innerHTML="";setNearbyTravelerExpansion(bar,toggle,false);return}
 $("nearbyTravelerCount").textContent=rows.length+" 位";const locked=nearbyWaveLocked();
 const html=rows.map(v=>'<button type="button" data-nearby-wave="'+esc(v.id)+'" '+(locked?"disabled":"")+' aria-label="向附近旅人 '+esc(v.name)+' #'+esc(v.id.slice(-4).toUpperCase())+' 挥手">👋 '+esc(v.name)+' <span>· '+v.distance+'格 · #'+esc(v.id.slice(-4).toUpperCase())+'</span></button>').join("")+'<button type="button" data-nearby-players>玩家列表</button>';
 if(host.renderedHTML!==html){const prior=document.activeElement,priorWave=host.contains(prior)?prior.dataset.nearbyWave:null,priorList=host.contains(prior)&&prior.hasAttribute("data-nearby-players");host.renderedHTML=html;host.innerHTML=html;host.querySelectorAll("[data-nearby-wave]").forEach(b=>b.onclick=()=>waveNearbyTraveler(b.dataset.nearbyWave));const open=host.querySelector("[data-nearby-players]");if(open)open.onclick=()=>setTab("players");if(priorWave||priorList){const next=priorList?open:[...host.querySelectorAll("[data-nearby-wave]")].find(b=>b.dataset.nearbyWave===priorWave&&!b.disabled);(next||open||toggle).focus({preventScroll:true})}}
}
// The public-facing cabinet reflects the same authoritative pantry record as
// the cooking panel. It never exposes a traveler's private donation receipt.
function cafePantrySceneView(w){
 if(!w?.player)return null;
 const r=cafePantryRecord(w),today=Math.floor(w.minute/1440),held=Object.keys(TRAVELER_MEALS).some(id=>collectionCount(w.player.inventory?.[id])>0);
 if(r&&!r.mealEventId)return {phase:"waiting",item:r.itemId,status:ITEMS[r.itemId].name+"待取用"};
 if(r?.day===today&&r.mealEventId)return {phase:"served",item:null,status:"餐架今日已取用"};
 return {phase:"empty",item:null,status:held?"餐架可存放":""};
}
function withPantrySceneStatus(w,rows){
 if(!rows.some(row=>row.entry==="cook:cafe"))return rows;
 const v=cafePantrySceneView(w);return v?.status?rows.map(row=>row.entry==="cook:cafe"?{...row,status:row.status+" · "+v.status}:row):rows;
}
function patrolReportRows(w,rows){
 const v=w?.patrolReport;if(!v||!v.qualified||v.joined||v.complete||!landmarkNear(w.player,"plaza"))return rows;
 const distance=mapRoute(w.player,sites.plaza)?.length;if(!Number.isInteger(distance)||distance>3)return rows;
 return [{kind:"service",id:"patrol-report",name:"提交今日巡护",icon:"⚑",distance,status:v.count+"/"+v.goal+" · 自愿匿名",tab:"coop",entry:"patrol-report"},...rows.slice(0,2)];
}
function runPatrolReport(){
 const v=W?.patrolReport;if(worldMode!=="public"||!v||!v.qualified||v.joined||v.complete||!landmarkNear(W.player,"plaza")||nearbyLocked())return false;
 return act("patrolReport",{operation:"report",day:v.day});
}
function bakeryProcurementRows(w,rows){
 if(!w?.player)return rows;const v=bakeryDonationView(w);if(v.purchaseReason||!v.near)return rows;const distance=mapRoute(w.player,sites.bakery)?.length;if(!Number.isInteger(distance)||distance>3)return rows;
 return [{kind:"service",id:"bakery-procurement",name:"蜜芽原料委托",icon:"🫐",distance,status:v.held>=v.quantity?"星莓×2 · +8币":"需星莓×2 · +8币",tab:"place",entry:"bakery-procurement"},...rows.slice(0,matchMedia("(max-width: 600px)").matches?1:2)];
}
function openBakeryProcurement(){if(!W)return false;openPlaceGuide("bakery");const card=$("bakeryDonation");if(card){card.setAttribute("tabindex","-1");card.scrollIntoView({block:"start"});card.focus({preventScroll:true})}return true;}
function bakerySurplusRows(w,rows){
 if(!w?.player||rows.some(r=>r.entry==="bakery-procurement"))return rows;const v=bakerySurplusView(w),distance=mapRoute(w.player,sites.bakery)?.length;if(!v.near||!Number.isInteger(distance)||distance>3)return rows;
 return [{kind:"service",id:"bakery-surplus",name:"富余原料订单",icon:"🍞",distance,status:!v.opened?"可开放":v.record?.batchId?"已额外烘焙":"已开放",tab:"place",entry:"bakery-surplus"},...rows.slice(0,matchMedia("(max-width: 600px)").matches?1:2)];
}
function openBakerySurplus(){if(!W)return false;openPlaceGuide("bakery");const card=$("bakerySurplus");if(card){card.setAttribute("tabindex","-1");card.scrollIntoView({block:"start"});card.focus({preventScroll:true})}return true;}
// The noon-neighbor activity already exists; surface it at its real dock.
function harborBreakRows(w,rows){
 if(!w?.player||!rows.some(r=>r.id==="harbor"&&r.kind==="landmark"))return rows;const v=harborBreakView(w);if(!v.near)return rows;
 const distance=mapRoute(w.player,sites.harbor)?.length;if(!Number.isInteger(distance)||distance>3)return rows;
 const today=Math.floor(w.minute/1440),done=v.history.some(r=>Math.floor(r.at/1440)===today),catchView=harborCatchView(w),catchStatus=catchView.pending?" · 湾鱼实存1":catchView.history.some(r=>r.mealId&&Math.floor(r.mealAt/1440)===today)?" · 湾鱼已食":"",row={kind:"service",id:"harbor-break",name:"月湾邻里午休",icon:"🌊",distance,status:(!v.opened?"可开放":done?"今日已续谈":"已开放")+catchStatus,tab:"place",entry:"harbor-break"};
 return rows[0]?.kind==="service"?[rows[0],row,...rows.slice(1,2)]:[row,...rows.slice(0,2)];
}
function openHarborBreak(){
 if(!W||!harborBreakView(W).near)return false;openPlaceGuide("harbor");const card=$("harborBreakPanel");if(card)focusJourneyElement(card);return true;
}
// The existing town-funded ration plan is discoverable at the actual plaza.
function portableRationRows(w,rows){
 if(!w?.player||!rows.some(r=>r.id==="plaza"&&r.kind==="landmark"))return rows;
 const p=w.patrolReport;if(p?.qualified&&!p.joined&&!p.complete)return rows;
 const v=portableRationView(w),distance=mapRoute(w.player,sites.plaza)?.length;
 if(!v.near||!Number.isInteger(distance)||distance>3)return rows;
 const today=Math.floor(w.minute/1440),meals=v.rows.filter(r=>r.meal?.day===today).length;
 const row={kind:"service",id:"portable-ration",name:"居民随身简餐",icon:"🍱",distance,status:!v.opened?"可开放":meals?"今日已食用 "+meals+" 份":"已开放",tab:"place",entry:"portable-ration"},limit=matchMedia("(max-width: 600px)").matches?2:3;
 return rows.length?[rows[0],row,...rows.slice(1,limit-1)]:[row];
}
function openPortableRation(){
 if(!W||!portableRationView(W).near)return false;openPlaceGuide("plaza");const card=$("portableRationPanel");if(card)focusJourneyElement(card);return true;
}
function openMarketMealGuide(place){
 if(!W||!["bakery","market"].includes(place))return false;openPlaceGuide(place);const card=$("marketMealPanel");if(card)focusJourneyElement(card);return true;
}
function openMarketBreadGuide(place){if(!W||!["bakery","market"].includes(place))return false;openPlaceGuide(place);const card=$("marketBreadPanel");if(card)focusJourneyElement(card);return true;}
function marketMealRows(w,rows){
 if(!w?.player)return rows;const v=marketMealView(w),place=v.near?"bakery":v.nearMarket?"market":null;if(!place)return rows;
 if(!v.parcel&&(place!=="bakery"||v.held<1))return rows;
 const r=v.parcel,status=r?.phase==="shelf"?"等待小邮领取":r?.phase==="transit"?(r.arrivalId?"已到集市 · 待领取":"正在运送"):r?.phase==="eaten"?"已实际用餐":v.eligible?"可捐赠1份":"可了解";
 const row={kind:"service",id:"market-meal-"+place,name:"夕市爱心面包",icon:"🍞",distance:mapRoute(w.player,sites[place])?.length??0,status,entry:"market-meal:"+place},limit=matchMedia("(max-width: 600px)").matches?2:3;
 return rows.length?[rows[0],row,...rows.slice(1,limit-1)]:[row];
}
function marketBreadRows(w,rows){
 if(!w?.player||rows.some(r=>r.entry?.startsWith("market-meal:")))return rows;
 const v=marketMealView(w),place=v.near?"bakery":v.nearMarket?"market":null,bread=marketBreadView(w);if(!place||place==="market"&&!bread.opened)return rows;
 const row={kind:"service",id:"market-bread-"+place,name:"居民面包代售",icon:"🍞",distance:mapRoute(w.player,sites[place])?.length??0,status:bread.opened?"查看真实代售":"免费开放",entry:"market-bread:"+place},limit=matchMedia("(max-width: 600px)").matches?2:3;
 return rows.length?[rows[0],row,...rows.slice(1,limit-1)]:[row];
}
function islandChartRows(w,rows){
 if(!w?.player)return rows;
 const v=islandChartView(w),p=v.points.find(p=>p.near&&!p.record);
 if(p){const row={kind:"service",id:"island-chart-"+p.id,name:p.name,icon:"◈",distance:0,status:"实地记录海图 "+v.count+"/2",entry:"island-chart:"+p.id};return [row,...rows]}
 if(v.count&&w.player.y>=42&&!v.board){const next=v.points.find(p=>!p.record),target=next||sites.library,path=next?mapRoute(w.player,target):mapLegalRadiusRoute(w.player,target,3);if(path?.length){const row={kind:"service",id:"island-chart-next",name:next?next.name:"月影图书馆",icon:"📜",distance:path.length,status:next?"前往下一望台 · "+v.count+"/2":"两处完成 · 返馆提交",entry:"island-chart:next"};return [...rows.slice(0,1),row,...rows.slice(1)]}}
 if(v.nearLibrary&&(v.count||v.board)){const row={kind:"service",id:"island-chart-library",name:"星潮海图",icon:"📜",distance:mapRoute(w.player,sites.library)?.length??0,status:v.board?"查看匿名海图":v.count===2?"可匿名提交":"实测 "+v.count+"/2",entry:"island-chart:library"};return v.canSubmit?[row,...rows]:[...rows.slice(0,1),row,...rows.slice(1)]}
 return rows;
}
function runIslandChart(id){
 if(!W||nearbyLocked()||$("quickDialog").open)return false;
 const v=islandChartView(W);if(id==="library"&&v.nearLibrary)return openAdventurePanel({chart:true});
 if(id==="next"){const next=v.points.find(p=>!p.record),path=next?mapRoute(W.player,next):mapLegalRadiusRoute(W.player,sites.library,3);if(!path?.length)return false;setView("follow");const {x,y}=path.at(-1);return act("move",{x,y})}
 const p=v.points.find(p=>p.id===id);if(!p||p.record||!p.near)return false;
 return act("islandChartObserve",{id,minute:W.minute});
}
// Route to the recipient's current real location, never to the historical
// report location. Revalidate the evidence and legal path at the actual click.
function islandChartRelayDestination(w,eventId){
 if(!w?.player||!Number.isSafeInteger(eventId))return null;
 const relay=islandChartRelays(w).find(r=>r.eventId===eventId),n=relay&&w.npcs.find(n=>n.id===relay.listenerId);
 if(!n||islandChartHeard(w,n)?.eventId!==eventId)return null;
 const path=mapLegalRadiusRoute(w.player,n,3);
 return path===null?null:{eventId,id:n.id,name:n.name,path};
}
function islandChartRelayDestinations(w,v=islandChartView(w)){
 return v.relays.map(r=>islandChartRelayDestination(w,r.eventId)).filter(Boolean).sort((a,b)=>a.path.length-b.path.length||a.eventId-b.eventId);
}
async function runIslandChartRelayDestination(eventId,c={epoch:worldEpoch,mode:worldMode}){
 if(c.epoch!==worldEpoch||c.mode!==worldMode||nearbyLocked()||keyPosition||$("quickDialog").open)return false;
 const target=islandChartRelayDestination(W,eventId);if(!target)return false;
 closeAdventurePanel({focus:true});closeGameDrawer({focus:false});setView("follow");
 if(target.path.length){const {x,y}=target.path.at(-1);return act("move",{x,y})}
 return openQuickResident(target.id);
}
function islandChartRelaySummary(w,v=islandChartView(w)){
 const name=id=>w.npcs.find(n=>n.id===id)?.name||"居民";
 return v.relays.length?esc(v.relays.map(r=>name(r.speakerId)+" → "+name(r.listenerId)).join("、")):"暂无";
}
function islandChartHTML(w){
 const v=islandChartView(w);if(!v.count&&!v.board)return "";
 return '<section class="quest story-card" id="islandChartPanel"><h3>📜 星潮群岛实地海图 · '+v.count+'/2</h3><small>两处岸边实测，返回图书馆后可匿名入藏。居民需实际研读半小时，不会自动知道。</small><div class="actions">'+v.points.map(p=>'<button type="button" data-island-chart-go="'+p.id+'" '+(busy||playerTraveling()?"disabled":"")+'>'+(p.record?"✓ ":"前往 ")+esc(p.name)+'</button>').join("")+'</div>'+(v.board?'<p>'+esc(islandChartBoardText(v.board))+'</p><p>已实际研读：'+(v.readers.length?esc(v.readers.map(r=>r.name).join("、")):"尚无人研读")+'</p><p data-island-chart-relays>邻里转述：'+islandChartRelaySummary(w,v)+'（听说并非亲历）</p><div class="actions">'+islandChartRelayDestinations(w,v).map(r=>'<button type="button" data-island-chart-relay-go="'+r.eventId+'" '+(busy||playerTraveling()||heldKeys.size?"disabled":"")+'>'+esc(r.path.length?"找"+r.name+" · "+r.path.length+"格":"询问"+r.name)+'</button>').join("")+'</div>':'<button data-island-chart-submit type="button" '+(!v.canSubmit||busy||playerTraveling()?"disabled":"")+'>匿名提交海图</button>')+'</section>';
}
function currentNearbyInteraction(){if(!gameShellActive())return nearbyInteractionView(W);let rows=bakerySurplusRows(W,bakeryProcurementRows(W,withPantrySceneStatus(W,nearbyGameInteractionView(W))));if(typeof adventureWorkshopRows==="function")rows=adventureWorkshopRows(W,rows);if(typeof ruinsSurveyRows==="function")rows=ruinsSurveyRows(W,rows);if(typeof lanternStationRows==="function")rows=lanternStationRows(W,rows);if(typeof adventureMarketRows==="function")rows=adventureMarketRows(W,rows);if(typeof adventureRestRows==="function")rows=adventureRestRows(W,rows);if(typeof adventureCampRows==="function")rows=adventureCampRows(W,rows);rows=islandChartRows(W,rows);if(typeof adventureMealRows==="function")rows=adventureMealRows(W,rows);rows=portableRationRows(W,harborBreakRows(W,marketBreadRows(W,marketMealRows(W,rows))));return patrolReportRows(W,typeof adventureBreadRows==="function"?adventureBreadRows(W,rows,trackedQuest==="adventure"):rows)}
// In-world farming uses the same validated plot-specific server actions as
// the full farm handbook. This view contains no automatic action or spend.
function gameFarmModel(w,id){
 if(!w?.player||!Object.hasOwn(FARM_PLOTS,id))return null;
 const p=w.player,plot=FARM_PLOTS[id];
 if(Math.abs(p.x-plot.x)+Math.abs(p.y-plot.y)>3||(mapRoute(p,plot)?.length??Infinity)>3)return null;
 const c=cropView(w,id),coins=p.coins,actions=[],add=(op,item,text,detail,enabled)=>actions.push({op,item,text,detail,enabled});
 if(!farmPlotUnlocked(w,id)){
  add("expand",null,"开垦 · "+plot.cost+" 星币","永久开放第二块田",coins>=plot.cost);
  return {plot:id,title:plot.name,phase:"locked",status:"尚未开垦",coins,actions};
 }
 if(c.stage==="empty"){
  for(const [item,spec] of Object.entries(CROPS)){
   const unlocked=cropUnlocked(w,item),affordable=coins>=spec.seedCost;
   add("plant",item,ITEMS[item].icon+" 播种"+ITEMS[item].name+" · "+spec.seedCost+"币",!unlocked?"需解锁育种":!affordable?"星币不足":spec.growMinutes+"分 · 收获"+spec.yield,unlocked&&affordable);
  }
  return {plot:id,title:plot.name,phase:"empty",status:"空地 · 选择一种种子",coins,actions};
 }
 const item=c.kind,spec=CROPS[item],name=ITEMS[item].name,held=p.inventory?.[item]||0;
 if(c.stage==="ready"){
  const capacity=held+spec.yield<=ITEMS[item].max;
  add("harvest",item,"收获 "+name+" ×"+spec.yield,capacity?"放入自己的背包":"背包容量不足",capacity);
  return {plot:id,title:plot.name,phase:"ready",status:name+" 已成熟 · "+held+"/"+ITEMS[item].max+" 背包",coins,actions};
 }
 if(c.canWater)add("water",item,"💧 浇水 "+name,"免费 · 提前30分钟",true);
 return {plot:id,title:plot.name,phase:"growing",status:name+" · "+FARM_ART_LABELS[farmArtPhase(c)]+" · 剩"+c.remaining+"分"+(c.watered||c.rainWatered?" · 已浇水":""),coins,actions};
}
function gameFarmContextMatches(c,epoch,mode){return !!c&&c.epoch===epoch&&c.mode===mode}
function gameFarmActionAllowed(v,op,item){return !!v?.actions.some(a=>a.op===op&&a.item===item&&a.enabled)}
function closeGameFarm({focus=false}={}){
 const host=$("gameFarmPanel");const had=!!gameFarmContext;gameFarmContext=null;
 if(host){host.hidden=true;host.renderedHTML=null;host.querySelector(".game-farm-body").replaceChildren();}
 document.body.classList.remove("game-farm-open");
 if(had&&focus&&gameShellActive())canvas.focus({preventScroll:true});
}
function gameFarmBlocked(){return document.hidden||!gameShellActive()||mapView!=="follow"||!!gameDrawer||playerTraveling()||heldKeys.size>0||!!keyPosition||$("newDialog").open||$("quickDialog").open}
function openGameFarm(id){
 if(!gameShellActive()||nearbyLocked()||gameFarmPending||$("newDialog").open||$("quickDialog").open||!gameFarmModel(W,id))return false;
 closeGameFarm();if(typeof closeGameFish==="function")closeGameFish();if(typeof closeGameCook==="function")closeGameCook();closeGameDrawer();if(mapView!=="follow")setView("follow");
 gameFarmContext={plot:id,epoch:worldEpoch,mode:worldMode};updateGameFarmHUD();
 const host=$("gameFarmPanel");if(host.hidden)return false;
 $("gameFarmClose").focus({preventScroll:true});return true;
}
async function runGameFarmAction(c,op,item){
 if(c!==gameFarmContext||!gameFarmContextMatches(c,worldEpoch,worldMode)||gameFarmBlocked()||busy||gameFarmPending)return false;
 if(!gameFarmActionAllowed(gameFarmModel(W,c.plot),op,item))return false;
 gameFarmPending=c;updateGameFarmHUD();
 try{
  const data={operation:op,plot:c.plot,...(item?{item}:{})};
  const ok=await act("farm",data);
  if(ok&&gameFarmContextMatches(c,worldEpoch,worldMode)){
   gameFarmFX={plot:c.plot,epoch:c.epoch,mode:c.mode,op,at:performance.now()};
   return true;
  }
  return false;
 }finally{if(gameFarmPending===c)gameFarmPending=null;updateGameFarmHUD();}
}
function updateGameFarmHUD(){
 const host=$("gameFarmPanel");if(!host||!gameFarmContext)return;
 const c=gameFarmContext;
 if(!gameFarmContextMatches(c,worldEpoch,worldMode)||gameFarmBlocked()){closeGameFarm();return}
 const v=gameFarmModel(W,c.plot);if(!v){closeGameFarm();return}
 const locked=busy||!!gameFarmPending,body=host.querySelector(".game-farm-body");
 host.hidden=false;document.body.classList.add("game-farm-open");
 if($("gameFarmTitle").textContent!==v.title)$("gameFarmTitle").textContent=v.title;
 const status=v.status+" · "+v.coins+" 星币";
 if($("gameFarmStatus").textContent!==status)$("gameFarmStatus").textContent=status;
 // A button is itself an explicit priced choice, never a default purchase.
 const markup=(v.actions.length?'<div class="game-farm-actions '+(v.phase==="empty"?"seed-choices":"")+'">'+v.actions.map(a=>'<button type="button" data-field-op="'+esc(a.op)+'" data-field-item="'+esc(a.item||"")+'" '+(!a.enabled||locked?"disabled":"")+'><b>'+esc(a.text)+'</b><small>'+esc(a.detail)+'</small></button>').join("")+'</div>':'<small class="game-farm-wait">等待小镇时钟生长，可离开继续探索。</small>');
 if(host.renderedHTML!==markup){
  const active=document.activeElement,focusOp=body.contains(active)?active.dataset.fieldOp:null,focusItem=active?.dataset?.fieldItem;
  host.renderedHTML=markup;body.innerHTML=markup;
  body.querySelectorAll("[data-field-op]").forEach(b=>b.onclick=()=>runGameFarmAction(c,b.dataset.fieldOp,b.dataset.fieldItem||null));
  if(focusOp){const next=[...body.querySelectorAll("button")].find(b=>b.dataset.fieldOp===focusOp&&b.dataset.fieldItem===focusItem&&!b.disabled);(next||$("gameFarmClose")).focus({preventScroll:true});}
 }
 $("gameFarmMore").disabled=locked;
 $("gameFarmMore").onclick=()=>{if(c!==gameFarmContext||!gameFarmContextMatches(c,worldEpoch,worldMode)||gameFarmBlocked()||busy||gameFarmPending)return;const id=c.plot;closeGameFarm();farmPlot=id;setTab("farm");focusJourneyElement($("content").querySelector(".farm-card"));};
}
function gameFarmEffectRects(op,elapsed,still=false){
 if(!Number.isFinite(elapsed)||elapsed<0||elapsed>=950)return [];
 const t=still?0:Math.floor(elapsed/100),alpha=still?.9:Math.max(.15,1-elapsed/950),color=op==="water"?"#a9ecf6":op==="plant"?"#e3c48c":"#ffeb9b";
 return [[7,10],[16,7],[23,14]].map(([x,y],i)=>({x:x+(still?0:(i-1)*Math.min(3,t)),y:y-(still?0:Math.min(5,t)),w:i===1?4:3,h:op==="water"?4:2,color,alpha}));
}
function drawGameFarmEffect(id,x,y){
 const fx=gameFarmFX;if(!fx||!gameFarmContextMatches(fx,worldEpoch,worldMode)||fx.plot!==id)return;
 const elapsed=performance.now()-fx.at;if(elapsed>=950){gameFarmFX=null;return}
 ctx.save();for(const r of gameFarmEffectRects(fx.op,elapsed,reducedMotion.matches)){ctx.globalAlpha=r.alpha;rect(ctx,x+r.x,y+r.y,r.w,r.h,r.color)}ctx.restore();
}
// Only the actual nearby fishing spot can offer a new line. The existing
// fish HUD owns waiting, travel, reeling and release once a cast succeeds.
function gameFishCastModel(w,id){
 if(!w?.player||!Object.hasOwn(FISHING,id)||(mapRoute(w.player,FISHING[id])?.length??Infinity)>3)return null;
 const f=fishingView(w);if(f.stage!=="idle")return null;
 const choices=[];
 for(const o of fishOfferView(w,id)){
  const item=ITEMS[o.id],full=(w.player.inventory?.[o.id]||0)>=item.max,ok=o.available&&!full,detail=full?"背包已满":!o.available?o.hint+" · 当前未开放":o.minutes+" 游戏分钟 · 免费";
  choices.push({item:o.id,bait:null,text:item.icon+" 抛竿 "+item.name,detail,enabled:ok});
  if(o.baitMinutes!==null)choices.push({item:o.id,bait:"starberry",text:"🫐 抛竿 "+item.name+" · 星莓×1",detail:full?"背包已满":!o.available?o.hint+" · 当前未开放":o.baitHeld<1?"没有星莓鱼饵":o.baitMinutes+" 游戏分钟 · 余"+o.baitHeld+"颗",enabled:ok&&o.baitHeld>0});
 }
 return {spot:id,title:FISHING[id].name,status:"请选择鱼种 · 鱼竿免费 · 不会自动抛竿",choices};
}
function gameFishCastAllowed(v,item,bait){return !!v?.choices.some(a=>a.item===item&&a.bait===bait&&a.enabled)}
function closeGameFish({focus=false}={}){
 const host=$("gameFishPanel"),had=!!gameFishContext;gameFishContext=null;
 if(host){host.hidden=true;host.renderedHTML=null;host.querySelector(".game-fish-body").replaceChildren()}
 document.body.classList.remove("game-fish-open");if(had&&focus&&gameShellActive())canvas.focus({preventScroll:true});
}
function openGameFish(id){
 if(!gameShellActive()||nearbyLocked()||gameFishPending||$("newDialog").open||$("quickDialog").open||!Object.hasOwn(FISHING,id)||(mapRoute(W.player,FISHING[id])?.length??Infinity)>3)return false;
 closeGameFarm();closeGameFish();closeGameCook();closeGameDrawer();if(mapView!=="follow")setView("follow");
 if(fishingView(W).stage!=="idle"){updateFishingHUD();const b=$("fishingHUDGo");(b.disabled?$("fishingHUDOpen"):b).focus({preventScroll:true});return true}
 if(!gameFishCastModel(W,id))return false;
 gameFishContext={spot:id,epoch:worldEpoch,mode:worldMode};updateGameFishHUD();
 if($("gameFishPanel").hidden)return false;$("gameFishClose").focus({preventScroll:true});return true;
}
async function runGameFishCast(c,item,bait){
 if(c!==gameFishContext||!gameFarmContextMatches(c,worldEpoch,worldMode)||gameFarmBlocked()||busy||gameFishPending||!gameFishCastAllowed(gameFishCastModel(W,c.spot),item,bait))return false;
 gameFishPending=c;updateGameFishHUD();
 try{
  const ok=await act("fish",{operation:"cast",spot:c.spot,item,...(bait?{bait}:{})});
  if(ok&&gameFarmContextMatches(c,worldEpoch,worldMode)){if(gameFishContext===c)closeGameFish();if(gameShellActive()&&!gameDrawer&&!$("quickDialog").open&&!$("newDialog").open)canvas.focus({preventScroll:true});return true}
  return false;
 }finally{if(gameFishPending===c)gameFishPending=null;updateGameFishHUD()}
}
function updateGameFishHUD(){
 const host=$("gameFishPanel"),c=gameFishContext;if(!host||!c)return;
 if(!gameFarmContextMatches(c,worldEpoch,worldMode)||gameFarmBlocked()){closeGameFish();return}
 const v=gameFishCastModel(W,c.spot);if(!v){closeGameFish();return}
 const locked=busy||!!gameFishPending,body=host.querySelector(".game-fish-body");
 host.hidden=false;document.body.classList.add("game-fish-open");
 $("gameFishTitle").textContent=v.title;$("gameFishStatus").textContent=v.status;
 const markup='<div class="game-farm-actions seed-choices">'+v.choices.map(a=>'<button type="button" data-fish-cast-item="'+esc(a.item)+'" data-fish-cast-bait="'+esc(a.bait||"")+'" '+(!a.enabled||locked?"disabled":"")+'><b>'+esc(a.text)+'</b><small>'+esc(a.detail)+'</small></button>').join("")+'</div>';
 if(host.renderedHTML!==markup){const prior=document.activeElement,focusItem=body.contains(prior)?prior.dataset.fishCastItem:null,focusBait=prior?.dataset?.fishCastBait;host.renderedHTML=markup;body.innerHTML=markup;body.querySelectorAll("[data-fish-cast-item]").forEach(b=>b.onclick=()=>runGameFishCast(c,b.dataset.fishCastItem,b.dataset.fishCastBait||null));if(focusItem){const next=[...body.querySelectorAll("button")].find(b=>b.dataset.fishCastItem===focusItem&&b.dataset.fishCastBait===focusBait&&!b.disabled);(next||$("gameFishClose")).focus({preventScroll:true})}}
 $("gameFishMore").disabled=locked;$("gameFishMore").onclick=()=>{if(c!==gameFishContext||!gameFarmContextMatches(c,worldEpoch,worldMode)||gameFarmBlocked()||busy||gameFishPending)return;closeGameFish();setTab("fish");focusJourneyElement($("fishSpot-"+c.spot))};
}
// Café cooking is a location-bound choice over the existing recipes, not
// a second inventory or new economy. Every serving is explicitly selected.
function gameCookModel(w,place="cafe"){
 if(place!=="cafe"||!w?.player||(mapRoute(w.player,MAP_CONFIG.places.cafe)?.length??Infinity)>3)return null;
 const bag=w.player.inventory||{},choices=Object.values(RECIPES).filter(r=>r.place===place).map(r=>{
  const state=recipeStatus(bag,r),item=ITEMS[r.output],enabled=!state.missing.length&&!state.full,ingredients=Object.entries(r.inputs).map(([id,needed])=>({id,name:ITEMS[id].name,have:bag[id]||0,needed}));
  return {recipe:r.output,text:item.icon+" 熬制 "+item.name+" ×"+r.quantity,ingredients,held:bag[r.output]||0,gain:TRAVELER_MEALS[r.output],playerHeal:ADVENTURE_MEAL_HP[r.output],enabled,detail:state.full?"成品背包已满":state.missing.length?"缺少原料":"原料齐全 · 免费"};
 });
 choices.sort((a,b)=>Number(b.enabled)-Number(a.enabled));
 const pantry=cafePantryView(w),r=pantry.record,recipient=r?.npcId&&w.npcs?.find(n=>n.id===r.npcId);
 const pantryChoices=pantry.entries.filter(e=>e.held>0).map(e=>({id:e.id,name:ITEMS[e.id].name,icon:ITEMS[e.id].icon,held:e.held,gain:e.gain,eligible:e.eligible}));
 return {title:MAP_CONFIG.places.cafe.name,ready:choices.filter(a=>a.enabled).length,choices,pantry:{day:pantry.day,choices:pantryChoices,reason:pantry.reason,status:r?.mealEventId&&recipient?recipient.name+" 已实际取用 "+ITEMS[r.itemId].name:pantry.stock?"等待居民取用 "+ITEMS[r.itemId].name:pantry.reason||"餐架空置"}};
}
function gameCookAllowed(v,id){return !!v?.choices.some(a=>a.recipe===id&&a.enabled)}
function gamePantryAllowed(v,id,day){return !!v?.pantry&&v.pantry.day===day&&v.pantry.choices.some(a=>a.id===id&&a.eligible)}
function closeGameCook({focus=false}={}){
 const host=$("gameCookPanel"),had=!!gameCookContext;gameCookContext=null;
 if(host){host.hidden=true;host.renderedHTML=null;host.querySelector(".game-cook-body").replaceChildren()}
 document.body.classList.remove("game-cook-open");if(had&&focus&&gameShellActive())canvas.focus({preventScroll:true});
}
function openGameCook(place="cafe"){
 if(!gameShellActive()||nearbyLocked()||gameCookPending||$("newDialog").open||$("quickDialog").open||!gameCookModel(W,place))return false;
 closeGameFarm();closeGameFish();closeGameCook();closeGameDrawer();if(mapView!=="follow")setView("follow");
 gameCookContext={place,epoch:worldEpoch,mode:worldMode};updateGameCookHUD();
 if($("gameCookPanel").hidden)return false;$("gameCookClose").focus({preventScroll:true});return true;
}
async function runGameCook(c,id){
 if(c!==gameCookContext||!gameFarmContextMatches(c,worldEpoch,worldMode)||gameFarmBlocked()||busy||gameCookPending||!gameCookAllowed(gameCookModel(W,c.place),id))return false;
 gameCookPending=c;updateGameCookHUD();
 try{return await act("economy",{operation:"craft",recipe:id})}finally{if(gameCookPending===c)gameCookPending=null;updateGameCookHUD()}
}
async function runGamePantry(c,id,day){
 if(c!==gameCookContext||!gameFarmContextMatches(c,worldEpoch,worldMode)||gameFarmBlocked()||busy||gameCookPending||!gamePantryAllowed(gameCookModel(W,c.place),id,day))return false;
 gameCookPending=c;updateGameCookHUD();
 try{return await act("cafePantryDonate",{day,quantity:1,item:id})}finally{if(gameCookPending===c)gameCookPending=null;updateGameCookHUD()}
}
function updateGameCookHUD(){
 const host=$("gameCookPanel"),c=gameCookContext;if(!host||!c)return;
 if(!gameFarmContextMatches(c,worldEpoch,worldMode)||gameFarmBlocked()){closeGameCook();return}
 const v=gameCookModel(W,c.place);if(!v){closeGameCook();return}
 const locked=busy||!!gameCookPending,body=host.querySelector(".game-cook-body");host.hidden=false;document.body.classList.add("game-cook-open");
 $("gameCookTitle").textContent=v.title;$("gameCookStatus").textContent="可制作 "+v.ready+" 道 · 仅消耗原料，不另收星币";
 const pantry=v.pantry,pantryMarkup='<section class="game-cook-pantry" aria-label="爱心餐架"><small><b>♡ 爱心餐架</b> · '+esc(pantry.status)+'</small>'+(!pantry.reason&&pantry.choices.length?'<div class="game-farm-actions seed-choices">'+pantry.choices.map(a=>'<button type="button" data-cook-pantry="'+esc(a.id)+'" data-pantry-day="'+pantry.day+'" '+(!a.eligible||locked?"disabled":"")+'><b>'+esc(a.icon+" 存放"+a.name+" ×1")+'</b><small>背包 '+a.held+' · 饱腹+'+a.gain+'</small></button>').join("")+'</div><small>居民实际到店才会取用，每镇每天最多一份。</small>':'')+'</section>';
 const markup=pantryMarkup+'<div class="game-farm-actions seed-choices">'+v.choices.map(a=>'<button type="button" data-cook-recipe="'+esc(a.recipe)+'" '+(!a.enabled||locked?"disabled":"")+'><b>'+esc(a.text)+'</b><small>'+a.ingredients.map(i=>esc(i.name)+" "+i.have+"/"+i.needed).join(" · ")+'</small><small>'+esc(a.detail)+" · 成品 "+a.held+(a.gain?" · 居民饱腹+"+a.gain:"")+(a.playerHeal?" · 野外 HP+"+a.playerHeal:"")+'</small></button>').join("")+'</div>';
 if(host.renderedHTML!==markup){const prior=document.activeElement,focusRecipe=body.contains(prior)?prior.dataset.cookRecipe:null,focusPantry=body.contains(prior)?prior.dataset.cookPantry:null;host.renderedHTML=markup;body.innerHTML=markup;body.querySelectorAll("[data-cook-recipe]").forEach(b=>b.onclick=()=>runGameCook(c,b.dataset.cookRecipe));body.querySelectorAll("[data-cook-pantry]").forEach(b=>b.onclick=()=>runGamePantry(c,b.dataset.cookPantry,Number(b.dataset.pantryDay)));if(focusRecipe||focusPantry){const next=[...body.querySelectorAll("button")].find(b=>!b.disabled&&(focusRecipe?b.dataset.cookRecipe===focusRecipe:b.dataset.cookPantry===focusPantry));(next||$("gameCookClose")).focus({preventScroll:true})}}
 $("gameCookMore").disabled=locked;$("gameCookMore").onclick=()=>{if(c!==gameCookContext||!gameFarmContextMatches(c,worldEpoch,worldMode)||gameFarmBlocked()||busy||gameCookPending)return;closeGameCook();setTab("bag");focusJourneyElement($("content").querySelector('[data-recipe-card="riverSoup"]'))};
}
function openNearbyLandmark(id,kind="landmark"){
 const row=(typeof currentNearbyInteraction==="function"?currentNearbyInteraction():nearbyInteractionView(W)).find(r=>r.id===id&&r.kind===kind);
 if(nearbyLocked()||$("newDialog").open||$("quickDialog").open||!row)return false;
 if(kind==="service"){if(row.entry?.startsWith("island-chart:"))return runIslandChart(row.entry.slice("island-chart:".length));if(row.entry==="bay-shelter"){openPlaceGuide("bayShelter");return true;}if(gameShellActive()&&row.entry?.startsWith("market-bread:"))return openMarketBreadGuide(row.entry.slice("market-bread:".length));if(gameShellActive()&&row.entry?.startsWith("market-meal:")){return openMarketMealGuide(row.entry.slice("market-meal:".length));}if(gameShellActive()&&row.entry==="bakery-procurement")return openBakeryProcurement();if(gameShellActive()&&row.entry==="bakery-surplus")return openBakerySurplus();if(gameShellActive()&&row.entry==="harbor-break")return openHarborBreak();if(gameShellActive()&&row.entry==="portable-ration")return openPortableRation();if(gameShellActive()&&row.entry==="patrol-report")return runPatrolReport();if(gameShellActive()&&row.entry==="adventure:camp")return openAdventurePanel({camp:true});if(gameShellActive()&&row.entry==="adventure:station")return openLanternStation();if(gameShellActive()&&row.entry?.startsWith("adventure:ruins-next:"))return typeof runRuinsSurveyGuide==="function"&&runRuinsSurveyGuide(row.entry.slice("adventure:ruins-next:".length));if(gameShellActive()&&row.entry?.startsWith("adventure:ruins:"))return typeof runNearbyRuinsSurvey==="function"&&runNearbyRuinsSurvey(row.entry.slice("adventure:ruins:".length));if(gameShellActive()&&row.entry==="adventure:buy-bread")return typeof runNearbyAdventureBread==="function"&&runNearbyAdventureBread();if(gameShellActive()&&row.entry?.startsWith("adventure:meal:"))return typeof runNearbyAdventureMeal==="function"&&runNearbyAdventureMeal(row.entry.slice("adventure:meal:".length));if(gameShellActive()&&row.entry==="adventure:rest")return typeof runNearbyAdventureRest==="function"&&runNearbyAdventureRest();if(gameShellActive()&&row.entry==="adventure:workshop")return typeof openAdventurePanel==="function"&&openAdventurePanel({workshop:true});if(gameShellActive()&&row.entry==="adventure:samples")return typeof openAdventurePanel==="function"&&openAdventurePanel({workshop:true,sample:true});if(gameShellActive()&&row.entry==="adventure:market")return typeof openAdventurePanel==="function"&&openAdventurePanel({market:true});if(gameShellActive()&&row.entry?.startsWith("farm:")&&openGameFarm(row.entry.slice(5)))return true;return openJourneyEntry(row)}
 if(kind==="landmark")openPlaceGuide(id);
 else if(kind==="gather"){setTab("house");$("gatherNode-"+id)?.scrollIntoView({block:"nearest"})}
 else if(kind==="bench"){setTab("explore");$("restBench-"+id)?.scrollIntoView({block:"nearest"})}
 else return false;
 return true;
}
function updateNearbyLandmarkHUD(){
 const bar=$("nearbyLandmarkBar"),host=$("nearbyLandmarkChips");if(!bar||!host)return;
 const rows=currentNearbyInteraction(),locked=nearbyLocked(),landmark=rows[0]?.kind==="landmark",service=rows[0]?.kind==="service";
 bar.hidden=mapView==="resident"||!rows.length;
 $("nearbyLandmarkTitle").textContent=service?"附近玩法":landmark?"附近地标":"附近互动";
 bar.setAttribute("aria-label",service?"附近玩法快捷交互":landmark?"附近地标快捷交互":"附近对象快捷交互");
 const markup=bar.hidden?"":rows.map((r,i)=>{const label=r.kind==="service"?"玩法":r.kind==="landmark"?"地标":r.kind==="bench"?"长椅":"采集点",status=r.kind==="landmark"?r.stamped?"✓ 已盖章":"未盖章":r.status;return '<button type="button" class="'+(r.kind==="service"?"nearby-service":"")+'" data-nearby-landmark="'+esc(r.id)+'" data-nearby-kind="'+r.kind+'" '+(locked?"disabled":"")+' aria-label="查看附近'+label+' '+esc(r.name)+'">'+esc(r.icon)+' '+esc(r.name)+(r.kind==="gather"?"采集点":"")+' <span>'+r.distance+'格'+(i===0?" · F":"")+' · '+esc(status)+'</span></button>'}).join("");
 if(host.renderedHTML!==markup){host.renderedHTML=markup;host.innerHTML=markup;host.querySelectorAll("[data-nearby-landmark]").forEach(b=>b.onclick=()=>openNearbyLandmark(b.dataset.nearbyLandmark,b.dataset.nearbyKind))}
}
// A visible food cue is useful only when this traveler actually carries a meal
// and the resident is hungry, stationary, and has not already received aid.
function gameMealCue(w,n){
 if(!w?.player||!n||!mapPassable(n.x,n.y)||!residentHungry(n))return null;
 const choices=Object.keys(TRAVELER_MEALS).map(id=>shareMealView(w,n,id)).filter(v=>v.held>0&&!v.served&&v.stationary);
 if(!choices.length)return null;
 const primary=choices.find(v=>v.item==="riverSoup")||choices[0],ready=primary.eligible&&postcardNear(w,n),sale=mealPurchaseView(w,n);
 return {id:n.id,meal:primary.item,name:ITEMS[primary.item].name,satiety:primary.satiety,gain:primary.gain,ready,detail:sale.saleEligible?"🍲 暖汤收购 +8币":ready?"🍲 可分享"+ITEMS[primary.item].name:"🍲 饥饿"};
}
function updateNearbyHUD(){
 updateFriendshipHUD();updateHobbySignal();updateNearbyTravelerHUD();updateNearbyLandmarkHUD();updateGameFarmHUD();updateGameFishHUD();updateGameCookHUD();if(typeof updateAdventureHUD==="function")updateAdventureHUD();
 const host=$("nearbyChips");if(!host)return;
 const candidates=nearbyResidentView(W),locked=nearbyLocked();
 const greetings=!locked&&W&&mapView!=="resident"?travelerGreetingHistory(W).filter(r=>candidates.some(n=>n.id===r.npcId)).map(r=>travelerGreetingAnswerView(W,r.npcId)):[];
 const greetingMarkup=greetings.map(g=>{const name=W.npcs.find(n=>n.id===g.npcId).name,labels={answered:"✓ 已回应",expired:"问候已过时",unknown:"原问候记录不可核验",far:"走近2格可回应",busy:"居民正在忙"};
  return '<span class="pill" role="status">👋 '+esc(name)+'：'+esc(g.line)+'</span>'+(g.eligible?'<button type="button" data-greeting-answer="'+esc(g.npcId)+'" data-greeting-event="'+g.eventId+'">👋 回应 '+esc(name)+'</button>':'<span class="pill">'+esc(labels[g.status]||"")+'</span>');
 }).join("");
 const markup=!W?"正在同步…":mapView==="resident"?"观察模式 · 切换跟随或全图后交互":!candidates.length?"3个可通行格内暂无居民，沿道路走近后即可交谈。":candidates.map((n,i)=>{const training=gameShellActive()&&typeof adventureTrainerCue==="function"?adventureTrainerCue(W,n.id):null,food=!locked&&gameShellActive()&&gameMealCue(W,W.npcs.find(a=>a.id===n.id)),h=!locked&&!food?.ready&&quickHobbyOpportunity(W,n.id),cue=training?.near?training.detail:food?.ready?food.detail:h?(h.kind==="exchange"?"✧ 可聊爱好":"✧ 可建议休闲"):"";return '<button type="button" data-quick-npc="'+esc(n.id)+'" '+(locked?"disabled":"")+' aria-label="快捷交谈 '+esc(n.name)+'"'+(cue?' aria-description="'+esc(cue)+'" title="'+esc(cue)+'"':'')+'>'+esc(n.name)+' <span>'+n.distance+'格'+(i===0?" · E":"")+'</span>'+(cue?' <span class="pill">'+esc(cue)+'</span>':"")+'</button>'}).join("")+greetingMarkup;
 if(host.renderedHTML!==markup){host.renderedHTML=markup;host.innerHTML=markup;host.querySelectorAll("[data-quick-npc]").forEach(b=>b.onclick=()=>openQuickResident(b.dataset.quickNpc));host.querySelectorAll("[data-greeting-answer]").forEach(b=>b.onclick=()=>{const npc=b.dataset.greetingAnswer,eventId=Number(b.dataset.greetingEvent);if(!nearbyLocked()&&mapView!=="resident"&&travelerGreetingAnswerView(W,npc)?.eligible)act("travelerGreetingAnswer",{npc,eventId})})}
 if($("quickDialog").open)renderQuickResident();
}
function quickSessionCurrent(s){return !!s&&s.epoch===worldEpoch&&s.mode===worldMode&&s.npc===quickNPC}
function quickPatrolRelayFor(w,id){
 if(!w?.patrolReport||typeof id!=="string")return null;
 const n=w.npcs.find(n=>n.id===id);
 // Only the server-validated current public board relay is a shortcut.
 // The full historical proof and authorization remain server-side.
 return n?(w.patrolReport.relays||[]).find(r=>r.listenerId===id&&n.memory?.some(m=>m.eventId===r.eventId&&m.patrolNoticeShare?.listenerId===id&&m.patrolNoticeShare?.reportId===r.reportId&&m.patrolNoticeShare?.readId===r.readId))||null:null;
}
function quickIslandChartFor(w,id){
 if(!w?.islandChartBoardRecord||typeof id!=="string")return null;
 const n=w.npcs.find(n=>n.id===id),board=islandChartBoard(w);if(!n||!board)return null;
 const heard=islandChartHeard(w,n),read=n.memory?.find(m=>islandChartReadProof(w,n,m,board));
 return read?{kind:"read",eventId:read.eventId,question:"你亲自研读过星潮群岛海图吗？"}:heard?{kind:"heard",eventId:heard.eventId,question:"你听谁说过星潮群岛海图？"}:null;
}
function quickFreeQuestion(q){return freeRuleChatIntent(String(q??"").replace(/[\u0000-\u001f]/g," ").trim().slice(0,400))}
// Make the current draft's cost clear before any request is sent.
function quickChatModeText(chatMode,configured,q){
 if(chatMode!=="ai")return "免费规则对话 · 不调用模型";
 if(!String(q??"").trim())return configured?"真实大模型 · 普通聊天消耗额度，事实问答（问路、需求回顾等）免费":"真实大模型暂不可用 · 问路、需求回顾、见闻等事实问答仍免费";
 if(quickFreeQuestion(q))return configured?"真实大模型 · 本条事实问答免费":"真实大模型暂不可用 · 本条事实问答免费";
 return configured?"真实大模型 · 普通聊天可能消耗1次额度":"真实大模型暂不可用 · 本条普通聊天暂不能发送";
}
function updateQuickModeText(candidate,configured){
 const label=quickChatModeText(mode,configured,$("quickInput").value)+(candidate?" · 实际距离 "+candidate.distance+" 个可通行格":" · 超出3个可通行格，关闭后再靠近；未发送草稿暂存");
 if($("quickMode").textContent!==label)$("quickMode").textContent=label;
}
function fillQuickIslandChart(){
 const s=quickSession,input=$("quickInput");if(!quickSessionCurrent(s)||s.pending||nearbyLocked()||!$("quickDialog").open||input.value.trim()||!nearbyResidentView(W).some(n=>n.id===s.npc))return false;
 const proof=quickIslandChartFor(W,s.npc);if(!proof)return false;
 input.value=proof.question;input.dispatchEvent(new Event("input",{bubbles:true}));return true;
}
function fillQuickPatrolRelay(){
 const s=quickSession,input=$("quickInput");if(!quickSessionCurrent(s)||s.pending||nearbyLocked()||!$("quickDialog").open||input.value.trim()||!nearbyResidentView(W).some(n=>n.id===s.npc)||!quickPatrolRelayFor(W,s.npc))return false;
 input.value="听谁说过共同巡护公告？";input.dispatchEvent(new Event("input",{bubbles:true}));return true;
}
function fillQuickOrchardInitiative(){
 const s=quickSession,input=$("quickInput");if(!quickSessionCurrent(s)||s.pending||nearbyLocked()||!$("quickDialog").open||input.value.trim()||!nearbyResidentView(W).some(n=>n.id===s.npc)||!["hui","qing"].includes(s.npc)||!orchardInitiativeView(W))return false;
 input.value="果园提议进展？";input.dispatchEvent(new Event("input",{bubbles:true}));return true;
}
function updateQuickDraftControls(candidate){
 const s=quickSession,h=$("quickDiscard"),recall=$("quickRecall"),directionChoice=$("quickDirectionChoice");
 const chart=$("quickIslandChart");if(chart){const proof=s&&quickIslandChartFor(W,s.npc);chart.hidden=!proof;chart.disabled=chart.hidden||!candidate||!quickSessionCurrent(s)||!!s.pending||!!$("quickInput").value.trim()||nearbyLocked();if(proof)chart.textContent=proof.kind==="read"?"📜 问亲自研读 · 免费":"📜 问海图转述 · 免费";}
 const initiative=$("quickOrchardInitiative");if(initiative){initiative.hidden=!s||!["hui","qing"].includes(s.npc)||!orchardInitiativeView(W);initiative.disabled=initiative.hidden||!candidate||!quickSessionCurrent(s)||!!s.pending||!!$("quickInput").value.trim()||nearbyLocked();}
 const relay=$("quickPatrolRelay");if(relay){relay.hidden=!s||!quickPatrolRelayFor(W,s.npc);relay.disabled=relay.hidden||!candidate||!quickSessionCurrent(s)||!!s.pending||!!$("quickInput").value.trim()||nearbyLocked();}
 if(directionChoice)directionChoice.disabled=!candidate||!quickSessionCurrent(s)||!!s?.pending||!!$("quickInput").value.trim()||nearbyLocked();
 if(recall){const n=W?.npcs?.find(a=>a.id===quickNPC),day=Math.floor((W?.minute??0)/1440)-1;recall.hidden=!s||!n||!diaryHistory(n).some(d=>d.day===day);recall.disabled=!candidate||!!s?.pending||!!$("quickInput").value.trim()||nearbyLocked()}
 if(!s||!quickSessionCurrent(s)){h.hidden=true;return}
 if(!candidate)s.interrupted=true;
 h.hidden=!s.interrupted||!$("quickInput").value.trim();h.disabled=!!s.pending;
}
// The resident may genuinely leave during another player's public tick.
// Recover through the normal current-position route preview, never chase,
// move, or send a draft merely because the resident has moved.
function quickReconnectPlan(w,id){
 const n=w?.npcs?.find(a=>a.id===id);
 if(!n||nearbyResidentView(w).some(a=>a.id===id))return null;
 const v=destinationFinderPlan(w,"resident:"+id);
 return v?.kind==="resident"&&v.path?.length?v:null;
}
// Fit only short local reunion paths into a readable map view. The
// existing full-town view remains available for long or occluded routes.
function localReconnectFrame(player,route,tile,width,height,worldWidth,worldHeight,cssWidth,routeTop=0){
 if(!player||route?.kind!=="resident"||!route.path?.length||route.path.length>12||![tile,width,height,worldWidth,worldHeight,cssWidth].every(Number.isFinite)||Math.min(tile,width,height,worldWidth,worldHeight,cssWidth)<=0)return null;
 const points=[player,...route.path,{x:route.x,y:route.y}];if(points.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)))return null;
 const xs=points.map(p=>(p.x+.5)*tile),ys=points.map(p=>(p.y+.5)*tile),mx=(Math.min(...xs)+Math.max(...xs))/2,my=(Math.min(...ys)+Math.max(...ys))/2,ratio=width/cssWidth,mobile=cssWidth<=680;
 const left=16*ratio,right=width-left,top=Math.max((mobile?220:80)*ratio,mobile&&Number.isFinite(routeTop)?routeTop:0),bottom=height-(mobile?166:100)*ratio;
 if(right<=left||bottom<=top)return null;
 for(const zoom of [1.7,1.35,1,.65]){
  if(mobile&&zoom>1.35)continue;
  const center={x:mx,y:my+(height/2-(top+bottom)/2)/zoom};let view=surveyCamera(center,zoom,worldWidth,worldHeight,width,height);
  if(view.scale+1e-6<.65)continue;
  // The sprite centre alone is not enough: protect the actual nameplate
  // above both reunion participants. Near the north map boundary, use only
  // a bounded visual gutter (the world and click coordinates do not move).
  const head=tile*view.scale*1.75+14*ratio,actorY=Math.min(ys[0],ys.at(-1));
  const shortage=()=>Math.max(0,top+head-(actorY-view.y)*view.scale);
  if(shortage()>0&&view.y>0){center.y-=Math.min(view.y,shortage()/view.scale);view=surveyCamera(center,zoom,worldWidth,worldHeight,width,height)}
  const pad=Math.ceil(shortage());if(pad>Math.min(64*ratio,height*.12))continue;
  if(pad)view={...view,oy:pad};
  const margin=tile*view.scale*.35;
  if(xs.every(x=>{const p=view.ox+(x-view.x)*view.scale;return p-margin>=left&&p+margin<=right})&&ys.every(y=>{const p=view.oy+(y-view.y)*view.scale;return p-margin>=top&&p+margin<=bottom}))return {center,zoom,view,pad};
 }
 return null;
}
function previewQuickReconnect(){
 const s=quickSession;
 if(!quickSessionCurrent(s)||s.pending||nearbyLocked()||keyPosition||!$("quickDialog").open)return false;
 const v=quickReconnectPlan(W,s.npc);if(!v)return false;
 if($("quickInput").value.trim())s.interrupted=true;
 if(!closeQuickResident())return false;
 destinationKey=v.key;destinationCacheWorld=null;updateDestinationHUD();
 let frame=null;
 if(typeof gameShellActive==="function"&&gameShellActive()){
  const box=canvas.getBoundingClientRect(),hud=$("destinationRouteHUD").getBoundingClientRect(),routeTop=box.height>0?(hud.bottom-box.top+8)*canvas.height/box.height:0;
  frame=localReconnectFrame(W.player,v,T,canvas.width,canvas.height,ground.width,ground.height,canvas.clientWidth,routeTop);
 }
 if(frame){const miniWasOpen=!$("miniPanel").hidden;surveyZoom=frame.zoom;setView("survey",frame.center);reunionSurveyView={key:v.key,id:v.id,epoch:worldEpoch,mode:worldMode,pad:frame.pad};if(!miniWasOpen)setMiniVisible(false)}
 else setView("overview");
 revealMapForMove();return true;
}
function finishQuickResident({discard=false}={}){
 const s=quickSession,input=$("quickInput"),text=input.value;
 if(quickSessionCurrent(s)&&!s.pending&&!discard&&text.trim()&&(s.interrupted||!nearbyResidentView(W).some(n=>n.id===s.npc))){
  quickDrafts.delete(s.npc);quickDrafts.set(s.npc,{epoch:s.epoch,mode:s.mode,text});
  while(quickDrafts.size>16)quickDrafts.delete(quickDrafts.keys().next().value);
 }
 quickSession=null;quickNPC=null;input.value="";$("quickStatus").textContent="";$("quickDiscard").hidden=true;
}
function closeQuickResident(){
 if(quickSession?.pending)return false;
 finishQuickResident();if($("quickDialog").open)$("quickDialog").close();return true;
}
function clearQuickDrafts(){
 quickDrafts.clear();finishQuickResident({discard:true});
 if($("quickDialog").open)$("quickDialog").close();
}
function openQuickResident(id){
 if(nearbyLocked()||$("newDialog").open||$("quickDialog").open||!nearbyResidentView(W).some(n=>n.id===id))return false;
 if(gameFarmContext)closeGameFarm();if(gameFishContext)closeGameFish();if(gameCookContext)closeGameCook();
 const saved=quickDrafts.get(id),restored=saved?.epoch===worldEpoch&&saved.mode===worldMode?saved.text:"";
 quickDrafts.delete(id);quickNPC=id;quickSession={npc:id,epoch:worldEpoch,mode:worldMode,interrupted:!!restored,pending:false};
 $("quickInput").value=restored;$("quickStatus").textContent=restored?"已恢复这位居民的未发送草稿；请确认后手动发送。":"";$("quickLog").renderedHTML=null;$("quickContext").renderedHTML=null;$("quickContext").innerHTML="";
 $("quickDialog").showModal();renderQuickResident();if(typeof matchMedia==="function"&&matchMedia("(pointer: coarse)").matches)$("quickClose").focus({preventScroll:true});else $("quickInput").focus();return true;
}
function renderQuickResident(){
 const n=W?.npcs.find(a=>a.id===quickNPC),candidate=nearbyResidentView(W).find(a=>a.id===quickNPC);
 const pending=!!quickSession?.pending,can=!!candidate&&!nearbyLocked()&&!pending,configured=mode==="ai"&&model.configured&&model.canUseAI&&!model.quotaReached;
 $("quickTitle").textContent=n?"💬 "+n.name+" · "+n.role:"居民已离开";
 updateQuickModeText(candidate,configured);
 $("quickSend").disabled=!can||mode==="ai"&&!configured&&!quickFreeQuestion($("quickInput").value);
 $("quickInput").readOnly=!can;$("quickProfile").disabled=!n||pending;$("quickClose").disabled=pending;updateQuickDraftControls(candidate);
 const reconnect=$("quickReconnect"),route=!candidate&&n?quickReconnectPlan(W,n.id):null;
 reconnect.hidden=!route;reconnect.disabled=!route||pending||nearbyLocked()||!!keyPosition;
 if(route)reconnect.textContent="🧭 重新会合 · "+route.distance+" 格 · 预览路线";

 const log=$("quickLog"),markup=n?.chat?.length?n.chat.slice(-12).map(m=>'<div class="bubble '+(m.from==="player"?"player":"")+'"><small>'+esc(m.from==="player"?"你":n.name+(m.source==="ai"?" · AI":" · 规则"))+'</small>'+esc(m.text)+chatEvidenceHTML(m)+'</div>').join(""):'<div class="empty">向附近居民打个招呼吧。</div>';
 const empty=String(!n?.chat?.length);if(log.dataset.empty!==empty)log.dataset.empty=empty;
 if(log.renderedHTML!==markup){log.renderedHTML=markup;log.innerHTML=markup;log.scrollTop=log.scrollHeight}
 const company=travelerCompanyView(W,n);$("quickCompany").hidden=!n||(!company.served&&company.level>SOCIAL_NEED_LOW);$("quickCompany").disabled=!can||!company.eligible;$("quickCompany").textContent=company.served?"今日已收到陪伴问候":"陪伴问候 · 社交 +"+company.gain+"（免费）";
 const mealItems=[["quickMeal","honeyBread"],["quickSoup","riverSoup"],["quickMushroom","mushroomSoup"],["quickHerbFish","herbFishStew"],["quickRainFish","rainFishSoup"],["quickNightEel","nightEelStew"]],meals=mealItems.map(([button,item])=>({button,...shareMealView(W,n,item)})),meal=meals[0],held=meals.some(a=>a.held>0),hungry=!!n&&meal.satiety<=SATIETY_HUNGRY,soupRouteBlocked=!!n&&soupStoryView(W)?.status==="cooked"&&!postcardNear(W,n);
 for(const a of meals){const b=$(a.button),blocked=a.item==="riverSoup"&&soupRouteBlocked;b.hidden=!hungry||meal.served||!a.held;b.disabled=!can||!a.eligible||blocked;b.textContent=blocked?"沿通行路线走近3格再分享":"分享"+(a.item==="honeyBread"?"面包":a.item==="riverSoup"?"鱼汤":ITEMS[a.item].name)+" ×1 · 饱腹 +"+a.gain;}
 const mealHint=$("quickMealHint");mealHint.hidden=!n||!meal.served&&(!hungry||held);mealHint.textContent=meal.served?"今日已收到旅人餐食。":"🍲 背包暂无餐食；可购买面包或熬制暖汤。";
 const paid=mealPurchaseView(W,n),saleButton=$("quickSoupSell");if(saleButton){saleButton.hidden=!n||!paid.saleEligible;saleButton.disabled=!can||!paid.saleEligible;saleButton.textContent="出售暖湾鱼汤 ×1 · +"+paid.price+" 星币";}

 $("quickBook").hidden=!candidate?.book;$("quickBook").disabled=!can;$("quickBook").textContent=candidate?.book==="accept"?"接受送书任务":"交付故事集";
 const direction=$("quickDirection"),id=quickDirectionPlace(n);direction.hidden=!id;direction.disabled=!id||pending||busy||playerTraveling()||!!heldKeys.size;
 if(id)direction.textContent="🧭 预览去"+MAP_CONFIG.places[id].name+"的路线";
 renderQuickContext(n,can);
}
// Blue's existing story begins and concludes in a real face-to-face interaction.
function quickSoupStoryModel(w,id){
 if(id!==SOUP_STORY.npc)return null;
 const n=w?.npcs?.find(a=>a.id===id),v=soupStoryView(w);if(!n||!v)return null;
 const near=postcardNear(w,n);
 const status=v.status,operation=status==="available"?"accept":status==="shared"?"finish":null;
 const detail=status==="available"?v.opening:status==="accepted"?"带日光萝卜和星池银鱼，到咖啡馆亲手熬暖湾鱼汤。":status==="cooked"?(v.pantryState==="waiting"?"已存入爱心餐架，等待居民实际取用。":"把鱼汤交给实际饥饿的居民，或存入咖啡馆爱心餐架。"):status==="shared"?v.recipientName+" 已实际用餐，恢复 "+v.gain+" 点饱腹。":status==="complete"?"暖汤故事已完成。":"";
 return {title:v.title,status,detail,operation,eligible:!!operation&&near,reward:v.reward,relation:v.relation};
}
async function runQuickSoupStory(s,op){
 if(!quickSessionCurrent(s)||quickSession!==s||s.pending||nearbyLocked()||!nearbyResidentView(W).some(n=>n.id===s.npc))return false;
 const v=quickSoupStoryModel(W,s.npc);if(!v?.eligible||v.operation!==op)return false;
 s.pending=true;renderQuickResident();
 try{
  const ok=await act("story",{id:SOUP_STORY.id,operation:op});
  if($("quickDialog").open&&quickSession===s&&quickSessionCurrent(s))$("quickStatus").textContent=ok?(op==="accept"?"暖汤故事已接取，亲手熬一份鱼汤吧。":"暖汤故事已完成，奖励已到账。"):"故事状态已变化，请重新查看。";
  return ok;
 }finally{if(quickSession===s&&quickSessionCurrent(s)){s.pending=false;if($("quickDialog").open)renderQuickResident()}}
}
function renderQuickContext(n,can){
 const host=$("quickContext"),v=quickResidentActions(W,n?.id),d=v.daily,c=v.courier,h=quickHobbyOpportunity(W,n?.id);
 const hobby=h?'<section class="quick-context-card" aria-label="附近居民爱好"><b>✧ '+(h.kind==="exchange"?"正在体验 · ":"可以尝试建议 · ")+esc(h.label)+'</b>'+(h.kind==="exchange"?'<p>'+esc(sites[h.place].name)+' · 真实抵达 #'+h.arrivalId+'；近距离交流，私人好感最多 +3。</p><button class="primary" data-quick-hobby="exchange:'+h.arrivalId+'" '+(!can?"disabled":"")+'>'+esc(h.question)+'</button>':'<p>只在当前附近、空闲且条件合适时显示。建议后居民按生活节拍步行，也可能因日程或需求取消。</p><div class="actions">'+h.choices.map(o=>'<button data-quick-hobby="'+o.kind+':'+esc(o.place)+'" '+(!can?"disabled":"")+' aria-label="建议休闲：'+esc(sites[o.place].name)+'">建议去'+esc(sites[o.place].name)+' · '+o.steps+'格</button>').join("")+'</div>')+'</section>':"";
 const story=quickSoupStoryModel(W,n?.id),storyMarkup=story?'<section class="quick-context-card" aria-label="蓝团的一碗暖汤"><b>🍲 '+esc(story.title)+'</b><p>'+esc(story.detail)+'</p>'+(story.operation?'<button class="primary" data-quick-soup-story="'+story.operation+'" '+(!can||!story.eligible?"disabled":"")+'>'+(story.operation==="accept"?"接取暖汤故事":"向蓝团交付暖汤故事 · +"+story.reward+" 星币")+'</button>':'')+'</section>':"";
 const trainingMarkup=typeof quickAdventureTrainingMarkup==="function"?quickAdventureTrainingMarkup(W,n?.id,can):"";
 const patrolMarkup=typeof quickAdventureDailyPatrolMarkup==="function"?quickAdventureDailyPatrolMarkup(W,n?.id,can):"";
 const markup=trainingMarkup+patrolMarkup+storyMarkup+hobby+(d?'<section class="quick-context-card"><b>📋 今日委托 · '+esc(d.name)+'</b><p>奖励 '+d.reward+' 星币 · 需要 '+esc(d.item)+' ×1 · 背包 '+d.held+'</p><button class="primary" data-quick-daily="'+(d.status==="available"?"accept":"deliver")+'" '+(!can||d.status==="accepted"&&d.held<1?"disabled":"")+'>'+(d.status==="available"?"接取今日委托":"交付"+esc(d.item)+" ×1")+'</button></section>':'')+
 (c?'<section class="quick-context-card"><b>✉ 携带信件 · '+esc(c.title)+'</b><p>'+esc(c.ready?"收件居民已停下，可以亲手交接。":c.wait)+'</p><button class="primary" data-quick-courier '+(!can||!c.ready?"disabled":"")+'>交付密封信</button></section>':'')+
 (v.gifts.length?'<details class="quick-context-card" id="quickGiftDetails"><summary>🎁 赠送礼物 · '+v.gifts.length+' 种背包物品</summary><p>每次明确选择一份，实际消耗背包物品并记录好感与记忆。</p><div class="quick-gift-list">'+v.gifts.map(g=>'<button data-quick-gift="'+esc(g.id)+'" '+(!can||g.gain===0?"disabled":"")+'>'+esc(g.icon)+' 赠送'+esc(g.name)+' ×1 · '+(g.favorite?"♥ 喜欢 · ":"")+'+'+g.gain+' 好感 · 余 '+g.held+'</button>').join("")+'</div></details>':'');
 if(host.renderedHTML===markup)return;
 const opened=$("quickGiftDetails")?.open,prior=document.activeElement?.dataset?.quickGift,priorHobby=document.activeElement?.dataset?.quickHobby,priorStory=document.activeElement?.dataset?.quickSoupStory,priorTraining=document.activeElement?.dataset?.quickAdventureTraining,priorExpedition=document.activeElement?.dataset?.quickAdventureExpedition,priorPatrol=document.activeElement?.dataset?.quickDailyPatrol;
 host.renderedHTML=markup;host.innerHTML=markup;
 if(opened&&$("quickGiftDetails"))$("quickGiftDetails").open=true;
 if(prior)[...host.querySelectorAll('[data-quick-gift]')].find(b=>b.dataset.quickGift===prior&&!b.disabled)?.focus({preventScroll:true});
 if(priorHobby)[...host.querySelectorAll('[data-quick-hobby]')].find(b=>b.dataset.quickHobby===priorHobby&&!b.disabled)?.focus({preventScroll:true});
 if(priorStory)([...host.querySelectorAll('[data-quick-soup-story]')].find(b=>b.dataset.quickSoupStory===priorStory&&!b.disabled)||$("quickClose")).focus({preventScroll:true});
 if(priorTraining)([...host.querySelectorAll('[data-quick-adventure-training]')].find(b=>b.dataset.quickAdventureTraining===priorTraining&&!b.disabled)||$("quickClose")).focus({preventScroll:true});
 if(priorExpedition)([...host.querySelectorAll('[data-quick-adventure-expedition]')].find(b=>b.dataset.quickAdventureExpedition===priorExpedition&&!b.disabled)||$("quickClose")).focus({preventScroll:true});
 if(priorPatrol)([...host.querySelectorAll('[data-quick-daily-patrol]')].find(b=>b.dataset.quickDailyPatrol===priorPatrol&&!b.disabled)||$("quickClose")).focus({preventScroll:true});
 const session=quickSession;host.querySelectorAll('[data-quick-soup-story]').forEach(b=>b.onclick=()=>runQuickSoupStory(session,b.dataset.quickSoupStory));
 host.querySelectorAll('[data-quick-adventure-training]').forEach(b=>b.onclick=()=>runQuickAdventureTraining(session,b.dataset.quickAdventureTraining));
 host.querySelectorAll('[data-quick-adventure-expedition]').forEach(b=>b.onclick=()=>runQuickAdventureExpedition(session,b.dataset.quickAdventureExpedition,b.dataset.expeditionId));
 host.querySelectorAll('[data-quick-daily-patrol]').forEach(b=>b.onclick=()=>runQuickAdventureDailyPatrol(session,b.dataset.quickDailyPatrol,b.dataset.patrolId));
 host.querySelectorAll('[data-quick-patrol-track]').forEach(b=>b.onclick=()=>runQuickDailyPatrolTrack(session,b.dataset.quickPatrolTrack));
 host.querySelectorAll('[data-quick-hobby],[data-quick-gift],[data-quick-daily],[data-quick-courier]').forEach(b=>b.onclick=()=>quickContextAction(b));
}
async function quickContextAction(b){
 const id=quickNPC,v=quickResidentActions(W,id);
 if(nearbyLocked()||!nearbyResidentView(W).some(n=>n.id===id)||b.disabled)return;
 let type,data,success;
 if(b.dataset.quickHobby!==undefined){
  const h=quickHobbyOpportunity(W,id),[kind,key]=b.dataset.quickHobby.split(":");
  if(kind==="exchange"&&h?.kind==="exchange"&&String(h.arrivalId)===key){type="hobbyCompanion";data={npc:id,arrivalId:h.arrivalId};success="爱好交流已纪念，私人好感和记忆已更新。"}
  else if(h?.kind==="suggestion"&&h.choices.some(o=>o.kind===kind&&o.place===key)){type=kind==="forest"?"forestInvite":"localHobbyInvite";data={npc:id,place:key};success="居民已接受建议。关闭快捷窗口，继续小镇生活；等实际抵达后再走近交流。"}
  else{$("quickStatus").textContent="居民的爱好机会已变化，请查看当前状态。";renderQuickResident();return}
 }else if(b.dataset.quickGift!==undefined){
  const g=v.gifts.find(g=>g.id===b.dataset.quickGift&&g.gain>0);if(!g)return;
  type="economy";data={operation:"gift",npc:id,item:g.id};success="礼物已送达，背包和好感已更新。";
 }else if(b.dataset.quickDaily!==undefined){
  const d=v.daily,op=b.dataset.quickDaily;
  if(!d||op!==(d.status==="available"?"accept":"deliver")||op==="deliver"&&d.held<1)return;
  type="daily";data={operation:op,id:d.id,day:d.day};success=op==="accept"?"今日委托已接取。":"委托已交付，奖励已到账。";
 }else if(b.hasAttribute("data-quick-courier")){
  if(!v.courier?.ready)return;
  type="courier";data={operation:"deliver",id:v.courier.id};success="密封信已亲手交付，个人送达凭证已保存。";
 }else return;
 const ok=await act(type,data);
 if($("quickDialog").open&&quickNPC===id){$("quickStatus").textContent=ok?success:"未执行，请检查最新居民状态与背包。";renderQuickResident()}
}
$("quickClose").onclick=closeQuickResident;
$("quickDialog").addEventListener("cancel",e=>{e.preventDefault();closeQuickResident()});
$("quickDialog").addEventListener("close",()=>{if(!$("quickDialog").open&&quickSession)finishQuickResident()});
$("quickInput").addEventListener("input",()=>updateQuickDraftControls(nearbyResidentView(W).find(n=>n.id===quickNPC)));
$("quickPatrolRelay").onclick=fillQuickPatrolRelay;
$("quickIslandChart").onclick=fillQuickIslandChart;
$("quickOrchardInitiative").onclick=fillQuickOrchardInitiative;
$("quickRecall").onclick=()=>{const s=quickSession,b=$("quickRecall"),input=$("quickInput");if(!quickSessionCurrent(s)||b.hidden||b.disabled||input.value.trim())return;input.value="昨天过得怎么样？";updateQuickDraftControls(nearbyResidentView(W).find(n=>n.id===quickNPC));if(!matchMedia("(pointer: coarse)").matches)input.focus();};
$("quickDiscard").onclick=()=>{if(!quickSessionCurrent(quickSession)||quickSession.pending)return;quickDrafts.delete(quickNPC);quickSession.interrupted=false;$("quickInput").value="";$("quickStatus").textContent="草稿已丢弃。";updateQuickDraftControls(nearbyResidentView(W).find(n=>n.id===quickNPC))};
$("quickReconnect").onclick=previewQuickReconnect;
$("quickProfile").onclick=()=>{const id=quickNPC;if(!W?.npcs.some(n=>n.id===id)||!closeQuickResident())return;if(selected!==id)draft="";selected=id;setTab("people")};
$("quickBook").onclick=async()=>{
 const id=quickNPC,c=nearbyResidentView(W).find(n=>n.id===id);
 if(nearbyLocked()||!c?.book)return;
 const ok=await act("quest",{npc:id});if($("quickDialog").open&&quickNPC===id){$("quickStatus").textContent=ok?(c.book==="accept"?"已接取送书任务。":"故事集已交付，获得20星币。"):"任务未执行，请检查距离与当前状态。";renderQuickResident()}
};
async function quickShareMeal(item,purchase=false){
 const id=quickNPC,n=W?.npcs.find(a=>a.id===id);
 if(nearbyLocked()||(purchase?!mealPurchaseView(W,n).saleEligible:!shareMealView(W,n,item).eligible||item===SOUP_STORY.item&&soupStoryView(W)?.status==="cooked"&&!postcardNear(W,n)))return;
 const ok=await act("shareMeal",{npc:id,item,...(purchase?{mode:"purchase"}:{})});
 if($("quickDialog").open&&quickNPC===id){$("quickStatus").textContent=ok?(purchase?"暖汤已成交，居民实付8星币并实际用餐。":"餐食已分享，居民实际恢复饱腹。"):"餐食交易未执行，请检查居民需求与背包。";renderQuickResident()}
}
$("quickMeal").onclick=()=>quickShareMeal("honeyBread");$("quickSoup").onclick=()=>quickShareMeal("riverSoup");if($("quickSoupSell"))$("quickSoupSell").onclick=()=>quickShareMeal("riverSoup",true);$("quickMushroom").onclick=()=>quickShareMeal("mushroomSoup");$("quickHerbFish").onclick=()=>quickShareMeal("herbFishStew");$("quickRainFish").onclick=()=>quickShareMeal("rainFishSoup");$("quickNightEel").onclick=()=>quickShareMeal("nightEelStew");
$("quickCompany").onclick=async()=>{
 const id=quickNPC,n=W?.npcs.find(a=>a.id===id);
 if(nearbyLocked()||!travelerCompanyView(W,n).eligible)return;
 const ok=await act("travelerCompany",{npc:id});
 if($("quickDialog").open&&quickNPC===id){$("quickStatus").textContent=ok?"双向问候完成，居民实际恢复社交满足。":"陪伴未执行，请检查居民状态与距离。";renderQuickResident()}
};
$("quickForm").onsubmit=async e=>{
 e.preventDefault();const id=quickNPC,s=quickSession,input=$("quickInput"),message=input.value.trim();
 if(!quickSessionCurrent(s)||s.pending||!message||nearbyLocked()||!nearbyResidentView(W).some(n=>n.id===id)||mode==="ai"&&(!model.configured||!model.canUseAI||model.quotaReached)&&!quickFreeQuestion(message))return;
 s.pending=true;$("quickStatus").textContent="正在发送…";renderQuickResident();
 const ok=await act("chat",{npc:id,message,mode});
 s.pending=false;
 if($("quickDialog").open&&quickSession===s&&quickSessionCurrent(s)){
  if(ok){if(input.value.trim()===message)input.value="";s.interrupted=false;quickDrafts.delete(id)}else{s.interrupted=true}
  $("quickStatus").textContent=ok?"":"消息未确认发送，已保留草稿。请检查最新对话、距离或模型状态。";renderQuickResident();input.focus();
 }
};
function updateStarterHUD(){
 if(!W)return;
 const v=starterView(W),host=$("starterJournal"),summary=$("starterSummary"),body=$("starterBody");
 host.hidden=false;
 const title="新手旅行指南 · "+v.count+"/"+v.total;
 const hint=v.complete?"✓ 旅程已开启":v.next.title;
 const summaryHTML=esc(title)+' <small>'+esc(hint)+'</small>';
 if(summary.innerHTML!==summaryHTML)summary.innerHTML=summaryHTML;
 const locked=busy||playerTraveling(),disabled=locked?"disabled":"";
 let actions="";
 if(v.next?.id==="stamp"){
  const near=landmarkNear(W.player,"plaza");
  actions='<button class="primary" data-starter="'+(near?"stamp":"plaza")+'" '+disabled+'>'+(near?"为星灯广场盖章":"前往星灯广场")+'</button><button data-starter="explore">查看所有地标</button>';
 }else if(["accept","deliver"].includes(v.next?.id)){
  const n=questTarget(W,"book"),near=n&&isNear(n);
  actions=n?'<button class="primary" data-starter="'+(near?"book-action":"book-go")+'" '+disabled+'>'+(near?(v.next.id==="accept"?"接受送书任务":"交付故事集"):"前往 "+esc(n.name))+'</button><button data-starter="book-profile">打开居民档案</button>':'<button data-starter="quests">查看任务</button>';
 }else if(v.next?.id==="collect"){
  const near=economyNear("bakery"),canBuy=W.player.coins>=ITEMS.honeyBread.price;
  actions='<button class="primary" data-starter="'+(near?"bread-buy":"bakery")+'" '+(locked||near&&!canBuy?"disabled":"")+'>'+(near?"购买蜜果面包 · 3星币":"前往面包坊")+'</button><button data-starter="farm">种植</button><button data-starter="fish">钓鱼</button><button data-starter="bag">商店与料理</button>';
 }else actions='<button data-starter="quests">继续任务</button><button data-starter="explore">探索全镇</button><button data-starter="collection">查看图鉴</button>';
 const markup='<div class="farm-progress" role="progressbar" aria-label="新手旅程进度" aria-valuenow="'+v.count+'" aria-valuemin="0" aria-valuemax="'+v.total+'"><i style="width:'+v.count/v.total*100+'%"></i></div><ol class="starter-steps">'+v.steps.map((step,i)=>'<li class="'+(step.done?"done":step.id===v.next?.id?"next":"")+'"><span class="starter-check" aria-hidden="true">'+(step.done?"✓":i+1)+'</span><div><b>'+esc(step.title)+(step.done?" · 已完成":"")+'</b><small>'+esc(step.detail)+'</small></div></li>').join("")+'</ol><div class="starter-actions">'+actions+'</div><p>自由选择先做什么；只读取当前存档的真实记录，不重复发放奖励或消耗模型额度。点击标题可收起。</p>';
 if(body.renderedHTML!==markup){
  body.renderedHTML=markup;body.innerHTML=markup;
  body.querySelectorAll("[data-starter]").forEach(b=>b.onclick=()=>{
   const a=b.dataset.starter;if(!W)return;
   if(["explore","quests","farm","fish","bag","collection"].includes(a)){setTab(a);return;}
   if(a==="book-profile"){trackQuest("book");openTrackedObjective();return;}
   if(busy||playerTraveling())return;
   const target=questTarget(W,"book");
   if(a==="book-action"&&target&&isNear(target)){act("quest",{npc:target.id});return;}
   if(a==="book-go"){trackQuest("book");const nav=navigation();if(nav?.path?.length){setView("follow");act("move",nav.destination)}return;}
   if(a==="stamp"){act("explore",{place:"plaza"});return;}
   if(a==="bread-buy"){act("economy",{operation:"buy",item:"honeyBread"});return;}
   if(a==="plaza"||a==="bakery"){setView("follow");const p=sites[a];act("move",{x:p.x,y:p.y})}
  });
 }
}
function updateExplorationHUD(){
 const view=explorationView(W),visited=new Set(view.history.map(r=>r.id));$("exploreOpen").textContent="旅行图鉴 "+view.count+"/"+view.total;const box=mailView(W);const unread=box.ready+box.unread+(worldMode==="public"?(W.parcels?.incoming||0):0);$("mailOpen").textContent="游戏信箱"+(unread?" "+unread:"");
 for(const label of mapLabels){const stamped=visited.has(label.id),name=(stamped?"✓ ":"")+label.name+(label.id==="bakery"&&!bakeryDonationView(W).purchaseReason?" · 收购":"");if(label.el.textContent!==name)label.el.textContent=name;label.el.classList.toggle("visited",stamped)}
}
function openPlaceGuide(id){
 if(!W||!Object.hasOwn(sites,id))return;
 guidePlace=id;$("placeSelect").value=id;setTab("place");
 if(typeof gameShellActive==="function"&&gameShellActive()){const card=$("placePreview")?.closest(".place-card");if(card){card.setAttribute("tabindex","-1");card.scrollIntoView({block:"start"});card.focus({preventScroll:true})}}
}
function readerShelfHTML(w=W){
 if(worldMode!=="public"||!w?.readerShelf)return "";
 const v=w.readerShelf,locked=busy||playerTraveling()||heldKeys.size>0;
 const cards=v.books.map(r=>{
  const b=LIBRARY_TRAILS.find(b=>b.id===r.id),status=r.mine?(r.complete?"共同完成 · 已推荐":"已匿名推荐"):r.complete?"荐书页完成":r.read?(v.near?"可以荐书":"请到图书馆"):"先读完并归还";
  return '<article class="town-letter"><div class="row"><b>'+b.icon+' 《'+esc(b.title)+'》</b><span class="pill">'+r.count+'/2 '+esc(status)+'</span></div><div class="actions" aria-label="'+esc(b.title)+'公开荐书主题">'+r.themes.map(t=>'<span class="pill">'+esc(t.label)+' · '+t.count+' 人</span>').join("")+'</div>'+(r.own?'<small>你的主题：'+esc(r.themes.find(t=>t.id===r.own.theme).label)+' · 个人凭证 #'+r.own.eventId+' · 归还 #'+r.own.returnEventId+'</small>':"")+(r.canRecommend?'<div class="actions">'+r.themes.map(t=>'<button data-reader-shelf-book="'+r.id+'" data-reader-shelf-theme="'+t.id+'" '+(locked?"disabled":"")+'>推荐'+esc(t.label)+'</button>').join("")+'</div>':"")+'</article>';
 }).join("");
 return '<section id="readerShelf" class="quest story-card" aria-label="月影旅人荐书架"><div class="row"><h3>📚 月影旅人荐书架</h3><span class="pill">'+v.count+'/6 · '+(v.complete?"共同收齐":"旅人共建")+'</span></div><p>每册需两位不同旅人完成自己的实地阅读护照，再回图书馆明确选择一个喜欢的主题。无需同时在线，只公开匿名主题人数；不公开你的归还凭证或姓名。</p>'+cards+'<div class="actions"><button data-reader-shelf-library '+(locked||v.near?"disabled":"")+'>前往荐书架</button><button data-reader-shelf-passport '+(locked?"disabled":"")+'>打开阅读护照</button></div><small>每册两位各一次，三册全部收录共六条推荐；无星币、好感、道具或模型调用。原阅读护照和居民共读书架不变。</small></section>';
}
function libraryTrailHTML(){
 const v=libraryTrailView(W),locked=busy||playerTraveling(),actButton=(op,b,label,off)=>'<button class="primary" data-library-trail="'+op+'" data-book="'+b.id+'" '+(locked||off?"disabled":"")+'>'+esc(label)+'</button>';
 const go=(place,label,off)=>'<button data-guide-go="'+place+'" '+(locked||off?"disabled":"")+'>'+esc(label)+'</button>';
 const rows=v.books.map(b=>{
  const a=b.active,r=b.record,read=a?.phase==="read",status=r?"已收录":read?"已阅读 · 待归还":a?"借阅中 · 待实地阅读":v.active?"另一本在借":"可借阅";
  const excerpt=r||read?'<div class="letter-paper chronicle-page"><span class="eyebrow">原创书摘</span><p>'+esc(b.excerpt)+'</p><small>实地阅读 · '+esc(dt((r||a).readAt))+' · #'+(r||a).readEventId+'</small></div>':"";
  let buttons=r?'<small>归还记录 #'+r.returnEventId+'</small>':read?go("library","返回月影图书馆",v.nearLibrary)+actButton("return",b,"归还《"+b.title+"》",!v.nearLibrary):a?go(b.place,"前往阅读地点 · "+b.placeName,b.near)+actButton("read",b,"在现场阅读《"+b.title+"》",!b.near)+actButton("cancel",b,"归还未读书籍",!v.nearLibrary):go("library","前往月影图书馆",v.nearLibrary||!!v.active)+actButton("borrow",b,"借阅《"+b.title+"》",!!v.active||!v.nearLibrary);
  if(a&&!read&&!v.nearLibrary)buttons+=go("library","返回图书馆取消借阅",false);
  if(r)buttons+=b.discussion?'<div class="letter-paper chronicle-page"><b>白曦的阅读交流 · 好感 +'+b.discussion.gain+'</b><p>'+esc(b.discussionTopic.reply)+'</p><small>'+esc(dt(b.discussion.at))+' · #'+b.discussion.eventId+'</small></div>':go("library","前往月影图书馆",v.nearLibrary)+actButton("discuss",b,"和白曦聊《"+b.title+"》",!b.canDiscuss)+'<small>'+ (v.librarianHere?"靠近白曦3个可通行格可交流。":"等待白曦白天在图书馆且没有休息或交谈。")+'</small>';
  return '<article class="chronicle-entry"><div class="row"><b>'+b.icon+' 《'+esc(b.title)+'》</b><span class="pill">'+esc(status)+'</span></div><small>阅读地点：'+esc(b.placeName)+'</small>'+excerpt+'<div class="actions">'+buttons+'</div></article>';
 }).join("");
 return readerShelfHTML(W)+'<section class="quest chronicle-book" id="libraryTrail"><div class="row"><h3>📖 月影阅读护照</h3><span class="pill">'+v.count+'/'+v.total+' 册已收录</span></div><p>在图书馆借阅一册原创小书，带到对应地标实地阅读，再回图书馆归还。每次一本，无限期、不收费；借还不需要馆员在场。归还后可在白曦在馆时交流，每册一次，好感最多+2。</p>'+rows+'<p class="tiny">'+(v.count===v.total?"🏅 月影读旅人 · 三册均已归还！":"三册全部归还后获得月影读旅人纪念徽章。阅读记录仅当前角色可见。")+'</p></section>';
}
function starRiddleHTML(){
 const v=starRiddleView(W),locked=busy||playerTraveling(),near=landmarkNear(W.player,riddleGuessPlace);
 const glyphs=v.history.map(r=>'<span class="pill">'+esc(r.glyph)+' · '+esc(sites[r.place].name)+' · #'+r.eventId+'</span>').join(" ");
 const options=Object.entries(sites).map(([id,p])=>'<option value="'+id+'" '+(riddleGuessPlace===id?"selected":"")+'>'+esc(p.name)+'</option>').join("");
 const clue=v.complete?'<div class="market-audit balanced"><b>🏅 永久星轨证书</b><small>已奖励 '+v.reward+' 星币 · '+esc(dt(v.completedAt))+' · #'+v.completionEventId+'</small><button data-collection-tab="house">回小屋查看证书</button></div>':v.count===v.total?'<div class="letter-paper"><b>最后一题</b><p>从清澈泉水出发，仰望闪烁星空，再把月影留在故事书页。依次排列三个符文。</p></div><div class="actions"><button data-riddle-plaza '+(locked||v.nearPlaza?"disabled":"")+'>回星灯广场</button></div><div class="actions">'+["月星泉","星泉月","泉月星","月泉星","泉星月","星月泉"].map(code=>'<button data-riddle-answer="'+code+'" '+(locked||!v.nearPlaza?"disabled":"")+'>'+code.split("").join(" → ")+'</button>').join("")+'</div><p class="tiny">'+(v.nearPlaza?"已到广场，选择你解出的顺序。":"请先回广场3个可通行格内。")+'</p>':'<div class="letter-paper"><b>第 '+(v.count+1)+' 条谜语</b><p>'+esc(v.clue)+'</p></div><label for="riddleGuessPlace">你认为线索藏在哪里？</label><select id="riddleGuessPlace">'+options+'</select><div class="actions"><button data-riddle-go '+(locked||near?"disabled":"")+'>前往所选调查地点</button><button class="primary" data-riddle-inspect '+(locked||!near?"disabled":"")+'>调查所选地点</button></div><p class="tiny">'+(near?"已在所选地点3个可通行格内，可以调查。":"先按谜语选择地标，实际抵达后才能调查。")+'</p>';
 return '<section class="quest story-card" aria-label="星轨寻谜"><div class="row"><h3>🧩 星轨寻谜</h3><span class="pill">'+(v.complete?"✓ 完成":v.count+"/"+v.total+" 枚符文")+'</span></div><p>小镇的星轨散落在三处隐秘地标。逐条解开谜语、实地寻找符文，回广场排列。独立于旅行印章，一次性奖励 '+v.reward+' 游戏星币及小屋证书。</p><div class="actions">'+glyphs+'</div>'+clue+'</section>';
}
function tourHTML(){
 const v=tourView(W),disabled=busy||playerTraveling(),next=v.next;
 const list=v.stops.map((s,i)=>'<li class="'+(s.record?"tour-done":"")+'"><b>'+(s.record?"✓ ":"")+esc(s.name)+'</b> · '+esc(s.record?dt(s.record.at)+" · #"+s.record.eventId:s.note)+(s.id===next?.id?' <span class="pill">下一站</span>':'')+'</li>').join("");
 return '<section class="quest" id="waterTourCard"><span class="eyebrow">探索任务 · '+(v.complete?"已完成":v.count?"进行中":"可开始")+'</span><div class="quest-title">🧭 '+esc(v.title)+'</div><p>依次实地走访三处地标，抵达后记录风景。独立于旅行图鉴。</p><ol>'+list+'</ol><div class="farm-progress" role="progressbar" aria-label="水岸漫游进度" aria-valuenow="'+v.count+'" aria-valuemin="0" aria-valuemax="'+v.total+'"><i style="width:'+(v.count/v.total*100)+'%"></i></div><div class="row"><b>'+v.count+'/'+v.total+' · '+v.reward+' 星币</b>'+(v.complete?'<span class="pill">✓ 奖励已领取</span>':'<span class="pill">'+(next.near?"已到站点附近":"等待抵达")+'</span>')+'</div>'+(next?'<div class="actions"><button data-place-guide="'+next.id+'">查看下一站详情</button><button class="primary" data-guide-go="'+next.id+'" '+(disabled||next.near?"disabled":"")+'>前往 '+esc(next.name)+'</button><button data-tour-stop="'+next.id+'" '+(disabled||!next.near?"disabled":"")+'>记录此站</button></div>':'')+'<p class="tiny">按顺序在地标3个可通行格内记录；奖励每个存档仅一次，不消耗模型额度。</p></section>';
}
function fairResidentHTML(w,s){
 const v=residentFairView(w,s.id);
 if(!v)return "";
 const shared=fairSocialView(w,s.id);
 const rows=v.participants.map(n=>'<div class="row"><small>'+esc(n.name)+' · '+(n.record?'✓ 已参与 · #'+n.record.eventId+(n.onSite?" · 仍在现场":""):"现场休闲 · 尚未登记")+'</small><button data-guide-observe="'+esc(n.id)+'" aria-label="观察'+esc(n.name)+'">观察</button></div>').join("");
 return '<section class="collection-overview"><div class="row"><b>'+s.icon+' '+esc(s.name)+' · 居民见闻</b><span class="pill">第'+v.year+'年 '+v.completed+'人</span></div>'+(rows||'<small>暂无本年完成记录。</small>')+(shared?'<div class="event"><span class="stamp">'+(shared.kind==="greeting"?"真实节庆问候":"真实节庆会话")+' · '+esc(dt(shared.at))+' · #'+shared.eventId+'</span>'+shared.lines.map(l=>'<div class="social-line"><b>'+esc(l.name)+'：</b>'+esc(l.text)+'</div>').join("")+evidenceHTML(shared.evidenceIds)+'</div>':'')+'<p class="tiny">实际在节庆地点休闲满半小时才记为参与；在途、工作和休息不算。居民不被强制改道。</p></section>';
}
function fairHTML(){
 const v=fairView(W),disabled=busy||playerTraveling();
 return '<section class="collection-overview"><span class="eyebrow">四季风物档案</span><h3>🌷 四季风物册 · '+v.count+'/'+v.total+'</h3><p>每季最后两天（第6–7游戏日）开放节庆风物登记。准备指定物品，在活动地点3个可通行格内贡献一件，永久收录该季印章。</p><div class="farm-progress" role="progressbar" aria-label="四季风物进度" aria-valuenow="'+v.count+'" aria-valuemin="0" aria-valuemax="'+v.total+'"><i style="width:'+v.count/v.total*100+'%"></i></div><small>'+(v.count===v.total?"✓ 四季集齐！":"错过当季不必担心，下一游戏年仍可补齐。")+'</small></section><div class="passport-list">'+v.entries.map(s=>{
  const status=s.record?"✓ 已收录 · 第"+climateAt(s.record.at).year+"年 · "+dt(s.record.at)+" · #"+s.record.eventId:s.open?"开放 · "+(playerTraveling()?"正在步行":s.near?"已到地点附近":"尚未抵达"):s.id===v.current.id?"还有 "+v.daysUntil+" 游戏日开放":"等待对应季节";
  return '<article class="passport-stamp '+(s.record?"visited":"")+'"><span class="stamp-icon" aria-hidden="true">'+s.icon+'</span><div><b>'+esc(s.name)+' · '+esc(s.placeName)+'</b><p>'+esc(status)+'</p><small>'+ITEMS[s.item].icon+' '+esc(ITEMS[s.item].name)+' ×1'+(s.record?" · 已贡献":" · 持有 "+s.held)+'</small></div><div class="actions">'+(s.record?"":'<button data-collection-tab="'+s.tab+'">获取物品</button><button data-guide-go="'+s.place+'" '+(disabled||s.near?"disabled":"")+'>前往 '+esc(s.placeName)+'</button><button class="primary" data-season-fair="'+s.id+'" '+(disabled||!s.open||!s.near||!s.held?"disabled":"")+'>登记'+esc(s.name)+'</button>')+'</div></article>';
 }).join("")+'</div>'+v.entries.map(s=>fairResidentHTML(W,s)).join("")+'<div class="actions"><button data-collection-tab="explore">返回旅行图鉴</button></div><p class="tiny">登记为个人节庆纪念，每季只收一次；不改变公共世界、居民资源、星币或模型额度。</p>';
}
function natureCard(s,guide=false){
 const disabled=busy||playerTraveling(),state=s.record?"✓ 已收录":s.available?(s.near?"可立即观察":"条件满足 · 尚未抵达"):s.tide?"等待退潮或晴朗天气":"等待天气或时段";
 const tide=s.tide?coastTide(W.minute):null;
 const detail=s.record?'<p>'+esc(s.note)+'</p><small>'+esc(dt(s.record.at))+' · '+esc(climateAt(s.record.at).weatherName)+(s.record.tide?' · 退潮':'')+' · #'+s.record.eventId+'</small>':('<small>'+esc(s.hint)+(tide?' · 今日 '+esc(tide.today)+' · 明日 '+esc(tide.tomorrow):'')+'</small>');
 return '<article class="passport-stamp '+(s.record?"visited":"")+'"><span class="stamp-icon" aria-hidden="true">'+s.icon+'</span><div><b>'+esc(s.title)+' · '+esc(s.name)+'</b><p>'+esc(state)+'</p>'+detail+'</div><div class="actions">'+(!guide?'<button data-place-guide="'+s.place+'">地点详情</button>':'')+(!guide&&!s.record&&s.available&&!s.near?'<button data-guide-go="'+s.place+'" '+(disabled?"disabled":"")+'>前往观察 · '+esc(s.name)+'</button>':'')+(!s.record?'<button class="primary" data-nature-observe="'+s.id+'" '+(disabled||!s.available||!s.near?"disabled":"")+' aria-label="记录'+esc(s.title)+'">记录观察</button>':'')+'</div></article>';
}
function starChartArt(spec,orientation="normal",large=false,color="#c5dcf1"){
 const points=spec.points.map(([x,y])=>[orientation==="mirror"?100-x:x,y]),lines=spec.edges.map(([a,b])=>'<path d="M'+points[a].join(" ")+' L'+points[b].join(" ")+'" stroke="'+color+'" stroke-width="1.2" opacity=".65" fill="none"/>').join("");
 const stars=points.map(([x,y])=>'<path d="M'+(x-2)+' '+y+'h4M'+x+' '+(y-2)+'v4" stroke="#fff4cb" stroke-width="1.5" stroke-linecap="round"/><circle cx="'+x+'" cy="'+y+'" r="1.5" fill="#fff4cb"/>').join("");
 return '<svg '+(large?'role="img" aria-label="望远镜中的星点：'+esc(spec.hint)+'"':'aria-hidden="true"')+' viewBox="0 0 100 100" width="'+(large?'100%':'64')+'" height="'+(large?'162':'64')+'" style="display:block;border-radius:8px;max-width:100%"><rect width="100" height="100" rx="6" fill="#233655"/><g fill="#8ca3c7" opacity=".65"><circle cx="9" cy="12" r=".6"/><circle cx="91" cy="17" r=".8"/><circle cx="11" cy="76" r=".7"/><circle cx="88" cy="87" r=".6"/><circle cx="41" cy="9" r=".7"/><circle cx="93" cy="50" r=".5"/></g>'+lines+stars+'</svg>';
}
function orchardWeatherHTML(w){
 const v=orchardWeatherView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 const rows=ORCHARD_WEATHER.map(s=>{const r=v.rows.find(r=>r.weather===s.id);return '<div class="diary-fact"><div class="row"><b>'+s.icon+' '+esc(s.name)+'</b><span class="pill">'+(r?"✓ 已实际观察":"待真实记录")+'</span></div>'+(r?'<small>'+esc(dt(r.at))+' · 气象笔记 #'+r.eventId+' · 职业 #'+r.workId+'</small><p>'+esc(s.note)+'</p>'+(v.shares.find(x=>x.noteId===r.eventId)?(()=>{const x=v.shares.find(x=>x.noteId===r.eventId);return '<small>💬 已向'+esc(w.npcs.find(n=>n.id===x.listenerId)?.name)+'分享 · '+esc(dt(x.at))+' · 会话 #'+x.eventId+'（对方仅听闻）</small>'})():'<small>等待自然会合分享给邻居</small>'):'')+'</div>'}).join("");
 return '<section class="profession-card" aria-label="青禾果园气象观察册"><div class="row"><b>🌱 青禾的果园气象观察册</b><span class="pill">'+v.count+'/4 种天气 · '+v.shares.length+'/4 分享</span></div><p>开放观察牌后，青禾完成当天1小时真实职业，并在果园继续实际工作半小时，便会自主记录当时天气。四种天气各记录一次，不改变产量或职业补贴。</p><small>'+esc(v.active?"当前正在实际果园气象观察 · 职业 #"+v.active.workId:v.opened?"已开放 · 等待下一次符合条件的实际观察":"尚未开放观察牌")+'</small><div class="actions"><button data-orchard-weather-go '+(locked||!v.path?.length?"disabled":"")+'>前往晨露果园观察牌</button>'+(!v.opened?'<button class="primary" data-orchard-weather-open '+(locked||!v.near?"disabled":"")+'>开放果园气象观察牌</button>':'')+'</div>'+rows+'<small>可询问青禾「果园气象笔记」，或实际参与的居民「果园气象分享」。公开小镇居民记录共享；无额外星币、物品、好感或API。</small></section>';
}
function starReadingHTML(w){
 const v=starReadingView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 const status=v.record?"本季已对读":!v.personal?"先亲自辨认本季星图":!v.resident?"等待夜铃真实观测本季星图":!v.available?"等待晴朗夜晚":!v.present?"等待夜铃实际在观星台研读":!v.near?"前往观星台3格内":"可以和夜铃对读";
 return '<section class="collection-overview" aria-label="夜铃四季星谱对读"><div class="row"><b>✨ 夜铃四季星谱对读</b><span class="pill">'+v.count+'/4 私人纪念</span></div><p class="tiny">你与夜铃各自先真实收录本季星图，再在晴夜与她实地交流两份笔记。每季一次，好感最多+2。</p><p><b>'+esc(v.spec?.title)+' · '+esc(status)+'</b></p><div class="actions"><button data-star-reading-open '+(locked?"disabled":"")+'>查看个人星图</button><button data-guide-go="observatory" '+(locked||v.near?"disabled":"")+'>前往观星台</button><button class="primary" data-star-reading '+(locked||!v.ready?"disabled":"")+'>与夜铃对读本季星谱</button></div>'+STAR_CHARTS.map(s=>{const r=v.history.find(x=>x.id===s.id);return '<div class="diary-fact"><b>'+esc(s.title)+'</b><small>'+(r?'✓ '+esc(dt(r.at))+' · 对读 #'+r.eventId+' · 旅人星图 #'+r.playerChartId+' · 夜铃星谱 #'+r.residentChartId+' · 好感 +'+r.gain:"尚未对读")+'</small></div>'}).join("")+'<small>可询问夜铃「星谱对读」。不会伪造共同观测或改动夜铃日程，不消耗物品、星币或API。</small></section>';
}
function residentAtlasAnnotationHTML(w){
 if(worldMode!=="public"||!w?.starAtlas)return "";
 const history=residentAtlasHistory(w),published=publishedStarAtlas(w),own=residentStarNotebook(w);
 const rows=STAR_CHARTS.map(s=>{const r=history.find(x=>x.id===s.id),a=published.find(x=>x.id===s.id),b=own.find(x=>x.id===s.id);
  return '<div class="diary-fact"><div class="row"><b>'+esc(s.title)+'</b><span class="pill">'+(r?"✓ 夜铃已注记":!a?"等待共绘完成":!b?"等待本人实测":"等待实际独立研读")+'</span></div>'+(r?'<p>'+esc(residentAtlasNote(r))+'</p><small>'+esc(dt(r.at))+' · 注记 #'+r.eventId+' · 公共展板 #'+r.boardId+' · 本人星谱 #'+r.ownId+'</small>':a?'<small>公共展板 #'+a.eventId+(b?' · 本人星谱 #'+b.eventId:' · 尚无她自己的独立观测')+'</small>':'')+'</div>';
 }).join("");
 return '<section class="profession-card" id="residentAtlasAnnotationPanel" aria-label="夜铃共绘星图注记"><div class="row"><b>🔭 夜铃的共绘星图注记</b><span class="pill">'+history.length+'/4</span></div><p>两位旅人完成公共星图后，夜铃如果已有自己真实的晴夜星谱，会在观星台实际原地研读半小时并独立对照。不是与旅人同时观测或参与共绘；日程、奖励与API不变。</p>'+rows+'<small>可以询问夜铃「共绘星图注记」，或在记忆检索预览检查注记凭证。</small></section>';
}
function residentStarShareHTML(w){
 const rows=starShareHistory(w),opened=starShareOpen(w),near=landmarkNear(w.player,"observatory"),locked=busy||playerTraveling()||heldKeys.size>0,notes=residentStarNotebook(w);
 return '<section class="profession-card" aria-label="夜铃星谱分享"><div class="row"><b>💬 夜铃的星谱分享</b><span class="pill">'+rows.length+'/4 幅已分享</span></div><p class="tiny">开放分享牌后，夜铃在真实邻里规则会话中可能分享本人已观测的星谱。朋友只是听闻，不会取得亲历记录；无需额外模型。</p>'+STAR_CHARTS.map(s=>{const r=rows.find(x=>x.id===s.id),note=notes.find(x=>x.id===s.id);
 return '<div class="diary-fact"><b>'+esc(s.title)+' · '+(r?"✓ 已分享":note?"等待自然会面":"等待本人观测")+'</b>'+(r?'<small>'+esc(w.npcs.find(n=>n.id===r.listenerId).name)+' · '+esc(dt(r.at))+' · 会话 #'+r.eventId+' · 亲历 #'+r.noteId+'</small>':'')+'</div>';
 }).join("")+'<div class="actions"><button data-guide-go="observatory" '+(locked||near?"disabled":"")+'>前往观星台</button>'+(!opened?'<button class="primary" data-star-share-open '+(locked||!near?"disabled":"")+'>开放星谱分享牌</button>':'<span class="pill">已开放</span>')+'</div><small>可向当事居民询问「星谱分享」，或检索真实记忆证据。</small></section>';
}
function starShareHeardHTML(w,n){
 if(n.id==="ye")return "";
 const rows=starShareHistory(w).filter(r=>r.listenerId===n.id);
 return rows.length?'<section class="profession-card" aria-label="听闻夜铃的星谱"><b>💬 听闻夜铃的星谱</b>'+rows.map(r=>'<div class="diary-fact"><b>'+esc(STAR_CHARTS.find(s=>s.id===r.id).title)+'</b><small>'+esc(dt(r.at))+' · 会话 #'+r.eventId+' · 夜铃亲历 #'+r.noteId+' · 听闻而非亲历</small></div>').join("")+'</section>':"";
}
function residentStarNotebookHTML(w){
 const rows=residentStarNotebook(w),locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="profession-card" aria-label="夜铃自主四季星谱"><div class="row"><b>🔭 夜铃的四季星谱</b><span class="pill">'+rows.length+'/4 幅真实观测</span></div><p class="tiny">夜铃只在晴朗夜晚实际停驻观星台研读满半小时后，才记录当季的原创星图。不把职业计划或玩家的星图当成她的见闻。</p>'+STAR_CHARTS.map(s=>{const r=rows.find(r=>r.id===s.id);return '<div class="place-resident" style="align-items:center;gap:10px">'+(r?starChartArt(s,r.orientation):'<span style="flex:0 0 64px;text-align:center;font-size:24px">✧</span>')+'<div><b>'+esc(s.title)+'</b><small>'+(r?'✓ '+esc(dt(r.at))+' · #'+r.eventId+' · 实际晴夜研读30分钟':'等待实际晴夜研读')+'</small></div></div>'}).join("")+'<div class="actions"><button data-guide-go="observatory" '+(locked||landmarkNear(w.player,"observatory")?"disabled":"")+'>前往观星台</button></div><small>这份公开星谱与旅人的私人四季星图册完全独立。可向夜铃询问「观星笔记」。</small></section>'+starReadingHTML(w)+residentAtlasAnnotationHTML(w)+residentStarShareHTML(w);
}
function starAtlasHTML(w=W){
 if(worldMode!=="public"||!w?.starAtlas)return "";
 const v=w.starAtlas,annotations=residentAtlasHistory(w),residentCharts=residentStarNotebook(w),locked=busy||playerTraveling()||heldKeys.size>0,rows=v.charts.map(r=>{const note=annotations.find(x=>x.id===r.id),s=STAR_CHARTS.find(s=>s.id===r.id),part=r.count===0?"点亮星点":r.count===1?"连接星线":"共同完成",art=starChartArt(r.count===2?s:{...s,points:r.count?s.points:[],edges:[]},"normal",false,s.color);
  return '<article class="town-letter"><div class="row" style="align-items:start;gap:8px"><div style="flex:none">'+art+'</div><div style="flex:1;min-width:0"><b>'+esc(s.title)+'</b><p>'+r.count+'/2 · '+(r.count===2?"✓ 两位旅人共同完成":r.count===1?"已点亮星点，等待连线":"等待独立观测旅人")+'</p>'+(r.worldEventId?'<small>公共展出 · '+esc(dt(r.lastAt))+' · #'+r.worldEventId+'</small>':'')+(note?'<small style="display:block">🔭 夜铃已独立注记 · #'+note.eventId+'</small>':r.count===2?'<small style="display:block">'+(residentCharts.some(x=>x.id===r.id)?"等待夜铃独立研读":"等待夜铃本人实测")+'</small>':'')+'</div></div>'+(r.own?'<small>我的共绘：'+(r.own.part==="points"?"点亮星点":"连接星线")+' · 实测 #'+r.own.observationEventId+' · 私人凭证 #'+r.own.eventId+'</small>':r.mine?'<small>你已为这幅星图共绘，另一部分需其他旅人。</small>':!r.observed?'<small>先在晴夜完成自己的「'+esc(s.title)+'」星图观测。</small>':r.count===2?'<small>该星图已经完成。</small>':!v.near?'<small>到达观星台后可共绘。</small>':'')+'<div class="actions"><button class="primary" data-star-atlas-id="'+r.id+'" '+(locked||!r.canContribute?"disabled":"")+'>'+part+' · '+esc(s.title)+'</button></div></article>';}).join("");
 return '<section id="starAtlasPanel" class="quest story-card" aria-label="四季星图双旅人共绘"><div class="row"><h3>✦ 四季星图双旅人共绘</h3><span class="pill">'+v.count+'/8 · '+(v.complete?"四季星图完成":"公共展板")+'</span></div><p>每幅虚构星图由两位不同旅人各凭自己的实地晴夜观测共绘：第一位点亮星点，第二位连接星线。可跨日、跨季、无需同时在线；必须返回观星台3个合法格内主动共绘。</p>'+rows+'<div class="actions"><button data-star-atlas-go '+(locked||v.near?"disabled":"")+'>前往观星台共绘</button><button data-star-atlas-observe '+(locked?"disabled":"")+'>打开我的四季星图</button></div><small>只公开星图和公共编号，不显示其他旅人身份或私人观测凭证；个人星图保留，不消耗物品/星币，不调用模型。个人小镇不参与共享展板。</small></section>';
}
function starChartHTML(w){
 const v=starChartView(w),locked=busy||playerTraveling()||heldKeys.size>0,visible=v.available&&v.near&&!playerTraveling(),ready=visible&&!v.record;
 const next=v.nextAt===null?"四季星图已集齐。":v.nextAt===w.minute?"当前是可观察的晴夜。":"下一次尚未收录的晴夜： "+dt(v.nextAt)+" · "+climateAt(v.nextAt).seasonName+"。";
 const chips=STAR_CHARTS.map(s=>{const r=v.history.find(x=>x.id===s.id);return '<div class="row"><span>'+esc(s.title)+' · '+esc(CLIMATES.find(c=>c.id===s.season).name)+'</span><small>'+(r?'✓ '+esc(dt(r.at))+' · #'+r.eventId:"待收录")+'</small></div>'}).join("");
 const status=!v.available?"现在不是晴朗夜晚":!v.near?"请先走到观星台3个可通行格内":playerTraveling()?"抵达后查看星图":v.record?"本季星图已收录，可重温":"辨认望远镜中的星点图";
 const choices=ready?'<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">'+STAR_CHARTS.map(s=>'<button data-star-chart="'+s.id+'" aria-label="辨认为'+esc(s.title)+'星座" '+(locked?"disabled":"")+' style="display:flex;align-items:center;justify-content:center;flex-direction:column;gap:4px;padding:8px">'+starChartArt(s)+'<b>'+esc(s.title)+'</b><small>'+esc(s.hint)+'</small></button>').join("")+'</div>':"";
 return '<section class="quest story-card" id="starChartPanel" aria-label="四季星图观测"><div class="row"><h3>✦ 四季星图</h3><span class="pill">'+v.count+'/'+v.total+' 幅收录</span></div><p>在晴朗夜晚亲自走到观星台，辨认小镇原创虚构星座。每季一幅，四季集齐后获得观星纪念（不计入原自然图鉴）。</p><p><b>'+esc(status)+'</b> · '+esc(next)+'</p><button data-star-chart-go '+(locked||v.near?"disabled":"")+'>前往观星台观测</button>'+(visible?'<div style="margin:12px 0;padding:8px;border:1px solid #6576a8;border-radius:10px;background:#1e2e48;color:#edf0ff;text-align:center"><b>'+ (v.record?'已收录 · '+esc(v.spec.title):'望远镜中的当前星图')+'</b>'+starChartArt(v.spec,v.orientation,true)+'<small>'+ (v.orientation==="mirror"?"凌晨星图镜像显示 · ":"")+esc(v.spec.hint)+'</small></div>':"")+choices+'<div class="collection-overview"><b>'+(v.count===4?'🏅 四季观星纪念 · 已完成':'个人星图册')+'</b>'+chips+'</div><small>晴天19:00–次日06:00（按当前游戏日天气）；错误选择不消耗任何资源，可以重试。图案仅为原创游戏星座，不是真实天文学星图。</small></section>';
}
function butterflyPairHTML(w=W){
 if(worldMode!=="public"||!w?.butterflyPair)return "";
 const v=w.butterflyPair,locked=busy||playerTraveling()||heldKeys.size>0,waiting=v.pending,remaining=waiting?Math.ceil(waiting.remainingMs/1000):0;
 const rows=BUTTERFLY_SPECIES.map(s=>{
  const p=butterflyAt(s.id,w.minute),route=p?mapLegalRadiusRoute(w.player,p,2):null,near=route?.length===0,done=v.today.find(r=>r.id===s.id),active=waiting?.id===s.id;
  const label=done?(done.joined?"✓ 今日已共同记录":"✓ 今日已有两位旅人记录"):active?(waiting.mine?"你的登记等待中":"另一位旅人正在等待"):"尚未登记";
  const status=p?'当前栖息格 ('+p.x+', '+p.y+') · '+(near?"已到附近":route?route.length+" 格路线":"不可达"):"蝶类暂未出现";
  const btn=(op,label,enabled)=>'<button data-butterfly-pair="'+op+'" data-species="'+s.id+'" '+(locked||!enabled?"disabled":"")+'>'+esc(label)+'</button>';
  return '<div class="place-resident"><div><b>'+esc(s.title)+' · '+esc(label)+'</b><small>'+esc(status)+(done?' · #'+done.eventId:'')+'</small><div class="actions">'+(!done&&p?'<button data-butterfly-pair-go="'+s.id+'" '+(locked||near||!route?"disabled":"")+'>走近'+esc(s.title)+'</button>':'')+(!done&&!waiting?btn("start","登记共同观察"+s.title,near):active?waiting.mine?btn("cancel","取消我的观蝶登记",true):(v.approachSteps>0?btn("approach","走近观蝶伙伴 · "+v.approachSteps+" 格",remaining>0):"")+btn("confirm","确认共同观察"+s.title,p&&near&&v.ready&&remaining>0):"")+'</div></div></div>';
 }).join("");
 return '<section class="quest story-card" id="coop-butterfly" aria-label="双旅人共同观蝶"><div class="row"><h3>🦋 双旅人共同观蝶</h3><span class="pill">今日 '+v.today.length+'/3 · 我的同行 '+v.mine.length+'</span></div><p>双方都走到同一只当前蝴蝶2格内、彼此3格内，分别登记、确认才完成。蝴蝶换位时请重新靠近；等待60秒内有效。</p>'+(waiting?'<small>'+ (waiting.mine?"正在等待另一位旅人":v.peerNear?"登记者现在靠近蝴蝶":"登记者暂时离开新栖息格或离线")+' · 约 '+remaining+' 秒</small>'+(!waiting.mine&&v.peerNear&&!v.ready?'<small>点击「走近观蝶伙伴」可规划双方都满足要求的最短路线，走近后仍需单独确认。</small>':''):'')+rows+(v.mine.length?'<details><summary>我的同行蝶谱 ('+v.mine.length+')</summary>'+v.mine.map(r=>'<small>✓ '+esc(BUTTERFLY_SPECIES.find(s=>s.id===r.id)?.title||"蝴蝶")+' · '+esc(dt(r.at))+' · ('+r.x+', '+r.y+') · #'+r.eventId+'</small>').join("")+'</details>':'')+'<small>每镇每种每日一组，最近21份共同纪念；匿名显示，不影响私人蝶谱，不捕捉或消耗任何资源。</small></section>';
}
function butterflyHTML(w,place){
 const v=butterflyView(w),entries=place?v.entries.filter(s=>s.place===place):v.entries,locked=busy||playerTraveling()||heldKeys.size>0;
 if(!entries.length)return "";
 return '<section class="quest story-card" aria-label="溪谷蝴蝶观察手册"><div class="row"><h3>🦋 溪谷蝶谱</h3><span class="pill">'+v.count+'/'+v.total+'</span></div><p>晴天或多云时，三种原创蝴蝶每半小时换一个栖息格。找到当前停驻点，走近2个可通行格后记录，不捕捉、不消耗物品。</p>'+(v.complete?'<p>✓ 溪谷蝶谱完成！</p>':'')+entries.map(s=>'<div class="place-resident" id="butterfly-'+s.id+'" style="align-items:center;gap:9px"><span aria-hidden="true" style="font-size:24px;color:'+s.color+'">✿</span><div><b>'+esc(s.title)+' · '+esc(sites[s.place].name)+'</b><small>'+esc(s.hint)+' · 晴天或多云</small><small>'+(s.record?'✓ '+esc(dt(s.record.at))+' · #'+s.record.eventId+' · 实际坐标 ('+s.record.x+', '+s.record.y+')':s.point?'当前坐标 ('+s.point.x+', '+s.point.y+') · '+(s.near?"已经靠近":s.route!==null?s.route.length+" 格步行":"不可达"):'等待适合的时段、季节或天气')+'</small>'+(s.record?'<small>'+esc(s.note)+'</small>':'')+'<div class="actions">'+(s.point&&!s.record?'<button data-butterfly-go="'+s.id+'" '+(locked||s.near||!s.route?"disabled":"")+'>寻找'+esc(s.title)+'</button><button class="primary" data-butterfly-record="'+s.id+'" '+(locked||!s.near?"disabled":"")+'>记录'+esc(s.title)+'</button>':'')+'</div></div></div>').join("")+'<small>每种只需观察一次，记录为个人档案；蝶群不因旅人的记录而消失。地图在自然观察页显示可点击的蝶类标牌。</small></section>';
}
function driftBottleHTML(w){
 const v=driftBottleView(w),locked=busy||playerTraveling()||heldKeys.size>0,s=DRIFT_BOTTLES.find(s=>s.id===v.point?.id),next=DRIFT_BOTTLES.find(s=>s.id===v.next?.id);
 const status=v.point?(v.record?"今日札记已经收录":s.label+" · ("+v.point.x+", "+v.point.y+") · "+(v.near?"已在2格内":v.route?v.route.length+"格路线":"不可达")):"涨潮中，漂流瓶暂未出现";
 return '<section class="quest story-card" id="driftBottlePanel" aria-label="潮岸漂流札记"><div class="row"><h3>🍾 潮岸漂流札记</h3><span class="pill">'+v.count+'/3</span></div><p>每日退潮时，三个南岸地点按日轮换出现一封原创小镇札记。亲自走到瓶子2个合法通行格内拾取，个人记录不影响其他旅人。</p><p><b>'+esc(status)+'</b></p><small>'+(v.next?'下一次未收录：'+esc(dt(v.next.at))+' · '+esc(next.label):"三封札记已收齐。")+'</small><div class="actions"><button data-drift-go '+(locked||!v.route?.length?"disabled":"")+'>前往当前漂流瓶</button><button class="primary" data-drift-find '+(locked||!v.near||v.record?"disabled":"")+'>拾取漂流札记</button></div>'+DRIFT_BOTTLES.map(s=>{const r=v.history.find(r=>r.id===s.id);return '<article class="town-letter"><b>'+esc(s.label)+'</b>'+(r?'<div class="letter-paper"><b>'+esc(s.title)+'</b><p>'+esc(s.note)+'</p><small>'+esc(dt(r.at))+' · #'+r.eventId+' · ('+r.x+', '+r.y+')</small></div>':'<small>等待在退潮时实地拾取。</small>')+'</article>'}).join("")+'<small>原创匿名游戏札记，不代表真实居民发信；不增加背包、星币或API。</small></section>';
}
function tideSurveyHTML(w){
 const v=tideSurveyView(w),locked=busy||playerTraveling()||heldKeys.size>0,labels={low:"退潮",high:"涨潮"};
 const tideBar=(phase,record)=>'<div class="diary-fact" aria-label="'+labels[phase]+'实测栏"><div class="row"><b>'+labels[phase]+'</b><span class="pill">'+(record?"✓ 已实测":"待实测")+'</span></div><div role="img" aria-label="'+labels[phase]+'潮尺示意（虚构水位）" style="height:34px;position:relative;overflow:hidden;border:1px solid #7f9bb0;border-radius:5px;background:#a7a68b"><span style="position:absolute;left:0;bottom:0;right:0;height:'+(phase==="low"?"28":"78")+'%;background:#75b7c9"></span><span style="position:absolute;left:50%;top:2px;bottom:2px;width:4px;background:#d8d0a5;border-left:1px solid #685e40"></span></div><small>'+ (record?esc(dt(record.at))+' · '+esc(climateAt(record.at).weatherName)+' · #'+record.eventId+'<br>'+esc(TIDE_SURVEY_NOTES[phase]):"在同一潮尺测点亲自记录")+'</small></div>';
 const wait=v.records.length===1&&v.records[0].phase===v.phase?(v.tide.next>=(v.day+1)*1440?"今日已没有另一潮相，明日重新测绘。":"等待 "+esc(dt(v.tide.next))+" 切换另一潮相。"):"";
 const status=v.invalid?"凭证异常":v.completed?"🏅 潮岸测绘员":v.ready?"两项已收齐 · 待提交":v.records.length+"/2 项实测";
 return '<section class="quest story-card" id="tideSurveyPanel" aria-label="潮岸双潮相测绘"><div class="row"><h3>🌊 潮岸双潮相测绘</h3><span class="pill">'+status+'</span></div><p>在月影芦苇滩同一块安全岸道潮尺测点(45,38)，同一游戏日实地记录一次退潮、一次涨潮。收齐后回月湾码头提交（可跨日），领取一次潮岸测绘员纪念及'+v.reward+'星币。</p><p><b>当前 '+labels[v.phase]+'</b> · 今日退潮 '+esc(v.tide.today)+' · 下次切换 '+esc(dt(v.tide.next))+'</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px">'+["low","high"].map(id=>tideBar(id,v.records.find(r=>r.phase===id))).join("")+'</div>'+(v.expired?'<p class="tiny">上一次单项记录 '+esc(dt(v.expired.at))+' 未在当天配对，今日可重新测绘。</p>':"")+(wait?'<p class="tiny">'+wait+'</p>':"")+(v.completed?'<p class="meal-note">✓ 已提交第'+(v.completed.surveyDay+1)+'天的实测报告 · '+esc(dt(v.completed.at))+' · #'+v.completed.eventId+' · 已奖励'+v.reward+'星币</p>':v.ready?'<div class="actions"><button data-tide-survey-harbor '+(locked||v.nearHarbor||v.harborSteps===null?"disabled":"")+'>返回月湾码头</button><button class="primary" data-tide-survey-submit '+(locked||!v.canSubmit?"disabled":"")+'>提交双潮相报告</button></div>':'<div class="actions"><button data-tide-survey-go '+(locked||v.near||v.steps===null||v.invalid?"disabled":"")+'>前往潮尺测点'+(v.steps===null?"":v.near?" · 已到":" · "+v.steps+"格")+'</button><button class="primary" data-tide-survey-record '+(locked||!v.canRecord?"disabled":"")+'>记录当前'+labels[v.phase]+'</button></div>')+'<small>潮尺为游戏潮相示意，不是现实海洋测量。未配对的单项记录跨日失效；两项齐全可保留至任意日提交。无物品消耗，与潮汐实践课、钓鱼、采贝、自然手册独立，不调用模型。</small></section>';
}

function natureHTML(place=null){
 const v=natureView(W),entries=place?v.entries.filter(s=>s.place===place):v.entries;if(!entries.length)return "";
 const c=climateAt(W.minute);
 return (!place?tideSurveyHTML(W):"")+(!place||["lighthouse","reedbank","observatory"].includes(place)?driftBottleHTML(W):"")+butterflyHTML(W,place)+(!place?butterflyPairHTML(W):"")+(!place||place==="observatory"?starChartHTML(W)+starAtlasHTML(W)+residentStarNotebookHTML(W):"")+'<section id="natureGuide" class="collection-overview"><span class="eyebrow">个人自然档案</span><h3>🌿 自然观察手册</h3><p>已收录 '+v.count+'/'+v.total+' · '+esc(c.weatherName)+' · '+esc(dt(W.minute))+'</p><div class="farm-progress" role="progressbar" aria-label="自然观察进度" aria-valuenow="'+v.count+'" aria-valuemin="0" aria-valuemax="'+v.total+'"><i style="width:'+(v.count/v.total*100)+'%"></i></div><small>'+(v.complete?"🏅 自然观察家 · 全部景象已集齐！":v.mirrorComplete?"🏅 已集齐原11项景象！可继续收录远东溪谷。":v.snowlightComplete?"🏅 已集齐原10项景象！可继续收录月影潮镜。":v.fireflyComplete?"🏅 已集齐原9项景象！新景象可继续收录。":v.coastComplete?"🏅 已集齐原8项景象！新增季节景象可继续收录。":v.classicComplete?"🏅 自然观察家 · 已达成！扩展景象可继续收录。":"在正确天气及时段实际抵达地标3格内，记录小镇自然景象。收录经典5项获得徽章。")+'</small>'+(!place||["flowerSlope","waveDeck"].includes(place)?'<p class="tiny">远东溪谷 '+v.entries.filter(s=>["valley-dew","valley-dusk"].includes(s.id)&&s.record).length+'/2'+(v.valleyComplete?' · ✓ 溪谷晨昏纪念完成':'')+'</p>':'')+'</section><div class="passport-list">'+entries.map(s=>natureCard(s,!!place)).join("")+'</div><div class="actions"><button data-collection-tab="'+(place?"nature":"explore")+'">'+(place?"打开完整观察手册":"返回旅行图鉴")+'</button></div><p class="tiny">观察为游戏内景象记录，每种只收录一次，个人独立保存，无星币或API消耗。</p>';
}
function cafeChronicleHTML(v,reading){
 const delivery=r=>{
  const buyer=r.sale?(CHRONICLE_RESIDENTS[r.sale.buyerId]||"一位居民"):"";
  const stop=(label,detail,eventId)=>'<li><b>'+esc(label)+'</b><p>'+esc(detail)+'</p><div class="row"><small>真实事件 #'+eventId+'</small><button data-chronicle-locate="'+eventId+'" '+(busy?"disabled":"")+' aria-label="定位镇志记录 '+eventId+'">📍 定位地标</button></div></li>';
  return '<article class="letter-paper chronicle-page"><span class="eyebrow">一份蜜果面包 · '+esc(dt(r.loadedAt))+'</span><ol class="chronicle-route">'+stop("① 蜜糖面包坊 · 实际装载",dt(r.loadedAt)+"，蓝团领取蜜芽的1份代售面包。",r.loadEventId)+stop("② 云朵咖啡馆 · 实际送达",dt(r.arrivedAt)+"，蓝团抵达并卸下这份面包。",r.arrivalEventId)+(r.sale?stop("③ 实际成交与食用",dt(r.sale.at)+"，"+buyer+"购买并食用，向蜜芽支付 "+r.sale.price+" 星币，实际饱腹 +"+r.sale.satietyGained+"。",r.sale.eventId):'<li><b>③ 交易尚未核实</b><p>已送达；没有这份面包的真实成交记录。</p></li>')+'</ol></article>';
 };
 return '<section class="chronicle-entry"><div class="row"><h4>🍞 一份面包的旅程</h4><span class="pill">最近 '+v.deliveryCount+' 次实际送达</span></div><p class="tiny">居民独立库存中的面包沿蓝团的日程运输；只有实际送达才收录。售出后补记真实支付和用餐，未送达或退回不算完成。</p>'+(!v.deliveryCount?'<small>目前尚无可核实的送达纪事，等待居民自主生活。</small>':!reading?'<small>前往图书馆阅览完整供货与成交时间线。</small>':v.deliveries.map(delivery).join(""))+'</section>';
}
function libraryBookClubHTML(w,n=null){
 if(n&&!["bai","cheng"].includes(n.id))return "";
 const v=libraryBookClubView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 const books=v.entries.map(b=>'<article class="town-letter"><div class="row"><b>'+b.icon+' '+esc(b.title)+'</b><span class="pill">'+b.readers.length+'/2</span></div>'+(!b.readers.length?'<small>等居民实际阅读。</small>':b.readers.map(r=>'<small>'+esc(w.npcs.find(n=>n.id===r.readerId)?.name)+' · '+esc(dt(r.at))+' · 阅读 #'+r.eventId+' · 职业 #'+r.workId+(r.priorId?' · 接力 #'+r.priorId:'')+'</small>').join("<br>"))+(b.discussion?'<p class="meal-note">✓ '+esc(dt(b.discussion.at))+' · 图书馆自然交流 #'+b.discussion.eventId+' · 两份阅读 #'+b.discussion.baiId+' / #'+b.discussion.chengId+'</p>':b.readers.length===2?'<p class="tiny">✓ 两人分别完成阅读，等待在图书馆自然相遇交流。</p>':"")+'</article>').join("");
 return '<section class="profession-card" id="libraryBookClub" aria-label="月影共读书架"><div class="row"><b>📚 月影共读书架</b><span class="pill">'+v.count+'/6 阅读 · '+v.pairs+'/3 共读 · '+v.discussed+'/3 交流</span></div><p>开放后，白曦和橙璃在完成职业、图书馆实地空闲阅读半小时后，每日各记录一本；优先从对方先前已读的书选择。读报占用的半小时不会重复登记。两位都读过后，在图书馆实际自然碰面且闲暇聊天时，才会产生一次读后交流。</p><div class="actions"><button data-bookclub-go '+(locked||!v.path?.length?"disabled":"")+'>前往共读书架</button>'+(!v.opened?'<button class="primary" data-bookclub-open '+(locked||!v.near?"disabled":"")+'>开放月影共读书架</button>':"")+'</div>'+books+'<small>实际阅读自动记录，未读不虚构；可问两位居民「共读书架」或「共读交流」。不改变日程或星币，不调用模型。</small></section>';
}
function libraryNewsHTML(w,n=null){
 const readers=n?[n]:w.npcs.filter(x=>["bai","cheng"].includes(x.id));if(n&&!["bai","cheng"].includes(n.id))return "";
 const rows=readers.map(x=>({n:x,v:libraryNewsDiscussionView(w,x)})),count=rows.filter(x=>x.v.note).length,done=rows.filter(x=>x.v.record).length,locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="profession-card" aria-label="月影图书馆读报笔记"><div class="row"><b>📰 月影图书馆读报笔记</b><span class="pill">'+count+'/'+rows.length+' 位实际读报</span></div><p class="tiny">白曦和橙璃完成当天职业后，在图书馆实地休闲阅读半小时，才会各留下第一份已发行的镇报笔记。不是本人目击、不等于听小邮讲镇报。</p>'+rows.map(({n,v})=>{const r=v.note,d=v.record;return '<div class="diary-fact"><b>'+esc(n.name)+'</b>'+(r?'<p>'+esc(postalBulletinHeadline(w,r.fact))+'</p><small>'+esc(dt(r.at))+' · 读报 #'+r.eventId+' · 镇报 #'+r.issueId+' · 原消息 #'+r.fact.eventId+'</small>':'<small>尚未实际读报</small>')+(d?'<p class="meal-note">✓ 已参加镇报读书会 · '+esc(dt(d.at))+' · 好感 +'+d.gain+' · 私人记录 #'+d.eventId+'</p>':r?'<small>'+esc(!v.available?"等待本人在图书馆空闲阅读":!v.near?"到图书馆3格内即可交流":"本人正在图书馆阅读 · 可以交流")+'</small><div class="actions"><button data-library-news-go '+(locked||!v.path?.length?"disabled":"")+'>前往图书馆读书会</button><button class="primary" data-library-news-discuss="'+esc(n.id)+'" '+(locked||!v.ready?"disabled":"")+'>与'+esc(n.name)+'讨论镇报</button></div>':'')+'</div>'}).join("")+'<p class="tiny">镇报读书会 · 个人纪念 '+done+'/'+rows.length+'。每人一次固定交流，好感最多+3；不打断居民日程，不调用模型。可询问「镇报读书会」或「图书馆读报笔记」。</p></section>';
}
function chronicleHTML(){
 const v=libraryChronicleView(W),reading=v.near&&!playerTraveling();
 const chapter=c=>{
  const status={published:"已收录",unseen:"已建灯位 · 等待居民目击",unbuilt:"灯位尚未建成"}[c.status];
  return '<article class="chronicle-entry"><div class="row"><b>'+esc(c.title)+'</b><span class="pill">'+esc(status)+'</span></div>'+(c.status!=="published"?'<small>只有实际建成并被居民亲眼看见后才会加入镇志。</small>':!reading?'<small>到月影图书馆附近阅览 '+c.count+' 条署名记录。</small>':c.observations.map(r=>'<div class="letter-paper chronicle-page"><span class="eyebrow">'+(r.phase==="night"?"☾ 夜间见闻":"☀ 白天见闻")+' · '+esc(dt(r.at))+'</span><p>'+esc(r.observerName)+' '+(r.step?"经过此处时":"在附近活动时")+'，亲眼看见'+(r.phase==="night"?"拾光灯的蓝色光晕":"新建的拾光灯")+'。</p><small>目击者：'+esc(r.observerName)+' · 真实记录 #'+esc(r.eventId)+' · 灯道建设 #'+esc(r.buildEventId)+'</small><div class="actions"><button data-chronicle-locate="'+r.eventId+'" '+(busy?"disabled":"")+' aria-label="定位镇志记录 '+r.eventId+'">📍 定位历史见闻</button></div></div>').join(""))+'</article>';
 };
 return '<section class="quest chronicle-book" id="libraryChronicle"><div class="row"><h3>📚 月影镇志</h3><span class="pill">灯道 '+v.available+'/'+v.total+' 页已收录</span></div><p class="tiny">图书馆收录小镇实际发生的公共见闻。每页署名真实观察者；不记录私人聊天、旅人身份或虚构经历，不代表馆员白曦亲眼见过。</p>'+(!reading?'<p class="tiny">到月影图书馆3个可通行格内阅读正文。</p>':'<p class="tiny">已到图书馆 · 开放阅览</p>')+'<h4>✦ 月湾灯道见闻</h4>'+v.chapters.map(chapter).join("")+cafeChronicleHTML(v,reading)+'</section>';
}
function locateChronicleEvent(id){
 if(!W||busy||playerTraveling())return;
 const p=chronicleSite(W,id);if(!p){show("请到图书馆附近阅读可核实的镇志页面。");return}
 eventPin=p;eventPinKey="";eventPinRoute=null;setView("overview");updateEventLocationHUD();$("map").scrollIntoView({block:"start"});
}
function travelBookmarksHTML(){
 const v=travelBookmarkView(W),locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="place-card" id="travelBookmarks" aria-label="个人旅行书签"><div class="row"><h3>📍 旅行书签</h3><span class="pill">'+v.count+'/'+v.cap+'</span></div><p>收藏真正走到的位置，给常去的采集点、钓点或风景取个名字。返回时按现有道路实际步行，不瞬移。</p><div class="actions"><input id="bookmarkName" aria-label="书签名称" maxlength="16" placeholder="书签名称（可选）" value="'+esc(bookmarkDraft)+'" '+(locked||!v.canSave?"disabled":"")+'><button class="primary" data-bookmark-save '+(locked||!v.canSave?"disabled":"")+'>收藏当前位置</button></div><small>当前位置 ('+W.player.x+', '+W.player.y+') · '+(v.here?"已收藏":v.count>=v.cap?"书签已满，移除一个再添加":"可收藏")+'</small>'+v.entries.map((r,i)=>'<div class="place-service"><div><b>📍 '+esc(r.name)+'</b><small>('+r.x+', '+r.y+') · '+(r.steps===null?"暂无合法路线":r.steps===0?"已在此处":"步行 "+r.steps+" 格")+'</small></div><div class="actions"><button data-bookmark-go="'+esc(r.id)+'" '+(locked||r.steps===null||r.steps===0?"disabled":"")+' aria-label="返回'+esc(r.name)+'">返回</button><button data-bookmark-remove="'+esc(r.id)+'" '+(locked?"disabled":"")+' aria-label="移除'+esc(r.name)+'">移除</button></div></div>').join("")+'<p class="tiny">最多4处；个人和共享小镇分别保存，其他旅人不可见。</p></section>';
}
function coastFieldTripHTML(w,summary=false){
 const v=coastFieldTripView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 const tideLabel=v.tide.low?"退潮":"涨潮",when="当前"+tideLabel+" · "+v.weatherName+" · 下次潮位切换 "+dt(v.tide.next);
 const go='<button data-coast-trip-go '+(locked||v.steps===null||!summary&&v.steps===0?"disabled":"")+'>'+(summary?"去芦苇滩实地试试":"前往共同观察点")+(v.steps===null?" · 路线不可达":v.steps?" · "+v.steps+" 格":" · 已到")+'</button>';
 if(summary)return '<div class="profession-card"><b>🌊 课后自由探索</b><small>'+esc(when)+'</small><small>同一处岸边可以拾贝、观察潮镜，并在涨潮时钓鱼。</small><div class="actions">'+go+'</div></div>';
 const shellText={recorded:"今日已拾取 · 明日刷新",full:"背包已满",closed:"涨潮 · 等待退潮",approach:"退潮开放 · 尚未靠近",ready:"退潮开放 · 可拾取"}[v.shell.status];
 const mirrorText={recorded:"已收录 · #"+v.mirror.record?.eventId,closed:"等待晴天或多云的退潮时段",approach:"观察窗口开放 · 尚未靠近",ready:"观察窗口开放 · 可记录"}[v.mirror.status];
 const rows=v.fish.map(f=>{
  const status={waiting:"等待咬钩 · "+v.line.remaining+" 游戏分钟",full:"背包已满"+(f.active?" · 已锁定鱼线":""),reelApproach:"已咬钩 · 需靠近钓点",reel:"已咬钩 · 可收竿",otherLine:"已有"+(v.line.spot==="reedbank"?"同处其他鱼种":"另一钓点")+"鱼线",closed:f.hint,approach:"当前可选 · 尚未靠近",cast:"当前可选 · "+f.minutes+" 游戏分钟"}[f.status];
  const reel=f.active,verb=reel?"收竿":"抛竿 "+ITEMS[f.id].name;
  return '<div class="coast-trip-row"><div><b>'+ITEMS[f.id].icon+' '+ITEMS[f.id].name+'</b><small>'+esc(status)+'</small></div><button class="primary" data-fish-action="'+(reel?"reel":"cast")+'" data-spot="reedbank" data-item="'+f.id+'" '+(locked||!["cast","reel"].includes(f.status)?"disabled":"")+' aria-label="'+esc(verb+(reel?"（芦苇滩实地探索）":"（芦苇滩）"))+'">'+esc(verb)+'</button></div>';
 }).join("");
 return '<section class="quest story-card coast-trip" aria-label="芦苇滩实地探索"><div class="row"><h3>🌊 芦苇滩实地探索</h3><span class="pill">'+tideLabel+'</span></div><p>'+esc(when)+'</p><small>今日退潮 '+esc(v.tide.today)+' · 明日 '+esc(v.tide.tomorrow)+'</small><div class="actions">'+go+'<button data-collection-tab="nature">自然观察手册</button><button data-collection-tab="fish">钓鱼与鱼饵</button></div><div class="coast-trip-row"><div><b>🐚 潮音贝</b><small>'+esc(shellText)+' · 背包 '+v.shell.held+'</small></div><button class="primary" data-gather="shell" '+(locked||v.shell.status!=="ready"?"disabled":"")+'>采集潮音贝</button></div><div class="coast-trip-row"><div><b>🌊 月影潮镜</b><small>'+esc(mirrorText)+'</small></div><button class="primary" data-nature-observe="coast-mirror" '+(locked||v.mirror.status!=="ready"?"disabled":"")+' aria-label="记录月影潮镜">记录观察</button></div>'+rows+(v.line.spot==="reedbank"?'<p class="tiny">已锁定 '+ITEMS[v.line.item].name+' · '+esc(dt(v.line.readyAt))+' 后可收竿，潮位变化不取消鱼线。</p>':"")+'<p class="tiny">同一安全岸边（44,38）能进行以上活动。条件随世界变化；每次需主动操作，不自动收集或抛竿，不是新任务、没有额外奖励。</p></section>';
}
const residentLampReplaySelection={private:null,public:null};
let residentLampLiveWorld=null,residentLampLiveCache=null,residentLampPanelKey="";
function currentResidentLampLive(){
 if(!W||document.hidden)return null;
 if(worldMode==="public"){const v=residentLampPresenceView(presenceData,Date.now(),document.hidden);return v&&v.at>=W.minute?v:null}
 if(W!==residentLampLiveWorld){residentLampLiveWorld=W;residentLampLiveCache=residentLampLiveView(W)}
 return residentLampLiveCache;
}
function residentLampNames(w,ids){return ids.map(id=>w.npcs.find(n=>n.id===id)?.name||"居民").join(" × ")}
async function openResidentLampDetails(){
 if(!W||!currentResidentLampLive())return;
 const epoch=worldEpoch;if(worldMode==="public"&&(busy||!await getState()||epoch!==worldEpoch))return;
 openPlaceGuide("plaza");$("residentLampPanel")?.scrollIntoView({block:"nearest"});
}
function updateResidentLampLiveHUD(){
 const h=$("residentLampLiveHUD"),v=currentResidentLampLive();if(!h)return;
 h.hidden=!v;if(!v)return;
 const title="🏮 "+residentLampNames(W,v.ids)+" · 正在合作九灯",detail="星灯广场 · "+v.lit+"/9 盏亮 · "+v.moves.length+"/4 次实际翻灯 · "+dt(v.at)+" · #"+v.startId;
 if($("residentLampLiveTitle").textContent!==title)$("residentLampLiveTitle").textContent=title;
 if($("residentLampLiveDetail").textContent!==detail)$("residentLampLiveDetail").textContent=detail;
}
$("residentLampLiveOpen").onclick=openResidentLampDetails;
function residentLampGrid(cells,label){return '<div class="resident-lamp-grid" role="img" aria-label="'+esc(label)+'">'+cells.map(on=>'<span class="'+(on?"lit":"")+'" aria-hidden="true"></span>').join("")+'</div>'}
function residentLampReplayHTML(w,record){
 if(!record)return "";
 const step=record.step,who=step&&w.npcs.find(n=>n.id===step.residentId)?.name;
 return '<section id="residentLampReplay" class="resident-lamp-replay" aria-label="居民合阵历史回放"><div class="row"><b>⏪ 历史回放 · '+esc(dt(record.at))+'</b><button data-resident-lamp-replay-close>关闭回放</button></div><small>'+esc(residentLampNames(w,record.ids))+' · 完成 #'+record.eventId+' · 不代表当前现场</small>'+residentLampGrid(record.cells,"历史回放 "+record.lit+"盏点亮")+'<p><span class="pill">第 '+record.ply+'/'+record.total+' 步</span> '+(step?esc(who+" 翻 "+(step.cell+1)+" 号灯 · "+dt(step.at))+" · #"+step.eventId:"原始谜面 · "+esc(dt(record.startedAt)))+'</p><div class="actions"><button data-resident-lamp-replay-step="-1" '+(!record.ply?"disabled":"")+'>上一步</button><button class="primary" data-resident-lamp-replay-step="1" '+(record.ply===record.total?"disabled":"")+'>下一步</button><button data-resident-lamp-replay-reset '+(!record.ply?"disabled":"")+'>从头回放</button></div><small>只重放已完成棋局保存的四次操作，不推进时钟、移动角色或修改棋局。</small></section>';
}
function residentLampSpectatorHTML(w,n){
 const rows=residentLampHistory(w).filter(r=>r.watcher?.id===n?.id);if(!rows.length)return "";
 return '<section class="profession-card" aria-label="九灯观战笔记"><div class="row"><b>👀 九灯观战笔记</b><span class="pill">'+rows.length+' 场</span></div>'+rows.slice(0,3).map(r=>'<div class="diary-fact"><b>'+esc(dt(r.at))+' · '+esc(residentLampNames(w,r.ids))+'</b><small>在星灯广场('+r.watcher.x+','+r.watcher.y+') 连续停留半小时 · 开始 #'+r.startId+' → 完成 #'+r.eventId+'</small><p>亲眼见证九盏灯亮起，但没有参加翻灯。</p></div>').join("")+'<small>可以在附近问「九灯观战」。</small></section>';
}
function residentLampGameHTML(w){
 const v=residentLampView(w),locked=busy||playerTraveling()||heldKeys.size>0,active=currentResidentLampLive(),last=v.history[0],names=ids=>residentLampNames(w,ids);
 const choice=residentLampReplaySelection[worldMode],replay=choice?residentLampReplayView(w,choice.eventId,choice.ply):null;if(choice&&!replay)residentLampReplaySelection[worldMode]=null;
 residentLampPanelKey=worldMode+":"+(active?.startId||"none");
 const board=active?active.cells:last?lightPuzzleReplay(last.day,last.moves).cells:lightPuzzleReplay(Math.floor(w.minute/1440),[]).cells,watcher=active&&v.active?.startId===active.startId?v.active.watcher:null;
 return '<section id="residentLampPanel" class="profession-card" aria-label="居民合作九灯"><div class="row"><b>🏮 居民合作九灯</b><span class="pill">'+(active?"现场 · 2/4 翻灯":last?"历史 · 最近完成":"等待自然同场")+'</span></div><p>开放后，实际在广场闲暇、停驻且未交谈的两位居民可自行合作。各轮流翻灯，持续半小时并仍在原处才完成；离开、工作或交谈会中断。实际空闲的第三位居民在两端均停留原地时可完整观战。与旅人合阵独立。</p><div class="actions"><button data-resident-lamp-go '+(locked||!v.path?.length?"disabled":"")+'>前往居民合阵棋桌</button>'+(!v.opened&&!active?'<button class="primary" data-resident-lamp-open '+(locked||!v.near?"disabled":"")+'>开放居民合阵棋桌</button>':"")+'</div>'+residentLampGrid(board,board.filter(Boolean).length+"盏点亮")+(active?'<p class="meal-note">正在进行 · '+esc(names(active.ids))+' · 实际已翻 '+active.moves.map(i=>i+1).join("、")+' 号灯 · #'+active.startId+'</p>':last?'<p class="meal-note">历史完成 · '+esc(names(last.ids))+' · '+esc(dt(last.at))+' · 实际4次翻灯 '+last.moves.map(i=>i+1).join("、")+' · #'+last.eventId+'</p><button data-resident-lamp-replay-id="'+last.eventId+'">回放最近完成的棋局</button>':'<small>尚未完成实际对局。</small>')+(watcher?'<p class="tiny">👀 开场时在旁：'+esc(w.npcs.find(n=>n.id===watcher.id)?.name||"居民")+'，尚未完成观战。</p>':!active&&last?.watcher?'<p class="tiny">👀 完整观战：'+esc(w.npcs.find(n=>n.id===last.watcher.id)?.name||"居民")+'（未参加翻灯，#'+last.eventId+'）</p>':"")+(v.history.length?'<details><summary>最近完成的居民合阵 '+v.history.length+'/7</summary>'+v.history.map(r=>'<div class="row"><small>'+esc(names(r.ids))+' · '+esc(dt(r.at))+' · #'+r.startId+' → #'+r.eventId+(r.watcher?' · 观战 '+esc(w.npcs.find(n=>n.id===r.watcher.id)?.name||"居民"):'')+'</small><button data-resident-lamp-replay-id="'+r.eventId+'" aria-label="回放棋局 #'+r.eventId+'">回放</button></div>').join("")+'</details>':"")+residentLampReplayHTML(w,replay)+'<small>可问参加居民「居民合阵」，问旁观者「九灯观战」。无额外奖励、日程改变或API。</small></section>';
}
function parkSeasonHTML(w,n=w.npcs.find(n=>n.id==="xi"),atPark=false){
 if(n?.id!=="xi")return "";
 const shares=parkSeasonShares(w),rows=parkSeasonHistory(w,n),opened=parkSeasonOpen(w),near=landmarkNear(w.player,"park"),locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="profession-card" aria-label="汐舟银杏四季手记"><div class="row"><b>🍂 汐舟的银杏四季手记</b><span class="pill">'+rows.length+'/4 季亲历</span></div><small>实地开放观察牌后，晴天或多云的午间散步，汐舟实际在银杏公园停留半小时后记录当季银杏。原工作、需求与聊天优先，不保证到访。</small>'+Object.entries(PARK_SEASONS).map(([season,s])=>{const r=rows.find(r=>r.season===season),share=r?shares.find(x=>x.noteId===r.eventId):null;return '<div class="row"><small>'+s.icon+' '+esc(s.title)+' · '+(r?'✓ '+esc(dt(r.at))+' · '+esc(climateAt(r.at).weatherName)+' · #'+r.eventId+'<br>'+esc(s.note)+(share?'<br>💬 已向 '+esc(w.npcs.find(n=>n.id===share.listenerId).name)+' 分享 · #'+share.eventId:'<br>尚未向邻居分享'):"尚未亲历")+'</small></div>'}).join("")+'<small>'+(opened?'已开放 · 等待汐舟真实亲历':'尚未开放 · 可到银杏公园实地开放')+'</small><div class="actions">'+(atPark?'<button data-hobby-profile="xi">查看汐舟档案</button>':'<button data-park-season-place>查看银杏公园</button>')+(!opened?'<button class="primary" data-park-season-open '+(locked||!near?'disabled':'')+'>开放银杏四季观察牌</button>':'')+'</div><small>可问汐舟「银杏四季手记」，也可向汐舟或听过见闻的邻居问「银杏见闻分享」。</small></section>';
}
function parkSeasonHeardHTML(w,n){
 if(n.id==="xi")return "";
 const rows=parkSeasonShares(w).filter(r=>r.listenerId===n.id);
 return rows.length?'<section class="profession-card" aria-label="听闻的银杏手记"><div class="row"><b>💬 听闻的银杏手记</b><span class="pill">'+rows.length+' 次分享</span></div>'+rows.map(r=>'<small>'+esc(dt(r.at))+' · 汐舟分享「'+esc(PARK_SEASONS[r.season].title)+'」· #'+r.eventId+'（亲历 #'+r.noteId+'，听闻而非亲历）</small>').join("<br>")+'<small>可问「银杏见闻分享」。</small></section>':"";
}
function landmarkHobbyHTML(w,place){
 if(!w.npcs.some(n=>hobbySpec(n)?.places.includes(place))&&!Object.hasOwn(ARTIST_LANDSCAPES,place))return "";
 const rows=landmarkHobbyVisits(w,place);
 return '<section class="profession-card" aria-label="居民休闲足迹"><div class="row"><b>🍃 居民休闲足迹</b><span class="pill">近7游戏日 · '+rows.length+' 份</span></div><p class="tiny">这里真实完成的半小时体验（自主爱好、现场写生与现场观画），最多显示最近6份。不把职业创作、展出、计划、路过或听闻冒充亲历。</p>'+(rows.length?rows.map(r=>'<div class="place-resident"><div><b>'+esc(r.icon)+' '+esc(r.name)+' · '+esc(r.label)+'</b><small>'+esc(dt(r.at))+' · 实际停留30分钟 · #'+r.eventId+' · '+(r.source==="event"?"近期世界记录":"原始居民记忆")+(r.exhibitId?' · 展出凭证 #'+r.exhibitId:"")+'</small></div><button data-hobby-profile="'+esc(r.npcId)+'" data-hobby-activity="'+esc(r.activity||"hobby")+'" data-hobby-event="'+r.eventId+'" aria-label="查看'+esc(r.name)+'居民档案'+(r.activity?' · #'+r.eventId:"")+'">'+(r.activity==="sketch"?"查看写生画册":r.activity==="artView"?"查看亲历记忆":"查看档案")+'</button></div>').join(""):'<small>近期暂无上述三类经核验的体验。等居民真正完成活动再来看看。</small>')+'</section>';
}
function landmarkResidentFlowHTML(w,id,flow){
 const rows=flow.crossings.slice(0,12);
 const name=id=>w.npcs.find(n=>n.id===id)?.name||"居民";
 const summary=flow.observedResidents?flow.observedResidents+" 位居民 · 最长 "+flow.observedMinutes+" 游戏分钟轨迹":"暂无可核实轨迹";
 return '<section class="profession-card" aria-label="地标居民出入动态"><div class="row"><b>👣 地标居民真实出入</b><span class="pill">'+flow.crossings.length+' 次出入</span></div><p class="tiny">'+esc(summary)+'。仅记录真实进入或离开地标3个合法通行格内的微步；经过不等于停下来。每条时间为所属半小时，不是精确时刻。</p>'+(rows.length?rows.map(r=>'<div class="place-resident"><div><b><span style="color:'+(r.kind==="enter"?"#9de2bd":"#e2b284")+'">'+(r.kind==="enter"?"↘ 进入":"↗ 离开")+'</span> · '+esc(name(r.id))+'</b><small>'+esc(dt(r.at-30))+' → '+esc(dt(r.at))+' · 实际边界格 ('+r.point.x+','+r.point.y+')</small></div><button data-guide-observe="'+esc(r.id)+'">观察现在</button></div>').join(""):'<small>'+(flow.observedResidents?"最近可核实轨迹内未见出入。":"待居民实际推进后，即可看到出入。")+'</small>')+(flow.crossings.length>12?'<small>仅显示最近12次边界变化。</small>':'')+'</section>';
}
function bayShelterHTML(w){
 const g=placeGuide(w,"bayShelter"),v=bayShelterOpen(w),locked=busy||playerTraveling()||heldKeys.size>0;
 if(!g)return '<div class="empty">雨亭不可用。</div>';
 const residents=w.npcs.filter(n=>["xi","ye"].includes(n.id));
 const names=new Map(residents.map(n=>[n.id,n.name]));
 const history=w.events.filter(e=>e.at>=w.bayShelterOpenedAt&&e.at<=w.minute&&(e.eventType==="arrival"&&e.placeId==="bayShelter"&&names.has(e.npcId)||e.location==="bayShelter"&&Array.isArray(e.dialogue)&&[...new Set(e.dialogue.map(l=>l.id))].sort().join("|")==="xi|ye")).slice(-6).reverse();
 return '<section class="place-card" id="bayShelterPanel" aria-label="湾畔雨亭"><div class="row"><h3>☂ 湾畔雨亭</h3><span class="pill">'+(v?"已开放":"尚未开放")+'</span></div><p>码头与观星台之间的遮雨亭。开放后，汐舟和夜铃只在雨雪闲暇、仍需陪伴时自主沿道路前来。工作、休息与真实需求优先，不会强制交流或瞬移。</p><canvas id="placePreview" class="place-preview" width="320" height="192" aria-label="湾畔雨亭地图剪影"></canvas><div class="actions"><button data-guide-go="bayShelter" '+(locked||g.near||g.distance===null?"disabled":"")+'>走到雨亭</button>'+(!v?'<button class="primary" data-bay-shelter-open '+(locked||!g.near?"disabled":"")+'>开放雨亭</button>':'')+'</div>'+residents.map(n=>'<div class="diary-fact"><b>'+esc(n.name)+'</b> · 社交 '+residentSocialLevel(n)+'/100 · 饱腹 '+residentSatiety(n)+'/100<small>'+esc(n.destination==="bayShelter"?"实际在途 · 尚未抵达":n.location==="bayShelter"&&n.x===sites.bayShelter.x&&n.y===sites.bayShelter.y&&!n.destination?"已真实抵达雨亭":"现在位于"+(sites[n.location]?.name||"小镇街道"))+'</small></div>').join("")+'<h4>近期实际见闻</h4>'+(history.length?history.map(e=>'<div class="diary-fact"><b>'+esc(dt(e.at))+' · #'+e.id+'</b><small>'+esc(e.text)+'</small></div>').join(""):'<p class="tiny">'+(v?"等待实际抵达和交流。":"在雨亭3个合法格内开放，无花费，不改变原有印章进度。")+'</p>')+'</section>';
}
function bindBayShelter(root=document){root.querySelectorAll("[data-bay-shelter-open]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size&&landmarkNear(W.player,"bayShelter")&&!bayShelterOpen(W))act("bayShelterOpen",{operation:"open"})})}
function marketMealHTML(w,place){
 const v=marketMealView(w),r=v.parcel,locked=busy||playerTraveling()||heldKeys.size>0;
 const status=r?.phase==="eaten"?v.recipient+"已实际用餐 · 饱腹 +"+r.gain:r?.phase==="transit"?r.arrivalId?"小邮已真实到过集市 · 等待饥饿居民":"小邮正在代运 · 尚未确认抵达":r?.phase==="shelf"?"面包坊餐架有1份 · 等待实际邮路":"餐架空闲";
 const own=r&&v.receipt?.worldEventId===r.stockId?"你的捐赠 · ":"",rows=r?[["捐赠入架",r.stockedAt,r.stockId],["小邮实际装载",r.loadedAt,r.loadId],["真实抵达集市",r.arrivedAt,r.arrivalId],["居民真实用餐",r.mealAt,r.mealId]].filter(x=>Number.isSafeInteger(x[1])&&Number.isSafeInteger(x[2])).map(x=>'<div class="market-meal-step"><b>'+esc(x[0])+'</b><small>'+esc(dt(x[1]))+' · #'+x[2]+'</small></div>').join(""):"";
 return '<section id="marketMealPanel" class="place-card" aria-label="夕市爱心面包"><div class="row"><h3>🍞 夕市爱心面包</h3><span class="pill">'+esc(r?.phase==="eaten"?"已吃下":r?.phase==="transit"?"运送中":r?.phase==="shelf"?"待领取":"空闲")+'</span></div><p>捐赠1份自己的面包，小邮沿晚间邮路送给集市饥饿居民；不动居民库存。</p><div class="diary-fact"><b>'+esc(own+status)+'</b></div><div class="market-meal-timeline">'+rows+'</div>'+(place==="bakery"?'<div class="actions"><button class="primary" data-market-meal-donate '+(locked||!v.eligible?"disabled":"")+'>捐赠1份 · 背包 '+v.held+'</button></div><p class="tiny">'+esc(v.reason||(!v.near?"请走到面包坊附近。":v.held<1?"请先购买1份蜜果面包。":"自愿捐赠，不消耗额外星币。"))+'</p>':'<div class="actions"><button data-guide-go="bakery" '+(locked?"disabled":"")+'>前往面包坊</button></div>')+'</section>';
}
function marketBreadHTML(w,place){
 const v=marketBreadView(w),r=v.parcel,locked=busy||playerTraveling()||heldKeys.size>0,sold=r?.phase==="sold",returned=r?.phase==="returned";
 const oldReceipt=(sold||returned)&&Math.floor(r.finishedAt/1440)<v.window.day,baseStatus=sold?(w.npcs.find(n=>n.id===r.buyerId)?.name||"居民")+" 实际买下并用餐":returned?"余量面包已真实归回":r?.phase==="transit"?r.arrivalId?"实际抵达过集市 · 待售":"小邮已装载 · 尚未抵达":v.window.state==="unverified"?"代售记录需核实":v.opened?"等待晚间邮路与实际余量":"免费开放后等待实际邮路",status=(oldReceipt?"上次 · ":"")+baseStatus;
 const window=v.window,forecast=window.state==="waiting"?"下次检查："+(Math.floor(window.next/1440)===window.day?"今日":"明日")+" 19:00 · 仅在实际余量与邮路满足时装载"+(window.missing?"；当前距5份差"+window.missing+"份":"")+(window.charityPending?"；当前有爱心餐优先":""):window.state==="held"?"本份尚未成交或归回，不会另装一份。":window.state==="unverified"?"未核实记录前不新装面包。":"";
 const proof=r?'<div class="market-bread-proof" aria-label="真实代售凭证"><small>装载 #'+r.loadId+(r.arrivalId?' · 抵达 #'+r.arrivalId:'')+'</small>'+(r.finishId?'<small>'+(sold?'成交':'归回')+' #'+r.finishId+' · '+esc(dt(r.finishedAt))+'</small>':'')+'</div>':"";
 return '<section class="place-card" id="marketBreadPanel" aria-label="夕市居民面包代售"><div class="row"><h3>🍞 居民面包代售</h3><span class="pill">'+(v.opened?"已开放":"未开放")+'</span></div><div class="diary-fact market-bread-result'+(sold?' market-bread-sold':'')+'"><b>'+esc(status)+'</b>'+(sold?'<span class="market-bread-gain">饱腹 +'+r.gain+' · 实付3星币</span>':'')+proof+'</div>'+(place==="bakery"?'<p class="tiny" aria-label="面包坊实际余量">面包坊实存 '+v.bread+' · 至少保留 '+v.reserve+' · 代售在途 '+Number(r?.phase==="transit")+'</p>'+(forecast?'<p class="tiny" aria-label="代售下一检查">'+esc(forecast)+'</p>':""):"")+'<p class="tiny">保留至少4份居民面包，晚间顺路代售1份，蜜芽收2、小邮收1星币。爱心餐优先；未售归回，旅行者无需付费。</p>'+(!v.opened&&place==="bakery"?'<div class="actions"><button class="primary" data-market-bread-open '+(locked||!v.near?"disabled":"")+'>免费开放代售</button></div>':'')+'</section>';
}
function placeGuideHTML(){
 if(guidePlace==="bayShelter")return bayShelterHTML(W);
 const g=placeGuide(W,guidePlace);if(!g)return '<div class="empty">暂无有效地标</div>';
 const moving=playerTraveling(),disabled=busy||moving;
 const status=moving?"旅行者正在行走":g.near?"已到地标附近 · 可互动":g.distance===null?"暂无可通行路线":"沿合法道路步行 "+g.distance+" 格";
 const flow=landmarkResidentFlow(W,g.id),stay=n=>{const r=flow.local.find(x=>x.id===n.id);return r?.minutes?"<small>已确认连续在地标附近 ≥ "+r.minutes+" 游戏分钟</small>":r?.observed?"<small>尚无完整半小时在附近的记录</small>":"<small>停留时长尚未观测</small>"};
 const card=(n,arriving=false)=>'<div class="place-resident"><div><b>'+esc(n.name)+'</b><small>'+esc(arriving?"正在前往 · "+n.tiles+" 格未抵达":(n.destination?"附近经过 · 前往 "+(sites[n.destination]?.name||"小镇"):(actionNames[n.action]||n.action)+" · 距地标 "+n.tiles+" 格"))+'</small>'+(!arriving?stay(n):"")+'</div><button data-guide-observe="'+esc(n.id)+'">观察 '+esc(n.name)+'</button></div>';
 const tv=tourView(W),tourHint=tv.next?.id===g.id?'<div class="actions"><span class="pill">漫游第 '+(tv.count+1)+' 站</span><button data-tour-stop="'+g.id+'" '+(disabled||!g.near?"disabled":"")+'>记录此站</button><button data-collection-tab="quests">漫游进度</button></div>':"";
 return (["bakery","market"].includes(g.id)?marketMealHTML(W,g.id)+marketBreadHTML(W,g.id):"")+(g.id==="workshop"?workshopCircuitHTML(W):"")+(DISTRICT_STORY.places.includes(g.id)?'<div class="actions"><button data-district-open>橙璃的街区生活档案</button></div>':"")+(g.id==="atelier"?flowerStandHTML(W)+recipeHTML(W.player.inventory||{},RECIPES.moonBouquet):"")+(g.id==="postoffice"?postSortHTML(W):"")+(g.id==="meadow"?petPerchHTML(W):"")+(g.id==="pond"?residentBenchHTML(W):"")+(g.id==="plaza"?streetCareHTML(W)+portableRationHTML(W)+residentLampGameHTML(W):"")+'<section class="place-card"><span class="eyebrow">'+esc(g.area)+' · 地标详情</span><h3>'+g.icon+' '+esc(g.name)+'</h3><p>'+esc(g.desc)+'</p><canvas id="placePreview" class="place-preview" width="320" height="192" aria-label="地标地图剪影"></canvas><div class="place-status"><span class="pill">'+esc(status)+'</span><span class="pill">'+(g.stamp?"✓ 已盖章":"尚未盖章")+'</span></div><div class="actions"><button class="primary" data-guide-go="'+g.id+'" '+(disabled||g.distance===null||g.distance===0?"disabled":"")+'>前往 '+esc(g.name)+'</button><button data-explore-stamp="'+g.id+'" '+(disabled||!g.near||g.stamp?"disabled":"")+' aria-label="为'+esc(g.name)+'盖章">盖章</button><button data-collection-tab="explore">旅行图鉴</button></div>'+(g.stamp?'<small class="tiny">盖章记录 #'+g.stamp.eventId+' · '+esc(dt(g.stamp.at))+'</small>':'<small class="tiny">实际抵达地标3个可通行格范围后可盖章。</small>')+tourHint+'</section>'+(g.id==='library'?islandChartHTML(W)+libraryBookClubHTML(W)+libraryTrailHTML()+chronicleHTML()+libraryNewsHTML(W):'')+(['postoffice','plaza','lighthouse'].includes(g.id)?postRelayHTML():'')+(['lighthouse','observatory'].includes(g.id)?towerSignalHTML():'')+(g.id==='harbor'?harborNoteHTML(W)+harborBreakHTML(W)+harborCatchHTML(W):'')+(g.id==='cafe'?cafeStoryHTML(W)+cafeCargoPlaceHTML(W):'')+(g.id==='bakery'?bakeryDonationHTML(W)+bakerySurplusHTML(W)+bakeryLabHTML(W,true)+bakeryRetailHTML(W):'')+(g.id==='market'?artistExhibitHTML(W):'')+(g.id==='orchard'?residentFruitHTML(W)+farmSeedSavingHTML(W)+orchardWeatherHTML(W):'')+(["reedbank","harbor"].includes(g.id)?tideSurveyHTML(W):"")+(g.id==="reedbank"?coastFieldTripHTML(W):natureHTML(g.id))+forestPlaceVisitors(W,g.id)+(g.id==="park"?parkSeasonHTML(W,undefined,true):"")+landmarkHobbyHTML(W,g.id)+(g.id==="flowerSlope"?valleyResidentProfile(W,W.npcs.find(n=>n.id==="hui"),true):"")+(g.id==="atelier"?artistGalleryHTML(W,W.npcs.find(n=>n.id==="hui")):"")+(g.id==="workshop"?workshopRepairHTML(W,W.npcs.find(n=>n.id==="shi")):"")+'<h3>这里可以做什么</h3>'+g.services.filter(([t])=>worldMode==="public"||!["coop","players"].includes(t)).map(([tab,title,desc])=>'<div class="place-service"><div><b>'+esc(title)+'</b><small>'+esc(desc)+'</small></div><button data-guide-service="'+tab+'" aria-label="打开'+esc(title)+'">打开</button></div>').join("")+'<p class="tiny">快捷入口不直接购买、领取或完成任务，原有距离和库存校验仍适用。</p><h3>附近居民 · '+g.local.length+'</h3><div class="place-people">'+(g.local.length?g.local.map(n=>card(n)).join(""):'<div class="empty">当前没有居民在地标3个可通行格内。</div>')+'</div><h3>正在前往 · '+g.coming.length+'</h3><div class="place-people">'+(g.coming.length?g.coming.map(n=>card(n,true)).join(""):'<div class="empty">当前没有居民在远处向这里移动。</div>')+'</div>'+landmarkResidentFlowHTML(W,g.id,flow);
}
function drawPlacePreview(){
 const preview=$("placePreview");if(!preview||!W)return;
 const p=sites[guidePlace],g=preview.getContext("2d");if(!p||!g)return;
 // The same original map, seasonal artwork and building geometry; no synthetic NPC image.
 updateGroundSeason(climateAt(W.minute).season);
 const width=320,height=192,sw=400,sh=240,x=clamp(p.x*T+16-sw/2,0,ground.width-sw),y=clamp(p.y*T+16-sh*.8,0,ground.height-sh);
 g.imageSmoothingEnabled=false;g.clearRect(0,0,width,height);g.drawImage(ground,x,y,sw,sh,0,0,width,height);
 const px=(p.x*T+16-x)*width/sw,py=(p.y*T+16-y)*height/sh;g.lineWidth=2;g.strokeStyle="#fbe6a7";g.beginPath();g.arc(px,py,11,0,Math.PI*2);g.stroke();
}

function professionReportHTML(w,v=professionWitnessView(w).review){
 const locked=busy||playerTraveling()||heldKeys.size>0;
 const notes=v.notes.map(r=>'<small>✓ '+esc(r.name)+' · '+esc(r.label)+' · '+esc(dt(r.at))+' · #'+r.eventId+'</small>').join("");
 return '<section class="quest story-card" aria-label="橙璃职业访学"><div class="row"><h3>🔎 橙璃的职业访学</h3><span class="pill">'+(v.record?"🏅 职业访学者":v.count+'/'+v.total+' 份见闻')+'</span></div><p>橙璃想把不同居民的实地工作见闻整理成一份报告。先收录三位不同居民，再在她实际空闲时走近交流，每人一次，好感最多+4。</p><div class="report-notes">'+notes+'</div>'+(v.record?'<div class="letter-paper chronicle-page"><b>职业访学纪念 · 好感 +'+v.record.gain+'</b><p>'+esc(professionReportReply(v))+'</p><small>'+esc(dt(v.record.at))+' · #'+v.record.eventId+'</small></div>':v.ready?'<div class="actions"><button data-profession-review-go '+(locked||!v.available||v.near?"disabled":"")+'>前往空闲橙璃</button><button class="primary" data-profession-review '+(locked||!v.canReview?"disabled":"")+'>与橙璃整理访学报告</button><button data-guide-observe="cheng">观察橙璃</button></div><small>'+(v.available?(v.near?"已在橙璃附近 · 可以交流":"橙璃当前空闲，走近3个可通行格内交流"):"橙璃暂时忙碌，等她实际停下休闲。")+'</small>':'<small>还需 '+(v.total-v.count)+' 位真实职业见闻；下方可查看当前工位。</small>')+'<p class="tiny">报告是私人纪念，不会更改居民日程、不发星币、不调用API。</p></section>';
}
async function goProfessionReview(){
 if(!W||busy||playerTraveling()||heldKeys.size)return;
 const v=professionWitnessView(W).review,n=W.npcs.find(n=>n.id==="cheng");if(!v.ready||!v.available||v.record)return;
 const path=mapLegalRadiusRoute(W.player,n,3);if(path?.length){setView("follow");await act("move",path.at(-1))}
}
function professionWitnessHTML(){
 const v=professionWitnessView(W),locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="collection-overview"><div class="row"><h3>📝 星灯职业见闻册</h3><span class="pill">'+v.count+'/'+v.total+' 位</span></div><p>寻找正在实际工作而不是走路、休整或交谈的居民。亲自走到正确工位3个可通行格内即可记录一次职业见闻；当日职业完成度只是观察时刻的真实状态，不代表已完成工作。</p><small>'+(v.count===v.total?"🏅 星灯生活观察家 · 已集齐！":"不改变居民日程，不发星币、不消耗API。")+'</small></section>'+professionReportHTML(W,v.review)+'<div class="passport-list">'+v.entries.map(r=>{
 const at=r.record,place=at?sites[at.placeId]:r.active?sites[r.placeId]:null;
 return '<article class="passport-stamp '+(at?"visited":"")+'"><span class="stamp-icon">'+(at?"✓":r.icon)+'</span><div><b>'+esc(r.name)+' · '+esc(r.label)+'</b><p>'+(at?'已收录 · '+esc(dt(at.at))+' · '+esc(place.name)+' · 当时 '+at.minutes+'/60 分钟 · #'+at.eventId:r.active?'正在实际工作 · '+esc(place.name)+' · '+r.minutes+'/60 分钟':'当前未在工位工作，等待日程')+'</p></div><div class="actions">'+(at?'<span class="pill">已收藏</span>':r.active?'<button data-witness-go="'+r.id+'" '+(locked||r.near?"disabled":"")+'>前往'+esc(r.name)+'工位</button><button class="primary" data-witness-record="'+r.id+'" '+(locked||!r.near?"disabled":"")+'>记录'+esc(r.name)+'见闻</button>':'<button data-guide-observe="'+r.id+'">查看'+esc(r.name)+'当前行动</button>')+'</div></article>';
 }).join("")+'</div><div class="actions"><button data-collection-tab="explore">返回旅行图鉴</button></div>';
}
async function goProfessionWitness(id){
 if(!W||busy||playerTraveling()||heldKeys.size)return;
 const r=professionWitnessView(W).entries.find(e=>e.id===id);if(!r?.active||r.record)return show("居民当前没有可记录的实际职业活动。");
 const path=mapLegalRadiusRoute(W.player,sites[r.placeId],3);if(path===null)return show("暂无可通行路线",true);if(!path.length)return show("已在工位附近，可以记录。");
 setView("follow");await act("move",path.at(-1));
}
function benchPairHTML(){
 if(worldMode!=="public"||!W.benchPair)return "";
 const v=W.benchPair,active=restBenchCurrent(W),locked=busy||playerTraveling()||heldKeys.size>0,bench=REST_BENCHES[v.bench],remaining=Math.max(0,Math.ceil((v.remainingMs||0)/1000));
 const journey=benchPairJourney(W);
 const journeyText=journey?.kind==="route"?(journey.standingUp?"离开当前长椅，已收录的风景仍保留。":"沿可通行路线前往。"):journey?.kind==="seat"?"已抵达目标长椅；先明确坐下，再同意共同小憩。":journey?.kind==="seated"?"你已坐在目标长椅；请同步后独立同意。":journey?.kind==="unreachable"?"暂无可通行路线。":"";
 const journeyAction=journey?.kind==="route"?'<button data-bench-go="'+journey.bench+'" '+(locked?"disabled":"")+'>'+ (journey.standingUp?"起身并前往":"前往")+esc(bench.name)+' · '+journey.distance+'格</button>':journey?.kind==="seat"?'<button data-bench-op="'+journey.operation+'" data-bench="'+journey.bench+'" '+(locked?"disabled":"")+'>'+ (journey.operation==="relax"?"同坐前自由小憩":"同坐前先坐下")+'</button>':"";
 const status=v.complete?(v.joined?"✓ 今日我的同坐纪念":"今日已有旅人完成"):v.count===1?(v.waitingMine?"你正在等候":"另一位旅人已登记"):"尚未登记";
 const op=v.waitingMine?"cancel":v.count===1?"confirm":"start",label=op==="cancel"?"取消同坐登记":op==="confirm"?"同意共同小憩":"登记同坐意愿";
 const allow=op==="cancel"||op==="start"&&!!active||op==="confirm"&&!!active&&active.id===v.bench&&v.ready&&remaining>0;
 return '<section class="quest story-card" id="coop-bench" aria-label="双旅人同坐纪念"><div class="row"><h3>🪑 双旅人同坐纪念</h3><span class="pill">'+esc(status)+'</span></div><p>两位在线旅人实际在同一张长椅坐下，分别确认，留下共同小憩纪念。每镇每游戏日最多一组，首次静坐或自由小憩皆可。</p><p>'+ (bench?esc(bench.name)+" · ":"")+(v.eventId?'#'+v.eventId:v.count===1?"登记约 "+remaining+" 秒":"选一张长椅坐下")+'</p><small>'+ (v.count===1&&!v.waitingMine&&!v.ready?"需在同一长椅实际坐下；等待者必须仍保持原坐姿、在线。":active?"你正在"+esc(REST_BENCHES[active.id].name)+"静坐。":"请实际走到长椅所在格并坐下。")+'</small>'+(journeyText?'<p class="tiny">'+esc(journeyText)+'</p>':"")+'<div class="actions">'+journeyAction+'<button data-bench-pair-sync '+(locked?"disabled":"")+'>同步同坐纪念</button><button class="primary" data-bench-pair-op="'+op+'" '+(locked||v.complete||!allow?"disabled":"")+'>'+label+'</button></div><small>首次记录个人风景会结束坐姿；请先完成共同小憩纪念，再记录个人风景，否则原登记失效，须重新坐下并登记。起身或重新坐下、离线、登记到期后不能确认；取消后可重新登记。不公开参与者名单、不增加星币、好感或API。</small><div class="chest-item"><b>我的同坐纪念 · '+v.history.length+' 份</b>'+(v.history.length?v.history.slice(0,7).map(r=>'<p>'+esc(REST_BENCHES[r.bench].name)+' · '+esc(dt(r.at))+' · #'+r.eventId+'</p>').join(""):"<p>暂无</p>")+'<small>保留最近28场公共纪念中的本人记录。</small></div></section>';
}
function restBenchHTML(){
 const picnic=picnicView(W),v=restBenchView(W),locked=busy||playerTraveling()||heldKeys.size>0,companion=!!travelPetVisual(W);
 const cards=v.benches.map(b=>{
  const active=v.active?.id===b.id,record=b.record,relax=active&&v.active.relax===true,status=active?(relax?"自由小憩中":v.active.ready?"可以记录":"静坐中 · 余 "+v.active.remaining+" 分钟"):record?"✓ 已记录":b.near?"已达长椅":"尚未抵达";
  const note=record?'<p>'+esc(b.note)+'</p><small>'+esc(dt(record.at))+' · '+esc(climateAt(record.at).weatherName)+' · #'+record.eventId+'</small>':'<p class="tiny">'+(active?"请留在当前位置，正常推进世界时间即可。":"实际走到椅子所在格，再明确选择坐下。")+'</p>';
  const actions=active?(relax?"":'<button class="primary" data-bench-op="finish" data-bench="'+b.id+'" '+(locked||!v.active.ready?"disabled":"")+'>记录'+esc(b.short)+'风景</button>')+'<button data-bench-op="cancel" data-bench="'+b.id+'" '+(locked?"disabled":"")+'>'+ (relax?"起身离开":"结束静坐")+'</button>':'<button data-bench-go="'+b.id+'" '+(locked||b.near?"disabled":"")+'>前往'+esc(b.name)+'</button><button class="primary" data-bench-op="'+(record?"relax":"start")+'" data-bench="'+b.id+'" '+(locked||!b.near||v.active?"disabled":"")+'>'+ (record?"在"+esc(b.name)+"自由小憩":"在"+esc(b.name)+"坐下")+'</button>';
  const picnicRow=picnic.benches.find(r=>r.id===b.id),picnicNote=picnicRow.record,earliest=dt(picnicRow.earliestAt),next=picnicRow.nextStartAt===null?"":"按当前日历最早可重新开始："+dt(picnicRow.nextStartAt)+"。",noMeal=picnic.held.length?"":" 背包暂无可享用餐点。";
  const picnicHint=({seat:"若现在坐下，最早 "+earliest+" 可享用；须实际到达并连续静坐30分钟。"+noMeal,seatWeather:"现在是夜晚或雨雪，不适合野餐；仍可前往长椅观景。"+next,seatLate:"天黑前来不及野餐：现在坐下最早 "+earliest+"，须严格早于19:00；仍可静坐观景。"+next,weather:"本次静坐不满足同一游戏日晴天或多云白天要求。餐点不消耗，仍可记录风景。"+next,late:"天黑前来不及野餐：最早 "+earliest+"，须严格早于19:00。餐点不消耗，仍可静坐记录风景。"+next,wait:"连续静坐还需 "+picnicRow.remaining+" 游戏分钟（最早 "+earliest+"）。"+noMeal,empty:"背包暂无可享用餐点；风景仍可独立记录。可先购买蜜果面包或制作料理。",ready:"请选择实际享用的一份餐点；消耗后留下野餐纪念，无额外奖励。"+(!record&&v.active?.ready?" 若还想记录风景，请先享用再记录。":"")})[picnicRow.status];
  const picnicCard='<div class="meal-note" aria-label="'+esc(b.short)+'户外野餐"><div class="row"><b>🧺 '+esc(b.short)+'野餐</b><span class="pill">'+(picnicNote?"✓ 已收录":picnicRow.canEnjoy?"可享用":["late","seatLate"].includes(picnicRow.status)?"天黑前来不及":["weather","seatWeather"].includes(picnicRow.status)?"时段不合适":"未完成")+'</span></div>'+(picnicNote?'<small>'+esc(ITEMS[picnicNote.itemId].name)+' ×1 · '+esc(dt(picnicNote.at))+' · '+esc(climateAt(picnicNote.at).weatherName)+' · #'+picnicNote.eventId+'</small>':'<small>'+esc(picnicHint)+'</small>'+(picnicRow.seated&&picnic.held.length?'<div class="actions">'+picnic.held.map(r=>'<button data-picnic-item="'+r.id+'" data-picnic-bench="'+b.id+'" '+(locked||!picnicRow.canEnjoy?"disabled":"")+' aria-label="在'+esc(b.name)+'享用'+esc(ITEMS[r.id].name)+'一份">享用 '+ITEMS[r.id].icon+' '+esc(ITEMS[r.id].name)+' ×1（持有 '+r.count+'）</button>').join("")+'</div>':""))+'</div>';
  return '<article id="restBench-'+b.id+'" class="bench-card"><div class="row"><b>🪑 '+esc(b.name)+'</b><span class="pill">'+esc(status)+'</span></div>'+(worldMode==="public"?'<small data-bench-peers="'+b.id+'">'+esc(benchPeerText(b.id))+'</small>':"")+note+(active&&companion?'<p class="tiny" aria-label="星羽雀正在一起小憩">🐦 星羽雀落在身旁，和你一起休息。</p>':"")+'<div class="actions">'+actions+'</div>'+picnicCard+(record&&!active?'<small>已收录风景仍可自由小憩，不会重复获得纪念。</small>':"")+'</article>';
 }).join("");
 return '<section id="restBenchPanel" class="quest story-card" aria-label="三处静坐手册"><div class="row"><h3>🪑 三处静坐手册</h3><span class="pill">'+(v.complete?"🏅 风景已收齐":v.count+"/3 处")+'</span></div><p>沿地图找到三张实体木椅，在各自坐标连续停驻30游戏分钟，再明确记录一次风景。已记录的长椅可随时再次自由小憩，任何实际移动都会中断。无额外星币、奖励或API。'+(worldMode==="public"?"共享小镇的其他旅人能看到你的当前坐姿；风景笔记、计时和历史仍仅自己可见。":"")+'</p><div class="row"><b>🧺 三处户外野餐手册</b><span class="pill">'+picnic.count+'/3 处</span></div><small>同一游戏日晴天或多云白天静坐30分钟，明确享用1份已有餐点。每处一次；不会自动消耗或替代风景记录。首次静坐可先野餐再记录风景，已收录风景也可自由小憩后野餐。仅个人存档。</small>'+cards+'</section>'+residentBenchHTML(W)+benchPairHTML();
}
const passportPlanMemory={private:[],public:[]},passportPlanCandidate={private:"",public:""};
let passportPlanCacheKey="",passportPlanCache=null;
function passportPlanSelection(){
 let ids=passportPlanMemory[worldMode]||[];
 try{const raw=sessionStorage.getItem("lumen-passport-plan-"+worldMode);if(raw!==null){const p=JSON.parse(raw);if(Array.isArray(p))ids=p}}catch{}
 return [...new Set(ids.filter(id=>typeof id==="string"&&Object.hasOwn(sites,id)))].slice(0,4);
}
function savePassportPlan(ids){
 passportPlanMemory[worldMode]=ids.slice(0,4);try{sessionStorage.setItem("lumen-passport-plan-"+worldMode,JSON.stringify(passportPlanMemory[worldMode]))}catch{}
}
function cachedPassportPlan(w){
 const ids=passportPlanSelection(),visited=new Set(explorationHistory(w.player).map(r=>r.id)),key=JSON.stringify([worldMode,w.player.x,w.player.y,ids,ids.filter(id=>visited.has(id))]);
 if(key!==passportPlanCacheKey){passportPlanCacheKey=key;passportPlanCache=passportRoutePlan(w,ids)}
 return passportPlanCache;
}
function passportPlanHTML(w,passport){
 const ids=passportPlanSelection(),entries=passport.areas.flatMap(a=>a.entries),visited=new Set(passport.history.map(r=>r.id)),plan=cachedPassportPlan(w),next=plan?.next,locked=busy||playerTraveling()||heldKeys.size>0;
 const choices=entries.filter(e=>!e.stamp&&!ids.includes(e.id)),candidate=choices.some(e=>e.id===passportPlanCandidate[worldMode])?passportPlanCandidate[worldMode]:choices[0]?.id;
 const options=choices.map(e=>'<option value="'+e.id+'" '+(e.id===candidate?"selected":"")+'>'+esc(e.name)+'</option>').join("");
 const rows=ids.length?'<div class="actions" aria-label="已选地标">'+ids.map(id=>'<button data-passport-plan-remove="'+id+'" aria-label="从路线移除'+esc(sites[id].name)+'">'+ (visited.has(id)?"✓ ":"")+esc(sites[id].name)+' ×</button>').join("")+'</div>':"";
 const itinerary=plan?.visits.map((r,i)=>'<div class="row"><b>'+ (i+1)+'. '+esc(sites[r.place].name)+'</b><small>'+ (r.steps-(i?plan.visits[i-1].steps:0))+' 格</small></div>').join("")||"";
 return '<section class="quest story-card" aria-label="自选地标印章路线"><div class="row"><h3>🧭 自选地标印章路线</h3><span class="pill">'+ids.length+'/4 站</span></div><p>选择最多4处尚未收集的地标，系统在合法步行格上计算最短顺序。选择不会移动旅人或自动盖章。</p><label>添加地标<select id="passportPlanChoice" aria-label="路线候选地点" '+(!choices.length||ids.length>=4?"disabled":"")+'>'+options+'</select></label><div class="actions"><button data-passport-plan-add '+(!choices.length||ids.length>=4?"disabled":"")+'>加入路线</button><button data-passport-plan-clear '+(!ids.length?"disabled":"")+'>清空路线</button></div>'+rows+(ids.length?'<div class="collection-overview"><div class="row"><b>最短路线 · '+(plan?.completed||0)+'/'+ids.length+' 已盖章</b><span class="pill">'+(plan?plan.steps+" 格":"暂不可达")+'</span></div>'+(next?'<div class="actions"><button data-passport-plan-next '+(locked||next.steps===0?"disabled":"")+' aria-label="路线前往'+esc(sites[next.place].name)+'">前往下一站</button><button class="primary" data-passport-plan-stamp="'+next.place+'" '+(locked||!landmarkNear(w.player,next.place)?"disabled":"")+' aria-label="路线盖章'+esc(sites[next.place].name)+'">到站盖章</button></div><small>下一站 '+esc(sites[next.place].name)+(next.steps===0?" · 已实际抵达，可盖章":" · "+next.steps+" 格，先实际走到附近")+'</small>':plan?'<small>本次路线的印章已全部完成，可清空后选择新地标。</small>':'<small>暂无合法路线，尝试移除并重新选择。</small>')+itinerary+'</div>':"")+'</section>';
}
let portraitAlbumOpen=false;
function residentPortraitAlbum(w){
 const v=residentPortraitView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 const rows=v.entries.map(r=>{
  if(r.record){const a=r.record,c=climateAt(a.at);return '<article class="town-letter"><div class="row"><b>✓ '+esc(r.name)+'</b><span class="pill">'+esc(sites[a.place].name)+'</span></div><canvas width="192" height="92" class="place-preview" data-portrait-card="'+esc(r.id)+'" role="img" aria-label="'+esc(r.name)+'与旅人的原创像素纪念卡"></canvas><small>'+esc(dt(a.at))+' · '+esc(c.weatherName)+' · '+esc(actionNames[a.action])+' · #'+a.eventId+'</small></article>'}
  return '<article class="town-letter"><div class="row"><b>'+esc(r.name)+'</b><small>'+(!r.active?"当前忙碌或在途":esc(sites[r.active.place].name)+" · "+(r.ready?"可以留影":r.route?.length===undefined?"暂无路线":"步行 "+r.route.length+" 格"))+'</small></div>'+(r.active?'<div class="actions"><button data-portrait-go="'+esc(r.id)+'" '+(locked||!r.route?.length?"disabled":"")+'>走近 '+esc(r.name)+'</button><button data-portrait-take="'+esc(r.id)+'" '+(locked||!r.ready?"disabled":"")+' aria-label="与'+esc(r.name)+'留影">留影</button></div>':'')+'</article>';
 }).join("");
 return '<section class="quest story-card" id="residentPortraitAlbum" aria-label="居民旅途合影册"><div class="row"><h3>📷 居民旅途合影册</h3><span class="pill">'+v.count+'/'+v.total+'</span></div><p>仅在常驻居民实际抵达地标、空闲且没有正在交谈时，走到3个合法通行格内，亲自留下一张纪念卡。每位一次，不打断日程。</p><details '+(portraitAlbumOpen?"open":"")+'><summary>查看十位居民及纪念卡</summary>'+rows+'</details><small>原创像素插画基于当时地点、天气、游戏时间与旅人外观，不是屏幕截图；私人收藏，无好感、物品或额外模型。</small></section>';
}
function paintResidentPortraitCard(canvas,r,n){
 const g=canvas.getContext("2d"),c=climateAt(r.at),sky=c.night?"#323858":c.weather==="rain"?"#8298a6":c.weather==="snow"?"#d3e8ea":c.weather==="cloud"?"#a9cad0":"#9bd9e8",land=c.weather==="snow"?"#ebf4f2":"#799f83";
 g.imageSmoothingEnabled=false;
 rect(g,0,0,192,92,"#ecd8ad");rect(g,4,4,184,72,sky);rect(g,4,49,184,27,land);
 if(c.night){rect(g,156,12,12,12,"#f6e3ae");rect(g,162,10,8,8,sky)}else if(c.weather==="clear"){rect(g,155,12,14,14,"#ffe098")}else{rect(g,148,13,25,5,"#e4e8e5");rect(g,154,9,14,6,"#e4e8e5")}
 const building=MAP_CONFIG.buildings.find(b=>b[7]===r.place),water=["pond","harbor","reedbank","waveDeck","lighthouse","spring"].includes(r.place),flowers=["garden","orchard","meadow","flowerSlope"].includes(r.place);
 if(building){rect(g,10,21,47,30,building[5]);rect(g,7,17,53,9,building[4]);rect(g,16,29,8,8,"#ffe3a7");rect(g,40,29,8,8,"#ffe3a7");rect(g,29,37,9,14,"#775a4d")}
 else if(r.place==="plaza"){rect(g,15,39,43,12,"#9da6b6");rect(g,18,38,37,9,"#6ca4c2");rect(g,32,26,8,18,"#b9c9d4");rect(g,28,25,16,5,"#dee9ec");rect(g,29,22,3,6,"#b9f1f6");rect(g,41,21,3,7,"#b9f1f6")}
 else if(water){rect(g,4,45,184,11,"#7eb6c5");for(let i=0;i<6;i++)rect(g,10+i*29,47+i%2*4,13,2,"#c5e8e7")}
 else if(flowers){for(let i=0;i<9;i++){const x=10+i*20;rect(g,x,44,2,8,"#527b59");rect(g,x-2,42,6,4,i%2?"#e6a5bd":"#ffe2a1")}}
 else {for(let i=0;i<6;i++){const x=12+i*29;rect(g,x,48,5,13,"#6b7658");rect(g,x-5,40,15,12,c.weather==="snow"?"#fafbf7":"#4f826e")}}

 if(c.weather==="rain"||c.weather==="snow")for(let i=0;i<14;i++)rect(g,8+(i*37)%175,8+(i*17)%43,2,c.weather==="rain"?5:2,"#f5faf0");
 const avatar={id:"player",color:palette({style:r.style})[0],accent:palette({style:r.style})[1]};
 sprite(g,68,57,avatar,1.6);sprite(g,123,57,n,1.6);rect(g,90,27,3,3,"#fff2b5");rect(g,89,28,5,1,"#fff2b5");
 rect(g,5,80,182,2,"#bfa77d");rect(g,80,85,32,2,"#c8b38d");
}
function lampPatrolHTML(w){
 const v=lampPatrolView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 const rows=v.entries.map(r=>'<article class="town-letter"><div class="row"><b>'+(r.record?"✓ ":"")+esc(r.name)+'</b><small>'+(r.record?"#"+r.record.eventId:v.night===null?"待入夜":r.ready?"已靠近":r.route?.length?"步行 "+r.route.length+" 格":"未检查")+'</small></div>'+(r.record?'<small>'+esc(dt(r.record.at))+'</small>':'<div class="actions"><button data-lamp-go="'+r.id+'" '+(locked||!r.route?.length?"disabled":"")+'>前往'+esc(r.name)+'</button><button class="primary" data-lamp-check="'+r.id+'" '+(locked||!r.ready?"disabled":"")+'>检查'+esc(r.name)+'</button></div>')+'</article>').join("");
 return '<section class="quest story-card" aria-label="星灯夜巡"><div class="row"><h3>🏮 星灯夜巡</h3><span class="pill">'+v.count+'/3 · '+(v.complete?"已提交":v.night===null?"日间休息":"巡检中")+'</span></div><p>19:00 至次日 04:30 前，走近三处实际点亮的街灯，逐一检查，再回齿轮工坊登记同夜报告。跨午夜仍属同一夜，天亮未提交则该夜进度失效。</p>'+rows+(v.complete?'<p class="meal-note">✓ 当夜报告 #'+v.complete.eventId+' · '+esc(dt(v.complete.at))+'</p>':'<div class="actions"><button data-lamp-report-go '+(locked||!v.reportRoute?.length?"disabled":"")+'>返回齿轮工坊</button><button class="primary" data-lamp-report '+(locked||!v.reportReady?"disabled":"")+'>登记当夜巡灯报告</button></div>')+'<details><summary>最近夜巡报告 · '+v.reports.length+'/7</summary>'+v.reports.map(r=>'<p class="tiny">'+esc(dt(r.at))+' · 报告 #'+r.eventId+' · 检查 '+r.checks.map(c=>"#"+c.eventId).join("、")+'</p>').join("")+'</details><small>夜巡地图亮青色标记待检查，金色代表当夜已检。报告为私人纪念，不更改街灯、居民、星币或API。</small></section>';
}
function residentBenchHTML(w){
 const v=residentBenchView(w),locked=busy||playerTraveling()||heldKeys.size>0,n=v.active&&w.npcs.find(n=>n.id===v.active.npcId);
 return '<section class="quest story-card" id="residentBenchPanel" aria-label="居民池畔小憩"><div class="row"><h3>🪑 居民池畔小憩</h3><span class="pill">'+(n?"实际小憩中":v.today?"✓ 今日已小憩":v.opened?"等待居民自主小憩":"尚未开放")+'</span></div><p>免费规则生活中，晴好白天已完成职业且体力略低、需求充足的居民，若正在萤火花园空闲且没有约见，会自己走5格到池畔实体长椅。真正连续坐30游戏分钟才恢复14点体力，随后继续原行程。</p>'+(!v.opened?'<div class="actions"><button data-resident-bench-go '+(locked||v.near?"disabled":"")+'>前往星海池塘</button><button data-resident-bench-open class="primary" '+(locked||!v.near?"disabled":"")+'>开放居民池畔小憩</button></div>':n?'<div class="meal-note"><b>'+esc(n.name)+' 正在池畔长椅坐下</b><small>实际坐标 (15,17) · '+esc(dt(v.active.startedAt))+' · 体力 '+v.active.energyBefore+' · #'+v.active.startId+'（尚未恢复）</small><button data-guide-observe="'+esc(n.id)+'">观察 '+esc(n.name)+' 小憩</button></div>':"")+
 '<details '+(v.today?"open":"")+'><summary>最近7日小憩 · '+v.history.length+'次</summary>'+v.history.map(r=>'<div class="place-resident"><div><b>'+esc(w.npcs.find(n=>n.id===r.npcId)?.name||"居民")+' · 池畔长椅</b><small>'+esc(dt(r.at))+' · 实际坐30分钟 · 体力 '+r.energyBefore+' → '+r.energyAfter+' · #'+r.eventId+'</small></div><button data-guide-observe="'+esc(r.npcId)+'">观察居民</button></div>').join("")+'</details><small>每镇每天最多一次尝试；雨雪、工作、社交或紧急需求优先，不强制出游，无星币、好感、背包或API消耗。</small></section>';
}
function residentBenchProfileHTML(w,n){
 const v=residentBenchView(w,n.id),r=v.active,rows=v.history;
 if(!r&&!rows.length)return "";
 return '<section class="profession-card" aria-label="居民池畔小憩实况"><b>🪑 池畔小憩</b>'+(r?'<small>正在实际长椅 (15,17) 静坐 · '+esc(dt(r.startedAt))+' · #'+r.startId+' · 体力尚未恢复</small><button data-guide-observe="'+esc(n.id)+'">观察 '+esc(n.name)+' 小憩</button>':'')+rows.map(x=>'<small>'+esc(dt(x.at))+' · 实际静坐30分钟 · 体力 '+x.energyBefore+' → '+x.energyAfter+' · #'+x.eventId+'</small>').join("")+'</section>';
}
function bindResidentBench(){
 document.querySelectorAll("[data-resident-bench-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const path=mapLegalRadiusRoute(W.player,sites.pond,3);if(path?.length){setView("follow");act("move",path.at(-1))}});
 document.querySelectorAll("[data-resident-bench-open]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size&&!residentBenchOpen(W)&&landmarkNear(W.player,"pond"))act("residentBenchOpen",{operation:"open"})});
}

function streetCareHTML(w){
 const v=streetCareView(w),locked=busy||playerTraveling()||heldKeys.size>0,rows=v.rows.map(r=>{
  const who=r.record?.actor==="resident"?w.npcs.find(n=>n.id===r.record.npcId)?.name||"居民":"一位旅人";
  return '<div class="place-resident"><div><b>'+esc(r.name)+' · ('+r.x+','+r.y+')</b><small>'+(r.record?'✓ '+esc(who)+' · '+esc(dt(r.record.at))+' · #'+r.record.eventId+(r.record.step?' · 实际脚步 '+r.record.step:""):v.active?'待清洁 · '+(r.steps===0?"你已在此格":r.steps===null?"暂无路线":"步行 "+r.steps+" 格"):"今日尚未清洁")+'</small></div><div class="actions">'+(!r.record&&v.active?'<button data-street-care-go="'+r.id+'" '+(locked||r.steps===0||r.steps===null?"disabled":"")+'>前往</button><button data-street-care-clean="'+r.id+'" class="primary" '+(locked||!r.ready?"disabled":"")+' aria-label="清洁'+esc(r.name)+'">拾起纸片</button>':r.record?.actor==="resident"?'<button data-guide-observe="'+esc(r.record.npcId)+'">观察 '+esc(who)+'</button>':"")+'</div></div>';
 }).join("");
 return '<section class="quest story-card" id="streetCarePanel" aria-label="星灯街角清洁"><div class="row"><h3>🍃 星灯街角清洁</h3><span class="pill">'+v.today.length+'/4 处 · '+(v.opened?(v.active?"今日开放":"等待晴好白天"):"尚未开放")+'</span></div><p>晴天或多云08:00–18:00前，居民按原有路线实际踩到纸片格、体力和饱腹允许时，会顺手清理；每位居民每天最多一次。你也可以实际走到格子拾起纸片，地图立即变整洁。不改变职业、行程、星币、资源或好感。</p>'+(!v.opened?'<div class="actions"><button data-street-care-open-go '+(locked||v.near?"disabled":"")+'>前往星灯广场</button><button data-street-care-open class="primary" '+(locked||!v.near?"disabled":"")+'>开放街角清洁牌</button></div><small>实际到广场3个合法格内开启；共享世界与个人小镇独立。</small>':rows+'<small>当前'+esc(v.weather)+' · 每处每日仅一次，旅人贡献匿名。雨雪或夜晚不显示纸片、不补写事件。今日结束后次日刷新。</small>')+(v.history.length?'<details><summary>近7天实际清洁记录 · '+v.history.length+' 份</summary>'+v.history.slice(0,12).map(r=>'<p class="tiny">'+esc(dt(r.at))+' · '+esc(STREET_CARE_SITES.find(s=>s.id===r.siteId).name)+' · '+esc(r.actor==="resident"?w.npcs.find(n=>n.id===r.npcId)?.name||"居民":"一位旅人")+' · #'+r.eventId+'</p>').join("")+'</details>':"")+'</section>';
}
function residentStreetCareHTML(w,n){const rows=streetCareHistory(w).filter(r=>r.npcId===n.id).slice(0,3);return rows.length?'<section class="profession-card" aria-label="居民街角清洁"><b>🍃 街角清洁经历</b>'+rows.map(r=>'<small>'+esc(dt(r.at))+' · '+esc(STREET_CARE_SITES.find(s=>s.id===r.siteId).name)+' · 实际脚步 '+r.step+' · #'+r.eventId+'</small>').join("")+'<small>亲自经过格子时顺手捡起，不是额外职业或改变行程。</small></section>':"";}
function bindStreetCare(){
 document.querySelectorAll("[data-street-care-open-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const path=mapLegalRadiusRoute(W.player,sites.plaza,3);if(path?.length){setView("follow");act("move",path.at(-1))}});
 document.querySelectorAll("[data-street-care-open]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size&&!streetCareOpen(W)&&landmarkNear(W.player,"plaza"))act("streetCare",{operation:"open"})});
 document.querySelectorAll("[data-street-care-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const v=streetCareView(W),r=v.rows.find(r=>r.id===b.dataset.streetCareGo);if(v.active&&r&&!r.record&&r.steps){setView("follow");act("move",{x:r.x,y:r.y})}});
 document.querySelectorAll("[data-street-care-clean]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const v=streetCareView(W),r=v.rows.find(r=>r.id===b.dataset.streetCareClean);if(r?.ready)act("streetCare",{operation:"clean",id:r.id,day:v.day})});
}
function riverSkipHTML(w){
 const rows=riverSkipView(w),locked=busy||playerTraveling()||heldKeys.size>0,result=(r,label)=>r?'<p class="meal-note">'+label+' · '+r.score+' 分 · '+r.count+' 次水花 · '+r.distance+' 格 · #'+r.eventId+'<br><small>'+esc((r.direction==="east"?"向东":"向西")+" "+RIVER_SKIP_NAMES[r.style]+(r.points.length?" · "+r.points.map(p=>"("+p.x+","+p.y+")").join(" → "):" · 没有有效水花"))+'</small></p>':"";
 const cards=rows.map(r=>'<article class="town-letter" aria-label="'+esc(r.name)+'水漂"><div class="row"><b>🌊 '+esc(r.name)+'</b><small>'+ (r.ready?"已踏上起点":r.route?"步行 "+r.route.length+" 格":"暂无合法路线")+' · ('+r.x+','+r.y+')</small></div><div class="actions"><button data-river-skip-go="'+r.id+'" '+(locked||r.ready||!r.route?.length?"disabled":"")+'>前往'+esc(r.name)+'</button></div>'+(r.ready?'<div class="actions">'+["west","east"].flatMap(direction=>Object.keys(RIVER_SKIP_STYLES).map(style=>'<button data-river-skip="'+r.id+'" data-river-skip-dir="'+direction+'" data-river-skip-style="'+style+'" '+(locked?"disabled":"")+'>'+esc((direction==="east"?"向东":"向西")+" "+RIVER_SKIP_NAMES[style])+'</button>')).join("")+'</div>':"")+result(r.last,"最近成绩")+result(r.best,"个人最佳")+'</article>').join("");
 return '<section class="quest story-card" id="riverSkipPanel" aria-label="河岸水漂挑战"><div class="row"><h3>🌊 河岸水漂挑战</h3><span class="pill">'+rows.filter(r=>r.best).length+'/3 处试玩</span></div><p>亲自走到河岸三处水漂起点，任选向西或向东、轻/中/长三个游戏档位。地图真实格网决定水花，遇桥梁或岸边立即停止。分数 = 水花次数×10 + 最远水花的横向格数；不同河段适合不同选择。</p>'+cards+'<small>青旗为起点、金旗为已挑战。站在起点可看到最近一次水花的格网轨迹；可重复挑战个人最佳，独立存档，不消耗道具、星币或API，无额外奖励。</small></section>';
}
function eastRunHTML(w){
 const v=eastRunView(w),a=v.active,locked=busy||playerTraveling()||heldKeys.size>0;
 const go=(id,label,off=false)=>'<button data-east-run-go="'+id+'" '+(locked||off?"disabled":"")+'>'+esc(label)+'</button>';
 const rows=v.points.map(r=>'<article class="town-letter"><div class="row"><b>'+(r.check?"✓ ":"⚑ ")+esc(r.point.name)+'</b><small>'+ (r.check?"第 "+r.check.step+" 格经过":"未经过 · "+r.point.x+","+r.point.y)+'</small></div>'+(!r.check&&a?go(r.id,"步行到"+r.point.name):"")+'</article>').join("");
 const result=(label,r)=>r?'<p class="meal-note">'+label+' · '+r.steps+' 格'+(r.steps===v.minimum?" · ★ 最短路线":" · 多 "+(r.steps-v.minimum)+" 格")+' · #'+r.eventId+'<br><small>'+esc(r.checks.map(c=>sites[c.id].name).join(" → ")+" → 松语泉")+'</small></p>':"";
 return '<section class="quest story-card" aria-label="东溪定向漫跑"><div class="row"><h3>🧭 东溪定向漫跑</h3><span class="pill">'+(a?a.checks.length+"/3 · "+a.steps+" 格":"自由挑战")+'</span></div><p>从松语泉起步，任选顺序踏过晴岚花坡、望涛木台、风铃林地中心格，再回起点。以真实步数计成绩，不计现实时间；绕路也计步。</p><p>理论最短：'+v.minimum+' 格 · 可重复挑战个人最佳。地图青旗为未经过，金旗为已经过。</p>'+(!a?'<div class="actions">'+go(EAST_RUN_START,"前往松语泉起点",v.atStart)+'<button class="primary" data-east-run="start" '+(locked||!v.atStart?"disabled":"")+'>开始定向漫跑</button></div>':rows+'<div class="actions">'+go(EAST_RUN_START,a.checks.length===3?"返回松语泉终点":"先返回松语泉（仍需三点）",v.atStart)+'<button data-east-run="cancel" '+(locked?"disabled":"")+'>结束本轮</button></div>')+result("个人最佳",v.best)+result("最近成绩",v.last)+'<small>无需盖章或提交结果；真实行经目标格才计入，途中可刷新或休息，成绩仅当前存档可见，不发星币或模型调用。</small></section>';
}
function bridgeWalkHTML(w){
 const v=bridgeWalkView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 if(!v.opened)return '<section class="quest story-card" aria-label="五桥漫游"><div class="row"><h3>🌉 五桥漫游</h3><span class="pill">0/5</span></div><p>亲自穿越南北五座木桥。只在从一岸进入并从另一岸走出时收录，不靠近即完成。键盘分段步行也可登记。</p><button data-bridge-walk-open '+(locked?"disabled":"")+'>开启五桥漫游</button></section>';
 const rows=v.entries.map(r=>'<article class="town-letter"><div class="row"><b>'+(r.record?"✓ ":"")+esc(r.name)+'</b><small>'+ (r.record?(r.record.direction==="south"?"北→南":"南→北")+" · #"+r.record.eventId:r.ready?"可以跨越":r.route?"步行 "+r.route.length+" 格到"+(r.side==="north"?"北":"南")+"岸":"暂无合法路线")+'</small></div>'+(r.record?'<small>'+esc(dt(r.record.at))+'</small>':'<div class="actions"><button data-bridge-walk-go="'+r.bridge+'" '+(locked||!r.route?.length?"disabled":"")+'>前往'+esc(r.name)+'入口</button><button class="primary" data-bridge-walk-cross="'+r.bridge+'" '+(locked||!r.ready?"disabled":"")+'>跨越'+esc(r.name)+'</button></div>')+'</article>').join("");
 return '<section class="quest story-card" aria-label="五桥漫游"><div class="row"><h3>🌉 五桥漫游</h3><span class="pill">'+v.count+'/5'+(v.count===5?" ✓":"")+'</span></div><p>'+(v.count===5?"五桥漫游纪念已完成！":v.pending?"正在桥上：从另一岸离开即可收录。":"先到任一未收录桥的桥岸，然后真实步行穿过。")+'</p>'+rows+'<small>探索地图上的青色桥旗为未收录，金色为已跨越。仅保存五个私人通行凭证，不储存全程旅人轨迹，不影响星币或API。</small></section>';
}
function walkAtlasHTML(w){
 const v=walkAtlasView(w),pct=n=>n.total?(100*n.visited/n.total).toFixed(1):"0.0";
 return '<section class="collection-overview" id="walkAtlasPanel" aria-label="旅人步行足迹地图"><div class="row"><h3>👣 旅人步行足迹地图</h3><span class="pill">'+pct(v)+'% · '+v.visited+'/'+v.total+' 格</span></div><p>累计真实步行 <b>'+v.steps+' 步</b> · 独立通行格 <b>'+v.visited+'</b>。只统计实际经过的格子，重复走路不会增加覆盖率。</p><div class="actions"><button data-walk-atlas-toggle aria-pressed="'+walkAtlasMode+'">'+(walkAtlasMode?"隐藏我的足迹":"在地图显示我的足迹")+'</button></div>'+v.areas.map(r=>'<div class="diary-fact"><div class="row"><b>'+esc(r.name)+'</b><small>'+r.visited+'/'+r.total+' · '+pct(r)+'%</small></div><div class="farm-progress" role="progressbar" aria-label="'+esc(r.name)+'实际足迹" aria-valuemin="0" aria-valuemax="'+r.total+'" aria-valuenow="'+r.visited+'"><i style="width:'+pct(r)+'%"></i></div></div>').join("")+(v.startedAt===null?'<p>旧存档未推断历史，从下一次真实步行开始。</p>':'<small>记录自 '+esc(dt(v.startedAt))+' 至 '+esc(dt(v.lastAt))+'。</small>')+'<p class="tiny">区块按地图坐标划分，桥带单独统计。仅自己可见，与居民步行热度、旅行印章独立；不奖励星币，不调用模型。</p></section>';
}
function explorationHTML(){
 const passport=explorationView(W),walk=playerTraveling(),disabled=busy||walk,filters=[{id:"all",name:"全镇"},...passport.areas];
 const buttons=filters.map(a=>'<button data-explore-filter="'+a.id+'" aria-pressed="'+(exploreFilter===a.id)+'">'+esc(a.name)+'</button>').join("");
 const groups=passport.areas.filter(a=>exploreFilter==="all"||a.id===exploreFilter).map(a=>{
  const stamps=a.entries.map(e=>'<article class="passport-stamp '+(e.stamp?"visited":"")+'"><span class="stamp-icon" aria-hidden="true">'+(e.stamp?"✓":"✧")+'</span><div><b>'+esc(e.name)+'</b><p>'+(e.stamp?'已盖章 · '+esc(dt(e.stamp.at))+' · 事件 #'+e.stamp.eventId:e.near?"已经靠近 · 可盖章":"尚未盖章 · 相距 "+e.distance+" 格")+'</p></div><div class="actions">'+(e.stamp?'<span class="pill">已收藏</span>':'<button data-explore-go="'+e.id+'" '+(disabled||e.near?"disabled":"")+'>前往'+esc(e.name)+'</button><button class="primary" data-explore-stamp="'+e.id+'" '+(disabled||!e.near?"disabled":"")+' aria-label="为'+esc(e.name)+'盖章">盖章</button>')+'<button data-place-guide="'+e.id+'" aria-label="查看'+esc(e.name)+'详情">地点详情</button>'+(e.id==="tea"?'<button data-tea-recipe>查看星莓茶配方</button>':'')+'</div></article>').join("");
  return '<section class="explore-section"><div class="passport-area-header"><h3>'+a.icon+' '+esc(a.name)+'</h3><span class="pill">'+a.count+'/'+a.total+(a.count===a.total?" ✓":"")+'</span></div><div class="passport-list">'+stamps+'</div></section>';
 }).join("");
 return walkAtlasHTML(W)+streetCareHTML(W)+riverSkipHTML(W)+eastRunHTML(W)+lampPatrolHTML(W)+bridgeWalkHTML(W)+residentPortraitAlbum(W)+passportPlanHTML(W,passport)+restBenchHTML()+starRiddleHTML()+'<section class="collection-overview"><div class="row"><b>📝 职业见闻 '+professionWitnessView(W).count+' / '+professionWitnessView(W).total+'</b><button data-collection-tab="witness">打开职业见闻册</button></div><small>沿真实日程探访10位居民的职业工位。</small></section>'+tourHTML()+libraryTrailHTML()+'<section class="collection-overview"><div class="row"><b>🌷 四季风物册 '+fairView(W).count+'/4</b><button data-collection-tab="fair">查看四季风物册</button></div><small>每季末的限定活动，实地贡献特产收集纪念印章。</small></section><section class="collection-overview"><div class="row"><b>🌿 自然观察 '+natureView(W).count+'/'+natureView(W).total+'</b><button data-collection-tab="nature">打开自然观察手册</button></div><small>晴天、雨天、雪天与清晨夜晚的不同小镇景象。</small></section><section id="travelPassportGuide" class="collection-overview"><span class="eyebrow">个人旅行档案</span><h3>星灯旅行图鉴</h3><p>已收集 '+passport.count+' / '+passport.total+' 枚地标印章 · 区域 '+passport.completedAreas+'/'+passport.areas.length+'</p><div class="farm-progress" role="progressbar" aria-label="地标印章进度" aria-valuenow="'+passport.count+'" aria-valuemin="0" aria-valuemax="'+passport.total+'"><i style="width:'+Math.round(passport.count/passport.total*100)+'%"></i></div><small>'+ (passport.complete?"🏅 全镇漫游者 · 全部地标已集齐！":passport.coastComplete?"🏅 原21处地标已收齐！继续探索远东溪谷。":passport.classicComplete?"🏅 全镇漫游者 · 已达成！扩展地标可继续探索。":"到地标 3 个可通行格内盖章；集齐经典17处地点获得全镇漫游者徽章，另有东境、南境与远东溪谷各2处印章。")+'</small></section><div class="passport-filter" role="group" aria-label="地标区域">'+buttons+'</div>'+groups+'<p class="tiny">印章属于当前旅行者，公共/个人小镇分别记录。没有星币奖励、不消耗 API；旧档不会自动补记以前的旅行。</p>';
}
async function goExplore(place){
 if(!W||busy||playerTraveling()||!Object.hasOwn(sites,place))return;
 const p=sites[place];if(landmarkNear(W.player,place))return show("已经在地标附近，可以盖章。");
 const path=mapRoute(W.player,p);if(!path?.length)return show("暂无可通行路线",true);
 setView("follow");await act("move",{x:p.x,y:p.y});
}
function friendshipProgressHTML(l){
 const f=l.friendship;if(!f)return "";
 return '<div class="gift-preference"><b>友谊来信</b> · 好感 '+Math.min(f.score,f.threshold)+'/'+f.threshold+' · '+(f.gifted?'✓ 已赠送':'待赠送')+esc(ITEMS[f.item].name)+'</div>';
}
function friendshipMomentHTML(n){
 const v=friendshipMomentView(W,n);if(!v||!v.unlocked)return "";
 const r=v.record,c=r&&v.choices[r.choice],disabled=busy||playerTraveling()||!v.ready;
 return '<section class="quest story-card friendship-moment"><div class="row"><b>☕ '+esc(v.title)+'</b><span class="pill">'+(r?"已纪念":v.ready?"可小聚":v.free?"请靠近居民":"等待空闲")+'</span></div>'+(r?'<p>'+esc(sites[r.place].name)+' · '+esc(dt(r.at))+' · 真实事件 #'+esc(r.eventId)+'</p><div class="letter-paper"><b>你：'+esc(c.question)+'</b><p>'+esc(n.name)+'：'+esc(c.reply)+'</p></div>':'<p class="tiny">读过友谊来信即可在居民完成职业活动、白天实际停下休闲且状态良好时靠近，任选一个话题完成一次小聚（好感 +5）。不打断居民行程，无需物品或API。'+(!v.free?' 当前：'+esc(v.waitReason)+'。':'')+'</p><div class="actions">'+Object.entries(v.choices).map(([id,c])=>'<button data-friendship-moment="'+id+'" '+(disabled?"disabled":"")+'>'+esc(c.question)+'</button>').join("")+'</div>')+'</section>';
}
function residentFriendshipHTML(n){
 const l=mailView(W).letters.find(l=>l.sender===n.id&&l.friendship);if(!l)return "";
 const status={locked:"积累友谊",ready:"可领取",unread:"待阅读",read:"已阅读"}[l.status];
 return '<section class="story-card quest friendship-letter"><div class="row"><b>✉ '+esc(l.title)+'</b><span class="pill">'+status+'</span></div>'+friendshipProgressHTML(l)+'<div class="actions"><button data-open-friendship-mail>查看友谊来信</button></div></section>';
}
function courierHTML(){
 const v=courierView(W),locked=busy||playerTraveling()||heldKeys.size>0;
 const btn=(op,l,label,disabled=false)=>'<button data-courier="'+op+'" data-courier-id="'+l.id+'" '+(locked||disabled?"disabled":"")+'>'+esc(label)+'</button>';
 return '<section class="quest story-card" id="courierDesk" aria-label="星光志愿邮差"><div class="row"><h3>📮 星光志愿邮差</h3><span class="pill">'+v.count+'/'+v.total+' 封已送达</span></div><p>从邮局领取一封密封游戏信件，找到实际收件居民，在3个可通行格内亲手交接。没有时间限制，每封仅一次，好感 +3。</p>'+v.letters.map(l=>{
  const loc=l.target&&(sites[l.target.place]?.name||"小镇街道"),status=l.record?"✓ 已送达":l.active?"携带中":v.active?"待当前信件送达":"可领取";
  return '<article class="town-letter"><div class="row"><b>✉ '+esc(l.title)+'</b><span class="pill">'+status+'</span></div><p>收件人：'+esc(l.name)+' · '+esc(l.description)+'</p>'+(l.record?'<p class="tiny">送达 '+esc(dt(l.record.deliverAt))+' · 坐标 ('+l.record.x+', '+l.record.y+') · 凭证 #'+l.record.deliverEventId+'</p>':l.active?'<p>'+esc(l.target?(l.target.moving?"前往 ":"当前地点：")+loc+" · ("+l.target.x+", "+l.target.y+")":"收件居民暂不可用")+' · '+esc(l.wait||(l.ready?"可交接":"需靠近"))+'</p><div class="actions">'+btn("approach",l,"前往"+l.name,!l.valid||l.near)+btn("deliver",l,"交付密封信",!l.ready)+btn("cancel",l,"退回未送达信件",!v.nearOffice)+'</div>':'<div class="actions">'+btn("pickup",l,"领取"+l.title,!v.nearOffice||!!v.active||!l.valid)+'</div>')+'</article>';
 }).join("")+(v.count===v.total?'<p><b>✦ 星光志愿邮差 · 三封均已亲手送达</b></p>':"")+'<p class="tiny">收件人行走、休息或交谈时请等待；前往按当前真实位置寻路，抵达时再次检查。个人凭证与共有邮差职业独立，不发送现实邮件或消耗 API。</p></section>';
}
let marketCargoFrameWorld=null,marketCargoFrameValue=null;
function currentMarketMealCargo(){if(marketCargoFrameWorld!==W){marketCargoFrameWorld=W;marketCargoFrameValue=marketMealCargoVisual(W)||marketBreadCargoVisual(W)}return marketCargoFrameValue}
function carrierCargo(w,id){return id==="post"?(marketMealCargoVisual(w)||marketBreadCargoVisual(w)):id==="lan"?cafeDeliveryVisual(w):null}
let postalFrameWorld=null,postalFrameValue=null;
function currentPostalFrame(){if(postalFrameWorld!==W){postalFrameWorld=W;postalFrameValue=postalLiveView(W)}return postalFrameValue}
function postalLiveDescription(v){
 if(v.phase==="travel")return "正在步行前往"+sites[v.place].name+" · 尚未抵达";
 if(v.phase==="work")return "正在"+sites[v.place].name+"实际工作";
 if(v.phase==="recovery")return "正在休整，邮路暂停";
 if(v.phase==="conversation")return "正在交谈，邮路暂停";
 return "当前为其他日常活动";
}
const postSortHistoryOpen=new Set();
const CIRCUIT_GLYPHS=Object.freeze({3:"└",5:"│",6:"┌",9:"┘",10:"─",12:"┐"});
function workshopCircuitHTML(w){
 const v=workshopCircuitView(w),locked=busy||playerTraveling()||heldKeys.size>0,ready=v.near&&!locked&&!v.damaged,has=v.record,done=v.complete,linked=new Set(v.powered);
 const board=Array.from({length:3},(_,row)=>{
  const cells=v.board.slice(row*3,row*3+3).map((m,col)=>{
   const i=row*3+col,label=["上","右","下","左"].filter((_,bit)=>m&(1<<bit)).join("、");
   return '<button type="button" class="circuit-cell '+(linked.has(i)?"linked":"")+'" data-circuit-act="rotate" data-circuit-cell="'+i+'" aria-label="第'+(row+1)+'行第'+(col+1)+'列 · '+label+'相连'+(linked.has(i)?" · 已连通":"")+'" '+(!ready||!has||done||has.moves.length>=WORKSHOP_CIRCUIT_MAX_MOVES?"disabled":"")+'><span aria-hidden="true">'+CIRCUIT_GLYPHS[m]+'</span><small aria-hidden="true">'+(i+1)+'</small></button>';
  }).join("");
  return '<div class="circuit-port">'+(v.source===row*3?'<span>输入 ▶</span>':"")+'</div>'+cells+'<div class="circuit-port">'+(v.sink===row*3+2?'<span>▶ 输出</span>':"")+'</div>';
 }).join("");
 const heading=v.damaged?"记录不完整":done?"✓ 已完成今日拼图":!has?"待开启":v.powered.length+" / 9 格连通";
 const history=v.history.length?'<small>近7日完成 '+v.history.length+' 次 · 最近 #'+v.history[0].eventId+'</small>':"";
 return '<section class="quest story-card" id="workshopCircuitPanel" aria-label="齿轮工坊传动拼图" tabindex="-1"><div class="row"><h3>⚙ 齿轮工坊传动拼图</h3><span class="pill">第'+(v.day+1)+'天 · '+heading+'</span></div><p>旋转每块传动片90°，把左侧输入到右侧输出连成一条经过全部9格的线路。金色表示已经从输入端连接的部分，未接通不会发奖励。</p><div class="circuit-board" role="group" aria-label="九格传动拼图">'+board+'</div><p class="tiny" role="status">'+(done?"✓ 九格传动已连通，获得 "+v.reward+" 星币 · #"+v.record.eventId:"当前连通 "+v.powered.length+"/9 格 · 本次旋转 "+(has?.moves.length||0)+" 次"+(has?.resets?" · 重置 "+has.resets+" 次":""))+'</p><div class="actions"><button data-circuit-go '+(locked||v.near?"disabled":"")+'>前往齿轮工坊</button>'+(!has?'<button class="primary" data-circuit-act="start" '+(ready?"":"disabled")+'>开启今日传动拼图</button>':done?'<span class="pill">今天奖励已领取</span>':'<button data-circuit-act="reset" '+(ready&&has.moves.length&&has.resets<999?"":"disabled")+'>重置今日布局</button>')+'</div>'+history+'<p class="tiny">到工坊3个合法格内操作，允许离开后续玩，次日换题。每日完整连通一次奖励5星币，不消耗玩家道具，不调用API。</p></section>';
}
// A background shared-world refresh can render while busy and temporarily
// disable tiles. Retain only that focused cell until the following enabled
// render, and clear on external focus, tab/world change or completion.
let workshopCircuitFocusHold=null;
function captureWorkshopCircuitFocus(){
 const active=document.activeElement,key=active?.getAttribute?.("data-circuit-cell"),panel=$("workshopCircuitPanel");
 if(key!==null&&key!==undefined&&/^[0-8]$/.test(key)&&panel?.contains(active))workshopCircuitFocusHold={epoch:worldEpoch,tab,key};
 else if(active&&active!==document.body)workshopCircuitFocusHold=null;
 if(workshopCircuitFocusHold&&(workshopCircuitFocusHold.epoch!==worldEpoch||workshopCircuitFocusHold.tab!==tab))workshopCircuitFocusHold=null;
}
function restoreWorkshopCircuitFocus(){
 const h=workshopCircuitFocusHold,panel=$("workshopCircuitPanel"),active=document.activeElement;
 if(!h)return;
 if(!panel||h.epoch!==worldEpoch||h.tab!==tab||active&&active!==document.body&&!panel.contains(active)){workshopCircuitFocusHold=null;return}
 const target=panel.querySelector('[data-circuit-cell="'+h.key+'"]:not([disabled])');
 if(target){target.focus({preventScroll:true});workshopCircuitFocusHold=null;}
 else if(!busy){panel.focus({preventScroll:true});workshopCircuitFocusHold=null;}
}
async function doWorkshopCircuit(b){
 if(!W||busy||playerTraveling()||heldKeys.size)return;
 const v=workshopCircuitView(W),operation=b.dataset.circuitAct;if(!v.near||v.damaged||v.complete||!["start","reset","rotate"].includes(operation))return;
 const focused=document.activeElement===b,epoch=worldEpoch,oldTab=tab,index=operation==="rotate"?Number(b.dataset.circuitCell):null;
 const ok=await act("workshopCircuit",{operation,day:v.day,...(v.record?{moveCount:v.record.moves.length,resets:v.record.resets}:{}),...(index!==null?{index}:{})});
 if(!ok||!focused||epoch!==worldEpoch||oldTab!==tab||!W||document.activeElement!==document.body&&document.activeElement!==b&&!document.activeElement?.closest?.("#workshopCircuitPanel"))return;
 const panel=$("workshopCircuitPanel"),target=panel?.querySelector('[data-circuit-cell="'+(index??0)+'"]:not([disabled])')||panel;target?.focus({preventScroll:true});
}
function postSortHTML(w){
 const v=postSortView(w),r=v.record,locked=busy||playerTraveling()||heldKeys.size>0,ready=v.near&&!locked&&!v.damaged;
 const bins='<div class="actions" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px">'+v.bins.map(b=>'<button data-post-sort-bin="'+esc(b.id)+'" aria-label="投递至'+esc(sites[b.id].name)+'" '+(!v.letter||!ready?"disabled":"")+'>'+b.icon+' '+esc(sites[b.id].name)+' · '+b.count+'封</button>').join("")+'</div>';
 const action=!v.near?'<button data-post-sort-go '+(locked?"disabled":"")+'>前往邮局分拣桌</button>':v.damaged?'<p class="weather-note">今日记录不完整，不能重新领取。</p>':v.done?'<p class="pill">✓ 今日4封练习完成 · +'+r.reward+' 星币 · #'+r.eventId+'</p>':!r?'<button class="primary" data-post-sort-start '+(!ready?"disabled":"")+'>开始今日分拣</button>':'';
 const letter=v.letter?'<article class="letter-paper" aria-label="当前训练信封"><div class="row"><b>✉ 练习信 '+(v.letter.index+1)+'/4</b><span class="pill">'+v.letter.seal+'</span></div><p>'+esc(v.letter.clue)+'</p><small>依据线索选择下方真实建筑投递格。</small></article>':"";
 const feedback=r?.lastWrong?'<p class="weather-note">刚才投到「'+esc(sites[r.lastWrong].name)+'」不正确，信封仍在桌上。</p>':"";
 const history=v.history.length?'<details data-post-sort-history="'+esc(worldMode)+'" '+(postSortHistoryOpen.has(worldMode)?'open':'')+'><summary>近7日完成凭证 '+v.history.length+' 份</summary>'+v.history.map(h=>'<div class="diary-fact"><div class="row"><b>第'+(h.day+1)+'天 · '+(h.errors===0?'完美分拣':'完成练习')+'</b><small>+'+h.reward+' 星币</small></div><small>错投 '+(h.errors===99?'99+':h.errors)+' 次 · #'+h.eventId+'</small></div>').join("")+'</details>':"";
 return '<section class="quest story-card" id="postSortPanel" aria-label="星光邮局分拣小游戏"><div class="row"><h3>📮 星光邮局分拣小游戏</h3><span class="pill">'+v.progress+'/4 · 第'+(v.day+1)+'天</span></div><p>在星光邮局3格内，每日阅读4封原创虚构练习信，通过职业与地点线索分入正确的格子。没有计时压力；错投可重试。全部正确完成奖励4星币，首次全对奖励6星币。仅游戏内个人练习，不读取或寄出真实邮件，也不改变小邮的真实邮路。</p>'+(r?'<small>错投 '+(r.errors===99?'99+':r.errors)+' 次 · 已分拣 '+r.progress+' 封</small>':"")+letter+feedback+bins+'<div class="actions">'+action+'</div>'+history+'</section>';
}
function postalReviewHTML(w){
 const v=postalReviewView(w),record=v.record,issue=record||v.issue,locked=busy||playerTraveling()||heldKeys.size>0,canGo=!!v.path?.length&&!locked,stops=issue?.stops||[];
 const rows=stops.map((s,i)=>{const visit=v.visits[i];return '<div class="diary-fact"><b>'+(visit?"✓ ":"")+esc(sites[s.place].name)+'</b><p>小邮实际工作 '+esc(dt(s.at))+' · #'+s.eventId+(visit?'<br>你的回访 '+esc(dt(visit.at))+' · #'+visit.eventId:'')+'</p></div>'}).join("");
 const controls=v.done?'<p class="pill">🏅 星灯邮路巡访纪念 #'+record.finishEventId+'</p>':!record?'<div class="actions"><button data-postal-review-go '+(canGo?"":"disabled")+'>前往邮局领取巡访卡</button><button class="primary" data-postal-review="accept" data-issue-id="'+(v.issue?.eventId||0)+'" '+(locked||!v.canAccept?"disabled":"")+'>领取邮路巡访卡</button></div>':v.next?'<div class="actions"><button data-postal-review-go '+(canGo?"":"disabled")+'>前往回访 '+esc(sites[v.next.place].name)+'</button><button class="primary" data-postal-review="visit" data-review-place="'+v.next.place+'" data-stop-id="'+v.next.eventId+'" '+(locked||!v.canVisit?"disabled":"")+'>登记此站回访</button></div>':'<div class="actions"><button data-postal-review-go '+(canGo?"":"disabled")+'>走近小邮交报告</button><button class="primary" data-postal-review="finish" '+(locked||!v.canFinish?"disabled":"")+'>提交巡访报告</button></div>'+(v.availablePost?"":'<p>小邮正在赶路、休息或交流，请等待。</p>');
 return '<section class="quest story-card" aria-label="小邮的邮路巡访"><div class="row"><h3>📮 小邮的邮路巡访</h3><span class="pill">'+v.visits.length+'/2 站</span></div><p>根据实际已发行镇报的两站邮路，按原顺序实地回访，再找小邮核对。巡访不等于亲眼见到先前邮差工作。</p>'+(issue?'<p class="tiny">来源镇报 #'+(record?record.issueId:issue.eventId)+' · '+esc(dt(record?record.issueAt:issue.at))+'</p>'+rows:'<p>尚无真实已发行镇报，等待小邮完成两站工作。</p>')+controls+'<p class="tiny">一次私人巡访纪念、好感最多+3，不增加星币或公共邮差进度。</p></section>';
}
function postalLiveHTML(w){
 const v=postalLiveView(w);if(!v)return "";
 const detail=postalLiveDescription(v);
 const message=v.issued?"今日镇报已发行 · #"+v.issued.eventId:v.done?"今日职业已完成，但没有可核实的新镇报。":v.qualifying?"当前站点需在工作时段实际连续工作半小时，抵达不等于完成。":v.place?"该站已收录或不符合当前工作时段，不会重复或提前计入进度。":"等待下一次实际邮路工作。";
 const rows=POSTAL_STATIONS.map(id=>{const stop=v.stops.find(r=>r.place===id),current=v.place===id;return '<li class="'+(stop?"postal-done":current?"postal-current":"")+'"><b>'+esc(sites[id].name)+'</b><small>'+(stop?"✓ "+esc(dt(stop.at))+" · #"+stop.eventId:current?(v.phase==="travel"?"→ 正在前往":"✉ 正在工作"):"尚未收录")+'</small></li>'}).join("");
 return '<section class="profession-card postal-live" aria-label="今日邮路实况"><div class="row"><b>✉ 小邮的今日邮路</b><span class="pill">'+v.count+'/2 站</span></div><p>'+esc(detail)+'</p><ul class="postal-stations">'+rows+'</ul><small>'+esc(message)+'</small><div class="actions"><button data-postal-follow>跟随小邮的实际路线</button></div></section>';
}
function postalBulletinHTML(){
 const rows=postalBulletinHistory(W),near=landmarkNear(W.player,"postoffice")&&!playerTraveling(),latest=rows[0],disabled=busy||playerTraveling();
 return '<section class="quest story-card" id="postalBulletin" aria-label="星灯镇报"><div class="row"><h3>📰 星灯镇报</h3><span class="pill">'+rows.length+'/7 期留存</span></div><p>小邮每天实际完成两站邮路后，整理当日可核实的居民工作、交易与会话；若保留上一期发行后发生的前一日见闻，可选录一条「上期之后」，保留真实日期。不把私人来信和聊天放入镇报。</p>'+postalLiveHTML(W)+postalReviewHTML(W)+(latest?'<p class="tiny">最新一期 '+esc(dt(latest.at))+' · 邮路完成 #'+latest.eventId+'</p>':'<p class="tiny">尚未发行，等待小邮实际完成两站邮路。</p>')+'<div class="actions"><button data-mail-go '+(disabled||near?"disabled":"")+'>前往邮局阅览镇报</button></div>'+(!near?'<small>到星光邮局3个合法通行格内阅览最近七期正文。</small>':rows.map((r,i)=>'<details class="town-letter" id="postalIssue-'+worldMode+'-'+r.eventId+'" '+(($("postalIssue-"+worldMode+"-"+r.eventId)?.open??i===0)?"open":"")+'><summary>第'+(r.day+1)+'天 · '+esc(dt(r.at))+' · 镇报 #'+r.eventId+'</summary><div class="letter-paper"><b>邮路线索</b><p>'+r.stops.map(s=>esc(sites[s.place].name)+' · #'+s.eventId).join(" → ")+'</p><b>本期生活消息</b>'+(r.highlights.length?r.highlights.map(h=>'<p>'+esc(postalBulletinHeadline(W,h))+' <small>· '+esc(dt(h.at))+' · #'+h.eventId+'</small></p>').join(""):'<p>本期暂无其他已核实消息。</p>')+'<small>小邮整理真实事件，不代表本人亲眼看到每件事。</small></div></details>').join(""))+'<p class="tiny">本世界镇报与个人游戏信件独立；免费阅览，无奖励或API消耗。</p></section>';
}
function travelerParcelHTML(){
 if(worldMode!=="public"||!W.parcels)return "";
 const v=W.parcels,visitors=W.visitors||[],held=PARCEL_ITEMS.filter(id=>collectionCount(W.player.inventory?.[id])>0);
 if(!visitors.some(p=>p.id===parcelRecipient))parcelRecipient="";
 if(!held.includes(parcelItem))parcelItem="";
 const locked=busy||playerTraveling()||heldKeys.size>0,near=v.near&&!playerTraveling(),canSend=near&&!locked&&!v.sentToday&&!v.hasEscrow&&v.available&&parcelRecipient&&parcelItem;
 const people='<option value="">请选择收件旅人</option>'+visitors.map(p=>'<option value="'+esc(p.id)+'" '+(p.id===parcelRecipient?"selected":"")+'>'+esc(p.name)+' #'+esc(p.id.slice(-4).toUpperCase())+'</option>').join("");
 const items='<option value="">请选择背包物品</option>'+held.map(id=>'<option value="'+id+'" '+(id===parcelItem?"selected":"")+'>'+ITEMS[id].icon+' '+ITEMS[id].name+'（'+collectionCount(W.player.inventory[id])+'）</option>').join("");
 const labels={pending:"待签收",declined:"已拒收 · 待取回",claimed:"已签收",recalled:"已取回"};
 const rows=v.records.map(r=>{
  const open=r.status==="pending"||r.status==="declined",full=collectionCount(W.player.inventory?.[r.item])>=ITEMS[r.item].max;
  const btn=(op,label,blocked)=>'<button data-parcel-operation="'+op+'" data-parcel-id="'+esc(r.id)+'" aria-label="'+label+ITEMS[r.item].name+' '+esc(r.other)+' #'+esc(r.otherTag)+'" '+(locked||!near||blocked?"disabled":"")+'>'+label+'</button>';
  const mayThank=r.direction==="in"&&r.status==="claimed"&&!r.thanks;
  const thanks=r.thanks&&Object.hasOwn(PARCEL_THANKS,r.thanks.kind)?'<div class="letter-paper"><b>💌 '+(r.direction==="out"?"收到感谢卡":"已回寄感谢卡")+'</b><p>'+esc(PARCEL_THANKS[r.thanks.kind])+'</p><small>'+esc(dt(r.thanks.at))+' · 仅双方可见</small></div>':"";
  const choices=mayThank?'<div class="letter-paper"><b>回寄一张感谢卡</b><small>无需物品或星币；每件仅一次，请主动选择。</small><div class="actions">'+Object.entries(PARCEL_THANKS).map(([id,note])=>'<button data-parcel-operation="thank" data-parcel-note="'+id+'" data-parcel-id="'+esc(r.id)+'" '+(locked||!near?"disabled":"")+'>'+esc(note)+'</button>').join("")+'</div></div>':"";
  const actions=open?(r.direction==="out"?btn("recall","取回",full):r.status==="pending"?btn("claim","签收",full)+btn("decline","拒收",false):""):"";
  return '<article class="town-letter"><div class="row"><b>'+ITEMS[r.item].icon+' '+ITEMS[r.item].name+' ×1</b><span class="pill">'+labels[r.status]+'</span></div><small>'+(r.direction==="out"?"寄给 ":"来自 ")+esc(r.other)+' #'+esc(r.otherTag)+' · '+esc(dt(r.at))+'</small>'+(r.updatedAt!==undefined?'<small style="display:block">最后处理 '+esc(dt(r.updatedAt))+'</small>':"")+(actions?'<div class="actions">'+actions+'</div>':"")+(actions&&full?'<small>背包已满，需要腾出空间才能签收或取回。</small>':"")+thanks+choices+'</article>';
 }).join("");
 const why=v.hasEscrow?"你有一件尚未处理的包裹，可在邮局取回。":v.sentToday?"今日已寄出一件，下一游戏日可再寄。":!near?"先实际走到星光邮局。":!v.available?"邮局暂满。":!visitors.length?"暂时没有其他在线旅人。":!held.length?"背包尚无可寄物品。":"选择收件人及物品，每次只寄一份。";
 return '<section class="quest story-card" id="travelerParcelPanel" aria-label="旅人包裹"><div class="row"><h3>📦 旅人包裹</h3><span class="pill">'+v.incoming+' 件待领取</span></div><p>给在线旅人寄送一件真实物品。邮局代为保管，收件人下次实际到邮局后自行签收或拒收；未签收可由寄件人取回。签收后可选一张私人感谢卡回寄。包裹与卡片都仅双方可见，不通过公共频道。</p><div class="actions"><button data-mail-go '+(locked||near?"disabled":"")+'>前往邮局寄取包裹</button><button data-parcel-sync '+(locked?"disabled":"")+'>同步包裹</button></div><div class="place-resident"><div style="flex:1"><label>收件旅人<select id="parcelRecipient" aria-label="收件旅人" '+(locked?"disabled":"")+'>'+people+'</select></label><label>寄送物品<select id="parcelItem" aria-label="寄送物品" '+(locked?"disabled":"")+'>'+items+'</select></label></div></div><button class="primary" data-parcel-send '+(canSend?"":"disabled")+'>确认寄出 1 份</button><small>'+esc(why)+'</small><h4>我的收件／寄件记录</h4>'+ (rows||'<div class="empty">尚无包裹记录。</div>')+'<small>每天每人限寄1件；每人最多3件待签收，寄件人同时仅1件待处理。拒收不会销毁物品；已处理记录最多保留全镇最近60件，未签收物品不自动销毁。仅游戏物品，无星币、API费用或真实邮件。</small></section>';
}
function mailReplyHTML(l,locked){
 const v=mailReplyOpportunity(W,l);if(!v)return "";
 if(v.record)return '<div class="letter-paper"><b>已当面回应 · '+esc(dt(v.record.at))+' · #'+v.record.eventId+'</b><div style="margin:8px 0;color:inherit">'+esc(v.question)+'</div><small>'+esc(l.senderName)+'：'+esc(v.reply)+' · 好感 +'+v.record.affinityGained+'</small></div>';
 return '<div class="place-resident"><div style="flex:1"><b>当面回应来信</b><p>'+esc(v.question)+'</p><small>'+esc(v.wait|| (v.ready?"已在寄信居民3个可通行格内。":"沿合法路线还需 "+v.steps+" 格；抵达后再回应。"))+'</small><div class="actions">'+(v.target?'<button data-mail-approach="'+l.id+'" '+(locked?"disabled":"")+' aria-label="前往'+esc(l.senderName)+'回应来信">前往'+esc(l.senderName)+'</button>':"")+'<button class="primary" data-mail-reply="'+l.id+'" '+(locked||!v.ready?"disabled":"")+' aria-label="当面回应'+esc(l.title)+'">当面回应</button></div></div></div>';
}
function mailboxHTML(){
 const box=mailView(W),nearOffice=landmarkNear(W.player,"postoffice")&&!playerTraveling(),disabled=busy||playerTraveling();
 const labels={locked:"未解锁",ready:"待领取",unread:"未读",read:"已阅读"};
 const cards=box.letters.map(l=>'<article class="town-letter '+l.status+'"><div class="row"><h4><span class="letter-envelope" aria-hidden="true">✉</span> '+esc(l.title)+'</h4><span class="pill">'+labels[l.status]+'</span></div><p>寄信居民：'+esc(l.senderName)+'</p>'+(l.status==="locked"?'<p>'+esc(l.condition)+'</p>'+friendshipProgressHTML(l):l.status==="ready"?'<p>已解锁，前往星光邮局领取。</p><div class="actions"><button data-mail-collect="'+l.id+'" '+(disabled||!nearOffice?"disabled":"")+' aria-label="领取'+esc(l.title)+'">领取信件</button></div>':l.status==="unread"?'<p>领取于 '+esc(dt(l.record.receivedAt))+' · 事件 #'+esc(l.record.eventId)+'</p><button class="primary" data-mail-read="'+l.id+'" '+(busy?"disabled":"")+' aria-label="阅读'+esc(l.title)+'">拆开来信</button>':'<div class="letter-paper">'+esc(l.text)+'<strong>'+esc(l.senderName)+' ✦</strong></div><p>领取 '+esc(dt(l.record.receivedAt))+' · 已读 '+esc(dt(l.record.readAt))+' · 事件 #'+esc(l.record.eventId)+'</p>')+mailReplyHTML(l,disabled)+(l.sourceEventId&&l.status!=="locked"?'<p class="tiny">来信依据：真实事件 #'+esc(l.sourceEventId)+'</p>':"")+'</article>').join("");
 return '<section class="collection-overview postbox-overview"><span class="eyebrow">游戏内私人信箱</span><h3>星光邮局</h3><p>'+box.ready+' 封待领取 · '+box.unread+' 封未读 · '+box.read+'/'+box.total+' 已阅读</p><small>居民会根据你在小镇实际发生的经历，解锁不同来信。到邮局 3 个可通行格内领信，之后随时可以拆开或重温。</small><div class="actions"><button data-mail-go '+(disabled||nearOffice?"disabled":"")+'>前往星光邮局</button></div><p class="tiny">'+(nearOffice?"已到邮局附近，可以领取信件。":playerTraveling()?"正在行走，抵达后再领取。":"尚未抵达邮局。")+'</p></section>'+postSortHTML(W)+travelerParcelHTML()+postalBulletinHTML()+courierHTML()+cards+'<p class="tiny">这是虚构游戏内来信，并非真实电子邮件。每个角色独立保存，所有信件均为一次性纪念，无星币、API 消耗。</p>';
}
async function goMailOffice(){
 if(!W||busy||playerTraveling())return;if(landmarkNear(W.player,"postoffice"))return show("已在邮局附近，可以领取信件。");
 const p=sites.postoffice;setView("follow");await act("move",{x:p.x,y:p.y});
}
let petRouteHome=true,petRouteKey="",petRouteCache=null;
function cachedPetRoute(w,a=travelPetAlbumView(w)){
 if(!a.following)return null;
 const key=[worldMode,w.player.x,w.player.y,petRouteHome,...a.entries.filter(e=>e.record).map(e=>e.place)].join("|");
 if(petRouteKey!==key){petRouteKey=key;petRouteCache=travelPetRoutePlan(w,petRouteHome)}
 return petRouteCache;
}
function petRouteHTML(w,a,locked){
 if(!a.following)return "";
 const plan=cachedPetRoute(w,a),next=plan?.next;
 return '<div class="chest-item" aria-label="建议同行路线"><div class="row"><b>🧭 建议同行路线</b><span class="pill">'+(plan?plan.steps+" 格":"暂不可达")+'</span></div><div class="actions"><button data-pet-plan-toggle aria-pressed="'+petRouteHome+'">'+(petRouteHome?"✓ 最后回小屋":"只游剩余景点")+'</button></div>'+(next?'<p>'+plan.visits.map(v=>esc(sites[v.place].name)).join(" → ")+'</p><small>'+(next.steps?"下一站 "+esc(sites[next.place].name)+" · 步行 "+next.steps+" 格":next.place==="cottage"?"已在小屋附近，可自行安排旅伴休息。":"已在下一站附近，请主动登记同行纪念。")+'</small>'+(next.steps?'<div class="actions"><button class="primary" data-pet-plan-next '+(locked?"disabled":"")+'>沿建议路线前往'+esc(sites[next.place].name)+'</button></div>':""):'<small>剩余景点已收齐。</small>')+'<small>按当前实际位置与未收藏景点计算最短合法步行格数；每次只前往下一站，不自动登记或喂养。</small></div>';
}
function travelPetAlbumHTML(w,locked){
 const a=travelPetAlbumView(w);
 return '<section class="story-journal" aria-label="星羽雀四景旅行册"><div class="row"><h3>📖 星羽雀四景旅行册</h3><span class="pill">'+a.count+'/'+a.total+'</span></div><p>'+(a.count===a.total?"四份同行纪念全部收藏！":a.following?"带星羽雀走到四处风景地，抵达3个合法通行格内即可登记一次。":"星羽雀正在小屋休息。再次带它出游后才能登记新纪念。")+'</p>'+petRouteHTML(w,a,locked)+a.entries.map(e=>'<div class="chest-item"><div class="row"><b>'+e.icon+' '+esc(e.title)+'</b><span class="pill">'+(e.record?"已收藏":esc(e.name))+'</span></div>'+(e.record?'<small>'+esc(dt(e.record.at))+' · #'+e.record.eventId+'</small>':'<div class="actions"><button data-pet-go="'+e.place+'" '+(locked||!a.following||e.near?"disabled":"")+'>前往'+esc(e.name)+'</button><button class="primary" data-pet-scene="'+e.place+'" '+(locked||!e.available?"disabled":"")+'>登记同行纪念 · '+esc(e.name)+'</button></div>')+'</div>').join("")+'<small>这是游戏内文字纪念，不拍摄截图；无额外星币、物品或好感奖励，私人保存。</small></section>';
}
function petPerchHTML(w,locked=busy||playerTraveling()||heldKeys.size>0){
 const v=petPerchView(w),a=v.active;
 const rows=v.entries.map(e=>'<div class="chest-item"><div class="row"><b>🐦 '+esc(e.name)+'</b><span class="pill">'+(e.record?"✓ 已完成":a?.station===e.id?"正在停栖":"待练习")+'</span></div><small>木桩 ('+e.perch.x+','+e.perch.y+') → 召回点 ('+e.call.x+','+e.call.y+')</small>'+(e.record?'<small>'+esc(dt(e.record.at))+' · 停栖 #'+e.record.startId+' · 召回 #'+e.record.eventId+'</small>':a?.station===e.id?'<div class="actions"><button data-pet-perch-go="'+e.id+':call" '+(locked||v.canRecall?"disabled":"")+'>前往'+esc(e.name)+'召回点</button><button class="primary" data-pet-perch-recall="'+e.id+'" '+(locked||!v.canRecall?"disabled":"")+'>召回星羽雀 · '+esc(e.name)+'</button></div>':'<div class="actions"><button data-pet-perch-go="'+e.id+':perch" '+(locked||!v.following||e.near?"disabled":"")+'>前往'+esc(e.name)+'</button><button class="primary" data-pet-perch-start="'+e.id+'" '+(locked||!e.canStart?"disabled":"")+'>停栖 · '+esc(e.name)+'</button></div>')+'</div>').join("");
 return '<section class="story-journal" id="petPerchPanel" aria-label="星羽雀停栖小游戏"><div class="row"><h3>🐦 星羽雀停栖小游戏</h3><span class="pill">'+(v.count===v.total?"🏅 星羽雀默契搭档":v.count+"/"+v.total)+'</span></div><p>晴好白天，携带星羽雀实际走到晨风花径的两个木桩，分别让它停栖，再独自走到对应召回点召回。鸟会留在木桩上，地图显示召回点；两次完成后收藏私人纪念。</p>'+(!v.adopted?'<p>请先在「经营 → 小屋」领养星羽雀。</p>':a?'<p><b>正在'+esc(a.name)+'停栖 · #'+a.startId+'</b>，请走到指定召回点。<button data-pet-perch-cancel '+(locked?"disabled":"")+'>结束本次练习</button></p>':!v.open?'<p>等待晴好白天。</p>':!v.following?'<p>请先带星羽雀出游。</p>':'')+rows+'<small>私人虚构小游戏，不需要喂养、不增加星币或好感。跨日、天黑或雨雪自动结束未完成练习，星羽雀回到你身边。</small></section>';
}
function travelPetHTML(w){
 const v=travelPetView(w),locked=busy||playerTraveling()||heldKeys.size>0,pet=v.pet;
 return '<section class="house-card" aria-label="私人旅行伙伴"><div class="row"><h3>🐦 星羽雀 · 旅行伙伴</h3><span class="pill">'+(pet?(v.perched?"正在停栖":v.following?"陪伴旅行":"小屋休息"):"尚未领养")+'</span></div>'+(pet?'<p>这只原创虚构小鸟会飞在你的角色身边。它不会跟随其他玩家，也不消耗模型。照料纪念 '+pet.care+'/10。</p><div class="farm-progress" role="progressbar" aria-label="星羽雀照料纪念" aria-valuenow="'+pet.care+'" aria-valuemin="0" aria-valuemax="10"><i style="width:'+pet.care*10+'%"></i></div><div class="actions"><button data-pet="feed" '+(locked||!v.canFeed?"disabled":"")+'>喂养星莓 ×1</button><button data-pet-go="cottage" '+(locked||v.nearHome?"disabled":"")+'>前往小屋与旅伴互动</button><button data-pet="'+(pet.mode==="following"?"home":"follow")+'" '+(locked||!v.canToggle?"disabled":"")+'>'+ (pet.mode==="following"?"让星羽雀在小屋休息":"带星羽雀出游")+'</button></div><p class="tiny">'+(v.fed?"今日已喂养":pet.care===10?"已集齐照料纪念":"背包星莓 "+v.berries+" · 每游戏日可选喂养一次")+'。不喂养不会受伤、离开或减少好感。</p>':'<p>晴天或多云的白天，到晨风花径附近，在3个可通行格内免费领养一次星羽雀。无需背包物品。</p><div class="actions"><button data-pet-go="meadow" '+(locked||v.nearMeadow?"disabled":"")+'>前往晨风花径领养</button><button class="primary" data-pet="adopt" '+(locked||!v.canAdopt?"disabled":"")+'>领养星羽雀</button></div><p class="tiny">'+(v.open?"当前天气和时段适合领养":"等待晴天或多云白天")+'</p>')+'</section>' +petPerchHTML(w,locked)+(pet?travelPetAlbumHTML(w,locked):"");
}
function furnitureArt(id,slots=null){return '<span class="furniture-art furniture-'+id+'" aria-hidden="true"><i></i><i></i><i></i>'+(id==="medalShelf"?'<span class="shelf-minis">'+Array.from({length:3},(_,i)=>slots?.[i]?'<b class="filled">'+esc(slots[i].icon)+'</b>':"<b>·</b>").join("")+'</span>':id==="homeAquarium"&&slots?.item?'<span class="tank-fish tank-'+esc(slots.item)+'"><b></b></span>':"")+'</span>'}
function chestHTML(h){
 const locked=busy||playerTraveling()||!landmarkNear(W.player,HOUSE.location)||!h.chestPlaced;
 const rows=CHEST_ITEMS.filter(id=>(W.player.inventory?.[id]||0)>0||(h.storage[id]||0)>0).map(id=>{
  const item=ITEMS[id],held=W.player.inventory?.[id]||0,stored=h.storage[id]||0;
  const deposit=Math.min(held,h.capacity-h.stored),withdraw=Math.min(stored,item.max-held);
  const button=(op,q)=>'<button data-chest-op="'+op+'" data-chest-item="'+id+'" data-chest-quantity="'+q+'" '+(locked||!(op==="deposit"?deposit:withdraw)?"disabled":"")+'>'+(op==="deposit"?"存放":"取出")+item.name+' ×'+q+'</button>';
  return '<div class="chest-item"><div class="row"><b>'+item.icon+' '+item.name+'</b><span class="pill">背包 '+held+'/'+item.max+' · 箱内 '+stored+'</span></div><div class="actions">'+button("deposit",1)+(deposit>1?button("deposit",deposit):"")+button("withdraw",1)+(withdraw>1?button("withdraw",withdraw):"")+'</div></div>';
 }).join("");
 return '<section class="house-card chest-card"><div class="row"><h3>'+furnitureArt("chest")+' 橡木储藏箱</h3><span class="pill">'+h.stored+'/'+h.capacity+' 份</span></div><div class="farm-progress" role="progressbar" aria-label="储藏箱容量" aria-valuenow="'+h.stored+'" aria-valuemin="0" aria-valuemax="'+h.capacity+'"><i style="width:'+h.stored/h.capacity*100+'%"></i></div><p>'+(!h.chestPlaced?(h.owned.chest?"请先在小屋摆放储藏箱。":"在齿轮工坊花10星币购买，并带回小屋摆放。"):locked?"到小屋附近即可存取。":"已摆放 · 可以存取物品。")+'</p>'+(h.chestPlaced?(rows||'<div class="empty">背包和储藏箱中暂无可存放生活物品。</div>'):"")+'<p class="tiny">40份总容量；背包每种仍最多20份。委托果篮和家具不能存入，箱内物品不参与交易、制作或赠礼。取空后才能收回箱子，不消耗API。</p></section>';
}
function kitchenHTML(h){
 const near=landmarkNear(W.player,HOUSE.location),walk=playerTraveling(),locked=busy||walk||!near||!h.stovePlaced,bag=W.player.inventory||{};
 const rows=Object.values(RECIPES).filter(r=>r.home!==false).map(r=>{
  const state=recipeStatus(bag,r),ingredients=Object.entries(r.inputs).map(([id,count])=>'<span class="pill '+((bag[id]||0)>=count?"":"bad")+'">'+ITEMS[id].icon+' '+ITEMS[id].name+' '+(bag[id]||0)+'/'+count+'</span>').join(" ");
  return '<div class="chest-item"><div class="row"><b>'+ITEMS[r.output].icon+' '+ITEMS[r.output].name+'</b><span class="pill">背包 '+(bag[r.output]||0)+'/'+ITEMS[r.output].max+'</span></div><div class="actions">'+ingredients+'</div>'+recipeIngredientGuideHTML(r)+'<div class="actions"><button class="primary" data-economy="craft" data-recipe="'+r.output+'" data-station="cottage" '+(locked||state.missing.length||state.full?"disabled":"")+'>在家'+r.verb+r.name+' ×1</button></div></div>';
 }).join("");
 return '<section class="house-card kitchen-card" id="homeKitchen"><div class="row"><h3>'+furnitureArt("stove")+' 暖炉料理台</h3><span class="pill">'+(h.stovePlaced?"已摆放":"未摆放")+'</span></div><p>'+(!h.stovePlaced?(h.owned.stove?"请先在小屋摆放料理台。":"在齿轮工坊花12星币购买并摆放。"):walk?"正在行走，抵达后可制作。":!near?"请回到小屋附近。":"在家即可制作，原料齐全时直接操作。")+'</p>'+rows+'<p class="tiny">原有面包坊、茶亭和咖啡馆仍免费开放；在家制作消耗完全相同的背包原料，无额外星币或API。箱内原料需先取出。</p></section>';
}
function gatheringHTML(){
 const allow=!busy&&!playerTraveling()&&!heldKeys.size,h=houseView(W),bag=W.player.inventory||{},atShop=landmarkNear(W.player,HOUSE.shop);
 const craft=Object.entries(FURNITURE).filter(([,item])=>item.inputs).map(([id,item])=>{
  const hasMaterials=Object.entries(item.inputs).every(([id,n])=>(bag[id]||0)>=n);
  const ingredientText=Object.entries(item.inputs).map(([material,n])=>ITEMS[material].icon+" "+ITEMS[material].name+" "+(bag[material]||0)+"/"+n).join(" · ");
  return '<div class="furniture-shop-item">'+furnitureArt(id)+'<div><b>'+item.name+'</b><p>'+item.description+'<br>'+ingredientText+'<br>储物 '+h.available[id]+' · 已拥有 '+h.owned[id]+'/'+item.max+' · 无星币费用</p></div><button class="primary" data-house-craft="'+id+'" '+(allow&&atShop&&hasMaterials&&h.owned[id]<item.max?"":"disabled")+'>制作'+item.name+'</button></div><p class="tiny">'+(h.owned[id]>=item.max?"已经拥有最多"+item.max+"件"+item.name+"。":!hasMaterials?"请先收齐材料。":atShop?"材料齐全，已到工坊附近。":"材料齐全，前往工坊3格内即可制作。")+'</p>';
 }).join("")+'<div class="actions"><button data-house-go="workshop" '+(allow?"":"disabled")+'>前往齿轮工坊制作</button></div>';
 return '<section class="house-card gathering-card" id="gatherPanel"><div class="row"><h3>🌿 自然采集</h3><span class="pill">免费 · 每日刷新</span></div><p>在地图上寻找银杏落枝、月湾圆石、东境风铃藤丝、松泉薄荷和雨露菇。每个采集点每个角色每天可拾取1份，不影响其他旅人。材料可存入储藏箱；松泉薄荷仅春夏晴天或多云白天可采，可到茶亭制作松泉清茶，也能与钓到的月湾鲈鱼在咖啡馆熬制香草鱼煲；雨露菇在春秋雨天的白天长出，可制作暖汤。南境潮音贝只在退潮时出现，汐舟与绘溪尤其喜爱。</p><div class="collection-overview"><b>🌊 南境潮汐 · '+(coastTide(W.minute).low?"退潮，可拾贝":"涨潮，等待退潮")+'</b><p>今日退潮 '+coastTide(W.minute).today+' · 明日 '+coastTide(W.minute).tomorrow+'。游戏潮汐不会改变安全步行路线。</p><small>点击地图采集标记可打开对应材料卡；查看开放时段，再明确前往和采集。</small></div>'+gatherTravelView(W).map(v=>{
  const item=ITEMS[v.item],status=v.record?"今日已采集 · 下次开放日恢复":!v.available?v.reason:v.full?"背包已满":v.near?"已到采集点":"可以采集 · 需前往";
  const window=v.window,range=window?(window.open?"当前开放至 "+dt(window.to):"下一开放 "+dt(window.from)+"–"+dt(window.to)):"未来28游戏日无可核验开放时段";
  return '<div class="inventory-item" id="gatherNode-'+v.id+'" aria-label="'+esc(item.name+'采集点')+'"><span class="item-icon">'+item.icon+'</span><div><b>'+item.name+' · '+sites[v.place].name+'</b><p>'+status+'<br>背包 '+v.held+'/'+item.max+' · '+(v.steps===null?"暂无合法路线":v.steps===0?"已在3格范围":"合法步行 "+v.steps+" 格")+'<br>'+esc(range)+(v.full?" · 先腾出背包空间":"")+'</p><div class="actions"><button data-gather-go="'+v.id+'" '+(allow&&v.steps>0?"":"disabled")+'>前往'+item.name+'采集点</button><button class="primary" data-gather="'+v.id+'" '+(allow&&v.available&&v.near&&!v.record&&!v.full?"":"disabled")+'>采集'+item.name+'</button></div></div></div>';
 }).join("")+'<h4>齿轮工坊 · 手工家具</h4>'+craft+'<div class="actions"><button data-collection-tab="coop">查看月湾灯道共建</button></div></section>';
}
async function goGather(id){
 if(!W||busy||playerTraveling()||heldKeys.size||!Object.hasOwn(GATHER_NODES,id))return;
 const v=GATHER_NODES[id],path=mapLegalRadiusRoute(W.player,v,3);
 if(!path){show("暂无可通行路线");return}if(!path.length){show("已到采集点附近");return}
 const d=path.at(-1);setView("follow");await act("move",d);
}
let medalShelfSlot=0;
function medalShelfHTML(v){
 const locked=busy||playerTraveling()||heldKeys.size>0||!v.near||!v.placed,slot=v.slots[medalShelfSlot];
 const slots=v.slots.map((r,i)=>'<button class="medal-slot" data-medal-shelf-slot="'+i+'" aria-pressed="'+(i===medalShelfSlot)+'" aria-label="选择纪念架第'+(i+1)+'格">'+(r?esc(r.icon+" "+r.title):"空格")+'<br><small>第'+(i+1)+'格</small></button>').join("");
 const entries=v.entries.map(e=>{const used=v.slots.find(s=>s?.id===e.id);return '<div class="chest-item"><div class="row"><b>'+esc(e.icon+" "+e.title)+'</b><span class="pill">'+(used?"已展示第"+(used.slot+1)+"格":e.earned?"已获得":e.count+"/"+e.total+" · 尚未获得")+'</span></div>'+(e.earned?'<small>真实凭证 '+e.evidenceIds.map(id=>"#"+id).join("、")+'</small><button data-medal-shelf-display="'+e.id+'" '+(locked||used?"disabled":"")+' aria-label="'+(slot?"替换为":"展示")+esc(e.title)+'">'+(slot?"替换为":"展示")+esc(e.title)+'</button>':'<button '+(['fishRelease','tideSurvey','farmStudy'].includes(e.id)?'data-medal-go="'+e.id+'"':e.tab==="place"?'data-place-guide="library"':'data-collection-tab="'+e.tab+'"')+'>查看获得方式</button>')+'</div>'}).join("");
 return '<section class="house-card medal-shelf-card" id="medalShelfPanel" aria-label="星旅纪念架"><div class="row"><h3>'+furnitureArt("medalShelf",v.placed?v.slots:null)+' 星旅纪念架</h3><span class="pill">已获得 '+v.earned+'/'+v.entries.length+' 种纪念</span></div><p>'+(!v.owned?"在齿轮工坊使用银杏落枝和月湾圆石各1份制作。":!v.placed?"请先回小屋摆放纪念架，收回后已选的纪念仍保留。":v.near?"已到小屋：先选择一格，再展示已获得的纪念。":"请沿可通行路线回小屋3格内布置。")+'</p><div class="medal-shelf-slots">'+slots+'</div><p>当前选择第'+(medalShelfSlot+1)+'格 · '+(slot?esc(slot.title):"空格")+'</p><button data-medal-shelf-clear '+(locked||!slot?"disabled":"")+' aria-label="取下当前纪念">取下当前纪念</button>'+entries+'<small>展示只引用当前角色真实成就，没有消耗或重新奖励；同一纪念只能占一格。其他旅人的成就和布置不会进入你的私人小屋。</small></section>';
}
function homeRestHTML(){
 const v=homeRestView(W),locked=busy||playerTraveling()||heldKeys.size>0,personal=worldMode==="private";
 const reason=!personal?"共享小镇的时钟属于所有旅人，不能由单人快进。":!v.near?"请先走到自己的小屋3个可通行格内。":mode!=="rule"?"先切回免费生活模式，夜间休息不会调用模型。":v.available?"将真实推进 "+v.steps+" 次半小时生活节拍，直到 "+dt(v.targetAt)+"。":"下一次开放："+dt(v.nextBedtime)+"（22:00至次日06:00前）。";
 return '<section class="story-journal" aria-label="小屋夜间休息"><div class="row"><b>🌙 固定床 · 夜间休息</b><span class="pill">'+(personal?v.available?"夜间可休息":"白天或未到小屋":"仅个人小镇")+'</span></div><p>'+esc(reason)+'</p><button class="primary" data-home-rest '+(!personal||!v.available||mode!=="rule"||locked?"disabled":"")+'>休息到清晨'+(v.targetAt!==null?' · '+esc(dt(v.targetAt)):'')+'</button><small>明确确认后暂停自动生活，按原引擎真实推进：居民照常行动、农作物成熟、鱼线等待和跨日历史继续；已有AI意图仍可在有效期内执行，但不产生新模型调用。不会跳过共享世界时间或发放奖励。</small>'+(v.last?'<small>最近一次：'+esc(dt(v.last.from))+' → '+esc(dt(v.last.at))+' · '+v.last.steps+' 个节拍 · #'+v.last.eventId+'</small>':'')+'</section>';
}
function homeAquariumHTML(v){
 const locked=busy||playerTraveling()||heldKeys.size>0||!v.placed||!v.near;
 const rows=v.entries.filter(e=>e.held>0).map(e=>'<div class="chest-item"><div class="row"><b>'+ITEMS[e.id].icon+' '+ITEMS[e.id].name+'</b><span class="pill">背包 '+e.held+'</span></div><button data-tank-stock="'+e.id+'" '+(locked||v.fish?"disabled":"")+' aria-label="放入水景缸 '+ITEMS[e.id].name+'">放入 ×1</button></div>').join("");
 return '<section class="house-card" aria-label="月湾水景缸"><div class="row"><h3>'+furnitureArt("homeAquarium",v.placed?v.fish:null)+' 月湾水景缸</h3><span class="pill">'+(v.fish?"1/1 条":"0/1 条")+'</span></div><p>'+(!v.owned?"到齿轮工坊使用银杏落枝、月湾圆石各1份制作。":!v.placed?"将水景缸摆放在小屋空格。":!v.near?"走到居民小屋3个合法通行格内才可存取。":"放入真实背包鱼获一条，欣赏游鱼。")+'</p>'+(v.fish?'<div class="collection-overview"><b>'+ITEMS[v.fish.item].icon+' '+ITEMS[v.fish.item].name+' 正在缸中</b><p>放入凭证 #'+v.fish.eventId+' · '+esc(dt(v.fish.at))+'</p><button class="primary" data-tank-withdraw="'+v.fish.item+'" '+(locked||v.full?"disabled":"")+' aria-label="取回水景缸 '+ITEMS[v.fish.item].name+'">取回 ×1</button>'+(v.full?'<small>背包已满，腾出空间才能取回。</small>':"")+'</div>':v.placed?(rows||'<small>背包暂无鱼获，可先去钓鱼。</small>'):"")+'<div class="actions"><button data-house-go="cottage" '+(busy||playerTraveling()||v.near?"disabled":"")+'>前往小屋水景缸</button><button data-collection-tab="fish">去钓鱼</button></div><small>鱼不消耗、不繁殖，不算公共水族捐赠或新鱼获。取回后才能收回家具。仅本人当前世界可见。</small></section>';
}
function homePortraitWallHTML(w,v){
 const locked=busy||playerTraveling()||heldKeys.size>0||!v.near;
 const slots=HOME_PORTRAIT_SLOTS.map(slot=>{const r=v.slots[slot],n=r&&w.npcs.find(n=>n.id===r.id),name=slot==="left"?"左侧画框":"右侧画框";
  return '<div class="home-photo-frame"><b>'+name+'</b>'+(r&&n?'<canvas class="home-photo-canvas" width="192" height="92" data-portrait-card="'+esc(r.id)+'" role="img" aria-label="'+esc(n.name)+'的墙上旅行合影"></canvas><small>'+esc(n.name)+' · '+esc(sites[r.photo.place].name)+'</small><button data-home-photo-clear="'+slot+'" '+(locked?"disabled":"")+' aria-label="取下'+name+'合影">取下合影</button>':'<div class="home-photo-empty">✧ 暂未展示</div>')+'</div>'
 }).join("");
 const rows=v.records.map(r=>{const n=w.npcs.find(n=>n.id===r.id),already=Object.values(v.slots).find(s=>s?.id===r.id);
  return '<div class="chest-item"><div class="row"><b>'+esc(n?.name||r.id)+' · '+esc(sites[r.place].name)+'</b><small>原合影 #'+r.eventId+'</small></div><div class="actions">'+HOME_PORTRAIT_SLOTS.map(s=>'<button data-home-photo-display="'+esc(r.id)+'" data-home-photo-slot="'+s+'" '+(locked||already?"disabled":"")+' aria-label="'+(v.slots[s]?"更换":"挂上")+(s==="left"?"左侧":"右侧")+'画框：'+esc(n?.name||r.id)+'">'+(v.slots[s]?"更换":"挂上")+(s==="left"?"左框":"右框")+'</button>').join("")+'</div>'+(already?'<small>已展示在'+(already.slot==="left"?"左侧":"右侧")+'画框</small>':"")+'</div>'
 }).join("");
 return '<section class="house-photo-wall" aria-label="小屋旅行合影墙"><div class="row"><b>📷 旅行合影墙</b><span class="pill">'+v.count+'/2 画框</span></div><div class="home-photo-frames">'+slots+'</div><details '+(homePhotoWallOpen?"open":"")+' id="homePhotoWallChoices"><summary>布置合影 · '+v.records.length+' 张实地纪念卡</summary><p class="tiny">'+(v.near?"选择自己的既有合影，挂上或更换任一画框。":"先实际回到小屋3个合法格内才可修改。")+'</p>'+(rows||'<small>还没有真实合影；去探索与空闲居民留影。</small>')+'<div class="actions"><button data-house-go="cottage" '+(busy||playerTraveling()||v.near?"disabled":"")+'>返回小屋布置</button><button data-collection-tab="explore">查看居民旅途合影册</button></div></details><small>画框只展示已有合影，取下或更换不消耗照片，也不影响居民、星币和API。</small></section>';
}
let homePhotoWallOpen=false;
function housingHTML(){
 const h=houseView(W),medals=medalShelfView(W,h),tank=homeAquariumView(W,h),photos=homePortraitWallView(W),homeStory=homeStoryView(W),atHome=economyNear(HOUSE.location),atShop=economyNear(HOUSE.shop),walk=playerTraveling(),allow=!busy&&!walk;
 const cells=[],moveSource=houseMoveSource(h),canMove=allow&&!heldKeys.size&&landmarkNear(W.player,HOUSE.location);
 for(let y=0;y<HOUSE.height;y++)for(let x=0;x<HOUSE.width;x++){
  const key=houseCell(x,y),fixed=HOUSE.reserved[key],placed=h.placements[key],id=fixed||placed,name=placed?FURNITURE[placed].name+(placed==="medalShelf"&&medals.slots.some(Boolean)?" · "+medals.slots.filter(Boolean).map(r=>r.title).join("、"):""):fixed==="bed"?"固定床":fixed==="door"?"房门":"空地";
  const source=!!moveSource&&moveSource.x===x&&moveSource.y===y,moving=houseTool==="move",moveTarget=moving&&!!moveSource&&!fixed&&!source&&placed!==moveSource.item;
  const editable=moving?canMove&&!fixed&&(moveSource?source||moveTarget:!!placed):allow&&atHome&&!fixed&&(houseTool==="remove"?!!placed&&!(placed==="chest"&&h.stored>0)&&!(placed==="homeAquarium"&&tank.fish):!placed&&Object.hasOwn(FURNITURE,houseTool||"")&&h.available[houseTool]>0);
  const hint=moving?(source?"，已选中，点击取消":moveTarget?(placed?"，点击交换":"，点击移到此格"):(placed&&!moveSource?"，点击选择家具":"")):"";
  cells.push('<button class="house-cell '+(fixed?"fixed ":placed?"placed ":"")+(editable?"editable ":"")+(source?"move-source":moveTarget&&editable?"move-target":"")+'" data-house-x="'+x+'" data-house-y="'+y+'" data-house-item="'+(placed||"")+'" aria-label="第 '+(y+1)+' 行第 '+(x+1)+' 格，'+name+hint+'" '+(moving?'aria-pressed="'+source+'" ':"")+'title="'+name+hint+'" '+(editable?"":"disabled")+'>'+(id?furnitureArt(id,id==="medalShelf"?medals.slots:id==="homeAquarium"?tank.fish:null):'<span class="floor-dot" aria-hidden="true"></span>')+'</button>');
 }
 const moveBar='<div class="house-move-bar"><div class="row"><button class="'+(houseTool==="move"?"active":"")+'" data-house-tool="move" aria-pressed="'+(houseTool==="move")+'" '+(!canMove||!h.count?"disabled":"")+'>移动／交换家具</button>'+(moveSource?'<button id="cancelHouseMove">取消选择</button>':"")+'</div><p class="tiny" role="status">'+(moveSource?"已选 "+FURNITURE[moveSource.item].name+"（第 "+(moveSource.y+1)+" 行第 "+(moveSource.x+1)+" 格）。点击空格移动，点击不同家具交换；金框是所选家具。":houseTool==="move"?"点击要移动的家具，再选择目的格。": "实地回到小屋后可直接移动或交换已布置家具，不必清空箱子或水景缸。")+'</p></div>';
 const shop=Object.entries(FURNITURE).filter(([,item])=>!item.inputs).map(([id,item])=>'<div class="furniture-shop-item">'+furnitureArt(id)+'<div><b>'+item.name+'</b><p>'+item.description+'<br>储物 '+h.available[id]+' · 已拥有 '+h.owned[id]+'/'+item.max+'</p></div><button data-house-buy="'+id+'" '+(allow&&atShop&&W.player.coins>=item.price&&h.owned[id]<item.max?"":"disabled")+' aria-label="购买'+item.name+'">'+item.price+' 星币</button></div>').join("");
 return recipeSourceReturnHTML()+workshopCircuitHTML(W)+travelPetHTML(W)+gatheringHTML()+'<section class="house-card"><div class="row"><div><span class="eyebrow">属于你的私人空间</span><h3>我的星灯小屋</h3></div><span class="pill">'+h.count+' 件家具</span></div><p>每个角色免费拥有一间独立小屋。房门和床固定，其他格子可以自由布置。</p><div class="room-wall" aria-hidden="true"><span class="room-window"></span><span class="room-clock">✦</span><span class="room-window"></span></div>'+homePortraitWallHTML(W,photos)+(starRiddleView(W).complete?'<div class="story-journal home-certificate"><b>🏅 星轨寻谜证书</b><small>星灯广场 · 完成 #'+starRiddleView(W).completionEventId+' · '+esc(dt(starRiddleView(W).completedAt))+'</small></div>':"")+(homeStory.status==="complete"?'<div class="story-journal home-certificate"><b>🏅 齿轮工坊家园认证</b><small>砾石颁发 · 完成 #'+homeStory.completionEventId+' · '+esc(dt(homeStory.completedAt))+'</small></div>':"")+moveBar+'<div class="house-room" role="group" aria-label="小屋地板，五列四行">'+cells.join("")+ '</div>'+homeRestHTML()+'<div class="actions"><button data-house-go="cottage" '+(allow?"":"disabled")+'>前往居民小屋</button></div><p class="house-status">'+(walk?"正在行走":atHome?(houseTool==="move"?"已到小屋附近 · 可直接移动或交换家具":Object.hasOwn(FURNITURE,houseTool)&&h.available[houseTool]>0?"已选择"+FURNITURE[houseTool].name+" · 点击空格摆放":"已到小屋附近 · 选择家具，然后点击空格"): "到居民小屋 3 格内即可布置")+'</p><h4>布置工具</h4><div class="house-tools">'+Object.entries(FURNITURE).map(([id,item])=>'<button data-house-tool="'+id+'" aria-pressed="'+(houseTool===id)+'" class="'+(houseTool===id?"active":"")+'" '+(h.available[id]?"":"disabled")+'>'+item.name+' ×'+h.available[id]+'</button>').join("")+'<button data-house-tool="remove" aria-pressed="'+(houseTool==="remove")+'" class="'+(houseTool==="remove"?"active":"")+'">收回家具</button></div><p class="tiny">'+(houseTool==="move"?"移动工具已开启，箱子、鱼和纪念品随家具保留。":houseTool==="remove"?"点击已摆放的家具即可收回，不会丢失。":Object.hasOwn(FURNITURE,houseTool||"")?"当前选择："+FURNITURE[houseTool].name:"先在工坊购买或制作家具，再选择布置工具。")+'</p></section>'+medalShelfHTML(medals)+homeAquariumHTML(tank)+chestHTML(h)+kitchenHTML(h)+'<section class="house-card furniture-shop"><div class="row"><h3>齿轮工坊 · 家具</h3><span class="pill">'+W.player.coins+' 星币</span></div>'+shop+'<div class="actions"><button data-house-go="workshop" '+(allow?"":"disabled")+'>前往齿轮工坊</button></div><p class="tiny">'+(atShop?"已到工坊附近，可以购买家具。":"到工坊 3 格内购买；普通家具最多3件，储藏箱与料理台各最多1件。")+'</p></section>';
}
async function goHouse(place){
 if(!W||busy||playerTraveling()||![HOUSE.location,HOUSE.shop].includes(place))return;
 const path=mapLegalRadiusRoute(W.player,sites[place],3);if(!path){show("暂无可通行路线");return}if(!path.length){show("已在目标附近");return}
 const d=path.at(-1);setView("follow");await act("move",{x:d.x,y:d.y});
}
let opportunityCacheWorld=null,opportunityCache=null;
const opportunityExpanded=new Set();
function currentOpportunityView(w,fresh=false){
 if(fresh||opportunityCacheWorld!==w){const field=destinationDistanceField(w.player);opportunityCache=todayOpportunityView(w,t=>destinationFieldPath(field,t));opportunityCacheWorld=w}
 return opportunityCache;
}

function travelerJourneyHTML(w){
 const v=travelerJourneyView(w);if(!v)return "";
 const track=journeyTrack(trackedQuest)?trackedQuest:"journey",guide=travelerJourneyGuide(w,track,v),g=guide?.target||guide?.wait,walking=playerTraveling(),active=journeyTrack(trackedQuest);
 const stage=v.next?.chapter??3,cards=v.chapters.map((c,i)=>'<div class="journey-chapter '+(c.count===c.total?"complete":i===stage?"current":"")+'"><span>'+["✦","🌿","💝","🏡"][i]+'</span><strong>'+esc(c.name)+'</strong><small>'+c.count+'/'+c.total+'</small></div>').join("");
 const rows=v.steps.map(s=>'<li class="'+(s.done?"journey-done":"")+'"><span>'+ (s.done?"✓":s.icon)+'</span><div><b>'+esc(s.title)+'</b><small>'+esc(s.detail)+'</small></div></li>').join("");
 const choices=!v.complete&&(v.next.id==="produce"||/^(farm|fish):/.test(g?.entry||""))?'<div class="journey-choices" role="group" aria-label="我的生活方式"><button type="button" data-journey-track="journey-farm" aria-pressed="'+(track==="journey-farm")+'"><b>🌱 农田生活</b><small>播种、浇水、成熟、出售</small></button><button type="button" data-journey-track="journey-fish" aria-pressed="'+(track==="journey-fish")+'"><b>🎣 水岸生活</b><small>免费抛竿、收竿、出售</small></button></div>':"";
 const path=guide?.target?mapLegalRadiusRoute(w.player,guide.target,3):null;
 const state=g?esc(g.label):"暂时没有可用目标",detail=guide?.target?(g.detail||"实地到达后互动")+(path?.length?" · "+path.length+"格":path?.length===0?" · 已到附近":" · 当前不可达"):g?.detail||"自由探索小镇";
 const button=guide?.target?(path?.length?"前往下一步":"打开实际互动"):guide?.wait?.entry==="today"?"查看今日可玩":"查看当前活动";
 return '<section class="journey-card" id="travelerJourneyPanel" aria-label="星灯旅人成长旅程"><div class="journey-header"><h3>✧ 我的成长旅程</h3><span class="pill">'+v.count+'/'+v.total+' 里程</span></div><p class="journey-intro">'+(v.complete?"你已经在星灯小镇安了家，接下来由你决定想过怎样的生活。":"从初次到访到拥有自己的生活与家。不必按固定顺序，只记录真正完成的事。")+'</p><div class="journey-progress" role="progressbar" aria-label="成长旅程进度" aria-valuenow="'+v.count+'" aria-valuemin="0" aria-valuemax="'+v.total+'"><i style="width:'+(100*v.count/v.total)+'%"></i></div><div class="journey-chapters">'+cards+'</div><div class="journey-next"><span class="eyebrow">'+(v.complete?"现在 · 自由生活":"下一步 · "+esc(v.chapters[stage].name))+'</span><h4>'+state+'</h4><p>'+esc(detail)+'</p>'+choices+'<div class="actions"><button class="primary" data-journey-go '+(busy||walking||heldKeys.size||!g||!!guide.target&&path===null?"disabled":"")+'>'+button+'</button><button data-journey-track="'+(active?"off":"journey")+'" aria-pressed="'+active+'">'+(active?"暂停地图指引":"地图追踪成长旅程")+'</button></div></div><details class="journey-checklist"><summary>📔 七个生活里程 · '+v.count+'/'+v.total+'</summary><ol>'+rows+'</ol></details><small>没有额外积分、重复奖励或 API 消耗；现有任务、收入、赠礼、家具和个人存档仍按原规则。其他任务和完整玩法仍可自由使用。</small></section>';
}
function focusJourneyElement(el){
 if(!el)return;el.setAttribute("tabindex","-1");el.focus({preventScroll:true});el.scrollIntoView({block:"start",behavior:"instant"});
}
function openJourneyEntry(entry){
 if(!W||!entry)return false;const key=entry.entry||"",split=key.split(":"),id=split[1];
 if(split[0]==="resident"){
  closeGameDrawer({focus:true});
  if(openQuickResident(id)){if(travelerJourneyView(W).next?.id==="gift"&&$("quickGiftDetails"))$("quickGiftDetails").open=true;return true}
  selected=id;draft="";setTab("people");return true;
 }
 if(split[0]==="place"){openPlaceGuide(id);return true}
 if(split[0]==="farm"&&Object.hasOwn(FARM_PLOTS,id)){if(gameShellActive()&&openGameFarm(id))return true;farmPlot=id;setTab("farm");focusJourneyElement($("content").querySelector(".farm-card"));return true}
 if(split[0]==="cook"&&id==="cafe"){if(gameShellActive()&&openGameCook(id))return true;setTab("bag");focusJourneyElement($("content").querySelector('[data-recipe-card="riverSoup"]'));return true}
 if(split[0]==="fish"&&Object.hasOwn(FISHING,id)){if(gameShellActive()&&openGameFish(id))return true;setTab("fish");focusJourneyElement($("fishSpot-"+id));return true}
 if(split[0]==="sell"){setTab(entry.tab);const b=$("content").querySelector('[data-'+(entry.tab==="farm"?"farm":"fish")+'-action="sell"][data-item="'+id+'"]');focusJourneyElement(b?.closest(".inventory-item")||b);return true}
 if(key==="order"){setTab("market");focusJourneyElement($("content").querySelector('[aria-label="每日料理订单"]'));return true}
 if(key==="bread"){setTab("bag");focusJourneyElement($("recipeShop"));return true}
 if(key==="furniture-shop"){setTab("house");focusJourneyElement($("content").querySelector('[data-house-buy="plant"]')?.closest(".furniture-shop-item"));return true}
 if(key==="home-room"){setTab("house");focusJourneyElement($("content").querySelector(".house-room"));return true}
 if(key==="circuit"){setTab("house");focusJourneyElement($("workshopCircuitPanel"));return true}
 if(split[0]==="furnish"){if(Object.hasOwn(FURNITURE,id)&&houseView(W).available[id]>0){houseTool=id;houseMoveSelection=null}setTab("house");focusJourneyElement($("content").querySelector(".house-room"));return true}
 if(key==="today"){setTab("quests");focusJourneyElement($("todayOpportunityPanel"));return true}
 setTab(entry.tab||"quests");focusJourneyElement($("travelerJourneyPanel"));return true;
}
function wireTravelerJourney(){
 const card=$("travelerJourneyPanel");if(!card)return;
 card.querySelectorAll("[data-journey-track]").forEach(b=>b.onclick=()=>{if(!W)return;const track=b.dataset.journeyTrack;if(!journeyTrack(track)&&track!=="off")return;trackQuest(track);});
 card.querySelector("[data-journey-go]")?.addEventListener("click",()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;if(!journeyTrack(trackedQuest))trackQuest("journey");goTracked()});
}

function todayOpportunityHTML(w){
 const v=currentOpportunityView(w),expanded=opportunityExpanded.has(worldMode),rows=v.rows.slice(0,expanded?v.count:8),locked=busy||playerTraveling()||heldKeys.size>0;
 const markup=rows.map(r=>'<article class="town-letter" aria-label="'+esc(r.title)+'"><div class="row"><b>'+esc(r.icon)+' '+esc(r.title)+'</b><span class="pill">'+esc(r.timing)+'</span></div><p>'+esc(r.detail)+'</p><small>'+(r.target?esc(r.target.label)+' · '+(r.near?"已在3个合法格内":(r.steps<=12?"短程 · ":"")+"沿合法道路 "+r.steps+" 格")+(r.target.moving?' · 居民仍在移动，抵达后需重新确认':''):"无须移动，可在玩法中直接操作")+'</small><div class="actions">'+(r.steps>0?'<button class="primary" data-opportunity-go="'+esc(r.id)+'" '+(locked?"disabled":"")+'>前往 · '+r.steps+' 格</button>':'')+'<button data-opportunity-open="'+esc(r.id)+'">打开玩法</button></div></article>').join("");
 return '<section class="collection-overview" id="todayOpportunityPanel" aria-label="今日可玩清单"><div class="row"><h3>✨ 今日可玩清单</h3><span class="pill">'+v.count+' 项 · '+v.near+' 项在附近或无需移动</span></div><p>依据本人的真实存档、库存、天气、时钟与道路，只推荐当前符合条件的玩法。不会发奖、自动接任务或消耗API。</p><small>快照 '+esc(dt(w.minute))+' · 优先就地与短程（≤12格），再考虑待收取及限时活动；到达后仍按最新条件再次确认。</small>'+ (markup||'<p>当前这组玩法没有可执行的项目。可以自由探索、与居民对话或等待新的活动时段。</p>')+(v.count>8?'<button data-opportunity-expand aria-expanded="'+expanded+'">'+(expanded?"收起其他活动":"查看更多 "+(v.count-8)+" 项")+'</button>':"")+'</section>';
}
function openOpportunity(r){
 if(!r)return false;
 if(r.id.startsWith("farm-")&&Object.hasOwn(FARM_PLOTS,r.id.slice(5)))farmPlot=r.id.slice(5);
 if(!openGameplayEntry(r.entry))return false;
 const content=$("content");let target=null;
 if(r.id.startsWith("nature-"))target=[...content.querySelectorAll("[data-nature-observe]")].find(b=>b.dataset.natureObserve===r.id.slice(7))?.closest("article");
 else if(r.id.startsWith("gather-"))target=$("gatherNode-"+r.id.slice(7));
 else if(r.id.startsWith("atlas-"))target=[...content.querySelectorAll("[data-star-atlas-id]")].find(b=>b.dataset.starAtlasId===r.id.slice(6))?.closest("article");
 else if(r.id==="fish-ready"){const f=fishingView(W);if(f.spot)target=$("fishSpot-"+f.spot)}
 else if(r.id==="seed-ready")target=content.querySelector('[aria-label="果园留种台"]');
 if(target){target.setAttribute("tabindex","-1");target.focus({preventScroll:true});target.scrollIntoView({block:"start",behavior:"instant"})}
 return true;
}
function dailyQuestHTML(){
 const d=dailyView(W);if(!d)return "";
 const npc=W.npcs.find(n=>n.id===d.npc),item=ITEMS[d.item],nearNPC=npc&&isNear(npc)&&!playerTraveling(),status={available:"待接取",accepted:"进行中",complete:"今日已完成"}[d.status];
 const available=d.status==="available",done=d.status==="complete",ready=d.held>0,next=plannedDailyRequest(W,d.day+1);
 return '<section class="quest daily-card" id="dailySupplyQuest"><div class="row"><span class="eyebrow">第 '+(d.day+1)+' 天 · 居民日常委托</span><span class="pill">'+status+'</span></div><h3 class="quest-title">'+esc(d.name)+'</h3><p>'+esc(d.reason)+'</p>'+(d.origin==="ai"?'<p class="tiny">✦ AI 自主委托 · 真实发布计划 #'+esc(d.planningEventId)+'</p>':"")+'<div class="daily-item"><span class="item-icon">'+item.icon+'</span><div><b>需要 '+item.name+' ×1</b><p>目前持有 '+d.held+' · '+(done?"已完成交付":ready?"原料齐全":"需要获取")+'</p></div></div><p>委托居民：'+esc(d.npcName)+' · '+(npc?esc(npcLocation(npc)):"未知")+'<br>奖励 '+d.reward+' 星币、好感 +'+d.relation+'（上限 100）</p><div class="actions">'+(done?'<span class="pill">✓ 今日奖励已领取</span>':available?'<button class="primary" data-daily-action="accept" data-day="'+d.day+'" data-request="'+d.id+'" '+(busy?"disabled":"")+'>接取今日委托</button>':questTrackButton("daily")+'<button data-daily-go '+(busy||playerTraveling()?"disabled":"")+'>前往委托居民</button><button class="primary" data-daily-action="deliver" data-day="'+d.day+'" data-request="'+d.id+'" '+(busy||!nearNPC||!ready?"disabled":"")+'>交付'+item.name+' ×1</button>')+(!done?'<button data-collection-tab="'+d.tab+'">获取委托物品</button>':"")+'</div><p class="tiny">'+(done?"明天 00:00 游戏时间刷新。":"每天 00:00 游戏时间换新委托，未完成的旧委托到期；没有预扣物品。交付时必须在居民 3 格内。")+'</p>'+dailySupplyHTML(W)+(next?'<div class="event"><span class="stamp">明日 AI 委托预告 · #'+esc(next.planningEventId)+'</span><b>'+esc(next.name)+'</b><p>需要 '+esc(ITEMS[next.item].name)+' ×1 · 明日 00:00 开放</p></div>':"")+'</section>';
}
function dailyResidentHTML(n){
 const d=dailyView(W);if(!d||d.npc!==n.id||d.status==="complete")return "";
 return '<p class="tiny">今日委托：'+esc(d.name)+'</p><div class="actions"><button data-open-quests>查看日常委托</button>'+(d.status==="accepted"?'<button class="primary" data-daily-action="deliver" data-day="'+d.day+'" data-request="'+d.id+'" '+(busy||!isNear(n)||playerTraveling()||d.held<1?"disabled":"")+' >交付'+ITEMS[d.item].name+' ×1</button>':"")+'</div>';
}
function trailHTML(){
 const v=trailView(W),locked=busy||playerTraveling()||heldKeys.size>0,seen=W.npcs.map(n=>({n,visits:residentTrailHistory(W,n)})).filter(r=>r.visits.length);
 const cards=v.entries.map(e=>'<article class="trail-slot '+(e.record?"built":"")+'"><span class="trail-post-icon" aria-hidden="true">'+(e.record?"✦":"◇")+'</span><div><b>'+e.name+'</b><p>'+(e.record?'已建成 · #'+e.record.eventId+' · '+dt(e.record.at)+(e.mine?' · 我的贡献':''):e.near?"已到灯位附近":"待建设 · 南部河岸")+'</p><div class="actions"><button data-trail-go="'+e.id+'" '+(locked||e.near?"disabled":"")+'>前往'+e.name+'灯位</button><button class="primary" data-trail-install="'+e.id+'" '+(locked||!e.near||!!e.record||!v.available?"disabled":"")+'>'+ (e.record?"已建成":"捐建"+e.name+"拾光灯")+'</button></div></div></article>').join("");
 return '<section class="quest trail-card"><div class="row"><span class="eyebrow">'+(worldMode==="public"?"全镇共同建设":"个人小镇建设")+' · 永久地标</span><span class="pill">'+(v.count===v.total?"✓ 全部建成":v.count+"/"+v.total+" 灯位")+'</span></div><h3 class="quest-title">✧ 月湾灯道</h3><p>把亲手制作的拾光灯捐建在南部河岸，一盏一盏点亮小镇。建成的灯位永久显示在当前世界，夜间发出柔蓝光晕。</p><div class="farm-progress" role="progressbar" aria-label="月湾灯道建设进度" aria-valuenow="'+v.count+'" aria-valuemin="0" aria-valuemax="'+v.total+'"><i style="width:'+v.count/v.total*100+'%"></i></div><p><b>'+v.count+' / '+v.total+' 已建成</b> · 我的贡献 '+v.contributed+' · 可捐灯 '+v.available+'（拥有 '+v.owned+'）</p><p class="tiny">捐建会永久消耗1件未摆放的月湾拾光灯，不可取回，不奖励星币或消耗API。'+(worldMode==="public"?"所有旅人共享灯位，匿名显示贡献。":"个人小镇进度独立。")+'</p>'+cards+'<div class="trail-witnesses"><b>居民亲眼见闻 · '+seen.length+' 位</b>'+(seen.length?'<p class="tiny">只记录居民实际经过或附近活动的见闻。点击查看证据。</p><div class="actions">'+seen.map(({n,visits})=>'<button data-trail-resident="'+esc(n.id)+'">'+esc(n.name)+' · '+visits.length+' 次</button>').join("")+'</div>':'<p class="tiny">暂无核实见闻，居民会在自己的日常行程中逐渐发现新灯位。</p>')+'</div><div class="actions"><button data-collection-tab="house">去采集材料与制作</button></div></section>';
}
async function goTrail(id){
 if(!W||busy||playerTraveling()||heldKeys.size||!Object.hasOwn(TRAIL_SLOTS,id))return;
 const path=mapLegalRadiusRoute(W.player,TRAIL_SLOTS[id],3);
 if(!path){show("暂无可通行路线");return}if(!path.length){show("已在灯位附近");return}
 const d=path.at(-1);setView("follow");await act("move",d);
}
function patrolRelayDestination(w,eventId){
 const v=w?.patrolReport;if(!v?.complete||!Number.isSafeInteger(eventId))return null;
 const relay=v.relays?.find(r=>r.eventId===eventId),n=relay&&w.npcs.find(n=>n.id===relay.listenerId),heard=n&&quickPatrolRelayFor(w,n.id)?.eventId===eventId;
 if(!n||!heard)return null;const path=mapLegalRadiusRoute(w.player,n,3);return path===null?null:{id:n.id,name:n.name,path};
}
async function runPatrolRelayDestination(eventId){
 if(worldMode!=="public"||nearbyLocked()||keyPosition)return false;const target=patrolRelayDestination(W,eventId);if(!target)return false;
 setView("follow");if(target.path.length)return act("move",target.path.at(-1));
 closeGameDrawer({focus:false});return openQuickResident(target.id);
}
function patrolReportHTML(){
 const v=W?.patrolReport;if(worldMode!=="public"||!v)return "";
 const near=landmarkNear(W.player,"plaza"),locked=busy||playerTraveling()||heldKeys.size>0,can=v.qualified&&!v.joined&&!v.complete;
 const status=v.joined?"✓ 我的巡护已登记":v.complete?"✓ 今日共同目标已集齐":v.qualified?"个人巡护已交付，可自愿登记":"先完成并交付今日个人巡护";
 const readers=v.complete?'<p class="tiny" data-patrol-readers>'+(v.readers?.length?'已读公告：<b>'+esc(v.readers.map(n=>n.name).join("、"))+'</b> · 可当面询问「共同巡护公告」。':"还没有居民实际经过公告，等待他们自己的行程。")+'</p>':"";
 const relay=v.complete&&v.relays?.[0],speaker=relay&&W.npcs.find(n=>n.id===relay.speakerId),listener=relay&&W.npcs.find(n=>n.id===relay.listenerId),target=relay&&patrolRelayDestination(W,relay.eventId),heard=speaker&&listener?'<div data-patrol-relays><p class="tiny"><b>邻里转述：'+esc(speaker.name)+' → '+esc(listener.name)+'</b><br>真实交流 #'+relay.eventId+' · 可当面询问「听谁说过共同巡护公告？」</p>'+(target?'<button data-patrol-relay-go="'+relay.eventId+'" '+(locked?"disabled":"")+'>'+(target.path.length?'前往'+esc(target.name)+' · '+target.path.length+'格':'询问'+esc(target.name))+'</button>':"")+'</div>':"";
 const header='<div class="row"><h3>⚑ 共同巡护公告</h3><span class="pill">'+v.count+'/'+v.goal+' 位旅人</span></div>';
 // A completed public board is now a receipt, not an inactive task form.
 // Keep the old disabled controls non-interactive and all facts available.
 if(v.complete)return '<section class="quest lantern-card patrol-report-complete" aria-label="共同巡护公告">'+header+'<p class="patrol-report-status">'+esc(status)+' · 两位旅人匿名登记</p>'+readers+heard+'<div hidden><button id="patrolReportGo" disabled>前往星灯广场</button><button id="patrolReportSubmit" disabled>登记我的巡护</button></div><p class="tiny patrol-report-rules">每日巡护交付后自愿在广场登记；不必同时在线。仅公共小镇 · 午夜刷新 · 无额外奖励 · 不公开身份或战斗记录。</p></section>';
 return '<section class="quest lantern-card" aria-label="共同巡护公告">'+header+'<p>'+esc(status)+'。两位不同旅人各自完成真实每日巡护后，可来广场匿名登记，不必同时在线。</p><div class="progress"><span style="width:'+v.count/v.goal*100+'%"></span></div><div class="actions"><button id="patrolReportGo" '+(!can||near||locked?"disabled":"")+'>前往星灯广场</button><button id="patrolReportSubmit" class="primary" '+(!can||!near||locked?"disabled":"")+'>登记我的巡护</button></div><p class="tiny">仅公共小镇 · 不增加星币或战利品 · 午夜刷新 · 不公开你的名字或战斗记录。</p>'+readers+heard+'</section>';
}
function lanternHTML(){
 if(worldMode!=="public")return '<div class="empty">星灯协作仅在公共小镇开放。切换到公共小镇，与其他旅人一起点灯。</div>';
 const l=W.lantern;if(!l)return '<div class="empty">正在同步广场活动…</div>';
 const p=sites.plaza,near=Math.abs(W.player.x-p.x)+Math.abs(W.player.y-p.y)<=3,walking=playerTraveling();
 const lights=Array.from({length:l.goal},(_,i)=>'<span class="lantern-light '+(i<l.count?"lit":"")+'" aria-label="'+(i<l.count?"已点亮":"未点亮")+'">✦</span>').join("");
 return '<section class="quest lantern-card"><div class="row"><span class="eyebrow">第 '+(l.day+1)+' 天 · 公共协作</span><span class="pill">'+(l.complete?"✓ 合作成功":"进行中")+'</span></div><h3 class="quest-title">星灯广场 · 一起点灯</h3><p>三位不同的旅人各点亮一盏星灯，让广场在夜色中发光。</p><div class="lantern-lights">'+lights+'</div><div class="progress"><span style="width:'+l.count/l.goal*100+'%"></span></div><p><b>'+l.count+' / '+l.goal+' 位旅人已贡献</b> · '+(l.joined?"今日已点灯":l.complete?"今日活动已结束":"尚未参与")+'</p><div class="actions"><button id="lanternGo" '+(busy||walking||near?"disabled":"")+'>前往星灯广场</button><button id="lanternLight" class="primary" '+(busy||walking||!near||l.joined||l.complete?"disabled":"")+'>点亮我的星灯</button></div><p class="tiny">'+(walking?"正在行走，请等待到达。":near?"已到广场附近。":"请走到广场 3 格以内。")+' 每人每天仅一次，午夜刷新；不需要星币、物品或 AI 额度。不同旅人不必同时在线。</p></section>';
}
function scenicAlbumHTML(v){
 const album=v?.album;if(!album)return "";const expanded=!!$("scenicAlbumDetails")?.open;
 const stamps=album.stamps.map(r=>'<div class="badge-card '+(r.count?"earned":"")+'"><b>'+(r.count?"✓ ":"◇ ")+esc(sites[r.placeId].name)+'</b><small>'+r.count+' 次同行</small></div>').join("");
 const history=album.history.map(r=>'<div class="row"><span>'+esc(sites[r.placeId].name)+' · '+esc(dt(r.at))+'</span><small> #'+r.eventId+'</small></div>').join("");
 return '<div class="collection-overview" aria-label="我的同行纪念册"><div class="row"><b>📒 我的同行纪念册</b><span class="pill">'+album.stamps.filter(r=>r.count).length+'/3 景点</span></div><div class="badge-grid">'+stamps+'</div><p>最近'+album.limit+'次全镇完成的同行中，你参与了 '+album.count+' 次。跨日保留，仅自己可见，不记录同行者姓名。</p>'+(history?'<details id="scenicAlbumDetails" '+(expanded?'open':'')+'><summary>展开个人同行记录（'+album.count+'）</summary>'+history+'</details>':'<small>完成一次实地双人观景，即可获得对应景点印章。</small>')+'</div>';
}
function soloStarLinkHTML(){
 const v=soloStarLinkChoices(W),locked=busy||playerTraveling()||heldKeys.size>0;
 const card=(r,resume=false)=>'<div class="solo-chess-row"><div><b>'+esc(r.name)+(resume?' · '+r.ply+'/9 步':'')+'</b><small>'+esc(r.ready?'就在附近，可以邀请':!r.idle?'正在忙碌，稍后再来':r.steps===null?'暂无合法路线':'步行 '+r.steps+' 格可走近')+'</small></div><div class="actions">'+(r.steps>0?'<button data-solo-chess-go="'+esc(r.id)+'" '+(locked?'disabled':'')+'>走近 '+esc(r.name)+'</button>':'')+'<button class="primary" data-solo-chess-view="'+esc(r.id)+'">'+(resume?'继续与'+esc(r.name)+'对局':'查看'+esc(r.name)+'棋局')+'</button></div></div>';
 return '<section class="solo-chess" aria-label="居民单人棋友"><div class="row"><h4>一个人也能玩 · 居民棋友</h4><span class="pill">'+(v.resume?'未完成棋局':v.choices.length+' 位可邀请')+'</span></div><p class="tiny">与真实空闲居民玩免费规则棋局，独立于公共棋桌。走近、查看均不会自动开局或取消公共登记。</p>'+(v.resume?card(v.resume,true):v.choices.length?v.choices.map(r=>card(r)).join(""):'<small>附近12步内暂无可邀请的居民。逛逛小镇或等居民休闲时再查看。</small>')+'</section>';
}
function lightPuzzleHTML(){
 if(worldMode!=="public"||!W?.lightPuzzle)return "";
 const v=W.lightPuzzle,locked=busy||playerTraveling()||heldKeys.size>0,role=v.role==="star"?"星位":v.role==="moon"?"月位":"旁观";
 const status=v.phase==="empty"?"未开始":v.phase==="waiting"?"等待伙伴":v.phase==="finished"?(v.result==="solved"?"✓ 合作成功":"12步已用完 · 可重试"):v.turn===v.role?"轮到你翻灯":v.turn==="star"?"星位翻灯":"月位翻灯";
 const cells=v.cells.map((lit,i)=>'<button type="button" class="starlink-cell '+(lit?"star":"empty")+'" data-light-puzzle-cell="'+i+'" aria-label="合阵 第'+(Math.floor(i/3)+1)+'行第'+(i%3+1)+'列 '+(lit?"亮灯":"暗灯")+'" '+(locked||!v.ready||v.phase!=="playing"||!v.role||v.turn!==v.role?"disabled":"")+'>'+(lit?"✦":"·")+'</button>').join("");
 const action=(op,label,ok)=>'<button data-light-puzzle-op="'+op+'" '+(locked||!ok?"disabled":"")+'>'+esc(label)+'</button>';
 return '<section class="quest story-card" id="coop-light-puzzle" aria-label="双旅人星灯合阵"><div class="row"><h3>✨ 双旅人星灯合阵</h3><span class="pill">'+esc(status)+'</span></div><p>一起点亮九宫格的全部九盏灯！每次翻转所选灯与上下左右邻灯（亮灭反转），两位旅人轮流操作，最多12步。每日谜面不同，双方合作而非对抗，无赌注及奖励。</p><p>'+role+' · '+v.cells.filter(Boolean).length+'/9 点亮 · '+v.ply+'/12 步'+(v.finishedId?' · #'+v.finishedId:"")+'</p><div class="starlink-grid" role="group" aria-label="合作星灯九宫格">'+cells+'</div><small>'+(!v.near?"先到星灯广场3格内。":v.phase==="playing"&&!v.ready?"双方须在线且相距3个合法格内。":"两位在线旅人各自确认，实际同处广场。")+'</small><div class="actions"><button data-light-puzzle-go '+(locked||v.near?"disabled":"")+'>前往星灯合阵</button><button data-light-puzzle-sync '+(locked?"disabled":"")+'>同步灯阵</button>'+action("start","发起合阵",v.near&&(v.phase==="empty"||v.phase==="finished"))+action("join","同意加入合阵",v.phase==="waiting"&&!v.role&&v.ready)+action("cancel","结束本局",!!v.role&&["waiting","playing"].includes(v.phase))+'</div></section>';
}
function travelerBoardHTML(){
 if(worldMode!=="public"||!W.travelerBoard)return "";
 const v=W.travelerBoard,locked=busy||playerTraveling()||heldKeys.size>0,role=v.role==="star"?"星位 ✦":v.role==="moon"?"月位 ☾":"旁观";
 const status=v.phase==="empty"?"棋桌空闲":v.phase==="waiting"?"等待第二位旅人":v.phase==="finished"?(v.result==="draw"?"平局":v.result==="star"?"星位获胜":"月位获胜"):v.turn===v.role?"轮到你落子":v.turn==="star"?"星位落子回合":"月位落子回合";
 const cells=(v.cells||Array(9).fill(null)).map((piece,i)=>'<button type="button" class="starlink-cell '+(piece||"empty")+(v.line?.includes(i)?" winning":"")+'" data-traveler-board-cell="'+i+'" aria-label="旅人棋 第'+(Math.floor(i/3)+1)+'行第'+(i%3+1)+'列 '+(piece==="star"?"星":piece==="moon"?"月":"空格")+'" '+(locked||!v.ready||v.phase!=="playing"||!v.role||v.role!==v.turn||piece?"disabled":"")+'>'+(piece==="star"?"✦":piece==="moon"?"☾":"·")+'</button>').join("");
 const button=(op,label,allowed)=>'<button class="primary" data-traveler-board-op="'+op+'" '+(locked||!allowed?"disabled":"")+'>'+esc(label)+'</button>';
 return '<section class="quest story-card" id="coop-board" aria-label="双旅人星灯棋"><div class="row"><h3>✦ 双旅人星灯棋</h3><span class="pill">'+esc(status)+'</span></div><p>星灯广场共享棋桌，两名在线旅行者各自同意入座后，轮流在3×3棋盘落子。横、竖、斜三连胜，无赌注或星币奖励。</p><p>'+esc(role)+' · '+(v.ply||0)+'/9 步'+(v.finishedId?' · 事件 #'+v.finishedId:'')+(v.remainingMs?' · 剩余约 '+Math.ceil(v.remainingMs/1000)+' 秒':'')+'</p>'+((v.phase!=="playing"||!v.role)?'<div class="actions"><button data-solo-chess-open>一个人玩？找居民棋友</button></div>':'')+'<div class="starlink-grid" role="group" aria-label="双旅人三乘三棋盘">'+cells+'</div><p class="tiny">'+(v.near?"已在广场附近。":"先实际走到广场3格内。")+(v.phase==="playing"&&!v.ready&&v.role?" 对手暂未在3格内或离线，请等候或结束。":"")+'</p><div class="actions"><button data-traveler-board-go '+(locked||v.near?"disabled":"")+'>前往星灯棋桌</button>'+(v.approachSteps?button("approach","走近棋友 · "+v.approachSteps+" 格",true):"")+(v.phase==="empty"||v.phase==="finished"?button("start","登记星位开局",v.near):v.phase==="waiting"&&!v.role?button("join","同意入座月位",v.ready):"")+(v.role&&v.phase!=="finished"?button("cancel","结束我的棋局",true):"")+'</div><small>双方需实际在线、同在广场附近且相距≤3个可通行格。等待60秒、对局180秒无落子则自动失效。旁观者不能落子或取消；规则棋局不调用API。</small>'+((v.phase!=="playing"||!v.role)?soloStarLinkHTML():'')+'</section>';
}
function postRelayHTML(){
 if(worldMode!=="public"||!W?.postRelay)return "";
 const v=W.postRelay,locked=busy||playerTraveling()||heldKeys.size>0;
 const phases={empty:"等待领取",carry:"第一段在途",offer:"广场等候当面交袋",deliver:"第二段在途",complete:"✓ 今日已送达"};
 const role=v.role==="first"?"你负责第一程":v.role==="second"?"你负责第二程":"尚未参与";
 const status=[["postoffice","① 星光邮局",v.startAt],["plaza","② 星灯广场",v.handoffAt],["lighthouse","③ 星潮灯塔",v.finishAt]].map(([id,label,at])=>'<div class="diary-fact"><b>'+esc(label)+(at!==undefined?" ✓":"")+'</b><small>'+ (at!==undefined?esc(dt(at)):id==="plaza"&&v.offerAt!==undefined?"等待两人当面交袋":"待实际抵达")+'</small></div>').join("");
 const op=(id,label,allowed)=>'<button class="primary" data-post-relay-op="'+id+'" '+(locked||!allowed?"disabled":"")+'>'+label+'</button>';
 const go=(id,label,near)=>'<button data-post-relay-go="'+id+'" '+(locked||near?"disabled":"")+'>'+label+'</button>';
 let actions="",hint="";
 if(v.phase==="empty"){actions=go("postoffice","前往星光邮局",v.nearStart)+op("start","领取接力邮袋",v.nearStart);hint="两位旅人先约好：第一位从邮局领取，第二位在广场等候。";}
 else if(v.phase==="carry"){actions=go("plaza","前往交接广场",v.nearHandoff)+(v.role==="first"?op("offer","登记当面交袋",v.nearHandoff)+op("cancel","取消本次接力",true):"");hint=v.role==="first"?"带邮袋实际走到广场，再登记交接。":"可以现在到广场等候领取者。";}
 else if(v.phase==="offer"){actions=go("plaza","前往交接广场",v.nearHandoff)+(v.role==="first"?op("cancel","取消本次接力",true):(v.approachSteps?op("approach","走近持袋旅人 · "+v.approachSteps+" 格",true):"")+op("accept","当面接过邮袋",v.ready&&v.nearHandoff));hint=v.role==="first"?"保留在线并在广场等候另一位旅人靠近。":v.ready?"已核实持袋人在线且和你相距不超过3个合法步行格。":"请在广场实际走近持袋者，等待同步确认。";}
 else if(v.phase==="deliver"){actions=v.role==="second"?go("lighthouse","前往星潮灯塔",v.nearFinish)+op("finish","送达接力邮袋",v.nearFinish)+op("cancel","取消本次接力",true):"";hint=v.role==="second"?"你已实际接过邮袋，请送到灯塔。":"邮袋已交接，由第二位旅人送到灯塔；无需继续留在广场。";}
 else{hint=v.role?"恭喜！你的接力纪念已记录。":"今日已经有两位旅人完成，明天可以重新参与。";}
 return '<section class="quest story-card" id="coop-post-relay" aria-label="星灯邮袋接力"><div class="row"><h3>✉ 星灯邮袋接力</h3><span class="pill">'+esc(phases[v.phase])+'</span></div><p>共同完成一条邮路：第一位从邮局出发，广场当面交给第二位，第二位亲自送到灯塔。</p>'+status+'<p><b>'+esc(role)+'</b> · '+esc(hint)+(v.remainingMs?' · 约剩 '+Math.ceil(v.remainingMs/1000)+' 秒':'')+(v.eventId?' · #'+v.eventId:'')+'</p><div class="actions">'+actions+'<button data-post-relay-sync '+(locked?"disabled":"")+'>同步邮袋进度</button></div><details><summary>我的邮袋接力纪念 · '+v.history.length+'次</summary>'+v.history.map(r=>'<p>'+esc(dt(r.at))+' · '+(r.role==="first"?"第一程":"第二程")+' · 领取 '+esc(dt(r.startAt))+' / 交袋 '+esc(dt(r.handoffAt))+' · #'+r.eventId+'</p>').join("")+'</details><small>单段180秒，等候当面交袋90秒。同日同镇仅成功一组。持袋人可以取消，超时或跨日失效；无资源、星币或API开销。</small></section>';
}

function towerSignalHTML(){
 if(worldMode!=="public"||!W?.towerSignal)return "";
 const v=W.towerSignal,locked=busy||playerTraveling()||heldKeys.size>0,pattern=(id,reverse=false)=>{const p=TOWER_SIGNAL_PATTERNS[id]||[];return (reverse?[...p].reverse():p).join(" · ")},lamps=(id,reverse=false)=>{const p=TOWER_SIGNAL_PATTERNS[id]||[];return '<div class="row" role="group" aria-label="'+esc(pattern(id,reverse))+'">'+(reverse?[...p].reverse():p).map(x=>'<span class="pill">'+esc(TOWER_SIGNAL_GLYPHS[x]+" "+x)+'</span>').join("")+'</div>'};
 const buttons=(op,reverse,enabled)=>TOWER_SIGNAL_PATTERNS.map((p,i)=>'<button data-tower-signal-op="'+op+'" data-tower-signal-pattern="'+i+'" '+(locked||!enabled?"disabled":"")+'>'+esc((reverse?"回读 ":"发出 ")+pattern(i,reverse))+'</button>').join("");
 const status=v.complete?(v.joined?"✓ 今日联络已完成":"✓ 今日已有两位旅人完成"):v.count===1?(v.waitingMine?"你已在灯塔发信":"收到另一位旅人的信号"):"等待灯塔旅人发信";
 const body=v.complete?lamps(v.pattern)+lamps(v.pattern,true)+'<small>实际远距联络 · #'+v.eventId+'</small>':v.count===1?'<p>灯塔信号（从左往右）</p>'+lamps(v.pattern)+'<small>约剩 '+Math.ceil(v.remainingMs/1000)+' 秒 · '+(v.waitingMine?"请保持在线并留在灯塔附近。":!v.nearReply?"到观星台后反向回读。":v.ready?"发信者仍在灯塔，可以回读。":"暂未核实发信者仍在线且在灯塔，请同步。")+'</small><div class="actions">'+(v.waitingMine?'<button data-tower-signal-op="cancel" '+(locked?"disabled":"")+'>取消我的信号</button>':buttons("reply",true,v.nearReply&&v.ready))+'</div>':'<p>灯塔旅人任选一组三盏灯，观星台旅人看到后从右向左读取并确认。</p><div class="actions">'+buttons("send",false,v.nearSend)+'</div>';
 return '<section class="quest story-card" id="coop-tower-signal" aria-label="双站灯语"><div class="row"><h3>🔭 双站灯语 · 灯塔与观星台</h3><span class="pill">'+v.count+'/2 位旅人</span></div><p>'+esc(status)+'</p><p>两位不同旅人分别实际停在星潮灯塔、观星台3个合法格内，灯塔发信后120秒内，由观星台旅人反向回读。无须走到对方身边。</p><div class="actions"><button data-tower-signal-go="lighthouse" '+(locked||v.nearSend?"disabled":"")+'>前往星潮灯塔</button><button data-tower-signal-go="observatory" '+(locked||v.nearReply?"disabled":"")+'>前往观星台</button><button data-tower-signal-sync '+(locked?"disabled":"")+'>同步灯语</button></div>'+body+'<details><summary>我的远距联络纪念 · '+v.history.length+'次</summary>'+v.history.map(r=>'<p>'+esc(dt(r.at))+' · '+esc(pattern(r.pattern))+' ⇄ '+esc(pattern(r.pattern,true))+' · #'+r.eventId+'</p>').join("")+'</details><small>每镇每日一组，发信者必须在线且仍在灯塔；错误回读可重试，不公开双方身份、不发星币或调用API。</small></section>';
}
function scenicPairHTML(){
 if(worldMode!=="public")return '<section class="quest story-card"><h3>🌿 双人同行观景</h3><small>仅共享小镇开放，需要两位旅行者在同一地点并各自确认。</small></section>';
 const v=W.scenicPair;if(!v)return "";
 const place=sites[v.placeId],near=landmarkNear(W.player,v.placeId),locked=busy||playerTraveling()||heldKeys.size>0;
 const status=v.complete?(v.joined?"✓ 我的同行纪念已完成":"✓ 今日已有两位旅人完成"):v.waitingMine?"你的等待登记已开放 · 60秒内有效":v.count===1?"另一位旅人已登记 · 请走近并确认":"尚未有人登记";
 const op=v.waitingMine?"cancel":v.count===1?"confirm":"start",name=op==="cancel"?"取消同行等待":op==="confirm"?"确认共同观景":"登记同行意愿";
 const meetup=v.meetup,remaining=Math.max(0,Math.ceil((v.remainingMs||0)/1000));
 const waitHint=meetup?.state==="ready"?"已实际靠近等待旅人，可以确认。":meetup?.state==="approach"?"步行 "+meetup.steps+" 格即可达到双方共同观景范围。":meetup?.state==="return"?"你已离开观景范围；回到景点或取消登记。":meetup?.state==="unavailable"?"等待者暂未在现场或离线，请等待同步或登记到期。":"";
 const approach=meetup?.state==="approach"?'<button data-scenic-op="approach" '+(locked||!remaining?"disabled":"")+'>前往等待旅人附近 · '+meetup.steps+' 格</button>':"";

 return '<section class="quest story-card" id="coop-scenic" aria-label="双人同行观景"><div class="row"><h3>🌿 双人同行观景</h3><span class="pill">'+v.count+'/2 位旅人</span></div><p>今日景点：<b>'+esc(place.name)+'</b> · 两位在线旅人都实际到达3格内、彼此相距不超过3个可通行格，并分别同意才能完成。</p><p>'+esc(status)+(v.eventId?' · 事件 #'+v.eventId:'')+(v.count===1?' · 约 '+remaining+' 秒':'')+'</p>'+(waitHint?'<p class="tiny">'+esc(waitHint)+'</p>':'')+'<p class="tiny">'+(near?"已在今日景点附近":"需要实际前往景点")+'。每镇每日一组，三处景点轮换，无金币、物品或AI开销。</p><div class="actions"><button data-scenic-go '+(locked||near||v.complete?"disabled":"")+'>前往今日观景点</button>'+approach+'<button class="primary" data-scenic-op="'+op+'" '+(locked||v.complete||!near&&op!=="cancel"||op==="confirm"&&(meetup?.state!=="ready"||!remaining)?"disabled":"")+'>'+name+'</button></div><small>等待登记60秒到期或本人取消后可重新开始；不公开等待者身份或参与者名单。靠近按钮只规划你自己的实际路线，抵达后仍需单独确认。</small>'+scenicAlbumHTML(v)+'</section>';
}
function flowerStandStudyHTML(w){
 if(worldMode!=="public"||!w?.flowerStand?.complete)return "";
 const r=residentFlowerStandStudy(w),hui=w.npcs.find(n=>n.id==="hui"),active=residentFlowerStudyAt(w,hui),planned=flowerStandStudyPlanned(w,w.minute);
 return '<section class="profession-card" aria-label="绘溪月铃花台写生"><div class="row"><b>🎨 绘溪的月铃花台写生</b><span class="pill">'+(r?"✓ 亲历完成":active?"实际现场写生":planned?"计划观察":"等待晴好午间")+'</span></div><p class="tiny">花台完成后，绘溪在晴好午间原有闲暇时段可能留在画室观察配色；须亲身停留满半小时，工作、需求或会话优先。只记录一次真实写生，不等于正式展画。</p>'+(r?'<div class="diary-fact"><div class="row"><b>金紫配色草图</b><svg width="88" height="64" viewBox="0 0 44 32" role="img" aria-label="金紫配色草图：金色月光花、紫色风铃花与石座" shape-rendering="crispEdges"><rect width="44" height="32" rx="1" fill="#f0dfbd"/><path d="M12 24H32V27H12Z" fill="#83908f"/><path d="M14 21H30V24H14Z" fill="#b4b8ae"/><path d="M17 8H19V21H17ZM22 6H24V21H22ZM27 12H29V21H27Z" fill="#54865e"/><path d="M13 6H21V11H13ZM19 3H27V9H19Z" fill="#dfb95e"/><path d="M24 9H32V14H24Z" fill="#a6a9e9"/><path d="M35 5H40V10H35Z" fill="#dfb95e"/><path d="M35 12H40V17H35Z" fill="#a6a9e9"/><path d="M35 19H40V24H35Z" fill="#54865e"/></svg></div><small>'+esc(dt(r.at))+' · 实际写生 #'+r.eventId+' · 公共花台 #'+r.boardId+'</small></div>':'<small>尚无完整写生凭证。'+(active?"正在实际原地体验，等待下一节拍。":"")+'</small>')+'<div class="actions"><button data-guide-observe="hui">观察绘溪</button></div><small>可询问绘溪「花台写生」，仅按实际记录免费回答。</small></section>';
}
function flowerStandHTML(w=W){
 if(worldMode!=="public"||!w?.flowerStand)return "";
 const v=w.flowerStand,locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="quest story-card" id="flowerStandPanel" aria-label="双旅人月铃花台"><div class="row"><h3>💐 双旅人月铃花台</h3><span class="pill">'+v.count+'/2'+(v.complete?" · 已完成":"")+'</span></div><p>彩云画室外的花台由两位不同旅人共建：一位留下月铃花束、另一位留下一枚月湾圆石作基座。两种材料任选先后，无需同时在线，完成后永久展示。</p><div class="row">'+v.slots.map(s=>'<span class="pill">'+ITEMS[s.item].icon+' '+esc(ITEMS[s.item].name)+' · '+(s.filled?"✓ 已贡献 · ":"")+"背包 "+s.held+'</span>').join("")+'</div>'+v.slots.filter(s=>s.filled).map(s=>'<div class="diary-fact"><small>'+esc(ITEMS[s.item].name)+' · 匿名公共贡献 #'+s.eventId+' · '+esc(dt(s.at))+'</small></div>').join("")+(v.complete?'<p>✓ 月铃花台共同完成 · #'+v.completedEventId+' · '+esc(dt(v.completedAt))+'</p>':'')+'<div class="actions"><button data-flower-stand-go '+(locked||v.near?"disabled":"")+'>前往月铃花台</button>'+v.slots.map(s=>'<button class="primary" data-flower-stand-donate="'+s.item+'" '+(locked||!s.canDonate?"disabled":"")+'>贡献'+esc(ITEMS[s.item].name)+' ×1</button>').join("")+'</div>'+(v.receipt?'<div class="diary-fact"><small>我的私人凭证 #'+v.receipt.eventId+' · '+esc(ITEMS[v.receipt.item].name)+' · 公共 #'+v.receipt.worldEventId+'</small></div>':"")+'<small>每人只能贡献一份材料；须实际走到花台3个合法通行格内。材料真实消耗、不发星币或好感，不公开身份，不调用模型。</small></section>'+flowerStandStudyHTML(w);
}
function coastMosaicHTML(){
 if(worldMode!=="public"||!W.coastMosaic)return "";
 const v=W.coastMosaic,locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="quest story-card" aria-label="潮岸贝壳画"><div class="row"><h3>🐚 潮岸贝壳画</h3><span class="pill">'+v.count+'/'+v.goal+' · '+(v.complete?"已共同完成":"共建中")+'</span></div><p>月影芦苇滩的永久公共画板。两位不同旅人各嵌入一枚亲手在退潮时拾取的潮音贝，共同留下海岸回忆。</p><p>你的背包：潮音贝 '+v.held+' · '+(v.joined?"已参与":v.complete?"画板已完成":v.near?"已到画板附近":"请实际走到画板3格内")+'</p><div class="actions"><button data-mosaic-go '+(locked?"disabled":"")+'>前往潮岸贝壳画</button><button class="primary" data-mosaic-donate '+(locked||!v.canDonate?"disabled":"")+'>嵌入一枚潮音贝</button></div><p class="tiny">每位旅人永久一次；只消耗1枚贝壳，无奖励。公共日志不公开贡献者身份。'+(v.complete?'完成于 '+esc(dt(v.completedAt))+'。':"")+'</p></section>';
}
function communitySoupHTML(w=W){
 if(worldMode!=="public"||!w?.communitySoup)return "";
 const v=w.communitySoup,locked=busy||playerTraveling()||heldKeys.size>0,btn=(op,id,allowed,label)=>'<button data-soup-coop="'+op+'" data-item="'+id+'" '+(locked||!allowed?"disabled":"")+'>'+esc(label)+'</button>';
 const status=v.pending?"等候另一位旅人":v.complete?"已共同熬制":"等待第一份食材";
 const entries=v.entries.map(e=>'<span class="pill">'+esc(ITEMS[e.id].name)+' · 背包 '+e.held+'</span>').join(" ");
 const actions=v.pending?(v.mine?btn("reclaim",v.item,v.canReclaim,"取回未共煮食材"):btn("finish",v.missing,v.canFinish,"补齐"+ITEMS[v.missing].name+" ×1并熬汤")):v.entries.map(e=>btn("offer",e.id,e.canOffer,"寄存"+ITEMS[e.id].name+" ×1")).join("");
 const record=v.pending?'<p>已寄存 '+esc(ITEMS[v.item].name)+' ×1 · #'+v.eventId+' · '+esc(dt(v.at))+'，还需 '+esc(ITEMS[v.missing].name)+' ×1。'+(v.mine?"这是你的食材，可在完成前取回。":"需不同旅人补齐。")+'</p>':v.complete?'<p>✓ 共同熬制暖湾鱼汤 · #'+v.stockEventId+' · '+esc(dt(v.finishedAt))+(v.mealEventId?' · '+esc(w.npcs.find(n=>n.id===v.mealNpcId)?.name||"居民")+' 已自主取用 #'+v.mealEventId:" · 已放入爱心餐架")+(v.participated?" · 你参与了共煮":"")+'</p>':"";
 const receipt=w.player.communitySoupReceipt;
 return '<section class="quest story-card" aria-label="双旅人共煮暖湾鱼汤"><div class="row"><h3>🍲 双旅人共煮暖湾鱼汤</h3><span class="pill">'+status+'</span></div><p>一位旅人寄存星池银鱼或日光萝卜，另一位旅人补齐另一种真实食材，熬成一份暖湾鱼汤直接放入咖啡馆爱心餐架。居民实际饥饿并到店才会自主取用（饱腹最多+65）。无需同时在线。</p>'+entries+record+'<p class="tiny">'+esc(v.reason||(!v.near?"请先步行到云朵咖啡馆3格内。":"已在咖啡馆附近。"))+'</p><div class="actions"><button data-soup-coop-go '+(locked||v.near?"disabled":"")+'>前往共煮料理台</button>'+actions+'</div>'+(receipt?'<small>你的最近私人凭证 #'+receipt.eventId+' · '+esc(dt(receipt.at))+'</small>':"")+'<p class="tiny">未补齐的食材跨日保管，可由原寄存者取回。每日餐架补充限制与个人捐餐共用；不发星币、好感或私人料理，不公开贡献者身份。</p></section>';
}
function communityGardenHTML(){
 if(worldMode!=="public")return "";
 const v=W.communityGarden;if(!v)return "";const locked=busy||playerTraveling()||heldKeys.size>0,stage={empty:"空地",waiting:"待另一位旅人浇水",growing:"生长中 · "+v.remaining+"分钟",ready:"已成熟"}[v.stage];
 const btn=(op,allowed,label)=>'<button data-garden-op="'+op+'" '+(locked||!allowed?"disabled":"")+'>'+esc(label)+'</button>';
 const receipt=W.player.gardenReceipt,rows=W.npcs.flatMap(n=>residentGardenHistory(n).slice(0,1).map(m=>({n,m}))).sort((a,b)=>b.m.at-a.m.at).slice(0,6);
 const album=v.harvestAlbum||[],roles={plant:"播种",water:"浇水",harvest:"采收"};
 const albumHTML='<div class="trail-witnesses" aria-label="公共花圃共种纪念"><div class="row"><b>🌱 共种纪念</b><span class="pill">'+album.length+'/7 轮留存</span></div><small>只记录实际采收过的花圃；其他旅人保持匿名。你的参与仅凭本人真实私人凭证显示。</small>'+(album.length?album.map(r=>'<article class="town-letter"><div class="row"><b>'+esc(dt(r.harvestedAt))+' · 收成 ×'+r.quantity+'</b><span class="pill">'+(r.myRoles.length?'我的参与：'+r.myRoles.map(a=>roles[a.operation]).join("、"):"公共收成")+'</span></div><small>播种 '+esc(dt(r.plantedAt))+' · #'+r.plantEventId+'<br>浇水 '+esc(dt(r.wateredAt))+' · #'+r.waterEventId+'<br>采收 '+esc(dt(r.harvestedAt))+' · #'+r.harvestEventId+' · 全部进入互助篮</small>'+(r.myRoles.length?'<small>你的私人凭证：'+r.myRoles.map(a=>roles[a.operation]+' #'+a.eventId).join(" · ")+'</small>':"")+'</article>').join(""):'<small>尚无已完成的共种纪念。</small>')+'</div>';

 const sightings=rows.length?'<div class="trail-witnesses"><b>居民真实见闻</b>'+rows.map(({n,m})=>'<div class="row"><small>'+esc(n.name)+' · '+esc(GARDEN_SIGHT_LABELS[m.phase])+' · #'+m.eventId+'</small><button data-garden-resident="'+esc(n.id)+'">查看档案</button></div>').join("")+'</div>':'<small>居民实际经过花圃或目睹采收后，才会出现见闻。</small>';
 return '<section class="quest story-card" aria-label="公共星莓花圃"><div class="row"><h3>🌱 公共星莓花圃</h3><span class="pill">'+esc(stage)+'</span></div><p>一位旅人支付4游戏星币播种，另一位旅人免费浇水。按小镇时间生长90分钟，成熟后任何旅人可采收2份星莓，全部放入广场互助篮，不进私人背包。无需同时在线。</p><p class="tiny">'+(v.near?"已在花圃3个可通行格内。":"需要前往广场东侧公共花圃。")+' 互助篮星莓 '+v.stock+'/2。'+(v.stage==="ready"&&v.stock?"需有两份空位才可收获。":"")+(v.plantedToday&&v.stage==="empty"?"今日已经播种过，明日可再播种。":"")+'</p><div class="actions"><button data-garden-go '+(locked||v.near?"disabled":"")+'>前往公共花圃</button>'+btn("plant",v.canPlant,"播种公共星莓 · 4星币")+btn("water",v.canWater,"为另一位旅人的星莓浇水")+btn("harvest",v.canHarvest,"采收2份星莓至互助篮")+btn("cancel",v.canCancel,"退回未浇水种子费")+'</div>'+(v.plantEventId?'<p class="tiny">播种 #'+v.plantEventId+(v.waterEventId?' · 浇水 #'+v.waterEventId:"")+(v.harvestEventId?' · 收获 #'+v.harvestEventId:"")+(v.cancelEventId?' · 退回 #'+v.cancelEventId:"")+'</p>':"")+sightings+albumHTML+(receipt?'<small>你的最近私人凭证 #'+receipt.eventId+' · '+esc(dt(receipt.at))+'</small>':"")+'<p class="tiny">每镇每日最多播种一轮；播种者在浇水前可撤回并退还4星币，浇水后照常成熟。没有额外金币/好感或API调用。</p></section>';
}
function travelerBasketHTML(){
 if(worldMode!=="public")return '<section class="quest story-card"><h3>🧺 旅人互助篮</h3><p>仅共享小镇开放。切换后可与其他旅人匿名交换实际物品。</p></section>';
 const v=travelerBasketView(W),locked=busy||playerTraveling()||heldKeys.size>0;
 const btn=(op,e,label,allowed)=>'<button data-basket-op="'+op+'" data-basket-item="'+e.id+'" '+(locked||!allowed?"disabled":"")+'>'+esc(label)+'</button>';
 const receipt=(r,verb)=>r?'<small>今日已'+verb+esc(ITEMS[r.item].name)+' ×1 · 私人凭证 #'+esc(r.eventId)+'</small>':"";
 const row=e=>'<article class="inventory-item"><span class="item-icon">'+ITEMS[e.id].icon+'</span><div><b>'+esc(ITEMS[e.id].name)+'</b><p>共享 '+e.count+'/'+e.cap+' · 你的背包 '+e.held+'/'+ITEMS[e.id].max+'</p><div class="actions">'+btn("deposit",e,"存入"+ITEMS[e.id].name+" ×1",e.canDeposit)+btn("take",e,"领取"+ITEMS[e.id].name+" ×1",e.canTake)+'</div></div></article>';
 const food=v.entries.filter(e=>!Object.hasOwn(FISH_SPECIES,e.id)&&!BASKET_SEASONAL_INGREDIENTS.includes(e.id)),fish=v.entries.filter(e=>Object.hasOwn(FISH_SPECIES,e.id)),herbs=v.entries.filter(e=>BASKET_SEASONAL_INGREDIENTS.includes(e.id));
 return '<section class="quest story-card" id="travelerBasket" aria-label="旅人互助篮"><div class="row"><h3>🧺 旅人互助篮</h3><span class="pill">'+v.total+'/'+v.capacity+' 份共享库存</span></div><p>星灯广场旁的公共物资篮。存入实际持有的作物、面包、季节食材或鱼获，其他旅人可从相同库存中领取，无需同时在线。</p><p class="tiny">每日每人最多存入1份、领取1份，所有物品合用次数限制；库存跨日保存。没有金币或好感奖励，不会复制物品，存入即开放给所有旅人，请按需使用。</p><div class="actions"><button data-basket-go '+(locked||v.near?"disabled":"")+'>前往广场互助篮</button></div><p>'+ (v.near?"已在互助篮3个可通行格内。":"需要实际走到互助篮附近。")+'</p><h4>🌱 作物与面包 · '+food.reduce((sum,e)=>sum+e.count,0)+'/6</h4>'+food.map(row).join("")+'<h4 id="ingredientBasketHeading">🌿 季节食材互助 · '+v.ingredientTotal+'/'+v.ingredientCapacity+'</h4><small>松泉薄荷与雨露菇仅在特定季节天气采集；已存入的真实食材可以跨日领取和制作料理，不生成自己的采集记录。</small>'+herbs.map(row).join("")+'<h4 id="fishBasketHeading">🐟 鱼获互助 · '+v.fishTotal+'/'+v.fishCapacity+'</h4><small>领取已有鱼获不需要再次满足抛竿时段，但不会生成自己的钓鱼记录。鱼类仍可制作料理、出售或捐赠展柜。</small>'+fish.map(row).join("")+'<p>今日存入 '+(v.deposit?"1/1":"0/1")+' · 今日领取 '+(v.take?"1/1":"0/1")+'</p>'+receipt(v.deposit,"存入")+receipt(v.take,"领取")+'<p class="tiny">共享日志仅显示匿名物品存取；每个旅人的背包与私人凭证独立保存。</p></section>';
}
function storyQuestHTML(){
 const s=storyView(W);if(!s)return "";
 const n=W.npcs.find(n=>n.id===s.npc),nearNPC=n&&isNear(n)&&!playerTraveling(),nearStation=economyNear(s.place),done=s.status==="complete",available=s.status==="available",pressed=s.status==="pressed",steps=["与夜铃谈谈观星日记","准备月光花 ×1，在观星台制作标本","找到夜铃，写下故事结尾"];
 const at=["available","accepted","pressed","complete"].indexOf(s.status);
 const buttons=done?'<span class="pill">✓ 已完成一次性章节</span>':questTrackButton("story")+'<button data-story-go '+(busy||playerTraveling()?"disabled":"")+'>前往故事目标</button>'+(available?'<button class="primary" data-story-action="accept" '+(busy||!nearNPC?"disabled":"")+'>接取夜铃的故事</button>':pressed?'<button class="primary" data-story-action="finish" '+(busy||!nearNPC?"disabled":"")+'>与夜铃完成故事</button>':'<button data-open-farm>准备月光花</button><button class="primary" data-story-action="press" '+(busy||!nearStation||s.held<1?"disabled":"")+'>制作月光花标本</button>');
 return '<section class="quest story-card"><div class="row"><span class="eyebrow">居民专属故事 · 第一章</span><span class="pill">'+(done?"已归档":available?"待接取":pressed?"待回访":"进行中")+'</span></div><h3 class="quest-title">🌼 '+esc(s.title)+'</h3><p>'+esc(s.opening)+'</p><ol>'+steps.map((step,i)=>'<li class="'+(at>i?"done":"")+'">'+step+'</li>').join("")+'</ol><p>夜铃：'+esc(n?npcLocation(n):"未知")+'<br>背包月光花 ×'+s.held+' · 奖励 '+s.reward+' 星币、好感 +'+s.relation+'</p>'+(!available&&!done&&!pressed?'<p class="tiny">需要月光花 ×1；在观星台 3 格内制作标本。只在制作时消耗一朵。</p>':pressed?'<p>'+esc(s.pressed)+'</p>':"")+'<div class="actions">'+buttons+'</div>'+(done?'<div class="story-journal"><b>夜铃的观星日记'+(s.completedAt!==undefined?" · "+dt(s.completedAt):"")+'</b><p>'+esc(s.journal)+'</p><small>'+(s.completionEventId?"真实完成事件 #"+s.completionEventId+" · ":"")+'可向夜铃询问月光标本的故事。</small></div>':'<p class="tiny">不受游戏午夜限制，每个角色仅可完成一次。</p>')+'</section>';
}
const postcardSelections={private:[],public:[]};
function postcardQuestHTML(){
 const v=postcardView(W);if(!v)return "";
 const n=W.npcs.find(n=>n.id===v.npc),walk=playerTraveling(),disabled=busy||walk,nearNPC=n&&postcardNear(W,n)&&!walk,nearStation=landmarkNear(W.player,v.place)&&!walk;
 const selected=postcardSelections[worldMode].filter(id=>v.records.some(s=>s.id===id)),at=["available","accepted","drafted","complete"].indexOf(v.status);
 const steps=["找到绘溪，接取故事","选择两页自然观察，在彩云画室制作明信片","回访绘溪，分享明信片"];
 const choices=v.status==="accepted"?'<p><b>选择两张风景 · '+selected.length+'/2</b>（已收录 '+v.records.length+' 种，不消耗观察记录）</p><div class="passport-list">'+(v.records.length?v.records.map(s=>'<button class="place-resident" data-postcard-note="'+s.id+'" aria-pressed="'+selected.includes(s.id)+'" '+(disabled||!selected.includes(s.id)&&selected.length>=2?"disabled":"")+'><span>'+s.icon+' '+esc(s.title)+' · '+esc(s.name)+'</span><small>'+esc(dt(s.record.at))+' · #'+s.record.eventId+(selected.includes(s.id)?" · ✓ 已选":"")+'</small></button>').join(""):'<div class="empty">还没有收录自然景象。前往自然观察手册，按天气和时间到访。</div>')+'</div>':"";
 const artwork=v.selected.length===2?'<div class="story-journal"><b>🎨 小镇风景明信片</b><div class="passport-list">'+v.selected.map(s=>'<div class="place-resident"><b>'+s.icon+' '+esc(s.title)+'</b><small>'+esc(s.name)+' · '+esc(dt(s.record.at))+' · #'+s.record.eventId+'</small></div>').join("")+'</div><small>'+(v.status==="complete"?"已赠给绘溪 · 真实故事完成事件 #"+v.completionEventId:"已制作 · 待向绘溪分享")+'</small></div>':"";
 const find='<button data-postcard-go="npc" '+(disabled||nearNPC?"disabled":"")+'>前往绘溪当前地点</button>';
 const buttons=v.status==="available"?find+'<button class="primary" data-postcard-act="accept" '+(disabled||!nearNPC?"disabled":"")+'>接取绘溪的故事</button>':v.status==="accepted"?'<button data-collection-tab="nature">打开自然观察手册</button><button data-advanced-go="postcard" '+(disabled?"disabled":"")+'>前往当前明信片目标</button><button class="primary" data-postcard-act="draft" '+(disabled||!nearStation||selected.length!==2?"disabled":"")+'>制作风景明信片</button>':v.status==="drafted"?find+'<button class="primary" data-postcard-act="finish" '+(disabled||!nearNPC?"disabled":"")+'>向绘溪分享明信片</button>':'<span class="pill">✓ 已完成一次性章节</span>';
 return '<section class="quest story-card"><div class="row"><span class="eyebrow">居民专属故事 · 第二章</span><span class="pill">'+(["待接取","进行中","待回访","已归档"][at])+'</span></div><h3 class="quest-title">🎨 '+esc(v.title)+'</h3><p>'+esc(v.opening)+'</p><ol>'+steps.map((step,i)=>'<li class="'+(at>i?"tour-done":"")+'">'+(at>i?"✓ ":"")+esc(step)+'</li>').join("")+'</ol><p>绘溪：'+esc(n?npcLocation(n):"未知")+'<br>奖励 '+v.reward+' 星币、好感 +'+v.relation+'</p>'+choices+artwork+'<div class="actions">'+(v.status!=="complete"?questTrackButton("postcard"):"")+buttons+'</div><p class="tiny">不受午夜限制，每个角色仅可完成一次；只有真实观察和实际回访才可完成。</p></section>';
}
function homeStoryQuestHTML(){
 const v=homeStoryView(W),n=W.npcs.find(n=>n.id===v.npc),disabled=busy||playerTraveling(),nearNPC=n&&postcardNear(W,n)&&!disabled,at=["available","accepted","brewed","complete"].indexOf(v.status);
 const find='<button data-home-story-go '+(disabled||nearNPC&&!(v.status==="brewed"&&v.held<1)?"disabled":"")+'>'+(v.status==="brewed"&&v.held<1?"前往准备星莓茶":"前往砾石当前地点")+'</button>';
 const buttons=v.status==="available"?find+'<button class="primary" data-home-story-act="accept" '+(nearNPC?"":"disabled")+'>接取砾石的故事</button>':v.status==="accepted"?'<button data-advanced-go="home" '+(disabled?"disabled":"")+'>前往当前家园目标</button><button data-collection-tab="house">打开小屋布置</button><button data-open-kitchen>打开暖炉料理台</button><button data-open-farm>种植星莓</button>':v.status==="brewed"?find+'<button class="primary" data-home-story-act="finish" '+(nearNPC&&v.held>0?"":"disabled")+'>交付星莓茶并领取家园认证</button>':'<span class="pill">✓ 已获得家园认证</span>';
 return '<section class="quest story-card"><div class="row"><span class="eyebrow">居民专属故事 · 第三章</span><span class="pill">'+["待接取","进行中","待回访","已归档"][at]+'</span></div><h3 class="quest-title">🏠 '+esc(v.title)+'</h3><p>'+esc(v.opening)+'</p><ol>'+["找到砾石接取故事","摆好储藏箱和暖炉，在小屋冲泡一杯星莓茶","回访砾石，交付一份茶"].map((t,i)=>'<li class="'+(at>i?"tour-done":"")+'">'+(at>i?"✓ ":"")+esc(t)+'</li>').join("")+'</ol><p>储藏箱：'+(v.chestPlaced?"已摆放":"未摆放")+' · 暖炉：'+(v.stovePlaced?"已摆放":"未摆放")+'<br>背包星莓茶 ×'+v.held+' · 奖励 '+v.reward+' 星币、好感 +'+v.relation+'</p>'+(v.craftEventId?'<div class="story-journal"><b>在家冲泡证据 #'+v.craftEventId+'</b><small>'+esc(dt(v.brewedAt))+'</small>'+(v.completionEventId?'<p>🏅 齿轮工坊家园认证 · #'+v.completionEventId+'</p>':"")+'</div>':"")+'<div class="actions">'+(v.status!=="complete"?questTrackButton("home"):"")+buttons+'</div><p class="tiny">制作发生时必须实际摆好两件家具，先接取再在家泡茶；公共茶亭的茶不算制作进度。不受午夜限制，个人仅完成一次。</p></section>';
}
function forestStoryQuestHTML(){
 const v=forestStoryView(W),n=W.npcs.find(n=>n.id===v.npc),disabled=busy||playerTraveling(),nearNPC=n&&postcardNear(W,n)&&!disabled,done=v.status==="complete";
 const cards=v.notes.map(s=>'<article class="place-resident"><div><b>'+s.icon+' '+esc(s.title)+'</b><small>'+esc(s.name)+' · '+(s.record?'✓ 已记录 #'+s.record.eventId:s.hint)+'</small></div><button data-place-guide="'+s.place+'">地点详情</button></article>').join("");
 const actions=done?'<span class="pill">✓ 风铃花种子已解锁</span><button data-open-farm>前往农田种植</button>':questTrackButton("forest")+'<button data-advanced-go="forest" '+(disabled?"disabled":"")+' aria-label="前往育种目标">前往当前目标</button>'+(v.status==="available"?'<button class="primary" data-forest-story-act="accept" '+(nearNPC?"":"disabled")+'>接取青禾育种计划</button>':'<button data-collection-tab="nature">查看自然观察手册</button><button data-collection-tab="house">打开自然采集</button><button class="primary" data-forest-story-act="finish" '+(nearNPC&&v.count===2&&v.held>0?"":"disabled")+'>提交育种调查</button>');
 return '<section class="quest story-card" id="forestStoryCard"><div class="row"><span class="eyebrow">居民专属故事 · 第四章</span><span class="pill">'+(done?"已归档":v.status==="accepted"?"进行中":"待接取")+'</span></div><h3 class="quest-title">🪻 '+esc(v.title)+'</h3><p>'+esc(v.opening)+'</p><div class="farm-progress" role="progressbar" aria-label="东境观察进度" aria-valuenow="'+v.count+'" aria-valuemin="0" aria-valuemax="2"><i style="width:'+v.count*50+'%"></i></div><small>东境实际观察 '+v.count+'/2 · 背包风铃藤丝 '+v.held+'/1</small><div class="passport-list">'+cards+'</div><p>青禾：'+esc(n?npcLocation(n):"未知")+'<br>奖励 '+v.reward+' 星币、好感 +'+v.relation+'、永久解锁风铃花种子</p><div class="actions">'+actions+'</div>'+(done?'<div class="story-journal"><b>🌿 东境育种记录 · #'+v.completionEventId+'</b><p>已解锁 1 种新的可种植作物，种子6星币，120游戏分钟成熟，收获2份。</p><small>实际完成 '+esc(dt(v.completedAt))+' · 可向青禾询问林间育种计划</small></div>':'<p class="tiny">已收录的两页自然观察仍可使用，不会消耗；交付消耗1份实际背包藤丝。每个角色仅可完成一次。</p>')+'</section>';
}
function soupStoryQuestHTML(){
 const v=soupStoryView(W),n=W.npcs.find(n=>n.id===v.npc),locked=busy||playerTraveling()||heldKeys.size>0,nearNPC=postcardNear(W,n)&&!locked;
 const cooked=!!v.craftEventId,shared=!!v.shareEventId,done=v.status==="complete";
 const find='<button data-soup-story-go '+(locked||nearNPC?"disabled":"")+'>前往蓝团当前地点</button>';
 const buttons=v.status==="available"?find+'<button class="primary" data-soup-story-act="accept" '+(nearNPC?"":"disabled")+'>接取蓝团的暖汤故事</button>':v.status==="accepted"?'<button data-collection-tab="farm">种植日光萝卜</button><button data-collection-tab="fish">前往钓鱼</button><button data-soup-story-recipe>查看暖湾鱼汤配方</button>':v.status==="cooked"?'<button data-collection-tab="needs">寻找饥饿居民</button><button data-collection-tab="market">前往爱心餐架</button><button data-soup-story-recipe>查看暖湾鱼汤配方</button>':v.status==="shared"?find+'<button class="primary" data-soup-story-act="finish" '+(nearNPC?"":"disabled")+'>向蓝团分享暖汤故事</button>':'<span class="pill">✓ 暖汤故事已完成</span>';
 return '<section class="quest story-card" aria-label="蓝团的一碗暖汤"><span class="eyebrow">居民剧情 · 一次性委托</span><div class="quest-title">🍲 '+v.title+'</div><p>'+v.opening+'</p><ol><li class="'+(v.status!=="available"?"done":"")+'">向蓝团接取故事</li><li class="'+(cooked?"done":"")+'">亲手制作暖湾鱼汤'+(cooked?" · #"+v.craftEventId:"")+'</li><li class="'+(shared?"done":"")+'">分享给实际饥饿的居民'+(shared?" · "+esc(v.recipientName)+" · 饱腹 +"+v.gain+" · #"+v.shareEventId:"")+'</li><li class="'+(done?"done":"")+'">返回蓝团，领取 '+v.reward+' 星币和好感</li></ol><div class="actions">'+buttons+'</div>'+((v.pantryState==="waiting")?'<p class="pill">已存入餐架 · 等待实际取用 #'+v.pantryStockId+'</p><p class="tiny">仅存放不算完成，待真实居民用餐后自动更新。也可直接分享另一份暖湾鱼汤。</p>':v.pantryState==="expired"?'<p class="tiny">先前餐架凭证已轮换，请再存入暖湾鱼汤或直接分享。</p>':v.delivery==="pantry"?'<p class="pill">✓ 餐架自主取用 · #'+v.mealEventId+'</p><p class="tiny">私人捐赠凭证 #'+v.shareEventId+' · 实际餐架 #'+v.pantryStockId+' · '+esc(dt(v.sharedAt))+'</p>':'')+'<p class="tiny">背包暖湾鱼汤 '+v.held+' 份。接取后亲手制作，直接分享或存入爱心餐架；只有实际饥饿居民用餐才计入。</p></section>';
}
function districtStoryHTML(w){
 const v=districtStoryView(w),n=w.npcs.find(n=>n.id===v.npc),locked=busy||playerTraveling()||heldKeys.size>0,nearNPC=postcardNear(w,n),done=v.status==="complete",started=v.status!=="available";
 const sitesHTML=v.places.map(id=>{
  const a=v.records.find(r=>r.place===id),near=landmarkNear(w.player,id);
  const snapshot=a?'<small>'+esc(dt(a.at))+' · '+esc(WEATHER[a.weather].name)+' · #'+a.eventId+'</small><p class="tiny">'+(a.residents.length?a.residents.map(r=>esc(r.name)+"（"+esc(actionNames[r.action])+"）").join("、"):"当时无停留中的居民")+'</p>':(started?'<small>'+(near?"已到现场，可记录当前实际居民":"待亲自走访")+'</small>':"");
  return '<article class="place-resident"><div><b>'+(a?"✓ ":"")+esc(sites[id].name)+'</b>'+snapshot+'</div>'+(started&&!done&&!a?'<div class="actions"><button data-district-go="'+id+'" '+(locked||near?"disabled":"")+'>前往'+esc(sites[id].name)+'</button><button class="primary" data-district-act="survey" data-district-place="'+id+'" '+(locked||!near?"disabled":"")+'>记录'+esc(sites[id].name)+'</button></div>':"")+'</article>';
 }).join("");
 const visit='<button data-district-go="npc" '+(locked||nearNPC?"disabled":"")+'>前往橙璃当前地点</button>';
 const buttons=done?'<span class="pill">✓ 已归档 · #'+v.completionEventId+'</span>':!started?visit+'<button class="primary" data-district-act="accept" '+(locked||!nearNPC?"disabled":"")+'>接取街区生活档案</button>':v.count===3?visit+'<button class="primary" data-district-act="finish" '+(locked||!nearNPC?"disabled":"")+'>向橙璃提交三页档案</button>':"";
 return '<section class="quest story-card" id="districtStoryCard" aria-label="橙璃的街区生活档案"><div class="row"><span class="eyebrow">居民专属故事 · 街区调查</span><span class="pill">'+(done?"已归档":started?"进行中":"待接取")+'</span></div><h3 class="quest-title">🗂 '+esc(v.title)+'</h3><p>'+esc(v.opening)+'</p><div class="farm-progress" role="progressbar" aria-label="街区档案进度" aria-valuenow="'+v.count+'" aria-valuemin="0" aria-valuemax="3"><i style="width:'+v.count/3*100+'%"></i></div><p>现场档案 '+v.count+'/3 · 奖励 '+v.reward+' 星币、好感 +'+v.relation+'</p><div class="passport-list">'+sitesHTML+'</div><div class="actions">'+buttons+'</div><p class="tiny">近地标3个合法格内确认当时的时间、天气和实际停下的居民；路过、计划、旧印章不算。无居民也可真实记录，三处不限顺序和日期。独立个人档案，仅提交一次，0 API。</p></section>';
}
function storyResidentHTML(n){
 if(n.id===DISTRICT_STORY.npc){const v=districtStoryView(W);return '<div class="actions"><button data-district-open>查看橙璃的街区生活档案</button>'+(v.status==="available"?'<button class="primary" data-district-act="accept" '+(busy||playerTraveling()||heldKeys.size||!postcardNear(W,n)?"disabled":"")+'>接取街区生活档案</button>':v.status==="complete"?'<span class="pill">✓ 街区生活档案已归档</span>':"")+'</div>';}

 if(n.id===SOUP_STORY.npc){const v=soupStoryView(W),available=postcardNear(W,n)&&!busy&&!playerTraveling();return '<div class="actions"><button data-open-quests>查看蓝团的一碗暖汤</button>'+(v.status==="available"?'<button class="primary" data-soup-story-act="accept" '+(available?"":"disabled")+'>接取蓝团的暖汤故事</button>':v.status==="shared"?'<button class="primary" data-soup-story-act="finish" '+(available?"":"disabled")+'>向蓝团分享暖汤故事</button>':"")+'</div>';}

 if(n.id===FOREST_STORY.npc){const v=forestStoryView(W),nearNPC=postcardNear(W,n)&&!busy&&!playerTraveling();return '<div class="actions"><button data-open-forest>查看青禾育种计划</button>'+(v.status==="available"?'<button class="primary" data-forest-story-act="accept" '+(nearNPC?"":"disabled")+'>接取青禾育种计划</button>':v.status==="accepted"?'<button class="primary" data-forest-story-act="finish" '+(nearNPC&&v.count===2&&v.held>0?"":"disabled")+'>提交育种调查</button>':'<span class="pill">风铃花种子已解锁</span>')+'</div>';}
 if(n.id===HOME_STORY.npc){const v=homeStoryView(W),nearNPC=postcardNear(W,n)&&!busy&&!playerTraveling();return '<div class="actions"><button data-open-quests>查看砾石的暖心小屋</button><button data-circuit-open>查看工坊传动拼图</button>'+(v.status==="available"?'<button class="primary" data-home-story-act="accept" '+(nearNPC?"":"disabled")+'>接取砾石的故事</button>':v.status==="brewed"?'<button class="primary" data-home-story-act="finish" '+(nearNPC&&v.held>0?"":"disabled")+'>交付星莓茶并领取家园认证</button>':"")+'</div>';}

 if(n.id===POSTCARD_STORY.npc){const v=postcardView(W);return '<div class="actions"><button data-open-quests>查看绘溪的风景明信片</button>'+(v.status==="available"||v.status==="drafted"?'<button class="primary" data-postcard-act="'+(v.status==="available"?"accept":"finish")+'" '+(busy||playerTraveling()||!postcardNear(W,n)?"disabled":"")+'>'+(v.status==="available"?"接取绘溪的故事":"向绘溪分享明信片")+'</button>':"")+'</div>';}

 const s=storyView(W);if(!s||n.id!==s.npc)return "";
 return '<div class="actions"><button data-open-quests>查看夜铃的月光标本</button>'+(s.status==="available"||s.status==="pressed"?'<button class="primary" data-story-action="'+(s.status==="available"?"accept":"finish")+'" '+(busy||!isNear(n)||playerTraveling()?"disabled":"")+'>'+(s.status==="available"?"接取夜铃的故事":"与夜铃完成故事")+'</button>':"")+'</div>';
}
let relationFocus="all",relationPair=null;
const scoreText=v=>v>0?"+"+v:String(v);
function relationGraph(net,focus){
 const nodes=net.nodes,positions=new Map(nodes.map((n,i)=>{const angle=-Math.PI/2+Math.PI*2*i/Math.max(nodes.length,1);return [n.id,{x:180+140*Math.cos(angle),y:137+94*Math.sin(angle)}]}));
 const paths=net.edges.filter(e=>focus==="all"||e.a===focus||e.b===focus).map(e=>{const a=positions.get(e.a),b=positions.get(e.b),selected=e.key===relationPair,negative=e.ab<0||e.ba<0,width=selected?4:Math.max(1.5,Math.min(5,1.5+Math.max(Math.abs(e.ab),Math.abs(e.ba))/36));
  return '<line x1="'+a.x.toFixed(2)+'" y1="'+a.y.toFixed(2)+'" x2="'+b.x.toFixed(2)+'" y2="'+b.y.toFixed(2)+'" stroke="'+(selected?"#ffdc89":negative?"#d79eaa":"#8acbab")+'" stroke-width="'+width+'" opacity="'+(selected?1:.76)+'" '+(negative?'stroke-dasharray="5 4"':"")+'/>';
 }).join("");
 const dots=nodes.map((n,i)=>{const q=positions.get(n.id),hot=focus==="all"||focus===n.id||net.edges.some(e=>e.a===n.id&&e.b===focus||e.b===n.id&&e.a===focus),label=[...String(n.name)].slice(0,5).join("")+([...String(n.name)].length>5?"…":"");
  return '<g opacity="'+(hot?1:.45)+'"><circle cx="'+q.x.toFixed(2)+'" cy="'+q.y.toFixed(2)+'" r="13" fill="'+AVATARS[i%AVATARS.length][0]+'" stroke="'+(focus===n.id?"#ffdc89":"#20373e")+'" stroke-width="3"/><text x="'+q.x.toFixed(2)+'" y="'+(q.y+25).toFixed(2)+'" text-anchor="middle" fill="#f5f0df" paint-order="stroke" stroke="#20373e" stroke-width="3" font-size="13" font-weight="650">'+esc(label)+'</text></g>';
 }).join("");
 return '<div class="relation-graph"><svg viewBox="0 0 360 275" aria-hidden="true" focusable="false">'+paths+dots+'</svg><div class="relation-legend"><span>● 居民</span><span>━ 非零好感</span><span>┄ 含负值</span><span>金线：选中关系</span></div><p class="tiny">零分不代表不喜欢；下方文字列表保留双方各自分数。</p></div>';
}
const relationArchiveExpanded={public:new Set(),private:new Set()};
function relationArchiveHTML(w,edge,a,b){
 const rows=worldMode==="public"&&Array.isArray(w.relationshipTimeline)?w.relationshipTimeline.filter(r=>r.key===edge.key):relationshipConversationArchive(w,edge.key),state=relationArchiveExpanded[worldMode];
 const body=rows.length?rows.map(r=>{
  const gains=r.scores,first=r.key.split("|")[0]===a.id?a:b,second=first===a?b:a,score=gains?'<div class="meal-note"><b>实际会话好感变化</b><br>'+esc(first.name)+' → '+esc(second.name)+'：'+scoreText(gains.aBefore)+' → '+scoreText(gains.aAfter)+'<br>'+esc(second.name)+' → '+esc(first.name)+'：'+scoreText(gains.bBefore)+' → '+scoreText(gains.bAfter)+'</div>':'<small>旧记录仅有真实对话，无法确认当时好感变化。</small>';
  return '<details data-relation-archive="'+r.eventId+'" '+(state.has(r.eventId)?"open":"")+'><summary>'+esc(dt(r.at))+' · '+esc(r.topic)+' · #'+r.eventId+'</summary><div class="social-place">'+esc(r.place)+' · '+esc(r.retainedEvent?"近期原始会话":"已归档真实会话")+' · '+esc(r.source==="mixed"?"混合":r.source==="ai"?"AI":"规则")+'</div>'+dialogueHTML(r.dialogue)+score+'<small>结束：'+esc(r.closeReason||"已关闭")+'</small><div class="actions">'+[a,b].map(n=>'<button type="button" data-rel-ask="'+esc(n.id)+'" data-rel-event="'+r.eventId+'" title="只填入问题，不移动或发送">准备询问'+esc(n.name)+'</button>').join("")+'</div></details>';
 }).join(""):'<p class="tiny">近7游戏日暂无保留的双方实际发言会话。</p>';
 return '<section class="relation-evidence relation-history" aria-label="居民友情纪事"><div class="row"><h3>📖 居民友情纪事</h3><span class="pill">'+rows.length+'/6</span></div><small>仅近7游戏日真正结束且两人实际发言的会话，每对最多6条、全镇最多96条。只记录真实好感变化，不从现有分数倒推历史；旧记录不补写，不含玩家私聊。</small>'+body+'</section>';
}
function renderRelationsPanel(){
 const net=worldMode==="public"&&W.relationshipNetwork?W.relationshipNetwork:relationshipView(W),byId=new Map(net.nodes.map(n=>[n.id,n]));
 if(relationFocus!=="all"&&!byId.has(relationFocus))relationFocus="all";
 const filtered=net.edges.filter(e=>relationFocus==="all"||e.a===relationFocus||e.b===relationFocus);
 if(!filtered.some(e=>e.key===relationPair))relationPair=filtered[0]?.key||null;
 const edge=filtered.find(e=>e.key===relationPair);
 const picker=[{id:"all",name:"全镇"},...net.nodes].map(n=>'<button data-rel-focus="'+esc(n.id)+'" aria-pressed="'+(relationFocus===n.id)+'" class="'+(relationFocus===n.id?"active":"")+'">'+esc(n.name)+'</button>').join("");
 const list=filtered.length?filtered.map(e=>{const a=byId.get(e.a),b=byId.get(e.b);return '<button class="relation-edge" data-rel-pair="'+esc(e.key)+'" aria-pressed="'+(e.key===relationPair)+'"><b>'+esc(a.name)+' ↔ '+esc(b.name)+'</b><small>'+esc(a.name)+' → '+esc(b.name)+' '+scoreText(e.ab)+' · '+esc(b.name)+' → '+esc(a.name)+' '+scoreText(e.ba)+'</small></button>'}).join(""):'<div class="empty">目前没有非零关系。居民仍可在真实相遇后逐渐建立好感。</div>';
 let detail="";
 if(edge){
  const a=byId.get(edge.a),b=byId.get(edge.b),e=edge.evidence;
  detail='<section class="relation-evidence"><div class="row"><h3>'+esc(a.name)+' 与 '+esc(b.name)+'</h3><span class="pill">关系详情</span></div><p>'+esc(a.name)+' → '+esc(b.name)+'：'+scoreText(edge.ab)+'<br>'+esc(b.name)+' → '+esc(a.name)+'：'+scoreText(edge.ba)+'</p>';
  if(e?.kind==="session")detail+='<p class="tiny">最近保留的双方实际发言会话 · 真实事件 #'+e.eventId+' · '+esc(dt(e.at))+'</p><div class="social-place">'+esc(e.place)+' · '+esc(e.topic)+'</div>'+dialogueHTML(e.dialogue)+(e.closeReason?'<p class="tiny">结束：'+esc(e.closeReason)+'</p>':"");
  else if(e?.kind==="snapshot")detail+='<p class="tiny">双方共同保留的会话快照 #'+e.eventId+' · '+esc(dt(e.at))+'（原始会话已不在近期日志，无法确认双方发言）</p><p>'+esc(e.text)+'</p>';
  else detail+='<p class="tiny">没有保留的双方会话详情；现有好感分数仍然有效。</p>';
  detail+='</section>'+relationArchiveHTML(W,edge,a,b);
 }
 const personal=ownAffinityView(W).map(n=>'<button data-rel-profile="'+esc(n.id)+'"><span>'+esc(n.name)+'</span><strong>'+scoreText(n.score)+'</strong></button>').join("");
 const host=$("content"),html='<div class="relations-panel"><div class="row"><h3>居民关系网络</h3><span class="pill">'+net.edges.length+' / '+net.possible+' 对非零关系</span></div><p class="tiny">'+(worldMode==="public"?"公共居民关系为全镇共享。":"当前个人小镇的居民关系。")+' 只展示已记录的好感，不推算历史总次数。</p><div class="relation-picker" role="group" aria-label="选择居民">'+picker+'</div>'+relationGraph(net,relationFocus)+'<h3>'+(relationFocus==="all"?"已记录的关系":esc(byId.get(relationFocus).name)+" 的关系")+'</h3><div class="relation-edges">'+list+'</div>'+detail+'<h3>我与居民</h3><p class="tiny">这是当前角色的个人好感，与 NPC 彼此的公共关系独立。点击查看居民档案。</p><div class="relation-own">'+personal+'</div></div>';
 if(host.relationMarkup===html&&host.querySelector(".relations-panel"))return;
 const active=document.activeElement,focusAttr=["relFocus","relPair","relProfile"].find(k=>active?.dataset?.[k]!==undefined),focusValue=focusAttr?active.dataset[focusAttr]:null;
 host.relationMarkup=html;host.innerHTML=html;
 host.querySelectorAll("[data-rel-focus]").forEach(b=>b.onclick=()=>{relationFocus=b.dataset.relFocus;relationPair=null;renderRelationsPanel()});
 host.querySelectorAll("[data-rel-pair]").forEach(b=>b.onclick=()=>{relationPair=b.dataset.relPair;renderRelationsPanel()});
 host.querySelectorAll("[data-rel-profile]").forEach(b=>b.onclick=()=>{selected=b.dataset.relProfile;draft="";setTab("people")});
 host.querySelectorAll("[data-rel-ask]").forEach(b=>b.onclick=()=>{
  if(!W)return;const id=b.dataset.relAsk,eventId=Number(b.dataset.relEvent),rows=worldMode==="public"&&Array.isArray(W.relationshipTimeline)?W.relationshipTimeline:residentSocialArchiveView(W);
  const r=rows.find(r=>r.key===relationPair&&r.eventId===eventId&&r.key.split("|").includes(id)),n=W.npcs.find(n=>n.id===id);if(!r||!n)return;
  const other=W.npcs.find(n=>n.id===r.key.split("|").find(x=>x!==id));if(!other)return;
  selected=id;draft="友情纪事 #"+eventId+"，你和"+other.name+"聊了什么？当时好感怎样变化？";setTab("people");
  const input=$("chatMessage");if(input&&!input.disabled){input.scrollIntoView({block:"nearest"});input.focus({preventScroll:true})}else $("go")?.scrollIntoView({block:"nearest"});
  show("已准备询问这段真实纪事，靠近居民后自行发送。");
 });
 host.querySelectorAll("[data-relation-archive]").forEach(d=>d.ontoggle=()=>{if(!d.isConnected)return;const id=Number(d.dataset.relationArchive),state=relationArchiveExpanded[worldMode];if(d.open){state.add(id);if(state.size>96)state.delete(state.values().next().value)}else state.delete(id)});
 if(focusAttr)Array.from(host.querySelectorAll("button")).find(b=>b.dataset[focusAttr]===focusValue)?.focus({preventScroll:true});
}
function agendaHTML(w,n){
 const plan=w.lifePlan,a=plan?.agendas?.find(a=>a.id===n.id);
 if(!a||w.turn>=plan.untilTurn||Date.now()>=plan.untilMs)return "";
 const labels={first:"前往第一站",stay:"已抵达 · 停留中",second:"前往第二站",done:"两站均已抵达",cancelled:"已停止，按日程生活"};
 return '<div class="event"><span class="stamp">AI 连续行程 · '+esc(labels[a.stage]||"待执行")+'</span><b>① '+esc(sites[a.first.destination]?.name||"小镇")+'</b> · '+esc(a.first.goal)+'<br><b>② '+esc(sites[a.next.destination]?.name||"小镇")+'</b> · '+esc(a.next.goal)+(a.firstEventId?'<div class="tiny">实际第一站 #'+esc(a.firstEventId)+(a.secondEventId?' ｜ 第二站 #'+esc(a.secondEventId):"")+'</div>':"")+'</div>';
}
function hobbyHTML(w,n){
 const v=hobbyView(w,n);if(!v)return "";
 const share=hobbyShareView(w,n);
 const options=localHobbyInviteChoices(w,n),locked=nearbyLocked()||playerTraveling(),join=hobbyCompanionView(w,n);
 const memory=join?.record,companion=memory?'<div class="letter-paper"><b>爱好交流 · 已纪念</b><small>'+esc(sites[memory.place].name)+' · '+esc(dt(memory.at))+' · #'+memory.eventId+'</small><p>你：'+esc(join.question)+'</p><p>'+esc(n.name)+'：'+esc(join.reply)+'</p></div>':'<small>每位居民一次爱好交流，好感 +3。仅在实际体验中近距离交谈，不打断其活动。</small>'+(join?.active?'<div class="row"><small>'+ (join.near?"现在可以交流":"请靠近居民3格内")+'</small><button data-hobby-companion="'+join.active.arrivalId+'" '+(locked||!join.ready?"disabled":"")+'>'+esc(join.question)+'</button></div>':'');

 const local=options.length?'<small>晴天或多云、已完成职业、需求良好且留足空闲时间时，可在3个可通行格内建议短途休闲（每日全镇最多一次）。</small>'+options.map(o=>'<div class="row"><small>'+esc(sites[o.place].name)+' · '+(o.steps===null?"不可达":o.steps+" 格")+(o.available&&!o.ready?" · 请靠近":o.ready?" · 可以建议":" · 暂不合适")+'</small><button data-local-hobby="'+o.place+'" '+(locked||!o.ready?"disabled":"")+' aria-label="建议'+esc(n.name)+'前往'+esc(sites[o.place].name)+'休闲">建议休闲</button></div>').join(""):"";
 return '<section class="profession-card" aria-label="居民休闲爱好"><div class="row"><b>'+v.icon+' 休闲爱好</b><span class="pill">'+(v.active?(v.active.phase==="staying"?"正在体验":"正在前往"):"空闲时偶尔安排")+'</span></div><b>'+esc(v.label)+'</b><small>'+esc(v.places.map(id=>sites[id].name).join(" · "))+'</small>'+(v.active?'<small>当前活动：'+esc(sites[v.active.place].name)+' · 计划 #'+v.active.eventId+' · 实际停留半小时才完成</small>':"")+(v.last?'<small>最近实际体验：'+esc(sites[v.last.place].name)+' · '+esc(dt(v.last.at))+' · #'+v.last.eventId+'</small><button data-place-guide="'+v.last.place+'">查看此地休闲足迹</button>':'<small>暂无已完成记录</small>')  +(share?'<div class="diary-fact"><b>最近真实爱好分享</b>'+hobbyShareEvidenceHTML(share)+'<small>'+esc(dt(share.at))+' · 会话 #'+esc(share.eventId)+'</small></div>':"") +companion+local+'</section>';
}
function bulletinResidentProfile(w,n){
 const rows=residentBulletinShares(w,n);if(!rows.length)return "";
 return '<section class="profession-card" aria-label="居民镇报交流"><b>📰 '+(n.id==="post"?"分享过的镇报":"听小邮讲镇报")+'</b>'+rows.map(r=>'<div class="diary-fact"><p>'+esc(postalBulletinHeadline(w,r.fact))+'</p><small>'+esc(dt(r.at))+' · 交流 #'+r.eventId+' · 镇报 #'+r.issueEventId+' · 原消息 #'+r.fact.eventId+'</small></div>').join("")+'<small>来自真实居民会话与近期已发行镇报，不代表本人亲眼见闻。可问「你听过小邮的镇报消息吗？」</small></section>';
}
function pantryResidentProfile(w,n){
 const rows=residentPantryMeals(w,n);if(!rows.length)return "";
 return '<section class="profession-card"><b>🍲 爱心餐架暖食记忆</b>'+rows.map(r=>'<small>'+esc(ITEMS[r.item].name)+' · '+esc(dt(r.at))+' · 饱腹 +'+r.gain+' · #'+r.eventId+(r.shared?' · 已向邻居分享':'')+'</small>').join("")+'<small>只记录本人实际取用过的匿名餐食；可问「你记得爱心餐架吗？」。</small></section>';
}
function fireflyResidentProfile(n){
 const rows=residentFireflyHistory(n);if(n.id!=="lan"&&!rows.length)return "";
 return '<section class="profession-card"><b>✨ 萤火花园夜游</b>'+(n.id==="lan"?'<small>共享花圃实际采收后，或个人小镇已收录萤火夜舞后，每年夏季第1日晴或多云，18:00–21:00计划到花园散步；其他生活安排优先。</small>':'')+(rows.length?rows.map(r=>'<small>亲眼见闻 · '+esc(dt(r.at))+' · #'+r.eventId+'</small>').join(""):'<small>尚无实际亲眼见闻。</small>')+'<small>可问「你见过萤火夜舞吗？」。</small></section>';
}
function aquariumResidentProfile(w,n){
 if(!w.aquarium?.length)return "";
 const rows=residentAquariumHistory(w,n);if(n.id!=="xi"&&!rows.length)return "";
 return '<section class="profession-card"><b>🐟 水族展柜亲眼见闻</b>'+(rows.length?rows.map(r=>'<small>'+esc(ITEMS[r.item].name)+' · '+esc(dt(r.at))+' · #'+r.eventId+'（展品 #'+r.exhibitId+'）'+(n.aquariumShared?.includes(r.item)?' · 已与邻居分享':'')+'</small>').join(""):'<small>尚无实际见闻。居民在码头连续停留半小时后才认识鱼种。</small>')+'<small>可问「你见过水族展柜吗？」。</small></section>';
}
function coastResidentProfile(w,n){
 const history=residentCoastHistory(n);if(n.id!=="ye"&&!history.length)return "";
 return '<section class="profession-card"><div class="row"><b>⚓ 南境潮岸见闻</b><span class="pill">'+history.length+' 条实地记录</span></div>'+(n.id==="ye"?'<small>共享贝壳画完工后，每7日的首个晴天或多云日，10:00–14:00 基础日程改为南境散步。需求与现有行程优先，可能取消。</small>':"")+(history.length?history.map(r=>'<small>✓ '+esc(sites[r.place].name)+' · '+esc(dt(r.at))+' · '+esc(climateAt(r.at).weatherName)+' · 实际停留半小时 #'+r.eventId+'</small>').join(""):'<small>尚无实际见闻；计划不代表抵达。</small>')+'<small>可以问「你去过月影芦苇滩吗？」。</small></section>';
}
function residentHistoryButton(w,kind,key,stage,label){
 const site=residentHistorySite(w,kind,key,stage);if(!site)return "";
 const locked=busy||playerTraveling()||heldKeys.size>0;
 const path=eventSiteRoute(w,site)?.path;
 return '<div class="row"><small>'+esc(label)+' · '+esc(site.name)+' · '+esc(dt(site.at))+' · #'+site.eventId+'<br>'+(path===null||path===undefined?"暂无合法步行路线":path.length?"距历史地标3格范围：步行 "+path.length+" 格":"已在历史地标附近")+'</small><button data-history-kind="'+kind+'" data-history-key="'+esc(key)+'" data-history-stage="'+stage+'" '+(locked?"disabled":"")+' aria-label="定位'+esc(label)+' '+esc(site.subject)+' #'+site.eventId+'">📍 定位</button></div>';
}
function workshopRepairHTML(w,n){
 if(!n||n.id!=="shi"&&!Object.hasOwn(WORKSHOP_REPAIRS,n.id))return "";
 const rows=workshopRepairHistory(w),ids=n.id==="shi"?Object.keys(WORKSHOP_REPAIRS):[n.id],finished=rows.filter(r=>ids.includes(r.npcId)&&r.use).length;
 const v=workshopFollowupView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 const followup='<div class="diary-card"><div class="row"><b>🔧 工具回访簿</b><span class="pill">'+v.rows.filter(r=>ids.includes(r.npcId)).length+'/'+ids.length+' 次实际回访</span></div><p>只有邻居完成修好工具的真实职业使用后，再与砾石自然相遇交谈才会记下反馈。</p>'+(!v.opened?'<div class="actions"><button data-workshop-followup-go '+(locked||v.near?"disabled":"")+'>前往齿轮工坊回访簿</button><button class="primary" data-workshop-followup-open '+(locked||!v.near?"disabled":"")+'>开放工具回访簿</button></div>':'<small>已开放 · 等待居民自然相遇，不强制移动或改变工作。</small>')+v.rows.filter(r=>ids.includes(r.npcId)).map(r=>'<div class="diary-fact"><b>✓ '+esc(WORKSHOP_REPAIRS[r.npcId].tool)+' · '+esc(dt(r.at))+'</b><small>'+esc(sites[r.placeId].name)+' · 回访 #'+r.eventId+' · 实际使用 #'+r.useId+'</small></div>').join("")+'<small>居民可回忆「工具回访」。与旅人存档、星币和API无关。</small></div>';

 return '<section class="profession-card" aria-label="邻里工具修理簿"><div class="row"><b>🔧 邻里工具修理簿</b><span class="pill">'+finished+'/'+ids.length+' 件已投入使用</span></div><small>砾石实际完成工坊维修后，在自然会话中归还邻居工具；之后邻居完成实际职业工作才记录使用。</small>'+ids.map(id=>{
  const r=rows.find(x=>x.npcId===id),spec=WORKSHOP_REPAIRS[id],person=w.npcs.find(x=>x.id===id);
  return '<div class="diary-fact"><b>'+spec.icon+' '+esc(person?.name||id)+' · '+esc(spec.tool)+'</b>'+(r?residentHistoryButton(w,"repair",id,"work","工坊修理")+residentHistoryButton(w,"repair",id,"handoff","实际交接")+(r.use?residentHistoryButton(w,"repair",id,"use",id==="post"?"邮路完成站":"实际使用"):'<small>等待下一次完整职业活动 · 尚未使用</small>'):'<small>尚无真实交接记录</small>')+'</div>';
 }).join("")+'<small>点击定位查看历史地标，再主动步行前往；不会改变任务追踪。地点不是当前居民位置。可问「你还记得工坊修理记录吗？」。</small>'+followup+'</section>';
}
function artistThumbnail(place){
 const a=ARTIST_LANDSCAPES[place],tree='<path d="M7 6h5v2h3v7H4V8h3zM9 15h2v7H9z" fill="'+a.land+'"/><path d="M20 9h5v2h3v8H17v-8h3zM22 19h2v5h-2z" fill="'+a.land+'"/>';
 const motif=place==="flowerSlope"?'<path d="M0 18h7v-3h8v-3h8v-3h9v16H0z" fill="'+a.land+'"/><path d="M1 22h8v-3h7v-3h8v-3h8v2h-8v3h-8v3H9v3H1z" fill="#d9c393"/><path d="M2 17h2v-2h2v2h2v2H2zM12 12h2v-2h2v2h2v2h-6zM23 7h2V5h2v2h2v2h-6z" fill="'+a.accent+'"/><path d="M4 16h2v2H4zM14 11h2v2h-2zM25 6h2v2h-2z" fill="#fff0ba"/><path d="M9 23h2v-2h2v2h2v2H9zM20 19h2v-2h2v2h2v2h-6zM28 16h2v-2h2v2h-4z" fill="#eacfea"/>':place==="market"?'<path d="M4 11h12v12H4zM19 8h10v15H19z" fill="#f7ebd7"/><path d="M3 10h14v4H3zM18 7h12v4H18z" fill="'+a.accent+'"/><path d="M5 17h10v3H5zM21 15h7v5h-7z" fill="#8e746b"/>':place==="spring"?tree+'<path d="M14 15h7v3h-3v3h-7v3H6v-3h5v-3h3z" fill="'+a.accent+'"/>':place==="meadow"?'<path d="M2 19h3v-3h2v3h3v2H2zM14 20h4v-4h2v4h3v2h-9zM26 15h2v3h3v2h-5z" fill="'+a.accent+'"/>':tree+(place==="forest"?'<path d="M12 9h1v5h3v2h-5v-2h1zM25 12h1v4h3v2h-5v-2h1z" fill="'+a.accent+'"/>':'<path d="M7 9h2v2H7zm4 2h2v2h-2zm10 1h2v2h-2zm4 3h2v2h-2zM10 21h2v2h-2zm5-1h2v2h-2z" fill="'+a.accent+'"/>');
 return '<svg aria-hidden="true" viewBox="0 0 32 25" width="96" height="75" style="flex:0 0 96px;image-rendering:pixelated;border:3px solid #ad8263;border-radius:4px" shape-rendering="crispEdges"><path fill="'+a.sky+'" d="M0 0h32v25H0z"/><path fill="#fff0ba" d="M24 3h4v4h-4z"/><path fill="'+a.land+'" opacity=".58" d="M0 17h5v-2h7v2h8v-2h12v10H0z"/>'+motif+'</svg>';
}
function artistGalleryHTML(w,n){
 if(n?.id!=="hui")return "";
 const rows=artistGallery(w,n),done=rows.filter(r=>r.painting);
 return '<section class="profession-card" aria-label="绘溪写生画册"><div class="row"><b>🎨 绘溪写生画册</b><span class="pill">'+done.length+'/'+Object.keys(ARTIST_LANDSCAPES).length+' 幅作品</span></div><small>经典六景 '+done.filter(r=>r.place!=="flowerSlope").length+'/6 · 溪谷新作 '+(done.some(r=>r.place==="flowerSlope")?'1/1':'0/1')+'</small><small>绘溪在晴或多云白天实地休闲半小时才会画草图。之后实际完成画室职业活动，将最早的草图上色成画；每处风景最多一幅。</small>'+ (rows.length?rows.map(r=>'<div class="place-resident" style="align-items:center;gap:10px">'+(r.painting?artistThumbnail(r.place):'<span style="flex:0 0 96px;text-align:center">✎ 草图</span>')+'<div><b>《'+esc(r.title)+'》</b><small>'+esc(sites[r.place].name)+' · '+esc(dt(r.study.at))+' · 写生 #'+r.study.eventId+'</small><small>'+(r.painting?'✓ '+esc(dt(r.painting.at))+' 画作 #'+r.painting.eventId+'（画室工作 #'+r.painting.workEventId+'）':'待完成下一次画室工作 · 尚未展出')+'</small>'+residentHistoryButton(w,"art",r.place,"study","真实写生")+(r.painting?residentHistoryButton(w,"art",r.place,"painting","画作完成"):"")+'</div></div>').join(""):'<small>尚无实际写生，等待她自然散步或建议东境出游。</small>')+'<div class="actions"><button data-place-guide="market">查看晨曦集市画展</button></div><small>彩云画室也可查看；可问绘溪「你的写生画册有哪些作品？」。画面是原创像素示意；历史写生和画作独立于工具修理簿，不代表画架导致画作完成。</small></section>';
}
function artistExhibitHTML(w){
 const v=artistExhibitView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="profession-card" aria-label="晨曦集市画廊"><div class="row"><b>🖼 晨曦集市画廊</b><span class="pill">展出 '+v.entries.length+' · 我的纪念 '+v.count+'/'+v.total+'</span></div><small>经典六景观画 '+v.classicCount+'/6'+(v.classicComplete?' · ✓ 原六景已集齐':'')+' · 溪谷新作 '+(v.history.some(r=>r.place==="flowerSlope")?'1/1':'0/1')+'</small><small>绘溪只有在实际完成画作后，晴天或多云白天再到集市停驻半小时，才会将画作挂上展示墙。展览出现以后可随时来现场观看，无需绘溪在场。居民会在晴朗或多云白天实际休闲半小时后各自留下观画记录；可问他们「你看过什么画？」。与绘溪自然遇见并实际交流后，画展感想也会保留，问「画展感想」即可回忆。</small>'+(v.entries.length?v.entries.map(r=>'<div class="place-resident" style="align-items:center;gap:10px">'+artistThumbnail(r.place)+'<div><b>《'+esc(r.title)+'》</b><small>实际展出 '+esc(dt(r.at))+' · #'+r.eventId+' · 画室完成 #'+r.paintingId+'</small><small>居民观画 · '+(r.visitors.length?r.visitors.map(v=>esc(w.npcs.find(n=>n.id===v.npcId)?.name||v.npcId)+' '+esc(dt(v.at))+' #'+v.eventId).join('；'):'尚无实际观画记录')+'</small>'+(r.feedback.length?'<div class="tiny" style="margin:6px 0;padding:6px;border-left:2px solid var(--mint)"><b>💬 真实画展感想</b>'+r.feedback.map(f=>'<small>'+esc(w.npcs.find(n=>n.id===f.npcId)?.name||f.npcId)+' · '+esc(dt(f.at))+' #'+f.eventId+'：'+esc(f.lines[0].text)+'</small><small>绘溪：'+esc(f.lines[1].text)+'</small>').join('')+'</div>':'')+(r.viewed?'<small>✓ 我的现场纪念 #'+r.viewed.eventId+' · '+esc(dt(r.viewed.at))+'</small>':'<button class="primary" data-exhibit-place="'+r.place+'" data-exhibit-id="'+r.eventId+'" '+(locked||!r.canView?"disabled":"")+'>观赏《'+esc(r.title)+'》</button>')+'</div></div>').join(""):'<small>尚未实际展出，别把画室草图或成品当成集市展览。</small>')+'<div class="actions"><button data-guide-go="market" '+(locked||v.near?"disabled":"")+'>前往晨曦集市画廊</button></div><small>3个合法通行格内明确观赏方可收录私人纪念。不改变作品所有权，不扣除星币或发放奖励。</small></section>';
}
function valleyResidentProfile(w,n,place=false){
 if(n?.id!=="hui")return "";
 const r=residentValleyVisit(w,n),t=w.hobbyTrip?.id==="hui"&&w.hobbyTrip.place==="flowerSlope"?w.hobbyTrip:null;
 const message=r?'✓ 实际写生半小时 · '+esc(dt(r.at))+' · '+esc(climateAt(r.at).weatherName)+' · #'+r.eventId+'（计划 #'+r.evidenceIds[0]+' / 抵达 #'+r.evidenceIds[1]+'）':t?(t.phase==="staying"?"已抵达，正在写生（尚未完成）":"正在沿合法路线前往（尚未抵达）"):(valleyExplorationOpen(w)?"尚无实际写生记录，等待合适的休闲窗口。":"欢迎旅人先探索远东溪谷，开放居民的自主溪谷行程。");
 return '<section class="profession-card" aria-label="绘溪溪谷写生"><div class="row"><b>🎨 绘溪的溪谷写生</b><span class="pill">'+(r?"实地完成":t?"进行中":"等待自主出游")+'</span></div><small>'+message+'</small><small>溪谷被旅人实地探索后，绘溪在完成当天职业、天气及需求合适且留足返程时间时，自主前往晴岚花坡，实际停留半小时后才有写生见闻；不需要旅人邀请。</small><button data-guide-observe="hui">观察 绘溪</button>'+(place?'':'<small>可问「你去过晴岚花坡写生吗？」</small>')+'</section>';
}
function forestResidentProfile(w,n){
 const options=forestInviteChoices(w,n),history=residentForestHistory(n);if(!options.length&&!history.length)return "";
 const blocked=nearbyLocked()||playerTraveling();
 const choices=options.map(o=>'<div class="row"><small>'+esc(sites[o.place].name)+' · '+(o.steps===null?"不可达":o.steps+" 格路程")+'</small><button data-forest-invite="'+o.place+'" '+(blocked||!o.ready?"disabled":"")+' aria-label="建议'+esc(n.name)+'前往'+esc(sites[o.place].name)+'">建议出游</button></div>').join("");
 return '<section class="profession-card"><div class="row"><b>🌲 东境森林见闻</b><span class="pill">'+history.length+' 种实地记录</span></div>'+(history.length?history.map(r=>'<small>✓ '+esc(sites[r.place].name)+' · '+esc(dt(r.at))+' · '+esc(climateAt(r.at).weatherName)+' · #'+r.eventId+'</small>').join(""):'<small>尚无实际休闲见闻；到访并连续停留半小时才收录。</small>')+(options.length?'<small>在3个可通行格内提出建议，居民完成工作且空闲、体力≥60、饱腹≥60、社交≥75、天气晴或多云时才可能接受；每7游戏日最多一次，不消耗API。建议不等于完成。绘溪通常在12:00左右有合适的松语泉出游窗口，可先在画室附近等待。</small>'+choices:'')+'</section>';
}
function forestPlaceVisitors(w,id){
 if(!forestHobbyPlace(id))return "";
 const rows=w.npcs.flatMap(n=>residentForestHistory(n).filter(r=>r.place===id).map(r=>({n,r})));
 return '<section class="profession-card"><b>🌲 居民实地见闻 · '+rows.length+' 位</b>'+(rows.length?rows.map(({n,r})=>'<div class="row"><small>'+esc(n.name)+' · '+esc(dt(r.at))+' · #'+r.eventId+'</small><button data-guide-observe="'+esc(n.id)+'">观察 '+esc(n.name)+'</button></div>').join(""):'<small>还没有在此连续休闲半小时的居民见闻。可以在居民档案提出东境出游建议。</small>')+'</section>';
}
function residentGardenProfile(n){
 const rows=residentGardenHistory(n);if(!rows.length)return "";
 return '<section class="profession-card"><b>🌱 公共花圃亲眼见闻</b>'+rows.map(m=>'<small>'+esc(GARDEN_SIGHT_LABELS[m.phase])+' · '+esc(dt(m.at))+' · #'+m.eventId+'（关联 '+m.evidenceIds.map(id=>"#"+id).join("、")+'）</small>').join("")+'<small>可在附近询问「你见过公共星莓花圃吗？」。</small></section>';
}
function residentTrailProfile(w,n){
 const visits=residentTrailHistory(w,n);if(!Array.isArray(w.lanternTrail)||!w.lanternTrail.length)return "";
 return '<section class="profession-card trail-memory"><div class="row"><b>✧ 月湾灯道见闻</b><span class="pill">'+visits.length+' 次亲眼见闻</span></div>'+(visits.length?visits.map(r=>'<small>'+ (r.phase==="night"?"🌙 夜间光晕":"☀ 白天拾光灯")+' · '+esc(TRAIL_SLOTS[r.slot].name)+' · '+(r.step?"途中经过":"附近活动")+' · '+esc(dt(r.at))+' · #'+r.eventId+'（建设 #'+r.buildEventId+'）</small>').join("")+'<small>可向居民询问「还记得月湾灯道吗」或「见过夜间拾光灯吗」。</small>':'<small>尚无该居民实际看见灯道的记录。会在真实路过或附近活动时观察，不会自动改道或补写记忆。</small>')+'</section>';
}
function residentFairProfile(n){
 const visits=residentFairHistory(n);if(!visits.length)return "";
 return '<section class="profession-card"><b>🎏 居民节庆见闻</b>'+visits.map(r=>{const s=SEASON_FAIRS.find(f=>f.id===r.id);return '<small>'+s.icon+' '+esc(s.name)+' · 第'+climateAt(r.at).year+'年 · '+esc(dt(r.at))+' · #'+r.eventId+'</small>'}).join("")+'<small>可向居民询问「今年参加过什么节庆」</small></section>';
}
function aspirationHTML(w,n){
 const v=residentAspiration(w,n);if(!v)return '<section class="profession-card"><b>✧ 三日生活目标</b><small>下次生活推进后制定新目标。</small></section>';
 const rows=v.progress.map(r=>'<small>✓ '+esc(r.label)+' · '+esc(dt(r.at))+' · #'+r.eventId+'</small>').join("");
 const shared=w.events?.slice().reverse().find(e=>e.kind==="social"&&e.aspirationExchange?.npcId===n.id&&e.aspirationExchange.completedEventId===n.lastAspirationSharedEventId&&e.dialogue?.length===4&&e.dialogue[2].id===n.id&&e.dialogue[3].id!==n.id);
 const celebration=shared?'<div class="tiny">🎉 已向'+esc(shared.dialogue[3].name)+'分享生活目标 · '+esc(dt(shared.at))+' · '+evidenceHTML([shared.aspirationExchange.completedEventId,shared.id])+'</div>':"";
 return '<section class="profession-card '+(v.complete?"complete":"")+'"><div class="row"><b>'+v.icon+' 三日生活目标</b><span class="pill">'+(v.complete?"✓ 已完成":v.expired?"待更新":"进行中")+'</span></div><b>'+esc(v.title)+'</b><small>第'+(Math.floor(v.startedAt/1440)+1)+'–'+v.untilDay+'天 · '+esc(v.description)+'</small><div class="farm-progress" role="progressbar" aria-label="三日生活目标进度" aria-valuemin="0" aria-valuemax="'+v.target+'" aria-valuenow="'+v.progress.length+'"><i style="width:'+(v.progress.length/v.target*100)+'%"></i></div><small>实际完成 '+v.progress.length+'/'+v.target+' 天'+(v.completedEventId?' · 完成 #'+v.completedEventId:"")+'</small>'+rows+(v.history.length?'<small>最近一期：'+esc(v.history[0].title)+' · '+(v.history[0].complete?"已完成":"未完成")+'</small>':"")+celebration+'</section>';
}
function professionHTML(w,n){
 const v=professionView(w,n),focus=professionFocus(w,n);
 if(v.postal&&!(v.complete&&v.postal.count<2)){
  const route=v.postal,visited=route.stops.map(s=>'<small>✓ '+esc(sites[s.place].name)+' · 半小时 · '+esc(dt(s.at))+' · #'+s.eventId+'</small>').join("");
  return '<section class="profession-card '+(v.complete?"complete":"")+'"><div class="row"><b>✉️ 今日邮路</b><span class="pill">'+(v.complete?"✓ 已完成":route.count?"进行中":"待完成")+'</span></div><span>实际在两个不同邮路站点各工作30分钟</span><div class="farm-progress" role="progressbar" aria-label="邮路工作站点进度" aria-valuemin="0" aria-valuemax="2" aria-valuenow="'+route.count+'"><i style="width:'+route.count/2*100+'%"></i></div><small>'+route.count+'/2 站 · '+v.minutes+'/60 游戏分钟</small>'+visited+(v.complete?'<small>✓ 职业补贴记录 #'+v.eventId+'</small>':'<small>按日程走访广场、图书馆、邮局或面包坊；到达不等于完成。</small>')+'</section>';
 }
 return '<section class="profession-card '+(v.complete?"complete":"")+'"><div class="row"><b>'+v.icon+' 今日职业活动</b><span class="pill">'+(v.complete?"✓ 已完成":focus?"专注半小时":v.minutes>0?"进行中":"待完成")+'</span></div><span>'+esc(v.label)+' · '+esc(sites[v.place].name)+'</span><div class="farm-progress" role="progressbar" aria-label="今日职业活动进度" aria-valuemin="0" aria-valuemax="60" aria-valuenow="'+v.minutes+'"><i style="width:'+100*v.minutes/60+'%"></i></div><small>'+v.minutes+' / 60 游戏分钟'+(v.complete?' · 真实记录 #'+v.eventId+' · '+esc(dt(v.completedAt)):' · 到达工位并连续活动才计时')+'</small>'+(focus?'<small>专注完成职业目标最后半小时；暂缓新的长会话，仍可问候及与玩家聊天。</small>':"")+'</section>';
}
function residentSocialHTML(n){
 const v=residentSocialView(n),m=v.lastSocial,other=m&&W.npcs.find(a=>a.id===m.otherId),meet=["need","aspiration"].includes(W.friendMeeting?.origin)&&W.friendMeeting.ids.includes(n.id);
 return '<section class="need-card '+(v.needsCompany?"hungry":"")+'"><div class="row"><b>💬 社交满足</b><strong>'+v.level+' / 100</strong></div><div class="farm-progress" role="progressbar" aria-label="居民社交满足度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+v.level+'"><i style="width:'+v.level+'%"></i></div><small>'+(v.needsCompany?"想找邻居聊聊 · 双方有空且路线可行时主动会面":"实际双向交流或邻里问候可恢复满足度")+'</small>'+(meet?'<p class="tiny">'+(W.friendMeeting.origin==="aspiration"?"生活目标约见":"主动会面")+' · '+esc(sites[W.friendMeeting.destination]?.name||"小镇")+' · '+(W.friendMeeting.phase==="talking"?"正在交谈":"尚未抵达")+' · #'+W.friendMeeting.eventId+'</p>':'')+(m?.kind==="traveler"?'<p class="tiny">最近实际问候：一位旅人 · +'+m.gained+' 社交 · '+esc(dt(m.at))+' · #'+m.eventId+'</p>':other?'<p class="tiny">最近实际'+(m.kind==="harborNote"?"留言交流":m.kind==="greeting"?"问候":"交流")+'：'+esc(other.name)+' · +'+m.gained+' 社交 · '+esc(dt(m.at))+' · #'+m.eventId+'</p>':'')+'</section>';
}
function harborNoteHTML(w){
 const v=harborNoteView(w),latest=v.history[0],recent=v.confirmation&&v.confirmation.id!==latest?.id?v.confirmation:null,older=v.history.filter(r=>r.id!==latest?.id&&r.id!==recent?.id),locked=busy||playerTraveling()||heldKeys.size>0;
 const row=r=>'<div class="diary-fact"><b>'+esc(r.stage.label)+'</b><small>'+esc(dt(r.at))+" · 汐舟留言 #"+r.id+'</small><p>汐舟：'+esc(HARBOR_NOTE_TEXT)+'</p>'+(r.replyId?'<small>'+esc(dt(r.repliedAt))+' · 夜铃读信、回复 #'+r.replyId+' · 社交 +'+(r.yeAfter-r.yeBefore)+'</small><p>夜铃：'+esc(HARBOR_NOTE_REPLY)+'</p>':"")+(r.readId?'<small>'+esc(dt(r.readAt))+' · 汐舟实际读到回复 #'+r.readId+' · 社交 +'+(r.xiAfter-r.xiBefore)+'</small>':"")+(r.ackId?'<small>'+esc(dt(r.ackAt))+' · 当面确认回信 #'+r.ackId+'</small><p>汐舟：'+esc(HARBOR_NOTE_CONFIRM_LINES.xi)+'</p><p>夜铃：'+esc(HARBOR_NOTE_CONFIRM_LINES.ye)+'</p>':"")+'</div>';
 return '<section class="profession-card" id="harborNotePanel" aria-label="月湾邻里留言簿"><div class="row"><b>✉ 月湾邻里留言簿</b><span class="pill">'+(v.opened?"已开放":"尚未开放")+'</span></div>'+(recent?'<details class="harbor-note-confirmation"><summary><b>✓ 最近当面确认回信</b><small>'+esc(dt(recent.ackAt))+' · #'+recent.ackId+' · 查看原话</small></summary>'+row(recent)+'</details>':"")+(!v.opened?'<p class="tiny">让汐舟和夜铃错开作息，也能在真实抵达码头时留言与回信。</p><button class="primary" data-harbor-note-open '+(locked||!v.near?"disabled":"")+'>开放留言簿</button>':latest?row(latest):'<small>等待汐舟实际完成工作，并在码头留下问候。</small>')+(older.length?'<details><summary>之前的留言（'+older.length+'）</summary>'+older.map(row).join("")+'</details>':"")+'<details><summary>留言规则</summary><p class="tiny">实际写信、阅读和回信才记下经历；阅读后最多增加8点社交满足。不增加星币或好感、不强制改道、不调用大模型。忙碌或饥饿会优先处理，收到回复可能要等次日。两人日后真实碰面时，也可能当面确认已读回信，不额外发放社交奖励。</p></details></section>';
}
function harborCatchHTML(w){
 const v=harborCatchView(w),latest=v.history.find(r=>r.mealId),locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="profession-card" id="harborCatchPanel" aria-label="汐舟低潮小鱼笼"><div class="row"><b>🐟 汐舟 · 低潮小鱼笼</b><span class="pill">'+(v.opened?"已开放":"尚未开放")+'</span></div><p class="tiny">今日低潮 '+esc(v.window)+' · 汐舟饱腹 '+(v.satiety??"未观测")+'/100。</p>'+(v.pending?'<div class="diary-fact harbor-catch-proof" aria-label="实际存鱼凭证"><b>已实际收笼 · 自用湾鱼 ×1</b><small>收笼 '+esc(dt(v.pending.at))+' · #'+v.pending.catchId+'</small><small>当天工作 #'+v.pending.workId+' · 留待饥饿时晚餐</small></div>':"")+(latest?'<div class="diary-fact harbor-catch-proof" aria-label="实际湾鱼晚餐凭证"><b>✓ 实际晚餐 · 饱腹 +'+latest.gain+'</b><small>收笼 '+esc(dt(latest.at))+' · #'+latest.catchId+'</small><small>烹食 '+esc(dt(latest.mealAt))+' · #'+latest.mealId+'</small></div>':v.opened&&!v.pending?'<small>等待完成码头工作后的晴好低潮，尚无收笼凭证。</small>':"")+(!v.opened?'<button class="primary" data-harbor-catch-open '+(locked||!v.near?"disabled":"")+'>免费开放低潮小鱼笼</button>':"")+'<details><summary>实际收笼规则</summary><p class="tiny">完成当天码头工作后、晴好低潮且实际停留半小时，汐舟可收笼并腌存一份湾鱼；已有存货不重复捕捞，19点以后真实归家休息且饱腹≤45时自行烹食。仅居民自用，不改变工资、旅人背包、钓鱼资源或API。</p></details></section>';
}
function harborBreakHTML(w,selected=null){
 if(selected&&!HARBOR_BREAK_IDS.includes(selected.id))return "";
 const v=harborBreakView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="profession-card" id="harborBreakPanel" aria-label="月湾午休续谈"><div class="row"><b>🌊 月湾邻里午休</b><span class="pill">'+(v.opened?"已开放":"尚未开放")+'</span></div><p class="tiny">晴好午间，居民实际同场问候后可自主续谈。</p><button type="button" data-harbor-note-go>查看月湾留言簿</button><button type="button" data-harbor-catch-go>查看低潮小鱼笼</button><p>'+v.residents.map(r=>esc(r.name)+' '+r.level+'/100').join(" ｜ ")+'</p>'+(!v.opened?'<div class="actions"><button data-harbor-break-go '+(locked||v.near?"disabled":"")+'>前往月湾码头</button><button class="primary" data-harbor-break-open '+(locked||!v.near?"disabled":"")+'>开放月湾邻里午休</button></div>':"")+v.history.map(r=>'<div class="diary-fact"><b>✓ 实际午休续谈30分钟 · #'+r.eventId+'</b><small>'+esc(dt(r.at))+' · 先前问候 #'+r.greetingId+'<br>'+r.gains.map(g=>esc(v.residents.find(n=>n.id===g.npcId)?.name)+' '+g.before+'→'+g.after).join(" ｜ ")+'</small><p>汐舟：'+esc(HARBOR_BREAK_LINES[0])+'</p><p>夜铃：'+esc(HARBOR_BREAK_LINES[1])+'</p></div>').join("")+(!v.history.length?'<small>'+(v.opened?"等待符合条件的实际午间问候。":"到码头3个合法格内可明确开放。")+'</small>':"")+'<details class="harbor-break-rules"><summary>午休规则</summary><p class="tiny">晴天或多云12:00，汐舟与夜铃真实同场且已实际互相问候、仍有社交需要，工作和原安排允许时，自主留在码头继续短谈半小时。先前20点问候最多追加15点社交满足，不重复发放完整会话收益、不改变关系分数。每游戏日最多一次，原工作、会面、休整、采购和饥饿优先，不调用API。</p></details></section>';
}
function bindHarborBreak(root=document){
 root.querySelectorAll("[data-harbor-catch-go]").forEach(b=>b.onclick=()=>{if(W&&!busy){openPlaceGuide("harbor");const card=$("harborCatchPanel");if(card)focusJourneyElement(card)}});
 root.querySelectorAll("[data-harbor-catch-open]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size&&harborCatchView(W).near&&!harborCatchOpen(W))act("harborCatchOpen",{operation:"open"})});
 root.querySelectorAll("[data-harbor-note-go]").forEach(b=>b.onclick=()=>{if(W&&!busy){openPlaceGuide("harbor");const card=$("harborNotePanel");if(card)focusJourneyElement(card)}});
 root.querySelectorAll("[data-harbor-note-open]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size&&harborNoteView(W).near&&!harborNotesOpen(W))act("harborNoteOpen",{operation:"open"})});
 root.querySelectorAll("[data-harbor-break-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const path=mapLegalRadiusRoute(W.player,sites.harbor,3);if(path?.length){setView("follow");act("move",path.at(-1))}});
 root.querySelectorAll("[data-harbor-break-open]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size&&harborBreakView(W).near&&!harborBreakOpen(W))act("harborBreakOpen",{operation:"open"})});
}
function portableRationHTML(w,selected=null){
 const v=portableRationView(w),locked=busy||playerTraveling()||heldKeys.size>0,rows=v.rows.filter(r=>!selected||r.id===selected.id);
 if(!rows.length)return "";
 const share=v.shares.find(r=>!selected||r.speakerId===selected.id||r.listenerId===selected.id),speaker=share&&w.npcs.find(n=>n.id===share.speakerId),listener=share&&w.npcs.find(n=>n.id===share.listenerId);
 const receipt=share&&speaker&&listener?'<div class="diary-fact" aria-label="真实简餐经验交流"><b>💬 '+esc(speaker.name)+' → '+esc(listener.name)+' · 真实交流</b><small>'+esc(dt(share.at))+' · '+esc(sites[share.placeId].name)+'实际用餐 · 饱腹 +'+share.gain+'</small><small>交流 #'+share.eventId+' · 用餐 #'+share.mealId+'</small><small>听来的消息不代表听者也吃过。</small></div>':"";
 return '<section class="profession-card" id="portableRationPanel" aria-label="居民随身简餐"><div class="row"><b>🍱 居民随身简餐</b><span class="pill">'+(v.opened?"已开放":"尚未开放")+'</span></div><p class="tiny">汐舟、夜铃、绘溪可在闲暇时食用清晨实际打包的原有简餐。</p>'+(!v.opened?'<div class="actions"><button data-portable-ration-go '+(locked||v.near?"disabled":"")+'>前往星灯广场</button><button class="primary" data-portable-ration-open '+(locked||!v.near?"disabled":"")+'>开放随身简餐计划</button></div>':"")+receipt+rows.map(r=>'<div class="diary-fact"><b>'+esc(r.name)+' · 饱腹 '+r.satiety+'/100</b><small>'+(r.pack?"🍱 已实际打包，尚未吃 · "+esc(dt(r.pack.packedAt))+" · #"+r.pack.packId:r.usedToday?"今日家庭简餐已使用":"尚未准备当日简餐")+'</small>'+(r.meal?'<small>最近实际食用 · '+esc(sites[r.meal.placeId].name)+' · '+esc(dt(r.meal.at))+' · 饱腹 +'+r.meal.gain+' · #'+r.meal.eventId+'（打包 #'+r.meal.packId+'）</small>':'<small>暂无实际食用凭证。</small>')+'</div>').join("")+'<details class="harbor-break-rules"><summary>查看实际简餐规则</summary><p class="tiny">清晨00:00–08:00真实归家休息才准备，当日闲暇且饱腹≤40才食用；严重饥饿、工作或会话优先原有安排。每天仍仅一份家庭简餐，不新增食材、工资或旅人库存。真实闲聊可分享已食用的经历，不会额外发餐。</p></details></section>';
}
function bindPortableRation(root=document){
 root.querySelectorAll("[data-portable-ration-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const path=mapLegalRadiusRoute(W.player,sites.plaza,3);if(path?.length){setView("follow");act("move",path.at(-1))}});
 root.querySelectorAll("[data-portable-ration-open]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size&&portableRationView(W).near&&!portableRationOpen(W))act("portableRationOpen",{operation:"open"})});
}
function residentMoodHTML(w,n){
 const v=residentMoodView(w,n),r=v.last,points=v.history.slice().reverse(),delta=r?r.after-r.before:0,reflection=residentNeedReflection(w,n);
 const color=v.mood<35?"#8caad2":v.mood<55?"#d9ab79":"#9de2bd";
 return '<section class="need-card" aria-label="居民心情趋势"><div class="row"><b>☀ 心情 · '+esc(v.label)+'</b><strong>'+v.mood+' / 100</strong></div><div class="farm-progress" role="progressbar" aria-label="居民心情" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+v.mood+'"><i style="width:'+v.mood+'%;background:'+color+'"></i></div><small>实际需求：体力 '+v.needs.energy+' · 饱腹 '+v.needs.satiety+' · 社交 '+v.needs.social+'。'+(v.factors.length?'当前影响：'+esc(v.factors.join('、'))+'。':'当前需求较平稳。')+'</small>'+(r?'<p><b>上次结算 '+esc(dt(r.at))+' · '+r.before+' → '+r.after+' ('+(delta>0?'+':'')+delta+')</b> · 当时体力 '+r.energy+'、饱腹 '+r.satiety+'、社交 '+r.social+'</p><div aria-label="最近心情记录" style="display:flex;align-items:end;gap:5px;height:52px;margin:8px 0 4px">'+points.map(m=>'<div title="'+esc(dt(m.at))+' · '+m.after+'" style="flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:end;text-align:center;gap:2px"><small>'+m.after+'</small><i style="display:block;height:'+Math.max(2,m.after*.35)+'px;border-radius:3px;background:'+(m.after<35?"#8caad2":m.after<55?"#d9ab79":"#9de2bd")+'"></i></div>').join("")+'</div><small>最近 '+points.length+' 次真实结算，左旧右新。</small>':'<p>旧存档尚无实际心情结算，下一次生活推进才开始记录。</p>')+'<small style="display:block;margin-top:6px">根据现有需求每30游戏分钟缓慢变化；不额外改变职业、路线或好感。可与居民交谈「你现在心情怎么样？」。</small><small style="display:block;margin-top:6px" aria-label="近三日需求回顾">'+(reflection.samples?'最近已结束游戏日 · 实际观察 '+reflection.samples+' 次 · '+esc(reflection.priority.length?'最常见：'+reflection.priority.join("、"):"需求较平稳"):'旧日尚无需求观察，之后真实推进才记录')+'。可询问「最近三天生活怎么样？」。</small></section>';
}
function residentNeedHTML(n){
 const v=residentNeedView(n),m=v.lastMeal,meals=Object.keys(TRAVELER_MEALS).map(id=>shareMealView(W,n,id)),meal=meals[0],held=meals.reduce((sum,a)=>sum+a.held,0);
 const actions=meals.filter(a=>a.held>0).map(a=>'<button data-share-meal="'+esc(n.id)+'" data-meal-item="'+esc(a.item)+'" '+(!a.eligible||busy||playerTraveling()?"disabled":"")+'>'+("分享"+ITEMS[a.item].name)+' ×1 · 饱腹 +'+a.gain+'</button>').join("");
 const trip=W.shoppingTrip?.id===n.id?W.shoppingTrip:null,plan=trip&&W.events.find(e=>e.id===trip.eventId&&e.eventType==="shoppingIntent"&&e.npcId===n.id&&Number.isSafeInteger(e.satietyAtPlan)&&e.satietyAtPlan>=0&&e.satietyAtPlan<=100),receipt=m&&W.events.find(e=>e.id===m.eventId&&((m.source==="bread"&&e.eventType==="npcTrade"&&e.buyerId===n.id&&e.placeId==="bakery")||(m.source==="home"&&e.eventType==="homeMeal"&&e.npcId===n.id&&e.mealOrigin==="homeLunch"&&e.placeId===n.home))&&e.at===m.at&&Number.isSafeInteger(e.satietyBefore)&&e.satietyAfter-e.satietyBefore===m.gained);
 const lunchPath=n.routeOrigin==="homeLunch"&&n.action==="walk"&&n.destination===n.home?mapRoute(n,sites[n.home]):null;
 const lunch=lunchPath?.length?'<p class="tiny">🏠 饥饿简餐安排 · 正在回'+esc(sites[n.home].name)+' · 剩余 '+lunchPath.length+' 格 · 尚未食用今日简餐</p>':"";
 const buying=plan?'<p class="tiny">🛒 '+(trip.reason==="hunger"?"因饥饿":"补充体力")+'前往面包坊 · 计划时饱腹 '+esc(plan.satietyAtPlan)+' / 100 · #'+plan.id+' · 尚未成交</p>':"";
 const exact=receipt?'<p class="tiny">实际用餐凭证：饱腹 '+receipt.satietyBefore+' → '+receipt.satietyAfter+' · #'+receipt.id+(receipt.mealOrigin==="homeLunch"&&receipt.evidenceIds?.length?" · 行程证据 #"+receipt.evidenceIds.join("、#"):"")+'</p>':"";
 const last=residentLastMealDescription(m);
 return '<section class="need-card '+(v.hungry?"hungry":"")+'"><div class="row"><b>🍽 饱腹</b><strong>'+v.satiety+' / 100</strong></div><div class="farm-progress" role="progressbar" aria-label="居民饱腹" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+v.satiety+'"><i style="width:'+v.satiety+'%"></i></div><small>'+(v.hungry?"需要用餐 · 新自主采购优先考虑更饥饿的居民；库存、星币和实际行程仍是前提；严重饥饿且空闲时也可沿合法短途归家（距离≤12格且不打断工作）":"饱腹会随活动下降，实际用餐后恢复")+'</small>'+buying+lunch+exact+(m?'<p class="tiny">最近用餐：'+esc(last)+' · +'+m.gained+' 饱腹 · '+esc(dt(m.at))+' · #'+m.eventId+'</p>':'')+(meal.served?'<p class="tiny">今日已收到旅人餐食。</p>':v.hungry?(actions?'<div class="actions">'+actions+'</div>':'')+'<p class="tiny">'+(!held?"背包暂无餐食；可购买面包或熬制暖汤。":!meal.stationary?"待居民停下后再分享。":!meal.nearby?"走到居民附近再分享。":"直接消耗选定的一份餐食，实际恢复饱腹；所有餐食共用每位居民每日一次上限。")+'</p>':'')+'</section>';
}
function cafeStoryHTML(w){
 const v=cafeStoryView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 const card=(r,live=false)=>{const t=CAFE_TALES.find(t=>t.id===r.id);return '<div class="diary-fact"><b>'+esc(t.title)+' · '+(live?"现场讲述 · 尚未归档":"✓ 实际讲述完成")+'</b><small>'+esc(dt(r.toldAt))+(live?"":" · 会话 #"+r.eventId)+'</small><p>白曦：'+esc(t.story)+'</p><p>蓝团：'+esc(t.reply)+'</p></div>'};
 return '<section class="profession-card" aria-label="午后故事桌"><div class="row"><b>📖 午后故事桌</b><span class="pill">'+v.rows.length+'/3 篇童话</span></div><p class="tiny">白曦与蓝团只有在12:00–18:00真正闲暇同场聊天时，才会自然讲述原创童话；天气开场与其他实际经历话题优先。不改变日程，故事是虚构的，不代表居民亲历。</p>'+(!v.opened?'<button class="primary" data-cafe-story-open '+(locked||!v.near?"disabled":"")+'>开放午后故事桌</button>':"")+(v.active?card(v.active,true):"")+v.rows.map(r=>card(r)).join("")+(!v.rows.length&&!v.active?'<small>'+(v.opened?"等待真正自然会合。":"尚未开放，请实际走近咖啡馆。")+'</small>':"")+'<small>每游戏日最多一篇，三篇收录后停止；不额外发放星币、好感或请求模型。</small></section>';
}
function cafeCargoPlaceHTML(w){
 const c=cafeDeliveryVisual(w);
 return '<section class="collection-overview" aria-label="咖啡馆代售面包实况"><b>🍞 代售面包柜台</b><p>'+(!c?"当前没有可核实的在途或待售面包。":c.phase==="transit"?"蓝团实际已装载，尚未卸货 · #"+c.eventId:"实际已卸货 · 1份等待居民购买 · #"+c.eventId)+'</p><small>仅居民经济代售库存；与旅人的爱心餐架、商店及背包独立。实际售出后货篮消失。</small></section>';
}
function residentMarketHTML(w,n){
 const branch=cafeStockView(w),m=residentMarketView(n),day=Math.floor(w.minute/1440),latest=m.lastTradeEventId&&n.memory.find(v=>v.eventId===m.lastTradeEventId&&v.type==="npcTrade"),supply=m.lastSupplyEventId&&n.memory.find(v=>v.eventId===m.lastSupplyEventId&&v.type==="npcTrade"),batch=m.lastBatchEventId&&n.memory.find(v=>v.eventId===m.lastBatchEventId&&v.type==="npcTrade");
 return '<section class="npc-market-card"><div class="row"><b>🪙 居民钱包</b><strong>'+m.coins+' 星币</strong></div><small>'+(m.lastWageDay===day?"今日职业补贴 +"+m.lastWage+" 星币":"今日尚未获得补贴")+' · 与玩家钱包独立</small>'+(n.id==="mi"?'<div class="row"><span>🍞 居民专用面包库存</span><b>'+m.bread+' / '+NPC_BREAD_CAP+'</b></div><small>完成真实烘焙可补充 '+NPC_BREAD_BATCH+' 份，居民可在面包房自助购买食用。</small>':'')+(["mi","qing"].includes(n.id)?'<div class="row"><span>🫐 '+(n.id==="mi"?"星莓原料":"居民专用星莓库存")+'</span><b>'+m.berries+' / '+NPC_BERRY_CAP+'</b></div><small>'+(n.id==="mi"?"供货柜台采购2份后实际工作可补充2份面包。":"完成果园工作可收获4份，实际前往面包坊供货2份。")+'</small>':'')+(supply?'<p>'+esc(supply.text)+' <small>#'+supply.eventId+'</small></p>':'')+(batch?'<p>'+esc(batch.text)+' <small>#'+batch.eventId+'</small></p>':'')+(n.id==="lan"&&branch.transit?'<div class="shopping-intent"><b>📦 顺路代运面包</b><small>实际已领取1份 · 等待抵达咖啡馆或归回面包房 · #'+branch.parcel.loadEventId+'</small></div>':"")+(w.shoppingTrip?.id===n.id?'<div class="shopping-intent"><b>🛒 '+(w.shoppingTrip.origin==="ai"?"AI 自主采购":"自主采购")+'</b><small>前往蜜糖面包坊 · '+(w.shoppingTrip.reason==="hunger"?"饥饿需求 · ":"")+'尚未成交 · 计划 #'+w.shoppingTrip.eventId+'</small></div>':'')+(latest?'<p>'+esc(latest.text)+' <small>#'+latest.eventId+(latest.evidenceIds?.length?' · 计划依据 #'+latest.evidenceIds[0]:'')+'</small></p>':'')+'</section>';
}
const todayExpanded=new Set();
function nightRestDuration(m){return (m/60).toFixed(m%60?1:0)+" 小时"}
function nightRestStrip(r){
 const labels={rest:"实际归家休息",other:"实际未持续归家休息",unknown:"未观测"},colors={rest:"#a9b6e9",other:"#5f7c86",unknown:"#273c46"};
 return '<div role="img" aria-label="第'+(r.day+1)+'天夜间22点至次日6点，'+esc(nightRestDuration(r.minutes))+'已确认休息" style="display:grid;grid-template-columns:repeat(16,minmax(0,1fr));gap:2px;margin:6px 0;">'+r.slots.map((s,i)=>{const m=(1320+i*30)%1440,label=String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");return '<span title="'+label+' '+labels[s]+'" style="height:12px;border-radius:2px;background:'+colors[s]+'"></span>'}).join("")+'</div>';
}
function nightRestCard(w,n){
 const v=residentNightRestView(w,n),r=v.current||v.last;
 const row=q=>'<div class="diary-fact"><b>第'+(q.day+1)+'天夜间 · '+nightRestDuration(q.minutes)+'</b><small>已观测 '+nightRestDuration(q.observed)+' · 最长连续 '+nightRestDuration(q.longest)+(q.complete?' · 完整夜间':' · 部分记录')+'</small>'+nightRestStrip(q)+'</div>';
 return '<section class="profession-card" aria-label="居民夜间休息"><div class="row"><b>🌙 夜间真实休息</b><span class="pill">'+(v.active?"已归家休息":v.night?"当前尚未归家休息":"白天生活")+'</span></div><small>归属休息点：'+esc(sites[n.home]?.name||"小镇")+'。仅统计22:00–次日06:00每个真实30分钟时段的两端均已归家停驻休息，不把日程、赶路或紧急休整当成休息。</small>'+(r?row(r):'<small>尚未实际观测夜间，旧历史不会补写。</small>')+'<div class="row"><small>紫：真实休息 · 蓝灰：未持续归家休息 · 深色：未观测</small></div>'+(v.history.length?(v.current||!v.last||v.history.length>1?'<details><summary>最近'+v.history.length+'夜记录</summary>'+v.history.map(row).join("")+'</details>':""):"")+'<small>可询问「昨晚休息了多久？」。只读观察，体力恢复、日程、NPC聊天规则与API额度不变。</small></section>';
}
function nightRestBoard(w){
 const rows=w.npcs.map(n=>({n,v:residentNightRestView(w,n)})),night=nightRestDay(w.minute)!==null;
 return '<section class="profession-card" aria-label="全镇夜间休息实况"><div class="row"><b>🌙 全镇夜间休息实况</b><span class="pill">'+(night?rows.filter(r=>r.v.active).length+'/'+rows.length+' 位已归家休息':'昨夜真实记录')+'</span></div>'+rows.map(({n,v})=>{const r=v.current||v.last;return '<div class="row"><small>'+esc(n.name)+' · '+(night?(v.active?"已归家休息":"尚未归家休息"):"昨夜")+' · '+(r?nightRestDuration(r.minutes)+'（已观测 '+nightRestDuration(r.observed)+'）':"尚无记录")+'</small><button data-guide-observe="'+esc(n.id)+'" aria-label="观察'+esc(n.name)+'夜间休息">观察</button></div>'}).join("")+'<small>仅显示实际状态，不是查询时段的日程预测。未观测不是零休息。</small></section>';
}
const residentWalkExpanded=new Set();
function residentWalkStrip(r){
 const colors=["#758993","#688f9b","#4d9da7","#39b5b9","#29c6af","#56e1a2"],clock=i=>String(Math.floor(i/2)).padStart(2,"0")+":"+(i%2?"30":"00");
 return '<div role="img" aria-label="第'+(r.day+1)+'天，'+r.observed+'个已观测时段，'+(r.observed?'实际步行'+r.steps+'格':'未观测')+'" style="display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:2px;margin:6px 0;">'+[...r.slots].map((s,i)=>{const future=i>=r.elapsed,label=future?"尚未到达此时段":s==="."?"未观测":s==="0"?"已观测 · 原地":"实际步行 "+s+" 格";return '<span title="'+clock(i)+' '+label+'" style="height:9px;border-radius:2px;background:'+(future?"#15242b":s==="."?"#303f49":colors[Number(s)])+'"></span>'}).join("")+'</div>';
}
function residentWalkSummary(r){
 return r.observed?"实际步行 "+r.steps+" 格 · "+r.moving+" 个移动时段":"尚无可核实步行记录";
}
function residentWalkDayCard(w,n){
 const v=residentWalkDayView(w,n),r=v.today;if(!r)return "";
 const item=d=>'<div class="diary-fact"><b>第'+(d.day+1)+'天 · '+residentWalkSummary(d)+'</b><small>已观测 '+d.observed+'/'+d.elapsed+' 个已过节拍'+(d.complete?" · 全天完整记录":"")+'</small>'+residentWalkStrip(d)+'</div>';
 return '<section class="profession-card" id="residentWalkDayDetail" aria-label="居民个人步行日历" tabindex="-1"><div class="row"><b>👣 七日实际步行日历</b><span class="pill">'+(r.observed?r.steps+" 格":"未观测")+'</span></div>'+item(r)+(v.history.length>1?'<details data-walk-day-expanded="'+esc(worldMode+':'+n.id)+'" '+(residentWalkExpanded.has(worldMode+':'+n.id)?'open':'')+'><summary>更早 '+(v.history.length-1)+' 日</summary>'+v.history.slice(1).map(item).join("")+'</details>':"")+'<small>每格为半小时引擎节拍；上排0–12点，下排12–24点。绿色越亮代表实际走得越多，蓝灰为已观测原地，深灰为未观测，更深为尚未到达。旧档不补写，移动时段不是持续行走半小时；可询问「今天走了多少格？」。</small></section>';
}
function residentWalkDayBoard(w){
 const rows=w.npcs.map(n=>({n,r:residentWalkDayView(w,n).today})).filter(x=>x.r);
 return '<section class="profession-card" id="residentWalkDayPanel" aria-label="居民七日步行日历"><div class="row"><b>👣 居民七日步行日历</b><span class="pill">第'+(Math.floor(w.minute/1440)+1)+'天 · '+rows.filter(x=>x.r.observed).length+'/'+rows.length+' 位已观测</span></div><small>实际走过的格数（含重复踩过的格），不统计路线计划或玩家行走。每位居民依真实半小时节拍独立记录；点击可看过去六日和位置实况。</small>'+rows.map(({n,r})=>'<div class="diary-fact"><div class="row"><b>'+esc(n.name)+'</b><button data-walk-day-resident="'+esc(n.id)+'" aria-label="查看'+esc(n.name)+'步行日历">查看日历</button></div><small>'+residentWalkSummary(r)+' · 已观测 '+r.observed+'/'+r.elapsed+'</small>'+residentWalkStrip(r)+'</div>').join("")+'<small>未观测与实际0格明确区分。日程查询时间不会改变此真实记录。</small></section>';
}
function residentScheduleHTML(w){
 const day=Math.floor(w.minute/1440)+scheduleOffset,minute=scheduleHour==="now"?w.minute:day*1440+Number(scheduleHour)*60,v=residentScheduleView(w,minute),c=climateAt(minute);
 const clock=t=>String(Math.floor(t%1440/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0");
 const slot=(r,first)=>'<div class="schedule-slot"><small>'+(first?"查询时段":"下一时段")+' · 第'+(Math.floor(r.from/1440)+1)+'天 '+clock(r.from)+'–'+(r.until%1440===0?"24:00":clock(r.until))+'</small><b>'+esc(sites[r.place].name)+'</b><small>'+esc(actionNames[r.action]||r.action)+'</small>'+(r.sheltered?'<span class="weather-note">🌧 天气调整 · 原定'+esc(sites[r.basePlace].name)+'</span>':"")+'<button data-schedule-place="'+esc(r.place)+'">查看地点详情</button></div>';
 const controls='<div class="actions"><button data-schedule-day="0" aria-pressed="'+String(scheduleOffset===0)+'">今日基础日程</button><button data-schedule-day="1" aria-pressed="'+String(scheduleOffset===1)+'">明日基础日程</button></div><div class="actions">'+(scheduleOffset===0?'<button data-schedule-hour="now" aria-pressed="'+String(scheduleHour==="now")+'">此刻</button>':"")+[8,12,15,18,21].map(h=>'<button data-schedule-hour="'+h+'" aria-pressed="'+String(scheduleHour===String(h))+'">'+String(h).padStart(2,"0")+':00</button>').join("")+'</div>';
 const rows=v.rows.map(r=>{const n=w.npcs.find(n=>n.id===r.id);
  return '<article class="schedule-row"><div class="row"><b>'+esc(n.name)+' · '+esc(n.role)+'</b><button data-schedule-resident="'+esc(n.id)+'" aria-label="查看'+esc(n.name)+'实际位置及档案">查看实况</button></div><small class="schedule-actual">实际此刻：'+esc(npcLocation(n))+' · '+esc(actionNames[n.action]||n.action)+(n.recovery?" · 休整中":"")+'</small><div class="schedule-slots">'+slot(r.current,true)+slot(r.next,false)+'</div></article>';
 }).join("");
 return '<div class="schedule-board"><section class="schedule-head"><h3>🗓 全镇居民基础日程</h3><p class="tiny">参考同一规则日程与天气，便于提前约见。基础日程不是实际抵达、历史记录或AI承诺；走路、工作进度、需求、社交、真实AI计划可能让居民改变安排。每行绿色实况仅来自当前世界真实位置。</p>'+controls+'<div class="row"><b>查询 '+esc(dt(minute))+'</b><span class="pill">'+c.weatherIcon+' '+esc(c.weatherName)+'</span></div></section>'+residentWalkDayBoard(w)+nightRestBoard(w)+'<div class="schedule-rows">'+rows+'</div></div>';
}
function residentPlanAuditHTML(w,n){
 const v=residentPlanAuditView(w,n);if(!v)return "";
 const describe=d=>d?esc(sites[d.destination]?.name||"小镇")+" · "+esc(actionNames[d.action]||d.action)+(d.goal?" · "+esc(d.goal):""):"模型未返回有效意图";
 const label=v.state==="pending"?"新批次待执行":v.state==="expired"?"上一节拍 · 批次已过期":PLAN_AUDIT_REASONS[v.reason];
 return '<section class="profession-card" aria-label="AI计划与执行"><div class="row"><b>🧠 AI 计划与执行</b><span class="pill">'+esc(label)+'</span></div><small>模型：'+esc(v.model)+(v.at!==null?' · 节拍 '+esc(dt(v.at)):"")+'</small><div class="diary-fact"><b>模型原始意图</b><p>'+describe(v.proposed)+'</p></div>'+(v.effective?'<div class="diary-fact"><b>规则引擎收到的本节拍指令</b><p>'+describe(v.effective)+'</p></div>':'<small>尚未执行，等待下一次生活推进。</small>')+'<small>意图与指令不等于实际抵达；上方今日实况显示真实位置和剩余路线。此卡仅解释已存在的模型批次，不产生API请求。</small></section>';
}
function residentTodayHTML(w,n){
 const v=residentTodayTimeline(w,n.id,worldMode==="public");if(!v)return "";
 const cargo=carrierCargo(w,n.id),c=v.current,expanded=todayExpanded.has(worldMode+":"+n.id),visible=v.entries.slice(0,expanded?12:3);
 const leisure=residentActivityVisual(w,n,{x:n.x*32+16,y:n.y*32+16});
 const trail=residentRecentTrail(w,n),footprints=trail.minutes?"最近 "+trail.minutes+" 游戏分钟实际步行 "+trail.steps+" 格":"尚无实际足迹（不补写旧档）";
 const status=c.destination?"前往 "+c.destination+" · "+(c.steps===null?"路线暂不可用":c.steps+" 格剩余")+"（尚未抵达）":((leisure?.kind.startsWith("hobby-")?leisure.icon+" "+leisure.label:actionNames[c.action]||c.action))+" · "+c.place;
 return '<section class="diary-card resident-today" aria-label="居民今日实况"><div class="row"><b>🕰 今日实况</b><span class="pill">第 '+(v.day+1)+' 天</span></div><div class="profession-card"><b>'+esc(status)+'</b><small>'+esc(c.context)+(c.origin?' · '+esc(c.origin):'')+' · 坐标 ('+c.x+', '+c.y+')</small>'+(cargo?.phase==="transit"&&cargo.carrierId===n.id?'<small class="cargo-state">📦 '+esc(cargo.label)+' · '+esc(cargo.status)+' · 真实记录 #'+cargo.eventId+'</small>':"")+'<div class="actions"><button data-guide-observe="'+esc(n.id)+'">观察当前行动</button></div><small>'+esc(footprints)+' · 观察地图：金色实线为已走过，青色虚线为剩余规划路线。</small></div>'+residentPlanAuditHTML(w,n)+'<h4>已实际发生 · 近期保留 '+v.retained+' 条</h4>'+(visible.length?visible.map(r=>'<div class="diary-fact"><span class="eyebrow">'+esc(dt(r.at))+' · '+esc(r.label)+'</span><p>'+esc(r.detail)+(r.origin?' · '+esc(r.origin):'')+'</p><div class="row"><small>真实事件 #'+r.id+'</small>'+(r.locatable?'<button data-today-locate="'+r.id+'" aria-label="定位今日事件 #'+r.id+'">📍 定位</button>':'')+'</div></div>').join(""):'<small>今日尚无保留的实际活动记录。当前目标不等于完成。</small>')+(v.entries.length>3?'<button data-today-expand="'+esc(n.id)+'" aria-expanded="'+expanded+'">'+(expanded?"收起今日实况":"查看更多今日实况")+'</button>':'')+'<p class="tiny">只取本世界今日仍保留的真实事件，最近12条；不含私人聊天、礼物或未执行计划。午夜后今日列表重新开始，既有生活日记继续保留。靠近后可问「你今天做了什么？」、「今天去了哪些地方？」或「今天和谁聊天了？」。</p></section>';
}
function diaryHTML(n){
 const history=diaryHistory(n),offset=Math.min(diaryOffsets[n.id]||0,Math.max(0,history.length-1)),d=history[offset];
 if(!d)return '<section class="diary-card"><b>📓 居民生活日记</b><small>午夜根据真实职业、会话和行程归档；暂无已核实的日记。</small></section>';
 return '<section class="diary-card"><div class="row"><b>📓 居民生活日记</b><span class="pill">第 '+(d.day+1)+' 天</span></div>'+d.facts.map(f=>'<div class="diary-fact"><span class="eyebrow">'+esc(DIARY_KINDS[f.kind])+' · '+esc(dt(f.at))+'</span><p>'+esc(f.text)+'</p><small>真实记录 #'+f.eventId+'</small></div>').join("")+'<div class="row"><button data-diary-shift="1" '+(offset+1>=history.length?"disabled":"")+'>更早日记</button><small>'+(offset+1)+'/'+history.length+' 份</small><button data-diary-shift="-1" '+(!offset?"disabled":"")+'>较近日记</button></div><small>只归档实际记录，不包含玩家私聊和私人任务。</small></section>';
}
function orchardInitiativeHTML(w){
 const v=orchardInitiativeView(w);if(!v)return "";
 const who=id=>w.npcs.find(n=>n.id===id)?.name||"居民";
 const meal=(r,label)=>r?'<small>'+label+'：'+esc(who(r.buyerId))+' · 饱腹 '+r.satietyBefore+'→'+r.satietyAfter+' · '+esc(dt(r.at))+' · #'+r.eventId+'</small>':"";
 return '<section class="market-audit" id="orchardInitiative" aria-label="居民果园提议"><div class="row"><b>绘溪与青禾的提议</b><span class="pill">'+(v.hui?"绘溪已实际用餐":v.first?"首笔实际成交":v.opened?"已开放，等待成交":"尚未开放")+'</span></div><p class="tiny">绘溪在3个完整游戏日中有 '+v.low+'/144 次实际饱腹偏低；青禾当时实际有 '+v.stock+' 份星莓。两人在果园交流 #'+v.id+'（'+esc(dt(v.startedAt))+'）。</p>'+(v.opened?'<small>实际开放：'+esc(dt(v.openedAt))+'</small>':'<small>可在果园明确开放下方简食摊；提议不是成交。</small>')+meal(v.first,"首笔成交")+((v.hui&&v.first?.eventId!==v.hui.eventId)?meal(v.hui,"绘溪实际用餐"):"")+(v.opened&&!v.hui?'<small>尚无绘溪实际购买凭证；不会保证成交。</small>':"")+'</section>';
}
function residentFruitHTML(w){
 const v=residentFruitView(w),locked=busy||playerTraveling()||heldKeys.size>0,who=id=>w.npcs.find(n=>n.id===id)?.name||"居民";
 const rows=v.history.map(r=>'<div class="place-resident"><div><b>'+esc(who(r.buyerId))+' 向青禾购买并食用星莓</b><small>'+esc(dt(r.at))+' · 饱腹 '+r.satietyBefore+' → '+r.satietyAfter+' · 钱包 '+r.buyerCoinsBefore+' → '+r.buyerCoinsAfter+' · 青禾库存 '+r.stockBefore+' → '+r.stockAfter+' · #'+r.eventId+(r.visitId?' · 自主觅食 #'+r.visitId+' → 抵达 #'+r.arrivalId:"")+'</small></div><button data-market-npc="'+esc(r.buyerId)+'">查看居民</button></div>').join("");
 const visit=v.visit,expansion=v.opened?'<div class="market-audit"><b>自主果园觅食路线 · '+(v.visitOpened?"已开放":"尚未开放")+'</b><p class="tiny">极度饥饿、真正空闲且有2星币的居民会在合法12格内自行走向果园。必须有青禾实际工作和富余原料，原先的自然来客与已有预约优先，在途时青禾暂不开始新的长谈，条件改变就取消。</p>'+(v.visitOpened?(visit?'<p><b>'+esc(visit.name)+' 正在前往晨露果园</b> · 剩余 '+visit.steps+' 格 · 尚未成交 #'+visit.eventId+'</p><button data-market-npc="'+esc(visit.id)+'">查看在途居民</button>':v.today?"<small>今日已实际成交，明日再等待符合条件的自主行程。</small>":"<small>等待满足条件的实际自主行程。</small>"):'<div class="actions"><button data-resident-fruit-go '+(locked||v.near?"disabled":"")+'>前往晨露果园简食摊</button><button class="primary" data-fruit-visit-open '+(locked||!v.near?"disabled":"")+'>开放自主果园觅食</button></div>')+'</div>':"";
 return '<section class="quest story-card" id="residentFruitPanel" aria-label="居民果园星莓简食"><div class="row"><h3>🫐 居民果园星莓简食</h3><span class="pill">'+(v.today?"✓ 今日实际成交":v.opened?"等待饥饿居民实地到访":"尚未开放")+'</span></div>'+orchardInitiativeHTML(w)+'<p>青禾完成今日果园工作、仍实际在工位且库存有余时，真正到果园闲暇的饥饿居民可用自己的'+v.price+'星币买1份星莓，当场吃掉，恢复'+v.gain+'饱腹。至少保留'+v.reserve+'份星莓给面包坊，不增加凭空食物。</p><p>实际果园库存 <b>'+v.stock+'</b> 份 · 仅居民资金，不扣旅人钱包。</p>'+(!v.opened?'<div class="actions"><button data-resident-fruit-go '+(locked||v.near?"disabled":"")+'>前往晨露果园简食摊</button><button class="primary" data-resident-fruit-open '+(locked||!v.near?"disabled":"")+'>开放居民星莓简食</button></div>':"")+expansion+'<details '+(v.today?"open":"")+'><summary>最近7日实际成交 · '+v.history.length+'笔</summary>'+rows+'</details><small>全镇每日最多1份，与原面包自主购买共用每居民每日次数。工作、休整、会面优先；只在开放时允许短途主动觅食，实际成交前不消耗库存或星币，不调用API。</small></section>';
}
function residentFruitProfileHTML(w,n){
 const history=residentFruitHistory(w).filter(r=>r.buyerId===n.id||n.id==="qing"),visit=residentFruitVisitView(w),pending=visit&&(visit.id===n.id||n.id==="qing");
 return history.length||pending?'<section class="profession-card" aria-label="果园星莓简食经历"><b>🫐 星莓简食实际交易</b>'+(pending?'<p class="tiny">'+esc(visit.name)+' 自主前往果园 · 剩余 '+visit.steps+' 格 · 尚未成交 #'+visit.eventId+'</p>':"")+history.map(r=>'<small>'+esc(dt(r.at))+' · '+(n.id==="qing"?"售出1份 "+esc(w.npcs.find(x=>x.id===r.buyerId)?.name||"居民")+" 支付2星币":"向青禾支付2星币，饱腹 "+r.satietyBefore+" → "+r.satietyAfter)+' · #'+r.eventId+(r.visitId?' · 觅食 #'+r.visitId+' → 抵达 #'+r.arrivalId:'')+'</small>').join("")+'</section>':"";
}

function orchardRetailHTML(w){
 const v=orchardRetailView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="quest story-card" aria-label="青禾果园直售"><div class="row"><h3>🫐 青禾 · 果园星莓直售</h3><span class="pill">'+(v.reason?"暂不可购买":"实际可出售")+'</span></div><p>青禾完成今日实际果园工作、在晨露果园且有剩余星莓时，旅人可以购买1份。支付4游戏星币直接进入青禾钱包，实际库存减1，至少保留2份用于面包坊供货。</p><p>果园居民库存 '+v.stock+' 份 · 预留 '+v.reserve+' 份 · 你的背包 '+v.held+'/20。</p><p class="tiny">'+esc(v.reason||(!v.near?"请走到果园3个可通行格内。":v.eligible?"已到果园，可以购买。":"星币不足或背包已满。"))+'</p><div class="actions"><button data-orchard-retail-go '+(locked||v.near?"disabled":"")+'>前往晨露果园直售点</button><button data-market-npc="qing">查看青禾实况</button><button class="primary" data-orchard-retail '+(locked||!v.eligible?"disabled":"")+'>向青禾购买星莓 ×1 · 4星币</button></div>'+(v.record?'<p class="tiny">最近实际成交 #'+v.record.eventId+' · '+esc(dt(v.record.at))+'</p>':"")+(v.personal?'<p class="tiny">你的私人购买凭证 #'+v.personal.eventId+'</p>':"")+'<p class="tiny">每镇每游戏日最多出售1份，柜台没有凭空生成商品。无额外好感或API调用。</p></section>';
}
function bakeryLabHTML(w,atBakery=false){
 const v=bakeryLabView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="profession-card" aria-label="居民面包坊共同研方"><div class="row"><b>🍞 居民面包坊共同研方</b><span class="pill">'+(v.active?"正在研方":v.opened?v.history.length+" 次亲历":"尚未开放")+'</span></div><small>开放后，雨雪日11:00若蜜芽已完成真实烘焙工作、蓝团正在面包坊研究食谱且两人自然同场，可开始共同研方。实际停驻半小时、蓝团原有职业进度增加才收录；工作、休整、会话优先，无额外面包或工资。</small>'+(v.active?'<p class="meal-note">现场 · 蜜芽与蓝团 · '+esc(dt(v.active.startedAt))+' · #'+v.active.startId+' （尚未完成）</p>':"")+v.history.map(r=>'<div class="row"><small>✓ '+esc(dt(r.at))+' · 实际共同研方30分钟 · #'+r.eventId+'<br>烘焙 #'+r.workId+' · 蓝团进度 '+r.lanBefore+'→'+r.lanAfter+' 分钟</small></div>').join("")+(!v.history.length?'<small>暂无实际完成记录。</small>':"")+'<div class="actions">'+(!atBakery?'<button data-bakery-lab-place>查看蜜糖面包坊</button>':"")+(!v.opened?'<button class="primary" data-bakery-lab-open '+(locked||!v.near?"disabled":"")+'>开放居民研方台</button>':"")+'</div><small>可向蜜芽或蓝团问「共同研方」。</small></section>';
}
function bakeryRetailHTML(w){
 const v=bakeryRetailView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="quest story-card" aria-label="蜜芽实际面包直售"><div class="row"><h3>🍞 蜜芽 · 实际面包直售</h3><span class="pill">'+(v.reason?"暂不可购买":"实际可出售")+'</span></div><p>蜜芽完成当天烘焙工作后，若仍在面包坊工作且居民库存有余，你可用3星币直接向她买一份蜜果面包。价款进入蜜芽的钱包，居民库存真正减1；普通常驻商店不消耗这份库存。</p><p>居民面包库存 '+v.stock+' 份 · 至少预留 '+v.reserve+' 份（基础 '+v.baseReserve+(v.shopperReserve?' + 在途采购 '+v.shopperReserve:'')+'） · 富余 '+v.surplus+' 份 · 你的背包 '+v.held+'/20。</p><p class="tiny">'+esc(v.reason||(!v.near?"请走到蜜糖面包坊3个可通行格内。":v.eligible?"已到面包坊，可以支持蜜芽。":"星币不足或背包已满。"))+'</p><div class="actions"><button data-bakery-retail-go '+(locked||v.near?"disabled":"")+'>前往面包直售点</button><button data-market-npc="mi">查看蜜芽实况</button><button class="primary" data-bakery-retail '+(locked||!v.eligible?"disabled":"")+'>向蜜芽购买实际面包 ×1 · 3星币</button><button data-economy="buy" '+(locked||!v.near||v.held>=ITEMS.honeyBread.max||w.player.coins<v.price?'disabled':'')+'>常驻商店购买面包 ×1 · 3星币</button></div>'+(v.record?'<p class="tiny">最近实际成交 #'+v.record.eventId+' · '+esc(dt(v.record.at))+'</p>':"")+(v.personal?'<p class="tiny">你的私人购买凭证 #'+esc(v.personal.eventId)+'</p>':"")+'<small>每镇每游戏日最多1份；基础6份保留给居民用餐、公益餐与后续咖啡馆代运，正有居民采购时额外预留1份。富余不表示整个数量都可买。直接购买暂未开放时，常驻商店仍以原价3星币出售，不扣居民库存。无额外奖励、好感或API消耗。</small></section>';
}
function bakerySurplusHTML(w){
 const v=bakerySurplusView(w),r=v.record,locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="quest story-card" id="bakerySurplus" aria-label="富余原料订单"><div class="row"><h3>🍞 富余原料订单</h3><span class="pill">'+(v.opened?"已开放":"待开放")+'</span></div><p>面包库存不足时，青禾实际送货、果园至少有8份星莓、双方钱包充足，蜜芽可用自己的4星币收购4份原料，给果园保留至少4份。第二次烘焙必须再实际工作半小时，不多领工资。</p><p>面包 '+v.bread+' 份 · 面包坊原料 '+v.ingredients+' 份 · 果园星莓 '+v.orchard+' 份</p>'+(!v.opened?'<div class="actions"><button class="primary" data-bakery-surplus-open '+(locked||!v.near?"disabled":"")+'>免费开放富余原料订单</button></div><small>请到面包坊3个合法通行格内；不会消耗你的物品或星币。</small>':r?'<div class="market-audit '+(r.batchId?"balanced":"")+'"><b>'+(r.batchId?"✓ 已额外烘焙2份面包":r.day===v.day?"已真实收购 · 等待额外烘焙":"已真实收购 · 当天未额外烘焙，原料留在库存")+'</b><small>'+esc(dt(r.at))+' · 供货 #'+r.supplyId+(r.batchId?' · 烘焙 #'+r.batchId:'')+'</small></div>':'<small>等待下一次实际送货与缺货条件，不预先发放库存。</small>')+'</section>';
}
function bakeryDonationHTML(w){
 const v=bakeryDonationView(w),r=v.record,locked=busy||playerTraveling()||heldKeys.size>0;
 const need=!v.purchaseReason,paid=r?.mode==="purchase",personal=v.personal;
 return '<section class="quest story-card" id="bakeryDonation" aria-label="面包坊实际原料委托"><div class="row"><h3>🫐 蜜芽原料委托</h3><span class="pill">'+(need?"正在收购":r&&!r.batchEventId?"已入库 · 待烘焙":v.reason?"暂不需要":"可自愿援助")+'</span></div><p>居民星莓 '+v.stock+' / '+NPC_BERRY_CAP+' · 你的背包 '+v.held+' / '+v.quantity+'</p>'+(personal?.mode==="purchase"?'<p class="tiny">✓ 你的收购凭证 · +'+esc(personal.price)+' 星币</p>':"")+'<p>蜜芽缺料时，从自己的钱包支付 '+v.purchasePrice+' 星币收购星莓 ×'+v.quantity+'。也可以无偿捐赠，全镇每日共一批。</p><p class="tiny">'+esc(v.purchaseReason||(!v.near?"请到蜜糖面包坊3个可通行格内。":v.held<v.quantity?"背包缺少星莓。":"原料缺货，蜜芽正在工作且有足够预算。"))+'</p><div class="actions">'+(!v.near?'<button data-bakery-donation-go '+(locked?"disabled":"")+'>前往蜜糖面包坊</button>':"")+(need?'<button class="primary" data-bakery-purchase data-bakery-day="'+v.day+'" '+(locked||!v.purchaseEligible?"disabled":"")+'>交付星莓 ×'+v.quantity+' · +'+v.purchasePrice+'星币</button>':"")+'<button data-bakery-donate '+(locked||!v.eligible?"disabled":"")+'>无偿捐赠 ×'+v.quantity+'</button></div>'+(r?'<div class="market-audit '+(r.batchEventId?"balanced":"")+'"><b>'+(r.batchEventId?"✓ 已实际制成居民面包 ×2":"已入库 · 尚未烘焙")+'</b><small>匿名'+(paid?"收购 · 支付 "+r.price+" 星币":"援助")+' #'+r.eventId+' · '+esc(dt(r.at))+(r.batchEventId?' · 实际制作 #'+r.batchEventId+' · '+esc(dt(r.usedAt)):'')+'</small></div>':'')+(personal?'<p class="tiny">你的私人'+(personal.mode==="purchase"?"收购凭证 · +"+esc(personal.price)+" 星币":"捐赠凭证")+' #'+esc(personal.eventId)+' · '+esc(dt(personal.at))+'</p>':'')+'<p class="tiny">原料实际入库后须等待蜜芽工作制成面包；不额外发放好感、奖励或API调用。</p></section>';
}
function cafeFeedbackHTML(w){
 const v=cafeFeedbackView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 return '<section class="profession-card" aria-label="面包代售反馈簿"><div class="row"><b>🍞 面包代售反馈簿</b><span class="pill">'+v.rows.length+'/4 留存</span></div><p class="tiny">开放后，蓝团与蜜芽自然会合时，可交流真实送达咖啡馆且已售出食用的蜜果面包。蓝团听取售出结果，不假称亲眼目击；不强制改日程或重复记账。</p><div class="actions"><button data-cafe-feedback-go '+(locked||!v.path?.length?"disabled":"")+'>前往咖啡馆反馈簿</button>'+(!v.opened?'<button class="primary" data-cafe-feedback-open '+(locked||!v.near?"disabled":"")+'>开放面包代售反馈簿</button>':"")+'</div>'+(v.rows.length?v.rows.map(r=>'<div class="diary-fact"><b>'+esc(w.npcs.find(n=>n.id===r.buyerId)?.name)+'实际购买用餐 · 蓝团与蜜芽反馈</b><small>'+esc(dt(r.at))+' · 会话 #'+r.eventId+' · 实际送达 #'+r.deliveryId+' · 实际售出 #'+r.saleId+'</small></div>').join(""):'<small>'+(v.opened?"等待实际销售后自然会合":"尚未开放反馈簿")+'</small>')+'<small>可向蓝团或蜜芽询问「代售反馈」。没有额外星币、物品、好感或API消耗。</small></section>';
}
function cafePantryHTML(w){
 const v=cafePantryView(w),r=v.record,locked=busy||playerTraveling()||heldKeys.size>0,n=r?.npcId&&w.npcs.find(n=>n.id===r.npcId);
 const options=v.entries.map(e=>'<button class="primary" data-pantry-donate="'+e.id+'" '+(locked||!e.eligible?"disabled":"")+'>'+(e.id==="honeyBread"?"存放爱心面包":"存放"+ITEMS[e.id].name)+' ×1 · 背包 '+e.held+'</button>').join("");
 return '<section class="quest story-card" aria-label="咖啡馆爱心餐架"><div class="row"><h3>🍞 咖啡馆爱心餐架</h3><span class="pill">'+v.stock+'/1 份待取用</span></div><p>在云朵咖啡馆存放一份自己购买或制作的餐食。居民饥饿时实际抵达咖啡馆、停下休闲即可自主免费取用；附近空闲且饥饿的居民也可能主动步行找爱心餐，不必守在旁边。各款餐食按真实营养值恢复饱腹。</p><p>'+esc(v.reason||(!v.near?"请先前往云朵咖啡馆3个可通行格内。":v.entries.some(e=>e.held)?"选择一份已有餐食。":"背包暂无可捐赠餐食。"))+'</p><div class="actions"><button data-pantry-go '+(locked||v.near?"disabled":"")+'>前往云朵咖啡馆</button>'+options+'</div>'+(r?'<div class="market-audit '+(r.mealEventId?"balanced":"")+'"><b>'+(r.mealEventId?"✓ "+esc(n?.name||"居民")+" 已自主取用":"已存放 · 尚未有人取用")+' · '+esc(ITEMS[r.itemId].name)+'</b><small>匿名补充 #'+r.eventId+' · '+esc(dt(r.at))+(r.mealEventId?(r.visitEventId?' · 主动抵达 #'+r.visitEventId:'')+' · 实际用餐 #'+r.mealEventId+' · '+esc(dt(r.mealAt)):'')+'</small></div>':'')+(v.personal?'<p class="tiny">你的最近私人捐赠凭证 #'+esc(v.personal.eventId)+(v.personal.itemId&&Object.hasOwn(ITEMS,v.personal.itemId)?' · '+esc(ITEMS[v.personal.itemId].name):'')+'</p>':'')+'<p class="tiny">每镇每日最多补充一次，餐架未取用不再补充；与面对面旅人餐食共用居民每日援助上限，无额外好感、币或模型调用。代售库存和收入独立。</p></section>';
}
function marketOrderHTML(w){
 const v=marketOrderView(w),item=ITEMS[v.item],recipe=RECIPES[v.item],locked=busy||playerTraveling(),ingredients=Object.entries(recipe.inputs).map(([id,num])=>ITEMS[id].name+" ×"+num).join(" + ");
 return '<section class="quest story-card" aria-label="每日料理订单"><span class="eyebrow">个人订单 · 第'+(v.day+1)+'天 · 背包及钱包独立</span><div class="row"><h3>🧾 晨曦集市 · 每日料理订单</h3><span class="pill">'+(v.receipt?"✓ 今日已完成":"待交付")+'</span></div><div class="inventory-item"><span class="item-icon">'+item.icon+'</span><div><b>'+item.name+' ×1</b><p>'+esc(ingredients)+' · '+esc(recipe.station)+'制作 · 背包 '+v.held+'</p></div><strong>+'+v.price+' 星币</strong></div><p class="tiny">每日轮换一种实际制作的料理，明日收购：'+ITEMS[v.tomorrow.item].name+'（'+v.tomorrow.price+' 星币）。每位旅人每天至多交付一次，不占用居民钱包或共享库存。</p><div class="actions"><button data-market-order-recipe="'+v.item+'">查看今日配方</button><button data-market-order-go '+(locked||v.near?"disabled":"")+'>前往晨曦集市</button><button class="primary" data-market-order="'+v.item+'" data-order-day="'+v.day+'" '+(locked||!v.eligible?"disabled":"")+'>交付'+item.name+' · +'+v.price+' 星币</button></div>'+(v.receipt?'<p>✓ 已交付 · '+esc(dt(v.receipt.at))+' · #'+v.receipt.eventId+'</p>':'<p class="tiny">'+(!v.held?"背包暂无成品，请先完成配方。":!v.near?"到集市3个可通行格内才能交付。":"已在集市附近，确认交付实际成品。")+'</p>')+(v.history.length?'<details><summary>近7笔个人订单凭证 · '+v.history.length+' 笔</summary>'+v.history.map(r=>'<div class="event"><span class="stamp">'+esc(dt(r.at))+' · #'+r.eventId+'</span>'+ITEMS[r.item].name+' ×1 · +'+r.price+' 星币</div>').join("")+'</details>':"")+'</section>';
}
function marketOverviewHTML(w){
 const bread=npcBreadStockBreakdown(w),pantry=cafePantryView(w),view=npcLedgerView(w),idx=Math.min(marketOffset,Math.max(0,view.days.length-1)),d=view.days[idx],s=d?.stats;marketOffset=idx;
 const stat=(label,value,unit)=>'<div class="market-stat"><span>'+label+'</span><strong>'+value+' <small>'+unit+'</small></strong></div>';
 const label=d?(d.day===view.currentDay?"今日":"第 "+(d.day+1)+" 天"):"尚未开始统计";
 const history=d?'<div class="row market-day"><button data-market-shift="1" '+(idx+1>=view.days.length?"disabled":"")+'>前一天</button><b>'+label+'</b><button data-market-shift="-1" '+(!idx?"disabled":"")+'>后一天</button></div><p class="tiny">'+(d.partial?"部分时段：从 "+esc(dt(d.from))+" 起记录，未补写旧数据。":"从该日零时开始记录。")+'</p><div class="market-grid">'+stat("职业补贴","+"+s.wages,"星币")+stat("居民交易",s.saleCount+s.supplyCount+s.berriesEaten,"笔")+stat("面包制作","+"+s.breadBaked,"份")+stat("面包食用","−"+s.breadEaten,"份")+'</div><div class="market-flow"><h3>🫐 果园 → 面包坊 → 居民</h3><div class="market-flow-step"><b>青禾采收</b><strong>+'+s.berriesHarvested+' 星莓</strong></div><div class="market-flow-step"><b>居民果园简食</b><strong>−'+s.berriesEaten+' 星莓 · 内部转移 '+s.fruitSnackRevenue+' 星币</strong></div><div class="market-flow-step"><b>实际直售给旅人</b><strong>−'+s.berriesRetailSold+' 星莓 · +'+s.orchardRetailRevenue+' 星币</strong></div><div class="market-flow-step"><b>旅人原料援助</b><strong>+'+s.berriesDonated+' 星莓</strong></div><div class="market-flow-step"><b>向旅人实际收购</b><strong>+'+s.berriesProcured+' 星莓 · −'+s.bakeryProcurementPaid+' 星币</strong></div><div class="market-flow-step"><b>向旅人收购暖汤</b><strong>'+s.travelerMealPurchases+' 份 · −'+s.travelerMealPaid+' 星币</strong></div><div class="market-flow-step"><b>供货转移</b><strong>'+s.berriesDelivered+' 星莓 · '+s.supplyPaid+' 星币</strong></div><div class="market-flow-step"><b>蜜芽烘焙</b><strong>−'+s.berriesUsed+' 星莓 · +'+s.breadBaked+' 面包</strong></div><div class="market-flow-step"><b>实际面包直售给旅人</b><strong>−'+s.breadRetailSold+' 面包 · +'+s.bakeryRetailRevenue+' 星币</strong></div><div class="market-flow-step"><b>爱心餐架补充 / 取用</b><strong>+'+(s.breadDonated+s.pantryCookedDonated)+' / −'+s.pantryMealCount+' 份</strong></div><div class="market-flow-step"><b>居民食用</b><strong>−'+s.breadEaten+' 面包 · '+s.breadRevenue+' 星币</strong></div><div class="market-flow-step"><b>面包师自用 / 公益餐</b><strong>'+s.selfMealCount+' / '+s.communityMealCount+' 份 · 无收入</strong></div><div class="market-flow-step"><b>咖啡馆送达 / 售出</b><strong>'+s.cafeDeliveryCount+' / '+s.cafeSaleCount+' 份</strong></div></div><div class="market-audit '+(d.balanced?"balanced":"")+'"><b>'+(d.balanced?"✓ 账目吻合":"账目待核实")+'</b><small>钱包期初 '+d.start.coins+' + 职业补贴 '+s.wages+' + 旅人购买 '+(s.orchardRetailRevenue+s.bakeryRetailRevenue)+' − 原料收购 '+s.bakeryProcurementPaid+' − 暖汤收购 '+s.travelerMealPaid+' = 当前/期末 '+d.end.coins+'；内部交易只转移资金。</small><small>原料与面包库存按实际产出、旅人援助、直售及食用核对。</small></div><h3>实际记账事件 · 最近 '+d.records.length+' 笔</h3>'+(d.records.length?d.records.slice().reverse().map(e=>'<div class="event"><span class="stamp">'+esc(dt(e.at))+' · #'+e.id+'</span>'+esc(e.text)+'</div>').join(""):'<p class="tiny">该时段尚无生产或交易记录。</p>'):'<div class="empty">新版首次实际推进后开始记账；已有钱包和库存仍显示在上方。</div>';
 const people=w.npcs.map(n=>'<button data-market-npc="'+esc(n.id)+'" class="market-wallet"><span>'+esc(n.name)+' · '+esc(n.role)+'</span><b>'+residentMarketView(n).coins+' 星币</b></button>').join("");
 return '<div class="market-overview"><span class="eyebrow">居民专用 · '+(worldMode==="public"?"公共小镇":"个人小镇")+'</span><h3>小镇经济总览</h3><p>当前存量 · 不包含任何旅人的钱包或背包</p><div class="market-grid">'+stat("居民钱包总额",view.now.coins,"星币")+stat("星莓原料存量",view.now.berries,"份")+stat("面包总库存",view.now.bread,"份")+'</div><p class="tiny" aria-label="实际面包库存明细">面包坊 '+bread.bakery+' · 蓝团在途 '+bread.cafeTransit+' · 咖啡馆代售 '+bread.cafeShelf+' · 咖啡馆爱心 '+bread.cafeCharity+'<br>夕市爱心餐架 '+bread.postalCharityShelf+' · 小邮爱心代运 '+bread.postalCharityHeld+' · 小邮商业代售 '+bread.postalCommercialHeld+'<br>上述合计 '+bread.total+' 份 · 爱心熟食另计 '+pantry.cookedStock+' 份</p></div>'+bakeryDonationHTML(w)+cafePantryHTML(w)+cafeFeedbackHTML(w)+communitySoupHTML(w)+history+'<h3>居民钱包</h3><div class="market-people">'+people+'</div><p class="tiny">账本保留最近7个游戏日，最近12笔实际事件；统计为完整记录期内累计，不依赖近期日志。</p>';
}
function updateMealNeedsHUD(){
 const count=(W?.npcs||[]).filter(n=>residentHungry(n)&&!shareMealView(W,n).served).length;
 const social=(W?.npcs||[]).filter(n=>residentSocialNeed(n)&&!travelerCompanyView(W,n).served).length;
 $("needsOpen").textContent="居民需求 · "+(count+social);
 $("needsOpen").setAttribute("aria-label","居民需求 · 餐食 "+count+" 位 · 陪伴 "+social+" 位");updateNeedMapLegend();
}
function renderMealNeeds(){
 const view=mealNeedsBoard(W),locked=busy||playerTraveling()||heldKeys.size>0;
 const title='<div class="meal-head"><h3>🍞 居民餐食需求</h3><p>当前世界：'+ (worldMode==="public"?"共享小镇":"个人小镇")+' · '+esc(dt(W.minute))+'</p><p>饥饿 '+view.residents.length+' 位 · 尚未收到今日旅人餐食 '+view.unserved+' 位<br>你的餐食：'+view.food.map(f=>ITEMS[f.id].name+' ×'+f.held).join(' · ')+'<br>位置与库存满足 '+view.eligible+' 位</p><p>基于实际饱腹值 ≤45。居民会自己寻找食物；援助自愿，不是强制任务，也不会自动消耗金币、餐食或AI额度。前往按钮按最新坐标规划，抵达后再次点击即可互动。</p><button id="needsBag">查看背包与制作餐食</button></div>';
 const rows=view.residents.map(r=>{
  const n=W.npcs.find(a=>a.id===r.id),state=r.served?"今日已收到旅人餐食":!r.stationary?"正在移动，停下后才能分享":!r.held?"需要餐食，背包暂无":r.eligible?"已在附近，可选择一份餐食":"靠近后可分享";
  const range=r.steps===null?"暂不可达":r.steps===0?"已在3格内":r.steps+"格路线至互动范围";
  return '<article data-need-food="'+esc(r.id)+'" class="meal-card '+(r.satiety<=15&&!r.served?"urgent":"")+'"><div class="row"><b>'+esc(r.name)+' · '+esc(r.role)+'</b><span class="pill">'+(r.served?"已受助":r.satiety<=15?"很饿":"饥饿")+'</span></div><div class="meter">饱腹<div class="bar" role="progressbar" aria-label="'+esc(r.name)+' 饱腹" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+r.satiety+'"><i style="width:'+r.satiety+'%"></i></div>'+r.satiety+'/100</div><small>'+esc(npcLocation(n))+' · '+range+'</small><small class="meal-note">'+state+'</small><button data-meal-go="'+esc(r.id)+'" '+(locked||r.steps===null?"disabled":"")+'>'+(r.steps===0?(r.eligible?"打开分享餐食":"餐食 · 快捷交谈"):"前往 "+esc(r.name)+" · 餐食")+'</button></article>';
 }).join("");
 const social=companyNeedsBoard(W);
 const socialRows=social.residents.map(r=>{
  const n=W.npcs.find(a=>a.id===r.id),status=r.served?"今日已收到旅人陪伴":!r.available?"正在移动、休息或交谈，请稍后再来":r.eligible?"在附近，可免费问候":"靠近后可问候",range=r.steps===null?"暂不可达":r.steps===0?"已在3格内":r.steps+"格路线至互动范围";
  return '<article data-need-company="'+esc(r.id)+'" class="meal-card '+(r.level<=15&&!r.served?"urgent":"")+'"><div class="row"><b>'+esc(r.name)+' · '+esc(r.role)+'</b><span class="pill">'+(r.served?"已受助":"想交流")+'</span></div><div class="meter">社交<div class="bar" role="progressbar" aria-label="'+esc(r.name)+' 社交满足" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+r.level+'"><i style="width:'+r.level+'%"></i></div>'+r.level+'/100</div><small>'+esc(npcLocation(n))+' · '+range+'</small><small class="meal-note">'+status+'</small><button data-company-go="'+esc(r.id)+'" '+(locked||r.steps===null?"disabled":"")+'>'+(r.steps===0?(r.eligible?"打开陪伴问候":"陪伴 · 快捷交谈"):"前往 "+esc(r.name)+" · 陪伴")+'</button></article>';
 }).join("");
 const meals=W.npcs.flatMap(n=>{const m=residentMealVisual(W,n);return m?[{...m,name:n.name}]:[]});
 const liveMeals='<section class="meal-head" aria-label="居民刚刚实际用餐"><h3>🍲 刚刚实际用餐</h3>'+(meals.length?meals.map(m=>'<div class="diary-fact"><div class="row"><b>'+m.icon+' '+esc(m.name)+' · '+esc(m.label)+'</b><span class="pill">饱腹 +'+m.gain+'</span></div><small>'+esc(sites[m.placeId].name)+' · '+esc(dt(m.at))+' · #'+m.eventId+'</small><button data-meal-observe="'+esc(m.npcId)+'">观察 '+esc(m.name)+'</button></div>').join(""):'<p>当前生活节拍暂无已核实的自主用餐。</p>')+'<small>实际用餐后显示一节拍；观察不移动旅人、不会重复用餐。</small></section>';
 const host=$("content"),html=liveMeals+portableRationHTML(W)+harborBreakHTML(W)+title+'<div class="meal-grid">'+(rows||'<div class="empty">现在没有饥饿居民，大家暂时不需要餐食援助。</div>')+'</div><div class="meal-head" style="margin-top:14px"><h3>💬 居民陪伴需求</h3><p>社交满足 ≤35 · '+social.unserved+' 位今日尚未受助。靠近后明确选择一次免费、固定规则的双向问候，恢复25点社交满足；不打断正在进行的居民会话，不增加金币或好感。</p></div><div class="meal-grid">'+(socialRows||'<div class="empty">目前没有低社交满足的居民。</div>')+'</div>';
 if(host.innerHTML!==html)host.innerHTML=html;bindPortableRation(host);bindHarborBreak(host);
 $("needsBag").onclick=()=>setTab("bag");host.querySelectorAll("[data-meal-observe]").forEach(b=>b.onclick=()=>{const n=W?.npcs.find(n=>n.id===b.dataset.mealObserve);if(residentMealVisual(W,n))observeResident(n.id);else renderPanel()});
 host.querySelectorAll("[data-meal-go],[data-company-go]").forEach(b=>b.onclick=()=>{
  if(!W||busy||playerTraveling()||heldKeys.size)return;
  const r=(b.dataset.companyGo?companyNeedsBoard(W):mealNeedsBoard(W)).residents.find(a=>a.id===(b.dataset.companyGo||b.dataset.mealGo));
  if(!r||r.steps===null){show("居民状态已更新，请重新查看需求。");renderPanel();return}
  setView("follow");
  if(r.steps===0){openQuickResident(r.id);return}
  act("move",r.approach);
 });
}
// The board is a personal activity, not a claim of paid model reasoning.
function fishTourQuestLink(w){
 const v=fishTourView(w);
 return '<section class="quest story-card" aria-label="三水钓鱼巡礼任务入口"><div class="row"><h3>🎣 三水钓鱼巡礼</h3><span class="pill">'+(v.status==="complete"?"✓ 三水钓手":v.status==="available"?"待接取":v.status==="ready"?"待回访":v.count+"/3")+'</span></div><p>接取后完成三个不同水域的指定真实鱼获，再回访汐舟。</p><button data-collection-tab="fish">查看三水巡礼</button></section>';
}
function fishTourHTML(w){
 const v=fishTourView(w),locked=busy||playerTraveling()||heldKeys.size>0,labels={available:"尚未接取",active:v.count+"/3 处实际鱼获",ready:"待回访汐舟",complete:"🏅 三水钓手"};
 const rows=v.entries.map(r=>'<div class="diary-fact"><div class="row"><b>'+esc(FISHING[r.spot].name)+' · '+ITEMS[r.item].icon+' '+ITEMS[r.item].name+'</b><span class="pill">'+(r.record?"✓ 已收录":r.available?"可抛竿":"等涨潮")+'</span></div>'+(r.record?'<small>实际抛竿 #'+r.record.castId+' · 收竿 #'+r.record.eventId+' · '+esc(dt(r.record.at))+'</small>':'<small>'+(r.spot==="reedbank"?"当前"+(v.tide.low?"退潮":"涨潮")+" · 今日退潮 "+esc(v.tide.today)+" · ":"")+ (r.distance===null?"暂无合法路线":r.distance?"步行 "+r.distance+" 格":"已在钓点附近")+'</small><button data-fish-go="'+r.spot+'" '+(locked||r.distance===0||r.distance===null?"disabled":"")+' aria-label="巡礼前往'+esc(FISHING[r.spot].name)+'">前往钓点</button>')+'</div>').join("");
 return '<section class="quest story-card" aria-label="汐舟的三水钓鱼巡礼"><div class="row"><h3>🎣 汐舟的三水钓鱼巡礼</h3><span class="pill">'+labels[v.status]+'</span></div><p>接取后，新抛竿并实地收获池塘的星池银鱼、码头的月湾鲈鱼、涨潮芦苇滩的月湾鲈鱼各一条。鱼类、地点都必须匹配；购买、互助篮、旧鱼线或同地点重复鱼获不计入。鱼获归自己，可自由出售或料理。</p>'+rows+'<div class="actions">'+(v.status==="available"?'<button class="primary" data-fish-tour="accept" '+(locked||!v.available||!v.near?"disabled":"")+'>接取三水钓鱼巡礼</button>':v.status==="ready"?'<button class="primary" data-fish-tour="finish" '+(locked||!v.available||!v.near?"disabled":"")+'>完成三水钓鱼巡礼 · +10星币</button>':v.status==="complete"?'<span class="pill">已领取一次性奖励 · #'+v.complete.eventId+'</span>':'')+(v.status==="available"||v.status==="ready"?'<button data-fish-tour-go '+(locked||!v.approach?"disabled":"")+'>前往汐舟附近</button>':"")+(tab!=="fish"?'<button data-collection-tab="fish">打开钓鱼面板</button>':"")+'</div><small>'+esc(v.status==="complete"?"三水钓手纪念已完成 · 好感 +"+v.complete.gain:v.status==="active"?"沿合法道路到对应钓点3格内抛竿和收竿。":!v.available?"等汐舟实际工作或停下休闲。":!v.near?"先走到汐舟3个可通行格内。":"已靠近汐舟。")+'</small><p class="tiny">每位旅人每世界一次，完成奖励10星币和最多5好感，不消耗API。</p></section>';
}
function tideLessonHTML(w){
 const v=tideLessonView(w),locked=busy||playerTraveling()||heldKeys.size>0;
 const rows=["low","high"].map(id=>{const r=v.records.find(x=>x.phase===id);return '<div class="diary-fact"><b>'+TIDE_LESSON_LABELS[id]+'</b><p>'+(r?esc(TIDE_LESSON_REPLY[id])+' <small>'+esc(dt(r.at))+' · #'+r.eventId+'</small>':"待实际辨识")+'</p></div>'}).join("");
 return '<section class="quest story-card" aria-label="汐舟的潮汐实践课"><div class="row"><h3>🌊 汐舟的潮汐实践课</h3><span class="pill">'+(v.complete?"🏅 潮岸学徒":v.count+"/2 次")+'</span></div><p>汐舟：“出门看潮水前，先想想今天的退潮时间。涨潮和退潮各来答一次吧！”</p>'+rows+'<p><b>今日退潮 '+esc(v.tide.today)+'</b> · '+esc(dt(w.minute))+'</p>'+(v.complete?'<p>✓ 两种潮相已核实 · 好感 +'+v.complete.gain+' · #'+v.complete.eventId+'</p>'+coastFieldTripHTML(w,true):'<p>按当前潮位，芦苇滩哪项活动处于开放时段？（不考虑个人每日次数和背包）</p><div class="actions"><button data-tide-answer="shell" data-tide-phase="'+v.phase+'" data-tide-at="'+w.minute+'" '+(locked||!v.canAnswer?"disabled":"")+'>拾取潮音贝</button><button data-tide-answer="fish" data-tide-phase="'+v.phase+'" data-tide-at="'+w.minute+'" '+(locked||!v.canAnswer?"disabled":"")+'>抛竿钓月湾鲈鱼</button></div><div class="actions"><button data-tide-go '+(locked||!v.approach?"disabled":"")+'>前往汐舟附近</button></div><small>'+esc(v.reason||"已在汐舟附近，选一个答案。答错无惩罚。")+'</small>')+'<p class="tiny">只使用小镇模拟潮汐；同一潮相仅一次，实际码头工作或停下休闲时可参加。不改变日程、不发星币、不调用API。</p></section>';
}
function starLinkHTML(n){
 const v=starLinkView(W,n.id),r=v.record,locked=busy||playerTraveling()||heldKeys.size>0;
 const labels={playing:"轮到你落星",win:"你赢了！",loss:"居民获胜",draw:"平局"};
 const status=r?.status==="playing"&&v.reason?"暂时暂停：对手需在附近空闲":r?labels[r.status]:"邀请附近居民开始一局";
 const cells=r?r.cells.map((piece,i)=>'<button type="button" class="starlink-cell '+(piece||"empty")+(r.line.includes(i)?" winning":"")+'" data-starlink-cell="'+i+'" data-game="'+r.id+'" data-ply="'+r.moves.length+'" aria-label="第'+(Math.floor(i/3)+1)+'行第'+(i%3+1)+'列 '+(piece==="star"?"星":piece==="moon"?"月":"空格")+'" '+(locked||v.reason||piece||r.status!=="playing"?"disabled":"")+'>'+(piece==="star"?"✦":piece==="moon"?"☾":"·")+'</button>').join(""):"";
 const canStart=(!r||r.status!=="playing")&&!v.reason&&!locked;
 return '<section class="starlink-card" aria-label="星灯连线"><div class="row"><h3>✦ 星灯连线</h3><span class="pill">'+esc(status)+'</span></div><p class="tiny">你落星✦，居民落月☾。横、竖、斜连成三颗即赢。居民使用免费棋局规则，不调用大模型、不赌星币。</p>'+(r?'<p><b>对手：'+esc(r.name)+'</b> · '+r.moves.length+' / 9 步</p><div class="starlink-grid" role="group" aria-label="三乘三棋盘">'+cells+'</div>':'')+
  '<div class="actions">'+(r?.status==="playing"?'<button data-starlink-cancel="'+r.id+'" '+(locked?"disabled":"")+'>结束未完成对局</button>':'<button class="primary" data-starlink-start="'+esc(n.id)+'" '+(canStart?"":"disabled")+'>'+ (r?.npcId===n.id?"与"+esc(n.name)+"再来一局":"邀请"+esc(n.name)+"下棋")+'</button>')+(r?.status==="playing"&&r.npcId!==n.id?'<button data-starlink-select="'+esc(r.npcId)+'">查看对手'+esc(r.name)+'</button>':'')+'</div>'+(v.reason?'<p class="tiny">'+esc(v.reason)+' 对局独立保存，靠近空闲对手即可继续。</p>':'')+(r?.completedId?'<small>完成凭证 #'+r.completedId+' · 仅自己可见</small>':'')+'</section>';
}
// The preview is local to one selected resident and world epoch. An async
// response for an old resident/world cannot repopulate the new panel.
let memoryInspectState=null;
function currentMemoryInspect(){
 if(!memoryInspectState||memoryInspectState.epoch!==worldEpoch||memoryInspectState.npc!==selected)memoryInspectState={epoch:worldEpoch,npc:selected,query:"",searched:"",pending:false,result:null,error:""};
 return memoryInspectState;
}
function memoryInspectHTML(){
 const s=currentMemoryInspect(),r=s.result,stale=r&&(r.revision!==rev||worldMode==="public"&&r.playerRevision!==playerRev);
 const scope=k=>k==="personal"?"本旅人私人记忆":k==="shared"?"共享居民记录":"个人小镇记录";
 const rows=r?.rows?.map((m,i)=>'<div class="event"><span class="stamp">候选 '+(i+1)+' · #'+m.eventId+' · '+esc(dt(m.at))+' · '+scope(m.scope)+'</span><span class="pill">'+(m.retained?"已保留记忆":"结构化事实")+' · '+esc(m.type)+'</span><div>'+esc(m.text)+'</div></div>').join("")||"";
 return '<section class="story-journal" id="memoryInspectPanel" aria-label="居民记忆检索预览"><div class="row"><h3>🔎 居民记忆检索预览</h3><span class="pill">只读 · 0 API</span></div><p>输入一个问题，预览真实大模型对话使用的相关证据选择。不会发送聊天、生成回答、写入记忆或消耗额度。</p><form id="memoryInspectForm"><label for="memoryInspectQuery" class="tiny">检索问题</label><div class="chatinput" style="padding:3px 0"><input id="memoryInspectQuery" maxlength="160" placeholder="例如：你今天去了哪里？" value="'+esc(s.query)+'" '+(s.pending?"disabled":"")+'><button type="submit" class="primary" '+(s.pending?"disabled":"")+'>'+(s.pending?"检索中…":"检索证据")+'</button></div></form>'+(s.error?'<p role="alert">'+esc(s.error)+'</p>':"")+(r?'<div class="row"><b>'+esc(r.kind)+' · '+r.count+' 条</b><span class="pill">'+esc(dt(r.minute))+'</span></div><p class="tiny">问题：'+esc(s.searched)+'</p>'+(stale?'<p class="tiny">小镇已推进或存档已变化；下方为上次检索快照，可重新检索。</p>':'')+(rows||'<p>没有找到可核实的候选证据。未保留不等于从未发生，不应编造回忆。</p>')+(r.count>r.rows.length?'<small>显示前 '+r.rows.length+' 条候选。</small>':""):"")+'<small>候选并非模型最终回答。仅检索当前小镇、选中居民和你自己的私人记录。</small></section>';
}
async function submitMemoryInspect(){
 if(!W||tab!=="memory")return;const s=currentMemoryInspect(),q=s.query.trim();if(s.pending)return;
 if(!q){s.error="请输入要检索的问题。";renderPanel();return}
 const payload={world:worldMode,npc:selected,query:q};s.pending=true;s.error="";s.result=null;s.searched=q;renderPanel();
 try{const response=await fetch("/api/memory-inspect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),signal:AbortSignal.timeout(10000)}),j=await response.json();
  if(!response.ok)throw Error(j.error||"检索失败，请重试。");if(j.world!==payload.world||j.npc!==payload.npc||!Number.isSafeInteger(j.minute)||!Array.isArray(j.rows)||!Number.isSafeInteger(j.count))throw Error("检索响应无效。");
  if(memoryInspectState===s&&worldEpoch===s.epoch&&selected===s.npc)s.result=j;
 }catch(e){if(memoryInspectState===s&&worldEpoch===s.epoch&&selected===s.npc)s.error=e.message||"暂时无法检索。";}
 finally{if(memoryInspectState===s&&worldEpoch===s.epoch&&selected===s.npc){s.pending=false;if(tab==="memory")renderPanel()}}
}
function renderPanel(){if(!W||!residentPanelVisible())return;if(tab==="needs"){renderMealNeeds();return;}if(tab==="players"){renderPlayerPanel();return;}if(tab==="relations"){renderRelationsPanel();return;}if(tab==="journal"){renderLifeJournal();return;}let n=W.npcs.find(n=>n.id===selected);const listScroll=document.querySelector(".npc-list")?.scrollTop||0,contentScroll=$("content").scrollTop;let html="";
if(tab==="people"){
html='<div class="profession-overview">今日职业活动 <button data-collection-tab="schedule">查看日程</button><b>'+W.npcs.filter(a=>professionView(W,a).complete).length+' / '+W.npcs.length+' 位居民已完成</b></div><div class="npc-list">'+W.npcs.map(a=>'<button class="resident '+(a.id===selected?"is-selected":"")+'" data-npc="'+esc(a.id)+'"><div class="portrait"><canvas width="56" height="56" data-portrait="'+esc(a.id)+'"></canvas></div><div><b>'+esc(a.name)+' · '+esc(a.role)+'</b><span class="small">'+esc(actionNames[a.action]||a.action)+(/(?:雨天|雪天) ·/.test(a.goal||"")?' · 天气调整':'')+(a.recovery?' · 休整':'')+(professionView(W,a).complete?' · ✓ 职业活动':'')+(moodMeter(a.mood)<35?' · 心情低落':'')+'</span></div><span class="loc">'+esc(npcLocation(a))+'</span></button>').join("")+'</div>';
html+='<div class="profile"><div class="row"><h3>'+esc(n.name)+'</h3><span class="pill">'+(isNear(n)?"附近 · 可交谈":"距离较远")+'</span></div><p>'+esc(n.personality)+'</p>'+residentLampSpectatorHTML(W,n)+residentFruitProfileHTML(W,n)+residentBenchProfileHTML(W,n)+residentStreetCareHTML(W,n)+starLinkHTML(n)+parkSeasonHeardHTML(W,n)+starShareHeardHTML(W,n)+(n.id==="hui"?flowerStandStudyHTML(W):"")+(["mi","lan"].includes(n.id)?bakeryLabHTML(W):"")+(n.id==="xi"?fishTourHTML(W)+tideLessonHTML(W)+harborSamplingHTML(W)+parkSeasonHTML(W,n):"")+(n.id==="ye"?residentStarNotebookHTML(W):"")+(n.id==="qing"?orchardWeatherHTML(W):"")+ residentMoodHTML(W,n)+'<div class="meter">体力<div class="bar"><i style="width:'+n.energy+'%"></i></div>'+n.energy+'</div>'+(n.recovery?'<div class="recovery-status"><b>☕ 自主休整</b><span>'+esc(sites[n.recovery.place]?.name||'休息点')+' · '+(n.destination?'正在前往':'正在恢复')+' · 体力 '+n.energy+'/60</span><small>实际抵达后恢复体力，达到 60 才继续原有生活。</small></div>':'')+'<p class="tiny">当前目标：'+esc(n.goal)+'<br>与你的好感度：'+(n.relationships.player||0)+' ｜ 记忆 '+n.memory.length+' 条</p>'+residentTodayHTML(W,n)+residentWalkDayCard(W,n)+nightRestCard(W,n)+residentNeedHTML(n)+(PORTABLE_RATION_RESIDENTS.includes(n.id)?portableRationHTML(W,n):"")+residentSocialHTML(n)+(HARBOR_BREAK_IDS.includes(n.id)?harborBreakHTML(W,n):"")+bulletinResidentProfile(W,n)+libraryBookClubHTML(W,n)+libraryNewsHTML(W,n)+aspirationHTML(W,n)+hobbyHTML(W,n)+forestResidentProfile(W,n)+valleyResidentProfile(W,n)+artistGalleryHTML(W,n)+workshopRepairHTML(W,n)+coastResidentProfile(W,n)+aquariumResidentProfile(W,n)+pantryResidentProfile(W,n)+fireflyResidentProfile(n)+residentFairProfile(n)+residentTrailProfile(W,n)+residentGardenProfile(n)+professionHTML(W,n)+(n.id==="cheng"?'<div class="actions"><button data-collection-tab="witness">橙璃的职业访学报告</button></div>':"")+(n.id==="ye"?'<div class="actions"><button data-collection-tab="nature">夜铃的四季星图</button></div>':"")+(n.id==="post"?postalLiveHTML(W)+postalReviewHTML(W)+'<div class="actions"><button data-open-postal-bulletin>查看小邮的星灯镇报</button></div>':"")+residentMarketHTML(W,n)+(n.id==="qing"?'<button data-collection-tab="market">查看青禾果园直售</button>':n.id==="mi"?'<button data-collection-tab="market">查看蜜芽实际面包直售</button>':"")+diaryHTML(n)+agendaHTML(W,n)+'<div class="actions"><button id="go">走到 '+esc(n.name)+' 身边</button><button data-observe-npc="'+esc(n.id)+'" aria-pressed="'+String(mapView==="resident"&&observedNPC===n.id)+'">'+(mapView==="resident"&&observedNPC===n.id?"结束观察":"观察居民")+'</button>';
if(W.quest.status==="available"&&n.id===W.quest.from)html+='<button class="primary" id="questAction" '+(!isNear(n)||playerTraveling()||busy?'disabled':'')+'>接受送书任务</button>';
if(W.quest.status==="accepted"&&n.id===W.quest.to)html+='<button class="primary" id="questAction" '+(!isNear(n)||playerTraveling()||busy?'disabled':'')+'>交付故事集</button>';
for(const [id,item] of Object.entries(ITEMS).filter(([id,item])=>item.gift&&(W.player.inventory?.[id]||0)>0)){
 const gain=Math.max(0,Math.min(giftPoints(n,id),100-(n.relationships.player||0)));
 html+='<button data-economy="gift" data-item="'+id+'" '+(!isNear(n)||playerTraveling()||busy||id==="moonBouquet"&&(mapRoute(W.player,n)?.length??Infinity)>3?"disabled":"")+' title="背包余 '+W.player.inventory[id]+' 份">赠送'+esc(item.name)+' · +'+gain+' 好感 · 余 '+W.player.inventory[id]+'</button>';
}
html+='</div>'+dailyResidentHTML(n)+storyResidentHTML(n)+residentFriendshipHTML(n)+friendshipMomentHTML(n)+ '<p class="gift-preference">'+Object.entries(ITEMS).filter(([id,item])=>item.favorites?.includes(n.id)).map(([id,item])=>"♥ "+esc(item.name)+" +"+giftPoints(n,id)+" 好感").join(" ｜ ")+(Object.values(ITEMS).some(item=>item.favorites?.includes(n.id))?"。 ":"")+(cropUnlocked(W,"windflower")?"风铃花可赠送（普通 +4、青禾 +8）。":"")+'</p></div><div class="chat"><div class="chatlog" id="chatlog">'+(n.chat.length?n.chat.map(m=>'<div class="bubble '+(m.from==="player"?"player":"")+'"><small>'+esc(m.from==="player"?"你":n.name+(m.source==="ai"?" · AI":" · 规则"))+'</small>'+esc(m.text)+chatEvidenceHTML(m)+'</div>').join(""):'<div class="empty">靠近居民后可以自由聊天（与居民的个人聊天仅自己可见）。'+(mode==="ai"?"普通对话使用真实大模型，事实问答免费。":"当前为免费生活模拟。")+'</div>')+'</div><form class="chatinput" id="chatForm"><input id="chatMessage" maxlength="400" placeholder="聊聊今天的生活..." value="'+esc(draft)+'" '+(!isNear(n)||busy?"disabled":"")+'><button class="primary" '+(!isNear(n)||busy?"disabled":"")+' type="submit">发送</button></form></div>';
}else if(tab==="coop"){
html=patrolReportHTML()+flowerStandHTML()+postRelayHTML()+recipeSourceReturnHTML()+towerSignalHTML()+readerShelfHTML(W)+starAtlasHTML(W)+lightPuzzleHTML()+travelerBoardHTML()+scenicPairHTML()+benchPairHTML()+butterflyPairHTML()+communitySoupHTML()+coastMosaicHTML()+communityGardenHTML()+travelerBasketHTML()+trailHTML()+lanternHTML();
}else if(tab==="quests"){
let q=W.quest;html=travelerJourneyHTML(W)+todayOpportunityHTML(W)+'<div class="quest" id="mainQuestPanel"><span class="eyebrow">主线任务 · '+({available:"待接取",accepted:"进行中",complete:"已完成"}[q.status])+'</span><div class="quest-title">📖 '+esc(q.title)+'</div><p>白曦想把自己珍藏的故事集借给橙璃。先找到白曦，再把书交给橙璃。</p><ol><li class="'+(q.status!=="available"?"done":"")+'">找到白曦，接受委托</li><li class="'+(q.status==="complete"?"done":"")+'">到橙璃当前所在位置交付</li><li class="'+(q.status==="complete"?"done":"")+'">获得星币、好感与长期记忆</li></ol><div class="row"><b>奖励：20 星币</b>'+(q.status==="complete"?"":questTrackButton("book"))+(q.status==="complete"?"<span class='pill'>✓ 已领取</span>":'<button id="questGo">找到目标居民</button>')+'</div></div><p class="tiny">完成任务后，所有居民会记录真实发生的事件。你可以在记忆面板查看，也可询问 NPC 是否还记得你的帮助。</p>'+starRiddleHTML()+tourHTML()+storyQuestHTML()+postcardQuestHTML()+homeStoryQuestHTML()+forestStoryQuestHTML()+soupStoryQuestHTML()+districtStoryHTML(W)+fishTourQuestLink(W)+fruitQuestHTML()+dailyQuestHTML();
}else if(tab==="schedule"){
html=residentScheduleHTML(W);
}else if(tab==="market"){
html=marketOrderHTML(W)+residentFruitHTML(W)+orchardRetailHTML(W)+bakeryRetailHTML(W)+marketOverviewHTML(W);
}else if(tab==="bag"){
html=bagHTML();
}else if(tab==="farm"){
html=farmHTML();
}else if(tab==="aquarium"){
html=aquariumHTML();
}else if(tab==="fish"){
html=fishingHTML();
}else if(tab==="collection"){
html=collectionHTML()+'<div class="actions"><button data-collection-tab="explore">打开旅行图鉴</button><button data-collection-tab="aquarium">打开水族展柜</button></div>';
}else if(tab==="explore"){
html=explorationHTML();
}else if(tab==="witness"){
html=professionWitnessHTML();
}else if(tab==="fair"){
html=fairHTML();
}else if(tab==="nature"){
html=natureHTML();
}else if(tab==="place"){
html=lanternStationHTML(W)+travelBookmarksHTML()+placeGuideHTML();
}else if(tab==="mail"){
html=mailboxHTML();
}else if(tab==="house"){
html=housingHTML();
}else if(tab==="memory"){
html='<div class="row"><h3 style="margin:0">居民记忆</h3><span class="pill">'+esc(n.name)+'</span></div><div class="actions">'+W.npcs.map(a=>'<button data-npc="'+esc(a.id)+'" class="'+(a.id===selected?"active":"")+'">'+esc(a.name)+'</button>').join("")+'</div>'+memoryInspectHTML()+'<div class="mems">'+(n.memory.length?n.memory.slice().reverse().map(memoryCard).join(""):'<div class="empty">目前还没有记忆。推进生活、完成任务或与居民聊天，将产生可检索的长期记忆。</div>')+'</div><p class="tiny">关键任务、日常委托与会话分别保留，普通观察按近期保留。聊天时根据问题检索相关记忆。</p><h4 style="margin-bottom:6px">社交关系</h4><div class="tiny">旅行者：'+(n.relationships.player||0)+W.npcs.filter(a=>a.id!==n.id).map(a=>'<br>'+esc(a.name)+'：'+(n.relationships[a.id]||0)).join("")+'</div>';
}else{html='<div class="journal">'+W.events.slice().reverse().map(eventHTML).join("")+'</div><p class="tiny">AI 行动、规则移动、任务与社交分别标记来源；所有状态由游戏引擎验证后写入存档。</p>'}
const gameplayFocus=document.activeElement?.getAttribute?.("data-gameplay-focus");
const journeyActive=document.activeElement?.closest?.("#travelerJourneyPanel")?document.activeElement:null,journeyFocused=journeyActive?.dataset?.journeyTrack??(journeyActive?.hasAttribute("data-journey-go")?"go":null),journeyExpanded=!!$("travelerJourneyPanel")?.querySelector(".journey-checklist")?.open;
captureWorkshopCircuitFocus();

$("content").innerHTML=html;if(desktopSplitLayout()||gameShellActive())$("content").scrollTop=contentScroll;if(document.querySelector(".npc-list"))document.querySelector(".npc-list").scrollTop=listScroll;
if(gameplayFocus){const r=gameplaySearch("",worldMode).find(x=>x.id===gameplayFocus&&x.tab===tab&&x.available),target=r?.selector&&$("content").querySelector(r.selector);if(target){target.setAttribute("tabindex","-1");target.setAttribute("data-gameplay-focus",r.id);target.focus({preventScroll:true})}}
restoreWorkshopCircuitFocus();
const newJourney=$("travelerJourneyPanel");if(newJourney){if(journeyExpanded)newJourney.querySelector(".journey-checklist").open=true;if(journeyFocused!==null){const b=journeyFocused==="go"?newJourney.querySelector("[data-journey-go]"):[...newJourney.querySelectorAll("[data-journey-track]")].find(b=>b.dataset.journeyTrack===journeyFocused);if(b&&!b.disabled)b.focus({preventScroll:true})}}
drawPlacePreview();
document.querySelectorAll("[data-walk-atlas-toggle]").forEach(b=>b.onclick=()=>setWalkAtlasMode(!walkAtlasMode));
const miForm=$("memoryInspectForm"),miQuery=$("memoryInspectQuery");if(miForm&&miQuery){miQuery.oninput=()=>{currentMemoryInspect().query=miQuery.value};miForm.onsubmit=e=>{e.preventDefault();submitMemoryInspect()};}
document.querySelectorAll("[data-place-guide]").forEach(b=>b.onclick=()=>openPlaceGuide(b.dataset.placeGuide));
document.querySelectorAll("[data-season-fair]").forEach(b=>b.onclick=()=>act("seasonFair",{id:b.dataset.seasonFair}));
document.querySelectorAll("[data-nature-observe]").forEach(b=>b.onclick=()=>act("nature",{id:b.dataset.natureObserve}));
document.querySelectorAll("[data-island-chart-go]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size){const p=ISLAND_CHART_POINTS.find(p=>p.id===b.dataset.islandChartGo);if(p&&mapRoute(W.player,p)?.length){setView("follow");act("move",{x:p.x,y:p.y})}}});
document.querySelectorAll("[data-island-chart-relay-go]").forEach(b=>{const c={epoch:worldEpoch,mode:worldMode};b.onclick=()=>runIslandChartRelayDestination(Number(b.dataset.islandChartRelayGo),c)});
document.querySelectorAll("[data-island-chart-submit]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size){const v=islandChartView(W);if(v.canSubmit)act("islandChartSubmit",{evidenceIds:v.points.map(p=>p.record.eventId)})}});
document.querySelectorAll("[data-tide-survey-go]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size){setView("follow");act("move",TIDE_SURVEY_POINT)}});
document.querySelectorAll("[data-tide-survey-harbor]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size){const path=mapLegalRadiusRoute(W.player,sites.harbor,3);if(path?.length){setView("follow");act("move",path.at(-1))}}});
document.querySelectorAll("[data-tide-survey-record]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size){const v=tideSurveyView(W);if(v.canRecord)act("tideSurvey",{operation:"record",minute:W.minute,day:v.day,phase:v.phase})}});
document.querySelectorAll("[data-tide-survey-submit]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size){const v=tideSurveyView(W);if(v.canSubmit)act("tideSurvey",{operation:"submit",surveyDay:v.records[0].day,evidenceIds:v.records.map(r=>r.eventId)})}});
document.querySelectorAll("[data-drift-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling())return;const v=driftBottleView(W),end=v.route?.at(-1);if(end){setView("follow");act("move",end)}});
document.querySelectorAll("[data-drift-find]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling())return;const v=driftBottleView(W);if(v.point&&v.near&&!v.record)act("driftBottle",{id:v.point.id,minute:W.minute,x:v.point.x,y:v.point.y})});
document.querySelectorAll("[data-butterfly-go]").forEach(b=>b.onclick=()=>{const v=butterflyView(W).entries.find(s=>s.id===b.dataset.butterflyGo),p=v?.route?.at(-1);if(p&&!busy&&!playerTraveling()){setView("follow");act("move",p)}});
document.querySelectorAll("[data-butterfly-pair-go]").forEach(b=>b.onclick=()=>{const p=butterflyAt(b.dataset.butterflyPairGo,W.minute),path=p?mapLegalRadiusRoute(W.player,p,2):null;if(path?.length&&!busy&&!playerTraveling()){setView("follow");act("move",path.at(-1))}});
document.querySelectorAll("[data-butterfly-pair]").forEach(b=>b.onclick=()=>{const v=W.butterflyPair,id=b.dataset.species,op=b.dataset.butterflyPair,p=butterflyAt(id,W.minute);if(!busy&&!playerTraveling()){if(op==="approach")setView("follow");act("butterflyPair",{id,operation:op,day:v.day,minute:W.minute,...(p?{x:p.x,y:p.y}:{}),token:v.pending?.token})}});
document.querySelectorAll("[data-butterfly-record]").forEach(b=>b.onclick=()=>{const id=b.dataset.butterflyRecord,p=butterflyAt(id,W.minute);if(p&&!busy&&!playerTraveling())act("butterfly",{id,minute:W.minute,x:p.x,y:p.y})});
document.querySelectorAll("[data-resident-lamp-replay-id]").forEach(b=>b.onclick=()=>{const id=Number(b.dataset.residentLampReplayId);if(W&&residentLampReplayView(W,id,0)){residentLampReplaySelection[worldMode]={eventId:id,ply:0};renderPanel();$("residentLampReplay")?.scrollIntoView({block:"nearest"})}});
document.querySelectorAll("[data-resident-lamp-replay-step]").forEach(b=>b.onclick=()=>{const r=residentLampReplaySelection[worldMode],ply=r?.ply+Number(b.dataset.residentLampReplayStep);if(W&&r&&residentLampReplayView(W,r.eventId,ply)){residentLampReplaySelection[worldMode]={eventId:r.eventId,ply};renderPanel();$("residentLampReplay")?.scrollIntoView({block:"nearest"})}});
document.querySelectorAll("[data-resident-lamp-replay-reset]").forEach(b=>b.onclick=()=>{const r=residentLampReplaySelection[worldMode];if(W&&r&&residentLampReplayView(W,r.eventId,0)){residentLampReplaySelection[worldMode]={eventId:r.eventId,ply:0};renderPanel();$("residentLampReplay")?.scrollIntoView({block:"nearest"})}});
document.querySelectorAll("[data-resident-lamp-replay-close]").forEach(b=>b.onclick=()=>{residentLampReplaySelection[worldMode]=null;renderPanel()});
document.querySelectorAll("[data-resident-lamp-go]").forEach(b=>b.onclick=()=>{const v=residentLampView(W);if(!busy&&!playerTraveling()&&v.path?.length){setView("follow");act("move",v.path.at(-1))}});
document.querySelectorAll("[data-resident-lamp-open]").forEach(b=>b.onclick=()=>{const v=residentLampView(W);if(!busy&&!playerTraveling()&&v.near&&!v.opened)act("residentLampOpen",{operation:"open"})});
document.querySelectorAll("[data-bookclub-go]").forEach(b=>b.onclick=()=>{const v=libraryBookClubView(W);if(!busy&&!playerTraveling()&&v.path?.length){setView("follow");act("move",v.path.at(-1))}});
document.querySelectorAll("[data-bookclub-open]").forEach(b=>b.onclick=()=>{const v=libraryBookClubView(W);if(!busy&&!playerTraveling()&&v.near&&!v.opened)act("libraryBookClubOpen",{operation:"open"})});
document.querySelectorAll("[data-cafe-feedback-go]").forEach(b=>b.onclick=()=>{const v=cafeFeedbackView(W);if(!busy&&!playerTraveling()&&v.path?.length){setView("follow");act("move",v.path.at(-1))}});
document.querySelectorAll("[data-cafe-story-open]").forEach(b=>b.onclick=()=>{const v=cafeStoryView(W);if(!busy&&!playerTraveling()&&!heldKeys.size&&v.near&&!v.opened)act("cafeStoryOpen",{operation:"open"})});
document.querySelectorAll("[data-cafe-feedback-open]").forEach(b=>b.onclick=()=>{const v=cafeFeedbackView(W);if(!busy&&!playerTraveling()&&v.near&&!v.opened)act("cafeFeedbackOpen",{operation:"open"})});
document.querySelectorAll("[data-workshop-followup-go]").forEach(b=>b.onclick=()=>{const v=workshopFollowupView(W);if(!busy&&!playerTraveling()&&!heldKeys.size&&v.path?.length){setView("follow");act("move",v.path.at(-1))}});
document.querySelectorAll("[data-workshop-followup-open]").forEach(b=>b.onclick=()=>{const v=workshopFollowupView(W);if(!busy&&!playerTraveling()&&!heldKeys.size&&v.near&&!v.opened)act("workshopFollowupOpen",{operation:"open"})});
document.querySelectorAll("[data-orchard-weather-go]").forEach(b=>b.onclick=()=>{const v=orchardWeatherView(W);if(!busy&&!playerTraveling()&&!heldKeys.size&&v.path?.length){setView("follow");act("move",v.path.at(-1))}});
document.querySelectorAll("[data-orchard-weather-open]").forEach(b=>b.onclick=()=>{const v=orchardWeatherView(W);if(!busy&&!playerTraveling()&&!heldKeys.size&&v.near&&!v.opened)act("orchardWeatherOpen",{operation:"open"})});
document.querySelectorAll("[data-star-reading-open]").forEach(b=>b.onclick=()=>{setTab("nature");document.getElementById("starChartPanel")?.scrollIntoView({block:"nearest"})});
document.querySelectorAll("[data-star-reading]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const v=starReadingView(W);if(v.ready)act("starReading",{id:v.spec.id,minute:W.minute,playerChartId:v.personal.eventId,residentChartId:v.resident.eventId})});
document.querySelectorAll("[data-star-chart-go]").forEach(b=>b.onclick=()=>{if(!busy&&!playerTraveling()&&!heldKeys.size){setView("follow");act("move",{x:sites.observatory.x,y:sites.observatory.y})}});
document.querySelectorAll("[data-star-chart]").forEach(b=>b.onclick=()=>{if(!busy&&!playerTraveling()&&!heldKeys.size){act("starChart",{choice:b.dataset.starChart,minute:W.minute})}});

document.querySelectorAll("[data-witness-go]").forEach(b=>b.onclick=()=>goProfessionWitness(b.dataset.witnessGo));
document.querySelectorAll("[data-profession-review-go]").forEach(b=>b.onclick=goProfessionReview);
document.querySelectorAll("[data-profession-review]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling())return;const v=professionWitnessView(W).review;if(v.canReview)act("professionWitness",{operation:"review",witnessIds:v.ids})});
document.querySelectorAll("[data-witness-record]").forEach(b=>b.onclick=()=>act("professionWitness",{npc:b.dataset.witnessRecord}));
document.querySelectorAll("[data-library-news-go]").forEach(b=>b.onclick=()=>{const path=mapLegalRadiusRoute(W.player,sites.library,3);if(path?.length&&!busy&&!playerTraveling()){setView("follow");act("move",path.at(-1))}});
document.querySelectorAll("[data-library-news-discuss]").forEach(b=>b.onclick=()=>{const n=W.npcs.find(n=>n.id===b.dataset.libraryNewsDiscuss),v=libraryNewsDiscussionView(W,n);if(!busy&&!playerTraveling()&&v?.ready)act("libraryNewsDiscussion",{npc:n.id,readEventId:v.note.eventId})});
document.querySelectorAll("[data-library-trail]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling())return;const book=libraryTrailView(W).books.find(x=>x.id===b.dataset.book);act("libraryTrail",{id:b.dataset.book,operation:b.dataset.libraryTrail,...(b.dataset.libraryTrail==="discuss"?{returnEventId:book?.record?.returnEventId}:{})})});
document.querySelectorAll("[data-starlink-start]").forEach(b=>b.onclick=()=>act("starLink",{operation:"start",npc:b.dataset.starlinkStart}));
document.querySelectorAll("[data-fish-tour]").forEach(b=>b.onclick=()=>{const v=fishTourView(W);if(!busy&&!playerTraveling()&&!heldKeys.size)act("fishTour",{operation:b.dataset.fishTour,acceptedId:v.acceptedEventId})});
document.querySelectorAll("[data-fish-tour-go]").forEach(b=>b.onclick=()=>{const v=fishTourView(W);if(v.approach&&!busy&&!playerTraveling()&&!heldKeys.size){setView("follow");act("move",v.approach)}});
document.querySelectorAll("[data-tide-answer]").forEach(b=>b.onclick=()=>act("tideLesson",{answer:b.dataset.tideAnswer,phase:b.dataset.tidePhase,at:Number(b.dataset.tideAt)}));
document.querySelectorAll("[data-coast-trip-go]").forEach(b=>b.onclick=async()=>{if(!W||busy||playerTraveling())return;const v=coastFieldTripView(W);if(v.steps===null)return;openPlaceGuide("reedbank");if(v.steps){setView("follow");await act("move",v.point)}});
document.querySelectorAll("[data-tide-go]").forEach(b=>b.onclick=()=>{const v=tideLessonView(W);if(v.approach&&!busy&&!playerTraveling()){setView("follow");act("move",v.approach)}});
document.querySelectorAll("[data-starlink-cell]").forEach(b=>b.onclick=()=>act("starLink",{operation:"move",game:Number(b.dataset.game),ply:Number(b.dataset.ply),cell:Number(b.dataset.starlinkCell)}));
document.querySelectorAll("[data-starlink-cancel]").forEach(b=>b.onclick=()=>act("starLink",{operation:"cancel",game:Number(b.dataset.starlinkCancel)}));
document.querySelectorAll("[data-starlink-select]").forEach(b=>b.onclick=()=>{selected=b.dataset.starlinkSelect;draft="";setTab("people")});
document.querySelectorAll("[data-bench-go]").forEach(b=>b.onclick=()=>{const p=REST_BENCHES[b.dataset.benchGo];if(p&&W&&!busy&&!playerTraveling()&&!heldKeys.size){setView("follow");act("move",{x:p.x,y:p.y})}});
document.querySelectorAll("[data-bench-op]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;act("restBench",{operation:b.dataset.benchOp,bench:b.dataset.bench,startId:restBenchCurrent(W)?.startId})});
document.querySelectorAll("[data-picnic-item]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const active=restBenchCurrent(W);if(active?.id===b.dataset.picnicBench)act("benchPicnic",{operation:"enjoy",bench:b.dataset.picnicBench,item:b.dataset.picnicItem,startId:active.startId})});
document.querySelectorAll("[data-bench-pair-sync]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size)getState()});
document.querySelectorAll("[data-bench-pair-op]").forEach(b=>b.onclick=()=>{const v=W?.benchPair;if(!v||busy||playerTraveling()||heldKeys.size)return;act("benchPair",{operation:b.dataset.benchPairOp,day:v.day,token:v.token})});
document.querySelectorAll("[data-tour-stop]").forEach(b=>b.onclick=()=>act("tour",{place:b.dataset.tourStop}));
if($("bookmarkName"))$("bookmarkName").oninput=e=>{bookmarkDraft=e.target.value};
document.querySelectorAll("[data-station-transit]").forEach(b=>b.onclick=()=>runLanternStation(b.dataset.stationTransit,true));
document.querySelectorAll("[data-station-walk]").forEach(b=>b.onclick=()=>runLanternStation(b.dataset.stationWalk));
document.querySelectorAll("[data-bookmark-save]").forEach(b=>b.onclick=async()=>{if(!W||busy||playerTraveling())return;if(await act("travelBookmark",{operation:"save",name:bookmarkDraft})){bookmarkDraft="";renderPanel()}});
document.querySelectorAll("[data-bookmark-remove]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling())act("travelBookmark",{operation:"remove",id:b.dataset.bookmarkRemove})});
document.querySelectorAll("[data-bookmark-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling())return;const mark=travelBookmarkHistory(W).find(r=>r.id===b.dataset.bookmarkGo);if(mark){setView("follow");act("move",{x:mark.x,y:mark.y})}});
document.querySelectorAll("[data-guide-go]").forEach(b=>b.onclick=()=>{const p=sites[b.dataset.guideGo];if(W&&p&&!busy&&!playerTraveling()){setView("follow");act("move",{x:p.x,y:p.y})}});
document.querySelectorAll("[data-hobby-companion]").forEach(b=>b.onclick=()=>act("hobbyCompanion",{npc:selected,arrivalId:Number(b.dataset.hobbyCompanion)}));
document.querySelectorAll("[data-local-hobby]").forEach(b=>b.onclick=()=>act("localHobbyInvite",{npc:selected,place:b.dataset.localHobby}));
document.querySelectorAll("[data-forest-invite]").forEach(b=>b.onclick=()=>act("forestInvite",{npc:selected,place:b.dataset.forestInvite}));
document.querySelectorAll("[data-bakery-lab-open]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size&&bakeryLabView(W).near&&!bakeryLabOpen(W))act("bakeryLabOpen",{operation:"open"})});
document.querySelectorAll("[data-bakery-lab-place]").forEach(b=>b.onclick=()=>openPlaceGuide("bakery"));
document.querySelectorAll("[data-star-share-open]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size&&!starShareOpen(W)&&landmarkNear(W.player,"observatory"))act("starShareOpen",{operation:"open"})});
 document.querySelectorAll("[data-park-season-open]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size&&landmarkNear(W.player,"park")&&!parkSeasonOpen(W))act("parkSeasonOpen",{operation:"open"})});
document.querySelectorAll("[data-park-season-place]").forEach(b=>b.onclick=()=>openPlaceGuide("park"));
document.querySelectorAll("[data-hobby-profile]").forEach(b=>b.onclick=()=>{const n=W?.npcs.find(n=>n.id===b.dataset.hobbyProfile);if(!n)return;selected=n.id;draft="";const kind=b.dataset.hobbyActivity;setTab(kind==="artView"?"memory":"people");if(kind==="artView"){const id=Number(b.dataset.hobbyEvent);[...$("content").querySelectorAll(".mems .stamp")].find(el=>el.textContent.includes("事件 #"+id+" ·"))?.closest(".event")?.scrollIntoView({block:"nearest"})}else $("content").querySelector(kind==="sketch"?'[aria-label="绘溪写生画册"]':'[aria-label="居民休闲爱好"]')?.scrollIntoView({block:"nearest"})});
document.querySelectorAll("[data-guide-observe]").forEach(b=>b.onclick=()=>observeResident(b.dataset.guideObserve));
document.querySelectorAll("[data-postal-follow]").forEach(b=>b.onclick=()=>{observeResident("post");$("residentLocate").value="post"});
document.querySelectorAll("[data-chronicle-locate]").forEach(b=>b.onclick=()=>locateChronicleEvent(Number(b.dataset.chronicleLocate)));
document.querySelectorAll("[data-history-kind]").forEach(b=>b.onclick=()=>{
 if(!W||busy||playerTraveling()||heldKeys.size)return;
 const site=residentHistorySite(W,b.dataset.historyKind,b.dataset.historyKey,b.dataset.historyStage);
 if(!site){show("没有可核实的历史地点。");return}
 eventPin=site;eventPinKey="";eventPinRoute=null;setView("overview");updateEventLocationHUD();revealMapForMove();
});

document.querySelectorAll("[data-guide-service]").forEach(b=>b.onclick=()=>{const t=b.dataset.guideService;if(t==="chronicle"){if(guidePlace!=="library")openPlaceGuide("library");document.querySelector("#libraryChronicle")?.scrollIntoView({block:"nearest"});return}if(t==="teaRecipe"||t==="soupRecipe"||t==="mintRecipe"){setTab("bag");document.querySelector(t==="teaRecipe"?'[data-recipe-card="starberryTea"]':t==="mintRecipe"?'[data-recipe-card="pineMintTea"]':'[data-recipe-card="riverSoup"]')?.scrollIntoView({block:"nearest"})}else setTab(t)});
if($("lanternGo"))$("lanternGo").onclick=()=>{setView("follow");act("move",{x:sites.plaza.x,y:sites.plaza.y})};
if($("lanternLight"))$("lanternLight").onclick=()=>act("lantern",{day:W.lantern.day});
if($("patrolReportGo"))$("patrolReportGo").onclick=()=>{const v=W?.patrolReport;if(!v?.qualified||v.joined||v.complete||nearbyLocked())return;const path=mapLegalRadiusRoute(W.player,sites.plaza,3);if(path?.length){setView("follow");act("move",path.at(-1))}};
if($("patrolReportSubmit"))$("patrolReportSubmit").onclick=runPatrolReport;
document.querySelectorAll("[data-patrol-relay-go]").forEach(b=>b.onclick=()=>runPatrolRelayDestination(Number(b.dataset.patrolRelayGo)));
document.querySelectorAll("[data-solo-chess-open]").forEach(b=>b.onclick=()=>document.querySelector(".solo-chess")?.scrollIntoView({block:"start"}));
document.querySelectorAll("[data-solo-chess-view]").forEach(b=>b.onclick=()=>{if(!W?.npcs.some(n=>n.id===b.dataset.soloChessView))return;selected=b.dataset.soloChessView;draft="";setTab("people");document.querySelector(".starlink-card")?.scrollIntoView({block:"nearest"})});
document.querySelectorAll("[data-solo-chess-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const v=soloStarLinkChoices(W),r=(v.resume?[v.resume]:v.choices).find(r=>r.id===b.dataset.soloChessGo);if(r?.point&&r.steps>0){setView("follow");act("move",r.point)}});
document.querySelectorAll("[data-light-puzzle-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const p=mapLegalRadiusRoute(W.player,sites.plaza,3)?.at(-1);if(p){setView("follow");act("move",p)}});
document.querySelectorAll("[data-light-puzzle-sync]").forEach(b=>b.onclick=getState);
document.querySelectorAll("[data-light-puzzle-op]").forEach(b=>b.onclick=()=>{const v=W?.lightPuzzle;if(v&&!busy&&!playerTraveling()&&!heldKeys.size)act("lightPuzzle",{operation:b.dataset.lightPuzzleOp,token:v.token,ply:v.ply})});
document.querySelectorAll("[data-light-puzzle-cell]").forEach(b=>b.onclick=()=>{const v=W?.lightPuzzle;if(v&&!busy&&!playerTraveling()&&!heldKeys.size)act("lightPuzzle",{operation:"flip",token:v.token,ply:v.ply,cell:Number(b.dataset.lightPuzzleCell)})});
document.querySelectorAll("[data-traveler-board-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const path=mapLegalRadiusRoute(W.player,sites.plaza,3);if(path?.length){setView("follow");act("move",path.at(-1))}});
document.querySelectorAll("[data-traveler-board-op]").forEach(b=>b.onclick=()=>{const v=W?.travelerBoard;if(!v||busy||playerTraveling()||heldKeys.size)return;if(b.dataset.travelerBoardOp==="approach")setView("follow");act("travelerBoard",{operation:b.dataset.travelerBoardOp,token:v.token})});
document.querySelectorAll("[data-traveler-board-cell]").forEach(b=>b.onclick=()=>{const v=W?.travelerBoard;if(!v||busy||playerTraveling()||heldKeys.size)return;act("travelerBoard",{operation:"move",token:v.token,ply:v.ply,cell:Number(b.dataset.travelerBoardCell)})});
document.querySelectorAll("[data-post-relay-sync]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size)getState()});
document.querySelectorAll("[data-post-relay-go]").forEach(b=>b.onclick=()=>{const id=b.dataset.postRelayGo;if(!W||busy||playerTraveling()||heldKeys.size||!["postoffice","plaza","lighthouse"].includes(id))return;const path=mapLegalRadiusRoute(W.player,sites[id],3);if(path?.length){setView("follow");act("move",path.at(-1))}});
document.querySelectorAll("[data-post-relay-op]").forEach(b=>b.onclick=()=>{const v=W?.postRelay;if(!v||busy||playerTraveling()||heldKeys.size)return;act("postRelay",{operation:b.dataset.postRelayOp,day:v.day,token:v.token})});
document.querySelectorAll("[data-tower-signal-sync]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size)getState()});
document.querySelectorAll("[data-tower-signal-go]").forEach(b=>b.onclick=()=>{const id=b.dataset.towerSignalGo;if(!W||busy||playerTraveling()||heldKeys.size||!["lighthouse","observatory"].includes(id))return;const path=mapLegalRadiusRoute(W.player,sites[id],3);if(path?.length){setView("follow");act("move",path.at(-1))}});
document.querySelectorAll("[data-tower-signal-op]").forEach(b=>b.onclick=()=>{const v=W?.towerSignal;if(!v||busy||playerTraveling()||heldKeys.size)return;act("towerSignal",{operation:b.dataset.towerSignalOp,day:v.day,token:v.token,pattern:Number(b.dataset.towerSignalPattern)})});
document.querySelectorAll("[data-scenic-go]").forEach(b=>b.onclick=()=>{const v=W?.scenicPair;if(!v||busy||playerTraveling()||heldKeys.size)return;const path=mapLegalRadiusRoute(W.player,sites[v.placeId],3);if(path?.length){setView("follow");act("move",path.at(-1))}});
document.querySelectorAll("[data-scenic-op]").forEach(b=>b.onclick=()=>{const v=W?.scenicPair;if(!v||busy||playerTraveling()||heldKeys.size)return;if(b.dataset.scenicOp==="approach")setView("follow");act("scenicPair",{day:v.day,operation:b.dataset.scenicOp,token:v.token})});

document.querySelectorAll("[data-observe-npc]").forEach(b=>b.onclick=()=>{if(mapView==="resident"&&observedNPC===b.dataset.observeNpc){setView("follow");renderPanel();revealMapForObservation()}else observeResident(b.dataset.observeNpc)});
document.querySelectorAll("[data-bakery-donation-go]").forEach(b=>b.onclick=()=>{if(!busy&&!playerTraveling()&&!heldKeys.size){setView("follow");act("move",{x:sites.bakery.x,y:sites.bakery.y})}});
document.querySelectorAll("[data-bakery-surplus-open]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size&&bakerySurplusView(W).near&&!bakerySurplusOpen(W))act("bakerySurplusOpen",{operation:"open"})});
document.querySelectorAll("[data-bakery-donate]").forEach(b=>b.onclick=()=>{const v=bakeryDonationView(W);if(!busy&&!playerTraveling()&&!heldKeys.size&&v.eligible)act("bakeryDonate",{day:v.day,quantity:v.quantity})});
document.querySelectorAll("[data-bakery-purchase]").forEach(b=>b.onclick=()=>{const v=bakeryDonationView(W);if(!busy&&!playerTraveling()&&!heldKeys.size&&v.purchaseEligible&&Number(b.dataset.bakeryDay)===v.day)act("bakeryDonate",{day:v.day,quantity:v.quantity,mode:"purchase",price:v.purchasePrice})});
document.querySelectorAll("[data-pantry-go]").forEach(b=>b.onclick=()=>{if(!busy&&!playerTraveling()&&!heldKeys.size){setView("follow");act("move",{x:sites.cafe.x,y:sites.cafe.y})}});
document.querySelectorAll("[data-market-bread-open]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size&&marketBreadView(W).near&&!marketBreadOpen(W))act("marketBreadOpen",{operation:"open"})});
document.querySelectorAll("[data-market-meal-donate]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const v=marketMealView(W);if(v.eligible)act("marketMealDonate",{day:v.day,item:"honeyBread",quantity:1})});
document.querySelectorAll("[data-pantry-donate]").forEach(b=>b.onclick=()=>{const v=cafePantryView(W),item=b.dataset.pantryDonate;if(!busy&&!playerTraveling()&&!heldKeys.size&&v.entries.find(e=>e.id===item)?.eligible)act("cafePantryDonate",{day:v.day,quantity:1,item})});
document.querySelectorAll("[data-market-shift]").forEach(b=>b.onclick=()=>{marketOffset=Math.max(0,Math.min(marketOffset+Number(b.dataset.marketShift),npcLedgerView(W).days.length-1));renderPanel()});
document.querySelectorAll("[data-market-npc]").forEach(b=>b.onclick=()=>{selected=b.dataset.marketNpc;draft="";setTab("people")});
document.querySelectorAll("[data-today-locate]").forEach(b=>b.onclick=()=>locateLifeEvent(Number(b.dataset.todayLocate)));
document.querySelectorAll("[data-today-expand]").forEach(b=>b.onclick=()=>{const id=worldMode+":"+b.dataset.todayExpand;if(todayExpanded.has(id))todayExpanded.delete(id);else todayExpanded.add(id);renderPanel()});
document.querySelectorAll("[data-diary-shift]").forEach(b=>b.onclick=()=>{diaryOffsets[selected]=(diaryOffsets[selected]||0)+Number(b.dataset.diaryShift);diaryOffsets[selected]=Math.max(0,Math.min(diaryOffsets[selected],diaryHistory(n).length-1));renderPanel()});
document.querySelectorAll("[data-npc]").forEach(b=>b.onclick=()=>{draft="";selected=b.dataset.npc;renderPanel()});
$("residentPortraitAlbum")?.querySelector("details")?.addEventListener("toggle",e=>{portraitAlbumOpen=e.target.open});
document.querySelectorAll("[data-lamp-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const r=lampPatrolView(W).entries.find(r=>r.id===b.dataset.lampGo);if(r?.route?.length){setView("follow");act("move",r.route.at(-1))}});
document.querySelectorAll("[data-lamp-check]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const v=lampPatrolView(W),r=v.entries.find(r=>r.id===b.dataset.lampCheck);if(r?.ready)act("lampPatrol",{operation:"check",id:r.id,night:v.night})});
document.querySelectorAll("[data-lamp-report-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const v=lampPatrolView(W);if(v.reportRoute?.length){setView("follow");act("move",v.reportRoute.at(-1))}});
document.querySelectorAll("[data-lamp-report]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const v=lampPatrolView(W);if(v.reportReady)act("lampPatrol",{operation:"report",night:v.night})});
bindPortableRation();bindHarborBreak();bindBayShelter();bindStreetCare();bindResidentBench();
document.querySelectorAll("[data-river-skip-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const s=RIVER_SKIP_SITES.find(r=>r.id===b.dataset.riverSkipGo);if(s){setView("follow");act("move",{x:s.x,y:s.y})}});
document.querySelectorAll("[data-river-skip]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;act("riverSkip",{id:b.dataset.riverSkip,direction:b.dataset.riverSkipDir,style:b.dataset.riverSkipStyle})});
document.querySelectorAll("[data-east-run]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const a=eastRunActive(W);act("eastRun",{operation:b.dataset.eastRun,...(a?{startId:a.startId}:{})})});
document.querySelectorAll("[data-east-run-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const id=b.dataset.eastRunGo;if(id!==EAST_RUN_START&&!EAST_RUN_POINTS.includes(id))return;const p=sites[id];setView("follow");act("move",{x:p.x,y:p.y})});
document.querySelectorAll("[data-bridge-walk-open]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling())act("bridgeWalkOpen",{operation:"open"})});
document.querySelectorAll("[data-bridge-walk-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const r=bridgeWalkView(W).entries.find(r=>r.bridge===Number(b.dataset.bridgeWalkGo));if(r?.route?.length){setView("follow");act("move",r.entry)}});
document.querySelectorAll("[data-bridge-walk-cross]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const r=bridgeWalkView(W).entries.find(r=>r.bridge===Number(b.dataset.bridgeWalkCross));if(r?.ready&&!r.record){setView("follow");act("move",r.exit)}});
document.querySelectorAll("[data-portrait-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const r=residentPortraitView(W).entries.find(r=>r.id===b.dataset.portraitGo),p=r?.route?.at(-1);if(p){setView("follow");act("move",p)}});
document.querySelectorAll("[data-portrait-take]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const r=residentPortraitView(W).entries.find(r=>r.id===b.dataset.portraitTake);if(r?.ready)act("residentPortrait",{id:r.id,place:r.active.place,minute:W.minute})});
document.querySelectorAll("[data-portrait-card]").forEach(c=>{const r=residentPortraitHistory(W).find(r=>r.id===c.dataset.portraitCard),n=W.npcs.find(n=>n.id===c.dataset.portraitCard);if(r&&n)paintResidentPortraitCard(c,r,n)});
document.querySelectorAll("[data-portrait]").forEach(c=>{let a=W.npcs.find(n=>n.id===c.dataset.portrait),g=c.getContext("2d");g.imageSmoothingEnabled=false;sprite(g,28,36,a,1.9)});
if($("go"))$("go").onclick=()=>act("move",{x:n.x,y:n.y});if($("questAction"))$("questAction").onclick=()=>act("quest",{npc:n.id});if($("questGo"))$("questGo").onclick=()=>{trackQuest("book");goTracked()};
document.querySelectorAll("[data-tea-recipe]").forEach(b=>b.onclick=()=>{setTab("bag");document.querySelector('[data-recipe-card="starberryTea"]')?.scrollIntoView({block:"nearest"})});
document.querySelectorAll("[data-economy-go]").forEach(b=>b.onclick=()=>{const p=sites[b.dataset.economyGo];if(playerTraveling())return;if(tab==="quests"){trackQuest("fruit");goTracked()}else act("move",{x:p.x,y:p.y})});
document.querySelectorAll("[data-share-meal]").forEach(b=>b.onclick=()=>{const n=W?.npcs.find(n=>n.id===b.dataset.shareMeal),item=b.dataset.mealItem;if(!busy&&!playerTraveling()&&shareMealView(W,n,item).eligible)act("shareMeal",{npc:n.id,item})});
document.querySelectorAll("[data-open-kitchen]").forEach(b=>b.onclick=()=>{setTab("house");$("homeKitchen")?.scrollIntoView({block:"nearest"})});
document.querySelectorAll("[data-economy]").forEach(b=>b.onclick=()=>act("economy",{operation:b.dataset.economy,item:b.dataset.item||"honeyBread",recipe:b.dataset.recipe,station:b.dataset.station,npc:selected}));
wireTravelerJourney();
document.querySelectorAll("[data-track-quest]").forEach(b=>b.onclick=()=>trackQuest(trackedQuest===b.dataset.trackQuest?"off":b.dataset.trackQuest));
document.querySelectorAll("[data-open-farm]").forEach(b=>b.onclick=()=>setTab("farm"));
if($("riddleGuessPlace"))$("riddleGuessPlace").onchange=e=>{riddleGuessPlace=e.target.value;renderPanel()};
document.querySelectorAll("[data-riddle-go]").forEach(b=>b.onclick=()=>goExplore(riddleGuessPlace));
document.querySelectorAll("[data-riddle-inspect]").forEach(b=>b.onclick=()=>act("starRiddle",{operation:"inspect",place:riddleGuessPlace,stage:starRiddleView(W).count}));
document.querySelectorAll("[data-riddle-plaza]").forEach(b=>b.onclick=()=>goExplore("plaza"));
document.querySelectorAll("[data-riddle-answer]").forEach(b=>b.onclick=()=>act("starRiddle",{operation:"solve",stage:starRiddleView(W).count,answer:b.dataset.riddleAnswer}));
document.querySelectorAll("[data-schedule-day]").forEach(b=>b.onclick=()=>{scheduleOffset=Number(b.dataset.scheduleDay);if(scheduleOffset===1&&scheduleHour==="now")scheduleHour="8";renderPanel()});
document.querySelectorAll("[data-schedule-hour]").forEach(b=>b.onclick=()=>{scheduleHour=b.dataset.scheduleHour;renderPanel()});
document.querySelectorAll("[data-schedule-resident]").forEach(b=>b.onclick=()=>observeResident(b.dataset.scheduleResident));
document.querySelectorAll("[data-walk-day-expanded]").forEach(d=>{const key=d.dataset.walkDayExpanded;d.querySelector("summary").onclick=e=>{e.preventDefault();const open=!residentWalkExpanded.has(key);if(open)residentWalkExpanded.add(key);else residentWalkExpanded.delete(key);d.open=open}});
document.querySelectorAll("[data-walk-day-resident]").forEach(b=>b.onclick=()=>{observeResident(b.dataset.walkDayResident);const card=$("residentWalkDayDetail");if(card){card.focus({preventScroll:true});card.scrollIntoView({block:"start",behavior:"smooth"})}});
document.querySelectorAll("[data-schedule-place]").forEach(b=>b.onclick=()=>openPlaceGuide(b.dataset.schedulePlace));
document.querySelectorAll("[data-resident-fruit-go]").forEach(b=>b.onclick=()=>goExplore("orchard"));
document.querySelectorAll("[data-resident-fruit-open]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size&&!residentFruitOpen(W)&&landmarkNear(W.player,"orchard"))act("residentFruitOpen",{operation:"open"})});
document.querySelectorAll("[data-fruit-visit-open]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size&&residentFruitOpen(W)&&!residentFruitVisitOpen(W)&&landmarkNear(W.player,"orchard"))act("residentFruitOpen",{operation:"visit"})});
document.querySelectorAll("[data-orchard-retail-go]").forEach(b=>b.onclick=()=>goExplore("orchard"));
document.querySelectorAll("[data-orchard-retail]").forEach(b=>b.onclick=()=>act("orchardRetail",{day:orchardRetailView(W).day,quantity:1}));
document.querySelectorAll("[data-bakery-retail-go]").forEach(b=>b.onclick=()=>{if(!busy&&!playerTraveling()&&!heldKeys.size){setView("follow");act("move",{x:sites.bakery.x,y:sites.bakery.y})}});
document.querySelectorAll("[data-bakery-retail]").forEach(b=>b.onclick=()=>{if(!busy&&!playerTraveling()&&!heldKeys.size&&bakeryRetailView(W).eligible)act("bakeryRetail",{day:bakeryRetailView(W).day,quantity:1})});

document.querySelectorAll("[data-daily-source]").forEach(b=>b.onclick=()=>goDailySource(b));
document.querySelectorAll("[data-return-daily]").forEach(b=>b.onclick=()=>{dailySourceReturn=null;setTab("quests");$("dailySupplyQuest")?.scrollIntoView({block:"nearest"})});
document.querySelectorAll("[data-recipe-source]").forEach(b=>b.onclick=()=>goRecipeSource(b));
document.querySelectorAll("[data-return-recipe]").forEach(b=>b.onclick=()=>returnToRecipe(b.dataset.returnRecipe));
document.querySelectorAll("[data-market-order-recipe]").forEach(b=>b.onclick=()=>{setTab("bag");document.querySelector('[data-recipe-card="'+b.dataset.marketOrderRecipe+'"]')?.scrollIntoView({block:"nearest"})});
document.querySelectorAll("[data-market-order-go]").forEach(b=>b.onclick=async()=>{if(busy||playerTraveling())return;const path=mapLegalRadiusRoute(W.player,sites.market,3);if(!path?.length)return show("暂无可通行路线");const d=path.at(-1);setView("follow");await act("move",{x:d.x,y:d.y})});
document.querySelectorAll("[data-market-order]").forEach(b=>b.onclick=()=>act("marketOrder",{item:b.dataset.marketOrder,day:Number(b.dataset.orderDay)}));
document.querySelectorAll("[data-seed-dry-go]").forEach(b=>b.onclick=()=>{const v=farmSeedView(W);if(!busy&&!playerTraveling()&&v.path?.length){setView("follow");act("move",v.path.at(-1))}});
document.querySelectorAll("[data-seed-dry-start]").forEach(b=>b.onclick=()=>{const v=farmSeedView(W);if(!busy&&!playerTraveling()&&v.entries.some(r=>r.id===b.dataset.seedDryStart&&r.canStart))act("farm",{operation:"seedDryStart",item:b.dataset.seedDryStart})});
document.querySelectorAll("[data-seed-dry-collect]").forEach(b=>b.onclick=()=>{const v=farmSeedView(W);if(!busy&&!playerTraveling()&&v.canCollect&&v.active.item===b.dataset.seedDryCollect)act("farm",{operation:"seedDryCollect",item:v.active.item})});
document.querySelectorAll("[data-farm-go]").forEach(b=>b.onclick=()=>goFarm(b.dataset.farmGo));
document.querySelectorAll("[data-farm-plot]").forEach(b=>b.onclick=()=>{if(busy||!Object.hasOwn(FARM_PLOTS,b.dataset.farmPlot))return;farmPlot=b.dataset.farmPlot;renderPanel()});
if($("farmRainMode"))$("farmRainMode").onclick=()=>{farmRainMode=!farmRainMode;renderPanel()};
document.querySelectorAll("[data-farm-action]").forEach(b=>b.onclick=async()=>{const operation=b.dataset.farmAction,sowing=["plant","plantSaved"].includes(operation),rainWater=sowing&&farmRainMode;const ok=await act("farm",{operation,item:b.dataset.item,plot:farmPlot,...(rainWater?{rainWater:true}:{})});if(ok&&sowing){clearFarmRainMode();if(tab==="farm")renderPanel()}});
document.querySelectorAll("[data-daily-action]").forEach(b=>b.onclick=()=>act("daily",{operation:b.dataset.dailyAction,day:Number(b.dataset.day),id:b.dataset.request}));
document.querySelectorAll("[data-postcard-note]").forEach(b=>b.onclick=()=>{const id=b.dataset.postcardNote,ids=postcardSelections[worldMode];if(ids.includes(id))postcardSelections[worldMode]=ids.filter(x=>x!==id);else if(ids.length<2)postcardSelections[worldMode]=[...ids,id];renderPanel()});
document.querySelectorAll("[data-advanced-go]").forEach(b=>b.onclick=()=>{trackQuest(b.dataset.advancedGo);goTracked()});
document.querySelectorAll("[data-district-open]").forEach(b=>b.onclick=()=>{setTab("quests");$("districtStoryCard")?.scrollIntoView({block:"nearest"})});
document.querySelectorAll("[data-district-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const id=b.dataset.districtGo,target=id==="npc"?W.npcs.find(n=>n.id===DISTRICT_STORY.npc):DISTRICT_STORY.places.includes(id)?sites[id]:null,path=target&&mapLegalRadiusRoute(W.player,target,3);if(path?.length){setView("follow");act("move",path.at(-1))}});
document.querySelectorAll("[data-district-act]").forEach(b=>b.onclick=()=>{if(!busy&&!playerTraveling()&&!heldKeys.size)act("story",{id:DISTRICT_STORY.id,operation:b.dataset.districtAct,...(b.dataset.districtPlace?{place:b.dataset.districtPlace}:{})})});
document.querySelectorAll("[data-open-forest]").forEach(b=>b.onclick=()=>{setTab("quests");document.getElementById("forestStoryCard")?.scrollIntoView({block:"nearest"})});
document.querySelectorAll("[data-soup-story-act]").forEach(b=>b.onclick=()=>act("story",{operation:b.dataset.soupStoryAct,id:SOUP_STORY.id}));
document.querySelectorAll("[data-soup-story-go]").forEach(b=>b.onclick=()=>{const n=W?.npcs.find(n=>n.id===SOUP_STORY.npc);if(n&&!busy&&!playerTraveling()){setView("follow");act("move",{x:n.x,y:n.y})}});
document.querySelectorAll("[data-soup-story-recipe]").forEach(b=>b.onclick=()=>{setTab("bag");document.querySelector('[data-recipe-card="riverSoup"]')?.scrollIntoView({block:"nearest"})});
document.querySelectorAll("[data-forest-story-act]").forEach(b=>b.onclick=()=>act("story",{operation:b.dataset.forestStoryAct,id:FOREST_STORY.id}));
document.querySelectorAll("[data-home-story-act]").forEach(b=>b.onclick=()=>act("story",{operation:b.dataset.homeStoryAct,id:HOME_STORY.id}));
document.querySelectorAll("[data-home-story-go]").forEach(b=>b.onclick=()=>{trackQuest("home");goTracked()});
document.querySelectorAll("[data-postcard-act]").forEach(b=>b.onclick=()=>act("story",{operation:b.dataset.postcardAct,id:POSTCARD_STORY.id,scenes:postcardSelections[worldMode].slice()}));
document.querySelectorAll("[data-postcard-go]").forEach(b=>b.onclick=()=>{trackQuest("postcard");goTracked()});
document.querySelectorAll("[data-story-action]").forEach(b=>b.onclick=()=>act("story",{operation:b.dataset.storyAction,id:STORY.id}));
document.querySelectorAll("[data-story-go]").forEach(b=>b.onclick=()=>{trackQuest("story");goTracked()});
document.querySelectorAll("[data-daily-go]").forEach(b=>b.onclick=()=>{trackQuest("daily");goTracked()});
document.querySelectorAll("[data-home-rest]").forEach(b=>b.onclick=()=>{if(!W||worldMode!=="private"||mode!=="rule"||busy||playerTraveling()||heldKeys.size)return;const v=homeRestView(W);if(!v.available)return;setFreePaused(true);stopAuto();act("homeRest",{targetAt:v.targetAt})});
document.querySelectorAll("[data-house-go]").forEach(b=>b.onclick=()=>goHouse(b.dataset.houseGo));
document.querySelectorAll("[data-pet-perch-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const [id,target]=b.dataset.petPerchGo.split(":"),s=PET_PERCH_STATIONS.find(s=>s.id===id);if(s&&["perch","call"].includes(target)){setView("follow");act("move",s[target])}});
document.querySelectorAll("[data-pet-perch-start]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size)act("pet",{operation:"perchStart",station:b.dataset.petPerchStart,minute:W.minute})});
document.querySelectorAll("[data-pet-perch-recall]").forEach(b=>b.onclick=()=>{const a=W&&petPerchActive(W);if(a&&!busy&&!playerTraveling()&&!heldKeys.size)act("pet",{operation:"perchRecall",station:b.dataset.petPerchRecall,startId:a.startId,minute:W.minute})});
document.querySelectorAll("[data-pet-perch-cancel]").forEach(b=>b.onclick=()=>{const a=W&&petPerchActive(W);if(a&&!busy&&!playerTraveling()&&!heldKeys.size)act("pet",{operation:"perchCancel",startId:a.startId})});
document.querySelectorAll("[data-pet]").forEach(b=>b.onclick=()=>act("pet",{operation:b.dataset.pet}));
document.querySelectorAll("[data-pet-scene]").forEach(b=>b.onclick=()=>act("pet",{operation:"scene",place:b.dataset.petScene}));
document.querySelectorAll("[data-pet-plan-toggle]").forEach(b=>b.onclick=()=>{petRouteHome=!petRouteHome;renderPanel()});
document.querySelectorAll("[data-pet-plan-next]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const next=cachedPetRoute(W)?.next;if(next?.steps){setView("follow");act("move",next.point)}});

document.querySelectorAll("[data-pet-go]").forEach(b=>b.onclick=()=>{const point=sites[b.dataset.petGo],path=point?mapLegalRadiusRoute(W.player,point,3):null,d=path?.at(-1);if(d&&!busy&&!playerTraveling()&&!heldKeys.size){setView("follow");act("move",d)}});

document.querySelectorAll("[data-chest-op]").forEach(b=>b.onclick=()=>act("house",{operation:b.dataset.chestOp,item:b.dataset.chestItem,quantity:Number(b.dataset.chestQuantity)}));
document.querySelectorAll("[data-gather-go]").forEach(b=>b.onclick=()=>goGather(b.dataset.gatherGo));
document.querySelectorAll("[data-gather]").forEach(b=>b.onclick=()=>act("gather",{node:b.dataset.gather}));
$("homePhotoWallChoices")?.addEventListener("toggle",e=>{homePhotoWallOpen=e.target.open});
document.querySelectorAll("[data-home-photo-display]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const v=homePortraitWallView(W),r=v.records.find(r=>r.id===b.dataset.homePhotoDisplay),slot=b.dataset.homePhotoSlot;if(v.near&&r&&HOME_PORTRAIT_SLOTS.includes(slot)&&!Object.values(v.slots).some(s=>s?.id===r.id))act("house",{operation:"portraitDisplay",slot,id:r.id,portraitId:r.eventId,displayId:v.slots[slot]?.eventId??null})});
document.querySelectorAll("[data-home-photo-clear]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const v=homePortraitWallView(W),slot=b.dataset.homePhotoClear,r=v.slots[slot];if(v.near&&r)act("house",{operation:"portraitClear",slot,displayId:r.eventId})});
document.querySelectorAll("[data-medal-go]").forEach(b=>b.onclick=()=>{const target={fishRelease:["fish","fishReleasePanel"],tideSurvey:["nature","tideSurveyPanel"],farmStudy:["farm","farmStudyPanel"]}[b.dataset.medalGo];if(target){setTab(target[0]);document.getElementById(target[1])?.scrollIntoView({block:"nearest"})}});
document.querySelectorAll("[data-medal-shelf-open]").forEach(b=>b.onclick=()=>{setTab("house");document.getElementById("medalShelfPanel")?.scrollIntoView({block:"nearest"})});
document.querySelectorAll("[data-medal-shelf-slot]").forEach(b=>b.onclick=()=>{medalShelfSlot=Number(b.dataset.medalShelfSlot);renderPanel()});
document.querySelectorAll("[data-medal-shelf-display]").forEach(b=>b.onclick=()=>act("house",{operation:"medalDisplay",slot:medalShelfSlot,medal:b.dataset.medalShelfDisplay}));
document.querySelectorAll("[data-medal-shelf-clear]").forEach(b=>b.onclick=()=>act("house",{operation:"medalClear",slot:medalShelfSlot}));
document.querySelectorAll("[data-tank-stock]").forEach(b=>b.onclick=()=>act("house",{operation:"tankStock",item:b.dataset.tankStock,quantity:1}));
document.querySelectorAll("[data-tank-withdraw]").forEach(b=>b.onclick=()=>act("house",{operation:"tankWithdraw",item:b.dataset.tankWithdraw,quantity:1}));
document.querySelectorAll("[data-house-craft]").forEach(b=>b.onclick=()=>act("house",{operation:"craft",item:b.dataset.houseCraft}));
document.querySelectorAll("[data-house-buy]").forEach(b=>b.onclick=()=>act("house",{operation:"buy",item:b.dataset.houseBuy}));
document.querySelectorAll("[data-house-tool]").forEach(b=>b.onclick=()=>selectHouseTool(b.dataset.houseTool));
if($("cancelHouseMove"))$("cancelHouseMove").onclick=()=>{houseMoveSelection=null;renderPanel()};
document.querySelectorAll("[data-house-x]").forEach(b=>b.onclick=()=>selectHouseCell(Number(b.dataset.houseX),Number(b.dataset.houseY),b.dataset.houseItem||null));
document.querySelectorAll("[data-collection-tab]").forEach(b=>b.onclick=()=>setTab(b.dataset.collectionTab));
document.querySelectorAll("[data-explore-filter]").forEach(b=>b.onclick=()=>{exploreFilter=b.dataset.exploreFilter;renderPanel()});
if($("passportPlanChoice"))$("passportPlanChoice").onchange=()=>{passportPlanCandidate[worldMode]=$("passportPlanChoice").value};
document.querySelectorAll("[data-passport-plan-add]").forEach(b=>b.onclick=()=>{if(!W)return;const id=$("passportPlanChoice")?.value,ids=passportPlanSelection();if(ids.length<4&&Object.hasOwn(sites,id)&&!ids.includes(id)&&!explorationHistory(W.player).some(r=>r.id===id)){savePassportPlan([...ids,id]);renderPanel()}});
document.querySelectorAll("[data-passport-plan-remove]").forEach(b=>b.onclick=()=>{savePassportPlan(passportPlanSelection().filter(id=>id!==b.dataset.passportPlanRemove));renderPanel()});
document.querySelectorAll("[data-passport-plan-clear]").forEach(b=>b.onclick=()=>{savePassportPlan([]);renderPanel()});
document.querySelectorAll("[data-passport-plan-next]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const next=cachedPassportPlan(W)?.next;if(next?.steps){setView("follow");act("move",next.point)}});
document.querySelectorAll("[data-passport-plan-stamp]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const next=cachedPassportPlan(W)?.next;if(next?.place===b.dataset.passportPlanStamp&&landmarkNear(W.player,next.place))act("explore",{place:next.place})});
document.querySelectorAll("[data-explore-go]").forEach(b=>b.onclick=()=>goExplore(b.dataset.exploreGo));
document.querySelectorAll("[data-exhibit-place]").forEach(b=>b.onclick=()=>{if(!busy&&!playerTraveling()&&!heldKeys.size)act("artistExhibit",{place:b.dataset.exhibitPlace,exhibitId:Number(b.dataset.exhibitId)})});
document.querySelectorAll("[data-explore-stamp]").forEach(b=>b.onclick=()=>{if(!playerTraveling())act("explore",{place:b.dataset.exploreStamp})});
document.querySelectorAll("[data-friendship-moment]").forEach(b=>b.onclick=()=>{if(!busy&&!playerTraveling())act("friendshipMoment",{npc:selected,choice:b.dataset.friendshipMoment})});
document.querySelectorAll("[data-open-friendship-mail]").forEach(b=>b.onclick=()=>setTab("mail"));
document.querySelectorAll("[data-mail-go]").forEach(b=>b.onclick=goMailOffice);
if($("parcelRecipient"))$("parcelRecipient").onchange=()=>{parcelRecipient=$("parcelRecipient").value;renderPanel()};
if($("parcelItem"))$("parcelItem").onchange=()=>{parcelItem=$("parcelItem").value;renderPanel()};
document.querySelectorAll("[data-parcel-sync]").forEach(b=>b.onclick=getState);
document.querySelectorAll("[data-parcel-send]").forEach(b=>b.onclick=async()=>{if(!busy&&!playerTraveling()&&parcelRecipient&&parcelItem&&W?.parcels){if(await act("travelerParcel",{operation:"send",target:parcelRecipient,item:parcelItem,day:W.parcels.day})){parcelRecipient="";parcelItem="";renderPanel()}}});
document.querySelectorAll("[data-parcel-operation]").forEach(b=>b.onclick=()=>{if(!busy&&!playerTraveling()&&worldMode==="public")act("travelerParcel",{operation:b.dataset.parcelOperation,id:b.dataset.parcelId,...(b.dataset.parcelNote?{note:b.dataset.parcelNote}:{})})});

document.querySelectorAll("[data-open-postal-bulletin]").forEach(b=>b.onclick=()=>{setTab("mail");document.getElementById("postalBulletin")?.scrollIntoView({block:"nearest"})});
document.querySelectorAll("[data-opportunity-open]").forEach(b=>b.onclick=()=>{if(W){const r=currentOpportunityView(W,true).rows.find(r=>r.id===b.dataset.opportunityOpen);if(r)openOpportunity(r);else{show("这个活动的条件已经变化，请查看新清单。");renderPanel()}}});
document.querySelectorAll("[data-opportunity-go]").forEach(b=>b.onclick=async()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const r=currentOpportunityView(W,true).rows.find(r=>r.id===b.dataset.opportunityGo),epoch=worldEpoch;if(!r){show("这个活动的条件已经变化，请重新选择。");renderPanel();return}if(!r.steps){openOpportunity(r);return}setView("follow");if(await act("move",r.path.at(-1))&&epoch===worldEpoch)openOpportunity(r)});
document.querySelectorAll("[data-opportunity-expand]").forEach(b=>b.onclick=()=>{if(opportunityExpanded.has(worldMode))opportunityExpanded.delete(worldMode);else opportunityExpanded.add(worldMode);renderPanel()});
document.querySelectorAll("[data-circuit-open]").forEach(b=>b.onclick=()=>{setTab("house");$("workshopCircuitPanel")?.scrollIntoView({block:"nearest"})});
document.querySelectorAll("[data-circuit-go]").forEach(b=>b.onclick=()=>goExplore("workshop"));
document.querySelectorAll("[data-circuit-act]").forEach(b=>b.onclick=()=>doWorkshopCircuit(b));
document.querySelectorAll("[data-post-sort-history]").forEach(d=>{const key=d.dataset.postSortHistory;d.querySelector("summary").onclick=e=>{e.preventDefault();const open=!postSortHistoryOpen.has(key);if(open)postSortHistoryOpen.add(key);else postSortHistoryOpen.delete(key);d.open=open}});
document.querySelectorAll("[data-post-sort-go]").forEach(b=>b.onclick=()=>goMailOffice());
document.querySelectorAll("[data-post-sort-start]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size){const v=postSortView(W);if(v.near&&!v.record&&!v.damaged)act("postSort",{operation:"start",day:v.day})}});
document.querySelectorAll("[data-post-sort-bin]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()&&!heldKeys.size){const v=postSortView(W);if(v.near&&v.letter&&!v.damaged)act("postSort",{operation:"sort",day:v.day,index:v.letter.index,errors:v.record.errors,destination:b.dataset.postSortBin})}});
document.querySelectorAll("[data-postal-review-go]").forEach(b=>b.onclick=()=>{const v=postalReviewView(W),p=v.path?.at(-1);if(p&&!busy&&!playerTraveling()&&!heldKeys.size){setView("follow");act("move",p)}});
document.querySelectorAll("[data-postal-review]").forEach(b=>b.onclick=()=>act("postalReview",{operation:b.dataset.postalReview,...(b.dataset.issueId?{issueId:Number(b.dataset.issueId)}:{}),...(b.dataset.reviewPlace?{place:b.dataset.reviewPlace,stopEventId:Number(b.dataset.stopId)}:{})}));
document.querySelectorAll("[data-courier]").forEach(b=>b.onclick=()=>{if(!busy&&!playerTraveling()&&!heldKeys.size){const operation=b.dataset.courier,id=b.dataset.courierId;if(operation==="approach"){setView("follow");act("courierApproach",{id})}else act("courier",{id,operation})}});
document.querySelectorAll("[data-mail-collect]").forEach(b=>b.onclick=()=>{if(!playerTraveling())act("mail",{operation:"collect",id:b.dataset.mailCollect})});
document.querySelectorAll("[data-mail-read]").forEach(b=>b.onclick=()=>act("mail",{operation:"read",id:b.dataset.mailRead}));
document.querySelectorAll("[data-mail-approach]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling())return;const l=mailView(W).letters.find(l=>l.id===b.dataset.mailApproach),v=mailReplyOpportunity(W,l);if(v?.target){setView("follow");act("move",v.target)}});
document.querySelectorAll("[data-mail-reply]").forEach(b=>b.onclick=()=>{if(!playerTraveling())act("mail",{operation:"reply",id:b.dataset.mailReply})});

document.querySelectorAll("[data-open-fish]").forEach(b=>b.onclick=()=>setTab("fish"));
if($("aquariumGo"))$("aquariumGo").onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;setView("follow");act("move",{x:sites.harbor.x,y:sites.harbor.y})};
document.querySelectorAll("[data-garden-resident]").forEach(b=>b.onclick=()=>{selected=b.dataset.gardenResident;draft="";setTab("people")});
document.querySelectorAll("[data-star-atlas-id]").forEach(b=>b.onclick=()=>{if(!W||worldMode!=="public"||busy||playerTraveling()||heldKeys.size)return;const r=W.starAtlas?.charts.find(r=>r.id===b.dataset.starAtlasId);if(r?.canContribute)act("starAtlas",{operation:"contribute",id:r.id,observationEventId:r.observationEventId})});
document.querySelectorAll("[data-star-atlas-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const path=mapLegalRadiusRoute(W.player,sites.observatory,3);if(path?.length){setView("follow");act("move",path.at(-1))}});
document.querySelectorAll("[data-star-atlas-observe]").forEach(b=>b.onclick=()=>{if(W&&!busy&&!playerTraveling()){setTab("nature");$("starChartPanel")?.scrollIntoView({block:"start"})}});
document.querySelectorAll("[data-reader-shelf-book]").forEach(b=>b.onclick=()=>{if(!W||worldMode!=="public"||busy||playerTraveling()||heldKeys.size)return;const r=W.readerShelf?.books.find(r=>r.id===b.dataset.readerShelfBook);if(r?.canRecommend&&r.themes.some(t=>t.id===b.dataset.readerShelfTheme))act("readerShelf",{operation:"recommend",book:r.id,theme:b.dataset.readerShelfTheme,returnEventId:r.returnEventId})});
document.querySelectorAll("[data-reader-shelf-library]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const path=mapLegalRadiusRoute(W.player,sites.library,3);if(path?.length){setView("follow");act("move",path.at(-1))}});
document.querySelectorAll("[data-reader-shelf-passport]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling())return;guidePlace="library";$("placeSelect").value="library";setTab("place");$("libraryTrail")?.scrollIntoView({block:"start"})});
document.querySelectorAll("[data-mosaic-go]").forEach(b=>b.onclick=()=>{if(!W||worldMode!=="public"||busy||playerTraveling())return;const path=mapLegalRadiusRoute(W.player,COAST_MOSAIC,3);if(path?.length){setView("follow");act("move",path.at(-1))}});
document.querySelectorAll("[data-flower-stand-go]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const path=mapLegalRadiusRoute(W.player,FLOWER_STAND,3);if(path?.length){setView("follow");act("move",path.at(-1))}});
document.querySelectorAll("[data-flower-stand-donate]").forEach(b=>b.onclick=()=>{const item=b.dataset.flowerStandDonate;if(worldMode==="public"&&!busy&&!playerTraveling()&&!heldKeys.size&&W?.flowerStand?.slots.some(s=>s.item===item&&s.canDonate))act("flowerStand",{item,quantity:1})});
document.querySelectorAll("[data-mosaic-donate]").forEach(b=>b.onclick=()=>{if(W?.coastMosaic?.canDonate&&worldMode==="public"&&!busy&&!playerTraveling())act("coastMosaic",{quantity:1})});
document.querySelectorAll("[data-soup-coop-go]").forEach(b=>b.onclick=()=>{if(!W||worldMode!=="public"||busy||playerTraveling()||heldKeys.size)return;const path=mapLegalRadiusRoute(W.player,sites.cafe,3);if(path?.length){setView("follow");act("move",path.at(-1))}});
document.querySelectorAll("[data-soup-coop]").forEach(b=>b.onclick=()=>{if(!W||worldMode!=="public"||busy||playerTraveling()||heldKeys.size)return;const v=W.communitySoup;act("communitySoup",{operation:b.dataset.soupCoop,item:b.dataset.item,eventId:v.eventId,day:v.day,quantity:1})});
document.querySelectorAll("[data-garden-go]").forEach(b=>b.onclick=()=>{if(!W||worldMode!=="public"||busy||playerTraveling()||heldKeys.size)return;const path=mapLegalRadiusRoute(W.player,COMMUNITY_GARDEN,3);if(path?.length){setView("follow");act("move",path.at(-1))}});
document.querySelectorAll("[data-garden-op]").forEach(b=>b.onclick=()=>{if(!W||worldMode!=="public"||busy||playerTraveling()||heldKeys.size)return;const v=W.communityGarden;act("communityGarden",{day:v.day,operation:b.dataset.gardenOp,plantEventId:v.plantEventId})});
document.querySelectorAll("[data-open-fish-basket]").forEach(b=>b.onclick=()=>{setTab("coop");document.getElementById("fishBasketHeading")?.scrollIntoView({block:"nearest"})});
document.querySelectorAll("[data-basket-go]").forEach(b=>b.onclick=()=>{if(!W||worldMode!=="public"||busy||playerTraveling()||heldKeys.size)return;const path=mapLegalRadiusRoute(W.player,TRAVELER_BASKET,3);if(path?.length){setView("follow");act("move",path.at(-1))}});
document.querySelectorAll("[data-basket-op]").forEach(b=>b.onclick=()=>{if(!W||worldMode!=="public"||busy||playerTraveling()||heldKeys.size)return;const v=travelerBasketView(W),e=v.entries.find(e=>e.id===b.dataset.basketItem),op=b.dataset.basketOp;if(e&&(op==="deposit"?e.canDeposit:op==="take"&&e.canTake))act("travelerBasket",{day:v.day,operation:op,item:e.id,quantity:1})});
document.querySelectorAll("[data-trail-resident]").forEach(b=>b.onclick=()=>{const id=b.dataset.trailResident;if(W?.npcs.some(n=>n.id===id)){selected=id;draft="";setTab("people")}});
document.querySelectorAll("[data-trail-go]").forEach(b=>b.onclick=()=>goTrail(b.dataset.trailGo));
document.querySelectorAll("[data-trail-install]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const v=trailView(W),slot=v.entries.find(e=>e.id===b.dataset.trailInstall);if(slot?.near&&!slot.record&&v.available)act("trailInstall",{slot:slot.id})});
document.querySelectorAll("[data-aquarium-donate]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const view=aquariumView(W),entry=view.entries.find(e=>e.id===b.dataset.aquariumDonate);if(view.near&&entry&&!entry.record&&entry.held)act("aquariumDonate",{item:entry.id})});
document.querySelectorAll("[data-fish-go]").forEach(b=>b.onclick=()=>goFishing(b.dataset.fishGo));
document.querySelectorAll("[data-harbor-watch]").forEach(b=>b.onclick=()=>act("harborWatch",{operation:"open"}));
document.querySelectorAll("[data-harbor-witness]").forEach(b=>b.onclick=()=>act("harborWitness",{operation:b.dataset.harborWitness,...(b.dataset.castId?{castEventId:Number(b.dataset.castId)}:{}),...(b.dataset.releaseId?{releaseEventId:Number(b.dataset.releaseId)}:{})}));

document.querySelectorAll("[data-fish-outing]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling()||heldKeys.size)return;const v=summerFishingOuting(W);if(v?.canVisit&&v.garden.length){const d=v.garden.at(-1);setView("follow");act("move",{x:d.x,y:d.y})}});
document.querySelectorAll("[data-fish-action]").forEach(b=>b.onclick=()=>act("fish",{operation:b.dataset.fishAction,spot:b.dataset.spot,item:b.dataset.item,...(b.dataset.bait?{bait:b.dataset.bait}:{})}));
document.querySelectorAll("[data-open-bag]").forEach(b=>b.onclick=()=>setTab("bag"));
document.querySelectorAll("[data-open-quests]").forEach(b=>b.onclick=()=>setTab("quests"));
if($("chatlog"))$("chatlog").scrollTop=$("chatlog").scrollHeight;
if($("chatMessage"))$("chatMessage").oninput=e=>draft=e.target.value;
if($("chatForm"))$("chatForm").onsubmit=async e=>{e.preventDefault();const val=draft.trim();if(!val)return;const ok=await act("chat",{npc:n.id,message:val,mode});if(ok){draft="";renderPanel()}};
}
// The rule/intent engine keeps ticking independently while one asynchronous
// paid plan is in flight. Only an explicitly started visible AI loop may plan.
function canAutoLife(){return !!(W&&auto&&!busy&&!keyPosition&&!heldKeys.size&&!document.hidden&&!worldPageSuspended&&!editing()&&!$("newDialog").open&&!$("quickDialog").open)}
async function autoTick(){
 if(!canAutoLife()||autoRecovery&&Date.now()<autoRecovery.due)return;
 const epoch=worldEpoch,generation=autoGeneration,recovering=!!autoRecovery;
 const current=()=>epoch===worldEpoch&&generation===autoGeneration&&!!auto&&!document.hidden;
 busy=true;setControls();let status=0;
 try{
  const path=recovering?"/api/state?world="+worldMode:"/api/action";
  const options=recovering?{cache:"no-store"}:{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"ruleStep",automatic:true,revision:rev,playerRevision:playerRev,world:worldMode})};
  const response=await fetch(path,{...options,signal:AbortSignal.timeout(10000)});status=response.status;
  if(!current())return;
  if(!response.ok){
   if(transientAutoStatus(status)){scheduleAutoRecovery(status);return}
   let error;try{error=(await response.json()).error}catch{}
   if(!current())return;
   if(mode==="ai")mode="rule";
   autoBlocked=true;stopAuto((error||"小镇暂时无法连接")+"。请检查登录状态，点击免费自动生活重试。");
   $("save").textContent="连接失败 · 尚未同步";
   return;
  }
  const j=await response.json();
  if(!current())return;
  if(!j?.world?.player||!Array.isArray(j.world.npcs)||!Number.isSafeInteger(j.revision))throw Error("无效存档响应");
  apply(j);autoRecovery=null;autoBlocked=false;
  $("save").textContent="云端存档已同步";
  if(recovering)show("已重新同步小镇，免费生活将在下一拍继续。");
 }catch(e){if(current())scheduleAutoRecovery(transientAutoStatus(status)?status:0)}
 finally{busy=false;setControls();if(W&&!editing())renderUI();resumeVisibleFree()}
}
// A provider response, accepted game intentions and actual execution are
// different facts. No budget changes or extra calls are made to report them.
function formatPlanOutcome(j){
 const valid=n=>Number.isSafeInteger(n)&&n>=0,u=j?.usage||{},o=j?.planOutcome;
 const usage="本次请求 "+(valid(u.total)?u.total+" tokens":"总量未返回")+
  (valid(u.input)&&valid(u.output)?"（输入 "+u.input+" / 输出 "+u.output+"）":"");
 if(!j?.planReady)return "本次模型结果未应用 · 小镇继续生活。"+usage;
 if(!o||!valid(o.residentCount)||!valid(o.acceptedResidents)||!valid(o.fallbackResidents)||o.acceptedResidents+o.fallbackResidents!==o.residentCount)
  return "模型请求已返回，居民意图采纳数未确认。"+usage;
 const parts=[o.acceptedResidents===0?"本次未生成有效居民行动（0/"+o.residentCount+"）":"有效居民行动 "+o.acceptedResidents+"/"+o.residentCount+"（已校验）",
  o.acceptedResidents===0?o.fallbackResidents+" 位居民使用规则补全":o.fallbackResidents+" 位规则补全"];
 if(o.commission===true)parts.push("已锁定明日委托");
 const hints=[o.meetingCandidate===true?"会面":null,o.exchangeCandidate===true?"对话":null,o.shoppingCandidate===true?"购物":null,valid(o.agendaCount)&&o.agendaCount>0?"两站行程":null].filter(Boolean);
 if(hints.length)parts.push("暂存"+hints.join("／")+"建议，仍须引擎核验");
 if(j.advanced===true){
  if(valid(o.executedResidents)&&o.executedResidents<=o.residentCount)parts.push("本节拍未转规则补全 "+o.executedResidents+"/"+o.residentCount+" 位，实际行动见居民档案");
  else parts.push("已推进一拍，实际执行查看居民档案");
 }else if(o.acceptedResidents>0||hints.length)parts.push("返回时等待下一次生活推进，最新行动见居民档案");
 else parts.push("NPC 本轮继续规则模拟");
 return parts.join(" · ")+"。"+usage;
}
function reportPlanOutcome(j){
 const receipt=formatPlanOutcome(j),el=$("planResult");
 if(el){el.textContent="最近一次本机规划："+receipt;el.hidden=false}
 show(receipt+(model.quotaReached?" · 已达上限，继续免费模式":""));
}
async function autoPlanTick(){
 if(!canAutoLife()||mode!=="ai"||!planTimer||planPending||!model.canUseAI||!model.configured||model.quotaReached||Date.now()-lastPlanAttempt<120000)return;
 const epoch=worldEpoch,generation=autoGeneration;lastPlanAttempt=Date.now();planPending=true;setControls();
 try{
  const r=await fetch("/api/action",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"aiPlan",revision:rev,playerRevision:playerRev,world:worldMode})});
  const j=await r.json();
  if(epoch!==worldEpoch||generation!==autoGeneration||document.hidden)return;
  if(!r.ok){
   mode="rule";stopPlanTimer();show(r.status===429?"今日模型额度已用尽，继续免费生活。":(j.error||"AI 规划暂时失败")+"，继续免费生活。",true);
  }else if(j.skipped&&Number.isFinite(j.retryAfterMs)){
   // Align a joining visitor with the shared server clock, never with a second paid schedule.
   lastPlanAttempt=Date.now()-120000+Math.max(5000,Math.min(120000,j.retryAfterMs));
  }else if(j.usage){
   reportPlanOutcome(j);
  }
  // Never replace a player's more recent move with the response snapshot.
  // The normal free tick / state poll will also refresh pending plan and quota.
  if(!busy&&!keyPosition&&!editing())await getState();
 }catch(e){if(epoch===worldEpoch&&generation===autoGeneration&&!document.hidden){mode="rule";stopPlanTimer();show("AI 规划暂不可用，继续免费生活。")}}
 finally{planPending=false;setControls();if(W&&epoch===worldEpoch&&!editing()&&!busy)renderUI()}
}
function startAuto({explicit=false}={}){
 if(!W||auto||busy||document.hidden||worldPageSuspended)return;
 if(mode==="ai"&&!explicit)return;
 if(!explicit&&autoBlocked)return;
 if(mode==="ai"&&(!model.configured||!model.canUseAI||model.quotaReached)){show("当前模型不可用或额度已满");return}
 if(mode==="rule"){
  if(!explicit&&freePaused)return;
  if(explicit){setFreePaused(false);if(autoBlocked||autoRecovery){autoBlocked=false;autoRecovery={failures:0,due:0}}}
 }
 resumeFreeWhenIdle=false;
 auto=setInterval(autoTick,7000);
 if(mode==="ai"){lastPlanAttempt=0;planTimer=setInterval(autoPlanTick,1000);show("AI 自动生活：NPC 每 7 秒推进；模型约每 2 分钟规划，不阻塞走动。")}
 setControls();autoTick();
}
$("sync").onclick=getState;
$("retryWorld").onclick=()=>loadPendingWorld({manual:true});
async function switchWorld(next){
 if(busy||keyPosition||!["public","private"].includes(next))return;
 if(next===worldMode){if(!W)return loadPendingWorld({manual:true});return}
 resetWorldLoad();gameFollowBottomPad=0;releaseKeys();stopAuto();autoBlocked=false;clearLifeEvent();clearDestinationFinder(true);clearSameRoute();clearHouseMove();clearFarmRainMode();journalResident="all";closeGameFarm();if(typeof closeGameFish==="function")closeGameFish();if(typeof closeGameCook==="function")closeGameCook();gameFarmFX=null;clearQuickDrafts();if(typeof resetAdventureUI==="function")resetAdventureUI();worldEpoch++;presenceData=null;publicMessages=[];chatFetchTime=0;clearVisitorMeetup();worldMode=next;mode="rule";mapConversationPreview=null;mapGreetingPlaybackState=null;if(typeof updateNearbyGreetingCue==="function")updateNearbyGreetingCue(null);W=null;const oldPlan=$("planResult");if(oldPlan){oldPlan.hidden=true;oldPlan.textContent=""}clearEmoteEffects();model={};draft="";bookmarkDraft="";if(mapView==="resident")setView("overview");trackedQuest=loadQuestTracking();navKey="";navCache=null;wasWalking=false;renderPos={};walkRoutes={};updateNavigation();$("content").innerHTML="";$("residentLocate").disabled=true;$("locateResident").disabled=true;setControls();
 return loadPendingWorld();
}
$("worldPublic").onclick=()=>switchWorld("public");
$("worldPrivate").onclick=()=>switchWorld("private");
setInterval(()=>{if(worldMode==="public"&&W&&!document.hidden&&!worldPageSuspended&&!busy&&!autoBlocked&&(!auto||!autoRecovery)&&!keyPosition&&!heldKeys.size&&!$("newDialog").open&&($("quickDialog").open||!editing()))getState()},3500);
setInterval(pollPresence,1000);
setInterval(pollPublicChat,2000);
$("step").onclick=()=>act(mode==="ai"?"aiStep":"ruleStep");
$("modeAI").onclick=()=>{if(!model.canUseAI||model.quotaReached){show("模型不可用或今日额度已满。");return}stopAuto();mode="ai";renderUI();setControls();show("真实大模型已选中；点击 AI 推进或 AI 自动生活才消耗额度。")};
$("modeRule").onclick=()=>{stopAuto(undefined,{preserveRecovery:!!autoRecovery});mode="rule";renderUI();setControls();startAuto({explicit:true})};
$("play").onclick=()=>startAuto({explicit:true});
$("pause").onclick=()=>{if(mode==="rule"){setFreePaused(true);if(busy||autoRecovery)autoRecovery={failures:0,due:0}}stopAuto("自动生活已暂停",{preserveRecovery:mode==="rule"})};
document.addEventListener("visibilitychange",()=>{
 if(document.hidden){
  clearWorldLoadRetry();
  // An in-flight tick might still complete at the server while hidden.
  if(auto&&mode==="rule")autoRecovery={failures:0,due:0};
  stopAuto(undefined,{preserveRecovery:true});
 }else visibleWorldResume();
});
window.addEventListener("pagehide",()=>{worldPageSuspended=true;clearWorldLoadRetry();if(auto&&mode==="rule")autoRecovery={failures:0,due:0};stopAuto(undefined,{preserveRecovery:true})});
window.addEventListener("pageshow",e=>{worldPageSuspended=false;if(e.persisted)visibleWorldResume()});
$("addNpc").onclick=()=>{$("creationPrivacy").textContent=worldMode==="public"?"公共居民的名字和性格对其他玩家可见。请使用虚构设定，不要填写个人隐私信息。":"个人小镇居民仅你可见。";$("newDialog").showModal()};$("cancelNew").onclick=()=>$("newDialog").close();$("newForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),ok=await act("create",{name:f.get("name"),personality:f.get("personality")});if(ok){$("newDialog").close();e.target.reset()}};
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
document.querySelectorAll("[data-tab-group]").forEach(b=>b.onclick=()=>setCategory(b.dataset.tabGroup));
syncTabSelection(tab);
/* Pixel world, all art is drawn locally from original geometric primitives. */
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function rnd(x,y){let z=(x*92837111+y*689287499)>>>0;z=(z^(z>>>13))*1274126177;return ((z^(z>>>16))>>>0)%1000/1000}
function sprite(g,x,y,n,scale=2,pose=null,activity=null,frame=0,gear=null,cargo=null){g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);let color=n.color||"#e2cd8c",accent=n.accent||"#9e8148",isPlayer=n.id==="player"||n.id?.startsWith("remote-");
const facing=pose?.facing||"south",side=facing==="east"||facing==="west",back=facing==="north",walking=pose?.step||0;
if(gear?.splash){const side=walking>=0?1:-1;rect(g,side*9-2,10,5,1,"#8fc8dc");rect(g,-side*10,8,2,2,"#a9d9ed");rect(g,side*14,7,2,2,"#b9e7ea")}
rect(g,-7,8,14,2,"#213c36");g.translate(0,-(pose?.lift||0));if(facing==="west")g.scale(-1,1);
if(n.id==="bai"){rect(g,-10,-4,5,8,accent);rect(g,5,-4,5,8,accent);rect(g,-8,-7,4,4,color);rect(g,4,-7,4,4,color);rect(g,7,3,5,3,color);rect(g,10,1,2,3,accent)}
if(n.id==="lan"){rect(g,6,4,6,3,accent);rect(g,10,2,3,5,color)}
// Side steps extend along the travel axis; front/back steps alternate in depth.
if(pose?.seated){rect(g,-6,4,12,3,"#343746");rect(g,-5,7,4,2,"#343746");rect(g,1,7,4,2,"#343746")}
else if(side){rect(g,-3-walking,5,4,4,"#343746");rect(g,1+walking,5,4,4,"#343746")}
else{rect(g,-5,5+walking,4,4,"#343746");rect(g,1,5-walking,4,4,"#343746")}
rect(g,side?-4:-6,-2,side?9:12,8,accent);rect(g,side?-3:-4,-2,side?7:8,8,color);rect(g,side?-3:-4,-2,side?7:8,1,"#fff1cb");rect(g,-3,4,6,1,accent);
if(side){rect(g,-2-walking,-1,3,5,"#f9d6bc");rect(g,-1-walking,0,2,3,accent)}
else{if(!back)rect(g,-1,0,2,5,accent);rect(g,-7,-1-walking,3,5,"#f9d6bc");rect(g,4,-1+walking,3,5,"#f9d6bc")}
rect(g,-7,-12,14,11,"#4d4c59");rect(g,-6,-13,12,10,color);rect(g,-8,-10,3,8,color);rect(g,5,-10,3,8,color);
if(back){rect(g,-5,-10,10,8,color);rect(g,-5,-3,10,1,accent);rect(g,-5,-12,7,1,"#fff4d2")}
else if(side){rect(g,1,-9,6,7,"#f9dfca");rect(g,6,-6,2,2,"#f9dfca");rect(g,3,-7,2,3,isPlayer?"#414356":accent);rect(g,3,-7,1,1,"#fff");rect(g,4,-4,2,1,"#e6a29a");rect(g,-4,-11,9,2,color);rect(g,-5,-12,7,1,"#fff4d2")}
else{rect(g,-4,-9,8,7,"#f9dfca");rect(g,-4,-7,2,3,isPlayer?"#414356":accent);rect(g,2,-7,2,3,isPlayer?"#414356":accent);rect(g,-4,-7,1,1,"#fff");rect(g,2,-7,1,1,"#fff");rect(g,-1,-3,2,1,"#bd7c7b");rect(g,-4,-4,2,1,"#e6a29a");rect(g,2,-4,2,1,"#e6a29a");rect(g,-4,-11,8,2,color);rect(g,-5,-12,7,1,"#fff4d2")}
if(n.id==="bai"){rect(g,-8,-16,3,5,"#e8dafa");rect(g,5,-16,3,5,"#e8dafa");rect(g,-8,-16,2,2,accent);rect(g,6,-16,2,2,accent)}
if(n.id==="lan"){rect(g,-2,-16,4,4,accent);rect(g,0,-17,4,2,color);rect(g,-2,-15,5,2,color)}
// Original distinctive job silhouettes and accessories.
if(n.id==="mi"){rect(g,-6,-18,12,5,"#fff1d9");rect(g,-8,-15,16,3,"#f6e6c8");if(!back){rect(g,-4,1,8,6,"#f2e1c7");rect(g,-2,2,4,2,"#bc6e48")}}
if(n.id==="shi"){rect(g,-7,-15,14,3,"#455b74");rect(g,-9,-12,18,2,"#627b91");rect(g,-6,0,3,7,"#8c6b4c");rect(g,3,0,3,7,"#8c6b4c");rect(g,8,0,2,8,"#b7b3a0")}
if(n.id==="qing"){rect(g,-7,-16,14,4,"#ddc078");rect(g,-10,-12,20,2,"#bc9454");rect(g,-6,0,12,3,"#39764c");rect(g,8,3,4,5,"#8d653a");rect(g,8,3,4,2,"#d6b76b")}
if(n.id==="xi"){rect(g,-8,-13,16,3,"#315f8d");rect(g,-5,-16,10,3,"#f3e6c7");rect(g,7,-11,4,5,"#315f8d");if(!back){rect(g,-5,1,10,2,"#eff1d7");rect(g,-5,4,10,1,"#eff1d7")}}
if(n.id==="hui"){rect(g,-7,-17,13,4,"#96476e");rect(g,-3,-19,9,3,"#ba7195");rect(g,-8,-14,16,2,"#eac0ce");rect(g,6,2,7,5,"#ead9b2");rect(g,7,3,2,2,"#cf788c");rect(g,10,4,2,2,"#578e9c");rect(g,-8,1,3,7,"#9a6c55")}
if(n.id==="post"){rect(g,-6,-17,12,4,"#edc35d");rect(g,-9,-13,18,3,"#835738");rect(g,-2,-16,4,2,"#fbefd8");rect(g,4,0,3,8,"#8b5834");rect(g,7,1,5,6,"#a96142");rect(g,7,1,5,2,"#e1b16b");if(!back)rect(g,-5,1,7,2,"#faf0cf")}
if(n.id==="ye"){rect(g,-8,-5,4,10,"#54467e");rect(g,4,-5,4,10,"#54467e");rect(g,-8,-16,16,3,"#574975");rect(g,-4,-19,9,3,"#7a68a4");rect(g,4,-18,3,3,"#f4d88b");rect(g,8,1,3,6,"#a8d5d9")}
if(isPlayer){rect(g,-8,-13,16,3,accent);rect(g,-6,-16,12,3,color);rect(g,-4,-17,8,2,"#f8e2a3")}
// Scarves preserve all face, hair and profession silhouettes. The canopy
// sits above even tall hats and shares the character palette.
if(gear?.kind==="scarf"){
 rect(g,-6,-3,12,3,"#314d65");rect(g,-5,-3,10,2,"#b6e5f4");rect(g,back?-5:3,-1,3,6,"#6bb8d5");rect(g,back?-5:3,3,3,2,"#d7eff7");
}
if(activity)drawResidentProp(g,activity.kind,frame);
if(cargo?.phase==="transit"){g.save();g.translate(cargo.charity?-9:side?-9:back?2:-9,back?0:3);drawBreadParcel(g);if(cargo.charity){rect(g,-6,1,12,2,"#72c6a2");rect(g,-1,-1,3,6,"#b9f0d0")}g.restore()}
if(gear?.kind==="umbrella"){
 rect(g,9,-23,2,25,"#374351");rect(g,9,0,4,2,"#d1bb8d");
 // Stepped dome, contrasting panels and scalloped rim.
 rect(g,-3,-35,10,2,"#374856");rect(g,-7,-33,18,3,"#374856");
 rect(g,-12,-30,28,4,"#374856");rect(g,-15,-26,34,5,"#374856");
 rect(g,-2,-34,8,2,color);rect(g,-6,-32,16,3,color);
 rect(g,-11,-29,26,4,color);rect(g,-14,-25,32,4,accent);
 rect(g,-10,-27,7,5,accent);rect(g,1,-32,4,10,"#fff0cd");rect(g,10,-27,4,5,color);
 rect(g,-13,-21,7,2,color);rect(g,-2,-21,8,2,color);rect(g,10,-21,7,2,color);
 rect(g,1,-36,3,2,"#f2e3bd");
}
g.restore()}
// A small original wicker basket and a single glazed loaf. The same sprite
// moves with actual cargo, then appears on the café counter after delivery.
function drawBreadParcel(g){
 rect(g,-7,-3,14,10,"#5c4238");rect(g,-6,-2,12,8,"#ba8650");
 rect(g,-5,0,10,5,"#d3a565");rect(g,-5,2,10,1,"#95683d");rect(g,-3,0,1,6,"#996b46");rect(g,2,0,1,6,"#996b46");
 rect(g,-5,-6,10,5,"#f4c179");rect(g,-3,-8,6,2,"#f4c179");rect(g,-4,-5,8,3,"#dc964d");
 rect(g,-2,-6,1,2,"#fff1c8");rect(g,1,-6,1,2,"#fff1c8");
}
function drawCafeDeliveredParcel(delivery){
 if(delivery?.phase!=="cafe")return;const p=sites.cafe;
 ctx.save();ctx.translate(p.x*T+16+24,p.y*T+16+8);ctx.scale(1.45,1.45);
 rect(ctx,-9,5,18,5,"#795b46");rect(ctx,-8,5,16,2,"#d3ac78");drawBreadParcel(ctx);ctx.restore();
}
// Original small job props, drawn in the foreground at the hands. The
// two-frame task motion is decorative and never marks a task as completed.
function drawResidentProp(g,kind,frame){
 const ink="#3c4642",cream="#f7e7ba",wood="#8f603e",metal="#b8cbd0",green="#76bd74";
 g.save();g.translate(0,frame?1:0);
 // Each silhouette is constructed from pixel rectangles, not imported art.
 switch(kind){
  // Leisure equipment is distinct from paid work. No item or result is
  // implied; these small silhouettes only appear after real arrival.
  case "hobby-bai":
  case "hobby-post": // pocket travel book
   rect(g,-8,-2,16,9,ink);rect(g,-7,-1,6,7,"#fce6bf");rect(g,1,-1,6,7,"#e5c9a3");
   rect(g,-1,-2,2,9,"#a75e77");rect(g,-6,1,4,1,wood);rect(g,2,1,4,1,wood);
   rect(g,frame?2:5,-1,2,5,"#fff6d3");if(kind==="hobby-post")rect(g,3,3,2,2,"#b87453");break;
  case "hobby-cheng": // botanical field notebook
   rect(g,-8,-2,14,10,ink);rect(g,-7,-1,12,8,"#f5eac8");rect(g,-4,1,2,5,green);
   rect(g,-6,1,4,2,"#dc8caf");rect(g,0,2,3,1,wood);rect(g,4,-4+frame,2,10,"#e5ad59");break;
  case "hobby-lan": // recipe sketch, not a meal or bowl
   rect(g,-8,-2,15,10,ink);rect(g,-7,-1,13,8,cream);rect(g,-5,0,8,1,"#7b9fb0");
   rect(g,-4,2,3,2,"#90ba68");rect(g,0,3,3,2,"#db9a62");rect(g,5,-4+frame,2,9,wood);break;
  case "hobby-mi": // cloth flower-colour swatches
   rect(g,-8,-1,15,8,ink);rect(g,-7,0,13,6,cream);
   rect(g,-6,0,3,5,"#c9859d");rect(g,-2,-1+frame,3,6,"#e6b65e");rect(g,2,0,3,5,"#83b9a2");break;
  case "hobby-shi": // decorative-pattern sketch
   rect(g,-8,-2,15,9,ink);rect(g,-7,-1,13,7,"#d8c699");rect(g,-5,0,9,1,"#966948");
   rect(g,-5,2,2,3,"#966948");rect(g,-1,2,2,3,"#966948");rect(g,3,2,2,3,"#966948");
   rect(g,5,-4+frame,2,8,wood);break;
  case "hobby-qing": // loupe held over observation notes, no picking
   rect(g,-8,0,12,7,ink);rect(g,-7,1,10,5,cream);rect(g,-4,2,4,2,green);
   rect(g,4,-6+frame,6,6,ink);rect(g,5,-5+frame,4,4,"#b9e2de");rect(g,6,0+frame,2,5,wood);break;
  case "hobby-xi": // water ripple sketch
   rect(g,-8,-2,16,9,ink);rect(g,-7,-1,14,7,"#b7d6df");
   rect(g,-5,1,5,1,"#528fbb");rect(g,1,3,5,1,"#528fbb");rect(g,frame?2:0,0,2,2,"#eff7e0");break;
  case "hobby-ye": // small binoculars, not a work telescope
   rect(g,-7,-7+frame,6,6,ink);rect(g,1,-7+frame,6,6,ink);rect(g,-1,-5+frame,2,2,metal);
   rect(g,-6,-6+frame,4,4,"#7ea7bc");rect(g,2,-6+frame,4,4,"#7ea7bc");rect(g,-5,-5+frame,2,2,"#dbeddb");rect(g,3,-5+frame,2,2,"#dbeddb");break;
  case "hobby-hui": // landscape sketchbook rather than painting palette
   rect(g,-8,-3,16,10,ink);rect(g,-7,-2,14,8,cream);rect(g,-6,-1,11,3,"#a9cce0");
   rect(g,-6,2,4,3,"#72a975");rect(g,-2,1,4,4,"#567d65");rect(g,2,3,4,2,"#d2b37d");
   rect(g,5,-5+frame,2,10,wood);break;
  case "bai": // open book, turning a page
   rect(g,-8,-1,16,8,ink);rect(g,-7,-2,7,7,cream);rect(g,1,-2,7,7,"#e6d49c");
   rect(g,-1,-1,2,6,wood);rect(g,-6,0,4,1,"#9b9477");rect(g,2,1,4,1,"#9b9477");rect(g,frame?3:5,-1,2,5,"#fff5d6");break;
  case "cheng": // notes and pencil
   rect(g,-7,-2,13,9,ink);rect(g,-6,-1,10,7,cream);rect(g,-4,1,6,1,"#9d987b");rect(g,-4,3,5,1,"#9d987b");
   rect(g,4,-4+frame,2,9,"#e3b35c");rect(g,4,5+frame,2,1,ink);break;
  case "lan": // recipe mixing bowl and spoon
   rect(g,-8,0,15,6,ink);rect(g,-7,-1,13,5,"#a9dbe2");rect(g,-5,3,9,3,"#5d9aa8");
   rect(g,-4,0,7,1,cream);rect(g,frame?3:0,-6,2,7,wood);rect(g,frame?2:-1,-2,4,2,"#c99b69");break;
  case "mi": // dough tray, not a completed loaf
   rect(g,-8,2,16,5,ink);rect(g,-7,1,14,4,metal);rect(g,-5,-1,10,5,"#d7af78");rect(g,-3,-2,6,2,cream);
   rect(g,frame?-4:-2,0,7,2,wood);rect(g,frame?2:4,0,3,2,"#ad7b4a");break;
  case "shi": // small workpiece and spanner
   rect(g,-7,2,13,5,ink);rect(g,-6,1,10,4,"#758b90");rect(g,-3,2,3,2,"#d4cd9b");
   rect(g,2,-5+frame,2,8,metal);rect(g,0,-6+frame,6,2,metal);rect(g,0,-7+frame,2,2,ink);rect(g,4,-7+frame,2,2,ink);break;
  case "qing": // seedlings and soil, not picked fruit
   rect(g,-7,1,14,6,ink);rect(g,-6,0,12,6,wood);rect(g,-5,0,10,2,"#604730");rect(g,-1,-5,2,7,green);
   rect(g,-5,-4+frame,5,2,"#97d682");rect(g,1,-5,5,2,green);break;
  case "harbor-sampling": // visible rod, float and ripples during the real sampling interval
   rect(g,-1,-2,2,8,wood);rect(g,1,-5,2,5,wood);rect(g,3,-9,2,5,"#cfa36b");rect(g,5,-10,7,2,"#cfa36b");
   rect(g,11,-9,1,12,"#dce8de");rect(g,10,3+frame,3,2,"#de776e");rect(g,8,6+frame,7,1,"#a5dbe5");break;
  case "xi": // coil of rope and inspection board
   rect(g,-7,-1,9,8,ink);rect(g,-6,0,7,6,"#d4b57c");rect(g,-5,1,5,4,wood);rect(g,-4,2,3,2,"#d4b57c");
   rect(g,3,-3+frame,5,8,cream);rect(g,4,-1+frame,3,1,wood);rect(g,4,2+frame,2,1,wood);break;
  case "ye": // star chart and small telescope
   rect(g,-8,-1,10,7,ink);rect(g,-7,0,8,5,"#535d9b");rect(g,-5,1,2,2,cream);rect(g,-1,3,1,1,cream);
   rect(g,2,-4+frame,7,3,metal);rect(g,7,-5+frame,2,5,"#688395");rect(g,3,-1+frame,2,6,wood);break;
  case "hui": // palette and brush
   rect(g,-8,0,12,7,ink);rect(g,-7,-1,10,6,cream);rect(g,-5,0,2,2,"#db8295");rect(g,-2,0,2,2,"#80b2d7");rect(g,0,3,2,2,green);
   rect(g,5,-5+frame,2,8,wood);rect(g,4,-6+frame,3,2,"#e0b482");break;
  case "post": // sealed letter, no send/receipt implied
   rect(g,-8,0,15,8,ink);rect(g,-7,-1,13,7,cream);rect(g,-6,0,2,2,wood);rect(g,-4,2,2,1,wood);
   rect(g,2,0,3,2,wood);rect(g,0,2,2,1,wood);rect(g,-1,3,2,2,"#c77c65");break;
  default: // hand basket at the market
   rect(g,-7,1,14,6,ink);rect(g,-6,0,12,6,wood);rect(g,-5,2,10,2,"#c89154");rect(g,-4,-4,8,1,wood);rect(g,-5,-3,2,3,wood);rect(g,3,-3,2,3,wood);
 }
 rect(g,-8,2,3,3,"#f2d0b7");rect(g,5,2,3,3,"#f2d0b7");g.restore();
}
const LAND_PALETTES={
 spring:{grass:["#619767","#659b69","#5b9163","#689e6d"],leaf:["#275a44","#315e45","#3b8554","#548f5a","#79a962","#386b4a"],tuft:"#4a8358",petal:"#f5d8aa"},
 summer:{grass:["#51945a","#579b5a","#4b8c50","#5a9e5d"],leaf:["#20583a","#276842","#2c8249","#409451","#6ba85a","#245b36"],tuft:"#367946",petal:"#f6df89"},
 autumn:{grass:["#a89a57","#af9e5d","#9f9254","#b5a36a"],leaf:["#694b35","#8b5533","#b76d39","#d68c45","#e1b065","#99623a"],tuft:"#92773f",petal:"#e8a75e"},
 winter:{grass:["#c4d8d8","#d4e3e4","#bdd2d8","#e0e8e4"],leaf:["#43676b","#557781","#7896a0","#a5c1c6","#e1eef1","#657e87"],tuft:"#9ebdc2",petal:"#effafa"}
};
let mapArtSeason="spring";
// Three recognizable original tree silhouettes in the existing 32 x 37
// paint footprint. Species follows its map district, not player state.
function treeKind(x,y){
 const tx=Math.round(x/T),ty=Math.round(y/T);
 if(tx>=49&&tx<=59&&ty>=1&&ty<=34)return "pine";
 if(tx>=2&&tx<=11&&ty>=23&&ty<=31)return "ginkgo";
 return "broadleaf";
}
const TREE_DISTRICT_INKS={
 pine:{spring:["#234c42","#2c6550","#387959","#508a64","#79aa78"],summer:["#204d38","#2b6741","#3a7d4c","#4a9255","#6ca56a"],autumn:["#345345","#43694c","#577b52","#718c60","#97a873"],winter:["#395d61","#4b7277","#6b9295","#94b4b4","#e1eef1"]},
 ginkgo:{spring:["#455f3e","#5e8244","#7b9b4c","#a2b962","#c6d47a"],summer:["#3e603a","#518040","#739c4d","#92b35a","#b8d16e"],autumn:["#866236","#ac8138","#d1a747","#e6bb55","#f4d888"],winter:["#567072","#6d8888","#95abab","#b3c9c8","#e5eeea"]}
};
function treeArtRects(kind,season,variant=0){
 const land=LAND_PALETTES[season]||LAND_PALETTES.spring,ink=TREE_DISTRICT_INKS[kind]?.[season]||land.leaf,out=[],add=(part,x,y,w,h,color)=>out.push({part,x,y,w,h,color});
 add("trunk",11,22,10,15,"#5b4936");add("trunk",14,25,4,10,"#9a7853");add("trunk",11,34,10,2,"#745a3f");
 if(kind==="pine"){
  // Tiered needles run down to the trunk; each step remains pixel aligned.
  for(const [x,y,w,h] of [[13,0,6,5],[10,5,12,5],[7,10,18,5],[4,15,24,5],[2,20,28,7]])add("pine",x,y,w,h,ink[0]);
  for(const [x,y,w,h] of [[14,2,4,5],[11,7,10,4],[8,12,16,5],[5,17,22,4],[7,22,19,3]])add("needles",x,y,w,h,ink[2]);
  for(const [x,y,w] of [[14,2,4],[11,7,7],[8,12,12],[5,17,15],[7,22,13]])add("highlight",x,y,w,2,ink[season==="winter"?4:3]);
  add("needles",17,11,5,4,ink[1]);add("needles",20,20,8,5,ink[1]);
 }else if(kind==="ginkgo"){
  add("fan",4,8,24,14,ink[0]);add("fan",1,10,30,8,ink[1]);add("fan",7,3,18,20,ink[1]);add("fan",10,0,12,21,ink[2]);add("fan",3,5,10,10,ink[2]);add("fan",20,5,9,10,ink[2]);
  add("highlight",9,2,7,5,ink[3]);add("highlight",4,6,8,3,ink[3]);add("highlight",18,6,9,5,ink[3]);add("highlight",11,10,10,4,ink[4]);
  add("fan",7,18,18,4,ink[1]);add("highlight",15,18,2,3,ink[3]);
 }else{
  add("crown",5,5,25,19,ink[0]);add("crown",1,10,30,11,ink[1]);add("crown",8,0,18,22,ink[2]);add("crown",4,7,25,10,ink[3]);add("highlight",10,3,10,4,ink[4]);add("crown",2,15,7,5,ink[5]);
  add("crown",5,20,23,6,ink[0]);add("crown",8,19,18,3,ink[2]);add("highlight",6+variant%3*4,8,6,3,ink[4]);add("highlight",21,12,5,3,ink[2]);
 }
 if(season==="winter"&&kind!=="pine"){
  add("snow",10,1,12,3,"#e1eef1");add("snow",5,7,10,3,"#d2e4e4");add("snow",20,8,7,3,"#e1eef1");
 }else if(season==="spring"&&kind==="broadleaf"&&variant%3===0){
  add("bloom",8,8,3,2,"#e8bfc0");add("bloom",23,12,3,2,"#f0d3c6");
 }
 return out;
}
function tree(x,y){const kind=treeKind(x,y),variant=Math.abs(Math.round(x/T)*19+Math.round(y/T)*31)%7;for(const r of treeArtRects(kind,mapArtSeason,variant))rect(ctx,x+r.x,y+r.y,r.w,r.h,r.color)}

// Original low-resolution facade emblems: a book, mug, flower, basket,
// cog, loaf, star, palette, envelope and teapot. No text baked into tiles.
const FACADE_EMBLEMS=Object.freeze({
 library:["011101110","012101210","012101210","012101210","012101210","011101110","000101000"],
 cafe:["000200200","000020000","011111100","012222110","012222101","001111110","011111100"],
 cottage:["000300000","003230000","000300000","020202000","002220000","001110000","001110000"],
 market:["001111100","010000010","111111111","122222221","122121221","012121210","001111100"],
 workshop:["001101100","010111010","110222011","112212211","110222011","010111010","001101100"],
 bakery:["001111100","012222210","123232321","122222221","122222221","011111110","000000000"],
 observatory:["000020000","000020000","020222020","002222200","022232220","002000200","020000020"],
 atelier:["001111100","013232210","132222231","132212231","122111210","012111100","001100000"],
 postoffice:["111111111","122222221","112222211","121222121","122121221","122222221","111111111"],
 tea:["000200000","000020000","001111100","012222110","112222101","011111110","001111100"]
});
const FACADE_ACCENTS=Object.freeze({library:"#969fce",cafe:"#ca9870",cottage:"#93bc83",market:"#d5ae69",workshop:"#93b6bd",bakery:"#e9b36f",observatory:"#b1a3df",atelier:"#e0a4c4",postoffice:"#e7b468",tea:"#96c4a0"});
function facadeBlend(a,b,ratio){
 const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);
 return "#"+[16,8,0].map(k=>Math.round(((x>>k)&255)*(1-ratio)+((y>>k)&255)*ratio).toString(16).padStart(2,"0")).join("");
}
// Entire added layer fits the existing blocked building footprint, avoiding
// the illuminated window panes and the central door. Integer pixel rectangles
// are cached with the seasonal ground, not drawn per animation frame.
function buildingFacadeRects(w,h,roof,wall,type,season){
 if(!Object.hasOwn(FACADE_EMBLEMS,type)||!Number.isInteger(w)||w<5||!Number.isInteger(h)||h<3)return [];
 const ww=w*32,hh=h*32,cx=ww/2,out=[],dark=facadeBlend(roof,"#26363e",.38),light=facadeBlend(roof,"#f9e4b7",.25),trim=facadeBlend(wall,"#7b654d",.28),base=facadeBlend(wall,"#f6ebd6",.33),accent=FACADE_ACCENTS[type];
 const add=(x,y,width,height,color,kind="texture")=>{
  if(![x,y,width,height].every(Number.isInteger)||width<=0||height<=0||x<0||y<0||x+width>ww||y+height>hh)return;
  out.push({x,y,w:width,h:height,color,kind});
 };
 // Staggered tiles and a shaded lower eave. Different roof profiles reuse
 // original roof palettes while adding texture instead of fake geometry.
 for(let row=0;row<3;row++){
  const y=11+row*6,offset=row%2?7:0;
  for(let x=12+offset;x+12<=ww-10;x+=14){
   add(x,y,12,2,light,"roof");add(x+1,y+4,12,1,dark,"roof");add(x+11,y+2,1,3,dark,"roof");
  }
 }
 add(10,30,ww-20,3,dark,"roof");add(12,33,ww-24,2,trim,"eave");
 if(["library","cottage","observatory","tea"].includes(type)){
  // Stepped pediment remains inside roof boundaries.
  for(let k=0;k<4;k++){add(cx-27-k*6,3+k*4,54+k*12,4,k%2?roof:light,"roof")}
 }else if(["market","bakery","cafe","postoffice"].includes(type)){
  add(15,6,ww-30,2,light,"roof");add(21,8,ww-42,2,dark,"roof");
 }else{
  for(let x=20;x<ww-16;x+=28)add(x,6,10,3,dark,"roof");
 }
 if(season==="winter"){
  for(let x=12;x<ww-19;x+=17){const y=6+(x%3);add(x,y,13,3,"#dbe9e7","snow");add(x+2,y+3,8,2,"#f1f6ef","snow");}
 }
 // Narrow wood/stone pilasters, dado line and subtle masonry accents.
 // Two original 18x17 window areas remain untouched; their night glows
 // continue to line up exactly with mapLightAnchors.
 for(const x of [9,ww-14]){add(x,36,5,hh-52,trim,"wall");add(x+1,37,1,hh-55,base,"wall");}
 for(let y=62;y<hh-17;y+=13){
  for(let x=17+(y%2?8:0);x+11<ww-16;x+=19){
   if(x+11>cx-15&&x<cx+15&&y>=hh-31)continue;
   add(x,y,11,1,trim,"wall");add(x+1,y+1,9,1,base,"wall");
  }
 }
 // A readable, profession-specific plaque under the roof. The 9x7
 // hand-authored pixel glyph is distinct even with map labels hidden.
 add(cx-13,34,26,16,dark,"sign");add(cx-12,33,24,15,"#ead8a7","sign");add(cx-11,34,22,13,"#344945","sign");
 const glyph=FACADE_EMBLEMS[type],palette={"1":"#ead6a5","2":accent,"3":"#d99082"};
 for(let y=0;y<glyph.length;y++)for(let x=0;x<glyph[y].length;x++){const c=palette[glyph[y][x]];if(c)add(cx-9+x*2,33+y*2,2,2,c,"glyph");}
 // Window sills and small architectural details, below the original panes.
 for(const z of [24,ww-42]){
  add(z-3,56,24,3,trim,"sill");add(z-2,56,22,1,base,"sill");
  if(["cafe","cottage","tea","atelier"].includes(type)){
   add(z-1,60,20,5,"#866247","prop");add(z,60,18,2,"#bc9868","prop");
   for(let k=0;k<4;k++){add(z+1+k*4,57,3,4,"#578c60","prop");add(z+1+k*4,56,3,2,k%2?accent:"#f1dca4","prop");}
  }else if(["market","bakery","library"].includes(type)){
   add(z+1,61,17,8,"#997958","prop");add(z+2,61,15,2,"#cbb185","prop");
   for(let k=0;k<3;k++)add(z+3+k*5,63,3,5,k%2?accent:trim,"prop");
  }else if(type==="workshop"){
   for(let k=0;k<3;k++){add(z+3+k*5,61,3,5,dark,"prop");add(z+3+k*5,61,2,2,accent,"prop");}
  }else if(type==="observatory"){
   add(z+7,61,3,3,accent,"prop");add(z+10,64,3,3,light,"prop");
  }else if(type==="postoffice"){
   add(z+4,61,10,7,"#b57f50","prop");add(z+5,62,8,2,"#f6e3b1","prop");
  }
 }
 // Door framing and threshold stay inside the blocked footprint.
 add(cx-12,hh-30,24,2,trim,"door-trim");add(cx-12,hh-28,2,25,trim,"door-trim");add(cx+10,hh-28,2,25,trim,"door-trim");
 add(cx-13,hh-3,26,2,base,"door-trim");
 return out;
}
function house(x,y,w,h,roof,wall,label,type){let xx=x*T,yy=y*T,ww=w*T,hh=h*T;
 if(type==="lighthouse"){const cx=xx+ww/2;
  rect(ctx,xx+4,yy+6,ww-8,hh-3,"#777e73");rect(ctx,cx-30,yy+15,60,hh-11,"#ae8266");
  rect(ctx,cx-23,yy+17,46,hh-14,wall);rect(ctx,cx-23,yy+22,46,9,roof);rect(ctx,cx-23,yy+44,46,8,roof);
  rect(ctx,cx-12,yy+hh-17,24,17,"#584b44");rect(ctx,cx-8,yy+hh-14,16,14,"#a47958");
  rect(ctx,cx-20,yy-2,40,22,wall);rect(ctx,cx-20,yy+5,40,9,roof);
  rect(ctx,cx-23,yy-19,46,22,"#454f56");rect(ctx,cx-15,yy-15,30,14,"#faf0a8");rect(ctx,cx-1,yy-16,2,17,"#68554a");
  rect(ctx,cx-28,yy-21,56,5,roof);rect(ctx,cx-22,yy-27,44,6,"#74544b");rect(ctx,cx-8,yy-31,16,5,roof);
  rect(ctx,cx-29,yy+1,58,4,"#a9a38a");return;
 }
rect(ctx,xx+3,yy+9,ww+5,hh+8,"#345840");rect(ctx,xx+8,yy+26,ww-16,hh-24,wall);rect(ctx,xx+8,yy+hh-15,ww-16,12,"#9d8464");rect(ctx,xx+3,yy+10,ww-6,25,"#293d42");rect(ctx,xx+8,yy+6,ww-16,24,roof);rect(ctx,xx+16,yy+1,ww-32,12,roof);rect(ctx,xx+9,yy+6,ww-18,4,"#d0bfa8");for(let q=14;q<ww-12;q+=13)rect(ctx,xx+q,yy+14,2,15,"rgba(24,33,38,.18)");let doorX=xx+ww/2-10;rect(ctx,doorX,yy+hh-28,20,25,"#4d493c");rect(ctx,doorX+3,yy+hh-24,13,21,"#92754b");rect(ctx,doorX+12,yy+hh-15,2,2,"#f8dc87");for(let z of [xx+24,xx+ww-42]){rect(ctx,z,yy+39,18,17,"#46575d");rect(ctx,z+3,yy+42,12,11,"#d9ecab");rect(ctx,z+8,yy+42,2,11,"#817c60")}
for(const r of buildingFacadeRects(w,h,roof,wall,type,mapArtSeason))rect(ctx,xx+r.x,yy+r.y,r.w,r.h,r.color);
if(type==="market"||type==="bakery"||type==="cafe"){const left=xx+ww/2-38,top=yy+48;rect(ctx,left,top,76,12,"#724f41");for(let k=0;k<8;k++)rect(ctx,left+k*9.5,top,9.5,9,k%2===0?roof:"#f1d8a4");rect(ctx,left+2,top+10,72,3,"#a78565")}
if(type==="workshop"){rect(ctx,xx+ww-37,yy-4,13,20,"#74594c");rect(ctx,xx+ww-40,yy-7,19,5,"#b49276");rect(ctx,xx+15,yy+50,13,12,"#6c777c");rect(ctx,xx+18,yy+53,7,6,"#e6bb82")}
if(type==="observatory"){const cx=xx+ww/2;rect(ctx,cx-35,yy-6,70,22,"#655f83");rect(ctx,cx-25,yy-16,50,15,"#938ab0");rect(ctx,cx-13,yy-23,26,9,"#beb0cc");rect(ctx,cx+2,yy-20,5,24,"#d9c9e4");rect(ctx,cx-7,yy-14,14,23,"#3c4661")}
if(type==="atelier"){const cx=xx+ww/2;rect(ctx,cx-17,yy-3,34,16,"#7c506a");rect(ctx,cx-14,yy,28,10,"#f5e0be");for(const [i,c] of ["#ee9b9d","#6e9cbb","#ddbc69","#77ad85"].entries())rect(ctx,cx-12+i*6,yy+2,4,5,c);rect(ctx,xx+15,yy+48,5,20,"#765440");rect(ctx,xx+9,yy+44,17,12,"#c7a57f");rect(ctx,xx+11,yy+46,13,8,"#e9b9c7")}
if(type==="postoffice"){const cx=xx+ww/2;rect(ctx,cx-15,yy-3,30,16,"#ad7941");rect(ctx,cx-12,yy,24,10,"#f9efd1");rect(ctx,cx-9,yy+2,12,2,"#a46a44");rect(ctx,cx-3,yy+4,6,2,"#a46a44");rect(ctx,xx+ww-25,yy+hh-26,12,23,"#a64f42");rect(ctx,xx+ww-24,yy+hh-23,10,3,"#f3c681");rect(ctx,xx+ww-22,yy+hh-17,6,2,"#432b2a")}
if(type==="tea"){const cx=xx+ww/2;rect(ctx,cx-15,yy-3,30,16,"#375f56");rect(ctx,cx-9,yy,15,9,"#f3ebc7");rect(ctx,cx+5,yy+2,4,5,"#d7cf92");rect(ctx,cx-11,yy+9,22,2,"#b39465")}
if(type==="library"){rect(ctx,xx+ww/2-11,yy-5,22,15,"#605f87");rect(ctx,xx+ww/2-7,yy-3,14,10,"#f0d9b6");rect(ctx,xx+ww/2-1,yy-3,2,10,"#9691a4")}
}
function routeTiles(from,to){return mapRoute(from,to)||[to]}
function pathTile(x,y){return MAP_CONFIG.roads.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d)}
// Connected terrain, not new collision geometry. The original town road tiles
// are decorated with three different materials; water, bridges and buildings
// still paint over the ground in their original order.
function pathArtStyle(x,y){
 if(!pathTile(x,y)||!mapPassable(x,y))return null;
 if(x>=9&&x<=14&&y>=6&&y<=13)return "plaza";
 if(y>=7&&y<=10&&x>=2&&x<=48||x>=39&&x<=48&&y>=11&&y<=19)return "street";
 return "trail";
}
const PATH_INKS=Object.freeze({
 plaza:{base:"#b7b3a0",stone:["#c6c0ab","#c0baa6","#bdb7a3"],seam:"#a19c8b",light:"#cbc6b2",edge:"#908c75"},
 street:{base:"#bbae91",stone:["#c9bca0","#c2b59a","#cfbea1"],seam:"#a4977e",light:"#d2c5aa",edge:"#aa9a78"},
 trail:{base:"#baae82",stone:["#c1b78c","#c5ba90","#b8aa7c"],seam:"#aa9e77",light:"#d0c399",edge:"#a79970"}
});
function pathArtRects(x,y,season){
 const style=pathArtStyle(x,y);if(!style)return [];
 const ink=PATH_INKS[style],out=[],seed=(x*73+y*41)%97;
 const add=(kind,px,py,w,h,color)=>out.push({kind,x:px,y:py,w,h,color});
 add("base",0,0,32,32,ink.base);
 if(style==="plaza"||style==="street"){
  // Offset every other brick course, including across the tile boundary.
  const width=style==="plaza"?16:8,height=style==="plaza"?16:8;
  for(let py=0;py<32;py+=height){
   const row=Math.floor((y*32+py)/height),offset=row%2?width/2:0;
   for(let left=-offset;left<32;left+=width){
    const a=Math.max(0,left+1),b=Math.min(32,left+width-1);
    if(b<=a)continue;
    const col=Math.floor((x*32+left+offset)/width),i=((row*7+col*11)%3+3)%3;
    add("stone",a,py+1,b-a,height-2,ink.stone[i]);
    if(b-a>=4)add("light",a,py+1,b-a,1,ink.light);
   }
  }
 }else{
  // Quiet irregular gravel, with no square checkerboard seams.
  for(let i=0;i<3;i++){
   const px=4+(seed+i*11)%23,py=5+(seed*3+i*7)%22;
   add("gravel",px,py,3+(i%2),2,ink.stone[(seed+i)%3]);
   if((seed+i)%3===0)add("gravel",px+1,py+2,2,1,ink.seam);
  }
 }
 // Draw a shoulder only where the neighboring tile isn't a road.
 // Snow on the shoulder never makes a tile impassable.
 const verge=season==="winter"?"#d8e5e1":season==="autumn"?"#a49162":season==="summer"?"#8f9c6a":"#8d9b70";
 for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
  if(pathTile(x+dx,y+dy))continue;
  const vertical=dx!==0,at=dx===1||dy===1?30:0;
  add("edge",vertical?at:0,vertical?0:at,vertical?2:32,vertical?32:2,ink.edge);
  for(let offset=0;offset<32;offset+=8){
   const start=offset+(seed+offset)%3,span=season==="winter"?6:3+(seed+offset)%3,depth=season==="winter"?3:2;
   const pos=dx===1||dy===1?32-depth:0;
   add("verge",vertical?pos:start,vertical?start:pos,vertical?depth:span,vertical?span:depth,verge);
  }
 }
 return out;
}
// Water art is read from the completed ground, not collision guesses: a
// visual pond can have walkable banks, while the static boat and bridges
// must never receive water highlights. Reserve full motion envelopes once.
// One continuous, stepped shoreline inside the existing 5 x 3 pond
// footprint. Keep the whole legal north-bank tile dry, not only its center,
// so the character feet and walkable route cannot appear to stand in water.
function pondArtRects(season){
 const out=[],add=(kind,x,y,w,h,color)=>out.push({kind,x,y,w,h,color});
 const bank=season==="winter"?"#dce6e0":season==="autumn"?"#a69b79":"#9caf91";
 for(const [x,y,w,h] of [[36,17,116,5],[32,22,124,10],[12,32,144,5],[3,37,154,23],[1,60,156,4],[3,64,125,10],[8,74,116,4]])add("bank",x,y,w,h,bank);
 // Outer shallow water, a darker connected basin and inset water highlights.
 for(const [x,y,w,h] of [[39,21,108,5],[35,26,116,6],[15,32,136,7],[7,39,146,20],[5,59,146,5],[7,64,117,8],[12,72,108,3]])add("shallows",x,y,w,h,"#80b5b7");
 for(const [x,y,w,h] of [[40,23,104,5],[38,28,110,4],[20,32,127,7],[10,39,140,19],[9,58,138,6],[11,64,110,7]])add("water",x,y,w,h,"#477a93");
 for(const [x,y,w] of [[44,25,23],[80,29,16],[118,33,20],[24,42,17],[54,47,24],[93,40,15],[123,53,19],[14,62,20],[66,69,17],[102,62,20]])add("ripple",x,y,w,2,"#accdc3");
 // Stone clusters at the two shoulder tips; reeds and lily pads are small
 // shoreside scenery, rather than separate square water tiles.
 for(const [x,y] of [[34,20],[143,27],[7,40],[144,60],[8,70],[116,74]]){
  add("stone",x,y,6,3,"#6c827b");add("stone",x+1,y,4,1,"#b9c6ae");
 }
 for(const [x,y] of [[15,37],[138,43],[22,64]]){
  add("reed",x,y,2,7,season==="winter"?"#819a91":"#4d7857");add("reed",x+4,y+1,2,7,season==="winter"?"#819a91":"#688c5a");
  add("reed",x,y-1,2,3,"#a08462");add("reed",x+4,y,2,3,"#a08462");
 }
 if(season!=="winter")for(const [x,y] of [[31,49],[110,55]]){
  add("lily",x,y,8,3,"#729d66");add("lily",x+2,y-2,5,4,"#91b67c");
  if(season==="summer"){add("lily",x+3,y-3,3,3,"#f6bac2");add("lily",x+4,y-4,1,2,"#f9dfb5")}
 }
 // North y=14 is a full legal road. Keep art on its south side while
 // preserving the connected stepped basin and the original south shoreline.
 return out.flatMap(r=>{const y=Math.max(32,r.y),h=r.y+r.h-y;return h>0?[{...r,y,h}]:[]});
}
const WATER_INKS={river:["#417a91","#75b0b4","#8fc6c3","#b5d7cc"],pond:["#477a93","#80b5b7","#accdc3"],spring:["#3c7f92","#9fd1cd","#b8e8df"],sea:["#43869a","#80b7bf","#9dcbd0"]};
function waterSurfaceTiles(){
 const out=[];for(const [a,b,c,d] of MAP_CONFIG.river)for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)out.push({kind:"river",x,y});
 for(let y=14;y<=16;y++)for(let x=10;x<=14;x++)if(!(y===14&&x<11||y===16&&x===14))out.push({kind:"pond",x,y});
 for(let y=6;y<=8;y++)for(let x=53;x<=56;x++)out.push({kind:"spring",x,y});
 for(let y=40;y<=41;y++)for(let x=1;x<=C-2;x++)out.push({kind:"sea",x,y});
 for(let y=42;y<R;y++)for(let x=0;x<C;x++)if(!mapPassable(x,y))out.push({kind:"sea",x,y});return out;
}
function buildWaterSurfaceAnchors(pixels,width,height){
 const inks=Object.fromEntries(Object.entries(WATER_INKS).map(([kind,colors])=>[kind,new Set(colors.map(c=>parseInt(c.slice(1),16)))])),out=[];
 if(!pixels||pixels.length!==width*height*4)return out;
 const allowed=(kind,x,y,w,h)=>{
  if(x<0||y<0||x+w>width||y+h>height)return false;
  for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++){const i=((y+dy)*width+x+dx)*4;if(pixels[i+3]!==255||!inks[kind].has((pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2]))return false;}return true;
 };
 for(const t of waterSurfaceTiles()){
  const seed=(t.x*17+t.y*29)%97;if(t.kind==="sea"&&seed%3===0)continue; // leave calm gaps in the open coast
  const offsets=t.kind==="pond"?(t.y===14?[]:t.y===16?[[4,0],[0,0],[8,0],[4,2],[0,2],[8,2]]:[[4,10],[4,17],[4,5],[4,0],[0,0],[8,0],[0,10],[8,10],[0,17],[8,17]]):seed%2?[[4,10],[4,17],[4,5]]:[[4,17],[4,10],[4,5]];
  for(const [ox,oy] of offsets){const x=t.x*T+ox,y=t.y*T+oy,w=24,h=10;if(!allowed(t.kind,x,y,w,h))continue;out.push({kind:t.kind,x,y,w,h,seed});break;}
 }return out;
}
function waterSurfaceStrokes(anchors,weather,now,still=false,bounds=null){
 const frame=still?0:Math.floor(Math.max(0,Number.isFinite(now)?now:0)/125),out=[];
 for(const a of anchors){
  if(bounds&&(a.x+a.w<bounds.left||a.x>bounds.right||a.y+a.h<bounds.top||a.y>bounds.bottom))continue;
  const phase=((Math.floor(frame*(weather==="snow"?.35:weather==="cloud"?.65:1))+a.seed)%16)/15,fade=.28+.42*Math.sin(phase*Math.PI),sea=a.kind==="sea",river=a.kind==="river";
  const w=river?12:sea?15:10,x=a.x+(sea?Math.floor((a.seed%9)/2):Math.round(phase*(a.w-w))),y=a.y+(sea?Math.round((1-phase)*(a.h-3)):Math.floor(a.seed%5));
  const alpha=fade*(weather==="cloud"?.84:weather==="snow"?.68:1);
  out.push({x,y,w,h:3,alpha,color:sea?"#b4e4df":"#b0e1d8",kind:a.kind});
  if(weather==="rain"&&a.seed%2===0){
   const size=6+Math.floor(phase*6),cx=a.x+12,cy=a.y+5,left=cx-Math.floor(size/2),top=cy-3,ring=.25+.5*Math.sin(Math.PI*phase);
   for(const [rx,ry,rw,rh] of [[left+2,top,size-4,2],[left+2,top+5,size-4,2],[left,top+2,2,3],[left+size-2,top+2,2,3]])out.push({x:rx,y:ry,w:rw,h:rh,alpha:ring,color:"#d8f0e9",kind:a.kind});
  }
 }return out;
}
// Small original pixel petals/leaves drift only inside grass envelopes in
// four nature districts. Build once from the rendered season, not a route tile.
const BREEZE_ZONES=[["garden",14,10,23,18],["park",2,23,11,31],["meadow",39,25,48,34],["forest",49,24,58,34]];
function buildBreezeAnchors(pixels,width,height,season){
 const out=[],palette=LAND_PALETTES[season];if(!palette||season==="winter"||!pixels||pixels.length!==width*height*4)return out;
 const grass=new Set(palette.grass.map(c=>parseInt(c.slice(1),16))),w=20,h=18;
 const allowed=(x,y)=>{if(x<0||y<0||x+w>width||y+h>height)return false;for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++){const i=((y+dy)*width+x+dx)*4;if(pixels[i+3]!==255||!grass.has((pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2]))return false}return true};
 for(const [zone,x1,y1,x2,y2] of BREEZE_ZONES){
  for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++){
   const seed=(x*19+y*31)%101;if(seed%3===0)continue;
   for(const [ox,oy] of [[2,2],[10,2],[2,12],[10,12],[6,7]]){const px=x*T+ox,py=y*T+oy;if(!allowed(px,py))continue;out.push({zone,x:px,y:py,w,h,seed});break;}
  }
 }
 return out.slice(0,180);
}
function breezeStrokes(anchors,climate,now,still=false,bounds=null){
 if(!climate||climate.night||!["clear","cloud"].includes(climate.weather)||!["spring","summer","autumn"].includes(climate.season))return [];
 const frame=still?0:Math.floor(Math.max(0,Number.isFinite(now)?now:0)/140),out=[],colors={spring:["#f8b4cc","#ffe2df"],summer:["#aada72","#e2f0a4"],autumn:["#e6a348","#ffe1a1"]}[climate.season];
 for(const a of anchors){
  if(bounds&&(a.x+a.w<bounds.left||a.x>bounds.right||a.y+a.h<bounds.top||a.y>bounds.bottom))continue;
  const index=(frame+a.seed)%32,phase=index/31,swing=Math.sin(phase*Math.PI*2),x=a.x+Math.round(phase*(a.w-6)),y=a.y+Math.round((a.h-6)*(.5+.38*swing)),alpha=(.35+.56*Math.sin(phase*Math.PI))*(climate.weather==="cloud"?.85:1);
  // Three sharp, integer-aligned pixels: a curled petal or little leaf.
  const flip=(Math.floor(index/8)+a.seed)%2;
  out.push({zone:a.zone,x:x+1,y:y+1,w:4,h:3,alpha,color:colors[0]},{zone:a.zone,x:x+(flip?4:0),y:y+2,w:2,h:2,alpha,color:colors[0]},{zone:a.zone,x:x+(flip?2:3),y:y,w:2,h:2,alpha,color:colors[1]});
 }
 return out;
}
function mapBase(){const land=LAND_PALETTES[mapArtSeason];for(let y=0;y<R;y++)for(let x=0;x<C;x++){let r=rnd(x,y),p=pathTile(x,y),color=p?["#bbaf83","#c0b78b","#b8ab7e"][Math.floor(r*3)]:land.grass[Math.floor(r*4)];let xx=x*T,yy=y*T;rect(ctx,xx,yy,T,T,color);if(!p&&r<.45){rect(ctx,xx+7,yy+12,2,5,land.tuft);rect(ctx,xx+12,yy+17,2,3,land.tuft);if(r<.15)rect(ctx,xx+8,yy+10,3,3,land.petal)}else if(p){for(const a of pathArtRects(x,y,mapArtSeason))rect(ctx,xx+a.x,yy+a.y,a.w,a.h,a.color)}if(typeof adventureTerrainRects==="function")for(const a of adventureTerrainRects(x,y,mapArtSeason,p))rect(ctx,xx+a.x,yy+a.y,a.w,a.h,a.color)}
for(let x=0;x<C;x++){tree(x*T-4,-6);if(x%2===0)tree(x*T,(R-1)*T+7)}
for(let y=1;y<R-1;y+=2){tree(-7,y*T);tree((C-1)*T+2,y*T)}
for(const b of MAP_CONFIG.buildings)if(b[7]!=="lighthouse")house(...b);
for(const a of pondArtRects(mapArtSeason))rect(ctx,10*T+a.x,14*T+a.y,a.w,a.h,a.color);
for(let x=16;x<=21;x++){for(let y=12;y<=16;y++){if(x===18&&y===15||pathTile(x,y))continue;let r=rnd(x,y);rect(ctx,x*T+5,y*T+6,22,18,"#527d58");for(let k=0;k<3;k++){rect(ctx,x*T+7+k*6,y*T+(k%2)*6+9,4,4,["#f4bbbd","#eae0a5","#cbb3e0"][Math.floor((r+k*.4)%1*3)]);rect(ctx,x*T+8+k*6,y*T+(k%2)*6+13,2,4,"#346349")}}}
const fx=12*T+16,fy=9*T+16;rect(ctx,fx-25,fy-15,50,38,"#6e807d");rect(ctx,fx-20,fy-11,40,30,"#a8b4a5");rect(ctx,fx-15,fy-7,30,23,"#79b0ba");rect(ctx,fx-3,fy-17,6,20,"#e4e7ce");rect(ctx,fx-9,fy-15,18,4,"#c2d7cb");
// Eastern market stalls, orchard rows, southern river and three traversable wooden bridges.
for(const [a,b,c,d] of MAP_CONFIG.river)for(let y=b;y<=d;y++)for(let x=a;x<=c;x++){const xx=x*T,yy=y*T;rect(ctx,xx,yy,T,T,"#417a91");rect(ctx,xx+2+Math.floor(rnd(x,y)*7),yy+4,20,2,"#75b0b4");rect(ctx,xx+4,yy+16+(x%3),13,2,"#75b0b4");if(rnd(x,y)>.66)rect(ctx,xx+21,yy+25,7,2,"#8fc6c3")}
for(const start of MAP_CONFIG.bridges)for(let y=20;y<=23;y++)for(let x=start;x<start+3;x++){let xx=x*T,yy=y*T;rect(ctx,xx,yy,T,T,"#ad895f");for(let v=0;v<T;v+=8){rect(ctx,xx,yy+v,T,2,"#765d46");rect(ctx,xx+4,yy+v+3,22,2,"#c9a77a")}if(x===start||x===start+2)rect(ctx,xx+(x===start?0:28),yy,4,T,"#70553e")}
for(const [x,y,color] of [[24,9,"#cb806e"],[26,9,"#dab25f"],[31,9,"#88a6bd"],[33,9,"#91b48a"]]){let xx=x*T,yy=y*T;rect(ctx,xx+3,yy+14,29,14,"#886c4d");rect(ctx,xx+4,yy+9,26,8,color);for(let k=0;k<3;k++)rect(ctx,xx+4+k*9,yy+9,4,8,"#f0d9ad");rect(ctx,xx+7,yy+17,5,5,"#dea66b");rect(ctx,xx+19,yy+17,5,5,"#b8d78c")}
for(let x=33;x<=38;x++)for(let y=11;y<=17;y++){if(pathTile(x,y))continue;let xx=x*T,yy=y*T;rect(ctx,xx+3,yy+3,26,25,"#826a4e");rect(ctx,xx+6,yy+6,20,3,"#ad8b63");for(let k=0;k<3;k++){rect(ctx,xx+6+k*8,yy+13,6,8,"#46844f");rect(ctx,xx+7+k*8,yy+13,3,3,["#e9b57d","#d27e73","#e9dc9a"][Math.floor(rnd(x+k,y)*3)])}}
// Riverside scenery and a tiny boat, plus fresh flowerbeds in the park.
for(let x=3;x<=9;x++)for(let y=23;y<=27;y++){if(pathTile(x,y)||x===6&&y===25)continue;let xx=x*T,yy=y*T;rect(ctx,xx+5,yy+6,22,18,"#4e7b55");for(let k=0;k<3;k++)rect(ctx,xx+7+k*6,yy+9+(k%2)*7,4,4,["#eed3a1","#e9b4c5","#c2abe3"][Math.floor(rnd(x+k,y)*3)])}
let boatX=18*T,boatY=21*T+12;rect(ctx,boatX-18,boatY+6,36,9,"#725843");rect(ctx,boatX-13,boatY+2,26,11,"#c29b6c");rect(ctx,boatX-7,boatY+2,14,3,"#e7cd9f");
for(const [x,y] of [[3,19],[8,19],[3,24],[8,24],[4,27],[8,27],[23,17],[24,18],[38,10],[38,17],[24,27],[37,24]])tree(x*T,y*T-9);
for(const [x,y] of [[4,24],[7,26],[19,14],[24,16],[35,19]]){let xx=x*T,yy=y*T;rect(ctx,xx+3,yy+15,25,7,"#704f3b");rect(ctx,xx+3,yy+9,25,6,"#c29564");rect(ctx,xx+6,yy+22,3,5,"#4f483c");rect(ctx,xx+23,yy+22,3,5,"#4f483c")}
for(let x=15;x<=20;x++){let xx=x*T,yy=23*T;rect(ctx,xx+2,yy+4,T-4,17,"#9e7958");rect(ctx,xx+4,yy+8,T-8,2,"#d3b58a")}
// New eastern arts district and southern flower promenade: scenery
// uses the same terrain coordinates as the authoritative collision map.
for(let x=40;x<=47;x++)for(let y=26;y<=32;y++){
 if(pathTile(x,y)||(x===43&&y===31))continue;
 const xx=x*T,yy=y*T;
 rect(ctx,xx+4,yy+6,24,19,"#4f8059");
 for(let k=0;k<3;k++){const shade=["#f4cf9a","#eda8ba","#b8b3df","#e8df93"][Math.floor(rnd(x+k,y)*4)];rect(ctx,xx+6+k*7,yy+8+(k%2)*6,4,4,shade);rect(ctx,xx+7+k*7,yy+12+(k%2)*6,2,4,"#346349")}
}
for(const [x,y] of [[39,2],[47,2],[47,9],[39,12],[47,17],[40,25],[47,25],[40,32],[47,32],[3,31],[16,31],[20,30],[23,32],[26,31],[33,32],[39,34]])tree(x*T,y*T-9);
for(const [x,y] of [[40,8],[47,16],[40,29],[46,33],[7,33],[14,33],[19,34],[26,34],[35,34]]){
 const xx=x*T,yy=y*T;rect(ctx,xx+4,yy+14,24,7,"#704f3b");rect(ctx,xx+4,yy+8,24,5,"#c29564");rect(ctx,xx+6,yy+21,3,5,"#4f483c");rect(ctx,xx+22,yy+21,3,5,"#4f483c");
}
// Eastern forest: original stone spring, pines, wildflower border and wind chime clearing.
for(let x=49;x<=58;x++)for(let y=1;y<=34;y++){
 if(pathTile(x,y)||y===21||y===22||mapPassable(x,y)&&adventureZoneAt({x,y}))continue;
 const xx=x*T,yy=y*T;
 if(!mapPassable(x,y)&&!(x>=53&&x<=56&&y>=6&&y<=8)){
  rect(ctx,xx,yy,T,T,land.leaf[0]);tree(xx,yy-7);continue;
 }
 if(x>=53&&x<=56&&y>=6&&y<=8){
  rect(ctx,xx,yy,T,T,"#738c82");const l=x===53?5:0,r=x===56?5:0,t=y===6?5:0,b=y===8?5:0;rect(ctx,xx+l,yy+t,T-l-r,T-t-b,"#3c7f92");rect(ctx,xx+6,yy+8,20,2,"#9fd1cd");
  if(rnd(x,y)>.45)rect(ctx,xx+11,yy+20,12,2,"#b8e8df");continue;
 }
 if(rnd(x,y)<.30&&!(x===54&&(y===10||y===29)))tree(xx,yy-8);
 else if(rnd(x,y)<.72){for(let k=0;k<3;k++){rect(ctx,xx+6+k*6,yy+12+(k%2)*5,3,4,["#e9cf93","#b5d4d2","#d9b8e9"][k]);rect(ctx,xx+7+k*6,yy+16+(k%2)*5,1,4,land.tuft)}}
}
const sx=54*T+16,sy=9*T+8;
rect(ctx,sx-29,sy-10,58,15,"#506c68");rect(ctx,sx-24,sy-9,48,6,"#afc0ad");rect(ctx,sx-9,sy-10,18,26,"#81bfc4");rect(ctx,sx-6,sy-6,12,18,"#b4dcd5");
const wx=54*T+16,wy=28*T+16;
rect(ctx,wx-40,wy+12,80,12,"#9caa7a");rect(ctx,wx-32,wy-25,5,45,"#795b42");rect(ctx,wx+27,wy-25,5,45,"#795b42");rect(ctx,wx-34,wy-28,68,7,"#b18a63");
for(const [k,h] of [[-19,14],[-8,20],[3,12],[14,18]]){rect(ctx,wx+k,wy-21,1,8,"#f0dfb8");rect(ctx,wx+k-1,wy-13,4,h,"#b4dcd5");rect(ctx,wx+k,wy-13,1,h,"#f2faf0")}
rect(ctx,wx-6,wy+9,12,4,"#ceb37e");
// New eastern valley. The old border becomes a real tree line with two
// walkable gateways; the river and fifth bridge use shared collision tiles.
for(let y=1;y<=39;y++)if(!mapPassable(59,y)&&y!==21&&y!==22)tree(59*T,y*T-7);
for(let x=60;x<=66;x++)for(let y=1;y<=34;y++){
 if(pathTile(x,y)||y===21||y===22||mapPassable(x,y)&&adventureZoneAt({x,y}))continue;const xx=x*T,yy=y*T;
 if(y<=16){const shades=["#f3b9c3","#e9cb78","#c4b0ed","#e9e4b1"];rect(ctx,xx+3,yy+7,26,20,"#557e5a");for(let k=0;k<4;k++){const dx=5+k*6,dy=8+(k%2)*8;rect(ctx,xx+dx,yy+dy,4,4,shades[Math.floor(rnd(x+k,y)*4)]);rect(ctx,xx+dx+1,yy+dy+4,2,5,land.tuft)}}
 else if(rnd(x,y)<.27)tree(xx,yy-7);else if(rnd(y,x)<.65){rect(ctx,xx+8,yy+10,7,5,"#9ea990");rect(ctx,xx+8,yy+10,6,2,"#c3c9b0")}
}
// The optional highland entrance uses a low trail marker on the safe
// side of the border. Do not draw props or flowerbeds over arena tiles.
for(const x of [62,64]){const xx=x*T,yy=8*T;rect(ctx,xx+8,yy+16,16,12,"#666378");rect(ctx,xx+10,yy+10,12,13,"#9e96b7");rect(ctx,xx+13,yy+9,6,6,"#f0e0ac");rect(ctx,xx+15,yy+8,2,10,"#eee2c2")}
for(let y=8;y<=9;y++){const xx=63*T,yy=y*T;rect(ctx,xx+5,yy+1,22,30,"#a8a1aa");rect(ctx,xx+7,yy+7,18,3,"#cfc4cb");rect(ctx,xx+6,yy+21,21,2,"#bfb4c5")}
const vx=63*T+16,vy=10*T+16;rect(ctx,vx-42,vy-19,84,9,"#837b63");rect(ctx,vx-38,vy-20,76,4,"#d1bb8a");rect(ctx,vx-7,vy-14,14,25,"#715241");rect(ctx,vx-16,vy-24,32,14,"#9b7652");rect(ctx,vx-12,vy-21,24,8,"#f0d7a8");rect(ctx,vx-3,vy-20,6,6,"#e9a8a6");
const dx=64*T+16,dy=29*T+16;
rect(ctx,dx-48,dy-40,96,71,"#725845");rect(ctx,dx-44,dy-36,88,63,"#b99469");for(let i=0;i<8;i++)rect(ctx,dx-44,dy-35+i*8,88,2,"#8e6e50");
rect(ctx,dx-49,dy-44,98,7,"#6f5946");for(let i=0;i<5;i++)rect(ctx,dx-47+i*23,dy-43,4,30,"#775b43");
rect(ctx,dx-36,dy-21,25,7,"#dec297");rect(ctx,dx-32,dy-14,4,10,"#745846");rect(ctx,dx-15,dy-14,4,10,"#745846");
rect(ctx,dx+15,dy-22,22,8,"#dec297");rect(ctx,dx+17,dy-14,4,10,"#745846");rect(ctx,dx+31,dy-14,4,10,"#745846");
// Cloud ruins: chipped stone posts only on the impassable old edge,
 // and low paving on the two actual openings. Original pixel geometry.
for(let y=1;y<=39;y++){if(y===21||y===22)continue;const xx=67*T,yy=y*T;
 if(!mapPassable(67,y)){rect(ctx,xx,yy,T,T,"#586f7d");rect(ctx,xx+2,yy+3,28,25,"#8299a3");rect(ctx,xx+2,yy+3,28,3,"#abbec2");rect(ctx,xx+11,yy+12,18,3,"#526978");if(y%3===1){rect(ctx,xx+9,yy+7,14,21,"#687e91");rect(ctx,xx+12,yy+9,8,4,"#a9dedc")}}
 else {rect(ctx,xx+1,yy+2,30,28,"#9baab0");for(let i=0;i<4;i++){rect(ctx,xx+1,yy+5+i*6,30,2,"#6b8395");rect(ctx,xx+8+i%2*12,yy+5+i*6,2,6,"#718d9b")}}
}
for(let y=9;y<=10;y++)for(const x of [70,71]){const xx=x*T,yy=y*T;rect(ctx,xx+2,yy+2,28,28,"#96a8b3");rect(ctx,xx+2,yy+14,28,2,"#6c839a");rect(ctx,xx+14,yy+2,2,28,"#778fa1");rect(ctx,xx+6,yy+6,5,2,"#b6d7db")}
for(let y=11;y<=19;y++)for(let x=68;x<=74;x++){if(pathTile(x,y))continue;const xx=x*T,yy=y*T;if(rnd(x,y)<.35){rect(ctx,xx+5,yy+18,19,9,"#718692");rect(ctx,xx+7,yy+17,15,3,"#a3b6c0");rect(ctx,xx+17,yy+20,2,5,"#506579")}}
if(typeof ruinsSurveyPavingRects==="function")for(let x=68;x<=74;x++)for(let y=10;y<=18;y++)for(const p of ruinsSurveyPavingRects(x,y,mapArtSeason))rect(ctx,x*T+p.x,y*T+p.y,p.w,p.h,p.color);
// Southern coast: saved map dimensions and collision share the original
// shoreline and wetland coordinates. Older regions keep their artwork.
for(let x=1;x<C-1;x++)for(let y=35;y<R;y++){
 if(mapPassable(x,y)&&adventureZoneAt({x,y}))continue;
 const xx=x*T,yy=y*T;
 if(y>=40&&mapPassable(x,y)){const bridge=x===71&&y<=43;rect(ctx,xx,yy,T,T,bridge?"#967552":"#d9c8a6");if(bridge){for(let k=0;k<32;k+=8)rect(ctx,xx+1,yy+k,T-2,2,"#755a48");rect(ctx,xx+1,yy,3,T,"#e3bc80");rect(ctx,xx+T-4,yy,3,T,"#e3bc80")}else{rect(ctx,xx+5,yy+12,4,2,"#b29f83");rect(ctx,xx+19,yy+21,3,2,"#f7e4b3")}continue}
 if(y>=40){rect(ctx,xx,yy,T,T,"#43869a");rect(ctx,xx+2+Math.floor(rnd(x,y)*8),yy+4,20,2,"#80b7bf");if(rnd(x,y)>.6)rect(ctx,xx+6,yy+18,13,2,"#80b7bf");continue}
 if(y>=38){rect(ctx,xx,yy,T,T,["#d5bc87","#cfb67d","#dcc592"][Math.floor(rnd(x,y)*3)]);if(rnd(x,y)>.55)rect(ctx,xx+5,yy+18,5,2,"#a89169")}
 if(y===38&&x>=10&&x<=48){rect(ctx,xx,yy+3,T,T-6,"#a4815c");for(let k=0;k<32;k+=8)rect(ctx,xx+k,yy+3,2,T-6,"#755a48");rect(ctx,xx+3,yy+5,T-6,2,"#d5b17d")}
 if(x>=40&&x<=47&&y>=36&&y<=37){rect(ctx,xx,yy,T,T,"#487f88");rect(ctx,xx+4,yy+7,22,3,"#8cbdb0");for(let k=0;k<3;k++){rect(ctx,xx+6+k*9,yy+10+(k%2)*4,2,17,"#496e50");rect(ctx,xx+5+k*9,yy+7+(k%2)*4,4,6,"#a89156")}}
 if(y===39&&rnd(x,y)>.8){rect(ctx,xx+9,yy+17,6,4,"#eae0c1");rect(ctx,xx+10,yy+16,4,2,"#f5ebd2")}
}
// Draw collision-readable coast after static trees and land layers.
if(typeof starIslandShoreRects==="function")for(let y=42;y<R;y++)for(let x=0;x<C;x++)for(const r of starIslandShoreRects(x,y))rect(ctx,x*T+r.x,y*T+r.y,r.w,r.h,r.color);
house(...MAP_CONFIG.buildings.find(b=>b[7]==="lighthouse"));
// Original low, open-sided shelter: roof above the north edge of the tile,
// posts at the sides, clear path at ground level. Decorative only.
{const p=MAP_CONFIG.places.bayShelter,x=p.x*T+16,y=p.y*T+16;rect(ctx,x-25,y+6,50,7,"#8b7658");rect(ctx,x-22,y-10,4,23,"#75563e");rect(ctx,x+18,y-10,4,23,"#75563e");rect(ctx,x-28,y-15,56,7,"#375d66");rect(ctx,x-24,y-21,48,8,"#57929b");rect(ctx,x-18,y-25,36,5,"#8cb7b1");rect(ctx,x-25,y-14,50,3,"#b9d9cd");}
for(const [x,y] of MAP_LAMPS){let a=x*T+13,b=y*T+12;rect(ctx,a,b,4,24,"#645746");rect(ctx,a-4,b-5,12,11,"#494b43");rect(ctx,a-2,b-3,8,7,"#f6df96")}
}
const ground=document.createElement("canvas");ground.width=C*T;ground.height=R*T;
const mainCtx=ctx;ctx=ground.getContext("2d");ctx.imageSmoothingEnabled=false;mapBase();let renderedGroundPixels=ctx.getImageData(0,0,ground.width,ground.height).data,waterSurfaceAnchors=buildWaterSurfaceAnchors(renderedGroundPixels,ground.width,ground.height),breezeAnchors=buildBreezeAnchors(renderedGroundPixels,ground.width,ground.height,mapArtSeason);renderedGroundPixels=null;ctx=mainCtx;
function updateGroundSeason(season){
 if(season===mapArtSeason)return;
 mapArtSeason=season;const current=ctx;ctx=ground.getContext("2d");ctx.clearRect(0,0,ground.width,ground.height);mapBase();const pixels=ctx.getImageData(0,0,ground.width,ground.height).data;waterSurfaceAnchors=buildWaterSurfaceAnchors(pixels,ground.width,ground.height);breezeAnchors=buildBreezeAnchors(pixels,ground.width,ground.height,mapArtSeason);ctx=current;
}
// Bake the ambient gradient layer once per game-clock lighting change.
// No new simulation tick, map mutation, flicker, or per-frame gradient work.
const ambientLight=document.createElement("canvas");ambientLight.width=ground.width;ambientLight.height=ground.height;
const lightCtx=ambientLight.getContext("2d"),lightAnchors=mapLightAnchors(T);let lastLightKey="";
function drawTownLight(minute){
 const p=townLightProfile(minute),key=p.rgb.join(",")+":"+p.shade.toFixed(3)+":"+p.glow.toFixed(3);
 if(key!==lastLightKey){
  lastLightKey=key;lightCtx.clearRect(0,0,ambientLight.width,ambientLight.height);
  if(p.shade>0){lightCtx.fillStyle="rgba("+p.rgb.join(",")+","+p.shade+")";lightCtx.fillRect(0,0,ambientLight.width,ambientLight.height)}
  if(p.glow>0){
   for(const q of lightAnchors){
    const g=lightCtx.createRadialGradient(q.x,q.y,0,q.x,q.y,q.radius);
    g.addColorStop(0,"rgba(255,214,122,"+(.43*p.glow)+")");g.addColorStop(.42,"rgba(255,194,105,"+(.18*p.glow)+")");g.addColorStop(1,"rgba(255,194,105,0)");
    lightCtx.fillStyle=g;lightCtx.fillRect(q.x-q.radius,q.y-q.radius,q.radius*2,q.radius*2);
   }
   for(const q of lightAnchors){
    lightCtx.fillStyle="rgba(255,234,158,"+(.87*p.glow)+")";lightCtx.fillRect(q.x-q.w/2,q.y-q.h/2,q.w,q.h);
    if(q.kind==="window"){lightCtx.fillStyle="rgba(122,91,66,"+(.78*p.glow)+")";lightCtx.fillRect(q.x-1,q.y-q.h/2,2,q.h)}
   }
  }
 }
 if(p.shade>0||p.glow>0)ctx.drawImage(ambientLight,0,0);
}
let surveyCenter={x:C*T/2,y:R*T/2},surveyZoom=1,lastMiniDraw=-Infinity,reunionSurveyView=null;
let mapView="overview",observedNPC=null,observedConversation=null,observerKey="",observerCache=null,camera={x:0,y:0,scale:1,ox:0,oy:0},gameFollowBottomPad=0;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Labels remain sharp at any map scale and monitor DPR: the canvas only renders game art.
const mapLabels=Object.entries(sites).map(([id,p])=>{
 const b=MAP_CONFIG.buildings.find(v=>v[7]===id),el=document.createElement("span");
 el.className="map-label"+(b?"":" outdoor");el.textContent=p.name;$("mapLabels").append(el);
 return {el,id,name:p.name,x:b?(b[0]+b[2]/2)*T:p.x*T+16,y:b?b[1]*T+(id==="lighthouse"?36:14):p.y*T+34};
});
let smartLabels=true,lastLabelLayout=-Infinity,mapNeedMode=false,needMapWorld=null,needMapFrame=new Map();
let mealCueWorld=null,mealCueMap=new Map();
function currentGameMealCues(){
 if(mealCueWorld!==W){mealCueWorld=W;mealCueMap=new Map((W?.npcs||[]).map(n=>gameMealCue(W,n)).filter(Boolean).map(v=>[v.id,v]))}
 return mealCueMap;
}
function currentMapNeeds(){
 if(needMapWorld!==W){needMapWorld=W;needMapFrame=new Map(residentNeedMap(W).map(r=>[r.id,r]))}
 return needMapFrame;
}
function updateNeedMapLegend(){
 updateFootfallLegend();updateResidentTravelLegend();
 const host=$("needMapLegend");host.hidden=!mapNeedMode||!W;if(host.hidden)return;
 const list=[...currentMapNeeds().values()],food=list.filter(r=>r.food).length,company=list.filter(r=>r.company).length;
 $("needMapCount").textContent="餐食 "+food+" 位 · 陪伴 "+company+" 位";
}
let residentTravelMode=false,residentTravelWorld=null,residentTravelRows=[];
const TRAVEL_COLORS={rule:"#88d4ff",need:"#ff9eaa",ai:"#c9b7ff",unknown:"#cbd5e1"};
function currentResidentTravel(){
 if(residentTravelWorld!==W){residentTravelWorld=W;residentTravelRows=residentTravelLayer(W)}
 return residentTravelRows;
}
// Keep live route controls keyed by resident ID. Do not replace or reorder
// surviving buttons on a tick; an in-progress click/keyboard focus must not
// jump to another moving resident. IDs and handlers never cross world epochs.
let residentTravelListEpoch=-1,residentTravelEmpty=null;
const residentTravelButtons=new Map();
function updateResidentTravelLegend(){
 const host=$("residentTravelLegend"),list=$("residentTravelRows"),toggle=$("residentTravelToggle"),visible=!!(residentTravelMode&&W);
 const focused=()=>list.contains(document.activeElement);
 if(!visible||residentTravelListEpoch!==worldEpoch){
  if(focused())toggle.focus({preventScroll:true});
  if(list.childElementCount)list.replaceChildren();
  residentTravelButtons.clear();residentTravelEmpty=null;residentTravelListEpoch=worldEpoch;
 }
 host.hidden=!visible;if(!visible)return;
 const rows=currentResidentTravel(),label=$("residentTravelCount"),title=rows.length+" 位居民实际在途 · 剩余共 "+rows.reduce((s,r)=>s+r.steps,0)+" 格";
 if(label.textContent!==title)label.textContent=title;
 const active=new Set(rows.map(r=>r.id));
 for(const [id,entry] of residentTravelButtons)if(!active.has(id)){
  if(document.activeElement===entry.button)toggle.focus({preventScroll:true});
  entry.button.remove();residentTravelButtons.delete(id);
 }
 if(!rows.length){
  if(!residentTravelEmpty){residentTravelEmpty=document.createElement("small");residentTravelEmpty.textContent="当前没有可核实的在途居民。";list.append(residentTravelEmpty)}
  return;
 }
 if(residentTravelEmpty){residentTravelEmpty.remove();residentTravelEmpty=null}
 for(const r of rows){
  let entry=residentTravelButtons.get(r.id);
  if(!entry){
   const b=document.createElement("button"),name=document.createElement("b"),detail=document.createElement("small"),epoch=worldEpoch;
   b.type="button";b.className="resident-route-chip";b.dataset.residentRoute=r.id;detail.id="resident-route-detail-"+r.id;
   b.setAttribute("aria-describedby",detail.id);
   entry={button:b,name,detail,kind:null};residentTravelButtons.set(r.id,entry);b.append(name,detail);list.append(b);
   b.onclick=()=>{if(residentTravelMode&&W&&epoch===worldEpoch&&residentTravelButtons.get(r.id)?.button===b&&currentResidentTravel().some(r=>r.id===b.dataset.residentRoute))observeResident(b.dataset.residentRoute)};
  }
  const name=r.name+" → "+r.place,detail=r.steps+" 格 · "+r.origin,accessible="观察在途居民 "+r.name+" 前往 "+r.place;
  if(entry.name.textContent!==name)entry.name.textContent=name;
  if(entry.detail.textContent!==detail)entry.detail.textContent=detail;
  if(entry.button.getAttribute("aria-label")!==accessible)entry.button.setAttribute("aria-label",accessible);
  if(entry.kind!==r.kind){entry.kind=r.kind;entry.button.style.setProperty("--route-color",TRAVEL_COLORS[r.kind]||TRAVEL_COLORS.unknown)}
 }
}
$("residentTravelToggle").onclick=()=>{residentTravelMode=!residentTravelMode;const b=$("residentTravelToggle");b.setAttribute("aria-pressed",String(residentTravelMode));b.textContent=residentTravelMode?"居民路线 · 开":"居民路线";updateResidentTravelLegend()};
function drawResidentTravelLayer(){
 if(!W||!residentTravelMode||mapView==="resident")return;const rows=currentResidentTravel(),scale=camera.scale;
 ctx.save();ctx.lineWidth=2.25/scale;ctx.lineCap="round";ctx.lineJoin="round";
 for(const r of rows){const color=TRAVEL_COLORS[r.kind],end=r.path.at(-1);
  ctx.strokeStyle=color;ctx.globalAlpha=.78;ctx.setLineDash([5/scale,5/scale]);ctx.beginPath();ctx.moveTo(r.x*T+16,r.y*T+16);for(const p of r.path)ctx.lineTo(p.x*T+16,p.y*T+16);ctx.stroke();
  ctx.setLineDash([]);ctx.globalAlpha=.95;ctx.beginPath();ctx.arc(end.x*T+16,end.y*T+16,5/scale,0,Math.PI*2);ctx.stroke();
 }
 ctx.restore();
}
let walkAtlasMode=false,walkAtlasCanvas=null,walkAtlasKey=null;
function setWalkAtlasMode(enabled){
 walkAtlasMode=!!enabled;const b=$("walkAtlasToggle");b.setAttribute("aria-pressed",String(walkAtlasMode));b.textContent=walkAtlasMode?"我的足迹 · 开":"我的足迹";if(W&&tab==="explore")renderPanel();
}
$("walkAtlasToggle").onclick=()=>setWalkAtlasMode(!walkAtlasMode);
function drawWalkAtlas(){
 if(!W||!walkAtlasMode)return;
 const r=W.player?.walkAtlas,key=r?[r.width,r.height,r.mask,Number.isSafeInteger(r.steps)&&r.steps>0,Number.isSafeInteger(r.startedAt)&&Number.isSafeInteger(r.lastAt)&&r.startedAt>=0&&r.startedAt<=r.lastAt&&r.lastAt<=W.minute].join(":"):"empty";
 if(key!==walkAtlasKey){walkAtlasKey=key;if(!walkAtlasCanvas){walkAtlasCanvas=document.createElement("canvas");walkAtlasCanvas.width=MAP_CONFIG.width*T;walkAtlasCanvas.height=MAP_CONFIG.height*T}const g=walkAtlasCanvas.getContext("2d");g.clearRect(0,0,walkAtlasCanvas.width,walkAtlasCanvas.height);g.fillStyle="rgba(103,235,220,.37)";g.strokeStyle="rgba(154,252,231,.85)";g.lineWidth=2;
  for(const p of walkAtlasView(W).points){g.fillRect(p.x*T+4,p.y*T+4,T-8,T-8);g.strokeRect(p.x*T+4,p.y*T+4,T-8,T-8)}
 }
 if(walkAtlasCanvas)ctx.drawImage(walkAtlasCanvas,0,0);
}
let footfallMode=false,footfallWindow=180,footfallWorld=null,footfallCachedWindow=0,footfallCache=null;
let sameRouteCache=[],sameRouteChoice=null,sameRouteIndex=0,sameRouteRunning=false,sameRouteNextAt=0;
function sameRouteKey(row){return JSON.stringify([row.at,...row.ids]);}
function currentSameRoute(){
 if(!footfallMode||!W||sameRouteChoice?.world!==worldMode)return null;
 currentFootfall();return sameRouteCache.find(r=>sameRouteKey(r)===sameRouteChoice.key)||null;
}
function clearSameRoute(){
 sameRouteChoice=null;sameRouteIndex=0;sameRouteRunning=false;sameRouteNextAt=0;
 $("sameRouteReplay").hidden=true;
}
function updateSameRoutePanel(){
 const r=currentSameRoute(),panel=$("sameRouteReplay");
 if(!r){clearSameRoute();return}
 const f=sameRouteFrame(r,sameRouteIndex);if(!f){clearSameRoute();return}
 panel.hidden=false;
 const names=r.ids.map(id=>W.npcs.find(n=>n.id===id)?.name||"居民"),title=names.join(" 与 ")+" · "+dt(r.at)+" 结束的节拍";
 if($("sameRouteTitle").textContent!==title)$("sameRouteTitle").textContent=title;
 const detail="同步微步 "+f.step+" · 回放 "+f.index+"/"+f.steps+" 格 · "+f.positions.map((p,i)=>names[i]+" ("+p.x+", "+p.y+")").join(" / ");
 if($("sameRouteStep").textContent!==detail)$("sameRouteStep").textContent=detail;
 $("sameRoutePrev").disabled=f.index===0;$("sameRouteNext").disabled=f.index===f.steps;
 $("sameRoutePlay").textContent=sameRouteRunning?"暂停回放":"播放步伐";
 for(const b of $("sameRouteRows").querySelectorAll("[data-same-route]"))b.setAttribute("aria-pressed",String(sameRouteCache[Number(b.dataset.sameRoute)]&&sameRouteKey(sameRouteCache[Number(b.dataset.sameRoute)])===sameRouteChoice.key));
}
function updateSameRouteLegend(){
 currentFootfall();const host=$("sameRouteRows"),visible=sameRouteCache.slice(0,6),count=sameRouteCache.length+" 段";
 if($("sameRouteCount").textContent!==count)$("sameRouteCount").textContent=count;
 const html=visible.length?visible.map((r,i)=>'<button data-same-route="'+i+'" aria-pressed="'+String(sameRouteChoice?.world===worldMode&&sameRouteChoice.key===sameRouteKey(r))+'">'+esc(r.ids.map(id=>W.npcs.find(n=>n.id===id)?.name||"居民").join(" · "))+' · '+esc(dt(r.at))+' · '+r.steps+' 格</button>').join(""):'<small>窗口内暂无可核实的同路片段。</small>';
 if(host.innerHTML!==html){host.innerHTML=html;host.querySelectorAll("[data-same-route]").forEach(b=>b.onclick=()=>{if(!W||!footfallMode||busy||playerTraveling()||heldKeys.size)return;currentFootfall();const r=sameRouteCache[Number(b.dataset.sameRoute)];if(!r)return;sameRouteChoice={world:worldMode,key:sameRouteKey(r)};sameRouteIndex=0;sameRouteRunning=false;const p=r.paths.flat(),cx=(Math.min(...p.map(x=>x.x))+Math.max(...p.map(x=>x.x)))/2,cy=(Math.min(...p.map(x=>x.y))+Math.max(...p.map(x=>x.y)))/2;setView("survey",{x:cx*T+16,y:cy*T+16});updateSameRoutePanel();revealMapForMove();$("sameRouteReplay").scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"})})}
 updateSameRoutePanel();
}
function stepSameRoute(delta){
 const r=currentSameRoute();if(!r)return;const next=Math.min(r.steps,Math.max(0,sameRouteIndex+delta));
 sameRouteRunning=false;sameRouteIndex=next;updateSameRoutePanel();
}
$("sameRoutePrev").onclick=()=>stepSameRoute(-1);
$("sameRouteNext").onclick=()=>stepSameRoute(1);
$("sameRoutePlay").onclick=()=>{const r=currentSameRoute();if(!r)return;if(sameRouteRunning){sameRouteRunning=false}else{if(sameRouteIndex===r.steps)sameRouteIndex=0;sameRouteRunning=true;sameRouteNextAt=performance.now()+500}updateSameRoutePanel()};
$("sameRouteClose").onclick=()=>{clearSameRoute();if(W&&footfallMode)updateSameRouteLegend()};
function drawSameRoute(now){
 if(!footfallMode||!sameRouteChoice)return;
 const r=currentSameRoute();if(!r){clearSameRoute();return}
 if(mapView!=="survey"){if(sameRouteRunning){sameRouteRunning=false;updateSameRoutePanel()}return;}
 if(sameRouteRunning&&now>=sameRouteNextAt){sameRouteIndex=Math.min(r.steps,sameRouteIndex+1);sameRouteNextAt=now+500;if(sameRouteIndex===r.steps)sameRouteRunning=false;updateSameRoutePanel();}
 const f=sameRouteFrame(r,sameRouteIndex);if(!f)return;
 ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
 for(let i=0;i<2;i++){
  const color=i?"#dec0ff":"#ffe087",off=(i?4:-4)/camera.scale,px=p=>p.x*T+16+off,py=p=>p.y*T+16+off;
  ctx.beginPath();ctx.moveTo(px(r.paths[i][0]),py(r.paths[i][0]));for(const p of r.paths[i].slice(1))ctx.lineTo(px(p),py(p));ctx.strokeStyle="#303642";ctx.lineWidth=5/camera.scale;ctx.stroke();ctx.strokeStyle=color;ctx.globalAlpha=.45;ctx.lineWidth=2/camera.scale;ctx.stroke();ctx.globalAlpha=1;
  const path=f.paths[i];ctx.beginPath();ctx.moveTo(px(path[0]),py(path[0]));for(const p of path.slice(1))ctx.lineTo(px(p),py(p));ctx.lineWidth=3/camera.scale;ctx.strokeStyle=color;ctx.stroke();
  const p=f.positions[i];ctx.beginPath();ctx.arc(px(p),py(p),5/camera.scale,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle="#263442";ctx.lineWidth=1.6/camera.scale;ctx.stroke();
 }
 ctx.restore();
}

function currentFootfall(){
 if(footfallWorld!==W||footfallCachedWindow!==footfallWindow){footfallWorld=W;footfallCachedWindow=footfallWindow;footfallCache=residentFootfall(W,footfallWindow);sameRouteCache=residentSameRoute(W,footfallWindow)}
 return footfallCache;
}
function updateFootfallLegend(){
 const host=$("footfallLegend");host.hidden=!footfallMode||!W;if(host.hidden){clearSameRoute();return;}
 const v=currentFootfall(),text=v.observedMinutes?("实际记录 "+v.observedMinutes+" 分钟 · "+v.movers+" 位行走居民 · "+v.steps+" 步 / "+v.points.length+" 格"):"尚无实际足迹，推进生活后显示（旧档不补记）";
 if($("footfallCount").textContent!==text)$("footfallCount").textContent=text;
 const rows=$("footfallHotspots"),html=v.points.slice(0,3).map(p=>'<button data-footfall-x="'+p.x+'" data-footfall-y="'+p.y+'" title="'+esc(p.ids.map(id=>W.npcs.find(n=>n.id===id)?.name||"居民").join("、"))+'">查看热点 ('+p.x+', '+p.y+') · '+p.count+' 位 / '+p.steps+' 步</button>').join("");
 if(rows.innerHTML!==html){rows.innerHTML=html;rows.querySelectorAll("[data-footfall-x]").forEach(b=>b.onclick=()=>{const x=Number(b.dataset.footfallX),y=Number(b.dataset.footfallY);if(!W||!currentFootfall().points.some(p=>p.x===x&&p.y===y))return;setView("survey",{x:x*T+16,y:y*T+16});revealMapForMove()})}
 updateSameRouteLegend();
}
$("footfallToggle").onclick=()=>{footfallMode=!footfallMode;$("footfallToggle").setAttribute("aria-pressed",String(footfallMode));$("footfallToggle").textContent=footfallMode?"步行热度 · 开":"步行热度";updateFootfallLegend()};
$("footfallWindow").onchange=()=>{footfallWindow=Number($("footfallWindow").value);updateFootfallLegend()};
function drawFootfall(){
 if(!W||!footfallMode)return;
 for(const p of currentFootfall().points){const x=p.x*T,y=p.y*T,color=p.count>=3?"#ff7548":p.count===2?"#ffc65b":"#43d6c0";ctx.globalAlpha=p.count>=3?.68:p.count===2?.54:.40;rect(ctx,x+1,y+1,T-2,T-2,color);ctx.globalAlpha=.85;rect(ctx,x+2,y+T-5,T-4,3,color)}
 ctx.globalAlpha=1;
}
$("needMapToggle").onclick=()=>{mapNeedMode=!mapNeedMode;$("needMapToggle").setAttribute("aria-pressed",String(mapNeedMode));$("needMapToggle").textContent=mapNeedMode?"需求图层 · 开":"需求图层";lastLabelLayout=-Infinity;lastMiniDraw=-Infinity;updateNeedMapLegend()};

function updateResidentLocator(){
 const select=$("residentLocate"),chosen=select.value;
 const options=W?.npcs.map(n=>({id:n.id,text:n.name+" · "+(n.destination?"前往 "+(sites[n.destination]?.name||"小镇"):(sites[n.location]?.name||"街道"))}))||[];
 const markup=options.map(n=>'<option value="'+esc(n.id)+'">'+esc(n.text)+'</option>').join("");
 // Do not replace a focused select as NPCs move; its list refreshes on blur.
 if(document.activeElement!==select&&select.renderedHTML!==markup){select.renderedHTML=markup;select.innerHTML=markup;select.value=options.some(n=>n.id===chosen)?chosen:options.some(n=>n.id===selected)?selected:options[0]?.id||""}
 select.disabled=!options.length;$("locateResident").disabled=!options.length;
}
$("residentLocate").addEventListener("blur",updateResidentLocator);
$("locateResident").onclick=()=>observeResident($("residentLocate").value);
$("labelMode").onclick=()=>{smartLabels=!smartLabels;$("labelMode").textContent=smartLabels?"清晰标签":"全部标签";$("labelMode").setAttribute("aria-pressed",String(smartLabels));lastLabelLayout=-Infinity};
function updateMapLabels(){
 for(const item of mapLabels){
  const x=camera.ox+(item.x-camera.x)*camera.scale,y=camera.oy+(item.y-camera.y)*camera.scale;
  const visible=x>=12&&x<=canvas.width-12&&y>=9&&y<=canvas.height-9;
  if(item.el.hidden===visible)item.el.hidden=!visible;
  if(item.id==="workshop"&&typeof currentWorkshopSampleModel==="function"){const v=currentWorkshopSampleModel(W),text=item.name+(W&&(v.complete||v.pending)?" · 试片 "+v.complete+"/"+v.slots.length:"");if(item.el.textContent!==text)item.el.textContent=text}
  if(visible){
   const left=(x/canvas.width*100).toFixed(2)+"%",top=(y/canvas.height*100).toFixed(2)+"%";
   if(item.el.style.left!==left)item.el.style.left=left;
   if(item.el.style.top!==top)item.el.style.top=top;
  }
 }
}
const VIEW_BUTTONS={follow:"viewFollow",overview:"viewOverview",east:"viewEast",south:"viewSouth",forest:"viewForest",farEast:"viewFarEast",resident:"viewResident",survey:"viewSurvey"},VIEW_LABELS={follow:"跟随旅行者",overview:"全镇地图",east:"东部生活区",south:"南部花径与南境潮岸",forest:"东境森林与松语泉",farEast:"远东溪谷 · 晴岚花坡、望涛木台与云廊遗迹",resident:"居民观察模式",survey:"自由观察视野"};
function setMiniVisible(show){
 $("miniPanel").hidden=!show;if(typeof updateGameCameraButtons==="function")updateGameCameraButtons();$("miniToggle").setAttribute("aria-expanded",String(show));$("miniToggle").classList.toggle("active",show);lastMiniDraw=-Infinity;
}
function cameraCenter(){return {x:camera.x+(canvas.width/2-camera.ox)/camera.scale,y:camera.y+(canvas.height/2-camera.oy)/camera.scale}}
function setView(view,focus=null,sessionId=null){
 if(!VIEW_BUTTONS[view])return;
 reunionSurveyView=null;
 if(view!=="follow"){gameFollowBottomPad=0;if(typeof cancelAdventureKeyboard==="function")cancelAdventureKeyboard()}
 if(view!=="survey"&&sameRouteChoice){clearSameRoute();if(W&&footfallMode)updateSameRouteLegend();}
 if(view==="survey"){if(focus)surveyCenter=focus;else if(mapView!=="survey")surveyCenter=cameraCenter();setMiniVisible(true)}

 if(view==="resident"){if(!W?.npcs.some(n=>n.id===selected))return;observedNPC=selected}else observedNPC=null;
 observedConversation=view==="resident"&&sessionId&&conversationObservation(W,renderPos,sessionId,T)?sessionId:null;
 mapView=view;observerKey="";observerCache=null;
 if(typeof updateGameCameraButtons==="function")updateGameCameraButtons();
 for(const [key,id] of Object.entries(VIEW_BUTTONS)){const b=$(id);const active=view===key&&!(key==="resident"&&observedConversation);b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))}
 $("viewLabel").textContent=observedConversation?"居民对话观察":VIEW_LABELS[view];const liveButton=$("conversationStatus")?.querySelector("[data-conversation-observe]");if(liveButton){liveButton.setAttribute("aria-pressed",String(!!observedConversation));liveButton.textContent=observedConversation?"结束对话观察":"观察当前对话"}updateObserverHUD();if(W)updateNearbyHUD();
 document.querySelectorAll("[data-observe-npc]").forEach(b=>{const active=mapView==="resident"&&observedNPC===b.dataset.observeNpc;b.setAttribute("aria-pressed",String(active));b.textContent=active?"结束观察":"观察居民"});
}
function observeResident(id){if(!W?.npcs.some(n=>n.id===id))return;selected=id;draft="";setView("resident");setTab("people");revealMapForObservation()}
function observeLiveConversation(id){
 if(!W)return;
 if(mapView==="resident"&&observedConversation===id){setView("follow");renderUI();revealMapForObservation();return}
 const focus=conversationObservation(W,renderPos,id,T);if(!focus)return;
 selected=focus.ids[0];draft="";setView("resident",null,id);renderUI();revealMapForObservation();
}
function observedRoute(){
 if(!W||mapView!=="resident"||observedConversation)return null;const n=W.npcs.find(n=>n.id===observedNPC);if(!n)return null;
 const key=[n.id,n.x,n.y,n.destination,n.location,n.action,n.goal].join("|");
 if(key!==observerKey){observerKey=key;observerCache=residentObservation(W,n.id)}return observerCache;
}
let mapConversationPreview=null,mapGreetingPlaybackState=null;
function updateMapConversationCue(current,pair,preview=null){
 const button=$("viewConversation"),focused=document.activeElement===button;
 button.hidden=!current;button.setAttribute("aria-pressed",String(!!pair));button.classList.toggle("active",!!pair);
 const names=current?.names?.join(" ↔ ")||"";
 const game=gameShellActive(),label=pair?"结束对话观察":"观察对话";
 const fallback=game&&current&&preview?.id===current.id?preview:null;
 const text=game&&current?(fallback?(pair?"↩ 返回 · ":"💬 观察 · ")+fallback.speaker+"："+fallback.text:pair?"↩ 返回旅人 · "+names:"💬 "+names+" · 观察对话"):label;
 if(button.textContent!==text)button.textContent=text;
 button.setAttribute("aria-label",current?label+"： "+names:label);
 button.setAttribute("title",fallback?label+"："+names+" · "+fallback.speaker+"："+fallback.text:"观察两位正在实际交谈的居民，不移动旅人");button.setAttribute("data-dialogue-preview",String(!!fallback));
 if(!current&&focused&&game&&!gameDrawer&&!$("quickDialog").open&&!$("newDialog").open)canvas.focus({preventScroll:true});
}
function updateObserverHUD(){
 const status=$("observerStatus"),hint=$("placeHint"),pair=observedConversation&&conversationObservation(W,renderPos,observedConversation,T),ob=observedRoute(),active=!!(ob||pair);
 status.hidden=!active;$("observerReturn").hidden=!active;$("observerControls").hidden=!active;$("viewResident").disabled=!W;const current=conversationObservation(W),last=W?.conversation?.dialogue?.at(-1),preview=mapConversationPreview&&current&&mapConversationPreview.id===current.id&&typeof last?.text==="string"&&Array.from(last.text.trim()).slice(0,44).join("")+(Array.from(last.text.trim()).length>44?"…":"")===mapConversationPreview.text?mapConversationPreview:null;updateMapConversationCue(current,pair,preview);
 const tip=pair?"观察真实对话 · 不移动旅人 · 方向键返回":active?"观察模式 · 点击居民或名字牌切换 · 方向键返回旅行者":mapView==="survey"?"自由视野 · 点击名字牌查看档案 · 地图寻路":"点名字牌查看 · 点角色走近 · 按住方向键移动";
 if(hint.textContent!==tip)hint.textContent=tip;
 if(!active)return;
 if(pair){const text="观察对话 "+pair.names.join(" ↔ ")+" · "+(W.conversation.topic?.label||"真实交谈");if(status.textContent!==text)status.textContent=text;return}
 const description="观察 "+ob.name+" · "+(ob.destination?"前往 "+sites[ob.destination].name+" · "+(ob.path?ob.path.length+" 格剩余":"路线暂不可用"):(actionNames[ob.action]||ob.action)+" · "+(sites[ob.location]?.name||"小镇街道"))+" · 金色实际足迹／青色规划";
 const cargo=carrierCargo(W,ob.id),postal=ob.id==="post"?currentPostalFrame():null,meal=residentMealVisual(W,W.npcs.find(n=>n.id===ob.id)),message=description+(meal?" · "+meal.label+" · 饱腹 +"+meal.gain+" · #"+meal.eventId:"")+(postal?" · 邮路 "+postal.count+"/2站 · "+(postal.issued?"镇报已发行":postal.phase==="travel"?"尚未抵达":postal.phase==="work"?"实际工作":"非邮路工作"):"")+(cargo?.phase==="transit"&&cargo.carrierId===ob.id?" · "+cargo.label+" · "+cargo.status+" #"+cargo.eventId:"");
 if(status.textContent!==message)status.textContent=message;
}
for(const [key,id] of Object.entries(VIEW_BUTTONS))$(id).onclick=()=>{setView(key);if(key==="resident"||key==="follow")revealMapForObservation();else revealMapForMove()};
$("observerReturn").onclick=()=>{setView("follow");renderUI();revealMapForObservation()};
$("viewConversation").onclick=()=>{const c=conversationObservation(W);if(c)observeLiveConversation(c.id)};
$("miniToggle").onclick=()=>setMiniVisible($("miniPanel").hidden);
const miniCanvas=$("miniMap"),miniCtx=miniCanvas.getContext("2d");miniCtx.imageSmoothingEnabled=false;
function zoomSurvey(delta){
 if(!W)return;const scale=mapView==="survey"?surveyZoom:camera.scale,next=surveyZoomStep(scale,delta);if(next===null)return;
 const focus=cameraCenter();surveyZoom=next;setView("survey",focus);
}
$("miniZoomOut").onclick=()=>zoomSurvey(-1);$("miniZoomIn").onclick=()=>zoomSurvey(1);
miniCanvas.onclick=e=>{
 if(!W)return;const b=miniCanvas.getBoundingClientRect(),focus=minimapTarget((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height,ground.width,ground.height);
 if(focus)setView("survey",focus);
};
miniCanvas.addEventListener("keydown",e=>{
 const shift={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!shift||!W)return;
 e.preventDefault();e.stopPropagation();const p=cameraCenter(),focus=minimapTarget((p.x+shift[0]*4*T)/ground.width,(p.y+shift[1]*4*T)/ground.height,ground.width,ground.height);if(focus)setView("survey",focus);
});
function drawMiniMap(now){
 if($("miniPanel").hidden)return;
 if(!W){miniCtx.clearRect(0,0,miniCanvas.width,miniCanvas.height);return}
 if(now-lastMiniDraw<100)return;lastMiniDraw=now;
 const mw=miniCanvas.width,mh=miniCanvas.height;miniCtx.drawImage(ground,0,0,mw,mh);
 if(typeof updateAdventureMiniMap==="function")updateAdventureMiniMap(miniCtx,W,mw,mh,ground.width,ground.height,T);
 const dot=(n,color,r)=>{
  const p=renderPos[n.id]||{x:n.x*T+16,y:n.y*T+16},x=p.x/ground.width*mw,y=p.y/ground.height*mh;
  if(!Number.isFinite(x)||!Number.isFinite(y))return;
  miniCtx.beginPath();miniCtx.arc(x,y,r,0,Math.PI*2);miniCtx.fillStyle=color;miniCtx.fill();miniCtx.strokeStyle="#183139";miniCtx.lineWidth=1;miniCtx.stroke();
 };
 for(const n of W.npcs){
  const need=mapNeedMode?currentMapNeeds().get(n.id):null;
  if(need){if(need.food&&need.company)dot(n,"#c7a9ff",4.5);dot(n,need.food?"#ffbd7a":"#c7a9ff",need.food&&need.company?2.9:3.5)}
  else dot(n,"#91dcff",2.6);
 }
 for(const n of W.visitors||[])dot(n,"#93efb1",2.5);
 dot({...W.player,id:"player"},"#ffe48c",3.7);
 const v=minimapViewport(camera,ground.width,ground.height,canvas.width,canvas.height,mw,mh);
 if(v){miniCtx.strokeStyle="#ffffff";miniCtx.lineWidth=1.4;miniCtx.strokeRect(Math.max(1,v.x),Math.max(1,v.y),Math.min(mw-2,v.w),Math.min(mh-2,v.h))}
 const label=mapView==="overview"?"全图":Math.round(camera.scale*100)+"% 视野";if($("miniScale").textContent!==label)$("miniScale").textContent=label;
 const scale=mapView==="survey"?surveyZoom:camera.scale;
 $("miniZoomOut").disabled=surveyZoomStep(scale,-1)===null;$("miniZoomIn").disabled=surveyZoomStep(scale,1)===null;
}
setView("overview");
// The latest actual private reply must correspond to a supported question.
function quickDirectionPlace(n){
 const a=n?.chat?.at(-2),b=n?.chat?.at(-1);
 return a?.from==="player"&&b?.from===n.id&&b.source==="rule"&&Object.hasOwn(MAP_CONFIG.places,b.directionPlace)&&mapDirectionQuery(a.text)===b.directionPlace?b.directionPlace:null;
}
$("quickInput").addEventListener("input",()=>{
 const configured=mode==="ai"&&model.configured&&model.canUseAI&&!model.quotaReached,candidate=nearbyResidentView(W).find(n=>n.id===quickNPC);
 updateQuickModeText(candidate,configured);
 $("quickSend").disabled=!candidate||!quickSessionCurrent(quickSession)||quickSession.pending||nearbyLocked()||mode==="ai"&&!configured&&!quickFreeQuestion($("quickInput").value);
});
function fillQuickDirection(id){
 const s=quickSession,input=$("quickInput");
 if(!Object.hasOwn(MAP_CONFIG.places,id)||!quickSessionCurrent(s)||s.pending||nearbyLocked()||!$("quickDialog").open||input.value.trim()||!nearbyResidentView(W).some(n=>n.id===s.npc))return false;
 input.value=MAP_CONFIG.places[id].name+"怎么走？";
 input.dispatchEvent(new Event("input",{bubbles:true})); // update the regular composer, never submit
 return true;
}
$("quickDirectionChoice").innerHTML='<option value="">🧭 问路 · 免费</option>'+Object.entries(MAP_CONFIG.places).map(([id,p])=>'<option value="'+esc(id)+'">'+esc(p.name)+'</option>').join("");
$("quickDirectionChoice").onchange=()=>{const choice=$("quickDirectionChoice"),id=choice.value;choice.value="";fillQuickDirection(id);};
$("quickDirection").onclick=()=>{
 const s=quickSession,id=quickDirectionPlace(W?.npcs.find(n=>n.id===quickNPC));
 if(!id||!quickSessionCurrent(s)||s.pending||busy||playerTraveling()||heldKeys.size||!$("quickDialog").open)return;
 const key="place:"+id,v=destinationFinderPlan(W,key);if(!v||v.path===null)return;
 if($("quickInput").value.trim())s.interrupted=true; // preserve any unsent draft
 if(!closeQuickResident())return;
 destinationKey=key;destinationCacheWorld=null;updateDestinationHUD();setView("overview");revealMapForMove();
};
function currentDestinationPreview(){
 if(!W||!destinationKey)return null;
 if(destinationCacheWorld!==W||destinationCacheKey!==destinationKey){destinationCacheWorld=W;destinationCacheKey=destinationKey;destinationCache=destinationFinderPlan(W,destinationKey);}
 return destinationCache;
}
function updateDestinationHUD(){
 const panel=$("destinationRouteHUD"),v=currentDestinationPreview();if(!panel)return;panel.hidden=!destinationKey||!W;if(panel.hidden)return;
 let title=v?"🧭 路线预览："+v.name:"目的地暂不可用",detail=!v?"目标已经离开当前小镇。":playerTraveling()?"正在沿合法路线步行 · 不自动追赶目标":v.path===null?"当前位置无可通行路径":!v.path.length?"已到达 "+(v.kind==="resident"?"居民3个可通行格内":"目的地")+" · 清除后恢复任务路线":"目标位置 ("+v.x+", "+v.y+") · "+v.distance+" 个合法步行格 · 紫色虚线（原任务保留）";
 if(v?.kind==="resident"&&v.path?.length&&!playerTraveling())detail="步行 "+v.distance+" 格至紫色圆点 · 进入交谈范围 · 居民会移动（原任务保留）";
 if(v?.kind==="place"&&v.path?.length&&!playerTraveling()){
  const guidance=mapRouteGuidance(W.player,v.path);
  if(guidance.first)detail+=" · 先向"+guidance.first.dir+guidance.first.steps+"格"+(guidance.bridgeIndex>=0?" · 经"+BRIDGE_WALK_NAMES[guidance.bridgeIndex]:"");
 }
 const meet=$("destinationRouteMeet"),option=v?.kind==="resident"?residentMeetingOption(W,v.id):null;
 if(v?.kind==="meeting"){
  title="🧭 提前会合："+v.name;
  if(v.state==="changed")detail=v.residentName+" 的行程已变更或已离开 "+v.placeName+"。未自动改路线；返回当前居民位置重新选择。";
  else if(playerTraveling())detail="正在沿合法路线前往 "+v.placeName+" · 不自动追赶";
  else{
   const resident=v.state==="arrived"?v.residentName+" 已实际抵达":v.residentName+" 仍在途中 · 剩余 "+v.residentRemaining+" 格（非保证到达时间）";
   detail=resident+"；"+(v.path===null?"当前位置无可通行路径":v.distance===0?(v.state==="arrived"?"你已在地标3个可通行格内，可查看居民档案":"你已到等候点，等待居民实际抵达"):"你还需 "+v.distance+" 个合法步行格")+"。";
  }
 }
 if($("destinationRouteTitle").textContent!==title)$("destinationRouteTitle").textContent=title;if($("destinationRouteDetail").textContent!==detail)$("destinationRouteDetail").textContent=detail;
 const arrivedResident=v?.kind==="resident"&&v.path?.length===0&&nearbyResidentView(W).some(n=>n.id===v.id);
 $("destinationRouteGo").textContent=arrivedResident?"与 "+v.name+" 交谈":v?.kind==="meeting"?"前往等候点":"按预览步行";
 $("destinationRouteGo").disabled=(!v?.path?.length&&!arrivedResident)||busy||playerTraveling()||!!heldKeys.size||!!keyPosition;
 meet.hidden=!(v?.kind==="meeting"||option);meet.disabled=busy||playerTraveling()||!!heldKeys.size;
 if(!meet.hidden)meet.textContent=v.kind==="meeting"?"返回当前居民位置":"提前去 "+option.placeName+" 等候";
}
function updateDestinationFinder(){
 const root=$("destinationFinder");if(!root)return;root.hidden=!W;updateDestinationHUD();if(!W||!root.open)return;
 const rows=destinationFinderChoices(W,$("destinationQuery").value,$("destinationKind").value),count=$("destinationCount"),host=$("destinationResults");
 const text=rows.length+" 个匹配目的地 · 合法路线距离";if(count.textContent!==text)count.textContent=text;
 const html=rows.map(r=>'<button data-destination-key="'+esc(r.key)+'"><span><b>'+esc(r.name)+'</b><small>'+esc(r.detail)+'</small></span><span>'+ (r.distance===null?"不可达":r.distance===0?"已到达":r.distance+" 格")+'</span></button>').join("")||'<div class="empty">没有匹配名称、区域或服务的目的地。</div>';
 if(host.renderedHTML!==html){host.renderedHTML=html;host.innerHTML=html;host.querySelectorAll("[data-destination-key]").forEach(b=>b.onclick=()=>{if(!W||busy||playerTraveling())return;destinationKey=b.dataset.destinationKey;destinationCacheWorld=null;root.open=false;updateDestinationHUD();setView("overview");revealMapForMove();})}
}
function clearDestinationFinder(reset=false){
 reunionSurveyView=null;destinationKey=null;destinationCacheWorld=null;destinationCacheKey=null;destinationCache=null;
 if(reset){$("destinationQuery").value="";$("destinationKind").value="all";$("destinationFinder").open=false;$("destinationFinder").hidden=true;$("destinationResults").innerHTML="";$("destinationResults").renderedHTML=""}
 updateDestinationHUD();
}
$("destinationFinder").addEventListener("toggle",updateDestinationFinder);$("destinationQuery").addEventListener("input",updateDestinationFinder);$("destinationKind").addEventListener("change",updateDestinationFinder);
function cancelDestinationPreview(){
 const v=reunionSurveyView,returnToTraveler=!!v&&v.key===destinationKey&&v.epoch===worldEpoch&&v.mode===worldMode&&mapView==="survey";
 clearDestinationFinder();
 // Only a camera entered automatically for this reunion belongs to the
 // preview; a separately selected free view must not be overridden.
 if(returnToTraveler){setView("follow");canvas.focus({preventScroll:true})}
}
$("destinationRouteClear").onclick=cancelDestinationPreview;
$("destinationRouteMeet").onclick=()=>{const v=currentDestinationPreview(),option=v?.kind==="resident"?residentMeetingOption(W,v.id):null;if(!v||busy||playerTraveling()||heldKeys.size)return;const key=v.kind==="meeting"?"resident:"+v.id:option?.key;if(!key)return;destinationKey=key;destinationCacheWorld=null;updateDestinationHUD();setView("overview");};

$("destinationRouteGo").onclick=()=>{
 const v=currentDestinationPreview();if(!v||busy||playerTraveling()||heldKeys.size||keyPosition)return;
 if(v.kind==="resident"&&v.path?.length===0&&nearbyResidentView(W).some(n=>n.id===v.id)){setView("follow");openQuickResident(v.id);return}
 const p=v.path?.at(-1);if(p){setView("follow");act("move",p)}
};
$("placeSelect").innerHTML=Object.entries(sites).map(([id,p])=>'<option value="'+esc(id)+'">'+esc(p.name)+'</option>').join("");
$("bookmarkOpen").onclick=()=>{setTab("place");$("travelBookmarks")?.scrollIntoView({block:"start"})};
$("placeDetail").onclick=()=>openPlaceGuide($("placeSelect").value);
$("placeSelect").addEventListener("change",()=>{if(tab==="place")openPlaceGuide($("placeSelect").value)});
$("exploreOpen").onclick=()=>setTab("explore");$("mailOpen").onclick=()=>setTab("mail");$("needsOpen").onclick=()=>{setTab("needs");if(window.matchMedia("(max-width: 910px)").matches)$("content").scrollIntoView({block:"start"})};
$("visitPlace").onclick=()=>{const p=sites[$("placeSelect").value];if(p&&W&&!busy){setView("follow");act("move",{x:p.x,y:p.y})}};
function locateLifeEvent(id){
 const e=W?.events.find(a=>a.id===id),site=lifeEventSite(e);
 if(!site){show("这条日志已轮转或没有可核实地点。");return}
 eventPin=site;eventPinKey="";eventPinRoute=null;
 setView("overview");updateEventLocationHUD();
 $("map").scrollIntoView({block:"start"});
}
function clearLifeEvent(){
 eventPin=null;eventPinKey="";eventPinRoute=null;
 $("eventMapFocus").hidden=true;$("eventMapPin").hidden=true;
}
function currentEventRoute(){
 if(!W||!eventPin)return null;
 const key=[W.player.x,W.player.y,eventPin.eventId,eventPin.x,eventPin.y].join("|");
 if(key!==eventPinKey){eventPinKey=key;eventPinRoute=eventSiteRoute(W,eventPin)}
 return eventPinRoute;
}
function updateEventLocationHUD(){
 const panel=$("eventMapFocus"),pin=eventPin;
 panel.hidden=!W||!pin;if(!W||!pin){$("eventMapPin").hidden=true;return}
 const route=currentEventRoute(),walking=playerTraveling(),retained=W.events.some(e=>e.id===pin.eventId);
 const title="📍 历史事件 #"+pin.eventId+" · "+pin.name+" · "+dt(pin.at)+(pin.subject?" · "+pin.subject:"");
 if($("eventMapTitle").textContent!==title)$("eventMapTitle").textContent=title;
 const text=pin.precision+" ("+pin.x+", "+pin.y+")"+(pin.step?" · 实际第 "+pin.step+" 步":"")+" · "+(walking?"旅行者正在行走":!route?"暂无合法路线":route.path.length?"步行 "+route.path.length+" 格 · 蓝色路线预览":pin.radius===3?"已在历史地标3个可通行格内":"已在历史地点")+(retained?"":pin.historicalSource?" · 日志已轮转，依据"+pin.historicalSource+"保留":" · 日志已轮转，本次定位仍保留")+"。不是NPC当前所在位置。"+(pin.historicalSource?" 关闭历史定位后可恢复原任务路线。":"");
 if($("eventMapStatus").textContent!==text)$("eventMapStatus").textContent=text;
 $("eventMapGo").disabled=busy||walking||heldKeys.size>0||!route?.path.length;
}
function updateEventMarker(){
 const el=$("eventMapPin"),p=eventPin;
 if(!W||!p){el.hidden=true;return}
 const sx=camera.ox+(p.x*T+16-camera.x)*camera.scale,sy=camera.oy+(p.y*T+16-camera.y)*camera.scale;
 const visible=sx>8&&sx<canvas.width-8&&sy>8&&sy<canvas.height-8;
 el.hidden=!visible;if(!visible)return;
 const left=(sx/canvas.width*100).toFixed(2)+"%",top=(sy/canvas.height*100).toFixed(2)+"%";
 if(el.style.left!==left)el.style.left=left;if(el.style.top!==top)el.style.top=top;
 const text="#"+p.eventId;if(el.textContent!==text){el.textContent=text;el.setAttribute("aria-label","历史事件 "+p.eventId+" 地图标记")}
}
$("eventMapOverview").onclick=()=>{if(eventPin)setView("overview")};
$("eventMapClear").onclick=clearLifeEvent;
$("eventMapGo").onclick=()=>{if(!W||!eventPin||busy||playerTraveling()||heldKeys.size)return;const route=currentEventRoute();if(!route?.path.length)return;setView("follow");act("move",route.destination)};
function updateCamera(){const actor=mapView==="resident"&&W?.npcs.find(n=>n.id===observedNPC),pair=mapView==="resident"&&observedConversation?conversationObservation(W,renderPos,observedConversation,T):null,p=pair?.center||(actor?(renderPos[actor.id]||{x:actor.x*T+16,y:actor.y*T+16}):renderPos.player||(W?{x:W.player.x*T+16,y:W.player.y*T+16}:{x:12*T+16,y:10*T+16}));
 if(mapView==="overview"){let scale=Math.min(canvas.width/ground.width,canvas.height/ground.height);camera={x:0,y:0,scale,ox:(canvas.width-ground.width*scale)/2,oy:(canvas.height-ground.height*scale)/2}}
 else if(mapView==="survey"){
  camera=surveyCamera(surveyCenter,surveyZoom,ground.width,ground.height,canvas.width,canvas.height);
  const v=reunionSurveyView;if(v&&v.key===destinationKey&&v.epoch===worldEpoch&&v.mode===worldMode&&v.pad>0)camera={...camera,oy:Math.min(v.pad,canvas.height*.12)};
 }
 else if(["east","south","forest","farEast"].includes(mapView)){
  const east=mapView==="east",forest=mapView==="forest",far=mapView==="farEast",scale=far?.78:forest?.70:east?.85:.65,x=(far?67:forest?54:east?43:27.5)*T,y=(far?20:forest?19.5:east?10.5:35)*T;
  if(typeof gameShellActive==="function"&&gameShellActive())camera=gameFollowCamera({x,y},canvas.width,canvas.height,ground.width,ground.height,Math.max(scale,Math.min(1.35,canvas.width/(32*T))));
  else camera={x:clamp(x-canvas.width/scale/2,0,(forest||far?ground.width:50*T)-canvas.width/scale),y:clamp(y-canvas.height/scale/2,0,ground.height-canvas.height/scale),scale,ox:0,oy:0};
 }else if(typeof gameShellActive==="function"&&gameShellActive()){
  const zoom=gameZoomScale(canvas.width,gameZoomIndex),point=mapView==="follow"&&typeof adventureCombatCameraAnchor==="function"?adventureCombatCameraAnchor(p,zoom,canvas.width,canvas.clientWidth,!$("gameCombatHUD").hidden,W?.player?.adventure?.wildThreat):p;
  camera=gameFollowCamera(point,canvas.width,canvas.height,ground.width,ground.height,zoom);
  if(mapView==="follow"){
   const controls=$("gameCombatControls"),desktop=canvas.clientWidth>680,active=!!controls&&!controls.hidden&&!$("gameCombatHUD").hidden;
   const adjusted=desktop?gameCombatDesktopSafeCamera(camera,p,active&&typeof adventureDesktopCameraTarget==="function"?adventureDesktopCameraTarget(W):null,canvas.width,canvas.height,canvas.clientWidth,active,gameFollowBottomPad,reducedMotion.matches):gameFollowBottomSafeCamera(camera,p,canvas.width,canvas.height,canvas.clientWidth,!$("touchControls").hidden||!$("gameCombatHUD").hidden,gameFollowBottomPad,reducedMotion.matches);
   camera=adjusted.camera;gameFollowBottomPad=adjusted.pad;
  }else gameFollowBottomPad=0;
 }
 else{gameFollowBottomPad=0;camera={x:clamp(p.x-canvas.width/2,0,ground.width-canvas.width),y:clamp(p.y-canvas.height/2,0,ground.height-canvas.height),scale:1,ox:0,oy:0}};
}
function label(text,x,y,active=false){ctx.font="bold 12px system-ui,sans-serif";const width=ctx.measureText(text).width+12;rect(ctx,x-width/2,y-12,width,17,active?"#f1df9b":"#183c36");ctx.fillStyle=active?"#26312b":"#fff6dc";ctx.textAlign="center";ctx.fillText(text,x,y+1)}
const actorLabels=new Map();
let greetingWorld=null,greetingIds=new Set(),talkWorld=null,talkIds=new Set();
function currentTalkIds(w){if(w!==talkWorld){talkWorld=w;talkIds=new Set(conversationObservation(w)?.ids||[])}return talkIds}
function currentGreetingIds(w){
 if(w!==greetingWorld){greetingWorld=w;greetingIds=new Set((w?.events||[]).filter(e=>e.at===w.minute&&e.eventType==="neighborGreeting").flatMap(e=>e.participants||[]))}
 return greetingIds;
}
function openActorNameplate(id){
 if(busy||keyPosition||heldKeys.size)return;
 const type=mapActorLabelTarget(W,id,worldMode);
 if(type==="resident"&&mapNeedMode&&currentMapNeeds().has(id)){const r=currentMapNeeds().get(id);setTab("needs");const attr=r.primary==="food"?"data-need-food":"data-need-company";[...$("content").querySelectorAll("["+attr+"]")].find(el=>el.getAttribute(attr)===id)?.scrollIntoView({block:"nearest"});return}
 if(type==="resident"&&gameShellActive()&&mapView==="follow"&&!mapNeedMode&&typeof adventureTrainerCue==="function"&&adventureTrainerCue(W,id)?.near)return openQuickResident(id);
 if(type==="resident"){if(mapView==="resident")observeResident(id);else{selected=id;draft="";$("residentLocate").value=id;setTab("people")}}
 else if(type==="visitor"&&selectVisitorMeetup(id,{overview:mapView==="resident"}))setTab("players");
}
function actorLabel(n,x,y,activity=null,gear=null,cargo=null,postal=null,nightRest=false,meal=null){
 let el=actorLabels.get(n.id);
 if(!el){el=document.createElement(n.id==="player"?"span":"button");el.className="actor-name";
  if(n.id!=="player"){el.type="button";el.title="查看档案或会合路线，不移动旅行者";const id=n.id;el.onclick=e=>{e.stopPropagation();if(!el.hidden&&!el.classList.contains("collision-hidden"))openActorNameplate(id)}}else el.setAttribute("aria-hidden","true");
  $("mapLabels").append(el);actorLabels.set(n.id,el)}
 const need=mapNeedMode?currentMapNeeds().get(n.id):null,mealCue=!mapNeedMode&&gameShellActive()&&mapView!=="resident"?currentGameMealCues().get(n.id):null,trainingCue=!mapNeedMode&&gameShellActive()&&mapView==="follow"&&typeof adventureTrainerCue==="function"?(adventureTrainerCue(W,n.id)||(typeof adventureDailyPatrolCue==="function"?adventureDailyPatrolCue(W,n.id):null)):null;
 if(n.id!=="player"){const description=trainingCue?trainingCue.detail+(trainingCue.near?" · 点击打开现场交谈":" · 走近后交谈"):mealCue?"饱腹 "+mealCue.satiety+" · 背包有"+mealCue.name+"，请靠近后交谈":null;if(description!==el.getAttribute("aria-description")){if(description)el.setAttribute("aria-description",description);else el.removeAttribute("aria-description")}const aria=trainingCue?.near?"地图交谈 "+n.name+" · "+trainingCue.detail:need?("查看居民 "+n.name+" 的需求："+(need.food?"饱腹 "+need.satiety+(need.foodServed?"（今天已受助）":""):"")+(need.company?" 社交 "+need.social+(need.companyServed?"（今天已受助）":""):"")):(n.id.startsWith("remote-")?"查看旅人 ":"查看居民 ")+n.name+(n.id.startsWith("remote-")?" · "+n.id.slice(-4).toUpperCase():"")+" 的地图档案";if(el.getAttribute("aria-label")!==aria)el.setAttribute("aria-label",aria);el.title=trainingCue?(trainingCue.near?"打开现场交谈，不自动接取或交付":trainingCue.detail+" · 走近交谈"):need?"查看居民实际需求，不移动或自动援助":mealCue?"饱腹 "+mealCue.satiety+" · 背包有"+mealCue.name+"，靠近后交谈分享":"查看档案或会合路线，不移动旅行者"}
 const sx=camera.ox+(x-camera.x)*camera.scale,sy=camera.oy+(y-camera.y)*camera.scale;
 const hidden=sx<10||sx>canvas.width-10||sy<10||sy>canvas.height-8;if(el.hidden!==hidden)el.hidden=hidden;const talking=currentTalkIds(W).has(n.id),invited=!W?.conversation&&W?.socialInvitation?.expiresAt>Date.now()&&W?.socialInvitation?.expiresTurn>=W.turn&&W?.socialInvitation?.ids?.includes(n.id);const watching=mapView==="resident"&&(observedConversation?W?.conversation?.id===observedConversation&&talking:observedNPC===n.id),greeting=currentGreetingIds(W).has(n.id),name=(watching?"◎ ":talking?"💬 ":greeting?"👋 ":invited?"🤝 ":cargo?cargo.icon+" ":meal?meal.icon+" ":nightRest?"🌙 ":postal&&["travel","work"].includes(postal.phase)?"✉ ":activity?activity.icon+" ":gear?gear.label+" ":"")+(n.id.startsWith("remote-")?n.name+" · "+n.id.slice(-4).toUpperCase():n.name)+(watching?" · "+(talking?"交谈中":cargo?.label|| (meal?"刚用餐 · 饱腹 +"+meal.gain:null)|| (postal?"邮路 "+postal.count+"/2站":null)||(nightRest?"夜间归家休息":null)||activity?.label||actionNames[n.action]||n.action):"");el.classList.toggle("map-need-food",!!need?.food);el.classList.toggle("map-need-company",!!need?.company);el.classList.toggle("map-need-urgent",!!need?.urgent);el.classList.toggle("cargo-loaded",!!cargo);el.classList.toggle("meal-restored",!!meal);el.classList.toggle("observed",watching);el.classList.toggle("talking",!!talking);el.classList.toggle("greeting",greeting);el.classList.toggle("invited",!!invited);el.classList.toggle("meal-cue",!!mealCue);el.classList.toggle("adventure-trainer-cue",!!trainingCue);const display=need?name+" · "+need.label:trainingCue?name+" · "+trainingCue.mark:mealCue?name+" 🍲":meal&&!watching&&!talking?name+" +"+meal.gain:name;if(el.textContent!==display)el.textContent=display;
 el.classList.toggle("highlight",n.id===selected||n.id==="player");el.classList.toggle("remote",n.id.startsWith("remote-"));el.classList.toggle("meetup-selected",n.id===selectedVisitor);
 if(!el.hidden){const left=(sx/canvas.width*100).toFixed(2)+"%",top=(sy/canvas.height*100).toFixed(2)+"%";if(el.style.left!==left)el.style.left=left;if(el.style.top!==top)el.style.top=top}
}
// Keep the existing observe action; only substitute a short real utterance
// when the visible pair cannot fit a readable floating bubble around HUDs.
function setMapConversationPreview(view){
 const old=mapConversationPreview,next=view?{id:view.id,speaker:view.speaker,text:view.text}:null;
 if(old?.id===next?.id&&old?.speaker===next?.speaker&&old?.text===next?.text)return;
 mapConversationPreview=next;const current=conversationObservation(W),pair=observedConversation&&conversationObservation(W,renderPos,observedConversation,T);updateMapConversationCue(current,pair,next);
}
function mapConversationHUDRects(box){
 if(!gameShellActive())return [];
 const elements=[$("gameInteraction"),$("gamePlayerHUD"),$("gameCombatHUD"),$("gameCombatControls"),$("touchControls"),$("gameFarmPanel"),$("gameFishPanel"),$("gameCookPanel"),$("gameAdventurePanel"),$("destinationRouteHUD"),$("fishingHUD"),$("miniPanel"),$("sameRouteReplay"),$("gameHint"),...document.querySelectorAll(".map-hud .hud,.map-hud button")];
 return elements.filter(el=>el&&!el.hidden&&el.getClientRects().length).map(el=>{const r=el.getBoundingClientRect();return {left:Math.max(0,r.left-box.left),top:Math.max(0,r.top-box.top),right:Math.min(box.width,r.right-box.left),bottom:Math.min(box.height,r.bottom-box.top)}}).filter(r=>r.right>r.left&&r.bottom>r.top);
}
function updateNearbyGreetingCue(view){
 const e=$("nearbyGreetingCue");if(!e)return;const visible=!!view?.greeting&&gameShellActive()&&!conversationObservation(W);
 e.hidden=!visible;if(!visible){delete e.dataset.greetingId;return}
 const text="👋 "+(view.passing?"刚才路过此处":"刚刚问候")+" · "+view.speaker+"："+view.text;if(e.textContent!==text)e.textContent=text;e.title=view.speaker+" ↔ "+view.other+" · "+view.text;e.dataset.greetingId=String(view.id);
}
function updateMapConversationBubble(box,reserved){
 const el=$("mapConversation"),live=mapConversationBubble(W,renderPos,camera,canvas.width,canvas.height,T);let view=live;
 if(!live){const playback=mapGreetingPlayback(mapGreetingPlaybackState,mapGreetingBubble(W,renderPos,camera,canvas.width,canvas.height,T),performance.now(),worldEpoch,worldMode);mapGreetingPlaybackState=playback.state;view=playback.view;}
 if(!view||!box.width||!box.height){el.hidden=true;delete el.dataset.greetingId;updateNearbyGreetingCue(null);setMapConversationPreview(null);return null}
 const speaker=el.firstElementChild,body=el.lastElementChild,label=view.greeting?"👋 "+view.speaker+" · "+(view.passing?"刚才路过此处":"刚刚问候"):"💬 "+view.speaker+" · "+(view.source==="ai"?"AI":"规则");el.dataset.greeting=String(!!view.greeting);if(view.greeting)el.dataset.greetingId=String(view.id);else delete el.dataset.greetingId;
 if(speaker.textContent!==label)speaker.textContent=label;
 if(body.textContent!==view.text)body.textContent=view.text;
 el.hidden=false;
 const a={x:view.x/canvas.width*box.width,y:view.y/canvas.height*box.height},r=el.getBoundingClientRect(),place=(view.greeting?greetingBubblePlacement:speechBubblePlacement)(a,box.width,box.height,r.width,r.height,[...reserved,...mapConversationHUDRects(box)]);
 if(!place){el.hidden=true;updateNearbyGreetingCue(view.greeting?view:null);setMapConversationPreview(view.greeting?null:view);return null}
 updateNearbyGreetingCue(null);setMapConversationPreview(null);
 el.style.left=place.left+"px";el.style.top=place.top+"px";el.style.setProperty("--tail",Math.max(8,Math.min(r.width-13,a.x-place.left))+"px");el.classList.toggle("below",place.below);el.classList.toggle("greeting-right",place.side==="right");el.classList.toggle("greeting-left",place.side==="left");if(place.side)el.style.setProperty("--tail-y",Math.max(5,Math.min(r.height-9,a.y-place.top))+"px");
 return place;
}
// Reserve quest marker and farm information. Smart mode never changes sprites or hit targets.
function layoutMapLabels(now){
 if(now-lastLabelLayout<85)return;lastLabelLayout=now;
 const host=$("mapLabels"),box=host.getBoundingClientRect(),labels=[];
 const bounds=el=>{const r=el.getBoundingClientRect();return {left:r.left-box.left,top:r.top-box.top,right:r.right-box.left,bottom:r.bottom-box.top}};
 for(const l of mapLabels)if(!l.el.hidden)labels.push({id:"place:"+l.id,el:l.el,priority:20,...bounds(l.el)});
 if(typeof adventureLabelEntries==="function")for(const l of adventureLabelEntries()){if(l.id==="starCamp")l.el.style.translate="";labels.push({...l,...bounds(l.el)})}
 for(const [id,el] of actorLabels)if(!el.hidden)labels.push({id:"actor:"+id,el,priority:id===observedNPC?100:mapView==="survey"&&reunionSurveyView?.key===destinationKey&&id===reunionSurveyView.id?98:id==="player"?95:id===selected?90:el.classList.contains("talking")?80:el.classList.contains("map-need-urgent")?78:el.classList.contains("map-need-food")||el.classList.contains("map-need-company")?72:el.classList.contains("adventure-trainer-cue")?74:el.classList.contains("meal-cue")?73:el.classList.contains("greeting")?70:id===selectedVisitor?75:el.classList.contains("invited")?65:el.classList.contains("cargo-loaded")?60:el.classList.contains("meal-restored")?58:40,...bounds(el)});
 const reserve=[$("questMarker"),$("visitorMapPin"),$("eventMapPin"),...Object.values(farmLabels),basketLabel,gardenLabel,mosaicLabel,flowerStandLabel,artLabel,boardMapPin,lightPuzzleMapPin,residentLampMapPin,fishMapPin,tideSurveyPin,...Object.values(benchPins),...Object.values(butterflyPins),...bookmarkLabels,...Object.values(gatherLabels),...Object.values(trailLabels)].filter(el=>!el.hidden).map(bounds);
 // The note sign must not cover the real sprites, their nameplates or the
 // HUD, even when the visitor and a resident stand on the same tile.
 if(!harborNoteMapPin.hidden){
  harborNoteMapPin.style.translate="";
  const r=bounds(harborNoteMapPin),spriteRects=[];
  for(const [id,el] of actorLabels){const p=hitPos[id];if(el.hidden||!p)continue;
   const x=(camera.ox+(p.x-camera.x)*camera.scale)/canvas.width*box.width,y=(camera.oy+(p.y-camera.y)*camera.scale)/canvas.height*box.height;
   const sx=camera.scale*box.width/canvas.width,sy=camera.scale*box.height/canvas.height;
   spriteRects.push({left:x-18*sx,right:x+18*sx,top:y-31*sy,bottom:y+15*sy});
  }
  const fit=typeof harborNoteLabelPlacement==="function"?harborNoteLabelPlacement(r,box.width,box.height,[...reserve,...labels,...spriteRects,...mapConversationHUDRects(box)]):null;
  harborNoteMapPin.classList.toggle("collision-hidden",!fit);
  if(fit){harborNoteMapPin.style.translate=fit.x+"px "+fit.y+"px";reserve.push(fit.box)}
 }
 const important=labels.filter(l=>l.priority>=75),bubble=updateMapConversationBubble(box,[...reserve,...important]);if(bubble)reserve.push(bubble);
 const camp=labels.find(l=>l.id==="starCamp");
 if(camp&&smartLabels&&typeof starCampLabelPlacement==="function"){
  const blockers=[...reserve,...mapConversationHUDRects(box),...labels.filter(l=>l!==camp&&l.priority>=camp.priority)];
  const fit=starCampLabelPlacement(camp,box.width,box.height,blockers);
  if(fit){camp.el.style.translate=fit.x+"px "+fit.y+"px";Object.assign(camp,fit.box)}
  else{camp.right=camp.left} // no legal free label slot; nearby F/chip still works
 }
 const shown=new Set(smartLabels?readableMapLabels(labels,box.width,box.height,reserve):labels.map(l=>l.id));
 for(const l of labels)l.el.classList.toggle("collision-hidden",!shown.has(l.id));
 const msg=smartLabels?"标签 "+shown.size+"/"+labels.length+" · 自动避让":"标签 "+labels.length+" · 全部显示";
 if($("labelCount").textContent!==msg)$("labelCount").textContent=msg;
}
// Route overlay is calculated from the validated map, not a straight line.
// During walks it displays the server-returned remaining route.
const farmLabels=Object.fromEntries(Object.keys(FARM_PLOTS).map(id=>{const el=document.createElement("span");el.className="farm-map-label field-map-status"+(id==="second"?" field-map-status-above":"");el.hidden=true;$("mapLabels").append(el);return [id,el]}));
const basketLabel=document.createElement("span");basketLabel.className="farm-map-label";basketLabel.hidden=true;$("mapLabels").append(basketLabel);
const gardenLabel=document.createElement("span");gardenLabel.className="farm-map-label";gardenLabel.hidden=true;$("mapLabels").append(gardenLabel);
const artLabel=document.createElement("span");artLabel.className="farm-map-label";artLabel.hidden=true;$( "mapLabels").append(artLabel);
const harborNoteMapPin=document.createElement("button");harborNoteMapPin.type="button";harborNoteMapPin.id="harborNoteMapPin";harborNoteMapPin.className="farm-map-label board-map-pin";harborNoteMapPin.hidden=true;harborNoteMapPin.title="查看月湾邻里留言簿，不会自动移动、开放或留言";harborNoteMapPin.onclick=e=>{e.stopPropagation();if(W&&!nearbyLocked()&&harborNoteView(W).near){openPlaceGuide("harbor");const card=$("harborNotePanel");if(card)focusJourneyElement(card)}};$("mapLabels").append(harborNoteMapPin);
let harborNoteMapWorld=null,harborNoteMapView=null;
function drawHarborNoteMap(){
 if(harborNoteMapWorld!==W){harborNoteMapWorld=W;harborNoteMapView=W?harborNoteView(W):null}
 const v=harborNoteMapView,p=sites.harbor;if(!v?.near||!gameShellActive()||mapView!=="follow"){harborNoteMapPin.hidden=true;return}
 const sx=camera.ox+(p.x*T+48-camera.x)*camera.scale,sy=camera.oy+(p.y*T+8-camera.y)*camera.scale;
 harborNoteMapPin.hidden=sx<8||sx>canvas.width-8||sy<8||sy>canvas.height-12;if(harborNoteMapPin.hidden)return;
 const label="✉ 留言簿 · "+v.pinStage.short;if(harborNoteMapPin.textContent!==label)harborNoteMapPin.textContent=label;
 harborNoteMapPin.setAttribute("aria-label","查看月湾邻里留言簿："+v.pinStage.label);harborNoteMapPin.style.left="clamp(65px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 65px))";harborNoteMapPin.style.top=(sy/canvas.height*100).toFixed(2)+"%";
}
const patrolReportMapPin=document.createElement("button");patrolReportMapPin.type="button";patrolReportMapPin.id="patrolReportMapPin";patrolReportMapPin.className="farm-map-label board-map-pin";patrolReportMapPin.hidden=true;patrolReportMapPin.title="打开共同巡护公告，不会移动或登记";patrolReportMapPin.onclick=e=>{e.stopPropagation();if(W?.patrolReport&&worldMode==="public"&&!nearbyLocked())setTab("coop")};$("mapLabels").append(patrolReportMapPin);
const boardMapPin=document.createElement("button");boardMapPin.type="button";boardMapPin.className="farm-map-label board-map-pin";boardMapPin.hidden=true;boardMapPin.title="打开棋桌，不会自动移动或入座";boardMapPin.onclick=e=>{e.stopPropagation();if(W&&worldMode==="public")setTab("coop")};$("mapLabels").append(boardMapPin);
const lightPuzzleMapPin=document.createElement("button");lightPuzzleMapPin.type="button";lightPuzzleMapPin.className="farm-map-label board-map-pin";lightPuzzleMapPin.hidden=true;lightPuzzleMapPin.title="打开星灯合阵，不会自动移动或加入";lightPuzzleMapPin.onclick=async e=>{e.stopPropagation();if(!W||worldMode!=="public"||busy||playerTraveling()||heldKeys.size)return;const epoch=worldEpoch;if(await getState()&&worldMode==="public"&&epoch===worldEpoch){setTab("coop");$("coop-light-puzzle")?.scrollIntoView({block:"start"})}};$("mapLabels").append(lightPuzzleMapPin);
const residentLampMapPin=document.createElement("button");residentLampMapPin.type="button";residentLampMapPin.className="farm-map-label board-map-pin resident-lamp-map-pin";residentLampMapPin.hidden=true;residentLampMapPin.title="真实居民合阵现场，打开地点详情不会移动旅人";residentLampMapPin.onclick=e=>{e.stopPropagation();openResidentLampDetails()};$("mapLabels").append(residentLampMapPin);
function drawResidentLampMap(){
 const v=currentResidentLampLive();if(!v){residentLampMapPin.hidden=true;return}
 const x=v.positions.reduce((n,p)=>n+p.x,0)/2*T+16,y=v.positions.reduce((n,p)=>n+p.y,0)/2*T+16;
 const sx=camera.ox+(x-camera.x)*camera.scale,sy=camera.oy+(y-camera.y)*camera.scale+28;
 residentLampMapPin.hidden=sx<8||sx>canvas.width-8||sy<8||sy>canvas.height-12;
 if(!residentLampMapPin.hidden){const label="🏮 居民合阵 · "+v.lit+"/9";if(residentLampMapPin.textContent!==label)residentLampMapPin.textContent=label;residentLampMapPin.setAttribute("aria-label","正在合作九灯："+residentLampNames(W,v.ids)+"，"+v.lit+"盏点亮");residentLampMapPin.style.left="clamp(85px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 85px))";residentLampMapPin.style.top=(sy/canvas.height*100).toFixed(2)+"%"}
}
const fishMapPin=document.createElement("button");fishMapPin.type="button";fishMapPin.className="farm-map-label board-map-pin fish-map-pin";fishMapPin.hidden=true;fishMapPin.title="查看自己的鱼线，不会自动移动或收竿";fishMapPin.onclick=e=>{e.stopPropagation();openFishingLine()};$("mapLabels").append(fishMapPin);
const butterflyPins=Object.fromEntries(BUTTERFLY_SPECIES.map(s=>{const el=document.createElement("button");el.type="button";el.className="farm-map-label board-map-pin";el.hidden=true;el.textContent="🦋 "+s.title;el.title="查看蝴蝶当前位置，不会自动移动或记录";el.onclick=e=>{e.stopPropagation();if(W){setTab("nature");$("butterfly-"+s.id)?.scrollIntoView({block:"nearest"})}};$("mapLabels").append(el);return [s.id,el]}));
let butterflyMapWorld=null,butterflyMapSeen=new Set();
function drawButterflies(){
 if(butterflyMapWorld!==W){butterflyMapWorld=W;butterflyMapSeen=new Set(butterflyHistory(W).map(r=>r.id));}
 const seen=butterflyMapSeen;
 for(const s of BUTTERFLY_SPECIES){
  const p=butterflyAt(s.id,W.minute),el=butterflyPins[s.id];if(!p){el.hidden=true;continue;}
  const frame=reducedMotion.matches?0:tick/18,x=p.x*T+16,y=p.y*T+10+Math.round(2*Math.sin(frame)),wing=3+Math.round(3*Math.abs(Math.cos(frame*2)));
  rect(ctx,x-wing-1,y-5,wing+1,6,s.edge);rect(ctx,x+1,y-5,wing+1,6,s.edge);
  rect(ctx,x-wing,y-4,wing,4,s.color);rect(ctx,x+1,y-4,wing,4,s.color);rect(ctx,x-wing+1,y-1,Math.max(2,wing-1),3,s.color);rect(ctx,x+1,y-1,Math.max(2,wing-1),3,s.color);rect(ctx,x,y-6,1,8,"#4c4850");
  const sx=camera.ox+(x-camera.x)*camera.scale,sy=camera.oy+(y+12-camera.y)*camera.scale;
  el.hidden=tab!=="nature"||seen.has(s.id)||sx<8||sx>canvas.width-8||sy<8||sy>canvas.height-12;
  if(!el.hidden){el.style.left="clamp(50px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 50px))";el.style.top=(sy/canvas.height*100).toFixed(2)+"%";}
 }
}
const tideSurveyPin=document.createElement("button");tideSurveyPin.type="button";tideSurveyPin.className="farm-map-label board-map-pin";tideSurveyPin.hidden=true;tideSurveyPin.title="查看潮尺测绘，不会自动移动或记录";tideSurveyPin.onclick=e=>{e.stopPropagation();if(W)openGameplayEntry("tideSurvey")};$("mapLabels").append(tideSurveyPin);
function drawTideSurveyGauge(){
 const el=tideSurveyPin;if(!W||!(tab==="nature"||tab==="place"&&guidePlace==="reedbank")){el.hidden=true;return}
 const p=TIDE_SURVEY_POINT,x=p.x*T+16,y=p.y*T+16,low=coastTide(W.minute).low;
 rect(ctx,x+7,y-10,7,25,"#594f4a");rect(ctx,x+8,y-9,5,22,"#e0c99b");
 for(let i=0;i<4;i++)rect(ctx,x+8,y-7+i*5,3,1,"#525f60");
 rect(ctx,x+3,y+(low?8:-2),15,3,"#8cd0dc");rect(ctx,x+7,y+13,9,2,"#6d6d61");
 const sx=camera.ox+(x-camera.x)*camera.scale,sy=camera.oy+(y+20-camera.y)*camera.scale;
 el.hidden=sx<8||sx>canvas.width-8||sy<8||sy>canvas.height-12;
 if(!el.hidden){const label="潮尺 · "+(low?"退潮":"涨潮");if(el.textContent!==label){el.textContent=label;el.setAttribute("aria-label","查看潮岸双潮相测绘："+(low?"退潮":"涨潮"));}el.style.left="clamp(48px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 48px))";el.style.top=(sy/canvas.height*100).toFixed(2)+"%";}
}
const driftBottlePin=document.createElement("button");driftBottlePin.type="button";driftBottlePin.className="farm-map-label board-map-pin";driftBottlePin.hidden=true;driftBottlePin.textContent="🍾 漂流瓶";driftBottlePin.setAttribute("aria-label","查看当前潮岸漂流瓶");driftBottlePin.title="打开漂流札记，不自动拾取";driftBottlePin.onclick=e=>{e.stopPropagation();if(W){setTab("nature");$("driftBottlePanel")?.scrollIntoView({block:"nearest"})}};$("mapLabels").append(driftBottlePin);
let driftMapWorld=null,driftMapSeen=new Set();
function drawDriftBottle(){
 if(driftMapWorld!==W){driftMapWorld=W;driftMapSeen=new Set(driftBottleHistory(W).map(r=>r.id))}
 const p=driftBottleAt(W.minute),el=driftBottlePin;if(!p||driftMapSeen.has(p.id)){el.hidden=true;return}
 const x=p.x*T+16,y=p.y*T+16;
 // Original turquoise glass, cork and rolled cream note. No blocking tile.
 rect(ctx,x-6,y-7,12,14,"#275e59");rect(ctx,x-4,y-5,8,10,"#99ded0");rect(ctx,x-2,y-3,4,6,"#f5dbab");rect(ctx,x-2,y-10,4,4,"#a7784c");rect(ctx,x-4,y-5,2,7,"#e3fbf4");
 const sx=camera.ox+(x-camera.x)*camera.scale,sy=camera.oy+(y+12-camera.y)*camera.scale;
 el.hidden=tab!=="nature"||sx<8||sx>canvas.width-8||sy<8||sy>canvas.height-12;
 if(!el.hidden){el.style.left="clamp(50px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 50px))";el.style.top=(sy/canvas.height*100).toFixed(2)+"%"}
}
const benchPins=Object.fromEntries(Object.values(REST_BENCHES).map(b=>{const el=document.createElement("button");el.type="button";el.className="farm-map-label board-map-pin bench-map-pin";el.hidden=true;el.title="查看实体长椅，不会自动移动或坐下";el.onclick=e=>{e.stopPropagation();if(W){if(worldMode==="public"&&currentCoopSignals(presenceData,Date.now()).some(r=>r.kind==="bench"&&r.placeId===b.id))openCoopSignal("bench");else{setTab("explore");$("restBench-"+b.id)?.scrollIntoView({block:"nearest"})}}};$("mapLabels").append(el);return [b.id,el]}));
function drawRestBenches(){
 const v=restBenchView(W),picnics=picnicHistory(W),invitation=worldMode==="public"&&!document.hidden?currentCoopSignals(presenceData,Date.now()).find(r=>r.kind==="bench"):null;
 for(const b of v.benches){
  const x=b.x*T,y=b.y*T,active=v.active?.id===b.id,record=!!b.record;
  rect(ctx,x+5,y+22,4,8,"#574a36");rect(ctx,x+23,y+22,4,8,"#574a36");rect(ctx,x+3,y+11,26,11,"#745b40");rect(ctx,x+5,y+12,22,4,"#bd9867");rect(ctx,x+3,y+18,26,6,"#e0bb88");rect(ctx,x+3,y+8,2,13,"#7d6247");rect(ctx,x+27,y+8,2,13,"#7d6247");if(active||record)rect(ctx,x+13,y+8,6,4,active?"#8ce6d7":"#f4e5a1");
  const picnic=picnics.find(r=>r.benchId===b.id);if(active&&picnic?.startId===v.active.startId){rect(ctx,x+2,y+23,12,8,"#6b4932");rect(ctx,x+3,y+24,10,5,"#d6a36b");rect(ctx,x+5,y+20,6,3,"#edc78f");rect(ctx,x+7,y+25,2,4,"#795238");}
  const sx=camera.ox+(x+16-camera.x)*camera.scale,sy=camera.oy+(y+30-camera.y)*camera.scale,el=benchPins[b.id],inside=sx>=8&&sx<=canvas.width-8&&sy>=8&&sy<=canvas.height-12;
  el.hidden=!inside;if(inside){const peers=benchPeerCount(b.id),sitter=b.id==="pond"?W.npcs.find(n=>residentBenchPose(W,n)&&!(walkRoutes[n.id]||[]).length&&renderPos[n.id]&&Math.abs(renderPos[n.id].x-(b.x*T+16))+Math.abs(renderPos[n.id].y-(b.y*T+16))<1):null,label=(active?"坐下 · ":record?"✓ ":"🪑 ")+b.short+(active&&v.active.relax?" 小憩":active&&v.active.ready?" 可记录":"") +(peers?" · "+(peers+(active?1:0))+"位静坐":"")+(invitation?.placeId===b.id?" · 同坐邀约":"")+(picnic?" · 野餐✓":"")+(sitter?" · "+sitter.name+"小憩":"");if(el.textContent!==label){el.textContent=label;el.setAttribute("aria-label","查看"+b.name+"："+(active?(v.active.relax?"自由小憩中":v.active.ready?"可记录":"静坐中"):record?"已记录":"未记录") +(peers?"，其他旅人"+peers+"位正在静坐":"")+(invitation?.placeId===b.id?"，有效同坐邀约":"")+(picnic?"，已收录个人野餐":"")+(sitter?"，"+sitter.name+"正在小憩":""))}el.classList.toggle("ready",record||active&&v.active.ready||invitation?.placeId===b.id||!!sitter);el.style.left="clamp(45px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 45px))";el.style.top=(sy/canvas.height*100).toFixed(2)+"%"}
 }
}
const flowerStandLabel=document.createElement("span");flowerStandLabel.className="farm-map-label";flowerStandLabel.hidden=true;$("mapLabels").append(flowerStandLabel);
const mosaicLabel=document.createElement("span");mosaicLabel.className="farm-map-label";mosaicLabel.hidden=true;$("mapLabels").append(mosaicLabel);
const bookmarkLabels=Array.from({length:TRAVEL_BOOKMARK_CAP},()=>{const el=document.createElement("span");el.className="farm-map-label";el.hidden=true;$("mapLabels").append(el);return el});
function drawTravelBookmarks(){
 const records=tab==="place"&&W?travelBookmarkHistory(W):[];
 for(let i=0;i<bookmarkLabels.length;i++){const el=bookmarkLabels[i],r=records[i];if(!r){el.hidden=true;continue}
  const x=r.x*T,y=r.y*T;
  rect(ctx,x+10,y+6,12,11,"#244753");rect(ctx,x+12,y+8,8,7,"#75d8d6");rect(ctx,x+14,y+17,4,10,"#244753");rect(ctx,x+15,y+17,2,6,"#d7ffeb");rect(ctx,x+14,y+10,4,3,"#e7ffeb");
  const sx=camera.ox+(x+16-camera.x)*camera.scale,sy=camera.oy+(y+28-camera.y)*camera.scale;
  el.hidden=sx<8||sx>canvas.width-8||sy<8||sy>canvas.height-12;
  if(!el.hidden){const title="📍 "+r.name;if(el.textContent!==title)el.textContent=title;el.style.left="clamp(70px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 70px))";el.style.top=(sy/canvas.height*100).toFixed(2)+"%"}
 }
}
let exhibitMapWorld=null,exhibitMapRows=[];
function drawArtistExhibit(){
 if(exhibitMapWorld!==W){exhibitMapWorld=W;exhibitMapRows=artistExhibitHistory(W)}
 const rows=exhibitMapRows;if(!rows.length){artLabel.hidden=true;return}
 const x=29*T-28,y=6*T+1;
 rect(ctx,x-3,y-3,62,29,"#795941");rect(ctx,x,y,56,23,"#efd7af");
 for(const [i,row] of rows.slice(0,7).entries()){
  const a=ARTIST_LANDSCAPES[row.place],cols=Math.min(rows.length,rows.length>6?4:3),tw=Math.floor(54/cols),th=rows.length>3?11:23,xx=x+1+(i%cols)*tw,yy=y+Math.floor(i/cols)*th;
  rect(ctx,xx,yy,tw-1,th,"#80604c");rect(ctx,xx+2,yy+2,tw-5,th-4,a.sky);rect(ctx,xx+2,yy+Math.floor(th*.6),tw-5,Math.floor(th*.32),a.land);rect(ctx,xx+Math.floor(tw*.68),yy+3,Math.max(3,Math.floor(tw*.13)),Math.max(3,Math.floor(th*.2)),a.accent);
 }
 const sx=camera.ox+(x+28-camera.x)*camera.scale,sy=camera.oy+(y-16-camera.y)*camera.scale;
 artLabel.hidden=tab!=="place"||guidePlace!=="market"||sx<8||sx>canvas.width-8||sy<8||sy>canvas.height-12;
 if(!artLabel.hidden){const title="集市画廊 · "+rows.length+"幅";if(artLabel.textContent!==title)artLabel.textContent=title;artLabel.style.left="clamp(65px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 65px))";artLabel.style.top=(sy/canvas.height*100).toFixed(2)+"%"}
}
function drawStarAtlas(){
 const v=W?.starAtlas;if(worldMode!=="public"||!v||tab!=="nature"&&tab!=="coop"&&!(tab==="place"&&guidePlace==="observatory"))return;
 const x=34*T,y=28*T;rect(ctx,x+1,y+2,30,24,"#6c523f");rect(ctx,x+3,y+4,26,19,"#29425b");
 for(let i=0;i<4;i++){const n=v.charts[i]?.count||0,xx=x+5+i%2*12,yy=y+6+Math.floor(i/2)*8;rect(ctx,xx,yy,10,6,"#192e42");if(n){rect(ctx,xx+1,yy+1,2,2,"#fff3bf");rect(ctx,xx+7,yy+3,2,2,"#fff3bf");if(n===2){rect(ctx,xx+3,yy+2,4,1,"#a6d7f0");rect(ctx,xx+6,yy+3,2,1,"#a6d7f0")}}}
}
function cafePantryShelfRects(phase,item){
 const r=[],add=(x,y,w,h,color,kind="cabinet")=>r.push({x,y,w,h,color,kind});
 // Small cabinet inside the café's blocked façade; this is not a new obstacle.
 add(1,5,29,24,"#554538");add(3,7,25,20,"#b78e62");add(5,9,21,13,"#574d3f");add(3,21,25,3,"#f0c98a");add(5,24,21,3,"#8b634b");add(2,28,6,2,"#574238");add(23,28,6,2,"#574238");
 // Heart sign remains visible whether or not a meal is stocked.
 add(11,0,4,4,"#ad625d");add(17,0,4,4,"#ad625d");add(11,3,10,3,"#d99078");add(13,6,6,2,"#d99078");add(15,8,2,2,"#d99078");
 if(phase==="waiting"&&Object.hasOwn(TRAVELER_MEALS,item)){
  if(item==="honeyBread"){add(8,15,15,5,"#a87046","meal");add(10,13,11,3,"#f0bd72","meal");add(12,14,2,2,"#fff0b7","meal");add(17,14,2,2,"#fff0b7","meal")}
  else{add(7,15,18,3,"#e6cb9b","meal");add(9,18,14,3,"#bd8a62","meal");add(9,15,14,2,item==="riverSoup"?"#ebaa54":item==="mushroomSoup"?"#bfa37b":item==="herbFishStew"?"#9fc47d":"#d8a36e","meal");add(14,11,2,3,"#f7e8cc","meal");add(19,10,2,4,"#f7e8cc","meal")}
 }else if(phase==="served"){add(12,15,3,3,"#b6df9e","check");add(15,18,3,2,"#b6df9e","check");add(18,13,3,5,"#b6df9e","check")}
 return r;
}
let pantryArtWorld=null,pantryArtRects=[];
function drawCafePantryShelf(){
 if(!W)return;
 if(pantryArtWorld!==W){pantryArtWorld=W;const v=cafePantrySceneView(W);pantryArtRects=cafePantryShelfRects(v?.phase,v?.item)}
 const x=17*T+2,y=5*T;
 for(const r of pantryArtRects)rect(ctx,x+r.x,y+r.y,r.w,r.h,r.color);
}
function drawReaderShelf(){
 const v=W?.readerShelf;if(worldMode!=="public"||!v||tab!=="coop"&&!(tab==="place"&&guidePlace==="library"))return;
 const x=7*T,y=7*T;rect(ctx,x+1,y+6,30,24,"#55443c");rect(ctx,x+3,y+8,26,20,"#b18b61");
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){const filled=j<v.books[i].count,xx=x+5+i*8,yy=y+10+j*8;rect(ctx,xx,yy,6,7,filled?["#8dcddd","#e8bd83","#a9c689"][i]:"#625d56");if(filled)rect(ctx,xx+1,yy+1,4,1,"#fff0cd")}
}
function drawFlowerStand(){
 const v=worldMode==="public"?W?.flowerStand:null;if(!v){flowerStandLabel.hidden=true;return}
 const x=FLOWER_STAND.x*T,y=FLOWER_STAND.y*T,stone=v.slots.find(s=>s.item==="riverstone")?.filled,flowers=v.slots.find(s=>s.item==="moonBouquet")?.filled;
 rect(ctx,x+4,y+22,24,6,stone?"#8a9598":"#796754");rect(ctx,x+7,y+20,18,3,stone?"#bdc6c1":"#978570");
 if(flowers){rect(ctx,x+14,y+10,3,12,"#488858");rect(ctx,x+9,y+13,3,9,"#68a16e");rect(ctx,x+20,y+13,3,9,"#488858");for(const [a,b,c] of [[8,9,"#eed481"],[16,4,"#e9ce79"],[24,11,"#a6a9e9"]]){rect(ctx,x+a-3,y+b-2,7,6,c);rect(ctx,x+a-1,y+b,3,2,"#fff4c4")}}
 if(v.complete){rect(ctx,x+7,y+28,18,2,"#f1dba1");rect(ctx,x+15,y+7,2,2,"#fff4cf")}
 const sx=camera.ox+(x+16-camera.x)*camera.scale,sy=camera.oy+(y+29-camera.y)*camera.scale;
 flowerStandLabel.hidden=(tab!=="coop"&&!(tab==="place"&&guidePlace==="atelier"))||sx<8||sx>canvas.width-8||sy<8||sy>canvas.height-12;
 if(!flowerStandLabel.hidden){const label="月铃花台 · "+v.count+"/2";if(flowerStandLabel.textContent!==label)flowerStandLabel.textContent=label;flowerStandLabel.style.left="clamp(60px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 60px))";flowerStandLabel.style.top=(sy/canvas.height*100).toFixed(2)+"%"}
}
function drawCoastMosaic(){
 const v=W?.coastMosaic;if(!v||worldMode!=="public"){mosaicLabel.hidden=true;return}
 const x=COAST_MOSAIC.x*T,y=COAST_MOSAIC.y*T;
 rect(ctx,x+2,y+2,28,27,"#785a43");rect(ctx,x+5,y+5,22,21,"#c9d2b0");rect(ctx,x+6,y+18,20,7,"#7ebac1");
 for(let i=0;i<v.count;i++){const z=x+8+i*10;rect(ctx,z,y+11,8,8,i?"#e3ab9d":"#f4d6af");rect(ctx,z+2,y+8,4,12,i?"#f6ceb8":"#f6efd5");rect(ctx,z+2,y+15,4,2,"#ab7f72")}
 if(v.complete){rect(ctx,x+9,y+22,14,2,"#e9f5e7");rect(ctx,x+15,y+6,2,2,"#fff2b3")}
 const sx=camera.ox+(x+16-camera.x)*camera.scale,sy=camera.oy+(y+29-camera.y)*camera.scale;
 mosaicLabel.hidden=tab!=="coop"||sx<8||sx>canvas.width-8||sy<8||sy>canvas.height-12;
 if(!mosaicLabel.hidden){const title="贝壳画 · "+v.count+"/"+v.goal;if(mosaicLabel.textContent!==title)mosaicLabel.textContent=title;mosaicLabel.style.left="clamp(60px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 60px))";mosaicLabel.style.top=(sy/canvas.height*100).toFixed(2)+"%"}
}
function drawPublicPatrolBoard(){
 const v=worldMode==="public"?W?.patrolReport:null;if(!v){patrolReportMapPin.hidden=true;return}
 const x=PUBLIC_PATROL_BOARD.x*T,y=PUBLIC_PATROL_BOARD.y*T;
 // Small original notice board along the road: two anonymous seals, never
 // player initials or names, and no passability change.
 rect(ctx,x+4,y+17,3,13,"#63503c");rect(ctx,x+25,y+17,3,13,"#63503c");
 rect(ctx,x+2,y+2,28,20,"#523f35");rect(ctx,x+4,y+4,24,16,"#f0dfb6");
 rect(ctx,x+7,y+6,18,2,"#987443");rect(ctx,x+9,y+10,5,6,v.count>=1?"#74a56e":"#b7a181");rect(ctx,x+18,y+10,5,6,v.count>=2?"#74a56e":"#b7a181");
 if(v.complete){rect(ctx,x+12,y+17,8,2,"#4e8b5b");rect(ctx,x+23,y+4,2,2,"#fff7c4")}
 const sx=camera.ox+(x+16-camera.x)*camera.scale,sy=camera.oy+(y+30-camera.y)*camera.scale;
 // Do not add a distant label across a wide overview or NPC observation.
 const near=Math.abs(W.player.x-PUBLIC_PATROL_BOARD.x)+Math.abs(W.player.y-PUBLIC_PATROL_BOARD.y)<=6;
 const visible=near&&mapView!=="resident"&&sx>=8&&sx<=canvas.width-8&&sy>=8&&sy<=canvas.height-12;
 patrolReportMapPin.hidden=!visible;
 if(visible){const label="巡护 · "+v.count+"/"+v.goal;if(patrolReportMapPin.textContent!==label){patrolReportMapPin.textContent=label;patrolReportMapPin.setAttribute("aria-label","打开共同巡护公告："+label)}
 patrolReportMapPin.style.left="clamp(46px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 46px))";patrolReportMapPin.style.top=(sy/canvas.height*100).toFixed(2)+"%";}
}
function drawTravelerBoard(){
 const v=worldMode==="public"?travelerBoardMapVisual(W?.travelerBoard):null;
 if(!v){if(!boardMapPin.hidden)boardMapPin.hidden=true;return}
 const x=v.x*T,y=v.y*T;
 // Original pixel table: legs, planked frame, nine visibly separate squares.
 rect(ctx,x+4,y+22,5,7,"#534135");rect(ctx,x+23,y+22,5,7,"#534135");rect(ctx,x+2,y+1,28,25,"#6d503f");rect(ctx,x+4,y+3,24,23,"#e5c28d");
 for(let i=0;i<9;i++){
  const xx=x+5+(i%3)*7,yy=y+4+Math.floor(i/3)*7,c=v.cells[i];
  rect(ctx,xx,yy,6,6,v.line.includes(i)?"#82b29c":"#29464b");
  if(c==="star"){rect(ctx,xx+2,yy,2,6,"#ffe495");rect(ctx,xx,yy+2,6,2,"#ffe495");rect(ctx,xx+2,yy+2,2,2,"#fff8db")}
  if(c==="moon"){rect(ctx,xx+1,yy+1,4,4,"#b9d7ff");rect(ctx,xx+3,yy,3,3,v.line.includes(i)?"#82b29c":"#29464b")}
 }
 const sx=camera.ox+(x+16-camera.x)*camera.scale,sy=camera.oy+(y+30-camera.y)*camera.scale;
 const inside=sx>=8&&sx<=canvas.width-8&&sy>=8&&sy<=canvas.height-12;
 if(boardMapPin.hidden===inside)boardMapPin.hidden=!inside;
 if(inside){
  if(boardMapPin.textContent!==v.label){boardMapPin.textContent=v.label;boardMapPin.setAttribute("aria-label","打开双旅人星灯棋："+v.label)}
  boardMapPin.style.left="clamp(58px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 58px))";boardMapPin.style.top=(sy/canvas.height*100).toFixed(2)+"%";
 }
}
let bridgeFlagWorld=null,bridgeFlagStamps=new Set();
let lampPatrolMapWorld=null,lampPatrolMapChecks=new Set();
function drawLampPatrolFlags(){
 if(tab!=="explore"||lampPatrolNight(W.minute)===null)return;
 if(lampPatrolMapWorld!==W){lampPatrolMapWorld=W;const v=lampPatrolView(W);lampPatrolMapChecks=new Set(v.checks.map(r=>r.id))}
 for(const p of LAMP_PATROL){const x=p.x*T+16,y=p.y*T-12,done=lampPatrolMapChecks.has(p.id),scale=Math.max(1,.85/camera.scale);ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);rect(ctx,-10,-9,20,16,"#20343f");rect(ctx,-8,-7,16,12,done?"#ffe082":"#72e3d9");if(done){rect(ctx,-5,-1,3,3,"#654b25");rect(ctx,-2,1,3,2,"#654b25");rect(ctx,1,-3,4,6,"#654b25")}else{rect(ctx,-2,-5,4,5,"#24555a");rect(ctx,-2,2,4,2,"#24555a")}ctx.restore()}
}
let streetCareMapWorld=null,streetCareMapDone=[];
function drawStreetCare(){
 if(!W||!streetCareOpen(W)||!streetCareWindow(W.minute))return;
 if(streetCareMapWorld!==W){streetCareMapWorld=W;streetCareMapDone=streetCareHistory(W).filter(r=>r.day===Math.floor(W.minute/1440));}
 for(const s of STREET_CARE_SITES){const x=s.x*T+16,y=s.y*T+16,r=streetCareMapDone.find(r=>r.siteId===s.id);
  if(r){if(r.at===W.minute){rect(ctx,x-6,y+6,13,3,"#83d7ad");rect(ctx,x-1,y+1,3,9,"#b1efd0");}continue;}
  // Two tiny folded-paper pixels on the actual walkable grid, not a barrier.
  rect(ctx,x-6,y+7,12,8,"#73694c");rect(ctx,x-5,y+5,10,8,"#fff2d2");rect(ctx,x-3,y+7,6,2,"#b7b49d");rect(ctx,x+3,y+5,3,3,"#e1d9b8");
 }
}
function drawRiverSkip(){
 if(!W||tab!=="explore")return;
 const local=RIVER_SKIP_SITES.find(s=>s.x===W.player.x&&s.y===W.player.y);
 for(const s of RIVER_SKIP_SITES){const x=s.x*T+16,y=s.y*T+16,best=riverSkipRecord(W,s.id,"best");rect(ctx,x-1,y-10,2,14,"#29454b");rect(ctx,x+1,y-10,12,6,best?"#ffcf6e":"#53ddd8");}
 if(!local||playerTraveling())return;
 const r=riverSkipRecord(W,local.id,"last");if(!r||!r.points.length)return;
 ctx.save();ctx.strokeStyle="#ffedac";ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(local.x*T+16,local.y*T+16);
 for(const p of r.points)ctx.lineTo(p.x*T+16,p.y*T+16);ctx.stroke();ctx.setLineDash([]);
 for(const [i,p] of r.points.entries()){const x=p.x*T+16,y=p.y*T+16;ctx.strokeStyle="#f9f0bf";ctx.beginPath();ctx.ellipse(x,y,8,5,0,0,Math.PI*2);ctx.stroke();rect(ctx,x-2,y-2,4,4,"#ffffff");ctx.fillStyle="#173b53";ctx.font="bold 12px sans-serif";ctx.fillText(String(i+1),x+8,y-6);}
 ctx.restore();
}
function drawEastRunFlags(){
 if(tab!=="explore")return;
 const a=eastRunActive(W);if(!a)return;
 for(const id of [EAST_RUN_START,...EAST_RUN_POINTS]){const p=sites[id],x=p.x*T,y=p.y*T,done=id===EAST_RUN_START?a.checks.length===3:a.checks.some(c=>c.id===id);rect(ctx,x+3,y+26,26,3,done?"#ffe281":"#71e8d5");rect(ctx,x+3,y+4,3,22,"#344741");rect(ctx,x+6,y+4,20,10,"#344741");rect(ctx,x+8,y+6,16,6,done?"#ffe281":"#71e8d5")}
}
function drawBridgeWalkFlags(){
 if(tab!=="explore"||!bridgeWalkOpen(W))return;
 if(bridgeFlagWorld!==W){bridgeFlagWorld=W;bridgeFlagStamps=new Set(bridgeWalkHistory(W).map(r=>r.bridge))}
 for(const [i,x] of MAP_CONFIG.bridges.entries()){const px=x*T+5,py=20*T-5,done=bridgeFlagStamps.has(i),color=done?"#ffe281":"#78e7d1";rect(ctx,px,py+2,3,25,"#493931");rect(ctx,px+3,py+1,20,15,"#344c4a");rect(ctx,px+5,py+3,16,11,color);if(done){rect(ctx,px+8,py+8,3,3,"#645135");rect(ctx,px+11,py+10,3,2,"#645135");rect(ctx,px+14,py+5,3,5,"#645135")}else{rect(ctx,px+11,py+6,3,5,"#24555a")}}
}
function drawLightPuzzleMap(){
 if(worldMode!=="public"){lightPuzzleMapPin.hidden=true;return}
 const v=currentLightPuzzleMap(presenceData,Date.now()),x=12*T,y=7*T;
 // Low lantern plinth, not a collision obstacle. Dark squares while syncing.
 rect(ctx,x+2,y+3,28,25,"#544459");rect(ctx,x+4,y+5,24,21,"#a994aa");
 for(let i=0;i<9;i++){const xx=x+6+i%3*7,yy=y+6+Math.floor(i/3)*6,lit=v?.cells[i];rect(ctx,xx,yy,6,5,lit?"#ffdc79":"#354e5a");if(lit)rect(ctx,xx+2,yy+1,2,3,"#fff5cf")}
 const sx=camera.ox+(x+16-camera.x)*camera.scale,sy=camera.oy+(y+30-camera.y)*camera.scale,inside=sx>=8&&sx<=canvas.width-8&&sy>=8&&sy<=canvas.height-12;
 lightPuzzleMapPin.hidden=!inside;
 if(inside){const label=v?.label||"合阵 · 同步中";if(lightPuzzleMapPin.textContent!==label){lightPuzzleMapPin.textContent=label;lightPuzzleMapPin.setAttribute("aria-label","打开双旅人星灯合阵："+label)}lightPuzzleMapPin.style.left="clamp(76px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 76px))";lightPuzzleMapPin.style.top=(sy/canvas.height*100).toFixed(2)+"%"}
}
function drawCommunityGarden(){
 const v=W?.communityGarden;if(!v||worldMode!=="public"){gardenLabel.hidden=true;return}
 const p=COMMUNITY_GARDEN,x=p.x*T,y=p.y*T;
 rect(ctx,x+1,y+2,30,28,"#53644c");rect(ctx,x+4,y+4,24,24,v.stage==="waiting"?"#93704b":"#755338");
 for(let j=6;j<28;j+=7)rect(ctx,x+6,y+j,20,3,v.stage==="growing"?"#68543e":"#b48961");
 if(v.stage!=="empty")for(const [dx,dy] of [[9,10],[21,21]]){rect(ctx,x+dx-1,y+dy-4,3,8,"#43834c");rect(ctx,x+dx-5,y+dy-3,6,4,"#92c964");rect(ctx,x+dx+1,y+dy-6,5,4,"#69ae58");if(v.stage==="ready"){rect(ctx,x+dx-4,y+dy-2,6,5,"#7987d5");rect(ctx,x+dx-2,y+dy-2,2,2,"#c6d7fa")}}
 const sx=camera.ox+(x+16-camera.x)*camera.scale,sy=camera.oy+(y+30-camera.y)*camera.scale;
 gardenLabel.hidden=tab!=="coop"||sx<8||sx>canvas.width-8||sy<8||sy>canvas.height-12;
 if(!gardenLabel.hidden){const title="公共花圃 · "+({empty:"空地",waiting:"待浇水",growing:"生长",ready:"成熟"}[v.stage]);if(gardenLabel.textContent!==title)gardenLabel.textContent=title;gardenLabel.style.left=(sx/canvas.width*100).toFixed(2)+"%";gardenLabel.style.top=(sy/canvas.height*100).toFixed(2)+"%"}
}
function drawSharedBasket(){
 if(!W||worldMode!=="public"){basketLabel.hidden=true;return}
 const p=TRAVELER_BASKET,x=p.x*T,y=p.y*T,stock=travelerBasketStock(W),total=Object.values(stock).reduce((a,b)=>a+b,0);
 rect(ctx,x+4,y+12,24,15,"#654e38");rect(ctx,x+5,y+9,22,14,"#bd9256");rect(ctx,x+7,y+12,18,3,"#8e6b42");rect(ctx,x+7,y+18,18,2,"#e1b977");rect(ctx,x+7,y+5,18,4,"#ddbb83");rect(ctx,x+6,y+7,3,5,"#aa7f49");rect(ctx,x+24,y+7,3,5,"#aa7f49");
 if(total){let i=0;const colors={starberry:"#7885d2",sunroot:"#f3a74f",honeyBread:"#efcd83",pineMint:"#69c69b",rainMushroom:"#db8c63",silverfish:"#d2e9ee",moonbass:"#6daacf",raincarp:"#91c4a8",stareel:"#9f92cc",summerGlow:"#c9df82"};for(const [id,count] of Object.entries(stock)){if(count){const dx=x+7+(i%4)*5,dy=y+6+Math.floor(i/4)*5;rect(ctx,dx,dy,4,4,colors[id]||"#efcd83");i++}}}
 const sx=camera.ox+(x+16-camera.x)*camera.scale,sy=camera.oy+(y+29-camera.y)*camera.scale;
 basketLabel.hidden=tab!=="coop"||sx<8||sx>canvas.width-8||sy<8||sy>canvas.height-12;
 if(!basketLabel.hidden){const title="互助篮 · "+total+"/"+(p.cap*p.items.length);if(basketLabel.textContent!==title)basketLabel.textContent=title;basketLabel.style.left=(sx/canvas.width*100).toFixed(2)+"%";basketLabel.style.top=(sy/canvas.height*100).toFixed(2)+"%"}
}
// Paint the actual personal crop state, not elapsed wall-clock time.
// Each cell stays in its original footprint with visible wet soil and four
// distinct mature silhouettes. Growth art never grants an item or harvest.
function farmArtPhase(c){
 if(!c||c.stage==="empty"||!Object.hasOwn(CROPS,c.kind))return "empty";
 if(c.stage==="ready")return "ready";
 if(c.stage!=="growing")return "empty";
 return c.progress<25?"seed":c.progress<65?"sprout":"leaf";
}
const FARM_ART_LABELS={empty:"空地",seed:"已播种",sprout:"发芽",leaf:"长叶",ready:"成熟"};
function farmPlotRects(c){
 const phase=farmArtPhase(c),wet=c.watered||c.rainWatered,out=[],add=(part,x,y,w,h,color)=>out.push({part,x,y,w,h,color});
 add("soil",1,1,30,30,"#505335");add("soil",3,3,26,26,wet?"#4a493a":"#735237");
 for(let j=5;j<29;j+=7){add("furrow",5,j,22,3,wet?"#776b51":"#a1784d");add("furrow",5,j+3,22,1,wet?"#353c32":"#5e462e")}
 if(wet){add("water",25,4,3,4,"#82d8ed");add("water",24,6,5,2,"#b3eff5")}
 if(phase==="empty")return out;
 for(const [x,y] of [[10,16],[21,24]]){
  if(phase==="seed"){add("seed",x-2,y,4,2,"#d4b17b");add("seed",x-1,y-1,2,1,"#f0d49a");continue}
  if(phase==="sprout"){add("stem",x-1,y-6,2,7,"#42784b");add("leaf",x-4,y-6,4,3,"#8ec76a");add("leaf",x,y-8,4,4,"#a0d27b");continue}
  add("stem",x-1,y-10,3,11,"#407e48");add("leaf",x-5,y-7,5,3,"#9bd274");add("leaf",x+1,y-10,5,4,"#73bd64");
  if(phase!=="ready"){add("leaf",x-3,y-12,5,4,"#8fc36a");continue}
  const spec=CROPS[c.kind];
  if(c.kind==="starberry"){
   add("fruit",x-5,y-5,5,5,spec.color);add("fruit",x+2,y-8,5,5,spec.color);add("fruit",x-1,y-10,4,4,spec.color);
   add("shine",x-4,y-5,2,2,spec.highlight);add("shine",x+3,y-8,2,2,spec.highlight);
  }else if(c.kind==="sunroot"){
   add("root",x-4,y-2,8,4,spec.color);add("root",x-3,y+2,6,3,spec.color);add("root",x-1,y+5,2,1,spec.color);add("shine",x-3,y-1,3,1,spec.highlight);
  }else if(c.kind==="moonflower"){
   add("petal",x-5,y-12,10,5,spec.color);add("petal",x-2,y-15,5,11,spec.color);add("petal",x-4,y-14,8,2,spec.highlight);add("petal",x-5,y-10,2,3,spec.highlight);add("center",x-1,y-11,3,3,"#a87945");
  }else{
   add("petal",x-4,y-13,8,4,spec.color);add("petal",x-5,y-11,10,4,spec.color);add("petal",x-2,y-14,4,8,spec.highlight);add("center",x-1,y-11,3,3,"#8794bd");add("petal",x+3,y-12,3,3,spec.highlight);
  }
 }
 if(phase==="ready")add("ripe",27,25,2,4,"#ffe5a1");
 return out;
}
// Compact read-only status of each personal field. Field labels may be read
// without the management drawer; actual harvest/plant/water actions still
// use the server's range and inventory validation.
function farmLabelState(id,c,game,selected,tab,view,distance){
 if(!Object.hasOwn(FARM_PLOTS,id)||!c)return null;
 const contextual=game&&view==="follow"&&(distance<=6||c.stage==="ready"||tab==="farm"&&selected===id);
 const legacy=!game&&tab==="farm"&&selected===id;
 if(!contextual&&!legacy)return null;
 const phase=farmArtPhase(c),name=FARM_PLOTS[id].name,item=phase==="empty"?"":ITEMS[c.kind].name+" ",detail=phase==="empty"?"空地":phase==="ready"?"成熟 · 可收获":FARM_ART_LABELS[phase]+" · "+c.remaining+"分";
 const compact=phase==="empty"?"空地":phase==="ready"?item+"可收获":item+"· "+c.remaining+"分";
 return {text:game?(id==="first"?"田1":"田2")+" · "+compact:name+" · "+item+detail,label:name+" · "+item+detail,ready:phase==="ready"};
}
function drawFarmPlot(){
 if(!W){for(const el of Object.values(farmLabels))el.hidden=true;return}
 for(const [id,plot] of Object.entries(FARM_PLOTS)){
  const el=farmLabels[id];if(!farmPlotUnlocked(W,id)){el.hidden=true;continue}
  const x=plot.x*T,y=plot.y*T,c=cropView(W,id);
  for(const r of farmPlotRects(c))rect(ctx,x+r.x,y+r.y,r.w,r.h,r.color);drawGameFarmEffect(id,x,y);
  const view=farmLabelState(id,c,gameShellActive(),farmPlot,tab,mapView,Math.abs(W.player.x-plot.x)+Math.abs(W.player.y-plot.y));
  const above=id==="second",sx=camera.ox+(x+16-camera.x)*camera.scale,sy=camera.oy+(y+(above?-2:30)-camera.y)*camera.scale;
  const visible=!!view&&sx>=10&&sx<=canvas.width-10&&sy>=(above?24:8)&&sy<=canvas.height-20;
  el.hidden=!visible;
  if(!visible)continue;
  if(el.textContent!==view.text){el.textContent=view.text;el.title=view.label;el.setAttribute("aria-label",view.label)}
  el.classList.toggle("ready",view.ready);
  const left="clamp(76px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 76px))",top=(sy/canvas.height*100).toFixed(2)+"%";
  if(el.style.left!==left)el.style.left=left;if(el.style.top!==top)el.style.top=top;
 }
}
let gatherMapMode=false;
$("gatherMapToggle").onclick=()=>{gatherMapMode=!gatherMapMode;$("gatherMapToggle").setAttribute("aria-pressed",String(gatherMapMode));$("gatherMapToggle").textContent=gatherMapMode?"采集图层 · 开":"采集图层";lastLabelLayout=-Infinity};
const gatherLabels=Object.fromEntries(Object.keys(GATHER_NODES).map(id=>{const el=document.createElement("button");el.type="button";el.className="farm-map-label board-map-pin gather-map-pin";el.hidden=true;el.title="查看对应采集点；不会自动移动或采集";el.onclick=e=>{e.stopPropagation();if(!W)return;setTab("house");$("gatherNode-"+id)?.scrollIntoView({block:"nearest"})};$("mapLabels").append(el);return [id,el]}));
function drawGatherNodes(){
 for(const [id,node] of Object.entries(GATHER_NODES)){
  const x=node.x*T,y=node.y*T,collected=!!gatherRecord(W.player,id,W.minute),available=gatherAvailability(id,W.minute).available,empty=collected||!available;
  const el=gatherLabels[id],sx=camera.ox+(x+16-camera.x)*camera.scale,sy=camera.oy+(y+30-camera.y)*camera.scale;
  el.hidden=(!gatherMapMode&&tab!=="house")||sx<10||sx>canvas.width-10||sy<8||sy>canvas.height-20;
  if(!el.hidden){el.style.left="clamp(80px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 80px))";const offset=id==="wood"?-19:id==="mushroom"?10:0;el.style.top="clamp(2px, calc("+(sy/canvas.height*100).toFixed(2)+"% + "+offset+"px), calc(100% - 24px))";const name=ITEMS[node.item].name+" · "+(collected?"今日已采集":!available?"暂未开放":collectionCount(W.player.inventory?.[node.item])>=ITEMS[node.item].max?"背包已满":"可采集");if(el.textContent!==name){el.textContent=name;el.setAttribute("aria-label","查看"+ITEMS[node.item].name+"采集点："+name.split(" · ")[1])}el.classList.toggle("ready",!empty&&collectionCount(W.player.inventory?.[node.item])<ITEMS[node.item].max)}
  if(id==="shell"){
   // The foam line stays in the blocked sea row: only visuals change.
   const low=coastTide(W.minute).low;
   for(let tx=40;tx<=48;tx++){const xx=tx*T,yy=40*T;rect(ctx,xx,yy,T,low?12:3,low?"#cdb783":"#6fa9b5");rect(ctx,xx,yy+(low?12:3),T,3,"#d3ece0")}
  }
  rect(ctx,x+2,y+22,28,8,empty?"#78836b":"#516246");rect(ctx,x+4,y+24,24,4,empty?"#88917a":"#a5cea0");
  if(empty)continue;
  if(id==="wood"){rect(ctx,x+8,y+12,5,12,"#9c6843");rect(ctx,x+12,y+9,6,15,"#c8985a");rect(ctx,x+17,y+13,5,9,"#846148")}
  else if(id==="mushroom"){rect(ctx,x+9,y+13,4,11,"#e7d6a4");rect(ctx,x+4,y+9,14,6,"#a85f62");rect(ctx,x+7,y+7,8,3,"#e2b186");rect(ctx,x+20,y+17,3,7,"#e7d6a4");rect(ctx,x+17,y+13,9,5,"#bd8973");rect(ctx,x+9,y+9,3,2,"#f4d8a2")}
  else if(id==="mint"){rect(ctx,x+12,y+10,4,14,"#45784f");rect(ctx,x+7,y+8,9,5,"#8fdbba");rect(ctx,x+16,y+13,8,5,"#74c591");rect(ctx,x+10,y+4,8,4,"#c2f2ca");rect(ctx,x+7,y+16,7,4,"#9ee0bd")}
  else if(id==="shell"){rect(ctx,x+7,y+13,20,11,"#aa706f");rect(ctx,x+11,y+8,12,14,"#f2b6a6");rect(ctx,x+7,y+12,20,6,"#f9d9bb");rect(ctx,x+13,y+10,2,12,"#d99589");rect(ctx,x+19,y+10,2,12,"#d99589");rect(ctx,x+12,y+22,10,3,"#eab3a0")}
  else if(id==="fiber"){rect(ctx,x+6,y+17,20,5,"#7c6544");rect(ctx,x+8,y+8,4,12,"#b4c47b");rect(ctx,x+14,y+6,4,14,"#7cc4a1");rect(ctx,x+20,y+10,4,11,"#b8db95");rect(ctx,x+5,y+6,10,4,"#d7ddb0");rect(ctx,x+18,y+7,9,4,"#d7ddb0");rect(ctx,x+7,y+15,18,3,"#d9bb83")}
  else{rect(ctx,x+5,y+15,19,9,"#667d9a");rect(ctx,x+9,y+11,12,12,"#aac4d8");rect(ctx,x+12,y+13,5,3,"#eef7fa")}
  rect(ctx,x+14,y+3,4,6,"#fff0a8");rect(ctx,x+12,y+5,8,2,"#fff0a8");
 }
}
const trailLabels=Object.fromEntries(Object.keys(TRAIL_SLOTS).map(id=>{const el=document.createElement("span");el.className="farm-map-label";el.hidden=true;$("mapLabels").append(el);return [id,el]}));
function drawTrail(c){
 for(const [id,node] of Object.entries(TRAIL_SLOTS)){
  const x=node.x*T+16,y=node.y*T+16,built=!!trailRecord(W,id);
  if(built&&c.night){ctx.fillStyle="rgba(140,225,244,.17)";ctx.beginPath();ctx.arc(x,y-5,27,0,Math.PI*2);ctx.fill();ctx.fillStyle="rgba(131,223,244,.25)";ctx.beginPath();ctx.arc(x,y-5,15,0,Math.PI*2);ctx.fill()}
  rect(ctx,x-9,y+10,18,5,built?"#708e97":"#756e65");rect(ctx,x-3,y+1,6,11,built?"#516d85":"#756e65");
  if(built){rect(ctx,x-9,y-13,18,18,"#314e66");rect(ctx,x-6,y-10,12,12,c.night?"#c1f9ff":"#8ec8dc");rect(ctx,x-3,y-7,6,6,"#e4fcff");rect(ctx,x-3,y-18,6,5,"#b8c89a")}
  else{rect(ctx,x-8,y-10,16,12,"#526d78");rect(ctx,x-5,y-7,10,6,"#a99a7e");rect(ctx,x-2,y-13,4,3,"#cebd8f")}
  const el=trailLabels[id],sx=camera.ox+(x-camera.x)*camera.scale,sy=camera.oy+(y+14-camera.y)*camera.scale;
  el.hidden=tab!=="coop"||sx<10||sx>canvas.width-10||sy<8||sy>canvas.height-20;
  if(!el.hidden){el.style.left=(sx/canvas.width*100).toFixed(2)+"%";el.style.top=(sy/canvas.height*100).toFixed(2)+"%";const name=node.name+" · "+(built?"已建":"待建");if(el.textContent!==name)el.textContent=name}
 }
}
function drawTravelerFishingRod(g,x,y,size,spot){
 const direction=FISHING[spot].x*T+16<x?-1:1;
 g.save();g.translate(x,y);g.scale(direction*size,size);
 rect(g,5,-9,2,9,"#51483c");rect(g,7,-12,2,6,"#806544");rect(g,9,-15,2,5,"#cba971");rect(g,11,-17,3,3,"#e8d6a3");
 rect(g,13,-16,1,13,"#d7e9df");rect(g,12,-3,3,3,"#e9b276");rect(g,12,0,3,2,"#9bdce3");g.restore();
}
// A private fish float lives only on an already validated water pixel envelope.
const FISH_FLOAT_WATER=Object.freeze({pond:"pond",harbor:"river",reedbank:"sea"});
function fishingFloatAnchor(spotId,anchors){
 const spot=FISHING[spotId],water=FISH_FLOAT_WATER[spotId];if(!spot||!water)return null;
 const sx=spot.x*T+16,sy=spot.y*T+16;
 let chosen=null,best=Infinity;
 for(const a of anchors||[]){
  if(a.kind!==water||a.w<24||a.h<10||mapPassable(Math.floor((a.x+a.w/2)/T),Math.floor((a.y+a.h/2)/T)))continue;
  const distance=Math.abs(a.x+a.w/2-sx)+Math.abs(a.y+a.h/2-sy);
  if(distance<best&&distance<=T*4){chosen=a;best=distance}
 }
 return chosen;
}
function fishingFloatRects(f,anchor,now,still=false){
 if(!anchor||!f||!["waiting","ready"].includes(f.stage)||anchor.kind!==FISH_FLOAT_WATER[f.spot])return [];
 const ready=f.stage==="ready",phase=still?0:Math.floor(Math.max(0,Number.isFinite(now)?now:0)/(ready?260:650))%2;
 const x=anchor.x+12,y=anchor.y+4+(ready?phase:0),width=ready?9+phase*2:6+phase*2,c=ready?"#ffe9a1":"#b9eee8",alpha=ready?.94:.68;
 return [
  {x:x-width,y:y+2,w:width-3,h:1,color:c,alpha},{x:x+4,y:y+2,w:width-3,h:1,color:c,alpha},
  {x:x-2,y:y-3,w:5,h:6,color:"#263f4c",alpha:1},{x:x-1,y:y-2,w:3,h:3,color:ready?"#ffdf62":"#f0a580",alpha:1},
  {x:x-1,y:y+1,w:3,h:2,color:"#f8f0d2",alpha:1},
  ...(ready?[{x:x-5,y:y-3,w:2,h:2,color:c,alpha},{x:x+4,y:y-4,w:2,h:2,color:c,alpha}]:[])
 ];
}
let fishingFloatCache={anchors:null,spot:null,anchor:null};
function drawFishingFloat(f,now){
 if(camera.scale<.65||!f?.spot)return;
 if(fishingFloatCache.anchors!==waterSurfaceAnchors||fishingFloatCache.spot!==f.spot)fishingFloatCache={anchors:waterSurfaceAnchors,spot:f.spot,anchor:fishingFloatAnchor(f.spot,waterSurfaceAnchors)};
 const a=fishingFloatCache.anchor;if(!a)return;
 ctx.save();for(const r of fishingFloatRects(f,a,now,reducedMotion.matches||!waterMotion)){ctx.globalAlpha=r.alpha;rect(ctx,r.x,r.y,r.w,r.h,r.color)}ctx.restore();
}
function drawFishingSpots(now){
 const f=fishingView(W),spot=FISHING[f.spot];
 if(spot){
  drawFishingFloat(f,now);
  const sx=camera.ox+(spot.x*T+16-camera.x)*camera.scale,sy=camera.oy+(spot.y*T-3-camera.y)*camera.scale;
  const inside=sx>=8&&sx<=canvas.width-8&&sy>=8&&sy<=canvas.height-12;
  fishMapPin.hidden=!inside;
  if(inside){const label=f.stage==="ready"?"🎣 已咬钩 · "+ITEMS[f.item].name:"🎣 "+ITEMS[f.item].name+" · 余"+f.remaining+"分";if(fishMapPin.textContent!==label){fishMapPin.textContent=label;fishMapPin.setAttribute("aria-label","查看鱼线："+label)}fishMapPin.classList.toggle("ready",f.stage==="ready");fishMapPin.style.left="clamp(78px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 78px))";fishMapPin.style.top=(sy/canvas.height*100).toFixed(2)+"%"}
 }else fishMapPin.hidden=true;
 for(const [id,spot] of Object.entries(FISHING)){
  const x=spot.x*T,y=spot.y*T,active=f.spot===id,ready=active&&f.stage==="ready";
  if(id==="reedbank"){const tide=coastTide(W.minute);rect(ctx,x+1,y+16,30,14,"#c1aa78");rect(ctx,x+2,y+26,28,3,"#927c55");rect(ctx,x+4,y+12,5,4,tide.low?"#c5ae84":"#91deea");rect(ctx,x+24,y+12,5,4,tide.low?"#c5ae84":"#91deea");}
  if(id==="pond"&&fishAvailableAt("summerGlow",W.minute)){rect(ctx,x+1,y+12,5,3,"#c4e88b");rect(ctx,x+5,y+10,2,2,"#f9eda0");rect(ctx,x+24,y+12,4,2,"#c4e88b");}
  rect(ctx,x+4,y+18,24,10,"#62533c");rect(ctx,x+6,y+19,20,6,"#bf9e66");
  rect(ctx,x+15,y+4,3,16,"#695941");rect(ctx,x+8,y+3,17,10,"#2e6979");
  rect(ctx,x+11,y+6,10,3,"#bce8ed");rect(ctx,x+17,y+9,5,2,"#bce8ed");
  if(active){rect(ctx,x+26,y+4,3,18,"#d8c69d");rect(ctx,x+27,y+20,3,4,ready?"#ffe15c":"#eeb1a1");if(ready){rect(ctx,x+28,y+1,3,8,"#ffe15c");rect(ctx,x+28,y+11,3,3,"#ffe15c")}}
 }
}
function drawNavigationRoute(){
 if(mapView==="resident"||document.body.classList.contains("game-combat-active")&&!playerTraveling())return;const nav=navigation(),walking=playerTraveling(),previewPlan=!walking?currentDestinationPreview():null,preview=previewPlan?.state==="changed"?null:previewPlan,historical=!walking&&!preview&&eventPin?currentEventRoute():null,historic=!!historical?.path.length,visitor=!walking&&!preview&&!historic?currentVisitorMeetup():null,meetup=visitor?.state==="fresh"&&!!visitor.path?.length;
 const pixels=walking?(walkRoutes.player||[]):((preview?preview.path:historic?historical.path:meetup?visitor.path:nav?.path)||[]).map(p=>({x:p.x*T+16,y:p.y*T+16}));
 const start=walking?renderPos.player:{x:W.player.x*T+16,y:W.player.y*T+16};
 if(!start||!pixels.length)return;
 ctx.save();ctx.beginPath();ctx.moveTo(start.x,start.y);for(const p of pixels)ctx.lineTo(p.x,p.y);
 ctx.lineJoin="round";ctx.lineCap="round";ctx.strokeStyle="#253a36";ctx.lineWidth=6/camera.scale;ctx.stroke();
 ctx.strokeStyle=preview?"#d9b6ff":historic?"#9fe8ff":meetup?"#92f0b7":"#ffe291";ctx.lineWidth=3/camera.scale;ctx.setLineDash([6/camera.scale,5/camera.scale]);ctx.stroke();ctx.setLineDash([]);
 const end=pixels.at(-1);ctx.strokeStyle=preview?"#d9b6ff":historic?"#9fe8ff":meetup?"#92f0b7":"#ffdd83";ctx.lineWidth=2/camera.scale;ctx.beginPath();ctx.arc(end.x,end.y,8/camera.scale,0,Math.PI*2);ctx.stroke();ctx.restore();
}
// The legal conversation endpoint is a map cue, not an actor. At a readable
// scale redraw its hollow ring after sprites, so a crowd cannot swallow it.
function residentPreviewEndpoint(preview,walking,view,combat,scale){
 if(walking||view==="resident"||combat||!Number.isFinite(scale)||scale<.65||preview?.kind!=="resident"||!preview.path?.length)return null;
 const p=preview.path.at(-1);return Number.isInteger(p?.x)&&Number.isInteger(p?.y)?p:null;
}
function drawResidentPreviewEndpoint(){
 const p=residentPreviewEndpoint(currentDestinationPreview(),playerTraveling(),mapView,document.body.classList.contains("game-combat-active"),camera.scale);if(!p)return;
 const r=10/camera.scale;ctx.save();ctx.beginPath();ctx.arc((p.x+.5)*T,(p.y+.5)*T,r,0,Math.PI*2);ctx.strokeStyle="#30253f";ctx.lineWidth=6/camera.scale;ctx.stroke();ctx.strokeStyle="#e9c5ff";ctx.lineWidth=3.5/camera.scale;ctx.stroke();ctx.restore();
}
function drawObservedRoute(){
 const ob=observedRoute();if(!ob)return;
 const n=W.npcs.find(n=>n.id===ob.id),trail=residentRecentTrail(W,n);
 // Solid amber records from authoritative movement traces, behind the
 // existing turquoise dashed prediction. Keep old and future paths distinct.
 if(trail.steps>0){ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  for(let i=0;i<trail.rows.length;i++){const r=trail.rows[i];if(r.points.length<2)continue;
   ctx.globalAlpha=.35+.65*(i+1)/trail.rows.length;ctx.beginPath();ctx.moveTo(r.points[0].x*T+16,r.points[0].y*T+16);
   for(const p of r.points.slice(1))ctx.lineTo(p.x*T+16,p.y*T+16);
   ctx.strokeStyle="#523f2d";ctx.lineWidth=6/camera.scale;ctx.stroke();ctx.strokeStyle="#e7b766";ctx.lineWidth=3/camera.scale;ctx.stroke();
   for(const p of r.points.slice(1)){ctx.fillStyle="#ffe1a3";ctx.beginPath();ctx.arc(p.x*T+16,p.y*T+16,2.5/camera.scale,0,Math.PI*2);ctx.fill()}
  }ctx.restore()}
 if(!ob.destination||!ob.path?.length)return;
 const points=ob.path.map(p=>({x:p.x*T+16,y:p.y*T+16})),previous=walkRoutes[ob.id]||[],start=renderPos[ob.id]||{x:ob.x*T+16,y:ob.y*T+16};
 const remaining=[...previous,...points];ctx.save();ctx.beginPath();ctx.moveTo(start.x,start.y);for(const p of remaining)ctx.lineTo(p.x,p.y);
 ctx.lineJoin="round";ctx.lineCap="round";ctx.strokeStyle="#163b40";ctx.lineWidth=7/camera.scale;ctx.stroke();ctx.strokeStyle="#87e5e4";ctx.lineWidth=3/camera.scale;ctx.setLineDash([7/camera.scale,5/camera.scale]);ctx.stroke();ctx.setLineDash([]);
 const end=points.at(-1);ctx.strokeStyle="#9ceee9";ctx.lineWidth=2/camera.scale;ctx.beginPath();ctx.arc(end.x,end.y,11/camera.scale,0,Math.PI*2);ctx.stroke();ctx.restore();
}
// A direction from the real first route tile, not a straight-line
// compass that might point through a pond or building.
function questStepHint(player,path,view,walking,visible){
 if(view!=="follow"||walking||!player||!Array.isArray(path)||!path.length)return null;
 const first=path[0],dx=first?.x-player.x,dy=first?.y-player.y;
 const dir=dx===1&&dy===0?["→","东"]:dx===-1&&dy===0?["←","西"]:dx===0&&dy===1?["↓","南"]:dx===0&&dy===-1?["↑","北"]:null;
 if(!dir)return null;
 return {text:dir[0]+" 下一步向"+dir[1]+" · "+path.length+"格",label:"沿合法路线下一步向"+dir[1]+"，剩余"+path.length+"格"+(visible?"":"，目标在视野外")};
}
function updateQuestStep(hint){
 const el=$("navStep");
 if(!el)return;
 el.hidden=!hint;
 if(!hint){if(el.textContent)el.textContent="";el.removeAttribute("aria-label");return;}
 if(el.textContent!==hint.text)el.textContent=hint.text;
 if(el.getAttribute("aria-label")!==hint.label){el.setAttribute("aria-label",hint.label);el.title=hint.label;}
}
function updateNavigation(){
 const nav=navigation(),marker=$("questMarker"),title=$("navGoal"),status=$("navStatus"),go=$("navGo");
 const target=nav?.target,guide=currentQuestGuide(trackedQuest),wait=guide?.wait,walk=playerTraveling();
 const labelNode=$("navLabel");if(labelNode){const text=trackedQuest==="adventure"&&guide?(guide.chapter?"冒险主线 · "+guide.completed+"/"+guide.total:"冒险训练 · "+guide.progress+"/1"):trackedQuest==="ruinsAdventure"&&guide?"遗迹探索 · 可选":trackedQuest==="mirrorAdventure"&&guide?"月镜远征 · "+guide.progress+"/5":trackedQuest==="starAdventure"&&guide?"星潮远征 · "+guide.progress+"/5":trackedQuest==="dailyPatrol"&&guide?"每日巡护 · "+guide.progress+"/"+guide.total:journeyTrack(trackedQuest)&&guide?"成长旅程 · "+guide.chapter+" "+guide.count+"/"+guide.total:"任务导航";if(labelNode.textContent!==text)labelNode.textContent=text;$("gameQuestHUD").dataset.inactive=String(trackedQuest==="off")}
 const label=target?target.label:wait?wait.label:trackedQuest==="off"?"未追踪任务":W?"当前任务已完成或暂无目标":"正在加载目标…";
 if(title.textContent!==label)title.textContent=label;
 const desc=!target?(wait?wait.detail:"在任务栏选择地图追踪"):walk?"正在行走 · 到达后再操作":nav.path===null?"暂无可通行路线":!nav.path.length?(target.detail||"已在目标 3 格内"):"步行 "+nav.path.length+" 格 · 路线随目标更新";

 go.disabled=((trackedQuest==="adventure"||trackedQuest==="dailyPatrol"||trackedQuest==="ruinsAdventure"||trackedQuest==="mirrorAdventure"||trackedQuest==="starAdventure")&&!target)||(!target&&!wait)||!!target&&!nav.path||busy||walk;
 const goText=wait?((trackedQuest==="adventure"||trackedQuest==="dailyPatrol"||trackedQuest==="ruinsAdventure"||trackedQuest==="mirrorAdventure"||trackedQuest==="starAdventure")?(guide.status==="complete"?"已完成":"等待目标"):wait.entry==="today"?"今日可玩":"查看指引"):target&&!nav.path?.length?((trackedQuest==="adventure"||trackedQuest==="dailyPatrol"||trackedQuest==="ruinsAdventure"||trackedQuest==="mirrorAdventure"||trackedQuest==="starAdventure")?(target.kind==="adventureTrainer"?"与"+target.name+"交谈":target.kind==="adventureWorkshop"?"打开装备工坊":target.kind==="adventureEquip"?"装备"+target.name:target.kind==="adventureRest"?"免费休整":target.kind==="adventureMeal"?"食用"+target.name+" ×1":"选择小怪"):journeyTrack(trackedQuest)?"开始互动":"查看任务"):"前往目标";if(go.textContent!==goText)go.textContent=goText;
 $("navClear").disabled=trackedQuest==="off";
 for(const id of ["journey","book","fruit","daily","story","postcard","home","forest"]) {const b=$({journey:"navJourney",book:"navBook",fruit:"navFruit",daily:"navDaily",story:"navStory",postcard:"navPostcard",home:"navHome",forest:"navForest"}[id]);const pressed=String(id==="journey"?journeyTrack(trackedQuest):trackedQuest===id);if(b.getAttribute("aria-pressed")!==pressed){b.setAttribute("aria-pressed",pressed);b.classList.toggle("active",trackedQuest===id)}const guide=currentQuestGuide(id);b.disabled=!guide?.target&&!guide?.wait}
 if(!target){marker.hidden=true;updateQuestStep(null);if(status.textContent!==desc)status.textContent=desc;return}
 // Actual moving NPC sprite is the visual anchor; route uses latest server tile.
 const p=W?.npcs.some(n=>n.id===target.id)?(renderPos[target.id]||{x:target.x*T+16,y:target.y*T+16}):{x:target.x*T+16,y:target.y*T+16};
 const sx=camera.ox+(p.x-camera.x)*camera.scale,sy=camera.oy+(p.y-camera.y)*camera.scale;
 const visible=sx>10&&sx<canvas.width-10&&sy>10&&sy<canvas.height-10;
 marker.hidden=!visible||mapView==="resident";marker.disabled=busy||walk||!nav.path;
 updateQuestStep(gameShellActive()?questStepHint(W?.player,nav.path,mapView,walk||busy,visible):null);
 const message=desc+(mapView==="resident"?" · 观察中，任务仍保留":!visible&&!walk?" · 目标在视野外":"");if(status.textContent!==message)status.textContent=message;if(!visible)return;
 const half=marker.offsetWidth/(canvas.clientWidth||canvas.width)*canvas.width/2+3;const left=(clamp(sx,Math.min(half,canvas.width/2),Math.max(canvas.width-half,canvas.width/2))/canvas.width*100).toFixed(2)+"%",top=(clamp(sy,canvas.height*0.075,canvas.height)/canvas.height*100).toFixed(2)+"%";
 if(marker.style.left!==left)marker.style.left=left;if(marker.style.top!==top)marker.style.top=top;
 const text="! "+target.label;if(marker.textContent!==text)marker.textContent=text;
}
$("navJourney").onclick=()=>trackQuest(journeyTrack(trackedQuest)?trackedQuest:"journey");$("navBook").onclick=()=>trackQuest("book");$("navFruit").onclick=()=>trackQuest("fruit");$("navDaily").onclick=()=>trackQuest("daily");$("navStory").onclick=()=>trackQuest("story");$("navPostcard").onclick=()=>trackQuest("postcard");$("navHome").onclick=()=>trackQuest("home");$("navForest").onclick=()=>trackQuest("forest");$("navClear").onclick=()=>trackQuest("off");
$("navGo").onclick=goTracked;$("questMarker").onclick=goTracked;
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
let waterMotion=true;try{waterMotion=sessionStorage.getItem("lumen-water-motion")!=="0"}catch{}
function updateWaterMotionControl(){const b=$("waterMotionToggle");b.setAttribute("aria-pressed",String(waterMotion));b.textContent=waterMotion?"水面动态 · 开":"水面动态";}
$("waterMotionToggle").onclick=()=>{waterMotion=!waterMotion;try{sessionStorage.setItem("lumen-water-motion",waterMotion?"1":"0")}catch{}updateWaterMotionControl()};updateWaterMotionControl();
function drawWaterSurface(climate,now){
 if(!waterMotion||!climate)return;
 const scale=camera.scale,bounds={left:camera.x-camera.ox/scale,right:camera.x+(canvas.width-camera.ox)/scale,top:camera.y-camera.oy/scale,bottom:camera.y+(canvas.height-camera.oy)/scale};
 const strokes=waterSurfaceStrokes(waterSurfaceAnchors,climate.weather,now,reducedMotion.matches,bounds);
 ctx.save();for(const r of strokes){ctx.globalAlpha=r.alpha;rect(ctx,r.x,r.y,r.w,r.h,r.color)}ctx.restore();
}

let breezeMotion=true;try{breezeMotion=sessionStorage.getItem("lumen-breeze-motion")!=="0"}catch{}
function updateBreezeControl(){const b=$("breezeMotionToggle");b.setAttribute("aria-pressed",String(breezeMotion));b.textContent=breezeMotion?"草叶微风 · 开":"草叶微风";}
$("breezeMotionToggle").onclick=()=>{breezeMotion=!breezeMotion;try{sessionStorage.setItem("lumen-breeze-motion",breezeMotion?"1":"0")}catch{}updateBreezeControl()};updateBreezeControl();
function drawBreeze(climate,now){
 if(!breezeMotion||!climate)return;
 const scale=camera.scale,bounds={left:camera.x-camera.ox/scale,right:camera.x+(canvas.width-camera.ox)/scale,top:camera.y-camera.oy/scale,bottom:camera.y+(canvas.height-camera.oy)/scale};
 const strokes=breezeStrokes(breezeAnchors,climate,now,reducedMotion.matches,bounds);
 ctx.save();for(const r of strokes){ctx.globalAlpha=r.alpha;rect(ctx,r.x,r.y,r.w,r.h,r.color)}ctx.restore();
}

// Original seasonal pennants are visual only, tied to the saved calendar.
function drawSeasonFair(c){
 if(c.seasonDay<c.seasonDays-1)return;
 const fair=SEASON_FAIRS.find(s=>s.id===c.season),p=sites[fair.place],x=p.x*T+16,y=p.y*T+16;
 const colors={spring:["#ed91aa","#f5d37b"],summer:["#59cbd5","#c5e6f0"],autumn:["#eaa465","#eac868"],winter:["#a0bfef","#f4e6ad"]}[c.season];
 ctx.save();ctx.lineWidth=3;ctx.strokeStyle="#785b53";ctx.beginPath();ctx.moveTo(x-30,y+12);ctx.lineTo(x-30,y-30);ctx.lineTo(x+30,y-30);ctx.lineTo(x+30,y+12);ctx.stroke();
 for(let i=0;i<5;i++){const px=x-27+i*12;ctx.fillStyle=colors[i%2];ctx.beginPath();ctx.moveTo(px,y-29);ctx.lineTo(px+10,y-29);ctx.lineTo(px+5,y-15);ctx.closePath();ctx.fill()}
 ctx.restore();
}
function drawValleyNature(){
 const v=valleyNatureVisual(W.minute,tick,reducedMotion.matches);
 ctx.save();
 for(const p of v.dew){const x=Math.round(p.x*T),y=Math.round(p.y*T);ctx.globalAlpha=p.alpha;rect(ctx,x,y,3,3,"#a2d9db");rect(ctx,x,y,1,1,"#fffdf0");}
 for(const p of v.dusk){const x=Math.round(p.x*T),y=Math.round(p.y*T);ctx.globalAlpha=p.alpha;rect(ctx,x,y,p.width,3,"#f9cc83");rect(ctx,x+4,y+1,p.width-8,1,"#fff0c4");}
 ctx.restore();
}
function drawGardenFireflies(){
 const points=gardenFireflies(W.minute,tick,reducedMotion.matches);
 if(!points.length)return;
 ctx.save();for(const p of points){
  const x=Math.round(p.x*T),y=Math.round(p.y*T);
  ctx.globalAlpha=p.light*.22;rect(ctx,x-6,y-6,12,12,"#a8eb84");
  ctx.globalAlpha=p.light*.65;rect(ctx,x-3,y-3,6,6,"#bde88e");
  ctx.globalAlpha=p.light;rect(ctx,x-1,y-1,3,3,"#fff2a8");
 }ctx.restore();
}
function drawCoastMirrors(){
 const pools=coastMirrorPools(W.minute,tick,reducedMotion.matches);if(!pools.length)return;
 ctx.save();for(const p of pools){
  const x=Math.round(p.x*T),y=Math.round(p.y*T),a=Math.floor(p.width/2);
  // Original stepped sand island and shallow turquoise water in the blocked sea.
  rect(ctx,x-a-5,y-9,2*a+10,18,"#cbb784");rect(ctx,x-a-2,y-11,2*a+4,22,"#cbb784");
  rect(ctx,x-a,y-6,2*a,12,"#7397a0");rect(ctx,x-a+3,y-8,2*a-6,16,"#7397a0");
  rect(ctx,x-a+3,y-5,2*a-6,10,"#88ced0");rect(ctx,x-a+6,y-7,2*a-12,4,"#aedddd");
  rect(ctx,x-a+3,y+3,2*a-6,3,"#559da8");rect(ctx,x+a-2,y-5,3,3,"#a18d67");
  ctx.globalAlpha=p.light;rect(ctx,x+p.glint-5,y-2,10,2,"#fff5cd");rect(ctx,x+p.glint,y+1,5,2,"#e8f7e9");ctx.globalAlpha=1;
 }ctx.restore();
}
function drawPlazaSnowLights(){
 const lamps=plazaSnowLights(W.minute,tick,reducedMotion.matches);if(!lamps.length)return;
 ctx.save();
 for(const p of lamps){
  const x=Math.round(p.x*T),y=Math.round(p.y*T);
  // Bright snow cap and a warm pool that reads clearly at pixel-map scale.
  ctx.globalAlpha=.15;rect(ctx,x-23,y+2,46,27,"#f8d18a");
  ctx.globalAlpha=.32;rect(ctx,x-16,y+5,32,17,"#ffe6a8");
  ctx.globalAlpha=.95;rect(ctx,x-7,y-9,14,3,"#eaf8ff");rect(ctx,x-5,y-11,10,2,"#ffffff");
  for(const f of p.flakes){
   const fx=Math.round(f.x*T),fy=Math.round(f.y*T);ctx.globalAlpha=f.light*.38;rect(ctx,fx-3,fy-3,7,7,"#ffdc91");
   ctx.globalAlpha=f.light;rect(ctx,fx-1,fy-1,3,3,"#fff6d2");rect(ctx,fx-2,fy,5,1,"#f7fbff");
  }
 }
 ctx.restore();
}
function drawWeather(c){
 if(c.weather==="clear")return;
 rect(ctx,0,0,ground.width,ground.height,c.weather==="cloud"?"rgba(79,93,111,.10)":c.weather==="rain"?"rgba(48,77,106,.16)":"rgba(221,240,245,.10)");
 if(c.weather==="cloud")return;
 const drift=reducedMotion.matches?0:tick, snow=c.weather==="snow",count=snow?100:130;
 ctx.save();ctx.globalAlpha=snow?.65:.45;
 for(let i=0;i<count;i++){
  const x=(rnd(i,7)*ground.width+drift*(snow?.45:1.7))%ground.width,y=(rnd(i,11)*ground.height+drift*(snow?1.0:5.5))%ground.height;
  if(snow){rect(ctx,x,y,3,3,"#f1fbff");rect(ctx,x-1,y+1,5,1,"#e6f3ff")}
  else{ctx.strokeStyle="#d4ecff";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-5,y+12);ctx.stroke()}
 }ctx.restore();
}
// Original tiny meal receipt motif, separate from work/pose. It indicates
// the just-completed intake, not a second item or a prolonged eating action.
function drawMealReceipt(g,x,y,size,meal){
 g.save();g.translate(x+12*size,y+8*size);g.scale(size,size);
 rect(g,-5,-5,13,8,"#334c43");rect(g,-4,-4,11,6,"#fff2ce");
 if(meal.item==="honeyBread"){rect(g,-3,-4,9,4,"#dc934e");rect(g,-1,-5,5,2,"#f5ca7c");rect(g,1,-3,2,1,"#fff0c7")}
 else if(meal.item==="starberry"){rect(g,-3,-3,5,4,"#9978cc");rect(g,2,-3,4,4,"#8c6bb8");rect(g,-1,-5,4,2,"#87b591");rect(g,-2,-2,1,1,"#e3c9f6");}
 else{rect(g,-3,-4,9,2,"#d8a652");rect(g,-2,-2,7,2,"#8aac95");rect(g,0,-5,2,2,"#f5d177")}
 rect(g,8,-7,1,5,"#b6f1a2");rect(g,6,-5,5,1,"#b6f1a2");g.restore();
}
function drawTravelPet(g,x,y,size,pose,now,fixed=false){
 if(!fixed&&!travelPetVisual(W))return;
 const perched=fixed||pose?.seated===true,flap=perched||reducedMotion.matches?0:Math.floor(now/160)%2,lift=perched||reducedMotion.matches?0:Math.round(Math.sin(now/200)*2);
 g.save();g.translate(x+(fixed?0:perched?12:pose?.facing==="east"?-18:18)*size,y+(fixed?0:perched?2:-(8+lift))*size);g.scale(size,size);
 rect(g,-7,-3,3,5,"#415a88");rect(g,-4,-5,8,9,"#304f74");rect(g,-3,-4,6,7,"#7cc5d8");rect(g,1,-5,5,5,"#a9e5f0");rect(g,4,-4,1,1,"#273851");
 rect(g,6,-3,2,2,"#f5cf64");rect(g,-3,flap?-6:-1,4,3,"#4b8eb6");rect(g,-5,4,2,2,"#c2e9ea");rect(g,-2,-6,2,2,"#e6f1bb");if(perched){rect(g,-1,3,1,3,"#f5cf64");rect(g,2,3,1,3,"#f5cf64")}g.restore();
}
function drawPetPerches(now){
 const a=petPerchActive(W);if(!a&&tab!=="house"&&!(tab==="place"&&guidePlace==="meadow"))return;
 for(const s of PET_PERCH_STATIONS){
  const x=(s.perch.x+.5)*T,y=(s.perch.y+.5)*T;rect(ctx,x-3,y-3,6,11,"#71583c");rect(ctx,x-7,y-5,14,4,"#ad8251");rect(ctx,x-5,y-6,10,2,"#dfb77a");
  if(a?.station!==s.id)continue;drawTravelPet(ctx,x,y-11,1,{},now,true);
  const cx=(s.call.x+.5)*T,cy=(s.call.y+.5)*T;ctx.save();ctx.strokeStyle="#87e9b5";ctx.lineWidth=2;ctx.strokeRect(cx-12,cy-12,24,24);rect(ctx,cx-3,cy-3,6,6,"#baf9cd");ctx.restore();
 }
}
// Cosmetic, bounded same-tile crowd formation. The local traveler remains
// centered on the authoritative tile; no logical positions or routes change.
function actorCrowdOffsets(ids,scale){
 const out=new Map(),ordered=[...ids].sort(),n=ordered.length,z=Math.max(.65,Number.isFinite(scale)?scale:1);
 if(!n)return out;
 const px=v=>Math.round(v/z);
 if(n<=3&&!ordered.includes("player")){for(let i=0;i<n;i++)out.set(ordered[i],{x:Math.round((i-(n-1)/2)*Math.min(42,30/z)),y:0});return out}
 const center=ordered.includes("player")?"player":ordered[0],rest=ordered.filter(id=>id!==center);out.set(center,{x:0,y:0});
 if(n<=3){for(let i=0;i<rest.length;i++){
  const id=rest[i],resident=!id.startsWith("remote-"),spread=resident?Math.max(32,Math.min(58,29*z)):24;
  // Residents have wider original profession silhouettes; give them enough
  // cosmetic space at nearby zoom while the true player tile stays centered.
  out.set(id,{x:px((i===0?1:-1)*spread),y:0});
 }return out}
 let i=0;for(const [capacity,radius] of [[6,34],[12,58],[18,80]]){
  const count=Math.min(capacity,rest.length-i);if(count<=0)break;
  for(let j=0;j<count;j++){
   const a=-Math.PI/2+j*2*Math.PI/count;
   out.set(rest[i+j],{x:px(Math.cos(a)*radius),y:px(Math.sin(a)*radius*.72)});
  }
  i+=count;
 }
 // Public presence limits guests to 24; malformed extra ids remain bounded.
 for(;i<rest.length;i++)out.set(rest[i],{x:0,y:0});
 return out;
}
// Horizontal spacing clears the sprite, not necessarily the longer player
// nameplate. Stagger only the small-group resident label above their sprite.
function sameTileResidentLabelLift(ids,id,spread,scale){
 if(!ids||ids.length<2||ids.length>3||!ids.includes("player")||id==="player"||id.startsWith("remote-")||!spread)return 0;
 return Math.ceil(24/Math.max(.65,Number.isFinite(scale)?scale:1));
}
let lastFrame=performance.now();
function animate(){requestAnimationFrame(animate);const now=performance.now(),frame=Math.min(2,Math.max(.25,(now-lastFrame)/16.667));lastFrame=now;tick+=frame;updateCamera();updateMapLabels();const climate=W?climateAt(W.minute):null;if(climate)updateGroundSeason(climate.season);ctx.fillStyle="#213942";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.save();ctx.translate(camera.ox,camera.oy);ctx.scale(camera.scale,camera.scale);ctx.translate(-camera.x,-camera.y);if(gameFollowBottomPad>0&&camera.y+canvas.height/camera.scale>ground.height){rect(ctx,0,ground.height,ground.width,3,"#365056");rect(ctx,0,ground.height+3,ground.width,2,"#293e43")}ctx.drawImage(ground,0,0);drawWaterSurface(climate,now);drawBreeze(climate,now);drawFootfall();drawWalkAtlas();
if(!W){if(typeof clearAdventureMapLabels==="function")clearAdventureMapLabels();for(const el of [...Object.values(benchPins),...Object.values(butterflyPins),driftBottlePin,tideSurveyPin])el.hidden=true;fishMapPin.hidden=true;harborNoteMapPin.hidden=true;patrolReportMapPin.hidden=true;boardMapPin.hidden=true;lightPuzzleMapPin.hidden=true;residentLampMapPin.hidden=true;updateResidentLampLiveHUD();for(const el of Object.values(farmLabels))el.hidden=true;basketLabel.hidden=true;gardenLabel.hidden=true;mosaicLabel.hidden=true;flowerStandLabel.hidden=true;artLabel.hidden=true;for(const el of [...bookmarkLabels,...Object.values(gatherLabels),...Object.values(trailLabels)])el.hidden=true;ctx.restore();drawMiniMap(now);layoutMapLabels(now);return}drawArtistExhibit();if(typeof drawWorkshopMaterialShelf==="function")drawWorkshopMaterialShelf();drawFarmPlot();drawSharedBasket();drawPublicPatrolBoard();drawTravelerBoard();drawLightPuzzleMap();drawResidentLampMap();drawHarborNoteMap();drawBridgeWalkFlags();drawEastRunFlags();drawCommunityGarden();drawCoastMosaic();drawFlowerStand();drawCafePantryShelf();drawReaderShelf();drawStarAtlas();drawTravelBookmarks();drawRestBenches();drawFishingSpots(now);drawGatherNodes();drawStreetCare();drawPetPerches(now);drawTideSurveyGauge();drawCoastMirrors();drawSeasonFair(climate);drawWeather(climate);drawTownLight(W.minute);drawTrail(climate);drawLampPatrolFlags();drawRiverSkip();drawGardenFireflies();drawPlazaSnowLights();drawValleyNature();drawButterflies();drawDriftBottle();const cargoView=cafeDeliveryVisual(W),marketCargo=currentMarketMealCargo(),postalView=currentPostalFrame();const lampWatchGame=W.residentLampGame?residentLampActive(W):null,lampWatch=lampWatchGame?.watcher&&currentResidentLampLive()?.startId===lampWatchGame.startId?lampWatchGame.watcher:null;drawCafeDeliveredParcel(cargoView);if(typeof drawAdventureMap==="function")drawAdventureMap(now);
if(worldMode==="public"&&W.lantern){const p=sites.plaza;for(let i=0;i<W.lantern.goal;i++){const x=(p.x+i-1)*T+16,y=(p.y-1)*T+13,lit=i<W.lantern.count;if(lit){ctx.fillStyle="rgba(255,215,103,.25)";ctx.beginPath();ctx.arc(x,y,17,0,Math.PI*2);ctx.fill()}rect(ctx,x-2,y+3,4,13,"#695342");rect(ctx,x-7,y-5,14,12,"#544c59");rect(ctx,x-5,y-3,10,8,lit?"#ffdc79":"#8f8991");rect(ctx,x-3,y-7,6,3,"#8d694d")}}
drawResidentTravelLayer();drawNavigationRoute();drawObservedRoute();drawSameRoute(now);updateVisitorMarker();if(destinationKey&&now-destinationLastHUD>300){destinationLastHUD=now;updateDestinationHUD();}if(selectedVisitor&&now-lastVisitorHUDUpdate>500){lastVisitorHUDUpdate=now;updateVisitorHUD()}if(now-lastEmoteHUD>300){lastEmoteHUD=now;updateEmoteControls();updateCoopSignalHUD();updateNearbyTravelerHUD();updateResidentLampLiveHUD();if(tab==="place"&&guidePlace==="plaza"&&!busy&&!editing()&&residentLampPanelKey!==worldMode+":"+(currentResidentLampLive()?.startId||"none"))renderPanel();if(tab==="fish")updateFishingPeerLabels()}
let all=[...W.npcs,...(W.visitors||[]).map(v=>({...v,color:palette(v)[0],accent:palette(v)[1]})),{...W.player,...(keyPosition||{}),id:"player",color:palette(W.player)[0],accent:palette(W.player)[1],name:(restBenchCurrent(W)&&!keyPosition?"🪑 ":"")+"你 · "+W.player.name+(travelPetVisual(W)?" · 星羽雀":"")}];
const activeIds=new Set(all.map(n=>n.id));for(const [id,el] of emoteBubbles)if(!activeIds.has(id)){el.remove();emoteBubbles.delete(id)}for(const [id,el] of actorLabels)if(!activeIds.has(id)){el.remove();actorLabels.delete(id);delete renderPos[id];delete walkRoutes[id]}
const groups=new Map();for(const n of all){const k=n.x+","+n.y;groups.set(k,[...(groups.get(k)||[]),n.id])}
// Update all visual feet first; depth ordering is based on this frame's actual pixels.
for(const n of all){
 const dst={x:n.x*T+16,y:n.y*T+16},p=renderPos[n.id]||(renderPos[n.id]={...dst}),route=walkRoutes[n.id]||[],traveler=n.id==="player"||n.id.startsWith("remote-");
 advanceActorVisual(p,route,dst,(traveler?(n.id==="player"&&typeof adventureDodgeSpeed==="function"?adventureDodgeSpeed(now):5.5):0.85)*frame,traveler?64:32,reducedMotion.matches);
}
const focusPair=mapView==="resident"&&observedConversation?conversationObservation(W,renderPos,observedConversation,T):null;
const formation=new Map();for(const group of groups.values())for(const [id,offset] of actorCrowdOffsets(group,camera.scale))formation.set(id,offset);
const visual=new Map();for(const n of all){
 const p=renderPos[n.id],route=walkRoutes[n.id]||[],contact=n.id==="player"&&typeof adventureContactPlayerOffset==="function"?adventureContactPlayerOffset():0;
 const offset=contact||route.length||p.pose.moving?{x:contact,y:0}:formation.get(n.id)||{x:0,y:0};visual.set(n.id,{...offset,depth:p.y+offset.y+(n.id==="player"&&groups.get(n.x+","+n.y).length>=4?Math.min(60,65/camera.scale):0)});
}
all.sort((a,b)=>visual.get(a.id).depth-visual.get(b.id).depth);
for(const n of all){const p=renderPos[n.id],route=walkRoutes[n.id]||[],offset=visual.get(n.id),spread=offset.x,spreadY=offset.y,observed=mapView==="resident"&&(n.id===observedNPC||focusPair?.ids.includes(n.id));if(n.id===selected||n.id==="player"||n.id===selectedVisitor||observed){ctx.strokeStyle=observed?"#87e5e4":n.id==="player"?"#f6d776":n.id===selectedVisitor?"#acf2d6":"#fbe6a7";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x+spread,p.y+spreadY+11,15,4,0,0,Math.PI*2);ctx.stroke()}
const size=mapView==="overview"?Math.max(1.65,1.22/camera.scale):1.75;
hitPos[n.id]={x:p.x+spread,y:p.y+spreadY};
const seated=!route.length&&!p.pose.moving&&(n.id==="player"?!keyPosition&&!!restBenchCurrent(W):!!freshVisitorSeat(n)||residentBenchPose(W,n)),activity=camera.scale>=.65&&!route.length?residentActivityVisual(W,n,p,T):null,basePose=seated?{facing:"south",step:0,lift:-3,seated:true}:activity?{facing:"south",step:0,lift:0}:p.pose;
const pose=n.id==="player"&&!keyPosition&&!route.length&&typeof currentAdventureStrikePose==="function"?currentAdventureStrikePose(W,basePose,now):basePose;
const cargo=n.id==="post"?marketCargo:cargoView?.phase==="transit"&&cargoView.carrierId===n.id?cargoView:null;const gear=actorWeatherGear(climate.weather,n,pose,activity),labelY=p.y+spreadY-size*(gear?.labelHeight||21)-6-sameTileResidentLabelLift(groups.get(n.x+","+n.y),n.id,spread,camera.scale);
const meal=!route.length?residentMealVisual(W,n,p,T):null;const sleepy=nightRestDay(W.minute)!==null&&!route.length&&!p.pose.moving&&residentNightRestAt(W,n);sprite(ctx,p.x+spread,p.y+spreadY-3,n,size,pose,activity,residentActivityFrame(now,n.x+n.y,reducedMotion.matches),gear,cargo);if(meal&&camera.scale>=.65)drawMealReceipt(ctx,p.x+spread,p.y+spreadY-3,size,meal);if(n.id==="player"){drawTravelPet(ctx,p.x+spread,p.y+spreadY-3,size,pose,now);if(typeof drawAdventureEquipped==="function")drawAdventureEquipped(ctx,p.x+spread,p.y+spreadY-3,size,pose,now);if(typeof drawAdventureFreeSwing==="function")drawAdventureFreeSwing(ctx,p.x+spread,p.y+spreadY-3,pose,now);if(typeof drawAdventureFieldMeal==="function")drawAdventureFieldMeal(ctx,p.x+spread,p.y+spreadY-3,size,pose,now);if(typeof drawAdventurePotion==="function")drawAdventurePotion(ctx,p.x+spread,p.y+spreadY-3,size,pose,now);if(typeof drawAdventurePlayerImpact==="function")drawAdventurePlayerImpact(ctx,p.x+spread,p.y+spreadY-3,size,now)}const fishingSpot=!route.length&&!p.pose.moving?(n.id==="player"&&!keyPosition?ownFishingPose(W):n.id.startsWith("remote-")?freshVisitorFishing(n):null):null;if(fishingSpot)drawTravelerFishingRod(ctx,p.x+spread,p.y+spreadY-3,size,fishingSpot);actorLabel(fishingSpot?{...n,name:"🎣 "+n.name}:seated&&n.id!=="player"?{...n,name:"🪑 "+n.name}:lampWatch?.id===n.id&&residentLampWatcherAt(W,n)&&n.x===lampWatch.x&&n.y===lampWatch.y?{...n,name:"👀 "+n.name}:n,p.x+spread,labelY,activity,gear,cargo,n.id==="post"?postalView:null,sleepy,meal);drawActorEmote(n,p.x+spread,labelY)}
const latest=!W.conversation&&W.events.slice().reverse().find(e=>e.kind==="social"&&e.dialogue&&e.at===W.minute);
if(latest){const a=renderPos[latest.dialogue[0]?.id],b=renderPos[latest.dialogue[1]?.id],residents=latest.dialogue.slice(0,2).map(l=>W.npcs.find(n=>n.id===l.id));
 if(mapSocialReach(...residents)&&a&&b&&(Math.abs(a.x-b.x)+Math.abs(a.y-b.y))<=T*2+4){label("💬 "+latest.dialogue[0].name+" ↔ "+latest.dialogue[1].name,(a.x+b.x)/2,Math.min(a.y,b.y)-57,true)}}
if(typeof drawAdventureTideOutline==="function")drawAdventureTideOutline(ctx,now);
drawResidentPreviewEndpoint();
ctx.restore();
drawMiniMap(now);updateNavigation();updateEventMarker();layoutMapLabels(now);
// Dispatch the queued action on the first rendered frame after the actual
 // accepted path settles, instead of waiting another 105ms keyboard tick.
 if(typeof adventureStridePending==="function"&&adventureStridePending()&&!busy&&!keyboardSending&&!keyQueue.length&&!playerTraveling())finishAdventureStride();
 const walking=playerTraveling();if(walking!==wasWalking){wasWalking=walking;if(W){updateStarterHUD();updateNearbyHUD();updateEventLocationHUD();updateFishingHUD();updateFarmHUD()}if(W&&!busy&&!editing()&&["people","quests","bag","farm","fish","aquarium","house","coop","explore","witness","nature","fair","mail","place","needs","market"].includes(tab))renderPanel()}
}
// Pick the nearest rendered actor center instead of the first overlapping
// generous click rectangle. A cosmetic crowd offset never changes a tile.
function nearestMapActor(actors,px,py,positions,fallback){
 let best=null,bestScore=Infinity;
 for(const actor of actors){const p=positions[actor.id]||fallback[actor.id];if(!p)continue;
  const dx=Math.abs(px-p.x),dy=Math.abs(py-p.y);if(dx>=24||dy>=38)continue;
  const score=(dx/24)**2+((py-p.y+6)/38)**2;
  if(score<bestScore){best=actor;bestScore=score;}
 }
 return best;
}
canvas.addEventListener("click",e=>{if(!W||busy||keyPosition)return;const box=canvas.getBoundingClientRect(),px=((e.clientX-box.left)*canvas.width/box.width-camera.ox)/camera.scale+camera.x,py=((e.clientY-box.top)*canvas.height/box.height-camera.oy)/camera.scale+camera.y;if(px<0||py<0||px>=ground.width||py>=ground.height)return;if(mapView==="resident"){const target=nearestMapActor(W.npcs,px,py,hitPos,renderPos);if(target)observeResident(target.id);else show("观察模式下不会移动旅行者；切换跟随或按方向键继续移动。");return}const wild=typeof adventureMonsterAt==="function"?adventureMonsterAt(px,py):null;if(wild&&focusAdventureMonster(wild.id))return;if(worldMode==="public"&&[TRAVELER_BASKET,COMMUNITY_GARDEN].some(p=>Math.floor(px/T)===p.x&&Math.floor(py/T)===p.y)){setTab("coop");return}const farmHit=Object.entries(FARM_PLOTS).find(([id,p])=>farmPlotUnlocked(W,id)&&Math.floor(px/T)===p.x&&Math.floor(py/T)===p.y);if(farmHit){if(gameShellActive()&&openGameFarm(farmHit[0]))return;farmPlot=farmHit[0];setTab("farm");return}if(Object.values(FISHING).some(s=>Math.floor(px/T)===s.x&&Math.floor(py/T)===s.y)){setTab("fish");return}const n=nearestMapActor([...(W.visitors||[]),...W.npcs],px,py,hitPos,renderPos);if(n?.id.startsWith("remote-")){selectVisitorMeetup(n.id);setTab("players");return}if(n){selected=n.id;draft="";setTab("people");act("move",{x:n.x,y:n.y})}else{const x=Math.floor(px/T),y=Math.floor(py/T),place=placeBuildingAt(x,y);if(x===sites.bayShelter.x&&y===sites.bayShelter.y&&landmarkNear(W.player,"bayShelter")){openPlaceGuide("bayShelter");return}if(place){openPlaceGuide(place);return}act("move",{x,y})}});
// Held input predicts legal tiles immediately and sends a short, validated batch
// to the authoritative world. It does not require an LLM call.
const DIRECTIONS={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
function rollbackKeyboard(){
 keyQueue=[];keyPosition=null;heldKeys.clear();updateTouchPressed();if(W){renderPos.player={x:W.player.x*T+16,y:W.player.y*T+16};walkRoutes.player=[]}
}
async function flushKeyboard(){
 if(keyboardSending||busy||!keyQueue.length||!W)return;
 keyboardSending=true;lastFlush=performance.now();const steps=keyQueue.splice(0,8);
 const ok=await act("movePath",{steps});keyboardSending=false;
 if(!ok){rollbackKeyboard();if(typeof cancelAdventureKeyboard==="function")cancelAdventureKeyboard();return}
 if(typeof adventureStridePending==="function"&&adventureStridePending()){keyboardTick();return}
 if(keyQueue.length&&(!heldKeys.size||keyQueue.length>=2))flushKeyboard();
 else if(!heldKeys.size&&!keyQueue.length)keyPosition=null;
}
function keyboardTick(){
 if(!W||document.hidden||$("newDialog").open||$("quickDialog").open)return;
 if(typeof adventureStridePending==="function"&&adventureStridePending()){
  if(keyQueue.length){flushKeyboard();return}
  if(keyboardSending||busy)return;
  keyPosition=null;
  if(!playerTraveling())finishAdventureStride();
  return;
 }
 if(!heldKeys.size){if(keyQueue.length)flushKeyboard();else if(!keyboardSending)keyPosition=null;return}
 if(busy&&!keyboardSending)return;
 // In close combat, cap unsynchronized prediction so an attack/dodge
 // cannot inherit a long walk backlog. Outside wild zones, normal walking
 // keeps its existing batching and responsiveness.
 const combatStride=typeof adventureZoneAt==="function"&&!!adventureZoneAt(keyPosition||W.player);
 if(!keyPosition&&playerTraveling()||(walkRoutes.player||[]).length>=(combatStride?2:3)||keyQueue.length>=(combatStride?2:6))return;
 const d=Array.from(heldKeys.values()).at(-1),pos=keyPosition||{x:W.player.x,y:W.player.y},next={x:pos.x+d[0],y:pos.y+d[1]};
 if(mapPassable(next.x,next.y)){
  if(!keyPosition){keyPosition=pos;renderPos.player||={x:pos.x*T+16,y:pos.y*T+16};walkRoutes.player=[]}
  keyPosition=next;keyQueue.push(next);(walkRoutes.player||=[]).push({x:next.x*T+16,y:next.y*T+16});
 }
 if(keyQueue.length>=2||performance.now()-lastFlush>=(combatStride?150:220))flushKeyboard();
}
function releaseKeys(){heldKeys.clear();updateTouchPressed();flushKeyboard();if(!keyQueue.length&&!keyboardSending)keyPosition=null;if(W)updateNearbyHUD()}
// Pointer controls share keyboard prediction, collision checks and authoritative movePath.
const touchButtons=Array.from($("touchControls").querySelectorAll("[data-direction]"));
const touchKey=id=>"touch:"+id;
function updateTouchPressed(){
 for(const b of touchButtons){const d=DIRECTIONS[b.dataset.direction];b.setAttribute("aria-pressed",String([...heldKeys].some(([k,v])=>k.startsWith("touch:")&&v===d)))}
}
function startDirection(key,d){
 if(!W||document.hidden||$("newDialog").open||$("quickDialog").open||!d||heldKeys.has(key))return false;
 if(mapView==="resident"||mapView==="survey")setView("follow");
 if(!heldKeys.size)revealMapForMove();heldKeys.set(key,d);updateTouchPressed();updateNearbyHUD();keyboardTick();return true;
}
function stopDirection(key){if(!heldKeys.delete(key))return;updateTouchPressed();if(!heldKeys.size)releaseKeys();if(W)updateNearbyHUD()}
function showTouchControls(show){
 $("touchControls").hidden=!show;$("touchToggle").classList.toggle("active",show);$("touchToggle").setAttribute("aria-pressed",String(show));
 if(!show){for(const k of [...heldKeys.keys()])if(k.startsWith("touch:"))stopDirection(k)}
}
for(const b of touchButtons){
 b.addEventListener("pointerdown",e=>{
  if(e.button!==0||b.disabled||$("touchControls").hidden)return;e.preventDefault();
  if(startDirection(touchKey(e.pointerId),DIRECTIONS[b.dataset.direction])){
   try{b.setPointerCapture(e.pointerId)}catch{stopDirection(touchKey(e.pointerId))}
  }
 });
 for(const type of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(type,e=>stopDirection(touchKey(e.pointerId)));
 b.addEventListener("contextmenu",e=>e.preventDefault());
 b.addEventListener("click",e=>{if(e.detail!==0||b.disabled||$("touchControls").hidden)return;if(startDirection("touch:accessible",DIRECTIONS[b.dataset.direction]))stopDirection("touch:accessible")});
}
$("touchToggle").onclick=()=>{showTouchControls($("touchControls").hidden);if(!$("touchControls").hidden)revealMapForMove()};
showTouchControls(window.matchMedia("(pointer: coarse)").matches||window.matchMedia("(max-width: 600px)").matches);
document.addEventListener("keydown",e=>{
 if(typeof adventureCancelShiftChord==="function")adventureCancelShiftChord(e);
 if(W&&gameShellActive()&&gameDrawer&&!$("newDialog").open&&!$("quickDialog").open){if(e.key==="Escape"){e.preventDefault();closeGameDrawer({focus:true});}return;}
 if(!W||$("newDialog").open||$("quickDialog").open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable||e.ctrlKey||e.metaKey||e.altKey)return;
 const key=e.key.toLowerCase();
 if(typeof handleAdventureKey==="function"&&handleAdventureKey(key,e))return;
 if(gameShellActive()&&key==="escape"&&typeof gameCookContext!=="undefined"&&gameCookContext){e.preventDefault();closeGameCook({focus:true});return;}
 if(gameShellActive()&&key==="escape"&&typeof gameFishContext!=="undefined"&&gameFishContext){e.preventDefault();closeGameFish({focus:true});return;}
 if(gameShellActive()&&key==="escape"&&gameFarmContext){e.preventDefault();closeGameFarm({focus:true});return;}
 if(gameShellActive()&&key==="escape"){e.preventDefault();openGameDrawer("settings");$("gameSettingsClose").focus({preventScroll:true});return;}
 if(gameShellActive()&&key==="z"){if(gameZoomAvailable()){e.preventDefault();if(!e.repeat)cycleGameZoom()}return;}
 if(gameShellActive()&&key==="i"){e.preventDefault();if(!e.repeat){setTab("bag");$("gameMenuClose").focus({preventScroll:true})}return;}
 if(gameShellActive()&&key==="u"){e.preventDefault();if(!e.repeat){setTab("quests");$("gameMenuClose").focus({preventScroll:true})}return;}
 if(key==="e"){if(!nearbyLocked()){const first=nearbyResidentView(W)[0];if(first){e.preventDefault();if(!e.repeat)openQuickResident(first.id)}}return;}
 if(key==="f"&&gameShellActive()&&typeof gameCookContext!=="undefined"&&gameCookContext){e.preventDefault();if(!e.repeat)closeGameCook({focus:true});return;}
 if(key==="f"&&gameShellActive()&&typeof gameFishContext!=="undefined"&&gameFishContext){e.preventDefault();if(!e.repeat)closeGameFish({focus:true});return;}
 if(key==="f"&&gameShellActive()&&gameFarmContext){e.preventDefault();if(!e.repeat)closeGameFarm({focus:true});return;}
 if(key==="f"){if(!nearbyLocked()){const first=(typeof currentNearbyInteraction==="function"?currentNearbyInteraction():nearbyInteractionView(W))[0];if(first){e.preventDefault();if(!e.repeat)openNearbyLandmark(first.id,first.kind)}}return;}
 const d=DIRECTIONS[key];if(!d)return;
 e.preventDefault();if(e.repeat)return;startDirection(key,d);
});
document.addEventListener("keyup",e=>{if(typeof adventureKeyboardRelease==="function")adventureKeyboardRelease(e);stopDirection(e.key.toLowerCase())});
function cancelPhysicalInput(){if(typeof cancelAdventureKeyboard==="function")cancelAdventureKeyboard();if(typeof adventureHeldAttack!=="undefined")adventureHeldAttack=null;releaseKeys()}
window.addEventListener("blur",cancelPhysicalInput);document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelPhysicalInput()});
setInterval(keyboardTick,105);

// The same real game controls are moved, not duplicated. Comment anchors
// guarantee that a pending save/legacy workbench restores the original DOM.

function gameShellActive(){return gameMounted&&!!W}
const GAME_ZOOM_STEPS=Object.freeze([{name:"远",factor:.8},{name:"标准",factor:1},{name:"近",factor:1.4}]);
let gameZoomIndex=1;
try{const pref=sessionStorage.getItem("lumen-game-zoom");if(["0","1","2"].includes(pref))gameZoomIndex=Number(pref)}catch{}
function gameZoomScale(width,index){
 const step=GAME_ZOOM_STEPS[index]||GAME_ZOOM_STEPS[1];
 return (width<600?1.35:1.5)*step.factor;
}
function gameZoomAvailable(){return gameShellActive()&&["follow","resident"].includes(mapView)}

function gameFollowCamera(p,width,height,worldWidth,worldHeight,zoom=width<600?1.35:1.5){
 const scale=Math.max(zoom,width/worldWidth,height/worldHeight);
 return {x:Math.max(0,Math.min(worldWidth-width/scale,p.x-width/scale/2)),
  y:Math.max(0,Math.min(worldHeight-height/scale,p.y-height/scale/2)),scale,ox:0,oy:0};
}
// A small-screen follow camera needs a visible hero even at the bottom
// edge of the real map. Only the view moves: the outside area remains
// outside the world, non-interactive, and the regular minimap clips to it.
function gameFollowBottomSafeCamera(base,point,width,height,cssWidth,active,previous=0,reduced=false){
 if(!base||!point||![base.scale,base.y,point.y,width,height,cssWidth].every(Number.isFinite)||base.scale<=0||cssWidth<=0||cssWidth>680||width<=0||height<240)return {camera:base,pad:0};
 const pixelRatio=width/cssWidth,safeY=Math.max(height*.5,Math.min(height*.58,height-225*pixelRatio)),projected=base.oy+(point.y-base.y)*base.scale;
 // Cap additional view to the exact required displacement and at most
 // 43% of the viewport. The centered interior and desktop stay unchanged.
 const maxPad=height*.43,needed=active?Math.max(0,Math.min(maxPad,projected-safeY)):0,prior=Math.max(0,Math.min(maxPad,Number.isFinite(previous)?previous:0));
 // Enter the safe band on the first frame; ease back when exiting so the
 // camera does not jump when the target leaves the HUD or region.
 const pad=reduced||needed>=prior||Math.abs(needed-prior)<.5?needed:prior+(needed-prior)*.24;
 return {camera:pad?{...base,y:base.y+pad/base.scale}:base,pad};
}
// Large screens can also hide a southeast-edge boss below the fixed
// right-hand controls. Move only the camera when the actual actor or its
// marked area intersects that corner, leaving the center map unchanged.
function gameCombatDesktopSafeCamera(base,hero,target,width,height,cssWidth,active,previous=0,reduced=false){
 if(!base||!hero||![base.scale,base.x,base.y,width,height,cssWidth].every(Number.isFinite)||base.scale<=0||cssWidth<=680||width<=0||height<300)return {camera:base,pad:0};
 const ratio=width/cssWidth,left=width-265*ratio,top=height-174*ratio,maxPad=height*.43;
 const project=(p,extent)=>{if(!p||![p.x,p.y,extent].every(Number.isFinite))return 0;const x=base.ox+(p.x-base.x)*base.scale,y=base.oy+(p.y-base.y)*base.scale,e=extent*base.scale;if(x+e<left)return 0;return Math.max(0,y+e+12*ratio-top)};
 const needed=active&&target?Math.min(maxPad,Math.max(project(hero,25),project(target,target.extent||26),...(target.marks||[]).map(m=>project(m,m.extent)))):0,prior=Math.max(0,Math.min(maxPad,Number.isFinite(previous)?previous:0));
 const pad=reduced||needed>=prior||Math.abs(needed-prior)<.5?needed:prior+(needed-prior)*.24;
 return {camera:pad?{...base,y:base.y+pad/base.scale}:base,pad};
}
function relocateGameNode(node,target,before=null){
 if(!node||!target||!node.parentNode)return;
 const anchor=document.createComment("lumen-original-position");
 node.parentNode.insertBefore(anchor,node);gameAnchors.push([node,anchor]);target.insertBefore(node,before);
}
function resizeGameViewport(){
 if(!gameMounted)return;
 const box=canvas.parentElement.getBoundingClientRect(),width=Math.max(1,Math.round(box.width)),height=Math.max(1,Math.round(box.height));
 if(width===canvas.width&&height===canvas.height||width<20||height<20)return;
 canvas.width=width;canvas.height=height;ctx.imageSmoothingEnabled=false;updateCamera();
}
function updateGameCameraButtons(){
 if(!gameMounted)return;
 $("gameFollow").setAttribute("aria-pressed",String(mapView==="follow"));
 $("gameOverview").setAttribute("aria-pressed",String(mapView==="overview"));
 $("gameMini").setAttribute("aria-expanded",String(!$("miniPanel").hidden));
 const z=$("gameZoom"),step=GAME_ZOOM_STEPS[gameZoomIndex],next=GAME_ZOOM_STEPS[(gameZoomIndex+1)%GAME_ZOOM_STEPS.length];
 z.disabled=!gameZoomAvailable();z.textContent="视距 · "+step.name;
 z.setAttribute("aria-label",z.disabled?"跟随或观察时可调整视距":"当前视距："+step.name+"；切换至"+next.name+"（Z）");
 z.title=z.disabled?"跟随旅行者或观察居民时可调节":"点击或按 Z 切换远景、标准、近景";
}
function cycleGameZoom(){
 if(!gameZoomAvailable()||gameDrawer)return false;
 gameZoomIndex=(gameZoomIndex+1)%GAME_ZOOM_STEPS.length;
 try{sessionStorage.setItem("lumen-game-zoom",String(gameZoomIndex))}catch{}
 updateGameCameraButtons();updateCamera();return true;
}
function updateGameDrawer(){
 const body=document.body,open=gameDrawer==="menu"||gameDrawer==="news";
 body.classList.toggle("game-menu-open",open);body.classList.toggle("game-news-open",gameDrawer==="news");
 body.classList.toggle("game-settings-open",gameDrawer==="settings");body.classList.toggle("game-people",gameDrawer==="menu"&&tab==="people");
 $("gameSettingsDrawer").hidden=gameDrawer!=="settings";
 for(const b of document.querySelectorAll("[data-game-tab]"))b.setAttribute("aria-expanded",String(gameDrawer==="menu"&&gameDrawerTab===b.dataset.gameTab));
 $("gameNews").setAttribute("aria-expanded",String(gameDrawer==="news"));
 $("gameSettingsOpen").setAttribute("aria-expanded",String(gameDrawer==="settings"));
}
function openGameDrawer(kind,name=null){
 if(!gameShellActive())return false;
 if(typeof closeAdventurePanel==="function")closeAdventurePanel();
 if(typeof closeGameFarm==="function")closeGameFarm();if(typeof closeGameFish==="function")closeGameFish();if(typeof closeGameCook==="function")closeGameCook();cancelPhysicalInput();gameDrawer=kind;const group=[...document.querySelectorAll("[data-tab]")].find(b=>b.dataset.tab===name)?.dataset.group;gameDrawerTab=kind==="menu"?({residents:"people",journey:"quests",living:"bag",discover:"explore",multiplayer:"players"}[group]||name):null;updateGameDrawer();return true;
}
function closeGameDrawer({focus=false}={}){
 if(!gameMounted)return;
 const was=gameDrawer;gameDrawer=null;gameDrawerTab=null;updateGameDrawer();
 if(focus&&was)canvas.focus({preventScroll:true});
}
function syncGameShell(){
 const enable=!!W&&gamePreferred;
 if(enable===gameMounted){if(enable)$("gameWorldLabel").textContent=worldMode==="public"?"共享":"个人";else $("gameReturn").hidden=!W||gamePreferred;return}
 if(!enable){
  if(typeof resetAdventureUI==="function")resetAdventureUI();
  if(!W&&typeof updateMapConversationCue==="function")updateMapConversationCue(null,null);
  if(typeof closeGameFarm==="function")closeGameFarm();if(typeof closeGameFish==="function")closeGameFish();if(typeof closeGameCook==="function")closeGameCook();closeGameDrawer();gameMounted=false;document.body.classList.remove("game-shell");
  // Reverse moves, including nested questNav child; no new handlers or copies.
  for(const [node,anchor] of gameAnchors.reverse()){anchor.parentNode.insertBefore(node,anchor);anchor.remove()}
  gameAnchors.length=0;canvas.width=768;canvas.height=608;ctx.imageSmoothingEnabled=false;
  $("gameReturn").hidden=!W||gamePreferred;
  return;
 }
 gameMounted=true;document.body.classList.add("game-shell");$("gameReturn").hidden=true;
 const pane=$("mapPane"),frame=canvas.parentElement.parentElement,interactions=$("gameInteraction");
 const settings={world:$("gameSettingWorld").querySelector(".game-setting-content"),camera:$("gameSettingCamera").querySelector(".game-setting-content"),travel:$("gameSettingTravel").querySelector(".game-setting-content"),social:$("gameSettingSocial").querySelector(".game-setting-content"),advanced:$("gameSettingAdvanced").querySelector(".game-setting-content")};
 relocateGameNode($("questNav").querySelector(".nav-main"),$("gameQuestHUD"));
 for(const id of ["viewConversation","nearbyBar","nearbyLandmarkBar","nearbyTravelerBar","visitorMeetup","eventMapFocus"])relocateGameNode($(id),interactions);
 relocateGameNode($("notice"),frame);
 // All diagnostics, optional systems and world controls are retained in Settings.
 // Mapframe and connection card stay in place; the card is visible during retry.
 for(const child of [...pane.children])if(child!==frame&&child!==$("worldLoadCard")){
  const group=child.matches(".world-switch,.mode,.controls,.modelnote")?"world":child.matches(".panelhead,.map-label-controls,.need-map-legend,.climate-forecast,.legend")?"camera":child.matches("#starterJournal,#todayOpportunityOpen,#destinationFinder,#questNav,.travelbar")?"travel":child.matches("#residentLampLiveHUD,#coopSignals,#friendshipGuide,#hobbySignal,#farmGuide,#publicEmoteBar")?"social":"advanced";
  relocateGameNode(child,settings[group]);
 }
 relocateGameNode($("save"),settings.advanced);relocateGameNode($("modelTag"),settings.advanced);
 relocateGameNode(document.querySelector("body>.foot"),settings.advanced);
 $("gameWorldLabel").textContent=worldMode==="public"?"共享":"个人";
 gameDrawer=null;gameDrawerTab=null;updateGameDrawer();setView("follow");resizeGameViewport();updateGameCameraButtons();
}
function setGamePreference(enable){
 gamePreferred=!!enable;try{sessionStorage.setItem("lumen-game-shell",enable?"1":"0")}catch{}
 syncGameShell();
 if(gameMounted)canvas.focus({preventScroll:true});else{if(W)renderPanel();$("gameReturn").focus({preventScroll:true})}
}
function wireGameShell(){
 const mapBox=canvas.parentElement;
 if(typeof ResizeObserver==="function")new ResizeObserver(resizeGameViewport).observe(mapBox);
 window.addEventListener("resize",resizeGameViewport);
 $("gameReturn").onclick=()=>setGamePreference(true);
 $("gameFarmClose").onclick=()=>closeGameFarm({focus:true});$("gameFishClose").onclick=()=>closeGameFish({focus:true});$("gameCookClose").onclick=()=>closeGameCook({focus:true});
 $("gameAdvancedToggle").onclick=()=>setGamePreference(false);
 $("gameMenuClose").onclick=$("gameSettingsClose").onclick=()=>closeGameDrawer({focus:true});
 $("gameFollow").onclick=()=>{closeGameDrawer();setView("follow");canvas.focus({preventScroll:true})};
 $("gameOverview").onclick=()=>{closeGameDrawer();setView("overview");canvas.focus({preventScroll:true})};
 $("gameMini").onclick=()=>{setMiniVisible($("miniPanel").hidden);updateGameCameraButtons()};
 $("gameZoom").onclick=()=>{if(cycleGameZoom())canvas.focus({preventScroll:true})};
 for(const b of document.querySelectorAll("[data-game-tab]"))b.onclick=()=>{const name=b.dataset.gameTab;if(gameDrawer==="menu"&&gameDrawerTab===name){closeGameDrawer({focus:true});return}setTab(name);$("gameMenuClose").focus({preventScroll:true})};
 $("gameNews").onclick=()=>{if(gameDrawer==="news"){closeGameDrawer({focus:true});return}openGameDrawer("news");$("gameMenuClose").focus({preventScroll:true})};
 $("gameSettingsOpen").onclick=()=>{if(gameDrawer==="settings"){closeGameDrawer({focus:true});return}openGameDrawer("settings");$("gameSettingsClose").focus({preventScroll:true})};
}
wireGameShell();if(typeof wireAdventure==="function")wireAdventure();

applyDesktopLayout(desktopFlow);applyFeedLayout(feedCollapsed);$("feedToggle").onclick=()=>applyFeedLayout(!feedCollapsed,{persist:true});$("layoutToggle").onclick=()=>{applyDesktopLayout(!desktopFlow,{persist:true});if(desktopSplitLayout()){revealMapForMove()}};
animate();loadPendingWorld();
