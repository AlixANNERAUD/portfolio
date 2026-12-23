---
title: "Enceinte connectée : amplificateur en Wi-Fi"
description: "Un ESP32 qui commande un amplificateur hi-fi TDA7294 en Wi-Fi ou par télécommande infrarouge : volume, sourdine et mise en marche, depuis une interface web."
---

# Enceinte connectée : commande Wi-Fi et infrarouge d’un amplificateur hi-fi

Pour mes soirées à la maison, il me fallait une enceinte que je puisse commander en Wi-Fi ou avec une télécommande infrarouge. J’ai mis un ESP32 à côté d’une carte d’amplification hi-fi à base de TDA7294, avec des composants du commerce. Le README affirme que la piste de danse n’a jamais été aussi enflammée. C’est la seule mesure dont je dispose.

## Un été, deux plantages

Le premier commit date du 10 juillet 2020. Le 19 juillet, un message annonce que toutes les fonctions de base marchent. J’ai alors voulu une interface web.

Le 27 juillet, j’ai changé de bibliothèque infrarouge, et le message du commit est « Switching from IRremote to IRremoteESP8266 : crash ». Cinq heures plus tard, la page de connexion et le volume fonctionnaient. Le dernier commit de l’été, le 30 août, ajoute des fonctions et prévient : « but web interface crash ». Le suivant date de mai 2021.

Ce mois-là, j’ai rangé les dossiers et corrigé des bugs. J’ai aussi écrit une télécommande à écran tactile, sous la forme d’une application pour la première version de Xila.

## Le volume

Le volume de l’amplificateur est un potentiomètre. L’ESP32 le fait monter ou descendre, lit sa position sur une entrée analogique toutes les deux millisecondes, et s’arrête quand elle correspond à la demande. Il ignore les très petits écarts. Au démarrage, il commence par lire la position : la musique reprend donc au volume où elle s’était arrêtée. À zéro ou en sourdine, il coupe l’alimentation de l’amplificateur.

## Éteinte, mais à l’écoute

Quand on éteint l’enceinte, l’ESP32 passe en veille profonde et seul le récepteur infrarouge peut le réveiller. N’importe quelle télécommande de la pièce y arrive. L’ESP32 attend alors pendant trois secondes un code de mise en marche qu’il connaît, et se rendort s’il ne vient pas.

Le Wi-Fi dort aussi. La page web peut éteindre l’enceinte, mais pour la rallumer, il faut une télécommande, ou la débrancher et la rebrancher.

## Des télécommandes apprises, sauf une

La page web enregistre les boutons de mise en marche, de volume et de sourdine des télécommandes que l’on a déjà. On appuie sur un bouton jusqu’à ce que l’ESP32 reçoive deux fois de suite le même code, et il l’enregistre dans sa mémoire flash.

La page propose cinq télécommandes. La cinquième ne peut jamais être apprise. Le code compare le numéro de la télécommande à 0, 1, 2, 3, puis de nouveau à 1. C’est un copier-coller, et il y est toujours.

Le reste est fait pour une soirée, pas pour un réseau hostile. Les pages passent en HTTP simple, et une session n’est qu’une adresse IP qui expire après cinq minutes sans requête.

## Pour aller plus loin

- [Code source](https://github.com/AlixANNERAUD/connected_speaker) : le micrologiciel en C++, l’interface web et la télécommande à écran tactile.
