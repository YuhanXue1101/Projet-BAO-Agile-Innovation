// Script classique (pas de module) : BAO s’ouvre aussi par double-clic sur index.html.
(() => {
  // Repères sonores et vibrations du mode poche. Aucun fichier : tout est synthétisé.
  // Bruit d’inspiration et de souffle doux pour tous les exercices, petits tics = secondes.
  let context;
  const playing = new Set();

  // À appeler pendant un geste (clic, toucher) : Safari bloque le son sinon.
  // Sur iPhone (Safari et aussi Firefox, même moteur), les sons de la page sont coupés
  // par le bouton silencieux. « playback » demande de les jouer comme une musique.
  let micOn = false;
  function playThroughMute() {
    if (micOn) return; // ne pas gêner le micro pendant l’écoute
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch {}
  }
  function unlockSound() {
    try {
      context ??= new (window.AudioContext || window.webkitAudioContext)();
      if (context.state !== "running") context.resume();
    } catch {
      context = null;
    }
    preloadVoices();
  }
  // Le souffle et les tics passent par un « bus » dont on baisse le volume quand BAO parle.
  let breathBus;
  function bus() {
    if (!breathBus) {
      breathBus = context.createGain();
      breathBus.connect(context.destination);
    }
    return breathBus;
  }
  function duck(on) {
    if (!context) return;
    bus().gain.setTargetAtTime(on ? .3 : 1, context.currentTime, .08);
  }

  // ---------- Voix enregistrée de BAO ----------
  // Jouée par le même moteur que le souffle : les deux se superposent, même sur téléphone
  // (la voix de synthèse du téléphone, elle, coupe les sons de la page).
  // Chemin calculé depuis ce script : marche depuis index.html comme depuis tests/sensors.html.
  const FOLDER = new URL("../assets/sounds/voix/", document.currentScript?.src || location.href).href;
  const buffers = {};
  let current = null, element = null;
  const canFetch = location.protocol === "http:" || location.protocol === "https:";
  function load(name) {
    if (!buffers[name]) {
      // L’en-tête évite la page d’avertissement des tunnels VS Code (devtunnels) à la place du mp3.
      buffers[name] = fetch(FOLDER + name + ".mp3", {headers: {"X-Tunnel-Skip-AntiPhishing-Page": "true"}})
        .then(r => {
          if (!r.ok) return Promise.reject(new Error("HTTP " + r.status));
          const type = r.headers.get("content-type") || "";
          if (type.includes("html")) return Promise.reject(new Error("page HTML reçue au lieu du mp3"));
          return r.arrayBuffer();
        })
        .then(data => new Promise((ok, ko) => context.decodeAudioData(data, ok, e => ko(e || new Error("décodage impossible")))));
      buffers[name].catch(() => { delete buffers[name]; });
    }
    return buffers[name];
  }
  // Toutes les phrases (1 Mo environ) sont préparées dès le premier toucher.
  let preloaded = false;
  function preloadVoices() {
    if (preloaded || !canFetch || !context || !window.BAO?.VOIX) return;
    preloaded = true;
    for (const name of new Set(Object.values(window.BAO.VOIX))) load(name).catch(() => {});
  }
  function stopVoice() {
    if (current) {
      current.cancel();
      current = null;
      duck(false);
    }
  }
  // Joue la phrase « name ». Renvoie faux si impossible tout de suite (la voix du téléphone prend le relais).
  // En cas d’échec plus tard, appelle fallback().
  function playVoice(name, status, fallback) {
    unlockSound();
    stopVoice();
    let cancelled = false, node = null;
    const me = {cancel() {
      cancelled = true;
      try { node?.stop(); } catch {}
      if (element && current === me) element.pause();
    }};
    current = me;
    const ended = () => {
      if (cancelled || current !== me) return;
      current = null;
      duck(false);
      status("Lecture terminée");
    };
    const started = () => {
      duck(true);
      status("Lecture en cours");
    };
    status("Lecture demandée");
    // 2e essai : lecteur audio classique (il se mélange aussi avec le souffle).
    function viaElement() {
      if (cancelled || current !== me) return;
      try {
        element ??= new Audio();
        element.src = FOLDER + name + ".mp3";
        element.onended = ended;
        element.onerror = () => {
          if (current !== me || cancelled) return;
          current = null;
          lastError = "lecteur audio : fichier illisible";
          fallback();
        };
        element.play().then(started).catch(error => {
          if (cancelled || current !== me) return;
          current = null;
          lastError = "lecteur audio : " + (error?.name || error);
          fallback();
        });
      } catch (error) {
        current = null;
        lastError = "lecteur audio : " + error;
        fallback();
      }
    }
    if (context && canFetch) {
      load(name).then(buffer => {
        if (cancelled || current !== me) return;
        playThroughMute();
        if (context.state !== "running") context.resume();
        node = context.createBufferSource();
        node.buffer = buffer;
        node.connect(context.destination);
        node.onended = ended;
        node.start();
        started();
      }).catch(error => {
        lastError = "moteur audio : " + (error?.message || error);
        console.warn("BAO • extrait " + name + " :", lastError);
        viaElement();
      });
      return true;
    }
    viaElement();
    return true;
  }
  // Sur iPhone, le lecteur audio classique doit être « débloqué » une fois pendant un toucher.
  let elementReady = false;
  function unlockElement() {
    if (elementReady) return;
    elementReady = true;
    try {
      element ??= new Audio();
      element.muted = true;
      element.src = FOLDER + "v05.mp3";
      element.play().then(() => { element.pause(); element.muted = false; }).catch(() => { element.muted = false; });
    } catch {}
  }
  let lastError = "";
  // Diagnostic : charge tous les extraits et dit combien marchent.
  async function checkVoices() {
    unlockSound();
    const names = [...new Set(Object.values(window.BAO?.VOIX || {}))];
    if (!canFetch) return {total: names.length, ok: 0, erreur: "page ouverte par double-clic : test impossible ici (lecteur audio classique utilisé)"};
    let ok = 0, erreur = "";
    for (const name of names) {
      try { await load(name); ok++; } catch (error) { erreur ||= name + " : " + (error?.message || error); }
    }
    return {total: names.length, ok, erreur, contexte: context?.state};
  }

  // Chaque toucher garde le son débloqué (les mobiles le suspendent facilement).
  document.addEventListener("pointerdown", () => { unlockSound(); unlockElement(); }, {capture: true, passive: true});
  // Haut-parleur de téléphone plus faible : souffle un peu plus fort sur écran tactile.
  const LOUDER = window.matchMedia?.("(pointer: coarse)").matches ? 2.2 : 1;

  function note(type, delay, ms, from, to, peak) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const t = context.currentTime + delay, d = ms / 1000;
    const attack = Math.min(.12, d / 3);
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, t);
    oscillator.frequency.exponentialRampToValueAtTime(to, t + d);
    gain.gain.setValueAtTime(.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + attack);
    gain.gain.setValueAtTime(peak, t + Math.max(attack, d - .25));
    gain.gain.exponentialRampToValueAtTime(.0001, t + d);
    oscillator.connect(gain).connect(bus());
    oscillator.start(t);
    oscillator.stop(t + d + .05);
    playing.add(oscillator);
    oscillator.onended = () => playing.delete(oscillator);
  }

  // Bruit de souffle : un bruit blanc filtré qui enfle (inspiration) ou s’éteint lentement (expiration).
  let noise;
  function breath(inhale, ms) {
    noise ??= (() => {
      const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      return buffer;
    })();
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const soft = context.createBiquadFilter();
    const gain = context.createGain();
    const t = context.currentTime, d = ms / 1000;
    source.buffer = noise;
    source.loop = true;
    // Son doux pour un enfant : petite variation de hauteur, volume bas, aigus coupés.
    filter.type = "bandpass";
    filter.Q.value = .5;
    filter.frequency.setValueAtTime(inhale ? 520 : 680, t);
    filter.frequency.linearRampToValueAtTime(inhale ? 680 : 500, t + d);
    soft.type = "lowpass";
    soft.frequency.value = 1400;
    gain.gain.setValueAtTime(.0001, t);
    if (inhale) {
      gain.gain.linearRampToValueAtTime(.12 * LOUDER, t + d * .6);
      gain.gain.setValueAtTime(.12 * LOUDER, t + d * .8);
      gain.gain.linearRampToValueAtTime(.0001, t + d);
    } else {
      gain.gain.linearRampToValueAtTime(.12 * LOUDER, t + Math.min(.6, d * .2));
      gain.gain.linearRampToValueAtTime(.0001, t + d);
    }
    source.connect(filter).connect(soft).connect(gain).connect(bus());
    source.start(t);
    source.stop(t + d + .05);
    playing.add(source);
    source.onended = () => playing.delete(source);
  }

  function phaseSound(kind, ms, ticks = false) {
    unlockSound();
    if (!context) return;
    playThroughMute();
    const d = Math.max(300, ms - 150);
    // Le même souffle doux pour tous les exercices.
    if (kind === "in") breath(true, d);
    else if (kind === "out") breath(false, d);
    else if (kind === "tick") note("square", 0, 70, 880, 880, .06);
    if (ticks) for (let s = 1; s * 1000 < ms; s++) note("square", s, 45, 1200, 1200, .04);
  }

  function stopSounds() {
    for (const oscillator of playing) {
      try { oscillator.stop(); } catch {}
    }
    playing.clear();
  }

  // Android uniquement : Safari sur iPhone ignore les vibrations web.
  function vibrate(pattern) {
    try { navigator.vibrate?.(pattern); } catch {}
  }

  // Quand le micro écoute (détection, colère), on rend la main au réglage normal de l’iPhone.
  const listen = window.BAO?.startAudio, unlisten = window.BAO?.stopAudio;
  if (listen) window.BAO.startAudio = (...args) => {
    micOn = true;
    try { if (navigator.audioSession) navigator.audioSession.type = "auto"; } catch {}
    return listen(...args);
  };
  if (unlisten) window.BAO.stopAudio = (...args) => {
    micOn = false;
    return unlisten(...args);
  };

  Object.assign(window.BAO ??= {}, {unlockSound, phaseSound, stopSounds, vibrate, playVoice, stopVoice, checkVoices, voiceError: () => lastError});
})();
