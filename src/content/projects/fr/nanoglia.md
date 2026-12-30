---
title: "nanoglia : TinyML Rust sur microcontrôleur"
description: "Un moteur Rust no_std qui charge des modèles TensorFlow Lite à l’exécution et les fait tourner sur microcontrôleur, sans tas, sans RTOS ni SDK constructeur."
---

# nanoglia : des réseaux de neurones chargés à l’exécution sur microcontrôleur

nanoglia vient de [touchwood](https://github.com/AlixANNERAUD/touchwood), un projet de mon cours d’IA embarquée. Avec [Augustin Bressac](https://github.com/abressac), je veux transformer une table en surface tactile. Des cartes Arduino placées sous la table doivent reconnaître où l’on tape, avec un réseau de neurones qui tourne sur les cartes elles-mêmes.

Le premier firmware utilisait [MicroFlow](https://github.com/matteocarnelos/microflow-rs), un moteur en Rust qui transforme le modèle en code à la compilation. Il n’avait ni concaténation, ni addition, ni max pooling : nous avons donc conçu le réseau autour de ces manques. Il n’utilisait pas non plus les routines optimisées qu’Arm publie pour ses processeurs. TensorFlow Lite Micro a tout cela, mais en C++, et nous écrivions notre firmware en Rust.

J’ai donc écrit nanoglia. Il exécute des modèles TensorFlow Lite (LiteRT) sur microcontrôleur, en Rust `no_std`, avec une API C pour les firmwares en C ou en C++.

## Garder le modèle sous forme de fichier

nanoglia lit le modèle quand le programme tourne, depuis la flash, la RAM, une carte SD ou le réseau. On peut changer de modèle sans recompiler le firmware. Les poids sont lus là où ils se trouvent, et jamais copiés.

Le coût, c’est la flash. Un moteur qui accepte n’importe quel modèle doit contenir le code de tous les opérateurs. Avec le même petit modèle d’essai, notre firmware prenait 34 Ko avec MicroFlow et [249 Ko avec nanoglia 0.2.0](https://github.com/AlixANNERAUD/touchwood/blob/1c4516909298e21f1b5572e3cba72ccacde2779c/README.md). J’ai ensuite ajouté une option de compilation par opérateur, ce qui l’a ramené à 113 Ko. En contrepartie, un modèle qui demande un opérateur laissé de côté est refusé au chargement.

## Utiliser les routines des fabricants de puces, sans leurs outils

Arm publie CMSIS-NN, et Espressif publie ESP-NN pour l’ESP32-S3. Les deux sont en C. nanoglia les fournit, et Cargo les compile avec le reste : il faut un compilateur C, mais aucun SDK de constructeur. Quand ces routines ne gèrent pas un cas, du code Rust portable prend le relais.

L’accord exact avec TensorFlow Lite a une exception. Dans un modèle de détection d’anomalies, [CMSIS-NN calcule en virgule fixe là où LiteRT calcule en virgule flottante](https://github.com/AlixANNERAUD/nanoglia/blob/9c0e2697bceaa98e1a4609d7b379e66d53cae9d7/documentation/explanation/bit-exactness.md#where-litert-and-tensorflow-lite-micro-disagree), et les sorties diffèrent d’une ou deux unités.

## Laisser l’appelant fournir la mémoire

nanoglia fait une allocation pour le modèle, une pour chaque contexte d’inférence, et aucune pendant l’inférence. La mémoire peut être un tampon statique dont on connaît la taille à l’avance : environ 23 Kio pour le modèle de détection de mots-clés de MLPerf Tiny. Un modèle reçu par le réseau peut être abîmé : le chargement le vérifie donc d’abord, et la CI soumet cette étape à des fichiers aléatoires.

## Ce qui a tourné sur de vraies cartes

Le 10 novembre 2026, j’ai lancé les cas de référence de nanoglia 0.2.0 sur une Arduino Nano 33 BLE. [373 cas sur 376 concordaient avec LiteRT](https://github.com/AlixANNERAUD/nanoglia/blob/9c0e2697bceaa98e1a4609d7b379e66d53cae9d7/hardware/results/nano33ble/nano33ble-repeat-5.json), à l’octet près pour les sorties quantifiées, et avec une erreur relative d’au plus `1e-5` pour les `float32`. Les trois autres viennent du modèle de détection d’anomalies cité plus haut.

Un [modèle de gestes du même cours](https://github.com/AlixANNERAUD/touchwood/blob/main/firmware/gesture/README.md) tourne aussi sur cette carte, en 53,4 ms par inférence, avec les mêmes sorties que TensorFlow Lite sur les quatre échantillons comparés. Dans [Xila](/fr/projects/xila), nanoglia fait tourner un petit modèle de langage sur une WT32-SC01 Plus, à environ 6 jetons par seconde.

Le modèle qui localise les tapes n’a pas encore tourné en entier sur une carte. Chacune de ses parties l’a fait, pour mesurer son temps de calcul, mais le firmware complet n’a été testé que sur un ordinateur, avec des tapes enregistrées. Les routines Helium de CMSIS-NN et les routines SIMD d’ESP-NN n’ont jamais tourné sur du matériel dans les tests de nanoglia.

## Pour aller plus loin

- [Code source, documentation et mesures](https://github.com/AlixANNERAUD/nanoglia), sous licence Apache-2.0
- [Documentation de l’API](https://docs.rs/nanoglia)
- [touchwood](https://github.com/AlixANNERAUD/touchwood), le projet pour lequel il a été écrit
