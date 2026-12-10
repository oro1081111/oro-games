// node benchmark-balance.cjs 100 0 2026120901 > batch.json
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const n=Number(process.argv[2]||100),offset=Number(process.argv[3]||0),seed=Number(process.argv[4]||2026120901);
if(!Number.isSafeInteger(n)||n<1||!Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(seed))throw Error("Usage: node benchmark-balance.cjs [games] [offset] [seed]");
const group=process.argv[5]||"D";const configs={A:{unlimited:false,freeTask:false},B:{unlimited:true,freeTask:false},C:{unlimited:false,freeTask:true},D:{unlimited:true,freeTask:true}};if(!configs[group])throw Error("Group A/B/C/D");const config=configs[group];
const files=["data.js","state.js","rules.js","ai.js","expert-candidates.js","expert-search.js","expert.js","expert-adaptive.js","expert-optimized.js","balance-telemetry.js"];
const src=files.map(f=>fs.readFileSync(path.join(__dirname,f),"utf8")).join("\n");
const result=vm.runInNewContext(src+"\n balanceBatch(n,offset,seed,config)",{n,offset,seed,config});
process.stdout.write(JSON.stringify(result,null,2)+"\n");
