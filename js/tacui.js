'use strict';
// Отряд в окнах и на экране: портреты сверху, вкладки бойцов в рюкзаке и умениях, передача вещей
(function(){
var U=UI,W=U.W,A=U.A,K=U.k,VW={inv:1,perks:1,stash:1,prep:1};
SQ.pic=function(k){return 'img/p/'+(k=='hero'?(G.sex=='f'?'kira':'gleb'):k)+'.webp'};
SQ.name=function(k){return k=='hero'?(G.sex=='f'?'Кира':'Глеб'):EN[k].n.split(' ')[0]};
// окно рисуется от лица выбранного бойца, даже если перерисовка пришла из чужого действия
['hud','order'].forEach(function(n){var f=U[n];U[n]=function(){if(SQ.d&&SQ.top){var h=H,v=SQ.view;H=SQ.top;SQ.view=null;try{return f.apply(U,arguments)}finally{H=h;SQ.view=v}}return f.apply(U,arguments)}});
var hd=U.hud;U.hud=function(){hd.apply(U,arguments);if(M&&!M.base&&squad().length>1){U.order();if(!G.tut.ally&&HT)U.tut('ally')}};
function who(){return SQ.view?Object.keys(G.sq||{}).filter(function(k){return G.sq[k]===SQ.view})[0]:!M||M.base?'hero':H.sq||'hero'}
function team(){return !M||M.base?['hero'].concat(SQ.list({})):squad().map(function(u){return u.sq||'hero'})}
SQ.who=who;SQ.team=team;
SQ.tabs=function(){var L=team();if(L.length<2)return '';var w=who();return '<div class="sqt">'+L.map(function(k){var s=k=='hero'?G:SQ.sheet(k),u=M&&!M.base&&squad().filter(function(v){return (v.sq||'hero')==k})[0],hp=u?u.hp/u.max:k=='hero'?G.hp/withS(G,hpMax):s.hp/SQ.hpMax(k);return '<button data-a="who:'+k+'" class="'+(k==w?'on':'')+'"><img src="'+SQ.pic(k)+'" alt=""><b>'+SQ.name(k)+'</b><small>ур. '+s.lvl+(s.pts?' <i>+'+s.pts+'</i>':'')+'</small><u style="width:'+Math.max(0,hp*100)+'%"></u></button>'}).join('')+'</div>'};
function withS(s,f){var v=SQ.view;SQ.view=s;try{return f()}finally{SQ.view=v}}SQ.withS=withS;
['inv','perks','stash'].forEach(function(n){var f=W[n];W[n]=function(a){f(a);var h=SQ.tabs();if(h){var d=document.createElement('div');d.innerHTML=h;el('wb').insertBefore(d.firstChild,el('wb').firstChild);el('win').classList.add('hsq')}if(n=='inv'){var k=who(),t=el('wt');if(L1())t.textContent=t.textContent.replace('Рюкзак','Рюкзак · '+SQ.name(k))}}});
function L1(){return team().length>1}
A.who=function(k){K.setSel(null);if(!M||M.base){SQ.view=k=='hero'?null:SQ.sheet(k);GEAR.dirty();return}var u=squad().filter(function(v){return (v.sq||'hero')==k})[0];if(u&&!select(u))U.toast(T.mode=='c'?'Сейчас его не выбрать':'Не сейчас','bad')};
var op=U.open;U.open=function(id,a){if(!VW[id])SQ.view=null;return op.call(U,id,a)};
var cl=U.close;U.close=function(){SQ.view=null;return cl.apply(U,arguments)};
// передать вещь соседу: в слое — стоящему вплотную, дома — любому
SQ.near=function(){return !M||M.base?team().filter(function(k){return k!=who()}):squad().filter(function(u){return u!==H&&!u.down&&dist(u,H)<1.6}).map(function(u){return u.sq||'hero'})};
A.give=function(k){var i=K.sel();if(!i||K.src()!='inv')return;if(T.mode=='c'&&H.ap<1){U.toast('Не хватает ОД','bad');return}var s=k=='hero'?G:SQ.sheet(k);if(!withS(s,function(){return addItem(i)})){U.toast(SQ.name(k)+': рюкзак полон','bad');return}K.rmI(i);K.setSel(null);if(T.mode=='c')H.ap-=1;SND.play('cloth',.6);U.toast(IT[i.id].n+' → '+SQ.name(k),'good')};
var us=A.use;A.use=function(){if(SQ.view&&M&&M.base){var i=K.sel(),t=IT[i.id];if(t.use!='heal'){U.toast('Пригодится в слое');return}var k=who(),m=SQ.hpMax(k);if(SQ.view.hp>=m){U.toast('Раны не беспокоят');return}SQ.view.hp=Math.min(m,SQ.view.hp+(t.v||30));takeItem(i.id);SND.play('bandage',.8);K.setSel(null);save();return}return us.apply(this,arguments)};
// портреты сверху: щелчок выбирает бойца
el('order').addEventListener('click',function(e){var d=e.target.closest('[data-u]');if(!d||!M)return;e.stopPropagation();var u=M.units.filter(function(v){return v.id==d.dataset.u})[0];if(!u)return;if(mine(u)){if(u!==H)hitMate(u);else camTo(u)}else if(u.seen)camTo(u)});
})();
