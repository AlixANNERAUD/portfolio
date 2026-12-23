---
title: "Prédire la dansabilité d’un titre Spotify"
description: "Projet d’équipe en science des données qui modélise la dansabilité Spotify par régression linéaire multiple sur 160 000 titres, puis teste le modèle via l’API."
---

# Expliquer le score de dansabilité de Spotify par la régression linéaire

Notre rapport s’ouvre sur une question : quel est le lien entre l’analyse de données et une soirée réussie ? Nous organisions des soirées étudiantes, et faire la playlist à la main prenait du temps. En 2023, pour un cours d’introduction à la science des données, notre équipe de trois a donc cherché ce qui rend un titre dansable.

Nous sommes partis de 169 909 titres sortis entre 1921 et 2020, avec les valeurs que Spotify calcule pour chacun : l’énergie, le tempo, le caractère acoustique, et la dansabilité elle-même. C’est là que ça coince. Le modèle n’apprend pas ce qui fait danser les gens. Il apprend à imiter un score que Spotify donne déjà.

## Une matrice de 231 Go

Le modèle est une régression linéaire multiple. Pour trouver les titres qui la déforment, on calcule leur levier, et la formule du cours passe par une matrice avec une ligne et une colonne par titre. Avec 169 909 titres et 8 octets par nombre, il faut 231 Go.

Nous avons donc découpé les données en blocs de 1 000 titres, et la plus grande matrice est descendue à 8 Mo. En contrepartie, chaque titre n’est comparé qu’aux autres titres de son bloc. Le rapport dit que le résultat peut être imprécis. Notre code construit d’ailleurs chaque matrice en entier, puis n’en garde que la diagonale.

## De 0,49 à 0,65

Le commit du 7 juin à 15 h 26 annonce « Regression enfin fonctionnelle ». Celui de 0 h 38, la nuit suivante, dit « I have no words for this commit ».

Le premier modèle expliquait environ la moitié de la variance : un R² de 0,49. Nous avons retiré quatre tonalités qui n’apportaient rien, et il n’a pas bougé. Puis nous avons retiré les valeurs aberrantes, et il est monté à 0,65.

Sauf que notre seuil d’aberration était la valeur que 20 % des titres dépassent. Nous avons donc retiré 33 982 titres, justement ceux qui tiraient le plus sur le modèle, puis mesuré de nouveau sur ceux qui restaient. Le résultat inverse aurait été surprenant. Aucun titre n’a été mis de côté pour un test.

## Dix-huit titres

À la fin, le notebook cherche 18 titres sur Spotify, de Katy Perry à Liszt, prédit leur dansabilité et la compare au score de Spotify. L’écart moyen est de 5,7 points sur 100. « Bohemian Rhapsody » est à 1 point, « Riptide » à 12. Le modèle est trop bas pour 12 titres sur 18.

Le programme garde le premier résultat de chaque recherche. Nous avons demandé la Rhapsodie hongroise n° 2 de Liszt, et obtenu la n° 11.

## Les mauvaises colonnes

Le rapport conclut aussi que les titres explicites sont plus populaires. Le notebook ne teste pas cela. Deux numéros de colonne sont faux, et le code compare la dansabilité des titres dont la popularité vaut 1 à celle des titres dont la popularité vaut 0. La conclusion reste vraie dans nos données : la popularité moyenne est de 47 pour les titres explicites et de 30 pour les autres. Notre test n’y est pour rien.

J’ai fait 30 des 36 commits, et plusieurs portent deux ou trois noms.

## Pour aller plus loin

- [Notebook, données et rapport](https://github.com/AlixANNERAUD/music_danceability_prediction). Il faut ses propres identifiants Spotify pour lancer la dernière partie.
