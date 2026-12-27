const E=(function(){
const I=['星野','月見','花咲','海音'], G=['壓克力立牌','收藏小卡','應援手燈','紀念徽章','推角娃娃','生寫真','集卡冊','痛包','立可拍'], F=['購買：1貼紙或1幸福','無額外效果','額外人氣+1','同偶像購物折1元','每週結算+1幸福','生寫真1/2/3/4張以上共2/5/9/14分','每張小卡2分','每張其他周邊1分','終局任意偶像'], J=[["甜點店",[4,4,4],[2,2]],["書店",[6,5,4],[0,0]],["快閃店家",[6,4,4,3],[2,0]],["外送",[6,4],[3,2]],["活動策畫",[6,3,3],[1,1]],["咖啡廳",[4,4,3,3],[1,2]],["餐廳",[4,4],[3,1]],["倉庫包裝",[5,4,3],[3,3]],["展場工讀",[6,5,3,3],[3,0]],["手搖店",[5,3],[1,0]]], V=[["演唱會",4,2,"指定偶像人氣+3、幸福+2；持有對應手燈額外+2貼紙"],["主題咖啡廳",3,1,"貼紙+2幸福+1／人氣+1幸福+2／貼紙+1幸福+3"],["一番賞",2,3,"隨機取得1張周邊"],["生日祭",2,2,"人氣+2貼紙+1幸福+2／人氣+2貼紙+2幸福+1"],["聖地巡禮",2,3,"任選人氣+1、貼紙+4、幸福+1"],["二創企劃",3,1,"人氣+3／人氣+2幸福+1／人氣+1貼紙+2"],["應援上映",3,1,"人氣+2／人氣+1幸福+1／幸福+2；每位不同參加玩家提供1貼紙"],["同人展覽",3,0,"第一格免費得3元、2幸福；第二格付1元得3貼紙；第三格付2元得4貼紙"],["粉絲見面會",2,2,"第一格人氣+4、幸福+2；第二格人氣+2、貼紙+2"],["推活交流會",3,1,"任選人氣+1；每種不同偶像收藏+1貼紙"],["握手會",4,1,"指定偶像人氣+2；每張對應周邊+1貼紙"],["應援廣告",3,1,"人氣+2；若最低人氣，額外2貼紙1幸福"]];
const S=[[{o:0,f:3,h:2},{o:1,f:3,h:2},{o:2,f:3,h:2},{o:3,f:3,h:2}],[{m:2,h:1},{f:1,h:2},{m:1,h:3}],[{},{}],[{f:2,h:2,m:1},{f:2,h:1,m:2}],[{f:1,m:4,h:1},{f:1,m:4,h:1}],[{f:3},{f:2,h:1},{f:1,m:2}],[{f:2},{f:1,h:1},{h:2}],[{cash:3,h:2},{cash:-1,m:3},{cash:-2,m:4}],[{f:4,h:2},{f:2,m:2}],[{f:1},{f:1},{f:1}],[{o:0,f:2},{o:1,f:2},{o:2,f:2},{o:3,f:2}],[{f:2},{f:2},{f:2}]];
function fee(e,k){return e.cost+Math.max(0,-(S[e.k][k].cash||0))}
function slotText(e,k){let x=S[e.k][k];return [x.f?(x.o===undefined?'任選':I[x.o])+'人氣+'+x.f:'',x.m?'貼紙+'+x.m:'',x.h?'幸福+'+x.h:'',x.cash?'金錢'+(x.cash>0?'+':'')+x.cash:''].filter(Boolean).join('、')||'參加'}
function threshold(s,h){return (h>=(s.cfg.first||4)?(s.cfg.h4||0):0)+(h>=(s.cfg.second||7)?(s.cfg.h7||0):0)}
function bias(s,p){return s.cfg.star?p.cards.filter(c=>c.o===p.idol||(c.t===8&&s.f[p.idol]===Math.max(...s.f))).length:0}
const rank=(f,pts=[8,6,4,2])=>f.map(v=>{let a=f.filter(x=>x>v).length,t=f.filter(x=>x===v).length;return pts.slice(a,a+t).reduce((x,y)=>x+y,0)/t}), label=c=>c.t===4?I[c.o]+'娃娃':(c.o<0?'特殊':I[c.o])+'・'+G[c.t];
function values(s,p){let r=rank(s.f,s.cfg.points),a=p.cards,books=a.filter(c=>c.t===5),bonus=[0,2,5,9,14][Math.min(4,books.length)];return a.map(c=>c.o>=0?r[c.o]+(c===books[0]?bonus:0):c.t===6?2*a.filter(x=>x.t===1).length:c.t===7?a.length-1:Math.max(...r))}
const score=s=>s.p.map(p=>p.mem+bias(s,p)+values(s,p).reduce((a,b)=>a+b,0)+(s.done?rank(s.p.map(q=>q.happy),s.n===3?[8,5,2]:[8,6,4,2])[s.p.indexOf(p)]:0));
function create(n,seed,cfg={}){
 if(n!==4)throw Error('四人樣品版');
 const setup={first:4,second:6,h4:1,h7:2,refund:true,star:true,secret:true,social:false};let r=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}, sh=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},deck=[];for(let k=0;k<2;k++)for(let o=0;o<4;o++)for(let t=0;t<6;t++)deck.push({id:deck.length,o,t});let s={n,r,sh,deck:sh([...deck,...Array.from({length:6},(_,j)=>({id:48+j,o:-1,t:6+j%3}))]),special:[],discard:[],jobs:sh(J.slice()),events:sh(V.map((v,k)=>({k,name:v[0],slots:v[1],cost:v[2],desc:v[3]}))),cfg:{points:[8,6,4,2],empty:1,typeBase:[3,2,3,3,4,4,3,4,5],step:4,cap:3,...setup,...cfg,rounds:7,workers:3},p:Array.from({length:n},()=>({cash:4,mem:0,happy:0,coupon:0,cards:[],placed:[]})),f:[0,0,0,0],round:0,finalRound:null,start:Math.floor(r()*n),phase:'place',log:[],m:{job:0,shop:0,event:0,rest:0,sns:0,queue:0,empty:0,monopoly:0,buy:0,lottery:0,unpaid:0,group:0,news:0,options:0,decisions:0,firstBuy:0,first:0},done:false};s.order=Array.from({length:n},(_,j)=>(s.start+j)%n);for(let j=0;j<n;j++)s.p[s.order[j]].cash=(s.cfg.seats||[2,3,4,5,6])[j];const idols=sh([0,1,2,3]);s.p.forEach((p,i)=>p.idol=idols[i]);
 const stock=sh([...Array(54).fill(0),1,-1]);
 s.stock=[];s.usedStock=[];let goodsBefore=0;
 for(const code of stock)if(code)s.stock.push({code,before:goodsBefore});else goodsBefore++;
 begin(s);return s}
function log(s,x){s.log.push('週'+(s.round+1)+'：'+x)}
function emit(s,e){if(s.onEvent)s.onEvent(e)}
// The two event positions use the number of ordinary goods before the event.
// Drawing a lottery prize skips an event and leaves it for the next restock.
function restock(s){
 let quota=6;
 s.market=[];s.arrivals=[];
 while(quota-->0){
  const event=s.stock[0];
  if(event && event.before<=54-s.deck.length){
   const code=s.stock.shift().code;s.usedStock.push(code);s.arrivals.push(code);
   if(code===1)quota+=2;
  }else if(s.deck.length)s.market.push(s.deck.pop());
 }
}
function happiness(s,p,n){
 const before=p.happy;
 p.happy=Math.min(10,p.happy+n);
 const bonus=threshold(s,p.happy)-threshold(s,before);
 if(bonus>0){p.mem+=bonus;p.pointsH=(p.pointsH||0)+bonus}
}
function begin(s){if(s.finalRound!==null&&s.round>s.finalRound){s.done=true;s.phase='end';return}if(s.round&&s.round%6===0)s.events=s.sh(s.events);if(s.round&&s.round%J.length===0)s.jobs=s.sh(s.jobs);let j=s.jobs[s.round%J.length];s.job={name:j[0],pay:j[1],occ:j[1].map(()=>-1),boost:j[2]};s.ev=[s.events[(s.round%6)*2],s.events[(s.round%6)*2+1]].map(e=>({...e,cost:e.cost,occ:Array(e.slots).fill(-1)}));restock(s);s.jobBoost=I.map((_,o)=>j[2].filter(x=>x===o).length);s.f=s.f.map((v,o)=>v+s.jobBoost[o]);s.price=s.f.map(x=>Math.min(s.cfg.cap,Math.floor(x/s.cfg.step)));s.news=[];s.queue=[];s.rest=[];s.sns=[];s.p.forEach(p=>p.placed=[]);s.prevOrder=s.order.slice();s.nextStart=-1;s.turn=s.start;s.placed=0;s.tasks=[];s.task=null;s.phase='place'}
function cost(s,c,i=-1){let p=s.p[i];return Math.max(1,s.cfg.typeBase[c.t]+(c.o<0?0:s.price[c.o])-(c.o>=0&&p?p.cards.filter(x=>x.o===c.o&&x.t===3).length:0))}function pay(s,c,i){return Math.max(1,cost(s,c,i)-s.p[i].coupon)}
function options(s){let a=[];if(s.phase==='place'){let i=s.turn;s.job.occ.forEach((v,j)=>{if(v<0)a.push({k:'job',j,text:s.job.name+' +'+s.job.pay[j]+'元'})});if(s.market.length&&!s.queue.includes(i))a.push({k:'shop',text:'周邊排隊 #'+(s.queue.length+1)});s.ev.forEach((e,j)=>e.occ.forEach((v,k)=>{if(v<0)a.push({k:'event',j,k2:k,text:e.name+'｜'+slotText(e,k)+'｜'+fee(e,k)+'元'})}));return [...a,{k:'rest',text:'休息 +2元'},{k:'sns',text:'社群媒體：人氣+1、幸福+1'}]}let t=s.task;if(!t)return [];let p=s.p[t.i];if(t.k==='standee')return [{k:'standee',reward:'sticker',text:'獲得1貼紙'},{k:'standee',reward:'happy',text:'獲得1幸福'}];if(t.k==='shop')return [{k:'pass',text:'結束購買'},...s.market.filter(c=>p.cash>=pay(s,c,t.i)).map(c=>({k:'buy',id:c.id,text:label(c)+' '+pay(s,c,t.i)+'元｜'+F[c.t]}))];if(t.k==='pick')return [...t.cards.filter(c=>!t.paid||p.cash>=Math.max(1,s.cfg.typeBase[c.t]-2)).map(c=>({k:'pick',id:c.id,text:label(c)+(t.paid?' '+Math.max(1,s.cfg.typeBase[c.t]-2)+'元':' 免費')})),...(t.paid?[{k:'pass',text:'不購買'}]:[])];if(t.k==='event'){let e=s.ev[t.j],x=S[e.k][t.k2];return [...(x.f&&x.o===undefined?I.map((v,o)=>({k:'target',o,text:'應援 '+v})):[{k:'eventGo',o:x.o,text:'參加 '+e.name}]),{k:'pass',text:'放棄（獲得 1 元）'}]}let targets=I.map((x,o)=>({k:'target',o,text:'應援 '+x}));return t.k==='event'?[...targets,{k:'pass',text:'放棄（獲得 1 元）'}]:targets}
function resolve(s){s.phase='resolve';for(let k=0;k<s.cfg.workers;k++)for(let off=0;off<s.n;off++){let i=s.order[off],a=s.p[i].placed[k];if(a?.k==='job'){let j=a.j;s.p[i].cash+=s.job.pay[j];log(s,'P'+(i+1)+' 打工 +'+s.job.pay[j]);emit(s,{kind:'income',i,j,zone:'job',title:s.job.name+'・打工收入',detail:'獲得 '+s.job.pay[j]+' 元'})}}s.rest.forEach((i,j)=>{let gain=2;s.p[i].cash+=gain;emit(s,{kind:'income',i,j,zone:'rest',title:'休息結算',detail:'獲得 '+gain+' 元'})});s.m.queue+=s.queue.length;s.queue.forEach((i,j)=>s.tasks.push({k:'shop',i,j,bought:0}));s.ev.forEach((e,j)=>{e.choices=[];e.occ.forEach((i,k2)=>{if(i>=0)s.tasks.push({k:'event',i,j,k2})});if(e.k===6)s.tasks.push({k:'group',j,i:0})});s.sns.forEach(i=>s.tasks.push({k:'sns',i}));next(s)}
function finishShop(s,t){if(!t.bought){s.m.empty++;s.p[t.i].cash+=s.cfg.empty;}if(t.bought>=3)s.m.monopoly++;if(t.j===0){s.m.first++;s.m.firstBuy+=t.bought}}
function next(s){s.task=null;while(s.tasks.length){let t=s.tasks.shift(),p=s.p[t.i];if(t.k==='group'){let e=s.ev[t.j],n=new Set(e.choices.map(q=>q.i)).size;for(let q of e.choices){s.p[q.i].mem+=n;emit(s,{kind:'support',i:q.i,j:t.j,zone:'event',title:e.name+'・共同參與',detail:'貼紙 +'+n})}continue}if(t.k==='shop'&&!s.market.some(c=>p.cash>=pay(s,c,t.i))){finishShop(s,t);emit(s,{kind:'skip',i:t.i,zone:'shop',title:'購物結束',detail:(s.market.length?'沒有可負擔的商品':'商品已售完')+(t.bought?'':'・未購買補償 1 元')});continue}if(t.k==='event'){let e=s.ev[t.j];if(p.cash<fee(e,t.k2)||(e.k===2&&!s.deck.length)){p.cash++;s.m.unpaid++;log(s,'P'+(t.i+1)+' 無法參加 '+e.name+'，休息+1');emit(s,{kind:'skip',i:t.i,j:t.j,zone:'event',title:'無法參加 '+e.name,detail:'改為休息，獲得 1 元'});continue}}s.task=t;return}s.discard.push(...s.market);s.market=[];s.p.forEach((p,i)=>{let h=p.cards.filter(c=>c.t===4).length;if(h){happiness(s,p,h);emit(s,{kind:'support',i,zone:'idols',title:'推角娃娃・幸福結算',detail:'幸福 +'+h})}});s.lastHappy=s.p.map(p=>p.happy);
 
if(s.finalRound===null&&(Math.max(...s.f)>=12||s.round>=s.cfg.rounds-2)){s.finalRound=s.round+1;log(s,'達到終局條件，下一週為最終週')}if(s.finalRound!==s.round){s.order.sort((a,b)=>s.p[b].happy-s.p[a].happy||s.prevOrder.indexOf(b)-s.prevOrder.indexOf(a));s.start=s.order[0];emit(s,{kind:'order',zone:'idols',title:'下週行動順序',detail:s.order.map(i=>'P'+(i+1)).join(' → ')});s.p.forEach(p=>p.happy=0)}s.round++;begin(s)}
function drawNormal(s,n){let a=[];for(let j=s.deck.length-1;j>=0&&a.length<n;j--)if(s.deck[j].o>=0)a.push(s.deck.splice(j,1)[0]);return a}function get(s,i,c,buy){let p=s.p[i];p.cards.push(c);if(buy){s.m.buy++;if(c.t===2)s.f[c.o]++;}else s.m.lottery++;log(s,'P'+(i+1)+' 取得 '+label(c))}
function act(s,a){if(s.phase==='place'){let i=s.turn;if(a.k==='job')s.job.occ[a.j]=i;if(a.k==='shop')s.queue.push(i);if(a.k==='event')s.ev[a.j].occ[a.k2]=i;if(a.k==='rest'){s.rest.push(i);}if(a.k==='sns')s.sns.push(i);s.p[i].placed.push(a);s.m[a.k]++;s.placed++;emit(s,{kind:'place',i,j:a.j,k2:a.k2,zone:a.k,title:'放置工人',detail:a.text});if(s.placed===s.n*s.cfg.workers)resolve(s);else s.turn=s.order[(s.order.indexOf(i)+1)%s.n];return}let t=s.task,p=s.p[t.i];if(t.k==='standee'){if(a.reward==='happy')happiness(s,p,1);else p.mem++;emit(s,{kind:'support',i:t.i,zone:'shop',title:'壓克力立牌・選擇獎勵',detail:a.text});s.task=t.shop;if(!s.market.some(c=>p.cash>=pay(s,c,t.i))){finishShop(s,t.shop);next(s)}return}if(t.k==='shop'){if(a.k==='pass'){finishShop(s,t);emit(s,{kind:'pass',i:t.i,zone:'shop',title:'結束購買',detail:'本次共購買 '+t.bought+' 張周邊'+(!t.bought?'・補償 1 元':'')});next(s);return}let c=s.market.splice(s.market.findIndex(c=>c.id===a.id),1)[0];p.cash-=pay(s,c,t.i);p.coupon=0;get(s,t.i,c,true);t.bought++;emit(s,{kind:'buy',i:t.i,o:c.o,card:c,zone:'shop',title:'購入 '+label(c),detail:F[c.t]+(c.t===2?'・人氣 +1':'')});if(c.t===0){s.task={k:'standee',i:t.i,shop:t};return}if(!s.market.some(c=>p.cash>=pay(s,c,t.i))){finishShop(s,t);next(s)}return}if(t.k==='sns'){if(s.cfg.social)p.mem++;else s.f[a.o]+=1;happiness(s,p,1);emit(s,{kind:'support',i:t.i,o:a.o,zone:'sns',title:'社群媒體 '+I[a.o],detail:'人氣 +1、幸福 +1'});next(s);return}if(t.k==='pick'){let c=t.cards.find(x=>x.id===a.id);if(c){if(t.paid)p.cash-=Math.max(1,s.cfg.typeBase[c.t]-2);get(s,t.i,c,t.paid);emit(s,{kind:'buy',i:t.i,card:c,zone:'event',title:'取得 '+label(c),detail:F[c.t]})}s.deck.unshift(...t.cards.filter(x=>x!==c));next(s);return}let e=s.ev[t.j];if(a.k==='pass'){if(s.cfg.refund)p.cash++;emit(s,{kind:'pass',i:t.i,j:t.j,zone:'event',title:'放棄 '+e.name,detail:'改領 1 元'});next(s);return}let x=reward(s,t.i,e,t.k2,a.o);p.cash-=fee(e,t.k2);p.cash+=Math.max(0,x.cash);if(e.k===2){let card=s.deck.pop();get(s,t.i,card,false);emit(s,{kind:'buy',i:t.i,j:t.j,card,zone:'event',title:'一番賞・取得 '+label(card),detail:'隨機取得周邊'});}if(x.f)s.f[a.o]+=x.f;p.mem+=x.m;happiness(s,p,x.h);if(e.k===6)e.choices.push({i:t.i});emit(s,{kind:'support',i:t.i,j:t.j,o:a.o,zone:'event',title:e.name,detail:[x.f?'人氣 +'+x.f:'',x.m?'貼紙 +'+x.m:'',x.h?'幸福 +'+x.h:'',x.cash>0?'金錢 +'+x.cash:''].filter(Boolean).join('、')||'完成活動'});next(s)}
function reward(s,i,e,k,o){let x=S[e.k][k],p=s.p[i],f=x.f||0,m=x.m||0,h=x.h||0,cash=x.cash||0;if(e.k===0&&p.cards.some(c=>c.o===o&&c.t===2))m+=2;if(e.k===9)m+=new Set(p.cards.filter(c=>c.o>=0).map(c=>c.o)).size;if(e.k===10)m+=p.cards.filter(c=>c.o===o).length;if(e.k===11&&s.f[o]===Math.min(...s.f)){m+=2;h++}return {f,m,h,cash}}
const cnt=(p,o)=>p.cards.filter(c=>c.o===o).length;
function tv(s,i,o,f=1){let r=rank(s.f,s.cfg.points),ff=s.f.slice();ff[o]+=f;let rr=rank(ff,s.cfg.points),v=0;for(let j=0;j<4;j++){v+=(rr[j]-r[j])*(cnt(s.p[i],j)-.6*s.p.reduce((a,p,k)=>a+(k===i?0:cnt(p,j)),0)/(s.n-1))}return v+.15*cnt(s.p[i],o)*f}
function gv(s,i,c,style){let p=s.p[i],mean=s.cfg.points.reduce((a,b)=>a+b,0)/4,r=c.o<0?mean:rank(s.f,s.cfg.points)[c.o],left=s.finalRound===s.round?0:1+Math.max(0,(12-Math.max(...s.f))/4),base=values(s,p).reduce((a,b)=>a+b,0),after=values(s,{...p,cards:[...p.cards,c]}).reduce((a,b)=>a+b,0),v=after-base+(c.o>=0?(mean-r)*.45:0)+(c.t===0?Math.max(1,hv(s,i,1)):c.t===2?tv(s,i,c.o,1)*.5+.4:c.t===3?left*.65:c.t===4?left*.55:c.t===5?left*.5:c.t>=6&&c.t!==8?left*.8:0)+(c.o>=0?.35*cnt(p,c.o):0);if(style==='leader')v+=(r-mean)*.9;if(style==='speculator')v+=(5-cost(s,c))*1.4+(s.cfg.points[0]-r)*.4;if(style==='collector')v+=.5;if(style==='supporter')v+=.5*cnt(s.p[i],c.o);if(style==='activity')v-=.6;return v+(c.t===4?hv(s,i,1):0)}
function hv(s,i,h){if(!h)return 0;let a=s.p.map((p,j)=>p.happy+p.cards.filter(c=>c.t===4).length+(s.phase==='place'?p.placed.reduce((v,b)=>v+(b.k==='event'?(S[s.ev[b.j].k][b.k2].h||0):0),0):0)),b=a.slice();b[i]+=h;let pts=s.n===3?[8,5,2]:[8,6,4,2],d=rank(b,pts)[i]-rank(a,pts)[i],end=s.finalRound===s.round;return (end?.45:.55)*h+(end?.8:.4)*d}
function fameValue(s,i,o,f){if(!f)return 0;let v=tv(s,i,o,f),ff=s.f.slice();ff[o]+=f;if(s.finalRound===null&&Math.max(...s.f)<12&&Math.max(...ff)>=12){let sc=score(s),r=rank(ff,s.cfg.points),old=rank(s.f,s.cfg.points);let projected=sc.map((v,j)=>v+r.reduce((a,x,k)=>a+(x-old[k])*cnt(s.p[j],k),0));v+=Math.max(-4,Math.min(4,(projected[i]-Math.max(...projected.filter((_,j)=>j!==i)))*.12))}return v}
function eventValue(s,i,e,k,o,style){let x=reward(s,i,e,k,o),v=x.m+hv(s,i,x.h)+fameValue(s,i,o,x.f)*.8+Math.max(0,x.cash)*1.15;if(e.k===2)v=s.deck.length?s.deck.reduce((a,c)=>a+gv(s,i,c,style),0)/s.deck.length:0;if(e.k===6)v+=new Set([...e.occ.filter(j=>j>=0),i]).size;return v}
function legacyAI(s,style='adaptive'){let a=options(s);if(style==='random')return a[Math.floor(s.r()*a.length)];let i=s.phase==='place'?s.turn:s.task.i,p=s.p[i],prev=p.placed,inc=prev.reduce((v,b)=>v+(b.k==='job'?s.job.pay[b.j]:b.k==='rest'?2:0),0),reserve=prev.reduce((v,b)=>v+(b.k==='event'?fee(s.ev[b.j],b.k2):0),0),cash=p.cash+inc-reserve,left=s.cfg.workers-prev.length,shop=prev.some(x=>x.k==='shop'),mv=Math.max(.25,Math.min(1.65,.9+( (shop?8:4)-cash)*.13));if(style==='collector')mv+=.15;if(style==='activity')mv-=.12;
return a.map(o=>{let v=0;if(s.phase==='place'){if(o.k==='job')v=s.job.pay[o.j]*mv;if(o.k==='rest')v=2*mv;if(o.k==='sns')v=hv(s,i,1)+Math.max(...I.map((_,j)=>fameValue(s,i,j,1)))*.8;if(o.k==='event'){let e=s.ev[o.j],x=S[e.k][o.k2],targets=x.o===undefined?[0,1,2,3]:[x.o],cost=fee(e,o.k2);v=Math.max(...targets.map(j=>eventValue(s,i,e,o.k2,j,style)))-cost*mv-(cash<cost&&left===1?12:0)+(style==='activity'?.6:0)}if(o.k==='shop'){let cards=s.market.slice().sort((a,b)=>gv(s,i,b,style)/pay(s,b,i)-gv(s,i,a,style)/pay(s,a,i)),budget=Math.max(0,cash+(left>1?3:0)),value=0;for(let c of cards.slice(s.queue.length)){let cost=pay(s,c,i),gain=gv(s,i,c,style)-cost*mv*.7;if(cost<=budget&&gain>0){budget-=cost;value+=gain}}v=value*.8+(style==='collector'?.7:0)-(cash<1&&left===1?8:0)}}else if(s.task.k==='standee')v=o.reward==='happy'?hv(s,i,1):1;else if(s.task.k==='shop'){if(o.k==='pass')v=0;else{let c=s.market.find(c=>c.id===o.id),net=pay(s,c,i);v=gv(s,i,c,style)-net*(s.finalRound===s.round?.4:1.05)-(p.cash-net<reserve?8:0)}}else if(s.task.k==='event'){v=o.k==='pass'?-10:eventValue(s,i,s.ev[s.task.j],s.task.k2,o.o,style)}else v=fameValue(s,i,o.o,1);return {o,v:v+(s.r()-.5)*.3}}).sort((a,b)=>b.v-a.v)[0].o}
// 四人樣品版: public-information lookahead and budget-aware shopping.
function horizon(s){return s.done?0:s.finalRound!==null?Math.max(0,s.finalRound-s.round):Math.max(1,Math.min(6-s.round,1+(12-Math.max(...s.f))/2.8))}
function expectedRanks(s,ff=s.f){
  const left=horizon(s),scale=1.05+left*.85,pts=s.cfg.points;
  if(s.done)return rank(ff,pts);
  return ff.map((v,i)=>{
    let d=[1,0,0,0];
    for(let j=0;j<4;j++)if(j!==i){let prob=1/(1+Math.exp((v-ff[j])/scale));for(let k=3;k>=0;k--)d[k]=d[k]*(1-prob)+(k?d[k-1]*prob:0)}
    return d.reduce((a,p,k)=>a+p*pts[k],0)
  })
}
function rawCollection(s,cards,r){
  let v=0,photos=0,small=0,albums=0,bags=0;
  for(const c of cards){if(c.o>=0)v+=r[c.o];if(c.t===5)photos++;if(c.t===1)small++;if(c.t===6)albums++;if(c.t===7)bags++;if(c.t===8)v+=s.cfg.points[0]}
  return v+[0,2,5,9,14][Math.min(4,photos)]+2*small*albums+bags*(cards.length-1)
}
function potential(s,p,r=expectedRanks(s)){
  const left=horizon(s);let v=p.mem+rawCollection(s,p.cards,r)+bias(s,p);
  if(s.done)return v;
  const cnts=Array.from({length:9},(_,t)=>p.cards.filter(c=>c.t===t).length);
  v+=left*(.46*cnts[4]+.16*cnts[5]+.36*cnts[6]+.60*cnts[7]+.12*cnts[1]);
  if(left>0){let discount=0;for(let o=0;o<4;o++)discount+=Math.min(3,p.cards.filter(c=>c.o===o&&c.t===3).length)*(0.32+0.055*r[o]);v+=left*discount}
  return v;
}
function projectedHappy(s){
 return s.p.map((p,j)=>p.happy+p.cards.filter(c=>c.t===4).length+(s.phase==='place'?p.placed.reduce((a,b)=>a+(b.k==='sns'?1:b.k==='event'?S[s.ev[b.j].k][b.k2].h||0:0),0):0))
}
function happyWorth(s,i,h){
 if(!h)return 0;
 const a=projectedHappy(s),b=a.slice();b[i]+=h;let end=s.finalRound===s.round,pts=s.n===3?[8,5,2]:[8,6,4,2];
 let before=rank(a,pts),after=rank(b,pts);
 return threshold(s,b[i])-threshold(s,a[i])+(end?.15*h+.95*(after[i]-before[i])+.25*before.reduce((z,x,j)=>j===i?z:z+x-after[j],0)/(s.n-1):.22*h+.30*(after[i]-before[i]))
}
function differential(vals,i){let other=vals.filter((_,j)=>j!==i),avg=other.reduce((a,b)=>a+b,0)/other.length;return vals[i]-.45*Math.max(...other)-.55*avg}
function fameWorth(s,i,o,f){
 if(!f||o===undefined)return 0;
 const ff=s.f.slice();ff[o]+=f;let a=expectedRanks(s),b=expectedRanks(s,ff);
 if(s.finalRound===s.round){const rem=(s.phase==='place'?s.n*s.cfg.workers-s.placed:s.tasks.length);const w=Math.max(0,1-rem/15);a=a.map((v,j)=>v*(1-w)+rank(s.f,s.cfg.points)[j]*w);b=b.map((v,j)=>v*(1-w)+rank(ff,s.cfg.points)[j]*w)}
 const values=r=>s.p.map((p,j)=>p.mem+rawCollection(s,p.cards,r)+(s.cfg.star&&s.cfg.secret&&j!==i?p.cards.filter(c=>c.o>=0&&c.o!==s.p[i].idol).length/3:bias(s,p)));
 let v=differential(values(b),i)-differential(values(a),i);
 if(s.finalRound===null&&Math.max(...s.f)<12&&Math.max(...ff)>=12){let lead=differential(values(b),i);v+=Math.max(-2.5,Math.min(2.5,lead*.10))}
 return v;
}
function cashWorth(s,c){
 if(s.done||s.finalRound===s.round)return 0;
 c=Math.max(0,c);let x=Math.min(4,c),y=Math.min(6,Math.max(0,c-4)),z=Math.max(0,c-10);
 return 1.08*x+.63*y+.20*z;
}
function spendWeight(s,c,left,shopping){
 if(s.finalRound===s.round)return shopping?Math.max(.12,.75-.065*c):Math.max(.09,.6-.05*c);
 return Math.max(.25,Math.min(1.45,1.20-.085*c+(left>0?.05:0)));
}
function cardMarginal(s,i,c,cards=s.p[i].cards,r=expectedRanks(s)){
 let p=s.p[i],q={...p,cards},v=potential(s,{...q,cards:[...cards,c]},r)-potential(s,q,r);
 if(c.t===0)v+=Math.max(1,happyWorth(s,i,1));
 if(c.t===2)v+=.8*fameWorth(s,i,c.o,1);
 if(c.t===4)v+=happyWorth(s,i,1)
 return v;
}
function pendingBudget(s,i){
 let fees=0;
 for(const t of s.tasks||[])if(t.i===i&&t.k==='event')fees+=fee(s.ev[t.j],t.k2);
 return fees
}
// Exact sequence search over at most seven visible cards. Includes badge discounts
// and collection sets, uses deterministic beam truncation for mobile latency.
function shoppingPlan(s,i,available,budget,mv,style,strict=false){
 const p=s.p[i],r=expectedRanks(s),base=p.cards;
 let best={gain:0,first:null},beam=[{cards:base,remaining:available,cash:budget,first:null,gain:0}];
 for(let d=0;d<available.length&&beam.length;d++){
  const next=[];
  for(const st of beam){
   for(const c of st.remaining){
    const cost0=Math.max(1,s.cfg.typeBase[c.t]+(c.o<0?0:s.price[c.o])-st.cards.filter(x=>c.o>=0&&x.o===c.o&&x.t===3).length-(d?0:p.coupon));
    if(cost0>st.cash)continue;
    let gain=st.gain+cardMarginal(s,i,c,st.cards,r)-mv*cost0;
    const cand={cards:[...st.cards,c],remaining:st.remaining.filter(x=>x!==c),cash:st.cash-cost0,first:st.first??c.id,gain};
    if(gain>best.gain)best={gain,first:cand.first};next.push(cand)
   }
  }
  next.sort((a,b)=>b.gain-a.gain);beam=next.slice(0,5)
 }
 return best;
}
function eventWorth(s,i,e,k,o){
 let x=reward(s,i,e,k,o),v=x.m+happyWorth(s,i,x.h)+fameWorth(s,i,o,x.f);
 if(e.k===2){if(!s.deck.length)return -50;let r=expectedRanks(s);v=s.deck.reduce((a,c)=>a+cardMarginal(s,i,c,s.p[i].cards,r)-(c.t===0?Math.max(1,happyWorth(s,i,1)):c.t===2?.8*fameWorth(s,i,c.o,1):0),0)/s.deck.length}
 if(e.k===6){let uniq=new Set([...(e.choices||[]).map(q=>q.i),...e.occ.filter(j=>j>=0),i]);v+=uniq.size;v-=.4*Math.max(0,uniq.size-1)}
 return v;
}
function fastRank(s,style='adaptive'){
 const a=options(s).filter((o,k,l)=>o.k!=='job'||!l.slice(0,k).some(x=>x.k==='job'&&s.job.pay[x.j]===s.job.pay[o.j])), i=s.phase==='place'?s.turn:s.task.i,p=s.p[i],prev=p.placed;
 const r=expectedRanks(s),left=s.cfg.workers-prev.length,shop=prev.some(x=>x.k==='shop'),inc=prev.reduce((v,b)=>v+(b.k==='job'?s.job.pay[b.j]:b.k==='rest'?2:0),0),
 due=prev.reduce((v,b)=>v+(b.k==='event'?fee(s.ev[b.j],b.k2):0),0),cash=p.cash+inc-due,mv=spendWeight(s,cash,left,shop);
 if(s.phase!=='place'&&s.task.k==='shop'){
  let reserve=pendingBudget(s,i),budget=Math.max(0,p.cash-reserve);
  // Releasing optional event reserve is allowed only via lookahead's evaluation;
  // normally retain the money for already-occupied activity spaces.
  let plan=shoppingPlan(s,i,s.market,budget,spendWeight(s,p.cash,0,true),style);
  if(plan.first===null&&reserve===0&&s.finalRound===s.round)plan=shoppingPlan(s,i,s.market,p.cash,0,style);
  return a.map(o=>({o,v:o.k==='buy'&&o.id===plan.first?10+plan.gain:o.k==='pass'?0:-10})).sort((a,b)=>b.v-a.v)
 }
 return a.map(o=>{
  let v=0;
  if(s.phase==='place'){
   if(o.k==='job'||o.k==='rest'){let money=o.k==='job'?s.job.pay[o.j]:2;v=money*mv;if(cash<0)v+=Math.min(money,-cash)*1.25;if(shop)v+=Math.min(money,Math.max(0,8-cash))*.28;if(s.finalRound===s.round&&!shop&&left===1&&cash>=0)v=0}
   if(o.k==='sns')v=happyWorth(s,i,1)+(s.cfg.social?1:Math.max(...I.map((_,j)=>fameWorth(s,i,j,1))));
   if(o.k==='event'){
     let e=s.ev[o.j],x=S[e.k][o.k2],targets=x.o===undefined?(x.f?I.map((_,j)=>j):[undefined]):[x.o],cost=fee(e,o.k2);
     v=Math.max(...targets.map(j=>eventWorth(s,i,e,o.k2,j)))-cost*mv+Math.max(0,x.cash||0)*mv;
     if(cash<cost&&left===1)v-=20;
     if(e.k===6&&new Set(e.occ.filter(j=>j>=0)).size<2&&left>1)v+=.35;
     if(style==='activity')v+=.2;
   }
   if(o.k==='shop'){
     let cards=s.market.slice(),budget=Math.max(0,cash+(left>1?3:0)),ordered=cards.slice().sort((a,b)=>cardMarginal(s,i,b,p.cards,r)/pay(s,b,i)-cardMarginal(s,i,a,p.cards,r)/pay(s,a,i));
     // Earlier shoppers are likely to purchase ~1–2 goods each.
     let miss=Math.min(cards.length,Math.floor(s.queue.length*1.2));
     const subset=ordered.slice(miss);
     let plan=shoppingPlan(s,i,subset,budget,mv*.68,style);
     v=plan.gain*.82+(style==='collector'?.15:0);
     if(!subset.length||(!budget&&left===1))v-=4;
   }
  }else if(s.task.k==='standee')v=o.reward==='happy'?happyWorth(s,i,1):1;
  else if(s.task.k==='event'){
   let t=s.task,e=s.ev[t.j];
   v=o.k==='pass'?-0.5+(s.cfg.refund?cashWorth(s,p.cash+1)-cashWorth(s,p.cash):0):eventWorth(s,i,e,t.k2,o.o)-fee(e,t.k2)*spendWeight(s,p.cash,0,false);
   if(o.k!=='pass'&&s.finalRound===s.round)v+=fee(e,t.k2)*spendWeight(s,p.cash,0,false);
  }else v=fameWorth(s,i,o.o,1);
  return {o,v}
 }).sort((a,b)=>b.v-a.v)
}
function fastAI(s,style='adaptive'){return fastRank(s,style)[0].o}
function cloneForSearch(s,seed){
 let q={...s};for(const k of ['p','deck','market','discard','special','jobs','events','f','price','job','ev','queue','rest','sns','order','prevOrder','tasks','task','m','log','lastHappy'])if(s[k]!==undefined)q[k]=JSON.parse(JSON.stringify(s[k]));
 delete q.onEvent;let z=seed>>>0;q.r=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296};q.sh=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(q.r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 // Unknown order only: all candidates share the same sampled world.
 q.sh(q.deck);
 const unrevealed=q.sh([...Array(q.deck.length).fill(0),...s.stock.map(e=>e.code)]);
 q.stock=[];q.usedStock=s.usedStock.slice();let m=54-q.deck.length;
 for(let code of unrevealed) if(code)q.stock.push({code,before:m});else m++;
 const eEnd=(s.round%6)*2+2,jEnd=s.round%J.length+1;
 q.events.splice(eEnd,q.events.length-eEnd,...q.sh(q.events.slice(eEnd)));
 q.jobs.splice(jEnd,q.jobs.length-jEnd,...q.sh(q.jobs.slice(jEnd)));
 return q;
}
function searchEval(q,i){
 if(q.done){let sc=score(q);return differential(sc,i)+.35*(sc[i]-Math.max(...sc.filter((_,j)=>j!==i)))}
 let r=expectedRanks(q),v=q.p.map((p,j)=>potential(q,p,r)+cashWorth(q,p.cash)+(q.n-1-q.order.indexOf(j))*.50);
 // At the beginning of the final week cash has real purchasing value even
 // though unspent terminal cash is worthless.
 if(q.finalRound===q.round)v=v.map((x,j)=>x+Math.min(10,q.p[j].cash)*.65);
 return differential(v,i)
}
function ai(s,style='adaptive'){
 if(style==='legacy')return legacyAI(s,'adaptive');
 if(style==='random')return legacyAI(s,'random');
 if(style==='fast')return fastAI(s);
 const ranked=fastRank(s,style);
 if(ranked.length===1)return ranked[0].o;
 if(s.phase!=='place')return ranked[0].o;
 const i=s.turn,left=s.cfg.workers-s.p[i].placed.length;
 // Candidate reduction: best four action options; always consider shopping or income when viable.
 let list=ranked.slice(0,4);
 for(const kind of ['shop','job']){let item=ranked.find(x=>x.o.k===kind);if(item&&!list.includes(item)&&item.v>=ranked[0].v-5)list.push(item)}
 if(list.length===1)return list[0].o;
 let seed=(0x9e3779b9^Math.imul(s.round+1,73856093)^Math.imul(s.placed+1,19349663)^Math.imul(i+1,83492791)^Math.imul(s.p.reduce((a,p)=>a+p.mem+p.cash+p.cards.length,0),2654435761))>>>0;
 let samples=1; // independent hidden-order sample; fast enough on a mobile turn.
 let best=null,bestValue=-Infinity;
 for(const item of list){
  let total=0;
  for(let h=0;h<samples;h++){
   let q=cloneForSearch(s,(seed+Math.imul(h+1,0x85ebca6b))>>>0),steps=0;
   if(s.cfg.star&&s.cfg.secret){let ids=[0,1,2,3].filter(x=>x!==s.p[i].idol);let rs=(seed^0x78ca2201)>>>0;for(let j=0;j<s.n;j++)if(i!==j){rs=(Math.imul(rs,1664525)+1013904223)>>>0;q.p[j].idol=ids.splice(Math.floor(ids.length*rs/4294967296),1)[0]}}
   act(q,item.o);
   while(!q.done&&q.round===s.round){
    if(++steps>65)throw Error('search loop');
    act(q,fastAI(q,'adaptive'))
   }
   total+=searchEval(q,i)
  }
  let val=total/samples+.12*item.v;
  if(val>bestValue){bestValue=val;best=item.o}
 }
 return best||ranked[0].o;
}

function run(n,seed,styles,cfg){let s=create(n,seed,cfg),k=0;while(!s.done){if(++k>1000)throw Error('loop');let a=options(s);if(!a.length)throw Error('options');if(s.phase==='place'){s.m.options+=a.length;s.m.decisions++}let i=s.phase==='place'?s.turn:s.task.i;act(s,ai(s,styles[i]));if(s.p.some(p=>p.cash<0))throw Error('cash')}let all=[...s.deck,...s.special,...s.discard,...s.market,...s.p.flatMap(p=>p.cards)];if(all.length!==54||new Set(all.map(c=>c.id)).size!==54)throw Error('conservation');return s}
return {I,G,F,J,V,S,restock,happiness,fastRank,fee,slotText,rank,label,score,create,options,act,ai,legacyAI,fastAI,run,cost,pay,values,reward,threshold,bias}})();
