---
title: "battery-percent: C99 battery charge library"
description: "A tiny C99 library with no_std Rust bindings that turns a battery voltage into a charge percentage on any microcontroller, using real discharge curves."
---

# battery-percent: battery voltage to charge percentage

A lithium polymer cell reads 3.7 V at rest. How full is it? If you draw a straight line from 3.0 V for empty to 4.2 V for full, the answer is 58%. The discharge curve of a typical cell says 13%.

I know the straight line well, because the library that I published in 2021, for my own projects, used it. In October 2026 I rewrote it from scratch, with real discharge curves.

| Voltage at rest | Straight line | LiPo curve |
| --- | --- | --- |
| 4.0 V | 83% | 79% |
| 3.9 V | 75% | 62% |
| 3.8 V | 67% | 43% |
| 3.7 V | 58% | 13% |
| 3.6 V | 50% | 4% |

The two agree near the top, which is why the mistake is easy to miss. Then the battery that says "half full" dies.

## Voltage in, percentage out

The library has curves for LiPo, Li-ion 18650, LiFePO4, NiMH and alkaline cells. They come from datasheets, an application note and laboratory measurements, and the README names the source of each one. You can also give it the curve of your own cells.

The 2021 version read the pin itself, so it was tied to Arduino. The new one takes millivolts and returns a percentage, and how you measure is your business. It is plain C99 without floating point or memory allocation, about 1 KB of flash on a Cortex-M4 according to the README. The same code runs on any microcontroller, and in tests on a computer. There is also a Rust crate on top of it, for `no_std`.

## A number that does not jump

When a motor or a radio starts, the voltage drops. When it stops, the voltage comes back up, and so does the percentage. Nobody trusts a battery that goes from 40% to 45% on its own.

Two optional helpers deal with that. One averages the readings. The other decides what to display: the number only goes down while the battery discharges, only goes up while it charges, and moves by at most one point in each interval of time that you choose.

## When not to use it

Voltage only gives an estimate. It is good at rest and at room temperature, and worse under load, in the cold or with an old cell. LiFePO4 is the hard case: between 40% and 90%, its voltage changes by about 50 mV.

If you need precision and you design the board, add a fuel gauge chip. This library is for when all you have is a pin that measures a voltage.

## Read more

- [Source code, curves and examples](https://github.com/AlixANNERAUD/battery-percent), under the MIT license
- [battery-percent on crates.io](https://crates.io/crates/battery-percent), for Rust
- [battery-percent in the PlatformIO registry](https://registry.platformio.org/libraries/alix-anneraud/battery-percent), for C and C++
