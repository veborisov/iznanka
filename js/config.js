// Единственное место, где задано название игры
// телефон или планшет: главный указатель — палец. ?touch=1 и ?touch=0 в адресе включают и выключают вручную
window.MOB=(function(){var q=location.search;if(/[?&]touch=1/.test(q))return true;if(/[?&]touch=0/.test(q))return false;return navigator.maxTouchPoints>0&&!!window.matchMedia&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<=1100})();
if(MOB)document.documentElement.classList.add('touch');
var GAME={title:'Изнанка',subtitle:'История одной доставки',version:'1.16',date:'26.12.2026',saveKey:'iznanka',city:'Новоречье'};
