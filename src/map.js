// Fictional remote lantern signal: the receiving tower reads the three symbols in reverse.
const TOWER_SIGNAL_PATTERNS=Object.freeze([["星","月","浪"],["月","浪","星"],["浪","星","月"]].map(p=>Object.freeze(p)));
const TOWER_SIGNAL_GLYPHS=Object.freeze({"星":"✦","月":"☾","浪":"≈"});
// Shared tile geography. Existing v0.2 locations and walkable coordinates stay valid.
const MAP_CONFIG={
 width:76,height:52,
 bridges:[11,27,41,53,62],
 places:{
  plaza:{name:"星灯广场",x:12,y:10},library:{name:"月影图书馆",x:5,y:7},
  cafe:{name:"云朵咖啡馆",x:19,y:7},garden:{name:"萤火花园",x:18,y:15},
  cottage:{name:"居民小屋",x:5,y:15},pond:{name:"星海池塘",x:12,y:16},
  market:{name:"晨曦集市",x:29,y:8},workshop:{name:"齿轮工坊",x:36,y:8},
  bakery:{name:"蜜糖面包坊",x:28,y:15},orchard:{name:"晨露果园",x:36,y:18},
  park:{name:"银杏公园",x:6,y:25},harbor:{name:"月湾码头",x:17,y:25},
  observatory:{name:"观星台",x:32,y:28},
  atelier:{name:"彩云画室",x:44,y:8},postoffice:{name:"星光邮局",x:43,y:16},
  meadow:{name:"晨风花径",x:43,y:31},tea:{name:"林间茶亭",x:11,y:34},
  spring:{name:"松语泉",x:54,y:10},forest:{name:"风铃林地",x:54,y:29},
  lighthouse:{name:"星潮灯塔",x:22,y:38},reedbank:{name:"月影芦苇滩",x:44,y:38},
  flowerSlope:{name:"晴岚花坡",x:63,y:10},waveDeck:{name:"望涛木台",x:64,y:29},bayShelter:{name:"湾畔雨亭",x:26,y:25}
 },
 buildings:[
  [2,2,7,4,"#777fa9","#d2c5a6","月影图书馆","library"],
  [16,2,7,4,"#b37453","#e5c59b","云朵咖啡馆","cafe"],
  [2,11,6,3,"#9879a0","#e4d4b3","居民小屋","cottage"],
  [26,3,7,4,"#ba8458","#eed9a9","晨曦集市","market"],
  [34,3,5,4,"#536b81","#d2ba94","齿轮工坊","workshop"],
  [25,11,7,3,"#c57c63","#f4dab2","蜜糖面包坊","bakery"],
  [30,24,6,4,"#6d668c","#d3c6de","观星台","observatory"],
  [41,3,6,4,"#b46c97","#edd4bc","彩云画室","atelier"],
  [41,11,6,4,"#c99a54","#f2ddb0","星光邮局","postoffice"],
  [8,30,6,3,"#528271","#d6cb9b","林间茶亭","tea"],
  [21,36,3,2,"#b86d54","#f4e6c9","星潮灯塔","lighthouse"]
 ],
 river:[[1,21,10,22],[14,21,26,22],[30,21,40,22],[44,21,52,22],[56,21,61,22],[65,21,66,22],[67,21,74,22]],
 blocked:[[2,2,8,5],[16,2,22,5],[2,11,7,13],[10,15,14,15],
          [26,3,32,6],[34,3,38,6],[25,11,31,13],[30,24,35,27],
          [1,21,10,22],[14,21,26,22],[30,21,40,22],[44,21,52,22],[56,21,61,22],[65,21,66,22],
          [41,3,46,6],[41,11,46,14],[8,30,13,32],[53,6,56,8],[50,13,51,15],[57,11,58,15],[50,25,51,27],[56,26,57,28],[51,31,52,32],[21,36,23,37],[40,36,47,37],[1,40,66,40],[59,1,59,8],[59,12,59,20],[59,23,59,27],[59,32,59,39],
          // The old eastern edge stays closed except at two actual crossings.
          [67,1,67,9],[67,11,67,28],[67,30,67,40],[68,21,74,22],[68,40,70,40],[72,40,74,40],
          // One bridge to the southern island; the old coastline stays closed.
          [1,41,70,41],[72,41,74,41],[1,42,55,50]],
 roads:[[9,6,14,13],[2,7,38,8],[4,8,6,15],[18,8,20,15],[5,14,19,14],
        [15,15,19,15],[11,17,13,28],[5,19,37,20],[27,7,29,28],
        [35,8,36,20],[18,15,29,16],[3,25,29,26],[28,28,37,28],
        [5,19,7,25],[16,23,18,27],
        [39,7,48,8],[42,8,44,10],[39,9,48,10],[39,10,40,20],[47,10,48,20],
        [32,15,48,16],[42,15,44,20],[35,19,46,20],
        [41,20,43,23],[42,23,44,33],[36,28,44,29],[5,28,7,34],
        [5,33,44,34],[10,33,12,34],
        [48,7,52,8],[51,8,52,10],[52,10,55,10],[53,10,55,20],[53,20,55,24],
        [44,28,54,29],[53,24,55,29],[53,29,55,33],[55,33,58,34],[22,35,22,35],[10,35,12,38],[10,38,48,38],[44,35,48,35],[48,35,48,38],
        [56,10,64,10],[62,10,64,20],[62,20,64,24],[62,24,64,29],[56,29,65,29],[63,29,65,35],
        [65,10,72,10],[70,8,71,10],[65,29,72,29],[71,23,72,29],[71,30,71,31],[71,40,71,43]]
};
// Cosmetic public noticeboard placed on the eastern edge of the plaza.
const PUBLIC_PATROL_BOARD=Object.freeze({x:14,y:8});
// Original static street-lamp coordinates, shared between map art and
// lighting. They are cosmetic only and do not change passability.
const MAP_LAMPS=Object.freeze([[9,6],[14,6],[9,13],[14,13],[3,8],[22,8],[5,15],[18,14],[24,7],[29,10],[33,8],[28,18],[12,20],[28,20],[12,23],[28,23],[6,24],[17,24],[32,28],[44,8],[43,16],[42,20],[42,23],[43,31],[11,34],[62,10],[64,29]]);
function mapLightAnchors(tile=32){
 const f=tile/32,lamps=MAP_LAMPS.map(([x,y])=>({kind:"lamp",x:x*tile+15*f,y:y*tile+12.5*f,radius:45*f,w:8*f,h:7*f}));
 const windows=MAP_CONFIG.buildings.filter(b=>b[7]!=="lighthouse").flatMap(([x,y,w])=>[24,32*w-42].map(z=>({kind:"window",x:x*tile+(z+9)*f,y:y*tile+47.5*f,radius:32*f,w:12*f,h:11*f})));
 return [...lamps,...windows,{kind:"beacon",x:(22*32+16)*f,y:(36*32-8)*f,radius:92*f,w:16*f,h:12*f}];
}
function mapPassable(x,y){
 return Number.isInteger(x)&&Number.isInteger(y)&&x>=1&&x<=MAP_CONFIG.width-2&&y>=1&&y<=MAP_CONFIG.height-2&&!MAP_CONFIG.blocked.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d);
}
function patrolReportIntent(q){return /共同巡护|公共巡护|巡护公告/.test(String(q??""))}
// Only explicit, single static public-landmark questions qualify for free directions.
const MAP_DIRECTION_ALIASES=Object.freeze({plaza:"广场",library:"图书馆",cafe:"咖啡馆",garden:"花园",cottage:"小屋",pond:"池塘",market:"集市",workshop:"工坊",bakery:"面包坊",orchard:"果园",park:"公园",harbor:"码头",observatory:"观星台",atelier:"画室",postoffice:"邮局",meadow:"花径",tea:"茶亭",spring:"松语泉",forest:"林地",lighthouse:"灯塔",reedbank:"芦苇滩",flowerSlope:"花坡",waveDeck:"木台",bayShelter:"雨亭"});
function mapDirectionQuery(question){
 if(typeof question!=="string"||question.length>80)return null;
 const q=question.normalize("NFKC").replace(/\s+/gu,"").replace(/[?？。！!]+$/u,"").replace(/^(?:你好[,，]?)?(?:请问[,，]?)?/u,"");
 const match=/^问路[:：](.+)$/u.exec(q)||/^(?:从这里)?(?:怎么|如何)(?:去|到|前往)(.+)$/u.exec(q)||/^(.+?)(?:怎么走|怎么去|在哪里|在哪儿|在哪|在什么位置)$/u.exec(q);
 if(!match)return null;
 const ids=Object.entries(MAP_CONFIG.places).filter(([id,p])=>p.name===match[1]||MAP_DIRECTION_ALIASES[id]===match[1]).map(([id])=>id);
 return ids.length===1?ids[0]:null;
}
// Route guidance is derived from the already-computed legal path; no extra
// BFS is needed when the map preview updates after a real walking step.
function mapRouteGuidance(player,path){
 if(!Array.isArray(path)||!path.length||!mapPassable(player?.x,player?.y))return {first:null,bridge:null,bridgeIndex:-1};
 const first=path[0],dx=first.x-player.x,dy=first.y-player.y;
 if(Math.abs(dx)+Math.abs(dy)!==1)return {first:null,bridge:null,bridgeIndex:-1};
 const dir=dx>0?"东":dx<0?"西":dy>0?"南":"北";
 let steps=1;while(steps<path.length&&path[steps].x-path[steps-1].x===dx&&path[steps].y-path[steps-1].y===dy)steps++;
 const bridge=path.find(p=>(p.y===21||p.y===22)&&MAP_CONFIG.bridges.some(x=>p.x>=x&&p.x<x+3));
 const bridgeIndex=bridge?MAP_CONFIG.bridges.findIndex(x=>bridge.x>=x&&bridge.x<x+3):-1;
 return {first:{dir,steps},bridge:bridge?.x??null,bridgeIndex};
}
function mapDirectionAdvice(player,id){
 if(!Object.hasOwn(MAP_CONFIG.places,id))return null;
 const place=MAP_CONFIG.places[id],path=mapRoute(player,place);
 return {id,name:place.name,distance:path?.length??null,...mapRouteGuidance(player,path)};
}

// Shared shortest-path search. No straight-line fallback across blocked tiles.
function mapRoute(from,to,radius=0){
 if(!mapPassable(from?.x,from?.y)||!mapPassable(to?.x,to?.y)||!Number.isInteger(radius)||radius<0||radius>3)return null;
 const start={x:from.x,y:from.y,path:[]},q=[start],seen=new Set([start.x+","+start.y]);
 for(let i=0;i<q.length;i++){
  const a=q[i];if(Math.abs(a.x-to.x)+Math.abs(a.y-to.y)<=radius)return a.path;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=a.x+dx,y=a.y+dy,k=x+","+y;
   if(mapPassable(x,y)&&!seen.has(k)){seen.add(k);q.push({x,y,path:[...a.path,{x,y}]})}
  }
 }return null;
}

// The server and player HUD share a bounded walkable neighborhood. At
// most 25 cells are visited at radius three, even beside buildings or rivers.
function mapNearbyDistances(from,radius=3){
 const dist=new Map();if(!mapPassable(from?.x,from?.y)||!Number.isInteger(radius)||radius<0||radius>3)return dist;
 const cells=[{x:from.x,y:from.y,d:0}];dist.set(from.x+","+from.y,0);
 for(let i=0;i<cells.length;i++){
  const p=cells[i];if(p.d===radius)continue;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=p.x+dx,y=p.y+dy,key=x+","+y;
   if(mapPassable(x,y)&&!dist.has(key)){dist.set(key,p.d+1);cells.push({x,y,d:p.d+1})}
  }
 }
 return dist;
}
// A shared two-tile legal neighborhood for NPC social interaction and map rendering.
function mapSocialReach(a,b){return !!a&&!!b&&Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<=2&&mapNearbyDistances(a,2).has(b.x+","+b.y)}
function mapResidentDistance(player,n){
 if(!mapPassable(n?.x,n?.y))return null;
 return mapNearbyDistances(player).get(n.x+","+n.y)??null;
}
function nearbyResidentView(w){
 if(!w?.player||!mapPassable(w.player.x,w.player.y))return [];
 const q=w.quest,dist=mapNearbyDistances(w.player);
 return (w.npcs||[]).filter(n=>mapPassable(n.x,n.y)&&dist.has(n.x+","+n.y)).map(n=>({
  id:n.id,name:n.name,role:n.role,distance:dist.get(n.x+","+n.y),
  book:q?.status==="available"&&q.from===n.id?"accept":q?.status==="accepted"&&q.to===n.id?"deliver":null
 })).sort((a,b)=>a.distance-b.distance||String(a.id).localeCompare(String(b.id)));
}

// Shortest path to a cell connected to a target by at most radius legal steps.
function mapLegalRadiusRoute(from,to,radius=3){
 if(!mapPassable(from?.x,from?.y)||!mapPassable(to?.x,to?.y)||!Number.isInteger(radius)||radius<0||radius>3)return null;
 const dirs=[[1,0],[-1,0],[0,1],[0,-1]],key=(p)=>p.x+","+p.y,allowed=new Set([key(to)]),inner=[{x:to.x,y:to.y,d:0}];
 for(let i=0;i<inner.length;i++){const p=inner[i];if(p.d>=radius)continue;for(const [dx,dy] of dirs){const n={x:p.x+dx,y:p.y+dy,d:p.d+1},k=key(n);if(mapPassable(n.x,n.y)&&!allowed.has(k)){allowed.add(k);inner.push(n)}}}
 const queue=[{x:from.x,y:from.y,path:[]}],seen=new Set([key(from)]);
 for(let i=0;i<queue.length;i++){const p=queue[i];if(allowed.has(key(p)))return p.path;for(const [dx,dy] of dirs){const n={x:p.x+dx,y:p.y+dy},k=key(n);if(mapPassable(n.x,n.y)&&!seen.has(k)){seen.add(k);queue.push({...n,path:[...p.path,n]})}}}
 return null;
}

// Real nearby players: bounded legal walk, not Manhattan distance through a
// river or building. Only ordinary public position fields are projected.
function nearbyVisitorView(player,visitors){
 if(!mapPassable(player?.x,player?.y)||!Array.isArray(visitors))return [];
 const dist=mapNearbyDistances(player);
 const seen=new Set(),out=[];
 for(const v of visitors){if(typeof v?.id!=="string"||!v.id.startsWith("remote-")||v.id==="remote-"+player.publicId||seen.has(v.id)||!mapPassable(v.x,v.y))continue;const distance=dist.get(v.x+","+v.y);if(distance===undefined)continue;seen.add(v.id);out.push({id:v.id,name:String(v.name??"旅人"),distance,x:v.x,y:v.y});}
 return out.sort((a,b)=>a.distance-b.distance||a.id.localeCompare(b.id));
}
function freshNearbyVisitors(player,presence,now,worldMode,hidden=false){
 if(worldMode!=="public"||hidden||!Number.isFinite(now)||!Number.isFinite(presence?.receivedAt)||now<presence.receivedAt||now-presence.receivedAt>5000)return [];
 return nearbyVisitorView(player,presence.visitors);
}

// Uses only currently supplied public position fields; no identity or predicted tiles.
function visitorMeetupRoute(player,visitors,targetId){
 if(typeof targetId!=="string"||!targetId.startsWith("remote-")||!Array.isArray(visitors)||!mapPassable(player?.x,player?.y))return null;
 const target=visitors.find(v=>v?.id===targetId&&mapPassable(v.x,v.y));if(!target)return null;
 const path=mapLegalRadiusRoute(player,target,2);
 return {target:{id:target.id,name:String(target.name??"旅人"),x:target.x,y:target.y},path,destination:path?.length?path.at(-1):path?{x:player.x,y:player.y}:null};
}
