'use strict';
// ================= МИНИ-ИГРЫ: НАГРАДЫ И ПОВТОР =================
// Победа в любой игре из eggs.js приходит сюда: EGG.play → ARC.win. Учёт: G.arc={игра:{w:побед,d:день последней награды}}, G.arcd=[день, наград за день].
// Первая победа крупная, дальше раз в игровой день у каждой игры. Играть снова: дома, телефон в фотолаборатории или Журнал → Игры.
var ARC=(function(){
var K=UI.k,W=UI.W,A=UI.A,esc=UI.esc;
// ключ, название, секрет-хозяин, игра, настройки
var LIST=[['snake','Змейка','h_snake','snake',{}],['mines','Сапёр','c2_mine','mines',{}],['tetris','Коробки в ряд','r_tet','tetris',{}],['soko','Кладовщик','c3_soko','soko',{}],['pipes','Водяной замок','d3_pipe','pipes',{title:'Водяной замок'}],
 ['simon','Песня из пяти нот','p_song','simon',{title:'Песня из пяти нот'}],['dice','Кости','r_dice','dice',{}],['fish','Рыбалка','d1_fish','bar',{title:'Клюёт',q:'Подсекайте, когда поплавок в светлой воде.',b:'Подсечь',y:'Тянет!',no:'Сорвалось.',cnt:'Поймано'}],
 ['bird','Рогатка','p_bird','bar',{title:'Рогатка',q:'Отпустите резинку в светлой зоне.',b:'Отпустить',y:'Башня шатается!',no:'Перелёт. Свинка хихикает.',cnt:'Попаданий',sp:1.4}],['surg','Пересадка пуговицы','p_surg','bar',{title:'Пересадка пуговицы',q:'Режьте только в светлой зоне.',b:'Скальпель',y:'Точно.',no:'Вы уронили часы в пациента.',cnt:'Швов',w:14}],
 ['lock','Хитрый замок','c2_lock','lock',{title:'Хитрый замок'}],['term','Подбор пароля','c2_term','term',{title:'Подбор пароля'}],['keypad','Сейф с подсказками','d5_code','keypad',{title:'Сейф с подсказками',guess:1}]];
function key(n,o){if(n!='bar')return n;for(var i=0;i<LIST.length;i++)if(LIST[i][3]=='bar'&&LIST[i][4].title==(o||{}).title)return LIST[i][0];return'bar'}
function rec(k){var a=G.arc;if(!a||typeof a!='object')a=G.arc={};return a[k]||(a[k]={w:0,d:0})}
function look(k){return G&&G.arc&&G.arc[k]||{w:0,d:0}}
function open(q){return q[2]=='h_snake'||EGG.has(q[2])||look(q[0]).w>0}
function day(){return G.day||1}
function rnd(L){return L[Math.random()*L.length|0]}
var MAT=['mt_cloth','mt_wire','mt_graf'],USE=[['medkit',1],['patch',2],['stim',1],['fixage',1]];
// что положено сейчас: первая победа, первая награда за день, следующие награды того же дня
function prize(k){var r=look(k),n=G.arcd&&G.arcd[0]==day()?G.arcd[1]:0;
 if(!r.w)return{m:100,i:[['medkit',2],['parts',6],['mt_amb',1]]};
 if(r.d>=day())return null;
 if(n)return{m:20,i:[[rnd(MAT),2]]};
 var p={m:40,i:[rnd(USE),[rnd(MAT),3]]};if(Math.random()<.1)p.i.push([rnd(GEAR.GIDS),1]);return p}
function put(id,q){var t=IT[id],i=t.k=='g'?GEAR.mk(id,1):newItem(id,q);if(t.mt){addItem(id,q);return'в мешочке с материалами'}if(addItem(i))return'в рюкзаке';G.stash.push(i);return'в схроне: рюкзак полон'}
function when(){return'Следующая награда за эту игру: день '+(day()+1)+'. Новый день наступает после вылазки или сна.'}
function win(n,o){if(!G||n=='type')return Promise.resolve();var k=key(n,o),p=prize(k),r=rec(k),first=!r.w,R=[];r.w++;
 if(p){r.d=day();G.arcd=G.arcd&&G.arcd[0]==day()?[day(),G.arcd[1]+1]:[day(),1];G.money+=p.m;R.push(['<i class="rub">₽</i>','+'+p.m+' ₽','в кошельке, теперь '+G.money+' ₽']);
  p.i.forEach(function(q){var w=put(q[0],q[1]);R.push(['<img src="'+K.ic(q[0])+'" alt="">',esc(IT[q[0]].n)+(q[1]>1?' ×'+q[1]:''),w])});GEAR.dirty()}
 if(M&&M.base&&!T.over)save();UI.hud();if(FAST)return Promise.resolve();
 SND.play(p?'coin':'find',.5);
 return new Promise(function(ok){K.win('prize',first?'Первая победа!':'Победа!','<div class="prz">'+(p?'<h3>Вы получили</h3><ul>'+R.map(function(q){return'<li>'+q[0]+'<div><b>'+q[1]+'</b><small>'+q[2]+'</small></div></li>'}).join('')+'</ul>':'<p>Сегодня награду за эту игру вы уже забрали.</p>')+'<p class="nx">'+when()+(M&&M.base?'':' Сыграть снова можно дома: телефон в фотолаборатории.')+'</p><div class="btns">'+K.b('przok',p?'Забрать':'Понятно',0,'am')+'</div></div>','paper');
  UI.onClose=function(){ok()}})}
A.przok=function(){UI.close()};
W.arc=function(){var L=LIST.filter(open),n=LIST.length-L.length;
 K.win('arc','Телефон с играми','<div class="arc"><p>Первая победа в каждой игре: 100 ₽, две аптечки, детали и янтарь. Потом награда поменьше, раз в день за каждую игру. Сегодня день '+day()+'.</p><ul>'+L.map(function(q){var r=look(q[0]),s=!r.w?'Ждёт награда за первую победу':r.d>=day()?'Награда получена, следующая в день '+(day()+1):'Награда за сегодня ждёт';
  return'<li><div><b>'+esc(q[1])+'</b><small class="'+(r.w&&r.d>=day()?'':'ok')+'">'+s+(r.w?' · побед: '+r.w:'')+'</small></div>'+K.b('arcgo:'+q[0],'Играть',0,r.w&&r.d>=day()?'':'am')+'</li>'}).join('')+'</ul>'+(n?'<p class="note">Ещё '+n+' '+pl(n,'игра найдётся','игры найдутся','игр найдётся')+' в слоях. Подсказки в журнале, на странице «Секреты».</p>':'')+'</div>','paper')};
A.arc=function(){if(M&&M.base)UI.open('arc')};
A.arcgo=async function(k){var q=LIST.filter(function(x){return x[0]==k})[0],m=M;if(!q||!M||!M.base||!open(q))return;UI.close();var v=await EGG.play(q[3],Object.assign({},q[4]));if(M!==m||!M.base||T.over)return;if(v&&k=='snake'&&!EGG.has('h_snake'))EGG.found('h_snake');if(!UI.win())UI.open('arc')};
var lg0=W.log;W.log=function(){lg0.apply(this,arguments);var d=el('wb').querySelector('.btns.wbt');if(d&&M&&M.base&&G.step!='t0')d.insertAdjacentHTML('beforeend',K.b('arc','Игры',0,'am'))};
// старое сохранение с уже пройденной игрой: один раз сказать, где играть снова
var tb0=toBase;toBase=async function(){var r=await tb0.apply(this,arguments);if(G&&M&&M.base&&!G.flags.arcn&&LIST.some(function(q){return EGG.has(q[2])})){G.flags.arcn=1;if(!Object.keys(G.arc||{}).length)L('Мини-игры теперь дают награду, и играть можно снова: телефон в фотолаборатории или журнал, кнопка «Игры».','good')}return r};
return{win:win,key:key,LIST:LIST,open:open,look:look,any:function(){return LIST.some(function(q){return q[2]!='h_snake'&&open(q)})}}})();
