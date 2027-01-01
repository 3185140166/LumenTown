import {portableRationShareView,portableRationView} from "../worker/index.js";
// Actual Chromium only against the local in-memory fixture, never production.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as sleep} from 'node:timers/promises';
import {chromium,expect} from '@playwright/test';
import {adventureView,adventureRuneReposition,ADVENTURE_MONSTERS,workshopMaterialView,workshopMaterialShares,workshopMaterialRelays,adventureThreatTiles,adventureThreatRadius,adventureThreatCandidate,adventureDodgePlan,ruinsSurveyView,RUINS_SURVEY_SITES,RUINS_SURVEY_CONSOLE,lanternStationView,breadShopView,bakeryDonationView,npcLedgerView,residentMarketView,mealPurchaseView,bakerySurplusView} from '../worker/index.js';
import {mkdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {mapResidentDistance,mapLegalRadiusRoute,pathTo} from '../worker/index.js';
import {initialWorld,createNPC,rulesDecisions,installLifePlan,advanceLife,movePlayer} from '../worker/index.js';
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
 // Face-to-face free directions, an explicit map preview, then actual legal path.
 for(const mobile of [false,true]){
  const label=mobile?'mobile':'desktop',c=await ctxFor('resident-directions-'+label,mobile,390),initial=await state(c),n=initial.world.npcs.find(n=>n.id==='bai');
  const before=await action(c,'move',{x:n.x,y:n.y}),path=pathTo(before.world.player,{x:22,y:38}),{page:p,errors}=await openPrivate(c);
  assert.ok(path.length>40);const chip=p.locator('[data-quick-npc="bai"]').first();await expect(chip).toBeVisible();await(mobile?chip.tap():p.keyboard.press('e'));
  await expect(p.locator('#quickTitle')).toContainText('白曦');const input=p.locator('#quickInput'),choice=p.locator('#quickDirectionChoice');
  let posts=0;p.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/api/action'))posts++});
  await expect(choice).toBeVisible();await expect(choice).toBeEnabled();assert.equal(await choice.locator('option').count(),25);
  await input.fill('保留这条草稿');await expect(choice).toBeDisabled();await expect(input).toHaveValue('保留这条草稿');await input.clear();await expect(choice).toBeEnabled();await choice.selectOption('lighthouse');await expect(input).toHaveValue('星潮灯塔怎么走？');await expect(choice).toBeDisabled();assert.equal(posts,0);await p.screenshot({path:'browser-shots/'+label+'-resident-direction-choice.png'});
  const pending=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().postDataJSON()?.type==='chat');await(mobile?p.locator('#quickSend').tap():p.locator('#quickSend').click());const res=await pending,j=await res.json();assert.equal(res.status(),200,j.error);assert.equal(j.model.used,0);assert.deepEqual(j.world.player,before.world.player);assert.deepEqual(j.world.quest,before.world.quest);assert.match(j.reply,new RegExp(path.length+' 个可通行格'));assert.match(j.reply,/先向东走 4 格，路线经过银杏桥/);
  const btn=p.locator('#quickDirection');await expect(btn).toContainText('星潮灯塔');await expect(btn).toBeVisible();await p.screenshot({path:'browser-shots/'+label+'-resident-directions.png'});await(mobile?btn.tap():btn.click());
  await expect(p.locator('#quickDialog')).toBeHidden();await expect(p.locator('#destinationRouteTitle')).toContainText('星潮灯塔');await expect(p.locator('#destinationRouteDetail')).toContainText(path.length+' 个合法步行格');
  assert.equal(posts,1);assert.deepEqual(await p.evaluate(()=>currentDestinationPreview().path),path);assert.deepEqual((await state(c)).world.player,before.world.player);
  if(mobile){for(const width of [390,320]){await p.setViewportSize({width,height:844});const fit=await p.waitForFunction(()=>{const panel=$('destinationRouteHUD'),r=panel.getBoundingClientRect(),hp=$('gamePlayerHUD').getBoundingClientRect(),inter=$('gameInteraction').getBoundingClientRect(),pad=$('touchControls').getBoundingClientRect(),hits=[...panel.querySelectorAll('button:not([hidden])')].map(b=>{const q=b.getBoundingClientRect();return document.elementFromPoint(q.x+q.width/2,q.y+q.height/2)===b});return r.left>=0&&r.right<=innerWidth&&r.top>=hp.bottom+4&&r.bottom<Math.min(inter.top,pad.top)&&panel.scrollWidth<=panel.clientWidth+1&&hits.every(Boolean)?{width:innerWidth,top:r.top,bottom:r.bottom,right:r.right,hp:hp.bottom,interaction:inter.top,pad:pad.top,hits}:null},null,{timeout:3000});console.log('PASS mobile destination route HUD fully visible '+JSON.stringify(await fit.jsonValue()));if(width===320)await p.screenshot({path:'browser-shots/mobile-320-resident-directions-route.png'})}await p.setViewportSize({width:390,height:844});}
  await p.screenshot({path:'browser-shots/'+label+'-resident-directions-route.png'});
  await expect(p.locator('#destinationRouteDetail')).toContainText('先向东4格 · 经银杏桥');
  const manual=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().postDataJSON()?.type==='movePath');
  await(mobile?p.locator('[data-direction="arrowright"]').tap():p.keyboard.press('d'));const manualResult=await manual;assert.equal(manualResult.status(),200);
  await p.waitForFunction(()=>!busy&&!playerTraveling()&&!keyboardSending&&!keyPosition&&W.player.x===6&&W.player.y===7,{timeout:10000});
  const remaining=pathTo({x:6,y:7},{x:22,y:38});assert.equal(remaining.length,47);await expect(p.locator('#destinationRouteDetail')).toContainText('47 个合法步行格');await expect(p.locator('#destinationRouteDetail')).toContainText('先向东3格 · 经银杏桥');assert.deepEqual(await p.evaluate(()=>currentDestinationPreview().path),remaining);assert.equal(posts,2);await p.screenshot({path:'browser-shots/'+label+'-resident-directions-next-leg.png'});
  const go=p.locator('#destinationRouteGo'),walking=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().postDataJSON()?.type==='move');await(mobile?go.tap():go.click());const moved=await walking,after=await moved.json();assert.equal(moved.status(),200,after.error);assert.deepEqual([after.world.player.x,after.world.player.y],[22,38]);assert.deepEqual(after.path,remaining);assert.deepEqual(after.world.quest,before.world.quest);assert.equal(after.world.player.coins,before.world.player.coins);assert.equal(posts,3);assert.deepEqual(errors,[]);console.log('PASS real resident directions '+label+' '+JSON.stringify({path:path.length,posts,model:j.model.used}));await c.close();
 }
 // Physically open the ration plan at the plaza; observe natural packed meal
 // and real resident conversation before asking the actual listener.
 for(const mobile of [false,true]){
  const label=mobile?'mobile':'desktop',c=await ctxFor('portable-story-'+label,mobile,390);
  const before=await action(c,'move',{x:12,y:10}),{page:p,errors}=await openPrivate(c);
  const row=p.locator('[data-nearby-landmark="portable-ration"]');await expect(row).toBeVisible();assert.deepEqual(await p.evaluate(()=>currentNearbyInteraction().slice(0,2).map(r=>r.id)),["lantern-station","portable-ration"],"keep the existing lantern station F priority, expose the ration as a secondary action");if(mobile)assert.ok(await p.locator('#nearbyLandmarkChips button').count()<=2);
  await(mobile?row.tap():row.click());const card=p.locator('#portableRationPanel');await expect(card).toBeVisible();await expect(card).toContainText('尚未开放');
  const open=card.locator('[data-portable-ration-open]');await expect(open).toBeEnabled();await open.scrollIntoViewIfNeeded();await p.screenshot({path:'browser-shots/'+label+'-ration-plan-open.png'});
  const done=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().postDataJSON()?.type==='portableRationOpen');await(mobile?open.tap():open.click());const re=await done;const started=await re.json();assert.equal(re.status(),200,started.error);assert.ok(portableRationView(started.world).opened);assert.equal(started.world.player.coins,before.world.player.coins);await p.close();assert.deepEqual(errors,[]);
  let w=await state(c),share=null;for(let i=0;i<48*8&&!share;i++){w=await action(c,'ruleStep',{});share=portableRationShareView(w.world)[0]}assert.ok(share&&share.packId<share.mealId&&share.mealId<share.eventId);assert.equal(w.model.used,0);
  const listener=w.world.npcs.find(n=>n.id===share.listenerId);assert.ok(listener.memory.some(m=>m.eventId===share.eventId&&m.portableRationShare?.mealId===share.mealId));await action(c,'move',{x:listener.x,y:listener.y});const opened=await openPrivate(c),q=opened.page,chip=q.locator('[data-quick-npc="'+listener.id+'"]').first();await expect(chip).toBeVisible();await(mobile?chip.tap():chip.click());await q.locator('#quickInput').fill('听谁说过随身简餐？');const reply=q.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().postDataJSON()?.type==='chat');await(mobile?q.locator('#quickSend').tap():q.locator('#quickSend').click());const ans=await reply,j=await ans.json();assert.equal(ans.status(),200,j.error);assert.match(j.reply,/不是我亲自吃过/);assert.equal(j.model.used,0);assert.deepEqual(j.world.npcs.find(n=>n.id===listener.id).chat.at(-1).evidenceIds,[share.eventId]);await q.screenshot({path:'browser-shots/'+label+'-ration-story-heard.png'});assert.deepEqual(opened.errors,[]);await q.close();
  await action(c,'move',{x:12,y:10});const finish=await openPrivate(c),f=finish.page,btn=f.locator('[data-nearby-landmark="portable-ration"]');await expect(btn).toBeVisible();await(mobile?btn.tap():btn.click());const receipt=f.locator('#portableRationPanel');await expect(receipt).toContainText('#'+share.eventId);await expect(receipt).toContainText('听来的消息不代表听者也吃过');for(const width of mobile?[390,320]:[1363]){if(mobile)await f.setViewportSize({width,height:844});const proof=receipt.locator('[aria-label=\"真实简餐经验交流\"]');await proof.scrollIntoViewIfNeeded();const fit=await proof.evaluate(el=>{const parent=el.getBoundingClientRect(),rects=[...el.children].map(c=>c.getBoundingClientRect());return {width:innerWidth,rows:rects.length,distinct:rects.every((r,i)=>!i||r.top>=rects[i-1].bottom+2),inside:rects.every(r=>r.left>=parent.left&&r.right<=parent.right),overflow:el.scrollWidth>el.clientWidth+1,viewport:parent.left>=0&&parent.right<=innerWidth}});assert.equal(fit.rows,4);assert.ok(fit.distinct&&fit.inside&&!fit.overflow&&fit.viewport,JSON.stringify(fit));console.log('PASS ration receipt legibility '+JSON.stringify(fit));if(width===320)await f.screenshot({path:'browser-shots/mobile-320-ration-story-receipt.png'});}if(mobile)await f.setViewportSize({width:390,height:844});await f.screenshot({path:'browser-shots/'+label+'-ration-story-receipt.png'});assert.deepEqual(finish.errors,[]);console.log('PASS real portable ration story '+label+' '+JSON.stringify({pack:share.packId,meal:share.mealId,conversation:share.eventId,listener:share.listenerId,model:j.model.used}));await c.close();
 }
 // Real player buys a bread, explicitly donates it from the in-map bakery,
 // and the post carrier later transfers that very item at the market.
 for(const mobile of [false,true]){
  const label=mobile?'mobile':'desktop',c=await ctxFor('evening-charity-'+label,mobile,390);
  await action(c,'move',{x:28,y:15});const before=await action(c,'economy',{operation:'buy',item:'honeyBread',quantity:1});const {page:p,errors}=await openPrivate(c);
  const chip=p.locator('[data-nearby-landmark="market-meal-bakery"]');await expect(chip).toBeVisible();if(mobile)assert.ok(await p.locator('#nearbyLandmarkChips button').count()<=2);await(mobile?chip.tap():chip.click());const card=p.locator('#marketMealPanel');await expect(card).toBeVisible();const btn=card.locator('[data-market-meal-donate]');await expect(btn).toBeEnabled();await btn.scrollIntoViewIfNeeded();await p.screenshot({path:'browser-shots/'+label+'-market-meal-before.png'});
  const response=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().method()==='POST'&&r.request().postDataJSON()?.type==='marketMealDonate');await(mobile?btn.tap():btn.click());const r=await response,j=await r.json();assert.equal(r.status(),200,j.error);const stock=j.world.marketMealParcel.stockId;assert.equal(j.world.player.inventory.honeyBread,undefined);assert.equal(j.world.player.coins,before.world.player.coins);await expect(card).toContainText('你的捐赠');await expect(card).toContainText('等待实际邮路');await p.close();
  let live=await state(c);for(let i=0;i<48*10&&!(live.world.marketMealParcel.phase==='transit'&&live.world.marketMealParcel.departed&&!live.world.marketMealParcel.arrivalId);i++)live=await action(c,'ruleStep',{});const post=live.world.npcs.find(n=>n.id==='post');assert.equal(post.destination,'market');const loaded=live.world.marketMealParcel.loadId;await action(c,'move',{x:post.x,y:post.y});const {page:carrying,errors:carryErrors}=await openPrivate(c);await carrying.waitForFunction(()=>currentMarketMealCargo()?.carrierId==='post'&&actorLabels.get('post')?.classList.contains('cargo-loaded'));assert.equal(await carrying.evaluate(()=>currentMarketMealCargo().eventId),loaded);await carrying.screenshot({path:'browser-shots/'+label+'-market-meal-cargo.png'});await carrying.close();assert.deepEqual(carryErrors,[]);live=await state(c);for(let i=0;i<48*10&&live.world.marketMealParcel.phase!=='eaten';i++)live=await action(c,'ruleStep',{});const proof=live.world.marketMealParcel;assert.equal(proof.phase,'eaten');assert.equal(proof.stockId,stock);assert.ok(proof.loadId>stock&&proof.arrivalId>proof.loadId&&proof.mealId>proof.arrivalId&&proof.mealAt>=proof.arrivedAt&&proof.gain>0);assert.equal(live.model.used,0);
  await action(c,'move',{x:29,y:8});const {page:q,errors:afterErrors}=await openPrivate(c);const entry=q.locator('[data-nearby-landmark="market-meal-market"]');await expect(entry).toBeVisible();await(mobile?entry.tap():entry.click());const result=q.locator('#marketMealPanel');await expect(result).toContainText('已实际用餐');assert.equal(await q.evaluate(()=>currentMarketMealCargo()),null);await expect(result).toContainText('饱腹 +'+proof.gain);await expect(result).toContainText('#'+proof.loadId);await expect(result).toContainText('#'+proof.arrivalId);await expect(result).toContainText('#'+proof.mealId);const fit=await q.evaluate(()=>{const b=$('marketMealPanel').getBoundingClientRect(),c=$('content').getBoundingClientRect(),h=$('marketMealPanel').querySelector('h3').getBoundingClientRect();return {height:b.height,container:c.height,header:h.top>=c.top&&h.bottom<=c.bottom,steps:$('marketMealPanel').querySelectorAll('.market-meal-step').length}});assert.equal(fit.steps,4);assert.ok(fit.header&&fit.height<=fit.container+2,JSON.stringify(fit));await q.screenshot({path:'browser-shots/'+label+'-market-meal-complete.png'});assert.deepEqual(errors,[]);assert.deepEqual(afterErrors,[]);console.log('PASS evening market charity',label,JSON.stringify({stock,load:proof.loadId,arrival:proof.arrivalId,meal:proof.mealId,gain:proof.gain,recipient:proof.recipientId,model:live.model.used}));await c.close();
 }
 // Real keyboard/touch movement through a grown save, with actual wire bytes.
 // Compare the compact result against the same result expanded from its exact
 // pre-action fields, not against an estimated production connection.
 for(const mobile of [false,true]){
  const label=mobile?'mobile':'desktop',c=await ctxFor('section-wire-'+label,mobile,390);
  for(let i=0;i<48;i++)await action(c,'ruleStep',{});
  await action(c,'move',{x:12,y:12});const before=await state(c),{page:p,errors}=await openPrivate(c);
  const responses=[];p.on('response',r=>{if(r.url().endsWith('/api/action')&&r.request().postDataJSON()?.type==='movePath')responses.push(r)});
  if(mobile){const b=p.locator('[data-direction="arrowright"]');await expect(b).toBeEnabled();const rect=await b.boundingBox(),cdp=await c.newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:rect.x+rect.width/2,y:rect.y+rect.height/2}]});await p.waitForTimeout(850);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}else{await p.keyboard.down('d');await p.waitForTimeout(850);await p.keyboard.up('d')}
  await p.waitForFunction(()=>!busy&&!keyboardSending&&!keyPosition&&keyQueue.length===0,{timeout:10000});assert.ok(responses.length>0);const after=await state(c),clientWorld=await p.evaluate(()=>JSON.parse(JSON.stringify(W)));assert.ok(after.world.player.x>before.world.player.x);assert.deepEqual(clientWorld.player,after.world.player);assert.deepEqual(clientWorld.npcs,after.world.npcs);assert.deepEqual(clientWorld.events,after.world.events);
  let wire=0,full=0,wireGzip=0,fullGzip=0,omitted=0;const base=before.world;
  for(const r of responses){assert.equal(r.status(),200);const raw=await r.text(),compact=JSON.parse(raw),expanded={...compact,world:{...compact.world}};for(const k of compact.stateOmitted||[]){expanded.world[k]=base[k];omitted++;}delete expanded.stateOmitted;const normal=JSON.stringify(expanded);wire+=Buffer.byteLength(raw);full+=Buffer.byteLength(normal);wireGzip+=gzipSync(raw).length;fullGzip+=gzipSync(normal).length;Object.assign(base,expanded.world);}
  assert.ok(omitted>0&&wire<full*.45&&wireGzip<fullGzip*.65,JSON.stringify({wire,full,wireGzip,fullGzip}));assert.deepEqual(errors,[]);await p.screenshot({path:'browser-shots/'+label+'-compact-movement.png'});console.log('PASS actual compact held movement '+label+' '+JSON.stringify({displacement:after.world.player.x-12,requests:responses.length,wire,full,wireGzip,fullGzip,omitted}));await c.close();
 }
 // One corrupted section response after a committed action must recover by
 // reading, never replaying the movement or claiming that no write occurred.
 {
  const c=await ctxFor('section-recovery'),{page:p,errors}=await openPrivate(c);let posts=0,reads=0,corrupted=false;
  await p.route('**/api/action',async r=>{if(r.request().postDataJSON()?.type!=='movePath')return r.continue();posts++;const actual=await r.fetch(),j=await actual.json();if(!corrupted&&actual.status()===200){corrupted=true;j.stateOmitted=['player'];return r.fulfill({response:actual,json:j})}return r.fulfill({response:actual})});
  await p.route('**/api/state?world=private',r=>{reads++;return r.continue()});await p.keyboard.press('d');await p.waitForFunction(()=>!busy&&!keyboardSending&&!keyPosition&&keyQueue.length===0&&W.player.x===13);assert.equal(corrupted,true);assert.equal(posts,1);assert.equal(reads,1);assert.equal((await state(c)).world.player.x,13);assert.deepEqual(errors,[]);console.log('PASS corrupted compact response recovered exactly one committed move with one GET and zero replay');await c.close();
 }
 // Reproduce hidden resident-panel rendering cost on the same real browser
 // and snapshot by forcing the old unconditional path, then restore the guard.
 for(const mobile of [false,true]){
  const label=mobile?'mobile':'desktop',c=await ctxFor('panel-budget-'+label,mobile,390);for(let i=0;i<48;i++)await action(c,'ruleStep',{});
  await action(c,'move',{x:12,y:12});const {page:p,errors}=await openPrivate(c);const people=p.locator('[data-game-tab="people"]');await(mobile?people.tap():people.click());await expect(p.locator('#rightPane')).toBeVisible();await expect(p.locator('#content').getByRole('heading',{name:'白曦',exact:true})).toContainText('白曦');await p.locator('#gameMenuClose').click();await expect(p.locator('#rightPane')).toBeHidden();
  const measured=await p.evaluate(()=>{const host=$('content'),watch=new MutationObserver(()=>{}),visible=residentPanelVisible;watch.observe(host,{subtree:true,childList:true});function measure(force){residentPanelVisible=force?()=>true:visible;const start=performance.now();for(let i=0;i<10;i++)renderPanel();return {ms:performance.now()-start,mutations:watch.takeRecords().length}}const old=measure(true),next=measure(false);residentPanelVisible=visible;watch.disconnect();return {old,next}});assert.ok(measured.old.mutations>=10&&measured.next.mutations===0,JSON.stringify(measured));
  await p.evaluate(()=>{window.hiddenUpdates=0;window.hiddenWatch=new MutationObserver(rows=>window.hiddenUpdates+=rows.length);hiddenWatch.observe($('content'),{subtree:true,childList:true})});assert.ok(await p.evaluate(()=>{const n=W.npcs.find(n=>n.id==='bai');return act('move',{x:n.x,y:n.y})}));await p.waitForFunction(()=>!busy&&!playerTraveling());const actual=await state(c);assert.deepEqual(await p.evaluate(()=>[W.player.x,W.player.y]),[actual.world.player.x,actual.world.player.y]);assert.equal(await p.evaluate(()=>{hiddenWatch.disconnect();return hiddenUpdates}),0);
  await(mobile?people.tap():people.click());await expect(p.locator('#content .profile .pill').first()).toContainText('附近 · 可交谈');await p.screenshot({path:'browser-shots/'+label+'-panel-reopen.png'});await p.locator('#gameMenuClose').click();await p.locator('#gameSettingsOpen').click();if(!await p.locator('#gameSettingAdvanced').evaluate(el=>el.open))await p.locator('#gameSettingAdvanced summary').click();await p.locator('#gameAdvancedToggle').scrollIntoViewIfNeeded();await p.locator('#gameAdvancedToggle').click();await expect(p.locator('body')).not.toHaveClass(/game-shell/);await expect(p.locator('#content').getByRole('heading',{name:'白曦',exact:true})).toContainText('白曦');await expect(p.locator('#content .profile .pill').first()).toContainText('附近 · 可交谈');assert.deepEqual(errors,[]);console.log('PASS hidden panel render budget '+label+' '+JSON.stringify(measured));await c.close();
 }
 // Actual calendar progression, then natural quick dialogue with a resident.
 // Run ahead of the longer accumulated combat and social regression cases.
 for(const mobile of [false,true]){
  const label=mobile?'mobile':'desktop',c=await ctxFor('past-day-'+label,mobile,390);
  let s=await state(c);for(let i=0;s.world.minute<1920&&i<50;i++)s=await action(c,'ruleStep',{});
  const bai=s.world.npcs.find(n=>n.id==='bai'),yesterday=Math.floor(s.world.minute/1440)-1;assert.ok(bai.diaries.some(d=>d.day===yesterday));
  s=await action(c,'move',{x:bai.x,y:bai.y});assert.equal(mapResidentDistance(s.world.player,s.world.npcs.find(n=>n.id==='bai')),0);
  const {page:p,errors}=await openPrivate(c),chip=p.locator('[data-quick-npc="bai"]').first();await expect(chip).toBeVisible();await(mobile?chip.tap():chip.click());
  const recall=p.locator('#quickRecall'),input=p.locator('#quickInput');await expect(recall).toBeVisible();
  let posts=0;p.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/api/action')&&r.postDataJSON()?.type==='chat')posts++});
  await input.fill('不覆盖这条草稿');await expect(recall).toBeDisabled();await input.clear();await expect(recall).toBeEnabled();
  await(mobile?recall.tap():recall.click());await expect(input).toHaveValue('昨天过得怎么样？');assert.equal(posts,0);
  const done=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().postDataJSON()?.type==='chat');await(mobile?p.locator('#quickSend').tap():p.locator('#quickSend').click());const res=await done,j=await res.json();assert.equal(res.status(),200,j.error);assert.match(j.reply,/昨天（第1天）/);assert.doesNotMatch(j.reply,/第2天/);
  const saved=j.world.npcs.find(n=>n.id==='bai').chat.at(-1);assert.ok(saved.evidenceIds?.length);assert.equal(saved.source,'rule');await expect(p.locator('#quickLog')).toContainText('昨天（第1天）');await p.screenshot({path:'browser-shots/'+label+'-yesterday-recall.png'});assert.equal(posts,1);assert.deepEqual(errors,[]);
  console.log('PASS real '+label+' past-day recall',JSON.stringify({day:yesterday+1,proof:saved.evidenceIds,posts,reply:j.reply}));
  const dayOne=j.world.npcs.find(n=>n.id==='bai').memory.filter(m=>m.mealProof&&Math.floor(m.at/1440)===0).map(m=>m.eventId);assert.ok(dayOne.length);await p.close();
  s=await state(c);for(let i=0;s.world.minute<3360&&i<50;i++)s=await action(c,'ruleStep',{});const after=s.world.npcs.find(n=>n.id==='bai');assert.ok(Math.floor(after.lastMeal.at/1440)>0);
  await action(c,'move',{x:after.x,y:after.y});const opened=await openPrivate(c),p2=opened.page,chip2=p2.locator('[data-quick-npc="bai"]').first();await expect(chip2).toBeVisible();await(mobile?chip2.tap():chip2.click());await p2.locator('#quickInput').fill('第1天吃了什么？');
  const done2=p2.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().postDataJSON()?.type==='chat');await(mobile?p2.locator('#quickSend').tap():p2.locator('#quickSend').click());const res2=await done2,j2=await res2.json();assert.equal(res2.status(),200,j2.error);const reply2=j2.world.npcs.find(n=>n.id==='bai').chat.at(-1);assert.deepEqual(reply2.evidenceIds,dayOne);assert.match(j2.reply,/第1天.*实际吃了/);assert.doesNotMatch(j2.reply,/第2天|第3天/);await expect(p2.locator('#quickLog')).toContainText('第1天');await p2.screenshot({path:'browser-shots/'+label+'-old-meal-recall.png'});assert.deepEqual(opened.errors,[]);
  console.log('PASS actual '+label+' old meal after later meal',JSON.stringify({old:dayOne,later:after.lastMeal.eventId,reply:j2.reply}));await p2.close();
  const oldGreeting=j2.world.npcs.find(n=>n.id==='lan'),greeting=oldGreeting.memory.find(m=>m.greetingProof?.otherId==='mi'&&Math.floor(m.at/1440)===1);assert.ok(greeting);assert.notEqual(oldGreeting.lastSocial.eventId,greeting.eventId);await action(c,'move',{x:oldGreeting.x,y:oldGreeting.y});const socialPage=await openPrivate(c),p3=socialPage.page,greetingChip=p3.locator('[data-quick-npc="lan"]').first();await expect(greetingChip).toBeVisible();await(mobile?greetingChip.tap():greetingChip.click());await p3.locator('#quickInput').fill('第2天和谁聊天了？');
  const done3=p3.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().postDataJSON()?.type==='chat');await(mobile?p3.locator('#quickSend').tap():p3.locator('#quickSend').click());const res3=await done3,j3=await res3.json();assert.equal(res3.status(),200,j3.error);const reply3=j3.world.npcs.find(n=>n.id==='lan').chat.at(-1);assert.ok(reply3.evidenceIds.includes(greeting.eventId));assert.match(j3.reply,/蜜芽互相问候/);assert.doesNotMatch(j3.reply,/第3天/);await expect(p3.locator('#quickLog')).toContainText('蜜芽互相问候');await p3.screenshot({path:'browser-shots/'+label+'-old-greeting-recall.png'});assert.deepEqual(socialPage.errors,[]);
  console.log('PASS actual '+label+' old greeting after newer social event',JSON.stringify({old:greeting.eventId,later:oldGreeting.lastSocial.eventId,reply:j3.reply}));await p3.close();
  const visitor=j3.world.npcs.find(n=>n.id==='bai'),oldVisits=visitor.memory.filter(m=>m.arrivalResidentId==='bai'&&Math.floor(m.at/1440)===0);assert.ok(oldVisits.length);assert.ok(visitor.memory.some(m=>m.arrivalResidentId==='bai'&&Math.floor(m.at/1440)>0));await action(c,'move',{x:visitor.x,y:visitor.y});const routePage=await openPrivate(c),p4=routePage.page,routeChip=p4.locator('[data-quick-npc="bai"]').first();await expect(routeChip).toBeVisible();await(mobile?routeChip.tap():routeChip.click());await p4.locator('#quickInput').fill('第1天去了哪些地方？');
  const done4=p4.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().postDataJSON()?.type==='chat');await(mobile?p4.locator('#quickSend').tap():p4.locator('#quickSend').click());const res4=await done4,j4=await res4.json();assert.equal(res4.status(),200,j4.error);const reply4=j4.world.npcs.find(n=>n.id==='bai').chat.at(-1),chosen=reply4.evidenceIds.map(id=>oldVisits.find(m=>m.eventId===id));assert.ok(chosen.length&&chosen.every(Boolean));assert.equal(new Set(chosen.map(m=>m.placeId)).size,chosen.length);assert.match(j4.reply,/第1天.*实际抵达/);assert.doesNotMatch(j4.reply,/第2天|第3天/);await expect(p4.locator('#quickLog')).toContainText('实际抵达');await p4.screenshot({path:'browser-shots/'+label+'-old-arrival-recall.png'});assert.deepEqual(routePage.errors,[]);
  console.log('PASS actual '+label+' old distinct arrivals after later visits',JSON.stringify({old:reply4.evidenceIds,places:chosen.map(m=>m.placeId),reply:j4.reply}));await c.close();
 }
 // Desktop: actual unselected J hit, visible target HP meter, H keydown dodge.
 {
  const c=await ctxFor('desktop');await position(c,'moss1');const {page:p,errors}=await openPrivate(c);await ready(p,'combatPrimary');
  const j=await requestFromInput(p,'strike',()=>p.keyboard.press('j'));assert.ok(j.adventureEffect?.damage>0);assert.equal(j.adventureEffect.power,false);await hud(p,j);
  await expect(p.locator('#combatLockText')).toContainText('无需锁定');
  await expect(p.locator('#combatIntelToggle')).toBeHidden();await expect(p.locator('#combatIntel')).toBeVisible();await expect(p.locator('#combatIntel .adventure-reward')).toBeVisible();

  const meter=p.locator('.adventure-map-label[data-monster-health="wounded"],.adventure-map-label[data-monster-health="critical"]');await expect(meter.first()).toBeAttached();
  await p.screenshot({path:'browser-shots/desktop-combat.png'});await ready(p,'combatDodge');const d=await requestFromInput(p,'dodge',()=>p.keyboard.down('h'));await p.keyboard.up('h');assert.ok(d.dodge&&d.path.length>=1&&d.path.length<=2);assert.notDeepEqual(d.dodge.from,d.dodge.to);await hud(p,d);
  assert.deepEqual(errors,[]);console.log('PASS desktop J unlocked actual hit:',j.adventureEffect.damage,'H dodge:',d.path.length,'HUD',view(d).hp);await c.close();
 }
 // Actual level unlock and K from a separately trained private synthetic save.
 {
  const c=await ctxFor('power');await train(c);await position(c,'bat1');const {page:p,errors}=await openPrivate(c);await ready(p,'combatPower');
  const j=await requestFromInput(p,'powerStrike',()=>p.keyboard.press('k'));assert.equal(j.adventureEffect?.power,true);assert.ok(j.adventureEffect.damage>0);assert.equal(view(j).focus,0);await hud(p,j);assert.deepEqual(errors,[]);console.log('PASS desktop K actual charge:',j.adventureEffect.damage);await c.close();
 }
 // Guard timing: real level 2 + naturally scheduled enemy windup. No injected state.
 {
  const c=await ctxFor('guard');await train(c);await position(c,'bat1');const {page:p,errors}=await openPrivate(c);await expect(p.locator('#combatGuard')).toHaveAttribute('data-guard','ready',{timeout:10000});
  const j=await requestFromInput(p,'guardStrike',()=>p.keyboard.press('l'));assert.equal(j.adventureEffect?.guard,true);assert.ok(j.adventureEffect.damage>0);await hud(p,j);assert.deepEqual(errors,[]);console.log('PASS desktop L actual guard strike:',j.adventureEffect.damage);await c.close();
 }
 // Mobile Chromium emulation: real pointer/touch input, not JS click or direct API.
 for(const width of [320,390]){
  const c=await ctxFor('mobile-'+width,true,width);await position(c,'moss1');const {page:p,errors}=await openPrivate(c);await ready(p,'combatPrimary');
  const j=await requestFromInput(p,'strike',()=>p.locator('#combatPrimary').tap());assert.ok(j.adventureEffect?.damage>0);await hud(p,j);
  await expect(p.locator('#combatQuestSummary')).toBeHidden();
  const toggle=p.locator('#combatIntelToggle'),intel=p.locator('#combatIntel'),stats=p.locator('#combatStats');
  await expect(toggle).toBeVisible();await expect(toggle).toHaveAttribute('aria-expanded','false');await expect(intel).toBeHidden();
  await expect(p.locator('#combatLockText')).toBeVisible();await expect(p.locator('#gamePlayerHUD')).toBeVisible();await expect(p.locator('#combatRetreat')).toBeVisible();
  const compact=await stats.boundingBox();await p.screenshot({path:'browser-shots/mobile-'+width+'-intel-compact.png'});
  await toggle.tap();await expect(toggle).toHaveAttribute('aria-expanded','true');await expect(intel).toBeVisible();await expect(intel.locator('.adventure-reward')).toBeVisible();
  const expanded=await stats.boundingBox();assert.ok(expanded.height>compact.height+10,JSON.stringify({compact,expanded}));
  await p.screenshot({path:'browser-shots/mobile-'+width+'-intel-expanded.png'});
  await toggle.tap();await expect(intel).toBeHidden();await expect(toggle).toHaveAttribute('aria-expanded','false');
  console.log('PASS '+width+'px real compact combat disclosure: '+compact.height+'→'+expanded.height+'px, visible HP/lock/retreat');

  // Measure actual DOM rectangles after the camera's normal easing. No
  // movement/state injection: the player label must clear the real HUD.
  const clearance=await p.waitForFunction(()=>{const l=[...document.querySelectorAll('#mapLabels .actor-name')].find(e=>e.textContent.startsWith('你 ·'));const h=document.querySelector('#gameCombatHUD');if(!l||!h||l.hidden||l.classList.contains('collision-hidden'))return null;const a=l.getBoundingClientRect(),b=h.getBoundingClientRect();return a.width>0&&a.left>=b.right+2&&a.right<=innerWidth?{left:a.left,hudRight:b.right,gap:a.left-b.right,right:a.right}:null},null,{timeout:5000});
  const gap=await clearance.jsonValue();assert.ok(gap.gap>=2);console.log('PASS '+width+'px clear player label',JSON.stringify(gap));
  await p.screenshot({path:'browser-shots/mobile-'+width+'-combat.png'});
  await ready(p,'combatDodge');const d=await requestFromInput(p,'dodge',()=>p.locator('#combatDodge').tap());assert.ok(d.dodge&&d.path.length>=1);await hud(p,d);assert.deepEqual(errors,[]);console.log('PASS '+width+'x844 touch J and dodge:',j.adventureEffect.damage,d.path.length);await c.close();
 }
 // v2.6: real earned loot, existing map chips, explicit donation, and
 // subsequent actual NPC occupation completion. Run separately on desktop/mobile.
 async function kill(c,id){await position(c,id);for(let n=0;n<5;n++){await sleep(600);const j=await action(c,'adventure',{operation:'strike',target:id});if(j.adventureEffect?.victory)return j;}throw Error('expected actual victory '+id)}
 for(const mobile of [false,true]){
  const size=mobile?'mobile':'desktop',c=await ctxFor('workshop-'+size,mobile);await train(c);await kill(c,'moss3');await action(c,'move',{x:36,y:8});
  const reserved=await state(c);assert.equal(workshopMaterialView(reserved.world).entries.find(e=>e.item==='mossGel').surplus,0);
  let {page:p,errors}=await openPrivate(c);
  const sample=()=>p.locator('[data-nearby-landmark="workshop-samples"]');
  await expect(sample()).toBeVisible();await sample().click();await expect(p.getByRole('heading',{name:/工坊试片 · 0\/5/})).toBeVisible();
  await expect(p.locator('[data-workshop-material="mossGel"]')).toBeDisabled();await expect(p.getByText(/取得安全余量还需 1 份/).first()).toBeVisible();
  assert.deepEqual(errors,[]);await p.close();
  await action(c,'ruleStep',{});await action(c,'ruleStep',{});await kill(c,'moss1');await action(c,'move',{x:36,y:8});
  let before=await state(c);const row=workshopMaterialView(before.world).entries.find(e=>e.item==='mossGel');assert.equal(row.held,4);assert.equal(row.surplus,1);assert.equal(row.canDeposit,true);
  ({page:p,errors}=await openPrivate(c));await expect(sample()).toBeVisible();await sample().click();const deposit=p.locator('[data-workshop-material="mossGel"]');await expect(deposit).toBeEnabled();
  const j=await requestFromInput(p,'deposit',()=>mobile?deposit.tap():deposit.click());const pending=workshopMaterialView(j.world);assert.equal(pending.pending,'mossGel');assert.equal(pending.complete,0);assert.equal(j.world.player.coins,before.world.player.coins+4);assert.equal(pending.entries.find(e=>e.item==='mossGel').held,3);
  await expect(p.getByText(/已交付，等待砾石完成下一次完整1小时实际工作/)).toBeVisible();assert.equal(await deposit.count(),0,"deposit control absent after actual state change");await p.screenshot({path:'browser-shots/'+size+'-workshop-waiting.png'});assert.deepEqual(errors,[]);await p.close();
  assert.equal(pending.nextWorkDay,false);
  let after=await action(c,'ruleStep',{});const late=workshopMaterialView(after.world);assert.equal(late.pending,'mossGel');assert.equal(late.complete,0);assert.equal(late.nextWorkDay,true);
  assert.ok(after.world.events.some(e=>e.eventType==='professionComplete'&&e.npcId==='shi'&&e.placeId==='workshop'&&e.minutes===60&&Math.floor(e.at/1440)===Math.floor(after.world.minute/1440)));
  ({page:p,errors}=await openPrivate(c));await expect(sample()).toBeVisible();await (mobile?sample().tap():sample().click());await expect(p.getByText(/今日完整工坊工作已完成；需等待下个游戏日的完整工作/)).toBeVisible();await p.screenshot({path:'browser-shots/'+size+'-workshop-next-day.png'});assert.deepEqual(errors,[]);await p.close();
  const day=Math.floor(after.world.minute/1440);while(Math.floor(after.world.minute/1440)===day)after=await action(c,'ruleStep',{});
  assert.equal(workshopMaterialView(after.world).nextWorkDay,false);assert.equal(workshopMaterialView(after.world).pending,'mossGel');
  for(let i=0;i<7*48&&workshopMaterialView(after.world).pending;i++)after=await action(c,'ruleStep',{});
  console.log('PASS '+size+' actual missed full workshop shift, day boundary cue cleared, no fabricated completion');
  const done=workshopMaterialView(after.world),result=done.entries.find(e=>e.item==='mossGel');assert.equal(done.complete,1);assert.equal(result.contributed,true);assert.ok(result.record.completedAt-60>=result.record.at);assert.ok(after.world.events.some(e=>e.id===result.record.completedId&&e.eventType==='workshopMaterialSampled'));assert.equal(after.world.player.coins,before.world.player.coins+4);assert.equal(after.model.configured,false);
  ({page:p,errors}=await openPrivate(c));await sample().click();await expect(p.getByRole('heading',{name:/工坊试片 · 1\/5/})).toBeVisible();await expect(p.getByText(/已完成真实试片 · 你的贡献/)).toBeVisible();assert.equal(await p.locator('[data-workshop-material="mossGel"]').count(),0,"deposit control absent after actual state change");await p.screenshot({path:'browser-shots/'+size+'-workshop-complete.png'});assert.deepEqual(errors,[]);console.log('PASS '+size+' actual workshop GUI, reserve3, pay4, later real work, proof',result.record.completedId);await p.close();
  // Natural rule ticks, no injected memory or relationships. Only genuine
  // simulated conversations can produce the second resident's knowledge.
  let relay,news=after;
  for(let i=0;i<21*48&&!relay;i++){news=await action(c,'ruleStep',{});relay=workshopMaterialRelays(news.world).find(r=>r.item==='mossGel')}
  assert.ok(relay,'genuine second natural workshop conversation');
  const direct=workshopMaterialShares(news.world).find(r=>r.item==='mossGel'),names=workshopMaterialView(news.world).entries.find(e=>e.item==='mossGel').wordOfMouth;
  assert.equal(relay.shareId,direct.eventId);assert.equal(relay.senderId,direct.listenerId);assert.equal(new Set(['shi',relay.senderId,relay.receiverId]).size,3);assert.equal(names.length,3);assert.equal(news.world.player.coins,before.world.player.coins+4);
  ({page:p,errors}=await openPrivate(c));await expect(sample()).toBeVisible();await (mobile?sample().tap():sample().click());
  await expect(p.locator('[data-workshop-news="mossGel"]')).toContainText(names.join(' → '));await p.screenshot({path:'browser-shots/'+size+'-workshop-news.png'});assert.deepEqual(errors,[]);await p.close();
  const actual=await state(c),n=actual.world.npcs.find(n=>n.id===relay.receiverId);assert.ok(n);await action(c,'move',{x:n.x,y:n.y});
  ({page:p,errors}=await openPrivate(c));const quick=p.locator('[data-quick-npc="'+relay.receiverId+'"]').first();await expect(quick).toBeVisible({timeout:15000});await (mobile?quick.tap():quick.click());await expect(p.locator('#quickDialog')).toBeVisible();await p.locator('#quickInput').fill('工坊试片进度？');
  const reply=p.waitForResponse(r=>{const req=r.request();if(!r.url().endsWith('/api/action')||req.method()!=='POST')return false;try{return req.postDataJSON()?.type==='chat'&&req.postDataJSON()?.npc===relay.receiverId}catch{return false}},{timeout:10000});
  await (mobile?p.locator('#quickSend').tap():p.locator('#quickSend').click());const res=await reply;assert.equal(res.status(),200);const q=await res.json();assert.equal(q.model.configured,false);await expect(p.locator('#quickLog')).toContainText(names[1]+'向我转述');await expect(p.locator('#quickLog')).toContainText('没有参与制作或亲眼看见');
  await p.screenshot({path:'browser-shots/'+size+'-rumor-chat.png'});assert.deepEqual(errors,[]);console.log('PASS '+size+' genuine three-resident workshop news '+names.join(' → ')+' and truthful second-hand chat '+relay.eventId);await c.close();
 }
 // v2.7: genuine progression through the public gameplay API, then real
 // desktop/mobile wide-telegraph input. The late-game save is synthetic
 // but exclusively earned through legal actions, never injected.
 {
  const id='ruins-progression',c=await ctxFor(id);
  const recover=async(c)=>{let j=await action(c,'move',{x:12,y:10});if(view(j).hp<view(j).maxHP)j=await action(c,'adventure',{operation:'rest'});return j};
  const gear=async(c,id,operation)=>{await action(c,'move',{x:36,y:8});await action(c,'adventure',{operation,item:id});return action(c,'adventure',{operation:'equip',item:id})};
  const defeat=async(c,id)=>{await recover(c);let j=await state(c),m=view(j).monsters.find(m=>m.id===id);
   for(let n=0;(!m.alive||m.behavior==='returning')&&n<16;n++){j=await action(c,'ruleStep',{});m=view(j).monsters.find(m=>m.id===id)}
   assert.ok(m.alive&&m.behavior!=='returning',id+' ready');await position(c,id);
   for(let n=0;n<20;n++){if(id==='wisp2'&&!view(await state(c)).monsters.find(m=>m.id===id).near)await position(c,id);await sleep(620);j=await action(c,'adventure',{operation:'strike',target:id});assert.notEqual(j.relocated,true);if(j.adventureEffect?.victory)return j}
   throw Error('real progression did not defeat '+id);
  };
  await gear(c,'ironSword','buy');await gear(c,'leather','buy');
  for(const id of ['moss1','moss2','moss3','bat1','bat2'])await defeat(c,id);
  await gear(c,'forestBlade','forge');await defeat(c,'crab1');await defeat(c,'crab2');await gear(c,'crystalArmor','forge');
  for(const id of ['crab1','guardian','crab2','bat1','fox1','fox2'])await defeat(c,id);
  await gear(c,'stormBlade','forge');await defeat(c,'skyWarden');await gear(c,'skyArmor','forge');await defeat(c,'fox1');
  let j=await state(c);assert.equal(view(j).level,7);
  // Real ranged monster from an earned Lv.7 save: approach a valid firing
  // tile, read its windup, and dodge the exact marked cells with H/touch.
  async function runePosition(context){
   let a=await recover(context),v=view(a),m=v.monsters.find(m=>m.id==='wisp2');
   for(let n=0;(!m.alive||m.behavior==='returning')&&n<16;n++){a=await action(context,'ruleStep',{});v=view(a);m=v.monsters.find(m=>m.id==='wisp2')}
   assert.equal(m.available,true);
   const choices=[];
   for(let y=4;y<=6;y++)for(let x=71;x<=74;x++){
    const point={x,y},w={...a.world,player:{...a.world.player,...point}},vv=adventureView(w,Date.now()),enemy=vv.monsters.find(m=>m.id==='wisp2');
    if(enemy.dangerNear&&!enemy.near&&adventureThreatCandidate(w,vv)?.id==='wisp2'){
     const tt={id:'wisp2',phase:'windup',lastAt:Date.now(),nextAt:Date.now()+2200,aimX:x,aimY:y};
     const plan=adventureDodgePlan(w,{...vv,wildThreat:tt},'away'),dest=plan?.path.at(-1);
     if(dest&&dest.x>=68&&dest.x<=74&&dest.y>=2&&dest.y<=8&&Math.abs(dest.x-x)+Math.abs(dest.y-y)>1)choices.push(point);
    }
   }
   assert.ok(choices.length,'legal ranged firing position with in-zone escape');
   const moved=await action(context,'move',choices[0]),after=view(moved);assert.equal(adventureThreatCandidate(moved.world,after)?.id,'wisp2');assert.equal(after.monsters.find(m=>m.id==='wisp2').near,false);return moved;
  }
  async function actualRuneDodge(context,mobile,label){
   await runePosition(context);const {page:p,errors}=await openPrivate(context);
   const status=p.locator('#combatThreatStatus');await expect(status).toContainText('固定落印',{timeout:15000});
   const warning=await p.waitForFunction(()=>{const e=document.querySelector('#combatThreatStatus b');const n=parseFloat(e?.textContent||'');return n>=1.5?n:null},null,{timeout:15000});assert.ok(await warning.jsonValue()>=1.5);
   const before=await state(context),v=view(before),t=v.wildThreat,m=v.monsters.find(m=>m.id==='wisp2');assert.equal(t.id,'wisp2');assert.equal(t.phase,'windup');assert.equal(t.nextAt-t.lastAt,2200);
   assert.deepEqual([t.aimX,t.aimY],[before.world.player.x,before.world.player.y]);assert.ok(adventureThreatTiles(m,t).some(q=>q.x===t.aimX&&q.y===t.aimY));
   if(!mobile){const marked=await p.evaluate(()=>{const v=adventureView(W,adventureControlNow()),m=v.monsters.find(m=>m.id==='wisp2'),expected=adventureThreatTiles(m,v.wildThreat).map(q=>[q.x*T+T/2,q.y*T+T/2]),target=adventureDesktopCameraTarget(W);return {expected,actual:target?.marks.map(q=>[q.x,q.y]),same:target===adventureDesktopCameraTarget(W)}});assert.deepEqual(marked.actual,marked.expected);assert.equal(marked.same,true);console.log('PASS desktop actual distant rune aim cached '+JSON.stringify(marked));}
   await p.screenshot({path:'browser-shots/'+label+'-rune-warning.png'});
   await ready(p,'combatDodge');const d=await requestFromInput(p,'dodge',()=>mobile?p.locator('#combatDodge').tap():p.keyboard.press('h'));assert.equal(d.dodge.escaped,true);assert.equal(d.path.length,2);
   const after=view(d);assert.equal(after.monsters.find(m=>m.id==='wisp2').dangerNear,false);
   assert.equal(after.wildThreat?.aimX,t.aimX);assert.equal(after.wildThreat?.aimY,t.aimY);await expect(p.locator('#combatThreatStatus')).toHaveAttribute('data-safe-mark','true',{timeout:1200});await expect(p.locator('#combatThreatStatus')).toContainText('已离开标记，勿返回');
   await p.screenshot({path:'browser-shots/'+label+'-rune-escaped.png'});
   assert.deepEqual(errors,[]);console.log('PASS '+label+' fixed rune cast stays '+t.aimX+','+t.aimY+' after actual two-cell escape; HP '+v.hp+'→'+after.hp);await p.close();
  }
  async function actualRuneSkirmish(context,mobile,label){
   let a=await recover(context),v=view(a),m=v.monsters.find(m=>m.id==='wisp2');const choices=[];
   // The preceding genuine dodge disengages this enemy. Wait for its actual
   // return to the patrol before selecting a legal adjacent firing tile.
   for(let step=0;step<20&&!choices.length;step++){
    v=view(a);m=v.monsters.find(m=>m.id==='wisp2');
    if(m.available)for(const [dx,dy] of [[0,-1],[-1,0],[1,0],[0,1]]){const point={x:m.x+dx,y:m.y+dy},w={...a.world,player:{...a.world.player,...point}},vv=adventureView(w,Date.now());const next=adventureRuneReposition(ADVENTURE_MONSTERS.wisp2,m,point);if(next&&adventureThreatCandidate(w,vv)?.id==='wisp2')choices.push({point,next})}
    if(!choices.length)a=await action(context,'ruleStep',{});
   }
   assert.ok(choices.length,'legal adjacent setup for actual ranged retreat after return: '+JSON.stringify({x:m.x,y:m.y,behavior:m.behavior,minute:a.world.minute}));const setup=choices[0];a=await action(context,'move',setup.point);const start=view(a).monsters.find(m=>m.id==='wisp2');assert.equal(start.available,true);assert.equal(start.near,true);assert.equal(adventureThreatCandidate(a.world,view(a))?.id,'wisp2');assert.deepEqual(adventureRuneReposition(ADVENTURE_MONSTERS.wisp2,start,a.world.player),setup.next);const {page:p,errors}=await openPrivate(context);
   const status=p.locator('#combatThreatStatus');await expect(status).toContainText('固定落印',{timeout:15000});
   const done=p.waitForResponse(async r=>{if(!r.url().endsWith('/api/action')||r.request().postDataJSON()?.operation!=='pulse')return false;try{return (await r.json())?.adventureReposition?.target==='wisp2'}catch{return false}},{timeout:15000});
   await expect(status).toContainText('可能后撤',{timeout:15000});await p.screenshot({path:'browser-shots/'+label+'-rune-skirmish-recover.png'});
   const rr=await done,j=await rr.json();assert.equal(rr.status(),200);const after=view(j),enemy=after.monsters.find(m=>m.id==='wisp2'),t=after.wildThreat;assert.deepEqual(j.adventureReposition.from,{x:start.x,y:start.y});assert.deepEqual(j.adventureReposition.to,setup.next);assert.deepEqual(j.adventureMovement.routes.wisp2,[setup.next]);assert.equal(enemy.near,false);assert.equal(t.phase,'windup');assert.deepEqual([t.aimX,t.aimY],[setup.point.x,setup.point.y]);assert.equal(t.nextAt-t.lastAt,2200);assert.equal(j.adventureThreatEffect,undefined);assert.equal(j.model.used,0);await expect(status).toContainText('固定落印');await p.screenshot({path:'browser-shots/'+label+'-rune-skirmish-relocated.png'});assert.deepEqual(errors,[]);console.log('PASS real '+label+' rune skirmish retreat '+JSON.stringify(j.adventureReposition)+' fixed mark '+t.aimX+','+t.aimY+' with full 2.2s warning');await p.close();
  }
  await actualRuneDodge(c,false,'desktop');await actualRuneSkirmish(c,false,'desktop');
  const runeTouch=await ctxFor(id,true,390);await actualRuneDodge(runeTouch,true,'mobile');await actualRuneSkirmish(runeTouch,true,'mobile');await runeTouch.close();
  await defeat(c,'wisp1');await defeat(c,'wisp2');j=await gear(c,'echoBlade','forge');assert.equal(view(j).level,8);assert.equal(view(j).gear.weapon,'echoBlade');
  console.log('PASS genuine level 1–8 setup, first echo gear, XP',view(j).xp);
  async function widePosition(c){await recover(c);let j=await state(c),m=view(j).monsters.find(m=>m.id==='ruinSentinel');for(let n=0;(!m.alive||m.behavior==='returning')&&n<16;n++){j=await action(c,'ruleStep',{});m=view(j).monsters.find(m=>m.id==='ruinSentinel')}assert.equal(m.available,true,'sentinel has actually returned');if(view(j).dodgeCooldown>0)await sleep(view(j).dodgeCooldown+100);const point=adventureThreatTiles(m).find(p=>p.x===m.x&&p.y===m.y+2);assert.ok(point);const moved=await action(c,'move',point),v=view(moved),e=v.monsters.find(m=>m.id==='ruinSentinel');assert.equal(e.near,false);assert.equal(e.dangerNear,true);assert.equal(adventureThreatCandidate(moved.world,v).id,'ruinSentinel');return moved}
  async function actualWideDodge(context,mobile,label){
   const before=await widePosition(context),hp=view(before).hp;const {page:p,errors}=await openPrivate(context);
   await expect(p.locator('#combatThreatStatus')).toContainText('2格范围',{timeout:15000});
   await expect(p.locator('#combatThreatStatus .combat-threat-timer')).toBeVisible();if(mobile){await expect(p.locator('#combatIntelToggle')).toHaveAttribute('aria-expanded','false');await expect(p.locator('#combatIntel')).toBeHidden();await expect(p.locator('#combatThreatStatus')).toBeVisible();}

   await expect(p.locator('#combatLockText')).toContainText('靠近后攻击');
   // The live warning's DOM is synchronized to a real pulse; this may be a
   // subsequent warning after opening settings, so record current HP from UI.
   const warning=await p.waitForFunction(()=>{const e=document.querySelector('#combatThreatStatus b');if(!e)return null;const n=parseFloat(e.textContent);return n>=1.5?n:null},null,{timeout:15000});
   assert.ok(await warning.jsonValue()>=1.5);
   if(mobile){const gap=await p.waitForFunction(()=>{const l=document.querySelector('#mapLabels .adventure-map-label[aria-label*="ruinSentinel"]'),h=document.querySelector('#gamePlayerHUD');if(!l||!h||l.hidden||l.classList.contains('collision-hidden'))return null;const a=l.getBoundingClientRect(),b=h.getBoundingClientRect();return a.width>0&&(a.left>=b.right+2||a.top>=b.bottom+2)&&a.right<=innerWidth?{left:a.left,hudRight:b.right,top:a.top,hudBottom:b.bottom}:null},null,{timeout:2500});console.log('PASS mobile sentinel nameplate clear of HP HUD',JSON.stringify(await gap.jsonValue()))}
   await p.screenshot({path:'browser-shots/'+label+'-ruins-warning.png'});
   await ready(p,'combatDodge');const d=await requestFromInput(p,'dodge',()=>mobile?p.locator('#combatDodge').tap():p.keyboard.press('h'));
   assert.equal(d.dodge.escaped,true);assert.ok(d.path.length>=1&&d.path.length<=2);const after=view(d),m=after.monsters.find(m=>m.id==='ruinSentinel');assert.equal(m.dangerNear,false);assert.ok(after.hp<=hp);await hud(p,d);
   assert.equal(after.wildThreat?.phase,'windup');await expect(p.locator('#combatThreatStatus')).toHaveAttribute('data-safe-mark','true',{timeout:1200});await expect(p.locator('#combatThreatStatus')).toContainText('已离开标记，勿返回');await expect(p.locator('#combatThreatStatus .combat-threat-timer')).toBeVisible();await p.screenshot({path:'browser-shots/'+label+'-safe-mark.png'});console.log('PASS '+label+' live escaped mark stays visible without red danger');
   const extraDelay=mobile?350:180,pulses=[],checkpoint=await p.evaluate(()=>({now:adventureControlNow(),deadline:W.player.adventure.wildThreat.nextAt,player:{x:W.player.x,y:W.player.y},traveling:playerTraveling()}));
   const observePulse=async r=>{if(r.url().endsWith('/api/action')&&r.request().postDataJSON()?.operation==='pulse'){try{const j=await r.json();pulses.push({at:Date.now(),status:r.status(),threat:j.world?.player?.adventure?.wildThreat,receipt:j.receipt,skipped:j.skipped})}catch{}}};p.on('response',observePulse);
   await p.route(origin+'/api/action',async route=>{await sleep(extraDelay);return route.continue()});
   // The existing 850ms polling cadence plus injected transit delay can
   // settle a valid warning later than an arbitrary 3.5s from this screenshot.
   // Bound the wait against its actual remaining authoritative deadline.
   const counterTimeout=Math.max(0,checkpoint.deadline-checkpoint.now)+850+extraDelay+850;
   try{await expect(p.locator('#combatThreatStatus')).toHaveAttribute('data-counter-open','true',{timeout:counterTimeout})}catch(e){console.log('COUNTER WAIT DIAGNOSTIC',JSON.stringify({label,checkpoint,counterTimeout,pulses,client:await p.evaluate(()=>({now:adventureControlNow(),local:Date.now(),threat:W.player.adventure.wildThreat,busy,pulse:adventurePulseInFlight,locked:adventureUILocked(),traveling:playerTraveling(),pending:adventurePending,held:heldKeys.size,hidden:document.hidden,route:(walkRoutes.player||[]).length,selected:adventureSelected}))}));throw e}finally{p.off('response',observePulse)}
   await expect(p.locator('#combatThreatStatus')).toContainText('反击机会');await expect(p.locator('#combatApproach')).toHaveText('靠近回响守卫');
   const opportunity=await p.evaluate(()=>{const v=adventureView(W,adventureControlNow());return {bonus:v.monsters.find(m=>m.id==='ruinSentinel').counterBonus,base:v.monsters.find(m=>m.id==='ruinSentinel').damage,deadline:v.wildThreat.nextAt,settledAt:v.wildThreat.lastAt,coins:W.player.coins,xp:v.xp}});assert.ok(opportunity.bonus>=2&&opportunity.bonus<=6);const settlementLag=opportunity.settledAt-checkpoint.deadline;assert.ok(settlementLag>=0&&settlementLag<=extraDelay+850,JSON.stringify({settlementLag,checkpoint,opportunity,pulses}));console.log("COUNTER SETTLEMENT "+JSON.stringify({label,settlementLag,artificialPostDelayMs:extraDelay}));
   await p.screenshot({path:'browser-shots/'+label+'-counter-open.png'});const start=Date.now();
   await ready(p,'combatApproach');await (mobile?p.locator('#combatApproach').tap():p.locator('#combatApproach').click());await ready(p,'combatPrimary');
   const counter=await requestFromInput(p,'strike',()=>mobile?p.locator('#combatPrimary').tap():p.keyboard.press('j'));assert.equal(counter.adventureEffect.target,'ruinSentinel');assert.equal(counter.adventureEffect.recoveryBonus,opportunity.bonus);assert.equal(counter.adventureEffect.damage,opportunity.base+opportunity.bonus);assert.equal(counter.world.player.coins,opportunity.coins);assert.equal(view(counter).xp,opportunity.xp);await expect(p.locator('#combatThreatStatus')).not.toHaveAttribute('data-counter-open','true');await p.screenshot({path:'browser-shots/'+label+'-counter-hit.png'});
   assert.deepEqual(errors,[]);console.log('COUNTER LATENCY '+JSON.stringify({label,artificialPostDelayMs:extraDelay,uiToHitMs:Date.now()-start,remainingAtCueMs:opportunity.deadline-start,actualDamage:counter.adventureEffect.damage,bonus:counter.adventureEffect.recoveryBonus,actualHP:view(counter).hp}));await p.unroute(origin+'/api/action');await p.close();
  }
  await actualWideDodge(c,false,'desktop');await c.close();
  const touch=await ctxFor(id,true,390);await actualWideDodge(touch,true,'mobile');
  const win=await defeat(touch,'ruinSentinel');assert.ok(win.adventureEffect.victory);assert.equal(view(win).loot.echoShard,3);
  const done=await gear(touch,'echoArmor','forge');assert.equal(view(done).gear.armor,'echoArmor');assert.equal(view(done).loot.echoShard,0);assert.equal(done.model.configured,false);console.log('PASS genuine sentinel victory and echo armor, zero model');
  // v2.8: the same real synthetic traveler now has a genuine boss proof.
  // Start at the on-map stone console, use the real nearby route button,
  // then actual touchscreen or keyboard interaction; no injected receipts.
  const survey=async c=>ruinsSurveyView((await state(c)).world);
  await action(touch,'move',{x:RUINS_SURVEY_CONSOLE.x,y:RUINS_SURVEY_CONSOLE.y});
  const beforeSurvey=await state(touch);assert.equal(ruinsSurveyView(beforeSurvey.world).count,0);
  let {page:p,errors}=await openPrivate(touch);
  async function movedFromUI(p,trigger){const wait=p.waitForResponse(r=>{const req=r.request();if(!r.url().endsWith('/api/action')||req.method()!=='POST')return false;try{return req.postDataJSON()?.type==='move'}catch{return false}},{timeout:10000});await trigger();const r=await wait;assert.equal(r.status(),200);return r.json()}
  const localNext=p.locator('[data-nearby-landmark="ruins-next"]');await expect(localNext).toBeVisible();const route=await movedFromUI(p,()=>localNext.tap());assert.equal(ruinsSurveyView(route.world).count,0);
  const first=ruinsSurveyView(route.world).sites.find(s=>s.canRead);assert.ok(first);
  const readFirst=p.locator('[data-nearby-landmark="ruins-'+first.id+'"]');await expect(readFirst).toBeVisible({timeout:15000});await expect(readFirst).toBeEnabled({timeout:15000});
  const one=await requestFromInput(p,'readRuinsTablet',()=>readFirst.tap());assert.equal(ruinsSurveyView(one.world).count,1);assert.equal(ruinsSurveyView(one.world).sites.find(s=>s.id===first.id).read,true);
  await p.screenshot({path:'browser-shots/mobile-ruins-tablet.png'});
  async function nextGuide(p,c,expectedCount,mobile){
   await expect(p.locator('#adventureOpen')).toBeEnabled({timeout:15000});await p.locator('#adventureOpen').click();
   const guide=p.getByRole('region',{name:'云廊遗迹勘测'});await expect(guide).toBeVisible();const button=guide.locator('button[data-adventure-travel^="ruins-guide:"]');await expect(button).toBeVisible();await expect(button).toBeEnabled();
   const moved=await movedFromUI(p,()=>mobile?button.tap():button.click());assert.equal(ruinsSurveyView(moved.world).count,expectedCount);return moved;
  }
  const routeTwo=await nextGuide(p,touch,1,true),second=ruinsSurveyView(routeTwo.world).sites.find(s=>s.canRead);assert.ok(second);
  const readSecond=p.locator('[data-nearby-landmark="ruins-'+second.id+'"]');await expect(readSecond).toBeVisible({timeout:15000});await expect(readSecond).toBeEnabled({timeout:15000});
  const two=await requestFromInput(p,'readRuinsTablet',()=>readSecond.tap());assert.equal(ruinsSurveyView(two.world).count,2);assert.deepEqual(errors,[]);await touch.close();
  const desk=await ctxFor(id);assert.equal((await survey(desk)).count,2);({page:p,errors}=await openPrivate(desk));
  const routeThree=await nextGuide(p,desk,2,false),third=ruinsSurveyView(routeThree.world).sites.find(s=>s.canRead);assert.ok(third);
  const readThird=p.locator('[data-nearby-landmark="ruins-'+third.id+'"]');await expect(readThird).toBeVisible({timeout:15000});await expect(readThird).toBeEnabled({timeout:15000});
  const three=await requestFromInput(p,'readRuinsTablet',()=>p.keyboard.press('f'));assert.equal(ruinsSurveyView(three.world).count,3);assert.equal(ruinsSurveyView(three.world).status,'ready');
  await nextGuide(p,desk,3,false);const finish=p.locator('[data-nearby-landmark="ruins-console"]');await expect(finish).toBeVisible({timeout:15000});await expect(finish).toBeEnabled({timeout:15000});
  const completed=await requestFromInput(p,'completeRuinsSurvey',()=>p.keyboard.press('f'));assert.equal(ruinsSurveyView(completed.world).status,'complete');assert.equal(completed.world.player.coins,beforeSurvey.world.player.coins+18);await expect(finish).toHaveCount(0);await p.screenshot({path:'browser-shots/desktop-ruins-console.png'});assert.deepEqual(errors,[]);assert.equal(completed.model.configured,false);
  await p.close();({page:p,errors}=await openPrivate(desk));assert.equal((await survey(desk)).status,'complete');await expect(p.locator('#mapLabels .ruins-survey-label[aria-label*="回响石台"]')).toContainText('✓');assert.deepEqual(errors,[]);await p.close();
  // Real post-survey trial: wait through ordinary simulation ticks for the
  // guardian to respawn, start at the stone by F, and use normal combat input.
  let trialState=await state(desk);for(let n=0;n<4&&!view(trialState).echoTrial?.canStart;n++)trialState=await action(desk,'ruleStep',{});assert.equal(view(trialState).echoTrial.canStart,true);({page:p,errors}=await openPrivate(desk));
  const startTrial=p.locator('[data-nearby-landmark="echo-trial-start"]');await expect(startTrial).toBeVisible();await expect(startTrial).toBeEnabled();await p.screenshot({path:'browser-shots/desktop-echo-trial-start.png'});
  const accepted=await requestFromInput(p,'startEchoTrial',()=>p.keyboard.press('f'));assert.equal(view(accepted).echoTrial.status,'active');assert.equal(view(accepted).echoTrial.progress,0);
  const treasury={xp:view(accepted).xp,coins:accepted.world.player.coins,loot:view(accepted).loot,kills:view(accepted).kills};await nextGuide(p,desk,3,false);
  async function breakRealSeal(p,c,mobile,index){
   const label=mobile?'mobile':'desktop',lock=p.locator('#combatLockText'),warn=p.locator('#combatThreatStatus');await expect(lock).toContainText('回响封印',{timeout:12000});
   await p.waitForFunction(()=>{const v=adventureView(W,adventureControlNow()),t=v.wildThreat,m=v.monsters.find(x=>x.id==='ruinSentinel');return t?.id===m.id&&t.phase==='windup'&&m.dangerNear&&t.nextAt-adventureControlNow()>1400&&v.dodgeCooldown===0},null,{timeout:18000});
   await ready(p,'combatDodge');
   if(mobile&&index===2){const spacing=await p.waitForFunction(()=>{const m=adventureView(W,adventureControlNow()).monsters.find(m=>m.id==='ruinSentinel'),q=W.player,frame=adventureContactFrame;if(q.x!==m.x||Math.abs(q.y-m.y)!==1||frame?.monsterId!==m.id||Math.abs(frame.player-frame.monster)<26)return null;return {player:[q.x,q.y],monster:[m.x,m.y],logicalDistance:Math.abs(q.y-m.y),offsetGap:Math.abs(frame.player-frame.monster),screenGap:Math.abs(frame.player-frame.monster)*camera.scale}},null,{timeout:2000});console.log('PASS mobile real vertical boss contact clearance '+JSON.stringify(await spacing.jsonValue()));}
   await p.screenshot({path:'browser-shots/'+label+'-echo-trial-shield.png'});const d=await requestFromInput(p,'dodge',()=>mobile?p.locator('#combatDodge').tap():p.keyboard.press('h'));assert.equal(d.dodge.escaped,true);assert.equal(view(d).echoTrial.progress,index-1);
   await expect(warn).toHaveAttribute('data-counter-open','true',{timeout:4500});await expect(warn).toContainText('反击破印');await ready(p,'combatApproach');await(mobile?p.locator('#combatApproach').tap():p.locator('#combatApproach').click());await ready(p,'combatPrimary');
   const hit=await requestFromInput(p,'strike',()=>mobile?p.locator('#combatPrimary').tap():p.keyboard.press('j'));assert.equal(hit.adventureEffect.target,'ruinSentinel');assert.equal(hit.adventureEffect.trialSealBroken,true);assert.equal(hit.adventureEffect.damage,0);assert.equal(view(hit).echoTrial.progress,index);assert.deepEqual({xp:view(hit).xp,coins:hit.world.player.coins,loot:view(hit).loot,kills:view(hit).kills},treasury);await p.screenshot({path:'browser-shots/'+label+'-echo-trial-seal-'+index+'.png'});console.log('PASS real echo trial seal',label,index);return hit;
  }
  await breakRealSeal(p,desk,false,1);assert.deepEqual(errors,[]);await desk.close();
  const trialTouch=await ctxFor(id,true,390);await action(trialTouch,'move',{x:RUINS_SURVEY_CONSOLE.x,y:RUINS_SURVEY_CONSOLE.y});({page:p,errors}=await openPrivate(trialTouch));const pauseTrial=p.locator('[data-nearby-landmark="echo-trial-pause"]');await expect(pauseTrial).toBeVisible();await expect(pauseTrial).toContainText('保留 1/3');const pausedTrial=await requestFromInput(p,'pauseEchoTrial',()=>pauseTrial.tap());assert.equal(view(pausedTrial).echoTrial.status,'paused');assert.equal(view(pausedTrial).echoTrial.progress,1);assert.equal(view(pausedTrial).monsters.find(m=>m.id==='ruinSentinel').trialShield,undefined);assert.deepEqual(errors,[]);await p.close();
  let resumeState=await state(trialTouch);for(let n=0;n<4&&!view(resumeState).echoTrial?.canResume;n++)resumeState=await action(trialTouch,'ruleStep',{});assert.equal(view(resumeState).echoTrial.canResume,true);({page:p,errors}=await openPrivate(trialTouch));const resumeTrial=p.locator('[data-nearby-landmark="echo-trial-resume"]');await expect(resumeTrial).toBeVisible();await expect(resumeTrial).toContainText('已保留 1/3');await p.screenshot({path:'browser-shots/mobile-echo-trial-resume.png'});const resumed=await requestFromInput(p,'resumeEchoTrial',()=>resumeTrial.tap());assert.equal(view(resumed).echoTrial.status,'active');assert.equal(view(resumed).echoTrial.progress,1);assert.deepEqual(errors,[]);await p.close();console.log('PASS mobile real trial pause and reload resume retained 1/3');
  const trialMobileBefore=await state(trialTouch),trialBoss=view(trialMobileBefore).monsters.find(m=>m.id==='ruinSentinel');await action(trialTouch,'move',{x:trialBoss.x,y:trialBoss.y+1});({page:p,errors}=await openPrivate(trialTouch));assert.equal(view(await state(trialTouch)).echoTrial.progress,1);
  await breakRealSeal(p,trialTouch,true,2);const finalTrial=await breakRealSeal(p,trialTouch,true,3);assert.equal(view(finalTrial).echoTrial.status,'complete');assert.equal(finalTrial.adventureEffect.trialComplete,true);assert.equal(finalTrial.model.configured,false);
  await p.locator('#adventureOpen').tap();const badge=p.locator('#echoTrialGuide');await expect(badge).toContainText('回响试炼徽记');await badge.scrollIntoViewIfNeeded();await p.screenshot({path:'browser-shots/mobile-echo-trial-badge.png'});assert.deepEqual(errors,[]);await trialTouch.close();
  const trialReload=await ctxFor(id);assert.equal(view(await state(trialReload)).echoTrial.status,'complete');
  // v5.0: continue the same truly earned save, explore the new southeastern
  // arena and earn level 9/10 plus original gear through real J/touch combat.
  async function moonCrossEscape(p,c,mobile,label){
   await p.waitForFunction(()=>{const v=adventureView(W,adventureControlNow()),t=v.wildThreat,m=v.monsters.find(m=>m.id==='moonKeeper');return t?.id==='moonKeeper'&&t.cross===true&&t.phase==='windup'&&t.nextAt-adventureControlNow()>1250&&m.dangerNear},{timeout:18000});
   await expect(p.locator('#combatThreatStatus')).toContainText('月潮十字浪');if(!mobile){const clearance=await p.waitForFunction(()=>{const v=adventureView(W,adventureControlNow()),m=v.monsters.find(m=>m.id==='moonKeeper'),r=canvas.getBoundingClientRect(),ctrl=document.querySelector('#gameCombatControls').getBoundingClientRect(),points=adventureThreatTiles(m,v.wildThreat);if(!points.length)return null;const low=Math.max(...points.map(q=>r.top+camera.oy+((q.y+1)*T-camera.y)*camera.scale));const target=adventureDesktopCameraTarget(W),base=gameFollowCamera(renderPos.player??{x:W.player.x*T+T/2,y:W.player.y*T+T/2},canvas.width,canvas.height,ground.width,ground.height,camera.scale),legacy=gameCombatDesktopSafeCamera(base,{x:W.player.x*T+T/2,y:W.player.y*T+T/2},{x:target.x,y:target.y,extent:80},canvas.width,canvas.height,canvas.clientWidth,true,0).pad;return low<=ctrl.top-5&&target.marks.length===points.length&&gameFollowBottomPad<legacy-20?{low,controlsTop:ctrl.top,pad:gameFollowBottomPad,legacy,marked:points.length}:null},null,{timeout:1500});console.log('PASS desktop moon cross full warning above controls '+JSON.stringify(await clearance.jsonValue()))}await p.screenshot({path:'browser-shots/'+label+'-moon-cross.png'});
   await ready(p,'combatDodge');const d=await requestFromInput(p,'dodge',()=>mobile?p.locator('#combatDodge').tap():p.keyboard.press('h'));assert.equal(d.dodge.escaped,true);assert.equal(view(d).wildThreat.cross,true);assert.equal(view(d).monsters.find(m=>m.id==='moonKeeper').dangerNear,false);
   await expect(p.locator('#combatThreatStatus')).toHaveAttribute('data-safe-mark','true');await p.screenshot({path:'browser-shots/'+label+'-moon-cross-safe.png'});const hp=view(d).hp;
   await p.waitForFunction(()=>W.player.adventure.wildThreat?.id==='moonKeeper'&&W.player.adventure.wildThreat.phase==='recover',null,{timeout:5000});assert.equal(view(await state(c)).hp,hp);console.log('PASS real moon cross escape '+label+' no damage HP '+hp);
   return d;
  }
  async function coastFight(c,mobile,id,label){
   let j=await recover(c),m=view(j).monsters.find(m=>m.id===id);
   assert.equal(m.available,true);const start=await state(c),{page:p,errors}=await openPrivate(c);
   await (mobile?p.locator('#adventureOpen').tap():p.locator('#adventureOpen').click());const trace=p.locator('[data-mirror-adventure-track]');await trace.scrollIntoViewIfNeeded();await expect(trace).toBeEnabled();await(mobile?trace.tap():trace.click());await expect(p.locator('#navGoal')).toContainText(m.name);await expect(p.locator('#navLabel')).toContainText('月镜远征');const legal=mapLegalRadiusRoute(start.world.player,m,1);assert.ok(legal.length>0);
   const moved=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().postDataJSON()?.type==='move');await(mobile?p.locator('#navGo').tap():p.locator('#navGo').click());const mr=await moved,arrival=await mr.json();assert.equal(mr.status(),200);assert.deepEqual(arrival.path,legal);assert.equal(arrival.world.player.coins,start.world.player.coins);assert.equal(view(arrival).xp,view(start).xp);assert.equal(view(arrival).monsters.find(m=>m.id===id).near,true);await p.waitForFunction(()=>!playerTraveling()&&!busy,null,{timeout:40000});
   await expect(p.locator('#combatStats .combat-name')).toContainText(m.name);await p.screenshot({path:'browser-shots/'+label+'-moon-coast-'+id+'.png'});
   let result,escaped=false;for(let n=0;n<18;n++){await ready(p,'combatPrimary');result=await requestFromInput(p,'strike',()=>mobile?p.locator('#combatPrimary').tap():p.keyboard.press('j'));assert.notEqual(result.relocated,true);assert.equal(result.adventureEffect?.target,id);assert.ok(result.adventureEffect.damage>0);if(result.adventureEffect?.victory)break;
    if(id==='moonKeeper'&&!escaped&&view(result).monsters.find(x=>x.id===id).currentHP<=m.hp/2){await moonCrossEscape(p,c,mobile,label);escaped=true;await ready(p,'combatApproach');await(mobile?p.locator('#combatApproach').tap():p.locator('#combatApproach').click())}await sleep(620)}
   if(id==='moonKeeper')assert.equal(escaped,true);
   assert.equal(result?.adventureEffect?.victory,true);assert.equal(view(result).loot.mirrorPearl,view(start).loot.mirrorPearl+m.quantity);assert.equal(view(result).xp,view(start).xp+m.xp);assert.equal(result.model.used,0);await expect(p.locator('#navLabel')).toContainText('月镜远征');if(id==='mirrorScuttler')await expect(p.locator('#navGoal')).toContainText('月镜长剑');await p.screenshot({path:'browser-shots/'+label+'-moon-coast-'+id+'-victory.png'});assert.deepEqual(errors,[]);await p.close();return result;
  }
  async function actualMirrorGear(c,mobile,id,label){
   await action(c,'move',{x:36,y:8});const before=await state(c),g=view(before).gearChoices.find(g=>g.id===id),{page:p,errors}=await openPrivate(c);const chip=p.locator('[data-nearby-landmark="workshop-adventure"]');await expect(chip).toContainText(g.name);await (mobile?chip.tap():chip.click());const card=p.locator('#mirrorWorkshopQuick'),forge=card.locator('[data-adventure-op="forge"]');await expect(card).toBeVisible();await expect(forge).toBeEnabled();await expect(card).toContainText(g.name);const box=await card.boundingBox(),host=await p.locator('#adventurePanelBody').boundingBox();assert.ok(box.y>=host.y&&box.y+box.height<=host.y+host.height+1);await p.screenshot({path:'browser-shots/'+label+'-moon-workshop-forge.png'});
   const crafted=await requestFromInput(p,'forge',()=>mobile?forge.tap():forge.click());assert.equal(view(crafted).gear[g.slot],view(before).gear[g.slot]);assert.equal(crafted.world.player.coins,before.world.player.coins-g.price);assert.equal(view(crafted).loot.mirrorPearl,view(before).loot.mirrorPearl-g.materials[0].count);const equip=card.locator('[data-adventure-op="equip"]');await expect(equip).toBeEnabled();await p.screenshot({path:'browser-shots/'+label+'-moon-workshop-equip.png'});const equipped=await requestFromInput(p,'equip',()=>mobile?equip.tap():equip.click());assert.equal(view(equipped).gear[g.slot],id);assert.equal(equipped.world.player.coins,crafted.world.player.coins);assert.equal(view(equipped).loot.mirrorPearl,view(crafted).loot.mirrorPearl);assert.deepEqual(errors,[]);await p.close();console.log('PASS real moon gear shortcut '+label+' '+g.name+' coins '+before.world.player.coins+'→'+equipped.world.player.coins);return equipped;
  }
  let coast=await coastFight(trialReload,false,'mirrorScuttler','desktop');assert.equal(view(coast).level,9);assert.equal(view(coast).loot.mirrorPearl,2);coast=await actualMirrorGear(trialReload,false,'mirrorBlade','desktop');assert.equal(view(coast).gear.weapon,'mirrorBlade');await trialReload.close();
  const coastTouch=await ctxFor(id,true,390);coast=await coastFight(coastTouch,true,'tidePhantom','mobile');assert.equal(view(coast).level,10);coast=await coastFight(coastTouch,true,'moonKeeper','mobile');assert.equal(view(coast).loot.mirrorPearl,5);
  // Same character earns the first victory once. Revisit only after a real respawn
  // to verify desktop evasion; retreat before another victory or reward.
  const crossDesk=await ctxFor(id);let crossState=await recover(crossDesk);for(let i=0;i<3&&!view(crossState).monsters.find(m=>m.id==='moonKeeper').alive;i++)crossState=await action(crossDesk,'ruleStep',{});const respawned=view(crossState).monsters.find(m=>m.id==='moonKeeper');assert.ok(respawned.alive);const adjacent=mapLegalRadiusRoute(crossState.world.player,respawned,1);await action(crossDesk,'move',adjacent.at(-1));const crossUI=await openPrivate(crossDesk);let crossResult;for(let i=0;i<12;i++){await ready(crossUI.page,'combatPrimary');crossResult=await requestFromInput(crossUI.page,'strike',()=>crossUI.page.keyboard.press('j'));assert.equal(crossResult.adventureEffect?.target,'moonKeeper');assert.notEqual(crossResult.adventureEffect?.victory,true);if(view(crossResult).monsters.find(m=>m.id==='moonKeeper').currentHP<=respawned.hp/2)break;await sleep(620)}
  await moonCrossEscape(crossUI.page,crossDesk,false,'desktop');assert.equal(view(await state(crossDesk)).loot.mirrorPearl,5);assert.deepEqual(crossUI.errors,[]);await crossDesk.close();
  coast=await actualMirrorGear(coastTouch,true,'mirrorArmor','mobile');assert.equal(view(coast).gear.armor,'mirrorArmor');assert.equal(view(coast).loot.mirrorPearl,2);assert.equal(view(coast).bestiaryView.rows.filter(r=>['mirrorScuttler','tidePhantom','moonKeeper'].includes(r.kind)&&r.unlocked).length,3);console.log('PASS genuine level 8–10 moon mirror coast progression, all three personal proofs and two crafted equipment, zero model');
  // An earned spare pearl supports an actual resident work shift, not an
  // instant reward/fictional dialogue. Read proof later on desktop.
  const moonBefore=await state(coastTouch),moonEntry=workshopMaterialView(moonBefore.world).entries.find(e=>e.item==='mirrorPearl');assert.equal(moonEntry.reserve,0);assert.equal(moonEntry.surplus,2);const moonUi=await openPrivate(coastTouch),sampleChip=moonUi.page.locator('[data-nearby-landmark="workshop-samples"]');await expect(sampleChip).toBeVisible();await sampleChip.tap();const deposit=moonUi.page.locator('[data-workshop-material="mirrorPearl"]');await expect(moonUi.page.locator("[data-workshop-sample]").first()).toHaveAttribute("data-workshop-sample","mirrorPearl");await expect(deposit).toBeInViewport();await expect(deposit).toBeEnabled();const donated=await requestFromInput(moonUi.page,'deposit',()=>deposit.tap());assert.equal(donated.world.player.coins,moonBefore.world.player.coins+12);assert.equal(view(donated).loot.mirrorPearl,1);assert.equal(workshopMaterialView(donated.world).pending,'mirrorPearl');await expect(moonUi.page.locator("[data-workshop-sample]").first()).toHaveAttribute("data-sample-status","waiting");await expect(moonUi.page.getByText('月镜折光试片',{exact:true})).toBeInViewport();await moonUi.page.screenshot({path:'browser-shots/mobile-moon-sample-pending.png'});const tab=moonUi.page.locator('#adventureWorkshopTab'),panel=moonUi.page.locator('#gameAdventurePanel');await panel.evaluate(el=>el.scrollTop=el.scrollHeight);await expect(tab).toBeInViewport();await tab.tap();await expect(moonUi.page.locator('#adventurePanelTitle')).toHaveText('装备 · 打造 · 补给');assert.ok(await panel.evaluate(el=>el.scrollTop<2));await expect(tab).toBeInViewport();await tab.tap();await expect(moonUi.page.locator('#adventurePanelTitle')).toHaveText('材料研究 · 试片展示');assert.ok(await panel.evaluate(el=>el.scrollTop<2));await expect(moonUi.page.locator('[data-workshop-sample]').first()).toHaveAttribute('data-sample-status','waiting');const switched=await state(coastTouch);assert.equal(switched.world.player.coins,donated.world.player.coins);assert.equal(view(switched).loot.mirrorPearl,1);await moonUi.page.screenshot({path:'browser-shots/mobile-workshop-tab-return.png'});assert.deepEqual(moonUi.errors,[]);await coastTouch.close();
  const moonDesk=await ctxFor(id);let moon=await state(moonDesk);for(let i=0;i<7*48&&workshopMaterialView(moon.world).pending;i++)moon=await action(moonDesk,'ruleStep',{});const moonCompleted=workshopMaterialView(moon.world).entries.find(e=>e.item==='mirrorPearl');assert.equal(moonCompleted.status,'complete');assert.ok(moonCompleted.record.completedAt>=moonCompleted.record.at+60);assert.equal(moon.world.player.coins,donated.world.player.coins);await action(moonDesk,'move',{x:36,y:8});const proofUI=await openPrivate(moonDesk);await proofUI.page.locator('[data-nearby-landmark="workshop-samples"]').click();await proofUI.page.getByText('月镜折光试片',{exact:true}).scrollIntoViewIfNeeded();await expect(proofUI.page.getByText('月镜折光试片',{exact:true})).toBeVisible();await expect(proofUI.page.getByText(/已完成真实试片 · 你的贡献/)).toBeVisible();await proofUI.page.screenshot({path:'browser-shots/desktop-moon-sample-complete.png'});const deskTab=proofUI.page.locator('#adventureWorkshopTab'),deskPanel=proofUI.page.locator('#gameAdventurePanel');await deskPanel.evaluate(el=>el.scrollTop=el.scrollHeight);await expect(deskTab).toBeInViewport();await deskTab.click();await expect(proofUI.page.locator('#adventurePanelTitle')).toHaveText('装备 · 打造 · 补给');assert.ok(await deskPanel.evaluate(el=>el.scrollTop<2));await deskTab.click();await expect(proofUI.page.locator('#adventurePanelTitle')).toHaveText('材料研究 · 试片展示');assert.ok(await deskPanel.evaluate(el=>el.scrollTop<2));const deskSwitched=await state(moonDesk);assert.equal(deskSwitched.world.player.coins,donated.world.player.coins);assert.equal(workshopMaterialView(deskSwitched.world).entries.find(e=>e.item==='mirrorPearl').status,'complete');await proofUI.page.screenshot({path:'browser-shots/desktop-workshop-tab-return.png'});assert.deepEqual(proofUI.errors,[]);await proofUI.page.close();
  let moonRelayed;for(let i=0;i<21*48&&!moonRelayed;i++){moon=await action(moonDesk,'ruleStep',{});moonRelayed=workshopMaterialRelays(moon.world).find(r=>r.item==='mirrorPearl')}assert.ok(moonRelayed);const moonListener=moon.world.npcs.find(n=>n.id===moonRelayed.receiverId);await action(moonDesk,'move',{x:moonListener.x,y:moonListener.y});const hear=await openPrivate(moonDesk);await hear.page.locator('[data-quick-npc="'+moonListener.id+'"]').first().click();await hear.page.locator('#quickInput').fill('月镜折光试片？');const moonReply=hear.page.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().postDataJSON()?.type==='chat');await hear.page.locator('#quickSend').click();const rr=await moonReply,moonAnswer=await rr.json();assert.equal(rr.status(),200);assert.equal(moonAnswer.model.used,0);await expect(hear.page.locator('#quickLog')).toContainText('月镜折光试片');await expect(hear.page.locator('#quickLog')).toContainText('没有参与制作或亲眼看见');await hear.page.screenshot({path:'browser-shots/desktop-moon-sample-rumor.png'});assert.deepEqual(hear.errors,[]);await moonDesk.close();console.log('PASS earned moon pearl real work and two resident conversations '+JSON.stringify({work:moonCompleted.record.workId,sample:moonCompleted.record.completedId,relay:moonRelayed.eventId,model:moonAnswer.model.used}));
  const other=await ctxFor('ruins-peer');assert.equal((await survey(other)).status,'locked');await other.close();
  console.log('PASS actual mobile tablet tap, desktop F, legal guide only, single console reward and persistent private proof');
 }
 // v2.9: a fresh traveler unlocks the origin by normal movement and the
 // destination through the real in-game walk button, then explicit transit.
 for(const mobile of [false,true]){
  const name=mobile?'mobile':'desktop',c=await ctxFor('stations-'+name,mobile);
  await action(c,'move',{x:12,y:10});let initial=await state(c);
  assert.equal(lanternStationView(initial.world).unlocked,1);
  const {page:p,errors}=await openPrivate(c);
  const station=p.locator('[data-nearby-landmark="lantern-station"]');
  await expect(station).toBeVisible();await expect(station).toBeEnabled();await (mobile?station.tap():station.click());
  const card=p.locator('#lanternStations');
  await expect(card).toBeVisible();await expect(card.locator('[data-station-transit]')).toHaveCount(0);
  const walk=card.locator('[data-station-walk="spring"]');
  const moved=p.waitForResponse(r=>{const req=r.request();if(!r.url().endsWith('/api/action')||req.method()!=='POST')return false;try{return req.postDataJSON()?.type==='move'}catch{return false}},{timeout:15000});
  await (mobile?walk.tap():walk.click());
  const walkR=await moved;assert.equal(walkR.status(),200);const before=await walkR.json();
  assert.equal(lanternStationView(before.world).stations.find(x=>x.id==='spring').unlocked,true);
  assert.ok(before.path.length>30);
  await expect(station).toBeVisible({timeout:25000});await expect(station).toBeEnabled({timeout:25000});await (mobile?station.tap():station.click());
  await expect(card).toBeVisible();
  const transit=card.locator('[data-station-transit="plaza"]');await expect(transit).toBeEnabled();
  await p.screenshot({path:'browser-shots/'+name+'-station-menu.png'});
  const after=await requestFromInput(p,'stationTransit',()=>mobile?transit.tap():transit.click());
  assert.equal(after.relocated,true);assert.equal(after.path,undefined);assert.deepEqual([after.world.player.x,after.world.player.y],[12,10]);
  assert.deepEqual(after.world.player.walkAtlas,before.world.player.walkAtlas);assert.equal(after.world.player.coins,before.world.player.coins);
  assert.equal(after.world.events.at(-1).eventType,'lanternStationTransit');
  await expect(card).toBeHidden();await expect(station).toBeVisible();await p.screenshot({path:'browser-shots/'+name+'-station-arrival.png'});
  assert.deepEqual(errors,[]);console.log('PASS '+name+' real station walk '+before.path.length+' cells and explicit transit, no false walking progress');await c.close();
 }
 const stationPeer=await ctxFor('station-peer');assert.equal(lanternStationView((await state(stationPeer)).world).unlocked,0);await stationPeer.close();
 // Real public peers: observer sees the same authoritative relocation at
 // the plaza without a fabricated 42-cell walk or another player's proofs.
 {
  const traveler=await ctxFor('public-station-a'),observer=await ctxFor('public-station-b',true,390);
  const statePublic=async c=>{const r=await c.request.get(origin+'/api/state?world=public');assert.equal(r.status(),200);return r.json()};
  const actPublic=async(c,type,data)=>{const q=await statePublic(c),r=await c.request.post(origin+'/api/action',{data:{world:'public',revision:q.revision,playerRevision:q.playerRevision,type,...data}});assert.equal(r.status(),200,await r.text());return r.json()};
  await actPublic(traveler,'move',{x:12,y:10});const spring=await actPublic(traveler,'move',{x:54,y:10});
  const id='remote-'+spring.world.player.publicId,peerBefore=await statePublic(observer);
  const p=await observer.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(origin+'/');
  await expect(p.locator('#gameWorldLabel')).toHaveText('共享',{timeout:15000});
  await p.waitForFunction(id=>W?.visitors?.some(v=>v.id===id&&v.x===54&&v.y===10),id,{timeout:15000});
  const j=await actPublic(traveler,'adventure',{operation:'stationTransit',origin:'spring',destination:'plaza'});
  assert.equal(j.relocated,true);assert.deepEqual(j.world.player.walkAtlas,spring.world.player.walkAtlas);
  const peer=await p.waitForFunction(id=>{const v=W?.visitors?.find(v=>v.id===id),r=renderPos[id];return v?.relocated&&v.x===12&&v.y===10&&r?.x===12*T+16&&r?.y===10*T+16&&(walkRoutes[id]||[]).length===0?v:null},id,{timeout:15000});
  const observed=await peer.jsonValue();assert.deepEqual(Object.keys(observed).sort(),['id','name','relocated','role','style','x','y']);
  const peerAfter=await statePublic(observer);assert.equal(peerAfter.world.player.walkAtlas,peerBefore.world.player.walkAtlas);assert.equal(peerAfter.world.events.some(e=>e.eventType==='lanternStationTransit'),false);
  await p.screenshot({path:'browser-shots/mobile-public-station-arrival.png'});
  assert.deepEqual(errors,[]);console.log('PASS public peer actual station arrival snaps immediately, no fake walking animation or leaked receipt');
  await traveler.close();await observer.close();
 }
 // Real crowded shared world, mobile disclosure, public wave, and desktop.
 for(const mobile of [true,false]){
  const name=mobile?'mobile':'desktop',peers=[],statePublic=async c=>{const r=await c.request.get(origin+'/api/state?world=public');assert.equal(r.status(),200);return r.json()};
  for(let i=0;i<4;i++){const c=await ctxFor('crowd-'+name+'-'+i);const j=await statePublic(c);peers.push({c,id:'remote-'+j.world.player.publicId})}
  const observer=await ctxFor('crowd-observer-'+name,mobile,390),p=await observer.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(origin+'/');
  await expect(p.locator('#gameWorldLabel')).toHaveText('共享',{timeout:15000});
  const bar=p.locator('#nearbyTravelerBar'),toggle=p.locator('#nearbyTravelerToggle'),list=p.locator('#nearbyTravelerChips');
  await expect(bar).toBeVisible({timeout:15000});await expect(toggle).toBeVisible();await expect(toggle).toHaveAttribute('aria-expanded','false');await expect(list).toBeHidden();
  const count=await p.locator('#nearbyTravelerCount').innerText();assert.ok(parseInt(count)>=4);
  const compact=await bar.boundingBox();assert.ok(compact.height<=52,JSON.stringify(compact));
  // Actual canvas actors remain bounded around the same authoritative tile.
  const formation=await p.waitForFunction(()=>{const own=renderPos.player,hit=hitPos.player;if(!W||!own||!hit||hit.x!==own.x||hit.y!==own.y)return null;const rem=(W.visitors||[]).filter(v=>v.x===W.player.x&&v.y===W.player.y);if(rem.length<4||rem.some(v=>!hitPos[v.id]))return null;const pts=rem.map(v=>hitPos[v.id]);const xs=pts.map(q=>(q.x-own.x)*camera.scale),ys=pts.map(q=>(q.y-own.y)*camera.scale);const spreadX=Math.max(...xs)-Math.min(...xs),spreadY=Math.max(...ys)-Math.min(...ys);return spreadX<=162&&spreadY<=118&&new Set(ys.map(y=>Math.round(y))).size>=3?{count:rem.length,spreadX,spreadY,own:[hit.x,hit.y],logical:[W.player.x,W.player.y]}:null},null,{timeout:15000});
  console.log('PASS '+name+' bounded same-tile actors and centered local traveler '+JSON.stringify(await formation.jsonValue()));

  await p.screenshot({path:'browser-shots/'+name+'-crowd-compact.png'});
  await (mobile?toggle.tap():toggle.click());await expect(toggle).toHaveAttribute('aria-expanded','true');await expect(list).toBeVisible();
  const expanded=await bar.boundingBox();assert.ok(expanded.height>compact.height+20,JSON.stringify(expanded));
  for(const q of peers)await expect(list.locator('[data-nearby-wave="'+q.id+'"]')).toBeAttached();
  await p.screenshot({path:'browser-shots/'+name+'-crowd-expanded.png'});
  const target=list.locator('[data-nearby-wave="'+peers[0].id+'"]');await expect(target).toBeEnabled();
  const sent=p.waitForResponse(r=>r.url().endsWith('/api/public-chat')&&r.request().method()==='POST'&&r.request().postDataJSON()?.type==='wave',{timeout:10000});
  await (mobile?target.tap():target.click());assert.equal((await sent).status(),200);
  await expect(toggle).toHaveAttribute('aria-expanded','true');
  await (mobile?toggle.tap():toggle.click());await expect(list).toBeHidden();await expect(toggle).toHaveAttribute('aria-expanded','false');
  assert.deepEqual(errors,[]);console.log('PASS '+name+' crowded map '+count+' collapsed '+compact.height+'px / expanded '+expanded.height+'px, actual public wave');
  await observer.close();for(const q of peers)await q.c.close();
 }
 // v3.0 actual initial training, legal leveling and an explicit workshop
 // choice on both input devices. No state injection.
 for(const mobile of [false,true]){
  const name=mobile?'mobile':'desktop',c=await ctxFor('stances-'+name,mobile);
  const goNPC=async()=>{const q=await state(c),n=q.world.npcs.find(n=>n.id==='shi');return action(c,'move',{x:n.x,y:n.y})};
  const adv=(operation,data={})=>action(c,'adventure',{operation,...data});
  await goNPC();await adv('acceptTraining');
  await action(c,'move',{x:36,y:8});
  for(const item of ['ironSword','leather']){await adv('buy',{item});await adv('equip',{item})}
  await kill(c,'moss1');await goNPC();await adv('claimTraining');
  for(const id of ['moss2','moss3','bat1','bat2']){
   await action(c,'move',{x:12,y:10});const r=await state(c);if(view(r).hp<view(r).maxHP)await adv('rest');await kill(c,id);
  }
  await action(c,'move',{x:36,y:8});const before=await state(c),base=view(before);
  assert.ok(base.level>=3);assert.equal(base.stanceView.current,'balance');assert.equal(base.stanceView.canChange,true);
  let {page:p,errors}=await openPrivate(c);await p.locator('#adventureOpen').click();
  const card=p.getByRole('region',{name:'战斗流派'});await expect(card).toBeVisible();
  const alt=id=>card.locator('[data-adventure-op="setStance"][data-adventure-item="'+id+'"]');
  await expect(alt('assault')).toBeEnabled();
  await p.screenshot({path:'browser-shots/'+name+'-stance-preview.png'});
  const fire=await requestFromInput(p,'setStance',()=>mobile?alt('assault').tap():alt('assault').click()),a=view(fire);
  assert.equal(a.stanceView.current,'assault');assert.ok(a.attack>base.attack&&a.defense<base.defense);assert.equal(a.hp,base.hp);assert.equal(a.xp,base.xp);assert.equal(a.focus,base.focus);assert.equal(fire.world.player.coins,before.world.player.coins);
  await expect(p.locator('#hudPlayerLevel')).toContainText('破阵');
  await expect(alt('ward')).toBeEnabled();const ward=await requestFromInput(p,'setStance',()=>mobile?alt('ward').tap():alt('ward').click()),d=view(ward);
  assert.equal(d.stanceView.current,'ward');assert.ok(d.attack<base.attack&&d.defense>base.defense);assert.equal(d.attack+d.defense,base.attack+base.defense);
  await expect(p.locator('#hudPlayerLevel')).toContainText('坚守');await p.screenshot({path:'browser-shots/'+name+'-stance-ward.png'});
  assert.deepEqual(errors,[]);await p.close();({page:p,errors}=await openPrivate(c));await expect(p.locator('#hudPlayerLevel')).toContainText('坚守');assert.equal(view(await state(c)).stanceView.current,'ward');
  assert.deepEqual(errors,[]);console.log('PASS '+name+' earned Lv.'+base.level+' stance, attack/defense '+base.attack+'/'+base.defense+' > '+a.attack+'/'+a.defense+' > '+d.attack+'/'+d.defense+', no resource cost, saved HUD');await p.close();
  // v4.6 uses earned original equipment plus real bestiary proof, not a
  // random drop or XP injection. Both routes are playable on each device.
  const restUp=async()=>{await action(c,'move',{x:12,y:10});const q=view(await state(c));if(q.hp<q.maxHP)await adv('rest')},forgeAt=async item=>{await action(c,'move',{x:36,y:8});await adv('forge',{item});await adv('equip',{item})};
  await adv('setStance',{stance:'balance'});await forgeAt('forestBlade');await restUp();await kill(c,'crab1');await action(c,'move',{x:36,y:8});
  async function variantThroughUI(id,source,kind,deltaAttack,deltaDefense){
   const before=await state(c),v0=view(before);assert.ok(v0.owned.includes(source)&&v0.bestiary[kind]);const choice=v0.gearChoices.find(g=>g.id===id);assert.equal(choice.canAcquire,true);const opened=await openPrivate(c),p=opened.page;await p.locator('#adventureOpen').click();const jump=p.locator('[data-adventure-gear-jump]'),section=p.locator('#adventureGearSection');await expect(jump).toBeVisible();await (mobile?jump.tap():jump.click());const filter=section.locator('[data-adventure-gear-filter="ready"]');await expect(filter).toBeInViewport();await (mobile?filter.tap():filter.click());await expect(filter).toHaveAttribute('aria-pressed','true');await expect(section.locator('[data-adventure-op="equip"]')).toHaveCount(0);await expect(section.locator('[data-adventure-op]')).toHaveCount(v0.gearChoices.filter(g=>g.canAcquire).length);const unlock=p.locator('[data-adventure-op="unlockVariant"][data-adventure-item="'+id+'"]');await unlock.scrollIntoViewIfNeeded();await expect(unlock).toBeEnabled();await expect(unlock.locator('..')).toContainText('免费解锁，保留原装');await p.screenshot({path:'browser-shots/'+name+'-'+id+'-unlock.png'});
   const paid=await requestFromInput(p,'unlockVariant',()=>mobile?unlock.tap():unlock.click()),v1=view(paid);assert.ok(v1.owned.includes(id)&&v1.owned.includes(source));assert.deepEqual(v1.gear,v0.gear);assert.deepEqual(v1.loot,v0.loot);assert.equal(paid.world.player.coins,before.world.player.coins);assert.equal(v1.attack,v0.attack);assert.equal(v1.defense,v0.defense);const ownedFilter=section.locator('[data-adventure-gear-filter="owned"]');await expect(ownedFilter).toHaveAttribute('aria-pressed','true');await expect(section.locator('[data-adventure-op]')).toHaveCount(v1.owned.length);await expect(section.locator('[data-adventure-item="'+source+'"]').locator('..')).not.toContainText(/\d+\/\d+/);const equip=p.locator('[data-adventure-op="equip"][data-adventure-item="'+id+'"]');await equip.scrollIntoViewIfNeeded();await expect(equip).toBeEnabled();const j=await requestFromInput(p,'equip',()=>mobile?equip.tap():equip.click()),v2=view(j);assert.equal(v2.attack,v0.attack+deltaAttack);assert.equal(v2.defense,v0.defense+deltaDefense);assert.equal(v2.attack+v2.defense,v0.attack+v0.defense);assert.equal(v2.hp,v0.hp);assert.equal(v2.xp,v0.xp);assert.deepEqual(v2.loot,v0.loot);await expect(p.locator('.adventure-gear-quick')).toContainText('当前攻击 '+v2.attack+' · 防御 '+v2.defense);await p.screenshot({path:'browser-shots/'+name+'-'+id+'-equipped.png'});await p.close();assert.deepEqual(opened.errors,[]);assert.equal(view(await state(c)).gear[choice.slot],id);console.log('PASS actual '+name+' '+id+' '+JSON.stringify({before:[v0.attack,v0.defense],after:[v2.attack,v2.defense],proof:v0.bestiary[kind].eventId,coins:j.world.player.coins}));
  }
  await variantThroughUI('tideGuardBlade','forestBlade','crab',-2,2);await adv('equip',{item:'forestBlade'});await restUp();await kill(c,'crab2');await forgeAt('crystalArmor');await action(c,'ruleStep',{});await action(c,'ruleStep',{});if(view(await state(c)).level<4){await restUp();await kill(c,'moss1')}assert.ok(view(await state(c)).level>=4);await restUp();await kill(c,'guardian');await action(c,'ruleStep',{});await action(c,'ruleStep',{});for(const id of ['crab1','crab2','moss1']){if(view(await state(c)).level>=5)break;await restUp();await kill(c,id)}assert.ok(view(await state(c)).level>=5);await restUp();await kill(c,'fox1');await action(c,'move',{x:36,y:8});await variantThroughUI('windVest','crystalArmor','fox',2,-2);
  // Save and switch complete personal gear sets using real explicit clicks.
  async function loadoutUI(slot,op){const opened=await openPrivate(c),p=opened.page;await p.locator('#adventureOpen').click();const group=p.getByRole('region',{name:'装备方案'}),toggle=group.locator('[data-adventure-loadouts]');await expect(toggle).toBeVisible();await(mobile?toggle.tap():toggle.click());await expect(toggle).toHaveAttribute('aria-expanded','true');const button=group.locator('[data-adventure-op="'+op+'"][data-adventure-item="'+slot+'"]');await expect(button).toBeEnabled();const result=await requestFromInput(p,op,()=>mobile?button.tap():button.click());await expect(group).toContainText('方案 '+slot+' · 当前');await p.screenshot({path:'browser-shots/'+name+'-loadout-'+slot+'-'+op+'.png'});assert.deepEqual(opened.errors,[]);await p.close();return result}
  const setA=await loadoutUI('A','saveLoadout');await adv('equip',{item:'tideGuardBlade'});await adv('equip',{item:'crystalArmor'});const setB=await loadoutUI('B','saveLoadout'),prior=view(setB);assert.notDeepEqual(view(setA).gear,prior.gear);const switched=await loadoutUI('A','applyLoadout'),sv=view(switched);assert.deepEqual(sv.gear,view(setA).gear);assert.deepEqual([sv.attack,sv.defense],[22,6]);assert.equal(sv.hp,prior.hp);assert.equal(sv.xp,prior.xp);assert.deepEqual(sv.loot,prior.loot);assert.equal(switched.world.player.coins,setB.world.player.coins);const reverse=await loadoutUI('B','applyLoadout');assert.deepEqual(view(reverse).gear,prior.gear);assert.deepEqual(view(await state(c)).gear,prior.gear);console.log('PASS actual '+name+' two saved gear loadouts '+JSON.stringify({A:view(setA).gear,B:prior.gear,statsA:[sv.attack,sv.defense],statsB:[prior.attack,prior.defense]}));
  // v4.7: genuinely earn the next patrol through the expedition, then
  // choose the non-default offer through the panel and actual NPC dialog.
  await adv('equip',{item:'forestBlade'});await restUp();
  const qing=async()=>{const q=await state(c),n=q.world.npcs.find(n=>n.id==='qing');return action(c,'move',{x:n.x,y:n.y})};
  await qing();await adv('acceptExpedition',{expedition:'dusk-patrol'});await kill(c,'bat1');await qing();await adv('claimExpedition',{expedition:'dusk-patrol'});
  const unlocked=view(await state(c)).dailyPatrolView;assert.deepEqual(unlocked.options.map(o=>o.id),['grove-watch','dusk-watch']);
  const choose=await openPrivate(c),p2=choose.page;await p2.locator('#adventureOpen').click();const daily=p2.getByRole('region',{name:'每日巡护'}),other=daily.locator('[data-patrol-choice="dusk-watch"]');await expect(daily).toContainText('每日任选一项');await expect(daily.locator('[data-patrol-choice]')).toHaveCount(2);await expect(other.locator('.patrol-choice-route')).toContainText('找青禾 · 已在交谈范围');const routeText=await p2.evaluate(()=>{const q=adventureDailyPatrolView(W),cards=[...document.querySelectorAll('[data-patrol-choice]')];return cards.map(b=>{const o=q.options.find(o=>o.id===b.dataset.patrolChoice),path=mapLegalRadiusRoute(W.player,o.position,3),main=b.querySelector('.patrol-choice-main').getBoundingClientRect(),detail=b.querySelector('.patrol-choice-route').getBoundingClientRect(),card=b.getBoundingClientRect();return {id:o.id,path:path?.length,text:b.querySelector('.patrol-choice-route').textContent,y:detail.top-main.bottom,contained:detail.left>=card.left&&detail.right<=card.right}})});assert.ok(routeText.every(r=>r.y>=2&&r.contained));assert.ok(routeText.every(r=>r.text.includes(r.path===0?'已在交谈范围':r.path+' 格步行至交谈范围')));console.log('PASS '+name+' clear patrol choice and legal route '+JSON.stringify(routeText));await other.scrollIntoViewIfNeeded();await p2.screenshot({path:'browser-shots/'+name+'-patrol-choice.png'});
  await (mobile?other.tap():other.click());await expect(p2.locator('#navGoal')).toContainText('青禾');await expect(p2.locator('#navGo')).toBeEnabled();await (mobile?p2.locator('#navGo').tap():p2.locator('#navGo').click());
  const accept=p2.locator('[data-quick-daily-patrol="acceptDailyPatrol"][data-patrol-id="dusk-watch"]');await expect(accept).toBeEnabled();const accepted=await requestFromInput(p2,'acceptDailyPatrol',()=>mobile?accept.tap():accept.click());assert.equal(view(accepted).dailyPatrolView.id,'dusk-watch');assert.equal(view(accepted).dailyPatrolView.progress,0);assert.equal(view(accepted).dailyPatrolView.options,undefined);await p2.screenshot({path:'browser-shots/'+name+'-patrol-chosen.png'});
  const giveBack=p2.locator('[data-quick-daily-patrol="returnDailyPatrol"][data-patrol-id="dusk-watch"]');await expect(giveBack).toBeEnabled();const returned=await requestFromInput(p2,'returnDailyPatrol',()=>mobile?giveBack.tap():giveBack.click());assert.equal(view(returned).dailyPatrolView.status,'available');assert.equal(view(returned).dailyPatrolView.returnedToday,true);assert.equal(returned.world.player.coins,accepted.world.player.coins);assert.equal(view(returned).xp,view(accepted).xp);assert.equal(view(returned).hp,view(accepted).hp);assert.deepEqual(view(returned).loot,view(accepted).loot);await expect(p2.locator('#quickStatus')).toContainText('已退回');await p2.screenshot({path:'browser-shots/'+name+'-patrol-returned.png'});
  await expect(accept).toBeEnabled();const acceptedAgain=await requestFromInput(p2,'acceptDailyPatrol',()=>mobile?accept.tap():accept.click());assert.equal(view(acceptedAgain).dailyPatrolView.id,'dusk-watch');assert.equal(view(acceptedAgain).dailyPatrolView.progress,0);await expect(giveBack).toBeDisabled();await expect(giveBack).toContainText('今日已退回过一次');console.log('PASS '+name+' unstarted patrol returned then reaccepted; no reward or resource changes, once daily');assert.deepEqual(choose.errors,[]);await p2.close();
  await restUp();await kill(c,'bat2');assert.equal(view(await state(c)).dailyPatrolView.progress,1);await action(c,'ruleStep',{});await action(c,'ruleStep',{});await restUp();await kill(c,'bat1');await qing();const coins=(await state(c)).world.player.coins,done=await adv('claimDailyPatrol',{patrol:'dusk-watch'});assert.equal(done.world.player.coins,coins+10);assert.equal(view(done).dailyPatrolView.status,'complete');assert.equal(view(done).dailyPatrolView.options,undefined);const again=await openPrivate(c);await again.page.locator('#adventureOpen').click();const claimed=again.page.getByRole('region',{name:'每日巡护'});await expect(claimed).toContainText('今日奖励已领取');await expect(claimed.locator('[data-patrol-choice]')).toHaveCount(0);await claimed.scrollIntoViewIfNeeded();await again.page.screenshot({path:'browser-shots/'+name+'-patrol-claimed.png'});assert.deepEqual(again.errors,[]);await again.page.close();console.log('PASS actual '+name+' chose non-default dusk patrol, two new victories and one +10 coin reward');await c.close();
 }
 const stancePeer=await ctxFor('stance-peer');assert.equal(view(await state(stancePeer)).stanceView.current,'balance');await stancePeer.close();
 // Real food bought, real enemy damage, real victories, then no
 // available target. Verify both shortcut and touch consume exactly one.
 for(const width of [0,320,390]){
  const mobile=width>0,name=mobile?'mobile-'+width:'desktop',c=await ctxFor('quick-meal-'+name,mobile,width||1363);
  let j=await state(c),shop=breadShopView(j.world,true);assert.ok(shop.path?.length);
  await action(c,'move',shop.path.at(-1));j=await action(c,'economy',{operation:'buy',item:'honeyBread',quantity:1});assert.equal(j.world.player.inventory.honeyBread,1);
  await position(c,'moss1');j=await action(c,'adventure',{operation:'strike',target:'moss1'});assert.ok(j.adventureEffect?.damage>0&&!j.adventureEffect.victory);
  let e=view(j).wildThreat;assert.equal(e.phase,'windup');
  await sleep(Math.max(0,e.nextAt-Date.now())+80);j=await action(c,'adventure',{operation:'pulse'});assert.ok(j.adventureThreatEffect?.damage>0);assert.ok(view(j).hp<view(j).maxHP);
  await sleep(600);j=await action(c,'adventure',{operation:'strike',target:'moss1'});assert.equal(j.adventureEffect.victory,true);
  await kill(c,'moss2');await kill(c,'moss3');
  const before=await action(c,'move',{x:52,y:24}),v=view(before);assert.equal(v.zone.id,'grove');assert.ok(v.hp<v.maxHP);assert.equal(v.meals.preferred.id,'honeyBread');assert.equal(v.engaged.length,0);assert.ok(!v.wildThreat);
  const {page:p,errors}=await openPrivate(c);await expect(p.locator('#gameCombatHUD')).toBeHidden();const meal=p.locator('#combatFieldMeal');await expect(meal).toBeVisible();await expect(meal).toHaveAttribute('aria-disabled','false');await expect(meal).toContainText('+'+v.meals.preferred.gain);
  if(mobile){
   const bar=p.locator('#nearbyLandmarkBar'),pad=p.locator('#gameCombatControls');await expect(bar).toBeVisible();
   const b=await bar.boundingBox(),a=await pad.boundingBox();assert.ok(b.y+b.height<=a.y-2,JSON.stringify({nearby:b,pad:a}));console.log('PASS '+width+'px field meal nearby/pad clearance '+(a.y-b.y-b.height)+'px');
  }
  await p.screenshot({path:'browser-shots/'+name+'-quick-meal-ready.png'});
  const sent=await requestFromInput(p,'eatMeal',()=>mobile?meal.tap():p.keyboard.down('r'));if(!mobile){await p.keyboard.down('r');await p.keyboard.up('r')}
  const after=view(sent);assert.equal(sent.adventureMealEffect.itemId,'honeyBread');assert.equal(after.hp,v.hp+v.meals.preferred.gain);assert.equal(sent.world.player.inventory.honeyBread??0,0);assert.equal(after.potions,v.potions);assert.equal(after.xp,v.xp);assert.equal(sent.world.player.coins,before.world.player.coins);
  await expect(meal).toBeHidden();await hud(p,sent);await p.screenshot({path:'browser-shots/'+name+'-quick-meal-healed.png'});assert.deepEqual(errors,[]);console.log('PASS '+name+' real safe quick meal '+v.hp+'→'+after.hp+' HP via '+(mobile?'touch':'R')+', one serving, no potion spent');await c.close();
 }
 // v3.3: two independent public travelers truly finish their own patrols,
 // then submit from the map through actual click/tap; observers see only count.
 {
  const pubState=async c=>{const r=await c.request.get(origin+'/api/state?world=public');assert.equal(r.status(),200);return r.json()};
  const pubAct=async(c,type,data)=>{const a=await pubState(c),r=await c.request.post(origin+'/api/action',{data:{world:'public',revision:a.revision,playerRevision:a.playerRevision,type,...data}});assert.equal(r.status(),200,await r.text());return r.json()};
  async function preparePatrol(c){
   const go=p=>pubAct(c,'move',{x:p.x,y:p.y}),adv=(operation,data={})=>pubAct(c,'adventure',{operation,...data});
   const npc=async()=>go((await pubState(c)).world.npcs.find(n=>n.id==='shi'));
   const win=async id=>{const a=await pubState(c),m=view(a).monsters.find(m=>m.id===id);await go(m);for(let i=0;i<12;i++){await sleep(600);const j=await adv('strike',{target:id});if(j.adventureEffect?.victory)return}throw Error('actual public patrol victory missing: '+id)};
   await npc();await adv('acceptTraining');await win('moss1');await npc();await adv('claimTraining');
   await adv('acceptDailyPatrol',{patrol:'grove-watch'});await win('moss2');await win('moss3');await npc();await adv('claimDailyPatrol',{patrol:'grove-watch'});
   const j=await go({x:12,y:10});assert.equal(j.world.patrolReport.qualified,true);assert.equal(j.world.patrolReport.near,true);return j;
  }
  const observers=await ctxFor('patrol-report-observer');const peers=[await ctxFor('patrol-report-desktop'),await ctxFor('patrol-report-mobile',true,390)];
  for(let i=0;i<peers.length;i++){
   const c=peers[i],mobile=i===1,name=mobile?'mobile':'desktop',before=await preparePatrol(c),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(origin+'/');
   await expect(p.locator('#gameWorldLabel')).toHaveText('共享',{timeout:15000});const chip=p.locator('[data-nearby-landmark="patrol-report"]');await expect(chip).toBeVisible();await expect(chip).toContainText(i+'/2');
   await p.screenshot({path:'browser-shots/'+name+'-patrol-report.png'});
   const sent=await requestFromInput(p,'report',()=>mobile?chip.tap():chip.click());
   assert.equal(sent.world.patrolReport.count,i+1);assert.equal(sent.world.patrolReport.joined,true);assert.equal(sent.world.player.coins,before.world.player.coins);assert.equal(sent.world.patrolReport.complete,i===1);
   await expect(chip).toBeHidden();await expect(p.locator('#notice')).toBeVisible();await expect(p.locator('#notice')).toContainText(i===0?'巡护已匿名登记':'共同目标已集齐');const observation=await pubState(observers);assert.equal(observation.world.patrolReport.count,i+1);assert.equal(observation.world.patrolReport.joined,false);assert.equal(observation.world.patrolReport.qualified,false);assert.ok(!('patrolReportRecord' in observation.world));assert.ok(!observation.world.events.some(e=>e.eventType==='patrolReportReceipt'));assert.deepEqual(errors,[]);
   await p.screenshot({path:'browser-shots/'+name+'-patrol-reported.png'});const dock=p.locator('[data-game-tab="players"]');await (mobile?dock.tap():dock.click());const coop=p.locator('[data-tab="coop"]');await expect(coop).toBeVisible();await (mobile?coop.tap():coop.click());const card=p.getByRole('region',{name:'共同巡护公告'});await expect(card).toBeVisible();await expect(card).toContainText((i+1)+'/2');await expect(card).toContainText('我的巡护已登记');await expect(card.locator('#patrolReportSubmit')).toBeDisabled();await p.screenshot({path:'browser-shots/'+name+'-patrol-report-card.png'});console.log('PASS '+name+' actual public daily patrol finished and anonymously submitted from map, count '+(i+1)+'/2, no resource cost');await c.close();
  }
  let final=await pubState(observers);assert.equal(final.world.events.filter(e=>e.eventType==='publicPatrolReportCompleted').length,1);assert.deepEqual(final.world.patrolReport.readers,[]);
  // No injected positions or memory: actual shared world ticks produce the
  // notice encounter only after the real public report by both travelers.
  for(let i=0;i<10&&!final.world.patrolReport.readers.length;i++){if(i)await sleep(7100);final=await pubAct(observers,'ruleStep',{})}
  assert.ok(final.world.patrolReport.readers.length,'actual resident must encounter announcement');const reader=final.world.patrolReport.readers[0],npc=final.world.npcs.find(n=>n.id===reader.id),memory=npc.memory.find(m=>m.type==='patrolNotice');assert.ok(memory?.evidenceIds?.length===1);
  const completion=final.world.events.find(e=>e.eventType==='publicPatrolReportCompleted');assert.deepEqual(memory.evidenceIds,[completion.id]);
  for(const mobile of [false,true]){
   const c=mobile?await ctxFor('patrol-news-mobile',true,390):observers,name=mobile?'mobile':'desktop',p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(origin+'/');
   await expect(p.locator('#gameWorldLabel')).toHaveText('共享',{timeout:15000});const before=await pubState(c),pin=p.locator('#patrolReportMapPin');await expect(pin).toBeVisible();await expect(pin).toContainText('2/2');await p.screenshot({path:'browser-shots/'+name+'-patrol-map-pin.png'});await(mobile?pin.tap():pin.click());await expect(p.locator('[data-patrol-readers]')).toContainText(reader.name);const after=await pubState(c);assert.deepEqual([after.world.player.x,after.world.player.y],[before.world.player.x,before.world.player.y]);assert.equal(after.world.patrolReport.joined,before.world.patrolReport.joined);assert.equal(after.world.patrolReport.count,before.world.patrolReport.count);await p.screenshot({path:'browser-shots/'+name+'-patrol-readers.png'});
   await p.close();const current=await pubState(c),n=current.world.npcs.find(n=>n.id===reader.id);await pubAct(c,'move',{x:n.x,y:n.y});const q=await c.newPage();q.on('pageerror',e=>errors.push(e.message));await q.goto(origin+'/');await expect(q.locator('#gameWorldLabel')).toHaveText('共享',{timeout:15000});
   const quick=q.locator('[data-quick-npc="'+reader.id+'"]').first();await expect(quick).toBeVisible({timeout:15000});await(mobile?quick.tap():quick.click());await expect(q.locator('#quickDialog')).toBeVisible();await q.locator('#quickInput').fill('共同巡护公告');
   const reply=q.waitForResponse(r=>{const req=r.request();if(!r.url().endsWith('/api/action')||req.method()!=='POST')return false;try{return req.postDataJSON()?.type==='chat'&&req.postDataJSON()?.npc===reader.id}catch{return false}},{timeout:10000});
   await(mobile?q.locator('#quickSend').tap():q.locator('#quickSend').click());const res=await reply;assert.equal(res.status(),200);const j=await res.json();assert.deepEqual(j.world.npcs.find(n=>n.id===reader.id).chat.at(-1).evidenceIds,[memory.eventId]);assert.equal(j.usage,undefined);await expect(q.locator('#quickLog')).toContainText('没有亲眼见到战斗');await expect(q.locator('#quickLog')).toContainText('不知道旅人身份');await q.screenshot({path:'browser-shots/'+name+'-patrol-news-chat.png'});assert.deepEqual(errors,[]);console.log('PASS '+name+' actual public notice reader '+reader.name+' truthful memory #'+memory.eventId+' from completion #'+completion.id);await c.close();
  }
 }
 {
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
 }
 // Natural world need and personal harvested crop, then actual F/touch map entry and explicit transaction.
 for(const mobile of [false,true]){
  const name=mobile?'mobile-390':'desktop',c=await ctxFor('bakery-need-'+name,mobile,390);
  await action(c,'move',{x:36,y:18});await action(c,'farm',{operation:'plant',item:'starberry'});
  for(let n=0;n<3;n++)await action(c,'ruleStep',{});
  await action(c,'farm',{operation:'harvest'});await action(c,'move',{x:28,y:15});let before=await state(c);
  for(let n=0;n<65&&bakeryDonationView(before.world).purchaseReason;n++)before=await action(c,'ruleStep',{});
  const v=bakeryDonationView(before.world),mi0=residentMarketView(before.world.npcs.find(n=>n.id==='mi'));assert.ok(v.purchaseEligible,JSON.stringify(v));assert.equal(v.held,2);assert.ok(mi0.coins>=8);
  const {page:p,errors}=await openPrivate(c),chip=p.locator('[data-nearby-landmark="bakery-procurement"]');await expect(chip).toBeVisible({timeout:15000});await expect(chip).toContainText('+8币');if(mobile)assert.equal(await p.locator('#nearbyLandmarkChips button').count(),2);await p.screenshot({path:'browser-shots/'+name+'-bakery-need.png'});
  if(mobile)await chip.tap();else await p.keyboard.press('f');const card=p.locator('#bakeryDonation');await expect(card).toBeVisible();await expect(card).toContainText('正在收购');const btn=card.locator('[data-bakery-purchase]');await expect(btn).toBeEnabled();await p.screenshot({path:'browser-shots/'+name+'-bakery-commission.png'});
  const current=await state(c);assert.equal(current.world.player.coins,before.world.player.coins);assert.equal(current.world.player.inventory.starberry,2);assert.equal(current.world.player.x,before.world.player.x);assert.equal(current.world.player.y,before.world.player.y);
  const done=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().method()==='POST'&&r.request().postDataJSON()?.type==='bakeryDonate'&&r.request().postDataJSON()?.mode==='purchase',{timeout:15000});await(mobile?btn.tap():btn.click());const res=await done,j=await res.json();assert.equal(res.status(),200,j.error);assert.equal(j.world.player.coins,before.world.player.coins+8);assert.equal(j.world.player.inventory.starberry||0,0);assert.equal(residentMarketView(j.world.npcs.find(n=>n.id==='mi')).coins,mi0.coins-8);assert.equal(bakeryDonationView(j.world).record.mode,'purchase');assert.ok(npcLedgerView(j.world).days[0].balanced);
  await expect(card).toContainText('已入库');await expect(card).toContainText('你的收购凭证 · +8 星币');await expect(card.locator('[data-bakery-purchase]')).toBeHidden();await p.screenshot({path:'browser-shots/'+name+'-bakery-purchased.png'});assert.deepEqual(errors,[]);await p.close();let after=j;for(let n=0;n<8&&!bakeryDonationView(after.world).record?.batchEventId;n++)after=await action(c,'ruleStep',{});assert.ok(bakeryDonationView(after.world).record.batchEventId);assert.ok(npcLedgerView(after.world).days[0].balanced);console.log('PASS natural shortfall and '+name+' map procurement, genuine wallet transfer and actual bake',before.world.minute,j.world.player.coins-before.world.player.coins);await c.close();
 }
 // Real same-tile bakery visit: resident's profession silhouette is not hidden behind the traveler.
 for(const mobile of [false,true]){
  const name=mobile?'mobile-390':'desktop',c=await ctxFor('resident-spacing-'+name,mobile,390);await action(c,'ruleStep',{});await action(c,'move',{x:28,y:15});const before=await state(c),mi=before.world.npcs.find(n=>n.id==='mi');assert.equal(mi.x,before.world.player.x);assert.equal(mi.y,before.world.player.y);
  const {page:p,errors}=await openPrivate(c);await p.waitForFunction(()=>hitPos.mi&&hitPos.player&&Math.abs(hitPos.mi.x-hitPos.player.x)>10);
  const metrics=await p.evaluate(()=>({player:{...W.player},mi:W.npcs.find(n=>n.id==='mi'),logicalDX:Math.abs(hitPos.mi.x-hitPos.player.x),screenDX:Math.abs(hitPos.mi.x-hitPos.player.x)*camera.scale,screenScale:camera.scale,playerOffset:Math.abs(hitPos.player.x-renderPos.player.x)}));
  assert.equal(metrics.playerOffset,0);assert.equal(metrics.player.x,metrics.mi.x);assert.equal(metrics.player.y,metrics.mi.y);assert.ok(metrics.screenDX>=30&&metrics.screenDX<=59,JSON.stringify(metrics));
  await p.screenshot({path:'browser-shots/'+name+'-resident-spacing.png'});const label=p.getByRole('button',{name:/查看居民 蜜芽 的地图档案/});await expect(label).toBeVisible();await expect(label).not.toHaveClass(/collision-hidden/);await p.screenshot({path:'browser-shots/'+name+'-resident-spacing.png'});await(mobile?label.tap():label.click());const after=await state(c);assert.equal(after.world.player.x,before.world.player.x);assert.equal(after.world.player.y,before.world.player.y);assert.deepEqual(errors,[]);console.log('PASS same tile resident spacing '+JSON.stringify({name,logicalDX:metrics.logicalDX,screenDX:metrics.screenDX,scale:metrics.screenScale,playerOffset:metrics.playerOffset}));await c.close();
 }
 // Actual cooking-to-resident purchase at an organically hungry resident, both devices.
 for(const mobile of [false,true]){
  const label=mobile?'mobile':'desktop',c=await ctxFor('resident-soup-sale-'+label,mobile,390);
  await action(c,'move',{x:34,y:18});await action(c,'farm',{operation:'plant',item:'sunroot'});await action(c,'farm',{operation:'water',item:'sunroot'});await action(c,'move',{x:12,y:17});await action(c,'fish',{operation:'cast',spot:'pond',item:'silverfish'});
  for(let i=0;i<2;i++)await action(c,'ruleStep',{});await action(c,'fish',{operation:'reel',spot:'pond'});await action(c,'move',{x:34,y:18});await action(c,'farm',{operation:'harvest'});await action(c,'move',{x:19,y:7});let before=await action(c,'economy',{operation:'craft',recipe:'riverSoup'});assert.equal(before.world.player.inventory.riverSoup,1);
  let buyer;for(let i=0;i<96&&!buyer;i++){buyer=before.world.npcs.find(n=>mealPurchaseView({...before.world,player:{...before.world.player,x:n.x,y:n.y}},n).saleEligible);if(!buyer)before=await action(c,'ruleStep',{})}assert.ok(buyer,'must find actual natural buyer');before=await action(c,'move',{x:buyer.x,y:buyer.y});const netBefore=residentMarketView(before.world.npcs.find(n=>n.id===buyer.id)).coins;assert.ok(mealPurchaseView(before.world,buyer).saleEligible);
  const {page:p,errors}=await openPrivate(c),quick=p.locator('[data-quick-npc="'+buyer.id+'"]').first();await expect(quick).toBeVisible();await(mobile?quick.tap():quick.click());const button=p.locator('#quickSoupSell');await expect(button).toBeVisible();await expect(button).toBeEnabled();await expect(button).toContainText('+8');await expect(p.locator('#quickSoup')).toBeVisible();await p.screenshot({path:'browser-shots/'+label+'-soup-sale-available.png'});
  const response=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().method()==='POST'&&r.request().postDataJSON()?.type==='shareMeal'&&r.request().postDataJSON()?.mode==='purchase',{timeout:10000});await(mobile?button.tap():button.click());const result=await response,j=await result.json();assert.equal(result.status(),200,j.error);assert.equal(j.world.player.coins,before.world.player.coins+8);assert.equal(j.world.player.inventory.riverSoup||0,0);assert.equal(residentMarketView(j.world.npcs.find(n=>n.id===buyer.id)).coins,netBefore-8);assert.ok(npcLedgerView(j.world).days[0].balanced);assert.equal(j.world.npcs.find(n=>n.id===buyer.id).lastMeal.paid,true);await expect(p.locator('#quickStatus')).toContainText('实付8星币');await expect(button).toBeHidden();await p.screenshot({path:'browser-shots/'+label+'-soup-sale-complete.png'});assert.deepEqual(errors,[]);console.log('PASS '+label+' actual fish/crop/cook soup → natural hungry resident payment +8 wallet and consumption; no extra model',buyer.id,before.world.minute);await c.close();
 }
 // Rain shelter: explicit local opening via F/touch, then genuine rainy resident arrival.
 for(const mobile of [false,true]){
  const label=mobile?'mobile':'desktop',c=await ctxFor('rain-shelter-'+label,mobile,390);const before=await action(c,'move',{x:26,y:25});assert.equal(before.world.bayShelterOpenedAt,undefined);const {page:p,errors}=await openPrivate(c);
  const chip=p.locator('[data-nearby-landmark="bayShelter"]');await expect(chip).toBeVisible();await expect(chip).toContainText('可开放');await p.screenshot({path:'browser-shots/'+label+'-rain-shelter-map.png'});
  if(mobile)await chip.tap();else await p.keyboard.press('f');const panel=p.locator('#bayShelterPanel');await expect(panel).toBeVisible();const btn=panel.locator('[data-bay-shelter-open]');await expect(btn).toBeEnabled();await p.screenshot({path:'browser-shots/'+label+'-rain-shelter-before.png'});
  const response=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().method()==='POST'&&r.request().postDataJSON()?.type==='bayShelterOpen');await(mobile?btn.tap():btn.click());const r=await response,j=await r.json();assert.equal(r.status(),200,j.error);assert.equal(j.world.bayShelterOpenedAt,before.world.minute);assert.equal(j.world.player.coins,before.world.player.coins);await expect(panel).toContainText('已开放');await expect(btn).toHaveCount(0);await p.close();
  let live=j,arrival=null;for(let i=0;i<48*12&&!arrival;i++){live=await action(c,'ruleStep',{});arrival=live.world.events.find(e=>e.eventType==='arrival'&&e.placeId==='bayShelter'&&['xi','ye'].includes(e.npcId));}assert.ok(arrival,'actual wet weather resident arrival');assert.equal(live.model.used,0);const n=live.world.npcs.find(n=>n.id===arrival.npcId);assert.deepEqual([n.x,n.y],[26,25]);
  const {page:q,errors:afterErrors}=await openPrivate(c);const activeChip=q.locator('[data-nearby-landmark="bayShelter"]');await expect(activeChip).toBeVisible();await expect(activeChip).toContainText('已开放');await(mobile?activeChip.tap():activeChip.click());const active=q.locator('#bayShelterPanel');await expect(active).toContainText('已真实抵达雨亭');await expect(active).toContainText('#'+arrival.id);await q.screenshot({path:'browser-shots/'+label+'-rain-shelter-resident.png'});assert.deepEqual(errors,[]);assert.deepEqual(afterErrors,[]);console.log('PASS '+label+' explicit rain shelter opening, real rainy arrival '+arrival.npcId+' #'+arrival.id+', no model or stamp');await c.close();
 }
 // Existing coastal midday activity: actual local quick access, explicit opening and real later receipt.
 for(const mobile of [false,true]){
  const label=mobile?'mobile':'desktop',c=await ctxFor('harbor-quick-'+label,mobile,390),before=await action(c,'move',{x:17,y:25});assert.equal(before.world.harborBreakOpenedAt,undefined);
  const {page:p,errors}=await openPrivate(c),chip=p.locator('[data-nearby-landmark="harbor-break"]');await expect(chip).toBeVisible();await expect(chip).toContainText('可开放');const firstChip=p.locator('#nearbyLandmarkChips [data-nearby-landmark]').first();await expect(firstChip).not.toHaveAttribute('data-nearby-landmark','harbor-break');await(mobile?chip.tap():chip.click());const card=p.locator('#harborBreakPanel'),btn=card.locator('[data-harbor-break-open]');await expect(card).toBeInViewport();const rules=card.locator('details.harbor-break-rules');assert.equal(await rules.evaluate(el=>el.open),false);await expect(btn).toBeInViewport();await expect(btn).toBeEnabled();assert.equal((await state(c)).world.harborBreakOpenedAt,undefined);await p.screenshot({path:'browser-shots/'+label+'-harbor-quick-before.png'});
  const response=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().postDataJSON()?.type==='harborBreakOpen');await(mobile?btn.tap():btn.click());const r=await response,j=await r.json();assert.equal(r.status(),200,j.error);assert.equal(j.world.harborBreakOpenedAt,before.world.minute);assert.equal(j.world.player.coins,before.world.player.coins);assert.equal(j.model.used,0);await p.close();
  let current=j,proof;for(let i=0;i<14*48&&!proof;i++){current=await action(c,'ruleStep',{});proof=current.world.events.find(e=>e.harborBreak&&e.at===current.world.minute)}assert.ok(proof,'genuine actual harbor break');assert.equal(proof.at-proof.harborBreak.startedAt,30);
  const {page:q,errors:afterErrors}=await openPrivate(c),again=q.locator('[data-nearby-landmark="harbor-break"]');await expect(again).toBeVisible();await expect(again).toContainText('今日已续谈');await(mobile?again.tap():again.click());await expect(q.locator('#harborBreakPanel')).toContainText('#'+proof.id);await expect(q.locator('#harborBreakPanel')).toContainText('实际午休续谈30分钟');await expect(q.locator('#harborBreakPanel .diary-fact').first()).toBeInViewport();const facts=q.locator('#harborBreakPanel .harbor-break-rules');assert.equal(await facts.evaluate(el=>el.open),false);await q.screenshot({path:'browser-shots/'+label+'-harbor-quick-live.png'});assert.deepEqual(errors,[]);assert.deepEqual(afterErrors,[]);assert.equal(current.model.used,0);console.log('PASS authentic harbor midday local quick',label,proof.id);await c.close();
 }
 // Actual resident-only surplus order from the bakery map, with delivery and a second real baking interval.
 for(const mobile of [false,true]){
  const label=mobile?'mobile':'desktop',c=await ctxFor('bakery-surplus-'+label,mobile,390);await action(c,'move',{x:26,y:25});await action(c,'bayShelterOpen',{operation:'open'});const before=await action(c,'move',{x:28,y:15});assert.equal(bakerySurplusView(before.world).opened,false);const {page:p,errors}=await openPrivate(c);
  const chip=p.locator('[data-nearby-landmark="bakery-surplus"]');await expect(chip).toBeVisible();if(mobile)await chip.tap();else await p.keyboard.press('f');const card=p.locator('#bakerySurplus');await expect(card).toBeVisible();const btn=card.locator('[data-bakery-surplus-open]');await btn.scrollIntoViewIfNeeded();await expect(btn).toBeEnabled();await p.screenshot({path:'browser-shots/'+label+'-bakery-surplus-before.png'});
  const response=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().method()==='POST'&&r.request().postDataJSON()?.type==='bakerySurplusOpen');await(mobile?btn.tap():btn.click());const r=await response,j=await r.json();assert.equal(r.status(),200,j.error);assert.equal(j.world.player.coins,before.world.player.coins);await expect(card).toContainText('已开放');await p.close();
  let live=j,record=null;for(let i=0;i<48*28&&!record?.batchId;i++){live=await action(c,'ruleStep',{});record=bakerySurplusView(live.world).record;}assert.ok(record?.batchId,'actual supplied-and-baked batch');const supply=live.world.events.find(e=>e.id===record.supplyId),batch=live.world.events.find(e=>e.id===record.batchId),ordinary=live.world.events.find(e=>e.id===record.ordinaryBatchId);assert.ok(supply&&batch&&ordinary);assert.equal(supply.quantity,4);assert.equal(supply.price,4);assert.equal(batch.inputQty,2);assert.equal(batch.outputQty,2);assert.ok(batch.at>=ordinary.at+30);assert.ok(npcLedgerView(live.world).days.every(d=>d.balanced||d.partial));assert.equal(live.model.used,0);
  const {page:q,errors:afterErrors}=await openPrivate(c);const entry=q.locator('[data-nearby-landmark="bakery-surplus"]');await expect(entry).toBeVisible();await(mobile?entry.tap():entry.click());const sold=q.locator('#bakerySurplus');await sold.scrollIntoViewIfNeeded();await expect(sold).toContainText('已额外烘焙2份面包');await expect(sold).toContainText('供货 #'+record.supplyId);await expect(sold).toContainText('烘焙 #'+record.batchId);await q.screenshot({path:'browser-shots/'+label+'-bakery-surplus-complete.png'});assert.deepEqual(errors,[]);assert.deepEqual(afterErrors,[]);console.log('PASS actual bakery surplus',label,JSON.stringify({supply:record.supplyId,batch:record.batchId,ordinary:record.ordinaryBatchId,cost:record.price,at:record.at,minutes:record.batchAt-ordinary.at,model:live.model.used}));await c.close();
 }
 // Real optional tactics: no assigned skill progress; actual K/L/H on the map.
 for(const mobile of [false,true]){
  const label=mobile?'mobile':'desktop',c=await ctxFor('tactical-apprenticeship-'+label,mobile,390);let init=await state(c),shi=init.world.npcs.find(n=>n.id==='shi');await action(c,'move',{x:shi.x,y:shi.y});await action(c,'adventure',{operation:'acceptTraining'});await train(c);init=await state(c);shi=init.world.npcs.find(n=>n.id==='shi');await action(c,'move',{x:shi.x,y:shi.y});await action(c,'adventure',{operation:'claimTraining'});
  const openTrainer=async(p)=>{const q=p.locator('[data-quick-npc="shi"]').first();await expect(q).toBeVisible();await(mobile?q.tap():q.click());return p.locator('[aria-label="砾石的实战技巧课"]');};
  let {page:p,errors}=await openPrivate(c),card=await openTrainer(p);await expect(card).toContainText('0/3');let button=card.locator('[data-quick-adventure-training="acceptTactics"]');await button.scrollIntoViewIfNeeded();await expect(button).toBeEnabled();let done=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().method()==='POST'&&r.request().postDataJSON()?.operation==='acceptTactics');await(mobile?button.tap():button.click());let res=await done,j=await res.json();assert.equal(res.status(),200,j.error);assert.equal(view(j).tacticsView.progress,0);await expect(card).toContainText('0/3');await p.screenshot({path:'browser-shots/'+label+'-tactics-accept.png'});assert.deepEqual(errors,[]);await p.close();
  await position(c,'bat1');({page:p,errors}=await openPrivate(c));await expect(p.locator('#combatGuard')).toHaveAttribute('data-guard','ready',{timeout:10000});const guardPulse=p.waitForResponse(async r=>{try{return r.url().endsWith('/api/action')&&r.request().method()==='POST'&&r.request().postDataJSON()?.operation==='pulse'&&!!(await r.json()).adventureThreatEffect?.guarded}catch{return false}},{timeout:10000});
  let armed=await requestFromInput(p,'guardStrike',()=>mobile?p.locator('#combatGuard').tap():p.keyboard.press('l'));assert.ok(armed.adventureEffect.guardArmed);assert.equal(view(armed).tacticsView.progress,0);let resolved=await guardPulse,blocked=await resolved.json();assert.ok(blocked.adventureThreatEffect.blocked>0);assert.equal(view(blocked).tacticsView.record.proofs.guard.value,blocked.adventureThreatEffect.blocked);await expect(p.locator('#combatQuestLabel')).toContainText('L✓');await p.screenshot({path:'browser-shots/'+label+'-tactics-guard.png'});
  await ready(p,'combatPrimary');await requestFromInput(p,'strike',()=>mobile?p.locator('#combatPrimary').tap():p.keyboard.press('j'));await ready(p,'combatPower');const power=await requestFromInput(p,'powerStrike',()=>mobile?p.locator('#combatPower').tap():p.keyboard.press('k'));assert.ok(power.adventureEffect.damage>0);assert.ok(view(power).tacticsView.record.proofs.power.value>0);assert.equal(view(power).tacticsView.progress,2);assert.deepEqual(errors,[]);await p.close();
  await position(c,'bat2');({page:p,errors}=await openPrivate(c));await p.waitForFunction(()=>{const v=adventureView(W,adventureControlNow()),t=v.wildThreat,m=t&&v.monsters.find(x=>x.id===t.id);return t?.phase==='windup'&&t.nextAt-adventureControlNow()>240&&m&&adventureThreatHits(W.player,m,m,t)},{timeout:12000});await ready(p,'combatDodge');const dodged=await requestFromInput(p,'dodge',()=>mobile?p.locator('#combatDodge').tap():p.keyboard.press('h'));assert.ok(dodged.dodge.path?.length||dodged.path?.length);assert.ok(dodged.dodge.escaped);assert.equal(view(dodged).tacticsView.progress,3);assert.equal(view(dodged).tacticsView.status,'ready');await expect(p.locator('#combatQuestLabel')).not.toContainText('技巧 2/3');assert.deepEqual(errors,[]);await p.close();
  init=await state(c);shi=init.world.npcs.find(n=>n.id==='shi');const before=await action(c,'move',{x:shi.x,y:shi.y});({page:p,errors}=await openPrivate(c));card=await openTrainer(p);await expect(card).toContainText('3/3');button=card.locator('[data-quick-adventure-training="claimTactics"]');await button.scrollIntoViewIfNeeded();await expect(button).toBeEnabled();done=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().method()==='POST'&&r.request().postDataJSON()?.operation==='claimTactics');await(mobile?button.tap():button.click());res=await done;j=await res.json();assert.equal(res.status(),200,j.error);assert.equal(view(j).tacticsView.status,'complete');assert.equal(j.world.player.coins,before.world.player.coins);assert.equal(view(j).xp,view(before).xp);assert.deepEqual(view(j).loot,view(before).loot);await expect(card).toContainText('星灯战术学徒');await p.screenshot({path:'browser-shots/'+label+'-tactics-complete.png'});assert.deepEqual(errors,[]);console.log('PASS real three-skill tactics',label,JSON.stringify(view(j).tacticsView.record));await c.close();
 }
 // A fresh resident greeting should not waste 235px before any message exists.
 for(const mobile of [false,true]){
  const label=mobile?'mobile':'desktop',c=await ctxFor('quick-compact-'+label,mobile,390),start=await state(c),bai=start.world.npcs.find(n=>n.id==='bai');await action(c,'move',{x:bai.x,y:bai.y});const {page:p,errors}=await openPrivate(c),chip=p.locator('[data-quick-npc="bai"]').first();await expect(chip).toBeVisible();await(mobile?chip.tap():chip.click());const log=p.locator('#quickLog'),dialog=p.locator('#quickDialog');await expect(log).toHaveAttribute('data-empty','true');const fresh=await p.evaluate(()=>({height:$('quickLog').getBoundingClientRect().height,focus:document.activeElement.id,book:$('quickBook').getBoundingClientRect().bottom,viewport:innerHeight}));assert.ok(fresh.height<=65&&fresh.height>10,JSON.stringify(fresh));assert.equal(fresh.focus,mobile?'quickClose':'quickInput');await expect(p.locator('#quickBook')).toBeVisible();assert.ok(fresh.book<fresh.viewport,JSON.stringify(fresh));await p.screenshot({path:'browser-shots/'+label+'-quick-compact-empty.png'});
  for(let i=0;i<5;i++){const input=p.locator('#quickInput');if(mobile)await input.tap();await input.fill('你好，今天的安排有什么？');const done=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().method()==='POST'&&r.request().postDataJSON()?.type==='chat',{timeout:15000});await p.locator('#quickSend').click();const r=await done,j=await r.json();assert.equal(r.status(),200,j.error);assert.match(j.reply,/我现在.*接下来的安排.*按通常日程.*09:00.*月影图书馆阅读.*可能随生活需求调整/);assert.doesNotMatch(j.reply,/之前聊过|旅行者问我|我回答/);await expect(log).toHaveAttribute('data-empty','false');await expect(log.locator('.bubble')).toHaveCount(2*(i+1));}
  const filled=await log.evaluate(el=>({height:el.clientHeight,scroll:el.scrollHeight,top:el.scrollTop,count:el.querySelectorAll('.bubble').length}));assert.ok(filled.height>fresh.height&&filled.height<=235&&filled.scroll>filled.height&&filled.top>0,JSON.stringify(filled));await p.screenshot({path:'browser-shots/'+label+'-quick-compact-history.png'});await p.locator('#quickClose').click();await expect(dialog).toBeHidden();await(mobile?chip.tap():chip.click());await expect(log.locator('.bubble')).toHaveCount(10);assert.equal(await p.evaluate(()=>document.activeElement.id),mobile?'quickClose':'quickInput');assert.deepEqual(errors,[]);console.log('PASS responsive quick dialogue',label,JSON.stringify({fresh,filled}));await c.close();
 }
 // The resident actually walks to the pond bank, and a diagonal Manhattan
 // radius of three does not permit speaking across blocked shore tiles.
 for(const mobile of [false,true]){
  const label=mobile?'mobile':'desktop',c=await ctxFor('legal-resident-'+label,mobile,390);let s=await state(c);
  for(let i=0;i<17;i++)s=await action(c,'ruleStep',{});
  const lan=s.world.npcs.find(n=>n.id==='lan');assert.deepEqual([lan.x,lan.y],[14,16]);
  s=await action(c,'move',{x:13,y:14});assert.equal(pathTo(s.world.player,lan).length,5);assert.equal(mapResidentDistance(s.world.player,lan),null);
  const denied=await c.request.post(origin+'/api/action',{data:{world:'private',revision:s.revision,type:'chat',mode:'rule',npc:'lan',message:'隔岸问候'}});assert.equal(denied.status(),400);assert.equal((await state(c)).revision,s.revision);
  let {page:p,errors}=await openPrivate(c);await expect(p.locator('[data-quick-npc="lan"]')).toHaveCount(0);assert.deepEqual(errors,[]);
  const bank=await p.evaluate(()=>{const data=ground.getContext('2d').getImageData(10*32,14*32,160,32).data,colors=new Set(['477a93','80b5b7','accdc3']);let water=0;for(let i=0;i<data.length;i+=4){const rgb=Array.from(data.slice(i,i+3),v=>v.toString(16).padStart(2,'0')).join('');if(colors.has(rgb))water++}return {water,total:data.length/4}});assert.equal(bank.water,0,JSON.stringify(bank));await p.screenshot({path:'browser-shots/'+label+'-resident-across-pond.png'});await p.close();
  const legal=mapLegalRadiusRoute(s.world.player,lan,3);assert.equal(legal.length,2);
  s=await action(c,'move',legal.at(-1));assert.equal(mapResidentDistance(s.world.player,lan),3);
  ({page:p,errors}=await openPrivate(c));const chip=p.locator('[data-quick-npc="lan"]').first();await expect(chip).toBeVisible();await(mobile?chip.tap():chip.click());
  await expect(p.locator('#quickMode')).toContainText('实际距离 3 个可通行格');
  const input=p.locator('#quickInput');if(mobile)await input.tap();await input.fill('你好，你现在在做什么？');
  const done=p.waitForResponse(r=>r.url().endsWith('/api/action')&&r.request().postDataJSON()?.type==='chat');await p.locator('#quickSend').click();const res=await done;const j=await res.json();assert.equal(res.status(),200,j.error);assert.match(j.reply,/我现在/);await expect(p.locator('#quickLog')).toContainText('我现在');await p.screenshot({path:'browser-shots/'+label+'-resident-legal-chat.png'});assert.deepEqual(errors,[]);console.log('PASS actual pond detour resident chat',label,JSON.stringify({directManhattan:3,legalBefore:5,actualDetour:legal.length,legalAfter:3,modelConfigured:j.model.configured}));await c.close();
 }
 // Render actual engine snapshots from the deterministic mock-plan route.
 // No mock response is sent to the model or the production deployment.
 const npcSocial=initialWorld();for(let i=0;i<3;i++)createNPC(npcSocial,{name:'测试邻居'+i,personality:'爱好散步与社交的测试居民'});
 const destinations=['plaza','pond','garden','library','bakery','cafe','orchard','workshop','harbor','observatory','cottage','park'];
 let reachSeed=1,reachBefore,reachAfter;const reachRand=()=>((reachSeed=Math.imul(reachSeed,1664525)+1013904223|0)>>>0)/4294967296;
 for(let i=0;i<=263;i++){
  if(i%3===0){const decisions=rulesDecisions(npcSocial).map(d=>reachRand()<0.45&&d.action!=='rest'?{...d,destination:destinations[Math.floor(reachRand()*destinations.length)],action:'wander',goal:'测试计划散步',say:''}:d);installLifePlan(npcSocial,{decisions},'mock',100000+i*1000)}
  advanceLife(npcSocial,100000+i*1000);
  if(i===262)reachBefore=structuredClone(npcSocial);if(i===263)reachAfter=structuredClone(npcSocial);
 }
 assert.deepEqual(reachBefore.conversation?.participants.map(n=>n.id),['cheng','post']);assert.equal(reachAfter.conversation,undefined);
 const reachPair=reachAfter.npcs.filter(n=>['cheng','post'].includes(n.id));assert.equal(pathTo(...reachPair).length,4);
 movePlayer(reachBefore,{x:18,y:14});movePlayer(reachAfter,{x:14,y:14});
 for(const mobile of [false,true]){
  const label=mobile?'mobile':'desktop',c=await ctxFor('npc-reach-render-'+label,mobile,390),{page:p,errors}=await openPrivate(c);
  for(const [snapshot,talking] of [[reachBefore,true],[reachAfter,false]]){
   await p.evaluate(w=>{W=null;apply({world:w,revision:0,model:{configured:false}});setView('follow')},snapshot);
   await p.waitForFunction(expected=>['cheng','post'].every(id=>actorLabels.get(id)?.classList.contains('talking')===expected),talking,{timeout:10000});
   if(!talking)await expect(p.locator('#mapConversation')).toBeHidden();
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   if(talking){
    await p.waitForFunction(()=>{const el=$('mapConversation'),button=$('viewConversation');if(el.hidden)return button.getAttribute('data-dialogue-preview')==='true';const b=el.getBoundingClientRect(),box=$('mapLabels').getBoundingClientRect(),r={left:b.left-box.left,top:b.top-box.top,right:b.right-box.left,bottom:b.bottom-box.top};return !mapConversationHUDRects(box).some(h=>r.left<h.right+3&&r.right>h.left-3&&r.top<h.bottom+3&&r.bottom>h.top-3);},undefined,{timeout:10000});
    const shown=await p.evaluate(()=>({bubble:!$('mapConversation').hidden,preview:$('viewConversation').getAttribute('data-dialogue-preview'),text:$('viewConversation').textContent,pos:[W.player.x,W.player.y]}));
    if(mobile){assert.equal(shown.preview,'true');assert.equal(shown.bubble,false);assert.match(shown.text,/观察 · 小邮：原来你去了萤火花园/)}else assert.equal(shown.bubble,true);
    await p.screenshot({path:'browser-shots/'+label+'-dialogue-hud-safe.png'});
    const observe=p.locator('#viewConversation');let actions=0;const count=r=>{if(r.method()==='POST'&&r.url().endsWith('/api/action'))actions++};p.on('request',count);
    await(mobile?observe.tap():observe.click());await expect(observe).toHaveAttribute('aria-pressed','true');
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    // Real overlapping actor bounds: deliberately choose the second sprite whose
    // center the pre-fix first-match handler would incorrectly assign to the first.
    const pick=await p.evaluate(()=>{const box=canvas.getBoundingClientRect();for(const id of ['cheng','post']){const pos=hitPos[id];if(!pos)continue;const x=pos.x,y=pos.y-6;const first=W.npcs.find(a=>{const h=hitPos[a.id]||renderPos[a.id];return h&&Math.abs(x-h.x)<24&&Math.abs(y-h.y)<38});if(!first||first.id===id)continue;const sx=box.left+(camera.ox+(x-camera.x)*camera.scale)*box.width/canvas.width,sy=box.top+(camera.oy+(y-camera.y)*camera.scale)*box.height/canvas.height;if(document.elementFromPoint(sx,sy)===canvas)return {id,old:first.id,sx,sy};}return null});
    assert.ok(pick,'actual overlapping sprite center is on canvas');
    await(mobile?p.touchscreen.tap(pick.sx,pick.sy):p.mouse.click(pick.sx,pick.sy));
    await p.waitForFunction(id=>observedNPC===id&&mapView==='resident'&&!observedConversation,pick.id,{timeout:5000});
    assert.deepEqual(await p.evaluate(()=>[W.player.x,W.player.y]),shown.pos);assert.equal(actions,0);await p.evaluate(()=>trackQuest('book'));
    await expect(p.locator('#observerStatus')).toContainText('观察 小邮');
    if(mobile){await expect(p.locator('#gameQuestHUD')).toBeHidden();const metrics=await p.evaluate(()=>{const hp=$('gamePlayerHUD').getBoundingClientRect(),status=$('observerStatus').getBoundingClientRect(),back=$('observerReturn').getBoundingClientRect();return {hpBottom:hp.bottom,statusTop:status.top,backTop:back.top,backRight:back.right,backHit:document.elementFromPoint(back.x+back.width/2,back.y+back.height/2)===$('observerReturn'),width:innerWidth}});assert.ok(metrics.statusTop>=metrics.hpBottom+4&&metrics.backTop>=metrics.hpBottom+4&&metrics.backRight<=metrics.width&&metrics.backHit,JSON.stringify(metrics));console.log('PASS 390px observer controls clearance '+JSON.stringify(metrics));}
    await p.screenshot({path:'browser-shots/'+label+'-nearest-resident-click.png'});
    await(mobile?p.locator('#observerReturn').tap():p.locator('#observerReturn').click());await expect(observe).toHaveAttribute('aria-pressed','false');await expect(p.locator('#observerControls')).toBeHidden();await expect(p.locator('#gameQuestHUD')).toBeVisible();assert.equal(await p.evaluate(()=>trackedQuest),'book');await p.evaluate(()=>trackQuest('off'));assert.deepEqual(await p.evaluate(()=>[W.player.x,W.player.y]),shown.pos);assert.equal(actions,0);p.off('request',count);
    console.log('PASS actual overlapping sprite click',label,JSON.stringify({old:pick.old,picked:pick.id}));
    console.log('PASS collision-safe dialogue HUD',label,JSON.stringify(shown));
   }else await expect(p.locator('#viewConversation')).toBeHidden();
   await p.screenshot({path:'browser-shots/'+label+'-npc-reach-'+(talking?'before':'after')+'.png'});
  }
  assert.deepEqual(errors,[]);console.log('PASS actual simulated NPC path snapshots rendered',label,'legitimate encounter before; real separation4 after; no talking icons');await c.close();
 }
 // A 320px phone with a preserved active task and real conversation: the
 // original observer return button must be reachable rather than under HP.
 {
  const c=await ctxFor('observer-320',true,320),{page:p,errors}=await openPrivate(c);
  await p.evaluate(w=>{W=null;apply({world:w,revision:0,model:{configured:false}});setView('follow');trackQuest('book')},reachBefore);
  await expect(p.locator('#viewConversation')).toBeVisible();const before=await p.evaluate(()=>[W.player.x,W.player.y]);let actions=0;p.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/api/action'))actions++});
  await p.locator('#viewConversation').tap();await expect(p.locator('#observerStatus')).toContainText('观察对话');await expect(p.locator('#gameQuestHUD')).toBeHidden();
  const metrics=await p.evaluate(()=>{const hp=$('gamePlayerHUD').getBoundingClientRect(),status=$('observerStatus').getBoundingClientRect(),back=$('observerReturn').getBoundingClientRect();return {hpBottom:hp.bottom,statusTop:status.top,backTop:back.top,backRight:back.right,backHit:document.elementFromPoint(back.x+back.width/2,back.y+back.height/2)===$('observerReturn'),width:innerWidth}});
  assert.ok(metrics.statusTop>=metrics.hpBottom+4&&metrics.backTop>=metrics.hpBottom+4&&metrics.backRight<=metrics.width&&metrics.backHit,JSON.stringify(metrics));await p.screenshot({path:'browser-shots/mobile-320-observer-safe.png'});
  await p.locator('#observerReturn').tap();await expect(p.locator('#observerControls')).toBeHidden();await expect(p.locator('#gameQuestHUD')).toBeVisible();assert.equal(await p.evaluate(()=>trackedQuest),'book');assert.deepEqual(await p.evaluate(()=>[W.player.x,W.player.y]),before);assert.equal(actions,0);assert.deepEqual(errors,[]);console.log('PASS 320px observer controls clearance and preserved tracking '+JSON.stringify(metrics));await c.close();
 }
 // Actual 3.5-second public polling, not a synthetic request. Keep the
 // browser's authenticated view and fresh peer-driven clock in sync.
 {
  const contexts=[],windows=[];for(const mobile of [false,true]){
   const label=mobile?'mobile':'desktop',c=await ctxFor('idle-sync-'+label,mobile,390),page=await c.newPage(),errors=[];contexts.push(c);page.on('pageerror',e=>errors.push(e.message));await page.goto(origin+'/');await page.waitForFunction(()=>W&&worldMode==='public'&&!busy);await expect(page.locator('#gameWorldLabel')).toHaveText('共享');const base=await page.evaluate(()=>JSON.parse(JSON.stringify(W)));
   const response=await page.waitForResponse(r=>r.url().endsWith('/api/state?world=public')&&!!r.request().headers()['x-lumen-state-sections'],{timeout:15000}),raw=await response.text(),delta=JSON.parse(raw);assert.equal(response.status(),200);assert.ok(delta.stateOmitted?.includes('npcs'));const expanded={...delta,world:{...delta.world}};for(const k of delta.stateOmitted)expanded.world[k]=base[k];delete expanded.stateOmitted;const full=JSON.stringify(expanded);assert.ok(Buffer.byteLength(raw)<Buffer.byteLength(full)*.45);await page.waitForFunction(()=>!busy);assert.deepEqual(await page.evaluate(()=>JSON.parse(JSON.stringify(W.npcs))),expanded.world.npcs);windows.push({label,page,errors});console.log('PASS actual idle public poll '+label+' '+JSON.stringify({full:Buffer.byteLength(full),wire:Buffer.byteLength(raw),gzipFull:gzipSync(full).length,gzipWire:gzipSync(raw).length,omitted:delta.stateOmitted}));
  }
  const peer=await ctxFor('idle-sync-peer'),pub=async()=>{const r=await peer.request.get(origin+'/api/state?world=public');return r.json()},before=await pub();let advanced;for(let attempt=0;attempt<2;attempt++){const s=await pub(),r=await peer.request.post(origin+'/api/action',{data:{type:'ruleStep',world:'public',revision:s.revision,playerRevision:s.playerRevision,automatic:true}});assert.equal(r.status(),200);advanced=await r.json();if(advanced.world.minute>before.world.minute)break;await sleep(7100)}assert.ok(advanced.world.minute>before.world.minute);
  for(const {label,page,errors} of windows){await page.waitForFunction(minute=>W&&W.minute>=minute,advanced.world.minute,{timeout:15000});assert.deepEqual(await page.evaluate(()=>W.npcs.map(n=>[n.id,n.x,n.y])),advanced.world.npcs.map(n=>[n.id,n.x,n.y]));assert.deepEqual(errors,[]);await page.screenshot({path:'browser-shots/'+label+'-idle-sync.png'});console.log('PASS actual peer clock advanced through compact polling '+label+' minute '+advanced.world.minute);
   if(label==='mobile')for(const width of [390,320]){
    await page.setViewportSize({width,height:844});await page.waitForFunction(()=>W&&currentNearbyTravelers().length>=2&&!busy);const toggle=page.locator('#nearbyTravelerToggle');await expect(toggle).toBeVisible();await expect(toggle).toHaveAttribute('aria-expanded','false');
    const inspect=()=>page.evaluate(()=>{const dock=$('gameInteraction'),d=dock.getBoundingClientRect(),pad=$('touchControls').getBoundingClientRect(),t=$('nearbyTravelerToggle').getBoundingClientRect(),buttons=[$('nearbyChips').querySelector('button'),$('nearbyLandmarkChips').querySelector('button'),$('nearbyTravelerToggle')].filter(Boolean),hits=buttons.map(b=>{const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {id:b.id||b.textContent,top:r.top,bottom:r.bottom,height:r.height,hit:hit===b||b.contains(hit)}});return {width:innerWidth,height:d.height,scroll:dock.scrollHeight-dock.clientHeight,top:d.top,bottom:d.bottom,padTop:pad.top,toggle:{top:t.top,bottom:t.bottom},hits}});
    const fixed=await inspect();assert.ok(fixed.hits.length===3&&fixed.hits.every(h=>h.hit&&h.height>=24&&h.top>=fixed.top-1&&h.bottom<=fixed.bottom+1)&&fixed.bottom<=fixed.padTop-2,JSON.stringify(fixed));await page.screenshot({path:'browser-shots/mobile-'+width+'-crowd-all-actions.png'});
    await toggle.tap();await expect(toggle).toHaveAttribute('aria-expanded','true');const target=page.locator('#nearbyTravelerChips [data-nearby-wave]').first();await expect(target).toBeVisible();await expect(target).toBeEnabled();const expandedHit=await target.evaluate(b=>{const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return hit===b||b.contains(hit)});assert.equal(expandedHit,true);await page.screenshot({path:'browser-shots/mobile-'+width+'-crowd-all-expanded.png'});await toggle.tap();await expect(toggle).toHaveAttribute('aria-expanded','false');console.log('PASS full crowded mobile interaction without scroll '+JSON.stringify(fixed));
   }}
  await peer.close();for(const c of contexts)await c.close();
 }
 console.log('All isolated Chromium checks completed; no production identities or model configured.');
}finally{if(browser)await browser.close();if(child.exitCode===null){child.kill();await new Promise(r=>child.once('exit',r))}}
