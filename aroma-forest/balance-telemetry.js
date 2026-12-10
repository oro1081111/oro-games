
// Detailed balance telemetry; observes real actions only, never hypothetical AI rollouts.
function balanceBatch(n,offset=0,seed=2026120901,config={}){
 const arr=(n)=>Array(n).fill(0),inc=(o,k,x=1)=>o[k]=(o[k]||0)+x;
 const R={n,offset,seed,finished:0,turns:0,decisions:0,choices:0,rounds:{},wins:arr(4),seatScores:arr(4),ties:0,fields:Array.from({length:8},()=>({moves:0,actions:0,collect:0,opportunities:0,fee:0,score:0,types:{},available:{}})),actions:{},cards:Array.from({length:32},()=>({public:0,private:0,complete:0,publicDone:0,privateDone:0,win:0,round:0,score:0,remaining:0,real:0,wis:0,cham:0,owners:0,ownerWins:0,opportunities:0,availableRounds:0,publicWait:0,privateWait:0})),wisdom:{drawn:0,used:0,score:0,water:0,move:0,animal:0,garden:0,unused:0,byCard:Array.from({length:32},()=>({drawn:0,used:0,effects:{}}))},garden:Array.from({length:4},()=>Array.from({length:6},()=>({n:0,points:0,real:0,wis:0,cham:0}))),resources:{waterStart:0,bagStart:0,poolStart:0,emptyWater:0,fullBag:0,bankEmpty:0,waterFees:0,waterGained:0,waterPaid:0,aromaGained:0,aromaSpent:0,discard:0,short:0,skips:0,swapTokens:0,mountainRefill:0,streamDraw:0,zeroWaterGain:0,taskDraw:0,taskComplete:0,taskUnused:0,handUnused:0,cham:0,chamAnimal:0,chamGarden:0},ability:{bear:0,cham:0,rabbit:0,squirrel:0,elephant:0,skunk:0,hedge:0,owl:0,deer:0,otter:0,fox:0,bird:0},scoreParts:{},rows:[],ms:0};
 let t0=Date.now();
 for(let i=offset;i<offset+n;i++){
  let g=create((seed+Math.imul(i,7919))>>>0,Array(4).fill("expert"),i%4,config),ops=0,first=null,trig=null;
  let seenPublic=new Map(),seenPrivate=new Map(),cardEvents=[],pstats=g.players.map(()=>({actions:{},fields:arr(8),fees:0,cham:0,wisdom:0,first:null,paid:0}));let seenWis=new Set(),selectedTasks=[],selectedWis=[],taskImmediate=0;
  function observe(){
   for(let id of g.market)if(!seenPublic.has(id)){seenPublic.set(id,g.turns);R.cards[id].public++}
   for(let p of g.players){for(let id of p.tasks)if(!seenPrivate.has(id)){seenPrivate.set(id,g.turns);R.cards[id].private++}for(let id of p.hand)if(!seenWis.has(id)){seenWis.add(id);R.wisdom.drawn++;R.wisdom.byCard[id].drawn++}}
  }
  function useW(id,e){R.wisdom.used++;R.wisdom[e]++;R.wisdom.byCard[id].used++;inc(R.wisdom.byCard[id].effects,e)}
  observe();
  while(!g.finished&&g.turns<240&&ops++<5000){
   let p=player(g),j=p.id,ps=pstats[j],before=g.endAt,as=legal(g),a=chooseAI(g,as),k=a.k,pos=p.pos,w0=p.water,b0=p.bag.length,bank0=g.water,score0=p.score,fees0=g.stats.fees,short0=g.stats.short;
   if(!as.length||!a)throw Error("no legal action");
   R.decisions++;R.choices+=as.length;inc(R.actions,k);inc(ps.actions,k);
   let field=!g.acted&&g.moved&&!g.pending&&!(k==="animal"&&a.source==="task")&&!["wis","end","discard","choose","move"].includes(k);
   if(k==="move"){
    R.resources.waterStart+=w0;R.resources.bagStart+=b0;R.resources.poolStart+=g.pool.length;R.resources.emptyWater+=w0===0;R.resources.fullBag+=b0===cap(p);R.resources.bankEmpty+=g.water===0;
    for(let id of g.market)R.cards[id].availableRounds++;
    for(let q of new Set(as.filter(x=>x.k==="move").map(x=>x.pos)))R.fields[q].opportunities++;
    R.fields[a.pos].moves++;if(count(p,"rabbit")&&((a.pos-pos+8)%8)>2){let steps=0;for(let d=1;d<=(a.pos-pos+8)%8;d++)if(!fee(g,(pos+d)%8)||d===(a.pos-pos+8)%8)steps++;if(steps>2)R.ability.rabbit++}
   }
   if(field){let f=R.fields[pos];f.actions++;ps.fields[pos]++;inc(f.types,k);if(k==="collect")f.collect++;for(let z of new Set(as.filter(x=>!["wis","end","move"].includes(x.k)&&!(x.k==="animal"&&x.source==="task")).map(x=>x.k)))inc(f.available,z);for(let id of new Set(as.filter(x=>x.k==="animal"&&x.source==="market").map(x=>x.id)))R.cards[id].opportunities++}
   if(k==="choose"&&g.pending.kind==="task"){let need=contextNeed(g,p,cards[a.id],p.bag,p.hand,p.water,true);selectedTasks.push({id:a.id,options:g.pending.ids.slice(),need,turn:g.turns})}
   if(k==="choose"&&g.pending.kind==="wis")selectedWis.push({id:a.id,options:g.pending.ids.slice(),turn:g.turns});
   if(k==="animal"){
    let c=R.cards[a.id],d=cards[a.id];c.complete++;c[a.source==="market"?"publicDone":"privateDone"]++;c.round+=g.round;c.real+=a.plan.filter(t=>t.k==="real").length;c.wis+=a.plan.filter(t=>t.k==="wis").length;c.cham+=a.plan.filter(t=>t.k==="cham").length;
    if(a.source==="market")c.publicWait+=(g.turns-seenPublic.get(a.id))/4;else {c.privateWait+=(g.turns-seenPrivate.get(a.id))/4;R.resources.taskComplete++;if(g.turns===seenPrivate.get(a.id))taskImmediate++}
    cardEvents.push({id:a.id,p:j,turn:g.turns,source:a.source});if(first===null)first=g.round;if(ps.first===null)ps.first=g.round;
    if(d.t==="squirrel")R.ability.squirrel+=Math.min(3,bank0+a.plan.filter(t=>t.k==="cham").length);if(d.t==="elephant")R.ability.elephant+=Math.min(3,g.pool.length+a.plan.filter(t=>t.k==="real").length);
   }
   if(k==="garden"){let z=R.garden[a.typ<0?3:a.typ][a.n];z.n++;z.points+=a.pts;for(let t of a.plan)z[t.k]++}
   if(k==="wis"){useW(a.id,a.effect);ps.wisdom++}
   for(let t of a.plan||[]){if(t.k==="wis"){useW(t.id,k==="animal"?"animal":"garden");ps.wisdom++}else if(t.k==="cham"){R.resources.cham++;R.ability.cham++;ps.cham++;R.resources[k==="animal"?"chamAnimal":"chamGarden"]++}else {R.resources.aromaSpent++;ps.paid++}}
   if(k==="task"){R.resources.taskDraw++;R.ability.skunk+=Math.min(count(p,"skunk"),Math.max(0,g.deck.length-1))}
   if(k==="drawWis")R.ability.owl+=Math.min(count(p,"owl"),Math.max(0,g.wdeck.length-1));
   if(k==="stream"){let drawn=Math.min(g.pool.length,2+count(p,"hedge"));R.resources.streamDraw+=drawn;R.ability.hedge+=Math.max(0,drawn-2)}
   if(k==="moon")R.ability.deer+=count(p,"deer");
   if(k==="swap")R.resources.swapTokens+=a.ids.length;
   if(k==="discard")R.resources.discard++;
   if(k==="mountain")R.resources.mountainRefill+=Math.min(g.pool.length,g.board.filter(x=>x===null).length);
   act(g,a);invariant(g);
   let f=g.stats.fees-fees0;R.resources.waterFees+=f;ps.fees+=f;R.resources.short+=g.stats.short-short0;
   if(field){R.fields[pos].fee+=f;R.fields[pos].score+=p.score-score0}
   let waterCost=f+((k==="task"&&!g.freeTask)||k==="stream"||k==="moon"?1:0)+(a.plan||[]).filter(t=>t.k==="cham").length;
   R.resources.waterPaid+=waterCost-f;R.resources.waterGained+=Math.max(0,p.water-w0+waterCost);
   if((k==="water"||k==="wis"&&a.effect==="water")&&p.water-w0+waterCost===0)R.resources.zeroWaterGain++;
   let real=(a.plan||[]).filter(t=>t.k==="real").length;R.resources.aromaGained+=Math.max(0,p.bag.length-b0+real+(k==="swap"?a.ids.length:0));if(count(p,"bear")&&b0<=4&&p.bag.length>4)R.ability.bear++;
   // final skips read directly from engine
   if(before===null&&g.endAt!==null)trig={round:g.round,player:j,score:p.score,action:k};
   observe();
  }
  if(!g.finished)throw Error("game cap "+i);
  R.finished++;R.turns+=g.turns;inc(R.rounds,g.turns/4);R.resources.skips+=g.stats.skip;
  let scores=g.players.map(total),hi=Math.max(...scores),winners=scores.filter(x=>x===hi).length;if(winners>1)R.ties++;
  let row={seed:(seed+Math.imul(i,7919))>>>0,start:g.start,rounds:g.turns/4,first,trigger:trig,players:[]};
  for(let p of g.players){let j=p.id,w=scores[j]===hi?1/winners:0,seat=(j-g.start+4)%4,parts=finalParts(p);
   R.wins[seat]+=w;R.seatScores[seat]+=scores[j];R.resources.taskUnused+=p.tasks.length;R.resources.handUnused+=p.hand.length;R.wisdom.unused+=p.hand.length;
   for(let [k,v] of Object.entries(p.breakdown))inc(R.scoreParts,k,v);for(let [k,v] of Object.entries(parts))if(k!=="base")inc(R.scoreParts,k,v);
   R.ability.otter+=parts.water-Math.floor(p.water/2);R.ability.fox+=parts.fox;R.ability.bird+=parts.bird;
   for(let id of p.done){let c=R.cards[id];c.win+=w;c.score+=scores[j];c.remaining+=g.turns/4-Math.floor(cardEvents.find(e=>e.id===id).turn/4)-1;c.owners++;c.ownerWins+=w}
   row.players.push({id:j,seat,score:scores[j],win:w,base:p.score,water:p.water,bag:p.bag.length,done:p.done,unused:p.tasks,hand:p.hand.length,used:p.used.length,parts:{...p.breakdown,...parts},...pstats[j]})
  }
  row.waterLedger={...g.waterLedger};row.taskImmediate=taskImmediate;row.selectedTasks=selectedTasks;row.selectedWis=selectedWis;row.cards=cardEvents;R.rows.push(row);
 }
 R.ms=Date.now()-t0;return R
}
