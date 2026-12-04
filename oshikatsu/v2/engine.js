// Oshikatsu v2 - shared simulation and browser rules engine
window.OSHI=(function core(){
const names=[["壓克力立牌","隨機小卡","徽章盲袋","推角娃娃","痛包","娃衣","生日限定套組","小卡收納冊"],["演唱會","應援上映","主題咖啡廳","線下見面會","快閃店","舞台劇","同人展","聖地巡禮"],["生日祭","自製應援扇","二創賀圖","直播應援","同好交換會","花籃應援","應援廣告","投票應援"]];
const desc=[["展示角色的壓克力周邊","拆封前不知道是哪張小卡","收集角色的圓形徽章","帶著推角娃娃出門","用周邊裝飾包包","替推角娃娃換上新衣","為角色生日推出的紀念品","整理並展示收藏的小卡"],["用手燈與歌聲應援","在影院一起喊口號","品嚐角色主題餐點","近距離見到喜愛的偶像","逛期間限定商店","觀看角色登上舞台","探索同人創作與攤位","拜訪作品中的真實場景"],["用收藏布置生日祭壇","製作專屬的應援扇","畫圖慶祝角色活動","在線上觀看並應援","和同好交流交換周邊","和同好共同送出花籃","在公共空間展示應援訊息","為喜愛的角色投票"]];
const idols=["星野","月見","花咲","海音"], colors=["#b94179","#7954ad","#367b57","#3474aa"], cats=["收藏","現場","應援"];
const policies={balanced:[1,1,1,.45],oshi:[1.8,.65,1,.35],sets:[.65,1.7,1,.35],social:[1,1,2,.1],deny:[1,1,.75,1.1],random:null};
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function shuffle(a,R){for(let i=a.length-1;i>0;i--){let j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function make(n,favs,R=Math.random,reward=1){let deck=[];for(let f=0;f<4;f++)for(let k=0;k<3;k++)for(let t=0;t<8;t++)deck.push({id:deck.length,f,k,t});shuffle(deck,R);return {n,r:0,i:0,phase:"offer",offer:null,market:deck.splice(0,5),deck,p:Array.from({length:n},(_,j)=>({f:favs[j],cnt:[0,0,0],own:0,thanks:0,cards:[]})),reward,R,orders:Array.from({length:6},()=>shuffle(Array.from({length:n},(_,i)=>i),R)),log:[],stats:{counter:0,gift:0,turns:0,counterOffered:0},done:false}}
function active(s){return s.orders[s.r][s.i]}
function partner(s){return (active(s)+1+s.r%(s.n-1))%s.n}
function actor(s){return s.phase==="respond"?partner(s):active(s)}
function score(p){return 2*p.own+4*Math.min(...p.cnt)+p.thanks}
function partial(a){let m=Math.min(...a),z=0;for(let v of a){z+=Math.min(1,v-m)+.35*Math.min(1,Math.max(0,v-m-1))}return 4*m+1.2*z}
function gain(p,c,w){let a=p.cnt.slice();a[c.k]++;return w[0]*2*(c.f===p.f)+w[1]*(partial(a)-partial(p.cnt))}
function pairs(s){let out=[];for(let i=0;i<s.market.length;i++)for(let j=i+1;j<s.market.length;j++)out.push({type:"offer",pair:[s.market[i].id,s.market[j].id]});return out}
function get(s,id){return s.market.find(c=>c.id===id)}
function actions(s){if(s.done)return [];if(s.phase==="offer")return pairs(s);let [a,b]=s.offer;let out=[{type:"choose",id:a},{type:"choose",id:b}];if(s.phase==="respond"){for(let id of [a,b])for(let c of s.market)if(c.id!==a&&c.id!==b)out.push({type:"counter",pair:[id,c.id]})}return out}
function outcome(s,pair,first,chosen){let a=active(s),b=partner(s),second=first===a?b:a,c1=get(s,chosen),c2=get(s,pair.find(x=>x!==chosen));return {first,second,c1,c2,bonus:c1.f===s.p[first].f?s.reward:0}}
function utility(s,o,j,w){let me=j===o.first?o.c1:o.c2,other=j===o.first?o.c2:o.c1,opp=j===o.first?o.second:o.first;return gain(s.p[j],me,w)+(j===o.second?w[2]*o.bonus:0)-w[3]*(gain(s.p[opp],other,policies.balanced)+(j===o.first?o.bonus:0))}
function best(a,fn,R){let v=-Infinity,b=[];for(let x of a){let y=fn(x);if(y>v+1e-8){v=y;b=[x]}else if(Math.abs(y-v)<1e-8)b.push(x)}return b[R?Math.floor(R()*b.length):0]}
function predictPick(s,pair,first,w=policies.balanced,R){return best(pair,id=>utility(s,outcome(s,pair,first,id),first,w),R)}
function responseOpts(s,pair){let out=pair.map(id=>({type:"choose",id}));for(let id of pair)for(let c of s.market)if(!pair.includes(c.id))out.push({type:"counter",pair:[id,c.id]});return out}
function resolveResponse(s,pair,x){return x.type==="choose"?outcome(s,pair,partner(s),x.id):outcome(s,x.pair,active(s),predictPick(s,x.pair,active(s)))}
function predictResponse(s,pair,w=policies.balanced,R){return best(responseOpts(s,pair),x=>utility(s,resolveResponse(s,pair,x),partner(s),w)-(x.type==="counter"?.12:0),R)}
function choose(s,policy="balanced"){let w=policies[policy],a=actions(s);if(!w)return a[Math.floor(s.R()*a.length)];if(s.phase==="offer")return best(a,x=>utility(s,resolveResponse(s,x.pair,predictResponse(s,x.pair)),active(s),w),s.R);if(s.phase==="respond")return predictResponse(s,s.offer,w,s.R);return {type:"choose",id:predictPick(s,s.offer,active(s),w,s.R)}}
function play(s,x){if(s.done)throw Error("ended");if(!actions(s).some(y=>y.type===x.type&&(y.id===x.id&&x.type==="choose"||y.pair&&x.pair&&y.pair.every((v,i)=>v===x.pair[i]))))throw Error("illegal "+JSON.stringify(x));
if(x.type==="offer"){s.offer=x.pair.slice();s.phase="respond";return}
if(x.type==="counter"){s.offer=x.pair.slice();s.phase="pick";s.stats.counter++;return}
let o=outcome(s,s.offer,actor(s),x.id);for(let [j,c] of [[o.first,o.c1],[o.second,o.c2]]){let p=s.p[j];p.cards.push(c);p.cnt[c.k]++;p.own+=+(p.f===c.f)}s.p[o.second].thanks+=o.bonus;s.stats.gift+=+(o.bonus>0);s.stats.turns++;s.log.push({r:s.r+1,opener:active(s),counter:s.phase==="pick",...o});s.market=s.market.filter(c=>c.id!==o.c1.id&&c.id!==o.c2.id);s.market.push(...s.deck.splice(0,2));s.offer=null;s.phase="offer";s.i++;if(s.i===s.n){s.i=0;s.r++;if(s.r===6)s.done=true}}
return {names,desc,idols,colors,cats,policies,rng,make,active,partner,actor,score,actions,choose,play,get}
})();
