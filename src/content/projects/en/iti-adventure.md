---
title: "ITI Aventure: text adventure game in Java"
description: "A terminal text adventure in Java 21, built by a team of two at INSA Rouen Normandie: rooms, locked doors and keys, loaded from a text file."
---

# ITI Aventure: an object-oriented text adventure in Java

You type `OuvrirPorte Porte3`, then `Franchir Porte3`, and you go through a door. ITI Aventure is a text adventure in the terminal, written in Java by two of us for a course at INSA Rouen in 2024. The course gave the subject, and each session added a layer: objects, rooms, doors, exceptions, monsters, then a simulator to run it all.

The history shows it well. There are commits on Monday afternoons, about one session a week, and the last ones on the evening of 22 April.

## Commands without a list

Each command of the player is a method. When you type `Franchir`, the program looks in the class of the player for a method named `commandeFranchir`, and calls it. This is Java reflection. To add a command, you add a method, and there is no list to update.

The price is that the compiler no longer checks anything. If you make a typo in the name of the method, the game compiles, and the command does not exist.

## Monsters

We wrote monsters. On each turn, a monster goes through an open door at random, loses one health point, and swaps its objects with those of the room. You will never meet one, though. The function that reads the description of the world does not know how to create them, so they live only in the code and its tests.

The world comes from a text file: rooms, doors, locks, keys, and the conditions that end the game. You can save a game and continue it later.

## Who did what

My teammate wrote the first classes, and I wrote more of the code after that. I made 42 of the 57 commits, and 12 of these carry both our names.

## Read more

- [Source code and tests](https://github.com/AlixANNERAUD/iti_aventure) (in French)
