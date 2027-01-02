// Read-only social projection. Only actual resident IDs can form graph edges.
// Scores are directed; they may differ in legacy saves. Never infer counts from points.
function relationScore(v){return Number.isFinite(v)?Math.max(-100,Math.min(100,v)):0}
function exactPairSession(sessionId,key){return typeof sessionId==="string"&&/^social-\d+-/.test(sessionId)&&sessionId.replace(/^social-\d+-/,"")===key}
function relationshipView(w){
 const residents=(w?.npcs||[]).filter(n=>typeof n.id==="string"&&n.id!=="player"),nodes=residents.map(n=>({id:n.id,name:n.name,role:n.role}));
 const ids=new Set(nodes.map(n=>n.id)),events=(w?.events||[]).filter(e=>e.kind==="social"&&typeof e.sessionId==="string"&&Number.isSafeInteger(e.id)&&e.id<1000000000&&Array.isArray(e.dialogue));
 const latest=new Map();
 for(const e of events){
  const lines=e.dialogue.filter(l=>ids.has(l.id)&&typeof l.text==="string"&&l.text.trim()),speakers=[...new Set(lines.map(l=>l.id))].sort();
  if(speakers.length!==2||lines.length!==e.dialogue.length)continue;
  const key=speakers.join("|");if(!exactPairSession(e.sessionId,key))continue;const old=latest.get(key);
  if(!old||e.at>old.at||e.at===old.at&&e.id>old.id)latest.set(key,e);
 }
 const edges=[];
 for(let i=0;i<residents.length;i++)for(let j=i+1;j<residents.length;j++){
  const a=residents[i],b=residents[j],ab=relationScore(a.relationships?.[b.id]),ba=relationScore(b.relationships?.[a.id]);
  if(!ab&&!ba)continue;
  const key=[a.id,b.id].sort().join("|"),event=latest.get(key);
  let evidence=null;
  if(event)evidence={kind:"session",eventId:event.id,at:event.at,topic:event.topicLabel||"居民会话",place:event.locationLabel||"小镇",source:event.source||"rule",closeReason:event.closeReason||"",dialogue:event.dialogue.map(l=>({id:l.id,name:l.name,text:l.text,source:l.source}))};
  else{
   // Both residents must still hold the exact same server-authored session snapshot.
   // A snapshot does not prove both spoke, so it is explicitly not a score-change record.
   const matches=(a.memory||[]).filter(m=>m.type==="chat"&&Number.isSafeInteger(m.eventId)&&m.eventId<1000000000&&exactPairSession(m.sessionId,key)&&m.sourceSnapshot?.eventId===m.eventId)
    .filter(m=>(b.memory||[]).some(x=>x.type==="chat"&&x.sessionId===m.sessionId&&x.eventId===m.eventId&&x.sourceSnapshot?.eventId===m.eventId&&x.sourceSnapshot.text===m.sourceSnapshot.text));
   matches.sort((x,y)=>y.at-x.at||y.eventId-x.eventId);
   const m=matches[0];if(m)evidence={kind:"snapshot",eventId:m.eventId,at:m.at,text:m.sourceSnapshot.text};
  }
  edges.push({key,a:a.id,b:b.id,ab,ba,evidence});
 }
 edges.sort((x,y)=>Math.max(Math.abs(y.ab),Math.abs(y.ba))-Math.max(Math.abs(x.ab),Math.abs(x.ba))||x.key.localeCompare(y.key));
 return {nodes,edges,possible:nodes.length*(nodes.length-1)/2};
}
// A bounded record of completed NPC-to-NPC exchanges, separate from
// agent memory retrieval and from the player's private dialogue.
const SOCIAL_ARCHIVE_DAYS=7,SOCIAL_ARCHIVE_PAIR_CAP=6,SOCIAL_ARCHIVE_CAP=96;
function socialArchiveRow(w,r){
 if(!r||!Number.isSafeInteger(r.eventId)||r.eventId<=0||r.eventId>=1000000000||!Number.isSafeInteger(r.at)||r.at<0||r.at>w.minute||w.minute-r.at>SOCIAL_ARCHIVE_DAYS*1440||!Number.isSafeInteger(r.openedAt)||r.openedAt<0||r.openedAt>r.at||r.at-r.openedAt>120||!Array.isArray(r.dialogue)||r.dialogue.length<2||r.dialogue.length>4)return null;
 const ids=new Set((w.npcs||[]).map(n=>n.id));
 if(!r.dialogue.every(l=>ids.has(l.id)&&l.id!=="player"&&typeof l.name==="string"&&l.name.length<=40&&typeof l.text==="string"&&l.text.trim()&&l.text.length<=60&&["rule","ai"].includes(l.source)&&Number.isSafeInteger(l.at)&&l.at>=r.openedAt&&l.at<=r.at))return null;
 const pair=[...new Set(r.dialogue.map(l=>l.id))].sort(),key=pair.join("|");
 if(pair.length!==2||!exactPairSession(r.sessionId,key)||r.key!==key)return null;
 const origins=new Set(r.dialogue.map(l=>l.source)),source=origins.size===2?"mixed":origins.has("ai")?"ai":"rule";
 if(r.source!==source||typeof r.topic!=="string"||!r.topic.trim()||r.topic.length>180||typeof r.place!=="string"||!r.place.trim()||r.place.length>80||typeof r.closeReason!=="string"||r.closeReason.length>80)return null;
 const delta=r.scores,validScore=(before,after)=>Number.isFinite(before)&&Number.isFinite(after)&&before>=-100&&before<=100&&after>=-100&&after<=100&&after===Math.min(100,before+2);
 const scores=delta&&validScore(delta.aBefore,delta.aAfter)&&validScore(delta.bBefore,delta.bAfter)?{aBefore:delta.aBefore,aAfter:delta.aAfter,bBefore:delta.bBefore,bAfter:delta.bAfter}:null;
 return {key,sessionId:r.sessionId,eventId:r.eventId,openedAt:r.openedAt,at:r.at,place:r.place,topic:r.topic,source,closeReason:r.closeReason,dialogue:r.dialogue.map(l=>({id:l.id,name:l.name,text:l.text,source:l.source,at:l.at})),scores};
}
function socialArchiveFromEvent(w,e,scores=null){
 if(e?.kind!=="social"||!Array.isArray(e.dialogue))return null;
 return socialArchiveRow(w,{key:[...new Set(e.dialogue.map(l=>l.id))].sort().join("|"),sessionId:e.sessionId,eventId:e.id,openedAt:e.openedAt,at:e.at,place:e.locationLabel,topic:e.topicLabel,source:e.source,closeReason:e.closeReason??"",dialogue:e.dialogue,scores});
}
function socialArchiveMatches(a,b){
 return !!a&&!!b&&a.key===b.key&&a.sessionId===b.sessionId&&a.eventId===b.eventId&&a.at===b.at&&a.openedAt===b.openedAt&&a.place===b.place&&a.topic===b.topic&&a.source===b.source&&a.closeReason===b.closeReason&&JSON.stringify(a.dialogue)===JSON.stringify(b.dialogue);
}
function boundedSocialArchive(rows){
 const out=[],ids=new Set(),sessions=new Set(),counts=new Map();
 for(const r of rows.filter(Boolean).sort((a,b)=>b.at-a.at||b.eventId-a.eventId)){
  if(ids.has(r.eventId)||sessions.has(r.sessionId)||(counts.get(r.key)||0)>=SOCIAL_ARCHIVE_PAIR_CAP)continue;
  out.push(r);ids.add(r.eventId);sessions.add(r.sessionId);counts.set(r.key,(counts.get(r.key)||0)+1);
  if(out.length>=SOCIAL_ARCHIVE_CAP)break;
 }
 return out;
}
function residentSocialArchive(w){
 const recent=new Map((w.events||[]).filter(e=>Number.isSafeInteger(e.id)&&e.id<1000000000).map(e=>[e.id,e]));
 const stored=(Array.isArray(w.residentSocialArchive)?w.residentSocialArchive:[]).slice(0,SOCIAL_ARCHIVE_CAP).map(r=>{
  const a=socialArchiveRow(w,r),e=a&&recent.get(a.eventId);return a&&(!e||socialArchiveMatches(a,socialArchiveFromEvent(w,e)))?a:null;
 });
 return boundedSocialArchive(stored);
}
function recordResidentSocialArchive(w,e,before){
 const a=socialArchiveFromEvent(w,e);if(!a||!before)return;
 const [id1,id2]=a.key.split("|"),x=w.npcs.find(n=>n.id===id1),y=w.npcs.find(n=>n.id===id2);
 if(!x||!y||!before.has(id1)||!before.has(id2))return;
 const scores={aBefore:before.get(id1),aAfter:relationScore(x.relationships?.[id2]),bBefore:before.get(id2),bAfter:relationScore(y.relationships?.[id1])},r=socialArchiveFromEvent(w,e,scores);
 if(!r?.scores)return;
 w.residentSocialArchive=boundedSocialArchive([r,...residentSocialArchive(w)]);
}
function residentSocialArchiveView(w){
 const recent=(w.events||[]).map(e=>socialArchiveFromEvent(w,e)).filter(Boolean),records=boundedSocialArchive([...residentSocialArchive(w),...recent]);
 const recentIds=new Set(recent.map(r=>r.eventId));
 return records.map(r=>({...r,retainedEvent:recentIds.has(r.eventId)}));
}
function relationshipConversationArchive(w,key){return residentSocialArchiveView(w).filter(r=>r.key===key)}
function ownAffinityView(w){return (w?.npcs||[]).map(n=>({id:n.id,name:n.name,score:relationScore(n.relationships?.player)})).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))}


// Independent social satisfaction, not relationship strength or mood.
// Legacy residents receive a prospective default; no invented past chats.
const SOCIAL_NEED_INITIAL=90,SOCIAL_NEED_LOW=35;
// Game-only mood is a slow readout of real needs after an authoritative
// half-hour. It neither invents experiences nor changes rule-plan selection.
const MOOD_SAMPLE_LIMIT=8;
// Last three completed game days, plus the current partial day. Each
// observation is a real 30-minute settlement, not an inferred duration.
const NEED_DAY_HISTORY_LIMIT=4;
function residentNeedDayHistory(w,n){
 const day=Math.floor(w.minute/1440),int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max,seen=new Set(),keys=["energyLow","satietyLow","socialLow"];
 return (Array.isArray(n?.needDayHistory)?n.needDayHistory:[]).filter(r=>r&&int(r.day,Math.max(0,day-3),day)&&int(r.samples,1,48)&&int(r.firstAt,r.day*1440+30,(r.day+1)*1440)&&r.firstAt%30===0&&r.lastAt===r.firstAt+30*(r.samples-1)&&r.lastAt<=Math.min(w.minute,(r.day+1)*1440)&&keys.every(k=>int(r[k],0,r.samples))).sort((a,b)=>b.day-a.day).filter(r=>{if(seen.has(r.day))return false;seen.add(r.day);return true}).slice(0,NEED_DAY_HISTORY_LIMIT);
}
function recordResidentNeedDay(w,n,previousMinute,needs){
 if(!Number.isSafeInteger(previousMinute)||previousMinute<0||previousMinute%30!==0||w.minute!==previousMinute+30)return;
 const day=Math.floor(previousMinute/1440),history=residentNeedDayHistory(w,n),old=history.find(r=>r.day===day);
 if(old&&old.lastAt>=w.minute)return;
 const r=old&&old.lastAt===previousMinute?{...old}:{day,firstAt:w.minute,lastAt:w.minute,samples:0,energyLow:0,satietyLow:0,socialLow:0};
 if(r.samples>=48)return;
 r.lastAt=w.minute;r.samples++;r.energyLow+=Number(needs.energy<=35);r.satietyLow+=Number(needs.satiety<=45);r.socialLow+=Number(needs.social<=35);
 n.needDayHistory=[r,...history.filter(q=>q.day!==day)].slice(0,NEED_DAY_HISTORY_LIMIT);
}
function residentNeedReflection(w,n){
 const day=Math.floor(w.minute/1440),rows=residentNeedDayHistory(w,n).filter(r=>r.day<day),sum=k=>rows.reduce((total,r)=>total+r[k],0),samples=sum("samples"),completeDays=rows.filter(r=>r.samples===48).length;
 const factors=[{label:"体力偏低",count:sum("energyLow")},{label:"饱腹偏低",count:sum("satietyLow")},{label:"社交满足偏低",count:sum("socialLow")}],most=samples?Math.max(...factors.map(f=>f.count)):0;
 return {rows,samples,completeDays,factors,priority:most?factors.filter(f=>f.count===most).map(f=>f.label):[]};
}
function residentNeedReflectionIntent(q){return /^(?:请问)?(?:你)?(?:最近|近|过去)(?:三|3)(?:个)?(?:游戏)?天(?:生活怎么样|过得怎么样|需求回顾|需求怎么样|生活回顾)[？?。！!]*$/u.test(q)}
function residentNeedReflectionReply(w,n){
 const r=residentNeedReflection(w,n);
 if(!r.samples)return {reply:"最近三个已结束的游戏日还没有我的实际需求观察记录。旧日不会凭空补记，下一次生活推进才开始记录。"};
 const parts=r.factors.map(f=>f.label+" "+f.count+"/"+r.samples+" 次");
 return {reply:"最近三个已结束的游戏日，我有 "+r.samples+" 次实际需求观察，覆盖 "+r.rows.length+" 天（"+r.completeDays+" 天完整记录）。"+parts.join("，")+"。"+(r.priority.length?"在这些记录中最常出现的是"+r.priority.join("和")+"，接下来值得多留意。":"这些记录中的需求都较平稳。")+"每次是实际生活节拍的采样，并不代表连续时长；没有记录的时间不作推断。"};
}

function moodMeter(v,fallback=75){return Number.isSafeInteger(v)?Math.max(0,Math.min(100,v)):fallback}
function residentMoodNeeds(n){return {energy:moodMeter(n?.energy,85),satiety:residentSatiety(n),social:residentSocialLevel(n)}}
function residentMoodTarget({energy,satiety,social}){
 return Math.max(10,Math.min(100,Math.round(26+.25*energy+.27*satiety+.22*social)-(energy<=25?8:0)-(satiety<=20?10:0)-(social<=15?5:0)));
}
function residentMoodNext(before,target){return before+Math.max(-6,Math.min(8,target-before))}
function residentMoodHistory(w,n){
 const good=v=>Number.isSafeInteger(v)&&v>=0&&v<=100,seen=new Set();
 return (Array.isArray(n?.moodHistory)?n.moodHistory:[]).filter(r=>r&&Number.isSafeInteger(r.at)&&r.at>=0&&r.at<=w.minute&&[r.before,r.after,r.target,r.energy,r.satiety,r.social].every(good)&&r.target===residentMoodTarget(r)&&r.after===residentMoodNext(r.before,r.target)).sort((a,b)=>b.at-a.at).filter(r=>{if(seen.has(r.at))return false;seen.add(r.at);return true}).slice(0,MOOD_SAMPLE_LIMIT);
}
function residentMoodView(w,n){
 const mood=moodMeter(n?.mood),needs=residentMoodNeeds(n),target=residentMoodTarget(needs),history=residentMoodHistory(w,n),last=history[0]||null,factors=[];
 if(needs.energy<=35)factors.push("体力偏低");if(needs.satiety<=45)factors.push("饱腹偏低");if(needs.social<=35)factors.push("社交满足偏低");
 return {mood,target,needs,history,last,factors,label:mood>=80?"愉快":mood>=55?"平稳":mood>=35?"有些低落":"需要关照"};
}
function residentMoodTick(w,previousMinute){
 if(!Number.isSafeInteger(previousMinute)||w.minute!==previousMinute+30)return;
 for(const n of w.npcs||[]){
  const history=residentMoodHistory(w,n);if(history[0]?.at===w.minute)continue;
  const before=moodMeter(n.mood),needs=residentMoodNeeds(n),target=residentMoodTarget(needs),after=residentMoodNext(before,target);
  n.mood=after;n.moodHistory=[{at:w.minute,before,after,target,...needs},...history].slice(0,MOOD_SAMPLE_LIMIT);recordResidentNeedDay(w,n,previousMinute,needs);
 }
}
function residentSocialLevel(n){return Number.isSafeInteger(n?.socialLevel)?Math.max(0,Math.min(100,n.socialLevel)):SOCIAL_NEED_INITIAL}
function residentSocialNeed(n){return residentSocialLevel(n)<=SOCIAL_NEED_LOW}
function residentSocialView(n){
 const level=residentSocialLevel(n),m=n?.lastSocial;
 return {level,needsCompany:level<=SOCIAL_NEED_LOW,lastSocial:m&&Number.isSafeInteger(m.eventId)&&Number.isFinite(m.at)&&typeof m.otherId==="string"?m:null};
}
function residentSocialDecay(n){return n.action==="rest"?1:["lan","mi","post","hui"].includes(n.id)?2:1}

// Asynchronous harbor correspondence: a single real note, a distinct
// later read/reply, then the original writer's actual return read. No
// automatic relationship score, travel, player inventory or model call.
const HARBOR_NOTE_GAIN=8;
const HARBOR_NOTE_TEXT="今天已经完成码头的工作，趁间隙给你留个问候。愿你今天有个安静的午间。";
const HARBOR_NOTE_REPLY="我在码头散步时读到了你的留言。谢谢你的问候，也祝你下午顺利！";
const HARBOR_NOTE_CONFIRM_LINES=Object.freeze({xi:"夜铃，我已经读到了你在码头留下的回信，谢谢你！",ye:"汐舟，谢谢你亲口告诉我。知道你读到了，我也很开心！"});
// Each resident only knows the part of the note chain they personally performed.
function harborNoteConfirmMemory(n,r,stage){
 const id=stage==="read"?r.readId:r.replyId,at=stage==="read"?r.readAt:r.repliedAt,ids=stage==="read"?[r.id,r.replyId]:[r.id];
 return n?.memory?.find(m=>m.eventId===id&&m.at===at&&m.type==="harborNote"&&m.noteStage===stage&&m.actorId===n.id&&m.sourceSnapshot?.eventId===id&&m.sourceSnapshot.at===at&&m.evidenceIds?.join("|")===ids.join("|")&&memoryTier(m)==="harborNote");
}
function harborNoteConfirmCandidate(w,a,b){
 if(pairKey(a.id,b.id)!==pairKey("xi","ye"))return null;
 const rows=harborNoteHistory(w),r=rows.find(q=>q.readId);
 if(!r||r.ackId||r.readAt>=w.minute||w.minute-r.readAt>7*1440)return null;
 const xi=a.id==="xi"?a:b,ye=xi===a?b:a,read=harborNoteConfirmMemory(xi,r,"read"),reply=harborNoteConfirmMemory(ye,r,"replied");
 return read&&reply?{row:r,rows,snapshots:[reply.sourceSnapshot,read.sourceSnapshot]}:null;
}
function harborNoteConfirmed(w,r){
 if(!r.readId||!Number.isSafeInteger(r.ackId)||r.ackId<=r.readId||r.ackId>=1000000000||r.ackId>w.seq||!Number.isSafeInteger(r.ackAt)||r.ackAt<=r.readAt||r.ackAt>w.minute||r.ackAt-r.readAt>7*1440)return false;
 const e=w.events?.find(e=>e.id===r.ackId),ids=[r.replyId,r.readId],participants=["xi","ye"];
 if(e)return e.eventType==="neighborGreeting"&&e.at===r.ackAt&&e.source==="rule"&&e.participants?.slice().sort().join("|")===participants.slice().sort().join("|")&&e.harborNoteFollowup?.noteId===r.id&&e.evidenceIds?.join("|")===ids.join("|")&&e.dialogue?.length===2&&participants.every(id=>e.dialogue.some(l=>l.id===id&&l.at===e.at&&l.source==="rule"&&l.text===HARBOR_NOTE_CONFIRM_LINES[id]));
 // After log rotation the two independently retained greeting receipts
 // still have to identify the same, chronological confirmation.
 return participants.every(id=>w.npcs?.find(n=>n.id===id)?.memory?.some(m=>m.eventId===r.ackId&&m.at===r.ackAt&&greetingProof(m,id)&&m.harborNoteFollowup?.noteId===r.id&&m.harborNoteFollowup?.replyId===r.replyId&&m.harborNoteFollowup?.readId===r.readId));
}

function harborNotesOpen(w){return Number.isSafeInteger(w?.harborNotesOpenedAt)&&w.harborNotesOpenedAt>=0&&w.harborNotesOpenedAt<=w.minute}
function harborNoteHistory(w){
 if(!harborNotesOpen(w))return [];
 const validId=x=>Number.isSafeInteger(x)&&x>0&&x<1000000000&&x<=w.seq,validTime=x=>Number.isSafeInteger(x)&&x>=w.harborNotesOpenedAt&&x<=w.minute,days=new Set(),out=[];
 for(const r of Array.isArray(w.harborNotes)?w.harborNotes:[]){
  if(!r||!validTime(r.at)||r.day!==Math.floor(r.at/1440)||r.at%1440<570||r.at%1440>690||days.has(r.day)||!validId(r.id)||!validId(r.workId)||r.workId>=r.id||!Number.isSafeInteger(r.workAt)||r.workAt>r.at||Math.floor(r.workAt/1440)!==r.day)continue;
  const written=w.events?.find(e=>e.id===r.id),work=w.events?.find(e=>e.id===r.workId);if(written&&(written.eventType!=="harborNoteWritten"||written.at!==r.at||written.npcId!=="xi"||written.recipientId!=="ye"||written.placeId!=="harbor"||written.evidenceIds?.[0]!==r.workId)||work&&(work.eventType!=="professionComplete"||work.npcId!=="xi"||work.placeId!=="harbor"||work.at!==r.workAt))continue;
  const row={id:r.id,day:r.day,at:r.at,workId:r.workId,workAt:r.workAt};
  if(r.replyId!==undefined){if(!validId(r.replyId)||r.replyId<=r.id||!validTime(r.repliedAt)||r.repliedAt<=r.at||Math.floor(r.repliedAt/1440)!==r.day||r.repliedAt%1440>840||!Number.isSafeInteger(r.yeBefore)||r.yeBefore<0||r.yeBefore>100||r.yeAfter!==Math.min(100,r.yeBefore+HARBOR_NOTE_GAIN))continue;
   const reply=w.events?.find(e=>e.id===r.replyId);if(reply&&(reply.eventType!=="harborNoteReplied"||reply.npcId!=="ye"||reply.recipientId!=="xi"||reply.placeId!=="harbor"||reply.at!==r.repliedAt||reply.evidenceIds?.[0]!==r.id))continue;Object.assign(row,{replyId:r.replyId,repliedAt:r.repliedAt,yeBefore:r.yeBefore,yeAfter:r.yeAfter});}
  if(r.readId!==undefined){if(!row.replyId||!validId(r.readId)||r.readId<=r.replyId||!validTime(r.readAt)||r.readAt<=r.repliedAt||!((Math.floor(r.readAt/1440)===r.day&&r.readAt%1440>=900&&r.readAt%1440<=1260)||(Math.floor(r.readAt/1440)===r.day+1&&r.readAt%1440>=480&&r.readAt%1440<=690))||!Number.isSafeInteger(r.xiBefore)||r.xiBefore<0||r.xiBefore>100||r.xiAfter!==Math.min(100,r.xiBefore+HARBOR_NOTE_GAIN))continue;
   const read=w.events?.find(e=>e.id===r.readId);if(read&&(read.eventType!=="harborNoteRead"||read.npcId!=="xi"||read.placeId!=="harbor"||read.at!==r.readAt||read.evidenceIds?.join("|")!==[r.id,r.replyId].join("|")))continue;Object.assign(row,{readId:r.readId,readAt:r.readAt,xiBefore:r.xiBefore,xiAfter:r.xiAfter});}
  if(harborNoteConfirmed(w,{...row,ackId:r.ackId,ackAt:r.ackAt}))Object.assign(row,{ackId:r.ackId,ackAt:r.ackAt});
  days.add(row.day);out.push(row);
 }
 return out.sort((a,b)=>b.at-a.at).slice(0,7);
}
function harborNoteStage(w,r){
 if(!r)return {label:"等待留言",short:"等待留言",active:false};const day=Math.floor(w.minute/1440),time=w.minute%1440;
 if(r.ackId)return {label:"✓ 当面确认回信",short:"当面确认",active:false};
 if(r.readId)return {label:"✓ 已读回信",short:"已读回信",active:false};
 if(r.replyId){const active=day===r.day||day===r.day+1&&time<690;return {label:active?"夜铃已回复 · 等汐舟阅读":"回复未被阅读 · 本次已结束",short:active?"回信待读":"未读已过期",active}}
 const active=day===r.day&&time<840;return {label:active?"汐舟已留言 · 等夜铃阅读":"未获回复 · 本次已结束",short:active?"留言待回":"未回已过期",active};
}
function harborNoteView(w){
 const opened=harborNotesOpen(w),history=harborNoteHistory(w).map(r=>({...r,stage:harborNoteStage(w,r)})),stage=opened?harborNoteStage(w,history[0]):{label:"尚未开放",short:"可开放",active:false},confirmation=history.filter(r=>r.ackId).sort((a,b)=>b.ackAt-a.ackAt||b.ackId-a.ackId)[0]||null;
 // A genuine acknowledgement this beat is distinct from a newer pending note.
 const pinStage=confirmation?.ackAt===w.minute?{label:"刚当面确认回信 #"+confirmation.ackId,short:"刚确认",active:false}:stage;
 return {opened,near:!!w.player&&landmarkNear(w.player,"harbor"),history,stage,confirmation,pinStage};
}
function harborNoteIntent(q){return /^(?:你)?(?:最近|今天|昨天)?(?:月湾|码头|港湾)?(?:邻里)?(?:留言簿|便笺|留言交流|当面确认回信)(?:怎么样|有新消息吗|内容|读到了吗|有哪些|说了什么|了吗|吗)?[？?。!！]*$/u.test(String(q||"").trim())}
function harborNoteReply(w,n,q="") {
 if(!["xi","ye"].includes(n.id))return {reply:"月湾留言簿由汐舟和夜铃自愿使用，我没有亲自写信或读信的记录。",evidenceIds:[]};
 const rows=harborNoteHistory(w);
 if(/当面确认回信/u.test(q)){const confirmed=rows.find(r=>r.ackId&&n.memory?.some(m=>m.eventId===r.ackId&&m.harborNoteFollowup?.noteId===r.id));if(!confirmed)return {reply:"我还没有与邻居当面确认回信的实际记录。",evidenceIds:[]};return {reply:clockDisplay(confirmed.ackAt)+(n.id==="xi"?"，我和夜铃实际碰面时，亲口告诉她我读到了回信。":"，我和汐舟实际碰面时，亲耳听他确认读到了回信；我没有亲眼看到他读信。"),evidenceIds:[confirmed.ackId]};}
 const r=rows.find(q=>n.id==="xi"||q.replyId);if(!r)return {reply:"我还没有实际留言或阅读留言簿的记录。",evidenceIds:[]};
 const ids=x=>x.filter(id=>n.memory?.some(m=>m.eventId===id));
 if(n.id==="ye")return {reply:clockDisplay(r.repliedAt)+"，我在月湾码头实际读到汐舟的留言："+HARBOR_NOTE_TEXT+" 我留下了回信："+HARBOR_NOTE_REPLY+(r.ackId?" 后来汐舟亲口告诉我他读到了回信；我没有亲眼看见他读信。":" 我没有亲眼看见他读信。"),evidenceIds:ids([r.replyId,r.ackId])};
 if(r.readId)return {reply:clockDisplay(r.at)+"，我在码头留下问候。"+clockDisplay(r.readAt)+"，我实地读到了夜铃的回复："+HARBOR_NOTE_REPLY+" 这是留言交流，不是当面会话。"+(r.ackId?" 后来碰面时我亲口告诉夜铃，我读到了回信。":""),evidenceIds:ids([r.id,r.readId,r.ackId])};
 return {reply:clockDisplay(r.at)+"，我在码头实际留下给夜铃的留言："+HARBOR_NOTE_TEXT+" 我还没有亲自读到回复。",evidenceIds:ids([r.id])};
}
// A short, physically shared midday break. No additional relationship score.
const HARBOR_BREAK_IDS=Object.freeze(["xi","ye"]);
const HARBOR_BREAK_LINES=Object.freeze(["午休时能和你一起听听港湾的水声，真好。","是啊。谢谢你停下来陪我聊聊，下午也一起加油！"]);
function harborBreakOpen(w){return Number.isSafeInteger(w?.harborBreakOpenedAt)&&w.harborBreakOpenedAt>=0&&w.harborBreakOpenedAt<=w.minute}
function harborBreakHistory(w){
 if(!harborBreakOpen(w))return [];
 const out=[],days=new Set();
 for(const r of Array.isArray(w.harborBreaks)?w.harborBreaks:[]){
  if(!r||!Number.isSafeInteger(r.startedAt)||r.startedAt<w.harborBreakOpenedAt||r.startedAt%1440!==720||r.at!==r.startedAt+30||r.at>w.minute||!Number.isSafeInteger(r.eventId)||r.eventId<=0||r.eventId>=1000000000||r.eventId>w.seq||!Number.isSafeInteger(r.greetingId)||r.greetingId<=0||r.greetingId>=r.eventId||days.has(Math.floor(r.at/1440))||!Array.isArray(r.gains)||r.gains.length!==2||r.gains.some((g,i)=>g.npcId!==HARBOR_BREAK_IDS[i]||!Number.isSafeInteger(g.before)||g.before<0||g.before>100||!Number.isSafeInteger(g.after)||g.after!==Math.min(100,g.before+15)))continue;
  const e=w.events?.find(e=>e.id===r.eventId);
  if(e&&(e.eventType!=="neighborGreeting"||e.source!=="rule"||e.location!=="harbor"||e.at!==r.at||e.harborBreak?.startedAt!==r.startedAt||e.evidenceIds?.[0]!==r.greetingId||e.participants?.join("|")!==HARBOR_BREAK_IDS.join("|")||e.dialogue?.length!==2||e.dialogue.some((l,i)=>l.id!==HARBOR_BREAK_IDS[i]||l.source!=="rule"||l.at!==r.at||l.text!==HARBOR_BREAK_LINES[i])||e.socialGains?.length!==2||r.gains.some((g,i)=>e.socialGains[i]?.npcId!==g.npcId||e.socialGains[i]?.gained!==g.after-g.before)))continue;
  const greeting=w.events?.find(e=>e.id===r.greetingId);if(greeting&&(greeting.eventType!=="neighborGreeting"||greeting.harborBreak||greeting.location!=="harbor"||greeting.at!==r.startedAt||greeting.participants?.slice().sort().join("|")!==HARBOR_BREAK_IDS.slice().sort().join("|")))continue;
  out.push({startedAt:r.startedAt,at:r.at,eventId:r.eventId,greetingId:r.greetingId,gains:r.gains.map(g=>({npcId:g.npcId,before:g.before,after:g.after}))});days.add(Math.floor(r.at/1440));
 }
 return out.sort((a,b)=>b.eventId-a.eventId).slice(0,7);
}
function harborBreakView(w){
 return {opened:harborBreakOpen(w),near:!!w.player&&landmarkNear(w.player,"harbor"),history:harborBreakHistory(w),residents:HARBOR_BREAK_IDS.map(id=>{const n=w.npcs?.find(n=>n.id===id);return {id,name:n?.name||id,level:residentSocialLevel(n)}})};
}
// Brief, explicitly selected reciprocal greeting; no provider request. Daily cap
// applies to the resident across all travelers, not merely each account.
const TRAVELER_COMPANY_GAIN=25;
function travelerCompanyView(w,n){
 const level=residentSocialLevel(n),day=Math.floor((w?.minute||0)/1440),served=n?.lastTravelerCompanyDay===day;
 const nearby=!!(mapPassable(w?.player?.x,w?.player?.y)&&mapPassable(n?.x,n?.y)&&Math.abs(w.player.x-n.x)+Math.abs(w.player.y-n.y)<=3);
 const available=!!n&&!n.destination&&n.action!=="walk"&&n.action!=="rest"&&n.arrivalAction!=="rest"&&!n.recovery&&n.energy>=25&&!(w?.conversation?.participants||[]).some(p=>p.id===n.id);
 return {level,served,nearby,available,gain:Math.min(100-level,TRAVELER_COMPANY_GAIN),eligible:!!n&&level<=SOCIAL_NEED_LOW&&!served&&nearby&&available};
}
function companyNeedsBoard(w){
 const residents=(w?.npcs||[]).filter(n=>residentSocialNeed(n)).map(n=>{
  const v=travelerCompanyView(w,n),path=mapRoute(w?.player,n,3);
  return {id:n.id,name:n.name,role:n.role,...v,steps:path===null?null:path.length,approach:path?.at(-1)||null};
 }).sort((a,b)=>Number(a.served)-Number(b.served)||a.level-b.level||(a.steps??Infinity)-(b.steps??Infinity)||String(a.id).localeCompare(String(b.id)));
 return {residents,unserved:residents.filter(n=>!n.served).length};
}

// Fixed public expressions; database marker codes are server-authored wave rows
// for compatibility with the existing message/wave schema, never chat inputs.
const PUBLIC_EMOTES=Object.freeze({
 wave:Object.freeze({icon:"👋",label:"挥手",marker:"@lumentown:emote:wave"}),
 cheer:Object.freeze({icon:"🎉",label:"欢呼",marker:"@lumentown:emote:cheer"}),
 thanks:Object.freeze({icon:"💚",label:"感谢",marker:"@lumentown:emote:thanks"}),
 together:Object.freeze({icon:"一起走吧",label:"一起走吧",phrase:true,marker:"@lumentown:emote:together"}),
 play:Object.freeze({icon:"一起玩？",label:"一起玩？",phrase:true,marker:"@lumentown:emote:play"}),
 wait:Object.freeze({icon:"稍等一下",label:"稍等一下",phrase:true,marker:"@lumentown:emote:wait"})
});
const PUBLIC_EMOTE_TTL_MS=6000;
function mergePublicEmotes(prior,rows,serverAt,anchor,now=anchor){
 const latest=new Map();
 for(const e of Array.isArray(prior)?prior:[])if(e?.expiresAt>now&&Object.hasOwn(PUBLIC_EMOTES,e.emote))latest.set(e.senderId,e);
 if(Number.isFinite(serverAt)&&Number.isFinite(anchor))for(const e of Array.isArray(rows)?rows:[]){
  if(!e||typeof e.id!=="string"||e.id.length>80||typeof e.senderId!=="string"||!e.senderId.startsWith("remote-")||e.senderId.length>80||!Object.hasOwn(PUBLIC_EMOTES,e.emote)||!Number.isSafeInteger(e.at)||e.at>serverAt||serverAt-e.at>=PUBLIC_EMOTE_TTL_MS)continue;
  const earlier=latest.get(e.senderId),expiresAt=anchor+PUBLIC_EMOTE_TTL_MS-(serverAt-e.at);
  if(expiresAt<=now||earlier&&(earlier.at>e.at||earlier.at===e.at&&earlier.id>e.id))continue;
  latest.set(e.senderId,{id:e.id,senderId:e.senderId,emote:e.emote,at:e.at,expiresAt:earlier?.id===e.id?Math.min(earlier.expiresAt,expiresAt):expiresAt});
 }
 return [...latest.values()].sort((a,b)=>b.at-a.at||b.id.localeCompare(a.id)).slice(0,25);
}

// One stateless, factual intent contract shared by browser and authoritative server.
// Only questions the existing rule dispatcher always answers without a model.
function portableRationHeardIntent(q){return /^(?:你)?(?:听谁说过|听谁讲过|听说过谁的|听过谁的)(?:随身简餐|简餐袋)[？?。！!]*$/u.test(q)}
function freeRuleChatIntent(q){return !!(orchardInitiativeIntent(q)||residentNeedReflectionIntent(q)||harborNoteIntent(q)||portableRationHeardIntent(q)||mapDirectionQuery(q)||ruinsSurveyIntent(q)||workshopMaterialIntent(q)||islandChartIntent(q)||patrolReportIntent(q)||adventureDailyPatrolIntent(q)||starShareQuery(q)||flowerStudyQuery(q)||districtStoryQuery(q))}
