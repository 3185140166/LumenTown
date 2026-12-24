// Shared immutable item descriptions. Transactions are exclusively server-side.
const ITEMS=Object.freeze({
 fruitBasket:Object.freeze({name:"晨露果篮",icon:"🧺",description:"果园采收的委托货物，不可购买或赠送。"}),
 honeyBread:Object.freeze({name:"蜜果面包",icon:"🍞",description:"蜜芽的手作点心，可以赠送给附近居民。",price:3,place:"bakery",max:20})
});
const FRUIT_ERRAND=Object.freeze({title:"面包房的晨露果篮",reward:8});
