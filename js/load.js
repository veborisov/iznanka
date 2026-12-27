'use strict';
// Загрузка на телефоне по http: картинки отдельными файлами (data/w, опись js/atl.js, сборка tools/n1/mobw.py), только нужное сейчас.
// Ключи: hera — стоит, идёт, бежит; hera~ — кадры боя, едут следом; :f_lino — покрытие. ПК и file:// живут по-старому (js с base64).
var NET=(function(){
 var N={calm:0},GOT={},TX={},_g={},grp=[],fg=0,Q=[],rn=0,since=0,S=384,lt=0;
 var can=MOB&&/^http/.test(location.protocol)&&!!window.ATM&&typeof fetch=='function';
 N.on=function(){return can&&!window.NODRAW};
 // первая вылазка: двор и лестница (tools/test/t0set.mjs)
 var T0=['f_lino','w_paper','f_grass','f_dirt','f_asphalt','f_parquet','f_paving','w_brick','w_stair','w_door','w_doorm'].map(function(n){return ':'+n});
 function all(){return FLOORS.concat(WALLS).map(function(n){return ':'+n})}
 function base(k){return k.slice(-1)=='~'?k.slice(0,-1):k}
 function size(k){if(k[0]==':'){var t=TXM[k.slice(1)];return t?t[0]:0}var a=ATM[base(k)];return !a?0:k==base(k)?a[3]+a[5]:a[9]||0}
 function has(k){return k[0]==':'?!!TX[k]||!TXM[k.slice(1)]:!size(k)||R.hasTex(k)}
 function rt(ms){return new Promise(function(r){setTimeout(r,ms)})}
 // ---------- ход загрузки: группа растёт, пока не доедет вся, поэтому полоса не прыгает назад
 N.prog=function(){var a=0,g=0;grp.forEach(function(k){var s=size(k);a+=s;g+=has(k)?s:Math.min(s,GOT[k]||0)});return{k:a?g/a:1,got:g,all:a}};
 function tick(end){var t=performance.now();if(!end&&t-lt<90)return;lt=t;if(!grp.length)return;var p=N.prog();if(COREK<1){COREK=Math.min(.99,p.k);bar()}UI.load(end?1:Math.min(.99,p.k),p.got,p.all)}
 N.mb=function(a,b){var f=function(v){return(v/1048576).toFixed(1).replace('.',',')};return f(a)+' из '+f(b)+' МБ'};
 // ---------- один файл; 20 секунд ни байта — связь зависла, пробуем заново
 var STALL=20000;
 async function raw(k,url,type){for(var n=0;;n++){var got=0,ac=new AbortController(),al,live=function(){clearTimeout(al);al=setTimeout(function(){ac.abort()},STALL)};try{live();var r=await fetch(url,{signal:ac.signal});if(!r.ok)throw Error('Не загрузился файл '+url);if(!r.body||!r.body.getReader)return new Blob([await r.arrayBuffer()],{type:type});
   var d=r.body.getReader(),L=[];for(;;){var c=await d.read();if(c.done)break;live();L.push(c.value);got+=c.value.length;GOT[k]=(GOT[k]||0)+c.value.length;tick()}return new Blob(L,{type:type})}
  catch(e){GOT[k]=Math.max(0,(GOT[k]||0)-got);if(n>=2||navigator.onLine===false)throw e;await rt(900+n*2200)}finally{clearTimeout(al)}}}
 async function pic(k,url){var b=await raw(k,url,'image/avif'),u=URL.createObjectURL(b);try{return await new Promise(function(r,j){var i=new Image();i.onload=function(){r(i)};i.onerror=function(){j(Error('Не открылась картинка '+url))};i.src=u})}finally{setTimeout(function(){URL.revokeObjectURL(u)},4000)}}
 async function one(k){var n=base(k),a=ATM[n];
  if(k[0]==':'){n=k.slice(1);var i=await pic(k,'data/w/t/'+n+'.avif?'+TXM[n][1]),c=document.createElement('canvas');c.width=c.height=S;c.getContext('2d').drawImage(i,0,0,S,S);R.putTex(n,c);c.width=c.height=0;TX[k]=1;return}
  if(k!=n){R.addTex(k,await pic(k,'data/w/'+n+'_2.avif?'+a[10]),[a[7],a[8]]);return}
  var z=await Promise.all([a[5]?raw(k,'data/w/'+n+'.json?'+a[6]).then(function(b){return b.text()}):'',pic(k,'data/w/'+n+'.avif?'+a[4])]);
  (window.ATK=window.ATK||{})[n]=a[0];atlPut(n,z[0]?JSON.parse(z[0]):{},z[1],[a[1],a[2]])}
 N.get=function(k){if(has(k))return Promise.resolve();return _g[k]||(_g[k]=(GOT[k]=0,one(k)).catch(function(e){console.error(e.message)}).then(function(){delete _g[k]}))};
 // ---------- нужное сейчас: с полосой, четыре потока
 N.has=has;
 N.need=async function(L){L=L.filter(function(k,i){return k&&L.indexOf(k)==i&&!has(k)});if(!L.length)return;L.forEach(function(k){if(grp.indexOf(k)<0)grp.push(k)});if(!fg&&!rn)since=performance.now();fg++;tick(0);var i=0;
  try{await Promise.all([0,1,2,3].map(async function(){while(i<L.length)await N.get(L[i++])}))}finally{if(!--fg){tick(1);grp=[]}}};
 // ---------- остальное: по одному, когда нужное уже здесь
 N.later=function(L){if(!N.on())return;L.forEach(function(k){if(k&&!has(k)&&Q.indexOf(k)<0)Q.push(k)});if(!rn)run()};
 async function run(){rn=1;while(Q.length){if(fg||document.hidden){await rt(200);continue}var k=Q.shift();if(k!=base(k)&&!ATL[base(k)]&&!_g[base(k)])continue;await N.get(k)}rn=0;if(!fg)since=0}
 N.clear=function(){Q=[]};
 N.fight=function(L){N.later(L.map(function(n){return size(n+'~')?n+'~':''}))};
 N.busy=function(){return N.on()&&(fg>0||rn>0||!N.calm)};
 // музыка, вторая пачка звуков: когда канал свободен, но не позже чем через 45 с
 N.wait=function(){return N.busy()&&performance.now()-since<45e3};
 N.idle=function(f){if(!N.on())return f();if(!since)since=performance.now();(function w(){if(!N.wait())return f();setTimeout(w,400)})()};
 // ---------- покрытия: место под все сразу, картинки по мере прихода
 N.slots=function(){TX={};S=QL.small?256:384;R.texSlots(FLOORS.concat(WALLS),S)};
 N.again=function(){var L=Object.keys(TX);N.slots();return N.need(L)};
 N.core=function(){var s=load();return s&&s.step!='t0'?['props','props1'].concat(all()):['props'].concat(T0)};
 // что нужно слою: первая вылазка обходится своим набором, остальным нужно всё
 N.place=function(c,Q0){if(!N.on())return[];if(!c||c.id!='t0')return['props1'].concat(all());var L=T0.slice();if(Q0.props.some(function(p){return(ATL.props[p.n]||[])[9]=='props1'}))L.push('props1');for(var i=0;i<Q0.f.length;i++)[Q0.f[i],Q0.wl[i]].forEach(function(n){if(n&&TXM[n]&&L.indexOf(':'+n)<0)L.push(':'+n)});return L};
 N.t0=function(h){return N.core().concat(h,'litter')};
 N.rest=function(){N.later(['props1'].concat(all()))};
 return N})();
