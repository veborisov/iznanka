'use strict';
// Мастерская: материалы из слоёв, рецепты и чертежи, верстак (собрать, улучшить, разобрать)
(function(){
var U=UI,W=U.W,A=U.A,K=U.k,b=K.b,esc=K.esc,img=K.img,ic=K.ic,GE=GEAR;
function low(s){return s[0].toLowerCase()+s.slice(1)}
// ---------- материалы: лежат в мешочке и не занимают места
var MATS=['parts','mt_cloth','mt_wire','mt_graf','mt_amb'],
 SH={parts:'Детали',mt_cloth:'Лоскуты',mt_wire:'Медная жила',mt_graf:'Грифель',mt_amb:'Янтарь'},
 SRC={parts:'в тайниках, на полу и в лавке, ещё из разбора вещей',mt_cloth:'в квартирах, дворах и клинике, из разбора одежды, в лавке',mt_wire:'в метро, на заводе и в «Ортосе», из разбора стрелкового, в лавке',mt_graf:'осыпается с врагов, лежит в архиве, макете и на набережной, в лавке',mt_amb:'в сейфах, у вожаков, за заказы, из разбора редких вещей',l_ink:'остаётся от клякс, бывает в тайниках',medkit:'в тайниках и в лавке, или соберите сами'};
function def(id,o){o.id=id;IT[id]=o}
def('mt_cloth',{n:'Лоскуты',k:'m',st:1,mt:1,price:5,d:'Ткань из слоёв. Искать '+SRC.mt_cloth+'.'});
def('mt_wire',{n:'Медная жила',k:'m',st:1,mt:1,price:8,d:'Провод, который ещё помнит ток. Искать '+SRC.mt_wire+'.'});
def('mt_graf',{n:'Грифель',k:'m',st:1,mt:1,price:7,d:'То, чем нарисованы здешние обитатели: '+SRC.mt_graf+'.'});
def('mt_amb',{n:'Янтарная капля',k:'m',st:1,mt:1,d:'Застывший свет. Для редких вещей. Искать '+SRC.mt_amb+'.'});
def('mt_plan',{n:'Чертёж',k:'m',st:1,mt:2,d:'Калька с чужой идеей. На верстаке появится новый рецепт.'});
// ---------- что можно собрать только самому
var NEW={
 k_shvab:{n:'Швабра с характером',k:'w',sp:'blade',melee:1,dmg:[12,18],ap:4,acc:82,noise:3,crit:12,bleed:3,price:120,d:'К черенку прикручено полотно пилы. Рана кровит три хода, а шума почти нет.'},
 k_lom:{n:'Лом «Перо великана»',k:'w',sp:'pipe',melee:1,dmg:[15,22],ap:4,acc:78,noise:6,crit:10,kb:1,pierce:1,price:190,d:'Заточен как перо. Проходит сквозь броню и отбрасывает.'},
 k_zont:{n:'Зонт «Гроза»',k:'w',sp:'baton',melee:1,dmg:[12,17],ap:4,acc:82,noise:6,crit:8,stun:3,el:1,price:210,d:'Разряд отнимает у цели 3 ОД. По луже бьёт всех, кто в ней стоит.'},
 k_samo:{n:'Самопал «Будильник»',k:'w',sp:'shotgun',dmg:[23,33],ap:5,acc:82,mod:[12,-14,-45],mag:2,ammo:'ammo_s',noise:17,crit:8,kb:1,supp:1,fall:1,snd:'shotgun',price:200,d:'Два ствола и пружина от будильника. Вблизи бьёт сильнее «Засова», но патронов всего два.'},
 k_fotik:{n:'Вспышка «Смена-47»',k:'w',sp:'taser',dmg:[13,19],ap:4,acc:82,mod:[6,0,-30],mag:4,ammo:'battery',noise:6,crit:8,stun:3,el:1,snd:'taser',price:260,d:'Фотоаппарат, который снимает с противника 3 ОД. Достаёт дальше «Искровика».'},
 k_ruchka:{n:'Тихая винтовка «Рейсфедер»',k:'w',sp:'rifle',dmg:[19,27],ap:6,acc:80,mod:[-14,4,8],mag:4,ammo:'ammo_r',noise:7,crit:16,pierce:1,snd:'rifle',price:420,d:'Чертит прямую линию вполголоса. Броню не замечает.'},
 d_zub:{n:'Зубья',k:'d',on:'melee',m:{bleed:3},price:70,d:'Обвес для ближнего боя. Цель кровит три хода.'},
 d_igla:{n:'Игольчатый боёк',k:'d',on:'gun',m:{pierce:1},price:90,d:'Обвес для стрелкового. Пули не замечают броню.'},
 d_prov:{n:'Провод под током',k:'d',on:'melee',m:{stun:2,el:1},price:90,d:'Обвес для ближнего боя. Удар отнимает у цели 2 ОД, а по луже достаёт всех, кто в ней.'},
 k_mel:{n:'Меловая шашка',k:'c',use:'throw',gr:'mel',ap:3,price:30,d:'Радиус 2, почти без звука. Слепит на два хода и отнимает 3 ОД. Соседних врагов не будит.'},
 k_chern:{n:'Чернильница',k:'c',use:'throw',gr:'ink',ap:3,price:40,d:'Радиус 2. Разливает лужу: 6–10 урона, ноги вязнут. Разряд по луже достанет всех.'},
 k_apt:{n:'Большая аптечка',k:'c',use:'heal',v:48,ap:3,price:70,d:'Лечит 48 здоровья и останавливает кровь.'}};
for(var id in NEW)def(id,NEW[id]);
// ---------- рецепты. o: '' известен сразу, 'p' чертёж, ['fr',кто] дружба, ['dn',слой] выполненный заказ
var R=[];function r(id,t,c,o,q){R.push({id:id,t:t,c:c,o:o||'',q:q||1})}
r('medkit','c',{mt_cloth:3,parts:2});r('patch','c',{mt_cloth:2,parts:2});r('flash','c',{mt_graf:2,parts:3});r('frag','c',{mt_graf:2,parts:6});r('coil','c',{mt_wire:4,parts:3});r('fixage','c',{mt_graf:4,parts:4});
r('ammo_p','c',{parts:2,mt_graf:1},'',10);r('ammo_s','c',{parts:2,mt_graf:1},'',4);r('ammo_r','c',{parts:2,mt_wire:1},'',4);r('battery','c',{parts:1,mt_wire:2},'',3);
r('k_mel','c',{mt_graf:3,mt_cloth:1},['fr','lukich'],2);r('k_chern','c',{l_ink:1,mt_cloth:1},'p',3);r('k_apt','c',{medkit:1,mt_cloth:4},['fr','vera']);
r('k_shvab','w',{parts:8,mt_cloth:4,mt_graf:4},'p');r('k_samo','w',{parts:14,mt_wire:4,mt_cloth:3},'p');r('k_zont','w',{parts:10,mt_wire:10,mt_amb:1},['dn','c2']);r('k_lom','w',{parts:14,mt_graf:8,mt_amb:1},['fr','rita']);r('k_fotik','w',{parts:12,mt_wire:10,mt_amb:2},['dn','c3']);r('k_ruchka','w',{parts:16,mt_graf:10,mt_amb:3},'p');
r('d_obmot','d',{mt_cloth:4,parts:3});r('d_shnur','d',{mt_wire:5,parts:3});r('d_gruz','d',{parts:8,mt_cloth:2});r('d_zub','d',{parts:6,mt_graf:4},'p');r('d_prov','d',{parts:5,mt_wire:8},'p');r('d_glush','d',{parts:7,mt_cloth:5},['fr','tikhon']);r('d_igla','d',{parts:6,mt_wire:3,mt_amb:1},['fr','asya']);r('d_optik','d',{parts:7,mt_wire:3,mt_amb:1},['dn','c4']);
var S2={kur:'mt_wire',dv:'mt_graf',ar:'mt_graf',pr:'mt_wire',ti:'mt_graf',ry:'mt_graf'},PC={h:[4,2,3],a:[4,2,3],l:[6,3,4],f:[5,3,5],b:[7,4,6]};
GE.GIDS.forEach(function(id){var p=id.split('_'),c={},n=PC[p[2]];c.mt_cloth=n[0];c[S2[p[1]]]=n[1];c.parts=n[2];r(id,'g',c,['set',p[1]])});
var RI={};R.forEach(function(x){RI[x.id]=x});
var SW={kur:'в метро',dv:'во дворах',ar:'в архиве или макете',pr:'на заводе или в «Ортосе»',ti:'в квартирах или клинике',ry:'на набережной'},
 FRN={lukich:'Лукич покажет',vera:'Вера выпишет',rita:'Рита научит',tikhon:'Тихон продиктует',asya:'Ася расскажет'},DNN={c2:'заказ Аси в архиве',c3:'заказ на заводе',c4:'заказ в клинике'};
// ---------- счёт: мешочек, рюкзак и шкаф вместе
function mat(){if(!G.mat){G.mat={};if(G.runs>1)G.mat={mt_cloth:8,mt_wire:6,mt_graf:6,mt_amb:1}}return G.mat}
function have(id){if(IT[id].mt)return mat()[id]||0;return G.inv.concat(G.stash).reduce(function(s,i){return s+(i.id==id?i.q:0)},0)}
function take(id,n){if(IT[id].mt){mat()[id]=Math.max(0,have(id)-n);return}[G.inv,G.stash].forEach(function(L){for(var k=L.length-1;k>=0&&n>0;k--)if(L[k].id==id){var d=Math.min(n,L[k].q);L[k].q-=d;n-=d;if(!L[k].q)L.splice(k,1)}})}
function can(c){for(var k in c)if(have(k)<c[k])return false;return true}
function lack(c){var n=0;for(var k in c)n+=Math.max(0,c[k]-have(k))/c[k];return n}
function pay(c){if(!can(c))return false;for(var k in c)take(k,c[k]);return true}
var c0=count;count=function(id){return IT[id]&&IT[id].mt?have(id):c0(id)};
var t0=takeItem;takeItem=function(id,q){if(IT[id]&&IT[id].mt){if(have(id)<(q||1))return false;take(id,q||1);return true}return t0(id,q)};
var a0=addItem;addItem=function(id,q,o){var i=typeof id=='string'?{id:id,q:q||1}:id,t=IT[i.id];if(!t||!t.mt)return a0(id,q,o);if(t.mt==2){plan();return true}mat()[i.id]=have(i.id)+i.q;if(M&&!M.base&&T.mode!='c')U.tut('mat');return true};
U.TUT.mat=['Материалы','Лоскуты, жила, грифель и янтарь лежат в отдельном мешочке и не занимают места. Дома на верстаке из них собирают оружие, одежду и припасы.'];
function give(i){if(!addItem(i))G.stash.push(i)}
// ---------- открытые рецепты
function rc(){return G.rc||(G.rc={})}
function setOpen(s){return !!(G.pat&&G.pat[s])||GE.worn().concat(G.inv,G.stash).some(function(i){return IT[i.id].set==s})}
function open(x){var o=x.o;if(!o||rc()[x.id])return true;if(o=='p')return false;return o[0]=='fr'?(G.fr&&G.fr[o[1]]||0)>=2:o[0]=='dn'?!!G.done[o[1]]:setOpen(o[1])}
function how(x){var o=x.o;return o=='p'?'Нужен чертёж. Они лежат в слоях, на полу и в сейфах.':o[0]=='fr'?FRN[o[1]]+', когда дружба дорастёт до целого сердечка. Дарите находки.':o[0]=='dn'?'Откроется, когда выполните '+DNN[o[1]]+'.':'Выкройка найдётся '+SW[o[1]]+'.'}
function plans(){return R.filter(function(x){return x.o=='p'&&!rc()[x.id]})}
function plan(){var P=plans();G.pm=0;if(!P.length){mat().mt_amb=have('mt_amb')+1;L('Чертёж знакомый. Зато к нему прилипла янтарная капля.','good');return}var x=P[Math.random()*P.length|0];rc()[x.id]=1;seen()[x.id]=0;U.toast('Чертёж: '+IT[x.id].n,'lvl');L('Новый рецепт на верстаке: '+IT[x.id].n+'.','good');SND.play('find')}
function seen(){if(!G.rk){G.rk={};R.forEach(function(x){if(open(x))G.rk[x.id]=1})}return G.rk}
function fresh(){var s=seen();return R.filter(function(x){return !s[x.id]&&open(x)})}
// ---------- где что лежит
var TM={yard:'mt_cloth',flat:'mt_cloth',xthin:'mt_cloth',final:'mt_cloth',hospital:'mt_cloth',metro:'mt_wire',xmetro:'mt_wire',factory:'mt_wire',xlate:'mt_wire',xcold:'mt_wire',ortos:'mt_wire',archive:'mt_graf',xcopy:'mt_graf',model:'mt_graf',pier:'mt_graf'},TS={yard:'dv',flat:'ti',xthin:'ti',final:'ti',hospital:'ti',archive:'ar',xcopy:'ar',model:'ar',factory:'pr',xlate:'pr',xcold:'pr',ortos:'pr',metro:'kur',xmetro:'kur',pier:'ry'};
function mf(){var m=TM[M.c0&&M.c0.theme];return m&&chance(62)?m:pick(Math.random,['mt_cloth','mt_wire','mt_graf'])}
function tut(){return !M||!M.c0||M.c0.id=='t0'}
var l0=lootFor;lootFor=function(p){var r=l0.apply(this,arguments);if(tut())return r;if(chance(80))r.push(newItem(mf(),ri(2,3)));if(chance(p.safe?55:p.loot>1?12:4))r.push(newItem('mt_amb'));if(p.safe&&plans().length&&chance(35))r.push(newItem('mt_plan'));return r};
var s0=searchFor;searchFor=function(){var r=s0.apply(this,arguments);if(!tut()&&chance(38))r.push(newItem(mf(),ri(1,2)));return r};
var d0=dropLoot;dropLoot=function(u){var r=d0.apply(this,arguments);if(tut())return r;var L=[];if(u.e.human){if(chance(60))L.push([chance(50)?'mt_cloth':'mt_wire',ri(1,3)])}else if(chance(45))L.push(['mt_graf',1]);if(u.e.mini)L.push(['mt_amb',1]);else if(u.aff&&chance(25))L.push(['mt_amb',1]);
 L.forEach(function(x,k){addItem(x[0],x[1]);setTimeout(function(){if(M)flt(u,'+ '+low(IT[x[0]].n)+(x[1]>1?' ×'+x[1]:''),'#e8d3a0')},500+k*350)});return r};
// зовёт gear.js, когда раскладывает находки по полу
function place(put){var s=TS[M.c0.theme],n;if(s){(G.pat||(G.pat={}))[s]=1}for(n=ri(3,4);n--;)put('s',mf(),ri(1,2));if(chance(12))put('s','mt_amb');G.pm=(G.pm||0)+1;if(plans().length&&(chance(50)||G.pm>1))put('s','mt_plan')}
// ---------- дом: награда за заказы, новые рецепты, сколько можно собрать
var tb=toBase;toBase=async function(q){var v=await tb.apply(this,arguments);try{home(q)}catch(e){console.error(e)}return v};
function home(q){mat();seen();var n=Object.keys(G.done).length;if(n&&!rc().k_shvab){rc().k_shvab=1;L('Ася оставила на верстаке чертёж швабры с характером.','good')}if(G.cdn==null)G.cdn=n;if(n>G.cdn){mat().mt_amb=have('mt_amb')+n-G.cdn;U.toast('За заказ: янтарная капля'+(n-G.cdn>1?' ×'+(n-G.cdn):''),'good');G.cdn=n;save()}
 var F=fresh(),D=doable();if(F.length)U.toast('Новые рецепты на верстаке: '+(F.length>2?F.length:F.map(function(x){return IT[x.id].n}).join(', ')),'good');else if(!q&&D.length&&G.runs>0)U.toast('На верстаке можно собрать: '+D.length)}
function owned(id){return GE.worn().concat(G.inv,G.stash,G.eq.w).some(function(i){return i&&i.id==id})}
function doable(){return R.filter(function(x){return open(x)&&can(x.c)&&!(x.t=='g'&&owned(x.id))})}
// ---------- новые броски
var TH=null,th0=throwAt;throwAt=async function(){TH=V.aim&&V.aim.id;try{return await th0.apply(this,arguments)}finally{TH=null}};
var ex=explode;explode=async function(x,y,r){var g=TH&&IT[TH].gr;TH=null;if(g!='mel'&&g!='ink')return ex.apply(this,arguments);
 var HIT=M.units.filter(function(u){return !u.dead&&!u.npc&&u!==H&&!u.ally&&Math.hypot(u.x-x,u.y-y)<=r+.3&&line(x,y,u.x,u.y)});
 if(g=='mel'){for(var k=0;k<5;k++)fxPaper(x+rnd(-r,r)*.7,y+rnd(-r,r)*.7,14);SND.play('erase');V.fx.push({k:'ring',x:x,y:y,z:.4,s:performance.now(),d:900,r:r*60,c:[.9,.9,.85]});noise(x,y,2,'хлопок');HIT.forEach(function(u){stun(u,3);u.blind=2})}
 else{for(var i=-r;i<=r;i++)for(var j=-r;j<=r;j++){var X=x+i,Y=y+j;if(Math.hypot(i,j)<=r+.3&&M.in(X,Y)&&M.f[Y*M.w+X]&&!M.wl[Y*M.w+X]&&line(x,y,X,Y))M.pud[Y*M.w+X]=1}SND.play('hit_ink');shake(.2);noise(x,y,6,'плеск');HIT.forEach(function(u){u.legs=Math.max(u.legs||0,2);hurt(u,ri(6,10),H)})}
 relight(1);await wait(350)};
// ---------- верстак
var BT='mk',SF='can',MW='',SU=null,TB={can:'Можно сейчас',c:'Припасы',w:'Оружие',d:'Обвесы',g:'Одежда'};
function cs(c){return Object.keys(c).map(function(k){var h=have(k),ok=h>=c[k];return '<i class="'+(ok?'':'no')+'" data-id="'+k+'">'+img(ic(k))+'<u>'+esc(SH[k]||IT[k].n)+'</u> '+h+'/'+c[k]+'</i>'}).join('')}
function miss(c){return Object.keys(c).filter(function(k){return have(k)<c[k]}).map(function(k){return '<b>'+esc(SH[k]||IT[k].n)+'</b> '+esc(SRC[k]||'')}).join('; ')}
function strip(){return '<div class="mts">'+MATS.map(function(k){return '<button data-a="mw:'+k+'" data-id="'+k+'" class="'+(MW==k?'on':'')+'" aria-label="'+SH[k]+'">'+img(ic(k))+'<b>'+have(k)+'</b><small>'+SH[k]+'</small></button>'}).join('')+'</div>'+(MW?'<p class="note mwh"><b>'+SH[MW]+'</b>: искать '+esc(SRC[MW])+'.</p>':'')}
A.mw=function(k){MW=MW==k?'':k};A.bt=function(k){BT=k;SU=null;MW='';el('wb').scrollTop=0};A.sf=function(k){SF=k;el('wb').scrollTop=0};
function what(x){var t=IT[x.id];if(t.k=='g')return GE.SL[t.sl]+': '+Object.keys(t.fx).map(function(k){return low(GE.fxt(k,t.fx[k]))}).join(', ')+', и ещё одно свойство';if(t.k=='w')return 'Урон '+t.dmg.join('–')+', '+t.ap+' ОД. '+t.d;return t.d}
function row(x){var t=IT[x.id],op=open(x),ok=op&&can(x.c),nw=op&&!seen()[x.id],own=x.t=='g'&&owned(x.id),h=x.t=='c'?have(x.id):0;if(nw)G.rk[x.id]=1;
 return '<div class="cr'+(ok?' ok':'')+(op?'':' lk')+'"><div class="it" data-id="'+x.id+'">'+img(ic(x.id))+(x.q>1?'<em>'+x.q+'</em>':'')+'</div><div class="ci"><b>'+esc(t.n)+(nw?'<em class="hv">новый</em>':own?'<em class="hv">уже есть</em>':h?'<em class="hv">у вас '+h+'</em>':'')+'</b><small>'+esc(what(x))+'</small>'+(op?'<div class="cs">'+cs(x.c)+'</div>'+(ok?'':'<small class="ms">Где взять: '+miss(x.c)+'.</small>'):'<small class="ms">'+esc(how(x))+'</small>')+'</div>'+(op?b('crf:'+x.id,'Собрать',!ok,'am'):'')+'</div>'}
function ord(L){return L.map(function(x){return [x,open(x)?can(x.c)?0:1+lack(x.c):99]}).sort(function(a,b){return a[1]-b[1]}).map(function(a){return a[0]})}
function make(){var D=doable(),h='<div class="sf">'+Object.keys(TB).map(function(k){var n=k=='can'?D.length:D.filter(function(x){return x.t==k}).length;return '<button data-a="sf:'+k+'" class="'+(SF==k?'on':'')+'">'+TB[k]+(n?' <em>'+n+'</em>':'')+'</button>'}).join('')+'</div>';
 if(SF=='can'){var N=ord(R.filter(function(x){return open(x)&&!can(x.c)&&!(x.t=='g'&&owned(x.id))})).slice(0,4);return h+'<div class="list">'+(D.length?D.sort(function(a,b){return 'wdgc'.indexOf(a.t)-'wdgc'.indexOf(b.t)}).map(row).join(''):'<p class="note">Пока материалов не хватает ни на что. Загляните в слои или разберите лишнее.</p>')+'</div>'+(N.length?'<label class="gl">'+(N.some(function(x){return Object.keys(x.c).some(have)})?'Почти хватает':'Что понадобится')+'</label><div class="list">'+N.map(row).join('')+'</div>':'')}
 if(SF=='g')return h+Object.keys(GE.SETS).sort(function(a,b){return setOpen(b)-setOpen(a)}).map(function(s){var L=R.filter(function(x){return x.t=='g'&&x.o[1]==s}),q=GE.SETS[s],n=L.filter(function(x){return owned(x.id)}).length,fx=function(k){return Object.keys(q.b[k]).map(function(f){return low(GE.fxt(f,q.b[k][f]))}).join(', ')};return '<label class="gl"><b style="color:'+q.c+'">«'+q.n+'»</b> собрано '+n+' из 5</label>'+(setOpen(s)?'<p class="note gx">2 вещи: '+esc(fx(2))+'. 4 вещи: '+esc(fx(4))+'.</p><div class="list">'+ord(L.filter(function(x){return !owned(x.id)})).map(row).join('')+'</div>':'<p class="note gx">'+how(L[0])+'</p>')}).join('');
 return h+'<div class="list">'+ord(R.filter(function(x){return x.t==SF})).map(row).join('')+'</div>'}
A.crf=function(id){var x=RI[id];if(!x||!open(x)||!pay(x.c))return;var t=IT[id],i;if(t.k=='w'||t.k=='g'){i=GE.mk(id,chance(15)?3:2);i.fixd=1;i.nw=0}else i=newItem(id,x.q);give(i);G.crn=(G.crn||0)+1;SND.play(t.k=='g'?'zip':'ratchet',.9);
 U.toast((i.rr==3?'Удачная сборка! ':'Готово: ')+t.n+(x.q>1?' ×'+x.q:'')+(i.af?'. '+i.af.map(function(a){return GE.fxt(a[0],a[1])}).join(', '):''),i.rr==3?'lvl':'good')};
// ---------- улучшить
function sec(i){var t=IT[i.id];return t.k=='g'?'mt_cloth':t.melee?'mt_graf':'mt_wire'}
function C(p,m,q,a){var c={};c.parts=p;c[m]=q;if(a)c.mt_amb=a;return c}
function ops(i){var t=IT[i.id],m=sec(i),r=i.rr||1,u=i.up||0,O=[],hf=G.perks.t1?.5:1;
 if(t.k=='w'&&u<3){var w=GE.wd(i),z=function(d){return Math.round(d/(1+.09*u)*(1+.09*(u+1)))};O.push(['up','Усилить до +'+(u+1),'урон '+w.dmg.map(Math.round).join('–')+' → '+w.dmg.map(z).join('–'),C(Math.ceil([6,10,16][u]*hf),m,[2,4,7][u],u==2?1:0)])}
 if(r<3&&!t.keep)O.push(['rr',r==1?'Сделать хорошей':'Сделать редкой','ещё одно свойство',r==1?C(4,m,4):C(8,m,7,2)]);
 if(r>1)O.push(['re','Перешить свойства','новые вместо прежних',C(3,m,r==3?6:4)]);return O}
function UL(){return G.eq.w.filter(Boolean).concat(GE.worn().filter(function(i){return IT[i.id].k=='g'}),G.inv,G.stash).filter(function(i){var t=IT[i.id];return t.k=='w'||t.k=='g'&&!t.keep})}
function canUp(){return UL().filter(function(i){return ops(i).some(function(o){return o[0]!='re'&&can(o[3])})}).length}
function better(){var L=U._bn=UL(),on=GE.worn().concat(G.eq.w);return '<p class="note">Свойства и усиления остаются с вещью навсегда. Редкие вещи и третье усиление просят янтарь.</p><div class="list">'+L.map(function(i,k){var t=IT[i.id],p=GE.shown(i).map(function(a){return GE.fxt(a[0],a[1])}),O=ops(i);return '<div class="cr up"><div class="it'+(i.rr>1?' r'+i.rr:'')+'" data-id="'+i.id+'">'+img(ic(i.id))+(i.up?'<s>+'+i.up+'</s>':'')+'</div><div class="ci"><b style="color:'+(i.rr>1?GE.RC[i.rr]:'inherit')+'">'+esc(t.n)+(on.indexOf(i)>=0?'<em class="hv">на вас</em>':'')+'</b><small>'+GE.RN[i.rr||1]+(p.length?' · '+esc(p.map(low).join(', ')):i.rr>1&&!i.fixd?' · свойство не проявлено':'')+'</small></div><div class="ops">'+(O.length?O.map(function(o){return '<button data-a="upx:'+k+':'+o[0]+'"'+(can(o[3])?'':' disabled')+'><b>'+(SU&&SU[0]===i&&SU[1]==o[0]?'Точно перешить?':o[1])+'</b><small>'+o[2]+'</small><span class="cs">'+cs(o[3])+'</span></button>'}).join(''):'<small>Лучше уже некуда.</small>')+'</div></div>'}).join('')+'</div>'}
A.upx=function(k,o){var i=U._bn[k],x=i&&ops(i).filter(function(q){return q[0]==o})[0];if(!x||!can(x[3]))return;var P=IT[i.id].k=='w'?GE.PW:GE.PG,F=IT[i.id].fx||{};
 if(o=='re'&&!(SU&&SU[0]===i&&SU[1]=='re')){SU=[i,'re'];return}SU=null;pay(x[3]);
 if(o=='up')i.up=(i.up||0)+1;else{var af=o=='re'?[]:(i.af||[]).slice(),sk={},n;for(n in F)sk[n]=1;af.forEach(function(a){sk[a[0]]=1});if(o=='rr'){if((i.rr||1)==1)i.fixd=1;i.rr=(i.rr||1)+1}else i.fixd=1;i.af=af.concat(GE.props(P,Math.max(0,i.rr-1-af.length),sk));i.nw=0}
 GE.dirty();SND.play(IT[i.id].k=='w'?'ratchet':'cloth');U.toast(IT[i.id].n+': '+(o=='up'?'усилено до +'+i.up:i.fixd?i.af.map(function(a){return low(GE.fxt(a[0],a[1]))}).join(', '):GE.RN[i.rr]+', проявите свойства'),'good')};
// ---------- разобрать
function yields(i){var t=IT[i.id],r=i.rr||1,o={};if(t.k=='g'&&t.sl=='x'){o.parts=1+r;o.mt_wire=1;o.mt_graf=1}else if(t.k=='g'||t.k=='a'){o.parts=t.k=='a'?5:r;o.mt_cloth=t.k=='a'?5:1+r}else if(t.k=='d'){o.parts=3;o.mt_wire=1}else{o.parts=2+r+(i.up||0)*3;o[sec(i)]=1+r+(i.up||0)}if(r==3)o.mt_amb=1;return o}
function brk(i){return ['g','w','d','a'].indexOf(IT[i.id].k)>=0&&i.id!='knife'&&!IT[i.id].keep}
function BL(){return G.inv.concat(G.stash).filter(brk)}
function dear(i){return i.rr>1||i.up||i.m||IT[i.id].k!='g'}
function gain(o){return Object.keys(o).map(function(k){return '<i data-id="'+k+'">'+img(ic(k))+'<u>'+SH[k]+'</u> +'+o[k]+'</i>'}).join('')}
function scrap(i){var o=yields(i);K.rmI(i);if(i.m)give(newItem(i.m));for(var k in o)give(newItem(k,o[k]));return o}
function apart(){var L=U._bk=BL().sort(function(a,b){return (a.rr||1)-(b.rr||1)}),S=L.filter(function(i){return !dear(i)}),t={};S.forEach(function(i){var o=yields(i);for(var k in o)t[k]=(t[k]||0)+o[k]});
 return '<p class="note">Здесь всё, что лежит в рюкзаке и шкафу. Надетое не показано.</p>'+(S.length>1?'<div class="cr all"><div class="ci"><b>Вся обычная одежда, '+S.length+' шт.</b><div class="cs">'+gain(t)+'</div></div>'+b('bka',SU=='all'?'Точно всё?':'Разобрать всё',0,'am')+'</div>':'')+'<div class="list">'+(L.map(function(i,k){return '<div class="cr"><div class="it'+(i.rr>1?' r'+i.rr:'')+'" data-id="'+i.id+'">'+img(ic(i.id))+'</div><div class="ci"><b style="color:'+(i.rr>1?GE.RC[i.rr]:'inherit')+'">'+esc(IT[i.id].n)+(i.up?' +'+i.up:'')+'</b><div class="cs">'+gain(yields(i))+'</div></div>'+b('bk:'+k,SU===i?'Точно?':'Разобрать')+'</div>'}).join('')||'<p class="note">Разбирать нечего.</p>')+'</div>'}
A.bk=function(k){var i=U._bk[k];if(!i||G.inv.concat(G.stash).indexOf(i)<0)return;if(dear(i)&&SU!==i){SU=i;return}SU=null;var o=scrap(i);SND.play('nail',.5);U.toast('Разобрано: '+Object.keys(o).map(function(k){return low(SH[k])+' +'+o[k]}).join(', '),'good')};
A.bka=function(){if(SU!='all'){SU='all';return}SU=null;var n=0;BL().forEach(function(i){if(!dear(i)){scrap(i);n++}});SND.play('nail',.5);U.toast('Разобрано вещей: '+n,'good')};
A.scrap=function(){var i=K.sel();if(!i)return;if(K.sure()!='s'){U.sureSet('s');return}scrap(i);K.setSel(null);SND.play('nail',.5)};
W.bench=function(){var T3=[['mk','Собрать',doable().length],['up','Улучшить',canUp()],['br','Разобрать',0]];K.win('bench','Верстак Аси',strip()+'<div class="tabs bt">'+T3.map(function(t){return '<button data-a="bt:'+t[0]+'" class="'+(BT==t[0]?'on':'')+'">'+t[1]+(t[2]?' <em>'+t[2]+'</em>':'')+'</button>'}).join('')+'</div>'+(BT=='mk'?make():BT=='up'?better():apart()),'wide craft')};
var o0=U.open;U.open=function(id){if(id=='bench'){BT='mk';SF='can';MW='';SU=null}return o0.apply(this,arguments)};
// мешочек виден и в рюкзаке
var i0=W.inv;W.inv=function(){i0.apply(this,arguments);var g=document.querySelector('#wb .bag .gw');if(g)g.insertAdjacentHTML('afterend',strip())};
SHOP.splice(SHOP.indexOf('parts')+1,0,'mt_cloth','mt_wire','mt_graf');
window.CRAFT={R:R,RI:RI,MATS:MATS,have:have,can:can,open:open,place:place,doable:doable,ops:ops,yields:yields,brk:brk,cost:function(id){return RI[id].c},scrapTxt:function(i){var o=yields(i);return Object.keys(o).map(function(k){return low(SH[k])+' '+o[k]}).join(', ')}};
})();
