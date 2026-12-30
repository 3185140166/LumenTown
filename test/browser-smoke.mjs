// Actual Chromium only against the local in-memory fixture, never production.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as sleep} from 'node:timers/promises';
import {chromium,expect} from '@playwright/test';
import {adventureView,adventureRuinsGuide,adventureExpeditionView,adventureNear,workshopMaterialView,adventureThreatTiles,adventureThreatRadius,adventureThreatCandidate,ruinsSurveyView,RUINS_SURVEY_SITES,RUINS_SURVEY_CONSOLE} from '../worker/index.js';
import {mkdirSync} from 'node:fs';
mkdirSync('browser-shots',{recursive:true});
const env={...process.env,PREVIEW_MOCK_AI:'0',PREVIEW_ROLE:'visitor'};
for(const k of Object.keys(env))if(k.startsWith('LLM_'))delete env[k];
const child=spawn(process.execPath,['scripts/dev.mjs','--port','0'],{env,stdio:['ignore','pipe','inherit']});
let browser;
try{
 const origin=await new Promise((resolve,reject)=>{let out='';const timer=setTimeout(()=>reject(Error('preview startup timeout')),10000);child.once('error',reject);child.once('exit',code=>reject(Error('preview exit '+code)));child.stdout.on('data',b=>{out+=String(b);const m=out.match(/http:\/\/127\.0\.0\.1:(\d+)\//);if(m){clearTimeout(timer);resolve('http://127.0.0.1:'+m[1])}})});
 browser=await chromium.launch({headless:true});console.log('Chromium:',browser.version());
 const ctxFor=async(id,mobile=false,width=390)=>{
  const context=await browser.newContext({extraHTTPHeaders:{'x-lumen-preview-user':'preview-'+id},viewport:mobile?{width,height:844}:{width:1363,height:936},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  await context.addInitScript(()=>{sessionStorage.setItem('lumen-free-paused','1');sessionStorage.setItem('lumen-track-private','off');sessionStorage.setItem('lumen-track-public','off')});
  await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
  return context;
 };
 const state=async c=>{const r=await c.request.get(origin+'/api/state?world=private');assert.equal(r.status(),200);const j=await r.json();assert.equal(j.model.configured,false);return j};
 const action=async(c,type,data)=>{const a=await state(c),r=await c.request.post(origin+'/api/action',{data:{world:'private',revision:a.revision,type,...data}});assert.equal(r.status(),200,await r.text());return r.json()};
 const view=j=>adventureView(j.world,Date.now());
 async function position(c,id){const a=await state(c),m=view(a).monsters.find(m=>m.id===id);assert.ok(m.alive);const p=await action(c,'move',{x:m.x,y:m.y});assert.ok(view(p).monsters.find(m=>m.id===id).near,'real setup within range');return p}
 async function train(c){for(const id of ['moss1','moss2']){await position(c,id);for(let n=0;n<3;n++){await sleep(600);const j=await action(c,'adventure',{operation:'strike',target:id});if(j.adventureEffect?.victory)break;if(n===2)throw Error('setup did not defeat '+id)}}const s=await state(c);assert.equal(view(s).level,2);assert.equal(view(s).focus,3)}
 async function openPrivate(c){const page=await c.newPage(),errors=[];page.on('pageerror',err=>errors.push(err.message));await page.goto(origin+'/');await expect(page.locator('#gamePlayerHUD')).toBeVisible({timeout:20000});await page.locator('#gameSettingsOpen').click();await page.locator('#worldPrivate').click();await expect(page.locator('#gameWorldLabel')).toHaveText('个人',{timeout:15000});await expect(page.locator('#gamePlayerHUD')).toBeVisible();await page.locator('#gameFollow').click();await expect(page.locator('#gameCombatControls')).toBeVisible();return {page,errors}}
 async function requestFromInput(page,operation,trigger){
  const result=page.waitForResponse(r=>{const req=r.request();if(!r.url().endsWith('/api/action')||req.method()!=='POST')return false;try{return req.postDataJSON()?.operation===operation}catch{return false}},{timeout:8000});
  await trigger();const r=await result;const j=await r.json();assert.equal(r.status(),200,JSON.stringify(j.error||j.receipt));return j;
 }
 const ready=(p,id)=>expect(p.locator('#'+id)).toHaveAttribute('aria-disabled','false',{timeout:10000});
 const hud=async(p,j)=>{const v=view(j);await expect(p.locator('#hudPlayerLevel')).toContainText('Lv.'+v.level);await expect(p.locator('#hudHealthText')).toContainText('生命 '+v.hp+'/'+v.maxHP);assert.equal(await p.locator('#gamePlayerHUD').isVisible(),true)};
 // Real same-tile bakery visit: resident's profession silhouette is not hidden behind the traveler.
 for(const mobile of [false,true]){
  const name=mobile?'mobile-390':'desktop',c=await ctxFor('resident-spacing-'+name,mobile,390);await action(c,'ruleStep',{});await action(c,'move',{x:28,y:15});const before=await state(c),mi=before.world.npcs.find(n=>n.id==='mi');assert.equal(mi.x,before.world.player.x);assert.equal(mi.y,before.world.player.y);
  const {page:p,errors}=await openPrivate(c);await p.waitForFunction(()=>hitPos.mi&&hitPos.player&&Math.abs(hitPos.mi.x-hitPos.player.x)>10);
  const metrics=await p.evaluate(()=>({player:{...W.player},mi:W.npcs.find(n=>n.id==='mi'),logicalDX:Math.abs(hitPos.mi.x-hitPos.player.x),screenDX:Math.abs(hitPos.mi.x-hitPos.player.x)*camera.scale,screenScale:camera.scale,playerOffset:Math.abs(hitPos.player.x-renderPos.player.x)}));
  assert.equal(metrics.playerOffset,0);assert.equal(metrics.player.x,metrics.mi.x);assert.equal(metrics.player.y,metrics.mi.y);assert.ok(metrics.screenDX>=30&&metrics.screenDX<=59,JSON.stringify(metrics));
  await p.waitForTimeout(200);const info=await p.evaluate(()=>({actor:actorLabels.get('mi')?.outerHTML,player:actorLabels.get('player')?.outerHTML,map:[...document.querySelectorAll('.actor-name')].filter(e=>!e.hidden).map(e=>({text:e.textContent,aria:e.getAttribute('aria-label'),cls:e.className}))}));console.log('LABELDIAG '+JSON.stringify({name,screenDX:metrics.screenDX,scale:metrics.screenScale,info}));await p.screenshot({path:'browser-shots/'+name+'-resident-spacing.png'});const label=p.locator('.actor-name[aria-label*="蜜芽"]');if(await label.count()===1&&await label.isVisible()&&!((await label.getAttribute('class'))||'').includes('collision-hidden'))await(mobile?label.tap():label.click());const after=await state(c);assert.equal(after.world.player.x,before.world.player.x);assert.equal(after.world.player.y,before.world.player.y);assert.deepEqual(errors,[]);console.log('PASS same tile resident spacing '+JSON.stringify({name,logicalDX:metrics.logicalDX,screenDX:metrics.screenDX,scale:metrics.screenScale,playerOffset:metrics.playerOffset}));await c.close();
 }
 console.log('All isolated Chromium checks completed; no production identities or model configured.');
}finally{if(browser)await browser.close();if(child.exitCode===null){child.kill();await new Promise(r=>child.once('exit',r))}}
