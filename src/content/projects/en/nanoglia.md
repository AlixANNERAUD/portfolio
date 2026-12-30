---
title: "nanoglia: Rust TinyML for microcontrollers"
description: "A no_std Rust engine that loads TensorFlow Lite models at run time and runs them on microcontrollers, without a heap, an RTOS or a vendor SDK."
---

# nanoglia: neural networks loaded at run time on a microcontroller

nanoglia comes from [touchwood](https://github.com/AlixANNERAUD/touchwood), a project for my embedded AI course. [Augustin Bressac](https://github.com/abressac) and I want to turn a table into a touch surface. Arduino boards under the table must recognize where you tap, with a neural network that runs on the boards themselves.

The first firmware used [MicroFlow](https://github.com/matteocarnelos/microflow-rs), a Rust engine that turns the model into code at build time. It had no concatenation, no addition and no max pooling, so we designed the network around these gaps. It also did not use the optimized routines that Arm publishes for its processors. TensorFlow Lite Micro has all of that, but in C++, and we wrote our firmware in Rust.

So I wrote nanoglia. It runs TensorFlow Lite (LiteRT) models on microcontrollers, in `no_std` Rust, with a C API for firmware in C or C++.

## Keeping the model a file

nanoglia reads the model when the program runs, from flash, RAM, an SD card or the network. You can change the model without rebuilding the firmware. The weights are read where they are, and never copied.

The cost is flash. An engine that accepts any model must contain the code of every operator. With the same small test model, our firmware took 34 KB with MicroFlow and [249 KB with nanoglia 0.2.0](https://github.com/AlixANNERAUD/touchwood/blob/1c4516909298e21f1b5572e3cba72ccacde2779c/README.md). I then added a build option for each operator, which brought it down to 113 KB. In return, a model that needs an operator you left out is refused at loading.

## Using the chip makers' routines, without the vendor's tools

Arm publishes CMSIS-NN, and Espressif publishes ESP-NN for the ESP32-S3. Both are in C. nanoglia ships them, and Cargo builds them with the rest, so you need a C compiler but no vendor SDK. When these routines do not support a case, portable Rust code takes over.

Matching TensorFlow Lite exactly has one exception. In one anomaly detection model, [CMSIS-NN uses fixed point where LiteRT uses floating point](https://github.com/AlixANNERAUD/nanoglia/blob/9c0e2697bceaa98e1a4609d7b379e66d53cae9d7/documentation/explanation/bit-exactness.md#where-litert-and-tensorflow-lite-micro-disagree), and the outputs differ by one or two units.

## Letting the caller provide the memory

nanoglia makes one allocation for the model, one for each inference context, and none during inference. The memory can be a static buffer whose size you know in advance: about 23 KiB for the keyword-spotting model of MLPerf Tiny. A model that arrives over the network can be damaged, so loading checks it first, and CI feeds this step with random files.

## What ran on real boards

On November 10, 2026, I ran the reference cases of nanoglia 0.2.0 on an Arduino Nano 33 BLE. [373 of 376 cases matched LiteRT](https://github.com/AlixANNERAUD/nanoglia/blob/9c0e2697bceaa98e1a4609d7b379e66d53cae9d7/hardware/results/nano33ble/nano33ble-repeat-5.json), byte for byte for quantized outputs, and within a relative error of `1e-5` for `float32`. The other three are the anomaly detection model above.

A [gesture model from the same course](https://github.com/AlixANNERAUD/touchwood/blob/main/firmware/gesture/README.md) also runs on that board, in 53.4 ms per inference, with the same outputs as TensorFlow Lite on the four samples I compared. In [Xila](/projects/xila), nanoglia runs a small language model on a WT32-SC01 Plus, at about 6 tokens per second.

The model that locates the taps has not run as a whole on a board yet. Each of its parts has, to measure its time, but the complete firmware has only been tested on a computer, with recorded taps. The Helium routines of CMSIS-NN and the SIMD routines of ESP-NN have never run on hardware in the nanoglia tests.

## Read more

- [Source code, documentation and benchmarks](https://github.com/AlixANNERAUD/nanoglia), under the Apache-2.0 license
- [API documentation](https://docs.rs/nanoglia)
- [touchwood](https://github.com/AlixANNERAUD/touchwood), the project it was written for
