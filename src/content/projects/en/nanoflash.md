---
title: "nanoflash: one Rust tool to flash microcontroller boards"
description: "A Rust tool that flashes ESP32, Arduino, STM32 and Raspberry Pi Pico boards from a terminal, Cargo or a browser, and checks every image before erasing."
---

# nanoflash: one tool to flash boards, in the terminal and in the browser

To put a program on an ESP32, you use esptool. On an Arduino Nano 33 BLE, it is bossac. On an Arduino Uno, it is avrdude. Three boards on the desk mean three tools, three ways to describe the memory, and three sets of error messages.

In November 2026 I looked for one tool that covered them all, and that also worked in a web page. [probe-rs](https://probe.rs) comes close, but it needs a debug probe, and these boards only need their USB cable. Each web flasher that I found handled one vendor or one protocol. I started nanoflash the next day.

It is written in Rust. It works as a command, behind `cargo run`, and in Chrome, Edge or Opera. Firefox 151 should reach the boards with a serial port too, but I have not tried it with a board. [Xila](/projects/xila) flashes its boards with it.

## Nothing is erased until everything is checked

The worst moment to find a mistake is after the erase. nanoflash first reads each image and checks its size, its position, that nothing overlaps, and its digest if you give one. Then it connects, learns what the chip and its bootloader allow, and checks again. A file that fails a check costs you an error message, and the old program is still on the board.

There is one trap that I could not remove. On Arduino boards with a SAMD21, the bootloader cannot erase one region: it erases everything from an address to the end of the memory. If you kept data after the program, it is gone. nanoflash tells you which partitions it erased.

Updating an ESP32 that is already in use has a trap of its own: the new program may expect another partition table than the one on the chip. You can give nanoflash the table you expect. It compares the two before it erases anything, and stops if they differ.

## The same code in the terminal and in the browser

The quick way was to put one interface in front of the existing tools: one library for the command, another one for the browser. I would have had two implementations of each protocol, with different bugs, and tests for only one of them.

So each protocol is written once, and compiled for both. It meant more code. No existing library worked for both, so I wrote the Espressif, SAM-BA and AVR protocols from their documentation and from what the bootloaders do. esptool and avrdude are under the GPL and nanoflash is not, so I copied no code from them.

A web page must also stay light. Each WebAssembly module has a limit of 256,000 bytes once compressed. Mostly because of it, only the command-line tool will support debug probes: the library that I would need weighs several megabytes.

## One file for the memory

Each vendor also has its own way to cut the flash memory into partitions. With nanoflash, you write it once:

```toml
[flash]
size = "8 MiB"

[[partition]]
name = "bootloader"
role = "bootloader"
offset = 0x0
size = "32 KiB"

[[partition]]
name = "partition-table"
role = "partition-table"
offset = 0x8000
size = "4 KiB"

[[partition]]
name = "application"
role = "firmware"
size = "3 MiB"
alignment = "64 KiB"

[[partition]]
name = "storage"
role = "storage"
size = "remaining"
```

nanoflash computes the other addresses and, for an ESP32, writes the partition table. A Rust firmware can read the same file when it builds, so the program and the flasher use the same addresses.

## What has not seen a real board yet

Most tests run without hardware: recorded exchanges, and emulators of the chips and their bootloaders. They catch many mistakes, but an emulator is not a board. nanoflash has flashed a real ESP32, an ESP32-S3, an Arduino Nano 33 BLE, an Uno and a Mega 2560, and even the small chip that handles the USB port of the Mega. The documentation [says what was recorded for each](https://alixanneraud.github.io/nanoflash/reference/hardware-validation.html). Others are still waiting:

- The STM32 boards and the Raspberry Pi Pico and Pico 2 have only been tested with simulators that I wrote. If I misunderstood a chip, the simulator misunderstood it with me.
- The SAMD21 boards, the Arduino Nano and the ESP32-C3 have only been tested with emulators, and the Arduino Leonardo and Micro with test sessions. The other ESP32 variants, such as the C6, have not even had an emulator.
- For boards that show up as a USB drive, nanoflash copies the file but cannot check the result. No such board has been tested yet.

If you have one of these boards, [tell me what happens](https://github.com/AlixANNERAUD/nanoflash/issues).

## Read more

- [Flash a board from your browser](https://alixanneraud.github.io/nanoflash/flasher/)
- [Documentation](https://alixanneraud.github.io/nanoflash/), including [the tools that I looked at first](https://alixanneraud.github.io/nanoflash/explanation/prior-art.html)
- [Source code](https://github.com/AlixANNERAUD/nanoflash), under the MIT or Apache-2.0 license
- [The command on crates.io](https://crates.io/crates/nanoflash-cli)
