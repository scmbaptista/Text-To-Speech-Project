(function(){
  "use strict";

  /* Verificação de suporte */
  if(!("speechSynthesis" in window)){
    document.getElementById("statusText").textContent =
      "O teu navegador não suporta a Web Speech API. Experimenta o Chrome ou o Edge.";
    document.getElementById("playBtn").disabled = true;
    return;
  }

  const synth = window.speechSynthesis;
  const els = {
    text:   document.getElementById("textInput"),
    voice:  document.getElementById("voiceSelect"),
    rate:   document.getElementById("rate"),
    pitch:  document.getElementById("pitch"),
    volume: document.getElementById("volume"),
    rateVal:document.getElementById("rateVal"),
    pitchVal:document.getElementById("pitchVal"),
    volVal: document.getElementById("volVal"),
    play:   document.getElementById("playBtn"),
    pause:  document.getElementById("pauseBtn"),
    stop:   document.getElementById("stopBtn"),
    status: document.getElementById("status"),
    statusText: document.getElementById("statusText"),
    reader: document.getElementById("reader"),
    charCount: document.getElementById("charCount"),
    clear:  document.getElementById("clearBtn")
  };

  let voices = [];
  let wordSpans = [];   // [{start, end, el}]
  let speaking = false;
  let paused = false;

  /* ---------- Persistência (localStorage) ---------- */
  const STORE_KEY = "vozfala-prefs";

  function savePrefs(){
    try{
      localStorage.setItem(STORE_KEY, JSON.stringify({
        voice:  els.voice.value,
        rate:   els.rate.value,
        pitch:  els.pitch.value,
        volume: els.volume.value,
        text:   els.text.value
      }));
    }catch(e){ /* armazenamento indisponível */ }
  }

  function loadPrefs(){
    try{
      const p = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if(!p) return;
      if(p.rate   != null) els.rate.value   = p.rate;
      if(p.pitch  != null) els.pitch.value  = p.pitch;
      if(p.volume != null) els.volume.value = p.volume;
      if(p.text) els.text.value = p.text;
      els.voice.dataset.saved = p.voice || "";
      updateOutputs(); updateCount();
    }catch(e){}
  }

  /* ---------- Vozes ---------- */
  function loadVoices(){
    voices = synth.getVoices();
    if(!voices.length) return;

    // Vozes em português primeiro, depois as restantes
    const sorted = [...voices].sort((a,b)=>{
      const ap = a.lang.toLowerCase().startsWith("pt") ? 0 : 1;
      const bp = b.lang.toLowerCase().startsWith("pt") ? 0 : 1;
      return ap - bp || a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name);
    });

    els.voice.innerHTML = "";
    sorted.forEach(v=>{
      const opt = document.createElement("option");
      opt.value = v.name;
      opt.textContent = `${v.name} (${v.lang})`;
      els.voice.appendChild(opt);
    });

    const saved = els.voice.dataset.saved;
    if(saved && sorted.some(v=>v.name === saved)){
      els.voice.value = saved;
    }else{
      const pt = sorted.find(v=>v.lang.toLowerCase().startsWith("pt"));
      if(pt) els.voice.value = pt.name;
    }
  }
  loadVoices();
  synth.onvoiceschanged = loadVoices; // alguns navegadores carregam as vozes de forma assíncrona

  /* ---------- Feedback visual ---------- */
  function buildReader(text){
    els.reader.innerHTML = "";
    els.reader.classList.add("active");
    wordSpans = [];
    const re = /\S+/g;
    let m, last = 0;
    while((m = re.exec(text)) !== null){
      if(m.index > last){
        els.reader.appendChild(document.createTextNode(text.slice(last, m.index)));
      }
      const span = document.createElement("span");
      span.className = "w";
      span.textContent = m[0];
      els.reader.appendChild(span);
      wordSpans.push({ start: m.index, end: m.index + m[0].length, el: span });
      last = m.index + m[0].length;
    }
    if(last < text.length){
      els.reader.appendChild(document.createTextNode(text.slice(last)));
    }
  }

  function highlightAt(charIndex){
    for(const w of wordSpans){
      w.el.classList.remove("now");
      if(w.end <= charIndex) w.el.classList.add("done");
      else w.el.classList.remove("done");
    }
    const current = wordSpans.find(w => charIndex >= w.start && charIndex < w.end)
                 || wordSpans.find(w => charIndex < w.start);
    if(current){
      current.el.classList.add("now");
      current.el.scrollIntoView({ block:"nearest", behavior:"smooth" });
    }
  }

  function clearReader(){
    els.reader.classList.remove("active");
    els.reader.innerHTML = '<span class="placeholder">O texto aparecerá aqui com a palavra atual destacada durante a leitura.</span>';
    wordSpans = [];
  }

  /* ---------- Estado / UI ---------- */
  function setStatus(mode, msg){
    els.status.classList.remove("speaking","paused");
    if(mode) els.status.classList.add(mode);
    els.statusText.textContent = msg;
  }

  function updateButtons(){
    els.play.disabled  = speaking && !paused;
    els.pause.disabled = !speaking;
    els.stop.disabled  = !speaking;
    els.pause.innerHTML = paused ? "▶ Continuar" : "⏸ Pausar";
    els.play.innerHTML  = paused ? "▶ Ouvir" : "▶ Ouvir";
  }

  function updateOutputs(){
    els.rateVal.textContent  = parseFloat(els.rate.value).toFixed(1) + "×";
    els.pitchVal.textContent = parseFloat(els.pitch.value).toFixed(1);
    els.volVal.textContent   = Math.round(els.volume.value * 100) + "%";
  }

  function updateCount(){
    const n = els.text.value.length;
    els.charCount.textContent = n + (n === 1 ? " caractere" : " caracteres");
  }

  /* ---------- Fala ---------- */
  function speak(){
    if(paused){ synth.resume(); paused = false; setStatus("speaking","A falar…"); updateButtons(); return; }

    const text = els.text.value.trim();
    if(!text){
      setStatus(null, "Escreve primeiro algum texto 🙂");
      els.text.focus();
      return;
    }

    synth.cancel(); // garante que não há nada na fila

    const u = new SpeechSynthesisUtterance(text);
    const v = voices.find(v => v.name === els.voice.value);
    if(v) u.voice = v;
    u.rate   = parseFloat(els.rate.value);
    u.pitch  = parseFloat(els.pitch.value);
    u.volume = parseFloat(els.volume.value);

    buildReader(text);

    u.onboundary = (e)=>{
      if(typeof e.charIndex === "number") highlightAt(e.charIndex);
    };
    u.onend = ()=>{
      speaking = false; paused = false;
      wordSpans.forEach(w => { w.el.classList.remove("now"); w.el.classList.add("done"); });
      setStatus(null, "Leitura concluída ✔");
      updateButtons();
    };
    u.onerror = (e)=>{
      if(e.error === "canceled" || e.error === "interrupted") return; // paragem manual
      speaking = false; paused = false;
      setStatus(null, "Ocorreu um erro na leitura.");
      updateButtons();
    };

    speaking = true; paused = false;
    setStatus("speaking","A falar…");
    updateButtons();
    synth.speak(u);
  }

  function pauseResume(){
    if(!speaking) return;
    if(paused){
      synth.resume();
      paused = false;
      setStatus("speaking","A falar…");
    }else{
      synth.pause();
      paused = true;
      setStatus("paused","Em pausa");
    }
    updateButtons();
  }

  function stopAll(){
    synth.cancel();
    speaking = false; paused = false;
    clearReader();
    setStatus(null, "Parado — pronto para falar");
    updateButtons();
  }

  /* ---------- Eventos ---------- */
  els.play.addEventListener("click", speak);
  els.pause.addEventListener("click", pauseResume);
  els.stop.addEventListener("click", stopAll);
  els.clear.addEventListener("click", ()=>{
    els.text.value = "";
    updateCount(); savePrefs(); els.text.focus();
  });
  els.text.addEventListener("input", ()=>{ updateCount(); savePrefs(); });
  [els.voice, els.rate, els.pitch, els.volume].forEach(el =>
    el.addEventListener("change", ()=>{ updateOutputs(); savePrefs(); })
  );
  [els.rate, els.pitch, els.volume].forEach(el =>
    el.addEventListener("input", updateOutputs)
  );

  // Ctrl/Cmd + Enter para ouvir
  els.text.addEventListener("keydown", (e)=>{
    if((e.ctrlKey || e.metaKey) && e.key === "Enter"){ e.preventDefault(); speak(); }
  });

  /* ---------- Arranque ---------- */
  loadPrefs();
  updateOutputs();
  updateCount();
  updateButtons();
})();