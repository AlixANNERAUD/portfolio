---
title: "lvgl-rust: safe no_std Rust bindings for LVGL 9"
description: "Safe no_std Rust bindings for LVGL 9, generated from your lv_conf.h: no allocator, no lock, and no dangling object, for microcontrollers and WebAssembly."
---

# lvgl-rust: LVGL 9 from safe Rust, on a microcontroller

## Overview

`lvgl-rust` lets a Rust program build an embedded interface with [LVGL](https://lvgl.io) 9, the C graphics library for microcontrollers, without writing `unsafe` on every call. It is `no_std` and allocates nothing by default. It targets ESP32, STM32, RP2040 and nRF chips, RISC-V cores, embedded Linux, WebAssembly and desktop simulators. The crates `lvgl-rust` and `lvgl-rust-sys` are on crates.io, under the MIT license. The current version is built for LVGL 9.6.0. The repository dates from September 2024.

In LVGL, deleting a panel frees its buttons too. What happens to the Rust handle you kept for one of them? In [Delete the panel, bury the button](https://blog.dera.page/posts/rust-c-ownership/) on DeraPage, I start with a bug I hit in Xila and explain why `lvgl-rust` separates borrowed views from handles you can keep.

[Xila](/projects/xila) uses it for its graphical layer, through sessions and handles. The theme `lvgl_theme_shadcn` targets the same LVGL 9 and has Rust bindings of its own.

This is a separate project from the upstream `lvgl/lv_binding_rust`, to which I also contributed (see the [About page](/about)).

## Technical choices

- **Soundness by construction.** A view such as `&Label` borrows the session, so it cannot outlive a call that may delete objects. Creating, deleting and moving objects need exclusive access. A handle can be stored and sent between threads, and reports `Error::Dead` once its object is gone. An audit of LVGL's own call graph decides which function needs which access. A compile-fail suite, Miri, loom and AddressSanitizer check this in CI.
- **No allocator and no lock.** The core and the generated wrappers allocate nothing: drivers, styles and handlers live in `static` items, and constant styles stay in flash. Closures and owned images use LVGL's own heap only with the `heap` feature. The crate never takes a lock. The application implements `LvglAccess` on the guard of the lock it already has, which can be a mutex, an RTOS mutex or a critical section.
- **Generated for your configuration.** LVGL is configured at compile time by `lv_conf.h`. `lvgl-rust-sys` compiles LVGL for that file, and the build script of `lvgl-rust` generates the safe API from the exact bindings of the build. A widget that the configuration disables is absent from the API, and anything not wrapped yet stays reachable through the raw bindings.
- **Measured overhead.** On a desktop computer, a setter through a view costs about the same as the raw C call (1.6 ns against 1.7 ns), and an event reaches a Rust closure 2.0 to 2.6 ns later than a raw C callback. The footprint on a Cortex-M0 is a few kilobytes of code. The repository regenerates and publishes these numbers, and CI enforces size budgets.
- **Built in CI for most targets.** Cortex-M0, M4F and M33, RISC-V (RV32IMC) and WebAssembly are built, and the tests run on Linux and under WASI. Xtensa (ESP32) and Emscripten builds are not part of CI.
- **A migration path.** The safe crate builds on the raw one without changing it, so an existing code base can move over one module at a time.

## Explore the project

- [Source code](https://github.com/AlixANNERAUD/lvgl_rust)
- [API documentation on docs.rs](https://docs.rs/lvgl-rust)
- [Crate on crates.io](https://crates.io/crates/lvgl-rust)
- [Raw bindings on crates.io](https://crates.io/crates/lvgl-rust-sys)
