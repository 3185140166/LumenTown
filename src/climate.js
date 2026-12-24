// The calendar is derived from the authoritative saved town clock, not wall time.
// A season contains seven game days. Weather stays stable until game midnight.
const SEASON_DAYS=7;
const CLIMATES=Object.freeze([
 Object.freeze({id:"spring",name:"春季",icon:"🌷",days:Object.freeze(["clear","rain","cloud","clear","rain","clear","cloud"])}),
 Object.freeze({id:"summer",name:"夏季",icon:"🌿",days:Object.freeze(["clear","cloud","rain","clear","clear","rain","clear"])}),
 Object.freeze({id:"autumn",name:"秋季",icon:"🍂",days:Object.freeze(["cloud","clear","rain","clear","cloud","clear","rain"])}),
 Object.freeze({id:"winter",name:"冬季",icon:"❄",days:Object.freeze(["snow","cloud","clear","snow","snow","clear","cloud"])})
]);
const WEATHER=Object.freeze({clear:Object.freeze({name:"晴天",icon:"☀"}),cloud:Object.freeze({name:"多云",icon:"☁"}),rain:Object.freeze({name:"雨天",icon:"🌧"}),snow:Object.freeze({name:"雪天",icon:"❄"})});
function climateAt(minute){
 const safe=Number.isSafeInteger(minute)&&minute>=0?minute:0,day=Math.floor(safe/1440),dayInSeason=day%SEASON_DAYS;
 const season=CLIMATES[Math.floor(day/SEASON_DAYS)%CLIMATES.length],year=Math.floor(day/(SEASON_DAYS*CLIMATES.length))+1;
 const weather=season.days[dayInSeason],hour=safe%1440/60;
 return {day,year,season:season.id,seasonName:season.name,seasonIcon:season.icon,seasonDay:dayInSeason+1,seasonDays:SEASON_DAYS,weather,weatherName:WEATHER[weather].name,weatherIcon:WEATHER[weather].icon,night:hour<6||hour>=19};
}
function climateForecast(minute){
 const c=climateAt(minute);
 return Array.from({length:3},(_,i)=>climateAt((c.day+i)*1440+720));
}
function climateContext(minute){
 const c=climateAt(minute),t=climateForecast(minute)[1];
 return {season:c.seasonName,seasonDay:c.seasonDay,weather:c.weatherName,daylight:c.night?"夜晚":"白天",tomorrow:t.weatherName};
}
