'use strict';
// Настройки в меню: как быстро ходят враги и крупный текст. Хранятся вместе с громкостью (OPT), от сохранения не зависят
(function(){
var W=UI.W,O={esp:['Ход врагов',[[0,'Обычный'],[1,'Быстрый'],[2,'Медленный']]],big:['Текст',[[0,'Обычный'],[1,'Крупный']]],q:['Графика',[[0,'Авто'],[1,'Красивая'],[2,'Быстрая']]]};
function row(k){return O[k][1].map(function(v){var on=(G[k]|0)==v[0];return '<button type="button" data-pf="'+k+':'+v[0]+'" aria-pressed="'+on+'"'+(on?' class="on"':'')+'>'+v[1]+'</button>'}).join('')}
function show(){document.documentElement.classList.toggle('big',!!(OPT&&OPT.big))}
UI.prefs=show;
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pf]');if(!b||!G)return;var a=b.dataset.pf.split(':');G[a[0]]=+a[1];optSave();show();if(a[0]=='q')QL.set();SND.play('ui');b.parentNode.innerHTML=row(a[0])});
var mn=W.menu;W.menu=function(){mn();var h=document.querySelector('#wb .menu [data-a="help"]');if(h)h.insertAdjacentHTML('beforebegin','<div class="dfm pfm">'+Object.keys(O).map(function(k){return '<div><small>'+O[k][0]+'</small><div class="difs">'+row(k)+'</div></div>'}).join('')+'</div>')};
if(!OPT)optLoad();show()})();
