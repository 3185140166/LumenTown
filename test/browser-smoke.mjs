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
 const delay=350;
 for(const width of [0,390]){
  const mobile=width>0,name=mobile?"mobile-390":"desktop",c=await browser.newContext({extraHTTPHeaders:{'x-lumen-preview-user':'preview-stride-'+name},viewport:mobile?{width,height:844}:{width:1363,height:936},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  await c.addInitScript(()=>{sessionStorage.setItem('lumen-free-paused','1');sessionStorage.setItem('lumen-track-private','off');sessionStorage.setItem('lumen-track-public','off')});
  await c.route('**/*',async route=>{const req=route.request();if(!req.url().startsWith(origin+'/'))return route.abort();if(req.url().endsWith('/api/action')&&req.method()==='POST')await sleep(delay);return route.continue()});
  await action(c,'move',{x:52,y:26});const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(origin+'/');await expect(p.locator('#gamePlayerHUD')).toBeVisible({timeout:15000});await p.locator('#gameSettingsOpen').click();await p.locator('#worldPrivate').click();await expect(p.locator('#gameWorldLabel')).toHaveText('个人');await p.locator('#gameFollow').click();await expect(p.locator('#gameCombatControls')).toBeVisible();
  const attack=p.locator('#combatPrimary');await expect(attack).toHaveAttribute('aria-disabled','false',{timeout:15000});
  await p.evaluate(()=>{window.__benchmarkInputAt=null;window.__queuedAt=null;addEventListener('keydown',e=>{if(e.key.toLowerCase()==='j'&&window.__benchmarkInputAt===null)window.__benchmarkInputAt=performance.now()},{capture:true});addEventListener('pointerdown',e=>{if(e.target.closest('#combatPrimary')&&window.__benchmarkInputAt===null)window.__benchmarkInputAt=performance.now()},{capture:true});function watch(){if(window.__queuedAt===null&&document.querySelector('#combatPrimary')?.dataset.input==='queued')window.__queuedAt=performance.now();if(!adventureFreeSwing)requestAnimationFrame(watch)}requestAnimationFrame(watch)});
  let cdp;
  if(mobile){cdp=await c.newCDPSession(p);const b=p.locator('[data-direction="arrowright"]');await expect(b).toBeEnabled();const r=await b.boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]})}else await p.keyboard.down('d');
  await p.waitForFunction(()=>keyboardSending&&keyPosition&&keyPosition.x>=53);
  const prediction=await p.evaluate(()=>({x:W.player.x,predictedX:keyPosition.x,sending:keyboardSending,queuedSteps:keyQueue.length}));
  const result=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().method()==='POST'&&r.request().postDataJSON()?.operation==='strike',{timeout:10000});
  if(mobile){await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await attack.tap()}else{await p.keyboard.up('d');await p.keyboard.press('j')}
  await expect(p.locator('#combatPrimary')).toContainText('已缓冲',{timeout:1500});await p.screenshot({path:'browser-shots/'+name+'-stride-buffered.png'});
  const response=await result,j=await response.json();assert.equal(response.status(),200,j.error);assert.ok(j.adventureEffect?.damage>0);await p.screenshot({path:'browser-shots/'+name+'-stride-hit.png'});
  const metrics=await p.evaluate(()=>({bufferFeedbackMs:window.__queuedAt-window.__benchmarkInputAt,swingAfterInputMs:adventureFreeSwing?.start-window.__benchmarkInputAt,x:W.player.x}));
  assert.ok(Number.isFinite(metrics.bufferFeedbackMs)&&Number.isFinite(metrics.swingAfterInputMs));assert.ok(metrics.bufferFeedbackMs>=0&&metrics.bufferFeedbackMs<60&&metrics.swingAfterInputMs>=0,JSON.stringify(metrics));assert.deepEqual(errors,[]);
  console.log('STRIDE '+JSON.stringify({name,artificialRequestDelayMs:delay,prediction,...metrics,damage:j.adventureEffect.damage,target:j.adventureEffect.target}));await c.close();
 }
 console.log('Isolated preview with artificial per-request delay; actual production network latency not measured.');
}finally{if(browser)await browser.close();if(child.exitCode===null){child.kill();await new Promise(r=>child.once('exit',r))}}
