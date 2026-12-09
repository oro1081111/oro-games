
// Expert evaluation candidates, with rule-aware goal matching.
const smartDem=cards.map(d=>{let n=Array(8).fill(0);for(let r of d.r)n[(r[0]==="s"?5:0)+Number(r[1])]++;return n});
const smartWis=wis.map(w=>[w.a,w.b].filter(x=>/^[cs]\d$/.test(x)).map(x=>(x[0]==="s"?5:0)+Number(x[1])));
const smartWild=(()=>{let w=wis.find(x=>x.a==="c0"),p={bag:[],hand:[w.id],done:[],water:0};return tokens({players:[p],turn:0,used:false,chams:[]},0).some(t=>t.k==="wis"&&t.s>=0)})();
function smartHist(bag){let a=Array(8).fill(0),b=Array(15).fill(0);for(let t of bag){let c=color(t),s=sym(t);a[c]++;a[5+s]++;b[c*3+s]++}return {a,b}}
function smartMissing(p,d,hist,hand,water){
 let dem=smartDem[d.id],lack=dem.map((n,i)=>Math.max(0,n-hist[i])),match=d.r.length-lack.reduce((s,x)=>s+x,0);
 let w=water;for(let id of p.done){let c=cards[id];if(c.t==="cham"&&w>0){let i=Number(c.r[0][1]);if(lack[i]){lack[i]--;w--}}}
 let use=hand.some(id=>smartWis[id].some(k=>lack.some((n,i)=>n>0&&(k===i||(smartWild&&(k<5)!==(i<5))))));
 return {need:Math.max(0,lack.reduce((s,x)=>s+x,0)-(use?1:0)),match};
}
function smartMatch(p,d,bag,hand,water){return smartMissing(p,d,smartHist(bag).a,hand,water)}
function smartReach(g,p,target){let n=0;for(let d=1;d<8;d++){let j=(p.pos+d)%8,occ=g.players.filter(q=>q.id!==p.id&&q.pos===j).length;if(!occ||j===target)n++;if(j===target)return n<=maxMove(p)&&p.water>=occ}return false}
function smartRisk(g,p,id){let r=1;for(let q of g.players)if(q.id!==p.id&&smartReach(g,q,5)){let m=smartMissing(q,cards[id],smartHist(q.bag).a,[],q.water-g.players.filter(x=>x.id!==q.id&&x.pos===5).length);if(m.need===0)r*=.58;else if(m.need===1&&q.hand.length)r*=.88}return r}
const smartCfg={
 P:{resource:.72,goal:1.02,pos:.9,water:1.25,engine:.95,reserve:.94,task:.8,risk:.7,goalNew:.7,search:2,width:3},
 Q:{resource:.9,goal:1.15,pos:.85,water:1.18,engine:1.25,reserve:1.0,task:.75,risk:.55,goalNew:1,search:2,width:3},
 R:{resource:.73,goal:.85,pos:1.1,water:1.35,engine:.85,reserve:.75,task:.65,risk:1,goalNew:.65,search:3,width:3},
 S:{resource:.65,goal:.85,pos:.7,water:1.15,engine:.75,reserve:.75,task:.7,risk:.6,goalNew:.5,search:2,width:4}
};
function smartPotential(g,p,bag,hand,water,prof,h){
 if(h<=0)return 0;let hist=smartHist(bag),a=hist.a,b=hist.b;
 let cv=[0,0,1,2.9,5.4,8],sv=[0,0,.5,1.8,3.9,6.3],bv=[0,0,1.6,4.3,7.1,10.2];
 let set=Math.max(...a.slice(0,5).map(n=>cv[Math.min(n,5)]),...a.slice(5).map(n=>sv[Math.min(n,5)]),...b.map(n=>bv[Math.min(n,5)]));
 let best=0,second=0;
 for(let id of [...g.market,...p.tasks]){
  let d=cards[id],m=smartMissing(p,d,a,hand,water),priv=p.tasks.includes(id),n=d.r.length;
  let ratio=m.match/n,old=(d.p*.3+(priv?.8:0))*ratio+(m.need===0?1.05:m.need===1?.45:0);
  let feasible=n<=cap(p)+(hand.some(id=>smartWis[id].length)?1:0)+(d.r[0][0]==="c"?Math.min(water,count(p,"cham")):0);
  let potential=feasible?(d.p-n*.65+(priv?.8:0))*(ratio*.55+Math.max(0,1-m.need/n)*.45)/(1+.55*m.need):0;
  let q=(1-prof.goalNew)*old+prof.goalNew*potential;
  // Only discount contested goals when additional preparation is needed.
  if(!priv&&(!smartReach(g,p,5)||m.need>0))q*=1-prof.risk*(1-smartRisk(g,p,id));
  if(q>best){second=best;best=q}else second=Math.max(second,q);
 }
 let late=h<=1?.40:h<=2?.75:1;
 return late*(bag.length*.92*prof.resource+prof.goal*(Math.max(set,best)+.17*Math.min(set,best)+.12*second));
}
function smartSearch(g,as,cfg){
 let p=player(g),prof=cfg,h=expertRemain(g,p),fallback=expertChoose(g,as,"smartCurrent");
 if(as.length===1||g.pending||g.acted)return fallback;
 let eligible=(!g.moved?as.filter(a=>a.k==="move"):as.filter(a=>!["move","wis","end"].includes(a.k)&&!(a.k==="animal"&&a.source==="task")));
 if(!eligible.includes(fallback)||eligible.length<2)return fallback;
 let rank=new Map();
 for(let a of eligible){let v;
 if(a.k==="move"){let old=p.pos;p.pos=a.pos;v=-.6;for(let x of fieldActions(g))v=Math.max(v,expertFieldValue(g,x,prof));p.pos=old}else v=expertFieldValue(g,a,prof);rank.set(a,v)}
 eligible.sort((a,b)=>rank.get(b)-rank.get(a));let candidates=[],seen=new Set(),families=new Set();
 function add(a){let k=fastKey(a);if(seen.has(k)||candidates.length>=cfg.width)return;seen.add(k);families.add(deepFamily(a));candidates.push(a)}
 add(fallback);for(let a of eligible)if(!families.has(deepFamily(a)))add(a);for(let a of eligible)add(a);
 let root=expertSearchState(g,p.id,h,prof),best=-Infinity,pick=fallback;
 for(let a of candidates){let sum=0;for(let j=0;j<cfg.search;j++){
 let q=expertSample(g,j);expertFullTurn(q,"smartCurrent",a);let h1=Math.max(0,h-1);
 if(q.finished)h1=0;else if(q.endAt!==null)h1=Math.min(h1,Math.max(0,Math.ceil((q.endAt-q.turns-3)/4)));
 let v=expertSearchState(q,p.id,h1,prof);
 sum+=v-root;
 }let v=.65*sum/cfg.search+.35*rank.get(a);if(v>best){best=v;pick=a}}
 return pick
}
function smartPolicy(g,a,cfg){
 const old=expertPotential,oldM=expertMatch,oldProfile=expertProfiles.smartCurrent;
 expertPotential=smartPotential;expertMatch=smartMatch;expertProfiles.smartCurrent=cfg;
 try{return smartSearch(g,a,cfg)}finally{expertPotential=old;expertMatch=oldM;expertProfiles.smartCurrent=oldProfile}
}
function smartBench(n,seed,name){
 let cfg=smartCfg[name],out={name,n,seed,finished:0,wins:0,strict:0,score:0,oppScore:0,rounds:0,rows:[],ms:0,policyMs:0,calls:0};let t0=Date.now();
 for(let i=0;i<n;i++){let seat=i%4,start=Math.floor(i/4)%4,g=create(seed+i*7919,Array(4).fill("expert"),start),ops=0;
 while(!g.finished&&g.turns<240&&ops++<5000){let as=legal(g),a;if(g.turn===seat){let t=Date.now();a=cfg?smartPolicy(g,as,cfg):expertPolicy(g,as);out.policyMs+=Date.now()-t;out.calls++}else a=expertPolicy(g,as);act(g,a);invariant(g)}
 if(!g.finished)continue;out.finished++;let s=g.players.map(total),hi=Math.max(...s),w=s[seat]===hi?1/s.filter(x=>x===hi).length:0;out.wins+=w;out.strict+=w===1;out.score+=s[seat];out.oppScore+=(s.reduce((x,y)=>x+y,0)-s[seat])/3;out.rounds+=g.turns/4;out.rows.push({seed:seed+i*7919,seat,start,scores:s,win:w,rounds:g.turns/4})}
 out.ms=Date.now()-t0;return out
}
