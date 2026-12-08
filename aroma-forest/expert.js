
// Production AI baseline: Expert v1.0 (fixed e8 + sampled one-turn search).
strategyNames.expert="強力型";
const originalChooseAI=chooseAI;
function expertPolicy(g,actions){return expertSearchChoose(g,actions,"e8",1,2,.65)}
chooseAI=function(g,actions){
 if(player(g).strategy==="expert")return expertPolicy(g,actions);
 return originalChooseAI(g,actions);
};
// simulate(n) defaults to four Expert agents; explicit mirror/mixed preserve legacy benchmark.
