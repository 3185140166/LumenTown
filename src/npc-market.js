// NPC-only simulation account and bakery stock. These never alias a player's
// wallet or the legacy player-facing shop/crafting inventory.
const NPC_WAGE=4,NPC_WALLET_MAX=500,NPC_BREAD_CAP=12,NPC_BREAD_BATCH=3,NPC_BREAD_PRICE=3,NPC_BREAD_ENERGY=8,NPC_SELF_RESERVE=1,NPC_COMMUNITY_RESERVE=3,NPC_BERRY_CAP=12,NPC_BERRY_HARVEST=4,NPC_SUPPLY_QTY=2,NPC_SUPPLY_PRICE=2,NPC_SUPPLY_BREAD=2;
const NPC_ORCHARD_RETAIL_PRICE=4,NPC_BREAD_RETAIL_RESERVE=6,NPC_BAKERY_PROCUREMENT_PRICE=8;
function residentMarketView(n){
 const m=n?.residentMarket||{},count=(v,max)=>Number.isSafeInteger(v)?Math.max(0,Math.min(max,v)):0;
 return {coins:count(m.coins,NPC_WALLET_MAX),bread:n?.id==="mi"?count(m.bread,NPC_BREAD_CAP):0,berries:["mi","qing"].includes(n?.id)?count(m.berries,NPC_BERRY_CAP):0,
  lastWageDay:Number.isSafeInteger(m.lastWageDay)?m.lastWageDay:null,lastWage:Number.isSafeInteger(m.lastWage)?count(m.lastWage,NPC_WAGE):0,
  lastPurchaseDay:Number.isSafeInteger(m.lastPurchaseDay)?m.lastPurchaseDay:null,lastTradeEventId:Number.isSafeInteger(m.lastTradeEventId)?m.lastTradeEventId:null,
  lastSupplyDay:Number.isSafeInteger(m.lastSupplyDay)?m.lastSupplyDay:null,lastSupplyEventId:Number.isSafeInteger(m.lastSupplyEventId)?m.lastSupplyEventId:null,
  lastBatchDay:Number.isSafeInteger(m.lastBatchDay)?m.lastBatchDay:null,lastBatchEventId:Number.isSafeInteger(m.lastBatchEventId)?m.lastBatchEventId:null};
}

// A separately enabled, finite surplus-order program. The ordinary supply and
// baking rules remain untouched while closed. All receipts derive from tick events.
function bakerySurplusOpen(w){return Number.isSafeInteger(w?.bakerySurplusOpenedAt)&&w.bakerySurplusOpenedAt>=0&&w.bakerySurplusOpenedAt<=w.minute;}
function bakerySurplusRecord(w){
 const r=w?.bakerySurplusRecord;if(!bakerySurplusOpen(w)||!r||!Number.isSafeInteger(r.day)||!Number.isSafeInteger(r.at)||r.at<=w.bakerySurplusOpenedAt||r.at>w.minute||Math.floor(r.at/1440)!==r.day||!Number.isSafeInteger(r.supplyId)||r.supplyId<1||r.supplyId>w.seq||r.quantity!==4||r.price!==4)return null;
 const supply=w.events?.find(e=>e.id===r.supplyId);if(supply&&(supply.eventType!=="npcSupply"||supply.at!==r.at||supply.buyerId!=="mi"||supply.sellerId!=="qing"||supply.placeId!=="bakery"||supply.quantity!==4||supply.price!==4||supply.surplusOrder!==true))return null;
 if(r.batchId!==undefined){if(!Number.isSafeInteger(r.batchId)||r.batchId<=r.supplyId||r.batchId>w.seq||!Number.isSafeInteger(r.batchAt)||r.batchAt<=r.at||r.batchAt>w.minute||Math.floor(r.batchAt/1440)!==r.day||!Number.isSafeInteger(r.ordinaryBatchId)||r.ordinaryBatchId<=r.supplyId||r.ordinaryBatchId>=r.batchId)return null;
 const batch=w.events?.find(e=>e.id===r.batchId);if(batch&&(batch.eventType!=="npcBatch"||batch.at!==r.batchAt||batch.npcId!=="mi"||batch.placeId!=="bakery"||batch.inputQty!==2||batch.outputQty!==2||batch.surplusBatch!==true||!batch.evidenceIds?.includes(r.supplyId)||!batch.evidenceIds?.includes(r.ordinaryBatchId)))return null;}
 return r;
}
function bakerySurplusView(w){const bakery=w.npcs?.find(n=>n.id==="mi"),orchard=w.npcs?.find(n=>n.id==="qing"),m=residentMarketView(bakery),q=residentMarketView(orchard),record=bakerySurplusRecord(w);return {opened:bakerySurplusOpen(w),near:!!w.player&&landmarkNear(w.player,"bakery"),bread:m.bread,ingredients:m.berries,orchard:q.berries,record,day:Math.floor(w.minute/1440)};}

// The bakery evening donation shelf and postal carrier share one single
// real loaf. The record is anonymous; the traveler's receipt is personal.
function marketMealRecord(w){
 const r=w?.marketMealParcel,id=x=>Number.isSafeInteger(x)&&x>0&&x<1000000000&&x<=w.seq,tm=x=>Number.isSafeInteger(x)&&x>=0&&x<=w.minute;
 if(!r||!id(r.stockId)||!tm(r.stockedAt)||r.stockDay!==Math.floor(r.stockedAt/1440)||!["shelf","transit","eaten"].includes(r.phase))return null;
 const stock=w.events?.find(e=>e.id===r.stockId);if(stock&&(stock.eventType!=="marketMealStocked"||stock.placeId!=="bakery"||stock.itemId!=="honeyBread"||stock.quantity!==1||stock.at!==r.stockedAt))return null;
 const row={stockId:r.stockId,stockedAt:r.stockedAt,stockDay:r.stockDay,phase:r.phase};
 if(r.phase!=="eaten"&&w.events?.some(e=>e.eventType==="travelerMeal"&&e.mealOrigin==="marketMeal"&&e.evidenceIds?.[0]===r.stockId))return null;
 if(r.phase==="shelf")return r.loadId===undefined&&r.arrivalId===undefined&&r.mealId===undefined?row:null;
 if(!id(r.loadId)||r.loadId<=r.stockId||!tm(r.loadedAt)||r.loadedAt<=r.stockedAt||r.loadedAt%1440!==1140||typeof r.departed!=="boolean")return null;
 const load=w.events?.find(e=>e.id===r.loadId);if(load&&(load.eventType!=="marketMealLoaded"||load.npcId!=="post"||load.placeId!=="bakery"||load.at!==r.loadedAt||load.evidenceIds?.[0]!==r.stockId))return null;
 if(w.events?.some(e=>e.eventType==="marketMealReturned"&&e.evidenceIds?.[1]===r.loadId))return null;
 Object.assign(row,{loadId:r.loadId,loadedAt:r.loadedAt,departed:r.departed});
 if(r.arrivalId!==undefined||r.arrivedAt!==undefined){
  if(!id(r.arrivalId)||r.arrivalId<=r.loadId||!tm(r.arrivedAt)||r.arrivedAt<=r.loadedAt||!r.departed)return null;
  const e=w.events?.find(e=>e.id===r.arrivalId);if(e&&(e.eventType!=="marketMealArrived"||e.npcId!=="post"||e.placeId!=="market"||e.at!==r.arrivedAt||e.evidenceIds?.join("|")!==[r.stockId,r.loadId].join("|")))return null;
  Object.assign(row,{arrivalId:r.arrivalId,arrivedAt:r.arrivedAt});
 }
 if(r.phase==="transit")return r.mealId===undefined?row:null;
 if(!row.arrivalId||!id(r.mealId)||r.mealId<=r.arrivalId||!tm(r.mealAt)||r.mealAt<r.arrivedAt||!w.npcs?.some(n=>n.id===r.recipientId&&n.id!=="post")||!Number.isSafeInteger(r.gain)||r.gain<=0||r.gain>TRAVELER_MEALS.honeyBread)return null;
 const meal=w.events?.find(e=>e.id===r.mealId);if(meal&&(meal.eventType!=="travelerMeal"||meal.mealOrigin!=="marketMeal"||meal.npcId!==r.recipientId||meal.placeId!=="market"||meal.itemId!=="honeyBread"||meal.at!==r.mealAt||meal.satietyGained!==r.gain||meal.evidenceIds?.join("|")!==[r.stockId,r.loadId,r.arrivalId].join("|")))return null;
 return {...row,mealId:r.mealId,mealAt:r.mealAt,recipientId:r.recipientId,gain:r.gain};
}
// Show the physical charity basket only while the actual loaded loaf is
// being carried. It is distinct from Lan's bakery-owned commercial basket.
function marketMealCargoVisual(w){
 const r=marketMealRecord(w),n=w?.npcs?.find(n=>n.id==="post");if(r?.phase!=="transit"||!n||!mapPassable(n.x,n.y))return null;
 const load=w.events?.find(e=>e.id===r.loadId),known=load?load.eventType==="marketMealLoaded"&&load.npcId==="post"&&load.placeId==="bakery"&&load.at===r.loadedAt&&load.evidenceIds?.[0]===r.stockId:(n.memory||[]).some(m=>m.type==="npcTrade"&&m.eventId===r.loadId&&m.at===r.loadedAt&&m.placeId==="bakery"&&m.evidenceIds?.[0]===r.stockId&&m.sourceSnapshot?.eventId===r.loadId&&m.sourceSnapshot?.at===r.loadedAt);
 if(!known)return null;
 return {phase:"transit",carrierId:"post",item:"honeyBread",icon:"🍞",label:"携带爱心面包 ×1",status:r.arrivalId?"已真实到过集市 · 尚未用餐":"实际已装载 · 尚未确认抵达",eventId:r.loadId,at:r.loadedAt,charity:true};
}
function marketMealView(w){
 const parcel=marketMealRecord(w),day=Math.floor(w.minute/1440),held=collectionCount(w.player?.inventory?.honeyBread),near=!!w.player&&landmarkNear(w.player,"bakery"),nearMarket=!!w.player&&landmarkNear(w.player,"market"),post=w.npcs?.find(n=>n.id==="post"),invalid=!!w.marketMealParcel&&!parcel;
 const reason=invalid?"记录需核实":parcel&&parcel.phase!=="eaten"?"已有一份餐食等待实际运送或用餐":parcel?.stockDay===day?"今日已经接受一份捐赠":"";
 return {parcel,near,nearMarket,day,held,reason,eligible:!!post&&near&&held>=1&&!reason,receipt:w.player?.marketMealReceipt||null,carrier:post?{name:post.name,place:post.location,destination:post.destination||null}:null,recipient:parcel?.recipientId?w.npcs.find(n=>n.id===parcel.recipientId)?.name:null};
}
// Optional evening commercial consignment. A single loaf remains resident-owned
// until a real purchase or return, and is separate from the donated parcel.
const NPC_EVENING_BREAD_RESERVE=4;
function marketBreadOpen(w){return Number.isSafeInteger(w?.marketBreadOpenedAt)&&w.marketBreadOpenedAt>=0&&w.marketBreadOpenedAt<=w.minute}
function marketBreadRecord(w){
 const r=w?.marketBreadParcel,id=x=>Number.isSafeInteger(x)&&x>0&&x<1000000000&&x<=w.seq,tm=x=>Number.isSafeInteger(x)&&x>=0&&x<=w.minute;
 if(!marketBreadOpen(w)||!r||!id(r.loadId)||!tm(r.loadedAt)||r.loadedAt<=w.marketBreadOpenedAt||r.loadedAt%1440!==1140||r.day!==Math.floor(r.loadedAt/1440)||!["transit","sold","returned"].includes(r.phase)||typeof r.departed!=="boolean")return null;
 const check=(id,type,at,place,proof)=>{const e=w.events?.find(e=>e.id===id);return !e||e.eventType===type&&e.at===at&&e.placeId===place&&e.itemId==="honeyBread"&&proof(e)};
 if(!check(r.loadId,"marketBreadLoaded",r.loadedAt,"bakery",e=>e.npcId==="post"&&e.quantity===1))return null;
 const row={phase:r.phase,day:r.day,loadId:r.loadId,loadedAt:r.loadedAt,departed:r.departed};
 if(r.arrivalId!==undefined||r.arrivedAt!==undefined){
  if(!id(r.arrivalId)||r.arrivalId<=r.loadId||!tm(r.arrivedAt)||r.arrivedAt<=r.loadedAt||!r.departed||!check(r.arrivalId,"marketBreadArrived",r.arrivedAt,"market",e=>e.npcId==="post"&&e.evidenceIds?.[0]===r.loadId))return null;
  Object.assign(row,{arrivalId:r.arrivalId,arrivedAt:r.arrivedAt});
 }
 if(r.phase==="transit")return !w.events?.some(e=>["marketBreadReturned","npcTrade"].includes(e.eventType)&&e.marketBread===true&&e.evidenceIds?.[0]===r.loadId)&&r.finishId===undefined?row:null;
 if(!id(r.finishId)||r.finishId<=(r.arrivalId||r.loadId)||!tm(r.finishedAt)||r.finishedAt<(r.arrivedAt??r.loadedAt))return null;
 if(r.phase==="returned")return check(r.finishId,"marketBreadReturned",r.finishedAt,"bakery",e=>e.npcId==="post"&&e.marketBread===true&&e.evidenceIds?.[0]===r.loadId)?{...row,finishId:r.finishId,finishedAt:r.finishedAt}:null;
 if(!row.arrivalId||!w.npcs.some(n=>n.id===r.buyerId&&!["post","mi"].includes(n.id))||r.gain!==SATIETY_BREAD_MEAL||!check(r.finishId,"npcTrade",r.finishedAt,"market",e=>e.marketBread===true&&e.buyerId===r.buyerId&&e.sellerId==="mi"&&e.carrierId==="post"&&e.price===3&&e.fee===1&&e.satietyGained===r.gain&&e.evidenceIds?.join("|")===[r.loadId,r.arrivalId].join("|")))return null;
 return {...row,finishId:r.finishId,finishedAt:r.finishedAt,buyerId:r.buyerId,gain:r.gain};
}
// This is only the next scheduled eligibility check, never a promised delivery.
// If a loaf remains held or its receipt is invalid, no new load is forecast.
function marketBreadWindow(w){
 const opened=marketBreadOpen(w),r=marketBreadRecord(w),day=Math.floor(w.minute/1440),bread=residentMarketView(w.npcs?.find(n=>n.id==="mi")).bread,charity=marketMealRecord(w);
 if(!opened)return {state:"closed",next:null,day,bread,missing:Math.max(0,NPC_EVENING_BREAD_RESERVE+1-bread),charityPending:false};
 const missing=Math.max(0,NPC_EVENING_BREAD_RESERVE+1-bread),charityPending=["shelf","transit"].includes(charity?.phase);
 if(w.marketBreadParcel&&!r)return {state:"unverified",next:null,day,bread,missing,charityPending};
 if(r?.phase==="transit")return {state:"held",next:null,day,bread,missing,charityPending};
 const slot=day*1440+1140,next=w.minute<slot&&r?.day!==day?slot:slot+1440;
 return {state:"waiting",next,day,bread,missing,charityPending};
}
function marketBreadView(w){return {opened:marketBreadOpen(w),near:!!w.player&&landmarkNear(w.player,"bakery"),parcel:marketBreadRecord(w),bread:residentMarketView(w.npcs?.find(n=>n.id==="mi")).bread,reserve:NPC_EVENING_BREAD_RESERVE,window:marketBreadWindow(w)}}
function marketBreadCargoVisual(w){const r=marketBreadRecord(w),post=w.npcs?.find(n=>n.id==="post");if(r?.phase!=="transit"||!post||!mapPassable(post.x,post.y))return null;const known=w.events?.some(e=>e.id===r.loadId&&e.eventType==="marketBreadLoaded")||post.memory?.some(m=>m.type==="npcTrade"&&m.eventId===r.loadId&&m.at===r.loadedAt&&m.sourceSnapshot?.eventId===r.loadId&&m.sourceSnapshot?.at===r.loadedAt);return known?{phase:"transit",carrierId:"post",item:"honeyBread",icon:"🍞",label:"携带代售面包 ×1",status:r.arrivalId?"已真实到过集市 · 尚未售出":"实际装载 · 尚未抵达",eventId:r.loadId,at:r.loadedAt,charity:false}:null;}
// The ledger is tracked prospectively. Current stock is always authoritative;
// previous releases' missing economic history is never inferred from balances.
const NPC_LEDGER_LIMIT=7,NPC_LEDGER_RECEIPTS=12;
const NPC_LEDGER_FIELDS=["wages","travelerMealPurchases","travelerMealPaid","berriesHarvested","berriesDonated","berriesProcured","bakeryProcurementPaid","berriesDelivered","berriesUsed","berriesRetailSold","orchardRetailRevenue","berriesEaten","fruitSnackRevenue","breadRetailSold","bakeryRetailRevenue","breadBaked","breadDonated","breadEaten","pantryCookedDonated","pantryCookedEaten","pantryMealCount","supplyPaid","breadRevenue","supplyCount","saleCount","batchCount","selfMealCount","communityMealCount","cafeDispatchCount","cafeDeliveryCount","cafeReturnCount","cafeSaleCount","marketMealStockedCount","marketMealLoadedCount","marketMealArrivedCount","marketMealReturnedCount","marketMealEatenCount"];
// Separate shelves and postal escrow from bakery-owned physical inventory.
// A visit to market is not proof the parcel has been sold or unloaded.
function npcBreadStockBreakdown(w){
 const bakery=residentMarketView(w.npcs?.find(n=>n.id==="mi")).bread,branch=cafeStockView(w),pantry=cafePantryRecord(w),charity=marketMealRecord(w),commercial=marketBreadRecord(w);
 const parts={bakery,cafeTransit:branch.transit,cafeShelf:branch.cafe,cafeCharity:Number(!!pantry&&!pantry.mealEventId&&pantry.itemId==="honeyBread"),postalCharityShelf:Number(charity?.phase==="shelf"),postalCharityHeld:Number(charity?.phase==="transit"),postalCommercialHeld:Number(commercial?.phase==="transit")};
 return {...parts,total:Object.values(parts).reduce((sum,n)=>sum+n,0)};
}
function npcMarketTotals(w){
 const total={coins:0,berries:0,bread:npcBreadStockBreakdown(w).total};for(const n of w.npcs||[]){const m=residentMarketView(n);total.coins+=m.coins;total.berries+=m.berries}return total;
}
function npcLedgerView(w){
 const now=npcMarketTotals(w),currentDay=Math.floor(w.minute/1440),ledger=Array.isArray(w.npcLedger)?w.npcLedger:[];
 const days=ledger.filter(d=>d&&Number.isSafeInteger(d.day)&&d.day>=0&&d.day<=currentDay&&Number.isSafeInteger(d.from)&&d.from>=d.day*1440&&d.from<(d.day+1)*1440&&d.start&&d.end&&d.stats&&Array.isArray(d.records)).sort((a,b)=>b.day-a.day).slice(0,NPC_LEDGER_LIMIT).map(d=>{
  const stats=Object.fromEntries(NPC_LEDGER_FIELDS.map(k=>[k,Number.isSafeInteger(d.stats[k])&&d.stats[k]>=0?d.stats[k]:0])),end=d.day===currentDay?now:d.end;
  const cookedStart=d.cookedStart??0,cookedEnd=d.day===currentDay?cafePantryCookedStock(w):d.cookedEnd??0;
  return {...d,stats,end,cookedStart,cookedEnd,partial:d.from>d.day*1440,balanced:end.coins===d.start.coins+stats.wages+stats.orchardRetailRevenue+stats.bakeryRetailRevenue-stats.bakeryProcurementPaid-stats.travelerMealPaid&&end.berries===d.start.berries+stats.berriesHarvested+stats.berriesDonated+stats.berriesProcured-stats.berriesUsed-stats.berriesRetailSold-stats.berriesEaten&&end.bread===d.start.bread+stats.breadBaked+stats.breadDonated-stats.breadEaten-stats.breadRetailSold&&cookedEnd===cookedStart+stats.pantryCookedDonated-stats.pantryCookedEaten};
 });
 return {now,days,currentDay};
}


// The fruit stall is backed by actual resident stock, not the unlimited
// personal shop. Reserve two berries and the future bakery payment capacity.
// An opt-in, resident-only orchard snack, backed by actual surplus harvest.
// The paid meal shares the existing daily autonomous purchase limit.
const NPC_FRUIT_PRICE=2,NPC_FRUIT_SATIETY=30;
function residentFruitOpen(w){return Number.isSafeInteger(w?.residentFruitOpenedAt)&&w.residentFruitOpenedAt>=0&&w.residentFruitOpenedAt<=w.minute;}
// Optional expansion of the existing real fruit stall, not extra inventory.
function residentFruitVisitOpen(w){return residentFruitOpen(w)&&Number.isSafeInteger(w?.fruitVisitOpenedAt)&&w.fruitVisitOpenedAt>=w.residentFruitOpenedAt&&w.fruitVisitOpenedAt<=w.minute}
function residentFruitVisitView(w){
 const r=w?.fruitVisitTrip,n=r&&w.npcs?.find(n=>n.id===r.id);
 if(!residentFruitVisitOpen(w)||!r||r.day!==Math.floor(w.minute/1440)||!Number.isSafeInteger(r.eventId)||r.eventId<=0||r.eventId>w.seq||!Number.isSafeInteger(r.workId)||r.workId<=0||r.workId>=r.eventId||!Number.isSafeInteger(r.startedAt)||r.startedAt>w.minute||r.startedAt<w.fruitVisitOpenedAt||
  !n||n.action!=="walk"||n.destination!=="orchard"||n.routeOrigin!=="fruitVisit")return null;
 const path=mapRoute(n,MAP_CONFIG.places.orchard);if(!path?.length||path.length>12)return null;
 const e=w.events?.find(e=>e.id===r.eventId);if(e&&(e.eventType!=="residentFruitVisitIntent"||e.npcId!==n.id||e.at!==r.startedAt||e.evidenceIds?.[0]!==r.workId))return null;
 return {...r,name:n.name,steps:path.length};
}
function residentFruitHistory(w){
 if(!residentFruitOpen(w))return [];
 const day=Math.floor(w.minute/1440),seen=new Set(),out=[];
 for(const r of Array.isArray(w.residentFruitRecords)?w.residentFruitRecords:[]){
  if(!r||!Number.isSafeInteger(r.at)||r.at<=w.residentFruitOpenedAt||r.at>w.minute||r.day!==Math.floor(r.at/1440)||r.day<day-6||seen.has(r.day)||r.at%1440<480||r.at%1440>=1080||
   r.sellerId!=="qing"||r.buyerId==="qing"||!w.npcs?.some(n=>n.id===r.buyerId)||r.x!==36||r.y!==18||r.itemId!=="starberry"||r.quantity!==1||r.price!==NPC_FRUIT_PRICE||
   !Number.isSafeInteger(r.eventId)||r.eventId<=0||r.eventId>=1000000000||r.eventId>w.seq||!Number.isSafeInteger(r.workId)||r.workId<=0||r.workId>=r.eventId||
   !Number.isInteger(r.stockBefore)||r.stockBefore<=NPC_SUPPLY_QTY||r.stockBefore>NPC_BERRY_CAP||r.stockAfter!==r.stockBefore-1||
   !Number.isInteger(r.buyerCoinsBefore)||r.buyerCoinsBefore<NPC_FRUIT_PRICE||r.buyerCoinsBefore>NPC_WALLET_MAX||r.buyerCoinsAfter!==r.buyerCoinsBefore-NPC_FRUIT_PRICE||
   !Number.isInteger(r.sellerCoinsBefore)||r.sellerCoinsBefore<0||r.sellerCoinsBefore>NPC_WALLET_MAX-NPC_FRUIT_PRICE-NPC_SUPPLY_PRICE||r.sellerCoinsAfter!==r.sellerCoinsBefore+NPC_FRUIT_PRICE||
   !Number.isInteger(r.satietyBefore)||r.satietyBefore<0||r.satietyBefore>SATIETY_HUNGRY||r.satietyAfter!==r.satietyBefore+NPC_FRUIT_SATIETY)continue;
  const e=w.events?.find(e=>e.id===r.eventId),work=w.events?.find(e=>e.id===r.workId);
  if(e&&(e.eventType!=="residentFruitMeal"||e.at!==r.at||e.buyerId!==r.buyerId||e.sellerId!=="qing"||e.placeId!=="orchard"||e.itemId!=="starberry"||e.price!==r.price||e.satietyGained!==NPC_FRUIT_SATIETY||e.evidenceIds?.[0]!==r.workId||e.stockBefore!==r.stockBefore||e.stockAfter!==r.stockAfter)||
   work&&(work.eventType!=="professionComplete"||work.npcId!=="qing"||work.placeId!=="orchard"||work.professionDay!==r.day||work.at>r.at))continue;
  if(r.visitId!==undefined||r.arrivalId!==undefined){
   if(!Number.isSafeInteger(r.visitId)||!Number.isSafeInteger(r.arrivalId)||r.visitId<=r.workId||r.arrivalId<=r.visitId||r.eventId<=r.arrivalId)continue;
   const intent=w.events?.find(x=>x.id===r.visitId),arrival=w.events?.find(x=>x.id===r.arrivalId);
   if(e&&(e.evidenceIds?.[1]!==r.visitId||e.evidenceIds?.[2]!==r.arrivalId)||intent&&(intent.eventType!=="residentFruitVisitIntent"||intent.npcId!==r.buyerId||intent.evidenceIds?.[0]!==r.workId||intent.at>r.at)||arrival&&(arrival.eventType!=="arrival"||arrival.npcId!==r.buyerId||arrival.placeId!=="orchard"||arrival.journeyOrigin!=="fruitVisit"||arrival.at!==r.at))continue;
  }
  seen.add(r.day);out.push({...r});
 }
 return out.sort((a,b)=>b.at-a.at).slice(0,7);
}
// A single resident-led proposal, grounded in a completed real conversation.
// Keep its compact evidence separately from the rotating event and daily
// purchase histories. It never creates an opening, purchase, or reward.
function orchardInitiativeRecord(w){
 const r=w?.orchardInitiative,eligible=["hui","qing"];
 if(!r||!Number.isSafeInteger(r.id)||r.id<=0||r.id>w.seq||!Number.isSafeInteger(r.at)||r.at>w.minute||!Number.isSafeInteger(r.startedAt)||r.startedAt>r.at||r.at-r.startedAt>60||r.startedAt%30!==0||
  !Array.isArray(r.days)||r.days.length!==3||r.days.some((d,i)=>!d||d.day!==Math.floor(r.startedAt/1440)-1-i||!Number.isInteger(d.low)||d.low<0||d.low>48)||r.days.reduce((a,b)=>a+b.low,0)!==r.low||r.low<94||r.low>144||!Number.isSafeInteger(r.stock)||r.stock<4||r.stock>NPC_BERRY_CAP||!Number.isSafeInteger(r.workId)||r.workId<1||r.workId>=r.id||!eligible.every(id=>w.npcs?.some(n=>n.id===id)))return null;
 const e=w.events?.find(e=>e.id===r.id),work=w.events?.find(e=>e.id===r.workId);
 if(e&&(e.kind!=="social"||e.at!==r.at||e.location!=="orchard"||e.openedAt!==r.startedAt||e.source!=="rule"||e.orchardInitiative?.low!==r.low||e.orchardInitiative?.stock!==r.stock||e.orchardInitiative?.workId!==r.workId||e.dialogue?.[0]?.id!=="hui"||e.dialogue?.[1]?.id!=="qing"||
  e.dialogue[0].text!==orchardInitiativeLines(r)[0].text||e.dialogue[1].text!==orchardInitiativeLines(r)[1].text)||work&&(work.eventType!=="professionComplete"||work.npcId!=="qing"||work.placeId!=="orchard"||work.professionDay!==Math.floor(r.startedAt/1440)||work.at>r.startedAt))return null;
 return r;
}
function orchardInitiativeLines(r){return [{id:"hui",text:"青禾，过去三个完整游戏日，我有 "+r.low+"/144 次实际饱腹偏低记录。想在果园附近有份简食。"},{id:"qing",text:"我已完成今天的果园工作，现有 "+r.stock+" 份星莓。我们提议开放果园简食摊，只售富余星莓、保留面包坊供货；还没有开放或成交。"}]}
function orchardInitiativeMeal(w,r,meal,expected=null){
 if(!meal||!residentFruitOpen(w)||w.residentFruitOpenedAt<r.at||meal.at<=w.residentFruitOpenedAt||meal.eventId<=r.id||meal.at>w.minute||expected&&meal.buyerId!==expected)return null;
 return residentFruitHistory({...w,minute:meal.at,residentFruitRecords:[meal]})[0]||null;
}
function orchardInitiativeView(w){
 const r=orchardInitiativeRecord(w);if(!r)return null;
 const opened=residentFruitOpen(w)&&w.residentFruitOpenedAt>=r.at,first=opened?orchardInitiativeMeal(w,r,r.firstMeal):null,hui=opened?orchardInitiativeMeal(w,r,r.huiMeal,"hui"):null;
 return {id:r.id,at:r.at,startedAt:r.startedAt,days:r.days,low:r.low,stock:r.stock,workId:r.workId,opened,openedAt:opened?w.residentFruitOpenedAt:null,first,hui,stage:hui?"huiMeal":first?"firstMeal":opened?"opened":"proposal"};
}
function orchardInitiativeIntent(q){return /^(?:请问)?(?:你们的|你的|你们)?果园(?:简食)?提议(?:怎么样|进展|是什么)?[？?。！!]*$/u.test(q)}
function orchardInitiativeReply(w,n){
 const v=orchardInitiativeView(w);if(!v||!["hui","qing"].includes(n.id))return {reply:"我没有参与这次果园简食提议的真实交流，不能替其他居民描述自己的经历。",evidenceIds:[]};
 const lead=n.id==="hui"?"我曾和青禾谈过自己的三日饱腹记录（"+v.low+"/144 次偏低）。":"绘溪亲口告诉我她的三日饱腹记录（"+v.low+"/144 次偏低）；那时我确实有 "+v.stock+" 份星莓。我们商量了保留面包坊原料的简食摊。";
 let result=!v.opened?"这还是提议，尚未开放；旅人可以去晨露果园，明确选择开放已有简食摊。":"简食摊已经实际开放，仍须等待符合真实库存、工作和饥饿条件的购买。";const ids=[v.id];
 if(v.hui){result=n.id==="hui"?"我实际用自己的2星币买并吃了1份星莓，饱腹 "+v.hui.satietyBefore+"→"+v.hui.satietyAfter+"。":"绘溪实际向我购买并食用了1份星莓，支付2星币。";ids.push(v.hui.eventId)}
 else if(v.first&&n.id==="qing"){result="我已经真实售出首份星莓给"+(w.npcs.find(x=>x.id===v.first.buyerId)?.name||"居民")+"，但没有证据说明绘溪已买到。";ids.push(v.first.eventId)}
 else if(v.first)result="简食摊已开放，但我自己还没有真实购买凭证。";
 return {reply:lead+result,evidenceIds:ids};
}
function residentFruitView(w){
 const opened=residentFruitOpen(w),day=Math.floor(w.minute/1440),seller=w.npcs?.find(n=>n.id==="qing"),m=residentMarketView(seller),history=residentFruitHistory(w);
 return {opened,visitOpened:residentFruitVisitOpen(w),visit:residentFruitVisitView(w),day,near:landmarkNear(w.player,"orchard"),stock:m.berries,reserve:NPC_SUPPLY_QTY,price:NPC_FRUIT_PRICE,gain:NPC_FRUIT_SATIETY,today:history.find(r=>r.day===day)||null,history};
}

function orchardRetailRecord(w){
 const r=w?.orchardRetail;
 return r&&Number.isSafeInteger(r.at)&&r.at>=0&&r.at<=w.minute&&Math.floor(r.at/1440)===r.day&&Number.isSafeInteger(r.eventId)&&r.eventId>0&&r.eventId<1000000000?{day:r.day,at:r.at,eventId:r.eventId}:null;
}
function orchardRetailView(w){
 const day=Math.floor(w.minute/1440),n=w.npcs?.find(n=>n.id==="qing"),m=residentMarketView(n),v=n&&professionView(w,n),record=orchardRetailRecord(w),p=w.player,held=collectionCount(p?.inventory?.starberry),near=landmarkNear(p,"orchard"),point=MAP_CONFIG.places.orchard;
 const staffed=!!n&&!n.destination&&!n.recovery&&n.action==="work"&&n.location==="orchard"&&n.x===point.x&&n.y===point.y&&n.energy>=25&&!w.conversation?.participants?.some(p=>p.id===n.id);
 const reason=record?.day===day?"今日果园直售已成交":!staffed?"青禾尚未在果园实际停驻工作":!v?.complete||m.lastWageDay!==day?"等待青禾实际完成今日果园工作":m.berries<=NPC_SUPPLY_QTY?"果园原料须至少预留2份给面包坊":m.coins>NPC_WALLET_MAX-NPC_ORCHARD_RETAIL_PRICE-NPC_SUPPLY_PRICE?"居民钱包需预留供货款空间":"";
 return {day,price:NPC_ORCHARD_RETAIL_PRICE,stock:m.berries,reserve:NPC_SUPPLY_QTY,near,held,staffed,reason,record,personal:p?.orchardRetailReceipt||null,
  eligible:!!p&&!reason&&near&&held<ITEMS.starberry.max&&Number.isSafeInteger(p.coins)&&p.coins>=NPC_ORCHARD_RETAIL_PRICE};
}
// One actual community batch can be waiting at a time. A donation enters
// the same bounded NPC ingredient stock, but does not generate wages/items.
// Actual bakery retail is optional and remains separate from the legacy
// player-facing shop. Protect six loaves, plus one if an NPC is already en route.
// Repeated retail can otherwise consume tomorrow’s real transport and meals.
function bakeryRetailRecord(w){
 const r=w?.bakeryRetail;
 return r&&Number.isSafeInteger(r.at)&&r.at>=0&&r.at<=w.minute&&Math.floor(r.at/1440)===r.day&&Number.isSafeInteger(r.eventId)&&r.eventId>0&&r.eventId<1000000000?{day:r.day,at:r.at,eventId:r.eventId}:null;
}
function bakeryRetailView(w){
 const day=Math.floor(w.minute/1440),n=w.npcs?.find(n=>n.id==="mi"),m=residentMarketView(n),v=n&&professionView(w,n),record=bakeryRetailRecord(w),p=w.player,held=collectionCount(p?.inventory?.honeyBread),near=landmarkNear(p,"bakery"),point=MAP_CONFIG.places.bakery;
 const shopperReserve=w.shoppingTrip?.id?1:0,reserve=NPC_BREAD_RETAIL_RESERVE+shopperReserve,staffed=!!n&&!n.destination&&!n.recovery&&n.action==="work"&&n.location==="bakery"&&n.x===point.x&&n.y===point.y&&n.energy>=25&&!w.conversation?.participants?.some(p=>p.id===n.id);
 const reason=record?.day===day?"今日面包直售已成交":!staffed?"蜜芽尚未在面包坊实际停驻工作":!v?.complete||m.lastWageDay!==day||!Number.isSafeInteger(v.eventId)||v.eventId<=0||v.eventId>=1000000000?"等待蜜芽实际完成今日烘焙工作":m.bread<=reserve?"需为居民餐食、公益餐与代运预留"+reserve+"份面包":m.coins>NPC_WALLET_MAX-2*NPC_BREAD_PRICE?"居民钱包需预留后续交易空间":"";
 return {day,price:NPC_BREAD_PRICE,stock:m.bread,reserve,baseReserve:NPC_BREAD_RETAIL_RESERVE,shopperReserve,surplus:Math.max(0,m.bread-reserve),near,held,staffed,reason,record,personal:p?.bakeryRetailReceipt||null,eligible:!!p&&!reason&&near&&held<ITEMS.honeyBread.max&&Number.isSafeInteger(p.coins)&&p.coins>=NPC_BREAD_PRICE};
}
function bakeryDonationRecord(w){
 const r=w?.bakeryDonation,validId=id=>Number.isSafeInteger(id)&&id>0&&id<1000000000;
 if(!r||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute||Math.floor(r.at/1440)!==r.day||!validId(r.eventId))return null;
 const used=Number.isSafeInteger(r.usedAt)&&r.usedAt>=r.at&&r.usedAt<=w.minute&&validId(r.batchEventId)&&r.batchEventId>r.eventId;
 return {day:r.day,at:r.at,eventId:r.eventId,...(r.mode==="purchase"&&r.price===NPC_BAKERY_PROCUREMENT_PRICE?{mode:"purchase",price:r.price}:{}),...(used?{usedAt:r.usedAt,batchEventId:r.batchEventId}:{})};
}
function bakeryDonationView(w){
 const m=w?.npcs?.find(n=>n.id==="mi"),stock=residentMarketView(m),r=bakeryDonationRecord(w),day=Math.floor(w.minute/1440);
 const held=Number.isSafeInteger(w.player?.inventory?.starberry)?w.player.inventory.starberry:0,near=landmarkNear(w.player,"bakery");
 const reason=!m?"面包师暂不可用":r&&!r.batchEventId?"上次援助原料尚待实际制作":r?.day===day?"今日小镇已领取一批旅人原料":stock.lastBatchDay===day?"蜜芽今日已完成加料烘焙":stock.berries>=NPC_SUPPLY_QTY?"原料充足，今暂不需要援助":stock.berries>NPC_BERRY_CAP-NPC_SUPPLY_QTY?"原料库存已满":"";
 const point=MAP_CONFIG.places.bakery,staffed=!!m&&!m.destination&&!m.recovery&&m.action==="work"&&m.location==="bakery"&&m.x===point.x&&m.y===point.y&&m.energy>=25&&!w.conversation?.participants?.some(p=>p.id===m.id);
 const purchaseReason=reason||(!staffed?"等待蜜芽实际在面包坊工作":stock.coins<NPC_BAKERY_PROCUREMENT_PRICE?"蜜芽居民钱包不足":"");
 const eligible=!reason&&held>=NPC_SUPPLY_QTY&&held<=ITEMS.starberry.max&&near;
 const playerCoins=w.player?.coins,validCoins=Number.isSafeInteger(playerCoins)&&playerCoins>=0&&Number.isSafeInteger(playerCoins+NPC_BAKERY_PROCUREMENT_PRICE);
 return {day,quantity:NPC_SUPPLY_QTY,held,near,stock:stock.berries,record:r,reason,eligible,personal:w.player?.bakeryDonationReceipt||null,purchasePrice:NPC_BAKERY_PROCUREMENT_PRICE,purchaseReason,purchaseEligible:eligible&&!purchaseReason&&validCoins};
}
// Anonymous café meal shelf, separate from paid consignment stock.
function cafePantryRecord(w){
 const r=w?.cafePantry,validId=id=>Number.isSafeInteger(id)&&id>0&&id<1000000000;
 if(!r||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute||Math.floor(r.at/1440)!==r.day||!validId(r.eventId))return null;
 const eaten=Number.isSafeInteger(r.mealAt)&&r.mealAt>=r.at&&r.mealAt<=w.minute&&validId(r.mealEventId)&&r.mealEventId>r.eventId&&typeof r.npcId==="string"&&r.npcId.length>0;
 const itemId=r.itemId===undefined?"honeyBread":r.itemId;if(typeof itemId!=="string"||!Object.hasOwn(TRAVELER_MEALS,itemId))return null;
 return {day:r.day,at:r.at,eventId:r.eventId,itemId,...(eaten?{mealAt:r.mealAt,mealEventId:r.mealEventId,npcId:r.npcId,...(validId(r.visitEventId)&&r.visitEventId>r.eventId&&r.visitEventId<r.mealEventId?{visitEventId:r.visitEventId}:{})}:{})};
}
function cafePantryCookedStock(w){const r=cafePantryRecord(w);return r&&!r.mealEventId&&r.itemId!=="honeyBread"?1:0}
function cafePantryView(w){
 const record=cafePantryRecord(w),day=Math.floor((w?.minute||0)/1440),stock=record&&!record.mealEventId?1:0;
 const near=landmarkNear(w?.player,"cafe");
 const reason=stock?"餐架已有一份"+ITEMS[record.itemId].name+"，等待居民实际取用":record?.day===day?"今日已补充爱心餐架":"";
 const entries=Object.keys(TRAVELER_MEALS).map(id=>{const held=collectionCount(w?.player?.inventory?.[id]);return {id,held,gain:TRAVELER_MEALS[id],eligible:!!w?.player&&!reason&&near&&held>=1}});
 return {day,stock,breadStock:stock&&record.itemId==="honeyBread"?1:0,cookedStock:cafePantryCookedStock(w),near,held:entries[0].held,record,reason,eligible:entries[0].eligible,entries,personal:w?.player?.cafePantryReceipt||null};
}
// One real ingredient held in shared escrow until a different traveler
// provides the complement, or the original contributor reclaims it.
const COMMUNITY_SOUP_ITEMS=Object.freeze(["silverfish","sunroot"]);
function communitySoupRecord(w){
 const r=w?.communitySoupRecord,validId=x=>Number.isSafeInteger(x)&&x>0&&x<1000000000;
 if(!r||!COMMUNITY_SOUP_ITEMS.includes(r.item)||typeof r.owner!=="string"||!r.owner||!validId(r.eventId)||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute)return null;
 if(r.stockEventId!==undefined){
  if(!validId(r.stockEventId)||r.stockEventId<=r.eventId||!Number.isSafeInteger(r.finishedAt)||r.finishedAt<r.at||r.finishedAt>w.minute||typeof r.partner!=="string"||!r.partner||r.partner===r.owner)return null;
  return {...r,complete:true};
 }
 return {...r,complete:false};
}
function communitySoupView(w,p){
 const r=communitySoupRecord(w),pantry=cafePantryView({...w,player:p}),pending=!!r&&!r.complete,mine=r?.owner===p?.publicId,partner=r?.partner===p?.publicId,near=pantry.near;
 const missing=pending?COMMUNITY_SOUP_ITEMS.find(id=>id!==r.item):null;
 const entries=COMMUNITY_SOUP_ITEMS.map(id=>({id,held:Math.min(ITEMS[id].max,collectionCount(p?.inventory?.[id])),canOffer:!!p?.publicId&&near&&!pending&&!pantry.reason&&Number.isSafeInteger(p.inventory?.[id])&&p.inventory[id]>=1&&p.inventory[id]<=ITEMS[id].max}));
 const held=missing?entries.find(e=>e.id===missing).held:0,proof=r?.complete?soupPantryProofs(w).find(q=>q.stockId===r.stockEventId&&q.stockedAt===r.finishedAt):null;
 return {day:pantry.day,near,reason:pantry.reason,pending,complete:!!r?.complete,mine:!!mine,participated:!!r?.complete&&(mine||partner),item:r?.item||null,missing,at:r?.at??null,eventId:r?.eventId??null,stockEventId:r?.stockEventId??null,finishedAt:r?.finishedAt??null,
  mealEventId:proof?.mealId??null,mealNpcId:proof?.recipient??null,
  entries,canFinish:!!p?.publicId&&near&&pending&&!mine&&!pantry.reason&&held>=1&&Number.isSafeInteger(p.inventory?.[missing])&&p.inventory[missing]<=ITEMS[missing].max,canReclaim:!!p?.publicId&&near&&pending&&mine&&collectionCount(p.inventory?.[r.item])<ITEMS[r.item].max};
}
// A separate need, not an energy alias. Old records start prospectively with
// a comfortable level, without fabricating meals or changing existing balances.
const SATIETY_INITIAL=90,SATIETY_HUNGRY=45,SATIETY_HOME_MEAL=60,SATIETY_BREAD_MEAL=40;
function residentSatiety(n){return Number.isSafeInteger(n?.satiety)?Math.max(0,Math.min(100,n.satiety)):SATIETY_INITIAL}
function residentHungry(n){return residentSatiety(n)<=SATIETY_HUNGRY}
// One renewable resident-owned catch, separate from all traveler fishing.
const HARBOR_CATCH_GOAL="低潮收取岸边小鱼笼",HARBOR_CATCH_GAIN=40;
function harborCatchOpen(w){return Number.isSafeInteger(w?.harborCatchOpenedAt)&&w.harborCatchOpenedAt>=0&&w.harborCatchOpenedAt<=w.minute}
function harborCatchHistory(w){
 if(!harborCatchOpen(w))return [];const seen=new Set(),day=Math.floor(w.minute/1440),rows=[];
 for(const r of Array.isArray(w.harborCatchRecords)?w.harborCatchRecords:[]){
  if(!r||!Number.isSafeInteger(r.day)||r.day>day||seen.has(r.day)||r.mealId!==undefined&&Number.isSafeInteger(r.mealAt)&&Math.floor(r.mealAt/1440)<day-6||!Number.isSafeInteger(r.at)||r.at<=w.harborCatchOpenedAt||r.at>w.minute||Math.floor(r.at/1440)!==r.day||!coastTide(r.at-30).low||!coastTide(r.at-1).low||!["clear","cloud"].includes(climateAt(r.at-30).weather)||!Number.isSafeInteger(r.workId)||r.workId<=0||!Number.isSafeInteger(r.catchId)||r.catchId<=r.workId||r.catchId>w.seq)continue;
  const work=w.events?.find(e=>e.id===r.workId),caught=w.events?.find(e=>e.id===r.catchId);
  if(work&&(work.eventType!=="professionComplete"||work.npcId!=="xi"||work.placeId!=="harbor"||Math.floor(work.at/1440)!==r.day||work.at>r.at-30)||caught&&(caught.eventType!=="harborCatch"||caught.npcId!=="xi"||caught.placeId!=="harbor"||caught.at!==r.at||caught.evidenceIds?.[0]!==r.workId||caught.quantity!==1))continue;
  if(r.mealId!==undefined){if(!Number.isSafeInteger(r.mealId)||r.mealId<=r.catchId||r.mealId>w.seq||!Number.isSafeInteger(r.mealAt)||r.mealAt<=r.at||r.mealAt>w.minute||Math.floor(r.mealAt/1440)<r.day||r.mealAt%1440<1140||r.gain!==HARBOR_CATCH_GAIN)continue;const e=w.events?.find(e=>e.id===r.mealId);if(e&&(e.eventType!=="harborCatchMeal"||e.npcId!=="xi"||e.at!==r.mealAt||e.placeId!=="harbor"||e.satietyGained!==r.gain||e.evidenceIds?.[0]!==r.catchId))continue;}
  seen.add(r.day);rows.push({...r});
 }return rows.sort((a,b)=>b.at-a.at).slice(0,7);
}
function harborCatchView(w){const xi=w.npcs?.find(n=>n.id==="xi"),day=Math.floor(w.minute/1440),history=harborCatchHistory(w),today=history.find(r=>r.day===day)||null,pending=history.find(r=>!r.mealId)||null;return {opened:harborCatchOpen(w),near:!!w.player&&landmarkNear(w.player,"harbor"),day,history,today,pending,stock:pending?1:0,satiety:xi?residentSatiety(xi):null,low:coastTide(w.minute).low,window:coastTide(w.minute).today};}
// The remote residents may carry today's existing one-per-day household ration.
// No additional food is created and no player inventory or market stock is used.
const PORTABLE_RATION_RESIDENTS=Object.freeze(["xi","ye","hui"]);
function portableRationOpen(w){return Number.isSafeInteger(w?.portableRationOpenedAt)&&w.portableRationOpenedAt>=0&&w.portableRationOpenedAt<=w.minute}
function portableRationPack(w,n){
 const r=n?.portableRation,day=Math.floor(w.minute/1440);
 if(!portableRationOpen(w)||!PORTABLE_RATION_RESIDENTS.includes(n?.id)||!r||r.day!==day||n.lastHomeMealDay===day||r.home!==n.home||!Object.hasOwn(MAP_CONFIG.places,r.home)||!Number.isSafeInteger(r.packedAt)||r.packedAt<w.portableRationOpenedAt||r.packedAt>w.minute||Math.floor(r.packedAt/1440)!==day||r.packedAt%1440>=480||!Number.isSafeInteger(r.packId)||r.packId<=0||r.packId>=1000000000||r.packId>w.seq)return null;
 const e=w.events?.find(e=>e.id===r.packId);
 if(e&&(e.eventType!=="portableRationPacked"||e.npcId!==n.id||e.at!==r.packedAt||e.placeId!==r.home||e.mealDay!==day))return null;
 return {day,home:r.home,packedAt:r.packedAt,packId:r.packId};
}
function portableRationMeal(w,n){
 const r=n?.lastPortableRationMeal;
 if(!portableRationOpen(w)||!PORTABLE_RATION_RESIDENTS.includes(n?.id)||!r||!Number.isSafeInteger(r.day)||!Number.isSafeInteger(r.packedAt)||r.packedAt<w.portableRationOpenedAt||r.packedAt%1440>=480||Math.floor(r.packedAt/1440)!==r.day||!Number.isSafeInteger(r.at)||r.at<=r.packedAt||r.at>w.minute||Math.floor(r.at/1440)!==r.day||!Number.isSafeInteger(r.packId)||r.packId<=0||!Number.isSafeInteger(r.eventId)||r.eventId<=r.packId||r.eventId>=1000000000||r.eventId>w.seq||!Object.hasOwn(MAP_CONFIG.places,r.placeId)||r.home!==n.home||!Number.isSafeInteger(r.gain)||r.gain<=0||r.gain>SATIETY_HOME_MEAL)return null;
 const pack=w.events?.find(e=>e.id===r.packId),meal=w.events?.find(e=>e.id===r.eventId);
 if(pack&&(pack.eventType!=="portableRationPacked"||pack.npcId!==n.id||pack.at!==r.packedAt||pack.placeId!==r.home||pack.mealDay!==r.day)||meal&&(meal.eventType!=="homeMeal"||meal.mealOrigin!=="portableRation"||meal.npcId!==n.id||meal.placeId!==r.placeId||meal.at!==r.at||meal.mealDay!==r.day||meal.satietyGained!==r.gain||meal.evidenceIds?.[0]!==r.packId))return null;
 return {day:r.day,home:r.home,packedAt:r.packedAt,packId:r.packId,at:r.at,eventId:r.eventId,placeId:r.placeId,gain:r.gain};
}
function portableRationHeardRecords(w,n){
 if(!portableRationOpen(w))return [];
 return (n?.memory||[]).filter(m=>{
  const r=m.portableRationShare,speaker=r&&w.npcs.find(a=>a.id===r.speakerId);
  const raw=r&&w.events?.find(e=>e.id===m.eventId),meal=r&&w.events?.find(e=>e.id===r.mealId);
  if(raw&&(raw.kind!=="social"||raw.source!=="rule"||raw.portableRationShare?.speakerId!==r.speakerId||raw.portableRationShare?.listenerId!==r.listenerId||raw.portableRationShare?.mealId!==r.mealId||raw.portableRationShare?.packId!==r.packId)||meal&&(meal.eventType!=="homeMeal"||meal.mealOrigin!=="portableRation"||meal.npcId!==r.speakerId||meal.placeId!==r.placeId||meal.at!==r.mealAt||meal.satietyGained!==r.gain||meal.evidenceIds?.[0]!==r.packId))return false;
  return m.type==="chat"&&r?.listenerId===n.id&&speaker&&speaker!==n&&Object.hasOwn(MAP_CONFIG.places,r.placeId)&&Number.isSafeInteger(r.packId)&&Number.isSafeInteger(r.mealId)&&r.packId<r.mealId&&r.mealId<m.eventId&&r.mealAt<=m.at&&Number.isSafeInteger(r.gain)&&r.gain>0&&r.gain<=SATIETY_HOME_MEAL&&m.sourceSnapshot?.eventId===m.eventId&&m.evidenceIds?.includes(r.mealId)&&m.evidenceSnapshots?.some(s=>s.eventId===r.mealId&&s.at===r.mealAt&&s.text===speaker.name+" 在"+MAP_CONFIG.places[r.placeId].name+"闲暇时自主食用了今天已打包的简餐，饱腹 +"+r.gain+"。");
 }).sort((a,b)=>b.eventId-a.eventId);
}
function portableRationShareView(w){
 const rows=(w.npcs||[]).flatMap(n=>portableRationHeardRecords(w,n).map(m=>({...m.portableRationShare,eventId:m.eventId,at:m.at}))).sort((a,b)=>b.eventId-a.eventId);
 return [...new Map(rows.map(r=>[r.eventId,r])).values()].slice(0,5);
}
function portableRationView(w){
 return {opened:portableRationOpen(w),shares:portableRationShareView(w),near:!!w.player&&landmarkNear(w.player,"plaza"),rows:PORTABLE_RATION_RESIDENTS.flatMap(id=>{const n=w.npcs?.find(n=>n.id===id);return n?[{id,name:n.name,satiety:residentSatiety(n),pack:portableRationPack(w,n),meal:portableRationMeal(w,n),usedToday:n.lastHomeMealDay===Math.floor(w.minute/1440)}]:[]})};
}
function residentNeedView(n){
 const satiety=residentSatiety(n),m=n?.lastMeal;
 return {satiety,hungry:satiety<=SATIETY_HUNGRY,lastMeal:m&&Number.isSafeInteger(m.eventId)&&Number.isFinite(m.at)&&["home","bread","travelMeal","bakerySelf","neighborBread","cafeBread","marketBread","orchardFruit","harborCatch"].includes(m.source)?m:null};
}


// A current meal receipt, not a new meal or a planned action. Only
// anonymous autonomous/market/pantry events can appear in the shared scene.
// A direct traveler gift is intentionally excluded even in a private world.
function residentMealVisual(w,n,visual=null,tile=32){
 const m=n?.lastMeal;
 if(!m||!w?.npcs?.some(r=>r.id===n.id)||m.at!==w.minute||
  !Number.isSafeInteger(m.eventId)||m.eventId<=0||!Number.isSafeInteger(m.gained)||m.gained<=0||m.gained>100||n.destination)return null;
 if(visual&&(visual.pose?.moving||!Number.isFinite(visual.x)||!Number.isFinite(visual.y)||
  Math.abs(visual.x-(n.x*tile+tile/2))>1||Math.abs(visual.y-(n.y*tile+tile/2))>1))return null;
 const p=MAP_CONFIG.places[n.location];
 if(!p||n.x!==p.x||n.y!==p.y)return null;
 const e=w.events?.findLast(e=>e.id===m.eventId&&e.at===m.at&&e.placeId===n.location&&e.satietyGained===m.gained);
 if(!e)return null;
 let label,icon,item;
 if(m.source==="home"&&m.portable===true&&e.eventType==="homeMeal"&&e.mealOrigin==="portableRation"&&e.npcId===n.id&&portableRationMeal(w,n)?.eventId===e.id){label="随身简餐";icon="🍱";}
 else if(m.source==="home"&&e.eventType==="homeMeal"&&e.npcId===n.id&&n.location===n.home){label="家中简餐";icon="🍲";}
 else if(["bread","cafeBread"].includes(m.source)&&e.eventType==="npcTrade"&&e.buyerId===n.id&&e.itemId==="honeyBread"&&n.location===(m.source==="bread"?"bakery":"cafe")){label="自主购买蜜果面包";item="honeyBread";}
 else if(m.source==="marketBread"&&e.eventType==="npcTrade"&&e.marketBread===true&&e.buyerId===n.id&&n.location==="market"&&e.itemId==="honeyBread"){label="夕市自主购买蜜果面包";item="honeyBread";}
 else if(m.source==="harborCatch"&&e.eventType==="harborCatchMeal"&&n.id==="xi"&&n.location==="harbor"&&harborCatchHistory(w).some(r=>r.mealId===e.id)){label="自收湾鱼晚餐";icon="🍲";}
 else if(m.source==="orchardFruit"&&e.eventType==="residentFruitMeal"&&e.buyerId===n.id&&e.sellerId==="qing"&&e.itemId==="starberry"&&n.location==="orchard"){label="果园自主星莓简食";item="starberry";}
 else if(m.source==="bakerySelf"&&e.eventType==="bakerySelfMeal"&&e.npcId===n.id&&n.location==="bakery"&&e.itemId==="honeyBread"){label="自制蜜果面包";item="honeyBread";}
 else if(m.source==="neighborBread"&&e.eventType==="neighborMeal"&&e.npcId===n.id&&n.location==="bakery"&&e.itemId==="honeyBread"){label="面包坊公益餐";item="honeyBread";}
 else if(m.source==="travelMeal"&&m.marketDelivery===true&&e.eventType==="travelerMeal"&&e.mealOrigin==="marketMeal"&&e.npcId===n.id&&n.location==="market"&&e.itemId==="honeyBread"){label="夕市爱心面包";item="honeyBread";}
 else if(m.source==="travelMeal"&&m.pantry===true&&e.eventType==="travelerMeal"&&e.mealOrigin==="cafePantry"&&e.npcId===n.id&&n.location==="cafe"&&e.itemId===m.itemId&&Object.hasOwn(TRAVELER_MEALS,e.itemId)){label="爱心餐架 · "+ITEMS[e.itemId].name;item=e.itemId;}
 else return null;
 return {npcId:n.id,placeId:n.location,eventId:e.id,at:e.at,gain:e.satietyGained,label,icon:icon||ITEMS[item].icon,item:item||null};
}

// A real player-owned meal may address actual hunger, at most once per day
// per resident per world. Player money, resident market stock and wages stay independent.
const TRAVELER_MEALS=Object.freeze({honeyBread:SATIETY_BREAD_MEAL,riverSoup:65,mushroomSoup:55,herbFishStew:75,rainFishSoup:80,nightEelStew:85});
// Only an actual anonymous public pantry consumption creates this receipt.
// Listening to a neighbor or privately gifting food never assigns it.
function pantryMealMemory(m){
 const publicId=id=>Number.isSafeInteger(id)&&id>0&&id<1000000000;
 return m?.type==="meal"&&publicId(m.eventId)&&Number.isSafeInteger(m.at)&&m.at>=0&&m.placeId==="cafe"&&
  m.sourceSnapshot?.eventId===m.eventId&&m.sourceSnapshot.at===m.at&&typeof m.sourceSnapshot.text==="string"&&
  Object.hasOwn(TRAVELER_MEALS,m.pantryItemId)&&publicId(m.pantryDonationId)&&m.pantryDonationId<m.eventId&&
  m.evidenceIds?.[0]===m.pantryDonationId&&Number.isSafeInteger(m.pantryGain)&&m.pantryGain>0&&m.pantryGain<=TRAVELER_MEALS[m.pantryItemId];
}
function residentPantryMeals(w,n){
 const shared=Array.isArray(n?.pantrySharedEvents)?n.pantrySharedEvents:[],seen=new Set(),out=[];
 for(const m of (n?.memory||[]).slice().reverse()){
  if(!pantryMealMemory(m)||m.at>w.minute||seen.has(m.eventId))continue;
  seen.add(m.eventId);out.push({item:m.pantryItemId,at:m.at,eventId:m.eventId,donationId:m.pantryDonationId,gain:m.pantryGain,shared:shared.includes(m.eventId)});
 }
 return out.slice(0,5);
}
function travelerMealName(m){return Object.hasOwn(TRAVELER_MEALS,m?.itemId)?ITEMS[m.itemId].name:ITEMS.honeyBread.name}
// The same recorded meal source drives resident dialogue and profile text.
// No source silently falls back to a different food or transaction type.
function residentLastMealDescription(m){
 if(!m)return "";
 if(m.source==="home")return m.portable===true?"闲暇时吃了实际打包的随身简餐":"吃了家中简餐";
 if(m.source==="bread")return "吃了购买的蜜果面包";
 if(m.source==="bakerySelf")return "吃了自己烘焙的蜜果面包";
 if(m.source==="neighborBread")return "吃了面包房提供的公益蜜果面包";
 if(m.source==="cafeBread")return "吃了咖啡馆代售的蜜果面包";
 if(m.source==="marketBread")return "在夕市购买并吃了小邮代售的蜜果面包";
 if(m.source==="orchardFruit")return "在果园购买并吃了青禾的星莓简食";
 if(m.source==="harborCatch")return "在月湾码头烹食了自己低潮收取的湾鱼";
 if(m.source==="travelMeal"){
  if(!Object.hasOwn(TRAVELER_MEALS,m.itemId))return "实际用了一份旅人餐食，具体食物记录不完整";
  return (m.paid===true?"向旅人支付8星币购买并吃了":m.marketDelivery===true?"在集市吃了小邮送达的旅人捐赠的":m.pantry===true?"在咖啡馆爱心餐架吃了旅人捐赠的":"吃了一位旅人分享的")+travelerMealName(m);
 }
 return "实际用餐，来源记录不完整";
}

function shareMealView(w,n,id="honeyBread"){
 const valid=Object.hasOwn(TRAVELER_MEALS,id),satiety=residentSatiety(n),held=valid&&Number.isSafeInteger(w?.player?.inventory?.[id])?Math.max(0,w.player.inventory[id]):0;
 const day=Math.floor((w?.minute||0)/1440),served=n?.lastTravelerMealDay===day;
 const nearby=!!(w?.player&&n&&Math.abs(w.player.x-n.x)+Math.abs(w.player.y-n.y)<=3);
 const stationary=!!n&&!n.destination&&n.action!=="walk";
 return {item:id,satiety,held,served,nearby,stationary,gain:valid?Math.min(100-satiety,TRAVELER_MEALS[id]):0,eligible:valid&&!!n&&satiety<=SATIETY_HUNGRY&&!served&&nearby&&stationary&&held>0};
}

// Optional livelihood: one cooked meal transaction per world day, paid
// from the actual hungry resident wallet. A pending story soup is protected.
const NPC_TRAVELER_SOUP_PRICE=8;
function mealPurchaseView(w,n){
 const meal=shareMealView(w,n,"riverSoup"),day=Math.floor((w?.minute||0)/1440),price=NPC_TRAVELER_SOUP_PRICE,p=w?.player,stock=residentMarketView(n),reserve=meal.held>0&&soupStoryView(w)?.status==="cooked"?1:0,legal=!!(meal.nearby&&p&&n&&postcardNear(w,n));
 const reason=w?.lastTravelerMealPurchaseDay===day?"今日小镇已完成一笔暖汤收购":!n?"居民暂不可用":stock.coins<price?"居民钱包不足8星币":meal.held<=reserve?reserve?"保留一份暖汤故事所需餐食":"背包没有暖湾鱼汤":!legal?"请沿通行路线走到居民3格内":!meal.stationary?"等居民停下":meal.served?"该居民今日已收到旅人餐食":meal.satiety>SATIETY_HUNGRY?"居民目前不饿":!Number.isSafeInteger(p?.coins)||p.coins<0||!Number.isSafeInteger(p.coins+price)?"钱包无效":"";
 return {...meal,price,reserve,legal,reason,saleEligible:!reason&&meal.eligible&&meal.held<=ITEMS.riverSoup.max};
}

// A read-only list of actual hungry residents in the selected world's snapshot.
function mealNeedsBoard(w){
 const food=Object.keys(TRAVELER_MEALS).map(id=>({id,held:shareMealView(w,null,id).held})),held=food.reduce((a,b)=>a+b.held,0);
 const residents=(w?.npcs||[]).filter(n=>residentHungry(n)).map(n=>{
  const meals=food.map(f=>shareMealView(w,n,f.id)),meal=meals[0],path=mapRoute(w?.player,n,3);
  return {id:n.id,name:n.name,role:n.role,x:n.x,y:n.y,location:n.location,destination:n.destination,
   ...meal,held,eligible:meals.some(m=>m.eligible),meals,steps:path===null?null:path.length,approach:path?.at(-1)||null};
 }).sort((a,b)=>Number(a.served)-Number(b.served)||a.satiety-b.satiety||(a.steps??Infinity)-(b.steps??Infinity)||String(a.id).localeCompare(String(b.id)));
 return {held,food,residents,unserved:residents.filter(n=>!n.served).length,eligible:residents.filter(n=>n.eligible&&n.steps===0).length};
}

// A map overlay is a read-only projection of current resident needs, not a
// claim that aid is currently allowed. Daily traveler limits stay distinct.
function residentNeedMap(w){
 const day=Math.floor((w?.minute||0)/1440);
 return (w?.npcs||[]).flatMap(n=>{
  const satiety=residentSatiety(n),social=residentSocialLevel(n),food=satiety<=SATIETY_HUNGRY,company=social<=SOCIAL_NEED_LOW;
  if(!food&&!company)return [];
  const foodServed=food&&n.lastTravelerMealDay===day,companyServed=company&&n.lastTravelerCompanyDay===day;
  const label=[food?"🍞"+satiety+(foodServed?"✓":""):null,company?"💬"+social+(companyServed?"✓":""):null].filter(Boolean).join(" ");
  return [{id:n.id,food,company,satiety,social,foodServed,companyServed,urgent:food&&satiety<=15||company&&social<=15,label,primary:food&&!foodServed?"food":company&&!companyServed?"company":food?"food":"company"}];
 });
}

const NPC_CAFE_RESERVE=3;
function cafeStockView(w){
 const p=w?.cafeParcel;
 const valid=p&&["transit","cafe"].includes(p.phase)&&Number.isSafeInteger(p.day)&&p.day>=0&&Number.isSafeInteger(p.loadedAt)&&Math.floor(p.loadedAt/1440)===p.day&&Number.isSafeInteger(p.loadEventId)&&p.loadEventId>0&&(p.phase==="transit"||Number.isSafeInteger(p.arrivalEventId)&&p.arrivalEventId>p.loadEventId);
 return {transit:valid&&p.phase==="transit"?1:0,cafe:valid&&p.phase==="cafe"?1:0,parcel:valid?p:null};
}

// Visualize one actual parcel, never a destination string or a plan.
// The world-owned receipt is checked against retained public facts, with
// carrier memory and the bounded delivery chronicle for rotated event logs.
function cafeDeliveryVisual(w){
 const p=cafeStockView(w).parcel,n=w?.npcs?.find(n=>n.id==="lan"),validId=id=>Number.isSafeInteger(id)&&id>0&&id<1000000000;
 if(!p||!n||!validId(p.loadEventId)||p.loadedAt>w.minute)return null;
 const events=w.events||[],load=events.find(e=>e.id===p.loadEventId);
 const loaded=load?load.eventType==="cafeDispatch"&&load.npcId==="lan"&&load.placeId==="bakery"&&load.itemId==="honeyBread"&&load.at===p.loadedAt:
  (n.memory||[]).some(m=>m.type==="npcTrade"&&m.eventId===p.loadEventId&&m.at===p.loadedAt&&m.placeId==="bakery"&&m.sourceSnapshot?.eventId===m.eventId&&m.sourceSnapshot?.at===m.at&&typeof m.sourceSnapshot?.text==="string"&&m.sourceSnapshot.text.includes("领取一份代售蜜果面包"));
 const linked=events.filter(e=>e.evidenceIds?.includes(p.loadEventId));
 if(linked.some(e=>e.eventType==="cafeReturn"||e.eventType==="npcTrade"&&e.placeId==="cafe"&&e.itemId==="honeyBread"))return null;
 if(p.phase==="transit"){
  if(!loaded||linked.some(e=>e.eventType==="cafeDelivery")||!mapPassable(n.x,n.y))return null;
  return {phase:"transit",carrierId:"lan",item:"honeyBread",icon:"📦",label:"携带蜜果面包 ×1",status:"实际已装载 · 尚未卸货",eventId:p.loadEventId,at:p.loadedAt};
 }
 if(!validId(p.arrivalEventId)||!Number.isSafeInteger(p.arrivedAt)||p.arrivedAt<=p.loadedAt||p.arrivedAt>w.minute)return null;
 const arrival=events.find(e=>e.id===p.arrivalEventId);
 const archived=(Array.isArray(w.cafeChronicle)?w.cafeChronicle:[]).some(r=>r&&r.loadEventId===p.loadEventId&&r.loadedAt===p.loadedAt&&r.arrivalEventId===p.arrivalEventId&&r.arrivedAt===p.arrivedAt&&!r.sale);
 if(arrival&&(arrival.eventType!=="cafeDelivery"||arrival.npcId!=="lan"||arrival.placeId!=="cafe"||arrival.itemId!=="honeyBread"||arrival.at!==p.arrivedAt||!arrival.evidenceIds?.includes(p.loadEventId)))return null;
 if(!(loaded&&arrival||archived))return null;
 return {phase:"cafe",item:"honeyBread",icon:"🍞",label:"代售面包 ×1",status:"实际已卸货 · 等待居民购买",eventId:p.arrivalEventId,loadEventId:p.loadEventId,at:p.arrivedAt};
}
// A bounded world-only archive of *completed deliveries*, optionally followed
// by a verified purchase. Dispatch intents, returns and player trades are not
// publications. Only structured facts, never the original free-text logs.
const CAFE_CHRONICLE_LIMIT=3;
// Only an actual completed cafe sale can be discussed. The carrier knows
// the delivery, the seller knows the transaction; the reply adds no trade.
// Original fictional tales, explicitly distinguished from experienced events.
const CAFE_TALES=Object.freeze([
 {id:"rainMap",title:"雨滴的地图",story:"讲个童话吧：一滴雨想给迷路的旅人画地图，就在每片叶子上留下一颗银色路标。",reply:"我喜欢这个童话！如果旅人走累了，就请他来喝杯热茶。"},
 {id:"paperBoat",title:"纸船的灯",story:"这是个童话：一只纸船怕黑，便邀请萤火虫当灯塔，把迷路的小鱼送回芦苇湾。",reply:"真温暖！这个童话里的小船有了一群朋友。"},
 {id:"cloudBread",title:"云朵面包",story:"我再讲个童话：云朵烤出一块会飘的面包，落到窗台上，给孤单的小鸟分下一半。",reply:"这份童话里的面包一定很香，下次我也试试做云朵形状。"}
]);
function cafeStoryOpen(w){return Number.isSafeInteger(w?.cafeStoryOpenedAt)&&w.cafeStoryOpenedAt>=0&&w.cafeStoryOpenedAt<=w.minute}
function cafeStoryLines(id){const t=CAFE_TALES.find(r=>r.id===id);return t?[{id:"bai",text:t.story},{id:"lan",text:t.reply}]:[]}
function cafeStoryPair(s){return s?.location==="cafe"&&s.participants?.length===2&&s.participants.some(p=>p.id==="bai")&&s.participants.some(p=>p.id==="lan")}
function cafeStorySpoken(s,r){
 const lines=cafeStoryLines(r?.id);
 return cafeStoryPair(s)&&lines.length===2&&Number.isSafeInteger(r.toldAt)&&r.toldAt===s.openedAt+30&&r.toldAt%1440>=720&&r.toldAt%1440<1080&&s.dialogue?.length===4&&s.dialogue.every(l=>l.source==="rule"&&["bai","lan"].includes(l.id))&&lines.every((l,i)=>s.dialogue[i+2]?.id===l.id&&s.dialogue[i+2]?.text===l.text&&s.dialogue[i+2]?.at===r.toldAt);
}
function cafeStoryHistory(w){
 if(!cafeStoryOpen(w))return [];
 const out=[],seen=new Set(),days=new Set();
 for(const r of Array.isArray(w.cafeStories)?w.cafeStories:[]){
  if(!r||!CAFE_TALES.some(t=>t.id===r.id)||seen.has(r.id)||!Number.isSafeInteger(r.eventId)||r.eventId<=0||r.eventId>=1000000000||!Number.isSafeInteger(r.openedAt)||r.openedAt<w.cafeStoryOpenedAt||!Number.isSafeInteger(r.toldAt)||r.toldAt!==r.openedAt+30||r.toldAt%1440<720||r.toldAt%1440>=1080||!Number.isSafeInteger(r.at)||r.at<r.toldAt||r.at-r.toldAt>30||r.at>w.minute||days.has(Math.floor(r.toldAt/1440)))continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&!(e.kind==="social"&&e.source==="rule"&&e.location==="cafe"&&e.at===r.at&&e.openedAt===r.openedAt&&e.cafeStory?.id===r.id&&e.cafeStory?.toldAt===r.toldAt&&e.dialogue?.length===4&&cafeStorySpoken({...e,participants:[{id:"bai"},{id:"lan"}]},r)))continue;
  seen.add(r.id);days.add(Math.floor(r.toldAt/1440));out.push({id:r.id,eventId:r.eventId,openedAt:r.openedAt,toldAt:r.toldAt,at:r.at});
 }
 return out.sort((a,b)=>b.eventId-a.eventId).slice(0,3);
}
function cafeStoryView(w){
 const rows=cafeStoryHistory(w),s=w.conversation,r=s?.cafeStory,active=cafeStoryOpen(w)&&s&&s.openedAt>=w.cafeStoryOpenedAt&&cafeStorySpoken(s,r)&&!rows.some(x=>x.id===r.id)?r:null;
 return {opened:cafeStoryOpen(w),rows,active,near:!!w.player&&mapLegalRadiusRoute(w.player,MAP_CONFIG.places.cafe,3)?.length===0};
}
function cafeFeedbackOpen(w){return Number.isSafeInteger(w?.cafeFeedbackOpenedAt)&&w.cafeFeedbackOpenedAt>=0&&w.cafeFeedbackOpenedAt<=w.minute}
function cafeFeedbackHistory(w){
 if(!cafeFeedbackOpen(w))return [];
 const id=x=>Number.isSafeInteger(x)&&x>0&&x<1000000000,seen=new Set(),out=[],chain=cafeChronicleHistory(w);
 for(const r of Array.isArray(w.cafeFeedbacks)?w.cafeFeedbacks:[]){
  if(!r||!id(r.saleId)||!id(r.deliveryId)||r.deliveryId>=r.saleId||!id(r.eventId)||r.eventId<=r.saleId||seen.has(r.saleId)||!Number.isSafeInteger(r.saleAt)||!Number.isSafeInteger(r.openedAt)||!Number.isSafeInteger(r.at)||r.saleAt<0||r.openedAt<Math.max(r.saleAt,w.cafeFeedbackOpenedAt)||r.at<r.openedAt||r.at>w.minute||!w.npcs?.some(n=>n.id===r.buyerId&&n.id!=="mi")||r.placeId!==null&&!Object.hasOwn(MAP_CONFIG.places,r.placeId))continue;
  const c=chain.find(x=>x.arrivalEventId===r.deliveryId),e=w.events?.find(e=>e.id===r.eventId),sale=w.events?.find(e=>e.id===r.saleId);
  if(c&&(c.sale?.eventId!==r.saleId||c.sale.buyerId!==r.buyerId||c.sale.at!==r.saleAt))continue;
  if(sale&&(sale.eventType!=="npcTrade"||sale.placeId!=="cafe"||sale.itemId!=="honeyBread"||sale.sellerId!=="mi"||sale.buyerId!==r.buyerId||sale.at!==r.saleAt||sale.evidenceIds?.[1]!==r.deliveryId))continue;
  if(e&&(e.kind!=="social"||e.source!=="rule"||e.at!==r.at||e.openedAt!==r.openedAt||e.location!==r.placeId||e.cafeFeedback?.saleId!==r.saleId||e.cafeFeedback?.deliveryId!==r.deliveryId||e.cafeFeedback?.buyerId!==r.buyerId||e.dialogue?.[0]?.id!=="lan"||e.dialogue?.[1]?.id!=="mi"))continue;
  seen.add(r.saleId);out.push({saleId:r.saleId,deliveryId:r.deliveryId,buyerId:r.buyerId,saleAt:r.saleAt,eventId:r.eventId,openedAt:r.openedAt,at:r.at,placeId:r.placeId});
 }
 return out.sort((a,b)=>b.saleId-a.saleId).slice(0,4);
}
function cafeFeedbackView(w){
 const rows=cafeFeedbackHistory(w),path=w.player?mapLegalRadiusRoute(w.player,MAP_CONFIG.places.cafe,3):null;
 return {opened:cafeFeedbackOpen(w),rows,path,near:path?.length===0};
}
function cafeChronicleHistory(w){
 const now=w?.minute,validId=id=>Number.isSafeInteger(id)&&id>0&&id<1000000000;
 const validTime=t=>Number.isSafeInteger(t)&&t>=0&&t<=now;
 const safeBuyer=id=>Object.hasOwn(CHRONICLE_RESIDENTS,id)&&id!=="mi"?id:"resident";
 const found=new Map();
 const add=r=>{
  if(!r||!validId(r.loadEventId)||!validId(r.arrivalEventId)||r.arrivalEventId<=r.loadEventId||!validTime(r.loadedAt)||!validTime(r.arrivedAt)||r.arrivedAt<=r.loadedAt)return;
  const old=found.get(r.loadEventId);if(old&&(old.arrivalEventId!==r.arrivalEventId||old.loadedAt!==r.loadedAt||old.arrivedAt!==r.arrivedAt))return;
  const next={loadEventId:r.loadEventId,loadedAt:r.loadedAt,arrivalEventId:r.arrivalEventId,arrivedAt:r.arrivedAt};
  const sale=r.sale;
  if(old?.sale)next.sale=old.sale;
  else if(sale&&validId(sale.eventId)&&sale.eventId>r.arrivalEventId&&validTime(sale.at)&&sale.at>=r.arrivedAt&&sale.price===NPC_BREAD_PRICE&&Number.isSafeInteger(sale.satietyGained)&&sale.satietyGained>=0&&sale.satietyGained<=SATIETY_BREAD_MEAL&&typeof sale.buyerId==="string"&&sale.buyerId.length>0&&sale.buyerId!=="mi"){
   next.sale={eventId:sale.eventId,at:sale.at,buyerId:safeBuyer(sale.buyerId),price:sale.price,satietyGained:sale.satietyGained};
  }
  found.set(r.loadEventId,next);
 };
 for(const r of Array.isArray(w?.cafeChronicle)?w.cafeChronicle:[])add(r);
 // Old saves: reconstruct only exact typed delivery + loading events still
 // present, or a real currently stored delivered parcel.
 const events=(w?.events||[]).filter(e=>validId(e?.id)&&validTime(e.at)),byId=new Map(events.map(e=>[e.id,e]));
 for(const e of events){
  if(e.eventType!=="cafeDelivery"||e.npcId!=="lan"||e.placeId!=="cafe"||e.itemId!=="honeyBread"||e.evidenceIds?.length!==1)continue;
  const load=byId.get(e.evidenceIds[0]);
  if(load?.eventType!=="cafeDispatch"||load.npcId!=="lan"||load.placeId!=="bakery"||load.itemId!=="honeyBread")continue;
  add({loadEventId:load.id,loadedAt:load.at,arrivalEventId:e.id,arrivedAt:e.at});
 }
 const parcel=cafeStockView(w).parcel;
 if(parcel?.phase==="cafe")add(parcel);
 for(const e of events){
  if(e.eventType!=="npcTrade"||e.placeId!=="cafe"||e.itemId!=="honeyBread"||e.sellerId!=="mi"||e.evidenceIds?.length!==2)continue;
  const r=found.get(e.evidenceIds[0]);
  if(!r||e.evidenceIds[1]!==r.arrivalEventId)continue;
  add({...r,sale:{eventId:e.id,at:e.at,buyerId:e.buyerId,price:e.price,satietyGained:e.satietyGained}});
 }
 return [...found.values()].sort((a,b)=>b.arrivedAt-a.arrivedAt||b.arrivalEventId-a.arrivalEventId).slice(0,CAFE_CHRONICLE_LIMIT);
}
