// Aroma Forest v0.1 — card catalogue
const C=["紫","藍","綠","粉","橘"], S=["〔花〕","〔葉〕","〔木〕"], CN=["#9272c0","#3297ad","#80a447","#d66c90","#dba146"];
const places=["山神祝福","快樂小屋","五彩溪流","智慧之樹","森林小徑","動物樂園","月光水潭","秘密花園"];
const names={bear:"焦慮小熊",cham:"悲傷變色龍",rabbit:"過動兔子",squirrel:"憂鬱松鼠",elephant:"憤怒大象",skunk:"害羞臭鼬",hedge:"健忘刺蝟",owl:"煩惱貓頭鷹",deer:"膽小馴鹿",otter:"忌妒水獺",fox:"自卑狐狸",bird:"孤單小鳥"};
const END_SCORE=30;
const points={bear:4,cham:7,rabbit:5,squirrel:5,elephant:10,skunk:6,hedge:5,owl:5,deer:5,otter:3,fox:4,bird:5};
const effects={bear:"背包容量＋1",cham:"每張每回合一次，1水替代指定色（無符號）",rabbit:"正常移動上限＋1",squirrel:"立即取得3水",elephant:"立即隨機取得3香氣",skunk:"快樂小屋多抽1張選1張",hedge:"五彩溪流付水多抽1個",owl:"智慧之樹多抽1張選1張",deer:"月光水潭付水得分時＋1",otter:"終局每水1分；兩張每水2分",fox:"終局每張已用智慧卡＋1分",bird:"終局每張已完成動物＋1分（含自己）"};
const cards=[],wis=[];
function make(t,r){cards.push({id:cards.length,t,r,p:points[t],name:names[t]})}
for(let c=0;c<5;c++){make("bear",Array(2).fill("c"+c));make("cham",Array(3).fill("c"+c))}
for(const r of [[3,4,0],[3,1,0],[0,1,2],[1,4,2],[3,4,2]])make("squirrel",r.map(c=>"c"+c));
make("elephant",[0,1,2,3,4].map(c=>"c"+c));
for(const [t,r] of Object.entries({rabbit:[0,1,2],skunk:[0,2,2],hedge:[0,0,2],owl:[0,1,2],deer:[1,1,2],otter:[2,2,2],fox:[1,1,1],bird:[0,0,0]}))for(let i=0;i<2;i++)make(t,r.map(s=>"s"+s));
function addW(a,b){wis.push({id:wis.length,a,b})}
for(const b of ["water","move","score"]){for(let c=0;c<5;c++)addW("c"+c,b);for(let s=0;s<3;s++)addW("s"+s,b)}
for(let i=0;i<4;i++)addW("score","water");for(let i=0;i<2;i++){addW("water","move");addW("score","move")}
const color=t=>Math.floor(t/12),sym=t=>Math.floor(t/4)%3,tokenName=t=>C[color(t)]+S[sym(t)];
function reqName(r){if(/^c\d$/.test(r))return C[+r[1]]+"色";if(/^s\d$/.test(r))return S[+r[1]]+"符號";return ({water:"2水",score:"2分",move:"任意移動"})[r]||r}
const count=(p,t)=>p.done.filter(id=>cards[id].t===t).length,cap=p=>4+count(p,"bear"),maxMove=p=>2+count(p,"rabbit");
