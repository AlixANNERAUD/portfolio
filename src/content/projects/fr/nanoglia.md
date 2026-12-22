---
title: "nanoglia : TinyML Rust sur microcontrôleur"
description: "Un moteur Rust no_std qui charge des modèles TensorFlow Lite à l’exécution et les fait tourner sur microcontrôleur, sans tas, sans RTOS ni SDK constructeur."
---

# nanoglia : des réseaux de neurones chargés à l’exécution sur microcontrôleur

## Présentation

`nanoglia` exécute des modèles TensorFlow Lite (LiteRT) sur microcontrôleur. Le modèle reste un fichier : il est lu à l’exécution depuis la flash, la RAM, une carte SD ou le réseau, et peut donc être mis à jour sans reflasher le firmware. C’est une crate Rust `no_std` publiée sur crates.io, avec une API C pour les firmwares en C et C++, sous licence Apache-2.0.

Faire tourner un réseau de neurones sur microcontrôleur impose d’habitude un compromis. TensorFlow Lite Micro est écrit en C++ et l’accès aux noyaux optimisés peut nécessiter le SDK du constructeur. Certains moteurs en Rust compilent le modèle dans le firmware : changer de modèle oblige alors à recompiler le firmware.

## Choix techniques

- **Des modèles chargés à l’exécution, sur place.** Le chargement vérifie les octets, et l’inférence lit les poids là où ils se trouvent : ils ne sont jamais copiés, même depuis une flash projetée en mémoire.
- **Les noyaux de chaque puce, sans SDK.** CMSIS-NN d’Arm sur Cortex-M et ESP-NN d’Espressif sur ESP32-S3 sont fournis avec les crates et compilés par Cargo. Si aucun noyau optimisé ne prend en charge la configuration d’un opérateur, `nanoglia` utilise du code portable. Une application peut ajouter son propre moteur, par exemple pour piloter un accélérateur.
- **La mémoire choisie par l’appelant.** Une allocation par modèle, une par contexte d’inférence et aucune par inférence, depuis l’allocateur fourni ou un tampon statique dimensionné à l’avance. Le modèle de détection de mots-clés de MLPerf Tiny tient dans 23,3 Kio.
- **Vérification des fichiers.** Le lecteur vérifie le modèle avant utilisation et interdit le code `unsafe`. L’intégration continue soumet le lecteur et le reste du chargement à des tests de fuzzing.
- **Du Cortex-M0+ au WebAssembly.** L’intégration continue compile la bibliothèque pour Cortex-M0+, M4F et M33, l’ESP32-S3, RISC-V et WebAssembly. Sur la machine hôte et en WebAssembly, les tests comparent les sorties à celles des noyaux de référence de LiteRT.

## Essai sur Arduino Nano 33 BLE

Le 10 novembre 2026, j’ai testé `nanoglia` 0.2.0 sur une carte Arduino Nano 33 BLE (Cortex-M4F), avec les noyaux DSP de CMSIS-NN. [Les résultats concordaient avec ceux de LiteRT dans 373 cas sur 376](https://github.com/AlixANNERAUD/nanoglia/blob/9c0e2697bceaa98e1a4609d7b379e66d53cae9d7/hardware/results/nano33ble/nano33ble-repeat-5.json). Les tests comparaient les sorties quantifiées à l’octet près. Pour les `float32`, la tolérance relative était de zéro ou de `1e-5` selon le cas.

Les trois écarts concernent le même modèle de détection d’anomalies, `ad01_int8`. Sur ses trois échantillons, l’écart maximal en sortie était respectivement de 1, 2 et 2 unités. Dans ses couches entièrement connectées, [LiteRT requantifie en virgule flottante, tandis que CMSIS-NN utilise la virgule fixe](https://github.com/AlixANNERAUD/nanoglia/blob/9c0e2697bceaa98e1a4609d7b379e66d53cae9d7/documentation/explanation/bit-exactness.md#where-litert-and-tensorflow-lite-micro-disagree).

Les noyaux Helium de CMSIS-NN et les noyaux SIMD d’ESP-NN pour l’ESP32-S3 n’ont pas été testés sur matériel.

## Explorer le projet

- [Code source, documentation et mesures de performance](https://github.com/AlixANNERAUD/nanoglia)
- [Documentation de l’API sur docs.rs](https://docs.rs/nanoglia)
