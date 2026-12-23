---
title: "Deep learning for melanoma histopathology"
description: "Adapting CellViT++, nnU-Net and HoVer-Net to classify cell nuclei and segment tissue in melanoma images from the PUMA dataset, in a team of two at INSA Rouen."
---

# Deep learning for melanoma histopathology

In 2025, for our deep learning project at INSA Rouen Normandie, two of us spent a long time looking for a subject. Most ideas had already been done many times. The [PUMA challenge](https://puma.grand-challenge.org/) was a niche, so it left us free to explore, and it is about cancer.

The dataset holds 310 microscope images of melanoma, of 1,024 × 1,024 pixels each. Experts outlined every cell nucleus, in 10 classes, and every tissue, in 5 classes. The goal is to find them automatically, because the immune cells inside a tumor help to predict how a patient will respond to treatment.

We did not design a network. We took three existing ones and planned to compare them. Our final slides show results for only one of them.

## CellViT++, the one on the slides

CellViT++ comes with a large network that is already trained to find nuclei. You train only the small classifier behind it, which names each nucleus. My teammate ran this training and the search for its settings.

On the validation images, the AUROC is about 0.93, the F1 score about 0.77 and the average precision about 0.45. These are neither test results nor results of the challenge. The validation loss starts to rise after step 10 of 50, which is the start of overfitting.

The classes are also far from balanced. Tumor nuclei are everywhere. Dying cells are rare, because they do not stay long.

## nnU-Net, the one that said nothing

nnU-Net is presented as a turnkey tool: it looks at the data and configures itself. We wanted to train it on lung cancer images first, then on melanoma.

On the cluster, with an 80 GB GPU, the training froze. There was no error message. With a debugger, I saw it stop when a tensor was loaded on the GPU. Our slides list the possible causes, and each one ends with a question mark. We did not find the answer.

The cluster did not help. The queue was long, and one node was partly blocked by a job that never ended.

## HoVer-Net, the one that left the slides

In April I wrote the preparation of the data for HoVer-Net: the masks, the cutting into patches, the images to check them, and the script for the cluster. Its training curves entered the slides on 30 April at 9:11 in the morning. At 9:27, I removed the whole section, for lack of time for the presentation. The comparison of the three models never happened.

## Who did what

I made 101 of the 143 commits. Before you applaud, 45 of them are from the last night and morning, on the slides. My teammate trained CellViT++ and wrote the data preparation and the loss function for nnU-Net. I worked on HoVer-Net, on part of the CellViT++ data, and on running nnU-Net on the cluster.

The scripts contain the paths of our cluster, and the images and the weights are not in the repository. You cannot run everything again from the code alone. It is a student project, not a diagnostic tool.

## Explore the project

- [Source code, scripts and slides](https://github.com/AlixANNERAUD/deep_learning_project)
