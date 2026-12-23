'use strict';
// финал пройден? Отдельный флаг iznanka_fin живёт дольше сохранения; для старых прохождений смотрим и само сохранение
var FIN=(function(){try{if(localStorage.getItem('iznanka_fin'))return true;var s=JSON.parse(localStorage.getItem('iznanka'));if(s&&s.step=='end'){localStorage.setItem('iznanka_fin',s.flags&&s.flags.end||'1');return true}}catch(e){}return false})();
document.documentElement.dataset.fin=FIN?1:0;
