---
title: "Deez’Nalyzer : analyse musicale par le son"
description: "Une application web Django et Vue qui transforme les extraits Deezer en représentations audio MERT, pour explorer des morceaux en 3D et prédire leurs genres."
---

# Deez’Nalyzer : voir comment les morceaux se ressemblent

Deux chansons peuvent avoir la même étiquette de genre et ne pas se ressembler du tout. Nous voulions les comparer par leur son, et voir le résultat comme une carte. C’était notre projet d’apprentissage automatique à l’INSA Rouen, à l’automne 2024, à trois.

On donne une playlist à Deez'Nalyzer. Il télécharge les extraits de 30 secondes que Deezer propose, et transforme chacun en une liste de nombres avec [MERT](https://huggingface.co/m-a-p/MERT-v1-330M), un modèle déjà entraîné sur de la musique. L’idée est que des morceaux qui sonnent pareil obtiennent des nombres proches. On peut ensuite faire tourner la carte en 3D, demander les voisins d’un morceau, ou laisser le programme deviner un genre.

## Ça a commencé avec Spotify

Les deux premiers mois du projet parlent de Spotify. Quelqu’un de l’équipe a écrit un outil pour collecter des morceaux, et s’est battu avec la limite du nombre de requêtes. J’ai construit une première interface sur ces données, avec une connexion Spotify.

En novembre, la troisième personne de l’équipe a ajouté le modèle audio. Nous n’avions plus besoin des nombres calculés par Spotify, seulement du son lui-même. Début décembre, j’ai fait passer l’application à Deezer, et supprimé la partie Spotify.

## Ma part

J’ai écrit la plus grande partie de l’application : le serveur en Python avec Django, l’interface avec Vue, les vues 3D, la file qui télécharge et analyse les morceaux, la prédiction de genre et les images Docker. En décembre, j’ai jeté ma première interface, faite de simples pages HTML, pour recommencer avec Vue. Pour la seule journée du 9 décembre, j’ai fait plus de trente commits.

Les deux autres membres de l’équipe ont écrit les outils de collecte, l’analyse audio et sa version pour carte graphique, huit fois plus rapide d’après le commit, et la première recherche de morceaux similaires.

## Ce que la carte ne dit pas

Le modèle audio donne beaucoup de nombres par morceau, et un écran en montre trois. PCA et UMAP sont deux façons de les réduire, et elles ne dessinent pas la même carte. Nous avons gardé les deux, avec un graphique qui montre combien d’information les trois axes de la PCA conservent. Deux points proches à l’écran ne sont pas toujours proches en réalité.

La prédiction de genre a besoin de beaucoup de morceaux pour apprendre, et un morceau peut avoir plusieurs genres. Avec moins de cinq morceaux, le programme refuse de s’entraîner. Avec à peine plus, il ne faut pas en attendre grand-chose.

« Compose » est un nom trompeur que nous avons gardé : la fonction trouve des morceaux similaires et ne crée pas de musique. L’étape qui mélange les couches du modèle audio utilise des poids aléatoires, tirés à chaque démarrage : nous ne l’avons jamais entraînée. Il ne faut donc pas comparer les nombres de deux exécutions différentes. Le modèle est aussi lourd, et lent sans carte graphique.

## Pour aller plus loin

- [Code source et instructions](https://github.com/AlixANNERAUD/deez_nalyzer), sous licence MIT. C’est un projet étudiant, sans lien avec Deezer.
