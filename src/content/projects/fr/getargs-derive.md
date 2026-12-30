---
title: "getargs-derive : ligne de commande no_std"
description: "Des macros de dérivation Rust qui transforment une structure en analyseur d’arguments façon Clap pour cibles no_std, sans allocation et avec aide précalculée."
---

# getargs-derive : l’analyse d’arguments façon Clap en no_std

Le shell de Xila, mon système d’exploitation pour microcontrôleurs, a des commandes comme `ping`, et la plupart prennent des options. En Rust, la réponse habituelle est [Clap](https://docs.rs/clap) : on décrit les options dans une structure, et une macro écrit l’analyseur. Mais Clap a besoin de la bibliothèque standard, et Xila tourne sans elle.

[`getargs`](https://crates.io/crates/getargs), lui, y fonctionne. Mais il n’a pas de macro de ce genre, donc chaque commande lisait ses arguments à la main. J’ai écrit la macro manquante dans Xila en mars 2026, puis je l’ai sortie dans sa propre crate en juin.

## Avant, après

Voici un morceau de l’ancien `ping`. Chaque option demandait un bloc comme celui-ci, et `ping` en a trois :

```rust
while let Some(argument) = options.next_arg()? {
    match argument {
        Arg::Short('c') | Arg::Long("count") => {
            let value = options
                .next_positional()
                .ok_or(crate::Error::MissingPositionalArgument("count"))?;
            count = value.parse().map_err(|_| crate::Error::InvalidOption)?;
        }
        // Pareil pour le délai et la taille, puis la cible.
    }
}
```

Maintenant, la structure suffit :

```rust
#[derive(GetArgs)]
#[command(name = "ping", about = "Send ICMP echo requests.")]
struct PingArguments<'a> {
    target: &'a str,
    #[arg(short = 'c', long = "count", default_value_t = 4)]
    count: u16,
    #[arg(short = 't', long = "timeout", default_value_t = 5)]
    timeout: u64,
    #[arg(short = 's', long = "size", default_value_t = 56)]
    size: usize,
}
```

Les attributs ont les mêmes noms que dans Clap, il y a donc peu de choses à apprendre. Les sous-commandes, les listes de valeurs acceptées, les alias et les options qui s’excluent marchent aussi. Si la crate ne connaît pas un attribut de Clap, le programme ne compile pas. Je préfère ça à un attribut ignoré en silence.

## Ce que change une petite cible

Par défaut, rien n’est alloué. Les valeurs textuelles pointent dans les arguments, et une option que l’on peut répéter range ses valeurs dans la structure, avec un maximum choisi à l’avance. Une valeur de trop est une erreur. Avec un allocateur, on peut utiliser un `Vec` à la place.

La macro écrit le texte de `--help` pendant la compilation, et le programme ne contient qu’une chaîne constante. En contrepartie, ce texte ne peut pas s’adapter à la largeur du terminal.

Clap peut afficher un message et quitter. Dans un firmware, il n’y a parfois aucun système à qui rendre la main : cet analyseur renvoie donc seulement une valeur ou une erreur, et le programme décide. Les messages essaient quand même d’aider :

```text
$ confconv config.json --frmat yaml
error: unexpected argument '--frmat' found

  tip: a similar argument exists: '--format'
```

## Là où getargs se fait sentir

`getargs` découpe chaque argument avant que mon code ne le voie, et `-5` ressemble à une option nommée `5`. Si vous autorisez les nombres négatifs, l’analyseur sait en retrouver un donné sans nom d’option, mais seulement s’il reçoit lui-même la liste des arguments, et non un analyseur `getargs` déjà en marche.

La crate ne reprend aussi qu’une partie de Clap : pas de couleurs, et pas moyen de construire une ligne de commande sans la macro. Si votre programme a la bibliothèque standard et qu’il vous faut tout Clap, prenez Clap.

J’utilise la crate dans le shell de Xila, mais aussi sur des ordinateurs ordinaires, pour les commandes de [recto](/fr/projects/recto), de [nanoflash](/fr/projects/nanoflash) et de [nanobom](/fr/projects/nanobom). Là, elle peut aussi écrire des scripts d’autocomplétion pour bash, zsh et fish, et une page de manuel.

## Pour aller plus loin

- [Code source et guide](https://github.com/AlixANNERAUD/getargs_derive), sous licence MIT
- [Documentation de l’API sur docs.rs](https://docs.rs/getargs-derive)
- [Ce qu’elle partage avec Clap, et ce qui manque](https://github.com/AlixANNERAUD/getargs_derive/blob/main/docs/clap.md)
