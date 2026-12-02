const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const ruleExample = query.get('rule-example');
const gameKey = 'oro.machu.game.v1', languageKey = 'oro.machu.language';
let lang = query.get('lang');
if (!lang && !ruleExample) { try { lang = localStorage.getItem(languageKey); } catch {} }
lang = lang === 'en' ? 'en' : 'zh-Hant';
const t = (zh,en) => lang === 'en' ? en : zh;
const colors = ['#a44339','#315d86','#50723b','#875916','#755384'];
const roleNames = {statue:['雕像','Statue'],priest:['祭司','Priest'],worker:['工人','Worker']};
const terrainEN = ['Terraces','Pasture','Rocky Ground','Water'], effectsEN = ['Summit','Domain','Regions','Artisan','Monument'];
const effectsHelp = [
 ['指定地貌的最高層數','Highest level of the matching terrain'],
 ['指定地貌的最大相連格數＋1','Largest matching terrain area + 1'],
 ['指定地貌的獨立區域數','Number of separate matching terrain areas'],
 ['自己的工人數＋1','Your Workers + 1'],
 ['自己的雕像數','Your Statues']
];
const directions = ['→','↓','←','↑'];
const nameOf = i => t('玩家 '+(i+1),'Player '+(i+1));
const modeName = bot => bot==='expert'?t('高手','Expert'):bot?t('電腦','Computer'):t('真人','Local');
const roleName = r => t(...roleNames[r]);
const terrainName = i => t(terrain[i],terrainEN[i]);
const effectName = i => t(effects[i],effectsEN[i]);
const title = v => typeof v==='number' ? terrainName(v) : effectName(v.e)+(v.t===undefined?'':' · '+terrainName(v.t));
const cellClass = v => typeof v === 'number' ? 't'+v : 'temple';
const stock = p => '<span class="stock">'+icon('pillar')+' '+p+'<span class="sr-only">'+t(' 根石柱',' Pillars')+'</span></span>';
function art(v) {
 const tag = typeof v==='object' && v.t!==undefined;
 return '<span class="art'+(tag?' tagged':'')+'">'+icon(typeof v==='number'?'t'+v:'e'+v.e)+
   (tag?'<span class="affinity t'+v.t+'">'+icon('t'+v.t)+'</span>':'')+'</span>';
}
function face(v){return '<span class="face '+cellClass(v)+'">'+art(v)+'</span>';}
function pair(tile,r=0){return '<span class="pair dir'+r+'" aria-hidden="true">'+tile.map(face).join('')+'</span>';}
function dot(i){return '<span class="pawn-dot" style="--ink-player:'+colors[i]+'"></span>';}

let g,rot=0,sel=null,role='statue',size=46,timer,saveFailed=false;
let draft=[false,true,true], infoView='players';
if(!ruleExample){
 try{
  const saved=JSON.parse(localStorage.getItem(gameKey));
  if(saved){
   const {view,...state}=saved;
   // Keep the played phases, then replan the unfinished part of an older expert turn.
   if(state.expertPlan && state.expertPlan.policy!==expertPolicy)delete state.expertPlan;
   g=state;
   if(view){rot=view.rot;sel=view.sel;role=view.role;size=view.size;}
  }
 }catch{}
}
const fresh=!g&&!ruleExample;
if(!g)g=setup([false,true,true]);
if(ruleExample){
 document.body.classList.add('rule-example');
 const example=createRuleExample(ruleExample);
 g=example.game;sel=example.k;rot=example.r;role=example.role;
}
function persist(){
 if(ruleExample)return;
 try{localStorage.setItem(gameKey,JSON.stringify({...g,view:{rot,sel,role,size}}));saveFailed=false;}
 catch{saveFailed=true;}
}
function dialogOpen(){return !!document.querySelector('dialog[open]');}
function resetPick(){sel=null;role='statue';rot=0;}
function localize(){
 document.documentElement.lang=lang;
 document.title=t('馬丘比丘的奠基者｜奧羅桌遊','The Architects of Machu Picchu | Oro Board Games');
 document.querySelectorAll('[data-en]').forEach(el=>{
  el.dataset.zh ??= el.textContent;
  el.textContent=t(el.dataset.zh,el.dataset.en);
 });
 document.querySelectorAll('[data-label-zh]').forEach(el=>{
  el.title=t(el.dataset.labelZh,el.dataset.labelEn);el.setAttribute('aria-label',el.title);
 });
 document.querySelectorAll('.language').forEach(el=>{
  el.setAttribute('role','group');el.setAttribute('aria-label',t('語言','Language'));
  el.innerHTML=['zh-Hant','en'].map((l,i)=>'<button class="lang" lang="'+l+'" data-lang="'+l+'" aria-pressed="'+(l===lang)+'">'+['繁中','English'][i]+'</button>').join('');
 });
 $('rulebook-frame').title=t('完整說明書','Rulebook');
}
function phaseHead(label,index){
 return '<div class="phase-head"><h2>'+label+'</h2><span class="progress" aria-hidden="true">'+[0,1,2].map(i=>'<i class="'+(i<=index?'done':'')+'"></i>').join('')+'</span></div>';
}
function commit(hint,button,enabled){
 return '<div class="commit"><p class="hint'+(sel?' selected-hint':'')+'">'+hint+'</p><button id="confirm" class="primary" '+(enabled?'':'disabled')+'>'+button+'</button></div>';
}
function actionHint(valid){
 if(!valid)return role==='statue'?t('點選土地旁的空地。','Choose empty ground beside the city.'):t('點選一座空聖殿。','Choose an empty Temple.');
 if(role==='statue'){const points=statueValue(g,sel);return t('目前相鄰高度共 '+points+' 分','Adjacent levels now score '+points+' pts');}
 const h=g.board[sel].h;
 return role==='worker'?t('獲得 '+(2*h)+' 根石柱','Gain '+(2*h)+' Pillars'):t('支付 '+h+' 根石柱','Pay '+h+' Pillars');
}
function scorePanel(){
 const rows=scores(g),high=Math.max(...rows.map(r=>r.total));
 const winners=rows.flatMap((r,i)=>r.total===high?[nameOf(i)]:[]);
 const heading=t(winners.join('、')+' 獲勝',winners.join(' & ')+(winners.length>1?' win':' wins'));
 const headings=[t('玩家','Seat'),t('雕像','Statue'),t('祭壇','Shrine'),t('石柱','Pillars'),t('獎勵','Bonus'),t('總分','Total')];
 return '<h2>'+heading+'</h2><div class="score-wrap"><table><thead><tr>'+headings.map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead><tbody>'+
  rows.map((r,i)=>'<tr class="'+(r.total===high?'winner':'')+'"><th scope="row">'+(i+1)+'</th>'+Object.values(r).map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function render(){
 clearTimeout(timer);
 const human=!g.players[g.seat].bot, end=g.phase==='end', valid=new Map();
 $('round').textContent=t('第 '+g.round+'／'+(10-g.players.length)+' 輪','Round '+g.round+'/'+(10-g.players.length));
 const player=g.players[g.seat];
 const thinking=player.bot==='expert'&&!g.expertPlan?t('思考中','thinking'):t('行動中','playing');
 $('status').innerHTML=(end?t('建造完成','Game over'):dot(g.seat)+' '+nameOf(g.seat)+' · '+stock(player.p)+(player.bot?' · '+thinking:''))+(saveFailed?t('（進度未儲存）',' (unsaved)'):'');
 $('roster-label').textContent=t('玩家與紀錄','Players & log');
 let panel;
 if(end)panel=scorePanel();
 if(g.phase==='take'){
  panel=phaseHead(t('選取探索板塊','Choose a tile'),0)+'<div class="market">'+g.market.map((m,i)=>{
   const label=m.tile.map(title).join(' / ')+' · '+t(m.p+' 根石柱',m.p+' Pillars');
   return '<button class="card" data-take="'+i+'" aria-label="'+label+'" title="'+label+'" '+(human?'':'disabled')+'>'+pair(m.tile)+'<span class="stock">'+icon('pillar')+' +'+m.p+'</span></button>';
  }).join('')+'</div>';
 }
 if(g.phase==='build'){
  for(const m of moves(g,rot))valid.set(m.k,m);
  const m=valid.get(sel), tile=g.hand.tile, temple=tile.find(v=>typeof v==='object');
  const hint=m?t('第 '+m.h+' 層 · 花 '+m.cost+' 根石柱','Level '+m.h+' · Pay '+m.cost+' Pillars'):t('點選虛線格或綠點，預覽落點。','Tap a dashed space or green dot to preview.');
  panel=phaseHead(t('放置板塊','Place your tile'),1)+'<div class="build-row"><div class="hand">'+pair(tile,rot)+'</div><div class="hand-copy"><strong>'+tile.map(title).join(' / ')+'</strong>'+
   (temple?'<p class="effect-note">'+t(...effectsHelp[temple.e])+t('，再乘祭壇層數。',' × Shrine level.')+'</p>':'')+
   '<button id="rotate" '+(human?'':'disabled')+'>'+icon('rotate')+t('旋轉','Rotate')+' '+directions[rot]+'</button></div></div>'+commit(hint,t('確認建造','Confirm build'),m&&human);
 }
 if(g.phase==='act'){
  const all=actions(g);for(const a of all)if(a.role===role)valid.set(a.k,a);
  panel=phaseHead(t('放置米寶','Place a meeple'),2)+'<div class="role-picks">'+Object.keys(roleNames).map(r=>'<button data-role="'+r+'" aria-pressed="'+(r===role)+'" '+(human&&all.some(a=>a.role===r)?'':'disabled')+'>'+icon(r)+roleName(r)+'</button>').join('')+'</div>'+
   commit(actionHint(valid.has(sel)),t('確認放置'+roleName(role),'Place '+roleName(role)),human&&valid.has(sel));
 }
 // A city ringed by Statues can run out of legal placements under the existing rules.
 const blocked = (g.phase==='act' && !actions(g).length) ||
  (g.phase==='build' && !valid.size && !dirs.some((_,r)=>r!==rot && moves(g,r).length));
 if(blocked){
  panel='<h2>'+t('沒有合法落點','No legal placement')+'</h2><p class="hint">'+
   t('目前盤面無法完成這一步。可查看棋盤與紀錄，或建立新對局。','This position has no legal move for this step. Inspect the board and log, or start a new game.')+'</p>'+
   '<button data-restart>'+t('建立新對局','New game')+'</button>';
 }
 $('controls').innerHTML=panel;
 renderBoard(valid,human);
 if(!ruleExample&&!human&&!end&&!blocked&&!dialogOpen())timer=setTimeout(computerTurn,550);
}
function setupChoices(){
 $('count').innerHTML=[3,4,5].map(n=>'<button data-count="'+n+'" aria-pressed="'+(draft.length===n)+'">'+t(n+' 人',String(n))+'</button>').join('');
 $('seats').innerHTML=draft.map((mode,i)=>'<div class="seat"><span class="seat-name">'+dot(i)+nameOf(i)+'</span><div class="seat-options" role="group" aria-label="'+nameOf(i)+'">'+[false,true,'expert'].map((bot,index)=>'<button data-seat="'+i+'" data-mode="'+index+'" aria-pressed="'+(mode===bot)+'">'+modeName(bot)+'</button>').join('')+'</div></div>').join('');
}
function infoContent(){
 const legend=infoView==='legend';
 $('info-title').textContent=legend?t('棋盤圖例','Map key'):t('玩家與對局紀錄','Players & turn log');
 if(legend){
  const row=(image,label,desc='')=>'<div class="legend-row">'+image+'<div><strong>'+label+'</strong>'+(desc?'<p>'+desc+'</p>':'')+'</div></div>';
  $('info-content').innerHTML='<h3 class="legend-section">'+t('地貌','Terrain')+'</h3>'+terrain.map((_,i)=>row(face(i),terrainName(i))).join('')+
   '<h3 class="legend-section">'+t('聖殿與祭壇','Temples & Shrines')+'</h3><p class="quiet">'+t('角落的小圖示代表指定地貌。祭壇分數為效果乘上所在層數。','The small badge marks the matching terrain. Multiply each effect by the Shrine level.')+'</p>'+
   effects.map((_,e)=>row(face(e<3?{e,t:1}:{e}),effectName(e),t(...effectsHelp[e]))).join('')+
   '<h3 class="legend-section">'+t('米寶','Meeples')+'</h3>'+Object.keys(roleNames).map((r,i)=>row(icon(r),roleName(r),[t('依四鄰高度計分','Scores the levels of its four neighbors'),t('支付層數的石柱，建立祭壇','Pay its level in Pillars to create a Shrine'),t('獲得層數兩倍的石柱','Gain twice its level in Pillars')][i])).join('');
 }else{
  const log=g.history.slice().reverse().map(h=>'<li>'+t(nameOf(h.seat)+' 在 '+h.build.k+' 建至第 '+h.build.h+' 層，於 '+h.k+' 放置'+roleName(h.role)+'。',nameOf(h.seat)+' built level '+h.build.h+' at '+h.build.k+' and placed a '+roleName(h.role)+' at '+h.k+'.')+'</li>').join('');
  $('info-content').innerHTML=g.players.map((p,i)=>'<div class="legend-row">'+dot(i)+'<strong>'+nameOf(i)+'</strong><span class="roster-mode">'+modeName(p.bot)+'</span><span class="roster-stock">'+icon('pillar')+' '+p.p+'</span></div>').join('')+
   '<details open><summary>'+t('對局紀錄','Turn log')+'</summary>'+(log?'<ol class="log-list" reversed>'+log+'</ol>':'<p class="quiet">'+t('第一個回合結束後會顯示紀錄。','Completed turns appear here.')+'</p>')+'</details>';
 }
}
function rulebookURL(){return (lang==='en'?'rules-en.html':'rules.html')+'?embedded=1';}
function syncLanguage(){
 localize();setupChoices();render();
 if($('info').open)infoContent();
 if($('rulebook').open)$('rulebook-frame').setAttribute('src',rulebookURL());
}
function show(dialog){
 clearTimeout(timer);stopSearch();dialog.showModal();
}
function center(){const vp=$('vp');vp.scrollLeft=(vp.scrollWidth-vp.clientWidth)/2;vp.scrollTop=(vp.scrollHeight-vp.clientHeight)/2;}
function showPreview(){
 if(!sel||g.phase!=='build')return;
 const view=$('vp'),box=view.getBoundingClientRect();
 const parts=[...$('grid').querySelectorAll('.ghost')].map(el=>el.getBoundingClientRect());
 if(parts.length!==2)return;
 const left=Math.min(...parts.map(r=>r.left))-3,right=Math.max(...parts.map(r=>r.right))+3;
 const top=Math.min(...parts.map(r=>r.top))-3,bottom=Math.max(...parts.map(r=>r.bottom))+3;
 view.scrollBy(left<box.left?left-box.left:right>box.right?right-box.right:0,top<box.top?top-box.top:bottom>box.bottom?bottom-box.bottom:0);
}
function click(event){
 const btn=event.target.closest('button');if(!btn)return;
 const data=btn.dataset;
 if(data.lang){
  if(lang===data.lang)return;
  lang=data.lang;
  if(!ruleExample){try{localStorage.setItem(languageKey,lang);}catch{}}
  if(query.has('lang')){const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);}
  const group=btn.parentElement;syncLanguage();group.querySelector('[aria-pressed="true"]').focus({preventScroll:true});return;
 }
 if(['minus','plus','center'].includes(btn.id)){
  if(btn.id!=='center'){size=Math.min(76,Math.max(30,size+(btn.id==='plus'?6:-6)));persist();render();}
  center();showPreview();return;
 }
 if(ruleExample)return;
 if(data.rulebook!==undefined){
  if($('rulebook-frame').getAttribute('src')!==rulebookURL())$('rulebook-frame').src=rulebookURL();
  show($('rulebook'));return;
 }
 if(data.close!==undefined||btn.id==='cancel'){btn.closest('dialog').close();return;}
 if(btn.id==='new'||data.restart!==undefined){draft=g.players.map(p=>p.bot);setupChoices();show($('setup'));return;}
 if(data.count||data.mode!==undefined){
  if(data.count)draft=Array.from({length:+data.count},(_,i)=>draft[i]??true);
  else draft[+data.seat]=[false,true,'expert'][+data.mode];
  setupChoices();const selector=data.count?'[data-count="'+data.count+'"]':'[data-seat="'+data.seat+'"][data-mode="'+data.mode+'"]';
  $('setup').querySelector(selector).focus({preventScroll:true});return;
 }
 if(btn.id==='start'){g=setup(draft);resetPick();persist();$('setup').close();render();center();return;}
 if(btn.id==='show-players'||btn.id==='show-legend'){infoView=btn.id==='show-legend'?'legend':'players';infoContent();show($('info'));return;}
 if(g.phase==='end'||g.players[g.seat].bot)return;
 if(data.take!==undefined){if(!take(g,+data.take))return;}
 else if(btn.id==='rotate'){rot=(rot+1)%4;if(sel&&!placement(g,sel,rot))sel=null;}
 else if(data.role){role=data.role;sel=null;}
 else if(data.k!==undefined&&btn.classList.contains('legal'))sel=data.k;
 else if(btn.id==='confirm'){const ok=g.phase==='build'?build(g,sel,rot):g.phase==='act'&&act(g,sel,role);if(!ok)return;resetPick();}
 else return;
 persist();render();showPreview();
 if(event.detail===0){
  const next=data.k!==undefined?'[data-k="'+data.k+'"]':data.role?'[data-role="'+role+'"]':btn.id==='rotate'?'#rotate':'#controls button:enabled';
  document.querySelector(next)?.focus({preventScroll:true});
 }
}
document.addEventListener('click',click);
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('close',()=>{if(!dialogOpen())render();});
window.addEventListener('message',event=>{
 if(event.origin===location.origin&&event.source===$('rulebook-frame').contentWindow&&event.data?.type==='close-rulebook'&&$('rulebook').open)$('rulebook').close();
});
syncLanguage();center();
if(fresh)show($('setup'));
