# QDirStat

Interface web de [QDirStat](https://github.com/shundhammer/qdirstat) (image [jlesage/qdirstat](https://github.com/jlesage/docker-qdirstat)) pour voir ce qui prend de la place sur le serveur.

## Utilisation

1. Ouvre l'app en **HTTPS** (`https://<ip-du-serveur>:<port>`) et connecte-toi avec l'identifiant choisi à l'installation. Le certificat est auto-signé : accepte l'avertissement du navigateur.
2. Au lancement, choisis le dossier à analyser :
   - `/storage` : tout le disque du serveur
   - `/storage/<dossier runtipi>/app-data` : les données de chaque app
   - `/storage/var/lib/docker` : images et volumes Docker
3. Les dossiers sont triés par taille ; la treemap en bas montre les gros fichiers d'un coup d'œil.

## Sécurité

Le disque est monté en **lecture seule** : QDirStat peut tout lire mais ne peut rien supprimer. Pour faire du ménage, supprime les fichiers en SSH.
