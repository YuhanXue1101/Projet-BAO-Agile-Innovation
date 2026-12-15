// Script classique (pas de module) : BAO s’ouvre aussi par double-clic sur index.html.
(() => {
  let context, stream, frame;
  function stopAudio() {
    cancelAnimationFrame(frame);
    stream?.getTracks().forEach(track => track.stop());
    context?.close();
    stream = context = null;
  }
  async function startAudio(report, level) {
    stopAudio();
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!window.isSecureContext || !Audio || !navigator.mediaDevices?.getUserMedia) {
      return report("Indisponible");
    }
    let local;
    try {
      local = context = new Audio();
      const ready = local.resume();
      ready.catch(() => {}); // La demande de micro peut rester ouverte.
      report("Autorisation en attente");
      const input = await navigator.mediaDevices.getUserMedia({ audio:true });
      if (context !== local) return input.getTracks().forEach(track => track.stop());
      stream = input;
      await ready;
      if (context !== local) return;
      const analyser = local.createAnalyser();
      local.createMediaStreamSource(stream).connect(analyser);
      report("Autorisation accordée");
      // Tampon réutilisé localement, sans enregistrement ni sortie sonore.
      const samples = new Float32Array(analyser.fftSize);
      function measure() {
        analyser.getFloatTimeDomainData(samples);
        let sum = 0;
        for (const value of samples) sum += value * value;
        level(Math.sqrt(sum / samples.length));
        if (context === local) frame = requestAnimationFrame(measure);
      }
      measure();
    } catch (error) {
      if (local !== context && local) return;
      stopAudio();
      report(error.name === "NotAllowedError" ? "Autorisation refusée ou bloquée" : "Indisponible • " + error.name);
    }
  }

  Object.assign(window.BAO ??= {}, {startAudio, stopAudio});
})();
