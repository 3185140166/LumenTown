// Shared immutable item descriptions. Transactions are exclusively server-side.
const ITEMS=Object.freeze({
 fruitBasket:Object.freeze({name:"晨露果篮",icon:"🧺",description:"果园采收的委托货物，不可购买或赠送。"}),
 honeyBread:Object.freeze({name:"蜜果面包",icon:"🍞",description:"蜜芽的手作点心，可以赠送给附近居民。",price:3,place:"bakery",max:20,gift:3}),
 starberry:Object.freeze({name:"星莓",icon:"🫐",description:"庭院种植的果实，可在晨曦集市出售。",sellPrice:4,max:20}),
 sunroot:Object.freeze({name:"日光萝卜",icon:"🥕",description:"快速成熟的根茎作物，适合日常卖给集市。",sellPrice:3,max:20}),
 moonflower:Object.freeze({name:"月光花",icon:"🌼",description:"慢慢成熟的金色花朵，可出售或送给居民，夜铃、青禾和绘溪尤其喜爱。",sellPrice:10,max:20,gift:6,favoriteGift:9,favorites:Object.freeze(["ye","qing","hui"])}),
 silverfish:Object.freeze({name:"星池银鱼",icon:"🐟",description:"星海池塘的银色小鱼，集市收购。",sellPrice:3,max:20}),
 moonbass:Object.freeze({name:"月湾鲈鱼",icon:"🐠",description:"月湾码头的河鱼，可在集市出售或与松泉薄荷制作香草鱼煲。",sellPrice:6,max:20}),
 raincarp:Object.freeze({name:"雨纹鲤",icon:"🐟",description:"雨天才在星海池塘活跃，可出售、捐赠展柜或制作雨湾鲜鱼汤。",sellPrice:6,max:20}),
 stareel:Object.freeze({name:"星夜鳗",icon:"🌙",description:"夜晚在月湾码头出没，可出售或与日光萝卜熬制星夜鳗暖煲。",sellPrice:9,max:20}),
 summerGlow:Object.freeze({name:"夏萤鱼",icon:"🐠",description:"夏季晴朗或多云的初夜在星海池塘游动的虚构金绿色鱼，可出售或捐赠展柜。",sellPrice:8,max:20}),
 starberryTart:Object.freeze({name:"星莓挞",icon:"🥧",description:"用新鲜星莓和蜜果面包制作的手工甜点，赠送居民可提升好感。",max:20,gift:7,favoriteGift:10,favorites:Object.freeze(["lan","mi","qing"])}),
 starberryTea:Object.freeze({name:"星莓茶",icon:"🍵",description:"用星莓和清泉水冲泡的茶，橙璃、绘溪和小邮尤其喜爱。",max:20,gift:6,favoriteGift:9,favorites:Object.freeze(["cheng","hui","post"])}),
 fallenwood:Object.freeze({name:"银杏落枝",icon:"🪵",description:"银杏公园地面自然落下的小枝，可用于工坊制作，不砍伐树木。",max:20}),
 riverstone:Object.freeze({name:"月湾圆石",icon:"🪨",description:"码头岸边的光滑鹅卵石，可用于工坊制作。",max:20}),
 windfiber:Object.freeze({name:"风铃藤丝",icon:"🌿",description:"风铃林地中自然脱落的柔韧藤丝，用于制作林语风铃，不伤害植株。",max:20}),
 pineMint:Object.freeze({name:"松泉薄荷",icon:"🌿",description:"东境松语泉旁的季节性香草，春夏晴天或多云的白天可采集，可储藏、冲泡清茶或制作香草鱼煲。",max:20}),
 pineMintTea:Object.freeze({name:"松泉清茶",icon:"🍵",description:"一份松泉薄荷与一颗星莓冲泡的原创清茶，可赠送居民；白曦与汐舟尤其喜爱。",max:20,gift:7,favoriteGift:10,favorites:Object.freeze(["bai","xi"])}),
 windflower:Object.freeze({name:"风铃花",icon:"🪻",description:"青禾在东境育种计划中培育的观赏花卉，可出售或赠礼，青禾尤其喜爱。",sellPrice:5,max:20,gift:4,favoriteGift:8,favorites:Object.freeze(["qing"])}),
 riverSoup:Object.freeze({name:"暖湾鱼汤",icon:"🍲",description:"用星池银鱼和日光萝卜熬制，分享给实际饥饿的居民可恢复65饱腹。",max:20}),
 rainMushroom:Object.freeze({name:"雨露菇",icon:"🍄",description:"银杏公园南侧的虚构食材，春秋雨天白天可采集；可储藏并熬汤，也可与雨纹鲤制作雨湾鲜鱼汤。",max:20}),
 mushroomSoup:Object.freeze({name:"雨露菇汤",icon:"🍲",description:"雨露菇与日光萝卜熬成的原创暖汤，可分享给实际饥饿的居民，恢复55饱腹。",max:20}),
 tideShell:Object.freeze({name:"潮音贝",icon:"🐚",description:"南境月影芦苇滩退潮时留下的空贝壳，可珍藏或赠礼；汐舟和绘溪尤其喜爱。",max:20,gift:4,favoriteGift:7,favorites:Object.freeze(["xi","hui"])}),
 herbFishStew:Object.freeze({name:"月湾香草鱼煲",icon:"🍲",description:"用月湾鲈鱼与松泉薄荷熬成的原创鱼煲，分享给实际饥饿的居民最多恢复75饱腹。",max:20}),
 nightEelStew:Object.freeze({name:"星夜鳗暖煲",icon:"🍲",description:"将夜钓获得的星夜鳗与日光萝卜熬成原创暖煲，分享给实际饥饿的居民最多恢复85饱腹。",max:20}),
 rainFishSoup:Object.freeze({name:"雨湾鲜鱼汤",icon:"🍲",description:"雨纹鲤与雨露菇熬制的原创雨日鲜汤，分享给实际饥饿的居民最多恢复80饱腹。",max:20}),
 moonBouquet:Object.freeze({name:"月铃花束",icon:"💐",description:"将金色月光花与淡紫风铃花搭配成原创花束。绘溪、青禾、夜铃尤其喜欢。",max:20,gift:8,favoriteGift:12,favorites:Object.freeze(["hui","qing","ye"])})
});
// Existing prepared food, not a second inventory. Field meals are deliberately
// between fights; potions remain the fast recovery resource during combat.
const ADVENTURE_MEAL_HP=Object.freeze({honeyBread:6,mushroomSoup:12,riverSoup:16,herbFishStew:20,rainFishSoup:22,nightEelStew:24});
// One actual bakery trade; use the same local legal-radius and inventory
// conditions in the ordinary shop, adventure handbook and server.
function breadShopView(w,withPath=false){
 const p=w?.player,item=ITEMS.honeyBread;if(!p)return null;
 const raw=p.inventory?.honeyBread??0,valid=Number.isSafeInteger(raw)&&raw>=0&&raw<=item.max,held=valid?raw:0,room=valid&&held<item.max,affordable=Number.isSafeInteger(p.coins)&&p.coins>=item.price,near=landmarkNear(p,item.place);
 const path=near?[]:withPath&&room&&affordable?mapLegalRadiusRoute(p,MAP_CONFIG.places[item.place],3):null;
 const status=!valid?"背包数量无效":!room?"背包已满":!affordable?"星币不足":near?"已到面包坊 · 可购买":"每份 "+item.price+" 星币";
 return {held,price:item.price,max:item.max,heal:ADVENTURE_MEAL_HP.honeyBread,near,path,room,affordable,canBuy:near&&room&&affordable,status};
}
const FRUIT_ERRAND=Object.freeze({title:"面包房的晨露果篮",reward:8});

// Legacy first orchard plot and optional personal expansion. Growth uses the world clock.
const FARM=Object.freeze({x:34,y:18,seedCost:4,growMinutes:90,yield:2,market:"market"});
const FARM_PLOTS=Object.freeze({first:Object.freeze({x:FARM.x,y:FARM.y,key:"crop",name:"第一块田",cost:0}),second:Object.freeze({x:32,y:18,key:"crop2",name:"第二块田",cost:12})});
function farmPlotUnlocked(w,id){return id==="first"||id==="second"&&w?.player?.secondPlot===true}
function farmPlotNear(w,id){const point=FARM_PLOTS[id];if(!point||!w?.player)return false;const p=w.player;if(Math.abs(p.x-point.x)+Math.abs(p.y-point.y)>3)return false;return id==="first"||(mapRoute(p,point)?.length??Infinity)<=3}
const CROPS=Object.freeze({
 starberry:Object.freeze({seedCost:FARM.seedCost,growMinutes:FARM.growMinutes,yield:FARM.yield,color:"#7987d5",highlight:"#c6d7fa",hint:"适合烘焙"}),
 sunroot:Object.freeze({seedCost:3,growMinutes:60,yield:2,color:"#ef9e49",highlight:"#ffd093",hint:"快速周转"}),
 moonflower:Object.freeze({seedCost:8,growMinutes:180,yield:2,color:"#e9c568",highlight:"#fff4b3",hint:"高价值花礼"}),
 windflower:Object.freeze({seedCost:6,growMinutes:120,yield:2,color:"#a5b8e3",highlight:"#eee3ff",hint:"青禾喜爱的花礼"})
});
// Private one-slot seed drying tray; no extra market item or NPC stock.
const FARM_SEED_CAP=3,FARM_SEED_DRY_MINUTES=30;
function farmSeedStock(w){
 return Object.fromEntries(Object.keys(CROPS).map(id=>[id,Math.min(FARM_SEED_CAP,collectionCount(w?.player?.savedSeeds?.[id]))]));
}
function farmSeedDrying(w){
 const r=w?.player?.seedDrying;
 if(!r||typeof r.item!=="string"||!Object.hasOwn(CROPS,r.item)||!Number.isSafeInteger(r.startedAt)||r.startedAt<0||r.startedAt>w.minute||r.readyAt!==r.startedAt+FARM_SEED_DRY_MINUTES||!Number.isSafeInteger(r.eventId)||r.eventId<1)return null;
 const e=w.events?.find(e=>e.id===r.eventId);
 if(e&&(e.eventType!=="farmSeedDrying"||e.at!==r.startedAt||e.itemId!==r.item||e.readyAt!==r.readyAt))return null;
 return {item:r.item,startedAt:r.startedAt,readyAt:r.readyAt,eventId:r.eventId,ready:w.minute>=r.readyAt,remaining:Math.max(0,r.readyAt-w.minute)};
}
function farmSeedView(w){
 const stock=farmSeedStock(w),active=farmSeedDrying(w),path=w.player?mapLegalRadiusRoute(w.player,MAP_CONFIG.places.orchard,3):null,near=path?.length===0;
 return {stock,active,path,near,cap:FARM_SEED_CAP,entries:Object.keys(CROPS).map(id=>({id,count:stock[id],held:collectionCount(w.player?.inventory?.[id]),unlocked:cropUnlocked(w,id),canStart:!active&&near&&cropUnlocked(w,id)&&stock[id]<FARM_SEED_CAP&&collectionCount(w.player?.inventory?.[id])>0})),canCollect:!!(active?.ready&&near&&stock[active.item]<FARM_SEED_CAP&&cropUnlocked(w,active.item))};
}
// Forecast the first *complete* half-hour of rain while a crop still had
// an unused watering window. This derives from the authoritative game clock
// and calendar and needs no background writes to offline players' saves.
function farmRainForecast(plantedAt,id){
 const spec=Object.hasOwn(CROPS,id)?CROPS[id]:null;
 if(!spec||!Number.isSafeInteger(plantedAt)||plantedAt<0||plantedAt%30!==0||plantedAt>Number.MAX_SAFE_INTEGER-spec.growMinutes)return null;
 const normal=plantedAt+spec.growMinutes;
 for(let start=plantedAt;normal-start>30;start+=30){const end=start+30;if(climateAt(start).weather==="rain"&&climateAt(end-1).weather==="rain")return {at:end,readyAt:normal-30};}
 return null;
}
function cropView(w,plot="first"){
 const planted=farmPlotUnlocked(w,plot)?w?.player?.[FARM_PLOTS[plot].key]:null;
 if(!planted||!Object.hasOwn(CROPS,planted.kind)||!Number.isSafeInteger(planted.readyAt)||!Number.isSafeInteger(planted.plantedAt))return {stage:"empty",remaining:0,progress:0};
 const spec=CROPS[planted.kind];
 const watered=Number.isSafeInteger(planted.wateredAt)&&planted.wateredAt>=planted.plantedAt&&planted.wateredAt<=w.minute&&planted.wateredAt<planted.readyAt&&planted.readyAt===planted.plantedAt+spec.growMinutes-30;
 const rainEnabled=planted.rainWater===true,forecast=rainEnabled&&planted.wateredAt===undefined&&planted.readyAt===planted.plantedAt+spec.growMinutes?farmRainForecast(planted.plantedAt,planted.kind):null;
 const rainWatered=!!forecast&&w.minute>=forecast.at,readyAt=rainWatered?forecast.readyAt:planted.readyAt,remaining=Math.max(0,readyAt-w.minute);
 const canWater=planted.wateredAt===undefined&&!rainWatered&&planted.readyAt===planted.plantedAt+spec.growMinutes&&remaining>30;
 return {kind:planted.kind,stage:remaining?"growing":"ready",remaining,progress:Math.max(0,Math.min(100,Math.round((w.minute-planted.plantedAt)/(watered||rainWatered?spec.growMinutes-30:spec.growMinutes)*100))),readyAt,watered,canWater,...(rainEnabled?{rainEnabled,rainWatered,rainAt:rainWatered?forecast.at:null,rainForecast:!rainWatered?forecast:null}:{})};
}

// Read-only status for the owner's current planted plots. Guidance is always
// to a legal interaction cell; the original authoritative farm actions persist.
function farmMapStatus(w){
 if(!w?.player)return [];
 return Object.entries(FARM_PLOTS).flatMap(([plot,p])=>{
  const crop=cropView(w,plot);if(crop.stage==="empty")return [];
  const item=ITEMS[crop.kind],spec=CROPS[crop.kind],path=mapLegalRadiusRoute(w.player,p,3),near=path?.length===0,held=w.player.inventory?.[crop.kind]||0,full=held+spec.yield>item.max;
  return [{plot,name:p.name,...crop,item:crop.kind,itemName:item.name,icon:item.icon,yield:spec.yield,held,limit:item.max,full,path,steps:path?.length??null,near,canHarvest:crop.stage==="ready"&&near&&!full,canWater:crop.canWater&&near,waterAvailable:crop.canWater,study:farmStudyCropStatus(w,plot,crop)}];
 }).sort((a,b)=>(a.stage==="ready"?0:1)-(b.stage==="ready"?0:1)||a.remaining-b.remaining||a.plot.localeCompare(b.plot));
}
// First verified, watered harvest of each species, retained in the personal save.
const FARM_STUDY_REQUIRED=Object.freeze(["sunroot","starberry"]);
function farmStudyRecords(w){
 const p=w?.player||{};return Object.keys(CROPS).flatMap(id=>{const r=p.farmStudy?.[id];return r?.itemId===id&&Object.hasOwn(FARM_PLOTS,r.plotId)&&Number.isSafeInteger(r.harvestEventId)&&Number.isSafeInteger(r.plantEventId)&&Number.isSafeInteger(r.waterEventId)&&r.plantEventId<r.waterEventId&&r.waterEventId<r.harvestEventId&&Number.isSafeInteger(r.plantedAt)&&Number.isSafeInteger(r.wateredAt)&&Number.isSafeInteger(r.harvestedAt)&&r.plantedAt<=r.wateredAt&&r.wateredAt<r.plantedAt+CROPS[id].growMinutes-30&&r.harvestedAt>=r.plantedAt+CROPS[id].growMinutes-30&&r.harvestedAt<=w.minute?[r]:[]});
}
function farmStudyView(w,withRoutes=true){
 const p=w.player||{},records=farmStudyRecords(w);
 const count=FARM_STUDY_REQUIRED.filter(id=>records.some(r=>r.itemId===id)).length,qing=w.npcs?.find(n=>n.id==="qing"),certificate=p.farmStudyCertificate;
 const done=count===2&&Number.isSafeInteger(certificate?.eventId)&&certificate.eventId>0&&certificate.at<=w.minute&&FARM_STUDY_REQUIRED.every(id=>certificate.evidenceIds?.includes(records.find(r=>r.itemId===id).harvestEventId));
 const path=withRoutes&&qing&&mapPassable(p.x,p.y)?mapLegalRadiusRoute(p,qing,3):null;
 return {records,count,done,certificate:done?certificate:null,path,canReview:!done&&count===2&&path?.length===0};
}

// Explain only missing compulsory study evidence for an actual personal crop.
// No action, clock, inventory or prerequisite is changed by the projection.
function farmStudyCropStatus(w,plot="first",crop=cropView(w,plot)){
 if(!w?.player||!farmPlotUnlocked(w,plot)||!FARM_STUDY_REQUIRED.includes(crop.kind)||farmStudyRecords(w).some(r=>r.itemId===crop.kind))return null;
 const planted=w.player[FARM_PLOTS[plot].key],plant=planted.plantEventId,water=planted.waterEventId;
 const validPlant=Number.isSafeInteger(plant)&&plant>0&&(!Number.isSafeInteger(w.seq)||plant<=w.seq);
 const validWater=Number.isSafeInteger(water)&&water>plant&&(!Number.isSafeInteger(w.seq)||water<=w.seq);
 if(!validPlant||crop.watered&&!validWater)return {state:"legacy",text:"缺少有效播种或浇水凭证；仍可正常收获，本轮不计实习。"};
 if(crop.watered&&validWater)return {state:"watered",text:"实习浇水凭证已齐：成熟后实际收获可计入实习。"};
 if(crop.rainWatered)return {state:"rain",text:"实际雨水已自然浇灌；正常收获，但本轮不计亲手浇水实习。"};
 if(crop.canWater)return crop.remaining<=60?{state:"urgent",text:"实习需浇水：请在下一生活节拍前浇水。"}:{state:"pending",text:"实习需浇水：请在剩余生长时间超过30游戏分钟时浇水。"};
 return {state:"missed",text:crop.remaining<=30?"已错过实习浇水窗口；仍可正常收获，本轮不计实习。":"本轮无有效实习浇水凭证；仍可正常收获，不计实习。"};
}
// Recipes are immutable metadata; crafting and gifting are authorized by the engine.
const RECIPES=Object.freeze({
 starberryTart:Object.freeze({name:"星莓挞",place:"bakery",station:"面包房",label:"烘焙制作",verb:"烘焙",story:"收获星莓，再购买蜜果面包，制作成更特别的礼物。制作仅消耗原料，不另收星币。",inputs:Object.freeze({starberry:1,honeyBread:1}),output:"starberryTart",quantity:1}),
 starberryTea:Object.freeze({name:"星莓茶",place:"tea",station:"林间茶亭",label:"清泉冲泡",verb:"冲泡",story:"带一颗成熟星莓到南部林间茶亭，使用常驻茶具和免费的清泉水冲泡。无需等居民值班，不另收星币。",inputs:Object.freeze({starberry:1}),output:"starberryTea",quantity:1}),
 pineMintTea:Object.freeze({name:"松泉清茶",place:"tea",station:"林间茶亭",label:"东境风味",verb:"冲泡",story:"春夏晴天或多云的白天，在松语泉旁采集一份松泉薄荷；带一颗星莓，在林间茶亭用常驻茶具冲泡。白曦与汐舟尤其喜爱，已采原料不受季节限制。",inputs:Object.freeze({pineMint:1,starberry:1}),output:"pineMintTea",quantity:1}),
 riverSoup:Object.freeze({name:"暖湾鱼汤",place:"cafe",station:"云朵咖啡馆",label:"暖汤料理",verb:"熬制",story:"钓一条星池银鱼、收获一根日光萝卜，到咖啡馆使用常驻料理台熬汤。仅消耗原料，可分享给饥饿居民恢复65饱腹。",inputs:Object.freeze({silverfish:1,sunroot:1}),output:"riverSoup",quantity:1}),
 mushroomSoup:Object.freeze({name:"雨露菇汤",place:"cafe",station:"云朵咖啡馆",label:"雨日暖汤",verb:"熬制",story:"春秋雨天白天到银杏公园南侧采集雨露菇，再收获一根日光萝卜，在咖啡馆熬汤。仅消耗原料，给饥饿居民分享可恢复55饱腹。",inputs:Object.freeze({rainMushroom:1,sunroot:1}),output:"mushroomSoup",quantity:1}),
 herbFishStew:Object.freeze({name:"月湾香草鱼煲",place:"cafe",station:"云朵咖啡馆",label:"东境水岸料理",verb:"熬制",story:"在月湾码头钓一条鲈鱼，再到松语泉采集一份松泉薄荷。携带原料到咖啡馆或已布置暖炉的小屋熬煲；收集后的原料不受天气和季节限制。实际分享给饥饿居民最多恢复75饱腹。",inputs:Object.freeze({moonbass:1,pineMint:1}),output:"herbFishStew",quantity:1}),
 nightEelStew:Object.freeze({name:"星夜鳗暖煲",place:"cafe",station:"云朵咖啡馆",label:"星夜水岸料理",verb:"熬制",story:"夜晚19:00–次日06:00前，在月湾码头选择星夜鳗，等90游戏分钟收竿；再收获一根日光萝卜，在咖啡馆或小屋暖炉熬煲。原料可储存，白天也能制作。实际分享给饥饿居民最多恢复85饱腹，亦可存入爱心餐架等待自主取用。",inputs:Object.freeze({stareel:1,sunroot:1}),output:"nightEelStew",quantity:1}),
 rainFishSoup:Object.freeze({name:"雨湾鲜鱼汤",place:"cafe",station:"云朵咖啡馆",label:"雨天寻味",verb:"熬制",story:"春秋雨天白天，在星海池塘钓雨纹鲤、到银杏公园南侧采雨露菇。也可分日收集，在咖啡馆或已布置暖炉的小屋熬制。实际分享给饥饿居民最多恢复80饱腹，或放入爱心餐架等待居民自主取食。",inputs:Object.freeze({raincarp:1,rainMushroom:1}),output:"rainFishSoup",quantity:1}),
 moonBouquet:Object.freeze({name:"月铃花束",place:"atelier",station:"彩云画室",label:"双花手作",verb:"扎制",story:"收获一朵月光花和一朵风铃花，带到彩云画室使用免费的花艺台。风铃花须完成青禾的林间育种计划才能种植；已有花卉也可使用。无需星币，不能在暖炉料理台制作。绘溪、青禾、夜铃尤其喜爱。",inputs:Object.freeze({moonflower:1,windflower:1}),output:"moonBouquet",quantity:1,home:false})
});
// A rotating, personal market counter order. These fixed prices reward
// processing (+2 over raw sale/purchase values), not imaginary NPC demand.
const MARKET_ORDERS=Object.freeze([
 Object.freeze({item:"starberryTart",price:9}),
 Object.freeze({item:"riverSoup",price:8}),
 Object.freeze({item:"starberryTea",price:6})
]);
function marketOrderSpec(day){return Number.isSafeInteger(day)&&day>=0?MARKET_ORDERS[day%MARKET_ORDERS.length]:null}
function marketOrderHistory(w){
 const out=[],seen=new Set(),ids=new Set(),day=Math.floor(w.minute/1440);
 for(const r of Array.isArray(w.player?.marketOrders)?w.player.marketOrders:[]){
  const spec=marketOrderSpec(r?.day);
  if(!spec||r.day>day||seen.has(r.day)||ids.has(r.eventId)||r.item!==spec.item||r.price!==spec.price||!Number.isSafeInteger(r.at)||r.at>w.minute||Math.floor(r.at/1440)!==r.day||!Number.isSafeInteger(r.eventId)||r.eventId<1)continue;
  seen.add(r.day);ids.add(r.eventId);out.push({day:r.day,item:r.item,price:r.price,at:r.at,eventId:r.eventId});
 }
 return out.sort((a,b)=>b.day-a.day).slice(0,7);
}
function marketOrderView(w){
 const day=Math.floor(w.minute/1440),spec=marketOrderSpec(day),tomorrow=marketOrderSpec(day+1),history=marketOrderHistory(w),receipt=history.find(r=>r.day===day)||null;
 const held=collectionCount(w.player?.inventory?.[spec.item]),near=landmarkNear(w.player,"market");
 return {day,...spec,tomorrow,history,receipt,held,near,eligible:!receipt&&near&&held>0};
}
function recipeStatus(bag,recipe){
 const inventory=bag||{},missing=Object.entries(recipe.inputs).filter(([id,count])=>(inventory[id]||0)<count);
 return {missing,full:(inventory[recipe.output]||0)+recipe.quantity>ITEMS[recipe.output].max};
}
// A read-only ingredient guide is derived from actual personal inventory,
// crop/line receipts and current game conditions. No automatic transactions.
function recipeIngredientGuide(w,key,publicWorld=false){
 const recipe=Object.hasOwn(RECIPES,key)?RECIPES[key]:null;return recipe?itemAcquisitionGuide(w,recipe.inputs,publicWorld):[];
}
function itemAcquisitionGuide(w,requirements,publicWorld=false){
 if(!w?.player)return [];
 const p=w.player,bag=p.inventory||{},house=houseView(w),line=fishingView(w),basket=publicWorld&&p.publicId?travelerBasketView(w):null,untilMidnight=1440-w.minute%1440;
 return Object.entries(requirements).filter(([id,count])=>(bag[id]||0)<count).map(([id,count])=>{
  const held=collectionCount(bag[id]),missing=count-held,sources=[];
  if(house.chestPlaced&&house.storage[id]>0)sources.push({kind:"chest",target:"cottage",label:"小屋储藏箱",status:"箱内 "+house.storage[id]+" 份 · 取出后才能制作",travel:true,canSupplyToday:house.storage[id]>=missing});
  const shared=basket?.entries.find(e=>e.id===id);
  if(shared?.count>0)sources.push({kind:"basket",target:"plaza",label:"广场互助篮",status:"共享库存 "+shared.count+"/"+shared.cap+" · "+(basket.take?"今日已领取1份":held>=ITEMS[id].max?"背包已满":"可选作今日唯一领取的1份，无需重新采集"),travel:!basket.take&&held<ITEMS[id].max});
  if(id==="honeyBread"){
   const price=ITEMS[id].price; sources.push({kind:"shop",target:"bakery",label:"蜜芽面包房",status:price+" 星币/份 · "+(p.coins>=price?"可购买":"星币不足"),travel:p.coins>=price,canSupplyToday:p.coins>=price*missing});
  }else if(Object.hasOwn(CROPS,id)){
   const plots=Object.keys(FARM_PLOTS).filter(k=>farmPlotUnlocked(w,k)).map(k=>({key:k,view:cropView(w,k)}));
   const same=plots.filter(r=>r.view.kind===id).sort((a,b)=>a.view.remaining-b.view.remaining),plot=same[0]||plots.find(r=>r.view.stage==="empty")||plots[0];
   const c=plot.view,spec=CROPS[id],name=FARM_PLOTS[plot.key].name;
   const status=c.kind===id?(c.stage==="ready"?"已成熟 · 可收获 "+spec.yield+" 份":"正在生长 · 还需 "+c.remaining+" 游戏分钟"):(c.stage==="empty"?"空地 · 种子 "+spec.seedCost+" 星币 · "+spec.growMinutes+" 分钟成熟"+(p.coins<spec.seedCost?" · 星币不足":""):"田里已有 "+ITEMS[c.kind].name+" · 先收获后再播种");
   const unlocked=cropUnlocked(w,id);
   sources.push({kind:"farm",target:plot.key,label:"晨露果园 · "+name,status:unlocked?status:"尚未解锁 · 先完成青禾的林间育种计划",travel:unlocked&&(c.kind===id||c.stage!=="empty"||p.coins>=spec.seedCost),canSupplyToday:unlocked&&spec.yield>=missing&&(c.kind===id?c.remaining<untilMidnight:c.stage==="empty"&&p.coins>=spec.seedCost&&spec.growMinutes<untilMidnight)});
  }else if(Object.hasOwn(FISH_SPECIES,id)){
   const spec=FISH_SPECIES[id],active=line.stage!=="idle",same=line.item===id,spot=active?line.spot:spec.spot;
   const status=active?(same?(line.stage==="ready"?"已咬钩 · 返回原钓点收竿":"已有鱼线 · 还需 "+line.remaining+" 游戏分钟"):"已有"+ITEMS[line.item].name+"鱼线 · 先收竿或取消"):(fishAvailableAt(id,w.minute,spot)?"当前可抛竿 · 等待 "+spec.minutes+" 游戏分钟":spec.hint+" · 当前条件不满足");
   sources.push({kind:"fish",target:spot,label:FISHING[spot].name,status,travel:active||fishAvailableAt(id,w.minute,spot),canSupplyToday:missing===1&&(active?same&&line.remaining<untilMidnight:fishAvailableAt(id,w.minute,spot)&&spec.minutes<untilMidnight)});
  }else{
   const g=gatherView(w).find(a=>a.item===id);
   if(g)sources.push({kind:"gather",target:g.id,label:MAP_CONFIG.places[g.place].name+" · 采集点",status:g.record?"今日已采集 · 等待下次开放日":!g.available?g.reason:"当前可采集 · 每日最多1份",travel:g.available&&!g.record&&!g.full,canSupplyToday:missing===1&&g.available&&!g.record&&!g.full});
  }
  return {id,held,missing,sources};
 });
}
// Basket entries are alternative uses of one shared daily claim, not
// independent entitlements. Recommendations are estimates, never reservations.
function recipeBasketPlan(w,key,publicWorld=false,guide=recipeIngredientGuide(w,key,publicWorld)){
 if(!publicWorld||!w?.player?.publicId)return null;
 const stocked=guide.filter(r=>r.sources.some(s=>s.kind==="basket"));
 if(!stocked.length)return null;
 const v=travelerBasketView(w),remaining=v.take?0:1;
 const options=stocked.filter(r=>r.sources.some(s=>s.kind==="basket"&&s.travel)).map(r=>r.id);
 const alternatives=r=>r.sources.some(s=>s.kind!=="basket"&&s.canSupplyToday);
 const unmet=guide.filter(r=>!alternatives(r)).map(r=>r.id);
 const difficult=options.filter(id=>unmet.includes(id));
 const recommended=remaining&&options.length>1&&difficult.length===1?difficult[0]:null;
 return {remaining,options,stocked:stocked.map(r=>r.id),recommended,unmet,needLater:options.length>1&&difficult.length>1};
}
function giftPoints(resident,itemId){
 if(!Object.hasOwn(ITEMS,itemId))return 0;const item=ITEMS[itemId];
 return item.gift?(item.favorites?.includes(resident.id)?item.favoriteGift:item.gift):0;
}

// Fishing is an individual saved activity, using the authoritative town clock.
const FISHING=Object.freeze({
 pond:Object.freeze({x:12,y:17,name:"星海池塘",item:"silverfish",minutes:30}),
 harbor:Object.freeze({x:17,y:25,name:"月湾码头",item:"moonbass",minutes:60}),
 reedbank:Object.freeze({x:46,y:39,name:"月影芦苇滩",item:"moonbass",minutes:60})
});
// The two ordinary catches never change with the calendar. Special catches
// are selected explicitly and lock to cast-time conditions, not reel-time.
const FISH_SPECIES=Object.freeze({
 silverfish:Object.freeze({spot:"pond",minutes:FISHING.pond.minutes,window:"all",hint:"全天可钓"}),
 moonbass:Object.freeze({spot:"harbor",minutes:FISHING.harbor.minutes,window:"all",hint:"全天可钓"}),
 raincarp:Object.freeze({spot:"pond",minutes:60,window:"rain",hint:"雨天可抛竿"}),
 stareel:Object.freeze({spot:"harbor",minutes:90,window:"night",hint:"19:00–次日06:00前可抛竿"}),
 summerGlow:Object.freeze({spot:"pond",minutes:60,window:"summerGlow",hint:"夏季晴天或多云19:00–22:00前可抛竿"})
});
// The southern bank offers two existing species during high tide. No new
// fish species, item prices, collection milestones or aquarium slots.
function fishSpotSpec(id,spot=FISH_SPECIES[id]?.spot){
 const spec=Object.hasOwn(FISH_SPECIES,id)?FISH_SPECIES[id]:null;
 if(!spec||!Object.hasOwn(FISHING,spot))return null;
 if(spec.spot===spot)return spec;
 if(spot==="reedbank"&&["moonbass","stareel"].includes(id))return {...spec,spot,window:id==="stareel"?"tideNight":"tide",hint:id==="stareel"?"涨潮且夜晚19:00–06:00前可抛竿":"涨潮时可抛竿"};
 return null;
}
function fishAvailableAt(id,minute,spot=FISH_SPECIES[id]?.spot){
 const spec=fishSpotSpec(id,spot);
 if(!spec||!Number.isSafeInteger(minute)||minute<0)return false;
 const condition=spec.window,c=climateAt(minute);
 if(condition==="tide"||condition==="tideNight")return !coastTide(minute).low&&(condition!=="tideNight"||c.night);
 return condition==="all"||condition==="rain"&&c.weather==="rain"||condition==="night"&&c.night||condition==="summerGlow"&&c.season==="summer"&&["clear","cloud"].includes(c.weather)&&minute%1440>=1140&&minute%1440<1320;
}
// Weather is constant per day and all existing fishing rules can only change
// at these calendar/tide boundaries. Merge adjacent open ranges across midnight.
function fishWindowForecast(id,spot,minute){
 const spec=fishSpotSpec(id,spot);
 if(!spec||!Number.isSafeInteger(minute)||minute<0||minute>Number.MAX_SAFE_INTEGER-32*1440)return null;
 if(spec.window==="all")return {always:true,current:null,next:null};
 const day=Math.floor(minute/1440),ranges=[],lastDay=day+30;
 let from=null;
 for(let d=Math.max(0,day-2);d<=lastDay;d++){
  for(const time of [0,360,600,900,1140,1320]){
   const at=d*1440+time,on=fishAvailableAt(id,at,spot);
   if(on&&from===null)from=at;
   else if(!on&&from!==null){ranges.push({from,to:at});from=null}
  }
 }
 const current=ranges.find(r=>r.from<=minute&&minute<r.to)||null,next=ranges.find(r=>r.from>minute)||null;
 return {always:false,current,next};
}
// One actual starberry shortens a long wait by one engine step. It does not
// alter fish species, weather or price; ordinary 30-minute lines need no bait.
function fishWaitMinutes(id,bait){
 const spec=Object.hasOwn(FISH_SPECIES,id)?FISH_SPECIES[id]:null;
 if(!spec)return null;
 if(bait===undefined)return spec.minutes;
 return bait==="starberry"&&spec.minutes>30?spec.minutes-30:null;
}
function fishOfferView(w,spot){
 const held=w?.player?.inventory?.starberry,count=Number.isSafeInteger(held)&&held>=1&&held<=ITEMS.starberry.max?held:0;
 return Object.keys(FISH_SPECIES).flatMap(id=>{const s=fishSpotSpec(id,spot);return s?[{id,...s,available:fishAvailableAt(id,w?.minute,spot),baitMinutes:fishWaitMinutes(id,"starberry"),baitHeld:count}]:[]});
}
function fishingView(w){
 const line=w?.player?.fishing,id=line?.item??FISHING[line?.spot]?.item;
 if(!line||!Object.hasOwn(FISHING,line.spot)||!Object.hasOwn(FISH_SPECIES,id)||!Number.isSafeInteger(line.startedAt)||!Number.isSafeInteger(line.readyAt))return {stage:"idle",remaining:0,progress:0};
 const spec=fishSpotSpec(id,line.spot),duration=fishWaitMinutes(id,line.bait);
 if(!spec||duration===null||line.readyAt!==line.startedAt+duration||!fishAvailableAt(id,line.startedAt,line.spot))return {stage:"idle",remaining:0,progress:0};
 const remaining=Math.max(0,line.readyAt-w.minute);
 return {stage:remaining?"waiting":"ready",spot:line.spot,item:id,remaining,readyAt:line.readyAt,...(line.bait?{bait:line.bait}:{}),progress:Math.max(0,Math.min(100,Math.round((w.minute-line.startedAt)/duration*100)))};
}

// A bounded, private catch journal: only new authoritative casts and reels
// qualify, not inventory from gifts, shared baskets, old saves or NPC fishing.
const FISH_JOURNAL_CAP=12;
function fishJournalHistory(w){
 const seen=new Set(),casts=new Set(),rows=[];
 for(const r of Array.isArray(w?.player?.fishJournal)?w.player.fishJournal:[]){
  if(!r||!fishSpotSpec(r.item,r.spot)||!Number.isSafeInteger(r.castId)||r.castId<=0||!Number.isSafeInteger(r.eventId)||r.eventId<=r.castId||seen.has(r.eventId)||casts.has(r.castId)||!Number.isSafeInteger(r.castAt)||r.castAt<0||!Number.isSafeInteger(r.readyAt)||!Number.isSafeInteger(r.at)||r.at<r.readyAt||r.at>w.minute||!fishAvailableAt(r.item,r.castAt,r.spot)||fishWaitMinutes(r.item,r.bait)===null||r.readyAt!==r.castAt+fishWaitMinutes(r.item,r.bait))continue;
  const cast=w.events?.find(e=>e.id===r.castId),caught=w.events?.find(e=>e.id===r.eventId);
  if(cast&&(cast.eventType!=="fishCast"||cast.placeId!==r.spot||cast.itemId!==r.item||cast.at!==r.castAt||cast.bait!==r.bait)||caught&&(caught.eventType!=="fishCaught"||caught.placeId!==r.spot||caught.itemId!==r.item||caught.at!==r.at||caught.quantity!==1||caught.bait!==r.bait||caught.journalCastId!==r.castId))continue;
  seen.add(r.eventId);casts.add(r.castId);rows.push({spot:r.spot,item:r.item,castId:r.castId,castAt:r.castAt,readyAt:r.readyAt,eventId:r.eventId,at:r.at,...(r.bait?{bait:r.bait}:{})});
 }
 return rows.sort((a,b)=>b.eventId-a.eventId).slice(0,FISH_JOURNAL_CAP);
}
function fishJournalView(w){
 const rows=fishJournalHistory(w);
 return {rows,cap:FISH_JOURNAL_CAP,spots:Object.keys(FISHING).map(spot=>({spot,count:rows.filter(r=>r.spot===spot).length})),species:new Set(rows.map(r=>r.item)).size};
}

// Separate conservation album. First actual release of each species is retained.
function fishReleaseHistory(w){
 const ids=new Set(),casts=new Set(),rows=[];
 for(const r of Array.isArray(w?.player?.fishReleases)?w.player.fishReleases:[]){
  const spot=FISHING[r?.spot];
  if(!r||!fishSpotSpec(r.item,r.spot)||ids.has(r.item)||casts.has(r.castId)||!Number.isSafeInteger(r.castId)||r.castId<=0||!Number.isSafeInteger(r.eventId)||r.eventId<=r.castId||r.eventId>w.seq||!Number.isSafeInteger(r.castAt)||r.castAt<0||!Number.isSafeInteger(r.readyAt)||!Number.isSafeInteger(r.at)||r.at<r.readyAt||r.at>w.minute||!fishAvailableAt(r.item,r.castAt,r.spot)||fishWaitMinutes(r.item,r.bait)===null||r.readyAt!==r.castAt+fishWaitMinutes(r.item,r.bait)||(mapRoute({x:r.castX,y:r.castY},spot)?.length??Infinity)>3||(mapRoute({x:r.x,y:r.y},spot)?.length??Infinity)>3)continue;
  const cast=w.events?.find(e=>e.id===r.castId),release=w.events?.find(e=>e.id===r.eventId);
  if(cast&&(cast.eventType!=="fishCast"||cast.placeId!==r.spot||cast.itemId!==r.item||cast.at!==r.castAt||cast.bait!==r.bait||cast.releaseX!==r.castX||cast.releaseY!==r.castY)||release&&(release.eventType!=="fishReleased"||release.placeId!==r.spot||release.itemId!==r.item||release.at!==r.at||release.bait!==r.bait||release.journalCastId!==r.castId||release.x!==r.x||release.y!==r.y))continue;
  ids.add(r.item);casts.add(r.castId);rows.push({spot:r.spot,item:r.item,castId:r.castId,castAt:r.castAt,readyAt:r.readyAt,eventId:r.eventId,at:r.at,castX:r.castX,castY:r.castY,x:r.x,y:r.y,...(r.bait?{bait:r.bait}:{})});
 }
 return rows.sort((a,b)=>a.eventId-b.eventId).slice(0,Object.keys(FISH_SPECIES).length);
}
function fishReleaseProof(w){
 const f=fishingView(w),line=w?.player?.fishing,spot=FISHING[f.spot],id=line?.journalCastId,origin=line?.releaseCast;
 if(f.stage!=="ready"||!spot||!Number.isSafeInteger(id)||id<=0||id>w.seq||!origin||(mapRoute(origin,spot)?.length??Infinity)>3||(mapRoute(w.player,spot)?.length??Infinity)>3)return false;
 const cast=w.events?.find(e=>e.id===id);
 return (!cast||cast.eventType==="fishCast"&&cast.placeId===f.spot&&cast.itemId===f.item&&cast.at===line.startedAt&&cast.bait===f.bait&&cast.releaseX===origin.x&&cast.releaseY===origin.y)&&!fishJournalHistory(w).some(r=>r.castId===id)&&!fishReleaseHistory(w).some(r=>r.castId===id);
}
function fishReleaseView(w){
 const rows=fishReleaseHistory(w);
 return {rows,entries:Object.keys(FISH_SPECIES).map(item=>({item,record:rows.find(r=>r.item===item)||null})),ready:fishReleaseProof(w),complete:rows.length===Object.keys(FISH_SPECIES).length};
}

// Presence only exposes the spot of an active, locally tended fish line.
 // No caught species, timing, bait, inventory, receipts or private player data.
function visitorFishingSpot(v){
 const spot=Object.hasOwn(FISHING,v?.fishingSpot)?FISHING[v.fishingSpot]:null;
 return spot&&mapPassable(v.x,v.y)&&Math.abs(v.x-spot.x)+Math.abs(v.y-spot.y)<=3&&(mapRoute(v,spot)?.length??Infinity)<=3?v.fishingSpot:null;
}
function publicFishingPose(p){
 if(!Number.isSafeInteger(p?.worldMinute)||p.worldMinute<0||!Number.isSafeInteger(p.fishStartedAt)||p.fishStartedAt<0||p.fishStartedAt>p.worldMinute)return null;
 const line={spot:p.fishSpot,item:p.fishItem??undefined,startedAt:p.fishStartedAt,readyAt:p.fishReadyAt,...(p.fishBait==null?{}:{bait:p.fishBait})};
 const f=fishingView({player:{fishing:line},minute:p.worldMinute});
 return f.stage!=="idle"?visitorFishingSpot({x:p.x,y:p.y,fishingSpot:f.spot}):null;
}
function ownFishingPose(w){
 const f=fishingView(w);return f.stage!=="idle"?visitorFishingSpot({...w.player,fishingSpot:f.spot}):null;
}

// Map/HUD is a private projection of the authoritative cast, never a new catch.
function fishingMapStatus(w){
 const f=fishingView(w);if(f.stage==="idle")return null;
 const spot=FISHING[f.spot],item=ITEMS[f.item],path=mapLegalRadiusRoute(w.player,spot,3),full=(w.player.inventory?.[f.item]||0)>=item.max;
 const ready=f.stage==="ready",near=path?.length===0;
 return {...f,x:spot.x,y:spot.y,placeName:spot.name,itemName:item.name,full,near,steps:path?.length??null,
  label:ready?"🎣 已咬钩 · "+item.name:"🎣 "+item.name+" · 余"+f.remaining+"分",
  canReel:ready&&near&&!full};
}

// A personal fishing challenge tracks actual catches, not inventory.
const FISH_TOUR=Object.freeze({reward:10,affinity:5,spots:Object.freeze(["pond","harbor","reedbank"])});
function fishTourView(w){
 const p=w.player,raw=p?.fishTour,validId=id=>Number.isSafeInteger(id)&&id>0;
 const accepted=validId(raw?.acceptedEventId)&&Number.isSafeInteger(raw.acceptedAt)&&raw.acceptedAt>=0&&raw.acceptedAt<=w.minute;
 const acceptedEvent=accepted?w.events?.find(e=>e.id===raw.acceptedEventId):null;
 const start=accepted&&(!acceptedEvent||acceptedEvent.eventType==="fishTourAccepted"&&acceptedEvent.npcId==="xi"&&acceptedEvent.at===raw.acceptedAt);
 const records=[],seen=new Set(),ids=new Set();
 if(start)for(const r of Array.isArray(raw.records)?raw.records:[]){
  const spec=FISHING[r?.spot];if(!FISH_TOUR.spots.includes(r?.spot)||r.item!==spec?.item||seen.has(r.spot)||!validId(r.castId)||r.castId<=raw.acceptedEventId||!validId(r.eventId)||r.eventId<=r.castId||ids.has(r.eventId)||ids.has(r.castId)||!Number.isSafeInteger(r.castAt)||r.castAt<raw.acceptedAt||!Number.isSafeInteger(r.at)||r.at>w.minute||!fishAvailableAt(r.item,r.castAt,r.spot)||fishWaitMinutes(r.item,r.bait)===null||r.readyAt!==r.castAt+fishWaitMinutes(r.item,r.bait)||r.at<r.readyAt||records.length&&(r.castId<=records.at(-1).eventId||r.castAt<records.at(-1).at))continue;
  const legal=(x,y)=>(mapRoute({x,y},spec)?.length??Infinity)<=3;
  if(!legal(r.castX,r.castY)||!legal(r.x,r.y))continue;
  const cast=w.events?.find(e=>e.id===r.castId),e=w.events?.find(e=>e.id===r.eventId);
  if(cast&&(cast.eventType!=="fishCast"||cast.placeId!==r.spot||cast.itemId!==r.item||cast.at!==r.castAt||cast.tourAcceptedId!==raw.acceptedEventId)||e&&(e.eventType!=="fishCaught"||e.placeId!==r.spot||e.itemId!==r.item||e.at!==r.at||e.tourCastId!==r.castId||e.tourAcceptedId!==raw.acceptedEventId))continue;
  seen.add(r.spot);ids.add(r.castId);ids.add(r.eventId);records.push({spot:r.spot,item:r.item,castId:r.castId,castAt:r.castAt,readyAt:r.readyAt,eventId:r.eventId,at:r.at,castX:r.castX,castY:r.castY,x:r.x,y:r.y,...(r.bait?{bait:r.bait}:{})});
 }
 const c=raw?.complete,evidence=records.map(r=>r.eventId),completedEvent=c?w.events?.find(e=>e.id===c.eventId):null,complete=start&&records.length===3&&(!completedEvent||completedEvent.eventType==="fishTourCompleted"&&completedEvent.npcId==="xi"&&completedEvent.at===c.at&&completedEvent.reward===FISH_TOUR.reward&&completedEvent.evidenceIds?.length===3&&evidence.every((id,i)=>id===completedEvent.evidenceIds[i]))&&validId(c?.eventId)&&c.eventId>Math.max(...evidence)&&Number.isSafeInteger(c.at)&&c.at>=Math.max(...records.map(r=>r.at))&&c.at<=w.minute&&c.reward===FISH_TOUR.reward&&Number.isInteger(c.gain)&&c.gain>=0&&c.gain<=FISH_TOUR.affinity&&c.evidenceIds?.length===3&&evidence.every((id,i)=>c.evidenceIds[i]===id)?{eventId:c.eventId,at:c.at,reward:c.reward,gain:c.gain,evidenceIds:evidence}:null;
 const status=complete?"complete":!start?"available":records.length===3?"ready":"active",contact=tideLessonView(w);
 return {status,acceptedAt:start?raw.acceptedAt:null,acceptedEventId:start?raw.acceptedEventId:null,records,complete,count:records.length,total:3,near:contact.near,available:contact.available,approach:contact.approach,reward:FISH_TOUR.reward,affinity:FISH_TOUR.affinity,
  entries:FISH_TOUR.spots.map(spot=>({spot,item:FISHING[spot].item,record:records.find(r=>r.spot===spot)||null,available:fishAvailableAt(FISHING[spot].item,w.minute,spot),distance:mapLegalRadiusRoute(p,FISHING[spot],3)?.length??null})),tide:coastTide(w.minute)};
}
// One actual exhibit per species per world. A personal receipt is counted
// only when it matches that world's immutable exhibit evidence.
function aquariumView(w){
 const records=Array.isArray(w?.aquarium)?w.aquarium:[],personal=Array.isArray(w?.player?.aquariumDonations)?w.player.aquariumDonations:[];
 const entries=Object.keys(FISH_SPECIES).map(id=>{
  const raw=records.find(r=>r?.item===id&&Number.isSafeInteger(r.eventId)&&r.eventId>0&&Number.isSafeInteger(r.at)&&r.at>=0&&r.at<=w.minute);
  const record=raw?{item:id,at:raw.at,eventId:raw.eventId}:null;
  const mine=!!record&&personal.some(r=>r?.item===id&&r.exhibitEventId===record.eventId&&r.at===record.at&&Number.isSafeInteger(r.eventId)&&r.eventId>0);
  return {id,record,mine,held:collectionCount(w?.player?.inventory?.[id])};
 });
 const route=mapRoute(w?.player,MAP_CONFIG.places.harbor);
 return {entries,count:entries.filter(e=>e.record).length,total:entries.length,contributed:entries.filter(e=>e.mine).length,near:route!==null&&route.length<=3};
}

// Actual exhibit witnesses are evidence-backed resident memories, not predictions.
function residentAquariumHistory(w,n){
 const exhibits=Array.isArray(w?.aquarium)?w.aquarium:[],seen=new Set(),out=[];
 for(const m of (n?.memory||[]).slice().reverse()){
  if(m.type!=="aquariumSight"||m.eventId<=0||m.eventId>=1000000000||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot.at!==m.at||!Number.isSafeInteger(m.at)||m.at>w.minute||!Object.hasOwn(FISH_SPECIES,m.itemId)||seen.has(m.itemId))continue;
  const e=exhibits.find(e=>e?.item===m.itemId&&Number.isSafeInteger(e.eventId)&&e.eventId>0&&e.eventId<m.eventId&&m.evidenceIds?.length===1&&m.evidenceIds[0]===e.eventId&&Number.isSafeInteger(e.at)&&e.at>=0&&e.at+30<=m.at);
  if(e){seen.add(m.itemId);out.push({item:m.itemId,at:m.at,eventId:m.eventId,exhibitId:e.eventId})}
 }
 return out;
}

// Small public exchange basket: only actual held goods, no generated stock or
// participant IDs. Daily action history lives in the individual player save.
const BASKET_SEASONAL_INGREDIENTS=Object.freeze(["pineMint","rainMushroom"]);
// Small collectible gifts; quest-bound goods, currency and furniture are never transferable.
// Fixed original in-game notes, never arbitrary text or external messages.
const PARCEL_THANKS=Object.freeze({warm:"谢谢你的心意，愿你今天也暖暖的！",journey:"收到旅途小礼，祝你在小镇旅途愉快！",neighbors:"很高兴与你成为星灯小镇的邻居！"});
const PARCEL_ITEMS=Object.freeze(["honeyBread","starberry","sunroot","moonflower","starberryTart","starberryTea","pineMintTea","windflower","silverfish","moonbass","tideShell"]);
const TRAVELER_BASKET=Object.freeze({x:14,y:10,cap:2,items:Object.freeze(["starberry","sunroot","honeyBread",...BASKET_SEASONAL_INGREDIENTS,...Object.keys(FISH_SPECIES)])});
function travelerBasketStock(w){
 return Object.fromEntries(TRAVELER_BASKET.items.map(id=>[id,Math.min(TRAVELER_BASKET.cap,collectionCount(w?.travelerBasket?.[id]))]));
}
function travelerBasketView(w){
 const day=Math.floor((w?.minute||0)/1440),raw=w?.player?.basketActivity,stock=travelerBasketStock(w),p=w?.player;
 const valid=r=>r&&TRAVELER_BASKET.items.includes(r.item)&&Number.isSafeInteger(r.at)&&Math.floor(r.at/1440)===day&&r.at<=w.minute&&Number.isSafeInteger(r.eventId)&&r.eventId>0;
 const deposit=raw?.day===day&&valid(raw.deposit)?raw.deposit:null,take=raw?.day===day&&valid(raw.take)?raw.take:null;
 const near=!!p&&Math.abs(p.x-TRAVELER_BASKET.x)+Math.abs(p.y-TRAVELER_BASKET.y)<=3&&(mapRoute(p,TRAVELER_BASKET)?.length??Infinity)<=3;
 const entries=TRAVELER_BASKET.items.map(id=>{const held=collectionCount(p?.inventory?.[id]),count=stock[id];return {id,held,count,cap:TRAVELER_BASKET.cap,canDeposit:near&&!deposit&&held>0&&count<TRAVELER_BASKET.cap,canTake:near&&!take&&count>0&&held<ITEMS[id].max}});
 return {day,near,stock,entries,deposit,take,total:Object.values(stock).reduce((a,b)=>a+b,0),fishTotal:Object.keys(FISH_SPECIES).reduce((sum,id)=>sum+stock[id],0),fishCapacity:Object.keys(FISH_SPECIES).length*TRAVELER_BASKET.cap,ingredientTotal:BASKET_SEASONAL_INGREDIENTS.reduce((sum,id)=>sum+stock[id],0),ingredientCapacity:BASKET_SEASONAL_INGREDIENTS.length*TRAVELER_BASKET.cap,capacity:TRAVELER_BASKET.items.length*TRAVELER_BASKET.cap};
}
// Public growing space, distinct from every private farm. Its crop is
// grown from a paid seed by two travelers and harvested into the public basket.
const COMMUNITY_GARDEN=Object.freeze({x:16,y:11,cost:CROPS.starberry.seedCost,minutes:CROPS.starberry.growMinutes,quantity:CROPS.starberry.yield});
// Bounded, anonymous completed garden cycles. The current completed record
// also recovers one legacy harvest; no historic cycles are invented.
function communityGardenHarvestHistory(shared){
 const out=[],seen=new Set(),usedEvents=new Set(),validId=id=>Number.isSafeInteger(id)&&id>0&&id<1000000000,validTime=t=>Number.isSafeInteger(t)&&t>=0&&t<=shared.minute;
 const rows=[shared.communityGardenRecord,...(Array.isArray(shared.communityGardenHarvests)?shared.communityGardenHarvests:[])];
 for(const r of rows){
  if(!r||!validId(r.plantEventId)||!validId(r.waterEventId)||!validId(r.harvestEventId)||!(r.plantEventId<r.waterEventId&&r.waterEventId<r.harvestEventId)||
    !validTime(r.plantedAt)||!validTime(r.wateredAt)||!validTime(r.harvestedAt)||r.wateredAt<r.plantedAt||r.harvestedAt<r.wateredAt+COMMUNITY_GARDEN.minutes||
    r.cancelEventId||seen.has(r.plantEventId)||[r.plantEventId,r.waterEventId,r.harvestEventId].some(id=>usedEvents.has(id)))continue;
  seen.add(r.plantEventId);[r.plantEventId,r.waterEventId,r.harvestEventId].forEach(id=>usedEvents.add(id));out.push({plantEventId:r.plantEventId,plantedAt:r.plantedAt,waterEventId:r.waterEventId,wateredAt:r.wateredAt,harvestEventId:r.harvestEventId,harvestedAt:r.harvestedAt});
 }
 return out.sort((a,b)=>b.harvestedAt-a.harvestedAt||b.harvestEventId-a.harvestEventId).slice(0,7);
}
function gardenPrivateReceipts(p,minute){
 const out=[],seen=new Set();
 for(const r of [p?.gardenReceipt,...(Array.isArray(p?.gardenReceipts)?p.gardenReceipts:[])]){
  if(!r||!["plant","water","harvest","cancel"].includes(r.operation)||!Number.isSafeInteger(r.eventId)||r.eventId<1000000000||
    !Number.isSafeInteger(r.worldEventId)||r.worldEventId<1||r.worldEventId>=1000000000||!Number.isSafeInteger(r.at)||r.at<0||r.at>minute||seen.has(r.eventId))continue;
  seen.add(r.eventId);out.push({operation:r.operation,eventId:r.eventId,at:r.at,worldEventId:r.worldEventId});
 }
 return out.sort((a,b)=>b.at-a.at||b.eventId-a.eventId).slice(0,28);
}
function communityGardenHarvestAlbum(shared,p){
 const receipts=gardenPrivateReceipts(p,shared.minute);
 return communityGardenHarvestHistory(shared).map(r=>({...r,quantity:COMMUNITY_GARDEN.quantity,
  myRoles:[["plant",r.plantEventId,r.plantedAt],["water",r.waterEventId,r.wateredAt],["harvest",r.harvestEventId,r.harvestedAt]]
    .flatMap(([operation,id,at])=>{const receipt=receipts.find(a=>a.operation===operation&&a.worldEventId===id&&a.at===at);return receipt?[{operation,eventId:receipt.eventId}]:[]})}));
}

function communityGardenView(shared,p){
 const day=Math.floor(shared.minute/1440),r=shared.communityGardenRecord,stock=travelerBasketStock(shared).starberry;
 const validId=id=>Number.isSafeInteger(id)&&id>0&&id<1000000000;
 const plant=!!r&&typeof r.planterId==="string"&&validId(r.plantEventId)&&Number.isSafeInteger(r.plantedAt)&&r.plantedAt>=0&&r.plantedAt<=shared.minute;
 const water=plant&&validId(r.waterEventId)&&r.waterEventId>r.plantEventId&&Number.isSafeInteger(r.wateredAt)&&r.wateredAt>=r.plantedAt&&r.wateredAt<=shared.minute;
 const cancel=plant&&!water&&validId(r.cancelEventId)&&r.cancelEventId>r.plantEventId&&Number.isSafeInteger(r.cancelledAt)&&r.cancelledAt>=r.plantedAt&&r.cancelledAt<=shared.minute;
 const readyAt=water?r.wateredAt+COMMUNITY_GARDEN.minutes:null;
 const harvested=water&&validId(r.harvestEventId)&&r.harvestEventId>r.waterEventId&&Number.isSafeInteger(r.harvestedAt)&&r.harvestedAt>=readyAt&&r.harvestedAt<=shared.minute;
 const stage=!plant||cancel||harvested?"empty":!water?"waiting":shared.minute<readyAt?"growing":"ready";
 const plantedToday=plant&&Math.floor(r.plantedAt/1440)===day,mine=plant&&r.planterId===p?.publicId;
 const near=!!p&&Math.abs(p.x-COMMUNITY_GARDEN.x)+Math.abs(p.y-COMMUNITY_GARDEN.y)<=3&&(mapRoute(p,COMMUNITY_GARDEN)?.length??Infinity)<=3;
 const eligible=near&&!!p.publicId;
 return {day,stage,mine,near,plantedToday,stock,readyAt,remaining:stage==="growing"?readyAt-shared.minute:0,harvestAlbum:communityGardenHarvestAlbum(shared,p),
  ...(plant?{plantEventId:r.plantEventId}:{}),...(water?{waterEventId:r.waterEventId}:{}),...(cancel?{cancelEventId:r.cancelEventId}:{}),...(harvested?{harvestEventId:r.harvestEventId}:{}),
  canPlant:eligible&&stage==="empty"&&!plantedToday&&Number.isSafeInteger(p.coins)&&p.coins>=COMMUNITY_GARDEN.cost,
  canWater:eligible&&stage==="waiting"&&!mine,canCancel:eligible&&stage==="waiting"&&mine&&Number.isSafeInteger(p.coins)&&p.coins<=Number.MAX_SAFE_INTEGER-COMMUNITY_GARDEN.cost,
  canHarvest:eligible&&stage==="ready"&&stock+COMMUNITY_GARDEN.quantity<=TRAVELER_BASKET.cap};
}
const GARDEN_SIGHT_LABELS=Object.freeze({waiting:"已播种、尚待浇水的星莓花圃",growing:"正在生长的公共星莓",ready:"已经成熟的公共星莓",harvested:"公共星莓实际采收进互助篮"});
function gardenSightDistance(point){
 if(!point||!mapPassable(point.x,point.y)||Math.abs(point.x-COMMUNITY_GARDEN.x)+Math.abs(point.y-COMMUNITY_GARDEN.y)>3)return null;
 const path=mapRoute(point,COMMUNITY_GARDEN);return path&&path.length<=3?path.length:null;
}
function gardenSightWeather(minute){const c=climateAt(minute);return !c.night&&["clear","cloud"].includes(c.weather)}
function residentGardenHistory(n){
 const seen=new Set(),out=[];
 for(const m of (Array.isArray(n?.memory)?n.memory:[]).slice().reverse()){
  if(!m||m.type!=="gardenSight"||!Object.hasOwn(GARDEN_SIGHT_LABELS,m.phase)||m.placeId!=="plaza"||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot?.at!==m.at||!Number.isSafeInteger(m.eventId)||m.eventId<=0||m.eventId>=1000000000||!Number.isSafeInteger(m.at)||m.at<0||!gardenSightWeather(m.at)||!Number.isSafeInteger(m.plantEventId)||m.plantEventId<=0||m.plantEventId>=m.eventId||!Number.isInteger(m.traceStep)||m.traceStep<0||m.traceStep>5||gardenSightDistance({x:m.observedX,y:m.observedY})===null)continue;
  const ids=m.evidenceIds,needed=m.phase==="waiting"?1:m.phase==="harvested"?3:2,key=m.plantEventId+"|"+m.phase;
  if(seen.has(key)||!Array.isArray(ids)||ids.length!==needed||ids[0]!==m.plantEventId||ids.some((id,i)=>!Number.isSafeInteger(id)||id<=0||id>=m.eventId||i&&id<=ids[i-1]))continue;
  seen.add(key);out.push(m);
 }
 return out.sort((a,b)=>b.at-a.at||b.eventId-a.eventId).slice(0,6);
}
// Collection history is a conservative lower bound, not invented lifetime stats.
// Legacy held items prove discovery; consumed or sold historic items are unknown.
const COLLECTION=Object.freeze([
 Object.freeze({id:"starberry",group:"农作物",hint:"在晨露果园播种并收获星莓。",tab:"farm",action:"前往农田"}),
 Object.freeze({id:"sunroot",group:"农作物",hint:"在晨露果园播种日光萝卜，60 游戏分钟成熟。",tab:"farm",action:"前往农田"}),
 Object.freeze({id:"moonflower",group:"农作物",hint:"在晨露果园播种月光花，180 游戏分钟成熟。",tab:"farm",action:"前往农田"}),
 Object.freeze({id:"silverfish",group:"鱼类",hint:"在星海池塘抛竿，等待 30 游戏分钟。",tab:"fish",action:"打开钓鱼"}),
 Object.freeze({id:"moonbass",group:"鱼类",hint:"在月湾码头抛竿，等待 60 游戏分钟。",tab:"fish",action:"打开钓鱼"}),
 Object.freeze({id:"raincarp",group:"鱼类",hint:"雨天到星海池塘选择雨纹鲤，等待 60 游戏分钟。",tab:"fish",action:"打开钓鱼"}),
 Object.freeze({id:"stareel",group:"鱼类",hint:"夜间到月湾码头选择星夜鳗，等待 90 游戏分钟。",tab:"fish",action:"打开钓鱼"}),
 Object.freeze({id:"summerGlow",group:"鱼类",hint:"夏季晴天或多云19:00–22:00前到星海池塘抛竿，等待60游戏分钟。",tab:"fish",action:"打开钓鱼"}),
 Object.freeze({id:"honeyBread",group:"料理",hint:"在蜜糖面包坊花 3 星币购买。",tab:"bag",action:"打开商店"}),
 Object.freeze({id:"starberryTart",group:"料理",hint:"使用 1 星莓和 1 蜜果面包烘焙。",tab:"bag",action:"打开制作"}),
 Object.freeze({id:"starberryTea",group:"料理",hint:"带 1 星莓到林间茶亭冲泡。",tab:"bag",action:"打开制作"}),
 Object.freeze({id:"riverSoup",group:"料理",hint:"带 1 星池银鱼和 1 日光萝卜到咖啡馆熬制。",tab:"bag",action:"打开制作"}),
 Object.freeze({id:"fallenwood",group:"自然材料",hint:"在银杏公园捡拾自然落枝。",tab:"house",action:"打开采集"}),
 Object.freeze({id:"riverstone",group:"自然材料",hint:"在月湾码头拾取圆石。",tab:"house",action:"打开采集"}),
 Object.freeze({id:"windfiber",group:"自然材料",hint:"到东境风铃林地东南侧采集自然脱落的藤丝。",tab:"house",action:"打开采集"}),
 Object.freeze({id:"windflower",group:"农作物",hint:"完成青禾的林间育种计划后，在个人农田播种。",tab:"farm",action:"前往农田"}),
 Object.freeze({id:"pineMint",group:"自然材料",hint:"春夏晴天或多云的白天，在松语泉东南石径旁采集。",tab:"house",action:"打开采集"}),
 Object.freeze({id:"pineMintTea",group:"料理",hint:"在林间茶亭用一份松泉薄荷和一颗星莓冲泡。",tab:"bag",action:"打开制作"}),
 Object.freeze({id:"rainMushroom",group:"自然材料",hint:"春秋雨天白天，在银杏公园南侧采集。",tab:"house",action:"打开采集"}),
 Object.freeze({id:"mushroomSoup",group:"料理",hint:"在云朵咖啡馆熬制一份雨露菇和一根日光萝卜。",tab:"bag",action:"打开制作"}),
 Object.freeze({id:"tideShell",group:"自然材料",hint:"南境月影芦苇滩退潮时拾取空贝壳，汐舟和绘溪尤其喜爱。",tab:"house",action:"打开采集"}),
 Object.freeze({id:"herbFishStew",group:"料理",hint:"将月湾鲈鱼与松泉薄荷带到咖啡馆熬制香草鱼煲。",tab:"bag",action:"打开制作"}),
 Object.freeze({id:"nightEelStew",group:"料理",hint:"夜钓星夜鳗与日光萝卜在咖啡馆或小屋暖炉熬制。",tab:"bag",action:"打开制作"}),
 Object.freeze({id:"rainFishSoup",group:"料理",hint:"雨纹鲤与雨露菇在咖啡馆或小屋暖炉熬制。",tab:"bag",action:"打开制作"}),
 Object.freeze({id:"moonBouquet",group:"手作礼物",hint:"带月光花与风铃花各一朵到彩云画室扎制。",tab:"bag",action:"打开制作"})
]);
function collectionCount(v){return Number.isSafeInteger(v)&&v>0?v:0}
function collectionHistory(p){
 const known=p?.collection?.acquired||{},bag=p?.inventory||{},acquired={};
 for(const {id} of COLLECTION){const n=Math.max(collectionCount(known[id]),collectionCount(bag[id]));if(n)acquired[id]=n}
 const gifts=Array.isArray(p?.collection?.gifted)?[...new Set(p.collection.gifted.filter(id=>typeof id==="string"&&id.length<=40))].slice(0,13):[];
 return {acquired,gifted:gifts};
}
function collectionView(w){
 const history=collectionHistory(w?.player),n=id=>history.acquired[id]||0;
 const entries=COLLECTION.map(e=>({...e,count:n(e.id),held:collectionCount(w?.player?.inventory?.[e.id])}));
 const discovered=entries.filter(e=>e.count>0).length;
 const badge=(id,title,desc,icon,value,target,tab)=>({id,title,desc,icon,value:Math.min(value,target),target,earned:value>=target,tab});
 const badges=[
  badge("grow","星莓农夫","累计已知获得 6 颗星莓","🌱",n("starberry"),6,"farm"),
  badge("angling","双水域钓手","收集星池银鱼与月湾鲈鱼","🎣",Number(n("silverfish")>0)+Number(n("moonbass")>0),2,"fish"),
  badge("baker","甜点匠人","累计已知制作 3 份星莓挞","🥧",n("starberryTart"),3,"bag"),
  badge("friend","暖心邻居","从本版起赠礼给 3 位不同居民","💝",history.gifted.length,3,"people"),
  badge("errand","热心旅人","完成送书和晨露果篮委托","📜",Number(w?.quest?.status==="complete")+Number(w?.player?.fruitErrand==="complete"),2,"quests"),
  badge("collector","生活收藏家","发现 5 种基础生活物品","🏅",["starberry","silverfish","moonbass","honeyBread","starberryTart"].filter(id=>n(id)>0).length,5,"collection"),
  badge("gardener","丰收园艺师","发现三种基础农作物","🌼",["starberry","sunroot","moonflower"].filter(id=>n(id)>0).length,3,"farm"),
  badge("tea","茶香旅人","累计已知获得 3 份星莓茶","🍵",n("starberryTea"),3,"bag"),
  badge("specialFishing","逐雨追星","收集雨纹鲤与星夜鳗","🌙",Number(n("raincarp")>0)+Number(n("stareel")>0),2,"fish"),
  badge("windArtisan","林间工匠","亲手制作第一件林语风铃","🎐",houseView(w).owned.windChime,1,"house"),
  badge("pineTea","松泉茶香","首次获得松泉清茶","🍵",n("pineMintTea"),1,"bag"),
  badge("rainSoup","雨日暖炉","首次获得雨露菇汤","🍲",n("mushroomSoup"),1,"bag"),
  badge("herbFish","水岸香草厨师","首次获得月湾香草鱼煲","🍲",n("herbFishStew"),1,"bag"),
  badge("nightEelCook","星夜暖厨","首次获得星夜鳗暖煲","🌙",n("nightEelStew"),1,"bag")
 ];
 return {entries,discovered,total:COLLECTION.length,badges,earned:badges.filter(b=>b.earned).length};
}

// Starter journal is a projection of the current authenticated save, never a new
// quest counter, reward or mutation. Existing verified progress counts in any order.
function starterView(w){
 const stamp=explorationHistory(w?.player)[0]||null;
 const status=w?.quest?.status;
 const acquired=collectionHistory(w?.player).acquired;
 const item=COLLECTION.find(e=>acquired[e.id]>0)||null;
 const steps=[
  {id:"stamp",title:"留下第一枚旅行印章",detail:stamp?MAP_CONFIG.places[stamp.id].name+" · 已盖章 #"+stamp.eventId:"靠近星灯广场或任一地标后盖章。",done:!!stamp},
  {id:"accept",title:"认识白曦",detail:"找到白曦，接取星光故事集送书委托。",done:status==="accepted"||status==="complete"},
  {id:"deliver",title:"帮橙璃收到故事集",detail:"跟随任务目标到橙璃当前位置交付，获得20星币。",done:status==="complete"},
  {id:"collect",title:"体验一项小镇生活",detail:item?ITEMS[item.id].name+" · 已发现":"购买面包、收获农作物、钓鱼或制作料理，发现第一件生活物品。",done:!!item}
 ];
 const count=steps.filter(x=>x.done).length;
 return {steps,count,total:steps.length,complete:count===steps.length,next:steps.find(x=>!x.done)||null};
}


// A connected, voluntary life journey. The old quests/commerce remain the
// authority; these five first-event receipts only index real personal actions.
// No XP currency, synthetic rewards, or inferred harvest from purchased goods.
const JOURNEY_PROOF_TYPES=Object.freeze({farmHarvested:"harvest",fishCaught:"catch",farmSold:"sale",fishSold:"sale",marketOrderDelivered:"sale",playerGift:"gift",furniturePlaced:"furnish"});
function journeyEventProof(w,e){
 if(!w?.player||!e||!Object.hasOwn(JOURNEY_PROOF_TYPES,e.eventType)||!Number.isSafeInteger(e.id)||e.id<=0||e.id>w.seq||
  w.player.publicId&&e.id<=1000000000||!Number.isSafeInteger(e.at)||e.at<0||e.at>w.minute)return null;
 const kind=JOURNEY_PROOF_TYPES[e.eventType],itemId=e.itemId;
 if(typeof itemId!=="string")return null;
 if(kind==="harvest"&&(!Object.hasOwn(CROPS,itemId)||!Object.hasOwn(FARM_PLOTS,e.plotId)||e.quantity!==CROPS[itemId].yield))return null;
 if(kind==="catch"&&(!fishSpotSpec(itemId,e.placeId)||e.quantity!==1))return null;
 if(kind==="sale"){
  if(e.placeId!=="market"||e.quantity!==1||!Number.isSafeInteger(e.price)||e.price<=0)return null;
  if(e.eventType==="farmSold"&&(!Object.hasOwn(CROPS,itemId)||e.price!==ITEMS[itemId].sellPrice)||e.eventType==="fishSold"&&(!Object.hasOwn(FISH_SPECIES,itemId)||e.price!==ITEMS[itemId].sellPrice)||e.eventType==="marketOrderDelivered"&&(marketOrderSpec(Math.floor(e.at/1440))?.item!==itemId||marketOrderSpec(Math.floor(e.at/1440))?.price!==e.price))return null;
 }
 if(kind==="gift"&&(!Object.hasOwn(ITEMS,itemId)||!ITEMS[itemId].gift||typeof e.npcId!=="string"||!w.npcs?.some(n=>n.id===e.npcId)||e.quantity!==1))return null;
 if(kind==="furnish"&&(!Object.hasOwn(FURNITURE,itemId)||e.placeId!==HOUSE.location||typeof e.cell!=="string"||!/^\d,\d$/.test(e.cell)||Object.hasOwn(HOUSE.reserved,e.cell)||Number(e.cell[0])>=HOUSE.width||Number(e.cell[2])>=HOUSE.height))return null;
 return {kind,eventType:e.eventType,eventId:e.id,at:e.at,itemId,
  ...(kind==="harvest"?{plotId:e.plotId,quantity:e.quantity}:kind==="catch"?{placeId:e.placeId,quantity:1}:kind==="sale"?{placeId:e.placeId,quantity:1,price:e.price}:kind==="gift"?{npcId:e.npcId,quantity:1}:{placeId:e.placeId,cell:e.cell})};
}
function journeyProofs(w){
 const raw=w?.player?.journeyProofs,out={};
 for(const key of ["harvest","catch","sale","gift","furnish"]){
  const r=raw?.[key],proof=r&&journeyEventProof(w,{...r,id:r.eventId});
  if(!proof||proof.kind!==key||JSON.stringify(proof)!==JSON.stringify(r))continue;
  const event=w.events?.find(e=>e.id===r.eventId);if(event&&JSON.stringify(journeyEventProof(w,event))!==JSON.stringify(proof))continue;
  out[key]=proof;
 }
 return out;
}
function journeyTrack(track){return ["journey","journey-farm","journey-fish"].includes(track)}
function travelerJourneyView(w){
 if(!w?.player)return null;
 const p=w.player,proofs=journeyProofs(w),stamp=explorationHistory(p)[0],status=w.quest?.status;
 // Legacy records can support progress, without inventing an event number
 // for old generic gift history or currently placed furniture.
 const personalId=id=>Number.isSafeInteger(id)&&id>0&&id<=w.seq&&(!p.publicId||id>1000000000);
 const oldFarm=farmStudyRecords(w).find(r=>personalId(r.harvestEventId));
 const oldFish=fishJournalHistory(w).find(r=>personalId(r.eventId));
 const oldGift=collectionHistory(p).gifted.find(id=>w.npcs?.some(n=>n.id===id)),h=houseView(w),oldFurniture=Object.values(h.placements)[0];
 const oldOrder=marketOrderView(w).history.find(r=>personalId(r.eventId));
 const harvest=proofs.harvest||(oldFarm?{itemId:oldFarm.itemId,eventId:oldFarm.harvestEventId,at:oldFarm.harvestedAt}:null);
 const fish=proofs.catch||(oldFish?{itemId:oldFish.item,eventId:oldFish.eventId,at:oldFish.at}:null);
 const sale=proofs.sale||(oldOrder?{itemId:oldOrder.item,eventId:oldOrder.eventId,at:oldOrder.at,price:oldOrder.price}:null);
 const gift=proofs.gift||(oldGift?{npcId:oldGift}:null),furnish=proofs.furnish||(oldFurniture?{itemId:oldFurniture}:null);
 const byId=id=>w.npcs?.find(n=>n.id===id)?.name||"居民";
 const steps=[
 {id:"stamp",chapter:0,title:"在小镇留下第一枚印章",icon:"✦",done:!!stamp,detail:stamp?MAP_CONFIG.places[stamp.id].name+" · #"+stamp.eventId:"走到星灯广场或其他地标3格以内盖章。"},
 {id:"accept",chapter:0,title:"认识白曦",icon:"📖",done:["accepted","complete"].includes(status),detail:"亲自走近白曦，接受送书委托。"},
 {id:"deliver",chapter:0,title:"送达星光故事集",icon:"📬",done:status==="complete",detail:"把书交给橙璃，获得原任务的20星币。"},
 {id:"produce",chapter:1,title:"靠双手取得第一份收获",icon:"🌱",done:!!(harvest||fish),detail:harvest?ITEMS[harvest.itemId].name+" · 实际收获 #"+harvest.eventId:fish?ITEMS[fish.itemId].name+" · 实际鱼获 #"+fish.eventId:"任选播种并收获，或免费抛竿等到咬钩后收竿。"},
 {id:"sale",chapter:2,title:"赚到第一份生活收入",icon:"🪙",done:!!sale,detail:sale?ITEMS[sale.itemId].name+" · 实际出售 +"+sale.price+"星币 #"+sale.eventId:"把一份作物、鱼获或现有料理订单交到晨曦集市，取得原规则收入。"},
 {id:"gift",chapter:2,title:"送出一份邻里心意",icon:"💝",done:!!gift,detail:gift?byId(gift.npcId)+(gift.itemId?" · "+ITEMS[gift.itemId].name+" #"+gift.eventId:" · 已有赠礼记录"):"带一份可赠送的生活物品，亲自走近一位居民后送礼。"},
 {id:"furnish",chapter:3,title:"把第一件家具摆进小屋",icon:"🏡",done:!!furnish,detail:furnish?FURNITURE[furnish.itemId].name+(furnish.eventId?" · 布置 #"+furnish.eventId:" · 已在屋中布置"):"在齿轮工坊购买或制作家具，再回到自己的小屋实际摆放。"}
 ];
 const chapterSpecs=[["初到星灯","结识两位居民，再开始自己的生活。"],["第一份收获","自由选择农田或水岸，实际得到物品。"],["交换与友谊","出售物品与赠礼，进入小镇的经济与人际关系。"],["温暖的家","把赚来的星币或采集材料用于小屋。"]];
 const chapters=chapterSpecs.map(([name,description],i)=>{const rows=steps.filter(s=>s.chapter===i);return {id:i,name,description,count:rows.filter(s=>s.done).length,total:rows.length,steps:rows}});
 const count=steps.filter(s=>s.done).length,next=steps.find(s=>!s.done)||null;
 return {steps,chapters,count,total:steps.length,next,complete:!next,harvest,fish,sale,gift,furnish};
}

// Personal travel passport. No legacy visits are inferred from current position.
// Compact personal walk coverage. Coordinates come only from accepted paths,
// not sight radius, route suggestions, map clicks or reconstructed old saves.
const WALK_ATLAS_AREAS=Object.freeze([
 {id:"center",name:"旧城生活区"},{id:"east",name:"东部生活区"},{id:"bridges",name:"五桥通行带"},{id:"south",name:"南部花径"},{id:"coast",name:"南境潮岸"},{id:"forest",name:"东境森林"},{id:"farEast",name:"远东溪谷"},{id:"ruins",name:"云廊遗迹东境"},{id:"starIsle",name:"星潮群岛"}
].map(Object.freeze));
function walkAtlasArea(x,y){return y>=40?"starIsle":y>=21&&y<=22?"bridges":x>=67?"ruins":x>=61?"farEast":x>=49?"forest":y>=36?"coast":y>=23?"south":x<=24?"center":"east"}
function walkAtlasRead(w){
 const r=w?.player?.walkAtlas,width=MAP_CONFIG.width,height=MAP_CONFIG.height,bytes=new Uint8Array(Math.ceil(width*height/8));
 const good=r&&Number.isInteger(r.width)&&r.width>0&&r.width<=256&&Number.isInteger(r.height)&&r.height>0&&r.height<=256&&typeof r.mask==="string"&&r.mask.length===2*Math.ceil(r.width*r.height/8)&&/^[0-9a-f]+$/.test(r.mask)&&Number.isSafeInteger(r.steps)&&r.steps>0&&Number.isSafeInteger(r.startedAt)&&r.startedAt>=0&&Number.isSafeInteger(r.lastAt)&&r.lastAt>=r.startedAt&&r.lastAt<=w.minute;
 if(!good)return {bytes,steps:0,startedAt:null,lastAt:null};
 const old=new Uint8Array(r.mask.length/2);for(let i=0;i<old.length;i++)old[i]=parseInt(r.mask.slice(i*2,i*2+2),16);
 if(r.width===width&&r.height===height)bytes.set(old);
 else for(let y=0;y<Math.min(height,r.height);y++)for(let x=0;x<Math.min(width,r.width);x++){const a=y*r.width+x,b=y*width+x;if(old[a>>3]&(1<<(a&7)))bytes[b>>3]|=1<<(b&7)}
 return {bytes,steps:r.steps,startedAt:r.startedAt,lastAt:r.lastAt};
}
function recordWalkAtlas(w,from,path){
 if(!w?.player||!Array.isArray(path)||!path.length||!mapPassable(from?.x,from?.y)||!Number.isSafeInteger(w.minute)||w.minute<0)return;
 let prev=from;for(const p of path){if(!mapPassable(p?.x,p?.y)||Math.abs(p.x-prev.x)+Math.abs(p.y-prev.y)!==1)return;prev=p;}
 if(prev.x!==w.player.x||prev.y!==w.player.y)return;
 const a=walkAtlasRead(w),width=MAP_CONFIG.width,height=MAP_CONFIG.height;
 for(const p of [from,...path]){const i=p.y*width+p.x;a.bytes[i>>3]|=1<<(i&7)}
 w.player.walkAtlas={width,height,mask:Array.from(a.bytes,b=>b.toString(16).padStart(2,"0")).join(""),steps:Math.min(Number.MAX_SAFE_INTEGER,a.steps+path.length),startedAt:a.startedAt??w.minute,lastAt:w.minute};
}
function walkAtlasView(w){
 const a=walkAtlasRead(w),width=MAP_CONFIG.width,height=MAP_CONFIG.height,areas=WALK_ATLAS_AREAS.map(r=>({...r,visited:0,total:0})),index=Object.fromEntries(areas.map(r=>[r.id,r])),points=[];
 for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++)if(mapPassable(x,y)){const r=index[walkAtlasArea(x,y)],i=y*width+x;r.total++;if(a.bytes[i>>3]&(1<<(i&7))){r.visited++;points.push({x,y})}}
 const total=areas.reduce((t,r)=>t+r.total,0);
 return {steps:a.steps,startedAt:a.startedAt,lastAt:a.lastAt,visited:points.length,total,points,areas};
}
const EXPLORATION_AREAS=Object.freeze([
 Object.freeze({id:"center",name:"旧城生活区",icon:"🏘️",places:Object.freeze(["plaza","library","cafe","garden","cottage","pond"])}),
 Object.freeze({id:"east",name:"东部生活区",icon:"🎨",places:Object.freeze(["market","workshop","bakery","orchard","atelier","postoffice"])}),
 Object.freeze({id:"south",name:"南部花径",icon:"🌿",places:Object.freeze(["park","harbor","observatory","meadow","tea"])}),
 Object.freeze({id:"forest",name:"东境森林",icon:"🌲",places:Object.freeze(["spring","forest"])}),
 Object.freeze({id:"coast",name:"南境潮岸",icon:"⚓",places:Object.freeze(["lighthouse","reedbank"])}),
 Object.freeze({id:"farEast",name:"远东溪谷",icon:"🌸",places:Object.freeze(["flowerSlope","waveDeck"])})
]);
function explorationHistory(player){
 const entries=Array.isArray(player?.exploration)?player.exploration:[],found=new Map();
 for(const r of entries){
  if(!r||typeof r.id!=="string"||!EXPLORATION_AREAS.some(a=>a.places.includes(r.id))||!Number.isSafeInteger(r.at)||r.at<0||!Number.isSafeInteger(r.eventId)||r.eventId<1||found.has(r.id))continue;
  found.set(r.id,{id:r.id,at:r.at,eventId:r.eventId});
 }
 return [...found.values()];
}
function landmarkNear(player,id){
 if(!player||typeof id!=="string"||!Object.hasOwn(MAP_CONFIG.places,id))return false;
 const p=MAP_CONFIG.places[id];
 if(Math.abs(player.x-p.x)+Math.abs(player.y-p.y)>3)return false;
 const route=mapRoute(player,p);return !!route&&route.length<=3;
}
function explorationView(w){
 const history=explorationHistory(w?.player),found=new Map(history.map(r=>[r.id,r]));
 const areas=EXPLORATION_AREAS.map(area=>{
  const entries=area.places.map(id=>({id,name:MAP_CONFIG.places[id].name,stamp:found.get(id)||null,near:landmarkNear(w?.player,id),
   distance:w?.player?Math.abs(w.player.x-MAP_CONFIG.places[id].x)+Math.abs(w.player.y-MAP_CONFIG.places[id].y):null}));
  return {...area,entries,count:entries.filter(e=>e.stamp).length,total:entries.length};
 });
 const total=areas.reduce((sum,a)=>sum+a.total,0),count=areas.reduce((sum,a)=>sum+a.count,0);
 return {areas,total,count,classicComplete:areas.filter(a=>["center","east","south"].includes(a.id)).every(a=>a.count===a.total),forestComplete:areas.filter(a=>["center","east","south","forest"].includes(a.id)).every(a=>a.count===a.total),coastComplete:areas.filter(a=>a.id!=="farEast").every(a=>a.count===a.total),complete:count===total,completedAreas:areas.filter(a=>a.count===a.total).length,history};
}

// A fixed, one-time scenic route. Completing a stamp alone does not advance it.
const SCENIC_TOUR=Object.freeze({title:"星灯漫游 · 水岸三站",reward:12,stops:Object.freeze([
 Object.freeze({id:"plaza",note:"从星灯广场开启旅程，观察小镇的灯饰。"}),
 Object.freeze({id:"pond",note:"沿街道走到星海池塘，记录水边风景。"}),
 Object.freeze({id:"park",note:"穿过木桥，抵达南岸银杏公园。"})
])});
function tourHistory(player){
 const rows=Array.isArray(player?.tour)?player.tour:[],history=[];
 for(const [i,stop] of SCENIC_TOUR.stops.entries()){
  const r=rows[i],prev=history.at(-1);
  if(!r||r.id!==stop.id||!Number.isSafeInteger(r.at)||r.at<0||!Number.isSafeInteger(r.eventId)||r.eventId<1||prev&&(r.eventId<=prev.eventId||r.at<prev.at))break;
  history.push({id:r.id,at:r.at,eventId:r.eventId});
 }
 return history;
}
function tourView(w){
 const history=tourHistory(w?.player),count=history.length,total=SCENIC_TOUR.stops.length,next=SCENIC_TOUR.stops[count]||null;
 return {title:SCENIC_TOUR.title,reward:SCENIC_TOUR.reward,history,count,total,complete:count===total,next:next?{...next,name:MAP_CONFIG.places[next.id].name,near:landmarkNear(w?.player,next.id)}:null,
  stops:SCENIC_TOUR.stops.map((s,i)=>({...s,name:MAP_CONFIG.places[s.id].name,record:history[i]||null}))};
}

// Original outdoor benches at legal, nonblocking tiles, distinct from
// landmark passport stamps. All state belongs to the traveling player.
// A small civic activity on real street tiles, separate from inventory and jobs.
const STREET_CARE_SITES=Object.freeze([
 Object.freeze({id:"libraryLane",name:"月影街口",place:"library",x:12,y:7}),Object.freeze({id:"cafeLane",name:"云朵小径",place:"cafe",x:19,y:9}),Object.freeze({id:"marketLane",name:"集市东路",place:"market",x:30,y:8}),Object.freeze({id:"postalLane",name:"星光邮路",place:"postoffice",x:43,y:16})
]);
function streetCareOpen(w){return Number.isSafeInteger(w?.streetCareOpenedAt)&&w.streetCareOpenedAt>=0&&w.streetCareOpenedAt<=w.minute;}
function streetCareWindow(minute){return Number.isSafeInteger(minute)&&minute>=0&&minute%1440>=480&&minute%1440<1080&&["clear","cloud"].includes(climateAt(minute).weather);}
function streetCareRecordValid(w,r){
 const s=STREET_CARE_SITES.find(s=>s.id===r?.siteId);
 if(!s||!streetCareOpen(w)||!Number.isSafeInteger(r.at)||r.at<w.streetCareOpenedAt||r.at>w.minute||!streetCareWindow(r.at)||r.day!==Math.floor(r.at/1440)||r.day<Math.floor(w.minute/1440)-6||r.x!==s.x||r.y!==s.y||!Number.isSafeInteger(r.eventId)||r.eventId<=0||r.eventId>=1000000000||r.eventId>w.seq)return false;
 const npc=r.actor==="resident",traveler=r.actor==="traveler";
 if(!npc&&!traveler||npc&&(!w.npcs?.some(n=>n.id===r.npcId)||!Number.isInteger(r.step)||r.step<1||r.step>5||!streetCareWindow(r.at-30)||r.at-30<w.streetCareOpenedAt||!mapPassable(r.from?.x,r.from?.y)||Math.abs(r.from.x-s.x)+Math.abs(r.from.y-s.y)!==1)||traveler&&(r.npcId!==null||r.step!==null||r.from!==null))return false;
 const e=w.events?.find(e=>e.id===r.eventId);if(e&&(e.eventType!=="streetCareCollected"||e.at!==r.at||e.siteId!==s.id||e.x!==s.x||e.y!==s.y||e.actor!==r.actor||e.npcId!==r.npcId||e.traceStep!==r.step||npc&&(e.traceFrom?.x!==r.from.x||e.traceFrom?.y!==r.from.y)||traveler&&e.traceFrom!==null))return false;
 return true;
}
function streetCareHistory(w){
 const rows=[],sites=new Set(),residents=new Set();
 for(const r of (Array.isArray(w?.streetCareRecords)?w.streetCareRecords:[]).slice(0,40)){
  if(!streetCareRecordValid(w,r))continue;const key=r.day+":"+r.siteId,nkey=r.day+":"+r.npcId;if(sites.has(key)||r.actor==="resident"&&residents.has(nkey))continue;
  sites.add(key);if(r.actor==="resident")residents.add(nkey);rows.push({siteId:r.siteId,day:r.day,at:r.at,x:r.x,y:r.y,eventId:r.eventId,actor:r.actor,npcId:r.npcId,step:r.step,from:r.from?{x:r.from.x,y:r.from.y}:null});
 }
 return rows.sort((a,b)=>b.eventId-a.eventId).slice(0,28);
}
function streetCareView(w){const day=Math.floor(w.minute/1440),opened=streetCareOpen(w),active=opened&&streetCareWindow(w.minute),history=streetCareHistory(w),today=history.filter(r=>r.day===day);
 return {day,opened,active,near:landmarkNear(w.player,"plaza"),weather:climateAt(w.minute).weatherName,today,history,rows:STREET_CARE_SITES.map(s=>{const record=today.find(r=>r.siteId===s.id)||null,path=mapRoute(w.player,s);return {...s,record,ready:active&&!record&&path?.length===0,steps:path?.length??null}})};
}
const REST_BENCHES=Object.freeze({
 pond:Object.freeze({id:"pond",x:15,y:17,name:"池畔长椅",short:"池畔",note:"静听池水轻轻拍向岸边。"}),
 spring:Object.freeze({id:"spring",x:52,y:10,name:"松泉长椅",short:"松泉",note:"泉水从松影之间流过，清凉而平缓。"}),
 forest:Object.freeze({id:"forest",x:55,y:30,name:"风铃长椅",short:"风铃",note:"林间微风掠过枝叶，风铃轻轻摇曳。"})
});
// Optional resident energy break at the actual existing pond bench. Unlike a
// traveler collectible, this is shared resident life and restores energy only
// after one full stationary simulation interval.
function residentBenchOpen(w){return Number.isSafeInteger(w?.residentBenchOpenedAt)&&w.residentBenchOpenedAt>=0&&w.residentBenchOpenedAt<=w.minute;}
function residentBenchWindow(minute){return Number.isSafeInteger(minute)&&minute>=0&&minute%1440>=480&&minute%1440<1080&&["clear","cloud"].includes(climateAt(minute).weather);}
function residentBenchStartValid(w,r){
 const b=REST_BENCHES.pond,origin=MAP_CONFIG.places.garden,id=r?.npcId;
 if(!residentBenchOpen(w)||!r||!w.npcs?.some(n=>n.id===id)||r.benchId!=="pond"||r.x!==b.x||r.y!==b.y||r.originX!==origin.x||r.originY!==origin.y||r.steps!==5||
  !Number.isSafeInteger(r.startedAt)||r.startedAt>w.minute||r.startedAt-30<w.residentBenchOpenedAt||r.day!==Math.floor(r.startedAt/1440)||!residentBenchWindow(r.startedAt-30)||!residentBenchWindow(r.startedAt)||
  !Number.isSafeInteger(r.startId)||r.startId<1||r.startId>=1000000000||r.startId>w.seq||!Number.isInteger(r.energyBefore)||r.energyBefore<32||r.energyBefore>72)return false;
 const e=w.events?.find(e=>e.id===r.startId);
 return !e||e.eventType==="residentBenchStarted"&&e.npcId===id&&e.benchId==="pond"&&e.at===r.startedAt&&e.x===b.x&&e.y===b.y&&e.steps===5&&e.energyBefore===r.energyBefore;
}
function residentBenchHistory(w,npcId=null){
 const out=[],days=new Set(),day=Math.floor(w.minute/1440),rows=Array.isArray(w?.residentBenchRecords)?w.residentBenchRecords:[];
 for(const r of rows){
  if(!residentBenchStartValid(w,r)||r.day<day-6||days.has(r.day)||r.at!==r.startedAt+30||r.at>w.minute||!residentBenchWindow(r.at)||
   !Number.isSafeInteger(r.eventId)||r.eventId<=r.startId||r.eventId>=1000000000||r.eventId>w.seq||r.energyAfter!==Math.min(100,r.energyBefore+14))continue;
  const e=w.events?.find(e=>e.id===r.eventId);if(e&&(e.eventType!=="residentBenchCompleted"||e.at!==r.at||e.npcId!==r.npcId||e.benchId!=="pond"||e.evidenceIds?.[0]!==r.startId||e.energyBefore!==r.energyBefore||e.energyAfter!==r.energyAfter))continue;
  days.add(r.day);out.push({...r});
 }
 return out.filter(r=>!npcId||r.npcId===npcId).sort((a,b)=>b.at-a.at).slice(0,7);
}
function residentBenchActive(w){
 const r=w?.residentBenchSession,n=w.npcs?.find(n=>n.id===r?.npcId);
 if(!residentBenchStartValid(w,r)||r.startedAt!==w.minute||!n||n.x!==r.x||n.y!==r.y||n.location!=="pond"||n.action!=="rest"||n.destination||n.recovery||n.energy!==r.energyBefore)return null;
 return r;
}
// Called during canvas frames: validate exact current pose without pathfinding
// or scanning historical records. A stale session can never seat a walker.
function residentBenchPose(w,n){
 if(!residentBenchOpen(w)||!n||n.destination||n.recovery||n.action!=="rest"||n.x!==REST_BENCHES.pond.x||n.y!==REST_BENCHES.pond.y)return false;
 const r=w.residentBenchSession,last=w.residentBenchRecords?.[0];
 return !!(r?.npcId===n.id&&r.startedAt===w.minute&&r.benchId==="pond"&&r.energyBefore===n.energy||last?.npcId===n.id&&last.at===w.minute&&last.benchId==="pond"&&last.energyAfter===n.energy&&last.at===last.startedAt+30);
}
function residentBenchView(w,npcId=null){
 const active=residentBenchActive(w),history=residentBenchHistory(w,npcId),day=Math.floor(w.minute/1440);
 return {opened:residentBenchOpen(w),near:landmarkNear(w.player,"pond"),day,history,active:active&&(!npcId||active.npcId===npcId)?active:null,today:history.find(r=>r.day===day)||null};
}

const REST_BENCH_MINUTES=30;
function restBenchHistory(w){
 const p=w?.player,seen=new Set(),out=[];
 for(const r of Array.isArray(p?.restBenchNotes)?p.restBenchNotes:[]){
  const b=Object.hasOwn(REST_BENCHES,r?.id)?REST_BENCHES[r.id]:null;
  if(!b||seen.has(r.id)||r.x!==b.x||r.y!==b.y||!Number.isSafeInteger(r.startId)||r.startId<=0||!Number.isSafeInteger(r.eventId)||r.eventId<=r.startId||!Number.isSafeInteger(r.startedAt)||r.startedAt<0||!Number.isSafeInteger(r.at)||r.at<r.startedAt+REST_BENCH_MINUTES||r.at>w.minute||r.weather!==climateAt(r.at).weather)continue;
  const e=w.events?.find(e=>e.id===r.eventId),start=w.events?.find(e=>e.id===r.startId);
  if(e&&(e.eventType!=="restBenchRecorded"||e.benchId!==r.id||e.at!==r.at||e.evidenceIds?.[0]!==r.startId)||start&&(start.eventType!=="restBenchStarted"||start.benchId!==r.id||start.at!==r.startedAt))continue;
  seen.add(r.id);out.push({...r});
 }
 return out.slice(0,3);
}
function restBenchCurrent(w,history=restBenchHistory(w)){
 const p=w?.player,r=p?.restBench,b=Object.hasOwn(REST_BENCHES,r?.id)?REST_BENCHES[r.id]:null;
 if(!b||p.x!==b.x||p.y!==b.y||!Number.isSafeInteger(r.startId)||r.startId<1||!Number.isSafeInteger(r.startedAt)||r.startedAt<0||r.startedAt>w.minute)return null;
 const prior=history.find(x=>x.id===r.id),relax=r.relax===true;
 // A repeat seat is distinct from the first-time collectible.
 if(relax?(!prior||r.startId<=prior.eventId||r.startedAt<prior.at):!!prior)return null;
 const e=w.events?.find(e=>e.id===r.startId);
 if(e&&(e.eventType!==(relax?"restBenchRelaxed":"restBenchStarted")||e.benchId!==r.id||e.at!==r.startedAt||relax&&e.evidenceIds?.[0]!==prior.eventId))return null;
 const remaining=relax?0:Math.max(0,r.startedAt+REST_BENCH_MINUTES-w.minute);
 return {...r,remaining,ready:!relax&&remaining===0};
}
// Public presence exposes only the current pose, never the private note.
function visitorSeatedBench(v){
 if(v?.seated!==true)return null;
 return Object.values(REST_BENCHES).find(b=>b.x===v.x&&b.y===v.y)||null;
}
function publicBenchPose(p){
 if(!Number.isSafeInteger(p?.worldMinute)||p.worldMinute<0)return false;
 const active=restBenchCurrent({player:{x:p.x,y:p.y,restBench:{id:p.benchId,startId:p.benchStartId,startedAt:p.benchStartedAt}},minute:p.worldMinute},[]);
 return !!active;
}
function restBenchView(w){
 const history=restBenchHistory(w),active=restBenchCurrent(w,history);
 return {history,active,count:history.length,total:3,complete:history.length===3,benches:Object.values(REST_BENCHES).map(b=>({...b,near:w?.player?.x===b.x&&w.player.y===b.y,record:history.find(r=>r.id===b.id)||null}))};
}

// Personal picnic album: explicit consumption only after a genuine seat
// in daylight. No stat bonus, gifts, other-player state, or town event.
const PICNIC_ITEMS=Object.freeze(["honeyBread","starberry","starberryTart","starberryTea","pineMintTea","riverSoup","mushroomSoup","herbFishStew","rainFishSoup","nightEelStew"]);
function picnicCondition(minute){
 if(!Number.isSafeInteger(minute)||minute<0)return false;
 const c=climateAt(minute);return !c.night&&["clear","cloud"].includes(c.weather);
}
// A start is useful only if the earliest possible finish is still in the
// same clear/cloud daylight window. Forecasts do not reserve a seat or meal.
function picnicWindowFits(startAt){
 const finishAt=startAt+REST_BENCH_MINUTES;
 return picnicCondition(startAt)&&picnicCondition(finishAt)&&Math.floor(startAt/1440)===Math.floor(finishAt/1440);
}
function picnicNextStart(minute){
 if(!Number.isSafeInteger(minute)||minute<0)return null;
 const day=Math.floor(minute/1440);
 for(let i=0;i<=7;i++){
  const start=Math.max(minute,(day+i)*1440+360);
  if(picnicWindowFits(start))return start;
 }
 return null;
}
function picnicHistory(w){
 const rows=[],seen=new Set();
 for(const r of Array.isArray(w.player?.picnicNotes)?w.player.picnicNotes:[]){
  const b=r&&Object.hasOwn(REST_BENCHES,r.benchId)?REST_BENCHES[r.benchId]:null;
  if(!b||seen.has(b.id)||!PICNIC_ITEMS.includes(r.itemId)||r.x!==b.x||r.y!==b.y||typeof r.relax!=="boolean"||!Number.isSafeInteger(r.startId)||r.startId<1||!Number.isSafeInteger(r.eventId)||r.eventId<=r.startId||!Number.isSafeInteger(r.startedAt)||!Number.isSafeInteger(r.at)||r.at-r.startedAt<REST_BENCH_MINUTES||r.at>w.minute||!picnicCondition(r.at)||!picnicCondition(r.startedAt)||Math.floor(r.startedAt/1440)!==Math.floor(r.at/1440)||r.weather!==climateAt(r.at).weather||!Number.isSafeInteger(r.before)||r.before<1||r.before>ITEMS[r.itemId].max||r.after!==r.before-1)continue;
  const e=w.events?.find(e=>e.id===r.eventId),start=w.events?.find(e=>e.id===r.startId);
  if(e&&(e.eventType!=="benchPicnic"||e.benchId!==b.id||e.itemId!==r.itemId||e.x!==b.x||e.y!==b.y||e.at!==r.at||e.weather!==r.weather||e.inventoryBefore!==r.before||e.inventoryAfter!==r.after||e.consumed!==1||e.evidenceIds?.[0]!==r.startId)||start&&(start.eventType!==(r.relax?"restBenchRelaxed":"restBenchStarted")||start.benchId!==b.id||start.at!==r.startedAt||start.x!==b.x||start.y!==b.y))continue;
  seen.add(b.id);rows.push({benchId:b.id,itemId:r.itemId,x:b.x,y:b.y,startId:r.startId,eventId:r.eventId,startedAt:r.startedAt,at:r.at,weather:r.weather,relax:r.relax,before:r.before,after:r.after});
 }
 return rows.slice(0,3);
}
function picnicView(w){
 const history=picnicHistory(w),active=restBenchCurrent(w),held=PICNIC_ITEMS.map(id=>({id,count:collectionCount(w.player?.inventory?.[id])})).filter(r=>r.count>0&&r.count<=ITEMS[r.id].max);
 return {history,count:history.length,total:3,active,held,benches:Object.values(REST_BENCHES).map(b=>{
  const record=history.find(r=>r.benchId===b.id),seated=active?.id===b.id,startAt=seated?active.startedAt:w.minute,earliestAt=startAt+REST_BENCH_MINUTES,remaining=seated?Math.max(0,earliestAt-w.minute):REST_BENCH_MINUTES;
  const suitable=picnicCondition(w.minute)&&picnicCondition(startAt)&&Math.floor(startAt/1440)===Math.floor(w.minute/1440),fits=picnicWindowFits(startAt),nextStartAt=picnicNextStart(w.minute);
  const status=record?"recorded":!seated?(!suitable?"seatWeather":!fits?"seatLate":"seat"):!suitable?"weather":!fits?"late":remaining?"wait":!held.length?"empty":"ready";
  return {id:b.id,record:record||null,seated,remaining,earliestAt,nextStartAt,status,canEnjoy:status==="ready"};
 })};
}

// Original one-time private riddle: solve each clue by actual visiting the
// guessed landmark, then use the three discovered glyphs at the plaza.
const STAR_RIDDLE=Object.freeze({title:"星轨寻谜",reward:12,answer:"泉星月",stops:Object.freeze([
 Object.freeze({place:"library",glyph:"月",clue:"第一枚星纹藏在书页之间。这里借阅故事，看不见炉灶，却闻得到纸墨清香；月影落在屋檐。"}),
 Object.freeze({place:"observatory",glyph:"星",clue:"第二枚星纹在木桥南边。那里的居民整理星图，沿河走向可以仰望夜空的圆顶。"}),
 Object.freeze({place:"spring",glyph:"泉",clue:"第三枚星纹藏在东境林中。向东寻找松树与清泉相会的地点，不是会响的风铃林地。"})
])});
function starRiddleView(w){
 const raw=w.player?.starRiddle,history=[];
 for(const [i,s] of STAR_RIDDLE.stops.entries()){
  const r=raw?.records?.[i],prior=history.at(-1);
  if(!r||r.place!==s.place||r.glyph!==s.glyph||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute||!Number.isSafeInteger(r.eventId)||r.eventId<1||prior&&(r.at<prior.at||r.eventId<=prior.eventId))break;
  history.push({place:r.place,glyph:r.glyph,at:r.at,eventId:r.eventId});
 }
 const count=history.length,total=STAR_RIDDLE.stops.length,complete=count===total&&Number.isSafeInteger(raw.completionEventId)&&raw.completionEventId>history.at(-1).eventId&&Number.isSafeInteger(raw.completedAt)&&raw.completedAt>=history.at(-1).at&&raw.completedAt<=w.minute;
 return {title:STAR_RIDDLE.title,reward:STAR_RIDDLE.reward,count,total,history,complete,clue:STAR_RIDDLE.stops[count]?.clue||null,nearPlaza:landmarkNear(w.player,"plaza"),...(complete?{completionEventId:raw.completionEventId,completedAt:raw.completedAt}:{})};
}

// Original books and personal field-reading receipts. Only one book can be out.
const LIBRARY_TRAILS=Object.freeze([
 Object.freeze({id:"water-pages",title:"池畔的慢时光",place:"pond",icon:"🌊",excerpt:"有时，把一整天的计划放在石头上，听一会儿水声，比匆匆赶回家更有意义。星海池塘的岸边，就是这样一张留白的纸。"}),
 Object.freeze({id:"post-pages",title:"星光邮路手记",place:"postoffice",icon:"✉️",excerpt:"信封很轻，信里的心意却能越过长长的街道。邮差把一座座小屋连起来，让每一个等待都有了方向。"}),
 Object.freeze({id:"forest-pages",title:"风铃林间小册",place:"forest",icon:"🎐",excerpt:"风在枝叶间留下轻响，像有人轻轻翻书。林间的小径不急着抵达终点，愿每个旅人都留一点时间给偶然。"})
]);
const LIBRARY_DISCUSSIONS=Object.freeze({
 "water-pages":Object.freeze({question:"读完《池畔的慢时光》，我想聊聊池塘的水声。",reply:"水面像一页摊开的书呢。能在池边慢下来，也是很珍贵的阅读体验。"}),
 "post-pages":Object.freeze({question:"读完《星光邮路手记》，我想聊聊信件的旅程。",reply:"把想念写进信封，是把自己的时间送给远方的人。下次遇见小邮，不妨告诉她这份心意。"}),
 "forest-pages":Object.freeze({question:"读完《风铃林间小册》，我想聊聊林间风铃。",reply:"书页和风铃都有自己的节奏。走到林地亲自读过，一定比我只在书架旁介绍它更鲜活。"})
});
function libraryDiscussionRecord(w,record){
 const r=w?.player?.libraryDiscussions?.[record?.id];
 return r&&Object.hasOwn(LIBRARY_DISCUSSIONS,record.id)&&Number.isSafeInteger(r.eventId)&&r.eventId>record.returnEventId&&r.returnEventId===record.returnEventId&&Number.isSafeInteger(r.at)&&r.at>=record.returnAt&&r.at<=w.minute&&Number.isInteger(r.gain)&&r.gain>=0&&r.gain<=2?{eventId:r.eventId,returnEventId:r.returnEventId,at:r.at,gain:r.gain}:null;
}
function libraryTrailView(w){
 const max=w?.minute??-1,raw=w?.player?.libraryTrail||{},seen=new Set(),records=[];
 const valid=(r,phase)=>r&&LIBRARY_TRAILS.some(b=>b.id===r.id)&&Number.isSafeInteger(r.borrowAt)&&r.borrowAt>=0&&r.borrowAt<=max&&Number.isSafeInteger(r.borrowEventId)&&r.borrowEventId>0&&
 (phase==="borrowed"||Number.isSafeInteger(r.readAt)&&r.readAt>=r.borrowAt&&r.readAt<=max&&Number.isSafeInteger(r.readEventId)&&r.readEventId>r.borrowEventId)&&
 (phase!=="returned"||Number.isSafeInteger(r.returnAt)&&r.returnAt>=r.readAt&&r.returnAt<=max&&Number.isSafeInteger(r.returnEventId)&&r.returnEventId>r.readEventId);
 const base=r=>({id:r.id,borrowAt:r.borrowAt,borrowEventId:r.borrowEventId});
 const read=r=>({...base(r),readAt:r.readAt,readEventId:r.readEventId});
 for(const r of Array.isArray(raw.records)?raw.records:[]){
  if(!valid(r,"returned")||seen.has(r.id)||records.at(-1)?.returnEventId>=r.borrowEventId)continue;
  seen.add(r.id);records.push({...read(r),returnAt:r.returnAt,returnEventId:r.returnEventId});
 }
 const a=raw.active,active=valid(a,"borrowed")&&!seen.has(a.id)&&!(records.at(-1)?.returnEventId>=a.borrowEventId)?(valid(a,"read")?{...read(a),phase:"read"}:{...base(a),phase:"borrowed"}):null;
 const bai=(w?.npcs||[]).find(n=>n.id==="bai"),clock=max%1440;
 const librarianHere=!!bai&&bai.location==="library"&&!bai.destination&&!bai.recovery&&bai.action!=="rest"&&clock>=480&&clock<1200&&landmarkNear(bai,"library")&&!w.conversation?.participants?.some(p=>p.id==="bai");
 const nearLibrarian=librarianHere&&landmarkNear(w?.player,"library")&&(mapRoute(w.player,bai)?.length??Infinity)<=3;
 return {records,active,count:records.length,total:LIBRARY_TRAILS.length,nearLibrary:landmarkNear(w?.player,"library"),librarianHere,nearLibrarian,
  books:LIBRARY_TRAILS.map(b=>{const record=records.find(r=>r.id===b.id)||null,discussion=record?libraryDiscussionRecord(w,record):null;return {...b,record,discussion,canDiscuss:!!record&&!discussion&&nearLibrarian,discussionTopic:LIBRARY_DISCUSSIONS[b.id],active:active?.id===b.id?active:null,near:landmarkNear(w?.player,b.place),placeName:MAP_CONFIG.places[b.place].name}})};
}

// A deliberately anonymous, bounded public book recommendation shelf.
const READER_SHELF_THEMES=Object.freeze({
 "water-pages":Object.freeze({ripples:"池塘的水声",slow:"慢下来的时光"}),
 "post-pages":Object.freeze({letters:"信中的心意",roads:"邮路与邻里"}),
 "forest-pages":Object.freeze({wind:"林间风铃",chance:"旅途中的偶然"})
});
function readerShelfRecords(shared){
 const out=[],keys=new Set(),events=new Set();
 for(const r of Array.isArray(shared?.readerShelfRecord)?shared.readerShelfRecord:[]){
  if(!r||!Object.hasOwn(READER_SHELF_THEMES,r.book)||!Object.hasOwn(READER_SHELF_THEMES[r.book],r.theme)||typeof r.reader!=="string"||!r.reader||!Number.isSafeInteger(r.at)||r.at<0||r.at>shared.minute||!Number.isSafeInteger(r.eventId)||r.eventId<=0||r.eventId>=1000000000||events.has(r.eventId)||keys.has(r.book+":"+r.reader)||out.filter(x=>x.book===r.book).length>=2)continue;
  const e=shared.events?.find(e=>e.id===r.eventId);
  if(e&&(e.eventType!=="readerShelfRecommended"&&e.eventType!=="readerShelfCompleted"||e.bookId!==r.book||e.theme!==r.theme||e.at!==r.at))continue;
  out.push({book:r.book,theme:r.theme,reader:r.reader,at:r.at,eventId:r.eventId});keys.add(r.book+":"+r.reader);events.add(r.eventId);
  if(out.length>=6)break;
 }
 return out;
}
function readerShelfView(shared,p){
 const rows=readerShelfRecords(shared),trail=libraryTrailView({minute:shared.minute,player:p}),near=landmarkNear(p,"library");
 const books=LIBRARY_TRAILS.map(b=>{
  const records=rows.filter(r=>r.book===b.id),mine=records.find(r=>r.reader===p?.publicId),read=trail.records.find(r=>r.id===b.id),notes=p?.readerShelfNotes?.[b.id];
  const own=mine&&notes?.worldEventId===mine.eventId&&notes.theme===mine.theme&&notes.returnEventId===read?.returnEventId&&Number.isSafeInteger(notes.eventId)&&notes.eventId>notes.returnEventId?{theme:mine.theme,eventId:notes.eventId,returnEventId:notes.returnEventId}:null;
  return {id:b.id,count:records.length,complete:records.length===2,mine:!!mine,read:!!read,returnEventId:read?.returnEventId??null,own,canRecommend:!!p?.publicId&&near&&!!read&&!mine&&records.length<2,themes:Object.entries(READER_SHELF_THEMES[b.id]).map(([id,label])=>({id,label,count:records.filter(r=>r.theme===id).length}))};
 });
 return {count:rows.length,total:6,complete:rows.length===6,near,books};
}
// A field guide of original, weather/time-gated scenic observations.
// These are simulated scenery notes, not sightings of real animals.
const GARDEN_FIREFLY_NOTE=Object.freeze({id:"garden-fireflies",place:"garden",icon:"✨",title:"萤火夜舞",weather:Object.freeze(["clear","cloud"]),seasons:Object.freeze(["spring","summer"]),from:1140,to:1320,hint:"春夏晴天或多云 19:00–22:00",note:"金绿微光在花丛间轻轻浮动，夜风穿过石径。静静欣赏小镇的萤火时光，不捕捉任何昆虫。"});
const PLAZA_SNOW_NOTE=Object.freeze({id:"plaza-snowlight",place:"plaza",icon:"❄",title:"星灯雪夜",weather:"snow",seasons:Object.freeze(["winter"]),from:1140,to:1320,hint:"冬季雪天 19:00–22:00",note:"广场的暖色街灯照亮飘落的雪花，薄雪在石板与灯影之间闪着柔和的金白光。这里的灯是常驻街灯，与多人协作点亮星灯的进度无关。"});
const COAST_MIRROR_NOTE=Object.freeze({id:"coast-mirror",place:"reedbank",icon:"🌊",title:"月影潮镜",weather:Object.freeze(["clear","cloud"]),from:360,to:1140,tide:"low",hint:"晴天或多云 · 当日退潮时段",note:"退潮在月影芦苇滩留下三处浅浅的潮镜，天光在小水洼间闪动。站在安全木栈道上欣赏，不必涉水。"});
const VALLEY_DEW_NOTE=Object.freeze({id:"valley-dew",place:"flowerSlope",icon:"💧",title:"晴岚花露",weather:Object.freeze(["clear","cloud"]),seasons:Object.freeze(["spring","summer"]),from:360,to:600,hint:"春夏 · 晴天或多云 06:00–10:00",note:"清晨野花坡的花瓣边缘挂着晶亮露珠，石径旁的花带像缀了一串小珍珠。"});
const VALLEY_DUSK_NOTE=Object.freeze({id:"valley-dusk",place:"waveDeck",icon:"🌇",title:"望涛金辉",weather:Object.freeze(["clear","cloud"]),from:1050,to:1140,hint:"晴天或多云 17:30–19:00",note:"夕阳的金色余光斜落在望涛木台的木板与栏杆上，层层暖光随暮色消散。"});
const NATURE_NOTES=Object.freeze([
 Object.freeze({id:"pond-light",place:"pond",icon:"☀",title:"晴日水波",weather:"clear",from:360,to:1140,hint:"晴天 06:00–19:00",note:"日光映在池塘水面，水波与绿岸形成明亮的画面。"}),
 Object.freeze({id:"park-rain",place:"park",icon:"🌧",title:"雨中银杏",weather:"rain",from:360,to:1140,hint:"雨天 06:00–19:00",note:"雨幕落在银杏小径，树叶与石径显得格外湿润。"}),
 Object.freeze({id:"park-snow",place:"park",icon:"❄",title:"雪中银杏",weather:"snow",from:360,to:1140,hint:"雪天 06:00–19:00",note:"雪色覆盖银杏公园的草地与小径，南岸安静下来。"}),
 Object.freeze({id:"meadow-morning",place:"meadow",icon:"🌼",title:"晨风花影",weather:["clear","cloud"],from:360,to:660,hint:"晴天或多云 06:00–11:00",note:"清晨的花径铺满柔和色彩，沿小路慢慢走，记录这一刻。"}),
 Object.freeze({id:"observatory-stars",place:"observatory",icon:"✦",title:"晴夜星空",weather:"clear",from:1140,to:360,hint:"晴天 19:00–次日06:00",note:"晴朗夜空与观星台的剪影相映，适合记下一页观星笔记。"}),
 Object.freeze({id:"spring-mist",place:"spring",icon:"💧",title:"松泉晨光",weather:["clear","cloud"],from:360,to:660,hint:"晴天或多云 06:00–11:00",note:"清泉从松林石壁间涌出，清晨的光映在泉水上。"}),
 Object.freeze({id:"forest-chimes",place:"forest",icon:"🎐",title:"林间风铃",weather:["clear","cloud"],from:360,to:1140,hint:"晴天或多云 06:00–19:00",note:"林间木架上的风铃与花草相映，树影随风摇曳。"}),
 Object.freeze({id:"coast-dusk",place:"lighthouse",icon:"🌅",title:"潮岸暮色",weather:["clear","cloud"],from:1050,to:1140,hint:"晴天或多云 17:30–19:00",note:"赤白灯塔渐渐点亮，暮色映在潮岸水面。沿木栈道看着海风吹过芦苇。"}),
 GARDEN_FIREFLY_NOTE,PLAZA_SNOW_NOTE,COAST_MIRROR_NOTE,VALLEY_DEW_NOTE,VALLEY_DUSK_NOTE
]);
// Original fictional constellations: no real-sky catalog or external assets.
// The seasonal sky is derived from the same server game clock and weather.
const STAR_CHARTS=Object.freeze([
 {id:"spring-bell",season:"spring",title:"春铃",hint:"上方拱形、下方一颗铃坠",color:"#e5c2ff",points:[[50,15],[31,30],[20,61],[80,61],[69,30],[50,81]],edges:[[0,1],[1,2],[2,3],[3,4],[4,0],[2,5],[5,3]]},
 {id:"summer-sail",season:"summer",title:"夏帆",hint:"三角帆与下方横向船身",color:"#9ce4f2",points:[[50,13],[27,49],[50,49],[73,49],[18,60],[82,60],[68,76],[32,76]],edges:[[0,1],[1,2],[2,0],[0,3],[3,2],[4,5],[5,6],[6,7],[7,4],[2,5]]},
 {id:"autumn-leaf",season:"autumn",title:"秋叶",hint:"斜向叶片和贯穿的叶脉",color:"#f4bc80",points:[[78,14],[82,46],[61,71],[26,75],[18,44],[39,22],[49,48],[16,88]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[6,3],[3,7]]},
 {id:"winter-crystal",season:"winter",title:"冬晶",hint:"中央一颗星向六个方向伸展",color:"#b7d5ff",points:[[50,50],[50,12],[82,31],[82,69],[50,88],[18,69],[18,31]],edges:[[0,1],[0,2],[0,3],[0,4],[0,5],[0,6]]}
].map(s=>Object.freeze({...s,points:Object.freeze(s.points.map(Object.freeze)),edges:Object.freeze(s.edges.map(Object.freeze))})));
function starChartCondition(minute){if(!Number.isSafeInteger(minute)||minute<0)return false;const c=climateAt(minute);return c.night&&c.weather==="clear"}
function starChartOrientation(minute){return minute%1440<360?"mirror":"normal"}
function starChartHistory(w){
 const rows=[],ids=new Set(),events=new Set();
 for(const r of Array.isArray(w?.player?.starCharts)?w.player.starCharts:[]){
  const spec=STAR_CHARTS.find(s=>s.id===r?.id);
  if(!spec||ids.has(r.id)||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute||!starChartCondition(r.at)||climateAt(r.at).season!==spec.season||r.orientation!==starChartOrientation(r.at)||!Number.isSafeInteger(r.eventId)||r.eventId<1||events.has(r.eventId))continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.eventType!=="starChartObserved"||e.chartId!==r.id||e.at!==r.at||e.season!==spec.season||e.placeId!=="observatory"||e.orientation!==r.orientation||e.weather!=="clear"))continue;
  rows.push({id:r.id,at:r.at,eventId:r.eventId,orientation:r.orientation});ids.add(r.id);events.add(r.eventId);
 }
 return rows;
}
// Night Bell's sky notebook is the resident's own public memory, not a
// traveler puzzle result. Each new season needs a full clear-night read interval.
function residentStarNotebook(w){
 const n=w?.npcs?.find(n=>n.id==="ye"),rows=[],seen=new Set(),ids=new Set();
 if(!n)return rows;
 for(const m of Array.isArray(n.memory)?n.memory:[]){
  const spec=STAR_CHARTS.find(s=>s.id===m?.chartId);
  if(m?.type!=="residentStarObserved"||m.placeId!=="observatory"||!spec||seen.has(spec.id)||ids.has(m.eventId)||!Number.isSafeInteger(m.eventId)||m.eventId<1||m.eventId>=1000000000||!Number.isSafeInteger(m.at)||m.at<30||m.at>w.minute||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot?.at!==m.at||m.minutes!==30||!starChartCondition(m.at-30)||!starChartCondition(m.at)||climateAt(m.at-30).season!==spec.season||climateAt(m.at).season!==spec.season||m.orientation!==starChartOrientation(m.at)||m.orientation!==starChartOrientation(m.at-30))continue;
  const e=w.events?.find(e=>e.id===m.eventId);
  if(e&&(e.eventType!=="residentStarObserved"||e.npcId!=="ye"||e.placeId!=="observatory"||e.chartId!==m.chartId||e.season!==spec.season||e.weather!=="clear"||e.at!==m.at||e.minutes!==30||e.orientation!==m.orientation))continue;
  rows.push({id:spec.id,eventId:m.eventId,at:m.at,orientation:m.orientation});seen.add(spec.id);ids.add(m.eventId);
 }
 return rows.sort((a,b)=>a.at-b.at||a.eventId-b.eventId);
}
// Night Bell may share her own existing public observation in a genuine
// conversation; the listener heard a story and did not observe a constellation.
function starShareOpen(w){return Number.isSafeInteger(w?.starShareOpenedAt)&&w.starShareOpenedAt>=0&&w.starShareOpenedAt<=w.minute;}
function starShareLines(w,id,listenerId){
 const spec=STAR_CHARTS.find(s=>s.id===id),listener=w.npcs?.find(n=>n.id===listenerId&&n.id!=="ye");
 return spec&&listener?[{id:"ye",text:"我在晴朗夜晚的观星台亲自记录了《"+spec.title+"》星谱。"},
  {id:listener.id,text:"谢谢夜铃！这是你的亲身见闻，我只是听你讲述。"}]:[];
}
function starShareHistory(w){
 if(!starShareOpen(w))return [];
 const notes=residentStarNotebook(w),seen=new Set(),ids=new Set(),out=[];
 for(const r of Array.isArray(w.starShareRecords)?w.starShareRecords:[]){
  if(!r||typeof r!=="object")continue;
  const note=notes.find(n=>n.id===r.id&&n.eventId===r.noteId),spoken=starShareLines(w,r.id,r.listenerId);
  if(!note||!spoken.length||seen.has(r.id)||ids.has(r.eventId)||!Number.isSafeInteger(r.eventId)||r.eventId<=r.noteId||r.eventId>=1000000000||Number.isSafeInteger(w.seq)&&r.eventId>w.seq||
   !Number.isSafeInteger(r.openedAt)||r.openedAt<Math.max(note.at,w.starShareOpenedAt)||!Number.isSafeInteger(r.at)||r.at<r.openedAt||r.at-r.openedAt>60||r.at>w.minute||
   r.placeId!==null&&!Object.hasOwn(MAP_CONFIG.places,r.placeId))continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.kind!=="social"||e.source!=="rule"||e.at!==r.at||e.openedAt!==r.openedAt||e.location!==r.placeId||e.starShare?.id!==r.id||e.starShare?.noteId!==r.noteId||e.starShare?.listenerId!==r.listenerId||
   !spoken.every((l,i)=>e.dialogue?.[i]?.id===l.id&&e.dialogue[i].text===l.text&&e.dialogue[i].at===r.openedAt&&e.dialogue[i].source==="rule")))continue;
  seen.add(r.id);ids.add(r.eventId);out.push({id:r.id,noteId:r.noteId,listenerId:r.listenerId,eventId:r.eventId,openedAt:r.openedAt,at:r.at,placeId:r.placeId});
 }
 return out.sort((a,b)=>a.at-b.at||a.eventId-b.eventId).slice(0,4);
}
function starShareQuery(q){return /星谱分享|星图见闻分享|听过.*星谱/.test(String(q));}
function starShareRecalls(w,n,q){
 if(!starShareQuery(q))return null;
 const titles=STAR_CHARTS.filter(s=>String(q).includes(s.title)||String(q).includes(s.title.replace(/星图|星座|星谱/g,"")));
 return starShareHistory(w).filter(r=>(n.id==="ye"||r.listenerId===n.id)&&(!titles.length||titles.some(s=>s.id===r.id))).map(r=>{
  const title=STAR_CHARTS.find(s=>s.id===r.id).title,name=w.npcs.find(n=>n.id===r.listenerId).name;
  return {eventId:r.eventId,at:r.at,type:"starShare",text:(n.id==="ye"?"我向"+name+"分享了自己在晴夜实际记录的《"+title+"》星谱。":"我听夜铃分享了《"+title+"》星谱；这是她的亲历，不是我的亲自观测。")+"（夜铃本人星谱 #"+r.noteId+"；实际交流 #"+r.eventId+"）"};
 });
}
// A discussion compares two independently earned star charts, not a
// fabricated joint observation. The resident must actually be present.
function starReadingHistory(w){
 const personal=starChartHistory(w),resident=residentStarNotebook(w),seen=new Set(),out=[];
 for(const r of Array.isArray(w?.player?.starReadings)?w.player.starReadings:[]){
  const p=personal.find(x=>x.id===r.id&&x.eventId===r.playerChartId),n=resident.find(x=>x.id===r.id&&x.eventId===r.residentChartId);
  if(!p||!n||seen.has(r.id)||!Number.isSafeInteger(r.eventId)||r.eventId<=Math.max(p.eventId,n.eventId)||!Number.isSafeInteger(r.at)||r.at<Math.max(p.at,n.at)||r.at>w.minute||!starChartCondition(r.at)||climateAt(r.at).season!==STAR_CHARTS.find(s=>s.id===r.id).season||!Number.isSafeInteger(r.gain)||r.gain<0||r.gain>2)continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.eventType!=="starReadingDiscussed"||e.npcId!=="ye"||e.placeId!=="observatory"||e.chartId!==r.id||e.at!==r.at||e.affinityGained!==r.gain||e.evidenceIds?.[0]!==r.playerChartId||e.evidenceIds?.[1]!==r.residentChartId))continue;
  seen.add(r.id);out.push({id:r.id,eventId:r.eventId,at:r.at,playerChartId:p.eventId,residentChartId:n.eventId,gain:r.gain});
 }
 return out.sort((a,b)=>a.at-b.at).slice(0,4);
}
function starReadingView(w){
 const history=starReadingHistory(w),v=starChartView(w),n=w.npcs?.find(n=>n.id==="ye"),p=MAP_CONFIG.places.observatory;
 const resident=residentStarNotebook(w).find(r=>r.id===v.spec?.id),record=history.find(r=>r.id===v.spec?.id);
 const present=!!(n&&n.location==="observatory"&&n.x===p.x&&n.y===p.y&&n.action==="read"&&!n.destination&&!n.recovery&&!w.conversation?.participants.some(x=>x.id==="ye"));
 return {history,count:history.length,spec:v.spec,personal:v.record,resident,record,present,available:v.available,near:v.near,ready:!!(v.available&&v.near&&present&&v.record&&resident&&!record)};
}
function nextStarChartTime(minute,missing){
 if(!missing.length||!Number.isSafeInteger(minute)||minute<0)return null;
 const start=Math.floor(minute/1440);
 for(let day=start;day<=start+28;day++){
  const c=climateAt(day*1440);if(c.weather!=="clear"||!missing.includes(c.season))continue;
  for(const [from,to] of [[0,360],[1140,1440]]){
   const at=Math.max(day*1440+from,minute);
   if(at<day*1440+to&&starChartCondition(at))return at;
  }
 }
 return null;
}
// Each public constellation needs two independent travelers who already
// hold their own actual seasonal observation: first dots, then connecting lines.
function starAtlasRecords(shared){
 const rows=[],keys=new Set(),events=new Set();
 for(const r of Array.isArray(shared?.starAtlasRecord)?shared.starAtlasRecord:[]){
  if(!r||!STAR_CHARTS.some(s=>s.id===r.id)||typeof r.contributor!=="string"||!r.contributor||!Number.isSafeInteger(r.at)||r.at<0||r.at>shared.minute||!Number.isSafeInteger(r.eventId)||r.eventId<=0||r.eventId>=1000000000||events.has(r.eventId)||keys.has(r.id+":"+r.contributor))continue;
  const old=rows.filter(x=>x.id===r.id),part=old.length===0?"points":old.length===1?"lines":null;
  if(part!==r.part||!part||old.length&&r.eventId<=old[0].eventId)continue;
  const e=shared.events?.find(e=>e.id===r.eventId);
  if(e&&(e.eventType!==(part==="points"?"starAtlasPoints":"starAtlasCompleted")||e.chartId!==r.id||e.part!==part||e.at!==r.at||e.placeId!=="observatory"||part==="lines"&&e.evidenceIds?.[0]!==old[0].eventId))continue;
  rows.push({id:r.id,part,contributor:r.contributor,at:r.at,eventId:r.eventId});events.add(r.eventId);keys.add(r.id+":"+r.contributor);
  if(rows.length>=8)break;
 }
 return rows;
}
function starAtlasView(shared,p){
 const rows=starAtlasRecords(shared),history=starChartHistory({minute:shared.minute,player:p}),near=landmarkNear(p,"observatory");
 const charts=STAR_CHARTS.map(s=>{const records=rows.filter(r=>r.id===s.id),mine=records.find(r=>r.contributor===p?.publicId),obs=history.find(r=>r.id===s.id),note=p?.starAtlasNotes?.[s.id],own=mine&&obs&&note?.part===mine.part&&note.worldEventId===mine.eventId&&note.observationEventId===obs.eventId&&Number.isSafeInteger(note.eventId)&&note.eventId>obs.eventId?{part:mine.part,eventId:note.eventId,observationEventId:obs.eventId}:null;
  return {id:s.id,count:records.length,mine:!!mine,observed:!!obs,observationEventId:obs?.eventId??null,own,canContribute:!!p?.publicId&&near&&!!obs&&!mine&&records.length<2,lastAt:records.at(-1)?.at??null,worldEventId:records.at(-1)?.eventId??null};
 });
 return {count:rows.length,total:8,complete:rows.length===8,near,charts};
}
// Only anonymous completed public artworks, with their public event IDs.
// The browser and public chat receive the projection, never contributor IDs.
function publishedStarAtlas(w){
 const source=Array.isArray(w?.starAtlasRecord)?starAtlasRecords(w).filter(r=>r.part==="lines").map(r=>({id:r.id,eventId:r.eventId,at:r.at})):Array.isArray(w?.starAtlas?.charts)?w.starAtlas.charts.filter(r=>r.count===2).map(r=>({id:r.id,eventId:r.worldEventId,at:r.lastAt})):[];
 const out=[],seen=new Set(),ids=new Set();
 for(const r of source){
  if(!STAR_CHARTS.some(s=>s.id===r.id)||seen.has(r.id)||ids.has(r.eventId)||!Number.isSafeInteger(r.eventId)||r.eventId<1||r.eventId>=1000000000||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute)continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.eventType!=="starAtlasCompleted"||e.at!==r.at||e.chartId!==r.id||e.placeId!=="observatory"||e.part!=="lines"))continue;
  out.push(r);seen.add(r.id);ids.add(r.eventId);
 }
 return out;
}
function residentAtlasHistory(w){
 const n=w?.npcs?.find(n=>n.id==="ye"),board=publishedStarAtlas(w),own=residentStarNotebook(w),out=[],seen=new Set(),ids=new Set();
 if(!n||!board.length||!own.length)return out;
 for(const m of Array.isArray(n.memory)?n.memory:[]){
  const a=board.find(r=>r.id===m?.chartId),b=own.find(r=>r.id===m?.chartId);
  if(!a||!b||seen.has(m.chartId)||ids.has(m.eventId)||m.type!=="residentAtlasAnnotated"||m.placeId!=="observatory"||m.minutes!==30||!Number.isSafeInteger(m.eventId)||m.eventId<=Math.max(a.eventId,b.eventId)||m.eventId>=1000000000||!Number.isSafeInteger(m.at)||m.at<Math.max(a.at,b.at)+30||m.at>w.minute||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot?.at!==m.at||m.evidenceIds?.length!==2||m.evidenceIds[0]!==a.eventId||m.evidenceIds[1]!==b.eventId||m.orientation!==b.orientation)continue;
  const e=w.events?.find(e=>e.id===m.eventId);
  if(e&&(e.eventType!=="residentAtlasAnnotated"||e.npcId!=="ye"||e.chartId!==m.chartId||e.at!==m.at||e.placeId!=="observatory"||e.minutes!==30||e.orientation!==b.orientation||e.evidenceIds?.length!==2||e.evidenceIds[0]!==a.eventId||e.evidenceIds[1]!==b.eventId))continue;
  out.push({id:m.chartId,at:m.at,eventId:m.eventId,boardId:a.eventId,ownId:b.eventId,orientation:b.orientation});seen.add(m.chartId);ids.add(m.eventId);
 }
 return out.sort((a,b)=>a.at-b.at||a.eventId-b.eventId).slice(0,4);
}
function residentAtlasNote(r){
 const s=STAR_CHARTS.find(s=>s.id===r.id);
 return s.title+"共有"+s.points.length+"个星点、"+s.edges.length+"条星线；公共展板为正向，与我的"+(r.orientation==="mirror"?"凌晨镜像":"正向")+"实测星谱对应。这是后来独立对照，不是与旅人同时观测或参与共绘。";
}
function residentAtlasQuery(q){return /共绘星图注记|共绘星谱|公共星图.*(?:研读|看过|注记|对照)|(?:研读|看过|注记|对照).*公共星图/.test(q);}
function starChartView(w){
 const c=climateAt(w?.minute),history=starChartHistory(w),spec=STAR_CHARTS.find(s=>s.season===c.season),record=history.find(r=>r.id===spec.id)||null;
 const available=starChartCondition(w?.minute),near=landmarkNear(w?.player,"observatory");
 return {spec,history,record,count:history.length,total:STAR_CHARTS.length,available,near,orientation:starChartOrientation(w?.minute??0),nextAt:nextStarChartTime(w?.minute,STAR_CHARTS.filter(s=>!history.some(r=>r.id===s.id)).map(s=>s.season))};
}
function natureCondition(spec,minute){
 if(!spec||!Number.isSafeInteger(minute)||minute<0)return false;
 const c=climateAt(minute),m=minute%1440,weather=Array.isArray(spec.weather)?spec.weather:[spec.weather];
 return weather.includes(c.weather)&&(!spec.tide||spec.tide==="low"&&coastTide(minute).low)&&(!spec.seasons||spec.seasons.includes(c.season))&&(spec.from<spec.to?m>=spec.from&&m<spec.to:m>=spec.from||m<spec.to);
}
// Original tiny points of light derived from the very same authoritative
// observation window. Frame changes are cosmetic; no random saved entities.
function gardenFireflies(minute,frame=0,reduced=false){
 if(!natureCondition(GARDEN_FIREFLY_NOTE,minute))return [];
 const p=MAP_CONFIG.places.garden,t=reduced||!Number.isFinite(frame)?0:frame/70;
 const anchors=[[-1.7,-.6],[-1.4,.8],[-.9,1.4],[-.5,-1.2],[.3,1.6],[.7,-1.3],[1.1,.7],[1.7,-.6],[2.1,.8],[.7,2]];
 return anchors.map(([dx,dy],i)=>({x:p.x+.5+dx+.24*Math.sin(t+i*1.23),y:p.y+.5+dy+.18*Math.cos(t*.74+i*1.91),light:.55+.4*(.5+.5*Math.sin(t*1.7+i*2.1))}));
}
// Snow illuminated by the four permanent plaza street lamps, not the
// multiplayer lantern objective. This field changes only cosmetic pixels.
function plazaSnowLights(minute,frame=0,reduced=false){
 if(!natureCondition(PLAZA_SNOW_NOTE,minute))return [];
 const t=reduced||!Number.isFinite(frame)?0:frame/12;
 return MAP_LAMPS.filter(([x,y])=>[9,14].includes(x)&&[6,13].includes(y)).map(([x,y],i)=>({
  x:x+15/32,y:y+12.5/32,
  flakes:Array.from({length:7},(_,j)=>({x:x+.5+Math.sin(j*2.19+i)*.74+.09*Math.sin(t+j),y:y+.5+((j*.31+t*.055+i*.43)%1.4+1.4)%1.4-.7,light:.65+.25*Math.sin(j*1.37+i+t*.45)}))
 }));
}
// Pools are drawn strictly within the existing impassable shoreline row.
// A deterministic cosmetic ripple shares the exact observation gate.
function coastMirrorPools(minute,frame=0,reduced=false){
 if(!natureCondition(COAST_MIRROR_NOTE,minute))return [];
 const t=reduced||!Number.isFinite(frame)?0:frame/18;
 return [41.5,44.5,47.5].map((x,i)=>({x,y:40.35,width:[26,30,24][i],glint:Math.round(4*Math.sin(t+i*1.9)),light:.65+.25*Math.cos(t+i*2.3)}));
}
// Original light details share the authoritative observation window.
function valleyNatureVisual(minute,frame=0,reduced=false){
 const t=reduced||!Number.isFinite(frame)?0:frame/24;
 const dew=natureCondition(VALLEY_DEW_NOTE,minute)?[[61,8],[62,8],[64,8],[65,8],[61,12],[61,13],[65,12],[65,13]].flatMap(([x,y],i)=>[0,1,2,3].map(k=>({x:x+(6+k*6)/32,y:y+(8+(k%2)*8)/32,alpha:.6+.35*Math.sin(t+i*1.1+k*.8)}))):[];
 const dusk=natureCondition(VALLEY_DUSK_NOTE,minute)?Array.from({length:8},(_,i)=>({x:64.5+(-39+i*7)/32,y:29.5+(-30+i*7)/32,width:Math.round(26+5*Math.cos(t+i*.9)),alpha:.55+.25*Math.sin(t*.5+i)})):[];
 return {dew,dusk};
}
// Original, fictional butterflies. Their current perch is a deterministic
// function of the authoritative game half-hour, so all visitors see the same
// individual. The small wing animation never changes the legal target tile.
const BUTTERFLY_SPECIES=Object.freeze([
 {id:"rosewing",title:"晴岚粉蝶",place:"flowerSlope",color:"#f3a9ce",edge:"#a85788",from:360,to:660,seasons:["spring","summer"],hint:"春夏 06:00–11:00",perches:[[61,8],[65,8],[65,12],[61,13]],note:"淡粉翅缘与花瓣相映，常停在晴岚野花间。"},
 {id:"jadewing",title:"松泉翠蝶",place:"spring",color:"#8ee0bc",edge:"#378c7c",from:540,to:960,seasons:["spring","summer","autumn"],hint:"春夏秋 09:00–16:00",perches:[[52,9],[52,11],[55,11],[57,10]],note:"青绿色小翅，沿着泉边松林换位。"},
 {id:"goldwing",title:"望涛金蝶",place:"waveDeck",color:"#f8d67b",edge:"#b67e39",from:780,to:1080,seasons:["spring","summer","autumn"],hint:"春夏秋 13:00–18:00",perches:[[61,27],[65,27],[65,31],[61,31]],note:"暖金色翅尖，喜欢溪谷南岸木台边的草地。"}
].map(s=>Object.freeze({...s,seasons:Object.freeze(s.seasons),perches:Object.freeze(s.perches.map(Object.freeze))})));
function butterflyAt(id,minute){
 const spec=BUTTERFLY_SPECIES.find(s=>s.id===id);
 if(!spec||!Number.isSafeInteger(minute)||minute<0)return null;
 const c=climateAt(minute),m=minute%1440;if(!spec.seasons.includes(c.season)||!["clear","cloud"].includes(c.weather)||m<spec.from||m>=spec.to)return null;
 const phase=(Math.floor(minute/30)+BUTTERFLY_SPECIES.indexOf(spec))%spec.perches.length,[x,y]=spec.perches[phase];return mapPassable(x,y)?{x,y,phase}:null;
}
function butterflyHistory(w){
 const rows=[],seen=new Set(),ids=new Set();
 for(const r of Array.isArray(w?.player?.butterflyNotes)?w.player.butterflyNotes:[]){
  const p=butterflyAt(r?.id,r?.at);
  if(!p||seen.has(r.id)||ids.has(r.eventId)||!Number.isSafeInteger(r.eventId)||r.eventId<1||r.at>w.minute||r.x!==p.x||r.y!==p.y||!mapPassable(r.playerX,r.playerY)||(mapRoute({x:r.playerX,y:r.playerY},p)?.length??Infinity)>2)continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.eventType!=="butterflyObserved"||e.speciesId!==r.id||e.at!==r.at||e.observedX!==p.x||e.observedY!==p.y||e.playerX!==r.playerX||e.playerY!==r.playerY))continue;
  rows.push({id:r.id,at:r.at,eventId:r.eventId,x:p.x,y:p.y,playerX:r.playerX,playerY:r.playerY});seen.add(r.id);ids.add(r.eventId);
 }
 return rows;
}
function butterflyView(w){
 const history=butterflyHistory(w);
 return {count:history.length,total:BUTTERFLY_SPECIES.length,complete:history.length===BUTTERFLY_SPECIES.length,history,entries:BUTTERFLY_SPECIES.map(s=>{
  const point=butterflyAt(s.id,w?.minute),record=history.find(r=>r.id===s.id)||null,route=point&&!record&&w.player?mapLegalRadiusRoute(w.player,point,2):null;
  return {...s,point,record,route,near:route?.length===0};
 })};
}
// Original atmospheric notes, not attributed to actual residents or players.
// A common game-clock tide determines their safe shore locations; each
// traveler's journal is independent so pickups never remove another's note.
const DRIFT_BOTTLES=Object.freeze([
 {id:"beacon",title:"归航微光",place:"lighthouse",label:"星潮灯塔西岸",x:19,y:39,note:"灯塔的光绕过海面，也照亮归途。愿你走累时，总有一盏灯等你。"},
 {id:"horizon",title:"海风纸页",place:"observatory",label:"观星台南岸",x:32,y:39,note:"白天望向海的尽头，夜晚抬头看星空。不急着抵达，路上的风也值得记住。"},
 {id:"reeds",title:"芦苇轻语",place:"reedbank",label:"月影芦苇滩东侧",x:46,y:39,note:"退潮后留下浅浅水镜，风轻轻划过芦苇。把这一刻留给下一位路过的旅人。"}
].map(Object.freeze));
// Five bridge lanes, west to east, sharing the authoritative map geometry.
const BRIDGE_WALK_NAMES=Object.freeze(["银杏桥","晨曦桥","晨风桥","松语桥","溪谷桥"]);
// Independent cooperative Lights Out-style puzzle. A move flips a cell and
// its orthogonal neighbors; both players alternate, no stakes or rewards.
const LIGHT_PUZZLE_SEEDS=Object.freeze([[0,2,4,8],[1,3,5,7],[0,4,6,8]].map(Object.freeze)),LIGHT_PUZZLE_LIMIT=12;
function lightPuzzleReplay(day,moves){
 if(!Number.isSafeInteger(day)||day<0||!Array.isArray(moves)||moves.length>LIGHT_PUZZLE_LIMIT)return null;
 const cells=Array(9).fill(true),flip=i=>{for(let j=0;j<9;j++)if(Math.abs(Math.floor(i/3)-Math.floor(j/3))+Math.abs(i%3-j%3)<=1)cells[j]=!cells[j]};
 for(const i of LIGHT_PUZZLE_SEEDS[day%LIGHT_PUZZLE_SEEDS.length])flip(i);
 for(const i of moves){if(!Number.isInteger(i)||i<0||i>8||cells.every(Boolean))return null;flip(i)}
 const result=cells.every(Boolean)?"solved":moves.length===LIGHT_PUZZLE_LIMIT?"retry":null;
 return {cells,result,turn:result?null:moves.length%2?"moon":"star"};
}
// The resident board is independent of player matches. Solve the current
// nine-light state by deterministic bounded search, never by inventing a win.
function residentLampNextMoves(day,moves){
 const board=lightPuzzleReplay(day,moves);if(!board||board.result)return [];
 const mask=board.cells.reduce((m,c,i)=>m|(c?1<<i:0),0),goal=511,flips=Array.from({length:9},(_,i)=>Array.from({length:9},(_,j)=>Math.abs(Math.floor(i/3)-Math.floor(j/3))+Math.abs(i%3-j%3)<=1?1<<j:0).reduce((m,v)=>m|v,0));
 const q=[{mask,path:[]}],seen=new Set([mask]);for(let i=0;i<q.length;i++){const p=q[i];if(p.mask===goal)return p.path.slice(0,2);for(let j=0;j<9;j++){const next=p.mask^flips[j];if(!seen.has(next)){seen.add(next);q.push({mask:next,path:[...p.path,j]})}}}
 return [];
}
function residentLampOpen(w){return Number.isSafeInteger(w?.residentLampOpenedAt)&&w.residentLampOpenedAt>=0&&w.residentLampOpenedAt<=w.minute}
function residentLampAt(w,n){
 const p=MAP_CONFIG.places.plaza;
 return !!n&&WITNESS_IDS.includes(n.id)&&mapPassable(n.x,n.y)&&Math.abs(n.x-p.x)+Math.abs(n.y-p.y)<=2&&n.location==="plaza"&&!n.destination&&!n.recovery&&["wander","read","socialize"].includes(n.action)&&!w.conversation?.participants.some(r=>r.id===n.id)&&w.hobbyTrip?.id!==n.id;
}
// An optional third resident is a witness only if present from the
// actual opening to the actual solved tick, never a puzzle participant.
function residentLampWatcherAt(w,n){return residentLampAt(w,n)&&n.energy>=25&&residentSatiety(n)>=25}
function residentLampWatcherRecord(w,r,start=null,end=null){
 const p=r?.watcher;
 if(!p||!Array.isArray(r.ids)||r.ids.includes(p.id)||!WITNESS_IDS.includes(p.id)||!w.npcs.some(n=>n.id===p.id)||!mapPassable(p.x,p.y)||Math.abs(p.x-12)+Math.abs(p.y-10)>2)return null;
 const same=e=>e.watcher?.id===p.id&&e.watcher.x===p.x&&e.watcher.y===p.y;
 if(start&&!same(start)||end&&!same(end))return null;
 return {id:p.id,x:p.x,y:p.y};
}
function validResidentLampPair(w,r){
 return residentLampOpen(w)&&r&&Array.isArray(r.ids)&&r.ids.length===2&&r.ids[0]!==r.ids[1]&&r.ids.every(id=>WITNESS_IDS.includes(id)&&w.npcs.some(n=>n.id===id))&&Number.isSafeInteger(r.day)&&r.day>=0&&Number.isSafeInteger(r.startedAt)&&r.startedAt>=w.residentLampOpenedAt&&r.startedAt<=w.minute&&Math.floor(r.startedAt/1440)===r.day&&Number.isSafeInteger(r.startId)&&r.startId>0&&r.startId<1000000000;
}
function residentLampActive(w){
 const r=w?.residentLampGame;if(!validResidentLampPair(w,r)||!Array.isArray(r.moves)||r.moves.length!==2||!lightPuzzleReplay(r.day,r.moves)||lightPuzzleReplay(r.day,r.moves).result||r.startedAt!==w.minute||!Array.isArray(r.positions)||r.positions.length!==2||r.positions.some((p,i)=>p.id!==r.ids[i]||!mapPassable(p.x,p.y)||Math.abs(p.x-12)+Math.abs(p.y-10)>2))return null;
 const e=w.events?.find(e=>e.id===r.startId);if(e&&(e.eventType!=="residentLampGameStarted"||e.at!==r.startedAt||e.npcIds?.join("|")!==r.ids.join("|")||e.moves?.join("|")!==r.moves.join("|")||!r.positions.every((p,i)=>e.positions?.[i]?.id===p.id&&e.positions[i].x===p.x&&e.positions[i].y===p.y)))return null;
 const candidate=residentLampWatcherRecord(w,r,e),observer=candidate&&w.npcs.find(n=>n.id===candidate.id),watcher=observer&&residentLampWatcherAt(w,observer)&&observer.x===candidate.x&&observer.y===candidate.y?candidate:null;return {...r,watcher,board:lightPuzzleReplay(r.day,r.moves)};
}
function residentLampHistory(w){
 const out=[],days=new Set(),ids=new Set();
 for(const r of Array.isArray(w?.residentLampHistory)?w.residentLampHistory:[]){
  if(!validResidentLampPair(w,r)||days.has(r.day)||ids.has(r.eventId)||!Number.isSafeInteger(r.at)||r.at!==r.startedAt+30||r.at>w.minute||Math.floor(r.at/1440)!==r.day||!Number.isSafeInteger(r.eventId)||r.eventId<=r.startId||r.eventId>=1000000000||!Array.isArray(r.moves)||r.moves.length!==4||lightPuzzleReplay(r.day,r.moves)?.result!=="solved"||!Array.isArray(r.positions)||r.positions.length!==2||r.positions.some((p,i)=>p.id!==r.ids[i]||!mapPassable(p.x,p.y)||Math.abs(p.x-12)+Math.abs(p.y-10)>2))continue;
  const start=w.events?.find(e=>e.id===r.startId),end=w.events?.find(e=>e.id===r.eventId);
  if(start&&(start.eventType!=="residentLampGameStarted"||start.at!==r.startedAt||start.npcIds?.join("|")!==r.ids.join("|")||start.moves?.join("|")!==r.moves.slice(0,2).join("|")||!r.positions.every((p,i)=>start.positions?.[i]?.id===p.id&&start.positions[i].x===p.x&&start.positions[i].y===p.y))||end&&(end.eventType!=="residentLampGameSolved"||end.at!==r.at||end.npcIds?.join("|")!==r.ids.join("|")||end.moves?.join("|")!==r.moves.join("|")||end.evidenceIds?.[0]!==r.startId||!r.positions.every((p,i)=>end.positions?.[i]?.id===p.id&&end.positions[i].x===p.x&&end.positions[i].y===p.y)))continue;
  out.push({ids:r.ids.slice(),day:r.day,startedAt:r.startedAt,startId:r.startId,positions:r.positions.map(p=>({...p})),moves:r.moves.slice(),at:r.at,eventId:r.eventId,...(residentLampWatcherRecord(w,r,start,end)?{watcher:residentLampWatcherRecord(w,r,start,end)}:{})});days.add(r.day);ids.add(r.eventId);
 }
 return out.sort((a,b)=>b.at-a.at).slice(0,7);
}
// Only a canonical, currently valid two-move session is a live scene.
// A finished or cancelled game is never projected as a live map marker.
function residentLampLiveView(w){
 const r=residentLampActive(w);if(!r||!r.positions.every((p,i)=>{const n=w.npcs.find(n=>n.id===r.ids[i]);return residentLampAt(w,n)&&n.x===p.x&&n.y===p.y}))return null;
 return {ids:r.ids.slice(),positions:r.positions.map(p=>({...p})),startId:r.startId,at:r.startedAt,lit:r.board.cells.filter(Boolean).length,moves:r.moves.slice(),cells:r.board.cells.slice()};
}
function residentLampPresenceView(presence,now,hidden=false){
 const v=presence?.residentLampLive;
 if(hidden||!Number.isFinite(now)||!Number.isFinite(presence?.receivedAt)||now<presence.receivedAt||now-presence.receivedAt>5000||!v||v.at!==presence.worldMinute||!Number.isSafeInteger(v.at)||v.at<0||!Number.isSafeInteger(v.startId)||v.startId<=0||v.startId>=1000000000||!Array.isArray(v.ids)||v.ids.length!==2||v.ids[0]===v.ids[1]||!v.ids.every(id=>WITNESS_IDS.includes(id))||!Array.isArray(v.positions)||v.positions.length!==2||v.positions.some((p,i)=>p.id!==v.ids[i]||!mapPassable(p.x,p.y)||Math.abs(p.x-12)+Math.abs(p.y-10)>2)||!Array.isArray(v.moves)||v.moves.length!==2)return null;
 const board=lightPuzzleReplay(Math.floor(v.at/1440),v.moves);if(!board||board.result||v.lit!==board.cells.filter(Boolean).length||!Array.isArray(v.cells)||v.cells.length!==9||v.cells.some((c,i)=>c!==board.cells[i]))return null;
 return {ids:v.ids.slice(),positions:v.positions.map(p=>({id:p.id,x:p.x,y:p.y})),startId:v.startId,at:v.at,lit:v.lit,moves:v.moves.slice(),cells:board.cells};
}
function residentLampReplayView(w,eventId,ply){
 if(!Number.isSafeInteger(eventId)||!Number.isInteger(ply)||ply<0||ply>4)return null;
 const r=residentLampHistory(w).find(r=>r.eventId===eventId);if(!r)return null;
 const board=lightPuzzleReplay(r.day,r.moves.slice(0,ply));if(!board)return null;
 const step=ply?{residentId:r.ids[(ply-1)%2],cell:r.moves[ply-1],at:ply<=2?r.startedAt:r.at,eventId:ply<=2?r.startId:r.eventId}:null;
 return {eventId:r.eventId,startId:r.startId,ids:r.ids.slice(),at:r.at,startedAt:r.startedAt,ply,total:r.moves.length,step,cells:board.cells.slice(),lit:board.cells.filter(Boolean).length,solved:board.result==="solved"};
}
function residentLampView(w){
 const opened=residentLampOpen(w),active=residentLampActive(w),history=residentLampHistory(w),path=w.player?mapLegalRadiusRoute(w.player,MAP_CONFIG.places.plaza,3):null;
 return {opened,active,history,path,near:path?.length===0,board:active?.board||lightPuzzleReplay(Math.floor(w.minute/1440),[]),readyResidents:opened?w.npcs.filter(n=>residentLampAt(w,n)).map(n=>n.id):[]};
}
// Same-night physical streetlamp inspection; the actual lamps already exist
// in MAP_LAMPS. Inspections never change shared lighting or NPC behavior.
const LAMP_PATROL=Object.freeze([
 Object.freeze({id:"plaza",name:"广场东南街灯",x:14,y:13}),
 Object.freeze({id:"bridge",name:"晨曦桥北岸街灯",x:28,y:20}),
 Object.freeze({id:"meadow",name:"晨风花径街灯",x:43,y:31})
]);
function lampPatrolNight(at){
 if(!Number.isSafeInteger(at)||at<0)return null;
 const day=Math.floor(at/1440),minute=at%1440;
 return minute>=1140?day:minute<270&&day>0?day-1:null;
}
function lampPatrolChecks(w,raw){
 if(!raw||!Number.isSafeInteger(raw.night)||raw.night<0)return [];
 const out=[],seen=new Set(),ids=new Set();
 for(const r of Array.isArray(raw.checks)?raw.checks:[]){
  const p=LAMP_PATROL.find(p=>p.id===r?.id);
  if(!p||seen.has(r.id)||ids.has(r.eventId)||lampPatrolNight(r.at)!==raw.night||r.at>w.minute||!Number.isSafeInteger(r.eventId)||r.eventId<1||r.eventId<=(out.at(-1)?.eventId??0)||r.at<(out.at(-1)?.at??-1)||!mapPassable(r.playerX,r.playerY)||Math.abs(r.playerX-p.x)+Math.abs(r.playerY-p.y)>1)continue;
  const e=w.events?.find(e=>e.id===r.eventId);if(e&&(e.eventType!=="lampPatrolChecked"||e.at!==r.at||e.lampId!==p.id||e.night!==raw.night||e.playerX!==r.playerX||e.playerY!==r.playerY))continue;
  out.push({id:p.id,at:r.at,eventId:r.eventId,playerX:r.playerX,playerY:r.playerY});seen.add(r.id);ids.add(r.eventId);
 }
 return out.slice(0,LAMP_PATROL.length);
}
function lampPatrolReports(w){
 const out=[],seen=new Set(),ids=new Set();
 for(const r of Array.isArray(w?.player?.lampPatrolReports)?w.player.lampPatrolReports:[]){
  const checks=lampPatrolChecks(w,r);
  if(!r||checks.length!==LAMP_PATROL.length||seen.has(r.night)||ids.has(r.eventId)||lampPatrolNight(r.at)!==r.night||r.at>w.minute||r.at<checks.at(-1).at||!Number.isSafeInteger(r.eventId)||r.eventId<=checks.at(-1).eventId||!mapPassable(r.playerX,r.playerY)||(mapRoute({x:r.playerX,y:r.playerY},MAP_CONFIG.places.workshop)?.length??Infinity)>3)continue;
  const e=w.events?.find(e=>e.id===r.eventId);if(e&&(e.eventType!=="lampPatrolReported"||e.at!==r.at||e.night!==r.night||e.playerX!==r.playerX||e.playerY!==r.playerY||e.evidenceIds?.length!==checks.length||!checks.every((c,i)=>e.evidenceIds[i]===c.eventId)))continue;
  out.push({night:r.night,at:r.at,eventId:r.eventId,playerX:r.playerX,playerY:r.playerY,checks});seen.add(r.night);ids.add(r.eventId);
 }
 return out.sort((a,b)=>b.night-a.night).slice(0,7);
}
function lampPatrolView(w){
 const night=lampPatrolNight(w.minute),reports=lampPatrolReports(w),complete=night!==null&&reports.find(r=>r.night===night)||null;
 const active=night!==null&&w.player?.lampPatrol?.night===night?w.player.lampPatrol:null,checks=complete?.checks||lampPatrolChecks(w,active),reportRoute=checks.length===3&&!complete&&w.player?mapLegalRadiusRoute(w.player,MAP_CONFIG.places.workshop,3):null;
 return {night,reports,complete,checks,count:checks.length,reportRoute,reportReady:night!==null&&reportRoute?.length===0,entries:LAMP_PATROL.map(p=>{const record=checks.find(r=>r.id===p.id),route=night!==null&&!complete&&!record&&w.player?mapLegalRadiusRoute(w.player,p,1):null;return {...p,record,route,ready:route?.length===0}})};
}
function bridgeWalkLane(p){return p&&Number.isInteger(p.x)&&[20,21,22,23].includes(p.y)?MAP_CONFIG.bridges.findIndex(x=>p.x>=x&&p.x<x+3):-1}
// A fictional, discrete water-ripple game. No real-world throwing physics.
const RIVER_SKIP_SITES=Object.freeze([{id:"west",name:"西岸浅湾",x:4,y:20},{id:"middle",name:"中段长滩",x:25,y:20},{id:"east",name:"东境窄溪",x:58,y:23}].map(Object.freeze));
const RIVER_SKIP_STYLES=Object.freeze({short:Object.freeze([1,1,1]),medium:Object.freeze([2,2,1,1]),long:Object.freeze([4,3,2,1,1])});
const RIVER_SKIP_NAMES=Object.freeze({short:"轻档",medium:"中档",long:"长档"});
function riverSkipSimulation(id,direction,style){
 const s=RIVER_SKIP_SITES.find(r=>r.id===id);
 if(!s||!["east","west"].includes(direction)||typeof style!=="string"||!Object.hasOwn(RIVER_SKIP_STYLES,style))return null;
 const basin=MAP_CONFIG.river.find(([a,b,c,d])=>s.x>=a&&s.x<=c&&(s.y===b-1||s.y===d+1));
 if(!basin)return null;
 const [a,b,c,d]=basin,sign=direction==="east"?1:-1,points=[];let x=s.x;
 for(const [i,gap] of RIVER_SKIP_STYLES[style].entries()){
  x+=gap*sign;const y=(s.y===b-1?i%2===0?b:d:i%2===0?d:b);
  // Stop at the *first* boundary, even when a following tile across a bridge is water.
  if(x<a||x>c||mapPassable(x,y))break;points.push({x,y});
 }
 const distance=points.length?Math.abs(points.at(-1).x-s.x):0;
 return {points,distance,score:points.length*10+distance,count:points.length};
}
function riverSkipRecord(w,id,key){
 const r=w?.player?.riverSkipScores?.[id]?.[key],s=RIVER_SKIP_SITES.find(v=>v.id===id);
 if(!r||!s||r.id!==id||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute||!Number.isSafeInteger(r.eventId)||r.eventId<=0||r.eventId>w.seq||r.x!==s.x||r.y!==s.y)return null;
 const result=riverSkipSimulation(id,r.direction,r.style);if(!result||r.score!==result.score)return null;
 const e=w.events?.find(e=>e.id===r.eventId);if(e&&(e.eventType!=="riverSkip"||e.at!==r.at||e.siteId!==id||e.direction!==r.direction||e.style!==r.style||e.score!==result.score||e.playerX!==s.x||e.playerY!==s.y))return null;
 return {id:r.id,at:r.at,eventId:r.eventId,direction:r.direction,style:r.style,x:r.x,y:r.y,...result};
}
function riverSkipView(w){
 return RIVER_SKIP_SITES.map(s=>({...s,route:w?.player?mapRoute(w.player,s):null,ready:w?.player?.x===s.x&&w?.player?.y===s.y,last:riverSkipRecord(w,s.id,"last"),best:riverSkipRecord(w,s.id,"best")}));
}
// The east-valley route is scored by real legal grid steps, not elapsed
// real time. Checkpoints can be visited in any order; the start is exact.
const EAST_RUN_START="spring",EAST_RUN_POINTS=Object.freeze(["flowerSlope","waveDeck","forest"]);
let eastRunMinimumCache;
function eastRunMinimum(){
 if(eastRunMinimumCache!==undefined)return eastRunMinimumCache;
 const points=MAP_CONFIG.places,legs=new Map(),ids=[EAST_RUN_START,...EAST_RUN_POINTS];
 for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const a=ids[i],b=ids[j],d=mapRoute(points[a],points[b])?.length??Infinity;legs.set(a+":"+b,d);legs.set(b+":"+a,d)}
 let best=Infinity;
 for(const a of EAST_RUN_POINTS)for(const b of EAST_RUN_POINTS.filter(x=>x!==a)){const c=EAST_RUN_POINTS.find(x=>x!==a&&x!==b);best=Math.min(best,legs.get(EAST_RUN_START+":"+a)+legs.get(a+":"+b)+legs.get(b+":"+c)+legs.get(c+":"+EAST_RUN_START))}
 return eastRunMinimumCache=best;
}
function eastRunStepsValid(r){
 return r&&Number.isSafeInteger(r.steps)&&r.steps>=0&&r.steps<=1000000&&Array.isArray(r.checks)&&r.checks.length<=3&&r.checks.every((c,i)=>EAST_RUN_POINTS.includes(c.id)&&Number.isSafeInteger(c.step)&&c.step> (r.checks[i-1]?.step||0)&&c.step<=r.steps)&&new Set(r.checks.map(c=>c.id)).size===r.checks.length;
}
function eastRunActive(w){
 const r=w?.player?.eastRun;
 return eastRunStepsValid(r)&&Number.isSafeInteger(r.startedAt)&&r.startedAt>=0&&r.startedAt<=w.minute&&Number.isSafeInteger(r.startId)&&r.startId>0?r:null;
}
function eastRunResult(w,key){
 const r=w?.player?.[key];
 if(!eastRunStepsValid(r)||r.checks.length!==3||r.steps<eastRunMinimum()||r.steps<=r.checks[2].step||!Number.isSafeInteger(r.startedAt)||r.startedAt<0||!Number.isSafeInteger(r.at)||r.at<r.startedAt||r.at>w.minute||!Number.isSafeInteger(r.startId)||r.startId<=0||!Number.isSafeInteger(r.eventId)||r.eventId<=r.startId)return null;
 const e=w.events?.find(e=>e.id===r.eventId);
 if(e&&(e.eventType!=="eastRunCompleted"||e.at!==r.at||e.steps!==r.steps||e.evidenceIds?.[0]!==r.startId||JSON.stringify(e.checks)!==JSON.stringify(r.checks)))return null;
 return r;
}
function eastRunView(w){
 const a=eastRunActive(w),start=MAP_CONFIG.places[EAST_RUN_START],p=w?.player;
 return {active:a,atStart:p?.x===start.x&&p?.y===start.y,minimum:eastRunMinimum(),last:eastRunResult(w,"eastRunLast"),best:eastRunResult(w,"eastRunBest"),points:EAST_RUN_POINTS.map(id=>({id,point:MAP_CONFIG.places[id],check:a?.checks.find(c=>c.id===id)||null}))};
}
function bridgeWalkOpen(w){return Number.isSafeInteger(w?.player?.bridgeWalkOpenedAt)&&w.player.bridgeWalkOpenedAt>=0&&w.player.bridgeWalkOpenedAt<=w.minute}
function bridgeWalkHistory(w){
 if(!bridgeWalkOpen(w))return [];
 const out=[],seen=new Set(),ids=new Set();
 for(const r of Array.isArray(w.player.bridgeWalkStamps)?w.player.bridgeWalkStamps:[]){
  const x=MAP_CONFIG.bridges[r?.bridge],north=r?.direction==="south",south=r?.direction==="north";
  if(!Number.isInteger(r?.bridge)||!Number.isInteger(x)||seen.has(r.bridge)||ids.has(r.eventId)||!north&&!south||!Number.isSafeInteger(r.at)||r.at>w.minute||!Number.isSafeInteger(r.enteredAt)||r.enteredAt<w.player.bridgeWalkOpenedAt||r.enteredAt>r.at||!Number.isSafeInteger(r.eventId)||r.eventId<1||!Number.isInteger(r.fromX)||r.fromX<x||r.fromX>x+2||!Number.isInteger(r.toX)||r.toX<x||r.toX>x+2)continue;
  const e=w.events?.find(e=>e.id===r.eventId);if(e&&(e.eventType!=="bridgeWalkCrossed"||e.at!==r.at||e.bridge!==r.bridge||e.direction!==r.direction||e.fromX!==r.fromX||e.toX!==r.toX))continue;
  out.push({bridge:r.bridge,direction:r.direction,at:r.at,enteredAt:r.enteredAt,fromX:r.fromX,toX:r.toX,eventId:r.eventId});seen.add(r.bridge);ids.add(r.eventId);
 }
 return out.slice(0,MAP_CONFIG.bridges.length);
}
function bridgeWalkPending(w,from=w?.player){
 const r=w?.player?.bridgeWalkPending,x=MAP_CONFIG.bridges[r?.bridge];
 if(!bridgeWalkOpen(w)||!r||!Number.isInteger(x)||!["north","south"].includes(r.side)||!Number.isSafeInteger(r.enteredAt)||r.enteredAt<w.player.bridgeWalkOpenedAt||r.enteredAt>w.minute||!Number.isInteger(r.fromX)||r.fromX<x||r.fromX>x+2||!from||![21,22].includes(from.y)||bridgeWalkLane(from)!==r.bridge||r.lastX!==from.x||r.lastY!==from.y)return null;
 return {...r};
}
function bridgeWalkView(w){
 const opened=bridgeWalkOpen(w),history=bridgeWalkHistory(w),pending=bridgeWalkPending(w),p=w.player,lane=bridgeWalkLane(p);
 const side=p.y<=21?"north":"south";
 return {opened,history,pending,count:history.length,total:MAP_CONFIG.bridges.length,entries:MAP_CONFIG.bridges.map((x,i)=>{
  const record=history.find(r=>r.bridge===i)||null,actualSide=pending?.bridge===i?pending.side:side,entry={x:x+1,y:actualSide==="north"?20:23},exit={x:x+1,y:actualSide==="north"?23:20},ready=lane===i&&(p.y===entry.y||pending?.bridge===i),route=opened&&!record&&!ready?mapRoute(p,entry):null;
  return {bridge:i,name:BRIDGE_WALK_NAMES[i],record,entry,exit,side:actualSide,ready,route};
 })};
}
function driftBottleAt(minute){
 if(!Number.isSafeInteger(minute)||minute<0||!coastTide(minute).low)return null;
 const day=Math.floor(minute/1440),s=DRIFT_BOTTLES[day%DRIFT_BOTTLES.length];
 return mapPassable(s.x,s.y)?{id:s.id,day,x:s.x,y:s.y,place:s.place}:null;
}
function driftBottleHistory(w){
 const rows=[],seen=new Set(),ids=new Set();
 for(const r of Array.isArray(w?.player?.driftBottleNotes)?w.player.driftBottleNotes:[]){
  const p=driftBottleAt(r?.at);
  if(!p||p.id!==r.id||seen.has(r.id)||ids.has(r.eventId)||!Number.isSafeInteger(r.eventId)||r.eventId<1||r.at>w.minute||r.x!==p.x||r.y!==p.y||!mapPassable(r.playerX,r.playerY)||(mapRoute({x:r.playerX,y:r.playerY},p)?.length??Infinity)>2)continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.eventType!=="driftBottleFound"||e.bottleId!==r.id||e.at!==r.at||e.placeId!==p.place||e.observedX!==p.x||e.observedY!==p.y||e.playerX!==r.playerX||e.playerY!==r.playerY))continue;
  rows.push({id:r.id,at:r.at,eventId:r.eventId,x:p.x,y:p.y,playerX:r.playerX,playerY:r.playerY});seen.add(r.id);ids.add(r.eventId);
 }
 return rows.sort((a,b)=>a.at-b.at).slice(0,3);
}
function driftBottleView(w){
 const history=driftBottleHistory(w),point=driftBottleAt(w.minute),record=point&&history.find(r=>r.id===point.id),route=point&&!record&&w.player?mapLegalRadiusRoute(w.player,point,2):null;
 let next=null;const day=Math.floor(w.minute/1440);
 for(let d=day;d<=day+6;d++){
  const s=DRIFT_BOTTLES[d%3],from=d*1440+(d%2===0?360:900),to=from+240,at=Math.max(from,w.minute);
  if(at<to&&!history.some(r=>r.id===s.id)){next={id:s.id,at};break}
 }
 return {history,count:history.length,total:3,point,record,route,near:route?.length===0,next};
}
function natureHistory(player){
 const rows=Array.isArray(player?.natureNotes)?player.natureNotes:[],seen=new Set(),history=[];
 for(const r of rows){
  const spec=r&&NATURE_NOTES.find(s=>s.id===r.id);
  if(!spec||seen.has(r.id)||!Number.isSafeInteger(r.eventId)||r.eventId<1||!natureCondition(spec,r.at))continue;
  const c=climateAt(r.at);seen.add(r.id);history.push({id:r.id,at:r.at,eventId:r.eventId,weather:c.weather,season:c.season,...(spec.tide?{tide:"low"}:{})});
 }
 return history;
}
// A voluntary side trip while a real summer fish line is locked.
function summerFishingOuting(w){
 const f=fishingView(w);if(f.item!=="summerGlow")return null;
 const back=mapLegalRadiusRoute(w.player,FISHING.pond,3),garden=mapLegalRadiusRoute(w.player,MAP_CONFIG.places.garden,3);
 const collected=natureHistory(w.player).some(r=>r.id===GARDEN_FIREFLY_NOTE.id),available=natureCondition(GARDEN_FIREFLY_NOTE,w.minute);
 const canVisit=f.stage==="waiting"&&available&&!collected&&garden!==null;
 return {stage:f.stage,remaining:f.remaining,readyAt:f.readyAt,collected,available,canVisit,garden,back};
}
function natureView(w){
 const history=natureHistory(w?.player),seen=new Map(history.map(r=>[r.id,r]));
 return {count:history.length,total:NATURE_NOTES.length,classicComplete:NATURE_NOTES.slice(0,5).every(s=>seen.has(s.id)),forestComplete:NATURE_NOTES.slice(0,7).every(s=>seen.has(s.id)),coastComplete:NATURE_NOTES.slice(0,8).every(s=>seen.has(s.id)),fireflyComplete:NATURE_NOTES.slice(0,9).every(s=>seen.has(s.id)),snowlightComplete:NATURE_NOTES.slice(0,10).every(s=>seen.has(s.id)),mirrorComplete:NATURE_NOTES.slice(0,11).every(s=>seen.has(s.id)),valleyComplete:[VALLEY_DEW_NOTE,VALLEY_DUSK_NOTE].every(s=>seen.has(s.id)),complete:history.length===NATURE_NOTES.length,history,
  entries:NATURE_NOTES.map(s=>({...s,name:MAP_CONFIG.places[s.place].name,record:seen.get(s.id)||null,available:natureCondition(s,w?.minute),near:landmarkNear(w?.player,s.place)}))};
}

// An optional four-season collection of original town celebrations. Every
// stamp costs one real item, records an actual visit, and survives future years.
const SEASON_FAIRS=Object.freeze([
 Object.freeze({id:"spring",icon:"🌷",name:"春芽花会",place:"plaza",item:"sunroot",tab:"farm"}),
 Object.freeze({id:"summer",icon:"🌊",name:"夏汐水岸会",place:"harbor",item:"moonbass",tab:"fish"}),
 Object.freeze({id:"autumn",icon:"🍂",name:"秋实集市",place:"market",item:"starberryTart",tab:"bag"}),
 Object.freeze({id:"winter",icon:"❄",name:"冬暖炉边会",place:"cafe",item:"riverSoup",tab:"bag"})
]);
function fairCondition(id,minute){
 if(!Number.isSafeInteger(minute)||minute<0)return false;
 const c=climateAt(minute);return c.season===id&&c.seasonDay>=c.seasonDays-1;
}
function fairHistory(player){
 const seen=new Set(),history=[];
 for(const r of Array.isArray(player?.seasonFairs)?player.seasonFairs:[]){
  const spec=r&&SEASON_FAIRS.find(s=>s.id===r.id);
  if(!spec||seen.has(r.id)||r.item!==spec.item||!fairCondition(r.id,r.at)||!Number.isSafeInteger(r.eventId)||r.eventId<1)continue;
  seen.add(r.id);history.push({id:r.id,item:r.item,at:r.at,eventId:r.eventId});
 }
 return history;
}
function fairView(w){
 const history=fairHistory(w?.player),c=climateAt(w?.minute),seen=new Map(history.map(r=>[r.id,r]));
 const entries=SEASON_FAIRS.map(s=>({...s,record:seen.get(s.id)||null,open:fairCondition(s.id,w?.minute),near:landmarkNear(w?.player,s.place),held:w?.player?.inventory?.[s.item]||0,placeName:MAP_CONFIG.places[s.place].name}));
 return {history,entries,count:history.length,total:SEASON_FAIRS.length,current:entries.find(s=>s.id===c.season),daysUntil:Math.max(0,c.seasonDays-1-c.seasonDay)};
}

// Resident participation is independent of personal traveler contributions.
function residentFairHistory(n){
 const seen=new Set(),out=[];
 for(const r of Array.isArray(n?.fairVisits)?n.fairVisits:[]){
  const s=r&&SEASON_FAIRS.find(f=>f.id===r.id);
  if(!s||seen.has(r.id)||!Number.isSafeInteger(r.eventId)||r.eventId<1||!fairCondition(s.id,r.at)||!fairCondition(s.id,r.at-30))continue;
  seen.add(r.id);out.push({id:r.id,at:r.at,eventId:r.eventId});
 }
 return out;
}
function residentFairAt(n,s){
 const p=s&&MAP_CONFIG.places[s.place];
 return !!(p&&n&&!n.destination&&!n.recovery&&n.location===s.place&&n.x===p.x&&n.y===p.y&&["wander","socialize","read"].includes(n.action));
}
function residentFairView(w,id){
 const s=SEASON_FAIRS.find(f=>f.id===id);if(!s)return null;
 const c=climateAt(w?.minute),open=fairCondition(id,w?.minute);
 const participants=(w?.npcs||[]).map(n=>{
  const record=residentFairHistory(n).find(r=>r.id===id&&climateAt(r.at).year===c.year)||null;
  return {id:n.id,name:n.name,record,onSite:open&&residentFairAt(n,s)};
 }).filter(n=>n.record||n.onSite);
 return {id,year:c.year,open,participants,completed:participants.filter(n=>n.record).length};
}

// The seasonal exchange album stores only a real completed greeting or
// conversation, with its two prior resident attendance receipts.
function fairSocialHistory(w){
 const ids=new Set(),rows=[];
 for(const r of Array.isArray(w?.fairSocial)?w.fairSocial:[]){
  const s=r&&SEASON_FAIRS.find(f=>f.id===r.id);
  if(!s||ids.has(r.id)||!fairCondition(r.id,r.at)||!["greeting","conversation"].includes(r.kind)||!Number.isSafeInteger(r.eventId)||r.eventId<1||
   !Array.isArray(r.evidenceIds)||r.evidenceIds.length!==2||new Set(r.evidenceIds).size!==2||!r.evidenceIds.every(i=>Number.isSafeInteger(i)&&i>0&&i<r.eventId)||
   !Array.isArray(r.lines)||r.lines.length!==2||new Set(r.lines.map(l=>l?.id)).size!==2||!r.lines.every(l=>l&&typeof l.id==="string"&&typeof l.name==="string"&&typeof l.text==="string"&&l.text.length>0&&l.text.length<=60))continue;
  ids.add(r.id);rows.push({id:r.id,at:r.at,eventId:r.eventId,kind:r.kind,evidenceIds:r.evidenceIds.slice(),lines:r.lines.map(l=>({id:l.id,name:l.name,text:l.text}))});
 }
 return rows;
}
function fairSocialView(w,id){
 return fairSocialHistory(w).find(r=>r.id===id&&climateAt(r.at).year===climateAt(w?.minute).year)||null;
}

// In-game, fictional letters. Fixed original text and conditions grounded in
// the current player's authenticated game save. No external mail or messages.
const TOWN_LETTERS=Object.freeze([
 Object.freeze({id:"welcome-post",sender:"post",title:"欢迎来到星灯小镇",condition:"初次来到星光邮局即可领取",text:"亲爱的旅行者：欢迎来到星灯小镇！我是小邮，负责这里的邮路。沿着广场的小路去图书馆、画室或者花径走走吧。把喜欢的地方印在旅行图鉴里，慢慢熟悉这里的生活。有新的小镇来信记得来邮局看看。"}),
 Object.freeze({id:"book-thanks",sender:"bai",title:"故事集的一封感谢信",condition:"完成归还星光故事集的主线任务",text:"亲爱的旅行者：谢谢你把《星光故事集》送到了橙璃手中。书里的故事又多了一位分享者，我也记得你的帮助。等你路过月影图书馆，我们可以继续聊聊喜欢的故事。"}),
 Object.freeze({id:"moonflower-note",sender:"ye",title:"来自观星台的日记便笺",condition:"完成夜铃的月光标本故事",text:"亲爱的旅行者：那朵月光花已经留在我的观星日记里。这份标本让我想起我们共同完成的故事。谢谢你愿意在小镇的夜空下留下这样一份心意。"}),
 Object.freeze({id:"atelier-note",sender:"hui",title:"画室的一张小小邀请",condition:"收集彩云画室的地标印章",text:"亲爱的旅行者：你的旅行图鉴里已经有了彩云画室的印章。下次路过，可以再来这里看看小镇的色彩。愿你也把喜欢的风景记在自己的画册里。"}),
 Object.freeze({id:"qing-friend",sender:"qing",title:"青禾的花笺",condition:"与青禾好感达到20，并实际赠送过风铃花",friendship:Object.freeze({threshold:20,item:"windflower"}),text:"亲爱的旅行者：谢谢你送来的风铃花。这份心意让我想到果园里慢慢长大的花，也让我期待下一次相遇。愿你的田地里总有新芽，累了就来果园歇一会儿。"}),
 Object.freeze({id:"mi-friend",sender:"mi",title:"蜜芽的甜点便笺",condition:"与蜜芽好感达到20，并实际赠送过星莓挞",friendship:Object.freeze({threshold:20,item:"starberryTart"}),text:"亲爱的旅行者：收到你送来的星莓挞，我很开心。平时总是我给别人准备点心，这次也体会到了你的心意。下次来到面包房，欢迎和我聊聊你喜欢的味道。"}),
 Object.freeze({id:"cheng-friend",sender:"cheng",title:"橙璃的一盏茶",condition:"与橙璃好感达到20，并实际赠送过星莓茶",friendship:Object.freeze({threshold:20,item:"starberryTea"}),text:"亲爱的旅行者：谢谢你送来的星莓茶。看到这份茶礼，我觉得在小镇结识朋友本身也是一种收获。下次路过咖啡馆，让我们再慢慢聊一聊吧。"}),
 Object.freeze({id:"xi-friend",sender:"xi",title:"汐舟的潮音来信",condition:"与汐舟好感达到20，并实际赠送过潮音贝",friendship:Object.freeze({threshold:20,item:"tideShell"}),text:"亲爱的旅行者：谢谢你送来的潮音贝。它让我想起月湾静静的水面和船靠岸时的微风。我很珍惜你特地去潮岸拾取的心意。等我忙完码头的工作，有空一起聊聊海边的生活吧。"})
]);
// These four commemorative letters (not the existing friendship outings)
// can be answered in person. The server chooses the fixed original dialogue.
const MAIL_REPLIES=Object.freeze({
 "welcome-post":Object.freeze({question:"谢谢你的欢迎信，我会慢慢探索小镇。",reply:"真好！每次路过邮局，都可以看看有没有新的消息。祝你旅途愉快。"}),
 "book-thanks":Object.freeze({question:"谢谢你写信给我，送书的经历很开心。",reply:"我也很高兴。那些书页之间的故事，因为有人分享才更温暖。"}),
 "moonflower-note":Object.freeze({question:"谢谢你记下月光标本，我们还可以一起看看星空。",reply:"当然。那朵月光花已经是我们共同留下的纪念，夜空里还会有新的发现。"}),
 "atelier-note":Object.freeze({question:"谢谢你的画室邀请，我想继续收集小镇的风景。",reply:"那就多留意每天的颜色吧！即使同一个地方，光线不同也会有新的美。"})
});
function mailReplyOpportunity(w,l){
 const spec=Object.hasOwn(MAIL_REPLIES,l?.id)?MAIL_REPLIES[l.id]:null;
 if(!spec||l.status!=="read")return null;
 const n=w?.npcs?.find(n=>n.id===l.sender),r=l.record?.reply;
 const record=r&&r.at<=w.minute?r:null;
 const wait=!n||!mapPassable(n.x,n.y)?"居民暂不可用":climateAt(w.minute).night?"夜间休息时段":n.destination||n.action==="walk"?"正在行走":n.recovery||n.action==="rest"?"正在休息":w.conversation?.participants?.some(p=>p.id===n.id)?"正在交谈":"";
 const path=wait||record||!w.player?null:mapLegalRadiusRoute(w.player,n,3);
 return {...spec,record,ready:!!path&&path.length===0,steps:path?.length??null,wait:wait||(!record&&!path?"暂无合法路线":""),target:path?.length?path.at(-1):null};
}
function mailHistory(player){
 const list=Array.isArray(player?.mailbox)?player.mailbox:[],known=new Map();
 for(const r of list){
  if(!r||!TOWN_LETTERS.some(l=>l.id===r.id)||known.has(r.id)||!Number.isSafeInteger(r.receivedAt)||r.receivedAt<0||!Number.isSafeInteger(r.eventId)||r.eventId<1)continue;
  const safe={id:r.id,receivedAt:r.receivedAt,eventId:r.eventId};
  if(Number.isSafeInteger(r.sourceEventId)&&r.sourceEventId>0)safe.sourceEventId=r.sourceEventId;
  if(Number.isSafeInteger(r.readAt)&&r.readAt>=r.receivedAt&&Number.isSafeInteger(r.readEventId)&&r.readEventId>0){safe.readAt=r.readAt;safe.readEventId=r.readEventId;
   const x=r.reply;if(Object.hasOwn(MAIL_REPLIES,r.id)&&x&&Number.isSafeInteger(x.at)&&x.at>=r.readAt&&Number.isSafeInteger(x.eventId)&&x.eventId>r.readEventId&&x.readEventId===r.readEventId&&mapPassable(x.x,x.y)&&Number.isSafeInteger(x.affinityGained)&&x.affinityGained>=0&&x.affinityGained<=2)safe.reply={at:x.at,eventId:x.eventId,readEventId:x.readEventId,x:x.x,y:x.y,affinityGained:x.affinityGained};
  }
  known.set(r.id,safe);
 }
 return [...known.values()];
}
function friendshipLetterProgress(w,letter){
 const spec=letter?.friendship;if(!spec)return null;
 const n=w?.npcs?.find(n=>n.id===letter.sender),score=Math.max(0,Math.min(100,n?.relationships?.player||0));
 // Only retained, server-authored item delivery is proof. Legacy text and
 // player chats are not promoted to receipts, regardless of affinity.
 const gift=(n?.memory||[]).filter(m=>m.type==="gift"&&m.itemId===spec.item&&m.quantity===1&&m.sourceSnapshot?.eventId===m.eventId&&Number.isSafeInteger(m.eventId)&&m.eventId>0).sort((a,b)=>b.at-a.at||b.eventId-a.eventId)[0];
 return {score,threshold:spec.threshold,item:spec.item,gifted:!!gift,eligible:!!n&&score>=spec.threshold&&!!gift,...(gift?{sourceEventId:gift.eventId}:{})};
}
function letterEvidence(w,id){
 const friendship=friendshipLetterProgress(w,TOWN_LETTERS.find(l=>l.id===id));if(friendship)return friendship;
 if(id==="welcome-post")return {eligible:true};
 if(id==="book-thanks"){
  if(w?.quest?.status!=="complete")return {eligible:false};
  const m=w.npcs?.find(n=>n.id==="bai")?.memory?.slice().reverse().find(m=>m.type==="quest"&&m.questId==="starlight-book"&&m.questStatus==="complete"&&Number.isSafeInteger(m.eventId)&&m.eventId>0);
  return {eligible:true,...(m?{sourceEventId:m.eventId}:{})};
 }
 if(id==="moonflower-note"){
  const s=w?.player?.story,eligible=s?.id==="moonflower-journal"&&s.status==="complete";
  return {eligible,...(eligible&&Number.isSafeInteger(s.completionEventId)&&s.completionEventId>0?{sourceEventId:s.completionEventId}:{})};
 }
 if(id==="atelier-note"){
  const stamp=explorationHistory(w?.player).find(r=>r.id==="atelier");
  return {eligible:!!stamp,...(stamp?{sourceEventId:stamp.eventId}:{})};
 }
 return {eligible:false};
}
// Original fictional training envelopes; no private mail is read or sent.
const POST_SORT_SIZE=4,POST_SORT_KEEP=7;
const POST_SORT_BINS=Object.freeze([
 ["library","📚",["这里需要一批故事书的书签，送给负责整理书架的居民。","寄给星光龙娘白曦收藏阅读护照的地方。"]],
 ["bakery","🥖",["今天的面团烘焙计时表，送到有蜜果面包炉的工位。","寄给面包师蜜芽，回执要盖烤炉印记。"]],
 ["orchard","🌱",["把这张新的种植便笺交给青禾的养护工位。","一份星莓苗的生长记录，要送到果树和留种台所在处。"]],
 ["atelier","🎨",["这是一张画稿的装裱说明，送往绘溪完成画作的工作室。","新配色练习纸，送给小镇画师的调色盘旁。"]],
 ["workshop","⚙️",["一张待修齿轮的尺寸图，送给砾石工作的地方。","寄送给工坊匠人的工具检验练习单。"]],
 ["observatory","✦",["一份虚构星图的望远镜校准单，送到夜铃的观测工位。","这张晴夜星座练习纸需要交给观星员的星谱台。"]]
].map(([id,icon,clues])=>Object.freeze({id,icon,clues:Object.freeze(clues)})));
function postSortQueue(day){
 if(!Number.isSafeInteger(day)||day<0)return [];
 return [0,3,1,4].map((offset,index)=>{const bin=POST_SORT_BINS[(day%6+offset)%6];return {index,place:bin.id,clue:bin.clues[(day+index+Math.floor(day/6))%2],seal:["✦","◇","○","✧"][index]}});
}
function postSortReward(errors){return errors===0?6:4;}
function postSortRecords(w){
 const today=Math.floor(w.minute/1440),raw=Array.isArray(w.player?.postSortRecords)?w.player.postSortRecords:[],counts=new Map(),out=[];
 for(const r of raw)if(Number.isSafeInteger(r?.day))counts.set(r.day,(counts.get(r.day)||0)+1);
 for(const r of raw){
  if(!Number.isSafeInteger(r?.day)||r.day<Math.max(0,today-POST_SORT_KEEP+1)||r.day>today||counts.get(r.day)!==1||!Number.isSafeInteger(r.startedAt)||Math.floor(r.startedAt/1440)!==r.day||r.startedAt>w.minute||!Number.isInteger(r.progress)||r.progress<0||r.progress>POST_SORT_SIZE||!Number.isInteger(r.errors)||r.errors<0||r.errors>99)continue;
  if(r.lastWrong!==undefined&&(!r.errors||r.progress===POST_SORT_SIZE||!POST_SORT_BINS.some(b=>b.id===r.lastWrong)||postSortQueue(r.day)[r.progress]?.place===r.lastWrong))continue;
  if(r.progress===POST_SORT_SIZE){
   if(r.reward!==postSortReward(r.errors)||!Number.isSafeInteger(r.at)||r.at<r.startedAt||r.at>w.minute||Math.floor(r.at/1440)!==r.day||!Number.isSafeInteger(r.eventId)||r.eventId<1||r.eventId>w.seq)continue;
   const e=w.events?.find(e=>e.id===r.eventId);
   if(e&&(e.eventType!=="postSortCompleted"||e.at!==r.at||e.sortDay!==r.day||e.errors!==r.errors||e.reward!==r.reward||e.correct!==POST_SORT_SIZE||e.placeId!=="postoffice"))continue;
  }else if(r.reward!==undefined||r.at!==undefined||r.eventId!==undefined)continue;
  out.push({day:r.day,startedAt:r.startedAt,progress:r.progress,errors:r.errors,...(r.lastWrong!==undefined?{lastWrong:r.lastWrong}:{}),...(r.progress===POST_SORT_SIZE?{at:r.at,eventId:r.eventId,reward:r.reward}:{})});
 }
 return out.sort((a,b)=>b.day-a.day).slice(0,POST_SORT_KEEP);
}
function postSortView(w){
 const day=Math.floor(w.minute/1440),records=postSortRecords(w),record=records.find(r=>r.day===day)||null,raw=w.player?.postSortRecords,
 damaged=(!Array.isArray(raw)&&raw!==undefined)||(Array.isArray(raw)&&raw.some(r=>r?.day===day)&&!record),
 queue=postSortQueue(day),progress=record?.progress||0,next=record&&progress<POST_SORT_SIZE?queue[progress]:null;
 return {day,record,progress,damaged,near:landmarkNear(w.player,"postoffice"),done:progress===POST_SORT_SIZE,letter:next?{index:next.index,clue:next.clue,seal:next.seal}:null,bins:POST_SORT_BINS.map(b=>({id:b.id,icon:b.icon,count:queue.slice(0,progress).filter(l=>l.place===b.id).length})),history:records.filter(r=>r.progress===POST_SORT_SIZE)};
}
// Original nine-tile connecting puzzle, distinct from ordinary crafting.
const WORKSHOP_CIRCUIT_PATHS=Object.freeze([
 [0,1,2,5,4,3,6,7,8],[0,1,4,3,6,7,8,5,2],[0,3,6,7,8,5,4,1,2],[0,3,6,7,4,1,2,5,8],
 [6,7,8,5,4,3,0,1,2],[6,7,4,3,0,1,2,5,8],[6,3,0,1,2,5,4,7,8],[6,3,0,1,4,7,8,5,2]
].map(p=>Object.freeze(p)));
const WORKSHOP_CIRCUIT_MASKS=Object.freeze([3,5,6,9,10,12]),WORKSHOP_CIRCUIT_KEEP=7,WORKSHOP_CIRCUIT_MAX_MOVES=80,WORKSHOP_CIRCUIT_REWARD=5;
function workshopCircuitRotate(mask){return ((mask<<1)&15)|(mask>>3)}
function workshopCircuitDirection(from,to){
 const dx=to%3-from%3,dy=Math.floor(to/3)-Math.floor(from/3);
 return dy===-1&&dx===0?1:dx===1&&dy===0?2:dy===1&&dx===0?4:dx===-1&&dy===0?8:0;
}
function workshopCircuitTrace(board,source,sink){
 if(!Array.isArray(board)||board.length!==9||board.some(m=>!WORKSHOP_CIRCUIT_MASKS.includes(m))||![0,3,6].includes(source)||![2,5,8].includes(sink))return null;
 const powered=[],seen=new Set();let cell=source,incoming=8;
 for(let i=0;i<9;i++){
  const mask=board[cell];if(seen.has(cell)||!(mask&incoming))return {powered,complete:false};
  seen.add(cell);powered.push(cell);
  const exit=mask^incoming,x=cell%3,y=Math.floor(cell/3),nx=x+(exit===2?1:exit===8?-1:0),ny=y+(exit===4?1:exit===1?-1:0);
  if(nx<0||nx>=3||ny<0||ny>=3)return {powered,complete:cell===sink&&exit===2&&powered.length===9};
  cell=ny*3+nx;incoming=exit===1?4:exit===2?8:exit===4?1:2;
 }
 return {powered,complete:false};
}
function workshopCircuitSpec(day){
 if(!Number.isSafeInteger(day)||day<0)return null;
 const path=WORKSHOP_CIRCUIT_PATHS[day%WORKSHOP_CIRCUIT_PATHS.length],source=path[0],sink=path.at(-1),solved=Array(9).fill(0);
 for(let i=0;i<9;i++)solved[path[i]]=(i===0?8:workshopCircuitDirection(path[i],path[i-1]))|(i===8?2:workshopCircuitDirection(path[i],path[i+1]));
 let seed=(Math.imul((day+1)>>>0,0x9e3779b9)>>>0)||1;
 const initial=solved.map(mask=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;for(let j=0;j<(seed>>>0)%4;j++)mask=workshopCircuitRotate(mask);return mask});
 if(workshopCircuitTrace(initial,source,sink).complete)initial[source]=workshopCircuitRotate(initial[source]);
 return {source,sink,initial,solved};
}
function workshopCircuitReplay(day,moves){
 const spec=workshopCircuitSpec(day);if(!spec||!Array.isArray(moves)||moves.length>WORKSHOP_CIRCUIT_MAX_MOVES||moves.some(i=>!Number.isInteger(i)||i<0||i>8))return null;
 const board=[...spec.initial];let trace=workshopCircuitTrace(board,spec.source,spec.sink);
 for(const i of moves){if(trace.complete)return null;board[i]=workshopCircuitRotate(board[i]);trace=workshopCircuitTrace(board,spec.source,spec.sink)}
 return {board,source:spec.source,sink:spec.sink,...trace};
}
function workshopCircuitRecords(w){
 const today=Math.floor(w.minute/1440),raw=Array.isArray(w.player?.workshopCircuitRecords)?w.player.workshopCircuitRecords:[],counts=new Map(),out=[];
 for(const r of raw)if(Number.isSafeInteger(r?.day))counts.set(r.day,(counts.get(r.day)||0)+1);
 for(const r of raw){
  if(!Number.isSafeInteger(r?.day)||r.day<Math.max(0,today-WORKSHOP_CIRCUIT_KEEP+1)||r.day>today||counts.get(r.day)!==1||!Number.isSafeInteger(r.startedAt)||Math.floor(r.startedAt/1440)!==r.day||r.startedAt>w.minute||!Number.isSafeInteger(r.resets)||r.resets<0||r.resets>999)continue;
  const replay=workshopCircuitReplay(r.day,r.moves);if(!replay)continue;
  if(replay.complete){
   if(r.reward!==WORKSHOP_CIRCUIT_REWARD||!Number.isSafeInteger(r.at)||r.at<r.startedAt||r.at>w.minute||Math.floor(r.at/1440)!==r.day||!Number.isSafeInteger(r.eventId)||r.eventId<=0||r.eventId>w.seq)continue;
   const e=w.events?.find(e=>e.id===r.eventId);if(e&&(e.eventType!=="workshopCircuitSolved"||e.at!==r.at||e.circuitDay!==r.day||e.placeId!=="workshop"||e.reward!==r.reward||e.resets!==r.resets||e.moves!==r.moves.length||JSON.stringify(e.board)!==JSON.stringify(replay.board)))continue;
  }else if(r.reward!==undefined||r.at!==undefined||r.eventId!==undefined)continue;
  out.push({day:r.day,startedAt:r.startedAt,resets:r.resets,moves:[...r.moves],...(replay.complete?{at:r.at,eventId:r.eventId,reward:r.reward}:{})});
 }
 return out.sort((a,b)=>b.day-a.day).slice(0,WORKSHOP_CIRCUIT_KEEP);
}
function workshopCircuitView(w){
 const day=Math.floor(w.minute/1440),records=workshopCircuitRecords(w),record=records.find(r=>r.day===day)||null,raw=w.player?.workshopCircuitRecords,
 damaged=(!Array.isArray(raw)&&raw!==undefined)||(Array.isArray(raw)&&raw.some(r=>r?.day===day)&&!record),replay=workshopCircuitReplay(day,record?.moves||[]);
 return {day,record,damaged,near:landmarkNear(w.player,"workshop"),...replay,history:records.filter(r=>r.eventId!==undefined),reward:WORKSHOP_CIRCUIT_REWARD};
}
function mailView(w){
 const history=mailHistory(w?.player),received=new Map(history.map(r=>[r.id,r]));
 const letters=TOWN_LETTERS.map(l=>{
  const record=received.get(l.id),evidence=letterEvidence(w,l.id),sender=w?.npcs?.find(n=>n.id===l.sender);
  const status=record?(record.readAt!==undefined?"read":"unread"):evidence.eligible&&sender?"ready":"locked";
  const sourceEventId=record?record.sourceEventId:evidence.sourceEventId;
  return {id:l.id,sender:l.sender,senderName:sender?.name||"居民",title:l.title,condition:l.condition,status,record:record||null,
   ...(sourceEventId?{sourceEventId}:{}),...(l.friendship?{friendship:friendshipLetterProgress(w,l)}:{}),...(status==="read"?{text:l.text}:{})};
 });
 return {letters,ready:letters.filter(l=>l.status==="ready").length,unread:letters.filter(l=>l.status==="unread").length,read:letters.filter(l=>l.status==="read").length,total:letters.length};
}
// Personal fictional envelopes are separate from the resident's own postal route
// and from players' commemorative inbox. No arbitrary text or external address.
const COURIER_LETTERS=Object.freeze([
 Object.freeze({id:"orchard-envelope",npc:"qing",title:"果园种植便笺",description:"送往晨露果园，供青禾参考下一次种植安排。"}),
 Object.freeze({id:"atelier-envelope",npc:"hui",title:"画室展览邀请",description:"给绘溪的一封密封邀请，收件人可能正在别处写生。"}),
 Object.freeze({id:"moon-envelope",npc:"ye",title:"星夜观察通知",description:"交给夜铃的观星活动便笺，需等她实际停下时交接。"})
]);
function courierView(w){
 const raw=w?.player?.courier||{},max=w?.minute??-1,records=[],seen=new Set();
 const base=r=>r&&COURIER_LETTERS.some(l=>l.id===r.id)&&Number.isSafeInteger(r.pickAt)&&r.pickAt>=0&&r.pickAt<=max&&Number.isSafeInteger(r.pickEventId)&&r.pickEventId>0;
 const receipt=r=>base(r)&&Number.isSafeInteger(r.deliverAt)&&r.deliverAt>=r.pickAt&&r.deliverAt<=max&&Number.isSafeInteger(r.deliverEventId)&&r.deliverEventId>r.pickEventId&&mapPassable(r.x,r.y);
 for(const r of Array.isArray(raw.records)?raw.records:[]){
  if(!receipt(r)||seen.has(r.id)||records.at(-1)?.deliverEventId>=r.pickEventId)continue;
  seen.add(r.id);records.push({id:r.id,pickAt:r.pickAt,pickEventId:r.pickEventId,deliverAt:r.deliverAt,deliverEventId:r.deliverEventId,x:r.x,y:r.y});
 }
 const a=raw.active,active=base(a)&&!seen.has(a.id)&&!(records.at(-1)?.deliverEventId>=a.pickEventId)?{id:a.id,pickAt:a.pickAt,pickEventId:a.pickEventId}:null;
 const letters=COURIER_LETTERS.map(l=>{
  const n=w?.npcs?.find(n=>n.id===l.npc),valid=n&&mapPassable(n.x,n.y),waiting=!valid?"收件居民暂不可用":n.destination||n.action==="walk"?"收件居民正在行走":n.recovery||n.action==="rest"?"收件居民正在休息":w.conversation?.participants.some(p=>p.id===n.id)?"收件居民正在交谈":"";
  const near=valid&&w?.player&&Math.abs(w.player.x-n.x)+Math.abs(w.player.y-n.y)<=3&&(mapRoute(w.player,n)?.length??Infinity)<=3;
  return {...l,name:n?.name||"居民",record:records.find(r=>r.id===l.id)||null,active:active?.id===l.id,valid:!!valid,wait:waiting,near:!!near,ready:!!near&&!waiting,
   target:valid?{x:n.x,y:n.y,place:n.destination||n.location,moving:!!n.destination}:null};
 });
 return {records,active,letters,count:records.length,total:COURIER_LETTERS.length,nearOffice:landmarkNear(w?.player,"postoffice")};
}
// Read-only context for the map interaction dialog. Live saves determine every
// offer; the existing economy, daily and courier handlers still authorize writes.
function quickResidentActions(w,id){
 const n=w?.npcs?.find(n=>n.id===id),nearby=!!n&&nearbyResidentView(w).some(n=>n.id===id);
 if(!nearby)return {gifts:[],daily:null,courier:null};
 const gifts=Object.entries(ITEMS).filter(([id,item])=>item.gift&&Number.isSafeInteger(w.player.inventory?.[id])&&w.player.inventory[id]>0&&(id!=="moonBouquet"||(mapRoute(w.player,n)?.length??Infinity)<=3)).map(([id,item])=>({
  id,name:item.name,icon:item.icon,held:w.player.inventory[id],favorite:!!item.favorites?.includes(n.id),gain:Math.max(0,Math.min(giftPoints(n,id),100-(n.relationships?.player||0)))
 })).sort((a,b)=>Number(b.favorite)-Number(a.favorite)||b.gain-a.gain||a.id.localeCompare(b.id));
 const d=dailyView(w),daily=d?.npc===id&&d.status!=="complete"?{id:d.id,day:d.day,name:d.name,status:d.status,item:ITEMS[d.item].name,held:d.held,reward:d.reward}:null;
 const c=courierView(w).letters.find(l=>l.active&&l.npc===id),courier=c?{id:c.id,title:c.title,ready:c.ready,wait:c.wait||(!c.near?"请沿可通行路径靠近收件居民":"")}:null;
 return {gifts,daily,courier};
}
function mailContext(w,n){
 return mailView(w).letters.filter(l=>l.sender===n.id).map(l=>({title:l.title,status:l.status,sourceEventId:l.sourceEventId||null,...(l.record?.reply?{repliedAt:l.record.reply.at,replyEventId:l.record.reply.eventId}: {})}));
}

// One short, actual leisure conversation after each friendship letter.
// No scheduled diversion or shared NPC state mutation; record the actual place.
const FRIENDSHIP_MOMENTS=Object.freeze({
 qing:Object.freeze({letter:"qing-friend",title:"青禾的花草小聚",choices:Object.freeze({seed:Object.freeze({question:"你最期待什么样的新芽？",reply:"我喜欢那些慢慢冒出来的小芽。种植不一定要急着看成果，照顾它们的过程也值得珍惜。"}),color:Object.freeze({question:"你喜欢怎样搭配花朵的颜色？",reply:"淡紫和浅黄放在一起总让我想到春日的风。你也可以按自己的喜好尝试，不必只追求最贵的花。"})})}),
 mi:Object.freeze({letter:"mi-friend",title:"蜜芽的甜点小聚",choices:Object.freeze({taste:Object.freeze({question:"你想试试什么样的新口味？",reply:"我想试试清甜的莓果和一点点香草。甜味不必太重，能让人想起果园就很好。"}),color:Object.freeze({question:"你会从花朵得到甜点装饰灵感吗？",reply:"当然！柔和的粉色和淡紫色适合小小的花形点缀。我喜欢把季节的颜色放进点心里。"})})}),
 cheng:Object.freeze({letter:"cheng-friend",title:"橙璃的茶话小聚",choices:Object.freeze({notes:Object.freeze({question:"你平时怎样整理自己的笔记？",reply:"我会先记下观察到的事实，再把猜想放在单独一页。这样回头看时，不容易把推测当成已经知道的东西。"}),tea:Object.freeze({question:"你觉得喝茶时适合聊什么？",reply:"我喜欢聊一天中令人好奇的小事情。不必急着得出结论，认真听对方说完就已经很好。"})})}),
 xi:Object.freeze({letter:"xi-friend",title:"汐舟的潮岸小聚",choices:Object.freeze({tide:Object.freeze({question:"你最喜欢海岸的哪个时刻？",reply:"我喜欢潮水退去后慢慢露出的浅滩。空贝壳和水波像是小镇写给旅人的小纸条，静静看就很好。"}),boat:Object.freeze({question:"忙完码头的工作，你怎样放松？",reply:"我会沿着岸边慢慢散步，听一听水声，等天色变柔和。船工的生活不只有赶路，也需要停下来看看风景。"})})})
});
function friendshipMomentRecord(w,id){
 const spec=Object.hasOwn(FRIENDSHIP_MOMENTS,id)?FRIENDSHIP_MOMENTS[id]:null,r=w?.player?.friendshipMoments?.[id],letter=mailHistory(w?.player).find(l=>l.id===spec?.letter);
 if(!r||!spec||!letter?.readEventId||!Object.hasOwn(spec.choices,r.choice)||!Object.hasOwn(MAP_CONFIG.places,r.place)||!Number.isSafeInteger(r.at)||r.at<letter.readAt||r.at>w.minute||!Number.isSafeInteger(r.eventId)||r.eventId<=letter.readEventId||r.letterReadEventId!==letter.readEventId)return null;
 return {choice:r.choice,place:r.place,at:r.at,eventId:r.eventId,letterReadEventId:r.letterReadEventId};
}
function friendshipMomentView(w,n){
 const spec=Object.hasOwn(FRIENDSHIP_MOMENTS,n?.id)?FRIENDSHIP_MOMENTS[n.id]:null;if(!spec)return null;
 const letter=mailHistory(w?.player).find(l=>l.id===spec.letter),record=friendshipMomentRecord(w,n.id),unlocked=!!letter?.readEventId;
 const atPlace=!!n.location&&Object.hasOwn(MAP_CONFIG.places,n.location)&&landmarkNear(n,n.location);
 const path=w?.player&&Math.abs(w.player.x-n.x)+Math.abs(w.player.y-n.y)<=3&&mapRoute(w.player,n),nearby=!!path&&path.length<=3;
 const waitReason=climateAt(w.minute).night?"夜间休息时段":n.destination?"正在行走":n.recovery?"正在自主休整":hobbyBlocked(w,n)?"正在交谈或已有行程":!professionView(w,n).complete?"今日职业尚未完成":!(n.energy>=40)||residentSatiety(n)<45?"需要恢复体力或饱腹":!["wander","read","socialize"].includes(n.action)?"尚未进入休闲":!atPlace?"尚未实际抵达地点":"";
 const free=!waitReason;
 return {title:spec.title,choices:spec.choices,unlocked,record,nearby,free,waitReason,ready:unlocked&&!record&&nearby&&free,letterReadEventId:letter?.readEventId||null};
}
// A live, private guide derived from actual world state and read letters.
// Only routed, currently eligible moments appear as opportunities.
function friendshipOpportunityView(w){
 if(!w?.player)return [];
 const read=new Set(mailHistory(w.player).filter(r=>r.readEventId).map(r=>r.id));
 return (w.npcs||[]).flatMap(n=>{
  if(!Object.hasOwn(FRIENDSHIP_MOMENTS,n.id)||!read.has(FRIENDSHIP_MOMENTS[n.id].letter))return [];
  const v=friendshipMomentView(w,n);if(!v.unlocked||v.record)return [];
  const path=v.free?mapLegalRadiusRoute(w.player,n,3):null,place=n.destination||n.location;
  const placeName=Object.hasOwn(MAP_CONFIG.places,place)?MAP_CONFIG.places[place].name:"小镇街道";
  return [{npc:n.id,name:n.name,title:v.title,location:(n.destination?"前往 ":"")+placeName,available:v.free&&path!==null,nearby:v.ready&&path?.length===0,steps:path?.length??null,waitReason:v.waitReason||(!path?"暂无合法路线":""),destination:path?.length?path.at(-1):path?{x:w.player.x,y:w.player.y}:null}];
 }).sort((a,b)=>Number(b.available)-Number(a.available)||(a.steps??Infinity)-(b.steps??Infinity)||a.npc.localeCompare(b.npc));
}

// Personal cottage: a 5×4 room with an immutable bed and doorway.
// Owned furniture count includes both stored and placed objects.
const HOUSE=Object.freeze({width:5,height:4,location:"cottage",shop:"workshop",reserved:Object.freeze({"0,0":"bed","2,3":"door"})});
// Renewable personal nodes. The date is authoritative; historical discovery
// survives consumption and there is no shared depletion or random yield.
const GATHER_NODES=Object.freeze({
 wood:Object.freeze({x:6,y:27,place:"park",item:"fallenwood"}),
 stone:Object.freeze({x:19,y:27,place:"harbor",item:"riverstone"}),
 fiber:Object.freeze({x:57,y:31,place:"forest",item:"windfiber"}),
 mint:Object.freeze({x:56,y:12,place:"spring",item:"pineMint",seasonal:true}),
 mushroom:Object.freeze({x:8,y:28,place:"park",item:"rainMushroom",seasonal:true}),
 shell:Object.freeze({x:44,y:39,place:"reedbank",item:"tideShell",seasonal:true})
});
function seasonalGatherNode(id){return typeof id==="string"&&Object.hasOwn(GATHER_NODES,id)&&!!GATHER_NODES[id].seasonal}
// Fictional game tide. The safe walking grid is unchanged at high tide.
function coastTide(minute){
 const day=Math.floor(minute/1440),time=minute-day*1440;
 const span=d=>d%2===0?{from:360,to:600,label:"06:00–10:00"}:{from:900,to:1140,label:"15:00–19:00"};
 const today=span(day),tomorrow=span(day+1),low=time>=today.from&&time<today.to;
 return {low,today:today.label,tomorrow:tomorrow.label,next:time<today.from?day*1440+today.from:time<today.to?day*1440+today.to:(day+1)*1440+tomorrow.from};
}
// Two distinct tide phases must be answered in person. The lesson uses the
// fictional town tide and actual resident state; it is not real boating advice.
// An actual two-phase comparative survey at one safe tile. Unlike the
// resident's tide quiz, this records the player's physical field observations.
// Original safe north-shore viewpoints. A report is a deliberate anonymous
// contribution, not disclosure of the traveler's personal expedition history.
const ISLAND_CHART_POINTS=Object.freeze([Object.freeze({id:"west",name:"霜岸望台",x:65,y:43}),Object.freeze({id:"east",name:"星砂望台",x:73,y:43})]);
const ISLAND_CHART_TITLE="星潮群岛实地海图";
function islandChartRecords(w){
 const rows=[],seen=new Set();
 for(const r of Array.isArray(w?.player?.islandChartNotes)?w.player.islandChartNotes.slice(0,2):[]){
  const p=ISLAND_CHART_POINTS.find(p=>p.id===r?.id);
  if(!p||seen.has(r.id)||r.x!==p.x||r.y!==p.y||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute||r.weather!==climateAt(r.at).weather||!Number.isSafeInteger(r.eventId)||r.eventId<=0||r.eventId>w.seq||rows.length&&r.eventId<=rows.at(-1).eventId)break;
  const e=w.events?.find(e=>e.id===r.eventId);if(e&&(e.eventType!=="islandChartObserved"||e.at!==r.at||e.pointId!==r.id||e.x!==r.x||e.y!==r.y||e.weather!==r.weather))break;
  rows.push({id:r.id,x:r.x,y:r.y,at:r.at,weather:r.weather,eventId:r.eventId});seen.add(r.id);
 }
 return rows;
}
function islandChartBoard(w){
 const r=w?.islandChartBoardRecord;
 if(!r||!Number.isSafeInteger(r.eventId)||r.eventId<=0||r.eventId>=1000000000||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute||!Array.isArray(r.weather)||r.weather.length!==2||!r.weather.every(v=>["clear","cloud","rain","snow"].includes(v)))return null;
 const e=w.events?.find(e=>e.id===r.eventId);
 if(e&&(e.eventType!=="islandChartPublished"||e.at!==r.at||e.placeId!=="library"||e.weather?.join("|")!==r.weather.join("|")||e.text!==islandChartBoardText(r)))return null;
 return {at:r.at,eventId:r.eventId,weather:r.weather.slice()};
}
function islandChartBoardText(r){const names={clear:"晴",cloud:"多云",rain:"雨",snow:"雪"};return "一位旅人匿名提交"+ISLAND_CHART_TITLE+"：西侧霜岸望台(65,43) "+names[r.weather[0]]+"；东侧星砂望台(73,43) "+names[r.weather[1]]+"。两处均在北岸安全步道。";}
function islandChartIntent(q){return /星潮[^。！？]{0,16}海图|群岛[^。！？]{0,12}海图/.test(q)}
function islandChartReadText(){return "我在月影图书馆实际研读了匿名星潮群岛实地海图半小时；它来自旅人的两个岸边观测，我没有亲自去过群岛，也不知道旅人身份。";}
function islandChartReadProof(w,n,m,board=islandChartBoard(w)){
 if(!board||!n||!m||m.type!=="islandChartRead"||m.placeId!=="library"||m.text!==islandChartReadText()||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot.at!==m.at||m.sourceSnapshot.text!==n.name+" "+islandChartReadText()||m.evidenceIds?.length!==1||m.evidenceIds[0]!==board.eventId||!Number.isSafeInteger(m.eventId)||m.eventId<=board.eventId||m.eventId>=1000000000||!Number.isSafeInteger(m.at)||m.at<board.at+30||m.at>w.minute)return null;
 const e=w.events?.find(e=>e.id===m.eventId);return !e||e.eventType==="residentIslandChartRead"&&e.npcId===n.id&&e.at===m.at&&e.placeId==="library"&&e.minutes===30&&e.evidenceIds?.[0]===board.eventId?m:null;
}
function islandChartReaders(w){
 const board=islandChartBoard(w);if(!board)return [];
 return (w.npcs||[]).filter(n=>n.memory?.some(m=>islandChartReadProof(w,n,m,board))).map(n=>({id:n.id,name:n.name}));
}
// One attributable, completed conversation is retained independently of
// routine chatter. Hearing is never equivalent to reading or visiting.
function islandChartHeard(w,n){
 const board=islandChartBoard(w);if(!board||!n)return null;
 for(const m of n.memory||[]){
  const r=m.islandChartRelay,sender=r&&w.npcs.find(a=>a.id===r.speakerId);
  if(!r||m.type!=="chat"||!sender||sender===n||r.listenerId!==n.id||r.boardId!==board.eventId||!Number.isSafeInteger(r.readId)||r.readId<=r.boardId||r.readId>=m.eventId||!Number.isSafeInteger(r.readAt)||r.readAt<board.at+30||r.readAt>m.at||!Number.isSafeInteger(m.eventId)||m.eventId<=0||m.eventId>=1000000000||m.at>w.minute||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot.at!==m.at||m.sharedConversation?.ids?.length!==2||!m.sharedConversation.ids.includes(n.id)||!m.sharedConversation.ids.includes(sender.id)||!m.evidenceIds?.includes(r.readId)||!m.evidenceIds.includes(r.boardId))continue;
  const read=m.evidenceSnapshots?.find(s=>s.eventId===r.readId),source=m.evidenceSnapshots?.find(s=>s.eventId===r.boardId);
  if(read?.at!==r.readAt||read.text!==sender.name+" "+islandChartReadText()||source?.at!==board.at||source.text!==islandChartBoardText(board))continue;
  const raw=w.events?.find(e=>e.id===m.eventId),actualRead=w.events?.find(e=>e.id===r.readId);
  if(raw&&(raw.kind!=="social"||raw.source!=="rule"||raw.dialogue?.length!==4||raw.islandChartRelay?.speakerId!==r.speakerId||raw.islandChartRelay?.listenerId!==r.listenerId||raw.islandChartRelay?.readId!==r.readId||raw.islandChartRelay?.boardId!==r.boardId)||actualRead&&(actualRead.eventType!=="residentIslandChartRead"||actualRead.npcId!==sender.id||actualRead.at!==r.readAt||actualRead.evidenceIds?.[0]!==r.boardId))continue;
  return {speakerId:r.speakerId,listenerId:r.listenerId,readId:r.readId,boardId:r.boardId,readAt:r.readAt,eventId:m.eventId,at:m.at};
 }
 return null;
}
function islandChartRelays(w){return (w.npcs||[]).map(n=>islandChartHeard(w,n)).filter(Boolean).sort((a,b)=>a.eventId-b.eventId);}
function islandChartView(w){
 const records=islandChartRecords(w),board=islandChartBoard(w),p=w.player,nearLibrary=landmarkNear(p,"library");
 return {board,readers:islandChartReaders(w),relays:islandChartRelays(w),records,count:records.length,nearLibrary,canSubmit:records.length===2&&nearLibrary&&!board&&!p?.islandChartReceipt,points:ISLAND_CHART_POINTS.map(s=>({...s,record:records.find(r=>r.id===s.id)||null,near:!!p&&mapPassable(p.x,p.y)&&p.x===s.x&&p.y===s.y}))};
}
const TIDE_SURVEY_POINT=Object.freeze({x:45,y:38,placeId:"reedbank"}),TIDE_SURVEY_REWARD=8;
const TIDE_SURVEY_NOTES=Object.freeze({low:"浅滩露出，潮音贝可在安全岸边采集。",high:"潮水覆盖浅滩，芦苇滩钓点开放。"});
function tideSurveyView(w,withRoutes=true){
 const p=w?.player,raw=p?.tideSurvey,day=Math.floor(w.minute/1440),phase=coastTide(w.minute).low?"low":"high",point=TIDE_SURVEY_POINT,records=[],seen=new Set();
 for(const r of Array.isArray(raw?.records)?raw.records.slice(0,2):[]){
  if(!r||!Object.hasOwn(TIDE_SURVEY_NOTES,r.phase)||seen.has(r.phase)||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute||
   r.day!==Math.floor(r.at/1440)||r.phase!==(coastTide(r.at).low?"low":"high")||r.weather!==climateAt(r.at).weather||r.x!==point.x||r.y!==point.y||
   !Number.isSafeInteger(r.eventId)||r.eventId<1||r.eventId>w.seq||records.length&&(r.day!==records[0].day||r.at<=records[0].at||r.eventId<=records[0].eventId))break;
  const e=w.events?.find(e=>e.id===r.eventId);if(e&&(e.eventType!=="tideSurveyObserved"||e.at!==r.at||e.day!==r.day||e.phase!==r.phase||e.weather!==r.weather||e.placeId!==point.placeId||e.x!==point.x||e.y!==point.y))break;
  seen.add(r.phase);records.push({at:r.at,day:r.day,phase:r.phase,weather:r.weather,x:r.x,y:r.y,eventId:r.eventId});
 }
 const c=raw?.complete;let completed=null;
 if(c&&records.length===2&&Number.isSafeInteger(c.at)&&c.at>=records[1].at&&c.at<=w.minute&&Number.isSafeInteger(c.eventId)&&c.eventId>records[1].eventId&&c.eventId<=w.seq&&c.surveyDay===records[0].day&&c.reward===TIDE_SURVEY_REWARD&&c.placeId==="harbor"&&landmarkNear(c,"harbor")&&Array.isArray(c.evidenceIds)&&c.evidenceIds.length===2&&c.evidenceIds.every((id,i)=>id===records[i].eventId)){
  const e=w.events?.find(e=>e.id===c.eventId);
  if(!e||e.eventType==="tideSurveyCompleted"&&e.at===c.at&&e.placeId==="harbor"&&e.surveyDay===c.surveyDay&&e.reward===c.reward&&e.x===c.x&&e.y===c.y&&e.evidenceIds?.length===2&&e.evidenceIds.every((id,i)=>id===c.evidenceIds[i]))completed={...c,evidenceIds:c.evidenceIds.slice()};
 }
 const invalid=!!c&&!completed,expired=!invalid&&!completed&&records.length===1&&records[0].day<day?records[0]:null,current=expired?[]:records;
 const path=withRoutes?mapRoute(p,point):null,near=!!p&&p.x===point.x&&p.y===point.y&&mapPassable(p.x,p.y),nearHarbor=withRoutes&&landmarkNear(p,"harbor"),harborPath=withRoutes?mapLegalRadiusRoute(p,MAP_CONFIG.places.harbor,3):null,tide=coastTide(w.minute),ready=current.length===2;
 return {day,phase,tide,records:current,expired,completed,invalid,ready,point,steps:path?.length??null,near,nearHarbor,harborSteps:harborPath?.length??null,canRecord:!invalid&&!completed&&!ready&&near&&!current.some(r=>r.phase===phase),canSubmit:!invalid&&!completed&&ready&&nearHarbor,reward:TIDE_SURVEY_REWARD};
}

const TIDE_LESSON_ANSWERS=Object.freeze({low:"shell",high:"fish"});
const TIDE_LESSON_LABELS=Object.freeze({low:"退潮",high:"涨潮"});
const TIDE_LESSON_REPLY=Object.freeze({low:"答对啦！退潮时芦苇滩会露出空贝壳；晴天或多云还能欣赏潮镜。",high:"答对啦！涨潮时潮音贝暂时看不到，芦苇滩可以抛竿钓月湾鲈鱼。"});
function tideLessonView(w){
 const n=w?.npcs?.find(n=>n.id==="xi"),raw=w?.player?.tideLesson,records=[],seen=new Set(),phase=coastTide(w.minute).low?"low":"high";
 for(const r of Array.isArray(raw?.records)?raw.records:[]){
  if(!r||!Object.hasOwn(TIDE_LESSON_ANSWERS,r.phase)||seen.has(r.phase)||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute||!Number.isSafeInteger(r.eventId)||r.eventId<=0||!Object.hasOwn(MAP_CONFIG.places,r.placeId)||r.phase!==(coastTide(r.at).low?"low":"high")||records.length&&(r.at<=records.at(-1).at||r.eventId<=records.at(-1).eventId))continue;
  seen.add(r.phase);records.push({phase:r.phase,at:r.at,eventId:r.eventId,placeId:r.placeId});
 }
 const c=raw?.complete,complete=records.length===2&&c?.at===records[1].at&&Number.isSafeInteger(c.eventId)&&c.eventId>records[1].eventId&&Number.isInteger(c.gain)&&c.gain>=0&&c.gain<=4&&Array.isArray(c.evidenceIds)&&c.evidenceIds.length===2&&c.evidenceIds.every((id,i)=>id===records[i].eventId)?{at:c.at,eventId:c.eventId,gain:c.gain,evidenceIds:c.evidenceIds.slice()}:null;
 const p=n&&MAP_CONFIG.places[n.location],available=!!n&&!!p&&!n.destination&&!n.recovery&&n.x===p.x&&n.y===p.y&&n.energy>=25&&(n.location==="harbor"&&n.action==="work"||["socialize","wander"].includes(n.action))&&!w.conversation?.participants?.some(x=>x.id===n.id)&&!w.friendMeeting?.ids?.includes(n.id);
 const path=available?mapLegalRadiusRoute(w.player,n,3):null,near=path!==null&&path.length===0;
 const reason=complete?"已完成潮汐实践课。":seen.has(phase)?"这一潮相已通过，等待另一潮相。":!available?"汐舟正在移动、休息或忙于其他活动，请等他停下。":!near?"先沿合法路线走到汐舟3格内。":"";
 return {phase,records,count:records.length,total:2,complete,available,near,reason,canAnswer:!reason,approach:path?.length?path.at(-1):null,tide:coastTide(w.minute)};
}
function gatherAvailability(id,minute){
 if(!Object.hasOwn(GATHER_NODES,id))return {available:false,reason:"未知采集点"};
 if(!GATHER_NODES[id].seasonal)return {available:true,reason:""};
 if(id==="shell"){const t=coastTide(minute);return {available:t.low,reason:t.low?"":"涨潮 · 今日退潮 "+t.today+" · 明日 "+t.tomorrow}}
 const c=climateAt(minute);if(id==="mushroom"){const reason=!["spring","autumn"].includes(c.season)?"夏冬休眠 · 等待春秋":c.night?"夜间休眠 · 白天再来":c.weather!=="rain"?"雨露菇只在雨天长出 · 等待雨天":"";return {available:!reason,reason}}
 const reason=!["spring","summer"].includes(c.season)?"秋冬休眠 · 等待春夏":c.night?"夜间休眠 · 白天再来":!["clear","cloud"].includes(c.weather)?"雨雪天气 · 晴天或多云再来":"";
 return {available:!reason,reason};
}
function gatherRecord(p,id,minute){
 const day=Math.floor(minute/1440),raw=p.gathered?.[id];
 return raw?.day===day&&Number.isSafeInteger(raw.at)&&raw.at>=day*1440&&raw.at<=minute&&Number.isSafeInteger(raw.eventId)&&raw.eventId>0?raw:null;
}
// Earliest personal collection window, derived from the same climate/tide
// predicate as gatherAction. A previously gathered day cannot reopen.
function gatherOpenWindow(w,id){
 if(!w?.player||!Object.hasOwn(GATHER_NODES,id)||!Number.isSafeInteger(w.minute)||w.minute<0||w.minute>Number.MAX_SAFE_INTEGER-30*1440)return null;
 const startDay=Math.floor(w.minute/1440),cut=[0,360,600,900,1140,1440];
 for(let d=startDay;d<=startDay+28;d++){
  const dayStart=d*1440;if(d===startDay&&gatherRecord(w.player,id,w.minute))continue;
  let from=null;
  for(let i=0;i<cut.length;i++){
   const at=dayStart+cut[i],on=i<cut.length-1&&gatherAvailability(id,at).available;
   if(on&&from===null)from=at;
   if(!on&&from!==null){if(at>w.minute)return {from,to:at,open:from<=w.minute};from=null}
  }
 }
 return null;
}
function gatherView(w){
 const p=w.player;
 return Object.entries(GATHER_NODES).map(([id,node])=>{
  const record=gatherRecord(p,id,w.minute);
  const near=Math.abs(p.x-node.x)+Math.abs(p.y-node.y)<=3&&mapRoute(p,node)?.length<=3;
  return {id,...node,record,near,...gatherAvailability(id,w.minute),held:collectionCount(p.inventory?.[node.item]),full:collectionCount(p.inventory?.[node.item])>=ITEMS[node.item].max};
 });
}
// One legal landmark tile serves all three existing coastal activities. This
// is a read-only planning view, not a new task, stock reservation or reward.
function coastFieldTripView(w){
 const p=w.player,point=MAP_CONFIG.places.reedbank,path=mapRoute(p,point),tide=coastTide(w.minute),climate=climateAt(w.minute);
 const shellRecord=gatherRecord(p,"shell",w.minute),shellAvailable=gatherAvailability("shell",w.minute).available;
 const shellNear=(mapRoute(p,GATHER_NODES.shell)?.length??Infinity)<=3,shellHeld=collectionCount(p.inventory?.tideShell);
 const shellStatus=shellRecord?"recorded":shellHeld>=ITEMS.tideShell.max?"full":!shellAvailable?"closed":!shellNear?"approach":"ready";
 const mirrorRecord=natureHistory(p).find(r=>r.id===COAST_MIRROR_NOTE.id)||null,mirrorAvailable=natureCondition(COAST_MIRROR_NOTE,w.minute),mirrorNear=landmarkNear(p,"reedbank");
 const mirrorStatus=mirrorRecord?"recorded":!mirrorAvailable?"closed":!mirrorNear?"approach":"ready";
 const line=fishingView(w),fishNear=(mapRoute(p,FISHING.reedbank)?.length??Infinity)<=3;
 const fish=fishOfferView(w,"reedbank").map(o=>{
  const full=collectionCount(p.inventory?.[o.id])>=ITEMS[o.id].max,active=line.stage!=="idle"&&line.spot==="reedbank"&&line.item===o.id;
  const status=active?(line.stage==="waiting"?"waiting":full?"full":!fishNear?"reelApproach":"reel"):line.stage!=="idle"?"otherLine":full?"full":!o.available?"closed":!fishNear?"approach":"cast";
  return {id:o.id,available:o.available,full,active,status,minutes:o.minutes,hint:o.hint};
 });
 return {point:{x:point.x,y:point.y},steps:path?.length??null,tide,weather:climate.weather,weatherName:climate.weatherName,shell:{status:shellStatus,record:shellRecord,held:shellHeld,available:shellAvailable},mirror:{status:mirrorStatus,record:mirrorRecord,available:mirrorAvailable},line,fish};
}
const FURNITURE=Object.freeze({
 lamp:Object.freeze({name:"星灯台灯",price:5,max:3,style:"lamp",description:"琥珀色灯罩，照亮温暖的小屋。"}),
 table:Object.freeze({name:"橡木茶桌",price:8,max:3,style:"table",description:"手工木桌，适合放一杯热茶。"}),
 plant:Object.freeze({name:"月芽盆栽",price:4,max:3,style:"plant",description:"一抹绿意，让房间更有生机。"}),
 chest:Object.freeze({name:"橡木储藏箱",price:10,max:1,style:"chest",description:"摆放后可在小屋存取40份生活物品，背包满了也能继续收集。"}),
 stove:Object.freeze({name:"暖炉料理台",price:12,max:1,style:"stove",description:"摆放后可在家烘焙、冲泡茶饮与熬制暖汤，原料配方不变。"}),
 riverLantern:Object.freeze({name:"月湾拾光灯",max:3,style:"riverLantern",inputs:Object.freeze({fallenwood:1,riverstone:1}),description:"用亲手收集的银杏落枝与月湾圆石制作，柔蓝的装饰灯，不出售。"}),
 windChime:Object.freeze({name:"林语风铃",max:3,style:"windChime",inputs:Object.freeze({fallenwood:1,windfiber:1}),description:"东境藤丝与银杏落枝编成木架上的风铃，摆放在私人小屋中轻轻摇曳，不出售。"}),
 moonVase:Object.freeze({name:"月潮花瓶",max:3,style:"moonVase",inputs:Object.freeze({moonflower:1,tideShell:1}),description:"种植月光花，退潮时采集潮音贝，在齿轮工坊制作。淡蓝贝壳托着金色花朵，摆放于私人小屋，不出售。"}),
 medalShelf:Object.freeze({name:"星旅纪念架",max:1,style:"medalShelf",inputs:Object.freeze({fallenwood:1,riverstone:1}),description:"银杏落枝与月湾圆石制成的三格私人纪念架，可陈列已真实获得的旅行纪念，不出售。"}),
 homeAquarium:Object.freeze({name:"月湾水景缸",max:1,style:"homeAquarium",inputs:Object.freeze({fallenwood:1,riverstone:1}),description:"银杏落枝和月湾圆石制成的私人水景缸，可以放入真实持有的一条鱼欣赏，再取回背包，不出售。"})
});
// Finite permanent construction slots, separate for each world. No public
// contributor identity; personal receipts reference the actual world event.
const TRAIL_SLOTS=Object.freeze({
 west:Object.freeze({x:8,y:24,place:"park",name:"银杏路口"}),
 bridge:Object.freeze({x:14,y:24,place:"harbor",name:"月湾桥畔"}),
 east:Object.freeze({x:21,y:24,place:"harbor",name:"月湾东岸"})
});
function trailRecord(w,id){
 const history=Array.isArray(w?.lanternTrail)?w.lanternTrail:[];
 const raw=history.find(r=>r?.slot===id&&Number.isSafeInteger(r.at)&&r.at>=0&&r.at<=w.minute&&Number.isSafeInteger(r.eventId)&&r.eventId>0);
 return raw?{slot:id,at:raw.at,eventId:raw.eventId}:null;
}
// A nearby landmark can be perceived from a walked tile or a standing
// working/leisure position. At night the light is visible farther away.
function trailSightRadius(phase){return phase==="night"?5:phase==="day"?3:0}
function trailSightDistance(point,slot,phase){
 const radius=trailSightRadius(phase);
 if(!radius||!point||!slot||!mapPassable(point.x,point.y)||Math.abs(point.x-slot.x)+Math.abs(point.y-slot.y)>radius)return null;
 const path=mapRoute(point,slot);return path&&path.length<=radius?path.length:null;
}
function residentTrailHistory(w,n){
 const seen=new Set(),out=[];
 for(const r of Array.isArray(n?.trailSightings)?n.trailSightings:[]){
  if(!r||typeof r.slot!=="string"||!Object.hasOwn(TRAIL_SLOTS,r.slot)||!["day","night"].includes(r.phase))continue;
  const slot=TRAIL_SLOTS[r.slot],build=trailRecord(w,r.slot),key=r.slot+"|"+r.phase;
  if(seen.has(key)||!build||build.eventId!==r.buildEventId||!Number.isSafeInteger(r.at)||r.at<30||r.at>w.minute||build.at>r.at-30||
   !Number.isSafeInteger(r.eventId)||r.eventId<=build.eventId||!Number.isInteger(r.step)||r.step<0||r.step>5||
   (climateAt(r.at).night?"night":"day")!==r.phase||climateAt(r.at).night!==climateAt(r.at-30).night||
   trailSightDistance(r,slot,r.phase)===null)continue;
  seen.add(key);out.push({slot:r.slot,phase:r.phase,at:r.at,eventId:r.eventId,buildEventId:r.buildEventId,x:r.x,y:r.y,step:r.step});
 }
 return out.sort((a,b)=>b.at-a.at||b.eventId-a.eventId);
}
// The library's public chronicle is a projection of retained world evidence,
// never a copy of raw logs, player dialogue, contributor identities or guesses.
// Select one earliest confirmed original resident per lamp/day-night pair.
const CHRONICLE_RESIDENTS=Object.freeze({bai:"白曦",cheng:"橙璃",lan:"蓝团",mi:"蜜芽",shi:"砾石",qing:"青禾",xi:"汐舟",ye:"夜铃",hui:"绘溪",post:"小邮"});
function chronicleChapters(w){
 return Object.entries(TRAIL_SLOTS).map(([id,slot])=>{
  const build=trailRecord(w,id),observations=[];
  if(build&&build.eventId<1000000000){
   const candidates=(w?.npcs||[]).filter(n=>Object.hasOwn(CHRONICLE_RESIDENTS,n.id)).flatMap(n=>residentTrailHistory(w,n).filter(r=>{
    if(r.slot!==id||r.eventId>=1000000000)return false;
    return (n.memory||[]).some(m=>m.type==="trailSight"&&m.eventId===r.eventId&&m.at===r.at&&m.sourceSnapshot?.eventId===r.eventId&&m.sourceSnapshot?.at===r.at&&m.slotId===r.slot&&m.phase===r.phase&&m.observedX===r.x&&m.observedY===r.y&&m.traceStep===r.step&&m.evidenceIds?.includes(r.buildEventId));
   }).map(r=>({observerId:n.id,observerName:CHRONICLE_RESIDENTS[n.id],...r}))).sort((a,b)=>a.at-b.at||a.eventId-b.eventId||a.observerId.localeCompare(b.observerId));
   for(const phase of ["day","night"]){const r=candidates.find(r=>r.phase===phase);if(r)observations.push(r);}
  }
  return {id,title:slot.name+"灯影",status:observations.length?"published":build?"unseen":"unbuilt",observations};
 });
}
function libraryChronicleView(w){
 const chapters=chronicleChapters(w),deliveries=cafeChronicleHistory(w),near=!!w?.player&&landmarkNear(w.player,"library"),available=chapters.filter(c=>c.status==="published").length;
 return {near,available,total:chapters.length,deliveryCount:deliveries.length,...(near?{deliveries}:{}),chapters:chapters.map(c=>({id:c.id,title:c.title,status:c.status,count:c.observations.length,...(near?{observations:c.observations}:{})}))};
}
function chronicleSite(w,eventId){
 const v=libraryChronicleView(w);if(!v.near||!Number.isSafeInteger(eventId))return null;
 const r=v.chapters.flatMap(c=>c.observations||[]).find(r=>r.eventId===eventId);
 if(!r){
  const d=v.deliveries?.find(d=>[d.loadEventId,d.arrivalEventId,d.sale?.eventId].includes(eventId));if(!d)return null;
  const load=eventId===d.loadEventId,arrival=eventId===d.arrivalEventId,placeId=load?"bakery":"cafe",p=MAP_CONFIG.places[placeId];
  return {eventId,at:load?d.loadedAt:arrival?d.arrivedAt:d.sale.at,x:p.x,y:p.y,placeId,name:p.name,precision:"镇志保留的实际交易地标中心"};
 }
 const slot=TRAIL_SLOTS[r.slot];
 return {eventId:r.eventId,at:r.at,x:r.x,y:r.y,placeId:slot.place,name:slot.name+"附近",precision:"镇志保留的实际观察坐标",step:r.step};
}
function isChronicleQuery(q){return /月影镇志|小镇镇志|图书馆.{0,8}镇志|镇志/.test(q)}
function chronicleContext(w,n,q){
 if(n.id==="post"&&/邮路巡访|邮路复核|巡访报告/.test(q)){const v=postalReviewView(w);return {kind:"privatePostalReview",record:v.record,visits:v.visits,complete:v.done,note:"当前旅人私人巡访卡真实走访和实际交付证据，未完成不能说已发纪念；回访不代表旅人目击早先的邮差工作。"};}

 if(n.id==="qing"&&/农事实习|农事手册|农事证书/.test(q)){
  const v=farmStudyView(w);return {kind:"privateFarmStudy",count:v.count,certificate:v.certificate,records:v.records,note:"私人手册仅以服务端真实播种、浇水、收获证据为准。证书只有当面核验后才签发；未签发不声称已领取。不是青禾亲眼观察种植过程。"};
 }
 if(n.id!=="bai"||!isChronicleQuery(q))return undefined;
 return {kind:"worldArchive",deliveries:cafeChronicleHistory(w).map(r=>({loadedAt:r.loadedAt,loadEventId:r.loadEventId,arrivedAt:r.arrivedAt,arrivalEventId:r.arrivalEventId,...(r.sale?{sale:{at:r.sale.at,eventId:r.sale.eventId,buyer:CHRONICLE_RESIDENTS[r.sale.buyerId]||"一位居民",price:r.sale.price,satietyGained:r.sale.satietyGained}}:{})})),chapters:chronicleChapters(w).filter(c=>c.status==="published").map(c=>({title:c.title,observations:c.observations.map(r=>({observer:r.observerName,phase:r.phase,at:r.at,eventId:r.eventId}))})),note:"公开档案来源于署名居民实际见闻；不是白曦的亲历或与观察者直接交流；面包纪事仅为实际装载、送达及已证实交易，不把计划或未证实出售说成完成。"};
}
function trailView(w){
 const p=w.player,house=houseView(w),receipts=Array.isArray(p.trailContributions)?p.trailContributions:[];
 const entries=Object.entries(TRAIL_SLOTS).map(([id,slot])=>{
  const record=trailRecord(w,id);
  const mine=!!record&&receipts.some(r=>r?.slot===id&&r.buildEventId===record.eventId&&r.at===record.at&&Number.isSafeInteger(r.eventId)&&r.eventId>0);
  const near=Math.abs(p.x-slot.x)+Math.abs(p.y-slot.y)<=3&&mapRoute(p,slot)?.length<=3;
  return {id,...slot,record,mine,near};
 });
 return {entries,count:entries.filter(e=>e.record).length,total:entries.length,contributed:entries.filter(e=>e.mine).length,available:house.available.riverLantern,owned:house.owned.riverLantern};
}
const CHEST_CAPACITY=40;
const CHEST_ITEMS=Object.freeze(COLLECTION.map(e=>e.id));
function houseCell(x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<HOUSE.width&&y>=0&&y<HOUSE.height?x+","+y:null}
// An original fictional companion is a personal save field, not a shared
// resident, inventory item or autonomous inference loop. There is no neglect penalty.
// Fictional companion play: two immutable safe perches and a separate call tile.
const PET_PERCH_STATIONS=Object.freeze([
 Object.freeze({id:"grass",name:"草径木桩",perch:Object.freeze({x:42,y:30}),call:Object.freeze({x:45,y:30})}),
 Object.freeze({id:"flower",name:"花径木桩",perch:Object.freeze({x:44,y:33}),call:Object.freeze({x:47,y:33})})
]);
function petPerchWindow(minute){const c=climateAt(minute);return !c.night&&["clear","cloud"].includes(c.weather)}
function petPerchAt(p,point){return !!point&&mapPassable(p?.x,p?.y)&&p.x===point.x&&p.y===point.y}
function petPerchActive(w){
 const pet=w?.player?.travelPet,r=pet?.perchPractice,s=PET_PERCH_STATIONS.find(s=>s.id===r?.station),now=w?.minute;
 if(pet?.id!=="starfinch"||pet.mode!=="following"||!Number.isSafeInteger(pet.adoptedAt)||pet.adoptedAt<0||!Number.isSafeInteger(pet.adoptEventId)||pet.adoptEventId<=0||!Number.isSafeInteger(now)||!s||!Number.isSafeInteger(r.startedAt)||r.startedAt<pet.adoptedAt||r.startedAt>now||Math.floor(r.startedAt/1440)!==Math.floor(now/1440)||!petPerchWindow(now)||!petPerchWindow(r.startedAt)||!Number.isSafeInteger(r.startId)||r.startId<=pet.adoptEventId||!petPerchAt(r,s.perch))return null;
 const e=w.events?.find(e=>e.id===r.startId);if(e&&(e.eventType!=="travelPetPerched"||e.station!==s.id||e.at!==r.startedAt||!petPerchAt(e,s.perch)||e.adoptEventId!==pet.adoptEventId))return null;
 return {...r,station:s.id,name:s.name,perch:s.perch,call:s.call};
}
function petPerchView(w){
 const v=travelPetView(w),p=w.player||{},active=petPerchActive(w),records=Array.isArray(v.pet?.perchRecords)?v.pet.perchRecords:[],open=petPerchWindow(w.minute);
 const entries=PET_PERCH_STATIONS.map(s=>{
  const r=records.find(r=>r?.station===s.id&&Number.isSafeInteger(r.startId)&&r.startId>v.pet.adoptEventId&&Number.isSafeInteger(r.eventId)&&r.eventId>r.startId&&Number.isSafeInteger(r.startedAt)&&r.startedAt>=v.pet.adoptedAt&&Number.isSafeInteger(r.at)&&r.at>=r.startedAt&&r.at<=w.minute&&Math.floor(r.startedAt/1440)===Math.floor(r.at/1440)&&petPerchWindow(r.startedAt)&&petPerchWindow(r.at)&&petPerchAt(r,s.perch)&&r.callX===s.call.x&&r.callY===s.call.y);
  const start=r&&w.events?.find(e=>e.id===r.startId),event=r&&w.events?.find(e=>e.id===r.eventId),record=r&&(!start||start.eventType==="travelPetPerched"&&start.station===s.id&&start.at===r.startedAt&&petPerchAt(start,s.perch)&&start.adoptEventId===v.pet.adoptEventId)&&(!event||event.eventType==="travelPetRecalled"&&event.station===s.id&&event.at===r.at&&event.startId===r.startId&&petPerchAt(event,s.call)&&event.adoptEventId===v.pet.adoptEventId)?r:null;
  return {...s,record,near:petPerchAt(p,s.perch),canStart:v.following&&open&&!active&&!record&&petPerchAt(p,s.perch)};
 });
 return {entries,active,open,adopted:!!v.pet,following:v.following,canRecall:!!active&&petPerchAt(p,active.call),count:entries.filter(r=>r.record).length,total:entries.length};
}
function travelPetView(w){
 const p=w.player||{},r=p.travelPet,day=Math.floor(w.minute/1440),valid=!!(r?.id==="starfinch"&&Number.isSafeInteger(r.adoptedAt)&&r.adoptedAt>=0&&r.adoptedAt<=w.minute&&Number.isSafeInteger(r.adoptEventId)&&r.adoptEventId>0&&["following","home"].includes(r.mode)&&Number.isInteger(r.care)&&r.care>=0&&r.care<=10);
 const pet=valid?r:null,perched=!!pet&&!!petPerchActive(w),nearMeadow=!!w.player&&(mapRoute(p,MAP_CONFIG.places.meadow)?.length??Infinity)<=3,nearHome=!!w.player&&(mapRoute(p,MAP_CONFIG.places.cottage)?.length??Infinity)<=3;
 const c=climateAt(w.minute),open=!c.night&&["clear","cloud"].includes(c.weather),fed=!!pet&&pet.lastFeedDay===day,berries=p.inventory?.starberry||0;
 return {pet,nearMeadow,nearHome,open,day,fed,berries,following:pet?.mode==="following"&&!perched,perched,canAdopt:!pet&&nearMeadow&&open,canFeed:!!pet&&!perched&&!fed&&pet.care<10&&(pet.mode==="following"||nearHome)&&berries>0,canToggle:!!pet&&nearHome};
}
// Four fixed scenic memories, opened only by a real walk with the adopted bird.
const PET_SCENES=Object.freeze({pond:{title:"池边同游",icon:"🌊"},park:{title:"银杏树下",icon:"🍂"},spring:{title:"松泉小憩",icon:"🌲"},observatory:{title:"观星台同游",icon:"✨"}});
function travelPetAlbumView(w){
 const v=travelPetView(w),p=w.player||{},raw=v.pet?.album||{},entries=Object.entries(PET_SCENES).map(([place,scene])=>{
  const point=MAP_CONFIG.places[place],r=Object.hasOwn(raw,place)?raw[place]:null,record=r?.place===place&&Number.isSafeInteger(r.eventId)&&r.eventId>v.pet.adoptEventId&&Number.isSafeInteger(r.at)&&r.at>=v.pet.adoptedAt&&r.at<=w.minute?r:null;
  const near=Math.abs(p.x-point.x)+Math.abs(p.y-point.y)<=3&&(mapRoute(p,point)?.length??Infinity)<=3;
  return {place,name:point.name,...scene,record,near,available:v.following&&near&&!record};
 });
 return {entries,count:entries.filter(e=>e.record).length,total:entries.length,following:v.following};
}
// Exact unweighted grid search over (legal tile, visited scenic mask).
// The mask is only a route-planning projection; registration stays explicit.
function travelPetRoutePlan(w,returnHome=true){
 const a=travelPetAlbumView(w);
 if(!a.following)return null;
 return multiLandmarkRoute(w?.player,a.entries.filter(e=>!e.record).map(e=>e.place),returnHome);
}
// Reused by the personal passport. Four destinations bound search memory
// to 16 * map cells. No simulated stamp, resource, or player mutation.
function multiLandmarkRoute(p,missing,returnHome=false){
 if(!mapPassable(p?.x,p?.y)||!Array.isArray(missing)||missing.length>4||new Set(missing).size!==missing.length||missing.some(id=>typeof id!=="string"||!Object.hasOwn(MAP_CONFIG.places,id)))return null;
 const width=MAP_CONFIG.width,height=MAP_CONFIG.height,n=width*height,full=(1<<missing.length)-1,pass=new Uint8Array(n),masks=new Uint8Array(n),home=new Uint8Array(n);
 const tile=(x,y)=>y*width+x,point=i=>({x:i%width,y:Math.floor(i/width)});
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(mapPassable(x,y))pass[tile(x,y)]=1;
 const neighbors=i=>[i%width<width-1?i+1:-1,i%width>0?i-1:-1,i+width<n?i+width:-1,i-width>=0?i-width:-1].filter(j=>j>=0&&pass[j]);
 function radius(place,mark){
  const q=[{i:tile(MAP_CONFIG.places[place].x,MAP_CONFIG.places[place].y),d:0}],seen=new Set([q[0].i]);
  for(let k=0;k<q.length;k++){const u=q[k];mark(u.i);if(u.d===3)continue;for(const j of neighbors(u.i))if(!seen.has(j)){seen.add(j);q.push({i:j,d:u.d+1})}}
 }
 missing.forEach((place,b)=>radius(place,i=>masks[i]|=1<<b));if(returnHome)radius("cottage",i=>home[i]=1);
 const startTile=tile(p.x,p.y),start=masks[startTile]*n+startTile,prev=new Int32Array((full+1)*n).fill(-1),queue=new Int32Array(prev.length);let head=0,tail=1,end=-1;
 queue[0]=start;prev[start]=start;
 while(head<tail){const state=queue[head++],i=state%n,mask=Math.floor(state/n);
  if(mask===full&&(!returnHome||home[i])){end=state;break}
  for(const j of neighbors(i)){const next=(mask|masks[j])*n+j;if(prev[next]<0){prev[next]=state;queue[tail++]=next}}
 }
 if(end<0)return null;
 const states=[];for(let cur=end;;cur=prev[cur]){states.push(cur);if(cur===start)break}states.reverse();
 const visits=[];let mask=0;
 states.forEach((state,steps)=>{const next=Math.floor(state/n),newBits=next&~mask;
  missing.forEach((place,b)=>{if(newBits&(1<<b))visits.push({place,point:point(state%n),steps})});mask=next;
 });
 if(returnHome)visits.push({place:"cottage",point:point(end%n),steps:states.length-1});
 return {steps:states.length-1,visits,path:states.slice(1).map(state=>point(state%n)),next:visits[0]||null};
}
function passportRoutePlan(w,places){
 if(!Array.isArray(places)||places.length>4||new Set(places).size!==places.length||places.some(id=>typeof id!=="string"||!Object.hasOwn(MAP_CONFIG.places,id)))return null;
 const visited=new Set(explorationHistory(w?.player).map(r=>r.id)),missing=places.filter(id=>!visited.has(id));
 const route=multiLandmarkRoute(w?.player,missing,false);return route?{...route,total:places.length,completed:places.length-missing.length,remaining:missing.length}:null;
}
function travelPetVisual(w){const v=w?.player?.travelPet;return v?.id==="starfinch"&&v.mode==="following"&&!petPerchActive(w)&&Number.isSafeInteger(v.adoptEventId)&&v.adoptEventId>0?{id:"starfinch",name:"星羽雀"}:null}
function houseView(w){
 const h=w?.player?.house||{},owned={},placements={},available={};
 for(const [id,item] of Object.entries(FURNITURE)){
  const n=h.owned?.[id];owned[id]=Number.isSafeInteger(n)&&n>0?Math.min(n,item.max):0;available[id]=owned[id];
 }
 for(let y=0;y<HOUSE.height;y++)for(let x=0;x<HOUSE.width;x++){
  const key=houseCell(x,y),id=h.placements?.[key];
  if(!Object.hasOwn(HOUSE.reserved,key)&&typeof id==="string"&&Object.hasOwn(FURNITURE,id)&&available[id]>0){placements[key]=id;available[id]--}
 }
 const storage={};let stored=0;
 for(const id of CHEST_ITEMS){
  const n=h.storage?.[id];if(Number.isSafeInteger(n)&&n>0&&stored<CHEST_CAPACITY){storage[id]=Math.min(n,CHEST_CAPACITY-stored);stored+=storage[id]}
 }
 return {owned,placements,available,count:Object.keys(placements).length,storage,stored,capacity:CHEST_CAPACITY,chestPlaced:Object.values(placements).includes("chest"),stovePlaced:Object.values(placements).includes("stove")};
}

// One real fish is held in escrow in this private decoration. Not part of
// the public aquarium, fish tour, shop inventory, or collection acquisition.
function homeAquariumView(w,h=houseView(w)){
 const p=w?.player,r=p?.homeAquarium,owned=h.owned.homeAquarium>0,placed=Object.values(h.placements).includes("homeAquarium");
 const valid=owned&&r&&Object.hasOwn(FISH_SPECIES,r.item)&&Number.isSafeInteger(r.eventId)&&r.eventId>0&&r.eventId<=w.seq&&Number.isSafeInteger(r.at)&&r.at>=0&&r.at<=w.minute;
 const e=valid?w.events?.find(e=>e.id===r.eventId):null;
 const fish=valid&&(!e||e.eventType==="homeAquariumStocked"&&e.itemId===r.item&&e.quantity===1&&e.at===r.at)?{item:r.item,eventId:r.eventId,at:r.at}:null;
 const near=landmarkNear(p,HOUSE.location),held=fish?(p.inventory?.[fish.item]||0):0;
 return {owned,placed,near,fish,full:!!fish&&held>=ITEMS[fish.item].max,entries:Object.keys(FISH_SPECIES).map(id=>({id,held:p?.inventory?.[id]||0}))};
}

// The bed is fixed in every personal cottage, including old saves. A
// rest window is at most sixteen real half-hour simulation steps.
function homeRestTarget(minute){
 if(!Number.isSafeInteger(minute)||minute<0||minute%30||minute>Number.MAX_SAFE_INTEGER-1440)return null;
 const day=Math.floor(minute/1440),time=minute%1440;
 return time>=1320?(day+1)*1440+360:time<360?day*1440+360:null;
}
function homeRestView(w){
 const target=homeRestTarget(w?.minute),near=landmarkNear(w?.player,HOUSE.location),r=w?.player?.lastHomeRest;
 const valid=r&&Number.isSafeInteger(r.eventId)&&r.eventId>0&&r.eventId<(1000000000)&&r.eventId<=w.seq&&homeRestTarget(r.from)===r.at&&Number.isSafeInteger(r.steps)&&r.steps>=1&&r.steps<=16&&r.at-r.from===r.steps*30&&r.at<=w.minute;
 const e=valid?w.events?.find(e=>e.id===r.eventId):null,last=valid&&(!e||e.eventType==="homeRested"&&e.at===r.at&&e.from===r.from&&e.steps===r.steps&&e.placeId===HOUSE.location)?{eventId:r.eventId,from:r.from,at:r.at,steps:r.steps}:null;
 const next=target!==null?target:(Math.floor(w.minute/1440)+(w.minute%1440>=1320?1:0))*1440+1320;
 return {near,available:near&&target!==null,targetAt:target,steps:target===null?0:(target-w.minute)/30,nextBedtime:target===null?next:null,last};
}
// The shelf projects real achievements already recorded in this personal
// world. Nothing is consumed, granted again, or copied between saves.
const MEDAL_SHELF_SLOTS=3;
function medalShelfView(w,h=houseView(w)){
 const p=w.player,t=tourView(w),fish=p?.fishTour?fishTourView(w):null,stars=starChartHistory(w),books=p?.libraryTrail?libraryTrailView(w):null,riddle=starRiddleView(w),release=fishReleaseHistory(w),survey=tideSurveyView(w,false),farm=farmStudyView(w,false);
 const match=(id,test)=>{const e=w.events?.find(e=>e.id===id);return !e||test(e)};
 const tourProof=t.complete&&t.history.every((r,i)=>match(r.eventId,e=>e.eventType===(i===t.total-1?"tourCompleted":"tourStopRecorded")&&e.placeId===r.id&&e.at===r.at&&e.tourStage===i+1))?t.history.map(r=>r.eventId):[];
 const readingProof=books?.records.every(r=>match(r.returnEventId,e=>e.eventType==="libraryBookReturned"&&e.bookId===r.id&&e.at===r.returnAt&&e.evidenceIds?.[0]===r.borrowEventId&&e.evidenceIds?.[1]===r.readEventId))?books.records.map(r=>r.returnEventId):[];
 const riddleProof=riddle.complete&&match(riddle.completionEventId,e=>e.eventType==="starRiddleCompleted"&&e.placeId==="plaza"&&e.at===riddle.completedAt)?[riddle.completionEventId]:[];
 const farmHarvests=FARM_STUDY_REQUIRED.map(id=>farm.records.find(r=>r.itemId===id)),cert=farm.certificate;
 const farmProof=cert&&Number.isSafeInteger(cert.at)&&Number.isSafeInteger(cert.eventId)&&cert.eventId<=w.seq&&cert.evidenceIds?.length===2&&farmHarvests.every((r,i)=>r&&r.harvestEventId>0&&r.harvestEventId<cert.eventId&&r.harvestedAt<=cert.at&&r.harvestEventId===cert.evidenceIds[i]&&match(r.harvestEventId,e=>e.eventType==="farmHarvested"&&e.itemId===r.itemId&&e.at===r.harvestedAt&&e.evidenceIds?.[0]===r.plantEventId&&e.evidenceIds?.[1]===r.waterEventId))&&match(cert.eventId,e=>e.eventType==="farmStudyCertified"&&e.at===cert.at&&e.npcId==="qing"&&e.evidenceIds?.join("|")===cert.evidenceIds.join("|"))?[cert.eventId]:[];
 const award=(id,title,icon,count,total,evidence,at,tab)=>({id,title,icon,count,total,earned:count===total&&evidence.length>0&&evidence.every(id=>Number.isSafeInteger(id)&&id>0)&&new Set(evidence).size===evidence.length&&Number.isSafeInteger(at)&&at<=w.minute,at,evidenceIds:evidence,tab});
 const entries=[
  award("waterTour","水岸漫游","🌊",t.count,t.total,tourProof,t.history.at(-1)?.at,"quests"),
  award("fishTour","三水钓手","🎣",fish?.count||0,3,fish?.complete?[fish.complete.eventId]:[],fish?.complete?.at,"fish"),
  award("starCharts","四季观星纪念","✦",stars.length,STAR_CHARTS.length,stars.map(r=>r.eventId),stars.length?Math.max(...stars.map(r=>r.at)):null,"nature"),
  award("reading","月影阅读旅人","📚",books?.count||0,LIBRARY_TRAILS.length,readingProof,books?.records.at(-1)?.returnAt,"place"),
  award("riddle","星轨寻谜证书","🏅",riddle.count,3,riddleProof,riddle.completedAt,"quests"),
  award("fishRelease","水岸守护者","🐟",release.length,Object.keys(FISH_SPECIES).length,release.map(r=>r.eventId),release.at(-1)?.at,"fish"),
  award("tideSurvey","潮岸测绘员","🌊",survey.records.length+(survey.completed?1:0),3,survey.completed?[survey.completed.eventId]:[],survey.completed?.at,"nature"),
  award("farmStudy","星灯农事实习证书","🌱",farm.count+(farmProof.length?1:0),3,farmProof,cert?.at,"farm")
 ];
 const slots=Array(MEDAL_SHELF_SLOTS).fill(null),used=new Set(),eventIds=new Set();
 if(h.owned.medalShelf>0)for(const r of Array.isArray(p?.medalShelf)?p.medalShelf:[]){
  const e=entries.find(e=>e.id===r?.id&&e.earned);
  if(!e||!Number.isInteger(r.slot)||r.slot<0||r.slot>=MEDAL_SHELF_SLOTS||slots[r.slot]||used.has(r.id)||eventIds.has(r.eventId)||!Number.isSafeInteger(r.eventId)||r.eventId<=Math.max(...e.evidenceIds)||!Number.isSafeInteger(r.at)||r.at<e.at||r.at>w.minute||r.evidenceIds?.length!==e.evidenceIds.length||!e.evidenceIds.every((id,i)=>id===r.evidenceIds[i]))continue;
  const event=w.events?.find(a=>a.id===r.eventId);
  if(event&&(event.eventType!=="medalShelfDisplayed"||event.at!==r.at||event.medalId!==r.id||event.slot!==r.slot||event.evidenceIds?.length!==e.evidenceIds.length||!e.evidenceIds.every((id,i)=>id===event.evidenceIds[i])))continue;
  slots[r.slot]={slot:r.slot,id:r.id,at:r.at,eventId:r.eventId,title:e.title,icon:e.icon,evidenceIds:e.evidenceIds.slice()};used.add(r.id);eventIds.add(r.eventId);
 }
 return {owned:h.owned.medalShelf>0,placed:Object.values(h.placements).includes("medalShelf"),near:landmarkNear(p,HOUSE.location),slots,entries,earned:entries.filter(e=>e.earned).length};
}
// One concrete profession-based request per in-game day, per personal save.
const DAILY_REQUESTS=Object.freeze([
 Object.freeze({id:"bakery-berries",npc:"mi",item:"starberry",name:"面包房的新鲜星莓",reason:"蜜芽需要新鲜星莓准备今天的点心。",reward:7,relation:5,tab:"farm"}),
 Object.freeze({id:"kitchen-fish",npc:"lan",item:"moonbass",name:"蓝团的鲜鱼料理",reason:"蓝团想用月湾鲈鱼为居民准备料理。",reward:9,relation:6,tab:"fish"}),
 Object.freeze({id:"orchard-tart",npc:"qing",item:"starberryTart",name:"青禾的分享甜点",reason:"青禾想用星莓挞招待果园的朋友们。",reward:12,relation:8,tab:"bag"})
]);
// Extra commission templates are selected only by a validated model proposal.
// The old three-day free rotation is deliberately unchanged.
const AI_DAILY_REQUESTS=Object.freeze([
 ...DAILY_REQUESTS,
 Object.freeze({id:"library-bread",npc:"bai",item:"honeyBread",name:"白曦的读书会点心",reason:"白曦想准备一份蜜果面包，和读书会的朋友分享。",reward:6,relation:4,tab:"bag"}),
 Object.freeze({id:"cafe-sunroot",npc:"cheng",item:"sunroot",name:"橙璃的日光便餐",reason:"橙璃想为咖啡馆准备一份日光萝卜便餐。",reward:6,relation:5,tab:"farm"}),
 Object.freeze({id:"workshop-fish",npc:"shi",item:"silverfish",name:"砾石的午间便当",reason:"砾石需要一条星池银鱼，给忙碌的工坊生活添点味道。",reward:6,relation:5,tab:"fish"}),
 Object.freeze({id:"harbor-bread",npc:"xi",item:"honeyBread",name:"汐舟的渡船点心",reason:"汐舟想带一份蜜果面包，作为巡航途中的点心。",reward:6,relation:4,tab:"bag"}),
 Object.freeze({id:"observatory-flower",npc:"ye",item:"moonflower",name:"观星台的月光花",reason:"夜铃想用一朵月光花装点观星台，这不是制作观星日记标本的故事任务。",reward:13,relation:7,tab:"farm"}),
 Object.freeze({id:"artist-flower",npc:"hui",item:"moonflower",name:"绘溪的月色写生",reason:"绘溪想观察月光花的色彩，为下一张画稿寻找灵感。",reward:13,relation:7,tab:"farm"}),
 Object.freeze({id:"post-bread",npc:"post",item:"honeyBread",name:"小邮的邮路点心",reason:"小邮想准备一份蜜果面包，作为跑邮路时的点心。",reward:6,relation:4,tab:"bag"})
]);
function plannedDailyRequest(w,day){
 const record=Array.isArray(w?.aiDailyRequests)?w.aiDailyRequests.find(r=>r?.day===day):null;
 const spec=record&&AI_DAILY_REQUESTS.find(r=>r.id===record.id&&w.npcs?.some(n=>n.id===r.npc));
 return spec&&Number.isSafeInteger(record.eventId)&&record.eventId>0?{...spec,day,origin:"ai",planningEventId:record.eventId}:null;
}
function dailyContext(w,n){
 const d=dailyView(w),next=plannedDailyRequest(w,Math.floor(w.minute/1440)+1);
 return {today:d&&d.npc===n.id?{id:d.id,name:d.name,item:d.item,status:d.status,origin:d.origin}:null,tomorrow:next&&next.npc===n.id?{name:next.name,item:next.item,day:next.day,planningEventId:next.planningEventId}:null};
}
function dailyView(w){
 if(!w?.player||!Number.isSafeInteger(w.minute)||w.minute<0)return null;
 const day=Math.floor(w.minute/1440),spec=plannedDailyRequest(w,day)||{...DAILY_REQUESTS[day%DAILY_REQUESTS.length],origin:"rule"},saved=w.player.dailyRequest;
 const status=saved?.day===day&&saved.id===spec.id&&["accepted","complete"].includes(saved.status)?saved.status:"available";
 const npc=w.npcs?.find(n=>n.id===spec.npc),held=w.player.inventory?.[spec.item]||0;
 return {...spec,day,status,held,npcName:npc?.name||"",remaining:(day+1)*1440-w.minute};
}

// Read-only preparation advice for today's real commission. A source may
// supply a required item, but delivery still requires acceptance and actual
// proximity to the moving resident before midnight.
// A compact read-only list of genuinely available options, not a new quest
// system. The browser can supply its existing single-BFS route resolver.
function todayOpportunityView(w,routeTo=null){
 if(!w?.player||!mapPassable(w.player.x,w.player.y)||!Number.isSafeInteger(w.minute)||w.minute<0)return {rows:[],count:0,near:0};
 const p=w.player,all=[],field=typeof routeTo==="function"?routeTo:t=>mapLegalRadiusRoute(p,t,t.radius);
 const point=(id,label)=>{const pos=MAP_CONFIG.places[id];return pos?{x:pos.x,y:pos.y,radius:3,label:label||pos.name}:null};
 const resident=id=>{const n=w.npcs?.find(n=>n.id===id);return n&&mapPassable(n.x,n.y)?{x:n.x,y:n.y,radius:3,label:n.name+" · 当前坐标",moving:!!n.destination}:null};
 const add=(id,title,icon,detail,entry,target,priority,timing)=>{
  if(target!==null&&!mapPassable(target?.x,target?.y))return;
  const path=target===null?[]:field(target);if(!Array.isArray(path))return;
  all.push({id,title,icon,detail,entry,target,path,steps:path.length,near:path.length===0,priority,timing});
 };
 const cap=(id,qty=1)=>Object.hasOwn(ITEMS,id)&&collectionCount(p.inventory?.[id])+qty<=ITEMS[id].max;
 const fish=fishingView(w);if(fish.stage==="ready"&&cap(fish.item)){
  const s=FISHING[fish.spot];add("fish-ready","收竿 · "+ITEMS[fish.item].name,"🎣","鱼已咬钩；回到原钓点后明确收竿。","fish",{x:s.x,y:s.y,radius:3,label:s.name},0,"待收取");
 }
 for(const [id,plot] of Object.entries(FARM_PLOTS)){
  const v=cropView(w,id);if(v.stage==="ready"&&cap(v.kind,CROPS[v.kind].yield))add("farm-"+id,"收获"+ITEMS[v.kind].name,"🌱",plot.name+"已成熟 · 可收获 "+CROPS[v.kind].yield+" 份。","farm",{x:plot.x,y:plot.y,radius:3,label:plot.name},0,"待收取");
 }
 const seeds=farmSeedDrying(w);if(seeds?.ready&&farmSeedStock(w)[seeds.item]<FARM_SEED_CAP&&cropUnlocked(w,seeds.item))add("seed-ready","收取晾干种子","🌾","已晾干的"+ITEMS[seeds.item].name+"种子包可收取。","farm",point("orchard"),0,"待收取");
 const chart=starChartView(w);if(chart.available&&!chart.record)add("star-observe","观测「"+chart.spec.title+"」星图","✦","当前晴朗夜晚；实际辨认后收录。","stars",point("observatory"),1,"当前自然时机");
 for(const v of natureView(w).entries)if(v.available&&!v.record)add("nature-"+v.id,"记录「"+v.title+"」",v.icon,v.hint+"；此刻符合条件。","nature",point(v.place),1,"当前自然时机");
 for(const [id,node] of Object.entries(GATHER_NODES))if(node.seasonal&&gatherAvailability(id,w.minute).available&&!gatherRecord(p,id,w.minute)&&cap(node.item))add("gather-"+id,"采集"+ITEMS[node.item].name,ITEMS[node.item].icon,"当前天气或潮相开放，今天尚未采集且背包有空间。","gather",{x:node.x,y:node.y,radius:3,label:"采集点 ("+node.x+","+node.y+")"},1,"当前采集时机");
 const fair=fairView(w).current;if(fair?.open&&!fair.record&&collectionCount(p.inventory?.[fair.item])>0)add("fair","参加"+fair.name,fair.icon,"当前节日开放，已持有"+ITEMS[fair.item].name+" ×1。","fair",point(fair.place),1,"当前节日");
 const daily=dailyView(w);
 if(daily?.status==="available")add("daily-accept","接取「"+daily.name+"」","📋","今日委托可从任务栏接取；需要 "+ITEMS[daily.item].name+" ×1。","daily",null,2,"每日任务");
 if(daily?.status==="accepted"&&collectionCount(p.inventory?.[daily.item])>0){const t=resident(daily.npc);if(t)add("daily-deliver","交付「"+daily.name+"」","📦","背包已有"+ITEMS[daily.item].name+" ×1；按收件人当前位置会合。","daily",t,0,"每日任务");}
 const q=w.quest,main=q?.status==="available"?q.from:q?.status==="accepted"?q.to:null,t=main&&resident(main);
 if(t)add("main-book",q.status==="available"?"接取送书主线":"交付星光故事集","📖","主线尚未完成；走近实际居民后操作。","quests",t,2,"主线");
 if(p.publicId&&w.starAtlas?.charts){const owned=starChartHistory(w);for(const r of w.starAtlas.charts){const s=STAR_CHARTS.find(x=>x.id===r.id);if(s&&owned.some(x=>x.id===r.id)&&!r.mine&&[0,1].includes(r.count))add("atlas-"+r.id,"共绘「"+s.title+"」","✨","已有本人独立星图；共享展板仍有空位。","starAtlas",point("observatory"),2,"联机协作");}}
 const mail=mailView(w);if(mail.unread)add("mail-read","拆阅 "+mail.unread+" 封游戏来信","✉","来信已领取，可在任何位置阅读。","mail",null,0,"待阅读");
 if(mail.ready)add("mail-collect","领取 "+mail.ready+" 封游戏来信","📮","已解锁而尚未领取；在星光邮局办理。","mail",point("postoffice"),3,"待领取");
 const sort=postSortView(w);if(!sort.done&&!sort.damaged)add("post-sort",sort.record?"继续邮局分拣":"开始邮局分拣","📮","今日 "+sort.progress+"/4 封；无需材料，全部完成可获4或6星币。","postSort",point("postoffice"),3,"每日小游戏");
 // Most urgent nearby choices first, then the closest accessible goals.
 const band=r=>r.steps===0?0:r.steps<=12?1:2;
 const rows=all.sort((a,b)=>band(a)-band(b)||a.priority-b.priority||a.steps-b.steps||a.id.localeCompare(b.id));
 return {rows,count:rows.length,near:rows.filter(r=>r.near).length};
}
function dailySupplyGuide(w,publicWorld=false){
 const d=dailyView(w);if(!d||d.status==="complete")return null;
 const ready=collectionCount(w.player.inventory?.[d.item])>=1;
 const sources=ready?[]:itemAcquisitionGuide(w,{[d.item]:1},publicWorld)[0]?.sources||[];
 const recipe=Object.hasOwn(RECIPES,d.item)?RECIPES[d.item]:null;
 if(!ready&&recipe){
  const missing=recipeStatus(w.player.inventory,recipe).missing;
  sources.push({kind:"recipe",target:d.item,label:recipe.name+"配方",status:missing.length?"还缺 "+missing.map(([id,n])=>ITEMS[id].name+" ×"+Math.max(0,n-collectionCount(w.player.inventory?.[id]))).join("、")+" · 查看原料指南":"原料已齐 · 到"+recipe.station+"明确制作",travel:false,canSupplyToday:!missing.length});
 }
 return {day:d.day,id:d.id,status:d.status,item:d.item,ready,remaining:d.remaining,sources:sources.map(s=>{
  const faster=dailySupplyAcceleration(w,d,s);
  return {...s,canSupplyToday:s.kind==="basket"?!!s.travel:!!s.canSupplyToday,...(faster?{faster}:{})};
 })};
}
// Conditional estimates only: the ordinary path remains visible. Derive the
// shorter wait from actual watering eligibility or an unused, held bait.
function dailySupplyAcceleration(w,d,source){
 let minutes,label;
 if(source.kind==="farm"&&source.travel&&farmPlotUnlocked(w,source.target)&&cropUnlocked(w,d.item)){
  const c=cropView(w,source.target),spec=CROPS[d.item];
  if(c.kind===d.item&&c.canWater){minutes=c.remaining-30;label="到田边立即浇水";}
  else if(c.stage==="empty"&&spec.growMinutes>30&&Number.isSafeInteger(w.player.coins)&&w.player.coins>=spec.seedCost){minutes=spec.growMinutes-30;label="到田边播种并立即浇水";}
 }else if(source.kind==="fish"&&fishingView(w).stage==="idle"&&fishAvailableAt(d.item,w.minute,source.target)){
  const offer=fishOfferView(w,source.target).find(r=>r.id===d.item);
  if(offer?.baitHeld>0&&offer.baitMinutes!==null){minutes=offer.baitMinutes;label="到钓点使用星莓 ×1 作饵";}
 }
 if(!Number.isSafeInteger(minutes)||minutes<=0)return null;
 return {label,minutes,canSupplyToday:minutes<d.remaining};
}

// A permanent, one-time personal story chapter, not a rotating daily request.
const STORY=Object.freeze({id:"moonflower-journal",npc:"ye",place:"observatory",item:"moonflower",title:"夜铃的月光标本",reward:16,relation:8,
 opening:"夜铃想把一朵月光花压进观星日记，留下小镇的颜色与一份旅人的心意。",
 pressed:"月光花的花瓣已经压平，观星日记留下了第一枚标本。请把消息告诉夜铃。",
 journal:"今天，有一位旅人帮我把月光花压进观星日记。星光不必完全留住，但这份心意可以。"});
function storyView(w){
 if(!w?.player)return null;
 const saved=w.player.story,status=saved?.id===STORY.id&&["accepted","pressed","complete"].includes(saved.status)?saved.status:"available";
 return {...STORY,status,held:w.player.inventory?.[STORY.item]||0,npcName:w.npcs?.find(n=>n.id===STORY.npc)?.name||"夜铃",
 ...(status==="complete"&&Number.isSafeInteger(saved.completedAt)?{completedAt:saved.completedAt}:{}),...(status==="complete"&&Number.isSafeInteger(saved.completionEventId)?{completionEventId:saved.completionEventId}:{})};
}
const POSTCARD_STORY=Object.freeze({id:"scenery-postcard",npc:"hui",place:"atelier",title:"绘溪的风景明信片",reward:10,relation:8,opening:"绘溪想把旅人亲自记录的两种小镇景象画成一张明信片。选出你最喜欢的两页自然观察，一起留下小镇的颜色。"});
function postcardView(w){
 if(!w?.player)return null;
 const saved=w.player.postcardStory,status=saved?.id===POSTCARD_STORY.id&&["accepted","drafted","complete"].includes(saved.status)?saved.status:"available";
 const records=natureView(w).entries.filter(s=>s.record).map(s=>({id:s.id,title:s.title,name:s.name,icon:s.icon,record:s.record}));
 const ids=Array.isArray(saved?.scenes)&&saved.scenes.length===2&&new Set(saved.scenes).size===2?saved.scenes:[];
 const selected=ids.map(id=>records.find(s=>s.id===id)).filter(Boolean);
 return {...POSTCARD_STORY,status,records,selected,npcName:w.npcs?.find(n=>n.id===POSTCARD_STORY.npc)?.name||"绘溪",
  ...(status==="complete"&&Number.isSafeInteger(saved.completedAt)?{completedAt:saved.completedAt}:{}),...(status==="complete"&&Number.isSafeInteger(saved.completionEventId)?{completionEventId:saved.completionEventId}:{})};
}
// Orange's field archive: a snapshot, never an inferred attendance or schedule.
const DISTRICT_STORY=Object.freeze({id:"district-archive",npc:"cheng",title:"橙璃的街区生活档案",reward:8,relation:6,places:Object.freeze(["library","market","harbor"]),opening:"橙璃想整理一份真实的小镇生活档案。到图书馆、集市和码头记录当时的天气、时间及现场居民，再把三页档案带回给我。"});
function districtPresent(w,id){
 const point=MAP_CONFIG.places[id];if(!point||!DISTRICT_STORY.places.includes(id))return [];
 return (w.npcs||[]).filter(n=>!n.destination&&n.action!=="walk"&&Math.abs(n.x-point.x)+Math.abs(n.y-point.y)<=3&&landmarkNear(n,id)&&["read","work","rest","socialize","wander"].includes(n.action)).map(n=>({id:n.id,name:n.name,x:n.x,y:n.y,action:n.action}));
}
function districtStoryView(w){
 if(!w?.player)return null;
 const r=w.player.districtStory,validId=id=>Number.isSafeInteger(id)&&id>0,validAt=t=>Number.isSafeInteger(t)&&t>=0&&t<=w.minute;
 const accepted=r?.id===DISTRICT_STORY.id&&["accepted","complete"].includes(r.status)&&validId(r.acceptedEventId)&&validAt(r.acceptedAt);
 const rows=[],seenIds=new Set(),seenPlaces=new Set();
 if(accepted)for(const a of Array.isArray(r.records)?r.records:[]){
  if(!a||!DISTRICT_STORY.places.includes(a.place)||seenPlaces.has(a.place)||!validId(a.eventId)||a.eventId<=r.acceptedEventId||seenIds.has(a.eventId)||!validAt(a.at)||a.at<r.acceptedAt||a.weather!==climateAt(a.at).weather||!a.point||!landmarkNear(a.point,a.place)||!Array.isArray(a.residents)||a.residents.length>13||new Set(a.residents.map(n=>n?.id)).size!==a.residents.length||a.residents.some(n=>!n||typeof n.id!=="string"||typeof n.name!=="string"||!["read","work","rest","socialize","wander"].includes(n.action)||n.action==="walk"||!landmarkNear(n,a.place)))continue;
  const e=w.events?.find(e=>e.id===a.eventId);if(e&&(e.eventType!=="districtSurvey"||e.storyId!==DISTRICT_STORY.id||e.placeId!==a.place||e.at!==a.at||e.evidenceIds?.[0]!==r.acceptedEventId||e.weather!==a.weather||JSON.stringify(e.point)!==JSON.stringify(a.point)||JSON.stringify(e.residents)!==JSON.stringify(a.residents)))continue;
  rows.push(a);seenIds.add(a.eventId);seenPlaces.add(a.place);
 }
 const complete=accepted&&r.status==="complete"&&rows.length===3&&validId(r.completionEventId)&&validAt(r.completedAt)&&rows.every(a=>a.eventId<r.completionEventId&&a.at<=r.completedAt);
 return {...DISTRICT_STORY,status:complete?"complete":accepted?"accepted":"available",count:rows.length,records:rows,...(accepted?{acceptedAt:r.acceptedAt,acceptedEventId:r.acceptedEventId}:{}),...(complete?{completedAt:r.completedAt,completionEventId:r.completionEventId}:{})};
}
function districtStoryQuery(q){return /街区生活档案|街区档案/.test(q)}
// A third personal story makes the functional home a permanent milestone.
const HOME_STORY=Object.freeze({id:"warm-home",npc:"shi",title:"砾石的暖心小屋",item:"starberryTea",reward:14,relation:8,opening:"砾石想看看旅人的小屋能不能真正生活起来。摆好橡木储藏箱和暖炉料理台，用星莓在家泡一杯茶，再带给他。"});
function homeStoryView(w){
 if(!w?.player)return null;
 const r=w.player.homeStory,h=houseView(w),validId=i=>Number.isSafeInteger(i)&&i>0,validAt=t=>Number.isSafeInteger(t)&&t>=0;
 const accepted=r?.id===HOME_STORY.id&&validId(r.acceptedEventId)&&validAt(r.acceptedAt);
 const brewed=accepted&&validId(r.craftEventId)&&r.craftEventId>r.acceptedEventId&&validAt(r.brewedAt)&&r.brewedAt>=r.acceptedAt&&typeof r.layout?.chest==="string"&&typeof r.layout?.stove==="string"&&r.layout.chest!==r.layout.stove;
 const complete=brewed&&r.status==="complete"&&validId(r.completionEventId)&&r.completionEventId>r.craftEventId&&validAt(r.completedAt)&&r.completedAt>=r.brewedAt;
 const status=complete?"complete":brewed&&r.status==="brewed"?"brewed":accepted?"accepted":"available";
 return {...HOME_STORY,status,chestPlaced:h.chestPlaced,stovePlaced:h.stovePlaced,held:w.player.inventory?.[HOME_STORY.item]||0,...(accepted?{acceptedEventId:r.acceptedEventId}:{}),...(brewed?{craftEventId:r.craftEventId,brewedAt:r.brewedAt,layout:r.layout}:{}),...(complete?{completionEventId:r.completionEventId,completedAt:r.completedAt}:{})};
}
const FOREST_STORY=Object.freeze({id:"forest-breeding",npc:"qing",title:"青禾的林间育种计划",item:"windfiber",crop:"windflower",notes:Object.freeze(["spring-mist","forest-chimes"]),reward:8,relation:6,opening:"青禾想选育一种新的观赏风铃花。请记录松语泉和风铃林地的实际景象，再带一份自然脱落的藤丝回来，完成育种调查。"});
function forestStoryView(w){
 if(!w?.player)return null;
 const r=w.player.forestStory,entries=natureView(w).entries,notes=FOREST_STORY.notes.map(id=>entries.find(s=>s.id===id)),known=notes.filter(s=>s.record&&s.record.at<=w.minute),validId=id=>Number.isSafeInteger(id)&&id>0;
 const accepted=r?.id===FOREST_STORY.id&&["accepted","complete"].includes(r.status)&&validId(r.acceptedEventId)&&Number.isSafeInteger(r.acceptedAt)&&r.acceptedAt>=0&&r.acceptedAt<=w.minute;
 const complete=accepted&&r.status==="complete"&&known.length===2&&validId(r.completionEventId)&&r.completionEventId>r.acceptedEventId&&Number.isSafeInteger(r.completedAt)&&r.completedAt>=r.acceptedAt&&r.completedAt<=w.minute&&Array.isArray(r.noteEventIds)&&r.noteEventIds.length===2&&notes.every((s,i)=>s.record.eventId===r.noteEventIds[i]&&s.record.at<=r.completedAt&&s.record.eventId<r.completionEventId);
 return {...FOREST_STORY,status:complete?"complete":accepted?"accepted":"available",notes,count:known.length,held:collectionCount(w.player.inventory?.[FOREST_STORY.item]),npcName:w.npcs?.find(n=>n.id===FOREST_STORY.npc)?.name||"青禾",...(accepted?{acceptedEventId:r.acceptedEventId}:{}),...(complete?{completionEventId:r.completionEventId,completedAt:r.completedAt}:{})};
}
function cropUnlocked(w,id){return id!=="windflower"||forestStoryView(w)?.status==="complete"}
function postcardNear(w,n){
 const route=w?.player&&n&&mapRoute(w.player,n);return !!route&&route.length<=3;
}
function storyContext(w,n){
 if(n.id===SOUP_STORY.npc){const v=soupStoryView(w);return v?{id:v.id,title:v.title,status:v.status,...(v.shareEventId?{recipient:v.recipientName,gain:v.gain,shareEventId:v.shareEventId}:{}),...(v.completionEventId?{completionEventId:v.completionEventId}:{})}:undefined;}

 if(n.id===FOREST_STORY.npc){const v=forestStoryView(w);return v?{id:v.id,title:v.title,status:v.status,observed:v.count,seedUnlocked:v.status==="complete",...(v.completionEventId?{completionEventId:v.completionEventId}:{})}:undefined;}
 if(n.id===HOME_STORY.npc){const v=homeStoryView(w);return v?{id:v.id,title:v.title,status:v.status,...(v.craftEventId?{craftEventId:v.craftEventId}:{}),...(v.completionEventId?{completionEventId:v.completionEventId}:{})}:undefined;}
 if(n.id===POSTCARD_STORY.npc){const p=postcardView(w);return p?{id:p.id,title:p.title,status:p.status,...(p.status==="complete"?{scenes:p.selected.map(s=>({title:s.title,place:s.name,observedAt:s.record.at,eventId:s.record.eventId}))}:{})}:undefined;}

 if(n.id!==STORY.npc)return undefined;
 const s=storyView(w);return s?{id:s.id,title:s.title,status:s.status,...(s.status==="complete"?{journal:s.journal}:{})}:undefined;
}


// Star-link: original three-in-a-row rules. Client previews only; the server
// reconstructs every saved board from legal alternating cell selections.
const STAR_LINK_LINES=Object.freeze([[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]);
function starLinkResult(cells){
 const line=STAR_LINK_LINES.find(([a,b,c])=>cells[a]&&cells[a]===cells[b]&&cells[b]===cells[c]);
 return line?{status:cells[line[0]]==="star"?"win":"loss",line}:cells.every(Boolean)?{status:"draw",line:[]}:{status:"playing",line:[]};
}
function starLinkBoard(moves){
 if(!Array.isArray(moves)||moves.length>9)return null;
 const cells=Array(9).fill(null);
 for(let i=0;i<moves.length;i++){
  const cell=moves[i];if(!Number.isInteger(cell)||cell<0||cell>=9||cells[cell]||starLinkResult(cells).status!=="playing")return null;
  cells[cell]=i%2?"moon":"star";
 }
 const result=starLinkResult(cells);return result.status==="playing"&&moves.length%2!==0?null:{cells,...result};
}
// Existing plaza play radius; a visual table does not change walkable tiles.
const TRAVELER_BOARD_ANCHOR=Object.freeze({x:10,y:10});
function travelerBoardMapVisual(v){
 if(!v||!["empty","waiting","playing","finished"].includes(v.phase))return null;
 const cells=v.phase==="empty"?Array(9).fill(null):v.cells;
 if(!Array.isArray(cells)||cells.length!==9||cells.some(c=>c!==null&&c!=="star"&&c!=="moon"))return null;
 const line=v.phase==="finished"&&Array.isArray(v.line)&&v.line.length===3&&STAR_LINK_LINES.some(l=>l.every((x,i)=>x===v.line[i]))&&v.line.every(i=>cells[i]&&cells[i]===cells[v.line[0]])?v.line.slice():[];
 const phaseLabel=v.phase==="empty"?"空闲":v.phase==="waiting"?"等候入座":v.phase==="playing"?"对局中":v.result==="star"?"星位胜":v.result==="moon"?"月位胜":"平局";
 return {x:TRAVELER_BOARD_ANCHOR.x,y:TRAVELER_BOARD_ANCHOR.y,phase:v.phase,cells:cells.slice(),line,label:"星灯棋 · "+phaseLabel};
}
function starLinkOpponentMove(cells,npcId){
 const available=cells.map((p,i)=>p?null:i).filter(i=>i!==null);
 if(!available.length)return null;
 const tactical=mark=>available.find(i=>{const copy=cells.slice();copy[i]=mark;return starLinkResult(copy).status===(mark==="moon"?"loss":"win")});
 const winning=tactical("moon"),blocking=tactical("star");if(winning!==undefined)return winning;if(blocking!==undefined)return blocking;
 const corners=[0,2,8,6],offset=Array.from(npcId).reduce((s,c)=>s+c.codePointAt(0),0)%4;
 return [4,...corners.slice(offset),...corners.slice(0,offset),1,3,5,7].find(i=>available.includes(i));
}
function starLinkIdle(w,n){
 return !!(n&&w?.player&&!n.destination&&!n.recovery&&["socialize","wander"].includes(n.action)&&n.energy>=25&&!w.conversation?.participants?.some(p=>p.id===n.id)&&!w.friendMeeting?.ids?.includes(n.id)&&!w.socialInvitation?.ids?.includes(n.id)&&w.hobbyTrip?.id!==n.id&&w.shoppingTrip?.id!==n.id);
}
function starLinkAvailability(w,n){
 if(!n||!w?.player)return "尚未选择居民。";
 if(!starLinkIdle(w,n))return "居民正在忙碌，等对方实际停下休闲时再玩。";
 const path=mapRoute(w.player,n);return path!==null&&path.length<=3?"":"请沿可通行路线走到居民3格内。";
}
function starLinkView(w,selected){
 const raw=w?.player?.starLink,board=raw&&starLinkBoard(raw.moves),n=w?.npcs?.find(n=>n.id===raw?.npcId);
 const valid=board&&n&&Number.isSafeInteger(raw.id)&&raw.id>0&&Number.isSafeInteger(raw.startedAt)&&raw.startedAt>=0&&raw.startedAt<=w.minute&&
  (board.status==="playing"?!raw.completedId:Number.isSafeInteger(raw.completedId)&&raw.completedId>raw.id);
 const record=valid?{id:raw.id,npcId:n.id,name:n.name,startedAt:raw.startedAt,moves:raw.moves.slice(),...board,...(raw.completedId?{completedId:raw.completedId}:{})}:null;
 const target=w?.npcs?.find(n=>n.id===selected),opponent=record?.status==="playing"?n:target;
 return {record,reason:starLinkAvailability(w,opponent),targetId:target?.id||null,targetName:target?.name||null};
}


// Discover actual nearby, unoccupied resident opponents. A private game is
// never a slot in the shared board or a substitute human traveler.
function soloStarLinkChoices(w){
 if(!w?.player||!Array.isArray(w.npcs))return {resume:null,choices:[]};
 const r=starLinkView(w,null).record;
 const row=n=>{
  const idle=starLinkIdle(w,n),path=idle?mapLegalRadiusRoute(w.player,n,3):null;
  return {id:n.id,name:n.name,idle,steps:path?.length??null,point:path?.at(-1)??null,ready:idle&&path?.length===0};
 };
 if(r?.status==="playing"){
  const n=w.npcs.find(n=>n.id===r.npcId);
  return {resume:{...row(n),gameId:r.id,ply:r.moves.length,reason:starLinkAvailability(w,n)},choices:[]};
 }
 const choices=w.npcs.filter(n=>starLinkIdle(w,n)).map(row).filter(v=>v.steps!==null&&v.steps<=12)
  .sort((a,b)=>a.steps-b.steps||a.id.localeCompare(b.id)).slice(0,3);
 return {resume:null,choices};
}

// Private walk-up greetings record only real encounters, never a shared chat.
const TRAVELER_GREETING_LINES=Object.freeze({
 bai:"见到你真好，愿今天有一本好故事陪伴你。",cheng:"你好，旅途顺利。慢慢看，不用急。",lan:"嗨！今天也要记得好好吃饭呀！",mi:"你好呀，祝你今天过得甜甜的。",shi:"你好！沿小镇走走，注意脚下。",qing:"欢迎你，愿今天遇见喜欢的风景。",xi:"嘿，旅人！一路顺风，岸边的风景值得慢慢看。",ye:"你好，愿今天的天空给你带来一点好心情。",hui:"你好呀！希望今天能遇见喜欢的色彩。",post:"嗨，旅人！祝你今天的路途有惊喜。"
});
const TRAVELER_GREETING_ANSWER= "你好！也祝你今天愉快。";
const TRAVELER_GREETING_ACK=Object.freeze({
 bai:"谢谢你，愿我们下次再见时都有新故事。",cheng:"谢谢你的问候，祝你一路顺利。",lan:"收到你的好意啦！今天也要好好照顾自己。",mi:"谢谢你的问候，今天多了一点甜意。",shi:"谢谢你，有空再来小镇转转。",qing:"谢谢你的问候，愿这一路有好风景。",xi:"谢谢你，祝你沿岸的旅途愉快。",ye:"谢谢你的问候，愿你也遇见一片好天空。",hui:"谢谢你，祝你今天遇见漂亮的色彩。",post:"谢谢你！愿你一路遇到好消息。"
});
function travelerGreetingFree(w,n){
 return !!n&&!n.destination&&!n.recovery&&["wander","socialize","read"].includes(n.action)&&!professionAt(n,professionSpec(n))&&n.energy>=25&&residentSatiety(n)>=30&&!w.conversation?.participants?.some(a=>a.id===n.id);
}
function travelerGreetingHistory(w){
 const day=Math.floor(w.minute/1440),rows=w.player?.travelerGreetings,seen=new Set(),out=[];
 for(const r of Array.isArray(rows)?rows:[]){
  if(!r||seen.has(r.npcId)||!w.npcs?.some(n=>n.id===r.npcId)||!Number.isSafeInteger(r.at)||Math.floor(r.at/1440)!==day||r.at>w.minute||!Number.isSafeInteger(r.eventId)||r.eventId<1||typeof r.line!=="string"||r.line!== (TRAVELER_GREETING_LINES[r.npcId]||"你好，旅人！祝你今天愉快。"))continue;
  seen.add(r.npcId);
  const answered=Number.isSafeInteger(r.answeredAt)&&r.answeredAt>=r.at&&r.answeredAt-r.at<=30&&r.answeredAt<=w.minute&&Math.floor(r.answeredAt/1440)===day&&Number.isSafeInteger(r.answerEventId)&&r.answerEventId>r.eventId;
  out.push({npcId:r.npcId,at:r.at,eventId:r.eventId,line:r.line,...(answered?{answeredAt:r.answeredAt,answerEventId:r.answerEventId}:{})});
 }
 return out.sort((a,b)=>b.eventId-a.eventId).slice(0,3);
}


// A private response is tied to a real greeting, not a new generic chat.
function travelerGreetingAnswerView(w,id){
 const r=travelerGreetingHistory(w).find(x=>x.npcId===id);if(!r)return null;
 if(r.answerEventId)return {...r,status:"answered",eligible:false};
 const n=w.npcs.find(n=>n.id===id),e=w.events?.find(e=>e.id===r.eventId&&e.eventType==="travelerGreeting"&&e.npcId===id&&e.at===r.at);
 const valid=e&&n.chat?.some(m=>m.from===id&&m.at===r.at&&m.text===r.line&&m.source==="rule"&&m.evidenceIds?.includes(r.eventId));
 const expired=w.minute-r.at>30||climateAt(w.minute).night;
 const near=!!w.player&&Math.abs(w.player.x-n.x)+Math.abs(w.player.y-n.y)<=2&&(mapRoute(w.player,n)?.length??Infinity)<=2;
 const status=expired?"expired":!valid?"unknown":!near?"far":!travelerGreetingFree(w,n)?"busy":"ready";
 return {...r,status,eligible:status==="ready"};
}

// A permanent anonymous two-role flower installation by the atelier.
const FLOWER_STAND=Object.freeze({x:46,y:8,place:"atelier",slots:Object.freeze(["moonBouquet","riverstone"])});
function flowerStandRecords(shared){
 const out=[],people=new Set(),slots=new Set(),ids=new Set();
 for(const r of Array.isArray(shared?.flowerStandRecords)?shared.flowerStandRecords:[]){
  if(!r||typeof r.contributorId!=="string"||!r.contributorId||people.has(r.contributorId)||!FLOWER_STAND.slots.includes(r.item)||slots.has(r.item)||
   !Number.isSafeInteger(r.eventId)||r.eventId<1||r.eventId>=1000000000||ids.has(r.eventId)||!Number.isSafeInteger(r.at)||r.at<0||r.at>shared.minute)continue;
  const e=shared.events?.find(e=>e.id===r.eventId);
  if(e&&(!["flowerStandContributed","flowerStandCompleted"].includes(e.eventType)||e.itemId!==r.item||e.at!==r.at||e.placeId!==FLOWER_STAND.place||e.quantity!==1))continue;
  out.push({contributorId:r.contributorId,item:r.item,eventId:r.eventId,at:r.at});people.add(r.contributorId);slots.add(r.item);ids.add(r.eventId);
  if(out.length===FLOWER_STAND.slots.length)break;
 }
 return out.sort((a,b)=>a.eventId-b.eventId);
}
function flowerStandView(shared,p){
 const records=flowerStandRecords(shared),mine=p?.publicId?records.find(r=>r.contributorId===p.publicId):null,count=records.length,complete=count===2;
 const near=!!p&&Math.abs(p.x-FLOWER_STAND.x)+Math.abs(p.y-FLOWER_STAND.y)<=3&&(mapRoute(p,FLOWER_STAND)?.length??Infinity)<=3;
 const raw=p?.flowerStandReceipt,receipt=mine&&raw?.item===mine.item&&raw.worldEventId===mine.eventId&&raw.at===mine.at&&Number.isSafeInteger(raw.eventId)&&raw.eventId>=1000000000?{item:raw.item,at:raw.at,eventId:raw.eventId,worldEventId:raw.worldEventId}:null;
 return {count,complete,near,mine:mine?.item||null,receipt,completedAt:complete?records.at(-1).at:null,completedEventId:complete?records.at(-1).eventId:null,
  slots:FLOWER_STAND.slots.map(item=>{const record=records.find(r=>r.item===item),held=collectionCount(p?.inventory?.[item]);return {item,filled:!!record,held,at:record?.at??null,eventId:record?.eventId??null,canDonate:!!p?.publicId&&near&&!record&&!mine&&!complete&&held>0&&held<=ITEMS[item].max};})};
}
// Permanent public mosaic: exactly two different travelers, one actual shell each.
// Only a sanitized projection is sent to clients.
const COAST_MOSAIC=Object.freeze({x:48,y:38,place:"reedbank",goal:2,item:"tideShell"});
function coastMosaicRecords(shared){
 const seen=new Set(),events=new Set(),out=[];
 for(const r of Array.isArray(shared?.coastMosaicRecord)?shared.coastMosaicRecord:[]){
  if(!r||typeof r.id!=="string"||!r.id||seen.has(r.id)||!Number.isSafeInteger(r.at)||r.at<0||r.at>shared.minute||!Number.isSafeInteger(r.eventId)||r.eventId<1||r.eventId>=1000000000||events.has(r.eventId))continue;
  seen.add(r.id);events.add(r.eventId);out.push({id:r.id,at:r.at,eventId:r.eventId});if(out.length>=COAST_MOSAIC.goal)break;
 }
 return out;
}
function coastMosaicView(shared,p){
 const records=coastMosaicRecords(shared),count=records.length,joined=!!p?.publicId&&records.some(r=>r.id===p.publicId),complete=count===COAST_MOSAIC.goal;
 const held=collectionCount(p?.inventory?.tideShell),near=!!p&&Math.abs(p.x-COAST_MOSAIC.x)+Math.abs(p.y-COAST_MOSAIC.y)<=3&&(mapRoute(p,COAST_MOSAIC)?.length??Infinity)<=3;
 return {count,goal:COAST_MOSAIC.goal,joined,complete,held,near,canDonate:near&&!joined&&!complete&&held>0,completedAt:complete?records.at(-1).at:null};
}


// A private bookmark is a remembered legal grid cell, not a teleport target.
const TRAVEL_BOOKMARK_CAP=4;
function travelBookmarkHistory(w){
 const seen=new Set(),out=[];
 for(const r of Array.isArray(w?.player?.travelBookmarks)?w.player.travelBookmarks:[]){
  if(!r||!mapPassable(r.x,r.y)||r.id!==r.x+","+r.y||seen.has(r.id)||typeof r.name!=="string"||!r.name.trim()||r.name.length>16||/[\u0000-\u001f]/.test(r.name)||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute)continue;
  seen.add(r.id);out.push({id:r.id,x:r.x,y:r.y,name:r.name,at:r.at});if(out.length>=TRAVEL_BOOKMARK_CAP)break;
 }
 return out;
}
function travelBookmarkView(w){
 const saved=travelBookmarkHistory(w),p=w.player,here=saved.some(r=>r.x===p.x&&r.y===p.y);
 return {count:saved.length,cap:TRAVEL_BOOKMARK_CAP,here,canSave:!here&&saved.length<TRAVEL_BOOKMARK_CAP&&mapPassable(p.x,p.y),entries:saved.map(r=>({...r,steps:mapRoute(p,r)?.length??null}))};
}


// Blue's story only advances on the corresponding actual transactions.
const SOUP_STORY=Object.freeze({id:"warm-soup-story",npc:"lan",title:"蓝团的一碗暖汤",item:"riverSoup",reward:12,relation:6,opening:"蓝团想让每位居民在忙碌一天后都能吃上一口暖汤。请亲手制作一份暖湾鱼汤，直接分享给饥饿居民，或存入爱心餐架等待实际取用，再回来告诉蓝团。" });
// Anonymous stock-to-meal evidence survives replacement of the single shelf
// slot and the ordinary event log. No visitor name or ID enters this history.
const SOUP_PANTRY_PROOF_LIMIT=256;
function soupPantryProofs(w){
 const out=[],seen=new Set(),validId=id=>Number.isSafeInteger(id)&&id>0&&id<1000000000;
 for(const p of Array.isArray(w?.soupPantryProofs)?w.soupPantryProofs:[]){
  if(!p||p.item!=="riverSoup"||!validId(p.stockId)||!validId(p.mealId)||p.mealId<=p.stockId||seen.has(p.stockId)||
   !Number.isSafeInteger(p.stockedAt)||p.stockedAt<0||!Number.isSafeInteger(p.mealAt)||p.mealAt<p.stockedAt||p.mealAt>w.minute||
   !Number.isSafeInteger(p.gain)||p.gain<1||p.gain>65||!w.npcs?.some(n=>n.id===p.recipient))continue;
  seen.add(p.stockId);out.push({item:"riverSoup",stockId:p.stockId,stockedAt:p.stockedAt,mealId:p.mealId,mealAt:p.mealAt,recipient:p.recipient,gain:p.gain});
 }
 return out.sort((a,b)=>b.mealId-a.mealId).slice(0,SOUP_PANTRY_PROOF_LIMIT);
}
function soupStoryView(w){
 if(!w?.player)return null;
 const r=w.player.soupStory,validId=id=>Number.isSafeInteger(id)&&id>0,validAt=t=>Number.isSafeInteger(t)&&t>=0&&t<=w.minute;
 const accepted=r?.id===SOUP_STORY.id&&validId(r.acceptedEventId)&&validAt(r.acceptedAt);
 const cooked=accepted&&validId(r.craftEventId)&&r.craftEventId>r.acceptedEventId&&validAt(r.craftedAt)&&r.craftedAt>=r.acceptedAt;
 const savedShared=cooked&&validId(r.shareEventId)&&r.shareEventId>r.craftEventId&&validId(r.mealEventId)&&validAt(r.sharedAt)&&r.sharedAt>=r.craftedAt&&w.npcs?.some(n=>n.id===r.recipient)&&Number.isSafeInteger(r.gain)&&r.gain>0&&r.gain<=65;
 // These exact links are written atomically with the player's actual
 // inventory debit and public shelf stock. Never rely on the latest donation.
 const p=r?.pendingPantry,validPending=cooked&&!savedShared&&p?.craftEventId===r.craftEventId&&validId(p.receiptId)&&p.receiptId>r.craftEventId&&
  validId(p.stockId)&&p.stockId<1000000000&&p.stockId<p.receiptId&&validAt(p.at)&&p.at>=r.craftedAt;
 const proof=validPending?soupPantryProofs(w).find(q=>q.stockId===p.stockId&&q.stockedAt===p.at):null;
 const shelf=validPending&&!proof?cafePantryRecord(w):null;
 const waiting=!!shelf&&shelf.itemId==="riverSoup"&&shelf.eventId===p.stockId&&shelf.at===p.at&&!shelf.mealEventId;
 const shared=savedShared||!!proof,details=savedShared?{shareEventId:r.shareEventId,sharedAt:r.sharedAt,recipient:r.recipient,gain:r.gain,mealEventId:r.mealEventId,delivery:r.delivery==="pantry"?"pantry":"direct",...(r.delivery==="pantry"?{pantryStockId:r.pantryStockId}:{})}:proof?{shareEventId:p.receiptId,sharedAt:proof.mealAt,recipient:proof.recipient,gain:proof.gain,mealEventId:proof.mealId,delivery:"pantry",pantryStockId:p.stockId}:null;
 const done=savedShared&&r.status==="complete"&&validId(r.completionEventId)&&r.completionEventId>r.shareEventId&&validAt(r.completedAt)&&r.completedAt>=r.sharedAt;
 return {...SOUP_STORY,status:done?"complete":shared?"shared":cooked?"cooked":accepted?"accepted":"available",held:collectionCount(w.player.inventory?.riverSoup),...(accepted?{acceptedEventId:r.acceptedEventId}:{}),...(cooked?{craftEventId:r.craftEventId,craftedAt:r.craftedAt}:{}),
  ...(validPending&&!shared?{pantryState:waiting?"waiting":"expired",pantryReceiptId:p.receiptId,pantryStockId:p.stockId,pantryAt:p.at}:{}),...(shared?{...details,recipientName:w.npcs.find(n=>n.id===details.recipient).name}:{}),...(done?{completionEventId:r.completionEventId,completedAt:r.completedAt}:{})};
}


// Read-only transparency: model intent, effective engine input and observed
// position are separate. Never expose prompt text or label an intent as arrival.
const PLAN_AUDIT_REASONS=Object.freeze({model:"采纳模型意图",agenda:"执行连续行程下一站",work:"先完成实际职业活动",conversation:"先完成实际居民会话",fallback:"规则补全或生活需求优先",adjusted:"生活规则调整了模型意图"});
function auditIntent(d){
 if(!d||!Object.hasOwn(MAP_CONFIG.places,d.destination)||!["read","work","rest","socialize","wander","walk"].includes(d.action))return null;
 return {destination:d.destination,action:d.action,goal:typeof d.goal==="string"?d.goal.slice(0,90):""};
}
function residentPlanAuditView(w,n,now=Date.now()){
 if(!w||!n)return null;
 const p=w.lifePlan,last=w.lastDecision,active=!!p&&Number.isSafeInteger(p.untilTurn)&&w.turn<p.untilTurn&&Number.isFinite(p.untilMs)&&now<p.untilMs;
 const proposed=auditIntent(p?.decisions?.find(d=>d.id===n.id)),same=!!p&&last?.auditInstalledTurn===p.installedTurn&&last?.auditUntilMs===p.untilMs;
 const trace=same&&last?.residentPlans?.find(r=>r.id===n.id),valid=trace&&Object.hasOwn(PLAN_AUDIT_REASONS,trace.reason)&&auditIntent(trace.effective)&&Number.isSafeInteger(last.auditAt)&&last.auditAt<=w.minute;
 if(!active&&!valid)return null;
 if(active&&!valid)return {state:"pending",model:String(p.model||"模型"),proposed,effective:null,reason:null,at:null};
 return {state:active?"executed":"expired",model:String(p.model||"模型"),proposed:auditIntent(trace.proposed),effective:auditIntent(trace.effective),reason:trace.reason,at:last.auditAt};
}
