'use strict';
// Случайные встречи в слоях: одна-две за вылазку, с выбором и последствиями. Подключать после main.js
(function(){
CH.vahter={n:'Вахтёр',p:'x/vahter'};CH.nurse={n:'Медсестра',p:'x/nurse'};CH.zoya={n:'Зоя Павловна',p:'x/zoya'};CH.disp={n:'Диспетчер, линия 9',p:'x/dispatcher'};
function tm(n){if(n>0)hush(1);else tick(1)}
function heal(n){H.hp=Math.min(H.max,H.hp+n);flt(H,'+'+n,'#7fd0a0',1);SND.play('heal')}
function money(n){if(n<0&&G.money<-n)return false;G.money+=n;SND.play('coin');UI.toast((n>0?'+':'−')+Math.abs(n)+' ₽',n>0?'good':'dim');return true}
function reveal(r){for(var y=0;y<M.h;y++)for(var x=0;x<M.w;x++)if(dist({x:x,y:y},H)<r&&M.f[y*M.w+x])M.seen[y*M.w+x]=1;relight(1)}
function wake(r){var n=0;foes().forEach(function(u){if(dist(u,H)<r&&!u.al){alert(u);n++}});if(n)T.want=1;return n}
function bye(u){if(u&&u.id){u.gone=1;u.dead=1;fxPaper(u.x,u.y,26);SND.play('page')}}
function hostile(u){u.npc=0;u.evu=0;u.pn=0;u.team=1;u.al=1;alert(u);T.want=1}
function got(id,q){var i=newItem(id,q||1);if(addItem(i))UI.toast('Получено: '+IT[id].n+(q>1?' ×'+q:''),'good');else UI.toast('Рюкзак полон, пришлось оставить: '+IT[id].n.toLowerCase(),'bad')}
var me=function(t){return say('me',t)};
// at — спрайт (рисуется карандашом, если pn), th — где встречается
var EV={
vahter1:{at:'lukich',pn:1,th:['archive','factory','metro'],f:async function(u){
 await say('vahter','Пропуск.');await me('Какой пропуск? Здесь стены нарисованы.');await say('vahter','Стены нарисованы, а порядок настоящий. Пропуск.');
 var a=await ask(['Показать накладную из службы доставки',{t:'Сунуть 40 ₽',off:G.money<40},'Пройти молча']);
 if(a==0){await say('vahter','«Курьер». Печать, подпись. Всё по форме… Знаете, тридцать лет сижу, и первый раз по форме.');await say('vahter','Проходите. Я край попридержу, он при мне не балуется.');tm(25)}
 else if(a==1){money(-40);await say('vahter','Взятка. Настоящими деньгами. Вот вам план этажа, и я вас не видел.');reveal(22)}
 else{await say('vahter','Нарушитель! На этаже нарушитель!');wake(16);gainXp(20)}bye(u)}},
vahter2:{at:'lukich',pn:1,th:['yard','metro','flat'],f:async function(u){
 await say('vahter','Стой. Ты дверь за собой {закрыл|закрыла}?');await me('Их тут сорок. Какую?');await say('vahter','Вот и я не помню. Обхожу, дёргаю ручки. Семь лет дёргаю. Одна должна быть открыта, а то люди домой не попадут.');
 var a=await ask(['Пройти с ним обход','Сказать, что все уже дома','Спросить, кого он видел на обходе']);
 if(a==0){tm(-15);await say('vahter','…Тридцать девятая. Сороковая. Всё. Спасибо. Возьми, это из шкафа забытых вещей, хозяин не придёт.');got(pick(Math.random,['l_key','l_watch','l_bulb','l_book']));gainXp(25)}
 else if(a==1){await say('vahter','Все?..');await say(null,'Он садится на пол, вытягивает ноги и впервые за семь лет выключает фонарь.');gainXp(40)}
 else{await say('vahter','А вот этих. Без лиц которые. Я им здороваюсь, они не отвечают. Невежливо.');foes().forEach(function(e){M.seen[e.y*M.w+e.x]=1;flt(e,'!','#f07860',1)});reveal(18)}bye(u)}},
nurse1:{at:'vera',pn:1,th:['hospital','flat'],f:async function(u){
 await say('nurse','Рукав закатайте. Давление.');await say(null,'Она накачивает грушу, слушает, хмурится и слушает ещё раз.');await say('nurse','Странно. Пульс есть, а вен не нарисовали.');
 var a=await ask(['Что посоветуете?','Можно мне просто бинтов?','Кого вы здесь ждёте?']);
 if(a==0){await say('nurse','Укол. Будет больно, потом хорошо, потом не помню.');SND.play('spit');heal(Math.round(H.max*.6));tm(-8)}
 else if(a==1){await say('nurse','Просто бинтов, просто йода… Всем просто. Распишитесь. Не надо имени, крестик.');got('medkit',2)}
 else{await say('nurse','Смену. Она должна была прийти в восемь. Сейчас без двадцати восемь.');await me('Она придёт.');await say('nurse','Вы так хорошо врёте. Идите, коридор я пока подержу.');tm(20);gainXp(20)}bye(u)}},
nurse2:{at:'vera',pn:1,th:['hospital'],f:async function(u){
 await say('nurse','На выписку подпись нужна. Седьмая палата. Пациента нет, а койку числят занятой.');
 var a=await ask(['Подписать своим именем','Подписать «В. Штерн»','Оставить как есть. Вдруг вернётся']);
 if(a==0){await say(null,'Ручка пишет сама. Кончики пальцев на секунду становятся серыми.');hurt(H,8,null,{raw:1,why:'event'});await say('nurse','Приняли. Личные вещи выписанного — вам. Он бы не возражал, он там тикал.');got('l_heart')}
 else if(a==1){await say('nurse','А, Вера Андреевна… Она всегда подписывает не глядя. Вот, сдача с казённых.');money(90)}
 else{await say('nurse','Никто никогда не ждёт. А вы ждёте. Идите, я запишу вам лишнюю четверть часа.');tm(15);gainXp(30)}bye(u)}},
zoya1:{th:['flat','yard'],f:async function(){
 await say(null,'За нарисованной дверью звякает ложка. В щель смотрит глаз, потом вся Зоя Павловна.');await say('zoya','{Молодой человек|Девушка}, у вас сахара нет? У меня тут чай семь лет стынет.');
 var a=await ask([{t:'Отдать стимулятор: там одна глюкоза',off:!count('stim')},'Присесть на минутку','Извините, я на работе']);
 if(a==0){takeItem('stim',1);await say('zoya','Ой, бодрит! Возьми пузырёк, Лука с третьего оставил, карточки проявлять. А мне проявлять нечего, я и так в памяти.');got('fixage',2)}
 else if(a==1){tm(-12);await say('zoya','Ты не дуй, он холодный. Просто подержи. Люди от чашки в руках успокаиваются, я заметила.');heal(Math.round(H.max*.45));gainXp(15)}
 else await say('zoya','Все на работе. А потом удивляются, что дома никого.')}},
zoya2:{th:['flat','yard'],f:async function(){
 await say('zoya','Это вы сверху топаете? Нет? А кто?');await me('Боюсь, те, у кого ног не дорисовали.');
 var a=await ask(['Где именно топают?','Я разберусь, сидите тихо']);
 if(a==0){await say('zoya','Записывай. Я всё слышу, стены-то карандашные. Там, там и вон там. И один на цыпочках, этот самый противный.');foes().forEach(function(e){for(var i=-2;i<3;i++)for(var j=-2;j<3;j++)if(M.in(e.x+i,e.y+j)&&M.f[(e.y+j)*M.w+e.x+i])M.seen[(e.y+j)*M.w+e.x+i]=1;flt(e,'топ','#f0c060',1)});relight(1)}
 else{await say('zoya','Вот. Наконец-то {мужчина|женщина} в доме. Держи, у мужа в ящике лежало, он грозы боялся.');got('flash',2)}}},
disp1:{f:async function(){
 await say(null,'Рация на поясе щёлкает. Она выключена.');await say('disp','Линия девять, «Ортос». Проходчик, вижу вашу дверь, но не вижу вас. Подтвердите, что вы есть.');
 var a=await ask(['Есть. Сделайте, чтобы стало тише','Меня нет','А вы сами-то где сидите?']);
 if(a==0){tm(30);await say('disp','Держу. Минута тишины, тариф «Базовый». Хорошей прогулки.')}
 else if(a==1){await say('disp','Принято: «нет». Не поверите, самый частый ответ.');gainXp(12)}
 else{await say('disp','В зале без окон. Нас тут двенадцать, все говорят, никто не оборачивается. Я однажды обернулась…');await say(null,'Щелчок. На рации горит лампочка, хотя батареи в ней нет.');got('battery',6);gainXp(20)}}},
disp2:{f:async function(){
 await say('disp',G.debt>0?'Проходчик, линия девять, не для записи. Тут на вашем долге галочку забыли. Могу стереть кусочек. Или могу не стирать.':'Проходчик, линия девять, не для записи. Долга за вами нет, я проверила дважды. Стирать нечего, а трубку класть не хочется.');
 var a=await ask([{t:'Сотрите. (долг −80 ₽, слой услышит вызов)',off:G.debt<=0},G.debt>0?'Почему вы мне помогаете?':'Почему вы звоните?','Это проверка?']);
 if(a==0){G.debt=Math.max(0,G.debt-80);SND.play('eraser');await say('disp','Готово. Ой. Сигнал громкий получился. Лучше отойдите.');wake(14)}
 else if(a==1){await say('disp','Мой брат тоже ходил. На его линии теперь только гудок. Я иногда звоню, гудок хороший, ровный.');gainXp(30);tm(10)}
 else{await say('disp','Конечно, проверка. Всё проверка. Вы прошли, распишитесь в воздухе.');money(25)}}},
sketch:{at:'nabrosok',pn:1,f:async function(u){
 await say(null,'Набросок сидит у стены и пробует повернуть нарисованную ручку. На вас не бросается. Ручка не поворачивается.');
 var a=await ask(['Показать, как открывают двери','Дать ему свой бейдж и имя','Стереть, пока смирный']);
 if(a==0){tm(-6);await say(null,'Он повторяет движение раз, другой. На третий в стене щёлкает. Он оглядывается и уходит туда, где на бумаге ничего нет.');gainXp(35);bye(u)}
 else if(a==1){await say('me','Держи. Теперь ты курьер. Правило одно: посылку не открывать.');await say(null,'Он прикалывает бейдж на грудь. Бейдж не падает. Он встаёт у вас за плечом.');u.npc=0;u.evu=0;u.team=0;u.ally=1;u.al=1;u.pn=.35;u.n='Стажёр';u.hp=u.max=40;u.k='stazher';L('Стажёр идёт с вами до двери.','good');gainXp(15)}
 else{await say(null,'Он успевает помахать.');SND.play('eraser');bye(u);gainXp(8);got('parts',4)}}},
maro:{at:'marauder',th:['factory','yard','archive','metro'],f:async function(u){
 await say(null,'Мародёр сидит на ящике и держится за бок. Ствол лежит далеко, и он это понимает.');
 var a=await ask([{t:'Отдать аптечку',off:!count('medkit')},'Забрать его рюкзак','Показать дорогу к двери и уйти']);
 if(a==0){takeItem('medkit',1);await say(null,'— Ну ты… Ладно. Там под полом нычка была моя. Была моя, стала твоя.');money(ri(90,140));got(ammoFor(),14);gainXp(30)}
 else if(a==1){await say(null,'— Мужики! Меня тут грабят! Меня!');got('parts',6);got(pick(Math.random,['frag','coil','stim']));wake(15)}
 else{await say(null,'— Направо и до края? Спасибо. Слушай, у тебя с виска краска сыплется. Не моё дело.');gainXp(20)}u.gone=1;u.dead=1}},
coll:{at:'collector',th:['hospital','archive','factory','metro'],f:async function(u){
 await say(null,'Взыскатель стоит лицом к стене. На стене его собственный силуэт, обведённый карандашом.');await say(null,'— Гражданин, это я или это он? Мне рапорт сдавать.');
 var a=await ask(['Вы. Он без погон','Он. Вы — черновик',{t:'Спишите мне долг, и я скажу',off:G.debt<=0}]);
 if(a==0){await say(null,'— Верно. Погоны… верно. Возьмите, это из изъятого. Без описи.');got('patch',1);got('battery',6);gainXp(20);u.gone=1;u.dead=1;fxPaper(u.x,u.y,8)}
 else if(a==1){await say(null,'— Тогда мне терять нечего.');u.pn=0;hostile(u)}
 else{G.debt=Math.max(0,G.debt-100);await say(null,'Он подписывает бланк на колене. Сто рублей. Потом слушает ответ, кивает и уходит в стену.');bye(u)}}},
phone:{mk:1,th:['yard','metro','flat','factory'],f:async function(){
 await say(null,'Звонит телефон. Провод срезан давно и ровно.');var a=await ask(['Снять трубку','Не трогать']);if(a==1){await say(null,'Он звонит ещё девять раз. Потом вежливо перестаёт.');return}
 await say(null,'— Алло? Папа? Это Оля. Я в павильоне, тут птица завелась сама. Ты скоро?');var b=await ask(['Скоро. Он уже идёт','Я не папа. Но я ему передам']);
 await say(null,b==0?'— Хорошо. Я тогда подожду, тут светло.':'— Передайте, что Кеша поёт вторую половину. Он забыл, а я помню: там-тарам, вниз, и ещё раз вниз.');gainXp(30);if(b==1&&!F('olya'))F('olya',1);tm(12)}},
soda:{mk:1,f:async function(){
 await say(null,'Автомат с газировкой. Вместо воды в прайсе: «Патроны. Бинт. Сюрприз». Монетоприёмник тёплый.');
 var a=await ask([{t:'Патроны, 25 ₽',off:G.money<25},{t:'Бинт, 35 ₽',off:G.money<35},{t:'Сюрприз, 30 ₽',off:G.money<30},'Пнуть']);
 if(a==0){money(-25);got(ammoFor(),16)}else if(a==1){money(-35);got('medkit')}
 else if(a==2){money(-30);if(chance(65))got(pick(Math.random,['coil','stim','frag','l_cube','l_stone','fixage','patch']));else{await say(null,'Из окошка выдачи высовывается рука, забирает ещё пятёрку и благодарит жестом.');G.money=Math.max(0,G.money-5)}}
 else{SND.play('door');if(chance(50)){await say(null,'Автомат обиженно выплёвывает всё, что проглотил за семь лет.');money(ri(30,70))}else await say(null,'Автомат включает сирену. Она записана человеческим голосом: «Ви-у, ви-у».');wake(12)}}}
};
window.EVENTS=EV;
function choose(c){var S=G.evs=G.evs||[],k=Object.keys(EV).filter(function(k){var e=EV[k];return !e.th||e.th.indexOf(c.theme)>=0}),f=k.filter(function(k){return S.indexOf(k)<0});if(!f.length){var z=S.slice(-4);/* круг пройден: последние встречи всё равно не повторяем */G.evs=S=S.filter(function(q){return k.indexOf(q)<0||z.indexOf(q)>=0});f=k.filter(function(q){return z.indexOf(q)<0});if(!f.length)f=k}return pick(Math.random,f)}
window.evFor=function(c){if(c.story||c.id=='t0')return[];var a=choose(c);G.evs.push(a);var r=[a];if((c.lvl||1)>2){var b=choose(c);if(b!=a){G.evs.push(b);r.push(b)}}return r};
window.evPlace=function(L){L.forEach(function(k,i){var e=EV[k],n=M.far.length,q=M.spot(Math.min(n-1,Math.floor(n*(i?.25:.6))),4);if(!q)return;
 var run=async function(u){T.busy++;if(u)face(H,u);try{await e.f(u)}finally{T.busy--}UI.hud();relight();dirtyHover();if(T.want&&T.mode!='c'&&!T.over)startCombat()};
 if(e.at){var kk=e.at=='marauder'||e.at=='collector'?e.at:'nabrosok',u=mkUnit(kk,q[0],q[1]);u.at=e.at;u.npc=1;u.evu=1;u.team=0;u.al=0;u.mark=1;u.n=e.at=='lukich'?'Вахтёр':e.at=='vera'?'Медсестра':u.n;if(e.pn)u.pn=.72;u.meetR=4;u.meetF=run;M.units.push(u)}
 else(M.spots=M.spots||[]).push({x:q[0],y:q[1],f:run})})};
// Лука Ильич слышит про звонок
var talk0=talk;talk=async function(k){if(k=='lukich'&&F('olya')==1&&!markOfIs('lukich')){F('olya',2);await me('Лука Ильич. Там телефон звонил. Просили передать: вторая половина — вниз и ещё раз вниз.');await say('lukich','…');await say(null,'Он долго протирает очки. Потом тихо насвистывает мотив целиком, от начала до конца.');await say('lukich','Вот ведь. А я всё вверх да вверх.');give('fixage',2);gainXp(40);jr('Лука Ильич вспомнил мелодию целиком. Оля помнила.');save();return}return talk0(k)};
function markOfIs(k){return markOf()==k}
})();
