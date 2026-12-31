(function(){
  const askBtn = document.getElementById('askBtn');
  const stateEl = document.getElementById('state');

  function setState(cls, text){
    stateEl.className = 'state' + (cls ? (' ' + cls) : '');
    stateEl.textContent = text;
  }

  async function requestPermission(){
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
      setState('err', 'Este navegador no soporta acceso al micrófono aquí.');
      return;
    }
    setState('', 'Pidiendo permiso… revisa si apareció un aviso junto a la barra de direcciones.');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(t => t.stop());
      setState('ok', '✅ Permiso concedido. Ya puedes cerrar esta pestaña y volver al panel lateral (ícono de la extensión o Ctrl+Shift+Espacio) para dictar.');
      askBtn.textContent = '🎤 Volver a probar';
    } catch(e){
      const name = e && e.name;
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError'){
        setState('err', 'Elegiste bloquear el micrófono, o Chrome ya lo tenía bloqueado para esta extensión. Haz clic en el ícono 🔒/ⓘ de esta pestaña (junto a la barra de direcciones), cambia el micrófono a "Permitir" y presiona el botón de nuevo.');
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError'){
        setState('err', 'No se encontró ningún micrófono conectado a esta computadora.');
      } else {
        setState('err', 'No se pudo acceder al micrófono (' + (name || 'error desconocido') + ').');
      }
    }
  }

  askBtn.addEventListener('click', requestPermission);

  // Lo intentamos automáticamente al abrir la pestaña, para ahorrar un clic.
  requestPermission();
})();
