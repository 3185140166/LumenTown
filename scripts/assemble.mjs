import {readFileSync,writeFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const html=read('src/index.html').replace('/*__SCRIPT__*/',()=>read('src/client.js').replace(/<\/script/gi,'<\\/script'));
writeFileSync('worker/index.js','// Generated from tracked src/ files by scripts/assemble.mjs\nconst HTML='+JSON.stringify(html)+';\n'+read('src/world.js')+'\n'+read('src/server.js'));
