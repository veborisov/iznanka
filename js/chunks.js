'use strict';
// ================= СЛУЧАЙНЫЕ СЛОИ ИЗ КУСКОВ =================
// Кусок 11×11, проход в середине каждой стороны. Знаки как в levels.js, плюс:
// o низкое укрытие, O высокая помеха, ww длинное укрытие, tt стеллаж (можно повалить), b бочка, x приманка, V рычаг и Z груз (только при слабой гравитации), G место цели, $ добыча
var CHUNK={
 plaza:{o:1,m:['...........','.ww.....ww.','...........','...o.O.o...','...........','..O..G..O..','...........','...o.O.o...','...........','.ww..$..ww.','...........']},
 waste:{o:1,m:[':::::::,,,,','::Z:::::,O,','::::ww::::,',':o:::::::::','::::!!::::o',':::!!!::G::','::::!:::::,',',:::::::ww,',',,:b:::::::',',O,::::o:$:',',,,::::::::']},
 garages:{o:1,m:['...........','.HHHH.HHHL.','.HHHL.HHHH.','.HH$H^HHHH.','.HHHH.HLHH.','...........','.o..~~~..o.','.HHHH.HHHH.','.HLHH^HHGH.','.HHHH.LHHH.','...........']},
 park:{o:1,m:[',,,,,.,,,,,',',O,,,.,,,O,',',,,,,.,ww,,',',,ww,.,,,,,',',,,,...,,x,','.....G.....',',,,,...,,,,',',o,,,.,,,O,',',,,,,.,ww,,',',O,$,.,,,,,',',,,,,.,,,,,']},
 road:{o:1,m:[',,,.....,,,',',O,.....,O,',',,,..~..,,,','...o.....ww','...........','ww..G.....o','...........','...b...~...',',,,.....,,,',',$,.....,O,',',,,.....,,,']},
 ravine:{o:1,m:[':::::::::::',':o::::::ww:','::::Z::::::','!!!:::!!!!!',':::::::::::','::ww:G::o::',':::::::::::','!!!!!:::!!!','::::::Z::::',':ww::::::$:',':::::::::::']},
 stacks2:{o:1,m:['...........','.Oo.....ww.','.o...Z...O.','.....ww....','..Z.....o..','..o..G.....','.......Z...','.ww..O...o.','....b......','.O..$...ww.','...........']},
 tower:{o:1,m:['...........','.o.......o.','...^HHH....','...HHHHH.w.','.w.HHGHH.w.','.w.HHHHH...','...HHLHH...','....HHH^...','.b.......o.','....ww...$.','...........']},
 ruins:{o:1,m:['...........','.%%%.%%%%..','.%....$.%..','.%.ww...%..','.......b...','.%..G......','.%......%~.','.%%.%%&%%~.','..~....~...','.ww...o....','...........']},
 rooms4:{m:['%%%%%+%%%%%','%____._.__%','%_ww_%__o_%','%____%____%','%%+%%%%%+%%','+.........+','%%%+%%%+%%%','%____%____%','%_$o_%_G__%','%____+__ww%','%%%%%+%%%%%']},
 hall:{m:['%%%%%+%%%%%','%.........%','%.O.ww..O.%','%.........%','%..o...tt.%','+....G....+','%.tt...o..%','%.........%','%.O..ww.O.%','%$........%','%%%%%+%%%%%']},
 stack:{m:['%%%%%+%%%%%','%.........%','%.tt.w.tt.%','%....w....%','%.ww...tt.%','+.........+','%.tt...ww.%','%....G....%','%.ww.w.tt.%','%....w...$%','%%%%%+%%%%%']},
 vault:{m:['%%%%%+%%%%%','%.........%','%.%%%&%%%.%','%.%_____%.%','%.%_o_$_%.%','+.&__G__+.+','%.%_____%.%','%.%_o_w_%.%','%.%%%%%w%.%','%b........%','%%%%%+%%%%%']},
 gallery:{m:['%%%%%+%%%%%','%^HHH^HHH^%','%.........%','%.O.....O.%','%...ww....%','+....G....+','%....o....%','%.O.....O.%','%......ww.%','%^HHL^HHH^%','%%%%%+%%%%%']},
 court:{m:['%%%%%+%%%%%','%___+,,,,,%','%_o_%,O,,,%','%___%,,,ww%','%%&%%,,,,,%','+,,,,,G,,,+','%,,,,,,%+%%','%,ww,,,%__%','%,,,O,,%_$%','%,,,,,,%__%','%%%%%+%%%%%']}
};
// вещи по теме: низкие, длинные, высокие, пол крыши
var CSET={yard:[['crate','boxes','trash','barrels'],['concblock','bench','dumpster'],['tree','lamppost'],.95],
 factory:[['metalcrate','crate','barrels'],['generator','pipes','workbench'],['column'],.6],
 archive:[['cabinet','boxes','safe','foldercart','ladder'],['shelf','readdesk','books','cardindex'],['column'],.3],
 xcopy:[['paperstack','mimeo','boxes','cabinet'],['copier','plotter','copier','shelf'],['column'],.3],
 hospital:[['cooler','sink','monitor','wheelchair','ivstand'],['labtable','gurney','screen','optable','medcab'],['column'],.35],
 metro:[['turnstile','trash','boxes'],['subbench','concblock','pipes'],['column'],.45],
 flat:[['armchair','tv','boxes'],['sofa','desk','wardrobe'],['column'],.25],
 final:[['sketchcube','crate','boxes'],['sofa','concblock','desk'],['column'],.45]};
// любимые куски места: берутся первыми, остальные реже; в коммуналке улицы нет, только двор дома
var CLOVE={yard:'plaza park garages road court ruins',factory:'stacks2 tower waste hall stack rooms4',archive:'park plaza ruins stack vault hall',hospital:'park plaza road rooms4 gallery court',metro:'road tower stacks2 gallery hall vault',flat:'park plaza ruins rooms4 court gallery',final:'ruins ravine tower vault gallery court',
 xcopy:'plaza ruins tower stack hall vault',xcold:'waste ravine tower rooms4 hall gallery',xthin:'ravine ruins waste gallery vault court',xmetro:'road ravine tower hall gallery vault',xlate:'garages stacks2 waste hall stack rooms4'},CONLY={flat:/^(park|plaza|ruins)$/};
var CBASE={xmetro:'metro',xcold:'hospital',xcopy:'archive',xthin:'final',xlate:'factory'};
function chTurn(m,k,f){var A=m.map(function(s){return s.split('')});for(;k--;)A=A[0].map(function(_,x){return A.map(function(q){return q[x]}).reverse()});if(f)A=A.map(function(q){return q.slice().reverse()});return A}
// очертания слоя: 1 — кусок есть, 0 — пусто. Поворачиваются и отражаются, поэтому подряд одинаковых почти не бывает
var CFORM=[['11/11','110/011','111/010','10/11/01'],
 ['111/111','110/111/010','1110/0111','100/110/111','1111/1001','011/110/110'],
 ['111/111/111','110/111/011','101/111/101','111/101/111','111/100/111','1100/1111/0011','0110/1111/0110','1111/1001/1001','1110/0111/0011']];
function chForm(r,k){var L=CFORM[k],F=chTurn(L[r()*L.length|0].split('/'),r()*4|0,r()<.5);return F}
function chMap(c,seed){var r=Rng(seed),S=CSET[c.theme]||CSET[CBASE[c.theme]]||CSET.yard,small=c.theme=='flat',F=chForm(r,small?0:c.lvl>2||c.size>32||!c.lvl?2:1),CX=F[0].length,CY=F.length,W=CX*11+2,H=CY*11+2,g=[],x,y,i;
 for(y=0;y<H;y++){g.push([]);for(x=0;x<W;x++)g[y].push(' ')}
 var op=[],inn=[],k;for(k in CHUNK)if(!CHUNK[k].o||!CONLY[c.theme]||CONLY[c.theme].test(k))(CHUNK[k].o?op:inn).push(k);function sh(a){for(var i=a.length;i>1;){var j=r()*i--|0,t=a[i];a[i]=a[j];a[j]=t}return a}sh(op);sh(inn);var lv=(CLOVE[c.theme]||'').split(' ');[op,inn].forEach(function(a){var z={};a.forEach(function(k){z[k]=r()+(lv.indexOf(k)<0?.6:0)+((c.av||[]).indexOf(k)<0?0:1.7)});a.sort(function(p,q){return z[p]-z[q]})});
 var C=[],at={};for(y=0;y<CY;y++)for(x=0;x<CX;x++)if(F[y][x]=='1'){at[y*CX+x]=C.length;C.push([x,y])}
 // вход внизу, цель в одном из самых дальних кусков
 var n=C.length,low=C.filter(function(q){return q[1]==CY-1}),sq=low[r()*low.length|0],start=at[sq[1]*CX+sq[0]],D=[],Q=[start];D[start]=0;for(i=0;i<Q.length;i++){var q=C[Q[i]];[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var X=q[0]+d[0],j=X<0||X>=CX?null:at[(q[1]+d[1])*CX+X];if(j!=null&&D[j]==null){D[j]=D[Q[i]]+1;Q.push(j)}})}
 var dm=Math.max.apply(null,D),ends=C.map(function(_,i){return i}).filter(function(i){return i!=start&&D[i]>=dm-(dm>2?1:0)}),goal=ends[r()*ends.length|0],nop=Math.max(small?1:Math.ceil(n/2),Math.round(n*S[3])),kinds=[],o=0,e=0;for(i=0;i<n;i++)kinds.push(i<nop?1:0);sh(kinds);
 var K=[],names=[];C.forEach(function(q,i){k=kinds[i]&&op.length?op[o++%op.length]:inn[e++%inn.length];names.push(k);var A=chTurn(CHUNK[k].m,r()*4|0,r()<.5),X=1+q[0]*11,Y=1+q[1]*11;for(y=0;y<11;y++)for(x=0;x<11;x++)g[Y+y][X+x]=CHUNK[k].o&&A[y][x]=='.'&&!/metro|yard/.test(c.theme)?'=':A[y][x];K.push({x:X,y:Y,o:CHUNK[k].o,k:k})});
 // край слоя обносим стеной; дверь, за которой ничего нет, закладываем
 function live(x,y){var X=(x-1)/11,Y=(y-1)/11;return x>0&&y>0&&X<CX&&Y<CY&&at[(Y|0)*CX+(X|0)]!=null}
 for(y=0;y<H;y++)for(x=0;x<W;x++){if(!live(x,y)){for(var a=-1;a<2;a++)for(var b=-1;b<2;b++)if(live(x+a,y+b))g[y][x]='#'}else if(g[y][x]=='+'&&!(live(x+1,y)&&live(x-1,y)&&live(x,y+1)&&live(x,y-1)))g[y][x]='%'}
 return{g:g,K:K,W:W,H:H,start:start,goal:goal,S:S,r:r,names:names,form:F.map(function(q){return q.join('')}).join('/'),at:function(x,y){return live(x,y)?at[((y-1)/11|0)*CX+((x-1)/11|0)]:-1}}}
// врагов в слое мало: хозяин и охрана цели остаются, остальные разные
function fewer(c){var A=(c.en||[]).slice(),cap=(c.lvl||1)<2?2:c.lvl<4?3:4,r=[];A.forEach(function(k){if(k==c.guard||k==c.boss)r.push(k)});A.forEach(function(k){if(r.length<cap&&r.indexOf(k)<0)r.push(k)});A.forEach(function(k){if(r.length<Math.min(cap,A.length)&&r.filter(function(q){return q==k}).length<2)r.push(k)});return r}
// просьба по желанию: каждый раз одна из этих, выбирает зерно слоя
var WISH=[
 function(M,rw){return{t:'уйти, никого не разбудив',rw:rw,keep:1,done:function(){return !M.woke}}},
 function(M,rw){var A=M.props.filter(function(p){return p.srch||p.loot&&!p.safe}),n=Math.min(6,Math.max(3,Math.ceil(A.length*.45)));if(A.length<n)return WISH[0](M,rw);return{t:'обыскать мест: '+n,rw:rw,done:function(){return A.filter(function(p){return p.done}).length>=n}}},
 function(M,rw){if(!M.props.some(function(p){return p.rest}))return WISH[1](M,rw);return{t:'присесть и отдохнуть: скамейка, кресло или диван',rw:rw*.6|0,done:function(){return !!M.sat}}},
 function(M,rw){return{t:'уйти, никого не стерев',rw:rw,keep:1,done:function(){return !T.kills}}},
 function(M,rw){var A=M.K0||[],n=Math.max(3,Math.ceil(A.length*.8));if(A.length<4)return WISH[1](M,rw);return{t:'пройти дворов и залов: '+n,rw:rw,done:function(){A.forEach(function(q){if(!q.v&&H&&H.x>=q.x&&H.x<q.x+11&&H.y>=q.y&&H.y<q.y+11)q.v=1});return A.filter(function(q){return q.v}).length>=n}}}];
function chBuild(c,seed){var Q=chMap(c,seed),r=Q.r,g=Q.g,W=Q.W,H=Q.H,S=Q.S,x,y,i,todo=[],goalP=null,loot=[],gl=c.rule=='light',units=[],K=Q.K;
 function P(a){return a[r()*a.length|0]}
 var key={},id=0,mapc=g.map(function(q){return q.slice()});function putK(x,y,def){todo.push([x,y,def])}
 for(y=1;y<H-1;y++)for(x=1;x<W-1;x++){var ch=mapc[y][x],ci=Q.at(x,y);if(ci<0)continue;var q=K[ci],fl=q.o?(CHUNK[q.k].m[0][0]):'.',out=q.o&&!/metro/.test(c.theme);if(fl=='.'&&out&&c.theme!='yard')fl='=';
  if('.,:_=~^HL!%&+#'.indexOf(ch)>=0)continue;
  var below=mapc[y][x-1],bg='HL'.indexOf(mapc[y][x-1])>=0||'HL'.indexOf(mapc[y][x+1])>=0?'H':/[.,:_=]/.test(below)?below:fl;g[y][x]=bg;if(ch==' ')continue;
  if(ch=='G'){if(ci==Q.goal)goalP=[x,y];else if(ci!=Q.start&&r()<.5)loot.push([x,y])}
  else if(ch=='$')loot.push([x,y]);
  else if(ch=='o')putK(x,y,[P(S[0]),{}]);else if(ch=='O')putK(x,y,[P(out?['tree','tree2']:S[2]),{}]);
  else if(ch=='b')putK(x,y,['barrel',dev('boom',{boom:1})]);else if(ch=='x')putK(x,y,['tv',dev('radio')]);
  else if(ch=='Z'){if(gl)putK(x,y,['metalcrate',{load:1}]);else if(r()<.5)putK(x,y,[P(S[0]),{}])}
  else if(ch=='w'||ch=='t'){var h=mapc[y][x+1]==ch,v=(mapc[y+1]||[])[x]==ch;if(h)mapc[y][x+1]=' ';else if(v)mapc[y+1][x]=' ';else continue;if(gl&&ch=='w'&&!Q.lev&&q.o){Q.lev=1;putK(x,y,['generator',dev('grav'),v?1:0]);continue}putK(x,y,ch=='t'?(/flat|yard/.test(c.theme)?['table2',{},v?1:0]:['shelf',dev('tip'),v?1:0]):[P(S[1]),{},v?1:0])}}
 if(!goalP)return null;var sc=K[Q.start],sx=sc.x+5,sy=sc.y+9;for(;sy>sc.y+5&&'.,:_=+'.indexOf(g[sy][sx])<0;)sy--;
 var V0={fl:{'=':/factory|xlate|flat/.test(c.theme)?'f_asphalt':'f_paving'},map:g.map(function(q){return q.join('')}),decor:60,sc:sc,start:function(M){if(M.rule=='light')loads().forEach(function(p){p.fly=1;cellSet(p.x,p.y,0)})},r:1,opts:function(M){return[WISH[seed%WISH.length](M,40+20*(c.lvl||1))]},
  rooms:K.map(function(q,i){return[q.x,q.y,q.x+10,q.y+10,q.o?'open':'hall',i==Q.start?'start':i==Q.goal?'goal':undefined,q.o?1:0]}),open:1,wall2:c.theme=='yard'?'w_brick':undefined,hw:'w_brick'};
 V0.map[sy]=V0.map[sy].substr(0,sx)+'@'+V0.map[sy].substr(sx+1);
 V0.init=function(M){var D=M.bfs(M.start.x,M.start.y),far=M.far,free=M.free,k,p;function fit(d,x,y){var p=ATL.props[d[0]];if(!p)return false;var w=d[2]?p[7]:p[6],h=d[2]?p[6]:p[7];for(var a=0;a<w;a++)for(var b=0;b<h;b++){var i=M.i(x+a,y+b);if(!M.in(x+a,y+b)||M.b[i]||!M.f[i]||M.keep[i]||(x+a==M.start.x&&y+b==M.start.y))return false;for(var e=0;e<4;e++){var X=x+a+[0,0,1,-1][e],Y=y+b+[1,-1,0,0][e];if(M.doors.some(function(z){return z.x==X&&z.y==Y}))return false}}return true}
  todo.forEach(function(t){var z=ATL.props[t[2][0]];/* высокое не ставим у самого входа: за ним теряется дверь */if(z&&z[8]>1.3&&Math.hypot(t[0]-M.start.x,t[1]-M.start.y)<3.2)return;if(fit(t[2],t[0],t[1]))M.put(t[2][0],t[0],t[1],t[2][2]||0,Object.assign({},t[2][1]))});
  k=0;M.props.forEach(function(q){if(k<8&&SEARCH[q.n]&&!q.goal&&!q.loot&&!q.dev&&q.srch==null&&r()<.35*SEARCH[q.n]){q.srch=1;k++}});
  if(c.goal)M.goal=M.put('chest',goalP[0],goalP[1],0,{goal:c.goal,hl:1});
  D=M.D=M.bfs(M.start.x,M.start.y);loot.slice(0,c.loot||6).forEach(function(q,k){var i=M.i(q[0],q[1]);if(M.b[i]||M.keep[i])return;M.put(k%4==3?'safe':(k%3==2?'bagdrop':'chest'),q[0],q[1],0,{loot:1+(D[i]>30?1:0),safe:k%4==3})});
  var gl0=M.props.filter(function(p){return p.loot&&!p.safe});if(window.GEARS)[1,4].forEach(function(k){if(gl0[gl0.length-k])gl0[gl0.length-k].gear=GEARS[r()*GEARS.length|0]});
  var bn=0;K.forEach(function(q){if(!q.o)return;if(!bn){for(var t=0;!bn&&t<9;t++){var z=free({x0:q.x+1,y0:q.y+1,x1:q.x+8,y1:q.y+9},1);if(z&&fit(['bench',{},0],z[0],z[1])){M.put('bench',z[0],z[1],0,{rest:1,srch:0});bn=1}}}if(c.rule=='dark')return;var p=free({x0:q.x+1,y0:q.y+1,x1:q.x+9,y1:q.y+9},1);if(p){M.put('lamppost',p[0],p[1],0,{});M.lights.push({x:p[0],y:p[1],c:[1,.76,.44],r:6,z:2.2})}});
  var nr=c.relays||0;for(k=0;k<nr;k++){p=free(far[(k*2+1)%far.length],6);if(p){M.relays.push(M.put('relay_off',p[0],p[1],0,{relay:1}))}}
  var en=fewer(c),gr=M.goalRoom;en.forEach(function(k,j){var q=c.guard==k||c.boss==k?gr:j%4==0?gr:far[(j*far.length/en.length)|0],p=null;for(var t=0;!p&&t<14;t++){p=free(q,t<8?9:5);if(!p)q=far[r()*far.length|0]}if(!p)return;var u={k:k,x:p[0],y:p[1],guard:c.guard==k},z=r(),slp=c.rule=='noise'?.6:.3;if(!u.guard&&z<slp)u.sleep=1;else if(z<slp+.5){u.pat=[p];for(t=0;t<3;t++){var w=free(r()<.7?q:far[r()*far.length|0],5);if(w&&Math.abs(w[0]-p[0])+Math.abs(w[1]-p[1])<16)u.pat.push(w)}if(u.pat.length<2)delete u.pat}M.units.push(u)});
  for(k=0;k<(c.fakes||0);k++){p=free(far[r()*far.length|0],8);if(p)M.units.push({k:['nabrosok','nabrosok','skrepka'][r()*3|0],x:p[0],y:p[1],fake:1})}
  if(c.rule=='lie'){var pp=[];far.slice(0,5).forEach(function(q){var p=free(q,4);if(p&&pp.length<4)pp.push(p)});for(k=0;k+1<pp.length;k+=2){var A=M.put('doorexit',pp[k][0],pp[k][1],0,{flat:1,warp:pp[k+1]}),B=M.put('doorexit',pp[k+1][0],pp[k+1][1],0,{flat:1,warp:pp[k]});M.keep[M.i(A.x,A.y)]=M.keep[M.i(B.x,B.y)]=1}}
  if(c.rule=='wind')M.wdir=WDIR[seed%4];
  if(c.after&&c.after(M,r,far,free)===false)M.bad=1;
  D=M.D=M.bfs(M.start.x,M.start.y);var ok=1;function acc(q){for(var a=-1;a<=q.w;a++)for(var b=-1;b<=q.d;b++)if(M.in(q.x+a,q.y+b)&&D[M.i(q.x+a,q.y+b)]>=0)return true;return false}
  M.props.forEach(function(q){if((q.goal||q.relay||q.must)&&!acc(q))ok=0;if(q.loot&&!acc(q)){q.loot=0;q.safe=0}});if(!ok)M.bad=1;M.units=M.units.filter(function(u){return D[M.i(u.x,u.y)]>=0});M.units.forEach(function(u){if(u.pat)u.pat=u.pat.filter(function(p){return D[M.i(p[0],p[1])]>=0})});M.names=Q.names;M.form=Q.form;M.K0=K};
 var L0=window.LVERR;window.LVERR=[];LV._r=V0;var c2=Object.create(c);c2.lv='_r';var M;try{M=lvBuild(c2,seed)}finally{V0.err=window.LVERR;window.LVERR=L0}M.c0=c;return M.bad||V0.err.length&&V0.err.some(function(s){return /нет знака|нет вещи/.test(s)})?null:M}
// Ловушка: с помоста можно спрыгнуть туда, откуда уже не выбраться, или до цели не дойти ногами. Такую карту не берём.
function chTrap(M){var W=M.w,n=W*M.h,z=M.hz,lt=M.rule=='light',free=function(i){return !M.b[i]&&!M.wl[i]&&M.f[i]},s=M.start.y*W+M.start.x;
 function walk(back){var S=new Uint8Array(n),q=[s];S[s]=1;while(q.length){var i=q.pop(),x=i%W,y=i/W|0;for(var a=0;a<8;a++){var X=x+DIRV[a][0],Y=y+DIRV[a][1],j=Y*W+X;if(!M.in(X,Y)||S[j]||!(free(j)||lt&&!back&&!M.wl[j]&&M.b[j]==1)||a%2==0&&!lt&&(M.b[y*W+X]||M.b[Y*W+x]))continue;if(z&&(back?z[i]-z[j]:z[j]-z[i])>.6)continue;S[j]=1;q.push(j)}}return S}
 var F=walk(0),B=walk(1);for(var i=0;i<n;i++)if(F[i]&&!B[i]&&free(i))return 1;
 return M.props.some(function(p){if(!p.goal&&!p.exit&&!p.must)return 0;for(var y=p.y-1;y<=p.y+(p.d||1);y++)for(var x=p.x-1;x<=p.x+(p.w||1);x++)if(M.in(x,y)&&F[y*W+x])return 0;return 1})}
// какие слои собирать из кусков: случайные заказы и всё, что не написано вручную
var gm1=genMap;genMap=function(c,seed){if(!LV[c.lv||c.id]&&!c.oldgen){var M0=null;for(var t=0;t<40;t++){var M=chBuild(c,seed+t*7919);if(M&&!chTrap(M))return M;M0=M0||M}if(M0)return M0;window.CHFAIL=(window.CHFAIL||0)+1}return gm1(c,seed)};
// ---------- подсказки там, где механика впервые встретилась
var LVTIP={c2:'fuse',c3:'grav',c4:'tape'};
function tips(){if(!H||!M||M.base||T.over||!G||G.notut||!UI.tut||!el('tut').hidden||UI.inDlg&&UI.inDlg())return;
 var k=M.c0&&LVTIP[M.c0.id];if(k&&!G.tut[k]&&T.clk>1&&T.mode!='c')return UI.tut(k);
 if(T.mode=='c'){if(!G.tut.shove){var t=foes().filter(function(u){return !u.dead&&canShove(u)&&shoveTo(u).k!='go'})[0];if(t)return UI.tut('shove')}
  if(!G.tut.cover&&T.round>1)return UI.tut('cover')}
 if(!G.tut.dev&&M.lv&&M.props.some(function(p){return p.dev&&!p.gone&&M.vis&&M.vis[M.i(p.x,p.y)]&&Math.hypot(p.x-H.x,p.y-H.y)<5}))UI.tut('dev')}
if(typeof window.setInterval=='function'&&!window.NODRAW)setInterval(function(){try{tips()}catch(e){(window.ERR=window.ERR||[]).push('tips '+e.message)}},900);
