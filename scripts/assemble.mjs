import {readFileSync,writeFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const map=read('src/map.js')+'\n'+read('src/items.js')+'\n'+read('src/climate.js')+'\n'+read('src/relationships.js')+'\n'+read('src/profession.js')+'\n'+read('src/diary.js')+'\n'+read('src/npc-market.js')+'\n'+read('src/adventure.js');
const sync=read('src/state-sync.js');
const html=read('src/index.html').replace('/*__SCRIPT__*/',()=>(map+'\n'+sync+'\n'+read('src/navigation.js')+'\n'+read('src/adventure-client.js')+'\n'+read('src/client.js')).replace(/<\/script/gi,'<\\/script'));
writeFileSync('worker/index.js','// Generated from tracked src/ files by scripts/assemble.mjs\nconst HTML='+JSON.stringify(html)+';\n'+map+'\n'+sync+'\n'+read('src/memory.js')+'\n'+read('src/world.js')+'\n'+read('src/shared.js')+'\n'+read('src/server.js'));
