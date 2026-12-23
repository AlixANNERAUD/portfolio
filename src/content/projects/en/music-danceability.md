---
title: "Predicting the danceability of Spotify songs"
description: "A team data science project that models Spotify's danceability score with multiple linear regression on 160,000 songs, then tests it on tracks from the API."
---

# Explaining Spotify's danceability score with linear regression

Our report opens with a question: what links data analysis to a successful party? We organized student parties, and making the playlist by hand took time. So in 2023, for an introductory data science course, our team of three looked for what makes a song danceable.

We started from 169,909 songs released between 1921 and 2020, with the values that Spotify computes for each one: energy, tempo, acousticness, and danceability itself. There is the catch. The model does not learn what makes people dance. It learns to imitate a score that Spotify already gives.

## A matrix of 231 GB

The model is a multiple linear regression. To find the songs that distort it, you compute their leverage, and the formula of the course goes through a matrix with one row and one column for each song. With 169,909 songs and 8 bytes for each number, it takes 231 GB.

So we cut the data into blocks of 1,000 songs, and the largest matrix went down to 8 MB. The cost is that each song is compared only with the other songs of its block. The report says that the result can be imprecise. Our code also builds each whole matrix, then keeps only its diagonal.

## From 0.49 to 0.65

The commit of 7 June at 15:26 says "Regression enfin fonctionnelle" (regression works at last). The one at 00:38 the following night says "I have no words for this commit".

The first model explained about half of the variance: an R² of 0.49. We removed four musical keys that added nothing, and it did not move. Then we removed the outliers, and it rose to 0.65.

But our threshold for an outlier was the value that 20% of the songs exceed. So we removed 33,982 songs, exactly those that pulled the model the most, and we measured again on the songs that remained. The opposite result would have been a surprise. No songs were set aside for a test.

## Eighteen songs

At the end, the notebook searches 18 songs on Spotify, from Katy Perry to Liszt, predicts their danceability and compares it with the score of Spotify. The average gap is 5.7 points out of 100. "Bohemian Rhapsody" is off by 1 point, and "Riptide" by 12. The model is too low for 12 songs out of 18.

The program keeps the first result of each search. We asked for Liszt's Hungarian Rhapsody No. 2 and got No. 11.

## The wrong columns

The report also concludes that explicit songs are more popular. The notebook does not test that. Two column numbers are wrong, and the code compares the danceability of the songs that have a popularity of 1 with that of the songs that have a popularity of 0. The conclusion is still true in our data: the mean popularity is 47 for explicit songs and 30 for the others. Our test has nothing to do with it.

I made 30 of the 36 commits, and several of them carry two or three names.

## Explore the project

- [Notebook, data and report](https://github.com/AlixANNERAUD/music_danceability_prediction) (in French). You need your own Spotify credentials to run the last part.
