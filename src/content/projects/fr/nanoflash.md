---
title: "nanoflash : un outil Rust pour flasher des cartes"
description: "Un outil Rust qui flashe des cartes ESP32, Arduino AVR, SAMD et nRF52 en terminal, avec Cargo ou dans un navigateur, et vérifie chaque image avant d’effacer."
---

# nanoflash : un seul outil pour flasher des cartes, au terminal et dans le navigateur

Pour mettre un programme sur un ESP32, on utilise esptool. Sur une Arduino Nano 33 BLE, c’est bossac. Sur une Arduino Uno, c’est avrdude. Trois cartes sur le bureau, c’est trois outils, trois façons de décrire la mémoire et trois familles de messages d’erreur.

En novembre 2026, j’ai cherché un seul outil pour tout ça, qui marche aussi dans une page web. [probe-rs](https://probe.rs) s’en approche, mais il lui faut une sonde de débogage, alors qu’un câble USB suffit à ces cartes. Chaque outil web que j’ai trouvé gérait un seul fabricant ou un seul protocole. J’ai commencé nanoflash le lendemain.

Il est écrit en Rust. Il marche en ligne de commande, derrière `cargo run`, et dans Chrome, Edge ou Opera. [Xila](/fr/projects/xila) flashe ses cartes avec.

## Rien n’est effacé tant que tout n’est pas vérifié

Le pire moment pour découvrir une erreur, c’est après l’effacement. nanoflash lit d’abord chaque image et vérifie sa taille, sa position, que rien ne se chevauche, et son empreinte si vous en donnez une. Ensuite il se connecte, apprend ce que la puce et son chargeur d’amorçage permettent, et vérifie de nouveau. Un fichier refusé coûte un message d’erreur, et l’ancien programme est toujours sur la carte.

Il reste un piège que je n’ai pas pu supprimer. Sur les cartes Arduino à SAMD21, le chargeur d’amorçage ne sait pas effacer une seule zone : il efface tout, d’une adresse jusqu’à la fin de la mémoire. Si vous gardiez des données après le programme, elles sont perdues. nanoflash indique quelles partitions il a effacées.

## Le même code au terminal et dans le navigateur

Le plus rapide était de mettre une interface devant les outils existants : une bibliothèque pour la commande, une autre pour le navigateur. J’aurais eu deux versions de chaque protocole, avec des bugs différents, et des tests pour une seule.

Chaque protocole est donc écrit une fois, et compilé pour les deux. Cela demandait plus de code. Aucune bibliothèque existante ne marchait des deux côtés, alors j’ai écrit les protocoles d’Espressif, de SAM-BA et des AVR à partir de leur documentation et du comportement des chargeurs. esptool et avrdude sont sous GPL et nanoflash ne l’est pas : je n’ai copié aucun code chez eux.

Une page web doit aussi rester légère. Chaque module WebAssembly a une limite de 256 000 octets après compression. C’est surtout à cause d’elle que seul l’outil en ligne de commande gérera les sondes de débogage : la bibliothèque qu’il me faudrait pèse plusieurs mégaoctets.

## Un fichier pour la mémoire

Chaque fabricant a aussi sa façon de découper la mémoire flash en partitions. Avec nanoflash, on l’écrit une fois :

```toml
[flash]
size = "8 MiB"

[[partition]]
name = "bootloader"
role = "bootloader"
offset = 0x0
size = "32 KiB"

[[partition]]
name = "partition-table"
role = "partition-table"
offset = 0x8000
size = "4 KiB"

[[partition]]
name = "application"
role = "firmware"
size = "3 MiB"
alignment = "64 KiB"

[[partition]]
name = "storage"
role = "storage"
size = "remaining"
```

nanoflash calcule les autres adresses et, pour un ESP32, écrit la table de partitions. Un firmware en Rust peut lire le même fichier à la compilation : le programme et l’outil qui le flashe utilisent les mêmes adresses.

## Ce qui n’a pas encore vu de vraie carte

La plupart des tests tournent sans matériel : des échanges enregistrés, et des émulateurs des puces et de leurs chargeurs. Ils attrapent beaucoup d’erreurs, mais un émulateur n’est pas une carte. J’ai flashé une vraie Arduino Nano 33 BLE. D’autres attendent encore :

- Les cartes AVR, comme la Uno, et les cartes à SAMD21 n’ont été testées qu’avec des chargeurs d’amorçage émulés.
- Les cartes STM32, par USB, n’ont été testées qu’avec un simulateur que j’ai écrit. Pareil pour le RP2350 de la Raspberry Pi Pico 2, qui n’est pas encore dans une version publiée.
- Pour les cartes qui apparaissent comme une clé USB, nanoflash copie le fichier mais ne peut pas vérifier le résultat. Aucune carte de ce type n’a encore été testée.

Si vous avez une de ces cartes, [dites-moi ce qui se passe](https://github.com/AlixANNERAUD/nanoflash/issues).

## Pour aller plus loin

- [Flasher une carte depuis le navigateur](https://alixanneraud.github.io/nanoflash/flasher/)
- [Documentation](https://alixanneraud.github.io/nanoflash/), avec [les outils que j’ai regardés avant](https://alixanneraud.github.io/nanoflash/explanation/prior-art.html)
- [Code source](https://github.com/AlixANNERAUD/nanoflash), sous licence MIT ou Apache-2.0
- [La commande sur crates.io](https://crates.io/crates/nanoflash-cli)
