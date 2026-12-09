// Run with Node.js: node benchmark-expert.cjs selfplay 100 1234
// Or: node benchmark-expert.cjs versus 192 60192381
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const mode=process.argv[2]||"selfplay",n=Number(process.argv[3]||32),seed=Number(process.argv[4]||1234);
if(!["selfplay","versus","legacy","adaptive"].includes(mode)||!Number.isSafeInteger(n)||n<1||!Number.isSafeInteger(seed)){throw Error("Usage: selfplay|versus|legacy|adaptive [n] [seed]")}
const files=["data.js","state.js","rules.js","ai.js","expert-candidates.js","expert-search.js","expert.js","expert-adaptive.js","expert-optimized.js"];
const src=files.map(f=>fs.readFileSync(path.join(__dirname,f),"utf8")).join("\n");
const expr=mode==="versus"?'expertSearchBench(n,seed,"e8",1,2,.65)':mode==="legacy"?'simulate(n,"mirror",seed)':mode==="adaptive"?'simulate(n,"adaptive",seed)':'simulate(n,"expert",seed)';
const result=vm.runInNewContext(src+"\n"+expr,{n,seed});
process.stdout.write(JSON.stringify(result,null,2)+"\n");
