
// AI 2 prototype: determinized multi-player rollouts, no real hidden card access.
const deepConfigs={
 A:{depth:2,candidates:5,samples:3,blend:.80,goal:.65,rival:.32},
 B:{depth:3,candidates:6,samples:4,blend:.86,goal:.85,rival:.40},
 C:{depth:2,candidates:5,samples:4,blend:.84,goal:.95,rival:.45}
};
function deepRank(g,a){
 let p=player(g),prof=expertProfiles.e8;
 if(a.k==="move"){
  let old=p.pos;p.pos=a.pos;let best=-1;for(let x of fieldActions(g))best=Math.max(best,expertFieldValue(g,x,prof));p.pos=old;return best+.4;
 }
 if(a.k==="wis"&&a.effect==="move"){
  if(g.acted)return expertPos(g,p,a.pos,prof,expertRemain(g,p))-expertPos(g,p,p.pos,prof,expertRemain(g,p))-1.2;
  let old=p.pos,used=g.used;p.pos=a.pos;g.used=true;let best=-1;for(let x of fieldActions(g))best=Math.max(best,expertFieldValue(g,x,prof));p.pos=old;g.used=used;
  if(!g.moved)return best*.65-2;let current=-1;for(let x of fieldActions(g))current=Math.max(current,expertFieldValue(g,x,prof));return best-current-1.1;
 }
 if(a.k==="animal"&&a.source==="task")return expertFieldValue(g,a,prof)+3;
 if(a.k==="end")return .05;
 return expertFieldValue(g,a,prof);
}
function deepGreedy(g,as,boost=true){
 let p=player(g),best=-Infinity,pick=as[0];
 // Simple greedy opponent: score + resource estimate, with explicit public animal race.
 function value(a){
  if(a.k==="move"){
   let pos=p.pos;p.pos=a.pos;let top=-.5;
   for(let x of fieldActions(g))top=Math.max(top,value(x));
   p.pos=pos;return top+.7;
  }
  if(a.k==="animal"&&a.source==="market")return evalAction(g,a)+(boost?1.25:0);
  if(a.k==="wis"&&a.effect==="move"){if(!g.moved||g.acted)return -.8;let pos=p.pos,used=g.used;p.pos=a.pos;g.used=true;let best=-1;for(let x of fieldActions(g))best=Math.max(best,value(x));p.pos=pos;g.used=used;let now=-1;for(let x of fieldActions(g))now=Math.max(now,value(x));return best-now-1.0}
  if(a.k==="wis"&&a.effect==="score"&&!g.acted)return evalAction(g,a)-.3;
  return evalAction(g,a);
 }
 for(let a of as){let v=value(a);if(v>best){best=v;pick=a}}return pick
}
function deepTurn(q,root,first=null){
 let id=q.turn,n=0;if(first)act(q,first);
 while(!q.finished&&q.turn===id&&n++<30){let as=legal(q);if(!as.length)throw Error("deep no legal");act(q,id===root?expertChoose(q,as,"e8"):deepGreedy(q,as))}
 if(!q.finished&&q.turn===id)throw Error("deep unfinished turn");
}
function deepDist(g,p,target){
 // Approximate movement distance with occupied spaces optionally skipped.
 if(p.pos===target)return 1;let n=0;for(let d=1;d<8;d++){let j=(p.pos+d)%8;let occ=g.players.filter(x=>x.id!==p.id&&x.pos===j).length;if(!occ||j===target)n++;if(j===target)return Math.max(1,Math.ceil(n/maxMove(p)))}return 4;
}
function deepGoal(g,p,h){
 if(h<=0)return 0;let goals=[];
 // Value feasible personal tasks and public animal goals, discount travel and missing resources.
 for(let id of [...p.tasks,...g.market]){
  let d=cards[id],m=expertMatch(p,d,p.bag,p.hand,p.water),priv=p.tasks.includes(id);
  if(m.need>h||m.need>cap(p))continue;
  let t=Math.max(1,Math.ceil(m.need*.8),priv?1:deepDist(g,p,5));
  let risk=1;
  if(!priv)for(let q of g.players)if(q.id!==p.id&&deepDist(g,q,5)===1){
   // Public physical resources only. Do not use opponents' actual hidden cards.
   let noSecret=expertMatch(q,d,q.bag,[],q.water);
   if(noSecret.need===0)risk*=.40;else if(noSecret.need===1)risk*=.80;
  }
  let benefit=(d.p+expertAbility(g,p,d,Math.min(h,5),expertProfiles.e8)-d.r.length*.65);
  goals.push(risk*benefit/(1+t+m.need*.75)*(priv?1.05:1));
 }
 let cs=C.map((_,i)=>p.bag.filter(t=>color(t)===i).length),ss=S.map((_,i)=>p.bag.filter(t=>sym(t)===i).length),bs=Array.from({length:15},(_,i)=>p.bag.filter(t=>Math.floor(t/4)===i).length);
 let garden=0;for(let [kind,counts,table] of [["c",cs,[0,0,3,6,10,14]],["s",ss,[0,0,2,4,7,10]],["b",bs,[0,0,4,8,13,17]]])for(let i=0;i<counts.length;i++)for(let target=2;target<=Math.min(5,cap(p)+1);target++){
  let n=counts[i],c=kind==="c"?i:kind==="b"?Math.floor(i/3):-1,s=kind==="s"?i:kind==="b"?i%3:-1;
  let can=p.hand.some(id=>[wis[id].a,wis[id].b].some(k=>k==="c"+c||k==="s"+s||(kind==="c"&&/^s\d$/.test(k))||(kind==="s"&&/^c\d$/.test(k))));
  let miss=Math.max(0,target-n-(can?1:0));
  if(n===0||miss>h)continue;
  let t=Math.max(1,deepDist(g,p,7),Math.ceil(miss*.8));
  garden=Math.max(garden,(table[target]-target*.65)/(1+t+miss*.85))
 }
 goals.push(garden);goals.sort((a,b)=>b-a);return (goals[0]||0)+.15*(goals[1]||0);
}
function deepLeaf(g,id,h,cfg){
 let p=g.players[id],opps=g.players.filter(q=>q.id!==id),oppMax=Math.max(...opps.map(total));
 if(g.finished){let my=total(p);return my-cfg.rival*oppMax+(my>=oppMax?(my>oppMax?3:1):0)}
 let f=Math.max(0,h);if(g.endAt!==null){let d=(id-g.turn+4)%4;f=Math.min(f,Math.max(0,Math.ceil((g.endAt-g.turns-d)/4)))}
 return expertSearchState(g,id,f,expertProfiles.e8)+cfg.goal*deepGoal(g,p,f)-cfg.rival*oppMax;
}
function deepKey(a){return a.k+":"+a.pos+":"+a.id+":"+a.effect+":"+a.source+":"+a.typ+":"+a.n+":"+a.group+":"+(a.plan||[]).map(t=>t.k+":"+t.id+":"+t.c+":"+t.s).sort().join("/")+(a.ids||[]).map(x=>Math.floor(x/4)).sort().join("/")}
function deepFamily(a){return a.k+":"+ (a.k==="animal"?a.id:a.k==="path"||a.k==="move"?a.pos:a.k==="garden"?a.typ+":"+a.group:a.k==="wis"?a.effect+":"+a.pos:"")}
function deepChoose(g,as,cfg){
 let p=player(g),id=p.id,h=expertRemain(g,p),fallback=expertChoose(g,as,"e8");
 if(as.length===1||g.pending||g.acted)return fallback;
 let ranked=as.map(a=>({a,v:deepRank(g,a)})).sort((x,y)=>y.v-x.v);
 let candidates=[],seen=new Set(),families=new Set();
 function add(a){let k=deepKey(a);if(seen.has(k)||candidates.length>=cfg.candidates)return;seen.add(k);families.add(deepFamily(a));candidates.push(a)}
 add(fallback);
 for(let x of ranked)if(!families.has(deepFamily(x.a)))add(x.a);
 for(let x of ranked)add(x.a);
 if(candidates.length<2)return fallback;
 let maxRank=ranked[0].v,rank=new Map(ranked.map(x=>[x.a,x.v])),root=deepLeaf(g,id,h,cfg),best=-Infinity,pick=fallback;
 for(let a of candidates){
  let sum=0;
  for(let j=0;j<cfg.samples;j++){
   let q=expertSample(g,j),prev=root,acc=0;
   for(let d=0;d<cfg.depth&&!q.finished;d++){
    if(q.turn!==id)throw Error("deep root turn mismatch");
    deepTurn(q,id,d===0?a:null);
    // Model all 3 other turns before evaluating the next root decision.
    let steps=0;while(!q.finished&&q.turn!==id&&steps++<3)deepTurn(q,id);
    let val=deepLeaf(q,id,Math.max(0,h-d-1),cfg);acc+=Math.pow(.80,d)*(val-prev);prev=val;
   }
   sum+=acc;
  }
  let v=cfg.blend*sum/cfg.samples+(1-cfg.blend)*(rank.get(a)-maxRank);
  if(v>best){best=v;pick=a}
 }
 return pick;
}
function deepBench(n,seed,name,opts={}){
 let cfg=deepConfigs[name]||name;let out={n,seed,name,config:cfg,finished:0,wins:0,strict:0,score:0,oppScore:0,rounds:0,seat:[0,0,0,0],bySeat:[0,0,0,0],ms:0,deepDecisions:0,rows:[]};let startTime=Date.now();
 for(let i=0;i<n;i++){let seat=i%4,start=Math.floor(i/4)%4,g=create(seed+i*7919,Array(4).fill("expert"),start),ops=0;
 while(!g.finished&&g.turns<240&&ops++<5000){let as=legal(g);let a;if(g.turn===seat){a=deepChoose(g,as,cfg);out.deepDecisions++}else a=expertPolicy(g,as);act(g,a);invariant(g)}
 if(!g.finished)continue;out.finished++;let scores=g.players.map(total),hi=Math.max(...scores),win=scores[seat]===hi?1/scores.filter(x=>x===hi).length:0;out.wins+=win;out.strict+=win===1;out.score+=scores[seat];out.oppScore+=(scores.reduce((s,x)=>s+x,0)-scores[seat])/3;out.rounds+=g.turns/4;out.seat[(seat-start+4)%4]+=win;out.bySeat[(seat-start+4)%4]++;out.rows.push({seed:seed+i*7919,seat,start,scores,win,rounds:g.turns/4})}
 out.ms=Date.now()-startTime;return out;
}
