
// Expert policy v1 experimental. All features use public information and own hand.
const expertProfiles={
 e1:{resource:1,goal:1,pos:.65,water:1,engine:1,reserve:1,task:.65},
 e2:{resource:.83,goal:1,pos:.95,water:1.15,engine:1.2,reserve:1,task:.5},
 e3:{resource:1.12,goal:1.3,pos:1.15,water:.95,engine:1.15,reserve:1.3,task:.8},
 e4:{resource:.72,goal:.9,pos:.65,water:1.25,engine:.8,reserve:.8,task:.4}
};
function expertRemain(g,p){if(g.endAt!==null){let d=(p.id-g.turn+4)%4;return Math.max(0,Math.ceil((g.endAt-g.turns-d)/4)-(d===0&&g.acted?1:0))}let lead=Math.max(...g.players.map(q=>q.score));return Math.max(1,Math.min(12,(END_SCORE-lead)/1.7))}
function expertWater(p,n,h){let v=0,ot=count(p,"otter");for(let i=1;i<=n;i++)v+=(ot||.48)+(h>1?(i===1?1.25:i===2?.65:i===3?.22:0):0);return v}
function expertMatch(p,d,bag,hand,water){let need=0,match=0,options=[];for(let r of new Set(d.r)){let n=d.r.filter(k=>k===r).length;let has=bag.filter(t=>r[0]==="c"?color(t)===+r[1]:sym(t)===+r[1]).length;let cham=r[0]==="c"&&water>0&&p.done.some(id=>cards[id].t==="cham"&&cards[id].r[0]===r)?1:0;let missing=Math.max(0,n-has-cham);need+=missing;match+=Math.min(n,has);if(missing&&hand.some(id=>[wis[id].a,wis[id].b].some(k=>/^[cs]\d$/.test(k)&&(k===r||k[0]!==r[0]))))options.push(r)}return {need:Math.max(0,need-(options.length?1:0)),match}}
function expertPotential(g,p,bag,hand,water,prof,h){if(h<=0)return 0;let cs=Array(5).fill(0),ss=Array(3).fill(0),bs=Array(15).fill(0);for(let t of bag){cs[color(t)]++;ss[sym(t)]++;bs[Math.floor(t/4)]++}let cv=[0,0,1,2.9,5.4,8.0],sv=[0,0,.5,1.8,3.9,6.3],bv=[0,0,1.6,4.3,7.1,10.2];let set=Math.max(...cs.map(n=>cv[Math.min(n,5)]),...ss.map(n=>sv[Math.min(n,5)]),...bs.map(n=>bv[Math.min(n,5)]));
let best=0,second=0;for(const id of [...g.market,...p.tasks]){let d=cards[id],m=expertMatch(p,d,bag,hand,water),priv=p.tasks.includes(id),ratio=m.match/d.r.length;let q=(d.p*.30+ (priv?.8:0))*ratio+(m.need===0?1.05:m.need===1?.45:0);if(q>best){second=best;best=q}else second=Math.max(second,q)}let late=h<=1?.40:h<=2?.75:1;return late*(bag.length*.92*prof.resource+prof.goal*(Math.max(set,best)+.17*Math.min(set,best)+.12*second))}
function expertHandValue(p,hand,h,prof){if(h<=0)return 0;let fox=count(p,"fox");let vals=hand.map(id=>{let w=wis[id],resource=[w.a,w.b].some(x=>/^[cs]\d$/.test(x)),move=[w.a,w.b].includes("move"),score=[w.a,w.b].includes("score");return (resource?1.8:1.45)+(move?.2:0)+(score?.28:0)+fox*.6}).sort((a,b)=>b-a);return prof.reserve*vals.slice(0,Math.ceil(h)).reduce((s,x,i)=>s+x*Math.pow(.82,i),0)}
function expertAbility(g,p,d,h,prof){let t=d.t,ot=count(p,"otter"),base={bear:.46,cham:.62,rabbit:.8,skunk:.16,hedge:.52,owl:.32,deer:.16}[t]||0;let x=base*Math.max(0,h-1)*prof.engine;if(t==="bear"&&cap(p)>5)x*=.4;if(t==="squirrel")x+=expertWater(p,p.water+Math.min(g.water,3),h)-expertWater(p,p.water,h);if(t==="elephant")x+=Math.min(3,g.pool.length,Math.max(0,cap(p)-p.bag.length+d.r.length))*.9;if(t==="otter")x+=p.water*(ot?1:.52)+Math.max(0,h-1)*.50;if(t==="fox")x+=p.used.length+Math.min(h-1,5)*.37;if(t==="bird")x+=p.done.length+1+Math.max(0,h-1)*.44;return x+count(p,"bird")}
function expertPos(g,p,pos,prof,h){if(h<=0)return 0;let real=player(g),before=p.pos;g.players[g.turn]=p;p.pos=pos;let rs=reachable(g);p.pos=before;g.players[g.turn]=real;let v=0;
for(let j of rs){let f=fee(g,j),t=g.board[j],val=t!==null?.65:0;if(j===4)val+=g.board.filter(x=>x!==null).length>=3?1.4:.65;if(j===5){let m=Math.min(5,...g.market.map(id=>expertMatch(p,cards[id],p.bag,p.hand,p.water).need));val+=m===0?2.8:m===1?1.6:.25}if(j===7){let cs=C.map((_,i)=>p.bag.filter(t=>color(t)===i).length),ss=S.map((_,i)=>p.bag.filter(t=>sym(t)===i).length),bs=Array.from({length:15},(_,i)=>p.bag.filter(t=>Math.floor(t/4)===i).length);val+=Math.max(Math.max(...cs)*1.1,Math.max(...ss)*.7,Math.max(...bs)*1.5)-.4}if(j===0)val+=g.board.filter(x=>x===null).length*.20;if(j===2)val+=p.bag.length<cap(p)-1?1.2:.25;if(j===3)val+=p.hand.length===0?1.25:.5;if(j===6)val+=p.water<2?1.15:.2;val-=f*.35;v=Math.max(v,val)}return v*prof.pos*.55}
function expertFieldValue(g,a,prof){let p=player(g),h=expertRemain(g,p),k=a.k,field=!(k==="animal"&&a.source==="task")&&!["wis","choose","discard","end","move"].includes(k),f=field?fee(g,p.pos):0,water0=p.water,water1=water0-f,b0=p.bag,b=b0.slice(),hand=p.hand.slice(),s=0,extra=0,loc=p.pos,used=0;let horizon=Math.max(0,h-(field?1:0));
const bagV=(b,ha=hand,w=water1)=>expertPotential(g,p,b,ha,w,prof,horizon);
const initial=expertPotential(g,p,b0,p.hand,water0,prof,horizon);
function trim(bb){while(bb.length>cap(p)){let best=-Infinity,ix=0;for(let i=0;i<bb.length;i++){let z=bagV(bb.filter((_,j)=>j!==i));if(z>best){best=z;ix=i}}bb.splice(ix,1)}return bb}
if(k==="end")return 0;
if(k==="discard")return expertPotential(g,p,b0.filter(t=>t!==a.id),hand,water1,prof,h);
if(k==="choose"&&g.contextAI)return contextChoice(g,a,prof,h);
if(k==="choose"){if(g.pending.kind==="task"){let d=cards[a.id],m=expertMatch(p,d,b,hand,water1);return (d.p+expertAbility(g,p,d,h,prof))/(1+1.25*m.need)}let w=wis[a.id];return expertHandValue(p,[a.id],h,prof)+([w.a,w.b].includes("water")&&p.water<2?.3:0)}
if(a.plan)for(let t of a.plan){if(t.k==="real")b.splice(b.indexOf(t.id),1);if(t.k==="wis"){hand.splice(hand.indexOf(t.id),1);used++}if(t.k==="cham")water1--}
if(k==="animal"){let d=cards[a.id];s+=d.p;extra+=expertAbility(g,p,d,h,prof);if(a.source==="task")extra+=.35}
if(k==="garden")s+=a.pts;
if(k==="moon"){s+=2+count(p,"deer");water1--}
if(k==="mountain")s+=Math.floor(Math.min(g.pool.length,g.board.filter(t=>t===null).length)/2);
if(k==="collect"||k==="path"){let t=g.board[k==="path"?a.pos:p.pos];if(t!==null){b.push(t);trim(b)}if(k==="path")loc=a.pos}
if(k==="water")water1+=Math.min(2,g.water);
if(k==="wis"){hand.splice(hand.indexOf(a.id),1);used++;if(a.effect==="score")s+=2;if(a.effect==="water")water1+=Math.min(2,g.water);if(a.effect==="move")loc=a.pos}
if(k==="drawWis"&&g.contextAI){extra+=contextWisDraw(g,p,prof,h)}
else if(k==="drawWis"){extra+=Math.max(.3,1.8+.24*count(p,"owl")+.55*count(p,"fox")-.17*p.hand.length)*Math.min(1,h*.65);if(!g.used&&h<=1)extra+=.6}
if(k==="task"&&g.contextAI){if(!g.freeTask)water1--;extra+=contextTaskDraw(g,p,b,hand,water1,prof,h)}
else if(k==="task"){if(!g.freeTask)water1--;let missingAvg=cards.reduce((z,d)=>z+Math.max(0,expertMatch(p,d,b,hand,water1).need),0)/cards.length;extra+=Math.max(.1,(2.8-.48*missingAvg+.34*count(p,"skunk")-.37*p.tasks.length))*prof.task*Math.min(1,h/3)}
if(k==="stream"||k==="swap"){if(k==="stream")water1--;let n=k==="stream"?Math.min(g.pool.length,2+count(p,"hedge")):a.ids.length;if(k==="swap")b=b.filter(t=>!a.ids.includes(t));let baseBag=b.slice(),sum=0; // public distribution approximation; never read actual draw order
for(let i=0;i<5;i++){let bb=baseBag.slice();for(let j=0;j<n;j++)bb.push(((i*17+j*23+p.pos*11+g.turns*7)%15)*4+((i+j)%4)); // synthetic only
// synthetic duplicate ids can occur; discard by index here
trim(bb);sum+=bagV(bb)}extra+=sum/5-bagV(b)}
let hv=expertHandValue(p,hand,horizon,prof)-expertHandValue(p,p.hand,horizon,prof);
let wv=prof.water*(expertWater(p,water1,horizon)-expertWater(p,water0,horizon));
let val=s+extra+bagV(b)-initial+hv+wv+used*count(p,"fox");
if(field){let q={...p,bag:b,hand,water:water1};val+=expertPos(g,q,loc,prof,horizon);if(f)val-=f*.22;val+=.08}
return val;
}
function expertChoose(g,as,profile){let p=player(g),prof=expertProfiles[profile]||expertProfiles.e2;let best=-Infinity,choice=as[0],h=expertRemain(g,p);const local=a=>expertFieldValue(g,a,prof);
function bestField(pos,use=false){let old=p.pos,ou=g.used;p.pos=pos;if(use)g.used=true;let fs=fieldActions(g),v=-.6;for(let x of fs)v=Math.max(v,local(x));p.pos=old;g.used=ou;return v}
for(let a of as){let v=0;if(a.k==="move")v=bestField(a.pos)+.4;else if(a.k==="wis"&&a.effect==="move"){let cost=expertHandValue(p,p.hand.filter(id=>id!==a.id),h,prof)-expertHandValue(p,p.hand,h,prof)+count(p,"fox");if(!g.moved){v=-2}else if(!g.acted){v=bestField(a.pos,true)-bestField(p.pos)+cost-.2}else{v=expertPos(g,p,a.pos,prof,h)-expertPos(g,p,p.pos,prof,h)+cost}}else if(a.k==="wis"&&!g.acted&&g.moved){v=local(a)-.25; // compare incremental with using it after the field
if(a.effect==="water"&&p.water<2)v+=.65
}else if(a.k==="wis"&&!g.moved)v=local(a)-.5;
else if(a.k==="animal"&&a.source==="task")v=local(a)+3;
else if(a.k==="end")v=.05;
else v=local(a);
if(v>best+1e-9){best=v;choice=a}}
return choice}
function expertBench(n,seed,profile,mode="single"){let out={profile,mode,n,finished:0,wins:0,strict:0,score:0,oppScore:0,rounds:0,seat:[0,0,0,0],decisions:0,bySeat:[0,0,0,0]};for(let i=0;i<n;i++){let seat=i%4,start=Math.floor(i/4)%4,ss=Array(4).fill("balanced");if(mode==="single")ss[seat]=profile;else{ss[seat]=profile;ss[(seat+1)%4]=profile}let g=create(seed+i*7919,ss,start);let ops=0;while(!g.finished&&g.turns<240&&ops++<5000){let a=legal(g);if(!a.length)throw Error("no legal");let p=player(g);act(g,p.strategy===profile?expertChoose(g,a,profile):chooseAI(g,a));invariant(g);out.decisions++}if(!g.finished)continue;out.finished++;let scores=g.players.map(total),hi=Math.max(...scores),winners=scores.filter(s=>s===hi).length;let win=scores[seat]===hi?1/winners:0;out.wins+=win;out.strict+=win===1?1:0;out.score+=scores[seat];out.oppScore+=(scores.reduce((a,b)=>a+b,0)-scores[seat])/3;out.rounds+=g.turns/4;out.seat[(seat-start+4)%4]+=win;out.bySeat[(seat-start+4)%4]++}return out}

expertProfiles.e5={resource:.65,goal:.8,pos:1.05,water:1.25,engine:1.1,reserve:.85,task:.4};
expertProfiles.e6={resource:.67,goal:.92,pos:1.45,water:1.05,engine:1.2,reserve:1.0,task:.5};
expertProfiles.e7={resource:.55,goal:.7,pos:1.1,water:1.5,engine:1.3,reserve:.65,task:.45};
expertProfiles.e8={resource:.8,goal:.9,pos:.85,water:1.35,engine:1.1,reserve:.8,task:.5};


// Context-aware selections: no access to unseen deck order or other hands.
function contextNeed(g,p,d,bag,hand,w,now=false){
 let counts=Array(8).fill(0);for(let t of bag){counts[color(t)]++;counts[5+sym(t)]++}
 let req=Array(8).fill(0);for(let r of d.r)req[(r[0]==="c"?0:5)+Number(r[1])]++;
 let missing=req.map((n,i)=>Math.max(0,n-counts[i]));
 for(let id of p.done){let c=cards[id];if(c.t==="cham"&&w>0&&(!now||!g.chams.includes(id))&&missing[+c.r[0][1]]){missing[+c.r[0][1]]--;w--}}
 let virtual=(!now||!g.used)&&hand.some(id=>optWisKeys[id].some(k=>missing.some((n,i)=>n>0&&(k===(i<5?"c"+i:"s"+(i-5))||(k[0]==="c")!==(i<5)))));
 return Math.max(0,missing.reduce((s,n)=>s+n,0)-(virtual?1:0));
}
function contextTaskValue(g,p,id,bag,hand,w,prof,h){
 let d=cards[id],need=contextNeed(g,p,d,bag,hand,w,true),futureNeed=contextNeed(g,p,d,bag,hand,w),turns=Math.max(need?1:0,Math.ceil(futureNeed*.9));
 if(h<=0&&need>0)return 0;if(h<turns)return .08;
 let extra=expertAbility(g,{...p,water:w,bag,hand},d,Math.max(0,h-turns),prof);
 let value=Math.max(.1,d.p+extra-.75*d.r.length);
 let conflict=p.tasks.reduce((z,x)=>Math.max(z,contextNeed(g,p,cards[x],bag,hand,w)===0?.35:.1),0);
 return Math.max(.05,value/(1+1.35*need+.25*turns)-conflict);
}
function contextWisValue(g,p,id,prof,h){
 let w=wis[id],base=expertHandValue(p,[id],Math.max(1,h),prof);
 let hand=p.hand.filter(x=>x!==id),added=[...hand,id],bonus=0;
 for(let a of [...p.tasks,...g.market]){
  let d=cards[a],n=contextNeed(g,p,d,p.bag,hand,p.water),m=contextNeed(g,p,d,p.bag,added,p.water);
  if(m<n)bonus=Math.max(bonus,m===0?(p.tasks.includes(a)?1.6:1.1)+d.p*.07:m===1?.55:.15);
 }
 let hist=optHist(p.bag),sets=0;
 for(let k of optWisKeys[id]){
  let c=k[0]==="c"?+k[1]:-1,s=k[0]==="s"?+k[1]:-1;
  for(let i=0;i<15;i++)if(Math.floor(i/3)===c||i%3===s){let n=hist.bs[i];if(n>=2)sets=Math.max(sets,n*.32)}
  if(c>=0)sets=Math.max(sets,Math.max(...hist.ss)*.16,hist.cs[c]*.26);
  if(s>=0)sets=Math.max(sets,Math.max(...hist.cs)*.26,hist.ss[s]*.16);
 }
 if([w.a,w.b].includes("water")&&p.water<2)bonus=Math.max(bonus,1.4);
 if([w.a,w.b].includes("water")&&count(p,"otter"))bonus=Math.max(bonus,.8*count(p,"otter"));
 if([w.a,w.b].includes("score"))bonus=Math.max(bonus,h<=1?1.5:.30);
 if(g.used&&h<=1)return 0;
 return base+Math.max(bonus,sets)*Math.min(1,Math.max(.2,h));
}
function contextChoice(g,a,prof,h){
 let p=player(g);return g.pending.kind==="task"?contextTaskValue(g,p,a.id,p.bag,p.hand,p.water,prof,h):contextWisValue(g,p,a.id,prof,h)
}
function contextTaskDraw(g,p,b,hand,w,prof,h){
 let known=new Set([...g.market,...p.tasks,...g.players.flatMap(q=>q.done)]),v=cards.filter(d=>!known.has(d.id)).map(d=>contextTaskValue(g,p,d.id,b,hand,w,prof,h)).sort((a,b)=>a-b);
 let n=v.length,k=1+count(p,"skunk");if(!n)return 0;let total=0;for(let i=0;i<n;i++)total+=v[i]*(Math.pow((i+1)/n,k)-Math.pow(i/n,k));
 return Math.max(0,total*.73-.33*p.tasks.length);
}
function contextWisDraw(g,p,prof,h){
 let known=new Set([...p.hand,...g.players.flatMap(q=>q.used)]),v=wis.filter(d=>!known.has(d.id)).map(d=>contextWisValue(g,p,d.id,prof,h)).sort((a,b)=>a-b);
 let n=v.length,k=1+count(p,"owl");if(!n)return 0;let total=0;for(let i=0;i<n;i++)total+=v[i]*(Math.pow((i+1)/n,k)-Math.pow(i/n,k));
 return Math.max(.2,total*.85-.17*p.hand.length);
}
