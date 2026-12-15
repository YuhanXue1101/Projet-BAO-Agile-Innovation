// Script classique (pas de module) : BAO s’ouvre aussi par double-clic sur index.html.
(() => {
  const {exercises} = window.BAO;

  // Chaque fonction pourra accueillir son propre détecteur.
  function anger() {
    // TODO US-03 : mesurer le souffle puis animer BAO.
    return "C’est normal d’être en colère. On va la faire sortir !";
  }
  function fear() {
    // TODO US-04 : intégrer l’appui de deux secondes du diagnostic.
    return "Je suis là avec toi. On va se calmer ensemble.";
  }
  function sadness() {
    // TODO US-05 : reconnaître le bercement avec les capteurs de mouvement.
    return "Tu as le droit d’être triste. On va apaiser ton cœur.";
  }
  function joy() {
    return "Merci de partager ta joie !";
  }
  const emotions = [
    {id:"colere", label:"Colère", icon:"😠", title:"Tu es en colère", message:anger, exercise:exercises.volcan},
    {id:"peur", label:"Peur", icon:"😟", title:"Tu as peur", message:fear, exercise:exercises.main},
    {id:"tristesse", label:"Tristesse", icon:"😢", title:"Tu es triste", message:sadness, exercise:exercises.chocolat},
    {id:"joie", label:"Joie", icon:"😊", title:"Super !", message:joy, exercise:exercises.huit}
  ];

  Object.assign(window.BAO ??= {}, {emotions});
})();
