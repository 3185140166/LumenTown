// Bounded, local lexical memory retrieval. No embedding API or new paid call.
// A public merge has distinct event-id namespaces; keep its retention tiers
// separate so shared observations cannot evict one player's private evidence.
const MEMORY_PERSONAL_EVENT_BASE=1000000000;
const MEMORY_LIMITS={routine:40,quest:4,session:12,daily:8,story:4,profession:7,aspiration:3,fair:4,trail:6,forest:2,gift:4,giftTart:2,giftTea:2,giftOther:4,friendship:1};
const BOOK_ID="starlight-book";
const LEGACY_BOOK_ACCEPTED="白曦借出《星光故事集》，委托旅行者交给橙璃。";
const LEGACY_BOOK_COMPLETE=new Set(["旅行者把《星光故事集》送给了橙璃，获得 20 星币。","旅行者完成了我委托的送书任务。","旅行者把白曦的《星光故事集》送给了我。","听说旅行者把《星光故事集》送给了橙璃。"]);
function bookStatus(m){
 if(m?.type==="quest"&&m.questId===BOOK_ID&&["accepted","complete"].includes(m.questStatus))return m.questStatus;
 // Exact legacy summaries were written by the quest engine, not by recordChat,
 // whose memory always begins with a player question. Do not infer from arbitrary text.
 if(m?.type==="playerChat"||m?.type==="chat")return null;
 if(m?.text===LEGACY_BOOK_ACCEPTED)return "accepted";
 if(LEGACY_BOOK_COMPLETE.has(m?.text))return "complete";
 return null;
}
function memoryTier(m){
 if(bookStatus(m))return "quest";
 if(m?.type==="story"&&[STORY.id,POSTCARD_STORY.id,HOME_STORY.id,FOREST_STORY.id].includes(m.storyId)&&m.sourceSnapshot&&["accepted","complete"].includes(m.storyStatus))return "story";
 if(m?.type==="friendshipMoment"&&m.sourceSnapshot?.eventId===m.eventId)return "friendship";
 if(m?.type==="gift"&&m.sourceSnapshot?.eventId===m.eventId&&Object.hasOwn(ITEMS,m.itemId)&&ITEMS[m.itemId].gift)return m.itemId==="windflower"?"gift":m.itemId==="starberryTart"?"giftTart":m.itemId==="starberryTea"?"giftTea":"giftOther";
 if(m?.type==="daily"&&m.sourceSnapshot&&typeof m.requestId==="string")return "daily";
 if(m?.type==="aspiration"&&m.sourceSnapshot)return "aspiration";
 if(m?.type==="residentFair"&&m.sourceSnapshot)return "fair";
 if(m?.type==="forestVisit"&&m.sourceSnapshot&&forestHobbyPlace(m.placeId))return "forest";
 if(m?.type==="trailSight"&&m.sourceSnapshot&&Object.hasOwn(TRAIL_SLOTS,m.slotId)&&["day","night"].includes(m.phase))return "trail";
 if(m?.type==="profession"&&m.sourceSnapshot&&Number.isInteger(m.professionDay))return "profession";
 if(m?.type==="chat"&&typeof m.sessionId==="string"&&m.sessionId.startsWith("social-"))return "session";
 return "routine";
}
function memoryOrder(a,b){return Number(a.at||0)-Number(b.at||0)||a.eventId-b.eventId}
function retainMemory(records){
 const uniq=new Map();for(const m of records||[])if(m&&Number.isInteger(m.eventId)&&typeof m.text==="string")uniq.set(m.eventId,m);
 const scopes=Array.from({length:2},()=>Object.fromEntries(Object.keys(MEMORY_LIMITS).map(k=>[k,[]])));
 for(const m of uniq.values())scopes[m.eventId>=MEMORY_PERSONAL_EVENT_BASE?1:0][memoryTier(m)].push(m);
 return scopes.flatMap(scope=>Object.keys(MEMORY_LIMITS).flatMap(t=>scope[t].sort(memoryOrder).slice(-MEMORY_LIMITS[t]))).sort(memoryOrder);
}
function eventSnapshot(e){return {eventId:e.id,at:e.at,text:sText(e.text,220)}}
function remember(n,e,summary){
 if(n.memory.some(m=>m.eventId===e.id))return;
 const m={eventId:e.id,at:e.at,text:sText(summary||e.text,210)};
 if(e.eventType==="questAccepted"||e.eventType==="questCompleted"){
  Object.assign(m,{type:"quest",questId:BOOK_ID,questStatus:e.eventType==="questCompleted"?"complete":"accepted",sourceSnapshot:eventSnapshot(e)});
 }else if(["storyAccepted","storyCompleted"].includes(e.eventType)&&[STORY.id,POSTCARD_STORY.id,HOME_STORY.id,FOREST_STORY.id].includes(e.storyId)){
  Object.assign(m,{type:"story",storyId:e.storyId,storyStatus:e.eventType==="storyCompleted"?"complete":"accepted",sourceSnapshot:eventSnapshot(e),...(e.evidenceIds?.length?{evidenceIds:e.evidenceIds.slice(0,3)}:{})});
 }else if(e.eventType==="friendshipMoment"){
  Object.assign(m,{type:"friendshipMoment",placeId:e.placeId,choice:e.choice,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,1)});
 }else if(e.eventType==="playerGift"&&Object.hasOwn(ITEMS,e.itemId)&&ITEMS[e.itemId].gift){
  Object.assign(m,{type:"gift",itemId:e.itemId,quantity:1,affinityGained:e.affinityGained,sourceSnapshot:eventSnapshot(e),...(e.evidenceIds?.length?{evidenceIds:e.evidenceIds.slice(0,1)}:{})});
 }else if(e.eventType==="dailyCompleted"){
  Object.assign(m,{type:"daily",requestId:e.requestId,requestDay:e.requestDay,sourceSnapshot:eventSnapshot(e),...(e.evidenceIds?.length?{evidenceIds:e.evidenceIds.slice(0,1)}:{})});
 }else if(e.eventType==="aiCommissionPlanned"||e.eventType==="aiCommissionOpened"){
  Object.assign(m,{type:"commission",requestId:e.requestId,requestDay:e.requestDay,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds||[]});
 }else if(e.eventType==="aiAgendaMilestone"){
  Object.assign(m,{type:"agenda",placeId:e.placeId,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds||[],evidenceSnapshots:(e.evidenceSnapshots||[]).slice(0,1)});
 }else if((e.eventType==="npcTrade"||e.eventType==="npcSupply"||e.eventType==="npcBatch"||["cafeDispatch","cafeDelivery","cafeReturn"].includes(e.eventType))){
  Object.assign(m,{type:"npcTrade",placeId:e.placeId,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds||[],evidenceSnapshots:(e.evidenceSnapshots||[]).slice(0,1)});
 }else if(["homeMeal","travelerMeal","mealContribution","bakerySelfMeal","neighborMeal"].includes(e.eventType)){
  Object.assign(m,{type:"meal",placeId:e.placeId,sourceSnapshot:eventSnapshot(e),...(e.evidenceIds?.length?{evidenceIds:e.evidenceIds.slice(0,1)}:{})});
 }else if(e.eventType==="residentTrailSighted"){
  Object.assign(m,{type:"trailSight",slotId:e.slotId,phase:e.phase,placeId:e.placeId,observedX:e.observedX,observedY:e.observedY,traceStep:e.traceStep,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,1),evidenceSnapshots:(e.evidenceSnapshots||[]).slice(0,1)});
 }else if(e.eventType==="residentFairVisited"){
  Object.assign(m,{type:"residentFair",placeId:e.placeId,sourceSnapshot:eventSnapshot(e),season:e.season});
 }else if(e.eventType==="residentForestVisited"){
  Object.assign(m,{type:"forestVisit",placeId:e.placeId,weather:e.weather,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds||[],evidenceSnapshots:e.evidenceSnapshots||[]});
 }else if(e.eventType==="hobbyCompleted"){
  Object.assign(m,{type:"hobby",sourceSnapshot:eventSnapshot(e),placeId:e.placeId,evidenceIds:(e.evidenceIds||[]).slice(0,2)});
 }else if(e.eventType==="aspirationCompleted"){
  Object.assign(m,{type:"aspiration",sourceSnapshot:eventSnapshot(e),evidenceIds:(e.evidenceIds||[]).slice(0,2)});
 }else if(e.eventType==="postalStop"){
  Object.assign(m,{type:"postal",placeId:e.placeId,sourceSnapshot:eventSnapshot(e)});
 }else if(e.eventType==="professionComplete"){
  Object.assign(m,{type:"profession",placeId:e.placeId,professionDay:e.professionDay,sourceSnapshot:eventSnapshot(e),...(e.evidenceIds?.length?{evidenceIds:e.evidenceIds.slice(0,2)}:{})});
 }else if(e.eventType==="recoveryStarted"||e.eventType==="recoveryComplete"){
  Object.assign(m,{type:"recovery",placeId:e.placeId,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds||[],evidenceSnapshots:(e.evidenceSnapshots||[]).slice(0,1)});
 }else if(["travelerCompany","companyContribution"].includes(e.eventType)){
  Object.assign(m,{type:"company",sourceSnapshot:eventSnapshot(e),...(e.evidenceIds?.length?{evidenceIds:e.evidenceIds.slice(0,1)}:{})});
 }else if(e.eventType==="neighborGreeting"){
  Object.assign(m,{type:"greeting",sourceSnapshot:eventSnapshot(e),...(e.fairExchange?{evidenceIds:e.evidenceIds,evidenceSnapshots:e.evidenceSnapshots}: {})});
 }else if(e.kind==="social"&&e.sessionId){
  Object.assign(m,{type:"chat",sessionId:e.sessionId,evidenceIds:e.evidenceIds||[],sourceSnapshot:eventSnapshot(e),evidenceSnapshots:(e.evidenceSnapshots||[]).slice(0,3)});
 }else if(e.eventType==="playerChat")m.type="playerChat";
 else if(e.eventType==="arrival"||e.eventType==="departure")Object.assign(m,{type:e.eventType,placeId:e.placeId});
 n.memory=retainMemory([...n.memory,m]);
}
const normalizeMemoryText=v=>String(v??"").normalize("NFKC").toLowerCase();
const STOP_PHRASES=/(?:还记得|记不记得|你记得|我记得|你知道|请问|能不能|可不可以|帮我|上一次|上次|之前|以前|刚才|什么时候|怎么样|有什么|怎么回事|有没有|为什么|当时|今天|昨天|明天|最近|现在|这件事|那件事|一下|跟我说|告诉我|我想知道|\bthe\b|\bplease\b)/gu;
const STOP_BIGRAMS=new Set(["你好","谢谢","我们","你们","他们","自己","什么","这个","那个","事情","可以","应该","一下","这样","那样","然后","的吗","了吗","是谁","谁是","我把","把我","给谁","交给","送给","一个","一本","一起","我想","我说","你说","问我","回答","旅行","旅行者"]);
function memoryTokens(value){
 const clean=normalizeMemoryText(value).replace(STOP_PHRASES," "),out=new Set();
 for(const run of clean.match(/\p{Script=Han}+/gu)||[]){
  const chars=[...run];for(let i=0;i+1<chars.length;i++){const x=chars[i]+chars[i+1];if(!STOP_BIGRAMS.has(x))out.add(x)}
 }
 for(const token of clean.match(/[a-z0-9]+/g)||[])if(token.length>=2&&!["the","and","what","who","is","of","to","me","you","my","did","was","when","how","do","for"].includes(token))out.add(token);
 return out;
}
function isBookQuery(query){
 const q=normalizeMemoryText(query);
 return /星光故事集|故事集|送书|还书|借书|归还.{0,5}书|书.{0,8}(交|送|给|任务)|(?:交|送|还).{0,6}书/.test(q)||/^(?:我的|那个|这个|主线)?任务(?:进度|完成了吗|怎么样|是什么|呢|？|\?)?[？?。!！]*$/.test(q.trim());
}
function isStoryQuery(q){return /月光标本|月光花.{0,18}(?:标本|观星日记)|(?:标本|观星日记).{0,18}月光花|观星日记/.test(normalizeMemoryText(q))}
function isPostcardQuery(q){return /风景明信片|明信片|绘溪.{0,8}故事/.test(normalizeMemoryText(q))}
function isHomeStoryQuery(q){return /暖心小屋|家园认证|砾石.{0,8}(?:故事|家园委托)/.test(normalizeMemoryText(q))}
function isFriendshipMomentQuery(q){return /友谊小聚|花草小聚|甜点小聚|茶话小聚/.test(q)&&/记得|记不记得|上次|聊过|见过|经历|回忆/.test(q)}
function friendshipMomentMemories(n,q=""){const named=[["花草小聚","qing"],["甜点小聚","mi"],["茶话小聚","cheng"]].filter(([label])=>q.includes(label));if(named.length&&!named.some(([,id])=>id===n.id))return [];return (n.memory||[]).filter(m=>m.type==="friendshipMoment"&&m.sourceSnapshot?.eventId===m.eventId).sort(memoryOrder).reverse()}
function isWindflowerGiftQuery(q){return /风铃花/.test(q)&&/送|赠|礼物|收过|收到|收下/.test(q)&&/记得|记不记得|曾经|以前|上次|收过|收到|我送|我赠|收下|送过/.test(q)&&!/怎么|如何|哪里|在哪|能不能|可以|想送|送什么|种子/.test(q)}
function windflowerGiftMemories(n){return (n.memory||[]).filter(m=>m.type==="gift"&&m.itemId==="windflower"&&m.sourceSnapshot?.eventId===m.eventId).sort(memoryOrder).reverse()}
function isForestStoryQuery(q){return /林间育种|东境育种|风铃花种子|青禾.{0,8}育种/.test(normalizeMemoryText(q))}
function isForestExperienceQuery(q){return /松语泉|风铃林地|东境森林/.test(q)&&/去过|到过|见过|记得|写生|见闻|观察|游览|玩过|经历/.test(q)}
function forestQueryMatches(place,q){const spring=/松语泉/.test(q),forest=/风铃林地/.test(q);return (!spring&&!forest)||spring&&place==="spring"||forest&&place==="forest"}
function isTrailSightQuery(q){return /月湾灯道|拾光灯|灯道|银杏路口|月湾桥畔|月湾东岸/.test(normalizeMemoryText(q))}
function trailQueryMatches(slot,phase,q){
 const named=Object.entries(TRAIL_SLOTS).filter(([,s])=>String(q).includes(s.name)).map(([id])=>id);
 const day=/白天|日间|白昼/.test(q),night=/夜晚|夜里|晚上|夜间/.test(q)||!day&&/光晕|灯光/.test(q);
 return (!named.length||named.includes(slot))&&(night===day||night&&phase==="night"||day&&phase==="day");
}
function memorySearchText(m){
 return [m.text,m.sourceSnapshot?.text,...(m.evidenceSnapshots||[]).map(e=>e.text),PLACES[m.placeId]?.name].filter(Boolean).join(" ");
}
// Relevance gate first; importance and recency can only rank matching items.
// A quest alias matches a server-authored accepted/completed record, never chat text.
function retrieve(n,query,limit=8){
 const q=sText(query,400),terms=memoryTokens(q),book=isBookQuery(q),story=isStoryQuery(q),postcard=isPostcardQuery(q),home=isHomeStoryQuery(q),trail=isTrailSightQuery(q),memories=retainMemory(n.memory||[]);
 if(isFriendshipMomentQuery(q))return friendshipMomentMemories(n,q).slice(0,bound(limit,0,8));
 if(isWindflowerGiftQuery(q))return windflowerGiftMemories(n).slice(0,bound(limit,0,8));
 if(isForestStoryQuery(q))return memories.filter(m=>m.type==="story"&&m.storyId===FOREST_STORY.id&&m.sourceSnapshot?.eventId===m.eventId).sort(memoryOrder).reverse().slice(0,bound(limit,0,8));
 if(isForestExperienceQuery(q))return memories.filter(m=>m.type==="forestVisit"&&m.sourceSnapshot?.eventId===m.eventId&&forestQueryMatches(m.placeId,q)).sort(memoryOrder).reverse().slice(0,bound(limit,0,8));
 if(trail)return memories.filter(m=>m.type==="trailSight"&&m.sourceSnapshot?.eventId===m.eventId&&trailQueryMatches(m.slotId,m.phase,q)).sort(memoryOrder).reverse().slice(0,bound(limit,0,8));
 if(!terms.size&&!book&&!story&&!postcard&&!home)return [];
 const corpus=memories.map(m=>({m,terms:memoryTokens(memorySearchText(m)),status:bookStatus(m)}));
 const df=new Map();for(const term of terms)df.set(term,corpus.filter(x=>x.terms.has(term)).length);
 const deliveryIntent=/交给了|送给了|交给谁|送给谁|完成|归还|上次|上一次|记得/.test(q);
 const acceptIntent=/接取|接受|委托|怎么领|借书/.test(q);
 const result=[];
 for(let i=0;i<corpus.length;i++){
  const {m,terms:mt,status}=corpus[i],matched=[...terms].filter(t=>mt.has(t)),storyMatch=m.type==="story"&&(story&&m.storyId===STORY.id||postcard&&m.storyId===POSTCARD_STORY.id||home&&m.storyId===HOME_STORY.id),alias=book&&!!status||storyMatch;
  // A single common action in a multi-term unknown question is not enough evidence.
  const lexical=matched.length>0&&(terms.size===1||matched.length>=2&&matched.length/Math.max(terms.size,1)>=0.16);
  if(!alias&&!lexical)continue;
  const relevance=matched.reduce((sum,t)=>sum+Math.log(1+corpus.length/Math.max(df.get(t)||0,1)),0)+2*matched.length/Math.max(terms.size,1);
  const aliasScore=storyMatch?(m.storyStatus==="complete"?15:10):alias?10+(deliveryIntent&&status==="complete"?4:acceptIntent&&status==="accepted"?4:status==="complete"?1:0):0;
  const importance=["quest","story"].includes(memoryTier(m))?.35:memoryTier(m)==="daily"?.3:memoryTier(m)==="session"?.2:0;
  const recency=corpus.length>1?.24*i/(corpus.length-1):0;
  result.push({m,aliasPriority:alias?1:0,score:relevance+aliasScore+importance+recency});
 }
 return result.sort((a,b)=>b.aliasPriority-a.aliasPriority||b.score-a.score||memoryOrder(b.m,a.m)).slice(0,bound(limit,0,8)).map(x=>x.m);
}
function recentMemory(n,limit=3){return retainMemory(n.memory||[]).slice().sort(memoryOrder).reverse().slice(0,bound(limit,0,8))}
function memoryProjection(m){
 const status=bookStatus(m);
 return {eventId:m.eventId,at:m.at,text:m.text,type:status?"quest":m.type||"observation",...(status?{questStatus:status}:{}),...(m.type==="story"?{storyId:m.storyId,storyStatus:m.storyStatus}:{}),...(m.type==="friendshipMoment"?{placeId:m.placeId,choice:m.choice}:{}),...(m.type==="gift"?{itemId:m.itemId,quantity:m.quantity,affinityGained:m.affinityGained}:{}),...(m.type==="forestVisit"?{placeId:m.placeId,weather:m.weather}:{}),...(m.type==="trailSight"?{slotId:m.slotId,phase:m.phase,observedX:m.observedX,observedY:m.observedY,traceStep:m.traceStep}:{}),...(m.evidenceIds?.length?{evidenceIds:m.evidenceIds.slice(0,3)}:{})};
}
