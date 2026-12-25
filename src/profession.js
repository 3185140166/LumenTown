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
