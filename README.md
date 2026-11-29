# Vérification Windows de Notre gestion

Ce dépôt public contient l’outil qui installe et exerce un candidat Windows avec des informations inventées. Il ne contient aucun dossier, règlement, nom de client, compte Cloudflare ou secret familial.

Le candidat ne devient publiquement téléchargeable qu’après sa vérification et sa publication comme version définitive. Les versions en vérification sont des brouillons, et leurs fichiers restent inaccessibles au téléchargement public ordinaire.

La vérification emploie l’ordinateur Windows x64 standard hébergé par GitHub. GitHub indique que les ordinateurs standards sont gratuits et sans limite d’usage dans les dépôts publics. Les étapes publient un compte rendu textuel dans le journal et ne sauvegardent pas de fichiers d’essai, de cache ou d’artefact sur GitHub.

Avant chaque vérification, un responsable crée un brouillon GitHub Releases avec le fichier exact `Notre-gestion-0.3.0-Windows-x64.exe` et un tag `v0.3.0`. Il démarre manuellement le workflow **Essai du programme Windows**, qui exige également son SHA-256. Le workflow refuse toute version ou nom de fichier inattendu.

L’essai installe le fichier sur le Windows virtuel, empêche les connexions Internet de l’application, crée des données fictives dans un profil isolé, vérifie les deux tableaux séparés, les montants, les rappels, les rapports et une sauvegarde restaurée dans un second profil. Il conserve des captures des tableaux et un résumé sans données réelles. Il vérifie aussi le nom, la somme SHA-256 et le lancement du programme Windows.

Ce résultat porte sur le Windows virtuel essayé, pas sur l’ordinateur HP de la gestionnaire.
