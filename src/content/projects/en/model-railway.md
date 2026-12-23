---
title: "Model railway: wireless S88 block detection"
description: "Electronics for a digital HO model railway, and a wireless S88 system left unfinished: ESP32 modules that detect trains by the current that they draw."
---

# Model railway network: electronics for a digital layout

Since 2019, I have been building an [HO-scale](https://en.wikipedia.org/wiki/HO_scale) model railway with full digital control, in [DCC](https://en.wikipedia.org/wiki/Digital_Command_Control). I design and build its electronics myself, including circuits that detect trains and boards that control signals.

Only one part is public: a wireless detection system. It is also the part that I did not finish.

## A command station is blind

In DCC, the command station sends orders to the trains. It does not know where they are. The track is therefore cut into blocks. A locomotive draws current from the block that it stands on, so a current sensor on each block shows which ones are occupied.

The answer goes back to the command station on a bus named S88: a cable that goes from one detection module to the next, all along the layout. I wanted to replace that cable with Wi-Fi.

## The plan

Each module is an ESP32 with INA219 current sensors on two I²C buses, up to 16 sensors on each. Above 5 mA, the block counts as occupied.

Another ESP32, the gateway, asks each module for its state in turn, over UDP. The gateway is the only one wired to the command station. It answers on the S88 bus in the place of the modules, one bit at each clock pulse.

If a module does not answer, the gateway must report all its blocks as occupied. A train that stops for nothing is better than a train that meets another one.

## Not tested yet

The S88 side came first. On 25 February 2020, a test program sent a fixed pattern on the bus, and the commit message says that the code is "fully working (only for test part)". On 7 March, another message says "Finish code, not tested yet". The gateway has not changed since. The module changed once, half an hour later.

The code shows why that message matters:

- The gateway sends a request of one byte. The module never asks the network library for the packet, and looks for the request in the second byte. It cannot answer.
- The gateway stops waiting after 50 attempts. The safety rule applies after more than 50, so it never applies.
- The module starts the first I²C bus twice, and the second one never.
- The current of a DCC track changes direction all the time. The test program of the sensor averages 500 readings without their sign. The module takes a single reading, with its sign.

In June 2021, a last commit adds a program for a wired S88 module, on an Arduino. The file is named `WORKED.ino`.

## Driving the trains from a phone

In November 2026, I looked for control software with one modern interface, for the phone and for the computer. [JMRI](https://www.jmri.org/), an open source program, supports many command stations and can work behind another interface. But that interface could not configure the connection to the command station: you had to open the windows of JMRI at least once, or edit its files by hand.

I proposed the change to its maintainers, and four of my pull requests are [merged](/about). Another program can now configure the connections of JMRI, and JMRI always starts its web server when it runs without a screen. My interface does not exist yet.

## Explore the project

- [Source code of the wireless S88 system](https://github.com/AlixANNERAUD/s88_wireless_feedback_system): the gateway, the modules and the test programs, in C++
- [The proposal to JMRI](https://github.com/JMRI/JMRI/issues/16059)
