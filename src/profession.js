// Resident professional activities are shared world facts, not player rewards.
// Arrival alone never counts as a whole work interval.
const PROFESSIONS=Object.freeze({
 bai:{place:"library",action:"read",label:"研读故事集",icon:"📚"},
 cheng:{place:"cafe",action:"work",label:"整理学术笔记",icon:"📝"},
 lan:{place:"bakery",action:"work",label:"研究面包房食谱",icon:"🍲"},
 mi:{place:"bakery",action:"work",label:"面包房烘焙",icon:"🍞"},
 shi:{place:"workshop",action:"work",label:"工坊修理",icon:"🔧"},
 qing:{place:"orchard",action:"work",label:"照料果园",icon:"🌱"},
 xi:{place:"harbor",action:"work",label:"码头巡查",icon:"⚓"},
 ye:{place:"observatory",action:"work",label:"整理观星记录",icon:"🔭"},
 hui:{place:"atelier",action:"work",label:"画室创作",icon:"🎨"},
 post:{place:"postoffice",action:"work",label:"整理邮路与信件",icon:"✉️"},
 custom:{place:"market",action:"work",label:"集市日常工作",icon:"🧺"}
});
const PROFESSION_MINUTES=60;
function professionSpec(n){return Object.hasOwn(PROFESSIONS,n?.id)?PROFESSIONS[n.id]:PROFESSIONS.custom}
function professionView(w,n){
 const day=Math.floor(w.minute/1440),spec=professionSpec(n),record=n?.professionDay;
 const valid=record?.day===day&&[0,30,60].includes(record.minutes),complete=!!(valid&&record.minutes===60&&Number.isSafeInteger(record.eventId)&&record.eventId>0&&Number.isSafeInteger(record.completedAt));
 return {...spec,day,minutes:complete?60:valid?Math.min(record.minutes,30):0,complete,eventId:complete?record.eventId:null,completedAt:complete?record.completedAt:null};
}
function professionAt(n,spec){
 const p=MAP_CONFIG.places[spec.place];
 return !n.destination&&n.location===spec.place&&n.action===spec.action&&n.x===p.x&&n.y===p.y;
}

// Three-day intentions are resident-owned, with progress grounded in distinct
// actual game days rather than a model's declared success.
const ASPIRATION_DAYS=3,ASPIRATION_TARGET=2;
const ASPIRATION_TYPES=Object.freeze({
 craft:{icon:"📚",title:"精进职业",description:"在计划期间实际完成两天的职业活动。"},
 social:{icon:"💬",title:"联络邻里",description:"在不同两天真正完成双向居民会话。"},
 wellness:{icon:"🍵",title:"照顾自己",description:"在不同两天实际完成用餐。"}
});
function aspirationRecord(g){
 if(!g||!Object.hasOwn(ASPIRATION_TYPES,g.kind)||!Number.isSafeInteger(g.startedAt)||g.startedAt<0||!Number.isSafeInteger(g.untilDay)||g.untilDay!==Math.floor(g.startedAt/1440)+ASPIRATION_DAYS)return null;
 const seen=new Set(),progress=[];
 for(const r of Array.isArray(g.progress)?g.progress:[]){
  const day=Math.floor(r?.at/1440);
  if(!Number.isSafeInteger(r?.eventId)||r.eventId<1||!Number.isSafeInteger(r.at)||r.at<g.startedAt||day>=g.untilDay||seen.has(day)||typeof r.label!=="string")continue;
  seen.add(day);progress.push({eventId:r.eventId,at:r.at,label:r.label});if(progress.length>=ASPIRATION_TARGET)break;
 }
 const complete=progress.length===ASPIRATION_TARGET&&Number.isSafeInteger(g.completedEventId)&&g.completedEventId>0&&Number.isSafeInteger(g.completedAt)&&g.completedAt>=progress.at(-1).at;
 if(progress.length===ASPIRATION_TARGET&&!complete)progress.pop();
 return {kind:g.kind,startedAt:g.startedAt,untilDay:g.untilDay,progress,complete,...(complete?{completedEventId:g.completedEventId,completedAt:g.completedAt}:{})};
}
function residentAspiration(w,n){
 const g=aspirationRecord(n?.aspiration);
 if(!g)return null;
 return {...g,...ASPIRATION_TYPES[g.kind],title:g.kind==="craft"?professionSpec(n).label+" · 精进":ASPIRATION_TYPES[g.kind].title,target:ASPIRATION_TARGET,remaining:Math.max(0,g.untilDay*1440-w.minute),expired:w.minute>=g.untilDay*1440,
  history:(Array.isArray(n.aspirationHistory)?n.aspirationHistory:[]).flatMap(r=>{const a=aspirationRecord(r);return a?[{...a,title:ASPIRATION_TYPES[a.kind].title}]:[]}).slice(0,3)};
}
function aspirationPriority(w,n,kind){
 const g=residentAspiration(w,n);
 return g?.kind===kind&&!g.complete&&!g.expired?1:0;
}
