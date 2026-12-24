// Shared immutable item descriptions. Transactions are exclusively server-side.
const ITEMS=Object.freeze({
 fruitBasket:Object.freeze({name:"晨露果篮",icon:"🧺",description:"果园采收的委托货物，不可购买或赠送。"}),
 honeyBread:Object.freeze({name:"蜜果面包",icon:"🍞",description:"蜜芽的手作点心，可以赠送给附近居民。",price:3,place:"bakery",max:20}),
 starberry:Object.freeze({name:"星莓",icon:"🫐",description:"庭院种植的果实，可在晨曦集市出售。",sellPrice:4,max:20})
});
const FRUIT_ERRAND=Object.freeze({title:"面包房的晨露果篮",reward:8});

// One personal orchard plot per saved character. Growth uses the world clock.
const FARM=Object.freeze({x:34,y:18,seedCost:4,growMinutes:90,yield:2,market:"market"});
function cropView(w){
 const planted=w?.player?.crop;
 if(!planted||planted.kind!=="starberry"||!Number.isSafeInteger(planted.readyAt)||!Number.isSafeInteger(planted.plantedAt))return {stage:"empty",remaining:0,progress:0};
 const remaining=Math.max(0,planted.readyAt-w.minute);
 return {stage:remaining?"growing":"ready",remaining,progress:Math.max(0,Math.min(100,Math.round((w.minute-planted.plantedAt)/FARM.growMinutes*100))),readyAt:planted.readyAt};
}
