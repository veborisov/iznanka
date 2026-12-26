'use strict';
// Нижняя приборная панель на ПК: отряд, оружие, пояс и действия, журнал, конец хода. Поле боя заканчивается над ней
var DOCK=0;function VH(){return innerHeight-DOCK}
(function(){
if(MOB)return;
var HT0=152,B=document.body,on=null,D=document.createElement('div'),KEEP=[];D.id='dock';D.hidden=true;
D.innerHTML='<section id="dsq"></section><section id="dwp"><div id="dwho"></div><div id="dgun"></div></section><section id="dbelt"></section><section id="dact"><div id="dst"><button id="bs0"><svg viewBox="0 0 24 24"><path d="M12 2.5a2 2 0 1 0 .1 0M12 7v8M8 9l4-2 4 2M12 15l-3 7M12 15l3 7"/></svg>Стоя</button></div></section><section id="dlog"></section><section id="dend"></section>';
el('hud').appendChild(D);
var gun=el('dgun'),info=document.createElement('div');info.id='dinfo';info.innerHTML='<button id="bfm" data-k="KeyB"></button><p id="dhit"></p>';
var hold=document.createElement('button');hold.id='bho';hold.dataset.k='KeyG';
var IC={bcr:'M10 5a2 2 0 1 0 .1 0M10 10l-2 6h7v6M8 16l-1 6M10 11l6 2',bpr:'M4 13a2 2 0 1 0 .1 0M7 16h9l5 2M8 16l-3 3'};
[['bcr','Присев'],['bpr','Лёжа']].forEach(function(a){el(a[0]).innerHTML='<svg viewBox="0 0 24 24"><path d="'+IC[a[0]]+'"/></svg>'+a[1]});
el('bs0').title='Встать';el('bcr').title='Присесть или встать (C)';el('bpr').title='Лечь или встать (X)';
el('bs0').onclick=function(e){e.stopPropagation();if(!H||!H.crouch||UI.busy())return;SND.play('ui');(H.crouch==2?prone():crouch()).then(after)};
var MOVE=[['dwho',['.vit']],['dgun',['#w0','#w1']],['dbelt',['#q0','#q1','#q2','#q3']],['dst',['#bcr','#bpr']],['dact',['#brl','#bow','#bst','#bsv','#bwt']],['dlog',['#log']],['dend',['#bend','#nav']]];
MOVE.forEach(function(m){m[1].forEach(function(s){var e=document.querySelector(s),c=document.createComment(s);e.parentNode.insertBefore(c,e);KEEP.push([e,c,m[0]])})});
function place(v){KEEP.forEach(function(k){if(v)el(k[2]).appendChild(k[0]);else k[1].parentNode.insertBefore(k[0],k[1])});if(v){gun.appendChild(info);el('dact').appendChild(hold)}}
function sync(){var c=B.classList,v=!!(M&&!M.base&&H&&!c.contains('off')&&!c.contains('cam'));if(v===on)return;on=v;DOCK=v?HT0:0;D.hidden=!v;c.toggle('dock',v);B.style.setProperty('--dk',DOCK+'px');place(v);resize()}
new MutationObserver(sync).observe(B,{attributes:true,attributeFilter:['class']});
// карточки отряда
var cK='';function cards(){var Q=squad(),c=T.mode=='c',h=Q.map(function(u,i){var s=u.sh,k=u.sq||'hero',p=Math.max(0,u.hp/u.max*100),st=u.down?'лежит, '+(c?'помогите':'поднимите'):u.ow?'в перехвате':u.bleed>0?'кровь':u.legs>0?'ранены ноги':u.arms>0?'ранены руки':!c&&u.hold?'ждёт здесь':prn(u)?'лёжа':u.crouch?'присев':'';
 var pts=(u===H?SH:s||G).pts;
 return '<div class="dc'+(u===H?' on':'')+(u.down?' dn':'')+(u.bleed>0||u.legs>0||u.arms>0?' hurt':'')+'" data-u="'+u.id+'"><img src="'+SQ.pic(k)+'" alt=""><kbd>'+(i+1)+'</kbd>'+(pts&&!c?'<b class="pt" data-p="1" title="Свободные очки умений">+'+pts+'</b>':'')+(c&&!u.down?'<em>'+Math.floor(u.ap+.01)+'<small>ОД</small></em>':'')+'<strong>'+SQ.name(k)+'</strong><div class="dh'+(p<30?' low':'')+'"><u style="width:'+p+'%"></u><i>'+Math.max(0,Math.ceil(u.hp))+'</i></div><small class="s">'+st+'</small></div>'}).join('');if(h!=cK){cK=h;el('dsq').innerHTML=h}}
D.addEventListener('click',function(e){var d=e.target.closest('.dc');if(!d||!M||UI.busy())return;e.stopPropagation();var u=M.units.filter(function(v){return v.id==d.dataset.u})[0];if(!u)return;if(u.down){aidUp(u);return}if(u!==H&&!select(u)){UI.toast('Не сейчас','bad');return}if(e.target.dataset.p)UI.open('perks');else camTo(u)});
// оружие: режим огня, цена, точность и урон по цели под курсором
var gK='';function gunInfo(){if(!on||!H||!M||!SH||M.base||T.starting)return;var w=wdef(H),i=curW(),fo=fireO(),n=apCost(H,fo),b=V.hovU&&V.hovU.team&&V.hit,hs;
 if(b&&!T.busy)hs=b.d||b.p?'<b class="'+(b.p>=65?'g':b.p>=40?'m':'r')+'">'+Math.round(b.p)+' %</b> урон '+b.d+' · '+(b.no!='—'||w.melee?n+' ОД':'')+(b.bad?'<br><i>заденет своих</i>':''):'<i>'+(b.t||'не достать')+'</i>';
 else hs=(w.mag&&i&&i.am<=0?'<i>Нет патронов, зарядите</i>':(w.melee?'Удар ':fo.burst?'Очередь ':'Выстрел ')+n+' ОД'+(w.melee?'':' · до '+(w.rng||11)+' кл.'));
 var k=[w.n,H.fm,w.burst,hs].join('|');if(k==gK)return;gK=k;var f=el('bfm');f.innerHTML=w.burst?'<kbd>B</kbd><span class="'+(H.fm?'':'on')+'">1</span><span class="'+(H.fm?'on':'')+'">×'+shots(H,{burst:1})+'</span>'+(H.fm?'Очередь':'Одиночный'):'<span class="on">1</span>'+(w.melee?'Ближний бой':'Одиночный');f.disabled=!w.burst;el('dhit').innerHTML=hs}
var hd=UI.hud;UI.hud=function(){hd.apply(UI,arguments);sync();if(!on)return;cards();gunInfo();el('bs0').classList.toggle('on',!H.crouch);el('bcr').classList.toggle('on',H.crouch===1);
 var n=squad().length>1&&T.mode!='c',w=squad().some(function(u){return u!==H&&u.hold}),t='<kbd>G</kbd>'+(w?'За мной':'Ждать здесь');hold.hidden=!n;if(hold._h!=t)hold.innerHTML=hold._h=t};
var hv=hover;hover=function(){var r=hv.apply(this,arguments);gunInfo();return r};
var od=UI.order;UI.order=function(){od.apply(UI,arguments);if(on)cards()};
})();
