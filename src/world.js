const PLACES = Object.freeze({
  plaza:{name:"星灯广场",x:12,y:10},library:{name:"月影图书馆",x:5,y:7},
  cafe:{name:"云朵咖啡馆",x:19,y:7},garden:{name:"萤火花园",x:18,y:15},
  cottage:{name:"居民小屋",x:5,y:15},pond:{name:"星海池塘",x:12,y:16}
});
const ACTIONS = ["walk","read","work","rest","socialize","wander"];
const NPCS = [
  {id:"bai",name:"白曦",role:"星光龙娘",personality:"银发、紫瞳的小龙娘，温柔、好奇、爱读书，也喜欢和居民分享知识。",color:"#d5b6fa",accent:"#a28ae1",home:"library"},
  {id:"cheng",name:"橙璃",role:"橙发学者",personality:"认真、优雅，有时傲娇。喜欢研究和整理知识，价值观是诚实与秩序。",color:"#f5bc72",accent:"#ae7344",home:"cafe"},
  {id:"lan",name:"蓝团",role:"蓝鲸小厨",personality:"乐观、贪吃、热心。擅长照顾朋友、爱去花园里闲逛。",color:"#95cce9",accent:"#467baf",home:"garden"}
];
const LOCS=Object.keys(PLACES);
const bound=(v,min,max)=>Math.max(min,Math.min(max,v));
const sText=(v,n=180)=>String(v??"").replace(/[\u0000-\u001f]/g," ").trim().slice(0,n);
function clockDisplay(t){return "第"+(Math.floor(t/1440)+1)+"天 "+String(Math.floor((t%1440)/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0")}
function makeNPC(n){let p=PLACES[n.home];return {...n,x:p.x,y:p.y,location:n.home,action:"rest",goal:"开始一天的新生活",mood:75,energy:85,memory:[],relationships:{player:0},chat:[]}}
function initialWorld(){return {schema:1,minute:480,turn:0,player:{x:12,y:12,name:"旅行者",coins:30},npcs:NPCS.map(makeNPC),quest:{status:"available",title:"归还一本星光故事集",from:"bai",to:"cheng"},events:[{id:1,at:480,kind:"world",text:"你终于抵达了星灯小镇。居民们正在准备新的一天。"}],seq:1,socialCooldowns:{},lastDecision:{source:"initial",reason:"新世界已创建"},createdAt:new Date().toISOString()}}
function event(w,kind,text){const e={id:++w.seq,at:w.minute,kind,text:sText(text,300)};w.events.push(e);w.events=w.events.slice(-100);return e}
function remember(n,e,summary){if(n.memory.some(m=>m.eventId===e.id))return;n.memory.push({eventId:e.id,at:e.at,text:sText(summary||e.text,210)});n.memory=n.memory.slice(-40)}
function changeRelationship(n,target,delta){n.relationships[target]=bound((n.relationships[target]||0)+delta,-100,100)}
function retrieve(n,query){const terms=String(query).toLowerCase().match(/[\p{L}\p{N}]{2,}/gu)||[];return n.memory.map((m,i)=>({m,score:terms.reduce((a,t)=>a+(m.text.toLowerCase().includes(t)?3:0),0)+i/(n.memory.length||1)})).sort((a,b)=>b.score-a.score).slice(0,8).map(o=>o.m)}
function publicWorld(w){return w}
function distance(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y)}
function near(w,n){return distance(w.player,n)<=3}
function passable(x,y){if(!Number.isInteger(x)||!Number.isInteger(y)||x<1||x>22||y<1||y>17)return false;const obstacles=[[2,2,8,5],[16,2,22,5],[2,11,7,13],[10,15,14,15]];return !obstacles.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d)}
function pathTo(from,to){if(!passable(to.x,to.y))return null;const queue=[{...from,path:[]}],seen=new Set([from.x+","+from.y]);for(let i=0;i<queue.length;i++){const v=queue[i];if(v.x===to.x&&v.y===to.y)return v.path;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=v.x+dx,y=v.y+dy,k=x+","+y;if(passable(x,y)&&!seen.has(k)){seen.add(k);queue.push({x,y,path:[...v.path,{x,y}]})}}}return null}
function movePlayer(w,data){let x=Number(data.x),y=Number(data.y);if(!passable(x,y))throw Error("无法走到这里");const path=pathTo(w.player,{x,y});if(!path)throw Error("无法到达");w.player.x=x;w.player.y=y;return path}
function questAction(w,npcId){const q=w.quest,n=w.npcs.find(a=>a.id===npcId);if(!n||!near(w,n))throw Error("走到居民身边再完成任务");if(q.status==="available"&&n.id===q.from){q.status="accepted";let e=event(w,"quest","白曦借出《星光故事集》，委托旅行者交给橙璃。");remember(n,e);changeRelationship(n,"player",5);return}
if(q.status==="accepted"&&n.id===q.to){q.status="complete";w.player.coins+=20;const e=event(w,"quest","旅行者把《星光故事集》送给了橙璃，获得 20 星币。");for(const a of w.npcs){remember(a,e,a.id===q.from?"旅行者完成了我委托的送书任务。":a.id===q.to?"旅行者把白曦的《星光故事集》送给了我。":"听说旅行者把《星光故事集》送给了橙璃。");changeRelationship(a,"player",a.id===q.to?15:5)}return}throw Error("这位居民没有可执行的任务")}
function createNPC(w,data){if(w.npcs.length>=6)throw Error("第一版最多六位居民");const name=sText(data.name,15),personality=sText(data.personality,160);if(!name||!personality)throw Error("请填写名字和性格");if(w.npcs.some(n=>n.name===name))throw Error("名字已存在");let n=makeNPC({id:"custom-"+w.seq,name,role:"新居民",personality,color:"#9edb99",accent:"#589d8a",home:"cottage"});w.npcs.push(n);const e=event(w,"world",name+"搬进了小镇。");remember(n,e);return n}
function rulesDecisions(w){return w.npcs.map((n,i)=>{const block=Math.floor(w.minute/60)%24;
let destination=block<7?n.home:block<9?["plaza","garden","cafe"][i%3]:block<12?["library","cafe","garden"][i%3]:block<14?"cafe":block<17?["garden","library","plaza"][i%3]:block<20?"plaza":"cottage";
let action=block<7?"rest":block<9?"wander":block<12?["read","work","wander"][i%3]:block<14?"socialize":block<17?"wander":block<20?"socialize":"rest";
if(n.energy<25){destination="cottage";action="rest"}
return {id:n.id,destination,action,goal:PLACES[destination].name+" · "+({read:"阅读",work:"工作",rest:"休息",socialize:"与朋友相处",wander:"散步"}[action]),say:""} }) }
function normalizeDecisions(w,result){if(!result||!Array.isArray(result.decisions))throw Error("模型返回的行动列表不完整");
const seen=new Set();let arr=[];for(const d of result.decisions){if(!w.npcs.some(n=>n.id===d.id)||seen.has(d.id)||!LOCS.includes(d.destination)||!ACTIONS.includes(d.action))continue;seen.add(d.id);arr.push({id:d.id,destination:d.destination,action:d.action,goal:sText(d.goal,90),say:sText(d.say,120)})}
if(arr.length!==w.npcs.length)throw Error("模型没有返回每位居民的有效计划");return arr}
// At most one conversation per step, with a per-pair cooldown of three turns.
const SOCIAL_COOLDOWN=3;
function pairKey(a,b){return [a,b].sort().join("|")}
function socialPairs(w,turn=w.turn){
 const out=[];const cooldowns=w.socialCooldowns||{};
 for(let i=0;i<w.npcs.length;i++)for(let j=i+1;j<w.npcs.length;j++){
  const a=w.npcs[i],b=w.npcs[j],key=pairKey(a.id,b.id),last=cooldowns[key]??-SOCIAL_COOLDOWN;
  if(distance(a,b)<=2&&a.action!=="rest"&&b.action!=="rest"&&turn-last>=SOCIAL_COOLDOWN)out.push({a,b,key,last});
 }
 return out.sort((x,y)=>x.last-y.last||x.key.localeCompare(y.key));
}
function socialLine(v){return typeof v==="string"?sText(v,60):""}
function ruleExchange(a,b){
 const openings={bai:"今天发现了什么有趣的事？",cheng:"你今天的计划进展如何？",lan:"今天忙些什么呢？记得照顾好自己呀！"};
 const responses={bai:"我想读些新故事，再把有趣的发现记下来。",cheng:"我在整理今天的计划，等会儿想读一读资料。",lan:"我想逛逛花园，再想想朋友们爱吃什么！"};
 return [{id:a.id,text:openings[a.id]||"很高兴在这里遇见你，今天过得怎么样？"},{id:b.id,text:responses[b.id]||"今天想做点自己喜欢的事，有空再聊。"}];
}
function socialExchange(w,proposal,source){
 const pairs=socialPairs(w);if(!pairs.length)return;
 let pair=pairs[0],lines,origin="rule";
 // Optional model text must describe two distinct eligible residents; malformed text never invalidates movement.
 if(source==="ai"&&Array.isArray(proposal)&&proposal.length===2&&proposal.every(l=>l&&typeof l.id==="string"&&socialLine(l.text))){
  const match=pairs.find(p=>proposal[0].id!==proposal[1].id&&proposal.every(l=>l.id===p.a.id||l.id===p.b.id));
  if(match){pair=match;lines=proposal.map(l=>({id:l.id,text:socialLine(l.text)}));origin="ai"}
 }
 const {a,b,key}=pair;lines=lines||ruleExchange(a,b);
 const named=lines.map(l=>({...l,name:l.id===a.id?a.name:b.name}));
 const nearby=LOCS.find(k=>distance(a,PLACES[k])<=2&&distance(b,PLACES[k])<=2);
 const locationLabel=nearby?PLACES[nearby].name:"小镇街道";
 const e=event(w,"social",locationLabel+" · "+named.map(l=>l.name+"：“"+l.text+"”").join(" "));
 e.dialogue=named;e.location=nearby||null;e.locationLabel=locationLabel;e.source=origin;
 w.socialCooldowns={...(w.socialCooldowns||{}),[key]:w.turn};
 for(const n of [a,b]){remember(n,e);changeRelationship(n,n===a?b.id:a.id,2)}
}
// Keep world coordinates authoritative. A half-hour step moves at most five legal tiles.
const NPC_STEP_TILES=5;
function moveNPC(w,n,d,source){
 const continuing=n.destination&&LOCS.includes(n.destination)&&distance(n,PLACES[n.destination])>0;
 // Finish a planned journey rather than repeatedly replacing its destination.
 if(continuing&&!(n.energy<25&&n.destination!=="cottage"))d={id:n.id,destination:n.destination,action:n.arrivalAction,goal:n.arrivalGoal,say:""};
 if(n.energy<25)d={id:n.id,destination:"cottage",action:"rest",goal:"回小屋休息",say:""};
 const p=PLACES[d.destination],route=pathTo(n,p);
 if(route===null)throw Error("居民目的地不可达");
 const wasJourney=n.destination===d.destination;
 const steps=route.slice(0,NPC_STEP_TILES);
 if(steps.length){
  const end=steps[steps.length-1];n.x=end.x;n.y=end.y;
 }
 if(route.length>NPC_STEP_TILES){
  n.destination=d.destination;n.arrivalAction=d.action;n.arrivalGoal=d.goal||p.name;
  n.action="walk";n.goal="前往"+p.name+" · "+n.arrivalGoal;
  if(!wasJourney){const e=event(w,source,n.name+" 出发前往"+p.name);remember(n,e)}
 }else{
  const arrived=n.location!==d.destination||wasJourney;
  n.location=d.destination;n.action=d.action;n.goal=d.goal||p.name;
  delete n.destination;delete n.arrivalAction;delete n.arrivalGoal;
  if(arrived){const e=event(w,source,n.name+" 抵达"+p.name+"："+n.goal);remember(n,e)}
 }
 n.energy=bound(n.energy+(n.action==="rest"?14:-4),0,100);
 n.mood=bound(n.mood+(n.action==="socialize"?4:1),0,100);
 if(d.say){const e=event(w,source,n.name+"：“"+d.say+"”");remember(n,e)}
}
function advance(w,decisions,source,exchange){let plans=normalizeDecisions(w,{decisions});w.minute+=30;w.turn++;
 for(const d of plans)moveNPC(w,w.npcs.find(n=>n.id===d.id),d,source);
socialExchange(w,exchange,source);w.lastDecision={source,reason:source==="ai"?"大模型基于每位居民的个性、最近事件和记忆作出决策。":"规则模拟：按生活作息和体力安排活动。"};return w}
function recordChat(w,n,result,question,source){let answer=sText(result.reply,350);if(!answer)throw Error("没有收到有效回复");const e=event(w,source,n.name+" 与旅行者交谈："+sText(question,100));remember(n,e,"旅行者问我："+question+"；我回答："+answer);n.chat.push({at:w.minute,from:"player",text:sText(question,500)},{at:w.minute,from:n.id,text:answer,source});n.chat=n.chat.slice(-40);changeRelationship(n,"player",2);return answer}
function ruleReply(w,n,q){if(w.quest.status==="complete"&&/书|任务|送|记得/.test(q))return {reply:n.id==="cheng"?"当然！是你把白曦的《星光故事集》送给了我，谢谢你。":"我记得你完成了送书的任务，大家都知道啦！"};if(/书|任务/.test(q))return {reply:n.id==="bai"?"能帮我把《星光故事集》带给橙璃吗？她在云朵咖啡馆附近。":"白曦可能有件事需要你的帮助。"};return {reply:"你好，"+w.player.name+"！我现在"+(n.destination?"正前往"+PLACES[n.destination].name:"在"+PLACES[n.location].name)+"，准备"+n.goal+"。"}}
