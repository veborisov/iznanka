'use strict';
// Приложение: возврат после сворачивания, потеря картинки, копия сохранения, вторая вкладка, работа без сети
(function(){
var W=UI.W,A=UI.A,K=UI.k,b=K.b,WEB=location.protocol.indexOf('http')==0,SK=GAME.saveKey;
function box(h){var d=document.getElementById('lost');if(!d){d=document.createElement('div');d.id='lost';document.body.appendChild(d)}d.innerHTML=h;return d}
function unbox(){var d=document.getElementById('lost');d&&d.remove()}

// ---------- сохранить, пока не закрыли: на iPhone beforeunload не приходит
// разговор дома на полпути не пишем: закрыли — начнётся заново, без двойной платы и без потерянной награды
var tkA=talk;window.TALKING=0;talk=async function(k){var h=M&&M.base;if(h&&!TALKING&&G.step!='t0')save();if(h)TALKING++;try{return await tkA.apply(this,arguments)}finally{if(h)TALKING--}};
// отметки о выполненном деле ставятся на экране итогов: записать сразу после него
var rsA=UI.result;UI.result=function(ok){var p=rsA.apply(this,arguments);if(ok&&G&&M&&M.c0&&M.c0.id!='t0')save('',1);return p};
function flush(){if(window.G&&M&&M.base&&G.step!='t0'&&!TALKING)save()}
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',function(){if(document.hidden)flush();else{ltF=performance.now();KEYS.clear();drag=null;if(MOB&&M)SND.un();if(window.GLOST&&back)rebuild()}});

// ---------- видеокарта забыла картинки: загрузить их снова, не прерывая вылазку
var names=[],tm=0,busy=0,back=0,cv=el('gl');
function hard(){if(document.hidden){tm=setTimeout(hard,6000);return}box('<b>Картинка пропала</b><p>Браузеру не хватило видеопамяти. Закройте лишние вкладки и загрузите игру заново: сохранение дома цело.</p><button class="am">Загрузить заново</button>').querySelector('button').onclick=function(){location.reload()}}
cv.addEventListener('webglcontextlost',function(e){e.preventDefault();window.GLOST=1;back=0;QL.lost();names=names.concat(R.forget());flush();box('<b>Возвращаю картинку</b><p>Подождите пару секунд.</p>');clearTimeout(tm);tm=setTimeout(hard,12000)});
cv.addEventListener('webglcontextrestored',function(){back=1;rebuild()});
async function rebuild(){if(busy||!back)return;busy=1;clearTimeout(tm);tm=setTimeout(hard,40000);try{do{back=0;await core();names=names.concat(R.forget());if(!R.init(cv))throw Error('нет WebGL');resize();await(NET.on()?NET.again():texArr(function(){}));var L=names.filter(function(n,i){return names.indexOf(n)==i});for(var i=0;i<L.length&&!back;i++)await atlas(L[i])}while(back);if(!R.gl.isContextLost()){names=[];clearTimeout(tm);window.GLOST=0;ltF=performance.now();unbox()}}catch(e){console.error('картинка: '+e.message);hard()}busy=0}

// ---------- игру продолжили в другой вкладке: эта больше не пишет поверх
addEventListener('storage',function(e){if(e.key!=SK||!e.newValue)return;if(!M){if(!el('title').hidden)el('bcont').hidden=!load();return}window.STALE=1;box('<b>Игра открыта в другой вкладке</b><p>Чтобы вкладки не затёрли друг другу сохранение, здесь игра остановлена.</p><button class="am">Продолжить здесь</button>').querySelector('button').onclick=function(){location.reload()}});

// ---------- копия сохранения файлом
W.copy=function(){var s=load();K.win('copy','Копия сохранения','<div class="menu"><p class="note">'+(s?'День '+s.day+', уровень '+s.lvl+'. ':'Сохранения пока нет. ')+'Браузер может стереть данные сайта: при очистке истории, а на iPhone и если не открывать игру неделю. Файл с копией спасёт, им же игру переносят на другое устройство.'+(MOB?' Игра, добавленная на экран «Домой», хранится надёжнее.':'')+'</p>'+(s?b('cpout','Сохранить копию в файл',0,'am'):'')+b('cpin','Загрузить из файла')+b('menu','Назад')+'</div>')};
A.copy=function(){if(M&&!M.base)UI.toast('В копию попадёт последнее сохранение из дома');flush();UI.open('copy')};
A.cpout=async function(){var t=null;try{t=localStorage.getItem(SK)}catch(e){}if(!good(t))t=G&&good(JSON.stringify(G))?JSON.stringify(G):null;if(!t)return;var s=good(t),n='iznanka-den-'+(+s.day||1)+'.json',f=new Blob([t],{type:'application/json'});
 if(MOB&&navigator.canShare)try{var F=new File([f],n,{type:'application/json'});if(navigator.canShare({files:[F]})){await navigator.share({files:[F]});return}}catch(e){if(e.name=='AbortError')return}
 var a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},20000);UI.toast('Копия сохранена в загрузки','good')};
A.cpin=function(){var i=document.createElement('input');i.type='file';i.accept='.json,application/json,text/plain';i.onchange=function(){var f=i.files[0];if(!f)return;if(f.size>5e6)return bad();f.text().then(cpLoad,bad)};i.click()};
function bad(){UI.toast('Это не сохранение «Изнанки»','bad')}
function cpLoad(t){var s=good(t);if(!s||!s.step||!s.inv)return bad();var o=load();UI.W.cpask=function(){K.win('cpask','Загрузить копию?','<div class="menu"><p class="note">В файле: день '+(+s.day||1)+', уровень '+(+s.lvl||1)+'.'+(o?' Сейчас в игре: день '+(+o.day||1)+', уровень '+(+o.lvl||1)+'. Оно будет заменено.':'')+'</p>'+b('cpyes','Загрузить',0,'am')+b('copy','Не надо')+'</div>')};
 A.cpyes=function(){try{var c=localStorage.getItem(SK);if(good(c))localStorage.setItem(SK+'_b',c);localStorage.setItem(SK,t);if(localStorage.getItem(SK)!==t)throw 0}catch(e){UI.toast('Не записалось: у браузера нет места','bad');return}window.STALE=1;location.reload()};UI.open('cpask')}
window.cpLoad=cpLoad;
var mn=W.menu;W.menu=function(){mn();var m=document.querySelector('#wb .menu'),h=m&&m.querySelector('[data-a="help"]');if(h)h.insertAdjacentHTML('afterend',b('copy','Копия сохранения'))};
// кнопки этих окон не должны сами перерисовывать окно и сохранять игру
el('win').addEventListener('click',function(e){var t=e.target.closest('[data-a]');if(t&&/^(copy|cpout|cpin|cpyes)$/.test(t.dataset.a)){e.stopImmediatePropagation();SND.play('click');A[t.dataset.a]()}},true);

// ---------- старый телефон не знает формат картинок героев
var av=new Image();av.onerror=function(){el('ver').className='old';el('ver').textContent='Обновите систему телефона или браузер: он не показывает часть картинок игры (на iPhone нужна iOS 16 или новее)'};av.src='data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAIQAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAKW1kYXQSAAoIGAAGiAhoNCAyEx2Hh4Wd3HHHAsAAAJA1jjx+k8A=';

// ---------- попросить браузер не стирать сохранение; работа без сети
function calm(){if(navigator.storage&&navigator.storage.persist&&window.isSecureContext&&load())navigator.storage.persisted().then(function(p){if(!p)return navigator.storage.persist()}).catch(function(){})}
if(WEB){var ml=document.createElement('link');ml.rel='manifest';ml.href='manifest.json';document.head.appendChild(ml);el('bcont').addEventListener('click',calm)}
})();
