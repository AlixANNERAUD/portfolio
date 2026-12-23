---
title: "Fronde : serveur d’agent personnel auto-hébergé en Rust"
description: "Un serveur d’agent personnel auto-hébergé en Rust : un chat web sur ses propres abonnements, et une mémoire, un agenda et des outils partagés par MCP."
---

# Fronde : un seul binaire entre vos agents et vos outils

Je voulais un assistant toujours allumé, à la maison, pour moi et ma famille : qui connaisse l’agenda, envoie des rappels et se souvienne de ce qu’on lui dit. J’en ai installé un qui existait déjà, et j’ai abandonné : trop pénible à configurer. Un autre était beaucoup trop lourd. Aucun des deux ne savait parler tout seul à mon serveur d’agenda.

J’ai donc commencé Fronde en novembre 2026. Il ne contient pas de modèle. Il pilote les agents de code que je paie déjà par abonnement, et leur donne une mémoire, un agenda et des outils qui restent sur ma machine. Je lui parle dans une page web. D’autres agents, sur d’autres ordinateurs, peuvent utiliser la même mémoire et les mêmes outils par [MCP](https://modelcontextprotocol.io), un protocole commun fait pour ça.

Une _fronde_ est l’arme du petit contre les géants. _La Fronde_ est aussi une révolte française contre le pouvoir central, au XVII<sup>e</sup> siècle. Ici, les géants sont les plateformes.

## Ce sur quoi j’ai changé d’avis

Le projet a quelques semaines, et il est déjà revenu sur plusieurs décisions. Je les écris toutes, avec leur prix, dans [la documentation](https://github.com/AlixANNERAUD/fronde/tree/main/docs/src/explanation/decisions).

### L’interface, deux fois

Le plan était du Rust partout. La première page web utilisait Leptos, et je l’ai remplacé par Dioxus dès le premier jour. Trois semaines plus tard, je suis passé à React. J’y gagne un seul ensemble d’outils modernes pour le chat et ses notifications. Les types viennent toujours du code Rust : la page et le serveur sont donc d’accord sur les messages.

### Un agent sans shell

Au début, l’agent n’avait que les outils que je lui donnais, et la recherche web. C’était plus sûr, et trop limité : une seule tâche peut demander des centaines d’appels à un outil de comptabilité ou à une archive de documents. Il a maintenant un shell et peut écrire des scripts. Le prix, c’est qu’il faut l’enfermer. Sous Linux, Fronde limite les fichiers qu’il peut atteindre. Sous macOS et Windows, non, et l’agent peut y lire et modifier tous vos fichiers.

### Des extensions en WebAssembly

Un service sans bon serveur MCP devait avoir son propre petit composant isolé. L’agenda et les rappels marchent comme ça, et ça continue. Mais Fronde atteint maintenant les autres services par leur serveur MCP, leur API ou une extension de navigateur. J’ai gelé les composants plutôt que d’entretenir un chemin de plus.

### Un serveur pour toute la famille

Partager des comptes et des conversations entre plusieurs personnes ajoutait du code partout. Maintenant, un serveur appartient à une personne. Une famille en a besoin d’un par membre, et peut ajouter un second programme qui connecte chacun et l’envoie vers le sien.

## Ce que j’ai gardé

Rien de ce qui est à l’écran ne peut être perdu. Chaque morceau de réponse est enregistré avant d’être affiché. Si le serveur plante ou si le téléphone perd sa connexion, la page ne redemande que ce qu’elle a manqué.

La mémoire est faite de fichiers texte. Je peux lire ce que l’assistant sait de moi, le corriger, et garder l’historique dans git.

L’agent cherche un outil quand il en a besoin. Avec une douzaine de services connectés, une liste complète ajouterait des centaines de descriptions d’outils à chaque requête.

## Où il en est

Il n’y a pas encore de version publiée, et certains messages n’existent encore qu’en français. Il faut son propre abonnement, et quand sa limite est atteinte, l’assistant attend comme tout le monde. L’un des quatre agents pris en charge peut utiliser une clé d’API payante à la place.

Mon ordre de priorités est écrit aussi : la simplicité, puis les fonctions et le confort, puis la sécurité. Certaines protections sont donc remises à plus tard, exprès.

## Pour aller plus loin

- [Code source et documentation](https://github.com/AlixANNERAUD/fronde)
- [Les décisions, une page chacune](https://github.com/AlixANNERAUD/fronde/tree/main/docs/src/explanation/decisions)
