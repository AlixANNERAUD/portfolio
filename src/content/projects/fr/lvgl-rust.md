---
title: "lvgl-rust : bindings Rust sûrs pour LVGL 9"
description: "Bindings Rust no_std sûrs pour LVGL 9, générés depuis votre lv_conf.h : sans allocateur, sans verrou ni objet fantôme, pour microcontrôleurs et WebAssembly."
---

# lvgl-rust : LVGL 9 en Rust sûr, sur microcontrôleur

[Xila](/fr/projects/xila) dessine son interface avec [LVGL](https://lvgl.io), une bibliothèque graphique en C pour microcontrôleurs. En juillet 2024, la crate Rust du projet LVGL en était encore à la version 8. Je lui envoyais des corrections, et j’ai demandé que ses bindings bruts aient [leur propre dépôt](https://github.com/lvgl/lv_binding_rust/issues/176), pour suivre LVGL 9 sans attendre le reste. L’issue est toujours ouverte.

En septembre 2024, j’ai créé le dépôt moi-même. Pendant deux ans, il n’a contenu que des bindings bruts : chaque appel était `unsafe`, et le compilateur me souhaitait bonne chance. La couche sûre date d’octobre 2026.

## Supprimer le panneau, et le bouton avec

Dans LVGL, supprimer un panneau libère aussi ses boutons. Si Rust garde un pointeur vers l’un d’eux, rien dans ce pointeur ne dit que le bouton n’existe plus.

`lvgl-rust` a donc deux façons de désigner un objet. Une vue, comme `&Label`, sert tout de suite : elle emprunte la session, et le compilateur refuse qu’elle survive à un appel qui risque de supprimer des objets. Une poignée sert plus tard : on peut la stocker ou l’envoyer à un autre thread, et elle répond `Error::Dead` dès que l’objet a disparu, quel que soit le responsable.

Je n’ai pas réussi du premier coup. Trois semaines après la première version, du code sûr pouvait encore supprimer une fenêtre de Xila qui appartenait à une autre partie du système, et l’appel renvoyait `Ok(())`. Je raconte cette histoire dans [Delete the panel, bury the button](https://blog.dera.page/posts/rust-c-ownership/), sur DeraPage (en anglais).

## C’est toujours la liste déroulante

Certains appels d’apparence anodine peuvent déplacer ou supprimer des objets. On cache le bouton qui a le focus, et le focus passe à l’objet suivant. Si c’est une liste déroulante, elle peut s’ouvrir, et sa liste change alors de parent. Un simple setter vient de réorganiser l’arbre.

Personne ne peut trier deux mille fonctions C à la main sans se tromper. Un outil lit donc le graphe d’appels de LVGL et décide quelles fonctions exigent un accès exclusif. Sur 1 983 fonctions, 442 sont dans ce cas. Pour 394 d’entre elles, le chemin relevé par l’outil passe par la liste déroulante.

Si une nouvelle version de LVGL ajoute un tel chemin, la fonction passe du côté exclusif, et les programmes qui comptaient sur l’ancien comportement ne compilent plus. C’est pénible, mais au bon moment.

## Ni allocateur ni verrou

Par défaut, la crate n’alloue rien : les pilotes et les styles vivent dans des `static`. Les fermetures qui capturent des variables demandent la fonctionnalité `heap`, et utilisent le tas de LVGL.

Par défaut, elle ne prend pas de verrou non plus. Un Cortex-M0 n’a pas d’instruction compare-and-swap : un spinlock portable n’y était pas possible. Et votre programme a déjà un verrou, qui peut être un mutex ou une section critique. Vous écrivez un seul `unsafe impl` sur son garde, pour promettre qu’il protège LVGL, et le reste de votre code peut rester sûr.

LVGL se configure à la compilation, dans un fichier nommé `lv_conf.h`. L’API sûre est générée à partir du même fichier : un widget désactivé n’existe pas en Rust.

## Ce que ça coûte

Sur un ordinateur, un setter appelé par une vue prend 1,6 ns, et l’appel C brut 1,7 ns. Je ne prétends pas aller plus vite que le C : c’est un match nul. Un événement atteint une fermeture Rust 2,0 à 2,6 ns plus tard qu’une fonction de rappel en C.

Sur un Cortex-M0, la couche sûre ajoute 5 182 octets de code et 228 octets de mémoire statique, avec de la place pour 16 poignées. Le dépôt [régénère ces mesures](https://github.com/AlixANNERAUD/lvgl_rust/blob/main/documentation/reference/overhead.md), et la CI échoue quand le code dépasse son budget de taille. Je n’ai pas publié de temps mesurés sur un microcontrôleur.

## À savoir avant de l’utiliser

- La CI compile pour Cortex-M0, M4F et M33, RISC-V et WebAssembly, mais pas pour Xtensa, le processeur de l’ESP32 et de l’ESP32-S3.
- La crate rend sûr le côté Rust. Un bug dans LVGL reste un bug dans LVGL. J’en ai corrigé deux [en amont](/fr/about), tous les deux dans la liste déroulante, évidemment.
- Une poignée compte les réutilisations de son emplacement sur 16 bits. Après 65 536 réutilisations, une vieille poignée peut désigner un autre objet.
- Elle est jeune : la première version sur crates.io date du 28 octobre 2026. La documentation [la compare aux autres solutions](https://github.com/AlixANNERAUD/lvgl_rust/blob/main/documentation/explanation/alternatives.md), et dit quand choisir l’une d’elles.

## Pour aller plus loin

- [Démonstration dans le navigateur](https://alixanneraud.github.io/lvgl_rust/) : un petit panneau de commande, compilé en WebAssembly
- [Code source](https://github.com/AlixANNERAUD/lvgl_rust), sous licence MIT
- [Documentation de l’API sur docs.rs](https://docs.rs/lvgl-rust)
- [Crate sûre](https://crates.io/crates/lvgl-rust) et [bindings bruts](https://crates.io/crates/lvgl-rust-sys) sur crates.io
