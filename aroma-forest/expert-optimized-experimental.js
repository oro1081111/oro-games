
// Exact-semantic acceleration for the original Expert policy.
const optDemand=cards.map(d=>[...new Set(d.r)].map(r=>({r,i:(r[0]==="c"?0:5)+Number(r[1]),n:d.r.filter(x=>x===r).length})));
const optWisKeys=wis.map(w=>[w.a,w.b].filter(k=>/^[cs]\d$/.test(k)));
function optHist(bag){let cs=[0,0,0,0,0],ss=[0,0,0],bs=Array(15).fill(0);for(let t of bag){let c=color(t),s=sym(t);cs[c]++;ss[s]++;bs[Math.floor(t/4)]++}return {cs,ss,bs}}
function optMatchFrom(p,d,cs,ss,hand,water){let need=0,match=0,option=false;for(let {r,i,n} of optDemand[d.id]){let has=i<5?cs[i]:ss[i-5];let cham=i<5&&water>0&&p.done.some(id=>cards[id].t==="cham"&&cards[id].r[0]===r)?1:0;let missing=Math.max(0,n-has-cham);need+=missing;match+=Math.min(n,has);if(missing&&hand.some(id=>optWisKeys[id].includes(r)))option=true}return {need:Math.max(0,need-(option?1:0)),match}}
function optMatch(p,d,bag,hand,water){let {cs,ss}=optHist(bag);return optMatchFrom(p,d,cs,ss,hand,water)}
let optCache=null;
function optPotential(g,p,bag,hand,water,prof,h){
 if(h<=0)return 0;
 let {cs,ss,bs}=optHist(bag);
 let key;
 if(optCache){key=bs.join("")+"|"+hand.join(",")+"|"+water+"|"+p.done.join(",")+"|"+p.tasks.join(",")+"|"+g.market.join(",")+"|"+(h<=1?1:h<=2?2:3);if(optCache.has(key))return optCache.get(key)}
 let cv=[0,0,1,2.9,5.4,8.0],sv=[0,0,.5,1.8,3.9,6.3],bv=[0,0,1.6,4.3,7.1,10.2];
 let set=Math.max(...cs.map(n=>cv[Math.min(n,5)]),...ss.map(n=>sv[Math.min(n,5)]),...bs.map(n=>bv[Math.min(n,5)]));
 let best=0,second=0;for(let id of [...g.market,...p.tasks]){let d=cards[id],m=optMatchFrom(p,d,cs,ss,hand,water),priv=p.tasks.includes(id),ratio=m.match/d.r.length;let q=(d.p*.30+(priv?.8:0))*ratio+(m.need===0?1.05:m.need===1?.45:0);if(q>best){second=best;best=q}else second=Math.max(second,q)}
 let late=h<=1?.40:h<=2?.75:1;
 let val=late*(bag.length*.92*prof.resource+prof.goal*(Math.max(set,best)+.17*Math.min(set,best)+.12*second));
 if(optCache)optCache.set(key,val);return val
}
function optPolicy(g,a){
 let old=expertPotential,om=expertMatch,oc=optCache;expertPotential=optPotential;expertMatch=optMatch;optCache=new Map();
 try{return expertPolicy(g,a)}finally{expertPotential=old;expertMatch=om;optCache=oc}
}
function optCheck(n,seed){let decisions=0,changed=0,baseMs=0,optMs=0,examples=[],turns=0;for(let i=0;i<n;i++){let g=create(seed+i*7919,Array(4).fill("expert"),i%4),ops=0;while(!g.finished&&ops++<3000){let as=legal(g),t=Date.now(),a=expertPolicy(g,as);baseMs+=Date.now()-t;t=Date.now();let b=optPolicy(g,as);optMs+=Date.now()-t;decisions++;if(JSON.stringify(a)!==JSON.stringify(b)){changed++;if(examples.length<5)examples.push({seed:i,turn:g.turns,a:desc(a),b:desc(b)})}act(g,a);invariant(g)}if(!g.finished)throw Error("unfinished");turns+=g.turns}return {n,decisions,changed,baseMs,optMs,turns,examples}}
