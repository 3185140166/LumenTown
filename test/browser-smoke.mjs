// Isolated real Chromium performance and input smoke, no production saves.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as sleep} from 'node:timers/promises';
import {performance} from 'node:perf_hooks';
import {chromium,expect} from '@playwright/test';
import {adventureView} from '../worker/index.js';
import {mkdirSync} from 'node:fs';
mkdirSync('browser-shots',{recursive:true});
const env={...process.env,PREVIEW_MOCK_AI:'0',PREVIEW_ROLE:'visitor'};
for(const k of Object.keys(env))if(k.startsWith('LLM_'))delete env[k];
const child=spawn(process.execPath,['scripts/dev.mjs','--port','0'],{env,stdio:['ignore','pipe','inherit']});
let browser;
try{
 const origin=await new Promise((resolve,reject)=>{let out='';const timer=setTimeout(()=>reject(Error('preview startup timeout')),10000);child.once('error',reject);child.once('exit',code=>reject(Error('preview exit '+code)));child.stdout.on('data',b=>{out+=String(b);const m=out.match(/http:\/\/127\.0\.0\.1:\d+/);if(m){clearTimeout(timer);resolve(m[0])}})});
 browser=await chromium.launch({headless:true});console.log('Chromium:',browser.version());
 const state=async c=>{const r=await c.request.get(origin+'/api/state?world=private');assert.equal(r.status(),200);const j=await r.json();assert.equal(j.model.configured,false);return j};
 const action=async(c,type,data)=>{const a=await state(c),r=await c.request.post(origin+'/api/action',{data:{world:'private',revision:a.revision,type,...data}});assert.equal(r.status(),200,await r.text());return r.json()};
 const frameStats=async(page,duration=1800)=>page.evaluate(duration=>new Promise(resolve=>{
  const frames=[],long=[];let prior=performance.now(),start=prior,observer;
  try{observer=new PerformanceObserver(list=>{for(const e of list.getEntries())long.push(e.duration)});observer.observe({entryTypes:['longtask']})}catch{}
  function frame(now){frames.push(now-prior);prior=now;if(now-start<duration){requestAnimationFrame(frame);return}
   observer?.disconnect();const ordered=[...frames].sort((a,b)=>a-b),sum=frames.reduce((a,b)=>a+b,0),p=q=>Math.round(ordered[Math.min(ordered.length-1,Math.floor(ordered.length*q))]*10)/10;
   resolve({frames:frames.length,meanFPS:Math.round(frames.length*1000/sum*10)/10,p50ms:p(.5),p95ms:p(.95),maxms:p(1),longTasks:long.length,longestTaskMs:Math.round(Math.max(0,...long)*10)/10})}
  requestAnimationFrame(frame);
 }),duration);
 for(const width of [0,390,320]){
  const mobile=width>0,name=mobile?'mobile-'+width:'desktop',c=await browser.newContext({extraHTTPHeaders:{'x-lumen-preview-user':'preview-perf-'+name},viewport:mobile?{width,height:844}:{width:1363,height:936},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  await c.addInitScript(()=>{sessionStorage.setItem('lumen-free-paused','1');sessionStorage.setItem('lumen-track-private','off');sessionStorage.setItem('lumen-track-public','off')});
  await c.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
  await action(c,'move',{x:8,y:19});const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(origin+'/');await expect(p.locator('#gamePlayerHUD')).toBeVisible({timeout:15000});
  await p.locator('#gameSettingsOpen').click();await p.locator('#worldPrivate').click();await expect(p.locator('#gameWorldLabel')).toHaveText('个人',{timeout:15000});
  // Existing switch may be in drawer: close the settings drawer explicitly.
  await p.locator('#gameFollow').click();await expect(p.locator('#gameCombatControls')).toBeVisible();await sleep(400);
  const idle=await frameStats(p),before=await state(c);assert.equal(before.world.player.x,8);
  const movement=frameStats(p,2000);await sleep(100);
  let cdp;
  if(mobile){cdp=await c.newCDPSession(p);const b=p.locator('[data-direction="arrowright"]');await expect(b).toBeEnabled();const r=await b.boundingBox();const touch={x:r.x+r.width/2,y:r.y+r.height/2};await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touch]});await sleep(850);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
  else{await p.keyboard.down('d');await sleep(850);await p.keyboard.up('d')}
  const moving=await movement;let after=await state(c);for(let i=0;i<10&&after.world.player.x===8;i++){await sleep(100);after=await state(c)}
  const tiles=after.world.player.x-before.world.player.x;assert.ok(tiles>=2&&after.world.player.y===19,'held input moved actual legal tiles: '+JSON.stringify({before:before.world.player,after:after.world.player}));await p.screenshot({path:'browser-shots/'+name+'-held-move.png'});
  const m=adventureView(after.world,Date.now()).monsters.find(m=>m.id==='moss1');await p.close();await action(c,'move',{x:m.x,y:m.y});
  const fight=await c.newPage();fight.on('pageerror',e=>errors.push(e.message));await fight.goto(origin+'/');await expect(fight.locator('#gamePlayerHUD')).toBeVisible();await fight.locator('#gameSettingsOpen').click();await fight.locator('#worldPrivate').click();await expect(fight.locator('#gameWorldLabel')).toHaveText('个人');await fight.locator('#gameFollow').click();await expect(fight.locator('#gameCombatControls')).toBeVisible();
  const attack=fight.locator('#combatPrimary');await expect(attack).toHaveAttribute('aria-disabled','false',{timeout:10000});const combatFrames=frameStats(fight,2000);await sleep(100);
  const result=fight.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().method()==='POST'&&r.request().postDataJSON()?.operation==='strike',{timeout:10000});const started=performance.now();if(mobile)await attack.tap();else await fight.keyboard.press('j');
  const response=await result;const inputMs=Math.round((performance.now()-started)*10)/10;const j=await response.json();assert.equal(response.status(),200,j.error);assert.ok(j.adventureEffect?.damage>0);
  const combat=await combatFrames;await fight.screenshot({path:'browser-shots/'+name+'-attack.png'});assert.deepEqual(errors,[]);
  console.log('BENCHMARK '+JSON.stringify({name,idle,moving,combat,heldMs:850,actualTiles:tiles,inputToServerResponseMs:inputMs,damage:j.adventureEffect.damage}));await c.close();
 }
 console.log('Isolated preview timing; actual production network latency not measured.');
}finally{if(browser)await browser.close();if(child.exitCode===null){child.kill();await new Promise(r=>child.once('exit',r))}}
