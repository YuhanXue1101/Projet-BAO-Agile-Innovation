import { speak, silence } from "./voice.js";
import { emotions } from "./emotions.js";
import { breathe } from "./breathing.js";

const get = id => document.getElementById(id);
const actions = get("actions");
let state = "home";
let voice = true;
let timer, stopAnimation, firstTap;

// Chaque transition libère les ressources de l’écran précédent.
function screen(next, title, hint = "") {
  clearTimeout(timer);
  stopAnimation?.();
  stopAnimation = null;
  silence();
  state = next;
  document.body.classList.toggle("up", !["home", "sleep"].includes(next));
  document.body.classList.toggle("breath", next === "breath");
  get("bao").disabled = next !== "sleep";
  get("home").hidden = next === "home";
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
  screen("sleep", "Chut, BAO dort…", "Touche deux fois BAO pour le réveiller.");
  firstTap = -Infinity;
  say("Touche-moi deux fois pour me réveiller.");
}
get("bao").onclick = () => {
  if (state !== "sleep") return;
  const now = performance.now();
  if (now - firstTap > 900) {
    firstTap = now;
    get("hint").textContent = "Encore une fois !";
    timer = setTimeout(() => get("hint").textContent = "Touche deux fois BAO pour le réveiller.", 900);
    return;
  }
  choose();
};
function choose() {
  const greeting = "Bonjour, quelle est ton émotion ?";
  screen("choose", greeting);
  say(greeting);
  for (const emotion of emotions) {
    button(emotion.icon + " " + emotion.label, () => select(emotion), emotion.id);
  }
}
function select(emotion) {
  if (state !== "choose") return;
  if (emotion.preview) {
    screen("preview", emotion.label + " · Prototype", emotion.preview());
    button("Respirer ensemble", invite);
    button("Changer d’émotion", choose);
    return;
  }
  screen("joy", "Super !", "Merci de partager ta joie !");
  say("Super !");
  timer = setTimeout(invite, 1800);
}
function invite() {
  screen("invite", "On respire ensemble ?", "Suis la lumière bleue pendant 30 secondes.");
  say("On respire ensemble ?");
  button("C’est parti !", () => {
    screen("breath", "");
    stopAnimation = breathe(get("light"), get("title"), get("hint"), () => {
      screen("done", "Bravo !", "Tu as fait cinq respirations.");
      say("Bravo !");
    });
  });
}
get("voice").onclick = event => {
  voice = !voice;
  if (!voice) silence();
  event.currentTarget.textContent = voice ? "Voix activée" : "Voix coupée";
  event.currentTarget.setAttribute("aria-pressed", String(voice));
};
get("start").onclick = activate;
get("home").onclick = home;
window.addEventListener("pagehide", home);
