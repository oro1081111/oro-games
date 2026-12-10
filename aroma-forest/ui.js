// Mobile-first interface. All choices come from the shared legal-action engine.
const $=id=>document.getElementById(id);
const playerColors=["#337a4b","#b48038","#397fa6","#a65b83"];
const fieldHints=["補香氣／得分","免費抽任務","抽香氣／取水","抽智慧卡","移動蒐集／交換","完成公開任務","得分／取水","組合計分"];
let game=null, speed=280, timer=null, actions=[], error="", autoScroll=false;
const saveKey="aroma-forest-v04-25";
function esc(s){return String(s).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch])}
function who(p){return p.id===0?"你":(p.id+1)+"號 "+(strategyNames[p.strategy]||"電腦")}
function token(t){return '<span class="token" style="background:'+CN[color(t)]+'" aria-label="'+C[color(t)]+["花","葉","木"][sym(t)]+'">'+S[sym(t)]+'</span>'}
function req(r){
 const index=Number(r[1]);
 if(r[0]==="c")return '<span class="token" role="img" aria-label="'+C[index]+'色香氣" style="background:'+CN[index]+'"></span>';
 return '<span class="token" style="background:#858d89">'+S[index]+'</span>';
}
function payText(plan){return plan.length?plan.map(t=>t.k==="real"?tokenName(t.id):t.k==="wis"?"智慧卡："+(C[t.c]+S[t.s]):"變色龍1水→"+C[t.c]).join("、"):"無額外支付"}
function animalCard(id,ready=false){let d=cards[id];return '<div class="card '+(ready?"ready":"")+'"><span class="points">'+d.p+'分</span><strong>'+d.name+'</strong><div class="tokens">'+d.r.map(req).join("")+'</div><p>'+effects[d.t]+'</p>'+(ready?'<span class="pill">目前可完成</span>':"")+'</div>'}
function completedAnimalCards(p){
 const groups=new Map();
 for(const id of p.done){const d=cards[id];groups.set(d.t,(groups.get(d.t)||0)+1)}
 if(!groups.size)return '<span class="emptytext">尚無已完成動物</span>';
 return '<div class="completedCards" tabindex="0" aria-label="已完成動物效果，可左右滑動">'+[...groups].map(([t,n])=>{
  const timing=t==="squirrel"||t==="elephant"?"立即效果（已觸發）":["otter","fox","bird"].includes(t)?"終局計分":"持續能力";
  return '<article class="card completedCard"><div class="completedMeta"><span>'+timing+'</span><span>'+points[t]*n+' 分</span></div><strong>'+esc(names[t])+(n>1?' ×'+n:'')+'</strong><p>'+esc(effects[t])+'</p></article>';
 }).join("")+'</div>';
}
function wisdomEffect(k){return /^c\d$/.test(k)?reqName(k)+"＋任意符號":/^s\d$/.test(k)?reqName(k)+"＋任意顏色":reqName(k)}
function wisdomIcon(k){
 if(/^c\d$/.test(k))return '<span class="wisSymbol" style="background:'+CN[+k[1]]+'"></span>';
 if(/^s\d$/.test(k))return '<span class="wisSymbol neutral">'+glyph(["花","葉","木"][+k[1]])+'</span>';
 if(k==="water")return '<span class="wisSymbol water">'+glyph("水")+'<b>2</b></span>';
 if(k==="score")return '<span class="wisSymbol score"><svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="m16 2 4.3 9 10 1.4-7.3 7.1 1.8 10L16 25l-8.8 4.5 1.8-10-7.3-7.1 10-1.4z"/></svg><b>2</b></span>';
 return '<span class="wisSymbol move"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7" cy="24" r="3"/><path d="M10 24C21 24 11 8 25 8M20 3l6 5-6 5"/></svg></span>';
}
function wisdomChoices(id,k,list=actions){
 if(/^[cs]\d$/.test(k))return list.filter(a=>a.plan?.some(t=>t.k==="wis"&&t.id===id&&(k[0]==="c"?t.c:t.s)===+k[1]));
 return list.filter(a=>a.k==="wis"&&a.id===id&&a.effect===k);
}
function wisdomCard(id,choose=null){
 const d=wis[id],label=wisdomEffect(d.a)+" 或 "+wisdomEffect(d.b),available=choose!==null||[d.a,d.b].some(k=>wisdomChoices(id,k).length);
 return '<button type="button" class="wisCard '+(available?"available":"")+'" '+(choose!==null?'data-act="'+choose+'"':'data-wis="'+id+'"')+' aria-label="'+esc((choose!==null?"選取智慧卡：":"查看智慧卡：")+label)+'"><span class="wisHalf">'+wisdomIcon(d.a)+'</span><span class="wisOr">／</span><span class="wisHalf">'+wisdomIcon(d.b)+'</span></button>';
}
function wisdomHand(p){return p.hand.length?p.hand.map(id=>wisdomCard(id)).join(""):'<span class="emptytext">尚無智慧卡</span>'}
function showWisdom(id){
 if(!game||!game.players[0].hand.includes(id))return;
 const d=wis[id],g=game,disabled=g.finished?"遊戲已結束":g.turn!==0?"尚未輪到你":g.pending?"請先處理目前必須完成的選擇":g.used?"本回合已使用過智慧卡":"";
 const sections=[d.a,d.b].map(k=>{
  const list=disabled?[]:wisdomChoices(id,k),virtual=/^[cs]\d$/.test(k);
  let options="";
  if(!list.length)options='<p class="hint">'+(disabled|| (virtual?"目前沒有可使用此香氣的合法支付方式":"目前無合法目的地"))+'</p>';
  else if(virtual){
   const groups=new Map();
   for(const a of list){const key=a.k==="animal"?a.source+":"+a.id:"garden:"+a.typ+":"+a.n+":"+a.group;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(a)}
   options=[...groups.values()].map(as=>'<details class="wisPay"><summary>'+esc(desc(as[0]))+(as[0].source==="market"?" · 公開任務":as[0].source==="task"?" · 個人任務":"")+'</summary>'+as.map(a=>btn(a,payText(a.plan),true)).join("")+'</details>').join("");
  }else if(k==="move")options='<div class="wisDestinations">'+list.map(a=>btn(a,places[a.pos],true)).join("")+'</div>';
  else options=btn(list[0],k==="water"?"取得 2 水":"取得 2 分");
  return '<section class="wisEffect"><div class="wisEffectTitle">'+wisdomIcon(k)+'<strong>'+esc(wisdomEffect(k))+'</strong></div>'+ (virtual?'<p class="hint">僅作為本次支付的香氣，不放入背包。</p>':"")+options+'</section>';
 }).join("");
 set("wisDialogBody",sections);
 $("wisDialog").showModal();
}
// Silhouettes traced from the aroma discs in the playtest component sheet.
const glyphPaths={
 花:'<path fill-rule="evenodd" d="M16 9Q10 0 7 5Q5 8 10 12Q0 10 2 16Q3 20 10 19Q4 26 9 28Q13 30 16 22Q19 31 23 28Q27 25 22 19Q31 21 30 15Q29 11 22 12Q27 5 23 4Q19 2 16 9ZM19 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z"/>',
 葉:'<path fill-rule="evenodd" d="M4 26C-1 13 12 7 29 2C25 7 28 13 24 20C20 27 12 29 7 26L4 31L2 30L5 25ZM7 24Q15 17 21 9Q18 15 16 18L22 15L15 20L8 25ZM11 21L11 15L13 19Z"/>',
 木:'<path fill-rule="evenodd" d="M3 23L19 3Q23 1 29 7L13 27L16 28L13 30L9 28L6 30L5 27L2 26ZM20 5Q20 8 26 9L27 7Q24 3 20 5ZM6 23L14 13L8 23L7 26Z"/>',
 水:'<path fill-rule="evenodd" d="M16 2C13 9 5 16 5 22a11 11 0 0 0 22 0C27 16 19 8 16 2ZM9 19Q9 26 16 28Q7 28 9 19Z"/>'
};
function glyph(label){
 return '<svg class="forestGlyph" role="img" aria-label="'+label+'" viewBox="0 0 32 32" fill="currentColor">'+glyphPaths[label]+'</svg>';
}
function glyphText(html){
 return html.replace(/〔([花葉木水])〕|🌸|🍃|🪵/gu,(mark,key)=>glyph(key||({"🌸":"花","🍃":"葉","🪵":"木"})[mark]));
}
function set(id,v){
 const box=$(id);
 box.innerHTML=v;
 // Native option labels cannot contain SVG. Keep the selection value in the
 // original control and present the same choices as illustrated buttons.
 for(const select of box.querySelectorAll("select")){
  if(!/[〔🌸🍃🪵]/u.test(select.textContent))continue;
  const picker=document.createElement("details");
  picker.className="glyphPicker";
  const summary=document.createElement("summary");
  picker.append(summary);
  const show=()=>summary.innerHTML=glyphText(esc(select.selectedOptions[0].textContent));
  show();
  for(const option of select.options){
   const button=document.createElement("button");
   button.type="button";button.innerHTML=glyphText(esc(option.textContent));
   button.onclick=()=>{select.value=option.value;show();picker.open=false;summary.focus()};
   picker.append(button);
  }
  select.hidden=true;select.after(picker);
 }
 const walker=document.createTreeWalker(box,NodeFilter.SHOW_TEXT);
 const nodes=[];
 while(walker.nextNode())if(!walker.currentNode.parentElement.closest("select,svg") && /〔[花葉木水]〕|🌸|🍃|🪵/u.test(walker.currentNode.data))nodes.push(walker.currentNode);
 for(const node of nodes){
  const range=document.createRange();range.selectNode(node);
  node.replaceWith(range.createContextualFragment(glyphText(esc(node.data))));
 }
}
function btn(a,label,secondary=false){let i=actions.indexOf(a);return '<button class="'+(secondary?"secondary":"primary")+'" data-act="'+i+'">'+esc(label)+'</button>'}
function group(title,html){return html?'<div class="actiongroup"><h3>'+title+'</h3>'+html+'</div>':""}
function paymentGroups(list){let m=new Map();for(let a of list){let key=a.k==="animal"?a.source+":"+a.id:"garden:"+a.typ+":"+a.n+":"+a.group;if(!m.has(key))m.set(key,[]);m.get(key).push(a)}let i=0;return [...m.values()].sort((a,b)=>(b[0].pts||cards[b[0].id]?.p||0)-(a[0].pts||cards[a[0].id]?.p||0)).map(as=>{let a=as[0],id="pay"+(i++)+"_"+a.k+"_"+(a.source||"");return '<div class="card actionchoice"><strong>'+esc(desc(a))+'</strong><div class="actionrow"><select aria-label="選擇支付方式" id="'+id+'">'+as.map(x=>'<option value="'+actions.indexOf(x)+'">'+esc(payText(x.plan))+'</option>').join("")+'</select><button data-select="'+id+'">確認</button></div></div>'}).join("")}
function render(){if(!game)return;if($("wisDialog")?.open)$("wisDialog").close();let g=game,p=g.players[0],isHuman=g.turn===0&&!g.finished;actions=isHuman?legal(g):[];
set("status",g.finished?"遊戲結束｜"+g.players.filter(x=>total(x)===Math.max(...g.players.map(total))).map(who).join("、")+" 獲勝":"第 "+g.round+" 輪｜"+who(player(g))+" 的回合"+(g.endAt!==null?" · 終局倒數 "+(g.endAt-g.turns)+" 回合":""));
set("scores",g.players.map(x=>'<div class="scorebox '+(x.id===g.turn&&!g.finished?"on ":"")+(x.id===0?"you":"")+'"><div class="name" style="color:'+playerColors[x.id]+'">'+esc(who(x))+'</div><strong>'+(g.finished?total(x):x.score)+'</strong><span>水 '+x.water+' · 香 '+x.bag.length+'</span></div>').join(""));
set("supplies",(g.unlimited?"公共水 無上限":"公共水 "+g.water+" / 20")+"　全場持水 "+g.players.reduce((s,p)=>s+p.water,0)+"（峰值 "+g.waterLedger.peak+"）　香氣池 "+g.pool.length+" / 60　動物牌庫 "+g.deck.length+"　智慧牌庫 "+g.wdeck.length);
const order=[0,1,2,3,4,5,6,7];
set("board",order.map(pos=>{let a=actions.find(a=>(a.k==="move"||a.k==="path")&&a.pos===pos),people=g.players.filter(x=>x.pos===pos),f=people.filter(x=>x.id!==0).length;return '<button style="grid-area:p'+pos+'" class="tile '+(a?"legal ":"")+(p.pos===pos?"here ":"")+(g.board[pos]===null?"empty":"")+'" '+(a?'data-act="'+actions.indexOf(a)+'"':'aria-disabled="true"')+'><span class="num">'+(pos+1)+(f?" · "+f+"水":"")+'</span><span class="title">'+places[pos]+'</span><small>'+fieldHints[pos]+'</small>'+(g.board[pos]===null?'<span class="emptytext">空</span>':token(g.board[pos]))+'<span class="dots">'+people.map(x=>'<span class="dot" style="background:'+playerColors[x.id]+'">'+(x.id===0?"你":x.id+1)+'</span>').join("")+'</span></button>'}).join(""));
set("lastPlay",esc((g.log.at(-1)||"森林已就緒").replace(/([紫藍綠粉橘])([花葉木])/g,(_,c,k)=>c+S["花葉木".indexOf(k)])));
set("moveHint",isHuman&&!g.moved&&!g.pending?"點選綠色場地移動；可免費跳過占用格。":isHuman&&actions.some(a=>a.k==="path")?"點選亮起的場地，移動並拿取該格香氣。":isHuman?"你的所在場地："+places[p.pos]+"；執行行動需付同格費。":"電腦正在思考，地圖會隨行動更新。");
set("tableBag",'<strong>你的背包</strong>'+p.bag.map(token).join("")+'<span>〔水〕 '+p.water+'</span>');
set("bagLabel",p.bag.length+" / "+cap(p)+" 格　〔水〕 "+p.water);
set("bag",p.bag.length?p.bag.map(token).join(""):'<span class="emptytext">沒有香氣</span>');
set("abilities",completedAnimalCards(p));
if($("completedCount"))set("completedCount",p.done.length+" 張");
set("market",g.market.length?g.market.map(id=>animalCard(id,actions.some(a=>a.k==="animal"&&a.source==="market"&&a.id===id))).join(""):'<span class="emptytext">沒有公開動物</span>');
set("taskCount",p.tasks.length+"張");
set("tasks",p.tasks.length?p.tasks.map(id=>animalCard(id,actions.some(a=>a.k==="animal"&&a.source==="task"&&a.id===id))).join(""):'<span class="emptytext">尚無個人任務</span>');
set("wisCount",p.hand.length+"張 · "+(isHuman?(g.used?"本回合已用":"本回合未用"):"已用 "+p.used.length+"張"));
set("hand",wisdomHand(p));
if($("tableWisHand")){set("tableWisHand",wisdomHand(p));set("tableWisCount",p.hand.length+" 張"+(g.used&&isHuman?" · 本回合已用":""));}
set("playersDetail",g.players.map(x=>'<div class="card"><strong>'+esc(who(x))+'</strong><p>即時 '+x.score+'分｜水 '+x.water+'｜背包 '+x.bag.length+'/'+cap(x)+'｜智慧卡 '+x.hand.length+'｜任務 '+x.tasks.length+'</p><div class="tokens">'+x.bag.map(token).join("")+'</div><h3 class="completedHeading">已完成動物（'+x.done.length+' 張）</h3>'+completedAnimalCards(x)+'</div>').join(""));
set("log",g.log.slice(-30).reverse().map(s=>'<div>'+esc(s)+'</div>').join("")||"遊戲開始");
let html="";
if(g.finished){set("phase","終局結算");html='<table><thead><tr><th>玩家</th><th>即時</th><th>水</th><th>狐</th><th>鳥</th><th>總分</th></tr></thead><tbody>'+g.players.slice().sort((a,b)=>total(b)-total(a)).map(x=>{let z=finalParts(x);return '<tr><td>'+esc(who(x))+'</td><td>'+z.base+'</td><td>'+z.water+'</td><td>'+z.fox+'</td><td>'+z.bird+'</td><td><b>'+total(x)+'</b></td></tr>'}).join("")+'</tbody></table><p>可點右上方開始新遊戲。</p>'}
else if(!isHuman){set("phase","電腦行動");html='<p class="hint" aria-live="polite">'+esc(who(player(g)))+' 正在進行回合…</p>'}
else if(g.pending){set("phase","必須處理");if(g.pending.kind==="discard")html='<p>背包超出容量，請棄置 '+(p.bag.length-cap(p))+' 個香氣。</p><div class="actiongrid">'+actions.map(a=>btn(a,"棄置 "+tokenName(a.id))).join("")+'</div>';else html='<p>選擇一張卡，其餘放回牌庫底。</p>'+actions.map(a=>g.pending.kind==="task"?'<div class="actionrow">'+animalCard(a.id)+btn(a,"選這張")+'</div>':wisdomCard(a.id,actions.indexOf(a))).join("")}
else{set("phase",!g.moved?"1 · 正常移動":!g.acted?"2 · 場地行動":"3 · 額外操作／結束");
let moves=actions.filter(a=>a.k==="move"),tasks=actions.filter(a=>a.k==="animal"&&a.source==="task"),field=actions.filter(a=>!["move","wis","end"].includes(a.k)&&!(a.k==="animal"&&a.source==="task")),wisActs=actions.filter(a=>a.k==="wis"),pay=field.filter(a=>a.plan),simple=field.filter(a=>!a.plan&&a.k!=="swap"),swap=field.filter(a=>a.k==="swap");
if(moves.length)html+=group("選擇移動目的地",'<div class="actiongrid">'+moves.map(a=>btn(a,places[a.pos])).join("")+'</div>');
if(g.moved&&!g.acted){html+=group("場地行動 · "+places[p.pos]+"（同格費 "+fee(g,p.pos)+"水）",'<div class="actiongrid">'+simple.map(a=>btn(a,desc(a))).join("")+'</div>'+paymentGroups(pay)+(swap.length?'<div class="actionrow"><select id="swap-choice" aria-label="選擇交換香氣">'+swap.map(a=>'<option value="'+actions.indexOf(a)+'">'+esc(desc(a))+'</option>').join("")+'</select><button data-select="swap-choice">更換</button></div>':""));if(!field.length)html+='<p class="hint">目前無合法場地行動，可以結束回合或先使用智慧卡。</p>'}
html+=group("額外完成個人任務",paymentGroups(tasks));

if(p.hand.length&&!g.used)html+='<p class="hint">點選上方智慧卡即可選擇效果；香氣也可在任務或花園的支付方式中使用。</p>';
let end=actions.find(a=>a.k==="end");if(end)html+='<div class="actiongroup">'+btn(end,g.acted?"結束回合":"放棄場地行動並結束")+'</div>'}
set("actions",(error?'<p role="alert" style="color:#a43b24">'+esc(error)+'</p>':"")+html);
try{localStorage.setItem(saveKey,JSON.stringify({game,speed}))}catch(e){}
}
function perform(a){if(!a||!game||game.finished)return;try{const origin=player(game).pos;act(game,a);invariant(game);error="";render();const landing=$("board").querySelectorAll(".tile")[a.pos];if(landing && origin!==a.pos)landing.classList.add("arrived");schedule()}catch(e){error="操作錯誤："+e.message;render();clearTimeout(timer)}}
function schedule(){clearTimeout(timer);if(!game||game.finished||game.turn===0)return;timer=setTimeout(()=>{let a=legal(game);if(!a.length){error="電腦沒有合法行動";render();return}perform(chooseAI(game,a))},speed)}
function startGame(){openTablePage("table",true);clearTimeout(timer);let mode=$("opponents").value;speed=Number($("speed").value);let ss=mode==="mixed"?["balanced","task","garden","water"]:mode==="expertMix"?["balanced","expert","balanced","balanced"]:["balanced",mode,mode,mode];game=create(Date.now()>>>0,ss,Math.floor(Math.random()*4));error="";$("setup").close();render();schedule()}
document.addEventListener("click",e=>{let b=e.target.closest("button");if(!b)return;if(b.dataset.wis!==undefined){showWisdom(Number(b.dataset.wis));return}if(b.id==="closeWisDialog"){$("wisDialog").close();return}if(b.dataset.act!==undefined){if(game.turn!==0)return;if($("wisDialog")?.open){$("wisDialog").close();openTablePage("table")}perform(actions[Number(b.dataset.act)]);if(b.classList.contains("tile")&&window.innerWidth<700)$("actionPanel").scrollIntoView({block:"nearest",behavior:"smooth"})}else if(b.dataset.select){if(game.turn!==0)return;let el=$(b.dataset.select);if(el)perform(actions[Number(el.value)])}});
$("newGame").addEventListener("click",()=>{$("setup").showModal()});$("cancel").addEventListener("click",()=>{$("setup").close();schedule()});$("start").addEventListener("click",startGame);
try{let old=JSON.parse(localStorage.getItem(saveKey)||"null");if(old?.game){invariant(old.game);game=old.game;speed=old.speed||280}}catch(e){}
if(!game){game=create(Date.now()>>>0,["balanced","expert","expert","expert"],0)}
render();schedule();

function openTablePage(page, jump=false){
 document.body.dataset.page=page;
 for(const button of document.querySelectorAll("[data-page]")) {
  if(button.tagName==="BUTTON")button.setAttribute("aria-pressed",String(button.dataset.page===page));
 }
 if(jump)window.scrollTo({top:0,behavior:"instant"});
}
$("tableNav").addEventListener("click",e=>{
 const button=e.target.closest("button[data-page]");
 if(button)openTablePage(button.dataset.page,true);
});
openTablePage("table");
