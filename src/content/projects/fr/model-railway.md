---
title: "Réseau miniature : détection S88 sans fil"
description: "L’électronique d’un réseau miniature numérique H0, et un système S88 sans fil resté inachevé : des modules ESP32 qui détectent les trains par leur courant."
---

# Réseau ferroviaire miniature : l’électronique d’un réseau numérique

Depuis 2019, je construis un réseau ferroviaire miniature à l’échelle [H0](https://fr.wikipedia.org/wiki/%C3%89chelle_HO), à commande entièrement numérique, en [DCC](https://fr.wikipedia.org/wiki/Digital_Command_Control). Je conçois et fabrique moi-même son électronique, dont des circuits qui détectent les trains et des cartes qui commandent les signaux.

Une seule partie est publique : un système de détection sans fil. C’est aussi celle que je n’ai pas terminée.

## Une centrale est aveugle

En DCC, la centrale envoie des ordres aux trains. Elle ne sait pas où ils sont. On découpe donc la voie en cantons. Une locomotive consomme du courant sur le canton où elle se trouve : un capteur de courant par canton montre lesquels sont occupés.

La réponse revient à la centrale par un bus nommé S88 : un câble qui va d’un module de détection au suivant, tout le long du réseau. Je voulais remplacer ce câble par du Wi-Fi.

## Le plan

Chaque module est un ESP32 avec des capteurs de courant INA219 sur deux bus I²C, jusqu’à 16 capteurs sur chacun. Au-dessus de 5 mA, le canton est considéré comme occupé.

Un autre ESP32, la passerelle, demande son état à chaque module tour à tour, en UDP. Elle est la seule à être câblée à la centrale. Elle répond sur le bus S88 à la place des modules, un bit à chaque coup d’horloge.

Si un module ne répond pas, la passerelle doit déclarer tous ses cantons occupés. Un train qui s’arrête pour rien vaut mieux qu’un train qui en rencontre un autre.

## Pas encore testé

Le côté S88 est venu d’abord. Le 25 février 2020, un programme de test envoyait un motif fixe sur le bus, et le message du commit dit que le code marche, mais seulement pour la partie test. Le 7 mars, un autre message annonce : « Finish code, not tested yet ». La passerelle n’a plus changé depuis. Le module n’a changé qu’une fois, une demi-heure plus tard.

Le code montre pourquoi ce message compte :

- La passerelle envoie une demande d’un octet. Le module ne réclame jamais le paquet à la bibliothèque réseau, et cherche la demande dans le deuxième octet. Il ne peut pas répondre.
- La passerelle cesse d’attendre après 50 essais. La règle de sécurité s’applique après plus de 50 : elle ne s’applique donc jamais.
- Le module démarre deux fois le premier bus I²C, et jamais le second.
- Le courant d’une voie DCC change de sens en permanence. Le programme de test du capteur fait la moyenne de 500 mesures sans leur signe. Le module prend une seule mesure, avec son signe.

En juin 2021, un dernier commit ajoute un programme pour un module S88 filaire, sur Arduino. Le fichier s’appelle `WORKED.ino`.

## Conduire les trains depuis un téléphone

En novembre 2026, j’ai cherché un logiciel de commande avec une seule interface moderne, pour le téléphone et pour l’ordinateur. [JMRI](https://www.jmri.org/), un logiciel libre, prend en charge beaucoup de centrales et peut travailler derrière une autre interface. Mais cette interface ne pouvait pas configurer la connexion à la centrale : il fallait ouvrir au moins une fois les fenêtres de JMRI, ou modifier ses fichiers à la main.

J’ai proposé le changement à ses mainteneurs, et quatre de mes pull requests sont [fusionnées](/fr/about). Un autre programme peut maintenant configurer les connexions de JMRI, et JMRI démarre toujours son serveur web quand il tourne sans écran. Mon interface, elle, n’existe pas encore.

## Pour aller plus loin

- [Code source du système S88 sans fil](https://github.com/AlixANNERAUD/s88_wireless_feedback_system) : la passerelle, les modules et les programmes de test, en C++
- [La proposition faite à JMRI](https://github.com/JMRI/JMRI/issues/16059)
