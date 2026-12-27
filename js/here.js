'use strict';
// Кто говорит на вылазке. Напарник, оставленный дома, молчит; соседи, которые в отряд не ходят, говорят по рации и так подписаны.
// Реплика, которая должна звучать по связи, передаёт {radio:1}; персонаж, стоящий на месте без своей фигурки на карте, — {here:1}.
(function(){
var HOME={lukich:1,asya:1,vera:1,tikhon:1,rita:1,marta:1},s0=UI.say;
function how(w,o){if(!w||!HOME[w]||!M||M.base||o&&o.here||withMe(w)||!npcHere(w))return '';if(o&&o.radio)return 'radio';return window.SQD&&SQD[w]&&M.c0&&SQ.can(w,M.c0)?'ghost':'radio'}
UI.say=function(w,t,o){var h=how(w,o);if(window.SAYLOG)SAYLOG.push([w,t,h]);if(h=='ghost'){(window.GHOST=window.GHOST||[]).push([M.c0.id,w,t]);return Promise.resolve()}
 var r=s0.call(this,w,t);if(h=='radio'&&!FAST){var e=el('dn');if(e&&e.textContent)e.textContent+=' · по рации'}return r};
UI.how=how;
})();
