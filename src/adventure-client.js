// Adventure controls are an optional layer on the existing world canvas.
let adventurePracticeImpact=null,practiceDummyLabel=null,practiceDrillImpact=null,practiceDrillLastPulse=0;
let adventurePanelOpen=false,adventureSelected=null,adventureRenderedTarget=null,adventurePending=null,adventureEffect=null,adventureMealEffect=null,adventureHostileEffect=null,adventurePanelContext=null,adventurePulseInFlight=false,adventureQueuedStrike=null,adventureStrideAttack=null,adventureStrideCommit=false;
const ADVENTURE_SWING_MS=420;
const ADVENTURE_TAP_BUFFER_MS=300;
let adventureKeyboardHeld=new Map(),adventureKeyboardTap=null,adventureShiftIntent=null,adventureQuickDodge=null;
let adventureFreeSwing=null,adventureHeldAttack=null,adventureMobileBias=0,adventureDodgeEffect=null,adventurePotionEffect=null;
const adventureMapLabels=new Map(),adventureZoneLabels=new Map();let starCampLabel=null;const islandChartMapLabels=new Map();let islandChartMapWorld=null,islandChartMapView=null;
const ruinsSurveyLabels=new Map();let ruinsSurveyMapWorld=null,ruinsSurveyMapView=null,ruinsSurveyMapTrial=null;
let adventureMapWorld=null,adventureMapView=null,adventureMoveReceipt=null,adventureContactFrame=null;
const adventureMotion=new Map();
let adventureWarningClock=null,adventureFastPulseStamp=null,adventurePrimaryRefresh=null;
// Estimate display time from the server sample when this exact world arrived.
// Never use a potentially skewed local wall clock for an enemy telegraph.
function adventureClockSample(j,receivedAt,epoch,mode){
 return j?.world&&Number.isSafeInteger(j.serverNow)&&j.serverNow>=0&&Number.isFinite(receivedAt)&&receivedAt>=0?{world:j.world,serverNow:j.serverNow,receivedAt,epoch,mode}:null;
}
function adventureClockEstimate(sample,world,now,epoch,mode){
 if(!sample||sample.world!==world||sample.epoch!==epoch||sample.mode!==mode||!Number.isFinite(now)||now<sample.receivedAt||now-sample.receivedAt>30000)return null;
 return sample.serverNow+now-sample.receivedAt;
}
function captureAdventureClock(j){adventureWarningClock=adventureClockSample(j,performance.now(),worldEpoch,worldMode)}
function adventureWarningNow(){return adventureClockEstimate(adventureWarningClock,W,performance.now(),worldEpoch,worldMode)}
// Keep client eligibility and pulse scheduling on the same recent server
// clock as the warning. No timestamp is ever sent as an attack authority.
function adventureControlNow(){return adventureWarningNow()??Date.now()}
function adventureContextCurrent(c){return !!c&&c.epoch===worldEpoch&&c.mode===worldMode}
function adventureUILocked({allowPulse=false,allowStride=false}={}){
 const moving=playerTraveling()||heldKeys.size>0||!!keyPosition,stride=allowStride&&(heldKeys.size>0||!!keyPosition||!!adventureStrideAttack);
 return !W||document.hidden||!gameShellActive()||mapView!=="follow"||!!gameDrawer||(busy&&!(allowPulse&&adventurePulseInFlight)&&!(allowStride&&stride&&keyboardSending))||!!adventurePending||(!stride&&(adventureStrideCommit?(playerTraveling()||!!keyPosition):moving))||$("quickDialog").open||$("newDialog").open||!!gameFarmContext||!!gameFishContext||!!gameCookContext;
}
function adventureTargetModel(w,v,selectedId){
 if(!v||!w?.player)return null;
 const selected=selectedId&&v.monsters.find(m=>m.id===selectedId);
 if(selected)return selected;
 const threat=v.wildThreat&&v.monsters.find(m=>m.id===v.wildThreat.id&&m.available);if(threat)return threat;
 const dist=m=>Math.abs(w.player.x-m.x)+Math.abs(w.player.y-m.y),active=m=>m.behavior==="engaged"||m.behavior==="pursuing";
 const nearby=v.monsters.filter(m=>m.alive&&m.behavior!=="returning"&&dist(m)<=3).sort((a,b)=>Number(b.near)-Number(a.near)||Number(active(b))-Number(active(a))||Number(b.available)-Number(a.available)||Number(b.alive)-Number(a.alive)||dist(a)-dist(b)||a.id.localeCompare(b.id))[0];
 return nearby||(v.zone?adventureLockCandidates(w,v)[0]?.m:null)||null;
}
function adventureLockCandidates(w,v){
 if(!w?.player||!v)return [];
 const dist=m=>Math.abs(w.player.x-m.x)+Math.abs(w.player.y-m.y);
 return v.monsters.filter(m=>m.available&&m.alive&&m.behavior!=="returning"&&(m.zone===v.zone?.id||dist(m)<=5)).map(m=>({m,path:mapLegalRadiusRoute(w.player,m,1)})).filter(c=>c.path!==null).sort((a,b)=>Number(b.m.id===v.wildThreat?.id)-Number(a.m.id===v.wildThreat?.id)||a.path.length-b.path.length||a.m.id.localeCompare(b.m.id));
}
function adventureCycleChoice(w,v,selectedId){
 const choices=adventureLockCandidates(w,v);if(!choices.length)return null;
 // During a real two-foe rotation, T focuses the incoming foe first,
 // then toggles this pair even if their attack order swaps. Other enemies
 // remain explicitly selectable on the map; X/free swings are unchanged.
 const current=v.wildThreat&&choices.find(c=>c.m.id===v.wildThreat.id),rival=v.groupView?.next&&choices.find(c=>c.m.id===v.groupView.next.id);
 if(current&&rival&&current.m.id!==rival.m.id)return selectedId===current.m.id?rival.m:current.m;
 const index=choices.findIndex(c=>c.m.id===selectedId);
 return choices[(index+1)%choices.length].m;
}
function cycleAdventureTarget(){
 if(adventureUILocked({allowPulse:true,allowStride:true})||adventurePanelOpen||adventureStrideAttack)return false;
 const v=adventureView(W,adventureControlNow()),m=adventureCycleChoice(W,v,adventureSelected);
 if(!m)return false;adventureSelected=m.id;canvas.focus({preventScroll:true});updateAdventureHUD();return true;
}
// Explicit continuation after a defeated or returning mob. Select only
// a currently reachable, level-eligible live target in the actual same zone.
function adventureNextTarget(w,v,from){
 if(!w?.player||!v||!from||v.zone?.id!==from.zone||from.alive&&from.behavior!=="returning")return null;
 const choices=v.monsters.filter(m=>m.id!==from.id&&m.zone===from.zone&&m.alive&&m.available&&m.behavior!=="returning").map(m=>({m,path:mapLegalRadiusRoute(w.player,m,1)})).filter(c=>c.path!==null);
 choices.sort((a,b)=>a.path.length-b.path.length||a.m.id.localeCompare(b.m.id));
 const first=choices[0];return first?{id:first.m.id,name:first.m.name,distance:first.path.length}:null;
}
async function runAdventureNext(c,fromId,targetId){
 if(!adventureContextCurrent(c)||adventureUILocked()||adventurePanelOpen||$("gameCombatHUD").hidden)return false;
 const v=adventureView(W,adventureControlNow()),from=adventureTargetModel(W,v,adventureSelected),next=adventureNextTarget(W,v,from);
 if(from?.id!==fromId||!next||next.id!==targetId)return false;
 // The existing travel path performs the latest authoritative move. It
 // never strikes or consumes a combat resource; arrival is a separate choice.
 return adventureTravel(c,next.id);
}
// Rest guidance chooses a real shortest legal route to a healing radius.
function adventureRestTarget(w,v){return adventureSafeRestTarget(w,v)}
function adventureCampPath(w){
 return w?.player?mapLegalRadiusRoute(w.player,STAR_ISLAND_CAMP,STAR_ISLAND_CAMP.radius):null;
}
async function travelStarCamp(c={epoch:worldEpoch,mode:worldMode}){
 if(!adventureContextCurrent(c)||adventureUILocked())return false;
 const path=adventureCampPath(W);if(!path)return false;
 adventureSelected=null;closeAdventurePanel({focus:true});
 if(!path.length)return openAdventurePanel({camp:true});
 const {x,y}=path.at(-1);return act("move",{x,y});
}
function adventureCampRows(w,rows){
 if(!w?.player||!adventureNear(w.player,STAR_ISLAND_CAMP,STAR_ISLAND_CAMP.radius))return rows;
 const c=adventureView(w).campView;if(!c?.near)return rows;
 const row={kind:"service",id:"star-camp",name:"星潮营地",icon:"⛺",distance:mapRoute(w.player,c).length,status:c.repaired?c.canRest?"可免费休整":"已修复":c.canRepair?"可修复 · 2晶12币":"查看营地条件",entry:"adventure:camp"};
 return rows[0]?.priority===0?[rows[0],row,...rows.slice(1)]:[row,...rows];
}
function adventureRestRows(w,rows){
 if(!w?.player)return rows;
 const places=["plaza","cafe"].filter(id=>adventureNear(w.player,MAP_CONFIG.places[id],3));
 const nearbyCamp=typeof STAR_ISLAND_CAMP!=="undefined"&&adventureNear(w.player,STAR_ISLAND_CAMP,STAR_ISLAND_CAMP.radius);if(!places.length&&!nearbyCamp)return rows;
 const v=adventureView(w);if(v.hp>=v.maxHP||v.engaged.length)return rows;
 if(!places.length&&!v.campView?.canRest)return rows;const id=places[0]||STAR_ISLAND_CAMP.id,place=places.length?MAP_CONFIG.places[id]:STAR_ISLAND_CAMP,row={kind:"service",id:"adventure-rest-"+id,name:"安全休整",icon:"♥",distance:mapRoute(w.player,place).length,status:"免费恢复 "+(v.maxHP-v.hp)+" HP",entry:"adventure:rest"};
 // Preserve immediate harvest, collection or sale actions.
 return rows[0]?.priority===0?[rows[0],row,...rows.slice(1)]:[row,...rows];
}
async function runNearbyAdventureRest(){
 if(adventurePanelOpen||adventureUILocked()||!adventureRestRows(W,[]).length)return false;
 return runAdventureAction({epoch:worldEpoch,mode:worldMode},"rest");
}
function adventureMealRows(w,rows){
 if(!w?.player||!adventureZoneAt(w.player)||!Object.keys(ADVENTURE_MEAL_HP).some(id=>w.player.inventory?.[id]>0))return rows;
 const meal=adventureView(w).meals.preferred;if(!meal)return rows;
 const row={kind:"service",id:"adventure-meal-"+meal.id,name:"食用"+meal.name,icon:meal.icon,distance:0,status:"背包 "+meal.held+" · 恢复 "+meal.gain+" HP",entry:"adventure:meal:"+meal.id};
 return rows[0]?.priority===0?[rows[0],row,...rows.slice(1)]:[row,...rows];
}
async function runNearbyAdventureMeal(item){
 if(adventurePanelOpen||adventureUILocked()||!adventureMealRows(W,[]).some(r=>r.entry==="adventure:meal:"+item))return false;
 return runAdventureAction({epoch:worldEpoch,mode:worldMode},"eatMeal",item);
}
// Only while explicitly tracking adventure does the existing local shop chip
// become a one-serving purchase; other journeys retain the ordinary shop.
function adventureBreadRows(w,rows,tracking=false){
 if(!tracking||!rows.some(r=>r.entry==="bread"))return rows;
 const shop=breadShopView(w);if(!shop?.canBuy)return rows;
 return rows.map(r=>r.entry==="bread"?{...r,name:"购买1份蜜果面包",status:shop.price+"星币 · 背包 "+shop.held+"/"+shop.max+" · 野外+"+shop.heal+" HP",entry:"adventure:buy-bread"}:r);
}
async function runAdventureBreadPurchase(c,{nearby=false}={}){
 if(!adventureContextCurrent(c)||adventureUILocked()||!breadShopView(W)?.canBuy)return false;
 if(nearby?(adventurePanelOpen||trackedQuest!=="adventure"):(!adventurePanelOpen||adventurePanelContext!==c))return false;
 const pending={...c};adventurePending=pending;updateAdventureHUD();
 try{return await act("economy",{operation:"buy",item:"honeyBread",quantity:1})}
 finally{if(adventurePending===pending)adventurePending=null;updateAdventureHUD()}
}
async function runNearbyAdventureBread(){return runAdventureBreadPurchase({epoch:worldEpoch,mode:worldMode},{nearby:true})}
function adventureProgress(value,max,cls="",label="进度"){
 const p=Math.max(0,Math.min(100,max>0?100*value/max:100));
 return '<div class="adventure-progress '+cls+'" role="progressbar" aria-label="'+esc(label)+'" aria-valuemin="0" aria-valuemax="'+max+'" aria-valuenow="'+value+'"><i style="width:'+p.toFixed(1)+'%"></i></div>';
}
function closeAdventurePanel({focus=false}={}){
 adventurePanelOpen=false;adventurePanelContext=null;const host=$("gameAdventurePanel");if(host){host.hidden=true;$("adventurePanelBody").renderedHTML=null;$("adventurePanelBody").replaceChildren()}
 document.body.classList.remove("game-adventure-open");$("adventureOpen")?.setAttribute("aria-expanded","false");
 if(focus&&gameShellActive())canvas.focus({preventScroll:true});
}
function resetAdventureUI(){
 closeAdventurePanel();cancelAdventureKeyboard();adventureWarningClock=null;adventureFastPulseStamp=null;adventureSelected=null;adventureRenderedTarget=null;adventurePending=null;adventureEffect=null;adventurePracticeImpact=null;practiceDrillImpact=null;practiceDrillLastPulse=0;adventureMealEffect=null;adventureHostileEffect=null;adventurePulseInFlight=false;adventureQueuedStrike=null;adventureStrideAttack=null;adventureStrideCommit=false;adventureMapWorld=null;adventureMapView=null;adventureMoveReceipt=null;adventureContactFrame=null;adventureFreeSwing=null;adventureHeldAttack=null;adventureMobileBias=0;adventureDodgeEffect=null;adventurePotionEffect=null;expeditionCueWorld=null;expeditionCueView=null;adventureMiniWorld=null;adventureMiniData=null;adventureMotion.clear();
 const miniSummary=$("miniAdventureSummary"),mini=$("miniMap");if(miniSummary)miniSummary.textContent="正在同步";if(mini)mini.setAttribute("aria-label","实时全镇小地图，点击或聚焦后按方向键只移动视野");
 const hud=$("gameCombatHUD");if(hud){hud.hidden=true;$("combatBody").renderedHTML=null;$("combatBody").replaceChildren()}const controls=$("gameCombatControls");if(controls){controls.hidden=true;controls.replaceChildren()}if($("gamePlayerHUD"))$("gamePlayerHUD").hidden=true;
 document.body.classList.remove("game-combat-active","game-dodge-active");clearAdventureMapLabels();
}
// Only expose a local equipment service after actual legal arrival.
function adventureWorkshopRows(w,rows){
 const place=MAP_CONFIG.places.workshop;
 if(!w?.player||!adventureNear(w.player,place,3))return rows;
 const v=adventureView(w),ready=v.gearChoices.filter(g=>g.canAcquire),forge=ready.filter(g=>g.materials.length).length,variants=ready.filter(g=>g.variantFrom).length;
 const sample=workshopMaterialView(w,v),distance=mapRoute(w.player,place).length;
 const moon=adventureMirrorWorkshopChoice(v),status=moon?.owned&&moon.canEquip?"可装备 "+moon.name:moon?.canAcquire?"可打造 "+moon.name:variants?"可解锁 "+variants+" 种装备":forge?"可打造 "+forge+" 件":ready.length?"可购买 "+ready.length+" 件":"查看装备与恢复药";
 return [{kind:"service",id:"workshop-adventure",name:"装备工坊",icon:"⚔",distance,status,entry:"adventure:workshop"},{kind:"service",id:"workshop-samples",name:"工坊试片",icon:"🔧",distance,status:sample.complete+"/"+sample.total+(sample.pending?" · 待制作":sample.entries.some(e=>e.canDeposit)?" · 可交付":""),entry:"adventure:samples"},...rows];
}
// Actual on-map readings are explicit local actions (F or click), not
// remotely completed quest-list entries. Merely reaching a tablet is free.
function ruinsSurveyNext(w,adventure=null){
 const v=ruinsSurveyView(w);if(!v||v.status==="blocked")return null;
 const pathTo=point=>mapLegalRadiusRoute(w.player,point,1);
 if(v.status==="complete"){
  const a=adventure||adventureView(w),trial=a?.echoTrial;
  if(["available","paused"].includes(trial?.status)&&!trial.near){const path=pathTo(v.console);return path?{id:"console",name:v.console.name,path,monster:false}:null;}
  if(trial?.status==="active"){const m=a.monsters.find(m=>m.id==="ruinSentinel"&&m.available);const path=m&&pathTo(m);return path?{id:m.id,name:"回响试炼守卫",path,monster:true}:null;}
  return null;
 }
 if(v.status==="locked"){
  const a=adventure||adventureView(w),m=a?.monsters.find(m=>m.id==="ruinSentinel"&&m.available&&m.alive&&m.behavior!=="returning"),path=m&&pathTo(m);
  return path?{id:m.id,name:m.name,path,monster:true}:null;
 }
 const choices=v.status==="ready"?[{...v.console,id:"console"}]:v.sites.filter(s=>!s.read);
 return choices.map(s=>({id:s.id,name:s.name,path:pathTo(s),monster:false})).filter(s=>s.path!==null).sort((a,b)=>a.path.length-b.path.length||a.id.localeCompare(b.id))[0]||null;
}
function ruinsSurveyGuideHTML(w,a,locked){
 const v=ruinsSurveyView(w);if(!v)return "";
 const next=ruinsSurveyNext(w,a),detail=v.status==="locked"?"先亲自击败 Lv.8 回响守卫解锁。":v.status==="blocked"?"个人勘测凭证需要核验。":v.status==="complete"?"✓ 回响石台已点亮 · 18星币已领取。":v.status==="ready"?"三枚纹路齐全，回到回响石台按 F 点亮。":"按 F 或点击碑名，实地记录风、月、星三枚纹路。";
 const action=next?'<button type="button" data-adventure-travel="ruins-guide:'+esc(next.id)+'" '+(locked?"disabled":"")+'>'+esc(next.path.length?"前往"+next.name+" · "+next.path.length+"格":"返回现场 · "+next.name)+'</button>':"";
 const t=a?.echoTrial,trialText=v.status!=="complete"||!t?"":t.status==="complete"?"✦ 回响试炼徽记 · 三重封印已解除":t.status==="active"?"回响试炼 "+t.progress+"/3 · 避开真实震荡后返回金色窗口反击。想休息可安全回石台暂歇，保留进度。":t.status==="paused"?"试炼暂歇 · "+t.progress+"/3 已保存；"+(t.waiting?"等待普通守卫恢复。":"回石台继续试炼。") :t.status==="blocked"?"回响试炼凭证待核验":t.waiting?"等守卫完全恢复，再在石台开启可选试炼。":"回响试炼 · 在石台按 F 开启，连破三重封印；仅获个人徽记。";
 return '<section class="adventure-section" aria-label="云廊遗迹勘测"><h3>◇ 遗迹勘测 · '+v.count+'/'+v.total+'</h3><small>'+esc(detail)+'</small>'+(trialText?'<small id="echoTrialGuide">'+esc(trialText)+'</small>':'')+action+'</section>';
}
function lanternStationRows(w,rows){
 if(!LANTERN_STATIONS.some(s=>s.x===w?.player?.x&&s.y===w?.player?.y))return rows;
 const v=lanternStationView(w);
 if(!v?.origin)return rows;
 return [{kind:"service",id:"lantern-station",name:"星灯驿站",icon:"✦",distance:0,status:v.blocked||("实地开放 "+v.unlocked+"/"+v.stations.length+" · 前往驿站菜单"),entry:"adventure:station"},...rows];
}
function lanternStationHTML(w){
 const v=lanternStationView(w),locked=busy||playerTraveling()||heldKeys.size>0||!!keyPosition;
 if(!v)return "";
 const rows=v.stations.map(s=>{
  const steps=mapRoute(w.player,s)?.length??null,detail=s.here?"当前位置":s.unlocked?"已实地点亮":"首次请步行抵达";
  const travel=v.canTravel&&s.unlocked&&!s.here,go=!s.here&&steps!==null;
  return '<div class="adventure-row"><div><b>'+esc((s.unlocked?"✦ ":"◇ ")+s.name)+'</b><small>'+esc(detail+(steps!==null&&!s.here?" · 步行 "+steps+" 格":""))+'</small></div>'+(travel?'<button type="button" data-station-transit="'+esc(s.id)+'" '+(locked?"disabled":"")+'>搭乘星灯驿车</button>':go?'<button type="button" data-station-walk="'+esc(s.id)+'" '+(locked?"disabled":"")+'>步行前往</button>':"")+'</div>';
 }).join("");
 return '<section class="place-card" id="lanternStations" aria-label="星灯驿站"><div class="row"><h3>✦ 星灯驿站</h3><span class="pill">'+v.unlocked+'/'+v.stations.length+'</span></div><p>亲自步行经过每座驿站的实际格子即可点亮。站在已点亮的驿站才能搭车前往其他已点亮的站点。免费搭乘，不计步行里程、探索或战斗证明。</p><p>'+esc(v.blocked||(!v.origin?"先步行前往最近的驿站。":v.canTravel?"请选择目的站。":"需先真正步行经过本站。"))+'</p>'+rows+'</section>';
}
function openLanternStation(){
 if(!W||!lanternStationView(W)?.origin)return false;
 setTab("place");$("lanternStations")?.scrollIntoView({block:"start"});return true;
}
async function runLanternStation(id,transit=false){
 if(!W||tab!=="place"||document.hidden||busy||playerTraveling()||heldKeys.size||keyPosition||adventurePending||$("quickDialog").open||$("newDialog").open||gameFarmContext||gameFishContext||gameCookContext)return false;
 const v=lanternStationView(W),s=v.stations.find(s=>s.id===id);
 if(!s||s.here||transit&&(!v.canTravel||!s.unlocked))return false;
 if(!transit&&mapRoute(W.player,s)===null)return false;
 closeGameDrawer({focus:true});setView("follow");adventureSelected=null;
 return transit?act("adventure",{operation:"stationTransit",origin:v.origin.id,destination:s.id}):act("move",{x:s.x,y:s.y});
}
let lanternStationArtWorld=null,lanternStationArtView=null;
function drawLanternStationMap(g,w){
 if(!w?.player)return;
 if(lanternStationArtWorld!==w){lanternStationArtWorld=w;lanternStationArtView=lanternStationView(w)}
 for(const s of lanternStationArtView.stations){
  const x=s.x*T,y=s.y*T,c=s.unlocked?"#f4d582":"#91a3aa";
  // Low ground markings retain all walkable tiles and actor visibility.
  for(const [a,b,d,e] of [[2,2,5,2],[2,2,2,5],[25,2,5,2],[28,2,2,5],[2,28,5,2],[2,25,2,5],[25,28,5,2],[28,25,2,5]])rect(g,x+a,y+b,d,e,c);
  rect(g,x+13,y+2,6,2,c);rect(g,x+15,y,2,6,c);
 }
}
function ruinsSurveyRows(w,rows){
 if(!w?.player||(!adventureNear(w.player,RUINS_SURVEY_CONSOLE)&&!RUINS_SURVEY_SITES.some(s=>adventureNear(w.player,s))))return rows;
 const v=ruinsSurveyView(w),trial=v.status==="complete"&&adventureView(w).echoTrial,available=v.sites.filter(s=>s.canRead).map(s=>({kind:"service",id:"ruins-"+s.id,name:"勘测"+s.name,icon:"◇",distance:mapRoute(w.player,s).length,status:"遗迹勘测 "+v.count+"/"+v.total,entry:"adventure:ruins:"+s.id}));
 if(v.canClaim)available.push({kind:"service",id:"ruins-console",name:"点亮回响石台",icon:"✧",distance:mapRoute(w.player,v.console).length,status:"三枚纹路已记录 · "+v.console.reward+"星币",entry:"adventure:ruins:console"});
 else if(v.nearConsole&&(v.status==="available"||v.status==="collecting"||v.status==="locked")){
  const next=ruinsSurveyNext(w);if(next?.path.length)available.push({kind:"service",id:"ruins-next",name:"前往"+next.name,icon:"◇",distance:mapRoute(w.player,v.console).length,status:"遗迹勘测 · "+next.path.length+"格 · 只步行",entry:"adventure:ruins-next:"+next.id});
 }
 if(v.nearConsole&&trial?.canStart)available.push({kind:"service",id:"echo-trial-start",name:"开启回响试炼",icon:"✦",distance:mapRoute(w.player,v.console).length,status:"3次真实反击 · 无额外资源",entry:"adventure:ruins:trial-start"});
 else if(v.nearConsole&&trial?.canPause)available.push({kind:"service",id:"echo-trial-pause",name:"暂歇回响试炼",icon:"◇",distance:mapRoute(w.player,v.console).length,status:"保留 "+trial.progress+"/3 · 恢复普通守卫",entry:"adventure:ruins:trial-pause"});
 else if(v.nearConsole&&trial?.canResume)available.push({kind:"service",id:"echo-trial-resume",name:"继续回响试炼",icon:"✦",distance:mapRoute(w.player,v.console).length,status:"已保留 "+trial.progress+"/3",entry:"adventure:ruins:trial-resume"});
 return available.length?[...available,...rows]:rows;
}
async function runNearbyRuinsSurvey(id){
 if(adventurePanelOpen||adventureUILocked())return false;
 const v=ruinsSurveyView(W),site=v?.sites.find(s=>s.id===id),trial=id.startsWith("trial-")?adventureView(W).echoTrial:null;
 if(id==="trial-start"?!trial?.canStart:id==="trial-pause"?!trial?.canPause:id==="trial-resume"?!trial?.canResume:id==="console"?!v?.canClaim:!site?.canRead)return false;
 const pending={epoch:worldEpoch,mode:worldMode};adventurePending=pending;updateAdventureHUD();
 try{return await act("adventure",id==="trial-start"?{operation:"startEchoTrial"}:id==="trial-pause"?{operation:"pauseEchoTrial"}:id==="trial-resume"?{operation:"resumeEchoTrial"}:id==="console"?{operation:"completeRuinsSurvey"}:{operation:"readRuinsTablet",site:id})}
 finally{if(adventurePending===pending)adventurePending=null;updateAdventureHUD()}
}
async function runRuinsSurveyGuide(id,c=null){
 if(adventureUILocked()||c&&(!adventureContextCurrent(c)||!adventurePanelOpen||adventurePanelContext!==c))return false;
 if(!c&&adventurePanelOpen)return false;
 const next=ruinsSurveyNext(W);if(!next||next.id!==id)return false;
 if(c)closeAdventurePanel({focus:true});adventureSelected=next.monster?next.id:null;
 if(!next.path.length){updateAdventureHUD();return true}
 const {x,y}=next.path.at(-1);return act("move",{x,y});
}
async function travelRuinsSurvey(id){
 if(adventureUILocked()||adventurePanelOpen)return false;
 const v=ruinsSurveyView(W),site=id==="console"?v?.console:v?.sites.find(s=>s.id===id);if(!site)return false;
 const path=mapLegalRadiusRoute(W.player,site,1);if(path===null)return false;
 if(!path.length){const t=id==="console"&&v.status==="complete"?adventureView(W).echoTrial:null;return runNearbyRuinsSurvey(t?.canStart?"trial-start":t?.canPause?"trial-pause":t?.canResume?"trial-resume":id);}
 const {x,y}=path.at(-1);adventureSelected=null;return act("move",{x,y});
}
function adventureMarketRows(w,rows){
 const place=MAP_CONFIG.places.market;
 if(!w?.player||!adventureNear(w.player,place,3))return rows;
 const v=adventureView(w),held=v.sellChoices.reduce((n,g)=>n+g.held,0);
 if(!held)return rows;
 const row={kind:"service",id:"market-adventure",name:"战利品收购",icon:"💎",distance:mapRoute(w.player,place).length,status:"持有 "+held+" 份",entry:"adventure:market"};
 // Keep a real existing crop/fish sale as the first F action if available.
 return rows[0]?.entry?.startsWith("sell:")?[rows[0],row,...rows.slice(1)]:[row,...rows];
}
function openAdventurePanel({workshop=false,market=false,sample=false,camp=false,chart=false}={}){
 if(sample&&!workshop)return false;
 if(!W||chart&&(workshop||market||sample||camp||!islandChartView(W).nearLibrary)||camp&&(workshop||market||sample||!adventureView(W,adventureControlNow()).campView?.near)||workshop&&market||workshop&&!adventureView(W,adventureControlNow()).nearWorkshop||market&&!adventureView(W,adventureControlNow()).nearMarket||busy||playerTraveling()||heldKeys.size||keyPosition||$("quickDialog").open||$("newDialog").open||!gameShellActive())return false;
 closeGameFarm();closeGameFish();closeGameCook();closeGameDrawer();
 if(mapView!=="follow")setView("follow");
 adventurePanelOpen=true;adventurePanelContext={epoch:worldEpoch,mode:worldMode,workshop,market,sample,camp,chart,gearFilter:"all",loadoutExpanded:false};updateAdventureHUD();$("gameAdventurePanel").scrollTop=0;$("adventureClose").focus({preventScroll:true});return true;
}
function focusAdventureMonster(id){
 if(!W||!Object.hasOwn(ADVENTURE_MONSTERS,id)||busy||heldKeys.size||keyPosition||playerTraveling()||!gameShellActive()||$("quickDialog").open||$("newDialog").open)return false;
 closeAdventurePanel();closeGameFarm();closeGameFish();closeGameCook();closeGameDrawer();adventureSelected=id;if(mapView!=="follow")setView("follow");canvas.focus({preventScroll:true});updateAdventureHUD();return true;
}
async function runAdventureAction(c,op,id,quantity){
 if(!adventureContextCurrent(c)||adventureUILocked())return false;
 const v=adventureView(W,adventureControlNow());
 if((c.workshop||c.market||c.camp)&&(!adventurePanelOpen||adventurePanelContext!==c||c.workshop&&!v.nearWorkshop||c.market&&!v.nearMarket||c.camp&&(!v.campView?.near||!["repairStarCamp","rest"].includes(op))))return false;
 if(op==="sellLoot"&&(!c.market||!v.sellChoices.some(g=>g.id===id&&g.canSell)))return false;
 if(op==="sellSurplus"&&(!c.market||!v.sellChoices.some(g=>g.id===id&&g.canSellSurplus&&g.surplus===quantity)))return false;
 if(["strike","powerStrike","guardStrike"].includes(op)&&!v.monsters.some(m=>m.id===id&&(op==="powerStrike"?m.powerEligible:op==="guardStrike"?m.guardEligible:m.eligible)))return false;
 if(["buy","forge","unlockVariant","equip"].includes(op)){
  const g=v.gearChoices.find(g=>g.id===id);
  if(!g||(op==="equip"?!g.canEquip:!g.canAcquire||(g.variantFrom?op!=="unlockVariant":op==="unlockVariant"||!!ADVENTURE_GEAR[g.id].materials!==(op==="forge"))))return false;
 }
 if(op==="potion"&&(v.hp>=v.maxHP||v.potions<1)||op==="buyPotion"&&(!v.nearWorkshop||v.potions>=9||W.player.coins<4)||op==="rest"&&(!v.nearRest||v.hp>=v.maxHP))return false;
 if(op==="repairStarCamp"&&!v.campView?.canRepair)return false;
 if(op==="eatMeal"&&!v.meals?.choices.some(m=>m.id===id&&m.canEat))return false;
 if(op==="setStance"&&!v.stanceView?.choices.some(t=>t.id===id&&t.canSelect))return false;
 if(op==="setGroupCombat"&&(!v.groupView?.canChange||!["on","off"].includes(id)||(id==="on")===v.groupView.enabled))return false;
 if(["saveLoadout","applyLoadout"].includes(op)&&!v.loadoutView?.some(l=>l.id===id&&(op==="saveLoadout"?l.canSave:l.canApply)))return false;
 if(!["strike","powerStrike","guardStrike","buy","forge","unlockVariant","equip","potion","buyPotion","rest","sellLoot","sellSurplus","eatMeal","setStance","setGroupCombat","saveLoadout","applyLoadout","repairStarCamp"].includes(op))return false;
 const pending={...c,op};let focusOwned=false;adventurePending=pending;updateAdventureHUD();
 try{const ok=await act("adventure",{operation:op,...(["strike","powerStrike","guardStrike"].includes(op)?{target:id}:["buy","forge","unlockVariant","equip","sellLoot","sellSurplus","eatMeal"].includes(op)?{item:id}:op==="setStance"?{stance:id}:op==="setGroupCombat"?{enabled:id==="on"}:["saveLoadout","applyLoadout"].includes(op)?{loadout:id}:{ }),...(op==="sellSurplus"?{quantity}:{})});if(ok&&["buy","forge","unlockVariant"].includes(op)&&c.gearFilter==="ready"&&adventurePanelContext===c){c.gearFilter="owned";focusOwned=true}return ok}
 finally{if(adventurePending===pending)adventurePending=null;updateAdventureHUD();if(focusOwned&&adventurePanelContext===c&&adventurePanelOpen){const b=[...$("adventurePanelBody").querySelectorAll('[data-adventure-op="equip"]')].find(e=>e.dataset.adventureItem===id&&!e.disabled);b?.scrollIntoView({block:"nearest"});b?.focus({preventScroll:true})}}
}
async function runAdventureExpeditionEquip(c,expedition,item){
 if(!adventureContextCurrent(c)||adventureUILocked())return false;
 const t=(expedition==="ruinsBonus"?adventureRuinsGuide(W):adventureJourneyGuide(W))?.target;
 if(t?.kind!=="adventureEquip"||t.expedition!==expedition||t.id!==item)return false;
 return runAdventureAction(c,"equip",item);
}
async function runAdventureExpeditionMeal(c,expedition,item){
 if(!adventureContextCurrent(c)||adventureUILocked())return false;
 const t=(expedition==="ruinsBonus"?adventureRuinsGuide(W):adventureJourneyGuide(W))?.target;
 if(t?.kind!=="adventureMeal"||t.expedition!==expedition||t.id!==item)return false;
 return runAdventureAction(c,"eatMeal",item);
}
// Reuse real life acquisition guidance. The source may change when a crop
// matures or a different fishing line is cast, so revalidate each click.
function adventureSupplySources(w){
 return recipeIngredientGuide(w,"riverSoup").map(r=>{
  const source=r.sources.find(s=>s.kind==="farm"||s.kind==="fish"),point=source?.kind==="farm"?FARM_PLOTS[source.target]:source?.kind==="fish"?FISHING[source.target]:null;
  const path=source?.travel&&point?mapLegalRadiusRoute(w.player,point,3):null;
  return {id:r.id,held:r.held,source,path,key:source?"meal-source:"+r.id+":"+source.kind+":"+source.target:null};
 });
}
async function runAdventureMealSource(c,key){
 if(!adventureContextCurrent(c)||adventureUILocked())return false;
 const r=adventureSupplySources(W).find(r=>r.key===key&&r.path!==null);if(!r)return false;
 adventureSelected=null;closeAdventurePanel();
 if(!r.path.length)return r.source.kind==="farm"?openGameFarm(r.source.target):openGameFish(r.source.target);
 const {x,y}=r.path.at(-1);return act("move",{x,y});
}
async function adventureTravel(c,key){
 if(!adventureContextCurrent(c)||adventureUILocked())return false;
 if(key==="starCamp")return travelStarCamp(c);
 if(key?.startsWith("ruins-guide:"))return runRuinsSurveyGuide(key.slice("ruins-guide:".length),c);
 if(key==="workshop-samples"||key==="workshop-gear"){if(!c.workshop||!adventurePanelOpen||adventurePanelContext!==c)return false;return openAdventurePanel({workshop:true,sample:key==="workshop-samples"})}
 const v=adventureView(W,adventureControlNow()),monsters=v.monsters,m=monsters.find(m=>m.id===key),z=ADVENTURE_ZONES[key],place=key==="workshop"?MAP_CONFIG.places.workshop:key==="market"?MAP_CONFIG.places.market:key==="plaza"?MAP_CONFIG.places.plaza:null;
 if(key==="practice-circuit"){
  const path=!v.zone&&!v.wildThreat?adventurePracticeApproachPath(W):null;if(!path)return false;
  adventureSelected=null;closeAdventurePanel();if(!path.length){updateAdventureHUD();return true}
  const {x,y}=path.at(-1);return act("move",{x,y});
 }
 if(key==="trainer"){
  const n=W.npcs.find(n=>n.id===ADVENTURE_TRAINING.npc),path=n&&mapLegalRadiusRoute(W.player,n,3);
  if(!path)return false;
  adventureSelected=null;closeAdventurePanel();
  if(!path.length)return openQuickResident(n.id);
  const {x,y}=path.at(-1);return act("move",{x,y});
 }
 if(key?.startsWith("expeditionEquip:")){
  const [,expedition,item]=key.split(":");return runAdventureExpeditionEquip(c,expedition,item);
 }
 if(key?.startsWith("expeditionMeal:")){
  const [,expedition,item]=key.split(":");return runAdventureExpeditionMeal(c,expedition,item);
 }
 if(key?.startsWith("meal-source:"))return runAdventureMealSource(c,key);
 if(key==="meal-bread-buy")return runAdventureBreadPurchase(c);
 if(key==="meal-bakery"){
  const shop=breadShopView(W,true);if(!shop?.path?.length)return false;
  adventureSelected=null;closeAdventurePanel();const {x,y}=shop.path.at(-1);return act("move",{x,y});
 }
 if(key==="meal-cafe"){
  const path=mapLegalRadiusRoute(W.player,MAP_CONFIG.places.cafe,3);if(path===null)return false;
  adventureSelected=null;closeAdventurePanel();
  if(!path.length)return openGameCook("cafe");
  const {x,y}=path.at(-1);return act("move",{x,y});
 }
 if(key?.startsWith("expedition:")){
  const q=v.expeditionView.current,g=adventureJourneyGuide(W),t=g?.target;
  if(!q||key!=="expedition:"+q.id||!t||["adventureEquip","adventureMeal"].includes(t.kind))return false;
  const path=mapLegalRadiusRoute(W.player,t,t.radius||3);if(path===null)return false;
  adventureSelected=t.kind==="adventureMonster"?t.id:null;closeAdventurePanel();
  if(!path.length){if(t.kind==="adventureTrainer")return openQuickResident(t.id);if(t.kind==="adventureWorkshop")return openAdventurePanel({workshop:true});updateAdventureHUD();return true}
  const {x,y}=path.at(-1);return act("move",{x,y});
 }
 if(key?.startsWith("rest:")){
  const rest=adventureRestTarget(W,v);if(!rest||!rest.distance||key!=="rest:"+rest.id)return false;
  adventureSelected=null;closeAdventurePanel();const {x,y}=rest.path.at(-1);return act("move",{x,y});
 }
 if(key==="retreat"){const path=v.retreatPath;if(!path?.length)return false;adventureSelected=null;closeAdventurePanel();const {x,y}=path.at(-1);return act("move",{x,y})}
 const target=m||z&&monsters.find(m=>m.zone===z.id&&m.alive&&m.behavior!=="returning")||z&&monsters.find(m=>m.zone===z.id);
 const path=target?mapLegalRadiusRoute(W.player,target,1):place?mapRoute(W.player,place):null;
 if(!path)return false;
 if(target)adventureSelected=target.id;else adventureSelected=null;
 closeAdventurePanel();if(!path.length){updateAdventureHUD();return true}
 const {x,y}=path.at(-1);return act("move",{x,y});
}
// Scene-local cue follows the actual resident and only this traveler's quest.
let expeditionCueWorld=null,expeditionCueView=null;
function adventureTrainerCue(w,id){
 if(id!==ADVENTURE_TRAINING.npc){
  if(!ADVENTURE_EXPEDITIONS.some(a=>a.npc===id))return null;
  if(w!==expeditionCueWorld){expeditionCueWorld=w;expeditionCueView=adventureExpeditionView(w)}
  const q=expeditionCueView?.current;
  if(q?.npc!==id||!q.trainer||!mapPassable(q.trainer.x,q.trainer.y))return null;
  if(q.status==="available")return {status:q.status,mark:"! 巡护",detail:"⚔ 可接取"+q.title,near:q.canAccept};
  if(q.status==="ready")return {status:q.status,mark:"✓ 交付",detail:"⚔ 可交付"+q.title+"证明",near:q.canClaim};
  return null;
 }
 const v=adventureTrainingView(w);if(!v?.trainer||!mapPassable(v.trainer.x,v.trainer.y))return null;
 if(v.status==="available")return {status:v.status,mark:"! 训练",detail:"⚔ 可接取冒险训练",near:v.canAccept};
 if(v.status==="ready")return {status:v.status,mark:"✓ 交付",detail:"⚔ 可交付训练证明",near:v.canClaim};
 return null;
}
function adventureTrainingDetail(v){
 if(v.status==="available")return "到实际砾石身边接取初次训练。";
 if(v.status==="accepted")return "已接取 · 风铃林外缘击败星苔史莱姆 0/1。";
 if(v.status==="ready")return "已实际击败 1/1 · 回到砾石身边提交认证。";
 return "已完成认证 · "+v.reward+" 星币与砾石好感奖励已领取。";
}
function adventureTrainingPanelHTML(v,locked,story){
 if(!v)return "";
 if(v.status==="complete"&&story?.trained){
  const q=story.current,guide=q?adventureJourneyGuide(W):null,t=guide?.target;
  const label=t?.kind==="adventureTrainer"?q.near?"与"+q.npcName+"交谈":"前往"+q.npcName:t?.kind==="adventureWorkshop"?"前往齿轮工坊":t?.kind==="adventureEquip"?"就地装备"+t.name:t?.kind==="adventureRest"?"前往休整点":t?.kind==="adventureMeal"?"食用"+t.name+" ×1":t?.kind==="adventureMonster"?guide.status==="prepare"?t.label:"前往"+ADVENTURE_ZONES[q.zone].name:"等待真实目标";
  const progress='<div class="adventure-chapters" aria-label="四幕冒险认证">① 初次训练 ✓ · '+(story.complete>=2?"② 暮影巡护 ✓":"② 暮影巡护")+' · '+(story.complete>=3?"③ 潮晶守护 ✓":"③ 潮晶守护")+' · '+(story.complete>=4?"④ 岚石守望 ✓":"④ 岚石守望")+'</div>';
  return '<section class="adventure-section" aria-label="四幕冒险主线"><h3>⚔ 冒险主线 '+story.complete+'/'+story.total+' · '+esc(story.title)+'</h3>'+progress+(q?'<div class="adventure-row"><div><b>第'+q.chapter+'幕 · '+esc(q.title)+'</b><small>'+esc(adventureExpeditionDetail(q))+'</small>'+(guide?.wait?'<small>'+esc(guide.wait.detail)+'</small>':t?.kind==="adventureMeal"?'<small>'+esc(t.detail)+'</small>':'')+'<small>认证奖励 '+q.reward+' 星币 · '+esc(q.npcName)+'</small></div><button type="button" data-adventure-travel="'+(t?.kind==="adventureEquip"?"expeditionEquip:"+q.id+":"+t.id:t?.kind==="adventureMeal"?"expeditionMeal:"+q.id+":"+t.id:"expedition:"+q.id)+'" '+(locked||!t?"disabled":"")+'>'+esc(label)+'</button></div>':'<p class="adventure-help">四幕冒险均已认证，星灯巡护者与岚石守望者的称号已永久记录。</p><button type="button" data-ruins-adventure-track aria-pressed="'+(trackedQuest==="ruinsAdventure")+'" '+(locked?"disabled":"")+'>'+(trackedQuest==="ruinsAdventure"?"结束遗迹探索 · 自由生活":"继续探索云廊遗迹")+'</button><small class="adventure-help">可选 · 不新增认证，随时停止追踪。</small>')+'<button type="button" data-adventure-track aria-pressed="'+(trackedQuest==="adventure")+'" '+(locked?"disabled":"")+'>'+(trackedQuest==="adventure"?"停止追踪主线":"地图追踪主线")+'</button></section>';
 }
 const target=v.status==="accepted"?"grove":"trainer",label=v.status==="accepted"?"前往风铃林外缘":v.near?"与砾石交谈":"前往砾石";
 return '<section class="adventure-section" aria-label="冒险训练任务"><h3>⚔ 冒险主线 0/4</h3><div class="adventure-chapters">① 初次训练 · ② 暮影巡护 🔒 · ③ 潮晶守护 🔒 · ④ 岚石守望 🔒</div><div class="adventure-row"><div><b>⚔ '+esc(v.title)+'</b><small>'+esc(adventureTrainingDetail(v))+'</small></div>'+(v.status!=="complete"?'<button type="button" data-adventure-travel="'+target+'" '+(locked||target==="trainer"&&!v.trainer?"disabled":"")+'>'+esc(label)+'</button>':'<span>✓</span>')+'</div><button type="button" data-adventure-track aria-pressed="'+(trackedQuest==="adventure")+'" '+(locked?"disabled":"")+'>'+(trackedQuest==="adventure"?"停止追踪训练":"地图追踪训练")+'</button></section>';
}
function adventureTacticsSummary(t){return t?"技巧 "+t.progress+"/3 · "+t.steps.map(x=>(x.id==="power"?"K":x.id==="guard"?"L":"H")+(x.done?"✓":"○")).join(" "):"";}
function adventureTacticsDetails(t){return t.status==="complete"?"已获得「"+t.badge+"」徽记。解锁基础近战敌人的精准守势：最后0.45秒按 L，实际接住来击可完全格挡。":t.status==="ready"?"三项技巧已完成，安全回来向砾石认证。":"自由选择野怪，在真实战斗中完成三项技巧。没有额外星币或属性奖励。";}
function adventurePracticeCircuitText(c){return "今日安全练习 "+c.count+"/"+c.total+(c.complete?" · ✓ 四项达成":c.next.locked?" · Lv.2 解锁 "+c.next.key:" · 下一步 "+c.next.key+" "+c.next.name)}
function adventurePracticeCircuitHTML(v,locked){
 const c=v.practice?.circuit;if(!c)return "";const path=!v.zone&&!v.wildThreat?adventurePracticeApproachPath(W):null;
 return '<section class="adventure-section" aria-label="今日安全练习"><h3>🪵 '+esc(adventurePracticeCircuitText(c))+'</h3><ul class="practice-circuit-grid" aria-label="四项练习进度">'+c.steps.map(x=>'<li class="practice-circuit-step" data-practice-key="'+esc(x.key)+'" data-state="'+(x.done?"done":x.locked?"locked":"open")+'" aria-label="'+esc(x.key+" "+x.name+" "+(x.done?"已完成":x.locked?"Lv.2解锁":"未完成")+" "+Math.min(x.count,x.goal)+"/"+x.goal)+'"><span class="practice-circuit-key" aria-hidden="true">'+esc(x.key)+'</span><span class="practice-circuit-label" aria-hidden="true">'+esc(x.name)+'</span><span class="practice-circuit-count" aria-hidden="true">'+esc((x.done?"✓ ":x.locked?"🔒 ":"")+Math.min(x.count,x.goal)+"/"+x.goal)+'</span></li>').join("")+'</ul><small class="adventure-help">游戏日更替后重新计数；仅记录真实练习，不发放经验、星币或战利品。</small><button type="button" data-adventure-travel="practice-circuit" '+(locked||path===null?"disabled":"")+'>'+esc(path===null?"请先安全回镇":path.length?"前往练习木桩 · "+path.length+"格":"返回现场练习")+'</button></section>';
}
function adventureTacticsPanelHTML(t,locked){if(!t)return "";return '<section class="adventure-section" aria-label="实战技巧课"><h3>⚔ '+esc(t.title)+' · '+t.progress+'/3</h3><p>'+esc(adventureTacticsDetails(t))+'</p>'+t.steps.map(x=>'<small>'+esc((x.done?"✓ ":"○ ")+x.key+" · "+x.hint)+'</small>').join("")+(t.status!=="complete"?'<div class="actions"><button data-adventure-travel="trainer" '+(locked?"disabled":"")+'>'+(t.near?"与砾石交谈":"前往砾石")+'</button></div>':"")+'</section>';}
function quickAdventureTacticsMarkup(w,can){const t=adventureTacticsView(w);if(!t)return "";const op=t.status==="available"?"acceptTactics":t.status==="ready"?"claimTactics":null;return '<section class="quick-context-card" aria-label="砾石的实战技巧课"><b>⚔ '+esc(t.title)+' · '+t.progress+'/3</b><p>'+esc(adventureTacticsDetails(t))+'</p>'+t.steps.map(x=>'<p class="tiny">'+esc((x.done?"✓ ":"○ ")+x.key+" · "+x.hint)+'</p>').join("")+(op?'<button type="button" class="primary" data-quick-adventure-training="'+op+'" '+(!can||!(op==="acceptTactics"?t.canAccept:t.canClaim)?"disabled":"")+'>'+(op==="acceptTactics"?"接取实战技巧课":"认证星灯战术学徒")+'</button>':'')+'</section>';}
function quickAdventureTrainingMarkup(w,id,can){
 if(id!==ADVENTURE_TRAINING.npc)return quickAdventureExpeditionMarkup(w,id,can);
 const v=adventureTrainingView(w);if(!v)return "";
 const op=v.status==="available"?"acceptTraining":v.status==="ready"?"claimTraining":null;
 const text=v.status==="available"?"去风铃林外缘练一练：实际击败一只星苔史莱姆，再回来找我。我会给你8星币和训练认证。":adventureTrainingDetail(v);
 return quickAdventureTacticsMarkup(w,can)+'<section class="quick-context-card" aria-label="砾石的初次冒险训练"><b>⚔ '+esc(v.title)+'</b><p>'+esc(text+(v.near?'':' 请沿可通行路线走到砾石3格内。'))+'</p>'+(op?'<button class="primary" type="button" data-quick-adventure-training="'+op+'" '+(!can||!(op==="acceptTraining"?v.canAccept:v.canClaim)?"disabled":"")+'>'+(op==="acceptTraining"?"接取冒险训练":"交付训练证明 · +"+v.reward+" 星币")+'</button>':'')+'</section>';
}
async function runQuickAdventureTraining(s,op){
 if(!quickSessionCurrent(s)||quickSession!==s||s.pending||s.npc!==ADVENTURE_TRAINING.npc||nearbyLocked()||!$("quickDialog").open||!nearbyResidentView(W).some(n=>n.id===s.npc))return false;
 const tactics=["acceptTactics","claimTactics"].includes(op),v=tactics?adventureTacticsView(W):adventureTrainingView(W);
 if(!v||(["acceptTraining","acceptTactics"].includes(op)?!v.canAccept:["claimTraining","claimTactics"].includes(op)?!v.canClaim:true))return false;
 s.pending=true;renderQuickResident();
 try{
  const ok=await act("adventure",{operation:op});
  if($("quickDialog").open&&quickSession===s&&quickSessionCurrent(s))$("quickStatus").textContent=ok?(op==="acceptTactics"?"实战技巧课已接取，自由完成三项技巧。":op==="claimTactics"?"已认证星灯战术学徒。":op==="acceptTraining"?"冒险训练已接取，前往风铃林外缘。":"训练认证已完成，奖励已到账。"):"训练状态已变化，请重新查看。";
  return ok;
 }finally{if(quickSession===s&&quickSessionCurrent(s)){s.pending=false;if($("quickDialog").open)renderQuickResident()}}
}
function quickAdventureExpeditionMarkup(w,id,can){
 if(!ADVENTURE_EXPEDITIONS.some(q=>q.npc===id))return "";
 const s=adventureExpeditionView(w),q=s?.rows.find(q=>q.npc===id);if(!q||q.status==="locked")return "";
 const op=q.status==="available"?"acceptExpedition":q.status==="ready"?"claimExpedition":null;
 return '<section class="quick-context-card" aria-label="'+esc(q.title)+'"><b>⚔ 第'+q.chapter+'幕 · '+esc(q.title)+'</b><p>'+esc(adventureExpeditionDetail(q)+(!q.near?" 请沿合法路线走到"+q.npcName+"3格内。":""))+'</p>'+(op?'<button class="primary" type="button" data-quick-adventure-expedition="'+op+'" data-expedition-id="'+q.id+'" '+(!can||!(op==="acceptExpedition"?q.canAccept:q.canClaim)?"disabled":"")+'>'+(op==="acceptExpedition"?"接取"+esc(q.title):"交付"+esc(q.title)+"证明 · +"+q.reward+" 星币")+'</button>':'')+'</section>';
}
async function runQuickAdventureExpedition(s,op,id){
 if(!quickSessionCurrent(s)||quickSession!==s||s.pending||nearbyLocked()||!$("quickDialog").open||!nearbyResidentView(W).some(n=>n.id===s.npc))return false;
 const q=adventureExpeditionView(W)?.current;
 if(!q||q.id!==id||q.npc!==s.npc||(op==="acceptExpedition"?!q.canAccept:op==="claimExpedition"?!q.canClaim:true))return false;
 s.pending=true;renderQuickResident();
 try{
  const ok=await act("adventure",{operation:op,expedition:id});
  if($("quickDialog").open&&quickSession===s&&quickSessionCurrent(s))$("quickStatus").textContent=ok?(op==="acceptExpedition"?q.title+"已接取，保持规定装备前往野外。":q.title+"认证完成，奖励已到账。"):"委托状态已变化，请重新查看。";
  return ok;
 }finally{if(quickSession===s&&quickSessionCurrent(s)){s.pending=false;if($("quickDialog").open)renderQuickResident()}}
}
function adventureDailyPatrolDetail(q){
 if(q.status==="available")return "前往"+q.npcName+"接取，实际击败"+q.count+"只"+q.monsterName+"；再回来交付。";
 if(q.status==="accepted")return ADVENTURE_ZONES[q.zone].name+" · "+q.monsterName+" "+q.progress+"/"+q.count+"，跨日保留当次进度。";
 if(q.status==="ready")return "已击败 "+q.progress+"/"+q.count+"，返回"+q.npcName+"交付巡护证明。";
 return "今日奖励已领取，明日可再接取。";
}
function adventurePatrolOfferCard(w,o,i,locked){
 const route=w?.player&&o.position?mapLegalRadiusRoute(w.player,o.position,3):null,arrival=route===null?"暂不可达":route.length===0?"已在交谈范围":route.length+" 格步行至交谈范围";
 return '<button type="button" class="patrol-choice" data-patrol-choice="'+esc(o.id)+'" '+(locked?"disabled":"")+'><span class="patrol-choice-main"><strong>'+esc(o.title)+'</strong><span>+'+o.reward+' 星币</span></span><small>Lv.'+o.level+' · '+esc(o.monsterName)+' ×'+o.count+(i===0?' · 今日轮换':'')+'</small><small class="patrol-choice-route">找'+esc(o.npcName)+' · '+esc(arrival)+'</small></button>';
}
function adventureDailyPatrolPanelHTML(q,locked,w=null){
 if(!q)return "";
 const choices=q.status==="available"&&q.options?.length>1?'<small>每日任选一项，接取后锁定至完成。</small>'+q.options.map((o,i)=>adventurePatrolOfferCard(w,o,i,locked)).join(""):"";
 return '<section class="adventure-section" aria-label="每日巡护"><h3>⚔ 每日巡护 · '+(choices?'任选一项':esc(q.title))+'</h3>'+(choices?choices:'<small>'+esc(adventureDailyPatrolDetail(q))+'</small><small>额外奖励 '+q.reward+' 星币 · '+esc(q.npcName)+'好感 +'+q.relation+'</small>')+(q.status!=="complete"?'<button type="button" data-action-daily-patrol-track aria-pressed="'+(trackedQuest==="dailyPatrol")+'" '+(locked?"disabled":"")+'>'+(trackedQuest==="dailyPatrol"?"停止追踪每日巡护":"地图追踪每日巡护")+'</button>':'')+'</section>';
}
function quickAdventureDailyPatrolMarkup(w,id,can){
 if(!ADVENTURE_DAILY_PATROLS.some(q=>q.npc===id))return "";
 const q=adventureDailyPatrolForNPC(w,id);if(!q)return "";
 const op=q.status==="available"?"acceptDailyPatrol":q.status==="ready"?"claimDailyPatrol":null;
 return '<section class="quick-context-card" aria-label="每日巡护"><b>⚔ 每日巡护 · '+esc(q.title)+'</b><p>'+esc(adventureDailyPatrolDetail(q))+'</p>'+(op?'<button type="button" class="primary" data-quick-daily-patrol="'+op+'" data-patrol-id="'+q.id+'" '+(!can||!(op==="acceptDailyPatrol"?q.canAccept:q.canClaim)?"disabled":"")+'>'+(op==="acceptDailyPatrol"?"接取巡护":"交付巡护证明 · +"+q.reward+" 星币")+'</button>':'')+(["accepted","ready"].includes(q.status)?'<button type="button" data-quick-patrol-track="'+q.id+'" '+(!can?"disabled":"")+'>地图追踪每日巡护</button>':'')+(q.status==="accepted"&&q.progress===0?'<button type="button" data-quick-daily-patrol="returnDailyPatrol" data-patrol-id="'+q.id+'" '+(!can||!q.canReturn?"disabled":"")+'>'+(q.returnedToday?"今日已退回过一次":"退回未开战委托 · 不扣资源")+'</button>':'')+'</section>';
}
async function runQuickAdventureDailyPatrol(s,op,id){
 if(!quickSessionCurrent(s)||quickSession!==s||s.pending||nearbyLocked()||!$("quickDialog").open||!nearbyResidentView(W).some(n=>n.id===s.npc))return false;
 const q=adventureDailyPatrolForNPC(W,s.npc);
 if(!q||q.id!==id||q.npc!==s.npc||(op==="acceptDailyPatrol"?!q.canAccept:op==="claimDailyPatrol"?!q.canClaim:op==="returnDailyPatrol"?!q.canReturn:true))return false;
 s.pending=true;renderQuickResident();
 try{
  const ok=await act("adventure",{operation:op,patrol:id});
  if($("quickDialog").open&&quickSession===s&&quickSessionCurrent(s))$("quickStatus").textContent=ok?(op==="acceptDailyPatrol"?q.title+"已接取，可地图追踪。":op==="returnDailyPatrol"?"已退回，可重新选择；今日不可再次退回。":q.title+"已完成，奖励到账。"):"巡护状态已变化，请重新查看。";
  return ok;
 }finally{if(quickSession===s&&quickSessionCurrent(s)){s.pending=false;if($("quickDialog").open)renderQuickResident()}}
}
function runQuickDailyPatrolTrack(s,id){
 if(!quickSessionCurrent(s)||quickSession!==s||s.pending||nearbyLocked()||!$("quickDialog").open)return false;
 const q=adventureDailyPatrolView(W);if(!q||q.id!==id||q.npc!==s.npc||!q.near||!["accepted","ready"].includes(q.status))return false;
 closeQuickResident();adventureSelected=null;trackQuest("dailyPatrol");return true;
}
let dailyPatrolCueWorld=null,dailyPatrolCueView=null;
function adventureDailyPatrolCue(w,id){
 if(!ADVENTURE_DAILY_PATROLS.some(q=>q.npc===id))return null;
 if(w!==dailyPatrolCueWorld){dailyPatrolCueWorld=w;dailyPatrolCueView=adventureDailyPatrolView(w)}
 const q=dailyPatrolCueView?.status==="available"?dailyPatrolCueView.options.find(o=>o.npc===id):dailyPatrolCueView;if(q?.npc!==id||!q.position||!mapPassable(q.position.x,q.position.y))return null;
 if(q.status==="available")return {status:q.status,mark:"! 日巡",detail:"可接取每日巡护",near:q.canAccept};
 if(q.status==="ready")return {status:q.status,mark:"✓ 日巡",detail:"可交付每日巡护",near:q.canClaim};return null;
}
// Read-only comparisons use the authoritative equipped stats. These summaries
// describe an explicit hypothetical change; buying does not equip anything.
function adventureGearComparison(v,g){
 const equipped=ADVENTURE_GEAR[v.gear[g.slot]];
 if(!equipped||equipped.slot!==g.slot)return "";
 const weapon=g.slot==="weapon",label=weapon?"攻击":"防御",before=weapon?v.attack:v.defense,delta=weapon?g.attack-equipped.attack:g.defense-equipped.defense;
 const a=g.attack-equipped.attack,d=g.defense-equipped.defense,both=weapon?g.defense>0||equipped.defense>0:g.attack>0||equipped.attack>0;
 if(both)return g.equipped?"当前攻击 "+v.attack+" · 防御 "+v.defense:"换装攻击 "+v.attack+" → "+(v.attack+a)+" · 防御 "+v.defense+" → "+(v.defense+d);
 return g.equipped?"当前"+label+" "+before:"换装"+label+" "+before+" → "+(before+delta);
}
function adventureCombatForecast(v,m){
 const risk=adventureNormalRisk(v,m);if(!risk)return null;
 const {hits,loss,unsafe}=risk;
 return {...risk,text:"普攻 "+hits+" 击 · 敌人单次 "+loss+" HP"+(unsafe?" · 一击危险":"")};
}
function adventureRewardForecast(w,v,m){
 const r=adventureVictoryReward(v,m,w?.player?.coins);if(!r)return null;
 if(!r.canSettle)return {text:"钱包已满，暂无法结算胜利",blocked:true};
 const capped=r.quantity<m.quantity,loot=ADVENTURE_LOOT[r.loot].name+"×"+r.quantity+(capped?"（容量限制）":"");
 const q=v.expeditionView?.current,proof=q?.status==="accepted"&&q.kind===m.kind&&q.zone===m.zone?(q.equipped&&q.levelReady?" · 巡护证明":" · 装备不符（不计巡护）"):"";
 return {text:"胜利后 +"+r.xp+"经验 · +"+r.coins+"币 · "+loot+(r.levelUp?" · 可升 Lv."+r.level:"")+proof,blocked:false,levelUp:r.levelUp};
}
function adventureBestiaryHTML(v){
 if(!v)return "";
 const rows=v.rows.map(r=>'<div class="adventure-row"><div><b>'+esc((r.unlocked?"✓ ":"○ ")+r.name)+'</b><small>'+esc(ADVENTURE_ZONES[r.zone].name+" · Lv."+r.level+(r.unlocked?" · 第"+(Math.floor(r.proof.at/1440)+1)+"天已证实击败":" · 尚无击败证明"))+'</small>'+(r.unlocked?'<small>'+esc("HP "+r.hp+" · 攻击 "+r.attack+" · 防御 "+r.defense+" · "+r.loot+" ×"+r.quantity)+'</small>':'')+'</div></div>').join("");
 return '<section class="adventure-section" aria-label="野怪图鉴"><h3>野怪图鉴 · '+v.count+'/'+v.total+'</h3><small class="adventure-help">实际击败后永久收录；未保留旧记录不猜测。</small>'+rows+'</section>';
}
// The recipe knows the exact material, the authoritative monsters know
// their current drop, level and position. Never claim the route earns loot.
function adventureCraftSource(w,v,gearId,lootId){
 const g=v?.gearChoices?.find(a=>a.id===gearId),material=g?.materials.find(a=>a.id===lootId);
 if(!w?.player||!g||g.owned||!material||material.held>=material.count)return null;
 const missing=material.count-material.held,all=v.monsters.filter(m=>m.loot===lootId),levels=all.map(m=>m.level);
 if(!all.length)return null;
 const minLevel=Math.min(...levels),base={gearId,lootId,name:material.name,missing};
 const eligible=all.filter(m=>m.level<=v.level);
 if(!eligible.length)return {...base,status:"locked",detail:all[0].name+" · 需 Lv."+minLevel};
 const live=eligible.filter(m=>m.alive&&m.available&&m.behavior!=="returning").map(m=>({m,path:mapLegalRadiusRoute(w.player,m,1)})).filter(a=>a.path!==null);
 live.sort((a,b)=>a.path.length-b.path.length||a.m.id.localeCompare(b.m.id));
 if(!live.length)return {...base,status:"waiting",detail:eligible[0].name+" · 等待复生、归位或道路可达"};
 const {m,path}=live[0];return {...base,status:"ready",id:m.id,distance:path.length,detail:ADVENTURE_ZONES[m.zone].name+" · "+m.name+(path.length?" · "+path.length+"格":" · 相邻")};
}
function adventureCraftSourceHTML(w,v,g,locked){
 if(g.owned)return "";
 return g.materials.map(m=>adventureCraftSource(w,v,g.id,m.id)).filter(Boolean).map(s=>'<div class="adventure-source"><small>'+esc("还差 "+s.missing+" 份"+s.name+" · "+s.detail)+'</small>'+(s.status==="ready"?'<button type="button" data-adventure-source="'+esc(s.gearId)+'" data-adventure-loot="'+esc(s.lootId)+'" data-adventure-target="'+esc(s.id)+'" aria-label="'+esc("为"+g.name+"前往"+s.name+"来源")+'" '+(locked?"disabled":"")+'>前往'+esc(s.name)+'来源</button>':"")+'</div>').join("");
}
async function runAdventureCraftSource(c,gearId,lootId,targetId){
 if(!adventureContextCurrent(c)||adventureUILocked()||!adventurePanelOpen||adventurePanelContext!==c||c.market)return false;
 const v=adventureView(W,adventureControlNow());if(c.workshop&&!v.nearWorkshop)return false;
 const source=adventureCraftSource(W,v,gearId,lootId);
 if(source?.status!=="ready"||source.id!==targetId)return false;
 return adventureTravel(c,source.id);
}
function adventureFieldMealHTML(v,locked){
 const m=v.meals,rows=m.choices.filter(c=>c.held>0).map(c=>'<div class="adventure-row"><div><b>'+esc(c.icon+" "+c.name)+" ×"+c.held+'</b><small>每份最多恢复 '+c.hp+' HP · '+(c.canEat?"本次恢复 "+c.gain+" HP":"仅野区脱战、生命未满可食用")+'</small></div><button type="button" data-adventure-op="eatMeal" data-adventure-item="'+c.id+'" '+(locked||!c.canEat?"disabled":"")+' aria-label="'+esc("食用1份 "+c.name)+'">食用1份</button></div>').join("");
 const bread=breadShopView(W,true),breadButton=bread.canBuy?'<button type="button" data-adventure-travel="meal-bread-buy" '+(locked?"disabled":"")+'>购买1份 · '+bread.price+'星币</button>':bread.path?.length?'<button type="button" data-adventure-travel="meal-bakery" '+(locked?"disabled":"")+'>前往面包坊 · '+bread.path.length+'格</button>':"";
 const quickBread='<div class="adventure-row"><div><b>🍞 蜜果面包 · '+bread.heal+' HP</b><small>快速补给 · 背包 '+bread.held+'/'+bread.max+' · '+esc(bread.status)+'</small></div>'+breadButton+'</div>';
 const sources=adventureSupplySources(W),requirements=Object.keys(RECIPES.riverSoup.inputs).map(id=>ITEMS[id].name+" "+collectionCount(W.player.inventory?.[id])+"/1").join(" · ");
 const plan=sources.map(r=>'<div class="adventure-row"><div><b>'+esc(ITEMS[r.id].name)+'</b><small>'+esc(r.source?.status||"暂无直接来源")+'</small></div>'+(r.path!==null?'<button type="button" data-adventure-travel="'+esc(r.key)+'" '+(locked?"disabled":"")+'>'+esc((r.path.length?"前往":"打开")+r.source.label+(r.path.length?" · "+r.path.length+"格":""))+'</button>':"")+'</div>').join("");
 return '<section class="adventure-section" aria-label="野外旅行餐"><h3>🍲 野外旅行餐 · '+m.held+'份</h3><p class="adventure-help">种植、钓鱼与料理提供实际背包补给。在野区脱战后明确食用1份，或保留给居民；交战时仍使用恢复药，回镇仍可免费休整。</p>'+ (rows||'<p class="adventure-help">尚未携带旅行餐</p>')+quickBread+'<p class="adventure-help"><b>暖湾鱼汤 · 16 HP</b><br>'+esc(requirements)+'</p>'+plan+'<button type="button" data-adventure-travel="meal-cafe" '+(locked?"disabled":"")+'>前往咖啡馆准备旅行餐</button></section>';
}
// The shelf occupies only the existing blocked workshop façade. A stocked
// slot is visibly different from a genuinely completed specimen.
function workshopMaterialShelfModel(w){
 const r=workshopMaterialRecords(w),slots=Object.keys(WORKSHOP_MATERIAL_SAMPLES).map(item=>{const x=r.rows.find(q=>q.item===item);return {item,phase:x?.completedId?"complete":x?"waiting":"empty"}});
 return {slots,complete:slots.filter(s=>s.phase==="complete").length,pending:slots.some(s=>s.phase==="waiting"),invalid:r.invalid};
}
function workshopMaterialShelfRects(model){
 const out=[],add=(x,y,w,h,color,kind="shelf")=>out.push({x,y,w,h,color,kind});
 if(!model||!Array.isArray(model.slots))return out;
 add(0,0,54,26,"#33454b");add(2,2,50,22,"#9b805b");add(3,3,48,20,"#414d4b");add(3,22,48,2,"#e0ba83");
 const colors={mossGel:"#80d4a6",wing:"#d7b8ec",shard:"#8ce1e7",windCore:"#e9ce7a",mirrorPearl:"#e9f9ef",starOre:"#ffe1a0"};
 const slots=Math.min(5,model.slots.length),step=slots>4?9:11;for(let i=0;i<slots;i++){
  const q=model.slots[i],x=5+i*step;add(x,5,step-1,15,"#25383b","slot");
  if(q?.phase==="complete"&&Object.hasOwn(colors,q.item)){add(x+1,8,step-3,8,colors[q.item],"sample");add(x+3,9,2,3,"#f8f0c5","sample");add(x+1,17,step-3,1,"#bad0b4","sample")}
  else if(q?.phase==="waiting"){add(x+1,12,step-3,7,"#b98f58","pending");add(x+2,12,step-5,2,"#f5d597","pending")}
 }
 return out;
}
let workshopSampleWorld=null,workshopSampleArt=[],workshopSampleModel=null;
function currentWorkshopSampleModel(w){
 if(workshopSampleWorld!==w||!workshopSampleModel){workshopSampleWorld=w;workshopSampleModel=workshopMaterialShelfModel(w);workshopSampleArt=workshopMaterialShelfRects(workshopSampleModel)}return workshopSampleModel;
}
function drawWorkshopMaterialShelf(){
 if(!W)return;currentWorkshopSampleModel(W);const b=MAP_CONFIG.buildings.find(b=>b[7]==="workshop");if(!b)return;
 const x=(b[0]+b[2]-2)*T+3,y=(b[1]+b[3]-1)*T+2;for(const r of workshopSampleArt)rect(ctx,x+r.x,y+r.y,r.w,r.h,r.color);
}
function workshopMaterialSource(w,v,item){
 const state=workshopMaterialView(w,v),e=state.entries.find(q=>q.item===item);
 if(!w?.player||!e||e.status!=="available"||state.pending||state.invalid||e.surplus>0)return null;
 const all=v.monsters.filter(m=>m.loot===item),eligible=all.filter(m=>m.level<=v.level),missing=e.reserve+1-e.held;
 if(!all.length||missing<=0)return null;
 if(!eligible.length)return {item,missing,status:"locked",detail:all[0].name+" · 需 Lv."+Math.min(...all.map(m=>m.level))};
 const live=eligible.filter(m=>m.alive&&m.available&&m.behavior!=="returning").map(m=>({m,path:mapLegalRadiusRoute(w.player,m,1)})).filter(a=>a.path!==null).sort((a,b)=>a.path.length-b.path.length||a.m.id.localeCompare(b.m.id));
 if(!live.length)return {item,missing,status:"waiting",detail:eligible[0].name+" · 等待可挑战目标"};
 const {m,path}=live[0];return {item,missing,id:m.id,status:"ready",detail:ADVENTURE_ZONES[m.zone].name+" · "+m.name+(path.length?" · "+path.length+"格":" · 相邻")};
}
function workshopMaterialSourceHTML(w,v,item,locked){
 const source=workshopMaterialSource(w,v,item);return !source?"":'<small>'+esc("取得安全余量还需 "+source.missing+" 份 · "+source.detail)+'</small>'+(source.status==="ready"?'<button type="button" data-workshop-source="'+esc(item)+'" data-workshop-target="'+esc(source.id)+'" '+(locked?"disabled":"")+'>前往材料来源</button>':'');
}
async function runWorkshopMaterialSource(c,item,target){
 if(!adventureContextCurrent(c)||!c.workshop||!c.sample||!adventurePanelOpen||adventurePanelContext!==c||adventureUILocked())return false;
 const v=adventureView(W,adventureControlNow()),source=v.nearWorkshop&&workshopMaterialSource(W,v,item);
 if(source?.status!=="ready"||source.id!==target)return false;
 return adventureTravel(c,target);
}
function workshopMaterialHTML(w,v,locked){
 const m=workshopMaterialView(w,v),priority=e=>e.status==="waiting"?0:e.canDeposit?1:e.status==="complete"&&e.contributed?2:e.status==="available"?3:4;
 // Prioritize the one real pending sample, then ready surplus before missing materials.
 const ordered=[...m.entries].sort((a,b)=>priority(a)-priority(b)||(a.canDeposit&&b.canDeposit?b.reward-a.reward:0));
 const entries=ordered.map(e=>{
  const message=e.status==="complete"?"✓ 已完成真实试片":e.status==="waiting"?(m.nextWorkDay?"已交付 · 今日完整工坊工作已完成；需等待下个游戏日的完整工作":"已交付，等待砾石完成下一次完整1小时实际工作"):e.status==="blocked"?"记录异常，暂停交付":m.pending?"等待材料架空出后可交付":e.surplus<1?"需要实际多余材料（打造预留 "+e.reserve+" 份）":"可交付1份 · +"+e.reward+"星币";
  return '<div class="adventure-row" data-workshop-sample="'+esc(e.item)+'" data-sample-status="'+esc(e.status)+'"><div><b>'+esc(e.name)+'</b><small>'+esc(e.material+" ×1 · 持有 "+e.held+" · 安全余量 "+e.surplus)+'</small><small>'+esc(message+(e.contributed?" · 你的贡献":""))+'</small>'+(e.wordOfMouth?.length>1?'<small data-workshop-news="'+esc(e.item)+'">'+esc("口耳相传："+e.wordOfMouth.join(" → "))+'</small>':"")+workshopMaterialSourceHTML(w,v,e.item,locked)+'</div>'+(e.status==="available"&&!m.pending?'<button type="button" data-workshop-material="'+esc(e.item)+'" '+(locked||!e.canDeposit?"disabled":"")+' aria-label="'+esc("交付 "+e.material+" 一份，获得 "+e.reward+" 星币")+'">交付1份 · +'+e.reward+'币</button>':'')+'</div>';
 }).join("");
 return '<section class="adventure-section" aria-label="工坊材料试片"><h3>🔧 工坊试片 · '+m.complete+'/'+m.total+'</h3><p class="adventure-help">以野外掉落支持砾石研究。每种只收购一次，材料架同时只容纳一份；实际制作后才陈列试片。收购只使用超出全部未打造装备需求的余量。</p>'+entries+'</section>';
}
async function runWorkshopMaterial(c,item){
 if(!adventureContextCurrent(c)||!c.workshop||!c.sample||!adventurePanelOpen||adventurePanelContext!==c||adventureUILocked())return false;
 const e=workshopMaterialView(W).entries.find(e=>e.item===item);if(!e?.canDeposit)return false;
 const pending={...c,op:"workshopMaterial"};adventurePending=pending;updateAdventureHUD();
 try{return await act("workshopMaterial",{operation:"deposit",item,quantity:1})}finally{if(adventurePending===pending)adventurePending=null;updateAdventureHUD()}
}
function adventureGroupHTML(v,locked){
 const q=v.groupView;if(!q?.unlocked)return "";
 return '<section class="adventure-section" aria-label="巡护战斗模式"><h3>⚔ 巡护模式 · '+(q.enabled?"多怪轮攻":"单怪巡护")+'</h3><small>可选难度：史莱姆、蝙蝠、潮晶蟹会轮流接近并攻击。每次仍有完整预警；单次伤害与掉落不变。</small>'+(v.nearWorkshop?'<button type="button" data-adventure-op="setGroupCombat" data-adventure-item="'+(q.enabled?"off":"on")+'" '+(!q.canChange||locked?"disabled":"")+'>'+(q.enabled?"恢复单怪巡护":"启用多怪轮攻")+'</button>':'<small>在齿轮工坊安全切换。</small>')+'</section>';
}
function adventureStanceHTML(v,locked){
 const q=v.stanceView;if(!q)return "";
 const heading='<section class="adventure-section" aria-label="战斗流派"><h3>⚔ 战斗流派 · '+esc(q.name)+'</h3><small>'+esc(q.detail)+'</small>';
 if(!q.unlocked||!v.nearWorkshop)return heading+(q.unlocked&&!v.nearWorkshop?'<button type="button" data-adventure-travel="workshop" '+(locked?"disabled":"")+'>前往齿轮工坊调整</button>':"")+'</section>'+adventureGroupHTML(v,locked);
 const delta=n=>n>0?"+"+n:String(n);
 const rows=q.choices.map(t=>'<div class="adventure-row"><div><b>'+esc(t.icon+" "+t.name+(t.active?" · ✓":""))+'</b><small>'+esc(t.detail)+'</small><small>'+esc("攻击 "+t.attack+" ("+delta(t.attackDelta)+") · 防御 "+t.defense+" ("+delta(t.defenseDelta)+")")+'</small></div><button type="button" data-adventure-op="setStance" data-adventure-item="'+esc(t.id)+'" '+(!t.canSelect||locked?"disabled":"")+'>'+ (t.active?"使用中":"切换")+'</button></div>').join("");
 return heading+rows+'</section>'+adventureGroupHTML(v,locked);
}
const ADVENTURE_GEAR_FILTERS=Object.freeze({all:"全部",owned:"已拥有",ready:"工坊可获取"});
function adventureGearList(v,filter="all"){
 const key=Object.hasOwn(ADVENTURE_GEAR_FILTERS,filter)?filter:"all",all=v.gearChoices,owned=all.filter(g=>g.owned),ready=all.filter(g=>g.canAcquire);
 return {key,counts:{all:all.length,owned:owned.length,ready:ready.length},rows:key==="owned"?[...owned].sort((a,b)=>Number(b.equipped)-Number(a.equipped)):key==="ready"?ready:all};
}
function adventureGearQuick(v){return '<div class="adventure-gear-quick"><div><b>'+esc(ADVENTURE_GEAR[v.gear.weapon].name+" · "+ADVENTURE_GEAR[v.gear.armor].name)+'</b><small>当前攻击 '+v.attack+' · 防御 '+v.defense+'</small></div><button type="button" data-adventure-gear-jump>查看装备</button></div>'}
function adventureLoadoutHTML(v,locked,expanded){
 const rows=v.loadoutView||[],saved=rows.filter(q=>q.gear).length;
 return '<section class="adventure-section" aria-label="装备方案"><button type="button" data-adventure-loadouts aria-expanded="'+String(!!expanded)+'">⚔ 装备方案 '+saved+'/2 · '+(expanded?"收起":"展开")+'</button>'+(expanded?'<small class="adventure-help">在小镇安全位置保存当前武器与护甲，或一次明确切换两件装备。不改变流派、生命、战意或材料。</small>'+rows.map(q=>'<div class="adventure-row"><div><b>方案 '+q.id+(q.active?" · 当前":"")+'</b><small>'+esc(q.gear?ADVENTURE_GEAR[q.gear.weapon].name+" · "+ADVENTURE_GEAR[q.gear.armor].name:"尚未保存")+'</small>'+(q.gear?'<small>当前等级下攻击 '+q.attack+' · 防御 '+q.defense+'</small>':'')+'</div><div class="adventure-sale-actions"><button type="button" data-adventure-op="saveLoadout" data-adventure-item="'+q.id+'" '+(locked||!q.canSave?"disabled":"")+'>'+(q.gear?"覆盖方案":"保存当前")+'</button><button type="button" data-adventure-op="applyLoadout" data-adventure-item="'+q.id+'" '+(locked||!q.canApply?"disabled":"")+'>切换</button></div></div>').join(""):"")+'</section>';
}
// The actual workshop brings the current eligible coast item to the top;
 // it uses the same authorized forge/equip action, not a second inventory.
function adventureMirrorWorkshopChoice(v){
 if(!v?.nearWorkshop||v.level<9)return null;
 const options=["mirrorBlade","mirrorArmor"].map(id=>v.gearChoices?.find(g=>g.id===id)).filter(g=>g&&!g.equipped&&v.level>=g.level&&(g.owned||g.canAcquire||v.bestiary?.[g.id==="mirrorBlade"?"mirrorScuttler":"moonKeeper"]));
 return options.find(g=>g.owned&&g.canEquip)||options.find(g=>g.canAcquire)||options[0]||null;
}
function adventureMirrorWorkshopHTML(w,v,locked){
 const g=adventureMirrorWorkshopChoice(v);if(!g)return "";
 const op=g.owned?"equip":"forge",ready=g.owned?g.canEquip:g.canAcquire,detail=g.owned?"已拥有 · 装备不花费":g.materials.map(m=>m.name+" "+m.held+"/"+m.count).join(" · ")+" · 星币 "+w.player.coins+"/"+g.price;
 return '<section class="adventure-section" id="mirrorWorkshopQuick" aria-label="月镜装备快捷打造"><h3>◈ 月镜装备</h3><div class="adventure-row"><div><b>'+esc(g.name)+'</b><small>'+esc(detail)+'</small><small class="adventure-compare">'+esc(adventureGearComparison(v,g))+'</small></div><button type="button" data-adventure-op="'+op+'" data-adventure-item="'+g.id+'" '+(locked||!ready?"disabled":"")+'>'+esc(g.owned?"装备":"打造 · "+g.price+"币")+'</button></div></section>';
}
function adventureMirrorGuideHTML(w,v,locked){
 const g=adventureMirrorGuide(w,v),t=g.target,active=trackedQuest==="mirrorAdventure",label=t?.label||g.wait?.label||"月镜海窟",detail=t?.detail||g.wait?.detail||"";
 return '<section class="adventure-section" id="mirrorAdventureGuide" aria-label="月镜远征"><h3>◈ 月镜远征 '+g.progress+'/5</h3><small>'+esc(label)+' · '+esc(detail)+'</small><button type="button" data-mirror-adventure-track aria-pressed="'+String(active)+'" '+(locked||v.level<8&&!active?"disabled":"")+'>'+(active?"停止追踪 · 自由生活":"地图追踪月镜远征")+'</button></section>';
}
function adventureStarGuideHTML(w,v,locked){
 const g=adventureStarGuide(w,v),t=g.target,active=trackedQuest==="starAdventure",label=t?.label||g.wait?.label||"星潮群岛",detail=t?.detail||g.wait?.detail||"";
 return '<section class="adventure-section" id="starAdventureGuide" aria-label="星潮远征"><h3>✧ 星潮远征 '+g.progress+'/5</h3><small>'+esc(label)+' · '+esc(detail)+'</small><button type="button" data-star-adventure-track aria-pressed="'+String(active)+'" '+(locked||v.level<11&&!active?"disabled":"")+'>'+(active?"停止追踪 · 自由生活":"地图追踪星潮远征")+'</button></section>';
}
function adventureIslandChartHTML(w,locked){
 const v=islandChartView(w);if(!v.nearLibrary)return "";
 const missing=v.points.find(p=>!p.record),target=v.relays.length?islandChartRelayDestinations(w,v)[0]:null;
 return '<section id="islandChartQuickPanel" class="adventure-section" aria-label="星潮海图"><h3>📜 实地海图 '+v.count+'/2</h3><small>'+v.points.map(p=>(p.record?"✓ ":"◇ ")+esc(p.name)).join(" · ")+'</small>'+(v.board?'<small>'+esc(islandChartBoardText(v.board))+'</small><small>真实研读：'+(v.readers.length?esc(v.readers.map(r=>r.name).join("、")):"暂时无人")+'</small>'+(v.relays.length?'<small data-island-chart-relays>转述：'+islandChartRelaySummary(w,v)+'（非亲历）</small>':""):v.canSubmit?'<small>匿名入藏；只公开两处测点和天气，不公开旅人身份或私人记录。</small><button type="button" data-adventure-chart="submit" '+(locked?"disabled":"")+'>匿名提交海图</button>':missing?'<small>走到未观测的岸边望台按 F 记录，再返回图书馆。</small><button type="button" data-adventure-chart="next" '+(locked?"disabled":"")+'>前往 '+esc(missing.name)+'</button>':'<small>已提交，不重复登记。</small>')+'<div class="actions">'+(target?'<button type="button" data-adventure-chart="relay:'+target.eventId+'" '+(locked?"disabled":"")+'>'+esc(target.path.length?"找"+target.name+" · "+target.path.length+"格":"询问"+target.name)+'</button>':"")+'<button type="button" data-adventure-chart="library" '+(locked?"disabled":"")+'>'+(target?"图书馆详情":"查看图书馆详情")+'</button></div></section>';
}
async function runAdventureChart(c,op){
 if(!adventureContextCurrent(c)||!c.chart||!adventurePanelOpen||adventurePanelContext!==c||adventureUILocked())return false;
 const v=islandChartView(W);if(!v.nearLibrary)return false;
 if(op.startsWith("relay:"))return runIslandChartRelayDestination(Number(op.slice(6)),c);
 if(op==="submit"){if(!v.canSubmit)return false;return act("islandChartSubmit",{evidenceIds:v.points.map(p=>p.record.eventId)})}
 if(op==="library"){closeAdventurePanel();openPlaceGuide("library");$("islandChartPanel")?.scrollIntoView({block:"nearest"});return true}
 if(op==="next"){const p=v.points.find(p=>!p.record);if(!p||v.board||!mapRoute(W.player,p)?.length)return false;closeAdventurePanel({focus:true});return act("move",{x:p.x,y:p.y})}
 return false;
}
function adventureCampHTML(v,locked){
 const c=v.campView;if(!c?.near)return "";
 const status=c.repaired?"已修复 · 仅当前旅人存档":c.proof?"材料：星砂晶 "+c.held+"/"+c.ore+" · 星币 "+c.coins+"/"+c.price:"需实际击败霜晶螺后，返营地修复";
 return '<section id="starCampPanel" class="adventure-section" aria-label="星潮营地"><h3>⛺ 星潮营地</h3><small>'+esc(status)+'</small><small class="adventure-help">独立个人补给棚；安全相邻格内免费休整，不影响其他旅人。</small><small>生命 '+v.hp+'/'+v.maxHP+'</small><button type="button" data-adventure-op="'+(c.repaired?"rest":"repairStarCamp")+'" '+(locked||!(c.repaired?c.canRest:c.canRepair)?"disabled":"")+'>'+(c.repaired?"免费恢复生命":"修复 · 2晶 / 12币")+'</button></section>';
}
function adventurePanelHTML(v,locked,workshop=false,market=false,sample=false,gearFilter="all",loadoutExpanded=false){
 if(sample)return '<div class="adventure-stats"><strong>星币 '+W.player.coins+'</strong></div>'+workshopMaterialHTML(W,v,locked)+'<button type="button" data-adventure-travel="workshop-gear" '+(locked?"disabled":"")+'>返回装备工坊</button>';
 if(market){
  const rows=v.sellChoices.map(g=>'<div class="adventure-row"><div><b>'+esc(g.icon+" "+g.name)+' ×'+g.held+'</b><small>每份 '+g.salePrice+' 星币'+(g.craftNeed?' · 未打造装备共需 '+g.craftNeed+' 份':' · 无剩余打造需求')+'</small><small>安全余量 '+g.surplus+' 份</small>'+(g.held>0&&g.held<=g.craftNeed?'<small class="adventure-sale-warning">出售将减少打造所需材料</small>':'')+'</div><div class="adventure-sale-actions">'+(g.surplus>=2?'<button type="button" data-adventure-op="sellSurplus" data-adventure-item="'+g.id+'" data-adventure-quantity="'+g.surplus+'" aria-label="'+esc("出售余量 "+g.name+" "+g.surplus+"份，获得"+g.salePrice*g.surplus+"星币")+'" '+(locked||!g.canSellSurplus?"disabled":"")+'>出售余量 ×'+g.surplus+' · +'+g.salePrice*g.surplus+'币</button>':'')+'<button type="button" data-adventure-op="sellLoot" data-adventure-item="'+g.id+'" aria-label="'+esc("出售1份 "+g.name+" "+g.salePrice+"星币")+'" '+(locked||!g.canSell?"disabled":"")+'>出售1份 · +'+g.salePrice+'币</button></div></div>').join("");
  return '<div class="adventure-stats"><strong>星币 '+W.player.coins+'</strong></div><p class="adventure-help">“出售余量”一次出售超过所有未打造装备需求的材料；单份出售仍由你决定。数量变化后需重新确认。F 或 Esc 返回游戏。</p><section class="adventure-section" aria-label="战利品收购"><h3>集市收购价</h3>'+rows+'</section>';
 }
 const xp=v.nextXP===null?v.xp:v.xp-v.floorXP,total=v.nextXP===null?Math.max(1,v.xp):v.nextXP-v.floorXP;
 const stats='<div class="adventure-stats"><strong>Lv.'+v.level+'</strong><span>♥ '+v.hp+'/'+v.maxHP+'</span><span>⚔ '+v.attack+'</span><span>🛡 '+v.defense+'</span></div>'+
 adventureProgress(v.hp,v.maxHP,"hp","生命值")+'<div class="adventure-help">'+(v.nextXP===null?"已达最高等级":"经验 "+xp+"/"+total+" · 下一级 Lv."+(v.level+1))+' · 击败 '+v.kills+' 只</div>'+adventureProgress(xp,total,"","等级经验")+'<div class="adventure-help">⚡ 战意 '+v.focus+'/3 · Lv.2 解锁技能：普攻 +1；K 蓄力斩耗3；L 守势斩耗1（Q/G 兼容），仅在当前敌人预警末0.9秒可用，命中并使本次实际预警攻击减半。</div>';
 const zoneLinks=Object.values(ADVENTURE_ZONES).map(z=>'<button type="button" data-adventure-travel="'+z.id+'" '+(locked?"disabled":"")+'><b>'+esc(z.name)+'</b><small>推荐 Lv.'+z.level+' · '+esc(v.zone?.id===z.id?"已在野外":"步行前往")+'</small></button>').join("");
 const rest=adventureRestTarget(W,v);
 const loot=Object.keys(ADVENTURE_LOOT).map(id=>esc(ADVENTURE_LOOT[id].icon+" "+ADVENTURE_LOOT[id].name)+" ×"+v.loot[id]).join(" · ");
 const selection=adventureGearList(v,gearFilter),filters=Object.entries(ADVENTURE_GEAR_FILTERS).map(([id,name])=>'<button type="button" data-adventure-gear-filter="'+id+'" aria-pressed="'+String(selection.key===id)+'">'+esc(name)+' '+selection.counts[id]+'</button>').join("");
 const gear=selection.rows.map(g=>{
  const op=g.owned?"equip":g.variantFrom?"unlockVariant":ADVENTURE_GEAR[g.id].materials?"forge":"buy";
  const label=g.equipped?"已装备":g.owned?"装备":op==="unlockVariant"?"解锁变体":op==="forge"?"打造 · "+g.price+"币":"购买 · "+g.price+"币";
  const enabled=!locked&&(g.owned?g.canEquip:g.canAcquire),requirements=!g.owned&&g.materials.length?" · "+g.materials.map(m=>esc(m.name)+" "+m.held+"/"+m.count).join(" · "):"",variant=g.variantFrom?'<small class="adventure-help">'+esc((g.variant.sourceOwned?"✓ ":"○ ")+ADVENTURE_GEAR[g.variantFrom].name+" · "+(g.variant.proof?"✓ ":"○ ")+"击败"+g.proofName+" · 免费解锁，保留原装")+'</small>':"";
  return '<div class="adventure-row"><div><b>'+esc(g.icon+" "+g.name)+(g.equipped?" · ✓ 已装备":g.owned?" · 已拥有":"")+'</b><small>Lv.'+g.level+' · 攻击+'+g.attack+' · 防御+'+g.defense+requirements+'</small><small class="adventure-compare">'+esc(adventureGearComparison(v,g))+'</small>'+variant+adventureCraftSourceHTML(W,v,g,locked)+'</div><button type="button" data-adventure-op="'+op+'" data-adventure-item="'+g.id+'" aria-label="'+esc(label+" "+g.name)+'" '+(!enabled?"disabled":"")+'>'+esc(label)+'</button></div>';
 }).join("");
 return adventureCampHTML(v,locked)+(workshop?adventureMirrorWorkshopHTML(W,v,locked):"")+adventureGearQuick(v)+adventurePracticeCircuitHTML(v,locked)+adventureLoadoutHTML(v,locked,loadoutExpanded)+(workshop?'<div class="adventure-stats"><strong>Lv.'+v.level+'</strong><span>星币 '+W.player.coins+'</span><span>⚔ '+v.attack+'</span><span>🛡 '+v.defense+'</span></div><p class="adventure-help">明确选择购买、打造或凭实际胜利解锁变体，再装备获得属性；按 F 或 Esc 返回小镇。</p><button type="button" data-adventure-travel="workshop-samples" '+(locked?"disabled":"")+'>查看工坊试片</button>'+adventureStanceHTML(v,locked):stats+adventureStanceHTML(v,locked)+adventureTrainingPanelHTML(v.trainingView,locked,v.expeditionView)+adventureTacticsPanelHTML(v.tacticsView,locked)+adventureDailyPatrolPanelHTML(v.dailyPatrolView,locked,W)+'<section class="adventure-section" aria-label="野外区域"><h3>🗺 野外行动</h3><div class="adventure-zone-links">'+zoneLinks+'<button type="button" data-adventure-travel="starCamp" '+(locked?"disabled":"")+'><b>星潮营地</b><small>实地修复与安全休整</small></button><button type="button" data-adventure-travel="plaza" '+(locked?"disabled":"")+'>星灯广场<small>安全休整</small></button><button type="button" data-adventure-travel="workshop" '+(locked?"disabled":"")+'>齿轮工坊<small>购买与打造</small></button><button type="button" data-adventure-travel="market" '+(locked?"disabled":"")+'>晨曦集市<small>出售战利品</small></button></div><small class="adventure-help">野怪会主动警戒，但小镇居民和其他旅人不会受伤。个人战斗记录与共享小镇分离。</small></section>'+ruinsSurveyGuideHTML(W,v,locked)+adventureMirrorGuideHTML(W,v,locked)+adventureStarGuideHTML(W,v,locked)+adventureBestiaryHTML(v.bestiaryView))+
 '<section class="adventure-section" aria-label="冒险补给"><h3>补给</h3><div class="adventure-row"><div><b>恢复药 ×'+v.potions+'</b><small>每瓶恢复18 HP，工坊补货4币</small></div><button type="button" data-adventure-op="potion" '+(locked||v.hp>=v.maxHP||!v.potions?"disabled":"")+'>使用</button><button type="button" data-adventure-op="buyPotion" '+(locked||!v.nearWorkshop||W.player.coins<4||v.potions>=9?"disabled":"")+'>购买4币</button></div><div class="adventure-row"><div><b>安全休整</b><small>广场、咖啡馆或已修复星潮营地附近，免费恢复生命</small></div><button type="button" data-adventure-op="rest" '+(locked||!v.nearRest||v.hp>=v.maxHP?"disabled":"")+'>休整</button>'+(rest?.distance?'<button type="button" data-adventure-travel="rest:'+rest.id+'" '+(locked?"disabled":"")+'>前往'+esc(rest.name)+' · '+rest.distance+'格</button>':"")+'</div></section>'+adventureFieldMealHTML(v,locked)+
 '<section class="adventure-section" aria-label="冒险掉落"><h3>战利品</h3><p class="adventure-help">'+loot+'</p></section>'+
 '<section class="adventure-section" id="adventureGearSection" aria-label="冒险装备"><h3>装备 · '+(v.nearWorkshop?"已到齿轮工坊":"到工坊后购买或打造")+'</h3><div class="adventure-gear-filters" role="group" aria-label="筛选装备">'+filters+'</div>'+(gear||'<small class="adventure-help">'+(v.nearWorkshop?"当前没有满足条件的新装备。":"到齿轮工坊查看可购买、打造和解锁的装备。")+'</small>')+'</section>';
}
// Explain danger from the actual personal state, not a predicted hit.
// A warning is conditional on staying in the foe's real attack range.
function adventureHealthRisk(v,now){
 if(!v||!Number.isSafeInteger(v.hp)||!Number.isSafeInteger(v.maxHP)||v.hp<1||v.maxHP<v.hp)return {severity:"normal",label:"",detail:""};
 const t=v.wildThreat,m=t&&v.monsters?.find(m=>m.id===t.id);
 const windup=!!v.zone&&!!m&&m.zone===v.zone.id&&m.alive&&m.available&&(m.dangerNear??m.near)&&m.behavior!=="returning"&&t?.phase==="windup"&&Number.isFinite(now)&&Number.isSafeInteger(t.lastAt)&&Number.isSafeInteger(t.nextAt)&&t.nextAt>t.lastAt&&now>=t.lastAt&&now-t.lastAt<=ADVENTURE_PULSE_GAP_MS;
 const guarded=windup&&Number.isSafeInteger(t.guardAt)&&t.guardAt>=t.lastAt&&t.guardAt<=now&&t.guardAt<t.nextAt&&t.nextAt-t.guardAt<=ADVENTURE_GUARD_WINDOW_MS;
 const hit=windup?(guarded?m.guardCounter:m.retaliation):null,lethal=Number.isSafeInteger(hit)&&hit>=v.hp;
 if(lethal)return {severity:"lethal",label:"致命风险",detail:"当前"+m.name+"若实际命中将击倒你（预计 −"+hit+" HP）。移动或闪避离开"+(adventureRuneCaster(m)?"固定落印标记":adventureThreatRadius(m)>1?"标记范围（2格）":"相邻范围")+(v.potions>0?"，也可使用恢复药。":"。")};
 const recovery=v.potions>0?"可用恢复药，或前往安全地点。":"可在广场或咖啡馆免费休整。";
 if(v.hp*4<=v.maxHP)return {severity:"critical",label:"生命危急",detail:"生命值不超过25%。"+recovery};
 if(v.hp*2<=v.maxHP)return {severity:"low",label:"低血量",detail:"生命值不超过50%。"+recovery};
 return {severity:"normal",label:"",detail:""};
}
function adventurePlayerHUD(v,now=adventureControlNow()){
 const hud=$("gamePlayerHUD");if(!hud)return;hud.hidden=!v;if(!v){delete hud.dataset.healthRisk;return;}
 const risk=adventureHealthRisk(v,now);hud.dataset.healthRisk=risk.severity;
 const healthText=$("hudHealthText");healthText.title=risk.detail;healthText.setAttribute("aria-label","旅人生命 "+v.hp+"/"+v.maxHP+(risk.label?" · "+risk.label+"。"+risk.detail:""));
 const xp=v.nextXP===null?v.xp:v.xp-v.floorXP,total=v.nextXP===null?Math.max(1,v.xp):v.nextXP-v.floorXP,level="Lv."+v.level+(v.expeditionView?.complete>=3?" ✦":"")+(v.stanceView?.current&&v.stanceView.current!=="balance"?" · "+v.stanceView.name:"");
 const texts={hudPlayerLevel:level,hudHealthText:"生命 "+v.hp+"/"+v.maxHP+(risk.label?" · "+risk.label:""),hudExperienceText:v.nextXP===null?"最高等级":"经验 "+xp+"/"+total,hudNextLevel:v.nextXP===null?"Lv."+v.level:"Lv."+(v.level+1)};
 for(const [id,text] of Object.entries(texts))if($(id).textContent!==text)$(id).textContent=text;
 const health=adventureProgress(v.hp,v.maxHP,"hp","旅人生命"),experience=adventureProgress(xp,total,"","旅人经验");
 for(const [id,markup] of [["hudHealthBar",health],["hudExperienceBar",experience]]){const host=$(id);if(host.renderedHTML!==markup){host.renderedHTML=markup;host.innerHTML=markup}}
}
// One compact instruction in the existing target-mode row, derived from
// actual range and authorization; never imply that locking is required.
function adventureCombatInstruction(v,m,selected,defeatedLock=false){
 const locked=selected===m.id,mode=locked?"已锁定":"无需锁定",wide=adventureThreatRadius(m)>1,rune=adventureRuneCaster(m);
 if(m.trialShield)return {text:m.counterBonus?"✦ 金色窗口 · 立即反击":"◇ 回响封印 · 普攻无法伤害",detail:"实际避开震荡，金色恢复窗口内回到相邻格并攻击，打破三道封印。无额外经验、星币或材料。"};
 if(locked&&defeatedLock)return {text:"已击败 · 松开再攻击",detail:"松开 J 或攻击按钮后再次按下，恢复自由挥剑；不自动锁定下一只。"};
 if(!m.alive)return {text:mode+" · 等待重生",detail:"不可攻击已击败的目标。"+(locked?"按 X 或点击 × 解锁。":"")};
 if(m.behavior==="returning")return {text:mode+" · 等待归位",detail:"目标正在返回领地，不能攻击。"+(locked?"按 X 或点击 × 解锁。":"")};
 if(v.level<m.level)return {text:mode+" · 需 Lv."+m.level,detail:"等级不足，换一个符合等级的目标。"};
 if(!m.near||v.zone?.id!==m.zone)return {text:mode+" · 靠近后攻击",detail:"先走到同一野区的相邻合法格，再按 J 或攻击按钮；点击靠近只移动，不自动攻击。"+(rune?"雾纹咒灵可在3格内锁定你的当前位置；冷却结束时若贴身会尝试后撤，落印不会追踪。":wide?"注意："+(ADVENTURE_RHYTHMS[m.kind].attack)+"可攻击2格内的标记区域。":"")};
 if(!m.available)return {text:mode+" · 暂不可攻击",detail:"等待目标恢复可攻击状态。"};
 if(m.shellBreakReady)return {text:"✦ 晶壳破招 · 蓄力 K",detail:"当前蓄力命中将使晶壳守卫首次降至半血，实际中断本次预警；消耗3战意，不增加伤害。若错过则按正常战斗处理。"};
 if(m.id==="guardian"&&m.currentHP*2>m.hp&&m.powerDamage<m.currentHP){
  const base="破招只在真实敌攻预警中由非致死蓄力首次跨越半血触发，可继续普通攻击、守势或闪避，不强制破招。";
  if(v.focus<3)return {text:"破招需满战意 · "+v.focus+"/3",detail:base+"普攻可以积累战意，但不要为了破招强行承伤。"};
  if((m.currentHP-m.powerDamage)*2>m.hp)return {text:"保留 K · 尚不能跨半血",detail:base+"当前蓄力伤害不足以到达半血。"};
  return {text:"保留 K · 等预警/冷却",detail:base+"当前蓄力伤害足够，等待实际预警和攻击冷却结束。"};
 }
 return {text:locked?"已锁定 · 长按 J/攻击":"无需锁定 · 长按 J/攻击",detail:(locked?"当前只攻击该目标，按 X 或点击 × 解锁。":"朝向附近野怪，按住 J 或右下攻击按钮连续挥剑，松开停止；T 或点怪可选锁定。")+"敌攻预警时用方向键或闪避按钮实际离开"+(rune?"固定落印标记。冷却结束贴身时可能后撤一步。":wide?"2格标记范围。":"相邻范围。")};
}
// Mobile disclosure hides only optional forecasts and high-health meals;
 // live threats, dangerous forecasts, and emergency healing remain visible.
function adventureCombatIntelHTML(estimate,reward){
 const forecast=estimate?'<div class="combat-detail adventure-forecast'+(estimate.unsafe?' adventure-danger':'')+'">'+esc(estimate.text)+'</div>':'';
 const loot=reward?'<div class="combat-detail adventure-reward'+(reward.blocked?' adventure-danger':reward.levelUp?' adventure-level-up':'')+'">'+esc(reward.text)+'</div>':'';
 const urgent=(estimate?.unsafe?forecast:'')+(reward?.blocked?loot:''),optional=(!estimate?.unsafe?forecast:'')+(!reward?.blocked?loot:'');
 return urgent+'<div id="combatIntel"'+(!optional?' hidden':'')+'>'+optional+'</div>';
}
function setAdventureIntelExpanded(expanded){
 const hud=$("gameCombatHUD"),toggle=$("combatIntelToggle");if(!hud||!toggle)return;
 hud.dataset.intelExpanded=String(!!expanded);toggle.setAttribute("aria-expanded",String(!!expanded));toggle.textContent=expanded?"收起":"详情";
}
// Only a known authoritative marked attack can be shown as currently
// escaped. The mark stays live until its actual server resolution.
function adventureMarkEscaped(v,t,enemy){
 return !!(t?.phase==="windup"&&enemy?.id===t.id&&enemy.alive&&enemy.available&&enemy.behavior!=="returning"&&enemy.zone===v?.zone?.id&&enemy.dangerNear===false);
}
// A directional hint describes only the current real marked attack and
// planned legal landing. It is advisory; H/touch still revalidates on the
// server and held direction input always has priority.
// Distinguish same-name foes by actual relative coordinates, not by any
// inferred direction from the sprite's visual spacing or camera offset.
function adventureGroupDirections(w,v){
 const active=v?.wildThreat&&v.monsters?.find(m=>m.id===v.wildThreat.id),next=v?.groupView?.next&&v.monsters?.find(m=>m.id===v.groupView.next.id),p=w?.player;
 if(!p||!active?.alive||!next?.alive||!next.available||next.id===active.id||!Number.isInteger(p.x)||!Number.isInteger(p.y)||[active,next].some(m=>!Number.isInteger(m.x)||!Number.isInteger(m.y)))return null;
 const dir=m=>{const x=m.x-p.x,y=m.y-p.y;return x===0&&y===0?"本格":(x<0?"西":x>0?"东":"")+(y<0?"北":y>0?"南":"")+"侧"};
 return {active:dir(active),next:dir(next),activeId:active.id,nextId:next.id};
}
function adventureDodgeCue(w,v,now,manual=false){
 const t=v?.wildThreat,m=t&&v.monsters?.find(q=>q.id===t.id);
 if(manual||!w?.player||!v?.zone||v.dodgeCooldown>0||t?.phase!=="windup"||!Number.isFinite(now)||now<t.lastAt||now>=t.nextAt||!m?.alive||!m.available||!adventureThreatHits(w.player,m,m,t))return null;
 const plan=adventureDodgePlan(w,v,"away"),end=plan?.path?.at(-1);
 if(!end||adventureThreatHits(end,m,m,t))return null;
 const direction={north:"↑ 向北",south:"↓ 向南",west:"← 向西",east:"→ 向东"}[plan.face];
 return direction?{face:plan.face,text:direction+"闪避 · H",end}:null;
}
function updateAdventureHUD(){
 const header=$("adventureOpen"),hud=$("gameCombatHUD"),panel=$("gameAdventurePanel");if(!header||!hud||!panel)return;
 const now=adventureControlNow(),shell=gameShellActive(),v=W?adventureView(W,now):null,controls=$("gameCombatControls");adventurePlayerHUD(shell?v:null,now);
 if(!shell||!v){cancelAdventurePrimaryRefresh();header.hidden=true;delete header.dataset.healthRisk;hud.hidden=true;if(controls)controls.hidden=true;closeAdventurePanel();document.body.classList.remove("game-combat-active","game-dodge-active","game-field-meal-active");return}
 header.hidden=false;const risk=adventureHealthRisk(v,now);header.dataset.healthRisk=risk.severity;const certified=v.expeditionView?.complete>=3,levelLabel="Lv."+v.level+(certified?" ✦":""),hpLabel="♥"+v.hp+"/"+v.maxHP;
 if($("adventureHeaderLevel").textContent!==levelLabel)$("adventureHeaderLevel").textContent=levelLabel;
 if($("adventureHeaderHP").textContent!==hpLabel)$("adventureHeaderHP").textContent=hpLabel;
 header.setAttribute("aria-label","打开冒险和装备 "+levelLabel+" · 生命 "+v.hp+"/"+v.maxHP+(risk.label?" · "+risk.label:"" )+(certified?" · "+v.expeditionView.title:""));header.title=certified?v.expeditionView.title+" · "+v.expeditionView.complete+"幕真实认证完成":"打开冒险和装备";
 header.disabled=busy||playerTraveling()||heldKeys.size>0||!!keyPosition||$("quickDialog").open||$("newDialog").open;
 if(adventurePanelOpen&&(!adventureContextCurrent(adventurePanelContext)||adventurePanelContext.workshop&&!v.nearWorkshop||adventurePanelContext.market&&!v.nearMarket||adventurePanelContext.camp&&!v.campView?.near||adventurePanelContext.chart&&!islandChartView(W).nearLibrary||mapView!=="follow"||gameDrawer||$("quickDialog").open||$("newDialog").open||gameFarmContext||gameFishContext||gameCookContext||playerTraveling()||heldKeys.size))closeAdventurePanel();
 const locked=adventureUILocked(),actionLocked=adventureUILocked({allowPulse:true,allowStride:true})||!!adventureStrideAttack||adventureStrideCommit,c={epoch:worldEpoch,mode:worldMode};
 if(adventurePanelOpen){
  panel.hidden=false;header.setAttribute("aria-expanded","true");document.body.classList.add("game-adventure-open");
  const workshop=!!adventurePanelContext.workshop,market=!!adventurePanelContext.market,sample=!!adventurePanelContext.sample,camp=!!adventurePanelContext.camp,chart=!!adventurePanelContext.chart;panel.setAttribute("aria-label",chart?"星潮海图":camp?"星潮营地":sample?"齿轮工坊材料试片":market?"晨曦集市战利品收购":workshop?"齿轮工坊装备补给":"冒险与装备");$("adventurePanelKicker").textContent=chart?"📚 月影图书馆":camp?"⛺ 野外营地":market?"💎 晨曦集市":workshop?"⚔ 齿轮工坊":"⚔ 冒险旅人";$("adventurePanelTitle").textContent=chart?"星潮海图":camp?"休整与补给":sample?"材料研究 · 试片展示":market?"战利品收购":workshop?"装备 · 打造 · 补给":"等级 · 装备 · 野外";
  const workshopTab=$("adventureWorkshopTab");if(workshopTab){const context=adventurePanelContext;workshopTab.hidden=!workshop;workshopTab.disabled=locked;workshopTab.textContent=sample?"装备":"试片";workshopTab.setAttribute("aria-label",sample?"返回装备工坊":"查看工坊试片");workshopTab.onclick=workshop?()=>adventureTravel(context,sample?"workshop-gear":"workshop-samples"):null}
  const body=$("adventurePanelBody"),markup=chart?adventureIslandChartHTML(W,locked):camp?adventureCampHTML(v,locked):adventurePanelHTML(v,locked,workshop,market,sample,adventurePanelContext.gearFilter,adventurePanelContext.loadoutExpanded);
  if(body.renderedHTML!==markup){const prior=document.activeElement?.dataset,priorOp=prior?.adventureOp,priorItem=prior?.adventureItem,priorTravel=prior?.adventureTravel,priorSource=prior?.adventureSource,priorLoot=prior?.adventureLoot,priorFilter=prior?.adventureGearFilter,priorLoadout=prior&&Object.hasOwn(prior,"adventureLoadouts");const context=adventurePanelContext;body.renderedHTML=markup;body.innerHTML=markup;
   const openLoadouts=body.querySelector("[data-adventure-loadouts]");if(openLoadouts)openLoadouts.onclick=()=>{if(!adventureContextCurrent(context)||!adventurePanelOpen||adventurePanelContext!==context)return;context.loadoutExpanded=!context.loadoutExpanded;updateAdventureHUD();body.querySelector("[data-adventure-loadouts]")?.focus({preventScroll:true})};
   const jump=body.querySelector("[data-adventure-gear-jump]");if(jump)jump.onclick=()=>{if(!adventureContextCurrent(context)||!adventurePanelOpen||adventurePanelContext!==context)return;const section=body.querySelector("#adventureGearSection");section?.scrollIntoView({block:"start"});section?.querySelector('[data-adventure-gear-filter][aria-pressed="true"]')?.focus({preventScroll:true})};
   body.querySelectorAll("[data-adventure-gear-filter]").forEach(b=>b.onclick=()=>{if(!adventureContextCurrent(context)||!adventurePanelOpen||adventurePanelContext!==context||!Object.hasOwn(ADVENTURE_GEAR_FILTERS,b.dataset.adventureGearFilter))return;context.gearFilter=b.dataset.adventureGearFilter;updateAdventureHUD();const section=body.querySelector("#adventureGearSection");section?.scrollIntoView({block:"start"});section?.querySelector('[data-adventure-gear-filter][aria-pressed="true"]')?.focus({preventScroll:true})});
   body.querySelectorAll("[data-adventure-chart]").forEach(b=>b.onclick=()=>runAdventureChart(context,b.dataset.adventureChart));
   body.querySelectorAll("[data-adventure-op]").forEach(b=>b.onclick=()=>runAdventureAction(context,b.dataset.adventureOp,b.dataset.adventureItem,b.dataset.adventureQuantity===undefined?undefined:Number(b.dataset.adventureQuantity)));
   body.querySelectorAll("[data-adventure-travel]").forEach(b=>b.onclick=()=>adventureTravel(context,b.dataset.adventureTravel));
   body.querySelectorAll("[data-workshop-material]").forEach(b=>b.onclick=()=>runWorkshopMaterial(context,b.dataset.workshopMaterial));
   body.querySelectorAll("[data-workshop-source]").forEach(b=>b.onclick=()=>runWorkshopMaterialSource(context,b.dataset.workshopSource,b.dataset.workshopTarget));
   body.querySelectorAll("[data-adventure-source]").forEach(b=>b.onclick=()=>runAdventureCraftSource(context,b.dataset.adventureSource,b.dataset.adventureLoot,b.dataset.adventureTarget));
   const track=body.querySelector("[data-adventure-track]");if(track)track.onclick=()=>{if(!adventureContextCurrent(context)||!adventurePanelOpen||adventurePanelContext!==context||adventureUILocked())return;const enabled=trackedQuest!=="adventure";adventureSelected=null;closeAdventurePanel({focus:true});trackQuest(enabled?"adventure":"off");updateAdventureHUD()};
   const ruinsTrack=body.querySelector("[data-ruins-adventure-track]");if(ruinsTrack)ruinsTrack.onclick=()=>{if(!adventureContextCurrent(context)||!adventurePanelOpen||adventurePanelContext!==context||adventureUILocked()||v.expeditionView.complete!==v.expeditionView.total)return;const enabled=trackedQuest!=="ruinsAdventure";adventureSelected=null;closeAdventurePanel({focus:true});trackQuest(enabled?"ruinsAdventure":"off");updateAdventureHUD()};
   body.querySelectorAll("[data-patrol-choice]").forEach(b=>b.onclick=()=>{if(!adventureContextCurrent(context)||!adventurePanelOpen||adventurePanelContext!==context||adventureUILocked())return;const offer=adventureDailyPatrolView(W)?.options?.find(o=>o.id===b.dataset.patrolChoice);if(!offer)return;adventureSelected=null;closeAdventurePanel({focus:true});choosePatrolOffer(offer.id);updateAdventureHUD()});
   const coastTrack=body.querySelector("[data-mirror-adventure-track]");if(coastTrack)coastTrack.onclick=()=>{if(!adventureContextCurrent(context)||!adventurePanelOpen||adventurePanelContext!==context||adventureUILocked()||v.level<8&&trackedQuest!=="mirrorAdventure")return;const enabled=trackedQuest!=="mirrorAdventure";adventureSelected=null;closeAdventurePanel({focus:true});trackQuest(enabled?"mirrorAdventure":"off");updateAdventureHUD()};
   const starTrack=body.querySelector("[data-star-adventure-track]");if(starTrack)starTrack.onclick=()=>{if(!adventureContextCurrent(context)||!adventurePanelOpen||adventurePanelContext!==context||adventureUILocked()||v.level<11&&trackedQuest!=="starAdventure")return;const enabled=trackedQuest!=="starAdventure";adventureSelected=null;closeAdventurePanel({focus:true});trackQuest(enabled?"starAdventure":"off");updateAdventureHUD()};
   const patrolTrack=body.querySelector("[data-action-daily-patrol-track]");if(patrolTrack)patrolTrack.onclick=()=>{if(!adventureContextCurrent(context)||!adventurePanelOpen||adventurePanelContext!==context||adventureUILocked())return;const enabled=trackedQuest!=="dailyPatrol";adventureSelected=null;closeAdventurePanel({focus:true});trackQuest(enabled?"dailyPatrol":"off");updateAdventureHUD()};
   if(priorLoadout)body.querySelector("[data-adventure-loadouts]")?.focus({preventScroll:true});else if(priorFilter)body.querySelector('[data-adventure-gear-filter][aria-pressed="true"]')?.focus({preventScroll:true});else if(priorOp||priorTravel||priorSource){const next=[...body.querySelectorAll("button")].find(b=>!b.disabled&&(priorOp?b.dataset.adventureOp===priorOp&&b.dataset.adventureItem===priorItem:priorSource?b.dataset.adventureSource===priorSource&&b.dataset.adventureLoot===priorLoot:b.dataset.adventureTravel===priorTravel));if(next)next.focus({preventScroll:true})}
  }
 }else{panel.hidden=true;header.setAttribute("aria-expanded","false");document.body.classList.remove("game-adventure-open")}
 const visible=!adventurePanelOpen&&!gameDrawer&&mapView==="follow"&&!$("quickDialog").open&&!$("newDialog").open&&!gameFarmContext&&!gameFishContext&&!gameCookContext;
 // A completed encounter must not cover the next tracked story step.
 // An explicit target or ongoing encounter always keeps its combat controls.
 // A genuinely earned counter window exposes its actual approach button even
 // when a different foe is nearer. Free swings retain directional hit assist;
 // clicking the approach button explicitly selects the counter foe.
 const ready=adventureFreeTarget(W,v,adventureSelected,adventureSwingFacing()),target=visible?((!adventureSelected&&v.monsters?.find(m=>m.id===v.wildThreat?.id&&m.available&&m.counterBonus>0))||ready||adventureTargetModel(W,v,adventureSelected)):null,tracked=trackedQuest==="adventure"&&!adventureSelected&&!v.engaged.length?currentQuestGuide("adventure"):null;
 const m=target&&(!tracked||tracked.target?.kind==="adventureMonster"&&tracked.target.id===target.id)?target:null,practice=visible&&!m&&!adventureSelected&&v.practice?.safe?v.practice:null;
 hud.dataset.practice=String(!!practice);hud.hidden=!m&&!practice;if(!m&&hud.dataset.intelExpanded==="true")setAdventureIntelExpanded(false);adventureRenderedTarget=m?.id||null;document.body.classList.toggle("game-combat-active",!!m||!!practice);
 const stride=heldKeys.size>0||!!keyPosition,body=$("combatBody");
 if(!$("combatPrimary")){
  body.innerHTML='<div id="combatStats"></div><div id="combatFocusRow"><div class="combat-focus" id="combatFocus"></div><button type="button" id="combatIntelToggle" aria-expanded="false" aria-controls="combatIntel combatMeal" hidden>详情</button></div><button type="button" class="combat-retreat" id="combatApproach" hidden></button><button type="button" class="combat-retreat" id="combatRetreat" hidden></button><button type="button" class="combat-retreat combat-next" id="combatNext" hidden></button><button type="button" class="combat-retreat" id="combatRest" hidden></button><button type="button" class="combat-retreat" id="combatMeal" hidden></button>';
  controls.innerHTML='<button type="button" id="combatPrimary"></button><button type="button" class="secondary" id="combatPotion"></button><button type="button" class="secondary" id="combatFieldMeal" hidden></button><button type="button" class="combat-power" id="combatPower"></button><button type="button" class="combat-power combat-guard" id="combatGuard"></button><button type="button" id="combatDodge" class="combat-dodge" hidden></button>';wireAdventureAttackButton($("combatPrimary"));$("combatIntelToggle").onclick=()=>setAdventureIntelExpanded(hud.dataset.intelExpanded!=="true");setAdventureIntelExpanded(false);
 }
 controls.hidden=!visible;if(!visible){adventureHeldAttack=null;cancelAdventureKeyboard()}controls.classList.toggle("free-swing-only",!m&&!practice);
 for(const id of ["combatPower","combatGuard"])$(id).hidden=!m; if(practice){$("combatPower").hidden=false;$("combatGuard").hidden=!practice.drill?.active}
 const potion=$("combatPotion"),potionReady=v.hp<v.maxHP&&v.potions>0;
 const quickMeal=adventureQuickMeal(v),fieldMeal=$("combatFieldMeal"),quickMealReady=!m&&!!quickMeal;
 potion.hidden=!m&&!potionReady;fieldMeal.hidden=!quickMealReady;controls.classList.toggle("quick-supply",!m&&(potionReady||quickMealReady));controls.classList.toggle("double-supply",!m&&potionReady&&quickMealReady);document.body.classList.toggle("game-field-meal-active",visible&&quickMealReady);
 potion.title=potionReady?"消耗1瓶 · 恢复 "+Math.min(18,v.maxHP-v.hp)+" HP · P"+(v.zone?"":"（镇内可免费休整）"):v.hp>=v.maxHP?"生命已满":"没有恢复药";
 const dodge=$("combatDodge");dodge.hidden=!visible||!v.zone;dodge.title="按 H 即时请求闪避，或方向+Shift 后松开 Shift；无方向时优先闪到安全格并保留战斗（Shift+Tab 保留系统导航）";document.body.classList.toggle("game-dodge-active",!dodge.hidden&&!!m);
 const buttonState=(id,label,disabled,action)=>{const b=$(id);if(b.textContent!==label)b.textContent=label;const unavailable=disabled?"true":"false";if(b.getAttribute("aria-disabled")!==unavailable)b.setAttribute("aria-disabled",unavailable);b.onclick=e=>{if(b.getAttribute("aria-disabled")!=="true")action(e)}};
 const primary=$("combatPrimary"),queuedAttack=adventureKeyboardTap||adventureStrideAttack?.op==="freeStrike"||adventureQueuedStrike?.op==="freeStrike";
 primary.dataset.input=queuedAttack?"queued":adventureKeyboardHeld.size||adventureHeldAttack?"held":"idle";
 const defeatedLock=adventureConfirmedDefeatedLock(v,adventureSelected,adventureEffect);
 primary.title=defeatedLock?"已击败：松开后重新按 J / Space 或点击恢复自由挥剑；实际相邻才命中":"J / Space / 点击：按住连续挥剑，松开停止；冷却末0.3秒可缓冲一次短按；实际相邻才命中";
 const attackRemaining=Math.max(v.cooldown,practice?.cooldown||0,adventureSwingRemaining(adventureFreeSwing,c,performance.now())),attackMeter=adventureRecoveryMeter(attackRemaining,ADVENTURE_ATTACK_MS);
 updateAdventureRecoveryMeter(primary,attackMeter);
 const primaryUnavailable=actionLocked||attackRemaining>ADVENTURE_TAP_BUFFER_MS||!!practice?.drill?.active||!!practice?.dodgeDrill?.active;
 buttonState("combatPrimary",queuedAttack?"⚔ 已缓冲 · J":attackMeter?(primaryUnavailable?"⚔ 冷却 ":"⚔ 可预按 ")+attackMeter.seconds+"s · J":defeatedLock?"⚔ 继续 · J":practice?"⚔ 练习 · J":ready?"⚔ 普攻 · J":"⚔ 挥剑 · J",primaryUnavailable,e=>{if(e.detail===0)adventureButtonAttackTap()});
 scheduleAdventurePrimaryRefresh(c,attackRemaining,visible);
 buttonState("combatPotion","药 ×"+v.potions+" · P",actionLocked||!potionReady,()=>adventureRequestPotion());
 fieldMeal.title=quickMeal?"食用1份 "+quickMeal.name+"，恢复 "+quickMeal.gain+" HP · R（不消耗药水）":"只在野区脱战、生命未满时食用";
 fieldMeal.setAttribute("aria-label",fieldMeal.title);
 buttonState("combatFieldMeal",quickMeal?quickMeal.icon+" 餐 +"+quickMeal.gain+" · R":"旅行餐 · R",locked||!quickMealReady,()=>adventureRequestMeal(c,quickMeal?.id));
 const dodgeCanBuffer=adventureCanBufferDodge(v);
 const dodgeMeter=v.zone?adventureRecoveryMeter(v.dodgeCooldown,ADVENTURE_DODGE_MS):null;
 updateAdventureRecoveryMeter(dodge,dodgeMeter);
 const dodgeUnavailable=(actionLocked&&!dodgeCanBuffer)||!!adventureQuickDodge||v.dodgeCooldown>0||!v.zone,cue=!dodgeUnavailable&&!heldKeys.size&&!keyPosition?adventureDodgeCue(W,v,adventureWarningNow()):null;
 if(cue){dodge.dataset.dodgeFace=cue.face;dodge.setAttribute("aria-label",cue.text+"（当前安全落点提示，实际按键后核验）")}else{delete dodge.dataset.dodgeFace;dodge.removeAttribute("aria-label")}
 buttonState("combatDodge",adventureQuickDodge?"闪避已缓冲":dodgeMeter?"闪避 · "+dodgeMeter.seconds+"s":cue?.text||"闪避 · H",dodgeUnavailable,()=>adventureRequestDodge());
 if(practice){
  $("combatZone").textContent="工坊 · 安全练习";const d=practice.drill,dd=practice.dodgeDrill,resultNames={guard:"守势成功",precise:"精准守势",miss:"未接住",cancelled:"已取消",expired:"已过期"},stats=$("combatStats"),markup='<div class="combat-name"><b>练习木桩</b><span>'+(dd.active?"模拟落点":d.active?"模拟来击":"不还击")+'</span></div><div class="combat-detail">今日命中 '+practice.hits+' · 蓄力 '+practice.powerHits+'</div><div class="combat-detail">总伤害 '+practice.totalDamage+(practice.lastDamage?' · 上次 '+practice.lastDamage:'')+'</div><div class="combat-detail">普攻 '+practice.normalDamage+' · 蓄力 '+practice.powerDamage+'</div><div class="combat-detail">'+esc(adventurePracticeCircuitText(practice.circuit))+'</div>'+(practice.level>=2?'<div class="combat-detail">守势练习 '+d.guarded+'/'+d.attempts+' · 精准 '+d.precise+'</div><div class="combat-detail">闪避练习 '+dd.successes+'/'+dd.attempts+'</div>'+(dd.active?'<div class="practice-drill-warning" data-ready="'+(dd.canDodge?"true":"false")+'">'+(dd.canDodge?"按 H 闪离落点 · ":"等待闪避窗口 · ")+(dd.remaining>0?(Math.ceil(dd.remaining/100)/10).toFixed(1)+"秒":"待结算")+'</div>':d.active?'<div class="practice-drill-warning" data-ready="'+(d.canGuard?"true":"false")+'">'+(d.armed?"守势已架起 · ":d.precisionReady?"精准窗口 · 按 L · ":d.canGuard?"守势窗口 · 按 L · ":"等待守势窗口 · ")+(d.remaining>0?(Math.ceil(d.remaining/100)/10).toFixed(1)+'秒':"待结算")+'</div>':d.lastResult?'<div class="combat-detail">上次：'+esc(resultNames[d.lastResult])+'</div>':""):"");
  if(stats.renderedHTML!==markup){stats.renderedHTML=markup;stats.innerHTML=markup}
  const focus=$("combatFocus"),fm=[1,2,3].map(i=>'<i class="'+(i<=practice.focus?"charged":"")+'"></i>').join("")+'<span>'+practice.focus+'/3</span>';if(focus.renderedHTML!==fm){focus.renderedHTML=fm;focus.innerHTML=fm;focus.setAttribute("aria-label","练习战意 "+practice.focus+"/3")}
  const pb=$("combatPower");pb.title="练习蓄力只消耗练习战意，不影响实战属性。";buttonState("combatPower",practice.level<2?"🔒 练习 K · Lv.2":"⚡ 练习 K · "+practice.focus+"/3",actionLocked||!practice.canPower||attackRemaining>0,()=>requestAdventureInput(c,"practicePower",null));
  const start=$("combatApproach");start.hidden=practice.level<2;const startLabel=dd.active?"取消闪避演练":d.active?"取消演练":d.attempts>=9999?"今日练习已满":practice.focus<1?(practice.hits>=9999||practice.totalDamage+Math.max(practice.normalDamage,practice.powerDamage)>9999999?"今日练习已满":"先按 J 命中 · 战意 0/3"):practice.cooldown>0?"练习冷却 · "+(Math.ceil(practice.cooldown/100)/10).toFixed(1)+"秒":"开始格挡练习";start.title=d.active||dd.active?"取消本次模拟来击，不计失败。":startLabel+"。只模拟预警，不伤害真实生命；无任务、经验或物品奖励。";
  buttonState("combatApproach",startLabel,actionLocked||(!d.active&&!dd.active&&!d.canStart),()=>dd.active?executePracticeDodge(c,"practiceDodgeCancel"):executePracticeDrill(c,d.active?"practiceDrillCancel":"practiceDrillStart"));
  const gb=$("combatGuard");gb.dataset.guard=d.armed?"armed":d.canGuard?"ready":"idle";gb.dataset.precision=d.precisionReady?"ready":"";gb.style.setProperty("--guard-progress",Math.max(0,Math.min(100,100*(1-d.remaining/ADVENTURE_GUARD_WINDOW_MS)))+"%");gb.title="模拟守势 L · 最后0.9秒消耗1点练习战意，等待真实计时结算；不伤害真实生命。";
  buttonState("combatGuard",d.armed?"🛡 守势已架起":d.precisionReady?"🛡 精准 L":d.canGuard?"🛡 练习 L":"🛡 等预警 L",actionLocked||!d.canGuard,()=>executePracticeDrill(c,"practiceGuard"));
  dodge.hidden=practice.level<2||d.active;document.body.classList.toggle("game-dodge-active",!dodge.hidden);dodge.title="安全模拟落点 · H：开始练习，最后0.9秒真正移动两格；不消耗实战冷却。";
  const practiceCue=dd.canDodge&&!heldKeys.size&&!keyPosition?({north:"↑ 向北",south:"↓ 向南",west:"← 向西",east:"→ 向东"}[dd.face]||null):null;
  if(practiceCue){dodge.dataset.dodgeFace=dd.face;dodge.setAttribute("aria-label",practiceCue+"闪避 · H（实际落点需重新核验）")}
  buttonState("combatDodge",dd.active?(dd.canDodge?(practiceCue?practiceCue+"闪避 · H":"闪避 · H"):"等待窗口 · H"):"闪避演练 · H",actionLocked||!(dd.active?dd.canDodge:dd.canStart),()=>adventureRequestDodge());
  return;
 }
 if(!m)return;
 $("combatZone").textContent=ADVENTURE_ZONES[m.zone].name+" · "+({patrolling:"巡逻中",engaged:"交战中",pursuing:"追击中",returning:"归位中",respawning:"重生等待"}[m.behavior]||"野外 PvE");$("combatDismiss").hidden=!adventureSelected;const lockCount=adventureLockCandidates(W,v).length;const cycle=$("combatCycle");cycle.disabled=actionLocked||!lockCount||!!adventureStrideAttack;const pair=adventureGroupDirections(W,v),pairSwitch=pair&&adventureCycleChoice(W,v,adventureSelected),pairTarget=pairSwitch?.id===pair?.activeId?pair?.active:pairSwitch?.id===pair?.nextId?pair?.next:null;cycle.textContent=pairTarget?(pairSwitch.id===pair.activeId?"锁来击":"换方向")+" T":(adventureSelected?"切换":"锁定")+" T";cycle.setAttribute("aria-label",pairTarget?"切换锁定至"+pairTarget+"敌人 T":"切换锁定目标 T");cycle.title=pairTarget?"只锁定"+pairTarget+"敌人，不自动攻击；X 解锁":"切换锁定目标 T";
 const activeTactics=v.tacticsView?.status==="active"?v.tacticsView:null;
 $("combatQuestSummary").dataset.untracked=String(trackedQuest==="off"&&!activeTactics);
 const task=$("combatQuestLabel"),baseTask=trackedQuest==="off"?(activeTactics?"":"未追踪任务 · U"):$("navLabel")?.textContent+" · "+$("navGoal")?.textContent,taskText=baseTask+(activeTactics?(baseTask?" · ":"")+adventureTacticsSummary(activeTactics):"");if(task.textContent!==taskText)task.textContent=taskText;task.title=activeTactics?.steps.filter(x=>!x.done).map(x=>x.hint).join("；")||"";
 const taskGo=$("combatQuestGo"),nav=navigation();taskGo.hidden=trackedQuest==="off"||!nav?.target||nav.path===null;taskGo.disabled=locked||$("navGo").disabled;taskGo.textContent=nav?.path?.length?"前往任务":nav?.target?.kind==="adventureMonster"?"选择目标":"任务互动";
 const threat=$("combatThreatStatus"),t=v.wildThreat,enemy=t&&v.monsters.find(a=>a.id===t.id),safeMark=adventureMarkEscaped(v,t,enemy),counterOpen=!!enemy?.counterBonus,groupDirections=adventureGroupDirections(W,v),threatText=(groupDirections?groupDirections.active+" · ":"")+(t&&enemy?(safeMark?"✓ "+enemy.name+" · 已离开标记，勿返回":t.phase==="windup"?"⚠ "+(adventureOuterRing(enemy,t)?"":enemy.name+" · ")+adventureThreatAttackLabel(enemy,t)+(adventureOuterRing(enemy,t)?" · 内移/外闪 H":adventureTideLine(enemy,t)?" · 侧闪 H":t.cross?" · 十字标记，斜角避开":adventureRuneCaster(enemy)?" · 固定落印":adventureThreatRadius(enemy)>1?" · 2格范围":"")+((adventureTideLine(enemy,t)||adventureOuterRing(enemy,t))?"":enemy.shellBreakReady?"预警 · 破招 K / 闪避":"预警 · 闪避/移动"):t.phase==="approach"?(t.foxRetreat?"灵狐退步蓄势 · 回扑":enemy.name+"正在"+(t.fury?"疾步":adventureRuneCaster(enemy)?ADVENTURE_RUNE_RHYTHM.move:ADVENTURE_RHYTHMS[enemy.kind].move)+"靠近"):counterOpen?enemy.trialShield?"✦ 回响试炼 · 反击破印":"✦ 回响守卫 · 反击机会 +"+enemy.counterBonus+"伤害":enemy.name+(enemy.skirmishReady?" · 冷却中，贴身可能后撤":enemy.foxRetreatReady?" · 冷却中，贴身可能退步":"攻击冷却中")):"")+(groupDirections?" · "+groupDirections.next+"另1只":"");if(threat.renderedText!==threatText){
  // The countdown also lives in the existing warning HUD so it remains
  // visible when the map clock is covered by touch controls near map edges.
  threat.renderedText=threatText;threat.textContent=threatText;
  if((t?.phase==="windup"||t?.foxRetreat||counterOpen)&&threatText){const timer=document.createElement("b");timer.className="combat-threat-timer";timer.setAttribute("aria-hidden","true");threat.append(timer)}
 }
 const timer=threat.querySelector(".combat-threat-timer"),warning=t&&enemy?adventureWarningPose(t,enemy,adventureWarningNow()):null;
 if(timer){const text=counterOpen||t?.foxRetreat?Math.max(0,(t.nextAt-adventureWarningNow())/1000).toFixed(1)+"秒":warning?warning.label+(t?.guardAt!==undefined?" · 守势":""):"同步中";if(timer.textContent!==text)timer.textContent=text}
 threat.dataset.danger=String(t?.phase==="windup"&&!safeMark);threat.dataset.safeMark=String(safeMark);threat.dataset.counterOpen=String(counterOpen);threat.dataset.guarded=String(t?.phase==="windup"&&!safeMark&&Number.isSafeInteger(t?.guardAt));
 const text=!m.alive?"已击败 · "+m.remaining+" 游戏分钟后重生":m.behavior==="returning"?"已脱战 · "+m.returnRemaining+"分后恢复巡逻":v.level<m.level?"需要 Lv."+m.level+"（当前 Lv."+v.level+"）":!m.near?"走到小怪相邻的合法格再挑战":m.eligible?"攻击 "+m.damage+" · 敌攻 "+m.retaliation:"攻击冷却中";
 const estimate=adventureCombatForecast(v,m),reward=adventureRewardForecast(W,v,m);
 const bossPhase=m.id==="moonKeeper"&&m.alive&&m.currentHP*2<=m.hp?'<div class="combat-detail adventure-danger">阶段二 · '+(t?.id===m.id&&t.cross?"月潮十字浪":"下一轮十字预警")+'</div>':m.kind==="skyWarden"&&m.alive&&m.currentHP*2<=m.hp?'<div class="combat-detail adventure-danger">阶段二 · '+(t?.id===m.id&&t.fury?"狂岚节奏":"下一轮预警提速")+'</div>':"";
 const instruction=adventureCombatInstruction(v,m,adventureSelected,defeatedLock),stats=$("combatStats"),markup='<div class="combat-name"><b>'+esc(m.name+(groupDirections&&m.id===groupDirections.activeId?' · '+groupDirections.active:groupDirections&&m.id===groupDirections.nextId?' · '+groupDirections.next:''))+'</b><span>Lv.'+m.level+'</span></div>'+(m.trialShield?adventureProgress(3-m.trialSeals,3,"monster","已破封印")+'<div class="combat-detail">回响封印 '+(3-m.trialSeals)+'/3 · 敌攻 '+m.retaliation+' HP</div>':adventureProgress(m.currentHP,m.hp,m.id==="guardian"?"monster shell-threshold":"monster",m.id==="guardian"?"晶壳守卫生命，半血线 "+Math.floor(m.hp/2):"小怪生命")+'<div class="combat-detail">小怪 HP '+m.currentHP+'/'+m.hp+' · '+esc(text)+'</div>')+'<div id="combatLockText" title="'+esc(instruction.detail)+'" aria-label="'+esc(instruction.text+"。"+instruction.detail)+'">'+esc(instruction.text)+'</div>' +bossPhase+adventureCombatIntelHTML(estimate,reward);
 if(stats.renderedHTML!==markup){stats.renderedHTML=markup;stats.innerHTML=markup}
 const focus=$("combatFocus"),focusMarkup=[1,2,3].map(i=>'<i class="'+(i<=v.focus?"charged":"")+'"></i>').join("")+'<span>'+v.focus+'/3</span>';
 if(focus.renderedHTML!==focusMarkup){focus.renderedHTML=focusMarkup;focus.innerHTML=focusMarkup;focus.setAttribute("aria-label","战意 "+v.focus+"/3")}
 // A transient busy/cooldown state must not force focus onto the map:
 // otherwise releasing Space could unintentionally act on the canvas. These
 // grouped controls stay focusable, expose aria-disabled, and recheck it
 // synchronously before the authoritative action.
 const approach=$("combatApproach");approach.hidden=!m.available||m.near;
 buttonState("combatApproach","靠近"+m.name,actionLocked||stride||!m.available||m.near,()=>requestAdventureInput(c,"approach",m.id));
 const powerTarget=adventureKeyboardTarget(W,v,adventureSelected,"powerStrike")||m;
 $("combatPower").title="蓄力斩对 "+powerTarget.name+"：消耗3战意，保持当前锁定模式。"+(powerTarget.id==="guardian"?"在当前预警结束前使其首次降至半血，可中断该次敌攻。":"");
 buttonState("combatPower",v.level<2?"🔒 蓄力 K · Lv.2":powerTarget.trialShield?"⚡ 蓄力 K · 封印":powerTarget.shellBreakReady?"✦ 破招 K":"⚡ 蓄力 K · "+(powerTarget.powerDamage+(powerTarget.counterBonus||0)),actionLocked||!(stride?powerTarget.available&&v.level>=2&&v.focus===ADVENTURE_FOCUS_MAX:powerTarget.powerEligible),()=>requestAdventureInput(c,"powerStrike",powerTarget.id));
 const guardButton=$("combatGuard"),guardTarget=adventureKeyboardTarget(W,v,adventureSelected,"guardStrike")||m,guardCue=adventureGuardCue(v,guardTarget,adventureWarningNow());guardButton.hidden=false;guardButton.dataset.guard=guardCue.state;guardButton.dataset.precision=guardCue.precision||"";guardButton.style.setProperty("--guard-progress",(guardCue.progress??0)+"%");
 guardButton.title="守势斩对 "+guardTarget.name+"：消耗1战意，预警最后0.9秒可用；"+(guardTarget.precisionGuardSupported?"最后0.45秒精准守势，实际接住来击可完全格挡；此前普通守势减半。":"实际来击减半。")+guardCue.reason;
 buttonState("combatGuard",guardCue.label,actionLocked||!guardTarget.guardEligible,()=>requestAdventureInput(c,"guardStrike",guardTarget.id));
 const retreat=$("combatRetreat"),retreatLength=v.retreatPath?.length||0;retreat.hidden=!retreatLength;buttonState("combatRetreat","撤出野区 · "+retreatLength+"格",actionLocked||stride||!retreatLength,()=>requestAdventureInput(c,"retreat"));
 const next=adventureNextTarget(W,v,m),nextButton=$("combatNext");nextButton.hidden=!next;
 buttonState("combatNext",next?"下一只："+next.name+(next.distance?" · "+next.distance+"格":" · 相邻"):"暂无其他目标",locked||!next,()=>runAdventureNext(c,m.id,next?.id));
 const rest=(!m.alive||v.hp*2<=v.maxHP)?adventureRestTarget(W,v):null,restButton=$("combatRest");restButton.hidden=!rest?.distance;
 buttonState("combatRest",rest?"回镇休整："+rest.name+" · "+rest.distance+"格":"回镇休整",locked||!rest?.distance,()=>adventureTravel(c,"rest:"+rest?.id));
 const meal=v.meals.preferred,mealButton=$("combatMeal");mealButton.hidden=!meal;mealButton.dataset.optional=String(v.hp*2>v.maxHP);$("combatIntelToggle").hidden=!(estimate&&!estimate.unsafe||reward&&!reward.blocked||meal&&v.hp*2>v.maxHP);
 buttonState("combatMeal",meal?meal.icon+" 食用"+meal.name+" · +"+meal.gain+" HP"+(quickMeal?.id===meal.id?" · R":""):"野外旅行餐",locked||!meal,()=>runAdventureAction(c,"eatMeal",meal?.id));


}
// Describe actual guard eligibility on the existing control. A countdown is
// only shown for the selected foe and a current server time sample.
function adventureGuardCue(v,m,now){
 const cue=(label,reason,state="idle")=>({label:"🛡 守势 L · "+label,reason,state});
 if(v.level<2)return cue("Lv.2","达到 Lv.2 后解锁");
 if(m.guardArmed)return {label:m.precisionGuardArmed?"🛡 精准守势":"🛡 守势已架起",reason:"等待该敌人的实际来击",state:"armed",...(m.precisionGuardArmed?{precision:"armed"}:{})};
 if(v.focus<1)return cue("缺战意","需要至少1点战意");
 if(!m.available||!m.alive)return cue("换目标","当前目标不可攻击，按 T 切换");
 if(!m.near)return cue("先靠近","必须实际位于目标相邻格");
 const t=v.wildThreat;
 if(t&&t.id!==m.id)return cue("切换 T","当前来袭者不是锁定的目标，按 T 切换");
 if(!t||t.phase!=="windup")return cue("等预警","等待该敌人真实蓄力");
 if(adventureRuneCaster(m)&&!m.dangerNear)return cue("已避开","当前固定落印不会命中你");
 if(m.guardEligible){
  if(m.precisionGuardSupported&&Number.isFinite(now)&&now>=t.lastAt&&now<t.nextAt){
   const left=t.nextAt-now,progress=Math.max(0,Math.min(100,100*(1-left/ADVENTURE_GUARD_WINDOW_MS)));
   if(m.precisionGuardReady)return {label:"🛡 精准 L",reason:"认证技巧：现在架起精准守势，实际接住基础近战攻击可完全格挡",state:"ready",precision:"ready",progress};
   if(left>ADVENTURE_PRECISION_GUARD_MS)return {label:"🛡 L · "+(Math.ceil((left-ADVENTURE_PRECISION_GUARD_MS)/100)/10).toFixed(1)+"s到精准",reason:"现在普通守势可用；绿段为精准窗口，仍需实际接住来击。",state:"ready",precision:"prepare",progress};
  }
  return cue("时机！","现在可架起守势","ready");
 }
 if(!Number.isFinite(now)||now<t.lastAt)return cue("同步中","等待服务器时钟同步");
 if(now>=t.nextAt)return cue("待结算","本次预警已截止");
 if(m.guardWindow&&v.cooldown>0)return cue("冷却 "+(Math.ceil(v.cooldown/100)/10).toFixed(1)+"s","普攻与守势共享攻击冷却");
 const wait=t.nextAt-now-ADVENTURE_GUARD_WINDOW_MS;
 if(wait>0)return cue((Math.ceil(wait/100)/10).toFixed(1)+"s后","等到预警的最后0.9秒再按 L");
 return cue("等预警","等待有效守势时机");
}
function adventureKeyboardTarget(w,v,selected,op){
 // A skill may target a real foe without creating a manual lock. K shares
 // the normal directional hit assist; L prioritizes the actual telegraph.
 if(!selected&&op==="powerStrike"){
  const ready=adventureFreeTarget(w,v,null,adventureSwingFacing());if(ready)return ready;
 }
 let m=adventureTargetModel(w,v,selected);
 if(op==="strike"&&!selected&&(!m?.available||!m.alive))m=adventureLockCandidates(w,v)[0]?.m||null;
 return m;
}
// A free swing does not require target selection. A manual lock may never
// silently turn into a different target, and the safe town is practice-only.
function adventureFreeTarget(w,v,lock,facing){
 if(!w?.player||!v?.zone)return null;
 const candidates=v.monsters.filter(m=>m.zone===v.zone.id&&m.alive&&m.available&&m.near&&m.behavior!=="returning");
 if(lock)return candidates.find(m=>m.id===lock)||null;
 const face=m=>{const dx=m.x-w.player.x,dy=m.y-w.player.y;return dx>0?"east":dx<0?"west":dy>0?"south":dy<0?"north":"east"};
 return candidates.sort((a,b)=>Number(face(b)===facing)-Number(face(a)===facing)||Number(b.id===v.wildThreat?.id)-Number(a.id===v.wildThreat?.id)||adventureDistance(a,w.player)-adventureDistance(b,w.player)||a.id.localeCompare(b.id))[0]||null;
}
// The victory receipt is local to this world, never inferred from a dead
// sprite or another traveler's activity. Keep the result/Next target visible
// until a fresh attack is deliberately requested; holding J does not retarget.
function adventureConfirmedDefeatedLock(v,lock,receipt){
 if(!lock||receipt?.target!==lock||receipt.victory!==true||!adventureContextCurrent(receipt))return false;
 const m=v?.monsters?.find(m=>m.id===lock);
 return !!m&&m.alive===false&&m.zone===v.zone?.id;
}
function adventureSwingFacing(){
 const vector=Array.from(heldKeys.values()).at(-1);
 return vector?vector[0]>0?"east":vector[0]<0?"west":vector[1]>0?"south":"north":renderPos.player?.pose?.facing||"south";
}
// The sword pose belongs to the player, but its brief trail belongs to
// the actual tile at which the authorized input was executed. Walking may
// resume immediately; it must not erase the already-started visual feedback.
function adventureSwingTrailFrame(s,w,now,epoch,mode,tile=32){
 if(!s||!w?.player||s.epoch!==epoch||s.mode!==mode||!Number.isInteger(s.x)||!Number.isInteger(s.y)||now<s.start||now-s.start>=ADVENTURE_SWING_MS)return null;
 const offset=Number.isFinite(s.offset)?Math.max(-14,Math.min(0,s.offset)):0;
 return {...s,drawX:(s.x+.5)*tile+offset,drawY:(s.y+.5)*tile-3,progress:(now-s.start)/ADVENTURE_SWING_MS};
}
function adventureSwingFrame(s,w,now,epoch,mode){
 const f=adventureSwingTrailFrame(s,w,now,epoch,mode);
 return f&&f.x===w.player.x&&f.y===w.player.y?f:null;
}
function adventureSwingRemaining(s,c,now){
 return s&&s.epoch===c.epoch&&s.mode===c.mode&&Number.isFinite(now)&&Number.isFinite(s.start)&&now>=s.start?Math.max(0,ADVENTURE_ATTACK_MS-(now-s.start)):0;
}
function adventureSwingCooldown(s,c,now){return adventureSwingRemaining(s,c,now)>0}
// Present the actual cooldown in the existing button, not a separate panel.
// Round remaining time upward so a disabled button never displays 0.0s.
function adventureRecoveryMeter(remaining,duration){
 if(!Number.isFinite(remaining)||!Number.isFinite(duration)||remaining<=0||duration<=0)return null;
 const ms=Math.min(remaining,duration);return {seconds:(Math.ceil(ms/100)/10).toFixed(1),progress:Math.floor(100*(duration-ms)/duration)};
}
function updateAdventureRecoveryMeter(button,meter){
 if(!meter){delete button.dataset.recovery;button.style.removeProperty("--recovery-progress");return}
 button.dataset.recovery="true";button.style.setProperty("--recovery-progress",meter.progress+"%");
}
// The HUD's ordinary 180ms interval is deliberately coarse. Refresh only
// the two recovery boundaries that change the attack button's meaning,
// re-reading current state rather than predicting damage or eligibility.
function cancelAdventurePrimaryRefresh(){
 if(adventurePrimaryRefresh){clearTimeout(adventurePrimaryRefresh.timer);adventurePrimaryRefresh=null}
}
function scheduleAdventurePrimaryRefresh(c,remaining,visible){
 if(!visible||document.hidden||!W||!Number.isFinite(remaining)||remaining<=0){cancelAdventurePrimaryRefresh();return}
 const delay=Math.max(1,Math.ceil(remaining>ADVENTURE_TAP_BUFFER_MS?remaining-ADVENTURE_TAP_BUFFER_MS:remaining)),now=performance.now(),due=now+delay;
 if(adventurePrimaryRefresh&&adventureContextCurrent(adventurePrimaryRefresh)&&adventurePrimaryRefresh.world===W&&Math.abs(adventurePrimaryRefresh.due-due)<=4)return;
 cancelAdventurePrimaryRefresh();
 const pending={epoch:c.epoch,mode:c.mode,world:W,due,timer:null};adventurePrimaryRefresh=pending;
 pending.timer=setTimeout(()=>{
  if(adventurePrimaryRefresh!==pending)return;
  adventurePrimaryRefresh=null;
  if(!adventureContextCurrent(pending)||pending.world!==W||document.hidden||!gameShellActive()||$("gameCombatControls")?.hidden||adventurePanelOpen||gameDrawer||mapView!=="follow"||$("quickDialog")?.open||$("newDialog")?.open||gameFarmContext||gameFishContext||gameCookContext)return;
  updateAdventureHUD();
 },delay);
}
async function executeAdventureFreeStrike(c,v,lock){
 // A target selected while a pulse or movement request was in flight
 // invalidates the old buffered attack rather than hitting the old lock.
 if(lock!==(adventureSelected||null))return false;
 const now=performance.now();if(v.cooldown>0||adventureSwingCooldown(adventureFreeSwing,c,now))return false;
 const receipt=typeof adventureEffect!=="undefined"?adventureEffect:null;
 // A fresh tap after our own confirmed victory is free combat again, but
 // no delayed/held input may silently redirect a still-explicit lock.
 if(c.repeat!==true&&lock&&lock===adventureSelected&&adventureConfirmedDefeatedLock(v,lock,receipt)){
  adventureSelected=null;lock=null;show("已击败 · 恢复自由挥剑");
 }
 const facing=c.facing||adventureSwingFacing(),m=adventureFreeTarget(W,v,lock,facing),practice=!m&&!lock&&v.practice?.canStrike?v.practice.dummy:null,aimTarget=m||practice,dx=aimTarget?aimTarget.x-W.player.x:0,dy=aimTarget?aimTarget.y-W.player.y:0;
 const aim=aimTarget?(dx>0?"east":dx<0?"west":dy>0?"south":dy<0?"north":"east"):facing;
 const previous=adventureFreeSwing,chain=adventureContextCurrent(previous)&&now-previous.start<=1250?(previous.chain%3)+1:1;
 adventureFreeSwing={epoch:c.epoch,mode:c.mode,x:W.player.x,y:W.player.y,facing:aim,start:now,chain,target:aimTarget?.id||null,offset:typeof adventureContactPlayerOffset==="function"?adventureContactPlayerOffset():0};
 updateAdventureHUD();
 // Empty swings are entirely local: no request, no invented damage, no
 // focus/XP/loot, no movement and no mutation of the current save.
 if(practice)return executeAdventurePractice(c,v,"practiceStrike",true);
 if(!m){if(lock&&!c.repeat)adventureInputFeedback(v,"strike",lock);return true}
 return runAdventureAction(c,"strike",m.id);
}
async function executePracticeDrill(c,op){
 if(!adventureContextCurrent(c)||adventureUILocked()||adventurePanelOpen||adventureSelected)return false;
 const v=adventureView(W,adventureControlNow()),d=v.practice?.drill;
 if(!v.practice?.safe||!d||!(op==="practiceDrillStart"?d.canStart:op==="practiceGuard"?d.canGuard:op==="practiceDrillSettle"?d.canSettle:op==="practiceDrillCancel"?d.active:false))return false;
 if(op==="practiceDrillStart")cancelAdventureKeyboard();
 const pending={...c,op};adventurePending=pending;updateAdventureHUD();
 try{return await act("adventure",{operation:op})}
 finally{if(adventurePending===pending)adventurePending=null;updateAdventureHUD()}
}
async function executePracticeDodge(c,op,direction="away"){
 if(!adventureContextCurrent(c)||adventureUILocked()||adventurePanelOpen||adventureSelected)return false;
 const v=adventureView(W,adventureControlNow()),d=v.practice?.dodgeDrill;
 if(!v.practice?.safe||!d||!(op==="practiceDodgeStart"?d.canStart:op==="practiceDodge"?d.canDodge&&adventurePracticeDodgePlan(W,direction):op==="practiceDodgeSettle"?d.canSettle:op==="practiceDodgeCancel"?d.active:false))return false;
 if(op==="practiceDodgeStart")cancelAdventureKeyboard();
 const pending={...c,op};adventurePending=pending;updateAdventureHUD();
 try{return await act("adventure",{operation:op,...(op==="practiceDodge"?{direction}:{})})}
 finally{if(adventurePending===pending)adventurePending=null;updateAdventureHUD()}
}
function maybePracticeDrillPulse(){
 if((W?.player?.adventurePracticeDrill?.startedAt===undefined&&W?.player?.adventurePracticeDodge?.startedAt===undefined)||document.hidden||adventureUILocked()||adventurePanelOpen)return;
 const now=performance.now();if(now-practiceDrillLastPulse<800)return;
 const p=adventureView(W,adventureControlNow())?.practice;if(!p?.drill?.canSettle&&!p?.dodgeDrill?.canSettle)return;
 practiceDrillLastPulse=now;const c={epoch:worldEpoch,mode:worldMode};return p.dodgeDrill.canSettle?executePracticeDodge(c,"practiceDodgeSettle"):executePracticeDrill(c,"practiceDrillSettle");
}
async function executeAdventurePractice(c,v,op,alreadySwing=false){
 if(!adventureContextCurrent(c)||adventureUILocked()||adventurePanelOpen||adventureSelected||!(op==="practicePower"?v.practice?.canPower:v.practice?.canStrike))return false;
 const d=v.practice.dummy,p=W.player,now=performance.now();
 if(!alreadySwing){
  if(adventureSwingCooldown(adventureFreeSwing,c,now))return false;
  const facing=d.x>p.x?"east":d.x<p.x?"west":d.y>p.y?"south":d.y<p.y?"north":adventureSwingFacing();
  adventureFreeSwing={epoch:c.epoch,mode:c.mode,x:p.x,y:p.y,facing,start:now,chain:3,target:d.id,offset:0};
 }
 const pending={...c,op};adventurePending=pending;updateAdventureHUD();
 try{return await act("adventure",{operation:op})}
 finally{if(adventurePending===pending)adventurePending=null;updateAdventureHUD()}
}
async function adventureFreeAttack(repeat=false,pointerId=null){
 if(!W)return false;
 const c={epoch:worldEpoch,mode:worldMode,facing:adventureSwingFacing(),repeat,...(pointerId!==null?{pointerId,pointerHold:repeat,keyboardInput:true}:{})};
 return requestAdventureInput(c,"freeStrike",adventureSelected||null);
}
function adventureCanBufferDodge(v){
 return !!v?.zone&&!v.dodgeCooldown&&["strike","powerStrike","guardStrike"].includes(adventurePending?.op)&&adventureContextCurrent(adventurePending);
}
async function adventureRequestDodge(override=null){
 if(!W)return false;
 const v=adventureView(W,adventureControlNow()),direction=override||(heldKeys.size?adventureSwingFacing():v.wildThreat?"away":adventureSwingFacing());
 if(v.practice?.safe&&!v.zone&&!v.practice.drill.active&&v.practice.level>=2){const d=v.practice.dodgeDrill,c={epoch:worldEpoch,mode:worldMode};return executePracticeDodge(c,d.active?"practiceDodge":"practiceDodgeStart",override||(heldKeys.size?adventureSwingFacing():"away"));}
 if(adventureCanBufferDodge(v)){
  if(adventureQuickDodge)return false;
  adventureQuickDodge={epoch:worldEpoch,mode:worldMode,keyboardInput:true,direction,expires:performance.now()+500};
  adventureKeyboardTap=null;return true;
 }
 return requestAdventureInput({epoch:worldEpoch,mode:worldMode},"dodge",direction);
}
async function executeAdventureDodge(c,v,direction){
 if(!v.zone||v.dodgeCooldown>0||!adventureDodgePlan(W,v,direction)){if(v.zone&&!v.dodgeCooldown)show("这个方向没有可闪避的合法格。");return false}
 const pending={...c};adventurePending=pending;updateAdventureHUD();
 try{return await act("adventure",{operation:"dodge",direction})}
 finally{if(adventurePending===pending)adventurePending=null;updateAdventureHUD()}
}
// One explicit serving; the same authoritative preference is rechecked
// when the button/key is handled. Never queue food through a battle pulse.
function adventureQuickMeal(v){return v?.meals?.preferred&&!v.wildThreat?v.meals.preferred:null}
async function adventureRequestMeal(c,expectedId=null){
 if(!adventureContextCurrent(c)||adventurePanelOpen||adventureUILocked()||adventureKeyboardHeld.size||adventureHeldAttack||adventureQueuedStrike||adventureStrideAttack)return false;
 const meal=adventureQuickMeal(adventureView(W,adventureControlNow()));if(!meal||expectedId!==null&&meal.id!==expectedId)return false;
 return runAdventureAction(c,"eatMeal",meal.id);
}
async function adventureRequestPotion(){
 if(!W)return false;
 return requestAdventureInput({epoch:worldEpoch,mode:worldMode},"potion");
}
// During a movement flush or server pulse, an explicit skill should not
// disappear behind an earlier normal swing. Safety actions remain highest.
function adventureIntentPriority(op){return op==="retreat"?5:op==="dodge"?4:op==="potion"?3:op==="guardStrike"?2:op==="powerStrike"||op==="practicePower"?1:0}
function adventureMayReplaceIntent(v,queued,op,id){
 if(!queued)return true;
 if(adventureIntentPriority(op)<=adventureIntentPriority(queued.op))return false;
 // Do not discard a valid queued action for an ineligible skill (e.g. L
 // before its actual timing window, K with insufficient battle focus).
 return !["powerStrike","guardStrike","practicePower"].includes(op)||adventureInputAllowed(v,op,id);
}
function adventureKeyEligible(m,op){
 return !!m&&(op==="powerStrike"?m.powerEligible:op==="guardStrike"?m.guardEligible:m.eligible);
}
function adventureInputAllowed(v,op,id){
 if(op==="dodge")return !!v.zone&&v.dodgeCooldown===0;
 if(op==="freeStrike")return v.cooldown===0&&(!v.practice?.safe||v.practice.cooldown===0);
 if(op==="practicePower")return !!v.practice?.canPower;
 if(op==="potion")return v.hp<v.maxHP&&v.potions>0;
 if(op==="retreat")return !!v.retreatPath?.length;
 const m=v.monsters.find(m=>m.id===id);
 return op==="approach"?!!m?.available&&!m.near:adventureKeyEligible(m,op);
}
function adventureInputFeedback(v,op,id){
 const m=v.monsters.find(m=>m.id===id);
 if(op==="retreat")return;
 if(op==="potion"){show(v.hp>=v.maxHP?"生命已满，不必饮用恢复药。":"没有恢复药，工坊可补货。");return}
 if(!m?.available||!m.alive){show("目标不可攻击，按 T 重新锁定。");return}
 if(!m.near){show("已锁定"+m.name+" · 移动到相邻格再攻击。");return}
 if(!m.eligible){show("攻击冷却中。");return}
 if(op==="guardStrike"&&v.level>=2&&v.focus>=1){show(m.guardArmed?"守势已架起，等待实际敌攻。":"守势斩请等当前敌人的预警最后0.9秒。");return}
 if(op!=="strike")show("技能尚未解锁或战意不足。");
}
async function executeAdventureInput(c,op,id){
 if(!adventureContextCurrent(c)||adventureUILocked()||adventurePanelOpen)return false;
 const skill=op==="powerStrike"||op==="guardStrike";
 if(skill&&Object.hasOwn(c,"skillLock")&&(c.skillLock!==(adventureSelected||null)||c.skillLock&&c.skillLock!==id))return false;
 const v=adventureView(W,adventureControlNow());
 if(op==="freeStrike")return executeAdventureFreeStrike(c,v,id);
 if(op==="practicePower")return executeAdventurePractice(c,v,op);
 if(op==="dodge")return executeAdventureDodge(c,v,id);
 if(!adventureInputAllowed(v,op,id)){adventureInputFeedback(v,op,id);return false}
 if(op==="retreat"||op==="approach")return adventureTravel(c,op==="retreat"?"retreat":id);
 if(op==="strike")adventureSelected=id;
 return runAdventureAction(c,op,id);
}
// A real accepted local buffer gets immediate visual acknowledgement; the
// actual attack, damage, cooldown and reward still wait for the server path.
function adventureShowQueuedAttack(op){
 if(op!=="freeStrike"||typeof $!=="function")return;
 const b=$("combatPrimary");if(!b?.dataset||b.hidden)return;
 b.dataset.input="queued";if(b.textContent!=="⚔ 已缓冲 · J")b.textContent="⚔ 已缓冲 · J";
}
async function requestAdventureInput(c,op,id){
 if(!adventureContextCurrent(c)||adventurePanelOpen||adventureUILocked({allowPulse:true,allowStride:true}))return false;
 const v=adventureView(W,adventureControlNow()),attack=["strike","powerStrike","guardStrike","freeStrike","practicePower","dodge","potion"].includes(op);
 if(op==="powerStrike"||op==="guardStrike"){
  const lock=adventureSelected||null;
  // Preserve the exact lock (including deliberately unlocked mode) across
  // movement flush and enemy pulse. Never retarget an already queued skill.
  if(Object.hasOwn(c,"skillLock")&&c.skillLock!==lock||lock&&lock!==id)return false;
  if(!Object.hasOwn(c,"skillLock"))c={...c,skillLock:lock};
 }
 if(op==="potion"&&!adventureInputAllowed(v,op,id)){adventureInputFeedback(v,op,id);return false}
 if(op==="dodge"&&(!v.zone||v.dodgeCooldown>0))return false;
 if(op==="practicePower"&&(!v.practice?.canPower||adventureSelected))return false;
 if(op==="freeStrike"&&v.practice?.safe&&(v.practice.drill?.active||v.practice.dodgeDrill?.active))return false;
 if(op==="freeStrike"&&(v.cooldown>0||v.practice?.safe&&v.practice.cooldown>0||adventureSwingCooldown(adventureFreeSwing,c,performance.now())))return false;
 // An explicitly valid higher-priority action cancels an unexecuted tap.
 if(typeof adventureKeyboardTap!=="undefined"&&adventureKeyboardTap&&["dodge","potion","retreat","guardStrike","powerStrike","practicePower"].includes(op)&&adventureInputAllowed(v,op,id))adventureKeyboardTap=null;
 // A directional hold is briefly paused to settle its actual server path.
 // One explicit attack is buffered; no predicted-coordinate hits.
 if(attack&&(heldKeys.size||keyPosition||keyboardSending)){
  if(adventureMayReplaceIntent(v,adventureStrideAttack,op,id)&&(op==="freeStrike"||op==="practicePower"||op==="dodge"||op==="potion"||v.monsters.some(m=>m.id===id&&m.available))){
   if(op==="strike")adventureSelected=id;adventureStrideAttack={...c,op,id,expires:performance.now()+1800};adventureShowQueuedAttack(op);if(typeof keyboardTick==="function")keyboardTick();return true;
  }
  return false;
 }
 if(adventurePulseInFlight){
  if(adventureInputAllowed(v,op,id)&&adventureMayReplaceIntent(v,adventureQueuedStrike,op,id)){adventureQueuedStrike={...c,op,id};adventureShowQueuedAttack(op);return true}
  return false;
 }
 return executeAdventureInput(c,op,id);
}
function adventureStridePending(){return !!adventureStrideAttack||adventureStrideCommit}
async function finishAdventureStride(){
 const queued=adventureStrideAttack;if(!queued||adventureStrideCommit)return;
 adventureStrideAttack=null;
 if(performance.now()>queued.expires||!adventureContextCurrent(queued)||document.hidden)return;
 adventureStrideCommit=true;
 try{await executeAdventureInput(queued,queued.op,queued.id)}
 finally{adventureStrideCommit=false;if(typeof keyboardTick==="function"&&heldKeys.size)keyboardTick()}
}
async function adventureKeyboardAction(op){
 const c={epoch:worldEpoch,mode:worldMode},v=adventureView(W,adventureControlNow()),m=adventureKeyboardTarget(W,v,adventureSelected,op);
 if(!m&&op==="powerStrike"&&v.practice?.safe&&!adventureSelected)return requestAdventureInput(c,"practicePower",null);
 if(!m&&op==="guardStrike"&&v.practice?.safe&&!adventureSelected){if(!v.practice.drill?.active){show("先明确开始格挡演练。");return false}return executePracticeDrill(c,"practiceGuard")}
 if(!m){show("附近没有可攻击目标，进入野区后按 T 锁定。");return false}
 if(op==="strike"&&m.available&&!m.near&&!heldKeys.size&&!keyPosition){adventureSelected=m.id;adventureInputFeedback(v,op,m.id);updateAdventureHUD();return false}
 return requestAdventureInput(c,op,m.id);
}
// The existing 850ms search stays unchanged while idle. A known active
// server phase can settle on the 180ms HUD tick once its real deadline
// arrives. At most one accelerated attempt per phase; a blocked movement
// or panel retries locally, and network/conflict retries use the old poll.
function adventureDuePulseStamp(w,now,epoch,mode){
 const t=w?.player?.adventure?.wildThreat;
 if(!t||!["approach","windup","recover"].includes(t.phase)||!Number.isSafeInteger(t.lastAt)||!Number.isSafeInteger(t.nextAt)||t.nextAt<=t.lastAt||!Number.isFinite(now)||now<t.nextAt||now-t.lastAt>ADVENTURE_PULSE_GAP_MS)return null;
 return [epoch,mode,t.id,t.phase,t.lastAt,t.nextAt].join(":");
}
function maybeAdventureDeadlinePulse(){
 if(adventurePulseInFlight||document.hidden)return;
 const stamp=adventureDuePulseStamp(W,adventureWarningNow(),worldEpoch,worldMode);
 if(!stamp||stamp===adventureFastPulseStamp)return;
 const pending=maybeAdventurePulse();
 // maybeAdventurePulse synchronously sets this only on a real dispatch.
 if(adventurePulseInFlight)adventureFastPulseStamp=stamp;
 return pending;
}
async function maybeAdventurePulse(){
 if(adventurePulseInFlight||adventurePanelOpen||adventureStridePending()||adventureUILocked())return false;
 const current=adventureControlNow(),v=adventureView(W,current);if(!v?.zone||!v.wildThreat&&!adventureThreatCandidate(W,v))return false;
 if(v.wildThreat&&current>=v.wildThreat.lastAt&&current<v.wildThreat.nextAt)return false;
 const c={epoch:worldEpoch,mode:worldMode};adventurePulseInFlight=true;
 try{return await act("adventure",{operation:"pulse"})}
 finally{
  adventurePulseInFlight=false;
  const queued=adventureQueuedStrike;adventureQueuedStrike=null;
  if(queued&&adventureContextCurrent(c)&&adventureContextCurrent(queued)&&!adventureStridePending())requestAdventureInput(queued,queued.op,queued.id);
 }
}
function adventureNativeFocus(e){
 const target=e.target,active=document.activeElement,selector='button,a[href],input,select,textarea,summary,[role="button"],[role="link"],[role="checkbox"],[role="radio"],[role="switch"],[contenteditable]:not([contenteditable="false"])';
 return !!(target?.closest?.(selector)||active?.closest?.(selector));
}
// Physical key state is independent of OS auto-repeat (or the browser's
// repeat setting). A single fresh press may be buffered for a short recovery
// window; a held key has no delayed action after release.
function adventureKeyboardContext(e=null,key="j"){
 if(!W||document.hidden||!gameShellActive()||mapView!=="follow"||adventurePanelOpen||gameDrawer||gameFarmContext||gameFishContext||gameCookContext||$("quickDialog").open||$("newDialog").open)return false;
 if(e?.ctrlKey||e?.metaKey||e?.altKey||e?.defaultPrevented)return false;
 const target=e?.target||document.activeElement;
 return !adventureNativeFocus({target})||(key!==" "&&!!target?.closest?.("#gameCombatControls,#gameCombatHUD"));
}
function cancelAdventureKeyboard(){
 adventureKeyboardHeld.clear();adventureKeyboardTap=null;adventureShiftIntent=null;adventureQuickDodge=null;
 if(adventureStrideAttack?.keyboardInput)adventureStrideAttack=null;
 if(adventureQueuedStrike?.keyboardInput)adventureQueuedStrike=null;
}
// Keyboard, short touch/mouse presses and native assistive button clicks
// share one bounded explicit tap slot. It never becomes an unlimited queue.
// A tap already accepted in the final 300ms may land just before a render
// frame crosses its deadline. Permit at most 48ms of frame scheduling grace
// only near that deadline; the actual cooldown and action validations remain.
function adventureTapExpiry(c,now){
 const v=adventureView(W,adventureControlNow()),remaining=Math.max(v.cooldown||0,v.practice?.safe?v.practice.cooldown||0:0,adventureFreeSwing?adventureSwingRemaining(adventureFreeSwing,c,now):0);
 return now+ADVENTURE_TAP_BUFFER_MS+(remaining>=ADVENTURE_TAP_BUFFER_MS-48&&remaining<=ADVENTURE_TAP_BUFFER_MS?48:0);
}
function adventureButtonAttackTap(pointerId=null){
 if($("gameCombatControls").hidden||!adventureKeyboardContext({target:$("combatPrimary")},"j"))return false;
 const c={epoch:worldEpoch,mode:worldMode,keyboardInput:true,buttonInput:true,key:"j",pointerId,lock:adventureSelected||null,facing:adventureSwingFacing()};c.expires=adventureTapExpiry(c,performance.now());adventureKeyboardTap=c;
 adventureKeyboardAttackTick();return true;
}
function adventureKeyAttackDown(key,e){
 if(!adventureKeyboardContext(e,key))return false;
 e.preventDefault();
 if(e.repeat||adventureKeyboardHeld.has(key))return true;
 const c={epoch:worldEpoch,mode:worldMode,keyboardInput:true,key,lock:adventureSelected||null,facing:adventureSwingFacing()};c.expires=adventureTapExpiry(c,performance.now());
 adventureKeyboardHeld.set(key,c);adventureKeyboardTap=c;adventureKeyboardAttackTick();
 return true;
}
function adventureQuickDodgeTick(){
 const intent=adventureQuickDodge;if(!intent)return;
 if(!adventureContextCurrent(intent)||performance.now()>intent.expires||!adventureKeyboardContext(null,"shift")||!adventureZoneAt(W.player)){adventureQuickDodge=null;return}
 if(adventureUILocked({allowPulse:true,allowStride:true})||adventureStridePending())return;
 adventureQuickDodge=null;requestAdventureInput(intent,"dodge",intent.direction);
}
function adventureKeyboardAttackTick(){
 if(adventureQuickDodge){adventureQuickDodgeTick();return}
 if(!adventureKeyboardHeld.size&&!adventureKeyboardTap)return;
 const held=[...adventureKeyboardHeld.values()].at(-1),tap=adventureKeyboardTap,now=performance.now();
 const target=tap?.buttonInput?{target:$("combatPrimary")}:null;
 if(tap?.buttonInput&&$("gameCombatControls").hidden||!adventureKeyboardContext(target,tap?.key||held?.key)){cancelAdventureKeyboard();return}
 if(tap&&(!adventureContextCurrent(tap)||now>tap.expires||tap.lock!==(adventureSelected||null)))adventureKeyboardTap=null;
 if(held&&!adventureContextCurrent(held)){cancelAdventureKeyboard();return}
 const input=adventureKeyboardTap||held;if(!input)return;
 // A priority dodge/potion or a previous real action should never be
 // displaced by a repeated sword input.
 if(adventureStridePending()||adventureQueuedStrike||adventurePending||adventureUILocked({allowPulse:true,allowStride:true}))return;
 if(adventureSwingCooldown(adventureFreeSwing,input,now))return;
 const v=adventureView(W,adventureControlNow());if(v.cooldown>0||v.practice?.safe&&(v.practice.cooldown>0||v.practice.drill?.active||v.practice.dodgeDrill?.active))return;
 const explicit=!!adventureKeyboardTap;adventureKeyboardTap=null;
 const c={epoch:worldEpoch,mode:worldMode,keyboardInput:true,keyboardHold:!explicit,repeat:!explicit,facing:explicit?input.facing:adventureSwingFacing(),...(explicit&&input.buttonInput&&input.pointerId!==null?{pointerId:input.pointerId,pointerHold:false}:{})};
 requestAdventureInput(c,"freeStrike",explicit?input.lock:adventureSelected||null);
}
function adventureCancelShiftChord(e){
 if(!adventureShiftIntent)return;
 const key=e.key.toLowerCase(),vector=DIRECTIONS[key];
 if(e.ctrlKey||e.metaKey||e.altKey||key!=="shift"&&!vector){adventureShiftIntent=null;return}
 if(vector)adventureShiftIntent.direction=vector[0]>0?"east":vector[0]<0?"west":vector[1]>0?"south":"north";
}
function adventureDodgeKeyboardAvailable(){if(!W?.player)return false;if(adventureZoneAt(W.player))return true;const p=adventureView(W,adventureControlNow())?.practice;return !!(p?.safe&&p.level>=2&&!p.drill.active)}
function adventureArmShift(e){
 if(!adventureKeyboardContext(e,"shift")||!adventureDodgeKeyboardAvailable())return false;
 if(e.repeat||adventureShiftIntent)return true;
 adventureShiftIntent={epoch:worldEpoch,mode:worldMode,direction:heldKeys.size?adventureSwingFacing():null};
 // Modifier keydown itself must remain native. Shift+Tab/other chords
 // cancel the intent before their normal browser behavior happens.
 return true;
}
function adventureKeyboardRelease(e){
 const key=e.key.toLowerCase();
 if(adventureKeyboardHeld.delete(key)&&!adventureKeyboardHeld.size){
  if(adventureStrideAttack?.keyboardHold)adventureStrideAttack=null;
  if(adventureQueuedStrike?.keyboardHold)adventureQueuedStrike=null;
 }
 if(key!=="shift")return;
 const intent=adventureShiftIntent;adventureShiftIntent=null;
 if(intent&&adventureContextCurrent(intent)&&adventureKeyboardContext(e,"shift")&&adventureDodgeKeyboardAvailable())adventureRequestDodge(intent.direction);
}
function clearAdventureLock(){
 if(!adventureSelected)return false;
 adventureSelected=null;adventureKeyboardTap=null;
 canvas.focus({preventScroll:true});updateAdventureHUD();return true;
}
function handleAdventureKey(key,e){
 if(e.defaultPrevented||!gameShellActive())return false;
 if((key==="escape"||key==="f"&&(adventurePanelContext?.workshop||adventurePanelContext?.market||adventurePanelContext?.camp||adventurePanelContext?.chart))&&adventurePanelOpen){e.preventDefault();if(key!=="f"||!e.repeat)closeAdventurePanel({focus:true});return true}
 if((key==="t"||key==="tab"&&!e.shiftKey&&document.activeElement===canvas)&&!adventurePanelOpen&&!gameDrawer&&!adventureNativeFocus(e)){
  if(!W||adventureUILocked({allowPulse:true,allowStride:true})||adventureStridePending()||!adventureLockCandidates(W,adventureView(W,adventureControlNow())).length)return false;
  e.preventDefault();if(!e.repeat)cycleAdventureTarget();return true;
 }
 if(key==="p"&&!adventurePanelOpen&&!gameDrawer&&W&&(!adventureNativeFocus(e)||e.target?.closest?.("#gameCombatControls,#gameCombatHUD"))&&!adventureUILocked({allowPulse:true,allowStride:true})){
  e.preventDefault();if(!e.repeat)adventureRequestPotion();return true;
 }
 if(key==="r"&&adventureKeyboardContext(e,"r")&&adventureQuickMeal(adventureView(W,adventureControlNow()))&&!adventureUILocked()){
  e.preventDefault();if(!e.repeat)adventureRequestMeal({epoch:worldEpoch,mode:worldMode});return true;
 }
 // A right-hand non-modifier key next to J/K/L can initiate the same
 // dodge on keydown. Shift release remains available for native chords.
 if(key==="h"&&adventureKeyboardContext(e,"h")&&adventureDodgeKeyboardAvailable()){
  e.preventDefault();if(!e.repeat){adventureShiftIntent=null;adventureRequestDodge()}return true;
 }
 if(key==="shift")return adventureArmShift(e);
 if(key==="x"&&adventureSelected&&adventureKeyboardContext(e,"x")&&!adventureStridePending()&&!adventurePending){
  e.preventDefault();if(!e.repeat)clearAdventureLock();return true;
 }
 if(["j","k","l"].includes(key)&&!adventurePanelOpen&&!gameDrawer&&W&&(key==="j"||adventureZoneAt(W.player)||!$("gameCombatHUD").hidden)){
  const ownControl=e.target?.closest?.("#gameCombatControls,#gameCombatHUD");
  if(adventureNativeFocus(e)&&!ownControl)return false;
  if(key==="j")return adventureKeyAttackDown(key,e);
  e.preventDefault();if(!e.repeat)adventureKeyboardAction(key==="k"?"powerStrike":"guardStrike");return true;
 }
 if(key===" ")return adventureKeyAttackDown(key,e);
 if((key==="q"||key==="g")&&!adventurePanelOpen&&!gameDrawer&&!$("gameCombatHUD").hidden){
  if(adventureNativeFocus(e))return false;
  e.preventDefault();if(!e.repeat&&!adventureUILocked()){const op=key==="q"?"powerStrike":"guardStrike",m=adventureKeyboardTarget(W,adventureView(W,adventureControlNow()),adventureSelected,op);if(m&&(key==="q"?m.powerEligible:m.guardEligible))requestAdventureInput({epoch:worldEpoch,mode:worldMode},op,m.id)}return true;
 }
 return false;
}
// Visual feedback follows only a successful action response at the actual
// local traveler's tile, and is never reconstructed from a public event log.
function adventureMealEffectReceipt(j,epoch,mode,start){
 const a=j?.adventureMealEffect,p=j?.world?.player;
 if(!a||!p||!Object.hasOwn(ADVENTURE_MEAL_HP,a.itemId)||!Number.isSafeInteger(a.gain)||a.gain<1||a.gain>ADVENTURE_MEAL_HP[a.itemId]||!Number.isInteger(a.x)||!Number.isInteger(a.y)||a.x!==p.x||a.y!==p.y)return null;
 return {itemId:a.itemId,gain:a.gain,x:a.x,y:a.y,epoch,mode,start};
}
function adventureMealEffectFrame(effect,w,now,epoch,mode,reduced=false){
 if(!effect||!w?.player||effect.epoch!==epoch||effect.mode!==mode||effect.x!==w.player.x||effect.y!==w.player.y||!Number.isFinite(now)||now<effect.start||now-effect.start>=1000)return null;
 const progress=(now-effect.start)/1000;
 return {itemId:effect.itemId,gain:effect.gain,alpha:reduced?1:1-progress*.8,lift:reduced?0:Math.round(progress*14),showPlate:reduced||progress<.65};
}
function adventureMealLabelX(x,width,view,combatVisible){
 // On a small screen the left battle HUD can cover the above-avatar
 // label. Keep the bowl on the player and shift just the recovery number.
 if(width>=600||!combatVisible||!view?.scale||view.scale<=0)return x;
 const low=7+Math.min(205,width*.58)+38,high=width-38;
 if(low>high)return x;
 const screen=view.ox+(x-view.x)*view.scale,clear=Math.max(low,Math.min(high,screen));
 return view.x+(clear-view.ox)/view.scale;
}
function drawAdventureFieldMeal(g,x,y,size,pose,now){
 const f=adventureMealEffectFrame(adventureMealEffect,W,now,worldEpoch,worldMode,reducedMotion.matches);
 if(!f||pose?.moving||mapView!=="follow"||adventurePanelOpen)return;
 g.save();g.globalAlpha=f.alpha;
 if(f.showPlate){
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(size,size);
  if(f.itemId==="honeyBread"){rect(g,7,-6,7,5,"#714b38");rect(g,8,-8,5,6,"#dda65e");rect(g,9,-7,3,2,"#f9df9b")}
  else{rect(g,6,-9,9,3,"#f0d6a1");rect(g,7,-6,7,3,"#c28c5f");rect(g,8,-3,5,2,"#62487b");rect(g,8,-10,5,1,"#f7e3ae");if(!reducedMotion.matches){rect(g,9,-13,1,2,"#e9f5d8");rect(g,12,-15,1,2,"#d9ebd5")}}
  g.restore();
 }
 g.font="bold 14px sans-serif";g.textAlign="center";g.lineWidth=3;g.strokeStyle="#234a43";g.fillStyle="#bcffae";const label="+"+f.gain+" HP",lx=adventureMealLabelX(x,canvas.width,camera,!$("gameCombatHUD").hidden);g.strokeText(label,lx,y-52-f.lift);g.fillText(label,lx,y-52-f.lift);
 g.restore();
}
// Render a potion only from a successful, consistent server receipt.
// Unlike the meal pose, the actual recovery number can follow a walking avatar.
function adventurePotionEffectReceipt(j,epoch,mode,start){
 const a=j?.adventurePotionEffect,p=j?.world?.player;
 if(!a||!p||![a.gain,a.before,a.after,a.potions,a.x,a.y].every(Number.isSafeInteger)||a.gain<1||a.gain>18||a.before<1||a.after-a.before!==a.gain||a.potions<0||a.potions>8||a.x!==p.x||a.y!==p.y||p.adventure?.hp!==a.after||p.adventure?.potions!==a.potions)return null;
 return {...a,epoch,mode,start};
}
function adventurePotionEffectFrame(f,w,now,epoch,mode,reduced=false){
 if(!f||!w?.player||f.epoch!==epoch||f.mode!==mode||!Number.isFinite(now)||now<f.start||now-f.start>=900)return null;
 const progress=(now-f.start)/900;
 return {gain:f.gain,alpha:reduced?1:1-progress*.8,lift:reduced?0:Math.round(progress*15),bottle:reduced||progress<.55};
}
function drawAdventurePotion(g,x,y,size,pose,now){
 const f=adventurePotionEffectFrame(adventurePotionEffect,W,now,worldEpoch,worldMode,reducedMotion.matches);
 if(!f||mapView!=="follow"||adventurePanelOpen)return;
 g.save();g.globalAlpha=f.alpha;
 if(f.bottle&&!pose?.moving){
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(size,size);
  rect(g,7,-9,7,8,"#24485b");rect(g,8,-8,5,6,"#8dd9bb");rect(g,9,-11,3,3,"#cfeee2");rect(g,8,-12,5,2,"#bc976a");rect(g,9,-7,1,3,"#f4ffe6");g.restore();
 }
 g.font="bold 14px sans-serif";g.textAlign="center";g.lineWidth=3;g.strokeStyle="#234a43";g.fillStyle="#bcffae";
 const label="+"+f.gain+" HP",lx=adventureMealLabelX(x,canvas.width,camera,!$("gameCombatHUD").hidden);
 g.strokeText(label,lx,y-52-f.lift);g.fillText(label,lx,y-52-f.lift);g.restore();
}
function captureAdventureEffect(j){
 adventureMoveReceipt=null;
 const movement=j.adventureMovement;
 if(movement&&typeof movement==="object"){
  adventureMoveReceipt={world:j.world,routes:movement.routes};
  const escaped=Array.isArray(movement.disengaged)?movement.disengaged.filter(id=>Object.hasOwn(ADVENTURE_MONSTERS,id)):[];
  if(escaped.length){
   if(escaped.includes(adventureSelected))adventureSelected=null;
   show("安全脱战 · "+escaped.map(id=>ADVENTURE_MONSTERS[id].name).join("、")+" 正在归位，未获得战斗奖励。");
  }
 }
 if(j.relocated){cancelAdventureKeyboard();adventurePracticeImpact=null;practiceDrillImpact=null;adventurePotionEffect=null;adventureDodgeEffect=null;adventureHeldAttack=null;adventureFreeSwing=null;adventureSelected=null;adventureEffect=null;adventureMealEffect=null;adventureHostileEffect=null;adventureQueuedStrike=null;adventureStrideAttack=null;closeAdventurePanel()}
 const dodge=j.dodge;
 if(dodge&&dodge.from&&dodge.to&&[dodge.from.x,dodge.from.y,dodge.to.x,dodge.to.y].every(Number.isInteger)&&adventureDistance(dodge.from,dodge.to)>=1&&adventureDistance(dodge.from,dodge.to)<=2&&j.world?.player?.x===dodge.to.x&&j.world?.player?.y===dodge.to.y)adventureDodgeEffect={...dodge,start:performance.now(),epoch:worldEpoch,mode:worldMode};
 const hostile=j.adventureThreatEffect;if(hostile&&!hostile.defeat&&Object.hasOwn(ADVENTURE_MONSTERS,hostile.target)&&Number.isSafeInteger(hostile.damage)&&(hostile.damage>0||hostile.damage===0&&hostile.guarded===true&&Number.isSafeInteger(hostile.blocked)&&hostile.blocked>0)&&Number.isInteger(hostile.x)&&Number.isInteger(hostile.y))adventureHostileEffect={...hostile,epoch:worldEpoch,mode:worldMode,start:performance.now()};
 const meal=adventureMealEffectReceipt(j,worldEpoch,worldMode,performance.now());if(meal)adventureMealEffect=meal;
 const potion=adventurePotionEffectReceipt(j,worldEpoch,worldMode,performance.now());if(potion)adventurePotionEffect=potion;
 const hit=j.adventurePracticeEffect,d=ADVENTURE_PRACTICE_DUMMY;
 if(hit&&hit.x===d.x&&hit.y===d.y&&Number.isSafeInteger(hit.damage)&&hit.damage>0&&Number.isSafeInteger(hit.hits)&&j.world?.player?.adventurePractice?.hits===hit.hits)adventurePracticeImpact={...hit,fromX:j.world.player.x,fromY:j.world.player.y,epoch:worldEpoch,mode:worldMode,start:performance.now()};
 const drill=j.adventurePracticeDrillEffect,dr=j.world?.player?.adventurePracticeDrill;
 if(drill&&drill.x===d.x&&drill.y===d.y&&["guard","precise","miss"].includes(drill.result)&&dr?.attempts===drill.attempts&&dr.lastResult===drill.result)practiceDrillImpact={...drill,epoch:worldEpoch,mode:worldMode,start:performance.now()};
 const a=j.adventureEffect; // An explicit lock remains explicit after a kill.
 if(a&&Object.hasOwn(ADVENTURE_MONSTERS,a.target)&&Number.isSafeInteger(a.damage)&&a.damage>=0&&Number.isSafeInteger(a.counter)&&a.counter>=0)
  adventureEffect={...a,fromX:j.world?.player?.x,fromY:j.world?.player?.y,epoch:worldEpoch,mode:worldMode,start:performance.now()};
}
function clearAdventureMapLabels(){
 if(practiceDummyLabel)practiceDummyLabel.hidden=true;
 for(const el of [...adventureMapLabels.values(),...adventureZoneLabels.values(),...ruinsSurveyLabels.values(),...islandChartMapLabels.values()])el.hidden=true;if(typeof starCampLabel!=="undefined"&&starCampLabel)starCampLabel.hidden=true;
}
// The optional minimap uses the same current personal adventure snapshot
// as combat, not decorative spawn points or other travelers' encounters.
let adventureMiniWorld=null,adventureMiniData=null,adventureMiniTracking=false;
function adventureMiniMapModel(w,patrolTracking=false){
 if(!w?.player)return null;
 const v=adventureView(w);
 const markers=v.monsters.filter(m=>m.alive).map(m=>({id:m.id,zone:m.zone,x:m.x,y:m.y,state:m.behavior==="returning"?"returning":m.behavior==="engaged"||m.behavior==="pursuing"?"active":"idle",...(patrolTracking&&adventureDailyPatrolTarget(v.dailyPatrolView,m)?{patrol:true}:{})}));
 const zones=Object.values(ADVENTURE_ZONES).map(z=>({...z,count:markers.filter(m=>m.zone===z.id).length}));
 const active=markers.filter(m=>m.state==="active").length,returning=markers.filter(m=>m.state==="returning").length;
 const patrol=markers.filter(m=>m.patrol).length;
 return {markers,zones,active,returning,summary:"野怪 "+markers.length+" · 交战 "+active+" · 归位 "+returning+(patrol?" · 巡护 "+patrol:""),description:zones.map(z=>z.name+" Lv."+z.level+" "+z.count+"只").join("；")+"；交战 "+active+"只，归位 "+returning+"只"+(patrol?"；青色外框为巡护目标 "+patrol+"只":"")};
}
function currentAdventureMiniMap(w){
 const tracking=trackedQuest==="dailyPatrol";
 if(adventureMiniWorld!==w||adventureMiniTracking!==tracking){adventureMiniWorld=w;adventureMiniTracking=tracking;adventureMiniData=adventureMiniMapModel(w,tracking)}
 return adventureMiniData;
}
function drawAdventureMiniMap(g,data,mw,mh,worldWidth,worldHeight,tile=32){
 if(!data)return;
 const sx=mw/worldWidth,sy=mh/worldHeight;
 g.save();g.lineWidth=1;
 for(const z of data.zones){
  const x=z.minX*tile*sx,y=z.minY*tile*sy,w=(z.maxX-z.minX+1)*tile*sx,h=(z.maxY-z.minY+1)*tile*sy;
  g.globalAlpha=.20;g.fillStyle=z.color;g.fillRect(x,y,w,h);g.globalAlpha=.90;g.strokeStyle=z.color;g.strokeRect(x+.5,y+.5,w-1,h-1);
 }
 g.globalAlpha=1;
 for(const m of data.markers){
  const x=(m.x+.5)*tile*sx,y=(m.y+.5)*tile*sy,r=m.state==="active"?3.1:2.4;
  g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();
  g.fillStyle=m.state==="active"?"#ff765e":"#f5b658";g.strokeStyle=m.state==="returning"?"#b8ebba":"#382b2b";
  if(m.state!=="returning")g.fill();g.stroke();
  if(m.patrol){g.strokeStyle="#8eefd4";g.strokeRect(x-r-1.6,y-r-1.6,2*r+3.2,2*r+3.2)}
 }
 g.restore();
}
function updateAdventureMiniMap(g,w,mw,mh,worldWidth,worldHeight,tile){
 const data=currentAdventureMiniMap(w);drawAdventureMiniMap(g,data,mw,mh,worldWidth,worldHeight,tile);
 const summary=$("miniAdventureSummary");if(summary&&data&&summary.textContent!==data.summary)summary.textContent=data.summary;
 const image=$("miniMap"),label="实时全镇小地图，点击或聚焦后按方向键只移动视野"+(data?"；"+data.description:"");
 if(image&&image.getAttribute("aria-label")!==label)image.setAttribute("aria-label",label);
}
function adventureLabelEntries(){
 return [...Array.from(adventureMapLabels,([id,el])=>({id:"monster:"+id,el,priority:el.classList.contains("selected")?76:54})),...Array.from(adventureZoneLabels,([id,el])=>({id:"wild:"+id,el,priority:24})) ,...(practiceDummyLabel?[{id:"practiceDummy",el:practiceDummyLabel,priority:36}]:[]),...Array.from(ruinsSurveyLabels,([id,el])=>({id:"ruins:"+id,el,priority:38})),...Array.from(islandChartMapLabels,([id,el])=>({id:"islandChart:"+id,el,priority:el.classList.contains("selected")?84:41})),...(typeof starCampLabel!=="undefined"&&starCampLabel?[{id:"starCamp",el:starCampLabel,priority:starCampLabel.classList.contains("selected")?86:42}]:[])].filter(a=>!a.el.hidden);
}
function adventureMapPosition(el,x,y,margin=10){
 const sx=camera.ox+(x-camera.x)*camera.scale,sy=camera.oy+(y-camera.y)*camera.scale;
 el.hidden=sx<margin||sx>canvas.width-margin||sy<margin||sy>canvas.height-margin;
 if(!el.hidden){el.style.left="clamp(48px, "+(sx/canvas.width*100).toFixed(2)+"%, calc(100% - 48px))";el.style.top=(sy/canvas.height*100).toFixed(2)+"%"}
}
// Original stone route connects the four real survey points. It is
// decorative paving on legal ground, never a pathfinding override.
const RUINS_SURVEY_PAVING=Object.freeze([[72,10],[72,11],[72,12],[71,12],[70,12],[69,12],[72,13],[72,14],[72,15],[73,15],[72,16],[72,17],[72,18],[71,18],[70,18]].map(([x,y])=>Object.freeze({x,y})));
function ruinsSurveyPavingRects(x,y,season){
 if(!mapPassable(x,y)||!RUINS_SURVEY_PAVING.some(p=>p.x===x&&p.y===y))return [];
 const winter=season==="winter",out=[],add=(x,y,w,h,color)=>out.push({x,y,w,h,color}),seed=(x*17+y*23)%5;
 add(2,2,28,28,winter?"#b0c6cb":"#819fab");add(3,3,26,3,winter?"#d3e1e3":"#a8c0c7");add(3,15,26,2,"#607b8b");
 add(12+seed,3,2,12,"#678795");add(19-seed,17,2,12,"#678795");add(5,22,5,1,"#c5d7d7");return out;
}
function ruinsSurveyBeaconRects(lit,now,reduced=false){
 if(!lit)return [];
 const out=[{x:2,y:2,w:28,h:2,color:"#efd78f"},{x:2,y:28,w:28,h:2,color:"#efd78f"},{x:2,y:3,w:2,h:25,color:"#efd78f"},{x:28,y:3,w:2,h:25,color:"#efd78f"},{x:13,y:-5,w:6,h:5,color:"#ffe7a0"},{x:15,y:-10,w:2,h:5,color:"#fff5cf"}];
 if(!reduced&&Number.isFinite(now)){const f=Math.floor(now/150)%4;out.push({x:5+(f%2)*2,y:-3-f,w:2,h:2,color:"#f9dfa0"},{x:25-(f%2)*2,y:-6+f,w:2,h:2,color:"#ffefbd"})}
 return out;
}
function ruinsSurveyLabelPoint(site,player,cam,viewWidth,tile=32){
 const x=site.x*tile+tile/2,y=site.y*tile-7;
 if(!player||player.x!==site.x||player.y!==site.y-1||!Number.isFinite(cam?.scale)||cam.scale<=0)return {x,y};
 const sx=c=>cam.ox+(c-cam.x)*cam.scale,offset=32;
 const fits=c=>sx(c)>=48&&sx(c)<=viewWidth-48;
 return {x:fits(x+offset)?x+offset:fits(x-offset)?x-offset:x,y};
}
// Local original pixel tablets: dark stones become luminous only when
// this traveler's actual read or completion is persisted. Other travelers
// cannot unlock or light our own record.
function ruinsSurveyPixelRects(id,lit,console=false){
 const out=[],add=(x,y,w,h,color)=>out.push({x,y,w,h,color}),ink=lit?"#f7e5a3":"#7695a4",stone=lit?"#9eb9bc":"#718b9b";
 add(2,25,28,5,"#526a78");add(6,22,20,5,"#8aa1ac");
 if(console){add(4,14,24,9,"#526579");add(7,10,18,6,stone);add(10,7,12,4,ink);add(14,3,4,9,ink);add(10,6,12,3,ink);if(lit){add(13,0,6,3,"#fff4d2");add(8,4,2,2,"#e8ce93");add(22,4,2,2,"#e8ce93")}}
 else{add(9,4,14,19,"#4f6577");add(11,5,10,15,stone);add(9,3,14,3,"#a4b9c4");
  if(id==="wind"){add(12,9,7,2,ink);add(15,13,6,2,ink);add(12,16,4,2,ink)}
  else if(id==="moon"){add(12,8,4,11,ink);add(15,8,5,2,ink);add(15,17,5,2,ink)}
  else{add(15,7,2,12,ink);add(11,12,10,2,ink);add(13,9,6,2,ink);add(13,15,6,2,ink)}
 }
 return out;
}
function drawRuinsSurveyMap(g,w,now=0){
 if(!w?.player)return;
 if(ruinsSurveyMapWorld!==w){ruinsSurveyMapWorld=w;ruinsSurveyMapView=ruinsSurveyView(w);ruinsSurveyMapTrial=ruinsSurveyMapView.status==="complete"?adventureView(w).echoTrial:null;}
 const v=ruinsSurveyMapView,points=[...v.sites,{...v.console,id:"console",read:v.status==="complete",canRead:v.canClaim,near:v.nearConsole}];
 for(const s of points){
  const xx=s.x*T,yy=s.y*T;for(const p of ruinsSurveyPixelRects(s.id,s.read,s.id==="console"))rect(g,xx+p.x,yy+p.y,p.w,p.h,p.color);
  if(s.id==="console")for(const p of ruinsSurveyBeaconRects(s.read,now,reducedMotion.matches))rect(g,xx+p.x,yy+p.y,p.w,p.h,p.color);
  if(s.canRead){g.save();g.strokeStyle="#f1d68c";g.lineWidth=2;g.strokeRect(xx+3,yy+2,T-6,T-4);g.restore()}
  let el=ruinsSurveyLabels.get(s.id);if(!el){el=document.createElement("button");el.type="button";el.className="actor-name ruins-survey-label";el.onclick=e=>{e.stopPropagation();if(!el.hidden&&!el.classList.contains("collision-hidden"))travelRuinsSurvey(s.id)};$("mapLabels").append(el);ruinsSurveyLabels.set(s.id,el)}
  const console=s.id==="console",trial=console&&ruinsSurveyMapTrial,detail=trial?.status==="complete"?"试炼徽记 ✓":trial?.status==="active"?(trial.near&&trial.canPause?"暂歇试炼":"试炼 "+trial.progress+"/3"):trial?.status==="paused"?(trial.waiting?"暂歇 "+trial.progress+"/3 · 等守卫恢复":trial.near&&trial.canResume?"继续试炼":"暂歇 "+trial.progress+"/3"):trial?.status==="available"?(trial.waiting?"等待守卫恢复":trial.near&&trial.canStart?"开启试炼":"可选试炼"):s.read?(console?"已点亮":"已记录"):v.status==="locked"?"击败守卫后开启":v.status==="blocked"?"凭证待核验":console?"纹路 "+v.count+"/"+v.total:s.canRead?"F 勘测":"未记录",label=(s.read?"✓ ":"◇ ")+s.name+(console||s.canRead?" · "+detail:"");
  if(el.textContent!==label)el.textContent=label;
  el.title=s.name+" · "+detail+(s.canRead?"，就地点击或 F":s.near?"，当前位置已抵达":"，点击只前往相邻格");el.setAttribute("aria-label",el.title);el.classList.toggle("selected",s.canRead);const anchor=ruinsSurveyLabelPoint(s,w.player,camera,canvas.width,T);adventureMapPosition(el,anchor.x,anchor.y,12);
  if(mapView!=="follow")el.hidden=true;
 }
}
// Ground decoration only: low, deterministic pixels inside real walkable
// tiles. Paths keep their original material and blocked forest stays intact.
function adventureTerrainRects(x,y,season,road=false){
 if(!mapPassable(x,y))return [];
 const z=adventureZoneAt({x,y});if(!z)return [];
 const seed=(x*37+y*71)%101,out=[],winter=season==="winter";
 const add=(kind,x,y,w,h,color)=>out.push({kind,x,y,w,h,color});
 const themes={
  grove:{base:["#729865","#6d9362","#749960"],shade:"#577f55",light:"#a2bc76",bright:"#dbd59a",winter:"#bacdc0"},
  dusk:{base:["#697e83","#71838a","#647989"],shade:"#4f6675",light:"#9b9bbc",bright:"#d3b7e0",winter:"#bcc6d5"},
  reef:{base:["#ccb994","#d3c19e","#c7b69a"],shade:"#91a6a0",light:"#83b9ba",bright:"#c8e6d9",winter:"#c3d1ca"},
  highland:{base:["#8e91a6","#9294a5","#9994ac"],shade:"#696980",light:"#baaccd",bright:"#eee0bd",winter:"#c9cbdc"},
  ruins:{base:["#839ba6","#8c9fa9","#77929f"],shade:"#526b7e",light:"#b5cdd0",bright:"#b7f0e6",winter:"#c5d5df"},
  mirrorCoast:{base:["#6b9aaa","#7da9b8","#6f93af"],shade:"#456980",light:"#b2d8dc",bright:"#f4edcf",winter:"#c4d6e1"},
  starIsle:{base:["#c9bfa2","#d8cba9","#c4baa4"],shade:"#8794a1",light:"#a4cfce",bright:"#ffedb0",winter:"#d0dce2"}
 },theme=z.id==="starIsle"?(x<=63?{base:["#aebdbd","#bac7c5","#a9b6bf"],shade:"#82969d",light:"#bbdcdb",bright:"#e9f5df",winter:"#cddce1"}:x>=70?{base:["#a09fb1","#b0aebb","#aba4b5"],shade:"#79788f",light:"#c0b9d6",bright:"#ffdda7",winter:"#d0d0e2"}:themes.starIsle):themes[z.id];
 if(!road)add("base",0,0,32,32,winter?theme.winter:theme.base[seed%3]);
 // Keep road centers clear. All features are 1–5 pixel ground marks,
 // not large trees, boulders, pickup icons, or collision geometry.
 const count=road?2:z.id==="starIsle"?2+seed%2:4;
 for(let i=0;i<count;i++){
  const px=road?(i?24:3):3+(seed+i*11)%24,py=3+(seed*3+i*7)%24;
  if(z.id==="grove"){
   add("moss",px,py,5,2,theme.shade);add("moss",px+1,py-1,3,2,theme.light);
   if(!road&&i===0&&!winter){add("petal",px+2,py-2,1,3,theme.bright);add("petal",px+1,py-1,3,1,theme.bright)}
  }else if(z.id==="dusk"){
   add("shadow",px,py+1,4,2,theme.shade);add("heather",px+1,py-1,2,3,theme.light);
   if(!road&&i%2===0&&!winter)add("heather",px+1,py-2,2,1,theme.bright);
  }else if(z.id==="highland"){
   add("slate",px,py+1,5,2,theme.shade);add("wind-rune",px+1,py-1,3,1,theme.light);
   if(!road&&i%2===0)add("wind-rune",px+2,py-2,4,1,theme.bright);
  }else if(z.id==="mirrorCoast"){
   add("tide-arc",px,py+2,5,1,theme.shade);add("mirror-glint",px+2,py,3,1,theme.light);if(!road&&i%2===0)add("moon-pearl",px+1,py-2,2,2,theme.bright);
  }else if(z.id==="starIsle"){
   add("star-sand",px,py+2,5,2,theme.shade);add("frost-crystal",px+1,py-1,3,3,theme.light);if(!road&&i===0&&seed%3===0){add("star-glint",px+2,py-3,1,5,theme.bright);add("star-glint",px,py-1,5,1,theme.bright)}
  }else if(z.id==="ruins"){
   add("chipped-brick",px,py,5,3,theme.shade);add("chipped-brick",px,py,4,1,theme.light);
   if(!road&&i%2===0){add("echo-rune",px+1,py-2,3,1,theme.bright);add("echo-rune",px+2,py-3,1,3,theme.bright)}
  }else{
   add("sand",px,py+1,5,2,theme.shade);add("crystal",px+1,py-1,3,3,theme.light);
   if(!road&&i===0){add("crystal",px+2,py-3,1,3,theme.bright);add("crystal",px+3,py-1,2,1,theme.bright)}
  }
  if(winter)add("frost",px,Math.max(0,py-2),2,1,"#e6ebdf");
 }
 return out;
}
// South island coast art follows the exact collision boundary. Every
// blocked tile is sea, including outer map columns, never decorative land.
function starIslandShoreRects(x,y){
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=MAP_CONFIG.width||y<42||y>=MAP_CONFIG.height)return [];
 const walk=mapPassable(x,y),bridge=walk&&x===71&&y<=43,seed=(x*17+y*29)%97,out=[];
 if(bridge)return out;
 const add=(kind,x,y,w,h,color)=>out.push({kind,x,y,w,h,color});
 if(!walk){
  add("sea",0,0,32,32,"#43869a");
  if(seed%3!==0)add("wave",3+seed%7,5+seed%7,16,2,"#80b7bf");
  if(seed%5===0)add("wave",7,21,12,2,"#9dcbd0");
 }
 // Tile-local wet strand / foam only on a genuine land-sea interface.
 const edge=(dx,dy,rect,inner)=>{
  if(x+dx<0||x+dx>=MAP_CONFIG.width||y+dy<40||y+dy>=MAP_CONFIG.height)return;
  const adjacent=mapPassable(x+dx,y+dy);
  if(adjacent===walk)return;
  if(walk){add("wet-sand",...rect,"#c6b390");add("sand-rim",...inner,"#ead5aa")}
  else{add("foam",...rect,"#9dcbd0");if(seed%2===0)add("foam",...inner,"#80b7bf")}
 };
 edge(-1,0,[0,0,2,32],[2,4,1,24]);edge(1,0,[30,0,2,32],[29,4,1,24]);edge(0,-1,[0,0,32,2],[4,2,24,1]);edge(0,1,[0,30,32,2],[4,29,24,1]);
 return out;
}
// Only the latest authoritative threat phase can animate a windup. At the
// deadline we wait for the actual pulse instead of predicting a hit.
function adventureWarningPose(threat,m,now,reduced=false){
 if(!m?.alive||!Object.hasOwn(ADVENTURE_RHYTHMS,m.kind)||!threat||threat.id!==m.id||threat.phase!=="windup"||m.behavior==="returning"||!Number.isSafeInteger(threat.lastAt)||!Number.isSafeInteger(threat.nextAt)||threat.nextAt<=threat.lastAt||threat.nextAt-threat.lastAt>ADVENTURE_PULSE_GAP_MS)return null;
 const pose=adventureOuterRing(m,threat)?"星汐外环聚能":adventureTideLine(m,threat)?"潮光直刺蓄势":threat.cross&&m.id==="moonKeeper"?"月潮十字聚能":adventureRuneCaster(m)?"雾纹定印":threat.fury&&m.kind==="skyWarden"?"狂岚聚能":{slime:"压身蓄跳",bat:"展翼俯冲",crab:"张钳蓄力",guardian:"晶核聚能",fox:"岚尾蓄势",skyWarden:"岚核凝聚",wisp:"聚雾生火",ruinSentinel:"共鸣环蓄能",mirrorScuttler:"镜甲张钳",tidePhantom:"潮光聚势",moonKeeper:"月潮聚能",frostSnail:"霜壳蓄势",starShade:"星砂聚势",starColossus:"星汐聚能"}[m.kind];
 if(!Number.isFinite(now))return {id:m.id,kind:m.kind,rune:adventureRuneCaster(m),pose,progress:1,amount:1,remaining:null,waiting:false,label:"同步中"};
 if(now<threat.lastAt||now-threat.lastAt>ADVENTURE_PULSE_GAP_MS)return null;
 const progress=adventureThreatProgress(threat,now),remaining=Math.max(0,threat.nextAt-now),amount=reduced?1:.35+.65*progress;
 return {id:m.id,kind:m.kind,rune:adventureRuneCaster(m),pose,progress,amount,remaining,guarded:Number.isSafeInteger(threat.guardAt)&&threat.guardAt>=threat.lastAt&&threat.guardAt<threat.nextAt,waiting:remaining===0,label:remaining>0?(Math.ceil(remaining/100)/10).toFixed(1)+"秒":"待结算"};
}
// A wide warning's map clock stays beside the foe, not above the
// traveler's name two tiles below it. The independent HUD clock remains
// visible even when neither side has safe space.
function adventureWarningClockPoint(x,y,width,wide,player,cam,viewWidth){
 if(!wide)return {x,y:y+29};
 if(!Number.isFinite(cam?.scale)||cam.scale<=0||!Number.isFinite(viewWidth)||viewWidth<=0)return null;
 const half=width/2,lo=cam.x+(4-cam.ox)/cam.scale,hi=cam.x+(viewWidth-4-cam.ox)/cam.scale;
 const clear=p=>!player||Math.abs(p.x-player.x)>half+34/cam.scale||Math.abs(p.y-(player.y-20))>9+12/cam.scale;
 return [{x:x+half+22,y:y+7},{x:x-half-22,y:y+7}].find(p=>p.x-half>=lo&&p.x+half<=hi&&clear(p))||null;
}
function drawAdventureWarningClock(g,x,y,warning,player=null){
 if(!warning||mapView!=="follow")return;
 const text=warning.label;
 g.save();g.font="bold 12px sans-serif";g.textAlign="center";g.textBaseline="middle";const ww=Math.ceil(g.measureText(text).width)+12;
 const point=adventureWarningClockPoint(x,y,ww,["ruinSentinel","moonKeeper","starColossus"].includes(warning.kind)||warning.rune,player,camera,canvas.width);if(!point){g.restore();return}
 const xx=Math.round(point.x),yy=Math.round(point.y);
 g.fillStyle="#523b34";g.fillRect(xx-ww/2,yy-9,ww,18);g.strokeStyle=warning.guarded?"#abedc8":warning.waiting?"#f7cf8c":"#ffa88b";g.lineWidth=1;g.strokeRect(xx-ww/2,yy-9,ww,18);
 g.fillStyle="#ffdfb4";g.fillText(text,xx,yy);g.restore();
}
function drawAdventureMonster(g,m,x,y,now,warning=null){
 g.save();g.translate(Math.round(x),Math.round(y));
 const bob=reducedMotion.matches||warning?0:Math.round(Math.sin(now/260+m.x)*1.4),scale=mapView==="overview"?Math.max(1.1,.8/camera.scale):1.25;g.scale(scale,scale);
 const charge=warning?.amount||0;
 rect(g,-11,10,22,3,"#38534075");g.save();g.translate(0,bob);
 if(warning&&m.kind==="slime"){g.translate(0,Math.round(charge*5));g.scale(1+charge*.24,1-charge*.32)}
 if(warning&&(m.kind==="guardian"||m.kind==="skyWarden"||m.kind==="ruinSentinel"||m.kind==="moonKeeper"||m.kind==="starColossus"))g.translate(0,Math.round(charge*3));
 if(m.kind==="slime"){
  rect(g,-10,-2,20,11,"#36594d");rect(g,-8,-7,16,15,"#70a95f");rect(g,-6,-9,12,4,"#9bc974");rect(g,-10,2,20,5,"#83c36b");rect(g,-5,-3,3,4,"#243e43");rect(g,3,-3,3,4,"#243e43");rect(g,-4,-3,1,1,"#f4ffe4");rect(g,4,-3,1,1,"#f4ffe4");rect(g,-2,3,4,2,"#d3e2ab");
 }else if(m.kind==="bat"){
  const wing=Math.round(charge*7);rect(g,-15,-9-bob-wing,9,4,warning?"#ab8ebc":"#76628c");rect(g,-14,-5-wing,10,6,"#514765");rect(g,6,-9-bob-wing,9,4,warning?"#ab8ebc":"#76628c");rect(g,4,-5-wing,10,6,"#514765");rect(g,-5,-8,10,13,"#736181");rect(g,-5,-12,3,5,"#514765");rect(g,2,-12,3,5,"#514765");rect(g,-3,-4,2,2,"#f8d98b");rect(g,2,-4,2,2,"#f8d98b");
 }else if(m.kind==="crab"){
  const claw=Math.round(charge*6);for(const side of [-1,1]){rect(g,side*10-3,4,6,3,"#456f72");rect(g,side*10-2,7,4,2,"#456f72");rect(g,side*(12+Math.round(charge*2))-3,-6-claw,7,6,warning?"#cfad7b":"#76ad9d");rect(g,side*(13+Math.round(charge*2))-2,-8-claw,3,3,warning?"#f4dfad":"#a1d4b8")}
  rect(g,-9,-5,18,13,"#315761");rect(g,-7,-8,14,13,"#70acaf");rect(g,-4,-8,5,5,"#b9e1d2");rect(g,-7,-2,3,3,"#31474b");rect(g,4,-2,3,3,"#31474b");rect(g,-2,3,4,2,"#c4d9ab");
 }else if(m.kind==="fox"){
  const tail=Math.round(charge*5);rect(g,7,-7-tail,11,5,"#574e78");rect(g,13,-10-tail,5,5,"#b8a4d0");rect(g,-10,-6,19,12,"#6b5c8d");rect(g,-8,-8,14,12,"#b7a0d5");rect(g,-11,-12,9,9,"#8b72ba");rect(g,-10,-14,3,5,"#e6d1f0");rect(g,-4,-14,3,5,"#e6d1f0");rect(g,-10,-7,3,2,"#fff0b4");rect(g,-7,3,4,7,"#514d72");rect(g,4,3,4,7,"#514d72");rect(g,-10,-3,6,3,"#f0e4ec");
 }else if(m.kind==="skyWarden"){
  const arm=Math.round(charge*6),ink=m.currentHP*2<=m.hp?(warning?"#ffe1a3":"#e5a2a2"):warning?"#f7dd9a":"#b8bce8";rect(g,-11,-12,22,22,"#4c4e70");rect(g,-8,-15,16,15,"#908bb3");rect(g,-15,-9-arm,7,16,"#6c658f");rect(g,8,-9-arm,7,16,"#6c658f");rect(g,-7,8,6,6,"#50476d");rect(g,1,8,6,6,"#50476d");rect(g,-4,-6,8,8,ink);rect(g,-2,-9,4,14,"#f3e8db");rect(g,-6,-13,2,3,ink);rect(g,4,-13,2,3,ink);rect(g,-10,-2,4,2,ink);rect(g,6,-2,4,2,ink);
 }else if(m.kind==="wisp"){
  const flare=Math.round(charge*4),rune=m.castMode==="rune",core=warning?"#ffe1a3":rune?"#ffe49b":"#c4fff0";rect(g,-8,-6,16,10,rune?"#6b517e":"#526f8c");rect(g,-6,-10-flare,12,13+flare,rune?"#b28fc8":"#84bec9");rect(g,-3,-13-flare,6,4,rune?"#eed6a0":"#b0e4e0");if(rune){rect(g,-11,-7-flare,3,3,"#e2bf75");rect(g,8,-7-flare,3,3,"#e2bf75");}rect(g,-5,4,10,4,"#7095b0");rect(g,-8,-1,3,4,"#a6ced9");rect(g,5,-1,3,4,"#a6ced9");rect(g,-3,-5,6,6,core);rect(g,-1,-4,2,3,"#33536a");rect(g,-2,6,4,5,"#729bb0");
 }else if(m.kind==="mirrorScuttler"){
  const claw=Math.round(charge*5),shell=warning?"#ffe2b0":"#aaedf0";for(const side of [-1,1]){rect(g,side*11-3,5,6,4,"#385b76");rect(g,side*(13+Math.round(charge*2))-3,-7-claw,7,7,"#82b7c8");rect(g,side*13-2,-9-claw,4,3,shell)}rect(g,-10,-6,20,13,"#385b76");rect(g,-8,-9,16,13,"#70a4c4");rect(g,-6,-8,12,4,shell);rect(g,-3,-12,6,8,"#eaf9f1");rect(g,-5,1,3,3,"#24394e");rect(g,3,1,3,3,"#24394e");
 }else if(m.kind==="tidePhantom"){
  const arc=Math.round(charge*4),core=warning?"#ffeeaf":"#c7fff3";rect(g,-6,-14,12,21,"#526b94");rect(g,-4,-17,8,9,"#a5d8dc");rect(g,-10,-8-arc,5,12,"#75b6c5");rect(g,5,-8-arc,5,12,"#75b6c5");rect(g,-3,-8,6,8,core);rect(g,-9,7,4,3,"#aecfd2");rect(g,5,7,4,3,"#aecfd2");rect(g,-1,-14,2,3,"#38516f");
 }else if(m.kind==="moonKeeper"){
  const arm=Math.round(charge*6),core=warning?"#fff0bc":"#baf8ef";rect(g,-12,-12,24,21,"#405c7b");rect(g,-9,-16,18,15,"#7295b6");rect(g,-16,-10-arm,7,17,"#679cb7");rect(g,9,-10-arm,7,17,"#679cb7");rect(g,-10,7,7,8,"#3d587a");rect(g,3,7,7,8,"#3d587a");rect(g,-5,-4,10,10,"#31566a");rect(g,-3,-8,6,13,core);rect(g,-7,-3,14,4,core);rect(g,-8,-17,16,3,"#e3e9d7");rect(g,-8,-13,4,3,"#e8eadd");rect(g,4,-13,4,3,"#e8eadd");
 }else if(m.kind==="frostSnail"){
  const h=Math.round(charge*4);rect(g,-12,4,24,7,"#647d86");rect(g,-11,-7,18,12,"#587f92");rect(g,-8,-12,14,17,"#b0dfe4");rect(g,-5,-13,7,4,"#f3ffe7");rect(g,-6,-8,8,7,"#749fb2");rect(g,-4,-6,4,3,warning?"#ffdc89":"#d4f1e4");rect(g,7,-3-h,7,10+h,"#93c7b7");rect(g,8,-6-h,2,5,"#dcf9d6");rect(g,12,-5-h,2,4,"#dcf9d6");rect(g,10,1-h,2,2,"#405264");
 }else if(m.kind==="starShade"){
  const lift=Math.round(charge*5),core=warning?"#ffdd8d":"#fff2b8";rect(g,-8,-11,16,14,"#60668c");rect(g,-5,-17,10,18,"#9291b4");rect(g,-12,-5-lift,5,12,"#b8a9c9");rect(g,7,-5-lift,5,12,"#b8a9c9");rect(g,-3,-8,6,6,core);rect(g,-1,-11,2,12,core);rect(g,-6,4,3,7,"#7386a3");rect(g,3,4,3,7,"#7386a3");rect(g,-1,-15,2,2,"#fcf6d4");
 }else if(m.kind==="starColossus"){
  const arm=Math.round(charge*6),core=warning?"#fff1ae":"#ffda91";rect(g,-13,-13,26,24,"#6c6487");rect(g,-10,-17,20,15,"#9caabd");rect(g,-17,-9-arm,7,19,"#8899aa");rect(g,10,-9-arm,7,19,"#8899aa");rect(g,-10,9,8,6,"#575d77");rect(g,2,9,8,6,"#575d77");rect(g,-6,-7,12,13,"#575d77");rect(g,-2,-10,4,18,core);rect(g,-7,-2,14,4,core);rect(g,-11,-17,22,3,"#fff1cc");rect(g,-9,-12,4,3,core);rect(g,5,-12,4,3,core);
 }else if(m.kind==="ruinSentinel"){
  const arm=Math.round(charge*5),core=warning?"#fff0bd":"#a9eee8";rect(g,-12,-10,24,19,"#415467");rect(g,-9,-14,18,16,"#718d9b");rect(g,-11,-15,22,4,"#a7c2c7");rect(g,-16,-7-arm,7,14,"#526c80");rect(g,9,-7-arm,7,14,"#526c80");rect(g,-15,-8-arm,5,3,core);rect(g,10,-8-arm,5,3,core);rect(g,-10,6,7,8,"#405b6c");rect(g,3,6,7,8,"#405b6c");rect(g,-5,-6,10,10,"#30465d");rect(g,-3,-8,6,14,core);rect(g,-7,-1,14,4,core);rect(g,-1,-3,2,8,"#ecfff3");rect(g,-8,-12,4,2,"#d2edf1");rect(g,4,-12,4,2,"#d2edf1");
 }else{
  rect(g,-10,-12,20,20,"#465b68");rect(g,-7,-15,14,9,"#78919a");rect(g,-11,-11,5,14,"#687f88");rect(g,7,-11,5,14,"#687f88");rect(g,-7,7,5,5,"#40545e");rect(g,2,7,5,5,"#40545e");rect(g,-4,-8,8,7,warning?"#e7b576":"#8fd6cb");rect(g,-2,-10,4,11,warning?"#fff1b2":"#b9f1e0");if(warning){const halo=Math.round(charge*3);rect(g,-3-halo,-7,2,2,"#ffe3a2");rect(g,2+halo,-7,2,2,"#ffe3a2")}rect(g,-4,-13,2,2,"#fbe0ad");rect(g,2,-13,2,2,"#fbe0ad");
 }
 g.restore();
 if(m.behavior==="pursuing"){rect(g,-2,-31,4,6,"#eeaa72");rect(g,-2,-23,4,2,"#eeaa72")}
 else if(m.behavior==="returning"){rect(g,-4,-29,8,3,"#a3dbac");rect(g,-4,-26,3,5,"#a3dbac");rect(g,2,-26,4,1,"#a3dbac")}
 if(m.trialShield){g.save();g.strokeStyle=m.counterBonus?"#ffe2a1":"#8fcee8";g.lineWidth=2;g.strokeRect(-19,-17,38,32);for(let i=0;i<3;i++){rect(g,-10+i*8,-24,5,5,i<m.trialSeals?"#ffe1a3":"#4c6675");}g.restore()}
 else{rect(g,-11,-20,22,4,"#263b38");rect(g,-10,-19,Math.max(1,Math.round(20*m.currentHP/m.hp)),2,"#e5ae63")}g.restore();
}
// Same-cell contact is legal in legacy saves. Separate the two sprite
// anchors within that cell, without moving either authoritative position.
// Fade in as their rendered feet reach the shared cell; overview stays exact.
function adventureCombatCameraBias(previous,width,active,reduced=false,wide=false,fox=false){
 // Narrow touch screens need extra clearance for same-tile contact spread.
 const target=active&&width<=680?(width<=480?(fox?96:wide?80:52):(wide||fox?36:24)):0,delta=target-previous;
 return reduced||Math.abs(delta)<.5?target:previous+delta*.2;
}
function adventureCombatCameraAnchor(p,zoom,width,cssWidth,active,threat=null){
 const fox=threat?.id==="fox2"&&Number.isSafeInteger(W?.player?.adventure?.enemies?.fox2?.hp)&&W.player.adventure.enemies.fox2.hp>0&&W.player.adventure.enemies.fox2.hp*2<=ADVENTURE_MONSTERS.fox2.hp;
 adventureMobileBias=adventureCombatCameraBias(adventureMobileBias,cssWidth,active,reducedMotion.matches,adventureCommittedThreat({id:adventureRenderedTarget},threat),fox);
 return {...p,x:p.x-adventureMobileBias*width/Math.max(1,cssWidth)/zoom};
}
// Actual committed enemy coordinate, not a forecast or an invented camera target.
let adventureDesktopTargetWorld=null,adventureDesktopTargetValue=null;
function adventureDesktopCameraTarget(w){
 if(adventureDesktopTargetWorld===w)return adventureDesktopTargetValue;
 adventureDesktopTargetWorld=w;adventureDesktopTargetValue=null;
 const r=w?.player?.adventure,t=r?.wildThreat,base=t&&ADVENTURE_MONSTERS[t.id],saved=base&&r.enemies?.[base.id];if(!base||!saved||!Number.isSafeInteger(saved.hp)||saved.hp<=0)return null;
 const p=adventureMapWorld===w?adventureMapView?.monsters.find(m=>m.id===base.id):null,point=p||adventureSavedPosition(base,saved);
 // Reuse the authoritative legal mark geometry (including remote rune aim).
 // Cache with the world snapshot, never traverse paths per rendered frame.
 const marks=t.phase==="windup"?adventureThreatTiles({...base,x:point.x,y:point.y},t).map(q=>({x:q.x*T+T/2,y:q.y*T+T/2,extent:T/2})):[];
 return adventureDesktopTargetValue={x:point.x*T+T/2,y:point.y*T+T/2,extent:26,marks};
}
function adventureContactLayout(player,visual,monsters,positions,follow,tile=32){
 const none={player:0,monsterId:null,monster:0};
 if(!follow||!player||!visual)return none;
 // A tall boss also overlaps the traveler portrait on vertically adjacent
 // cells. Keep the same bounded visual spread, only when feet settle.
 const m=monsters.find(m=>m.alive&&m.x===player.x&&m.y===player.y)||monsters.find(m=>m.alive&&m.x===player.x&&Math.abs(m.y-player.y)===1&&["guardian","skyWarden","ruinSentinel","moonKeeper","starColossus"].includes(m.kind));
 if(!m)return none;
 const pos=positions[m.id],cx=(player.x+.5)*tile,cy=(player.y+.5)*tile,mx=(m.x+.5)*tile,my=(m.y+.5)*tile;
 if(!pos)return none;
 const distance=Math.max(Math.abs(visual.x-cx),Math.abs(visual.y-cy),Math.abs(pos.x-mx),Math.abs(pos.y-my));
 const spread=Math.round(14*Math.max(0,1-distance/12));
 return spread?{player:-spread,monsterId:m.id,monster:spread}:none;
}
function adventureContactPlayerOffset(){return adventureContactFrame?.world===W?adventureContactFrame.player:0}
function adventureContactMonsterOffset(id){return adventureContactFrame?.world===W&&adventureContactFrame.monsterId===id?adventureContactFrame.monster:0}
function adventureMonsterAt(px,py){
 if(!W||!gameShellActive()||mapView==="resident")return null;
 const monsters=(adventureMapView||adventureView(W,adventureControlNow()))?.monsters||[];
 return monsters.map(m=>{const pos=adventureRenderPosition(m,performance.now()),dx=px-pos.x-adventureContactMonsterOffset(m.id),dy=py-pos.y;return {m,dx,dy}}).filter(({dx,dy})=>Math.abs(dx)<=16&&Math.abs(dy)<=16).sort((a,b)=>a.dx*a.dx+a.dy*a.dy-b.dx*b.dx-b.dy*b.dy)[0]?.m||null;
}
// A confirmed hit can visually turn the avatar, without changing saved
// coordinates or walking orientation. Stale, moved or relocated hits do not.
function adventureStrikePose(p,pose,hit,now,current){
 const skill=hit?.power===true&&hit?.guard!==true?"power":hit?.guard===true&&hit?.power!==true?"guard":null,duration=skill==="power"?340:skill==="guard"?280:220;
 if(!current||!p||!pose||pose.seated||pose.moving||!hit||hit.defeat||hit.damage<=0||!Number.isFinite(hit.start)||now<hit.start||now-hit.start>=duration||p.x!==hit.fromX||p.y!==hit.fromY||!Number.isInteger(hit.x)||!Number.isInteger(hit.y))return pose;
 const dx=hit.x-p.x,dy=hit.y-p.y;if(Math.abs(dx)+Math.abs(dy)>1)return pose;
 const facing=dx>0?"east":dx<0?"west":dy>0?"south":dy<0?"north":"east";
 return {...pose,facing,attack:true,attackProgress:(now-hit.start)/duration,...(skill?{skill}:{})};
}
function currentAdventureStrikePose(w,pose,now){
 const swing=adventureSwingFrame(adventureFreeSwing,w,now,worldEpoch,worldMode);
 if(swing&&!pose?.seated&&!pose?.moving)return {...pose,facing:swing.facing,attack:true,attackProgress:swing.progress,freeSwing:true,chain:swing.chain};
 return adventureStrikePose(w?.player,pose,adventureEffect,now,adventureContextCurrent(adventureEffect));
}
// Original pixel layers; lengths and silhouettes distinguish the actual items.
function drawAdventureArmorPixels(g,armor,facing){
 if(armor==="cloth")return;
 const star=armor==="starArmor",mirror=armor==="mirrorArmor",echo=armor==="echoArmor",storm=armor==="skyArmor",wind=armor==="windVest",crystal=armor==="crystalArmor"||storm||echo||wind||mirror||star,side=facing==="east"||facing==="west",back=facing==="north";
 if(!crystal&&armor!=="leather")return;
 const dark=star?"#5c597d":mirror?"#355c80":echo?"#36566c":storm?"#54486e":wind?"#416c48":crystal?"#315b66":"#654835",main=star?"#b4bacf":mirror?"#7ab9dc":echo?"#9cbfc8":storm?"#a699c9":wind?"#96c779":crystal?"#79b7b7":"#b18b59",light=star?"#ffedb5":mirror?"#e5fff0":echo?"#d3fff1":storm?"#eadff8":wind?"#e2f5b4":crystal?"#c8f0de":"#e4bf83";
 g.save();if(facing==="west")g.scale(-1,1);
 rect(g,side?-3:-5,0,side?8:10,5,dark);rect(g,side?-2:-4,0,side?6:8,4,main);
 rect(g,side?-2:-5,0,side?6:10,1,light);
 if(back){rect(g,-4,1,2,3,dark);rect(g,2,1,2,3,dark)}
 else if(crystal){rect(g,-1,1,3,2,light);rect(g,0,1,1,3,"#e9fff0");rect(g,side?3:4,1,1,3,"#457b87")}
 else {rect(g,-3,1,1,3,dark);rect(g,2,1,1,3,dark);rect(g,-1,3,2,1,light)}
 rect(g,-3,4,6,1,dark);g.restore();
}
function drawAdventureWeaponPixels(g,weapon){
 const look=weapon==="woodSword"?{length:7,blade:"#bb8e5c",edge:"#e9c692",guard:"#b78a5b",width:3}:weapon==="ironSword"?{length:10,blade:"#a4b6c0",edge:"#eef4e7",guard:"#d3aa68",width:3}:weapon==="forestBlade"?{length:13,blade:"#67a990",edge:"#c5f5bf",guard:"#e2c77e",width:4}:weapon==="tideGuardBlade"?{length:11,blade:"#6aacc2",edge:"#d1f7f4",guard:"#d4bc81",width:5}:weapon==="stormBlade"?{length:16,blade:"#9686c6",edge:"#f3e1ff",guard:"#dcc692",width:4}:weapon==="echoBlade"?{length:18,blade:"#81bac6",edge:"#d5fff2",guard:"#b2a6dd",width:5}:weapon==="mirrorBlade"?{length:19,blade:"#76a9d1",edge:"#f4fff1",guard:"#c2e7de",width:5}:weapon==="starBlade"?{length:20,blade:"#9aaec8",edge:"#ffefb7",guard:"#e0c686",width:5}:null;
 if(!look)return;
 const {length,blade,edge,guard,width}=look;
 rect(g,-1,-1,3,5,"#654639");rect(g,-1,3,3,1,guard);rect(g,-3,-3,7,2,guard);
 rect(g,-1,-length-3,width,length,blade);rect(g,0,-length-3,1,length,edge);rect(g,0,-length-5,1,2,edge);
 if(weapon==="tideGuardBlade"){rect(g,-5,-4,3,3,"#93d3d6");rect(g,4,-4,3,3,"#93d3d6")}
 if(weapon==="starBlade"){rect(g,-5,-8,4,5,"#ffe097");rect(g,4,-8,4,5,"#ffe097");rect(g,-2,-20,6,2,edge)}
 if(weapon==="mirrorBlade"){rect(g,-5,-7,3,4,"#d3eecb");rect(g,4,-7,3,4,"#d3eecb");rect(g,-1,-19,4,2,edge)}
 if(weapon==="echoBlade"){rect(g,-4,-7,3,4,"#b5e1e1");rect(g,4,-7,3,4,"#b5e1e1");rect(g,-2,-16,1,6,edge);rect(g,3,-12,1,6,edge)}
 if(weapon==="stormBlade"){rect(g,-4,-6,2,2,"#b7a5dc");rect(g,4,-6,2,2,"#b7a5dc");rect(g,-2,-12,1,4,edge)}
 if(weapon==="forestBlade"){rect(g,-4,-5,2,2,"#8cc89f");rect(g,4,-5,2,2,"#8cc89f");rect(g,-2,-8,1,3,edge)}
}
function drawAdventureEquipped(g,x,y,size,pose,now){
 const v=adventureMapWorld===W?adventureMapView:null;
 if(!v||!gameShellActive()||pose?.seated||!pose?.freeSwing&&(!v.zone||!adventureZoneAt({x:Math.floor(x/T),y:Math.floor((y+3)/T)})))return;
 const facing=pose?.facing||"south",left=facing==="west",north=facing==="north",south=facing==="south",attack=!!pose?.attack;
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(size,size);g.translate(0,-(pose?.lift||0));
 drawAdventureArmorPixels(g,v.gear.armor,facing);
 const step=attack?0:pose?.step||0,anchor=left?-8:north?7:south?8:7;
 g.translate(anchor,1+(left?-step:step));
 const direction=left?-Math.PI/2:north?0:south?Math.PI:Math.PI/2;
 // Resting art is carried beside the torso; only an accepted hit points
 // outward. Reduced-motion users see a stationary striking pose.
 const idle=left?-.42:north?-.08:south?.18:.42;
 g.rotate(attack?direction+(reducedMotion.matches?0:((pose.attackProgress||0)-.5)*.68*(pose.chain===2?-1:1)):idle);
 drawAdventureWeaponPixels(g,v.gear.weapon);g.restore();
}
// K and L are drawn only from an actual accepted hit receipt. The trail
// stays at its original authoritative tile as walking resumes; it cannot
// generate damage, grant guarding, modify the lock or change input cooldowns.
function adventureSkillTrailFrame(hit,w,now,epoch,mode,tile=32){
 if(!hit||!w?.player||hit.epoch!==epoch||hit.mode!==mode||hit.defeat||!(hit.power===true&&hit.guard!==true||hit.guard===true&&hit.power!==true)||!Number.isSafeInteger(hit.damage)||hit.damage<=0||!Object.hasOwn(ADVENTURE_MONSTERS,hit.target)||![hit.fromX,hit.fromY,hit.x,hit.y].every(Number.isInteger)||!mapPassable(hit.fromX,hit.fromY)||!mapPassable(hit.x,hit.y)||!Number.isFinite(hit.start)||!Number.isFinite(now)||now<hit.start)return null;
 const dx=hit.x-hit.fromX,dy=hit.y-hit.fromY;if(Math.abs(dx)+Math.abs(dy)>1)return null;
 const skill=hit.power===true?"power":"guard",duration=skill==="power"?340:280;if(now-hit.start>=duration)return null;
 return {skill,facing:dx>0?"east":dx<0?"west":dy>0?"south":dy<0?"north":"east",drawX:(hit.fromX+.5)*tile,drawY:(hit.fromY+.5)*tile-3,progress:(now-hit.start)/duration};
}
function drawAdventureSkillTrail(g,frame,reduced=false){
 if(!frame)return;
 const bearing={east:0,south:Math.PI/2,west:Math.PI,north:-Math.PI/2}[frame.facing],p=reduced?.5:frame.progress,power=frame.skill==="power";
 if(!Number.isFinite(bearing)||!Number.isFinite(p)||p<0||p>1)return;
 const radius=power?33:27,from=bearing+(power?-1.25:-.9)+p*.65,to=bearing+(power?.25:.45)+p*.65;
 g.save();g.translate(frame.drawX+Math.cos(bearing)*4,frame.drawY+Math.sin(bearing)*4);g.globalAlpha=1-p*.45;g.lineCap="round";
 g.strokeStyle=power?"#71533e":"#335b57";g.lineWidth=power?9:6;g.beginPath();g.arc(0,0,radius,from,to);g.stroke();
 g.strokeStyle=power?"#ffd47e":"#a2ebcd";g.lineWidth=power?5:3;g.stroke();g.strokeStyle=power?"#fff2be":"#e0fff1";g.lineWidth=2;g.beginPath();g.arc(0,0,radius-5,from,to);g.stroke();
 // Fixed-angle pixel sparks visually distinguish the two skills from J.
 for(const angle of [from,(from+to)/2,to]){const d=radius+5;rect(g,Math.round(Math.cos(angle)*d),Math.round(Math.sin(angle)*d),power?3:2,power?3:2,power?"#ffdf9c":"#b9f1d8")}
 g.restore();
}
function drawAdventureFreeSwing(g,x,y,pose,now){
 if(pose?.seated||mapView!=="follow"||adventurePanelOpen||gameDrawer||document.hidden||$("quickDialog").open||$("newDialog").open||gameFarmContext||gameFishContext||gameCookContext)return;
 const skill=adventureSkillTrailFrame(adventureEffect,W,now,worldEpoch,worldMode,T);if(skill){drawAdventureSkillTrail(g,skill,reducedMotion.matches);return}
 const swing=adventureSwingTrailFrame(adventureFreeSwing,W,now,worldEpoch,worldMode,T);if(!swing)return;
 const direction={east:0,south:Math.PI/2,west:Math.PI,north:-Math.PI/2}[swing.facing]??0,p=reducedMotion.matches?.5:swing.progress,reverse=swing.chain===2?-1:1;
 g.save();g.translate(swing.drawX+Math.cos(direction)*5,swing.drawY+Math.sin(direction)*5);g.globalAlpha=1-p*.41;g.lineCap="round";
 const start=direction+reverse*(-1.05+p*.85),end=direction+reverse*(.15+p*.92),radius=swing.chain===3?32:29;
 g.strokeStyle="#49645a";g.lineWidth=swing.chain===3?7:6;g.beginPath();g.arc(0,0,radius,Math.min(start,end),Math.max(start,end));g.stroke();
 g.strokeStyle="#fff3bc";g.lineWidth=swing.chain===3?4:3;g.stroke();g.strokeStyle="#ddebc5";g.lineWidth=1.5;g.beginPath();g.arc(0,0,radius-5,Math.min(start,end),Math.max(start,end));g.stroke();g.restore();
}
function adventureRenderPosition(m,now){
 const pos=adventureMotion.get(m.id),x=m.x*T+16,y=m.y*T+16;
 if(!pos||reducedMotion.matches)return {x,y};
 if(pos.points){
  const progress=Math.max(0,Math.min(pos.points.length-1,(now-pos.start)/125)),i=Math.min(pos.points.length-2,Math.floor(progress)),t=progress-i,a=pos.points[i],b=pos.points[i+1];
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
 }
 const t=Math.max(0,Math.min(1,(now-pos.start)/260));return {x:pos.x+(x-pos.x)*t,y:pos.y+(y-pos.y)*t};
}
function adventureVisualRoute(old,m,route){
 if(!old?.alive||!m.alive||!Array.isArray(route)||!route.length||route.length>20)return null;
 let prior=old;for(const q of route){if(!q||!Number.isInteger(q.x)||!Number.isInteger(q.y)||!adventureTerritory(ADVENTURE_MONSTERS[m.id],q)||adventureDistance(prior,q)!==1)return null;prior=q}
 return prior.x===m.x&&prior.y===m.y?[old,...route].map(p=>({x:p.x*T+16,y:p.y*T+16})):null;
}
function adventureDodgeFrame(effect,w,now,epoch,mode){
 if(!effect||!w?.player||effect.epoch!==epoch||effect.mode!==mode||now<effect.start||now-effect.start>=320)return null;
 return {...effect,progress:(now-effect.start)/320};
}
function adventureDodgeSpeed(now){const f=adventureDodgeFrame(adventureDodgeEffect,W,now,worldEpoch,worldMode);return f&&W.player.x===f.to.x&&W.player.y===f.to.y?11:5.5}
function drawAdventureDodgeTrail(g,now){
 const f=adventureDodgeFrame(adventureDodgeEffect,W,now,worldEpoch,worldMode);if(!f||mapView!=="follow")return;
 const a={x:f.from.x*T+16,y:f.from.y*T+16},b={x:f.to.x*T+16,y:f.to.y*T+16};
 g.save();g.globalAlpha=.62*(1-f.progress);g.strokeStyle="#b4f0df";g.lineWidth=3;g.setLineDash([8,5]);g.beginPath();g.moveTo(a.x,a.y+9);g.lineTo(b.x,b.y+9);g.stroke();g.restore();
}
// Scene feedback is an expiring receipt, never inferred from sword pose,
// event history, predicted movement or a target's existing defeated state.
function adventureImpactFrame(effect,world,now,epoch,mode,reduced=false,hostile=false){
 const spec=effect&&ADVENTURE_MONSTERS[effect.target];
 if(!spec||!world?.player||effect.epoch!==epoch||effect.mode!==mode||effect.defeat||!Number.isFinite(effect.start)||!Number.isFinite(now)||now<effect.start||!Number.isSafeInteger(effect.damage)||effect.damage<0||effect.damage===0&&!(hostile&&effect.guarded===true&&Number.isSafeInteger(effect.blocked)&&effect.blocked>0)||!Number.isInteger(effect.x)||!Number.isInteger(effect.y)||!adventureTerritory(spec,effect))return null;
 if(!hostile&&(effect.damage>spec.hp||!Number.isSafeInteger(effect.counter)||effect.counter<0||effect.victory&&effect.counter!==0))return null;
 const victory=!hostile&&effect.victory===true,duration=victory?1000:hostile?800:700,elapsed=now-effect.start;
 if(elapsed>=duration)return null;
 const progress=elapsed/duration,burst=reduced?.5:Math.min(1,elapsed/340);
 return {target:effect.target,x:effect.x,y:effect.y,start:effect.start,damage:effect.damage,counter:hostile?effect.damage:effect.counter,blocked:(hostile?effect.guarded===true:!!effect.guard)&&Number.isSafeInteger(effect.blocked)&&effect.blocked>0?effect.blocked:0,victory,power:!hostile&&!!effect.power,guard:!hostile&&!!effect.guard,...(!hostile&&!victory&&effect.power===true&&effect.target==="guardian"&&effect.shellBreak===true?{shellBreak:true}:{}),...(hostile&&effect.precisionGuard===true&&effect.guarded===true&&effect.damage===0&&Number.isSafeInteger(effect.blocked)&&effect.blocked>0?{precisionGuard:true}:{}),progress,burst,alpha:reduced?1:1-progress*.77,lift:reduced?0:Math.round(progress*17),reduced};
}
function adventurePlayerImpactFrame(strike,hostile,world,now,epoch,mode,reduced=false){
 const attack=adventureImpactFrame(strike,world,now,epoch,mode,reduced),enemy=adventureImpactFrame(hostile,world,now,epoch,mode,reduced,true);
 const candidates=[attack,enemy].filter(f=>f&&(f.counter>0||f.blocked>0));
 return candidates.sort((a,b)=>b.start-a.start)[0]||null;
}
function drawAdventureImpactPixels(g,x,y,f){
 const p=f.burst,color=f.shellBreak?"#8ef2f0":f.victory?"#ffcf74":f.guard?"#b4f9da":f.power?"#ffe49b":"#fff1b4",outline="#604a39";
 g.save();g.globalAlpha=f.alpha;g.strokeStyle=outline;g.lineWidth=4;g.beginPath();g.arc(x,y-2,15+6*p,0,Math.PI*2);g.stroke();
 g.strokeStyle=color;g.lineWidth=f.victory?3:2;g.stroke();
 // Original pixel sparks; deterministic offsets, no randomized jitter.
 for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1]]){
  const d=13+Math.round(p*(f.victory?18:11)),xx=Math.round(x+dx*d),yy=Math.round(y-2+dy*d*.8);
  rect(g,xx-1,yy-1,f.victory?4:3,f.victory?4:3,color);
 }
 g.font="bold 15px sans-serif";g.textAlign="center";g.lineWidth=3;g.strokeStyle="#302a24";g.fillStyle=color;
 const label=(f.shellBreak?"破招！ ":f.victory?"击破 ":"")+"−"+f.damage;
 // Stand above the fixed nameplate, rather than underneath its DOM overlay.
 g.strokeText(label,x,y-50-f.lift);g.fillText(label,x,y-50-f.lift);g.restore();
}
function drawAdventurePlayerImpact(g,x,y,size,now){
 if(mapView!=="follow"||adventurePanelOpen||gameDrawer||document.hidden)return;
 const f=adventurePlayerImpactFrame(adventureEffect,adventureHostileEffect,W,now,worldEpoch,worldMode,reducedMotion.matches);if(!f)return;
 g.save();g.globalAlpha=f.alpha;
 const shield=f.blocked>0;g.strokeStyle=shield?"#b3f5e5":"#ff9b89";g.lineWidth=shield?3:2;
 g.beginPath();g.ellipse(x,y+5,19+f.burst*3,13+f.burst*3,0,0,Math.PI*2);g.stroke();
 if(f.counter){
  const color="#ffb6a3";for(const side of [-1,1]){rect(g,Math.round(x+side*(16+f.burst*5)),Math.round(y-8),3,6,color);rect(g,Math.round(x+side*13),Math.round(y-13-f.burst*3),3,3,color)}
 }
 // Feedback below the feet leaves both the target label and traveling name
 // readable, even when the two actors legally share a tile.
 g.font="bold 13px sans-serif";g.textAlign="center";g.lineWidth=3;g.strokeStyle="#362d29";g.fillStyle=shield?"#c6f9ed":"#ffb6a3";
 const label=f.precisionGuard?"精准格挡 "+f.blocked:(shield?"格挡 "+f.blocked+" · ":"")+(f.counter?"−"+f.counter+" HP":"");
 const lx=adventureMealLabelX(x,canvas.width,camera,!$("gameCombatHUD").hidden),ly=y+32+f.lift;
 g.strokeText(label,lx,ly);g.fillText(label,lx,ly);g.restore();
}
// The canvas HP strip can be covered by its crisp HTML nameplate. Put a
// small actual-health meter into the existing label for local combat only.
function adventureNameplateHealth(m,zone,follow,target){
 if(!follow||!zone||m.zone!==zone.id||!m.alive||m.behavior==="returning"||!Number.isSafeInteger(m.hp)||!Number.isSafeInteger(m.currentHP)||m.hp<1||m.currentHP<1||m.currentHP>m.hp)return null;
 if(m.id!==target&&m.currentHP===m.hp&&m.behavior!=="engaged"&&m.behavior!=="pursuing")return null;
 return {percent:Math.max(1,Math.round(m.currentHP/m.hp*100)),risk:m.currentHP*4<=m.hp?"critical":m.currentHP*2<=m.hp?"wounded":"normal"};
}
// In the committed tide line, thin edge chevrons remain visible even when
// the hero's sprite covers the center. All geometry stays inside actual
// threatened tiles and is painted after sprites, with no extra hit zone.
function adventureTideOutlineSegments(m,t,tile=32){
 if(!adventureTideLine(m,t))return [];
 const [dx,dy]=ADVENTURE_DODGE_DIRECTIONS[t.line],sx=-dy,sy=dx;
 return adventureThreatTiles(m,t).flatMap(q=>{
  const x=(q.x+.5)*tile,y=(q.y+.5)*tile,span=tile*.34,tip=tile*.15,wing=tile*.085;
  return [-1,1].map(side=>{const cx=x+sx*span*side,cy=y+sy*span*side;return {cell:q,points:[{x:cx-dx*tip+sx*wing,y:cy-dy*tip+sy*wing},{x:cx+dx*tip,y:cy+dy*tip},{x:cx-dx*tip-sx*wing,y:cy-dy*tip-sy*wing}]}})
 });
}
// The island's pale sand makes an amber-only fill easy to miss. Mark
// the corners of the actual ring cells with two-tone brackets. All points
// and their stroke width stay strictly inside the legal damaged footprint.
function adventureOuterRingOutlineSegments(m,t,tile=32){
 if(!adventureOuterRing(m,t))return [];
 return adventureThreatTiles(m,t).flatMap(cell=>{
  const x=cell.x*tile,y=cell.y*tile,inset=tile*.12,arm=tile*.20;
  return [[1,1],[-1,1],[1,-1],[-1,-1]].map(([dx,dy])=>{
   const cx=x+(dx>0?inset:tile-inset),cy=y+(dy>0?inset:tile-inset);
   return {cell,points:[{x:cx+dx*arm,y:cy},{x:cx,y:cy},{x:cx,y:cy+dy*arm}]};
  });
 });
}
function drawAdventureTideOutline(g,now){
 if(!W||adventureMapWorld!==W||!gameShellActive()||mapView==="resident")return;
 const v=adventureMapView,t=v?.wildThreat,m=t&&v.monsters.find(m=>m.id===t.id);
 const ring=adventureOuterRing(m,t);if((!ring&&!adventureTideLine(m,t))||!adventureWarningPose(t,m,adventureWarningNow(),reducedMotion.matches))return;
 const segments=ring?adventureOuterRingOutlineSegments(m,t,T):adventureTideOutlineSegments(m,t,T);if(!segments.length)return;
 g.save();g.lineJoin="round";g.lineCap="round";
 for(const [color,width] of [["#563b22",3.4],["#ffe0a3",1.8]]){g.strokeStyle=color;g.lineWidth=width;for(const segment of segments){g.beginPath();g.moveTo(segment.points[0].x,segment.points[0].y);for(const q of segment.points.slice(1))g.lineTo(q.x,q.y);g.stroke()}}
 g.restore();
}
// Keep the interactive camp sign close to its true map anchor when the
// player nameplate or a real HUD would otherwise make it disappear.
function starCampLabelPlacement(r,width,height,reserved){
 const w=r.right-r.left,h=r.bottom-r.top;if(w<=0||h<=0||w>width-12||h>height-12)return null;
 const dx=Math.max(w+8,40),dy=Math.max(h+12,32);
 for(const [x,y] of [[0,0],[0,-dy],[dx,0],[-dx,0],[0,dy],[dx,-dy],[-dx,-dy],[dx,dy],[-dx,dy],[0,-2*dy],[0,2*dy]]){
  const left=Math.max(6,Math.min(width-w-6,r.left+x)),top=r.top+y,box={left,top,right:left+w,bottom:top+h};
  if(top<6||box.bottom>height-6||!readableMapLabels([{...box,id:"camp",priority:1}],width,height,reserved).length)continue;
  return {x:left-r.left,y:top-r.top,box};
 }
 return null;
}
// At a crowded dock a taller nearby-actions HUD can occupy the original
// sign slots. Keep the same local anchor and only search a few more nearby
// slots above it, never over sprites, nameplates or HUDs.
function harborNoteLabelPlacement(r,width,height,reserved){
 const preferred=starCampLabelPlacement(r,width,height,reserved);if(preferred)return preferred;
 const w=r.right-r.left,h=r.bottom-r.top;if(w<=0||h<=0||w>width-12||h>height-12)return null;
 const dx=Math.max(w+8,40),dy=Math.max(h+12,32);
 for(const [x,y] of [[dx,-2*dy],[-dx,-2*dy],[0,-3*dy],[dx,-3*dy],[-dx,-3*dy],[0,-4*dy]]){
  const left=Math.max(6,Math.min(width-w-6,r.left+x)),top=r.top+y,box={left,top,right:left+w,bottom:top+h};
  if(top<6||box.bottom>height-6||!readableMapLabels([{...box,id:"harbor-note",priority:1}],width,height,reserved).length)continue;
  return {x:left-r.left,y:top-r.top,box};
 }
 return null;
}
function drawIslandChart(g,w){
 if(islandChartMapWorld!==w){islandChartMapWorld=w;islandChartMapView=islandChartView(w)}
 for(const p of islandChartMapView.points){
  const x=p.x*T,y=p.y*T;rect(g,x+5,y+20,22,8,"#8a7961");rect(g,x+9,y+8,3,15,"#655d50");rect(g,x+21,y+8,3,15,"#655d50");rect(g,x+6,y+5,20,11,p.record?"#54998c":"#c7ad76");rect(g,x+9,y+8,14,3,p.record?"#b1e4cc":"#fff1c2");
  let el=islandChartMapLabels.get(p.id);if(!el){el=document.createElement("button");el.type="button";el.id="islandChartMap-"+p.id;el.className="actor-name ruins-survey-label";el.onclick=e=>{e.stopPropagation();if(el.hidden||el.classList.contains("collision-hidden")||nearbyLocked())return;const row=islandChartView(W).points.find(r=>r.id===p.id);if(row?.record)return;if(row?.near)runIslandChart(p.id);else if(row&&mapRoute(W.player,row)?.length)act("move",{x:row.x,y:row.y})};$("mapLabels").append(el);islandChartMapLabels.set(p.id,el)}
  const label=(p.record?"✓ ":"◈ ")+p.name+(p.near&&!p.record?" · F":"");if(el.textContent!==label)el.textContent=label;
  el.setAttribute("aria-label",p.record?p.name+"已记录":p.near?"记录"+p.name+"海图":"前往"+p.name);el.classList.toggle("selected",p.near&&!p.record);
  // The F chip remains available even when a map label cannot fit.
  const anchor=ruinsSurveyLabelPoint(p,w.player,camera,canvas.width,T);adventureMapPosition(el,anchor.x,anchor.y,12);if(mapView!=="follow")el.hidden=true;
 }
}
function drawStarCamp(g,v){
 const c=STAR_ISLAND_CAMP,x=c.x*T+16,y=c.y*T+16,ready=!!v?.campView?.repaired;
 rect(g,x-12,y+6,24,4,"#83755b");rect(g,x-10,y-6,3,14,"#795f4a");rect(g,x+7,y-6,3,14,"#795f4a");
 rect(g,x-13,y-10,26,7,ready?"#4f8f89":"#807c7a");rect(g,x-8,y-14,16,5,ready?"#78bbb0":"#a29a90");rect(g,x-7,y-3,14,9,"#b8a68b");rect(g,x-5,y-2,10,5,ready?"#dbeacb":"#9c8b75");rect(g,x+11,y-2,4,8,"#5f574d");rect(g,x+11,y-5,4,4,ready?"#ffe1a1":"#857b69");
 if(!starCampLabel){starCampLabel=document.createElement("button");starCampLabel.type="button";starCampLabel.id="starCampMapLabel";starCampLabel.className="actor-name ruins-survey-label";starCampLabel.onclick=e=>{e.stopPropagation();if(!starCampLabel.hidden&&!starCampLabel.classList.contains("collision-hidden"))travelStarCamp()};$("mapLabels").append(starCampLabel)}
 const label="⛺ 星潮营地"+(ready?" · 已修复":"");if(starCampLabel.textContent!==label)starCampLabel.textContent=label;
 starCampLabel.title=v.campView?.near?"查看营地补给":"沿合法路线前往营地";starCampLabel.setAttribute("aria-label",starCampLabel.title);starCampLabel.classList.toggle("selected",!!v.campView?.canRest||!!v.campView?.canRepair);
 const person=W.player.x===c.x&&W.player.y===c.y?{x:c.x,y:c.y-1}:W.player,anchor=ruinsSurveyLabelPoint(c,person,camera,canvas.width,T);adventureMapPosition(starCampLabel,anchor.x,anchor.y,12);if(mapView!=="follow")starCampLabel.hidden=true;

}
function drawPracticeDummy(g,v,now){
 const d=ADVENTURE_PRACTICE_DUMMY,x=d.x*T+16,y=d.y*T+16;g.save();
 rect(g,x-13,y+11,26,4,"#53604980");rect(g,x-11,y+6,22,7,"#75583f");rect(g,x-8,y+6,16,2,"#c49a62");rect(g,x-2,y-16,4,26,"#795538");rect(g,x-12,y-12,24,16,"#885d3d");rect(g,x-10,y-10,20,12,"#d5b47b");rect(g,x-7,y-9,14,10,"#aa664b");rect(g,x-4,y-7,8,6,"#f2d493");rect(g,x-1,y-5,3,3,"#a7463a");rect(g,x-6,y-21,12,8,"#d4bc88");rect(g,x-5,y-20,10,2,"#ebd7a6");g.restore();
 if(!practiceDummyLabel){practiceDummyLabel=document.createElement("span");practiceDummyLabel.className="map-label outdoor";practiceDummyLabel.id="practiceDummyLabel";$("mapLabels").append(practiceDummyLabel)}
 const text=v.practice?.near?(v.practice.level>=2?"练习木桩 · J/K":"练习木桩 · J"):"练习木桩";if(practiceDummyLabel.textContent!==text)practiceDummyLabel.textContent=text;adventureMapPosition(practiceDummyLabel,x,y-27,12);if(mapView!=="follow")practiceDummyLabel.hidden=true;
 const drill=v.practice?.drill,dd=v.practice?.dodgeDrill,serverNow=adventureWarningNow();
 if(dd?.active&&v.practice?.safe&&mapView==="follow"&&serverNow>=dd.startedAt&&serverNow<=dd.dueAt+ADVENTURE_PRACTICE_STALE_MS){const live=adventurePracticeDodgeView(W,serverNow,v.practice.safe,v.practice.level,drill.active),remain=live.remaining,px=dd.origin.x*T,py=dd.origin.y*T,color=live.canDodge?"#ffe2a0":"#ff9977";g.save();g.globalAlpha=.45;g.fillStyle=color;g.fillRect(px+2,py+2,T-4,T-4);g.globalAlpha=1;g.strokeStyle=color;g.lineWidth=2;g.strokeRect(px+2,py+2,T-4,T-4);g.font="bold 12px sans-serif";g.textAlign="center";g.lineWidth=3;g.strokeStyle="#49372d";g.fillStyle=color;const label=remain>0?"模拟落点 "+(Math.ceil(remain/100)/10).toFixed(1)+"s":"模拟 · 结算";g.strokeText(label,px+16,py+49);g.fillText(label,px+16,py+49);
  if(live.canDodge&&!heldKeys.size&&!keyPosition){const plan=adventurePracticeDodgePlan(W),arrow={north:"↑",south:"↓",west:"←",east:"→"}[plan?.face];if(arrow){for(const q of plan.path){g.strokeStyle="#b5f4cb";g.lineWidth=2;g.strokeRect(q.x*T+4,q.y*T+4,T-8,T-8)}const end=plan.path.at(-1);g.font="bold 20px sans-serif";g.fillStyle="#c0fad8";g.strokeText(arrow,end.x*T+16,end.y*T+23);g.fillText(arrow,end.x*T+16,end.y*T+23)}}
  g.restore()}

 if(v.practice?.safe&&drill?.active&&Number.isFinite(serverNow)&&serverNow>=drill.startedAt&&serverNow<=drill.dueAt+ADVENTURE_PRACTICE_STALE_MS&&mapView==="follow"){
  const remain=Math.max(0,drill.dueAt-serverNow),color=drill.armed?"#b5f4cb":"#ffab87";
  g.save();g.strokeStyle=color;g.lineWidth=2;g.beginPath();g.arc(x,y-2,18,0,Math.PI*2);g.stroke();g.font="bold 12px sans-serif";g.textAlign="center";g.lineWidth=3;g.strokeStyle="#49372d";g.fillStyle=color;const label=remain>0?"模拟 "+(Math.ceil(remain/100)/10).toFixed(1)+"s":"模拟·结算";g.strokeText(label,x,y+32);g.fillText(label,x,y+32);g.restore();
 }
 // A current incoming warning always outranks a previous practice result.
 if(dd?.active||drill?.active)return;
 const completed=practiceDrillImpact;if(completed&&adventureContextCurrent(completed)&&now>=completed.start&&now-completed.start<750&&mapView==="follow"){g.save();g.globalAlpha=1-(now-completed.start)/1000;g.font="bold 13px sans-serif";g.textAlign="center";g.lineWidth=3;g.strokeStyle="#39312d";g.fillStyle=completed.result==="miss"?"#ffcf99":"#c0fad8";const label=completed.result==="miss"?"模拟·未接住":completed.result==="precise"?"模拟·精准守势":"模拟·守势成功";g.strokeText(label,x,y+32);g.fillText(label,x,y+32);g.restore();}
 const f=adventurePracticeImpact;if(!f||!adventureContextCurrent(f)||now<f.start||now-f.start>=700||mapView!=="follow")return;
 const elapsed=now-f.start,p=Math.min(1,elapsed/340);g.save();g.globalAlpha=1-elapsed/900;g.strokeStyle="#ffdc95";g.lineWidth=2;g.beginPath();g.arc(x,y-2,12+p*8,0,Math.PI*2);g.stroke();g.font="bold 14px sans-serif";g.textAlign="center";g.lineWidth=3;g.strokeStyle="#392c25";g.fillStyle=f.power?"#f9df8c":"#fff4bb";const label=(f.power?"练习蓄力 ":"练习 ")+f.damage,dx=f.fromX>d.x?-26:f.fromX<d.x?26:camera.ox+(x-camera.x)*camera.scale>canvas.width/2?-26:26,lx=x+dx;g.strokeText(label,lx,y-45-p*8);g.fillText(label,lx,y-45-p*8);g.restore();
}
function drawAdventureMap(now){
 if(!W||!gameShellActive()||mapView==="resident"){adventureContactFrame=null;clearAdventureMapLabels();return}
 if(adventureMapWorld!==W){
  const previous=adventureMapView,next=adventureView(W,adventureControlNow());
  for(const m of next.monsters){
   const old=previous?.monsters.find(p=>p.id===m.id),route=adventureMoveReceipt?.world===W?adventureVisualRoute(old,m,adventureMoveReceipt.routes?.[m.id]):null;
   if(route)adventureMotion.set(m.id,{points:route,start:now});
   else if(old&&old.alive&&m.alive&&Math.abs(old.x-m.x)+Math.abs(old.y-m.y)===1)
    adventureMotion.set(m.id,{...adventureRenderPosition(old,now),start:now});
   else if(!old||old.x!==m.x||old.y!==m.y||old.alive!==m.alive)adventureMotion.delete(m.id);
  }
  adventureMapWorld=W;adventureMapView=next;adventureMoveReceipt=null;
 }
 const v=adventureMapView;if(!v)return;drawPracticeDummy(ctx,v,now);drawStarCamp(ctx,v);drawIslandChart(ctx,W);drawAdventureDodgeTrail(ctx,now);
 const positions=Object.fromEntries(v.monsters.map(m=>[m.id,adventureRenderPosition(m,now)]));
 const player=keyPosition||W.player,pVisual=renderPos.player||{x:player.x*T+16,y:player.y*T+16};
 adventureContactFrame={world:W,...adventureContactLayout(player,pVisual,v.monsters,positions,mapView==="follow",T)};
 for(const z of Object.values(ADVENTURE_ZONES)){
  const x=z.minX*T,y=z.minY*T,ww=(z.maxX-z.minX+1)*T,hh=(z.maxY-z.minY+1)*T;
  ctx.save();ctx.globalAlpha=.07;ctx.fillStyle=z.color;ctx.fillRect(x+3,y+3,ww-6,hh-6);ctx.globalAlpha=.6;ctx.strokeStyle=z.color;ctx.lineWidth=2;ctx.setLineDash([7,9]);ctx.strokeRect(x+3,y+3,ww-6,hh-6);ctx.restore();
  // Trail pennants on the corners, not barriers.
  for(const [xx,yy] of [[x+7,y+8],[x+ww-7,y+8]]){rect(ctx,xx-1,yy-4,3,17,"#6f5c47");rect(ctx,xx+2,yy-3,9,6,z.color);rect(ctx,xx+4,yy+3,4,2,"#d6b783")}
  let el=adventureZoneLabels.get(z.id);if(!el){el=document.createElement("span");el.className="map-label outdoor";el.textContent="⚔ "+z.name+" · Lv."+z.level;$("mapLabels").append(el);adventureZoneLabels.set(z.id,el)}
  adventureMapPosition(el,x+ww/2,y+7,12);
 }
 drawLanternStationMap(ctx,W);
 drawRuinsSurveyMap(ctx,W,now);
 for(const m of v.monsters){
  const pos=positions[m.id],x=pos.x+adventureContactMonsterOffset(m.id),y=pos.y;
  if(m.alive){const warning=adventureWarningPose(v.wildThreat,m,adventureWarningNow(),reducedMotion.matches);drawAdventureMonster(ctx,m,x,y,now,warning);if(adventureRenderedTarget===m.id&&mapView==="follow"){ctx.save();ctx.strokeStyle=adventureSelected===m.id?"#ffec98":"#e8c778";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y+8,15,7,0,0,Math.PI*2);ctx.stroke();ctx.restore()}if(warning){
   ctx.save();const progress=warning.progress,wide=adventureThreatRadius(m)>1,rune=adventureRuneCaster(m),cross=!!(v.wildThreat?.cross&&m.id==="moonKeeper"),line=adventureTideLine(m,v.wildThreat),outerRing=adventureOuterRing(m,v.wildThreat);
   // The actual server reach also drives the visible, legal danger tiles.
   ctx.fillStyle=outerRing?"rgba(239,195,87,.43)":line?"rgba(255,157,71,.43)":cross?"rgba(85,217,231,.36)":rune?"rgba(244,184,72,.40)":wide?"rgba(174,112,238,.32)":"rgba(251,104,89,.23)";for(const cell of adventureThreatTiles(m,v.wildThreat)){ctx.fillRect(cell.x*T+2,cell.y*T+2,T-4,T-4);if(wide||rune||line){ctx.strokeStyle=outerRing?"#ffe39d":line?"#ffcd91":cross?"#a8f2f3":rune?"#ffe19b":"#d8a8fa";ctx.lineWidth=1;ctx.strokeRect(cell.x*T+2,cell.y*T+2,T-4,T-4)}}
   if(rune&&Number.isSafeInteger(v.wildThreat?.aimX)&&Number.isSafeInteger(v.wildThreat?.aimY)){const ax=v.wildThreat.aimX*T+T/2,ay=v.wildThreat.aimY*T+T/2;ctx.strokeStyle="#ffe19b";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ax-8,ay);ctx.lineTo(ax+8,ay);ctx.moveTo(ax,ay-8);ctx.lineTo(ax,ay+8);ctx.stroke()}
   ctx.strokeStyle=outerRing?"#ffe39d":line?"#ffcd91":cross?"#a8f2f3":rune?"#ffe19b":wide?"#d8a8fa":"#ff977f";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,20,0,Math.PI*2);ctx.stroke();ctx.strokeStyle=warning.guarded?"#b4ebcf":"#ffe0ad";ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,20,-Math.PI/2,-Math.PI/2+Math.PI*2*(reducedMotion.matches?1:progress));ctx.stroke();ctx.restore();drawAdventureWarningClock(ctx,x,y,warning,{x:pVisual.x+adventureContactFrame.player,y:pVisual.y})
  }}else{rect(ctx,x-8,y+5,16,5,"#57766b");rect(ctx,x-5,y+3,10,3,"#9dbdb0");rect(ctx,x-1,y+1,2,2,"#d4eadd")}
  let el=adventureMapLabels.get(m.id);
  if(!el){el=document.createElement("button");el.type="button";el.className="actor-name adventure-map-label";el.onclick=e=>{e.stopPropagation();if(!el.hidden&&!el.classList.contains("collision-hidden"))focusAdventureMonster(m.id)};$("mapLabels").append(el);adventureMapLabels.set(m.id,el)}
  const patrolTarget=trackedQuest==="dailyPatrol"&&adventureDailyPatrolTarget(v.dailyPatrolView,m),groupNext=v.groupView?.next?.id===m.id;
  const name=m.alive?(patrolTarget?"◆ ":"")+m.name+" · Lv."+m.level+(m.groupWaiting?" ↻":groupNext?" ◇":m.behavior==="engaged"?" ⚔":m.behavior==="pursuing"?" · 追击":m.behavior==="returning"?" · 归位":""):m.name+" · 重生 "+m.remaining+"分",aria=m.alive?"选择野外小怪 "+m.name+" "+m.id+" · Lv."+m.level+" · 生命 "+m.currentHP+"/"+m.hp+(patrolTarget?" · 巡护目标":"")+(m.groupWaiting?" · 等待轮攻":groupNext?" · 可参战":m.behavior==="pursuing"?" · 追击中":m.behavior==="returning"?" · 归位中":""):"查看"+m.name+"重生 "+m.remaining+"分";
  const trialName=m.trialShield?"回响试炼 · 封印 "+(3-m.trialSeals)+"/3":name,trialAria=m.trialShield?"选择野外小怪 回响试炼 ruinSentinel · 已破封印 "+(3-m.trialSeals)+"/3":aria;
  if(el.textContent!==trialName)el.textContent=trialName;if(el.getAttribute("aria-label")!==trialAria)el.setAttribute("aria-label",trialAria);
  const health=m.trialShield?null:adventureNameplateHealth(m,v.zone,mapView==="follow",adventureRenderedTarget),risk=health?.risk||"none",percent=health?health.percent+"%":"";
  if(el.dataset.monsterHealth!==risk)el.dataset.monsterHealth=risk;
  if(el.style.getPropertyValue("--monster-hp")!==percent){if(health)el.style.setProperty("--monster-hp",percent);else el.style.removeProperty("--monster-hp")}

  el.classList.toggle("selected",adventureRenderedTarget===m.id);el.classList.toggle("patrol-target",patrolTarget);el.classList.toggle("resting",!m.alive||m.behavior==="returning");el.classList.toggle("pursuing",m.behavior==="pursuing");adventureMapPosition(el,x,y-20,12);
 }
 if(mapView!=="follow"||adventurePanelOpen||gameDrawer||document.hidden)return;
 const hostile=adventureImpactFrame(adventureHostileEffect,W,now,worldEpoch,worldMode,reducedMotion.matches,true);
 if(hostile){
  const x=hostile.x*T+16+adventureContactMonsterOffset(hostile.target),y=hostile.y*T+16;
  ctx.save();ctx.globalAlpha=hostile.alpha;ctx.strokeStyle=hostile.blocked?"#b3f5e5":"#ff9e8f";ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,19+hostile.burst*5,-1.7,1.7);ctx.stroke();ctx.restore();
 }
 const hit=adventureImpactFrame(adventureEffect,W,now,worldEpoch,worldMode,reducedMotion.matches);
 if(hit)drawAdventureImpactPixels(ctx,hit.x*T+16+adventureContactMonsterOffset(hit.target),hit.y*T+16,hit);
 const trialFX=adventureEffect;if(trialFX?.trialShield&&trialFX.target==="ruinSentinel"&&adventureContextCurrent(trialFX)&&Number.isFinite(trialFX.start)&&now>=trialFX.start&&now-trialFX.start<850&&adventureTerritory(ADVENTURE_MONSTERS.ruinSentinel,trialFX)){
  const age=(now-trialFX.start)/850,x=trialFX.x*T+16+adventureContactMonsterOffset(trialFX.target),y=trialFX.y*T+16,color=trialFX.trialSealBroken?"#ffe3a2":"#b8d6e5";ctx.save();ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2;ctx.globalAlpha=1-age*.65;ctx.beginPath();ctx.arc(x,y,20+(reducedMotion.matches?0:age*9),0,Math.PI*2);ctx.stroke();ctx.textAlign="center";ctx.font="bold 14px system-ui,sans-serif";ctx.fillText(trialFX.trialComplete?"试炼完成":trialFX.trialSealBroken?"破印！":"封印",x,y-28-(reducedMotion.matches?0:age*12));ctx.restore();
 }
}
function releaseAdventurePointer(id,cancelled){
 if(adventureHeldAttack?.pointerId!==id)return;
 adventureHeldAttack=null;
 if(cancelled&&adventureKeyboardTap?.buttonInput&&adventureKeyboardTap.pointerId===id)adventureKeyboardTap=null;
 if(adventureStrideAttack?.pointerId===id&&(cancelled||adventureStrideAttack.pointerHold))adventureStrideAttack=null;
 if(adventureQueuedStrike?.pointerId===id&&(cancelled||adventureQueuedStrike.pointerHold))adventureQueuedStrike=null;
}
function wireAdventureAttackButton(b){
 // Hold on touch/mouse attacks at the ordinary gameplay cooldown.
 // Only native keyboard/AT click (detail 0) is handled by the click callback.
 b.addEventListener("pointerdown",e=>{
  if(e.button!==0||adventureHeldAttack||$("gameCombatControls").hidden)return;
  e.preventDefault();adventureHeldAttack={epoch:worldEpoch,mode:worldMode,pointerId:e.pointerId};
  try{b.setPointerCapture(e.pointerId)}catch{adventureHeldAttack=null;return}
  if(!adventureButtonAttackTap(e.pointerId))releaseAdventurePointer(e.pointerId,true);
 });
 // Normal release keeps one deliberate short tap but cancels held repeats;
 // a cancelled gesture or unexpected lost capture cancels even that tap.
 b.addEventListener("pointerup",e=>releaseAdventurePointer(e.pointerId,false));
 for(const type of ["pointercancel","lostpointercapture"])b.addEventListener(type,e=>releaseAdventurePointer(e.pointerId,true));
 b.addEventListener("contextmenu",e=>e.preventDefault());
}
function adventureHeldAttackTick(){
 if(!adventureHeldAttack)return;
 if(typeof adventureQuickDodge!=="undefined"&&adventureQuickDodge)return;
 if(document.hidden||!adventureContextCurrent(adventureHeldAttack)||$("gameCombatControls").hidden){releaseAdventurePointer(adventureHeldAttack.pointerId,true);return}
 if(adventureKeyboardTap)return;
 adventureFreeAttack(true,adventureHeldAttack.pointerId);
}
function wireAdventure(){
 $("adventureOpen").onclick=()=>adventurePanelOpen?closeAdventurePanel({focus:true}):openAdventurePanel();
 $("adventureClose").onclick=()=>{closeAdventurePanel({focus:true});updateAdventureHUD()};
 $("combatDismiss").onclick=()=>clearAdventureLock();$("combatCycle").onclick=()=>cycleAdventureTarget();$("combatQuestGo").onclick=()=>goTracked();setInterval(()=>{if(W&&gameShellActive()&&(!$("gameCombatHUD").hidden||!$("gameCombatControls").hidden&&($("combatPrimary")?.getAttribute("aria-disabled")==="true"||$("combatPrimary")?.dataset.recovery==="true"||$("combatPrimary")?.dataset.input==="queued")))updateAdventureHUD();maybeAdventureDeadlinePulse();maybePracticeDrillPulse()},180);setInterval(adventureHeldAttackTick,60);setInterval(adventureKeyboardAttackTick,30);setInterval(maybeAdventurePulse,850);
}
