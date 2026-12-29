import assert from 'node:assert/strict';
import {test} from 'node:test';
import {spawn} from 'node:child_process';
import {mkdtempSync,cpSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';

test('clean keyless preview listens on loopback, serves actual game, and isolates local players', async(t)=>{
 const temp=mkdtempSync(join(tmpdir(),'lumentown-preview-'));
 const root=resolve('.');
 for(const dir of ['scripts','worker'])mkdirSync(join(temp,dir),{recursive:true});
 cpSync(join(root,'scripts/dev.mjs'),join(temp,'scripts/dev.mjs'));
 cpSync(join(root,'worker/index.js'),join(temp,'worker/index.js'));
 cpSync(join(root,'drizzle'),join(temp,'drizzle'),{recursive:true});
 const env={...process.env,PREVIEW_MOCK_AI:'0',PREVIEW_ROLE:'visitor'};
 for(const k of Object.keys(env))if(k.startsWith('LLM_'))delete env[k];
 const child=spawn(process.execPath,['scripts/dev.mjs','--port','0'],{cwd:temp,env,stdio:['ignore','pipe','pipe']});
 t.after(async()=>{if(child.exitCode===null){child.kill();await new Promise(r=>child.once('exit',r));}rmSync(temp,{recursive:true,force:true});});
 const origin=await new Promise((ok,fail)=>{
  let out='';const timeout=setTimeout(()=>fail(Error('preview startup timed out')),8000);
  child.once('error',e=>{clearTimeout(timeout);fail(e)});
  child.once('exit',code=>{clearTimeout(timeout);fail(Error('preview exited: '+code));});
  child.stdout.on('data',b=>{out+=String(b);const m=out.match(/http:\/\/127\.0\.0\.1:(\d+)\//);if(m){clearTimeout(timeout);ok('http://127.0.0.1:'+m[1]);}});
 });
 const fetchFor=(path,uid='preview-test-a',body)=>fetch(origin+path,{headers:{'x-lumen-preview-user':uid,...(body?{'content-type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{})});
 const html=await fetchFor('/');assert.equal(html.status,200);assert.match(await html.text(),/星灯小镇/);
 const health=await(await fetchFor('/api/health')).json();assert.equal(health.online,true);assert.equal(health.database,true);
 let a=await(await fetchFor('/api/state')).json();assert.equal(a.model.configured,false);assert.equal(a.world.player.coins,30);assert.ok(Number.isSafeInteger(a.serverNow)&&Math.abs(a.serverNow-Date.now())<10000);
 const result=await fetchFor('/api/action','preview-test-a',{type:'move',x:12,y:10,revision:a.revision});assert.equal(result.status,200);
 a=await result.json();assert.deepEqual([a.world.player.x,a.world.player.y],[12,10]);
 const b=await(await fetchFor('/api/state','preview-test-b')).json();assert.deepEqual([b.world.player.x,b.world.player.y],[12,12]);
 // Use the same served API as the browser in a clean keyless preview.
 const act=async(type,data)=>{const response=await fetchFor('/api/action','preview-test-a',{type,revision:a.revision,...data});assert.equal(response.status,200,await response.clone().text());a=await response.json()};
 await act('move',{x:6,y:27});await act('gather',{node:'wood'});assert.equal(a.world.player.inventory.fallenwood,1);
 const duplicate=await fetchFor('/api/action','preview-test-a',{type:'gather',node:'wood',revision:a.revision});assert.equal(duplicate.status,400);
 await act('move',{x:19,y:27});await act('gather',{node:'stone'});await act('move',{x:36,y:8});await act('house',{operation:'craft',item:'riverLantern'});
 await act('move',{x:5,y:15});await act('house',{operation:'place',item:'riverLantern',x:1,y:1});
 const refreshed=await(await fetchFor('/api/state')).json();assert.equal(refreshed.world.player.house.placements['1,1'],'riverLantern');assert.deepEqual(refreshed.world.player.inventory,{});assert.equal(refreshed.world.player.coins,30);assert.equal(refreshed.model.configured,false);
 const isolated=await(await fetchFor('/api/state','preview-test-b')).json();assert.equal(isolated.world.player.gathered,undefined);assert.equal(isolated.world.player.house,undefined);
 const ai=await fetchFor('/api/action','preview-test-a',{type:'aiStep',revision:a.revision});assert.notEqual(ai.status,200);
});
