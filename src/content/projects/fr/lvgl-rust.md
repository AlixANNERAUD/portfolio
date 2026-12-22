---
title: "lvgl-rust : bindings Rust sûrs pour LVGL 9"
description: "Bindings Rust no_std sûrs pour LVGL 9, générés depuis votre lv_conf.h : sans allocateur, sans verrou ni objet fantôme, pour microcontrôleurs et WebAssembly."
---

# lvgl-rust : LVGL 9 en Rust sûr, sur microcontrôleur

## Présentation

`lvgl-rust` permet à un programme Rust de construire une interface embarquée avec [LVGL](https://lvgl.io) 9, la bibliothèque graphique C pour microcontrôleurs, sans écrire `unsafe` à chaque appel. Il est `no_std` et n’alloue rien par défaut. Il cible les puces ESP32, STM32, RP2040 et nRF, les cœurs RISC-V, Linux embarqué, WebAssembly et les simulateurs de bureau. Les crates `lvgl-rust` et `lvgl-rust-sys` sont sur crates.io, sous licence MIT. La version actuelle est construite pour LVGL 9.6.0. Le dépôt date de septembre 2024.

Dans LVGL, supprimer un panneau libère aussi ses boutons. Que devient alors la poignée Rust qu’on avait gardée pour l’un d’eux ? Dans [Delete the panel, bury the button](https://blog.dera.page/posts/rust-c-ownership/) (DeraPage, en anglais), je pars d’un bogue rencontré dans Xila pour expliquer pourquoi `lvgl-rust` distingue les vues empruntées des poignées qu’on peut conserver.

[Xila](/fr/projects/xila) l’utilise pour sa couche graphique, au moyen de sessions et de poignées. Le thème `lvgl_theme_shadcn` cible le même LVGL 9 et a ses propres bindings Rust.

C’est un projet distinct du dépôt amont `lvgl/lv_binding_rust`, auquel j’ai aussi contribué (voir la [page À propos](/fr/about)).

## Choix techniques

- **Une sûreté acquise par construction.** Une vue comme `&Label` emprunte la session : elle ne peut pas survivre à un appel qui risque de supprimer des objets. Créer, supprimer et déplacer des objets exige un accès exclusif. Une poignée peut être stockée et envoyée entre threads, et renvoie `Error::Dead` dès que son objet a disparu. Un audit du graphe d’appels de LVGL décide quelle fonction exige quel accès. Une suite de tests qui doivent échouer à la compilation, Miri, loom et AddressSanitizer le vérifient en CI.
- **Ni allocateur ni verrou.** Le cœur et les enveloppes générées n’allouent rien : les pilotes, les styles et les gestionnaires vivent dans des `static`, et les styles constants restent en flash. Les fermetures et les images possédées n’utilisent le tas de LVGL qu’avec la fonctionnalité `heap`. La crate ne prend jamais de verrou. L’application implémente `LvglAccess` sur le garde du verrou qu’elle possède déjà, qui peut être un mutex, un mutex de RTOS ou une section critique.
- **Généré pour votre configuration.** LVGL se configure à la compilation avec `lv_conf.h`. `lvgl-rust-sys` compile LVGL pour ce fichier, et le script de build de `lvgl-rust` génère l’API sûre à partir des bindings exacts de ce build. Un widget que la configuration désactive est absent de l’API, et ce qui n’est pas encore enveloppé reste accessible par les bindings bruts.
- **Un surcoût mesuré.** Sur un ordinateur, un setter appelé par une vue coûte à peu près autant que l’appel C brut (1,6 ns contre 1,7 ns), et un événement atteint une fermeture Rust 2,0 à 2,6 ns plus tard qu’un rappel C brut. L’empreinte sur Cortex-M0 est de quelques kilo-octets de code. Le dépôt régénère et publie ces mesures, et la CI impose des budgets de taille.
- **Compilé en CI pour la plupart des cibles.** Cortex-M0, M4F et M33, RISC-V (RV32IMC) et WebAssembly sont compilés, et les tests s’exécutent sous Linux et sous WASI. Les builds Xtensa (ESP32) et Emscripten ne font pas partie de la CI.
- **Un chemin de migration.** La crate sûre s’appuie sur la crate brute sans la modifier : un code existant peut migrer module par module.

## Explorer le projet

- [Code source](https://github.com/AlixANNERAUD/lvgl_rust)
- [Documentation de l’API sur docs.rs](https://docs.rs/lvgl-rust)
- [Crate sur crates.io](https://crates.io/crates/lvgl-rust)
- [Bindings bruts sur crates.io](https://crates.io/crates/lvgl-rust-sys)
