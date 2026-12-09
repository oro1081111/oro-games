
// Targeted continuation: retain Expert 1.0 except on consequential turns.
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
function targetedBench(n,seed){
 const old=fastChoose;fastChoose=(g,a)=>targetedChoose(g,a);targetedStats={calls:0,end:0,race:0};
 try{return {...fastBench(n,seed,"F"),name:"T",config:targetedConfigs,targeted:targetedStats}}finally{fastChoose=old;targetedStats=null}
}
