(function(){
  "use strict";

  /* Support check */
  if(!("speechSynthesis" in window)){
    document.getElementById("statusText").textContent =
      "Your browser does not support the Web Speech API. Try Chrome or Edge.";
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

  /* ---------- Persistence (localStorage) ---------- */
  const STORE_KEY = "vocalize-prefs";

  function savePrefs(){
    try{
      localStorage.setItem(STORE_KEY, JSON.stringify({
        voice:  els.voice.value,
        rate:   els.rate.value,
        pitch:  els.pitch.value,
        volume: els.volume.value,
        text:   els.text.value
      }));
    }catch(e){ /* storage unavailable */ }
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

  /* ---------- Voices ---------- */
  function loadVoices(){
    voices = synth.getVoices();
    if(!voices.length) return;

    // English voices first, then the rest
    const sorted = [...voices].sort((a,b)=>{
      const ae = a.lang.toLowerCase().startsWith("en") ? 0 : 1;
      const be = b.lang.toLowerCase().startsWith("en") ? 0 : 1;
      return ae - be || a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name);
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
      const en = sorted.find(v=>v.lang.toLowerCase().startsWith("en"));
      if(en) els.voice.value = en.name;
    }
  }
  loadVoices();
  synth.onvoiceschanged = loadVoices; // some browsers load voices asynchronously

  /* ---------- Visual feedback ---------- */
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
    els.reader.innerHTML = '<span class="placeholder">The text will appear here with the current word highlighted while reading.</span>';
    wordSpans = [];
  }

  /* ---------- State / UI ---------- */
  function setStatus(mode, msg){
    els.status.classList.remove("speaking","paused");
    if(mode) els.status.classList.add(mode);
    els.statusText.textContent = msg;
  }

  function updateButtons(){
    els.play.disabled  = speaking && !paused;
    els.pause.disabled = !speaking;
    els.stop.disabled  = !speaking;
    els.pause.innerHTML = paused ? "▶ Resume" : "⏸ Pause";
  }

  function updateOutputs(){
    els.rateVal.textContent  = parseFloat(els.rate.value).toFixed(1) + "×";
    els.pitchVal.textContent = parseFloat(els.pitch.value).toFixed(1);
    els.volVal.textContent   = Math.round(els.volume.value * 100) + "%";
  }

  function updateCount(){
    const n = els.text.value.length;
    els.charCount.textContent = n + (n === 1 ? " character" : " characters");
  }

  /* ---------- Speech ---------- */
  function speak(){
    if(paused){ synth.resume(); paused = false; setStatus("speaking","Speaking…"); updateButtons(); return; }

    const text = els.text.value.trim();
    if(!text){
      setStatus(null, "Type some text first 🙂");
      els.text.focus();
      return;
    }

    synth.cancel(); // make sure the queue is empty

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
      setStatus(null, "Reading finished ✔");
      updateButtons();
    };
    u.onerror = (e)=>{
      if(e.error === "canceled" || e.error === "interrupted") return; // manual stop
      speaking = false; paused = false;
      setStatus(null, "An error occurred during playback.");
      updateButtons();
    };

    speaking = true; paused = false;
    setStatus("speaking","Speaking…");
    updateButtons();
    synth.speak(u);
  }

  function pauseResume(){
    if(!speaking) return;
    if(paused){
      synth.resume();
      paused = false;
      setStatus("speaking","Speaking…");
    }else{
      synth.pause();
      paused = true;
      setStatus("paused","Paused");
    }
    updateButtons();
  }

  function stopAll(){
    synth.cancel();
    speaking = false; paused = false;
    clearReader();
    setStatus(null, "Stopped — ready to speak");
    updateButtons();
  }

  /* ---------- Events ---------- */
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

  // Ctrl/Cmd + Enter to listen
  els.text.addEventListener("keydown", (e)=>{
    if((e.ctrlKey || e.metaKey) && e.key === "Enter"){ e.preventDefault(); speak(); }
  });

  /* ---------- Startup ---------- */
  loadPrefs();
  updateOutputs();
  updateCount();
  updateButtons();
})();