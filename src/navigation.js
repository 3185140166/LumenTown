// Navigation is read-only until the player explicitly chooses to walk.
// Targets derive solely from this account's current world view.
function questTarget(w,track){
 if(!w?.player)return null;
 if(track==="book"){
  const q=w.quest;if(!q||!["available","accepted"].includes(q.status))return null;
  const n=w.npcs.find(n=>n.id===(q.status==="available"?q.from:q.to));
  if(!n||!mapPassable(n.x,n.y))return null;
  return {kind:"book",id:n.id,x:n.x,y:n.y,label:q.status==="available"?"找"+n.name+"接取任务":"找"+n.name+"交付故事集",name:n.name,radius:3};
 }
 if(track==="daily"){
  const d=dailyView(w);if(!d||d.status!=="accepted")return null;
  const n=w.npcs.find(n=>n.id===d.npc);if(!n||!mapPassable(n.x,n.y))return null;
  return {kind:"daily",id:n.id,x:n.x,y:n.y,label:"找"+n.name+"交付"+ITEMS[d.item].name,name:n.name,radius:3};
 }
 if(track==="story"){
  const s=storyView(w);if(!s||s.status==="complete")return null;
  if(s.status==="accepted"){
   const p=s.held?MAP_CONFIG.places[s.place]:FARM;
   return {kind:"story",id:s.held?s.place:"farm",x:p.x,y:p.y,label:s.held?"去观星台制作标本":"去农田准备月光花",name:s.held?p.name:"我的田地",radius:3};
  }
  const n=w.npcs.find(n=>n.id===s.npc);if(!n||!mapPassable(n.x,n.y))return null;
  return {kind:"story",id:n.id,x:n.x,y:n.y,label:s.status==="available"?"找"+n.name+"接取故事":"找"+n.name+"完成故事",name:n.name,radius:3};
 }
 if(track==="fruit"){
  const stage=w.player.fruitErrand||"available";
  const place=stage==="accepted"?"orchard":["available","carrying"].includes(stage)?"bakery":null;if(!place)return null;
  const p=MAP_CONFIG.places[place];
  return {kind:"fruit",id:place,x:p.x,y:p.y,label:stage==="available"?"面包坊接取委托":stage==="accepted"?"果园领取果篮":"面包坊交付果篮",name:p.name,radius:3};
 }
 return null;
}
function questRoute(w,track){
 const target=questTarget(w,track);if(!target)return null;
 const path=mapRoute(w.player,target,target.radius);
 return {target,path,destination:path?.length?path.at(-1):{x:w.player.x,y:w.player.y}};
}
function visualTravel(player,pixels,remaining,keyActive,tileSize=32){
 if(!player)return false;
 if(keyActive||remaining>0)return true;
 return !!pixels&&Math.hypot(pixels.x-(player.x*tileSize+tileSize/2),pixels.y-(player.y*tileSize+tileSize/2))>1;
}

// Read-only observer route: a moving resident's actual current server tile
// and validated current destination, never a guess based on their speech.
function residentObservation(w,id){
 const n=w?.npcs?.find(n=>n.id===id);
 if(!n||!mapPassable(n.x,n.y))return null;
 const destination=typeof n.destination==="string"&&Object.hasOwn(MAP_CONFIG.places,n.destination)?MAP_CONFIG.places[n.destination]:null;
 const path=destination?mapRoute(n,destination):[];
 return {id:n.id,name:n.name,x:n.x,y:n.y,action:n.action,goal:n.goal,location:n.location,destination:destination?n.destination:null,path};
}

// Choose readable labels in screen-pixel space without altering actor or map coordinates.
// Stable priority makes collision handling deterministic; reservations are never hidden.
function readableMapLabels(candidates,width,height,reserved=[],gap=3){
 const valid=r=>[r.left,r.top,r.right,r.bottom].every(Number.isFinite)&&r.right>r.left&&r.bottom>r.top;
 const placed=reserved.filter(valid).slice(),shown=[];
 const overlaps=(a,b)=>a.left<b.right+gap&&a.right+gap>b.left&&a.top<b.bottom+gap&&a.bottom+gap>b.top;
 for(const r of [...candidates].sort((a,b)=>b.priority-a.priority||String(a.id).localeCompare(String(b.id)))){
  if(!valid(r)||r.left<1||r.top<1||r.right>width-1||r.bottom>height-1||placed.some(p=>overlaps(r,p)))continue;
  placed.push(r);shown.push(r.id);
 }
 return shown;
}

// Classification of recorded events only, never inferred from generated text.
const LIFE_FILTERS=Object.freeze({highlights:"生活亮点",all:"全部",social:"交流",activity:"职业与休整",market:"成交与生产",travel:"行走",plans:"计划",mine:"我的"});
const LIFE_PERSONAL_KINDS=new Set(["quest","economy","farm","fish","house","daily","story","explore","mail"]);
function lifeEventScope(e,publicWorld){
 if(publicWorld)return Number.isSafeInteger(e.id)&&e.id>=1000000000?"mine":"town";
 if(e.eventType==="playerChat"||LIFE_PERSONAL_KINDS.has(e.kind)&&e.eventType!=="aiCommissionOpened")return "mine";
 return "town";
}
function classifyLifeEvent(e,publicWorld){
 const scope=lifeEventScope(e,publicWorld);
 if(scope==="mine")return {scope,category:"mine",label:"我的记录",highlight:false};
 const type=e.eventType;
 const make=(category,label,highlight=false)=>({scope,category,label,highlight});
 if(type==="neighborGreeting")return make("social","邻里问候",true);
 if(e.kind==="social"&&Array.isArray(e.dialogue)&&e.dialogue.length&&e.sessionId)return make("social","会话结束",true);
 if(type==="professionComplete")return make("activity","职业完成",true);
 if(type==="homeMeal")return make("activity","实际用餐",true);
 if(type==="recoveryComplete")return make("activity","休整完成",true);
 if(type==="recoveryStarted")return make("activity","开始休整");
 if(type==="npcTrade")return make("market","实际成交",true);
 if(type==="npcSupply")return make("market","实际供货",true);
 if(type==="npcBatch")return make("market","实际生产",true);
 if(type==="shoppingIntent")return make("plans","采购计划 · 未成交");
 if(type==="shoppingCancelled")return make("plans","采购取消 · 未成交");
 if(type==="socialNeedMeetingCancelled")return make("plans","社交会面已取消");
 if(type==="socialNeedMeetingIntent")return make("plans","社交需求 · 会面计划");
 if(type==="aiMeetingIntent"||type==="friendMeetingIntent"||e.kind==="meeting")return make("plans","会面计划");
 if(type==="aiCommissionPlanned")return make("plans","委托计划");
 if(type==="aiCommissionOpened")return make("plans","委托已开放");
 if(type==="aiAgendaMilestone")return make("activity",e.agendaStage==="second"?"两站实际抵达":"抵达第一站",e.agendaStage==="second");
 if(type==="departure"||type==="arrival")return make("travel",type==="departure"?"出发":"抵达");
 if(e.kind==="festival")return make("activity","合作活动",true);
 // Legacy records remain readable in chronological All, rather than invented classifications.
 return make("other","其他记录");
}
function lifeEventParticipants(e){
 const ids=[e.npcId,e.buyerId,e.sellerId,...(Array.isArray(e.participants)?e.participants.map(p=>typeof p==="string"?p:p?.id):[]),...(Array.isArray(e.dialogue)?e.dialogue.map(p=>p?.id):[])];
 return [...new Set(ids.filter(id=>typeof id==="string"&&id.length&&id!=="player"&&!id.startsWith("remote-")))];
}
function lifeEventFeed(w,publicWorld,filter="highlights",resident="all"){
 if(!Object.hasOwn(LIFE_FILTERS,filter))filter="highlights";
 return (w?.events||[]).filter(e=>e&&Number.isSafeInteger(e.id)&&Number.isFinite(e.at)).map(e=>({event:e,...classifyLifeEvent(e,publicWorld),participants:lifeEventParticipants(e)})).filter(x=>
  (filter==="all"||filter==="highlights"&&x.highlight||filter===x.category)&&(resident==="all"||x.participants.includes(resident))
 ).sort((a,b)=>b.event.at-a.event.at||b.event.id-a.event.id);
}
