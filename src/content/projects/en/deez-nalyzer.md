---
title: "Deez'Nalyzer: exploring music with audio ML"
description: "A Django and Vue web app that turns Deezer previews into MERT audio embeddings to explore songs in 3D, find similar tracks and predict their genres."
---

# Deez'Nalyzer: seeing how songs relate to each other

Two songs can have the same genre label and sound nothing alike. We wanted to compare them by their sound, and see the result as a map. This was our machine learning project at INSA Rouen in the autumn of 2024, with three of us.

You give Deez'Nalyzer a playlist. It downloads the 30-second previews that Deezer offers, and turns each one into a list of numbers with [MERT](https://huggingface.co/m-a-p/MERT-v1-330M), a model already trained on music. The idea is that songs that sound alike get similar numbers. You can then rotate the map in 3D, ask for the neighbours of a song, or let the program guess a genre.

## It started with Spotify

The first two months of the project are about Spotify. One teammate wrote a tool to collect tracks, and fought with the limit on the number of requests. I built a first interface on top of that data, with a Spotify login.

In November, another teammate added the audio model. We no longer needed the numbers that Spotify computes, only the sound itself. In early December I moved the application to Deezer, and deleted the Spotify part.

## My part

I wrote most of the application: the Python server with Django, the interface with Vue, the 3D views, the queue that downloads and analyses the tracks, the genre prediction, and the Docker images. In December I threw away my first interface, which was made of plain HTML pages, and started again with Vue. On 9 December alone I made more than thirty commits.

The two others wrote the collection tools, the audio analysis and its version for graphics cards, eight times faster according to the commit, and the first search for similar tracks.

## What the map does not say

The audio model gives many numbers for each song, and a screen shows three. PCA and UMAP are two ways to reduce them, and they do not draw the same map. We kept both, with a chart that shows how much information the three axes of PCA keep. Two points that are close on the screen are not always close in reality.

The genre prediction needs many tracks to learn from, and a track can have several genres. With fewer than five tracks, the program refuses to train. With a few more, do not expect much.

"Compose" is a misleading name that we kept: it finds similar tracks and does not create music. The step that mixes the layers of the audio model uses random weights, drawn at each start: we never trained it. So do not compare numbers from two different runs. The model is also heavy, and slow without a graphics card.

## Read more

- [Source code and instructions](https://github.com/AlixANNERAUD/deez_nalyzer), under the MIT license. It is a student project, not affiliated with Deezer.
