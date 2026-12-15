# BAO — Bulbe à Optimisme

Projet étudiant Agile et Innovation mené en Scrum. BAO aide les enfants à nommer une émotion puis propose cinq respirations guidées. Ce prototype utilise HTML5, SVG, CSS3 et des scripts JavaScript natifs. Il fonctionne sans compilation, bibliothèque externe, serveur applicatif ni base de données.

## Première utilisation sur Windows

1. Dans Visual Studio Code, ouvrir **Fichier → Ouvrir le dossier** puis sélectionner le dossier BAO contenant index.html.
2. Ouvrir les extensions avec Ctrl+Maj+X. Chercher **Live Server** de Ritwick Dey et installer cette extension si nécessaire.
3. Faire un clic droit sur index.html, puis choisir **Open with Live Server**. Garder VS Code ouvert. Utiliser l’adresse affichée dans le navigateur.
4. Autre possibilité avec Python installé, ouvrir le terminal PowerShell dans BAO et exécuter `python -m http.server 8173 --bind 127.0.0.1`. Ouvrir http://127.0.0.1:8173/ puis arrêter le serveur avec Ctrl+C après le test.
5. Le plus simple : double-cliquer sur index.html. La page principale fonctionne aussi sans serveur (scripts classiques, chargés dans l’ordre par index.html). Le diagnostic des capteurs demande toujours un serveur ou GitHub Pages.

## Essai à la souris ou au doigt

Cliquer sur **Activer BAO**, puis deux fois sur le personnage en moins de 900 ms. Choisir une émotion. BAO mime l’émotion, la nomme, puis présente l’exercice de respiration adapté (texte et voix). L’exercice démarre seul après la présentation et un compte à rebours de 3 secondes, ou tout de suite avec **C’est parti !**. Le bouton **Arrêter** revient au choix des émotions. Taper deux fois sur BAO pour l’éteindre à tout moment après son réveil. À la fin, « Bravo ! » propose **Encore une fois** ou **Changer d’émotion**.

| Émotion | Exercice | Déroulé à l’écran | Durée |
| --- | --- | --- | --- |
| Colère | 🌋 Le volcan | La lave monte (inspirer fort en levant les bras), le volcan explose (souffler d’un coup en baissant les bras), puis une pause calme | 5 × (4,5 + 1,5 + 1,5 s) |
| Peur | ✋ La main | Un point monte le long d’un doigt (inspirer) puis redescend (expirer), du pouce au petit doigt | 5 × (3,5 + 3,5 s) |
| Tristesse | 🍫 La tablette de chocolat | Un point suit un côté du carré (inspirer 4 s) puis le côté suivant (expirer 4 s) | 4 × (4 + 4 s) |
| Joie | ♾️ Le grand huit | Un point suit la boucle gauche d’un 8 couché (inspirer) puis la boucle droite (expirer) : pour canaliser la joie débordante | 5 × (3 + 3 s) |

Les exercices « Fatigue / Ascenseur » et « Agitation » seuls n’ont pas été ajoutés : BAO garde ses quatre émotions.

## Mode poche

Le bouton **🎒 Mode poche** en haut de l’écran active une version utilisable sans regarder l’écran. Le choix est mémorisé sur l’appareil.

- **Couleurs vives** et contrastées, textes et boutons plus gros.
- **Voix** : la voix est rallumée automatiquement. BAO lit une présentation faite pour l’oreille (« pose ta main sur ta jambe… »), puis donne une consigne courte à chaque phase (« L’index. Monte et inspire », « Boum ! »).
- **Sons** : un bruit doux d’inspiration puis de souffle guide chaque respiration, dans tous les exercices ; petits tics pour compter les secondes de la tablette de chocolat.
- **Vibrations** sur Android (Safari sur iPhone ne les gère pas).
- **Écran maintenu allumé** pendant l’exercice quand le navigateur le permet, pour que le guidage ne s’arrête pas.

Les exercices sont adaptés au toucher : la main ouverte posée sur la jambe, le carré ou le 8 dessinés du doigt sur la jambe ou dans l’air.

## Organisation

Le dépôt Git existe dans le dossier parent. Conserver cette arborescence pour les liens de déploiement ci-dessous.

```text
BAO/
├── index.html              accueil et personnage SVG
├── css/style.css           présentation mobile
├── js/
│   ├── app.js              états et transitions
│   ├── emotions.js         choix et scénarios
│   ├── exercises.js        exercices de respiration et leurs dessins
│   ├── breathing.js        moteur commun des exercices
│   ├── sound.js            sons et vibrations du mode poche
│   ├── motion.js           mouvement et orientation
│   ├── audio.js            amplitude du microphone
│   └── voice.js            synthèse vocale
├── assets/
│   ├── images/             réservé aux illustrations
│   └── sounds/             réservé aux sons
├── tests/sensors.html      diagnostic indépendant
├── README.md
└── .gitignore
```

## Suivi du sprint

| Histoire | État | Interaction disponible |
| --- | --- | --- |
| US-01 Réveil | Simulation tactile | Double clic ou double toucher, accueil vocal. Aucune tape physique détectée. |
| US-02 Choix | Implémentée | Quatre boutons colorés |
| US-03 Colère | Écran provisoire | Niveau du micro dans le diagnostic uniquement |
| US-04 Peur | Écran provisoire | Appui de 2 s dans le diagnostic uniquement |
| US-05 Tristesse | Écran provisoire | Mesures brutes dans le diagnostic uniquement |
| US-06 Joie | Implémentée | « Super ! » et invitation à respirer |
| Respirations par émotion | Implémentée | Volcan, main, tablette de chocolat, grand huit ; félicitations, recommencer ou changer d’émotion |
| Mode poche | Implémenté | Couleurs vives, voix, sons, vibrations, écran maintenu allumé |

## Déploiement GitHub Pages après accord de l’équipe

1. Depuis le dossier parent **Projet BAO**, vérifier `git remote -v`, `git branch --show-current` et `git status`. Un distant origin existe déjà. Vérifier son propriétaire et les droits avant tout envoi. Ne pas initialiser un second dépôt.
2. Pour GitHub Free, utiliser un dépôt public. Vérifier que l’équipe accepte de rendre les fichiers et l’historique publics. La publication depuis la racine peut exposer les autres fichiers suivis. Garder la présentation et toute donnée privée hors de la publication.
3. Après validation, préparer uniquement le prototype et contrôler la liste des fichiers avant de valider puis envoyer les changements.

```powershell
git add -- BAO
git diff --cached --name-only
git commit -m "Initialiser le parcours classique de BAO"
git push origin main
```

4. Sur GitHub, ouvrir le dépôt, puis **Settings → Pages → Build and deployment**. Dans **Source**, choisir **Deploy from a branch**. Choisir **main** et **/(root)** puis **Save**.
5. Suivre la publication dans **Actions**. Une fois terminée, retourner dans **Settings → Pages**, activer **Enforce HTTPS** dès que disponible et copier l’adresse du site.
6. Ajouter **BAO/** à cette adresse en conservant la majuscule. Exemple pour un dépôt de projet : `https://compte.github.io/nom-du-depot/BAO/`. Le diagnostic se trouve à `BAO/tests/sensors.html`. La racine seule peut afficher le README du dépôt.
7. Si la page est introuvable, vérifier le chemin, la casse et le résultat du déploiement. Les prochains envois sur main republieront le site.

[Guide officiel GitHub Pages](https://docs.github.com/fr/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Vérification sur iPhone SE et Safari

1. Ouvrir le lien HTTPS complet dans Safari. Le serveur local Windows ne suffit pas nécessairement. Sur l’iPhone, localhost désigne le téléphone et une adresse réseau en HTTP peut bloquer les capteurs.
2. Vérifier chaque émotion en portrait, avec et sans mode poche, volume audible, Safari au premier plan. BAO privilégie une voix enfantine française si disponible, sinon une voix française légèrement plus aiguë. La voix et la lecture automatique dépendent de la configuration du téléphone. Le texte reste visible.
3. Depuis l’accueil, ouvrir **Diagnostic des capteurs**. Toucher **Autoriser et tester**, accepter les demandes puis incliner doucement le téléphone. Vérifier X, Y, Z et la norme en m/s², les vitesses de rotation en °/s et les angles en degrés. Si la gravité est incluse, la norme au repos est voisine de 9,81 m/s².
4. Arrêter le mouvement. Toucher **Tester le micro**, accepter et parler doucement. Le pourcentage RMS indique une amplitude relative, pas des décibels ni une détection du souffle. Arrêter le micro. Aucun enregistrement audio, stockage ou envoi par le prototype. Les mesures s’arrêtent quand la page est masquée.
5. Tester la phrase française puis relâcher le bouton d’appui avant et après deux secondes. L’écran mesure la durée du contact et ne mesure aucune force.
6. En cas de refus, vérifier les autorisations du site dans Safari puis recharger. Une API présente ou une autorisation accordée ne garantit pas des mesures. Une absence de données sur PC est fréquente. Relever modèle, version iOS et résultats sans données personnelles.

[Permissions de mouvement et geste utilisateur sur MDN](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static)

## Sprint suivant

Créer une branche par histoire, par exemple `git switch -c us-04-appui` depuis main à jour. Répartir le mouvement (US-01 et US-05), le micro (US-03) et le contact (US-04). Coordonner les changements communs dans app.js. Chaque scénario devra démarrer son capteur sur un geste explicite et le couper à la sortie. Prévoir un chemin tactile en cas de refus.

Valider d’abord les mesures sur le véritable iPhone. Ensuite seulement, régler les seuils de double tape, de souffle et de bercement, vérifier les faux positifs et intégrer les interactions. Conserver un test manuel du retour à l’accueil pour chaque branche.
