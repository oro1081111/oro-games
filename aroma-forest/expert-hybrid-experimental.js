
// Hybrid H: preserve one-own-turn valuation; selectively add actual rival turns and another self-turn.
const hybridConfigs={
 H:{width:5,samples:2,finalists:2,extra:1,close:1.1,follow:.42,goal:.30,rival:.18,blend:.65,skip:2.5},
 J:{width:5,samples:2,finalists:2,extra:0,close:1.1,follow:.26,goal:.20,rival:.20,blend:.65,skip:1.9},
 K:{width:4,samples:2,finalists:2,extra:0,close:1.1,follow:.50,goal:.40,rival:.24,blend:.65,skip:2.5}
};
function hybridChoose(g,as,cfg){
 const t0=fastStats?Date.now():0,p=player(g),id=p.id,h=expertRemain(g,p),prof=expertProfiles.e8,fall=expertChoose(g,as,"e8");
 if(fastStats)fastStats.calls++;
 try{
 if(as.length<2||g.pending||g.acted)return fall;
 let eligible;
 // Preserve the original strong policy's comparison domain except for water that can unlock moves.
 if(!g.moved){
  if(fall.k!=="move")return fall;
  eligible=as.filter(a=>a.k==="move"||(a.k==="wis"&&a.effect==="water"&&p.water<2));
 }else{
  let field=as.filter(a=>!["move","wis","end"].includes(a.k)&&!(a.k==="animal"&&a.source==="task"));
  if(!field.includes(fall))return fall;eligible=field;
 }
 let ranked=eligible.map(a=>({a,v:deepRank(g,a)})).sort((a,b)=>b.v-a.v);
 let cs=[],seen=new Set(),families=new Set(),rank=new Map(ranked.map(x=>[x.a,x.v]));
 function add(a){let k=fastKey(a);if(cs.length>=cfg.width||seen.has(k))return;seen.add(k);families.add(deepFamily(a));cs.push({a,rank:rank.get(a)??deepRank(g,a),runs:[]})}
 add(fall);for(let x of ranked)if(!families.has(deepFamily(x.a)))add(x.a);for(let x of ranked)add(x.a);
 if(cs.length<2)return fall;
 let root=expertSearchState(g,id,h,prof),rootOpp=Math.max(...g.players.filter(x=>x.id!==id).map(total));
 function remain(q,step){let f=Math.max(0,h-step);if(q.finished)return 0;if(q.endAt!==null){let d=(id-q.turn+4)%4;f=Math.min(f,Math.max(0,Math.ceil((q.endAt-q.turns-d)/4)))}return f}
 function own(c,j){
  let q=expertSample(g,j);fastTurn(q,id,c.a,true);
  let h1=remain(q,1),v1=expertSearchState(q,id,h1,prof);
  c.runs[j]={q,h1,v1,base:v1-root,bonus:0,extended:false};
 }
 function extend(c,j){
  let r=c.runs[j];if(r.extended)return;let q=r.q,oldGoal=deepGoal(q,q.players[id],r.h1);
  let n=0;while(!q.finished&&q.turn!==id&&n++<3)fastTurn(q,id);
  let hNext=remain(q,1),opp=Math.max(...q.players.filter(x=>x.id!==id).map(total));
  let beforeNext=expertSearchState(q,id,hNext,prof);
  let newGoal=deepGoal(q,q.players[id],hNext);
  let v2=beforeNext;
  if(!q.finished&&q.turn===id&&hNext>0){
   fastTurn(q,id,null,true);let h2=remain(q,2);v2=expertSearchState(q,id,h2,prof);
   // In the final cycle, execute remaining opponents to get exact scores.
   if(q.endAt!==null&&h2===0){let k=0;while(!q.finished&&q.turn!==id&&k++<3)fastTurn(q,id);if(q.finished)v2=total(q.players[id])}
  }
  opp=Math.max(...q.players.filter(x=>x.id!==id).map(total));
  let terminal=q.finished?(total(q.players[id])>opp?2:total(q.players[id])===opp?.7:-1):0;
  r.bonus=cfg.follow*(v2-r.v1)+cfg.goal*(newGoal-oldGoal)-cfg.rival*(opp-rootOpp)+terminal;
  r.extended=true;
 }
 function val(c,n,full){return cfg.blend*c.runs.slice(0,n).reduce((s,r)=>s+r.base+(full?r.bonus:0),0)/n+(1-cfg.blend)*c.rank}
 function sort(cs,n,full){return cs.sort((a,b)=>val(b,n,full)-val(a,n,full))}
 if(fastStats){fastStats.searches++;fastStats.candidates+=cs.length}
 for(let c of cs)for(let j=0;j<cfg.samples;j++)own(c,j);
 sort(cs,cfg.samples,false);let top=cs.slice(0,cfg.finalists),margin=val(top[0],cfg.samples,false)-val(top[1],cfg.samples,false);
 // When first-round valuation is decisive, avoid rolling out rivals unless endgame.
 if(h>2&&g.endAt===null&&margin>cfg.skip&&top[0].runs.every((r,i)=>r.base>top[1].runs[i].base+.5)){if(fastStats)fastStats.early++;return top[0].a}
 for(let c of top)for(let j=0;j<cfg.samples;j++)extend(c,j);
 sort(top,cfg.samples,true);
 if(cfg.extra&&val(top[0],cfg.samples,true)-val(top[1],cfg.samples,true)<cfg.close){for(let c of top)for(let j=cfg.samples;j<cfg.samples+cfg.extra;j++){own(c,j);extend(c,j)}sort(top,cfg.samples+cfg.extra,true);if(fastStats)fastStats.extra++}
 return top[0].a;
 }finally{if(fastStats)fastStats.ms+=Date.now()-t0}
}
function hybridBench(n,seed,name){
 const old=fastChoose,cfg=hybridConfigs[name];fastChoose=(g,a)=>hybridChoose(g,a,cfg);
 try{return {...fastBench(n,seed,"F"),name,config:cfg}}finally{fastChoose=old}
}
