import { speak, silence } from "./voice.js";
import { emotions } from "./emotions.js";
import { breathe } from "./breathing.js";

const get = id => document.getElementById(id);
const actions = get("actions");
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
  clearTimeout(timer);
  clearInterval(countdown);
  stopAnimation?.();
  stopAnimation = null;
  silence();
  state = next;
  document.body.classList.toggle("up", !["home", "sleep"].includes(next));
  document.body.classList.toggle("breath", next === "breath");
  document.body.dataset.state = next;
  if (["home", "sleep", "choose"].includes(next)) {
    delete document.body.dataset.emotion;
    resetTap();
  }
  if (next !== "prepare") clearFace();
  get("bao").disabled = next === "home";
  get("bao").setAttribute("aria-label", next === "sleep" ? "Réveiller BAO" : "Rendormir BAO");
  get("off").hidden = next === "home" || next === "sleep";
  get("back").hidden = !["prepare", "breath", "done"].includes(next);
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
  const title = emotion.preview ? emotion.label : "Super !";
  screen("prepare", title, emotion.preview ? emotion.preview() : "Merci de partager ta joie !");
  showFace(emotion.id);
  if (!emotion.preview) say(title);

  // L’invitation fait partie des cinq secondes qui suivent le choix.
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
