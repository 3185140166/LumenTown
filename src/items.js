// Shared immutable item descriptions. Transactions are exclusively server-side.
const ITEMS=Object.freeze({
 fruitBasket:Object.freeze({name:"晨露果篮",icon:"🧺",description:"果园采收的委托货物，不可购买或赠送。"}),
 honeyBread:Object.freeze({name:"蜜果面包",icon:"🍞",description:"蜜芽的手作点心，可以赠送给附近居民。",price:3,place:"bakery",max:20,gift:3}),
 starberry:Object.freeze({name:"星莓",icon:"🫐",description:"庭院种植的果实，可在晨曦集市出售。",sellPrice:4,max:20}),
 starberryTart:Object.freeze({name:"星莓挞",icon:"🥧",description:"用新鲜星莓和蜜果面包制作的手工甜点，赠送居民可提升好感。",max:20,gift:7,favoriteGift:10,favorites:Object.freeze(["lan","mi","qing"])})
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

// Recipes are immutable metadata; crafting and gifting are authorized by the engine.
const RECIPES=Object.freeze({starberryTart:Object.freeze({name:"星莓挞",place:"bakery",inputs:Object.freeze({starberry:1,honeyBread:1}),output:"starberryTart",quantity:1})});
function recipeStatus(bag,recipe){
 const inventory=bag||{},missing=Object.entries(recipe.inputs).filter(([id,count])=>(inventory[id]||0)<count);
 return {missing,full:(inventory[recipe.output]||0)+recipe.quantity>ITEMS[recipe.output].max};
}
function giftPoints(resident,itemId){
 if(!Object.hasOwn(ITEMS,itemId))return 0;const item=ITEMS[itemId];
 return item.gift?(item.favorites?.includes(resident.id)?item.favoriteGift:item.gift):0;
}
