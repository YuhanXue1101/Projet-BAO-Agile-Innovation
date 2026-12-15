// Script classique (pas de module) : BAO s’ouvre aussi par double-clic sur index.html.
(() => {
  const {speak, silence} = window.BAO;
  const {emotions} = window.BAO;
  const {breathe} = window.BAO;
  const {exercises, pick} = window.BAO;
  const {unlockSound, phaseSound, stopSounds, vibrate} = window.BAO;
  const {emotionDetector, startAudio, stopAudio} = window.BAO;

  // Après « calmer BAO », chaque émotion a son exercice de respiration.
  const EXERCISES = {colere: exercises.volcan, peur: exercises.main, tristesse: exercises.chocolat, joie: exercises.huit};

  const get = id => document.getElementById(id);
  const actions = get("actions");
  let stopInteraction;
  let state = "home";
  let voice = true;
  let timer, countdown, tapTimer, faceTimer, stopAnimation, firstTap = -Infinity;
  let pocket = readPocket(), current = null, timers = [], wakeLock, generation = 0;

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

  // Chaque transition libère les ressources de l’écran précédent.
  function screen(next, title, hint = "") {
    generation++;
    timers.forEach(clearTimeout);
    timers = [];
    stopSounds();
    releaseAwake();
    // L’enfant souffle, berce ou respire sans toucher l’écran : on l’empêche de se mettre en veille.
    if (["detect", "interact", "prepare", "breath"].includes(next)) keepAwake();
    if (next !== "breath") delete document.body.dataset.exercise;
    stopInteraction?.();
    stopInteraction = null;
    clearTimeout(timer);
    clearInterval(countdown);
    stopAnimation?.();
    stopAnimation = null;
    silence();
    get("bao").classList.remove("swallow");
    get("bao").style.removeProperty("--inflation");
    state = next;
    document.body.classList.toggle("up", !["home", "sleep"].includes(next));
    document.body.classList.toggle("breath", next === "breath");
    document.body.dataset.state = next;
    if (["home", "sleep", "choose"].includes(next)) {
      delete document.body.dataset.emotion;
      resetTap();
    }
    clearFace();
    get("bao").disabled = next === "home";
    get("bao").setAttribute("aria-label", next === "sleep" ? "Réveiller BAO" : "Rendormir BAO");
    get("off").hidden = next === "home" || next === "sleep";
    get("back").hidden = !["interact", "prepare", "breath", "done"].includes(next);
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
  // Minuteurs liés à l’écran courant : tous annulés au changement d’écran.
  function later(action, ms) {
    timers.push(setTimeout(action, ms));
  }
  function every(action, ms) {
    timers.push(setInterval(action, ms));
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
  function home() {
    screen("home", "Bonjour, je suis BAO", "Ton petit bulbe à optimisme");
    button("Activer BAO", activate);
  }
  function activate() {
    // TODO US-01 : demander ici le mouvement lors du clic quand il sera utilisé.
    sleep();
  }
  function sleep() {
    sleepQuietly();
    say("Tape-moi deux fois pour me réveiller.");
  }
  // Un minuteur indépendant évite de décaler la respiration au premier appui.
  function resetTap() {
    clearTimeout(tapTimer);
    firstTap = -Infinity;
  }
  get("bao").onclick = () => {
    if (state === "home") return;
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
    if (state === "sleep") detect();
    else sleep();
  };
  function choose() {
    const greeting = "Bonjour, quelle est ton émotion ?";
    screen("choose", greeting);
    say(greeting);
    for (const emotion of emotions) {
      const option = button(emotion.label, () => select(emotion), emotion.id);
      const icon = document.createElement("span");
      icon.textContent = emotion.icon;
      icon.setAttribute("aria-hidden", "true");
      option.prepend(icon);
    }
  }
  // ---------- Détection de l’émotion par le souffle, avant le choix ----------
  // Appelée dans le double toucher qui réveille BAO : Safari accepte alors la demande de micro.
  // On évite la voix pendant l’écoute : elle fausserait la mesure du bruit ambiant.
  function detect() {
    screen("detect", "Souffle sur moi", "Montre-moi comment tu te sens en soufflant.");
    unlockSound();
    resetTap(); // le minuteur « Encore une fois ! » du réveil ne doit pas écraser les consignes
    askMotionNow();
    const bar = document.createElement("progress");
    bar.max = 1;
    bar.value = 0;
    bar.setAttribute("aria-label", "Souffle entendu");
    actions.append(bar);
    const retry = button("Réessayer", detect, "secondary");
    retry.hidden = true;
    button("Je choisis moi-même", choose, "secondary");
    const analyse = emotionDetector();
    let active = true, listening = false, told = false;
    function fail(message) {
      if (!active) return;
      active = false;
      stopAudio();
      bar.hidden = true;
      get("hint").textContent = message;
      retry.hidden = false;
    }
    startAudio(status => {
      if (status !== "Autorisation accordée" && status !== "Autorisation en attente") {
        fail("Micro • " + status + ". Choisis ton émotion avec les boutons.");
      }
    }, level => {
      if (!active || !listening) return;
      const result = analyse(level, performance.now());
      if (result.phase === "ecoute") {
        if (!told) get("hint").textContent = "Souffle doucement vers le bas du téléphone.";
        told = true;
        bar.value = result.progress;
        get("bao").style.setProperty("--inflation", 1 + .12 * result.progress);
      } else if (result.phase === "fini") {
        active = false;
        stopAudio();
        console.info("BAO • souffle analysé", result);
        const emotion = emotions.find(e => e.id === result.emotion);
        // Pas de confirmation : on passe directement au geste pour calmer BAO.
        if (emotion) select(emotion);
        else {
          active = true;
          fail("Je n’ai pas bien entendu ton souffle.");
        }
      }
    });
    stopInteraction = () => {
      active = false;
      stopAudio();
    };
    const begin = () => {
      listening = true;
      get("hint").textContent = "Un instant… J’écoute autour de toi.";
    };
    if (voice) say("Souffle sur moi, comme tu te sens.", begin);
    else begin();
    later(() => fail("Je n’ai rien entendu. Tu peux réessayer ou choisir toi-même."), 20000);
  }
  // Sur iPhone, Safari n’autorise les capteurs de mouvement que pendant un toucher.
  // L’émotion est trouvée par le micro, pas par un clic : on demande donc l’autorisation
  // dès le double toucher qui réveille BAO, pour que le câlin et le bercement marchent ensuite.
  function askMotionNow() {
    for (const api of [window.DeviceMotionEvent, window.DeviceOrientationEvent]) {
      if (typeof api?.requestPermission === "function") api.requestPermission().catch(() => {});
    }
  }

  function select(emotion) {
    if (state !== "choose" && state !== "detect") return;
    unlockSound();
    document.body.dataset.emotion = emotion.id;
    if (emotion.run) interact(emotion);
    else prepare("Super !", "Merci de partager ta joie !", emotion.id);
  }

  // Les autorisations sont demandées dans le clic sur l’émotion.
  // Éviter la synthèse vocale pendant l’écoute du micro.
  function interact(emotion) {
    screen("interact", emotion.prompt, "En attente de l’autorisation…");
    showFace(emotion.id);
    const bar = document.createElement("progress");
    bar.max = 1;
    bar.value = 0;
    bar.setAttribute("aria-label", "Progression du geste");
    actions.append(bar);
    const rocking = emotion.id === "tristesse";
    bar.hidden = rocking;
    const guide = document.createElement("div");
    guide.hidden = true;
    // La jauge donne le rythme. Seul le capteur valide le bercement.
    let motionReady = false;
    if (rocking) {
      guide.className = "rocking-guide";
      guide.setAttribute("role", "img");
      guide.setAttribute("aria-label", "Berce BAO de gauche à droite, une seconde par côté.");
      actions.append(guide);
    }
    let active = true, holding = false, frame, timeout, noData;
    let stop = () => {};
    const hint = text => { if (active && !holding) get("hint").textContent = text; };
    function complete() {
      if (active) prepare(emotion.success, "", null);
    }
    function showProgress(value) {
      bar.value = value;
      if (emotion.id === "colere") {
        get("bao").style.setProperty("--inflation", 1 + .12 * value);
      }
    }
    function progress(value) {
      if (!active || holding) return;
      clearTimeout(noData);
      if (value >= 1) return complete();
      if (rocking) {
        if (!motionReady) guide.hidden = false;
        motionReady = true;
      } else showProgress(value);
    }
    function fail(message) {
      if (!active) return;
      clearTimeout(noData);
      clearTimeout(timeout);
      stop();
      guide.hidden = true;
      hint(message);
      retry.hidden = false;
    }
    // Même solution tactile pour les trois gestes, même si le capteur est refusé.
    const hold = button("Ou appuie ici 2 secondes", () => {}, "hold");
    function cancelHold() {
      if (!holding) return;
      holding = false;
      bar.hidden = rocking;
      guide.hidden = !rocking || !retry.hidden || !motionReady;
      cancelAnimationFrame(frame);
      showProgress(0);
    }
    hold.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0 || holding) return;
      hold.setPointerCapture(event.pointerId);
      holding = true;
      guide.hidden = true;
      bar.hidden = false;
      const start = performance.now();
      function tick() {
        if (!active || !holding) return;
        showProgress(Math.min(1, (performance.now() - start) / 2000));
        if (bar.value >= 1) prepare("Merci d’être là !", "", null);
        else frame = requestAnimationFrame(tick);
      }
      tick();
    };
    hold.onpointerup = hold.onpointercancel = hold.onlostpointercapture = cancelHold;
    hold.oncontextmenu = event => event.preventDefault();
    const retry = button("Réessayer", () => interact(emotion), "secondary");
    retry.hidden = true;
    button("Passer à la respiration", () => prepare("Prenons une pause", "", null, false), "secondary");
    stopInteraction = () => {
      active = false;
      clearTimeout(timeout);
      clearTimeout(noData);
      cancelAnimationFrame(frame);
      stop();
    };
    noData = setTimeout(() => fail("Aucune mesure reçue. Vérifie les autorisations."), 12000);
    timeout = setTimeout(() => fail("Faisons une pause. Tu peux réessayer."), 45000);
    stop = emotion.run({hint, progress, fail});
    if (emotion.id !== "colere") say(emotion.prompt);
  }
  function prepare(title, message, face, success = true) {
    screen("prepare", title, message);
    if (face) showFace(face);
    if (success) say(title);
    if (success && document.body.dataset.emotion === "colere") {
      get("bao").classList.add("swallow");
    }
    current = EXERCISES[document.body.dataset.emotion] || exercises.huit;
    // BAO présente ensuite l’exercice qui va avec l’émotion.
    later(explain, 2600);
  }
  // Texte court à l’écran ; en mode poche, la voix lit une version faite pour l’oreille.
  // Départ automatique après la présentation et 3, 2, 1, ou tout de suite avec le bouton.
  function explain() {
    const exercise = current;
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
    const exercise = current || exercises.huit;
    screen("breath", "");
    document.body.dataset.exercise = exercise.id;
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
      // Voix enregistrée + souffle joués ensemble : le souffle baisse pendant que BAO parle.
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
    say(pocket ? "Bravo ! " + exercise.doneText : "Bravo !");
    button("🔁 Encore une fois", startBreathing);
  }
  function setVoice(on) {
    voice = on;
    if (!voice) silence();
    get("voice").textContent = voice ? "Voix activée" : "Voix coupée";
    get("voice").setAttribute("aria-pressed", String(voice));
  }
  get("pocket").onclick = () => {
    pocket = !pocket;
    try { localStorage.setItem("bao-poche", pocket ? "1" : "0"); } catch {}
    unlockSound();
    // Le mode poche repose sur la voix : on la rallume.
    if (pocket && !voice) setVoice(true);
    applyPocket();
    if (!["breath", "interact"].includes(state)) say(pocket ? "Mode poche activé. Je te guide avec ma voix et des sons." : "Mode poche désactivé.");
  };
  get("voice").onclick = () => setVoice(!voice);
  get("back").onclick = choose;
  get("start").onclick = () => { unlockSound(); activate(); };
  window.addEventListener("pagehide", home);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && ["interact", "detect"].includes(state)) sleepQuietly();
  });
  function sleepQuietly() {
    screen("sleep", "Chut, BAO dort…", "Tape-moi deux fois pour me réveiller.");
  }
  applyPocket();
})();
