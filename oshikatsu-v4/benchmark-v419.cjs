// V4.19 offline benchmark. Node.js 18+. Run from any folder.
// Duel: node benchmark-v419.cjs 200 duel
// Fast duel: node benchmark-v419.cjs 200 fastduel
// Three players: node benchmark-v419.cjs 120 duel3
// Matched rule comparison: node benchmark-v419.cjs 160 matched /path/to/v4.18.html
// Three-way comparison: node benchmark-v419.cjs 120 balance /path/to/v4.18.html
// Optional fifth argument specifies the V4.19 HTML, otherwise adjacent index.html.
const fs=require('fs'), path=require('path'), vm=require('vm');
function extract(filename){const html=fs.readFileSync(filename,'utf8');const src=html.split('const E=(function engine(){')[1]?.split('})();(function mobile(E){')[0];if(!src)throw Error('Cannot locate engine: '+filename);return src}
function load(src){return vm.runInThisContext('(function(){'+src+'})()')}
const current=extract(process.argv[5]||path.join(__dirname,'index.html')),ne=load(current);
const modeArg=process.argv[3]||'duel';let old=null;
if(['matched','balance','balancefast'].includes(modeArg)){
 if(!process.argv[4])throw Error('V4.18 baseline HTML path is required');
 let baseline=extract(process.argv[4]);
 if(modeArg==='matched'){
   let ai=current.slice(current.indexOf('// V4.19: public-information'),current.indexOf('function run(n,seed,styles,cfg)'));
   baseline=baseline.replace("function ai(s,style='adaptive')","function legacyAI(s,style='adaptive')").replace('function run(n,seed,styles,cfg)',ai+'\nfunction run(n,seed,styles,cfg)');
 }
 old=load(baseline);
}
const N=+process.argv[2]||20, mode=process.argv[3]||'duel', start=Date.now();
function sim(E,n,seed,styles,collect=false){
 let s=E.create(n,seed),metrics={events:Array.from({length:12},()=>({exposure:0,slots:0,placed:0,success:0,sticker:0,fees:0,participating:0,winners:0,slot0:0,slot1:0,slot2:0,slot3:0})),eventMem:0,goodsMem:0,used:0},players=Array.from({length:n},()=>({events:Array(12).fill(0),goods:0,unpaid:0,memEvent:0,memGood:0,cashIncome:0})),prevMem=s.p.map(p=>p.mem),round=-1,steps=0;
 s.onEvent=e=>{
   let dm=s.p.map((p,i)=>p.mem-prevMem[i]);prevMem=s.p.map(p=>p.mem);
   if(e.zone==='event'){
    let ev=s.ev[e.j];if(ev){
      let a=metrics.events[ev.k];let delta=dm.reduce((sum,x)=>sum+x,0);a.sticker+=delta;metrics.eventMem+=delta;
      if(e.i!==undefined)players[e.i].memEvent+=dm[e.i];
      if(e.kind==='skip')players[e.i].unpaid++;
      if(e.kind==='support'&&e.title===ev.name){a.success++;players[e.i].events[ev.k]++;}
    }
   }else if(e.zone==='shop'){let delta=dm.reduce((sum,x)=>sum+x,0);metrics.goodsMem+=delta;if(e.i!==undefined)players[e.i].memGood+=dm[e.i]}
 }
 while(!s.done){
   if(++steps>1000)throw Error('loop');
   if(s.round!==round){round=s.round;for(let e of s.ev){metrics.events[e.k].exposure++;metrics.events[e.k].slots+=e.slots;}}
   const i=s.phase==='place'?s.turn:s.task.i, st=styles[i];
   let a=E.ai(s,st);
   if(s.phase==='place'&&a.k==='event'){metrics.events[s.ev[a.j].k].placed++;metrics.events[s.ev[a.j].k]['slot'+a.k2]++;}
   if(s.phase!=='place'&&s.task.k==='event'&&a.k!=='pass'){let e=s.ev[s.task.j];metrics.events[e.k].fees+=E.fee(e,s.task.k2)}
   E.act(s,a);
   if(s.p.some(p=>p.cash<0||!Number.isFinite(p.cash)||!Number.isFinite(p.mem)||!Number.isFinite(p.happy))||s.f.some(x=>!Number.isFinite(x)))throw Error('invalid state '+seed);
 }
 const scores=E.score(s),max=Math.max(...scores),wins=scores.map(x=>x===max?1:0),share=wins.map(x=>x/wins.reduce((a,b)=>a+b,0));
 for(let i=0;i<n;i++)for(let k=0;k<12;k++)if(players[i].events[k]){metrics.events[k].participating++;metrics.events[k].winners+=wins[i];}
 const all=[...s.deck,...s.special,...s.discard,...s.market,...s.p.flatMap(p=>p.cards)];if(all.length!==54||new Set(all.map(c=>c.id)).size!==54)throw Error('conservation '+seed+' '+styles+' '+all.length+' unique '+new Set(all.map(c=>c.id)).size+' '+JSON.stringify(all.map(c=>c.id)));
 return {s,scores,wins,share,metrics,players}
}
let result={n:N,mode,rows:[],events:Array.from({length:12},()=>({})),totals:{},seats:[0,0,0,0],seatGames:[0,0,0,0]};
function add(obj,key,x){obj[key]=(obj[key]||0)+x}
function collect(label,x){
 let t=result.totals[label]??={games:0};t.games++;let {s,scores,metrics}=x;const sum=a=>a.reduce((x,y)=>x+y,0);
 add(t,'rounds',s.round);add(t,'score',sum(scores));add(t,'goods',sum(s.p.map(p=>p.cards.length)));add(t,'goodsScore',sum(s.p.map(p=>ne.values(s,p).reduce((a,b)=>a+b,0))));add(t,'mem',sum(s.p.map(p=>p.mem)));add(t,'eventMem',metrics.eventMem);add(t,'goodMem',metrics.goodsMem);add(t,'cash',sum(s.p.map(p=>p.cash)));add(t,'activity',s.m.event);add(t,'unpaid',s.m.unpaid);add(t,'empty',s.m.empty);add(t,'shop',s.m.shop);add(t,'job',s.m.job);add(t,'rest',s.m.rest);add(t,'sns',s.m.sns);add(t,'margin',scores.slice().sort((a,b)=>b-a)[0]-scores.slice().sort((a,b)=>b-a)[1]);add(t,'maxFame',Math.max(...s.f));
 for(let k=0;k<12;k++){let arr=t.events??=Array.from({length:12},()=>({}));for(const [key,val] of Object.entries(metrics.events[k]))add(arr[k],key,val)}
}
for(let seed=1;seed<=N;seed++){
 let n=4;
 if(mode==='duel'||mode==='fastduel'||mode==='duel3'){
   if(mode==='duel3')n=3;
   let i=(seed-1)%n,styles=Array(n).fill('legacy');styles[i]=mode==='fastduel'?'fast':'adaptive';
   let x=sim(ne,n,seed*1729,styles);let p=x.s.p[i],seat=x.s.prevOrder.indexOf(i);let t=result.totals.duel??={games:0};t.games++;add(t,'win',x.wins[i]);add(t,'share',x.share[i]);add(t,'score',x.scores[i]);add(t,'oppScore',(x.scores.reduce((a,b)=>a+b,0)-x.scores[i])/(n-1));add(t,'goods',p.cards.length);add(t,'oppGoods',(x.s.p.reduce((a,b)=>a+b.cards.length,0)-p.cards.length)/(n-1));add(t,'event',x.players[i].events.reduce((a,b)=>a+b,0));add(t,'oppEvent',x.players.filter((_,j)=>j!==i).reduce((a,b)=>a+b.events.reduce((c,d)=>c+d,0),0)/(n-1));add(t,'unpaid',x.players[i].unpaid);add(t,'oppUnpaid',x.players.filter((_,j)=>j!==i).reduce((a,b)=>a+b.unpaid,0)/(n-1));
   // Counterfactual all-legacy on same seed and same focal seat.
   let y=sim(ne,n,seed*1729,Array(n).fill('legacy'));add(t,'baseWin',y.wins[i]);add(t,'baseShare',y.share[i]);add(t,'baseScore',y.scores[i]);
 }else if(mode==='matched'){
  collect('oldRulesNewAI',sim(old,n,seed*1729,Array(n).fill('adaptive')));
  collect('newRulesNewAI',sim(ne,n,seed*1729,Array(n).fill('adaptive')));
 }else if(mode==='balance'||mode==='balancefast'){
  let x=sim(old,n,seed*1729,Array(n).fill('adaptive'));collect('oldRulesOldAI',x);
  let y=sim(ne,n,seed*1729,Array(n).fill('legacy'));collect('newRulesOldAI',y);
  let z=sim(ne,n,seed*1729,Array(n).fill(mode==='balancefast'?'fast':'adaptive'));collect('newRulesNewAI',z);
 }
 if(seed%Math.max(1,Math.floor(N/10))===0)console.error(mode,seed,'/',N,((Date.now()-start)/1000).toFixed(1),'s');
}
result.seconds=(Date.now()-start)/1000;console.log(JSON.stringify(result,null,2));
