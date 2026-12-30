---
title: "getargs-derive: Clap-style CLI for no_std"
description: "Rust derive macros that turn a struct into a Clap-style command-line parser for no_std targets, with no allocation and help text built at compile time."
---

# getargs-derive: Clap-style argument parsing for no_std

The shell of Xila, my operating system for microcontrollers, has commands like `ping`, and most of them take options. In Rust, the usual answer is [Clap](https://docs.rs/clap): you describe the options in a struct, and a macro writes the parser. But Clap needs the standard library, and Xila runs without it.

[`getargs`](https://crates.io/crates/getargs) does run there. It has no such macro, though, so each command read its arguments by hand. I wrote the missing macro inside Xila in March 2026, and moved it to its own crate in June.

## Before and after

This is a part of the old `ping`. Each option needed a block like this one, and `ping` has three of them:

```rust
while let Some(argument) = options.next_arg()? {
    match argument {
        Arg::Short('c') | Arg::Long("count") => {
            let value = options
                .next_positional()
                .ok_or(crate::Error::MissingPositionalArgument("count"))?;
            count = value.parse().map_err(|_| crate::Error::InvalidOption)?;
        }
        // The same again for the timeout and the size, then the target.
    }
}
```

Now the struct says it all:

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

The attributes have the same names as in Clap, so there is little to learn. Subcommands, lists of accepted values, aliases and options that exclude each other work too. If the crate does not support one of Clap's attributes, the program does not compile. I prefer that to an attribute that is silently ignored.

## What a small target changes

By default, nothing is allocated. Text values point into the arguments, and an option that you can repeat stores its values in the struct, with a maximum that you choose in advance. One value too many is an error. If you have an allocator, you can use a `Vec` instead.

The macro writes the text of `--help` during compilation, and the program only holds a constant string. In return, that text cannot adapt to the width of the terminal.

Clap can print a message and exit. In firmware there may be nothing to exit to, so this parser only returns a value or an error, and the program decides. The messages still try to help:

```text
$ confconv config.json --frmat yaml
error: unexpected argument '--frmat' found

  tip: a similar argument exists: '--format'
```

## Where getargs shows through

`getargs` splits each argument before my code sees it, and `-5` looks like an option named `5`. If you allow negative numbers, the parser can recover one given without an option name, but only if it receives the list of arguments itself, and not a `getargs` parser that is already running.

It is also a subset of Clap: no colors, and no way to build a command line without the macro. If your program has the standard library and you need all of Clap, use Clap.

I use the crate in the Xila shell, but also on ordinary computers, for the commands of [recto](/projects/recto), [nanoflash](/projects/nanoflash) and [nanobom](/projects/nanobom). There, it can also write completion scripts for bash, zsh and fish, and a man page.

## Read more

- [Source code and guide](https://github.com/AlixANNERAUD/getargs_derive), under the MIT license
- [API documentation on docs.rs](https://docs.rs/getargs-derive)
- [What it shares with Clap, and what it does not](https://github.com/AlixANNERAUD/getargs_derive/blob/main/docs/clap.md)
