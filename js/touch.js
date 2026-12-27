'use strict';
// Телефон: управление пальцем. На ПК файл ничего не делает
(function(){
if(!MOB)return;
var B=document.body,SEL=null,PASS=false,q=function(s){return document.querySelector(s)};B.classList.add('touch');
var TXT={
 wind:'Стрелка возле названия правила показывает, куда дует. Присядьте, если место хорошее, или встаньте и дайте ветру пронести вас даром.',
 rise:'Тело с лиловым кругом поднимется. Цельтесь в голову: коснитесь врага и выберите «Куда бить». Или заходите со спины.',
 move:'Жёлтая стрелка ведёт к столу, где надо оставить посылку. Ведите пальцем в любом месте экрана — герой бежит туда же. Можно и просто нажать на пол.',
 parcel:'Нажмите на стол. Герой сам подойдёт и оставит посылку.',
 combat:'Красные клетки — сюда враг ударит, когда вы закончите ход. Уйдите с них: удар придётся в пустоту, враг раскроется, и ваш ответ выйдет в полтора раза больнее. Первое касание врага показывает урон и цену, второе бьёт.',
 shove:'Враг стоит у ямы, на краю крыши или под чужим ударом. Подойдите вплотную и нажмите «Толкнуть»: он упадёт или получит вместо вас.',
 dev:'Оранжевый значок — вещь, которая сработает в бою: рычаг, бочка, шкаф, щиток, приёмник. Первое касание расскажет, что случится, второе включит.',
 ally:'Бойцы ходят в один ход с вами, у каждого свои ОД. Выбрать бойца можно касанием: по нему самому или по его портрету вверху. Конец хода общий.',
 sneak:'Враг вас не видит. Присядьте и подойдите тихо. Удар из приседа по тому, кто не ждёт, бьёт в полную силу даже в голову; ножом выходит вдвое больнее.',
 noise:'Все здесь спят. Бег и двери слышно, выстрел поднимет полдвора. Присядьте и бейте со спины.',
 relay:'Работает. Карта вокруг открыта, и через него же можно выйти: коснитесь его ещё раз.',
 after:'Рядом никого. Можно не торопиться: слой подождёт. Кнопка с лупой подсветит, что ещё не открыто.',
 low:'Здоровья мало. Аптечка лежит на поясе внизу. Если станет совсем худо, вы очнётесь у двери со всеми вещами.'};
for(var k in TXT)UI.TUT[k][1]=TXT[k];
UI.HELP=[['Вести пальцем','бежать в ту сторону; чуть-чуть — идти шагом'],['Касание пола или вещи','дойти самому, открыть, обыскать, поговорить'],['Большая кнопка справа','взять или открыть то, что рядом'],['Касание врага','первое — урон и цена, второе — удар'],['Касание клетки в бою','первое — путь и цена, второе — идти'],['Долгое касание врага','выбор части тела'],['Долгое касание вещи','описание'],['Два пальца','сдвинуть камеру и приблизить'],['Вести пальцем в бою','сдвинуть камеру; от героя — проложить путь'],['Кнопка с прицелом','камера к герою'],['Кнопка с лупой','подсветить всё интересное'],['Меню справа вверху','рюкзак, умения, карта, журнал, события, пауза']];
function clean(s){return typeof s=='string'?s.replace(/ \([A-Z]\)/g,'').replace('Правая кнопка — отмена','Коснитесь клетки').replace('Перезарядка — R','Нажмите «Зарядить»'):s}
['toast','log'].forEach(function(n){var f=UI[n];UI[n]=function(m,c){return f(clean(m),c)}});
for(k in RULE)RULE[k].d=clean(RULE[k].d);for(k in IMP)IMP[k].d=IMP[k].d.replace(/ \(клавиша F\)/,'');
el('dc').textContent=q('#cine>span').textContent='Коснитесь, чтобы продолжить';

// ---------- кнопки
var P={push:'M3 5v14M7 12h13M15 7l5 5-5 5',crouch:'M12 4a2 2 0 1 0 .1 0M13 9l-4 4 5 2-1 5M9 13l-4 1M14 11l4 2',reload:'M19 12a7 7 0 1 1-2-5M17 3v4h-4',eye:'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12M12 9.5a2.5 2.5 0 1 0 .1 0',step:'M4 18l6-6-6-6M12 18l6-6-6-6',burst:'M3 7h9M3 12h13M3 17h9M16 7h1M20 12h1M16 17h1',find:'M10 4a6 6 0 1 0 .1 0M15 15l6 6',me:'M12 5a7 7 0 1 0 .1 0M12 1v6M12 17v6M1 12h6M17 12h6',menu:'M4 6h16M4 12h16M4 18h16',belt:'M9 6l6 6-6 6',stop:'M7 7h10v10H7z',full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'};
function svg(n){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[n]+'"/></svg>'}
function mk(id,ico,lb,fn,par){var b=document.createElement('button');b.id=id;b.innerHTML=svg(ico)+(lb?'<small>'+lb+'</small>':'');b.setAttribute('aria-label',lb||id);b.addEventListener('click',function(e){e.stopPropagation();SND.un();SND.play('ui');fn(b)});par.appendChild(b);return b}
function face0(id,ico,lb){el(id).innerHTML=svg(ico)+'<small>'+lb+'</small>'}
face0('bcr','crouch','Присесть');el('bcr').dataset.k='Stance';el('bpr').remove();face0('brl','reload','Зарядить');face0('bow','eye','Перехват');face0('bst','step','Шаг');face0('bsv','push','Толкнуть');el('bwt').innerHTML='Ждать';el('bend').innerHTML='Конец<br>хода';
var hud=el('hud'),act=document.createElement('div');act.id='act';hud.appendChild(act);['bst','bsv','bwt','bow','brl','bcr'].forEach(function(i){act.appendChild(el(i))});
var bb=mk('bbu','burst','Очередь',function(){drop();setMode()},act);act.insertBefore(bb,act.firstChild);
mk('bbelt','belt','',function(){B.classList.toggle('nobelt');keep('belt',B.classList.contains('nobelt'))},el('bar'));el('bbelt').setAttribute('aria-label','Свернуть пояс');
var side=document.createElement('div');side.id='side';hud.appendChild(side);
mk('bmenu','menu','',function(){B.classList.toggle('nav')},side).setAttribute('aria-label','Меню');
mk('bme','me','',function(){if(H){B.classList.remove('nav');camTo(H)}},side).setAttribute('aria-label','Камера к герою');
var hlT=0;mk('bhl','find','',function(){if(!M)return;V.hl=1;clearTimeout(hlT);hlT=setTimeout(function(){V.hl=0},4000)},side).setAttribute('aria-label','Подсветить интересное');
if(window.COZY){P.cam='M3 7h4l2-3h6l2 3h4v13H3zM12 9.5a4 4 0 1 0 .1 0';var cb=mk('bcam','cam','',function(){COZY.cam()},side);cb.hidden=true;cb.setAttribute('aria-label','Фотоаппарат')}
var bs=mk('bstop','stop','Стоп',function(){if(H&&H.mv)T.stop=1},hud);bs.hidden=true;
document.querySelectorAll('#nav button').forEach(function(b){var c=b.querySelector('kbd');c&&c.remove()});
function navB(t,fn){var b=document.createElement('button');b.textContent=t;b.onclick=function(e){e.stopPropagation();SND.play('ui');fn(b)};el('nav').insertBefore(b,el('nav').lastElementChild);return b}
var lb=navB('События',function(){B.classList.toggle('evlog');lbl2();B.classList.remove('nav');keep('log',B.classList.contains('evlog'))});function lbl2(){lb.textContent=B.classList.contains('evlog')?'Скрыть события':'События'}
if(document.documentElement.requestFullscreen)navB('Во весь экран',function(){B.classList.remove('nav');full(!document.fullscreenElement)});
el('nav').addEventListener('click',function(){B.classList.remove('nav')});
function keep(k,v){try{localStorage['izt_'+k]=v?1:''}catch(e){}}function kept(k){try{return !!localStorage['izt_'+k]}catch(e){return false}}
if(kept('belt'))B.classList.add('nobelt');if(kept('log')){B.classList.add('evlog');lbl2()}
function full(on){keep('nofull',!on);try{var r=on?document.documentElement.requestFullscreen({navigationUI:'hide'}):document.exitFullscreen();r&&r.catch&&r.catch(function(){})}catch(e){}}
function auto(){if(!kept('nofull')&&document.documentElement.requestFullscreen&&!document.fullscreenElement&&!/[?&]nofull/.test(location.search))try{var r=document.documentElement.requestFullscreen({navigationUI:'hide'});r&&r.catch&&r.catch(function(){})}catch(e){}}
el('bcont').addEventListener('click',auto);document.querySelectorAll('[data-sex]').forEach(function(b){b.addEventListener('click',auto)});
el('rule').addEventListener('click',function(){if(M&&!M.base)UI.toast(RULE[M.rule].n+'. '+RULE[M.rule].d)});

// ---------- карточка выбранной цели
var card=document.createElement('div');card.id='tact';card.hidden=true;hud.appendChild(card);var cardK='';
card.addEventListener('click',function(e){var b=e.target.closest('[data-t]');if(!b)return;SND.play('ui');var a=b.dataset.t,u=SEL&&SEL.u;if(a=='x'){if(V.aim){V.aim=null;V.aoe=null}drop()}else if(a=='go')commit();else if(a=='round'){drop();overwatch()}else if(a=='shove'&&u){shove(u).then(function(){refreshRange();dirtyHover();UI.hud()})}else if(a=='parts'&&u)UI.open('parts',u)});
function drop(){SEL=null;V.pend=null;MS.in=0;hvK=''}
function btn(a,t,c){return '<button data-t="'+a+'" class="'+(c||'')+'">'+t+'</button>'}
function upd(){var h='',s=SEL,c=T.mode=='c';if(!T.busy&&!UI.busy()&&M&&!T.over){
  if(V.aim)h='<div><b>'+(V.aim.ow?'Перехват':V.aim.step?'Шаг':IT[V.aim.id].n)+'</b><span>'+(!s?V.aim.ow?'Куда смотреть?':'Коснитесь клетки':V.aim.ow?'Сектор 90°':V.aoe&&V.aoe.sc?'Может снести: '+V.aoe.sc+' %':V.aoe&&!V.aoe.ok?'Не достать':'Коснитесь ещё раз')+'</span></div>'+(s&&V.aoe&&V.aoe.ok?btn('go',V.aim.ow?'Держать':V.aim.step?'Шагнуть':'Бросить','am'):'')+(V.aim.ow?btn('round','Кругом'):'')+btn('x','Отмена');
  else if(s&&s.far&&V.pend)h='<div><b>'+V.pend.w+'</b><span>'+V.pend.s+(s.p&&lbl(s.p)?' · '+UI.esc(lbl(s.p)):'')+'</span></div>'+btn('go','Идти','am')+btn('x','×','x');
  else if(s&&s.u&&V.hit){var no=c&&H.ap<apCost(H,fireO()),far=!reach(H,s.u);h='<div><b>'+UI.esc(un(s.u))+(V.hit.d?' <i>−'+V.hit.d+'</i>':'')+'</b><span>'+V.hit.t+(no?' · мало ОД':'')+'</span></div>'+btn('go',far&&wdef(H).melee?'Подойти':'Ударить','am'+(no?' off':''))+(canShove(s.u)?btn('shove','Толкнуть'):btn('parts','Куда бить'))+btn('x','×','x')}
  else if(s&&s.p)h='<div><b>'+UI.esc(lbl(s.p)||'Открыть')+'</b></div>'+btn('go','Подойти','am')+btn('x','×','x');
  else if(s&&s.c&&c&&V.path&&V.path.length){var n=Math.ceil(V.path[V.path.length-1][2]);h='<div><b>'+(n?n+' ОД':'Без ОД')+'</b><span>'+(n>H.ap?'дойдёте не до конца':'останется '+Math.max(0,Math.floor(H.ap-n)))+'</span></div>'+btn('go','Идти','am')+btn('x','×','x')}}
 if(h!=cardK){cardK=h;card.innerHTML=h;card.hidden=!h;B.classList.toggle('tact',!!h)}
 var w=G&&H&&M&&wdef(H),bu=!!(w&&w.burst);if(bb.hidden==bu)bb.hidden=!bu;bb.classList.toggle('on',!!(H&&H.fm&&bu));
 if(G&&H&&M&&!M.base&&V._w!==SH.eq.cur+'|'+T.mode){V._w=SH.eq.cur+'|'+T.mode}}

// ---------- точный выбор под палец
var _pu=pickUnit,_pa=pickAt,_hov=hover;
pickUnit=function(x,y){if(SEL&&PASS)return SEL.u||null;var u=_pu(x,y);if(u&&u!==H)return u;var b=null,m=30,ex=pickAt(x,y,1);M.units.forEach(function(v){if(v===H||v.dead||v.ally||!v.seen||(v.npc&&(v.evu||ex)))return;var p=cell2scr(v.fx,v.fy,0),z=V.cam.z,h=(prn(v)?55:v.crouch?95:135)*(v.sc>1.2?.6:1)*z,dy=y>p[1]?y-p[1]:y<p[1]-h?p[1]-h-y:0,d=Math.hypot(Math.max(0,Math.abs(x-p[0])-22*z),dy);if(d<m*.6){m=d/.6;b=v}});return b||u};
pickAt=function(x,y,e){if(SEL&&PASS)return{p:SEL.p||null,d:SEL.c?doorAt(SEL.c.x,SEL.c.y):null};return _pa(x,y,e)};
hover=function(){var s=SEL;if(s){if(s.far&&!V.pend||s.u&&(s.u.dead||s.u.gone||!s.u.seen)||s.m!=T.mode||T.over||s.p&&!can(s.p)||(s.c&&V.aim!=s.aim)){drop()}else{var p=s.u?cell2scr(s.u.fx,s.u.fy,.6):s.p?cell2scr(s.p.cx,s.p.cy,0):cell2scr(s.c.x,s.c.y,0);MS.x=p[0];MS.y=p[1];MS.in=1}}
 PASS=true;_hov();PASS=false;upd()};
function sel(o){o.m=T.mode;o.t=performance.now();o.aim=V.aim;SEL=o;hvK='';if(navigator.vibrate)try{navigator.vibrate(8)}catch(e){}SND.play('ui',.5)}
UI.pend=function(o){sel(Array.isArray(o)?{c:{x:o[0],y:o[1]},far:1}:M.units.indexOf(o)>=0?{u:o,far:1}:{p:o,far:1})};
function commit(){var s=SEL;if(!s||T.busy||UI.busy())return;hvK='';hover();if(!SEL)return;s.t=performance.now();
 if(V.aim){var a=V.aim,c=s.c;if(V.aoe&&!V.aoe.ok){UI.toast('Не достать','bad');SND.play('no');return}SEL=null;MS.in=0;if(a.ow){if(c.x!=H.x||c.y!=H.y)overwatch([c.x-H.x,c.y-H.y])}else if(a.step)impStep(c.x,c.y);else throwAt(c.x,c.y);return}
 V.cam.free=0;if(s.far){if(V.pend)V.pend.t=performance.now();PASS=true;_click();PASS=false;SEL=null;MS.in=0;return}if(s.u)return heroAttack(s.u,fireO());if(s.p){drop();return use(s.p)}PASS=true;_click();PASS=false;drop()}
var _click=click;
click=function(){tap(MS.x,MS.y)};
function tap(x,y){el('ban').className='';B.classList.remove('nav');if(!M||UI.busy())return;MS.x=x;MS.y=y;
 if(T.busy){if(T.mode!='c'&&H.mv)T.stop=1;return}
 if(T.mode=='c'&&!HT||T.over)return;if(!V.aim&&UI.gTap&&UI.gTap(x,y)){SEL=null;MS.in=0;return}
 var old=SEL,now=performance.now();SEL=null;MS.in=1;hvK='';_hov();var c=V.hover,u=V.hovU,p=V.hov;if(!c){MS.in=0;return}
 var ripe=old&&old.m==T.mode&&now-old.t>250;
 if(V.aim){if(old&&old.c&&old.aim==V.aim&&Math.abs(old.c.x-c.x)<2&&Math.abs(old.c.y-c.y)<2&&(ripe||(SEL=old,0))){SEL=old;return commit()}if(SEL)return;return sel({c:c})}
 if(u&&u.team&&!u.npc){if(old&&old.u===u){SEL=old;if(ripe)commit();return}return sel({u:u})}
 if(T.mode=='c'){
  if(p){if(old&&old.p===p){SEL=old;if(ripe)commit();return}return sel({p:p})}
  if(!V.path){drop();return}
  if(G.tap1){sel({c:c});return commit()}
  if(old&&old.c&&old.c.x==c.x&&old.c.y==c.y){SEL=old;if(ripe)commit();return}
  return sel({c:c})}
 _click();MS.in=0}
// палец повёл от героя: путь тянется за пальцем, отпустили — герой пошёл
function onHero(p){if(!M||!H||UI.busy()||V.aim||!heroCan())return false;var a=cell2scr(H.fx,H.fy,0),h=(prn(H)?55:H.crouch?95:135)*V.cam.z,dy=p.y>a[1]?p.y-a[1]:p.y<a[1]-h?a[1]-h-p.y:0;return Math.hypot(Math.max(0,Math.abs(p.x-a[0])-18*V.cam.z),dy)<34}
function leadEnd(x,y){MS.in=0;if(!M||UI.busy()||!heroCan())return;SEL=null;V.pend=null;MS.x=x;MS.y=y;MS.in=1;hvK='';_hov();var c=V.hover,u=V.hovU,p=V.hov;if(!c||c.x==H.x&&c.y==H.y&&!p&&!u){MS.in=0;V.path=null;return}
 if(u&&u.team&&!u.npc)return sel({u:u});if(T.mode=='c'){if(p)return sel({p:p});if(!V.path){drop();return}return sel({c:c})}
 if(!p&&!u&&!V.path&&!V.hovD){MS.in=0;UI.toast('Туда не пройти','bad');return}V.noask=1;try{_click()}finally{V.noask=0}MS.in=0}
// долгое касание: враг — куда бить, вещь — название, пустое место — подсветка
function hold(x,y){if(!M||UI.busy()||T.busy)return;if(V.aim){V.aim=null;V.aoe=null;drop();return}var old=SEL;SEL=null;var u=pickUnit(x,y),p=u?null:pickProp(x,y);if(navigator.vibrate)try{navigator.vibrate(15)}catch(e){}
 if(u&&u.team&&!u.npc){sel({u:u});if(heroCan())UI.open('parts',u);return}SEL=old;
 if(u&&u.n&&u!==H)return UI.toast(u.n);if(p&&lbl(p))return UI.toast(lbl(p));V.hl=1;HL=1}
var HL=0,pt=new Map(),st=null,hT=0,gl=el('gl'),opt={passive:false};
var SR=52,sk=document.createElement('div');sk.id='stk';sk.hidden=true;sk.innerHTML='<i></i>';B.appendChild(sk);
function stick(on,x,y,a,b){sk.hidden=!on;if(!on){FREE.stick(0,0);return}var dx=a-x,dy=b-y,l=Math.hypot(dx,dy),k=l>SR?SR/l:1;sk.style.transform='translate('+x+'px,'+y+'px)';sk.firstChild.style.transform='translate('+dx*k+'px,'+dy*k+'px)';FREE.stick(dx*k/SR,dy*k/SR)}
function xy(t){return{x:t.clientX,y:t.clientY}}
function begin2(){var a=[...pt.values()];st={k:'pinch',d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,z:V.cam.z,wx:((a[0].x+a[1].x)/2-innerWidth/2)/V.cam.z+V.cam.x,wy:((a[0].y+a[1].y)/2-innerHeight/2+(V.oy||0))/V.cam.z+V.cam.y}}
function setCam(x,y){V.cam.free=1;V.cam.x=V.cam.tx=x;V.cam.y=V.cam.ty=y}
gl.addEventListener('touchstart',function(e){e.preventDefault();SND.un();clearTimeout(hT);for(var t of e.changedTouches)pt.set(t.identifier,xy(t));
 if(pt.size==1){var p=[...pt.values()][0];st={k:'tap',lk:UI.locked(),x:p.x,y:p.y,cx:V.cam.x,cy:V.cam.y,hero:T.mode=='c'&&onHero(p)};hT=setTimeout(function(){hT=setTimeout(function(){if(st&&st.k=='tap'){st.k='held';hold(st.x,st.y)}},70)},380)}else if(pt.size==2&&!V.cam.lock){if(st&&st.k=='lead'){MS.in=0;V.path=null}stick(0);begin2()}},opt);
gl.addEventListener('touchmove',function(e){e.preventDefault();for(var t of e.changedTouches)if(pt.has(t.identifier))pt.set(t.identifier,xy(t));if(!st)return;var a=[...pt.values()],p=a[0];
 if(st.k=='pinch'&&a.length>1){var d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),z=Math.max(.4,Math.min(1.6,st.z*d/st.d)),mx=(a[0].x+a[1].x)/2,my=(a[0].y+a[1].y)/2;V.cam.z=z;setCam(st.wx-(mx-innerWidth/2)/z,st.wy-(my-innerHeight/2+(V.oy||0))/z);return}
 if((st.k=='tap'||st.k=='held')&&st.hero&&Math.hypot(p.x-st.x,p.y-st.y)>11){st.k='lead';clearTimeout(hT);drop();B.classList.remove('nav')}
 // вне боя палец работает стиком: тянете — герой бежит туда, отпустили — встал
 if((st.k=='tap'||st.k=='held')&&FREE.on()&&Math.hypot(p.x-st.x,p.y-st.y)>11){st.k='stick';clearTimeout(hT);if(HL){HL=0;V.hl=0}drop();B.classList.remove('nav')}
 if(st.k=='stick'){if(!FREE.on()){stick(0);st=null;return}var ax=p.x-st.x,ay=p.y-st.y,al=Math.hypot(ax,ay);if(al>SR*1.5){st.x+=ax*(1-SR*1.5/al);st.y+=ay*(1-SR*1.5/al)}stick(1,st.x,st.y,p.x,p.y);return}
 if(st.k=='lead'){st.x=p.x;st.y=p.y;if(!UI.busy()&&!T.busy){MS.x=p.x;MS.y=p.y;MS.in=1}return}
 if(st.k=='tap'&&Math.hypot(p.x-st.x,p.y-st.y)>11){st.k='pan';clearTimeout(hT);st.x=p.x;st.y=p.y;B.classList.remove('nav')}
 if(st.k=='pan'&&!V.cam.lock)setCam(st.cx-(p.x-st.x)/V.cam.z,st.cy-(p.y-st.y)/V.cam.z)},opt);
function up(e){if(e.cancelable)e.preventDefault();clearTimeout(hT);for(var t of e.changedTouches)pt.delete(t.identifier);if(HL&&!pt.size){HL=0;V.hl=0}var s=st;if(!s)return;
 if(pt.size){if(s.k=='pinch'){var p=[...pt.values()][0];st={k:'pan',x:p.x,y:p.y,cx:V.cam.x,cy:V.cam.y}}return}st=null;if(s.k=='stick'){stick(0);return}if(s.k=='lead'){if(e.type=='touchend')leadEnd(s.x,s.y);else MS.in=0;return}if(s.k=='tap'&&!s.lk&&e.type=='touchend'){tapFx(s.x,s.y);tap(s.x,s.y)}}
var bs0=null;hud.addEventListener('touchstart',function(e){bs0=e.target.id=='bact'?xy(e.changedTouches[0]):null},{passive:true});
hud.addEventListener('touchmove',function(e){if(!bs0||e.target.id!='bact')return;var a=xy(e.targetTouches[0]);if(!FREE.on()){if(bs0.on)stick(0);bs0=null;return}if(bs0.on||Math.hypot(a.x-bs0.x,a.y-bs0.y)>11){bs0.on=1;stick(1,bs0.x,bs0.y,a.x,a.y)}},opt);
['touchend','touchcancel'].forEach(function(n){hud.addEventListener(n,function(e){if(bs0&&bs0.on&&e.target.id=='bact'){stick(0);if(e.cancelable)e.preventDefault()}bs0=null},opt)});
gl.addEventListener('touchend',up,opt);gl.addEventListener('touchcancel',up,opt);
// описание вещи по долгому касанию: пояс, рюкзак, лавка
var eat=0,tT=0,tp=null;
document.addEventListener('touchstart',function(e){UI.tipOff();clearTimeout(tT);tp=null;if(e.touches.length>1)return;var c=e.target.closest&&e.target.closest('[data-id]');if(!c)return;tp=xy(e.touches[0]);tT=setTimeout(function(){tT=setTimeout(function(){eat=performance.now();UI.tipFor({target:c})},70)},380)},{passive:true});
document.addEventListener('touchmove',function(e){if(tp&&Math.hypot(e.touches[0].clientX-tp.x,e.touches[0].clientY-tp.y)>9){clearTimeout(tT);tp=null}},{passive:true});
document.addEventListener('touchend',function(){clearTimeout(tT);if(eat)eat=performance.now()},{passive:true});document.addEventListener('touchcancel',function(){clearTimeout(tT)},{passive:true});
document.addEventListener('click',function(e){var x=eat;eat=0;if(x&&performance.now()-x<400){e.stopPropagation();e.preventDefault();return}
 // умение берут насовсем: второе касание подтверждает
 var b=e.target.closest&&e.target.closest('.pkb.can');if(b&&!b.classList.contains('sure')){e.stopPropagation();document.querySelectorAll('.pkb.sure').forEach(function(n){n.classList.remove('sure')});b.classList.add('sure');UI.toast('Коснитесь ещё раз, чтобы выучить')}},true);
['gesturestart','gesturechange'].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault()},opt)});
document.addEventListener('dblclick',function(e){if(e.target.closest('#win')){e.stopPropagation();e.preventDefault()}},true);

// ---------- большие картины: [середина важного, какая доля ширины нужна], остальное можно срезать
var FR={'i/1':[.52,.86],'i/2':[.5,.64],'i/2_f':[.5,.64],'i/3':[.52,.6],'i/3_f':[.5,.6],'i/4':[.47,.84],'i/4_f':[.52,.8],'i/5':[.52,.76],'i/5_f':[.47,.76],
 'f/both':[.58,.68],'f/both_f':[.44,.7],'f/dead':[.48,.74],'f/dead_f':[.52,.78],'f/kill':[.55,.68],'f/kill_f':[.52,.62],'f/swap':[.55,.82],'f/swap_f':[.53,.7],
 'x/boss':[.52,.8],'x/defeat':[.6,.62],'x/echo':[.55,.62],'x/file47':[.5,1],'x/marta':[.52,.68],'x/parcels':[.55,.86],'x/photo':[.55,.9],'x/rita':[.52,.82],'x/vera':[.42,.82],'x/wake':[.47,.76],
 'b/final':[.42,.7],'b/ortos':[.5,.82],'b/random':[.45,.8],'b/yard':[.5,.76],'b/archive':[.5,.72],'b/memory':[.5,.72]};
UI.frame=function(e,s){var f=FR[s]||[.5,.8];e.style.setProperty('--c',f[0]);e.style.setProperty('--f',f[1])};
var rs0=UI.result;UI.result=function(){var r=rs0.apply(this,arguments),b=q('#res .rb'),m=b&&/img\/(.+?)\.webp/.exec(b.style.backgroundImage);if(m)UI.frame(b,m[1]);return r};

// ---------- экран
var shape='';function fit(){var W=innerWidth,Hh=innerHeight,p=Hh>W,n=p?'port':'land';B.classList.toggle('port',p);B.classList.toggle('land',!p);if(n!=shape){shape=n;V.cam.z=Math.max(.6,Math.min(1,Math.min(W,Hh)/(p?560:600)))}V.oy=p?Math.round(Hh*.07):6;scrollTo(0,0);hvK=''}
addEventListener('resize',fit);addEventListener('orientationchange',function(){setTimeout(function(){fit();dispatchEvent(new Event('resize'))},350)});fit();
// ход загрузки, когда на экране темно
var ld=document.createElement('div');ld.id='mload';ld.hidden=true;ld.innerHTML='<b>Загрузка</b><u><i></i></u>';B.appendChild(ld);UI.onLoad=function(k,got,all){var on=k<1&&el('card').hidden&&el('cine').hidden&&el('title').hidden&&el('boot').hidden;ld.querySelector('b').textContent='Загрузка'+(all?' '+NET.mb(got,all):'');ld.hidden=!on;ld.querySelector('i').style.width=Math.max(4,k*100)+'%'};
document.addEventListener('visibilitychange',function(){if(document.hidden){pt.clear();st=null;stick(0);clearTimeout(hT);if(G&&M&&M.base&&G.step!='t0'&&!window.TALKING)save();SND.pause&&SND.pause()}});
})();
