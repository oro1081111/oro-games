
// Adaptive staged opponent-aware search, experimental version F1.
const fastConfigs={
 F:{width:5,samples:2,finalists:2,extra:1,depth:3,close:1.35,blend:.80,goal:.70,rival:.32},
 G:{width:4,samples:2,finalists:2,extra:1,depth:2,close:1.15,blend:.76,goal:.65,rival:.32}
};
let fastStats=null;
function fastKey(a){
 return [a.k,a.pos,a.id,a.effect,a.source,a.typ,a.n,a.group,(a.plan||[]).map(t=>t.k==="real"?"r"+Math.floor(t.id/4):t.k+":"+t.id+":"+t.c+":"+t.s).sort().join("/"),(a.ids||[]).map(t=>Math.floor(t/4)).sort().join("/")].join(":");
}
function fastTurn(q,id,first=null,own=false){
 const t=q.turn;let n=0;if(first)act(q,first);
 while(!q.finished&&q.turn===t&&n++<30){let a=legal(q);if(!a.length)throw Error("rollout empty");act(q,own?expertChoose(q,a,"e8"):deepGreedy(q,a))}
 if(!q.finished&&q.turn===t)throw Error("rollout incomplete");
 if(fastStats)fastStats.turns++;
}
function fastStep(r,id,h,cfg,a){
 const q=r.q;if(q.finished)return;
 const d=r.depth;
 fastTurn(q,id,d===0?a:null,d===0);
 let n=0;while(!q.finished&&q.turn!==id&&n++<3)fastTurn(q,id);
 let value=deepLeaf(q,id,Math.max(0,h-d-1),cfg);
 r.acc+=Math.pow(.82,d)*(value-r.last);r.last=value;r.depth++;
}
function fastChoose(g,as,cfg=fastConfigs.F){
 let t0=fastStats?Date.now():0,p=player(g),id=p.id,h=expertRemain(g,p),fallback=expertChoose(g,as,"e8");
 if(fastStats)fastStats.calls++;
 try{
 if(as.length<2||g.pending||g.acted)return fallback;
 // Keep all normal moves and diverse action families; non-movement wisdom is considered only if
 // it can change the turn (not simply an immediately cashable score card).
 let eligible=as.filter(a=>a.k!=="wis"||a.effect==="move"||(a.effect==="water"&&p.water<3)||a===fallback);
 let ranked=eligible.map(a=>({a,v:deepRank(g,a)})).sort((a,b)=>b.v-a.v);
 let candidates=[],keys=new Set(),families=new Set(),rank=new Map(ranked.map(x=>[x.a,x.v]));
 function add(a){let k=fastKey(a);if(keys.has(k)||candidates.length>=cfg.width)return;keys.add(k);families.add(deepFamily(a));candidates.push({a,rank:rank.get(a)??deepRank(g,a),runs:[]})}
 add(fallback);for(let x of ranked)if(!families.has(deepFamily(x.a)))add(x.a);for(let x of ranked)add(x.a);
 if(candidates.length<2)return fallback;
 let root=deepLeaf(g,id,h,cfg),topRank=ranked[0]?.v||0;
 function extend(c,j,d){let r=c.runs[j];if(!r){r={q:expertSample(g,j),depth:0,last:root,acc:0};c.runs[j]=r}while(r.depth<d&&!r.q.finished)fastStep(r,id,h,cfg,c.a)}
 function val(c,n){return cfg.blend*c.runs.slice(0,n).reduce((s,r)=>s+r.acc,0)/n+(1-cfg.blend)*(c.rank-topRank)}
 function order(cs,n){return cs.sort((a,b)=>val(b,n)-val(a,n))}
 if(fastStats){fastStats.searches++;fastStats.candidates+=candidates.length}
 for(let c of candidates)for(let j=0;j<cfg.samples;j++)extend(c,j,1);
 order(candidates,cfg.samples);let finalists=candidates.slice(0,cfg.finalists);
 // Large lead with two agreeing samples: skip expensive deeper search, except endgame.
 let first=finalists[0],second=finalists[1],margin=val(first,cfg.samples)-val(second,cfg.samples);
 if(h>2&&g.endAt===null&&margin>3&&first.runs.every((r,i)=>r.acc>second.runs[i].acc+.9)){if(fastStats)fastStats.early++;return first.a}
 for(let c of finalists)for(let j=0;j<cfg.samples;j++)extend(c,j,2);
 order(finalists,cfg.samples);margin=val(finalists[0],cfg.samples)-val(finalists[1],cfg.samples);
 // Spend an additional common sample only if the finalists remain close.
 if(margin<cfg.close&&cfg.extra){for(let c of finalists)for(let j=cfg.samples;j<cfg.samples+cfg.extra;j++)extend(c,j,2);
 let n=cfg.samples+cfg.extra;order(finalists,n);
 // Third round only for ambiguous positions with enough remaining play; sampled opponents still act.
 if(cfg.depth>2&&h>2&&g.endAt===null&&val(finalists[0],n)-val(finalists[1],n)<cfg.close*.8){
  for(let c of finalists)for(let j=0;j<n;j++)extend(c,j,3);
  order(finalists,n);if(fastStats)fastStats.third++;
 }
 if(fastStats)fastStats.extra++;return finalists[0].a
 }
 return finalists[0].a;
 }finally{if(fastStats)fastStats.ms+=Date.now()-t0}
}
function fastBench(n,seed,name,baseline="expert"){
 const cfg=fastConfigs[name];let out={n,seed,name,config:cfg,baseline,finished:0,wins:0,strict:0,score:0,oppScore:0,rounds:0,seat:[0,0,0,0],bySeat:[0,0,0,0],rows:[]};let t0=Date.now();
 fastStats={calls:0,searches:0,turns:0,candidates:0,early:0,extra:0,third:0,ms:0};
 for(let i=0;i<n;i++){let seat=i%4,start=Math.floor(i/4)%4,g=create(seed+i*7919,Array(4).fill("expert"),start),ops=0;
 while(!g.finished&&g.turns<240&&ops++<5000){let a=legal(g),x=g.turn===seat?fastChoose(g,a,cfg):expertPolicy(g,a);act(g,x);invariant(g)}
 if(!g.finished)continue;out.finished++;let scores=g.players.map(total),hi=Math.max(...scores),win=scores[seat]===hi?1/scores.filter(x=>x===hi).length:0;
 out.wins+=win;out.strict+=win===1;out.score+=scores[seat];out.oppScore+=(scores.reduce((s,x)=>s+x,0)-scores[seat])/3;out.rounds+=g.turns/4;out.seat[(seat-start+4)%4]+=win;out.bySeat[(seat-start+4)%4]++;out.rows.push({seed:seed+i*7919,seat,start,scores,win,rounds:g.turns/4})}
 out.ms=Date.now()-t0;out.search=fastStats;fastStats=null;return out;
}
