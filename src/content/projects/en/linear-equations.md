---
title: "Direct and iterative linear solvers in C"
description: "Seven ways to solve a linear system in plain C, from triangular substitution and Gaussian elimination to LU, Cholesky, Jacobi and Gauss-Seidel methods."
---

# Direct and iterative solvers for linear systems in C

In the autumn of 2022, for a mathematics course, our team of three wrote seven ways to solve the same problem in C: find X in AX = B without computing the inverse of A. The code uses the standard C library and nothing else.

## Seven methods

The first two solve triangular systems, from the top or from the bottom. The next three need them. Gaussian elimination turns the matrix into a triangular one. LU factorization also keeps the multipliers, so that you can solve again for another B. Cholesky factorization works only when the matrix is symmetric and positive definite.

Jacobi and Gauss-Seidel work in another way. They start from a vector of ones and correct it, until two successive vectors differ by less than 0.001, or until ten iterations have passed.

## Fridays at lunchtime

The history of the repository follows the timetable: until December, almost every commit is from a Friday, between 11:30 and 13:15. The message of the second commit is "erhdghtgf".

Gaussian elimination took three Fridays. It started on 7 October, the message of 14 October is "Try to fix bugs with Gauss", and it was still being debugged on 21 October, while LU started.

Then came the report. I pushed the finished version on 16 December at 4:43 in the morning. At 9:26, a teammate corrected the spelling. I made 35 of the 39 commits, and several of them carry two names.

## What our examples do not show

The program solves one small system for each method and prints the solution. All seven print a result, which proves little.

- The README announces a (PA)LU decomposition. The P is the matrix that swaps rows, and it is not in the code. Elimination divides by each diagonal coefficient as it is, so a zero there breaks everything.
- The Jacobi example stops at the limit of ten iterations, and the program does not say so. It prints 0.1577 for the first unknown. The exact value is 8/51, or about 0.1569. It needed 13 iterations.
- The solution of the Gauss-Seidel example is 1, 1, 1. This is also the vector from which the method starts. Our test proves that Gauss-Seidel can recognize the correct answer when you give it one.

## Explore the project

- [Source code and report](https://github.com/AlixANNERAUD/system_of_linear_equations_solver) (in French).
