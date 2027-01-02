// Schedules are attached to character identity, not roster index.
const SCHEDULES={
 bai:[[0,"library","rest"],[7,"plaza","wander"],[9,"library","read"],[12,"cafe","socialize"],[15,"library","read"],[19,"plaza","wander"],[21,"library","rest"]],
 cheng:[[0,"cafe","rest"],[7,"garden","wander"],[9,"cafe","work"],[12,"cafe","socialize"],[14,"library","read"],[18,"plaza","socialize"],[21,"cafe","rest"]],
 lan:[[0,"garden","rest"],[7,"cafe","wander"],[9,"bakery","work"],[12,"cafe","socialize"],[15,"garden","wander"],[18,"plaza","socialize"],[21,"garden","rest"]],
 mi:[[0,"bakery","rest"],[6,"bakery","work"],[11,"market","socialize"],[14,"bakery","work"],[17,"orchard","wander"],[20,"bakery","rest"]],
 shi:[[0,"workshop","rest"],[7,"workshop","work"],[10,"market","work"],[12,"workshop","rest"],[14,"workshop","work"],[18,"market","socialize"],[21,"workshop","rest"]],
 qing:[[0,"orchard","rest"],[7,"orchard","work"],[11,"bakery","socialize"],[14,"orchard","work"],[18,"orchard","rest"]],
 xi:[[0,"harbor","rest"],[7,"harbor","work"],[12,"park","socialize"],[15,"harbor","work"],[20,"harbor","rest"]],
 ye:[[0,"observatory","rest"],[7,"observatory","rest"],[10,"harbor","wander"],[14,"observatory","work"],[20,"observatory","read"],[23,"observatory","rest"]],
 hui:[[0,"workshop","rest"],[7,"market","wander","观察集市色彩"],[9,"atelier","work","绘制小镇画稿"],[12,"market","socialize","与居民聊画"],[14,"orchard","wander","在果园寻找灵感"],[16,"atelier","work","给画稿上色"],[19,"market","socialize","分享当天作品"],[21,"workshop","rest"]],
 post:[[0,"cottage","rest"],[7,"plaza","work","整理广场待送信件"],[9,"library","work","前往图书馆送信"],[11,"cafe","socialize","听邻居讲旅行故事"],[13,"postoffice","work","巡查邮路与整理信件"],[17,"bakery","work","给面包房送信"],[19,"market","socialize","和居民打招呼"],[21,"cottage","rest"]]
};
const CUSTOM_SCHEDULE=[[0,"cottage","rest"],[7,"plaza","wander"],[10,"market","work"],[14,"cafe","socialize"],[17,"garden","wander"],[21,"cottage","rest"]];

// Schedules are attached to character identity, not roster index. Long local work blocks
// allow residents to settle in the new districts instead of spending the day commuting.
// Rain and snow redirect only optional outdoor leisure. Work, rest,
// in-progress journeys and valid model intentions keep their existing semantics.
const OUTDOOR_LEISURE=new Set(["plaza","garden","pond","market","orchard","park","harbor","meadow","spring","forest","lighthouse","reedbank","flowerSlope","waveDeck"]);
const SHELTER_PLANS=Object.freeze({
 bai:["library","read","阅读故事"],cheng:["library","read","整理资料"],
 lan:["cafe","socialize","和朋友喝杯热饮"],mi:["bakery","socialize","与邻居分享面包"],
 shi:["workshop","socialize","聊聊手工制作"],qing:["bakery","socialize","聊聊果园近况"],
 xi:["cafe","socialize","讲讲河道故事"],ye:["observatory","read","整理观星笔记"],
 hui:["atelier","read","整理雨雪写生画稿"],post:["library","socialize","整理邮路故事"],
 custom:["cafe","socialize","和邻居聊聊天"]
});
// Pure routine forecast shared by the world engine and client. It never
// predicts actual arrival or overrides recovery, conversations or AI plans.
// The completed public artwork inspires one scheduled fair-day trip in each
// seven-day period, starting after construction. No artwork means no change.
function coastMosaicOutingDay(world,day){
 const v=world?.coastMosaic?.complete?world.coastMosaic:world&&!world.player?coastMosaicView(world,null):null;
 if(!v?.complete||!Number.isSafeInteger(v.completedAt))return false;
 const first=Math.floor(v.completedAt/1440)+(v.completedAt%1440>=600?1:0);
 if(day<first)return false;const start=first+Math.floor((day-first)/7)*7;
 for(let d=start;d<start+7;d++)if(["clear","cloud"].includes(climateAt(d*1440+720).weather))return d===day;
 return false;
}
function residentFireflyHistory(n){
 const years=new Set(),rows=[];
 for(const m of (n?.memory||[]).slice().reverse()){
  if(m.type!=="fireflySight"||!Number.isSafeInteger(m.eventId)||m.eventId<=0||m.eventId>=1000000000||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot.at!==m.at||!natureCondition(GARDEN_FIREFLY_NOTE,m.at))continue;
  const year=climateAt(m.at).year;if(!years.has(year)){years.add(year);rows.push({at:m.at,eventId:m.eventId,year})}
 }
 return rows.slice(0,2);
}
function fireflyOutingUnlocked(w){
 if(!w)return false;
 if(w.communityGarden?.harvestEventId||!w.player&&w.communityGardenRecord&&communityGardenView(w,null).harvestEventId)return true;
 return !!w.player&&!w.player.publicId&&natureHistory(w.player).some(r=>r.id===GARDEN_FIREFLY_NOTE.id&&r.at<=w.minute);
}
// A completed shared installation inspires one genuine midday studio study.
// This alters only Hui's leisure block, not work, rest or recovery priorities.
const FLOWER_STUDY_GOAL="彩云画室 · 月铃花台配色写生";
const FLOWER_STUDY_TEXT="绘溪在彩云画室真正闲暇停留30分钟，完成月铃花台金紫配色写生。";
function flowerStandCompletion(w){
 if(!w||w.player&&!w.player.publicId)return null;
 const v=w.flowerStand?.complete?w.flowerStand:!w.player&&w.flowerStandRecords?flowerStandView(w,null):null;
 return v?.complete&&Number.isSafeInteger(v.completedAt)&&v.completedAt<=w.minute&&Number.isSafeInteger(v.completedEventId)&&v.completedEventId>0&&v.completedEventId<1000000000?{at:v.completedAt,eventId:v.completedEventId}:null;
}
function flowerStudyWindow(minute){return Number.isSafeInteger(minute)&&minute>=0&&minute%1440>=720&&minute%1440<840&&forestHobbyWeather(minute);}
function residentFlowerStandStudy(w){
 const board=flowerStandCompletion(w),n=w?.npcs?.find(n=>n.id==="hui");if(!board||!n)return null;
 for(const m of n.memory||[]){
  const at=m?.at;
  if(m?.type!=="flowerStandStudy"||m.placeId!=="atelier"||m.minutes!==30||!Number.isSafeInteger(m.eventId)||m.eventId<=board.eventId||m.eventId>=1000000000||!Number.isSafeInteger(at)||at>w.minute||at-30<board.at||
  !flowerStudyWindow(at-30)||!flowerStudyWindow(at)||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot?.at!==at||m.sourceSnapshot?.text!==FLOWER_STUDY_TEXT||m.evidenceIds?.length!==1||m.evidenceIds[0]!==board.eventId)continue;
  const e=w.events?.find(e=>e.id===m.eventId);
  if(e&&(e.eventType!=="flowerStandStudy"||e.npcId!=="hui"||e.placeId!=="atelier"||e.at!==at||e.minutes!==30||e.evidenceIds?.[0]!==board.eventId||e.x!==MAP_CONFIG.places.atelier.x||e.y!==MAP_CONFIG.places.atelier.y))continue;
  return {eventId:m.eventId,at,boardId:board.eventId,weather:climateAt(at).weather,sourceSnapshot:m.sourceSnapshot};
 }
 return null;
}
function flowerStandStudyPlanned(w,minute){
 const board=flowerStandCompletion(w);if(!board||residentFlowerStandStudy(w)||!flowerStudyWindow(minute))return false;
 const noon=Math.floor(minute/1440)*1440+720;
 return board.at<noon;
}
function residentFlowerStudyAt(w,n){
 const p=MAP_CONFIG.places.atelier;
 return !!(n?.id==="hui"&&flowerStandStudyPlanned(w,w.minute)&&n.location==="atelier"&&n.x===p.x&&n.y===p.y&&n.action==="wander"&&n.goal===FLOWER_STUDY_GOAL&&!n.destination&&!n.recovery&&
  professionView(w,n).complete&&residentSatiety(n)>30&&n.energy>=35&&!w.conversation?.participants.some(r=>r.id===n.id)&&w.hobbyTrip?.id!==n.id);
}
function flowerStudyQuery(q){return /花台写生|月铃花台见闻|绘溪.{0,8}花台配色/.test(String(q));}
function flowerStudyRecalls(w,n,q){
 if(!flowerStudyQuery(q))return null;
 const r=n.id==="hui"?residentFlowerStandStudy(w):null;
 return r?[{eventId:r.eventId,at:r.at,type:"flowerStandStudy",text:"我在彩云画室实际闲暇停留半小时，观察已共同完成的月铃花台并记录金紫配色草图。（公共花台 #"+r.boardId+"；本人写生 #"+r.eventId+"）"}]:[];
}
function bayShelterOpen(w){return Number.isSafeInteger(w?.bayShelterOpenedAt)&&w.bayShelterOpenedAt>=0&&w.bayShelterOpenedAt<=w.minute}
function residentRoutineAt(n,minute,world){
 const day=Math.floor(minute/1440),m=minute-day*1440,schedule=Object.hasOwn(SCHEDULES,n?.id)?SCHEDULES[n.id]:CUSTOM_SCHEDULE;
 const index=schedule.findIndex((row,i)=>m>=row[0]*60&&m<(schedule[i+1]?.[0]??24)*60);
 let [start,place,action,task]=schedule[index],basePlace=place,baseAction=action,c=climateAt(minute),sheltered=false;
 // Public artwork inspires a low-frequency morning visit, subject to existing life priorities.
 if(n?.id==="ye"&&start===10&&coastMosaicOutingDay(world,c.day)){place=basePlace="reedbank";task="沿南境潮岸散步，观察贝壳画与芦苇"}
 if(n?.id==="xi"&&start===12&&parkSeasonOpen(world)&&parkSeasonCondition(minute)&&!parkSeasonHistory(world,n).some(r=>r.season===c.season))task=parkSeasonGoal(c.season);
 if(n?.id==="lan"&&start===18&&c.season==="summer"&&c.seasonDay===1&&["clear","cloud"].includes(c.weather)&&fireflyOutingUnlocked(world)){place=basePlace="garden";action=baseAction="wander";task="夏夜花园散步，等候萤火"}
 // Returning from actual valley sketching is part of the same optional
 // outing; the 14–16 leisure block becomes return-to-studio, never forced work.
 if(n?.id==="hui"&&start===12&&flowerStandStudyPlanned(world,minute)){place=basePlace="atelier";action=baseAction="wander";task="月铃花台配色写生";}
 if(n?.id==="hui"&&start===14&&world&&residentValleyVisit(world,n)?.at>=day*1440){place=basePlace="atelier";task="溪谷写生后回画室整理灵感";}
 let goal=MAP_CONFIG.places[place].name+" · "+(task||({read:"阅读",work:"工作",rest:"休息",socialize:"与朋友相处",wander:"散步"}[action]));
 if(["rain","snow"].includes(c.weather)&&OUTDOOR_LEISURE.has(place)&&["wander","socialize"].includes(action)){
  const [shelter,activity,label]=Object.hasOwn(SHELTER_PLANS,n?.id)?SHELTER_PLANS[n.id]:SHELTER_PLANS.custom;
  place=shelter;action=activity;goal=c.weatherName+" · "+label;sheltered=true;
  // A nearby covered meeting spot avoids a long wet-weather commute. Only
  // the coastal leisure blocks change, never the fixed profession or rest.
  if(bayShelterOpen(world)&&["xi","ye"].includes(n?.id)&&(n.location==="bayShelter"||n.destination==="bayShelter"||world?.npcs?.filter(r=>["xi","ye"].includes(r.id)).every(r=>residentSocialNeed(r)))){place="bayShelter";action="socialize";goal=c.weatherName+" · 湾畔雨亭与邻居闲聊";}
 }
 return {from:day*1440+60*start,until:day*1440+60*(schedule[index+1]?.[0]??24),place,action,goal,basePlace,baseAction,sheltered};
}
// Night windows use the game clock, 22:00 through 06:00. Each bit is one
// observed half-hour. A rest bit requires both endpoints at the actual home,
// never a forecast or movement intent. No backfill, bonuses, or event-log churn.
const NIGHT_REST_START=1320,NIGHT_REST_END=360,NIGHT_REST_MINUTES=480,NIGHT_REST_KEEP=7;
function nightRestDay(minute){
 if(!Number.isSafeInteger(minute)||minute<0)return null;const day=Math.floor(minute/1440),hour=minute%1440;
 return hour>=NIGHT_REST_START?day:hour<NIGHT_REST_END&&day>0?day-1:null;
}
function residentNightRestAt(w,n){
 const home=MAP_CONFIG.places[n?.home];return !!home&&n.location===n.home&&n.x===home.x&&n.y===home.y&&n.action==="rest"&&!n.destination&&!n.recovery&&!w.conversation?.participants.some(p=>p.id===n.id);
}
function nightRestRecords(w,n){
 const current=nightRestDay(w.minute),latest=current??Math.floor(w.minute/1440)-1,seen=new Set(),out=[];
 for(const r of Array.isArray(n?.nightRestRecords)?n.nightRestRecords:[]){
  if(!Number.isSafeInteger(r?.day)||r.day<Math.max(0,latest-NIGHT_REST_KEEP)||r.day>latest||seen.has(r.day)||!Number.isSafeInteger(r.observed)||!Number.isSafeInteger(r.rest)||r.observed<=0||r.observed>65535||r.rest<0||r.rest>65535||(r.rest&~r.observed)!==0)continue;
  const start=r.day*1440+NIGHT_REST_START,slots=Math.min(16,Math.max(0,Math.floor((w.minute-start)/30))),legal=(1<<slots)-1;
  if((r.observed&~legal)!==0)continue;
  seen.add(r.day);out.push({day:r.day,observed:r.observed,rest:r.rest});
 }
 return out.sort((a,b)=>a.day-b.day).slice(-(NIGHT_REST_KEEP+1));
}
function nightRestMetrics(r){
 let observed=0,minutes=0,longest=0,run=0;
 const slots=Array.from({length:16},(_,i)=>{const bit=1<<i;if(r.observed&bit)observed+=30;if(r.rest&bit){minutes+=30;run+=30;longest=Math.max(longest,run);return "rest"}run=0;return r.observed&bit?"other":"unknown"});
 return {day:r.day,observed,minutes,longest,slots,complete:observed===NIGHT_REST_MINUTES};
}
function residentNightRestView(w,n){
 const day=nightRestDay(w.minute),records=nightRestRecords(w,n),current=day===null?null:nightRestMetrics(records.find(r=>r.day===day)||{day,observed:0,rest:0});
 const history=records.filter(r=>r.day!==day).slice(-NIGHT_REST_KEEP).reverse().map(nightRestMetrics);
 const lastDay=day===null?Math.floor(w.minute/1440)-1:day-1;return {home:n?.home,active:day!==null&&residentNightRestAt(w,n),night:day!==null,current,history,last:history.find(r=>r.day===lastDay)||null};
}
function nightRestQuery(q){return /昨晚.*休息|昨晚.*睡|夜间休息|夜间.*睡|休息了多久|睡了多久|睡了几小时|睡得怎么样/.test(q)}
function nightRestChatContext(w,n){
 const v=residentNightRestView(w,n),last=v.last;
 return {current:v.current?{day:v.current.day+1,observedMinutes:v.current.observed,actualHomeRestMinutes:v.current.minutes,longestContinuousMinutes:v.current.longest}:null,
 lastCompleted:last?{nightStartingDay:last.day+1,observedMinutes:last.observed,actualHomeRestMinutes:last.minutes,longestContinuousMinutes:last.longest}:null,currentlyRestingAtHome:v.active,definition:"22:00–06:00 游戏时间，仅真实在归属休息点且整段未移动、未交谈或紧急休整的30分钟；未观测不等于没有休息。"};
}
function residentScheduleView(w,minute=w.minute){
 if(!Number.isSafeInteger(minute)||minute<0)return null;
 return {minute,weather:climateAt(minute).weather,rows:(w.npcs||[]).map(n=>{
  const current=residentRoutineAt(n,minute,w),next=residentRoutineAt(n,current.until,w);
  return {id:n.id,current,next};
 })};
}

// Resident professional activities are shared world facts, not player rewards.
// Arrival alone never counts as a whole work interval.
const PROFESSIONS=Object.freeze({
 bai:{place:"library",action:"read",label:"研读故事集",icon:"📚"},
 cheng:{place:"cafe",action:"work",label:"整理学术笔记",icon:"📝"},
 lan:{place:"bakery",action:"work",label:"研究面包房食谱",icon:"🍲"},
 mi:{place:"bakery",action:"work",label:"面包房烘焙",icon:"🍞"},
 shi:{place:"workshop",action:"work",label:"工坊修理",icon:"🔧"},
 qing:{place:"orchard",action:"work",label:"照料果园",icon:"🌱"},
 xi:{place:"harbor",action:"work",label:"码头巡查",icon:"⚓"},
 ye:{place:"observatory",action:"work",label:"整理观星记录",icon:"🔭"},
 hui:{place:"atelier",action:"work",label:"画室创作",icon:"🎨"},
 post:{place:"postoffice",action:"work",label:"整理邮路与信件",icon:"✉️"},
 custom:{place:"market",action:"work",label:"集市日常工作",icon:"🧺"}
});
const PROFESSION_MINUTES=60;
// A postal carrier's real work occurs along a route, not just at a desk.
// Count a full 30-minute work interval at two distinct authorized stations.
const POSTAL_STATIONS=Object.freeze(["plaza","library","postoffice","bakery"]);
function postalStationAt(n){
 if(n?.id!=="post"||n.destination||n.action!=="work"||n.recovery||!POSTAL_STATIONS.includes(n.location))return null;
 const p=MAP_CONFIG.places[n.location];return n.x===p.x&&n.y===p.y?n.location:null;
}
function postalRouteView(w,n){
 const day=Math.floor(w.minute/1440),rows=n?.postalRoute?.day===day&&Array.isArray(n.postalRoute.stops)?n.postalRoute.stops:[],stops=[];
 for(const r of rows){
  if(!r||!POSTAL_STATIONS.includes(r.place)||!Number.isSafeInteger(r.at)||Math.floor(r.at/1440)!==day||!Number.isSafeInteger(r.eventId)||r.eventId<=0||stops.some(s=>s.place===r.place)||stops.length&&(r.at<=stops.at(-1).at||r.eventId<=stops.at(-1).eventId))continue;
  stops.push({place:r.place,at:r.at,eventId:r.eventId});if(stops.length===2)break;
 }
 const completed=n?.professionDay?.day===day&&n.professionDay.minutes===60&&Number.isSafeInteger(n.professionDay.eventId)&&n.professionDay.eventId>0&&Number.isSafeInteger(n.professionDay.completedAt);
 if(stops.length===2&&!completed)stops.pop();
 return {day,stops,count:stops.length,target:2};
}
// Live postal progress is a read-only view of the current authoritative route.
// A walking destination, current work pose and published issue are distinct.
function postalLiveView(w){
 const n=w?.npcs?.find(n=>n.id==="post");if(!n||!mapPassable(n.x,n.y))return null;
 const route=postalRouteView(w,n),stops=route.stops.filter(s=>s.at<=w.minute&&s.eventId<1000000000);
 const issued=postalBulletinHistory(w).find(r=>r.day===route.day),done=professionView(w,n).complete;
 const talking=w.conversation?.participants?.some(p=>p.id===n.id);
 const target=n.action==="walk"&&n.arrivalAction==="work"&&POSTAL_STATIONS.includes(n.destination)&&!n.recovery&&!talking?n.destination:null;
 const station=!talking?postalStationAt(n):null;
 const current=target||station,planned=residentRoutineAt(n,w.minute,w);
 const qualifying=!!current&&!done&&!stops.some(s=>s.place===current)&&planned.place===current&&planned.action==="work";
 const phase=target?"travel":station?"work":n.recovery?"recovery":talking?"conversation":"other";
 return {day:route.day,stops,count:stops.length,phase,place:current,qualifying,done,issued:issued||null};
}
// A town newspaper reports engine facts available to the whole town, not
// private chat, a resident's unexecuted plan, or a first-person eyewitness claim.
function postalBulletinFact(w,e){
 const byId=id=>w.npcs?.find(n=>n.id===id),validId=id=>Number.isSafeInteger(id)&&id>0&&id<1000000000;
 if(!e||!validId(e.id)||!Number.isSafeInteger(e.at)||e.at<0||e.at>w.minute)return null;
 const base={eventId:e.id,at:e.at};
 if(e.eventType==="professionComplete"&&e.npcId!=="post"&&byId(e.npcId)&&e.minutes===60&&e.professionDay===Math.floor(e.at/1440)&&e.placeId===professionSpec(byId(e.npcId)).place)
  return {...base,kind:"work",residentIds:[e.npcId],placeId:e.placeId};
 if(e.eventType==="npcTrade"&&byId(e.buyerId)&&byId(e.sellerId)&&e.buyerId!==e.sellerId&&e.itemId==="honeyBread"&&e.price===NPC_BREAD_PRICE&&["cafe","bakery"].includes(e.placeId))
  return {...base,kind:"trade",residentIds:[e.buyerId,e.sellerId],placeId:e.placeId};
 if(e.kind==="social"&&typeof e.sessionId==="string"&&Array.isArray(e.dialogue)&&e.dialogue.length>=2){
  const ids=[...new Set(e.dialogue.map(l=>l.id))];
  if(ids.length===2&&ids.every(id=>byId(id))&&e.sessionId.endsWith("-"+ids.slice().sort().join("|"))&&(e.location===null||Object.hasOwn(MAP_CONFIG.places,e.location)))return {...base,kind:"conversation",residentIds:ids,placeId:e.location};
 }
 return null;
}
function postalBulletinHistory(w){
 const post=w?.npcs?.find(n=>n.id==="post"),records=[],days=new Set(),pub=id=>Number.isSafeInteger(id)&&id>0&&id<1000000000,validTime=t=>Number.isSafeInteger(t)&&t>=0&&t<=w.minute,known=id=>w.npcs.some(n=>n.id===id);
 const raw=[];
 for(const r of Array.isArray(post?.bulletins)?post.bulletins:[]){
  if(!r||!pub(r.eventId)||!validTime(r.at)||r.day!==Math.floor(r.at/1440)||days.has(r.day)||!Array.isArray(r.stops)||r.stops.length!==2)continue;
  const [a,b]=r.stops;
  const goodStop=s=>s&&POSTAL_STATIONS.includes(s.place)&&pub(s.eventId)&&s.eventId<r.eventId&&validTime(s.at)&&Math.floor(s.at/1440)===r.day&&s.at<=r.at;
  if(!goodStop(a)||!goodStop(b)||a.place===b.place||a.at>=b.at||a.eventId>=b.eventId||b.at!==r.at)continue;
  days.add(r.day);raw.push(r);
 }
 for(const r of raw){
  const [a,b]=r.stops;
  const prior=r.priorIssue,previous=raw.find(x=>x.day===r.day-1),oldest=raw.length>=7&&raw.every(x=>x.day>=r.day);
  const cutoff=prior&&pub(prior.eventId)&&prior.eventId<r.eventId&&validTime(prior.at)&&Math.floor(prior.at/1440)===r.day-1&&
    (previous?previous.eventId===prior.eventId&&previous.at===prior.at:oldest)?{eventId:prior.eventId,at:prior.at}:null;
  let carried=false;
  const highlights=[],seen=new Set();
  for(const h of Array.isArray(r.highlights)?r.highlights:[]){
   if(!h||!pub(h.eventId)||h.eventId>=r.eventId||seen.has(h.eventId)||!validTime(h.at)||h.at>r.at||!Array.isArray(h.residentIds)||!h.residentIds.every(known))continue;
   const carry=Math.floor(h.at/1440)===r.day-1&&cutoff&&h.at>cutoff.at&&h.eventId>cutoff.eventId;
   if(Math.floor(h.at/1440)!==r.day&&(!carry||carried))continue;
   const ids=h.residentIds,place=h.placeId,valid=h.kind==="work"&&ids.length===1&&ids[0]!=="post"&&place===professionSpec(w.npcs.find(n=>n.id===ids[0])).place||h.kind==="trade"&&ids.length===2&&ids[0]!==ids[1]&&["cafe","bakery"].includes(place)||h.kind==="conversation"&&ids.length===2&&ids[0]!==ids[1]&&(place===null||Object.hasOwn(MAP_CONFIG.places,place));
   if(!valid)continue;
   seen.add(h.eventId);if(carry)carried=true;highlights.push({eventId:h.eventId,at:h.at,kind:h.kind,residentIds:ids.slice(),placeId:place,...(carry?{carry:true}:{})});if(highlights.length===3)break;
  }
  records.push({day:r.day,at:r.at,eventId:r.eventId,stops:[a,b].map(s=>({place:s.place,at:s.at,eventId:s.eventId})),highlights,...(carried?{priorIssue:cutoff}:{})});
 }
 return records.sort((a,b)=>b.day-a.day).slice(0,7);
}
// A personal tour follows two already-confirmed postal stops from one real
// issue in order. The snapshot survives the bulletin's seven-issue rotation.
function postalReviewView(w){
 const p=w.player||{},r=p.postalReview,ids=id=>Number.isSafeInteger(id)&&id>0,tm=t=>Number.isSafeInteger(t)&&t>=0&&t<=w.minute;
 const issue=postalBulletinHistory(w)[0]||null;
 const valid=!!(r&&ids(r.issueId)&&r.issueId<1000000000&&tm(r.issueAt)&&tm(r.acceptedAt)&&r.acceptedAt>=r.issueAt&&ids(r.acceptedEventId)&&r.acceptedEventId>r.issueId&&Array.isArray(r.stops)&&r.stops.length===2&&r.stops[0].place!==r.stops[1].place&&r.stops.every(s=>POSTAL_STATIONS.includes(s.place)&&tm(s.at)&&ids(s.eventId)&&s.eventId<r.issueId&&Math.floor(s.at/1440)===Math.floor(r.issueAt/1440))&&r.stops[0].at<r.stops[1].at&&r.stops[0].eventId<r.stops[1].eventId&&r.stops[1].at===r.issueAt);
 const visits=[];
 if(valid)for(const row of Array.isArray(r.visits)?r.visits:[]){
  const stop=r.stops[visits.length];if(!stop||row.place!==stop.place||row.stopEventId!==stop.eventId||!ids(row.eventId)||row.eventId<=(visits.at(-1)?.eventId||r.acceptedEventId)||!tm(row.at)||row.at<(visits.at(-1)?.at||r.acceptedAt)||!mapPassable(row.x,row.y)||(mapRoute(row,MAP_CONFIG.places[stop.place])?.length??Infinity)>3)break;
  visits.push(row);
 }
 const done=valid&&visits.length===2&&ids(r.finishEventId)&&r.finishEventId>visits[1].eventId&&tm(r.finishedAt)&&r.finishedAt>=visits[1].at;
 const n=w.npcs?.find(n=>n.id==="post"),next=valid&&!done&&visits.length<2?r.stops[visits.length]:null,point=done?null:next?MAP_CONFIG.places[next.place]:valid?n:MAP_CONFIG.places.postoffice,path=point&&mapPassable(p.x,p.y)?mapLegalRadiusRoute(p,point,3):null;
 const near=path?.length===0,availablePost=!!n&&!n.destination&&!n.recovery&&n.action!=="rest"&&!w.conversation?.participants?.some(a=>a.id===n.id);
 return {issue,record:valid?r:null,visits,next,done,path,canAccept:!valid&&!!issue&&near,canVisit:!!next&&near,canFinish:valid&&!done&&visits.length===2&&near&&availablePost,postName:n?.name||"小邮",availablePost};
}
function postalBulletinHeadline(w,h){
 const names=h.residentIds.map(id=>w.npcs.find(n=>n.id===id)?.name||"居民"),place=h.placeId?MAP_CONFIG.places[h.placeId].name:"小镇街道";
 return (h.carry?"【上期之后】":"")+(h.kind==="work"?names[0]+"在"+place+"实际完成了"+(h.carry?"":"今日")+"职业活动。":h.kind==="trade"?names[0]+"在"+place+"向"+names[1]+"购买了蜜果面包。":names[0]+"与"+names[1]+"在"+place+"完成了一次真实会话。");
}
// A bounded first library reading note per resident; both the actual
// settled reading and the published report are kept distinct from eyewitness.
function residentLibraryNews(w,n){
 if(!["bai","cheng"].includes(n?.id)||!n.memory?.some(m=>m.type==="residentLibraryNews"))return null;
 const pub=id=>Number.isSafeInteger(id)&&id>0&&id<1000000000,issues=postalBulletinHistory(w);
 for(const m of (n.memory||[]).slice().reverse()){
  const f=m.libraryNews,s=m.sourceSnapshot;
  if(m.type!=="residentLibraryNews"||m.placeId!=="library"||m.readerId!==n.id||!pub(m.eventId)||s?.eventId!==m.eventId||s.at!==m.at||!Number.isSafeInteger(m.at)||m.at>w.minute||m.minutes!==30||!f||!pub(f.issueId)||!pub(f.fact?.eventId)||f.fact.eventId>=f.issueId||f.issueId>=m.eventId||!Number.isSafeInteger(f.issueAt)||f.issueAt>m.at-30||!Number.isSafeInteger(f.fact.at)||f.fact.at>f.issueAt||!Array.isArray(f.fact.residentIds)||!f.fact.residentIds.every(id=>w.npcs.some(x=>x.id===id)))continue;
  const fact=f.fact,valid=fact.kind==="work"&&fact.residentIds.length===1&&fact.placeId===professionSpec(w.npcs.find(x=>x.id===fact.residentIds[0])).place||fact.kind==="trade"&&fact.residentIds.length===2&&fact.residentIds[0]!==fact.residentIds[1]&&["cafe","bakery"].includes(fact.placeId)||fact.kind==="conversation"&&fact.residentIds.length===2&&fact.residentIds[0]!==fact.residentIds[1]&&(fact.placeId===null||Object.hasOwn(MAP_CONFIG.places,fact.placeId));
  if(!valid)continue;
  const issue=issues.find(i=>i.eventId===f.issueId),raw=w.events.find(e=>e.id===m.eventId);
  if(raw&&(raw.eventType!=="residentLibraryNews"||raw.npcId!==n.id||raw.placeId!=="library"||raw.at!==m.at||raw.libraryNews?.issueId!==f.issueId||raw.libraryNews?.fact?.eventId!==fact.eventId))continue;
  if(issue){const original=issue.highlights.find(h=>h.eventId===fact.eventId);if(issue.at!==f.issueAt||!original||original.at!==fact.at||original.kind!==fact.kind||original.placeId!==fact.placeId||original.residentIds.join("|")!==fact.residentIds.join("|"))continue}
  else if(!issues.length||issues.some(i=>i.at<=f.issueAt))continue;
  return {readerId:n.id,eventId:m.eventId,at:m.at,issueId:f.issueId,issueAt:f.issueAt,fact:{...fact,residentIds:fact.residentIds.slice()}};
 }
 return null;
}
function libraryNewsAt(w,n){
 const p=MAP_CONFIG.places.library;return !!(["bai","cheng"].includes(n?.id)&&n.location==="library"&&n.x===p.x&&n.y===p.y&&n.action==="read"&&!n.destination&&!n.recovery&&!w.conversation?.participants.some(r=>r.id===n.id)&&professionView(w,n).complete);
}
// Optional shared shelf: one actual post-work reading interval per reader
// per game day. The second reader can follow a prior public shelf entry.
function libraryBookClubOpen(w){return Number.isSafeInteger(w?.libraryBookClubOpenedAt)&&w.libraryBookClubOpenedAt>=0&&w.libraryBookClubOpenedAt<=w.minute}
function libraryBookClubHistory(w){
 if(!libraryBookClubOpen(w))return [];
 const out=[],seen=new Set(),days=new Set(),ids=new Set(),validId=v=>Number.isSafeInteger(v)&&v>0&&v<1000000000;
 for(const r of Array.isArray(w.libraryBookClubReads)?w.libraryBookClubReads:[]){
  const key=r?.readerId+"|"+r?.bookId,day=r?.readerId+"|"+Math.floor(r?.at/1440);
  if(!r||!["bai","cheng"].includes(r.readerId)||!LIBRARY_TRAILS.some(b=>b.id===r.bookId)||seen.has(key)||days.has(day)||ids.has(r.eventId)||!validId(r.eventId)||!validId(r.workId)||r.workId>=r.eventId||!Number.isSafeInteger(r.at)||r.at> w.minute||r.at-30<w.libraryBookClubOpenedAt||!Number.isSafeInteger(r.workAt)||r.workAt>r.at-30||Math.floor(r.workAt/1440)!==Math.floor(r.at/1440)||r.minutes!==30)continue;
  const prior=r.priorId===null?null:out.find(p=>p.eventId===r.priorId&&p.readerId!==r.readerId&&p.bookId===r.bookId&&p.at<=r.at-30);
  if(r.priorId!==null&&!prior)continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.eventType!=="residentClubBookRead"||e.npcId!==r.readerId||e.bookId!==r.bookId||e.at!==r.at||e.placeId!=="library"||e.minutes!==30||e.workId!==r.workId||e.priorId!==r.priorId))continue;
  out.push({readerId:r.readerId,bookId:r.bookId,eventId:r.eventId,at:r.at,minutes:30,workId:r.workId,workAt:r.workAt,priorId:r.priorId});seen.add(key);days.add(day);ids.add(r.eventId);
 }
 return out.slice(0,6);
}
// A discussion is separate from two independent reading receipts. Only an
// actual closed rule conversation between both readers may add this record.
function libraryBookDialogue(bookId){
 const b=LIBRARY_TRAILS.find(b=>b.id===bookId);if(!b)return [];
 const thoughts={"forest-pages":["林间的小径不急着抵达终点。","我也喜欢书里为偶然留一点时间的想法。"],"water-pages":["池边听水声，能让一天的计划慢下来。","是啊，书中的留白让我想起安静的岸边。"],"post-pages":["信封很轻，却能把心意送到远处。","我也喜欢书里说的，每一次等待都有方向。"]}[bookId];
 return [{id:"bai",text:"橙璃，我读了《"+b.title+"》。"+thoughts[0]},{id:"cheng",text:"我也读完了。"+thoughts[1]}];
}
function libraryBookDiscussionHistory(w){
 const reads=libraryBookClubHistory(w),out=[],seen=new Set(),ids=new Set();
 for(const r of Array.isArray(w?.libraryBookDiscussions)?w.libraryBookDiscussions:[]){
  if(!r||seen.has(r.bookId)||ids.has(r.eventId)||!Number.isSafeInteger(r.eventId)||r.eventId<=0||r.eventId>=1000000000||!Number.isSafeInteger(r.openedAt)||!Number.isSafeInteger(r.at)||r.at<r.openedAt||r.at>w.minute||r.placeId!=="library")continue;
  const bai=reads.find(x=>x.readerId==="bai"&&x.bookId===r.bookId&&x.eventId===r.baiId),cheng=reads.find(x=>x.readerId==="cheng"&&x.bookId===r.bookId&&x.eventId===r.chengId);
  if(!bai||!cheng||bai.at>r.openedAt||cheng.at>r.openedAt||r.eventId<=Math.max(bai.eventId,cheng.eventId))continue;
  const e=w.events?.find(e=>e.id===r.eventId),lines=libraryBookDialogue(r.bookId);
  if(e&&(e.kind!=="social"||e.source!=="rule"||e.openedAt!==r.openedAt||e.at!==r.at||e.location!==r.placeId||e.libraryBookDiscussion?.bookId!==r.bookId||e.libraryBookDiscussion?.baiId!==r.baiId||e.libraryBookDiscussion?.chengId!==r.chengId||!lines.every((l,i)=>e.dialogue?.[i]?.id===l.id&&e.dialogue[i].text===l.text&&e.dialogue[i].at===r.openedAt&&e.dialogue[i].source==="rule")))continue;
  out.push({bookId:r.bookId,baiId:r.baiId,chengId:r.chengId,eventId:r.eventId,openedAt:r.openedAt,at:r.at,placeId:r.placeId});seen.add(r.bookId);ids.add(r.eventId);
 }
 return out.slice(0,3);
}
function libraryBookClubView(w){
 const opened=libraryBookClubOpen(w),rows=libraryBookClubHistory(w),discussions=libraryBookDiscussionHistory(w),path=w.player?mapLegalRadiusRoute(w.player,MAP_CONFIG.places.library,3):null;
 return {opened,rows,discussions,discussed:discussions.length,path,near:path?.length===0,count:rows.length,pairs:LIBRARY_TRAILS.filter(b=>rows.filter(r=>r.bookId===b.id).length===2).length,entries:LIBRARY_TRAILS.map(b=>({...b,readers:rows.filter(r=>r.bookId===b.id),discussion:discussions.find(r=>r.bookId===b.id)||null}))};
}
// Only the two actual readers may discuss their own recorded report.
function libraryNewsDiscussionView(w,n,source=w){
 if(!["bai","cheng"].includes(n?.id)||!w?.player)return null;
 const actual=source.npcs.find(a=>a.id===n.id),note=residentLibraryNews(source,actual),r=w.player.libraryNewsDiscussions?.[n.id];
 const record=note&&r&&r.readerEventId===note.eventId&&r.issueId===note.issueId&&r.factId===note.fact.eventId&&Number.isSafeInteger(r.eventId)&&r.eventId>note.eventId&&Number.isSafeInteger(r.at)&&r.at>=note.at&&r.at<=w.minute&&Number.isSafeInteger(r.gain)&&r.gain>=0&&r.gain<=3?{eventId:r.eventId,at:r.at,readerEventId:r.readerEventId,issueId:r.issueId,factId:r.factId,gain:r.gain}:null;
 const path=mapLegalRadiusRoute(w.player,MAP_CONFIG.places.library,3),near=path?.length===0,available=!!note&&libraryNewsAt(source,actual);
 return {npc:n.id,note,record,path,near,available,ready:available&&near&&!record};
}
// Recent reported news is not a personal eyewitness record. The actual
// conversation receipt and matching retained public issue are both needed.
function residentBulletinShares(w,n){
 const issues=postalBulletinHistory(w),out=[],seen=new Set();
 for(const m of (n?.memory||[]).slice().reverse()){
  const f=m.bulletinExchange;
  if(!f||m.type!=="chat"||!Number.isSafeInteger(m.eventId)||m.eventId<=0||m.eventId>=1000000000||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot.at!==m.at||m.at>w.minute||
     !w.npcs?.some(x=>x.id===f.listenerId&&x.id!=="post")||!["post",f.listenerId].includes(n.id)||!m.sessionId?.endsWith("-"+["post",f.listenerId].sort().join("|"))||seen.has(f.issueEventId))continue;
  const issue=issues.find(r=>r.eventId===f.issueEventId&&r.at===f.issueAt&&r.at<=m.at&&r.eventId<m.eventId);
  const fact=issue?.highlights.find(h=>h.eventId===f.factEventId&&h.at===f.factAt);if(!fact)continue;
  seen.add(f.issueEventId);out.push({role:n.id==="post"?"speaker":"listener",listenerId:f.listenerId,eventId:m.eventId,at:m.at,issueEventId:issue.eventId,issueAt:issue.at,fact});
  if(out.length===3)break;
 }
 return out;
}
function professionSpec(n){return Object.hasOwn(PROFESSIONS,n?.id)?PROFESSIONS[n.id]:PROFESSIONS.custom}
// Up to six observed half-hour engine intervals. Never reconstruct earlier
// footsteps from destination, event summaries, or client-side interpolations.
const RESIDENT_TRAIL_TICKS=6,RESIDENT_TRAIL_STEP_CAP=5;
function residentRecentTrail(w,n){
 const rows=[],validPoint=p=>p&&mapPassable(p.x,p.y),same=(a,b)=>a?.x===b?.x&&a?.y===b?.y;
 if(!Number.isSafeInteger(w?.minute)||!validPoint(n))return {rows,steps:0,minutes:0};
 let at=w.minute,end={x:n.x,y:n.y};
 for(const r of (Array.isArray(n.recentFootsteps)?n.recentFootsteps.slice(-RESIDENT_TRAIL_TICKS).reverse():[])){
  if(!r||r.at!==at||r.at<30||!Array.isArray(r.points)||r.points.length<1||r.points.length>RESIDENT_TRAIL_STEP_CAP+1||!r.points.every(validPoint)||!same(r.points.at(-1),end)||!r.points.every((p,i)=>!i||Math.abs(p.x-r.points[i-1].x)+Math.abs(p.y-r.points[i-1].y)===1))break;
  rows.unshift({at:r.at,points:r.points.map(p=>({x:p.x,y:p.y}))});at-=30;end=r.points[0];
 }
 return {rows,steps:rows.reduce((sum,r)=>sum+r.points.length-1,0),minutes:rows.length*30};
}
// The same three legal walking steps as landmark interaction, not a
// rectangular distance estimate. Count only transitions in validated traces;
// the timestamp is the containing half-hour, not a fabricated exact minute.
function landmarkResidentFlow(w,id){
 if(!Object.hasOwn(MAP_CONFIG.places,id)||!Number.isSafeInteger(w?.minute)||w.minute<0)return null;
 const center=MAP_CONFIG.places[id],key=p=>p.x+","+p.y,inside=new Set([key(center)]),queue=[{x:center.x,y:center.y,d:0}];
 for(let i=0;i<queue.length;i++){
  const p=queue[i];if(p.d===3)continue;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const q={x:p.x+dx,y:p.y+dy,d:p.d+1},k=key(q);
   if(mapPassable(q.x,q.y)&&!inside.has(k)){inside.add(k);queue.push(q)}
  }
 }
 const contains=p=>inside.has(key(p)),local=[],crossings=[],seen=new Set();
 let observedResidents=0,observedMinutes=0;
 for(const n of w.npcs||[]){
  if(!n||typeof n.id!=="string"||seen.has(n.id)||!mapPassable(n.x,n.y))continue;
  seen.add(n.id);
  const rows=residentRecentTrail(w,n).rows;
  if(rows.length){observedResidents++;observedMinutes=Math.max(observedMinutes,rows.length*30)}
  for(const r of rows)for(let i=1;i<r.points.length;i++){
   const a=r.points[i-1],b=r.points[i],before=contains(a),after=contains(b);
   if(before!==after)crossings.push({id:n.id,kind:after?"enter":"leave",at:r.at,step:i,point:{x:b.x,y:b.y}});
  }
  if(contains(n)){
   let minutes=0;
   for(const r of rows.slice().reverse()){if(!r.points.every(contains))break;minutes+=30}
   local.push({id:n.id,minutes,observed:rows.length>0});
  }
 }
 crossings.sort((a,b)=>b.at-a.at||b.id.localeCompare(a.id)||b.step-a.step);
 return {local,observedResidents,observedMinutes,crossings};
}
// Seven game days including today, one bounded slot per actual half-hour.
// The slot belongs to its starting day, including 23:30 -> midnight.
// "." means unobserved, "0" means observed without a change of grid.
const RESIDENT_WALK_DAYS=7,RESIDENT_WALK_SLOTS=48,RESIDENT_WALK_EMPTY=".".repeat(RESIDENT_WALK_SLOTS);
function residentWalkDayRecords(w,n){
 const minute=w?.minute;if(!Number.isSafeInteger(minute)||minute<0)return [];
 const today=Math.floor(minute/1440),raw=Array.isArray(n?.walkDayRecords)?n.walkDayRecords.slice(-RESIDENT_WALK_DAYS):[],counts=new Map(),out=[];
 for(const r of raw)if(Number.isSafeInteger(r?.day))counts.set(r.day,(counts.get(r.day)||0)+1);
 for(const r of raw){
  if(!Number.isSafeInteger(r?.day)||r.day<Math.max(0,today-RESIDENT_WALK_DAYS+1)||r.day>today||counts.get(r.day)!==1||typeof r.slots!=="string"||!/^[.0-5]{48}$/.test(r.slots)||!/[0-5]/.test(r.slots))continue;
  const elapsed=Math.min(48,Math.floor((minute-r.day*1440)/30));
  if(/[0-5]/.test(r.slots.slice(elapsed)))continue;
  out.push({day:r.day,slots:r.slots});
 }
 return out.sort((a,b)=>a.day-b.day);
}
function residentWalkDayMetrics(day,slots,minute){
 const elapsed=Math.max(0,Math.min(48,Math.floor((minute-day*1440)/30))),observed=[...slots].filter(s=>s!==".").length,moving=[...slots].filter(s=>s>="1"&&s<="5").length;
 return {day,slots,elapsed,observed,moving,steps:[...slots].reduce((sum,s)=>sum+(s==="."?0:Number(s)),0),complete:elapsed===48&&observed===48};
}
function residentWalkDayView(w,n){
 const minute=w?.minute,today=Math.floor(minute/1440);
 if(!Number.isSafeInteger(minute)||minute<0)return {today:null,history:[]};
 const stored=residentWalkDayRecords(w,n);
 const days=Array.from({length:Math.min(today+1,RESIDENT_WALK_DAYS)},(_,i)=>today-i).map(day=>residentWalkDayMetrics(day,stored.find(r=>r.day===day)?.slots||RESIDENT_WALK_EMPTY,minute));
 return {today:days[0],history:days};
}
function residentWalkDayQuery(q){return /^(?:你)?(?:今天|今日|昨天|昨日|过去七天|最近七天|近7天|最近7天)?(?:实际)?(?:走了(?:多远|多少格|多少步)|步行(?:了多少格|了多远|记录|日历|距离)|步行日历)[？?。!！]*$/.test(String(q).trim())}
function residentWalkDayChatContext(w,n,q){
 if(!residentWalkDayQuery(q))return undefined;
 const v=residentWalkDayView(w,n),past=/昨天|昨日/.test(q),week=/七天|7天|日历/.test(q),days=week?v.history:past?v.history.slice(1,2):v.history.slice(0,1);
 return {days:days.map(d=>({day:d.day+1,steps:d.observed?d.steps:null,observedHalfHours:d.observed,elapsedHalfHours:d.elapsed,movingHalfHours:d.observed?d.moving:null})),definition:"仅实际合法移动格数，未观测不等于0，不把计划或游戏分钟当成步数。"};
}
// Count each actual arrival step in a recent validated NPC trace; the
// colour represents distinct residents, not simultaneous crowd density.
function residentFootfall(w,minutes=180){
 const window=[30,90,180].includes(minutes)?minutes:180,cells=new Map(),movers=new Set(),seen=new Set();
 let steps=0,observedMinutes=0,observedResidents=0;
 for(const n of (w?.npcs||[])){
  if(!n||typeof n.id!=="string"||!n.id||seen.has(n.id))continue;seen.add(n.id);
  const rows=residentRecentTrail(w,n).rows.slice(-window/30);
  if(rows.length){observedResidents++;observedMinutes=Math.max(observedMinutes,rows.length*30)}
  for(const row of rows)for(const p of row.points.slice(1)){
   const key=p.x+","+p.y,cell=cells.get(key)||{x:p.x,y:p.y,steps:0,residents:new Set()};
   cell.steps++;cell.residents.add(n.id);cells.set(key,cell);steps++;movers.add(n.id);
  }
 }
 const points=[...cells.values()].map(c=>({x:c.x,y:c.y,steps:c.steps,ids:[...c.residents].sort(),count:c.residents.size})).sort((a,b)=>b.count-a.count||b.steps-a.steps||a.y-b.y||a.x-b.x);
 return {window,observedMinutes,observedResidents,movers:movers.size,steps,points};
}
// An actual parallel walking segment is not an inferred friendship,
// conversation, appointment, or future path. Match equal microsteps only.
function residentSameRoute(w,minutes=180){
 const window=[30,90,180].includes(minutes)?minutes:180,byId=new Map(),rows=[];
 for(const n of w?.npcs||[])if(typeof n.id==="string"&&n.id&&!byId.has(n.id))byId.set(n.id,new Map(residentRecentTrail(w,n).rows.slice(-window/30).map(r=>[r.at,r.points])));
 const ids=[...byId.keys()].sort(),close=(p,q)=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y)<=2&&(mapRoute(p,q)?.length??Infinity)<=2;
 for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
  const a=ids[i],b=ids[j],bs=byId.get(b);
  for(const [at,ap] of byId.get(a)){
   const bp=bs.get(at);if(ap.length<4||!bp||bp.length<4)continue;
   let run=0,best=0,end=0;
   for(let k=1;k<Math.min(ap.length,bp.length);k++){
    const p=ap[k],q=bp[k],x=ap[k-1],y=bp[k-1];
    const same=p.x-x.x===q.x-y.x&&p.y-x.y===q.y-y.y;
    run=same&&close(x,y)&&close(p,q)?run+1:0;
    if(run>best){best=run;end=k;}
   }
   if(best>=3)rows.push({at,ids:[a,b],fromStep:end-best,toStep:end,steps:best,paths:[ap.slice(end-best,end+1),bp.slice(end-best,end+1)]});
  }
 }
 return rows.sort((a,b)=>b.at-a.at||b.steps-a.steps||a.ids.join("|").localeCompare(b.ids.join("|")));
}
function sameRouteFrame(row,step){
 if(!row||!Number.isInteger(step)||step<0||step>row.steps||!Array.isArray(row.paths)||row.paths.length!==2||!row.paths.every(p=>p.length===row.steps+1))return null;
 return {at:row.at,step:row.fromStep+step,index:step,steps:row.steps,positions:row.paths.map((p,i)=>({id:row.ids[i],x:p[step].x,y:p[step].y})),paths:row.paths.map(p=>p.slice(0,step+1))};
}
// A souvenir is explicitly requested while a resident is genuinely idle
// at a named landmark. It never starts, delays or claims a conversation.
const PORTRAIT_ACTIONS=Object.freeze(["wander","read","socialize"]);
function residentPortraitAt(w,n){
 const p=typeof n?.location==="string"&&Object.hasOwn(MAP_CONFIG.places,n.location)?MAP_CONFIG.places[n.location]:null;
 if(!WITNESS_IDS.includes(n?.id)||!p||n.x!==p.x||n.y!==p.y||n.destination||n.recovery||!PORTRAIT_ACTIONS.includes(n.action)||professionAt(n,professionSpec(n))||w.conversation?.participants?.some(r=>r.id===n.id))return null;
 return {id:n.id,place:n.location,x:n.x,y:n.y,action:n.action};
}
function residentPortraitHistory(w){
 const out=[],seen=new Set(),ids=new Set();
 for(const r of Array.isArray(w?.player?.residentPortraits)?w.player.residentPortraits:[]){
  const p=typeof r?.place==="string"&&Object.hasOwn(MAP_CONFIG.places,r.place)?MAP_CONFIG.places[r.place]:null;
  if(!p||!WITNESS_IDS.includes(r.id)||seen.has(r.id)||ids.has(r.eventId)||!Number.isSafeInteger(r.eventId)||r.eventId<1||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute||r.x!==p.x||r.y!==p.y||!PORTRAIT_ACTIONS.includes(r.action)||!Number.isInteger(r.style)||r.style<0||r.style>5||!mapPassable(r.playerX,r.playerY)||(mapRoute({x:r.playerX,y:r.playerY},p)?.length??Infinity)>3)continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.eventType!=="residentPortraitTaken"||e.at!==r.at||e.npcId!==r.id||e.placeId!==r.place||e.playerX!==r.playerX||e.playerY!==r.playerY||e.pose!==r.action||e.style!==r.style))continue;
  out.push({id:r.id,place:r.place,x:p.x,y:p.y,at:r.at,action:r.action,style:r.style,playerX:r.playerX,playerY:r.playerY,eventId:r.eventId});seen.add(r.id);ids.add(r.eventId);
 }
 return out.sort((a,b)=>a.at-b.at||a.eventId-b.eventId).slice(0,WITNESS_IDS.length);
}
function residentPortraitView(w){
 const history=residentPortraitHistory(w),entries=WITNESS_IDS.map(id=>{
  const n=w.npcs?.find(n=>n.id===id),record=history.find(r=>r.id===id)||null,active=!record&&residentPortraitAt(w,n),route=active&&w.player?mapLegalRadiusRoute(w.player,active,3):null;
  return {id,name:n?.name||CHRONICLE_RESIDENTS[id],record,active:active||null,route,ready:route?.length===0};
 });
 return {history,entries,count:history.length,total:WITNESS_IDS.length};
}
// Two fixed wall frames refer to real, already-earned private portraits.
// Display is reversible and neither consumes the original card nor creates a new one.
const HOME_PORTRAIT_SLOTS=Object.freeze(["left","right"]);
function homePortraitWallView(w){
 const records=residentPortraitHistory(w),raw=w?.player?.homePortraitWall,used=new Set(),slots={left:null,right:null};
 for(const slot of HOME_PORTRAIT_SLOTS){
  const r=raw?.[slot],photo=records.find(p=>p.id===r?.id&&p.eventId===r?.portraitId);
  if(!photo||used.has(photo.id)||!Number.isSafeInteger(r.eventId)||r.eventId<=photo.eventId||!Number.isSafeInteger(r.at)||r.at<photo.at||r.at>w.minute)continue;
  const e=w.events?.find(x=>x.id===r.eventId);
  if(e&&(e.eventType!=="homePortraitDisplayed"||e.at!==r.at||e.slot!==slot||e.npcId!==photo.id||e.evidenceIds?.[0]!==photo.eventId))continue;
  slots[slot]={slot,id:photo.id,portraitId:photo.eventId,eventId:r.eventId,at:r.at,photo};used.add(photo.id);
 }
 const path=w?.player?mapLegalRadiusRoute(w.player,MAP_CONFIG.places.cottage,3):null;
 return {slots,records,count:used.size,total:2,path,near:path?.length===0};
}
function professionView(w,n){
 const day=Math.floor(w.minute/1440),spec=professionSpec(n),record=n?.professionDay;
 const valid=record?.day===day&&[0,30,60].includes(record.minutes),complete=!!(valid&&record.minutes===60&&Number.isSafeInteger(record.eventId)&&record.eventId>0&&Number.isSafeInteger(record.completedAt));
 const postal=n?.id==="post"?postalRouteView(w,n):null;
 return {...spec,day,minutes:complete?60:postal?postal.count*30:valid?Math.min(record.minutes,30):0,complete,eventId:complete?record.eventId:null,completedAt:complete?record.completedAt:null,...(postal?{postal}: {})};
}
function professionAt(n,spec){
 const p=MAP_CONFIG.places[spec.place];
 return !n.destination&&n.location===spec.place&&n.action===spec.action&&n.x===p.x&&n.y===p.y;
}

// On a wet morning Mi naturally shelters at the bakery after finishing
// work; Lan may still be researching. Optional joint practice uses only
// stationary existing work and leisure, without inventing stock or wages.
function bakeryLabOpen(w){return Number.isSafeInteger(w?.bakeryLabOpenedAt)&&w.bakeryLabOpenedAt>=0&&w.bakeryLabOpenedAt<=w.minute}
function bakeryLabPresent(w){
 const p=MAP_CONFIG.places.bakery,mi=w.npcs?.find(n=>n.id==="mi"),lan=w.npcs?.find(n=>n.id==="lan");
 const at=n=>n&&n.location==="bakery"&&n.x===p.x&&n.y===p.y&&!n.destination&&!n.recovery&&n.energy>=35&&residentSatiety(n)>25&&!w.conversation?.participants.some(x=>x.id===n.id);
 return !!(at(mi)&&at(lan)&&["work","socialize"].includes(mi.action)&&lan.action==="work"&&professionView(w,mi).complete);
}
function bakeryLabHistory(w){
 if(!bakeryLabOpen(w))return [];
 const out=[],seen=new Set(),pub=x=>Number.isSafeInteger(x)&&x>0&&x<1000000000;
 for(const r of Array.isArray(w.bakeryLabHistory)?w.bakeryLabHistory:[]){
  if(!r||!Number.isSafeInteger(r.startedAt)||r.startedAt%1440!==660||r.startedAt<w.bakeryLabOpenedAt||r.at!==r.startedAt+30||r.at>w.minute||r.day!==Math.floor(r.startedAt/1440)||seen.has(r.day)||!["rain","snow"].includes(r.weather)||r.weather!==climateAt(r.at).weather||!pub(r.workId)||!pub(r.startId)||!pub(r.eventId)||!(r.workId<r.startId&&r.startId<r.eventId)||!Number.isSafeInteger(r.workAt)||r.workAt>r.startedAt||Math.floor(r.workAt/1440)!==r.day||![0,30].includes(r.lanBefore)||r.lanAfter!==r.lanBefore+30||r.workSnapshot?.eventId!==r.workId||r.workSnapshot?.at!==r.workAt||typeof r.workSnapshot?.text!=="string"||!r.workSnapshot.text.startsWith("蜜芽 在蜜糖面包坊完成了连续 1 小时的面包房烘焙。"))continue;
  const work=w.events?.find(e=>e.id===r.workId),start=w.events?.find(e=>e.id===r.startId),done=w.events?.find(e=>e.id===r.eventId);
  if(work&&(work.eventType!=="professionComplete"||work.npcId!=="mi"||work.placeId!=="bakery"||work.at!==r.workAt||work.minutes!==60)||start&&(start.eventType!=="bakeryLabStarted"||start.at!==r.startedAt||start.placeId!=="bakery"||start.evidenceIds?.[0]!==r.workId||start.lanBefore!==r.lanBefore)||done&&(done.eventType!=="bakeryLabCompleted"||done.at!==r.at||done.placeId!=="bakery"||done.npcIds?.join("|")!=="mi|lan"||done.minutes!==30||done.evidenceIds?.join("|")!==[r.workId,r.startId].join("|")||done.lanBefore!==r.lanBefore||done.lanAfter!==r.lanAfter))continue;
  seen.add(r.day);out.push({...r});
 }
 return out.sort((a,b)=>b.at-a.at).slice(0,7);
}
function bakeryLabActive(w){
 const r=w?.bakeryLabSession;
 if(!bakeryLabOpen(w)||!r||w.minute!==r.startedAt||r.startedAt%1440!==660||r.day!==Math.floor(w.minute/1440)||!["rain","snow"].includes(climateAt(w.minute).weather)||!bakeryLabPresent(w))return null;
 const mi=w.npcs.find(n=>n.id==="mi"),lan=w.npcs.find(n=>n.id==="lan"),work=professionView(w,mi),study=professionView(w,lan),e=w.events?.find(e=>e.id===r.startId);
 // A public player's personal action projection intentionally omits shared
 // events. The authoritative shared session still has its original receipt.
 const personalProjection=!!w.player?.publicId&&w.seq>=1000000000;
 if(!work.complete||work.eventId!==r.workId||work.completedAt!==r.workAt||study.complete||study.minutes!==r.lanBefore||!Number.isSafeInteger(r.startId)||r.startId<=r.workId||r.startId>=1000000000||r.workSnapshot?.eventId!==r.workId||r.workSnapshot?.at!==r.workAt||typeof r.workSnapshot?.text!=="string"||!r.workSnapshot.text.startsWith("蜜芽 在蜜糖面包坊完成了连续 1 小时的面包房烘焙。")||!e&&!personalProjection||e&&(e.eventType!=="bakeryLabStarted"||e.at!==w.minute||e.evidenceIds?.[0]!==work.eventId||e.lanBefore!==study.minutes))return null;
 return r;
}
function bakeryLabView(w){
 return {opened:bakeryLabOpen(w),active:bakeryLabActive(w),history:bakeryLabHistory(w),near:!!w.player&&(mapRoute(w.player,MAP_CONFIG.places.bakery)?.length??Infinity)<=3};
}
function bakeryLabChatContext(w,n,q){
 if(!/共同研方|联合研方|居民研方台/.test(q))return null;
 const participant=["mi","lan"].includes(n.id),current=/(现在|正在|当前)/.test(q),active=participant&&bakeryLabActive(w);
 return {participant,mode:current?"current":"history",current:active?"in_progress":"inactive",...(active?{startedAt:active.startedAt,startId:active.startId}:{}),records:participant&&!current?bakeryLabHistory(w).slice(0,3):[]};
}

// The four weather notes are observed after paid orchard work, never a
// weather forecast or extra harvest. The optional sign is shared per world.
const ORCHARD_WEATHER=Object.freeze([
 {id:"clear",name:"晴天日照",icon:"☀",note:"晴天：照料果园后，在果园停留记录当时日照。"},
 {id:"cloud",name:"多云云影",icon:"☁",note:"多云：照料果园后，在果园停留记录当时云量。"},
 {id:"rain",name:"雨天雨声",icon:"🌧",note:"雨天：照料果园后，在果园停留记录当时降雨。"},
 {id:"snow",name:"雪天落雪",icon:"❄",note:"雪天：照料果园后，在果园停留记录当时落雪。"}
].map(Object.freeze));
function orchardWeatherOpen(w){return Number.isSafeInteger(w?.orchardWeatherOpenedAt)&&w.orchardWeatherOpenedAt>=0&&w.orchardWeatherOpenedAt<=w.minute}
function orchardWeatherHistory(w){
 if(!orchardWeatherOpen(w))return [];
 const n=w.npcs?.find(n=>n.id==="qing"),seen=new Set(),out=[],id=x=>Number.isSafeInteger(x)&&x>0&&x<1000000000;
 for(const m of (n?.memory||[]).slice().reverse()){
  if(m.type!=="orchardWeather"||m.placeId!=="orchard"||!ORCHARD_WEATHER.some(s=>s.id===m.weather)||seen.has(m.weather)||!id(m.eventId)||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot?.at!==m.at||!Number.isSafeInteger(m.at)||m.at<w.orchardWeatherOpenedAt+30||m.at>w.minute||m.minutes!==30||!Number.isSafeInteger(m.workAt)||m.workAt>m.at-30||Math.floor(m.workAt/1440)!==Math.floor(m.at/1440)||climateAt(m.at).weather!==m.weather||climateAt(m.at-30).weather!==m.weather||climateAt(m.at).night||climateAt(m.at-30).night||m.evidenceIds?.length!==1||!id(m.evidenceIds[0])||m.evidenceIds[0]>=m.eventId)continue;
  const e=w.events?.find(e=>e.id===m.eventId),job=w.events?.find(e=>e.id===m.evidenceIds[0]);
  if(e&&(e.eventType!=="residentOrchardWeather"||e.npcId!=="qing"||e.placeId!=="orchard"||e.weather!==m.weather||e.at!==m.at||e.minutes!==30||e.workAt!==m.workAt||e.evidenceIds?.[0]!==m.evidenceIds[0]))continue;
  if(job&&(job.eventType!=="professionComplete"||job.npcId!=="qing"||job.placeId!=="orchard"||job.at!==m.workAt||job.minutes!==60))continue;
  seen.add(m.weather);out.push({weather:m.weather,at:m.at,eventId:m.eventId,workId:m.evidenceIds[0],workAt:m.workAt});
 }
 return out.sort((a,b)=>a.at-b.at);
}
// A neighbor's hearing is not a first-person orchard observation. Retain
// bounded receipts independently of the rotating public event log.
function orchardWeatherShares(w){
 const notes=orchardWeatherHistory(w),seen=new Set(),out=[],id=x=>Number.isSafeInteger(x)&&x>0&&x<1000000000;
 for(const r of Array.isArray(w.orchardWeatherShares)?w.orchardWeatherShares:[]){
  const note=notes.find(n=>n.eventId===r.noteId&&n.weather===r.weather),listener=w.npcs?.find(n=>n.id===r.listenerId&&n.id!=="qing");
  if(!note||!listener||seen.has(r.noteId)||!id(r.eventId)||r.eventId<=r.noteId||!Number.isSafeInteger(r.openedAt)||r.openedAt<note.at||!Number.isSafeInteger(r.at)||r.at<r.openedAt||r.at>w.minute||r.placeId!==null&&!Object.hasOwn(MAP_CONFIG.places,r.placeId))continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.kind!=="social"||e.source!=="rule"||e.at!==r.at||e.openedAt!==r.openedAt||e.location!==r.placeId||e.orchardWeatherShare?.noteId!==r.noteId||e.orchardWeatherShare?.listenerId!==r.listenerId||e.orchardWeatherShare?.weather!==r.weather||e.dialogue?.[0]?.id!=="qing"||e.dialogue?.[1]?.id!==r.listenerId))continue;
  seen.add(r.noteId);out.push({noteId:r.noteId,weather:r.weather,listenerId:r.listenerId,eventId:r.eventId,openedAt:r.openedAt,at:r.at,placeId:r.placeId});
 }
 return out.sort((a,b)=>a.at-b.at).slice(0,4);
}
function orchardWeatherAt(w,n){
 if(n?.id!=="qing"||!orchardWeatherOpen(w)||!professionAt(n,professionSpec(n))||n.recovery||w.conversation?.participants?.some(p=>p.id===n.id))return null;
 const c=climateAt(w.minute),v=professionView(w,n);
 if(c.night||!ORCHARD_WEATHER.some(s=>s.id===c.weather)||!v.complete||!Number.isSafeInteger(v.completedAt)||v.completedAt>w.minute||orchardWeatherHistory(w).some(r=>r.weather===c.weather))return null;
 // That morning's real profession receipt must exist; older unsupported
 // completion flags or unsupported model goal text cannot start observation.
 if(!w.events?.some(e=>e.id===v.eventId&&e.eventType==="professionComplete"&&e.npcId==="qing"&&e.placeId==="orchard"&&e.at===v.completedAt&&e.minutes===60)&&!n.memory?.some(m=>m.type==="profession"&&m.eventId===v.eventId&&m.placeId==="orchard"&&m.at===v.completedAt&&m.sourceSnapshot?.eventId===v.eventId))return null;
 return {weather:c.weather,workId:v.eventId,workAt:v.completedAt};
}
function orchardWeatherView(w){
 const n=w.npcs?.find(a=>a.id==="qing"),rows=orchardWeatherHistory(w),path=w.player?mapLegalRadiusRoute(w.player,MAP_CONFIG.places.orchard,3):null;
 return {opened:orchardWeatherOpen(w),rows,shares:orchardWeatherShares(w),count:rows.length,active:orchardWeatherAt(w,n),path,near:path?.length===0,weather:climateAt(w.minute).weather};
}
// A personal field journal is a witness of the current authoritative work
// pose, not an inferred career completion, photograph or NPC memory.
const WITNESS_IDS=Object.freeze(Object.keys(PROFESSIONS).filter(id=>id!=="custom"));
function professionWitnessHistory(w){
 const records=[],seen=new Set();
 for(const r of Array.isArray(w?.player?.professionWitness)?w.player.professionWitness:[]){
  if(!r||!WITNESS_IDS.includes(r.npcId)||seen.has(r.npcId)||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute||
   !Number.isSafeInteger(r.eventId)||r.eventId<=0||![0,30,60].includes(r.minutes))continue;
  const spec=PROFESSIONS[r.npcId],p=MAP_CONFIG.places[r.placeId];
  if(!p||(r.npcId==="post"?!POSTAL_STATIONS.includes(r.placeId):r.placeId!==spec.place)||r.x!==p.x||r.y!==p.y)continue;
  seen.add(r.npcId);records.push({npcId:r.npcId,placeId:r.placeId,x:r.x,y:r.y,at:r.at,eventId:r.eventId,minutes:r.minutes});
 }
 return records;
}
// Cheng's personal field-study discussion needs three different witnessed
// careers, not predicted work or job completion. No shared schedule changes.
function professionReportView(w,records=professionWitnessHistory(w)){
 const seen=new Set(),proofs=records.slice().sort((a,b)=>a.eventId-b.eventId).filter(r=>{if(seen.has(r.eventId))return false;seen.add(r.eventId);return true}).slice(0,3);
 const raw=w?.player?.professionReport,n=w?.npcs?.find(n=>n.id==="cheng"),place=n&&MAP_CONFIG.places[n.location];
 const ready=proofs.length===3,ids=proofs.map(r=>r.eventId);
 const record=ready&&raw&&Number.isSafeInteger(raw.eventId)&&raw.eventId>Math.max(...ids)&&Number.isSafeInteger(raw.at)&&raw.at>=Math.max(...proofs.map(r=>r.at))&&raw.at<=w.minute&&
  Array.isArray(raw.witnessIds)&&raw.witnessIds.length===3&&raw.witnessIds.every((id,i)=>id===ids[i])&&Object.hasOwn(MAP_CONFIG.places,raw.placeId)&&Number.isSafeInteger(raw.gain)&&raw.gain>=0&&raw.gain<=4?{eventId:raw.eventId,at:raw.at,placeId:raw.placeId,witnessIds:ids,gain:raw.gain}:null;
 const available=!!n&&!!place&&n.x===place.x&&n.y===place.y&&!n.destination&&!n.recovery&&["socialize","wander","read"].includes(n.action)&&!professionAt(n,professionSpec(n))&&!w.conversation?.participants?.some(p=>p.id===n.id);
 const near=available&&(mapRoute(w.player,n)?.length??Infinity)<=3;
 const notes=proofs.map(r=>({npcId:r.npcId,name:CHRONICLE_RESIDENTS[r.npcId],label:PROFESSIONS[r.npcId].label,place:MAP_CONFIG.places[r.placeId].name,at:r.at,eventId:r.eventId}));
 return {ready,record,available,near,canReview:ready&&!record&&near,notes,ids,count:proofs.length,total:3};
}
function professionReportReply(v){
 return "这三份实地见闻很有价值："+v.notes.map(r=>r.name+"在"+r.place+"的「"+r.label+"」").join("、")+"。看到居民实际工作，和推测他们完成了工作，是两回事。把这些观察连在一起，就能理解小镇如何运转。";
}
function professionWitnessView(w){
 const records=professionWitnessHistory(w),byId=new Map(records.map(r=>[r.npcId,r]));
 const entries=WITNESS_IDS.map(id=>{
  const n=w?.npcs?.find(n=>n.id===id),spec=PROFESSIONS[id],record=byId.get(id)||null;
  const placeId=n&&!n.recovery&&!w.conversation?.participants?.some(p=>p.id===id)?id==="post"?postalStationAt(n):professionAt(n,spec)?spec.place:null:null;
  const active=!!placeId,point=active?MAP_CONFIG.places[placeId]:null,near=!!point&&landmarkNear(w?.player,placeId);
  return {id,name:n?.name||CHRONICLE_RESIDENTS[id],label:id==="post"?"邮路与信件":spec.label,icon:spec.icon,record,active,near,placeId:point?placeId:null,minutes:n?professionView(w,n).minutes:0};
 });
 return {records,count:records.length,total:WITNESS_IDS.length,entries,review:professionReportView(w,records)};
}
// Anonymous harbor observation board. Sampling is a resident's own
// post-work activity, not a player's fishing line or a new resource supply.
function harborSamplingOpen(w){return Number.isSafeInteger(w?.harborSamplingOpenedAt)&&w.harborSamplingOpenedAt>=0&&w.harborSamplingOpenedAt<=w.minute}
function harborSamplingEligible(w,n=w.npcs?.find(a=>a.id==="xi")){
 const minute=w.minute%1440;
 return harborSamplingOpen(w)&&n?.id==="xi"&&minute>=540&&minute<=720&&["clear","cloud"].includes(climateAt(w.minute).weather)&&professionAt(n,professionSpec(n))&&professionView(w,n).complete&&!n.recovery&&!w.conversation?.participants?.some(a=>a.id===n.id)&&n.energy>=40&&residentSatiety(n)>=35;
}
function harborSamplingHistory(w){
 return (Array.isArray(w?.harborSamples)?w.harborSamples:[]).filter(r=>Number.isSafeInteger(r?.castEventId)&&Number.isSafeInteger(r?.eventId)&&r.castEventId>0&&r.eventId>r.castEventId&&Number.isSafeInteger(r.startedAt)&&Number.isSafeInteger(r.at)&&r.at===r.startedAt+60&&r.at<=w.minute&&Number.isSafeInteger(r.workEventId)&&r.workEventId>0&&r.workEventId<r.castEventId).slice(0,4);
}
function harborSamplingActive(w,n=w.npcs?.find(a=>a.id==="xi")){
 const r=w?.harborSampling;
 return r&&harborSamplingEligible(w,n)&&Number.isSafeInteger(r.startedAt)&&Number.isSafeInteger(r.castEventId)&&r.castEventId>0&&r.workEventId===professionView(w,n).eventId&&r.lastAt===w.minute&&[0,30].includes(w.minute-r.startedAt)?r:null;
}
function harborSamplingView(w){
 const active=harborSamplingActive(w),history=harborSamplingHistory(w);
 return {opened:harborSamplingOpen(w),active,history,near:!!w.player&&(mapRoute(w.player,FISHING.harbor)?.length??Infinity)<=3};
}
// Current observations and completed autobiographical evidence are distinct.
// Explicit back-looking questions win over generic "now remember" wording;
// an explicit current activity plus a past question requests both.
function harborSamplingIntent(q){
 if(!/码头.{0,5}试钓|试钓.{0,5}放流|放流.{0,5}鲈鱼|试钓/.test(q))return null;
 const past=/上(?:一)?次|以前|之前|曾经|记得|回忆|记录|做过|试钓过|放流过/.test(q),current=/现在|正在|此刻|当前|目前|这次|这会儿|还在|进行中/.test(q);
 return past&&/正在|此刻|这会儿|还在/.test(q)?"both":past?"past":current?"current":"general";
}
function harborSamplingChatContext(w,n,q){
 const intent=harborSamplingIntent(q);if(!intent)return undefined;
 if(n.id!=="xi")return {intent,participant:false,note:"这不是该居民的亲历，不可声称自己完成试钓或放流。"};
 const v=harborSamplingView(w),includePast=intent==="past"||intent==="both"||intent==="general"&&!v.active;
 return {intent,participant:true,opened:v.opened,current:{state:v.active?"in_progress":"not_sampling",...(v.active?{elapsed:w.minute-v.active.startedAt,castEventId:v.active.castEventId,startedAt:v.active.startedAt}: {})},completed:includePast?v.history:[],note:"current 是此刻真实状态，in_progress 只代表抛竿进行中，未完成放流。问现在只答当前；问过去只用 completed；两者都问时分开说明。不得把旧完成记录当成本次完成。"};
}
// A player's own witness of a real sample is distinct from the public record.
// Standing within the legal radius, recording the active cast, and not
// moving until the actual release are required. A later visit is not evidence.
function harborWitnessHistory(w){
 return (Array.isArray(w?.player?.harborWitnesses)?w.player.harborWitnesses:[]).filter(r=>Number.isSafeInteger(r?.eventId)&&r.eventId>0&&Number.isSafeInteger(r.startEventId)&&r.startEventId>0&&r.eventId>r.startEventId&&Number.isSafeInteger(r.castEventId)&&r.castEventId>0&&Number.isSafeInteger(r.releaseEventId)&&r.releaseEventId>r.castEventId&&Number.isSafeInteger(r.startedAt)&&Number.isSafeInteger(r.releasedAt)&&[30,60].includes(r.releasedAt-r.startedAt)&&Number.isSafeInteger(r.at)&&r.at>=r.releasedAt&&r.at<=r.releasedAt+30&&r.at<=w.minute&&mapPassable(r.x,r.y)&&(mapRoute(r,FISHING.harbor)?.length??Infinity)<=3).slice(0,4);
}
function harborWitnessView(w){
 const v=harborSamplingView(w),p=w.player||{},history=harborWitnessHistory(w),pending=p.harborWitnessPending;
 const still=!!pending&&pending.x===p.x&&pending.y===p.y&&v.near;
 const release=pending&&v.history.find(r=>r.castEventId===pending.castEventId);
 const ready=!!(still&&release&&[30,60].includes(release.at-pending.startedAt)&&w.minute>=release.at&&w.minute<=release.at+30&&!history.some(r=>r.releaseEventId===release.eventId));
 const waiting=!!(still&&v.active&&pending.castEventId===v.active.castEventId&&w.minute-pending.startedAt<=30);
 return {history,pending,release:ready?release:null,state:ready?"ready":waiting?"waiting":pending?"expired":"idle",canStart:!pending&&v.near&&!!v.active&&!history.some(r=>r.castEventId===v.active.castEventId),active:v.active};
}
// Cosmetic state comes from the actual station and the rendered feet,
// not a model's goal string or a planned destination. No rewards/clock changes.
function residentActivityVisual(w,n,visual,tile=32){
 if(!n||!w?.npcs?.some(r=>r.id===n.id)||!visual||visual.pose?.moving||n.destination||n.recovery||
   w.conversation?.participants?.some(p=>p.id===n.id)||!Number.isFinite(visual.x)||!Number.isFinite(visual.y)||
   Math.abs(visual.x-(n.x*tile+tile/2))>1||Math.abs(visual.y-(n.y*tile+tile/2))>1)return null;
 if(["mi","lan"].includes(n.id)&&bakeryLabActive(w))return {kind:"hobby-lan",label:"面包坊共同研方",icon:"📝",professional:true};
 if(n.id==="hui"&&residentFlowerStudyAt(w,n))return {kind:"hobby-hui",label:"月铃花台配色写生",icon:"🎨",professional:false};
 if(n.id==="qing"&&orchardWeatherAt(w,n))return {kind:"hobby-cheng",label:"果园气象观察",icon:"📝",professional:true};
 if(n.id==="xi"&&harborSamplingActive(w,n))return {kind:"harbor-sampling",label:"码头试钓 · 观察后放流",icon:"🎣",professional:true};
 const spec=professionSpec(n),atJob=n.id==="post"?!!postalStationAt(n):professionAt(n,spec);
 if(atJob)return {kind:Object.hasOwn(PROFESSIONS,n.id)?n.id:"custom",label:spec.label,icon:spec.icon,professional:true};
 const p=MAP_CONFIG.places[n.location],h=w.hobbyTrip,leisure=hobbySpec(n);
 // The trip's real arrival receipt is required; an intention or goal alone
 // cannot show someone enjoying a hobby. In rain, keep outdoor weather gear.
 if(h?.id===n.id&&h.phase==="staying"&&leisure?.places.includes(h.place)&&
   h.place===n.location&&p&&n.x===p.x&&n.y===p.y&&n.action===leisure.action&&
   n.goal==="休闲爱好 · "+leisure.label&&!hobbyBlocked(w,n)&&
   ["clear","cloud"].includes(climateAt(w.minute).weather)&&
   w.events?.some(e=>e.id===h.arrivedEventId&&e.eventType==="hobbyArrived"&&e.npcId===n.id&&e.placeId===h.place&&e.evidenceIds?.includes(h.eventId)))
  return {kind:"hobby-"+n.id,label:leisure.label,icon:leisure.icon,professional:false};
 if(n.action==="read"&&p&&n.x===p.x&&n.y===p.y)return {kind:"bai",label:"安静阅读",icon:"📖",professional:false};
 return null;
}
function residentActivityFrame(now,offset=0,reduced=false){
 return reduced||!Number.isFinite(now)?0:Math.floor((now+offset*97)/350)%2;
}

// Three-day intentions are resident-owned, with progress grounded in distinct
// actual game days rather than a model's declared success.
const ASPIRATION_DAYS=3,ASPIRATION_TARGET=2;
const ASPIRATION_TYPES=Object.freeze({
 craft:{icon:"📚",title:"精进职业",description:"在计划期间实际完成两天的职业活动。"},
 social:{icon:"💬",title:"联络邻里",description:"在不同两天真正完成双向居民会话。"},
 wellness:{icon:"🍵",title:"照顾自己",description:"在不同两天实际完成用餐。"}
});
function aspirationRecord(g){
 if(!g||!Object.hasOwn(ASPIRATION_TYPES,g.kind)||!Number.isSafeInteger(g.startedAt)||g.startedAt<0||!Number.isSafeInteger(g.untilDay)||g.untilDay!==Math.floor(g.startedAt/1440)+ASPIRATION_DAYS)return null;
 const seen=new Set(),progress=[];
 for(const r of Array.isArray(g.progress)?g.progress:[]){
  const day=Math.floor(r?.at/1440);
  if(!Number.isSafeInteger(r?.eventId)||r.eventId<1||!Number.isSafeInteger(r.at)||r.at<g.startedAt||day>=g.untilDay||seen.has(day)||typeof r.label!=="string")continue;
  seen.add(day);progress.push({eventId:r.eventId,at:r.at,label:r.label});if(progress.length>=ASPIRATION_TARGET)break;
 }
 const complete=progress.length===ASPIRATION_TARGET&&Number.isSafeInteger(g.completedEventId)&&g.completedEventId>0&&Number.isSafeInteger(g.completedAt)&&g.completedAt>=progress.at(-1).at;
 if(progress.length===ASPIRATION_TARGET&&!complete)progress.pop();
 const firstDay=Math.floor(g.startedAt/1440),rows=g.basis?.rows,basis=g.kind==="social"&&g.basis?.kind==="recentSocialNeed"&&Array.isArray(rows)&&rows.length===3&&rows.every((r,i)=>r?.day===firstDay-1-i&&r.day>=0&&r.samples===48&&Number.isSafeInteger(r.socialLow)&&r.socialLow>=0&&r.socialLow<=48)&&rows.reduce((a,r)=>a+r.socialLow,0)*100>=65*144?{kind:"recentSocialNeed",rows:rows.map(r=>({day:r.day,samples:48,socialLow:r.socialLow}))}:null;
 return {kind:g.kind,startedAt:g.startedAt,untilDay:g.untilDay,progress,complete,...(basis?{basis}:{}),...(complete?{completedEventId:g.completedEventId,completedAt:g.completedAt}:{})};
}
function residentAspiration(w,n){
 const g=aspirationRecord(n?.aspiration);
 if(!g)return null;
 return {...g,...ASPIRATION_TYPES[g.kind],title:g.kind==="craft"?professionSpec(n).label+" · 精进":ASPIRATION_TYPES[g.kind].title,target:ASPIRATION_TARGET,remaining:Math.max(0,g.untilDay*1440-w.minute),expired:w.minute>=g.untilDay*1440,
  history:(Array.isArray(n.aspirationHistory)?n.aspirationHistory:[]).flatMap(r=>{const a=aspirationRecord(r);return a?[{...a,title:ASPIRATION_TYPES[a.kind].title}]:[]}).slice(0,3)};
}
function aspirationPriority(w,n,kind){
 const g=residentAspiration(w,n);
 return g?.kind===kind&&!g.complete&&!g.expired?1:0;
}

// Original role-specific leisure alternatives, not paid work or player tasks.
const HOBBIES=Object.freeze({
 bai:{label:"安静读闲书",icon:"📖",places:["pond","park","cafe"],action:"read"},
 cheng:{label:"记录花草笔记",icon:"📝",places:["garden","plaza"],action:"wander"},
 lan:{label:"在水边寻找食谱灵感",icon:"🥣",places:["pond","garden"],action:"wander"},
 mi:{label:"观察花朵配色",icon:"🌼",places:["garden","plaza","orchard"],action:"wander"},
 shi:{label:"观察街巷手工装饰",icon:"🛠",places:["market","cafe","atelier"],action:"wander"},
 qing:{label:"观察野生花草",icon:"🌱",places:["garden","meadow","park","spring","forest"],action:"wander"},
 xi:{label:"岸边散步",icon:"🌊",places:["park","pond","tea"],action:"wander"},
 ye:{label:"观察水岸与云影",icon:"🌙",places:["harbor","park","meadow","forest"],action:"wander"},
 hui:{label:"采集风景写生灵感",icon:"🎨",places:["meadow","orchard","garden","spring","forest","flowerSlope"],action:"wander"},
 post:{label:"阅读旅行小记",icon:"✉️",places:["cafe","library","garden"],action:"read"}
});
// The artist's studies are public NPC memories, not a player's private nature diary.
// One repaired occupational tool per eligible resident; receipts are public
// NPC state, independent of player inventories and private conversations.
const WORKSHOP_REPAIRS=Object.freeze({
 hui:{tool:"写生画架",icon:"🎨",place:"atelier"},
 post:{tool:"邮包搭扣",icon:"✉",place:"postal"},
 mi:{tool:"烘焙托盘",icon:"🍞",place:"bakery"}
});
function workshopRepairHistory(w){
 const rows=[],ids=new Set(),workIds=new Set(),safe=id=>Number.isSafeInteger(id)&&id>0&&id<1000000000;
 for(const r of Array.isArray(w?.workshopRepairs)?w.workshopRepairs:[]){
  if(!r||!Object.hasOwn(WORKSHOP_REPAIRS,r.npcId)||ids.has(r.npcId)||!safe(r.work?.eventId)||workIds.has(r.work.eventId)||!safe(r.handoff?.eventId)||r.work.eventId>=r.handoff.eventId||
   !Number.isSafeInteger(r.work.at)||r.work.at<0||!Number.isSafeInteger(r.handoff.openedAt)||!Number.isSafeInteger(r.handoff.at)||r.work.at>r.handoff.openedAt||r.handoff.openedAt>r.handoff.at||r.handoff.at>w.minute||r.handoff.openedAt-r.work.at>3*1440||
   !["workshop","market","bakery"].includes(r.handoff.placeId))continue;
  const workEvent=w.events?.find(e=>e.id===r.work.eventId),handEvent=w.events?.find(e=>e.id===r.handoff.eventId);
  if(workEvent&&(workEvent.eventType!=="professionComplete"||workEvent.npcId!=="shi"||workEvent.placeId!=="workshop"||workEvent.minutes!==60||workEvent.at!==r.work.at))continue;
  if(handEvent&&(handEvent.kind!=="social"||handEvent.repairExchange?.npcId!==r.npcId||handEvent.repairExchange?.workEventId!==r.work.eventId||handEvent.openedAt!==r.handoff.openedAt||handEvent.at!==r.handoff.at||handEvent.location!==r.handoff.placeId))continue;
  let use=null;const u=r.use;
  if(u&&safe(u.eventId)&&u.eventId>r.handoff.eventId&&Number.isSafeInteger(u.at)&&u.at-60>=r.handoff.at&&u.at<=w.minute&&Object.hasOwn(MAP_CONFIG.places,u.placeId)&&(r.npcId==="post"?POSTAL_STATIONS.includes(u.placeId):u.placeId===WORKSHOP_REPAIRS[r.npcId].place)){
   const e=w.events?.find(x=>x.id===u.eventId);
   if(!e||e.eventType==="professionComplete"&&e.npcId===r.npcId&&e.at===u.at&&e.placeId===u.placeId&&e.minutes===60&&e.repairedToolUse?.handoffEventId===r.handoff.eventId)use={eventId:u.eventId,at:u.at,placeId:u.placeId};
  }
  rows.push({npcId:r.npcId,work:{eventId:r.work.eventId,at:r.work.at},handoff:{eventId:r.handoff.eventId,openedAt:r.handoff.openedAt,at:r.handoff.at,placeId:r.handoff.placeId},use});ids.add(r.npcId);workIds.add(r.work.eventId);
 }
 return rows;
}
// A follow-up is only a later actual conversation between the repairer and
// the tool's owner, after the original work, handoff and actual first use.
function workshopFollowupOpen(w){return Number.isSafeInteger(w?.workshopFollowupOpenedAt)&&w.workshopFollowupOpenedAt>=0&&w.workshopFollowupOpenedAt<=w.minute}
function workshopFollowupHistory(w){
 if(!workshopFollowupOpen(w))return [];
 const repairs=workshopRepairHistory(w),out=[],seen=new Set(),validId=id=>Number.isSafeInteger(id)&&id>0&&id<1000000000;
 for(const r of Array.isArray(w.workshopFollowups)?w.workshopFollowups:[]){
  const repair=repairs.find(x=>x.npcId===r?.npcId);
  if(!repair?.use||seen.has(r.npcId)||!validId(r.eventId)||r.eventId<=repair.use.eventId||r.useId!==repair.use.eventId||r.handoffId!==repair.handoff.eventId||!Number.isSafeInteger(r.openedAt)||r.openedAt<Math.max(w.workshopFollowupOpenedAt,repair.use.at)||!Number.isSafeInteger(r.at)||r.at<r.openedAt||r.at>w.minute||!["workshop","market","bakery"].includes(r.placeId))continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.kind!=="social"||e.source!=="rule"||e.location!==r.placeId||e.openedAt!==r.openedAt||e.at!==r.at||e.repairFollowup?.npcId!==r.npcId||e.repairFollowup?.useId!==r.useId||e.repairFollowup?.handoffId!==r.handoffId||e.dialogue?.[0]?.id!==r.npcId||e.dialogue?.[1]?.id!=="shi"))continue;
  seen.add(r.npcId);out.push({npcId:r.npcId,eventId:r.eventId,at:r.at,openedAt:r.openedAt,placeId:r.placeId,useId:r.useId,handoffId:r.handoffId});
 }
 return out.sort((a,b)=>a.at-b.at);
}
function workshopFollowupView(w){
 const rows=workshopFollowupHistory(w),path=w.player?mapLegalRadiusRoute(w.player,MAP_CONFIG.places.workshop,3):null;
 return {opened:workshopFollowupOpen(w),rows,count:rows.length,near:path?.length===0,path};
}
const ARTIST_LANDSCAPES=Object.freeze({
 market:{title:"晨曦集市色彩",sky:"#f2d5b5",land:"#bfa88d",accent:"#dd8e86"},
 meadow:{title:"风过草甸",sky:"#b5d9e5",land:"#89bd78",accent:"#f4dea2"},
 orchard:{title:"果园午光",sky:"#e7d4a9",land:"#72985e",accent:"#e99878"},
 garden:{title:"花园小径",sky:"#c7d5ec",land:"#80ad81",accent:"#e8a7c4"},
 spring:{title:"松泉树影",sky:"#bedfcf",land:"#61967e",accent:"#8bc9d5"},
 forest:{title:"风铃林深处",sky:"#bac9d9",land:"#527d70",accent:"#f0d696"},
 flowerSlope:{title:"晴岚花坡的午光",sky:"#e7d8ec",land:"#6e9b77",accent:"#e59bb5"}
});
function artistGallery(w,n){
 if(n?.id!=="hui")return [];
 const memories=Array.isArray(n.memory)?n.memory:[];
 const valid=(m,type)=>m?.type===type&&Number.isSafeInteger(m.eventId)&&m.eventId>0&&m.eventId<1000000000&&Number.isSafeInteger(m.at)&&m.at>=0&&m.at<=w.minute&&m.sourceSnapshot?.eventId===m.eventId&&m.sourceSnapshot?.at===m.at&&Object.hasOwn(ARTIST_LANDSCAPES,m.placeId);
 const rows=[];
 for(const place of Object.keys(ARTIST_LANDSCAPES)){
  // The valley sketch is a previously verified personal experience. Reuse
  // its original receipt; do not invent a second historical sketch event.
  const valley=place==="flowerSlope"?residentValleyVisit(w,n):null;
  const study=place==="flowerSlope"?valley&&memories.find(m=>valid(m,"valleySketch")&&m.eventId===valley.eventId):memories.find(m=>valid(m,"artistStudy")&&m.placeId===place&&m.at>=30&&forestHobbyWeather(m.at-30)&&forestHobbyWeather(m.at));
  if(!study)continue;
  const painting=memories.find(m=>valid(m,"artistPainting")&&m.placeId===place&&m.at>study.at&&m.eventId>study.eventId&&m.evidenceIds?.length===2&&m.evidenceIds[0]===study.eventId&&Number.isSafeInteger(m.evidenceIds[1])&&m.evidenceIds[1]>study.eventId&&m.evidenceIds[1]<m.eventId&&m.evidenceSnapshots?.length===2&&m.evidenceSnapshots[0]?.eventId===study.eventId&&m.evidenceSnapshots[0]?.at===study.at&&m.evidenceSnapshots[1]?.eventId===m.evidenceIds[1]&&m.evidenceSnapshots[1]?.at===m.at);
  rows.push({place,title:ARTIST_LANDSCAPES[place].title,study:{at:study.at,eventId:study.eventId},painting:painting?{at:painting.at,eventId:painting.eventId,workEventId:painting.evidenceIds[1]}:null});
 }
 return rows;
}
// Artwork is exhibited only after its author physically brings it to the
// market during a real settled half-hour. Original landscapes, no fabricated historical entries.
function artistExhibitHistory(w){
 const gallery=artistGallery(w,w.npcs?.find(n=>n.id==="hui")),seen=new Set(),ids=new Set(),out=[];
 for(const r of Array.isArray(w.artistExhibits)?w.artistExhibits:[]){
  const paint=gallery.find(g=>g.place===r?.place)?.painting;
  if(!paint||seen.has(r.place)||ids.has(r.eventId)||r.paintingId!==paint.eventId||!Number.isSafeInteger(r.eventId)||r.eventId<=paint.eventId||r.eventId>=1000000000||!Number.isSafeInteger(r.at)||r.at<paint.at+30||r.at>w.minute||!forestHobbyWeather(r.at-30)||!forestHobbyWeather(r.at))continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.eventType!=="artistExhibited"||e.npcId!=="hui"||e.placeId!=="market"||e.landscapePlace!==r.place||e.at!==r.at||e.evidenceIds?.[0]!==paint.eventId))continue;
  out.push({place:r.place,paintingId:r.paintingId,eventId:r.eventId,at:r.at});seen.add(r.place);ids.add(r.eventId);
 }
 return out.sort((a,b)=>a.at-b.at||a.eventId-b.eventId);
}
// A resident's own eyewitness receipt is distinct from the artist's exhibit
// and the traveler's private visit. Keep one receipt per real painting.
function residentArtVisits(w,n,exhibits=artistExhibitHistory(w)){
 if(!n||n.id==="hui")return [];
 const rows=[],seen=new Set();
 for(const m of Array.isArray(n.memory)?n.memory:[]){
  if(m?.type!=="residentArtViewed"||m.viewerId!==n.id||m.placeId!=="market"||m.evidenceIds?.length!==1)continue;
  const ex=exhibits.find(r=>r.place===m.landscapePlace&&r.eventId===m.evidenceIds[0]);
  if(!ex||seen.has(ex.place)||!Number.isSafeInteger(m.eventId)||m.eventId<=ex.eventId||m.eventId>=1000000000||!Number.isSafeInteger(m.at)||m.at<ex.at+30||m.at>w.minute||!forestHobbyWeather(m.at-30)||!forestHobbyWeather(m.at)||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot?.at!==m.at)continue;
  const e=w.events?.find(e=>e.id===m.eventId);
  if(e&&(e.eventType!=="residentArtViewed"||e.npcId!==n.id||e.at!==m.at||e.placeId!=="market"||e.landscapePlace!==ex.place||e.minutes!==30||e.evidenceIds?.[0]!==ex.eventId))continue;
  rows.push({npcId:n.id,place:ex.place,exhibitId:ex.eventId,eventId:m.eventId,at:m.at});seen.add(ex.place);
 }
 return rows.sort((a,b)=>a.at-b.at||a.eventId-b.eventId);
}
// A review is feedback to the artist during an actual two-person rule
// conversation, not a second viewing, a new encounter or a private player chat.
function artistFeedbackLines(v){
 const detail={mi:"画里的暖色让我想起烤面包的炉火。",post:"这些颜色让我想起走邮路时见到的小镇。",bai:"画里的光影像故事书的一页。",xi:"画里的水岸让我想起河边散步。"};
 return [{id:v.npcId,text:"我在集市看过你的《"+ARTIST_LANDSCAPES[v.place].title+"》，"+(detail[v.npcId]||"很喜欢画里的风景。")},{id:"hui",text:"谢谢你亲自来看！听到邻居的观画感受，我很开心。"}];
}
function artistFeedbackHistory(w,exhibits=artistExhibitHistory(w)){
 const rows=[],seen=new Set(),ids=new Set(),visits=(w.npcs||[]).flatMap(n=>residentArtVisits(w,n,exhibits));
 for(const r of Array.isArray(w.artistFeedback)?w.artistFeedback:[]){
  const v=visits.find(v=>v.npcId===r?.npcId&&v.place===r.place&&v.eventId===r.visitId&&v.exhibitId===r.exhibitId);
  if(!v||seen.has(v.eventId)||ids.has(r.eventId)||!Number.isSafeInteger(r.eventId)||r.eventId<=v.eventId||r.eventId>=1000000000||!Number.isSafeInteger(r.openedAt)||r.openedAt<v.at||r.openedAt-v.at>7*1440||!Number.isSafeInteger(r.at)||r.at<r.openedAt||r.at>w.minute||r.at-r.openedAt>60||r.location!==null&&!Object.hasOwn(MAP_CONFIG.places,r.location))continue;
  const lines=artistFeedbackLines(v),e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.kind!=="social"||e.source!=="rule"||e.openedAt!==r.openedAt||e.at!==r.at||e.location!==r.location||e.artFeedback?.npcId!==v.npcId||e.artFeedback?.place!==v.place||e.artFeedback?.visitId!==v.eventId||e.artFeedback?.exhibitId!==v.exhibitId||!lines.every((l,i)=>e.dialogue?.[i]?.id===l.id&&e.dialogue[i].text===l.text&&e.dialogue[i].source==="rule"&&e.dialogue[i].at===r.openedAt)))continue;
  rows.push({npcId:v.npcId,place:v.place,exhibitId:v.exhibitId,visitId:v.eventId,eventId:r.eventId,openedAt:r.openedAt,at:r.at,location:r.location,lines});seen.add(v.eventId);ids.add(r.eventId);
 }
 return rows.sort((a,b)=>a.at-b.at||a.eventId-b.eventId);
}
function artistExhibitView(w){
 const exhibits=artistExhibitHistory(w),ids=new Set(),visited=new Set(),history=[],p=w.player,near=!!p&&landmarkNear(p,"market");
 for(const r of Array.isArray(p?.artExhibitVisits)?p.artExhibitVisits:[]){
  const ex=exhibits.find(e=>e.place===r?.place&&e.eventId===r.exhibitId);
  if(!ex||visited.has(r.place)||ids.has(r.eventId)||!Number.isSafeInteger(r.eventId)||r.eventId<=ex.eventId||!Number.isSafeInteger(r.at)||r.at<ex.at||r.at>w.minute)continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.eventType!=="artistExhibitViewed"||e.placeId!=="market"||e.landscapePlace!==r.place||e.at!==r.at||e.evidenceIds?.[0]!==ex.eventId))continue;
  history.push({place:r.place,exhibitId:r.exhibitId,eventId:r.eventId,at:r.at});visited.add(r.place);ids.add(r.eventId);
 }
 const visitors=exhibits.length?(w.npcs||[]).flatMap(n=>residentArtVisits(w,n,exhibits)).sort((a,b)=>a.at-b.at||a.eventId-b.eventId):[],feedback=exhibits.length?artistFeedbackHistory(w,exhibits):[];
 return {near,count:history.length,total:Object.keys(ARTIST_LANDSCAPES).length,classicCount:history.filter(r=>r.place!=="flowerSlope").length,classicComplete:Object.keys(ARTIST_LANDSCAPES).filter(k=>k!=="flowerSlope").every(k=>visited.has(k)),history,entries:exhibits.map(e=>({...e,title:ARTIST_LANDSCAPES[e.place].title,visitors:visitors.filter(v=>v.place===e.place),feedback:feedback.filter(r=>r.place===e.place),viewed:history.find(r=>r.place===e.place)||null,canView:near&&!visited.has(e.place)}))};
}
// Durable, validated NPC records can locate historical landmarks even
// after the public event feed rotates. They are not current actor positions.
function residentHistorySite(w,kind,key,stage){
 let receipt,placeId,precision,source,label;
 if(kind==="repair"){
  const r=workshopRepairHistory(w).find(r=>r.npcId===key);if(!r)return null;
  source="修理簿";label=WORKSHOP_REPAIRS[key].tool;
  if(stage==="work"){receipt=r.work;placeId="workshop";precision="实际工坊修理 · 历史地标中心";}
  else if(stage==="handoff"){receipt=r.handoff;placeId=r.handoff.placeId;precision="实际交接 · 会话记录地标中心";}
  else if(stage==="use"&&r.use){receipt=r.use;placeId=r.use.placeId;precision=key==="post"?"邮路完成站 · 并非唯一使用地点":"首次实际职业使用 · 历史地标中心";}
  else return null;
 }else if(kind==="art"){
  const r=w&&artistGallery(w,w.npcs?.find(n=>n.id==="hui")).find(r=>r.place===key);if(!r)return null;
  source="写生画册";label=r.title;
  if(stage==="study"){receipt=r.study;placeId=r.place;precision="实际写生 · 历史地标中心";}
  else if(stage==="painting"&&r.painting){receipt=r.painting;placeId="atelier";precision="独立画作完成 · 历史地标中心";}
  else return null;
  const e=w.events?.find(e=>e.id===receipt.eventId);
  if(e&&(e.npcId!=="hui"||e.at!==receipt.at||(stage==="study"?(key==="flowerSlope"?(e.eventType!=="hobbyCompleted"||!e.valleySketch):e.eventType!=="artistStudy")||e.placeId!==key||e.minutes!==30:e.eventType!=="artistPainting"||e.placeId!=="atelier"||e.landscapePlace!==key||e.evidenceIds?.[0]!==r.study.eventId||e.evidenceIds?.[1]!==r.painting.workEventId)))return null;
 }else return null;
 const p=Object.hasOwn(MAP_CONFIG.places,placeId)?MAP_CONFIG.places[placeId]:null;
 if(!p||!mapPassable(p.x,p.y)||!Number.isSafeInteger(receipt?.eventId)||receipt.eventId<=0||receipt.eventId>=1000000000||!Number.isSafeInteger(receipt.at)||receipt.at<0||receipt.at>w.minute)return null;
 return {eventId:receipt.eventId,at:receipt.at,x:p.x,y:p.y,placeId,name:p.name,precision,historicalSource:source,subject:label,radius:3};
}
function hobbySpec(n){return Object.hasOwn(HOBBIES,n?.id)?HOBBIES[n.id]:null}
function hobbyView(w,n){
 const spec=hobbySpec(n);if(!spec)return null;
 const t=w.hobbyTrip?.id===n.id?w.hobbyTrip:null,last=n.lastHobby;
 const done=last&&spec.places.includes(last.place)&&Number.isSafeInteger(last.at)&&Number.isSafeInteger(last.eventId)&&last.eventId>0?{place:last.place,at:last.at,eventId:last.eventId}:null;
 return {...spec,active:t&&spec.places.includes(t.place)?{place:t.place,phase:t.phase,eventId:t.eventId}:null,last:done};
}

// Landmark leisure history is a bounded read-only projection of public
// completion evidence, not future plans, arrival events or private chats.
// Retained exact resident memories keep real visits visible after log rotation.
function landmarkHobbyVisits(w,place){
 if(!w||!Object.hasOwn(MAP_CONFIG.places,place))return [];
 const events=new Map((w.events||[]).map(e=>[e.id,e])),rows=new Map();
 const publicId=id=>Number.isSafeInteger(id)&&id>0&&id<1000000000;
 for(const n of w.npcs||[]){
  const spec=hobbySpec(n);if(!spec?.places.includes(place))continue;
  const expected=n.name+" 在"+MAP_CONFIG.places[place].name+"连续休闲半小时，完成了「"+spec.label+"」。";
  const match=(e,id,at,ids)=>e.kind==="hobby"&&e.eventType==="hobbyCompleted"&&e.npcId===n.id&&e.placeId===place&&e.at===at&&e.minutes===30&&e.text===expected&&Array.isArray(e.evidenceIds)&&e.evidenceIds.join("|")===ids.join("|");
  const add=(id,at,ids,source)=>{
   if(!publicId(id)||!Number.isSafeInteger(at)||at<30||at>w.minute||w.minute-at>7*1440||!Array.isArray(ids)||ids.length!==2||!ids.every(publicId)||!(ids[0]<ids[1]&&ids[1]<id))return;
   const e=events.get(id),intent=events.get(ids[0]),arrival=events.get(ids[1]);
   if(e&&!match(e,id,at,ids)||intent&&(intent.eventType!=="hobbyIntent"||intent.npcId!==n.id||intent.placeId!==place||intent.at>=at-30)||arrival&&(arrival.eventType!=="hobbyArrived"||arrival.npcId!==n.id||arrival.placeId!==place||arrival.at!==at-30||arrival.evidenceIds?.[0]!==ids[0]))return;
   if(!rows.has(id)||source==="event")rows.set(id,{npcId:n.id,name:n.name,place,label:spec.label,icon:spec.icon,at,eventId:id,minutes:30,source});
  };
  for(const e of events.values())if(e.eventType==="hobbyCompleted"&&e.npcId===n.id&&e.placeId===place&&Array.isArray(e.evidenceIds)&&match(e,e.id,e.at,e.evidenceIds))add(e.id,e.at,e.evidenceIds,"event");
  for(const m of n.memory||[])if((m.type==="hobby"||m.type==="valleySketch"&&n.id==="hui"&&place==="flowerSlope")&&m.placeId===place&&m.sourceSnapshot?.eventId===m.eventId&&m.sourceSnapshot?.at===m.at&&m.sourceSnapshot?.text===expected)add(m.eventId,m.at,m.evidenceIds,"memory");
 }
 // Art uses existing independently validated artist and viewer receipts. A
 // sketch's landscape is its actual place; a painting or exhibition is not
 // another sketch, and a viewer's actual location is the market, not the
 // landscape depicted. Only firsthand half-hour experiences qualify.
 const artist=w.npcs?.find(n=>n.id==="hui"),recent=r=>publicId(r?.eventId)&&Number.isSafeInteger(r.at)&&r.at>=30&&r.at<=w.minute&&w.minute-r.at<=7*1440;
 if(artist&&Object.hasOwn(ARTIST_LANDSCAPES,place)){
  const site=residentHistorySite(w,"art",place,"study");
  if(recent(site)){
   const expected=artist.name+" 在"+MAP_CONFIG.places[place].name+"真正停留半小时，画下写生草图《"+site.subject+"》。";
   const m=artist.memory?.find(m=>m.type==="artistStudy"&&m.eventId===site.eventId&&m.placeId===place&&m.at===site.at&&m.sourceSnapshot?.text===expected),e=events.get(site.eventId);
   // The valley sketch is already a hobby receipt; reuse the same event ID
   // only if the existing stricter hobby validator retained it.
   if(place==="flowerSlope"?rows.get(site.eventId)?.npcId===artist.id:m&&(!e||e.text===expected)){
    rows.set(site.eventId,{npcId:artist.id,name:artist.name,place,label:"现场写生 · 《"+site.subject+"》",icon:"🎨",at:site.at,eventId:site.eventId,minutes:30,source:e?"event":"memory",activity:"sketch"});
   }
  }
 }
 if(place==="market"){
  const exhibits=artistExhibitHistory(w);
  for(const n of w.npcs||[])for(const visit of residentArtVisits(w,n,exhibits)){
   if(!recent(visit))continue;
   const title=ARTIST_LANDSCAPES[visit.place].title,expected=n.name+" 在晨曦集市实际休闲半小时，观赏了绘溪的《"+title+"》。",e=events.get(visit.eventId);
   const m=n.memory?.find(m=>m.type==="residentArtViewed"&&m.eventId===visit.eventId&&m.sourceSnapshot?.text===expected);
   if(!m||e&&e.text!==expected||rows.has(visit.eventId))continue;
   rows.set(visit.eventId,{npcId:n.id,name:n.name,place,label:"现场观画 · 《"+title+"》",icon:"🖼",at:visit.at,eventId:visit.eventId,minutes:30,source:e?"event":"memory",activity:"artView",exhibitId:visit.exhibitId});
  }
 }
 return [...rows.values()].sort((a,b)=>b.at-a.at||b.eventId-a.eventId).slice(0,6);
}

// A bounded public receipt of an actual resident-to-resident exchange.
// The listener's role is hearsay, never another completed hobby.
function hobbyShareView(w,n){
 const r=n?.lastHobbyShare,spec=hobbySpec(n);
 if(!r||!spec||!spec.places.includes(r.place)||r.npcId!==n.id||r.listenerId===n.id||!w.npcs.some(x=>x.id===r.listenerId)||!Number.isSafeInteger(r.hobbyAt)||r.hobbyAt<30||!Number.isSafeInteger(r.openedAt)||r.openedAt<r.hobbyAt||!Number.isSafeInteger(r.at)||r.at<r.openedAt||r.at>w.minute||r.at-r.openedAt>60||!Number.isSafeInteger(r.hobbyEventId)||r.hobbyEventId<=0||!Number.isSafeInteger(r.eventId)||r.eventId<=r.hobbyEventId||r.eventId>=1000000000||r.snapshot?.eventId!==r.hobbyEventId||r.snapshot?.at!==r.hobbyAt||r.snapshot?.text!==n.name+" 在"+MAP_CONFIG.places[r.place].name+"连续休闲半小时，完成了「"+spec.label+"」。")return null;
 const e=w.events?.find(e=>e.id===r.eventId),h=w.events?.find(e=>e.id===r.hobbyEventId);
 if(e&&(e.kind!=="social"||e.source!=="rule"||e.at!==r.at||e.openedAt!==r.openedAt||e.hobbyShare?.npcId!==n.id||e.hobbyShare?.listenerId!==r.listenerId||e.hobbyShare?.hobbyEventId!==r.hobbyEventId)||h&&(h.eventType!=="hobbyCompleted"||h.npcId!==n.id||h.placeId!==r.place||h.minutes!==30||h.at!==r.hobbyAt))return null;
 return r;
}

// A short private conversation can happen during real leisure; unlike a
// hobby completion it does not imply the traveler stayed for the next tick.
const HOBBY_COMPANION=Object.freeze({
 bai:{question:"你在读什么样的故事？",reply:"我喜欢在书里遇见不熟悉的世界。有时一句简单的话也值得慢慢读。"},
 cheng:{question:"可以看看你的花草笔记吗？",reply:"当然。先看叶形，再记花色和光线，下次来就知道它有没有变化。"},
 lan:{question:"水边给了你什么食谱灵感？",reply:"我想起清清爽爽的汤和一点莓果的酸甜。以后可以试试这样搭配。"},
 mi:{question:"哪种花色最适合点心？",reply:"我喜欢淡黄配浅粉。就像清晨第一缕光落在花瓣上。"},
 shi:{question:"你在观察怎样的装饰？",reply:"我喜欢看接缝和轮廓。小小的重复花纹也能让一件东西耐看。"},
 qing:{question:"怎么观察野生花草？",reply:"先不要摘下来，看看它长在哪里，还有附近的阳光和泥土。"},
 xi:{question:"你会怎样记录水边的景色？",reply:"先看水波的方向，再看岸边的影子。不同时间的水面都不一样。"},
 ye:{question:"你喜欢观察怎样的云影？",reply:"我喜欢那些缓慢变化的云。观察时不必急着给每片云起名字。"},
 hui:{question:"你会怎样开始一幅风景速写？",reply:"先抓住大块的光和影，再画几笔最有特点的轮廓，不急着画满整页。"},
 post:{question:"你最喜欢哪种旅行小记？",reply:"我喜欢写下小小的相遇，比起走了多远，旅途中发现什么更有趣。"}
});
function hobbyCompanionRecord(w,n){
 const h=hobbySpec(n),r=w?.player?.hobbyCompanions?.[n?.id];
 if(!h||!r||!h.places.includes(r.place)||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute||
  !Number.isSafeInteger(r.eventId)||!Number.isSafeInteger(r.arrivalId)||r.arrivalId<1||r.arrivalId>=1000000000||r.eventId<=r.arrivalId||
  !Number.isSafeInteger(r.gain)||r.gain<0||r.gain>3)return null;
 return {place:r.place,at:r.at,eventId:r.eventId,arrivalId:r.arrivalId,gain:r.gain};
}
function hobbyCompanionView(w,n,source=w){
 const h=hobbySpec(n),topic=HOBBY_COMPANION[n?.id];if(!h||!topic)return null;
 const record=hobbyCompanionRecord(w,n),activity=residentActivityVisual(source,n,{x:n.x*32+16,y:n.y*32+16}),trip=source.hobbyTrip;
 const active=activity?.kind==="hobby-"+n.id&&Number.isSafeInteger(trip?.arrivedEventId)?{place:trip.place,arrivalId:trip.arrivedEventId}:null;
 const near=!!w.player&&(mapRoute(w.player,n)?.length??Infinity)<=3;
 return {...topic,record,active,near,ready:!!active&&near&&!record};
}

// The map signal is only a projection of the current real leisure trip.
// In-transit intent is distinct from an actual arrival and never allows chat.
function hobbySignalView(w,source=w){
 const t=source?.hobbyTrip,n=w?.npcs?.find(a=>a.id===t?.id),h=hobbySpec(n);
 if(!t||!n||!h?.places.includes(t.place)||!Number.isSafeInteger(t.eventId)||t.eventId<=0)return null;
 const base={npc:n.id,name:n.name,place:t.place,label:h.label,icon:h.icon,intentId:t.eventId};
 if(t.phase==="walking"&&n.destination===t.place&&!hobbyBlocked(source,n)&&source.events?.some(e=>e.id===t.eventId&&e.eventType==="hobbyIntent"&&e.npcId===n.id&&e.placeId===t.place))
  return {...base,state:"walking",arrivalId:null,ready:false};
 const v=hobbyCompanionView(w,n,source);if(!v?.active)return null;
 const path=mapLegalRadiusRoute(w.player,n,3);
 return {...base,state:"arrived",arrivalId:v.active.arrivalId,question:v.question,recorded:!!v.record,near:v.near,ready:v.ready,path,steps:path?.length??null};
}
// A brief focus window protects the final actual 30-minute block of a
// pending career aspiration, not invitations, player chat or ongoing sessions.
function professionFocusEligible(w,n){
 if(!n||!professionAt(n,professionSpec(n))||n.id==="post"&&postalRouteView(w,n).stops.some(s=>s.place===n.location))return false;
 const g=residentAspiration(w,n),v=professionView(w,n);
 return g?.kind==="craft"&&!g.complete&&!g.expired&&g.progress.length===0&&Math.floor(w.minute/1440)===Math.floor(g.startedAt/1440)+1&&v.minutes===30&&n.energy>=40&&residentSatiety(n)>25&&residentSocialLevel(n)>35;
}

function professionFocus(w,n){return n?.professionFocusAt===w.minute&&professionFocusEligible(w,n)}

// Eastern forest visits are resident experiences, distinct from private player stamps.
const forestHobbyPlace=place=>place==="spring"||place==="forest";
function forestHobbyWeather(minute){const c=climateAt(minute);return !c.night&&["clear","cloud"].includes(c.weather)}
function residentForestHistory(n){
 const rows=Array.isArray(n?.forestVisits)?n.forestVisits:[],seen=new Set(),out=[];
 for(const r of rows){
  if(!r||!forestHobbyPlace(r.place)||seen.has(r.place)||!Number.isSafeInteger(r.at)||r.at<30||!forestHobbyWeather(r.at-30)||!forestHobbyWeather(r.at)||!Number.isSafeInteger(r.eventId)||r.eventId<1||r.eventId>=1000000000)continue;
  seen.add(r.place);out.push({place:r.place,at:r.at,eventId:r.eventId,weather:climateAt(r.at).weather});
 }
 return out;
}
function valleyTravelerAt(p){return !!p&&p.x>=60&&p.x<=66&&p.y<40&&mapPassable(p.x,p.y)}
function valleyExplorationOpen(w){return Number.isSafeInteger(w?.valleyOpenedAt)&&w.valleyOpenedAt>=0&&w.valleyOpenedAt<=w.minute}
function openValleyExploration(w,players=[]){
 if(valleyExplorationOpen(w)||!players.some(valleyTravelerAt))return false;
 w.valleyOpenedAt=w.minute;return true;
}
function residentValleyVisit(w,n){
 if(n?.id!=="hui")return null;
 const r=n.memory?.find(m=>m?.type==="valleySketch"&&m.placeId==="flowerSlope"&&m.sourceSnapshot?.eventId===m.eventId&&m.sourceSnapshot?.at===m.at&&Number.isSafeInteger(m.eventId)&&m.eventId>0&&m.eventId<1000000000&&Number.isSafeInteger(m.at)&&m.at>=30&&m.at<=w.minute&&forestHobbyWeather(m.at-30)&&forestHobbyWeather(m.at)&&m.evidenceIds?.length===2&&m.evidenceIds.every((id,i)=>Number.isSafeInteger(id)&&id>0&&id<(i?m.eventId:m.evidenceIds[1])));
 if(!r)return null;
 const e=w.events?.find(e=>e.id===r.eventId);if(e&&(e.eventType!=="hobbyCompleted"||e.npcId!=="hui"||e.placeId!=="flowerSlope"||!e.valleySketch||e.minutes!==30||e.at!==r.at||e.evidenceIds?.length!==2||e.evidenceIds.some((id,i)=>id!==r.evidenceIds[i])))return null;
 const intent=w.events?.find(e=>e.id===r.evidenceIds[0]),arrival=w.events?.find(e=>e.id===r.evidenceIds[1]);
 if(intent&&(intent.eventType!=="hobbyIntent"||intent.npcId!=="hui"||intent.placeId!=="flowerSlope"||!intent.valleySketch||intent.at>=r.at-30))return null;
 if(arrival&&(arrival.eventType!=="hobbyArrived"||arrival.npcId!=="hui"||arrival.placeId!=="flowerSlope"||arrival.at!==r.at-30||arrival.evidenceIds?.[0]!==r.evidenceIds[0]))return null;
 return {at:r.at,eventId:r.eventId,evidenceIds:r.evidenceIds,weather:climateAt(r.at).weather};
}
function hobbyBlocked(w,n){
 return !!(n.recovery||w.conversation?.participants.some(p=>p.id===n.id)||w.friendMeeting?.ids.includes(n.id)||w.socialInvitation?.ids.includes(n.id)||w.shoppingTrip?.id===n.id||w.lifePlan?.agendas?.some(a=>a.id===n.id&&!["done","cancelled"].includes(a.stage)));
}
function forestInviteChoices(w,n){
 const spec=hobbySpec(n),near=!!w?.player&&!!n&&Math.abs(w.player.x-n.x)+Math.abs(w.player.y-n.y)<=3&&(mapRoute(w.player,n)?.length??Infinity)<=3;
 if(!spec)return [];
 const day=Math.floor(w.minute/1440),m=w.minute%1440,windows={hui:[[720,840],[840,960]],qing:[[660,840]],ye:[[600,840]]};
 const until=(windows[n.id]||[]).find(([start,end])=>m>=start&&m<end)?.[1]??0,g=residentAspiration(w,n);
 return spec.places.filter(forestHobbyPlace).map(place=>{
  const steps=mapRoute(n,MAP_CONFIG.places[place])?.length??null;
  const ready=near&&!hobbyBlocked(w,n)&&(!g||g.complete||g.kind==="craft")&&until>m&&!w.hobbyTrip&&w.lastHobbyAttemptDay!==day&&day-(n.lastForestHobbyDay??-7)>=7&&day-(n.lastHobbyAttemptDay??-3)>=3&&forestHobbyWeather(w.minute)&&!n.destination&&!n.recovery&&professionView(w,n).complete&&n.energy>=60&&residentSatiety(n)>=60&&residentSocialLevel(n)>=75&&steps!==null&&steps>0&&steps<=15&&m+(Math.ceil(steps/5)+1)*30<=until&&m+(Math.ceil(steps/5)+1)*30<1140;
  return {place,steps,ready};
 });
}


// Local (non-forest) suggestions use the same regular schedule and limits
// in client and server; the server checks the current recovery plan again.
function localHobbyInviteChoices(w,n){
 const spec=hobbySpec(n);if(!spec)return [];
 const day=Math.floor(w.minute/1440),m=w.minute%1440,schedule=SCHEDULES[n.id],block=schedule.slice().reverse().find(([start])=>m>=start*60),until=Math.min(1140,(schedule.find(([start])=>start*60>m)?.[0]??24)*60);
 const g=residentAspiration(w,n),market=residentMarketView(n),near=!!w.player&&(mapRoute(w.player,n)?.length??Infinity)<=3;
 const safe=m>=660&&m<1140&&["socialize","wander"].includes(block[2])&&["clear","cloud"].includes(climateAt(w.minute).weather)&&!n.destination&&!hobbyBlocked(w,n)&&!w.hobbyTrip&&w.lastHobbyAttemptDay!==day&&day-(n.lastHobbyAttemptDay??-3)>=3&&professionView(w,n).complete&&n.energy>=55&&residentSatiety(n)>=50&&residentSocialLevel(n)>=65&&(!g||g.complete||g.kind==="craft")&&(n.id!=="mi"||market.lastBatchDay===day)&&(n.id!=="qing"||market.lastSupplyDay===day);
 return spec.places.filter(place=>!forestHobbyPlace(place)&&place!=="flowerSlope"&&place!==professionSpec(n).place).map(place=>{
  const steps=mapRoute(n,MAP_CONFIG.places[place])?.length??null;
  const available=!!safe&&place!==block[1]&&steps!==null&&steps>0&&steps<=10&&m+(Math.ceil(steps/5)+1)*30<=until;
  return {place,steps,available,ready:available&&near};
 });
}


// A context-only projection for the existing nearby interaction. It never
// starts a trip or implies that a currently available suggestion will finish.
function quickHobbyOpportunity(w,id){
 const n=w?.npcs?.find(a=>a.id===id),h=hobbySpec(n);
 if(!h||!nearbyResidentView(w).some(a=>a.id===id))return null;
 const v=hobbyCompanionView(w,n);
 if(v?.ready)return {kind:"exchange",label:h.label,place:v.active.place,arrivalId:v.active.arrivalId,question:v.question};
 const choices=[...localHobbyInviteChoices(w,n).filter(c=>c.ready).map(c=>({kind:"local",place:c.place,steps:c.steps})),
  ...forestInviteChoices(w,n).filter(c=>c.ready).map(c=>({kind:"forest",place:c.place,steps:c.steps}))];
 return choices.length?{kind:"suggestion",label:h.label,choices}:null;
}

// Actual coastal leisure evidence, independent of the schedule or player stamps.
const coastLeisurePlace=id=>id==="lighthouse"||id==="reedbank";
function coastLeisureWeather(minute){const c=climateAt(minute);return !c.night&&["clear","cloud"].includes(c.weather)}
function residentCoastHistory(n){
 const seen=new Set(),out=[];
 for(const r of Array.isArray(n?.coastVisits)?n.coastVisits:[]){
  if(!r||!coastLeisurePlace(r.place)||!Number.isSafeInteger(r.at)||r.at<30||!coastLeisureWeather(r.at-30)||!coastLeisureWeather(r.at)||!Number.isSafeInteger(r.eventId)||r.eventId<1||r.eventId>=1000000000||seen.has(Math.floor(r.at/1440)))continue;
  seen.add(Math.floor(r.at/1440));out.push({place:r.place,at:r.at,eventId:r.eventId,weather:climateAt(r.at).weather});
 }
 return out.sort((a,b)=>b.at-a.at||b.eventId-a.eventId).slice(0,4);
}


// Xizhou's four-season ginkgo notebook: ordinary park leisure, never a
// forced trip, a player record, or a forecast counted as an experience.
const PARK_SEASONS=Object.freeze({
 spring:{title:"春芽",icon:"🌱",note:"银杏新叶泛着浅绿，春风穿过树梢。"},
 summer:{title:"绿荫",icon:"🌿",note:"浓密的银杏树冠在小径投下绿荫。"},
 autumn:{title:"金叶",icon:"🍂",note:"金黄的银杏叶装点小径。"},
 winter:{title:"冬枝",icon:"❄",note:"银杏枝条静静伸向冬日天空。"}
});
function parkSeasonOpen(w){return Number.isSafeInteger(w?.parkSeasonOpenedAt)&&w.parkSeasonOpenedAt>=0&&w.parkSeasonOpenedAt<=w.minute}
function parkSeasonCondition(minute){
 if(!Number.isSafeInteger(minute)||minute<0)return false;
 const c=climateAt(minute),m=minute%1440;
 return m>=720&&m<900&&["clear","cloud"].includes(c.weather);
}
function parkSeasonGoal(season){return PARK_SEASONS[season]?"银杏公园四季手记 · "+PARK_SEASONS[season].title:""}
function parkSeasonText(n,season,weather){return n.name+" 在银杏公园实际休闲半小时，记录四季手记「"+PARK_SEASONS[season].title+"」（"+WEATHER[weather].name+"）。"+PARK_SEASONS[season].note}
function parkSeasonHistory(w,n=w?.npcs?.find(n=>n.id==="xi")){
 if(n?.id!=="xi"||!parkSeasonOpen(w))return [];
 const out=[],seen=new Set();
 for(const m of n.memory||[]){
  if(m.type!=="parkSeason"||m.placeId!=="park"||m.minutes!==30||!Number.isSafeInteger(m.eventId)||m.eventId<1||m.eventId>=1000000000||m.eventId>w.seq||!Number.isSafeInteger(m.at)||m.at>w.minute||m.at-30<w.parkSeasonOpenedAt||!parkSeasonCondition(m.at-30)||!parkSeasonCondition(m.at))continue;
  const c=climateAt(m.at);if(m.season!==c.season||m.weather!==c.weather||seen.has(c.season)||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot?.at!==m.at||m.sourceSnapshot?.text!==parkSeasonText(n,c.season,c.weather))continue;
  const e=w.events?.find(e=>e.id===m.eventId);if(e&&(e.eventType!=="residentParkSeason"||e.npcId!=="xi"||e.placeId!=="park"||e.at!==m.at||e.minutes!==30||e.season!==c.season||e.weather!==c.weather||e.text!==m.sourceSnapshot.text))continue;
  seen.add(c.season);out.push({season:c.season,weather:c.weather,at:m.at,eventId:m.eventId});
 }
 return out.sort((a,b)=>a.at-b.at);
}
// The first two spoken lines establish who actually shared and who only heard.
function parkSeasonShareLines(w,season,listenerId){
 const listener=w.npcs?.find(n=>n.id===listenerId&&n.id!=="xi"),spec=Object.hasOwn(PARK_SEASONS,season)?PARK_SEASONS[season]:null;
 if(!listener||!spec)return [];
 return [{id:"xi",text:listener.name+"，我在银杏公园亲自记录了"+spec.title+"。"+spec.note},{id:listenerId,text:"谢谢汐舟的分享！这是你的亲身见闻，我只是听你讲述。"}];
}
function parkSeasonShares(w){
 if(!parkSeasonOpen(w))return [];
 const notes=parkSeasonHistory(w),seen=new Set(),out=[];
 for(const r of Array.isArray(w.parkSeasonShares)?w.parkSeasonShares:[]){
  if(!r||typeof r!=="object")continue;
  const note=notes.find(n=>n.eventId===r.noteId&&n.season===r.season),lines=parkSeasonShareLines(w,r.season,r.listenerId);
  if(!note||!lines.length||seen.has(r.noteId)||!Number.isSafeInteger(r.eventId)||r.eventId<=r.noteId||r.eventId>w.seq||r.eventId>=1000000000||!Number.isSafeInteger(r.openedAt)||r.openedAt<note.at||!Number.isSafeInteger(r.at)||r.at<r.openedAt||r.at-r.openedAt>60||r.at>w.minute||r.placeId!==null&&!Object.hasOwn(MAP_CONFIG.places,r.placeId))continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.kind!=="social"||e.source!=="rule"||e.at!==r.at||e.openedAt!==r.openedAt||e.location!==r.placeId||e.parkSeasonShare?.noteId!==r.noteId||e.parkSeasonShare?.listenerId!==r.listenerId||e.parkSeasonShare?.season!==r.season||!lines.every((l,i)=>e.dialogue?.[i]?.id===l.id&&e.dialogue[i].text===l.text&&e.dialogue[i].at===r.openedAt&&e.dialogue[i].source==="rule")))continue;
  seen.add(r.noteId);out.push({noteId:r.noteId,season:r.season,listenerId:r.listenerId,eventId:r.eventId,openedAt:r.openedAt,at:r.at,placeId:r.placeId});
 }
 return out.sort((a,b)=>a.at-b.at).slice(0,4);
}
function parkSeasonAt(w,n){
 const p=MAP_CONFIG.places.park,c=climateAt(w.minute);
 return !!(n?.id==="xi"&&parkSeasonOpen(w)&&parkSeasonCondition(w.minute)&&n.x===p.x&&n.y===p.y&&n.location==="park"&&!n.destination&&!n.recovery&&n.action==="socialize"&&n.goal===p.name+" · "+parkSeasonGoal(c.season)&&w.hobbyTrip?.id!==n.id&&!w.conversation?.participants.some(r=>r.id===n.id)&&!parkSeasonHistory(w,n).some(r=>r.season===c.season));
}
