---
title: "recto : impression et numérisation auto-hébergées"
description: "Serveur d’impression et de numérisation auto-hébergé en Rust : application web, imprimante et scanner AirPrint et eSCL sans pilote, prix, quotas et SSO."
---

# recto : un seul endroit pour imprimer et numériser à la maison ou au bureau

J’ai deux imprimantes chez moi : une vieille laser, d’avant l’impression sans pilote, et une jet d’encre qui fait aussi scanner. J’en avais assez de réinstaller leurs pilotes sur chaque ordinateur. Je voulais un seul serveur qui garde les pilotes, avec une page web par-dessus, à la PaperCut mais pour une maison.

Je n’ai pas trouvé d’application auto-hébergée et maintenue qui fasse les deux. La réponse habituelle, ce sont deux outils côte à côte, par exemple [scanservjs](https://github.com/sbs20/scanservjs) pour le scanner et une autre page pour les imprimantes. J’ai donc écrit recto, en Rust.

[CUPS](https://www.cups.org) et [SANE](http://www.sane-project.org) parlent au matériel. recto ajoute une page web, et se comporte aussi comme une imprimante et un scanner réseau qu’un téléphone ou un ordinateur ajoute sans pilote, par AirPrint, IPP Everywhere ou eSCL. On se connecte avec un compte local ou par OpenID Connect. Les administrateurs fixent les prix et les quotas, et consultent les rapports d’usage.

## Deux choix et leur coût

### Ajouter une base de données pour les quotas

La première version n’avait pas de base. CUPS connaissait déjà les imprimantes et les travaux : je n’avais rien à stocker.

Puis j’ai voulu des comptes, et limiter ce que chacun imprime. Un quota doit refuser un travail avant l’impression, et beaucoup d’imprimantes ne disent jamais à CUPS combien de pages sont sorties. recto compte donc les pages lui-même. Il inscrit chaque travail dans un registre, avec ses pages, ses feuilles et son coût, et un quota additionne les lignes de sa période. Une nouvelle règle s’applique donc tout de suite, même aux pages de la semaine dernière. Comme le comptage a lieu avant, un travail annulé à mi-chemin compte en entier. La vérification et l’écriture se font dans la même transaction. Sinon, deux travaux envoyés au même moment pourraient tous les deux utiliser la dernière page.

La base est un fichier SQLite, ou PostgreSQL si vous en avez déjà un.

### Charger la bibliothèque du scanner plutôt qu’appeler une commande

Le plus simple pour numériser est de lancer la commande `scanimage`. Si le pilote d’un scanner plante, seule cette commande meurt. Mais ses options arrivent sous forme de texte à analyser, et l’avancement est difficile à suivre.

J’ai choisi de charger directement la bibliothèque de SANE, avec [des bindings que je maintiens](https://github.com/AlixANNERAUD/libsane_rust). La page peut alors proposer exactement ce que votre scanner sait faire, et vous dire que le papier est coincé. En contrepartie, un pilote qui plante peut emporter recto avec lui. La bibliothèque n’est pas non plus faite pour plusieurs fils d’exécution : un seul la possède, et les numérisations passent l’une après l’autre. Pour une maison, je l’accepte.

## Des détails qui m’auraient agacé

recto peut enregistrer une numérisation dans un dossier que [Paperless-ngx](https://docs.paperless-ngx.com) surveille. S’il y écrivait directement le fichier, Paperless pourrait attraper la moitié d’un document. Sur la plupart des systèmes de fichiers, il l’écrit donc sous un nom caché, puis lui donne son nom définitif en une seule étape, sans remplacer un autre fichier.

Par défaut, un document envoyé depuis un téléphone ne s’imprime pas tout de suite. Il attend que son propriétaire choisisse une imprimante dans recto, qui vérifie alors le quota. Chaque appareil a son propre mot de passe, aléatoire, que recto affiche une fois et ne garde que sous forme d’empreinte. Si je perds mon téléphone, je révoque ce mot de passe et rien d’autre ne change.

L’impression et l’annulation sont de simples formulaires HTML, rendus côté serveur avec [Leptos](https://leptos.dev). Elles marchent sans JavaScript. WebAssembly gère les parties interactives, comme l’aperçu de la numérisation et la sélection de la zone.

## Ce qui coince encore

Ajouter recto à un téléphone ou à un ordinateur reste expérimental sous Windows, iOS et Android, et je ne l’ai pas encore vérifié sur de vrais ordinateurs sous macOS et Linux. La page web n’a pas cette limite.

Mon propre scanner a demandé un réglage à la main. Il ne parle pas eSCL, et la découverte automatique ne traverse pas le réseau par défaut de Docker. J’ai dû trouver l’adresse de son service de numérisation et l’écrire dans un fichier de configuration.

recto ne convertit pas non plus les documents Office. Il faudrait ouvrir chaque fichier envoyé avec un logiciel comme LibreOffice, ce qui est un risque pour la sécurité : on exporte donc d’abord en PDF.

## Pour aller plus loin

- [Code source](https://github.com/AlixANNERAUD/recto), sous licence Apache-2.0, avec un conteneur pour amd64 et arm64
- [Documentation](https://alixanneraud.github.io/recto/) en anglais, dont [une comparaison avec d’autres installations](https://alixanneraud.github.io/recto/explanation/compared-with-other-setups.html)
- Deux de mes crates utilisées par recto : [getargs-derive](/fr/projects/getargs-derive) pour la ligne de commande et [embedded-i18n](/fr/projects/embedded-i18n) pour les traductions
