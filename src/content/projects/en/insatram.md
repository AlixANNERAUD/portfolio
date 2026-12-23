---
title: "INSAtram: tram network game in Free Pascal"
description: "A tram network game modeled on Mini Metro, written in Free Pascal with SDL 1.2 by a team of three at INSA Rouen, where each passenger is routed with Dijkstra."
---

# INSAtram: a Mini Metro-style tram game in Free Pascal

[Mini Metro](https://dinopoloclub.com/games/mini-metro/) is a game where you draw the lines of an underground network while more and more passengers arrive. In 2022, in my second year at INSA Rouen, three of us had to write a game in Pascal, and we chose to make our own version, with trams.

We had only the game to look at, not its code. The report that we handed in says that the project seemed "complicated, even impossible" to us when we heard the idea.

## The game

Stations of five shapes appear on the map. Each passenger wants to go to a station of a given shape. You draw lines, and each week you choose a reward: a line, a train, a wagon, or a tunnel to cross the river. If a station stays too crowded for more than 40 seconds, you lose.

## Fighting SDL

I started with the graphics. Two weeks in, I made a commit whose title only says that I was trying to show a picture on the screen, with a word that I will not repeat here.

SDL 1.2 gives you very little. It has no buttons and no labels, so we wrote them. The function that draws thick lines exists in C, but nobody had made it available in Pascal. So we drew several thin lines side by side, which is easy for a horizontal line and much less so for an oblique one.

Then the game became slow. SDL was converting each picture to the format of the screen, 60 times per second. We converted them once, when the game loads.

## Passengers who know the way

If the passengers chose their route badly, there would be no reason to build a good network. Each of them therefore uses Dijkstra's algorithm to find the shortest path. We understood the algorithm quickly. The memory and the array indexes around it cost us long hours of debugging.

It is not perfect. Once in a while a passenger still takes an absurd route, or stays on the platform at a change of line. We wrote it in the report, because we had not found the cause.

## Who did what

I made 122 of the 152 commits, but that number is misleading. We often wrote the difficult parts together, in the same editor, and one of us made the commit. The one called "Terminé" (finished) is from 3:43 in the morning, two days before Christmas.

## Read more

- [Source code, report and binaries for Linux and Windows](https://github.com/AlixANNERAUD/insatram) (documents in French)
