// Adaptive AI 1.1 experimental: selective multiplayer search; game rules remain unchanged.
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
 let virtual=tokens({...g,turn:p.id,used:false,chams:[]},p.water).filter(t=>t.k==="wis");let garden=0;for(let [kind,counts,table] of [["c",cs,[0,0,3,6,10,14]],["s",ss,[0,0,2,4,7,10]],["b",bs,[0,0,4,8,13,17]]])for(let i=0;i<counts.length;i++)for(let target=2;target<=Math.min(5,cap(p)+1);target++){
  let n=counts[i],c=kind==="c"?i:kind==="b"?Math.floor(i/3):-1,s=kind==="s"?i:kind==="b"?i%3:-1;
  let can=virtual.some(t=>kind==="c"?t.c===c:kind==="s"?t.s===s:t.c===c&&t.s===s);if(kind==="b"&&target>4&&!can)continue;
  let miss=Math.max(0,target-n-(can?1:0));
  if(n===0||miss>h)continue;
  let t=Math.max(1,deepDist(g,p,7),Math.ceil(miss*.8));
  garden=Math.max(garden,(table[target]-target*.65)/(1+t+miss*.85))
 }
 goals.push(garden);goals.sort((a,b)=>b-a);return (goals[0]||0)+.15*(goals[1]||0);
}
function deepFamily(a){return a.k+":"+ (a.k==="animal"?a.id:a.k==="path"||a.k==="move"?a.pos:a.k==="garden"?a.typ+":"+a.group:a.k==="wis"?a.effect+":"+a.pos:"")}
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
const targetedConfigs={
 race:{...hybridConfigs.H,extra:1,skip:1.8,goal:.40,follow:.32,rival:.20},
 end:{...hybridConfigs.H,extra:1,skip:99,goal:.10,follow:.65,rival:.40},
};
let targetedStats=null;
function targetedReason(g){
 let p=player(g),h=expertRemain(g,p);
 if(g.endAt!==null||h<=2.7)return "end";
 for(let id of g.market){
  let d=cards[id],m=expertMatch(p,d,p.bag,p.hand,p.water);
  if(m.need>1)continue;
  for(let q of g.players)if(q.id!==p.id&&deepDist(g,q,5)===1&&q.water>=g.players.filter(x=>x.id!==q.id&&x.pos===5).length&&expertMatch(q,d,q.bag,[],q.water).need===0)return "race";
 }
 return "";
}
function targetedChoose(g,as){
 if(targetedStats)targetedStats.calls++;
 if(as.length<2||g.pending||g.acted)return expertPolicy(g,as);
 let reason=targetedReason(g);
 if(!reason)return expertPolicy(g,as);
 if(targetedStats)targetedStats[reason]++;
 return hybridChoose(g,as,targetedConfigs[reason]);
}

strategyNames.adaptive="競爭前瞻型";
const preAdaptiveChoose=chooseAI;
chooseAI=function(g,a){return player(g).strategy==="adaptive"?targetedChoose(g,a):preAdaptiveChoose(g,a)};
