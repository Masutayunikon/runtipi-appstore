# ARK: Survival Evolved Server

Serveur dédié **ARK: Survival Evolved** basé sur l'image Docker [Hermsi1337/docker-ark-server](https://github.com/Hermsi1337/docker-ark-server), qui s'appuie sur [arkmanager (ark-server-tools)](https://github.com/arkmanager/ark-server-tools).

> ⚠️ ARK: Survival **Evolved** uniquement (pas ARK: Survival Ascended).

## Prérequis

- Architecture **amd64** uniquement
- **8 Go de RAM** minimum (plus avec des mods)
- **~25 Go d'espace disque** pour l'installation de base

## Premier démarrage

Au premier lancement, le serveur complet est téléchargé via SteamCMD : cela peut prendre un long moment. Suis la progression avec :

```bash
docker logs -f ark-server
```

## Ports à ouvrir sur ta box

| Port | Protocole | Usage |
| --- | --- | --- |
| 7777 | UDP | Jeu |
| 7778 | UDP | Socket brut (toujours port du jeu + 1) |
| 27015 | UDP | Query / liste des serveurs Steam |
| 27020 | TCP | RCON (optionnel, à éviter en public) |

## Administration

Les commandes arkmanager s'exécutent avec l'utilisateur `steam` :

```bash
docker exec -u steam ark-server arkmanager status
docker exec -u steam ark-server arkmanager saveworld
docker exec -u steam ark-server arkmanager backup
docker exec -u steam ark-server arkmanager installmods
```

## Fichiers

Toutes les données sont dans `app-data/ark-server/data` :

- `server/` : installation du serveur, sauvegardes du monde et fichiers `.ini` (`server/ShooterGame/Saved/Config/LinuxServer/`)
- `backup/` : sauvegardes arkmanager
- `log/` : journaux
- `arkmanager/` : configuration arkmanager persistée
