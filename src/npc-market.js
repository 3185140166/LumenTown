// NPC-only simulation account and bakery stock. These never alias a player's
// wallet or the legacy player-facing shop/crafting inventory.
const NPC_WAGE=4,NPC_WALLET_MAX=500,NPC_BREAD_CAP=12,NPC_BREAD_BATCH=3,NPC_BREAD_PRICE=3,NPC_BREAD_ENERGY=8,NPC_BERRY_CAP=12,NPC_BERRY_HARVEST=4,NPC_SUPPLY_QTY=2,NPC_SUPPLY_PRICE=2,NPC_SUPPLY_BREAD=2;
function residentMarketView(n){
 const m=n?.residentMarket||{},count=(v,max)=>Number.isSafeInteger(v)?Math.max(0,Math.min(max,v)):0;
 return {coins:count(m.coins,NPC_WALLET_MAX),bread:n?.id==="mi"?count(m.bread,NPC_BREAD_CAP):0,berries:["mi","qing"].includes(n?.id)?count(m.berries,NPC_BERRY_CAP):0,
  lastWageDay:Number.isSafeInteger(m.lastWageDay)?m.lastWageDay:null,lastWage:Number.isSafeInteger(m.lastWage)?count(m.lastWage,NPC_WAGE):0,
  lastPurchaseDay:Number.isSafeInteger(m.lastPurchaseDay)?m.lastPurchaseDay:null,lastTradeEventId:Number.isSafeInteger(m.lastTradeEventId)?m.lastTradeEventId:null,
  lastSupplyDay:Number.isSafeInteger(m.lastSupplyDay)?m.lastSupplyDay:null,lastSupplyEventId:Number.isSafeInteger(m.lastSupplyEventId)?m.lastSupplyEventId:null,
  lastBatchDay:Number.isSafeInteger(m.lastBatchDay)?m.lastBatchDay:null,lastBatchEventId:Number.isSafeInteger(m.lastBatchEventId)?m.lastBatchEventId:null};
}
