---
title: "Solveurs linéaires directs et itératifs en C"
description: "Sept façons de résoudre un système linéaire en C pur : substitution triangulaire, élimination de Gauss, LU, Cholesky, Jacobi et Gauss-Seidel."
---

# Méthodes directes et itératives pour les systèmes linéaires en C

À l’automne 2022, pour un cours de mathématiques, notre équipe de trois a écrit en C sept façons de résoudre le même problème : trouver X dans AX = B sans calculer l’inverse de A. Le code utilise la bibliothèque standard du C, et rien d’autre.

## Sept méthodes

Les deux premières résolvent des systèmes triangulaires, par le haut ou par le bas. Les trois suivantes en ont besoin. L’élimination de Gauss rend la matrice triangulaire. La factorisation LU garde aussi les multiplicateurs, ce qui permet de recommencer avec un autre B. Celle de Cholesky ne marche que si la matrice est symétrique et définie positive.

Jacobi et Gauss-Seidel procèdent autrement. Elles partent d’un vecteur de 1 et le corrigent, jusqu’à ce que deux vecteurs successifs diffèrent de moins de 0,001, ou jusqu’à la dixième itération.

## Le vendredi, à l’heure du déjeuner

L’historique du dépôt suit l’emploi du temps : jusqu’en décembre, presque tous les commits datent d’un vendredi, entre 11 h 30 et 13 h 15. Le message du deuxième commit est « erhdghtgf ».

L’élimination de Gauss a pris trois vendredis. Elle commence le 7 octobre, le message du 14 octobre est « Try to fix bugs with Gauss », et on la débogue encore le 21 octobre, pendant que LU commence.

Puis est venu le rapport. J’ai envoyé la version finie le 16 décembre à 4 h 43 du matin. À 9 h 26, un autre membre de l’équipe corrigeait l’orthographe. J’ai fait 35 des 39 commits, et plusieurs portent deux noms.

## Ce que nos exemples ne montrent pas

Le programme résout un petit système par méthode et affiche la solution. Les sept affichent un résultat, ce qui ne prouve pas grand-chose.

- Le README annonce une décomposition (PA)LU. Le P est la matrice qui échange les lignes, et il n’est pas dans le code. L’élimination divise par chaque coefficient diagonal tel quel : un zéro à cet endroit casse tout.
- L’exemple de Jacobi s’arrête à la limite de dix itérations, et le programme ne le dit pas. Il affiche 0,1577 pour la première inconnue. La valeur exacte est 8/51, soit environ 0,1569. Il fallait 13 itérations.
- La solution de l’exemple de Gauss-Seidel est 1, 1, 1. C’est aussi le vecteur dont part la méthode. Notre test prouve que Gauss-Seidel sait reconnaître la bonne réponse quand on la lui donne.

## Pour aller plus loin

- [Code source et rapport](https://github.com/AlixANNERAUD/system_of_linear_equations_solver)
