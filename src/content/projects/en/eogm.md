---
title: "EOGM: evidential occupancy mapping in ROS"
description: "A C++ ROS node that fuses LiDAR scans and odometry into an evidential occupancy grid using Dempster-Shafer theory, written with AVX2 and OpenMP."
---

# Evidential occupancy grid mapping for a mobile robot

A robot that draws a map usually gives each square one number: the probability that something is there. At 50%, you do not know if it has never looked, or if it looked twice and got two different answers. For a robot, these are very different situations.

An evidential map keeps them apart. Each square has four values: free, occupied, unknown and conflict. The idea comes from Dempster-Shafer theory, and our project follows [a paper co-written by our supervisor](https://www.researchgate.net/publication/337171728_25D_Evidential_Grids_for_Dynamic_Object_Detection). In 2024, two of us at INSA Rouen made it run on a real robot, as a C++ program for ROS, a common set of software tools for robots.

## What it does

The robot turns a laser around itself. Along each beam, the squares are free, and the one where the beam stops is occupied. The program places this small map in the big one with the help of the wheels and the inertial sensor, then combines the two. We also wrote code to make old observations count less, but the version in the repository never stores its result.

Conflict turned out to be the useful value. When someone walks across the room, the map says "free" and the laser says "occupied". In our tests, a person who walked around shows up as a circle of points on the map.

## Eight squares at a time

There are many squares, and the calculation must keep up with the laser. My part was mostly this one: the calculation of the four values, the fusion of the maps, and the correction of position. My teammate wrote the conversion of the laser scans into a grid.

I used AVX2 instructions, which do eight calculations at once. The results were wrong, and I looked for the reason until after midnight. There were two. The instruction that loads eight values takes them in reverse order, so each square received the result of another one. I was also overwriting the first value before the next one had used it. The title of my commit blames "poor AVX documentation", and in less polite words, the bug.

I never measured what it gained, so I claim nothing about it.

## On the robot

We tested it on a Robotnik Summit-XL in a room of about 7 by 6 metres. The walls were in the right place, the moving person was visible, and the program ran at about 15 Hz. This is one test, not a benchmark.

The weak point is position. The inertial sensor is noisy, so when the robot moves, the walls no longer fall in quite the same place, and conflicts appear along them. We moved the robot slowly to limit that.

The code needs ROS Melodic and Ubuntu 18.04, which are no longer maintained, and the size of the map is written in the source code.

## Read more

- [Source code and report](https://github.com/AlixANNERAUD/Evidential_occupancy_map)
