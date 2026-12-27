'use strict';
// Закрытые слои: шесть необязательных вылазок со своими правилами, врагами, мини-боссами и наградами.
// Подключать последним (после events.js). Чужие файлы не меняет: только дополняет данные и оборачивает функции.
(function(){
var S={};                                   // состояние текущей вылазки, сбрасывается вместе с T
function fresh(){S={late:{},wear:{},chill:0,cold:0,saved:0,lamp:0}}fresh();
function on(r){return !!(M&&!M.base&&M.rule==r)}
function log(t,c){L(t,c)}
// ---------- правила
Object.assign(RULE,{
 freeze:{n:'Замри',d:'В бою каждый третий ход — «замри»: шаг бьёт током любого, кто его сделал. Стрелять, бить и приседать можно. Местные объявление слушают, черновики — нет.',c:'#e8776a'},
 copy:{n:'Тираж',d:'Раненый, но не стёртый враг один раз печатает свою копию. Бейте наверняка или стирайте оригинал: копии исчезают вместе с ним.',c:'#b79be8'},
 cold:{n:'Мерзлота',d:'Вдали от тёплого света холод отнимает ОД, потом здоровье. Грейтесь у ламп и бочек с огнём. Ледяные враги у тепла получают больше урона.',c:'#8fd0ee'},
 late:{n:'Опоздание',d:'Удары врагов доходят с задержкой: в конце вашего хода, по отмеченным клеткам. Уйдите с них. Всё, что осталось на клетке, получит своё, враги тоже.',c:'#f0a85a'},
 thin:{n:'Тонкая бумага',d:'Пол держит каждого один раз: первый шаг оставляет трещину, второй рвёт клетку. Через дыры враги не ходят. Ретранслятор разглаживает бумагу.',c:'#e9dfc4'},
 pair:{n:'Круговая порука',d:'Враги связаны нитью по двое и делят урон пополам. Порвите нить гранатой, толчком или расстоянием, и оба растеряются.',c:'#9fd08a'}
});
// ---------- темы и комнаты
THEME.xmetro={wall:'w_metro',fl:['f_marble','f_concrete','f_marble'],cor:'f_marble',amb:[.36,.27,.27],lamp:[1.2,.5,.36],paper:[.50,.42,.42],rooms:['platform','kassa','platform','store']};
THEME.xcopy={wall:'w_archive',fl:['f_concrete','f_lino','f_concrete'],cor:'f_concrete',amb:[.36,.34,.45],lamp:[.8,.7,1.1],paper:[.45,.43,.52],rooms:['xprint','archive','xprint','office','store']};
THEME.xcold={wall:'w_hospital',fl:['f_hosp','f_lino','f_hosp'],cor:'f_hosp',amb:[.25,.35,.48],lamp:[1.2,.7,.3],paper:[.48,.57,.66],rooms:['xice','ward','xice','lab','store']};
THEME.xlate={wall:'w_factory',fl:['f_metal','f_concrete','f_metal'],cor:'f_concrete',amb:[.44,.33,.25],lamp:[1.2,.66,.24],paper:[.58,.47,.36],rooms:['xclock','shop','locker','xclock','store']};
THEME.xthin={wall:'w_paper',fl:['f_parquet','f_carpet','f_lino'],cor:'f_parquet',amb:[.62,.60,.57],lamp:[1,.8,.5],paper:[.90,.88,.81],rooms:['xfold','living','xfold','study','paper']};
ROOM.xprint=[['machine','C'],['conveyor','N'],['archive','W'],['boxes','A'],['cabinet','N'],['reel','W'],['crate','A'],['tapes','A']];
ROOM.xice=[['gurney','N'],['cabinet','W'],['cooler','A'],['tank','C'],['gurney','W'],['chair','A'],['radiator','N']];
ROOM.xclock=[['machine','C'],['locker','N'],['terminal','W'],['generator','N'],['conveyor','C'],['metalcrate','A'],['barrels','A']];
ROOM.xfold=[['sketchcube','A'],['sketchtall','A'],['table','C'],['pencils','A'],['books','N'],['sketchcube','C'],['chair','A']];
// ---------- вещи
var NEW={
 x_punch:{n:'«Компостер»',k:'w',sp:'pistol',ic:'pistol',dmg:[9,14],ap:4,acc:82,mod:[2,2,-12],mag:6,ammo:'ammo_p',noise:9,crit:12,pierce:1,snd:'pistol',price:420,d:'Пистолет Диктора. Пробивает всё, что предъявлено: броню не замечает.'},
 x_stapler:{n:'Степлер «Архивный»',k:'w',sp:'smg',ic:'smg',dmg:[5,8],ap:4,acc:72,mod:[6,-4,-24],mag:18,ammo:'ammo_p',burst:3,bap:5,noise:8,crit:6,bleed:2,snd:'smg',price:440,d:'Тише любого автомата. Скобы остаются в цели, и она истекает.'},
 x_ice:{n:'Ледоруб хирурга',k:'w',sp:'pipe',ic:'pipe',melee:1,dmg:[14,21],ap:4,acc:80,noise:4,crit:14,stun:2,price:400,d:'Холодный даже летом. Удар отнимает у цели 2 ОД.'},
 x_shift:{n:'Дробовик «Переработка»',k:'w',sp:'shotgun',ic:'shotgun',dmg:[19,28],ap:5,acc:82,mod:[12,-6,-36],mag:6,ammo:'ammo_s',noise:15,crit:9,kb:2,supp:1,snd:'shotgun',price:480,d:'Шесть патронов и толчок на две клетки. Сверхурочные не оплачиваются.'},
 x_cutter:{n:'Канцелярский нож',k:'w',sp:'knife',ic:'knife',melee:1,dmg:[10,15],ap:3,acc:88,noise:1,crit:24,bleed:3,price:390,d:'Режет по линии сгиба. Линия сгиба есть у всех.'},
 x_needle:{n:'Винтовка «Игла»',k:'w',sp:'rifle',ic:'rifle',dmg:[21,30],ap:6,acc:84,mod:[-14,6,10],mag:4,ammo:'ammo_r',noise:12,crit:20,pierce:1,snd:'rifle',price:560,d:'Шьёт насквозь: броня не помогает. Тише «Линейки».'},
 x_coat:{n:'Пальто нулевого отдела',k:'a',ic:'suit',arm:5,lk:'hero2',tm:1,price:700,d:'Броня 5, не шумит, враги замечают вас с меньшего расстояния. Сшито из шести слоёв.'},
 x_tea:{n:'Термос с чаем',k:'c',ic:'stim',use:'heal',v:14,ap:1,price:28,d:'Лечит 14 здоровья за 1 ОД и прогоняет холод.'},
 x_reel:{n:'Большая катушка',k:'c',ic:'coil',use:'coil',v:50,ap:3,price:140,d:'Большая тишина: все враги слоя, кроме хозяев, вас забывают.'},
 l_ticket:{n:'Проездной без срока',k:'l',ic:'l_photo',layer:1,price:70,d:'Действителен до станции, которой нет.'},
 l_stamp:{n:'Печать «Копия неверна»',k:'l',ic:'l_ink',layer:1,price:105,d:'Ставит себя сама, если отвернуться.'},
 l_gear:{n:'Шестерня вчерашних часов',k:'l',ic:'l_watch',layer:1,price:120,d:'Крутится с опозданием на сутки.'},
 l_knot:{n:'Узел, который не развязать',k:'l',ic:'l_key',layer:1,price:85,d:'Второй конец нити где-то далеко и кого-то держит.'},
 q_x1:{n:'Пропуск Диктора',k:'q',ic:'l_photo',d:'Нулевой отдел. Фото вырезано, голос остался.'},
 q_x2:{n:'Пропуск Архивариуса',k:'q',ic:'l_photo',d:'Нулевой отдел. Подпись стоит четыре раза, все разные.'},
 q_x3:{n:'Пропуск Хирурга',k:'q',ic:'l_photo',d:'Нулевой отдел. Пластик в инее и не оттаивает.'},
 q_x4:{n:'Пропуск Мастера смены',k:'q',ic:'l_photo',d:'Нулевой отдел. Годен со вчерашнего дня.'},
 q_x5:{n:'Пропуск Чертёжницы',k:'q',ic:'l_photo',d:'Нулевой отдел. Аккуратно вырезан по контуру.'},
 q_x6:{n:'Пропуск Коменданта',k:'q',ic:'l_photo',d:'Нулевой отдел. Прошит суровой ниткой.'}
};
for(var k in NEW){IT[k]=NEW[k];IT[k].id=k}
LOOT.push('l_ticket','l_stamp','l_gear','l_knot');SHOP.push('x_tea');
// Импланты нулевого отдела: в терминале видны только найденные. Свойство скрыто от перебора, но IMP[k].fee работает всегда.
var XIMP={
 x_metro:{n:'«Метроном»',ic:'im_reflex',fee:35,d:'Каждый третий ход боя: +3 очка действий.'},
 x_carbon:{n:'«Копирка»',ic:'im_visor',fee:30,d:'Треть выстрелов не тратит патроны.'},
 x_stove:{n:'«Печка»',ic:'im_shell',fee:35,d:'В бою лечит 3 здоровья за ход, пока их меньше половины. Мерзлота копится вдвое медленнее.'},
 x_delay:{n:'«Отсрочка»',ic:'im_step',fee:60,d:'Раз за вылазку смертельный удар оставляет вам 1 здоровья.'},
 x_trace:{n:'«Калька»',ic:'im_quiet',fee:40,d:'Контур двоится: врагам труднее попасть, −10 к их меткости.'},
 x_thread:{n:'«Нитка»',ic:'im_reflex',fee:35,d:'Кто бьёт вас вблизи, получает 40 % этого урона обратно.'}
};
function syncImp(){Object.keys(XIMP).forEach(function(k){Object.defineProperty(IMP,k,{value:XIMP[k],enumerable:!!(G&&G.flags&&G.flags['imp_'+k]),configurable:true,writable:true})})}syncImp();
// ---------- враги. col — перекраска, p — портрет в очереди ходов
Object.assign(EN,{
 x_pass:{n:'Пассажир',at:'nabrosok',p:'nabrosok',col:[.72,.86,1.12],hp:20,ap:8,arm:0,acc:72,dmg:[5,8],melee:1,cost:3,ai:'melee',sight:8,xp:18,run:1,obey:1,sn:'paper',d:'Едет с работы лет сорок. На «замри» замирает: бейте в этот момент.'},
 x_ottisk:{n:'Оттиск',at:'nabrosok',p:'nabrosok',col:[.86,.74,1.2],hp:20,ap:8,arm:0,acc:72,dmg:[5,8],melee:1,cost:3,ai:'melee',sight:8,xp:15,run:1,sn:'paper',d:'Второй экземпляр. Не хуже первого и очень этим гордится.'},
 x_binder:{n:'Скоросшиватель',at:'skrepka',p:'skrepka',sc:1.45,col:[.95,.78,1.2],hp:20,ap:10,arm:1,acc:76,dmg:[4,7],melee:1,cost:3,ai:'hitrun',dodge:10,sight:10,xp:20,sn:'metal',nl:1,hit:'legs',d:'Прошивает ноги: раненый ходит вдвое дороже.'},
 x_icicle:{n:'Сосулька',at:'skrepka',p:'skrepka',sc:1.4,col:[.62,.95,1.35],hp:21,ap:10,arm:1,acc:76,dmg:[4,7],melee:1,cost:3,ai:'hitrun',dodge:12,sight:10,xp:20,sn:'metal',nl:1,ice:1,hit:'chill',d:'Каждый укол холодит. У огня становится хрупкой.'},
 x_frost:{n:'Наледь',at:'klyaksa',p:'klyaksa',sc:1.5,col:[.7,1.05,1.4],lift:[.10,.20,.30],hp:29,ap:6,arm:1,acc:68,dmg:[6,10],rng:9,cost:4,ai:'range',sight:9,xp:22,nocov:1,puddle:1,sn:'ink',snd:'spit',nl:1,ice:1,hit:'chill',d:'Ползёт туда, где тепло, и всё портит. У огня тает.'},
 x_shifter:{n:'Сменщик',at:'marauder',p:'marauder',col:[1.2,.86,.55],hp:32,ap:8,arm:1,acc:70,dmg:[9,13],rng:9,wp:'shotgun',cost:5,ai:'range',sight:9,xp:30,human:1,sn:'human',snd:'shotgun',mod:[10,-8,-30],d:'Пришёл сменить того, кто ещё не приходил. Его дробь накрывает крест из клеток.'},
 x_yest:{n:'Вчерашний',at:'nabrosok',p:'nabrosok',col:[1.16,.92,.6],hp:24,ap:9,arm:0,acc:74,dmg:[7,11],melee:1,cost:4,ai:'melee',sight:8,xp:20,run:1,sn:'paper',d:'Бьёт туда, где вы были. Стойте где угодно, только не там.'},
 x_cutout:{n:'Вырезка',at:'nabrosok',p:'nabrosok',tint:3,hp:19,ap:9,arm:0,acc:72,dmg:[5,8],melee:1,cost:3,ai:'melee',sight:9,xp:17,run:1,lite:1,sn:'paper',d:'Плоская и лёгкая: пол под ней не рвётся.'},
 x_punchy:{n:'Дыроколка',at:'skrepka',p:'skrepka',sc:1.45,col:[1.3,.66,.55],hp:21,ap:10,arm:1,acc:76,dmg:[4,7],melee:1,cost:4,ai:'hitrun',dodge:10,sight:10,xp:21,sn:'metal',nl:1,hit:'hole',d:'Кусает вас и пол под вами.'},
 x_tenant:{n:'Жилец по доверенности',at:'nabrosok',p:'nabrosok',col:[.78,1.12,.74],hp:25,ap:7,arm:0,acc:72,dmg:[6,9],melee:1,cost:3,ai:'melee',sight:8,xp:17,run:1,sn:'paper',d:'Живёт за двоих. Умирает, как выяснилось, тоже.'},
 x_knot:{n:'Узелок',at:'klyaksa',p:'klyaksa',sc:1.4,col:[1.0,1.1,.7],lift:[.12,.16,.05],hp:25,ap:6,arm:0,acc:68,dmg:[6,9],rng:9,cost:4,ai:'range',sight:9,xp:19,nocov:1,puddle:1,sn:'ink',snd:'spit',nl:1,d:'Чернила, завязанные узлом. Держит нить и не отпускает.'},
 // мини-боссы
 x_diktor:{n:'Диктор',at:'b_diktor',p:'x_diktor',tall:2.6,hp:46,ap:8,arm:0,acc:70,dmg:[8,12],rng:14,wp:'rifle',cost:6,ai:'sniper',sight:11,xp:130,sn:'human',snd:'rifle',mod:[-10,4,6],mini:1,obey:1,d:'Объявляет «замри» и стреляет в тех, кто послушался. Дважды за бой вызывает по пассажиру.'},
 x_original:{n:'Главный экземпляр',at:'b_original',p:'x_original',tall:2.95,hp:58,ap:9,arm:1,acc:72,dmg:[8,12],melee:1,cost:5,ai:'melee',sight:9,xp:130,run:1,kb:1,sn:'paper',mini:1,d:'Раненый, печатает себя и меняется с копией местами. Настоящий крупнее.'},
 x_surgeon:{n:'Хирург Студенец',at:'b_surgeon',p:'x_surgeon',tall:2.6,big:1,hp:52,ap:7,arm:1,acc:70,dmg:[8,12],melee:1,cost:4,ai:'melee',kb:1,sight:8,xp:130,sn:'heavy',mini:1,ice:1,hit:'chill',d:'Гасит ближайшую к вам лампу. У огня тает и он: заманите.'},
 x_master:{n:'Мастер смены',at:'b_master',p:'x_master',tall:2.55,hp:70,ap:9,arm:2,acc:72,dmg:[4,7],rng:12,burst:3,wp:'smg',cost:5,ai:'range',sight:12,xp:130,human:1,sn:'human',snd:'smg',mini:1,d:'Расписывает удары на смену вперёд: целую линию через вас. Уходите вбок.'},
 x_puncher:{n:'Большой дырокол',at:'b_puncher',p:'x_puncher',tall:1.5,hp:66,ap:9,arm:2,acc:74,dmg:[9,13],melee:1,cost:5,ai:'melee',sight:10,xp:130,sn:'metal',mini:1,lite:1,hit:'hole',d:'Каждый ход пробивает пол вокруг вас. Не дайте загнать себя на островок.'},
 x_chair:{n:'Комендант',at:'b_chair',p:'x_chair',tall:2.45,hp:70,ap:8,arm:1,acc:73,dmg:[11,15],rng:9,wp:'shotgun',cost:5,ai:'range',sight:11,xp:130,human:1,sn:'human',snd:'shotgun',mod:[10,-8,-30],mini:1,hub:1,d:'Две трети его ран достаются ближайшему жильцу. Сначала оставьте его одного.'}
});
var SHOUT={x_diktor:'Внимание. На платформе посторонний.',x_original:'Предъявите оригинал. А, это я.',x_surgeon:'Следующий. Раздевайтесь, у нас прохладно.',x_master:'Опаздываете. На вчера.',x_puncher:'*ЩЁЛК*',x_chair:'Все за одного. Жильцы, на выход!',x_pass:'Вы выходите?',x_ottisk:'Копия верна.',x_shifter:'Наконец-то. Сдавай смену.',x_yest:'Я вас уже бил. Завтра.',x_tenant:'У меня доверенность!'};
// ---------- слои. Порядок = порядок открытия
var LAY=[
 {id:'x_stop',n:'Станция «Замри»',theme:'xmetro',rule:'freeze',l:2,bg:'b/random',goal:'q_x1',time:240,en:['x_pass','skrepka','x_pass','nabrosok','x_pass','x_diktor'],boss:'x_diktor',drop:'x_punch',imp:'x_metro',need:1,txt:'Поезд не пришёл, а объявления идут. Забрать пропуск Диктора.'},
 {id:'x_ward',n:'Холодная палата',theme:'xcold',rule:'cold',l:2,bg:'b/memory',goal:'q_x3',time:240,en:['x_icicle','x_frost','nabrosok','x_icicle','nabrosok','x_surgeon'],boss:'x_surgeon',drop:'x_ice',imp:'x_stove',need:2,txt:'Отделение, где забыли включить отопление. В нём оперируют. Забрать пропуск Хирурга.'},
 {id:'x_print',n:'Копировальный зал',theme:'xcopy',rule:'copy',l:3,bg:'b/archive',goal:'q_x2',time:240,en:['x_ottisk','x_binder','x_ottisk','klyaksa','x_binder','x_original'],boss:'x_original',drop:'x_stapler',imp:'x_carbon',need:4,txt:'Здесь всё в двух экземплярах, и жильцы тоже. Забрать пропуск Архивариуса.'},
 {id:'x_paper',n:'Черновой этаж',theme:'xthin',rule:'thin',l:3,size:32,bg:'b/final',goal:'q_x5',time:240,en:['x_cutout','x_punchy','x_cutout','klyaksa','x_cutout','x_punchy','x_puncher'],boss:'x_puncher',drop:'x_cutter',imp:'x_trace',need:5,txt:'Этаж начерчен на кальке. Ступать дважды не советуют. Забрать пропуск Чертёжницы.'},
 {id:'x_yard',n:'Двор круговой поруки',theme:'yard',rule:'pair',l:3,bg:'b/yard',goal:'q_x6',time:285,en:['x_tenant','x_tenant','x_knot','x_tenant','x_tenant','x_knot','x_chair'],boss:'x_chair',drop:'x_needle',imp:'x_thread',need:7,txt:'Жильцы прошиты одной нитью. Забрать пропуск Коменданта.'},
 {id:'x_shift1',n:'Вчерашняя смена',theme:'xlate',rule:'late',l:4,bg:'b/factory',goal:'q_x4',time:285,en:['x_yest','x_shifter','x_yest','skrepka','x_shifter','x_master'],boss:'x_master',drop:'x_shift',imp:'x_delay',need:8,txt:'Цех работает с опозданием на ход. Забрать пропуск Мастера смены.'}
];
function done(l){return G.flags['xl_'+l.id]||0}
function pw(){return Math.min(5,Math.max({c2:1,c2b:1,c3:2,c3b:2,c4:3,c4b:3,fin:4,end:4}[G.step]||(/^(d|end)/.test(G.step)?4:0),(G.stats.ok||0)/3|0))}
function mk(l){var n=done(l),c={id:l.id,xl:l,o:{k:'goal'},n:l.n,theme:l.theme,rule:l.rule,lvl:Math.min(6,Math.max(l.l,pw())+(n?1:0)),bg:l.bg,time:l.time,size:l.size,en:l.en.slice(),guard:l.boss,relays:2,loot:9,goal:l.goal,pay:150+l.l*45,txt:l.txt,after:after};
 if(n){c.goal=LOOT[(G.runs*7+n)%LOOT.length];c.pay=110+c.lvl*45;c.txt='Слой собрался заново, злее прежнего. Скупщик ждёт вещь: '+IT[c.goal].n.toLowerCase()+'.'}return c}
function offer(){if(!G||G.runs<2||/^(t0|c1)$/.test(G.step))return null;var ok=G.stats.ok||0,A=LAY.filter(function(l){return !done(l)&&ok>=l.need});
 if(!A.length)A=LAY.filter(function(l){return done(l)&&(G.runs%2==0)});return A.length?mk(A[G.runs%A.length]):null}
var bl0=boardList;boardList=function(){var B=bl0(),c=offer();if(c)B.push(c);return B};
window.XLAY={list:LAY,make:mk,state:function(){return S},fire:fire,cut:cut,
 // пара b встаёт рядом с a; обе стоят на месте, иначе нить рвётся сама
 by:function(M,a,b){var D=M.bfs(a.x,a.y),best=null,m=99;for(var y=a.y-4;y<=a.y+4;y++)for(var x=a.x-4;x<=a.x+4;x++){if(!M.in(x,y))continue;var j=M.i(x,y),e=Math.hypot(x-a.x,y-a.y);if(D[j]<2||D[j]>6||e<1.9||e>=m||M.keep[j]||M.hz&&M.hz[j]!=(M.hz[M.i(a.x,a.y)]||0)||M.occ(x,y)||M.units.some(function(u){return u!==b&&u.x==x&&u.y==y}))continue;m=e;best=[x,y]}if(best){b.x=best[0];b.y=best[1]}a.pat=b.pat=null;b.sleep=a.sleep},
 // бумага в круге разглажена навсегда: дыры затянулись, новых не будет
 flat:function(cx,cy,R){for(var y=0;y<M.h;y++)for(var x=0;x<M.w;x++){if(Math.hypot(x-cx,y-cy)>R)continue;var i=y*M.w+x;if(!M.f[i]||M.f[i]=='void')continue;if(M.er[i]&&S.wear[i]>1&&M.ord.indexOf(i)>=(T.er||0))M.er[i]=0;delete S.wear[i];M.keep[i]=1}M.decals=M.decals.filter(function(d){return d.xw==null||S.wear[d.xw]})}};
// ---------- карта: огонь для мерзлоты, соседство для поруки
function room8(M,x,y){for(var a=-1;a<2;a++)for(var b=-1;b<2;b++){if(!M.in(x+a,y+b))return 0;var i=M.i(x+a,y+b);if(M.b[i]||M.keep[i]||!M.f[i]||M.f[i]=='void'||M.occ(x+a,y+b)||M.props.some(function(p){return p.flat&&p.x==x+a&&p.y==y+b}))return 0}return 1}
function spot(M,q,r){for(var t=0;t<60;t++){var x=q.x0+(r()*(q.x1-q.x0+1)|0),y=q.y0+(r()*(q.y1-q.y0+1)|0);if(room8(M,x,y))return[x,y]}return null}
function after(M,r,far,free){var c=M.c0;
 if(c.rule=='cold'){var n=0;far.concat(M.rooms.filter(function(q){return q.start})).forEach(function(q,k){for(var j=0;j<((q.x1-q.x0)*(q.y1-q.y0)>70?2:1);j++){var p=spot(M,q,r);if(!p)return;fire(M,p[0],p[1]);n++}});if(n<5)return false}
 if(c.rule=='pair'){var U=M.units.filter(function(u){return !u.guard}),g=M.units.filter(function(u){return u.guard})[0];
  var by=function(a,b){var best=null,bd=9;for(var x=a.x-4;x<=a.x+4;x++)for(var y=a.y-4;y<=a.y+4;y++){if(!M.in(x,y))continue;var j=M.i(x,y),d=Math.hypot(x-a.x,y-a.y);if(d<1.4||M.b[j]||!M.f[j]||M.keep[j]||M.room[j]!=M.room[M.i(a.x,a.y)]||M.D[j]<8||M.occ(x,y))continue;if(d<bd){bd=d;best=[x,y]}}if(best){b.x=best[0];b.y=best[1]}};
  if(g&&U[0])by(g,U[0]);for(var i=1;i<U.length;i+=2)by(U[i-1],U[i])}
 return true}
function fire(M,x,y){var q=M.put('barrel',x,y,0,{fire:1});M.lights.push({x:x,y:y,c:[1.45,.72,.26],r:5.8,z:1.1,p:q,fk:1})}
// ---------- тепло
function wr(l){return Math.min(4.2,l.r*.72)}
function hot(l){return l.c[0]>l.c[2]*1.25}
function warm(u){return M.lights.some(function(l){return hot(l)&&Math.hypot(u.x-l.x,u.y-l.y)<=wr(l)&&line(Math.round(l.x),Math.round(l.y),u.x,u.y)})}
function chill(n){var a=S.chill;S.chill=Math.max(0,Math.min(4,S.chill+n));if(S.chill>a)flt(H,'холод '+S.chill+'/4','#8fd0ee');return S.chill}
// ---------- сброс, вход, итог
var rs0=reset;reset=function(){rs0();fresh()};
// evPlace зовётся внутри startRun, когда все юниты уже на карте
var ep0=window.evPlace;window.evPlace=function(E){if(ep0)ep0(E);var c=M.c0;
 M.units.forEach(function(u){if(!u.e||!u.e.mini)return;u.mini=1;var w=c.xl&&c.xl.drop;if(w&&!G.flags['xw_'+c.xl.id]){u.items=[newItem(w),newItem('x_reel')]}else u.items=[newItem('parts',ri(5,9)),newItem(pick(Math.random,['x_reel','fixage','stim'])),newItem('x_tea',2)]});
 if(M.rule=='pair'){var U=foes().filter(function(u){return !u.mini&&!u.npc&&!u.fake});U.forEach(function(u){if(u.xpr)return;var v=U.filter(function(q){return q!==u&&!q.xpr&&dist(u,q)<=5}).sort(function(a,b){return dist(a,u)-dist(b,u)})[0];if(v){u.xpr=v;v.xpr=u}})}};
var rr0=UI.result;UI.result=function(ok,why,rows){var c=M&&M.c0,l=c&&c.xl;if(l&&(ok?G.inv.concat(G.eq.w):[G.eq.w]).some(function(i){return i&&i.id==l.drop}))G.flags['xw_'+l.id]=1;if(l&&why=='Вылазка удалась'){var f=done(l);G.flags['xl_'+l.id]=f+1;
  if(!f){G.flags['imp_'+l.imp]=1;syncImp();rows.push(['Терминал «Ортоса» принял пропуск','имплант '+XIMP[l.imp].n]);jr('Закрытый слой «'+l.n+'» пройден. В терминале появился имплант '+XIMP[l.imp].n+'.');
   if(LAY.every(done)&&!G.flags.xl_all){G.flags.xl_all=1;G.stash.push(newItem('x_coat'));rows.push(['Шесть пропусков собраны','в схроне пальто'])}}}
 return rr0.apply(this,arguments)};
var tb0=toBase;toBase=async function(){var r=await tb0.apply(this,arguments);if(G&&G.flags.xl_all==1&&M&&M.base){T.busy++;try{
  await say(null,'Шесть пропусков лежат на столе. Если сдвинуть их краями, прорези складываются в план этажа. В центре дверь, а на ней сорок семь.');
  await say('me','Нулевой отдел. Они не изучали слои. Они их держали, каждый свой.');
  await say(null,'В схроне висит пальто, которого вы туда не вешали. Шесть подкладок, и ни на одной нет бирки.');jr('Шесть пропусков нулевого отдела сложились в план. В схроне нашлось пальто.');G.flags.xl_all=2}finally{T.busy--}save();UI.hud()}return r};
var op0=UI.open;UI.open=function(id,a){syncImp();op0(id,a);if(id!='board'||!UI._bl)return;var E=document.querySelectorAll('#wb .cc');UI._bl.forEach(function(c,i){if(!c.xl||!E[i])return;var s=E[i].querySelector('small'),p=E[i].querySelector('p');if(s)s.textContent='Закрытый слой · опасность '+c.lvl;if(p&&!done(c.xl))p.textContent+=' Награда: имплант '+XIMP[c.xl.imp].n+', у хозяина слоя редкое оружие.'})};
var cd0=UI.card;UI.card=function(c){cd0(c);if(c.xl){var s=el('card').querySelector('small');if(s)s.textContent='Закрытый слой'}};
// ---------- вид: перекраска, портреты, подписи
var ul0=unitLight;unitLight=function(u){var l=ul0(u),e=u.e;if(e&&e.col){var c=e.col,f=e.lift||[0,0,0];l=[0,1,2].map(function(i){return l[i]*(1+(c[i]-1)*.5)+f[i]*.6})}return l};
var or0=UI.order;UI.order=function(){var X=[];M&&M.units.forEach(function(u){if(u.e&&u.e.p){X.push([u,u.k]);u.k=u.e.p}});try{or0()}finally{X.forEach(function(q){q[0].k=q[1]})}};
var me0=UI.meet;UI.meet=function(u){var f=!G.met||!G.met[u.k];me0(u);if(u.e&&u.e.mini&&f&&!u.npc)UI.toast(X(u.n)+' — хозяин слоя','bad')};
var mu0=mkUnit;mkUnit=function(k){var u=mu0.apply(this,arguments),e=EN[k];if(e.mod)u.wd.mod=e.mod;if(e.tint&&u.tint==null)u.tint=e.tint;return u};
var al0=alert;alert=function(u,why){var was=u.al;al0(u,why);if(!was&&u.al&&u.seen&&SHOUT[u.k]&&(u.mini||Math.random()<.35))bubble(u,SHOUT[u.k])};
var hd0=UI.hud;UI.hud=function(){hd0();if(!G||!M||M.base||!H)return;var s='',r=el('rule');
 if(M.rule=='freeze'&&T.mode=='c')s=frozen()?': не ходить!':' через '+(3-T.round%3);
 if(M.rule=='cold')s=warm(H)?': тепло':': холод '+S.chill+' из 4';
 if(M.rule=='late'&&S.late[H.y*M.w+H.x])s=': уйдите с клетки';if(s)r.textContent+=s};
var ov0=ovl;ovl=function(now){ov0(now);if(V.cine||!M||M.base||!ox)return;var W=M.w;
 function dia(x,y,fill,line){var a=cell2scr(x-.46,y-.46),b=cell2scr(x+.46,y-.46),c=cell2scr(x+.46,y+.46),d=cell2scr(x-.46,y+.46);ox.beginPath();ox.moveTo(a[0],a[1]);ox.lineTo(b[0],b[1]);ox.lineTo(c[0],c[1]);ox.lineTo(d[0],d[1]);ox.closePath();ox.fillStyle=fill;ox.fill();ox.strokeStyle=line;ox.lineWidth=1.6;ox.stroke()}
 function thread(u,v,c){if(!(u.seen&&v.seen))return;var a=cell2scr(u.fx,u.fy,1.05),b=cell2scr(v.fx,v.fy,1.05),sg=8+4*Math.sin(now/400+u.fx);ox.beginPath();ox.moveTo(a[0],a[1]);ox.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+sg,b[0],b[1]);ox.strokeStyle='rgba(12,16,12,.85)';ox.lineWidth=8;ox.stroke();ox.strokeStyle=c;ox.lineWidth=3.6;ox.stroke();[a,b].forEach(function(p){ox.beginPath();ox.arc(p[0],p[1],6,0,6.2832);ox.fillStyle=c;ox.fill();ox.strokeStyle='rgba(12,16,12,.85)';ox.lineWidth=2;ox.stroke()})}
 if(M.rule=='late')for(var i in S.late){if(!M.seen[i])continue;var m=S.late[i],p=cell2scr(m.x,m.y,0),pu=.42+.16*Math.sin(now/170);dia(m.x,m.y,'rgba(232,96,40,'+pu+')','rgba(255,170,80,.95)');txt('−'+Math.round((m.d0+m.d1)/2),p[0],p[1]+5,'#ffd9a8',15)}
 if(M.rule=='pair')M.units.forEach(function(u){if(u.dead)return;if(u.xpr&&!u.xpr.dead&&M.units.indexOf(u)<M.units.indexOf(u.xpr))thread(u,u.xpr,dist(u,u.xpr)<=7?'#c9ef9f':'rgba(201,239,159,.4)');if(u.e&&u.e.hub){var v=mate(u);if(v)thread(u,v,'#f0d070')}});
 if(M.xz)M.xz.forEach(function(q){var i=Math.round(q.y)*W+Math.round(q.x);if(!M.seen[i])return;ox.beginPath();for(var k=0;k<=40;k++){var t=k/40*6.2832,e=cell2scr(q.x+Math.cos(t)*q.r,q.y+Math.sin(t)*q.r);k?ox.lineTo(e[0],e[1]):ox.moveTo(e[0],e[1])}ox.fillStyle='rgba('+q.c+',.05)';ox.fill();ox.setLineDash([5,7]);ox.strokeStyle='rgba('+q.c+',.5)';ox.lineWidth=1.5;ox.stroke();ox.setLineDash([])});
 if(M.rule=='cold')M.lights.forEach(function(l){var i=Math.round(l.y)*W+Math.round(l.x);if(!M.vis[i]||!hot(l))return;var z=wr(l),n=36;ox.beginPath();for(var k=0;k<=n;k++){var t=k/n*6.2832,q=cell2scr(l.x+Math.cos(t)*z,l.y+Math.sin(t)*z);k?ox.lineTo(q[0],q[1]):ox.moveTo(q[0],q[1])}ox.setLineDash([5,7]);ox.strokeStyle='rgba(255,176,88,.5)';ox.lineWidth=1.5;ox.stroke();ox.setLineDash([]);if((l.ev||l.p&&l.p.fire)&&Math.random()<.35)part(l.x+rnd(-.12,.12),l.y+rnd(-.12,.12),.85,{vz:rnd(.8,1.6),l:rnd(.3,.6),s:rnd(3,6),c:[1.4,rnd(.5,.8),.15],k:1})});
 M.units.forEach(function(u){if(!u.mini||u.dead||!u.seen||V.hovU===u)return; // u.av здесь нельзя: fx_extra обнуляет его на время отрисовки
 var p=cell2scr(u.fx,u.fy,(u.z||0)+(u.e.tall||(u.at=='lastik'?2.5:u.sc>1.2?u.at=='skrepka'?1.7:1.05:1.95)));txt(X(u.n),p[0],p[1]-26,'#f0a23a',17)})};
// ---------- «Замри»
function frozen(){return on('freeze')&&T.mode=='c'&&T.round>0&&T.round%3==0}
var ut0=UI.turn;UI.turn=function(o){ut0(o);if(o&&frozen()&&!T.inter)UI.ban('Замри!','bad')};
var st0=stepTo;stepTo=async function(u,p,run){var x=u.x,y=u.y;await st0(u,p,run);stepped(u,x,y)};
window.stepped=function(u,x,y){if(!M||M.base||T.over||u.dead)return;
 if(frozen()&&!u.npc&&!(u.e&&u.e.obey)&&!(window.XZONE&&XZONE(u.x,u.y))){part(u.x,u.y,.2,{vz:2,l:.4,s:4,c:[.6,.9,1.3],k:1});SND.play('buzz',.5);hurt(u,u===H?4:5,null,{sh:1,why:'shock'})}
 if(M.rule=='thin'&&!u.ally&&!(u.e&&u.e.lite))wear(x,y)};
// ---------- «Тонкая бумага»
function wearable(x,y){if(!M.in(x,y))return false;var i=y*M.w+x;return !!(M.f[i]&&M.f[i]!='void'&&!M.wl[i]&&!M.b[i]&&!M.keep[i]&&!M.er[i]&&!doorAt(x,y)&&dist(M.start,{x:x,y:y})>2.5)}
function wear(x,y,hole){if(!wearable(x,y))return;var i=y*M.w+x,w=S.wear[i]=(S.wear[i]||0)+(hole?2:1);
 if(w<2){for(var k=0;k<3;k++)M.decals.push({x:x+rnd(-.12,.12),y:y+rnd(-.12,.12),t:'line',s:rnd(.42,.6),a:k*1.05+rnd(-.3,.3),xw:i});return}
 M.er[i]=1;fxPaper(x,y,8);SND.play('erase',.35)}
function smooth(p){var n=0;for(var i in S.wear){var x=i%M.w,y=i/M.w|0;if(Math.hypot(x-p.x,y-p.y)>10)continue;if(S.wear[i]>1&&M.er[i]&&M.ord.indexOf(+i)>=(T.er||0)){M.er[i]=0;n++}delete S.wear[i]}M.decals=M.decals.filter(function(d){return d.xw==null||S.wear[d.xw]});if(n)log('Ретранслятор разгладил бумагу: дыры рядом затянулись.','good');relight()}
var ro0=relayOn;relayOn=function(p){var r=ro0(p);return Promise.resolve(r).then(function(v){if(on('thin')&&p.on)smooth(p);return v})};
// ---------- «Круговая порука»
function mate(u){if(!on('pair'))return null;if(u.e&&u.e.hub)return foes().filter(function(v){return v!==u&&!v.mini&&!v.fake&&dist(u,v)<=6}).sort(function(a,b){return dist(a,u)-dist(b,u)})[0]||null;var v=u.xpr;return v&&!v.dead&&dist(u,v)<=7?v:null}
function cut(u,why){var v=u.xpr;if(!v)return;u.xpr=v.xpr=null;flt(u,'нить порвана','#c9ef9f',1);SND.play('rip',.6);[u,v].forEach(function(q){if(!q.dead)stun(q,3)});log('Нить между врагами порвана. Оба растерялись.','good')}
var kn0=knock;knock=async function(a,t,n){if(on('pair')&&t.team)cut(t);return kn0(a,t,n)};
var ex0=explode;explode=async function(x,y,r,fl){if(on('pair'))foes().forEach(function(u){if(Math.hypot(u.x-x,u.y-y)<=r+.3&&line(x,y,u.x,u.y))cut(u)});return ex0(x,y,r,fl)};
var su0=stun;stun=function(t,n){if(t.e&&t.e.mini)n=Math.ceil(n/2);return su0(t,n)};
// ---------- «Тираж»
function copyOf(t,hp){var p=freeNear(t.x,t.y,2);if(!p)return null;var u=mkUnit(t.k,p[0],p[1]),e=Object.create(t.e);e.xp=2;e.mini=0;u.e=e;u.mini=0;u.hp=u.max=Math.max(4,Math.round(hp));u.items=[];u.xsrc=t;u.al=1;u.sc=e.sc||1;if(t.mini){u.sc=.78;u.e.tall=2.2}u.tint=3;u.n=X(t.n)+' (копия)';u.met=1;u.stun=3;M.units.push(u);fxPaper(p[0],p[1],12);SND.play('page',.6);return u}
var di0=die;die=function(t,a){var was=t.dead;di0(t,a);if(was||!t.dead||t===H||!M||M.base)return;var n=0;
 M.units.forEach(function(u){if(u.xsrc===t&&!u.dead){u.dead=1;u.gone=1;fxPaper(u.x,u.y,14);n++}});if(n)log('Оригинал стёрт, и тираж рассыпался.','good');
 var v=t.xpr;if(v){t.xpr=v.xpr=null;if(!v.dead&&!T.over){stun(v,4);flt(v,'один','#c9ef9f',1)}}
 if(t.mini){V.fx.push({k:'ring',x:t.x,y:t.y,z:.5,s:performance.now(),d:1200,r:800,c:[1.2,.8,.3]});log(X(t.n)+' больше не держит этот слой.','good');UI.toast('Хозяин слоя стёрт','good')}};
var hu0=hurt;hurt=function(t,n,a,o){o=o||{};if(!M||M.base||t.dead||T.over)return hu0(t,n,a,o);
 if(t===H){if(n>=H.hp&&H.hp>1&&!S.saved&&!G.god&&impOn('x_delay')){S.saved=1;n=H.hp-1;flt(H,'отсрочка','#f0c060',1);log('Имплант «Отсрочка»: смерть перенесена.','good')}return hu0(t,n,a,o)}
 var foe=t.team&&!t.npc&&!t.fake;if(foe&&t.e.ice&&M.rule=='cold'&&!o.raw&&warm(t)){n*=1.4;flt(t,'тает','#ffb868')}
 if(foe&&!o.sh&&!o.raw&&n>1){var p=mate(t);if(p){var s=Math.round(n*(t.e.hub?.66:.5));hu0(t,n-s,a,o);if(!T.over&&!p.dead){if(!p.al)alert(p,'нить');hu0(p,s,a,{sh:1})}return}}
 hu0(t,n,a,o);
 if(foe&&M.rule=='copy'&&!(window.XZONE&&XZONE(t.x,t.y))&&!t.dead&&n>0&&!t.xsrc&&!t.xcp&&!t.mini&&!T.over){t.xcp=1;if(copyOf(t,t.hp*.45)){flt(t,'×2','#cdb6ff',1);calcVis()}}};
// ---------- «Опоздание»
function mark(x,y,d0,d1,src){if(!M.in(x,y))return;var i=y*M.w+x;if(M.b[i]||M.wl[i]||!M.f[i])return;var m=S.late[i];if(m){m.d0=Math.min(34,m.d0+d0*.45);m.d1=Math.min(40,m.d1+d1*.45)}else S.late[i]={x:x,y:y,d0:d0,d1:d1,src:src}}
async function lateHit(){var A=Object.keys(S.late).map(function(k){return S.late[k]});S.late={};if(!A.length)return;SND.play('swing',.7);
 A.forEach(function(m){V.fx.push({k:'fl',x:m.x,y:m.y,z:.4,s:performance.now(),d:260,c:[1.4,.7,.25],r:60});burst(m.x,m.y,.2,5,function(){return{vx:rnd(-1,1),vy:rnd(-1,1),vz:rnd(1,3),g:7,l:.5,s:3,c:[1,.7,.3],k:1}})});
 for(var k=0;k<A.length;k++){var m=A[k],u=unitAt(m.x,m.y);if(!u||u.npc||u.ally||T.over)continue;SND.play('hit_'+(u.e?u.e.sn:'human'),.7);fxBlood(u,u.e?u.e.sn:'human');hurt(u,Math.max(1,rnd(m.d0,m.d1)-(u===H?heroArm():u.arm||0)),null,{why:'late'});if(!u.dead)play(u,'hit');if(u===H)log('Вчерашний удар догнал вас.','bad');else log(un(u)+' стоит там, куда бил сам. Опоздание не разбирает.','good')}
 await wait(260)}
var ht0=heroTurn;heroTurn=function(ap){return ht0(ap).then(async function(r){if(M&&M.rule=='late'){if(T.mode!='c')S.late={};else if(!T.inter&&!T.over)await lateHit()}return r})};
// ---------- удары: опоздание, свойства врагов, импланты
var HIT={legs:function(t){if(chance(60)){t.legs=2;flt(t,'ноги прошиты','#cdb6ff')}},chill:function(t){if(t===H&&on('cold'))chill(1);else if(t===H){T.xslow=1}},hole:function(t){if(!on('thin'))return;var d=DIRV[ri(0,7)];if(!unitAt(t.x+d[0],t.y+d[1]))wear(t.x+d[0],t.y+d[1],1)}};
var at0=attack;attack=async function(a,t,o){
 if(on('late')&&T.mode=='c'&&a.team&&t===H&&!a.fake){var w=a.wd,A=ATL[a.at],an=w.melee?(A.melee?'melee':'punch'):(a.crouch&&A.cshoot?'cshoot':'shoot');if(!A[an])an=A.melee?'melee':'idle';a.fx=a.x;a.fy=a.y;face(a,t);
  var k=(w.burst?w.burst*.62:1)*(a.arms?.75:1)*.7;SND.play(w.melee?'swing':w.snd||'pistol',.5);var pr=play(a,an);mark(t.x,t.y,w.dmg[0]*k,w.dmg[1]*k,a);
  if(!w.melee)[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){mark(t.x+d[0],t.y+d[1],w.dmg[0]*k*.55,w.dmg[1]*k*.55,a)});flt(t,'через миг','#ffb868');await pr;await wait(100);UI.hud();return}
 var hp=t.hp,it=a===H?curW():null,am=it?it.am:0;await at0(a,t,o);if(T.over||!M||M.base)return;
 if(it&&it.am<am&&impOn('x_carbon')&&chance(33)){it.am=am;flt(H,'копирка','#cdb6ff');UI.hud()}
 if(a.team&&t.hp<hp&&!t.dead){if(a.e&&HIT[a.e.hit])HIT[a.e.hit](t);if(t===H&&a.wd.melee&&!a.dead&&impOn('x_thread'))hurt(a,Math.max(1,(hp-t.hp)*.4),H,{sh:1})}};
afterHit=function(a,t,d){if(on('late')&&T.mode=='c'&&t===H)mark(t.x,t.y,d*.5,d*.5,a);if(d>0&&!t.dead){if(a.e&&HIT[a.e.hit])HIT[a.e.hit](t);if(t===H&&a.wd.melee&&!a.dead&&impOn('x_thread'))hurt(a,Math.max(1,d*.4),H,{sh:1})}};
var hc0=hitCh;hitCh=function(a,t,o){var r=hc0(a,t,o);if(t===H&&a.team&&impOn('x_trace')){r.p=Math.max(4,r.p-10);r.n.push(['«Калька»',-10])}return r};
// ---------- начало хода боя
var lt0=layerTurn;layerTurn=async function(){await lt0();if(T.over)return;
 if(impOn('x_metro')&&T.round%3==0){H.ap+=3;flt(H,'+3 ОД','#f0c060')}
 if(impOn('x_stove')&&H.hp<H.max*.5){H.hp=Math.min(H.max,H.hp+3);flt(H,'+3','#a8e0a0')}
 if(M.rule=='late'&&T.round==1)S.late={};
 if(M.rule=='freeze'){if(frozen()){SND.play('warn',.6);log('«Замри!» Каждый шаг в этот ход бьёт током.','bad')}else if(T.round%3==2)log('«Осторожно. Следующий ход — замри».','dim')}
 if(M.rule=='cold'){if(warm(H)){if(S.chill){S.chill=Math.max(0,S.chill-2);flt(H,'теплее','#ffb868')}}else if(!impOn('x_stove')||T.round%2)chill(1);
  var c=Math.min(2,S.chill-1);if(c>0){H.ap=Math.max(3,H.ap-c);log('Холод отнял ОД: '+c+'. Ищите тёплый свет.','bad')}if(S.chill>=4)hurt(H,2,null,{raw:1,why:'cold'})}};
// вне боя мерзлота копится по тактам
var tk0=tick;tick=function(n){tk0(n);if(!M||M.base||T.over||M.rule!='cold'||T.mode=='c')return;if(warm(H)){S.cold=0;if(S.chill)S.chill=Math.max(0,S.chill-n*.5)<.5?0:Math.ceil(S.chill-n*.5);return}
 S.cold+=n*(impOn('x_stove')?.5:1);if(S.cold<14)return;S.cold=0;if(S.chill<3&&chill(1)==3)log('Вы замёрзли. В бою это будет стоить ОД: ищите огонь.','bad')};
var ui0=useItem;useItem=function(id){var n=count(id);if(id=='x_tea'&&n&&S.chill&&H.hp>=H.max)H.hp=H.max-1;return Promise.resolve(ui0(id)).then(function(r){if(id=='x_tea'&&count(id)<n&&S.chill){S.chill=0;S.cold=0;UI.hud()}return r})};
// ---------- мини-боссы и местные: особый ход перед обычным
async function pose(u){if(u.seen&&!FAST){V.cam.fol=u;await wait(200)}var A=ATL[u.at]||{};if(A.cast)await play(u,'cast')}
function call(k,u,n,r){var c=0;for(var i=0;i<n;i++){var p=freeNear(u.x,u.y,r||3);if(!p)break;var v=mkUnit(k,p[0],p[1]);v.al=1;v.items=[];var e=Object.create(v.e);e.xp=4;v.e=e;M.units.push(v);fxPaper(p[0],p[1],14);c++}if(c)calcVis();return c}
var MIND={
 x_diktor:async function(u){u.apMax=u.e.ap+(frozen()&&T.round>3?4:0);if(T.round%3==1&&foes().filter(function(v){return v.k=='x_pass'&&v.al}).length<3&&(u.calls||0)<2){u.calls=(u.calls||0)+1;await pose(u);call('x_pass',u,1);bubble(u,'Вызывается пассажир.');SND.play('warp',.6);log('Диктор вызвал пассажира.','bad');u.stun=(u.stun||0)+2}},
 x_original:async function(u){var h=u.hp/u.max,st=h<.35?2:h<.7?1:0;if((u.st||0)<st){u.st=st;await pose(u);bubble(u,'Ещё два экземпляра.');for(var i=0;i<2;i++){var v=copyOf(u,16);if(v){var e=Object.create(EN.x_ottisk);e.xp=3;e.col=u.e.col;v.e=e;v.wd.dmg=[6,9];v.wd.kb=0;v.apMax=8}}log('Главный экземпляр печатает себя.','bad');swapWith(u);calcVis();return}
  if(T.round%3==0&&u.hp<u.max)swapWith(u)},
 x_surgeon:async function(u){if(!on('cold')||T.round%2||dist(u,H)>12)return;var b=null,bd=6.5;M.lights.forEach(function(l){if(!l.p||!hot(l)||l.p.relay)return;var d=Math.hypot(l.x-H.x,l.y-H.y);if(d<bd){bd=d;b=l}});if(!b)return;
  if(M.lights.filter(function(l){return l.p&&hot(l)}).length<3)return;await pose(u);M.lights.splice(M.lights.indexOf(b),1);b.p.fire=0;fxPaper(b.x,b.y,10);SND.play('spit',.8);relight(1);bubble(u,'Свет мешает работать.');log('Хирург погасил огонь рядом с вами.','bad');u.stun=(u.stun||0)+2},
 x_master:async function(u){if(!on('late')||T.round%2==0||!los(u,H))return;await pose(u);var v=u.ln=u.ln?0:1;for(var k=-4;k<=4;k++)mark(H.x+(v?k:0),H.y+(v?0:k),8,12,u);bubble(u,v?'По линии — огонь.':'Поперёк — тоже.');log('Мастер расписал линию. Уходите вбок.','bad');u.stun=(u.stun||0)+3},
 x_puncher:async function(u){if(!on('thin')||dist(u,H)>9)return;var D=DIRV.slice().sort(function(){return Math.random()-.5}),n=0;for(var i=0;i<8&&n<(u.hp<u.max*.5?4:3);i++){var x=H.x+D[i][0],y=H.y+D[i][1];if(wearable(x,y)&&!unitAt(x,y)){wear(x,y,1);n++}}if(n){shake(.35);SND.play('thud',.8);log('Дырокол пробил пол вокруг вас.','bad')}},
 x_chair:async function(u){if(u.called||!u.seen)return;u.called=1;await pose(u);foes().forEach(function(v){if(!v.al&&dist(u,v)<22)alert(v,'сход')});call('x_tenant',u,1);log('Комендант созвал жильцов.','bad')}
};
function swapWith(u){var C=M.units.filter(function(v){return v.xsrc===u&&!v.dead});if(!C.length)return;var v=pick(Math.random,C),x=u.x,y=u.y;u.x=u.fx=v.x;u.y=u.fy=v.y;v.x=v.fx=x;v.y=v.fy=y;fxPaper(u.x,u.y,12);fxPaper(v.x,v.y,12);SND.play('warp',.5);log('Главный экземпляр поменялся местами с копией.','bad')}
var et0=enemyTurn;enemyTurn=async function(u){if(u.dead||T.over)return;
 if(!M.base&&MIND[u.k]&&!u.xsrc&&u.al){await MIND[u.k](u);if(T.over||u.dead)return}
 // пассажиры слышат «замри»: не ходят, но вплотную бьют
 if(frozen()&&u.e.obey&&u.wd.melee&&!targets(u).some(function(t){return adj(u,t)&&meleeOk(u,t)})){if(u.bleed>0){u.bleed--;hurt(u,4,null,{raw:1})}u.stun=0;u.supp=0;if(u.seen)flt(u,'замер','#9fc0cf');return}
 return et0(u)};
// ---------- сцены входа и находки
Object.assign(CH,{x_diktor:{n:'Диктор',p:'p/x_diktor'},x_chair:{n:'Комендант',p:'p/x_chair'},x_master:{n:'Мастер смены',p:'p/x_master'}});
var me=function(t){return say('me',t)},no=function(t){return say(null,t)};
Object.assign(STORY.start,{
 x_stop:async function(){await no('Перрон без путей. Под потолком хрипит динамик.');await say('x_diktor','Уважаемые пассажиры. Поезд на станцию «Дом» отправлен. Когда скажу «замри» — не двигайтесь. Кто двигается, тот не пассажир.');await me('В детстве я в это {играл|играла}. Там водящий не стрелял.')},
 x_ward:async function(){await no('Изо рта идёт пар. На двери отделения табличка: «Не топить. Идёт операция».');await me('В бочке у входа кто-то развёл огонь. Значит, греться тут всё-таки можно. От бочки до бочки.')},
 x_print:async function(){await no('Копировальные машины работают без бумаги. На лотках лежат тёплые листы с вашим силуэтом.');await me('Два экземпляра меня на одну квартплату. Нет уж. Бить надо так, чтобы второй раз не печатали.')},
 x_paper:async function(){await no('Паркет прогибается и шуршит. Под ним белизна без дна.');await me('Калька. Один раз выдержит, второй — нет. Иду и не топчусь.')},
 x_yard:async function(){await no('От подъезда к подъезду натянута нитка. Она уходит в рукава жильцов.');await say('x_chair','Тронешь одного — отвечают все. Так в уставе.');await me('Устав, значит. А ножницы в уставе есть?')},
 x_shift1:async function(){await no('Молот опускается беззвучно. Грохот приходит секундой позже.');await say('x_master','Ваша смена была вчера. Ничего, запишем задним числом.');await me('Звук опаздывает. Удары, похоже, тоже. Главное — не стоять, где {стоял|стояла}.')}
});
Object.assign(STORY.goal,{
 x_stop:async function(){await no('На пропуске штамп: «Нулевой отдел. Голос». Ниже карандашом: «Если я замолчу, они поедут».')},
 x_ward:async function(){await no('Пропуск примёрз к столу. На обороте: «Сохранять при минусе. Мы ещё вернёмся за ними».');await me('За кем — за ними?')},
 x_print:async function(){await no('Подпись Архивариуса повторена четыре раза. Последняя сделана детской рукой.');await me('Копия с копии с копии. Он сам забыл, какой был первым.')},
 x_paper:async function(){await no('Пропуск вырезан из чертежа этажа. На месте выреза комната без дверей.');await me('Она вычертила себе комнату и вырезала выход. Аккуратная женщина.')},
 x_yard:async function(){await no('Суровая нитка продета через фотографию. Второй конец уходит в стену и дёргается.');await me('Кто-то ещё держится. Ладно. Держись.')},
 x_shift1:async function(){await no('Пропуск выдан завтрашним числом. Подпись ещё не высохла.');await me('Значит, завтра он ещё кого-то сменит. Не меня.')}
});
})();
