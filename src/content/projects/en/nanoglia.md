---
title: "nanoglia: Rust TinyML for microcontrollers"
description: "A no_std Rust engine that loads TensorFlow Lite models at run time and runs them on microcontrollers, without a heap, an RTOS or a vendor SDK."
---

# nanoglia: neural networks loaded at run time on a microcontroller

## Overview

`nanoglia` runs TensorFlow Lite (LiteRT) models on microcontrollers. The model stays a file: it is read at run time from flash, RAM, an SD card or the network, so it can be updated without reflashing the firmware. It is a `no_std` Rust crate published on crates.io, with a C API for C and C++ firmware, under the Apache-2.0 license.

Running a neural network on a microcontroller usually means a trade-off. TensorFlow Lite Micro is written in C++, and using optimized kernels can require a vendor SDK. Some Rust engines compile the model into the firmware, so replacing it means rebuilding the firmware.

## Technical choices

- **Models loaded at run time, in place.** Loading checks the bytes, and inference reads the weights where they are: they are never copied, even from memory-mapped flash.
- **Each chip's kernels, without an SDK.** Arm's CMSIS-NN on Cortex-M and Espressif's ESP-NN on the ESP32-S3 ship with the crates and are compiled by Cargo. If no optimized kernel supports an operator's configuration, `nanoglia` falls back to portable code. An application can add its own backend, for instance to drive an accelerator.
- **Memory chosen by the caller.** One allocation per model, one per inference context and none per inference, from the allocator passed in or a static buffer sized ahead of time. The MLPerf Tiny keyword-spotting model needs 23.3 KiB.
- **Checking model files.** The reader validates the model before use and forbids `unsafe` code. CI fuzzes the reader and the loading path.
- **From Cortex-M0+ to WebAssembly.** CI builds the library for Cortex-M0+, M4F and M33, the ESP32-S3, RISC-V and WebAssembly. Tests on the host and in WebAssembly compare outputs with LiteRT's reference kernels.

## What ran on an Arduino Nano 33 BLE

On November 10, 2026, I ran `nanoglia` 0.2.0 on one Arduino Nano 33 BLE (Cortex-M4F) using the DSP kernels in CMSIS-NN. [373 of 376 test cases matched LiteRT](https://github.com/AlixANNERAUD/nanoglia/blob/9c0e2697bceaa98e1a4609d7b379e66d53cae9d7/hardware/results/nano33ble/nano33ble-repeat-5.json). The tests compared quantized outputs byte for byte. For `float32`, the relative tolerance was either zero or `1e-5`, depending on the case.

All three exceptions came from the same anomaly detection model, `ad01_int8`. The largest differences on its three samples were 1, 2 and 2 output units. In its fully connected layers, [LiteRT requantizes in floating point, while CMSIS-NN uses fixed point](https://github.com/AlixANNERAUD/nanoglia/blob/9c0e2697bceaa98e1a4609d7b379e66d53cae9d7/documentation/explanation/bit-exactness.md#where-litert-and-tensorflow-lite-micro-disagree).

The Helium kernels in CMSIS-NN and the ESP32-S3 SIMD kernels in ESP-NN have not been tested on hardware.

## Explore the project

- [Source code, documentation and benchmarks](https://github.com/AlixANNERAUD/nanoglia)
- [API documentation on docs.rs](https://docs.rs/nanoglia)
