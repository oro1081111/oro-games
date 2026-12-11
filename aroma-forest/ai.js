// Heuristic AI; never looks at hidden deck order
const strategyNames={balanced:"均衡型",task:"任務型",garden:"花園型",water:"蓄水型",random:"隨機型"};
function missing(p,d,bag=p.bag){let m=0;for(const r of new Set(d.r)){let need=d.r.filter(x=>x===r).length,have=bag.filter(t=>r[0]==="c"?color(t)===+r[1]:sym(t)===+r[1]).length;if(r[0]==="c"&&p.water&&p.done.some(id=>cards[id].t==="cham"&&cards[id].r[0]===r))have++;if(p.hand.some(id=>[wis[id].a,wis[id].b].some(k=>/^[cs]\d$/.test(k)&&(k===r||k[0]!==r[0]))))have+=.6;m+=Math.max(0,need-have)}return m}
function future(g){return g.endAt!==null?Math.max(0,(g.endAt-g.turns)/4):Math.max(1,Math.min(8,(END_SCORE-Math.max(...g.players.map(x=>x.score)))/3.2))}
function ability(g,p,d){let f=future(g);switch(d.t){case "bear":return f*.55*(cap(p)<6?1:.3);case "rabbit":return f*.65;case "cham":return f*.55;case "squirrel":return Math.min(g.water,3)*(p.water<3?1.1:.6);case "elephant":return Math.min(g.pool.length,3)*1.25;case "skunk":return f*.28;case "hedge":return f*.42;case "owl":return f*.22;case "deer":return f*.3;case "otter":return (p.water+f*.5)*(count(p,"otter")?1:.55);case "fox":return p.used.length+f*.3;case "bird":return p.done.length+1+f*.4;default:return 0}}
function bagValue(g,p,bag){let val=bag.length*.9,targets=[...p.tasks,...g.market],ds=targets.map(id=>missing(p,cards[id],bag));if(ds.length)val+=Math.max(0,3-Math.min(...ds))*(p.strategy==="task"?1.7:.95);let cs=C.map((_,i)=>bag.filter(t=>color(t)===i).length),ss=S.map((_,i)=>bag.filter(t=>sym(t)===i).length),bs=Array.from({length:15},(_,i)=>bag.filter(t=>Math.floor(t/4)===i).length);val+=Math.max(...cs,0)**2*(p.strategy==="garden"?.42:.20)+Math.max(...ss,0)**2*.12+Math.max(...bs,0)**2*.18;return val}
function extraTokenValue(g,p,t){let b=[...p.bag,t];if(b.length>cap(p))return Math.max(...b.map(x=>bagValue(g,p,b.filter(y=>y!==x))))-bagValue(g,p,p.bag);return bagValue(g,p,b)-bagValue(g,p,p.bag)}
function evalAction(g,a){let p=player(g),w=p.water,f=fee(g,p.pos),str=p.strategy,task=str==="task",garden=str==="garden",waterStr=str==="water",end=g.endAt!==null,k=a.k;
let wv=(w<2?1.4:w<5?.85:.35)+(waterStr?.45:0)+count(p,"otter")*.55;let v=0;
if(k==="end")return .4;
if(k==="discard")return bagValue(g,p,p.bag.filter(x=>x!==a.id));
if(k==="choose"){if(g.pending.kind==="task"){let d=cards[a.id];return d.p+ability(g,p,d)-2.5*missing(p,d)}let d=wis[a.id];return Math.max(...[d.a,d.b].map(x=>x==="move"?2.1:x==="water"?wv*2:x==="score"?2:2))}
if(k==="move"||k==="wis"&&a.effect==="move"){
 if(k==="wis"&&g.acted)return -.5;
 let old=p.pos,oldUsed=g.used;p.pos=a.pos;if(k==="wis")g.used=true;
 let best=0;for(const x of fieldActions(g))best=Math.max(best,evalAction(g,x));p.pos=old;g.used=oldUsed;
 let next=0;for(let i=1;i<=maxMove(p);i++){let j=(a.pos+i)%8;if(g.board[j]!==null)next+=.08}
 if(k==="move")return best+next+1;
 if(!g.moved)return -1;let current=0;for(const x of fieldActions(g))current=Math.max(current,evalAction(g,x));return best-current-.6
}
if(k==="wis"){if(a.effect==="water")return Math.min(g.water,2)*wv-.85;if(a.effect==="score")return 2+(end?1:0)-.7;return 0}
if(k==="animal"){let d=cards[a.id],real=a.plan.filter(t=>t.k==="real").length,virtual=a.plan.filter(t=>t.k==="cham").length;v=d.p+ability(g,p,d)-real*(garden?1.6:1.05)-virtual*wv+(task?1.3:0)+(a.source==="task"?1.9:0);if(a.source==="task")return v+6}
if(k==="collect")v=extraTokenValue(g,p,g.board[p.pos])+.6;
if(k==="mountain")v=Math.floor(Math.min(g.pool.length,g.board.filter(x=>x===null).length)/2)+.2;
if(k==="task"){let closest=g.market.length?Math.min(...g.market.map(id=>missing(p,cards[id]))):4;v=(task?3.3:2.2)+count(p,"skunk")*.5+(p.tasks.length===0?.5:0)+(closest>=2?.4:0)-(g.freeTask?0:wv)-p.tasks.length*.35;if(end)v-=1.3}
if(k==="stream"){let n=Math.min(g.pool.length,2+count(p,"hedge")),room=cap(p)-p.bag.length;v=n*.95+Math.min(n,room)*.8-wv+(garden?.45:0)}
if(k==="water")v=Math.min(2,g.water)*wv+(waterStr?.7:0)+(w<=f?.5:0);
if(k==="drawWis")v=2.4+count(p,"owl")*.3+count(p,"fox")*.8-p.hand.length*.27+(end&&g.used?-.9:0);
if(k==="path")v=extraTokenValue(g,p,g.board[a.pos])+.85;
if(k==="swap")v=.15+a.ids.length*.16-(bagValue(g,p,p.bag)-bagValue(g,p,p.bag.filter(x=>!a.ids.includes(x))))*.35;
if(k==="moon")v=2+count(p,"deer")-wv+(end?.6:0);
if(k==="garden")v=a.pts-a.plan.filter(t=>t.k==="real").length*(end?.35:1.0)-a.plan.filter(t=>t.k==="cham").length*wv-a.plan.filter(t=>t.k==="wis").length*.6+(garden&&a.n?1.4:0);
return v-f*wv*.8
}
function chooseAI(g,a){let p=player(g);if(p.strategy==="random"){let group=a.filter(x=>x.k!=="end");if(g.acted&&a.some(x=>x.k==="end")&&rng(g)<.7)return a.find(x=>x.k==="end");return (group.length?group:a)[Math.floor(rng(g)*(group.length||a.length))]}let best=-Infinity,chosen=a[0];for(const x of a){let v=evalAction(g,x)+rng(g)*.12;if(v>best){best=v;chosen=x}}return chosen}
function simulate(n,mode="expert",seed=1234){let result={n,mode,seed,finished:0,capped:0,turns:0,min:999,max:0,wins:{},seat:[0,0,0,0],scores:{},games:{},cards:{},fields:Array(8).fill(0),collect:0,garden:Array(6).fill(0),fees:0,short:0,skip:0,uses:0,virtual:0,decisions:0,choices:0,scoreParts:{},turnDistribution:[],maxScore:0};for(let i=0;i<n;i++){let strategies=mode==="adaptive"?Array(4).fill("adaptive"):mode==="expert"?Array(4).fill("expert"):mode==="mirror"?Array(4).fill("balanced"):Array.from({length:4},(_,j)=>["balanced","task","garden","water"][(j+i)%4]);let start=mode==="mixed"?Math.floor(i/4)%4:i%4;let g=create(seed+i*7919,strategies,start);let ops=0;while(!g.finished&&g.turns<240&&ops++<5000){let a=legal(g);if(!a.length)throw Error("no action");g.stats.decisions++;g.stats.choices+=a.length;act(g,chooseAI(g,a));invariant(g)}if(!g.finished){result.capped++;continue}result.finished++;result.turns+=g.turns;result.min=Math.min(result.min,g.turns);result.max=Math.max(result.max,g.turns);result.turnDistribution.push(g.turns/4);let high=Math.max(...g.players.map(total)),win=g.players.filter(p=>total(p)===high),winners=new Set(win.map(p=>p.id));result.maxScore=Math.max(high,result.maxScore);
for(const p of g.players){let s=p.strategy;result.games[s]=(result.games[s]||0)+1;result.scores[s]=(result.scores[s]||0)+total(p);let share=winners.has(p.id)?1/win.length:0;result.wins[s]=(result.wins[s]||0)+share;result.seat[(p.id-g.start+4)%4]+=share;for(const [k,v] of Object.entries(p.breakdown))result.scoreParts[k]=(result.scoreParts[k]||0)+v;for(const [k,v] of Object.entries(finalParts(p)))if(k!=="base")result.scoreParts[k]=(result.scoreParts[k]||0)+v;for(const id of p.done){let t=cards[id].t;if(!result.cards[t])result.cards[t]={count:0,win:0,turn:0};let r=result.cards[t];r.count++;r.win+=share}}
for(const c of g.stats.completions)result.cards[cards[c.id].t].turn+=c.turn/4+1;for(const k of ["collect","fees","short","skip","uses","virtual","decisions","choices"])result[k]+=g.stats[k];result.fields=result.fields.map((x,j)=>x+g.stats.fields[j]);result.garden=result.garden.map((x,j)=>x+g.stats.garden[j])}return result}
