
// Limited sampled two-turn lookahead, no access to actual hidden deck order or RNG.
function expertPublicSeed(g,p){let x=(g.turns*7919+p.id*65537+p.score*73+p.pos*19+17)>>>0;for(let v of [...g.board,...p.bag,...g.market,...p.hand])x=(Math.imul(x,1664525)+(v===null?77:v+1))>>>0;return x}
function expertSample(g,sample){let p=player(g),q=JSON.parse(JSON.stringify(g));q.seed=(expertPublicSeed(g,p)+Math.imul(sample+1,2654435761))>>>0;let ak=new Set([...g.market,...p.tasks,...g.players.flatMap(x=>x.done),...(g.pending?.kind==="task"?g.pending.ids:[])]),wk=new Set([...p.hand,...g.players.flatMap(x=>x.used),...(g.pending?.kind==="wis"?g.pending.ids:[])]);let aa=shuffle(q,cards.map(c=>c.id).filter(id=>!ak.has(id))),ww=shuffle(q,wis.map(c=>c.id).filter(id=>!wk.has(id)));for(let j of q.players)if(j.id!==p.id){j.tasks=aa.splice(0,j.tasks.length);j.hand=ww.splice(0,j.hand.length)}q.deck=aa;q.wdeck=ww;
let used=new Set([...g.board.filter(x=>x!==null),...g.players.flatMap(x=>x.bag)]);q.pool=Array.from({length:60},(_,i)=>i).filter(i=>!used.has(i));q.log=[];return q}
function expertFullTurn(g,profile,first=null){let id=g.turn,ops=0;if(first)act(g,first);while(!g.finished&&g.turn===id&&ops++<24){let a=legal(g);if(!a.length)throw Error("search legal empty");act(g,expertChoose(g,a,profile))}return g}
function expertSearchState(g,id,h,prof){let p=g.players[id],ot=count(p,"otter");let f=Math.max(0,h),v=p.score+expertWater(p,p.water,f)*prof.water+count(p,"fox")*p.used.length+count(p,"bird")*p.done.length;
if(f<=0)return total(p);v+=expertPotential(g,p,p.bag,p.hand,p.water,prof,f)+expertHandValue(p,p.hand,f,prof);
for(let t of ["bear","rabbit","cham","skunk","hedge","owl","deer"])v+=count(p,t)*({bear:.46,rabbit:.80,cham:.62,skunk:.16,hedge:.52,owl:.32,deer:.16}[t])*Math.max(0,f-1)*prof.engine;
v+=count(p,"otter")*.4*f+count(p,"fox")*.32*f+count(p,"bird")*.40*f;
return v}
function expertSearchChoose(g,as,profile="e8",depth=2,samples=2,blend=.6){
let p=player(g),prof=expertProfiles[profile],h=expertRemain(g,p),fallback=expertChoose(g,as,profile);
if(as.length===1||g.pending||g.acted)return fallback;
let move=as.filter(a=>a.k==="move"),field=as.filter(a=>!["move","wis","end"].includes(a.k)&&!(a.k==="animal"&&a.source==="task"));
let candidates=[],score=new Map();
function add(a,v){score.set(a,v);candidates.push(a)}
if(!g.moved){
 if(move.length<2)return fallback;
 for(let a of move){let pos=p.pos;p.pos=a.pos;let v=-.5;for(let x of fieldActions(g))v=Math.max(v,expertFieldValue(g,x,prof));p.pos=pos;add(a,v)}
 if(fallback.k!=="move")return fallback;
}else{
 if(field.length<2||!field.includes(fallback))return fallback;
 for(let a of field)add(a,expertFieldValue(g,a,prof));
}
candidates.sort((a,b)=>score.get(b)-score.get(a));let unique=[],seen=new Set();for(let a of [fallback,...candidates]){let key=a.k+":"+a.pos+":"+a.id+":"+a.n+":"+a.typ+":"+a.group+":"+(a.plan||[]).map(x=>x.k+x.c+x.s).sort().join("/")+(a.ids||[]).map(x=>Math.floor(x/4)).sort().join("/");if(seen.has(key))continue;seen.add(key);unique.push(a);if(unique.length>=3)break}
if(unique.length<2)return fallback;
let best=-Infinity,choice=fallback,rootValue=expertSearchState(g,p.id,h,prof);
for(let a of unique){let sum=0;for(let j=0;j<samples;j++){
 let q=expertSample(g,j);expertFullTurn(q,profile,a);let h1=Math.max(0,h-1);if(q.finished)h1=0;else if(q.endAt!==null)h1=Math.min(h1,Math.max(0,Math.ceil((q.endAt-q.turns-3)/4)));
 let v1=expertSearchState(q,p.id,h1,prof);
 let v2=v1;
 if(depth>1&&h1>0&&!q.finished){
  // Next self-turn proxy: other three players' positions are frozen, no actual hidden draws.
  q.turn=p.id;q.turns+=3;q.round=Math.floor(q.turns/4)+1;q.moved=false;q.acted=false;q.used=false;q.chams=[];q.pending=null;
  if(q.endAt===null||q.turns<q.endAt){expertFullTurn(q,profile);v2=expertSearchState(q,p.id,Math.max(0,h1-1),prof)}
 }
 sum+=(v1-rootValue)+.65*(v2-v1);
}
let v=blend*sum/samples+(1-blend)*(score.get(a)||0);if(v>best){best=v;choice=a}}
return choice}
function expertSearchBench(n,seed,profile,depth,samples,blend){let out={n,profile,depth,samples,blend,finished:0,wins:0,strict:0,score:0,oppScore:0,rounds:0,seat:[0,0,0,0],bySeat:[0,0,0,0]};for(let i=0;i<n;i++){let seat=i%4,start=Math.floor(i/4)%4,ss=Array(4).fill("balanced");ss[seat]=profile;let g=create(seed+i*7919,ss,start),ops=0;while(!g.finished&&g.turns<240&&ops++<5000){let a=legal(g);if(!a.length)throw Error("no legal");act(g,g.turn===seat?expertSearchChoose(g,a,profile,depth,samples,blend):chooseAI(g,a));invariant(g)}if(!g.finished)continue;out.finished++;let scores=g.players.map(total),hi=Math.max(...scores),win=scores[seat]===hi?1/scores.filter(x=>x===hi).length:0;out.wins+=win;out.strict+=win===1?1:0;out.score+=scores[seat];out.oppScore+=(scores.reduce((a,b)=>a+b,0)-scores[seat])/3;out.rounds+=g.turns/4;out.seat[(seat-start+4)%4]+=win;out.bySeat[(seat-start+4)%4]++}return out}
