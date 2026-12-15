// Chaque fonction pourra accueillir son propre détecteur.
function anger() {
  // TODO US-03 : mesurer le souffle puis animer BAO.
  return "Le souffle n’est pas encore détecté.";
}
function fear() {
  // TODO US-04 : intégrer l’appui de deux secondes du diagnostic.
  return "Le câlin par appui long est en préparation.";
}
function sadness() {
  // TODO US-05 : reconnaître le bercement avec les capteurs de mouvement.
  return "Le bercement n’est pas encore détecté.";
}
export const emotions = [
  {id:"colere", label:"Colère", icon:"😠", preview:anger},
  {id:"peur", label:"Peur", icon:"😟", preview:fear},
  {id:"tristesse", label:"Tristesse", icon:"😢", preview:sadness},
  {id:"joie", label:"Joie", icon:"😊"}
];
