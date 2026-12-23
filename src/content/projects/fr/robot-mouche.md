---
title: "Robot mouche : un robot Raspberry Pi en C++"
description: "Un robot Raspberry Pi 4 programmé en C++ à quatre à l’INSA Rouen, piloté en Wi-Fi depuis une page web ou suivant une ligne repérée par sa caméra."
---

# Robot mouche : un robot télécommandé et suiveur de ligne

Le sujet était simple : un robot qui suit une ligne noire au sol. Nous voulions aussi une page web, une manette, un capteur de distance, des sons et un écran, sur un Raspberry Pi 4. Nous étions quatre, pour un cours d’électronique pour systèmes embarqués à l’INSA Rouen, en 2023.

Le piloter à la main marchait bien. La ligne, c’est une autre histoire.

## Trois façons de chercher une ligne

Nous avons commencé avec des capteurs QTR, qui mesurent la lumière renvoyée par le sol. Nous n’avons trouvé aucune bibliothèque qui marche bien sur un Raspberry Pi, et j’ai fini par écrire moi-même un petit pilote. Les valeurs étaient surtout du bruit. Nous n’avons jamais su si la faute venait de notre code ou des capteurs, et nous les avons abandonnés en décembre.

L’idée suivante était une caméra. Un script Python ne garde que le haut de chaque image, réduit à 640 valeurs de luminosité. Le programme C++ y cherche la ligne. Ça marchait, mais la caméra avait un champ étroit, et notre régulateur PID, la façon classique de braquer en douceur, recevait ses informations trop tard.

La version finale abandonne le PID : la position de la ligne donne directement l’angle de braquage. Quand le robot perdait la ligne, il devait la chercher du côté où il l’avait vue en dernier. À cause d’un bug, au bout de quelques secondes, il tournait toujours du même côté. La caméra était maintenant à l’avant, il a donc aussi fallu déplacer les roues.

Le dernier jour, à 18 h 22, j’ai fait un commit intitulé « Barely working line following », « suivi de ligne qui marche à peine ». C’est toujours la bonne description. Notre rapport dit que le robot « n’est pas parfait », notamment sur les passages difficiles du parcours.

## Ma part

J’ai écrit l’essentiel de la couche entre le programme et le matériel : les moteurs, les broches, le capteur de distance et l’écran. Le même code tourne aussi sans le robot, et écrit alors dans un journal au lieu de faire bouger un moteur. La page web, la manette et la boîte à sons sont le travail de quelqu’un d’autre dans l’équipe.

## Ce qui a raté aussi

La sortie son du Raspberry Pi donnait un bip continu dès que le reste du robot fonctionnait. Nous avons essayé d’autres câbles, d’autres réglages et un autre amplificateur. Finalement, nous avons arrêté d’utiliser cette sortie et pris une petite carte qui convertit et amplifie le son elle-même.

Le robot se pilote de n’importe où dans l’école, par son réseau Wi-Fi. Le réseau coupe parfois quelques secondes, et on perd le contrôle du robot. Notre rapport désigne la DSI comme responsable d’éventuels accidents.

## Pour aller plus loin

- [Code source, schémas et rapport](https://github.com/AlixANNERAUD/robot_mouche)
