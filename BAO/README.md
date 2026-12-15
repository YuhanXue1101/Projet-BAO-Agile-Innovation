# BAO — Bulbe à Optimisme

Projet étudiant Agile et Innovation mené en Scrum. BAO aide les enfants à nommer une émotion puis propose cinq respirations guidées. Ce prototype utilise HTML5, SVG, CSS3 et des modules JavaScript natifs. Il fonctionne sans compilation, bibliothèque externe, serveur applicatif ni base de données.

## Première utilisation sur Windows

1. Dans Visual Studio Code, ouvrir **Fichier → Ouvrir le dossier** puis sélectionner le dossier BAO contenant index.html.
2. Ouvrir les extensions avec Ctrl+Maj+X. Chercher **Live Server** de Ritwick Dey et installer cette extension si nécessaire.
3. Faire un clic droit sur index.html, puis choisir **Open with Live Server**. Garder VS Code ouvert. Utiliser l’adresse affichée dans le navigateur.
4. Autre possibilité avec Python installé, ouvrir le terminal PowerShell dans BAO et exécuter `python -m http.server 8173 --bind 127.0.0.1`. Ouvrir http://127.0.0.1:8173/ puis arrêter le serveur avec Ctrl+C après le test.
5. Éviter le double-clic sur le fichier HTML. Les navigateurs peuvent bloquer les modules en mode fichier local.

## Essai à la souris ou au doigt

Cliquer sur **Activer BAO**, puis deux fois sur le personnage en moins de 900 ms. Sélectionner **Joie**. La respiration commence automatiquement cinq secondes après le choix. Le bouton **Retour à l’accueil** ramène au choix des émotions. Deux tapes sur BAO le rendorment. Deux nouvelles tapes le réveillent sans repasser par l’activation. Inspirer pendant que le halo grandit et expirer quand il diminue. Après cinq cycles de 3 + 3 secondes, vérifier « Bravo ! » puis revenir à l’accueil. Vérifier aussi qu’un retour en cours d’exercice annule la minuterie.

Le bouton de voix coupe ou réactive les prochaines phrases. Pour les autres émotions, la respiration commence cinq secondes après le geste ou le choix **Passer à la respiration**. Ce bouton permet aussi de tester sur ordinateur. Aucune autorisation de capteur n’est nécessaire à l’accueil.

## Organisation

Le dépôt Git existe dans le dossier parent. Conserver cette arborescence pour les liens de déploiement ci-dessous.

```text
BAO/
├── index.html              accueil et personnage SVG
├── css/style.css           présentation mobile
├── js/
│   ├── app.js              états et transitions
│   ├── emotions.js         choix et scénarios
│   ├── breathing.js        lumière et minuterie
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
| US-03 Colère | À calibrer sur iPhone | Niveau sonore soutenu au micro |
| US-04 Peur | À calibrer sur iPhone | Mouvement sur Z puis pause de 2 s ou appui de secours |
| US-05 Tristesse | À calibrer sur iPhone | Alternance des accélérations sur X |
| US-06 Joie | Implémentée | « Super ! » et invitation à respirer |
| Respiration commune | Implémentée | Halo bleu pendant 30 s, félicitations et retour au choix des émotions par bouton |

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

## Sprint suivant

Lancer les tests simulés depuis BAO avec Node.js et la commande `node tests/gestures.mjs`. Vérifier ensuite les seuils sur le véritable iPhone, notamment le sens de Z et les faux positifs. Pour US-01, le réveil reste tactile.
