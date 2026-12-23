---
title: "Robot mouche: a Raspberry Pi robot in C++"
description: "A Raspberry Pi 4 robot in C++, built by a team of four at INSA Rouen, driven from a web control panel over Wi-Fi or following a line seen by its camera."
---

# Robot mouche: a remote-controlled, line-following robot

The subject was simple: a robot that follows a black line on the floor. We also wanted a web page, a gamepad, a distance sensor, sounds and a screen, on a Raspberry Pi 4. There were four of us, for a course on electronics for embedded systems at INSA Rouen, in 2023.

Driving it by hand worked well. The line is another story.

## Three ways to look for a line

We started with QTR sensors, which measure the light reflected by the floor. We found no library that worked well on a Raspberry Pi, so I ended up writing a small driver myself. The values were mostly noise. We never knew if the fault was in our code or in the sensors, and we gave up on them in December.

The next idea was a camera. A Python script keeps only the top of each picture, reduced to 640 brightness values. The C++ program finds the line in them. This worked, but the camera had a narrow view, so our PID controller, the classic way to steer smoothly, received its information too late.

The final version drops the PID: the position of the line directly gives the steering angle. When the robot lost the line, it was meant to search on the side where it had last seen it. Because of a bug, after a few seconds it always turned the same way. The camera was now at the front, so we also had to move the wheels.

On the last day, at 6:22 in the evening, I made a commit called "Barely working line following". That is still the right description. Our report says that the robot is "not perfect", particularly in the difficult parts of the track.

## My part

I wrote most of the layer between the program and the hardware: the motors, the pins, the distance sensor and the screen. The same code also runs without the robot, and then writes to a log instead of moving a motor. The web page, the gamepad and the soundboard are the work of a teammate.

## Things that also went wrong

The sound output of the Raspberry Pi gave a continuous beep as soon as the rest of the robot was running. We tried other cables, other settings and another amplifier. In the end, we stopped using that output and used a small board that converts and amplifies the sound itself.

The robot can be driven from anywhere in the school, over its Wi-Fi network. The network sometimes drops for a few seconds, and you lose control of the robot. Our report names the IT department as responsible for any accident.

## Read more

- [Source code, schematics and report](https://github.com/AlixANNERAUD/robot_mouche) (report in French)
