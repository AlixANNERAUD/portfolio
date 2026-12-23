---
title: "INSAtram : jeu de tramway en Free Pascal"
description: "Un jeu de tramway inspiré de Mini Metro, en Free Pascal avec SDL 1.2, écrit à trois à l’INSA Rouen, avec des trajets calculés par l’algorithme de Dijkstra."
---

# INSAtram : un jeu de tramway à la Mini Metro en Free Pascal

[Mini Metro](https://dinopoloclub.com/games/mini-metro/) est un jeu où l’on trace les lignes d’un métro pendant que les voyageurs arrivent de plus en plus nombreux. En 2022, en deuxième année à l’INSA Rouen, nous étions trois à devoir écrire un jeu en Pascal, et nous avons choisi d’en faire notre version, avec des trams.

Nous n’avions que le jeu à observer, pas son code. Le rapport que nous avons rendu dit que le projet nous semblait « compliqué voire impossible » quand on nous a expliqué le concept.

## Le jeu

Des stations de cinq formes apparaissent sur la carte. Chaque passager veut aller à une station d’une forme donnée. On trace des lignes, et chaque semaine on choisit une récompense : une ligne, un train, un wagon, ou un tunnel pour traverser la rivière. Si une station reste trop pleine pendant plus de 40 secondes, c’est perdu.

## La bagarre avec la SDL

J’ai commencé par l’affichage. Au bout de deux semaines, j’ai fait un commit dont le titre dit seulement que j’essayais d’afficher une image à l’écran, avec un mot que je ne répéterai pas ici.

La SDL 1.2 donne très peu de choses. Elle n’a ni boutons ni étiquettes, nous les avons donc écrits. La fonction qui trace des lignes épaisses existe en C, mais personne ne l’avait rendue accessible en Pascal. Nous avons donc tracé plusieurs lignes fines côte à côte, ce qui est facile à l’horizontale et beaucoup moins en oblique.

Puis le jeu est devenu lent. La SDL convertissait chaque image au format de l’écran, 60 fois par seconde. Nous les avons converties une seule fois, au chargement.

## Des passagers qui connaissent le chemin

Si les passagers choisissaient mal leur trajet, il n’y aurait aucune raison de construire un bon réseau. Chacun utilise donc l’algorithme de Dijkstra pour trouver le chemin le plus court. Nous avons vite compris l’algorithme. La mémoire et les indices de tableaux autour nous ont coûté de longues heures de débogage.

Ce n’est pas parfait. De temps en temps, un passager prend encore un trajet absurde, ou reste à quai à une correspondance. Nous l’avons écrit dans le rapport, parce que nous n’avions pas trouvé la cause.

## Qui a fait quoi

J’ai fait 122 des 152 commits, mais ce chiffre est trompeur. Nous écrivions souvent les parties difficiles ensemble, dans le même éditeur, et l’un de nous faisait le commit. Celui qui s’appelle « Terminé » date de 3 h 43 du matin, deux jours avant Noël.

## Pour aller plus loin

- [Code source, rapport et exécutables pour Linux et Windows](https://github.com/AlixANNERAUD/insatram)
