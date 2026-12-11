// Shared state, payment and movement
const rng=g=>{g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0;return g.seed/4294967296};
function shuffle(g,a){for(let i=a.length-1;i>0;i--){let j=Math.floor(rng(g)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function pull(g,a){if(!a.length)return null;return a.splice(Math.floor(rng(g)*a.length),1)[0]}
function create(seed=1,strategies=["balanced","balanced","balanced","balanced"],start=0,config={}){
const g={seed:seed>>>0,players:[],pool:Array.from({length:60},(_,i)=>i),water:config.unlimited===false?20:1000000000,unlimited:config.unlimited!==false,freeTask:config.freeTask!==false,contextAI:config.contextAI!==false,waterLedger:{gain:0,paid:0,peak:8,singlePeak:2},board:[],deck:[],wdeck:[],market:[],turn:start,start,turns:0,round:1,endAt:null,endRounds:2,endTrigger:null,finished:false,moved:false,acted:false,used:false,chams:[],pending:null,log:[],stats:{fields:Array(8).fill(0),collect:0,fees:0,short:0,skip:0,uses:0,virtual:0,completions:[],garden:Array(6).fill(0),choices:0,decisions:0}};
g.deck=shuffle(g,cards.map(x=>x.id));g.wdeck=shuffle(g,wis.map(x=>x.id));for(let i=0;i<8;i++)g.board.push(pull(g,g.pool));g.market=g.deck.splice(0,3);
for(let i=0;i<4;i++){g.players.push({id:i,score:0,pos:0,water:2,bag:[pull(g,g.pool),pull(g,g.pool)],hand:[],used:[],done:[],tasks:[],strategy:strategies[i],breakdown:{animal:0,garden:0,moon:0,mountain:0,wisdom:0}});if(!g.unlimited)g.water-=2}return g}
const player=g=>g.players[g.turn],fee=(g,pos)=>g.players.filter(p=>p.id!==g.turn&&p.pos===pos).length;
function note(g,s){g.log.push("第"+g.round+"輪・"+(g.turn+1)+"號："+s);if(g.log.length>60)g.log.shift()}
function endStage(g){return g.endAt===null?null:g.finished?0:Math.ceil((g.endAt-g.turns)/4)}
function score(g,n,key){let p=player(g);p.score+=n;p.breakdown[key]+=n;if(p.score>=END_SCORE&&g.endAt===null){g.endAt=(Math.floor(g.turns/4)+3)*4;g.endRounds=2;g.endTrigger={id:p.id,score:p.score,round:g.round};note(g,"觸發終局，本輪後再完整進行兩輪")}}
function water(g,n){let k=g.unlimited?n:Math.min(n,g.water);if(k<n)g.stats.short++;player(g).water+=k;if(!g.unlimited)g.water-=k;g.waterLedger.gain+=k;waterPeak(g)}
function waterPeak(g){g.waterLedger.peak=Math.max(g.waterLedger.peak,g.players.reduce((s,p)=>s+p.water,0));g.waterLedger.singlePeak=Math.max(g.waterLedger.singlePeak,...g.players.map(p=>p.water))}
function payWater(g,n){player(g).water-=n;if(!g.unlimited)g.water+=n;g.waterLedger.paid+=n}
function payFee(g){let p=player(g),n=fee(g,p.pos);if(p.water<n)throw Error("同格費不足");for(const q of g.players)if(q.id!==p.id&&q.pos===p.pos){q.water++;p.water--;g.stats.fees++}waterPeak(g)}
function overflow(g){if(player(g).bag.length>cap(player(g)))g.pending={kind:"discard"}}
function drawTokens(g,n){let p=player(g);for(let i=0;i<n;i++){let t=pull(g,g.pool);if(t===null)break;p.bag.push(t)}overflow(g)}
function reachable(g){let p=player(g),set=new Set(),steps=new Set([0]);for(let d=1;d<8;d++){let pos=(p.pos+d)%8,occ=fee(g,pos),next=new Set();for(let n of steps){if(occ)next.add(n);if(n<maxMove(p)){next.add(n+1);if(p.water>=occ)set.add(pos)}}steps=next;if(!steps.size)break}return [...set].sort((a,b)=>((a-p.pos+8)%8)-((b-p.pos+8)%8))}
function tokens(g,w){let p=player(g),a=p.bag.map(id=>({k:"real",id,c:color(id),s:sym(id)}));if(!g.used)for(const id of p.hand){for(const k of [wis[id].a,wis[id].b])if(/^[cs]\d$/.test(k)){if(k[0]==="c"){for(let s=0;s<3;s++)a.push({k:"wis",id,c:+k[1],s})}else{for(let c=0;c<5;c++)a.push({k:"wis",id,c,s:+k[1]})}}}
if(w>0)for(const id of p.done){let d=cards[id];if(d.t==="cham"&&!g.chams.includes(id))a.push({k:"cham",id,c:+d.r[0][1],s:-1})}return a}
function plans(g,req,w=player(g).water){
const a=tokens(g,w),out=[],seen=new Set();
function go(i,chosen,n,wi){if(i===req.length){let key=chosen.map(t=>t.k==="real"?"r"+t.c+t.s:t.k+t.id).sort().join(",");if(!seen.has(key)){seen.add(key);out.push(chosen.slice())}return}
let r=req[i];for(const t of a){if(chosen.includes(t)||(t.k==="wis"&&wi)||(t.k==="cham"&&n>=w))continue;
if(r[0]==="c"?t.c!==+r[1]:r[0]==="s"?t.s!==+r[1]:t.c!==+r[1]||t.s!==+r[2])continue;
chosen.push(t);go(i+1,chosen,n+(t.k==="cham"),wi||t.k==="wis");chosen.pop()}}
go(0,[],0,false);return out}
function use(g,id){let p=player(g);if(g.used||!p.hand.includes(id))throw Error("智慧卡重複使用");p.hand.splice(p.hand.indexOf(id),1);p.used.push(id);g.used=true;g.stats.uses++}
function payPlan(g,plan){let p=player(g);for(const t of plan){if(t.k==="real"){let i=p.bag.indexOf(t.id);if(i<0)throw Error("香氣不在背包");p.bag.splice(i,1);g.pool.push(t.id)}else if(t.k==="wis"){use(g,t.id);g.stats.virtual++}else{payWater(g,1);g.chams.push(t.id);g.stats.virtual++}}}
function complete(g,id,plan,source){let p=player(g),d=cards[id];payPlan(g,plan);let a=source==="market"?g.market:p.tasks;a.splice(a.indexOf(id),1);p.done.push(id);score(g,d.p,"animal");g.stats.completions.push({id,turn:g.turns,p:p.id});note(g,"完成"+d.name+"＋"+d.p+"分");if(d.t==="squirrel")water(g,3);if(d.t==="elephant")drawTokens(g,3)}
function gardenPlans(g,w){const out=[],tab=[[1,3,6,9],[2,5,9,13],[3,7,12,16]];for(let typ=0;typ<3;typ++){let keys=typ===0?S.map((_,i)=>"s"+i):typ===1?C.map((_,i)=>"c"+i):C.flatMap((_,c)=>S.map((_,s)=>"b"+c+s));for(const k of keys){for(let n=2;n<=5;n++)for(const plan of plans(g,Array(n).fill(k),w))out.push({k:"garden",plan,n,typ,pts:1+tab[typ][n-2],group:k})}}return out}
function subsets(a){let out=[[]];for(const x of a)out=out.concat(out.map(s=>[...s,x]));return out}
function finalParts(p){let o=count(p,"otter");return {base:p.score,water:o?p.water*o:Math.floor(p.water/2),fox:p.used.length*count(p,"fox"),bird:p.done.length*count(p,"bird")}}
function total(p){return Object.values(finalParts(p)).reduce((a,b)=>a+b,0)}
function invariant(g){let ts=[...g.pool,...g.board.filter(x=>x!==null),...g.players.flatMap(p=>p.bag)];if(ts.length!==60||new Set(ts).size!==60)throw Error("香氣守恆");if((!g.unlimited&&g.water+g.players.reduce((a,p)=>a+p.water,0)!==20)||g.players.reduce((a,p)=>a+p.water,0)!==8+g.waterLedger.gain-g.waterLedger.paid||g.water<0||g.players.some(p=>p.water<0||!Number.isInteger(p.water)))throw Error("水守恆");let pending=g.pending?.ids||[],aa=[...g.deck,...g.market,...g.players.flatMap(p=>[...p.tasks,...p.done]),...(g.pending?.kind==="task"?pending:[])],ww=[...g.wdeck,...g.players.flatMap(p=>[...p.hand,...p.used]),...(g.pending?.kind==="wis"?pending:[])];if(aa.length!==32||new Set(aa).size!==32||ww.length!==32||new Set(ww).size!==32)throw Error("卡牌守恆");if(g.players.some(p=>p.bag.length>cap(p)&&!(g.pending?.kind==="discard"&&p.id===g.turn)))throw Error("背包上限");if(new Set(g.chams).size!==g.chams.length)throw Error("變色龍重複")}
