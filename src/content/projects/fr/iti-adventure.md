---
title: "ITI Aventure : un jeu d’aventure en Java"
description: "Un jeu d’aventure textuel en Java 21, écrit à deux à l’INSA Rouen Normandie : pièces, portes verrouillées et clés lues dans un fichier texte."
---

# ITI Aventure : un jeu d’aventure textuel orienté objet en Java

On tape `OuvrirPorte Porte3`, puis `Franchir Porte3`, et on passe la porte. ITI Aventure est un jeu d’aventure en texte, dans le terminal, écrit en Java à deux pour un cours de l’INSA Rouen en 2024. Le cours donnait le sujet, et chaque séance ajoutait une couche : des objets, des pièces, des portes, des exceptions, des monstres, puis un simulateur pour faire tourner le tout.

L’historique le montre bien. Il y a des commits le lundi après-midi, environ une séance par semaine, et les derniers le soir du 22 avril.

## Des commandes sans liste

Chaque commande du joueur est une méthode. Quand on tape `Franchir`, le programme cherche dans la classe du joueur une méthode nommée `commandeFranchir`, et l’appelle. C’est la réflexion de Java. Pour ajouter une commande, on ajoute une méthode, et il n’y a aucune liste à mettre à jour.

Le prix, c’est que le compilateur ne vérifie plus rien. Avec une faute de frappe dans le nom de la méthode, le jeu compile, et la commande n’existe pas.

## Les monstres

Nous avons écrit des monstres. À chaque tour, un monstre passe une porte ouverte au hasard, perd un point de vie, et échange ses objets avec ceux de la pièce. Mais on n’en croise jamais. La fonction qui lit la description du monde ne sait pas les créer : ils ne vivent que dans le code et ses tests.

Le monde vient d’un fichier texte : les pièces, les portes, les serrures, les clés, et les conditions qui terminent la partie. On peut enregistrer une partie et la reprendre plus tard.

## Qui a fait quoi

L’autre moitié du binôme a écrit les premières classes, et j’ai écrit une plus grande part du code ensuite. J’ai fait 42 des 57 commits, et 12 d’entre eux portent nos deux noms.

## Pour aller plus loin

- [Code source et tests](https://github.com/AlixANNERAUD/iti_aventure)
