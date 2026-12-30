import type { Localized } from "./types.ts";

/**
 * Merged pull requests to other people's open-source projects, newest
 * project first. Only merged work is listed, each with links to the pull
 * requests themselves so every line can be checked. The About page shows
 * the first `RECENT_CONTRIBUTIONS` and folds the rest behind a toggle.
 */
export interface Contribution {
  project: string;
  repository: string;
  /** Year or year range of the merged pull requests. */
  period: string;
  summary: Localized;
  pulls: readonly { number: number; url: string }[];
}

/** Projects shown before the "show earlier" toggle on the About page. */
export const RECENT_CONTRIBUTIONS = 4;

const pull = (repository: string, number: number) => ({
  number,
  url: `https://github.com/${repository}/pull/${number}`,
});

export const contributions = [
  {
    project: "ESP-NN",
    repository: "espressif/esp-nn",
    period: "2026",
    summary: {
      en: "Fixes to Espressif’s neural network library. The 1x1 convolution for the ESP32-S3 crashed when the program had not given it its scratch buffer: it now prints an error and returns. The library compiles again outside ESP-IDF, and a build can send its error messages to its own log. Two more fixes are in the int8 softmax kernels. Shifts into the sign bit, which are undefined behavior in C, are gone, and the outputs do not change. When the sum of exponentials of a row reached 512, every value gave 127, the highest output. A row of 512 equal values is one such case. These rows now give the rounded probability.",
      fr: "Des corrections de la bibliothèque de réseaux de neurones d’Espressif. La convolution 1x1 pour l’ESP32-S3 plantait quand le programme ne lui avait pas donné son tampon de travail : elle affiche maintenant une erreur et s’arrête là. La bibliothèque compile de nouveau hors d’ESP-IDF, et on peut choisir, à la compilation, d’envoyer ses messages d’erreur dans son propre journal. Deux autres corrections concernent les noyaux softmax int8. Les décalages vers le bit de signe, un comportement indéfini en C, sont supprimés sans changer les résultats. Quand la somme des exponentielles d’une ligne atteignait 512, chaque valeur donnait 127, la sortie la plus haute. Une ligne de 512 valeurs égales en est un exemple. Ces lignes donnent maintenant la probabilité arrondie.",
    },
    pulls: [
      pull("espressif/esp-nn", 77),
      pull("espressif/esp-nn", 81),
      pull("espressif/esp-nn", 59),
      pull("espressif/esp-nn", 55),
    ],
  },
  {
    project: "smartcore",
    repository: "smartcorelib/smartcore",
    period: "2026",
    summary: {
      en: "A summary for the linear regression of this Rust machine learning library: standard errors, t-statistics, R², adjusted R² and F-statistic. Before, a program got the coefficients and nothing that said how far to trust them. The results match the values that NIST certifies for the Longley dataset, a classic test for regression code.",
      fr: "Un résumé pour la régression linéaire de cette bibliothèque d’apprentissage automatique en Rust : erreurs types, statistiques t, R², R² ajusté et statistique F. Avant, un programme recevait les coefficients, et rien qui dise à quel point s’y fier. Les résultats correspondent aux valeurs que le NIST certifie pour le jeu de données de Longley, un test classique pour les codes de régression.",
    },
    pulls: [pull("smartcorelib/smartcore", 674)],
  },
  {
    project: "progress-bar",
    repository: "Mubelotix/progress-bar",
    period: "2026",
    summary: {
      en: "Support for no_std in this Rust progress bar, so it runs on embedded targets without an operating system. It can run without an allocator, takes a clock from the caller, and writes to any output, including the serial ports of the drivers that implement embedded-io. Then a series of fixes and savings: 29 out of 100 no longer shows 28%, a line that would not change is not drawn again, and a small test firmware for Cortex-M4F is 37% smaller. It also supports NO_COLOR, fixes the estimated time left and a panic on non-ASCII names, and has a demo GIF recorded automatically for the README.",
      fr: "La prise en charge de no_std dans cette barre de progression en Rust, pour qu’elle fonctionne sur des cibles embarquées sans système d’exploitation. Elle peut se passer d’allocateur, reçoit son horloge de l’appelant et écrit vers n’importe quelle sortie, y compris les ports série des pilotes qui implémentent embedded-io. Puis une série de corrections et d’économies : 29 sur 100 n’affiche plus 28 %, une ligne qui ne changerait pas n’est pas redessinée, et un petit firmware de test pour Cortex-M4F est 37 % plus petit. Elle prend aussi en charge NO_COLOR, corrige le temps restant estimé et une panique sur les noms non ASCII, et a un GIF de démonstration enregistré automatiquement pour le README.",
    },
    pulls: [
      pull("Mubelotix/progress-bar", 27),
      pull("Mubelotix/progress-bar", 26),
      pull("Mubelotix/progress-bar", 25),
      pull("Mubelotix/progress-bar", 24),
      pull("Mubelotix/progress-bar", 23),
      pull("Mubelotix/progress-bar", 22),
      pull("Mubelotix/progress-bar", 21),
      pull("Mubelotix/progress-bar", 20),
      pull("Mubelotix/progress-bar", 18),
      pull("Mubelotix/progress-bar", 19),
      pull("Mubelotix/progress-bar", 17),
      pull("Mubelotix/progress-bar", 16),
      pull("Mubelotix/progress-bar", 15),
    ],
  },
  {
    project: "WAMR",
    repository: "wasm-micro-runtime/wasm-micro-runtime",
    period: "2025, 2026",
    summary: {
      en: "A memory-safety fix in the WebAssembly Micro Runtime, for builds whose host allocator receives the purpose of each allocation. The size of a linear memory of 4 GiB or more was cut to 32 bits, so a guest could read and write past the end of the block. The runtime now refuses such a size. Also instruction metering for the interpreters: the host can stop a call after a set number of instructions.",
      fr: "Une correction de sûreté mémoire dans le WebAssembly Micro Runtime, pour les builds dont l’allocateur de l’hôte reçoit l’usage de chaque allocation. La taille d’une mémoire linéaire de 4 Gio ou plus était tronquée à 32 bits, et un invité pouvait lire et écrire après la fin du bloc. Le moteur refuse maintenant une telle taille. S’y ajoute le comptage d’instructions pour les interpréteurs : l’hôte peut arrêter un appel après un nombre d’instructions donné.",
    },
    pulls: [
      pull("wasm-micro-runtime/wasm-micro-runtime", 5253),
      pull("wasm-micro-runtime/wasm-micro-runtime", 4122),
    ],
  },
  {
    project: "wasmi",
    repository: "wasmi-labs/wasmi",
    period: "2026",
    summary: {
      en: "A compilation-mode crate feature for this WebAssembly interpreter in Rust. The compilation mode is a runtime setting, so every binary contained the translators of all modes. The feature is on by default. A host that turns it off always uses lazy translation and does not contain the eager translation path. A small no_std RISC-V test program is 8.2% smaller without the feature. A module now reserves the exact size of its active data segments: on the benchmark modules of the repository, the memory kept after loading falls by up to 25.5%. Also a benchmark of indirect calls into host functions, and tests that a host function that grows a memory does not leave a stale cache in the caller.",
      fr: "Une fonctionnalité de crate compilation-mode pour cet interpréteur WebAssembly en Rust. Le mode de compilation est un réglage à l’exécution, donc chaque binaire contenait les traducteurs de tous les modes. La fonctionnalité est activée par défaut. Un hôte qui la désactive utilise toujours la traduction paresseuse et ne contient pas le chemin de traduction immédiate. Un petit programme de test no_std pour RISC-V est 8,2 % plus petit sans cette fonctionnalité. Un module réserve maintenant la taille exacte de ses segments de données actifs : sur les modules de banc d’essai du dépôt, la mémoire conservée après le chargement baisse jusqu’à 25,5 %. S’y ajoutent un banc d’essai des appels indirects vers des fonctions de l’hôte, et des tests vérifiant qu’une fonction de l’hôte qui agrandit une mémoire ne laisse pas de cache périmé dans l’appelant.",
    },
    pulls: [
      pull("wasmi-labs/wasmi", 2174),
      pull("wasmi-labs/wasmi", 2172),
      pull("wasmi-labs/wasmi", 2145),
    ],
  },
  {
    project: "tun2proxy",
    repository: "tun2proxy/tun2proxy",
    period: "2026",
    summary: {
      en: "In this Rust tool, which sends the traffic of a TUN interface through an HTTP or SOCKS proxy, the virtual DNS mode gave an empty answer to queries for SRV, TXT, MX and other records without addresses. mongodb+srv:// connection strings and SRV-based service discovery then failed. These queries now go through the proxy over TCP. At most 64 run at the same time, and a query that fails or takes more than 5 seconds gets a SERVFAIL answer. Since version 0.8.10, the releases also include a static aarch64 build for musl, which runs on Alpine Linux.",
      fr: "Dans cet outil Rust, qui fait passer le trafic d’une interface TUN par un proxy HTTP ou SOCKS, le mode DNS virtuel donnait une réponse vide aux requêtes d’enregistrements sans adresse, comme SRV, TXT ou MX. Les chaînes de connexion mongodb+srv:// et la découverte de services par SRV échouaient alors. Ces requêtes passent maintenant par le proxy en TCP. Au plus 64 s’exécutent en même temps, et une requête qui échoue ou dure plus de 5 secondes reçoit une réponse SERVFAIL. Depuis la version 0.8.10, les versions publiées comprennent aussi une compilation statique aarch64 pour musl, qui fonctionne sur Alpine Linux.",
    },
    pulls: [pull("tun2proxy/tun2proxy", 288), pull("tun2proxy/tun2proxy", 287)],
  },
  {
    project: "LVGL",
    repository: "lvgl/lvgl",
    period: "2026",
    summary: {
      en: "Two fixes to the dropdown widget. The open list kept reading its options after they were freed or replaced. A text longer than the button ran under the arrow symbol, and is now cut before it.",
      fr: "Deux corrections du widget de liste déroulante. La liste ouverte continuait de lire ses options après leur libération ou leur remplacement. Un texte plus long que le bouton passait sous le symbole de flèche, et il est maintenant coupé avant.",
    },
    pulls: [pull("lvgl/lvgl", 11023), pull("lvgl/lvgl", 10898)],
  },
  {
    project: "esp-idf-part",
    repository: "esp-rs/esp-idf-part",
    period: "2026",
    summary: {
      en: "Two crash fixes in this Rust library for ESP32 partition tables. An empty or one-byte input now returns the normal parser error instead of a panic. A table of more than 94 partitions does not fit the partition table area of ESP-IDF, and now returns an error when it is converted to binary.",
      fr: "Deux corrections de plantage dans cette bibliothèque Rust de tables de partitions de l’ESP32. Une entrée vide ou d’un octet renvoie maintenant l’erreur habituelle de l’analyseur au lieu d’une panique. Une table de plus de 94 partitions ne tient pas dans la zone de table de partitions d’ESP-IDF, et renvoie maintenant une erreur à la conversion en binaire.",
    },
    pulls: [pull("esp-rs/esp-idf-part", 45)],
  },
  {
    project: "espflash",
    repository: "esp-rs/espflash",
    period: "2026",
    summary: {
      en: "A new function in this ESP32 flashing tool, IdfBootloaderFormat::from_bytes, builds the image to write from the contents of a partition table and a bootloader instead of their file paths. Tools that run in a browser, without a file system, can use it. A bootloader file that cannot be read is now reported with its path.",
      fr: "Une nouvelle fonction de cet outil de programmation de l’ESP32, IdfBootloaderFormat::from_bytes, construit l’image à écrire à partir du contenu d’une table de partitions et d’un chargeur d’amorçage, et non de leurs chemins de fichiers. Les outils qui s’exécutent dans un navigateur, sans système de fichiers, peuvent l’utiliser. Un fichier de chargeur d’amorçage illisible est maintenant signalé avec son chemin.",
    },
    pulls: [pull("esp-rs/espflash", 1162)],
  },
  {
    project: "mipidsi",
    repository: "almindor/mipidsi",
    period: "2026",
    summary: {
      en: "Raw pixel writes for this embedded Rust MIPI display driver: data already in the display’s native format, from a GUI library or a framebuffer, goes to the bus without per-pixel conversion. Pixel transfers that do not block let a renderer draw the next strip while the previous one is still being sent, for example by direct memory access.",
      fr: "L’écriture de pixels bruts pour ce pilote d’écrans MIPI en Rust embarqué : les données déjà au format natif de l’écran, issues d’une bibliothèque graphique ou d’un tampon d’image, partent sur le bus sans conversion pixel par pixel. Des transferts de pixels non bloquants permettent à un moteur de rendu de dessiner la bande suivante pendant que la précédente est encore envoyée, par exemple par accès direct à la mémoire.",
    },
    pulls: [pull("almindor/mipidsi", 207), pull("almindor/mipidsi", 205)],
  },
  {
    project: "Bloom",
    repository: "qberal/jellyfin-plugin-bloom",
    period: "2026",
    summary: {
      en: "A setting in this Jellyfin plugin for sharing libraries between friends’ servers: the server’s own introduction video also plays before its own movies and episodes, in apps with cinema mode. A replaced or removed video no longer leaves a stale library item. A sync of all friends now reads the server’s own library once instead of once per friend. File names stay the same when a friend renames their server, and a release stops when GitHub cannot serve the previous manifest, instead of publishing a truncated one.",
      fr: "Un réglage de ce plugin Jellyfin de partage de bibliothèques entre serveurs d’amis : la vidéo d’introduction du serveur passe aussi avant ses propres films et épisodes, dans les applications qui gèrent le mode cinéma. Une vidéo remplacée ou retirée ne laisse plus d’ancien élément dans la bibliothèque. Une synchronisation de tous les amis lit maintenant la bibliothèque du serveur une seule fois, et non une fois par ami. Les noms de fichiers restent les mêmes quand un ami renomme son serveur, et une publication s’arrête quand GitHub ne fournit pas le manifeste précédent, au lieu d’en publier un tronqué.",
    },
    pulls: [
      pull("qberal/jellyfin-plugin-bloom", 45),
      pull("qberal/jellyfin-plugin-bloom", 11),
      pull("qberal/jellyfin-plugin-bloom", 15),
      pull("qberal/jellyfin-plugin-bloom", 14),
    ],
  },
  {
    project: "Vendure",
    repository: "vendurehq/vendure",
    period: "2026",
    summary: {
      en: "A complete and corrected French translation of the dashboard of this headless commerce platform: 106 messages added, 166 corrected, and a separate message context for a label, so that French can use two different words.",
      fr: "Une traduction française complète et corrigée du tableau de bord de cette plateforme de commerce headless : 106 messages ajoutés, 166 corrigés, et un contexte de message distinct pour un libellé, afin que le français puisse employer deux mots différents.",
    },
    pulls: [pull("vendurehq/vendure", 6285), pull("vendurehq/vendure", 6286)],
  },
  {
    project: "JMRI",
    repository: "JMRI/JMRI",
    period: "2026",
    summary: {
      en: "Connections to the layout hardware configured through the JSON API of this model railroad control software, and a restart on request. JMRI without a display now always starts its web server. New command line arguments turn its permission system on or off, and a new JSON request lets a logged-in user change their own password.",
      fr: "La configuration des connexions au matériel du réseau par l’API JSON de ce logiciel de commande de trains miniatures, et un redémarrage sur demande. JMRI sans écran démarre maintenant toujours son serveur web. De nouveaux arguments de ligne de commande activent ou désactivent son système de permissions, et une nouvelle requête JSON permet à un utilisateur connecté de changer son propre mot de passe.",
    },
    pulls: [
      pull("JMRI/JMRI", 16138),
      pull("JMRI/JMRI", 16137),
      pull("JMRI/JMRI", 16063),
      pull("JMRI/JMRI", 16064),
    ],
  },
  {
    project: "CMSIS-NN",
    repository: "ARM-software/CMSIS-NN",
    period: "2026",
    summary: {
      en: "Two fixes to the 16-bit integer kernels of Arm’s neural network library for Cortex-M. In both, an integer overflow gave very large outputs the wrong sign. One was in requantization, the step that scales each result back to 16 bits. The other was in a 32-bit sum of 512 products, and needed weights of -128.",
      fr: "Deux corrections des noyaux entiers 16 bits de la bibliothèque de réseaux de neurones d’Arm pour Cortex-M. Dans les deux cas, un dépassement d’entier donnait le mauvais signe aux très grandes sorties. Le premier était dans la requantification, l’étape qui ramène chaque résultat sur 16 bits. Le second était dans une somme 32 bits de 512 produits, et demandait des poids de -128.",
    },
    pulls: [
      pull("ARM-software/CMSIS-NN", 274),
      pull("ARM-software/CMSIS-NN", 267),
    ],
  },
  {
    project: "calendrier",
    repository: "Mubelotix/calendrier",
    period: "2026",
    summary: {
      en: "Fixes to this Rust implementation of the French Republican calendar: Roman numeral years, which gave VIV for 9, the franciade number of a date, a CI workflow, and factual errors in the website FAQ.",
      fr: "Des corrections de cette implémentation en Rust du calendrier républicain : les années en chiffres romains, qui donnaient VIV pour 9, le numéro de franciade d’une date, un workflow de CI, et des erreurs factuelles de la FAQ du site.",
    },
    pulls: [
      pull("Mubelotix/calendrier", 9),
      pull("Mubelotix/calendrier", 10),
      pull("Mubelotix/calendrier", 15),
      pull("Mubelotix/calendrier", 17),
    ],
  },
  {
    project: "mdns-sd",
    repository: "keepsimple1/mdns-sd",
    period: "2026",
    summary: {
      en: "A security fix to this Rust mDNS library, as RFC 6762 section 5.5 asks: a unicast query whose source address is outside the local network is now ignored. Before, such a spoofed query could make the library send answers many times its size to another address.",
      fr: "Une correction de sécurité de cette bibliothèque mDNS en Rust, comme le demande la section 5.5 de la RFC 6762 : une requête unicast dont l’adresse source est hors du réseau local est maintenant ignorée. Avant, une telle requête usurpée pouvait faire envoyer par la bibliothèque des réponses plusieurs fois plus grandes que la requête à une autre adresse.",
    },
    pulls: [pull("keepsimple1/mdns-sd", 559)],
  },
  {
    project: "portable-atomic",
    repository: "taiki-e/portable-atomic",
    period: "2026",
    summary: {
      en: "A fix to this Rust atomics crate: on ESP32 and ESP32-S3 without the critical-section feature, atomic types report again that they are lock-free (is_lock_free, is_always_lock_free), so code that checks this at compile time builds again.",
      fr: "Une correction de cette crate Rust d’opérations atomiques : sur ESP32 et ESP32-S3 sans la fonctionnalité critical-section, les types atomiques indiquent de nouveau qu’ils sont sans verrou (is_lock_free, is_always_lock_free), si bien que le code qui vérifie cette propriété à la compilation compile de nouveau.",
    },
    pulls: [pull("taiki-e/portable-atomic", 261)],
  },
  {
    project: "corosensei",
    repository: "Amanieu/corosensei",
    period: "2026",
    summary: {
      en: "A fix to this Rust coroutine library on Arm. On targets with a floating-point unit but without NEON, such as Cortex-M4F and Cortex-M7, a context switch now saves and restores the floating-point registers d8-d15. Values kept in them are no longer corrupted.",
      fr: "Une correction de cette bibliothèque de coroutines en Rust sur Arm. Sur les cibles dotées d’une unité de calcul en virgule flottante mais sans NEON, comme les Cortex-M4F et Cortex-M7, un changement de contexte sauvegarde et restaure maintenant les registres à virgule flottante d8-d15. Les valeurs qu’ils contiennent ne sont plus corrompues.",
    },
    pulls: [pull("Amanieu/corosensei", 80)],
  },
  {
    project: "lettre",
    repository: "lettre/lettre",
    period: "2026",
    summary: {
      en: "A documentation fix for this Rust email library: an smtp:// URL without a tls parameter connects on port 25, not 587 as the connection table said.",
      fr: "Une correction de la documentation de cette bibliothèque d’e-mails en Rust : une adresse smtp:// sans paramètre tls se connecte sur le port 25, et non 587 comme l’indiquait le tableau des connexions.",
    },
    pulls: [pull("lettre/lettre", 1177)],
  },
  {
    project: "tar-no-std",
    repository: "phip1611/tar-no-std",
    period: "2026",
    summary: {
      en: "A streaming parser that reads archives one 512-byte block at a time, pulled from flash or pushed by an interrupt or a network stack, and modification times read as octal, as the tar format defines them.",
      fr: "Un analyseur en flux qui lit les archives par blocs de 512 octets, lus depuis une mémoire flash ou reçus d’une interruption ou d’une pile réseau, et des dates de modification lues en octal, comme le définit le format tar.",
    },
    pulls: [
      pull("phip1611/tar-no-std", 79),
      pull("phip1611/tar-no-std", 73),
      pull("phip1611/tar-no-std", 74),
      pull("phip1611/tar-no-std", 72),
    ],
  },
  {
    project: "MicroFlow",
    repository: "matteocarnelos/microflow-rs",
    period: "2026",
    summary: {
      en: "Support in this Rust TinyML inference engine for fully connected layers without a bias tensor, which the TensorFlow Lite converter drops when it is all zeros.",
      fr: "La prise en charge, dans ce moteur d’inférence TinyML en Rust, des couches entièrement connectées sans tenseur de biais, que le convertisseur TensorFlow Lite omet quand il est nul.",
    },
    pulls: [pull("matteocarnelos/microflow-rs", 19)],
  },
  {
    project: "mbrman",
    repository: "rust-disk-partition-management/mbrman",
    period: "2026",
    summary: {
      en: "no_std support for this MBR partition table crate, and hand-written encoding of the boot records in place of the unmaintained bincode dependency.",
      fr: "La prise en charge de no_std pour cette crate de tables de partitions MBR, et un encodage écrit à la main des enregistrements d’amorçage à la place de la dépendance bincode, qui n’est plus maintenue.",
    },
    pulls: [
      pull("rust-disk-partition-management/mbrman", 41),
      pull("rust-disk-partition-management/mbrman", 40),
    ],
  },
  {
    project: "smolvm",
    repository: "smol-machines/smolvm",
    period: "2026",
    summary: {
      en: "CPU and memory stats for running machines, with macOS CPU time fixed, published ports that change without a restart, chosen UDP destinations, and additions to the Rust SDK.",
      fr: "Statistiques CPU et mémoire des machines en cours d’exécution, avec un temps CPU corrigé sur macOS, ports publiés modifiables sans redémarrage, destinations UDP choisies, et ajouts au SDK Rust.",
    },
    pulls: [
      pull("smol-machines/smolvm", 1808),
      pull("smol-machines/smolvm", 1807),
      pull("smol-machines/smolvm", 1682),
      pull("smol-machines/smolvm", 1941),
      pull("smol-machines/smol", 315),
      pull("smol-machines/smol", 316),
      pull("smol-machines/smol", 317),
    ],
  },
  {
    project: "opus-rs",
    repository: "restsend/opus-rs",
    period: "2026",
    summary: {
      en: "Builds of this pure-Rust Opus codec for microcontrollers: targets without compare-and-swap, and a decoder built in place rather than on the stack.",
      fr: "La compilation de ce codec Opus en Rust pour microcontrôleurs, sur les cibles sans compare-and-swap, et un décodeur construit en place plutôt que sur la pile.",
    },
    pulls: [pull("restsend/opus-rs", 64), pull("restsend/opus-rs", 65)],
  },
  {
    project: "Congo",
    repository: "jpanther/congo",
    period: "2026",
    summary: {
      en: "A custom script URL for Umami analytics in this Hugo theme, for self-hosted instances and proxies.",
      fr: "Une adresse de script personnalisée pour les statistiques Umami dans ce thème Hugo, pour les instances auto-hébergées et les proxys.",
    },
    pulls: [pull("jpanther/congo", 1103)],
  },
  {
    project: "Embassy",
    repository: "embassy-rs/embassy",
    period: "2025",
    summary: {
      en: "An async RwLock for embassy-sync, the synchronization crate of the Embassy embedded framework.",
      fr: "Un RwLock asynchrone pour embassy-sync, la crate de synchronisation du framework embarqué Embassy.",
    },
    pulls: [pull("embassy-rs/embassy", 3932)],
  },
  {
    project: "WAMR Rust SDK",
    repository: "wasm-micro-runtime/wamr-rust-sdk",
    period: "2024–2025",
    summary: {
      en: "ESP32 support, custom platform configuration, a rework of the lifetimes in the module and instance API, modules loaded without copying their bytecode, and an update to WAMR 2.3.1.",
      fr: "Prise en charge de l’ESP32, configuration de plateforme personnalisée, refonte des durées de vie de l’API des modules et instances, chargement des modules sans copie de leur bytecode, et mise à jour vers WAMR 2.3.1.",
    },
    pulls: [
      pull("wasm-micro-runtime/wamr-rust-sdk", 23),
      pull("wasm-micro-runtime/wamr-rust-sdk", 48),
      pull("wasm-micro-runtime/wamr-rust-sdk", 65),
      pull("wasm-micro-runtime/wamr-rust-sdk", 74),
      pull("wasm-micro-runtime/wamr-rust-sdk", 77),
      pull("wasm-micro-runtime/wamr-rust-sdk", 83),
      pull("wasm-micro-runtime/wamr-rust-sdk", 142),
    ],
  },
  {
    project: "LVGL Rust bindings",
    repository: "lvgl/lv_binding_rust",
    period: "2025",
    summary: {
      en: "A feature to plug in a custom allocator, and a fix to the input device example.",
      fr: "Une option pour brancher un allocateur personnalisé, et une correction de l’exemple de périphérique d’entrée.",
    },
    pulls: [
      pull("lvgl/lv_binding_rust", 175),
      pull("lvgl/lv_binding_rust", 157),
    ],
  },
  {
    project: "esp-idf-svc",
    repository: "esp-rs/esp-idf-svc",
    period: "2024",
    summary: {
      en: "A safe Rust wrapper for the ESP-IDF SD, SDIO and SDMMC drivers and their virtual file system.",
      fr: "Une interface Rust sûre pour les pilotes SD, SDIO et SDMMC d’ESP-IDF et leur système de fichiers virtuel.",
    },
    pulls: [pull("esp-rs/esp-idf-svc", 422)],
  },
  {
    project: "ESPNexUpload",
    repository: "Nredor/ESPNexUpload",
    period: "2023",
    summary: {
      en: "The SD card example of this library for updating Nextion displays over the air, fixed for the ESP32: the default chip-select pin and an absolute file path.",
      fr: "L’exemple de lecture sur carte SD de cette bibliothèque de mise à jour à distance des écrans Nextion, corrigé pour l’ESP32 : la broche de sélection par défaut et un chemin de fichier absolu.",
    },
    pulls: [pull("Nredor/ESPNexUpload", 17)],
  },
  {
    project: "Berry",
    repository: "berry-lang/berry",
    period: "2023",
    summary: {
      en: "Native module object constructors named after their structure, so that the C API header of this embedded scripting language compiles as C++.",
      fr: "Des constructeurs d’objets de modules natifs nommés d’après leur structure, pour que l’en-tête de l’API C de ce langage de script embarqué compile en C++.",
    },
    pulls: [pull("berry-lang/berry", 317)],
  },
  {
    project: "ps2kbdlib",
    repository: "michalhol/ps2kbdlib",
    period: "2021",
    summary: {
      en: "A build fix for this PS/2 keyboard library for ESP32 and Arduino: members initialized in declaration order, for builds with -Werror=reorder, and a zeroed scancode buffer.",
      fr: "Une correction de compilation pour cette bibliothèque de clavier PS/2 pour ESP32 et Arduino : des membres initialisés dans l’ordre de leur déclaration, pour les compilations avec -Werror=reorder, et un tampon de codes de touches mis à zéro.",
    },
    pulls: [pull("michalhol/ps2kbdlib", 6)],
  },
  {
    project: "ULPSoundESP32",
    repository: "bitluni/ULPSoundESP32",
    period: "2020",
    summary: {
      en: "A stereo mode and a README for this ESP32 sound player, which streams samples to the DAC from the ultra-low-power coprocessor.",
      fr: "Un mode stéréo et un README pour ce lecteur audio ESP32, qui envoie les échantillons au CNA depuis le coprocesseur ultra basse consommation.",
    },
    pulls: [pull("bitluni/ULPSoundESP32", 3)],
  },
] as const satisfies readonly Contribution[];
