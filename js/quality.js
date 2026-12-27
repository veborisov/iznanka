'use strict';
// Графика под устройство. G.q: 0 авто, 1 красивая, 2 быстрая. low — простой шейдер (без рельефа, луж и резкости), small — уменьшенные картинки (память).
// Авто: сначала падает разрешение (dprK), мало — включается low. Если машина на деле быстрая, картинка возвращается; дважды не потянула — больше не пробуем.
var QL=(function(){
 var KEY='iznanka_slow',N={low:0,small:0},bad=0,soft=0,lost=0,prev=0,ok=0;
 try{bad=Math.min(2,Math.max(0,localStorage.getItem(KEY)|0))}catch(e){}
 function keep(v){bad=v;try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch(e){}}
 function q(){return G?G.q|0:OPT?OPT.q|0:0}
 N.apply=function(){var v=q();N.small=v==2||v==0&&(soft||lost>1||navigator.deviceMemory<=2)?1:0;if(v)N.low=v==2?1:0;else if(soft||bad)N.low=1};
 // после R.init: рисует процессор вместо видеокарты?
 N.gl=function(gl){try{var e=gl.getExtension('WEBGL_debug_renderer_info');soft=/swiftshader|llvmpipe|softpipe|basic render|software/i.test(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER))?1:0}catch(e){}N.apply()};
 N.lost=function(){if(!document.hidden)lost++;N.apply()};
 N.tex=function(){return N.small?(MOB?.6:.667):1};
 N.set=function(){if(!q())keep(0);N.low=0;N.apply();slow=16;fast=0;dprK=1;resize()};
 // раз в кадр: ms — сколько он занял. Одиночная заминка (загрузка) не в счёт, медленные подряд — в счёт
 N.frame=function(ms){var one=ms>=200&&prev<120;prev=ms;if(one||FAST)return;slow=slow*.98+Math.min(ms,250)*.02;
  if(slow>30){/* ровные 30 к/с бывают от экономии батареи: разрешение снижаем, картинку не трогаем */var can=!q()&&!N.low&&slow>36;if(dprK>.65||dprK>(N.low?.45:.6)&&!can){dprK*=.8;resize()}else if(can){N.low=1;keep(Math.min(2,bad+1))}else return;slow=16;fast=0}
  else if(slow<18.5&&T.mode!='c'&&(dprK<1||N.low&&!q()&&!soft&&bad<2)){if(++fast>600){fast=-1800;if(dprK<1){dprK=Math.min(1,dprK*1.25);resize()}else N.low=0}}
  else if(fast>0)fast=0;
  // обычная картинка держится две минуты — прошлые неудачи забыты
  if(bad&&!N.low&&dprK==1&&slow<18.5){if(++ok>7200)keep(ok=0)}else ok=0};
 N.state=function(){return 'low '+N.low+' small '+N.small+' bad '+bad+' soft '+soft};
 return N})();
