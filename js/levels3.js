'use strict';
// ================= УРОВНИ ГЛАВЫ 2 =================
// Половодье: 1 мель, 2 русло (сухое, пока вода внизу), 3 глубина всегда, 4 понтон (всплывает с водой)
(function(){var W=TIDE.WET;
function flood(M){M.units.forEach(function(u){var i=u.y*M.w+u.x;if(M.wet[i-1]&&M.wet[i+1])W(2)(M,u.x,u.y)});M.props.forEach(function(p){if(p.wet)for(var a=0;a<p.w;a++)for(var b=0;b<p.d;b++)W(2)(M,p.x+a,p.y+b)})}
function deck(M,x0,y0,x1,y1){for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var i=M.i(x,y);M.f[i]='f_metal';if(M.hz)M.hz[i]=.5}}
window.LV3={flood:flood};
LV.d1={open:1,reveal:1,wall:'w_metro',wall2:'w_panel',hw:'w_brick',decor:46,out:'вокзальная площадь, откуда вы вышли',fl:{'=':'f_paving','_':'f_concrete','.':'f_lino','H':'f_metal'},map:[
'################################################',
'#,,,,,,,,,,,,,,A,,,,,,,===,,,,,,,,,,,,,,,,,,,,,#',
'#U,%%%%%%%%%%%,,,,,%%%%%%%%%%%,,A,,HHHHHHHHHH,U#',
'#,,%:Y::::Z::%,,A,,%W......s.%,,,,,HHLLHHHHXH,,#',
'#,,%:::J::::::,,,,,%..G.M....%,,,,^HHHHHHHHHH,,#',
'#,,::::::::::%,,,,,......d...%,,,,^HHHHHHiHHE,,#',
'#,,%:j:::::I:%,,,,,%.......F.%,,Q,,HlHHHHHHHH,,#',
'#,,%%%%%::%%%%,,,,,%%%%%+%%%%%,,,,,,,,,^^,,,,,,#',
'#A______________7______===_____7_____________A_#',
'#__________________________V___________________#',
'#1111111111111111111111111111111114111111111111#',
'#22221122222222211122222222222r2224222111122222#',
'#22222a222222r222223333333333322224222222222e22#',
'#2222222222222222223mcmmmmjm3322224222222r22222#',
'#3333333222233333333mmmhmmmm4444444333333333333#',
'#3333333222233333333vmmmmmmm3333334333333333333#',
'#22r2222222222222223mmmmlmmk3322224222222222222#',
'#22222222222222b2223333333333322224222n22222222#',
'#221112222222222222222r211112222224222222211122#',
'#1111111111111111111111111111111114111111111111#',
'#______________________________________________#',
'#===7======p=====7====V======7=======E======l==#',
'##%%%%..%%.%%%%==================%%%%%+%%%%%%%##',
'##..........w.%====N======N======%oooooRo%oooo##',
'##.B...B...K..%=============j====%DooDooo%oSoy##',
'##.............==================%ooooooo%oooo##',
'##.B....P......==================%ooooToo%oooo##',
'##............%==A============A==.ooooooo%ogoo##',
'##.B...z......%=O================%oTooooo%oooo##',
'##...q......C.%==================%ooooooo+oooo##',
'##t......x....%=,,A,,,,,@,,,,,Q,=%oouoofo%ooox##',
'###############=,,,,,,,,,,,,,,,,=###############',
'################################################'],
 key:{1:W(1),2:W(2),3:W(3),4:W(4),m:{floor:'f_metal'},o:{floor:'f_parquet'},
  v:['hydrant',dev('valve',{hl:1,sec:1})],V:['hydrant',dev('valve',{hl:1})],
  c:['chest',{loot:2,gear:'g_ry_l',rr:2,sec:1}],j:['barrels'],l:['floorlamp'],k:['crate',{loot:1,sec:1}],h:['chair',{rest:'pier'}],
  a:['chest',{loot:2,gear:'x_ulitka',wet:1}],b:['bagdrop',{loot:2,wet:1,gear:'g_ry_a'}],r:['rubble',{wet:1}],n:{u:'promok'},e:['bagdrop',{loot:1,wet:1}],
  B:['bench'],z:{u:'nabrosok',sleep:1},K:['booth',{loot:1}],C:['locker',{loot:1}],t:['trash'],x:['boxes',{loot:1}],q:['machine',{loot:1}],w:['schemeboard'],P:['column'],
  D:['desk'],T:['table2'],f:['fridge',{loot:1}],u:['armchair',{rest:'pier'}],S:['shelf',{loot:1}],y:['chest',{loot:2,gear:'x_radio',sec:1}],g:['sofa'],R:['stove'],
  7:['lamppost'],N:['bench',{rest:'pier'}],A:['tree'],O:['kiosk',{loot:1}],p:{u:'promok'},Q:['dumpster',{loot:1}],E:['barrel'],
  G:['desk',{goal:'q_log',hl:1}],W:['cabinet'],s:['shelf',{loot:1}],F:['armchair'],d:['chair'],M:{floor:'f_lino'},
  X:['chest',{loot:2,gear:'g_ry_h'}],i:['chair',{rest:'roof'}],Y:['workbench',{loot:1}],Z:['locker',{loot:1}],I:['crate',{loot:1}],J:{u:'skrepka',sleep:1},U:['tree2']},
 rooms:[[2,23,13,30,'kassa'],[34,23,40,30,'living'],[42,23,45,30,'store'],[20,3,28,6,'kassa','goal'],[4,3,12,6,'store'],[35,2,44,6,'yard',0,1],[1,8,46,9,'yard',0,1],[1,20,46,21,'yard',0,1],[15,22,32,31,'yard','start',1]],
 lights:[[17,21,[1,.76,.44],6,2.2],[29,21,[1,.76,.44],6,2.2],[4,21,[1,.76,.44],5,2.2],[16,8,[1,.76,.44],6,2.2],[31,8,[1,.76,.44],6,2.2],[24,16,[.95,.8,.5],5,1.4],[23,4,[.55,.95,.7],5,1.6],[37,25,[1,.6,.35],7,1.7],[44,26,[.9,.6,.4],4,1.6],[40,4,[.6,.75,1],6,2.4],[8,26,[.6,.75,.95],6,2.4],[8,4,[.8,.7,.5],5,1.6]],
 init:function(M){flood(M);deck(M,20,13,27,16);pats(M,[['promok',[[11,21],[20,21],[20,24],[11,20]]],['promok',[[38,17],[31,18],[30,12],[38,13]]]])},
 steps:function(M){var v=by(M,'V');return[{t:'Перейти реку. Посуху: по дну у западного брода. По воде: пустить её вентилем и пройти по понтонам',go:'Вентиль',p:v,done:function(){return H.y<10||M.goal.done}},{s:'Взять журнал в кассе паромщика',t:'Найти кассу паромщика на том берегу и взять судовой журнал',go:'Касса паромщика',p:M.goal,done:function(){return M.goal.done}}]},
 opts:function(M){var c=by(M,'c');return[{t:'добраться до баржи посреди реки, когда вода высокая',rw:90,done:function(){return c.done}}]},
 onGoal:function(M){L('Журнал у вас. Обратно можно любой дорогой, никто не торопит.','good')}
};

// ---------- общее
EN.olya={n:'Оля',at:'asya',sc:.72,hp:30,ap:8,arm:0,acc:0,dmg:[1,1],melee:1,cost:4,ai:'melee',sight:1,xp:0,human:1,sn:'human',tint:[1.35,.72,.66],d:'Ей девять. Рисует двери.'};
CON.d1.wants=['rita','marauder'];CON.d4.wants=['asya'];CON.d5.wants=['collector','marta'];CON.dfin.wants=['first'];CON.d2.wants=['asya'];
function npc(M,k,x,y,o){var u=mkUnit(k,x,y);u.team=0;u.npc=1;u.al=0;if(o)Object.keys(o).forEach(function(q){u[q]=o[q]});M.units.push(u);return u}
function nl(t){return function(){return say(null,t)}}
LV3.npc=npc;
LV.d1.start=function(M){TIDE.init(0);npc(M,'parom',24,4,{chat:function(){return M.goal.done?say('parom','Рейс закрою сам. Идите, пока сухо. Или пока мокро, это как вам больше нравится.'):say('parom','Журнал на столе. Подойдёте, поговорим.')}});
 if(!CH2.state.ritaHome()&&!F('m_d1_bar'))npc(M,'rita',36,26,{mark:1,meetR:5,meetF:function(){return CH2mid('d1_bar')}})};

// ================= ОБРАЗЦОВЫЙ ДОМ: найди отличие =================
var ODD={'1':'В образцовой гостиной растёт дерево. Настоящее, с корнями в паркете. Записано.','2':'Вместо торшера уличный фонарь. Он немного смущается. Записано.','3':'На месте кресла пожарный кран. Жильцы вытирают с него пыль. Записано.'};
DEV.odd={ap:1,s:'page',t:'Записать: лишняя вещь',f:function(p){p.done=1;p.hl=0;M.odd=(M.odd||0)+1;L(ODD[p.ch],'good');SND.play('goal',.5);if(M.odd>=3){M.props.forEach(function(q){if(q.gate)gate(q,1)});SND.play('relay',.6);L('Лишние вещи сошлись. Витрина в северном доме открыла турникеты.','good')}else UI.toast('Отличий найдено: '+M.odd+' из 3','good')}};
LV.d2={open:1,reveal:1,wall:'w_brick',wall2:'w_paper',hw:'w_brick',decor:14,out:'начало улицы, где вы вошли',fl:{'=':'f_paving','.':'f_parquet','o':'f_marble','H':'f_grass'},map:[
'################################################',
'#t,,,,,,,,,,,,,,,,,,========,,,,,,,,,,,,,,,,,,t#',
'#,,,,,,,,,,,,,,,,,%%%%%%%%%%%%,,,,,,,,,,,,,,,,,#',
'#,,,,,,,,,,,,,,,,,%oooooooooo%,,,,,,,,,,,,,,,,,#',
'#,,%%%%%%%%%%%%%,,%oVooGoKoVo%,,%%%%%%%%%%%%%,,#',
'#,,%B..Q..W..k.%,,%oooooooooo%,,%B..Q..W..k.%,,#',
'#,,%...........%,t%oooooooooo%t,%...........%,,#',
'#,,%S....T...1.%,,%oVooooooVo%,,%S....T...P.%,,#',
'#,,%...........%,,%oocoooocoo%,,%...........%,,#',
'#,,%.........l.%,,%oooooooooo%,,%.........2.%,,#',
'#,,%a..........%,,%%%%%ZZ%%%%%,,%a..........%,,#',
'#,,%...........%,,,,========,,,,%...........%,,#',
'#,,%...D..x....%,,,,========,,,,%...D..x....%,,#',
'#,,%%%%%%+%%%%%%,t,,========,,t,%%%%%%+%%%%%%,,#',
'#,,,,,,,,,,,,j,,,,,,========,,,,,,j,,,,,,,,,,,e#',
'#,,,,,,,,,,,,,,,,,,7========7,,,,,,,,,,,,,,,,,,#',
'#=HpHHHHH==============================HHuHHpH=#',
'#=HhHHHHH^======z=====F===============^HHHHHyH=#',
'#=HHHHHHH^=====================s======^HHHHHHH=#',
'#=HpHHHHH==============================HHHHHpH=#',
'#n,,,,,,,,,,,,,,,,,7========7,,,,,,,,,,,,,,,,,,#',
'#,,,,,,,,,,,,,,,,,,,========,,,,,,,,,,,,,,,,,,,#',
'#,,%%%%%%+%%%%%%,t,,========,,t,%%%%%%+%%%%%%,,#',
'#,,%B..Q..W..k.%,,,,========,,,,%B..Q..W..k.%,,#',
'#,,%...........%,,,,b=====b=,,,,%...........%,,#',
'#,,%S....T...P.%,,,,========,,,,%S....T...P.%,,#',
'#,,%...........%,,,,========,,,,%...........%,,#',
'#,,%.........l.%,,,,========,,,,%.........l.%,,#',
'#,,%3..........%,t,,b=====b=,,t,%a..........%,,#',
'#,,%...........%,,,,========,,,,%...........%,,#',
'#,,%...D..x....%,,,,========,,,,%...D..x....%,,#',
'#,,%%%%%%%%%%%%%,,,,========,,,,%%%%%%%%%%%%%,,#',
'#,,,,,,,,,,,,,w,,,q,========,q,,,,,,,,,,,,,,,,,#',
'#,,,,,,,,,,,,,,,,,,,===@====,,,,,i,,,,,,,,,,,,,#',
'#t,,,,,,,,,,,,,,,,,,========,,,,,,,,,,,,,,,,,,t#',
'################################################'],
 key:{o:{floor:'f_marble'},B:['bed'],Q:['tv'],W:['wardrobe'],k:['shelf',{srch:1},1],S:['sofa'],T:['table2'],P:['plant'],l:['floorlamp'],a:['armchair'],D:['desk'],x:['chest',{loot:1}],
  1:['tree',dev('odd')],2:['lamppost',dev('odd')],3:['hydrant',dev('odd')],Z:['turnstile',{gate:'Z'}],G:['desk',{goal:'q_list',hl:1}],V:['column'],c:['chest',{loot:2,gear:'g_ti_b',rr:2,sec:1}],K:{u:'shtamp'},
  h:['bench',{rest:'model'},1],y:['chest',{loot:2,gear:'x_nitka',rr:2}],p:['plant'],u:['chair',{rest:'model'}],t:['tree2'],7:['lamppost'],b:['bench',{rest:'yard'}],F:['inkpool'],q:['trash',{loot:1}],j:['bagdrop',{loot:1}],w:['bagdrop',{loot:1,gear:'g_ti_f'}],i:['crate',{loot:1}],n:['barrel'],e:['crate',{loot:1,gear:'d_glush'}],
  z:{u:'zhilec'},s:{u:'zhilec'}},
 rooms:[[4,5,14,12,'living'],[33,5,43,12,'living'],[4,23,14,30,'living'],[33,23,43,30,'living'],[19,3,28,9,'archive','goal'],[2,16,9,19,'yard',0,1],[38,16,45,19,'yard',0,1],[17,20,30,34,'yard','start',1]],
 lights:[[19,15,[1,.8,.5],6,2.2],[28,15,[1,.8,.5],6,2.2],[19,20,[1,.8,.5],6,2.2],[28,20,[1,.8,.5],6,2.2],[9,8,[1,.86,.6],8,1.8],[38,8,[1,.86,.6],8,1.8],[9,26,[1,.86,.6],8,1.8],[38,26,[1,.86,.6],8,1.8],[23,6,[.9,.95,1],7,1.8]],
 init:function(M){pats(M,[['zhilec',[[16,17],[16,24],[26,21],[12,18]]],['zhilec',[[31,18],[31,26],[22,30],[36,17]]]])},
 start:function(M){M.odd=0;M.props.forEach(function(p){if(p.gate)gate(p,0)})},
 steps:function(M){return[{s:'Найти три лишние вещи',t:'Четыре квартиры обставлены одинаково, но в трёх есть лишняя вещь. Найти все три',go:'',bot:function(){return M.props.filter(function(p){return p.dev=='odd'&&!p.done})[0]},done:function(){return M.odd>=3||M.goal.done}},{t:'Забрать эталонный лист из витрины на севере',go:'Витрина',p:M.goal,done:function(){return M.goal.done}}]},
 opts:function(M){return[]},
 onGoal:function(M){L('Лист у вас. Жильцы сделали вид, что ничего не пропало.','good')}
};

// ================= НАСОСНАЯ: налить, перейти, спустить =================
DEV.vin={ap:2,s:'relay',ok:function(){return !M.tide},t:function(){return M.smp?'Впуск: наполнить бассейны':'Впуск: наполнить бассейны (пробоотборник ещё не стоит)'},f:function(){SND.play('water',.9);TIDE.set(1);noise(H.x,H.y,6,'плеск');L('Бассейны наполняются. Мостки всплыли: по ним можно дойти до насосной.','good');CH2mid('d3_two')}};
DEV.vout={ap:2,s:'relay',ok:function(){return !!M.tide},t:'Сброс: спустить воду',f:function(){SND.play('water',.9);TIDE.set(0);noise(H.x,H.y,6,'плеск');L(M.smp>1?'Вода ушла. Проба ждёт на дне восточного бассейна.':'Вода ушла. На дне видно, что она оставила.','good')}};
DEV.probe={ap:1,s:'hit_metal',t:'Поставить пробоотборник',f:function(p){p.done=1;p.hl=0;M.rem(p);M.smp=1;M.goal.lock=0;M.goal.wait=1;M.goal.hide=0;L('Пробоотборник стоит на дне. Теперь нужна вода: вентиль впуска у дороги.','good')}};
LV.d3={cut:[[0,0,13,3],[0,31,13,33],[34,31,47,33]],open:1,reveal:1,wall:'w_factory',wall2:'w_factory',hw:'w_brick',decor:60,out:'дорога, по которой пришли',fl:{'_':'f_concrete','.':'f_metal','H':'f_metal'},map:[
'################################################',
'#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
'#,t,,,,t,,,,,,%%%%%%%%%%%%%%%%%%%%,,,HHHHHHHHH,#',
'#,,,,,,,,,,t,,%.g..g..M....g..g..%,,,HiHHHHHyH,#',
'#_____________%..................%___HHLLHHHHH_#',
'#___Q_________%...................___HHHHHhHHH_#',
'#________E____%x....o..........s.%___HlHHHHHEH_#',
'#_____________%..I........O..I...%___HHHHHHHHH_#',
'#_C___k_______%.................l%__v___^^_____#',
'#___________7_%%%%%%%%%++%%%%%%%%%_7___________#',
'#______________________________________________#',
'#___112222224222222222____222222224222222211___#',
'#___1122222242222222r2____222222224222222211___#',
'#___112e22224222mmmm22____22a2222242*2222211___#',
'#___112222224222mcmm22____222222224222222211___#',
'#___112222224222mmmm22____222222224222222211___#',
'#___11222222422224222221r2222222224222222211___#',
'#___1122222244444444444444444444444222222211___#',
'#___1122222242222222222222222242224222222211___#',
'#___112222224222222222____22mmmm224222222211___#',
'#___1122r222422n222222____22mdmm224222r22211___#',
'#___11222222422222r222____22mmmm224222222b11___#',
'#___112222224222222222____222222224222222211___#',
'#___112222224222222222____222222224222222211___#',
'#______________________________________________#',
'#_____________7________________7_%%%%%%%%%%____#',
'#__k______V_____________q________%.D..u.S.%_C__#',
'#_________________b______________%........%____#',
'#_____R___________________EE_____+........%____#',
'#___________________@____________%....f..w%____#',
'#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,%%%%%%%%%%,t,,#',
'#,,,,,,,t,,,,,,,p,,,,,,,,,,,t,,,,,,,,,t,,,,,,,,#',
'#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
'################################################'],
 key:{1:W(1),2:W(2),3:W(3),4:W(4),m:{floor:'f_metal'},
  '*':function(M,x,y){W(2)(M,x,y);W(2)(M,x+1,y);M.put('subbench',x,y-1,0,dev('probe',{wet:1,hl:1}));M.goal=M.put('barrel',x,y,0,{goal:'q_probe',hl:1,wet:1,hide:1,lock:1})},
  V:['hydrant',dev('vin',{hl:1})],v:['hydrant',dev('vout',{hl:1})],c:['chest',{loot:2,gear:'g_pr_h',rr:2}],d:['chest',{loot:2,gear:'g_ry_b',rr:2}],
  a:['chest',{loot:2,wet:1,gear:'g_ry_f'}],e:['bagdrop',{loot:2,wet:1}],b:['bagdrop',{loot:1,wet:1,gear:'d_grav'}],r:['rubble',{wet:1}],n:{u:'promok'},q:{u:'inspector'},s:{u:'klyaksa'},o:['bagdrop',{loot:1}],
  g:['generator'],I:['pipes'],M:['machine',{hl:0}],x:['chest',{loot:2,gear:'g_pr_a'}],O:['crates'],l:['floorlamp'],7:['lamppost'],y:['chest',{loot:2,gear:'x_term',rr:2}],h:['chair',{rest:'roof'}],i:['bagdrop',{loot:1}],E:['barrel'],
  Q:['tank'],C:['concblock'],k:['crate',{loot:1}],R:['garage',{srch:1}],t:['tree'],p:['bench',{rest:'yard'}],S:['locker',{loot:1}],D:['desk'],u:['armchair',{rest:'any'}],f:['chest',{loot:1}],w:['cabinet',{loot:1}]},
 rooms:[[15,3,32,8,'pumps'],[34,26,41,29,'store'],[37,2,45,7,'yard',0,1],[4,11,21,23,'yard',0,1],[26,11,43,23,'yard','goal',1],[1,24,31,32,'yard','start',1]],
 lights:[[35,9,[1,.8,.5],6,2.2],[12,9,[1,.8,.5],6,2.2],[14,25,[1,.8,.5],6,2.2],[31,25,[1,.8,.5],6,2.2],[20,5,[.7,.9,1],7,1.8],[28,5,[.7,.9,1],7,1.8],[18,14,[1,.75,.4],4,1.2],[29,20,[1,.75,.4],4,1.2],[41,4,[.6,.75,1],7,2.4],[37,27,[1,.75,.45],6,1.7]],
 init:function(M){flood(M);deck(M,16,13,19,15);deck(M,28,19,31,21);pats(M,[['promok',[[15,20],[8,15],[10,22]]],['inspector',[[24,26],[24,20],[24,12],[30,25]]]])},
 start:function(M){TIDE.init(1);M.smp=0;M.goal.hide=1},
 onTide:function(M,h){if(h&&M.smp==1){M.smp=2;setTimeout(function(){if(M&&M.lv===LV.d3&&T.mode!='c'&&!T.over)CH2mid('d3_flooded')},2600)}},
 tick:function(M){if(M.tide&&H.y<10&&!F('m_d3_five'))CH2mid('d3_five')},
 steps:function(M){var a=by(M,'V'),b=by(M,'v');return[{s:'Спустить воду в насосной',t:'Бассейны полны. Перейти по мосткам к насосной и спустить воду',go:'Сброс',p:b,done:function(){return !M.tide||M.smp>0||M.goal.done}},{s:'Поставить пробоотборник на дно',t:'Спуститься в восточный бассейн и поставить пробоотборник на дно',go:'Дно бассейна',p:M.props.filter(function(p){return p.dev=='probe'})[0],done:function(){return M.smp>0}},{t:'Пустить воду вентилем впуска',go:'Впуск',p:a,done:function(){return M.smp>1}},{s:'Спустить воду в насосной',t:'Перейти по мосткам к насосной и спустить воду',go:'Сброс',p:b,done:function(){return M.smp>1&&!M.tide||M.goal.done}},{t:'Забрать пробу со дна',go:'Проба',p:M.goal,done:function(){return M.goal.done}}]},
 opts:function(M){return[]},
 onGoal:function(M){L('Проба у вас. Вода никуда не торопится, вы тоже.','good')}
};

// ================= САДОВАЯ ДО СНОСА: проводить Олю =================
DEV.chalk={ap:1,s:'page',ok:function(){return M.oly==1&&olNear(5)},t:'Попросить Олю дорисовать дверь',f:function(p){var q={32:[32,14],43:[43,14],38:[39,28]}[p.x]||[p.x,p.y-1],i=M.i(q[0],q[1]);p.done=1;M.rem(p);M.wl[i]=null;M.b[i]=0;M.o[i]=0;M.c[i]=0;M.f[i]='f_paving';M.dirty=1;M.D=M.bfs(H.x,H.y);relight(1);SND.play('door',.7);var o=ol();if(o){face(o,{x:q[0],y:q[1],fx:q[0],fy:q[1]})}L('Мел, ручка, петли. Дверь открылась туда, где её никогда не было.','good')}};
function ol(){return M.units.filter(function(u){return u.k=='olya'})[0]}
function olNear(r){var o=ol();return !!o&&dist(o,H)<=r}
LV.d4={cut:[[0,0,7,6]],open:1,reveal:1,wall:'w_brick',wall2:'w_stair',hw:'w_brick',decor:50,out:'дверь в конце улицы',fl:{'_':'f_asphalt','=':'f_paving','.':'f_lino','H':'f_concrete'},map:[
'####################################################',
'#,,,,,,,,,,,,,,,,,,,,,,,===,,,,,,,,,,,,,,,,,,,,,,,,#',
'#,,,,,,,,,,,,,,,,,,,,,,,===,%%%%%%%%%%%%%%%%%%%%%%,#',
'#,,T,,,,,HHHHHH,,,,,,,,,===,%,,,,,,,,,%,,,,,,,,,,%,#',
'#,,,,,,,,HlHHlH,,,T,,,,,===,%,T,,,,T,,%,,t,,,,T,,%,#',
'#,,,,,,,,HHHHHH,,,,,,,,,===,%,,,,,,,,,%,,,,,,,,,,%,#',
'#,,,,,t,,HHHHHH,,,,,,,,,===,%,,,,,,,,,%,,,,,,,,,,%,#',
'#,,,,,,,,uHHHwH,,,,,,x,,===,%,,,,,,,,,%,,,,,,7,,,%,#',
'#,c,,,,,,HHHHHH,,,,,,,,,===,%,,,,h,,7,%,,,,,,,,,,%,#',
'#,,,,,,,,,,^^,,,,t,,,,,,===,%,a,,,,,,,%,,,m,,,g,,%,#',
'#,,,,,,,,,,==,,,,,,,,,,,===,%,,,,,,,,,%,,,,,,,,,,%,#',
'#,,,S,,,,,,==,,,,,,,,,,,===,%,,,,,,,,,%,,,,,,,,,,%,#',
'#,,,,,,,,,,==,,,,,,,,,,,===,%,t,,,,k,,%,,p,,,,,k,%,#',
'#,,,,,,,b,,==,b,,,,S,,,,===,%,,,,,,,,,%,,,,,,,,,,%,#',
'#,t,,,n,,,,==,,,,,,,,,,,===,%%%%%%%%%%%%%%%%%%%%%%,#',
'#,,,,,,,,,,==,,,,,,,,,,,===,,,,,1,,,,,,,,,,2,,,,,,,#',
'#====7============7=================O==============#',
'#_______________________===________________________#',
'#___________________X___===_____________________e__#',
'#_______________________===________________________#',
'#_j_____________________===________________________#',
'#==============================7=============7=====#',
'#,,,,,,,,,,,,,,j,,,,,,,,===,,,,,,,,,,,,,,,,,,,,,,,,#',
'#,%%%%%%+%%%%%,,,,,,,,,,===,,,,,,,,,,,,%%%%%%%%%%%,#',
'#,%W......B..%,,,,,,,,7,===,,G,,G,,G,,,%,,,,,,,,,%,#',
'#,%........r.%,,S,,,,,,,===,,,,,,,,,,,,%,,,T,,,p,%,#',
'#,%..........%,,,,,,,,,,===,,,,,,,,,,,,%,,,,,,,,,%,#',
'#,%f..........,,,,,,T,,,===,,,,,,,,,,,,%,,,,,,,,,%,#',
'#,%....%......,,,,,,,,,,===,,,,,,E,,,,3%,,,,,,,,,%,#',
'#,%..P.%.....%,,,,,,,,,,===,,,,,,,,,,,,%,,,,,,,,,%,#',
'#,.o...%...z.%,,,,,,,,,,===,,,y,,,,,t,,%,,,,,,q,,%,#',
'#,%....+.....%,,t,,,,,,,===,,,,,,,,,,,,%,,h,,,,,,%,#',
'#,%d...%.x...%,,,,,,,C,,=@=,,,,,,,,,,,,%,,,,,,,,,%,#',
'#,%%%%%%%%%%%%,,,,,,,,,,===,,,,,,,,,,,,%%%%%%%%%%%,#',
'#,,,,,,,,,,,,,,,,,,,,,,,===,t,,,,,,,,,,,,,,,,,,,,,,#',
'####################################################'],
 key:{1:['sketchtall',dev('chalk',{sec:1})],2:['sketchtall',dev('chalk',{sec:1})],3:['sketchtall',dev('chalk',{sec:1})],
  a:['chest',{loot:2,gear:['g_dv_f','c_yard1'],rr:2,sec:1}],h:['bench',{rest:'yard',sec:1}],k:['crate',{loot:1,sec:1}],g:['chest',{loot:2,gear:'g_dv_b',rr:3,sec:1}],m:['swing'],p:['plant'],q:['chest',{loot:2,gear:['duplet'],rr:2,sec:1}],
  l:['column'],w:['sketchcube'],u:['bagdrop',{loot:1}],T:['tree2'],t:['tree'],S:['swing',{rest:'swing'}],b:['bench',{rest:'yard'}],n:{u:'nabrosok',sleep:1},z:{u:'nabrosok',sleep:1},r:{u:'klyaksa',sleep:1},X:{u:'lastik'},
  x:['bagdrop',{loot:1,gear:'x_klub'}],c:['chest',{loot:1}],W:['wardrobe'],B:['bed'],f:['fridge',{srch:1}],d:['chest',{loot:2,gear:'g_dv_a'}],P:['table2'],o:['crate',{loot:1}],C:['tree'],j:['trash'],G:['garage',{srch:1}],y:['bagdrop',{loot:1,gear:'d_obmot'}],E:['barrel'],7:['lamppost'],O:['kiosk',{loot:1}],e:['boxes',{loot:1}]},
 rooms:[[9,3,14,8,'yard','goal',1],[1,1,22,15,'yard',0,1],[29,3,37,13,'yard',0,1],[39,3,48,13,'yard',0,1],[40,24,48,32,'yard',0,1],[3,24,12,27,'flat'],[3,29,6,32,'flat'],[8,29,12,32,'flat'],[14,22,38,34,'yard','start',1]],
 lights:[[5,16,[1,.8,.5],6,2.2],[18,16,[1,.8,.5],6,2.2],[31,21,[1,.8,.5],6,2.2],[45,21,[1,.8,.5],6,2.2],[22,24,[1,.8,.5],6,2.2],[36,8,[.8,1,.7],6,2],[45,7,[1,.7,.8],6,2],[11,5,[1,.85,.55],8,1.8],[8,26,[1,.75,.45],6,1.7],[44,28,[.7,.85,1],6,2]],
 init:function(M){pats(M,[['lastik',[[20,18],[36,19],[46,18],[30,17]]]])},
 start:function(M){M.oly=0;npc(M,'olya',11,5,{mark:1,meetR:4,meetF:function(){T.busy++;return CH2.STORY.goal.d4().then(function(){T.busy--;M.oly=1;L('Оля идёт с вами. Рядом с ней шаги звучат вдвое тише.','good');UI.hud()})},chat:function(){return say('olya','Я тут. Пойдём, а то выкипит.')}});M.ns=1},
 tick:function(M){var o=ol();if(!o||T.over)return;if(M.oly){follow(o);M.escOk=dist(o,H)<6;
   M.units.forEach(function(u){if(u.k=='nabrosok'&&!u.dead&&!u.al&&u.hs&&!u.sleep&&dist(u,H)<11&&!M.wk){M.wk=1;CH2mid('d4_wake').then(function(){u.dead=1;u.gone=1;M.units=M.units.filter(function(v){return v!==u});SND.play('door',.5);UI.hud()})}
    if(u.k=='lastik'&&u.seen&&!u.dead&&!F('m_d4_lastik'))CH2mid('d4_lastik')})}},
 steps:function(M){return[{t:'Найти Олю: в павильоне старого парка горит свет',go:'Павильон',x:11,y:6,done:function(){return !!M.oly}},{t:'Довести Олю до двери. По дороге можно заглянуть в закрытые дворы: у стен, где начат мел',go:'Дверь',p:M.props.filter(function(p){return p.exit})[0],done:function(){return false}}]},
 opts:function(M){var C=M.props.filter(function(p){return p.dev=='chalk'});return[{t:'открыть с Олей все три закрытых двора',rw:120,done:function(){return C.every(function(p){return p.done})}}]}
};
var nz3=noise;noise=function(x,y,r,w){if(M&&M.oly&&T.mode!='c')r*=.5;return nz3(x,y,r,w)};
var nq3=noiseQ;noiseQ=function(x,y,r){if(M&&M.oly&&T.mode!='c')r*=.5;return nq3(x,y,r)};

// ================= ПРАВЛЕНИЕ: не слой, а этаж =================
var W5={front:[24,34],vera:[8,30],marta:[41,30],roof:[25,12],water:[45,26]};
var D5=[
'##################################################',
'#.............%....................%.............#',
'#..V.V.V......%.p....p.p.....W.....%..W..W.......#',
'#..........m..%...........R.....t..%..........e..#',
'#.............%...G................%.............#',
'#..V.V.V......%...............l..u.%.............#',
'#.............+%%%%%%%%%%+%%%%%%%%%+..O...u......#',
'#...........z.%....................%...........P.#',
'#.............%.P................P.%.............#',
'#%%%%%+%%%%%%%%%%%%%%%%%..%%%%%%%%%%%%%%%%%+%%%%%#',
'#...........P.%,,,,,,,,====,,,,,,,,%.j.........P.#',
'#.D...D.......%,HHHHH,,====l,,,,,,,%.............#',
'#.........o...%,HhHHH^,====,,,T,,,,%....Q.Q......#',
'#.............%,HHHHH,,====S,,,,,t,%.............#',
'#.D...D.......%,,,,,,,,====,,,,n,,,%....o..o.....#',
'#.............%====================%.............#',
'#..q......i....====================...........d..#',
'#...........P.%====================%.............#',
'#%%%%%+%%%%%%%%,,,,,,S,====,,,,,,,,%%%%%%%%+%%%%%#',
'#.............%,t,,,,,,====,,HHHHH,%.............#',
'#..A.A.A....k.%,,,,T,,,====,^HHHyH,%..f.v...B....#',
'#.............%,,a,,,,l====,,HHHHH,%.............#',
'#.............%,,,,,,,,====,,,,,,,,%...........k.#',
'#..A.A.A......%%%%%%%%%%..%%%%%%%%%%.......s.....#',
'#................................................#',
'#.g......r..P.........................u.......w..#',
'#................................................#',
'#%%%%%%%+%%%%%%%%%%%%%%%..%%%%%%%%%%%%%%%+%%%%%%%#',
'#================================================#',
'#================================================#',
'#===============p====t======t====p===============#',
'#=========b===========================b==========#',
'#================================================#',
'#=======c====p======l=========l=====p=====x======#',
'#================================================#',
'##################################################'];
LV.d5={fur:[['cardindex',2,24],['readdesk',9,22],['foldercart',12,22],['ladder',9,19],['copier',39,10],['paperstack',45,10],['plotter',38,15],['mimeo',47,14],['copier',9,10],['paperstack',11,11]],cut:[[0,29,5,35],[44,29,49,35]],open:0,reveal:1,wall:'w_ortos',wall2:'w_ortos',hw:'w_ortos',decor:10,out:'откуда вошли',fl:{'=':'f_paving','.':'f_marble','H':'f_grass'},get map(){var p=W5[G&&F('way')]||W5.front;return D5.map(function(r,y){return y==p[1]?r.slice(0,p[0])+'@'+r.slice(p[0]+1):r})},
 key:{p:['plant'],b:['bench',{rest:'roof'}],l:['lamppost'],x:['chest',{loot:2,gear:'g_ar_b',rr:2}],c:['crate',{loot:1}],t:['tree2'],h:['bench',{rest:'ortos'}],y:['chest',{loot:2,gear:'x_chas',rr:3}],T:['tree2'],S:['bench',{rest:'ortos'}],a:['bagdrop',{loot:1}],
  D:['desk'],P:['plant'],o:['chair'],q:['cooler'],A:['archive'],k:['cabinet',{loot:1}],g:['locker',{loot:1}],r:['boxes',{loot:1}],V:['server'],m:['terminal'],z:['chest',{loot:2,gear:'d_shnur'}],Q:['table2'],d:['bagdrop',{loot:1}],f:['fridge',{loot:1}],v:['vending',{srch:1}],B:['sofa',{rest:'ortos'}],w:['wardrobe',{loot:1}],u:['armchair',{rest:'any'}],s:['boxes',{loot:1}],
  W:['wardrobe'],e:['chest',{loot:2,gear:'g_ar_a'}],O:['desk'],G:['desk'],R:['desk',{goal:'q_skey',hl:1}],
  i:{u:'inspector'},j:{u:'inspector'},n:{u:'collector'}},
 rooms:[[1,1,13,8,'server'],[1,10,13,17,'office'],[1,19,13,26,'archive'],[15,10,34,22,'yard',0,1],[36,1,48,8,'office'],[36,10,48,17,'office'],[36,19,48,26,'kitchen'],[15,1,34,5,'study','goal'],[15,7,34,8,'office'],[1,28,48,34,'yard','start',1]],
 lights:[[20,33,[1,.85,.6],6,2.2],[30,33,[1,.85,.6],6,2.2],[22,21,[1,.85,.6],6,2.2],[27,11,[1,.85,.6],6,2.2],[6,4,[.5,.8,1],7,1.8],[7,13,[.95,.95,.9],8,1.9],[7,22,[.95,.9,.8],8,1.9],[42,4,[.95,.95,.9],8,1.9],[42,13,[.95,.95,.9],8,1.9],[42,22,[1,.9,.7],8,1.9],[26,3,[1,.8,.5],8,1.8],[24,8,[.95,.95,.9],8,1.9],[24,25,[.95,.95,.9],8,1.9]],
 init:function(M){pats(M,[['inspector',[[10,15],[5,15],[8,19],[8,25]]],['inspector',[[37,11],[43,16],[43,20],[40,24]]],['collector',[[31,14],[24,16],[17,17],[25,21]]]])},
 start:function(M){M.alm=0;var k={duty:'marta',dead:'demin2',free:'lapin'}[CH2.state.marta()];npc(M,k,24,8,{mark:1,meetR:4,meetF:function(u){T.busy++;return CH2.captain().then(function(){T.busy--;if(u.npc){M.units=M.units.filter(function(v){return v!==u});L('Пост у кабинета свободен.','good')}UI.hud()})}})},
 tick:function(M){},
 steps:function(M){return[{s:'Пройти к кабинету на севере',t:'Пройти к кабинету на севере этажа: через зимний сад или в обход по отделам',go:'Кабинет',p:M.goal,done:function(){return M.goal.done}}]},
 opts:function(M){return[{t:'забрать ключ, ни разу не подняв тревогу',rw:150,keep:1,ok:function(){return !M.alm},done:function(){return M.goal.done&&!M.alm}}]},
 onGoal:function(M){L('Ключ сверки у вас. Инспекторам до него уже нет дела.','good')}
};
var sc3=startCombat;startCombat=function(){var r=sc3.apply(this,arguments);if(M&&M.lv===LV.d5&&!M.alm){M.alm=1;setTimeout(function(){if(M&&M.lv===LV.d5&&!T.over)CH2mid('d5_alarm')},900)}return r};

// ================= СВЕРКА: город как раскрытая книга =================
DEV.lock={ap:1,s:'relay',ok:function(){return colDone()},t:'Повернуть ключ в переплёте',f:async function(p){if(M.fin)return;M.fin=1;T.busy++;var e=await CH2.bossDown();T.busy--;T.over=1;if(HT){var r=HT;HT=null;r()}G.done.dfin=1;save('',1);SND.music('title');await UI.fade(1);T.mode='x';await UI.fade(0);await CH2.finale(e);save('',1);await UI.endScreen(e);if(FAST)return toBase(1)}};
function cols(){return M.units.filter(function(u){return u.k=='col_l'||u.k=='col_r'})}
function colDone(){var c=cols();return !!M.met&&c.length>0&&c.every(function(u){return u.dead})}
LV.dfin={cut:[[0,31,9,37],[39,31,48,37]],open:1,reveal:1,wall:'w_brick',wall2:'w_paper',hw:'w_brick',decor:40,out:'дверь на корешке книги',fl:{'_':'f_asphalt','=':'f_marble','.':'f_parquet',':':'f_dirt','H':'f_concrete'},map:[
'#################################################',
'#,,,,,,,,,,,,,,,,,,,=========,,,,,,,,,,,,,,,,,,,#',
'#,t,,,,,,,t,,,,,,,t,====Z====,t,,,,,,,t,,,,,,,t,#',
'#,,,,,,,,,,,,,7,,,,,=========,,,,,7,,,,,,,,,,,,,#',
'#__%%%%%%%%%%_________==P==_________%%%%%%%%%%__#',
'#__%B...W...%_________=====_________%..W...B.%__#',
'#__%........%__HHHHHH_=====_HHHHHH__%........%__#',
'#__%......l.%__HhHHpH_==P==_HpHHhH__%.l......%__#',
'#__%.........__HHHHHH_=====_HHHHHH__.........%__#',
'#__%T.......%__HcHHHH_=====_HHHHcH__%......T.%__#',
'#__%..z...a.%__HHHHHH_=====_HHHHHH__%.a......%__#',
'#__%k.s.....%____^^___=====___^^____%.....s.k%__#',
'#__%%%%%+%%%%_________=====_________%%%%+%%%%%__#',
'#_____________________==P==_____________________#',
'#,,,,,,,,,,,,,,,,,,,,,=====,,,,,,,,,,,,,,,,,,,,,#',
'#,,,t,,,,,,,,,,,,,,t,,=====,,t,,,,,,,,,,,,,,.,,,#',
'#,,,,,,,,b,,,,,,,,,,,,==P==,,,,,,,,,,,b,n,,,,,,,#',
'#,,,,,,,,,,,,,,7,,,,,,=====,,,,,,7,,,,,,,,,,,,,,#',
'#_____________________=====_____________________#',
'#____________O________=====_______O_____________#',
'#___::::::__________C_=====_C__________::::::___#',
'#___::::::____________=====____________::::::___#',
'#___::S:::_______K____==P==___K________::S:::___#',
'#___::::::____________=====____________::::::___#',
'#___::::::__C_________=====_________C__:::z::___#',
'#___:x::::____________==P==____________::::x:___#',
'#___::::::____________=====____________::::::___#',
'#____________j____C___=====___C____j____________#',
'#__7__________________=====__________________7__#',
'#_______n_____________=====_____________________#',
'#,,,,,,,,,,,,,,,,,,,E,=====,E,,,,,,,,,,,,,,,,,,,#',
'#,,,,,,,,,,,,,,,,,,,,,==P==,,,,,,,,,,,,,,,,,,,,,#',
'#,,,,t,,,,,,,,,,,,,,,,=====,,,,,,,,,,,,,,,,t,,,,#',
'#,,,,,,,,,,,b,,,,,,,,,==@==,,,,,,,,b,,,,,,,,,,,,#',
'#,,,,,,,,,,,,,,,,t,,,,=====,,,,t,,,,,,,,,,,,,,,,#',
'#,,,,,,,,t,,,,,,,,,,,,==P==,,,,,,,,,,,,t,,,,,,,,#',
'#,,,,,,,,,,,,,,,,,,,,,=====,,,,,,,,,,,,,,,,,,,,,#',
'#################################################'],
 key:{P:['column'],Z:['core',dev('lock',{hl:1})],B:['sofa'],W:['wardrobe',{srch:1}],l:['floorlamp'],T:['table2'],s:['chest',{loot:2}],a:['armchair',{rest:'any'}],k:['cabinet',{loot:1}],h:['chair',{rest:'roof'}],p:['plant'],c:['chest',{loot:2,gear:'gaff'}],S:['swing',{rest:'swing'}],x:['bagdrop',{loot:1}],O:['kiosk',{loot:1}],C:['concblock'],K:['dumpster'],j:['crate',{loot:1}],7:['lamppost'],t:['tree2'],b:['bench',{rest:'final'}],E:['barrel'],z:{u:'zhilec'},n:{u:'nabrosok',sleep:1}},
 rooms:[[4,5,11,11,'living'],[37,5,44,11,'living'],[15,6,20,10,'yard',0,1],[28,6,33,10,'yard',0,1],[4,20,9,26,'yard',0,1],[39,20,44,26,'yard',0,1],[21,1,27,12,'yard','goal',1],[18,26,30,36,'yard','start',1]],
 lights:[[13,3,[1,.8,.5],6,2.2],[35,3,[1,.8,.5],6,2.2],[15,17,[1,.8,.5],6,2.2],[33,17,[1,.8,.5],6,2.2],[3,28,[1,.8,.5],6,2.2],[45,28,[1,.8,.5],6,2.2],[7,8,[1,.8,.55],6,1.7],[41,8,[.55,.75,1],6,1.7],[24,3,[1,.95,.85],8,2],[24,18,[.9,.9,1],8,2],[24,30,[.9,.9,1],8,2]],
 start:function(M){var A=npc(M,'col_l',21,6),B=npc(M,'col_r',27,6);A.meetR=B.meetR=8;var f=function(){A.meetF=B.meetF=null;T.busy++;(async function(){if(!F('m_dfin_boss')){await CH2.bossScene();F('m_dfin_boss',1)}var g=F('coreOrtos')||F('coreGiven');if(g&&!F('m_dfin_core'))await CH2mid('dfin_core');if(F('coreOut')){hurt(H,Math.min(12,H.hp-1),null,{raw:1});[A,B].forEach(function(u){u.max=Math.round(u.max*.75);u.hp=Math.min(u.hp,u.max)})}})().then(function(){T.busy--;M.met=1;[A,B].forEach(function(u){u.npc=0;u.team=1;u.seen=1;u.al=1});if(T.mode!='c')startCombat()})};A.meetF=B.meetF=f},
 steps:function(M){return[{t:'Дойти до переплёта в конце корешка',go:'Переплёт',x:24,y:6,done:function(){return !!M.met}},{s:'Развести колонки и справиться с ними',t:'Развести две колонки дальше пяти клеток друг от друга и справиться с ними',done:function(){return colDone()}},{t:'Повернуть ключ. Как именно, решите у замка',go:'Замок',p:by(M,'Z'),done:function(){return false}}]},
 opts:function(M){return[]}
};
var hu3=hurt;hurt=function(t,n,a,o){if(M&&M.lv===LV.dfin&&a&&a.team&&t===H&&F('help61')&&!(o&&o.raw))n=Math.max(1,Math.round(n*.7));var r=hu3.apply(this,[t,n,a,o]);if(M&&M.lv===LV.dfin&&t.e&&t.e.pair&&M.met&&!F('m_dfin_mid')&&t.hp<t.max/2&&!t.dead)setTimeout(function(){if(M&&M.lv===LV.dfin&&!T.over)CH2mid('dfin_mid')},700);return r};
})();

// Враги чуть крепче вместе с героем; кто уже насторожен, того внезапным ударом не взять
(function(){
var sr=startRun0;startRun0=async function(){var r=await sr.apply(this,arguments);if(M&&!M.base&&!M.scl){M.scl=1;var k=1+Math.min(.56,.08*Math.max(0,G.lvl-1));if(M.c0&&M.c0.id=='t0')k=1;M.units.forEach(function(u){if((u.team||EN[u.k]&&EN[u.k].pair)&&!u.dummy&&u!==H){u.max=Math.round(u.max*k);u.hp=u.max}})}return r};
var dr=dmgRange;dmgRange=function(a,t){var r=dr.apply(this,arguments);if(a===H&&t.team&&!t.al&&t.inv){r=r.slice();r[0]=Math.max(1,Math.round(r[0]/1.3));r[1]=Math.max(1,Math.round(r[1]/1.3))}return r}
})();

// Спокойный вход: у двери никого, обходы не подходят к ней ближе чем на десять клеток
(function(){
var R0=10.5;function far(p){return Math.hypot(p[0]-H.x,p[1]-H.y)>=R0}
var sr=startRun0;startRun0=async function(){var r=await sr.apply(this,arguments);if(!M||M.base||M.quiet||!M.c0||M.c0.id=='t0')return r;M.quiet=1;var D=M.bfs(H.x,H.y);
 M.units.forEach(function(u){if(!u.team||u.npc||u.dead||u.meetR||u.boss||M.c0.boss==u.k)return;
  if(u.pat){var q=u.pat.filter(far);if(q.length!=u.pat.length){u.pat=q.length>1?q:null;u.pi=0}}
  if(far([u.x,u.y]))return;var b=null,m=1e9;for(var y=1;y<M.h-1;y++)for(var x=1;x<M.w-1;x++){if(D[M.i(x,y)]<0||!far([x,y])||!pass(u,x,y)||unitAt(x,y)||doorAt(x,y)||M.hz&&M.hz[M.i(x,y)])continue;var d=Math.hypot(x-u.x,y-u.y);if(d<m){m=d;b=[x,y]}}
  if(b){u.x=u.fx=b[0];u.y=u.fy=b[1];u.dir=dirTo(H,u)}});relight();return r}
})();
