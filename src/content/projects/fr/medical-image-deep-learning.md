---
title: "Segmentation histopathologique du mélanome"
description: "Adaptation de CellViT++, nnU-Net et HoVer-Net pour classer les noyaux et segmenter les tissus d’images de mélanome (jeu PUMA), en binôme à l’INSA Rouen."
---

# Apprentissage profond pour l’histopathologie du mélanome

En 2025, pour notre projet d’apprentissage profond à l’INSA Rouen Normandie, nous avons passé beaucoup de temps, à deux, à chercher un sujet. La plupart des idées avaient déjà été vues et revues. Le [concours PUMA](https://puma.grand-challenge.org/) était une niche, ce qui nous laissait libres d’explorer, et il touche à la lutte contre le cancer.

Le jeu de données contient 310 images de mélanome prises au microscope, de 1 024 × 1 024 pixels chacune. Des spécialistes y ont tracé chaque noyau de cellule, en 10 classes, et chaque tissu, en 5 classes. Le but est de les retrouver automatiquement, car les cellules immunitaires présentes dans une tumeur aident à prédire la réponse du patient au traitement.

Nous n’avons pas conçu de réseau. Nous en avons pris trois qui existaient, avec l’idée de les comparer. Nos diapositives finales montrent les résultats d’un seul.

## CellViT++, celui des diapositives

CellViT++ est fourni avec un grand réseau déjà entraîné à trouver les noyaux. On n’entraîne que le petit classifieur placé derrière, qui nomme chaque noyau. L’autre moitié du binôme a mené cet entraînement et la recherche de ses réglages.

Sur les images de validation, l’AUROC est d’environ 0,93, le score F1 d’environ 0,77 et la précision moyenne d’environ 0,45. Ce ne sont ni des résultats de test, ni des résultats du concours. La perte de validation commence à remonter après l’étape 10 sur 50 : c’est un début de surapprentissage.

Les classes sont aussi très déséquilibrées. Les noyaux tumoraux sont partout. Les cellules en train de mourir sont rares, parce qu’elles ne restent pas longtemps.

## nnU-Net, celui qui n’a rien dit

nnU-Net est vendu comme un outil clé en main : il regarde les données et se configure tout seul. Nous voulions l’entraîner d’abord sur des images de cancer du poumon, puis sur le mélanome.

Sur le cluster, avec un GPU de 80 Go, l’entraînement se figeait. Il n’y avait aucun message d’erreur. Avec un débogueur, je l’ai vu s’arrêter au chargement d’un tenseur sur le GPU. Nos diapositives listent les causes possibles, et chacune finit par un point d’interrogation. Nous n’avons pas trouvé la réponse.

Le cluster n’aidait pas. La file d’attente était longue, et un nœud était en partie bloqué par une tâche qui ne se terminait jamais.

## HoVer-Net, celui qui a quitté les diapositives

En avril, j’ai écrit la préparation des données pour HoVer-Net : les masques, la découpe en morceaux, les images pour les vérifier, et le script pour le cluster. Ses courbes d’entraînement sont entrées dans les diapositives le 30 avril à 9 h 11. À 9 h 27, j’ai retiré toute la partie, faute de temps pour la présentation. La comparaison des trois modèles n’a jamais eu lieu.

## Qui a fait quoi

J’ai fait 101 des 143 commits. Avant d’applaudir, 45 d’entre eux datent de la dernière nuit et du dernier matin, sur les diapositives. L’autre moitié du binôme a entraîné CellViT++ et écrit la préparation des données et la fonction de perte pour nnU-Net. J’ai travaillé sur HoVer-Net, sur une partie des données de CellViT++, et sur le lancement de nnU-Net sur le cluster.

Les scripts contiennent les chemins de notre cluster, et ni les images ni les poids ne sont dans le dépôt. On ne peut pas tout relancer à partir du code seul. C’est un projet d’étudiants, pas un outil de diagnostic.

## Pour aller plus loin

- [Code source, scripts et diapositives](https://github.com/AlixANNERAUD/deep_learning_project)
