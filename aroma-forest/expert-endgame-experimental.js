
// Exact-horizon endgame rollouts; preserve baseline policy on ordinary turns.
const endCfg={
 E:{width:4,samples:2,near:false,win:8,margin:.65},
 N:{width:4,samples:2,near:true,win:8,margin:.65}
};
function endRank(g,a){
 let p=player(g);if(a.k==="end")return .05;
 if(a.k==="wis"&&a.effect==="move"&&g.acted)return -.3;
 return deepRank(g,a);
}
function endContinue(q,root){
 let ops=0;
 while(!q.finished&&ops++<80){
  let as=legal(q);if(!as.length)throw Error("end rollout empty");
  // Each simulated player sees only their own sampled hand. Strong greedy continuation.
  act(q,expertChoose(q,as,"e8"));
 }
 if(!q.finished)throw Error("end rollout unfinished");
}
function endPolicy(g,as,cfg=endCfg.E){
 let p=player(g),id=p.id,h=expertRemain(g,p),fallback=expertPolicy(g,as);
 if(as.length<2||g.pending)return fallback;
 if(g.endAt===null&&(!cfg.near||h>2.6))return fallback;
 // Near trigger but not already triggered, use targeted search rather than a long rollout.
 if(g.endAt===null)return targetedChoose(g,as);
 let eligible=as.filter(a=>!(g.acted&&a.k==="wis"&&a.effect==="move"));
 if(eligible.length<2)return fallback;
 let rank=new Map(eligible.map(a=>[a,endRank(g,a)]));eligible.sort((a,b)=>rank.get(b)-rank.get(a));
 let cs=[],seen=new Set(),families=new Set();
 function add(a){let k=fastKey(a);if(cs.length>=cfg.width||seen.has(k))return;seen.add(k);families.add(deepFamily(a));cs.push(a)}
 add(fallback);for(let a of eligible)if(!families.has(deepFamily(a)))add(a);for(let a of eligible)add(a);
 let best=-Infinity,pick=fallback;
 for(let a of cs){
  let val=0;
  for(let j=0;j<cfg.samples;j++){
   let q=expertSample(g,j);act(q,a);endContinue(q,id);
   let mine=total(q.players[id]),op=q.players.filter(x=>x.id!==id).map(total),max=Math.max(...op);
   let share=mine===Math.max(mine,max)?1/(1+op.filter(x=>x===mine).length):0;
   val+=cfg.win*share+cfg.margin*(mine-max)+.35*mine;
  }
  val=val/cfg.samples+.03*(rank.get(a)??0);
  if(val>best){best=val;pick=a}
 }
 return pick
}
function endBench(n,seed,name){
 let cfg=endCfg[name],out={name,n,seed,finished:0,wins:0,strict:0,score:0,oppScore:0,rounds:0,rows:[],ms:0,policyMs:0,calls:0,triggerCalls:0};let t0=Date.now();
 for(let i=0;i<n;i++){let seat=i%4,start=Math.floor(i/4)%4,g=create(seed+i*7919,Array(4).fill("expert"),start),ops=0;
 while(!g.finished&&g.turns<240&&ops++<5000){let as=legal(g),a;if(g.turn===seat){let t=Date.now();a=cfg?endPolicy(g,as,cfg):expertPolicy(g,as);if(g.endAt!==null)out.triggerCalls++;out.policyMs+=Date.now()-t;out.calls++}else a=expertPolicy(g,as);act(g,a);invariant(g)}
 if(!g.finished)continue;out.finished++;let s=g.players.map(total),hi=Math.max(...s),w=s[seat]===hi?1/s.filter(x=>x===hi).length:0;out.wins+=w;out.strict+=w===1;out.score+=s[seat];out.oppScore+=(s.reduce((x,y)=>x+y,0)-s[seat])/3;out.rounds+=g.turns/4;out.rows.push({seed:seed+i*7919,seat,start,scores:s,win:w,rounds:g.turns/4})}
 out.ms=Date.now()-t0;return out
}
