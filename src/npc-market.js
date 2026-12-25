// NPC-only simulation account and bakery stock. These never alias a player's
// wallet or the legacy player-facing shop/crafting inventory.
const NPC_WAGE=4,NPC_WALLET_MAX=500,NPC_BREAD_CAP=12,NPC_BREAD_BATCH=3,NPC_BREAD_PRICE=3,NPC_BREAD_ENERGY=8,NPC_SELF_RESERVE=1,NPC_COMMUNITY_RESERVE=3,NPC_BERRY_CAP=12,NPC_BERRY_HARVEST=4,NPC_SUPPLY_QTY=2,NPC_SUPPLY_PRICE=2,NPC_SUPPLY_BREAD=2;
function residentMarketView(n){
 const m=n?.residentMarket||{},count=(v,max)=>Number.isSafeInteger(v)?Math.max(0,Math.min(max,v)):0;
 return {coins:count(m.coins,NPC_WALLET_MAX),bread:n?.id==="mi"?count(m.bread,NPC_BREAD_CAP):0,berries:["mi","qing"].includes(n?.id)?count(m.berries,NPC_BERRY_CAP):0,
  lastWageDay:Number.isSafeInteger(m.lastWageDay)?m.lastWageDay:null,lastWage:Number.isSafeInteger(m.lastWage)?count(m.lastWage,NPC_WAGE):0,
  lastPurchaseDay:Number.isSafeInteger(m.lastPurchaseDay)?m.lastPurchaseDay:null,lastTradeEventId:Number.isSafeInteger(m.lastTradeEventId)?m.lastTradeEventId:null,
  lastSupplyDay:Number.isSafeInteger(m.lastSupplyDay)?m.lastSupplyDay:null,lastSupplyEventId:Number.isSafeInteger(m.lastSupplyEventId)?m.lastSupplyEventId:null,
  lastBatchDay:Number.isSafeInteger(m.lastBatchDay)?m.lastBatchDay:null,lastBatchEventId:Number.isSafeInteger(m.lastBatchEventId)?m.lastBatchEventId:null};
}

// The ledger is tracked prospectively. Current stock is always authoritative;
// previous releases' missing economic history is never inferred from balances.
const NPC_LEDGER_LIMIT=7,NPC_LEDGER_RECEIPTS=12;
const NPC_LEDGER_FIELDS=["wages","berriesHarvested","berriesDelivered","berriesUsed","breadBaked","breadEaten","supplyPaid","breadRevenue","supplyCount","saleCount","batchCount","selfMealCount","communityMealCount","cafeDispatchCount","cafeDeliveryCount","cafeReturnCount","cafeSaleCount"];
function npcMarketTotals(w){
 const total={coins:0,berries:0,bread:0};for(const n of w.npcs||[]){const m=residentMarketView(n);total.coins+=m.coins;total.berries+=m.berries;total.bread+=m.bread}const branch=cafeStockView(w);total.bread+=branch.transit+branch.cafe;return total;
}
function npcLedgerView(w){
 const now=npcMarketTotals(w),currentDay=Math.floor(w.minute/1440),ledger=Array.isArray(w.npcLedger)?w.npcLedger:[];
 const days=ledger.filter(d=>d&&Number.isSafeInteger(d.day)&&d.day>=0&&d.day<=currentDay&&Number.isSafeInteger(d.from)&&d.from>=d.day*1440&&d.from<(d.day+1)*1440&&d.start&&d.end&&d.stats&&Array.isArray(d.records)).sort((a,b)=>b.day-a.day).slice(0,NPC_LEDGER_LIMIT).map(d=>{
  const stats=Object.fromEntries(NPC_LEDGER_FIELDS.map(k=>[k,Number.isSafeInteger(d.stats[k])&&d.stats[k]>=0?d.stats[k]:0])),end=d.day===currentDay?now:d.end;
  return {...d,stats,end,partial:d.from>d.day*1440,balanced:end.coins===d.start.coins+stats.wages&&end.berries===d.start.berries+stats.berriesHarvested-stats.berriesUsed&&end.bread===d.start.bread+stats.breadBaked-stats.breadEaten};
 });
 return {now,days,currentDay};
}


// A separate need, not an energy alias. Old records start prospectively with
// a comfortable level, without fabricating meals or changing existing balances.
const SATIETY_INITIAL=90,SATIETY_HUNGRY=45,SATIETY_HOME_MEAL=60,SATIETY_BREAD_MEAL=40;
function residentSatiety(n){return Number.isSafeInteger(n?.satiety)?Math.max(0,Math.min(100,n.satiety)):SATIETY_INITIAL}
function residentHungry(n){return residentSatiety(n)<=SATIETY_HUNGRY}
function residentNeedView(n){
 const satiety=residentSatiety(n),m=n?.lastMeal;
 return {satiety,hungry:satiety<=SATIETY_HUNGRY,lastMeal:m&&Number.isSafeInteger(m.eventId)&&Number.isFinite(m.at)&&["home","bread","travelMeal","bakerySelf","neighborBread","cafeBread"].includes(m.source)?m:null};
}


// A real player-owned meal may address actual hunger, at most once per day
// per resident per world. Player money, resident market stock and wages stay independent.
const TRAVELER_MEALS=Object.freeze({honeyBread:SATIETY_BREAD_MEAL,riverSoup:65});
function travelerMealName(m){return Object.hasOwn(TRAVELER_MEALS,m?.itemId)?ITEMS[m.itemId].name:ITEMS.honeyBread.name}
function shareMealView(w,n,id="honeyBread"){
 const valid=Object.hasOwn(TRAVELER_MEALS,id),satiety=residentSatiety(n),held=valid&&Number.isSafeInteger(w?.player?.inventory?.[id])?Math.max(0,w.player.inventory[id]):0;
 const day=Math.floor((w?.minute||0)/1440),served=n?.lastTravelerMealDay===day;
 const nearby=!!(w?.player&&n&&Math.abs(w.player.x-n.x)+Math.abs(w.player.y-n.y)<=3);
 const stationary=!!n&&!n.destination&&n.action!=="walk";
 return {item:id,satiety,held,served,nearby,stationary,gain:valid?Math.min(100-satiety,TRAVELER_MEALS[id]):0,eligible:valid&&!!n&&satiety<=SATIETY_HUNGRY&&!served&&nearby&&stationary&&held>0};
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

const NPC_CAFE_RESERVE=3;
function cafeStockView(w){
 const p=w?.cafeParcel;
 const valid=p&&["transit","cafe"].includes(p.phase)&&Number.isSafeInteger(p.day)&&p.day>=0&&Number.isSafeInteger(p.loadedAt)&&Math.floor(p.loadedAt/1440)===p.day&&Number.isSafeInteger(p.loadEventId)&&p.loadEventId>0&&(p.phase==="transit"||Number.isSafeInteger(p.arrivalEventId)&&p.arrivalEventId>p.loadEventId);
 return {transit:valid&&p.phase==="transit"?1:0,cafe:valid&&p.phase==="cafe"?1:0,parcel:valid?p:null};
}
