(function(){
  const transcriptEl = document.getElementById('transcript');
  const interimEl = document.getElementById('interim');
  const statusPill = document.getElementById('statusPill');
  const statusText = document.getElementById('statusText');
  const micBtn = document.getElementById('micBtn');
  const micBtnLabel = document.getElementById('micBtnLabel');
  const copyBtn = document.getElementById('copyBtn');
  const clearBtn = document.getElementById('clearBtn');
  const langSelect = document.getElementById('langSelect');
  const unsupportedBox = document.getElementById('unsupported');
  const toastEl = document.getElementById('toast');
  const wordCountEl = document.getElementById('wordCount');
  const charCountEl = document.getElementById('charCount');
  const slotsList = document.getElementById('slotsList');
  const saveAllBtn = document.getElementById('saveAllBtn');
  const openPermissionBtn = document.getElementById('openPermissionBtn');

  const SpeechRecognitionImpl = window.SpeechRecognition || window.webkitSpeechRecognition;

  // ---------- Guardado local (localStorage, por perfil de Chrome/Edge) ----------
  const LS_PREFIX = 'dictado_voz_texto_rapido_';
  function lsKey(n){ return LS_PREFIX + n; }
  function safeSave(n, value){
    try { localStorage.setItem(lsKey(n), value); return true; } catch(e){ return false; }
  }
  function safeLoad(n){
    try { return localStorage.getItem(lsKey(n)); } catch(e){ return null; }
  }
  function debounce(fn, wait){
    let t;
    return function(){
      clearTimeout(t);
      const args = arguments;
      t = setTimeout(() => fn.apply(null, args), wait);
    };
  }

  // ---------- Construcción de los 5 Textos rápidos ----------
  const SLOT_COUNT = 5;
  const slots = []; // { num, el (textarea), interimEl, card, micBtn }

  for (let i = 1; i <= SLOT_COUNT; i++){
    const card = document.createElement('div');
    card.className = 'slot';
    card.innerHTML =
      '<div class="slot-head">' +
        '<div class="slot-head-left">' +
          '<span class="slot-num">' + i + '</span>' +
          '<span class="slot-name">Texto rápido ' + i + '</span>' +
        '</div>' +
        '<div class="slot-actions">' +
          '<button class="slot-mic" type="button" title="Dictar en el Texto rápido ' + i + '">🎤</button>' +
          '<button class="slot-pull ghost" type="button" title="Copiar aquí el texto del cuadro principal">↓</button>' +
          '<button class="slot-save ghost" type="button" title="Guardar el Texto rápido ' + i + ' en este navegador">💾</button>' +
          '<button class="slot-clear ghost" type="button" title="Vaciar Texto rápido ' + i + '">🗑️</button>' +
        '</div>' +
      '</div>' +
      '<textarea placeholder="Texto rápido ' + i + ' — dicta (🎤) o escribe aquí. Presiona ' + i + ' para copiar."></textarea>' +
      '<div class="slot-interim"></div>';
    slotsList.appendChild(card);

    const textareaEl = card.querySelector('textarea');
    const saved = safeLoad(i);
    if (saved) textareaEl.value = saved;

    slots.push({
      num: i,
      el: textareaEl,
      interimEl: card.querySelector('.slot-interim'),
      card: card,
      micBtn: card.querySelector('.slot-mic'),
      pullBtn: card.querySelector('.slot-pull'),
      saveBtn: card.querySelector('.slot-save'),
      clearBtn: card.querySelector('.slot-clear')
    });
  }

  // ---------- Estado del reconocimiento de voz ----------
  let recognition = null;
  let wantListening = false;     // el usuario quiere seguir escuchando
  let endedWithError = false;    // el navegador lanza onend después de onerror; conserva el mensaje
  let userInitiatedStop = false; // distingue stop manual de un cierre inesperado del navegador
  let currentTarget = transcriptEl;
  let currentLabel = 'el cuadro principal';
  let pendingTarget = null;      // { el, label } — para cambiar de destino sin perder el hilo

  function setStatus(mode, text){
    statusPill.classList.remove('listening', 'error');
    if (mode) statusPill.classList.add(mode);
    statusText.textContent = text;
  }

  function showToast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }

  function updateCounts(){
    const text = transcriptEl.value.trim();
    const words = text.length ? text.split(/\s+/).length : 0;
    wordCountEl.textContent = words + (words === 1 ? ' palabra' : ' palabras');
    charCountEl.textContent = transcriptEl.value.length + ' caracteres';
  }

  function appendTextTo(el, chunk){
    if (!chunk) return;
    const current = el.value;
    const needsSpace = current.length > 0 && !/\s$/.test(current);
    el.value = current + (needsSpace ? ' ' : '') + chunk;
    el.scrollTop = el.scrollHeight;
    if (el === transcriptEl) updateCounts();
  }

  // ---------- Comandos de voz: "enter" (salto de línea) y "viñeta" (formato de lista) ----------
  const dictationState = new WeakMap();
  function getDictationState(el){
    if (!dictationState.has(el)) dictationState.set(el, { bulletMode: false, noLeadingSpace: false });
    return dictationState.get(el);
  }

  function appendRaw(el, text){
    if (!text) return;
    el.value += text;
    el.scrollTop = el.scrollHeight;
    if (el === transcriptEl) updateCounts();
  }

  function trimTrailingSpace(el){
    el.value = el.value.replace(/[ \t]+$/, '');
  }

  function flushDictationBuffer(el, state, buffer){
    if (!buffer) return;
    if (state.noLeadingSpace){
      appendRaw(el, buffer.replace(/^[ \t]+/, ''));
      state.noLeadingSpace = false;
    } else {
      appendTextTo(el, buffer);
    }
  }

  function processDictation(el, text){
    if (!text) return;
    const state = getDictationState(el);
    const tokens = text.split(/(\s+)/);
    let buffer = '';

    tokens.forEach(tok => {
      if (tok === '' || /^\s+$/.test(tok)){ buffer += tok; return; }

      const clean = tok.toLowerCase().replace(/^[^a-zñáéíóúü0-9]+|[^a-zñáéíóúü0-9]+$/gi, '');

      if (clean === 'enter'){
        flushDictationBuffer(el, state, buffer); buffer = '';
        trimTrailingSpace(el);
        appendRaw(el, '\n');
        state.bulletMode = false;
        state.noLeadingSpace = true;
      } else if (/^vi[nñ]etas?$/.test(clean)){
        flushDictationBuffer(el, state, buffer); buffer = '';
        trimTrailingSpace(el);
        if (el.value.length && !/\n$/.test(el.value)) appendRaw(el, '\n');
        appendRaw(el, '• ');
        state.bulletMode = true;
        state.noLeadingSpace = true;
      } else {
        buffer += tok;
      }
    });

    flushDictationBuffer(el, state, buffer);
    el.scrollTop = el.scrollHeight;

    // Cambiar .value por código no dispara 'input', así que lo dictado se guarda aquí
    const slot = slots.find(s => s.el === el);
    if (slot) safeSave(slot.num, el.value);
  }

  function clearAllInterims(){
    interimEl.textContent = '';
    slots.forEach(s => s.interimEl.textContent = '');
  }

  function showInterimFor(el, text){
    clearAllInterims();
    const html = text ? ('<span>' + text + '…</span>') : '';
    if (el === transcriptEl){
      interimEl.innerHTML = html;
    } else {
      const slot = slots.find(s => s.el === el);
      if (slot) slot.interimEl.innerHTML = html;
    }
  }

  function refreshMicButtonsUI(){
    const mainActive = wantListening && currentTarget === transcriptEl;
    micBtn.classList.toggle('listening', mainActive);
    micBtnLabel.textContent = mainActive ? 'Detener (T)' : 'Dictar (T)';
    slots.forEach(s => {
      const active = wantListening && currentTarget === s.el;
      s.micBtn.classList.toggle('listening', active);
      s.micBtn.textContent = active ? '⏹️' : '🎤';
    });
  }

  function setListeningUI(active){
    refreshMicButtonsUI();
    if (active){
      setStatus('listening', 'Escuchando en ' + currentLabel + '…');
    } else {
      setStatus(null, 'Listo — haz clic aquí y presiona T, o usa el botón');
      clearAllInterims();
    }
  }

  function initRecognition(){
    recognition = new SpeechRecognitionImpl();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = langSelect.value;

    recognition.onresult = function(event){
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++){
        const res = event.results[i];
        if (res.isFinal){
          processDictation(currentTarget, res[0].transcript.trim());
        } else {
          interim += res[0].transcript;
        }
      }
      showInterimFor(currentTarget, interim);
    };

    recognition.onerror = function(event){
      if (event.error === 'no-speech') return;
      endedWithError = true;
      userInitiatedStop = true;
      let msg;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed'){
        msg = 'Permiso de micrófono denegado. Haz clic en el ícono 🔒/ⓘ junto a esta página del panel y permite el micrófono, o revisa chrome://settings/content/microphone.';
      } else if (event.error === 'audio-capture'){
        msg = 'No se detectó micrófono. Conecta uno e inténtalo de nuevo.';
      } else {
        msg = 'Error de reconocimiento: ' + event.error;
      }
      wantListening = false;
      pendingTarget = null;
      // Importante: NO llamar a setListeningUI(false) aquí, porque internamente
      // resetea el texto de estado a "Listo…" y taparía este mensaje de error.
      refreshMicButtonsUI();
      clearAllInterims();
      setStatus('error', msg);
      showToast(msg);
    };

    recognition.onend = function(){
      if (pendingTarget){
        const next = pendingTarget;
        pendingTarget = null;
        beginListening(next.el, next.label);
        return;
      }
      if (wantListening && !userInitiatedStop){
        try { recognition.start(); return; } catch(e){ /* cae a apagar UI */ }
      }
      wantListening = false;
      userInitiatedStop = false;
      if (endedWithError){
        endedWithError = false;
        return; // el mensaje de error se queda visible hasta el siguiente dictado
      }
      setListeningUI(false);
    };
  }

  // Pide acceso al micrófono de forma explícita (en vez de dejar que
  // SpeechRecognition lo intente "en silencio") para poder mostrar un
  // mensaje de error claro si el navegador lo bloquea o no hay micrófono.
  async function ensureMicPermission(){
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
      return { ok: true }; // no podemos verificar aquí; dejamos que SpeechRecognition lo intente
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(t => t.stop()); // solo queríamos el permiso, no grabar nosotros mismos
      return { ok: true };
    } catch(e){
      return { ok: false, error: e };
    }
  }

  async function beginListening(el, label){
    if (!recognition) initRecognition();
    recognition.lang = langSelect.value;

    setStatus(null, 'Pidiendo permiso de micrófono… revisa la parte superior del navegador si no ves nada aquí');

    const perm = await ensureMicPermission();
    if (!perm.ok){
      const name = perm.error && perm.error.name;
      let msg;
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError'){
        msg = 'El panel lateral no puede mostrar el aviso de permiso de micrófono (limitación de Chrome/Edge). Usa el botón "🔑 Conceder permiso de micrófono" de abajo — abre una pestaña normal donde sí se puede conceder.';
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError'){
        msg = 'No se encontró ningún micrófono conectado a esta computadora.';
      } else if (name === 'NotReadableError' || name === 'TrackStartError'){
        msg = 'Otra aplicación está usando el micrófono ahora mismo. Ciérrala e inténtalo de nuevo.';
      } else {
        msg = 'No se pudo acceder al micrófono (' + (name || 'error desconocido') + ').';
      }
      wantListening = false;
      refreshMicButtonsUI();
      setStatus('error', msg);
      showToast(msg);
      return;
    }

    currentTarget = el;
    currentLabel = label;
    wantListening = true;
    userInitiatedStop = false;
    endedWithError = false;
    try {
      recognition.start();
      setListeningUI(true);
    } catch(e){
      wantListening = false;
      const msg = 'No se pudo iniciar el dictado: ' + (e && e.message ? e.message : e);
      refreshMicButtonsUI();
      setStatus('error', msg);
      showToast(msg);
    }
  }

  function requestListen(el, label){
    if (!SpeechRecognitionImpl){
      showToast('Este navegador no soporta dictado por voz aquí.');
      return;
    }
    if (wantListening && currentTarget === el){
      wantListening = false;
      userInitiatedStop = true;
      recognition.stop();
      return;
    }
    if (wantListening){
      pendingTarget = { el: el, label: label };
      userInitiatedStop = true;
      recognition.stop();
      return;
    }
    beginListening(el, label);
  }

  async function copyTextFrom(el, label){
    const text = el.value.trim();
    if (!text){
      showToast(label + ' está vacío');
      return;
    }
    try {
      await navigator.clipboard.writeText(el.value);
    } catch(e){
      el.select();
      document.execCommand('copy');
    }
    showToast(label + ' copiado al portapapeles ✅');
  }

  function flashSlot(slot){
    slot.card.classList.add('flash');
    setTimeout(() => slot.card.classList.remove('flash'), 700);
  }

  // ---------- Eventos: cuadro principal ----------
  transcriptEl.addEventListener('input', updateCounts);
  transcriptEl.addEventListener('keydown', function(e){
    if (e.key === 'Escape') transcriptEl.blur();
  });

  micBtn.addEventListener('click', function(){
    requestListen(transcriptEl, 'el cuadro principal');
  });

  copyBtn.addEventListener('click', function(){
    copyTextFrom(transcriptEl, 'Cuadro principal');
  });

  clearBtn.addEventListener('click', function(){
    if (!transcriptEl.value.trim() || confirm('¿Borrar todo el texto transcrito?')){
      transcriptEl.value = '';
      updateCounts();
      transcriptEl.focus();
    }
  });

  langSelect.addEventListener('change', function(){
    if (recognition) recognition.lang = langSelect.value;
  });

  openPermissionBtn.addEventListener('click', function(){
    if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create){
      chrome.tabs.create({ url: chrome.runtime.getURL('permission.html') });
    } else {
      window.open('permission.html', '_blank');
    }
  });

  // ---------- Eventos: Textos rápidos ----------
  const autoSave = debounce(function(slot){ safeSave(slot.num, slot.el.value); }, 800);

  slots.forEach(slot => {
    const label = 'Texto rápido ' + slot.num;

    slot.el.addEventListener('keydown', function(e){
      if (e.key === 'Escape') slot.el.blur();
    });

    slot.el.addEventListener('input', function(){ autoSave(slot); });

    slot.micBtn.addEventListener('click', function(){
      requestListen(slot.el, label);
    });

    slot.pullBtn.addEventListener('click', function(){
      const text = transcriptEl.value.trim();
      if (!text){
        showToast('El cuadro principal está vacío');
        return;
      }
      appendTextTo(slot.el, text);
      safeSave(slot.num, slot.el.value);
      flashSlot(slot);
      showToast(label + ' actualizado desde el cuadro principal ✅');
    });

    slot.saveBtn.addEventListener('click', function(){
      const ok = safeSave(slot.num, slot.el.value);
      flashSlot(slot);
      showToast(ok ? (label + ' guardado en este navegador 💾') : 'No se pudo guardar: almacenamiento local no disponible aquí');
    });

    slot.clearBtn.addEventListener('click', function(){
      if (!slot.el.value.trim() || confirm('¿Vaciar ' + label.toLowerCase() + '? También se borrará lo guardado.')){
        slot.el.value = '';
        safeSave(slot.num, '');
        slot.el.focus();
      }
    });
  });

  saveAllBtn.addEventListener('click', function(){
    let ok = true;
    slots.forEach(s => { if (!safeSave(s.num, s.el.value)) ok = false; });
    showToast(ok ? 'Todos los Textos rápidos se guardaron en este navegador 💾' : 'No se pudo guardar: almacenamiento local no disponible aquí');
  });

  // ---------- Atajos de teclado dentro del panel: T y 1-5 ----------
  document.addEventListener('keydown', function(e){
    const tag = (e.target && e.target.tagName) || '';
    const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);
    if (isEditable) return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    const key = e.key.toLowerCase();
    if (key === 't'){
      e.preventDefault();
      requestListen(transcriptEl, 'el cuadro principal');
      return;
    }
    if (/^[1-5]$/.test(e.key)){
      e.preventDefault();
      const slot = slots[Number(e.key) - 1];
      copyTextFrom(slot.el, 'Texto rápido ' + slot.num);
      flashSlot(slot);
    }
  });

  if (!SpeechRecognitionImpl){
    unsupportedBox.style.display = 'block';
    micBtn.disabled = true;
    slots.forEach(s => s.micBtn.disabled = true);
    setStatus('error', 'Reconocimiento de voz no disponible en este navegador.');
  }

  updateCounts();
})();
