// Une seule horloge pour le texte et la lumière, même si une image saute.
export function breathe(light, title, hint, finish) {
  const start = performance.now();
  let frame;
  // La fin reste programmée même si le navigateur suspend les images.
  const end = setTimeout(finish, 30000);
  function draw() {
    const elapsed = performance.now() - start;
    if (elapsed >= 30000) return finish();
    const phase = elapsed % 6000;
    const label = phase < 3000 ? "Inspire" : "Expire";
    if (title.textContent !== label) {
      title.textContent = label;
      hint.textContent = "Respiration " + (1 + Math.floor(elapsed / 6000)) + " sur 5";
    }
    const scale = .68 - .32 * Math.cos(Math.PI * phase / 3000);
    light.style.transform = "scale(" + scale + ")";
    frame = requestAnimationFrame(draw);
  }
  draw();
  return () => {
    clearTimeout(end);
    cancelAnimationFrame(frame);
  };
}
