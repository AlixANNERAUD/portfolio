---
title: "lvgl_theme_shadcn : thème LVGL façon shadcn"
description: "Un thème C99 qui habille chaque widget de LVGL 9 dans le style shadcn/ui, avec des palettes claires et sombres modifiables à l’exécution et des liaisons Rust."
---

# lvgl_theme_shadcn : le style shadcn/ui sur LVGL 9

Je n’aime pas le thème par défaut de LVGL. Le projet vient de là, et il n’y a pas de raison plus noble.

LVGL est la bibliothèque qui dessine l’interface de beaucoup de petits écrans pilotés par un microcontrôleur. shadcn/ui est une collection de composants React pour le web, avec des bordures fines et peu de couleurs. Ce thème donne à LVGL l’allure de shadcn/ui. On appelle une fonction au démarrage, et on continue à écrire du code LVGL ordinaire.

## Une soirée, puis le reste

Le premier commit date du 14 octobre 2026 à 19 h 20. Les panneaux et les boutons sont venus d’abord, puis les interrupteurs, les curseurs, les champs de texte et le calendrier. Le commit de la version 0.1.0 date de 0 h 06, la même nuit.

Ensuite, on découvre ce qui manque. Le widget LED était invisible, parce que rien ne dessinait son fond. Les aiguilles des cadrans l’étaient aussi, parce que les lignes n’avaient pas de style. En décembre, il me restait à corriger des poignées de curseur coupées.

## Ce qui ne survit pas au voyage depuis le web

shadcn/ui utilise des bordures translucides dans ses palettes sombres. LVGL les mélangerait avec ce qui se trouve dessous : le thème les remplace donc par des couleurs opaques.

Dans toutes les palettes de base de shadcn/ui, la couleur d’accent est la même que celle des fonds discrets. Un bouton sans fond, posé sur un panneau discret, ne changeait pas du tout quand on appuyait dessus. Sur un écran tactile, on appuie une deuxième fois, puis on accuse l’écran. Pour ces boutons, l’état appuyé mélange maintenant 15 % de la couleur du texte.

Sur le web, une graisse moyenne est une ligne de CSS. Dans LVGL, c’est une autre police, qui prend sa propre place dans la mémoire flash. Le thème accepte donc une police moyenne, et s’en passe si on n’en donne pas.

## Ce qu’il coûte

Il n’y a ni ombre, ni flou, ni dégradé : seulement des aplats et des bordures fines. Sur un Cortex-M4, le thème prend environ 16 Ko de code et de constantes. Il utilise aussi environ 6 Ko de mémoire par écran, mesurés sur une machine 32 bits.

On peut changer de palette pendant que le programme tourne, et les widgets existants changent de couleur sur place. Les LED font exception : leur couleur est fixée à la création.

## Une galerie qui sert aussi de test

Les images de la galerie ne sont pas là que pour faire joli. Les tests redessinent les mêmes scènes et les comparent à ces fichiers, avec une tolérance de 0,1 % des pixels. Si un changement déplace un bouton, un test échoue, et je dois regarder la nouvelle image avant de l’accepter.

Le thème demande LVGL 9.6 ou plus récent. Il n’habille pas les widgets qui montrent un média : images, GIF, vidéos ou QR codes. Xila l’utilise pour sa propre interface.

## Explorer le projet

- [Code source et galerie](https://github.com/AlixANNERAUD/lvgl_theme_shadcn)
- [Liaisons Rust sur crates.io](https://crates.io/crates/lvgl_theme_shadcn)
- [Référencé dans awesome-shadcn-ui, rubrique Ports](https://github.com/birobirobiro/awesome-shadcn-ui#ports)
- [Dans le gestionnaire de bibliothèques Arduino](https://www.arduinolibraries.info/libraries/lvgl_theme_shadcn)
