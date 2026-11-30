# Notre gestion — téléchargement Windows

**Télécharger Notre gestion pour Windows.** [Ouvrir la page officielle des versions](https://github.com/DominiqueAndrew/notre-gestion-downloads/releases/latest). Elle contient le programme et son fichier de vérification SHA-256.

Cette page affiche toujours la version la plus récente. Si elle n’affiche pas encore de téléchargement, la version Windows n’est pas publiée.

## Premier jour sur le HP

1. Appuyez sur **Windows + R**, tapez `winver`, puis Entrée. Cette version demande Windows 10 ou plus récent. Pour vérifier l’ordinateur, ouvrez **Paramètres → Système → Informations système** et cherchez **Type du système**. Il faut un système 64 bits et un processeur x64.
2. Téléchargez le fichier Windows `.exe` depuis la page officielle ci-dessus et ouvrez-le. L’installateur est configuré pour votre compte Windows, pas pour tous les comptes de l’ordinateur.
3. L’application n’a pas encore de signature d’éditeur reconnue. Windows peut afficher « éditeur inconnu ». Ne désactivez ni SmartScreen ni l’antivirus. Si Windows bloque le fichier ou si vous avez un doute, arrêtez-vous et demandez à Dominique de vérifier le téléchargement.
4. À l’ouverture, créez votre espace de travail réel (ou ouvrez-le si vous l’avez déjà créé). Choisissez une phrase secrète d’au moins 8 caractères. Vos données sont chiffrées sur cet ordinateur et restent accessibles sans Internet.
5. Commencez par une seule journée récente, à partir des notes de la réception. Dans **Regina Home**, choisissez **Saisir le récapitulatif**. Saisissez la date et la source, puis les entrées, départs et encaissements que vous pouvez vérifier. Laissez vide un détail inconnu; tapez `0` seulement si zéro a été confirmé. Relisez le tableau et les rappels **À vérifier**.
6. Créez une sauvegarde chiffrée sur une clé USB avec une phrase dédiée d’au moins 8 caractères. Gardez cette phrase ailleurs que sur la clé. Pour essayer la restauration, choisissez l’espace de test séparé et restaurez-y la copie; ne la restaurez pas dans votre espace réel.

Regina Home et Marc Arthur ont des tableaux séparés. Pour noter une journée de l’institut, choisissez **Marc Arthur → Saisir une journée**; ne mélangez pas les deux activités.

## Consultation familiale et connexion Internet

Le [portail de consultation familiale](https://regina-notre-gestion.dominique-kentsa9.workers.dev) est distinct du logiciel Windows. Il faut un compte autorisé ajouté séparément; chaque compte ne voit que les entreprises qui lui sont accordées et ne peut pas modifier les dossiers. Les adresses des comptes familiaux seront ajoutées séparément.

Pour synchroniser le HP, attendez de recevoir le code privé à usage unique par un moyen privé. Dans l’espace réel, ouvrez **Connexion**, collez le code et choisissez **Associer cet ordinateur**. La synchronisation démarre après cette action et demande Internet. Sans code, vos dossiers restent sur le HP et sont utilisables hors ligne. Le téléchargement public ne contient ni code, ni adresse personnelle, ni clé.

## Essai fictif facultatif

Si vous souhaitez explorer avant de saisir de vraies informations, verrouillez votre espace et choisissez **« Essayer dans un espace de test séparé »**. Créez une phrase d’essai d’au moins 8 caractères et n’utilisez que des noms et montants fictifs. Ce mode ne touche pas à votre espace réel. Une fois l’essai fini, verrouillez-le et choisissez **« Revenir à mon espace réel »**. Chaque version est aussi essayée sous Windows avec des données fictives et une restauration dans un profil vide isolé.

## Recevoir les mises à jour

Si vous avez une version antérieure, fermez Notre gestion et installez la dernière version depuis le lien officiel en haut de cette page. Utilisez le même compte Windows et le même dossier d’installation.

À partir de la version 0.3.1, Notre gestion recherche les nouvelles versions publiques à l’ouverture et au retour d’Internet. Une petite annonce apparaît quand une mise à jour est disponible. Choisissez **Plus tard** pour reporter l’annonce de 24 heures ou **Télécharger** pour ouvrir le téléchargement officiel dans votre navigateur. Vous pouvez terminer votre saisie pendant le téléchargement. Fermez ensuite Notre gestion, ouvrez le fichier téléchargé et suivez les étapes proposées par Windows.

Pour retrouver l’annonce ou lancer une recherche, ouvrez **Réglages et Excel → Rechercher une mise à jour**. La vérification consulte uniquement le catalogue public des versions et fonctionne sans compte familial.

## Fichiers Excel

Dans **Votre espace**, téléchargez le modèle Excel de la bonne entreprise et remplissez-le sans modifier les noms des onglets ou colonnes. Les anciens classeurs `.xls` et les feuilles personnalisées ne sont pas importés automatiquement. L’application montre un aperçu et les problèmes à corriger avant tout enregistrement.

## À propos du test Windows

Chaque candidat est installé sur un ordinateur Windows x64 hébergé par GitHub, puis testé hors ligne avec des données fictives. Le test couvre les deux entreprises, les réservations, versements, récapitulatifs, personnel, modèles Excel, rapports, sauvegardes et restauration. Il ne vérifie pas le HP de votre mère. Le journal public contient un bref compte rendu et deux petites captures avec des données fictives seulement; aucun dossier d’entreprise ni fichier d’essai n’est conservé comme téléchargement.
