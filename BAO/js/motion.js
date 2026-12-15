// Script classique (pas de module) : BAO s’ouvre aussi par double-clic sur index.html.
(() => {
  // Appeler les deux demandes directement depuis le même geste sur iOS.
  let session = 0;
  const listeners = [];
  function stopMotion() {
    session++;
    for (const [type, handler] of listeners) window.removeEventListener(type, handler);
    listeners.length = 0;
  }
  function startMotion(report, data, orientation = true) {
    stopMotion();
    const current = session;
    async function enable(api, type) {
      if (!window.isSecureContext || !api) return report(type, "Indisponible");
      try {
        const explicit = typeof api.requestPermission === "function";
        if (explicit && await api.requestPermission() !== "granted") {
          if (current === session) report(type, "Autorisation refusée");
          return;
        }
        if (current !== session) return;
        report(type, explicit ? "Autorisation accordée" : "Sans demande explicite");
        const handler = event => data(type, event);
        listeners.push([type, handler]);
        window.addEventListener(type, handler);
      } catch (error) {
        if (current === session) report(type, "Accès impossible • " + error.name);
      }
    }
    enable(window.DeviceMotionEvent, "devicemotion");
    if (orientation) enable(window.DeviceOrientationEvent, "deviceorientation");
  }

  Object.assign(window.BAO ??= {}, {startMotion, stopMotion});
})();
