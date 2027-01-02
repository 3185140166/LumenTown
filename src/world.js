const PLACES=Object.freeze(MAP_CONFIG.places);
const ACTIONS = ["walk","read","work","rest","socialize","wander"];
const NPCS = [
  {id:"bai",name:"白曦",role:"星光龙娘",personality:"银发、紫瞳的小龙娘，温柔、好奇、爱读书，也喜欢和居民分享知识。",color:"#d5b6fa",accent:"#a28ae1",home:"library"},
  {id:"cheng",name:"橙璃",role:"橙发学者",personality:"认真、优雅，有时傲娇。喜欢研究和整理知识，价值观是诚实与秩序。",color:"#f5bc72",accent:"#ae7344",home:"cafe"},
  {id:"lan",name:"蓝团",role:"蓝鲸小厨",personality:"乐观、贪吃、热心。擅长照顾朋友、爱去花园里闲逛。",color:"#95cce9",accent:"#467baf",home:"garden"},
  {id:"mi",name:"蜜芽",role:"面包师",personality:"热情勤快，喜欢用烘焙照顾大家，清晨开门，常去集市找新食材。",color:"#e4aa88",accent:"#b76546",home:"bakery"},
  {id:"shi",name:"砾石",role:"工坊匠人",personality:"沉稳务实，热爱修理机械和研究新工具，常去集市采购材料。",color:"#9cb7c3",accent:"#465a72",home:"workshop"},
  {id:"qing",name:"青禾",role:"果园养护员",personality:"亲近自然，有耐心，擅长种植，喜欢和朋友分享果实。",color:"#a5d68a",accent:"#457e49",home:"orchard"},
  {id:"xi",name:"汐舟",role:"码头船工",personality:"开朗可靠，熟悉河道，喜欢讲旅行故事，也常去银杏公园散步。",color:"#87b6d7",accent:"#355e8a",home:"harbor"},
  {id:"ye",name:"夜铃",role:"观星员",personality:"安静浪漫，热衷星象与传说，时常记录夜空，午后喜欢去河边散步。",color:"#aea2d9",accent:"#6f5c9f",home:"observatory"},
  {id:"hui",name:"绘溪",role:"小镇画师",personality:"淡粉色贝雷帽，细心而富有想象力。喜欢写生、观察季节色彩，在工坊绘画，也爱和邻居交流作品。",color:"#ebaabf",accent:"#9c5275",home:"workshop"},
  {id:"post",name:"小邮",role:"星灯邮差",personality:"戴金色帽子，背着邮差包，活泼守时。熟悉小镇街道，喜欢整理信件、准时送达，并在咖啡馆听旅行故事。",color:"#f4d47a",accent:"#a66d39",home:"cottage"}
];
const LOCS=Object.keys(PLACES);
const bound=(v,min,max)=>Math.max(min,Math.min(max,v));
const sText=(v,n=180)=>String(v??"").replace(/[\u0000-\u001f]/g," ").trim().slice(0,n);
function clockDisplay(t){return "第"+(Math.floor(t/1440)+1)+"天 "+String(Math.floor((t%1440)/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0")}
function makeNPC(n){let p=PLACES[n.home];return {...n,x:p.x,y:p.y,location:n.home,action:"rest",goal:"开始一天的新生活",mood:75,energy:85,satiety:SATIETY_INITIAL,socialLevel:SOCIAL_NEED_INITIAL,memory:[],relationships:{player:0},chat:[]}}
function initialWorld(){return {schema:3,minute:480,turn:0,player:{x:12,y:12,name:"旅行者",coins:30,inventory:{},fruitErrand:"available"},npcs:NPCS.map(makeNPC),quest:{status:"available",title:"归还一本星光故事集",from:"bai",to:"cheng"},events:[{id:1,at:480,kind:"world",text:"你终于抵达了星灯小镇。居民们正在准备新的一天。"}],seq:1,socialCooldowns:{},lastDecision:{source:"initial",reason:"新世界已创建"},createdAt:new Date().toISOString()}}
// Upgrade only older saves, preserving every existing resident and player-owned field.
function migrateWorld(w){
 if(w.schema>=3)return false;
 const ids=new Set(w.npcs.map(n=>n.id)),names=new Set(w.npcs.map(n=>n.name));let added=[];
 for(const spec of NPCS){
  if(ids.has(spec.id))continue;
  let name=spec.name,i=1;while(names.has(name))name=spec.name+"（"+spec.role+(i++>1?i-1:"")+"）";
  const n=makeNPC({...spec,name});if(!w.player)delete n.relationships.player;w.npcs.push(n);names.add(name);ids.add(n.id);added.push(n);
 }
 if(added.length){const e=event(w,"world",added.map(n=>n.name).join("、")+" 搬进了小镇。");for(const n of added)remember(n,e)}
 w.schema=3;return true;
}
function event(w,kind,text){if(typeof adventurePreserveDefeats==="function")adventurePreserveDefeats(w);const e={id:++w.seq,at:w.minute,kind,text:sText(text,300)};w.events.push(e);w.events=w.events.slice(-100);return e}
function changeRelationship(n,target,delta){n.relationships[target]=bound((n.relationships[target]||0)+delta,-100,100)}
function publicWorld(w){return w}
function distance(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y)}
function near(w,n){return mapResidentDistance(w?.player,n)!==null}
const passable=mapPassable;
function pathTo(from,to){return mapRoute(from,to)}
function residentLampOpenAction(w,data,shared=w){
 if(data.operation!=="open"||residentLampOpen(shared))throw Error("居民合阵棋桌已开放或操作无效。");
 if(!w.player||(mapRoute(w.player,PLACES.plaza)?.length??Infinity)>3)throw Error("请实际走到星灯广场3个合法通行格内。");
 shared.residentLampOpenedAt=shared.minute;return "已开放居民合阵棋桌，等待空闲居民实际自然同场。";
}
function residentLampGameTick(w,previousMinute,traces,before){
 if(!residentLampOpen(w)||w.minute-previousMinute!==30)return;
 const day=Math.floor(w.minute/1440),r=before;
 if(r){
  delete w.residentLampGame;
  const present=r.ids.every((id,i)=>{const n=w.npcs.find(n=>n.id===id),p=r.positions[i],t=traces.get(id);return residentLampAt(w,n)&&n.x===p.x&&n.y===p.y&&t?.length===1&&t[0].x===p.x&&t[0].y===p.y});
  const moves=present&&r.day===day?[...r.moves,...residentLampNextMoves(r.day,r.moves)]:null;
  if(!moves||moves.length!==4||lightPuzzleReplay(day,moves)?.result!=="solved"){
   const e=event(w,"hobby","居民合阵因生活日程或位置变化而结束，未完成九灯。");Object.assign(e,{eventType:"residentLampGameCancelled",npcIds:r.ids,placeId:"plaza",evidenceIds:[r.startId]});return;
  }
  const start=w.events.find(e=>e.id===r.startId&&e.eventType==="residentLampGameStarted"),p=start&&residentLampWatcherRecord(w,r,start),observer=p&&w.npcs.find(n=>n.id===p.id),t=observer&&traces.get(observer.id),watcher=observer&&residentLampWatcherAt(w,observer)&&observer.x===p.x&&observer.y===p.y&&t?.length===1&&t[0].x===p.x&&t[0].y===p.y?p:null;
  const names=r.ids.map(id=>w.npcs.find(n=>n.id===id).name),e=event(w,"hobby",names.join("与")+" 在星灯广场连续空闲合作，轮流完成四次翻灯，九盏灯全部亮起。"+(watcher?observer.name+" 实际在旁停驻半小时，见证了完整合阵。":""));
  Object.assign(e,{eventType:"residentLampGameSolved",npcIds:r.ids,placeId:"plaza",positions:r.positions,moves,evidenceIds:[r.startId],...(watcher?{watcher}:{})});
  w.residentLampHistory=[{ids:r.ids,day,startedAt:r.startedAt,startId:r.startId,positions:r.positions,moves,at:e.at,eventId:e.id,...(watcher?{watcher}:{})},...residentLampHistory(w)].slice(0,7);
  for(const id of r.ids)remember(w.npcs.find(n=>n.id===id),e);
  if(watcher)remember(observer,e,"我实际在星灯广场原地旁观了"+names.join("与")+"的完整九灯合作，见证九盏灯全部亮起；我没有参与翻灯。");return;
 }
 if(w.residentLampGame)delete w.residentLampGame;
 const attempts=w.residentLampLastDay===day?Math.max(1,Number.isInteger(w.residentLampAttempts)?w.residentLampAttempts:1):0;
 if(attempts>=2||attempts&&w.minute-(w.residentLampLastAttemptAt??w.minute)<120||residentLampHistory(w).some(r=>r.day===day)||w.minute%1440>=1410)return;
 const pair=w.npcs.filter(n=>residentLampAt(w,n)).slice(0,2);if(pair.length!==2)return;
 const moves=residentLampNextMoves(day,[]);if(moves.length!==2||lightPuzzleReplay(day,moves)?.result)return;
 const ids=pair.map(n=>n.id),positions=pair.map(n=>({id:n.id,x:n.x,y:n.y})),e=event(w,"hobby",pair.map(n=>n.name).join("与")+" 在星灯广场自然同场休闲，开始合作合阵，各实际翻了一盏灯。");
 const observer=w.npcs.find(n=>!ids.includes(n.id)&&residentLampWatcherAt(w,n)),watcher=observer?{id:observer.id,x:observer.x,y:observer.y}:null;
 Object.assign(e,{eventType:"residentLampGameStarted",npcIds:ids,placeId:"plaza",positions,moves,...(watcher?{watcher}:{})});w.residentLampGame={ids,positions,day,startedAt:w.minute,startId:e.id,moves,...(watcher?{watcher}:{})};w.residentLampLastDay=day;w.residentLampAttempts=attempts+1;w.residentLampLastAttemptAt=w.minute;
}
function lampPatrolAction(w,data){
 const v=lampPatrolView(w),p=w.player;
 if(v.night===null||data.night!==v.night)throw Error("仅19:00至次日04:30前可完成当夜巡灯，请同步当前夜晚。");
 if(v.complete)throw Error("今晚巡灯报告已登记。");
 if(data.operation==="check"){
  const s=v.entries.find(s=>s.id===data.id);if(!s||s.record)throw Error("街灯无效或今晚已经检查。");
  if(!s.ready)throw Error("请实际走到街灯1个合法通行格内。");
  const e=event(w,"explore","旅人夜间实际到达"+s.name+"，检查街灯光晕。");Object.assign(e,{eventType:"lampPatrolChecked",lampId:s.id,night:v.night,playerX:p.x,playerY:p.y});
  p.lampPatrol={night:v.night,checks:[...v.checks,{id:s.id,at:w.minute,eventId:e.id,playerX:p.x,playerY:p.y}]};return "已检查"+s.name+" · "+p.lampPatrol.checks.length+"/3。";
 }
 if(data.operation!=="report"||v.count!==3||!v.reportReady)throw Error("完成当夜三处街灯检查后，请实际回到齿轮工坊3格内登记报告。");
 const e=event(w,"explore","旅人回到齿轮工坊登记了当夜三处街灯巡检报告。");Object.assign(e,{eventType:"lampPatrolReported",night:v.night,playerX:p.x,playerY:p.y,evidenceIds:v.checks.map(r=>r.eventId)});
 p.lampPatrolReports=[{night:v.night,at:w.minute,eventId:e.id,playerX:p.x,playerY:p.y,checks:v.checks},...v.reports].slice(0,7);delete p.lampPatrol;return "当夜三处街灯巡检完成，已登记私人夜巡报告！";
}
function bridgeWalkOpenAction(w,data){
 if(data.operation!=="open"||bridgeWalkOpen(w))throw Error("五桥漫游已经开启或操作无效。");
 w.player.bridgeWalkOpenedAt=w.minute;delete w.player.bridgeWalkPending;return "五桥漫游已开启。实际从一侧桥岸走到另一侧才收录。";
}
function recordBridgeWalk(w,from,path){
 if(!bridgeWalkOpen(w)||!path?.length)return;
 let prev=from,pending=bridgeWalkPending(w,from),rows=bridgeWalkHistory(w);
 if(rows.length===MAP_CONFIG.bridges.length){delete w.player.bridgeWalkPending;return}
 for(const p of path){
  const lane=bridgeWalkLane(p),prior=bridgeWalkLane(prev),inSpan=[21,22].includes(p.y),wasSpan=[21,22].includes(prev.y);
  if(lane>=0&&lane===prior&&inSpan&&!wasSpan&&((prev.y===20&&p.y===21)||(prev.y===23&&p.y===22))){pending={bridge:lane,side:prev.y===20?"north":"south",enteredAt:w.minute,fromX:prev.x,lastX:p.x,lastY:p.y}}
  else if(pending&&wasSpan&&inSpan&&lane===pending.bridge&&prior===lane){pending.lastX=p.x;pending.lastY=p.y}
  else if(pending&&wasSpan&&!inSpan&&lane===pending.bridge&&prior===lane&&[20,23].includes(p.y)){
   const direction=pending.side==="north"?"south":"north",crossed=direction==="south"?p.y===23:p.y===20;
   if(crossed&&!rows.some(r=>r.bridge===lane)){
    const e=event(w,"explore","旅人从"+(direction==="south"?"北岸":"南岸")+"实际走过"+BRIDGE_WALK_NAMES[lane]+"，抵达另一岸。");
    Object.assign(e,{eventType:"bridgeWalkCrossed",bridge:lane,direction,fromX:pending.fromX,toX:p.x});
    rows.push({bridge:lane,direction,at:w.minute,enteredAt:pending.enteredAt,fromX:pending.fromX,toX:p.x,eventId:e.id});
   }
   pending=null;
  }else pending=null;
  prev=p;
 }
 if(rows.length)w.player.bridgeWalkStamps=rows;
 if(pending)w.player.bridgeWalkPending=pending;else delete w.player.bridgeWalkPending;
}
function riverSkipAction(w,data){
 const s=RIVER_SKIP_SITES.find(r=>r.id===data.id),result=riverSkipSimulation(data.id,data.direction,data.style),p=w.player;
 if(!s||!result)throw Error("无效的水漂站点、方向或档位。");
 if(p.x!==s.x||p.y!==s.y||!mapPassable(p.x,p.y))throw Error("请实际站在对应河岸水漂起点格。");
 const best=riverSkipRecord(w,s.id,"best"),e=event(w,"explore","旅人在"+s.name+"完成一次格网水漂："+result.count+"次水花，"+result.score+"分。");
 Object.assign(e,{eventType:"riverSkip",siteId:s.id,direction:data.direction,style:data.style,score:result.score,playerX:p.x,playerY:p.y});
 const r={id:s.id,at:w.minute,eventId:e.id,direction:data.direction,style:data.style,score:result.score,x:p.x,y:p.y};
 // Only bounded current/best receipts are retained; no cumulative spam or reward.
 const saved=Object.fromEntries(RIVER_SKIP_SITES.flatMap(s=>{const l=riverSkipRecord(w,s.id,"last"),b=riverSkipRecord(w,s.id,"best");return l&&b?[[s.id,{last:l,best:b}]]:[]}));
 saved[s.id]={last:r,best:!best||result.score>best.score?r:best};p.riverSkipScores=saved;
 return "实际水花 "+result.count+" 次 · "+result.score+" 分"+(!best||result.score>best.score?" · 新个人最佳！":"。");
}
function eastRunAction(w,data){
 const a=eastRunActive(w),start=MAP_CONFIG.places[EAST_RUN_START],p=w.player;
 if(data.operation==="cancel"){if(!a||data.startId!==a.startId)throw Error("当前没有这轮定向漫跑。");delete p.eastRun;return "已结束本轮，个人最佳成绩保留。"}
 if(data.operation!=="start"||a||p.x!==start.x||p.y!==start.y)throw Error("请实际站在松语泉起点格，且没有未结束的漫跑。");
 const e=event(w,"explore","旅人在松语泉开始东溪定向漫跑。");Object.assign(e,{eventType:"eastRunStarted",placeId:EAST_RUN_START});
 p.eastRun={startedAt:w.minute,startId:e.id,steps:0,checks:[]};return "漫跑开始！三个方向点任选顺序，最后回到松语泉。";
}
function recordEastRun(w,path){
 const a=eastRunActive(w);if(!a||!path?.length)return;
 const p=w.player,start=MAP_CONFIG.places[EAST_RUN_START],best=eastRunResult(w,"eastRunBest"),r={...a,checks:[...a.checks]};
 for(const q of path){
  if(++r.steps>1000000){delete p.eastRun;return}
  const id=EAST_RUN_POINTS.find(id=>q.x===MAP_CONFIG.places[id].x&&q.y===MAP_CONFIG.places[id].y);
  if(id&&!r.checks.some(c=>c.id===id))r.checks.push({id,step:r.steps});
  if(r.checks.length===3&&q.x===start.x&&q.y===start.y){
   const e=event(w,"explore","旅人实际经过三个东溪方向点并返回松语泉，完成 "+r.steps+" 格漫跑。");Object.assign(e,{eventType:"eastRunCompleted",placeId:EAST_RUN_START,steps:r.steps,checks:r.checks,evidenceIds:[r.startId]});
   const result={...r,at:w.minute,eventId:e.id};p.eastRunLast=result;if(!best||r.steps<best.steps)p.eastRunBest=result;delete p.eastRun;return;
  }
 }
 p.eastRun=r;
}
function movePlayer(w,data){let x=Number(data.x),y=Number(data.y);if(!passable(x,y))throw Error("无法走到这里");const from={x:w.player.x,y:w.player.y},path=pathTo(w.player,{x,y});if(!path)throw Error("无法到达");if(path.length){delete w.player.restBench;delete w.player.harborWitnessPending;delete w.player.stationArrival;}w.player.x=x;w.player.y=y;recordBridgeWalk(w,from,path);recordEastRun(w,path);recordWalkAtlas(w,from,path);const adventureMovement=adventureAdvanceMovement(w,path);if(adventureMovement)Object.defineProperty(path,"adventureMovement",{value:adventureMovement});return path}
// A short keyboard batch is atomic: every cell must be legal and adjacent.
function movePlayerPath(w,data,{quick=false}={}){
 if(!Array.isArray(data.steps)||data.steps.length<1||data.steps.length>8)throw Error("移动批次无效");
 const from={x:w.player.x,y:w.player.y};let pos=from;const path=[];
 for(const step of data.steps){
  if(!step||!Number.isInteger(step.x)||!Number.isInteger(step.y)||!passable(step.x,step.y)||distance(pos,step)!==1)throw Error("移动经过了不可通行格");
  pos={x:step.x,y:step.y};path.push(pos);
 }
 delete w.player.restBench;delete w.player.harborWitnessPending;delete w.player.stationArrival;Object.assign(w.player,pos);recordBridgeWalk(w,from,path);recordEastRun(w,path);recordWalkAtlas(w,from,path);const adventureMovement=adventureAdvanceMovement(w,path,{quick});if(adventureMovement)Object.defineProperty(path,"adventureMovement",{value:adventureMovement});return path;
}
// Only an accepted movement ending near a free resident can trigger this.
// Strictly personal, with no need/affinity reward or simulation changes.
function travelerArrivalGreeting(w,from,path){
 if(!path?.length||!from||climateAt(w.minute).night)return null;
 const history=travelerGreetingHistory(w);if(history.length>=3)return null;
 const heard=new Set(history.map(r=>r.npcId)),p=w.player;
 const candidates=w.npcs.filter(n=>!heard.has(n.id)&&travelerGreetingFree(w,n)&&distance(p,n)<=2&&(mapRoute(p,n)?.length??Infinity)<=2&&(mapRoute(from,n)?.length??Infinity)>2);
 candidates.sort((a,b)=>distance(p,a)-distance(p,b)||a.id.localeCompare(b.id));const n=candidates[0];if(!n)return null;
 const line=TRAVELER_GREETING_LINES[n.id]||"你好，旅人！祝你今天愉快。";
 const e=event(w,"encounter",n.name+" 主动向走近的你打招呼："+line);
 Object.assign(e,{eventType:"travelerGreeting",npcId:n.id,playerX:p.x,playerY:p.y,residentX:n.x,residentY:n.y});
 const receipt={npcId:n.id,at:w.minute,eventId:e.id,line};
 p.travelerGreetings=[receipt,...history];remember(n,e,"我遇见实际走近的旅行者，主动问候："+line);
 n.chat.push({at:w.minute,from:n.id,text:line,source:"rule",evidenceIds:[e.id]});n.chat=n.chat.slice(-40);
 return receipt;
}
// Acknowledge only a recent, genuine, still-near walk-up greeting once.
// No affinity, needs, coins, world schedule or provider call are changed.
function travelerGreetingAnswerAction(w,data){
 const r=travelerGreetingAnswerView(w,data.npc),n=w.npcs.find(n=>n.id===data.npc);
 if(!r||r.eventId!==data.eventId||!r.eligible)throw Error("需在问候后30游戏分钟内，走到仍空闲的居民2个合法通行格内回应；每次只回应一次。");
 const reply=TRAVELER_GREETING_ACK[n.id]||"谢谢你的问候，祝你一路愉快。";
 const original=w.events.find(e=>e.id===r.eventId),e=event(w,"encounter","你向"+n.name+"挥手回应："+TRAVELER_GREETING_ANSWER+" "+n.name+"："+reply);
 Object.assign(e,{eventType:"travelerGreetingAnswer",npcId:n.id,evidenceIds:[r.eventId],evidenceSnapshots:[eventSnapshot(original)],playerX:w.player.x,playerY:w.player.y,residentX:n.x,residentY:n.y});
 w.player.travelerGreetings=travelerGreetingHistory(w).map(x=>x.npcId===n.id?{...x,answeredAt:w.minute,answerEventId:e.id}:x);
 remember(n,e,"旅行者实际走近后回应了我的问候："+TRAVELER_GREETING_ANSWER);
 n.chat.push({at:w.minute,from:"player",text:TRAVELER_GREETING_ANSWER,source:"rule",evidenceIds:[e.id,r.eventId]},{at:w.minute,from:n.id,text:reply,source:"rule",evidenceIds:[e.id,r.eventId]});n.chat=n.chat.slice(-40);
 return "已向"+n.name+"挥手回应。"+reply;
}
function travelBookmarkAction(w,data){
 const p=w.player,v=travelBookmarkView(w),records=travelBookmarkHistory(w);
 if(data.operation==="save"){
  if(data.x!==undefined||data.y!==undefined||data.id!==undefined)throw Error("只能收藏旅行者实际当前位置。");
  if(!v.canSave)throw Error(v.here?"这个位置已收藏。":"旅行书签已满或当前位置不可通行。");
  if(data.name!==undefined&&(typeof data.name!=="string"||data.name.length>16||/[\u0000-\u001f]/.test(data.name)))throw Error("书签名称最多16字。");
  const name=sText(data.name,16)||"坐标 "+p.x+","+p.y;
  p.travelBookmarks=[...records,{id:p.x+","+p.y,x:p.x,y:p.y,name,at:w.minute}];return "已收藏当前位置："+name;
 }
 if(data.operation==="remove"){
  const row=records.find(r=>r.id===data.id);if(!row)throw Error("未找到该旅行书签。");
  p.travelBookmarks=records.filter(r=>r.id!==row.id);return "已移除旅行书签："+row.name;
 }
 throw Error("未知旅行书签操作。");
}
function questAction(w,npcId){const q=w.quest,n=w.npcs.find(a=>a.id===npcId);if(!n||!near(w,n))throw Error("走到居民身边再完成任务");if(q.status==="available"&&n.id===q.from){q.status="accepted";let e=event(w,"quest","白曦借出《星光故事集》，委托旅行者交给橙璃。");e.eventType="questAccepted";remember(n,e);changeRelationship(n,"player",5);return}
if(q.status==="accepted"&&n.id===q.to){q.status="complete";w.player.coins+=20;const e=event(w,"quest","旅行者把《星光故事集》送给了橙璃，获得 20 星币。");e.eventType="questCompleted";for(const a of w.npcs){remember(a,e,a.id===q.from?"旅行者完成了我委托的送书任务。":a.id===q.to?"旅行者把白曦的《星光故事集》送给了我。":"听说旅行者把《星光故事集》送给了橙璃。");changeRelationship(a,"player",a.id===q.to?15:5)}return}throw Error("这位居民没有可执行的任务")}
// Persist only the first validated receipt of each life milestone, alongside
// the original successful action in the same authenticated save transaction.
function recordJourneyProof(w,e){
 const next=journeyEventProof(w,e);if(!next)return;
 const current=journeyProofs(w);if(current[next.kind])return;
 w.player.journeyProofs={...current,[next.kind]:next};
}
// Commit discovery only after the action is validated and before inventory changes.
function recordCollection(p,id,count=0,giftedId=null){
 const h=collectionHistory(p);
 if(id&&COLLECTION.some(e=>e.id===id)&&Number.isSafeInteger(count)&&count>0)h.acquired[id]=Math.min(Number.MAX_SAFE_INTEGER,(h.acquired[id]||0)+count);
 if(giftedId&&!h.gifted.includes(giftedId)&&h.gifted.length<13)h.gifted.push(giftedId);
 p.collection=h;
}
// A completed order consumes the actual crafted item once. This is the
// personal market counter, wholly separate from the resident economy.
function marketOrderAction(w,data){
 const v=marketOrderView(w),p=w.player;
 if(data.day!==v.day||data.item!==v.item||data.quantity!==undefined&&data.quantity!==1)throw Error("今日料理订单已经变化，请重新查看。");
 if(v.receipt)throw Error("今日料理订单已完成。");
 if(!v.near)throw Error("请先走到晨曦集市3个可通行格内。");
 if(!v.held||!Number.isSafeInteger(p.coins)||p.coins<0||p.coins>Number.MAX_SAFE_INTEGER-v.price)throw Error("背包没有今日料理或钱包状态无效。");
 const next={...p.inventory};if(next[v.item]===1)delete next[v.item];else next[v.item]--;
 const text="向晨曦集市交付"+ITEMS[v.item].name+" ×1，获得 "+v.price+" 星币。";
 p.inventory=next;p.coins+=v.price;
 const e=event(w,"economy",text);Object.assign(e,{eventType:"marketOrderDelivered",placeId:"market",itemId:v.item,quantity:1,price:v.price});
 p.marketOrders=[{day:v.day,item:v.item,price:v.price,at:e.at,eventId:e.id},...v.history].slice(0,7);recordJourneyProof(w,e);
 return text;
}
// A one-time delivery and shop loop. The legacy book quest is untouched.
function economyAction(w,data){
 const p=w.player,stage=p.fruitErrand||"available",bag=p.inventory||{},op=data.operation;
 const at=place=>{if(distance(p,PLACES[place])>3)throw Error("请先前往"+PLACES[place].name+"柜台附近。")};
 const write=(next,inventory,coins,text)=>{
  recordCollection(p,op==="buy"?"honeyBread":op==="craft"?RECIPES[data.recipe].output:null,op==="buy"?1:op==="craft"?RECIPES[data.recipe].quantity:0);
  p.fruitErrand=next;p.inventory=inventory;p.coins=coins;
  const e=event(w,"economy",text);if(op==="craft"){const recipe=RECIPES[data.recipe];Object.assign(e,{eventType:"recipeCrafted",placeId:data.station===HOUSE.location?HOUSE.location:recipe.place,itemId:recipe.output,quantity:recipe.quantity,...(data.station===HOUSE.location?{stationKind:"homeStove"}:{})});recordHomeStoryCraft(w,e);recordSoupStoryCraft(w,e);}return text;
 };
 if(op==="accept"){
  at("bakery");if(stage!=="available")throw Error("此支线已经接取。");
  return write("accepted",{...bag},p.coins,"接取支线：前往果园领取晨露果篮。");
 }
 if(op==="pickup"){
  at("orchard");if(stage!=="accepted"||bag.fruitBasket)throw Error("当前没有待领取的果篮。");
  return write("carrying",{...bag,fruitBasket:1},p.coins,"在果园领取晨露果篮 ×1，请送回面包房。");
 }
 if(op==="deliver"){
  at("bakery");if(stage!=="carrying"||bag.fruitBasket!==1)throw Error("请先领取委托果篮；奖励只可领取一次。");
  const next={...bag};delete next.fruitBasket;
  return write("complete",next,p.coins+FRUIT_ERRAND.reward,"晨露果篮已交付，获得 "+FRUIT_ERRAND.reward+" 星币！");
 }
 if(op==="buy"){
  if(data.item!=="honeyBread"||(data.quantity!==undefined&&data.quantity!==1))throw Error("商品或购买数量无效。");
  const item=ITEMS.honeyBread;at(item.place);
  const shop=breadShopView(w);if(!shop.near)throw Error("请沿可通行路径走到面包坊柜台3格内。");
  if(!shop.room)throw Error("蜜果面包已达背包上限或背包数量无效。");
  if(!shop.affordable)throw Error("星币不足。");
  return write(stage,{...bag,honeyBread:shop.held+1},p.coins-item.price,"购买蜜果面包 ×1，花费 "+item.price+" 星币。");
 }
 if(op==="craft"){
  if(typeof data.recipe!=="string"||!Object.hasOwn(RECIPES,data.recipe)||(data.quantity!==undefined&&data.quantity!==1))throw Error("配方或制作数量无效。");
  const recipe=RECIPES[data.recipe],item=ITEMS[recipe.output],station=data.station===undefined?recipe.place:data.station;
  if(station!==recipe.place&&(station!==HOUSE.location||recipe.home===false))throw Error("制作地点无效。");
  const home=station===HOUSE.location;
  if(home){
   if(!landmarkNear(p,HOUSE.location))throw Error("请沿可通行路径走到居民小屋3格内。");
   if(!houseView(w).stovePlaced)throw Error("请先在小屋摆放暖炉料理台。");
  }else{
   at(recipe.place);
   if(["tea","cafe","atelier"].includes(recipe.place)&&!landmarkNear(p,recipe.place))throw Error("请沿可通行路径走到"+PLACES[recipe.place].name+"附近。");
  }
  const state=recipeStatus(bag,recipe);
  if(state.missing.length)throw Error("缺少制作原料："+state.missing.map(([id,count])=>ITEMS[id].name+" ×"+count).join("、"));
  if(state.full)throw Error(item.name+"已达背包上限。");
  const next={...bag};for(const [id,needed] of Object.entries(recipe.inputs)){
   next[id]-=needed;if(next[id]===0)delete next[id];
  }
  next[recipe.output]=(next[recipe.output]||0)+recipe.quantity;
  return write(stage,next,p.coins,(home?"在小屋暖炉料理台":"")+recipe.verb+item.name+" ×"+recipe.quantity+"，消耗"+Object.entries(recipe.inputs).map(([id,count])=>ITEMS[id].name+" ×"+count).join("、")+"。");
 }
 if(op==="gift"){
  if(typeof data.item!=="string"||!Object.hasOwn(ITEMS,data.item)||!ITEMS[data.item].gift||(data.quantity!==undefined&&data.quantity!==1))throw Error("赠送商品或数量无效。");
  const n=w.npcs.find(n=>n.id===data.npc),item=ITEMS[data.item];
  if(!n||!near(w,n)||data.item==="moonBouquet"&&(mapRoute(p,n)?.length??Infinity)>3)throw Error("请先走到想赠送礼物的居民附近。");
  const count=bag[data.item]||0;if(count<1)throw Error("背包中没有"+item.name+"。");
  const next={...bag};if(count===1)delete next[data.item];else next[data.item]=count-1;
  const points=giftPoints(n,data.item),favorite=item.favorites?.includes(n.id),before=n.relationships.player||0;changeRelationship(n,"player",points);
  const text="赠送"+n.name+item.name+" ×1"+(favorite?"（喜欢的礼物）":"")+"，好感 +"+(n.relationships.player-before)+"。";
  recordCollection(p,null,0,n.id);p.fruitErrand=stage;p.inventory=next;
  const e=event(w,"economy",text);Object.assign(e,{eventType:"playerGift",npcId:n.id,itemId:data.item,quantity:1,affinityGained:n.relationships.player-before});recordJourneyProof(w,e);
  if(data.item==="windflower"){
   const story=n.id==="qing"?forestStoryView(w):null,completed=story?.status==="complete"&&n.memory.some(m=>m.type==="story"&&m.storyId===story.id&&m.storyStatus==="complete"&&m.eventId===story.completionEventId);
   const reaction=completed?"谢谢你带来风铃花！我们一起完成的育种调查终于开花了。":favorite?"谢谢你带来风铃花！我特别喜欢这个品种。":"谢谢你送来的风铃花，我很喜欢这份心意。";
   if(completed)e.evidenceIds=[story.completionEventId];
   remember(n,e,"旅行者实际赠送我一份风铃花。"+reaction);
   n.chat.push({at:w.minute,from:n.id,text:reaction,source:"rule",evidenceIds:[e.id]});n.chat=n.chat.slice(-40);
   return text+" "+n.name+"："+reaction;
  }
  remember(n,e,"旅行者给我送了一份"+item.name+"。"+(favorite?"这是我喜欢的礼物。":""));return text;
 }
 throw Error("未知商店操作。");
}
// For a public town, shared is the authoritative world and w is only the
// contributor's personal view. No player identity or personal chat is written
// into shared state; public and private receipts occupy distinct event namespaces.
function travelerCompanyAction(w,data,shared=w){
 const own=w.npcs.find(n=>n.id===data.npc),n=shared.npcs.find(n=>n.id===data.npc);
 if(!n||!own)throw Error("居民不存在。");
 // Public player view has the current shared conversation, but server authority
 // comes from the actual shared resident, never from client-supplied values.
 const v=travelerCompanyView({...shared,player:w.player},n);
 if(!v.nearby)throw Error("请先走到居民附近。");
 if(!v.available)throw Error("居民正在移动、休息或交谈，请稍后再来。");
 if(v.served)throw Error("这位居民今日已收到旅人的陪伴问候。");
 if(v.level>SOCIAL_NEED_LOW)throw Error("居民目前不需要陪伴援助。");
 const day=Math.floor(shared.minute/1440);
 n.socialLevel=v.level+v.gain;n.lastTravelerCompanyDay=day;
 const e=event(shared,"company",n.name+" 与一位旅人互相问候，社交满足 +"+v.gain+"。");
 Object.assign(e,{eventType:"travelerCompany",npcId:n.id,socialGained:v.gain,companyDay:day,source:"rule"});
 n.lastSocial={eventId:e.id,at:shared.minute,otherId:"traveler",gained:v.gain,kind:"traveler"};
 remember(n,e,"我和一位旅人互相问候，实际恢复了 "+v.gain+" 点社交满足。");
 const question="你好，今天辛苦了！来和你打个招呼。",reply="谢谢你特意来打招呼。有人记挂着我，感觉好多了！";
 const contribution=event(w,"rule","你与"+own.name+"互相问候，社交满足 +"+v.gain+"。");
 Object.assign(contribution,{eventType:"companyContribution",npcId:own.id,socialGained:v.gain,evidenceIds:[e.id]});
 remember(own,contribution,"旅行者和我互相问候，实际恢复了 "+v.gain+" 点社交满足。");
 own.chat.push({at:w.minute,from:"player",text:question},{at:w.minute,from:own.id,text:reply,source:"rule",evidenceIds:[e.id]});own.chat=own.chat.slice(-40);
 // No currency, affinity farming, movement changes, or modeled chat quota.
 return contribution.text;
}
function shareMealAction(w,data,shared=w){
 const own=w.npcs.find(n=>n.id===data.npc),n=shared.npcs.find(n=>n.id===data.npc),id=data.item;
 if(!n||!own||typeof id!=="string"||!Object.hasOwn(TRAVELER_MEALS,id)||(data.quantity!==undefined&&data.quantity!==1))throw Error("分享餐食或居民无效。");
 const v=shareMealView({...shared,player:w.player},n,id),item=ITEMS[id];
 if(data.mode==="purchase"){
  if(id!=="riverSoup")throw Error("当前仅收购暖湾鱼汤。");
  const purchase=mealPurchaseView({...shared,player:w.player},n);if(!purchase.saleEligible)throw Error(purchase.reason||"当前无法收购。");
  const ledger=npcLedgerDay(shared),stock=residentMarketView(n),day=Math.floor(shared.minute/1440),bag={...w.player.inventory};
  if(--bag[id]===0)delete bag[id];recordCollection(w.player);w.player.inventory=bag;w.player.coins+=purchase.price;
  n.residentMarket={...stock,coins:stock.coins-purchase.price};n.satiety=purchase.satiety+purchase.gain;n.lastTravelerMealDay=day;shared.lastTravelerMealPurchaseDay=day;
  const meal=event(shared,"meal",n.name+" 向一位旅人实付 "+purchase.price+" 星币购买并食用暖湾鱼汤 ×1，饱腹 +"+purchase.gain+"。");
  Object.assign(meal,{eventType:"travelerMeal",npcId:n.id,itemId:id,mealOrigin:"paidTraveler",price:purchase.price,satietyGained:purchase.gain,mealDay:day});
  n.lastMeal={source:"travelMeal",itemId:id,paid:true,price:purchase.price,at:shared.minute,eventId:meal.id,gained:purchase.gain};remember(n,meal);
  recordNPCMarket(shared,meal);ledger.end=npcMarketTotals(shared);progressResidentAspirations(shared,[meal]);
  const receipt="你把暖湾鱼汤 ×1 售给"+n.name+"，居民实际支付 +"+purchase.price+" 星币并用餐（不计入赠礼）。",e=event(w,"economy",receipt);
  Object.assign(e,{eventType:"mealPurchaseReceipt",npcId:n.id,itemId:id,price:purchase.price,satietyGained:purchase.gain,evidenceIds:[meal.id]});
  return receipt;
 }
 if(!v.nearby)throw Error("请走到需要帮助的居民附近。");
 if(!v.stationary)throw Error("请等居民实际停下再分享餐食。");
 if(v.served)throw Error("这位居民今日已收到旅人餐食。");
 if(v.satiety>SATIETY_HUNGRY)throw Error("居民目前不需要餐食。");
 if(!v.held)throw Error("背包中没有"+item.name+"。");
 if(id===SOUP_STORY.item&&soupStoryView(w)?.status==="cooked"&&!postcardNear(w,own))throw Error("暖汤故事需要沿可通行路线真正走到居民3格内，餐食尚未消耗。");
 const day=Math.floor(shared.minute/1440),bag={...w.player.inventory};
 if(--bag[id]===0)delete bag[id];
 n.satiety=v.satiety+v.gain;n.lastTravelerMealDay=day;
 const meal=event(shared,"meal",n.name+" 收到一位旅人分享的"+item.name+" ×1 并实际用餐，饱腹 +"+v.gain+"。");
 Object.assign(meal,{eventType:"travelerMeal",npcId:n.id,itemId:id,satietyGained:v.gain,mealDay:day});
 n.lastMeal={source:"travelMeal",itemId:id,at:shared.minute,eventId:meal.id,gained:v.gain};remember(n,meal);
 progressResidentAspirations(shared,[meal]);
 recordCollection(w.player);w.player.inventory=bag;
 const before=own.relationships.player||0;changeRelationship(own,"player",2);
 const affinity=own.relationships.player-before;
 const text="你给"+own.name+"分享了"+item.name+" ×1，饱腹 +"+v.gain+"，好感 +"+affinity+"。";
 const contribution=event(w,"economy",text);Object.assign(contribution,{eventType:"mealContribution",npcId:own.id,itemId:id,satietyGained:v.gain,evidenceIds:[meal.id]});
 remember(own,contribution,"旅行者给我分享了一份"+item.name+"，我实际吃了，饱腹 +"+v.gain+"。");
 recordSoupStoryShare(w,own,contribution,meal);
 return text;
}
// All money, timing, capacity and range decisions are authoritative.
function farmSeedDryAction(w,data){
 const p=w.player,v=farmSeedView(w),id=data.item,op=data.operation;
 if(typeof id!=="string"||!Object.hasOwn(CROPS,id)||data.quantity!==undefined&&data.quantity!==1)throw Error("留种作物无效。");
 if(!v.near)throw Error("请实际走到晨露果园3个合法通行格内。");
 if(!cropUnlocked(w,id))throw Error("尚未解锁这类作物。");
 if(op==="seedDryStart"){
  if(v.active)throw Error("留种台已有正在晾晒或待收取的作物。");
  const held=collectionCount(p.inventory?.[id]);if(held<1)throw Error("背包中没有可留种作物。");
  if(v.stock[id]>=FARM_SEED_CAP)throw Error("这种种子包已满。");
  recordCollection(p);p.inventory={...p.inventory};if(held===1)delete p.inventory[id];else p.inventory[id]=held-1;
  const e=event(w,"farm","在晨露果园消耗1份"+ITEMS[id].name+"晾晒留种，30游戏分钟后可收取种子包。");
  Object.assign(e,{eventType:"farmSeedDrying",itemId:id,readyAt:w.minute+FARM_SEED_DRY_MINUTES,placeId:"orchard"});
  p.seedDrying={item:id,startedAt:w.minute,readyAt:e.readyAt,eventId:e.id};return e.text;
 }
 if(op==="seedDryCollect"){
  if(!v.active||v.active.item!==id||!v.active.ready||!v.canCollect)throw Error("实际留种尚未完成或种子包已满。");
  p.savedSeeds={...v.stock,[id]:v.stock[id]+1};delete p.seedDrying;
  const e=event(w,"farm","亲手收取"+ITEMS[id].name+"种子包 ×1，可免费播种一块田。");Object.assign(e,{eventType:"farmSeedCollected",itemId:id,placeId:"orchard",evidenceIds:[v.active.eventId]});return e.text;
 }
 throw Error("未知留种操作。");
}
function farmAction(w,data){
 const p=w.player,bag=p.inventory||{},op=data.operation,plotId=data.plot===undefined?"first":data.plot;
 if(["seedDryStart","seedDryCollect"].includes(op))return farmSeedDryAction(w,data);
 if(typeof plotId!=="string"||!Object.hasOwn(FARM_PLOTS,plotId))throw Error("田地无效。");
 const plot=FARM_PLOTS[plotId],crop=cropView(w,plotId),label=plotId==="second"?"第二块田：":"";
 if(op==="studyReview"){
  const v=farmStudyView(w),n=w.npcs.find(a=>a.id==="qing");
  if(v.done)throw Error("农事实习证书已经领取。");
  if(v.count!==2)throw Error("先完成日光萝卜与星莓的真实播种、浇水、收获。");
  if(!n||!v.canReview)throw Error("请沿可通行路线走到青禾3格内。");
  const evidenceIds=FARM_STUDY_REQUIRED.map(id=>v.records.find(r=>r.itemId===id).harvestEventId);
  const e=event(w,"farm","青禾核对了你亲手浇水并收获的日光萝卜与星莓，签发星灯农事实习证书。");
  Object.assign(e,{eventType:"farmStudyCertified",npcId:"qing",evidenceIds});
  p.farmStudyCertificate={eventId:e.id,at:w.minute,evidenceIds};remember(n,e);return e.text;
 }
 if(op==="expand"){
  if(plotId!=="second"||data.quantity!==undefined&&data.quantity!==1)throw Error("开垦目标或数量无效。");
  if(farmPlotUnlocked(w,plotId))throw Error("第二块田已开垦。");
  if(!farmPlotNear(w,plotId))throw Error("请沿可通行路径走到第二块田3格内。");
  if(!Number.isSafeInteger(p.coins)||p.coins<plot.cost)throw Error("星币不足，无法开垦第二块田。");
  p.coins-=plot.cost;p.secondPlot=true;
  const e=event(w,"farm","永久开垦第二块田，花费 "+plot.cost+" 星币。现在可同时种植两块田。");e.eventType="farmExpanded";e.plotId=plotId;return e.text;
 }
 if((op==="plant"||op==="plantSaved"||op==="harvest"||op==="water")&&!farmPlotUnlocked(w,plotId))throw Error("请先开垦第二块田。");
 const id=data.item===undefined?(["harvest","water"].includes(op)?crop.kind||"starberry":"starberry"):data.item;
 if(typeof id!=="string"||!Object.hasOwn(CROPS,id)||(data.quantity!==undefined&&data.quantity!==1))throw Error("种植或售卖数量无效。");
 const spec=CROPS[id],item=ITEMS[id];
 const at=(point,name)=>{if(distance(p,point)>3)throw Error("请先前往"+name+"附近。")};
 const receipt=text=>{event(w,"farm",text);return text};
 if(op==="plant"||op==="plantSaved"){
  if(data.rainWater!==undefined&&typeof data.rainWater!=="boolean")throw Error("接雨种植选项无效。");
  if(!cropUnlocked(w,id))throw Error("请先完成青禾的林间育种计划，解锁风铃花种子。");
  if(!farmPlotNear(w,plotId))throw Error("请先前往"+plot.name+"附近。");if(crop.stage!=="empty")throw Error("田地已有作物，请等待成熟并收获。");
  if(op==="plantSaved"){
   if((mapRoute(p,plot)?.length??Infinity)>3)throw Error("请沿合法通行格走到田地附近。");
   const stock=farmSeedStock(w);if(stock[id]<1)throw Error("没有这种已收取的种子包。");p.savedSeeds={...stock,[id]:stock[id]-1};
  }else{if(!Number.isSafeInteger(p.coins)||p.coins<spec.seedCost)throw Error("星币不足，无法购买种子。");p.coins-=spec.seedCost}
  p[plot.key]={kind:id,plantedAt:w.minute,readyAt:w.minute+spec.growMinutes,...(data.rainWater===true?{rainWater:true}:{})};
  const e=event(w,"farm",label+"播种"+item.name+(op==="plantSaved"?"，使用自留种子包 ×1，不花星币，":"，花费 "+spec.seedCost+" 星币，")+spec.growMinutes+" 游戏分钟后成熟。"+(data.rainWater===true?" 已选择接雨种植：真实降雨半小时后可提前成熟。":""));
  Object.assign(e,{eventType:"farmPlanted",plotId,itemId:id,...(op==="plantSaved"?{seedSource:"saved"}:{}),...(data.rainWater===true?{rainWater:true}:{})});p[plot.key].plantEventId=e.id;return e.text;
 }
 if(op==="water"){
  if((mapRoute(p,plot)?.length??Infinity)>3)throw Error("请沿可通行路线走到田地3格内。");
  if(crop.kind===id&&crop.rainWatered)throw Error("本轮已经由实际雨水浇灌，不能重复提前成熟。");
  if(crop.kind!==id||!crop.canWater)throw Error("需要仍有超过30分钟生长时间且尚未浇水的实际作物。");
  const planted=p[plot.key];p[plot.key]={...planted,wateredAt:w.minute,readyAt:planted.readyAt-30};
  const e=event(w,"farm",label+"为"+item.name+"浇水，提前30游戏分钟成熟。");
  Object.assign(e,{eventType:"farmWatered",plotId,itemId:id,readyAt:p[plot.key].readyAt});p[plot.key].waterEventId=e.id;return e.text;
 }
 if(op==="harvest"){
  if(!farmPlotNear(w,plotId))throw Error("请先前往"+plot.name+"附近。");if(crop.stage==="empty")throw Error("田地没有待收获作物。");
  if(crop.kind!==id)throw Error("实际种植的作物不同。");
  if(crop.stage!=="ready")throw Error(item.name+"尚未成熟。");
  const count=bag[id]||0;if(count+spec.yield>item.max)throw Error("背包"+item.name+"容量不足，请先出售。");
  const planted=p[plot.key];recordCollection(p,id,spec.yield);p.inventory={...bag,[id]:count+spec.yield};delete p[plot.key];
  const e=event(w,"farm",label+"收获"+item.name+" ×"+spec.yield+"，已放入背包。");
  Object.assign(e,{eventType:"farmHarvested",plotId,itemId:id,quantity:spec.yield,...(crop.rainWatered?{rainWateredAt:crop.rainAt,readyAt:crop.readyAt,waterSource:"rain",...(Number.isSafeInteger(planted.plantEventId)&&planted.plantEventId>0&&planted.plantEventId<e.id?{evidenceIds:[planted.plantEventId]}:{})}:{})});
  recordJourneyProof(w,e);
  if(crop.watered&&Number.isSafeInteger(planted.plantEventId)&&Number.isSafeInteger(planted.waterEventId)&&planted.plantEventId<planted.waterEventId&&planted.waterEventId<e.id&&!farmStudyView(w).records.some(r=>r.itemId===id)){
   p.farmStudy={...p.farmStudy,[id]:{itemId:id,plotId,plantedAt:planted.plantedAt,wateredAt:planted.wateredAt,harvestedAt:w.minute,plantEventId:planted.plantEventId,waterEventId:planted.waterEventId,harvestEventId:e.id}};
   e.evidenceIds=[planted.plantEventId,planted.waterEventId];return e.text+" 农事实习手册已收录。";
  }
  return e.text;
 }
 if(op==="sell"){
  at(PLACES[FARM.market],"晨曦集市");const count=bag[id]||0;
  if(count<1)throw Error("背包中没有"+item.name+"。");
  const next={...bag};if(count===1)delete next[id];else next[id]=count-1;
  recordCollection(p);p.inventory=next;p.coins+=item.sellPrice;const e=event(w,"farm","出售"+item.name+" ×1，获得 "+item.sellPrice+" 星币。");Object.assign(e,{eventType:"farmSold",placeId:"market",itemId:id,quantity:1,price:item.sellPrice});recordJourneyProof(w,e);return e.text;
 }
 throw Error("未知农田操作。");
}
// Private board play. It never moves, pays, or reserves a resident in the
// shared world. Each player move and deterministic response commit together.
function starLinkAction(w,data){
 const v=starLinkView(w,data.npc),r=v.record,p=w.player,op=data.operation;
 if(op==="start"){
  if(r?.status==="playing")throw Error("已有进行中的星灯连线，请先完成或结束本局。");
  if(!v.targetId||v.reason)throw Error(v.reason||"请选择居民。");
  const e=event(w,"boardGame","与"+v.targetName+"开始星灯连线。");Object.assign(e,{eventType:"starLinkStarted",npcId:v.targetId});
  p.starLink={id:e.id,npcId:v.targetId,startedAt:w.minute,moves:[]};return "星灯连线开始。你先落星，居民落月。";
 }
 if(!r||r.status!=="playing"||data.game!==r.id)throw Error("当前对局已变化，请重新查看。");
 if(op==="cancel"){delete p.starLink;return "已结束未完成的星灯连线，没有结果或奖励。"}
 if(op!=="move")throw Error("未知星灯连线操作。");
 if(v.reason)throw Error(v.reason);if(data.ply!==r.moves.length)throw Error("棋盘刚刚变化，请重新查看。");
 const cell=data.cell;if(!Number.isInteger(cell)||cell<0||cell>=9||r.cells[cell])throw Error("请选择一个空格。");
 const cells=r.cells.slice(),moves=[...r.moves,cell];cells[cell]="star";
 let result=starLinkResult(cells);
 if(result.status==="playing"){const next=starLinkOpponentMove(cells,r.npcId);cells[next]="moon";moves.push(next);result=starLinkResult(cells)}
 p.starLink={id:r.id,npcId:r.npcId,startedAt:r.startedAt,moves};
 if(result.status==="playing")return "居民已经落月，轮到你了。";
 const n=w.npcs.find(n=>n.id===r.npcId),text=result.status==="win"?"旅行者获胜":result.status==="loss"?n.name+"获胜":"双方平局";
 const e=event(w,"boardGame","旅行者与"+n.name+"完成星灯连线："+text+"。");Object.assign(e,{eventType:"starLinkCompleted",npcId:n.id,result:result.status,evidenceIds:[r.id]});
 p.starLink.completedId=e.id;remember(n,e,"我和旅行者完成了一局星灯连线，"+text+"。");return "星灯连线结束："+text+"！";
}
function fishTourAction(w,data){
 const v=fishTourView(w),n=w.npcs.find(n=>n.id==="xi");
 if(!v.available||!v.near||!n)throw Error("等汐舟实际在码头工作或停下休闲，再沿合法路线走近3格内。");
 if(data.operation==="accept"){
  if(v.status!=="available")throw Error("三水钓鱼巡礼已接取或完成。");
  const e=event(w,"quest","汐舟邀请你完成三水钓鱼巡礼：亲自在池塘、码头、芦苇滩各完成一次指定鱼获。");
  Object.assign(e,{eventType:"fishTourAccepted",npcId:"xi",placeId:n.location});
  w.player.fishTour={acceptedAt:w.minute,acceptedEventId:e.id,records:[]};return "已接取三水钓鱼巡礼，请从现在开始亲自抛竿。";
 }
 if(data.operation!=="finish"||v.status!=="ready"||data.acceptedId!==v.acceptedEventId)throw Error("需要完成三处实际收竿并回访汐舟，奖励仅限一次。");
 const before=n.relationships.player||0;changeRelationship(n,"player",FISH_TOUR.affinity);const gain=n.relationships.player-before;
 w.player.coins+=FISH_TOUR.reward;
 const e=event(w,"quest","你向汐舟分享三处实际钓鱼经历，完成三水钓鱼巡礼，获得"+FISH_TOUR.reward+"星币。");
 Object.assign(e,{eventType:"fishTourCompleted",npcId:"xi",placeId:n.location,evidenceIds:v.records.map(r=>r.eventId),affinityGained:gain,reward:FISH_TOUR.reward});
 w.player.fishTour={...w.player.fishTour,records:v.records,complete:{at:e.at,eventId:e.id,reward:FISH_TOUR.reward,gain,evidenceIds:e.evidenceIds.slice()}};
 remember(n,e,"我和旅人完成了三水钓鱼巡礼：旅人亲自在星海池塘钓到银鱼、月湾码头与月影芦苇滩各钓到鲈鱼。");
 return "三水钓鱼巡礼完成！ +"+FISH_TOUR.reward+" 星币、好感 +"+gain+"，鱼获仍归你。";
}
// Catch and sale are personal transactions; a line cannot be reeled twice.
function fishAction(w,data){
 const p=w.player,bag=p.inventory||{},line=fishingView(w),op=data.operation;
 if(data.quantity!==undefined&&data.quantity!==1)throw Error("钓鱼或售卖数量无效。");
 if(data.bait!==undefined&&(op!=="cast"||data.bait!=="starberry"))throw Error("鱼饵无效。");
 const at=(point,name)=>{if(distance(p,point)>3)throw Error("请先前往"+name+"附近。")};
 const receipt=(text,fields={})=>{const e=Object.assign(event(w,"fish",text),fields);recordJourneyProof(w,e);return text};
 if(op==="cancel"){
  if(line.stage==="idle")throw Error("当前没有鱼线。");
  delete p.fishing;return receipt("已收起鱼线，没有获得鱼。"+(line.bait?"已使用的星莓鱼饵不会返还。":""));
 }
 if(op==="cast"||op==="reel"||op==="release"){
  if(typeof data.spot!=="string"||!Object.hasOwn(FISHING,data.spot))throw Error("钓点无效。");
  const spot=FISHING[data.spot];at(spot,spot.name);
  if(op==="cast"&&line.stage!=="idle")throw Error("已有鱼线，请先收竿或取消。");
  if((op==="reel"||op==="release")&&(line.spot!==data.spot||line.stage!=="ready"))throw Error("此处没有已咬钩的鱼，请等待。");
  const id=op==="cast"?(data.item===undefined?spot.item:data.item):line.item;
  if(typeof id!=="string"||!fishSpotSpec(id,data.spot)||op!=="cast"&&data.item!==undefined&&data.item!==id)throw Error("鱼种无效或与本次鱼线不符。");
  const spec=fishSpotSpec(id,data.spot),item=ITEMS[id],count=bag[id]||0;
  if((id==="summerGlow"||data.spot==="reedbank")&&(mapRoute(p,spot)?.length??Infinity)>3)throw Error("请沿可通行路线走到钓点3格内。");
  if(op==="release"){
   if(!fishReleaseProof(w))throw Error("放流需要新版真实合法抛竿凭证，并在原钓点3个合法通行格内等到咬钩。");
   const raw=p.fishing,rows=fishReleaseHistory(w),first=!rows.some(r=>r.item===id);
   delete p.fishing;
   const text=receipt("你在"+spot.name+"实际收起鱼线并放流"+item.name+"，未获得鱼获。",{eventType:"fishReleased",placeId:data.spot,itemId:id,journalCastId:raw.journalCastId,x:p.x,y:p.y,...(line.bait?{bait:line.bait}:{})});
   if(first)p.fishReleases=[...rows,{spot:data.spot,item:id,castId:raw.journalCastId,castAt:raw.startedAt,readyAt:raw.readyAt,eventId:w.seq,at:w.minute,castX:raw.releaseCast.x,castY:raw.releaseCast.y,x:p.x,y:p.y,...(line.bait?{bait:line.bait}:{})}];
   return text+(first?" 五鱼放流手册 "+p.fishReleases.length+"/5。":" 该鱼种已留存首份纪念。");
  }
  if(count>=item.max)throw Error(item.name+"已达背包上限，请先出售。");
  if(op==="cast"){
   if(!fishAvailableAt(id,w.minute,data.spot))throw Error(item.name+"的出现条件尚未满足："+spec.hint+"。");
   const duration=fishWaitMinutes(id,data.bait);
   if(duration===null)throw Error("这种鱼无需星莓鱼饵。");
   if(data.bait){
    const path=mapRoute(p,spot);if(!path||path.length>3)throw Error("请沿可通行路线走到钓点3格内。");
    const held=bag.starberry;
    if(!Number.isSafeInteger(held)||held<1||held>ITEMS.starberry.max)throw Error("背包没有可用星莓鱼饵。");
    const next={...bag};if(--next.starberry===0)delete next.starberry;recordCollection(p);p.inventory=next;
   }
   p.fishing={spot:data.spot,item:id,startedAt:w.minute,readyAt:w.minute+duration,...(data.bait?{bait:data.bait}:{})};
   const text=receipt("在"+spot.name+"选择"+item.name+"抛竿，"+(data.bait?"使用星莓 ×1 作鱼饵，":"")+duration+" 游戏分钟后咬钩。",{eventType:"fishCast",placeId:data.spot,itemId:id,...(data.bait?{bait:data.bait,baitQuantity:1}:{})});
   p.fishing.journalCastId=w.seq;
   if((mapRoute(p,spot)?.length??Infinity)<=3){p.fishing.releaseCast={x:p.x,y:p.y};Object.assign(w.events.at(-1),{releaseX:p.x,releaseY:p.y});}
   if(p.fishTour){const v=fishTourView(w),entry=v.entries.find(r=>r.spot===data.spot&&r.item===id&&!r.record);if(v.status==="active"&&entry&&(mapRoute(p,spot)?.length??Infinity)<=3){p.fishing.tourCast={acceptedId:v.acceptedEventId,eventId:w.seq,x:p.x,y:p.y};w.events.at(-1).tourAcceptedId=v.acceptedEventId;}}
   return text;
  }
  const rawLine=p.fishing,tourCast=rawLine.tourCast,v=p.fishTour?fishTourView(w):null,castEvent=tourCast?w.events.find(e=>e.id===tourCast.eventId):null;
  const castProof=v?.status==="active"&&tourCast?.acceptedId===v.acceptedEventId&&Number.isSafeInteger(tourCast.eventId)&&tourCast.eventId>v.acceptedEventId&&v.entries.some(r=>r.spot===data.spot&&r.item===id&&!r.record)&&rawLine.startedAt>=v.acceptedAt&&(!castEvent||castEvent.eventType==="fishCast"&&castEvent.placeId===data.spot&&castEvent.itemId===id&&castEvent.at===rawLine.startedAt&&castEvent.tourAcceptedId===v.acceptedEventId)&&(mapRoute({x:tourCast.x,y:tourCast.y},spot)?.length??Infinity)<=3&&(mapRoute(p,spot)?.length??Infinity)<=3;
  const journalCastId=rawLine.journalCastId,journalCast=w.events.find(e=>e.id===journalCastId),journalProof=Number.isSafeInteger(journalCastId)&&journalCastId>0&&journalCastId<=w.seq&&(!journalCast||journalCast.eventType==="fishCast"&&journalCast.placeId===data.spot&&journalCast.itemId===id&&journalCast.at===rawLine.startedAt&&journalCast.bait===line.bait)&&!fishJournalHistory(w).some(r=>r.castId===journalCastId);
  recordCollection(p,id,1);p.inventory={...bag,[id]:count+1};delete p.fishing;
  const text=receipt("钓到"+item.name+" ×1，已放入背包！",{eventType:"fishCaught",placeId:data.spot,itemId:id,quantity:1,...(line.bait?{bait:line.bait}:{}),...(castProof?{tourCastId:tourCast.eventId,tourAcceptedId:v.acceptedEventId}:{}),...(journalProof?{journalCastId}:{})});
  if(journalProof)p.fishJournal=[{spot:data.spot,item:id,castId:journalCastId,castAt:rawLine.startedAt,readyAt:rawLine.readyAt,eventId:w.seq,at:w.minute,...(line.bait?{bait:line.bait}:{})},...fishJournalHistory(w)].slice(0,FISH_JOURNAL_CAP);
  if(castProof){
   const r={spot:data.spot,item:id,castId:tourCast.eventId,castAt:rawLine.startedAt,readyAt:rawLine.readyAt,eventId:w.seq,at:w.minute,castX:tourCast.x,castY:tourCast.y,x:p.x,y:p.y,...(line.bait?{bait:line.bait}:{})};
   p.fishTour={...p.fishTour,records:[...v.records,r]};
   return text+" 三水巡礼 "+p.fishTour.records.length+"/3。";
  }
  return text;
 }
 if(op==="sell"){
  if(typeof data.item!=="string"||!Object.hasOwn(FISH_SPECIES,data.item))throw Error("鱼种无效。");
  at(PLACES.market,"晨曦集市");const count=bag[data.item]||0,item=ITEMS[data.item];
  if(count<1)throw Error("背包中没有"+item.name+"。");
  const next={...bag};if(count===1)delete next[data.item];else next[data.item]=count-1;
  recordCollection(p);p.inventory=next;p.coins+=item.sellPrice;return receipt("出售"+item.name+" ×1，获得 "+item.sellPrice+" 星币。",{eventType:"fishSold",placeId:"market",itemId:data.item,quantity:1,price:item.sellPrice});
 }
 throw Error("未知钓鱼操作。");
}
// An exhibit commits one player's real fish and one world record together;
// contributed ownership is private even for the shared aquarium.
function aquariumDonate(w,data,shared=w){
 const id=data.item,p=w.player;
 if(typeof id!=="string"||!Object.hasOwn(FISH_SPECIES,id)||(data.quantity!==undefined&&data.quantity!==1))throw Error("水族展品或数量无效。");
 const view=aquariumView({...shared,player:p}),entry=view.entries.find(e=>e.id===id);
 if(!view.near)throw Error("请沿可通行路线走到月湾码头展柜3格内。");
 if(entry.record)throw Error("这种鱼已经入驻当前小镇的展柜。");
 if(!entry.held)throw Error("背包中没有可捐赠的"+ITEMS[id].name+"。");
 const next={...p.inventory};if(--next[id]===0)delete next[id];
 const e=event(shared,"aquarium",ITEMS[id].name+" 已由一位旅人捐赠，正式入驻月湾水族展柜。");
 Object.assign(e,{eventType:"aquariumExhibited",placeId:"harbor",itemId:id,quantity:1});
 shared.aquarium=[...view.entries.filter(a=>a.record).map(a=>a.record),{item:id,at:shared.minute,eventId:e.id}];
 const own=event(w,"fish","你捐赠了"+ITEMS[id].name+" ×1，水族展柜永久新增一份展品。");
 Object.assign(own,{eventType:"aquariumContribution",placeId:"harbor",itemId:id,quantity:1,evidenceIds:[e.id]});
 p.aquariumDonations=[...(Array.isArray(p.aquariumDonations)?p.aquariumDonations.filter(r=>r?.item!==id&&Object.hasOwn(FISH_SPECIES,r?.item)):[]).slice(0,Object.keys(FISH_SPECIES).length-1),{item:id,at:shared.minute,eventId:own.id,exhibitEventId:e.id}];
 recordCollection(p);p.inventory=next;
 return own.text;
}
// A public town transfers the actual player's inventory and the single
// world basket together using the dual-revision support transaction.
function travelerBasketAction(w,data,shared){
 if(!shared||shared===w||shared.player||!w.player?.publicId)throw Error("互助篮仅在共享小镇开放。");
 const view=travelerBasketView({...shared,player:w.player}),op=data.operation,id=data.item,p=w.player;
 if(data.day!==view.day||!["deposit","take"].includes(op)||!TRAVELER_BASKET.items.includes(id)||data.quantity!==undefined&&data.quantity!==1)throw Error("互助篮日期、物品或数量无效，请重新查看。");
 if(!view.near)throw Error("请沿可通行道路走到星灯广场互助篮3格内。");
 const entry=view.entries.find(e=>e.id===id),deposit=op==="deposit";
 if(deposit&&view.deposit||!deposit&&view.take)throw Error(deposit?"今日已经存入过一份物品。":"今日已经领取过一份物品。");
 if(deposit&&entry.held<1)throw Error("背包中没有"+ITEMS[id].name+"。");
 if(deposit&&entry.count>=entry.cap)throw Error("该格互助篮已满。");
 if(!deposit&&entry.count<1)throw Error("该物品目前没有库存。");
 if(!deposit&&entry.held>=ITEMS[id].max)throw Error("背包容量不足。");
 const bag={...p.inventory};recordCollection(p); // Preserve prior discovery; moving goods is not another cumulative harvest.
 bag[id]=entry.held+(deposit?-1:1);if(bag[id]===0)delete bag[id];
 shared.travelerBasket={...view.stock,[id]:entry.count+(deposit?1:-1)};
 const verb=deposit?"存入":"领取",e=event(shared,"basket","一位旅人在星灯广场互助篮"+verb+ITEMS[id].name+" ×1。");
 Object.assign(e,{eventType:"travelerBasketTransfer",operation:op,itemId:id,quantity:1,placeId:"plaza"});
 p.inventory=bag;
 const own=event(w,"economy","你在星灯广场互助篮"+verb+ITEMS[id].name+" ×1。");
 Object.assign(own,{eventType:"travelerBasketReceipt",operation:op,itemId:id,quantity:1,placeId:"plaza",evidenceIds:[e.id]});
 p.basketActivity={day:view.day,...(view.deposit?{deposit:view.deposit}:{}),...(view.take?{take:view.take}:{}),[op]:{item:id,at:shared.minute,eventId:own.id,worldEventId:e.id}};
 return own.text;
}
// Atomic anonymous book recommendation + private reading receipt.
function readerShelfAction(w,data,shared){
 const p=w.player;if(!shared||shared===w||shared.player||!p?.publicId)throw Error("旅人荐书架仅在共享小镇开放。");
 const v=readerShelfView(shared,p),row=v.books.find(b=>b.id===data.book),book=LIBRARY_TRAILS.find(b=>b.id===data.book);
 if(data.operation!=="recommend"||!row||!Object.hasOwn(READER_SHELF_THEMES[book.id],data.theme))throw Error("请选择这册书的固定阅读主题。");
 if(!v.near)throw Error("请实际走到月影图书馆3个可通行格内。");
 if(!row.read||data.returnEventId!==row.returnEventId)throw Error("请先完成这册书的借阅、实地阅读与归还。");
 if(row.mine||row.complete)throw Error(row.mine?"你已经推荐过这一册。":"这一册已经由两位不同旅人推荐完成。");
 const rec=libraryTrailView(w).records.find(r=>r.id===book.id),proof=w.events?.find(e=>e.id===rec.returnEventId);
 if(proof&&(proof.eventType!=="libraryBookReturned"||proof.bookId!==rec.id||proof.at!==rec.returnAt||proof.evidenceIds?.[0]!==rec.borrowEventId||proof.evidenceIds?.[1]!==rec.readEventId))throw Error("归还凭证不符，请同步。");
 const rows=readerShelfRecords(shared),count=row.count+1,theme=READER_SHELF_THEMES[book.id][data.theme];
 const e=event(shared,"festival",count===2?"两位不同旅人已经在月影图书馆完成《"+book.title+"》荐书页。":"一位旅人在月影图书馆为《"+book.title+"》留下匿名阅读推荐。");
 Object.assign(e,{eventType:count===2?"readerShelfCompleted":"readerShelfRecommended",bookId:book.id,theme:data.theme,placeId:"library",count,evidenceIds:rows.filter(r=>r.book===book.id).map(r=>r.eventId)});
 shared.readerShelfRecord=[...rows,{book:book.id,theme:data.theme,reader:p.publicId,at:shared.minute,eventId:e.id}];
 const own=event(w,"explore","你在月影图书馆为《"+book.title+"》选择阅读主题「"+theme+"」。");
 Object.assign(own,{eventType:"readerShelfReceipt",bookId:book.id,theme:data.theme,placeId:"library",evidenceIds:[rec.returnEventId,e.id]});
 p.readerShelfNotes={...(p.readerShelfNotes||{}),[book.id]:{theme:data.theme,returnEventId:rec.returnEventId,eventId:own.id,worldEventId:e.id}};
 return count===2?"荐书页已由两位旅人共同完成！":"匿名荐书已登记，等另一位读者完成。";
}
// Different players provide the two real materials. The public record never
// projects contributor identifiers; the receipt belongs only to its owner.
function flowerStandAction(w,data,shared){
 const p=w.player;
 if(!shared||shared===w||shared.player||!p?.publicId)throw Error("月铃花台只在共享小镇开放。");
 const v=flowerStandView(shared,p),slot=v.slots.find(s=>s.item===data.item);
 if(!slot||data.quantity!==undefined&&data.quantity!==1)throw Error("只能贡献一份花束或一枚基座圆石。");
 if(!v.near)throw Error("请先实际走到彩云画室月铃花台3个合法通行格内。");
 if(v.mine||v.complete||slot.filled)throw Error("两种材料须由不同旅人贡献，每种材料只收一份。");
 if(!slot.canDonate)throw Error("背包中没有可用的"+ITEMS[slot.item].name+"。");
 const records=flowerStandRecords(shared),done=records.length===1,e=event(shared,"festival",done?"两位旅人共同完成了彩云画室的月铃花台！":"一位旅人匿名留下"+ITEMS[slot.item].name+"，等待另一位旅人。");
 Object.assign(e,{eventType:done?"flowerStandCompleted":"flowerStandContributed",placeId:"atelier",itemId:slot.item,quantity:1,count:records.length+1,evidenceIds:records.map(r=>r.eventId)});
 shared.flowerStandRecords=[...records,{contributorId:p.publicId,item:slot.item,eventId:e.id,at:shared.minute}];
 recordCollection(p);p.inventory={...p.inventory};if(--p.inventory[slot.item]===0)delete p.inventory[slot.item];
 const own=event(w,"economy","你为月铃花台匿名贡献了"+ITEMS[slot.item].name+" ×1。"+(done?"花台已共同完成。":"等待另一位旅人。"));
 Object.assign(own,{eventType:"flowerStandReceipt",placeId:"atelier",itemId:slot.item,quantity:1,evidenceIds:[e.id]});
 p.flowerStandReceipt={item:slot.item,at:shared.minute,eventId:own.id,worldEventId:e.id};return own.text;
}
// Atomic anonymous permanent mosaic + personal shell debit/receipt.
function coastMosaicAction(w,data,shared){
 const p=w.player;if(!shared||shared===w||shared.player||!p?.publicId)throw Error("潮岸贝壳画仅在共享小镇开放。");
 const v=coastMosaicView(shared,p);if(data.quantity!==undefined&&data.quantity!==1)throw Error("一次只能嵌入一枚潮音贝。");
 if(!v.near)throw Error("请沿合法路线到月影芦苇滩贝壳画3格内。");
 if(v.joined||v.complete)throw Error(v.joined?"你已经留下过一枚潮音贝。":"贝壳画已经由两位旅人共同完成。");
 if(!v.held||!Number.isSafeInteger(p.inventory?.tideShell)||v.held>ITEMS.tideShell.max)throw Error("背包中没有可用的潮音贝。");
 const records=coastMosaicRecords(shared),count=records.length+1;
 const e=event(shared,"festival",count===COAST_MOSAIC.goal?"两位旅人共同完成了南境潮岸贝壳画！":"一位旅人将一枚潮音贝嵌入南境贝壳画，等待另一位旅人。");
 Object.assign(e,{eventType:count===COAST_MOSAIC.goal?"coastMosaicCompleted":"coastMosaicContributed",placeId:COAST_MOSAIC.place,itemId:COAST_MOSAIC.item,quantity:1,count,evidenceIds:records.map(r=>r.eventId)});
 shared.coastMosaicRecord=[...records,{id:p.publicId,at:shared.minute,eventId:e.id}];
 recordCollection(p);p.inventory={...p.inventory};if(--p.inventory.tideShell===0)delete p.inventory.tideShell;
 const own=event(w,"economy",count===COAST_MOSAIC.goal?"你嵌入第二枚潮音贝，共同完成了潮岸贝壳画。":"你嵌入第一枚潮音贝，等待另一位旅人共同完成。");
 Object.assign(own,{eventType:"coastMosaicReceipt",placeId:COAST_MOSAIC.place,itemId:COAST_MOSAIC.item,quantity:1,evidenceIds:[e.id]});
 return own.text;
}
// Atomic public shared garden + personal debit/receipt. All public events
// are anonymous; the harvest enters the basket, never a player's inventory.
function communityGardenAction(w,data,shared){
 const p=w.player;if(!shared||shared===w||shared.player||!p?.publicId)throw Error("公共花圃仅在共享小镇开放。");
 const v=communityGardenView(shared,p),op=data.operation;
 if(data.day!==v.day||!["plant","water","harvest","cancel"].includes(op)||op!=="plant"&&data.plantEventId!==v.plantEventId)throw Error("公共花圃状态已变化，请重新查看。");
 if(!v.near)throw Error("请走到广场公共花圃3个可通行格内。");
 const allowed={plant:v.canPlant,water:v.canWater,harvest:v.canHarvest,cancel:v.canCancel}[op];
 if(!allowed)throw Error(op==="plant"?"今天已播种、花圃未清空或星币不足。":op==="water"?"需另一位旅人给等待浇水的花圃浇水。":op==="cancel"?"仅播种者可在浇水前退回种子费。":"尚未成熟或互助篮星莓格没有两份空位。");
 const q=COMMUNITY_GARDEN.quantity,price=COMMUNITY_GARDEN.cost;
 const messages={plant:"一位旅人在星灯广场公共花圃花费 "+price+" 星币播下星莓，等待另一位旅人浇水。",water:"另一位旅人为公共花圃浇水，星莓开始生长。",harvest:"一位旅人收获公共花圃星莓 ×"+q+"，全部放入广场互助篮。",cancel:"播种旅人在浇水前退回公共花圃的种子，未产生作物。"};
 const e=event(shared,"garden",messages[op]);Object.assign(e,{eventType:{plant:"communityGardenPlanted",water:"communityGardenWatered",harvest:"communityGardenHarvested",cancel:"communityGardenCancelled"}[op],placeId:"plaza",operation:op,...(op!=="plant"?{evidenceIds:[v.plantEventId,...(op==="harvest"?[v.waterEventId]:[])]}:{}),...(op==="harvest"?{itemId:"starberry",quantity:q}:{})});
 if(op==="plant"){shared.communityGardenHarvests=communityGardenHarvestHistory(shared);p.coins-=price;shared.communityGardenRecord={planterId:p.publicId,plantedAt:shared.minute,plantEventId:e.id}}
 else if(op==="water"){Object.assign(shared.communityGardenRecord,{wateredAt:shared.minute,waterEventId:e.id})}
 else if(op==="cancel"){p.coins+=price;Object.assign(shared.communityGardenRecord,{cancelledAt:shared.minute,cancelEventId:e.id})}
 else{shared.travelerBasket={...travelerBasketStock(shared),starberry:v.stock+q};Object.assign(shared.communityGardenRecord,{harvestedAt:shared.minute,harvestEventId:e.id});shared.communityGardenHarvests=communityGardenHarvestHistory(shared);residentGardenHarvestWitness(shared)}
 const own=event(w,"economy",{plant:"你播下公共星莓，支付 "+price+" 星币。",water:"你为公共星莓浇水，90游戏分钟后成熟。",harvest:"你采收了 "+q+" 份公共星莓，已全部放进互助篮。",cancel:"你退回种子费 "+price+" 星币，今日不再播种。"}[op]);
 Object.assign(own,{eventType:"communityGardenReceipt",placeId:"plaza",operation:op,evidenceIds:[e.id]});
 p.gardenReceipts=gardenPrivateReceipts(p,shared.minute);
 p.gardenReceipt={operation:op,eventId:own.id,at:shared.minute,worldEventId:e.id};
 p.gardenReceipts=gardenPrivateReceipts(p,shared.minute);
 return own.text;
}
// Exactly one unplaced, actually owned lantern becomes one permanent
// anonymous world fixture. Shared and personal records commit atomically.
function trailInstall(w,data,shared=w){
 const id=data.slot,p=w.player;
 if(typeof id!=="string"||!Object.hasOwn(TRAIL_SLOTS,id)||(data.quantity!==undefined&&data.quantity!==1))throw Error("灯位或数量无效。");
 const view=trailView({...shared,player:p}),slot=view.entries.find(e=>e.id===id);
 if(!slot.near)throw Error("请沿可通行路线走到灯位3格内。");
 if(slot.record)throw Error("这个灯位已经建成。");
 if(!view.available)throw Error("需要一件尚未摆放的月湾拾光灯，请在工坊制作或收回小屋中的灯。");
 const h=houseView(w);h.owned.riverLantern--;
 p.house={owned:h.owned,placements:h.placements,storage:h.storage};
 const complete=view.count+1===view.total;
 const e=event(shared,"festival","一位旅人为"+slot.name+"捐建了月湾拾光灯。"+(complete?"月湾灯道全部建成！":""));
 Object.assign(e,{eventType:"lanternTrailBuilt",placeId:slot.place,slotId:id,quantity:1,itemId:"riverLantern",trailComplete:complete});
 shared.lanternTrail=[...view.entries.filter(r=>r.record).map(r=>r.record),{slot:id,at:shared.minute,eventId:e.id}];
 const own=event(w,"house","你捐建了"+slot.name+"的月湾拾光灯 ×1，永久照亮灯道。");
 Object.assign(own,{eventType:"lanternTrailContribution",placeId:slot.place,slotId:id,quantity:1,itemId:"riverLantern",evidenceIds:[e.id]});
 p.trailContributions=[...receiptsForTrail(p,view),{slot:id,at:shared.minute,eventId:own.id,buildEventId:e.id}];
 return own.text+(complete?"月湾灯道全部建成！":"");
}
function receiptsForTrail(p,view){
 const records=Array.isArray(p.trailContributions)?p.trailContributions:[];
 return view.entries.filter(r=>r.mine).flatMap(r=>{
  const a=records.find(x=>x?.slot===r.id&&x.buildEventId===r.record.eventId&&x.at===r.record.at&&Number.isSafeInteger(x.eventId)&&x.eventId>0);
  return a?[{slot:r.id,at:a.at,eventId:a.eventId,buildEventId:a.buildEventId}]:[];
 });
}
// A landmark stamp is a private, one-time record of a verified visit. The
// request cannot select an arbitrary coordinate, event ID, reward or time.
function explorationAction(w,data){
 const id=data.place,player=w.player;
 if(typeof id!=="string"||!EXPLORATION_AREAS.some(a=>a.places.includes(id)))throw Error("未知印章地标。");
 if(!landmarkNear(player,id))throw Error("请先沿可通行路线走到"+PLACES[id].name+" 3 格内。");
 const history=explorationHistory(player);
 if(history.some(r=>r.id===id))return "已经收集「"+PLACES[id].name+"」印章。";
 const e=event(w,"explore","旅行者收集了「"+PLACES[id].name+"」的地标印章。");
 Object.assign(e,{eventType:"landmarkVisited",placeId:id});
 player.exploration=[...history,{id,at:w.minute,eventId:e.id}];
 return "已收集「"+PLACES[id].name+"」印章！"+player.exploration.length+"/"+EXPLORATION_AREAS.reduce((sum,a)=>sum+a.places.length,0);
}
// The ordered route records actual visits, not existing passport stamps.
function tourAction(w,data){
 const player=w.player,v=tourView(w),id=data.place;
 if(typeof id!=="string"||!SCENIC_TOUR.stops.some(s=>s.id===id))throw Error("未知漫游站点。");
 if(v.history.some(s=>s.id===id))return "该站已经记录，不会重复发放奖励。";
 if(v.complete||v.next?.id!==id)throw Error("请按漫游路线顺序前往当前站点。");
 if(!landmarkNear(player,id))throw Error("请先沿可通行路线走到"+v.next.name+" 3 格内。");
 const completed=v.count+1===v.total;
 const e=event(w,"tour","旅行者记录了水岸漫游第"+(v.count+1)+"站「"+v.next.name+"」。"+(completed?"漫游完成，获得 "+v.reward+" 星币！":""));
 Object.assign(e,{eventType:completed?"tourCompleted":"tourStopRecorded",placeId:id,tourStage:v.count+1,...(completed?{reward:v.reward,evidenceIds:v.history.map(s=>s.eventId)}:{})});
 player.tour=[...v.history,{id,at:w.minute,eventId:e.id}];
 if(completed)player.coins+=v.reward;
 return completed?"水岸漫游全部完成！获得 "+v.reward+" 星币。":"已记录第 "+(v.count+1)+" / "+v.total+" 站："+v.next.name;
}
function restBenchAction(w,data){
 const p=w.player,v=restBenchView(w),b=typeof data.bench==="string"&&Object.hasOwn(REST_BENCHES,data.bench)?REST_BENCHES[data.bench]:null,op=data.operation;
 if(op==="cancel"){if(!v.active||v.active.startId!==data.startId)throw Error("当前静坐已变化。");delete p.restBench;return "已结束静坐，没有新增纪念。"}
 if(!b||typeof data.bench!=="string")throw Error("长椅无效。");
 if(p.x!==b.x||p.y!==b.y)throw Error("请实际走到长椅所在格。");
 const prior=v.history.find(r=>r.id===b.id);
 if(op==="relax"){
  if(!prior)throw Error("请先完成这张长椅的风景记录。");
  if(v.active)throw Error("已有正在进行的静坐。");
  const e=event(w,"explore","旅行者再次在"+b.name+"坐下小憩。");Object.assign(e,{eventType:"restBenchRelaxed",benchId:b.id,x:b.x,y:b.y,evidenceIds:[prior.eventId]});
  p.restBench={id:b.id,startId:e.id,startedAt:w.minute,relax:true};return "已坐下自由小憩。可以随时起身，不会重复收录。";
 }
 if(prior)throw Error("这处风景已记录。可选择自由小憩。");
 if(op==="start"){
  if(v.active)throw Error("已有正在进行的静坐。");
  const e=event(w,"explore","旅行者坐在"+b.name+"，开始静坐观景。");Object.assign(e,{eventType:"restBenchStarted",benchId:b.id,x:b.x,y:b.y});
  p.restBench={id:b.id,startId:e.id,startedAt:w.minute};return "已坐下。保持当前位置30游戏分钟，再记录风景。";
 }
 if(op!=="finish"||!v.active||v.active.id!==b.id||v.active.startId!==data.startId||!v.active.ready)throw Error("请在长椅连续停留满30游戏分钟，移动会结束静坐。");
 const c=climateAt(w.minute),e=event(w,"explore","旅行者在"+b.name+"连续静坐后记录了风景："+b.note);
 Object.assign(e,{eventType:"restBenchRecorded",benchId:b.id,x:b.x,y:b.y,weather:c.weather,evidenceIds:[v.active.startId]});
 p.restBenchNotes=[...v.history,{id:b.id,x:b.x,y:b.y,startId:v.active.startId,startedAt:v.active.startedAt,at:w.minute,eventId:e.id,weather:c.weather}];delete p.restBench;
 return p.restBenchNotes.length===3?"三处静坐风景已收齐！永久静坐手册。":"已记录「"+b.name+"」风景。";
}
function picnicAction(w,data){
 const p=w.player,v=picnicView(w),b=v.benches.find(r=>r.id===data.bench),id=data.item;
 if(data.operation!=="enjoy"||!b||!PICNIC_ITEMS.includes(id))throw Error("野餐地点或餐点无效。");
 if(b.record)throw Error("这处野餐已收录，不会重复消耗餐点。");
 if(!b.seated||v.active.startId!==data.startId)throw Error("请先实际坐在对应长椅，当前静坐必须保持不变。");
 if(b.status==="weather")throw Error("仅可在同一游戏日晴天或多云的白天野餐。夜晚、雨雪或跨日请等待合适时段重新坐下。");
 if(b.status==="late")throw Error("天黑前来不及野餐，餐点不会消耗；仍可继续静坐记录风景。");
 if(b.status==="wait")throw Error("请连续坐满30游戏分钟再享用。");
 const item=v.held.find(r=>r.id===id);
 if(!b.canEnjoy||!item)throw Error("背包里没有这份餐点。");
 const seat=REST_BENCHES[b.id],c=climateAt(w.minute),after=item.count-1;
 p.inventory={...p.inventory,[id]:after};if(!after)delete p.inventory[id];
 const e=event(w,"explore","旅行者在"+seat.name+"享用"+ITEMS[id].name+" ×1，记录了户外野餐。");
 Object.assign(e,{eventType:"benchPicnic",benchId:b.id,itemId:id,x:seat.x,y:seat.y,weather:c.weather,consumed:1,inventoryBefore:item.count,inventoryAfter:after,evidenceIds:[v.active.startId]});
 p.picnicNotes=[...v.history,{benchId:b.id,itemId:id,x:seat.x,y:seat.y,startId:v.active.startId,eventId:e.id,startedAt:v.active.startedAt,at:e.at,weather:c.weather,relax:v.active.relax===true,before:item.count,after}];
 return p.picnicNotes.length===3?"三处户外野餐手册已收齐！":"已享用"+ITEMS[id].name+"，收录"+seat.name+"野餐。";
}
// Player guesses a landmark, not a client-selected coordinate or reward.
// Wrong guesses and wrong final answers leave all authoritative state intact.
function starRiddleAction(w,data){
 const v=starRiddleView(w),p=w.player;
 if(v.complete)throw Error("星轨寻谜已经完成，不会重复发放奖励。");
 if(data.stage!==v.count)throw Error("星纹线索已经更新，请重新查看。");
 if(data.operation==="inspect"){
  if(v.count>=v.total||typeof data.place!=="string"||!Object.hasOwn(PLACES,data.place))throw Error("没有待调查的线索或地标无效。");
  if(!landmarkNear(p,data.place))throw Error("请先沿可通行路线走到所调查地标3格内。");
  const s=STAR_RIDDLE.stops[v.count];if(data.place!==s.place)throw Error("这里没有当前星纹。再读读谜语，试试另一个地点。");
  const e=event(w,"explore","旅行者在"+PLACES[s.place].name+"解开第"+(v.count+1)+"条星轨线索，找到符文「"+s.glyph+"」。");
  Object.assign(e,{eventType:"starRiddleClue",placeId:s.place,glyph:s.glyph,stage:v.count+1});
  p.starRiddle={records:[...v.history,{place:s.place,glyph:s.glyph,at:w.minute,eventId:e.id}]};
  return e.text+(v.count+1===v.total?" 三枚符文集齐，回星灯广场进行最后的排序。":" 新的谜语已解锁。");
 }
 if(data.operation==="solve"){
  if(v.count!==v.total)throw Error("请先实地找到全部三枚符文。");
  if(!v.nearPlaza)throw Error("请先走到星灯广场3个可通行格内。");
  if(data.answer!==STAR_RIDDLE.answer)throw Error("排列不正确，请再读一次最后的谜语。");
  if(!Number.isSafeInteger(p.coins)||p.coins<0||p.coins>Number.MAX_SAFE_INTEGER-v.reward)throw Error("当前钱包状态无效。");
  const e=event(w,"explore","旅行者在星灯广场解开星轨符文顺序，获得永久星轨证书和 "+v.reward+" 星币。");
  Object.assign(e,{eventType:"starRiddleCompleted",placeId:"plaza",reward:v.reward,evidenceIds:v.history.map(r=>r.eventId)});
  p.starRiddle={records:v.history,completionEventId:e.id,completedAt:w.minute};p.coins+=v.reward;
  return e.text;
 }
 throw Error("未知星轨寻谜操作。");
}
// Borrow at the library, deliberately read at the named landmark, and return.
function libraryTrailAction(w,data){
 const p=w.player,v=libraryTrailView(w),b=v.books.find(b=>b.id===data.id),op=data.operation;
 if(!b||!["borrow","read","return","cancel","discuss"].includes(op))throw Error("未知借阅操作。");
 if(op==="discuss"){
  if(!b.record)throw Error("请先实地阅读并归还这册书。");
  if(b.discussion)throw Error("这册书的阅读交流已经记录。");
  if(data.returnEventId!==b.record.returnEventId)throw Error("归还凭证已变化，请重新同步。");
  if(!b.canDiscuss)throw Error("请等白曦在图书馆且没有休息或交谈，再走到她3个可通行格内。");
  const n=w.npcs.find(n=>n.id==="bai"),before=n.relationships.player||0;changeRelationship(n,"player",2);
  const gain=n.relationships.player-before,e=event(w,"explore","白曦与旅行者在月影图书馆进行阅读交流：《"+b.title+"》。");
  Object.assign(e,{eventType:"libraryBookDiscussed",bookId:b.id,npcId:"bai",placeId:"library",evidenceIds:[b.record.returnEventId],affinityGained:gain});
  p.libraryDiscussions={...Object.fromEntries(v.books.filter(a=>a.discussion).map(a=>[a.id,a.discussion])),[b.id]:{eventId:e.id,returnEventId:b.record.returnEventId,at:w.minute,gain}};
  const {question,reply}=b.discussionTopic;remember(n,e,"我和旅行者进行阅读交流：《"+b.title+"》。"+reply);
  n.chat.push({at:w.minute,from:"player",text:question},{at:w.minute,from:n.id,text:reply,source:"rule",evidenceIds:[e.id]});n.chat=n.chat.slice(-40);
  return "白曦："+reply+"（阅读交流已纪念，好感 +"+gain+"）";
 }
 if(b.record)throw Error("这册书已完成阅读护照，不再重复登记。");
 if(op==="borrow"){
  if(!v.nearLibrary)throw Error("请先到月影图书馆3个可通行格内借阅。");
  if(v.active)throw Error("每次只能借阅一册，请先归还当前书籍。");
  const e=event(w,"explore","旅行者在月影图书馆借阅《"+b.title+"》。");Object.assign(e,{eventType:"libraryBookBorrowed",bookId:b.id,placeId:"library"});
  p.libraryTrail={records:v.records,active:{id:b.id,borrowAt:w.minute,borrowEventId:e.id}};
  return "已借阅《"+b.title+"》，到"+b.placeName+"附近实地阅读。";
 }
 if(!b.active)throw Error("请先借阅这册书。");
 const {phase,...active}=b.active;
 if(op==="read"){
  if(phase==="read")throw Error("已经阅读，请回图书馆归还。");
  if(!b.near)throw Error("请先沿可通行路线走到"+b.placeName+"3格内。");
  const e=event(w,"explore","旅行者在"+b.placeName+"阅读《"+b.title+"》。");Object.assign(e,{eventType:"libraryBookRead",bookId:b.id,placeId:b.place,evidenceIds:[active.borrowEventId]});
  p.libraryTrail={records:v.records,active:{...active,readAt:w.minute,readEventId:e.id}};
  return "已在"+b.placeName+"阅读《"+b.title+"》，可以回图书馆归还。";
 }
 if(!v.nearLibrary)throw Error("请先回到月影图书馆3个可通行格内。");
 if(op==="cancel"){
  if(phase==="read")throw Error("已经阅读，请正常归还以收录阅读护照。");
  p.libraryTrail={records:v.records};return "已归还未读书籍，可重新借阅。";
 }
 if(phase!=="read")throw Error("还没有实地阅读；可取消借阅未读书籍。");
 const e=event(w,"explore","旅行者归还《"+b.title+"》，阅读护照收录一册。");Object.assign(e,{eventType:"libraryBookReturned",bookId:b.id,placeId:"library",evidenceIds:[active.borrowEventId,active.readEventId]});
 p.libraryTrail={records:[...v.records,{...active,returnAt:w.minute,returnEventId:e.id}]};
 return "完成《"+b.title+"》阅读护照 · "+(v.count+1)+"/"+v.total+(v.count+1===v.total?" · 月影读旅人！":"。");
}
function professionWitnessAction(w,data){
 const v=professionWitnessView(w);
 if(data.operation==="review"){
  const r=v.review;
  if(r.record)throw Error("职业访学纪念已完成。");
  if(!r.ready)throw Error("请先收录三位不同居民的实际职业见闻。");
  if(!Array.isArray(data.witnessIds)||data.witnessIds.length!==3||data.witnessIds.some((id,i)=>id!==r.ids[i]))throw Error("职业见闻凭证已变化，请重新同步。");
  if(!r.canReview)throw Error("等橙璃实际抵达空闲活动地点，并走到她3个可通行格内。");
  const n=w.npcs.find(n=>n.id==="cheng"),before=n.relationships.player||0;changeRelationship(n,"player",4);const gain=n.relationships.player-before;
  const e=event(w,"explore","橙璃与旅行者整理了三份真实职业见闻，完成星灯职业访学纪念。");
  Object.assign(e,{eventType:"professionReport",npcId:n.id,placeId:n.location,evidenceIds:r.ids.slice(),affinityGained:gain});
  w.player.professionReport={eventId:e.id,at:w.minute,placeId:n.location,witnessIds:r.ids.slice(),gain};
  const question="我记录了三位居民的职业见闻，能一起整理访学报告吗？",reply=professionReportReply(r);
  remember(n,e,"我与旅行者完成星灯职业访学纪念。"+reply);n.chat.push({at:w.minute,from:"player",text:question},{at:w.minute,from:n.id,text:reply,source:"rule",evidenceIds:[e.id]});n.chat=n.chat.slice(-40);
  return "橙璃：访学报告已完成！职业访学者纪念 · 好感 +"+gain+"。";
 }
 if(data.operation!==undefined&&data.operation!=="observe")throw Error("未知职业见闻操作。");
 const entry=v.entries.find(r=>r.id===data.npc);
 if(!entry)throw Error("未知职业观察对象。");
 if(entry.record)throw Error("这位居民的职业见闻已收录。");
 if(!entry.active)throw Error("居民尚未在真实职业工位活动，请等合适时机。");
 if(!entry.near)throw Error("请沿可通行路径走到居民工位3格内。");
 const n=w.npcs.find(n=>n.id===entry.id),p=PLACES[entry.placeId];
 const e=event(w,"explore","旅行者在"+p.name+"亲眼见到"+n.name+"正在进行"+entry.label+"，记录职业见闻（当时职业进度 "+entry.minutes+"/60 分钟）。");
 Object.assign(e,{eventType:"professionWitnessed",npcId:n.id,placeId:entry.placeId,observedX:p.x,observedY:p.y,professionMinutes:entry.minutes});
 w.player.professionWitness=[...v.records,{npcId:n.id,placeId:entry.placeId,x:p.x,y:p.y,at:w.minute,eventId:e.id,minutes:entry.minutes}];
 return "已收录"+n.name+"的职业见闻 · "+(v.count+1)+"/"+v.total+(v.count+1===v.total?" · 星灯生活观察家！":"。");
}
// Record a real in-game position, weather and clock; no synthetic historical entries.
// Accurate low/high-tide practice rewards only the first complete pair.
function islandChartObserve(w,data){
 const v=islandChartView(w),p=v.points.find(r=>r.id===data.id);
 if(!p||!p.near||p.record||data.minute!==w.minute)throw Error("请在未记录的实际望台格重新同步后观测。");
 const weather=climateAt(w.minute).weather,e=event(w,"nature","旅人在"+p.name+"实际记录岸线海图。");
 Object.assign(e,{eventType:"islandChartObserved",pointId:p.id,x:p.x,y:p.y,weather});
 w.player.islandChartNotes=[...v.records,{id:p.id,x:p.x,y:p.y,at:e.at,weather,eventId:e.id}];
 return "已记录"+p.name+" · "+(v.count+1)+"/2。两处收齐后可到月影图书馆匿名提交。";
}
function islandChartSubmit(w,data,shared=w){
 const v=islandChartView(w),records=ISLAND_CHART_POINTS.map(p=>v.records.find(r=>r.id===p.id));
 if(!v.canSubmit||islandChartBoard(shared)||!records.every(Boolean)||!Array.isArray(data.evidenceIds)||data.evidenceIds.length!==2||!records.every((r,i)=>r.eventId===data.evidenceIds[i])||shared!==w&&(!w.player?.publicId||records.some(r=>r.eventId<1000000000)))throw Error("需完成两个实际岸边记录，亲自到图书馆，且海图尚未提交。");
 const weather=records.map(r=>r.weather),e=event(shared,"nature",islandChartBoardText({weather}));
 Object.assign(e,{eventType:"islandChartPublished",placeId:"library",weather:weather.slice()});
 shared.islandChartBoardRecord={eventId:e.id,at:e.at,weather};
 const own=event(w,"nature","你用自己的两处实地海图记录匿名提交图书馆。");Object.assign(own,{eventType:"islandChartReceipt",placeId:"library",evidenceIds:records.map(r=>r.eventId)});
 w.player.islandChartReceipt={eventId:own.id,at:own.at,boardId:e.id};
 return "海图已匿名入藏月影图书馆；居民需要亲自研读才会产生记忆。";
}
function islandChartReadingCandidates(w){
 const board=islandChartBoard(w);if(!board||board.at>w.minute)return [];
 const old=new Set(islandChartReaders(w).map(r=>r.id)),p=PLACES.library;
 return w.npcs.filter(n=>!old.has(n.id)&&n.x===p.x&&n.y===p.y&&n.location==="library"&&n.action==="read"&&!n.destination&&!n.recovery&&!w.conversation?.participants.some(r=>r.id===n.id)).map(n=>({id:n.id,boardId:board.eventId}));
}
function islandChartRelayLines(r){
 return [{id:r.speakerId,text:"我在月影图书馆读过星潮群岛的匿名海图，两处都是北岸安全步道。"},{id:r.listenerId,text:"原来如此，我是听你讲的，还没有亲自研读那张海图。"},{id:r.speakerId,text:"海图是旅人实地记录的，我没有去过群岛，也不知道是谁提交的。"},{id:r.listenerId,text:"谢谢，我会记住消息的来源，不把它当成我的亲历。"}];
}
function islandChartRelayCandidate(w,session,a,b){
 const board=islandChartBoard(w);if(!board||session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||session.dialogue.some(l=>l.source!=="rule")||["aquariumExchange","pantryExchange","bulletinExchange","repairExchange","artFeedback","repairFollowup","orchardWeatherShare","cafeFeedback","libraryBookDiscussion","hobbyShare","parkSeasonShare","starShare","workshopMaterialShare","workshopMaterialRelay","portableRationShare","patrolNoticeShare"].some(k=>session[k]))return null;
 return [a,b].flatMap(n=>{
  const other=n===a?b:a;if(!n||!other||other.memory?.some(m=>islandChartReadProof(w,other,m,board))||islandChartHeard(w,other))return [];
  return (n.memory||[]).filter(m=>islandChartReadProof(w,n,m,board)&&m.at<=session.openedAt&&session.openedAt-m.at<=7*1440&&m.eventId>(n.lastIslandChartSharedEventId??0)).map(m=>({speakerId:n.id,listenerId:other.id,readId:m.eventId,boardId:board.eventId,readAt:m.at,read:m.sourceSnapshot,board:{eventId:board.eventId,at:board.at,text:islandChartBoardText(board)}}));
 }).sort((a,b)=>a.readId-b.readId)[0]||null;
}
function recordIslandChartRelay(w,session,e){
 const r=session.islandChartRelay;if(!r||e.source!=="rule"||session.dialogue.length!==4||e.at-session.openedAt>60)return;
 const [a,b]=session.participants.map(p=>w.npcs.find(n=>n.id===p.id));if(!a||!b)return;
 const actual=islandChartRelayCandidate(w,session,a,b);
 if(!actual||actual.speakerId!==r.speakerId||actual.listenerId!==r.listenerId||actual.readId!==r.readId||actual.boardId!==r.boardId||!islandChartRelayLines(r).every((l,i)=>session.dialogue[i]?.id===l.id&&session.dialogue[i]?.text===l.text&&session.dialogue[i]?.source==="rule"&&(i>=2?session.dialogue[i].at===session.openedAt+30&&session.dialogue[i].at<=e.at:session.dialogue[i].at===session.openedAt)))return;
 const {read,board,...facts}=actual,speaker=w.npcs.find(n=>n.id===facts.speakerId);speaker.lastIslandChartSharedEventId=facts.readId;e.islandChartRelay=facts;
 e.evidenceIds=[facts.readId,facts.boardId,...e.evidenceIds.filter(id=>id!==facts.readId&&id!==facts.boardId)].slice(0,3);
 e.evidenceSnapshots=[read,board,...e.evidenceSnapshots.filter(s=>s.eventId!==facts.readId&&s.eventId!==facts.boardId)].slice(0,3);
}
function islandChartReadTick(w,before,previousMinute,traces){
 if(!before.length||w.minute!==previousMinute+30)return;
 const board=islandChartBoard(w),after=islandChartReadingCandidates(w);
 if(!board||board.at>previousMinute)return;
 for(const r of before){
  const n=w.npcs.find(n=>n.id===r.id),trace=traces.get(r.id);
  if(!n||r.boardId!==board.eventId||!after.some(a=>a.id===r.id&&a.boardId===r.boardId)||trace?.length!==1||trace[0].x!==n.x||trace[0].y!==n.y)continue;
  const e=event(w,"hobby",n.name+" "+islandChartReadText());Object.assign(e,{eventType:"residentIslandChartRead",npcId:n.id,placeId:"library",minutes:30,evidenceIds:[board.eventId]});remember(n,e,islandChartReadText());
 }
}
function tideSurveyAction(w,data){
 const p=w.player,v=tideSurveyView(w);
 if(v.invalid)throw Error("旧潮尺报告凭证异常，暂不能继续或重复领奖。");
 if(v.completed)throw Error("潮尺报告已经完成，不会重复领取奖励。");
 if(data.operation==="record"){
  if(data.minute!==w.minute||data.day!==v.day||data.phase!==v.phase)throw Error("潮相或游戏时间已变化，请重新同步。");
  if(!v.near)throw Error("请实际走到潮尺测点(45,38)，不能在远处记录。");
  if(!v.canRecord)throw Error("当前潮相已经记录，或两项已收齐。");
  const c=climateAt(w.minute),e=event(w,"nature","旅行者在月影芦苇滩潮尺实测"+TIDE_LESSON_LABELS[v.phase]+"："+TIDE_SURVEY_NOTES[v.phase]+"（同日潮相对照）");
  Object.assign(e,{eventType:"tideSurveyObserved",placeId:"reedbank",day:v.day,phase:v.phase,weather:c.weather,x:v.point.x,y:v.point.y});
  p.tideSurvey={records:[...v.records,{at:e.at,day:v.day,phase:v.phase,weather:c.weather,x:v.point.x,y:v.point.y,eventId:e.id}]};
  return v.records.length===1?"两种潮相已实地记录！可在任意日期返回月湾码头提交报告。":"已记录"+TIDE_LESSON_LABELS[v.phase]+"，请在同一游戏日等待另一潮相并实地记录。";
 }
 if(data.operation==="submit"){
  if(!v.ready)throw Error("需要同一游戏日两种潮相的实际测点记录。");
  if(!v.nearHarbor)throw Error("请实际走到月湾码头3个合法通行格内提交。");
  const evidenceIds=v.records.map(r=>r.eventId),surveyDay=v.records[0].day;
  if(data.surveyDay!==surveyDay||!Array.isArray(data.evidenceIds)||data.evidenceIds.length!==2||!data.evidenceIds.every((id,i)=>id===evidenceIds[i]))throw Error("潮尺报告凭证已变化，请重新同步。");
  const e=event(w,"explore","旅行者在月湾码头提交同日两种潮相实测报告，获得潮岸测绘员纪念及"+TIDE_SURVEY_REWARD+"星币。");
  Object.assign(e,{eventType:"tideSurveyCompleted",placeId:"harbor",surveyDay,reward:TIDE_SURVEY_REWARD,evidenceIds,x:p.x,y:p.y});
  p.tideSurvey={records:v.records,complete:{at:e.at,eventId:e.id,placeId:"harbor",x:p.x,y:p.y,surveyDay,reward:TIDE_SURVEY_REWARD,evidenceIds}};
  p.coins+=TIDE_SURVEY_REWARD;return "已提交潮尺报告！潮岸测绘员纪念 · "+TIDE_SURVEY_REWARD+"星币。";
 }
 throw Error("未知潮尺测绘操作。");
}

function tideLessonAction(w,data){
 const v=tideLessonView(w),n=w.npcs.find(n=>n.id==="xi");
 if(data.phase!==v.phase||data.at!==w.minute)throw Error("潮汐或时间已变化，请重新查看实践课。");
 if(v.reason)throw Error(v.reason);
 if(!["shell","fish"].includes(data.answer))throw Error("请选择一个有效答案。");
 if(data.answer!==TIDE_LESSON_ANSWERS[v.phase])throw Error("汐舟：再看看今日退潮时段吧。答错不扣分，也不记录进度。");
 const e=event(w,"explore","汐舟与旅行者核对了"+TIDE_LESSON_LABELS[v.phase]+"时可进行的南境活动。");
 Object.assign(e,{eventType:"tideLessonStep",npcId:n.id,placeId:n.location,tidePhase:v.phase});
 const records=[...v.records,{phase:v.phase,at:w.minute,eventId:e.id,placeId:n.location}];
 w.player.tideLesson={records};
 if(records.length<2)return "汐舟："+TIDE_LESSON_REPLY[v.phase]+" 1/2 次实践，另一潮相再来。";
 const before=n.relationships.player||0;changeRelationship(n,"player",4);const gain=n.relationships.player-before;
 const done=event(w,"explore","汐舟与旅行者完成了两次不同潮相的实践课，获得潮岸学徒纪念。");
 Object.assign(done,{eventType:"tideLessonCompleted",npcId:n.id,placeId:n.location,evidenceIds:records.map(r=>r.eventId),affinityGained:gain});
 w.player.tideLesson.complete={at:w.minute,eventId:done.id,gain,evidenceIds:done.evidenceIds.slice()};
 remember(n,done,"我和旅行者在两种实际潮相中一起核对了潮岸活动：退潮拾贝、涨潮抛竿。我们完成了潮汐实践课！");
 return "汐舟："+TIDE_LESSON_REPLY[v.phase]+" 潮岸学徒纪念 · 好感 +"+gain+"！";
}
function starAtlasAction(w,data,shared){
 const p=w.player;if(!shared||shared===w||shared.player||!p?.publicId)throw Error("星图共绘仅在共享小镇开放。");
 const v=starAtlasView(shared,p),row=v.charts.find(s=>s.id===data.id),spec=STAR_CHARTS.find(s=>s.id===data.id),obs=starChartHistory(w).find(s=>s.id===data.id);
 if(data.operation!=="contribute"||!row||!spec)throw Error("请选择已实际观测的季节星图。");
 if(!v.near)throw Error("请实际走到观星台3个合法通行格内。");
 if(!obs||obs.eventId<PERSONAL_EVENT_BASE||data.observationEventId!==obs.eventId)throw Error("请先完成自己的晴夜星图实际观测。");
 if(row.mine||row.count===2)throw Error(row.mine?"你已经为这幅星图共绘过一次。":"这幅星图已经由两位旅人共绘完成。");
 const rows=starAtlasRecords(shared),part=row.count===0?"points":"lines",e=event(shared,"festival",part==="points"?"一位旅人在观星台为公共「"+spec.title+"」点亮星点。":"两位不同旅人已在观星台共同完成公共「"+spec.title+"」星图。");
 Object.assign(e,{eventType:part==="points"?"starAtlasPoints":"starAtlasCompleted",chartId:spec.id,part,placeId:"observatory",evidenceIds:rows.filter(r=>r.id===spec.id).map(r=>r.eventId)});
 shared.starAtlasRecord=[...rows,{id:spec.id,part,contributor:p.publicId,at:shared.minute,eventId:e.id}];
 const own=event(w,"nature","你凭自己的实地星图观测，为公共「"+spec.title+"」"+(part==="points"?"点亮星点。":"连接星线。"));
 Object.assign(own,{eventType:"starAtlasReceipt",chartId:spec.id,part,placeId:"observatory",evidenceIds:[obs.eventId,e.id]});
 p.starAtlasNotes={...(p.starAtlasNotes||{}),[spec.id]:{part,observationEventId:obs.eventId,eventId:own.id,worldEventId:e.id}};
 return part==="points"?"已匿名点亮星点，等待另一位真实观测旅人连线。":"两位旅人的星图共绘完成！";
}
function starChartAction(w,data){
 const v=starChartView(w);
 if(data.minute!==w.minute)throw Error("天空时段刚刚变化，请同步后重新辨认。");
 if(!v.near)throw Error("请先沿合法路线走到观星台3格内。");
 if(!v.available)throw Error("四季星图仅在晴朗夜晚开放。");
 if(v.record)throw Error("本季星图已经收录，不会重复登记。");
 if(data.choice!==v.spec.id)throw Error("图案没有匹配，再观察一次星点形状吧。");
 const c=climateAt(w.minute),e=event(w,"nature","旅行者在观星台实际辨认并收录四季星图「"+v.spec.title+"」 · "+c.seasonName+"晴夜。");
 Object.assign(e,{eventType:"starChartObserved",chartId:v.spec.id,placeId:"observatory",season:c.season,weather:c.weather,orientation:v.orientation});
 w.player.starCharts=[...v.history,{id:v.spec.id,at:w.minute,eventId:e.id,orientation:v.orientation}];
 return "成功收录「"+v.spec.title+"」星图！ "+w.player.starCharts.length+"/"+STAR_CHARTS.length+(w.player.starCharts.length===STAR_CHARTS.length?" · 四季观星纪念完成":"，下一季继续观察。");
}
function starReadingAction(w,data){
 const v=starReadingView(w),n=w.npcs.find(n=>n.id==="ye");
 if(data.minute!==w.minute||data.id!==v.spec?.id)throw Error("星谱时段刚刚变化，请同步。");
 if(v.record)throw Error("本季星谱对读已记录。");
 if(!v.near||!v.available||!v.present)throw Error("请在晴夜亲自到观星台3格内，等待夜铃实际空闲研读。");
 if(!v.personal||!v.resident||data.playerChartId!==v.personal.eventId||data.residentChartId!==v.resident.eventId)throw Error("双方都需要本季实际观星记录。");
 const before=n.relationships.player||0;changeRelationship(n,"player",2);const gain=n.relationships.player-before;
 const label=v.spec.title,question="夜铃，我亲自辨认了"+label+"，可以与你对读星谱吗？",reply="你也亲自收录了"+label+"！我的实际星谱记录与这幅图的形状一致："+v.spec.hint+"。我们把各自的观星经历一起记下来。";
 const e=event(w,"explore","你与夜铃在晴夜观星台对读「"+label+"」的两份实际独立星谱。");
 Object.assign(e,{eventType:"starReadingDiscussed",npcId:"ye",placeId:"observatory",chartId:v.spec.id,affinityGained:gain,evidenceIds:[v.personal.eventId,v.resident.eventId]});
 w.player.starReadings=[...v.history,{id:v.spec.id,eventId:e.id,at:w.minute,playerChartId:v.personal.eventId,residentChartId:v.resident.eventId,gain}];
 remember(n,e,"我与旅人在观星台对读各自真实星谱。"+reply);
 n.chat.push({at:w.minute,from:"player",text:question},{at:w.minute,from:n.id,text:reply,source:"rule",evidenceIds:[e.id,v.personal.eventId,v.resident.eventId]});n.chat=n.chat.slice(-40);
 return "已完成"+label+"星谱对读，私人纪念 "+w.player.starReadings.length+"/4，好感 +"+gain+"。";
}
function butterflyAction(w,data){
 const v=butterflyView(w),s=v.entries.find(s=>s.id===data.id);
 if(!s)throw Error("未知蝴蝶种类。");
 if(s.record)throw Error("已经记录这只蝴蝶的种类。");
 if(data.minute!==w.minute||!s.point||data.x!==s.point.x||data.y!==s.point.y)throw Object.assign(Error("蝴蝶刚刚换位或飞走，请同步后再观察。"),{status:409});
 if(!s.near)throw Error("请先走到蝴蝶当前所在格2个可通行格内。");
 const e=event(w,"nature","旅行者在"+PLACES[s.place].name+"实际靠近并记录了「"+s.title+"」，没有捕捉或惊扰。");
 Object.assign(e,{eventType:"butterflyObserved",speciesId:s.id,placeId:s.place,observedX:s.point.x,observedY:s.point.y,playerX:w.player.x,playerY:w.player.y});
 w.player.butterflyNotes=[...v.history,{id:s.id,at:w.minute,eventId:e.id,x:s.point.x,y:s.point.y,playerX:w.player.x,playerY:w.player.y}];
 return "已记录「"+s.title+"」！"+w.player.butterflyNotes.length+"/"+v.total+(w.player.butterflyNotes.length===v.total?" · 溪谷蝶谱完成":"");
}
function residentPortraitAction(w,data){
 const n=w.npcs.find(n=>n.id===data.id),active=residentPortraitAt(w,n),history=residentPortraitHistory(w);
 if(history.some(r=>r.id===data.id))throw Error("这位居民的合影纪念已收录。");
 if(!active||data.place!==active.place||data.minute!==w.minute)throw Error("居民当前不在该地休闲，或小镇时刻已变化，请同步。");
 if((mapRoute(w.player,active)?.length??Infinity)>3)throw Error("请实际走到这位居民3个合法通行格内。");
 const style=playerStyle(w.player),e=event(w,"explore","旅人与"+n.name+"在"+MAP_CONFIG.places[active.place].name+"留下了一张私人像素纪念卡。");
 Object.assign(e,{eventType:"residentPortraitTaken",npcId:n.id,placeId:active.place,playerX:w.player.x,playerY:w.player.y,pose:active.action,style});
 w.player.residentPortraits=[...history,{...active,at:w.minute,style,playerX:w.player.x,playerY:w.player.y,eventId:e.id}];
 return "已收录与"+n.name+"的旅途合影！"+w.player.residentPortraits.length+"/"+WITNESS_IDS.length+" 位。";
}
function driftBottleAction(w,data){
 const v=driftBottleView(w),p=v.point;
 if(!p||data.minute!==w.minute||data.id!==p.id||data.x!==p.x||data.y!==p.y)throw Error("潮汐或漂流瓶位置已变化，请同步后重试。");
 if(v.record)throw Error("这封漂流札记已经收录。");
 if(!v.near)throw Error("请走到漂流瓶当前所在格2个合法通行格内。");
 const spec=DRIFT_BOTTLES.find(s=>s.id===p.id),e=event(w,"nature","旅人在退潮时实际于"+spec.label+"拾取漂流札记「"+spec.title+"」。");
 Object.assign(e,{eventType:"driftBottleFound",bottleId:p.id,placeId:p.place,observedX:p.x,observedY:p.y,playerX:w.player.x,playerY:w.player.y});
 w.player.driftBottleNotes=[...v.history,{id:p.id,at:w.minute,eventId:e.id,x:p.x,y:p.y,playerX:w.player.x,playerY:w.player.y}];
 return "已拾取「"+spec.title+"」！"+w.player.driftBottleNotes.length+"/3 私人漂流札记。";
}
function natureAction(w,data){
 const v=natureView(w),s=v.entries.find(s=>s.id===data.id);
 if(!s)throw Error("未知自然观察记录。");
 if(s.record)return "这项观察已经收录，不会重复登记。";
 if(!s.near)throw Error("请先沿可通行路线走到"+s.name+" 3 格内。");
 if(!s.available)throw Error("现在不符合观察条件："+s.hint+"。");
 const c=climateAt(w.minute),e=event(w,"nature","旅行者在"+s.name+"记录了「"+s.title+"」 · "+c.seasonName+" · "+c.weatherName+"。");
 Object.assign(e,{eventType:"natureObserved",observationId:s.id,placeId:s.place,weather:c.weather,season:c.season,...(s.tide?{tide:"low"}:{})});
 w.player.natureNotes=[...v.history,{id:s.id,at:w.minute,eventId:e.id,weather:c.weather,season:c.season,...(s.tide?{tide:"low"}:{})}];
 return "已收录「"+s.title+"」！"+w.player.natureNotes.length+"/"+v.total+(natureView(w).complete?" · 全部自然景象集齐":natureView(w).classicComplete?" · 自然观察家徽章已达成":"");
}
// Private seasonal collection: do not mutate shared NPCs, economy or events.
function fairAction(w,data){
 const v=fairView(w),s=v.entries.find(s=>s.id===data.id),p=w.player;
 if(!s||(data.quantity!==undefined&&data.quantity!==1))throw Error("未知四季风物或数量无效。");
 if(s.record)throw Error("该季风物已登记，不会重复消耗物品。");
 if(!s.open)throw Error("仅当季第6至7游戏日开放登记。");
 if(!s.near)throw Error("请先沿可通行路线走到"+s.placeName+" 3 格内。");
 if(!Number.isSafeInteger(s.held)||s.held<1)throw Error("背包缺少"+ITEMS[s.item].name+" ×1。");
 const next={...p.inventory};if(--next[s.item]===0)delete next[s.item];
 const e=event(w,"seasonFair","旅行者在"+s.placeName+"的「"+s.name+"」贡献了"+ITEMS[s.item].name+" ×1，收集四季风物印章。");
 Object.assign(e,{eventType:"seasonFairCollected",placeId:s.place,itemId:s.item,quantity:1,season:s.id});
 p.seasonFairs=[...v.history,{id:s.id,item:s.item,at:w.minute,eventId:e.id}];
 recordCollection(p);p.inventory=next;
 return "已收录「"+s.name+"」！"+p.seasonFairs.length+"/"+v.total+(p.seasonFairs.length===v.total?" · 四季风物册已集齐":"");
}
// Collection is restricted to the fictional post office, reading travels
// with the player. All records/events enter only that player's save.
function townMailAction(w,data){
 if(!w.player||typeof data.id!=="string"||!TOWN_LETTERS.some(l=>l.id===data.id))throw Error("未知游戏内信件。");
 const l=mailView(w).letters.find(l=>l.id===data.id),history=mailHistory(w.player);
 if(data.operation==="collect"){
  if(l.status==="locked")throw Error("这封来信还没有解锁。");
  if(l.status==="unread"||l.status==="read")return "这封信已经领取。";
  if(!landmarkNear(w.player,"postoffice"))throw Error("请先沿可通行路线走到星光邮局 3 格内领取。");
  const e=event(w,"mail","旅行者在星光邮局领取了"+l.senderName+"的「"+l.title+"」。");
  Object.assign(e,{eventType:"townMailCollected",letterId:l.id,...(l.sourceEventId?{evidenceIds:[l.sourceEventId]}:{})});
  w.player.mailbox=[...history,{id:l.id,receivedAt:w.minute,eventId:e.id,...(l.sourceEventId?{sourceEventId:l.sourceEventId}:{})}];
  return "已领取「"+l.title+"」，可以在信箱阅读。";
 }
 if(data.operation==="read"){
  if(l.status==="locked"||l.status==="ready")throw Error("请先到星光邮局领取这封信。");
  if(l.status==="read")return "这封信已经阅读。";
  const e=event(w,"mail","旅行者拆开并读了「"+l.title+"」。");
  Object.assign(e,{eventType:"townMailRead",letterId:l.id,evidenceIds:[l.record.eventId]});
  w.player.mailbox=history.map(r=>r.id===l.id?{...r,readAt:w.minute,readEventId:e.id}:r);
  return "已阅读「"+l.title+"」。";
 }
 if(data.operation==="reply"){
  const v=mailReplyOpportunity(w,l),n=w.npcs.find(n=>n.id===l.sender);
  if(!v)throw Error("请先阅读可当面回应的纪念来信。");
  if(v.record)throw Error("这封来信已经当面回应。");
  if(!v.ready)throw Error(v.wait||"请沿可通行路线走到寄信居民身边3格内。");
  const before=n.relationships.player||0;changeRelationship(n,"player",2);
  const e=event(w,"mail",n.name+" 收到了旅行者对「"+l.title+"」的当面回应。");
  Object.assign(e,{eventType:"townMailReplied",letterId:l.id,npcId:n.id,affinityGained:n.relationships.player-before,evidenceIds:[l.record.readEventId]});
  w.player.mailbox=history.map(r=>r.id===l.id?{...r,reply:{at:w.minute,eventId:e.id,readEventId:l.record.readEventId,x:n.x,y:n.y,affinityGained:e.affinityGained}}:r);
  remember(n,e,"旅行者当面回应了我的来信「"+l.title+"」："+v.question+" 我回答："+v.reply);
  n.chat.push({at:w.minute,from:"player",text:v.question},{at:w.minute,from:n.id,text:v.reply,source:"rule",evidenceIds:[e.id]});n.chat=n.chat.slice(-40);
  return "已当面回应"+n.name+"的来信，好感 +"+e.affinityGained+"。";
 }
 throw Error("未知信件操作。");
}
// Pick up one sealed in-game letter; deliver only to the actual stationary
// recipient within a legal interaction radius. The receipt is personal.
function postSortAction(w,data){
 const v=postSortView(w),p=w.player;
 if(!v.near)throw Error("请沿合法道路到星光邮局3格内再操作分拣桌。");
 if(data.day!==v.day)throw Error("已到新的一天，请重新查看今日练习。");
 if(v.damaged)throw Error("今日分拣记录不完整，无法重复开始或领取奖励。");
 const save=r=>{p.postSortRecords=[r,...postSortRecords(w).filter(x=>x.day!==v.day)].slice(0,POST_SORT_KEEP)};
 if(data.operation==="start"){
  if(v.record)throw Error("今天已开始或完成练习，请继续原来的信封。");
  save({day:v.day,startedAt:w.minute,progress:0,errors:0});return "今日四封虚构练习信已准备，读线索后选择投递格。";
 }
 if(data.operation!=="sort")throw Error("未知分拣操作。");
 const r=v.record;if(!r||v.done||!v.letter)throw Error("请先开始今日练习，已完成不会重复发奖。");
 if(data.index!==r.progress||data.errors!==r.errors)throw Error("信封状态已变化，请重新同步。");
 if(!POST_SORT_BINS.some(b=>b.id===data.destination))throw Error("请选择有效的邮局投递格。");
 const letter=postSortQueue(v.day)[r.progress];
 if(letter.place!==data.destination){save({...r,errors:Math.min(99,r.errors+1),lastWrong:data.destination});return "这个练习信封与该投递格不匹配；再读一遍线索。";}
 const next={day:r.day,startedAt:r.startedAt,progress:r.progress+1,errors:r.errors};
 if(next.progress!==POST_SORT_SIZE){save(next);return "正确！已分入"+PLACES[data.destination].name+"，下一封练习信已准备。";}
 const reward=postSortReward(r.errors),e=event(w,"daily","完成星光邮局4封虚构练习信的分拣，获得"+reward+"星币。");
 Object.assign(e,{eventType:"postSortCompleted",placeId:"postoffice",sortDay:v.day,correct:POST_SORT_SIZE,errors:r.errors,reward});
 p.coins+=reward;save({...next,reward,at:w.minute,eventId:e.id});return e.text;
}
// A visit and each click are authoritative, no client-provided board/score.
function workshopCircuitAction(w,data){
 const v=workshopCircuitView(w),p=w.player;
 if(!v.near)throw Error("请实际走到齿轮工坊3个合法通行格内再操作传动拼图。");
 if(data.day!==v.day)throw Error("已到新的一天，请重新查看今日拼图。");
 if(v.damaged)throw Error("今日拼图记录不完整，无法重复开始或领取奖励。");
 const save=r=>{p.workshopCircuitRecords=[r,...workshopCircuitRecords(w).filter(x=>x.day!==v.day)].slice(0,WORKSHOP_CIRCUIT_KEEP)};
 if(data.operation==="start"){
  if(v.record)throw Error("今天已开始或完成传动拼图。");save({day:v.day,startedAt:w.minute,resets:0,moves:[]});return "已开启今日传动拼图，从左侧输入连接全部九格到右侧输出。";
 }
 const r=v.record;if(!r||v.complete)throw Error("请先开启今日拼图；完成后不会重复发奖。");
 if(data.moveCount!==r.moves.length||data.resets!==r.resets)throw Error("拼图状态已变化，请重新同步。");
 if(data.operation==="reset"){
  if(!r.moves.length||r.resets>=999)throw Error("当前拼图无需重置。");save({...r,resets:r.resets+1,moves:[]});return "已还原今日的初始九格布局。";
 }
 if(data.operation!=="rotate"||!Number.isInteger(data.index)||data.index<0||data.index>8||r.moves.length>=WORKSHOP_CIRCUIT_MAX_MOVES)throw Error("请选择可旋转的格子，或重置本次布局。");
 const moves=[...r.moves,data.index],replay=workshopCircuitReplay(v.day,moves);if(!replay)throw Error("拼图状态无效。");
 if(!replay.complete){save({...r,moves});return "已旋转此格，当前连通 "+replay.powered.length+"/9 格。"}
 if(!Number.isSafeInteger(p.coins)||p.coins<0||p.coins>Number.MAX_SAFE_INTEGER-WORKSHOP_CIRCUIT_REWARD)throw Error("钱包状态无效。");
 const e=event(w,"daily","完成齿轮工坊传动拼图，九格真实连通！获得 "+WORKSHOP_CIRCUIT_REWARD+" 星币。");
 Object.assign(e,{eventType:"workshopCircuitSolved",placeId:"workshop",circuitDay:v.day,board:replay.board,moves:moves.length,resets:r.resets,reward:WORKSHOP_CIRCUIT_REWARD});
 p.coins+=WORKSHOP_CIRCUIT_REWARD;save({...r,moves,reward:WORKSHOP_CIRCUIT_REWARD,at:w.minute,eventId:e.id});return e.text;
}
function postalReviewAction(w,data){
 const p=w.player,v=postalReviewView(w),op=data.operation;
 if(op==="accept"){
  if(v.record)throw Error("已经接取过邮路巡访。");
  if(!v.canAccept||data.issueId!==v.issue.eventId)throw Error("请到星光邮局3个合法格内，选择最新实际已发行镇报。");
  const r=v.issue,e=event(w,"mail","你从星光邮局接取邮路巡访，按已发行镇报回访小邮实际工作过的两站。");
  Object.assign(e,{eventType:"postalReviewAccepted",placeId:"postoffice",evidenceIds:[r.eventId,...r.stops.map(s=>s.eventId)]});
  p.postalReview={issueId:r.eventId,issueAt:r.at,stops:r.stops.map(s=>({...s})),acceptedAt:w.minute,acceptedEventId:e.id,visits:[]};return "已领取邮路巡访卡，请依照原邮路顺序回访两站。";
 }
 if(!v.record||v.done)throw Error("暂无未完成的邮路巡访。");
 if(op==="visit"){
  if(!v.canVisit||data.place!==v.next.place||data.stopEventId!==v.next.eventId)throw Error("请按巡访卡顺序走到下一站3个可通行格内。");
  const stop=v.next,e=event(w,"explore","你沿巡访卡实地回访"+PLACES[stop.place].name+"，核对小邮此前真实完成的邮路工作。");
  Object.assign(e,{eventType:"postalReviewVisited",placeId:stop.place,evidenceIds:[stop.eventId,v.record.acceptedEventId]});
  p.postalReview={...v.record,visits:[...v.visits,{place:stop.place,stopEventId:stop.eventId,at:w.minute,eventId:e.id,x:p.x,y:p.y}]};return "已回访"+PLACES[stop.place].name+" · "+p.postalReview.visits.length+"/2。";
 }
 if(op==="finish"){
  if(!v.canFinish)throw Error("完成两站实地回访后，走到实际停驻的小邮3个合法格内交付。");
  const n=w.npcs.find(n=>n.id==="post"),before=n.relationships.player||0;changeRelationship(n,"player",3);
  const e=event(w,"mail","小邮核对了你的两站邮路巡访报告，签发星灯邮路巡访纪念。");
  Object.assign(e,{eventType:"postalReviewCompleted",npcId:"post",evidenceIds:[v.record.issueId,...v.visits.map(r=>r.eventId)],affinityGained:n.relationships.player-before});
  p.postalReview={...v.record,visits:v.visits,finishEventId:e.id,finishedAt:w.minute};remember(n,e);return e.text+" 好感 +"+e.affinityGained+"。";
 }
 throw Error("未知邮路巡访操作。");
}
function courierAction(w,data){
 const v=courierView(w),l=v.letters.find(l=>l.id===data.id),op=data.operation,p=w.player;
 if(!l||!["pickup","deliver","cancel"].includes(op))throw Error("未知邮差任务。");
 if(l.record)throw Error("这封信已送达，不会重复获得好感。");
 if(op==="pickup"){
  if(!l.valid)throw Error("收件居民暂不可用。");
  if(!v.nearOffice)throw Error("请到星光邮局3个可通行格内领取密封信。");
  if(v.active)throw Error("每次只能携带一封待送达信件。");
  const e=event(w,"mail","旅行者在星光邮局领取了待送达的「"+l.title+"」。");
  Object.assign(e,{eventType:"courierPickedUp",courierId:l.id,placeId:"postoffice"});
  p.courier={records:v.records,active:{id:l.id,pickAt:w.minute,pickEventId:e.id}};
  return "已领取密封信，请找到"+l.name+"。";
 }
 if(!l.active)throw Error("请先领取这封信。");
 if(op==="cancel"){
  if(!v.nearOffice)throw Error("请回星光邮局退回未送达的密封信。");
  p.courier={records:v.records};return "已退回密封信，可重新领取。";
 }
 if(!l.ready)throw Error(l.wait||"请走到收件居民3个可通行格内。");
 const n=w.npcs.find(n=>n.id===l.npc),before=n.relationships.player||0;changeRelationship(n,"player",3);
 const e=event(w,"mail","旅行者把「"+l.title+"」实际交给了"+n.name+"，好感 +"+(n.relationships.player-before)+"。");
 Object.assign(e,{eventType:"courierDelivered",courierId:l.id,npcId:n.id,observedX:n.x,observedY:n.y,affinityGained:n.relationships.player-before,evidenceIds:[v.active.pickEventId]});
 p.courier={records:[...v.records,{...v.active,deliverAt:w.minute,deliverEventId:e.id,x:n.x,y:n.y}]};
 remember(n,e,"旅行者亲手把星光邮局的密封信「"+l.title+"」送给了我。谢谢你帮忙送信！");
 return "已亲手送达「"+l.title+"」 · "+(v.count+1)+"/"+v.total+(v.count+1===v.total?" · 星光志愿邮差！":"。");
}
function courierApproach(w,data){
 const l=courierView(w).letters.find(l=>l.id===data.id&&l.active);
 if(!l||!l.valid)throw Error("没有可前往的待送信件。");
 const path=mapLegalRadiusRoute(w.player,l.target,3);
 if(path===null)throw Error("暂无合法路线，请等待居民移动。");
 return path.length?movePlayer(w,path.at(-1)):[];
}
function friendshipApproach(w,data){
 const row=friendshipOpportunityView(w).find(r=>r.npc===data.npc);
 if(!row)throw Error("这位居民没有尚未完成的友谊小聚。");
 if(!row.available||!row.destination)throw Error(row.waitReason||"暂时没有空闲小聚机会。");
 // Discard any caller coordinates; move to a legal radius around the
 // authoritative current resident, not the last client-side prediction.
 return movePlayer(w,row.destination);
}
function friendshipMomentAction(w,data){
 const n=w.npcs.find(n=>n.id===data.npc),v=n&&friendshipMomentView(w,n);
 if(!v||typeof data.choice!=="string"||!Object.hasOwn(v.choices,data.choice))throw Error("未知友谊小聚话题。");
 if(!v.unlocked)throw Error("请先在邮局领取并阅读对应的友谊来信。");
 if(v.record)throw Error("这次友谊小聚已经记录，可在居民档案重温。");
 if(!v.nearby)throw Error("请沿可通行路线走到居民身边3格内。");
 if(!v.free)throw Error("居民暂时没有空闲小聚窗口，请等待职业活动结束且实际停下休闲。");
 const c=v.choices[data.choice],before=n.relationships.player||0;changeRelationship(n,"player",5);
 const e=event(w,"social",n.name+" 与旅行者在"+PLACES[n.location].name+"进行「"+v.title+"」：聊了"+c.question);
 Object.assign(e,{eventType:"friendshipMoment",npcId:n.id,placeId:n.location,choice:data.choice,affinityGained:n.relationships.player-before,evidenceIds:[v.letterReadEventId]});
 const rec={choice:data.choice,place:n.location,at:w.minute,eventId:e.id,letterReadEventId:v.letterReadEventId};
 w.player.friendshipMoments={...Object.fromEntries(Object.keys(FRIENDSHIP_MOMENTS).flatMap(id=>{const r=friendshipMomentRecord(w,id);return r?[[id,r]]:[]})),[n.id]:rec};
 remember(n,e,"我和旅行者在"+PLACES[n.location].name+"进行友谊小聚，旅行者问我："+c.question+"；我回答："+c.reply);
 n.chat.push({at:w.minute,from:"player",text:c.question},{at:w.minute,from:n.id,text:c.reply,source:"rule",evidenceIds:[e.id]});n.chat=n.chat.slice(-40);
 return "完成"+v.title+"，好感 +"+(n.relationships.player-before)+"。";
}
function hobbySignalApproach(w,data,source=w){
 const v=hobbySignalView(w,source);
 if(!v||v.state!=="arrived"||v.npc!==data.npc||v.arrivalId!==data.arrivalId)throw Error("居民休闲状态已变化，请重新查看当前信号。");
 if(v.recorded)throw Error("这位居民的爱好交流已纪念。");
 if(v.path===null)throw Error("暂无合法会合路线。");
 return v.path.length?movePlayer(w,v.path.at(-1)):[];
}
// Conversation only; the resident's public schedule and needs are untouched.
// A personal conversation about an actual published report and reading
// receipt. Neither the shared NPC activity nor public affinity changes.
function libraryNewsDiscussionAction(w,data,source=w){
 const n=w.npcs.find(n=>n.id===data.npc),v=libraryNewsDiscussionView(w,n,source);
 if(!v)throw Error("此居民没有镇报读书会。");
 if(v.record)throw Error("这位居民的镇报读书会已记录。");
 if(!v.note||data.readEventId!==v.note.eventId||!v.available)throw Error("请等居民实际读报后仍在图书馆空闲阅读。");
 if(!v.near)throw Error("请沿合法路径走到图书馆居民3格内。");
 const before=n.relationships.player||0;changeRelationship(n,"player",3);const gain=n.relationships.player-before,r=v.note,question="你读到哪条镇报消息？我们一起讨论吧。",reply="我从镇报读到："+postalBulletinHeadline(source,r.fact)+" 这是报纸报道，不是我亲眼目击。";
 const e=event(w,"explore","你与"+n.name+"在月影图书馆交流实际读报笔记："+postalBulletinHeadline(source,r.fact)+"（报道，非本人目击）。");
 Object.assign(e,{eventType:"libraryNewsDiscussed",npcId:n.id,placeId:"library",affinityGained:gain,evidenceIds:[r.eventId,r.issueId,r.fact.eventId]});
 w.player.libraryNewsDiscussions={...Object.fromEntries(w.npcs.flatMap(a=>{const v=libraryNewsDiscussionView(w,a,source);return v?.record?[[a.id,v.record]]:[]})),[n.id]:{eventId:e.id,at:w.minute,readerEventId:r.eventId,issueId:r.issueId,factId:r.fact.eventId,gain}};
 remember(n,e,"我与旅行者在月影图书馆交流实际读报笔记。"+reply);
 n.chat.push({at:w.minute,from:"player",text:question},{at:w.minute,from:n.id,text:reply,source:"rule",evidenceIds:[e.id,r.eventId]});n.chat=n.chat.slice(-40);
 return n.name+"的镇报读书会已纪念，好感 +"+gain+"。";
}
function hobbyCompanionAction(w,data,source=w){
 const n=w.npcs.find(n=>n.id===data.npc),v=hobbyCompanionView(w,n,source);
 if(!v)throw Error("未知居民爱好交流。");
 if(v.record)throw Error("已记录这位居民的爱好交流，可在档案重温。");
 if(!v.active||data.arrivalId!==v.active.arrivalId)throw Error("居民当前没有可交流的真实爱好活动，请等实际抵达。");
 if(!v.near)throw Error("请沿可通行路线走到居民3格内。");
 const before=n.relationships.player||0;changeRelationship(n,"player",3);const gain=n.relationships.player-before;
 const e=event(w,"social",n.name+" 与旅行者在"+PLACES[v.active.place].name+"进行爱好交流："+v.question);
 Object.assign(e,{eventType:"hobbyCompanion",npcId:n.id,placeId:v.active.place,affinityGained:gain,evidenceIds:[v.active.arrivalId]});
 const record={place:v.active.place,at:w.minute,eventId:e.id,arrivalId:v.active.arrivalId,gain};
 w.player.hobbyCompanions={...Object.fromEntries(w.npcs.flatMap(a=>{const r=hobbyCompanionRecord(w,a);return r?[[a.id,r]]:[]})),[n.id]:record};
 remember(n,e,"我和旅行者在"+PLACES[v.active.place].name+"进行爱好交流，旅行者问："+v.question+"；我回答："+v.reply);
 n.chat.push({at:w.minute,from:"player",text:v.question},{at:w.minute,from:n.id,text:v.reply,source:"rule",evidenceIds:[e.id]});n.chat=n.chat.slice(-40);
 return n.name+"的爱好交流已纪念，好感 +"+gain+"。";
}
// Each validated note is saved only in the authenticated personal state.
function gatherAction(w,data){
 const p=w.player;
 if(typeof data.node!=="string"||!Object.hasOwn(GATHER_NODES,data.node)||data.quantity!==undefined&&data.quantity!==1)throw Error("采集点或数量无效。");
 const v=gatherView(w).find(r=>r.id===data.node);
 if(!v.near)throw Error("请沿可通行路线走到采集点3格内。");
 if(v.record)throw Error("今天已经采集过，明天再来。");
 if(!v.available)throw Error(v.reason);
 const held=p.inventory?.[v.item]??0;
 if(!Number.isSafeInteger(held)||held<0||held>=ITEMS[v.item].max)throw Error("背包已满或物品数量无效。");
 recordCollection(p,v.item,1);
 p.inventory={...p.inventory,[v.item]:held+1};
 const e=event(w,"house","在"+PLACES[v.place].name+"采集"+ITEMS[v.item].name+" ×1。");
 Object.assign(e,{eventType:"naturalMaterialGathered",placeId:v.place,nodeId:v.id,itemId:v.item,quantity:1,...(v.seasonal?{season:climateAt(w.minute).season,weather:climateAt(w.minute).weather}:{}),...(v.id==="shell"?{tide:"low"}:{})});
 p.gathered={...Object.fromEntries(gatherView(w).filter(r=>r.record).map(r=>[r.id,r.record])),[v.id]:{day:Math.floor(w.minute/1440),at:w.minute,eventId:e.id}};
 return e.text;
}
function medalShelfAction(w,data){
 const v=medalShelfView(w),slot=data.slot,op=data.operation;
 if(!Number.isInteger(slot)||slot<0||slot>=MEDAL_SHELF_SLOTS||!["medalDisplay","medalClear"].includes(op)||data.quantity!==undefined&&data.quantity!==1)throw Error("纪念架操作或位置无效。");
 if(!v.placed||!v.near)throw Error("请先在居民小屋摆放星旅纪念架，并沿合法路线走到小屋3格内。");
 const records=v.slots.filter(Boolean).map(r=>({slot:r.slot,id:r.id,at:r.at,eventId:r.eventId,evidenceIds:r.evidenceIds.slice()})),prior=v.slots[slot];
 if(op==="medalClear"){
  if(!prior)throw Error("该格尚无纪念可取下。");
  const e=event(w,"house","你从星旅纪念架取下「"+prior.title+"」，纪念本身仍保留。");Object.assign(e,{eventType:"medalShelfCleared",placeId:"cottage",medalId:prior.id,slot,evidenceIds:[prior.eventId]});
  w.player.medalShelf=records.filter(r=>r.slot!==slot);return e.text;
 }
 const award=v.entries.find(e=>e.id===data.medal&&e.earned);
 if(!award)throw Error("只能展示已经真实获得的旅行纪念。");
 if(v.slots.some(r=>r?.id===award.id))throw Error("这份纪念已经展示，请先取下原格。");
 const e=event(w,"house","你在星旅纪念架第"+(slot+1)+"格"+(prior?"更换为":"展示")+"「"+award.title+"」。");
 Object.assign(e,{eventType:"medalShelfDisplayed",placeId:"cottage",medalId:award.id,slot,evidenceIds:award.evidenceIds.slice()});
 w.player.medalShelf=[...records.filter(r=>r.slot!==slot),{slot,id:award.id,at:e.at,eventId:e.id,evidenceIds:e.evidenceIds.slice()}];return e.text;
}
// Housing changes write only to the current player's save.
function travelPetAction(w,data){
 const p=w.player,v=travelPetView(w),op=data.operation;
 if(op==="adopt"){
  if(v.pet)throw Error("你已经领养了星羽雀。");
  if(!v.canAdopt)throw Error("请在晴天或多云的白天，沿合法路线走到晨风花径3格内。");
  const e=event(w,"house","你在晨风花径与一只星羽雀结为旅行伙伴。");
  Object.assign(e,{eventType:"travelPetAdopted",placeId:"meadow"});
  p.travelPet={id:"starfinch",adoptedAt:w.minute,adoptEventId:e.id,mode:"following",care:0};return "星羽雀愿意陪你旅行啦！";
 }
 if(!v.pet)throw Error("请先领养星羽雀。");
 if(op==="perchStart"||op==="perchRecall"||op==="perchCancel"){
  const practice=petPerchView(w);
  if(op==="perchCancel"){
   if(!practice.active||practice.active.startId!==data.startId)throw Error("停栖状态已变化。");
   p.travelPet={...v.pet};delete p.travelPet.perchPractice;return "星羽雀结束练习，回到你身边。";
  }
  if(op==="perchStart"){
   const s=practice.entries.find(s=>s.id===data.station);
   if(!s?.canStart||data.minute!==w.minute)throw Error("请在晴好白天携带星羽雀实际走到未完成的木桩，且同步当前时间。");
   const e=event(w,"house","星羽雀在"+s.name+"停栖，等待旅人走到召回点。");
   Object.assign(e,{eventType:"travelPetPerched",station:s.id,x:s.perch.x,y:s.perch.y,adoptEventId:v.pet.adoptEventId});
   p.travelPet={...v.pet,perchPractice:{station:s.id,startedAt:e.at,startId:e.id,...s.perch}};return e.text;
  }
  const a=practice.active;if(!a||!practice.canRecall||a.startId!==data.startId||a.station!==data.station||data.minute!==w.minute)throw Error("请实际走到当前木桩的召回点，且同步当前时间。");
  const e=event(w,"house","你在召回点召回星羽雀，完成"+a.name+"停栖练习。");
  Object.assign(e,{eventType:"travelPetRecalled",station:a.station,startId:a.startId,x:a.call.x,y:a.call.y,adoptEventId:v.pet.adoptEventId});
  p.travelPet={...v.pet,perchRecords:[...practice.entries.filter(s=>s.record).map(s=>s.record),{station:a.station,startedAt:a.startedAt,startId:a.startId,at:e.at,eventId:e.id,x:a.perch.x,y:a.perch.y,callX:a.call.x,callY:a.call.y}]};delete p.travelPet.perchPractice;return e.text;
 }
 if(op==="scene"){
  if(!v.following)throw Error("请先带星羽雀出游。");
  const album=travelPetAlbumView(w),scene=album.entries.find(e=>e.place===data.place);
  if(!scene)throw Error("未知旅行册景点。");
  if(scene.record)throw Error("已经登记这份同行纪念。");
  if(!scene.near)throw Error("请带星羽雀沿合法道路走到"+scene.name+"3格内。");
  const e=event(w,"house","你与星羽雀在"+scene.name+"留下「"+scene.title+"」的同行纪念。");
  Object.assign(e,{eventType:"travelPetScene",placeId:scene.place,evidenceIds:[v.pet.adoptEventId]});
  const records=Object.fromEntries(album.entries.filter(x=>x.record).map(x=>[x.place,x.record]));
  p.travelPet={...v.pet,album:{...records,[scene.place]:{place:scene.place,eventId:e.id,at:e.at}}};
  return "旅行册："+scene.title+" · "+(album.count+1)+"/"+album.total+"。";
 }
 if(op==="feed"){
  if(!v.canFeed)throw Error(v.perched?"请先结束停栖练习。":v.fed?"今天已经喂过星羽雀。":v.pet.care>=10?"星羽雀的照料纪念已满。":!v.berries?"背包需要一份星莓。":"请回到小屋附近照料休息中的星羽雀。");
  const bag={...p.inventory};if(bag.starberry===1)delete bag.starberry;else bag.starberry--;recordCollection(p);p.inventory=bag;
  const e=event(w,"house","你喂给虚构旅行伙伴星羽雀一份星莓。");Object.assign(e,{eventType:"travelPetFed",itemId:"starberry",quantity:1,evidenceIds:[v.pet.adoptEventId]});
  p.travelPet={...v.pet,care:v.pet.care+1,lastFeedDay:v.day,lastFeedEventId:e.id};return "星羽雀收到星莓 · 照料 "+p.travelPet.care+"/10。";
 }
 if(op==="home"||op==="follow"){
  if(!v.canToggle)throw Error("请沿合法路线走到居民小屋3格内。");
  const mode=op==="home"?"home":"following";if(v.pet.mode===mode)throw Error("星羽雀已经处于该状态。");
  p.travelPet={...v.pet,mode};delete p.travelPet.perchPractice;return mode==="home"?"星羽雀回到你的私人小屋休息。":"星羽雀再次陪你旅行。";
 }
 throw Error("未知旅行伙伴操作。");
}
function homeAquariumAction(w,data){
 const p=w.player,v=homeAquariumView(w),op=data.operation,id=data.item;
 if(!["tankStock","tankWithdraw"].includes(op)||typeof id!=="string"||!Object.hasOwn(FISH_SPECIES,id)||data.quantity!==undefined&&data.quantity!==1)throw Error("水景缸鱼种或数量无效。");
 if(!v.placed||!v.near)throw Error("请先摆放月湾水景缸，并沿合法路线到居民小屋3格内。");
 const bag={...p.inventory},held=bag[id]||0;
 if(!Number.isSafeInteger(held)||held<0||held>ITEMS[id].max)throw Error("背包数量无效。");
 if(op==="tankStock"){
  if(v.fish)throw Error("水景缸已有一条鱼，请先取回。");
  if(held<1)throw Error("背包没有这条鱼。");
  recordCollection(p);if(held===1)delete bag[id];else bag[id]=held-1;p.inventory=bag;
  const e=event(w,"house","把"+ITEMS[id].name+" ×1 放入私人月湾水景缸。");Object.assign(e,{eventType:"homeAquariumStocked",placeId:HOUSE.location,itemId:id,quantity:1});
  p.homeAquarium={item:id,eventId:e.id,at:w.minute};return e.text;
 }
 if(v.fish?.item!==id)throw Error("水景缸没有这条鱼。");
 if(held>=ITEMS[id].max)throw Error("背包空间不足，请先腾出空间。");
 recordCollection(p);bag[id]=held+1;p.inventory=bag;delete p.homeAquarium;
 const e=event(w,"house","从私人月湾水景缸取回"+ITEMS[id].name+" ×1。");Object.assign(e,{eventType:"homeAquariumWithdrawn",placeId:HOUSE.location,itemId:id,quantity:1,evidenceIds:[v.fish.eventId]});return e.text;
}
function homePortraitWallAction(w,data){
 const v=homePortraitWallView(w),slot=data.slot,op=data.operation,p=w.player;
 if(!HOME_PORTRAIT_SLOTS.includes(slot)||!["portraitDisplay","portraitClear"].includes(op))throw Error("未知合影墙位置或操作。");
 if(!v.near)throw Error("请实际走到居民小屋3个合法通行格内布置合影墙。");
 const prior=v.slots[slot],saved=Object.fromEntries(HOME_PORTRAIT_SLOTS.filter(s=>v.slots[s]).map(s=>{const {id,portraitId,eventId,at}=v.slots[s];return [s,{id,portraitId,eventId,at}]}));
 if(op==="portraitClear"){
  if(!prior||data.displayId!==prior.eventId)throw Error("画框状态已变化，请重新同步。");
  delete saved[slot];p.homePortraitWall=saved;const e=event(w,"house","旅人取下小屋的一张旅行合影，原纪念卡仍在合影册。");Object.assign(e,{eventType:"homePortraitCleared",slot,npcId:prior.id,placeId:"cottage",evidenceIds:[prior.eventId,prior.portraitId]});return e.text;
 }
 const photo=v.records.find(r=>r.id===data.id&&r.eventId===data.portraitId);
 if(!photo)throw Error("请先亲自取得对应居民的原始合影。");
 if((prior?.eventId??null)!==data.displayId)throw Error("画框状态已变化，请重新同步。");
 if(Object.values(v.slots).some(r=>r?.id===photo.id))throw Error("同一张合影已挂在画框里，请先取下。");
 const n=w.npcs.find(n=>n.id===photo.id),e=event(w,"house","旅人在私人小屋"+(slot==="left"?"左":"右")+"侧画框展示了与"+(n?.name||"居民")+"的真实旅行合影。");
 Object.assign(e,{eventType:"homePortraitDisplayed",slot,npcId:photo.id,placeId:"cottage",evidenceIds:[photo.eventId]});
 p.homePortraitWall={...saved,[slot]:{id:photo.id,portraitId:photo.eventId,eventId:e.id,at:e.at}};return "已"+(prior?"更换":"挂上")+"合影，原纪念卡保留。";
}
function houseAction(w,data){
 const p=w.player,h=houseView(w),op=data.operation;
 if(op==="medalDisplay"||op==="medalClear")return medalShelfAction(w,data);
 if(op==="portraitDisplay"||op==="portraitClear")return homePortraitWallAction(w,data);
 if(op==="tankStock"||op==="tankWithdraw")return homeAquariumAction(w,data);
 // Real inventory transfers are atomic with the current authenticated save.
 // Furniture inventory and quest-only goods never enter this chest.
 if(op==="deposit"||op==="withdraw"){
  const id=data.item,q=data.quantity;
  if(typeof id!=="string"||!CHEST_ITEMS.includes(id)||!Number.isSafeInteger(q)||q<1||q>ITEMS[id].max)throw Error("储藏物品或数量无效。");
  if(!landmarkNear(p,HOUSE.location))throw Error("请先沿可通行路线走到居民小屋3格内。");
  if(!h.chestPlaced)throw Error("请先摆放橡木储藏箱。");
  const held=p.inventory?.[id]||0,stored=h.storage[id]||0;
  if(!Number.isSafeInteger(held)||held<0||held>ITEMS[id].max)throw Error("背包数量无效。");
  if(op==="deposit"&&(held<q||h.stored+q>h.capacity))throw Error(held<q?"背包物品不足。":"储藏箱空间不足。");
  if(op==="withdraw"&&(stored<q||held+q>ITEMS[id].max))throw Error(stored<q?"储藏箱物品不足。":"背包空间不足。");
  const bag={...p.inventory},storage={...h.storage},delta=op==="deposit"?q:-q;
  if((bag[id]=held-delta)===0)delete bag[id];if((storage[id]=stored+delta)===0)delete storage[id];
  // Preserve prior discoveries, but do not count a transfer as a new acquisition.
  recordCollection(p);p.inventory=bag;p.house={owned:h.owned,placements:h.placements,storage};
  const e=event(w,"house",(op==="deposit"?"在橡木储藏箱存放":"从橡木储藏箱取出")+ITEMS[id].name+" ×"+q+"。");
  Object.assign(e,{eventType:op==="deposit"?"chestDeposited":"chestWithdrawn",placeId:HOUSE.location,itemId:id,quantity:q});
  return e.text;
 }
 if(data.quantity!==undefined&&data.quantity!==1)throw Error("家具数量无效。");
 const at=place=>{if(distance(p,PLACES[place])>3)throw Error("请先前往"+PLACES[place].name+"附近。")};
 const receipt=text=>{p.house={owned:h.owned,placements:h.placements,storage:h.storage};event(w,"house",text);return text};
 if(op==="buy"){
  at(HOUSE.shop);
  if(typeof data.item!=="string"||!Object.hasOwn(FURNITURE,data.item))throw Error("家具种类无效。");
  const item=FURNITURE[data.item];
  if(item.inputs)throw Error("此家具只能用材料制作。");
  if(h.owned[data.item]>=item.max)throw Error("此家具已达拥有上限。");
  if(!Number.isSafeInteger(p.coins)||p.coins<item.price)throw Error("星币不足。");
  h.owned[data.item]++;p.coins-=item.price;return receipt("购买"+item.name+" ×1，花费 "+item.price+" 星币。");
 }
 if(op==="craft"){
  if(!landmarkNear(p,HOUSE.shop))throw Error("请沿可通行路线走到齿轮工坊3格内。");
  if(typeof data.item!=="string"||!Object.hasOwn(FURNITURE,data.item)||!FURNITURE[data.item].inputs)throw Error("制作配方无效。");
  const item=FURNITURE[data.item],bag={...p.inventory};
  if(h.owned[data.item]>=item.max)throw Error("此家具已达拥有上限。");
  for(const [id,n] of Object.entries(item.inputs))if(!Number.isSafeInteger(bag[id])||bag[id]<n||bag[id]>ITEMS[id].max)throw Error("缺少制作原料。");
  recordCollection(p);
  for(const [id,n] of Object.entries(item.inputs))if((bag[id]-=n)===0)delete bag[id];
  p.inventory=bag;h.owned[data.item]++;p.house={owned:h.owned,placements:h.placements,storage:h.storage};
  const e=event(w,"house","在齿轮工坊制作"+item.name+" ×1。");
  Object.assign(e,{eventType:"furnitureCrafted",placeId:HOUSE.shop,itemId:data.item,inputs:{...item.inputs},quantity:1});
  return e.text;
 }
 // Move or exchange two exact cells in one private save revision. A filled
 // chest/tank is never removed; its contents and display evidence stay put.
 if(op==="relocate"){
  if(!landmarkNear(p,HOUSE.location))throw Error("请实际走到居民小屋3个合法通行格内移动家具。");
  const from=houseCell(data.fromX,data.fromY),to=houseCell(data.x,data.y);
  if(from===null||to===null||from===to||Object.hasOwn(HOUSE.reserved,from)||Object.hasOwn(HOUSE.reserved,to))throw Error("请选择两个不同的可布置格。");
  const item=h.placements[from],target=h.placements[to]??null;
  if(!item||item!==data.item||target!==data.targetItem)throw Error("家具位置已变化，请重新同步后选择。");
  if(target===item)throw Error("相同家具不需要交换。");
  if(target)h.placements[from]=target;else delete h.placements[from];h.placements[to]=item;
  p.house={owned:h.owned,placements:h.placements,storage:h.storage};
  const text=target?"交换"+FURNITURE[item].name+"与"+FURNITURE[target].name+"，原有内容保留。":"移动"+FURNITURE[item].name+"，原有内容保留。";
  const e=event(w,"house",text);Object.assign(e,{eventType:"furnitureRelocated",placeId:HOUSE.location,itemId:item,swappedItem:target,from:{x:data.fromX,y:data.fromY},to:{x:data.x,y:data.y}});return text;
 }
 if(op==="place"||op==="remove"){
  at(HOUSE.location);const key=houseCell(data.x,data.y);
  if(key===null||Object.hasOwn(HOUSE.reserved,key))throw Error("这个位置不可布置家具。");
  if(op==="remove"){
   const id=h.placements[key];if(!id)throw Error("这里没有可收回的家具。");
   if(id==="chest"&&h.stored>0)throw Error("请先取空橡木储藏箱，再收回家具。");
   if(id==="homeAquarium"&&homeAquariumView(w,h).fish)throw Error("请先取回水景缸里的鱼，再收回家具。");
   delete h.placements[key];return receipt("收回"+FURNITURE[id].name+"，家具存入储物箱。");
  }
  if(typeof data.item!=="string"||!Object.hasOwn(FURNITURE,data.item))throw Error("家具种类无效。");
  if(h.placements[key])throw Error("这里已有家具，请先收回。");
  if(h.available[data.item]<1)throw Error("储物箱没有可摆放的家具。");
  h.placements[key]=data.item;const text=receipt("布置"+FURNITURE[data.item].name+"。"),e=w.events.at(-1);Object.assign(e,{eventType:"furniturePlaced",placeId:HOUSE.location,itemId:data.item,cell:key});recordJourneyProof(w,e);return text;
 }
 throw Error("未知小屋操作。");
}
// The model chooses one existing template for tomorrow, never prices,
// inventory, quantity or today's already accepted board. The record survives
// planning TTL, but remains bounded to the current and following game days.
function scheduleAICommission(w,proposal){
 const day=Math.floor(w.minute/1440),target=day+1;
 if(!proposal||proposal.day!==target||typeof proposal.id!=="string"||plannedDailyRequest(w,target))return false;
 const spec=AI_DAILY_REQUESTS.find(r=>r.id===proposal.id&&w.npcs.some(n=>n.id===r.npc));
 if(!spec)return false;
 const n=w.npcs.find(n=>n.id===spec.npc),e=event(w,"ai",n.name+" 决定在明天发布委托「"+spec.name+"」，需要"+ITEMS[spec.item].name+" ×1。");
 Object.assign(e,{eventType:"aiCommissionPlanned",requestId:spec.id,requestDay:target,npcId:n.id});
 w.aiDailyRequests=[...(Array.isArray(w.aiDailyRequests)?w.aiDailyRequests:[]).filter(r=>r?.day===day&&r.id!==undefined),{day:target,id:spec.id,eventId:e.id}].slice(-2);
 remember(n,e);return true;
}
// A board acceptance never grants goods. Delivery consumes a real held item.
function dailyAction(w,data){
 const p=w.player,d=dailyView(w);
 if(!d||data.day!==d.day||data.id!==d.id)throw Error("委托已到期或变化，请重新查看每日委托。");
 if(data.quantity!==undefined&&data.quantity!==1)throw Error("委托数量无效。");
 if(data.operation==="accept"){
  if(d.status!=="available")throw Error("今天的委托已经接取或完成。");
  p.dailyRequest={day:d.day,id:d.id,status:"accepted"};
  const text="接取日常委托："+d.name+"。";event(w,"daily",text);return text;
 }
 if(data.operation==="deliver"){
  if(d.status!=="accepted")throw Error("请先接取委托；每日奖励只可领取一次。");
  const n=w.npcs.find(n=>n.id===d.npc);if(!n||!near(w,n))throw Error("请先走到委托居民身边。");
  const bag=p.inventory||{},count=bag[d.item]||0;
  if(count<1)throw Error("背包中没有"+ITEMS[d.item].name+"。");
  const next={...bag};if(count===1)delete next[d.item];else next[d.item]=count-1;
  recordCollection(p);p.inventory=next;p.coins+=d.reward;p.dailyRequest={day:d.day,id:d.id,status:"complete"};
  const before=n.relationships.player||0;changeRelationship(n,"player",d.relation);
  const text="完成日常委托「"+d.name+"」，交付"+ITEMS[d.item].name+" ×1，获得 "+d.reward+" 星币、好感 +"+(n.relationships.player-before)+"。";
  const e=event(w,"daily",text);e.eventType="dailyCompleted";e.requestId=d.id;e.requestDay=d.day;if(d.origin==="ai"){e.origin="ai";e.evidenceIds=[d.planningEventId]}
  remember(n,e,"旅行者完成了我的日常委托「"+d.name+"」，交付给我一份"+ITEMS[d.item].name+"。谢谢你的帮助！");
  return text;
 }
 throw Error("未知委托操作。");
}
// A three-stage personal story. The flower is consumed only when pressed
// at the observatory; the final reward and verified memory are granted once.
function postcardAction(w,data){
 const p=w.player,v=postcardView(w),n=w.npcs.find(n=>n.id===POSTCARD_STORY.npc);
 if(!n)throw Error("绘溪不在小镇。");
 const close=()=>{if(!postcardNear(w,n))throw Error("请先沿可通行路线走到绘溪身边。")};
 if(data.operation==="accept"){
  if(v.status!=="available")throw Error("故事已经接取。");close();
  const e=event(w,"story","接取「"+v.title+"」：绘溪邀请旅行者选两页实际自然观察。");
  Object.assign(e,{eventType:"storyAccepted",storyId:v.id});
  p.postcardStory={id:v.id,status:"accepted",acceptedAt:w.minute,acceptedEventId:e.id};
  remember(n,e,"我请旅行者选出两种亲自观察过的小镇景象，制作风景明信片。");
  return "已接取绘溪的故事，选两页自然观察并前往彩云画室。";
 }
 if(data.operation==="draft"){
  if(v.status!=="accepted")throw Error("请先接取故事；明信片只能排版一次。");
  if(!landmarkNear(p,v.place))throw Error("请到彩云画室 3 格内制作。");
  const ids=data.scenes;
  if(!Array.isArray(ids)||ids.length!==2||new Set(ids).size!==2||ids.some(id=>typeof id!=="string"||!v.records.some(r=>r.id===id)))throw Error("请选择两种不同且已经实际收录的自然观察。");
  const selected=ids.map(id=>v.records.find(r=>r.id===id));
  const e=event(w,"story","旅行者在彩云画室用「"+selected.map(s=>s.title).join("」和「")+"」制作了风景明信片。");
  Object.assign(e,{eventType:"postcardDrafted",storyId:v.id,placeId:v.place,evidenceIds:selected.map(s=>s.record.eventId)});
  p.postcardStory={...p.postcardStory,status:"drafted",scenes:[...ids],draftEventId:e.id};
  return "明信片已制作，找到绘溪分享这两页风景。";
 }
 if(data.operation==="finish"){
  if(v.status!=="drafted"||v.selected.length!==2)throw Error("请先制作明信片；奖励只能领取一次。");close();
  const before=n.relationships.player||0;p.coins+=v.reward;changeRelationship(n,"player",v.relation);
  const names=v.selected.map(s=>s.title).join("」和「"),e=event(w,"story","完成「"+v.title+"」：旅行者与绘溪分享了「"+names+"」明信片，获得 "+v.reward+" 星币。");
  Object.assign(e,{eventType:"storyCompleted",storyId:v.id,reward:v.reward,evidenceIds:[p.postcardStory.draftEventId,...v.selected.map(s=>s.record.eventId)]});
  p.postcardStory={...p.postcardStory,status:"complete",completedAt:w.minute,completionEventId:e.id};
  remember(n,e,"旅行者把亲眼记录的「"+names+"」做成明信片，与我分享了小镇的颜色。");
  return "绘溪收藏了这张明信片！获得 "+v.reward+" 星币、好感 +"+(n.relationships.player-before)+"。";
 }
 throw Error("未知明信片故事操作。");
}
// The brewing milestone is earned only by the actual recipe transaction.
function recordHomeStoryCraft(w,e){
 const v=homeStoryView(w);if(!v||v.status!=="accepted"||!v.chestPlaced||!v.stovePlaced||e.eventType!=="recipeCrafted"||e.stationKind!=="homeStove"||e.placeId!==HOUSE.location||e.itemId!==HOME_STORY.item)return;
 const h=houseView(w),layout={chest:Object.keys(h.placements).find(k=>h.placements[k]==="chest"),stove:Object.keys(h.placements).find(k=>h.placements[k]==="stove")};
 e.homeStoryId=v.id;e.homeLayout=layout;e.evidenceIds=[v.acceptedEventId];
 w.player.homeStory={...w.player.homeStory,status:"brewed",craftEventId:e.id,brewedAt:e.at,layout};
}
function homeStoryAction(w,data){
 const p=w.player,v=homeStoryView(w),n=w.npcs.find(n=>n.id===HOME_STORY.npc);
 if(data.quantity!==undefined&&data.quantity!==1)throw Error("故事委托数量无效。");
 if(!n||!postcardNear(w,n))throw Error("请先沿可通行路线走到砾石身边。");
 if(data.operation==="accept"){
  if(v.status!=="available")throw Error("故事已经接取。");
  const e=event(w,"story","接取「"+v.title+"」："+v.opening);
  Object.assign(e,{eventType:"storyAccepted",storyId:v.id,npcId:n.id});
  p.homeStory={id:v.id,status:"accepted",acceptedAt:w.minute,acceptedEventId:e.id};remember(n,e,"我请旅行者布置储藏箱和暖炉，然后在家里泡一杯星莓茶。");
  return "接取砾石的故事，布置小屋并在家泡一杯星莓茶。";
 }
 if(data.operation==="finish"){
  if(v.status!=="brewed")throw Error("请先实际摆放两件家具并在家冲泡星莓茶；奖励只能领取一次。");
  if(!Number.isSafeInteger(v.held)||v.held<1)throw Error("请先在背包准备星莓茶 ×1。");
  const next={...p.inventory};if(--next[v.item]===0)delete next[v.item];recordCollection(p);p.inventory=next;
  const before=n.relationships.player||0;p.coins+=v.reward;changeRelationship(n,"player",v.relation);
  const e=event(w,"story","完成「"+v.title+"」：旅人在有储藏箱与暖炉的小屋实际冲泡了星莓茶，并带给砾石一份。砾石颁发家园认证，奖励 "+v.reward+" 星币。");
  Object.assign(e,{eventType:"storyCompleted",storyId:v.id,npcId:n.id,reward:v.reward,evidenceIds:[v.acceptedEventId,v.craftEventId]});
  p.homeStory={...p.homeStory,status:"complete",completionEventId:e.id,completedAt:w.minute};
  remember(n,e,"旅行者在暖心小屋实际冲泡过星莓茶，又带给我一份茶。我为这间真实布置过储藏箱与暖炉的小屋颁发家园认证。");
  return "获得家园认证！"+v.reward+" 星币、好感 +"+(n.relationships.player-before)+"。";
 }
 throw Error("未知家园故事操作。");
}
function forestStoryAction(w,data){
 const p=w.player,v=forestStoryView(w),n=w.npcs.find(n=>n.id===v.npc);
 if(data.quantity!==undefined&&data.quantity!==1)throw Error("故事数量无效。");
 if(!n||!postcardNear(w,n))throw Error("请沿可通行道路走到青禾身边3格内。");
 if(data.operation==="accept"){
  if(v.status!=="available")throw Error("育种计划已经接取。");
  const e=event(w,"story","接取「"+v.title+"」："+v.opening);Object.assign(e,{eventType:"storyAccepted",storyId:v.id,npcId:n.id});
  p.forestStory={id:v.id,status:"accepted",acceptedEventId:e.id,acceptedAt:e.at};remember(n,e,"我请旅行者记录东境两处景象，并带回一份风铃藤丝，期待培育风铃花。");
  return "已接取林间育种计划。实地记录两种东境景象，并收集风铃藤丝。";
 }
 if(data.operation==="finish"){
  if(v.status!=="accepted")throw Error("请先接取育种计划，奖励只可领取一次。");
  if(v.count!==2)throw Error("请先实际收录松泉晨光和林间风铃两项自然观察。");
  const held=p.inventory?.[v.item]??0;if(!Number.isSafeInteger(held)||held<1||held>ITEMS[v.item].max)throw Error("背包需要风铃藤丝 ×1。");
  const next={...p.inventory};if(--next[v.item]===0)delete next[v.item];recordCollection(p);p.inventory=next;
  const before=n.relationships.player||0;p.coins+=v.reward;changeRelationship(n,"player",v.relation);
  const notes=v.notes.map(s=>s.record.eventId),e=event(w,"story","完成「"+v.title+"」：旅人带回松泉晨光、林间风铃的实际记录和风铃藤丝 ×1。青禾解锁风铃花种子，奖励 "+v.reward+" 星币。");
  Object.assign(e,{eventType:"storyCompleted",storyId:v.id,npcId:n.id,itemId:v.item,quantity:1,reward:v.reward,cropUnlocked:v.crop,evidenceIds:[v.acceptedEventId,...notes]});
  p.forestStory={...p.forestStory,status:"complete",completionEventId:e.id,completedAt:e.at,noteEventIds:notes};
  remember(n,e,"旅行者带回了松泉晨光和林间风铃的实际自然记录，又交给我一份风铃藤丝。我完成了林间育种调查，为旅行者解锁风铃花种子。");
  return "青禾的林间育种计划已完成！解锁风铃花种子，获得 "+v.reward+" 星币、好感 +"+(n.relationships.player-before)+"。";
 }
 throw Error("未知育种计划操作。");
}
function recordSoupStoryCraft(w,e){
 const v=soupStoryView(w);if(v?.status!=="accepted"||e.eventType!=="recipeCrafted"||e.itemId!==v.item||e.quantity!==1)return;
 w.player.soupStory={...w.player.soupStory,status:"cooked",craftEventId:e.id,craftedAt:e.at};e.soupStoryId=v.id;
}
function recordSoupStoryShare(w,n,e,meal){
 const v=soupStoryView(w);if(v?.status!=="cooked"||e.eventType!=="mealContribution"||e.itemId!==v.item||meal.eventType!=="travelerMeal"||meal.npcId!==n.id||e.npcId!==n.id||meal.itemId!==v.item||!e.evidenceIds?.includes(meal.id)||e.satietyGained<=0||!postcardNear(w,n))return;
 w.player.soupStory={...w.player.soupStory,status:"shared",shareEventId:e.id,sharedAt:e.at,recipient:n.id,gain:e.satietyGained,mealEventId:meal.id,delivery:"direct"};delete w.player.soupStory.pendingPantry;e.soupStoryId=v.id;
}
function soupStoryAction(w,data){
 const v=soupStoryView(w),p=w.player,n=w.npcs.find(n=>n.id===v.npc);
 if(data.quantity!==undefined&&data.quantity!==1)throw Error("故事委托数量无效。");
 if(!n||!postcardNear(w,n))throw Error("请先沿可通行路线走到蓝团身边3格内。");
 if(data.operation==="accept"){
  if(v.status!=="available")throw Error("暖汤故事已经接取。");
  const e=event(w,"story","接取「"+v.title+"」："+v.opening);Object.assign(e,{eventType:"storyAccepted",storyId:v.id,npcId:n.id});
  p.soupStory={id:v.id,status:"accepted",acceptedAt:w.minute,acceptedEventId:e.id};remember(n,e,"我请旅行者亲手熬一份暖湾鱼汤，分享给实际饥饿的居民。");return "已接取蓝团的暖汤故事。";
 }
 if(data.operation==="finish"){
  if(v.status!=="shared")throw Error("请先实际制作暖湾鱼汤，并分享给真正饥饿的居民；奖励仅可领取一次。");
  if(!Number.isSafeInteger(p.coins)||p.coins<0||p.coins>Number.MAX_SAFE_INTEGER-v.reward)throw Error("钱包状态无效。");
  const before=n.relationships.player||0;p.coins+=v.reward;changeRelationship(n,"player",v.relation);
  const e=event(w,"story","完成「"+v.title+"」：旅行者亲手制作暖湾鱼汤，"+v.recipientName+"实际用餐恢复 "+v.gain+" 饱腹。蓝团奖励 "+v.reward+" 星币。");
  Object.assign(e,{eventType:"storyCompleted",storyId:v.id,npcId:n.id,reward:v.reward,evidenceIds:[v.acceptedEventId,v.craftEventId,v.shareEventId],...(v.delivery==="pantry"?{delivery:"pantry",pantryStockId:v.pantryStockId,mealEventId:v.mealEventId}:{})});
  p.soupStory={...p.soupStory,status:"complete",shareEventId:v.shareEventId,sharedAt:v.sharedAt,recipient:v.recipient,gain:v.gain,mealEventId:v.mealEventId,delivery:v.delivery,...(v.delivery==="pantry"?{pantryStockId:v.pantryStockId}:{}),completionEventId:e.id,completedAt:w.minute};delete p.soupStory.pendingPantry;remember(n,e,"旅行者完成了暖汤故事：亲手制作暖湾鱼汤，并让"+v.recipientName+"实际恢复 "+v.gain+" 点饱腹。");
  return "完成暖汤故事！获得 "+v.reward+" 星币、蓝团好感 +"+(n.relationships.player-before)+"。";
 }
 throw Error("未知暖汤故事操作。");
}
function districtStoryAction(w,data){
 const v=districtStoryView(w),p=w.player,n=w.npcs.find(n=>n.id===DISTRICT_STORY.npc);
 if(data.quantity!==undefined&&data.quantity!==1)throw Error("档案委托数量无效。");
 if(p.districtStory?.status==="complete")throw Error("街区生活档案已提交，不可重复领取。");
 if(data.operation==="accept"){
  if(v.status!=="available"||!postcardNear(w,n))throw Error("请实际走到橙璃身边3格内接取未开始的档案。");
  const e=event(w,"story","橙璃请旅人到图书馆、集市、码头记录真实的街区生活。");
  Object.assign(e,{eventType:"storyAccepted",storyId:v.id,npcId:n.id});
  p.districtStory={id:v.id,status:"accepted",acceptedAt:e.at,acceptedEventId:e.id,records:[]};remember(n,e);return "已接取街区生活档案，请亲自走访三处地标。";
 }
 if(v.status!=="accepted")throw Error("请先接取橙璃的档案委托。");
 if(data.operation==="survey"){
  const id=data.place;if(!v.places.includes(id)||!landmarkNear(p,id)||v.records.some(r=>r.place===id))throw Error("请到尚未记录的指定地标3个合法通行格内。");
  const point={x:p.x,y:p.y},residents=districtPresent(w,id),weather=climateAt(w.minute).weather;
  const e=event(w,"story","旅人在"+PLACES[id].name+"记录街区现场："+WEATHER[weather].name+"，"+(residents.length?residents.map(n=>n.name).join("、")+"实际在场":"没有停留中的居民")+"。");
  Object.assign(e,{eventType:"districtSurvey",storyId:v.id,placeId:id,point,residents,weather,evidenceIds:[v.acceptedEventId]});
  p.districtStory={...p.districtStory,records:[...v.records,{place:id,eventId:e.id,at:e.at,point,residents,weather}]};
  return "已收录"+PLACES[id].name+"的现场档案 · "+(v.count+1)+"/3。";
 }
 if(data.operation==="finish"){
  if(v.count!==3||!postcardNear(w,n))throw Error("请完成三个真实街区档案，再走到橙璃身边提交。");
  if(!Number.isSafeInteger(p.coins)||p.coins<0||p.coins>Number.MAX_SAFE_INTEGER-v.reward)throw Error("钱包状态无效。");
  const before=n.relationships.player||0;p.coins+=v.reward;changeRelationship(n,"player",v.relation);
  const e=event(w,"story","橙璃核验旅人实际走访的图书馆、集市、码头三页现场档案，完成街区生活档案。");
  Object.assign(e,{eventType:"storyCompleted",storyId:v.id,npcId:n.id,reward:v.reward,evidenceIds:v.records.map(a=>a.eventId)});
  p.districtStory={...p.districtStory,status:"complete",completedAt:e.at,completionEventId:e.id,records:v.records};
  remember(n,e);return "橙璃已归档三页街区生活记录！获得 "+v.reward+" 星币、好感 +"+(n.relationships.player-before)+"。";
 }
 throw Error("未知街区档案操作。");
}
function storyAction(w,data){
 if(data.id===DISTRICT_STORY.id)return districtStoryAction(w,data);
 if(data.id===SOUP_STORY.id)return soupStoryAction(w,data);
 if(data.id===FOREST_STORY.id)return forestStoryAction(w,data);
 if(data.id===HOME_STORY.id)return homeStoryAction(w,data);
 if(data.id===POSTCARD_STORY.id)return postcardAction(w,data);
 const p=w.player,s=storyView(w),n=w.npcs.find(n=>n.id===STORY.npc),op=data.operation;
 if(data.id!==STORY.id||(data.quantity!==undefined&&data.quantity!==1))throw Error("故事委托或数量无效。");
 if(!n)throw Error("夜铃不在小镇。");
 const nearResident=()=>{if(!near(w,n))throw Error("请走到夜铃当前所在位置附近。")};
 if(op==="accept"){
  if(s.status!=="available")throw Error("故事已经接取。");nearResident();
  p.story={id:STORY.id,status:"accepted",acceptedAt:w.minute};
  const e=event(w,"story","接取故事委托「"+STORY.title+"」。"+STORY.opening);Object.assign(e,{eventType:"storyAccepted",storyId:STORY.id});
  remember(n,e,"我请旅行者帮我准备一朵月光花，作为观星日记的标本。");return "夜铃讲述了观星日记的故事。去准备一朵月光花吧。";
 }
 if(op==="press"){
  if(s.status!=="accepted")throw Error("请先接取故事，标本只能制作一次。");
  if(distance(p,PLACES[STORY.place])>3)throw Error("请前往观星台附近制作标本。");
  const bag=p.inventory||{},count=bag[STORY.item]||0;if(count<1)throw Error("背包中没有月光花。");
  recordCollection(p);const next={...bag};if(count===1)delete next[STORY.item];else next[STORY.item]=count-1;p.inventory=next;
  p.story={...p.story,status:"pressed",pressedAt:w.minute};
  const e=event(w,"story","在观星台压制月光花标本 ×1，已记录在观星日记。");Object.assign(e,{eventType:"storyPressed",storyId:STORY.id});
  return STORY.pressed;
 }
 if(op==="finish"){
  if(s.status!=="pressed")throw Error("请先制作标本；故事奖励只可领取一次。");nearResident();
  const before=n.relationships.player||0;p.coins+=STORY.reward;changeRelationship(n,"player",STORY.relation);
  const e=event(w,"story","完成故事「"+STORY.title+"」：旅行者制作了月光花标本并告诉夜铃。"+STORY.journal);Object.assign(e,{eventType:"storyCompleted",storyId:STORY.id,reward:STORY.reward});
  p.story={...p.story,status:"complete",completedAt:w.minute,completionEventId:e.id};
  remember(n,e,"旅行者帮我把一朵月光花压进观星日记，完成了「"+STORY.title+"」。"+STORY.journal);
  return "夜铃写下了日记！获得 "+STORY.reward+" 星币、好感 +"+(n.relationships.player-before)+"。";
 }
 throw Error("未知故事操作。");
}
function createNPC(w,data){if(w.npcs.filter(n=>n.id.startsWith("custom-")).length>=3)throw Error("最多创建三位自定义居民（另有十位默认居民）");const name=sText(data.name,15),personality=sText(data.personality,160);if(!name||!personality)throw Error("请填写名字和性格");if(w.npcs.some(n=>n.name===name))throw Error("名字已存在");let n=makeNPC({id:"custom-"+w.seq,name,role:"新居民",personality,color:"#9edb99",accent:"#589d8a",home:"cottage"});if(!w.player)delete n.relationships.player;w.npcs.push(n);const e=event(w,"world",name+"搬进了小镇。");remember(n,e);return n}
// A low-energy resident commits to an actual recovery break. Hysteresis avoids
// leaving the moment energy passes 25 and immediately becoming exhausted again.
const RECOVERY_START=25,RECOVERY_END=60;
const RECOVERY_STATIONS=["cafe","bakery","tea"];
function recoveryPlan(w,n){
 const home=PLACES[n.home]?n.home:"cottage",existing=n.recovery;
 const valid=existing&&[home,...RECOVERY_STATIONS].includes(existing.place);
 if(n.energy>=RECOVERY_START&&(!valid||n.energy>=RECOVERY_END))return null;
 let place=valid?existing.place:home;
 if(!valid&&w.minute%1440>=7*60&&w.minute%1440<20*60){
  let shortest=pathTo(n,PLACES[home])?.length??Infinity;
  for(const id of RECOVERY_STATIONS){
   const len=pathTo(n,PLACES[id])?.length??Infinity;
   if(len<shortest){place=id;shortest=len}
  }
 }
 return {id:n.id,destination:place,action:"rest",goal:PLACES[place].name+" · 恢复体力至 "+RECOVERY_END,say:""};
}
function rulesDecisions(w){
 return w.npcs.map(n=>{
  const recovery=recoveryPlan(w,n);if(recovery)return recovery;
  const routine=residentRoutineAt(n,w.minute,w);
  return {id:n.id,destination:routine.place,action:routine.action,goal:routine.goal,say:""};
 });
}
// Optional friend visit, using only actual reciprocal resident affinity and
// short, legal routes. No new model request, and no compulsory social time.
const MEETING_PLACES=new Set(["plaza","library","cafe","garden","market","bakery","workshop","park","observatory","atelier","postoffice","meadow","tea","spring","forest"]);
const FRIEND_MAX_ROUTE=10,FRIEND_INTERVAL=10,FRIEND_PAIR_COOLDOWN=6;
function freePlan(d){return d&&["socialize","wander"].includes(d.action)}
function remainingBlock(w,n){
 const schedule=SCHEDULES[n.id]||CUSTOM_SCHEDULE,hour=w.minute%1440/60;
 return Math.floor(((schedule.find(x=>x[0]>hour)?.[0]??24)*60-w.minute%1440)/30);
}
function mutualFriend(a,b){return Math.min(Number(a.relationships?.[b.id]||0),Number(b.relationships?.[a.id]||0))}
function goalVisitEligible(w,n,checkAttempt=true){
 const goal=residentAspiration(w,n),day=Math.floor(w.minute/1440);
 return goal?.kind==="social"&&!goal.complete&&!goal.expired&&!goal.progress.some(p=>Math.floor(p.at/1440)===day)&&(!checkAttempt||n.lastGoalVisitDay!==day);
}
function friendMeetingCandidate(w,plans,onlyNeed=false){
 if(w.conversation||w.socialInvitation||w.friendMeeting||w.turn-(w.lastFriendMeetingTurn??-FRIEND_INTERVAL)<FRIEND_INTERVAL)return null;
 const routine=new Map(rulesDecisions(w).map(d=>[d.id,d])),wet=["rain","snow"].includes(climateAt(w.minute).weather),free=w.npcs.filter(n=>n.energy>=40&&!n.destination&&freePlan(plans.find(d=>d.id===n.id)));
 const choices=[];
 for(let i=0;i<free.length;i++)for(let j=i+1;j<free.length;j++){
  const a=free[i],b=free[j],key=pairKey(a.id,b.id),affinity=mutualFriend(a,b),last=w.socialCooldowns?.[key]??-FRIEND_PAIR_COOLDOWN;
  const safe=[a,b].every(n=>residentSatiety(n)>20&&w.shoppingTrip?.id!==n.id&&!n.recovery&&!w.lifePlan?.agendas?.some(q=>q.id===n.id&&!["done","cancelled"].includes(q.stage))&&freePlan(routine.get(n.id)));
  const needy=[a,b].filter(residentSocialNeed),need=needy.length>0&&affinity>=0&&safe;
  const owners=[a,b].filter(n=>goalVisitEligible(w,n)),goal=owners.length>0&&affinity>=0&&safe&&([a,b].every(n=>residentSatiety(n)>30)||need)&&w.lastGoalVisitDay!==Math.floor(w.minute/1440);
  if((onlyNeed&&!need&&!goal)||(!need&&!goal&&affinity<2)||w.turn-last<FRIEND_PAIR_COOLDOWN||!socialTopic(w,a,b,key))continue;
  const ap=plans.find(d=>d.id===a.id),bp=plans.find(d=>d.id===b.id);
  const possible=[...new Set([ap.destination,bp.destination,a.location,b.location,...(need||goal?MEETING_PLACES:[])])].filter(p=>MEETING_PLACES.has(p)&&(!wet||!OUTDOOR_LEISURE.has(p)));
  for(const destination of possible){
   if(ap.destination===destination&&bp.destination===destination)continue;
   const routeMax=goal?12:FRIEND_MAX_ROUTE;
   if(distance(a,PLACES[destination])>routeMax||distance(b,PLACES[destination])>routeMax)continue;
   const pa=pathTo(a,PLACES[destination]),pb=pathTo(b,PLACES[destination]);if(!pa||!pb||Math.max(pa.length,pb.length)>routeMax||pa.length+pb.length===0)continue;
   const ticks=Math.max(1,Math.ceil(Math.max(pa.length,pb.length)/NPC_STEP_TILES));
   if(Math.min(remainingBlock(w,a),remainingBlock(w,b))<ticks+(goal?1:2))continue;
   // Bounded preference rather than letting already-close friends monopolize encounters.
   choices.push({ids:[a.id,b.id],key,destination,ticks,steps:pa.length+pb.length,last,score:Math.min(affinity,10)-Math.floor((pa.length+pb.length)/3)+(need?6+needy.length:goal?4+owners.length:0)+aspirationPriority(w,a,"social")+aspirationPriority(w,b,"social"),...(need?{needIds:needy.map(n=>n.id)}:{}),...(goal?{goalIds:owners.map(n=>n.id)}:{})});
  }
 }
 return choices.sort((a,b)=>b.score-a.score||a.last-b.last||a.steps-b.steps||a.key.localeCompare(b.key)||a.destination.localeCompare(b.destination))[0]||null;
}
function friendMeetingPlans(w,plans,allowCreate=true,allowNeed=false){
 let meet=w.friendMeeting;
 if(meet){
  const members=meet.ids.map(id=>w.npcs.find(n=>n.id===id)),matching=w.conversation&&pairKey(...w.conversation.participants.map(p=>p.id))===meet.key;
  const wet=["rain","snow"].includes(climateAt(w.minute).weather);
  if((!matching&&w.turn>=meet.expiresTurn)||members.some(n=>!n||n.energy<25||!freePlan(plans.find(d=>d.id===n.id))||n.destination&&n.destination!==meet.destination||(["need","aspiration"].includes(meet.origin))&&(residentSatiety(n)<=(meet.origin==="aspiration"&&!meet.needIds?.length?30:20)||w.shoppingTrip?.id===n.id||!freePlan(rulesDecisions(w).find(d=>d.id===n.id))||meet.origin==="aspiration"&&w.lifePlan?.agendas?.some(q=>q.id===n.id&&!["done","cancelled"].includes(q.stage)))||meet.origin==="ai"&&["work","rest"].includes(rulesDecisions(w).find(d=>d.id===n.id)?.action))||meet.origin==="aspiration"&&!matching&&(!meet.goalIds?.some(id=>members.find(n=>n?.id===id)&&goalVisitEligible(w,members.find(n=>n?.id===id),false))||members.length===2&&members.every(Boolean)&&mutualFriend(members[0],members[1])<0)||wet&&OUTDOOR_LEISURE.has(meet.destination)||w.conversation&&!matching){
   if(["need","aspiration"].includes(meet.origin)&&!matching){
    for(const n of members.filter(Boolean)){const other=members.find(x=>x&&x.id!==n.id);if(n.destination===meet.destination&&other&&n.arrivalGoal==="与"+other.name+"在"+PLACES[meet.destination].name+"见面"){delete n.destination;delete n.arrivalAction;delete n.arrivalGoal;delete n.routeOrigin}}
    const e=event(w,"meeting",meet.names.join("与")+" 的主动会面已取消，尚未发生交流。");Object.assign(e,{eventType:meet.origin==="aspiration"?"aspirationMeetingCancelled":"socialNeedMeetingCancelled",participants:meet.ids.slice(),placeId:meet.destination,evidenceIds:[meet.eventId]});
   }
   delete w.friendMeeting;meet=null;
  }
 }
 if(!meet){
  if(!allowCreate&&!allowNeed)return plans;
  const choice=friendMeetingCandidate(w,plans,!allowCreate);if(!choice)return plans;
  const names=choice.ids.map(id=>w.npcs.find(n=>n.id===id).name);
  const need=!!choice.needIds,goal=!!choice.goalIds,needNames=need?choice.needIds.map(id=>w.npcs.find(n=>n.id===id).name):[],goalNames=goal?choice.goalIds.map(id=>w.npcs.find(n=>n.id===id).name):[];
  const e=event(w,"meeting",goal?goalNames.join("与")+" 为三日生活目标「联络邻里」计划在"+PLACES[choice.destination].name+"与邻居见面（"+(need?"同时有社交需求，":"")+"尚未交流）。":need?needNames.join("与")+" 想找人交流，"+names.join("与")+" 计划在"+PLACES[choice.destination].name+"见面（尚未开始交流）。":names.join("与")+" 想在"+PLACES[choice.destination].name+"见面。");
  Object.assign(e,{eventType:goal?"aspirationMeetingIntent":need?"socialNeedMeetingIntent":"friendMeetingIntent",participants:choice.ids.slice(),placeId:choice.destination,...(need?{needIds:choice.needIds}:{}),...(goal?{goalIds:choice.goalIds,origin:"aspiration"}:need?{origin:"need"}:{})});
  meet=w.friendMeeting={ids:choice.ids,key:choice.key,destination:choice.destination,names,createdTurn:w.turn,expiresTurn:w.turn+choice.ticks+1,eventId:e.id,phase:"walking",...(need?{needIds:choice.needIds}:{}),...(goal?{origin:"aspiration",goalIds:choice.goalIds}:need?{origin:"need"}:{})};
  w.lastFriendMeetingTurn=w.turn;
  if(goal){w.lastGoalVisitDay=Math.floor(w.minute/1440);for(const id of choice.goalIds)w.npcs.find(n=>n.id===id).lastGoalVisitDay=w.lastGoalVisitDay;}
 }
 return plans.map(d=>{
  if(!meet.ids.includes(d.id))return d;
  const other=w.npcs.find(n=>n.id===meet.ids.find(id=>id!==d.id));
  return {...d,destination:meet.destination,action:"socialize",goal:"与"+other.name+"在"+PLACES[meet.destination].name+"见面"+(meet.topicLabel?" · "+meet.topicLabel:""),say:""};
 });
}
const AI_MEETING_TOPICS=Object.freeze({ideas:"交流新想法",stories:"分享生活故事",plans:"讨论接下来的安排"});
function cleanAIMeeting(w,m){
 if(!m||!Array.isArray(m.ids)||m.ids.length!==2||m.ids[0]===m.ids[1]||
    !m.ids.every(id=>typeof id==="string"&&w.npcs.some(n=>n.id===id))||
    !MEETING_PLACES.has(m.destination)||typeof m.topic!=="string"||!Object.hasOwn(AI_MEETING_TOPICS,m.topic))return null;
 return {ids:m.ids.slice(),destination:m.destination,topic:m.topic};
}
// Compact, currently feasible meeting choices for the existing model call.
// This is advisory, not a reservation: the unchanged engine validates again.
function aiMeetingOptions(w){
 if(w.conversation||w.socialInvitation||w.friendMeeting||w.turn-(w.lastFriendMeetingTurn??-FRIEND_INTERVAL)<FRIEND_INTERVAL)return [];
 const routine=new Map(rulesDecisions(w).map(d=>[d.id,d])),wet=["rain","snow"].includes(climateAt(w.minute).weather);
 const available=w.npcs.filter(n=>n.energy>=40&&!n.destination&&!n.recovery&&residentSatiety(n)>20&&freePlan(routine.get(n.id))&&
  w.shoppingTrip?.id!==n.id&&!w.lifePlan?.agendas?.some(a=>a.id===n.id&&!["done","cancelled"].includes(a.stage))&&remainingBlock(w,n)>=3);
 const routes=new Map(available.map(n=>[n.id,new Map([...MEETING_PLACES].flatMap(id=>{
  if(wet&&OUTDOOR_LEISURE.has(id)||distance(n,PLACES[id])>FRIEND_MAX_ROUTE)return [];
  const path=pathTo(n,PLACES[id]);return path&&path.length<=FRIEND_MAX_ROUTE?[[id,path.length]]:[];
 }))]));
 const choices=[];
 for(let i=0;i<available.length;i++)for(let j=i+1;j<available.length;j++){
  const a=available[i],b=available[j],key=pairKey(a.id,b.id);
  if(w.turn-(w.socialCooldowns?.[key]??-FRIEND_PAIR_COOLDOWN)<FRIEND_PAIR_COOLDOWN||mutualFriend(a,b)<0)continue;
  const topics=Object.keys(AI_MEETING_TOPICS).filter(topic=>topicAvailable(w.socialHistory?.[key],"aiMeeting:"+topic,w.turn));if(!topics.length)continue;
  const time=Math.min(remainingBlock(w,a),remainingBlock(w,b)),need=Math.min(residentSocialLevel(a),residentSocialLevel(b)),pair=[];
  for(const [destination,stepsA] of routes.get(a.id)){
   const stepsB=routes.get(b.id).get(destination);if(stepsB===undefined)continue;
   const ticks=Math.max(1,Math.ceil(Math.max(stepsA,stepsB)/NPC_STEP_TILES));if(time<ticks+2)continue;
   pair.push({ids:[a.id,b.id],destination,topics,steps:[stepsA,stepsB],time,need});
  }
  pair.sort((x,y)=>Math.max(...x.steps)-Math.max(...y.steps)||x.steps[0]+x.steps[1]-y.steps[0]-y.steps[1]||x.destination.localeCompare(y.destination));
  if(pair.length)choices.push(pair[0]);
 }
 return choices.sort((a,b)=>a.need-b.need||a.steps[0]+a.steps[1]-b.steps[0]-b.steps[1]||a.ids.join("|").localeCompare(b.ids.join("|"))).slice(0,3).map(({need,...option})=>option);
}
function installAIMeeting(w,m,plans){
 if(!m||w.conversation||w.socialInvitation||w.friendMeeting||w.turn-(w.lastFriendMeetingTurn??-FRIEND_INTERVAL)<FRIEND_INTERVAL)return;
 m=cleanAIMeeting(w,m);if(!m)return;
 const [a,b]=m.ids.map(id=>w.npcs.find(n=>n.id===id)),key=pairKey(a.id,b.id),rule=rulesDecisions(w);
 const wet=["rain","snow"].includes(climateAt(w.minute).weather);
 if(wet&&OUTDOOR_LEISURE.has(m.destination)||w.turn-(w.socialCooldowns?.[key]??-FRIEND_PAIR_COOLDOWN)<FRIEND_PAIR_COOLDOWN||
    !topicAvailable(w.socialHistory?.[key],"aiMeeting:"+m.topic,w.turn))return;
 if([a,b].some(n=>n.energy<40||n.destination||!freePlan(plans.find(d=>d.id===n.id))||
   ["work","rest"].includes(rule.find(d=>d.id===n.id)?.action)))return;
 const paths=[a,b].map(n=>pathTo(n,PLACES[m.destination]));
 if(paths.some(p=>!p||p.length>FRIEND_MAX_ROUTE))return;
 const ticks=Math.max(1,Math.ceil(Math.max(...paths.map(p=>p.length))/NPC_STEP_TILES));
 if(Math.min(remainingBlock(w,a),remainingBlock(w,b))<ticks+2)return;
 const names=[a.name,b.name],topicLabel=AI_MEETING_TOPICS[m.topic];
 const e=event(w,"meeting",names.join("与")+" 自主决定前往"+PLACES[m.destination].name+"，计划："+topicLabel+"。");
 Object.assign(e,{eventType:"aiMeetingIntent",origin:"ai",participants:m.ids.slice(),placeId:m.destination,topic:m.topic});
 w.friendMeeting={...m,key,names,origin:"ai",topicLabel,createdTurn:w.turn,expiresTurn:w.turn+ticks+1,eventId:e.id,phase:"walking"};
 w.lastFriendMeetingTurn=w.turn;
}
function modelDestinationAllowed(w,id){return LOCS.includes(id)&&(id!=="bayShelter"||bayShelterOpen(w))}
function modelPlanningPlaces(w){return Object.fromEntries(Object.entries(PLACES).filter(([id])=>modelDestinationAllowed(w,id)))}
function validPlan(w,d){return d&&typeof d==="object"&&w.npcs.some(n=>n.id===d.id)&&modelDestinationAllowed(w,d.destination)&&ACTIONS.includes(d.action)}
// "walk" is an engine transit state, not an activity to remain in on arrival.
function settledAction(action){return action==="walk"?"wander":action}
function cleanPlan(d){return {id:d.id,destination:d.destination,action:settledAction(d.action),goal:sText(d.goal,90),say:sText(d.say,120)}}
function mergeModelDecisions(w,result){
 const seen=new Map();
 if(Array.isArray(result?.decisions))for(const d of result.decisions)if(validPlan(w,d)&&!seen.has(d.id))seen.set(d.id,cleanPlan(d));
 const fallbackIds=[];
 const decisions=rulesDecisions(w).map(d=>{const n=w.npcs.find(n=>n.id===d.id);if(seen.has(d.id)&&!recoveryPlan(w,n))return seen.get(d.id);fallbackIds.push(d.id);return d});
 return {decisions,fallbackIds};
}
function normalizeDecisions(w,result){if(!result||!Array.isArray(result.decisions))throw Error("模型返回的行动列表不完整");
const seen=new Set();let arr=[];for(const d of result.decisions){if(!validPlan(w,d)||seen.has(d.id))continue;seen.add(d.id);arr.push(cleanPlan(d))}
if(arr.length!==w.npcs.length)throw Error("模型没有返回每位居民的有效计划");return arr}
// Authoritative, bounded two-person sessions. Opening lines are visible immediately;
// two cheap ticks later the single completed transcript becomes a shared memory.
const SOCIAL_COOLDOWN=3, TOPIC_COOLDOWN=12, INVITE_TURNS=3, INVITE_MS=25000;
function pairKey(a,b){return [a,b].sort().join("|")}
function canTalk(n){return n&&!n.recovery&&!(n.destination&&n.routeOrigin==="fruitVisit")&&n.action!=="rest"&&n.arrivalAction!=="rest"&&n.energy>=RECOVERY_START}
// The same short legal approach is required for new, continuing and
// passing conversations. A Manhattan shortcut across a pond or wall is
// not an actual encounter. At radius two the bounded search visits <=13 cells.
function eligiblePair(a,b){return canTalk(a)&&canTalk(b)&&mapSocialReach(a,b)}
// A working orchard seller does not begin a new long conversation while
// a validated hungry customer is actually approaching. Existing sessions
// and urgent schedule/need changes still win during revalidation.
function fruitVisitServing(w,n){return n?.id==="qing"&&!!w.fruitVisitTrip&&w.npcs.some(x=>x.id===w.fruitVisitTrip.id&&x.destination==="orchard"&&x.routeOrigin==="fruitVisit")}
function canStartConversation(w,a,b){return eligiblePair(a,b)&&!professionFocus(w,a)&&!professionFocus(w,b)&&!fruitVisitServing(w,a)&&!fruitVisitServing(w,b)}
function topicAvailable(history,key,turn){return !Number.isFinite(history?.topics?.[key])||turn-history.topics[key]>=TOPIC_COOLDOWN}
function socialTopic(w,a,b,key){
 const history=w.socialHistory?.[key],climate=climateAt(w.minute);
 // Weather is a genuine current-world fact. Use today's actual event ID only
 // when retained; one weather conversation per pair per game day.
 if(["rain","snow"].includes(climate.weather)){
  const k="weather:"+climate.day;
  if(history?.weatherDay!==climate.day&&!Number.isFinite(history?.topics?.[k])){
   const e=w.events.slice().reverse().find(e=>e.eventType==="calendarDay"&&e.day===climate.day&&e.weather===climate.weather&&Number.isInteger(e.id));
   return {key:k,label:"聊聊今天的"+climate.weatherName,weather:climate.weather,weatherDay:climate.day,evidenceIds:e?[e.id]:[]};
  }
 }
 // Only structured, actual arrivals are evidence. Old saves can still use the daily topic.
 for(const e of w.events.slice().reverse()){
  if(w.minute-e.at>180)break;
  if(e.eventType!=="arrival"||!PLACES[e.placeId]||![a.id,b.id].includes(e.npcId)||!Number.isInteger(e.id))continue;
  const k="arrival:"+e.npcId+":"+e.placeId;if(!topicAvailable(history,k,w.turn))continue;
  return {key:k,label:"聊聊"+PLACES[e.placeId].name,placeId:e.placeId,subjectId:e.npcId,evidenceIds:[e.id]};
 }
 return topicAvailable(history,"daily",w.turn)?{key:"daily",label:"聊聊今天的生活",evidenceIds:[]}:null;
}
function socialPairs(w,turn=w.turn,includeFocused=false){
 const out=[],cooldowns=w.socialCooldowns||{};
 for(let i=0;i<w.npcs.length;i++)for(let j=i+1;j<w.npcs.length;j++){
  const a=w.npcs[i],b=w.npcs[j],key=pairKey(a.id,b.id),last=cooldowns[key]??-SOCIAL_COOLDOWN;
  if([a,b].some(n=>n.lastSocial?.kind==="harborBreak"&&n.lastSocial.at===w.minute)||!(includeFocused?eligiblePair(a,b):canStartConversation(w,a,b))||turn-last<SOCIAL_COOLDOWN)continue;
  const topic=socialTopic(w,a,b,key);if(topic)out.push({a,b,key,last,topic});
 }
 // One in three ticks uses strictly least-recent ordering for exploration.
 const bias=p=>turn%3===0?0:Math.min(3,Math.max(0,mutualFriend(p.a,p.b))/4);
 return out.sort((x,y)=>(x.last-bias(x))-(y.last-bias(y))||x.key.localeCompare(y.key));
}
function socialLine(v){return typeof v==="string"?sText(v,60):""}
function validExchange(w,proposal){
 if(!Array.isArray(proposal)||proposal.length!==2)return null;
 const lines=proposal.map(l=>({id:typeof l?.id==="string"?l.id:"",text:socialLine(l?.text)}));
 return lines[0].id!==lines[1].id&&lines.every(l=>l.text&&w.npcs.some(n=>n.id===l.id))?lines:null;
}
function ruleExchange(a,b){
 const openings={hui:"你觉得今天小镇的天空是什么颜色？",post:"今天路过哪里最有趣？",mi:"今天想尝尝什么口味的面包？",shi:"最近有什么想修理的东西？",qing:"今天的果园很适合散步，你想去看看吗？",xi:"河面今天很平静，你想听旅行故事吗？",ye:"你喜欢观察星空吗？",bai:"今天发现了什么有趣的事？",cheng:"你今天的计划进展如何？",lan:"今天忙些什么呢？记得照顾好自己呀！"};
 const responses={hui:"我想把今天的小镇色彩画下来。",post:"我想整理邮路，顺路和邻居们打招呼。",mi:"我正在准备新鲜的面包，等会儿来尝尝吧。",shi:"我想去工坊做些新工具，有需要可以来找我。",qing:"果园里有新鲜的果子，我打算摘一些。",xi:"我想沿河走走，晚些时候回码头。",ye:"我想记录新的星象，夜晚来观星台吧！",bai:"我想读些新故事，再把有趣的发现记下来。",cheng:"我在整理今天的计划，等会儿想读一读资料。",lan:"我想逛逛花园，再想想朋友们爱吃什么！"};
 return [{id:a.id,text:openings[a.id]||"很高兴遇见你，今天过得怎么样？"},{id:b.id,text:responses[b.id]||"今天想做点自己喜欢的事，有空再聊。"}];
}
function groundedOpening(topic,a,b){
 if(topic.meetingTopic)return [{id:a.id,text:"很高兴在这里见到你！我们来"+topic.label+"吧。"},
  {id:b.id,text:"好呀！我现在的安排是："+sText(b.goal,26)+"。"}];
 if(topic.weather==="rain"||topic.weather==="snow"){
  const weather=WEATHER[topic.weather].name;
  return [{id:a.id,text:"今天是"+weather+"，你有什么新的安排？"},{id:b.id,text:"我现在的计划是："+sText(b.goal,30)+"。路上注意安全！"}];
 }
 if(!topic.placeId)return ruleExchange(a,b);
 const subject=topic.subjectId===a.id?a:b,other=subject===a?b:a,place=PLACES[topic.placeId].name;
 // The traveler describes their own persisted arrival, not a claimed observation of someone else's activity.
 return [{id:subject.id,text:"我今天到过"+place+"，想和你聊聊这趟行程。"},{id:other.id,text:"原来你去了"+place+"！你接下来有什么打算？"}];
}
// Enrich an already-authorized, actual rule exchange, never create a new
// meeting for the feature or change pair selection, timing, gains or cooldown.
function fairExchangeCandidate(w,a,b,place){
 const s=SEASON_FAIRS.find(f=>f.place===place&&fairCondition(f.id,w.minute));
 if(!s||!residentFairAt(a,s)||!residentFairAt(b,s)||fairSocialView(w,s.id)||w.conversation?.fairExchange?.id===s.id)return null;
 const year=climateAt(w.minute).year,records=[a,b].map(n=>residentFairHistory(n).find(r=>r.id===s.id&&climateAt(r.at).year===year&&r.at<=w.minute));
 if(records.some(r=>!r))return null;
 const snapshots=[a,b].map((n,i)=>n.memory.find(m=>m.type==="residentFair"&&m.eventId===records[i].eventId&&m.sourceSnapshot?.eventId===records[i].eventId)?.sourceSnapshot);
 if(snapshots.some((m,i)=>!m||m.at!==records[i].at))return null;
 return {id:s.id,at:w.minute,evidenceIds:records.map(r=>r.eventId),evidenceSnapshots:snapshots};
}
function fairExchangeLines(a,b,f){
 const fair=SEASON_FAIRS.find(s=>s.id===f.id);
 const name=fair.name;
 if(f.id==="autumn"&&[a.id,b.id].includes("mi")&&[a.id,b.id].includes("hui")){
  return [{id:"mi",text:"绘溪，秋实集市的彩旗真好看！你想画下这个场景吗？"},{id:"hui",text:"蜜芽，我也很喜欢！想把秋日集市的颜色留在画册里。"}];
 }
 const first={spring:"春芽花会的彩旗真有春天的感觉！",summer:"夏汐水岸会的水岸布置真清爽！",autumn:"秋实集市的暖色布置真有秋天的感觉！",winter:"冬暖炉边会的彩旗让冬日也有暖意。"}[f.id];
 return [{id:a.id,text:b.name+"，"+first},{id:b.id,text:a.name+"，我也在"+name+"休闲过，能在这里再遇见你真好。"}];
}
function recordFairExchange(w,e,f,kind,lines){
 if(!f||fairSocialHistory(w).some(r=>r.id===f.id&&climateAt(r.at).year===climateAt(f.at).year)||lines.length!==2)return;
 w.fairSocial=[{id:f.id,at:f.at,eventId:e.id,kind,evidenceIds:f.evidenceIds.slice(),lines:lines.map(l=>({id:l.id,name:l.name,text:l.text}))},...fairSocialHistory(w).filter(r=>r.id!==f.id)];
}
// A real completed work interval is a shareable experience, not a planned
// occupation. Enrich the second half of a spontaneous conversation only.
function workExchangeCandidate(w,session,a,b){
 const day=Math.floor(w.minute/1440),key=pairKey(a.id,b.id);
 if(session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||
   session.dialogue.some(l=>l.source!=="rule")||Math.floor(session.openedAt/1440)!==day||
   w.socialHistory?.[key]?.workDay===day)return null;
 const records=[a,b].flatMap(n=>{
  const v=professionView(w,n);
  if(!v.complete||v.completedAt>session.openedAt||v.eventId>=MEMORY_PERSONAL_EVENT_BASE)return [];
  const e=w.events.find(e=>e.id===v.eventId&&e.eventType==="professionComplete"&&e.npcId===n.id&&
    e.professionDay===day&&e.at===v.completedAt&&e.minutes===60&&PLACES[e.placeId]&&
    (n.id==="post"?POSTAL_STATIONS.includes(e.placeId):e.placeId===v.place));
  return e?[{id:n.id,eventId:e.id,snapshot:eventSnapshot(e),label:n.id==="post"?"两站邮路":v.label}]:[];
 });
 if(!records.length)return null;
 const first=records[0],other=first.id===a.id?b:a,second=records.find(r=>r.id===other.id);
 return {day,records,lines:[{id:first.id,text:"说到今天，我已经完成了"+first.label+"，想和你分享一下。"},
  {id:other.id,text:second?"我也完成了今天的"+second.label+"！辛苦啦。":"辛苦啦！忙完工作也记得好好休息。"}]};
}
// The next naturally occurring conversation can recall a previous exchange
// if both residents retain the exact, independent public conversation memory.
// Do not use private player chat, open sessions, recursive recollections or
// unstructured guesses about historical place/topic.
function reunionExchangeCandidate(w,session,a,b){
 const day=Math.floor(w.minute/1440),key=pairKey(a.id,b.id),history=w.socialHistory?.[key];
 if(session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||
   session.dialogue.some(l=>l.source!=="rule")||Number.isSafeInteger(history?.reunionDay)&&day-history.reunionDay<2)return null;
 const ids=[a.id,b.id].sort();
 const valid=(m)=>m?.type==="chat"&&Number.isSafeInteger(m.eventId)&&m.eventId>0&&m.eventId<MEMORY_PERSONAL_EVENT_BASE&&
  m.eventId>(history?.reunionEventId??0)&&Number.isSafeInteger(m.at)&&m.at<session.openedAt&&Math.floor(m.at/1440)<day&&w.minute-m.at<=7*1440&&
  m.sourceSnapshot?.eventId===m.eventId&&m.sourceSnapshot.at===m.at&&typeof m.sourceSnapshot.text==="string"&&
  typeof m.sessionId==="string"&&m.sessionId.endsWith("-"+key);
 for(const m of a.memory.filter(valid).sort((x,y)=>y.at-x.at||y.eventId-x.eventId)){
  const other=b.memory.find(q=>valid(q)&&q.eventId===m.eventId&&q.at===m.at&&q.sessionId===m.sessionId&&q.sourceSnapshot.text===m.sourceSnapshot.text);
  if(!other)continue;
  const old=w.events.find(e=>e.id===m.eventId&&e.at===m.at&&e.sessionId===m.sessionId);
  if(old&&eventSnapshot(old).text!==m.sourceSnapshot.text)continue;
  const f=old?sharedConversationFact(old):m.sharedConversation,g=old?f:other.sharedConversation;
  if(!f||!g||!Array.isArray(f.ids)||!Array.isArray(g.ids)||f.ids.join("|")!==ids.join("|")||g.ids.join("|")!==ids.join("|")||
    f.placeId!==g.placeId||f.openedAt!==g.openedAt||f.topic!==g.topic||!Number.isSafeInteger(f.openedAt)||f.openedAt<0||f.openedAt>m.at||
    f.placeId!==null&&!Object.hasOwn(PLACES,f.placeId)||typeof f.topic!=="string"||!f.topic.trim())continue;
  const where=f.placeId?PLACES[f.placeId].name:"小镇街道",priorDay=Math.floor(f.openedAt/1440)+1;
  return {day,snapshot:m.sourceSnapshot,lines:[{id:a.id,text:"还记得第"+priorDay+"天我们在"+where+"的交流吗？"},
    {id:b.id,text:"记得！那次聊的是"+sText(f.topic.replace(/^聊聊/,""),26)+"。很高兴今天又见到你。"}]};
 }
 return null;
}
// A resident can celebrate a real completed three-day goal once. Only the
// public completion event, verified two-day record and its public proof IDs
// may enter spontaneous dialogue; plans and player-private records never do.
function aspirationExchangeCandidate(w,session,a,b){
 if(session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||
   session.dialogue.some(l=>l.source!=="rule"))return null;
 const candidates=[a,b].flatMap(n=>{
  const goals=[n.aspiration,...(Array.isArray(n.aspirationHistory)?n.aspirationHistory:[])].map(aspirationRecord).filter(g=>g?.complete);
  return goals.flatMap(g=>{
   if((g.kind==="craft"&&Math.floor(g.completedAt/1440)===Math.floor(session.openedAt/1440))||g.completedAt>session.openedAt||session.openedAt-g.completedAt>3*1440||g.completedEventId<1||
     g.completedEventId>=MEMORY_PERSONAL_EVENT_BASE||g.completedEventId<=(n.lastAspirationSharedEventId??0))return [];
   const ids=g.progress.map(r=>r.eventId);
   if(new Set(ids).size!==2||ids.some(id=>id>=MEMORY_PERSONAL_EVENT_BASE||id>=g.completedEventId))return [];
   const e=w.events.find(e=>e.id===g.completedEventId&&e.eventType==="aspirationCompleted"&&e.npcId===n.id&&e.aspirationKind===g.kind&&
    e.at===g.completedAt&&Array.isArray(e.evidenceIds)&&e.evidenceIds.length===2&&e.evidenceIds.every((id,i)=>id===ids[i]));
   return e?[{n,g,event:e,snapshot:eventSnapshot(e)}]:[];
  });
 }).sort((x,y)=>y.event.at-x.event.at||y.event.id-x.event.id||x.n.id.localeCompare(y.n.id));
 const c=candidates[0];if(!c)return null;
 const other=c.n===a?b:a,label=ASPIRATION_TYPES[c.g.kind].title;
 const detail={craft:"两天都认真完成了职业活动",social:"在不同两天和邻居们好好聊了天",wellness:"在不同两天照顾好自己的餐食"}[c.g.kind];
 return {npcId:c.n.id,snapshot:c.snapshot,lines:[{id:c.n.id,text:"最近我完成了三日生活目标「"+label+"」！"+detail+"。"},
  {id:other.id,text:c.n.name+"，恭喜你！一步一步做到自己想做的事，真不容易。"}]};
}
// Spontaneous sharing needs an actual exhibit witness; hearing about it
// does not create a second first-person observation.
function aquariumExchangeCandidate(w,session,a,b){
 if(!w.aquarium?.length||session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||session.dialogue.some(l=>l.source!=="rule"))return null;
 for(const n of [a,b]){
  const other=n===a?b:a,learned=residentAquariumHistory(w,other);
  const record=residentAquariumHistory(w,n).find(r=>r.at<=session.openedAt&&session.openedAt-r.at<=7*1440&&!n.aquariumShared?.includes(r.item));
  if(!record)continue;
  const snapshot=n.memory.find(m=>m.eventId===record.eventId&&m.type==="aquariumSight")?.sourceSnapshot;
  if(snapshot)return {npcId:n.id,otherId:other.id,item:record.item,snapshot,exhibitId:record.exhibitId,lines:[{id:n.id,text:"我在月湾码头亲眼看到了水族展柜里的"+ITEMS[record.item].name+"！"},{id:other.id,text:learned.some(m=>m.item===record.item)?"原来你也看过它！下次路过可以再去看看。":"谢谢你告诉我，"+n.name+"。下次到码头我也想看看它。"}]};
 }
 return null;
}
// A meal recipient can tell a neighbor about a real, anonymous pantry
// receipt in an already permitted rule conversation. A listener only learns
// about the shelf; they do not receive a meal or fabricated memory of eating.
function pantryExchangeCandidate(w,session,a,b){
 if(session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||session.dialogue.some(l=>l.source!=="rule"))return null;
 const c=[a,b].flatMap(n=>residentPantryMeals(w,n).filter(r=>!r.shared&&r.at<=session.openedAt&&session.openedAt-r.at<=7*1440).map(r=>({n,r}))).sort((x,y)=>y.r.eventId-x.r.eventId)[0];
 if(!c)return null;
 const other=c.n===a?b:a,snapshot=c.n.memory.find(m=>m.eventId===c.r.eventId&&pantryMealMemory(m))?.sourceSnapshot;
 if(!snapshot)return null;
 return {npcId:c.n.id,otherId:other.id,item:c.r.item,donationId:c.r.donationId,snapshot,lines:[{id:c.n.id,text:"我在咖啡馆爱心餐架吃过"+ITEMS[c.r.item].name+"，谢谢那位好心的旅人！"},{id:other.id,text:"原来爱心餐架真的帮到了你！谢谢你分享这件事。"}]};
}
// A real packed meal can become a natural neighbor topic, without
// granting another meal or creating a second meeting. Higher-priority
// existing topics and model dialogue remain intact.
function portableRationShareCandidate(w,session,a,b){
 if(!portableRationOpen(w)||session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||session.dialogue.some(l=>l.source!=="rule")||["aquariumExchange","pantryExchange","bulletinExchange","repairExchange","artFeedback","repairFollowup","orchardWeatherShare","cafeFeedback","libraryBookDiscussion","hobbyShare","parkSeasonShare","starShare","workshopMaterialShare","workshopMaterialRelay"].some(k=>session[k]))return null;
 const candidates=[a,b].flatMap(n=>{
  const r=portableRationMeal(w,n),other=n===a?b:a;
  if(!r||r.at>session.openedAt||session.openedAt-r.at>3*1440||r.eventId<=(n.lastPortableRationSharedEventId??0))return [];
  const m=n.memory.find(m=>m.type==="meal"&&m.eventId===r.eventId&&m.at===r.at&&m.placeId===r.placeId&&m.evidenceIds?.[0]===r.packId&&m.sourceSnapshot?.eventId===r.eventId);
  const expected=n.name+" 在"+PLACES[r.placeId].name+"闲暇时自主食用了今天已打包的简餐，饱腹 +"+r.gain+"。";
  if(!m||m.sourceSnapshot.text!==expected)return [];
  return [{speakerId:n.id,listenerId:other.id,mealId:r.eventId,packId:r.packId,mealAt:r.at,placeId:r.placeId,gain:r.gain,snapshot:m.sourceSnapshot,lines:[{id:n.id,text:socialLine("我在"+PLACES[r.placeId].name+"休闲时吃了清晨打包的随身简餐，饱腹增加"+r.gain+"。")},{id:other.id,text:socialLine("原来你真的吃到了！这是你的亲身经历，我只是听你讲述。")}]}];
 }).sort((a,b)=>a.mealAt-b.mealAt||a.mealId-b.mealId);
 return candidates[0]||null;
}
function recordPortableRationShare(w,session,e){
 const r=session.portableRationShare;if(!r||e.source!=="rule"||session.dialogue.length<2||e.at-session.openedAt>60)return;
 const [a,b]=session.participants.map(p=>w.npcs.find(n=>n.id===p.id));if(!a||!b)return;
 const actual=portableRationShareCandidate(w,session,a,b);
 if(!actual||actual.speakerId!==r.speakerId||actual.listenerId!==r.listenerId||actual.mealId!==r.mealId||actual.packId!==r.packId||!actual.lines.every((l,i)=>session.dialogue[i]?.id===l.id&&session.dialogue[i]?.text===l.text&&session.dialogue[i]?.at===session.openedAt&&session.dialogue[i]?.source==="rule"))return;
 const {lines,...facts}=actual,speaker=w.npcs.find(n=>n.id===facts.speakerId);
 speaker.lastPortableRationSharedEventId=facts.mealId;e.portableRationShare=facts;
 e.evidenceIds=[...new Set([facts.mealId,facts.packId,...e.evidenceIds])].slice(0,3);
 e.evidenceSnapshots=[facts.snapshot,...e.evidenceSnapshots.filter(x=>x.eventId!==facts.mealId)].slice(0,3);
}
function portableRationHeardReply(w,n){
 const rows=portableRationHeardRecords(w,n);
 const m=rows[0],r=m?.portableRationShare,speaker=r&&w.npcs.find(a=>a.id===r.speakerId);
 return m?{reply:"我在"+clockDisplay(m.at)+"听"+speaker.name+"说，自己在"+PLACES[r.placeId].name+"实际吃了清晨打包的原有简餐，饱腹增加"+r.gain+"。这是我听来的经历，不是我亲自吃过。",evidenceIds:[m.eventId]}:{reply:"我没有听邻居亲口讲过实际食用随身简餐的可核实记忆。",evidenceIds:[]};
}

// Only a naturally started rule conversation may share an issue the
// post carrier already published. No new meetings, events or social gains.
function bulletinExchangeCandidate(w,session,a,b){
 const post=[a,b].find(n=>n.id==="post"),listener=post===a?b:a;
 if(!post||session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||session.dialogue.some(l=>l.source!=="rule"))return null;
 const issue=postalBulletinHistory(w).find(r=>r.at<=session.openedAt&&session.openedAt-r.at<=1440&&r.eventId>(post.lastBulletinSharedEventId??0));
 if(!issue)return null;
 const fact=issue.highlights.find(h=>h.kind!=="conversation"&&!h.residentIds.includes(listener.id))||issue.highlights.find(h=>!h.residentIds.includes(listener.id)&&!h.residentIds.includes("post"));
 if(!fact)return null;
 // A publication receipt is structured; if a matching raw event is still
 // present, recheck it too rather than trusting a goal or arbitrary dialogue.
 const done=w.events.find(e=>e.id===issue.eventId);
 if(done&&(done.eventType!=="professionComplete"||done.npcId!=="post"||done.at!==issue.at||done.evidenceIds?.join("|")!==issue.stops.map(s=>s.eventId).join("|")))return null;
 const raw=w.events.find(e=>e.id===fact.eventId);
 if(raw){const actual=postalBulletinFact(w,raw);if(!actual||actual.at!==fact.at||actual.kind!==fact.kind||actual.placeId!==fact.placeId||actual.residentIds.join("|")!==fact.residentIds.join("|"))return null;}
 const lines=[{id:"post",text:"镇报记下了："+postalBulletinHeadline(w,fact)},{id:listener.id,text:"谢谢小邮告诉我！这是镇报里的消息，我可不能说自己亲眼看过。"}].map(l=>({...l,text:socialLine(l.text)}));
 return {issueEventId:issue.eventId,issueAt:issue.at,factEventId:fact.eventId,factAt:fact.at,listenerId:listener.id,lines};
}
function repairExchangeLines(w,npcId,weather){
 const n=w.npcs.find(n=>n.id===npcId),spec=WORKSHOP_REPAIRS[npcId];if(!n||!spec)return [];
 return [{id:"shi",text:socialLine((weather==="rain"?"雨天慢些走！":weather==="snow"?"雪天小心！":"")+n.name+"，我在工坊完成了修理工作。这件修好的"+spec.tool+"还给你！")},{id:npcId,text:socialLine("谢谢砾石！我收下"+spec.tool+"，下次实际工作就用它。")}];
}
function workshopMaterialShareCandidate(w,session,a,b){
 const artisan=a?.id==="shi"?a:b?.id==="shi"?b:null,listener=artisan===a?b:a;
 if(!artisan||!listener||session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||session.dialogue.some(l=>l.source!=="rule"))return null;
 const noted=workshopMaterialShares(w),records=workshopMaterialRecords(w);if(records.invalid)return null;
 for(const r of records.rows.filter(r=>r.completedId&&r.completedAt<=session.openedAt&&!noted.some(x=>x.item===r.item)).sort((a,b)=>a.completedId-b.completedId)){
  const m=artisan.memory.find(m=>m.type==="workshopMaterial"&&m.itemId===r.item&&m.eventId===r.completedId&&m.at===r.completedAt&&m.sourceSnapshot?.eventId===r.completedId&&m.evidenceIds?.join("|")===[r.depositId,r.workId].join("|"));
  if(!m)continue;
  const title=WORKSHOP_MATERIAL_SAMPLES[r.item].name;
  return {item:r.item,sampleId:r.completedId,listenerId:listener.id,snapshot:m.sourceSnapshot,lines:[{id:"shi",text:socialLine("我用旅人送来的真实材料制作了《"+title+"》，已经放进工坊展示架。")},{id:listener.id,text:socialLine("谢谢砾石！这是你实际制作的，我是听你分享的，下次想去看看。")}]};
 }
 return null;
}
function recordWorkshopMaterialShare(w,session,e){
 const r=session.workshopMaterialShare;if(!r||e.source!=="rule"||session.dialogue.length<2)return;
 const [a,b]=session.participants.map(p=>w.npcs.find(n=>n.id===p.id)),actual=workshopMaterialShareCandidate(w,session,a,b);
 if(!actual||actual.item!==r.item||actual.sampleId!==r.sampleId||actual.listenerId!==r.listenerId||!actual.lines.every((l,i)=>session.dialogue[i]?.id===l.id&&session.dialogue[i]?.text===l.text&&session.dialogue[i]?.at===session.openedAt))return;
 const history=workshopMaterialShares(w);
 e.workshopMaterialShare={item:r.item,sampleId:r.sampleId,listenerId:r.listenerId};
 e.evidenceSnapshots=[actual.snapshot,...e.evidenceSnapshots.filter(x=>x.eventId!==r.sampleId)].slice(0,3);
 w.workshopMaterialShares=[...history,{...e.workshopMaterialShare,eventId:e.id,at:e.at}];
}
function workshopMaterialRelayCandidate(w,session,a,b){
 if(!a||!b||[a.id,b.id].includes("shi")||session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||session.dialogue.some(l=>l.source!=="rule"))return null;
 const relays=workshopMaterialRelays(w);
 for(const r of workshopMaterialShares(w).filter(r=>r.at<=session.openedAt&&!relays.some(q=>q.item===r.item)).sort((a,b)=>a.eventId-b.eventId)){
  const sender=[a,b].find(n=>n.id===r.listenerId),receiver=sender===a?b:a;
  if(!sender||!receiver)continue;
  const memory=sender.memory.find(m=>m.type==="chat"&&m.eventId===r.eventId&&m.at===r.at&&m.sourceSnapshot?.eventId===r.eventId&&m.sourceSnapshot?.at===r.at&&m.evidenceIds?.includes(r.sampleId));
  if(!memory)continue;
  const title=WORKSHOP_MATERIAL_SAMPLES[r.item].name;
  return {item:r.item,sampleId:r.sampleId,shareId:r.eventId,senderId:sender.id,receiverId:receiver.id,snapshot:memory.sourceSnapshot,lines:[{id:sender.id,text:socialLine("砾石亲口告诉我他制作了《"+title+"》。我只是听他说的，不是我自己看见的。")},{id:receiver.id,text:socialLine("谢谢"+sender.name+"转述！我现在知道这件事了，但还没有自己亲眼看见。")}]};
 }
 return null;
}
function recordWorkshopMaterialRelay(w,session,e){
 const r=session.workshopMaterialRelay;if(!r||e.source!=="rule"||session.dialogue.length<2)return;
 const [a,b]=session.participants.map(p=>w.npcs.find(n=>n.id===p.id)),actual=workshopMaterialRelayCandidate(w,session,a,b);
 if(!actual||["item","sampleId","shareId","senderId","receiverId"].some(k=>actual[k]!==r[k])||!actual.lines.every((l,i)=>session.dialogue[i]?.id===l.id&&session.dialogue[i]?.text===l.text&&session.dialogue[i]?.at===session.openedAt))return;
 const history=workshopMaterialRelays(w);
 e.workshopMaterialRelay=Object.fromEntries(["item","sampleId","shareId","senderId","receiverId"].map(k=>[k,r[k]]));
 e.evidenceIds=[...new Set([r.shareId,r.sampleId,...e.evidenceIds])].slice(0,3);
 e.evidenceSnapshots=[actual.snapshot,...e.evidenceSnapshots.filter(x=>x.eventId!==r.shareId)].slice(0,3);
 w.workshopMaterialRelays=[...history,{...e.workshopMaterialRelay,eventId:e.id,at:e.at}];
}
function workshopRepairCandidate(w,session,a,b){
 if(session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||!["workshop","market","bakery"].includes(session.location))return null;
 const n=a.id==="shi"?b:b.id==="shi"?a:null;if(!n||!Object.hasOwn(WORKSHOP_REPAIRS,n.id))return null;
 const history=workshopRepairHistory(w);if(history.some(r=>r.npcId===n.id))return null;
 const shi=a.id==="shi"?a:b;
 const m=shi.memory.slice().reverse().find(m=>{
  if(m.type!=="profession"||m.placeId!=="workshop"||m.professionDay!==Math.floor(m.at/1440)||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot?.at!==m.at||!m.sourceSnapshot?.text?.startsWith(shi.name+" 在齿轮工坊完成了连续 1 小时的工坊修理。")||m.at>session.openedAt||session.openedAt-m.at>3*1440||m.eventId<=0||m.eventId>=1000000000||history.some(r=>r.work.eventId===m.eventId))return false;
  const e=w.events.find(e=>e.id===m.eventId);
  return !e||e.eventType==="professionComplete"&&e.npcId==="shi"&&e.placeId==="workshop"&&e.minutes===60&&e.at===m.at;
 });
 return m?{npcId:n.id,workEventId:m.eventId,workAt:m.at,lines:repairExchangeLines(w,n.id,session.topic.weather)}:null;
}
function recordWorkshopRepair(w,session,e){
 const r=session.repairExchange;if(!r||e.source!=="rule"||!Array.isArray(e.dialogue)||e.dialogue.length<2)return;
 const [a,b]=session.participants.map(p=>w.npcs.find(n=>n.id===p.id));if(!a||!b)return;
 const candidate=workshopRepairCandidate(w,session,a,b);
 if(!candidate||candidate.npcId!==r.npcId||candidate.workEventId!==r.workEventId||candidate.workAt!==r.workAt||!candidate.lines.every((l,i)=>e.dialogue[i]?.id===l.id&&e.dialogue[i]?.text===l.text&&e.dialogue[i].at===session.openedAt))return;
 const history=workshopRepairHistory(w);
 e.repairExchange={npcId:r.npcId,workEventId:r.workEventId,workAt:r.workAt};
 w.workshopRepairs=[...history,{npcId:r.npcId,work:{eventId:r.workEventId,at:r.workAt},handoff:{eventId:e.id,openedAt:session.openedAt,at:e.at,placeId:session.location},use:null}];
}
function orchardWeatherShareCandidate(w,session,a,b){
 const q=a.id==="qing"?a:b.id==="qing"?b:null,listener=q===a?b:a;
 if(!q||session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather)return null;
 const shared=orchardWeatherShares(w),note=orchardWeatherHistory(w).find(r=>r.at<=session.openedAt&&!shared.some(x=>x.noteId===r.eventId));
 if(!note)return null;
 const label=ORCHARD_WEATHER.find(s=>s.id===note.weather).name;
 return {noteId:note.eventId,weather:note.weather,listenerId:listener.id,lines:[{id:"qing",text:socialLine(listener.name+"，我实际在果园记录过"+label+"，想和你分享。")},{id:listener.id,text:socialLine("谢谢青禾！这是你亲身观察的笔记，我只是听你分享。")}]};
}
function recordOrchardWeatherShare(w,session,e){
 const r=session.orchardWeatherShare;if(!r||e.source!=="rule"||session.dialogue.length<2)return;
 const [a,b]=session.participants.map(p=>w.npcs.find(n=>n.id===p.id));if(!a||!b)return;
 const actual=orchardWeatherShareCandidate(w,session,a,b);
 if(!actual||actual.noteId!==r.noteId||actual.weather!==r.weather||actual.listenerId!==r.listenerId||!actual.lines.every((l,i)=>session.dialogue[i]?.id===l.id&&session.dialogue[i]?.text===l.text&&session.dialogue[i]?.at===session.openedAt&&session.dialogue[i]?.source==="rule"))return;
 const rows=orchardWeatherShares(w);
 e.orchardWeatherShare={noteId:r.noteId,weather:r.weather,listenerId:r.listenerId};
 w.orchardWeatherShares=[...rows,{...e.orchardWeatherShare,eventId:e.id,openedAt:session.openedAt,at:e.at,placeId:session.location}];
}
function libraryBookDiscussionCandidate(w,session,a,b){
 if(!libraryBookClubOpen(w)||session.location!=="library"||session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||![a.id,b.id].includes("bai")||![a.id,b.id].includes("cheng"))return null;
 const rows=libraryBookClubHistory(w),done=libraryBookDiscussionHistory(w),pairs=LIBRARY_TRAILS.map(book=>({bookId:book.id,bai:rows.find(r=>r.bookId===book.id&&r.readerId==="bai"),cheng:rows.find(r=>r.bookId===book.id&&r.readerId==="cheng")})).filter(r=>r.bai&&r.cheng&&Math.max(r.bai.at,r.cheng.at)<=session.openedAt&&!done.some(d=>d.bookId===r.bookId)).sort((a,b)=>Math.max(a.bai.at,a.cheng.at)-Math.max(b.bai.at,b.cheng.at));
 const r=pairs[0];return r?{bookId:r.bookId,baiId:r.bai.eventId,chengId:r.cheng.eventId,lines:libraryBookDialogue(r.bookId)}:null;
}
function recordLibraryBookDiscussion(w,session,e){
 const r=session.libraryBookDiscussion;if(!r||e.source!=="rule"||session.dialogue.length<2)return;
 const [a,b]=session.participants.map(p=>w.npcs.find(n=>n.id===p.id));if(!a||!b)return;
 const actual=libraryBookDiscussionCandidate(w,session,a,b);
 if(!actual||actual.bookId!==r.bookId||actual.baiId!==r.baiId||actual.chengId!==r.chengId||!actual.lines.every((l,i)=>session.dialogue[i]?.id===l.id&&session.dialogue[i]?.text===l.text&&session.dialogue[i]?.at===session.openedAt&&session.dialogue[i]?.source==="rule"))return;
 const rows=libraryBookDiscussionHistory(w);e.libraryBookDiscussion={bookId:r.bookId,baiId:r.baiId,chengId:r.chengId};
 w.libraryBookDiscussions=[...rows,{...e.libraryBookDiscussion,eventId:e.id,openedAt:session.openedAt,at:e.at,placeId:session.location}];
}
function cafeFeedbackOpenAction(w,data,shared=w){
 if(data.operation!=="open"||cafeFeedbackOpen(shared))throw Error("代售反馈簿已开放或操作无效。");
 if(!w.player||(mapRoute(w.player,PLACES.cafe)?.length??Infinity)>3)throw Error("请实际走到云朵咖啡馆3个合法通行格内。");
 shared.cafeFeedbackOpenedAt=shared.minute;return "已开放面包代售反馈簿，等待蓝团与蜜芽自然会合。";
}
function cafeFeedbackCandidate(w,session,a,b){
 if(!cafeFeedbackOpen(w)||session.openedAt<w.cafeFeedbackOpenedAt||session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||![a.id,b.id].includes("lan")||![a.id,b.id].includes("mi"))return null;
 const last=cafeFeedbackHistory(w)[0]?.saleId??0;
 const r=cafeChronicleHistory(w).filter(r=>r.sale&&r.sale.at<=session.openedAt&&session.openedAt-r.sale.at<=7*1440&&r.sale.eventId>last&&r.sale.satietyGained>0&&w.npcs.some(n=>n.id===r.sale.buyerId)).sort((a,b)=>a.sale.eventId-b.sale.eventId)[0];
 if(!r)return null;
 const buyer=w.npcs.find(n=>n.id===r.sale.buyerId);
 return {saleId:r.sale.eventId,deliveryId:r.arrivalEventId,buyerId:buyer.id,saleAt:r.sale.at,lines:[{id:"lan",text:socialLine("蜜芽，我之前顺路送到咖啡馆的那份蜜果面包，有人买到了吗？")},{id:"mi",text:socialLine("有的！"+buyer.name+"实际买了并吃掉那份面包，付了3星币。谢谢你帮忙送到。")}]};
}
function recordCafeFeedback(w,session,e){
 const r=session.cafeFeedback;if(!r||e.source!=="rule"||session.dialogue.length<2)return;
 const [a,b]=session.participants.map(p=>w.npcs.find(n=>n.id===p.id));if(!a||!b)return;
 const actual=cafeFeedbackCandidate(w,session,a,b);
 if(!actual||actual.saleId!==r.saleId||actual.deliveryId!==r.deliveryId||actual.buyerId!==r.buyerId||actual.saleAt!==r.saleAt||!actual.lines.every((l,i)=>session.dialogue[i]?.id===l.id&&session.dialogue[i]?.text===l.text&&session.dialogue[i]?.at===session.openedAt&&session.dialogue[i]?.source==="rule"))return;
 const rows=cafeFeedbackHistory(w);e.cafeFeedback={saleId:r.saleId,deliveryId:r.deliveryId,buyerId:r.buyerId,saleAt:r.saleAt};
 w.cafeFeedbacks=[{...e.cafeFeedback,eventId:e.id,openedAt:session.openedAt,at:e.at,placeId:session.location},...rows].slice(0,4);
}
function workshopFollowupOpenAction(w,data,shared=w){
 if(data.operation!=="open")throw Error("未知工具回访操作。");
 if(workshopFollowupOpen(shared))throw Error("工具回访簿已经开放。");
 if(!w.player||(mapRoute(w.player,PLACES.workshop)?.length??Infinity)>3)throw Error("请实际走到齿轮工坊3个合法通行格内。");
 shared.workshopFollowupOpenedAt=shared.minute;return "工具回访簿已开放。实际使用过修好工具的邻居会在自然会合时交流反馈。";
}
function workshopFollowupCandidate(w,session,a,b){
 if(!workshopFollowupOpen(w)||session.openedAt<w.workshopFollowupOpenedAt||session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||!["workshop","market","bakery"].includes(session.location))return null;
 const n=a.id==="shi"?b:b.id==="shi"?a:null,r=n&&workshopRepairHistory(w).find(x=>x.npcId===n.id);
 if(!r?.use||r.use.at>session.openedAt||workshopFollowupHistory(w).some(x=>x.npcId===n.id))return null;
 const tool=WORKSHOP_REPAIRS[n.id].tool;
 return {npcId:n.id,useId:r.use.eventId,handoffId:r.handoff.eventId,lines:[{id:n.id,text:socialLine("砾石，上次你修好的"+tool+"我已经在实际工作中用过了，谢谢你！")},{id:"shi",text:socialLine("收到！我会把这次"+tool+"的使用反馈记在工具回访簿上。")}]};
}
function recordWorkshopFollowup(w,session,e){
 const r=session.repairFollowup;if(!r||e.source!=="rule"||session.dialogue.length<2)return;
 const [a,b]=session.participants.map(p=>w.npcs.find(n=>n.id===p.id));if(!a||!b)return;
 const actual=workshopFollowupCandidate(w,session,a,b);
 if(!actual||actual.npcId!==r.npcId||actual.useId!==r.useId||actual.handoffId!==r.handoffId||!actual.lines.every((l,i)=>session.dialogue[i]?.id===l.id&&session.dialogue[i]?.text===l.text&&session.dialogue[i]?.at===session.openedAt))return;
 const rows=workshopFollowupHistory(w);e.repairFollowup={npcId:r.npcId,useId:r.useId,handoffId:r.handoffId};
 w.workshopFollowups=[...rows,{...e.repairFollowup,eventId:e.id,openedAt:session.openedAt,at:e.at,placeId:session.location}];
}
function recordRepairedToolUse(w,n,e){
 const history=workshopRepairHistory(w),r=history.find(row=>row.npcId===n.id&&!row.use&&row.handoff.at<e.at);
 if(!r||e.eventType!=="professionComplete"||e.npcId!==n.id||e.minutes!==60||e.id<=r.handoff.eventId||e.at-60<r.handoff.at)return;
 if(n.id==="post"&&(!Array.isArray(e.evidenceIds)||e.evidenceIds.length!==2||!e.evidenceIds.every(id=>w.events.some(x=>x.id===id&&x.eventType==="postalStop"&&x.npcId==="post"&&x.at-30>=r.handoff.at))))return;
 e.repairedToolUse={npcId:n.id,handoffEventId:r.handoff.eventId,workEventId:r.work.eventId};
 r.use={eventId:e.id,at:e.at,placeId:e.placeId};w.workshopRepairs=history;
}
function artistFeedbackCandidate(w,session,a,b){
 const viewer=a.id==="hui"?b:b.id==="hui"?a:null;
 if(!viewer||!w.artistExhibits?.length||session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||session.dialogue.some(l=>l.source!=="rule"))return null;
 const history=artistFeedbackHistory(w),visit=residentArtVisits(w,viewer).find(v=>v.at<=session.openedAt&&session.openedAt-v.at<=7*1440&&!history.some(r=>r.visitId===v.eventId));
 if(!visit)return null;
 const snapshot=viewer.memory.find(m=>m.eventId===visit.eventId&&m.type==="residentArtViewed")?.sourceSnapshot;
 return snapshot?{npcId:viewer.id,place:visit.place,visitId:visit.eventId,exhibitId:visit.exhibitId,snapshot,lines:artistFeedbackLines(visit)}:null;
}
function recordArtistFeedback(w,session,e){
 const r=session.artFeedback;if(!r||e.source!=="rule"||session.dialogue.length<2)return;
 const viewer=w.npcs.find(n=>n.id===r.npcId),artist=w.npcs.find(n=>n.id==="hui");
 if(!viewer||!artist||session.participants.length!==2||!session.participants.some(p=>p.id===viewer.id)||!session.participants.some(p=>p.id==="hui"))return;
 const fact=artistFeedbackCandidate(w,session,viewer,artist);
 if(!fact||fact.visitId!==r.visitId||fact.exhibitId!==r.exhibitId||fact.place!==r.place||fact.snapshot.eventId!==r.snapshot?.eventId||!fact.lines.every((l,i)=>session.dialogue[i]?.id===l.id&&session.dialogue[i].text===l.text&&session.dialogue[i].at===session.openedAt&&session.dialogue[i].source==="rule")||e.at-session.openedAt>60)return;
 const {npcId,place,visitId,exhibitId}=fact,history=artistFeedbackHistory(w);
 e.artFeedback={npcId,place,visitId,exhibitId,snapshot:fact.snapshot};
 // Keep other existing work/reunion evidence intact; feedback has its own receipt.
 w.artistFeedback=[...history.map(({lines,...row})=>row),{npcId,place,visitId,exhibitId,eventId:e.id,openedAt:session.openedAt,at:e.at,location:e.location}];
}
// Only use an actual completed leisure interval, never a walking intent or
// a traveler's private hobby chat. Existing special exchanges take priority.
function hobbyShareCandidate(w,session,a,b){
 if(session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||session.dialogue.some(l=>l.source!=="rule")||["aquariumExchange","pantryExchange","bulletinExchange","repairExchange","artFeedback","repairFollowup","orchardWeatherShare","cafeFeedback","libraryBookDiscussion"].some(k=>session[k]))return null;
 const eligible=[a,b].flatMap(n=>{
  const r=hobbyView(w,n)?.last,spec=hobbySpec(n);
  if(!r||r.at>session.openedAt||session.openedAt-r.at>3*1440||r.eventId>=MEMORY_PERSONAL_EVENT_BASE||r.eventId<=(hobbyShareView(w,n)?.hobbyEventId??0))return [];
  const m=n.memory.find(m=>m.eventId===r.eventId&&["hobby","valleySketch"].includes(m.type)&&m.placeId===r.place&&m.at===r.at&&m.sourceSnapshot?.eventId===r.eventId&&m.sourceSnapshot?.at===r.at);
  if(!m||!Array.isArray(m.evidenceIds)||m.evidenceIds.length!==2||!m.evidenceIds.every((id,i)=>Number.isSafeInteger(id)&&id>0&&id<(i?r.eventId:m.evidenceIds[1])))return [];
  const expected=n.name+" 在"+PLACES[r.place].name+"连续休闲半小时，完成了「"+spec.label+"」。";
  if(m.sourceSnapshot.text!==expected)return [];
  const e=w.events.find(x=>x.id===r.eventId),intent=w.events.find(x=>x.id===m.evidenceIds[0]),arrival=w.events.find(x=>x.id===m.evidenceIds[1]);
  if(e&&(e.eventType!=="hobbyCompleted"||e.npcId!==n.id||e.placeId!==r.place||e.at!==r.at||e.minutes!==30||e.evidenceIds?.join("|")!==m.evidenceIds.join("|"))||intent&&(intent.eventType!=="hobbyIntent"||intent.npcId!==n.id||intent.placeId!==r.place||intent.at>=r.at-30)||arrival&&(arrival.eventType!=="hobbyArrived"||arrival.npcId!==n.id||arrival.placeId!==r.place||arrival.at!==r.at-30||arrival.evidenceIds?.[0]!==m.evidenceIds[0]))return [];
  return [{npcId:n.id,listenerId:n===a?b.id:a.id,place:r.place,hobbyAt:r.at,hobbyEventId:r.eventId,snapshot:m.sourceSnapshot,lines:[{id:n.id,text:socialLine("我在"+PLACES[r.place].name+"实际待了半小时，完成了"+spec.label+"。")},{id:n===a?b.id:a.id,text:socialLine("谢谢你分享！这是你的亲身经历，我只是听你讲述。")}]}];
 }).sort((x,y)=>x.hobbyAt-y.hobbyAt||x.npcId.localeCompare(y.npcId));
 return eligible[0]||null;
}
function recordHobbyShare(w,session,e){
 const r=session.hobbyShare;if(!r||e.source!=="rule"||session.dialogue.length<2||e.at-session.openedAt>60)return;
 const [a,b]=session.participants.map(p=>w.npcs.find(n=>n.id===p.id));if(!a||!b)return;
 const actual=hobbyShareCandidate(w,session,a,b);
 if(!actual||actual.hobbyEventId!==r.hobbyEventId||actual.npcId!==r.npcId||actual.listenerId!==r.listenerId||actual.place!==r.place||actual.hobbyAt!==r.hobbyAt||!actual.lines.every((l,i)=>session.dialogue[i]?.id===l.id&&session.dialogue[i]?.text===l.text&&session.dialogue[i]?.source==="rule"&&session.dialogue[i]?.at===session.openedAt))return;
 const {lines,...facts}=actual,n=w.npcs.find(n=>n.id===facts.npcId);
 e.hobbyShare=facts;n.lastHobbyShare={...facts,eventId:e.id,openedAt:session.openedAt,at:e.at};
}
// Use an existing genuine rule conversation, never a new forced meeting.
// Existing weather, invitations and special social activities have priority.
function parkSeasonShareCandidate(w,session,a,b){
 const xi=a.id==="xi"?a:b.id==="xi"?b:null,listener=xi===a?b:a;
 if(!xi||session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||session.dialogue.some(l=>l.source!=="rule")||["aquariumExchange","pantryExchange","bulletinExchange","repairExchange","artFeedback","repairFollowup","orchardWeatherShare","cafeFeedback","libraryBookDiscussion","hobbyShare"].some(k=>session[k]))return null;
 const shares=parkSeasonShares(w),note=parkSeasonHistory(w,xi).find(r=>r.at<=session.openedAt&&!shares.some(s=>s.noteId===r.eventId));
 if(!note)return null;
 const lines=parkSeasonShareLines(w,note.season,listener.id);
 return lines.length?{noteId:note.eventId,season:note.season,listenerId:listener.id,lines}:null;
}
function recordParkSeasonShare(w,session,e){
 const r=session.parkSeasonShare;if(!r||e.source!=="rule"||session.dialogue.length<2||e.at-session.openedAt>60)return;
 const [a,b]=session.participants.map(p=>w.npcs.find(n=>n.id===p.id));if(!a||!b)return;
 const fact=parkSeasonShareCandidate(w,session,a,b);
 if(!fact||fact.noteId!==r.noteId||fact.season!==r.season||fact.listenerId!==r.listenerId||!fact.lines.every((l,i)=>session.dialogue[i]?.id===l.id&&session.dialogue[i]?.text===l.text&&session.dialogue[i]?.at===session.openedAt&&session.dialogue[i]?.source==="rule"))return;
 const rows=parkSeasonShares(w);
 e.parkSeasonShare={noteId:r.noteId,season:r.season,listenerId:r.listenerId};
 e.evidenceIds=[...new Set([r.noteId,...e.evidenceIds])].slice(0,3);
 const snapshot=w.npcs.find(n=>n.id==="xi")?.memory.find(m=>m.eventId===r.noteId)?.sourceSnapshot;
 if(snapshot)e.evidenceSnapshots=[snapshot,...e.evidenceSnapshots.filter(x=>x.eventId!==r.noteId)].slice(0,3);
 w.parkSeasonShares=[...rows,{...e.parkSeasonShare,eventId:e.id,openedAt:session.openedAt,at:e.at,placeId:session.location}];
}
function starShareOpenAction(w,data,shared=w){
 if(data.operation!=="open"||starShareOpen(shared))throw Error("夜铃星谱分享牌已经开放或操作无效。");
 if(!landmarkNear(w.player,"observatory"))throw Error("请实际走到观星台3个合法通行格内。");
 shared.starShareOpenedAt=shared.minute;return "已开放夜铃星谱分享牌，等待真实邻里交流。";
}
function starShareCandidate(w,session,a,b){
 if(!starShareOpen(w)||session.openedAt<w.starShareOpenedAt||session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||session.dialogue.some(l=>l.source!=="rule")||
 ["aquariumExchange","pantryExchange","bulletinExchange","repairExchange","artFeedback","repairFollowup","orchardWeatherShare","cafeFeedback","libraryBookDiscussion","hobbyShare","parkSeasonShare"].some(k=>session[k]))return null;
 const ye=a.id==="ye"?a:b.id==="ye"?b:null,listener=ye===a?b:a;if(!ye)return null;
 const done=starShareHistory(w),r=residentStarNotebook(w).find(r=>r.at<=session.openedAt&&!done.some(s=>s.id===r.id));
 if(!r)return null;
 const source=ye.memory.find(m=>m.type==="residentStarObserved"&&m.eventId===r.eventId)?.sourceSnapshot,lines=starShareLines(w,r.id,listener.id);
 return source&&lines.length?{id:r.id,noteId:r.eventId,listenerId:listener.id,snapshot:source,lines}:null;
}
function recordStarShare(w,session,e){
 const r=session.starShare;if(!r||e.source!=="rule"||session.dialogue.length<2||e.at-session.openedAt>60)return;
 const [a,b]=session.participants.map(p=>w.npcs.find(n=>n.id===p.id));if(!a||!b)return;
 const actual=starShareCandidate(w,session,a,b);
 if(!actual||actual.id!==r.id||actual.noteId!==r.noteId||actual.listenerId!==r.listenerId||
 !actual.lines.every((l,i)=>session.dialogue[i]?.id===l.id&&session.dialogue[i]?.text===l.text&&session.dialogue[i]?.at===session.openedAt&&session.dialogue[i]?.source==="rule"))return;
 const rows=starShareHistory(w);e.starShare={id:r.id,noteId:r.noteId,listenerId:r.listenerId};
 e.evidenceIds=[...new Set([r.noteId,...e.evidenceIds])].slice(0,3);
 e.evidenceSnapshots=[actual.snapshot,...e.evidenceSnapshots.filter(x=>x.eventId!==r.noteId)].slice(0,3);
 w.starShareRecords=[...rows,{...e.starShare,eventId:e.id,openedAt:session.openedAt,at:e.at,placeId:session.location}].slice(0,4);
}
function cafeStoryOpenAction(w,data,shared=w){
 if(data.operation!=="open"||cafeStoryOpen(shared))throw Error("午后故事桌已开放或操作无效。");
 if(!w.player||(mapRoute(w.player,PLACES.cafe)?.length??Infinity)>3)throw Error("请实际走到云朵咖啡馆3个合法通行格内。");
 shared.cafeStoryOpenedAt=shared.minute;return "已开放午后故事桌，等待白曦与蓝团真实自然会合。";
}
function cafeStoryCandidate(w,session,a,b){
 if(!cafeStoryOpen(w)||!cafeStoryPair(session)||session.openedAt<w.cafeStoryOpenedAt||w.minute!==session.openedAt+30||w.minute%1440<720||w.minute%1440>=1080||session.dialogue.length!==2||session.dialogue.some(l=>l.source!=="rule")||session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||["aquariumExchange","pantryExchange","bulletinExchange","repairExchange","artFeedback","repairFollowup","orchardWeatherShare","cafeFeedback","libraryBookDiscussion","hobbyShare","parkSeasonShare","fairExchange","workExchange","reunionExchange","aspirationExchange"].some(k=>session[k]))return null;
 if(![a,b].every(n=>n.location==="cafe"&&!n.destination&&!n.recovery&&["wander","socialize"].includes(n.action)&&distance(n,PLACES.cafe)<=2)||!eligiblePair(a,b))return null;
 const rows=cafeStoryHistory(w);if(rows.some(r=>Math.floor(r.toldAt/1440)===Math.floor(w.minute/1440)))return null;
 const t=CAFE_TALES.find(t=>!rows.some(r=>r.id===t.id));return t?{id:t.id,toldAt:w.minute}:null;
}
function recordCafeStory(w,session,e){
 const r=session.cafeStory;
 if(!cafeStoryOpen(w)||session.openedAt<w.cafeStoryOpenedAt||!cafeStorySpoken(session,r)||e.source!=="rule"||e.at<r.toldAt||e.at-r.toldAt>30)return;
 const rows=cafeStoryHistory(w);if(rows.some(x=>x.id===r.id||Math.floor(x.toldAt/1440)===Math.floor(r.toldAt/1440)))return;
 e.cafeStory={id:r.id,toldAt:r.toldAt};w.cafeStories=[{...e.cafeStory,eventId:e.id,openedAt:session.openedAt,at:e.at},...rows].slice(0,3);
}
function followUp(session,a,b,w){
 const topic=session.topic;
 if(session.islandChartRelay)return islandChartRelayLines(session.islandChartRelay).slice(2);
 if(session.patrolNoticeShare)return [{id:session.patrolNoticeShare.speakerId,text:"公告只有匿名进度，我没见到战斗，也不知道旅人身份。"},{id:session.patrolNoticeShare.listenerId,text:"谢谢你分享，我会记得这是你实际阅读后告诉我的消息。"}];
 if(session.portableRationShare)return [{id:session.portableRationShare.speakerId,text:"那是原本每天的一份简餐，并不是多吃一份。"}, {id:session.portableRationShare.listenerId,text:"谢谢你告诉我，我会记得这是你说过的经历。"}];
 if(session.workshopMaterialRelay)return [{id:session.workshopMaterialRelay.senderId,text:"如果想核实试片，还是到工坊问砾石吧。"},{id:session.workshopMaterialRelay.receiverId,text:"好，我会区分听来的消息和自己的经历。"}];
 if(session.workshopMaterialShare)return [{id:"shi",text:"下一次实际开工时，我还会研究材料架上的新素材。"},{id:session.workshopMaterialShare.listenerId,text:"好，等你真正做好后再告诉我。"}];
 if(session.starShare)return [{id:"ye",text:"这些星谱是我自己实地研读留下的笔记。"}, {id:session.starShare.listenerId,text:"我会记得这次分享，但不会把它当成自己的观测。"}];
 if(session.pantryExchange)return [{id:session.pantryExchange.npcId,text:"这份餐食让我暖暖地继续生活，我会记住这件小事。"}, {id:session.pantryExchange.otherId,text:"愿每位需要帮助的邻居都能被照顾到。"}];
 if(session.aquariumExchange)return [{id:session.aquariumExchange.npcId,text:"小镇的展柜又有新故事了。希望大家也能去看看。"},{id:session.aquariumExchange.otherId,text:"好呀。我们下次见面再聊。"}];
 // Preserve model dialogue, explicit AI invitations, weather and unrelated topics.
 if(!session.meetingOrigin&&!topic.meetingTopic&&!topic.weather&&session.dialogue.every(l=>l.source==="rule")&&(!topic.placeId||topic.placeId===session.location)){
  const f=fairExchangeCandidate(w,a,b,session.location);
  if(f){session.fairExchange=f;topic.label="聊聊"+SEASON_FAIRS.find(s=>s.id===f.id).name;topic.evidenceIds=[...new Set([...f.evidenceIds,...topic.evidenceIds])].slice(0,3);return fairExchangeLines(a,b,f);}
 }
 const work=workExchangeCandidate(w,session,a,b);
 const reunion=work?null:reunionExchangeCandidate(w,session,a,b);
 const achievement=reunion?null:aspirationExchangeCandidate(w,session,a,b);
 if(achievement){
  session.aspirationExchange={npcId:achievement.npcId,snapshot:achievement.snapshot};
  topic.label=topic.key==="daily"&&!session.bulletinExchange?"聊聊三日生活目标":topic.label+" · 三日生活目标";
  topic.evidenceIds=[...new Set([achievement.snapshot.eventId,...topic.evidenceIds])].slice(0,3);
  return achievement.lines;
 }
 if(work){
  session.workExchange={day:work.day,evidenceSnapshots:work.records.map(r=>r.snapshot)};
  topic.label=topic.key==="daily"&&!session.bulletinExchange?"聊聊今日工作":topic.label+" · 今日工作";
  topic.evidenceIds=[...new Set([...work.records.map(r=>r.eventId),...topic.evidenceIds])].slice(0,3);
  return work.lines;
 }
 if(reunion){
  session.reunionExchange={day:reunion.day,snapshot:reunion.snapshot};
  topic.label=topic.key==="daily"&&!session.bulletinExchange?"聊聊上次相遇":topic.label+" · 上次相遇";
  topic.evidenceIds=[...new Set([reunion.snapshot.eventId,...topic.evidenceIds])].slice(0,3);
  return reunion.lines;
 }
 const tale=cafeStoryCandidate(w,session,a,b);
 if(tale){session.cafeStory=tale;topic.label+=" · 午后童话："+CAFE_TALES.find(t=>t.id===tale.id).title;return cafeStoryLines(tale.id);}
 if(topic.weather==="rain"||topic.weather==="snow"){
  const first=session.dialogue[0].id===a.id?a:b,second=first===a?b:a;
  return [{id:first.id,text:"天气会变，生活总有值得期待的小事。我的安排是："+sText(first.goal,26)+"。"},{id:second.id,text:"说得好！等天气合适的时候，再一起到小镇走走吧。"}];
 }
 if(topic.placeId){
  const subject=topic.subjectId===a.id?a:b,other=subject===a?b:a,place=PLACES[topic.placeId].name;
  return [{id:subject.id,text:"刚才说到"+place+"，我接下来的安排是："+sText(subject.goal,22)+"。"},{id:other.id,text:"记住了，我们改天再聊聊"+place+"。"}];
 }
 const first=session.dialogue[0].id===a.id?a:b,second=first===a?b:a;
 const replies={hui:"我想把这段小镇生活画进画册。",post:"谢谢你分享，改天路过时再打个招呼！",bai:"听你这么说，我想把今天的想法记下来。",cheng:"我们可以先把自己的计划安排好，再找时间交流。",lan:"那我们之后再一起找点有趣的事情做吧！",mi:"下次有空来面包坊坐坐，我们再聊。",shi:"有空来工坊看看，我也想听听你的想法。",qing:"改天到果园走走，再慢慢聊。",xi:"之后路过码头，记得来打个招呼。",ye:"等到夜色降临，我们可以继续聊星空。"};
 return [{id:first.id,text:replies[first.id]||"谢谢你分享刚才的想法，之后有空再聊。"},{id:second.id,text:"好呀！我接下来的安排是："+sText(second.goal,22)+"。回头见。"}];
}
function appendDialogue(session,lines,source,w){
 for(const l of lines){
  const n=w.npcs.find(n=>n.id===l.id);
  if(n&&session.participants.some(p=>p.id===n.id)&&socialLine(l.text))session.dialogue.push({id:n.id,name:n.name,text:socialLine(l.text),source,at:w.minute});
 }
}
function closeConversation(w,reason){
 const session=w.conversation;if(!session)return;
 delete w.conversation;
 if(!session.dialogue?.length)return;
 const key=pairKey(...session.participants.map(p=>p.id));
 if(w.friendMeeting?.key===key)delete w.friendMeeting;
 const sources=new Set(session.dialogue.map(l=>l.source)),origin=sources.size>1?"mixed":sources.has("ai")?"ai":"rule";
 if(session.parkSeasonShare&&!session.topic.label.includes("银杏见闻分享"))session.topic.label+=" · 银杏见闻分享";
 const e=event(w,"social",session.locationLabel+" · "+session.topic.label+" · "+session.dialogue.map(l=>l.name+"：“"+l.text+"”").join(" "));
 Object.assign(e,{dialogue:session.dialogue,location:session.location,locationLabel:session.locationLabel,source:origin,sessionId:session.id,topicLabel:session.topic.label,evidenceIds:session.topic.evidenceIds,evidenceSnapshots:w.events.filter(x=>session.topic.evidenceIds.includes(x.id)).map(eventSnapshot).slice(0,3),openedAt:session.openedAt,closeReason:reason,...(Number.isSafeInteger(session.continuityProtectedTicks)&&session.continuityProtectedTicks>0&&session.continuityProtectedTicks<=2?{continuityProtectedTicks:session.continuityProtectedTicks}:{}),...(session.farewellEncounter?{farewellEncounter:session.farewellEncounter}:{}),...(session.meetingEventId?{meetingEventId:session.meetingEventId}:{}),...(["ai","need","aspiration"].includes(session.meetingOrigin)?{meetingOrigin:session.meetingOrigin}:{})});
 if(session.fairExchange){
  const f=session.fairExchange,lines=session.dialogue.filter(l=>l.at===f.at&&l.source==="rule");
  if(lines.length===2&&new Set(lines.map(l=>l.id)).size===2){
   e.fairExchange={id:f.id,at:f.at};e.evidenceSnapshots=[...f.evidenceSnapshots,...e.evidenceSnapshots.filter(x=>!f.evidenceIds.includes(x.eventId))].slice(0,3);
   recordFairExchange(w,e,f,"conversation",lines);
  }
 }
 if(session.workExchange){
  const snapshots=session.workExchange.evidenceSnapshots;
  e.workExchange={day:session.workExchange.day};
  e.evidenceSnapshots=[...snapshots,...e.evidenceSnapshots.filter(x=>!snapshots.some(r=>r.eventId===x.eventId))].slice(0,3);
 }
 if(session.reunionExchange){
  const snapshot=session.reunionExchange.snapshot;
  e.reunionExchange={day:session.reunionExchange.day,priorEventId:snapshot.eventId};
  e.evidenceSnapshots=[snapshot,...e.evidenceSnapshots.filter(x=>x.eventId!==snapshot.eventId)].slice(0,3);
 }
 if(session.aquariumExchange&&session.dialogue.length>=2&&origin==="rule"){
  const {npcId,otherId,item,snapshot,exhibitId}=session.aquariumExchange,n=w.npcs.find(n=>n.id===npcId);
  if(n&&session.dialogue[0].id===npcId&&session.dialogue[1].id===otherId&&residentAquariumHistory(w,n).some(r=>r.item===item&&r.eventId===snapshot.eventId&&r.exhibitId===exhibitId)&&!n.aquariumShared?.includes(item)){
   n.aquariumShared=[...(Array.isArray(n.aquariumShared)?n.aquariumShared.filter(id=>Object.hasOwn(FISH_SPECIES,id)):[]).slice(0,Object.keys(FISH_SPECIES).length-1),item];
   e.aquariumExchange={npcId,otherId,item,sightEventId:snapshot.eventId,exhibitId};
   e.evidenceSnapshots=[snapshot,...e.evidenceSnapshots.filter(x=>x.eventId!==snapshot.eventId)].slice(0,3);
  }
 }
 if(session.pantryExchange&&session.dialogue.length>=2&&origin==="rule"){
  const {npcId,otherId,item,snapshot,donationId}=session.pantryExchange,n=w.npcs.find(n=>n.id===npcId);
  const r=n&&residentPantryMeals(w,n).find(r=>!r.shared&&r.item===item&&r.eventId===snapshot.eventId&&r.donationId===donationId);
  if(r&&session.dialogue[0].id===npcId&&session.dialogue[1].id===otherId){
   n.pantrySharedEvents=[...residentPantryMeals(w,n).filter(m=>m.shared).map(m=>m.eventId),r.eventId].slice(-5);
   e.pantryExchange={npcId,otherId,item,mealEventId:snapshot.eventId,donationId};
   e.evidenceSnapshots=[snapshot,...e.evidenceSnapshots.filter(x=>x.eventId!==snapshot.eventId)].slice(0,3);
  }
 }
 if(session.bulletinExchange&&session.dialogue.length>=2&&origin==="rule"){
  const {lines,...facts}=session.bulletinExchange,post=w.npcs.find(n=>n.id==="post"),listener=w.npcs.find(n=>n.id===facts.listenerId);
  const actual=post&&listener?bulletinExchangeCandidate(w,session,post,listener):null;
  if(actual&&actual.issueEventId===facts.issueEventId&&actual.factEventId===facts.factEventId&&actual.issueAt===facts.issueAt&&actual.factAt===facts.factAt&&lines?.length===2&&actual.lines.every((l,i)=>session.dialogue[i].id===l.id&&session.dialogue[i].text===l.text)){
   post.lastBulletinSharedEventId=facts.issueEventId;e.bulletinExchange=facts;
   // Keep standalone news provenance separate from the work/reunion topic evidence.
  }
 }
 if(session.aspirationExchange&&session.dialogue.length===4){
  const {npcId,snapshot}=session.aspirationExchange,n=w.npcs.find(n=>n.id===npcId);
  if(n&&session.participants.some(p=>p.id===npcId)&&snapshot.eventId<(MEMORY_PERSONAL_EVENT_BASE)&&snapshot.eventId>(n.lastAspirationSharedEventId??0)){
   n.lastAspirationSharedEventId=snapshot.eventId;
   e.aspirationExchange={npcId,completedEventId:snapshot.eventId};
   e.evidenceSnapshots=[snapshot,...e.evidenceSnapshots.filter(x=>x.eventId!==snapshot.eventId)].slice(0,3);
  }
 }
 recordOrchardInitiative(w,session,e);recordIslandChartRelay(w,session,e); recordPatrolNoticeShare(w,session,e);recordPortableRationShare(w,session,e);recordWorkshopMaterialShare(w,session,e);recordWorkshopMaterialRelay(w,session,e);recordWorkshopRepair(w,session,e);recordArtistFeedback(w,session,e);recordWorkshopFollowup(w,session,e);recordOrchardWeatherShare(w,session,e);recordCafeFeedback(w,session,e);recordLibraryBookDiscussion(w,session,e);recordHobbyShare(w,session,e);recordParkSeasonShare(w,session,e);recordStarShare(w,session,e);recordCafeStory(w,session,e);
 w.socialCooldowns={...(w.socialCooldowns||{}),[key]:w.turn};
 const topics={...(w.socialHistory?.[key]?.topics||{}),[session.topic.key]:w.turn};
 const boundedTopics=Object.fromEntries(Object.entries(topics).sort((a,b)=>b[1]-a[1]).slice(0,8));
 const weatherDay=Number.isSafeInteger(session.topic.weatherDay)?session.topic.weatherDay:w.socialHistory?.[key]?.weatherDay;
 const workDay=session.workExchange?.day??w.socialHistory?.[key]?.workDay;
 const reunionDay=session.reunionExchange?.day??w.socialHistory?.[key]?.reunionDay,reunionEventId=session.reunionExchange?.snapshot.eventId??w.socialHistory?.[key]?.reunionEventId;
 w.socialHistory={...(w.socialHistory||{}),[key]:{lastClosedTurn:w.turn,topics:boundedTopics,...(Number.isSafeInteger(weatherDay)?{weatherDay}:{}),...(Number.isSafeInteger(workDay)?{workDay}:{}),...(Number.isSafeInteger(reunionDay)&&Number.isSafeInteger(reunionEventId)?{reunionDay,reunionEventId}:{})}};
 const scoreBefore=new Map(session.participants.map(p=>{const n=w.npcs.find(n=>n.id===p.id),other=session.participants.find(x=>x.id!==p.id);return [p.id,relationScore(n?.relationships?.[other?.id])]}));
 for(const p of session.participants){
  const n=w.npcs.find(n=>n.id===p.id),other=session.participants.find(x=>x.id!==p.id);
  if(!n||!other)continue;
  const summary="我和"+other.name+"聊了"+session.topic.label.replace(/^聊聊/,"")+"："+session.dialogue.map(l=>l.name+"："+l.text).join("；");
  remember(n,e,summary);
  if(session.dialogue.some(l=>l.id===n.id)&&session.dialogue.some(l=>l.id===other.id)){
   changeRelationship(n,other.id,2);
   const before=residentSocialLevel(n);
   n.socialLevel=bound(before+(session.dialogue.length>=4?35:18),0,100);
   n.lastSocial={eventId:e.id,at:w.minute,otherId:other.id,gained:n.socialLevel-before,kind:"conversation"};
   (e.socialGains||=[]).push({npcId:n.id,gained:n.socialLevel-before});
  }
 }
 recordResidentSocialArchive(w,e,scoreBefore);
}
function orchardInitiativeCandidate(w,session,a,b){
 if(w.orchardInitiative||residentFruitOpen(w)||session.location!=="orchard"||pairKey(a.id,b.id)!==pairKey("hui","qing"))return null;
 const hui=w.npcs.find(n=>n.id==="hui"),qing=w.npcs.find(n=>n.id==="qing"),reflection=residentNeedReflection(w,hui),m=residentMarketView(qing),work=professionView(w,qing),day=Math.floor(w.minute/1440);
 const low=reflection.factors.find(f=>f.label==="饱腹偏低")?.count;
 if(reflection.completeDays!==3||reflection.samples!==144||low<94||m.berries<4||!work.complete||m.lastWageDay!==day)return null;
 const proof=w.events.find(e=>e.id===work.eventId&&e.eventType==="professionComplete"&&e.npcId==="qing"&&e.placeId==="orchard"&&e.professionDay===day&&e.at<=w.minute);
 if(!proof)return null;
 return {startedAt:w.minute,days:reflection.rows.map(r=>({day:r.day,low:r.satietyLow})),low,stock:m.berries,workId:proof.id};
}
function recordOrchardInitiative(w,session,e){
 const r=session.orchardInitiative;if(!r||w.orchardInitiative||residentFruitOpen(w)||e.source!=="rule"||e.location!=="orchard"||e.openedAt!==r.startedAt||
  e.dialogue[0]?.id!=="hui"||e.dialogue[1]?.id!=="qing"||e.dialogue[0]?.text!==orchardInitiativeLines(r)[0].text||e.dialogue[1]?.text!==orchardInitiativeLines(r)[1].text)return;
 e.orchardInitiative={low:r.low,stock:r.stock,workId:r.workId};w.orchardInitiative={...r,id:e.id,at:e.at};
 if(!orchardInitiativeRecord(w)){delete w.orchardInitiative;delete e.orchardInitiative;}
}
function startConversation(w,pair,lines=null){
 const {a,b,key}=pair;if(!canStartConversation(w,a,b))return false;let topic=pair.topic,origin="rule";
 if(lines&&topicAvailable(w.socialHistory?.[key],"daily",w.turn)){
  topic={key:"daily",label:"临场交流",evidenceIds:[]};origin="ai";
 }else lines=groundedOpening(topic,a,b);const genericOpening=lines;
 const nearby=LOCS.find(k=>distance(a,PLACES[k])<=2&&distance(b,PLACES[k])<=2);
 const session={id:"social-"+w.turn+"-"+key,participants:[{id:a.id,name:a.name},{id:b.id,name:b.name}],topic,phase:"participating",openedTurn:w.turn,openedAt:w.minute,expiresTurn:w.turn+2,location:nearby||null,locationLabel:nearby?PLACES[nearby].name:"小镇街道",dialogue:[]};
 if(origin==="rule"&&!w.friendMeeting&&!w.socialInvitation){
  const aquarium=aquariumExchangeCandidate(w,session,a,b);
  if(aquarium){const {lines:spoken,...facts}=aquarium;session.aquariumExchange=facts;
   session.topic={...topic,label:"聊聊水族见闻",evidenceIds:[...new Set([facts.snapshot.eventId,facts.exhibitId,...topic.evidenceIds])].slice(0,3)};lines=spoken;}
  else{
   const pantry=pantryExchangeCandidate(w,session,a,b);
   if(pantry){const {lines:spoken,...facts}=pantry;session.pantryExchange=facts;
    session.topic={...topic,label:"聊聊爱心餐架",evidenceIds:[...new Set([facts.snapshot.eventId,facts.donationId,...topic.evidenceIds])].slice(0,3)};lines=spoken;}
  }
 }
 if(origin==="rule"&&!w.friendMeeting&&!w.socialInvitation&&!session.aquariumExchange&&!session.pantryExchange){
  const news=bulletinExchangeCandidate(w,session,a,b);
  if(news){session.bulletinExchange=news;session.topic={...session.topic,label:session.topic.label+" · 镇报消息"};lines=news.lines;}
 }
 if(origin==="rule"&&!w.friendMeeting&&!w.socialInvitation&&!session.aquariumExchange&&!session.pantryExchange&&!session.bulletinExchange){
  const repair=workshopRepairCandidate(w,session,a,b);
  if(repair){session.repairExchange=repair;session.topic={...topic,label:topic.weather?topic.label:topic.label+" · 工坊修理"};lines=repair.lines;}
 }
 if(origin==="rule"&&!w.friendMeeting&&!w.socialInvitation&&!session.aquariumExchange&&!session.pantryExchange&&!session.bulletinExchange&&!session.repairExchange){
  const review=artistFeedbackCandidate(w,session,a,b);
  if(review){session.artFeedback=review;session.topic={...session.topic,label:session.topic.label+" · 画展感想"};lines=review.lines;}
 }
 if(origin==="rule"&&!w.friendMeeting&&!w.socialInvitation&&!session.aquariumExchange&&!session.pantryExchange&&!session.bulletinExchange&&!session.repairExchange&&!session.artFeedback){
  const followup=workshopFollowupCandidate(w,session,a,b);
  if(followup){session.repairFollowup=followup;session.topic={...session.topic,label:session.topic.label+" · 工坊工具回访",evidenceIds:[...new Set([followup.useId,followup.handoffId,...session.topic.evidenceIds])].slice(0,3)};lines=followup.lines;}
 }
 if(origin==="rule"&&!w.friendMeeting&&!w.socialInvitation&&!session.aquariumExchange&&!session.pantryExchange&&!session.bulletinExchange&&!session.repairExchange&&!session.artFeedback&&!session.repairFollowup){
  const share=orchardWeatherShareCandidate(w,session,a,b);
  if(share){session.orchardWeatherShare=share;session.topic={...session.topic,label:session.topic.label+" · 果园气象见闻",evidenceIds:[...new Set([share.noteId,...session.topic.evidenceIds])].slice(0,3)};lines=share.lines;}
 }
 if(origin==="rule"&&!w.friendMeeting&&!w.socialInvitation&&!session.aquariumExchange&&!session.pantryExchange&&!session.bulletinExchange&&!session.repairExchange&&!session.artFeedback&&!session.repairFollowup&&!session.orchardWeatherShare){
  const f=cafeFeedbackCandidate(w,session,a,b);
  if(f){session.cafeFeedback=f;session.topic={...session.topic,label:session.topic.label+" · 面包代售反馈",evidenceIds:[...new Set([f.deliveryId,f.saleId,...session.topic.evidenceIds])].slice(0,3)};lines=f.lines;}
 }
 if(origin==="rule"&&!w.friendMeeting&&!w.socialInvitation&&!session.aquariumExchange&&!session.pantryExchange&&!session.bulletinExchange&&!session.repairExchange&&!session.artFeedback&&!session.repairFollowup&&!session.orchardWeatherShare&&!session.cafeFeedback){
  const d=libraryBookDiscussionCandidate(w,session,a,b);
  if(d){session.libraryBookDiscussion=d;session.topic={...session.topic,label:session.topic.label+" · 共读交流",evidenceIds:[...new Set([d.baiId,d.chengId,...session.topic.evidenceIds])].slice(0,3)};lines=d.lines;}
 }
 if(origin==="rule"&&!w.friendMeeting&&!w.socialInvitation){
  const h=hobbyShareCandidate(w,session,a,b);
  if(h){const {lines:spoken,...facts}=h;session.hobbyShare=facts;session.topic={...session.topic,label:session.topic.label+" · 爱好分享"};lines=spoken;}
 }
 if(origin==="rule"&&!w.friendMeeting&&!w.socialInvitation){
  const share=parkSeasonShareCandidate(w,session,a,b);
  if(share){const {lines:spoken,...facts}=share;session.parkSeasonShare=facts;session.topic={...session.topic,label:session.topic.label+" · 银杏见闻分享",evidenceIds:[...new Set([facts.noteId,...session.topic.evidenceIds])].slice(0,3)};lines=spoken;}
 }
 if(origin==="rule"&&!w.friendMeeting&&!w.socialInvitation){
  const share=starShareCandidate(w,session,a,b);
  if(share){const {lines:spoken,...facts}=share;session.starShare=facts;session.topic={...session.topic,label:session.topic.label+" · 星谱分享",evidenceIds:[...new Set([facts.noteId,...session.topic.evidenceIds])].slice(0,3)};lines=spoken;}
 }
 if(origin==="rule"&&!w.friendMeeting&&!w.socialInvitation&&!session.aquariumExchange&&!session.pantryExchange&&!session.bulletinExchange&&!session.repairExchange&&!session.artFeedback&&!session.repairFollowup&&!session.orchardWeatherShare&&!session.cafeFeedback&&!session.libraryBookDiscussion&&!session.hobbyShare&&!session.parkSeasonShare&&!session.starShare){
  const r=workshopMaterialShareCandidate(w,session,a,b);if(r){const {lines:spoken,...facts}=r;session.workshopMaterialShare=facts;session.topic={...session.topic,label:"聊聊工坊试片",evidenceIds:[...new Set([r.sampleId,...session.topic.evidenceIds])].slice(0,3)};lines=spoken;}
  else{const relay=workshopMaterialRelayCandidate(w,session,a,b);if(relay){const {lines:spoken,...facts}=relay;session.workshopMaterialRelay=facts;session.topic={...session.topic,label:"转述工坊试片消息",evidenceIds:[...new Set([relay.shareId,relay.sampleId,...session.topic.evidenceIds])].slice(0,3)};lines=spoken;}}

 }
 if(origin==="rule"&&!w.friendMeeting&&!w.socialInvitation){
  const r=portableRationShareCandidate(w,session,a,b);
  if(r){const {lines:spoken,...facts}=r;session.portableRationShare=facts;session.topic={...session.topic,label:"聊聊随身简餐",evidenceIds:[...new Set([r.mealId,r.packId,...session.topic.evidenceIds])].slice(0,3)};lines=spoken;}
 }
 if(origin==="rule"&&!w.friendMeeting&&!w.socialInvitation){
  const r=patrolNoticeShareCandidate(w,session,a,b);
  if(r){const {lines:spoken,...facts}=r;session.patrolNoticeShare=facts;session.topic={...session.topic,label:"聊聊共同巡护公告",evidenceIds:[...new Set([r.readId,r.reportId,...session.topic.evidenceIds])].slice(0,3)};lines=spoken;}
 }
 if(origin==="rule"&&!w.friendMeeting&&!w.socialInvitation){
  const r=islandChartRelayCandidate(w,session,a,b);
  if(r){const {read,board,...facts}=r;session.islandChartRelay=facts;session.topic={...session.topic,label:"聊聊群岛实地海图",evidenceIds:[...new Set([r.readId,r.boardId,...session.topic.evidenceIds])].slice(0,3)};lines=islandChartRelayLines(facts).slice(0,2);}
 }
 if(origin==="rule"&&lines===genericOpening&&!w.friendMeeting&&!w.socialInvitation){const initiative=orchardInitiativeCandidate(w,session,a,b);if(initiative){session.orchardInitiative=initiative;lines=orchardInitiativeLines(initiative);session.topic={...session.topic,label:session.topic.label+" · 果园提议"};}}
 appendDialogue(session,lines,origin,w);w.conversation=session;
 if(w.socialInvitation&&pairKey(...w.socialInvitation.ids)===key)delete w.socialInvitation;
 return true;
}
function socialExchange(w,proposal,source,traces){
 if(w.focusDeferred&&w.focusDeferred.untilTurn<w.turn)delete w.focusDeferred;
 const active=w.conversation;
 const invite=w.socialInvitation;
 if(invite&&(invite.expiresTurn<w.turn||invite.expiresAt<=Date.now()||!invite.ids.every(id=>canTalk(w.npcs.find(n=>n.id===id)))))delete w.socialInvitation;
 if(active){
  const [a,b]=active.participants.map(p=>w.npcs.find(n=>n.id===p.id));
  if(!eligiblePair(a,b)){
   // A started exchange may finish with a real brief farewell while the
   // residents are still within conversational distance on the way out.
   // Never extend their route or reopen a closed/expired conversation.
   const encounter=active.phase==="participating"&&active.dialogue.length===2&&w.turn<active.expiresTurn&&canTalk(a)&&canTalk(b)&&residentSocialNeed(a)&&residentSocialNeed(b)?actualPathEncounter(a,b,traces):null;
   if(encounter){
    const first=traces.get(a.id).length>1?a:b,second=first===a?b:a;
    appendDialogue(active,[{id:first.id,text:"谢谢你刚才的分享！我要继续赶路了，回头见。"},{id:second.id,text:"好呀，路上顺利！我们改天再聊。"}],"rule",w);
    active.farewellEncounter=encounter;closeConversation(w,"途中道别");return;
   }
   closeConversation(w,!canTalk(a)||!canTalk(b)?"居民准备休息或离开":"居民渐渐走远");return;
  }
  if(w.turn>=active.expiresTurn){closeConversation(w,"话题聊完");return}
  if(active.phase==="participating"){
   appendDialogue(active,followUp(active,a,b,w),"rule",w);active.phase="continuing";
  }
  return;
 }
 const pairs=socialPairs(w),lines=source==="ai"?validExchange(w,proposal):null;
 const meet=w.friendMeeting;
 if(meet){
  let match=pairs.find(p=>p.key===meet.key&&distance(p.a,PLACES[meet.destination])<=2&&distance(p.b,PLACES[meet.destination])<=2);
  if(meet.origin==="ai"){
   const [a,b]=meet.ids.map(id=>w.npcs.find(n=>n.id===id)),k="aiMeeting:"+meet.topic;
   match=canStartConversation(w,a,b)&&[a,b].every(n=>distance(n,PLACES[meet.destination])<=2)&&w.turn-(w.socialCooldowns?.[meet.key]??-SOCIAL_COOLDOWN)>=SOCIAL_COOLDOWN&&topicAvailable(w.socialHistory?.[meet.key],k,w.turn)?
    {a,b,key:meet.key,topic:{key:k,label:AI_MEETING_TOPICS[meet.topic],meetingTopic:meet.topic,evidenceIds:[]}}:null;
  }
  if(match){
   // Only real proximity can open a conversation, not the intent itself.
   const e=w.events.find(e=>e.id===meet.eventId&&(["friendMeetingIntent","aiMeetingIntent","socialNeedMeetingIntent","aspirationMeetingIntent"].includes(e.eventType)));
   if(e)match.topic={...match.topic,evidenceIds:[...new Set(meet.origin==="aspiration"?[e.id,...match.topic.evidenceIds]:[...match.topic.evidenceIds,e.id])].slice(0,3)};
   startConversation(w,match);meet.phase="talking";if(e)w.conversation.meetingEventId=e.id;if(["ai","need","aspiration"].includes(meet.origin))w.conversation.meetingOrigin=meet.origin;return;
  }
  if(w.turn<meet.expiresTurn)return;
  if(meet.origin==="aspiration"){for(const id of meet.ids){const n=w.npcs.find(n=>n.id===id),other=w.npcs.find(n=>n.id===meet.ids.find(x=>x!==id));if(n?.destination===meet.destination&&other&&n.arrivalGoal==="与"+other.name+"在"+PLACES[meet.destination].name+"见面"){delete n.destination;delete n.arrivalAction;delete n.arrivalGoal;delete n.routeOrigin}}const e=event(w,"meeting",meet.names.join("与")+" 的生活目标约见未能按时交流。");Object.assign(e,{eventType:"aspirationMeetingCancelled",participants:meet.ids.slice(),evidenceIds:[meet.eventId]});}
  delete w.friendMeeting;
 }
 if(lines){
  const key=pairKey(...lines.map(l=>l.id)),match=pairs.find(p=>p.key===key);
  if(match){startConversation(w,match,lines);return}
  const [a,b]=lines.map(l=>w.npcs.find(n=>n.id===l.id)),last=w.socialCooldowns?.[key]??-SOCIAL_COOLDOWN;
  // An unspoken model proposal becomes only a short-lived approach intent.
  // No stale text, no teleporting, no forcing paths across the map.
  if(canTalk(a)&&canTalk(b)&&!professionFocus(w,a)&&!professionFocus(w,b)&&!fruitVisitServing(w,a)&&!fruitVisitServing(w,b)&&distance(a,b)>2&&distance(a,b)<=6&&w.turn-last>=SOCIAL_COOLDOWN){
   w.socialInvitation={ids:[a.id,b.id],names:[a.name,b.name],phase:"walkingOver",expiresTurn:w.turn+INVITE_TURNS,expiresAt:Date.now()+INVITE_MS};
  }
 }
 if(w.socialInvitation){
  const key=pairKey(...w.socialInvitation.ids),match=pairs.find(p=>p.key===key);
  if(match){startConversation(w,match);return}
 }
 // A momentary focus deferral is neither a reservation nor an invitation: it
 // never moves residents, and is dropped if they are no longer really close.
 const deferred=w.focusDeferred;delete w.focusDeferred;
 if(deferred?.untilTurn===w.turn){const match=pairs.find(p=>p.key===deferred.key);if(match){startConversation(w,match);return}}
 if(pairs.length)startConversation(w,pairs[0]);
 else{const focusPair=socialPairs(w,w.turn,true).find(p=>professionFocus(w,p.a)||professionFocus(w,p.b));if(focusPair)w.focusDeferred={key:focusPair.key,untilTurn:w.turn+1};}
}
// A short reciprocal greeting uses only real proximity. It is deliberately
// not a full conversation, never changes relationship scores or interrupts jobs.
const GREETING_GAIN=20,GREETING_PAIR_COOLDOWN=12,GREETING_PERSON_COOLDOWN=6;
// Each trace is the exact sequence of tiles moved during this authoritative tick.
// Compare equal microsteps, holding the final tile after a shorter route ends.
// A spatial overlap at different times is not an encounter.
function actualPathEncounter(a,b,traces){
 const ap=traces?.get(a.id),bp=traces?.get(b.id);
 if(!ap?.length||!bp?.length||(ap.length===1&&bp.length===1))return null;
 for(let i=1;i<=Math.max(ap.length,bp.length)-1;i++){
  const p=ap[Math.min(i,ap.length-1)],q=bp[Math.min(i,bp.length-1)];
  if(mapSocialReach(p,q))return {step:i,a:{x:p.x,y:p.y},b:{x:q.x,y:q.y}};
 }
 return null;
}
function streetCareCollect(w,s,n=null,step=null,from=null){
 const actor=n?"resident":"traveler",e=event(w,"hobby",(n?n.name:"一位旅人")+" 实际"+(n?"经过":"走到")+s.name+"，拾起路边的一片纸，街角变得整洁了。");
 Object.assign(e,{eventType:"streetCareCollected",siteId:s.id,placeId:s.place,x:s.x,y:s.y,actor,npcId:n?.id??null,traceStep:step,traceFrom:from?{x:from.x,y:from.y}:null});
 const row={siteId:s.id,day:Math.floor(w.minute/1440),at:e.at,x:s.x,y:s.y,eventId:e.id,actor,npcId:n?.id??null,step,from:from?{x:from.x,y:from.y}:null};
 w.streetCareRecords=[row,...streetCareHistory(w)].slice(0,28);if(n)remember(n,e,"我实际经过"+s.name+" ("+s.x+","+s.y+")，顺手拾起一片纸。没有改变我的原有行程。");return e.text;
}
function streetCareAction(w,data,shared=w){
 if(data.operation==="open"){
  if(streetCareOpen(shared))throw Error("街角清洁牌已经开放。");if(!landmarkNear(w.player,"plaza"))throw Error("请实际走到星灯广场3个合法通行格内开放清洁牌。");
  shared.streetCareOpenedAt=shared.minute;return "已开放街角清洁牌，晴好白天一起维护四处街角。";
 }
 if(data.operation!=="clean"||!streetCareOpen(shared)||!streetCareWindow(shared.minute)||data.day!==Math.floor(shared.minute/1440))throw Error("街角清洁尚未开放、已结束或日期已变更。");
 const s=STREET_CARE_SITES.find(s=>s.id===data.id);if(!s||!mapPassable(w.player?.x,w.player?.y)||w.player.x!==s.x||w.player.y!==s.y)throw Error("请先真正走到对应街角格。");
 if(streetCareHistory(shared).some(r=>r.day===data.day&&r.siteId===s.id))throw Error("这处街角今天已经清洁。");return streetCareCollect(shared,s);
}
function streetCareTick(w,traces,previousMinute){
 if(!streetCareOpen(w)||previousMinute<w.streetCareOpenedAt||w.minute!==previousMinute+30||!streetCareWindow(previousMinute)||!streetCareWindow(w.minute))return;
 const day=Math.floor(w.minute/1440),today=streetCareHistory(w).filter(r=>r.day===day),done=new Set(today.map(r=>r.siteId)),used=new Set(today.filter(r=>r.actor==="resident").map(r=>r.npcId));if(done.size>=STREET_CARE_SITES.length)return;
 const choices=[];for(const n of w.npcs){
  if(used.has(n.id)||n.recovery||n.energy<35||residentSatiety(n)<25)continue;
  const path=traces.get(n.id);if(!Array.isArray(path)||path.length<2||path.length>6||path.at(-1).x!==n.x||path.at(-1).y!==n.y||path.some((p,i)=>!mapPassable(p.x,p.y)||i>0&&distance(p,path[i-1])!==1))continue;
  for(let i=1;i<path.length;i++){const s=STREET_CARE_SITES.find(s=>!done.has(s.id)&&s.x===path[i].x&&s.y===path[i].y);if(s)choices.push({s,n,step:i,from:path[i-1]});}
 }
 // Deterministic same-tick resolution at the earliest actual crossing. Never
 // redirect a resident, add a visit, or award a second pickup to that resident.
 choices.sort((a,b)=>a.step-b.step||String(a.n.id).localeCompare(String(b.n.id))||a.s.id.localeCompare(b.s.id));
 for(const c of choices){if(done.has(c.s.id)||used.has(c.n.id))continue;streetCareCollect(w,c.s,c.n,c.step,c.from);done.add(c.s.id);used.add(c.n.id);}
}
function bayShelterOpenAction(w,data,shared=w){
 if(data.operation!=="open"||bayShelterOpen(shared))throw Error("湾畔雨亭已经开放或操作无效。");
 if(!w.player||!landmarkNear(w.player,"bayShelter"))throw Error("请实际走到湾畔雨亭3个合法通行格内。");
 shared.bayShelterOpenedAt=shared.minute;return "湾畔雨亭已开放。汐舟和夜铃在雨雪闲暇、需要陪伴时会自主前来；只有真实抵达和交流才记录。";
}
function harborNoteOpenAction(w,data,shared=w){
 if(data.operation!=="open"||harborNotesOpen(shared))throw Error("月湾留言簿已开放或操作无效。");
 if(!w.player||(mapRoute(w.player,PLACES.harbor)?.length??Infinity)>3)throw Error("请实际走到月湾码头3个合法通行格内。");
 shared.harborNotesOpenedAt=shared.minute;return "已开放月湾邻里留言簿。汐舟、夜铃只有实际在码头留言、阅读时才会留下记录。";
}
function harborNoteAt(w,n,action){return !!n&&!n.destination&&!n.recovery&&n.location==="harbor"&&distance(n,PLACES.harbor)===0&&n.action===action&&n.energy>=25&&residentSatiety(n)>20&&!w.conversation?.participants.some(p=>p.id===n.id)&&!w.friendMeeting?.ids?.includes(n.id)&&!w.socialInvitation?.ids?.includes(n.id)}
function harborNoteTick(w,previousMinute,traces){
 if(!harborNotesOpen(w)||w.minute!==previousMinute+30||Math.floor(previousMinute/1440)!==Math.floor(w.minute/1440))return;
 const day=Math.floor(w.minute/1440),hour=w.minute%1440,xi=w.npcs.find(n=>n.id==="xi"),ye=w.npcs.find(n=>n.id==="ye"),rows=harborNoteHistory(w),r=rows.find(r=>r.day===day);
 const stayed=(n,action)=>harborNoteAt(w,n,action)&&traces.get(n.id)?.length===1&&distance(traces.get(n.id)[0],PLACES.harbor)===0&&n.lastSocial?.at!==w.minute;
 const absent=n=>!n||distance(n,PLACES.harbor)!==0;
 const apply=(n,other,e)=>{const before=residentSocialLevel(n);n.socialLevel=Math.min(100,before+HARBOR_NOTE_GAIN);n.lastSocial={eventId:e.id,at:e.at,kind:"harborNote",otherId:other.id,gained:n.socialLevel-before};return {before,after:n.socialLevel}};
 const ready=rows.find(q=>q.replyId&&!q.readId&&(q.day===day&&hour>=900&&hour<=1260||q.day===day-1&&hour>=480&&hour<=690));
 if(ready&&(stayed(xi,"work")||ready.day===day&&hour>=1200&&stayed(xi,"rest"))&&absent(ye)){
  const e=event(w,"mail","汐舟后来在月湾码头实际读到夜铃的回复，完成异步邻里通信（不是当面会话）。");Object.assign(e,{eventType:"harborNoteRead",npcId:"xi",placeId:"harbor",evidenceIds:[ready.id,ready.replyId]});const v=apply(xi,ye,e);w.harborNotes=rows.map(q=>q.id===ready.id?{...q,readId:e.id,readAt:e.at,xiBefore:v.before,xiAfter:v.after}:q);remember(xi,e,"我实际读到夜铃在码头留言簿的回复："+HARBOR_NOTE_REPLY);return;
 }
 if(!r&&hour>=570&&hour<=690&&stayed(xi,"work")&&absent(ye)&&residentSocialNeed(xi)){
  const work=professionView(w,xi);if(!work?.complete||work.completedAt>previousMinute||!Number.isSafeInteger(work.eventId)||!w.events.some(e=>e.id===work.eventId&&e.eventType==="professionComplete"&&e.npcId===xi.id&&e.placeId==="harbor"))return;
  const e=event(w,"mail","汐舟在月湾码头工作间隙实际留下给夜铃的便笺，尚未被阅读。");Object.assign(e,{eventType:"harborNoteWritten",npcId:"xi",recipientId:"ye",placeId:"harbor",evidenceIds:[work.eventId]});
  w.harborNotes=[{id:e.id,day,at:e.at,workId:work.eventId,workAt:work.completedAt},...rows].slice(0,7);remember(xi,e,"我在实际工作间隙给夜铃留言："+HARBOR_NOTE_TEXT+" 尚未收到回复。");return;
 }
 if(r&&!r.replyId&&hour<=840&&stayed(ye,"wander")&&absent(xi)){
  const e=event(w,"mail","夜铃在月湾码头实际读到汐舟先前留下的便笺，并写下回答；汐舟尚未读到。");Object.assign(e,{eventType:"harborNoteReplied",npcId:"ye",recipientId:"xi",placeId:"harbor",evidenceIds:[r.id]});const v=apply(ye,xi,e);w.harborNotes=rows.map(q=>q.id===r.id?{...q,replyId:e.id,repliedAt:e.at,yeBefore:v.before,yeAfter:v.after}:q);remember(ye,e,"我在月湾码头实际读到了汐舟的留言："+HARBOR_NOTE_TEXT+" 我留言回答："+HARBOR_NOTE_REPLY);return;
 }

}
function harborBreakOpenAction(w,data,shared=w){
 if(data.operation!=="open"||harborBreakOpen(shared))throw Error("月湾邻里午休已开放或操作无效。");
 if(!w.player||(mapRoute(w.player,PLACES.harbor)?.length??Infinity)>3)throw Error("请实际走到月湾码头3个合法通行格内。");
 shared.harborBreakOpenedAt=shared.minute;return "已开放月湾邻里午休。汐舟、夜铃会在晴好午间真正同场时自主短谈。";
}
function harborBreakCandidate(w,plans,source,fallbackIds=[]){
 if(!harborBreakOpen(w)||w.minute%1440!==720||!["clear","cloud"].includes(climateAt(w.minute).weather)||harborBreakHistory(w).some(r=>Math.floor(r.at/1440)===Math.floor(w.minute/1440))||source!=="rule"&&!HARBOR_BREAK_IDS.every(id=>fallbackIds.includes(id)))return null;
 const members=HARBOR_BREAK_IDS.map(id=>w.npcs.find(n=>n.id===id)),routine=rulesDecisions(w),reserved=new Set([...(w.conversation?.participants||[]).map(p=>p.id),...(w.friendMeeting?.ids||[]),...(w.socialInvitation?.ids||[])]);
 if(members.some(n=>!n||n.destination||n.location!=="harbor"||distance(n,PLACES.harbor)!==0||n.recovery||n.energy<35||residentSatiety(n)<=20||reserved.has(n.id)||!freePlan(plans.find(d=>d.id===n.id))||!freePlan(routine.find(d=>d.id===n.id))||remainingBlock(w,n)<2||w.hobbyTrip?.id===n.id||w.shoppingTrip?.id===n.id||w.lifePlan?.agendas?.some(a=>a.id===n.id&&!["done","cancelled"].includes(a.stage)))||!members.some(residentSocialNeed)||mutualFriend(...members)<0||!professionView(w,members[0]).complete)return null;
 // Extend a just-completed real mutual greeting, rather than double-crediting a second greeting or interrupting a long conversation.
 const g=w.events.find(e=>e.id===members[0].lastSocial?.eventId);
 if(!g||g.eventType!=="neighborGreeting"||g.harborBreak||g.source!=="rule"||g.location!=="harbor"||g.at!==w.minute||g.participants?.slice().sort().join("|")!==HARBOR_BREAK_IDS.slice().sort().join("|")||!members.every(n=>n.lastSocial?.eventId===g.id&&n.lastSocial.at===w.minute&&n.lastSocial.kind==="greeting"))return null;
 return {startedAt:w.minute,ids:HARBOR_BREAK_IDS.slice(),greetingId:g.id};
}
function harborBreakComplete(w,breakIntent,traces){
 if(!breakIntent||!harborBreakOpen(w)||w.minute!==breakIntent.startedAt+30||breakIntent.startedAt%1440!==720||breakIntent.ids.join("|")!==HARBOR_BREAK_IDS.join("|")||harborBreakHistory(w).some(r=>Math.floor(r.at/1440)===Math.floor(w.minute/1440)))return;
 const pair=HARBOR_BREAK_IDS.map(id=>w.npcs.find(n=>n.id===id)),key=pairKey(...HARBOR_BREAK_IDS),g=w.events.find(e=>e.id===breakIntent.greetingId);
 if(!g||g.eventType!=="neighborGreeting"||g.harborBreak||g.source!=="rule"||g.location!=="harbor"||g.at!==breakIntent.startedAt||g.participants?.slice().sort().join("|")!==HARBOR_BREAK_IDS.slice().sort().join("|"))return;
 if(pair.some(n=>!n||n.destination||n.location!=="harbor"||distance(n,PLACES.harbor)!==0||n.recovery||n.action!=="socialize"||traces.get(n.id)?.length!==1||distance(traces.get(n.id)[0],PLACES.harbor)!==0||n.lastSocial?.eventId!==g.id||n.lastSocial?.at!==breakIntent.startedAt))return;
 const [a,b]=pair,lines=[{id:"xi",name:a.name,text:HARBOR_BREAK_LINES[0],source:"rule",at:w.minute},{id:"ye",name:b.name,text:HARBOR_BREAK_LINES[1],source:"rule",at:w.minute}];
 const e=event(w,"greeting",a.name+" 与"+b.name+"在月湾码头真正停驻30分钟，完成午间邻里短谈。");
 Object.assign(e,{eventType:"neighborGreeting",participants:HARBOR_BREAK_IDS.slice(),location:"harbor",locationLabel:"月湾码头",source:"rule",dialogue:lines,harborBreak:{startedAt:breakIntent.startedAt},evidenceIds:[breakIntent.greetingId],evidenceSnapshots:w.events.filter(e=>e.id===breakIntent.greetingId).map(eventSnapshot),socialGains:[]});
 const gains=pair.map((n,i)=>{const before=residentSocialLevel(n);n.socialLevel=bound(before+15,0,100);n.lastGreetingTurn=w.turn;n.lastSocial={eventId:e.id,at:e.at,otherId:pair[1-i].id,gained:n.socialLevel-before,kind:"harborBreak"};e.socialGains.push({npcId:n.id,gained:n.socialLevel-before});remember(n,e,"我和"+pair[1-i].name+"在月湾码头实际同场休息30分钟并短谈："+lines.map(l=>l.name+"："+l.text).join("；"));return {npcId:n.id,before,after:n.socialLevel}});
 w.greetingCooldowns={...(w.greetingCooldowns||{}),[key]:w.turn};w.harborBreaks=[{startedAt:breakIntent.startedAt,at:e.at,eventId:e.id,greetingId:breakIntent.greetingId,gains},...harborBreakHistory(w)].slice(0,7);
}
function neighborGreeting(w,traces){
 const reserved=new Set([...(w.conversation?.participants||[]).map(p=>p.id),...(w.friendMeeting?.ids||[]),...(w.socialInvitation?.ids||[])]);
 const last=w.greetingCooldowns||{},choices=[];
 for(let i=0;i<w.npcs.length;i++)for(let j=i+1;j<w.npcs.length;j++){
  const a=w.npcs[i],b=w.npcs[j],key=pairKey(a.id,b.id),level=Math.min(residentSocialLevel(a),residentSocialLevel(b));
  if(level>SOCIAL_NEED_LOW||!canTalk(a)||!canTalk(b)||mutualFriend(a,b)<0||w.turn-(last[key]??-GREETING_PAIR_COOLDOWN)<GREETING_PAIR_COOLDOWN)continue;
  if([a,b].some(n=>reserved.has(n.id)||n.lastSocial?.at===w.minute||w.turn-(n.lastGreetingTurn??-GREETING_PERSON_COOLDOWN)<GREETING_PERSON_COOLDOWN))continue;
  const atEnd=eligiblePair(a,b),encounter=atEnd?null:actualPathEncounter(a,b,traces);
  if(!atEnd&&!encounter)continue;
  choices.push({a,b,key,level,last:last[key]??-GREETING_PAIR_COOLDOWN,encounter});
 }
 const choice=choices.sort((x,y)=>Number(!!x.encounter)-Number(!!y.encounter)||x.level-y.level||x.last-y.last||x.key.localeCompare(y.key))[0];
 if(!choice)return;
 const {a,b,key,encounter}=choice,nearby=LOCS.find(k=>distance(encounter?.a||a,PLACES[k])<=2&&distance(encounter?.b||b,PLACES[k])<=2),place=nearby?PLACES[nearby].name:"小镇街道";
 const time=w.minute%1440/60,hello=time<11?"早上好":time<18?"你好":"晚上好";
 const fair=!encounter?fairExchangeCandidate(w,a,b,nearby):null,confirmation=fair?null:harborNoteConfirmCandidate(w,a,b);
 const helloLine=(n,other,first)=>{
  // The utterance reflects actual current need, without promising a
  // meeting, inventing a task or adding extra relationship rewards.
  const low=residentSocialNeed(n),alone=residentSocialLevel(n)<=10;
  return first?hello+"，"+other.name+"！"+(alone?"今天有点想找人聊聊，见到你真好。":low?"正想和邻居说说话，见到你真好。":"见到你真好。"):hello+"，"+other.name+"！"+(alone?"我也想找人聊聊，碰到你真好。":low?"和你打个招呼，心里暖洋洋的。":residentSocialNeed(other)?"见到你也很开心，有空再聊。":"今天也顺利呀。");
 };
 const lines=fair?fairExchangeLines(a,b,fair).map(l=>({...l,name:w.npcs.find(n=>n.id===l.id).name,source:"rule",at:w.minute})):confirmation?["xi","ye"].map(id=>({id,name:w.npcs.find(n=>n.id===id).name,text:HARBOR_NOTE_CONFIRM_LINES[id],source:"rule",at:w.minute})):[{id:a.id,name:a.name,text:socialLine(helloLine(a,b,true)),source:"rule",at:w.minute},{id:b.id,name:b.name,text:socialLine(helloLine(b,a,false)),source:"rule",at:w.minute}];
 const e=event(w,"greeting",a.name+" 与"+b.name+"在"+place+(encounter?"途中擦肩":"碰面")+"并互相问候。");
 Object.assign(e,{eventType:"neighborGreeting",participants:[a.id,b.id],location:nearby||null,locationLabel:place,dialogue:lines,source:"rule",socialGains:[],...(encounter?{encounter}: {})});
 if(fair){
  e.fairExchange={id:fair.id,at:fair.at};e.evidenceIds=fair.evidenceIds;e.evidenceSnapshots=fair.evidenceSnapshots;
  e.text=a.name+" 与"+b.name+"在"+place+"实际互相问候，聊到"+SEASON_FAIRS.find(s=>s.id===fair.id).name+"。";
  recordFairExchange(w,e,fair,"greeting",lines);
 }
 if(confirmation){
  const r=confirmation.row;e.harborNoteFollowup={noteId:r.id,replyId:r.replyId,readId:r.readId};e.evidenceIds=[r.replyId,r.readId];e.evidenceSnapshots=confirmation.snapshots;e.text=a.name+" 与"+b.name+"在"+place+(encounter?"途中相遇":"碰面")+"，汐舟亲口确认实际读到回信，夜铃得知回信已读。";
 }
 for(const [n,other] of [[a,b],[b,a]]){
  const before=residentSocialLevel(n);n.socialLevel=bound(before+GREETING_GAIN,0,100);
  n.lastGreetingTurn=w.turn;n.lastSocial={eventId:e.id,at:w.minute,otherId:other.id,gained:n.socialLevel-before,kind:"greeting"};
  e.socialGains.push({npcId:n.id,gained:n.socialLevel-before});remember(n,e,confirmation?(n.id==="xi"?"我在"+place+"亲口告诉夜铃，之前实际读到了她的回信。":"我在"+place+"亲耳听汐舟确认读到了回信；不是我亲眼看到他读信。"):fair?"我和"+other.name+"在"+place+"聊了"+SEASON_FAIRS.find(s=>s.id===fair.id).name+"："+lines.map(l=>l.name+"："+l.text).join("；"):"我在"+place+(encounter?"途中与":"和")+other.name+(encounter?"擦肩并":"")+"互相问好。");
 }
 if(confirmation)w.harborNotes=confirmation.rows.map(q=>q.id===confirmation.row.id?{...q,ackId:e.id,ackAt:e.at}:q);
 w.greetingCooldowns=Object.fromEntries(Object.entries({...last,[key]:w.turn}).filter(([,turn])=>Number.isSafeInteger(turn)&&w.turn-turn<GREETING_PAIR_COOLDOWN).sort((x,y)=>y[1]-x[1]).slice(0,78));
}
// Keep world coordinates authoritative. A half-hour step moves at most five legal tiles.
const NPC_STEP_TILES=5;
// The source of a journey belongs to the accepted destination, not to the
// batch executing its next five tiles. Never infer provenance for old saves.
const JOURNEY_ORIGINS=new Set(["ai","rule","recovery","aiMeeting","meeting","need","aspiration","aiShopping","shopping","hobby","homeLunch","pantryVisit","fruitVisit","unknown"]);
function journeyOrigin(w,n,d,source){
 if(w.fruitVisitTrip?.id===n.id&&d.destination==="orchard"&&d.action==="socialize"&&d.goal===FRUIT_VISIT_GOAL)return "fruitVisit";
 const h=w.hobbyTrip,spec=hobbySpec(n);
 if(h?.id===n.id&&h.place===d.destination&&spec&&spec.action===d.action&&d.goal===hobbyGoal(spec))return "hobby";
 const trip=w.shoppingTrip;
 if(trip?.id===n.id&&d.destination==="bakery"&&d.action==="socialize"&&d.goal===SHOPPING_GOAL)return trip.origin==="ai"?"aiShopping":"shopping";
 const m=w.friendMeeting,other=m?.ids.includes(n.id)&&w.npcs.find(p=>p.id===m.ids.find(id=>id!==n.id));
 if(other&&m.destination===d.destination&&d.action==="socialize"&&d.goal==="与"+other.name+"在"+PLACES[m.destination].name+"见面"+(m.topicLabel?" · "+m.topicLabel:"")){
  return m.origin==="ai"?"aiMeeting":m.origin==="need"?"need":m.origin==="aspiration"?"aspiration":"meeting";
 }
 return source==="ai"?"ai":"rule";
}
function journeyEventKind(origin){return ["ai","aiMeeting","aiShopping"].includes(origin)?"ai":origin==="unknown"?"journey":"rule"}
function residentBenchOpenAction(w,data,shared=w){
 if(data.operation!=="open"||residentBenchOpen(shared))throw Error("居民池畔小憩已经开放或操作无效。");
 if(!landmarkNear(w.player,"pond"))throw Error("请实际走到星海池塘3个合法通行格内开放居民长椅。");
 shared.residentBenchOpenedAt=shared.minute;return "已开放居民池畔小憩。空闲居民可自行走到长椅休息，不打断工作。";
}
function residentBenchReserved(w,n){
 return !!(w.conversation?.participants.some(p=>p.id===n.id)||w.friendMeeting?.ids.includes(n.id)||w.socialInvitation?.ids.includes(n.id)||w.hobbyTrip?.id===n.id||w.shoppingTrip?.id===n.id||w.lifePlan?.agendas?.some(a=>a.id===n.id&&!["done","cancelled"].includes(a.stage))||w.residentLampGame?.ids?.includes(n.id));
}
function residentBenchPlan(w,plans,source){
 if(!residentBenchOpen(w))return null;
 const day=Math.floor(w.minute/1440),b=REST_BENCHES.pond,garden=PLACES.garden,session=w.residentBenchSession;
 const safe=n=>{
  const d=plans.find(d=>d.id===n.id),routine=residentRoutineAt(n,w.minute,w),next=residentRoutineAt(n,w.minute+30,w);
  return source==="rule"&&residentBenchWindow(w.minute)&&residentBenchWindow(w.minute+30)&&!n.destination&&!n.recovery&&!residentBenchReserved(w,n)&&
   n.energy>=30&&residentSatiety(n)>=38&&residentSocialLevel(n)>=28&&professionView(w,n).complete&&freePlan(d)&&d.destination==="garden"&&routine.place==="garden"&&freePlan(routine)&&next.place==="garden"&&freePlan(next);
 };
 if(session){
  const active=residentBenchActive(w),n=w.npcs.find(n=>n.id===session.npcId);
  if(active&&n&&safe(n)&&residentRoutineAt(n,w.minute,w).until-w.minute>=60)return {mode:"finish",npcId:n.id,session:active};
  return {mode:"cancel",npcId:session.npcId,session:active};
 }
 if(w.residentBenchAttemptDay===day||residentBenchHistory(w).some(r=>r.day===day)||!residentBenchWindow(w.minute+60))return null;
 const candidates=w.npcs.filter(n=>Object.hasOwn(SCHEDULES,n.id)&&safe(n)&&n.location==="garden"&&n.x===garden.x&&n.y===garden.y&&freePlan(n)&&n.energy>=35&&n.energy<=75&&residentRoutineAt(n,w.minute,w).until-w.minute>=90)
  .map(n=>({n,path:pathTo(n,b)})).filter(x=>x.path?.length===NPC_STEP_TILES).sort((a,b)=>a.n.energy-b.n.energy||a.n.id.localeCompare(b.n.id));
 const c=candidates[0];return c?{mode:"start",npcId:c.n.id,path:c.path}:null;
}
function residentBenchMove(w,n,plan){
 const b=REST_BENCHES.pond,trace=[{x:n.x,y:n.y}];
 if(plan.mode==="start"){
  trace.push(...plan.path);n.x=b.x;n.y=b.y;n.location="pond";n.action="rest";n.goal="池畔长椅 · 开始小憩";
  n.energy=bound(n.energy-3,0,100);n.satiety=bound(residentSatiety(n)-2,0,100);n.socialLevel=bound(residentSocialLevel(n)-(["lan","mi","post","hui"].includes(n.id)?2:1),0,100);
  const e=event(w,"hobby",n.name+" 从萤火花园实际步行"+plan.path.length+"格到池畔长椅，坐下开始休息（尚未恢复体力）。");
  Object.assign(e,{eventType:"residentBenchStarted",npcId:n.id,placeId:"pond",benchId:"pond",x:b.x,y:b.y,steps:plan.path.length,energyBefore:n.energy});
  w.residentBenchSession={npcId:n.id,benchId:"pond",day:Math.floor(w.minute/1440),startedAt:w.minute,startId:e.id,x:b.x,y:b.y,originX:trace[0].x,originY:trace[0].y,steps:plan.path.length,energyBefore:n.energy};
  w.residentBenchAttemptDay=w.residentBenchSession.day;return trace;
 }
 const r=plan.session;n.action="rest";n.goal="池畔长椅 · 小憩完成";
 n.energy=bound(n.energy+14,0,100);n.satiety=bound(residentSatiety(n)-1,0,100);n.socialLevel=bound(residentSocialLevel(n)-1,0,100);
 const e=event(w,"hobby",n.name+" 在池畔长椅真正静坐30分钟，体力 "+r.energyBefore+" → "+n.energy+"，准备继续原有生活。");
 Object.assign(e,{eventType:"residentBenchCompleted",npcId:n.id,placeId:"pond",benchId:"pond",x:b.x,y:b.y,minutes:30,energyBefore:r.energyBefore,energyAfter:n.energy,evidenceIds:[r.startId]});
 const row={...r,at:w.minute,eventId:e.id,energyAfter:n.energy};w.residentBenchRecords=[row,...residentBenchHistory(w)].slice(0,7);delete w.residentBenchSession;
 remember(n,e,"我从萤火花园走到池畔的实体长椅，实际坐了30分钟，体力由"+r.energyBefore+"恢复到"+n.energy+"。");return trace;
}
function residentBenchCancel(w,plan){
 delete w.residentBenchSession;
 if(!plan.session)return;
 const n=w.npcs.find(n=>n.id===plan.npcId);
 const e=event(w,"hobby",(n?.name||"居民")+" 的池畔小憩因现有生活安排变化而中断，没有计入体力恢复。");
 Object.assign(e,{eventType:"residentBenchCancelled",npcId:plan.npcId,placeId:"pond",benchId:"pond",evidenceIds:[plan.session.startId]});
}

function moveNPC(w,n,d,source,homeLunch=false,pantryVisit=false){
 const continuing=n.destination&&LOCS.includes(n.destination)&&distance(n,PLACES[n.destination])>0;
 const recovery=recoveryPlan(w,n);let origin=homeLunch?"homeLunch":pantryVisit?"pantryVisit":journeyOrigin(w,n,d,source);
 // Finish an ordinary planned journey unless urgent recovery requires a detour.
 if(recovery){
  if(!n.recovery||n.recovery.place!==recovery.destination)n.recovery={place:recovery.destination};
  d=recovery;source="rule";origin="recovery";
 }else{
  delete n.recovery;
  if(continuing){d={id:n.id,destination:n.destination,action:settledAction(n.arrivalAction),goal:n.arrivalGoal,say:""};origin=JOURNEY_ORIGINS.has(n.routeOrigin)?n.routeOrigin:"unknown"}
 }
 const p=PLACES[d.destination],route=pathTo(n,p);
 if(route===null)throw Error("居民目的地不可达");
 const wasJourney=n.destination===d.destination;
 const steps=route.slice(0,NPC_STEP_TILES),trace=[{x:n.x,y:n.y},...steps];
 if(steps.length){
  const end=steps[steps.length-1];n.x=end.x;n.y=end.y;
 }
 if(route.length>NPC_STEP_TILES){
  n.destination=d.destination;n.arrivalAction=d.action;n.arrivalGoal=d.goal||p.name;n.routeOrigin=origin;
  n.action="walk";n.goal="前往"+p.name+" · "+n.arrivalGoal;
  if(!wasJourney){const e=event(w,journeyEventKind(origin),n.name+" 出发前往"+p.name);Object.assign(e,{eventType:"departure",npcId:n.id,placeId:d.destination,journeyOrigin:origin});if(origin==="homeLunch")n.homeLunchDepartureId=e.id;remember(n,e)}
 }else{
  // Returning to the last recorded location after a detour is also a real arrival.
  const arrived=n.location!==d.destination||wasJourney||steps.length>0;
  n.location=d.destination;n.action=d.action;n.goal=d.goal||p.name;
  delete n.destination;delete n.arrivalAction;delete n.arrivalGoal;delete n.routeOrigin;
  if(arrived){const e=event(w,journeyEventKind(origin),n.name+" 抵达"+p.name+"："+n.goal);Object.assign(e,{eventType:"arrival",npcId:n.id,placeId:d.destination,journeyOrigin:origin});remember(n,e)}
 }
 if(recovery&&n.action==="rest"&&!n.destination&&n.location===n.recovery.place){
  if(!n.recovery.eventId){
   const e=event(w,"rule",n.name+" 在"+PLACES[n.location].name+"开始休整（体力 "+n.energy+"）。");
   Object.assign(e,{eventType:"recoveryStarted",npcId:n.id,placeId:n.location});n.recovery.eventId=e.id;remember(n,e);
  }
 }
 n.energy=bound(n.energy+({rest:14,work:-3,walk:-3,read:-1,wander:-2,socialize:-1}[n.action]??-2),0,100);
 if(recovery&&n.action==="rest"&&!n.destination&&n.energy>=RECOVERY_END){
  const e=event(w,"rule",n.name+" 在"+PLACES[n.location].name+"恢复体力至 "+n.energy+"，下个时段继续生活。");
  Object.assign(e,{eventType:"recoveryComplete",npcId:n.id,placeId:n.location,evidenceIds:[n.recovery.eventId],evidenceSnapshots:w.events.filter(x=>x.id===n.recovery.eventId&&x.eventType==="recoveryStarted"&&x.npcId===n.id).map(eventSnapshot)});
  remember(n,e);delete n.recovery;n.goal=PLACES[n.location].name+" · 休整完成，下一时段继续生活";
 }
 n.satiety=bound(residentSatiety(n)-(n.action==="rest"?1:2),0,100);
 n.socialLevel=bound(residentSocialLevel(n)-residentSocialDecay(n),0,100);
 if(d.say){const e=event(w,source,n.name+"：“"+d.say+"”");remember(n,e)}
 return trace;
}
// Persist the actual deltas independently of the rotating general event log.
// At most seven days, twelve recent receipts each; metrics never depend on
// receipt retention or on old untracked balances.
function npcLedgerDay(w,previousMinute=w.minute){
 const day=Math.floor(w.minute/1440),history=Array.isArray(w.npcLedger)?w.npcLedger:[],existing=history.find(d=>d.day===day);
 if(existing)return existing;
 const total=npcMarketTotals(w),d={day,from:Math.max(day*1440,previousMinute),start:total,end:{...total},cookedStart:cafePantryCookedStock(w),cookedEnd:cafePantryCookedStock(w),stats:Object.fromEntries(NPC_LEDGER_FIELDS.map(k=>[k,0])),records:[],lastEventId:0};
 w.npcLedger=[d,...history.filter(x=>x.day<day).sort((a,b)=>b.day-a.day)].slice(0,NPC_LEDGER_LIMIT);return d;
}
// Actual player-to-NPC retail sale. A paid berry leaves the resident orchard
// stock and the exact price enters the resident wallet; no minting or promise.
function orchardRetailAction(w,data,shared=w){
 const p=w.player,v=orchardRetailView({...shared,player:p}),n=shared.npcs.find(n=>n.id==="qing");
 if(data.day!==v.day||data.quantity!==undefined&&data.quantity!==1)throw Error("果园直售日期或数量已变化。");
 if(v.reason)throw Error(v.reason);
 if(!v.near)throw Error("请走到晨露果园3个可通行格内。");
 if(!v.eligible)throw Error("星币不足或星莓背包已满。");
 const ledger=npcLedgerDay(shared),m=residentMarketView(n),profession=professionView(shared,n);
 const e=event(shared,"npcMarket","青禾在晨露果园向一位旅人出售实际果园库存中的星莓 ×1，实际收入 "+v.price+" 星币；预留面包坊原料。");
 Object.assign(e,{eventType:"orchardRetailSale",npcId:"qing",placeId:"orchard",itemId:"starberry",quantity:1,price:v.price,evidenceIds:[profession.eventId]});
 recordCollection(p,"starberry",1);p.coins-=v.price;p.inventory={...p.inventory,starberry:v.held+1};
 n.residentMarket={...m,coins:m.coins+v.price,berries:m.berries-1};
 shared.orchardRetail={day:v.day,at:shared.minute,eventId:e.id};recordNPCMarket(shared,e);ledger.end=npcMarketTotals(shared);remember(n,e,"我在晨露果园实际向一位旅人出售星莓 ×1，收到 "+v.price+" 星币，保留了面包坊的供货原料。");
 const own=event(w,"economy","你向青禾支付 "+v.price+" 星币，购得果园实际星莓 ×1。");
 Object.assign(own,{eventType:"orchardRetailReceipt",placeId:"orchard",itemId:"starberry",quantity:1,price:v.price,evidenceIds:[e.id]});
 p.orchardRetailReceipt={at:shared.minute,eventId:own.id,worldEventId:e.id};
 return own.text;
}
// A visitor buys one resident-owned loaf without touching the separate shop.
// The bread reserve and both wallets are checked before the sale is committed.
function bakeryRetailAction(w,data,shared=w){
 const p=w.player,v=bakeryRetailView({...shared,player:p}),n=shared.npcs.find(n=>n.id==="mi");
 if(data.day!==v.day||data.quantity!==undefined&&data.quantity!==1)throw Error("面包直售日期或数量已变化。");
 if(v.reason)throw Error(v.reason);
 if(!v.near)throw Error("请走到蜜糖面包坊3个可通行格内。");
 if(!v.eligible)throw Error("星币不足或蜜果面包背包已满。");
 const ledger=npcLedgerDay(shared),m=residentMarketView(n),profession=professionView(shared,n);
 const e=event(shared,"npcMarket","蜜芽在蜜糖面包坊向一位旅人出售实际居民库存中的蜜果面包 ×1，收入 "+v.price+" 星币；保留居民用餐及代运库存。");
 Object.assign(e,{eventType:"bakeryRetailSale",npcId:"mi",placeId:"bakery",itemId:"honeyBread",quantity:1,price:v.price,evidenceIds:[profession.eventId],reserve:v.reserve});
 recordCollection(p,"honeyBread",1);p.coins-=v.price;p.inventory={...p.inventory,honeyBread:v.held+1};
 n.residentMarket={...m,coins:m.coins+v.price,bread:m.bread-1};
 shared.bakeryRetail={day:v.day,at:shared.minute,eventId:e.id};recordNPCMarket(shared,e);ledger.end=npcMarketTotals(shared);remember(n,e,"我在蜜糖面包坊实际向一位旅人出售蜜果面包 ×1，收到 "+v.price+" 星币，保留居民餐食库存。");
 const own=event(w,"economy","你向蜜芽支付 "+v.price+" 星币，购得实际烘焙库存的蜜果面包 ×1。");
 Object.assign(own,{eventType:"bakeryRetailReceipt",placeId:"bakery",itemId:"honeyBread",quantity:1,price:v.price,evidenceIds:[e.id]});
 p.bakeryRetailReceipt={at:shared.minute,eventId:own.id,worldEventId:e.id};
 return own.text;
}
function bakeryDonate(w,data,shared=w){
 const v=bakeryDonationView({...shared,player:w.player}),m=shared.npcs.find(n=>n.id==="mi"),mode=data.mode===undefined?"donation":data.mode,p=w.player;
 if(!["donation","purchase"].includes(mode)||data.day!==v.day||data.quantity!==undefined&&data.quantity!==v.quantity||mode==="purchase"&&data.price!==v.purchasePrice)throw Error("供货日期、模式、价格或数量已变化，请重新查看。");
 if(!m||v.reason)throw Error(v.reason||"面包坊暂不可用。");
 if(!v.near)throw Error("请走到蜜糖面包坊3个可通行格内。");
 if(!v.eligible)throw Error("背包需要实际获得的星莓 ×"+v.quantity+"。");
 const paid=mode==="purchase";if(paid&&!v.purchaseEligible)throw Error(v.purchaseReason||"居民预算或个人钱包条件不满足。");
 const account=residentMarketView(m),ledger=npcLedgerDay(shared),bag={...p.inventory};
 bag.starberry-=v.quantity;if(!bag.starberry)delete bag.starberry;
 const price=paid?v.purchasePrice:0;
 const e=event(shared,"npcMarket",paid?"面包坊实际缺少原料时，蜜芽向一位旅人收购星莓 ×"+v.quantity+"，从居民钱包支付 "+price+" 星币，尚未制作面包。":"一位旅人在面包坊原料不足时捐赠星莓 ×"+v.quantity+"，进入居民原料库存，尚未制作面包。");
 Object.assign(e,{eventType:paid?"bakeryIngredientPurchase":"bakeryIngredientDonation",npcId:"mi",placeId:"bakery",itemId:"starberry",quantity:v.quantity,donationDay:v.day,...(paid?{price,mode}:{})});
 m.residentMarket={...account,berries:account.berries+v.quantity,coins:account.coins-price};
 shared.bakeryDonation={day:v.day,at:shared.minute,eventId:e.id,...(paid?{mode,price}:{})};
 recordNPCMarket(shared,e);ledger.end=npcMarketTotals(shared);remember(m,e,paid?"面包坊原料不足时，我从居民钱包支付 "+price+" 星币，收购星莓 ×"+v.quantity+"，等待实际烘焙。":"面包坊收到了旅人捐赠的星莓原料 ×"+v.quantity+"，待我实际工作时制作。");
 p.inventory=bag;if(paid)p.coins+=price;
 const own=event(w,"economy",paid?"你向蜜芽交付星莓 ×"+v.quantity+"，获得她实际支付的 "+price+" 星币。":"你自愿把星莓 ×"+v.quantity+"捐给居民面包坊。");
 Object.assign(own,{eventType:"bakeryDonationReceipt",placeId:"bakery",quantity:v.quantity,evidenceIds:[e.id],...(paid?{mode,price}:{})});
 p.bakeryDonationReceipt={at:shared.minute,eventId:own.id,worldEventId:e.id,...(paid?{mode,price}:{})};
 return paid?"已交付星莓 ×"+v.quantity+"，蜜芽实际支付 "+price+" 星币，等待烘焙。":"已捐赠星莓 ×"+v.quantity+"，进入居民原料库存；等待蜜芽实际烘焙。";
}
function marketMealDonate(w,data,shared=w){
 const v=marketMealView({...shared,player:w.player});
 if(data.day!==v.day||data.quantity!==1||data.item!=="honeyBread")throw Error("捐赠日期或数量已变化，请重新查看。");
 if(!v.eligible)throw Error(v.reason||(!v.near?"请实际走到蜜糖面包坊3个合法格内。":"背包需要实际获得的蜜果面包 ×1。"));
 const ledger=npcLedgerDay(shared),bag={...w.player.inventory};if(--bag.honeyBread===0)delete bag.honeyBread;
 const e=event(shared,"npcMarket","一位旅人在蜜糖面包坊留下蜜果面包 ×1，供小邮顺路送到晚间集市，尚未装载。" );Object.assign(e,{eventType:"marketMealStocked",placeId:"bakery",itemId:"honeyBread",quantity:1});
 shared.marketMealParcel={stockId:e.id,stockedAt:e.at,stockDay:v.day,phase:"shelf"};recordNPCMarket(shared,e);ledger.end=npcMarketTotals(shared);w.player.inventory=bag;
 const own=event(w,"economy","你在面包坊捐赠一份蜜果面包，等待小邮实际运送到晨曦集市。");Object.assign(own,{eventType:"marketMealReceipt",placeId:"bakery",itemId:"honeyBread",quantity:1,evidenceIds:[e.id]});w.player.marketMealReceipt={at:shared.minute,eventId:own.id,worldEventId:e.id};return own.text;
}
function cafePantryDonate(w,data,shared=w){
 const v=cafePantryView({...shared,player:w.player}),id=data.item===undefined?"honeyBread":data.item;
 if(data.day!==v.day||data.quantity!==undefined&&data.quantity!==1)throw Error("捐赠日期或数量已变化，请重新查看。");
 if(typeof id!=="string"||!Object.hasOwn(TRAVELER_MEALS,id))throw Error("无效餐食，仅可存放已制作的餐食或面包。");
 if(v.reason)throw Error(v.reason);
 if(!v.near)throw Error("请走到云朵咖啡馆3个可通行格内。");
 const entry=v.entries.find(q=>q.id===id),name=ITEMS[id].name,story=id===SOUP_STORY.item?soupStoryView(w):null;
 if(entry.held<1)throw Error("背包需要实际"+name+" ×1。");
 const ledger=npcLedgerDay(shared),bag={...w.player.inventory};if(--bag[id]===0)delete bag[id];
 const e=event(shared,"npcMarket","一位旅人在云朵咖啡馆爱心餐架存放"+name+" ×1，尚未有人取用。");
 Object.assign(e,{eventType:"cafePantryStocked",placeId:"cafe",itemId:id,quantity:1});
 shared.cafePantry={day:v.day,at:shared.minute,eventId:e.id,itemId:id};recordNPCMarket(shared,e);ledger.end=npcMarketTotals(shared);ledger.cookedEnd=cafePantryCookedStock(shared);
 w.player.inventory=bag;
 const own=event(w,"economy","你向云朵咖啡馆爱心餐架捐赠"+name+" ×1。");
 Object.assign(own,{eventType:"cafePantryReceipt",placeId:"cafe",itemId:id,quantity:1,evidenceIds:[e.id]});
 w.player.cafePantryReceipt={at:shared.minute,eventId:own.id,worldEventId:e.id,itemId:id};
 if(story?.status==="cooked"&&story.pantryState!=="waiting"){
  w.player.soupStory={...w.player.soupStory,pendingPantry:{craftEventId:story.craftEventId,receiptId:own.id,stockId:e.id,at:shared.minute}};
  own.soupStoryId=SOUP_STORY.id;
 }
 return "已存放"+name+" ×1；实际饥饿居民到咖啡馆后可自主取用。";
}
// All personal debits, escrow and shelf changes use the existing two-row CAS.
function communitySoupAction(w,data,shared){
 const p=w.player;if(!shared||shared===w||shared.player||!p?.publicId)throw Error("共煮鱼汤仅在共享小镇开放。");
 const v=communitySoupView(shared,p),op=data.operation,id=data.item;
 if(data.day!==v.day||!["offer","finish","reclaim"].includes(op)||data.quantity!==undefined&&data.quantity!==1||!COMMUNITY_SOUP_ITEMS.includes(id)||op!=="offer"&&data.eventId!==v.eventId)throw Error("共煮状态已变化，请重新查看。");
 if(!v.near)throw Error("请沿合法路线到云朵咖啡馆3格内。");
 const entry=v.entries.find(e=>e.id===id);
 if(op==="offer"&&!entry.canOffer||op==="finish"&&(!v.canFinish||id!==v.missing)||op==="reclaim"&&(!v.canReclaim||id!==v.item))throw Error("食材、餐架或参与条件不满足。");
 const bag={...p.inventory};recordCollection(p);
 const label=ITEMS[id].name;let e,receipt;
 if(op==="offer"){
  e=event(shared,"economy","一位旅人为共煮暖湾鱼汤寄存"+label+" ×1，等待另一位旅人补齐食材。");
  Object.assign(e,{eventType:"communitySoupOffered",itemId:id,quantity:1,placeId:"cafe"});
  shared.communitySoupRecord={owner:p.publicId,item:id,at:shared.minute,eventId:e.id};
  receipt="已寄存"+label+" ×1，等待另一位旅人补齐；共煮前可取回。";
 }else if(op==="reclaim"){
  e=event(shared,"economy","一位旅人取回尚未共煮的"+label+" ×1。");
  Object.assign(e,{eventType:"communitySoupReclaimed",itemId:id,quantity:1,placeId:"cafe",evidenceIds:[v.eventId]});
  delete shared.communitySoupRecord;receipt="已取回"+label+" ×1，未制作鱼汤。";
 }else{
  const ledger=npcLedgerDay(shared);
  e=event(shared,"npcMarket","两位不同旅人共同熬制暖湾鱼汤 ×1，已放入云朵咖啡馆爱心餐架，等待实际饥饿居民。");
  Object.assign(e,{eventType:"cafePantryStocked",placeId:"cafe",itemId:"riverSoup",quantity:1,communitySoup:true,evidenceIds:[v.eventId]});
  shared.communitySoupRecord={...communitySoupRecord(shared),partner:p.publicId,stockEventId:e.id,finishedAt:shared.minute};delete shared.communitySoupRecord.complete;
  shared.cafePantry={day:v.day,at:shared.minute,eventId:e.id,itemId:"riverSoup"};
  recordNPCMarket(shared,e);ledger.end=npcMarketTotals(shared);ledger.cookedEnd=cafePantryCookedStock(shared);
  receipt="两位旅人的食材已熬成暖湾鱼汤 ×1，全部放入爱心餐架。";
 }
 bag[id]=collectionCount(bag[id])+(op==="reclaim"?1:-1);if(!bag[id])delete bag[id];p.inventory=bag;
 const own=event(w,"economy",receipt);Object.assign(own,{eventType:"communitySoupReceipt",operation:op,itemId:id,quantity:1,placeId:"cafe",evidenceIds:[e.id]});
 p.communitySoupReceipt={operation:op,item:id,at:shared.minute,eventId:own.id,worldEventId:e.id};
 return receipt;
}
// A nearby, genuinely hungry and unoccupied resident can choose a short
// detour to a stocked shelf. A normal visit wins; no work, active journey,
// conversation, recovery, or appointment is displaced. A real planned pantry arrival may eat donated food before a paid café purchase.
const PANTRY_VISIT_GOAL="饥饿时主动前往爱心餐架",PANTRY_VISIT_MAX_ROUTE=15;
function pantryVisitPlans(w,plans,homeLunchId=null){
 const record=cafePantryRecord(w),day=Math.floor(w.minute/1440),hour=w.minute%1440/60;
 const stocked=!!record&&!record.mealEventId&&hour>=8&&hour<19;
 const traveling=w.npcs.find(n=>n.routeOrigin==="pantryVisit"&&n.destination==="cafe");
 if(!stocked&&!traveling)return {plans,id:null};
 const routine=new Map(rulesDecisions(w).map(d=>[d.id,d])),canEat=n=>!n.recovery&&residentHungry(n)&&n.lastTravelerMealDay!==day&&n.lastMeal?.at!==w.minute;
 const eligible=n=>canEat(n)&&n.energy>=35&&residentSatiety(n)<=SATIETY_HUNGRY&&!shoppingBlocked(w,n)&&n.id!==homeLunchId&&!professionFocus(w,n)&&w.shoppingTrip?.id!==n.id&&w.hobbyTrip?.id!==n.id;
 const planFor=id=>plans.find(d=>d.id===id),choicePlan=id=>({id,destination:"cafe",action:"socialize",goal:PANTRY_VISIT_GOAL,say:""});
 // Revalidate a short, still-in-progress shelf trip. If another resident ate
 // the food or the schedule changed, release only this self-chosen detour.
 if(traveling){
  const route=pathTo(traveling,PLACES.cafe);
  if(stocked&&eligible(traveling)&&freePlan(planFor(traveling.id))&&freePlan(routine.get(traveling.id))&&route&&route.length<=PANTRY_VISIT_MAX_ROUTE&&remainingBlock(w,traveling)>=Math.ceil(route.length/NPC_STEP_TILES))
   return {id:traveling.id,plans:plans.map(d=>d.id===traveling.id?choicePlan(d.id):d)};
  delete traveling.destination;delete traveling.arrivalAction;delete traveling.arrivalGoal;delete traveling.routeOrigin;
  const e=event(w,"meal",traveling.name+" 结束爱心餐架行程（餐食或空闲条件已变化，尚未取用）。");
  Object.assign(e,{eventType:"pantryVisitCancelled",npcId:traveling.id,placeId:"cafe"});remember(traveling,e);
  return {plans,id:null};
 }
 if(!stocked)return {plans,id:null};
 // Do not divert another resident if a normal eligible arrival is due.
 if(w.npcs.some(n=>{
  const d=planFor(n.id);if(!canEat(n))return false;
  const target=n.destination||d?.destination,action=n.destination?n.arrivalAction:d?.action;
  const route=target==="cafe"&&["socialize","wander","read"].includes(action)?pathTo(n,PLACES.cafe):null;
  return route!==null&&route.length<=PANTRY_VISIT_MAX_ROUTE;
 }))return {plans,id:null};
 const candidates=w.npcs.flatMap(n=>{
  const d=planFor(n.id);
  if(!eligible(n)||n.destination||n.action==="rest"||n.action==="work"||!freePlan(d)||!freePlan(routine.get(n.id))||d.destination==="cafe")return [];
  const route=pathTo(n,PLACES.cafe);
  return route&&route.length>0&&route.length<=PANTRY_VISIT_MAX_ROUTE&&remainingBlock(w,n)>=Math.ceil(route.length/NPC_STEP_TILES)?[{id:n.id,steps:route.length,satiety:residentSatiety(n)}]:[];
 }).sort((a,b)=>a.satiety-b.satiety||a.steps-b.steps||a.id.localeCompare(b.id));
 const choice=candidates[0];
 return choice?{id:choice.id,plans:plans.map(d=>d.id===choice.id?choicePlan(d.id):d)}:{plans,id:null};
}
// Actual consumption still requires the original real arrival and inventory.
function cafePantryTick(w){
 const r=cafePantryRecord(w);if(!r||r.mealEventId)return;
 const day=Math.floor(w.minute/1440),n=w.npcs.filter(n=>depotAt(n,"cafe")&&!n.recovery&&["socialize","wander","read"].includes(n.action)&&residentHungry(n)&&n.lastTravelerMealDay!==day&&n.lastMeal?.at!==w.minute)
  .sort((a,b)=>residentSatiety(a)-residentSatiety(b)||a.id.localeCompare(b.id))[0];if(!n)return;
 const ledger=npcLedgerDay(w),before=residentSatiety(n),id=r.itemId,name=ITEMS[id].name;n.satiety=Math.min(100,before+TRAVELER_MEALS[id]);n.lastTravelerMealDay=day;
 const arrival=w.events.findLast(e=>e.eventType==="arrival"&&e.npcId===n.id&&e.placeId==="cafe"&&e.journeyOrigin==="pantryVisit"&&e.at===w.minute&&e.id>r.eventId);
 const e=event(w,"meal",n.name+(arrival?" 因饥饿主动步行到云朵咖啡馆，":" 在云朵咖啡馆")+"从爱心餐架自主取用一份旅人捐赠的"+name+"，实际用餐，饱腹 +"+(n.satiety-before)+"（免费）。");
 Object.assign(e,{eventType:"travelerMeal",mealOrigin:"cafePantry",npcId:n.id,placeId:"cafe",itemId:id,satietyGained:n.satiety-before,mealDay:day,evidenceIds:[r.eventId,...(arrival?[arrival.id]:[])],...(arrival?{pantryVisitEventId:arrival.id,evidenceSnapshots:[eventSnapshot(arrival)]}:{})});
 n.lastMeal={source:"travelMeal",itemId:id,pantry:true,at:w.minute,eventId:e.id,gained:e.satietyGained};
 w.cafePantry={...r,mealAt:w.minute,mealEventId:e.id,npcId:n.id,...(arrival?{visitEventId:arrival.id}:{})};
 if(id===SOUP_STORY.item&&e.satietyGained>0){
  const proof={item:id,stockId:r.eventId,stockedAt:r.at,mealId:e.id,mealAt:e.at,recipient:n.id,gain:e.satietyGained};
  w.soupPantryProofs=[proof,...soupPantryProofs(w).filter(p=>p.stockId!==r.eventId)].slice(0,SOUP_PANTRY_PROOF_LIMIT);
 }
 recordNPCMarket(w,e);ledger.end=npcMarketTotals(w);ledger.cookedEnd=cafePantryCookedStock(w);remember(n,e);
}
function recordNPCMarket(w,e){
 const d=npcLedgerDay(w),s=d.stats;if(e.id<=d.lastEventId)return;
 if(e.eventType==="professionComplete"){
  s.wages+=e.npcWage||0;s.berriesHarvested+=e.npcBerriesProduced||0;s.breadBaked+=e.npcBreadProduced||0;
 }else if(e.eventType==="bakeryRetailSale"){
  s.breadRetailSold=(s.breadRetailSold||0)+e.quantity;s.bakeryRetailRevenue=(s.bakeryRetailRevenue||0)+e.price;
 }else if(e.eventType==="residentFruitMeal"){
  s.berriesEaten=(s.berriesEaten||0)+e.quantity;s.fruitSnackRevenue=(s.fruitSnackRevenue||0)+e.price;
 }else if(e.eventType==="orchardRetailSale"){
  s.berriesRetailSold=(s.berriesRetailSold||0)+e.quantity;s.orchardRetailRevenue=(s.orchardRetailRevenue||0)+e.price;
 }else if(e.eventType==="bakeryIngredientDonation"){
  s.berriesDonated=(s.berriesDonated||0)+e.quantity;
 }else if(e.eventType==="bakeryIngredientPurchase"){
  s.berriesProcured=(s.berriesProcured||0)+e.quantity;s.bakeryProcurementPaid=(s.bakeryProcurementPaid||0)+e.price;
 }else if(e.eventType==="marketMealStocked"){
  s.breadDonated=(s.breadDonated||0)+1;s.marketMealStockedCount=(s.marketMealStockedCount||0)+1;
 }else if(["marketMealLoaded","marketMealArrived","marketMealReturned"].includes(e.eventType)){
  const k=e.eventType+"Count";s[k]=(s[k]||0)+1;
 }else if(e.eventType==="travelerMeal"&&e.mealOrigin==="marketMeal"){
  s.breadEaten++;s.marketMealEatenCount=(s.marketMealEatenCount||0)+1;
 }else if(e.eventType==="cafePantryStocked"){
  if(e.itemId==="honeyBread")s.breadDonated=(s.breadDonated||0)+e.quantity;else s.pantryCookedDonated=(s.pantryCookedDonated||0)+e.quantity;
 }else if(e.eventType==="travelerMeal"&&e.mealOrigin==="paidTraveler"){
  s.travelerMealPurchases=(s.travelerMealPurchases||0)+1;s.travelerMealPaid=(s.travelerMealPaid||0)+e.price;
 }else if(e.eventType==="travelerMeal"&&e.mealOrigin==="cafePantry"){
  if(e.itemId==="honeyBread")s.breadEaten++;else s.pantryCookedEaten=(s.pantryCookedEaten||0)+1;s.pantryMealCount=(s.pantryMealCount||0)+1;
 }else if(e.eventType==="npcSupply"){
  s.berriesDelivered+=e.quantity;s.supplyPaid+=e.price;s.supplyCount++;
 }else if(e.eventType==="npcBatch"){
  s.berriesUsed+=e.inputQty;s.breadBaked+=e.outputQty;s.batchCount++;
 }else if(["marketBreadLoaded","marketBreadArrived","marketBreadReturned"].includes(e.eventType)){
  // Internal stock transfers are already in the total, not revenue.
 }else if(e.eventType==="npcTrade"){
  s.breadRevenue+=e.price;s.breadEaten++;s.saleCount++;if(e.placeId==="cafe")s.cafeSaleCount=(s.cafeSaleCount||0)+1;
 }else if(["cafeDispatch","cafeDelivery","cafeReturn"].includes(e.eventType)){
  const k=e.eventType==="cafeDispatch"?"cafeDispatchCount":e.eventType==="cafeDelivery"?"cafeDeliveryCount":"cafeReturnCount";s[k]=(s[k]||0)+1;
 }else if(e.eventType==="bakerySelfMeal"||e.eventType==="neighborMeal"){
  s.breadEaten++;const key=e.eventType==="bakerySelfMeal"?"selfMealCount":"communityMealCount";s[key]=(s[key]||0)+1;
 }else return;
 d.lastEventId=e.id;d.records.push({id:e.id,at:e.at,type:e.eventType,text:sText(e.text,180)});d.records=d.records.slice(-NPC_LEDGER_RECEIPTS);
}
// The profession milestone is the only source of an NPC wage or bakery
// production. No retroactive wages for pre-existing completed days.
function professionIncome(w,n,e){
 const account=residentMarketView(n);
 if(account.lastWageDay===e.professionDay)return;
 const wage=Math.min(NPC_WAGE,NPC_WALLET_MAX-account.coins);
 const produced=n.id==="mi"?Math.min(NPC_BREAD_BATCH,NPC_BREAD_CAP-account.bread):0,berries=n.id==="qing"?Math.min(NPC_BERRY_HARVEST,NPC_BERRY_CAP-account.berries):0;
 n.residentMarket={...account,coins:account.coins+wage,bread:account.bread+produced,berries:account.berries+berries,lastWageDay:e.professionDay,lastWage:wage};
 Object.assign(e,{npcWage:wage,npcBreadProduced:produced,npcBerriesProduced:berries});
 if(wage)e.text+=" 获得职业补贴 "+wage+" 星币。";
 if(produced)e.text+=" 居民专用面包库存 +"+produced+"。";
 if(berries)e.text+=" 居民专用星莓收获 +"+berries+"。";
 recordNPCMarket(w,e);
}
// The orchard worker physically delivers a finite berry order to the bakery's
// standing procurement counter. Both NPC accounts are changed atomically.
function bakerySurplusOpenAction(w,data,shared=w){
 if(data.operation!=="open"||bakerySurplusOpen(shared))throw Error("富余原料订单已开放或操作无效。");
 if(!w.player||!landmarkNear(w.player,"bakery"))throw Error("请实际走到蜜糖面包坊3个合法通行格内。");
 shared.bakerySurplusOpenedAt=shared.minute;return "已开放富余原料订单。青禾实际送达且库存富余时，蜜芽可购买额外两份原料并亲自烘焙，不消耗旅人的星币。";
}
function residentSupplyTick(w){
 const qing=w.npcs.find(n=>n.id==="qing"),mi=w.npcs.find(n=>n.id==="mi"),p=PLACES.bakery,day=Math.floor(w.minute/1440);
 if(!qing||!mi||qing.destination||qing.location!=="bakery"||qing.x!==p.x||qing.y!==p.y||qing.recovery||qing.action==="rest")return;
 const seller=residentMarketView(qing),buyer=residentMarketView(mi);
 if(seller.lastSupplyDay===day||seller.berries<NPC_SUPPLY_QTY||buyer.coins<NPC_SUPPLY_PRICE||seller.coins>NPC_WALLET_MAX-NPC_SUPPLY_PRICE||buyer.berries>NPC_BERRY_CAP-NPC_SUPPLY_QTY)return;
 const extra=bakerySurplusOpen(w)&&w.minute>w.bakerySurplusOpenedAt&&seller.berries>=8&&buyer.lastBatchDay!==day&&buyer.berries===0&&buyer.bread<=3&&buyer.coins>=2*NPC_SUPPLY_PRICE&&seller.coins<=NPC_WALLET_MAX-2*NPC_SUPPLY_PRICE;
 const qty=extra?2*NPC_SUPPLY_QTY:NPC_SUPPLY_QTY,price=extra?2*NPC_SUPPLY_PRICE:NPC_SUPPLY_PRICE;
 const e=event(w,"npcMarket","青禾在面包坊供货柜台交付居民专用星莓 ×"+qty+"，蜜芽支付 "+price+" 星币。"+(extra?" 低库存时额外收购两份富余星莓（保留果园库存）。":""));
 Object.assign(e,{eventType:"npcSupply",buyerId:"mi",sellerId:"qing",placeId:"bakery",itemId:"starberry",quantity:qty,price,...(extra?{surplusOrder:true}: {})});
 qing.residentMarket={...seller,coins:seller.coins+price,berries:seller.berries-qty,lastSupplyDay:day,lastSupplyEventId:e.id};
 mi.residentMarket={...buyer,coins:buyer.coins-price,berries:buyer.berries+qty,lastSupplyEventId:e.id};
 if(extra)w.bakerySurplusRecord={day,at:e.at,supplyId:e.id,quantity:qty,price};
 recordNPCMarket(w,e);remember(qing,e);remember(mi,e,"面包坊供货柜台收到青禾的居民专用星莓 ×"+qty+"，支付 "+price+" 星币。");
}
// A separate supplementary baking batch requires a full work interval,
// already-owned berries and room for every loaf; it never pays another wage.
function residentSupplementBake(w,n,wasAt,previousMinute){
 if(n.id!=="mi"||!wasAt||!professionAt(n,professionSpec(n))||Math.floor(previousMinute/1440)!==Math.floor(w.minute/1440))return;
 const m=residentMarketView(n),day=Math.floor(w.minute/1440);
 const r=bakerySurplusRecord(w),ordinary=m.lastBatchDay===day&&r?.day===day&&!r.batchId?w.events.find(e=>e.id===m.lastBatchEventId&&e.eventType==="npcBatch"&&e.npcId==="mi"&&!e.surplusBatch&&e.id>r.supplyId&&e.at<=previousMinute&&Math.floor(e.at/1440)===day):null;
 const extra=!!ordinary&&w.minute-previousMinute===30&&!n.recovery&&!w.conversation?.participants.some(p=>p.id===n.id);
 if(m.lastBatchDay===day&&!extra||m.berries<NPC_SUPPLY_QTY||m.bread>NPC_BREAD_CAP-NPC_SUPPLY_BREAD)return;
 const e=event(w,"npcMarket","蜜芽在面包坊完成加料烘焙，消耗居民专用星莓 ×"+NPC_SUPPLY_QTY+"，补充蜜果面包 ×"+NPC_SUPPLY_BREAD+"。");
 const donation=bakeryDonationRecord(w),pending=!extra&&donation&&!donation.batchEventId;
 Object.assign(e,{eventType:"npcBatch",npcId:n.id,placeId:"bakery",inputId:"starberry",inputQty:NPC_SUPPLY_QTY,outputId:"honeyBread",outputQty:NPC_SUPPLY_BREAD,...(pending?{evidenceIds:[donation.eventId],donationEventId:donation.eventId}:{})});
 if(extra){Object.assign(e,{surplusBatch:true,evidenceIds:[r.supplyId,ordinary.id]});e.text+=" 富余原料单的第二次实际工作烘焙，不额外发放工资。";w.bakerySurplusRecord={...r,batchId:e.id,batchAt:e.at,ordinaryBatchId:ordinary.id};}
 if(pending){w.bakeryDonation={...donation,usedAt:w.minute,batchEventId:e.id};e.text+=donation.mode==="purchase"?" 使用了向旅人收购的星莓原料。":" 使用了旅人捐赠的星莓原料。";}
 n.residentMarket={...m,berries:m.berries-NPC_SUPPLY_QTY,bread:m.bread+NPC_SUPPLY_BREAD,lastBatchDay:day,lastBatchEventId:e.id};recordNPCMarket(w,e);remember(n,e);
}
const SHOPPING_GOAL="购买面包补充体力",SHOPPING_MAX_ROUTE=15,SHOPPING_MAX_TURNS=4;
function shoppingBlocked(w,n){
 return n.recovery||w.conversation?.participants.some(p=>p.id===n.id)||w.friendMeeting?.ids.includes(n.id)||w.socialInvitation?.ids.includes(n.id)||
  w.lifePlan?.agendas?.some(a=>a.id===n.id&&!["done","cancelled"].includes(a.stage));
}
function shoppingStock(w){
 const mi=w.npcs.find(n=>n.id==="mi");if(!mi)return false;const m=residentMarketView(mi);
 return m.bread>0&&m.coins<=NPC_WALLET_MAX-NPC_BREAD_PRICE;
}
function shoppingEligible(w,n,plan,traveling=false){
 const day=Math.floor(w.minute/1440),hour=w.minute%1440/60,account=residentMarketView(n);
 if(!shoppingStock(w)||!n||n.id==="mi"||n.energy<(traveling?25:35)||n.energy>75&&!residentHungry(n)||account.coins<NPC_BREAD_PRICE||account.lastPurchaseDay===day||shoppingBlocked(w,n)||hour<8||hour>=20||!freePlan(plan))return null;
 if(!traveling&&(n.destination||n.lastShoppingAttemptDay===day||plan.destination==="bakery"))return null;
 const routine=rulesDecisions(w).find(d=>d.id===n.id);
 if(!freePlan(routine))return null;
 const route=pathTo(n,PLACES.bakery);
 if(!route||route.length>SHOPPING_MAX_ROUTE||(!traveling&&!route.length)||remainingBlock(w,n)<Math.ceil(route.length/NPC_STEP_TILES)+1)return null;
 return {id:n.id,steps:route.length,energy:n.energy};
}
function shoppingHungerPriority(a,b){
 const hungryA=residentHungry(a),hungryB=residentHungry(b);
 return Number(hungryB)-Number(hungryA)||(hungryA&&hungryB?residentSatiety(a)-residentSatiety(b):0);
}
function shoppingCandidates(w,plans){
 if(w.shoppingTrip)return [];
 return w.npcs.map(n=>shoppingEligible(w,n,plans.find(d=>d.id===n.id))).filter(Boolean).sort((a,b)=>shoppingHungerPriority(w.npcs.find(n=>n.id===a.id),w.npcs.find(n=>n.id===b.id))||aspirationPriority(w,w.npcs.find(n=>n.id===b.id),"wellness")-aspirationPriority(w,w.npcs.find(n=>n.id===a.id),"wellness")||a.energy-b.energy||a.steps-b.steps||a.id.localeCompare(b.id));
}
function shoppingPlans(w,plans,requestedId=null,allowRule=true){
 let trip=w.shoppingTrip;
 if(trip){
  const n=w.npcs.find(n=>n.id===trip.id),plan=plans.find(d=>d.id===trip.id);
  if(!n||trip.day!==Math.floor(w.minute/1440)||w.turn>=trip.expiresTurn||!shoppingEligible(w,n,plan,true)){
   if(n){
    if(n.destination==="bakery"&&n.arrivalGoal===SHOPPING_GOAL){delete n.destination;delete n.arrivalAction;delete n.arrivalGoal;delete n.routeOrigin}
    const e=event(w,"npcMarket",n.name+" 取消采购行程，未发生这笔计划交易。");Object.assign(e,{eventType:"shoppingCancelled",npcId:n.id,evidenceIds:[trip.eventId]});remember(n,e);
   }
   delete w.shoppingTrip;trip=null;
  }
 }
 if(!trip){
  const candidates=shoppingCandidates(w,plans),choice=requestedId?candidates.find(c=>c.id===requestedId):allowRule?candidates[0]:candidates.find(c=>residentHungry(w.npcs.find(n=>n.id===c.id)));
  if(!choice)return plans;
  const n=w.npcs.find(n=>n.id===choice.id);
  const hungry=residentHungry(n),e=event(w,"npcMarket",n.name+" 打算前往面包房采购一份面包"+(hungry?"缓解饥饿":"补充体力")+"（尚未成交）。");Object.assign(e,{eventType:"shoppingIntent",npcId:n.id,placeId:"bakery",origin:requestedId?"ai":"rule",shoppingReason:hungry?"hunger":"energy",satietyAtPlan:residentSatiety(n)});remember(n,e);
  n.lastShoppingAttemptDay=Math.floor(w.minute/1440);
  trip=w.shoppingTrip={id:n.id,day:n.lastShoppingAttemptDay,origin:requestedId?"ai":"rule",reason:hungry?"hunger":"energy",eventId:e.id,expiresTurn:w.turn+SHOPPING_MAX_TURNS};
 }
 return plans.map(d=>d.id===trip.id?{id:d.id,destination:"bakery",action:"socialize",goal:SHOPPING_GOAL,say:""}:d);
}
// One local, fully backed sale per engine tick. The NPC buyer consumes the
// bread immediately; currency transfers to the seller without creation.
// True food relief, never a new item or income. After normal paid purchases,
// the baker may eat one surplus loaf herself or offer one emergency meal to a
// hungry, cash-poor, non-hostile resident physically at the staffed counter.
function bakeryCommunityMeal(w,seller,shop,atBakery){
 const day=Math.floor(w.minute/1440);
 if(!atBakery(seller)||seller.recovery||seller.action==="rest"||seller.energy<25)return;
 const before=residentSatiety(seller);
 if(before<=SATIETY_HUNGRY&&seller.lastBakerySelfMealDay!==day&&shop.bread>NPC_SELF_RESERVE){
  seller.satiety=Math.min(100,before+SATIETY_BREAD_MEAL);seller.lastBakerySelfMealDay=day;
  seller.residentMarket={...shop,bread:shop.bread-1};
  const e=event(w,"meal",seller.name+" 在面包房食用自己烘焙的蜜果面包 ×1，饱腹 +"+(seller.satiety-before)+"（未产生交易收入）。");
  Object.assign(e,{eventType:"bakerySelfMeal",npcId:seller.id,placeId:"bakery",itemId:"honeyBread",satietyGained:seller.satiety-before,mealDay:day});
  seller.lastMeal={source:"bakerySelf",at:w.minute,eventId:e.id,gained:e.satietyGained};recordNPCMarket(w,e);remember(seller,e);return;
 }
 if(before<25||seller.lastCommunityMealDay===day||shop.bread<=NPC_COMMUNITY_RESERVE)return;
 const recipient=w.npcs.filter(n=>n!==seller&&atBakery(n)&&n.action!=="rest"&&!n.recovery&&residentSatiety(n)<=25&&residentMarketView(n).coins<NPC_BREAD_PRICE&&n.lastCommunityMealDay!==day&&(seller.relationships[n.id]||0)>=0&&(n.relationships[seller.id]||0)>=0)
  .sort((a,b)=>residentSatiety(a)-residentSatiety(b)||a.id.localeCompare(b.id))[0];
 if(!recipient)return;
 const hungry=residentSatiety(recipient);recipient.satiety=Math.min(100,hungry+SATIETY_BREAD_MEAL);
 seller.lastCommunityMealDay=day;recipient.lastCommunityMealDay=day;
 seller.residentMarket={...shop,bread:shop.bread-1};
 changeRelationship(seller,recipient.id,2);changeRelationship(recipient,seller.id,2);
 const e=event(w,"meal",seller.name+" 在面包房分享一份公益蜜果面包给"+recipient.name+"，对方实际用餐，饱腹 +"+(recipient.satiety-hungry)+"；双方好感 +2（上限100）。");
 Object.assign(e,{eventType:"neighborMeal",npcId:recipient.id,donorId:seller.id,placeId:"bakery",itemId:"honeyBread",satietyGained:recipient.satiety-hungry,mealDay:day});
 recipient.lastMeal={source:"neighborBread",at:w.minute,eventId:e.id,gained:e.satietyGained};recordNPCMarket(w,e);remember(recipient,e);remember(seller,e);
}

function depotAt(n,id){
 const p=PLACES[id];return !!n&&!n.destination&&n.location===id&&n.x===p.x&&n.y===p.y;
}
// A real donation travels on the existing 19:00 postal route. It never
// competes with the resident bakery's own food, or changes NPC work plans.
function marketMealTick(w){
 let r=marketMealRecord(w);if(!r||r.phase==="eaten")return;
 const post=w.npcs.find(n=>n.id==="post"),day=Math.floor(w.minute/1440);if(!post)return;
 if(r.phase==="shelf"){
  if(w.lastMarketMealDispatchDay===day||w.minute%1440!==1140||w.minute<=r.stockedAt||!depotAt(post,"bakery")||post.recovery||post.energy<35)return;
  const routine=rulesDecisions(w).find(d=>d.id==="post"),path=pathTo(post,PLACES.market);
  if(routine?.destination!=="market"||!freePlan(routine)||!path?.length||path.length>15||remainingBlock(w,post)<Math.ceil(path.length/NPC_STEP_TILES)+1)return;
  const e=event(w,"npcMarket","小邮在面包坊实际领取了旅人捐赠的蜜果面包 ×1，随原有邮路前往晨曦集市（尚未抵达）。");Object.assign(e,{eventType:"marketMealLoaded",npcId:"post",placeId:"bakery",itemId:"honeyBread",quantity:1,evidenceIds:[r.stockId]});
  w.marketMealParcel={...r,phase:"transit",loadId:e.id,loadedAt:e.at,departed:false};w.lastMarketMealDispatchDay=day;recordNPCMarket(w,e);remember(post,e);return;
 }
 if(!depotAt(post,"bakery")&&!r.departed)w.marketMealParcel=r={...r,departed:true};
 if(depotAt(post,"bakery")&&(r.departed||day>Math.floor(r.loadedAt/1440))){
  const e=event(w,"npcMarket","小邮实际返回面包坊，将尚未被取用的爱心面包归回原餐架，下次邮路继续运送。");Object.assign(e,{eventType:"marketMealReturned",npcId:"post",placeId:"bakery",itemId:"honeyBread",quantity:1,evidenceIds:[r.stockId,r.loadId,...(r.arrivalId?[r.arrivalId]:[])]});
  w.marketMealParcel={phase:"shelf",stockId:r.stockId,stockedAt:r.stockedAt,stockDay:r.stockDay};recordNPCMarket(w,e);remember(post,e);return;
 }
 if(!depotAt(post,"market")||post.recovery||post.action==="rest")return;
 if(!r.arrivalId){
  const e=event(w,"npcMarket","小邮实际抵达晨曦集市，携带一份爱心蜜果面包（尚未有人取用）。");Object.assign(e,{eventType:"marketMealArrived",npcId:"post",placeId:"market",itemId:"honeyBread",quantity:1,evidenceIds:[r.stockId,r.loadId]});w.marketMealParcel=r={...r,departed:true,arrivalId:e.id,arrivedAt:e.at};recordNPCMarket(w,e);remember(post,e);
 }
 const buyer=w.npcs.filter(n=>n!==post&&depotAt(n,"market")&&!n.recovery&&["socialize","wander","read"].includes(n.action)&&residentHungry(n)&&n.lastTravelerMealDay!==day&&n.lastMeal?.at!==w.minute).sort((a,b)=>residentSatiety(a)-residentSatiety(b)||a.id.localeCompare(b.id))[0];if(!buyer)return;
 const before=residentSatiety(buyer);buyer.satiety=bound(before+TRAVELER_MEALS.honeyBread,0,100);buyer.lastTravelerMealDay=day;
 const e=event(w,"meal",buyer.name+" 在晨曦集市从小邮手中自主领取并实际吃下旅人捐赠的蜜果面包 ×1，饱腹 +"+(buyer.satiety-before)+"（免费）。");Object.assign(e,{eventType:"travelerMeal",mealOrigin:"marketMeal",npcId:buyer.id,carrierId:"post",placeId:"market",itemId:"honeyBread",quantity:1,satietyGained:buyer.satiety-before,mealDay:day,evidenceIds:[r.stockId,r.loadId,r.arrivalId]});
 buyer.lastMeal={source:"travelMeal",itemId:"honeyBread",marketDelivery:true,at:w.minute,eventId:e.id,gained:e.satietyGained};w.marketMealParcel={...r,phase:"eaten",mealId:e.id,mealAt:e.at,recipientId:buyer.id,gain:e.satietyGained};recordNPCMarket(w,e);remember(buyer,e);remember(post,e);
}
function marketBreadOpenAction(w,data,shared=w){
 if(data.operation!=="open"||marketBreadOpen(shared))throw Error("夕市居民面包代售已开放或操作无效。");
 if(!landmarkNear(w.player,"bakery"))throw Error("请实际走到蜜糖面包坊3个合法通行格内。");
 shared.marketBreadOpenedAt=shared.minute;return "已开放夕市居民面包代售，等待居民实际库存与邮路。";
}
function marketBreadTick(w){
 if(!marketBreadOpen(w))return;
 const post=w.npcs.find(n=>n.id==="post"),seller=w.npcs.find(n=>n.id==="mi"),day=Math.floor(w.minute/1440);
 if(!post||!seller)return;
 let r=marketBreadRecord(w),shop=residentMarketView(seller);
 if(w.marketBreadParcel&&!r)return; // Never recreate a lost or invalid escrow.
 if(r?.phase==="transit"){
  if(!depotAt(post,"bakery")&&!r.departed)w.marketBreadParcel=r={...r,departed:true};
  if(depotAt(post,"bakery")&&(r.departed||day>r.day)){
   if(shop.bread>=NPC_BREAD_CAP)return;
   npcLedgerDay(w);seller.residentMarket={...shop,bread:shop.bread+1};
   const e=event(w,"npcMarket","小邮实际返回面包坊，归回未售出的居民蜜果面包 ×1。");
   Object.assign(e,{eventType:"marketBreadReturned",marketBread:true,npcId:"post",placeId:"bakery",itemId:"honeyBread",quantity:1,evidenceIds:[r.loadId,...(r.arrivalId?[r.arrivalId]:[])]});
   w.marketBreadParcel={...r,phase:"returned",finishId:e.id,finishedAt:e.at};recordNPCMarket(w,e);remember(post,e);if(depotAt(seller,"bakery"))remember(seller,e);return;
  }
  if(!depotAt(post,"market")||post.recovery||post.action==="rest")return;
  if(!r.arrivalId){
   const e=event(w,"npcMarket","小邮带着面包坊的一份居民代售面包，实际抵达晨曦集市。");
   Object.assign(e,{eventType:"marketBreadArrived",marketBread:true,npcId:"post",placeId:"market",itemId:"honeyBread",quantity:1,evidenceIds:[r.loadId]});
   w.marketBreadParcel=r={...r,departed:true,arrivalId:e.id,arrivedAt:e.at};recordNPCMarket(w,e);remember(post,e);
  }
  const carrier=residentMarketView(post);
  if(shop.coins>NPC_WALLET_MAX-2||carrier.coins>=NPC_WALLET_MAX)return;
  const buyer=w.npcs.filter(n=>n!==post&&n!==seller&&depotAt(n,"market")&&!n.recovery&&["socialize","wander","read"].includes(n.action)&&residentHungry(n)&&residentMarketView(n).coins>=3&&residentMarketView(n).lastPurchaseDay!==day&&n.lastMeal?.at!==w.minute).sort((a,b)=>residentSatiety(a)-residentSatiety(b)||a.id.localeCompare(b.id))[0];if(!buyer)return;
  npcLedgerDay(w);const purse=residentMarketView(buyer),before=residentSatiety(buyer);buyer.satiety=bound(before+SATIETY_BREAD_MEAL,0,100);
  const e=event(w,"npcMarket",buyer.name+" 在晨曦集市购买并食用小邮顺路代售的一份蜜果面包，实际支付3星币（蜜芽2、小邮1），饱腹 +"+(buyer.satiety-before)+"。");
  Object.assign(e,{eventType:"npcTrade",marketBread:true,buyerId:buyer.id,sellerId:"mi",carrierId:"post",fee:1,placeId:"market",itemId:"honeyBread",quantity:1,price:3,satietyGained:buyer.satiety-before,evidenceIds:[r.loadId,r.arrivalId]});
  buyer.residentMarket={...purse,coins:purse.coins-3,lastPurchaseDay:day,lastTradeEventId:e.id};seller.residentMarket={...shop,coins:shop.coins+2};post.residentMarket={...carrier,coins:carrier.coins+1};
  buyer.lastMeal={source:"marketBread",at:w.minute,eventId:e.id,gained:e.satietyGained};w.marketBreadParcel={...r,phase:"sold",finishId:e.id,finishedAt:e.at,buyerId:buyer.id,gain:e.satietyGained};
  recordNPCMarket(w,e);remember(buyer,e);remember(post,e);return;
 }
 const charity=marketMealRecord(w);
 if(r?.day===day||w.minute<=w.marketBreadOpenedAt||w.minute%1440!==1140||shop.bread<=NPC_EVENING_BREAD_RESERVE||["shelf","transit"].includes(charity?.phase)||!depotAt(post,"bakery")||post.recovery||post.energy<35)return;
 const routine=rulesDecisions(w).find(d=>d.id==="post"),path=pathTo(post,PLACES.market);
 if(routine?.destination!=="market"||!freePlan(routine)||!path?.length||path.length>15||remainingBlock(w,post)<Math.ceil(path.length/NPC_STEP_TILES)+1)return;
 npcLedgerDay(w);seller.residentMarket={...shop,bread:shop.bread-1};
 const e=event(w,"npcMarket","小邮在面包坊实际装载居民库存的一份余量蜜果面包，随晚间邮路代售（尚未抵达）。");
 Object.assign(e,{eventType:"marketBreadLoaded",npcId:"post",placeId:"bakery",itemId:"honeyBread",quantity:1});
 w.marketBreadParcel={phase:"transit",day,loadId:e.id,loadedAt:e.at,departed:false};recordNPCMarket(w,e);remember(post,e);
}
// One bakery-owned loaf follows Lan's existing noon route; never changes a
// resident's plans. It remains in transit until an actual depot arrival.
function cafeSupplyTick(w){
 const carrier=w.npcs.find(n=>n.id==="lan"),seller=w.npcs.find(n=>n.id==="mi"),day=Math.floor(w.minute/1440);
 if(!carrier||!seller)return;
 // Backfill only retained exact evidence on older saves; no fictional history.
 if(!Array.isArray(w.cafeChronicle)){const records=cafeChronicleHistory(w);if(records.length)w.cafeChronicle=records;}
 let parcel=cafeStockView(w).parcel;
 if(parcel?.phase==="transit"){
  if(!depotAt(carrier,"bakery"))parcel.departed=true;
  if(depotAt(carrier,"cafe")){
   const e=event(w,"npcMarket",carrier.name+" 实际抵达云朵咖啡馆，卸下代运蜜果面包 ×1。");
   Object.assign(e,{eventType:"cafeDelivery",npcId:carrier.id,placeId:"cafe",itemId:"honeyBread",evidenceIds:[parcel.loadEventId]});
   w.cafeParcel={...parcel,phase:"cafe",arrivedAt:w.minute,arrivalEventId:e.id};w.cafeChronicle=cafeChronicleHistory(w);recordNPCMarket(w,e);remember(carrier,e);remember(seller,e);
  }else if(depotAt(carrier,"bakery")&&(parcel.departed||day>parcel.day)&&residentMarketView(seller).bread<NPC_BREAD_CAP){
   const shop=residentMarketView(seller);seller.residentMarket={...shop,bread:shop.bread+1};
   const e=event(w,"npcMarket",carrier.name+" 实际返回蜜糖面包坊，将未送达的蜜果面包 ×1 归回库存。");
   Object.assign(e,{eventType:"cafeReturn",npcId:carrier.id,placeId:"bakery",itemId:"honeyBread",evidenceIds:[parcel.loadEventId]});
   delete w.cafeParcel;recordNPCMarket(w,e);remember(carrier,e);
  }
 }
 parcel=cafeStockView(w).parcel;
 if(parcel?.phase==="cafe"){
  const shop=residentMarketView(seller);
  const buyer=shop.coins>NPC_WALLET_MAX-NPC_BREAD_PRICE?null:w.npcs.filter(n=>n!==seller&&depotAt(n,"cafe")&&!n.recovery&&n.action!=="rest"&&n.energy>=25&&residentHungry(n)&&residentMarketView(n).coins>=NPC_BREAD_PRICE&&residentMarketView(n).lastPurchaseDay!==day)
   .sort((a,b)=>residentSatiety(a)-residentSatiety(b)||a.id.localeCompare(b.id))[0];
  if(buyer){
   const purse=residentMarketView(buyer),energy=buyer.energy,before=residentSatiety(buyer);
   buyer.energy=bound(energy+NPC_BREAD_ENERGY,0,100);buyer.satiety=bound(before+SATIETY_BREAD_MEAL,0,100);
   const e=event(w,"npcMarket",buyer.name+" 在云朵咖啡馆购买并食用蜜果面包 ×1（蓝团顺路送达），向蜜芽支付 "+NPC_BREAD_PRICE+" 星币，饱腹 +"+(buyer.satiety-before)+"。");
   Object.assign(e,{eventType:"npcTrade",buyerId:buyer.id,sellerId:seller.id,placeId:"cafe",itemId:"honeyBread",price:NPC_BREAD_PRICE,energyGained:buyer.energy-energy,satietyGained:buyer.satiety-before,evidenceIds:[parcel.loadEventId,parcel.arrivalEventId]});
   buyer.lastMeal={source:"cafeBread",at:w.minute,eventId:e.id,gained:e.satietyGained};
   buyer.residentMarket={...purse,coins:purse.coins-NPC_BREAD_PRICE,lastPurchaseDay:day,lastTradeEventId:e.id};seller.residentMarket={...shop,coins:shop.coins+NPC_BREAD_PRICE,lastTradeEventId:e.id};
   w.cafeChronicle=cafeChronicleHistory(w);delete w.cafeParcel;recordNPCMarket(w,e);remember(buyer,e);remember(seller,e);
  }
 }
 // Noon is the normal bakery-to-cafe shift, not an invented trip.
 if(cafeStockView(w).parcel||w.lastCafeDispatchDay===day||w.minute%1440!==720||!depotAt(carrier,"bakery")||carrier.recovery||carrier.energy<35)return;
 const shop=residentMarketView(seller),routine=rulesDecisions(w).find(d=>d.id===carrier.id),path=pathTo(carrier,PLACES.cafe);
 if(shop.bread<=NPC_CAFE_RESERVE||routine?.destination!=="cafe"||!freePlan(routine)||!path?.length||path.length>20||remainingBlock(w,carrier)<Math.ceil(path.length/NPC_STEP_TILES)+1)return;
 seller.residentMarket={...shop,bread:shop.bread-1};
 const e=event(w,"npcMarket",carrier.name+" 在蜜糖面包坊领取一份代售蜜果面包，计划随原有日程带往咖啡馆（尚未抵达）。");
 Object.assign(e,{eventType:"cafeDispatch",npcId:carrier.id,placeId:"bakery",itemId:"honeyBread"});
 w.cafeParcel={day,loadedAt:w.minute,loadEventId:e.id,phase:"transit",departed:false};w.lastCafeDispatchDay=day;recordNPCMarket(w,e);remember(carrier,e);remember(seller,e);
}
function residentFruitOpenAction(w,data,shared=w){
 if(!["open","visit"].includes(data.operation))throw Error("未知居民星莓简食操作。");
 if(!landmarkNear(w.player,"orchard"))throw Error("请实际走到晨露果园3个合法通行格内。");
 if(data.operation==="visit"){
  if(!residentFruitOpen(shared)||residentFruitVisitOpen(shared))throw Error("请先开放果园简食摊；自主觅食路线只需开放一次。");
  shared.fruitVisitOpenedAt=shared.minute;return "已开放果园自主觅食路线。居民会在确有需要、库存和空闲时真正走来购买。";
 }
 if(residentFruitOpen(shared))throw Error("居民星莓简食已经开放或操作无效。");
 shared.residentFruitOpenedAt=shared.minute;return "已开放居民星莓简食。饥饿居民自然抵达果园时可用自己的星币购买一份富余星莓。";
}
function residentFruitSeller(w,planning=false){
 if(!residentFruitOpen(w)||!planning&&w.minute<=w.residentFruitOpenedAt||w.minute%1440<480||w.minute%1440>=1080)return null;
 const day=Math.floor(w.minute/1440);
 if(residentFruitHistory(w).some(r=>r.day===day))return null;
 const q=w.npcs.find(n=>n.id==="qing"),p=PLACES.orchard,at=n=>n&&!n.destination&&n.location==="orchard"&&n.x===p.x&&n.y===p.y&&!n.recovery;
 if(!at(q)||q.action!=="work"||q.energy<25||w.conversation?.participants.some(n=>n.id==="qing"))return null;
 const work=professionView(w,q),m=residentMarketView(q);
 if(!work.complete||m.lastWageDay!==day||!Number.isSafeInteger(work.eventId)||work.eventId<=0||work.eventId>=1000000000||m.berries<=NPC_SUPPLY_QTY||m.coins>NPC_WALLET_MAX-NPC_FRUIT_PRICE-NPC_SUPPLY_PRICE)return null;
 const proof=w.events?.find(e=>e.id===work.eventId&&e.eventType==="professionComplete"&&e.npcId==="qing"&&e.placeId==="orchard"&&e.professionDay===day);
 return proof?{q,p,work,m,proof,day,at}:null;
}
const FRUIT_VISIT_GOAL="饥饿时主动前往果园购买星莓";
function cancelFruitVisit(w){
 const trip=w.fruitVisitTrip;if(!trip)return;
 const n=w.npcs.find(n=>n.id===trip.id);
 if(n?.destination==="orchard"&&n.routeOrigin==="fruitVisit"){delete n.destination;delete n.arrivalAction;delete n.arrivalGoal;delete n.routeOrigin;}
 delete w.fruitVisitTrip;
 if(n){const e=event(w,"npcMarket",n.name+" 结束果园觅食行程，未发生本次计划交易。");Object.assign(e,{eventType:"residentFruitVisitCancelled",npcId:n.id,placeId:"orchard",evidenceIds:[trip.eventId]});remember(n,e)}
}
function residentFruitVisitPlans(w,plans,excluded=[]){
 const trip=w.fruitVisitTrip,empty={plans,id:null};
 if(!residentFruitVisitOpen(w)){if(trip)cancelFruitVisit(w);return empty}
 const seller=residentFruitSeller(w,true),day=Math.floor(w.minute/1440);
 if(!seller){if(trip)cancelFruitVisit(w);return empty}
 const q=seller.q,p=seller.p,d=plans.find(d=>d.id==="qing");
 if(d?.destination!=="orchard"||d.action!=="work"){if(trip)cancelFruitVisit(w);return empty}
 const rules=new Map(rulesDecisions(w).map(d=>[d.id,d])),planFor=n=>plans.find(d=>d.id===n.id);
 const able=n=>n&&n.id!=="qing"&&!excluded.includes(n.id)&&!n.recovery&&n.energy>=30&&residentSatiety(n)<=SATIETY_HUNGRY&&n.lastMeal?.at!==w.minute&&!shoppingBlocked(w,n)&&w.shoppingTrip?.id!==n.id&&w.hobbyTrip?.id!==n.id&&w.residentBenchSession?.npcId!==n.id&&!w.residentLampGame?.ids?.includes(n.id)&&!(n.id==="lan"&&cafeStockView(w).transit)&&residentMarketView(n).coins>=NPC_FRUIT_PRICE&&residentMarketView(n).lastPurchaseDay!==day;
 const pathFor=(n,continuing)=>{
  if(!able(n)||!freePlan(planFor(n))||!freePlan(rules.get(n.id)))return null;
  if(!continuing&&(n.destination||!freePlan(n)||residentSatiety(n)>25||n.energy<35))return null;
  const path=pathTo(n,p),ticks=path&&Math.ceil(path.length/NPC_STEP_TILES);
  if(!path?.length||path.length>12||remainingBlock(w,n)<ticks+1||w.minute%1440+ticks*30>=1080)return null;
  // The seller must have enough actual scheduled work time left to be present
  // at arrival; an accepted model intent is also revalidated each tick.
  const routine=residentRoutineAt(q,w.minute,w);
  if(routine.place!=="orchard"||routine.action!=="work"||routine.until<w.minute+ticks*30)return null;
  return path;
 };
 const choose=n=>({id:n.id,plans:plans.map(d=>d.id===n.id?{id:n.id,destination:"orchard",action:"socialize",goal:FRUIT_VISIT_GOAL,say:""}:d)});
 if(trip){
  const n=w.npcs.find(n=>n.id===trip.id);
  if(trip.day===day&&trip.workId===seller.work.eventId&&n?.destination==="orchard"&&n.routeOrigin==="fruitVisit"&&pathFor(n,true))return choose(n);
  cancelFruitVisit(w);return empty;
 }
 if(w.lastFruitVisitDay===day)return empty;
 // Ordinary nearby customers, including a resident already heading there
 // for their own routine, take precedence over a new optional detour.
 if(w.npcs.some(n=>{
  if(!able(n))return false;
  const d=planFor(n),target=n.destination||d?.destination,action=n.destination?n.arrivalAction:d?.action;
  const route=target==="orchard"&&freePlan({action})?pathTo(n,p):null;
  return route!==null&&route.length<=12;
 }))return empty;
 const candidates=w.npcs.flatMap(n=>{const path=pathFor(n,false);return path?[{n,steps:path.length}]:[]}).sort((a,b)=>residentSatiety(a.n)-residentSatiety(b.n)||a.steps-b.steps||a.n.id.localeCompare(b.n.id));
 const choice=candidates[0];if(!choice)return empty;
 const n=choice.n,e=event(w,"npcMarket",n.name+" 因饥饿计划前往晨露果园购买简食（尚未成交）。");
 Object.assign(e,{eventType:"residentFruitVisitIntent",npcId:n.id,placeId:"orchard",steps:choice.steps,satietyAtPlan:residentSatiety(n),evidenceIds:[seller.work.eventId]});
 w.fruitVisitTrip={id:n.id,day,startedAt:w.minute,eventId:e.id,workId:seller.work.eventId};w.lastFruitVisitDay=day;remember(n,e);return choose(n);
}
function residentFruitMealTick(w){
 const seller=residentFruitSeller(w);if(!seller)return null;
 const {q,p,work,m,proof,day,at}=seller;
 const buyer=w.npcs.filter(n=>n!==q&&at(n)&&freePlan(n)&&n.energy>=25&&residentHungry(n)&&n.lastMeal?.at!==w.minute&&!shoppingBlocked(w,n)&&w.shoppingTrip?.id!==n.id&&residentMarketView(n).lastPurchaseDay!==day&&residentMarketView(n).coins>=NPC_FRUIT_PRICE)
 .sort((a,b)=>residentSatiety(a)-residentSatiety(b)||a.id.localeCompare(b.id))[0];
 if(!buyer)return null;
 const purse=residentMarketView(buyer),before=residentSatiety(buyer),ledger=npcLedgerDay(w),after=before+NPC_FRUIT_SATIETY;
 const trip=w.fruitVisitTrip?.id===buyer.id&&w.fruitVisitTrip.workId===work.eventId?w.fruitVisitTrip:null;
 const arrival=trip&&w.events.find(x=>x.eventType==="arrival"&&x.npcId===buyer.id&&x.at===w.minute&&x.placeId==="orchard"&&x.journeyOrigin==="fruitVisit"&&x.id>trip.eventId);
 const visit=arrival&&w.events.find(x=>x.id===trip.eventId&&x.eventType==="residentFruitVisitIntent"&&x.npcId===buyer.id&&x.evidenceIds?.[0]===work.eventId);
 const e=event(w,"npcMarket",buyer.name+" 在晨露果园亲自购买并食用青禾的星莓 ×1：支付 "+NPC_FRUIT_PRICE+" 星币，饱腹 "+before+" → "+after+"。保留面包坊供货。");
 Object.assign(e,{eventType:"residentFruitMeal",npcId:buyer.id,buyerId:buyer.id,sellerId:"qing",placeId:"orchard",itemId:"starberry",quantity:1,price:NPC_FRUIT_PRICE,satietyGained:NPC_FRUIT_SATIETY,stockBefore:m.berries,stockAfter:m.berries-1,evidenceIds:[work.eventId,...(visit?[visit.id,arrival.id]:[])],evidenceSnapshots:[eventSnapshot(proof)]});
 if(visit)delete w.fruitVisitTrip;
 buyer.satiety=after;buyer.lastMeal={source:"orchardFruit",at:w.minute,eventId:e.id,gained:NPC_FRUIT_SATIETY};
 buyer.residentMarket={...purse,coins:purse.coins-NPC_FRUIT_PRICE,lastPurchaseDay:day,lastTradeEventId:e.id};
 q.residentMarket={...m,berries:m.berries-1,coins:m.coins+NPC_FRUIT_PRICE,lastTradeEventId:e.id};
 const row={day,at:e.at,eventId:e.id,workId:work.eventId,buyerId:buyer.id,sellerId:"qing",x:p.x,y:p.y,itemId:"starberry",quantity:1,price:NPC_FRUIT_PRICE,stockBefore:m.berries,stockAfter:m.berries-1,buyerCoinsBefore:purse.coins,buyerCoinsAfter:purse.coins-NPC_FRUIT_PRICE,sellerCoinsBefore:m.coins,sellerCoinsAfter:m.coins+NPC_FRUIT_PRICE,satietyBefore:before,satietyAfter:after,...(visit?{visitId:visit.id,arrivalId:arrival.id}:{})};
 w.residentFruitRecords=[row,...residentFruitHistory(w)].slice(0,7);
 const initiative=orchardInitiativeRecord(w);if(initiative&&w.residentFruitOpenedAt>=initiative.at&&orchardInitiativeMeal(w,initiative,row)){
  if(!initiative.firstMeal)initiative.firstMeal=structuredClone(row);
  if(buyer.id==="hui"&&!initiative.huiMeal)initiative.huiMeal=structuredClone(row);
 }
 recordNPCMarket(w,e);ledger.end=npcMarketTotals(w);
 remember(buyer,e,"我实际到晨露果园，用自己的2枚星币向青禾购买并吃掉1份星莓，饱腹"+before+"→"+after+"。");
 remember(q,e,buyer.name+" 在果园购买并实际食用1份星莓，我收到2星币，仍预留面包坊原料。");
 return row;
}

function residentMarketTick(w){
 const bakery=PLACES.bakery,day=Math.floor(w.minute/1440),seller=w.npcs.find(n=>n.id==="mi");
 const atBakery=n=>n&&!n.destination&&n.location==="bakery"&&n.x===bakery.x&&n.y===bakery.y;
 // The resident-only self-service counter remains usable while its baker is away.
 if(!seller)return;
 const shop=residentMarketView(seller);
 if(shop.bread<1)return;
 const buyer=shop.coins>NPC_WALLET_MAX-NPC_BREAD_PRICE?null:w.npcs.filter(n=>n!==seller&&atBakery(n)&&!n.recovery&&n.action!=="rest"&&n.energy>=25&&(n.energy<=80||residentHungry(n))&&residentMarketView(n).coins>=NPC_BREAD_PRICE&&residentMarketView(n).lastPurchaseDay!==day)
  .sort((a,b)=>Number(b.id===w.shoppingTrip?.id)-Number(a.id===w.shoppingTrip?.id)||shoppingHungerPriority(a,b)||a.energy-b.energy||a.id.localeCompare(b.id))[0];
 if(!buyer){bakeryCommunityMeal(w,seller,shop,atBakery);return;}
 const purse=residentMarketView(buyer),before=buyer.energy,beforeSatiety=residentSatiety(buyer);
 buyer.energy=bound(buyer.energy+NPC_BREAD_ENERGY,0,100);
 buyer.satiety=bound(beforeSatiety+SATIETY_BREAD_MEAL,0,100);
 const e=event(w,"npcMarket",buyer.name+" 在面包房自助购买并食用蜜果面包 ×1，向蜜芽支付 "+NPC_BREAD_PRICE+" 星币，体力 +"+(buyer.energy-before)+"，饱腹 +"+(buyer.satiety-beforeSatiety)+"。");
 const trip=w.shoppingTrip?.id===buyer.id?w.shoppingTrip:null;
 Object.assign(e,{eventType:"npcTrade",buyerId:buyer.id,sellerId:seller.id,placeId:"bakery",itemId:"honeyBread",price:NPC_BREAD_PRICE,energyGained:buyer.energy-before,satietyGained:buyer.satiety-beforeSatiety,satietyBefore:beforeSatiety,satietyAfter:buyer.satiety,...(trip?{shoppingOrigin:trip.origin,evidenceIds:[trip.eventId],evidenceSnapshots:w.events.filter(x=>x.id===trip.eventId&&x.eventType==="shoppingIntent").map(eventSnapshot)}:{})});
 buyer.lastMeal={source:"bread",at:w.minute,eventId:e.id,gained:buyer.satiety-beforeSatiety};
 if(trip){delete w.shoppingTrip;buyer.goal="采购完成 · 已食用蜜果面包";}
 buyer.residentMarket={...purse,coins:purse.coins-NPC_BREAD_PRICE,lastPurchaseDay:day,lastTradeEventId:e.id};
 seller.residentMarket={...shop,coins:shop.coins+NPC_BREAD_PRICE,bread:shop.bread-1,lastTradeEventId:e.id};
 recordNPCMarket(w,e);remember(buyer,e);remember(seller,e,"面包房自助柜台售出一份蜜果面包给"+buyer.name+"，收到 "+NPC_BREAD_PRICE+" 星币。");
}
// A hungry resident can return for their existing daily ration. A longer
// trip is an actual bounded journey, not an instant meal. Each tick rechecks
// work/rest/appointments, the remaining leisure window and the ration.
const HOME_LUNCH_GOAL="因饥饿回家享用每日简餐",HOME_LUNCH_THRESHOLD=30,HOME_LUNCH_MAX_ROUTE=12;
function homeLunchPlans(w,plans){
 const day=Math.floor(w.minute/1440),hour=w.minute%1440/60;
 const committed=n=>n.destination===n.home&&n.routeOrigin==="homeLunch"&&n.arrivalAction==="rest"&&n.arrivalGoal===HOME_LUNCH_GOAL,active=w.npcs.filter(committed);
 if(!active.length&&(hour<8||hour>=20))return {plans,id:null};
 const routine=new Map(rulesDecisions(w).map(d=>[d.id,d]));
 const suitable=(n,continuing)=>{
  const d=plans.find(d=>d.id===n.id);
  if(hour<8||hour>=20||!Object.hasOwn(PLACES,n.home)||(!continuing&&n.destination)||n.recovery||n.energy<(continuing?25:35)||residentSatiety(n)>HOME_LUNCH_THRESHOLD||
   n.lastHomeMealDay===day||portableRationPack(w,n)||!freePlan(d)||!freePlan(routine.get(n.id))||remainingBlock(w,n)<1||
   shoppingBlocked(w,n)||w.shoppingTrip?.id===n.id||w.hobbyTrip?.id===n.id||n.id==="lan"&&cafeStockView(w).transit)return null;
  const path=pathTo(n,PLACES[n.home]);if(!path)return null;
  const ticks=Math.max(1,Math.ceil(path.length/NPC_STEP_TILES)),long=path.length>NPC_STEP_TILES;
  if((long||continuing)&&(w.residentBenchSession?.npcId===n.id||w.residentLampGame?.ids?.includes(n.id))||path.length>HOME_LUNCH_MAX_ROUTE||remainingBlock(w,n)<ticks+(long&&!continuing?1:0)||hour+ticks/2>20||long&&!continuing&&(residentSatiety(n)>20||n.homeLunchAttemptDay===day))return null;
  return {id:n.id,steps:path.length,satiety:residentSatiety(n)};
 };
 const choose=n=>({plans:plans.map(d=>d.id===n.id?{id:n.id,destination:n.home,action:"rest",goal:HOME_LUNCH_GOAL,say:""}:d),id:n.id});
 for(const n of active){
  if(suitable(n,true))return choose(n);
  const depart=w.events.find(e=>e.id===n.homeLunchDepartureId&&e.eventType==="departure"&&e.npcId===n.id&&e.placeId===n.home&&e.journeyOrigin==="homeLunch");
  delete n.destination;delete n.arrivalAction;delete n.arrivalGoal;delete n.routeOrigin;delete n.homeLunchDepartureId;
  const e=event(w,"meal",n.name+" 的提前返家用餐行程因生活安排变化而中止，未领取简餐。");
  Object.assign(e,{eventType:"homeLunchCancelled",npcId:n.id,placeId:n.home,...(depart?{evidenceIds:[depart.id]}:{})});remember(n,e);
 }
 if(hour<8||hour>=20)return {plans,id:null};
 const choice=w.npcs.map(n=>suitable(n,false)).filter(Boolean).sort((a,b)=>a.satiety-b.satiety||a.steps-b.steps||a.id.localeCompare(b.id))[0];
 if(!choice)return {plans,id:null};
 const n=w.npcs.find(n=>n.id===choice.id);if(choice.steps>NPC_STEP_TILES)n.homeLunchAttemptDay=day;delete n.homeLunchDepartureId;
 return choose(n);
}
// One non-tradable household ration per game day; never contributes to market
// stock, player inventory, or wages. Only an actual rest at the home tile eats it.
function residentHomeMeal(w,n,homeLunch=false){
 const home=PLACES[n.home],day=Math.floor(w.minute/1440),before=residentSatiety(n);
 if(!home||n.destination||n.location!==n.home||n.x!==home.x||n.y!==home.y||n.action!=="rest"||!residentHungry(n)||n.lastHomeMealDay===day)return;
 // A moderately hungry resident may reserve its single ration for a later leisure interval; urgent hunger and recovery still eat immediately.
 if(portableRationOpen(w)&&PORTABLE_RATION_RESIDENTS.includes(n.id)&&w.minute%1440<480&&before>25&&!n.recovery&&!shoppingBlocked(w,n))return;
 n.satiety=bound(before+SATIETY_HOME_MEAL,0,100);n.lastHomeMealDay=day;if(n.portableRation?.day===day)delete n.portableRation;
 const lunch=homeLunch&&n.goal===HOME_LUNCH_GOAL&&!n.recovery;
 const e=event(w,"meal",n.name+" 在"+home.name+(lunch?"因饥饿提前享用":"休息时食用")+"每日家中简餐，饱腹 +"+(n.satiety-before)+"。");
 const arrival=lunch?w.events.findLast(x=>x.eventType==="arrival"&&x.npcId===n.id&&x.placeId===n.home&&x.journeyOrigin==="homeLunch"&&x.at===w.minute):null;
 const departure=arrival?w.events.find(x=>x.id===n.homeLunchDepartureId&&x.eventType==="departure"&&x.npcId===n.id&&x.placeId===n.home&&x.journeyOrigin==="homeLunch"&&x.id<arrival.id&&Math.floor(x.at/1440)===day):null;
 delete n.homeLunchDepartureId;
 Object.assign(e,{eventType:"homeMeal",npcId:n.id,placeId:n.home,satietyGained:n.satiety-before,mealDay:day,...(lunch?{mealOrigin:"homeLunch",satietyBefore:before,satietyAfter:n.satiety,...(arrival?{evidenceIds:[...(departure?[departure.id]:[]),arrival.id]}:{})}:{})});
 n.lastMeal={source:"home",at:w.minute,eventId:e.id,gained:n.satiety-before};remember(n,e);
}
function harborCatchOpenAction(w,data,shared=w){
 if(data.operation!=="open"||harborCatchOpen(shared))throw Error("低潮小鱼笼已开放或操作无效。");
 if(!landmarkNear(w.player,"harbor"))throw Error("请实际走到月湾码头3个合法通行格内。");
 shared.harborCatchOpenedAt=shared.minute;return "已开放汐舟低潮小鱼笼，须完成真实码头工作后收笼。";
}
function harborCatchIntent(w,plans){
 if(!harborCatchOpen(w)||w.minute<=w.harborCatchOpenedAt||!coastTide(w.minute).low||!coastTide(w.minute+29).low||!["clear","cloud"].includes(climateAt(w.minute).weather)||harborCatchView(w).today||harborCatchView(w).stock||w.harborCatchRecords?.some(r=>!r.mealId))return null;
 const n=w.npcs.find(n=>n.id==="xi"),d=plans.find(d=>d.id==="xi");if(!n||!professionAt(n,professionSpec(n))||n.energy<35||shoppingBlocked(w,n)||w.hobbyTrip?.id===n.id||d?.action!=="work"||d.destination!=="harbor")return null;
 const job=professionView(w,n);if(!job.complete||job.completedAt>w.minute)return null;
 return {id:n.id,at:w.minute,workId:job.eventId};
}
function harborCatchTick(w,intent,traces){
 if(!harborCatchOpen(w))return;const n=w.npcs.find(n=>n.id==="xi");if(!n)return;const v=harborCatchView(w),still=traces.get(n.id)?.length===1&&depotAt(n,"harbor")&&!n.recovery&&!shoppingBlocked(w,n);
 if(intent&&intent.at+30===w.minute&&!v.today&&!v.stock&&still&&n.action==="work"&&n.goal===HARBOR_CATCH_GOAL){
  const e=event(w,"routine","汐舟在月湾码头完成半小时低潮收笼并腌存，实际取得一份居民自用湾鱼（尚未食用）。");Object.assign(e,{eventType:"harborCatch",npcId:"xi",placeId:"harbor",quantity:1,evidenceIds:[intent.workId]});w.harborCatchRecords=[{day:v.day,at:e.at,catchId:e.id,workId:intent.workId},...v.history].slice(0,7);remember(n,e);return;
 }
 const r=v.pending;if(!v.stock||w.minute%1440<1140||!still||n.action!=="rest"||residentSatiety(n)>45||n.lastMeal?.at===w.minute)return;
 const before=residentSatiety(n);n.satiety=bound(before+HARBOR_CATCH_GAIN,0,100);
 const e=event(w,"meal","汐舟在月湾码头休息时，自主烹食了自己低潮收取的湾鱼，饱腹 +"+(n.satiety-before)+"。");Object.assign(e,{eventType:"harborCatchMeal",npcId:"xi",placeId:"harbor",satietyGained:n.satiety-before,mealDay:v.day,evidenceIds:[r.catchId]});w.harborCatchRecords=[{...r,mealId:e.id,mealAt:e.at,gain:e.satietyGained},...v.history.filter(x=>x.day!==r.day)].slice(0,7);n.lastMeal={source:"harborCatch",at:e.at,eventId:e.id,gained:e.satietyGained};remember(n,e);
}
function portableRationOpenAction(w,data,shared=w){
 if(data.operation!=="open"||portableRationOpen(shared))throw Error("随身简餐计划已开放或操作无效。");
 if(!w.player||(mapRoute(w.player,PLACES.plaza)?.length??Infinity)>3)throw Error("请实际走到星灯广场3个合法通行格内。");
 shared.portableRationOpenedAt=shared.minute;return "已开放随身简餐计划。汐舟、夜铃、绘溪从实际清晨开始准备当日原有简餐。";
}
function portableRationTick(w,traces){
 if(!portableRationOpen(w))return;
 const day=Math.floor(w.minute/1440),minute=w.minute%1440;
 for(const id of PORTABLE_RATION_RESIDENTS){
  const n=w.npcs.find(n=>n.id===id);if(!n)continue;
  if(n.portableRation&&n.portableRation.day!==day)delete n.portableRation;
  if(n.lastHomeMealDay===day){delete n.portableRation;continue;}
  const pack=portableRationPack(w,n),p=PLACES[n.location],home=PLACES[n.home];
  // Both the previous and current real tile are identical. No transit, recovery or conversation.
  if(!p||p.x!==n.x||p.y!==n.y||n.destination||n.recovery||traces.get(n.id)?.length!==1||shoppingBlocked(w,n)||w.hobbyTrip?.id===n.id)continue;
  if(!pack){
   if(minute>=480||n.action!=="rest"||n.location!==n.home||!home||residentSatiety(n)<=25)continue;
   const e=event(w,"routine",n.name+" 在实际归家休息时打包了今天原有的一份简餐（尚未食用）。");
   Object.assign(e,{eventType:"portableRationPacked",npcId:n.id,placeId:n.home,mealDay:day});
   n.portableRation={day,home:n.home,packedAt:w.minute,packId:e.id};remember(n,e);continue;
  }
  if(w.minute<=pack.packedAt||n.lastMeal?.at===w.minute||residentSatiety(n)>40||!["read","wander","socialize"].includes(n.action)||professionAt(n,professionSpec(n))||professionFocus(w,n))continue;
  const before=residentSatiety(n);n.satiety=bound(before+SATIETY_HOME_MEAL,0,100);n.lastHomeMealDay=day;
  const e=event(w,"meal",n.name+" 在"+p.name+"闲暇时自主食用了今天已打包的简餐，饱腹 +"+(n.satiety-before)+"。");
  Object.assign(e,{eventType:"homeMeal",mealOrigin:"portableRation",npcId:n.id,placeId:n.location,mealDay:day,satietyGained:n.satiety-before,evidenceIds:[pack.packId],evidenceSnapshots:w.events.filter(x=>x.id===pack.packId).map(eventSnapshot)});
  n.lastMeal={source:"home",portable:true,at:e.at,eventId:e.id,gained:e.satietyGained};n.lastPortableRationMeal={...pack,at:e.at,eventId:e.id,placeId:n.location,gain:e.satietyGained};delete n.portableRation;remember(n,e);
 }
}
// Credit only a full uninterrupted, stationary 30-minute interval, once
// daily at the resident's named workplace. An AI's claimed goal is not evidence.
// Postal work is credited only at an actual scheduled delivery station after
// a complete stationary half-hour. Two distinct receipt-backed visits finish
// the daily profession and use the same one-time wage as desk work.
function publishPostalBulletin(w,n,done,stops){
 // The existing profession completion is the issue's publication receipt;
 // no extra event or economic transaction perturbs the life simulator.
 const history=postalBulletinHistory(w);
 if(n.id!=="post"||stops.length!==2||history.some(r=>r.day===done.professionDay))return;
 const valid=stops.every(s=>w.events.some(e=>e.id===s.eventId&&e.eventType==="postalStop"&&e.npcId===n.id&&e.placeId===s.place&&e.at===s.at&&e.minutes===30&&e.professionDay===done.professionDay));
 if(!valid)return;
 const candidates=w.events.slice().reverse().filter(e=>e.id<done.id&&Math.floor(e.at/1440)===done.professionDay).map(e=>postalBulletinFact(w,e)).filter(Boolean);
 const prior=history.find(r=>r.day===done.professionDay-1);
 const missed=prior?w.events.slice().reverse().filter(e=>e.id>prior.eventId&&e.id<done.id&&e.at>prior.at&&Math.floor(e.at/1440)===done.professionDay-1).map(e=>postalBulletinFact(w,e)).filter(Boolean):[];
 const carry=missed.find(h=>h.kind==="conversation")||missed[0],cap=carry?2:3;
 const highlights=[],ids=new Set();
 for(const kind of ["work","trade","conversation"]){if(highlights.length>=cap)break;const h=candidates.find(h=>h.kind===kind);if(h){highlights.push(h);ids.add(h.eventId)}}
 for(const h of candidates){if(highlights.length>=cap)break;if(!ids.has(h.eventId)){highlights.push(h);ids.add(h.eventId)}}
 if(carry)highlights.push({...carry,carry:true});
 n.bulletins=[{day:done.professionDay,at:done.at,eventId:done.id,stops:stops.map(s=>({...s})),highlights,...(carry?{priorIssue:{eventId:prior.eventId,at:prior.at}}:{})},...history].slice(0,7);
}
function postalProfessionTick(w,n,wasPlace,previousMinute){
 const v=professionView(w,n);if(v.complete)return;
 const route=postalRouteView(w,n),place=postalStationAt(n);
 if(!place||wasPlace!==place||Math.floor(previousMinute/1440)!==route.day||w.minute-previousMinute!==30||route.stops.some(s=>s.place===place)||route.count>=2)return;
 const hour=Math.floor(previousMinute%1440/60),planned=SCHEDULES.post.slice().reverse().find(([start])=>hour>=start);
 if(planned?.[1]!==place||planned?.[2]!=="work")return;
 const e=event(w,"profession",n.name+" 在"+PLACES[place].name+"实际完成半小时邮路工作。");
 Object.assign(e,{eventType:"postalStop",npcId:n.id,placeId:place,professionDay:route.day,minutes:30});
 remember(n,e);
 const stops=[...route.stops,{place,at:w.minute,eventId:e.id}];
 n.postalRoute={day:route.day,stops};n.professionDay={day:route.day,minutes:stops.length*30};
 if(stops.length!==2)return;
 const done=event(w,"profession",n.name+" 完成今日邮路：在"+stops.map(r=>PLACES[r.place].name).join("及")+"各实际工作半小时。");
 Object.assign(done,{eventType:"professionComplete",npcId:n.id,placeId:place,professionDay:route.day,minutes:60,evidenceIds:stops.map(r=>r.eventId),postalStops:stops.map(r=>r.place)});
 Object.assign(n.professionDay,{eventId:done.id,completedAt:w.minute});professionIncome(w,n,done);recordRepairedToolUse(w,n,done);remember(n,done);publishPostalBulletin(w,n,done,stops);
}
function libraryBookClubOpenAction(w,data,shared=w){
 if(data.operation!=="open"||libraryBookClubOpen(shared))throw Error("共读书架已开放或操作无效。");
 if(!w.player||(mapRoute(w.player,PLACES.library)?.length??Infinity)>3)throw Error("请实际走到月影图书馆3个合法通行格内。");
 shared.libraryBookClubOpenedAt=shared.minute;return "已开放共读书架，居民会在实际闲暇时间自主阅读。";
}
function libraryBookClubBefore(w){
 if(!libraryBookClubOpen(w)||libraryBookClubHistory(w).length>=6)return [];
 return w.npcs.filter(n=>libraryNewsAt(w,n)).map(n=>n.id);
}
function libraryBookClubTick(w,before,previousMinute){
 if(!before.length||w.minute-previousMinute!==30||Math.floor(previousMinute/1440)!==Math.floor(w.minute/1440))return;
 for(const id of before){
  const n=w.npcs.find(n=>n.id===id),rows=libraryBookClubHistory(w),day=Math.floor(w.minute/1440),work=professionView(w,n);
  if(!libraryNewsAt(w,n)||!work.complete||!Number.isSafeInteger(work.completedAt)||work.completedAt>previousMinute||rows.some(r=>r.readerId===id&&Math.floor(r.at/1440)===day)||w.events.some(e=>e.at===w.minute&&e.eventType==="residentLibraryNews"&&e.npcId===id))continue;
  const unread=LIBRARY_TRAILS.filter(b=>!rows.some(r=>r.readerId===id&&r.bookId===b.id));
  if(!unread.length)continue;
  const prior=rows.find(r=>r.readerId!==id&&r.at<=previousMinute&&unread.some(b=>b.id===r.bookId)),book=prior?unread.find(b=>b.id===prior.bookId):unread.find(b=>b.id===(id==="bai"?"water-pages":"forest-pages"))||unread[0];
  const e=event(w,"hobby",n.name+" 在月影图书馆实际空闲阅读半小时，读了《"+book.title+"》。"+(prior?"参考了书架上另一位居民先前读过的记录。":""));
  Object.assign(e,{eventType:"residentClubBookRead",npcId:id,placeId:"library",minutes:30,bookId:book.id,workId:work.eventId,priorId:prior?.eventId??null,evidenceIds:[work.eventId,...(prior?[prior.eventId]:[])]});
  w.libraryBookClubReads=[...rows,{readerId:id,bookId:book.id,eventId:e.id,at:w.minute,minutes:30,workId:work.eventId,workAt:work.completedAt,priorId:prior?.eventId??null}];remember(n,e);
 }
}
function libraryNewsBefore(w){
 const readers=w.npcs.filter(n=>libraryNewsAt(w,n)&&!residentLibraryNews(w,n)).map(n=>n.id);if(!readers.length)return null;
 const issue=postalBulletinHistory(w)[0];if(!issue?.highlights.length)return null;
 return {issueId:issue.eventId,readers};
}
function libraryNewsTick(w,before,previousMinute){
 if(!before?.readers.length||w.minute-previousMinute!==30)return;
 const issue=postalBulletinHistory(w)[0];if(!issue||issue.eventId!==before.issueId||issue.at>previousMinute)return;
 for(const id of before.readers){
  const n=w.npcs.find(x=>x.id===id);if(!libraryNewsAt(w,n)||residentLibraryNews(w,n))continue;
  const fact=issue.highlights[id==="cheng"&&issue.highlights.length>1?1:0];if(!fact)continue;
  const e=event(w,"hobby",n.name+" 在月影图书馆实际阅读半小时，从星灯镇报读到："+postalBulletinHeadline(w,fact)+"（报道，非本人目击）");
  Object.assign(e,{eventType:"residentLibraryNews",npcId:n.id,placeId:"library",minutes:30,libraryNews:{issueId:issue.eventId,issueAt:issue.at,fact:structuredClone(fact)},evidenceIds:[issue.eventId,fact.eventId]});remember(n,e);
 }
}
function orchardWeatherOpenAction(w,data,shared=w){
 if(data.operation!=="open")throw Error("未知果园观察操作。");
 if(orchardWeatherOpen(shared))throw Error("果园气象观察牌已经开放。");
 if(!w.player||(mapRoute(w.player,PLACES.orchard)?.length??Infinity)>3)throw Error("请实际走到晨露果园3个合法通行格内。");
 shared.orchardWeatherOpenedAt=shared.minute;
 return "果园气象观察牌已开放。青禾完成职业后会在适宜的实际工作间隙记录天气。";
}
function orchardWeatherTick(w,before,previousMinute){
 if(!before||w.minute-previousMinute!==30||Math.floor(w.minute/1440)!==Math.floor(previousMinute/1440))return;
 const n=w.npcs.find(n=>n.id==="qing"),after=orchardWeatherAt(w,n);
 if(!after||after.weather!==before.weather||after.workId!==before.workId||after.workAt!==before.workAt)return;
 const spec=ORCHARD_WEATHER.find(s=>s.id===after.weather);
 const e=event(w,"hobby",n.name+" 在晨露果园完成1小时职业活动后，继续实地观察半小时，记录「"+spec.name+"」。");
 Object.assign(e,{eventType:"residentOrchardWeather",npcId:n.id,placeId:"orchard",weather:after.weather,minutes:30,workAt:after.workAt,evidenceIds:[after.workId]});
 remember(n,e,spec.note+" 实地连续半小时，职业凭证 #"+after.workId+"。");
}
function residentStarAt(w,n){
 const p=PLACES.observatory;return !!(n?.id==="ye"&&starChartCondition(w.minute)&&n.location==="observatory"&&n.x===p.x&&n.y===p.y&&!n.destination&&!n.recovery&&n.action==="read"&&!w.conversation?.participants.some(r=>r.id===n.id));
}
function residentStarTick(w,before,previousMinute){
 const n=w.npcs.find(n=>n.id==="ye");
 if(!before||!residentStarAt(w,n)||w.minute-previousMinute!==30||!starChartCondition(previousMinute)||starChartOrientation(previousMinute)!==starChartOrientation(w.minute))return;
 const season=climateAt(w.minute).season,spec=STAR_CHARTS.find(s=>s.season===season);
 if(!spec||climateAt(previousMinute).season!==season||residentStarNotebook(w).some(r=>r.id===spec.id))return;
 const e=event(w,"hobby",n.name+" 在晴朗夜晚的观星台实际研读半小时，记录了《"+spec.title+"》星图。");
 Object.assign(e,{eventType:"residentStarObserved",npcId:"ye",placeId:"observatory",chartId:spec.id,season,weather:"clear",orientation:starChartOrientation(w.minute),minutes:30});remember(n,e);
}
function residentAtlasCandidate(w){
 const n=w.npcs.find(n=>n.id==="ye"),p=PLACES.observatory;
 if(w.player||!Array.isArray(w.starAtlasRecord)||!w.starAtlasRecord.length||!n||n.location!=="observatory"||n.x!==p.x||n.y!==p.y||n.action!=="read"||n.destination||n.recovery||w.conversation?.participants.some(r=>r.id===n.id))return null;
 const own=residentStarNotebook(w),done=residentAtlasHistory(w);
 for(const a of publishedStarAtlas(w).sort((a,b)=>a.at-b.at||a.eventId-b.eventId)){
  const b=own.find(r=>r.id===a.id);if(b&&!done.some(r=>r.id===a.id))return {id:a.id,boardId:a.eventId,ownId:b.eventId,orientation:b.orientation};
 }
 return null;
}
function residentAtlasTick(w,before,previousMinute,traces){
 if(!before||w.minute!==previousMinute+30)return;
 const n=w.npcs.find(n=>n.id==="ye"),after=residentAtlasCandidate(w),trace=traces.get("ye");
 if(!after||after.id!==before.id||after.boardId!==before.boardId||after.ownId!==before.ownId||after.orientation!==before.orientation||trace?.length!==1||trace[0].x!==n.x||trace[0].y!==n.y||!mapPassable(n.x,n.y)||w.events.some(e=>e.at===w.minute&&e.eventType==="residentStarObserved"&&e.npcId==="ye"))return;
 const e=event(w,"hobby","夜铃在观星台独立研读半小时，完成公共星图注记："+residentAtlasNote(after));
 Object.assign(e,{eventType:"residentAtlasAnnotated",npcId:"ye",placeId:"observatory",chartId:after.id,minutes:30,orientation:after.orientation,evidenceIds:[after.boardId,after.ownId]});remember(n,e);
}
function residentFlowerStudyTick(w,before,previousMinute,traces){
 if(!before||w.minute!==previousMinute+30)return;
 const n=w.npcs.find(n=>n.id==="hui"),board=flowerStandCompletion(w),trace=traces.get("hui");
 if(!board||!residentFlowerStudyAt(w,n)||trace?.length!==1||trace[0].x!==n.x||trace[0].y!==n.y||!mapPassable(n.x,n.y))return;
 const e=event(w,"hobby",FLOWER_STUDY_TEXT);
 Object.assign(e,{eventType:"flowerStandStudy",npcId:"hui",placeId:"atelier",x:n.x,y:n.y,minutes:30,evidenceIds:[board.eventId]});remember(n,e);
}
function artistRestingPlace(w,n){
 const p=PLACES[n?.location];
 return n?.id==="hui"&&Object.hasOwn(ARTIST_LANDSCAPES,n.location)&&p&&n.x===p.x&&n.y===p.y&&!n.destination&&!n.recovery&&["wander","read"].includes(n.action)&&!w.conversation?.participants.some(r=>r.id===n.id)?n.location:null;
}
function artistStudyTick(w,before,previousMinute){
 const n=w.npcs.find(n=>n.id==="hui"),place=artistRestingPlace(w,n);
 if(!place||place==="flowerSlope"||place!==before||w.minute-previousMinute!==30||!forestHobbyWeather(previousMinute)||!forestHobbyWeather(w.minute)||artistGallery(w,n).some(r=>r.place===place))return;
 const e=event(w,"hobby",n.name+" 在"+PLACES[place].name+"真正停留半小时，画下写生草图《"+ARTIST_LANDSCAPES[place].title+"》。");
 Object.assign(e,{eventType:"artistStudy",npcId:n.id,placeId:place,minutes:30});remember(n,e);
}
function artistPaint(w,n,work){
 if(n.id!=="hui"||work.eventType!=="professionComplete"||work.placeId!=="atelier"||work.npcId!==n.id||work.at!==w.minute||work.minutes!==60)return;
 const row=artistGallery(w,n).filter(r=>!r.painting&&r.study.at<work.at).sort((a,b)=>a.study.at-b.study.at||a.study.eventId-b.study.eventId)[0];
 if(!row)return;
 const source=n.memory.find(m=>m.eventId===row.study.eventId&&m.type===(row.place==="flowerSlope"?"valleySketch":"artistStudy"));if(!source)return;
 const e=event(w,"hobby",n.name+" 在彩云画室完成一小时创作，将"+PLACES[row.place].name+"实地写生绘成《"+row.title+"》。");
 Object.assign(e,{eventType:"artistPainting",npcId:n.id,placeId:"atelier",landscapePlace:row.place,evidenceIds:[source.eventId,work.id],evidenceSnapshots:[source.sourceSnapshot,eventSnapshot(work)]});
 // The memory identifies the subject, while the event's position is the real studio.
 remember(n,{...e,placeId:row.place});
}
function artistExhibitAt(w,n){
 const p=PLACES.market;return !!n&&n.id==="hui"&&n.location==="market"&&n.x===p.x&&n.y===p.y&&!n.destination&&!n.recovery&&["wander","read","socialize"].includes(n.action)&&!w.conversation?.participants.some(r=>r.id===n.id);
}
function artistExhibitTick(w,before,previousMinute){
 const n=w.npcs.find(n=>n.id==="hui");if(!before||!artistExhibitAt(w,n)||w.minute-previousMinute!==30||!forestHobbyWeather(previousMinute)||!forestHobbyWeather(w.minute))return;
 const current=artistExhibitHistory(w),row=artistGallery(w,n).filter(r=>r.painting&&r.painting.at<=previousMinute&&!current.some(e=>e.place===r.place)).sort((a,b)=>a.painting.at-b.painting.at||a.painting.eventId-b.painting.eventId)[0];
 if(!row)return;
 const e=event(w,"hobby",n.name+" 真正在晨曦集市停留半小时，将完成的《"+row.title+"》挂上集市画廊。");
 Object.assign(e,{eventType:"artistExhibited",npcId:"hui",placeId:"market",landscapePlace:row.place,minutes:30,evidenceIds:[row.painting.eventId],evidenceSnapshots:[n.memory.find(m=>m.eventId===row.painting.eventId).sourceSnapshot]});remember(n,e);
 w.artistExhibits=[...current,{place:row.place,paintingId:row.painting.eventId,eventId:e.id,at:e.at}];
}
function residentArtAt(w,n){
 const p=PLACES.market;
 return !!(n&&n.id!=="hui"&&n.location==="market"&&n.x===p.x&&n.y===p.y&&!n.destination&&!n.recovery&&["wander","read","socialize"].includes(n.action)&&!w.conversation?.participants.some(r=>r.id===n.id));
}
function residentArtTick(w,before,previousMinute){
 if(!before.size||w.minute-previousMinute!==30||!forestHobbyWeather(previousMinute)||!forestHobbyWeather(w.minute))return;
 const exhibits=artistExhibitHistory(w).filter(r=>r.at<=previousMinute);
 if(!exhibits.length)return;
 for(const n of w.npcs){
  if(!before.has(n.id)||!residentArtAt(w,n))continue;
  const visits=residentArtVisits(w,n,exhibits),ex=exhibits.find(r=>!visits.some(v=>v.place===r.place));
  if(!ex)continue;
  const e=event(w,"hobby",n.name+" 在晨曦集市实际休闲半小时，观赏了绘溪的《"+ARTIST_LANDSCAPES[ex.place].title+"》。");
  Object.assign(e,{eventType:"residentArtViewed",npcId:n.id,placeId:"market",landscapePlace:ex.place,minutes:30,evidenceIds:[ex.eventId]});
  remember(n,e);
 }
}
function artistExhibitAction(w,data){
 const v=artistExhibitView(w),r=v.entries.find(r=>r.place===data.place&&r.eventId===data.exhibitId);
 if(!r)throw Error("尚无这幅实际展出的画作，请重新查看。");
 if(!v.near)throw Error("请沿合法路线走到晨曦集市3格内。");
 if(!r.canView)throw Error("你已经收录过这幅展画。");
 const e=event(w,"explore","你亲自到晨曦集市观赏了绘溪展出的《"+r.title+"》。");
 Object.assign(e,{eventType:"artistExhibitViewed",placeId:"market",landscapePlace:r.place,evidenceIds:[r.eventId]});
 w.player.artExhibitVisits=[...v.history,{place:r.place,exhibitId:r.eventId,eventId:e.id,at:e.at}];
 return "已收录《"+r.title+"》的现场观画纪念 · "+w.player.artExhibitVisits.length+"/"+v.total;
}
function professionTick(w,n,wasAt,previousMinute,wasPostalPlace=null,protectedWork=false){
 if(n.id==="post"){postalProfessionTick(w,n,wasPostalPlace,previousMinute);return;}
 const v=professionView(w,n),spec=professionSpec(n);
 if(v.complete)return;
 // Midnight is the boundary, not a free half-hour in the new day.
 const active=wasAt&&professionAt(n,spec)&&Math.floor(previousMinute/1440)===v.day;
 const minutes=active?Math.min(PROFESSION_MINUTES,v.minutes+30):0;
 n.professionDay={day:v.day,minutes};
 if(minutes===PROFESSION_MINUTES){
  const e=event(w,"profession",n.name+" 在"+PLACES[spec.place].name+"完成了连续 1 小时的"+spec.label+"。");
  Object.assign(e,{eventType:"professionComplete",npcId:n.id,placeId:spec.place,professionDay:v.day,minutes,...(protectedWork?{completionOrigin:"modelWorkContinuity"}:{})});
  Object.assign(n.professionDay,{eventId:e.id,completedAt:w.minute});professionIncome(w,n,e);recordRepairedToolUse(w,n,e);remember(n,e);artistPaint(w,n,e);workshopMaterialTick(w,n,e);
 }
}
// Seal one day only at the actual midnight boundary. The selected facts are
// explicit, attributable observations; this is a digest, not invented reflection.
function archiveResidentDiaries(w,day){
 for(const n of w.npcs){
  const history=diaryHistory(n);if(history.some(d=>d.day===day))continue;
  const candidates=n.memory.filter(m=>Math.floor(m.at/1440)===day&&m.eventId<MEMORY_PERSONAL_EVENT_BASE&&Object.hasOwn(DIARY_KINDS,m.type)).sort(memoryOrder).reverse();
  const facts=[];
  for(const kind of ["profession","chat","npcTrade","recovery","arrival"]){
   const m=candidates.find(m=>m.type===kind&&(kind==="chat"?m.sessionId&&m.sourceSnapshot:kind==="profession"?m.professionDay===day&&m.sourceSnapshot:kind==="recovery"||kind==="npcTrade"?m.sourceSnapshot:PLACES[m.placeId]&&(!Object.hasOwn(m,"arrivalResidentId")||arrivalProof(m,n.id))));
   if(!m)continue;
   const text=kind==="arrival"?"我实际抵达了"+PLACES[m.placeId].name+"。":kind==="chat"?sText(m.text.split("：")[0],90)+"。":sText(m.text,120);
   if(text)facts.push({kind,eventId:m.eventId,at:m.at,text});
   if(facts.length>=3)break;
  }
  if(facts.length)n.diaries=[{day,archivedAt:w.minute,facts},...history].slice(0,DIARY_LIMIT);
 }
}
function startResidentAspirations(w){
 const day=Math.floor(w.minute/1440);
 for(const n of w.npcs){
  const old=aspirationRecord(n.aspiration);
  if(old&&day<old.untilDay)continue;
  if(old)n.aspirationHistory=[old,...(Array.isArray(n.aspirationHistory)?n.aspirationHistory:[]).map(aspirationRecord).filter(Boolean)].slice(0,3);
  // A resident adopts the most pressing long-term priority at a three-day boundary.
  const soc=residentSocialLevel(n),food=residentSatiety(n);
  const kind=soc<=35&&soc<=food?"social":food<=45?"wellness":"craft";
  n.aspiration={kind,startedAt:w.minute,untilDay:day+ASPIRATION_DAYS,progress:[]};
 }
}
function progressResidentAspirations(w,events){
 for(const n of w.npcs){
  const g=aspirationRecord(n.aspiration);if(!g||g.complete)continue;
  for(const e of events){
   if(e.at<g.startedAt||Math.floor(e.at/1440)>=g.untilDay||g.progress.some(p=>Math.floor(p.at/1440)===Math.floor(e.at/1440)))continue;
   const speakers=new Set((e.dialogue||[]).map(l=>l.id));
   const label=g.kind==="craft"&&e.eventType==="professionComplete"&&e.npcId===n.id?professionSpec(n).label:
    g.kind==="social"&&e.kind==="social"&&e.sessionId&&speakers.size===2&&speakers.has(n.id)?"与邻居完成真实双向会话":
    g.kind==="wellness"&&((["homeMeal","travelerMeal","bakerySelfMeal","neighborMeal","harborCatchMeal"].includes(e.eventType)&&e.npcId===n.id)||(e.eventType==="npcTrade"&&e.buyerId===n.id&&e.satietyGained>0))?"实际用餐":null;
   if(!label)continue;
   g.progress.push({eventId:e.id,at:e.at,label});n.aspiration={...g};
   if(g.progress.length===ASPIRATION_TARGET){
    const done=event(w,"aspiration",n.name+" 完成了三日生活目标「"+residentAspiration(w,n).title+"」。");
    Object.assign(done,{eventType:"aspirationCompleted",npcId:n.id,aspirationKind:g.kind,evidenceIds:g.progress.map(p=>p.eventId)});
    n.aspiration={...g,completedEventId:done.id,completedAt:w.minute};remember(n,done);break;
   }
  }
 }
}
// Low-priority optional hobby excursion: at most one attempt per game day.
// The itinerary can be interrupted by any higher-priority resident need.
const hobbyGoal=spec=>"休闲爱好 · "+spec.label;

function hobbyCandidates(w,plans){
 if(w.minute%1440<15*60||w.hobbyTrip||w.lastHobbyAttemptDay===Math.floor(w.minute/1440))return [];
 const routine=rulesDecisions(w),wet=["rain","snow"].includes(climateAt(w.minute).weather),out=[];
 for(const n of w.npcs){
  const spec=hobbySpec(n),g=residentAspiration(w,n),day=Math.floor(w.minute/1440),market=residentMarketView(n);
  if(!spec||n.id==="mi"&&market.lastBatchDay!==day||n.id==="qing"&&market.lastSupplyDay!==day||n.destination||n.energy<45||residentSatiety(n)<=40||residentSocialLevel(n)<55||Math.floor(w.minute/1440)-(n.lastHobbyAttemptDay??-3)<3||hobbyBlocked(w,n)||!professionView(w,n).complete||
  g&&!g.complete&&g.kind!=="craft"||!freePlan(routine.find(d=>d.id===n.id))||!freePlan(plans.find(d=>d.id===n.id)))continue;
  const selected=plans.find(d=>d.id===n.id);
  for(const place of spec.places){
   if(place==="flowerSlope")continue; // Reserved for the separately budgeted valley itinerary.
   const forest=forestHobbyPlace(place);
   if(forest&&(!forestHobbyWeather(w.minute)||day-(n.lastForestHobbyDay??-7)<7||n.energy<60||residentSatiety(n)<60||residentSocialLevel(n)<75))continue;
   if(place===selected.destination||place===professionSpec(n).place||wet&&OUTDOOR_LEISURE.has(place))continue;
   const route=pathTo(n,PLACES[place]);if(!route||route.length===0||route.length>10||remainingBlock(w,n)<Math.ceil(route.length/NPC_STEP_TILES)+1)continue;
   out.push({id:n.id,place,steps:route.length,last:n.lastHobbyAttemptDay??-1});
  }
 }
 return out.sort((a,b)=>a.last-b.last||a.steps-b.steps||a.id.localeCompare(b.id)||a.place.localeCompare(b.place));
}
// Player suggestions use the existing optional hobby itinerary rather than
// inventing a completed activity or forcing a resident off their schedule.
function localHobbyInviteAction(w,data,shared=w){
 const n=shared.npcs.find(n=>n.id===data.npc),choice=n&&localHobbyInviteChoices({...shared,player:w.player},n).find(c=>c.place===data.place);
 if(!choice?.ready||!freePlan(rulesDecisions(shared).find(d=>d.id===n.id))||remainingBlock(shared,n)<Math.ceil(choice.steps/NPC_STEP_TILES)+1)throw Error("居民目前不适合短途休闲：请在3个可通行格内，等工作完成且空闲、需求及天气合适。");
 const spec=hobbySpec(n),day=Math.floor(shared.minute/1440),e=event(shared,"hobby","一位旅人提出休闲建议，"+n.name+" 接受了前往"+PLACES[data.place].name+"「"+spec.label+"」的短途计划（尚未完成）。");
 Object.assign(e,{eventType:"hobbyIntent",npcId:n.id,placeId:data.place,travelerSuggested:true});
 shared.hobbyTrip={id:n.id,place:data.place,phase:"walking",eventId:e.id,expiresTurn:shared.turn+Math.ceil(choice.steps/NPC_STEP_TILES)+2};
 n.lastHobbyAttemptDay=shared.lastHobbyAttemptDay=day;
 return n.name+" 接受了前往"+PLACES[data.place].name+"的休闲建议。日程和需求优先，抵达并连续体验半小时才完成。";
}
function forestInviteAction(w,data,shared=w){
 const n=shared.npcs.find(n=>n.id===data.npc),spec=hobbySpec(n);
 if(!n||!spec||!forestHobbyPlace(data.place)||!spec.places.includes(data.place))throw Error("该居民没有这项东境爱好。");
 const choice=forestInviteChoices({...shared,player:w.player},n).find(c=>c.place===data.place),g=residentAspiration(shared,n);
 if(!choice?.ready||hobbyBlocked(shared,n)||g&&!g.complete&&g.kind!=="craft"||!freePlan(rulesDecisions(shared).find(d=>d.id===n.id))||remainingBlock(shared,n)<Math.ceil(choice.steps/NPC_STEP_TILES)+1||shared.minute+(Math.ceil(choice.steps/NPC_STEP_TILES)+1)*30>=19*60+Math.floor(shared.minute/1440)*1440)throw Error("居民目前不适合东境写生：需在3个可通行格内、已完成工作、天气与需求合适，并有足够空闲时间。");
 const day=Math.floor(shared.minute/1440),e=event(shared,"hobby","一位旅人提出东境出游建议，"+n.name+" 接受了前往"+PLACES[data.place].name+"的短途计划（尚未完成）。");
 Object.assign(e,{eventType:"hobbyIntent",npcId:n.id,placeId:data.place,travelerSuggested:true});
 shared.hobbyTrip={id:n.id,place:data.place,phase:"walking",eventId:e.id,expiresTurn:shared.turn+Math.ceil(choice.steps/NPC_STEP_TILES)+2};
 n.lastHobbyAttemptDay=shared.lastHobbyAttemptDay=day;n.lastForestHobbyDay=day;
 return n.name+" 接受了前往"+PLACES[data.place].name+"的建议。将按生活节拍真实步行，日程或需求变化时可能取消。";
}
function forestRestingPlace(w,n){
 const p=PLACES[n?.location];
 return forestHobbyPlace(n?.location)&&p&&!n.destination&&!n.recovery&&["wander","socialize","read"].includes(n.action)&&n.x===p.x&&n.y===p.y&&!w.conversation?.participants.some(r=>r.id===n.id)?n.location:null;
}
function residentForestTick(w,before,previousMinute){
 if(w.minute-previousMinute!==30||!forestHobbyWeather(previousMinute)||!forestHobbyWeather(w.minute))return;
 for(const n of w.npcs){
  const place=forestRestingPlace(w,n);if(!place||before.get(n.id)!==place)continue;
  const history=residentForestHistory(n);if(history.some(r=>r.place===place))continue;
  const c=climateAt(w.minute),hobby=w.events.find(e=>e.npcId===n.id&&e.placeId===place&&e.at===w.minute&&e.eventType==="hobbyCompleted");
  const e=event(w,"hobby",n.name+" 在"+PLACES[place].name+"实际休闲半小时，记录了"+(place==="spring"?"松泉与树影":"林间风铃")+"（"+c.weatherName+"）。");
  Object.assign(e,{eventType:"residentForestVisited",npcId:n.id,placeId:place,weather:c.weather,minutes:30,...(hobby?{evidenceIds:[hobby.id],evidenceSnapshots:[eventSnapshot(hobby)]}:{})});
  n.forestVisits=[...history,{place,at:e.at,eventId:e.id,weather:c.weather}];remember(n,e);
 }
}
function fireflyResidentAt(w,n){
 const p=PLACES.garden;
 return n?.location==="garden"&&n.x===p.x&&n.y===p.y&&!n.destination&&!n.recovery&&["wander","read","socialize"].includes(n.action)&&!w.conversation?.participants.some(r=>r.id===n.id);
}
function residentFireflyTick(w,before,previousMinute){
 if(w.minute-previousMinute!==30||!natureCondition(GARDEN_FIREFLY_NOTE,previousMinute)||!natureCondition(GARDEN_FIREFLY_NOTE,w.minute))return;
 const year=climateAt(w.minute).year;
 for(const n of w.npcs){
  if(!before.has(n.id)||!fireflyResidentAt(w,n)||residentFireflyHistory(n).some(r=>r.year===year))continue;
  const e=event(w,"hobby",n.name+" 在萤火花园实际停留半小时，看到了萤火夜舞。");Object.assign(e,{eventType:"residentFireflySighted",npcId:n.id,placeId:"garden",minutes:30});remember(n,e,"我在萤火花园亲眼看到了花丛间金绿色的萤火夜舞。");
 }
}
function aquariumResidentAt(w,n){
 const p=PLACES.harbor;
 return n?.location==="harbor"&&n.x===p.x&&n.y===p.y&&!n.destination&&!n.recovery&&["work","wander","read","socialize"].includes(n.action)&&!w.conversation?.participants.some(r=>r.id===n.id);
}
function residentAquariumTick(w,before,previousMinute){
 if(!Array.isArray(w.aquarium)||!w.aquarium.length||w.minute-previousMinute!==30)return;
 for(const n of w.npcs){
  if(!before.has(n.id)||!aquariumResidentAt(w,n))continue;
  const seen=new Set(residentAquariumHistory(w,n).map(r=>r.item));
  const exhibit=w.aquarium.find(r=>r&&Object.hasOwn(FISH_SPECIES,r.item)&&!seen.has(r.item)&&Number.isSafeInteger(r.at)&&r.at>=0&&r.at<=previousMinute&&Number.isSafeInteger(r.eventId)&&r.eventId>0&&r.eventId<=w.seq);
  if(!exhibit)continue;
  const e=event(w,"aquarium",n.name+" 在月湾码头实际停留半小时，认出了水族展柜里的"+ITEMS[exhibit.item].name+"。");
  Object.assign(e,{eventType:"residentAquariumSighted",npcId:n.id,placeId:"harbor",itemId:exhibit.item,minutes:30,evidenceIds:[exhibit.eventId]});remember(n,e,"我在月湾码头亲眼看到了水族展柜里的"+ITEMS[exhibit.item].name+"。");
 }
}
function coastRestingPlace(w,n){
 const place=n?.location,p=PLACES[place];
 return coastLeisurePlace(place)&&p&&!n.destination&&!n.recovery&&["wander","read","socialize"].includes(n.action)&&n.x===p.x&&n.y===p.y&&!w.conversation?.participants.some(x=>x.id===n.id)?place:null;
}
function harborWitnessAction(w,data){
 const p=w.player,v=harborWitnessView(w),op=data.operation;
 if(op==="cancel"){if(!v.pending)throw Error("暂无试钓观察。");delete p.harborWitnessPending;return "已结束本次观察，没有登记放流见闻。";}
 if(op==="start"){
  if(!v.canStart||data.castEventId!==v.active.castEventId)throw Error("请在汐舟实际试钓时走到码头3个合法格内，再开始观察。");
  const e=event(w,"explore","你实地停在月湾码头，开始观察汐舟正在进行的试钓。");Object.assign(e,{eventType:"harborWitnessStarted",placeId:"harbor",evidenceIds:[v.active.castEventId]});
  p.harborWitnessPending={castEventId:v.active.castEventId,startEventId:e.id,startedAt:w.minute,x:p.x,y:p.y};return "已开始试钓观察，请在原地等候实际放流。";
 }
 if(op==="finish"){
  if(v.state!=="ready"||data.castEventId!==v.pending.castEventId||data.releaseEventId!==v.release.eventId)throw Error("尚无本次观察的真实放流证据，或观察位置/时限已经变化。");
  const q=v.pending,r=v.release,e=event(w,"explore","你在月湾码头实际驻留"+(r.at-q.startedAt)+"游戏分钟，见证汐舟将月湾鲈鱼放回水中。");
  Object.assign(e,{eventType:"harborWitnessCompleted",placeId:"harbor",minutes:r.at-q.startedAt,evidenceIds:[q.startEventId,q.castEventId,r.eventId]});
  p.harborWitnesses=[{...q,releaseEventId:r.eventId,releasedAt:r.at,eventId:e.id,at:w.minute},...v.history].slice(0,4);delete p.harborWitnessPending;return "已收录本次真实放流观察笔记，不增加鱼获或星币。";
 }
 throw Error("未知试钓观察操作。");
}
function harborSamplingOpenAction(w,data,shared=w){
 if(data.operation!=="open")throw Error("未知码头观察操作。");
 if(harborSamplingOpen(shared))throw Error("码头试钓观察牌已开放。");
 if(!w.player||(mapRoute(w.player,FISHING.harbor)?.length??Infinity)>3)throw Error("请沿合法路线走到月湾码头3格内。");
 shared.harborSamplingOpenedAt=shared.minute;
 return "已开放码头试钓观察牌。汐舟将在适合的上午自行试钓，不会改变他的日程。";
}
function harborSamplingTick(w,before,previousMinute){
 if(!harborSamplingOpen(w)||w.minute-previousMinute!==30)return;
 const n=w.npcs.find(a=>a.id==="xi"),eligible=harborSamplingEligible(w,n),r=w.harborSampling,day=Math.floor(w.minute/1440);
 if(r){
  if(!before||!eligible||r.lastAt!==previousMinute||r.workEventId!==professionView(w,n).eventId){
   delete w.harborSampling;const e=event(w,"hobby","汐舟中断了码头试钓，未收获或放流鱼类。");Object.assign(e,{eventType:"residentHarborSamplingCancelled",npcId:"xi",placeId:"harbor",evidenceIds:[r.castEventId]});return;
  }
  if(w.minute-r.startedAt===60){
   const e=event(w,"hobby","汐舟在月湾码头实际持续试钓60分钟，观察一条月湾鲈鱼后将其放回水中。");
   Object.assign(e,{eventType:"residentHarborSampled",npcId:"xi",placeId:"harbor",itemId:"moonbass",minutes:60,evidenceIds:[r.castEventId,r.workEventId]});
   w.harborSamples=[{castEventId:r.castEventId,eventId:e.id,workEventId:r.workEventId,startedAt:r.startedAt,at:e.at},...harborSamplingHistory(w)].slice(0,4);delete w.harborSampling;remember(n,e);return;
  }
  r.lastAt=w.minute;return;
 }
 const latest=harborSamplingHistory(w)[0];
 if(!eligible||w.minute%1440>660||w.harborSamplingLastDay===day||latest&&day-Math.floor(latest.at/1440)<7)return;
 const workEventId=professionView(w,n).eventId,e=event(w,"hobby","汐舟完成今日码头工作后，开始自主试钓月湾鲈鱼，准备观察后放流。");
 Object.assign(e,{eventType:"residentHarborSamplingCast",npcId:"xi",placeId:"harbor",itemId:"moonbass",evidenceIds:[workEventId]});
 w.harborSampling={castEventId:e.id,workEventId,startedAt:w.minute,lastAt:w.minute};w.harborSamplingLastDay=day;
}
function bakeryLabOpenAction(w,data,shared=w){
 if(data.operation!=="open"||bakeryLabOpen(shared))throw Error("居民研方台已开放或操作无效。");
 if(!w.player||(mapRoute(w.player,PLACES.bakery)?.length??Infinity)>3)throw Error("请实际走到蜜糖面包坊3个合法通行格内。");
 shared.bakeryLabOpenedAt=shared.minute;return "已开放居民研方台。雨雪天气等待蜜芽、蓝团真实自然同场。";
}
function bakeryLabTick(w,previousMinute,traces,before){
 if(!bakeryLabOpen(w)||w.minute-previousMinute!==30)return;
 const day=Math.floor(w.minute/1440),c=climateAt(w.minute),mi=w.npcs.find(n=>n.id==="mi"),lan=w.npcs.find(n=>n.id==="lan");
 if(w.bakeryLabSession){
  delete w.bakeryLabSession;
  if(!before)return;
  const present=before.day===day&&bakeryLabPresent(w)&&["mi","lan"].every(id=>traces.get(id)?.length===1),study=lan&&professionView(w,lan);
  if(!present||study.minutes!==before.lanBefore+30||professionView(w,mi).eventId!==before.workId){
   const e=event(w,"hobby","面包坊共同研方因居民离开、休整或原有会话等活动中断，未完成。");
   Object.assign(e,{eventType:"bakeryLabCancelled",placeId:"bakery",npcIds:["mi","lan"],evidenceIds:[before.startId]});return;
  }
  const e=event(w,"hobby","蜜芽与蓝团在蜜糖面包坊实际停驻半小时，共同研究面包房食谱。蓝团原有职业进度增加30分钟，未产生额外面包或报酬。");
  Object.assign(e,{eventType:"bakeryLabCompleted",placeId:"bakery",npcIds:["mi","lan"],minutes:30,lanBefore:before.lanBefore,lanAfter:study.minutes,evidenceIds:[before.workId,before.startId],evidenceSnapshots:[before.workSnapshot]});
  w.bakeryLabHistory=[{...before,at:e.at,eventId:e.id,lanAfter:study.minutes},...bakeryLabHistory(w)].slice(0,7);
  remember(mi,e);remember(lan,e);return;
 }
 if(w.minute%1440!==660||w.bakeryLabLastDay===day||!["rain","snow"].includes(c.weather)||!bakeryLabPresent(w))return;
 const work=professionView(w,mi),study=professionView(w,lan);
 if(study.complete||![0,30].includes(study.minutes)||work.completedAt>w.minute||residentRoutineAt(mi,w.minute,w).place!=="bakery"||residentRoutineAt(lan,w.minute,w).place!=="bakery")return;
 const receipt=w.events.find(e=>e.id===work.eventId&&e.eventType==="professionComplete"&&e.npcId==="mi"&&e.placeId==="bakery"&&e.minutes===60&&e.at===work.completedAt);
 if(!receipt)return;
 const e=event(w,"hobby","蜜芽与蓝团在蜜糖面包坊真实同场，开始共同研方面包食谱（尚未完成）。");
 Object.assign(e,{eventType:"bakeryLabStarted",placeId:"bakery",npcIds:["mi","lan"],lanBefore:study.minutes,evidenceIds:[work.eventId]});
 w.bakeryLabSession={day,startedAt:w.minute,startId:e.id,workId:work.eventId,workAt:work.completedAt,workSnapshot:eventSnapshot(receipt),lanBefore:study.minutes,weather:c.weather};w.bakeryLabLastDay=day;
}
function parkSeasonOpenAction(w,data,shared=w){
 if(data.operation!=="open")throw Error("未知银杏手记操作。");
 if(parkSeasonOpen(shared))throw Error("银杏观察牌已经开放。");
 if(!w.player||(mapRoute(w.player,PLACES.park)?.length??Infinity)>3)throw Error("请实际走到银杏公园3个合法通行格内。");
 shared.parkSeasonOpenedAt=shared.minute;
 return "已开放银杏四季观察牌。汐舟将在适宜的公园散步中亲自记录。";
}
// Record only one original, physically observed, uninterrupted half-hour per season.
function parkSeasonTick(w,before,previousMinute,traces){
 const n=w.npcs.find(n=>n.id==="xi");
 if(!before||w.minute-previousMinute!==30||!parkSeasonAt(w,n)||traces.get("xi")?.length!==1)return;
 const c=climateAt(w.minute),e=event(w,"hobby",parkSeasonText(n,c.season,c.weather));
 Object.assign(e,{eventType:"residentParkSeason",npcId:"xi",placeId:"park",season:c.season,weather:c.weather,minutes:30});
 remember(n,e,"我在银杏公园实际停留半小时，记录"+PARK_SEASONS[c.season].title+"。"+PARK_SEASONS[c.season].note);
}
function residentCoastTick(w,before,previousMinute){
 if(w.minute-previousMinute!==30||!coastLeisureWeather(previousMinute)||!coastLeisureWeather(w.minute)||Math.floor(previousMinute/1440)!==Math.floor(w.minute/1440))return;
 const day=Math.floor(w.minute/1440);
 for(const n of w.npcs){
  const place=coastRestingPlace(w,n);if(!place||before.get(n.id)!==place)continue;
  const history=residentCoastHistory(n);if(history.some(r=>Math.floor(r.at/1440)===day))continue;
  const c=climateAt(w.minute),e=event(w,"hobby",n.name+" 在"+PLACES[place].name+"实际休闲半小时，观察了"+(place==="lighthouse"?"赤白灯塔与海面":"岸道与芦苇")+"（"+c.weatherName+"）。");
  Object.assign(e,{eventType:"residentCoastVisited",npcId:n.id,placeId:place,weather:c.weather,minutes:30});
  n.coastVisits=[{place,at:e.at,eventId:e.id,weather:c.weather},...history].slice(0,4);remember(n,e,"我在"+PLACES[place].name+"实际休闲半小时，观察了"+(place==="lighthouse"?"赤白灯塔与海面":"岸道与芦苇")+"。");
 }
}
function cancelHobby(w,t,n,reason){
 const spec=hobbySpec(n);
 if(n?.destination===t.place&&spec&&n.arrivalGoal===hobbyGoal(spec)){delete n.destination;delete n.arrivalAction;delete n.arrivalGoal;delete n.routeOrigin;}
 const e=event(w,"hobby",(n?.name||"居民")+" 的休闲爱好计划取消："+reason+"，未记为完成。");
 Object.assign(e,{eventType:"hobbyCancelled",npcId:t.id,placeId:t.place,evidenceIds:[t.eventId]});delete w.hobbyTrip;
}
// A one-time longer sketching excursion, after the initial three days.
// The noon and orchard leisure blocks are contiguous; reserve time for
// actual travel, half-hour sketch, return, and the artist's evening rest.
function valleyHobbyCandidate(w,plans){
 const day=Math.floor(w.minute/1440),m=w.minute%1440,n=w.npcs.find(n=>n.id==="hui");
 if(!n||!valleyExplorationOpen(w)||day<3||m!==720||w.hobbyTrip||w.lastHobbyAttemptDay===day||n.lastValleyAttemptDay===day||residentValleyVisit(w,n)||n.destination||n.location!=="atelier"||!professionView(w,n).complete||!forestHobbyWeather(w.minute)||hobbyBlocked(w,n)||!freePlan(plans.find(d=>d.id===n.id)))return null;
 const g=residentAspiration(w,n);if(g&&!g.complete&&g.kind!=="craft"||day-(n.lastHobbyAttemptDay??-3)<3)return null;
 const steps=pathTo(n,PLACES.flowerSlope)?.length,back=pathTo(PLACES.flowerSlope,PLACES.atelier)?.length;
 if(!Number.isInteger(steps)||steps<1||!Number.isInteger(back)||Math.ceil(steps/NPC_STEP_TILES)+1>8||Math.ceil(steps/NPC_STEP_TILES)+1+Math.ceil(back/NPC_STEP_TILES)+2>14||n.energy<70||residentSatiety(n)<60||residentSocialLevel(n)<65)return null;
 return {id:n.id,place:"flowerSlope",steps,valley:true};
}
function hobbyPlans(w,plans,allowCreate=true){
 let t=w.hobbyTrip;
 if(t){
  const n=w.npcs.find(n=>n.id===t.id),spec=hobbySpec(n),routine=rulesDecisions(w).find(d=>d.id===t.id);
  if(!n||!spec||!spec.places.includes(t.place)||w.turn>=t.expiresTurn||hobbyBlocked(w,n)||n.energy<35||residentSatiety(n)<=30||residentSocialLevel(n)<=25||!freePlan(routine)||!freePlan(plans.find(d=>d.id===t.id))||n.destination&&n.destination!==t.place||["rain","snow"].includes(climateAt(w.minute).weather)&&OUTDOOR_LEISURE.has(t.place)||(forestHobbyPlace(t.place)||t.place==="flowerSlope")&&!forestHobbyWeather(w.minute)){
   cancelHobby(w,t,n,"日程、需求或其他活动优先");t=null;
  }
 }
 if(!t&&allowCreate){
  const c=valleyHobbyCandidate(w,plans)||hobbyCandidates(w,plans)[0];if(c){
   const n=w.npcs.find(n=>n.id===c.id),spec=hobbySpec(n),day=Math.floor(w.minute/1440),e=event(w,"hobby",n.name+" 想在空闲时前往"+PLACES[c.place].name+"："+spec.label+"（尚未完成）。");
   Object.assign(e,{eventType:"hobbyIntent",npcId:n.id,placeId:c.place,...(c.valley?{valleySketch:true}:{})});
   t=w.hobbyTrip={id:c.id,place:c.place,phase:"walking",eventId:e.id,expiresTurn:w.turn+Math.ceil(c.steps/NPC_STEP_TILES)+2};
   n.lastHobbyAttemptDay=w.lastHobbyAttemptDay=day;if(c.valley)n.lastValleyAttemptDay=day;if(forestHobbyPlace(c.place))n.lastForestHobbyDay=day;
  }
 }
 if(!t)return plans;
 const spec=hobbySpec(w.npcs.find(n=>n.id===t.id));return plans.map(d=>d.id===t.id?{...d,destination:t.place,action:spec.action,goal:hobbyGoal(spec),say:""}:d);
}
function hobbyAt(w,n,t){
 const spec=hobbySpec(n);return !!(t&&spec&&n&&!n.destination&&n.location===t.place&&distance(n,PLACES[t.place])===0&&n.action===spec.action&&n.goal===hobbyGoal(spec)&&!hobbyBlocked(w,n));
}
function hobbyTick(w,wasAt,previousMinute){
 const t=w.hobbyTrip;if(!t)return;const n=w.npcs.find(n=>n.id===t.id),spec=hobbySpec(n);
 if(!hobbyAt(w,n,t)){
  if(!n||hobbyBlocked(w,n)||w.turn>=t.expiresTurn)cancelHobby(w,t,n,"到访或停留未完成");return;
 }
 if(t.phase==="walking"){
  const e=event(w,"hobby",n.name+" 实际抵达"+PLACES[t.place].name+"，开始"+spec.label+"。");
  Object.assign(e,{eventType:"hobbyArrived",npcId:n.id,placeId:t.place,evidenceIds:[t.eventId]});
  t.phase="staying";t.arrivedEventId=e.id;return;
 }
 if(t.phase==="staying"&&wasAt&&w.minute-previousMinute===30){
  if((forestHobbyPlace(t.place)||t.place==="flowerSlope")&&(!forestHobbyWeather(previousMinute)||!forestHobbyWeather(w.minute))){cancelHobby(w,t,n,"东境天气或日照不合适");return;}
  const e=event(w,"hobby",n.name+" 在"+PLACES[t.place].name+"连续休闲半小时，完成了「"+spec.label+"」。");
  Object.assign(e,{eventType:"hobbyCompleted",npcId:n.id,placeId:t.place,minutes:30,evidenceIds:[t.eventId,t.arrivedEventId],...(n.id==="hui"&&t.place==="flowerSlope"?{valleySketch:true,weather:climateAt(w.minute).weather}:{})});
  n.lastHobby={place:t.place,at:w.minute,eventId:e.id};remember(n,e);delete w.hobbyTrip;
 }
}
// Only an uninterrupted half-hour of an existing leisure visit qualifies.
// No teleport, forced schedule, extra need gain, item or wage is granted.
function fairResidentBefore(w){
 const s=SEASON_FAIRS.find(f=>fairCondition(f.id,w.minute));
 return s?{id:s.id,ids:new Set(w.npcs.filter(n=>residentFairAt(n,s)).map(n=>n.id))}:null;
}
function fairResidentTick(w,before,previousMinute,traces){
 if(!before||w.minute-previousMinute!==30||!fairCondition(before.id,previousMinute)||!fairCondition(before.id,w.minute))return;
 const s=SEASON_FAIRS.find(f=>f.id===before.id),year=climateAt(w.minute).year;
 for(const n of w.npcs){
  const history=residentFairHistory(n);
  if(!before.ids.has(n.id)||!residentFairAt(n,s)||traces.get(n.id)?.length!==1||history.some(r=>r.id===s.id&&climateAt(r.at).year===year))continue;
  const e=event(w,"residentFair",n.name+" 在"+PLACES[s.place].name+"的「"+s.name+"」现场休闲半小时，欣赏了当季节庆布置。");
  Object.assign(e,{eventType:"residentFairVisited",npcId:n.id,placeId:s.place,season:s.id,minutes:30});
  n.fairVisits=[{id:s.id,at:w.minute,eventId:e.id},...history.filter(r=>r.id!==s.id)];
  remember(n,e);
 }
}
const PATROL_REPORT_COMPLETED_TEXT="两位旅人分别完成了今日野外巡护，星灯广场的共同巡护公告已集齐！";
function patrolReportSource(w){
 const r=w?.patrolReportRecord,day=Math.floor(w?.minute/1440);
 if(w?.player||r?.day!==day||patrolReportIds(w).length!==PATROL_REPORT_GOAL)return null;
 const matching=e=>e?.eventType==="publicPatrolReportCompleted"&&e.day===day&&e.placeId==="plaza"&&e.participantsCount===PATROL_REPORT_GOAL&&e.text===PATROL_REPORT_COMPLETED_TEXT&&Number.isSafeInteger(e.id)&&e.id>0&&e.id<=w.seq&&e.id<MEMORY_PERSONAL_EVENT_BASE&&Number.isSafeInteger(e.at)&&e.at<=w.minute&&Math.floor(e.at/1440)===day;
 // Old saves may recover the exact retained public completion, never infer
 // an observation just from a count or an unverified ID.
 if(r.completedEventId===undefined&&r.completedAt===undefined){
  const found=w.events.filter(matching);return found.length===1?found[0]:null;
 }
 if(!Number.isSafeInteger(r.completedEventId)||!Number.isSafeInteger(r.completedAt))return null;
 const found=w.events.find(e=>e.id===r.completedEventId);
 if(found)return matching(found)&&found.at===r.completedAt?found:null;
 const snapshot={id:r.completedEventId,at:r.completedAt,eventType:"publicPatrolReportCompleted",day,placeId:"plaza",participantsCount:PATROL_REPORT_GOAL,text:PATROL_REPORT_COMPLETED_TEXT};
 return matching(snapshot)?snapshot:null;
}
function patrolReportReadDistance(point){
 if(!mapPassable(point?.x,point?.y)||Math.abs(point.x-PUBLIC_PATROL_BOARD.x)+Math.abs(point.y-PUBLIC_PATROL_BOARD.y)>3)return null;
 const path=mapRoute(point,PUBLIC_PATROL_BOARD);return path&&path.length<=3?path.length:null;
}
function residentPatrolReportTick(w,previousMinute,traces){
 const source=patrolReportSource(w);if(!source||w.minute-previousMinute!==30||source.at>previousMinute||Math.floor(previousMinute/1440)!==source.day)return;
 for(const n of w.npcs){
  if(n.action==="rest"||n.recovery||n.memory.some(m=>patrolReportMemory(m)&&m.reportEventId===source.id))continue;
  const trace=traces.get(n.id);
  if(!trace?.length||trace.length>6||trace.at(-1).x!==n.x||trace.at(-1).y!==n.y||trace.some((p,i)=>!mapPassable(p.x,p.y)||i&&distance(p,trace[i-1])!==1))continue;
  if(trace.length===1&&(n.destination||!["work","read","socialize","wander"].includes(n.action)))continue;
  const point=trace.map((p,i)=>({...p,step:i,d:patrolReportReadDistance(p)})).filter(p=>p.d!==null&&(trace.length===1||p.step>0)).sort((a,b)=>a.d-b.d||a.step-b.step)[0];
  if(!point)continue;
  const text="我"+(point.step?"途经":"在附近活动时经过")+"星灯广场的共同巡护公告，看到两位旅人已分别完成当日巡护的匿名登记；我没有亲眼见到战斗，也不知道旅人身份。";
  const e=event(w,"patrolNotice",n.name+" "+text);
  Object.assign(e,{eventType:"residentPatrolNoticeRead",npcId:n.id,day:source.day,placeId:"plaza",reportEventId:source.id,observedX:point.x,observedY:point.y,traceStep:point.step,evidenceIds:[source.id],evidenceSnapshots:[eventSnapshot(source)]});
  remember(n,e,text);
 }
}
// Public notice knowledge travels only through a real resident's own
// reading receipt and a completed, already permitted rule exchange. The
// private travelers' identities are never part of this data.
function patrolNoticeReadProof(w,n,m){
 if(!patrolReportMemory(m)||m.at>w.minute||m.sourceSnapshot.at!==m.at||!n||m.eventId>w.seq)return null;
 const suffix="星灯广场的共同巡护公告，看到两位旅人已分别完成当日巡护的匿名登记；我没有亲眼见到战斗，也不知道旅人身份。";
 if(!["我途经"+suffix,"我在附近活动时经过"+suffix].includes(m.text)||m.sourceSnapshot.text!==n.name+" "+m.text)return null;
 const raw=w.events?.find(e=>e.id===m.eventId),source=w.events?.find(e=>e.id===m.reportEventId);
 if(raw&&(raw.eventType!=="residentPatrolNoticeRead"||raw.npcId!==n.id||raw.reportEventId!==m.reportEventId||raw.at!==m.at||raw.text!==m.sourceSnapshot.text)||source&&(source.eventType!=="publicPatrolReportCompleted"||source.day!==m.day||source.participantsCount!==PATROL_REPORT_GOAL||source.text!==PATROL_REPORT_COMPLETED_TEXT||source.at!==m.evidenceSnapshots[0].at))return null;
 return m;
}
function patrolNoticeHeardRecords(w,n){
 if(!n||w?.player&&!w.patrolReport)return [];
 return (n.memory||[]).filter(m=>{
  const r=m.patrolNoticeShare,sender=r&&w.npcs.find(a=>a.id===r.speakerId);
  if(m.type!=="chat"||!sender||sender===n||r.listenerId!==n.id||!Number.isSafeInteger(m.eventId)||m.eventId>=MEMORY_PERSONAL_EVENT_BASE||m.eventId>w.seq||m.at>w.minute||m.sourceSnapshot?.eventId!==m.eventId||m.sourceSnapshot.at!==m.at||!Number.isSafeInteger(r.readId)||!Number.isSafeInteger(r.reportId)||r.reportId<=0||r.reportId>=r.readId||r.readId>=m.eventId||!Number.isSafeInteger(r.day)||!Number.isSafeInteger(r.readAt)||Math.floor(r.readAt/1440)!==r.day||r.readAt>m.at||!m.sharedConversation?.ids?.includes(n.id)||!m.sharedConversation.ids.includes(sender.id)||!m.evidenceIds?.includes(r.readId)||!m.evidenceIds.includes(r.reportId))return false;
  const read=m.evidenceSnapshots?.find(s=>s.eventId===r.readId),board=m.evidenceSnapshots?.find(s=>s.eventId===r.reportId);if(!read||read.at!==r.readAt||!board||Math.floor(board.at/1440)!==r.day||board.at>read.at||board.text!==PATROL_REPORT_COMPLETED_TEXT)return false;
  const suffix="星灯广场的共同巡护公告，看到两位旅人已分别完成当日巡护的匿名登记；我没有亲眼见到战斗，也不知道旅人身份。";
  if(![sender.name+" 我途经"+suffix,sender.name+" 我在附近活动时经过"+suffix].includes(read.text))return false;
  const raw=w.events?.find(e=>e.id===m.eventId),actualRead=w.events?.find(e=>e.id===r.readId),actualBoard=w.events?.find(e=>e.id===r.reportId);
  if(raw&&(raw.kind!=="social"||raw.source!=="rule"||raw.patrolNoticeShare?.speakerId!==r.speakerId||raw.patrolNoticeShare?.listenerId!==r.listenerId||raw.patrolNoticeShare?.readId!==r.readId||raw.patrolNoticeShare?.reportId!==r.reportId)||actualRead&&(actualRead.eventType!=="residentPatrolNoticeRead"||actualRead.npcId!==r.speakerId||actualRead.reportEventId!==r.reportId||actualRead.text!==read.text)||actualBoard&&(actualBoard.eventType!=="publicPatrolReportCompleted"||actualBoard.participantsCount!==PATROL_REPORT_GOAL||actualBoard.day!==r.day||actualBoard.text!==board.text))return false;
  return true;
 }).sort((a,b)=>b.eventId-a.eventId);
}
function patrolNoticeShareView(w){return (w.npcs||[]).flatMap(n=>patrolNoticeHeardRecords(w,n).map(m=>{const {speakerId,listenerId,readId,reportId,readAt,day}=m.patrolNoticeShare;return {speakerId,listenerId,readId,reportId,readAt,day,eventId:m.eventId,at:m.at}})).sort((a,b)=>b.eventId-a.eventId).slice(0,5)}
function patrolNoticeShareCandidate(w,session,a,b){
 if(w.player||!w.patrolReportRecord||session.meetingEventId||session.meetingOrigin||session.topic.meetingTopic||session.topic.weather||session.dialogue.some(l=>l.source!=="rule")||["aquariumExchange","pantryExchange","bulletinExchange","repairExchange","artFeedback","repairFollowup","orchardWeatherShare","cafeFeedback","libraryBookDiscussion","hobbyShare","parkSeasonShare","starShare","workshopMaterialShare","workshopMaterialRelay","portableRationShare"].some(k=>session[k]))return null;
 const candidates=[a,b].flatMap(n=>{
  const other=n===a?b:a;
  return n.memory.filter(m=>patrolNoticeReadProof(w,n,m)&&m.at<=session.openedAt&&session.openedAt-m.at<=2880&&m.eventId>(n.lastPatrolNoticeSharedEventId??0)&&!other.memory.some(q=>patrolNoticeReadProof(w,other,q)&&q.reportEventId===m.reportEventId)&&!patrolNoticeHeardRecords(w,other).some(q=>q.patrolNoticeShare.reportId===m.reportEventId)).map(m=>({speakerId:n.id,listenerId:other.id,readId:m.eventId,reportId:m.reportEventId,readAt:m.at,day:m.day,read:m.sourceSnapshot,board:m.evidenceSnapshots[0],lines:[{id:n.id,text:socialLine("我实际读过第"+(m.day+1)+"天的共同巡护公告，两位旅人的匿名登记已经集齐了。")},{id:other.id,text:socialLine("原来如此，我是听你讲的，并没有亲自看公告或战斗。") }]}));
 }).sort((x,y)=>x.readAt-y.readAt||x.readId-y.readId);
 return candidates[0]||null;
}
function recordPatrolNoticeShare(w,session,e){
 const r=session.patrolNoticeShare;if(!r||e.source!=="rule"||session.dialogue.length!==4||e.at-session.openedAt>60)return;
 const [a,b]=session.participants.map(p=>w.npcs.find(n=>n.id===p.id));if(!a||!b)return;
 const actual=patrolNoticeShareCandidate(w,session,a,b);
 if(!actual||actual.speakerId!==r.speakerId||actual.listenerId!==r.listenerId||actual.readId!==r.readId||actual.reportId!==r.reportId||!actual.lines.every((l,i)=>session.dialogue[i]?.id===l.id&&session.dialogue[i]?.text===l.text&&session.dialogue[i]?.at===session.openedAt&&session.dialogue[i]?.source==="rule"))return;
 const {lines,read,board,...facts}=actual,speaker=w.npcs.find(n=>n.id===facts.speakerId);speaker.lastPatrolNoticeSharedEventId=facts.readId;e.patrolNoticeShare=facts;
 e.evidenceIds=[facts.readId,facts.reportId,...e.evidenceIds.filter(id=>id!==facts.readId&&id!==facts.reportId)].slice(0,3);
 e.evidenceSnapshots=[read,board,...e.evidenceSnapshots.filter(s=>s.eventId!==facts.readId&&s.eventId!==facts.reportId)].slice(0,3);
}
function patrolReportReply(w,n,q){
 if(!w.patrolReport)return {reply:"共同巡护公告只在公共小镇开放。这里的个人每日巡护保持独立。",evidenceIds:[]};
 if(/怎么|如何|在哪|哪里/.test(q))return {reply:"在公共小镇完成并交付今日个人巡护，再到星灯广场实际3个合法格内，自愿匿名登记。两位不同旅人登记后集齐公告，不增加额外战利品。",evidenceIds:[]};
 const today=Math.floor(w.minute/1440),m=n.memory.filter(m=>patrolReportMemory(m)&&(!/今日|今天/.test(q)||m.day===today)).sort(memoryOrder).at(-1),heard=patrolNoticeHeardRecords(w,n).find(m=>!/今日|今天/.test(q)||m.patrolNoticeShare.day===today);
 if(m&&!/听|谁|转述/.test(q))return {reply:clockDisplay(m.at)+"，"+m.text,evidenceIds:[m.eventId]};
 if(heard){const r=heard.patrolNoticeShare,speaker=w.npcs.find(a=>a.id===r.speakerId);return {reply:"我在"+clockDisplay(heard.at)+"听"+speaker.name+"说，自己读过第"+(r.day+1)+"天的共同巡护公告，两位旅人的匿名登记已集齐。这是听来的消息，不是我亲自看见公告或战斗；我不知道旅人身份。",evidenceIds:[heard.eventId]};}
 return m?{reply:clockDisplay(m.at)+"，"+m.text,evidenceIds:[m.eventId]}:{reply:"我还没有亲自看到这部分共同巡护公告的记录，也没有可核实的邻里转述，不能把公告结果说成我的亲历。",evidenceIds:[]};
}
// Observe only actual nearby tiles in an already-executed tick. Day/night
// sightings are independent (three slots × two conditions), no schedule,
// need, wallet, mood or relationship changes are introduced.
function residentTrailTick(w,previousMinute,traces){
 if(!Array.isArray(w.lanternTrail)||!w.lanternTrail.length||w.minute-previousMinute!==30)return;
 const night=climateAt(w.minute).night;
 if(night!==climateAt(previousMinute).night)return;
 const phase=night?"night":"day",radius=trailSightRadius(phase),built=Object.entries(TRAIL_SLOTS).map(([id,slot])=>({id,slot,record:trailRecord(w,id)})).filter(x=>x.record&&x.record.at<=previousMinute);
 if(!built.length)return;
 for(const n of w.npcs){
  if(n.action==="rest"||n.recovery)continue;
  const trace=traces.get(n.id);
  if(!trace?.length||trace.length>6||trace.at(-1).x!==n.x||trace.at(-1).y!==n.y||trace.some((p,i)=>!mapPassable(p.x,p.y)||i&&distance(p,trace[i-1])!==1))continue;
  if(trace.length===1&&(n.destination||!["work","read","socialize","wander"].includes(n.action)))continue;
  const points=trace.map((p,step)=>({x:p.x,y:p.y,step})).filter(p=>trace.length===1||p.step>0);
  const candidates=built.filter(({slot})=>points.some(p=>distance(p,slot)<=radius));
  if(!candidates.length)continue;
  let history=residentTrailHistory(w,n);
  for(const {id,slot,record} of candidates){
   if(history.some(r=>r.slot===id&&r.phase===phase))continue;
   const observed=points.map(p=>({...p,d:trailSightDistance(p,slot,phase)})).filter(p=>p.d!==null).sort((a,b)=>a.d-b.d||a.step-b.step)[0];
   if(!observed)continue;
   const e=event(w,"trailSight",n.name+" "+(night?"夜晚":"白天")+(observed.step?"途经":"在附近活动时")+"看见了月湾灯道「"+slot.name+"」的"+(night?"拾光灯蓝色光晕":"拾光灯")+"。");
   const snapshot=w.events.find(x=>x.id===record.eventId&&x.at===record.at&&x.eventType==="lanternTrailBuilt"&&x.slotId===id);
   Object.assign(e,{eventType:"residentTrailSighted",npcId:n.id,slotId:id,placeId:slot.place,phase,observedX:observed.x,observedY:observed.y,traceStep:observed.step,buildEventId:record.eventId,evidenceIds:[record.eventId],evidenceSnapshots:snapshot?[eventSnapshot(snapshot)]:[]});
   history=[{slot:id,phase,at:e.at,eventId:e.id,buildEventId:record.eventId,x:observed.x,y:observed.y,step:observed.step},...history];n.trailSightings=history;
   remember(n,e,(night?"夜晚":"白天")+(observed.step?"经过":"在附近活动时")+"月湾灯道「"+slot.name+"」，亲眼看见"+(night?"拾光灯发出的蓝色光晕":"新建的拾光灯")+"。");
  }
 }
}
// Public garden observations are tied to actual legal feet, daylight and
// the same crop's authoritative event IDs. Never identify a contributor.
function recordResidentGardenSight(w,n,phase,point,v){
 if(!Object.hasOwn(GARDEN_SIGHT_LABELS,phase)||!v.plantEventId||residentGardenHistory(n).some(m=>m.plantEventId===v.plantEventId&&m.phase===phase))return;
 const ids=[v.plantEventId,...(phase==="waiting"?[]:[v.waterEventId]),...(phase==="harvested"?[v.harvestEventId]:[])];
 if(ids.some(id=>!Number.isSafeInteger(id)))return;
 const seen=phase==="harvested"?"亲眼目睹了":("亲眼看见了"),text=(point.step?"途经广场":"在广场附近活动时")+seen+GARDEN_SIGHT_LABELS[phase]+"。";
 const e=event(w,"gardenSight",n.name+" "+text);
 Object.assign(e,{eventType:"residentGardenSighted",npcId:n.id,placeId:"plaza",phase,plantEventId:v.plantEventId,observedX:point.x,observedY:point.y,traceStep:point.step,evidenceIds:ids,evidenceSnapshots:w.events.filter(x=>ids.includes(x.id)&&["communityGardenPlanted","communityGardenWatered","communityGardenHarvested"].includes(x.eventType)).map(eventSnapshot)});
 remember(n,e,text);
}
function residentGardenTick(w,previousMinute,traces){
 if(!w.communityGardenRecord||w.player||w.minute-previousMinute!==30||!gardenSightWeather(previousMinute)||!gardenSightWeather(w.minute))return;
 const v=communityGardenView(w,null),prior=communityGardenView({...w,minute:previousMinute},null);
 if(v.stage==="empty"||v.stage!==prior.stage||v.plantEventId!==prior.plantEventId)return;
 for(const n of w.npcs){
  if(n.action==="rest"||n.recovery)continue;
  const route=traces.get(n.id);
  if(!route?.length||route.length>6||route.at(-1).x!==n.x||route.at(-1).y!==n.y||route.some((p,i)=>!mapPassable(p.x,p.y)||i&&distance(p,route[i-1])!==1))continue;
  if(route.length===1&&(n.destination||!["work","read","socialize","wander"].includes(n.action)))continue;
  const point=route.map((p,step)=>({...p,step,d:gardenSightDistance(p)})).filter(p=>p.d!==null&&(route.length===1||p.step>0)).sort((a,b)=>a.d-b.d||a.step-b.step)[0];
  if(point)recordResidentGardenSight(w,n,v.stage,point,v);
 }
}
function residentGardenHarvestWitness(w){
 if(w.player||!gardenSightWeather(w.minute))return;
 const v=communityGardenView(w,null);if(!v.harvestEventId||w.communityGardenRecord?.harvestedAt!==w.minute)return;
 for(const n of w.npcs)if(n.action!=="rest"&&!n.recovery&&gardenSightDistance(n)!==null)recordResidentGardenSight(w,n,"harvested",{x:n.x,y:n.y,step:0},v);
}
function trackResidentNightRest(w,before,previousMinute){
 const day=nightRestDay(previousMinute);if(day===null||w.minute!==previousMinute+30)return;
 const start=day*1440+NIGHT_REST_START,index=(previousMinute-start)/30;
 if(!Number.isInteger(index)||index<0||index>=16)return;
 const bit=1<<index;
 for(const n of w.npcs){
  if(!before.has(n.id))continue;
  const rows=nightRestRecords(w,n),old=rows.find(r=>r.day===day)||{day,observed:0,rest:0};
  if(old.observed&bit)continue;
  const next={day,observed:old.observed|bit,rest:old.rest|(before.get(n.id)&&residentNightRestAt(w,n)?bit:0)};
  n.nightRestRecords=[...rows.filter(r=>r.day!==day),next].sort((a,b)=>a.day-b.day).slice(-(NIGHT_REST_KEEP+1));
 }
}
function trackResidentFootsteps(w,traces,previousMinute){
 if(w.minute!==previousMinute+30)return;
 for(const n of w.npcs){
  const points=traces.get(n.id);if(!Array.isArray(points)||!points.length)continue;
  const prior=residentRecentTrail({minute:previousMinute},{...n,x:points[0].x,y:points[0].y});
  n.recentFootsteps=[...prior.rows,{at:w.minute,points:points.map(p=>({x:p.x,y:p.y}))}].slice(-RESIDENT_TRAIL_TICKS);
  // Drop malformed state rather than drawing imaginary travel from damaged save.
  n.recentFootsteps=residentRecentTrail(w,n).rows;
 }
}
function trackResidentWalkDays(w,previousMinute){
 if(!Number.isSafeInteger(previousMinute)||previousMinute<0||previousMinute%30||w.minute!==previousMinute+30)return;
 const day=Math.floor(previousMinute/1440),slot=(previousMinute%1440)/30;
 for(const n of w.npcs){
  const row=residentRecentTrail(w,n).rows.at(-1);
  if(!row||row.at!==w.minute)continue;
  const records=residentWalkDayRecords(w,n),old=records.find(r=>r.day===day)||{day,slots:RESIDENT_WALK_EMPTY};
  if(old.slots[slot]!==".")continue;
  const next={day,slots:old.slots.slice(0,slot)+(row.points.length-1)+old.slots.slice(slot+1)};
  n.walkDayRecords=[...records.filter(r=>r.day!==day),next].sort((a,b)=>a.day-b.day).slice(-RESIDENT_WALK_DAYS);
 }
}
function advance(w,decisions,source,exchange,fallbackIds=[],homeLunchId=null,protectedWorkIds=[],audit=null){const pantry=pantryVisitPlans(w,normalizeDecisions(w,{decisions}),homeLunchId);if(pantry.id&&!fallbackIds.includes(pantry.id))fallbackIds.push(pantry.id);let plans=pantry.plans;const harborBreak=harborBreakCandidate(w,plans,source,fallbackIds);if(harborBreak)plans=plans.map(d=>harborBreak.ids.includes(d.id)?{...d,destination:"harbor",action:"socialize",goal:"月湾码头 · 邻里午休短谈",say:""}:d);const fruit=residentFruitVisitPlans(w,plans,[homeLunchId,pantry.id,...(harborBreak?.ids||[])]);plans=fruit.plans;if(fruit.id&&!fallbackIds.includes(fruit.id))fallbackIds.push(fruit.id);const catchIntent=harborCatchIntent(w,plans);if(catchIntent)plans=plans.map(d=>d.id===catchIntent.id?{...d,goal:HARBOR_CATCH_GOAL,say:""}:d);const benchPlan=residentBenchPlan(w,plans,source);let previousMinute=w.minute,previous=climateAt(w.minute),startSeq=w.seq,nightBefore=nightRestDay(w.minute)===null?new Map():new Map(w.npcs.map(n=>[n.id,residentNightRestAt(w,n)])),festivalBefore=fairResidentBefore(w),residentLampBefore=residentLampActive(w),newsBefore=libraryNewsBefore(w),bookClubBefore=libraryBookClubBefore(w),starBefore=residentStarAt(w,w.npcs.find(n=>n.id==="ye")),atlasBefore=residentAtlasCandidate(w),islandChartBefore=islandChartReadingCandidates(w),flowerStudyBefore=residentFlowerStudyAt(w,w.npcs.find(n=>n.id==="hui")),orchardWeatherBefore=orchardWeatherAt(w,w.npcs.find(n=>n.id==="qing")),harborSampleBefore=harborSamplingActive(w),artistBefore=artistRestingPlace(w,w.npcs.find(n=>n.id==="hui")),exhibitBefore=artistExhibitAt(w,w.npcs.find(n=>n.id==="hui")),artVisitorBefore=new Set(w.artistExhibits?.length?w.npcs.filter(n=>residentArtAt(w,n)).map(n=>n.id):[]),forestBefore=new Map(w.npcs.map(n=>[n.id,forestRestingPlace(w,n)])),bakeryLabBefore=bakeryLabActive(w),parkSeasonBefore=parkSeasonAt(w,w.npcs.find(n=>n.id==="xi")),coastBefore=new Map(w.npcs.map(n=>[n.id,coastRestingPlace(w,n)])),aquariumBefore=new Set(w.aquarium?.length?w.npcs.filter(n=>aquariumResidentAt(w,n)).map(n=>n.id):[]),fireflyBefore=new Set(natureCondition(GARDEN_FIREFLY_NOTE,w.minute)?w.npcs.filter(n=>fireflyResidentAt(w,n)).map(n=>n.id):[]),hobbyWasAt=hobbyAt(w,w.npcs.find(n=>n.id===w.hobbyTrip?.id),w.hobbyTrip);startResidentAspirations(w);w.minute+=30;w.turn++;const ledger=npcLedgerDay(w,previousMinute),traces=new Map();
 if(benchPlan?.mode==="cancel")residentBenchCancel(w,benchPlan);
 for(const d of plans){const n=w.npcs.find(n=>n.id===d.id),notTalking=!w.conversation?.participants.some(p=>p.id===n.id),wasAt=professionAt(n,professionSpec(n))&&notTalking,wasPostalPlace=notTalking?postalStationAt(n):null;traces.set(n.id,benchPlan?.npcId===n.id&&benchPlan.mode!=="cancel"?residentBenchMove(w,n,benchPlan):moveNPC(w,n,d,fallbackIds.includes(d.id)?"rule":source,n.id===homeLunchId,n.id===pantry.id));professionTick(w,n,wasAt,previousMinute,wasPostalPlace,protectedWorkIds.includes(n.id));residentSupplementBake(w,n,wasAt,previousMinute);residentHomeMeal(w,n,n.id===homeLunchId)}
 trackResidentFootsteps(w,traces,previousMinute);trackResidentWalkDays(w,previousMinute);streetCareTick(w,traces,previousMinute);
 residentSupplyTick(w);residentMarketTick(w);if(pantry.id&&w.events.some(e=>e.at===w.minute&&e.npcId===pantry.id&&e.eventType==="arrival"&&e.journeyOrigin==="pantryVisit"))cafePantryTick(w);cafeSupplyTick(w);cafePantryTick(w);residentFruitMealTick(w);marketMealTick(w);marketBreadTick(w);if(w.fruitVisitTrip&&!w.npcs.some(n=>n.id===w.fruitVisitTrip.id&&n.destination==="orchard"&&n.routeOrigin==="fruitVisit"))cancelFruitVisit(w);ledger.end=npcMarketTotals(w);
for(const n of w.npcs){if(professionFocusEligible(w,n)&&remainingBlock(w,n)<=1){n.professionFocusAt=w.minute;}else delete n.professionFocusAt;}
 harborBreakComplete(w,harborBreak,traces);socialExchange(w,exchange,source,traces);neighborGreeting(w,traces);harborNoteTick(w,previousMinute,traces);portableRationTick(w,traces);harborCatchTick(w,catchIntent,traces);trackResidentNightRest(w,nightBefore,previousMinute);hobbyTick(w,hobbyWasAt,previousMinute);residentStarTick(w,starBefore,previousMinute);residentAtlasTick(w,atlasBefore,previousMinute,traces);islandChartReadTick(w,islandChartBefore,previousMinute,traces);residentFlowerStudyTick(w,flowerStudyBefore,previousMinute,traces);orchardWeatherTick(w,orchardWeatherBefore,previousMinute);libraryNewsTick(w,newsBefore,previousMinute);libraryBookClubTick(w,bookClubBefore,previousMinute);artistStudyTick(w,artistBefore,previousMinute);artistExhibitTick(w,exhibitBefore,previousMinute);residentArtTick(w,artVisitorBefore,previousMinute);residentForestTick(w,forestBefore,previousMinute);residentCoastTick(w,coastBefore,previousMinute);parkSeasonTick(w,parkSeasonBefore,previousMinute,traces);bakeryLabTick(w,previousMinute,traces,bakeryLabBefore);residentAquariumTick(w,aquariumBefore,previousMinute);residentFireflyTick(w,fireflyBefore,previousMinute);fairResidentTick(w,festivalBefore,previousMinute,traces);residentTrailTick(w,previousMinute,traces);residentGardenTick(w,previousMinute,traces);residentPatrolReportTick(w,previousMinute,traces);harborSamplingTick(w,harborSampleBefore,previousMinute);residentLampGameTick(w,previousMinute,traces,residentLampBefore);progressResidentAspirations(w,w.events.filter(e=>e.id>startSeq));residentMoodTick(w,previousMinute);
 const today=climateAt(w.minute);if(today.day!==previous.day){archiveResidentDiaries(w,previous.day);const e=event(w,"weather",(today.season!==previous.season?"小镇进入"+today.seasonName+"！":"新的一天开始了。")+"今日天气："+today.weatherName+"。");Object.assign(e,{eventType:"calendarDay",day:today.day,season:today.season,weather:today.weather});
 const offer=plannedDailyRequest(w,today.day);
 if(offer){const issuer=w.npcs.find(n=>n.id===offer.npc),opened=event(w,"daily","今日 AI 委托开放：「"+offer.name+"」，可以到任务栏接取。");
  Object.assign(opened,{eventType:"aiCommissionOpened",requestId:offer.id,requestDay:today.day,npcId:offer.npc,evidenceIds:[offer.planningEventId]});remember(issuer,opened)}
 if(Array.isArray(w.aiDailyRequests))w.aiDailyRequests=w.aiDailyRequests.filter(r=>r.day>=today.day&&r.day<=today.day+1).slice(-2);
 }
 w.lastDecision={source,reason:source==="ai"?"大模型基于每位居民的个性、最近事件和记忆作出决策。":"规则模拟：按生活作息、体力和饱腹需求安排活动。"};
 if(audit){
  const p=audit.plan;
  w.lastDecision.auditInstalledTurn=p.installedTurn;w.lastDecision.auditUntilMs=p.untilMs;w.lastDecision.auditAt=w.minute;
  w.lastDecision.residentPlans=plans.map(d=>{
   const proposed=auditIntent(p.decisions.find(x=>x.id===d.id)),effective=auditIntent(d),a=p.agendas?.find(x=>x.id===d.id);
   const same=proposed&&proposed.destination===effective.destination&&proposed.action===effective.action;
   const reason=protectedWorkIds.includes(d.id)?"work":audit.heldIds.includes(d.id)?"conversation":fallbackIds.includes(d.id)?"fallback":a?.stage==="second"&&a.next.destination===effective.destination&&a.next.action===effective.action?"agenda":same?"model":"adjusted";
   return {id:d.id,proposed,effective,reason};
  });
 }
 return w}
// A model result is a short-lived set of inputs, not a replacement world snapshot.
// A free authoritative tick consumes those intents and revalidates the current roster.
// Speech and optional exchange are one-shot; destinations may persist over 18 ticks; group intent is one-shot.
const PLAN_TURNS=18, PLAN_LIFETIME_MS=135000;
// A short two-stop agenda is an optional refinement of a validated model
// decision. The engine, not the model, determines whether each stop occurred.
const AGENDA_ACTIONS=new Set(["read","work","socialize","wander"]),AGENDA_LIMIT=2,AGENDA_ROUTE_MAX=20;
const agendaLabel={read:"阅读",work:"工作",socialize:"社交",wander:"散步"};
function cleanAgenda(w,d,first){
 const next=d?.next&&{id:first.id,...d.next};
 if(!next||next.id!==first.id||!validPlan(w,next)||!AGENDA_ACTIONS.has(first.action)||!AGENDA_ACTIONS.has(settledAction(next.action))||first.destination===next.destination||
  typeof next.goal!=="string"||!sText(next.goal,24))return null;
 const n=w.npcs.find(n=>n.id===first.id),paths=[pathTo(n,PLACES[first.destination]),pathTo(PLACES[first.destination],PLACES[next.destination])];
 if(paths.some(p=>!p||p.length>AGENDA_ROUTE_MAX))return null;
 return {id:first.id,first:{...first,say:""},next:{...cleanPlan(next),goal:sText(next.goal,24),say:""},stage:"first"};
}
function agendaOccupied(w,id){return !!(w.conversation?.participants.some(p=>p.id===id)||w.friendMeeting?.ids.includes(id))}
function agendaAt(n,d){return !n.destination&&n.location===d.destination&&distance(n,PLACES[d.destination])===0&&n.action===d.action}
function agendaDecisions(w,plan,decisions,fallbackIds){
 const routine=new Map(rulesDecisions(w).map(d=>[d.id,d])),wet=["rain","snow"].includes(climateAt(w.minute).weather);
 return decisions.map(d=>{
  const a=plan.agendas?.find(a=>a.id===d.id);if(!a)return d;
  const n=w.npcs.find(n=>n.id===d.id),rule=routine.get(d.id),target=a.stage==="second"?a.next:a.first;
  // A completed/invalid optional itinerary no longer pins this resident to a stale model stop.
  if(a.stage==="done"||a.stage==="cancelled"||n.energy<25||rule.action==="rest"||
    wet&&OUTDOOR_LEISURE.has(target.destination)&&freePlan(target)){
   if(a.stage!=="done")a.stage="cancelled";
   if(!fallbackIds.includes(d.id))fallbackIds.push(d.id);
   return rule;
  }
  if(agendaOccupied(w,d.id)){
   // Meeting requests still use the original validated free plan; ordinary
   // conversations at a location finish before a resident starts the next leg.
   if(!w.friendMeeting?.ids.includes(d.id)&&!n.destination&&canTalk(n))return {id:n.id,destination:n.location,action:n.action,goal:n.goal,say:""};
   return d;
  }
  if(a.stage==="second")return a.next;
  return {...a.first,say:d.say};
 });
}
// A model replan may postpone optional travel while a real co-located
// leisure conversation is finishing. We never freeze a traveling resident,
// a person with work/rest/urgent needs, or a session past its original TTL.
function protectModelConversation(w,plans,fallbackIds){
 const c=w.conversation;
 if(!c||!["participating","continuing"].includes(c.phase)||!Number.isSafeInteger(c.expiresTurn)||w.turn>=c.expiresTurn||c.continuityProtectedTicks>=2||c.participants?.length!==2)return {plans,heldIds:[]};
 const pair=c.participants.map(p=>w.npcs.find(n=>n.id===p.id)),routine=new Map(rulesDecisions(w).map(d=>[d.id,d]));
 if(!eligiblePair(...pair)||!pair[0].location||pair[0].location!==pair[1].location||!Object.hasOwn(PLACES,pair[0].location))return {plans,heldIds:[]};
 const place=PLACES[pair[0].location];
 if(pair.some(n=>{
  const d=plans.find(d=>d.id===n.id);
  return n.destination||distance(n,place)!==0||n.recovery||n.energy<35||residentSatiety(n)<=30||
   !freePlan({action:n.action})||!freePlan(routine.get(n.id))||!freePlan(d)||
   w.shoppingTrip?.id===n.id||w.hobbyTrip?.id===n.id||n.id==="lan"&&cafeStockView(w).transit;
 }))return {plans,heldIds:[]};
 if(!pair.some(n=>!fallbackIds.includes(n.id)&&plans.find(d=>d.id===n.id).destination!==n.location))return {plans,heldIds:[]};
 const heldIds=pair.map(n=>n.id);c.continuityProtectedTicks=(c.continuityProtectedTicks||0)+1;
 return {plans:plans.map(d=>{const n=pair.find(n=>n.id===d.id);return n?{id:n.id,destination:n.location,action:n.action,goal:n.goal,say:""}:d}),heldIds};
}
// A valid model intent can change plans, but needlessly abandoning a real
// half-finished one-hour career interval destroys the work already done.
// Protect just the final tick when the actual routine still agrees. No new
// job is forced and the same model intent is available after completion.
function protectModelWork(w,plans,fallbackIds){
 const routine=new Map(rulesDecisions(w).map(d=>[d.id,d])),protectedIds=[];
 const next=plans.map(d=>{
  const n=w.npcs.find(n=>n.id===d.id),spec=professionSpec(n),rule=routine.get(d.id);
  if(!n||n.id==="post"||fallbackIds.includes(d.id)||n.destination||n.recovery||n.energy<35||residentSatiety(n)<=20||
   !professionAt(n,spec)||professionView(w,n).minutes!==30||rule?.destination!==spec.place||rule?.action!==spec.action||
   remainingBlock(w,n)<1||Math.floor(w.minute/1440)!==Math.floor((w.minute+30)/1440)||
   agendaOccupied(w,d.id)||w.socialInvitation?.ids.includes(d.id)||w.shoppingTrip?.id===d.id||w.hobbyTrip?.id===d.id||
   d.destination===spec.place&&d.action===spec.action)return d;
  protectedIds.push(d.id);return {...rule,goal:PLACES[spec.place].name+" · 专注完成"+spec.label,say:""};
 });
 return {plans:next,protectedIds};
}
function updateAgendas(w,plan,protectedIds=[]){
 for(const a of plan.agendas||[]){
  if(a.stage==="done"||a.stage==="cancelled"||agendaOccupied(w,a.id)||protectedIds.includes(a.id))continue;
  const n=w.npcs.find(n=>n.id===a.id);if(!n)continue;
  const target=a.stage==="second"?a.next:a.first;
  if(!agendaAt(n,target))continue;
  if(a.stage==="first"){
   const e=event(w,"ai",n.name+" 在"+PLACES[target.destination].name+"开始"+agendaLabel[target.action]+"，下一站计划去"+PLACES[a.next.destination].name+"。");
   Object.assign(e,{eventType:"aiAgendaMilestone",npcId:n.id,placeId:target.destination,agendaStage:"first"});
   remember(n,e);a.firstEventId=e.id;a.arrivedTurn=w.turn;a.stage="stay";
  }else if(a.stage==="stay"&&w.turn>a.arrivedTurn){
   // Exactly one additional confirmed activity tick before setting out.
   a.stage="second";
  }else if(a.stage==="second"){
   const e=event(w,"ai",n.name+" 抵达第二站"+PLACES[target.destination].name+"，开始"+agendaLabel[target.action]+"。两段行程已实际抵达。");
   Object.assign(e,{eventType:"aiAgendaMilestone",npcId:n.id,placeId:target.destination,agendaStage:"second",evidenceIds:a.firstEventId?[a.firstEventId]:[],evidenceSnapshots:w.events.filter(x=>x.id===a.firstEventId&&x.eventType==="aiAgendaMilestone"&&x.npcId===n.id).map(eventSnapshot)});
   remember(n,e);a.secondEventId=e.id;a.stage="done";
  }
 }
}
function installLifePlan(w,result,model,now=Date.now(),report=null){
 const seen=new Map(),agendas=[];
 if(Array.isArray(result?.decisions))for(const d of result.decisions)if(validPlan(w,d)&&!seen.has(d.id)){
  const first=cleanPlan(d);seen.set(d.id,first);
  if(agendas.length<AGENDA_LIMIT){const a=cleanAgenda(w,d,first);if(a)agendas.push(a)}
 }
 const exchange=validExchange(w,result?.exchange);
 const fallbackCount=w.npcs.length-seen.size;
 w.lifePlan={model,installedTurn:w.turn,untilTurn:w.turn+PLAN_TURNS,untilMs:now+PLAN_LIFETIME_MS,decisions:[...seen.values()],exchange,meeting:cleanAIMeeting(w,result?.meeting),shopping:typeof result?.shopping?.id==="string"&&shoppingCandidates(w,rulesDecisions(w)).some(c=>c.id===result.shopping.id)?result.shopping.id:null,agendas};
 const commission=scheduleAICommission(w,result?.commission);
 // Request receipt: validated resident intentions are not proof of execution.
 // Other proposals remain candidates until their authoritative engine checks.
 if(report)Object.assign(report,{residentCount:w.npcs.length,acceptedResidents:seen.size,fallbackResidents:fallbackCount,
  commission,meetingCandidate:!!w.lifePlan.meeting,exchangeCandidate:!!w.lifePlan.exchange,shoppingCandidate:!!w.lifePlan.shopping,agendaCount:agendas.length});
 return fallbackCount;
}
function advanceLife(w,now=Date.now()){
 // A personal exploration can be discovered from actual position or an
 // existing private stamp. Public discovery uses only current public positions.
 if(w.player&&!w.player.publicId&&!valleyExplorationOpen(w)){
  if(!openValleyExploration(w,[w.player])&&explorationView(w).areas.find(a=>a.id==="farEast")?.count>0)w.valleyOpenedAt=w.minute;
 }
 const plan=w.lifePlan;
 if(!plan||w.turn>=plan.untilTurn||now>=plan.untilMs){
  delete w.lifePlan;const lunch=homeLunchPlans(w,hobbyPlans(w,shoppingPlans(w,friendMeetingPlans(w,rulesDecisions(w)))));return advance(w,lunch.plans,"rule",null,[],lunch.id);
 }
 if(w.friendMeeting?.phase!=="talking"&&!["ai","need","aspiration"].includes(w.friendMeeting?.origin))delete w.friendMeeting;
 const {decisions,fallbackIds}=mergeModelDecisions(w,plan);
 installAIMeeting(w,plan.meeting,plan.decisions);
 const planned=agendaDecisions(w,plan,decisions,fallbackIds);
 const activePlans=w.friendMeeting&&!["ai","need","aspiration"].includes(w.friendMeeting.origin)?planned:friendMeetingPlans(w,planned,false,true);
 const shopping=shoppingPlans(w,activePlans,plan.shopping,false);if(w.shoppingTrip?.origin==="rule"&&!fallbackIds.includes(w.shoppingTrip.id))fallbackIds.push(w.shoppingTrip.id);
 const lunch=homeLunchPlans(w,hobbyPlans(w,shopping,false));
 if(lunch.id&&!fallbackIds.includes(lunch.id))fallbackIds.push(lunch.id);
 const protectedConversation=protectModelConversation(w,lunch.plans,fallbackIds);
 for(const id of protectedConversation.heldIds)if(!fallbackIds.includes(id))fallbackIds.push(id);
 const protectedWork=protectModelWork(w,protectedConversation.plans,fallbackIds);
 for(const id of protectedWork.protectedIds)if(!fallbackIds.includes(id))fallbackIds.push(id);
 const source=fallbackIds.length===w.npcs.length?"rule":"ai";
 advance(w,protectedWork.plans,source,plan.exchange,fallbackIds,lunch.id,protectedWork.protectedIds,{plan,heldIds:protectedConversation.heldIds});
 updateAgendas(w,plan,[...protectedWork.protectedIds,...protectedConversation.heldIds]);
 // Never replay old speech even if the original plan spans several movement ticks.
 plan.decisions=plan.decisions.map(d=>({...d,say:""}));plan.exchange=null;plan.meeting=null;plan.shopping=null;
 w.lastDecision.model=plan.model;w.lastDecision.fallbackCount=fallbackIds.length;w.lastDecision.protectedWorkCount=protectedWork.protectedIds.length;w.lastDecision.protectedConversation=protectedConversation.heldIds.length>0;
 w.lastDecision.reason=protectedWork.protectedIds.length?"保护已实际完成半小时的职业活动，随后仍可执行有效 AI 意图。":w.lastDecision.protectedConversation?"暂缓可选的 AI 走路计划，先完成正在进行的真实闲聊。":source==="ai"?"沿用有效 AI 行动意图，规则引擎继续走路与社交。":"模型行程已结束或不可用，规则引擎继续生活。";
 return w;
}
// A deliberate personal-world time advance; reuse every ordinary local
// engine tick, including midnight diaries, actual work and needs. Never call
// an LLM, never jump over an NPC step, and never alter the player's position.
function homeRestAction(w,data,now=Date.now()){
 const v=homeRestView(w);
 if(!v.near)throw Error("请先沿可通行路线走到居民小屋3格内。");
 if(!v.available||v.steps<1||v.steps>16)throw Error("固定床仅在22:00至次日06:00前开放夜间休息。");
 if(data.targetAt!==v.targetAt)throw Object.assign(Error("休息时刻已变化，请重新查看。"),{status:409});
 const from=w.minute;
 for(let i=0;i<v.steps;i++)advanceLife(w,now+i*7000);
 const e=event(w,"house","在自己的小屋休息到清晨，期间小镇照常经过"+v.steps+"次生活节拍。");
 Object.assign(e,{eventType:"homeRested",placeId:HOUSE.location,from,steps:v.steps});
 w.player.lastHomeRest={eventId:e.id,from,at:w.minute,steps:v.steps};
 return "早安！已休息到"+clockDisplay(w.minute)+"，真实推进"+v.steps+"次生活节拍。";
}
function recordChat(w,n,result,question,source,candidates=[]){
 const answer=sText(result.reply,350);if(!answer)throw Error("没有收到有效回复");
 const direction=source==="rule"&&mapDirectionQuery(question)===result.directionPlace?result.directionPlace:null;
 const actual=new Set(n.memory.map(m=>m.eventId));
 const archive=friendshipArchiveChatContext(w,n,question);if(archive)for(const r of archive.records)actual.add(r.eventId);
 const past=pastRecallContext(w,n,question);if(past)for(const r of past.records)actual.add(r.eventId);
 const today=todayRecallContext(w,n,question);if(today)for(const r of today.records)actual.add(r.eventId);
 const ids=source==="rule"&&Array.isArray(result.evidenceIds)?[...new Set(result.evidenceIds.filter(id=>actual.has(id)))].slice(0,3):[];
 const retrieved=source==="ai"?[...new Set(candidates.map(m=>m.eventId).filter(id=>actual.has(id)))].slice(0,8):[];
 const e=event(w,source,n.name+" 与旅行者交谈："+sText(question,100));e.eventType="playerChat";
 // Do not turn questions about the current plan or memory recalls into
 // another semantic memory. Real messages and evidence IDs remain in chat.
 if(!direction&&!residentCurrentPlanQuery(question)&&!priorConversationQuery(question)&&!pastRecallRequest(question)&&!residentNeedReflectionIntent(question)&&!orchardInitiativeIntent(question)){
  const utterance=sText(question,160);
  if(utterance&&!/^(?:你好|您好|嗨|谢谢|早上好|晚上好)[！!。？?\s]*$/u.test(utterance)&&!n.memory.some(m=>m.type==="playerChat"&&dialogueQueryText(playerChatUtterance(m))===dialogueQueryText(utterance))){
   remember(n,e,(playerChatIsQuestion(utterance)?"旅行者曾问：":"旅行者曾说：")+utterance);
   const recorded=n.memory.find(m=>m.eventId===e.id);if(recorded)recorded.chatUtterance=utterance;
  }
 }
 n.chat.push({at:w.minute,from:"player",text:sText(question,500)},{at:w.minute,from:n.id,text:answer,source,...(direction?{directionPlace:direction}:{}),...(ids.length?{evidenceIds:ids}:{}),...(retrieved.length?{retrievedIds:retrieved}:{})});
 n.chat=n.chat.slice(-40);if(!direction)changeRelationship(n,"player",2);return answer;
}
function ruleReply(w,n,q){
 if(orchardInitiativeIntent(q))return orchardInitiativeReply(w,n);
 if(residentNeedReflectionIntent(q))return residentNeedReflectionReply(w,n);
 if(islandChartIntent(q)){const board=islandChartBoard(w),read=board&&n.memory.find(m=>islandChartReadProof(w,n,m,board)),heard=islandChartHeard(w,n);
  if(read&&(!heard||!/听|转述|谁/.test(q)))return {reply:islandChartReadText(),evidenceIds:[read.eventId]};
  if(heard){const sender=w.npcs.find(a=>a.id===heard.speakerId);return {reply:"我在"+clockDisplay(heard.at)+"听"+sender.name+"说，星潮群岛海图来自两个北岸安全步道的观测点。这是邻里转述，不是我亲自观测或亲自研读的经历；我不知道旅人身份。",evidenceIds:[heard.eventId]}}
  return {reply:"我还没有亲自研读这份海图，不能把旅人的记录说成自己的经历。",evidenceIds:[]}}

 if(portableRationHeardIntent(q))return portableRationHeardReply(w,n);
 const direction=mapDirectionQuery(q);
 if(direction){
  const r=mapDirectionAdvice(w.player,direction);
  const reply=r.distance===null?"从你现在的位置，我找不到通往"+r.name+"的合法路线。":r.distance===0?"你已经站在"+r.name+"啦。":"从你现在的位置，到"+r.name+"要走 "+r.distance+" 个可通行格。先向"+r.first.dir+"走 "+r.first.steps+" 格"+(r.bridgeIndex>=0?"，路线经过"+BRIDGE_WALK_NAMES[r.bridgeIndex]:"")+"。可以在地图上预览整条路，再自己决定是否前往。";
  return {reply,directionPlace:r.id,evidenceIds:[]};
 }
 if(patrolReportIntent(q))return patrolReportReply(w,n,q);
 if(ruinsSurveyIntent(q))return ruinsSurveyReply(w,n);
 if(workshopMaterialIntent(q))return workshopMaterialReply(w,n);
 if(adventureDailyPatrolIntent(q))return adventureDailyPatrolReply(w,n);
 if(adventureExpeditionIntent(q))return adventureExpeditionReply(w,n,q);
 if(adventureTrainingIntent(q))return adventureTrainingReply(w,n);
 if(districtStoryQuery(q)){
  const v=districtStoryView(w);
  if(n.id!==DISTRICT_STORY.npc)return {reply:"街区生活档案由橙璃整理，请向她本人核实。",evidenceIds:[]};
  if(v?.status!=="complete")return {reply:"你的街区生活档案还没有提交完成；只有实际记录并返访后才会归档。",evidenceIds:[]};
  return {reply:"我已核验你的三页档案："+v.records.map(a=>PLACES[a.place].name+"（"+clockDisplay(a.at)+"，"+WEATHER[a.weather].name+"，"+(a.residents.length?a.residents.map(n=>n.name).join("、")+"在场":"无停留居民")+"）").join("；")+"。这些只是当时的现场快照，不是居民现在的位置。",evidenceIds:[v.completionEventId,...v.records.map(a=>a.eventId)]};
 }

 const flowerStudy=flowerStudyRecalls(w,n,q);
 if(flowerStudy)return {reply:flowerStudy.length?flowerStudy[0].text:"我没有可核实的月铃花台写生记录；还未完成的行程不算亲历。",evidenceIds:flowerStudy.map(r=>r.eventId)};

 const starShares=starShareRecalls(w,n,q);
 if(starShares)return {reply:starShares.length?starShares.map(r=>r.text).join(" "):"我没有可核实的夜铃星谱分享记录；不把未发生的交流当成亲历。",evidenceIds:starShares.map(r=>r.eventId)};

 const walk=residentWalkDayChatContext(w,n,q);
 if(walk)return {reply:walk.days.length?walk.days.map(r=>"第"+r.day+"天："+(r.steps===null?"尚无可核实记录":("实际步行 "+r.steps+" 格，"+r.movingHalfHours+" 个时段有移动"))+"（已观测 "+r.observedHalfHours+"/"+r.elapsedHalfHours+" 个已过半小时时段）。").join(" ")+" 未观测不等于没走路，计划路线不计。":"昨天还没有可核实的步行记录。",evidenceIds:[]};

 if(/星莓简食|果园简食/.test(q)){
  const rows=residentFruitHistory(w).filter(r=>n.id==="qing"||r.buyerId===n.id).slice(0,3);
  return {reply:rows.length?rows.map(r=>clockDisplay(r.at)+"，"+(n.id==="qing"?"我在果园向"+(w.npcs.find(x=>x.id===r.buyerId)?.name||"居民")+"售出1份星莓，收到2星币，保留了面包坊供货。":"我在果园用自己的2星币向青禾购买并吃掉1份星莓，饱腹从"+r.satietyBefore+"恢复到"+r.satietyAfter+"。")).join(" "):"我近7个游戏日没有实际参与过果园星莓简食交易。",evidenceIds:rows.map(r=>r.eventId)};
 }

 const friendshipArchive=friendshipArchiveChatContext(w,n,q);if(friendshipArchive)return friendshipArchiveReply(friendshipArchive);
 const bakeryLab=bakeryLabChatContext(w,n,q);
 if(bakeryLab){
  if(!bakeryLab.participant)return {reply:"共同研方的参与者是蜜芽与蓝团，请问他们本人。",evidenceIds:[]};
  if(bakeryLab.mode==="current")return {reply:bakeryLab.current==="in_progress"?"我们正在面包坊共同研究食谱，尚未完成这半小时。":"我们现在没有正在开展共同研方。",evidenceIds:[]};
  const rows=bakeryLab.records,other=n.id==="mi"?"蓝团":"蜜芽";
  return {reply:rows.length?rows.map(r=>clockDisplay(r.at)+"，我和"+other+"在面包坊实际共同研方半小时，蓝团的原有职业进度增加30分钟。").join(" "):"我们还没有实际完成共同研方。需开放研方台并等雨雪日自然同场。",evidenceIds:rows.map(r=>r.eventId)};
 }

 const parkSeason=parkSeasonChatContext(w,n,q);
 if(parkSeason){
  if(parkSeason.mode==="sharing"){
   const rows=parkSeason.shares;
   const descriptions=rows.slice(-3).map(r=>clockDisplay(r.at)+"，"+(n.id==="xi"?"我向"+r.listenerName+"分享了亲历的":"汐舟向我分享了他的亲历")+"银杏手记「"+r.title+"」。"+(n.id==="xi"?"":"这是听闻，不是我自己观察的。"));
   if(parkSeason.missing.length)descriptions.push("尚无与我相关的"+parkSeason.missing.map(r=>r.title).join("、")+"分享记录。");
   if(rows.length>3)descriptions.unshift("共有 "+rows.length+" 次分享，完整记录见居民档案。");
   return {reply:descriptions.join(" ")||"目前没有与我相关的实际银杏见闻分享记录。",evidenceIds:rows.slice(-3).map(r=>r.eventId)};
  }
  if(!parkSeason.participant)return {reply:"银杏四季手记由汐舟记录，请问他本人。",evidenceIds:[]};
  if(parkSeason.mode==="current")return {reply:parkSeason.current==="observing"?"我正在银杏公园停留观察"+parkSeason.currentSeason.title+"，尚未完成这次记录。":parkSeason.current==="walking"?"我正在前往银杏公园，计划观察"+parkSeason.currentSeason.title+"，尚未完成这次记录。":"我现在没有在进行新的银杏手记观察。",evidenceIds:[]};
  const rows=parkSeason.records,describe=r=>clockDisplay(r.at)+"，我在银杏公园亲自记录"+PARK_SEASONS[r.season].title+"："+PARK_SEASONS[r.season].note;
  if(parkSeason.mode==="specific"){
   const missing=parkSeason.missing.map(r=>CLIMATES.find(c=>c.id===r.season).name+"（"+r.title+"）");
   return {reply:[...rows.slice(0,3).map(describe),...(missing.length?["我还没有亲自记录"+missing.join("、")+"。"]:[]),...(rows.length>3?["完整四季记录可在公园手记查看。"]:[])].join(" "),evidenceIds:rows.slice(0,3).map(r=>r.eventId)};
  }
  return {reply:rows.length?"已收录 "+rows.length+"/4 季："+rows.map(r=>r.title).join("、")+"。完整记录可在银杏公园手记查看。"+rows.slice(-3).map(describe).join(" "):"我还未实际记录四季银杏；开放公园观察牌后，晴天或多云的午间散步才可能留下见闻。",evidenceIds:rows.slice(-3).map(r=>r.eventId)};
 }

 if(/九灯观战|合阵观战|旁观九灯|观战棋局/.test(q)){
  const rows=residentLampHistory(w).filter(r=>r.watcher?.id===n.id);
  return {reply:rows.length?rows.slice(0,3).map(r=>clockDisplay(r.at)+"，我实际在星灯广场原地旁观了"+r.ids.map(id=>w.npcs.find(n=>n.id===id).name).join("和")+"的完整九灯合作，九盏灯都亮了；我没有参与翻灯（#"+r.eventId+"）。").join(" "):"我没有可核实的完整九灯观战记录。仅同场、走过或参与翻灯，都不等于完整旁观。",evidenceIds:rows.slice(0,3).map(r=>r.eventId)};
 }
 if(/居民合阵|合作九灯|居民九灯/.test(q)){
  const rows=residentLampHistory(w).filter(r=>r.ids.includes(n.id));return {reply:rows.length?rows.slice(0,3).map(r=>clockDisplay(r.at)+"，我和"+w.npcs.find(x=>x.id===r.ids.find(id=>id!==n.id)).name+"在星灯广场轮流翻灯，成功点亮九盏灯。").join(" "):"我还没有实际完成过居民合作九灯。",evidenceIds:rows.slice(0,3).map(r=>r.eventId)};
 }

 if(/共读交流|共读讨论|读后交流/.test(q)){
  const rows=["bai","cheng"].includes(n.id)?libraryBookDiscussionHistory(w):[];
  return {reply:rows.length?rows.map(r=>clockDisplay(r.at)+"，我和"+(n.id==="bai"?"橙璃":"白曦")+"在图书馆实际见面，交流了各自读完的《"+LIBRARY_TRAILS.find(b=>b.id===r.bookId).title+"》。").join(" "):"我目前没有实际共读交流记录。",evidenceIds:rows.map(r=>r.eventId)};
 }

 if(/共读书架|共读接力|自主读书/.test(q)){
  const rows=libraryBookClubHistory(w).filter(r=>r.readerId===n.id);
  return {reply:rows.length?rows.map(r=>{const b=LIBRARY_TRAILS.find(b=>b.id===r.bookId);return clockDisplay(r.at)+"，我在图书馆空闲阅读了《"+b.title+"》。"+(r.priorId?"我是参考书架上先前的阅读记录选书，而不是和对方同时读书。":"")}).join(" "):"我目前没有实际共读书架阅读记录。",evidenceIds:rows.map(r=>r.eventId)};
 }

 if(/邮路巡访|邮路复核|巡访报告/.test(q)){
  if(n.id!=="post")return {reply:"邮路巡访报告由小邮核对，请找他查看你的私人进度。",evidenceIds:[]};
  const v=postalReviewView(w);return v.done?{reply:"我记得你实地回访了"+v.record.stops.map(s=>PLACES[s.place].name).join("和")+"，并亲手把巡访报告交给我。我已经签发你的纪念。",evidenceIds:[v.record.finishEventId]}:{reply:v.record?"你的巡访卡已经实地回访 "+v.visits.length+"/2 站，按原邮路顺序完成后再来找我。":"请在星光邮局领取已发行的真实镇报巡访卡。",evidenceIds:[]};
 }

 const harborIntent=harborSamplingIntent(q);
 if(harborIntent){
  if(n.id!=="xi")return {reply:"码头试钓由汐舟自行进行，请问他本人。",evidenceIds:[]};
  const v=harborSamplingView(w),last=v.history[0],current=v.active?"我正在月湾码头试钓，已持续 "+(w.minute-v.active.startedAt)+"/60 游戏分钟，尚未收竿放流。":"我现在没有在码头试钓。";
  const past=last?clockDisplay(last.at)+"，我在月湾码头实际试钓60分钟，观察到一条月湾鲈鱼并将它放回水中。":"我还没有完成过码头试钓放流记录。";
  if(harborIntent==="current"||harborIntent==="general"&&v.active)return {reply:current,evidenceIds:[]};
  if(harborIntent==="both")return {reply:current+" 上次记录："+past,evidenceIds:last?[last.eventId]:[]};
  return {reply:past,evidenceIds:last?[last.eventId]:[]};
 }

 if(/农事实习|农事手册|农事证书/.test(q)){
  if(n.id!=="qing")return {reply:"农事实习手册由果园的青禾核验，请找她查看你的私人记录。",evidenceIds:[]};
  const v=farmStudyView(w);return v.done?{reply:"我已核对你亲手浇水收获的日光萝卜和星莓，签发了星灯农事实习证书。恭喜你！",evidenceIds:[v.certificate.eventId,...v.certificate.evidenceIds]}:{reply:"你的农事实习已记录 "+v.count+"/2 种必修作物。亲手播种、浇水、成熟后收获日光萝卜和星莓，再来找我核验。",evidenceIds:v.records.filter(r=>FARM_STUDY_REQUIRED.includes(r.itemId)).map(r=>r.harvestEventId)};
 }

 if(isValleySketchQuery(q)){
  const v=residentValleyVisit(w,n);return v?{reply:clockDisplay(v.at)+"，我亲自走到了晴岚花坡，在那里连续停留半小时采集写生灵感。"+climateAt(v.at).weatherName+"的花坡让我想记录花带与山间光影。",evidenceIds:[v.eventId]}:{reply:"我还没有在晴岚花坡真正停留写生的记录，不会把出游计划当成亲历。",evidenceIds:[]};
 }

 if(/三水钓鱼巡礼|三水巡礼|钓鱼巡礼/.test(q)){
  if(n.id!=="xi")return {reply:"汐舟在带旅人进行三水钓鱼巡礼，可以到他身边了解实际的三处钓点。",evidenceIds:[]};
  const v=fishTourView(w);return {reply:v.complete?"记得！你亲自完成了三处钓鱼，池塘的星池银鱼、码头与芦苇滩的月湾鲈鱼。我已经为你颁发三水巡礼纪念。":v.status==="available"?"先来找我接取吧！池塘、码头与涨潮的芦苇滩各收一次指定鱼获。":"你已实际完成 "+v.count+"/3 处钓鱼。"+(v.status==="ready"?"来找我领取巡礼纪念吧！":"还需："+v.entries.filter(r=>!r.record).map(r=>FISHING[r.spot].name+"的"+ITEMS[r.item].name).join("、")+"。"),evidenceIds:v.complete?[v.complete.eventId,...v.complete.evidenceIds]:v.records.map(r=>r.eventId)};
 }
 if(nightRestQuery(q)){
  const v=residentNightRestView(w,n),askLast=/昨晚/.test(q),r=askLast?v.last:v.current||v.last;
  if(!r||!r.observed)return {reply:"我还没有这段夜间的实际休息记录。夜间22:00到次日06:00，只记录真正归家且停留休息的时段。",evidenceIds:[]};
  return {reply:"第"+(r.day+1)+"天夜间，"+(r.complete?"完整观测": "目前仅观测到")+(r.observed/60)+"小时；我实际在"+MAP_CONFIG.places[n.home].name+"休息了"+(r.minutes/60)+"小时，最长连续"+(r.longest/60)+"小时。"+(!r.complete?"未观察的时间不能判断是否休息。":""),evidenceIds:[]};
 }
 if(/四季星图|星图观测|星图观星纪念/.test(q)){
  if(n.id!=="ye")return {reply:"夜铃熟悉观星台四季星图。晴朗夜晚可以前往观星台辨认小镇虚构星座。",evidenceIds:[]};
  const v=starChartView(w);
  return {reply:"观星台的星图只在晴夜出现，每季有一幅小镇虚构图案。你的观察册已收录 "+v.count+"/4 幅。"+(v.history.length?"你亲自辨认过："+v.history.map(r=>STAR_CHARTS.find(s=>s.id===r.id).title).join("、")+"。":"待晴夜再去观星台吧。"),evidenceIds:v.history.map(r=>r.eventId)};
 }

 if(/工具回访|工坊回访|维修反馈/.test(q)){
  const rows=workshopFollowupHistory(w).filter(r=>n.id==="shi"||r.npcId===n.id);
  return {reply:rows.length?rows.map(r=>clockDisplay(r.at)+"，"+(n.id==="shi"?w.npcs.find(x=>x.id===r.npcId)?.name+"告诉我":"我告诉砾石")+"：修好的"+WORKSHOP_REPAIRS[r.npcId].tool+"已经在实际职业工作中用过了。").join(" "):"尚无实际工具回访交流。需要先交接、实际使用，再与砾石自然相遇后谈起。",evidenceIds:rows.map(r=>r.eventId)};
 }
 if(/代售反馈|面包反馈|面包售后/.test(q)){
  const rows=["lan","mi"].includes(n.id)?cafeFeedbackHistory(w):[];
  return {reply:rows.length?rows.map(r=>clockDisplay(r.at)+"，"+(n.id==="lan"?"我询问蜜芽送到咖啡馆的面包是否售出，她告诉我":"我告诉蓝团，")+w.npcs.find(x=>x.id===r.buyerId).name+"已实际购买并食用这份面包。").join(" "):"尚无实际面包代售反馈会话。",evidenceIds:rows.map(r=>r.eventId)};
 }
 if(/工坊修理|修好的工具|修理记录|修理工具/.test(q)){
  const rows=workshopRepairHistory(w).filter(r=>n.id==="shi"||r.npcId===n.id);
  if(!rows.length)return {reply:"我还没有实际工坊修理交接的记录。砾石会在工作后与邻居真正见面时归还工具。",evidenceIds:[]};
  return {reply:rows.map(r=>clockDisplay(r.handoff.at)+"，"+(n.id==="shi"?"我把修好的"+WORKSHOP_REPAIRS[r.npcId].tool+"交给了"+w.npcs.find(x=>x.id===r.npcId)?.name:"砾石把修好的"+WORKSHOP_REPAIRS[r.npcId].tool+"交给了我")+"。"+(r.use?clockDisplay(r.use.at)+"，"+(n.id==="shi"?"对方":"我")+"已在实际职业工作中使用。":"尚未记录交接后的职业工作。")).join(" "),evidenceIds:rows.flatMap(r=>[r.handoff.eventId,...(r.use?[r.use.eventId]:[])])};
 }

 if(residentAtlasQuery(q)){
  const rows=n.id==="ye"?residentAtlasHistory(w):[];
  return {reply:n.id!=="ye"?"共绘星图注记是夜铃的独立研读，请问她本人。":rows.length?rows.map(r=>clockDisplay(r.at)+"，我在观星台研读了半小时。"+residentAtlasNote(r)).join(" "):"我还没有实际完成公共星图注记。必须等两位旅人完成展板，并且我已有独立星谱，再在观星台实际停留研读半小时。",evidenceIds:rows.map(r=>r.eventId)};
 }
 if(/星谱对读|共同星谱|对读星图/.test(q)){
  const rows=n.id==="ye"?starReadingHistory(w):[];
  return {reply:rows.length?rows.map(r=>clockDisplay(r.at)+"，我与你在观星台对读了「"+STAR_CHARTS.find(s=>s.id===r.id).title+"」的两份实际星谱。").join(" "):"尚无你与夜铃实际星谱对读的记录。",evidenceIds:rows.map(r=>r.eventId)};
 }
 if(/夜铃星谱|观星笔记|星图夜记|星谱记录/.test(q)){
  const rows=n.id==="ye"?residentStarNotebook(w):[];
  return {reply:n.id!=="ye"?"夜铃会在晴朗夜晚实际于观星台研读星图，那里可以查看她自己的星谱。":rows.length?rows.map(r=>clockDisplay(r.at)+"，我在观星台连续研读半小时，记录了《"+STAR_CHARTS.find(s=>s.id===r.id).title+"》星图。").join(" "):"我还没有实际完成晴夜观星记录，等到晴朗夜晚在观星台研读吧。",evidenceIds:rows.map(r=>r.eventId)};
 }
 if(/画展感想|画作反馈|艺术交流|对.*画.*感想|谁.*画.*建议/.test(q)){
  const rows=artistFeedbackHistory(w).filter(r=>n.id==="hui"||r.npcId===n.id);
  return {reply:rows.length?rows.map(r=>clockDisplay(r.at)+"，"+(n.id==="hui"?w.npcs.find(v=>v.id===r.npcId)?.name+"告诉我："+r.lines[0].text:"我对绘溪说："+r.lines[0].text)).join(" "):"我们还没有实际发生的画展感想交流记录。",evidenceIds:rows.map(r=>r.eventId)};
 }
 if(/看过.*画|观画经历|居民观画|画廊访客/.test(q)){
  const exhibits=artistExhibitHistory(w),visits=n.id==="hui"?(w.npcs||[]).flatMap(v=>residentArtVisits(w,v,exhibits)):residentArtVisits(w,n,exhibits);
  if(!visits.length)return {reply:n.id==="hui"?"画廊目前还没有居民实际观画的记录。":"我还没有实际到集市观看展画的记录。",evidenceIds:[]};
  return {reply:visits.map(r=>clockDisplay(r.at)+"，"+(n.id==="hui"?"画廊记录："+w.npcs.find(v=>v.id===r.npcId)?.name:"我")+"在晨曦集市观赏了《"+ARTIST_LANDSCAPES[r.place].title+"》。").join(" "),evidenceIds:visits.map(r=>r.eventId)};
 }
 if(/集市画展|集市画廊|现场观画|展画纪念/.test(q)){
  if(n.id!=="hui")return {reply:"绘溪会亲自在晨曦集市布置已经完成的画作，可以去地标详情查看实际展画。",evidenceIds:[]};
  const v=artistExhibitView(w);
  return {reply:v.entries.length?"我已在晨曦集市展出："+v.entries.map(r=>"《"+r.title+"》").join("、")+"。"+(v.history.length?"你的现场观画纪念记录了 "+v.count+" 幅。":"你可以到集市现场观赏并收录自己的纪念。"):"我还没有到集市展出实际完成的画作，等下次晴朗或多云白天休闲时再布置吧。",evidenceIds:[...v.entries.map(r=>r.eventId),...v.history.map(r=>r.eventId)]};
 }
 if(/写生画册|写生草图|画室作品|风景画册|绘溪的画/.test(q)){
  if(n.id!=="hui")return {reply:"绘溪会在实地写生后到彩云画室创作，可以去看看她的画册。",evidenceIds:[]};
  const rows=artistGallery(w,n),done=rows.filter(r=>r.painting),pending=rows.filter(r=>!r.painting);
  return {reply:[done.length?"我已经在彩云画室完成："+done.map(r=>"《"+r.title+"》（"+PLACES[r.place].name+"实地写生）").join("、")+"。":"我还没有完成实地写生后的画作。",pending.length?"我还收集了"+pending.map(r=>"《"+r.title+"》的草图").join("、")+"，等待下次完成画室工作。":""].join(""),evidenceIds:[...done.map(r=>r.painting.eventId),...pending.map(r=>r.study.eventId)]};
 }

 if(/潮汐实践课|潮岸学徒/.test(q)){
  if(n.id!=="xi")return {reply:"汐舟在小镇教旅人辨识游戏内的潮汐，可以去找他。",evidenceIds:[]};
  const v=tideLessonView(w);
  return v.complete?{reply:"记得！我们实际核对了退潮拾贝和涨潮抛竿，"+clockDisplay(v.complete.at)+"完成潮汐实践课。",evidenceIds:[v.complete.eventId]}:{reply:"我们已完成 "+v.count+"/2 次潮汐实践。等我在码头工作或停下休闲时，来一起核对两种潮相吧。",evidenceIds:[]};
 }

 if(/职业访学|访学报告/.test(q)){
  if(n.id!=="cheng")return {reply:"橙璃会和旅人整理真实职业见闻，可以去找她。",evidenceIds:[]};
  const v=professionReportView(w);
  return {reply:v.record?"记得！"+clockDisplay(v.record.at)+"，我们在"+PLACES[v.record.placeId].name+"完成了职业访学。"+professionReportReply(v):"先亲自收录三位不同居民的真实职业见闻，再等我空闲时来一起整理吧。",evidenceIds:v.record?[v.record.eventId]:[]};
 }
 if(/果园气象分享|听过.*果园气象|果园气象见闻/.test(q)){
  const rows=orchardWeatherShares(w).filter(r=>n.id==="qing"||r.listenerId===n.id);
  return {reply:rows.length?rows.map(r=>clockDisplay(r.at)+"，"+(n.id==="qing"?"我向"+w.npcs.find(x=>x.id===r.listenerId).name+"分享亲自观察的":"青禾向我分享她亲自观察的")+ORCHARD_WEATHER.find(s=>s.id===r.weather).name+"。"+(n.id==="qing"?"":"这是听闻，不是我亲眼见过。")).join(" "):"目前没有实际果园气象分享会话。",evidenceIds:rows.map(r=>r.eventId)};
 }
 if(/果园气象|果园天气笔记|果园观察牌/.test(q)){
  const rows=n.id==="qing"?orchardWeatherHistory(w):[];
  return rows.length?{reply:"我在完成职业活动后，亲自在果园观察过这些天气："+rows.map(r=>clockDisplay(r.at)+"，"+ORCHARD_WEATHER.find(s=>s.id===r.weather).note).join(" ")+" 这些是实际记录，不是预报。",evidenceIds:rows.map(r=>r.eventId)}:{reply:n.id==="qing"?"目前还没有真实果园气象笔记。可以在晨露果园开放观察牌，等我实际完成工作后观察。":"青禾会在晨露果园记录气象。",evidenceIds:[]};
 }
 if(/镇报读书会|一起讨论.*镇报/.test(q)){
  const v=libraryNewsDiscussionView(w,n),r=v?.record;
  return r?{reply:"记得！"+clockDisplay(r.at)+"，我们在月影图书馆交流了这条报道："+postalBulletinHeadline(w,v.note.fact)+" 这是报纸记载，不是我亲眼目击。",evidenceIds:[r.eventId,r.readerEventId]}:{reply:"我们还没有实际完成镇报读书会。等我读过镇报并在图书馆空闲阅读时，再来交流吧。",evidenceIds:[]};
 }
 if(/阅读交流|一起聊过.*书/.test(q)){
  if(n.id!=="bai")return {reply:"白曦在月影图书馆负责阅读交流，可以去找她。",evidenceIds:[]};
  const books=libraryTrailView(w).books.filter(b=>b.discussion);
  return {reply:books.length?books.map(b=>clockDisplay(b.discussion.at)+"，我们聊过《"+b.title+"》。"+b.discussionTopic.reply).join(" "):"我们还没有实地阅读后的交流记录。归还阅读护照的书后，等我在图书馆时来聊吧。",evidenceIds:books.map(b=>b.discussion.eventId)};
 }
 if(/爱好交流|一起聊过爱好/.test(q)){
  const v=hobbyCompanionView(w,n),r=v?.record;
  return {reply:r?"记得！"+clockDisplay(r.at)+"，我们在"+PLACES[r.place].name+"聊起我的爱好。你问："+v.question+" 我回答："+v.reply:"我们还没有记录过实际爱好交流。等我真正抵达休闲地点后，可以走近我聊聊。",evidenceIds:r?[r.eventId]:[]};
 }
 if(/图书馆读报|阅读镇报|读过.*镇报|读报笔记/.test(q)){
  const r=residentLibraryNews(w,n);
  return r?{reply:clockDisplay(r.at)+"，我在月影图书馆实地阅读半小时，从星灯镇报读到："+postalBulletinHeadline(w,r.fact)+" 这是报纸上的消息，不代表我亲眼见过。",evidenceIds:[r.eventId]}:{reply:"我还没有在图书馆实地读报的可核实记录。可以到邮局阅览小邮发行的镇报。",evidenceIds:[]};
 }
 if(/听过.*镇报|聊过.*镇报|分享.*镇报|镇报消息/.test(q)){
  const rows=residentBulletinShares(w,n);
  if(!rows.length)return {reply:n.id==="post"?"我还没有近期和其他居民分享镇报消息的实地会话记录。":"我还没有听小邮分享镇报的近期实际会话记录。可以到邮局阅读公开镇报。",evidenceIds:[]};
  return {reply:rows.map(r=>clockDisplay(r.at)+"，"+(r.role==="speaker"?"我把镇报消息讲给了"+w.npcs.find(x=>x.id===r.listenerId).name:"我听小邮分享了镇报消息")+"："+postalBulletinHeadline(w,r.fact)).join(" ")+" 这是交流报纸记载，不代表亲眼见到。",evidenceIds:rows.map(r=>r.eventId)};
 }
 if(/星灯镇报|小镇新闻|今日镇报/.test(q)){
  const r=postalBulletinHistory(w)[0];
  if(n.id!=="post")return {reply:"小邮整理并发行星灯镇报，可以去星光邮局阅读。",evidenceIds:[]};
  if(!r)return {reply:"还没有本镇第一期镇报。等我真正完成两站邮路后，才会整理当天的实际消息。",evidenceIds:[]};
  return {reply:"最新一期是"+clockDisplay(r.at)+"，我实际完成了"+r.stops.map(s=>PLACES[s.place].name).join("和")+"的邮路后，整理了记录。"+(r.highlights.length?r.highlights.map(h=>(h.carry?clockDisplay(h.at)+" ":"")+postalBulletinHeadline(w,h)).join(" "):"本期只有邮路记录。"),evidenceIds:[r.eventId]};
 }

 if(/爱心餐架/.test(q)&&/记得|吃过|用餐|取用|收到|餐食/.test(q)){
  const rows=residentPantryMeals(w,n).slice(0,3);
  return rows.length?{reply:rows.map(r=>clockDisplay(r.at)+"，我在咖啡馆实际吃了旅人匿名捐赠的"+ITEMS[r.item].name+"，恢复"+r.gain+"饱腹。").join(" "),evidenceIds:rows.map(r=>r.eventId)}:{reply:"我没有亲自在爱心餐架取食的可核实记录。听其他居民讲起餐架，不代表我自己吃过。",evidenceIds:[]};
 }

 if(/萤火(?:夜舞|虫|时光)/.test(q)&&/亲眼|见过|看见|看到|看过|记得/.test(q)){
  const r=residentFireflyHistory(n)[0];return r?{reply:clockDisplay(r.at)+"，我在萤火花园实际停留半小时，亲眼看到了金绿色的萤火夜舞。",evidenceIds:[r.eventId]}:{reply:"我还没有亲眼见到萤火夜舞的记录。春夏晴天或多云的19:00–22:00前，可以到萤火花园看看。",evidenceIds:[]};
 }

 if(/水族(?:馆|展柜)/.test(q)&&/亲眼|见过|看见|看到|看过|记得/.test(q)){
  const rows=residentAquariumHistory(w,n).slice(0,3);
  return rows.length?{reply:rows.map(r=>clockDisplay(r.at)+"，我在月湾码头亲眼看到了"+ITEMS[r.item].name+"。").join(" "),evidenceIds:rows.map(r=>r.eventId)}:{reply:"我还没有亲眼观察水族展柜的可核实记录，不能把鱼的入驻当成我的亲身经历。",evidenceIds:[]};
 }

 if(/星灯连线|三子棋/.test(q)&&/记得|上次|谁赢|结果|赢了/.test(q)){
  const m=n.memory.filter(m=>m.type==="starLink"&&m.sourceSnapshot?.eventId===m.eventId).sort((a,b)=>b.eventId-a.eventId)[0];
  return m?{reply:"我记得！"+clockDisplay(m.at)+"，"+m.text,evidenceIds:[m.eventId]}:{reply:"我还没有和你完成星灯连线的可核实记录。"};
 }
 const past=pastRecallContext(w,n,q);
 if(past){
  if(past.journalOnly)return past.records.length?{reply:"第 "+(past.day+1)+" 天的日记记录了："+past.records.map(r=>r.text).join(" "),evidenceIds:past.records.map(r=>r.eventId)}:{reply:"我没有这一天可核实的生活日记，不能补写没有记录的经历。",evidenceIds:[]};
  const scope={activity:"生活活动",places:"实际到达地点",social:"与其他居民实际交流",meal:"实际用餐"}[past.intent];
  if(past.unavailable)return {reply:"小镇没有这个游戏日的已发生生活记录。",evidenceIds:[]};
  const prefix=past.label.startsWith("第")?past.label:past.label+"（第"+(past.day+1)+"天）";
  if(!past.records.length)return {reply:prefix+"没有保留可核实的"+scope+"记录，不能把今天的安排或其他日期的经历当成当天事实。",evidenceIds:[]};
  return {reply:prefix+"我记下的"+scope+"："+past.records.map(r=>clockDisplay(r.at)+"，"+(r.archived?"生活日记："+r.text:"我"+r.text+"。")).join(" ")+" 这些是保留的记录，不代表当天的全部经历。",evidenceIds:past.records.map(r=>r.eventId)};
 }
 const today=todayRecallContext(w,n,q);
 if(today){
  const scope={activity:"生活活动",places:"实际到达地点",social:"与其他居民实际交流",meal:"实际用餐"}[today.intent];
  if(!today.records.length)return {reply:"我今天还没有可核实的"+scope+"记录。当前计划或之前聊过的话不能算作今天的经历。",evidenceIds:[]};
  return {reply:"我今天保留的"+scope+"记录有："+today.records.map(r=>clockDisplay(r.at)+"，我"+r.text+"。").join(" ")+" 这只是目前保留的真实记录。",evidenceIds:today.records.map(r=>r.eventId)};
 }

 if(/^(?:你)?(?:还)?(?:记得)?(?:我送的信|我送过的信|我送给你的信|我送来的信|志愿邮差送来的信|志愿邮差送信)(?:吗|是什么)?[？?。!！]*$/.test(q)){
  const r=courierView(w).records.find(r=>COURIER_LETTERS.find(l=>l.id===r.id)?.npc===n.id),m=r&&n.memory.find(m=>m.type==="courier"&&m.eventId===r.deliverEventId&&m.courierId===r.id);
  return m?{reply:"我记得！"+clockDisplay(m.at)+"，"+m.text,evidenceIds:[m.eventId]}:{reply:"我还没有你亲手送达星光邮局密封信的可核实记录。"};
 }
 if(isChronicleQuery(q)){
  const count=chronicleChapters(w).filter(c=>c.status==="published").length,deliveries=cafeChronicleHistory(w).length;
  return {reply:"月影图书馆的「月影镇志」目前有 "+count+"/3 页月湾灯道见闻、"+deliveries+" 次已实际送达的面包供货纪事。靠近图书馆即可阅览。每页署名实际目击者，不能把档案当作我自己的亲身经历。"};
 }
 if(isFriendshipMomentQuery(q)){
  const v=friendshipMomentView(w,n),m=friendshipMomentMemories(n,q)[0];
  return v?.record&&m?.eventId===v.record.eventId?{reply:"我记得！"+clockDisplay(m.at)+"，"+m.text,evidenceIds:[m.eventId]}:{reply:"我们还没有可核实的友谊小聚记录。读过对应的友谊来信后，可以在我实际停下休闲时见面。",evidenceIds:[]};
 }
 if(isWindflowerGiftQuery(q)){
  const m=windflowerGiftMemories(n)[0];
  return m?{reply:"我记得！"+clockDisplay(m.at)+"，"+m.text,evidenceIds:[m.eventId]}:{reply:"我还没有收到你赠送风铃花的实际记录。你可以把成熟的风铃花带到居民附近赠送。",evidenceIds:[]};
 }
 if(isSoupStoryQuery(q)){
  if(n.id!==SOUP_STORY.npc)return {reply:"那是蓝团的暖汤故事，我没有亲自负责委托。"};
  const v=soupStoryView(w),m=retrieve(n,q).find(m=>m.type==="story"&&m.storyId===v.id&&m.storyStatus===(v.status==="complete"?"complete":"accepted"));
  return {reply:v.status==="complete"?"我记得！你亲手制作了暖湾鱼汤，"+v.recipientName+"真实用餐恢复了 "+v.gain+" 饱腹。谢谢你照顾邻居。":v.status==="shared"?"你已经实际分享过暖汤，欢迎回来完成故事。":v.status==="cooked"?(v.pantryState==="waiting"?"你已把暖汤放在爱心餐架上，等居民真正享用后再来告诉我。":"暖汤已经做好，可以直接分享给饥饿居民，或存入爱心餐架等候实际取用。"):v.status==="accepted"?"先钓一条星池银鱼、收获一根日光萝卜，然后熬制暖湾鱼汤。":"欢迎来找我接取暖汤故事。",evidenceIds:m?[m.eventId]:[]};
 }
 if(isForestStoryQuery(q)){
  if(n.id!==FOREST_STORY.npc)return {reply:"那是青禾的林间育种计划，我没有参与调查，可以去问青禾。"};
  const v=forestStoryView(w),m=retrieve(n,q).find(m=>m.type==="story"&&m.storyId===v.id&&m.storyStatus===(v.status==="complete"?"complete":"accepted")),ids=m?[m.eventId]:[];
  return {reply:v.status==="complete"?"我记得你带回松泉晨光、林间风铃的真实记录与风铃藤丝。风铃花种子已经为你解锁，可以去农田播种。":v.status==="accepted"?"我们的育种调查已记录 "+v.count+"/2 页东境景象，还需要一份背包中的风铃藤丝。":"我们还没开始林间育种计划，欢迎来果园找我。",evidenceIds:ids};
 }
 if(isCoastExperienceQuery(q)){
  const records=coastExperienceMemories(n,q);
  return records.length?{reply:records.map(m=>clockDisplay(m.at)+"，"+m.text).join(" "),evidenceIds:records.map(m=>m.eventId)}:{reply:"我还没有这处南境潮岸的实际休闲见闻，不会把日程计划当成亲身经历。",evidenceIds:[]};
 }
 if(isForestExperienceQuery(q)){
  const history=residentForestHistory(n).filter(r=>forestQueryMatches(r.place,q)&&n.memory.some(m=>m.type==="forestVisit"&&m.eventId===r.eventId&&m.sourceSnapshot?.eventId===r.eventId));
  return history.length?{reply:history.map(r=>clockDisplay(r.at)+"，我在"+PLACES[r.place].name+"实际休闲了半小时，记录了"+(r.place==="spring"?"松泉与树影":"林间风铃")+"。").join(" "),evidenceIds:history.map(r=>r.eventId)}:{reply:"我还没有这部分东境森林的实际休闲见闻记录，不会把计划当成亲历。",evidenceIds:[]};
 }
 if(/果园直售|果园星莓摊/.test(q)&&/怎么|如何|哪里|在哪/.test(q))return {reply:"青禾完成当天果园工作、实际停驻果园且库存有余时，到晨露果园3格内可支付4星币购买1份，每镇每日一次，保留2份供货原料。"};
 if(/面包直售|面包坊直售/.test(q)&&/怎么|如何|哪里|在哪/.test(q))return {reply:"蜜芽实际完成当天工作、在面包坊且居民库存有余时，支付3游戏星币购买1份，每镇每日一次，至少保留6份给居民及代运，若居民正前往采购则保留7份。常驻商店仍以3星币独立购买。"};
 if(isBakeryRetailQuery(q)){
  const m=bakeryRetailMemories(n)[0];return m?{reply:"我记得！"+clockDisplay(m.at)+"，"+m.text,evidenceIds:[m.eventId]}:{reply:"我没有亲自完成面包直售的真实记录，不能把烘焙或居民采购当作旅人购买。",evidenceIds:[]};
 }
 if(isOrchardRetailQuery(q)){
  const m=orchardRetailMemories(n)[0];
  return m?{reply:"我记得！"+clockDisplay(m.at)+"，"+m.text,evidenceIds:[m.eventId]}:{reply:"我没有亲自完成果园直售的真实记录，不能把采收或送货当作旅人购买。",evidenceIds:[]};
 }
 if(isGardenSightQuery(q)){
  const rows=gardenSightMemories(n,q).slice(0,3);
  return rows.length?{reply:rows.map(m=>clockDisplay(m.at)+"，"+m.text).join(" "),evidenceIds:rows.map(m=>m.eventId)}:{reply:"我没有这类公共花圃的亲眼见闻记录；不能把其他旅人的活动或花圃计划当成我的亲历。",evidenceIds:[]};
 }
 if(/公共(?:星莓)?花圃|共耕花圃/.test(q)&&/怎么|如何|在哪|哪里/.test(q))return {reply:"在共享小镇星灯广场东侧，一位旅人付4游戏星币播种，另一位旅人浇水，90游戏分钟后成熟并采收到互助篮。"};
 if(isTrailSightQuery(q)){
  if(/怎么(?:做|制作|建|捐)|如何(?:制作|建|获得|捐)|在哪里制作|配方/.test(q))return {reply:"在银杏公园拾取落枝、月湾码头拾取圆石，带各1份到齿轮工坊制作拾光灯。可以在协作栏前往空灯位捐建，建成后永久保留。"};
  if(/(?:建设进度|建了几盏|全部建成|建好了吗|完工了吗)/.test(q)){const count=Object.keys(TRAIL_SLOTS).filter(id=>trailRecord(w,id)).length;return {reply:"当前世界的月湾灯道已建成 "+count+"/3 个灯位。这个进度来自小镇建设记录，并不代表我亲眼看见了每一盏灯。"}}
  const history=residentTrailHistory(w,n).filter(r=>trailQueryMatches(r.slot,r.phase,q)&&n.memory.some(m=>m.type==="trailSight"&&m.eventId===r.eventId&&m.sourceSnapshot?.eventId===r.eventId&&m.evidenceIds?.includes(r.buildEventId)));
  if(!history.length)return {reply:"我还没有这部分月湾灯道的亲眼见闻记录，不能把建成的灯说成自己亲历。"};
  return {reply:history.slice(0,3).map(r=>clockDisplay(r.at)+(r.step?"经过":"在附近活动时")+"，我看见了"+TRAIL_SLOTS[r.slot].name+"的"+(r.phase==="night"?"拾光灯蓝色光晕":"拾光灯")+"。").join(" "),evidenceIds:history.slice(0,3).map(r=>r.eventId)};
 }
 const current=()=>{
  const forecast=routineForecastContext(w,n,q),base="你好，"+w.player.name+"！我现在"+(n.destination?"正前往"+PLACES[n.destination].name:"在"+PLACES[n.location].name+"，"+({read:"正在阅读",work:"正在工作",rest:"正在休息",socialize:"正在交流",wander:"正在散步",walk:"正在走动"}[n.action]||"暂时停留"))+"。";
  if(!forecast)return {reply:base+"接下来的安排是："+n.goal+"。"};
  const fmt=r=>clockDisplay(r.from).replace(/^第\d+天 /u,""),next=forecast.next,usualAction=r=>({read:"阅读",work:"工作",rest:"休息",socialize:"与朋友相处",wander:"散步"}[r.action]||"活动");
  const nextTime=Math.floor(next.from/1440)>Math.floor(w.minute/1440)?"明天 "+fmt(next):fmt(next);
  const goal=n.goal==="开始一天的新生活"?"接下来的安排还没确定。":"接下来的安排是："+n.goal+"。";
  return {reply:base+goal+"按通常日程，下一时段 "+nextTime+" 预计在"+next.placeName+usualAction(next)+"，可能随生活需求调整。"};
 };
 if(residentCurrentPlanQuery(q)||/你(?:现在|目前)?在(?:做|干|忙)什么|你(?:现在|目前)?在哪|你在哪里|你(?:现在|目前)?准备做什么|今天过得怎么样/.test(q))return current();
 if(/^(?:你)?(?:现在|目前|今天)?(?:的)?(?:心情(?:怎么样|如何|多少|好吗|不好吗)|开心吗|心情不好|为什么(?:心情不好|低落)|心情变化)[？?。!！]*$/.test(q)){
  const v=residentMoodView(w,n),r=v.last;
  return {reply:"我现在的小镇心情是 "+v.mood+"/100（"+v.label+"）。"+(v.factors.length?"目前"+v.factors.join("、")+"。":"目前体力、饱腹和社交需求比较平稳。")+(r?" 最近一次实际结算在"+clockDisplay(r.at)+"，心情 "+r.before+"→"+r.after+"，当时体力 "+r.energy+"、饱腹 "+r.satiety+"、社交 "+r.social+"。":" 还没有新的半小时心情结算记录。")+" 心情会在实际生活节拍中随需求逐渐改变。"};
 }
 if(/^(?:你)?(?:现在|目前)?(?:体力(?:怎么样|如何|多少)|累不累|累吗|在休整吗)[？?。!！]*$/.test(q))return {reply:"我现在的体力是 "+n.energy+"/100。"+(n.recovery?(n.destination?"正在前往":"正在")+" "+PLACES[n.recovery.place].name+" 休整，恢复到 "+RECOVERY_END+" 才继续今天的安排。":n.energy<RECOVERY_START?"有些累，接下来需要休息。":"目前没有紧急休整安排。")};
 if(/^(?:你)?(?:今天|今日)(?:的)?(?:工作(?:完成了吗|做完了吗|进展如何|怎么样)|职业活动(?:完成了吗|进展如何|怎么样))[？?。!！]*$/.test(q)){
  const v=professionView(w,n);if(v.postal&&!(v.complete&&v.postal.count<2)){const stops=v.postal.stops;return {reply:v.complete?"今天我在"+stops.map(s=>PLACES[s.place].name).join("和")+"各实际完成了半小时邮路工作。":"今天已实际完成 "+v.postal.count+"/2 个邮路站点"+(stops.length?"："+stops.map(s=>PLACES[s.place].name).join("、"):"")+"。",evidenceIds:[...stops.map(s=>s.eventId),...(v.complete?[v.eventId]:[])].filter(id=>n.memory.some(m=>m.eventId===id))};}return {reply:v.complete?"今天我在"+PLACES[v.place].name+"完成了连续一小时的"+v.label+"。":"今天的"+v.label+"目前记录了 "+v.minutes+"/60 分钟，还没有完成。",...(v.complete&&n.memory.some(m=>m.eventId===v.eventId)?{evidenceIds:[v.eventId]}:{})};
 }
 if(/^(?:你)?(?:现在|目前)?(?:饿不饿|饿吗|饿了吗|饱腹(?:值)?(?:多少|怎么样|如何)|吃饱了吗)[？?。!！]*$/.test(q)){
  const v=residentNeedView(n);return {reply:"我现在饱腹 "+v.satiety+"/100。"+(v.hungry?"有些饿；如果条件允许，我会买面包，或回家休息时吃每日简餐。":"现在还不需要着急找食物。")+(v.lastMeal?" 最近一次实际用餐是"+clockDisplay(v.lastMeal.at)+"，"+residentLastMealDescription(v.lastMeal)+"。":""),...(v.lastMeal&&n.memory.some(m=>m.eventId===v.lastMeal.eventId)?{evidenceIds:[v.lastMeal.eventId]}:{})};
 }
 if(harborNoteIntent(q))return harborNoteReply(w,n,q);
 if(/月湾午休|午休短谈|问候续谈/.test(q)){
  if(!HARBOR_BREAK_IDS.includes(n.id))return {reply:"月湾午休短谈是汐舟与夜铃的真实交流，请问他们本人。",evidenceIds:[]};
  const r=harborBreakHistory(w)[0];
  return r?{reply:clockDisplay(r.at)+"，我和"+(n.id==="xi"?"夜铃":"汐舟")+"在月湾码头实际停驻30分钟，延续了先前的问候。"+HARBOR_BREAK_LINES.join(" ")+"（短谈 #"+r.eventId+"，初次问候 #"+r.greetingId+"。）",evidenceIds:[r.eventId].filter(id=>n.memory.some(m=>m.eventId===id))}:{reply:"还没有已完成的月湾午休续谈记录，不能把同场或计划当成完成。",evidenceIds:[]};
 }
 if(/随身简餐|简餐袋/.test(q)){
  if(!PORTABLE_RATION_RESIDENTS.includes(n.id))return {reply:"随身简餐计划由汐舟、夜铃和绘溪试行，我没有自己的打包记录。",evidenceIds:[]};
  const pack=portableRationPack(w,n),meal=portableRationMeal(w,n);
  return {reply:(pack?"我今天在"+PLACES[pack.home].name+"实际打包了一份原有简餐，还没有吃。":"我现在没有尚未食用的当日随身简餐。")+(meal?" 最近一次实际食用是"+clockDisplay(meal.at)+"，在"+PLACES[meal.placeId].name+"，饱腹增加"+meal.gain+"。":" 尚无已食用随身简餐的凭证。"),evidenceIds:[pack?.packId,meal?.eventId].filter(id=>n.memory.some(m=>m.eventId===id))};
 }
 if(/^(?:你)?(?:今年|这次|刚刚|最近)?(?:参加过|参加了|参加)?(?:什么|哪场|哪些)?(?:四季节庆|节庆|花会|水岸会|炉边会|节日)(?:了吗|吗|怎么样|见闻|有哪些|去了没)?[？?。!！]*$/.test(q)){
  const year=climateAt(w.minute).year,history=residentFairHistory(n).filter(r=>climateAt(r.at).year===year);
  return {reply:history.length?"今年我实际参加过："+history.map(r=>SEASON_FAIRS.find(s=>s.id===r.id).name+"（"+clockDisplay(r.at)+"，现场休闲半小时）").join("、")+"。":"今年我还没有核实的节庆现场休闲记录。",evidenceIds:history.filter(r=>n.memory.some(m=>m.eventId===r.eventId)).map(r=>r.eventId).slice(0,3)};
 }
 if(/^(?:月湾)?水族(?:馆|展柜)(?:进度|怎么样|有几种鱼|完成了吗)?[？?。!！]*$/.test(q)){const v=aquariumView(w);return {reply:"当前小镇的月湾水族展柜已入驻 "+v.count+"/"+v.total+" 种鱼。"+(v.count?v.entries.filter(e=>e.record).map(e=>ITEMS[e.id].name).join("、")+"。":"还没有展品。")+"旅人可以自愿捐赠实际背包中的鱼获，每种仅需一条，不发额外星币。"};}
 if(/^(?:你)?(?:现在|目前)?(?:孤单吗|寂寞吗|想聊天吗|社交需求(?:如何|怎么样|多少)|社交满足(?:度)?(?:如何|怎么样|多少))[？?。!！]*$/.test(q)){
  const v=residentSocialView(n),other=v.lastSocial&&w.npcs.find(a=>a.id===v.lastSocial.otherId);return {reply:"我现在的社交满足度是 "+v.level+"/100。"+(v.needsCompany?"有些想和邻居聊聊天，等双方空闲且路线合适再见面。":"现在不急着找人交流。")+(v.lastSocial?.kind==="traveler"?" 最近一次实际交流是"+clockDisplay(v.lastSocial.at)+"与一位旅人互相问候。":other?" 最近一次实际交流是"+clockDisplay(v.lastSocial.at)+"和"+other.name+(v.lastSocial.kind==="harborNote"?"通过码头留言簿交流。":v.lastSocial.kind==="greeting"?"互相问好。":"聊天。"):""),...(v.lastSocial&&n.memory.some(m=>m.eventId===v.lastSocial.eventId)?{evidenceIds:[v.lastSocial.eventId]}:{})};
 }
 if(/^(?:你的?)?(?:目前|现在)?(?:生活目标|三日目标|长期目标|最近的目标|有什么目标)(?:是什么|完成了吗|进度如何|怎么样)?[？?。!！]*$/.test(q)){
  const v=residentAspiration(w,n);if(!v)return {reply:"我还没有开始新的三日生活目标。"};
  const ids=v.completedEventId&&n.memory.some(m=>m.eventId===v.completedEventId)?[v.completedEventId]:[];
  return {reply:"我的三日生活目标是「"+v.title+"」，"+(v.complete?"已经通过真实生活活动完成。":"实际完成 "+v.progress.length+"/"+v.target+" 天，还在努力。"),evidenceIds:ids};
 }
 if(/^(?:你的?)?(?:最近|今天)?(?:爱好|休闲爱好|休闲活动)(?:是什么|做了什么|完成了吗|怎么样)?[？?。!！]*$/.test(q)){
  const v=hobbyView(w,n);if(!v)return {reply:"我暂时没有专属休闲爱好记录。"};
  const ids=v.last&&n.memory.some(m=>m.eventId===v.last.eventId)?[v.last.eventId]:[];
  return {reply:"我喜欢"+v.label+"。"+(v.last?"最近一次实际休闲是在"+PLACES[v.last.place].name+"，"+clockDisplay(v.last.at)+"。":"目前还没有实际完成爱好的记录。"),evidenceIds:ids};
 }
 const diaryQuery=q.match(/^(?:你)?(?:昨天(?:的)?(?:日记|做了什么|经历了什么)|第([1-9][0-9]{0,5})天(?:的)?日记)[？?。!！]*$/);
 if(diaryQuery){
  const day=diaryQuery[1]?Number(diaryQuery[1])-1:Math.floor(w.minute/1440)-1,diary=diaryHistory(n).find(d=>d.day===day);
  if(!diary)return {reply:"我没有这一天可核实的生活日记，不能补写没有记录的经历。"};
  return {reply:"第 "+(day+1)+" 天的日记记录了："+diary.facts.map(f=>f.text).join(" "),evidenceIds:diary.facts.map(f=>f.eventId)};
 }
 if(/^(?:你)?(?:现在|目前)?(?:有多少星币|有多少钱|钱包余额|今天赚了多少钱|今天工资多少)[？?。!！]*$/.test(q)){
  const m=residentMarketView(n);return {reply:"我的居民钱包里有 "+m.coins+" 星币。"+(m.lastWageDay===Math.floor(w.minute/1440)?"今天实际获得职业补贴 "+m.lastWage+" 星币。":"今天还没有获得职业补贴。")+(n.id==="mi"?"居民专用面包库存 "+m.bread+" 份，星莓原料 "+m.berries+" 份。":n.id==="qing"?"居民专用星莓库存 "+m.berries+" 份。":"")+" 这与你的玩家钱包独立。"};
 }
 if(/邮局.{0,6}(?:在哪|哪里|怎么走)/.test(q))return {reply:"星光邮局位于小镇东区，在探索地点选「星光邮局」前往即可。"};
 if(/回信|回应.{0,6}来信|当面.{0,6}来信/.test(q)){
  const letters=mailView(w).letters.filter(l=>l.sender===n.id&&Object.hasOwn(MAIL_REPLIES,l.id)),l=letters.find(l=>l.record?.reply);
  if(l)return {reply:"我记得，你当面回应过我的「"+l.title+"」。"+MAIL_REPLIES[l.id].reply,evidenceIds:[l.record.reply.eventId]};
  if(letters.length)return {reply:"我没有收到可核实的当面回执。阅读我的纪念来信后，可以在我停下时走近回应。"};
 }
 if(/来信|信箱|信件|感谢信|欢迎信|便笺|寄.{0,4}信/.test(q)){
  const box=mailView(w);
  if(n.id==="post")return {reply:"这是小镇的游戏内信箱。现在有 "+box.ready+" 封待领取、"+box.unread+" 封未读信件，到星光邮局领取后就可以随时阅读。"};
  const letters=box.letters.filter(l=>l.sender===n.id&&l.status!=="locked");
  if(letters.length){const l=letters[0];return {reply:"我的来信是「"+l.title+"」，"+({ready:"已经可以到星光邮局领取。",unread:"你已经领取，还没有拆开阅览。",read:"你已经领取并阅读过，可以在信箱重温。"}[l.status])};}
  return {reply:"目前没有我寄给你的已解锁来信，可以到星光邮局看看。"};
 }
 if(/明天.{0,8}(天气|下雨|下雪)|明天会不会(下雨|下雪)/.test(q)){const c=climateForecast(w.minute)[1];return {reply:"明天是"+c.seasonName+"第 "+c.seasonDay+" 天，天气预报是"+c.weatherName+"。"}}
 if(/今天.{0,8}(天气|下雨|下雪)|现在.{0,8}(天气|季节)|什么季节|今天会不会(下雨|下雪)/.test(q)){const c=climateAt(w.minute);return {reply:"现在是"+c.seasonName+"第 "+c.seasonDay+" 天，今天是"+c.weatherName+"。"}}
 if(/明天.{0,8}委托|明日委托/.test(q)){
  const next=plannedDailyRequest(w,Math.floor(w.minute/1440)+1);
  if(!next)return {reply:"明天的 AI 委托还没有确认，午夜后可以查看任务栏。"};
  return {reply:"明天的委托是「"+next.name+"」，需要"+ITEMS[next.item].name+" ×1，午夜后才可接取。",...(next.npc===n.id&&n.memory.some(m=>m.eventId===next.planningEventId)?{evidenceIds:[next.planningEventId]}:{})};
 }
 if(/^(?:请问|你知道)?(?:今日委托|今天.{0,8}委托|有什么委托|你的委托是什么)[？?。!！]*$/.test(q)){
  const d=dailyView(w);return {reply:d?"今日委托是「"+d.name+"」，需要"+ITEMS[d.item].name+" ×1。你目前"+({available:"尚未接取",accepted:"已接取，尚未交付",complete:"已完成"}[d.status])+"。":"今天没有可查看的委托。"};
 }
 const relevant=retrieve(n,q);
 if(isHomeStoryQuery(q)){
  if(n.id!==HOME_STORY.npc)return {reply:"那是砾石的暖心小屋故事，我没有参与认证，可以去问砾石。"};
  const v=homeStoryView(w),m=relevant.find(m=>m.type==="story"&&m.storyId===v.id&&m.storyStatus===(v.status==="complete"?"complete":"accepted")),evidenceIds=m?[m.eventId]:[];
  if(v.status==="complete")return {reply:"我记得！你在布置好储藏箱和暖炉的小屋里冲泡了星莓茶，又带茶来找我。我给你的家园颁发了认证。",evidenceIds};
  if(v.status==="brewed")return {reply:"你已经在布置好的暖心小屋冲泡了茶，带一份星莓茶来找我吧。",evidenceIds};
  if(v.status==="accepted")return {reply:"先在小屋摆好储藏箱和暖炉料理台，再在家泡一杯星莓茶。",evidenceIds};
  return {reply:"我们还没有开始家园认证故事，可以来找我接取。"};
 }
 // A named commission (e.g. 读书会点心) must not be mistaken for
 // the book-delivery plot just because its name contains "书".
 if(/委托/.test(q)&&/交付|完成|送给|给过|还记得/.test(q)&&!isStoryQuery(q)){
  const matches=AI_DAILY_REQUESTS.filter(r=>q.includes(r.name)||q.includes(r.name.replace(/^.*?的/,""))||q.includes(ITEMS[r.item].name));
  if(matches.length){
   const m=relevant.find(m=>m.type==="daily"&&matches.some(r=>r.id===m.requestId));
   if(m)return {reply:"我记得这条委托记录："+sText(m.text,120),evidenceIds:[m.eventId]};
   const current=dailyView(w);
   if(current?.status==="complete"&&current.npc===n.id&&matches.some(r=>r.id===current.id))return {reply:"你已经完成了今天的「"+current.name+"」。"};
   return {reply:"我没有找到这项委托的实际交付记录，不能说你已经完成了。"};
  }
 }
 if(isPostcardQuery(q)){
  if(n.id!==POSTCARD_STORY.npc)return {reply:"那是绘溪的风景明信片，我没有亲历这个故事。你可以去问绘溪。"};
  const v=postcardView(w),m=relevant.find(m=>m.type==="story"&&m.storyId===v.id&&m.storyStatus===(v.status==="complete"?"complete":"accepted")),evidenceIds=m?[m.eventId]:[];
  if(v.status==="complete")return {reply:"我记得你把「"+v.selected.map(s=>s.title).join("」和「")+"」做成风景明信片与我分享了。那张小镇风景还留在我的画室。",evidenceIds};
  if(v.status==="drafted")return {reply:"你已经在画室制作了风景明信片，等你拿来和我分享。",evidenceIds};
  if(v.status==="accepted")return {reply:"我们约好了选两页自然观察。在彩云画室制作明信片，然后回来找我吧。",evidenceIds};
  return {reply:"我们还没一起制作风景明信片。欢迎来找我接取专属故事。"};
 }
 if(isStoryQuery(q)){
  if(n.id!==STORY.npc)return {reply:"那是夜铃的观星日记，我没有亲历这个故事。你可以去问夜铃。"};
  const st=storyView(w),m=relevant.find(m=>m.type==="story"&&m.storyId===STORY.id&&m.storyStatus===(st.status==="complete"?"complete":"accepted"));
  const evidenceIds=m?[m.eventId]:[];
  if(st.status==="complete")return {reply:"当然记得！你帮我把一朵月光花压进了观星日记，它还留在那里。这是我们的「夜铃的月光标本」故事。"+STORY.journal,evidenceIds};
  if(st.status==="pressed")return {reply:"你已经在观星台制作了月光花标本，还没有来告诉我。等你回来，我们一起写完日记。",evidenceIds};
  if(st.status==="accepted")return {reply:"我们约好了做月光花标本，但还没有完成。带一朵月光花去观星台压制吧。",evidenceIds};
  return {reply:"我还没有请你制作过那枚月光花标本。如果你愿意，可以来接取我的观星日记故事。"};
 }
 if(isBookQuery(q)){
  // This private player's authoritative quest state wins even if an old
  // memory has been rotated out. Never invent an event ID.
  const state=w.quest.status;
  const match=relevant.find(m=>bookStatus(m)===(state==="complete"?"complete":"accepted"));
  const evidenceIds=match?[match.eventId]:[];
  if(state==="complete")return {reply:n.id==="cheng"?"当然！你把白曦的《星光故事集》交给了我（橙璃），任务已经完成。":"你把白曦的《星光故事集》交给了橙璃，任务已经完成啦！",evidenceIds};
  if(state==="accepted")return {reply:"你已经接受了送书任务，但还没有交付。请把《星光故事集》交给橙璃。",evidenceIds};
  return {reply:"你还没有接取送书任务。可以先找到白曦，借出《星光故事集》，再交给橙璃。"};
 }
 if(relevant.length){
  const m=/交付|完成|送给|给过/.test(q)&&/委托/.test(q)?relevant.find(m=>m.type==="daily")||relevant[0]:relevant[0];
  if(m.type==="playerChat")return {reply:(playerChatIsQuestion(playerChatUtterance(m))?"你之前问过我：":"你之前告诉我：")+sText(playerChatUtterance(m),120)+"。这是之前的聊天，不代表事情已经发生。",evidenceIds:[m.eventId]};
  return {reply:"我记得这条记录："+sText(m.text,120),evidenceIds:[m.eventId]};
 }
 if(/记得|之前|上次|什么时候|什么|哪里|谁|怎么|有没有|发生/.test(q))return {reply:"我没有找到与你这个问题相关的记忆，暂时不能确定。"};
 return current();
}
