'use strict';
// Процедурные карты. Клетка: f пол, w стена (индекс текстуры), b блок хода, c укрытие 0-2, o непрозрачно
function Rng(s){s=(s>>>0)||1;return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// свет из двери выхода: у каждого места свой
var DOORC={yard:[.56,.68,.86],factory:[.95,.62,.34],archive:[.9,.7,.42],hospital:[.56,.84,.76],metro:[.62,.72,.92],flat:[.95,.74,.44],final:[.74,.62,.86]};
var THEME={
 flat:{wall:'w_paper',fl:['f_parquet','f_lino','f_kitchen','f_parquet'],cor:'f_lino',amb:[.50,.48,.46],lamp:[1.05,.72,.38],paper:[.80,.78,.70],rooms:['bed','living','kitchen','study','paper']},
 yard:{wall:'w_panel',in:'w_brick',fl:['f_concrete','f_lino'],cor:'f_asphalt',amb:[.30,.38,.52],lamp:[1.1,.72,.34],paper:[.40,.47,.56],rooms:['shed','living','store']},
 archive:{wall:'w_archive',fl:['f_concrete','f_paving','f_parquet'],cor:'f_concrete',amb:[.10,.12,.15],lamp:[.9,.85,.7],paper:[.30,.31,.32],rooms:['archive','office','server','archive','store','lab']},
 factory:{wall:'w_factory',fl:['f_metal','f_paving','f_metal'],cor:'f_concrete',amb:[.40,.33,.27],lamp:[1.1,.66,.28],paper:[.60,.53,.43],rooms:['shop','shop','store','locker','press']},
 hospital:{wall:'w_hospital',fl:['f_hosp','f_marble','f_hosp'],cor:'f_hosp',amb:[.32,.42,.36],lamp:[.6,1,.78],paper:[.52,.60,.53],rooms:['ward','lab','office','ward','surgery','store']},
 metro:{wall:'w_metro',fl:['f_marble','f_paving','f_marble'],cor:'f_marble',amb:[.30,.32,.36],lamp:[1.1,.78,.42],paper:[.46,.48,.50],rooms:['platform','store','kassa','platform']},
 final:{wall:'w_paper',fl:['f_parquet','f_carpet','f_kitchen','f_lino'],cor:'f_parquet',amb:[.62,.60,.58],lamp:[1.0,.8,.5],paper:[.90,.88,.81],rooms:['bed','living','kitchen','study','paper','paper']}
};
// N — к северной стене, W — к западной (зеркально), C — центр, A — где угодно
var ROOM={
 bed:[['bed','W'],['wardrobe','N'],['floorlamp','A'],['chair','A'],['radiator','N'],['boxes','A']],
 living:[['sofa','N'],['tv','W'],['armchair','W'],['books','N'],['table','C'],['plant','A'],['floorlamp','A']],
 kitchen:[['fridge','N'],['stove','N'],['sink','N'],['table','C'],['chair','A'],['chair','A'],['radiator','W']],
 study:[['desk','N'],['officechair','A'],['books','W'],['books','N'],['boxes','A'],['floorlamp','A']],
 paper:[['sketchcube','A'],['sketchtall','A'],['sketchcube','C'],['pencils','A'],['inkpool','A']],
 shed:[['workbench','N'],['shelf','W'],['barrel','A'],['crate','A'],['tapes','A']],
 store:[['shelf','N'],['shelf','W'],['crate','A'],['crates','A'],['metalcrate','A'],['boxes','A'],['barrels','A']],
 archive:[['archive','N'],['archive','W'],['cabinet','N'],['cabinet','W'],['books','N'],['boxes','A'],['archive','C'],['cabinet','A']],
 office:[['desk','N'],['officechair','A'],['cabinet','W'],['cooler','A'],['desk','C'],['cabinet','N'],['plant','A']],
 server:[['server','N'],['server','N'],['server','W'],['server','W'],['terminal','N'],['reel','N'],['desk','C']],
 lab:[['labtable','N'],['labtable','C'],['reel','W'],['cabinet','N'],['cooler','A'],['officechair','A']],
 shop:[['machine','C'],['machine','C'],['conveyor','N'],['barrels','A'],['metalcrate','A'],['crate','A'],['generator','W'],['pipes','A']],
 press:[['press','C'],['tank','C'],['generator','N'],['pipes','A'],['barrel','A']],
 locker:[['locker','N'],['locker','W'],['subbench','C'],['trash','A'],['crate','A']],
 ward:[['gurney','N'],['gurney','N'],['cabinet','W'],['gurney','W'],['chair','A'],['radiator','N']],
 surgery:[['gurney','C'],['labtable','N'],['reel','W'],['cooler','A'],['server','N']],
 platform:[['column','G'],['subbench','C'],['subbench','C'],['trash','A'],['vending','N'],['schemeboard','N'],['rubble','A']],
 kassa:[['turnstile','A'],['turnstile','A'],['terminal','N'],['vending','N'],['desk','W'],['booth','A']]
};
var LAMP={floorlamp:[[1.2,.75,.36],4.5,1.4],lamppost:[[1.35,.80,.36],7,3.1],tv:[[.25,.75,.75],3,.7],server:[[.15,.5,.65],2.5,1],desk:[[.55,.6,.5],3.2,1],enlarger:[[1.3,.18,.10],5,1],terminal:[[1,.55,.12],3,1.2],generator:[[.7,.35,.15],2.5,.6],vending:[[.35,.9,.85],3.5,1],booth:[[.8,.5,.2],3,1.2],labtable:[[.3,.7,.7],3,1],reel:[[.6,.35,.2],2.2,1],kiosk:[[1.2,.75,.25],4,1.8],core:[[.4,1.3,1.5],6,.6],relay_on:[[1.4,.8,.25],7,1.3],machine:[[.5,.3,.12],2,1]};
var SEARCH={cabinet:1,wardrobe:1,fridge:1,locker:1,desk:1,archive:1,shelf:1,metalcrate:1,dumpster:1,workbench:1,server:.5,labtable:1,trash:.7,medcab:1,cardindex:1,foldercart:.7,monitor:.6,paperstack:.4};
function GMap(w,h,th){this.w=w;this.h=h;this.th=th;var n=w*h;this.f=new Array(n).fill(null);this.wl=new Array(n).fill(null);this.b=new Uint8Array(n);this.c=new Uint8Array(n);this.o=new Uint8Array(n);this.room=new Int16Array(n).fill(-1);this.keep=new Uint8Array(n);this.props=[];this.doors=[];this.wins={};this.rooms=[];this.units=[];this.lights=[];this.relays=[];this.decals=[];this.er=new Uint8Array(n);this.seen=new Uint8Array(n);this.dcol=null}
GMap.prototype={i:function(x,y){return y*this.w+x},in:function(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h},
 rect:function(x0,y0,x1,y1,f,wall){for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var i=this.i(x,y);if(x==x0||x==x1||y==y0||y==y1){if(wall)this.setW(x,y,wall)}else this.f[i]=f}},
 setW:function(x,y,t){var i=this.i(x,y);this.wl[i]=t;this.b[i]=1;this.o[i]=1;this.c[i]=2;if(!this.f[i])this.f[i]=this.th.cor},
 clrW:function(x,y,f){var i=this.i(x,y);this.wl[i]=null;this.b[i]=0;this.o[i]=0;this.c[i]=0;if(f)this.f[i]=f},
 door:function(x,y,ax,o){this.clrW(x,y);var d={x:x,y:y,ax:ax,open:0,t:0,o:1,wall:this.th.in||this.th.wall};for(var k in o||{})d[k]=o[k];this.doors.push(d);this.o[this.i(x,y)]=1;for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++)if(this.in(x+a,y+b))this.keep[this.i(x+a,y+b)]=1;return d},
 doorAt:function(x,y){for(var i=0;i<this.doors.length;i++)if(this.doors[i].x==x&&this.doors[i].y==y)return this.doors[i]},
 fits:function(n,x,y,fl){var p=ATL.props[n],w=fl?p[7]:p[6],d=fl?p[6]:p[7];for(var a=0;a<w;a++)for(var b=0;b<d;b++){if(!this.in(x+a,y+b))return 0;var i=this.i(x+a,y+b);if(this.b[i]||this.wl[i]||!this.f[i]||this.keep[i]||this.f[i]=='void')return 0}return 1},
 wallBy:function(x,y,w,d){for(var a=-1;a<=w;a++)for(var b=-1;b<=d;b++){if((a<0||a==w)==(b<0||b==d))continue;var X=x+a,Y=y+b;if(!this.in(X,Y)||this.wl[this.i(X,Y)]||!this.f[this.i(X,Y)])return 1}return 0},
 put:function(n,x,y,fl,o){var p=ATL.props[n],w=fl?p[7]:p[6],d=fl?p[6]:p[7],A={wardrobe:'sofa',cabinet:'boxes',locker:'subbench',fridge:'boxes',medcab:'optable',cardindex:'readdesk'}[n];
  // шкаф посреди комнаты не стоит: без стены рядом на его место встаёт другая мебель того же размера
  if(A&&!(o&&(o.goal||o.dev||o.act))&&!this.wallBy(x,y,w,d)){n=A;p=ATL.props[n]}
  // фонарь и дерево стоят на улице; в комнате вместо них торшер и растение в кадке
  if((n=='lamppost'||n=='tree'||n=='tree2')&&INDOOR[this.f[this.i(x,y)]]&&!(o&&(o.dev||o.goal))){n=n=='lamppost'?'floorlamp':'plant';p=ATL.props[n]}
  var h=p[8],q={n:n,x:x,y:y,w:w,d:d,h:h,fl:!!fl,cx:x+(w-1)/2,cy:y+(d-1)/2};for(var k in o||{})q[k]=o[k];if(!q.flat)for(var a=0;a<w;a++)for(var b=0;b<d;b++){var i=this.i(x+a,y+b);this.b[i]=1;this.c[i]=h;if(h==2&&w*d>1&&n!='schemeboard'&&n!='press')this.o[i]=1}
  this.props.push(q);var L=LAMP[n];if(L&&!(this.nolight&&n!='relay_on'&&n!='core'))this.lights.push({x:q.cx,y:q.cy,c:L[0],r:L[1],z:L[2],p:q,fk:(n=='tv'||n=='lamppost')?1:0});return q},
 rem:function(q){if(this.props.indexOf(q)<0)return;for(var a=0;a<q.w;a++)for(var b=0;b<q.d;b++){var i=this.i(q.x+a,q.y+b);this.b[i]=0;this.c[i]=0;this.o[i]=0}this.props.splice(this.props.indexOf(q),1);this.lights=this.lights.filter(function(l){return l.p!==q})},
 bfs:function(sx,sy){var D=new Int16Array(this.w*this.h).fill(-1),Q=[[sx,sy]];D[this.i(sx,sy)]=0;for(var k=0;k<Q.length;k++){var c=Q[k],d=D[this.i(c[0],c[1])];for(var a=0;a<4;a++){var x=c[0]+[1,-1,0,0][a],y=c[1]+[0,0,1,-1][a];if(!this.in(x,y))continue;var i=this.i(x,y);if(D[i]>=0||this.b[i]||!this.f[i]||this.f[i]=='void')continue;D[i]=d+1;Q.push([x,y])}}return D}};
var INDOOR={f_lino:1,f_parquet:1,f_kitchen:1,f_carpet:1,f_hosp:1};
function pick(r,a){return a[r()*a.length|0]}
function furnish(M,rm,r,dens){var L=ROOM[rm.type]||[],x0=rm.x0,y0=rm.y0,x1=rm.x1,y1=rm.y1,area=(x1-x0+1)*(y1-y0+1),n=0,max=Math.max(2,area*(dens||.21));
 var pass=area>60?2:1;for(var ps=0;ps<pass;ps++)L.forEach(function(e){if(n>=max)return;if(ps&&r()<.35)return;for(var t=0;t<14;t++){var x,y,fl=0,p=ATL.props[e[0]];
   if(e[1]=='N'){x=x0+(r()*(x1-x0+1)|0);y=y0}else if(e[1]=='W'){x=x0;y=y0+(r()*(y1-y0+1)|0);fl=1}else if(e[1]=='C'){x=x0+1+(r()*Math.max(1,x1-x0-1)|0);y=y0+1+(r()*Math.max(1,y1-y0-1)|0);fl=r()<.5}else if(e[1]=='G'){for(var gx=x0+2;gx<x1-1;gx+=4)for(var gy=y0+2;gy<y1-1;gy+=4)if(M.fits(e[0],gx,gy)){M.put(e[0],gx,gy);n++}return}else{x=x0+(r()*(x1-x0+1)|0);y=y0+(r()*(y1-y0+1)|0);fl=r()<.5}
   if((e[1]=='N'||e[1]=='W')&&!M.wl[M.i(e[1]=='N'?x:x-1,e[1]=='N'?y-1:y)])continue;
   if(!M.fits(e[0],x,y,fl))continue;var w=fl?p[7]:p[6],d=fl?p[6]:p[7];if(x+w-1>x1||y+d-1>y1)continue;
   // не замыкать проход: для «центральных» вокруг должно быть свободно
   if(e[1]=='C'||e[1]=='A'){var bad=0;for(var a=-1;a<=w;a++)for(var b=-1;b<=d;b++){if(M.in(x+a,y+b)&&M.b[M.i(x+a,y+b)])bad++}if(bad>(e[1]=='C'?1:3))continue}
   M.put(e[0],x,y,fl);n++;break}})}
function bsp(M,x0,y0,x1,y1,min,r,wall){ // комнаты с общими стенами
 var rooms=[];(function sp(a,b,c,d,dep){var w=c-a,h=d-b;if((w<min*2+1&&h<min*2+1)||(dep>2&&r()<.12)){rooms.push({x0:a+1,y0:b+1,x1:c-1,y1:d-1});return}
  if(w>h?w>=min*2+1:h<min*2+1){var k=a+min+(r()*(w-min*2+1)|0);for(var y=b;y<=d;y++)M.setW(k,y,wall);sp(a,b,k,d,dep+1);sp(k,b,c,d,dep+1)}else{var k2=b+min+(r()*(h-min*2+1)|0);for(var x=a;x<=c;x++)M.setW(x,k2,wall);sp(a,b,c,k2,dep+1);sp(a,k2,c,d,dep+1)}})(x0,y0,x1,y1,0);return rooms}
function link(M,rooms,r,loops){ // двери между соседями
 var E=[];for(var i=0;i<rooms.length;i++)for(var j=i+1;j<rooms.length;j++){var a=rooms[i],b=rooms[j],o0,o1;
  if(a.x1+2==b.x0||b.x1+2==a.x0){o0=Math.max(a.y0,b.y0);o1=Math.min(a.y1,b.y1);if(o1-o0>=1)E.push([i,j,'x',(a.x1+2==b.x0?a.x1:b.x1)+1,o0,o1])}
  if(a.y1+2==b.y0||b.y1+2==a.y0){o0=Math.max(a.x0,b.x0);o1=Math.min(a.x1,b.x1);if(o1-o0>=1)E.push([i,j,'y',(a.y1+2==b.y0?a.y1:b.y1)+1,o0,o1])}}
 E.sort(function(){return r()-.5});var g=rooms.map(function(_,i){return i});function rt(i){while(g[i]!=i)i=g[i];return i}
 E.forEach(function(e){var a=rt(e[0]),b=rt(e[1]);if(a==b&&r()>loops)return;g[a]=b;var k=e[4]+(r()*(e[5]-e[4]+1)|0);if(e[2]=='x')M.door(e[3],k,'y',{});else M.door(k,e[3],'x',{})})}
function windows(M,r,p){for(var y=1;y<M.h-1;y++)for(var x=1;x<M.w-1;x++){var i=M.i(x,y);if(!M.wl[i]||r()>p)continue;var hx=M.wl[i-1]&&M.wl[i+1]&&!M.wl[i-M.w]&&!M.wl[i+M.w],hy=M.wl[i-M.w]&&M.wl[i+M.w]&&!M.wl[i-1]&&!M.wl[i+1];if((hx||hy)&&(x+y)%2==0){M.wins[i]=hx?'x':'y';M.o[i]=0;M.c[i]=1}}}
function decor(M,r,n){for(var k=0;k<n;k++){var x=r()*M.w|0,y=r()*M.h|0,i=M.i(x,y);if(M.f[i]&&!M.wl[i])M.decals.push({x:x+r()-.5,y:y+r()-.5,t:pick(r,['ink','crack','page','line','line','smudge']),s:.4+r()*.9,a:r()*6.28})}}
function genMap(c,seed){for(var t=0;t<60;t++){var M=genTry(c,seed+t*7919);if(M)return M}throw Error('карта не собралась: '+c.id)}
function genTry(c,seed){var r=Rng(seed),th=THEME[c.theme],W=c.size||36,H=c.size||36,M;
 if(c.theme=='flat'){W=c.id=='r'?32:22;H=c.id=='r'?28:16}if(c.theme=='final'){W=32;H=30}
 M=new GMap(W,H,th);M.rnd=r;M.nolight=c.rule=='dark';M.rule=c.rule;if(c.rule=='wind')M.wdir=WDIR[seed%4];M.c0=c;M.seed=seed;
 if(c.theme=='yard'){
  var x,y;for(y=1;y<H-1;y++)for(x=1;x<W-1;x++){var dc=Math.hypot(x-W/2,y-H/2)+Math.sin(x*.7)*1.2+Math.cos(y*.6)*1.2;M.f[M.i(x,y)]=dc<11?'f_grass':(dc<12.5?'f_dirt':'f_asphalt')}
  for(x=0;x<W;x++){M.setW(x,1,'w_panel')}for(y=1;y<H;y++)M.setW(1,y,'w_panel');for(y=0;y<H;y++)M.f[M.i(0,y)]=null;for(x=0;x<W;x++)M.f[M.i(x,0)]=null;
  for(y=0;y<H;y++){M.b[M.i(W-1,y)]=1;M.b[M.i(0,y)]=1}for(x=0;x<W;x++){M.b[M.i(x,H-1)]=1;M.b[M.i(x,0)]=1}
  var spots=[[4,4],[W-14,3],[3,H-13],[W-14,H-13]].sort(function(){return r()-.5}).slice(0,3+(r()<.4?1:0));
  spots.forEach(function(s,k){var bw=8+(r()*4|0),bh=7+(r()*3|0),a=s[0],b=s[1];if(a+bw>W-2)bw=W-2-a;if(b+bh>H-2)bh=H-2-b;M.rect(a,b,a+bw,b+bh,pick(r,th.fl),'w_brick');var rs=bsp(M,a,b,a+bw,b+bh,3,r,'w_brick');link(M,rs,r,.2);rs.forEach(function(q){q.b=k;q.type=pick(r,th.rooms);M.rooms.push(q);for(var y=q.y0;y<=q.y1;y++)for(var x=q.x0;x<=q.x1;x++)M.f[M.i(x,y)]=th.fl[k%2]});
   // наружные двери — по две
   var dn=0;for(var t=0;t<40&&dn<2;t++){var sd=r()*4|0,dx,dy,ax;if(sd<2){dx=a+1+(r()*(bw-1)|0);dy=sd?b:b+bh;ax='x'}else{dy=b+1+(r()*(bh-1)|0);dx=sd==2?a:a+bw;ax='y'}var i=M.i(dx,dy),A=ax=='x'?[i-W,i+W]:[i-1,i+1];if(!M.wl[i]||M.wl[A[0]]||M.wl[A[1]]||M.b[A[0]]||M.b[A[1]]||!M.f[A[0]]||!M.f[A[1]])continue;M.door(dx,dy,ax,{});dn++}});
  windows(M,r,.35);
  M.start={x:W>>1,y:H-4};var pr=[['swing',1],['swing',1],['bench',3],['tree',4],['tree2',4],['lamppost',4],['garage',2],['kiosk',1],['dumpster',2],['concblock',3],['trash',2],['hydrant',1],['booth',1],['barrel',2],['rubble',2]];M.keep[M.i(M.start.x,M.start.y)]=1;
  pr.forEach(function(p){for(var k=0;k<p[1];k++)for(var t=0;t<30;t++){var x=3+(r()*(W-6)|0),y=3+(r()*(H-6)|0),fl=r()<.5,ok=M.fits(p[0],x,y,fl),i=M.i(x,y);if(!ok||M.inRoom(x,y))continue;if((p[0][0]=='s'||p[0]=='tree'||p[0]=='tree2')!=(M.f[i]!='f_asphalt'))continue;var q=ATL.props[p[0]],bad=0;for(var a=-1;a<=(fl?q[7]:q[6]);a++)for(var b=-1;b<=(fl?q[6]:q[7]);b++)if(M.in(x+a,y+b)&&M.b[M.i(x+a,y+b)])bad++;if(bad)continue;M.put(p[0],x,y,fl);break}});
 }else{
  M.rect(0,0,W-1,H-1,th.cor,th.wall);var rs;
  if(c.theme=='flat'||c.theme=='final')rs=bsp(M,0,0,W-1,H-1,c.theme=='final'?6:4,r,th.wall);
  else if(c.theme=='archive'||c.theme=='hospital'){ // крест коридоров
   var cy=H/2-1+(r()*4-2|0),cx=W/2-1+(r()*6-3|0);var parts=[[0,0,cx,cy],[cx+3,0,W-1,cy],[0,cy+3,cx,H-1],[cx+3,cy+3,W-1,H-1]];rs=[];
   parts.forEach(function(p){for(var x=p[0];x<=p[2];x++){M.setW(x,p[1],th.wall);M.setW(x,p[3],th.wall)}for(var y=p[1];y<=p[3];y++){M.setW(p[0],y,th.wall);M.setW(p[2],y,th.wall)}rs=rs.concat(bsp(M,p[0],p[1],p[2],p[3],5,r,th.wall))});
   rs.push({x0:1,y0:cy+1,x1:W-2,y1:cy+2,cor:1},{x0:cx+1,y0:1,x1:cx+2,y1:cy,cor:1},{x0:cx+1,y0:cy+3,x1:cx+2,y1:H-2,cor:1});
   for(var q=1;q<W-1;q++)for(var z=1;z<3;z++)M.clrW(q,cy+z,th.cor);for(q=1;q<H-1;q++)for(z=1;z<3;z++)M.clrW(cx+z,q,th.cor)
  }else rs=bsp(M,0,0,W-1,H-1,c.theme=='metro'?8:8,r,th.wall);
  var link1=rs;if(rs.length>2&&(c.theme=='archive'||c.theme=='hospital')){link(M,rs,r,.18)}else link(M,rs,r,.35);
  rs.forEach(function(q){q.type=q.cor?null:pick(r,th.rooms);M.rooms.push(q);var f=q.cor?th.cor:(q.type=='kitchen'?'f_kitchen':q.type=='bed'?'f_parquet':pick(r,th.fl));for(var y=q.y0;y<=q.y1;y++)for(var x=q.x0;x<=q.x1;x++)if(!M.wl[M.i(x,y)])M.f[M.i(x,y)]=f});
  windows(M,r,.10);var s=rs.filter(function(q){return !q.cor}).sort(function(a,b){return(b.x0+b.y0)-(a.x0+a.y0)})[0];s.start=1;s.type=th.rooms[0];for(var y0=s.y0;y0<=s.y1;y0++)for(var x0=s.x0;x0<=s.x1;x0++)if(!M.wl[M.i(x0,y0)])M.f[M.i(x0,y0)]=th.fl[0];M.start={x:Math.min(s.x1,s.x0+2),y:Math.min(s.y1,s.y0+2)};M.sr=s;
  for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++)M.keep[M.i(M.start.x+a,M.start.y+b)]=1
 }
 M.rooms.forEach(function(q,k){q.i=k;for(var y=q.y0;y<=q.y1;y++)for(var x=q.x0;x<=q.x1;x++)M.room[M.i(x,y)]=k});
 if(c.setup&&c.setup(M,r)===false)return null;
 M.rooms.forEach(function(q){if(q.type&&!q.start)furnish(M,q,r);if(q.start&&q.type)furnish(M,q,r,.17)});
 // самая дальняя комната — цель
 var D=M.bfs(M.start.x,M.start.y),far=M.rooms.filter(function(q){return !q.cor&&!q.start}).map(function(q){var best=null,m=-1;for(var y=q.y0;y<=q.y1;y++)for(var x=q.x0;x<=q.x1;x++){var i=M.i(x,y),d=D[i];if(d>m&&!M.keep[i]){m=d;best=[x,y]}}q.d=m;q.p=best;return q}).filter(function(q){return q.d>0}).sort(function(a,b){return b.d-a.d});
 if(far.length<(c.theme=='flat'?2:4))return null;
 var tot=0,rch=0;M.rooms.forEach(function(q){for(var y=q.y0;y<=q.y1;y++)for(var x=q.x0;x<=q.x1;x++){var i=M.i(x,y);if(!M.b[i]){tot++;if(D[i]>=0)rch++}}});if(rch<tot*.93)return null;
 M.goalRoom=far[0];M.far=far;
 function free(q,md){for(var t=0;t<50;t++){var x=q.x0+(r()*(q.x1-q.x0+1)|0),y=q.y0+(r()*(q.y1-q.y0+1)|0),i=M.i(x,y);if(!M.b[i]&&!M.keep[i]&&D[i]>(md||0)&&!M.occ(x,y))return[x,y]}return null}
 M.free=free;M.D=D;M.spot=function(k,md){var n=far.length;for(var m=md;m>=0;m-=2)for(var t=0;t<n;t++){var p=free(far[(k+t)%n],m);if(p&&!(window.unitAt&&M.units.some(function(u){return u.x==p[0]&&u.y==p[1]&&!u.dead})))return p}return null};
 var at=M.exitAt(),ex=M.put('doorexit',at.x,at.y,0,{flat:1,exit:1,id:'start'});M.gateAt(ex);M.lights.push({x:at.x,y:at.y,c:DOORC[c.theme]||[.72,.66,.55],r:5,z:1});
 if(c.goal){var gp=c.id=='t0'?'table':(c.id=='c3'?'core':(c.id=='c2'?'safe':'chest')),p=far[0].p;var bl=M.b[M.i(p[0],p[1])];if(bl)return null;M.goal=M.put(gp,p[0],p[1],0,{goal:c.goal,hl:1});M.lights.push({x:p[0],y:p[1],c:[1.1,.8,.4],r:3.5,z:.8})}
 // ретрансляторы
 var rn=c.relays==null?1:c.relays,step=Math.max(1,(far.length-1)/(rn+1));for(var k=1;k<=rn;k++){var q=far[Math.min(far.length-1,Math.round(k*step))],p2=free(q,4);if(!p2){q=far[k]||far[0];p2=free(q,2);if(!p2)return null}M.relays.push(M.put('relay_off',p2[0],p2[1],0,{relay:1}))}
 // тайники
 var ln=c.theme=='flat'?1:(c.loot||6);for(k=0;k<ln;k++){var q3=far[(k*1.7|0)%far.length],p3=free(q3,3);if(p3)M.put(k%4==3?'safe':(k%3==2?'bagdrop':'chest'),p3[0],p3[1],0,{loot:1+(q3.d>30?1:0),safe:k%4==3,hl:c.id=='t0'?1:0})}
 M.props.forEach(function(q){if(SEARCH[q.n]&&!q.goal&&!q.loot&&r()<.45*SEARCH[q.n])q.srch=1});
 // враги
 var en=(c.en||[]).slice();en.forEach(function(k,j){var q=(c.guard==k&&!M.grd)?(M.grd=1,far[0]):far[Math.min(far.length-1,(j*far.length/en.length)|0)],p=free(q,c.theme=='flat'?5:9);for(var tr=0;!p&&tr<14;tr++){q=pick(r,far);p=free(q,tr<8?8:4)}if(p)M.units.push({k:k,x:p[0],y:p[1],guard:c.guard==k})});
 for(k=0;k<(c.fakes||0);k++){var q5=pick(r,far),p5=free(q5,8);if(p5)M.units.push({k:pick(r,['nabrosok','nabrosok','skrepka']),x:p5[0],y:p5[1],fake:1})}
 if(c.rule=='lie'){var fr=far.slice(1,7).sort(function(){return r()-.5}),pp=[];fr.forEach(function(q){var p=free(q,4);if(p&&pp.length<4)pp.push(p)});for(k=0;k+1<pp.length;k+=2){var A=M.put('doorexit',pp[k][0],pp[k][1],0,{flat:1,warp:pp[k+1]}),B=M.put('doorexit',pp[k+1][0],pp[k+1][1],0,{flat:1,warp:pp[k]});M.keep[M.i(A.x,A.y)]=M.keep[M.i(B.x,B.y)]=1}}
 decor(M,r,c.theme=='flat'?14:70);
 // порядок стирания: дальние от входа — первыми
 var ord=[];for(k=0;k<W*H;k++)if(M.f[k]){var X=k%W,Y=k/W|0;ord.push([Math.hypot(X-M.start.x,Y-M.start.y)+Math.sin(X*.8)*2+Math.cos(Y*.9+X*.3)*2+r()*1.5,k])}ord.sort(function(a,b){return b[0]-a[0]});M.ord=ord.map(function(o){return o[1]});
 if(c.after&&c.after(M,r,far,free)===false)return null;
 D=M.bfs(M.start.x,M.start.y);var ok=true;M.props.forEach(function(q){if(q.goal||q.relay||q.must){var g=false;for(var a=-1;a<=q.w;a++)for(var b=-1;b<=q.d;b++)if(M.in(q.x+a,q.y+b)&&D[M.i(q.x+a,q.y+b)]>=0)g=true;if(!g)ok=false}});if(!ok)return null;
 // обстановка не должна запечатать комнату
 for(k=0;k<far.length;k++){var fq=far[k],op=false;for(var fy=fq.y0;fy<=fq.y1&&!op;fy++)for(var fx=fq.x0;fx<=fq.x1;fx++)if(D[M.i(fx,fy)]>=0){op=true;break}if(!op)return null}if(c.id=='fin'&&!free(far[0],3))return null;
 M.props.filter(function(q){if(!q.loot)return false;for(var a=-1;a<=q.w;a++)for(var b=-1;b<=q.d;b++)if(M.in(q.x+a,q.y+b)&&D[M.i(q.x+a,q.y+b)]>=0)return false;return true}).forEach(function(q){q.loot=0;q.safe=0});
 M.units.forEach(function(u){for(var t=0;t<30&&!(D[M.i(u.x,u.y)]>=0);t++){var q=free(pick(r,far),8);if(q){u.x=q[0];u.y=q[1]}}});M.units=M.units.filter(function(u){return D[M.i(u.x,u.y)]>=0});return M}
// выход не стоит посреди пустого места: за спиной героя, калиткой в своём куске стенки
GMap.prototype.exitAt=function(){var s=this.start,i=this.i(s.x,s.y-1);return this.f[i]&&this.f[i]!='void'&&!this.b[i]&&!this.wl[i]&&!this.doorAt(s.x,s.y-1)&&!this.occ(s.x,s.y-1)?{x:s.x,y:s.y-1}:{x:s.x,y:s.y}};
GMap.prototype.gateAt=function(e){var M=this,y=e.y;if(e.y==M.start.y)return;var r=M.rooms[M.room[M.i(e.x,y)]],t=r&&r.type!='yard'?M.th.in||M.th.wall:'w_brick';M.gatew={};M.gatex=M.i(e.x,y);
 var count=function(){return M.bfs(M.start.x,M.start.y).filter(function(d){return d>=0}).length};
 [-1,1].forEach(function(s){for(var k=1;k<=2;k++){var x=e.x+s*k,i=M.i(x,y);if(!M.in(x,y)||!M.f[i]||M.f[i]=='void'||M.b[i]||M.wl[i]||M.doorAt(x,y)||M.units.some(function(u){return u.x==x&&u.y==y}))break;
  var n=count(),old=[M.b[i],M.o[i],M.c[i]];M.setW(x,y,t);M.gatew[i]=1;if(count()<n-1){delete M.gatew[i];M.wl[i]=null;M.b[i]=old[0];M.o[i]=old[1];M.c[i]=old[2];break}}})};
GMap.prototype.inRoom=function(x,y){return this.rooms.some(function(q){return x>=q.x0-1&&x<=q.x1+1&&y>=q.y0-1&&y<=q.y1+1})};
GMap.prototype.occ=function(x,y){return this.units.some(function(u){return u.x==x&&u.y==y})};
// дом: коммуналка на одном этаже
var BASEMAP=[
'##########################',
'#.......#........#.......#',
'#.......#........#.......#',
'#.......#........#.......#',
'#.......#........#.......#',
'#.......#........#.......#',
'####D########D######D#####',
'#........................#',
'#........................#',
'#........................#',
'###D#########D######D#####',
'#........#.......#.......#',
'#........#.......#.......#',
'#........#.......#.......#',
'#........#.......#.......#',
'#........#.......#.......#',
'##########################'];
function genBase(){var W=26,H=17,th=THEME.flat,M=new GMap(W,H,th),x,y;M.base=1;M.rule='none';M.rnd=Rng(5);
 for(y=0;y<H;y++)for(x=0;x<W;x++){var c=BASEMAP[y][x];M.f[M.i(x,y)]=y>=7&&y<=9?'f_lino':(y<6?(x<8?'f_parquet':x<17?'f_metal':'f_concrete'):(x<9?'f_kitchen':x<17?'f_concrete':'f_marble'));if(c=='#')M.setW(x,y,y>=6&&y<=10?'w_stair':(y<6&&x>17?'w_brick':(y>10&&x>17?'w_ortos':(y<6&&x>8&&x<17?'w_archive':'w_paper'))))}
 for(y=0;y<H;y++)for(x=0;x<W;x++)if(BASEMAP[y][x]=='D'){var d=M.door(x,y,'x',{open:1,t:1,o:0,wall:'w_stair'});M.o[M.i(x,y)]=0}
 [[1,1,7,5,'Комната Глеба'],[9,1,16,5,'Мастерская Аси'],[18,1,24,5,'Лавка Тихона'],[1,11,8,15,'Кухня'],[10,11,16,15,'Фотолаборатория'],[18,11,24,15,'Пункт «Ортос»'],[1,7,24,9,'Коридор']].forEach(function(q,i){var o={x0:q[0],y0:q[1],x1:q[2],y1:q[3],n:q[4],i:i};M.rooms.push(o);for(y=o.y0;y<=o.y1;y++)for(x=o.x0;x<=o.x1;x++)M.room[M.i(x,y)]=i});
 var P=function(n,x,y,f,o){return M.put(n,x,y,f,o)};
 P('bed',1,1,1,{act:'sleep',lb:'Кровать: отдохнуть'});P('wardrobe',4,1,0,{act:'stash',lb:'Шкаф с вещами'});P('books',6,1,0);P('table',5,4);P('chair',6,4);P('floorlamp',3,1);P('radiator',1,5,1);P('boxes',1,3);
 P('workbench',9,1,0,{act:'bench',lb:'Верстак: собрать и разобрать'});P('server',12,1);P('server',13,1);P('desk',14,1);P('shelf',9,3,1);P('crate',16,5);P('metalcrate',15,5);P('officechair',14,2);P('floorlamp',16,1);
 P('shelf',18,1,0);P('shelf',20,1,0);P('locker',22,1,0);P('table2',20,3,0,{act:'shop',lb:'Прилавок'});P('crates',24,4);P('barrel',18,5);P('floorlamp',24,1);P('metalcrate',24,5);
 P('fridge',1,11);P('stove',2,11);P('sink',4,11);P('table2',4,13);P('chair',4,14);P('chair',5,12);P('sofa',7,11,1);P('tv',8,15);P('plant',8,13);P('radiator',1,14,1);P('floorlamp',1,15);
 P('enlarger',10,11,0,{act:'fix',lb:'Увеличитель: проявить вещи'});P('books',14,11);P('cabinet',16,11);P('tapes',10,15);P('shelf',10,13,1);P('archive',15,15);
 P('desk',20,12,0,{act:'imp',lb:'Терминал «Ортоса»: импланты'});P('server',18,11);P('gurney',22,14);P('reel',24,11);P('cooler',18,15);P('cabinet',23,11);
 P('doorexit',1,8,1,{flat:1,act:'board',lb:'Дверь 47: вылазки',d47:1});P('lamppost',24,9);M.props.forEach(function(q){if(q.n=='lamppost')q.hide=1});M.rem(M.props.filter(function(q){return q.hide})[0]);
 P('radiator',11,7);P('boxes',24,7);P('bench',15,7);P('plant',19,7);P('trash',24,9);
 M.lights.push({x:4,y:8,c:[1,.75,.42],r:7,z:2},{x:12,y:8,c:[1,.75,.42],r:7,z:2},{x:20,y:8,c:[1,.75,.42],r:7,z:2},{x:1,y:8,c:[1.3,1.25,1.1],r:5,z:1,fk:1},{x:5,y:13,c:[1,.8,.5],r:6,z:2},{x:21,y:13,c:[.7,.9,1],r:6,z:2},{x:12,y:3,c:[.8,.8,.7],r:6,z:2},{x:21,y:3,c:[1,.7,.35],r:6,z:2},{x:13,y:13,c:[1.2,.16,.09],r:6,z:2},{x:4,y:3,c:[1,.72,.4],r:5,z:2});
 for(x=0;x<W;x++)if((x%4)==2&&!M.wl[M.i(x,0)]==false){M.wins[M.i(x,0)]='x'}
 M.start={x:3,y:8};M.D=M.bfs(3,8);return M}
