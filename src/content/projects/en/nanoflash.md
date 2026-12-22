---
title: "nanoflash: one Rust tool to flash microcontroller boards"
description: "A Rust tool that flashes ESP32, Arduino AVR, SAMD and nRF52 boards from a terminal, Cargo or a browser, and checks every image before the first erase."
---

# nanoflash: one tool to flash boards, in the terminal and in the browser

## Overview

`nanoflash` flashes ESP32 and other Espressif chips, Arduino AVR boards (Uno, Nano, Pro Mini, Mega 2560, Leonardo) and Arduino SAMD21 and Nano 33 BLE boards with one tool. The same engine runs as a command line, as a Cargo runner behind `cargo run`, in a serial monitor that decodes `defmt` logs, and in the browser over Web Serial, compiled to WebAssembly. It is written in Rust and published under the MIT or Apache-2.0 license. Version 0.1.0, the first release, came out in November 2026.

Each vendor ships its own flashing tool (esptool, bossac, avrdude) and its own partition format. nanoflash replaces them with one tool and one description of the flash. A project that ships firmware to users can also put a flash button on a web page.

[Xila](/projects/xila) uses it. Its platform repository flashes its boards with nanoflash, one layout and one manifest for each board, and publishes the manifests with its release images.

## Technical choices

- **One layout file for the partitions.** A TOML file gives the flash size and the named partitions. nanoflash computes the offsets, checks the alignment, the overlap and the sizes, and writes what each family needs: an Espressif partition table, an MBR, linker regions or Rust constants. The command, the firmware's `build.rs` and the browser read the same file.
- **Nothing is erased before every check passes.** Digests, alignment, overlap, partition sizes, flash size and the limits of the bootloader are checked before the first erase. They are checked again against the flash size that the chip reports. A wrong manifest costs an error message, not a board stuck in its bootloader.
- **One engine for each protocol, native and browser.** The Espressif ROM loader, SAM-BA with the Arduino extensions of bossac, and the STK500v1, STK500v2 and AVR109 bootloaders are written as asynchronous backends over a transport trait. The native transport wraps `serialport`, the browser transport speaks Web Serial, and test transports replay recorded transcripts.
- **Tested against emulators.** Flashing is checked against recorded transcripts, Espressif's QEMU, the emulated SAM-BA bootloader of BOSSA and the Arduino bootloaders emulated by simavr.
- **Made for Rust firmware and for CI.** `runner = "nanoflash run"` makes `cargo run` build, flash and monitor, ELF files are accepted as they are, and the `build` feature writes `memory.x` from the layout. Commands never ask a question, print `--json` and use exit codes that tell an input error from a device error and a failed verification.
- **Fits existing flashing setups.** Binary, Intel HEX and ELF images are supported, and esp-web-tools manifests work unchanged. The browser package is an npm package with a `<nanoflash-button>` web component, and a hosted flasher page runs in Chrome, Edge and Opera.

Since version 0.3.0, nanoflash also copies UF2 files to the drive of a board, such as a Raspberry Pi Pico, and flashes STM32 boards over USB DFU. It does not verify a UF2 copy. DFU is checked against a simulator only, not on a board. CMSIS-DAP and Nordic serial DFU are not supported yet.

## Explore the project

- [Source code](https://github.com/AlixANNERAUD/nanoflash)
- [Documentation: tutorials, how-to guides, reference and explanation](https://alixanneraud.github.io/nanoflash/)
- [Flasher page in the browser](https://alixanneraud.github.io/nanoflash/flasher/)
- [Command on crates.io](https://crates.io/crates/nanoflash-cli)
