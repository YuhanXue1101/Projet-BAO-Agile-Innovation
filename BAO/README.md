# BAO — Bulbe à Optimisme

Projet étudiant Agile et Innovation mené en Scrum. BAO aide les enfants à nommer une émotion puis propose cinq respirations guidées. Ce prototype utilise HTML5, SVG, CSS3 et des scripts JavaScript natifs. Il fonctionne sans compilation, bibliothèque externe, serveur applicatif ni base de données.

## Première utilisation sur Windows

1. Dans Visual Studio Code, ouvrir **Fichier → Ouvrir le dossier** puis sélectionner le dossier BAO contenant index.html.
2. Ouvrir les extensions avec Ctrl+Maj+X. Chercher **Live Server** de Ritwick Dey et installer cette extension si nécessaire.
3. Faire un clic droit sur index.html, puis choisir **Open with Live Server**. Garder VS Code ouvert. Utiliser l’adresse affichée dans le navigateur.
4. Autre possibilité avec Python installé, ouvrir le terminal PowerShell dans BAO et exécuter `python -m http.server 8173 --bind 127.0.0.1`. Ouvrir http://127.0.0.1:8173/ puis arrêter le serveur avec Ctrl+C après le test.
5. Le plus simple : double-cliquer sur index.html. Les scripts sont classiques (pas de modules) et chargés dans l’ordre par index.html, donc la page marche aussi sans serveur. Les capteurs de l’iPhone demandent toujours le lien HTTPS de GitHub Pages.

## Essai à la souris ou au doigt

Cliquer sur **Activer BAO**, puis deux fois sur le personnage en moins de 900 ms. Sélectionner une émotion. Pour la colère, la peur et la tristesse, l’enfant calme d’abord BAO par un geste (voir « Essais des gestes »). Ensuite BAO présente l’exercice de respiration de l’émotion, puis le lance après 3, 2, 1 ou tout de suite avec **C’est parti !**. Le bouton **Retour à l’accueil** ramène au choix des émotions. Deux tapes sur BAO le rendorment. Deux nouvelles tapes le réveillent sans repasser par l’activation. Inspirer pendant que le halo grandit et expirer quand il diminue, en suivant le dessin sous BAO. À la fin, vérifier « Bravo ! » puis **Encore une fois** ou **Retour à l’accueil**. Vérifier aussi qu’un retour en cours d’exercice annule la minuterie.

Le bouton de voix coupe ou réactive les prochaines phrases. Pour les autres émotions, la respiration commence cinq secondes après le geste ou le choix **Passer à la respiration**. Ce bouton permet aussi de tester sur ordinateur. Aucune autorisation de capteur n’est nécessaire à l’accueil.

## Parcours

1. **Réveil** : Activer BAO, puis deux tapes sur BAO.
2. **Détection par le souffle** : « Souffle sur moi ». BAO écoute le souffle, reconnaît l’émotion et passe directement à l’étape 3. **Je choisis moi-même** (quatre boutons) reste visible pendant l’écoute. Sans micro ou sans souffle entendu : **Réessayer** ou les quatre boutons. Le double toucher du réveil demande aussi l’autorisation des capteurs de mouvement, car Safari l’exige pendant un toucher.
3. **Calmer BAO** (gestes détectés par les capteurs, appui de 2 s en secours, ou « Passer à la respiration ») : colère → souffler, peur → câlin, tristesse → bercer. La joie passe directement à l’étape 4.
4. **Respiration de l’émotion** :

| Émotion | Exercice | Déroulé | Durée |
| --- | --- | --- | --- |
| Colère | 🌋 Le volcan | La lave monte (inspirer fort en levant les bras), le volcan explose (souffler d’un coup), pause | 5 × (4,5 + 1,5 + 1,5 s) |
| Peur | ✋ La main | Monter le long d’un doigt en inspirant, redescendre en expirant, du pouce au petit doigt | 5 × (3,5 + 3,5 s) |
| Tristesse | 🍫 La tablette de chocolat | Un côté du carré en inspirant 4 s, le suivant en expirant 4 s | 4 × (4 + 4 s) |
| Joie | ♾️ Le grand huit | Boucle gauche d’un 8 couché en inspirant, boucle droite en expirant | 5 × (3 + 3 s) |

5. **Bravo** : Encore une fois ou Retour à l’accueil.

## Mode poche

Le bouton **🎒 Mode poche** active une version utilisable sans regarder l’écran (choix mémorisé sur l’appareil) : couleurs vives, voix rallumée, présentation lue pour l’oreille, consigne courte à chaque phase, bruit doux d’inspiration puis de souffle, tics pour compter les secondes du chocolat, vibrations sur Android. L’écran reste allumé pendant tout le parcours si le navigateur le permet.

## Voix de BAO

BAO parle avec des **phrases enregistrées** (assets/sounds/voix/, 47 fichiers mp3, environ 1 Mo), jouées par le même moteur audio que le souffle. Sur téléphone, la voix de synthèse du système coupait les sons de la page : avec les phrases enregistrées, la voix et le souffle se superposent, et le souffle baisse automatiquement (30 %) pendant que BAO parle. La voix est aussi la même sur tous les appareils.

- Avec serveur (Live Server, GitHub Pages) : les phrases sont préchargées au premier toucher.
- Ouverture par double-clic : lecteur audio classique.
- Phrase absente ou fichier introuvable : voix de synthèse du téléphone (féminine si possible).

js/voix-liste.js associe chaque texte exact à son fichier. **Si une phrase change dans le code, il faut régénérer son fichier**, sinon c’est la voix du téléphone qui la dit. Voix : Siwis, synthèse neuronale Piper (piper-tts), légèrement plus aiguë (×1,12), d’après le jeu de données SIWIS (University of Edinburgh), licence CC BY 4.0.

## Organisation

Le dépôt Git existe dans le dossier parent. Conserver cette arborescence pour les liens de déploiement ci-dessous.

```text
BAO/
├── index.html              accueil et personnage SVG
├── css/style.css           présentation mobile
├── js/
│   ├── app.js              états et transitions
│   ├── emotions.js         choix et scénarios
│   ├── detection.js        émotion proposée d’après le souffle
│   ├── breathing.js        moteur commun des exercices
│   ├── exercises.js        exercices de respiration et leurs dessins
│   ├── sound.js            sons et vibrations du mode poche
│   ├── motion.js           mouvement et orientation
│   ├── audio.js            amplitude du microphone
│   ├── voice.js            voix (phrases enregistrées, sinon synthèse)
│   └── voix-liste.js       texte → fichier des phrases enregistrées
├── assets/
│   ├── images/             réservé aux illustrations
│   └── sounds/voix/        phrases enregistrées de BAO (mp3)
├── tests/sensors.html      diagnostic indépendant
├── README.md
├── AMELIORATIONS.md       pistes pour plus tard (brouillon)
└── .gitignore
```

## Suivi du sprint

| Histoire | État | Interaction disponible |
| --- | --- | --- |
| US-01 Réveil | Simulation tactile | Double clic ou double toucher, accueil vocal. Aucune tape physique détectée. |
| US-02 Choix | Implémentée | Quatre boutons colorés |
| US-03 Colère | À calibrer sur iPhone | Niveau sonore soutenu au micro |
| US-04 Peur | À calibrer sur iPhone | Mouvement sur Z puis pause de 2 s ou appui de secours |
| US-05 Tristesse | À calibrer sur iPhone | Alternance des accélérations sur X |
| US-06 Joie | Implémentée | « Super ! » et invitation à respirer |
| Respiration par émotion | Implémentée | Volcan, main, tablette de chocolat, grand huit ; halo et dessin, félicitations, recommencer ou retour |
| Mode poche | Implémenté | Couleurs vives, voix, souffle doux, vibrations, écran maintenu allumé |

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
2. Vérifier le parcours Joie en portrait, volume audible, Safari au premier plan. BAO privilégie une voix enfantine française si disponible, sinon une voix française légèrement plus aiguë. La voix et la lecture automatique dépendent de la configuration du téléphone. Le texte reste visible.
3. Depuis l’accueil, ouvrir **Diagnostic des capteurs**. Toucher **Autoriser et tester**, accepter les demandes puis incliner doucement le téléphone. Vérifier X, Y, Z et la norme en m/s², les vitesses de rotation en °/s et les angles en degrés. Si la gravité est incluse, la norme au repos est voisine de 9,81 m/s².
4. Arrêter le mouvement. Toucher **Tester le micro**, accepter et parler doucement. Le pourcentage RMS indique une amplitude relative, pas des décibels ni une détection du souffle. Arrêter le micro. Aucun enregistrement audio, stockage ou envoi par le prototype. Les mesures s’arrêtent quand la page est masquée.
5. Tester la phrase française puis relâcher le bouton d’appui avant et après deux secondes. L’écran mesure la durée du contact et ne mesure aucune force.
6. En cas de refus, vérifier les autorisations du site dans Safari puis recharger. Une API présente ou une autorisation accordée ne garantit pas des mesures. Une absence de données sur PC est fréquente. Relever modèle, version iOS et résultats sans données personnelles.

[Permissions de mouvement et geste utilisateur sur MDN](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static)

## Essais des gestes sur iPhone SE

Choisir une émotion et accepter la demande de Safari. Tenir le téléphone en portrait, écran vers soi. Un retour, une mise en veille, le passage en arrière-plan ou la fin du geste coupe les mesures. Après 45 secondes sans réussite, utiliser **Réessayer**. Aucun son n’est enregistré ou envoyé.

- **Colère** — attendre la consigne après 0,7 s de mesure du bruit ambiant. Souffler doucement vers le bas du téléphone pendant environ une seconde. Une voix ou du vent peuvent aussi dépasser le seuil de 0,65 s. La mesure ne reconnaît pas la nature du son.
- **Tristesse** — bercer le téléphone de gauche à droite. Garder un rythme souple, environ une demi-seconde à une seconde par côté. Suivre le repère vert qui traverse la jauge en une seconde par côté. Le repère donne le rythme indépendamment du téléphone. Le capteur valide quatre impulsions alternées (seuil de 0,68 m/s², intervalle minimal de 0,28 s). Une pause de plus de 2,2 s remet le compteur à zéro. Des secousses répétées peuvent également déclencher ce détecteur. L’accélération ne donne pas une position exacte.
- **Peur** — partir les bras légèrement écartés du corps, rapprocher le téléphone de la poitrine et rester calme deux secondes. L’axe Z doit montrer une accélération puis un freinage. Ce geste ne prouve ni le contact ni la pression.

**Secours pour la colère, la tristesse et la peur** — maintenir « Ou appuie ici 2 secondes » jusqu’au remplissage de la barre, même si le capteur est refusé. Relâcher avant la fin annule l’appui. BAO remercie l’enfant puis lance la respiration après cinq secondes.

## Détection de l’émotion par le souffle (à calibrer)

Le micro ne donne qu’un niveau sonore, pas la nature du son. js/detection.js mesure d’abord 0,7 s de bruit ambiant, puis le souffle : durée, nombre d’à-coups, force (niveau moyen divisé par le seuil) et tremblement (variation d’une mesure à l’autre). Règles actuelles, dans cet ordre :

| Émotion proposée | Souffle |
| --- | --- |
| Colère | fort (≥ 3,5 × le seuil) et saccadé (≥ 2 à-coups) ou court (< 1,5 s) |
| Peur | qui tremble (tremblement ≥ 0,15) |
| Tristesse | long (≥ 2 s) et faible (< 2,5 × le seuil) |
| Joie | tous les autres cas : léger et régulier (pas de geste, respiration directe) |

Ces seuils sont des valeurs de départ, validées seulement sur des souffles simulés (`node tests/detection.mjs`). Les régler avec **Diagnostic des capteurs → Souffle → émotion** sur le vrai iPhone : souffler plusieurs fois chaque type de souffle, noter les mesures, puis ajuster SEUILS dans js/detection.js. La mesure se trompera parfois : le choix manuel reste possible pendant l’écoute.

## Sprint suivant

Lancer les tests simulés depuis BAO avec Node.js et la commande `node tests/gestures.mjs` et `node tests/detection.mjs`. Vérifier ensuite les seuils sur le véritable iPhone, notamment le sens de Z et les faux positifs. Pour US-01, le réveil reste tactile.
