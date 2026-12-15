// Script classique (pas de module) : BAO s’ouvre aussi par double-clic sur index.html.
(() => {
  // Exercices de respiration associés aux quatre émotions de BAO.
  // Chaque exercice décrit ses phases (durée, texte, consigne vocale) et sait se dessiner.
  // En mode poche, les consignes « say » et les sons remplacent l'image : l'enfant n'a pas besoin de regarder.

  const smooth = p => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const pick = (value, cycle) => typeof value === "function" ? value(cycle) : value;

  function paint(svg, markup) {
    svg.innerHTML = markup;
    return selector => svg.querySelector(selector);
  }

  // Colère : la lave monte pendant l'inspiration, le volcan explose à l'expiration.
  function drawVolcano(svg) {
    const $ = paint(svg, `
      <defs><clipPath id="cone"><path d="M18 186L78 78H122L182 186Z"/></clipPath></defs>
      <path class="v-cone" d="M18 186L78 78H122L182 186Z"/>
      <rect class="v-lava" clip-path="url(#cone)" x="0" y="186" width="200" height="140"/>
      <path class="v-rim" d="M78 78H122"/>
      <g class="v-burst">${"<circle r='8'/>".repeat(7)}</g>`);
    const lava = $(".v-lava");
    const drops = [...svg.querySelectorAll(".v-burst circle")];
    return ({phase}, p) => {
      const level = phase.kind === "in" ? smooth(p) : phase.kind === "out" ? 1 - smooth(p) : 0;
      lava.setAttribute("y", 186 - 112 * level);
      drops.forEach((drop, i) => {
        const angle = -Math.PI / 2 + (i - 3) * .38;
        const radius = phase.kind === "out" ? 12 + 80 * Math.sqrt(p) : 0;
        drop.setAttribute("cx", 100 + Math.cos(angle) * radius);
        drop.setAttribute("cy", 74 + Math.sin(angle) * radius + 50 * p * p);
        drop.style.opacity = phase.kind === "out" ? 1 - p : 0;
      });
    };
  }

  // Peur : on suit le contour de la main, un doigt par respiration.
  const FINGERS = [
    {name: "le pouce", of: "du pouce", base: [64, 128], tip: [28, 92]},
    {name: "l’index", of: "de l’index", base: [80, 98], tip: [72, 30]},
    {name: "le majeur", of: "du majeur", base: [100, 94], tip: [100, 20]},
    {name: "l’annulaire", of: "de l’annulaire", base: [120, 98], tip: [128, 32]},
    {name: "le petit doigt", of: "du petit doigt", base: [137, 110], tip: [162, 62]}
  ];
  function drawHand(svg) {
    paint(svg, `
      ${FINGERS.map(f => `<line class="h-finger" x1="${f.base[0]}" y1="${f.base[1]}" x2="${f.tip[0]}" y2="${f.tip[1]}"/>`).join("")}
      <ellipse class="h-palm" cx="100" cy="142" rx="47" ry="45"/>
      <line class="h-trail"/><circle class="dot" r="10"/>`);
    const fingers = [...svg.querySelectorAll(".h-finger")];
    const trail = svg.querySelector(".h-trail");
    const dot = svg.querySelector(".dot");
    return ({phase, cycle}, p) => {
      const finger = FINGERS[cycle % FINGERS.length];
      fingers.forEach((line, i) => {
        line.classList.toggle("active", i === cycle);
        line.classList.toggle("done", i < cycle);
      });
      const at = phase.kind === "in" ? lerp(finger.base, finger.tip, smooth(p)) : lerp(finger.tip, finger.base, smooth(p));
      dot.setAttribute("cx", at[0]);
      dot.setAttribute("cy", at[1]);
      trail.setAttribute("x1", finger.base[0]);
      trail.setAttribute("y1", finger.base[1]);
      trail.setAttribute("x2", at[0]);
      trail.setAttribute("y2", at[1]);
    };
  }

  // Tristesse : un carré de chocolat, un côté pour inspirer, le suivant pour expirer.
  const CORNERS = [[42, 42], [158, 42], [158, 158], [42, 158]];
  function drawChocolate(svg) {
    let squares = "";
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      squares += `<rect class="c-sq" x="${50 + col * 35}" y="${50 + row * 35}" width="30" height="30" rx="4"/>`;
    }
    paint(svg, `<rect class="c-bar" x="42" y="42" width="116" height="116" rx="8"/>${squares}
      <line class="c-side"/><circle class="dot" r="10"/>`);
    const side = svg.querySelector(".c-side");
    const dot = svg.querySelector(".dot");
    return ({cycle, index}, p) => {
      const n = (cycle * 2 + index) % 4;
      const from = CORNERS[n], to = CORNERS[(n + 1) % 4];
      const at = lerp(from, to, p);
      side.setAttribute("x1", from[0]);
      side.setAttribute("y1", from[1]);
      side.setAttribute("x2", at[0]);
      side.setAttribute("y2", at[1]);
      dot.setAttribute("cx", at[0]);
      dot.setAttribute("cy", at[1]);
    };
  }

  // Joie débordante : un grand 8 couché, boucle de gauche pour inspirer, de droite pour expirer.
  const eight = t => [100 + 78 * Math.sin(t), 100 + 84 * Math.sin(t) * Math.cos(t)];
  function loop(from) {
    const points = [];
    for (let k = 0; k <= 60; k++) points.push(eight(from + Math.PI * k / 60).map(v => v.toFixed(1)).join(","));
    return points.join(" ");
  }
  function drawEight(svg) {
    paint(svg, `<polyline class="e-loop left" points="${loop(Math.PI)}"/>
      <polyline class="e-loop right" points="${loop(0)}"/><circle class="dot" r="11"/>`);
    const left = svg.querySelector(".left"), right = svg.querySelector(".right");
    const dot = svg.querySelector(".dot");
    return ({phase}, p) => {
      left.classList.toggle("active", phase.kind === "in");
      right.classList.toggle("active", phase.kind !== "in");
      const at = eight((phase.kind === "in" ? Math.PI : 2 * Math.PI) + Math.PI * p);
      dot.setAttribute("cx", at[0]);
      dot.setAttribute("cy", at[1]);
    };
  }

  const exercises = {
    volcan: {
      id: "volcan", name: "Le volcan", icon: "🌋", cycles: 5, draw: drawVolcano,
      intro: "Inspire fort par le nez en levant les bras : la lave monte. Puis souffle d’un coup par la bouche en baissant les bras : le volcan explose et la colère s’en va !",
      pocketIntro: "On fait le volcan. Écoute bien mon souffle. Quand tu m’entends inspirer, lève les bras et inspire fort par le nez. Quand tu m’entends souffler, baisse les bras et souffle d’un coup par la bouche : boum ! Puis on se repose un peu. On le fait cinq fois.",
      doneText: "Ton volcan a explosé 5 fois. La colère est sortie !",
      phases: [
        {kind: "in", ms: 4500, label: "Inspire fort", hint: "Lève les bras, la lave monte",
          say: c => c === 0 ? "Lève les bras et inspire fort" : "Lève les bras"},
        {kind: "out", ms: 1500, label: "Boum !", hint: "Baisse les bras et souffle d’un coup", say: "Boum !"},
        {kind: "rest", ms: 1500, label: "Calme", hint: "Le volcan se repose", say: ""}
      ]
    },
    main: {
      id: "main", name: "La main", icon: "✋", cycles: 5, draw: drawHand,
      intro: "Ouvre ta main. Avec l’index de l’autre main, monte le long d’un doigt en inspirant, puis redescends doucement en soufflant.",
      pocketIntro: "On fait la main. Pose une main ouverte sur ta jambe. Avec l’index de l’autre main, tu vas toucher chaque doigt. Quand tu m’entends inspirer, glisse vers le bout du doigt et inspire avec moi. Quand tu m’entends souffler, redescends doucement et souffle. On commence par le pouce, et à chaque nouvelle inspiration, tu passes au doigt suivant.",
      doneText: "Tu as fait le tour des 5 doigts. Tu es plus calme.",
      phases: [
        {kind: "in", ms: 3500, label: "Inspire", hint: c => "Monte le long " + FINGERS[c].of,
          say: c => FINGERS[c].name.replace(/^./, l => l.toUpperCase()) + ". Monte et inspire"},
        {kind: "out", ms: 3500, label: "Expire", hint: "Redescends doucement", say: "Redescends, souffle"}
      ]
    },
    chocolat: {
      id: "chocolat", name: "La tablette de chocolat", icon: "🍫", cycles: 4, draw: drawChocolate, ticks: true,
      intro: "Suis un côté du carré de chocolat en inspirant pendant 4 secondes, puis le côté suivant en soufflant aussi lentement.",
      pocketIntro: "On fait la tablette de chocolat. Imagine un carré de chocolat. Avec ton doigt, dessine un côté du carré sur ta jambe pendant que tu inspires, et le côté suivant pendant que tu souffles. Écoute mon souffle : quand j’inspire, tu inspires sur un côté ; quand je souffle, tu souffles sur le côté suivant. Les petits tics comptent les secondes : un, deux, trois, quatre.",
      doneText: "Tu as fait le tour du carré deux fois. Ton cœur est plus doux.",
      phases: [
        {kind: "in", ms: 4000, label: "Inspire", hint: "Suis le côté doucement… 4 secondes",
          say: c => c === 0 ? "Premier côté, inspire doucement" : "Inspire doucement"},
        {kind: "out", ms: 4000, label: "Expire", hint: "Côté suivant, tout lentement",
          say: "Expire lentement"}
      ]
    },
    huit: {
      id: "huit", name: "Le grand huit", icon: "♾️", cycles: 5, draw: drawEight,
      intro: "Ta joie déborde ? Dessine un grand 8 couché avec ton doigt : inspire sur la boucle de gauche, expire sur la boucle de droite.",
      pocketIntro: "On fait le grand huit. Avec ton doigt, dessine un grand 8 couché dans l’air ou sur ta jambe. Quand tu m’entends inspirer, fais la boucle de gauche et inspire. Quand tu m’entends souffler, fais la boucle de droite et souffle. On en fait cinq.",
      doneText: "Tu as dessiné 5 grands huit. Ta joie est toute calme.",
      phases: [
        {kind: "in", ms: 3000, label: "Inspire", hint: "Boucle de gauche",
          say: c => c === 0 ? "Boucle de gauche, inspire" : "Gauche, inspire"},
        {kind: "out", ms: 3000, label: "Expire", hint: "Boucle de droite",
          say: c => c === 0 ? "Boucle de droite, souffle" : "Droite, souffle"}
      ]
    }
  };

  Object.assign(window.BAO ??= {}, {exercises, pick});
})();
