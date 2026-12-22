---
title: "Fronde : serveur d’agent personnel auto-hébergé en Rust"
description: "Un serveur d’agent personnel auto-hébergé en Rust : un chat web sur ses propres abonnements, et une mémoire, un agenda et des outils partagés par MCP."
---

# Fronde : un seul binaire entre vos agents et vos outils

## Présentation

Fronde est un assistant personnel auto-hébergé. C’est un seul binaire Rust en deux couches.

- Le **hub** garde un seul ensemble d’outils et le sert par le Model Context Protocol (MCP) : une mémoire en fichiers Markdown, un agenda CalDAV avec des rappels, et les outils d’autres serveurs MCP. Tout client MCP atteint les mêmes outils sur `/mcp`, avec un jeton d’authentification.
- L’**assistant** pilote un agent de code par l’Agent Client Protocol (ACP) et affiche la conversation dans un chat web. Quatre fournisseurs d’agents ont un profil. Avec trois d’entre eux, l’agent est connecté avec l’abonnement du propriétaire, pas avec une clé d’API payante. Le quatrième peut utiliser une clé d’API. Chaque conversation garde son fournisseur et son modèle.

Fronde tourne sous la forme d’un seul binaire ou d’un seul conteneur, configuré par un seul fichier TOML. Les secrets restent dans des fichiers ou des variables d’environnement, jamais dans la configuration. L’interface du chat n’existe qu’en français pour l’instant. Le projet a démarré le 16 novembre 2026 et il est en développement actif, sans version publiée pour l’instant.

Une _fronde_ est l’arme du petit contre les géants, et _la Fronde_ fut la révolte française du XVII<sup>e</sup> siècle contre le pouvoir central. Ici, les géants sont les plateformes : Fronde utilise leurs agents par des abonnements que le propriétaire paie déjà, et garde la mémoire et les outils à la maison.

## Choix techniques

- **Des outils trouvés à la demande.** Les outils des serveurs MCP en amont restent hors de la liste d’outils. Un agent les trouve avec `search_tools` et les appelle avec `use_tool`. Avec une douzaine de serveurs, la liste mettrait sinon des centaines de schémas d’outils dans le contexte de chaque tour.
- **Des composants d’outils en WebAssembly.** L’agenda et les rappels sont des composants WebAssembly, exécutés par Wasmtime à travers une interface WIT. Un composant qui ne se charge pas est ignoré avec un avertissement. Fronde retente la connexion à un serveur en amont hors service, avec un délai croissant. Les calculs exacts tournent dans un CPython pour WASI isolé, avec la seule bibliothèque standard, sans fichiers ni réseau.
- **Un agent confiné sous Linux.** Chaque conversation a son propre processus d’agent. Il démarre par une chaîne de programmes, et chaque programme se remplace par le suivant. Quand un gestionnaire systemd utilisateur est présent, la première étape est un scope systemd avec des limites de mémoire, de processeur et de tâches. Ensuite, une étape `fronde __confine` ne garde que l’environnement utile à l’agent et le confine avec Landlock et seccomp. Sous macOS et Windows, l’agent tourne sans ce confinement.
- **Des fournisseurs décrits par des données.** Ce qui change d’un agent à l’autre tient dans un profil par fournisseur, des données plutôt que du code : les métadonnées de session, les options de permission qu’une carte peut proposer, l’emplacement du jeton de connexion et l’endroit où l’agent indique sa consommation de l’abonnement.
- **Rien à l’écran qu’un plantage puisse perdre.** Fronde numérote chaque événement d’un tour et l’écrit dans SQLite avant de l’envoyer aux pages ouvertes. Une page qui se reconnecte ne reçoit que les entrées qu’elle a manquées. L’identifiant de session est enregistré avec sa conversation, donc un redémarrage reprend la même conversation.
- **Une mémoire en fichiers simples.** `USER.md`, `MEMORY.md` et un journal daté gardent ce dont l’assistant se souvient. On peut y chercher et les versionner avec git. Les secrets enregistrés sont chiffrés avec XChaCha20-Poly1305.
- **Des clients.** Le chat web est une application React. Tauri en fait une application de bureau pour Linux, avec des versions expérimentales pour macOS et Windows, et un client Android de développement qui se connecte à un serveur. Une extension pour Chrome, Edge et Firefox permet au serveur d’atteindre un site au nom du propriétaire, avec ses cookies, sur les sites qu’il autorise.
- **Des décisions documentées.** La documentation suit la structure Diátaxis, et 27 fiches de décision expliquent la conception.

## Explorer le projet

- [Code source](https://github.com/AlixANNERAUD/fronde)
