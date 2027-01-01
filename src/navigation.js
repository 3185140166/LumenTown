// Project every gathering point onto the player's current legal 3-grid interaction
// range. No movement, harvesting, reservation or climate changes are implied.
function gatherTravelView(w){
 if(!w?.player)return [];
 const field=destinationDistanceField(w.player);
 return gatherView(w).map(v=>{const path=destinationFieldPath(field,{x:v.x,y:v.y,radius:3});return {...v,steps:path?.length??null,window:gatherOpenWindow(w,v.id)}});
}
// Read-only guidance for joining another traveller's existing bench invitation.
// A route never seats or confirms on behalf of the traveller.
function benchPairJourney(w){
 const v=w?.benchPair;if(!v||v.complete||v.count!==1||v.waitingMine||!(v.remainingMs>0)||!Object.hasOwn(REST_BENCHES,v.bench))return null;
 const rv=restBenchView(w),b=rv.benches.find(b=>b.id===v.bench),active=rv.active;
 if(active?.id===b.id)return {kind:"seated",bench:b.id};
 if(b.near)return {kind:"seat",bench:b.id,operation:b.record?"relax":"start"};
 const path=mapRoute(w.player,b);
 return {kind:path===null?"unreachable":"route",bench:b.id,distance:path?.length??null,standingUp:!!active};
}
// Destination search is a read-only projection of the current world.
// One BFS from the player provides exact legal distances for the entire
// catalog. A separate explicit movement request still uses server checks.
function destinationTargets(w){
 if(!w?.player)return [];
 const places=Object.entries(MAP_CONFIG.places).map(([id,p])=>{
  const area=EXPLORATION_AREAS.find(a=>a.places.includes(id))?.name||"",meta=PLACE_GUIDES[id];
  return {key:"place:"+id,id,kind:"place",name:p.name,detail:area,x:p.x,y:p.y,radius:0,terms:[id,area,meta?.desc,...(meta?.services||[]).flat()]};
 });
 const residents=(w.npcs||[]).filter(n=>mapPassable(n.x,n.y)).map(n=>{
  const location=MAP_CONFIG.places[n.destination||n.location]?.name||"小镇街道",detail=n.destination?"正在前往 "+location:location;
  return {key:"resident:"+n.id,id:n.id,kind:"resident",name:n.name,detail:(n.role||"居民")+" · "+detail,x:n.x,y:n.y,radius:3,terms:[n.id,n.role,location]};
 });
 return [...places,...residents].filter(t=>mapPassable(t.x,t.y));
}
function destinationDistanceField(from){
 const width=MAP_CONFIG.width,height=MAP_CONFIG.height;
 if(!mapPassable(from?.x,from?.y))return null;
 const key=p=>p.y*width+p.x,prev=new Int32Array(width*height).fill(-2),distance=new Int32Array(width*height).fill(-1),rank=new Int32Array(width*height).fill(-1),start=key(from),q=[start],dirs=[[1,0],[-1,0],[0,1],[0,-1]];
 prev[start]=-1;distance[start]=0;rank[start]=0;
 for(let i=0;i<q.length;i++){
  const k=q[i],x=k%width,y=Math.floor(k/width);
  for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy,z=ny*width+nx;if(!mapPassable(nx,ny)||prev[z]!==-2)continue;prev[z]=k;distance[z]=distance[k]+1;rank[z]=q.length;q.push(z)}
 }
 return {width,prev,distance,rank};
}
function destinationFieldPath(field,t){
 if(!field||!mapPassable(t?.x,t?.y)||!Number.isInteger(t.radius)||t.radius<0||t.radius>3)return null;
 const {width,prev,distance,rank}=field,key=(x,y)=>y*width+x,dirs=[[1,0],[-1,0],[0,1],[0,-1]],cells=[{x:t.x,y:t.y,d:0}],seen=new Set([key(t.x,t.y)]);
 let best=-1;
 for(let i=0;i<cells.length;i++){
  const p=cells[i],k=key(p.x,p.y);
  if(distance[k]>=0&&(best<0||distance[k]<distance[best]||distance[k]===distance[best]&&rank[k]<rank[best]))best=k;
  if(p.d>=t.radius)continue;
  for(const [dx,dy] of dirs){const x=p.x+dx,y=p.y+dy,k=key(x,y);if(mapPassable(x,y)&&!seen.has(k)){seen.add(k);cells.push({x,y,d:p.d+1})}}
 }
 if(best<0)return null;const path=[];
 for(let k=best;prev[k]!==-1;k=prev[k])path.push({x:k%width,y:Math.floor(k/width)});
 return path.reverse();
}
function destinationFinderChoices(w,query="",kind="all"){
 if(!["all","place","resident"].includes(kind))return [];
 const field=destinationDistanceField(w?.player),norm=v=>String(v??"").normalize("NFKC").toLowerCase().trim(),q=norm(query).slice(0,80),terms=q?q.split(/\s+/):[];
 return destinationTargets(w).filter(t=>(kind==="all"||t.kind===kind)&&terms.every(term=>norm([t.name,t.detail,...t.terms].join(" ")).includes(term))).map(t=>{
  const path=destinationFieldPath(field,t);return {...t,path,distance:path?.length??null};
 }).sort((a,b)=>(q?Number(norm(b.name)===q)-Number(norm(a.name)===q):0)||(a.distance??Infinity)-(b.distance??Infinity)||a.name.localeCompare(b.name)||a.key.localeCompare(b.key));
}
// A traveller may go to a resident's actual current destination without
// chasing their moving coordinate. Pin the selected place, never redirect
// on a changed agenda, and distinguish an intended arrival from a real one.
function residentMeetingPlan(w,key){
 if(!w?.player||typeof key!=="string"||!key.startsWith("meeting:"))return null;
 const [prefix,id,placeId,...extra]=key.split(":"),n=w.npcs?.find(a=>a.id===id),place=Object.hasOwn(MAP_CONFIG.places,placeId)?MAP_CONFIG.places[placeId]:null;
 if(extra.length||!n||!place||!mapPassable(n.x,n.y))return null;
 const approaching=n.destination===placeId,arrived=!n.destination&&n.location===placeId&&n.x===place.x&&n.y===place.y;
 const remaining=approaching?mapRoute(n,place):null,state=arrived?"arrived":approaching&&remaining!==null?"approaching":"changed";
 const path=state==="changed"?null:mapLegalRadiusRoute(w.player,place,3);
 return {key,kind:"meeting",id,placeId,name:n.name+" · "+place.name,x:place.x,y:place.y,radius:3,state,residentRemaining:state==="approaching"?remaining.length:0,placeName:place.name,residentName:n.name,path,distance:path?.length??null};
}
function residentMeetingOption(w,id){
 const n=w?.npcs?.find(a=>a.id===id);
 if(!n?.destination)return null;
 const v=residentMeetingPlan(w,"meeting:"+id+":"+n.destination);
 return v?.state==="approaching"&&v.path!==null?v:null;
}
function destinationFinderPlan(w,key){
 if(typeof key==="string"&&key.startsWith("meeting:"))return residentMeetingPlan(w,key);
 const t=destinationTargets(w).find(t=>t.key===key);if(!t)return null;
 const path=t.radius?mapLegalRadiusRoute(w.player,t,t.radius):mapRoute(w.player,t);
 return {...t,path,distance:path?.length??null};
}
// Nameplate selection is read-only and always resolves against current world.
function mapActorLabelTarget(w,id,worldMode){
 if(!w||typeof id!=="string"||id==="player")return null;
 if(w.npcs?.some(n=>n.id===id))return "resident";
 return worldMode==="public"&&id.startsWith("remote-")&&w.visitors?.some(v=>v.id===id)?"visitor":null;
}
// Navigation is read-only until the player explicitly chooses to walk.
// Targets derive solely from this account's current world view.
// Both the task map and the explicit navigation action use the same guide.
// The server checks *walkable* proximity for these chapters, not merely
// Manhattan distance. Reverse expansion marks exactly the legal interactable
// cells, then the normal grid search finds the shortest path to that set.
function advancedStoryGuide(w,track){
 if(!w?.player||!["postcard","home","forest"].includes(track))return null;
 const target=(id,p,label,tab)=>({target:{kind:track,id,x:p.x,y:p.y,label,name:p.name||"我的田地",radius:3,legal:true,tab}});
 const place=(id,label,tab)=>target(id,MAP_CONFIG.places[id],label,tab);
 const farm=label=>target("farm",FARM,label,"farm");
 const resident=(id,label)=>{const n=w.npcs.find(n=>n.id===id);return n&&mapPassable(n.x,n.y)?target(n.id,n,label,"people"):null};
 const wait=(label,detail,tab)=>({wait:{label,detail,tab}});
 if(track==="forest"){
  const v=forestStoryView(w);if(!v||v.status==="complete")return null;
  if(v.status==="available")return resident(v.npc,"找青禾接取林间育种计划");
  const choices=v.notes.filter(s=>!s.record&&s.available).map(s=>({s,path:mapLegalRadiusRoute(w.player,MAP_CONFIG.places[s.place],3)})).filter(r=>r.path!==null).sort((a,b)=>a.path.length-b.path.length||a.s.id.localeCompare(b.s.id));
  if(choices.length){const s=choices[0].s;return place(s.place,"记录"+s.title+" · "+s.name,"nature")}
  if(!v.held){
   if((houseView(w).storage.windfiber||0)>0)return place("cottage","回小屋取出风铃藤丝","house");
   const node=GATHER_NODES.fiber;if(!gatherRecord(w.player,"fiber",w.minute))return target("fiber",{...node,name:ITEMS.windfiber.name},"前往风铃藤丝采集点","house");
   return wait("林间育种 · 等待藤丝恢复","今天已采集且背包没有藤丝；明天再来，或从储藏箱取出。","house");
  }
  if(v.count<2)return wait("林间育种 · 等待观察条件","已收录 "+v.count+"/2 页；查看东境两种景象的天气及时段。","nature");
  return resident(v.npc,"向青禾提交育种调查");
 }
 if(track==="postcard"){
  const v=postcardView(w);if(!v||v.status==="complete")return null;
  if(v.status==="available"||v.status==="drafted")return resident(v.npc,v.status==="available"?"找绘溪接取明信片故事":"找绘溪分享风景明信片");
  if(v.records.length>=2)return place(v.place,"去彩云画室选择两页风景","quests");
  // Only a currently possible and still undiscovered observation gets a waypoint.
  const choices=natureView(w).entries.filter(s=>s.available&&!s.record).map(s=>({s,path:mapLegalRadiusRoute(w.player,MAP_CONFIG.places[s.place],3)})).filter(r=>r.path!==null).sort((a,b)=>a.path.length-b.path.length||a.s.id.localeCompare(b.s.id));
  if(!choices.length)return wait("明信片 · 等待观察条件","已收录 "+v.records.length+"/2 页；当前无可记录的新景象，查看手册中的天气与时段。","nature");
  const s=choices[0].s;return place(s.place,"记录"+s.title+" · "+s.name,"nature");
 }
 const v=homeStoryView(w),h=houseView(w),bag=w.player.inventory||{};
 if(!v||v.status==="complete")return null;
 if(v.status==="available")return resident(v.npc,"找砾石接取暖心小屋故事");
 if(v.status==="brewed"){
  if(v.held>0)return resident(v.npc,"找砾石交付星莓茶");
  if(h.chestPlaced&&h.storage.starberryTea>0)return place("cottage","回小屋取出星莓茶","house");
  if(!bag.starberry&&h.chestPlaced&&h.storage.starberry>0)return place("cottage","回小屋取出星莓","house");
  if(!bag.starberry)return farm("去农田准备星莓");
  return h.stovePlaced?place("cottage","回小屋补泡星莓茶","house"):place("tea","去林间茶亭补泡星莓茶","bag");
 }
 const missing=["chest","stove"].filter(id=>!h.owned[id]);
 if(missing.length){
  const need=missing.map(id=>FURNITURE[id].name).join("与"),minimum=Math.min(...missing.map(id=>FURNITURE[id].price));
  if(w.player.coins>=minimum)return place("workshop","去齿轮工坊购买"+need,"house");
  const sellable=Object.keys(bag).filter(id=>bag[id]>0&&Object.hasOwn(ITEMS,id)&&ITEMS[id].sellPrice);
  if(sellable.length)return place("market","去晨曦集市出售收成攒星币",sellable.some(id=>Object.hasOwn(CROPS,id))?"farm":"fish");
  return wait("暖心小屋 · 星币不足","下一件家具至少需 "+minimum+" 星币，当前 "+w.player.coins+"；先完成生活委托或出售物品。","quests");
 }
 if(!h.chestPlaced||!h.stovePlaced)return place("cottage","回小屋摆放储藏箱与暖炉","house");
 if(h.storage.starberry>0&&!bag.starberry)return place("cottage","回小屋取出星莓","house");
 if((bag.starberryTea||0)>=ITEMS.starberryTea.max)return place("cottage","回小屋腾出星莓茶背包空间","house");
 if(!bag.starberry)return farm("去农田准备星莓");
 return place("cottage","回小屋冲泡星莓茶","house");
}

// Read-only chapter navigation. It follows actual plot/line readiness,
// current inventory and current NPC position; a route never spends currency.
function travelerJourneyGuide(w,track="journey",v=travelerJourneyView(w)){
 if(!v)return null;
 const p=w.player,step=v.next?.id,group=v.next?.chapter??3;
 const summary={count:v.count,total:v.total,chapter:v.complete?"自由生活":v.chapters[group].name,chapterIndex:group};
 const target=(id,pos,label,tab,entry,detail="")=>mapPassable(pos?.x,pos?.y)?{...summary,target:{kind:"journey",id,x:pos.x,y:pos.y,label,name:pos.name||label,radius:3,legal:true,tab,entry,detail}}:null;
 const place=(id,label,tab,entry,detail)=>target(id,MAP_CONFIG.places[id],label,tab,entry,detail);
 const wait=(label,detail,tab,entry)=>({...summary,wait:{label,detail,tab,entry}});
 const held=id=>collectionCount(p.inventory?.[id]),hasSale=Object.keys(CROPS).find(id=>held(id)>0)||Object.keys(FISH_SPECIES).find(id=>held(id)>0),cropRows=Object.keys(FARM_PLOTS).filter(id=>farmPlotUnlocked(w,id)).map(id=>({id,...cropView(w,id)}));
 const line=fishingView(w),fishReady=line.stage==="ready",cropReady=cropRows.find(r=>r.stage==="ready"),growing=cropRows.find(r=>r.stage==="growing"),cheapSeed=Object.keys(CROPS).filter(id=>cropUnlocked(w,id)).some(id=>p.coins>=CROPS[id].seedCost||farmSeedStock(w)[id]>0);
 const pref=track==="journey-farm"?"farm":track==="journey-fish"?"fish":null;
 function farmGuide(){
  const r=cropReady||growing||cropRows[0],plot=FARM_PLOTS[r?.id];
  if(!r||!plot)return null;
  const name=r.kind?ITEMS[r.kind].name:"种子",key="farm:"+r.id;
  if(r.stage==="ready"){
   if(held(r.kind)+CROPS[r.kind].yield>ITEMS[r.kind].max)return place("market","先出售"+name+"腾出背包","farm","sell:"+r.kind,"作物已成熟，出售一份后再收获。");
   return target(r.id,plot,"收获"+name,"farm",key,"作物实际成熟，可收获"+CROPS[r.kind].yield+"份。");
  }
  if(r.stage==="growing"){
   if(r.canWater)return target(r.id,plot,"为"+name+"浇水","farm",key,"免费提前30游戏分钟成熟。");
   return wait("等待"+name+"成熟","还有"+r.remaining+"游戏分钟；可以自由探索或选择水岸。","farm",key);
  }
  return cheapSeed?target(r.id,plot,"到晨露果园播种","farm",key,"选择日光萝卜3星币或星莓4星币；按实际时间成熟。"):null;
 }
 function fishGuide(){
  if(line.stage==="waiting")return wait("等候"+ITEMS[line.item].name+"咬钩","还有"+line.remaining+"游戏分钟；可以自由探索。","fish","fish:"+line.spot);
  if(fishReady){
   if(held(line.item)>=ITEMS[line.item].max)return place("market","先出售鱼获腾出背包","fish","sell:"+line.item,"鱼已咬钩，出售一条后回到原钓点。");
   return target(line.spot,FISHING[line.spot],"回到钓点收竿","fish","fish:"+line.spot,"鱼已实际咬钩。");
  }
  if(held("silverfish")>=ITEMS.silverfish.max)return place("market","先出售星池银鱼","fish","sell:silverfish","背包已满，腾出空间后可免费抛竿。");
  return target("pond",FISHING.pond,"到星海池塘免费抛竿","fish","fish:pond","普通星池银鱼全天可钓，无需购买鱼竿。");
 }
 function production(){
  if(pref==="fish")return fishGuide();
  if(pref==="farm")return farmGuide()||fishGuide();
  if(cropReady)return farmGuide();
  if(fishReady||line.stage==="waiting")return fishGuide();
  if(growing)return farmGuide();
  return farmGuide()||fishGuide();
 }
 if(v.complete)return wait("自由生活 · 7/7","成长旅程全部完成；打开今日可玩清单，自由选择活动。","quests","today");
 if(step==="stamp")return place("plaza","为星灯广场盖章","place","place:plaza","到广场3个合法通行格内，留下旅行印章。");
 if(step==="accept"||step==="deliver"){
  const n=w.npcs.find(n=>n.id===(step==="accept"?w.quest.from:w.quest.to));
  return target(n?.id,n,step==="accept"?"找白曦接取故事集":"找橙璃交付故事集","people","resident:"+n?.id,"走近实际居民后操作。")||wait("等待居民出现","当前无可用居民目标。","quests","journey");
 }
 if(step==="produce")return production();
 if(step==="sale"){
  const order=marketOrderView(w);
  if(hasSale)return place("market","出售"+ITEMS[hasSale].name+"赚取星币",Object.hasOwn(CROPS,hasSale)?"farm":"fish","sell:"+hasSale,"背包已有可售物品，出售只消耗1份。");
  if(order.held&&!order.receipt)return place("market","交付今日料理订单","market","order","背包已有真实订单物品。");
  return production();
 }
 if(step==="gift"){
  const item=Object.keys(ITEMS).find(id=>ITEMS[id].gift&&held(id)>0);
  if(!item)return p.coins>=ITEMS.honeyBread.price?place("bakery","准备一份蜜果面包","bag","bread","购买需3星币，也可赠送自己的收获。"):hasSale?place("market","出售物品准备礼物",Object.hasOwn(CROPS,hasSale)?"farm":"fish","sell:"+hasSale,"先取得至少3星币购买蜜果面包。"):production();
  const choices=(w.npcs||[]).flatMap(n=>(n.relationships?.player||0)<100&&mapPassable(n.x,n.y)?[{n,path:mapLegalRadiusRoute(p,n,3)}]:[]).filter(r=>r.path!==null).sort((a,b)=>a.path.length-b.path.length||a.n.id.localeCompare(b.n.id));
  const n=choices[0]?.n;
  return target(n?.id,n,"给"+n?.name+"送一份"+ITEMS[item].name,"people","resident:"+n?.id,"背包已有礼物；走近后由你明确赠送。")||wait("暂无可达居民","可先探索小镇，等待居民到可达区域。","people","people");
 }
 const house=houseView(w),item=Object.keys(FURNITURE).find(id=>house.available[id]>0);
 if(item)return place("cottage","回小屋布置"+FURNITURE[item].name,"house","furnish:"+item,"家具已拥有，无需再次购买。");
 if(p.coins>=FURNITURE.plant.price)return place("workshop","到齿轮工坊购买第一件家具","house","furniture-shop","例如月芽盆栽4星币；你可以自由选购。");
 return hasSale?place("market","出售物品攒够家具费用",Object.hasOwn(CROPS,hasSale)?"farm":"fish","sell:"+hasSale,"最便宜的月芽盆栽4星币。"):production();
}

function questTarget(w,track,patrolChoice=null){
 if(!w?.player)return null;
 if(track==="starAdventure")return typeof adventureStarGuide==="function"?adventureStarGuide(w)?.target||null:null;
 if(track==="mirrorAdventure")return typeof adventureMirrorGuide==="function"?adventureMirrorGuide(w)?.target||null:null;
 if(track==="ruinsAdventure")return typeof adventureRuinsGuide==="function"?adventureRuinsGuide(w)?.target||null:null;
 if(track==="dailyPatrol")return typeof adventureDailyPatrolGuide==="function"?adventureDailyPatrolGuide(w,patrolChoice)?.target||null:null;
 if(track==="adventure")return typeof adventureJourneyGuide==="function"?adventureJourneyGuide(w)?.target||null:typeof adventureTrainingGuide==="function"?adventureTrainingGuide(w)?.target||null:null;
 if(journeyTrack(track))return travelerJourneyGuide(w,track)?.target||null;
 if(["postcard","home","forest"].includes(track))return advancedStoryGuide(w,track)?.target||null;
 if(track==="book"){
  const q=w.quest;if(!q||!["available","accepted"].includes(q.status))return null;
  const n=w.npcs.find(n=>n.id===(q.status==="available"?q.from:q.to));
  if(!n||!mapPassable(n.x,n.y))return null;
  return {kind:"book",id:n.id,x:n.x,y:n.y,label:q.status==="available"?"找"+n.name+"接取任务":"找"+n.name+"交付故事集",name:n.name,radius:3,legal:true};
 }
 if(track==="daily"){
  const d=dailyView(w);if(!d||d.status!=="accepted")return null;
  const n=w.npcs.find(n=>n.id===d.npc);if(!n||!mapPassable(n.x,n.y))return null;
  return {kind:"daily",id:n.id,x:n.x,y:n.y,label:"找"+n.name+"交付"+ITEMS[d.item].name,name:n.name,radius:3,legal:true};
 }
 if(track==="story"){
  const s=storyView(w);if(!s||s.status==="complete")return null;
  if(s.status==="accepted"){
   const p=s.held?MAP_CONFIG.places[s.place]:FARM;
   return {kind:"story",id:s.held?s.place:"farm",x:p.x,y:p.y,label:s.held?"去观星台制作标本":"去农田准备月光花",name:s.held?p.name:"我的田地",radius:3};
  }
  const n=w.npcs.find(n=>n.id===s.npc);if(!n||!mapPassable(n.x,n.y))return null;
  return {kind:"story",id:n.id,x:n.x,y:n.y,label:s.status==="available"?"找"+n.name+"接取故事":"找"+n.name+"完成故事",name:n.name,radius:3,legal:true};
 }
 if(track==="fruit"){
  const stage=w.player.fruitErrand||"available";
  const place=stage==="accepted"?"orchard":["available","carrying"].includes(stage)?"bakery":null;if(!place)return null;
  const p=MAP_CONFIG.places[place];
  return {kind:"fruit",id:place,x:p.x,y:p.y,label:stage==="available"?"面包坊接取委托":stage==="accepted"?"果园领取果篮":"面包坊交付果篮",name:p.name,radius:3};
 }
 return null;
}
function questRoute(w,track,patrolChoice=null){
 const target=questTarget(w,track,patrolChoice);if(!target)return null;
 const path=target.legal?mapLegalRadiusRoute(w.player,target,target.radius):mapRoute(w.player,target,target.radius);
 return {target,path,destination:path?.length?path.at(-1):{x:w.player.x,y:w.player.y}};
}
function visualTravel(player,pixels,remaining,keyActive,tileSize=32){
 if(!player)return false;
 if(keyActive||remaining>0)return true;
 return !!pixels&&Math.hypot(pixels.x-(player.x*tileSize+tileSize/2),pixels.y-(player.y*tileSize+tileSize/2))>1;
}

// Display-only pose from real interpolated displacement, never from a plan or clock.
function actorMotion(previous,dx,dy,stride=32,reduced=false){
 const last=previous||{},distance=Math.hypot(dx,dy);
 const moved=Number.isFinite(distance)&&distance>.001;
 const facing=moved?(Math.abs(dx)>Math.abs(dy)?(dx<0?"west":"east"):(dy<0?"north":"south")):(last.facing||"south");
 const progress=moved?((last.distance||0)+distance)%stride:0;
 const step=moved&&!reduced?[0,2,0,-2][Math.floor(progress/stride*4)]:0;
 return {facing,distance:progress,step,lift:step===0?0:1,moving:moved};
}

// Cosmetic seasonal accessories reflect only the authoritative weather and
// actual current activity/visible gait. They do not mutate or shield actors.
const WEATHER_OUTDOOR_PLACES=new Set(["plaza","garden","pond","market","orchard","park","harbor","meadow","spring","forest","lighthouse","reedbank"]);
function actorWeatherGear(weather,n,pose,activity=null){
 if(!n||!["rain","snow"].includes(weather))return null;
 const traveler=n.id==="player"||typeof n.id==="string"&&n.id.startsWith("remote-");
 const moving=!!pose?.moving||!!n.destination||n.action==="walk",outdoor=WEATHER_OUTDOOR_PLACES.has(n.location);
 const exposed=traveler||moving||outdoor&&["wander","socialize","read"].includes(n.action)||weather==="snow"&&outdoor&&n.action==="work";
 if(!exposed||weather==="rain"&&activity)return null;
 return weather==="rain"?{kind:"umbrella",label:"☂",labelHeight:36,splash:!!pose?.moving}:{kind:"scarf",label:"❄",labelHeight:21,splash:false};
}
// Advance one displayed segment without touching the authoritative tile or pathfinding.
function advanceActorVisual(p,route,dst,speed,stride,reduced){
 const target=route[0]||dst,dx=target.x-p.x,dy=target.y-p.y,dist=Math.hypot(dx,dy);
 const oldX=p.x,oldY=p.y;
 if(dist>speed){p.x+=dx/dist*speed;p.y+=dy/dist*speed}
 else{p.x=target.x;p.y=target.y;if(route.length)route.shift()}
 p.pose=actorMotion(p.pose,p.x-oldX,p.y-oldY,stride,reduced);
 return dist>speed||route.length>0;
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

// Read-only two-resident camera target. An invitation, old session, distant
// participants or private player dialogue cannot activate this view.
function conversationObservation(w,positions={},expectedId=null,tile=32){
 const c=w?.conversation;
 if(!c||typeof c.id!=="string"||!c.id||expectedId!==null&&c.id!==expectedId||!["participating","continuing"].includes(c.phase)||!Number.isSafeInteger(c.expiresTurn)||c.expiresTurn<=w.turn)return null;
 const ids=c.participants?.map(p=>p.id)||[];
 if(ids.length!==2||ids[0]===ids[1])return null;
 const residents=ids.map(id=>w.npcs?.find(n=>n.id===id));
 if(!mapSocialReach(...residents))return null;
 const actual=residents.map(n=>({x:n.x*tile+tile/2,y:n.y*tile+tile/2}));
 const visual=ids.map((id,i)=>{const p=positions[id],a=actual[i];return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x-a.x)+Math.abs(p.y-a.y)<=2*tile+4?p:a});
 // A walking interpolation from outside the encounter must not widen the camera.
 const pair=Math.abs(visual[0].x-visual[1].x)+Math.abs(visual[0].y-visual[1].y)<=2*tile+4?visual:actual;
 return {id:c.id,ids,names:residents.map(n=>n.name),center:{x:(pair[0].x+pair[1].x)/2,y:(pair[0].y+pair[1].y)/2}};
}
// A local map excerpt is only derived from the active, authoritative NPC session.
function mapConversationBubble(w,positions,camera,width,height,tileSize=32){
 const c=w?.conversation;if(!c||!["participating","continuing"].includes(c.phase)||camera.scale<.6||c.expiresTurn<=w.turn)return null;
 const ids=c.participants?.map(p=>p.id)||[];if(ids.length!==2||ids[0]===ids[1])return null;
 const residents=ids.map(id=>w.npcs.find(n=>n.id===id)),pixels=ids.map(id=>positions[id]);
 if(residents.some(n=>!n)||pixels.some(p=>!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)))return null;
 const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
 if(!mapSocialReach(...residents)||distance(...pixels)>2*tileSize+4)return null;
 const screen=p=>({x:camera.ox+(p.x-camera.x)*camera.scale,y:camera.oy+(p.y-camera.y)*camera.scale});
 const points=pixels.map(screen);if(points.some(p=>p.x<8||p.x>width-8||p.y<8||p.y>height-8))return null;
 const line=c.dialogue?.at(-1);if(!line||!ids.includes(line.id)||!["ai","rule"].includes(line.source)||typeof line.text!=="string"||!line.text.trim())return null;
 const excerpt=Array.from(line.text.trim()),speaker=residents[ids.indexOf(line.id)];
 return {id:c.id,speakerId:speaker.id,speaker:speaker.name,source:line.source,text:excerpt.slice(0,44).join("")+(excerpt.length>44?"…":""),x:points[ids.indexOf(line.id)].x,y:points[ids.indexOf(line.id)].y};
}
// A just-completed ordinary greeting is a historical utterance, not a
// live session. Only same-tick, actual co-location and fully arrived
// visible sprites permit the local map excerpt. A passing greeting may
// instead have a clearly marked historical excerpt at its exact recorded
// microstep coordinates, never at either resident's later position.
function mapGreetingBubble(w,positions,camera,width,height,tile=32){
 if(!w||!camera||camera.scale<.6||!Number.isSafeInteger(w.minute))return null;
 const active=new Set(w.conversation?.participants?.map(p=>p.id)||[]);
 const events=(w.events||[]).filter(e=>e.kind==="greeting"&&e.eventType==="neighborGreeting"&&e.source==="rule"&&e.at===w.minute&&Number.isSafeInteger(e.id)&&e.id>0&&e.id<1000000000).slice(-4).reverse();
 for(const e of events){
  const ids=e.participants;if(!Array.isArray(ids)||ids.length!==2||ids[0]===ids[1]||ids.some(id=>active.has(id))||!Array.isArray(e.dialogue)||e.dialogue.length!==2||!ids.every(id=>e.dialogue.some(l=>l.id===id&&l.at===e.at&&l.source==="rule"&&typeof l.text==="string"&&l.text.trim())))continue;
  const ns=ids.map(id=>w.npcs?.find(n=>n.id===id));if(ns.some(n=>!n||n.lastSocial?.eventId!==e.id||n.lastSocial.at!==e.at))continue;
  let points,passing=false;
  if(e.encounter){
   const {a,b,step}=e.encounter,site=lifeEventSite(e);
   const nearby=w.player?mapNearbyDistances(w.player,3):new Map();
   if(!site||!Number.isSafeInteger(step)||step<1||step>5||!mapSocialReach(a,b)||!nearby.has(a.x+","+a.y)&&!nearby.has(b.x+","+b.y))continue;
   passing=true;points=[a,b].map(p=>({x:p.x*tile+tile/2,y:p.y*tile+tile/2}));
  }else{
   points=ids.map(id=>positions?.[id]);
   if(!mapSocialReach(...ns)||points.some((p,i)=>!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||Math.abs(p.x-(ns[i].x*tile+tile/2))+Math.abs(p.y-(ns[i].y*tile+tile/2))>tile/2+2))continue;
   if(Math.abs(points[0].x-points[1].x)+Math.abs(points[0].y-points[1].y)>2*tile+4)continue;
  }
  const screen=points.map(p=>({x:camera.ox+(p.x-camera.x)*camera.scale,y:camera.oy+(p.y-camera.y)*camera.scale}));
  if(screen.some(p=>p.x<8||p.x>width-8||p.y<8||p.y>height-8))continue;
  const row=line=>{const idx=ids.indexOf(line.id),chars=Array.from(line.text.trim());return {id:e.id,greeting:true,passing,speakerId:line.id,speaker:ns[idx].name,other:ns[1-idx].name,source:"rule",text:chars.slice(0,44).join("")+(chars.length>44?"…":""),x:screen[idx].x,y:screen[idx].y}};
  return {...row(e.dialogue[0]),response:row(e.dialogue[1])};
 }
 return null;
}
// Local, once-per-visible-event playback of two already recorded lines.
// The world clock determines validity; monotonic UI time only determines
// which genuine excerpt to display, never creates dialogue or a new event.
function mapGreetingPlayback(prior,view,now,epoch,mode){
 const current=prior?.epoch===epoch&&prior?.mode===mode?prior:null;
 if(!view?.greeting||!view.response||!Number.isFinite(now))return {state:current,view:null};
 const state=current?.id===view.id&&now>=current.started?current:{epoch,mode,id:view.id,started:now};
 const elapsed=now-state.started;
 // A longer Chinese utterance must stay readable. Original world events
 // remain accessible in history; this is only the ephemeral map excerpt.
 const readTime=line=>Math.min(3400,Math.max(2400,900+Array.from(line.text||"").length*90));
 const first=readTime(view),second=readTime(view.response);
 return {state,view:elapsed<first?view:elapsed<first+second?view.response:null};
}
// Keep the excerpt away from controls and nameplates; if neither side fits, omit it.
// A short, completed greeting can use side space around neighboring
// sprites if the usual speech placement is blocked by a player nameplate.
// Existing live-conversation positioning and priority are unchanged.
function greetingBubblePlacement(anchor,width,height,bw,bh,reserved=[]){
 const vertical=speechBubblePlacement(anchor,width,height,bw,bh,reserved);if(vertical)return vertical;
 if(![anchor.x,anchor.y,width,height,bw,bh].every(Number.isFinite)||bw>width-12||bh>height-12)return null;
 const top=Math.max(6,Math.min(height-bh-6,anchor.y-bh/2-18));
 const overlap=(a,b)=>a.left<b.right+3&&a.right>b.left-3&&a.top<b.bottom+3&&a.bottom>b.top-3;
 for(const side of ["right","left"]){const left=side==="right"?anchor.x+38:anchor.x-38-bw,box={left,top,right:left+bw,bottom:top+bh};
  if(left>=6&&box.right<=width-6&&!reserved.some(r=>overlap(box,r)))return {...box,side,below:false};
 }
 return null;
}
function speechBubblePlacement(anchor,width,height,bw,bh,reserved=[]){
 if(![anchor.x,anchor.y,width,height,bw,bh].every(Number.isFinite)||bw>width-12||bh>height-12)return null;
 const left=Math.max(6,Math.min(width-bw-6,anchor.x-bw/2));
 const overlaps=(a,b)=>a.left<b.right+3&&a.right>b.left-3&&a.top<b.bottom+3&&a.bottom>b.top-3;
 for(const below of [false,true]){
  const top=below?anchor.y+27:anchor.y-49-bh,box={left,top,right:left+bw,bottom:top+bh};
  if(top>=6&&box.bottom<=height-6&&!reserved.some(r=>overlaps(box,r)))return {...box,below};
 }
 return null;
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
const LIFE_PERSONAL_KINDS=new Set(["quest","economy","farm","fish","house","daily","story","explore","mail","tour","nature","seasonFair","boardGame"]);
function lifeEventScope(e,publicWorld){
 if(publicWorld)return Number.isSafeInteger(e.id)&&e.id>=1000000000?"mine":"town";
 if(e.eventType==="playerChat"||e.eventType==="friendshipMoment"||e.eventType==="hobbyCompanion"||e.eventType==="companyContribution"||LIFE_PERSONAL_KINDS.has(e.kind)&&e.eventType!=="aiCommissionOpened")return "mine";
 return "town";
}
function classifyLifeEvent(e,publicWorld){
 const scope=lifeEventScope(e,publicWorld);
 if(scope==="mine")return {scope,category:"mine",label:e.eventType==="homeRested"?"小屋休息到清晨":"我的记录",highlight:false};
 const type=e.eventType;
 const make=(category,label,highlight=false)=>({scope,category,label,highlight});
 if(type==="streetCareCollected")return make("activity","街角实际清洁",true);
 if(type==="residentGardenSighted")return make("activity","居民花圃亲眼见闻",true);
 if(type==="communityGardenHarvested")return make("market","公共花圃采收",true);
 if(type==="communityGardenWatered")return make("activity","公共花圃浇水",true);
 if(type==="communityGardenPlanted"||type==="communityGardenCancelled")return make("activity","公共花圃");
 if(type==="scenicPairCompleted")return make("activity","双人同行观景",true);
 if(type==="residentFairVisited")return make("activity","居民节庆见闻",true);
 if(type==="residentTrailSighted")return make("activity",e.phase==="night"?"居民夜间灯道见闻":"居民灯道见闻",true);
 if(type==="lanternTrailBuilt")return make("activity",e.trailComplete?"月湾灯道建成":"灯道捐建完成",true);
 if(type==="residentFireflySighted")return make("activity","居民萤火夜游",true);
 if(type==="residentAquariumSighted")return make("activity","居民水族见闻",true);
 if(type==="aquariumExhibited")return make("activity","水族展品入驻",true);
 if(type==="travelerCompany")return make("social","旅人陪伴问候",true);
 if(type==="neighborGreeting")return make("social",e.harborBreak?"月湾午休续谈":e.fairExchange?"节庆问候":e.encounter?"途中擦肩问候":"邻里问候",true);
 if(e.kind==="social"&&Array.isArray(e.dialogue)&&e.dialogue.length&&e.sessionId)return make("social",e.aquariumExchange?"水族见闻交流":e.fairExchange?"节庆会话":e.farewellEncounter?"途中道别":"会话结束",true);
 if(type==="professionComplete")return make("activity",e.completionOrigin==="modelWorkContinuity"?"职业专注完成":"职业完成",true);
 if(type==="postalStop")return make("activity","邮路实地工作",true);
 if(type==="hobbyIntent")return make("plans","休闲爱好计划");
 if(type==="hobbyCancelled")return make("plans","爱好取消 · 未完成");
 if(type==="hobbyArrived")return make("activity","爱好实际抵达");
 if(type==="homeRested")return make("activity","小屋休息到清晨",true);
 if(type==="artistStudy")return make("activity","绘溪实地写生",true);
 if(type==="artistPainting")return make("activity","画室作品完成",true);
 if(type==="residentLibraryNews")return make("activity","图书馆实际读报",true);
 if(type==="residentStarObserved")return make("activity","夜铃实地观星",true);
 if(type==="residentArtViewed")return make("activity","居民实地观画",true);
 if(type==="artistExhibited")return make("activity","绘溪集市展画",true);
 if(type==="artistExhibitViewed")return make("activity","现场观画纪念",true);
 if(type==="hobbyCompleted")return make("activity","休闲爱好完成",true);
 if(type==="residentCoastVisited")return make("activity","南境实地见闻",true);
 if(type==="residentForestVisited")return make("activity","东境居民见闻",true);
 if(type==="aspirationCompleted")return make("activity","三日生活目标完成",true);
 if(type==="portableRationPacked")return make("activity","实际打包简餐 · 尚未食用");
 if(type==="homeMeal")return make("activity",e.mealOrigin==="portableRation"?"随身简餐实际用餐":e.mealOrigin==="homeLunch"?"主动提前用餐":"实际用餐",true);
 if(type==="travelerMeal")return make("activity",e.mealOrigin==="cafePantry"?(e.pantryVisitEventId?"主动寻找爱心餐后用餐":"爱心餐架自主用餐"):"旅人分享餐食",true);
 if(type==="pantryVisitCancelled")return make("plans","爱心餐架行程取消 · 未取用");
 if(type==="homeLunchCancelled")return make("plans","提前返家用餐取消 · 未食用");
 if(type==="residentFruitVisitIntent")return make("plans","自主果园觅食计划 · 尚未交易");
 if(type==="residentFruitVisitCancelled")return make("plans","果园觅食行程取消 · 未成交");
 if(type==="cafePantryStocked")return make("market","爱心餐架已补充",true);
 if(type==="travelerBasketTransfer")return make("activity",e.operation==="deposit"?"互助篮存入":"互助篮领取",true);
 if(type==="bakerySelfMeal")return make("activity","面包师自家用餐",true);
 if(type==="neighborMeal")return make("activity","居民互助餐食",true);
 if(type==="recoveryComplete")return make("activity","休整完成",true);
 if(type==="recoveryStarted")return make("activity","开始休整");
 if(type==="cafeDispatch")return make("market","实际装载 · 尚未送达",true);
 if(type==="cafeDelivery")return make("market","咖啡馆实地供货",true);
 if(type==="cafeReturn")return make("market","未送达货物归回",true);
 if(type==="bakeryRetailSale")return make("market","面包实际直售",true);
 if(type==="orchardRetailSale")return make("market","果园实际直售",true);
 if(type==="tideSurveyObserved")return make("activity","潮尺实地观测",true);
 if(type==="tideSurveyCompleted")return make("activity","潮岸测绘报告",true);
 if(type==="residentFruitMeal")return make("market","居民果园简食",true);
 if(type==="npcTrade")return make("market","实际成交",true);
 if(type==="npcSupply")return make("market","实际供货",true);
 if(type==="bakeryIngredientDonation")return make("market","匿名旅人原料援助",true);
 if(type==="bakeryIngredientPurchase")return make("market","实际原料收购",true);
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
const EVENT_ACTUAL_PLACES=new Set(["flowerStandStudy","portableRationPacked","homeRested","artistStudy","artistPainting","artistExhibited","residentArtViewed","residentStarObserved","residentLibraryNews","artistExhibitViewed","arrival","professionComplete","postalStop","homeMeal","bakerySelfMeal","neighborMeal","npcTrade","residentFruitMeal","npcSupply","orchardRetailSale","orchardRetailReceipt","bakeryRetailSale","bakeryRetailReceipt","npcBatch","cafeDispatch","cafeDelivery","cafeReturn","recoveryStarted","recoveryComplete","hobbyArrived","hobbyCompleted","residentForestVisited","residentFireflySighted","residentCoastVisited","aiAgendaMilestone","landmarkVisited","scenicPairCompleted","tourStopRecorded","tourCompleted","starRiddleClue","starRiddleCompleted","natureObserved","starChartObserved","fishTourAccepted","fishTourCompleted","professionWitnessed","professionReport","postcardDrafted","fishCaught","fishSold","marketOrderDelivered","aquariumExhibited","residentAquariumSighted","aquariumContribution","recipeCrafted","seasonFairCollected","residentFairVisited","chestDeposited","chestWithdrawn","furnitureCrafted","medalShelfDisplayed","medalShelfCleared","friendshipMoment","hobbyCompanion","libraryBookBorrowed","libraryBookRead","libraryBookReturned","libraryBookDiscussed"]);
function lifeEventSite(e){
 if(!e||!Number.isSafeInteger(e.id)||e.id<=0||!Number.isFinite(e.at))return null;
 if(["travelPetPerched","travelPetRecalled"].includes(e.eventType)){const s=PET_PERCH_STATIONS.find(s=>s.id===e.station),point=e.eventType==="travelPetPerched"?s?.perch:s?.call;if(s&&petPerchAt(e,point)&&petPerchWindow(e.at)&&Number.isSafeInteger(e.adoptEventId)&&e.adoptEventId>0&&e.adoptEventId<e.id&&(e.eventType==="travelPetPerched"||Number.isSafeInteger(e.startId)&&e.startId>e.adoptEventId&&e.startId<e.id))return {eventId:e.id,at:e.at,x:point.x,y:point.y,placeId:"meadow",name:s.name+(e.eventType==="travelPetPerched"?"停栖":"召回点"),precision:"真实旅伴练习格"};return null;}
 if(e.eventType==="tideSurveyObserved"){const p=TIDE_SURVEY_POINT;if(e.placeId==="reedbank"&&e.x===p.x&&e.y===p.y&&e.day===Math.floor(e.at/1440)&&e.phase===(coastTide(e.at).low?"low":"high"))return {eventId:e.id,at:e.at,x:p.x,y:p.y,placeId:"reedbank",name:"芦苇滩潮尺测点",precision:"真实测绘格"};return null;}
 if(e.eventType==="tideSurveyCompleted"){if(e.placeId==="harbor"&&landmarkNear(e,"harbor")&&e.reward===TIDE_SURVEY_REWARD&&e.evidenceIds?.length===2)return {eventId:e.id,at:e.at,x:e.x,y:e.y,placeId:"harbor",name:"月湾码头测绘报告",precision:"真实提交格"};return null;}
 if(e.eventType==="streetCareCollected"){const s=STREET_CARE_SITES.find(s=>s.id===e.siteId);if(s&&e.x===s.x&&e.y===s.y&&e.placeId===s.place&&mapPassable(s.x,s.y)&&(e.actor==="resident"&&typeof e.npcId==="string"&&Number.isInteger(e.traceStep)&&e.traceStep>=1&&e.traceStep<=5&&mapPassable(e.traceFrom?.x,e.traceFrom?.y)&&Math.abs(e.traceFrom.x-s.x)+Math.abs(e.traceFrom.y-s.y)===1||e.actor==="traveler"&&e.npcId===null&&e.traceStep===null&&e.traceFrom===null))return {eventId:e.id,at:e.at,x:s.x,y:s.y,placeId:s.place,name:s.name,precision:"真实清洁格",step:e.traceStep};return null;}
 if(e.eventType==="residentGardenSighted"&&e.placeId==="plaza"&&gardenSightDistance({x:e.observedX,y:e.observedY})!==null)return {eventId:e.id,at:e.at,x:e.observedX,y:e.observedY,placeId:"plaza",name:"公共星莓花圃附近",precision:"居民实际观察坐标",step:e.traceStep};
 if(["communityGardenPlanted","communityGardenWatered","communityGardenHarvested","communityGardenCancelled","communityGardenReceipt"].includes(e.eventType)&&e.placeId==="plaza")return {eventId:e.id,at:e.at,x:COMMUNITY_GARDEN.x,y:COMMUNITY_GARDEN.y,placeId:"plaza",name:"公共星莓花圃",precision:"实际花圃坐标"};
 const social=(e.kind==="social"&&typeof e.sessionId==="string"||e.eventType==="neighborGreeting")&&Array.isArray(e.dialogue)&&e.dialogue.length>=2;
 if(e.eventType==="residentTrailSighted"&&Object.hasOwn(TRAIL_SLOTS,e.slotId)){const s=TRAIL_SLOTS[e.slotId],p={x:e.observedX,y:e.observedY};if(e.placeId===s.place&&trailSightDistance(p,s,e.phase)!==null)return {eventId:e.id,at:e.at,x:p.x,y:p.y,placeId:s.place,name:s.name+"附近",precision:"居民实际观察坐标",step:e.traceStep};}
 if((e.eventType==="lanternTrailBuilt"||e.eventType==="lanternTrailContribution")&&Object.hasOwn(TRAIL_SLOTS,e.slotId)){const s=TRAIL_SLOTS[e.slotId];if(e.placeId===s.place&&e.itemId==="riverLantern")return {eventId:e.id,at:e.at,x:s.x,y:s.y,placeId:s.place,name:s.name+"灯位",precision:"实际建设坐标"};}
 if(e.eventType==="naturalMaterialGathered"&&Object.hasOwn(GATHER_NODES,e.nodeId)){const n=GATHER_NODES[e.nodeId];if(e.placeId===n.place&&e.itemId===n.item)return {eventId:e.id,at:e.at,x:n.x,y:n.y,placeId:n.place,name:ITEMS[n.item].name+"采集点",precision:"实际采集点"};}
 const placeId=social?e.location:EVENT_ACTUAL_PLACES.has(e.eventType)||e.eventType==="travelerMeal"&&e.mealOrigin==="cafePantry"?e.placeId:null;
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
 const historical=site.radius===3&&["修理簿","写生画册"].includes(site.historicalSource);
 const path=historical?mapLegalRadiusRoute(w?.player,site,3):mapRoute(w?.player,site);
 return path===null?null:{path,destination:historical?(path.at(-1)||{x:w.player.x,y:w.player.y}):{x:site.x,y:site.y}};
}

// Labels describe accepted intent, not model reasoning or actual movement mechanics.
const JOURNEY_LABELS=Object.freeze({ai:"AI 行动意图",rule:"规则生活安排",recovery:"体力休整",aiMeeting:"AI 会面意图",meeting:"邻里会面安排",need:"社交需求",aspiration:"三日生活目标",aiShopping:"AI 采购意图",shopping:"自主采购需求",hobby:"休闲安排",homeLunch:"饥饿简餐安排",pantryVisit:"主动寻找爱心餐",fruitVisit:"自主果园觅食",unknown:"旧旅程来源未知"});
function journeyOriginLabel(origin){return typeof origin==="string"&&Object.hasOwn(JOURNEY_LABELS,origin)?JOURNEY_LABELS[origin]:JOURNEY_LABELS.unknown}
// Overview of accepted, already in-progress resident journeys only. Never
// derives a future route from the day's schedule, a speech or an AI proposal.
function residentTravelLayer(w){
 const rows=[],seen=new Set(),chatting=new Set(w?.conversation?.participants?.map(p=>p.id)||[]);
 for(const n of w?.npcs||[]){
  if(!n||typeof n.id!=="string"||seen.has(n.id)||n.id.startsWith("remote-")||n.action!=="walk"||chatting.has(n.id))continue;
  seen.add(n.id);const ob=residentObservation(w,n.id);if(!ob?.destination||!ob.path?.length)continue;
  const src=Object.hasOwn(JOURNEY_LABELS,n.routeOrigin)?n.routeOrigin:"unknown",kind=src==="unknown"?"unknown":src.startsWith("ai")?"ai":["recovery","need","shopping","homeLunch","pantryVisit","fruitVisit"].includes(src)?"need":"rule";
  rows.push({id:n.id,name:n.name,x:n.x,y:n.y,destination:ob.destination,place:MAP_CONFIG.places[ob.destination].name,steps:ob.path.length,path:ob.path,origin:journeyOriginLabel(src),kind});
 }
 return rows.sort((a,b)=>a.steps-b.steps||a.id.localeCompare(b.id));
}
// Current factual state and today's retained actual activity, never a predicted schedule.
function residentTodayTimeline(w,id,publicWorld=false){
 const n=w?.npcs?.find(n=>n.id===id);if(!n||!mapPassable(n.x,n.y)||!Number.isSafeInteger(w.minute))return null;
 const day=Math.floor(w.minute/1440),destination=typeof n.destination==="string"&&Object.hasOwn(MAP_CONFIG.places,n.destination)?MAP_CONFIG.places[n.destination]:null;
 const currentPlace=Object.hasOwn(MAP_CONFIG.places,n.location)&&Math.abs(n.x-MAP_CONFIG.places[n.location].x)+Math.abs(n.y-MAP_CONFIG.places[n.location].y)<=2?MAP_CONFIG.places[n.location]:null;
 const route=destination?mapRoute(n,destination):null,active=w.conversation?.participants?.some(p=>p.id===id),other=active?w.conversation.participants.find(p=>p.id!==id):null;
 const current={x:n.x,y:n.y,action:n.action,destination:destination?.name||null,place:currentPlace?.name||"小镇街道",steps:route?.length??null,
  origin:destination?journeyOriginLabel(n.routeOrigin):null,context:active&&other?"当前参与居民会话":n.recovery?"按体力需求休整":destination?"沿当前合法路线前进":n.action==="work"?"当前在工作":n.action==="rest"?"当前在休息":"当前生活活动"};
 const names=new Map(w.npcs.map(p=>[p.id,p.name])),places=MAP_CONFIG.places,rows=[],seen=new Set();
 for(const e of w.events||[]){
  if(!e||!Number.isSafeInteger(e.id)||e.id<1||seen.has(e.id)||!Number.isSafeInteger(e.at)||Math.floor(e.at/1440)!==day||e.at>w.minute||lifeEventScope(e,publicWorld)!=="town")continue;
  let label="",detail="",type=e.eventType,place=Object.hasOwn(places,e.placeId)?places[e.placeId].name:null;
  if(e.npcId===id&&place){
   const labels={arrival:"实际抵达",professionComplete:"职业活动完成",postalStop:"实地邮路工作",homeMeal:"在家用餐",portableRationPacked:"实际打包简餐 · 尚未食用",bakerySelfMeal:"面包师自用餐食",recoveryStarted:"开始休整",recoveryComplete:"休整完成",hobbyCompleted:"休闲爱好完成",artistStudy:"绘溪实地写生",artistPainting:"画室作品完成",residentForestVisited:"东境实地见闻",residentCoastVisited:"南境实地见闻",residentFairVisited:"节庆实地参与",residentTrailSighted:"灯道亲眼见闻",aiAgendaMilestone:"AI 行程实际抵达",npcBatch:"实际生产",bakeryIngredientDonation:"旅人原料援助",orchardRetailSale:"果园实际直售",bakeryRetailSale:"面包实际直售",cafeDispatch:"实际装载",cafeDelivery:"实际卸货",cafeReturn:"实际归回"};
   if(Object.hasOwn(labels,type)){label=type==="homeMeal"&&e.mealOrigin==="portableRation"?"随身简餐实际用餐":type==="homeMeal"&&e.mealOrigin==="homeLunch"?"主动提前用餐":type==="professionComplete"&&e.completionOrigin==="modelWorkContinuity"?"职业专注完成":labels[type];detail=type==="homeMeal"&&e.mealOrigin==="homeLunch"&&Number.isSafeInteger(e.satietyBefore)&&e.satietyAfter-e.satietyBefore===e.satietyGained?place+" · 饱腹 "+e.satietyBefore+" → "+e.satietyAfter:place}
  }
  if(type==="streetCareCollected"&&e.npcId===id&&STREET_CARE_SITES.some(s=>s.id===e.siteId&&s.x===e.x&&s.y===e.y)){label="街角实际清洁";detail=STREET_CARE_SITES.find(s=>s.id===e.siteId).name+" · 实际脚步 "+e.traceStep;}
  if(type==="travelerMeal"&&e.npcId===id&&Object.hasOwn(ITEMS,e.itemId)&&Number.isSafeInteger(e.satietyGained)&&e.satietyGained>0){label=e.mealOrigin==="cafePantry"?(e.pantryVisitEventId?"主动寻找爱心餐后用餐":"爱心餐架自主用餐"):"旅人餐食援助";detail=ITEMS[e.itemId].name+" · 饱腹 +"+e.satietyGained}
  if(type==="neighborMeal"&&(e.npcId===id||e.donorId===id)&&names.has(e.npcId)&&names.has(e.donorId)&&Number.isSafeInteger(e.satietyGained)&&e.satietyGained>0){label="邻里餐食互助";detail=names.get(e.donorId)+" → "+names.get(e.npcId)+" · 饱腹 +"+e.satietyGained}
  if(["npcTrade","npcSupply","residentFruitMeal"].includes(type)&&(e.buyerId===id||e.sellerId===id)&&names.has(e.buyerId)&&names.has(e.sellerId)&&Object.hasOwn(ITEMS,e.itemId)&&Number.isSafeInteger(e.price)&&e.price>=0){
   label=type==="residentFruitMeal"?"居民果园简食":type==="npcTrade"?"实际成交":"实际原料供货";detail=(e.buyerId===id?"向 "+names.get(e.sellerId)+" 购买":"向 "+names.get(e.buyerId)+" 出售")+ITEMS[e.itemId].name+" · "+e.price+" 星币";
  }
  const meeting=type==="neighborGreeting"||e.kind==="social"&&typeof e.sessionId==="string"&&e.sessionId.startsWith("social-");
  if(meeting&&Array.isArray(e.dialogue)){
   const ids=[...new Set(e.dialogue.filter(l=>names.has(l?.id)&&typeof l.text==="string"&&l.text.trim()).map(l=>l.id))];
   if(ids.length===2&&ids.includes(id)){label=type==="neighborGreeting"?(e.harborBreak?"月湾午休续谈":"实际邻里问候"):"居民会话结束";detail="与 "+names.get(ids.find(p=>p!==id))+" · "+(Object.hasOwn(places,e.location)?places[e.location].name:"小镇街道")}
  }
  if(!label)continue;
  seen.add(e.id);rows.push({id:e.id,at:e.at,label,detail,locatable:!!lifeEventSite(e),...(type==="arrival"?{origin:journeyOriginLabel(e.journeyOrigin)}:{})});
 }
 rows.sort((a,b)=>b.at-a.at||b.id-a.id);
 return {id:n.id,day,current,retained:rows.length,entries:rows.slice(0,12)};
}

// Original town directory: links only to gameplay already implemented.
const PLACE_GUIDES=Object.freeze({
 plaza:{icon:"✦",desc:"小镇的中心，旅人常在这里集合。",services:[["coop","多人点亮星灯","共享世界的每日协作活动"],["players","在线旅行者","查看其他旅行者和公共频道"]]},
 library:{icon:"📚",desc:"白曦平日研读故事集的地方，馆内可阅览从真实居民见闻整理的月影镇志。",services:[["chronicle","月影镇志","到图书馆近旁阅览公共灯道见闻，含观察者和事件依据"],["explore","月影阅读护照","在图书馆借书，到对应地标阅读，再归还收录"],["quests","送书主线","找到白曦接取任务，实际交付给橙璃"],["memory","居民记忆","查询居民已发生的真实经历"]]},
 cafe:{icon:"☕",desc:"橙璃整理笔记、居民交流和休息的场所。",services:[["people","居民档案","观察或走到附近居民身边"],["soupRecipe","暖湾鱼汤","使用银鱼和日光萝卜熬制，分享给饥饿居民"],["chronicle","查看面包供货镇志","图书馆收录实际装载、送达和成交纪事"]]},
 garden:{icon:"🌷",desc:"蓝团喜欢的花园，邻居会在这里散步。春夏夜晚的晴天或多云时，花丛间会浮现萤火。",services:[["people","居民档案","查看当前居民的行动"],["nature","萤火夜舞","春夏晴天或多云19:00–22:00实地收录"]]},
 cottage:{icon:"🏠",desc:"旅行者自己的小屋，家具独立保存。",services:[["house","布置我的小屋","布置家具、存取生活物品或使用暖炉料理台"]]},
 pond:{icon:"🎣",desc:"星池银鱼、雨天雨纹鲤和夏夜夏萤鱼的淡水钓点。",services:[["fish","休闲钓鱼","普通银鱼30分钟，雨天雨纹鲤或夏夜夏萤鱼60分钟"]]},
 market:{icon:"🧺",desc:"玩家出售收成和鱼获的集市。",services:[["farm","出售作物","在集市柜台出售已收获的作物"],["fish","出售鱼获","在集市柜台按鱼种出售个人鱼获"]]},
 workshop:{icon:"⚙️",desc:"砾石的工作场所，也是玩家家具柜台。",services:[["house","家具与制作","到工坊3格内购买家具或用原料制作拾光灯、林语风铃"]]},
 bakery:{icon:"🍞",desc:"蜜芽烘焙面包，玩家商店与居民供应链相互独立。",services:[["bag","购买面包与制作星莓挞","实际到面包坊购买面包或消耗原料制作"],["quests","晨露果篮委托","找面包坊柜台接取或交付果园支线"],["market","居民经济与原料援助","查看居民钱包、实际生产与交易；原料不足时可捐星莓"]]},
 orchard:{icon:"🫐",desc:"青禾的果园，旅行者有一块独立农田。",services:[["farm","我的农田","到田地播种、等待成熟后收获"],["quests","果篮支线","接取后到果园领取晨露果篮"]]},
 park:{icon:"🍂",desc:"河以南的银杏树与散步小径。",services:[["house","银杏落枝采集","个人每天拾取1份，工坊制作材料"],["house","雨露菇采集","春秋雨天白天可采，制作雨露菇汤"],["coop","月湾灯道","永久建设灯位，用工坊制作的拾光灯"],["people","居民档案","观察抵达这里的居民"]]},
 harbor:{icon:"🌊",desc:"汐舟巡查的码头，可以钓到月湾鲈鱼和夜间星夜鳗。",services:[["fish","月湾码头钓鱼","普通鲈鱼60分钟，夜间星夜鳗90分钟"],["aquarium","月湾水族展柜","每种捐赠一条真实鱼获，完成整个小镇展柜"],["house","月湾圆石采集","个人每天拾取1份，工坊制作材料"],["coop","月湾灯道","查看当前世界真实建设进度"]]},
 observatory:{icon:"🔭",desc:"夜铃整理星图和观星日记的地方。",services:[["quests","月光标本故事","找夜铃接取故事，收集月光花并制作标本"]]},
 atelier:{icon:"🎨",desc:"绘溪的画室；获得画室印章后可解锁一封游戏来信。",services:[["mail","查看游戏信箱","领取已解锁的游戏内来信需前往邮局"]]},
 postoffice:{icon:"✉️",desc:"小邮负责整理邮件的星光邮局。",services:[["mail","游戏信箱与志愿邮差","到邮局领取来信或密封待送信件"]]},
 meadow:{icon:"🌼",desc:"南部花径的开放草地，适合漫步和旅行盖章。",services:[["house","星羽雀停栖小游戏","领养后在花径完成实际木桩与召回"],["explore","旅行图鉴","收集全镇地标印章"]]},
 tea:{icon:"🍵",desc:"南部树林里的茶亭，有常驻茶具与免费清泉。",services:[["teaRecipe","冲泡星莓茶","带1颗星莓到茶亭，用真实库存制作"],["mintRecipe","冲泡松泉清茶","带松泉薄荷与星莓到茶亭制作"]]},
 spring:{icon:"💧",desc:"东境松林中的清泉，绕过岩池沿石径进入，晨间光线最美。",services:[["nature","自然观察手册","晴天或多云清晨收录松泉晨光"],["house","季节性香草","春夏晴天或多云白天可采松泉薄荷"],["explore","旅行图鉴","真实抵达后收集松语泉印章"]]},
 forest:{icon:"🎐",desc:"新东境南岸的风铃林地，穿过第四座木桥或沿花径前往。",services:[["nature","自然观察手册","晴天或多云白天收录林间风铃"],["explore","旅行图鉴","真实抵达后收集风铃林地印章"],["house","风铃藤丝采集","地标东南侧采集点，每人每天拾取1份，用于工坊制作林语风铃"]]},
 lighthouse:{icon:"⚓",desc:"南境潮岸的赤白灯塔，从南部花径沿岸道抵达。黄昏灯光渐亮，海面与木栈道交相映衬。",services:[["nature","潮岸暮色观察","晴天或多云17:30–19:00实地收录"],["explore","星潮灯塔印章","到灯塔3个合法步行格内盖章"]]},
 reedbank:{icon:"🌾",desc:"潮岸东侧的芦苇浅水池，沿岸道和木栈道行走，浅水池及海面不可通行。",services:[["explore","月影芦苇滩印章","实地抵达3个合法步行格内盖章"],["fish","南境潮汐钓点","涨潮可抛竿；夜间另有星夜鳗，退潮后仍可收已锁定鱼线"],["house","潮音贝采集","退潮时沿安全岸道实地拾取，每人每日1份"],["coop","潮岸贝壳画","公共世界两位旅人各贡献一枚潮音贝"]]},
 flowerSlope:{icon:"🌸",desc:"远东溪谷的层叠野花坡。顺着松语泉东边新开的石径，沿花带抵达木牌，欣赏不同季节的花色。",services:[["explore","晴岚花坡印章","沿合法路径实地抵达3格内盖章"],["nature","晴岚花露","春夏晴天或多云06:00–10:00观察花瓣露珠"]]},
 bayShelter:{icon:"☂",desc:"月湾码头与观星台之间的木制遮雨亭。实际开放后，汐舟与夜铃可在雨雪闲暇时自主前来。",services:[]},
 waveDeck:{icon:"🌅",desc:"溪谷南岸面向水面的木质观景台。通过第五座木桥或风铃林地东边小径前往，木台本身可以安全步行。",services:[["explore","望涛木台印章","沿木桥和东境新径实地抵达3格内盖章"],["nature","望涛金辉","晴天或多云17:30–19:00实地记录夕阳余光"]]}
});
function placeBuildingAt(x,y){
 if(!Number.isInteger(x)||!Number.isInteger(y)||mapPassable(x,y))return null;
 return MAP_CONFIG.buildings.find(b=>x>=b[0]&&x<b[0]+b[2]&&y>=b[1]&&y<b[1]+b[3])?.[7]||null;
}
// Fast contextual landmark lookup. Manhattan is only a candidate filter;
 // the legal 3-tile route is the actual interaction boundary.
function nearbyLandmarkView(w){
 const p=w?.player;if(!p||!mapPassable(p.x,p.y))return [];
 const visited=new Set(explorationHistory(p).map(r=>r.id));
 return Object.entries(MAP_CONFIG.places).flatMap(([id,point])=>{
  if(!Object.hasOwn(PLACE_GUIDES,id)||Math.abs(p.x-point.x)+Math.abs(p.y-point.y)>3)return [];
  const path=mapRoute(p,point);if(!path||path.length>3)return [];
  return [{id,name:point.name,icon:PLACE_GUIDES[id].icon,distance:path.length,stamped:visited.has(id)}];
 }).sort((a,b)=>a.distance-b.distance||a.id.localeCompare(b.id));
}
// Keep landmark F precedence; actual material interaction zones and exact
// bench tiles fill the gaps between landmark centers. No transactions here.
function nearbyInteractionView(w){
 const places=nearbyLandmarkView(w).map(r=>r.id==="bayShelter"?{...r,kind:"service",entry:"bay-shelter",status:bayShelterOpen(w)?"已开放":"可开放",tab:"place"}:{...r,kind:"landmark"});
 if(places.length)return places;
 const p=w?.player;if(!p||!mapPassable(p.x,p.y))return [];
 const rest=restBenchView(w),benches=rest.benches.filter(b=>b.near).map(b=>({kind:"bench",id:b.id,name:b.name,icon:"🪑",distance:0,status:rest.active?.id===b.id?(rest.active.relax?"小憩中":rest.active.ready?"可以记录":"静坐中"):b.record?"已记录 · 可小憩":"可坐下"}));
 const materials=gatherView(w).filter(r=>r.near).map(r=>({kind:"gather",id:r.id,name:ITEMS[r.item].name,icon:ITEMS[r.item].icon,distance:mapRoute(p,r).length,status:r.record?"今日已采集":r.full?"背包已满":r.available?"可采集":"暂未开放"})).sort((a,b)=>a.distance-b.distance||a.id.localeCompare(b.id));
 return [...benches,...materials];
}

// Game-first contextual services, derived from actual legal interaction
// cells. Keep the landmark/stamp and old workbench F behaviour accessible.
// No action, currency use or movement is performed while computing this list.
function nearbyGameInteractionView(w){
 const p=w?.player;if(!p||!mapPassable(p.x,p.y))return [];
 const base=nearbyInteractionView(w),services=[],held=id=>collectionCount(p.inventory?.[id]);
 const add=(id,point,name,icon,status,tab,entry,priority=1)=>{
  if(!point||Math.abs(p.x-point.x)+Math.abs(p.y-point.y)>3)return;
  const path=mapRoute(p,point);if(!path||path.length>3)return;
  const detail=typeof status==="function"?status():status;
  services.push({kind:"service",id,name,icon,distance:path.length,status:detail,tab,entry,priority});
 };
 const place=MAP_CONFIG.places;
 for(const [id,plot] of Object.entries(FARM_PLOTS)){
  const v=cropView(w,id),unlocked=farmPlotUnlocked(w,id),status=!unlocked?"可开垦 · "+plot.cost+"星币":v.stage==="empty"?"可以播种":v.stage==="ready"?held(v.kind)+CROPS[v.kind].yield>ITEMS[v.kind].max?"成熟 · 背包已满":"成熟 · 可收获":v.canWater?"可浇水":v.remaining+"分钟成熟";
  add("farm-"+id,plot,plot.name,"🌱",status,"farm","farm:"+id,v.stage==="ready"?0:1);
 }
 const line=fishingView(w);
 for(const [id,spot] of Object.entries(FISHING)){
  const current=line.spot===id,ready=current&&line.stage==="ready",status=ready?"已咬钩 · 可收竿":current?"等候 "+line.remaining+"分钟":line.stage==="idle"?"选择鱼种":"其他钓点有鱼线";
  add("fish-"+id,spot,spot.name+"钓鱼","🎣",status,"fish","fish:"+id,ready?0:1);
 }
 const cafeReady=Object.values(RECIPES).filter(r=>r.place==="cafe"&&(()=>{const state=recipeStatus(p.inventory,r);return !state.full&&!state.missing.length})()).length;
 add("cafe-cook",place.cafe,"咖啡馆料理台","🍲",cafeReady?"可熬制 "+cafeReady+" 道":"查看食材与菜谱","bag","cook:cafe",cafeReady?0:1);
 add("bakery-shop",place.bakery,"面包房商店","🍞",()=>held("honeyBread")>=ITEMS.honeyBread.max?"背包已满":p.coins<ITEMS.honeyBread.price?"星币不足":"面包3星币","bag","bread");
 const sale=Object.keys(CROPS).find(id=>held(id)>0)||Object.keys(FISH_SPECIES).find(id=>held(id)>0);
 add("market-shop",place.market,"晨曦集市","🪙",()=>sale?"可售 "+ITEMS[sale].name:marketOrderView(w).held&&!marketOrderView(w).receipt?"有成品 · 可交订单":"查看今日料理订单",sale?(Object.hasOwn(CROPS,sale)?"farm":"fish"):"market",sale?"sell:"+sale:"order",sale?0:1);
 const home=houseView(w),furniture=Object.keys(FURNITURE).find(id=>home.available[id]>0);
 add("cottage-home",place.cottage,"我的小屋","🏡",furniture?"已有家具 · 可布置":"布置与储藏","house",furniture?"furnish:"+furniture:"home-room",furniture?0:1);
 add("workshop-shop",place.workshop,"工坊家具","⚒",()=>"购买/制作家具","house","furniture-shop");
 add("workshop-puzzle",place.workshop,"传动拼图","⚙",()=>{const v=workshopCircuitView(w);return v.complete?"今日已完成":v.record?"继续 "+v.powered.length+"/9":"今日可挑战"},"house","circuit",2);
 add("postoffice-mail",place.postoffice,"游戏信箱","✉",()=>{const v=mailView(w);return v.ready||v.unread?"有待领取/阅读来信":"查看游戏邮件"},"mail","mail");
 // Limit the floating list on phones. Keep a nearby landmark as a distinct
 // fallback so an explicit stamp never silently turns into another action.
 const ordered=services.sort((a,b)=>a.priority-b.priority||a.distance-b.distance||a.id.localeCompare(b.id));
 if(!ordered.length)return base;
 return [...ordered.slice(0,2),...base.slice(0,1)];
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


// Viewer-only camera geometry. Neither minimap targeting nor zoom changes
// the authoritative player or resident positions.
const SURVEY_ZOOMS=Object.freeze([.65,1,1.35,1.7]);
function surveyZoomStep(scale,delta){
 if(!Number.isFinite(scale))return null;
 return (delta>0?SURVEY_ZOOMS.find(z=>z>scale+1e-6):SURVEY_ZOOMS.slice().reverse().find(z=>z<scale-1e-6))??null;
}
function surveyCamera(center,scale,worldWidth,worldHeight,width,height){
 const fit=Math.max(width/worldWidth,height/worldHeight),z=Math.max(fit,SURVEY_ZOOMS.includes(scale)?scale:1);
 const bound=(n,lo,hi)=>Math.min(hi,Math.max(lo,n)),x=Number.isFinite(center?.x)?center.x:worldWidth/2,y=Number.isFinite(center?.y)?center.y:worldHeight/2;
 return {x:bound(x-width/z/2,0,Math.max(0,worldWidth-width/z)),y:bound(y-height/z/2,0,Math.max(0,worldHeight-height/z)),scale:z,ox:0,oy:0};
}
function minimapTarget(rx,ry,worldWidth,worldHeight){
 if(!Number.isFinite(rx)||!Number.isFinite(ry))return null;
 return {x:Math.min(worldWidth-1,Math.max(0,rx*worldWidth)),y:Math.min(worldHeight-1,Math.max(0,ry*worldHeight))};
}
function minimapViewport(camera,worldWidth,worldHeight,width,height,miniWidth,miniHeight){
 if(!camera||!Number.isFinite(camera.scale)||camera.scale<=0)return null;
 const bound=(n,max)=>Math.min(max,Math.max(0,n)),left=bound(camera.x-camera.ox/camera.scale,worldWidth),top=bound(camera.y-camera.oy/camera.scale,worldHeight);
 const right=bound(camera.x+(width-camera.ox)/camera.scale,worldWidth),bottom=bound(camera.y+(height-camera.oy)/camera.scale,worldHeight);
 return {x:left/worldWidth*miniWidth,y:top/worldHeight*miniHeight,w:Math.max(0,right-left)/worldWidth*miniWidth,h:Math.max(0,bottom-top)/worldHeight*miniHeight};
}


// Relative server TTL is anchored to request send time conservatively, so
// browser clock skew or a stale heartbeat cannot extend a waiting signal.
function currentCoopSignals(snapshot,now){
 if(!snapshot||!Number.isFinite(now)||!Number.isFinite(snapshot.receivedAt)||now<snapshot.receivedAt||now-snapshot.receivedAt>5000||!Array.isArray(snapshot.coopSignals))return [];
 const anchor=Number.isFinite(snapshot.sentAt)?Math.min(snapshot.sentAt,snapshot.receivedAt):snapshot.receivedAt,seen=new Set(),out=[];
 for(const r of snapshot.coopSignals){
  if(!r||!["scenic","board","butterfly","light-puzzle","bench","tower-signal","post-relay"].includes(r.kind)||seen.has(r.kind)||!Object.hasOwn(MAP_CONFIG.places,r.placeId)||!Number.isSafeInteger(r.remainingMs)||r.remainingMs<=0||r.remainingMs>(r.kind==="tower-signal"?120000:r.kind==="post-relay"?90000:60000))continue;
  const spec=r.kind==="butterfly"?BUTTERFLY_SPECIES.find(s=>s.id===r.speciesId&&s.place===r.placeId):null;
  if(["board","light-puzzle","post-relay"].includes(r.kind)&&r.placeId!=="plaza"||r.kind==="scenic"&&!["pond","park","forest"].includes(r.placeId)||r.kind==="butterfly"&&!spec||r.kind==="bench"&&!Object.hasOwn(REST_BENCHES,r.placeId)||r.kind==="tower-signal"&&r.placeId!=="observatory")continue;
  const remainingMs=r.remainingMs-(now-anchor);if(remainingMs<=0)continue;seen.add(r.kind);
  out.push({kind:r.kind,placeId:r.placeId,label:r.kind==="post-relay"?"星灯邮袋交接":r.kind==="tower-signal"?"双站灯语":r.kind==="bench"?"双旅人同坐纪念":r.kind==="light-puzzle"?"星灯合阵":r.kind==="board"?"星灯棋":r.kind==="scenic"?"双人同行观景":"共同观察"+spec.title,remaining:Math.ceil(remainingMs/1000)});
 }
 return out.sort((a,b)=>a.remaining-b.remaining||a.kind.localeCompare(b.kind));
}


// A public read-only map projection expires independently of the action panel.
function currentLightPuzzleMap(snapshot,now){
 const v=snapshot?.lightPuzzleMap;
 if(!v||!Number.isFinite(now)||!Number.isFinite(snapshot.receivedAt)||now<snapshot.receivedAt||now-snapshot.receivedAt>5000||!["empty","waiting","playing","finished"].includes(v.phase)||!Array.isArray(v.cells)||v.cells.length!==9||v.cells.some(c=>typeof c!=="boolean"))return null;
 const anchor=Number.isFinite(snapshot.sentAt)?Math.min(snapshot.sentAt,snapshot.receivedAt):snapshot.receivedAt;
 if(["waiting","playing"].includes(v.phase)&&(!Number.isSafeInteger(v.remainingMs)||v.remainingMs>180000||v.remainingMs<=now-anchor))return null;
 const lit=v.cells.filter(Boolean).length;
 if(v.phase==="finished"&&(v.result!=="solved"&&v.result!=="retry"||v.result==="solved"&&lit!==9||v.result==="retry"&&lit===9))return null;
 const phase=v.phase==="empty"?"空闲":v.phase==="waiting"?"等候合作":v.phase==="playing"?"合作中":v.result==="solved"?"合阵成功":"可重试";
 return {cells:v.cells.slice(),label:"合阵 · "+phase+" "+lit+"/9"};
}


// Read-only gameplay finder. Curated locations point at existing panels;
// never generate a route, dispatch a world action, or reveal puzzle answers.
const GAMEPLAY_INDEX=Object.freeze([
 ["workshopCircuit","齿轮工坊传动拼图","经营 · 小屋·采集","house","#workshopCircuitPanel","工坊 齿轮 传动 拼图 小游戏 旋转 解谜 星币"],
 ["districtStory","橙璃的街区生活档案","旅程 · 任务","quests","#districtStoryCard","橙璃 街区 档案 现场 调查 图书馆 集市 码头 居民"],
 ["medalShelf","星旅纪念架","经营 · 小屋·采集","house","#medalShelfPanel","纪念架 陈列 荣誉 奖章 水岸守护者 潮岸测绘员"],
 ["fishRelease","五鱼放流手册","经营 · 钓鱼","fish","#fishReleasePanel","放流 水岸守护者 鱼种 钓鱼 保护"],
 ["residentAtlasAnnotation","夜铃共绘星图注记","发现 · 自然观察","nature","#residentAtlasAnnotationPanel","夜铃 星谱 注记 自主观测 公共星图",true],
 ["starAtlas","四季星图双旅人共绘","发现 · 自然观察","nature","#starAtlasPanel","共绘 星点 星线 星图 多人 观星台 公共展板",true],
 ["walkAtlas","旅人步行足迹地图","发现 · 探索","explore","#walkAtlasPanel","足迹 地图 探索 覆盖 步数 走路 私人"],
 ["memoryInspect","居民记忆检索预览","人物 · 记忆","memory","#memoryInspectPanel","记忆 搜索 证据 RAG 记忆检索 回忆"],
 ["riverSkip","河岸水漂挑战","发现 · 探索","explore","#riverSkipPanel","河流 水漂 水花 休闲 小游戏 分数"],
 ["east","东溪定向漫跑","发现 · 探索","explore",'[aria-label="东溪定向漫跑"]',"跑步 越野 步数 路线 挑战"],
 ["night","星灯夜巡","发现 · 探索","explore",'[aria-label="星灯夜巡"]',"巡灯 夜间 街灯 工坊"],
 ["bridges","五桥漫游","发现 · 探索","explore",'[aria-label="五桥漫游"]',"桥 跨河 步行"],
 ["portraits","居民旅途合影册","发现 · 探索","explore","#residentPortraitAlbum","照片 摄影 合影 NPC"],
 ["route","自选地标印章路线","发现 · 探索","explore",'[aria-label="自选地标印章路线"]',"导航 路线 盖章 4站"],
 ["picnic","三处静坐与野餐手册","发现 · 探索","explore","#restBenchPanel","长椅 坐下 小憩 野餐 餐点 风景"],
 ["residentBench","居民池畔小憩","发现 · 探索","explore","#residentBenchPanel","长椅 休息 体力 蓝团 居民 自主 池塘"],
 ["riddle","星轨寻谜","发现 · 探索","explore",'[aria-label="星轨寻谜"]',"解谜 符文 证书 谜语"],
 ["tour","水岸漫游","发现 · 探索","explore","#waterTourCard","水边 三站 风景"],
 ["reading","月影阅读护照","发现 · 探索","explore","#libraryTrail","图书馆 借书 读书 还书 原创 书籍"],
 ["stamps","星灯旅行图鉴","发现 · 探索","explore","#travelPassportGuide","印章 盖章 地标 收藏"],
 ["nature","自然观察手册","发现 · 自然观察","nature","#natureGuide","天气 景象 季节 观察"],
 ["stars","四季星图观测","发现 · 自然观察","nature","#starChartPanel","观星 星座 天文 望远镜 星谱分享 夜铃见闻"],
 ["tideSurvey","潮岸双潮相测绘","发现 · 自然观察","nature","#tideSurveyPanel","潮汐 潮尺 涨潮 退潮 芦苇滩 测绘 报告 码头"],
 ["bottle","潮岸漂流札记","发现 · 自然观察","nature","#driftBottlePanel","漂流瓶 退潮 芦苇滩"],
 ["fair","四季风物册","发现 · 四季风物","fair","","节日 集市 季节 特产"],
 ["witness","职业见闻册","发现 · 职业见闻","witness","","工作 职业 NPC 见闻"],
 ["collection","生活图鉴与成就","发现 · 图鉴","collection","","收藏 徽章 成就"],
 ["aquarium","水族展柜","发现 · 水族","aquarium","","鱼类 捐赠 水族馆"],
 ["flowerStand","双旅人月铃花台","联机 · 协作","coop","#flowerStandPanel","花台 花束 圆石 双人 共建 彩云画室 展示 花台写生 配色",true],
 ["postRelay","星灯邮袋接力","联机 · 协作","coop","#coop-post-relay","邮袋 接力 送信 邮局 广场 灯塔 交接 多人 合作",true],
 ["towerSignal","双站灯语","联机 · 协作","coop","#coop-tower-signal","灯塔 观星台 信号 远程 联络 多人 合作",true],
 ["shelf","月影旅人荐书架","联机 · 协作","coop","#readerShelf","读书 阅读 推荐 书架 图书馆 多人 合作",true],
 ["lights","双旅人星灯合阵","联机 · 协作","coop","#coop-light-puzzle","九灯 翻灯 谜题 多人 合作",true],
 ["chess","双旅人星灯棋","联机 · 协作","coop","#coop-board","井字棋 三连 多人 对战",true],
 ["scenic","双人同行观景","联机 · 协作","coop","#coop-scenic","约会 观景 同行 多人 合作",true],
 ["bench","双旅人同坐纪念","联机 · 协作","coop","#coop-bench","长椅 小憩 多人 合作",true],
 ["butterfly","双旅人共同观蝶","联机 · 协作","coop","#coop-butterfly","蝴蝶 自然 多人 合作",true],
 ["soup","双旅人共煮暖湾鱼汤","联机 · 协作","coop",'[aria-label="双旅人共煮暖湾鱼汤"]',"料理 食材 鱼汤 多人 合作",true],
 ["mosaic","潮岸贝壳画","联机 · 协作","coop",'[aria-label="潮岸贝壳画"]',"贝壳 采集 绘画 多人 合作",true],
 ["garden","公共星莓花圃","联机 · 协作","coop",'[aria-label="公共星莓花圃"]',"种植 浇水 采收 多人 合作",true],
 ["basket","旅人互助篮","联机 · 协作","coop","#travelerBasket","交换 领取 存入 食材 鱼获 多人 合作",true],
 ["trail","月湾灯道建设","联机 · 协作","coop",".trail-card","星灯步道 拾光灯 永久 建设"],
 ["lantern","广场一起点灯","联机 · 协作","coop",".lantern-card","公共 星灯 多人 合作",true],
 ["players","在线旅人和公共聊天","联机 · 玩家","players","","朋友 会合 位置 消息 多人",true],
 ["daily","居民日常委托","旅程 · 任务","quests","#dailySupplyQuest","任务 交付 寻物 奖励"],
 ["quests","主线与居民故事","旅程 · 任务","quests","#mainQuestPanel","剧情 支线 任务"],
 ["todayOpportunity","今日可玩清单","旅程 · 任务","quests","#todayOpportunityPanel","今日推荐 现在做什么 玩法导航 活动 机会"],
 ["mail","星光邮局与游戏信箱","旅程 · 邮局","mail","","来信 包裹 信件 邮差"],
 ["postSort","星光邮局分拣小游戏","旅程 · 邮局","mail","#postSortPanel","邮差 邮件 游戏 练习 分类 信封 投递 赚钱"],
 ["farm","个人农田","经营 · 农田","farm","","种植 种子 浇水 收获 作物 接雨 雨水 灌溉"],
 ["fish","休闲钓鱼","经营 · 钓鱼","fish","","鱼 饵 鱼竿 钓点 渔获"],
 ["recipes","背包与料理配方","经营 · 背包","bag","[data-recipe-card]","做饭 烹饪 食材 菜谱 商店 购买"],
 ["moonBouquet","月铃花束","经营 · 背包","bag","#moonBouquetRecipe","花束 双花 手作 送礼 月光花 风铃花 彩云画室"],
 ["petPerch","星羽雀停栖小游戏","经营 · 小屋","house","#petPerchPanel","旅伴 宠物 小鸟 木桩 召回 花径"],
 ["house","小屋家具","经营 · 小屋","house","","家园 装修 布置 家具 储藏箱"],
 ["gather","自然采集","经营 · 小屋","house","#gatherPanel","采集 银杏枝 薄荷 雨露菇 圆石 贝壳"],
 ["kitchen","暖炉料理台","经营 · 小屋","house","#homeKitchen","小屋 做饭 泡茶 烹饪"],
 ["pantry","咖啡馆爱心餐架","经营 · 经济","market",'[aria-label="咖啡馆爱心餐架"]',"饥饿 食物 餐食 分享 面包"],
 ["residentFruit","居民果园星莓简食","经营 · 经济","market","#residentFruitPanel","果园 青禾 绘溪 星莓 饥饿 自主 交易 简食"],
 ["market","居民经济与交易","经营 · 经济","market","","职业 交易 钱包 面包"],
 ["people","居民档案与对话","人物 · 居民","people","","NPC 角色 聊天 送礼 故事"],
 ["residentWalkDay","居民七日步行日历","人物 · 日程","schedule","#residentWalkDayPanel","NPC 足迹 步数 通勤 实际步行 观察 行走"],
 ["schedule","居民日程","人物 · 日程","schedule","","NPC 职业 活动 行程"],
 ["streetCare","星灯街角清洁","发现 · 探索","explore","#streetCarePanel","纸片 环境 清理 清扫 街道 居民 自主"],
 ["harborBreak","月湾午休续谈","人物 · 需求","needs","#harborBreakPanel","汐舟 夜铃 港湾 码头 社交 问候 陪伴"],
 ["portableRation","居民随身简餐","人物 · 需求","needs","#portableRationPanel","便当 餐食 饱腹 汐舟 夜铃 绘溪"],
 ["needs","居民需求","人物 · 需求","needs","","饥饿 社交 体力 NPC 帮助"],
 ["relations","关系网络","人物 · 关系","relations","","好感 友谊 友情纪事 历史 对话 NPC 社交"],
 ["memory","居民长期记忆","人物 · 记忆","memory","","NPC 记忆 对话 经历"],
 ["journal","生活事件日志","旅程 · 日志","journal","","历史 事件 生活 实况"]
].map(([id,name,section,tab,selector,terms,publicOnly=false])=>Object.freeze({id,name,section,tab,selector,terms,publicOnly})));
function gameplaySearch(query,world){
 const clean=v=>String(v??"").normalize("NFKC").toLowerCase().trim(),q=clean(query).slice(0,80),tokens=q.split(/\s+/).filter(Boolean),rows=[];
 for(const r of GAMEPLAY_INDEX){
  const name=clean(r.name),terms=clean(r.terms),all=clean(r.section+" "+r.name+" "+r.terms+" "+r.id);
  if(!tokens.every(t=>all.includes(t)))continue;
  const score=q&&name===q?100:q&&name.includes(q)?80:q&&terms.includes(q)?60:tokens.length?tokens.reduce((n,t)=>n+(name.includes(t)?8:2),0):0;
  rows.push({...r,available:!r.publicOnly||world==="public",score});
 }
 return rows.sort((a,b)=>b.score-a.score||Number(b.available)-Number(a.available)).map(({score,...r})=>r);
}
