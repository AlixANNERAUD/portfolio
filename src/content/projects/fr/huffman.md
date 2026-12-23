---
title: "Codage de Huffman : un compresseur en C"
description: "Un compresseur de Huffman en C, écrit à quatre à l’INSA Rouen Normandie, avec son en-tête de fichier, des tests unitaires CUnit et des tests aller-retour."
---

# Codage de Huffman : un compresseur de fichiers sans perte en C

Compressez un fichier d’un octet avec notre programme, et vous obtenez 2 060 octets. Ce n’est pas un bug. Chaque fichier compressé commence par une table qui compte les 256 octets possibles, et cette table pèse 2 Ko à elle seule.

C’était un projet de cours à l’INSA Rouen en 2023 : quatre étudiants, le langage C, et le codage de Huffman, qui donne des codes courts aux octets fréquents et des codes longs aux octets rares. Nous sommes partis de la conception sur papier pour arriver à un `huffman c` et un `huffman d` qui marchent.

| Fichier | Avant | Après |
| --- | --- | --- |
| Un octet | 1 | 2 060 |
| Le même octet, dix millions de fois | 10 000 000 | 2 060 |
| Lorem ipsum | 5 553 066 | 2 794 592 |
| Octets aléatoires | 10 000 000 | 10 002 060 |

Ces tailles, en octets, viennent de notre rapport. Des données aléatoires ne se compriment pas : on ne fait alors que payer la table.

## Ma part

Nous avons réparti le travail pour que chacun touche à toutes les étapes, et nous avons fait les parties les plus difficiles en binôme. J’ai écrit en C la décompression, la table de codage et la file de priorité, puis des tests pour l’arbre de Huffman et les statistiques, et ceux qui compressent et décompressent des fichiers entiers. J’ai aussi passé beaucoup de temps sur les conventions du rapport, et sur les majuscules de tout le monde.

## Les derniers bits

Compresser est le sens facile. Un fichier compressé se termine rarement sur un octet complet, donc le dernier contient quelques bits qui ne veulent rien dire. Ma première version lisait jusqu’à la fin du fichier, et se trompait sur la fin. La solution était de s’arrêter quand on a écrit autant d’octets que l’original en avait, puisque la table donne ce nombre.

Il m’a fallu jusqu’à 2 heures du matin pour que le dernier octet soit bon. Il restait deux cas pour le dernier soir : un fichier vide, et un fichier fait d’un seul octet répété. Un arbre à une feuille n’a pas de branches, il n’y a donc aucun code à écrire. Dans les deux cas, nous ne gardons que la table.

Après la décompression, le programme recompte les octets et les compare à la table. Un fichier abîmé est donc en général signalé, et non accepté en silence.

## Pour aller plus loin

- [Code source, tests et rapport](https://github.com/AlixANNERAUD/huffman_compressor)
