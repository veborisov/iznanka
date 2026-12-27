'use strict';
// Записки: одно окно на все находки. Нашёл — карточка «Прочитать»; в записке прямо сказано, что она даёт и где следующая
(function(){
var U=UI,W=U.W,A=U.A,K=U.k,esc=U.esc,WB=window.WEB,CN=window.CX&&CX.NOTES||[];
if(!WB||!K)return;
var ST=WB.ST,KS=WB.KS,PL=WB.PL,cur=null,first=0;
function low(s){return s?s[0].toLowerCase()+s.slice(1):''}
function pl(n){var a=n%10,b=n%100;return a==1&&b!=11?'новая':'новых'}
function gift(k){var f=ST[k].fx;return Object.keys(f).map(function(x){return low(GEAR.fxt(x,f[x]))}).join(', ')}
// ключи находок: s:история:номер, n:номер, c:код
function got(){var L=[];KS.forEach(function(k){for(var i=0;i<WB.have(k);i++)L.push('s:'+k+':'+i)});(G.flags.notes||[]).forEach(function(i){if(CN[i])L.push('n:'+i)});if(G.flags.ecode)L.push('c:ortos');return L}
// в старом сохранении все найденные записки считаются прочитанными
function rd(but){if(!G.flags.nread)G.flags.nread=got().filter(function(x){return x!=but});return G.flags.nread}
function news(){var r=rd();return got().filter(function(x){return r.indexOf(x)<0})}
function read(L){var r=rd();L.forEach(function(x){if(r.indexOf(x)<0)r.push(x)});badge()}
function total(){return KS.length*5+(G.flags.ch2?CN.length:Math.min(20,CN.length))}
function count(){return got().filter(function(x){return x[0]!='c'}).length}
function wh(x){var w=G.flags.nwhere&&G.flags.nwhere[x];return w?'День '+w[0]+', '+X(w[1]):''}
function parse(x){var p=x.split(':');return{t:p[0],k:p[1],i:+(p[0]=='n'?p[1]:p[2])}}
function text(x){var p=parse(x);return p.t=='s'?ST[p.k].n5[p.i][1]:p.t=='n'?CN[p.i]:'Листок у цветка в «Ортосе»: «Напоминание сотрудникам! Не вешайте код от сейфа на стену. Код от сейфа: 0451».'}
function safeOpen(){return !!(window.EGG&&EGG.has&&EGG.has('d5_code'))}
// что даёт записка
function use(x){var p=parse(x);
 if(p.t=='c')return '<b>Это код.</b> '+(safeOpen()?'Сейф вы уже открыли.':'Набирайте 0451 на сейфе с кнопками, он на этом же этаже.');
 if(p.t=='n')return '<b>Просто записка о жизни слоёв.</b> Она никуда не ведёт. За находку вы получили 5 опыта.';
 var h=WB.have(p.k),s=ST[p.k];
 return '<b>Это улика.</b> Записка '+(p.i+1)+' из 5, история «'+esc(s.n)+'». '+(h>=5?'История собрана, награда навсегда: '+esc(gift(p.k))+'.':'Следующая лежит '+PL[WB.next(p.k)]+'. Соберёте все пять и навсегда получите: '+esc(gift(p.k))+'.')}
var HOW='Записки попадаются в сундуках, шкафах и столах. Улики складываются в пять историй: каждая говорит, где лежит следующая, а полная история даёт награду навсегда. Когда вы выбираете выход, на нужном месте написано «Здесь есть записка».';
function badge(){if(!G)return;var n=news().length;document.querySelectorAll('#nav [data-k=KeyN],#bmenu').forEach(function(b){if(n)b.dataset.nn=n;else delete b.dataset.nn})}
// ---- находка
window.NOTEGOT=function(x){if(!G||!G.flags)return;var p=parse(x);rd(x);
 (G.flags.nwhere||(G.flags.nwhere={}))[x]=[G.day,M&&M.c0&&M.c0.n||''];if(p.t!='c')gainXp(5);badge();if(window.FAST)return;
 first=first||(G.tut.note?0:1);G.tut.note=1;
 var e=U.pbox&&U.pbox();if(!e)return;var d=document.createElement('div');d.className='pc nt';
 d.innerHTML='<i class="nti"></i><div><b>'+(p.t=='c'?'Найден код':'Найдена записка')+'</b><small>'+(p.t=='s'?'Улика '+(p.i+1)+' из 5: «'+esc(ST[p.k].n)+'»':p.t=='c'?'Пригодится на этом этаже':'О жизни слоёв')+'</small></div><button type="button">Прочитать</button>';
 d.querySelector('button').onclick=function(v){v.stopPropagation();if(U.win()||U.inDlg&&U.inDlg())return;SND.play('page');d.remove();cur=x;U.open('note')};
 e.appendChild(d);SND.play('page',.6);setTimeout(function(){d.classList.add('out');setTimeout(function(){d.remove()},700)},14000)};
// ---- одна записка
W.note=function(){var x=cur;if(!x)return W.web();read([x]);var n=news().length,p=parse(x);
 K.win('note',p.t=='c'?'Код':'Записка','<div class="nr"><p class="ntx">'+esc(X(text(x)))+'</p>'+(wh(x)?'<p class="nw">'+esc(wh(x))+'</p>':'')+'<p class="nu">'+use(x)+'</p>'+(first?'<p class="nh"><b>Как это устроено.</b> '+HOW+' Всё найденное лежит в разделе «Записки»'+(MOB?', он в меню.':', клавиша N.')+'</p>':'')+'</div><div class="btns">'+(n?K.b('nnext','Следующая новая ('+n+')',0,'am'):'')+K.b('web','Все записки: '+count()+' из '+total(),0,n?'':'am')+K.b('x','Закрыть')+'</div>','paper');first=0};
A.nnext=function(){cur=news()[0]||cur;U.open('note')};
A.web=function(){U.open('web')};
// ---- все записки
W.web=function(){var nw=news(),g=got(),nt=function(x){return nw.indexOf(x)>=0?'<mark>новая</mark>':''};
 var cs=G.flags.ecode?'<h3 class="nhd">Коды</h3><div class="nl"><p><b>'+nt('c:ortos')+'Сейф в «Ортосе»: 0451</b>'+esc(text('c:ortos'))+'<small>'+(safeOpen()?'Сейф открыт':'Сейф с кнопками ещё закрыт')+'</small></p></div>':'';
 var web='<div class="web">'+KS.map(function(k){var s=ST[k],h=WB.have(k),d=h>=5;
  return '<section style="--c:'+s.c+'"'+(d?' class="ok"':'')+'><h3>'+esc(s.n)+'<em>'+h+' из 5</em></h3><p class="wq">'+esc(d?s.end:s.q)+'</p><p class="wf'+(d?'':' no')+'">'+(d?'Награда получена навсегда: ':'Награда за все пять: ')+esc(gift(k))+'</p><ol>'+s.n5.map(function(n,i){var x='s:'+k+':'+i;return i<h?'<li><b>'+PL[n[0]]+nt(x)+'</b>'+esc(n[1])+'</li>':i==h?'<li class="nx">'+(h?'Следующая':'Первая')+' лежит '+PL[n[0]]+'</li>':'<li class="em"></li>'}).join('')+'</ol></section>'}).join('')+'</div>';
 function ch(a,b,t){var L=g.filter(function(x){var p=parse(x);return p.t=='n'&&p.i>=a&&p.i<b});return '<h4>'+t+'<em>'+L.length+' из '+(b-a)+'</em></h4>'+(L.length?'<div class="nl">'+L.slice().reverse().map(function(x){return '<p>'+nt(x)+esc(X(text(x)))+(wh(x)?'<small>'+esc(wh(x))+'</small>':'')+'</p>'}).join('')+'</div>':'<p class="note">Пока ни одной.</p>')}
 var n1=Math.min(20,CN.length),un=KS.reduce(function(s,k){return s+WB.have(k)},0);
 K.win('web','Записки: '+count()+' из '+total(),'<p class="note">'+HOW+'</p>'+cs+'<h3 class="nhd">Истории из улик<em>'+un+' из '+KS.length*5+'</em></h3>'+web+'<h3 class="nhd">О жизни слоёв</h3><p class="note">Никуда не ведут, за каждую даётся 5 опыта. Лежат где угодно.</p>'+ch(0,n1,'Правый берег')+(G.flags.ch2?ch(n1,CN.length,'Левый берег'):''),'paper wide');read(nw)};
// ---- вход: кнопка, клавиша N, журнал
var j0=W.log;W.log=function(){j0.apply(this,arguments);var b=document.querySelector('#wb .wbt [data-a=web]'),n=news().length;if(b)b.textContent='Записки: '+count()+' из '+total()+(n?', '+n+' '+pl(n):'')};
var k0=key;key=function(k){if(k=='KeyN'){if(U.win()=='web'||U.win()=='note'){U.close();return}if(U.win()||!M||U.busy())return;U.open('web');return}return k0.apply(this,arguments)};
var nav=el('nav'),mp=nav&&nav.querySelector('[data-k=KeyM]');if(mp)mp.insertAdjacentHTML('beforebegin','<button data-k="KeyN"><kbd>N</kbd>Записки</button>');
var hd=U.hud;U.hud=function(){hd.apply(U,arguments);badge()};
window.NOTES={got:got,news:news,count:count,total:total,open:function(x){cur=x;U.open('note')}};
})();
