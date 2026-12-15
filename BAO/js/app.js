// Script classique (pas de module) : BAO s’ouvre aussi par double-clic sur index.html.
(() => {
  const {speak, silence} = window.BAO;
  const {emotions} = window.BAO;
  const {breathe} = window.BAO;
  const {pick} = window.BAO;
  const {unlockSound, phaseSound, stopSounds, vibrate} = window.BAO;

  const get = id => document.getElementById(id);
  const actions = get("actions");
  let state = "home";
  let voice = true;
  let pocket = readPocket();
  let current = null;
  let timers = [], tapTimer, faceTimer, stopAnimation, wakeLock, firstTap = -Infinity, generation = 0;

  // BAO mime l’émotion choisie quelques secondes, puis reprend son visage de base.
  const FACE_DURATION = 3500;
  function showFace(id) {
    clearTimeout(faceTimer);
    document.body.dataset.face = id;
    faceTimer = setTimeout(clearFace, FACE_DURATION);
  }
  function clearFace() {
    clearTimeout(faceTimer);
    delete document.body.dataset.face;
  }

  // Minuteurs liés à l’écran courant : tous annulés au changement d’écran.
  function later(action, ms) {
    timers.push(setTimeout(action, ms));
  }
  function every(action, ms) {
    timers.push(setInterval(action, ms));
  }

  // Chaque transition libère les ressources de l’écran précédent.
  function screen(next, title, hint = "") {
    generation++;
    timers.forEach(clearTimeout);
    timers = [];
    stopAnimation?.();
    stopAnimation = null;
    silence();
    stopSounds();
    releaseAwake();
    state = next;
    document.body.classList.toggle("up", !["home", "sleep"].includes(next));
    document.body.classList.toggle("breath", next === "breath");
    document.body.dataset.state = next;
    if (next === "home" || next === "choose") delete document.body.dataset.emotion;
    if (next !== "breath") delete document.body.dataset.exercise;
    if (next !== "prepare") clearFace();
    get("bao").disabled = next === "home";
    get("bao").setAttribute("aria-label", next === "sleep" ? "Réveiller BAO" : "Éteindre BAO");
    get("off").hidden = next === "home" || next === "sleep";
    if (next === "home" || next === "sleep") resetTap();
    get("title").textContent = title;
    get("hint").textContent = hint;
    actions.replaceChildren();
    actions.classList.toggle("grid", next === "choose");
  }
  function button(label, click, style = "") {
    const element = document.createElement("button");
    element.textContent = label;
    element.className = style;
    element.onclick = click;
    actions.append(element);
    return element;
  }

  // Parle, puis lance « then » quand la phrase est finie (ou après un délai de secours).
  function say(text, then) {
    const turn = generation;
    let done = false;
    const go = () => {
      if (done || turn !== generation) return;
      done = true;
      then?.();
    };
    if (voice && text) {
      speak(text, status => {
        if (/terminée|Erreur|Indisponible/.test(status)) go();
      });
    }
    if (then) later(go, voice ? 3000 + text.length * 85 : 6000);
  }

  // ---------- Mode poche : couleurs vives, guidage par la voix, les sons et les vibrations ----------
  function readPocket() {
    try { return localStorage.getItem("bao-poche") === "1"; } catch { return false; }
  }
  function applyPocket() {
    document.body.classList.toggle("poche", pocket);
    const toggle = get("pocket");
    toggle.setAttribute("aria-pressed", String(pocket));
    toggle.textContent = pocket ? "🎒 Poche ✓" : "🎒 Mode poche";
    if (state === "home") get("hint").textContent = homeHint();
  }
  function homeHint() {
    return pocket ? "Mode poche : je te guide avec ma voix et des sons, pas besoin de regarder l’écran." : "Ton petit bulbe à optimisme";
  }
  async function keepAwake() {
    const turn = generation;
    try {
      const lock = await navigator.wakeLock?.request("screen");
      if (turn === generation) wakeLock = lock;
      else lock?.release();
    } catch {}
  }
  function releaseAwake() {
    wakeLock?.release().catch(() => {});
    wakeLock = null;
  }

  // ---------- Parcours ----------
  function home() {
    screen("home", "Bonjour, je suis BAO", homeHint());
    button("Activer BAO", activate);
  }
  function activate() {
    unlockSound();
    // TODO US-01 : demander ici le mouvement lors du clic quand il sera utilisé.
    screen("sleep", "Chut, BAO dort…", "Tape-moi deux fois pour me réveiller.");
    say("Tape-moi deux fois pour me réveiller.");
  }
  // Un minuteur indépendant évite de décaler la respiration au premier appui.
  function resetTap() {
    clearTimeout(tapTimer);
    firstTap = -Infinity;
  }
  get("bao").onclick = () => {
    if (state === "home") return;
    unlockSound();
    const now = performance.now();
    if (now - firstTap > 900) {
      firstTap = now;
      if (state === "sleep") {
        get("hint").textContent = "Encore une fois !";
        tapTimer = setTimeout(() => {
          get("hint").textContent = "Tape-moi deux fois pour me réveiller.";
        }, 900);
      }
      return;
    }
    resetTap();
    if (state === "sleep") choose();
    else home();
  };
  function choose() {
    const greeting = "Bonjour, quelle est ton émotion ?";
    screen("choose", greeting);
    say(pocket ? greeting + " Colère, peur, tristesse ou joie ?" : greeting);
    for (const emotion of emotions) {
      const option = button(emotion.label, () => select(emotion), emotion.id);
      const icon = document.createElement("span");
      icon.textContent = emotion.icon;
      icon.setAttribute("aria-hidden", "true");
      option.prepend(icon);
    }
  }
  function select(emotion) {
    if (state !== "choose") return;
    unlockSound();
    current = emotion;
    document.body.dataset.emotion = emotion.id;
    const message = emotion.message();
    screen("prepare", emotion.title, message);
    showFace(emotion.id);
    say(emotion.title + " ! " + message);
    later(explain, 2600);
  }

  // BAO présente l’exercice (texte + voix), puis compte 3, 2, 1. Le bouton permet de commencer tout de suite.
  function explain() {
    const exercise = current.exercise;
    // À l’écran, la version courte ; en mode poche, la voix lit une version faite pour l’oreille.
    const intro = pocket ? exercise.pocketIntro : exercise.intro;
    get("title").textContent = exercise.icon + " " + exercise.name;
    get("hint").textContent = exercise.intro;
    const go = button("C’est parti !", startBreathing, "go");
    say(pocket ? intro : exercise.name + ". " + intro, () => {
      let left = 3;
      const tick = () => {
        if (left === 0) return startBreathing();
        go.textContent = "C’est parti ! " + left;
        if (pocket) phaseSound("tick", 100);
        left--;
      };
      tick();
      every(tick, 1000);
    });
  }
  function startBreathing() {
    const exercise = current.exercise;
    screen("breath", "");
    document.body.dataset.exercise = exercise.id;
    if (pocket) keepAwake();
    button("Arrêter", choose, "stop");
    stopAnimation = breathe({
      exercise,
      stage: get("stage"),
      light: get("light"),
      title: get("title"),
      hint: get("hint"),
      cue: step => cue(exercise, step),
      finish: () => finish(exercise)
    });
  }
  // Consignes de chaque phase. En mode poche, tout passe par l’oreille (et la vibration si possible).
  function cue(exercise, {phase, cycle}) {
    if (pocket) {
      phaseSound(phase.kind, phase.ms, exercise.ticks);
      if (phase.kind === "in") vibrate(200);
      else if (phase.kind === "out") vibrate([80, 60, 80]);
      say(pick(phase.say, cycle));
    } else if (cycle === 0) {
      say(phase.label);
    }
  }
  function finish(exercise) {
    screen("done", "Bravo !", exercise.doneText);
    say(pocket ? "Bravo ! " + exercise.doneText + " Tape deux fois sur BAO pour l’éteindre." : "Bravo !");
    button("🔁 Encore une fois", startBreathing);
    button("💬 Changer d’émotion", choose, "stop");
  }

  // ---------- Boutons du haut ----------
  function setVoice(on) {
    voice = on;
    if (!voice) silence();
    get("voice").textContent = voice ? "Voix activée" : "Voix coupée";
    get("voice").setAttribute("aria-pressed", String(voice));
  }
  get("voice").onclick = () => setVoice(!voice);
  get("pocket").onclick = () => {
    pocket = !pocket;
    try { localStorage.setItem("bao-poche", pocket ? "1" : "0"); } catch {}
    unlockSound();
    // Le mode poche repose sur la voix : on la rallume.
    if (pocket && !voice) setVoice(true);
    applyPocket();
    if (state !== "breath") say(pocket ? "Mode poche activé. Je te guide avec ma voix et des sons." : "Mode poche désactivé.");
  };
  get("start").onclick = activate;
  window.addEventListener("pagehide", home);
  applyPocket();
})();
