if(/^#italic$/i.test(location.hash))document.documentElement.classList.add('mi');
/* theme: mark light sections so the fixed UI can switch to ink */
(function(){if(!window.ScrollTrigger)return;var R=document.documentElement;
function light(h){h=h.replace('#','');var r=parseInt(h.substr(0,2),16),g=parseInt(h.substr(2,2),16),b=parseInt(h.substr(4,2),16);return (r*.3+g*.59+b*.11)>140;}
document.querySelectorAll('.sc[data-bg]').forEach(function(s){ScrollTrigger.create({trigger:s,start:'top 55%',end:'bottom 55%',
onToggle:function(self){if(self.isActive)R.classList.toggle('paper',light(s.dataset.bg));}});});
var y=document.getElementById('ymap');if(y)ScrollTrigger.create({trigger:y,start:'top 55%',end:'bottom 55%',onToggle:function(self){if(self.isActive)R.classList.remove('paper');}});
})();
