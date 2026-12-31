// Hace que al hacer clic en el ícono de la extensión se abra directamente
// el panel lateral (en vez de no hacer nada o mostrar un popup).
// Se llama tanto al instalar/actualizar como al arrancar el service worker,
// porque en Manifest V3 el service worker se reinicia y pierde el estado.
function ensurePanelOpensOnIconClick(){
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((err) => console.warn('No se pudo configurar el panel lateral:', err));
}

chrome.runtime.onInstalled.addListener(ensurePanelOpensOnIconClick);
ensurePanelOpensOnIconClick();
