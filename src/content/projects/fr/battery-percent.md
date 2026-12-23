---
title: "battery-percent : niveau de batterie en C99"
description: "Une bibliothèque C99, avec liaisons Rust no_std, qui convertit la tension d’une batterie en pourcentage de charge grâce à des courbes de décharge mesurées."
---

# battery-percent : de la tension au pourcentage de charge

Une cellule lithium-polymère affiche 3,7 V au repos. Il en reste combien ? Si l’on trace une ligne droite entre 3,0 V pour vide et 4,2 V pour pleine, la réponse est 58 %. La courbe de décharge d’une cellule typique dit 13 %.

Je connais bien la ligne droite : la bibliothèque que j’ai publiée en 2021, pour mes propres projets, l’utilisait. En octobre 2026, je l’ai réécrite de zéro, avec de vraies courbes de décharge.

| Tension au repos | Ligne droite | Courbe LiPo |
| --- | --- | --- |
| 4,0 V | 83 % | 79 % |
| 3,9 V | 75 % | 62 % |
| 3,8 V | 67 % | 43 % |
| 3,7 V | 58 % | 13 % |
| 3,6 V | 50 % | 4 % |

Les deux sont d’accord en haut, et c’est pour ça que l’erreur passe inaperçue. Puis la batterie « à moitié pleine » s’éteint.

## Une tension entre, un pourcentage sort

La bibliothèque contient des courbes pour les cellules LiPo, Li-ion 18650, LiFePO4, NiMH et alcalines. Elles viennent de fiches techniques, d’une note d’application et de mesures en laboratoire, et le README donne la source de chacune. On peut aussi lui fournir la courbe de ses propres cellules.

La version de 2021 lisait elle-même la broche, elle était donc liée à Arduino. La nouvelle reçoit des millivolts et renvoie un pourcentage, et la façon de mesurer ne la regarde pas. C’est du C99 simple, sans virgule flottante ni allocation de mémoire, environ 1 Ko de flash sur un Cortex-M4 d’après le README. Le même code tourne sur n’importe quel microcontrôleur, et dans des tests sur un ordinateur. Une crate Rust `no_std` est posée par-dessus.

## Un chiffre qui ne saute pas

Quand un moteur ou une radio démarre, la tension baisse. Quand l’appareil s’arrête, elle remonte, et le pourcentage avec. Personne ne croit une batterie qui passe toute seule de 40 à 45 %.

Deux outils facultatifs s’en occupent. L’un fait la moyenne des mesures. L’autre décide quoi afficher : le chiffre ne fait que descendre pendant la décharge, que monter pendant la charge, et bouge d’un point au plus par intervalle de temps, à vous de choisir lequel.

## Quand ne pas l’utiliser

La tension ne donne qu’une estimation. Elle est bonne au repos et à température ambiante, moins bonne quand la batterie débite beaucoup, dans le froid ou avec une vieille cellule. Le LiFePO4 est le cas difficile : entre 40 et 90 %, sa tension ne change que d’environ 50 mV.

S’il vous faut de la précision et que vous concevez la carte, ajoutez une puce de jauge de batterie. Cette bibliothèque sert quand on n’a qu’une broche qui mesure une tension.

## Pour aller plus loin

- [Code source, courbes et exemples](https://github.com/AlixANNERAUD/battery-percent), sous licence MIT
- [battery-percent sur crates.io](https://crates.io/crates/battery-percent), pour Rust
- [battery-percent dans le registre PlatformIO](https://registry.platformio.org/libraries/alix-anneraud/battery-percent), pour le C et le C++
