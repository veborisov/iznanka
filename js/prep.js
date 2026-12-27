'use strict';
// Сборы перед вылазкой: цель, задание по желанию, кто ждёт внутри, кого взять и что ему дать
(function(){
var U=UI,W=U.W,A=U.A,K=U.k,esc=K.esc,P=null;
function low(s){return s.charAt(0).toUpperCase()+s.slice(1)}
// карта собирается заранее с тем же зерном: задание и враги на листе те же, что будут в слое
function plan(c){var s=c.seed||(Math.random()*1e9|0),Q=null,o={c:Object.assign({},c,{seed:s}),opts:[],foe:[]};try{Q=genMap(o.c,s);o.opts=(Q.opts||[]).map(function(q){return[q.t,q.rw]});Q.units.forEach(function(u){if(EN[u.k]&&u.team!==0&&!EN[u.k].boss&&!u.npc&&!u.ally&&o.foe.indexOf(u.k)<0)o.foe.push(u.k)})}catch(e){}return o}
function ico(i){return i?'<span class="it pi" data-id="'+i.id+'">'+K.img(K.ic(i.id))+'</span>':'<span class="it e pi"></span>'}
function card(k,on,full){var mu=SQ.must(P.c)==k,s=k=='hero'?G:SQ.sheet(k),m=k=='hero'?hpMax():SQ.hpMax(k),h=Math.min(m,Math.ceil(k=='hero'?G.hp:s.hp)),p=h/m*100,med=s.inv.reduce(function(n,i){return n+(IT[i.id].use=='heal'?i.q||1:0)},0);
 return '<div class="prc'+(on?' on':'')+'"><img src="'+SQ.pic(k)+'" alt=""><div class="pn"><b>'+SQ.name(k)+'</b><small>уровень '+s.lvl+'</small></div><div class="dh'+(p<35?' low':'')+'"><u style="width:'+p+'%"></u><i>'+h+' / '+m+'</i></div><div class="pw">'+s.eq.w.map(ico).join('')+ico(s.eq.a)+'</div><p>'+(k=='hero'?'Ведёт отряд.':esc(SQD[k].d))+' Аптечек:\u00a0'+med+'.</p>'+(mu?'<p class="mus">'+esc(X(P.c.mustWhy||'Без этого напарника заказ не начать'))+'.</p>':'')+'<div class="pb">'+K.b('pinv:'+k,'Вещи')+K.b('pperk:'+k,'Умения'+(s.pts?' <i>+'+s.pts+'</i>':''),0,s.pts?'am':'')+(k=='hero'?'':K.b('pick:'+k,mu?'Идёт обязательно':on?'Оставить дома':full?'Мест нет':'Взять',mu||!on&&full,on?'':'am'))+'</div></div>'}
W.prep=function(){if(!P)return;SQ.view=null;var c=P.c,r=RULE[c.rule],L=SQ.list(c),T1=SQ.party(c),full=T1.length>=SQ.room(c),n=1+T1.length;
 K.win('prep',c.n,'<div class="prep"><section class="pbr"><div class="ph" style="background-image:url(img/'+c.bg+'.webp)"><small>'+(c.story?'Заказ: '+esc(X(CH[c.who]?CH[c.who].n:'')):'Случайный слой, опасность '+(c.lvl||1))+'</small></div><dl><dt>Цель</dt><dd>'+esc(X(c.txt||''))+(c.pay?' <b>'+c.pay+' ₽</b>':'')+'</dd>'+P.opts.map(function(o){return '<dt>По желанию</dt><dd>'+esc(X(low(o[0])))+(o[1]?' <b>+'+o[1]+' ₽</b>':'')+'</dd>'}).join('')+'<dt style="color:'+(r.c||'#f0a23a')+'">'+esc(r.n)+'</dt><dd>'+esc(X(r.d))+'</dd>'+(P.foe.length?'<dt>Внутри</dt><dd class="pf">'+P.foe.map(function(k){var kn=G.met&&G.met[k];return kn?'<span><img src="img/p/'+(EN[k].pic||k)+'.webp" alt="">'+esc(EN[k].n)+'</span>':'<span class="un"><em>?</em>Ещё не встречали</span>'}).filter(function(x,i,a){return a.indexOf(x)==i}).join('')+'</dd>':'')+'</dl></section><section class="psq">'+
  '<div class="pcs">'+card('hero',1)+L.map(function(k){return card(k,T1.indexOf(k)>=0,full)}).join('')+'</div>'+(L.length?'':'<p class="note">Сюда вы идёте в одиночку.</p>')+(P.foe.length&&G.hp<hpMax()*.7?'<p class="note r">Вы ранены. Кровать лечит, аптечка тоже.</p>':'')+'<div class="pgo">'+K.b('pback','К двери')+K.b('pstash','Шкаф')+K.b('prun','Отправиться'+(L.length?': '+n+' из '+Math.min(SQ.MAX,1+Math.min(L.length,SQ.room(c))):''),0,'am go')+'</div></section></div>','wide prepw')};
var go0=A.go;A.go=function(i){var c=U._bl[i];if(FAST||!c||c.id=='t0'||!M||!M.base)return go0(i);P=plan(c);U.open('prep')};
A.pick=function(k){var L=SQ.party(P.c),i=L.indexOf(k);if(SQ.must(P.c)==k)return;if(i>=0)L.splice(i,1);else if(L.length<SQ.room(P.c))L.push(k);G.party=L;SND.play('ui')};
var back=0;function sub(id,k){SQ.view=!k||k=='hero'?null:SQ.sheet(k);if(k)GEAR.dirty();U.open(id);back=1}
A.pinv=function(k){sub('inv',k)};A.pperk=function(k){sub('perks',k)};A.pstash=function(){sub('stash')};
A.pback=function(){P=null;U.open('board')};
A.prun=function(){var c=P.c;P=null;back=0;U._bl=[c];go0(0)};
// закрыли вещи или умения: назад к сборам
var cl=U.close;U.close=function(){var b=back;back=0;var r=cl.apply(U,arguments);if(b&&P&&M&&M.base){document.body.classList.add('win');U.open('prep')}else P=null;return r};
U.prep={plan:plan,on:function(){return !!P}};
})();
