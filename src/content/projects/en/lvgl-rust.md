---
title: "lvgl-rust: safe no_std Rust bindings for LVGL 9"
description: "Safe no_std Rust bindings for LVGL 9, generated from your lv_conf.h: no allocator, no lock, and no dangling object, for microcontrollers and WebAssembly."
---

# lvgl-rust: LVGL 9 from safe Rust, on a microcontroller

[Xila](/projects/xila) draws its interface with [LVGL](https://lvgl.io), a C graphics library for microcontrollers. In July 2024, the Rust crate of the LVGL project was still on version 8. I was sending it fixes, and I asked for its raw bindings to [live in a repository of their own](https://github.com/lvgl/lv_binding_rust/issues/176), so that they could follow LVGL 9 without waiting for the rest. The issue is still open.

In September 2024, I made the repository myself. For two years, it held raw bindings only: every call was `unsafe`, and the compiler wished me good luck. The safe layer dates from October 2026.

## Delete the panel, and the button goes with it

In LVGL, deleting a panel also frees its buttons. If Rust still holds a pointer to one of them, nothing in that pointer says that the button is gone.

`lvgl-rust` therefore has two ways to refer to an object. A view, such as `&Label`, is for now: it borrows the session, and the compiler refuses to let it outlive a call that may delete objects. A handle is for later: you can store it or send it to another thread, and it answers `Error::Dead` once the object is gone, whoever deleted it.

I did not get it right at once. Three weeks after the first release, safe code could still delete a window of Xila that another part of the system owned, and the call returned `Ok(())`. I tell that story in [Delete the panel, bury the button](https://blog.dera.page/posts/rust-c-ownership/), on DeraPage.

## It is always the dropdown

Some calls that look harmless can move or delete objects. Hide the button that has the focus, and the focus goes to the next object. If that is a dropdown list, it may open, and its list then moves to another parent. A setter has just rearranged the tree.

Nobody can sort two thousand C functions by hand and get that right. A tool reads the call graph of LVGL and decides which functions need exclusive access. Of 1,983 functions, 442 do. For 394 of them, the path that the tool recorded goes through the dropdown list.

If a new version of LVGL adds such a path, the function moves to the exclusive side, and the programs that relied on the old behavior stop compiling. That is annoying at the right moment.

## No allocator, no lock

By default, the crate allocates nothing: drivers and styles live in `static` items. Closures that capture variables need the `heap` feature, and use the heap of LVGL.

It takes no lock by default either. A Cortex-M0 has no compare-and-swap instruction, so a portable spin lock was not possible there. And your program already has a lock, which can be a mutex or a critical section. You write one `unsafe impl` on its guard, to promise that it protects LVGL, and the rest of your code can stay safe.

LVGL is configured at compile time, in a file named `lv_conf.h`. The safe API is generated from the same file: a widget that you disable does not exist in Rust.

## What it costs

On a computer, a setter called through a view takes 1.6 ns, and the raw C call takes 1.7 ns. I do not claim to be faster than C: it is a tie. An event reaches a Rust closure 2.0 to 2.6 ns later than a C callback.

On a Cortex-M0, the safe layer adds 5,182 bytes of code and 228 bytes of static memory, with room for 16 handles. The repository [regenerates these numbers](https://github.com/AlixANNERAUD/lvgl_rust/blob/main/documentation/reference/overhead.md), and CI fails when the code exceeds its size budget. I have not published timings on a microcontroller.

## What to know before you use it

- CI builds for Cortex-M0, M4F and M33, RISC-V and WebAssembly, but not for Xtensa, the processor of the ESP32 and the ESP32-S3.
- The crate makes the Rust side safe. A bug inside LVGL stays a bug inside LVGL. I fixed two of them [upstream](/about), both in the dropdown list, of course.
- A handle counts the reuses of its slot on 16 bits. After 65,536 reuses, an old handle can point to another object.
- It is young: the first release on crates.io is from 28 October 2026. The documentation [compares it with the alternatives](https://github.com/AlixANNERAUD/lvgl_rust/blob/main/documentation/explanation/alternatives.md), and says when to choose one of them.

## Explore the project

- [Demonstration in the browser](https://alixanneraud.github.io/lvgl_rust/): a small control panel, compiled to WebAssembly
- [Source code](https://github.com/AlixANNERAUD/lvgl_rust), under the MIT license
- [API documentation on docs.rs](https://docs.rs/lvgl-rust)
- [Safe crate](https://crates.io/crates/lvgl-rust) and [raw bindings](https://crates.io/crates/lvgl-rust-sys) on crates.io
