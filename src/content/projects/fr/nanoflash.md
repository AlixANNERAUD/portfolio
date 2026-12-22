---
title: "nanoflash : un outil Rust pour flasher des cartes"
description: "Un outil Rust qui flashe des cartes ESP32, Arduino AVR, SAMD et nRF52 en terminal, avec Cargo ou dans un navigateur, et vérifie chaque image avant d’effacer."
---

# nanoflash : un seul outil pour flasher des cartes, au terminal et dans le navigateur

## Présentation

`nanoflash` flashe les puces ESP32 et les autres puces Espressif, les cartes Arduino AVR (Uno, Nano, Pro Mini, Mega 2560, Leonardo) ainsi que les cartes Arduino SAMD21 et Nano 33 BLE avec un seul outil. Le même moteur sert de ligne de commande, de lanceur Cargo derrière `cargo run`, de moniteur série qui décode les journaux `defmt`, et fonctionne dans le navigateur via Web Serial, compilé en WebAssembly. Il est écrit en Rust et publié sous licence MIT ou Apache-2.0. La version 0.1.0, la première, est sortie en novembre 2026.

Chaque fabricant fournit son propre outil de flashage (esptool, bossac, avrdude) et son propre format de partitions. nanoflash les remplace par un outil et une description de la mémoire flash. Un projet qui livre un firmware à des utilisateurs peut aussi mettre un bouton de flashage sur une page web.

[Xila](/fr/projects/xila) l’utilise. Son dépôt de plateformes flashe ses cartes avec nanoflash, avec une disposition et un manifeste par carte, et publie les manifestes avec ses images de version.

## Choix techniques

- **Un fichier de disposition pour les partitions.** Un fichier TOML donne la taille de la flash et les partitions nommées. nanoflash calcule les décalages, vérifie l’alignement, les chevauchements et les tailles, et écrit ce dont chaque famille a besoin : une table de partitions Espressif, un MBR, des régions pour l’éditeur de liens ou des constantes Rust. La commande, le `build.rs` du firmware et le navigateur lisent le même fichier.
- **Rien n’est effacé avant que toutes les vérifications passent.** Les empreintes, l’alignement, les chevauchements, la taille des partitions, la taille de la flash et les limites du chargeur d’amorçage sont vérifiés avant le premier effacement, puis revérifiés avec la taille de flash que la puce déclare. Un manifeste erroné coûte un message d’erreur, pas une carte bloquée dans son chargeur d’amorçage.
- **Un moteur par protocole, en natif et dans le navigateur.** Le chargeur ROM d’Espressif, SAM-BA avec les extensions Arduino de bossac, et les chargeurs STK500v1, STK500v2 et AVR109 sont écrits comme des moteurs asynchrones au-dessus d’un trait de transport. Le transport natif enveloppe `serialport`, celui du navigateur parle Web Serial, et des transports de test rejouent des échanges enregistrés.
- **Testé contre des émulateurs.** Le flashage est vérifié avec des échanges enregistrés, le QEMU d’Espressif, le chargeur SAM-BA émulé de BOSSA et les chargeurs Arduino émulés par simavr.
- **Pensé pour le firmware Rust et pour la CI.** `runner = "nanoflash run"` fait que `cargo run` compile, flashe et surveille la carte, les fichiers ELF sont acceptés tels quels et la fonctionnalité `build` écrit `memory.x` à partir de la disposition. Les commandes n’attendent aucune saisie, produisent du `--json` et renvoient des codes de sortie qui distinguent une erreur d’entrée, une erreur de périphérique et un échec de vérification.
- **S’intègre aux outils existants.** Les images binaires, Intel HEX et ELF sont prises en charge, et les manifestes d’esp-web-tools fonctionnent tels quels. Le paquet pour navigateur est un paquet npm avec un composant web `<nanoflash-button>`, et une page de flashage hébergée fonctionne dans Chrome, Edge et Opera.

Depuis la version 0.3.0, nanoflash copie aussi des fichiers UF2 sur le lecteur d’une carte, comme une Raspberry Pi Pico, et flashe des cartes STM32 par USB DFU. Il ne vérifie pas une copie UF2. Le DFU est vérifié uniquement avec un simulateur, pas sur une carte. CMSIS-DAP et le DFU série de Nordic ne sont pas encore pris en charge.

## Explorer le projet

- [Code source](https://github.com/AlixANNERAUD/nanoflash)
- [Documentation : tutoriels, guides pratiques, référence et explications](https://alixanneraud.github.io/nanoflash/)
- [Page de flashage dans le navigateur](https://alixanneraud.github.io/nanoflash/flasher/)
- [Commande sur crates.io](https://crates.io/crates/nanoflash-cli)
