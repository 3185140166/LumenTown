// Stateless, opt-in content-addressing of large snapshot sections. A digest is
// only a transfer hint, never an identity, revision, authorization or write guard.
const STATE_SECTIONS=Object.freeze(["npcs","events","npcLedger","residentSocialArchive","relationshipTimeline"]);
const STATE_SECTION_MIN=1024;
const STATE_DIGEST=/^[a-f0-9]{64}$/;
const STATE_SECTIONS_HEADER="x-lumen-state-sections";
function parseStateSectionsHeader(raw){
 if(typeof raw!=="string"||raw.length>1024)return null;
 try{const parsed=JSON.parse(raw);return parsed&&typeof parsed==="object"&&!Array.isArray(parsed)?parsed:null}catch{return null}
}
async function stateSectionDigest(text){
 const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
}
async function prepareStateSections(world){
 // Snapshot immutable strings for just this request; no cache survives an
 // account/world switch, no localStorage and no assumption of object identity.
 if(!globalThis.crypto?.subtle||!world)return null;
 try{
  const entries=await Promise.all(STATE_SECTIONS.filter(k=>Object.hasOwn(world,k)).map(async k=>{
   const text=JSON.stringify(world[k]);return text&&text.length>=STATE_SECTION_MIN?[k,{text,digest:await stateSectionDigest(text)}]:null;
  }));
  const sections=Object.fromEntries(entries.filter(Boolean));
  if(!Object.keys(sections).length)return null;
  return {sections,have:Object.fromEntries(Object.entries(sections).map(([k,v])=>[k,v.digest]))};
 }catch{return null}
}
async function compactStateResponse(result,have){
 // Always start from the fresh, already authorized per-account projection.
 // Only a fixed allowlist is eligible, and omitted content must match bytes.
 if(!result?.world||!have||typeof have!=="object"||Array.isArray(have)||!globalThis.crypto?.subtle)return result;
 try{
  const keys=await Promise.all(STATE_SECTIONS.filter(k=>Object.hasOwn(have,k)&&typeof have[k]==="string"&&STATE_DIGEST.test(have[k])&&Object.hasOwn(result.world,k)).map(async k=>{
   const text=JSON.stringify(result.world[k]);return text&&text.length>=STATE_SECTION_MIN&&await stateSectionDigest(text)===have[k]?k:null;
  }));
  const omitted=keys.filter(Boolean);if(!omitted.length)return result;
  const world={...result.world};for(const k of omitted)delete world[k];
  return {...result,world,stateOmitted:omitted};
 }catch{return result}
}
function expandStateResponse(result,base,worldMode){
 if(!Object.hasOwn(result||{},"stateOmitted"))return result;
 if(!base||result.worldMode!==worldMode||!result.world||!Array.isArray(result.stateOmitted)||!result.stateOmitted.length||result.stateOmitted.length>STATE_SECTIONS.length)throw Error("存档增量响应无效");
 const world={...result.world},seen=new Set();
 for(const k of result.stateOmitted){
  if(!STATE_SECTIONS.includes(k)||seen.has(k)||Object.hasOwn(world,k)||!Object.hasOwn(base.sections,k))throw Error("存档增量响应无效");
  seen.add(k);world[k]=JSON.parse(base.sections[k].text);
 }
 return {...result,world};
}
