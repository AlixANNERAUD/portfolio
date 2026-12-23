---
title: "Connected speaker: Wi-Fi amplifier control"
description: "An ESP32 that controls a TDA7294 hi-fi amplifier over Wi-Fi or with infrared remotes: volume, mute and power, from a web interface served by the board."
---

# Connected speaker: Wi-Fi and infrared control for a hi-fi amplifier

For my parties at home, I needed a speaker that I could control over Wi-Fi or with an infrared remote. I put an ESP32 next to a hi-fi amplifier board built around a TDA7294, with off-the-shelf parts. The README says that "the dancefloor has never been so ablaze". It is the only measurement I have.

## One summer, two crashes

The first commit is from 10 July 2020. On 19 July, a message says "All basic feature work". Then I wanted a web interface.

On 27 July I changed the infrared library, and the commit message is "Switching from IRremote to IRremoteESP8266 : crash". Five hours later, the login page and the volume worked. The last commit of the summer, on 30 August, adds features and warns: "but web interface crash". The next one is from May 2021.

That month I sorted the folders and fixed bugs. I also wrote a remote control with a touch screen, as an application for the first version of Xila.

## The volume

The volume of the amplifier is a potentiometer. The ESP32 drives it up or down, reads its position on an analog input every two milliseconds, and stops when the position matches the request. It ignores very small differences. At startup, it reads the position first, so the music starts at the volume where it stopped. At volume zero, or on mute, it cuts the power of the amplifier.

## Off, but listening

When you switch the speaker off, the ESP32 goes into deep sleep and only the infrared receiver can wake it. Any remote in the room does. The ESP32 then waits three seconds for a power code that it knows, and goes back to sleep if none comes.

Wi-Fi sleeps too. The web page can switch the speaker off, but to switch it on again you need a remote, or to unplug it and plug it in.

## Remotes that it learns, except one

The web page records the power, volume and mute buttons of the remotes you already have. You press a button until the ESP32 receives the same code twice in a row, and it saves the code in its flash memory.

The page offers five remotes. The fifth one can never be learned. The code compares the number of the remote with 0, 1, 2, 3, and then 1 again. It is a copy and paste, and it is still there.

The rest was made for a party, not for a hostile network. The pages use plain HTTP, and a session is only an IP address that expires after five minutes without a request.

## Explore the project

- [Source code](https://github.com/AlixANNERAUD/connected_speaker): the C++ firmware, the web interface and the touch screen remote.
