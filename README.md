# Notre gestion — téléchargement Windows

**Télécharger Notre gestion pour Windows.** [Ouvrir la page officielle des versions](https://github.com/DominiqueAndrew/notre-gestion-downloads/releases/latest). Elle contient le programme et son fichier de vérification SHA-256.

Cette page affiche toujours la version la plus récente. Si elle n’affiche pas encore de téléchargement, la version Windows n’est pas publiée.

## Premier essai sur le HP

1. Appuyez sur **Windows + R**, tapez `winver`, puis Entrée. Cette version demande Windows 10 ou plus récent. Pour vérifier l’ordinateur, ouvrez **Paramètres → Système → Informations système** et cherchez **Type du système**. Il faut un système 64 bits et un processeur x64.
2. Téléchargez le fichier Windows `.exe` depuis la page officielle ci-dessus et ouvrez-le. L’installateur est configuré pour votre compte Windows, pas pour tous les comptes de l’ordinateur.
3. L’application n’a pas encore de signature d’éditeur reconnue. Windows peut afficher « éditeur inconnu ». Ne désactivez ni SmartScreen ni l’antivirus. Si Windows bloque le fichier ou si vous avez un doute, arrêtez-vous et demandez à Dominique de vérifier le téléchargement.
4. À l’ouverture, choisissez **« Essayer dans un espace de test séparé »**. Créez une phrase secrète d’essai d’au moins 12 caractères, puis utilisez uniquement des noms, séjours, paiements et dépenses fictifs. Regina Home et Marc Arthur ont leurs propres tableaux.
5. Dans **Vos sauvegardes**, créez une sauvegarde chiffrée sur une clé USB et gardez sa phrase secrète ailleurs que sur la clé. Pour essayer sa restauration, restez dans l’espace de test et choisissez cette sauvegarde ici. Ne changez pas vers votre espace réel pour restaurer. Avant sa publication, chaque version est aussi essayée sous Windows avec une restauration dans un profil vide isolé.

Le premier essai fonctionne sans Internet. Les comptes distants de lecture seule ne sont pas encore configurés; cette page ne donne accès à aucun dossier d’entreprise.

## Recevoir les mises à jour

Si vous avez installé la version 0.3.0, fermez Notre gestion et installez la nouvelle version depuis le lien officiel en haut de cette page. Utilisez le même compte Windows et le même dossier d’installation.

À partir de la version 0.3.1, Notre gestion recherche les nouvelles versions publiques à l’ouverture et au retour d’Internet. Une petite annonce apparaît quand une mise à jour est disponible. Choisissez **Plus tard** pour reporter l’annonce de 24 heures ou **Télécharger** pour ouvrir le téléchargement officiel dans votre navigateur. Vous pouvez terminer votre saisie pendant le téléchargement. Fermez ensuite Notre gestion, ouvrez le fichier téléchargé et suivez les étapes proposées par Windows.

Pour retrouver l’annonce ou lancer une recherche, ouvrez **Réglages et Excel → Rechercher une mise à jour**. La vérification consulte uniquement le catalogue public des versions et fonctionne sans compte familial.

## Fichiers Excel

Dans **Votre espace**, téléchargez le modèle Excel de la bonne entreprise et remplissez-le sans modifier les noms des onglets ou colonnes. Les anciens classeurs `.xls` et les feuilles personnalisées ne sont pas importés automatiquement. L’application montre un aperçu et les problèmes à corriger avant tout enregistrement.

## À propos du test Windows

Chaque candidat est installé sur un ordinateur Windows x64 hébergé par GitHub, puis testé hors ligne avec des données fictives. Le test couvre les deux entreprises, les réservations, versements, récapitulatifs, personnel, modèles Excel, rapports, sauvegardes et restauration. Il ne vérifie pas le HP de votre mère. Le journal public contient un bref compte rendu et deux petites captures avec des données fictives seulement; aucun dossier d’entreprise ni fichier d’essai n’est conservé comme téléchargement.
