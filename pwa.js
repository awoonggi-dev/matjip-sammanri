(()=>{'use strict';
let deferred=null;
const installBtn=document.getElementById('pwaInstallBtn');
const isStandalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
const updateInstall=()=>{if(installBtn)installBtn.hidden=isStandalone()||!deferred;};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;updateInstall();});
window.addEventListener('appinstalled',()=>{deferred=null;updateInstall();});
installBtn?.addEventListener('click',async()=>{if(!deferred)return;const event=deferred;deferred=null;updateInstall();await event.prompt();});
if('serviceWorker' in navigator && window.isSecureContext){
  window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(err=>console.warn('PWA service worker unavailable',err));});
}
updateInstall();
})();