'use strict';
// ================= МЕХАНИКИ СЛОЁВ: решётки и щитки (c2), тяжесть и грузы (c3), две версии карты (c4) =================
RULE.heavy={n:'Тяжесть вернулась',d:'Обычный вес: через ямы не прыгнуть, поднятые грузы упали и лежат укрытиями. Рычаг вернёт лёгкость.',c:'#b98a5a'};
function cellSet(x,y,on,c,o){var i=M.i(x,y);M.b[i]=on?1:0;M.c[i]=on?c:0;M.o[i]=on&&o?1:0}
function outOf(x,y,dm,why){var u=unitAt(x,y);if(!u)return;if(dm)hurt(u,dm,u===H?null:H,{});if(u.dead||T.over)return;var p=freeNear(x,y,3);if(p){u.x=u.fx=p[0];u.y=u.fy=p[1];if(u!==H)dropPlan(u);if(dm&&u!==H)u.stun=(u.stun||0)+3}}
function remap(){M.D=M.bfs(H.x,H.y);M.units.forEach(function(u){u.pp=null});M.sl=null;M.dirty=1;relight(1);UI.hud();dirtyHover&&dirtyHover()}
// решётка: опущена — не пройти, но видно насквозь
function gate(p,open){if(p.hide==(open?1:0)&&p.gset)return;p.gset=1;if(!open)outOf(p.x,p.y,0);p.hide=open?1:0;cellSet(p.x,p.y,!open,1,0)}
// ---------- щиток зоны
function zone(k,on,q){var z=M.zones[k];z.on=on;if(on)z.ever=1;M.props.forEach(function(p){if(p.gate==k)gate(p,on)});M.lights=M.lights.filter(function(l){return l.zn!=k});if(on)z.l.forEach(function(q){M.lights.push({x:q[0],y:q[1],c:[1.05,.88,.58],r:q[2]||6.5,z:1.9,zn:k})});
 if(on&&!q)M.units.forEach(function(u){if(u.team&&!u.dead&&u.sleep&&u.x>=z.r[0]&&u.x<=z.r[2]&&u.y>=z.r[1]&&u.y<=z.r[3]){u.sleep=0;u.crouch=0;flt(u,'проснулся','#e7c27a');u.inv={x:z.r[4]||H.x,y:z.r[5]||H.y,t:14}}});
 SND.play(on?'relay':'hit_metal',.8);remap()}
DEV.fuse={ap:2,s:'relay',t:function(p){var z=M.zones[p.zn];return z.on?'Вынуть предохранитель: свет погаснет, решётка закроется':'Вставить предохранитель: '+z.n},ok:function(p){return M.zones&&(M.zones[p.zn].on||M.fuse>0)},f:function(p){var z=M.zones[p.zn];if(z.on){M.fuse++;zone(p.zn,0);L(z.n+': темно, решётка закрыта. Предохранитель у вас.','dim')}else{M.fuse--;zone(p.zn,1);L(z.n+': свет есть, решётка открыта. Спящие проснулись.','good')}}};
DEV.fusebox={t:'Взять предохранитель',s:'pick',f:function(p){p.done=1;p.dead=1;M.fuse++;M.got2=(M.got2||0)+1;flt(p0(p),'+ предохранитель','#f0c060',1);L('Ещё один предохранитель. Можно держать под током '+(M.got2>1?'весь архив':'две зоны')+'.','good')}};
// ---------- тяжесть
function loads(){return M.props.filter(function(p){return p.load&&!p.gone})}
async function setGrav(light,q){M.rule=light?'light':'heavy';V.glT=performance.now();var A=loads(),hit=0;SND.play(light?'relay':'thud');shake(light?.3:1);
 A.forEach(function(p){p.flyT=performance.now();if(light){p.fly=1;cellSet(p.x,p.y,0)}else{p.fly=0;var u=unitAt(p.x,p.y);if(u){hit++;if(u.team)M.crush=(M.crush||0)+1;outOf(p.x,p.y,u===H?24:44)}if(!T.over){if(unitAt(p.x,p.y))return;cellSet(p.x,p.y,1,1,0)}burst(p.x,p.y,.2,6,function(){return{vx:rnd(-1.4,1.4),vy:rnd(-1.4,1.4),vz:rnd(.6,2),g:6,l:.7,s:4,c:[.42,.38,.32],k:0}})}});
 if(T.over)return;if(!light)noise(H.x,H.y,9,'грохот');if(!q)L(light?'Стало легко: грузы поднялись, ямы можно перепрыгнуть, толчок бросает на три клетки.':'Тяжесть вернулась: грузы упали.'+(hit?' Кого-то придавило.':''),light?'good':'bad');remap()}
DEV.grav={ap:3,s:'relay',t:function(){return M.rule=='light'?'Рычаг: вернуть тяжесть, грузы упадут':'Рычаг: сделать легко, грузы поднимутся'},f:function(){return setGrav(M.rule!='light')}};
// ---------- две версии карты: «как было» и «как записано»
function setVer(v,q){M.ver=v;['a','b'].forEach(function(k){(M.ab[k]||[]).forEach(function(c){var i=M.i(c[0],c[1]);if(k==v){outOf(c[0],c[1],q?0:unitAt(c[0],c[1])===H?8:18);if(unitAt(c[0],c[1]))return;M.setW(c[0],c[1],M.lv.wall3||'w_paper')}else{M.wl[i]=null;cellSet(c[0],c[1],0)}})});
 var back=M.away.filter(function(u){return u.ver==v}),go=M.units.filter(function(u){return u.ver&&u.ver!=v&&!u.dead});M.away=M.away.filter(function(u){return u.ver!=v}).concat(go);go.forEach(function(u){if(u.seen&&!q)fxPaper(u.x,u.y,14);dropPlan(u)});M.units=M.units.filter(function(u){return go.indexOf(u)<0});
 back.forEach(function(u){var p=unitAt(u.x,u.y)||M.b[M.i(u.x,u.y)]?freeNear(u.x,u.y,3):[u.x,u.y];if(p){u.x=u.fx=p[0];u.y=u.fy=p[1];M.units.push(u)}});
 V.glT=performance.now();remap()}
DEV.tape={ap:3,s:'buzz',t:function(){return M.ver=='a'?'Включить запись: клиника станет «как записано»':'Остановить запись: клиника станет «как было»'},f:function(){if(M.ab[M.ver=='a'?'b':'a'].some(function(c){return c[0]==H.x&&c[1]==H.y}))return UI.toast('Отойдите из проёма: здесь встанет стена','bad');if(M.wild)M.wild=14;setVer(M.ver=='a'?'b':'a');L(M.ver=='b'?'Плёнка пошла. Стены встали так, как их запомнил диктофон.':'Плёнка встала. Клиника такая, какой её построили бы.','good')}};
// ---------- рисунок: тень груза, место будущей стены
var mk01=fmarks;fmarks=function(now,k){if(k==0&&M&&!M.base){if(M.props&&M.lv)loads().forEach(function(p){if(!p.fly)return;var a=M.sv[M.i(p.x,p.y)]||0;if(a<.05)return;var s=.42+.03*Math.sin(now/700+p.x),q=[iso(p.x-s,p.y-s),iso(p.x+s,p.y-s),iso(p.x+s,p.y+s),iso(p.x-s,p.y+s)];R.poly([].concat.apply([],q),[.02,.02,.03],.55*a)});
  if(M.ab)['a','b'].forEach(function(v){if(v!=M.ver)(M.ab[v]||[]).forEach(function(c){var a=M.sv[M.i(c[0],c[1])]||0;if(a<.05)return;var s=.46,z=.10+.05*Math.sin(now/500+c[0]+c[1]);R.poly([].concat(iso(c[0]-s,c[1]-s),iso(c[0]+s,c[1]-s),iso(c[0]+s,c[1]+s),iso(c[0]-s,c[1]+s)),[.35,.8,.6],a*z*2)})})}return mk01(now,k)};
var lr0=window.lvRound;window.lvRound=async function(){await lr0();if(!T.over&&M&&M.lv&&M.lv.round)await M.lv.round(M)};
// куда идти, если дорогу закрывают стены другой версии: ближайшая нужная плёнка либо сама цель (tp — что ищем)
function abNext(tp){if(!M||!M.ab||!M.ver||!tp)return tp;var k0=H.x+','+H.y+M.ver+tp.x;if(M.abk===k0)return M.abv;M.abk=k0;var W=M.w,n=W*M.h,V={},P={},st={};['a','b'].forEach(function(v){V[v]={};M.ab[v].forEach(function(c){V[v][M.i(c[0],c[1])]=1;st[M.i(c[0],c[1])]=1})});
 var tapes=M.props.filter(function(p){return p.dev=='tape'}),q=[[M.i(H.x,H.y),M.ver,null]],seen={};seen[q[0][0]+M.ver]=1;function nr(p,i){var x=i%W,y=i/W|0;return x>=p.x-1&&x<=p.x+(p.w||1)&&y>=p.y-1&&y<=p.y+(p.d||1)}
 while(q.length){var c=q.shift(),i=c[0],v=c[1];if(nr(tp,i)&&!st[i])return M.abv=c[2]||tp;[1,-1,W,-W].forEach(function(d){var j=i+d;if(j<0||j>=n||!M.f[j]||seen[j+v]||V[v][j]||!st[j]&&M.b[j])return;seen[j+v]=1;q.push([j,v,c[2]])});
  tapes.forEach(function(t){var w=v=='a'?'b':'a';if(nr(t,i)&&!st[i]&&!seen[i+w]){seen[i+w]=1;q.push([i,w,c[2]||t])}})}return M.abv=tp}
function AB(v){return function(M,x,y){M.ab=M.ab||{a:[],b:[]};M.away=M.away||[];M.ab[v].push([x,y])}}
function by(M,ch,n){var L=M.props.filter(function(p){return p.ch==ch});return L[n||0]}
function pats(M,L){L.forEach(function(q){var u=M.units.filter(function(u){return !u.pat&&u.k==q[0]&&!u.sleep}).sort(function(a,b){return Math.hypot(a.x-q[1][0][0],a.y-q[1][0][1])-Math.hypot(b.x-q[1][0][0],b.y-q[1][0][1])})[0];if(u)u.pat=q[1]})}

// ================= ПРОЛОГ: КВАРТИРА =================
LV.t0={cut:[[28,0,33,14],[0,0,5,11]],open:1,reveal:1,wall:'w_paper',wall2:'w_paper',decor:36,out:'калитка, через которую вошли',fl:{'.':'f_paving','_':'f_lino'},map:[
'##################################',
'#,,,,,######################,,,,,#',
'#,,,,,%===o==%=w====%====c=%,,,,,#',
'#,,,,,%=b====%======%======%,,,,,#',
'#,,T,,%======+======+===G==%,,,,,#',
'#,,,,,%======%==d===%=v====%,,T,,#',
'#,,,,,%%%%+%%%%%%%%%%%%%%%%%,,,,,#',
'#,,,,,%o=========s=========%,,,,,#',
'#,t,,,%====================%,,,,,#',
'#,,,,,%====================%,,,,,#',
'#,,,,,%%%+%%%%%%+%%%%%%+%%%%,,,,,#',
'#,,,,,%_k_f_%=====z=%______%,,,t,#',
'#,,e,,%_____%=======%_____m%,,,,,#',
'#,,,,,%_____%=a===v=%______%,,,,,#',
'#,,,,,%%%%%%%%%%%%%%%%%++%%%,,,,,#',
'#,,,,,,,,,,,,,,,,,,,,,,..,,,,,,,,#',
'#,,,,,,,,,,,,,,,,,,,,,,..,,,,,,,,#',
'#,,T,,,,:::::::::,t,,,,..,,,,T,,,#',
'#,,,,,,,::S::::::,,,,,,..,,,,,,,,#',
'#,,,,,,,:::::::::,,,,,,..,,,,,,,,#',
'#,,,,B,,:::::::::,,,l,,..,,l,,,t,#',
'#,,,,,,,,,,,l,,,,,,,,,,..,,,,,,,,#',
'#,,............................,,#',
'#,,............................,,#',
'#,,,,,j,,,,,,,,,,,,,,,,..,,,,,,,,#',
'#,,,,,,,,T,,,,,,,,,B,,,..,,,,,,,,#',
'#,,,t,,,,,,,,,,t,,,,,,,@.,,,,t,,,#',
'#,,,,,,,,,,,,,,,,,,,,,,..,,,,,,,,#',
'##################################'],
 key:{b:['bed'],o:['wardrobe'],w:['table2'],d:['armchair',{rest:'flat'}],v:['plant'],c:['chest',{loot:1}],G:['table2',{goal:'l_parcel',hl:1}],s:['shelf',dev('tip')],k:['stove'],f:['fridge'],a:['sofa',{rest:'flat'}],z:['tv'],m:['cabinet'],S:['swing',{rest:'swing'}],B:['bench',{rest:'yard'}],T:['tree2'],t:['tree'],l:['lamppost'],e:['boxes'],j:['trash']},
 rooms:[[7,2,12,5,'bed'],[14,2,19,5,'living'],[21,2,26,5,'store','goal'],[7,7,26,9,'cor',0,1],[7,11,11,13,'kitchen'],[13,11,19,13,'living'],[21,11,26,13,'hall'],[1,15,32,27,'yard','start',1]],
 lights:[[20,20,[1,.76,.44],6],[27,20,[1,.76,.44],6],[12,21,[1,.76,.44],6],[23,12,[.95,.78,.5],5],[10,8,[.95,.78,.5],5],[18,8,[.95,.78,.5],5],[24,4,[1,.8,.5],5]]};

// ================= ГЛАВА 1: ОБЕСТОЧКА =================
// Предохранителей меньше, чем щитков: ток открывает решётку и будит тех, кто спал в темноте.
LV.c2={fur:[['cardindex',3,12],['cardindex',6,12],['foldercart',10,10],['ladder',11,6],['foldercart',20,3],['cardindex',31,12],['ladder',41,6],['foldercart',37,7],['readdesk',4,14]],cut:[[0,22,9,30],[34,22,43,30]],open:1,reveal:1,wall:'w_archive',wall2:'w_archive',hw:'w_brick',decor:60,out:'дверь на улице, через которую вошли',fl:{'_':'f_asphalt','=':'f_paving'},map:[
'############################################',
'############################################',
'##..........v.%.^HHHHHwHHHH^.%............##',
'##.a.a.a.a....%.R........m...%.a.a.a...a..##',
'##.........P..%............v.%............##',
'##............%.d..d....d....%...........s##',
'##.a.a.a......%.............o%.a.a...a....##',
'##............%v..k.......3..%..........K.##',
'##............%%%%%%%BB%%%%%%%............##',
'##.a.a.a..d...%,,,,2====,,,,,%.a.a..%%%+%%##',
'##............%,,t,,====,,T,,%......%.....##',
'##............%1,,,,====,,,,,C...v..%.o.Q.##',
'##............A=========l====%......%.....##',
'##n...........A==============%%%%%%%%%%%%%##',
'##............%==============%HHHHHHHHHHHH##',
'##............%,u,,l====,,,,,%HHHHHxHHHHgH##',
'##%%%%%%%+%%%%%,,,,,====,,t,,%HHHLLHHHHHHH##',
'##.....%......%,,T,,====,,,,^HHHHHHHHHHHHH##',
'##G....&.d..r.%,,,,,====,,,,^HHHHHHHHLLHHH##',
'##...y.%......%,b,,,====,p,,,%HHHLHHHHHHHH##',
'##.S...%....o.%,,,,,====,,,j,%HfHHHHHHhHHH##',
'##%%%%%%%%%%%%%%%%%%====%%%%%%%%%%%%%%%%%%##',
'#,,,,,,,,,,,,,b,,,,,____,,,,,,,,,,,,,,,,,,,#',
'#,,,,,,,,t,,,,,,,,,,____,,,,,,,,,,,,,,,,T,,#',
'#,,,T,,,,,,j,,,,l,,,____,,,l,,j,,,,,t,,,,,,#',
'#__________________________________________#',
'#__________________________________________#',
'#__________________________________________#',
'#,,,,,,,,,,,t,e,,,,,_@__,T,,,,,,O,,,,,t,,,,#',
'#,,,,,,,,,,,,,,,,,,,____,,,,,,,M,,,,,,,,,,,#',
'############################################'],
 key:{a:['archive'],d:['readdesk'],v:['cabinet'],o:['boxes'],P:['switch',dev('fusebox',{hl:1})],x:['switch',dev('fusebox',{sec:1})],1:['server',dev('fuse',{zn:'A'})],2:['server',dev('fuse',{zn:'B'})],3:['server',dev('fuse',{zn:'C'})],
  A:['turnstile',{gate:'A'}],B:['turnstile',{gate:'B'}],C:['turnstile',{gate:'C'}],r:['relay_off',{relay:1}],R:['relay_off',{relay:1}],s:['relay_off',{relay:1,sec:1}],Q:['cabinet',{goal:'q_file',hl:1}],
  G:['chest',{loot:2,gear:'g_ar_h',sec:1}],S:['chest',{loot:1,sec:1}],y:['boxes'],g:['bagdrop',{loot:1,gear:'g_ar_f'}],f:['chest',{loot:2}],h:['chair',{rest:'roof'}],w:['armchair',{rest:'archive'}],m:['bagdrop',{loot:1}],
  T:['tree2'],t:['tree'],l:['lamppost'],b:['bench',{rest:'street'}],u:['bagdrop',{loot:1}],j:['trash'],e:['crate',{loot:1}],O:['kiosk',{loot:1}],M:['boxes',{loot:1,gear:'x_fona'}],
  n:{u:'nabrosok',sleep:1},K:{u:'korrektor'},p:{u:'klyaksa'},k:{u:'skrepka',sleep:1}},
 rooms:[[2,2,13,15,'stacks'],[15,2,28,7,'reading'],[30,2,41,8,'stacks'],[37,10,41,12,'store','goal'],[30,9,35,12,'stacks'],[8,17,13,20,'store'],[2,17,6,20,'store'],[15,9,28,20,'yard',0,1],[30,14,41,20,'yard',0,1],[1,22,42,29,'yard','start',1]],
 init:function(M){M.ritaAt=[11,14];M.fuse=1;M.zones={A:{n:'Западный фонд',l:[[4,4],[8,10],[11,19,5]],r:[2,2,13,20,10,12]},B:{n:'Читальный зал',l:[[18,5],[25,5,7]],r:[15,2,28,7,21,6]},C:{n:'Хранилище',l:[[33,5],[39,4],[39,11,4]],r:[30,2,41,12,33,10]}};
  [[18,15],[24,12]].forEach(function(q){M.lights.push({x:q[0],y:q[1],c:[.55,.72,.9],r:5,z:2.2})});[[16,24],[27,24]].forEach(function(q){M.lights.push({x:q[0],y:q[1],c:[1,.74,.42],r:6,z:2.2})});
  pats(M,[['klyaksa',[[25,18],[25,13],[17,13],[22,18]]],['korrektor',[[40,7],[33,8],[36,4],[40,4]]]])},
 start:function(M){['A','B','C'].forEach(function(k){M.props.forEach(function(p){if(p.gate==k)gate(p,0)})});M.sl=null},
 steps:function(M){var z=M.zones,s=function(k){return by(M,k)},rl=function(q){return function(){return q.on}},W=s('r'),Z=s('R');
  return[{t:'Дать свет в западный фонд: щиток во дворе архива',go:'Щиток запада',p:s('1'),done:function(){return z.A.ever}},{t:'Найти второй предохранитель (один в западном фонде, один на крыше)',go:'Предохранитель',p:s('P'),done:function(){return M.got2}},{t:'Включить западный ретранслятор',go:'Ретранслятор',p:W,must:1,done:rl(W)},
   {t:'Дать свет в читальный зал: щиток во дворе',go:'Щиток зала',p:s('2'),done:function(){return z.B.ever}},{t:'Включить ретранслятор в зале',go:'Ретранслятор',p:Z,must:1,done:rl(Z)},{t:'Освободить предохранитель: вынуть из западного щитка',go:'Щиток запада',p:s('1'),done:function(){return M.fuse>0||z.C.on||M.goal.done}},
   {t:'Дать свет в хранилище: щиток в читальном зале',go:'Щиток хранилища',p:s('3'),done:function(){return z.C.on||M.goal.done}},{t:'Забрать дело № 47 из хранилища',go:'Дело № 47',p:M.goal,done:function(){return M.goal.done}}]},
 opts:function(M){return[{t:'включить третий ретранслятор, в хранилище',rw:120,done:function(){return M.relays.every(function(q){return q.on})}}]},
 onGoal:function(M){['A','B','C'].forEach(function(k){zone(k,1,1)});L('Дело № 47 у вас. Лампы зажглись сами, до самого выхода.','good')}
};

// ================= ГЛАВА 1: ЛЁГКИЙ ЦЕХ (открытый грузовой двор) =================
LV.c3={cut:[[0,0,4,11],[0,26,10,33],[36,29,45,33]],open:1,reveal:1,wall:'w_factory',wall2:'w_brick',hw:'w_brick',decor:64,out:'ворота, через которые вошли',fl:{'=':'f_concrete','_':'f_asphalt'},map:[
'##############################################',
'#,,,,,,,,,,__##################______________#',
'#,,,,,t,,,,__%=============v==%__HHHHHgHHHHH_#',
'#,t,,,,,,,,__%=w==w==========i%__HHLLHHHHHHH_#',
'#,,,,,,,,,,__%==========C=====%__HHHHHHHHHHH_#',
'#,,,,,,,,,,__+==u=============%__HHHxHHHHHHh_#',
'#,,,,,S,t,,__%======b=========+__^^_____HHHH_#',
'#,,,,,,,,,,__%=w==========o===%_________HHHH_#',
'#,,T,,,,,,,__%==============r=%_________HLLH_#',
'#,,,,,,,,,,__%%%%%%%%++%%%%%%%%_________HHHH_#',
'#,,,,,,,,k,______________________O______HHHj_#',
'#,,,,,,,,,,____l____________l___________HHHH_#',
'#,t,,,,,,,,_________K_____c_________O____^^__#',
'#,,,,::::,,__________________________________#',
'#,,,,:m::::!!!!!!__!!!!!!!!!!__!!!!!!!,,,,,,,#',
'#,,,c::::::!!!!!!__!!!!!!!!!!__!!!!!!!,,,,,,,#',
'#,,,,f:::,,___________________________,,T,,,,#',
'#,,,,::::,,___c_________________c_____,,,,,,,#',
'#R,,,::c:,,_l______O========O_____l___,,,z,t,#',
'#,,,,::::,,________==========_________,,,,,,,#',
'#,,,,::::,,!!!!!!__====G==O==__!!!!!!!,:::::,#',
'#,T,,::::,,!!!!!!__====P=====__!!!!!!!,!!!!!,#',
'#,,,,:::d,,________==========_________,!:::!,#',
'#,,,,::::,,________==O=======_________,!:F:!,#',
'#,,,,::::,,_c______==========______d__,!:::!,#',
'#,,,,,,,,,,________O========O_________,!!!!!,#',
'#,,,t,,,,,,___________________________c:::::,#',
'#,,,,,,,,,,______V______B______l______,:::::,#',
'#,,,,,,,,,,_l____________________O____,,,,b,,#',
'#,,,,,,,T,,___O_______________________,t,,,,,#',
'#,,,,,,,,,,_______d___________O_______,,,,,T,#',
'#,,,,t,,,,,_M__________@___________e__,,,,,,,#',
'#,,,,,,,,,,___________________________,,,,,,,#',
'##############################################'],
 key:{t:['tree'],T:['tree2'],l:['lamppost'],c:['concblock'],d:['dumpster'],O:['metalcrate',{load:1}],P:['press'],G:['core',{goal:'q_core',hl:1}],V:['generator',dev('grav')],w:['workbench'],v:['locker'],C:['conveyor'],b:['barrel',dev('boom',{boom:1})],o:['boxes',{loot:1}],i:['safe',{loot:2,safe:1}],
  r:['relay_off',{relay:1}],R:['relay_off',{relay:1}],S:['subbench',{rest:'any'}],h:['chair',{rest:'roof'}],x:['pipes'],g:['bagdrop',{loot:1,gear:'g_pr_h'}],j:['crate',{loot:1}],k:['crate',{loot:1}],F:['chest',{loot:2,gear:'g_pr_f',sec:1}],M:['bagdrop',{loot:1,gear:'x_term'}],m:['bagdrop',{loot:1}],e:['trash',{loot:1}],f:['bench',{rest:'any'}],
  K:{u:'marauder'},B:{u:'lastik',guard:1},u:{u:'skrepka',sleep:1},z:{u:'klyaksa',sleep:1}},
 rooms:[[14,2,29,8,'work'],[19,18,28,25,'press','goal',1],[1,1,12,13,'yard',0,1],[31,1,44,13,'yard2',0,1],[1,16,10,32,'yard3',0,1],[38,16,44,32,'yard4',0,1],[11,26,37,32,'yard5','start',1]],
 lights:[[23,21,[1.1,.75,.4],8],[17,5,[1,.76,.44],6],[26,5,[1,.76,.44],6],[12,18,[1,.76,.44],6],[34,18,[1,.76,.44],6],[12,28,[1,.76,.44],6],[31,27,[1,.76,.44],6],[15,11,[1,.76,.44],6],[28,11,[1,.76,.44],6],[41,5,[.55,.7,.95],6],[41,23,[.55,.7,.95],5]],
 init:function(M){pats(M,[['lastik',[[24,27],[30,22],[24,17],[18,22]]],['marauder',[[20,12],[34,11],[31,8],[12,11]]]])},
 start:function(M){loads().forEach(function(p){p.fly=1;cellSet(p.x,p.y,0)})},
 steps:function(M){return[{t:'Снять ядро с пресса. Через разлом можно перепрыгнуть, пока на дворе легко',go:'Ядро',p:M.goal,done:function(){return M.goal.done}}]},
 opts:function(M){return[{t:'придавить грузом хотя бы одного врага',rw:90,done:function(){return M.crush>0}}]},
 onGoal:function(M){L('Ядро у вас. Двор притих, грузы покачиваются над головой.','good')}
};

// ================= ГЛАВА 1: ЛОЖНАЯ ПАМЯТЬ =================
// 1 — стена есть только «как было», 2 — только «как записано».
LV.c4={fur:[['ivstand',5,2],['monitor',4,2],['screen',5,6],['ivstand',13,2],['screen',12,6],['ivstand',30,2],['wheelchair',29,6],['screen',31,6],['medcab',6,9],['wheelchair',5,12],['monitor',21,2],['medcab',35,9],['optable',37,11],['ivstand',40,12],['medcab',39,17],['optable',38,20],['monitor',37,21]],cut:[[0,25,9,31],[34,25,43,31]],open:1,reveal:1,wall:'w_hospital',wall2:'w_hospital',wall3:'w_paper',decor:60,out:'аллея, по которой пришли',fl:{'.':'f_paving','_':'f_hosp'},map:[
'############################################',
'############################################',
'##_b__b__%_b__b__%_____o__%_b__b__%_G___o_##',
'##_______%_______%_d______%_______%_______##',
'##_______1_______2________1_______2_______##',
'##_______1_______2________1_______2_______##',
'##_______%_______%____R___%_______%_____w_##',
'##o______%_____w_%________%_a_____%_______##',
'##%%+%%%%%%%%2%%%%%%%+%%%%%%%%1%%%%%%%2%%%##',
'##_______%,,,,,,,,,,...,,,,,,,,,,,%_______##',
'##o____a_%,,,,,,,,l,...,,t,,,,,T,,%_____o_##',
'##_______%,,,,,,,t,,...,,,:::::,,,%_______##',
'##_______+,,!!!!!,,,...,,,:f:::,,,1_______##',
'##_______%B,!!!!!,,,...,,,:::::,,,%_______##',
'##g______%,,!!!!!,,,...,,,:::t:,,,%_____Q_##',
'##_______%,,,,,,,,,,...,,,:::::,,,%_______##',
'##%%%2%%%%,,T,,,,,,,...,l,,,,,,,t,%%%%1%%%##',
'##_______%,,,,,,,,,,...,,,,,,,,,,,%_______##',
'##_M_____%........................%_d_____##',
'##_______%........................%_____c_##',
'##_______1,,,,,,,,,,...,,,,,,,,,,,+_______##',
'##_______%,,t,,,,,l,...,,,,B,,,,t,%_______##',
'##_r___s_%,,,,,S,,,,...,,,,,,,,,,,%_w___E_##',
'##_______%,,,,,,,,,,...,,,,,,,T,,,%_______##',
'##%%%%%%%%,,,,,T,,,,...,,,,,,,,,,,%%%%%%%%##',
'#,,,,,,,,,,,,,,,,,,,...,,,t,,,,,,,,,,,,,t,,#',
'#,,,,,t,,,,y,,,,,t,,...,l,,,,,e,,,,,,,,,,,,#',
'#,,,T,,,,,,,,,,,,,,,...,,,,,,,,,,,,,,,T,,,,#',
'#,,,,,,,,,........................,,,,,,,,,#',
'#,,,,,,,t,...........@............,,,,,,,,,#',
'#,,,,,,,,,,,,jl,,,,,...,,,,,l,,m,,,,t,,,,,,#',
'############################################'],
 key:{1:AB('a'),2:AB('b'),b:['bed'],o:['locker'],g:['gurney'],R:['tapes',dev('tape',{hl:1})],Q:['tapes',dev('tape',{hl:1})],G:['cabinet',{goal:'q_rec',hl:1}],d:['desk'],r:['relay_off',{relay:1}],w:['cooler'],a:['armchair',{rest:'hospital'}],s:['cabinet',{loot:1}],c:['cabinet'],
  M:['chest',{loot:1,gear:'g_ti_h'}],E:['safe',{loot:2,safe:1}],S:['bagdrop',{loot:1,gear:'g_ti_f'}],m:['bagdrop',{loot:1,gear:'x_glass'}],e:['trash',{loot:1}],y:['crate',{loot:1}],B:['bench',{rest:'hospital'}],f:['swing',{rest:'swing'}],T:['tree2'],t:['tree'],l:['lamppost'],j:['trash']},
 rooms:[[2,2,8,7,'ward'],[10,2,16,7,'ward'],[18,2,25,7,'office'],[27,2,33,7,'ward'],[35,2,41,7,'exam','goal'],[2,9,8,15,'hall'],[2,17,8,23,'store'],[35,9,41,15,'lab'],[35,17,41,23,'lab'],[10,9,33,24,'yard',0,1],[1,25,42,30,'yard2','start',1]],
 lights:[[18,10,[1,.76,.44],6],[24,16,[1,.76,.44],6],[18,21,[1,.76,.44],6],[24,26,[1,.76,.44],6],[14,30,[1,.76,.44],5],[28,30,[1,.76,.44],5],[5,12,[.7,.9,.8],5],[5,20,[.7,.9,.8],5],[21,4,[.95,.8,.55],6],[13,4,[.7,.9,.8],5],[30,4,[.7,.9,.8],5],[38,4,[.95,.8,.55],5],[38,12,[.7,.9,.8],5],[38,20,[.7,.9,.8],5]],
 init:function(M){var U=function(k,x,y,v,o){M.units.push(Object.assign({k:k,x:x,y:y,ver:v},o))};
  U('nabrosok',6,13,'a');U('collector',28,18,undefined,{pat:[[28,18],[21,12],[12,19],[21,24]]});U('klyaksa',31,5,'b');U('korrektor',36,12,'b');U('nabrosok',12,5,'a',{fake:1});U('collector',26,20,'b',{fake:1})},
 start:function(M){setVer('a',1)},
 steps:function(M){return[{t:'Найти диктофон. Плёнки переключают клинику: «как было» и «как записано»',get go(){return this.p===M.goal?'Диктофон':'Плёнка'},get p(){return abNext(M.goal)},done:function(){return M.goal.done}}]},
 opts:function(M){return[{t:'включить ретранслятор: он сотрёт ложных врагов',rw:60,done:function(){return M.relays[0].on}}]},
 onGoal:function(M){L('Диктофон у вас. Плёнки больше не спорят: клиника осталась такой, какой вы её видите.','good')}
};

// ================= ФИНАЛ: КВАРТИРА 47 =================
LV.fin={cut:[[0,25,7,35],[34,25,41,35]],open:1,reveal:1,wall:'w_paper',wall2:'w_paper',hw:'w_brick',decor:56,out:'',fl:{'.':'f_paving','_':'f_concrete'},map:[
'##########################################',
'#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
'#,,,,,,,,,,,,,,,,,T,,,,,,,t,,,,,,,,,,,,,,#',
'#,jHHHHH,,,,,,,t,,,,,,,,,,,,,,,,,,HHHHHH,#',
'#,HHHHHH,,,,,,,,,,,,..,,,,,,,,T,,,HHHHHH,#',
'#,HLLHHH,,t,,,,,,,,,..,,,,,,,,,,,,HHLLHH,#',
'#,HHHHHH^,,,,,,,,,,,..,,,,,,,,,,,^HHHHHH,#',
'#,HHHHHH^,,l..................l,,^HHHHHH,#',
'#,HHHHHH,,,,._______________b.,,,,HHHHHH,#',
'#,HHhHHH,,,,._______O________.,,,,HHHHHH,#',
'#,HHHHHH,,,,.__O__________O__.,,,,HHHHHg,#',
'#,,,,,,,,,,,._______!!_______.,,,,,,,,,,,#',
'#,,,,........_______!!_______........,,,,#',
'#,,,,........____c______c____........,,,,#',
'#,t,,,,,,,,,.________________.,,,,,,,,T,,#',
'#,,,,,,,,,,,.________________.,,,,,,,,,,,#',
'#,,,,S,,,,,,.__O____V_____O__.,,,,,,,,,,,#',
'#,,,,,,,,,,,.________________.,,,,,B,,,,,#',
'#,,,,,,,,,,,.b_______________.,,,,,,,,,,,#',
'#,,,,,,,,,,,..................,,,,,,,,,,,#',
'#,,,T,,,,,,,,,,,,,,,..,,,,,,,,,,,t,,,,,,,#',
'#,,,,,,,,,l,,,,,,,,,..,,,,,,,,,l,,,,,t,,,#',
'#,,m,,,t,,,,,,,,,,,,..,,,,,,,,,,,,,,,e,,,#',
'#,,,,,,,,,,,,,,,,,,,..,,,,,,,,,,,,,,,,,,,#',
'#,,,,,,,%%%%%%%%%%%%++%%%%%%%%%%%%,,,,,,,#',
'#,,,,,,,%_o_____%=v====v=%_____e_%,,,,,,,#',
'#,,,,,,,%_______%========%_______%,,,,t,,#',
'#,,T,,,,%_______+========+_______%,,,,,,,#',
'#,,,,,,,%m______%=u======%_n_____%,,,,,,,#',
'#,,,,,,,%%%%+%%%%%%%++%%%%%%%%%%%%,,,,,,,#',
'#,,,,,,,%========================%,,,,,,,#',
'#,,,,,,,%======z===========o=====%,,,,,,,#',
'#,,,,,,,%==a=====================%,,,,,,,#',
'#,,t,,,,%===========@=========q==%,,T,,,,#',
'#,,,,,,,%========================%,,,,,,,#',
'##########################################'],
 key:{b:['barrel',dev('boom',{boom:1})],c:['concblock'],O:['metalcrate',{load:1}],V:['generator',dev('grav')],o:['wardrobe'],a:['sofa',{rest:'flat'}],t:['tree'],z:['tv'],q:['armchair',{rest:'flat'}],v:['plant'],u:['chest',{loot:2}],m:['bagdrop',{loot:1}],e:['boxes',{loot:1}],S:['swing',{rest:'swing'}],B:['bench',{rest:'yard'}],h:['chair',{rest:'roof'}],j:['chest',{loot:2,gear:'x_nitka',sec:1}],g:['bagdrop',{loot:1,gear:'x_bilet'}],T:['tree2'],l:['lamppost'],n:{u:'nabrosok',sleep:1}},
 rooms:[[12,7,29,19,'arena','goal',1],[1,1,40,23,'yard',0,1],[17,25,24,28,'living'],[9,25,15,28,'store'],[26,25,32,28,'store'],[9,30,32,34,'cor','start']],
 lights:[[20,13,[1,.8,.5],8],[10,21,[1,.76,.44],6],[31,21,[1,.76,.44],6],[11,7,[1,.76,.44],6],[30,7,[1,.76,.44],6],[5,6,[.55,.7,.95],6],[36,6,[.55,.7,.95],6],[20,27,[1,.76,.44],5],[14,32,[1,.76,.44],6],[27,32,[1,.76,.44],6],[12,26,[1,.76,.44],4],[29,27,[1,.76,.44],4]],
 start:function(M){loads().forEach(function(p){cellSet(p.x,p.y,1,1,0)});M.ph=0},
 round:async function(M){var b=M.units.filter(function(u){return u.k=='first'&&!u.dead})[0];if(!b||!b.al)return;var q=b.hp/b.max,n=q<=.25?3:q<=.5?2:q<=.75?1:0;if(n<=M.ph)return;M.ph=n;if(n>1){[[20,7]].slice(0,n==2?1:0).forEach(function(c){var p=freeNear(c[0],c[1],4);if(!p)return;var u=mkUnit('nabrosok',p[0],p[1]);u.al=1;u.seen=1;M.units.push(u);fxPaper(p[0],p[1],18)});L('С асфальта поднимается набросок.','bad')}
  if(n==1){flt(b,'Легче!','#ffd98a',1);L('Первый стирает тяжесть. Грузы поднялись: следующий рычаг уронит их.','bad');await setGrav(true,1)}
  else if(n==2){flt(b,'Тише!','#ffd98a',1);L('Первый гасит свет.','bad');M.lights=M.lights.filter(function(l){return !l.z||l.p});M.rule=='light'||(M.rule='dark');remap()}
  else{flt(b,'Хватит!','#ff7a60',1);L('Первый роняет всё, что висит.','bad');await setGrav(false,1)}}
};

