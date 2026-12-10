// Legal actions and game transitions
function fieldActions(g){let p=player(g),pos=p.pos,f=fee(g,pos),w=p.water-f,out=[];if(w<0)return out;
if(g.board[pos]!==null)out.push({k:"collect"});
switch(pos){
case 0:out.push({k:"mountain"});break;
case 1:if((g.freeTask||w>=1)&&g.deck.length)out.push({k:"task"});break;
case 2:if(w>=1&&g.pool.length)out.push({k:"stream"});if(g.water>0||f>0)out.push({k:"water"});break;
case 3:if(g.wdeck.length)out.push({k:"drawWis"});break;
case 4:for(let i=0;i<8;i++)if(g.board[i]!==null)out.push({k:"path",pos:i});for(const ids of subsets(p.bag))if(ids.length)out.push({k:"swap",ids});break;
case 5:for(const id of g.market)for(const plan of plans(g,cards[id].r,w))out.push({k:"animal",id,source:"market",plan});break;
case 6:if(w>=1)out.push({k:"moon"});if(g.water>0)out.push({k:"water"});break;
case 7:out.push({k:"garden",plan:[],n:0,typ:-1,pts:1});out.push(...gardenPlans(g,w));break
}return out}
function legal(g){if(g.finished)return [];let p=player(g),a=[];
if(g.pending){if(g.pending.kind==="discard")return p.bag.map(id=>({k:"discard",id}));return g.pending.ids.map(id=>({k:"choose",id}))}
if(!g.moved)for(const pos of reachable(g))a.push({k:"move",pos});
if(g.moved&&!g.acted)a.push(...fieldActions(g));
for(const id of p.tasks)for(const plan of plans(g,cards[id].r))a.push({k:"animal",id,source:"task",plan});
if(!g.used)for(const id of p.hand){for(const effect of [wis[id].a,wis[id].b]){if(effect==="move"){for(let pos=0;pos<8;pos++)if(pos!==p.pos&&p.water>=fee(g,pos))a.push({k:"wis",id,effect,pos})}else if(effect==="score"||effect==="water")a.push({k:"wis",id,effect})}}
if(g.moved&&(g.acted||!fieldActions(g).length))a.push({k:"end"});return a}
function act(g,a){let p=player(g),k=a.k;
if(k==="discard"){p.bag.splice(p.bag.indexOf(a.id),1);g.pool.push(a.id);if(p.bag.length<=cap(p))g.pending=null;return}
if(k==="choose"){let pending=g.pending,deck=pending.kind==="task"?g.deck:g.wdeck;deck.push(...pending.ids.filter(id=>id!==a.id));(pending.kind==="task"?p.tasks:p.hand).push(a.id);g.pending=null;note(g,pending.kind==="task"?"取得任務："+cards[a.id].name:"取得智慧卡");return}
if(k==="move"){p.pos=a.pos;g.moved=true;note(g,"移動至"+places[p.pos]);return}
if(k==="wis"){use(g,a.id);if(a.effect==="water")water(g,2);if(a.effect==="score")score(g,2,"wisdom");if(a.effect==="move")p.pos=a.pos;note(g,"智慧卡："+reqName(a.effect)+(a.effect==="move"?"至"+places[a.pos]:""));return}
if(k==="animal"&&a.source==="task"){complete(g,a.id,a.plan,a.source);return}
if(k==="end"){if(!g.acted)g.stats.skip++;while(g.market.length<3&&g.deck.length)g.market.push(g.deck.shift());g.turns++;if(g.endAt!==null&&g.turns>=g.endAt){g.finished=true;note(g,"遊戲結束");return}g.turn=(g.turn+1)%4;g.round=Math.floor(g.turns/4)+1;if(g.endAt!==null&&g.turns%4===0)note(g,'終局倒數 '+endStage(g)+' 輪');g.moved=false;g.acted=false;g.used=false;g.chams=[];return}
payFee(g);g.acted=true;if(k==="collect")g.stats.collect++;else g.stats.fields[p.pos]++;
switch(k){
case "collect":p.bag.push(g.board[p.pos]);note(g,"蒐集"+tokenName(g.board[p.pos]));g.board[p.pos]=null;overflow(g);break;
case "mountain":{let n=0;for(let i=0;i<8;i++)if(g.board[i]===null&&g.pool.length){g.board[i]=pull(g,g.pool);n++}score(g,Math.floor(n/2),"mountain");note(g,"補充"+n+"香氣，＋"+Math.floor(n/2)+"分");break}
case "task":case "drawWis":{let task=k==="task";if(task&&!g.freeTask)payWater(g,1);let deck=task?g.deck:g.wdeck,ids=deck.splice(0,1+count(p,task?"skunk":"owl"));if(ids.length===1){(task?p.tasks:p.hand).push(ids[0]);note(g,task?"取得任務："+cards[ids[0]].name:"取得智慧卡")}else if(ids.length)g.pending={kind:task?"task":"wis",ids};break}
case "stream":payWater(g,1);drawTokens(g,2+count(p,"hedge"));note(g,"五彩溪流：抽取香氣");break;
case "water":water(g,2);note(g,"取得水資源");break;
case "path":p.pos=a.pos;p.bag.push(g.board[p.pos]);note(g,"小徑移動至"+places[p.pos]+"並蒐集"+tokenName(g.board[p.pos]));g.board[p.pos]=null;overflow(g);break;
case "swap":for(const id of a.ids){p.bag.splice(p.bag.indexOf(id),1);g.pool.push(id)}drawTokens(g,a.ids.length);note(g,"更換"+a.ids.length+"個香氣");break;
case "animal":complete(g,a.id,a.plan,a.source);break;
case "moon":payWater(g,1);score(g,2+count(p,"deer"),"moon");note(g,"月光水潭＋"+(2+count(p,"deer"))+"分");break;
case "garden":payPlan(g,a.plan);score(g,a.pts,"garden");g.stats.garden[a.n]++;note(g,"秘密花園："+a.n+"香氣，＋"+a.pts+"分");break;
default:throw Error("unknown "+k)
}}
function desc(a){let k=a.k,labels={collect:"蒐集香氣",mountain:"補充香氣",task:"抽動物任務",stream:"付1水抽香氣",water:"取得2水",drawWis:"抽智慧卡",moon:"付1水得分",end:"結束回合",move:"移動",path:"小徑移動＋蒐集",swap:"更換香氣",choose:"選擇",discard:"棄置"};if(k==="animal")return "完成 "+cards[a.id].name+"（"+cards[a.id].p+"分）";if(k==="garden")return "花園 "+(a.n?["同號","同色","同號同色"][a.typ]+" "+a.n+"個":"不支付")+"＋"+a.pts+"分";if(k==="wis")return "智慧卡："+reqName(a.effect)+(a.effect==="move"?" → "+places[a.pos]:"");return (labels[k]||k)+(a.pos!==undefined?" → "+places[a.pos]:"")+(a.ids?" "+a.ids.map(tokenName).join("、"):"")+(k==="discard"?" "+tokenName(a.id):"")}
