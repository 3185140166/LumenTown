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
function ownAffinityView(w){return (w?.npcs||[]).map(n=>({id:n.id,name:n.name,score:relationScore(n.relationships?.player)})).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))}


// Independent social satisfaction, not relationship strength or mood.
// Legacy residents receive a prospective default; no invented past chats.
const SOCIAL_NEED_INITIAL=90,SOCIAL_NEED_LOW=35;
function residentSocialLevel(n){return Number.isSafeInteger(n?.socialLevel)?Math.max(0,Math.min(100,n.socialLevel)):SOCIAL_NEED_INITIAL}
function residentSocialNeed(n){return residentSocialLevel(n)<=SOCIAL_NEED_LOW}
function residentSocialView(n){
 const level=residentSocialLevel(n),m=n?.lastSocial;
 return {level,needsCompany:level<=SOCIAL_NEED_LOW,lastSocial:m&&Number.isSafeInteger(m.eventId)&&Number.isFinite(m.at)&&typeof m.otherId==="string"?m:null};
}
function residentSocialDecay(n){return n.action==="rest"?1:["lan","mi","post","hui"].includes(n.id)?2:1}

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
 thanks:Object.freeze({icon:"💚",label:"感谢",marker:"@lumentown:emote:thanks"})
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
