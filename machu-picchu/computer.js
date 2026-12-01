let activeSearch=null, workerURL;
function stopSearch(){
 if(activeSearch){activeSearch.terminate();activeSearch=null}
}
function computerTurn(){
 if(ruleExample)return;
 if(dialogOpen()||g.phase==='end')return;
 if(g.players[g.seat].bot!=='expert'){botStep(g)}
 else if(g.expertPlan){
  const p=g.expertPlan;
  const ok=g.phase==='take'?take(g,p.card):g.phase==='build'?build(g,p.m.k,p.m.r):act(g,p.a.k,p.a.role);
  if(!ok||g.phase==='take'||g.phase==='end')delete g.expertPlan;
 }else{
  if(activeSearch)return;
  const publicState={...g,decks:[[],[]]};
  function received(plan){
   stopSearch();
   if(plan){g.expertPlan=plan;computerTurn();return}
   // An incomplete turn may be the only possible choice on a fully enclosed board.
   botStep(g);resetPick();persist();render();
  }
  try{
   if(!workerURL){
    const source=$('game-rules').textContent+'\nonmessage=e=>postMessage(expertPlan(e.data));';
    workerURL=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
   }
   const worker=new Worker(workerURL);activeSearch=worker;
   worker.onmessage=e=>{if(activeSearch===worker)received(e.data)};
   worker.onerror=event=>{if(activeSearch===worker){event.preventDefault();received(expertPlan(publicState))}};
   worker.postMessage(publicState);
  }catch{received(expertPlan(publicState))}
  return;
 }
 resetPick();persist();render();
}
