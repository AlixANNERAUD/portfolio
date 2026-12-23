---
title: "Gas source localization with MQ sensors"
description: "A research prototype from an internship at NYU: ESP32 nodes send MQ gas sensor readings over MQTT, and a Python backend estimates where the gas comes from."
---

# Locating a gas source with a network of low-cost sensors

When a gas escapes in a room, can a few cheap sensors tell where it comes from? This was the subject of my research internship at New York University, in the summer of 2024. There were two of us, and we built the whole chain: a simulation, the sensor nodes and the program that computes a position. It displays a position. We did not prove that it is the right one.

## The gas arrives late

The idea is the same as for a sound recorded by several microphones. The nearest sensor reacts first, and the delays between the sensors give the position of the source.

But a sound travels at a constant speed, and a gas that diffuses does not. The distance that it covers grows with the square root of time. So the program compares the square roots of the delays, and looks for the position and the speed coefficient that explain them best.

There is an approximation in this. The time should start when the gas is released, and nobody knows that moment. The program starts from the first sensor that reacts.

## From the sensor to the screen

Each node is an ESP32 with gas sensors of the MQ family. The localization uses the MQ-3, which reacts to alcohol. The node timestamps its readings with network time and sends them over Wi-Fi with MQTT. A Python program filters the signals and waits until every sensor has reacted. Then it compares each signal with the first one to measure the delays, and shows the result in a window.

## Four sensors of the same model

A sensor of this type is a resistor that changes with the gas, so you must know its resistance in clean air. For three of ours, it was between 49,000 and 58,000 ohms. For the fourth, it was 238,000.

So the program can spend its first minute in clean air and give the reference value of each sensor. The localization does not use these values. It compares the filtered raw signals to measure the delays.

## A simulation written again and again

I started with a simulation, in March 2024, before the internship. It releases gas at one point of an open area and computes how it spreads. The last version runs 180 cases: 36 positions of the source and 5 diffusion coefficients, with four virtual sensors.

I rewrote it on 31 July, then reworked it three times in August and twice on 20 September. The nodes also had a version that worked without the server. I wrote it in July and deleted it in October.

## What is missing

We have no measurement of the accuracy, and no validation with a real leak. The simulated area has no walls, no furniture and no draught. A room has all three.

I made 70 of the 72 commits. The code is not public.
