---
title: "EOGM : cartographie évidentielle sous ROS"
description: "Un nœud ROS en C++ qui fusionne balayages LiDAR et odométrie dans une grille d’occupation évidentielle (théorie de Dempster-Shafer), vectorisé avec AVX2."
---

# Cartographie d’occupation évidentielle pour un robot mobile

Un robot qui dessine une carte donne en général un seul nombre à chaque case : la probabilité qu’il y ait quelque chose. À 50 %, on ne sait pas s’il n’a jamais regardé, ou s’il a regardé deux fois et obtenu deux réponses différentes. Pour un robot, ce sont deux situations très différentes.

Une carte évidentielle les sépare. Chaque case a quatre valeurs : libre, occupée, inconnue et conflit. L’idée vient de la théorie de Dempster-Shafer, et notre projet suit [un article cosigné par la personne qui nous encadrait](https://www.researchgate.net/publication/337171728_25D_Evidential_Grids_for_Dynamic_Object_Detection). En 2024, à deux, à l’INSA Rouen, nous l’avons fait tourner sur un vrai robot, sous la forme d’un programme C++ pour ROS, une boîte à outils logicielle courante en robotique.

## Ce qu’il fait

Le robot fait tourner un laser autour de lui. Le long de chaque rayon, les cases sont libres, et celle où il s’arrête est occupée. Le programme place cette petite carte dans la grande à l’aide des roues et de la centrale inertielle, puis combine les deux. Nous avons aussi écrit du code pour que les vieilles observations comptent moins, mais la version du dépôt n’enregistre jamais son résultat.

Le conflit s’est révélé être la valeur utile. Quand quelqu’un traverse la pièce, la carte dit « libre » et le laser dit « occupée ». Dans nos essais, une personne qui se promenait apparaissait comme un cercle de points sur la carte.

## Huit cases à la fois

Il y a beaucoup de cases, et le calcul doit suivre le laser. C’était surtout ma part : le calcul des quatre valeurs, la fusion des cartes et la correction de la position. L’autre moitié du binôme a écrit la conversion des mesures du laser en grille.

J’ai utilisé les instructions AVX2, qui font huit calculs d’un coup. Les résultats étaient faux, et j’ai cherché pourquoi jusqu’après minuit. Il y avait deux raisons. L’instruction qui charge huit valeurs les prend dans l’ordre inverse, donc chaque case recevait le résultat d’une autre. J’écrasais aussi la première valeur avant que la suivante s’en soit servie. Le titre de mon commit accuse la « pauvre documentation d’AVX », et, en termes moins polis, le bug.

Je n’ai jamais mesuré ce que ça faisait gagner, donc je n’en dis rien.

## Sur le robot

Nous l’avons testé sur un Robotnik Summit-XL, dans une pièce d’environ 7 mètres sur 6. Les murs étaient au bon endroit, la personne en mouvement se voyait, et le programme tournait à environ 15 Hz. C’est un essai, pas un banc de mesure.

Le point faible est la position. La centrale inertielle est bruitée : quand le robot bouge, les murs ne tombent plus tout à fait au même endroit, et des conflits apparaissent le long d’eux. Nous déplacions le robot lentement pour limiter ça.

Le code a besoin de ROS Melodic et d’Ubuntu 18.04, qui ne sont plus maintenus, et la taille de la carte est écrite dans le code source.

## Pour aller plus loin

- [Code source et rapport](https://github.com/AlixANNERAUD/Evidential_occupancy_map)
