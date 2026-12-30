---
title: "nanobom : suivi des vulnérabilités des SBOM"
description: "Outil auto-hébergé de suivi des vulnérabilités des SBOM en un conteneur : envois de la CI confrontés à OSV, failles exploitées en tête, builds risqués bloqués."
---

# nanobom : savoir ce que l’on livre, et ce qui est vraiment exploité

Je voulais savoir quand une dépendance de mes projets, ou d’un service que j’héberge, a une vulnérabilité connue. L’outil de référence pour cela est [OWASP Dependency-Track](https://dependencytrack.org). La version 4, celle que j’ai regardée, demandait au moins 2 Go de mémoire pour son seul serveur, et en recommandait 8. La version 5 l’a remplacée depuis, et part aussi de 2 Go. J’ai trouvé ça très lourd pour une liste de paquets.

J’ai cherché un outil plus léger qui fasse le même travail, sans en trouver. J’ai commencé nanobom, en Rust, le jour même.

La CI de chaque projet envoie un SBOM (la nomenclature d’un logiciel, c’est-à-dire la liste de ses composants), au format CycloneDX ou SPDX. nanobom le compare à [OSV](https://osv.dev), une base publique de vulnérabilités, à chaque envoi puis chaque nuit. Une nouvelle faille dans du vieux code apparaît donc sans nouveau build. Ma propre instance surveille nanobom lui-même et les services que j’héberge.

## Interroger OSV plutôt que le copier

Dependency-Track garde sa propre copie des bases de vulnérabilités, et compare lui-même les versions. nanobom envoie les noms et les versions des paquets à OSV, qui connaît déjà les règles de version de chaque écosystème, et garde les fiches reçues.

Il reste beaucoup moins de choses à faire tourner. nanobom est un seul conteneur de moins de 30 Mo à télécharger, et une instance vide utilise moins de 10 Mio de mémoire. Dependency-Track 5 demande trois conteneurs et 285 Mo. La [méthode et les autres mesures](https://alixanneraud.github.io/nanobom/explanation/compared-with-dependency-track.html) sont publiques.

En contrepartie, nanobom ne sait que ce qu’OSV sait, et il a besoin de sa réponse. Si OSV est injoignable, aucune vulnérabilité n’est ajoutée ni fermée. Une CI qui attend un verdict reçoit une erreur, pas un feu vert.

## Montrer d’abord ce qui est exploité

Une liste triée par sévérité est longue, et dit peu de ce que les attaquants utilisent vraiment. nanobom place en tête les vulnérabilités signalées comme exploitées par la CISA, l’agence américaine de cybersécurité, ou par l’ENISA, l’agence européenne. Il trie ensuite par sévérité, puis par EPSS, une estimation de la probabilité d’exploitation.

Ces sources ne connaissent que les identifiants CVE. Une vulnérabilité qui n’en a pas est triée par sa seule sévérité.

Depuis le 11 septembre 2026, le règlement européen sur la cyberrésilience donne aussi 24 heures aux fabricants pour envoyer une première alerte sur une vulnérabilité exploitée dans leur produit. nanobom peut lister les cas possibles, afficher les échéances et préparer le texte des rapports. [Il n’en envoie jamais](https://alixanneraud.github.io/nanobom/explanation/cra-reporting.html) : une personne décide.

## Un processus, un fichier de base de données

Il n’y a ni serveur de file d’attente ni serveur de cache : un seul processus, et un fichier SQLite, ou PostgreSQL si vous préférez. Ma propre instance utilise PostgreSQL. Les analyses passent donc l’une après l’autre, et un envoi peut attendre le précédent.

## Des détails qui comptent au quotidien

Une même vulnérabilité a souvent plusieurs noms : un chez GitHub, un dans la liste CVE, un dans la base de Rust. nanobom les réunit en une seule entrée, avec son historique. Quand le SBOM contient le graphe de dépendances, il nomme aussi la dépendance directe à mettre à jour, et pas seulement la bibliothèque enfouie quatre niveaux plus bas.

On peut ignorer une vulnérabilité, mais il faut donner un motif. On peut aussi donner une date de fin, et elle revient alors d’elle-même.

Si vous demandez une organisation dont vous n’êtes pas membre, la réponse est « introuvable », et non « interdit ». Les noms des autres ne fuitent pas.

Une [GitHub Action](https://github.com/AlixANNERAUD/nanobom-action) crée le SBOM, l’envoie et fait échouer le job à partir d’une sévérité choisie. Ailleurs, une commande `curl` suffit. nanobom répond aussi à [une partie de l’API de Dependency-Track](https://alixanneraud.github.io/nanobom/explanation/dependency-track.html) : certains pipelines existants n’ont besoin que d’une nouvelle adresse et d’une nouvelle clé.

## Ce qu’il ne fait pas

nanobom ne scanne rien : un composant absent du SBOM est invisible, et un composant sans package URL, son identifiant standard, n’est pas vérifié. Il ne sait pas non plus si votre programme appelle le code vulnérable. Ce jugement reste le vôtre.

Dependency-Track a plus de sources, plus de règles et plus d’intégrations. Pour un grand parc suivi par une équipe dédiée, prenez Dependency-Track.

## Pour aller plus loin

- [Code source](https://github.com/AlixANNERAUD/nanobom), sous licence Apache-2.0, avec un conteneur pour amd64 et arm64
- [Documentation](https://alixanneraud.github.io/nanobom/)
- [CycloneDX Tool Center](https://cyclonedx.org/tool-center/), qui référence nanobom
