// Script classique (pas de module) : BAO s’ouvre aussi par double-clic sur index.html.
(() => {
  // Moteur commun à tous les exercices.
  // Les phases avancent avec des minuteurs (elles continuent même si l'écran ne se redessine plus,
  // par exemple téléphone en poche) ; l'image suit la même horloge avec requestAnimationFrame.
  function breathe({exercise, stage, light, title, hint, cue, finish}) {
    const steps = [];
    let at = 0;
    for (let cycle = 0; cycle < exercise.cycles; cycle++) {
      exercise.phases.forEach((phase, index) => {
        steps.push({phase, index, cycle, at});
        at += phase.ms;
      });
    }
    const draw = exercise.draw(stage);
    const start = performance.now();
    let current = -1, timer, frame, halo = 0;

    function next() {
      current++;
      if (current >= steps.length) {
        stop();
        return finish();
      }
      const step = steps[current];
      const text = typeof step.phase.hint === "function" ? step.phase.hint(step.cycle) : step.phase.hint;
      title.textContent = step.phase.label;
      hint.textContent = text + " · " + (step.cycle + 1) + " sur " + exercise.cycles;
      cue?.(step);
      const due = start + step.at + step.phase.ms;
      timer = setTimeout(next, Math.max(0, due - performance.now()));
    }
    function render() {
      const step = steps[current];
      if (step) {
        const p = Math.min(1, Math.max(0, (performance.now() - start - step.at) / step.phase.ms));
        draw(step, p);
        // Le halo de BAO grandit à l’inspiration et diminue à l’expiration, comme avant.
        const eased = .5 - .5 * Math.cos(Math.PI * p);
        const kind = step.phase.kind;
        halo = kind === "in" ? eased : kind === "out" ? 1 - eased : kind === "rest" ? 0 : halo;
        if (light) light.style.transform = "scale(" + (.36 + .64 * halo) + ")";
      }
      frame = requestAnimationFrame(render);
    }
    function stop() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    }
    next();
    render();
    return stop;
  }

  Object.assign(window.BAO ??= {}, {breathe});
})();
