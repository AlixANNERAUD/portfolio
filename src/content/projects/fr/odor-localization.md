---
title: "Localisation de sources de gaz sur ESP32"
description: "Prototype de recherche issu d’un stage à NYU : des nœuds ESP32 publient en MQTT les mesures de capteurs MQ, puis un programme Python estime l’origine du gaz."
---

# Localiser une source de gaz avec un réseau de capteurs

Quand un gaz s’échappe dans une pièce, quelques capteurs bon marché peuvent-ils dire d’où il vient ? C’était le sujet de mon stage de recherche à l’université de New York, à l’été 2024. Nous étions deux, et nous avons construit toute la chaîne : une simulation, les nœuds de capteurs et le programme qui calcule une position. Il affiche une position. Nous n’avons pas prouvé que c’est la bonne.

## Le gaz arrive en retard

L’idée est la même que pour un son enregistré par plusieurs micros. Le capteur le plus proche réagit en premier, et les retards entre les capteurs donnent la position de la source.

Mais un son avance à vitesse constante, et un gaz qui diffuse, non. La distance qu’il parcourt augmente avec la racine carrée du temps. Le programme compare donc les racines carrées des retards, et cherche la position et le coefficient de vitesse qui les expliquent le mieux.

Il y a là une approximation. Le temps devrait partir du moment où le gaz s’échappe, et personne ne le connaît. Le programme part du premier capteur qui réagit.

## Du capteur à l’écran

Chaque nœud est un ESP32 avec des capteurs de gaz de la famille MQ. La localisation utilise le MQ-3, qui réagit à l’alcool. Le nœud horodate ses mesures avec l’heure du réseau et les envoie en Wi-Fi avec MQTT. Un programme Python filtre les signaux et attend que tous les capteurs aient réagi. Il compare alors chaque signal au premier pour mesurer les retards, et montre le résultat dans une fenêtre.

## Quatre capteurs du même modèle

Un capteur de ce type est une résistance qui change avec le gaz : il faut donc connaître sa valeur dans l’air propre. Pour trois des nôtres, elle était comprise entre 49 000 et 58 000 ohms. Pour le quatrième, elle était de 238 000.

Le programme peut donc passer sa première minute dans l’air propre et donner la valeur de référence de chaque capteur. La localisation n’utilise pas ces valeurs. Elle compare les signaux bruts filtrés pour mesurer les retards.

## Une simulation réécrite encore et encore

J’ai commencé par une simulation, en mars 2024, avant le stage. Elle libère du gaz en un point d’une zone ouverte et calcule comment il se répand. La dernière version lance 180 cas : 36 positions de la source et 5 coefficients de diffusion, avec quatre capteurs virtuels.

Je l’ai réécrite le 31 juillet, puis reprise trois fois en août et deux fois le 20 septembre. Les nœuds avaient aussi une version qui marchait sans le serveur. Je l’ai écrite en juillet et supprimée en octobre.

## Ce qui manque

Nous n’avons aucune mesure de la précision, ni aucune validation avec une vraie fuite. La zone simulée n’a ni murs, ni meubles, ni courants d’air. Une pièce a les trois.

J’ai fait 70 des 72 commits. Le code n’est pas public.
