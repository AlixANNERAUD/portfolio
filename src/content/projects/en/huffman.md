---
title: "Huffman coding: a file compressor in C"
description: "A command-line Huffman compressor in C, built by a team of four at INSA Rouen Normandie, with its own file header, CUnit unit tests and round-trip tests."
---

# Huffman coding: a lossless file compressor in C

Compress a file of one byte with our program, and you get 2,060 bytes. That is not a bug. Each compressed file starts with a table that counts the 256 possible bytes, and the table alone weighs 2 KB.

This was a course project at INSA Rouen in 2023: four students, the C language, and Huffman coding, which gives short codes to frequent bytes and long codes to rare ones. We went from the paper design to a working `huffman c` and `huffman d`.

| File | Before | After |
| --- | --- | --- |
| One byte | 1 | 2,060 |
| The same byte, ten million times | 10,000,000 | 2,060 |
| Lorem ipsum | 5,553,066 | 2,794,592 |
| Random bytes | 10,000,000 | 10,002,060 |

These sizes, in bytes, come from our report. Random data does not compress, so there you only pay for the table.

## My part

We shared the work so that everyone touched every stage, and we did the hardest parts in pairs. I wrote the decompression, the coding table and the priority queue in C, then tests for the Huffman tree and the statistics, and the ones that compress and decompress whole files. I also spent a lot of time on the conventions of the report, and on everybody's capital letters.

## The last bits

Compressing is the easy direction. A compressed file rarely ends on a complete byte, so the last one contains a few bits that mean nothing. My first version read until the end of the file, and got the end wrong. The fix was to stop when we have written as many bytes as the original had, since the table gives that number.

It took me until 2 in the morning to get the last byte right. Two cases were left for the last evening: an empty file, and a file with a single repeated byte. A tree with one leaf has no branches, so there is no code to write. In both cases, we store only the table.

After decompressing, the program counts the bytes again and compares them with the table. A damaged file is therefore usually reported, and not silently accepted.

## Read more

- [Source code, tests and report](https://github.com/AlixANNERAUD/huffman_compressor) (report in French)
