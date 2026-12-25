// Read-only public-life journal snapshots. Never copy player messages, gifts,
// private task records, or an unexecuted model suggestion into a resident diary.
const DIARY_LIMIT=7;
const DIARY_KINDS=Object.freeze({profession:"职业活动",chat:"居民交流",npcTrade:"居民交易",recovery:"休整",arrival:"小镇行程"});
function diaryHistory(n){
 const valid=(Array.isArray(n?.diaries)?n.diaries:[]).filter(d=>d&&Number.isSafeInteger(d.day)&&d.day>=0&&Number.isSafeInteger(d.archivedAt)&&Array.isArray(d.facts)&&d.facts.length>0&&d.facts.length<=3&&d.facts.every(f=>f&&Object.hasOwn(DIARY_KINDS,f.kind)&&Number.isSafeInteger(f.eventId)&&f.eventId>0&&Number.isSafeInteger(f.at)&&Math.floor(f.at/1440)===d.day&&typeof f.text==="string"&&f.text.length<=120));
 const byDay=new Map(valid.map(d=>[d.day,d]));return [...byDay.values()].sort((a,b)=>b.day-a.day).slice(0,DIARY_LIMIT);
}
