import { speak, silence } from "./voice.js";
import { emotions } from "./emotions.js";
import { breathe } from "./breathing.js";

const get = id => document.getElementById(id);
const actions = get("actions");
let stopInteraction;
let state = "home";
let voice = true;
let timer, countdown, tapTimer, faceTimer, stopAnimation, firstTap = -Infinity;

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
function say(text) {
  if (voice) speak(text);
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
  if (state === "sleep") choose();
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
function select(emotion) {
  if (state !== "choose") return;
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
  if (rocking) {
    guide.className = "direction";
    guide.setAttribute("role", "status");
    actions.append(guide);
  }
  // Alterner au rythme de l’enfant, sans modifier la sensibilité du capteur.
  function guideRocking(value) {
    const side = Math.round(value * 4) % 2 ? "right" : "left";
    guide.hidden = false;
    if (guide.dataset.side === side) return;
    guide.dataset.side = side;
    guide.textContent = side === "left" ? "À gauche" : "À droite";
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
    if (rocking) guideRocking(value);
    else showProgress(value);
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
    guide.hidden = !rocking || !retry.hidden || !guide.dataset.side;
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

  // La respiration commence cinq secondes après la réussite ou le passage manuel.
  const deadline = performance.now() + 5000;
  timer = setTimeout(() => {
    get("title").textContent = "On respire ensemble ?";
    say("On respire ensemble ?");
    function tick() {
      const remaining = Math.ceil((deadline - performance.now()) / 1000);
      if (remaining > 0) get("hint").textContent = "On commence dans " + remaining + "…";
    }
    tick();
    countdown = setInterval(tick, 200);
    timer = setTimeout(startBreathing, Math.max(0, deadline - performance.now()));
  }, 2000);
}
function startBreathing() {
  screen("breath", "");
  stopAnimation = breathe(get("light"), get("title"), get("hint"), () => {
    screen("done", "Bravo !", "Tu as fait cinq respirations.");
    say("Bravo !");
  });
}
get("voice").onclick = event => {
  voice = !voice;
  if (!voice) silence();
  event.currentTarget.textContent = voice ? "Voix activée" : "Voix coupée";
  event.currentTarget.setAttribute("aria-pressed", String(voice));
};
get("back").onclick = choose;
get("start").onclick = activate;
window.addEventListener("pagehide", home);

document.addEventListener("visibilitychange", () => {
  if (document.hidden && state === "interact") sleepQuietly();
});
function sleepQuietly() {
  screen("sleep", "Chut, BAO dort…", "Tape-moi deux fois pour me réveiller.");
}
