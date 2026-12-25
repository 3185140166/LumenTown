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
const LIFE_PERSONAL_KINDS=new Set(["quest","economy","farm","fish","house","daily","story","explore","mail","tour","nature","seasonFair"]);
function lifeEventScope(e,publicWorld){
 if(publicWorld)return Number.isSafeInteger(e.id)&&e.id>=1000000000?"mine":"town";
 if(e.eventType==="playerChat"||e.eventType==="companyContribution"||LIFE_PERSONAL_KINDS.has(e.kind)&&e.eventType!=="aiCommissionOpened")return "mine";
 return "town";
}
function classifyLifeEvent(e,publicWorld){
 const scope=lifeEventScope(e,publicWorld);
 if(scope==="mine")return {scope,category:"mine",label:"我的记录",highlight:false};
 const type=e.eventType;
 const make=(category,label,highlight=false)=>({scope,category,label,highlight});
 if(type==="residentFairVisited")return make("activity","居民节庆见闻",true);
 if(type==="aquariumExhibited")return make("activity","水族展品入驻",true);
 if(type==="travelerCompany")return make("social","旅人陪伴问候",true);
 if(type==="neighborGreeting")return make("social",e.fairExchange?"节庆问候":e.encounter?"途中擦肩问候":"邻里问候",true);
 if(e.kind==="social"&&Array.isArray(e.dialogue)&&e.dialogue.length&&e.sessionId)return make("social",e.fairExchange?"节庆会话":e.farewellEncounter?"途中道别":"会话结束",true);
 if(type==="professionComplete")return make("activity","职业完成",true);
 if(type==="postalStop")return make("activity","邮路实地工作",true);
 if(type==="hobbyIntent")return make("plans","休闲爱好计划");
 if(type==="hobbyCancelled")return make("plans","爱好取消 · 未完成");
 if(type==="hobbyArrived")return make("activity","爱好实际抵达");
 if(type==="hobbyCompleted")return make("activity","休闲爱好完成",true);
 if(type==="aspirationCompleted")return make("activity","三日生活目标完成",true);
 if(type==="homeMeal")return make("activity","实际用餐",true);
 if(type==="travelerMeal")return make("activity","旅人分享餐食",true);
 if(type==="bakerySelfMeal")return make("activity","面包师自家用餐",true);
 if(type==="neighborMeal")return make("activity","居民互助餐食",true);
 if(type==="recoveryComplete")return make("activity","休整完成",true);
 if(type==="recoveryStarted")return make("activity","开始休整");
 if(type==="cafeDispatch")return make("market","实际装载 · 尚未送达",true);
 if(type==="cafeDelivery")return make("market","咖啡馆实地供货",true);
 if(type==="cafeReturn")return make("market","未送达货物归回",true);
 if(type==="npcTrade")return make("market","实际成交",true);
 if(type==="npcSupply")return make("market","实际供货",true);
 if(type==="npcBatch")return make("market","实际生产",true);
 if(type==="shoppingIntent")return make("plans","采购计划 · 未成交");
 if(type==="shoppingCancelled")return make("plans","采购取消 · 未成交");
 if(type==="aspirationMeetingCancelled")return make("plans","目标约见取消 · 未交流");
 if(type==="aspirationMeetingIntent")return make("plans","生活目标 · 约见计划");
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
 const ids=[e.npcId,e.buyerId,e.sellerId,e.donorId,...(Array.isArray(e.participants)?e.participants.map(p=>typeof p==="string"?p:p?.id):[]),...(Array.isArray(e.dialogue)?e.dialogue.map(p=>p?.id):[])];
 return [...new Set(ids.filter(id=>typeof id==="string"&&id.length&&id!=="player"&&!id.startsWith("remote-")))];
}
function lifeEventFeed(w,publicWorld,filter="highlights",resident="all"){
 if(!Object.hasOwn(LIFE_FILTERS,filter))filter="highlights";
 return (w?.events||[]).filter(e=>e&&Number.isSafeInteger(e.id)&&Number.isFinite(e.at)).map(e=>({event:e,...classifyLifeEvent(e,publicWorld),participants:lifeEventParticipants(e)})).filter(x=>
  (filter==="all"||filter==="highlights"&&x.highlight||filter===x.category)&&(resident==="all"||x.participants.includes(resident))
 ).sort((a,b)=>b.event.at-a.event.at||b.event.id-a.event.id);
}

// Only recorded, actual locations are navigable. Never derive historical
// positions from a resident's current coordinates or a planned destination.
const EVENT_ACTUAL_PLACES=new Set(["arrival","professionComplete","postalStop","homeMeal","bakerySelfMeal","neighborMeal","npcTrade","npcSupply","npcBatch","cafeDispatch","cafeDelivery","cafeReturn","recoveryStarted","recoveryComplete","hobbyArrived","hobbyCompleted","aiAgendaMilestone","landmarkVisited","tourStopRecorded","tourCompleted","natureObserved","postcardDrafted","fishCaught","fishSold","aquariumExhibited","aquariumContribution","recipeCrafted","seasonFairCollected","residentFairVisited","chestDeposited","chestWithdrawn"]);
function lifeEventSite(e){
 if(!e||!Number.isSafeInteger(e.id)||e.id<=0||!Number.isFinite(e.at))return null;
 const social=(e.kind==="social"&&typeof e.sessionId==="string"||e.eventType==="neighborGreeting")&&Array.isArray(e.dialogue)&&e.dialogue.length>=2;
 const placeId=social?e.location:EVENT_ACTUAL_PLACES.has(e.eventType)?e.placeId:null;
 const place=Object.hasOwn(MAP_CONFIG.places,placeId)?MAP_CONFIG.places[placeId]:null;
 const encounter=social&&(e.farewellEncounter||e.encounter);
 if(encounter){
  const {a,b,step}=encounter;
  if(!Number.isInteger(step)||step<1||step>5||!mapPassable(a?.x,a?.y)||!mapPassable(b?.x,b?.y))return null;
  const path=mapRoute(a,b);if(!path||path.length>2)return null;
  const inPlace=place&&Math.abs(a.x-place.x)+Math.abs(a.y-place.y)<=2&&Math.abs(b.x-place.x)+Math.abs(b.y-place.y)<=2;
  return {eventId:e.id,at:e.at,x:a.x,y:a.y,placeId:inPlace?placeId:null,name:inPlace?place.name:"小镇街道",precision:"真实相遇坐标",step};
 }
 if(!place||!mapPassable(place.x,place.y))return null;
 return {eventId:e.id,at:e.at,x:place.x,y:place.y,placeId,name:place.name,precision:social?"会话记录地标中心":"事件记录地标中心"};
}
function eventSiteRoute(w,site){
 if(!site||!mapPassable(site.x,site.y))return null;
 const path=mapRoute(w?.player,site);return path===null?null:{path,destination:{x:site.x,y:site.y}};
}

// Original town directory: links only to gameplay already implemented.
const PLACE_GUIDES=Object.freeze({
 plaza:{icon:"✦",desc:"小镇的中心，旅人常在这里集合。",services:[["coop","多人点亮星灯","共享世界的每日协作活动"],["players","在线旅行者","查看其他旅行者和公共频道"]]},
 library:{icon:"📚",desc:"白曦平日研读故事集的地方。",services:[["quests","送书主线","找到白曦接取任务，实际交付给橙璃"],["memory","居民记忆","查询居民已发生的真实经历"]]},
 cafe:{icon:"☕",desc:"橙璃整理笔记、居民交流和休息的场所。",services:[["people","居民档案","观察或走到附近居民身边"],["soupRecipe","暖湾鱼汤","使用银鱼和日光萝卜熬制，分享给饥饿居民"]]},
 garden:{icon:"🌷",desc:"蓝团喜欢的花园，邻居会在这里散步。",services:[["people","居民档案","查看当前居民的行动"]]},
 cottage:{icon:"🏠",desc:"旅行者自己的小屋，家具独立保存。",services:[["house","布置我的小屋","布置家具、存取生活物品或使用暖炉料理台"]]},
 pond:{icon:"🎣",desc:"星池银鱼和雨天雨纹鲤的淡水钓点。",services:[["fish","休闲钓鱼","普通银鱼30分钟，雨天雨纹鲤60分钟"]]},
 market:{icon:"🧺",desc:"玩家出售收成和鱼获的集市。",services:[["farm","出售作物","在集市柜台出售已收获的作物"],["fish","出售鱼获","在集市柜台按鱼种出售个人鱼获"]]},
 workshop:{icon:"⚙️",desc:"砾石的工作场所，也是玩家家具柜台。",services:[["house","购买家具","到工坊3格内购买已有款式"]]},
 bakery:{icon:"🍞",desc:"蜜芽烘焙面包，玩家商店与居民供应链相互独立。",services:[["bag","购买面包与制作星莓挞","实际到面包坊购买面包或消耗原料制作"],["quests","晨露果篮委托","找面包坊柜台接取或交付果园支线"],["market","居民经济","查看居民钱包、实际生产与交易"]]},
 orchard:{icon:"🫐",desc:"青禾的果园，旅行者有一块独立农田。",services:[["farm","我的农田","到田地播种、等待成熟后收获"],["quests","果篮支线","接取后到果园领取晨露果篮"]]},
 park:{icon:"🍂",desc:"河以南的银杏树与散步小径。",services:[["people","居民档案","观察抵达这里的居民"]]},
 harbor:{icon:"🌊",desc:"汐舟巡查的码头，可以钓到月湾鲈鱼和夜间星夜鳗。",services:[["fish","月湾码头钓鱼","普通鲈鱼60分钟，夜间星夜鳗90分钟"],["aquarium","月湾水族展柜","每种捐赠一条真实鱼获，完成整个小镇展柜"]]},
 observatory:{icon:"🔭",desc:"夜铃整理星图和观星日记的地方。",services:[["quests","月光标本故事","找夜铃接取故事，收集月光花并制作标本"]]},
 atelier:{icon:"🎨",desc:"绘溪的画室；获得画室印章后可解锁一封游戏来信。",services:[["mail","查看游戏信箱","领取已解锁的游戏内来信需前往邮局"]]},
 postoffice:{icon:"✉️",desc:"小邮负责整理邮件的星光邮局。",services:[["mail","游戏信箱","到邮局附近领取已解锁的来信"]]},
 meadow:{icon:"🌼",desc:"南部花径的开放草地，适合漫步和旅行盖章。",services:[["explore","旅行图鉴","收集全镇17处地标印章"]]},
 tea:{icon:"🍵",desc:"南部树林里的茶亭，有常驻茶具与免费清泉。",services:[["teaRecipe","冲泡星莓茶","带1颗星莓到茶亭，用真实库存制作"]]}
});
function placeBuildingAt(x,y){
 if(!Number.isInteger(x)||!Number.isInteger(y)||mapPassable(x,y))return null;
 return MAP_CONFIG.buildings.find(b=>x>=b[0]&&x<b[0]+b[2]&&y>=b[1]&&y<b[1]+b[3])?.[7]||null;
}
function placeGuide(w,id){
 if(!w?.player||!Object.hasOwn(MAP_CONFIG.places,id)||!Object.hasOwn(PLACE_GUIDES,id))return null;
 const p=MAP_CONFIG.places[id],path=mapRoute(w.player,p),meta=PLACE_GUIDES[id];
 const local=[],coming=[];
 for(const n of w.npcs||[]){
  if(!mapPassable(n.x,n.y))continue;
  const d=Math.abs(n.x-p.x)+Math.abs(n.y-p.y),near=d<=3&&landmarkNear(n,id);
  const label={id:n.id,name:n.name,action:n.action,location:n.location,destination:n.destination||null};
  if(near)local.push({...label,tiles:mapRoute(n,p).length});
  else if(n.destination===id){const route=mapRoute(n,p);if(route)coming.push({...label,tiles:route.length})}
 }
 const sort=(a,b)=>a.tiles-b.tiles||a.id.localeCompare(b.id);
 return {id,name:p.name,x:p.x,y:p.y,icon:meta.icon,desc:meta.desc,services:meta.services,area:EXPLORATION_AREAS.find(a=>a.places.includes(id))?.name||"",distance:path?.length??null,near:landmarkNear(w.player,id),stamp:explorationHistory(w.player).find(s=>s.id===id)||null,local:local.sort(sort),coming:coming.sort(sort)};
}
