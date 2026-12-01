function createRuleExample(kind){
 const game=setup([false,false,false]);
 game.players.forEach(p=>p.p=12);
 game.market=[
  {tile:[{e:1,t:1},1],d:1,p:0},
  {tile:[{e:0,t:3},2],d:1,p:0},
  {tile:[1,1],d:0,p:1},
  {tile:[2,3],d:0,p:1}
 ];
 function add(k,r,tile){
  game.hand={tile,d:typeof tile[0]==='object'?1:0,p:0};game.phase='build';
  if(!build(game,k,r))throw Error('Invalid rule example');
  game.history.push({build:game.last});game.turn++;
 }
 const tile=[{e:1,t:1},1];
 let k='0,-1',r=0,role='statue';
 if(kind==='stack'){
  add('0,-1',0,[1,3]);r=1;
 }
 if(kind==='bridge'||kind==='priest'||kind==='worker'){
  add('1,0',0,[2,3]);
  add('1,-1',1,[{e:0,t:3},1]);
  k='1,-1';
  if(kind==='bridge'){add('-1,-1',0,[1,0]);r=2}
  else return {game,k,r:0,role:kind};
 }
 if(kind==='ground')k='1,0';
 if(kind==='scoring'){
  add('2,0',0,[1,1]);add('2,-1',0,[1,1]);
  add('0,-1',0,[{e:1,t:1},1]);add('0,-1',2,[{e:1,t:1},1]);
  add('3,1',0,[2,3]);add('2,2',0,[2,3]);
  game.men={'0,-1':{role:'priest',owner:0},'2,1':{role:'statue',owner:0,closed:true}};
  game.players.forEach((p,i)=>p.p=[10,10,7][i]);
  game.phase='end';game.round=7;
 }else{
  game.hand={tile,d:1,p:0};game.phase='build';
 }
 return {game,k,r,role};
}

// A recorded building move identifies the solid tile at that level.
function tileLayers(g,preview){
 const layers=new Map();
 function record(k,h){if(!layers.has(k))layers.set(k,new Set());layers.get(k).add(h)}
 for(const k of ['0,0','1,0','0,1','1,1'])record(k,1);
 function add(m){if(m){record(m.k,m.h);record(m.l,m.h)}}
 for(const turn of g.history)add(turn.build);
 if(g.phase==='act')add(g.last);
 add(preview);
 return layers;
}
function frontFace(layers,k,h,frontHeight,step){
 if(frontHeight>=h)return '';
 let strips='';
 for(let level=h;level>frontHeight;level--){
  const solid=layers.get(k)?.has(level);
  strips+='<i class="'+(solid?'tile-rim':'pillar-rim')+'" style="height:'+step+'px"></i>';
 }
 return '<span aria-hidden="true" class="front-face">'+strips+'</span>';
}

function renderBoard(valid,human){
 const b=g.board,[x0,x1,y0,y1]=bounds(Object.keys(b)),grid=$('grid');grid.style.setProperty('--size',size+'px');grid.style.gridTemplateColumns='repeat('+(x1-x0+5)+',var(--size))';
 const preview=g.phase==='build'&&valid.get(sel);
 const previewCovers=n=>preview&&(n===preview.k||n===preview.l);
 const layers=tileLayers(g,preview);
 // Keep all visible levels proportional while reserving most of a cell for its face.
 const maxHeight=Math.max(preview?.h||0,...Object.values(b).map(cell=>cell.h));
 const step=Math.min(size*.085,size*.55/maxHeight);
 let html='';for(let y=y0-2;y<=y1+2;y++)for(let x=x0-2;x<=x1+2;x++){const k=[x,y].join(','),v=b[k],man=g.men[k],active=human&&valid.has(k),idx=preview?(k===sel?0:k===preview.l?1:-1):-1;
 const show=idx>=0?g.hand.tile[idx]:v?.v,label=show===undefined?'':title(show);
 // Only visible edges of a physical tile receive an outline.
 const height=idx>=0?preview.h:(v?.h||0);
 const frontKey=[x,y+1].join(',');
 const frontHeight=previewCovers(frontKey)?preview.h:(b[frontKey]?.h||0);
 const edges=near(k).map(n=>idx>=0?!previewCovers(n):previewCovers(n)||b[n]?.id!==v?.id);
 const [east,south,west,north]=edges;
 const outline=show===undefined?'':[
  'border-width:'+ [north,east,south,west].map(edge=>edge?'2px':'0').join(' '),
  'border-radius:'+ [north&&west,north&&east,south&&east,south&&west].map(corner=>corner?'2px':'0').join(' '),
  '--left-edge:'+(west?'2px':'0px'), '--right-edge:'+(east?'2px':'0px'),
  '--south-edge:'+(south?'2px':'0px'), 'z-index:'+(2+height)
 ].join(';');

 const terrainLabel=label || t('空地','Empty ground');
 const occupant=man?' · '+nameOf(man.owner)+' '+roleName(man.role):'';
 const describe=k+' · '+terrainLabel+(height?' · '+t('第 '+height+' 層','Level '+height):'')+occupant;
 html+='<button data-k="'+k+'" aria-label="'+describe+'" title="'+describe+'" '+(active?'':'tabindex="-1"')+
  ' class="sq '+(show===undefined?'':'land '+cellClass(show))+(active?' legal':'')+(idx>=0||sel===k?' ghost':'')+
  (g.phase==='act'&&g.last&&[g.last.k,g.last.l].includes(k)?' recent':'')+'" style="--depth:'+(height*step)+'px;'+outline+'">'+
  frontFace(layers,k,height,frontHeight,step)+(show===undefined?'':art(show))+(height?'<span class="h">'+height+'</span>':'')+
  (man?'<span class="man" style="--ink-player:'+colors[man.owner]+'">'+(man.owner+1)+icon(man.role)+'</span>':'')+'</button>';
 }
 grid.innerHTML=html;
}
