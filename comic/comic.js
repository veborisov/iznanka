'use strict';
(function(){
var B=document.getElementById('book'),L=[].slice.call(B.children),N=L.length,mode='',cur=0,want=-1,wt=0,num=document.getElementById('num'),pv=document.getElementById('pv'),nx=document.getElementById('nx');
// обложка и последняя страница стоят отдельно, остальные парами
L.forEach(function(l,i){l.classList.add(i==0||i==N-1?'solo':i%2?'l':'r')});
function starts(){return L.map(function(l,i){return i}).filter(function(i){return mode!='spread'||i==0||i==N-1||i%2})}
function base(i){return mode=='spread'&&i>0&&i<N-1&&i%2==0?i-1:i}
function pics(i){for(var k=Math.max(0,i-2);k<=Math.min(N-1,i+3);k++)L[k].querySelectorAll('img[data-src]').forEach(function(m){m.onload=function(){m.classList.add('on')};m.src=m.dataset.src;m.removeAttribute('data-src')})}
function show(i){cur=base(i);pics(cur);var two=mode=='spread'&&cur>0&&cur<N-1;num.textContent=N<2?'':(cur+1)+(two?'–'+(cur+2):'')+' из '+N;pv.disabled=cur==0;nx.disabled=cur+(two?1:0)>=N-1;try{history.replaceState(null,'','#'+(cur+1))}catch(e){}}
function go(i,fast){i=base(Math.max(0,Math.min(N-1,i)));if(mode!='spread')L[i].scrollTop=0;show(i);want=i;wt=Date.now();B.scrollTo({left:L[i].offsetLeft,top:0,behavior:fast||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}
function step(d){var s=starts(),k=s.indexOf(cur)+d;if(k>=0&&k<s.length)go(s[k])}
function fit(){var w=B.clientWidth,h=B.clientHeight,R=document.documentElement,keep=cur,W;
 mode=w>=1040&&w>h*1.2?'spread':w<620&&h>w?'stack':'one';R.classList.remove('spread','stack','one');R.classList.add(mode);
 if(mode=='stack')W=w;else W=Math.max(Math.floor((h-(h>700?20:0))/1.5),Math.min(560,mode=='spread'?w/2-12:w-12));
 if(mode=='one')W=Math.min(W,w-(h>w?0:12));
 R.style.setProperty('--W',W+'px');R.style.setProperty('--cw',W+'px');R.style.setProperty('--fs',(mode=='stack'?Math.max(15,Math.min(20,w*.043)):Math.max(14.5,W*.0285))+'px');hug();go(keep,true)}
// подпись и пузырь ровно по ширине строк (после переноса остаётся пустое место справа)
var T=[].slice.call(B.querySelectorAll('.b,.c'));
function hug(){T.forEach(function(e){e.style.width=''});var w=T.map(function(e){var r=document.createRange(),l=1e9,x=0;r.selectNodeContents(e);[].forEach.call(r.getClientRects(),function(q){l=Math.min(l,q.left);x=Math.max(x,q.right)});var c=getComputedStyle(e);return x>l?x-l+1.5+(c.boxSizing=='border-box'?parseFloat(c.paddingLeft)+parseFloat(c.paddingRight):0):0});T.forEach(function(e,i){if(w[i]&&w[i]<e.offsetWidth)e.style.width=w[i]+'px'})}
// пока едем к странице по кнопке, промежуточные положения не считаем; палец или колесо отменяют
var t;['pointerdown','touchstart','wheel'].forEach(function(e){B.addEventListener(e,function(){want=-1},{passive:true})});
B.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(function seen(){var x=B.scrollLeft,s=starts(),b=s[0];if(want>=0&&Math.abs(L[want].offsetLeft-x)>2&&Date.now()-wt<2500){t=setTimeout(seen,150);return}want=-1;s.forEach(function(i){if(Math.abs(L[i].offsetLeft-x)<Math.abs(L[b].offsetLeft-x))b=i});if(b!=cur)show(b)},90)},{passive:true});
pv.onclick=function(){step(-1)};nx.onclick=function(){step(1)};
addEventListener('keydown',function(e){if(e.target.closest&&e.target.closest('a,button')&&/^(Enter|Space)$/.test(e.code))return;
 var s=mode=='spread'?B:L[cur];
 if(/^(ArrowRight|PageDown)$/.test(e.code)){e.preventDefault();step(1)}else if(/^(ArrowLeft|PageUp)$/.test(e.code)){e.preventDefault();step(-1)}
 else if(e.code=='Space'){e.preventDefault();if(s.scrollTop+s.clientHeight<s.scrollHeight-8)s.scrollBy({top:s.clientHeight*.8,behavior:'smooth'});else step(1)}
 else if(/^Arrow(Up|Down)$/.test(e.code)){e.preventDefault();s.scrollBy({top:e.code=='ArrowDown'?120:-120})}
 else if(e.code=='Home')go(0);else if(e.code=='End')go(N-1);else if(e.code=='Escape')location.href=document.getElementById('back').href});
var h=parseInt(location.hash.slice(1),10);cur=h>=1&&h<=N?h-1:0;addEventListener('resize',fit);fit();
// подписи показываются уже своим шрифтом: без скачка строк
var R0=document.documentElement;if(document.fonts&&document.fonts.status=='loading'){R0.classList.add('fw');Promise.race([document.fonts.ready,new Promise(function(r){setTimeout(r,1800)})]).then(function(){hug();R0.classList.remove('fw')});document.fonts.ready.then(hug)}else hug();
})();
