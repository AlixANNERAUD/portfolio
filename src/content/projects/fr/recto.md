---
title: "recto : impression et numérisation auto-hébergées"
description: "Serveur d’impression et de numérisation auto-hébergé en Rust : application web, imprimante et scanner AirPrint et eSCL sans pilote, prix, quotas et SSO."
---

# recto : un seul endroit pour imprimer et numériser à la maison ou au bureau

## Présentation

`recto` est un serveur d’impression et de numérisation auto-hébergé. Il réunit sur une page web les imprimantes d’un serveur CUPS et les scanners gérés par SANE, et il se comporte aussi comme une imprimante et un scanner réseau que les ordinateurs et les téléphones ajoutent sans pilote. Chaque appareil l’ajoute depuis sa boîte de dialogue d’impression ou son application de numérisation, par AirPrint, IPP Everywhere ou eSCL. Une numérisation se télécharge ou s’enregistre dans un dossier, par exemple le dossier de consommation de [Paperless-ngx](https://docs.paperless-ngx.com). Les personnes se connectent avec des comptes locaux ou avec un fournisseur OpenID Connect. Les administrateurs fixent des prix et des quotas par imprimante et consultent des rapports d’usage. recto est publié sous la forme d’un seul conteneur sans privilèges root, pour amd64 et arm64, avec un fichier SQLite ou PostgreSQL, sous licence Apache-2.0. Les versions 0.1.0 à 0.1.4 sont sorties le 23 novembre 2026.

recto s’adresse aux homelabs, aux familles, aux associations et aux petits bureaux. C’est une alternative légère au partage d’imprimantes depuis un ordinateur de bureau, et à une suite de gestion d’impression pour quelques imprimantes.

## Choix techniques

- **Une couche web au-dessus de CUPS et de SANE.** recto ne gère ni les pilotes, ni les langages de description de page, ni les protocoles des appareils. C’est un client IPP de CUPS : il envoie les PDF, JPEG et PNG tels quels, et CUPS les convertit pour chaque imprimante. Les options de la page d’impression sont celles que CUPS déclare pour l’imprimante choisie.
- **recto est aussi une imprimante.** Il parle IPP dans l’autre sens : un ordinateur ou un téléphone peut l’ajouter comme imprimante réseau sans pilote. Les routes tournent dans le même processus, derrière le même proxy inverse et le même certificat. Chaque appareil a son propre mot de passe, révocable : 160 bits aléatoires, affichés une seule fois et stockés sous forme d’empreinte SHA-256. Un document venu d’un appareil est retenu jusqu’à ce que son propriétaire choisisse une imprimante, ce qui empêche une boîte de dialogue d’impression de contourner les quotas.
- **libsane dans un seul fil d’exécution.** libsane n’est pas thread-safe : recto la charge dans son propre processus et un seul fil la possède. Chaque demande de liste des scanners, de lecture des options ou de numérisation est un message envoyé à ce fil. Les numérisations s’exécutent une par une, dans l’ordre d’arrivée. Chaque page est compressée dès sa lecture, si bien qu’un long lot passé par le chargeur consomme peu de mémoire.
- **Enregistrer une numérisation ne perturbe pas un outil de surveillance de dossier.** Le fichier reçoit d’abord un nom caché, est écrit sur le disque, puis reçoit son nom définitif en une seule étape qui refuse de remplacer un fichier existant. L’outil voit un fichier complet, une seule fois, et une nouvelle numérisation n’écrase jamais une plus ancienne.
- **Des quotas calculés sur un registre.** Chaque travail est inscrit dans un registre avec ses pages, ses feuilles et son coût. Une règle de quota additionne les lignes du registre de sa fenêtre en cours : une règle modifiée s’applique tout de suite et les périodes glissantes sont exactes. La vérification et l’écriture ont lieu dans une même transaction, si bien que deux travaux envoyés en même temps ne peuvent pas utiliser tous les deux la dernière page.
- **Mots de passe et connexion.** Les mots de passe locaux sont hachés avec Argon2id et les tentatives sont limitées par adresse de client. L’authentification unique utilise OpenID Connect avec PKCE. Les sessions sont stockées dans la base de données : une mise à jour ne déconnecte personne.
- **Une interface qui fonctionne sans JavaScript.** Les pages sont écrites avec [Leptos](https://leptos.dev) et rendues côté serveur. L’impression et l’annulation sont de simples formulaires HTML. Des îlots WebAssembly ajoutent les parties interactives : le formulaire d’impression, la liste des travaux et la page de numérisation, avec son aperçu et la sélection de zone. L’interface existe en français et en anglais.
- **Construit avec mes autres crates.** La ligne de commande est analysée avec [getargs-derive](/fr/projects/getargs-derive) et les traductions de l’interface viennent de [embedded-i18n](/fr/projects/embedded-i18n). J’ai écrit ces deux bibliothèques.

## Explorer le projet

- [Code source](https://github.com/AlixANNERAUD/recto)
- [Documentation : tutoriels, guides pratiques, référence et explications](https://alixanneraud.github.io/recto/)
