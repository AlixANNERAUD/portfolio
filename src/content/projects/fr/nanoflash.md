---
title: "nanoflash : un outil Rust pour flasher des cartes"
description: "Un outil Rust qui flashe des cartes ESP32, Arduino, STM32 et Raspberry Pi Pico au terminal, avec Cargo ou au navigateur, et vérifie tout avant d’effacer."
---

# nanoflash : un seul outil pour flasher des cartes, au terminal et dans le navigateur

Pour mettre un programme sur un ESP32, on utilise esptool. Sur une Arduino Nano 33 BLE, c’est bossac. Sur une Arduino Uno, c’est avrdude. Trois cartes sur le bureau, c’est trois outils, trois façons de décrire la mémoire et trois familles de messages d’erreur.

En novembre 2026, j’ai cherché un seul outil pour tout ça, qui marche aussi dans une page web. [probe-rs](https://probe.rs) s’en approche, mais il lui faut une sonde de débogage, alors qu’un câble USB suffit à ces cartes. Chaque outil web que j’ai trouvé gérait un seul fabricant ou un seul protocole. J’ai commencé nanoflash le lendemain.

Il est écrit en Rust. Il marche en ligne de commande, derrière `cargo run`, et dans Chrome, Edge ou Opera. Firefox 151 devrait aussi atteindre les cartes à port série, mais je ne l’ai pas essayé avec une carte. [Xila](/fr/projects/xila) flashe ses cartes avec.

## Rien n’est effacé tant que tout n’est pas vérifié

Le pire moment pour découvrir une erreur, c’est après l’effacement. nanoflash lit d’abord chaque image et vérifie sa taille, sa position, que rien ne se chevauche, et son empreinte si vous en donnez une. Ensuite il se connecte, apprend ce que la puce et son chargeur d’amorçage permettent, et vérifie de nouveau. Un fichier refusé coûte un message d’erreur, et l’ancien programme est toujours sur la carte.

Il reste un piège que je n’ai pas pu supprimer. Sur les cartes Arduino à SAMD21, le chargeur d’amorçage ne sait pas effacer une seule zone : il efface tout, d’une adresse jusqu’à la fin de la mémoire. Si vous gardiez des données après le programme, elles sont perdues. nanoflash indique quelles partitions il a effacées.

Mettre à jour un ESP32 déjà en service a son propre piège : le nouveau programme attend peut-être une autre table de partitions que celle de la puce. On peut donner à nanoflash la table attendue. Il compare les deux avant d’effacer quoi que ce soit, et s’arrête si elles diffèrent.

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

La plupart des tests tournent sans matériel : des échanges enregistrés, et des émulateurs des puces et de leurs chargeurs. Ils attrapent beaucoup d’erreurs, mais un émulateur n’est pas une carte. nanoflash a flashé pour de vrai un ESP32, un ESP32-S3, une Arduino Nano 33 BLE, une Uno et une Mega 2560, et même la petite puce qui gère le port USB de la Mega. La documentation [dit ce qui a été relevé pour chacune](https://alixanneraud.github.io/nanoflash/reference/hardware-validation.html). D’autres attendent encore :

- Les cartes STM32 et les Raspberry Pi Pico et Pico 2 n’ont été testées qu’avec des simulateurs que j’ai écrits. Si j’ai mal compris une puce, le simulateur l’a mal comprise avec moi.
- Les cartes à SAMD21, l’Arduino Nano et l’ESP32-C3 n’ont été testés qu’avec des émulateurs, et les Arduino Leonardo et Micro qu’avec des sessions de test. Les autres variantes de l’ESP32, comme le C6, n’ont même pas eu droit à un émulateur.
- Pour les cartes qui apparaissent comme une clé USB, nanoflash copie le fichier mais ne peut pas vérifier le résultat. Aucune carte de ce type n’a encore été testée.

Si vous avez une de ces cartes, [dites-moi ce qui se passe](https://github.com/AlixANNERAUD/nanoflash/issues).

## Pour aller plus loin

- [Flasher une carte depuis le navigateur](https://alixanneraud.github.io/nanoflash/flasher/)
- [Documentation](https://alixanneraud.github.io/nanoflash/), avec [les outils que j’ai regardés avant](https://alixanneraud.github.io/nanoflash/explanation/prior-art.html)
- [Code source](https://github.com/AlixANNERAUD/nanoflash), sous licence MIT ou Apache-2.0
- [La commande sur crates.io](https://crates.io/crates/nanoflash-cli)
