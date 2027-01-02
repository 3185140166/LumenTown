// Bounded, local lexical memory retrieval. No embedding API or new paid call.
// A public merge has distinct event-id namespaces; keep its retention tiers
// separate so shared observations cannot evict one player's private evidence.
const MEMORY_PERSONAL_EVENT_BASE=1000000000;
const MEMORY_LIMITS={routine:40,islandChartRead:1,islandChartRelay:1,patrolNotice:7,workshopMaterial:Object.keys(WORKSHOP_MATERIAL_SAMPLES).length,lampSpectator:7,quest:4,adventureTraining:2,adventureExpedition:2,session:12,daily:8,story:4,profession:7,aspiration:3,fair:4,trail:6,garden:6,aquarium:5,pantryMeal:5,mealProof:16,greetingProof:16,arrivalProof:36,firefly:2,retail:4,bakeryRetail:4,forest:2,coast:4,gift:4,giftTart:2,giftTea:2,giftShell:2,giftOther:4,friendship:1,hobbyCompanion:1,libraryDiscussion:3,libraryNewsDiscussion:1,professionReport:1,tideLesson:1,fishTour:1,courier:3,artistStudy:6,artistPainting:7,artistExhibited:7,residentArtViewed:7,residentStarObserved:4,residentAtlasAnnotated:4,flowerStandStudy:1,parkSeason:4,bakeryLab:7,orchardWeather:4,residentLibraryNews:1,residentClubBookRead:3,valleySketch:1,farmStudy:1,harborSampling:4,harborNote:14,harborNoteAck:7,postalReview:1};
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
function patrolReportMemory(m){
 return m?.type==="patrolNotice"&&Number.isSafeInteger(m.eventId)&&m.eventId>0&&m.eventId<MEMORY_PERSONAL_EVENT_BASE&&m.sourceSnapshot?.eventId===m.eventId&&Number.isSafeInteger(m.day)&&m.day>=0&&Number.isSafeInteger(m.at)&&Math.floor(m.at/1440)===m.day&&m.placeId==="plaza"&&Number.isSafeInteger(m.reportEventId)&&m.reportEventId>0&&m.reportEventId<m.eventId&&m.evidenceIds?.length===1&&m.evidenceIds[0]===m.reportEventId&&m.evidenceSnapshots?.length===1&&m.evidenceSnapshots[0].eventId===m.reportEventId&&Math.floor(m.evidenceSnapshots[0].at/1440)===m.day&&m.evidenceSnapshots[0].text===PATROL_REPORT_COMPLETED_TEXT;
}
// Store a bounded, actor-scoped meal receipt only when the authoritative
// engine has actually updated this resident's last meal from the same event.
// The seller or donor remembers the trade, not eating the meal.
const MEAL_EVENT_SOURCES=Object.freeze({home:"homeMeal",bread:"npcTrade",cafeBread:"npcTrade",marketBread:"npcTrade",orchardFruit:"residentFruitMeal",travelMeal:"travelerMeal",bakerySelf:"bakerySelfMeal",neighborBread:"neighborMeal",harborCatch:"harborCatchMeal"});
function mealProof(m,residentId){
 const r=m?.mealProof;if(!r||!["meal","npcTrade"].includes(m.type)||!Number.isSafeInteger(m.eventId)||m.eventId<=0||m.eventId>=MEMORY_PERSONAL_EVENT_BASE||!Number.isSafeInteger(m.at)||m.at<0||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot.at!==m.at||r.eventId!==m.eventId||r.at!==m.at||typeof r.residentId!=="string"||residentId!==undefined&&r.residentId!==residentId||!Object.hasOwn(MEAL_EVENT_SOURCES,r.source)||!Number.isSafeInteger(r.gain)||r.gain<=0||r.gain>100)return null;
 if(r.source==="home"||r.source==="harborCatch")return r.itemId===null?r:null;
 if(r.source==="orchardFruit")return r.itemId==="starberry"?r:null;
 if(r.source==="travelMeal")return Object.hasOwn(TRAVELER_MEALS,r.itemId)?r:null;
 return r.itemId==="honeyBread"?r:null;
}
function ownMealProof(n,e,m){
 const r=n.lastMeal;if(!r||r.eventId!==e.id||r.at!==e.at||r.gained!==e.satietyGained||MEAL_EVENT_SOURCES[r.source]!==e.eventType)return null;
 const eater=["npcTrade","residentFruitMeal"].includes(e.eventType)?e.buyerId:e.npcId;if(eater!==n.id)return null;
 const itemId=r.source==="home"||r.source==="harborCatch"?null:r.source==="orchardFruit"?"starberry":r.source==="travelMeal"?r.itemId:"honeyBread";
 if(itemId!==null&&e.itemId!==itemId)return null;
 return mealProof({...m,mealProof:{eventId:e.id,at:e.at,residentId:n.id,source:r.source,itemId,gain:r.gained,portable:r.source==="home"&&r.portable===true}},n.id);
}
function mealProofText(r){
 const food=r.source==="harborCatch"?"自收湾鱼晚餐":r.source==="home"?(r.portable===true?"随身简餐":"家中简餐"):r.source==="orchardFruit"?ITEMS.starberry.name:r.source==="travelMeal"?ITEMS[r.itemId].name:ITEMS.honeyBread.name;
 return "实际吃了"+food+"，饱腹 +"+r.gain;
}
// A resident's own short encounter survives later conversations. Recording
// a new greeting requires the engine's same actual event, both speakers,
// and the resident's own social receipt; no player message is a greeting.
function greetingProof(m,residentId){
 const r=m?.greetingProof;if(!r||m.type!=="greeting"||!Number.isSafeInteger(m.eventId)||m.eventId<=0||m.eventId>=MEMORY_PERSONAL_EVENT_BASE||!Number.isSafeInteger(m.at)||m.at<0||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot.at!==m.at||r.eventId!==m.eventId||r.at!==m.at||typeof r.residentId!=="string"||typeof r.otherId!=="string"||r.residentId===r.otherId||residentId!==undefined&&r.residentId!==residentId||!["greeting","harborBreak"].includes(r.kind))return null;
 return r;
}
function ownGreetingProof(n,e,m){
 const r=n.lastSocial;if(e.eventType!=="neighborGreeting"||!r||r.eventId!==e.id||r.at!==e.at||!["greeting","harborBreak"].includes(r.kind)||!Array.isArray(e.participants)||e.participants.length!==2||new Set(e.participants).size!==2||!e.participants.includes(n.id)||!e.participants.includes(r.otherId)||!Array.isArray(e.dialogue)||!e.dialogue.every(l=>e.participants.includes(l.id))||!e.participants.every(id=>e.dialogue.some(l=>l.id===id&&typeof l.text==="string"&&l.text.trim())))return null;
 return greetingProof({...m,greetingProof:{eventId:e.id,at:e.at,residentId:n.id,otherId:r.otherId,kind:r.kind}},n.id);
}
// Only actual arrival at the engine's landmark records a compact visit.
// Keep future goals out of spatial memories; older untyped records remain
// readable without pretending that they carry the new actor provenance.
function arrivalProof(m,residentId){
 return m?.type==="arrival"&&Number.isSafeInteger(m.eventId)&&m.eventId>0&&m.eventId<MEMORY_PERSONAL_EVENT_BASE&&Number.isSafeInteger(m.at)&&m.at>=0&&typeof m.arrivalResidentId==="string"&&(residentId===undefined||residentId===m.arrivalResidentId)&&Object.hasOwn(PLACES,m.placeId);
}
function memoryTier(m){
 if(greetingProof(m)&&m.harborNoteFollowup&&Number.isSafeInteger(m.harborNoteFollowup.noteId)&&Number.isSafeInteger(m.harborNoteFollowup.replyId)&&Number.isSafeInteger(m.harborNoteFollowup.readId)&&m.harborNoteFollowup.noteId>0&&m.harborNoteFollowup.noteId<m.harborNoteFollowup.replyId&&m.harborNoteFollowup.replyId<m.harborNoteFollowup.readId&&m.harborNoteFollowup.readId<m.eventId)return "harborNoteAck";
 if(m?.type==="harborNote"&&m.placeId==="harbor"&&m.eventId>0&&m.eventId<MEMORY_PERSONAL_EVENT_BASE&&m.sourceSnapshot?.eventId===m.eventId&&m.sourceSnapshot.at===m.at&&["written","read","replied"].includes(m.noteStage)&&m.actorId===(m.noteStage==="replied"?"ye":"xi")&&Array.isArray(m.evidenceIds)&&m.evidenceIds.length===(m.noteStage==="read"?2:1)&&m.evidenceIds.every(id=>Number.isSafeInteger(id)&&id>0&&id<m.eventId))return "harborNote";
 if(m?.type==="chat"&&m.islandChartRelay?.listenerId&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<MEMORY_PERSONAL_EVENT_BASE)return "islandChartRelay";
 if(m?.type==="islandChartRead"&&m.placeId==="library"&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<MEMORY_PERSONAL_EVENT_BASE)return "islandChartRead";
 if(patrolReportMemory(m))return "patrolNotice";
 if(m?.type==="workshopMaterial"&&Object.hasOwn(WORKSHOP_MATERIAL_SAMPLES,m.itemId)&&m.placeId==="workshop"&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<MEMORY_PERSONAL_EVENT_BASE)return "workshopMaterial";
 if(m?.type==="lampSpectator"&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<MEMORY_PERSONAL_EVENT_BASE)return "lampSpectator";
 if(bookStatus(m))return "quest";
 if(m?.type==="adventureExpedition"&&ADVENTURE_EXPEDITIONS.some(q=>q.id===m.expeditionId)&&m.sourceSnapshot?.eventId===m.eventId&&["accepted","complete"].includes(m.expeditionStatus))return "adventureExpedition";
 if(m?.type==="adventureTraining"&&m.trainingId===ADVENTURE_TRAINING.id&&m.sourceSnapshot?.eventId===m.eventId&&["accepted","complete"].includes(m.trainingStatus))return "adventureTraining";
 if(m?.type==="story"&&[STORY.id,POSTCARD_STORY.id,HOME_STORY.id,FOREST_STORY.id,SOUP_STORY.id,DISTRICT_STORY.id].includes(m.storyId)&&m.sourceSnapshot&&["accepted","complete"].includes(m.storyStatus))return "story";
 if(m?.type==="courier"&&m.sourceSnapshot?.eventId===m.eventId&&COURIER_LETTERS.some(l=>l.id===m.courierId))return "courier";
 if(["artistStudy","artistPainting"].includes(m?.type)&&Object.hasOwn(ARTIST_LANDSCAPES,m.placeId)&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<MEMORY_PERSONAL_EVENT_BASE)return m.type;
 if(m?.type==="bakeryLab"&&m.placeId==="bakery"&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<MEMORY_PERSONAL_EVENT_BASE)return "bakeryLab";
 if(m?.type==="parkSeason"&&m.placeId==="park"&&Object.hasOwn(PARK_SEASONS,m.season)&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<MEMORY_PERSONAL_EVENT_BASE)return "parkSeason";
 if(m?.type==="orchardWeather"&&m.placeId==="orchard"&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<MEMORY_PERSONAL_EVENT_BASE)return "orchardWeather";
 if(m?.type==="residentClubBookRead"&&LIBRARY_TRAILS.some(b=>b.id===m.bookId)&&m.placeId==="library"&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<MEMORY_PERSONAL_EVENT_BASE)return "residentClubBookRead";
 if(m?.type==="residentLibraryNews"&&["bai","cheng"].includes(m.readerId)&&m.placeId==="library"&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<MEMORY_PERSONAL_EVENT_BASE)return "residentLibraryNews";
 if(m?.type==="flowerStandStudy"&&m.placeId==="atelier"&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<MEMORY_PERSONAL_EVENT_BASE)return "flowerStandStudy";
 if(m?.type==="residentAtlasAnnotated"&&m.placeId==="observatory"&&STAR_CHARTS.some(s=>s.id===m.chartId)&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<MEMORY_PERSONAL_EVENT_BASE)return "residentAtlasAnnotated";
 if(m?.type==="residentStarObserved"&&m.placeId==="observatory"&&STAR_CHARTS.some(s=>s.id===m.chartId)&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<MEMORY_PERSONAL_EVENT_BASE)return "residentStarObserved";
 if(m?.type==="residentArtViewed"&&m.placeId==="market"&&Object.hasOwn(ARTIST_LANDSCAPES,m.landscapePlace)&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<MEMORY_PERSONAL_EVENT_BASE)return "residentArtViewed";
 if(m?.type==="artistExhibited"&&m.placeId==="market"&&Object.hasOwn(ARTIST_LANDSCAPES,m.landscapePlace)&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<MEMORY_PERSONAL_EVENT_BASE)return "artistExhibited";
 if(m?.type==="postalReview"&&m.sourceSnapshot?.eventId===m.eventId)return "postalReview";
 if(m?.type==="harborSampling"&&m.sourceSnapshot?.eventId===m.eventId&&m.placeId==="harbor")return "harborSampling";
 if(m?.type==="farmStudy"&&m.sourceSnapshot?.eventId===m.eventId)return "farmStudy";
 if(m?.type==="fishTour"&&m.sourceSnapshot?.eventId===m.eventId)return "fishTour";
 if(m?.type==="tideLesson"&&m.sourceSnapshot?.eventId===m.eventId)return "tideLesson";
 if(m?.type==="professionReport"&&m.sourceSnapshot?.eventId===m.eventId)return "professionReport";
 if(m?.type==="libraryDiscussion"&&m.sourceSnapshot?.eventId===m.eventId&&Object.hasOwn(LIBRARY_DISCUSSIONS,m.bookId))return "libraryDiscussion";
 if(m?.type==="libraryNewsDiscussion"&&m.sourceSnapshot?.eventId===m.eventId)return "libraryNewsDiscussion";
 if(m?.type==="hobbyCompanion"&&m.sourceSnapshot?.eventId===m.eventId)return "hobbyCompanion";
 if(m?.type==="friendshipMoment"&&m.sourceSnapshot?.eventId===m.eventId)return "friendship";
 if(m?.type==="gift"&&m.sourceSnapshot?.eventId===m.eventId&&Object.hasOwn(ITEMS,m.itemId)&&ITEMS[m.itemId].gift)return m.itemId==="windflower"?"gift":m.itemId==="starberryTart"?"giftTart":m.itemId==="starberryTea"?"giftTea":m.itemId==="tideShell"?"giftShell":"giftOther";
 if(m?.type==="daily"&&m.sourceSnapshot&&typeof m.requestId==="string")return "daily";
 if(m?.type==="aspiration"&&m.sourceSnapshot)return "aspiration";
 if(m?.type==="residentFair"&&m.sourceSnapshot)return "fair";
 if(m?.type==="coastVisit"&&m.sourceSnapshot?.eventId===m.eventId&&coastLeisurePlace(m.placeId))return "coast";
 if(m?.type==="valleySketch"&&m.placeId==="flowerSlope"&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<1000000000)return "valleySketch";
 if(m?.type==="forestVisit"&&m.sourceSnapshot&&forestHobbyPlace(m.placeId))return "forest";
 if(m?.type==="bakeryRetail"&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<1000000000)return "bakeryRetail";
 if(m?.type==="orchardRetail"&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<1000000000)return "retail";
 if(m?.type==="gardenSight"&&m.eventId<1000000000&&m.sourceSnapshot?.eventId===m.eventId&&Object.hasOwn(GARDEN_SIGHT_LABELS,m.phase))return "garden";
 if(pantryMealMemory(m))return "pantryMeal";
 if(mealProof(m))return "mealProof";
 if(greetingProof(m))return "greetingProof";
 if(arrivalProof(m))return "arrivalProof";
 if(m?.type==="fireflySight"&&m.sourceSnapshot?.eventId===m.eventId)return "firefly";
 if(m?.type==="aquariumSight"&&m.sourceSnapshot?.eventId===m.eventId&&Object.hasOwn(FISH_SPECIES,m.itemId))return "aquarium";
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
// A non-recursive, public resident-to-resident conversation fact survives
// rotating world logs in both participants' bounded session memory.
function sharedConversationFact(e){
 if(!e||e.kind!=="social"||e.reunionExchange||!Number.isSafeInteger(e.id)||e.id<=0||e.id>=MEMORY_PERSONAL_EVENT_BASE||
  !Number.isSafeInteger(e.at)||!Number.isSafeInteger(e.openedAt)||e.openedAt<0||e.openedAt>e.at||
  !Array.isArray(e.dialogue)||e.dialogue.length!==4||typeof e.sessionId!=="string"||typeof e.topicLabel!=="string")return null;
 const ids=[...new Set(e.dialogue.map(l=>l.id))].sort();
 if(ids.length!==2||!ids.every(id=>typeof id==="string"&&e.dialogue.filter(l=>l.id===id&&typeof l.text==="string"&&l.text.trim()).length===2)||
   !e.sessionId.startsWith("social-")||!e.sessionId.endsWith("-"+ids.join("|"))||e.location!==null&&!Object.hasOwn(PLACES,e.location))return null;
 return {ids,placeId:e.location,openedAt:e.openedAt,topic:sText(e.topicLabel,36)};
}
function remember(n,e,summary){
 if(n.memory.some(m=>m.eventId===e.id))return;
 const m={eventId:e.id,at:e.at,text:sText(summary||e.text,210)};
 if(["harborNoteWritten","harborNoteReplied","harborNoteRead"].includes(e.eventType)&&e.npcId===n.id&&e.placeId==="harbor"&&n.id===(e.eventType==="harborNoteReplied"?"ye":"xi"))Object.assign(m,{type:"harborNote",placeId:"harbor",actorId:n.id,noteStage:e.eventType==="harborNoteWritten"?"written":e.eventType==="harborNoteReplied"?"replied":"read",sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,2)});
 else if(e.eventType==="residentIslandChartRead"&&e.npcId===n.id){Object.assign(m,{type:"islandChartRead",placeId:"library",sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,1)});}
 else if(e.eventType==="residentPatrolNoticeRead"&&e.npcId===n.id){Object.assign(m,{type:"patrolNotice",placeId:"plaza",day:e.day,reportEventId:e.reportEventId,observedX:e.observedX,observedY:e.observedY,traceStep:e.traceStep,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,1),evidenceSnapshots:e.evidenceSnapshots.slice(0,1)});}
 else if(e.eventType==="workshopMaterialSampled"&&n.id==="shi"&&Object.hasOwn(WORKSHOP_MATERIAL_SAMPLES,e.itemId)){Object.assign(m,{type:"workshopMaterial",placeId:"workshop",itemId:e.itemId,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,2)});}
 else if(e.eventType==="residentLampGameSolved"&&e.watcher?.id===n.id){Object.assign(m,{type:"lampSpectator",placeId:"plaza",sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,1)});}
 else if(["adventureTrainingAccepted","adventureTrainingCompleted"].includes(e.eventType)&&e.trainingId===ADVENTURE_TRAINING.id&&n.id===ADVENTURE_TRAINING.npc){
  Object.assign(m,{type:"adventureTraining",trainingId:e.trainingId,trainingStatus:e.eventType==="adventureTrainingCompleted"?"complete":"accepted",sourceSnapshot:eventSnapshot(e),...(e.evidenceIds?.length?{evidenceIds:e.evidenceIds.slice(0,2)}:{})});
 }else if(["adventureExpeditionAccepted","adventureExpeditionCompleted"].includes(e.eventType)&&ADVENTURE_EXPEDITIONS.some(q=>q.id===e.expeditionId&&q.npc===n.id)){
  Object.assign(m,{type:"adventureExpedition",expeditionId:e.expeditionId,expeditionStatus:e.eventType==="adventureExpeditionCompleted"?"complete":"accepted",sourceSnapshot:eventSnapshot(e),...(e.evidenceIds?.length?{evidenceIds:e.evidenceIds.slice(0,2)}:{})});
 }else if(e.eventType==="questAccepted"||e.eventType==="questCompleted"){
  Object.assign(m,{type:"quest",questId:BOOK_ID,questStatus:e.eventType==="questCompleted"?"complete":"accepted",sourceSnapshot:eventSnapshot(e)});
 }else if(["storyAccepted","storyCompleted"].includes(e.eventType)&&[STORY.id,POSTCARD_STORY.id,HOME_STORY.id,FOREST_STORY.id,SOUP_STORY.id,DISTRICT_STORY.id].includes(e.storyId)){
  Object.assign(m,{type:"story",storyId:e.storyId,storyStatus:e.eventType==="storyCompleted"?"complete":"accepted",sourceSnapshot:eventSnapshot(e),...(e.evidenceIds?.length?{evidenceIds:e.evidenceIds.slice(0,3)}:{})});
 }else if(e.eventType==="courierDelivered"&&COURIER_LETTERS.some(l=>l.id===e.courierId&&l.npc===n.id)){
  Object.assign(m,{type:"courier",courierId:e.courierId,sourceSnapshot:eventSnapshot(e),evidenceIds:(e.evidenceIds||[]).slice(0,1)});
 }else if(e.eventType==="postalReviewCompleted"&&n.id==="post"){
  Object.assign(m,{type:"postalReview",sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,3)});
 }else if(e.eventType==="residentHarborSampled"&&n.id==="xi"){
  Object.assign(m,{type:"harborSampling",placeId:"harbor",itemId:"moonbass",sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,2)});
 }else if(e.eventType==="farmStudyCertified"&&n.id==="qing"){
  Object.assign(m,{type:"farmStudy",sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,2)});
 }else if(e.eventType==="fishTourCompleted"&&n.id==="xi"){
  Object.assign(m,{type:"fishTour",placeId:e.placeId,sourceSnapshot:eventSnapshot(e),evidenceIds:(e.evidenceIds||[]).slice(0,3)});
 }else if(e.eventType==="tideLessonCompleted"&&n.id==="xi"){
  Object.assign(m,{type:"tideLesson",placeId:e.placeId,sourceSnapshot:eventSnapshot(e),evidenceIds:(e.evidenceIds||[]).slice(0,2)});
 }else if(e.eventType==="professionReport"&&n.id==="cheng"){
  Object.assign(m,{type:"professionReport",placeId:e.placeId,sourceSnapshot:eventSnapshot(e),evidenceIds:(e.evidenceIds||[]).slice(0,3)});
 }else if(e.eventType==="libraryBookDiscussed"&&n.id==="bai"&&Object.hasOwn(LIBRARY_DISCUSSIONS,e.bookId)){
  Object.assign(m,{type:"libraryDiscussion",bookId:e.bookId,placeId:"library",sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,1)});
 }else if(e.eventType==="libraryNewsDiscussed"&&["bai","cheng"].includes(n.id)){
  Object.assign(m,{type:"libraryNewsDiscussion",placeId:"library",sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,3)});
 }else if(e.eventType==="hobbyCompanion"){
  Object.assign(m,{type:"hobbyCompanion",placeId:e.placeId,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,1)});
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
 }else if((e.eventType==="npcTrade"||e.eventType==="residentFruitMeal"||e.eventType==="npcSupply"||e.eventType==="npcBatch"||e.eventType==="bakeryIngredientDonation"||e.eventType==="bakeryIngredientPurchase"||["cafeDispatch","cafeDelivery","cafeReturn","marketMealLoaded","marketMealArrived","marketMealReturned","marketBreadLoaded","marketBreadArrived","marketBreadReturned"].includes(e.eventType))){
  Object.assign(m,{type:"npcTrade",placeId:e.placeId,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds||[],evidenceSnapshots:(e.evidenceSnapshots||[]).slice(0,1)});
 }else if(e.eventType==="portableRationPacked"){
  Object.assign(m,{type:"rationPack",placeId:e.placeId,sourceSnapshot:eventSnapshot(e)});
 }else if(["homeMeal","travelerMeal","mealContribution","bakerySelfMeal","neighborMeal","harborCatchMeal"].includes(e.eventType)){
  Object.assign(m,{type:"meal",placeId:e.placeId,sourceSnapshot:eventSnapshot(e),...(e.evidenceIds?.length?{evidenceIds:e.evidenceIds.slice(0,e.mealOrigin==="homeLunch"?2:1)}:{})});
  if(e.eventType==="travelerMeal"&&e.mealOrigin==="cafePantry"&&e.npcId===n.id&&e.id<MEMORY_PERSONAL_EVENT_BASE){
   const fields={pantryItemId:e.itemId,pantryDonationId:e.evidenceIds?.[0],pantryGain:e.satietyGained};
   if(pantryMealMemory({...m,...fields}))Object.assign(m,fields);
  }
 }else if(e.eventType==="bakeryRetailSale"&&n.id==="mi"){
  Object.assign(m,{type:"bakeryRetail",placeId:e.placeId,itemId:e.itemId,quantity:e.quantity,price:e.price,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,1)});
 }else if(e.eventType==="orchardRetailSale"){
  Object.assign(m,{type:"orchardRetail",placeId:e.placeId,itemId:e.itemId,quantity:e.quantity,price:e.price,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,1)});
 }else if(e.eventType==="residentFireflySighted"){
  Object.assign(m,{type:"fireflySight",placeId:"garden",sourceSnapshot:eventSnapshot(e)});
 }else if(e.eventType==="residentAquariumSighted"){
  Object.assign(m,{type:"aquariumSight",itemId:e.itemId,placeId:"harbor",sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,1)});
 }else if(e.eventType==="residentGardenSighted"){
  Object.assign(m,{type:"gardenSight",phase:e.phase,placeId:e.placeId,plantEventId:e.plantEventId,observedX:e.observedX,observedY:e.observedY,traceStep:e.traceStep,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,3),evidenceSnapshots:(e.evidenceSnapshots||[]).slice(0,3)});
 }else if(e.eventType==="residentTrailSighted"){
  Object.assign(m,{type:"trailSight",slotId:e.slotId,phase:e.phase,placeId:e.placeId,observedX:e.observedX,observedY:e.observedY,traceStep:e.traceStep,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,1),evidenceSnapshots:(e.evidenceSnapshots||[]).slice(0,1)});
 }else if(e.eventType==="residentFairVisited"){
  Object.assign(m,{type:"residentFair",placeId:e.placeId,sourceSnapshot:eventSnapshot(e),season:e.season});
 }else if(e.eventType==="residentCoastVisited"){
  Object.assign(m,{type:"coastVisit",placeId:e.placeId,weather:e.weather,sourceSnapshot:eventSnapshot(e)});
 }else if(e.eventType==="bakeryLabCompleted"&&["mi","lan"].includes(n.id)){
  Object.assign(m,{type:"bakeryLab",placeId:"bakery",minutes:e.minutes,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,2)});
 }else if(e.eventType==="residentParkSeason"&&n.id==="xi"&&e.npcId===n.id){
  Object.assign(m,{type:"parkSeason",placeId:"park",season:e.season,weather:e.weather,minutes:30,sourceSnapshot:eventSnapshot(e)});
 }else if(e.eventType==="residentOrchardWeather"&&n.id==="qing"){
  Object.assign(m,{type:"orchardWeather",placeId:"orchard",weather:e.weather,workAt:e.workAt,minutes:e.minutes,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,1)});
 }else if(e.eventType==="residentClubBookRead"&&e.npcId===n.id){
  Object.assign(m,{type:"residentClubBookRead",bookId:e.bookId,placeId:"library",sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,2)});
 }else if(e.eventType==="residentLibraryNews"&&e.npcId===n.id){
  Object.assign(m,{type:"residentLibraryNews",readerId:n.id,placeId:"library",minutes:e.minutes,libraryNews:structuredClone(e.libraryNews),sourceSnapshot:eventSnapshot(e),evidenceIds:(e.evidenceIds||[]).slice(0,2)});
 }else if(e.eventType==="flowerStandStudy"&&n.id==="hui"){
  Object.assign(m,{type:"flowerStandStudy",placeId:"atelier",minutes:30,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,1)});
 }else if(e.eventType==="residentAtlasAnnotated"&&n.id==="ye"){
  Object.assign(m,{type:"residentAtlasAnnotated",placeId:"observatory",chartId:e.chartId,orientation:e.orientation,minutes:30,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds.slice(0,2)});
 }else if(e.eventType==="residentStarObserved"&&n.id==="ye"){
  Object.assign(m,{type:"residentStarObserved",placeId:"observatory",chartId:e.chartId,orientation:e.orientation,minutes:e.minutes,sourceSnapshot:eventSnapshot(e)});
 }else if(e.eventType==="residentArtViewed"&&e.npcId===n.id){
  Object.assign(m,{type:"residentArtViewed",viewerId:n.id,placeId:"market",landscapePlace:e.landscapePlace,sourceSnapshot:eventSnapshot(e),evidenceIds:(e.evidenceIds||[]).slice(0,1)});
 }else if(e.eventType==="artistExhibited"&&n.id==="hui"){
  Object.assign(m,{type:"artistExhibited",placeId:"market",landscapePlace:e.landscapePlace,sourceSnapshot:eventSnapshot(e),evidenceIds:(e.evidenceIds||[]).slice(0,1),evidenceSnapshots:(e.evidenceSnapshots||[]).slice(0,1)});
 }else if(["artistStudy","artistPainting"].includes(e.eventType)&&n.id==="hui"){
  Object.assign(m,{type:e.eventType,placeId:e.placeId,sourceSnapshot:eventSnapshot(e),...(e.evidenceIds?{evidenceIds:e.evidenceIds,evidenceSnapshots:e.evidenceSnapshots}: {})});
 }else if(e.eventType==="residentForestVisited"){
  Object.assign(m,{type:"forestVisit",placeId:e.placeId,weather:e.weather,sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds||[],evidenceSnapshots:e.evidenceSnapshots||[]});
 }else if(e.eventType==="hobbyCompleted"){
  Object.assign(m,{type:e.valleySketch&&n.id==="hui"&&e.placeId==="flowerSlope"?"valleySketch":"hobby",sourceSnapshot:eventSnapshot(e),placeId:e.placeId,evidenceIds:(e.evidenceIds||[]).slice(0,2)});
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
 }else if(e.eventType==="travelerGreetingAnswer"){
  Object.assign(m,{type:"travelerGreetingAnswer",sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds,evidenceSnapshots:e.evidenceSnapshots});
 }else if(e.eventType==="travelerGreeting"){
  Object.assign(m,{type:"travelerGreeting",sourceSnapshot:eventSnapshot(e)});
 }else if(e.eventType==="neighborGreeting"){
  Object.assign(m,{type:"greeting",sourceSnapshot:eventSnapshot(e),...(e.fairExchange||e.harborBreak?{evidenceIds:e.evidenceIds,evidenceSnapshots:e.evidenceSnapshots}: {})});
 }else if(e.kind==="social"&&e.sessionId){
  Object.assign(m,{type:"chat",sessionId:e.sessionId,evidenceIds:e.evidenceIds||[],sourceSnapshot:eventSnapshot(e),evidenceSnapshots:(e.evidenceSnapshots||[]).slice(0,3)});
  const shared=sharedConversationFact(e);if(shared)m.sharedConversation=shared;
  if(e.orchardInitiative&&["hui","qing"].includes(n.id))m.orchardInitiative=structuredClone(e.orchardInitiative);
  if(e.bulletinExchange&&["post",e.bulletinExchange.listenerId].includes(n.id))m.bulletinExchange={...e.bulletinExchange};
  if(e.hobbyShare&&[e.hobbyShare.npcId,e.hobbyShare.listenerId].includes(n.id))m.hobbyShare=structuredClone(e.hobbyShare);
  if(e.islandChartRelay&&e.islandChartRelay.listenerId===n.id)m.islandChartRelay=structuredClone(e.islandChartRelay);
  if(e.patrolNoticeShare&&[e.patrolNoticeShare.speakerId,e.patrolNoticeShare.listenerId].includes(n.id))m.patrolNoticeShare=structuredClone(e.patrolNoticeShare);
  if(e.portableRationShare&&[e.portableRationShare.speakerId,e.portableRationShare.listenerId].includes(n.id))m.portableRationShare=structuredClone(e.portableRationShare);
  if(e.starShare&&["ye",e.starShare.listenerId].includes(n.id))m.starShare={...e.starShare};
 }else if(e.eventType==="starLinkCompleted"){Object.assign(m,{type:"starLink",sourceSnapshot:eventSnapshot(e),evidenceIds:e.evidenceIds?.slice(0,1)||[]});
 }else if(e.eventType==="playerChat")m.type="playerChat";
 else if(e.eventType==="arrival"||e.eventType==="departure"){
  Object.assign(m,{type:e.eventType,placeId:e.placeId});
  const p=PLACES[e.placeId];if(e.eventType==="arrival"&&e.npcId===n.id&&p&&n.location===e.placeId&&!n.destination&&n.x===p.x&&n.y===p.y&&e.id<MEMORY_PERSONAL_EVENT_BASE){m.arrivalResidentId=n.id;m.text="我实际抵达了"+p.name+"。";}
 }
 const receipt=ownMealProof(n,e,m);if(receipt)m.mealProof=receipt;
 const greeting=ownGreetingProof(n,e,m);if(greeting)m.greetingProof=greeting;if(greeting&&e.harborNoteFollowup&&["xi","ye"].includes(n.id)&&["xi","ye"].includes(greeting.otherId))m.harborNoteFollowup={...e.harborNoteFollowup};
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
function isFriendshipMomentQuery(q){return /友谊小聚|花草小聚|甜点小聚|茶话小聚|潮岸小聚/.test(q)&&/记得|记不记得|上次|聊过|见过|经历|回忆/.test(q)}
function friendshipMomentMemories(n,q=""){const named=[["花草小聚","qing"],["甜点小聚","mi"],["茶话小聚","cheng"],["潮岸小聚","xi"]].filter(([label])=>q.includes(label));if(named.length&&!named.some(([,id])=>id===n.id))return [];return (n.memory||[]).filter(m=>m.type==="friendshipMoment"&&m.sourceSnapshot?.eventId===m.eventId).sort(memoryOrder).reverse()}
function isWindflowerGiftQuery(q){return /风铃花/.test(q)&&/送|赠|礼物|收过|收到|收下/.test(q)&&/记得|记不记得|曾经|以前|上次|收过|收到|我送|我赠|收下|送过/.test(q)&&!/怎么|如何|哪里|在哪|能不能|可以|想送|送什么|种子/.test(q)}
function windflowerGiftMemories(n){return (n.memory||[]).filter(m=>m.type==="gift"&&m.itemId==="windflower"&&m.sourceSnapshot?.eventId===m.eventId).sort(memoryOrder).reverse()}
function isSoupStoryQuery(q){return /蓝团.{0,8}暖汤|暖汤故事|一碗暖汤/.test(normalizeMemoryText(q))}
function isForestStoryQuery(q){return /林间育种|东境育种|风铃花种子|青禾.{0,8}育种/.test(normalizeMemoryText(q))}
function isCoastExperienceQuery(q){return /星潮灯塔|月影芦苇滩|南境潮岸|灯塔|芦苇滩/.test(q)&&/去过|到过|见过|记得|见闻|观察|游览|玩过|经历/.test(q)}
function coastExperienceMemories(n,q){
 const lighthouse=/灯塔/.test(q),reedbank=/芦苇滩/.test(q),history=residentCoastHistory(n);
 return history.filter(r=>!lighthouse&&!reedbank||lighthouse&&r.place==="lighthouse"||reedbank&&r.place==="reedbank").flatMap(r=>{
  const m=(n.memory||[]).find(m=>m.type==="coastVisit"&&m.eventId===r.eventId&&m.at===r.at&&m.placeId===r.place&&m.sourceSnapshot?.eventId===r.eventId);return m?[m]:[];
 });
}
function isForestExperienceQuery(q){return /松语泉|风铃林地|东境森林/.test(q)&&/去过|到过|见过|记得|写生|见闻|观察|游览|玩过|经历/.test(q)}
function forestQueryMatches(place,q){const spring=/松语泉/.test(q),forest=/风铃林地/.test(q);return (!spring&&!forest)||spring&&place==="spring"||forest&&place==="forest"}
function isBakeryRetailQuery(q){return /面包直售|面包坊直售/.test(q)&&/记得|卖|购买|收入|成交|见闻|交易/.test(q)&&!/怎么|如何|哪里|在哪/.test(q)}
function bakeryRetailMemories(n){return n.id==="mi"?(n.memory||[]).filter(m=>m.type==="bakeryRetail"&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId>0&&m.eventId<1000000000&&m.itemId==="honeyBread"&&m.quantity===1&&m.price===NPC_BREAD_PRICE).sort(memoryOrder).reverse():[]}
function isOrchardRetailQuery(q){return /果园直售|果园星莓摊/.test(q)&&/记得|卖|购买|收入|成交|见闻|交易/.test(q)&&!/怎么|如何|哪里|在哪/.test(q)}
function orchardRetailMemories(n){return (n.memory||[]).filter(m=>m.type==="orchardRetail"&&m.sourceSnapshot?.eventId===m.eventId&&m.eventId<1000000000&&m.itemId==="starberry"&&m.quantity===1&&m.price===NPC_ORCHARD_RETAIL_PRICE).sort(memoryOrder).reverse()}
function isGardenSightQuery(q){return /公共(?:星莓)?花圃|共耕花圃/.test(q)&&/见过|看见|看过|亲眼|记得|见闻|目睹|观察|经历|见到|看到|有没有/.test(q)}
function gardenSightMemories(n,q){
 const phase=/收获|采收/.test(q)?"harvested":/成熟/.test(q)?"ready":/播种|待浇水/.test(q)?"waiting":/生长|浇水/.test(q)?"growing":null;
 return residentGardenHistory(n).filter(m=>!phase||m.phase===phase);
}
function isTrailSightQuery(q){return /月湾灯道|拾光灯|灯道|银杏路口|月湾桥畔|月湾东岸/.test(normalizeMemoryText(q))}
function trailQueryMatches(slot,phase,q){
 const named=Object.entries(TRAIL_SLOTS).filter(([,s])=>String(q).includes(s.name)).map(([id])=>id);
 const day=/白天|日间|白昼/.test(q),night=/夜晚|夜里|晚上|夜间/.test(q)||!day&&/光晕|灯光/.test(q);
 return (!named.length||named.includes(slot))&&(night===day||night&&phase==="night"||day&&phase==="day");
}
// Player dialogue is an utterance, never a new world observation. Raw chat
// remains in the private log; old concatenated recollections are read without
// their assistant-generated suffix, so recalling a memory cannot amplify it.
function dialogueQueryText(q){return String(q??"").trim().replace(/^(?:你好|您好|嗨|早上好|晚上好)[，,。！!\s]+/u,"").replace(/[？?。!！\s]+$/u,"").replace(/\s+/gu,"")}
function residentCurrentPlanQuery(q){
 const t=dialogueQueryText(q);
 return /^(?:请问)?(?:你(?:今天|今日|现在|目前|接下来)?(?:的)?|(?:今天|今日|现在|目前|接下来)(?:你)?(?:的)?)(?:在(?:做|干|忙)什么|在哪(?:里|儿)?|在哪里|准备做什么|打算做什么|要做什么|有什么安排|有什么打算|有(?:什么|哪些)计划|安排(?:有什么|是什么|是什么样的|如何|怎么样)|计划(?:是什么|有什么|如何|怎么样))$/u.test(t)
   ||/^(?:请问)?(?:你)?(?:有什么安排|有什么计划|有什么打算|接下来做什么)$/u.test(t);
}
// An ordinary timetable is a forecast, not an executed or queued action.
function routineForecastContext(w,n,q){
 if(!residentCurrentPlanQuery(q)||!/安排|计划|打算|准备做什么|接下来/u.test(dialogueQueryText(q)))return undefined;
 const current=residentRoutineAt(n,w.minute,w),next=residentRoutineAt(n,current.until,w);
 const block=r=>({from:r.from,until:r.until,place:r.place,placeName:PLACES[r.place].name,action:r.action,goal:r.goal,sheltered:r.sheltered});
 return {kind:"routineForecast",current:block(current),next:block(next),mayChange:true};
}
function generalConversationRecall(q){
 return /^(?:(?:你)?(?:还)?记得)?(?:我们(?:之前|上次|以前|曾经)?(?:聊过|聊了|谈过)(?:什么|些什么)|我(?:之前|上次|以前|曾经)?(?:说过|说了|问过|告诉过你)(?:什么|些什么))(?:吗)?$/u.test(dialogueQueryText(q));
}
function priorConversationQuery(q){
 if(generalConversationRecall(q))return true;
 return /(?:记得|记不记得|回忆|之前|上次|曾经|以前).{0,15}(?:我(?:说|提|告诉|问|喜欢|想|叫|是)|我们(?:聊|谈))|(?:我(?:之前|上次|以前)(?:说|提|告诉|问)|我们(?:之前|上次|以前)(?:聊|谈))/u.test(String(q??""));
}
function playerChatUtterance(m){
 if(m?.type!=="playerChat")return null;
 if(typeof m.chatUtterance==="string"&&m.chatUtterance.trim())return sText(m.chatUtterance,160);
 const raw=String(m.text??"");
 const prefix=/^旅行者(?:问我|曾说|曾问)：/u.exec(raw);
 if(!prefix)return null;
 return sText(raw.slice(prefix[0].length).split(/；我回答：/u,1)[0],160)||null;
}
function playerChatIsQuestion(q){return /[？?]|(?:吗|么|如何|怎么样|是什么|为什么|哪里|哪儿|谁|什么|多久|多少)[。！!\s]*$/u.test(q)}
function dialogueMemoryEligible(m){
 if(m?.type!=="playerChat")return true;
 const q=playerChatUtterance(m);
 return !!q&&!residentCurrentPlanQuery(q)&&!priorConversationQuery(q)&&!pastRecallRequest(q);
}
function dialogueMemoryText(m){
 if(m?.type!=="playerChat")return m?.text||"";
 const q=playerChatUtterance(m);
 return q?(playerChatIsQuestion(q)?"旅行者曾问：":"旅行者曾说：")+q:"历史私聊内容，缺少可识别的原始发言";
}
function previousDialogueContext(n,q){
 if(residentCurrentPlanQuery(q))return [];
 // Retain original player messages and fresh dialogue; drop synthesized
 // recall answers from model context (the original log is not rewritten).
 return n.chat.slice(-6).filter(line=>line.from==="player"||!/^(?:我们之前聊过：|我记得这条记录：|你(?:曾经|之前)问过我：|你(?:曾经|之前)告诉我：)/u.test(line.text));
}
function memorySearchText(m){
 return [dialogueMemoryText(m),m.sourceSnapshot?.text,...(m.evidenceSnapshots||[]).map(e=>e.text),PLACES[m.placeId]?.name].filter(Boolean).join(" ");
}
// Relevance gate first; importance and recency can only rank matching items.
// A quest alias matches a server-authored accepted/completed record, never chat text.
function retrieve(n,query,limit=8){
 const q=sText(query,400),terms=memoryTokens(q),book=isBookQuery(q),story=isStoryQuery(q),postcard=isPostcardQuery(q),home=isHomeStoryQuery(q),trail=isTrailSightQuery(q),memories=retainMemory(n.memory||[]);
 if(/邮路巡访|邮路复核|巡访报告/.test(q))return n.id==="post"?memories.filter(m=>m.type==="postalReview"&&m.sourceSnapshot?.eventId===m.eventId).slice(-1).slice(0,bound(limit,0,8)):[];
 if(harborSamplingIntent(q))return n.id==="xi"&&harborSamplingIntent(q)!=="current"?memories.filter(m=>m.type==="harborSampling"&&m.sourceSnapshot?.eventId===m.eventId).sort(memoryOrder).reverse().slice(0,bound(limit,0,8)):[];
 if(/农事实习|农事手册|农事证书/.test(q))return n.id==="qing"?memories.filter(m=>m.type==="farmStudy"&&m.sourceSnapshot?.eventId===m.eventId).slice(-1).slice(0,bound(limit,0,8)):[];
 if(/看过.*画|观画经历|居民观画|画廊访客/.test(q))return memories.filter(m=>m.type==="residentArtViewed"&&m.sourceSnapshot?.eventId===m.eventId).sort(memoryOrder).reverse().slice(0,bound(limit,0,8));
 if(/集市画展|集市画廊|现场观画|展画纪念/.test(q))return n.id==="hui"?memories.filter(m=>m.type==="artistExhibited"&&m.sourceSnapshot?.eventId===m.eventId).sort(memoryOrder).reverse().slice(0,bound(limit,0,8)):[];
 if(/写生画册|写生草图|画室作品|风景画册|绘溪的画/.test(q)){
  const ids=new Set(artistGallery({minute:Infinity},n).map(r=>r.painting?.eventId||r.study.eventId));return memories.filter(m=>ids.has(m.eventId)).sort(memoryOrder).reverse().slice(0,bound(limit,0,8));
 }
 if(isBakeryRetailQuery(q))return bakeryRetailMemories(n).slice(0,bound(limit,0,8));
 if(isOrchardRetailQuery(q))return orchardRetailMemories(n).slice(0,bound(limit,0,8));
 if(isGardenSightQuery(q))return gardenSightMemories(n,q).slice(0,bound(limit,0,8));
 if(/听过.*镇报|聊过.*镇报|分享.*镇报|镇报消息/.test(q))return memories.filter(m=>m.type==="chat"&&m.bulletinExchange&&m.sourceSnapshot?.eventId===m.eventId).sort(memoryOrder).reverse().slice(0,bound(limit,0,3));
 if(/三水钓鱼巡礼|三水巡礼|钓鱼巡礼/.test(q))return n.id==="xi"?memories.filter(m=>m.type==="fishTour"&&m.sourceSnapshot?.eventId===m.eventId).slice(-1):[];
 if(/潮汐实践课|潮岸学徒/.test(q))return memories.filter(m=>m.type==="tideLesson"&&m.sourceSnapshot?.eventId===m.eventId).slice(-1).slice(0,bound(limit,0,8));
 if(/职业访学|访学报告/.test(q))return memories.filter(m=>m.type==="professionReport"&&m.sourceSnapshot?.eventId===m.eventId).slice(-1).slice(0,bound(limit,0,8));
 if(/镇报读书会|一起讨论.*镇报/.test(q))return memories.filter(m=>m.type==="libraryNewsDiscussion"&&m.sourceSnapshot?.eventId===m.eventId).slice(-1).slice(0,bound(limit,0,8));
 if(/阅读交流|一起聊过.*书/.test(q))return memories.filter(m=>m.type==="libraryDiscussion"&&m.sourceSnapshot?.eventId===m.eventId).sort(memoryOrder).reverse().slice(0,bound(limit,0,8));
 if(/爱好交流|一起聊过爱好/.test(q))return memories.filter(m=>m.type==="hobbyCompanion"&&m.sourceSnapshot?.eventId===m.eventId).slice(-1).slice(0,bound(limit,0,8));
 if(isFriendshipMomentQuery(q))return friendshipMomentMemories(n,q).slice(0,bound(limit,0,8));
 if(isWindflowerGiftQuery(q))return windflowerGiftMemories(n).slice(0,bound(limit,0,8));
 if(isSoupStoryQuery(q))return memories.filter(m=>m.type==="story"&&m.storyId===SOUP_STORY.id&&m.sourceSnapshot?.eventId===m.eventId).sort(memoryOrder).reverse().slice(0,bound(limit,0,8));
 if(isForestStoryQuery(q))return memories.filter(m=>m.type==="story"&&m.storyId===FOREST_STORY.id&&m.sourceSnapshot?.eventId===m.eventId).sort(memoryOrder).reverse().slice(0,bound(limit,0,8));
 if(isCoastExperienceQuery(q))return coastExperienceMemories(n,q).slice(0,bound(limit,0,8));
 if(isForestExperienceQuery(q))return memories.filter(m=>m.type==="forestVisit"&&m.sourceSnapshot?.eventId===m.eventId&&forestQueryMatches(m.placeId,q)).sort(memoryOrder).reverse().slice(0,bound(limit,0,8));
 if(trail)return memories.filter(m=>m.type==="trailSight"&&m.sourceSnapshot?.eventId===m.eventId&&trailQueryMatches(m.slotId,m.phase,q)).sort(memoryOrder).reverse().slice(0,bound(limit,0,8));
 if(residentCurrentPlanQuery(q))return [];
 if(generalConversationRecall(q))return memories.filter(m=>m.type==="playerChat"&&dialogueMemoryEligible(m)).sort(memoryOrder).reverse().slice(0,bound(limit,0,8));
 if(!terms.size&&!book&&!story&&!postcard&&!home)return [];
 const corpus=memories.filter(m=>dialogueMemoryEligible(m)&&(m.type!=="playerChat"||priorConversationQuery(q)||!playerChatIsQuestion(playerChatUtterance(m)))).map(m=>({m,terms:memoryTokens(memorySearchText(m)),status:bookStatus(m)}));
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
function recentMemory(n,limit=3){return retainMemory(n.memory||[]).filter(dialogueMemoryEligible).sort(memoryOrder).reverse().slice(0,bound(limit,0,8))}
function memoryProjection(m){
 const status=bookStatus(m);
 return {eventId:m.eventId,at:m.at,text:dialogueMemoryText(m),type:status?"quest":m.type||"observation",...(status?{questStatus:status}:{}),...(m.type==="story"?{storyId:m.storyId,storyStatus:m.storyStatus}:{}),...(m.type==="friendshipMoment"?{placeId:m.placeId,choice:m.choice}:{}),...(m.type==="gift"?{itemId:m.itemId,quantity:m.quantity,affinityGained:m.affinityGained}:{}),...(["forestVisit","coastVisit"].includes(m.type)?{placeId:m.placeId,weather:m.weather}:{}),...(["orchardRetail","bakeryRetail"].includes(m.type)?{placeId:m.placeId,itemId:m.itemId,quantity:m.quantity,price:m.price}:{}),...(m.type==="gardenSight"?{phase:m.phase,placeId:m.placeId,observedX:m.observedX,observedY:m.observedY,traceStep:m.traceStep}:{}),...(m.type==="trailSight"?{slotId:m.slotId,phase:m.phase,observedX:m.observedX,observedY:m.observedY,traceStep:m.traceStep}:{}),...(m.evidenceIds?.length?{evidenceIds:m.evidenceIds.slice(0,3)}:{})};
}


// Temporal questions have a hard date and evidence-type filter before lexical retrieval.
// Never infer a visit from a departure, a model utterance, or a player's assertion.
function todayRecallIntent(q){
 const t=String(q??"").trim().replace(/[？?。!！]+$/u,"").replace(/\s+/gu,"");
 if(/^(?:请问)?(?:你)?(?:今天|今日)(?:去过(?:哪些|什么)地方|去了(?:哪里|哪儿|哪些地方)|到过(?:哪里|哪儿|哪些地方)|去过哪里)$/.test(t))return "places";
 if(/^(?:请问)?(?:你)?(?:今天|今日)(?:和|跟|与)(?:谁|哪些人|哪位居民)(?:聊过天|聊天了|聊了天|聊过|交流过|交流了|见过|说过话)$/.test(t))return "social";
 if(/^(?:请问)?(?:你)?(?:今天|今日)(?:吃了什么|吃过什么|吃了些什么|用过什么餐)$/.test(t))return "meal";
 if(/^(?:请问)?(?:你)?(?:今天|今日)(?:的)?(?:做了(?:些|哪些)?什么(?:事)?|做了哪些事|经历了什么|有什么经历|生活实况|日记|过得怎么样)$/.test(t))return "activity";
 return null;
}
function todayRecallContext(w,n,q,dayOverride){
 const intent=todayRecallIntent(q);if(!intent)return null;
 const day=dayOverride??Math.floor(w.minute/1440),names=new Map(w.npcs.map(p=>[p.id,p.name])),places=MAP_CONFIG.places,meal=residentNeedView(n).lastMeal,social=residentSocialView(n).lastSocial,rows=[];
 for(const m of retainMemory(n.memory||[])){
  if(!Number.isSafeInteger(m.eventId)||m.eventId<=0||m.eventId>=MEMORY_PERSONAL_EVENT_BASE||!Number.isSafeInteger(m.at)||m.at>w.minute||Math.floor(m.at/1440)!==day)continue;
  const place=Object.hasOwn(places,m.placeId)?places[m.placeId].name:null,snapshot=m.sourceSnapshot?.eventId===m.eventId&&m.sourceSnapshot?.at===m.at;
  let kind="",text="";
  if(m.type==="arrival"&&place&&(!Object.hasOwn(m,"arrivalResidentId")||arrivalProof(m,n.id))){kind="places";text="实际抵达"+place}
  if(m.type==="profession"&&place&&snapshot&&m.professionDay===day){kind="work";text="在"+place+"实际完成"+(dayOverride===undefined?"今日职业活动":professionSpec(n).label)}
  if(m.type==="bakeryRetail"&&n.id==="mi"&&place&&snapshot&&m.quantity===1&&m.price===NPC_BREAD_PRICE){kind="trade";text="在面包坊实际出售一份蜜果面包给旅人，收入 "+m.price+" 星币"}
  if(m.type==="orchardRetail"&&n.id==="qing"&&place&&snapshot&&m.quantity===1&&m.price===NPC_ORCHARD_RETAIL_PRICE){kind="trade";text="在果园实际出售一份星莓给旅人，收入 "+m.price+" 星币"}
  if(m.type==="artistStudy"&&n.id==="hui"&&place&&snapshot){kind="leisure";text="在"+place+"实际写生半小时"}
  if(m.type==="artistPainting"&&n.id==="hui"&&Object.hasOwn(ARTIST_LANDSCAPES,m.placeId)&&place&&snapshot){kind="work";text="在彩云画室完成《"+ARTIST_LANDSCAPES[m.placeId].title+"》"}
  if(m.type==="hobby"&&place&&snapshot){kind="leisure";text="在"+place+"实际完成休闲爱好"}
  if(["forestVisit","coastVisit"].includes(m.type)&&place&&snapshot){kind="leisure";text="在"+place+"实际休闲半小时"}
  if(m.type==="residentFair"&&place&&snapshot){kind="leisure";text="在"+place+"实际参加节庆活动"}
  if(m.type==="chat"&&snapshot&&typeof m.sessionId==="string"){
   const ids=m.sessionId.match(/^social-\d+-([^|]+)\|([^|]+)$/)?.slice(1)||[];
   if(ids.length===2&&ids[0]!==ids[1]&&ids.includes(n.id)&&ids.every(id=>names.has(id))){kind="social";text="与"+names.get(ids.find(id=>id!==n.id))+"完成居民会话"}
  }
  const greeting=greetingProof(m,n.id);
  if(greeting&&names.has(greeting.otherId)){kind="social";text="与"+names.get(greeting.otherId)+(greeting.kind==="harborBreak"?"实际同场休息并短谈":"互相问候")}
  else if(m.type==="greeting"&&snapshot&&social?.kind==="greeting"&&social.eventId===m.eventId&&social.at===m.at&&names.has(social.otherId)&&social.otherId!==n.id){kind="social";text="与"+names.get(social.otherId)+"互相问候"}
  const mealFact=mealProof(m,n.id);
  if(mealFact){kind="meal";text=mealProofText(mealFact)}
  else if(snapshot&&["meal","npcTrade"].includes(m.type)&&meal?.eventId===m.eventId&&meal.at===m.at&&Number.isSafeInteger(meal.gained)&&meal.gained>=0){
   const food=meal.source==="harborCatch"?"自收湾鱼晚餐":meal.source==="home"?(meal.portable===true?"随身简餐":"家中简餐"):meal.source==="orchardFruit"?ITEMS.starberry.name:meal.source==="travelMeal"&&Object.hasOwn(TRAVELER_MEALS,meal.itemId)?ITEMS[meal.itemId].name:["bread","bakerySelf","neighborBread","cafeBread","marketBread"].includes(meal.source)?"蜜果面包":null;
   if(food){kind="meal";text="实际吃了"+food+"，饱腹 +"+meal.gained}
  }
  if(kind&&(intent==="activity"||kind===intent))rows.push({eventId:m.eventId,at:m.at,type:kind,text});
 }
 // The existing bounded archive retains real closed conversations even
 // after individual memories rotate; only actual participants may recall.
 if(intent==="social"||intent==="activity"){
  const seen=new Set(rows.map(r=>r.eventId));
  for(const r of residentSocialArchiveView(w)){
   if(Math.floor(r.at/1440)!==day||r.at>w.minute||seen.has(r.eventId)||r.eventId>=MEMORY_PERSONAL_EVENT_BASE)continue;
   const pair=r.key.split("|");if(pair.length!==2||!pair.includes(n.id)||!pair.every(id=>names.has(id)))continue;
   rows.push({eventId:r.eventId,at:r.at,type:"social",text:"与"+names.get(pair.find(id=>id!==n.id))+"完成居民会话"});seen.add(r.eventId);
  }
 }
 rows.sort((a,b)=>b.at-a.at||b.eventId-a.eventId);
 // In an overview choose distinct activity types first; targeted questions use recency.
 const selected=[],kinds=new Set();
 if(intent==="places")for(const r of rows){if(selected.length>=3)break;if(!selected.some(x=>x.text===r.text))selected.push(r)}
 if(intent==="activity")for(const r of rows){if(!kinds.has(r.type)&&selected.length<3){selected.push(r);kinds.add(r.type)}}
 for(const r of rows){if(selected.length>=3)break;if(!selected.some(x=>x.eventId===r.eventId||(intent==="places"&&x.text===r.text)))selected.push(r)}
 return {day,intent,records:selected.sort((a,b)=>a.at-b.at||a.eventId-b.eventId)};
}
// Resolve explicit past dates relative to the world's calendar, not the
// host clock. The sealed daily journal is a bounded fallback after rotation.
function pastRecallRequest(q){
 const t=dialogueQueryText(q),m=/^(?:请问)?(?:你)?(昨天|昨日|前天|前日|第([1-9]\d{0,5})天)(.+)$/u.exec(t);
 if(!m)return null;
 const intent=todayRecallIntent("今天"+m[3]);if(!intent)return null;const journalOnly=/^(?:的)?日记$/u.test(m[3]);
 return {intent,offset:/^(?:前天|前日)$/.test(m[1])?-2:-1,absolute:m[2]?Number(m[2])-1:null,label:m[1],journalOnly,normalized:"今天"+m[3]};
}
function pastRecallContext(w,n,q){
 const request=pastRecallRequest(q);if(!request)return null;
 const current=Math.floor(w.minute/1440),day=request.absolute??current+request.offset;
 const context={day,intent:request.intent,label:request.label,journalOnly:request.journalOnly,records:[],unavailable:day<0||day>current};
 if(context.unavailable)return context;
 const live=todayRecallContext(w,n,request.normalized,day).records;
 const used=new Set(live.map(r=>r.eventId)),types=new Set(live.map(r=>r.type));
 // Only journal facts from this resident's actual closed day can supplement
 // retained memories. A journal is a digest, not an exhaustive event list.
 const journal=day<current?diaryHistory(n).find(d=>d.day===day&&d.archivedAt>=(day+1)*1440&&d.archivedAt<=w.minute):null;
 const kindMap={profession:"work",chat:"social",npcTrade:"trade",recovery:"rest",arrival:"places"};
 if(request.journalOnly){context.records=(journal?.facts||[]).filter(f=>f.eventId<MEMORY_PERSONAL_EVENT_BASE).map(f=>({eventId:f.eventId,at:f.at,type:kindMap[f.kind],text:f.text,archived:true}));return context;}
 const archived=(journal?.facts||[]).flatMap(f=>{
  if(f.eventId>=MEMORY_PERSONAL_EVENT_BASE||used.has(f.eventId)||!kindMap[f.kind])return [];
  const type=kindMap[f.kind];if(request.intent!=="activity"&&type!==request.intent)return [];
  if(request.intent==="places"&&live.some(r=>f.text==="我实际抵达了"+r.text.slice("实际抵达".length)+"。"))return [];
  return [{eventId:f.eventId,at:f.at,type,text:f.text,archived:true}];
 });
 const records=live.slice();
 if(request.intent==="activity")for(const r of archived)if(records.length<3&&!types.has(r.type)){records.push(r);used.add(r.eventId);types.add(r.type)}
 for(const r of archived)if(records.length<3&&!used.has(r.eventId)){records.push(r);used.add(r.eventId)}
 context.records=records.sort((a,b)=>a.at-b.at||a.eventId-b.eventId);return context;
}

function isValleySketchQuery(q){return /晴岚花坡|远东溪谷|溪谷写生/.test(q)&&/去过|到过|见过|写生|见闻|记得|游览|观察/.test(q)}
// The explicit season or page title narrows this notebook query. An absent
// page is an authoritative absence, not a reason to substitute another season.
function parkSeasonIntent(q){
 const text=typeof q==="string"?q:"",aliases={spring:/春天|春季|春日|春芽/,summer:/夏天|夏季|夏日|绿荫/,autumn:/秋天|秋季|秋日|金叶/,winter:/冬天|冬季|冬日|冬枝/};
 const seasons=Object.keys(aliases).filter(id=>aliases[id].test(text));
 const notebook=/银杏/.test(text)&&(/手记|四季/.test(text)||seasons.length>0||/(?:现在|目前|此刻|当前|正在).*(?:观察|记录|写).*银杏|银杏.*(?:现在|目前|正在).*(?:观察|记录|写)/.test(text))||/春芽|绿荫|金叶|冬枝/.test(text)&&/手记|那(?:一)?页|哪(?:一)?页/.test(text)&&!/春芽花会/.test(text);
 if(!notebook)return null;
 const live=/(?:现在|目前|此刻|当前|正在).*(?:观察|记录|写|在做|在忙|在哪)|正在.*银杏/.test(text)&&!/记得|看到了|看过|见过|写过|记录过|(?:现在|目前).*(?:有几|收录了|已收录)/.test(text);
 return {mode:live?"current":seasons.length?"specific":"overview",seasons:live?[]:seasons};
}
function parkSeasonChatContext(w,n,q){
 if(/银杏见闻分享|银杏手记分享|听过.*银杏手记/.test(q)){
  const seasons={spring:/春天|春季|春日|春芽/,summer:/夏天|夏季|夏日|绿荫/,autumn:/秋天|秋季|秋日|金叶/,winter:/冬天|冬季|冬日|冬枝/},requested=Object.keys(seasons).filter(id=>seasons[id].test(q));
  const shares=parkSeasonShares(w).filter(r=>(n.id==="xi"||r.listenerId===n.id)&&(!requested.length||requested.includes(r.season))).map(r=>({...r,title:PARK_SEASONS[r.season].title,listenerName:w.npcs.find(x=>x.id===r.listenerId).name,role:n.id==="xi"?"speaker":"listener",text:(n.id==="xi"?"我亲历后分享给邻居":"汐舟向我分享，听闻而非亲历")+"银杏手记「"+PARK_SEASONS[r.season].title+"」（原始亲历 #"+r.noteId+"）"}));
  return {mode:"sharing",participant:n.id==="xi"||shares.length>0,records:[],shares,requested:requested.map(season=>({season,title:PARK_SEASONS[season].title})),missing:requested.filter(season=>!shares.some(r=>r.season===season)).map(season=>({season,title:PARK_SEASONS[season].title}))};
 }
 const intent=parkSeasonIntent(q);if(!intent)return null;
 const participant=n.id==="xi",history=participant?parkSeasonHistory(w,n):[],requested=intent.seasons.map(season=>({season,title:PARK_SEASONS[season].title}));
 const selected=intent.mode==="current"?[]:intent.mode==="specific"?history.filter(r=>intent.seasons.includes(r.season)):history;
 const current=participant&&parkSeasonAt(w,n)?"observing":participant&&parkSeasonOpen(w)&&n.destination==="park"&&n.arrivalGoal===MAP_CONFIG.places.park.name+" · "+parkSeasonGoal(climateAt(w.minute).season)?"walking":"inactive";
 return {mode:intent.mode,participant,requested,observedCount:history.length,missing:participant?requested.filter(r=>!selected.some(s=>s.season===r.season)):[],...(intent.mode==="current"?{current,currentSeason:current==="inactive"?null:{season:climateAt(w.minute).season,title:PARK_SEASONS[climateAt(w.minute).season].title}}:{}),records:selected.map(r=>({...r,title:PARK_SEASONS[r.season].title,text:parkSeasonText(n,r.season,r.weather)}))};
}
// Exact friendship-archive retrieval: only this resident's verified closed
// encounters. Never substitute another pair, day, player chat, or old summary.
function friendshipArchiveIntent(q){return /友情纪事|友情记录|关系纪事/.test(String(q??""))}
function friendshipArchiveChatContext(w,n,q){
 if(!friendshipArchiveIntent(q))return null;
 const text=String(q).normalize("NFKC"),dayNow=Math.floor(w.minute/1440)+1;
 const named=(w.npcs||[]).filter(x=>x.id!==n.id&&x.name&&text.includes(String(x.name).normalize("NFKC")));
 const eventIds=[...new Set([...text.matchAll(/#\s*(\d{1,12})/g)].map(m=>Number(m[1])))];
 const cnDay=value=>{const digits={一:1,二:2,两:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};if(Object.hasOwn(digits,value))return digits[value];const m=/^([一二两三四五六七八九])?十([一二两三四五六七八九])?$/.exec(value);return m?(m[1]?digits[m[1]]:1)*10+(m[2]?digits[m[2]]:0):NaN};
 const days=[...new Set([...text.matchAll(/第\s*(\d{1,6}|[一二两三四五六七八九十]{1,3})\s*天/g)].map(m=>/^\d+$/.test(m[1])?Number(m[1]):cnDay(m[1])).concat([...text.matchAll(/今天|昨天|前天/g)].map(m=>dayNow-({今天:0,昨天:1,前天:2}[m[0]]))))];
 const counterpart=named.length===1?{id:named[0].id,name:named[0].name}:null,day=days.length===1&&Number.isFinite(days[0])?days[0]:null,eventId=eventIds.length===1?eventIds[0]:null,latest=/上次|最近一次|最后一次/.test(text);
 const base={residentId:n.id,counterpart,day,eventId,latest,windowDays:SOCIAL_ARCHIVE_DAYS};
 if(named.length>1||days.length>1||days.some(d=>!Number.isFinite(d))||eventIds.length>1)return {...base,status:"ambiguous",records:[],matchedCount:0};
 const explicit=/(?:你|自己)?[和与]([^，,。！？?；;\s]{1,15}?)(?:聊|说|交流|见面)/.exec(text);
 if(explicit&&!named.length)return {...base,status:"unknownResident",records:[],matchedCount:0};
 const archive=Array.isArray(w.relationshipTimeline)?w.relationshipTimeline:residentSocialArchiveView(w);
 const rows=archive.filter(r=>r.key.split("|").includes(n.id)&&(!counterpart||r.key.split("|").includes(counterpart.id))&&(day===null||Math.floor(r.at/1440)+1===day)&&(eventId===null||r.eventId===eventId));
 const records=rows.slice(0,latest?1:3).map(r=>{
  const [a,b]=r.key.split("|"),otherId=a===n.id?b:a,other=w.npcs.find(x=>x.id===otherId),scores=r.scores;
  const gains=scores?(a===n.id?{mineBefore:scores.aBefore,mineAfter:scores.aAfter,otherBefore:scores.bBefore,otherAfter:scores.bAfter}:{mineBefore:scores.bBefore,mineAfter:scores.bAfter,otherBefore:scores.aBefore,otherAfter:scores.aAfter}):null;
  return {eventId:r.eventId,at:r.at,day:Math.floor(r.at/1440)+1,otherId,otherName:other?.name||otherId,place:r.place,topic:r.topic,source:r.source,dialogue:r.dialogue.map(l=>({speaker:l.id===n.id?"self":"other",name:l.name,text:l.text})),gains};
 });
 return {...base,status:records.length?"found":day!==null&&(day<=0||day>dayNow||day<Math.floor(Math.max(0,w.minute-SOCIAL_ARCHIVE_DAYS*1440)/1440)+1)?"outside":"missing",matchedCount:rows.length,records};
}
function friendshipArchiveReply(ctx){
 if(ctx.status==="ambiguous")return {reply:"请一次指定一位居民、一个日期或一条会话编号，我才能准确查找自己的友情纪事。",evidenceIds:[]};
 if(ctx.status==="unknownResident")return {reply:"我无法识别你指定的居民，请输入小镇中另一位居民的准确名字。",evidenceIds:[]};
 if(ctx.status==="outside")return {reply:"这个日期不在近7个游戏日的保留范围内，我无法确认那天的交流。",evidenceIds:[]};
 const filter=[ctx.counterpart?.name,ctx.day!==null?"第"+ctx.day+"天":"",ctx.eventId!==null?"#"+ctx.eventId:""].filter(Boolean).join(" · ");
 if(!ctx.records.length)return {reply:"近7个游戏日的保留纪事中，我没有找到"+(filter?"符合「"+filter+"」的":"")+"本人的实际双向交流记录。未保留不等于没有发生，我不能把其他居民的经历说成自己的回忆。",evidenceIds:[]};
 const delta=r=>r.gains?" 当时我对"+r.otherName+"："+r.gains.mineBefore+"→"+r.gains.mineAfter+"，对方对我："+r.gains.otherBefore+"→"+r.gains.otherAfter+"。":" 当时好感变化没有保留。";
 const desc=r=>clockDisplay(r.at)+"，我和"+r.otherName+"在"+r.place+"交流，话题是「"+r.topic+"」（#"+r.eventId+"）。";
 const r=ctx.records[0];
 if(ctx.records.length===1){
  const self=r.dialogue.find(l=>l.speaker==="self"),other=r.dialogue.find(l=>l.speaker==="other");
  return {reply:desc(r)+"我说："+self.text+" "+r.otherName+"回应："+other.text+delta(r),evidenceIds:[r.eventId]};
 }
 return {reply:ctx.records.map(desc).join(" ")+(ctx.matchedCount>ctx.records.length?" 其余匹配可在友情纪事查看。":"")+delta(r),evidenceIds:ctx.records.map(r=>r.eventId)};
}
function chatMemorySelection(w,n,q){
 if(residentCurrentPlanQuery(q))return {candidates:[],relevantMemories:[],todayActivity:null,currentPlan:true,routineForecast:routineForecastContext(w,n,q)};
 const past=pastRecallContext(w,n,q);if(past)return {candidates:past.records,relevantMemories:past.records,todayActivity:{day:past.day+1,kind:past.intent,retainedOnly:true,historical:true,dateLabel:past.label,unavailable:past.unavailable},pastRecall:true};
 const flowerStudy=flowerStudyRecalls(w,n,q);
 if(flowerStudy)return {candidates:flowerStudy,relevantMemories:flowerStudy,todayActivity:null};

 const starShares=starShareRecalls(w,n,q);
 if(starShares)return {candidates:starShares,relevantMemories:starShares,todayActivity:null};

 if(/九灯观战|合阵观战|旁观九灯|观战棋局/.test(q)){
  const candidates=residentLampHistory(w).filter(r=>r.watcher?.id===n.id).map(r=>({eventId:r.eventId,at:r.at,type:"lampSpectator",text:"我实际在星灯广场原地旁观了"+r.ids.map(id=>w.npcs.find(n=>n.id===id).name).join("和")+"的完整九灯合作；九盏灯全部亮起，我没有参加翻灯（开始 #"+r.startId+"）。"}));
  return {candidates,relevantMemories:candidates,todayActivity:null};
 }

 if(/星莓简食|果园简食/.test(q)){
  const candidates=residentFruitHistory(w).filter(r=>n.id==="qing"||r.buyerId===n.id).map(r=>({eventId:r.eventId,at:r.at,type:"residentFruitMeal",text:(w.npcs.find(x=>x.id===r.buyerId)?.name||"居民")+"在晨露果园实际向青禾支付2星币，购买并食用1份星莓，饱腹"+r.satietyBefore+"→"+r.satietyAfter+"；青禾库存"+r.stockBefore+"→"+r.stockAfter+"。"}));
  return {candidates,relevantMemories:candidates,todayActivity:null};
 }
 const friendshipArchive=friendshipArchiveChatContext(w,n,q);
 if(friendshipArchive){const candidates=friendshipArchive.records.map(r=>({eventId:r.eventId,at:r.at,type:"friendshipArchive",text:"我和"+r.otherName+"在"+r.place+"实际交流："+r.topic+"。"+r.dialogue.map(l=>l.name+"："+l.text).join("；")}));return {candidates,relevantMemories:candidates,todayActivity:null,friendshipArchive}}
 const bakeryLab=bakeryLabChatContext(w,n,q);
 if(bakeryLab){
  const candidates=bakeryLab.records.map(r=>({eventId:r.eventId,at:r.at,type:"bakeryLab",text:"蜜芽与蓝团在面包坊实际共同研方半小时（烘焙职业凭证 #"+r.workId+"，开场 #"+r.startId+"），未产生额外面包或报酬。"}));
  return {candidates,relevantMemories:candidates,todayActivity:null,bakeryLab};
 }

 const parkSeason=parkSeasonChatContext(w,n,q);
 if(parkSeason){
  const candidates=(parkSeason.mode==="sharing"?parkSeason.shares:parkSeason.records).map(r=>({eventId:r.eventId,at:r.at,type:parkSeason.mode==="sharing"?"parkSeasonShare":"parkSeason",text:r.text}));
  return {candidates,relevantMemories:candidates,todayActivity:null,parkSeason};
 }

 const harbor=harborSamplingChatContext(w,n,q);
 if(harbor){
  const allowed=new Set(harbor.completed?.map(r=>r.eventId)||[]),candidates=retrieve(n,q).filter(m=>allowed.has(m.eventId));
  return {candidates,relevantMemories:candidates.map(memoryProjection),todayActivity:null,harborSampling:true};
 }

 if(isValleySketchQuery(q)){
  const v=residentValleyVisit(w,n),candidates=v?[{eventId:v.eventId,at:v.at,type:"valleySketch",text:"绘溪沿合法路线亲自抵达晴岚花坡，连续停留半小时采集写生灵感（计划 #"+v.evidenceIds[0]+"，实际抵达 #"+v.evidenceIds[1]+"）。"}]:[];
  return {candidates,relevantMemories:candidates,todayActivity:null};
 }

 if(/果园气象分享|听过.*果园气象|果园气象见闻/.test(q)){
  const candidates=orchardWeatherShares(w).filter(r=>n.id==="qing"||r.listenerId===n.id).map(r=>({eventId:r.eventId,at:r.at,type:"orchardWeatherShare",text:(n.id==="qing"?"青禾亲自观察后向"+w.npcs.find(x=>x.id===r.listenerId).name+"分享":"青禾向该居民分享，听闻而非亲历")+ORCHARD_WEATHER.find(s=>s.id===r.weather).name+"（实际笔记 #"+r.noteId+"）"}));return {candidates,relevantMemories:candidates,todayActivity:null};
 }
 if(/果园气象|果园天气笔记|果园观察牌/.test(q)){
  const candidates=n.id==="qing"?orchardWeatherHistory(w).map(r=>({eventId:r.eventId,at:r.at,type:"orchardWeather",text:"青禾在完成真实职业工作 #"+r.workId+" 后于晨露果园实际观察半小时："+ORCHARD_WEATHER.find(s=>s.id===r.weather).note})):[];return {candidates,relevantMemories:candidates,todayActivity:null};
 }
 if(/图书馆读报|阅读镇报|读过.*镇报|读报笔记/.test(q)){
  const r=residentLibraryNews(w,n),candidates=r?[{eventId:r.eventId,at:r.at,type:"residentLibraryNews",text:n.name+"在图书馆实际休闲阅读半小时，从镇报 #"+r.issueId+"读到："+postalBulletinHeadline(w,r.fact)+"（报道，不是亲眼所见）"}]:[];
  return {candidates,relevantMemories:candidates,todayActivity:null};
 }

 if(residentAtlasQuery(q)){
  const candidates=n.id==="ye"?residentAtlasHistory(w).map(r=>({eventId:r.eventId,at:r.at,type:"residentAtlasAnnotated",text:"夜铃在观星台实际研读半小时。"+residentAtlasNote(r)+"（公共展板 #"+r.boardId+"；本人星谱 #"+r.ownId+"）"})):[];
  return {candidates,relevantMemories:candidates,todayActivity:null,residentAtlasRecall:true};
 }
 if(/星谱对读|共同星谱|对读星图/.test(q)){
  const candidates=n.id==="ye"?starReadingHistory(w).map(r=>({eventId:r.eventId,at:r.at,type:"starReading",text:"夜铃和旅人在晴夜实地对读各自真实星谱「"+STAR_CHARTS.find(s=>s.id===r.id).title+"」（旅人 #"+r.playerChartId+"，夜铃 #"+r.residentChartId+"）"})):[];return {candidates,relevantMemories:candidates,todayActivity:null};
 }
 if(/夜铃星谱|观星笔记|星图夜记|星谱记录/.test(q)){
  const candidates=n.id==="ye"?residentStarNotebook(w).map(r=>({eventId:r.eventId,at:r.at,type:"residentStarObserved",text:"夜铃在观星台实际晴夜研读半小时，记录了《"+STAR_CHARTS.find(s=>s.id===r.id).title+"》星图。"})):[];
  return {candidates,relevantMemories:candidates,todayActivity:null};
 }

 if(/画展感想|画作反馈|艺术交流|对.*画.*感想|谁.*画.*建议/.test(q)){
  const candidates=artistFeedbackHistory(w).filter(r=>n.id==="hui"||r.npcId===n.id).slice(-8).map(r=>({eventId:r.eventId,at:r.at,type:"artFeedback",text:(w.npcs.find(v=>v.id===r.npcId)?.name||"居民")+"向绘溪实际分享："+r.lines[0].text+"（观画 #"+r.visitId+"、展出 #"+r.exhibitId+"）"}));
  return {candidates,relevantMemories:candidates,todayActivity:null};
 }

 if(/看过.*画|观画经历|居民观画|画廊访客/.test(q)){
  const exhibits=artistExhibitHistory(w),visits=n.id==="hui"?(w.npcs||[]).flatMap(v=>residentArtVisits(w,v,exhibits)):residentArtVisits(w,n,exhibits);
  const candidates=visits.sort((a,b)=>b.at-a.at||b.eventId-a.eventId).slice(0,8).map(v=>({eventId:v.eventId,at:v.at,type:"residentArtViewed",text:(w.npcs.find(n=>n.id===v.npcId)?.name||"居民")+"实际在晨曦集市观赏《"+ARTIST_LANDSCAPES[v.place].title+"》（展画 #"+v.exhibitId+"）"}));
  return {candidates,relevantMemories:candidates,todayActivity:null};
 }

 if(/代售反馈|面包反馈|面包售后/.test(q)){
  const candidates=["lan","mi"].includes(n.id)?cafeFeedbackHistory(w).map(r=>({eventId:r.eventId,at:r.at,type:"cafeFeedback",text:"蓝团与蜜芽实际反馈真实面包代售，送达 #"+r.deliveryId+"，"+w.npcs.find(x=>x.id===r.buyerId).name+"实际购买用餐 #"+r.saleId+"；蓝团听取售出结果，并非亲眼目击交易。"})):[];return {candidates,relevantMemories:candidates,todayActivity:null};
 }
 if(/工具回访|工坊回访|维修反馈/.test(q)){
  const candidates=workshopFollowupHistory(w).filter(r=>n.id==="shi"||r.npcId===n.id).map(r=>({eventId:r.eventId,at:r.at,type:"workshopFollowup",text:(w.npcs.find(x=>x.id===r.npcId)?.name||"居民")+"实际对砾石反馈已在职业工作中使用"+WORKSHOP_REPAIRS[r.npcId].tool+"（交接 #"+r.handoffId+"，实际使用 #"+r.useId+"）。"}));
  return {candidates,relevantMemories:candidates,todayActivity:null};
 }
 if(/工坊修理|修好的工具|修理记录|修理工具/.test(q)){
  const rows=workshopRepairHistory(w).filter(r=>n.id==="shi"||r.npcId===n.id),candidates=rows.flatMap(r=>{
   const name=w.npcs.find(x=>x.id===r.npcId)?.name||r.npcId,tool=WORKSHOP_REPAIRS[r.npcId].tool;
   return [{eventId:r.handoff.eventId,at:r.handoff.at,text:"砾石实际把修好的"+tool+"交给"+name+"（工坊工作 #"+r.work.eventId+"）",type:"workshopRepair"},...(r.use?[{eventId:r.use.eventId,at:r.use.at,text:name+"在实际完成的职业工作中使用了"+tool+"（交接 #"+r.handoff.eventId+"）",type:"workshopRepair"}]:[])];
  });return {candidates,relevantMemories:candidates,todayActivity:null};
 }
 const today=todayRecallContext(w,n,q);
 if(today)return {candidates:today.records,relevantMemories:today.records,todayActivity:{day:today.day+1,kind:today.intent,retainedOnly:true}};
 const candidates=retrieve(n,q);return {candidates,relevantMemories:candidates.map(memoryProjection),todayActivity:null,gardenRecall:isGardenSightQuery(q)};
}
