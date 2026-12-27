'use strict';
// Экипировка: вещи по местам, редкость, скрытые свойства, наборы, обвесы, находки на полу и коллекции
(function(){
// места на герое
var SL={head:'Голова',hands:'Руки',legs:'Ноги',feet:'Обувь',back:'Рюкзак',x:'Мелочь'},SLOTS=['head','hands','legs','feet','back','x1','x2'];
// наборы: две вещи дают первое свойство, четыре — второе
var SETS={
 kur:{n:'Курьер',c:'#58b7b0',b:{2:{cap:4},4:{run:15,free:1}}},
 dv:{n:'Дворник',c:'#a9b0a4',b:{2:{push:1},4:{noise:-50}}},
 ar:{n:'Архивариус',c:'#c79a5e',b:{2:{sight:-15},4:{amb:40}}},
 pr:{n:'Проходчик',c:'#e9e2d0',b:{2:{soft:1},4:{ap:1}}},
 ti:{n:'Тихий час',c:'#e0b7a0',b:{2:{heal:40},4:{lull:1}}},
 ry:{n:'Рыбак',c:'#8fa06a',b:{2:{hp:12,dry:1},4:{find:1}}}};
function g(n,sl,fx,price,d,set){return {n:n,k:'g',sl:sl,fx:fx,price:price,d:d,set:set}}
var N={
 g_kur_h:g('Кепка курьера','head',{scout:1},34,'Козырёк помнит все подъезды города.','kur'),
 g_kur_a:g('Перчатки без пальцев','hands',{throw:1},32,'Посылка не скользит, звонок нажимается с первого раза.','kur'),
 g_kur_l:g('Штаны с карманами','legs',{cap:2},46,'Карманов восемь. В девятом кто-то хранил мел.','kur'),
 g_kur_f:g('Кроссовки доставки','feet',{run:12},58,'Знают короткую дорогу и немного тянут в её сторону.','kur'),
 g_kur_b:g('Рюкзак доставки','back',{cap:5},70,'Оранжевые лямки видно из соседнего слоя.','kur'),
 g_dv_h:g('Ушанка дворника','head',{hp:8},36,'Одно ухо слышит двор, второе спит.','dv'),
 g_dv_a:g('Рукавицы','hands',{mdm:10},34,'Держали лопату, лом и чужую дверь.','dv'),
 g_dv_l:g('Ватные штаны','legs',{arm:1},48,'В них не холодно даже на лавочке в феврале.','dv'),
 g_dv_f:g('Валенки с калошами','feet',{noise:-25},52,'Снег под ними скрипит шёпотом.','dv'),
 g_dv_b:g('Котомка с метлой','back',{cap:3,push:1},66,'Метла торчит и расчищает дорогу.','dv'),
 g_ar_h:g('Козырёк архивариуса','head',{sight:-8},38,'Зелёный свет на глазах, а самого почти не видно.','ar'),
 g_ar_a:g('Нарукавники и белые перчатки','hands',{luck:10},40,'Бумага не чувствует их и отдаёт лишнее.','ar'),
 g_ar_l:g('Брюки с подтяжками','legs',{sight:-8},44,'Сшиты так, чтобы человека не замечали за столом.','ar'),
 g_ar_f:g('Музейные тапочки','feet',{noise:-20,sight:-4},54,'Надеваются поверх обуви и поверх звука.','ar'),
 g_ar_b:g('Портфель на ремне','back',{cap:3,scout:1},68,'Внутри опись всего, что лежит рядом.','ar'),
 g_pr_h:g('Каска с фонарём','head',{arm:1,scout:1},56,'Фонарь горит, даже когда каску никто не носит.','pr'),
 g_pr_a:g('Краги','hands',{arm:1},50,'Прожжены в двух местах, оба раза удачно.','pr'),
 g_pr_l:g('Штаны проходчика','legs',{arm:1,hp:4},64,'Наколенники стёрты о чужие полы.','pr'),
 g_pr_f:g('Ботинки со стальным носом','feet',{hp:10},58,'Пол под ними ведёт себя прилично.','pr'),
 g_pr_b:g('Станковый рюкзак','back',{cap:5,hp:4},84,'Верёвки в бухте ровно до следующего слоя.','pr'),
 g_ti_h:g('Шапка с помпоном','head',{heal:15},36,'Связана кем-то, кто не торопился.','ti'),
 g_ti_a:g('Варежки на верёвочке','hands',{regen:1},42,'Теряются только вместе.','ti'),
 g_ti_l:g('Пижамные штаны','legs',{noise:-15,hp:4},44,'Клетка расчерчена по линейке, а спать всё равно хочется.','ti'),
 g_ti_f:g('Шерстяные носки','feet',{noise:-30},48,'Паркет их любит.','ti'),
 g_ti_b:g('Рюкзак-подушка','back',{cap:3,heal:15},66,'Можно прислониться к любой стене и отдохнуть.','ti'),
 g_ry_h:g('Панама с мушками','head',{luck:8},36,'Мушки шевелятся там, где клюёт.','ry'),
 g_ry_a:g('Неопреновые перчатки','hands',{throw:1,hp:3},38,'Не мёрзнут и держат всё, что пробует уйти.','ry'),
 g_ry_l:g('Болотные штаны','legs',{hp:10,dry:1},50,'До пояса сухо. Выше начинается погода.','ry'),
 g_ry_f:g('Болотные сапоги','feet',{hp:6,dry:1},52,'Лужи расступаются из уважения.','ry'),
 g_ry_b:g('Рыбацкий ящик','back',{cap:4,luck:6},72,'На нём удобно сидеть и никуда не спешить.','ry'),
 x_glass:g('Очки с янтарной линзой','x',{acc:6,scout:1},60,'Одним глазом видно слой, другим — то, что под ним.'),
 x_comp:g('Компас без севера','x',{finds:1},64,'Стрелка показывает туда, где что-то лежит. Находки видно на карте.'),
 x_term:g('Термос в клетку','x',{regen:2},62,'Чай не кончается, если не спрашивать почему. Раны затягиваются до конца.'),
 x_bilet:g('Счастливый билет','x',{luck:14},58,'Сумма сходится при любом сложении.'),
 x_fona:g('Фонарь-жучок','x',{scout:3},52,'Жужжит в ладони и показывает тайники поблизости.'),
 x_klub:g('Клубок','x',{heal:15,noise:-10},50,'Нитка тянется к дому, даже если дом далеко.'),
 x_gto:g('Значок бегуна','x',{run:8,hp:5},56,'Третья степень. Первые две кто-то пробежал за вас.'),
 x_chas:g('Часы с трещиной','x',{ap1:2},66,'Одна секунда у них всегда в запасе: в первый ход боя.'),
 x_svis:g('Свисток','x',{push:1},48,'От него все отступают на шаг.'),
 x_radio:g('Карманное радио','x',{xp:12},60,'Передаёт прогноз на вчера. Учит слушать.'),
 x_nitka:g('Браслет из ниток','x',{hp:12},50,'Бирюзовая и оранжевая. Завязан на два узла.'),
 x_ulitka:g('Улитка на шнурке','x',{arm:1,noise:-15,run:-4},54,'Никуда не торопится и вам не советует.'),
 d_glush:{n:'Глушитель',k:'d',on:'gun',m:{noise:.45},price:80,d:'Обвес для стрелкового. Выстрел вдвое тише.'},
 d_optik:{n:'Оптика от теодолита',k:'d',on:'gun',m:{acc:9},price:80,d:'Обвес для стрелкового. +9 % к силе выстрела.'},
 d_shnur:{n:'Телефонный шнур',k:'d',on:'gun',m:{crit:14},price:64,d:'Обвес для стрелкового. Рука не сбивается: урон выше на 8 %.'},
 d_obmot:{n:'Обмотка',k:'d',on:'melee',m:{dmg:15},price:60,d:'Обвес для ближнего боя. +15 % урона.'},
 d_gruz:{n:'Свинцовый груз',k:'d',on:'melee',m:{kb:1},price:70,d:'Обвес для ближнего боя. Удар отбрасывает на клетку дальше.'},
 d_grav:{n:'Гравировка с птицей',k:'d',on:'any',m:{kheal:4},price:76,d:'Обвес для любого оружия. Победа над врагом возвращает 4 здоровья.'}};
for(var id in N){N[id].id=id;IT[id]=N[id]}
var GIDS=Object.keys(N).filter(function(i){return i[0]=='g'}),XIDS=Object.keys(N).filter(function(i){return i[0]=='x'}),DIDS=Object.keys(N).filter(function(i){return i[0]=='d'});
var RN=['','обычная','хорошая','редкая'],RC=['','#93a3a5','#6fd0c6','#f0a23a'];
// скрытые свойства: [ключ, от, до]
var PG=[['noise',-20,-10],['sight',-12,-6],['run',5,10],['hp',6,14],['arm',1,1],['cap',1,3],['rdm',5,10],['mdm',6,12],['heal',10,25],['luck',6,14],['free',1,1],['throw',1,2],['money',8,18],['scout',1,2],['acc',3,6],['xp',5,10]],
 PW=[['wdmg',8,16],['wacc',5,10],['wcrit',8,18],['wq',-40,-20]];
var FN={arm:['Броня'],hp:['Здоровье'],cap:['Места в рюкзаке'],noise:['Шум',1],sight:['Заметность',1],run:['Скорость бега',1],free:['Бесплатные клетки в бою'],ap:['Очки действий'],ap1:['Очки действий в первый ход'],rdm:['Урон стрельбы',1],mdm:['Урон вблизи',1],amb:['Внезапный удар',1],push:['Толчок дальше, клеток'],heal:['Сила аптечек',1],luck:['Удача',1],scout:['Чутьё на тайники'],throw:['Дальность броска'],money:['Деньги',1],acc:['Сила выстрела',1],xp:['Опыт',1],wdmg:['Урон',1],wacc:['Мощь',1],wcrit:['Сильные удары',1],wq:['Шум оружия',1]},
 FB={regen:['','Раны понемногу затягиваются','Раны быстро затягиваются сами'],finds:'Находки видно на карте',soft:'Падения и грузы ранят вдвое слабее',lull:'Кто потерял вас из виду, засыпает',dry:'Вода не мешает идти',find:'В каждом тайнике на находку больше'},LOW={noise:1,sight:1,wq:1};
function fxt(k,v){if(FB[k])return typeof FB[k]=='string'?FB[k]:FB[k][Math.min(v,FB[k].length-1)];var f=FN[k];return f?f[0]+' '+(v>0?'+':'−')+(k=='throw'?Math.abs(v)*2:Math.abs(v))+(f[1]?' %':''):k}
function good(k,v){return LOW[k]?v<0:v>0}
// ---------- надетое
function eqg(){return SH.eq.g||(SH.eq.g={head:null,hands:null,legs:null,feet:null,back:null,x1:null,x2:null})}
function worn(){var e=eqg();return SLOTS.map(function(s){return e[s]}).concat([SH.eq.a]).filter(Boolean)}
function shown(i){return i.af?i.fixd?i.af:[]:[]}
function own(i,o){o=o||{};var t=IT[i.id];if(t.fx)for(var k in t.fx)o[k]=(o[k]||0)+t.fx[k];if(t.k=='a')o.arm=(o.arm||0)+t.arm;shown(i).forEach(function(a){o[a[0]]=(o[a[0]]||0)+a[1]});return o}
function setN(){var c={};worn().forEach(function(i){var s=IT[i.id].set;if(s)c[s]=(c[s]||0)+1});return c}
var S=null,St=0,Sg=null;
function calc(){S={};Sg=SH;St=performance.now();worn().forEach(function(i){var o=own(i);if(IT[i.id].k=='a')o.arm-=IT[i.id].arm;for(var k in o)S[k]=(S[k]||0)+o[k]});
 var c=setN();for(var s in c)[2,4].forEach(function(n){if(c[s]>=n){var b=SETS[s].b[n];for(var k in b)S[k]=(S[k]||0)+b[k]}});
 for(var t in COL)if(colN(t)==3)for(var k in COL[t].b)S[k]=(S[k]||0)+COL[t].b[k];if(window.COZY)COZY.add(S)}
function sum(k){if(!S||Sg!==SH||performance.now()-St>400)calc();return S[k]||0}
function dirty(){S=null;if(typeof H!='undefined'&&H&&!H.dead&&sheet(H)===SH){var m=hpMax();if(H.max!=m){H.hp=Math.max(1,Math.min(m,H.hp+Math.max(0,m-H.max)));H.max=m}}}
window.gearNoise=function(q){return q*Math.max(.25,1+sum('noise')/100)};window.gearSpeed=function(){return Math.max(.8,1+sum('run')/100)*(M.pud&&M.pud[H.y*M.w+H.x]&&sum('dry')?1.38:1)};
// оружие с обвесом, свойствами и улучшениями
var WC=typeof WeakMap!='undefined'?new WeakMap():null;
function wd(i){var t=IT[i.id];if(!t||!i.m&&!i.up&&!(i.af&&i.fixd))return t;var key=(i.m||'')+(i.up||0)+(i.fixd?1:0)+(i.af||''),c=WC&&WC.get(i);if(c&&c.key==key)return c.w;var w=Object.create(t),k=1+.09*(i.up||0),m=i.m&&IT[i.m].m||{},a={};if(i.fixd)(i.af||[]).forEach(function(x){a[x[0]]=x[1]});
 k*=1+((m.dmg||0)+(a.wdmg||0))/100;w.dmg=t.dmg.map(function(d){return Math.round(d*k*10)/10});w.acc=t.acc+(m.acc||0)+(a.wacc||0);w.crit=(t.crit||5)+(m.crit||0)+(a.wcrit||0);w.noise=t.noise*(m.noise||1)*(1+(a.wq||0)/100);if(m.kb)w.kb=(t.kb||0)+m.kb;if(m.kheal)w.kheal=m.kheal;['bleed','pierce','el'].forEach(function(q){if(m[q])w[q]=m[q]});if(m.stun)w.stun=Math.max(t.stun||0,m.stun);if(WC)WC.set(i,{key:key,w:w});return w}
// ---------- рождение вещей
function rnd1(p){var v=ri(p[1],p[2]);return [p[0],v]}
function props(P,n,skip){var L=P.filter(function(p){return !skip||!skip[p[0]]}),r=[];while(r.length<n&&L.length)r.push(rnd1(L.splice(ri(0,L.length-1),1)[0]));return r}
function mk(id,rr){var i=newItem(id,1),t=IT[id];i.rr=rr||1;if(i.rr>1){i.af=props(t.k=='w'?PW:PG,i.rr-1,t.fx);i.nw=1}return i}
function rare(p){var l=M&&M.c0&&M.c0.lvl||{c1:1,c2:2,c3:3,c4:4,fin:5}[M&&M.c0&&M.c0.id]||2,u=sum('luck'),x=Math.random()*100;return x<5+l*2.5+u*.4+(p&&p.safe?14:0)?3:x<32+l*5+u?2:1}
var TS={yard:'dv',flat:'ti',xthin:'ti',final:'ti',archive:'ar',xcopy:'ar',factory:'pr',xlate:'pr',metro:'kur',xmetro:'kur',hospital:'ti',xcold:'pr',pier:'ry',model:'ar',ortos:'pr'};
function has(id){return worn().concat(SH.inv,G.stash).some(function(i){return i.id==id})}
function choose(){var s=TS[M.c0.theme],r=Math.random(),L=r<.22?XIDS:r<.62&&s?GIDS.filter(function(i){return IT[i].set==s}):GIDS,F=L.filter(function(i){return !has(i)});return pick(Math.random,F.length&&Math.random()<.65?F:L)}
// что добавить в тайник: в первых трёх за вылазку вещь будет обязательно
function drop(p){var r=[];if(p.gear)[].concat(p.gear).forEach(function(k){if(IT[k])r.push(mk(k,p.rr||2))});M.gd=M.gd||0;M.gn=(M.gn||0)+1;
 if(!r.length&&(p.safe||chance(34+sum('luck')*.4)||M.gn>=3&&!M.gd))r.push(mk(choose(),rare(p)));M.gd+=r.length;if(chance(p.safe?30:10))r.push(newItem(pick(Math.random,DIDS)));if(sum('find'))r.push(chance(30)?mk(choose(),rare(p)):newItem(pick(Math.random,LOOT)));return r}
var lf0=lootFor;lootFor=function(p){var r=lf0(p);if(M.c0.id=='t0')return r.concat([mk('g_kur_h',1)]);r=r.concat(drop(p));r.forEach(function(i){if(i&&IT[i.id]&&IT[i.id].k=='w'&&!i.rr){i.rr=rare(p);if(i.rr>1)i.af=props(PW,i.rr-1)}});if(sum('money'))r=r.map(function(i){return typeof i=='number'?Math.round(i*(1+sum('money')/100)):i});return r};
// пустое место занимается сразу, остальное выбирает игрок
function slotFor(i){var t=IT[i.id],e=eqg();if(t.k!='g')return null;if(t.sl!='x')return t.sl;return !e.x1?'x1':!e.x2?'x2':'x1'}
function auto(i){if(!i||!IT[i.id]||IT[i.id].k!='g')return false;var s=slotFor(i),e=eqg();if(e[s])return false;e[s]=i;dirty();return true}
function wear(i,s){var e=eqg();s=s||slotFor(i);var o=e[s];[SH.inv,G.stash].forEach(function(L){var k=L.indexOf(i);if(k>=0)L.splice(k,1)});e[s]=i;if(o)SH.inv.push(o);i.nw=0;dirty();return o}
function off(s){var e=eqg(),i=e[s];if(!i)return true;if(SH.inv.length>=cap()-(own(i).cap||0))return false;e[s]=null;SH.inv.push(i);dirty();return true}
// ---------- коллекции: по три мелочи на каждый слой
var COL={yard:{n:'Двор',b:{run:4},L:[['c_yard1','Ключик от птицы','Заводит всё, что заводится.'],['c_yard2','Секретик','Стёклышко, под которым кто-то хранил лето.'],['c_yard3','Мелок','Классики начерчены до небес и обратно.']]},
 metro:{n:'Метро',b:{cap:1},L:[['c_metro1','Жетон','Турникет узнаёт его на ощупь.'],['c_metro2','Плитка со звездой','Отвалилась сама, когда станцию закрыли.'],['c_metro3','Щипцы контролёра','Дырка выходит в форме облака.']]},
 flat:{n:'Квартиры',b:{heal:10},L:[['c_flat1','Слоник','Остальные шесть ушли по делам.'],['c_flat2','Открытка с морем','Адрес есть, моря нет.'],['c_flat3','Катушка красных ниток','Хватит, чтобы дойти до двери.']]},
 hosp:{n:'Клиника',b:{hp:6},L:[['c_hosp1','Синяя ампула','Внутри кусочек вечера.'],['c_hosp2','Градусник','Показывает температуру комнаты, в которой вас ждут.'],['c_hosp3','Кораблик','Сложен из истории болезни. Выписан.']]},
 fact:{n:'Завод',b:{rdm:4,mdm:4},L:[['c_fact1','Шестерёнка','Крутится от взгляда.'],['c_fact2','Кружка смены','Подписи стёрты, тепло осталось.'],['c_fact3','Цветок из болта','Кто-то опоздал на обед ради него.']]},
 arch:{n:'Архив',b:{sight:-6},L:[['c_arch1','Сургучная печать','Запечатывает разговоры.'],['c_arch2','Читательский билет','Книга до сих пор на руках.'],['c_arch3','Кленовый лист','Закладка на странице, которой нет.']]},
 pier:{n:'Набережная',b:{luck:8},L:[['c_pier1','Поплавок','Качается даже на столе.'],['c_pier2','Куриный бог','Через дырку видно воду.'],['c_pier3','Письмо в бутылке','Можно не открывать.']]},
 model:{n:'Макет',b:{scout:1},L:[['c_model1','Дерево с макета','Осенью облетает.'],['c_model2','Картонный дом','В третьем окне горит свет.'],['c_model3','Фонарик с макета','Светит на полсантиметра.']]},
 ort:{n:'«Ортос»',b:{money:10},L:[['c_ort1','Пустой пропуск','Пускает туда, где вас ещё нет.'],['c_ort2','Цепочка скрепок','Чьё-то совещание длилось долго.'],['c_ort3','Росток в стаканчике','Его поливали все по очереди.']]},
 // закрытые слои: ключ — id слоя, x:1 — свой набор; одна недостающая мелочь лежит в кладовой
 x_stop:{x:1,n:'Станция «Замри»',b:{free:1},L:[['c_xstop1','Свисток дежурного','Если свистнуть, замирают даже голуби.'],['c_xstop2','Решётка громкоговорителя','Приложите ухо: там всё ещё просят отойти от края.'],['c_xstop3','Потерянная перчатка','Вторая уехала. Эта ждёт.']]},
 x_ward:{x:1,n:'Холодная палата',b:{hp:5},L:[['c_xward1','Снежный шар','Внутри та же больница, и в ней топят.'],['c_xward2','Грелка','Тёплая без всякой воды.'],['c_xward3','Сосулька в пробирке','Не тает из принципа.']]},
 x_print:{x:1,n:'Копировальный зал',b:{acc:3},L:[['c_xprint1','Валик с чернилами','Оставляет полосу, похожую на чью-то подпись.'],['c_xprint2','Лист копирки','Помнит всё, что на нём писали, кроме главного.'],['c_xprint3','Два одинаковых ключа','Подходит только один. Который, зависит от дня.']]},
 x_paper:{x:1,n:'Черновой этаж',b:{amb:10},L:[['c_xpaper1','Журавлик в клетку','Девятьсот девяносто девять остальных ещё не сложены.'],['c_xpaper2','Циркуль','Чертит только круги, из которых есть выход.'],['c_xpaper3','Стёртый ластик','Сделал больше, чем осталось.']]},
 x_yard:{x:1,n:'Круговая порука',b:{cap:1},L:[['c_xyard1','Клубок зелёной нити','Смотан жильцами всех подъездов.'],['c_xyard2','Замок на нитке','Держится на честном слове.'],['c_xyard3','Прищепка','Ею прищепили чьё-то обещание.']]},
 x_shift1:{x:1,n:'Вчерашняя смена',b:{run:4},L:[['c_xshift1','Будильник','Звонит вчера, зато вовремя.'],['c_xshift2','Обед сменщика','Котлета. Ещё тёплая, уже вчерашняя.'],['c_xshift3','Стрелки от часов','Без циферблата показывают только «скоро».']]}};
for(var ct in COL)COL[ct].L.forEach(function(c){IT[c[0]]={id:c[0],n:c[1],k:'z',d:c[2]}});IT.n_neg={id:'n_neg',n:'Негатив',k:'z',d:'На просвет видно комнату, где вы ещё не были.'};
var CT={yard:'yard',metro:'metro',xmetro:'metro',flat:'flat',xthin:'flat',final:'flat',hospital:'hosp',xcold:'hosp',factory:'fact',xlate:'fact',archive:'arch',xcopy:'arch',pier:'pier',model:'model',ortos:'ort'};
function colN(t){var n=0;if(G.col)COL[t].L.forEach(function(c){if(G.col[c[0]])n++});return n}
// сколько мелочей найдено и сколько всего: [найдено, всего]
function colAll(){var a=0,b=0;for(var t in COL){a+=colN(t);b+=COL[t].L.length}return[a,b]}
// ---------- находки на полу
// свой набор закрытого слоя: одна недостающая мелочь в кладовой, остальные на полу. false — набор уже собран, тогда мелочи берутся из набора места
function vaultCol(t){var C=COL[t].L.filter(function(c){return !(G.col&&G.col[c[0]])}).sort(function(){return Math.random()-.5});if(!C.length)return false;
 var v=M.props.filter(function(p){return p.vault})[0],W=M.w,b=null;function busy(x,y){return M.props.some(function(p){return x>=p.x&&y>=p.y&&x<p.x+(p.w||1)&&y<p.y+(p.d||1)})}
 if(v)for(var r=1;r<4&&!b;r++)for(var y=v.y-r;y<=v.y+r&&!b;y++)for(var x=v.x-r;x<=v.x+r;x++){var i=y*W+x;if(M.in(x,y)&&M.f[i]&&!M.wl[i]&&!M.b[i]&&!doorAt(x,y)&&!busy(x,y)&&M.room[i]==M.room[v.y*W+v.x]){b=[x,y];break}}
 if(b)M.finds.push({x:b[0],y:b[1],k:'c',id:C.shift()[0],q:1,vlt:1});M.colq=C.map(function(c){return c[0]});return true}
function place(){var F=flood(H,900).d,W=M.w,L=[],busy={},t=CT[M.c0.theme],own1=M.c0.id&&COL[M.c0.id]&&COL[M.c0.id].x?M.c0.id:0;M.finds=[];if(M.c0.id=='t0')return;
 M.props.forEach(function(p){if(p.warp||p.exit)busy[p.y*W+p.x]=1});M.units.forEach(function(u){busy[u.y*W+u.x]=1});
 for(var i=0;i<W*M.h;i++)if((F[i]<1e8&&F[i]>5||M.D&&M.D[i]>7)&&M.f[i]&&!M.wl[i]&&!M.b[i]&&!M.er[i]&&!(M.pit&&M.pit[i])&&!busy[i]&&!doorAt(i%W,i/W|0))L.push(i);
 function spot(){var b=-1,m=-1;for(var k=0;k<14&&L.length;k++){var i=L[ri(0,L.length-1)],x=i%W,y=i/W|0,d=9;M.finds.forEach(function(f){d=Math.min(d,Math.hypot(f.x-x,f.y-y))});d+=Math.random()*2;if(d>m){m=d;b=i}}return b}
 function put(k,id,q){var i=spot();if(i>=0)M.finds.push({x:i%W,y:i/W|0,k:k,id:id,q:q||1})}
 if(M.c0.pick)for(var n=0;n<M.c0.pick+2;n++)put('n','n_neg');
 if(own1&&vaultCol(own1))t=null;
 if(t){var C=COL[t].L.filter(function(c){return !(G.col&&G.col[c[0]])});if(C.length)put('c',C[ri(0,C.length-1)][0]);if(C.length>1&&chance(35))put('c',C.filter(function(c){return !M.finds.some(function(f){return f.id==c[0]})})[0][0])}
 if(M.colq){if(M.colq[0])put('c',M.colq[0]);if(M.colq[1]&&chance(35))put('c',M.colq[1]);M.colq=null}
 for(n=ri(3,5);n--;)chance(40)?put('s','parts',ri(1,3)):chance(45)?put('s',ammoFor(),ri(2,4)):put('s','rub',ri(4,14));if(window.CRAFT)CRAFT.place(put)}
window.placeFinds=place;
window.GEARS=Object.keys(N).filter(function(k){return N[k].k=='g'});
window.onHeroCell=function(x,y){if(M.base)return;var L=M.finds||[];for(var i=0;i<L.length;i++){var f=L[i];if(f.x!=x||f.y!=y)continue;L.splice(i,1);take(f);break}
 var s=sum('scout');if(s||SH.perks.p3){var r=3+s*1.6;M.props.forEach(function(p){if(p.loot&&!p.done&&!p.hl&&Math.hypot(p.x-x,p.y-y)<=r){p.hl=1;M.seen[p.y*M.w+p.x]=1}})}};
function take(f){V.fx.push({k:'ring',x:f.x,y:f.y,z:.1,s:performance.now(),d:900,r:190,c:f.k=='n'?[.3,.8,.7]:[.9,.6,.25]});
 if(f.k=='n'){T.picked=(T.picked||0)+1;SND.play('find');card([{id:'n_neg',q:1}],'Негатив '+Math.min(T.picked,M.c0.pick||T.picked)+' из '+(M.c0.pick||T.picked));if(T.picked==M.c0.pick)L('Негативов хватает. Можно идти к двери или погулять ещё.','good')}
 else if(f.k=='c'){G.col=G.col||{};G.col[f.id]=1;dirty();SND.play('find');var t=null;for(var k in COL)if(COL[k].L.some(function(c){return c[0]==f.id}))t=k;var n=colN(t);card([{id:f.id,q:1}],'Коллекция «'+COL[t].n+'», '+n+' из '+COL[t].L.length);if(n==COL[t].L.length){var b=COL[t].b;L('Коллекция «'+COL[t].n+'» собрана: '+Object.keys(b).map(function(k){return fxt(k,b[k]).toLowerCase()}).join(', ')+'.','good')}gainXp(5)}
 else if(f.id=='rub'){G.money+=f.q;SND.play('coin',.35);flt(H,'+ '+f.q+' ₽','#e8d3a0')}else if(addItem(f.id,f.q)){SND.play('pick',.6);flt(H,'+ '+IT[f.id].n.toLowerCase()+(f.q>1?' ×'+f.q:''),'#e8d3a0')}else M.finds.push(f);UI.hud&&UI.hud()}
function card(L,sub){if(UI.pick1)UI.pick1(L,sub)}
// мягкое сияние находок
var ov0=ovl;ovl=function(now){if(!M||M.base||!M.finds||V.cine){ov0(now);return}ov0(now);if(!ox)return;M.finds.forEach(function(f){var j=f.y*M.w+f.x;if(!M.vis[j])return;var p=cell2scr(f.x,f.y,.12),z=V.cam.z,a=.55+.35*Math.sin(now/620+f.x*2+f.y),c=f.k=='n'?'120,230,215':f.k=='c'?'255,190,95':f.id=='mt_plan'?'140,190,255':'235,225,200',r=(f.k=='s'?13:24)*z*(.9+.1*a);
  ox.save();ox.globalCompositeOperation='lighter';var q=ox.createRadialGradient(p[0],p[1],0,p[0],p[1],r);q.addColorStop(0,'rgba('+c+','+(f.k=='s'?.4:.62)*a+')');q.addColorStop(.35,'rgba('+c+','+.2*a+')');q.addColorStop(1,'rgba('+c+',0)');ox.fillStyle=q;ox.beginPath();ox.ellipse(p[0],p[1],r,r*.62,0,0,7);ox.fill();
  if(f.k!='s')for(var k=0;k<3;k++){var t=(now/2600+k/3+f.x*.13)%1,y=p[1]-t*30*z,x=p[0]+Math.sin(t*5+k*2)*5*z;ox.fillStyle='rgba('+c+','+(1-t)*.6*Math.min(1,t*5)+')';ox.beginPath();ox.arc(x,y,(1.5-t*.7)*z,0,7);ox.fill()}
  ox.restore()})};
window.GEAR={PG:PG,PW:PW,props:props,SL:SL,SLOTS:SLOTS,SETS:SETS,COL:COL,RN:RN,RC:RC,GIDS:GIDS,XIDS:XIDS,DIDS:DIDS,sum:sum,dirty:dirty,wd:wd,mk:mk,rare:rare,auto:auto,wear:wear,off:off,slotFor:slotFor,eqg:eqg,own:own,setN:setN,colN:colN,colAll:colAll,fxt:fxt,good:good,shown:shown,card:card,place:place,worn:worn};
})();
