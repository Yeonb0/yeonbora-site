---
title: '[선형대수] Ch.1 행렬 · 행렬곱 · 가우스 소거'
field: computer
context: course
course: 선형대수학
source: goodnotes
date: 2024-09-26
tags: [linear-algebra]
draft: true
review: pending
scans:
  - goodnotes/linear-algebra-2-matrices/p10.jpg
  - goodnotes/linear-algebra-2-matrices/p11.jpg
  - goodnotes/linear-algebra-2-matrices/p12.jpg
  - goodnotes/linear-algebra-2-matrices/p14.jpg
  - goodnotes/linear-algebra-2-matrices/p18.jpg
  - goodnotes/linear-algebra-2-matrices/p19.jpg
  - goodnotes/linear-algebra-2-matrices/p20.jpg
  - goodnotes/linear-algebra-2-matrices/p24.jpg
---

## Matrices

> [!note] Def) Matrix
> Matrix : a rectangular array of numbers, symbols, or expressions.

![행렬 A 의 first row (행) · second column (열) · (2, 1) entry · a₂₃ = 6](../../_assets/goodnotes/linear-algebra-2-matrices/crops/matrix-entry.jpg)

$A$ is $2 \times 3$ matrix (숫자들을 직사각형 모양으로 배치한 것 → 한 칸이라도 비면 행렬 X)

> [!note] Def) (i, j) entry
> The $(i, j)$-entry of a Matrix $A$, denoted by $a_{ij}$, is the entry in row (행) $i$ and column (열) $j$.

**Question)** Write down the $3 \times 2$ matrix with $a_{ij} = i + 2j$.

$$\begin{bmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \\ a_{31} & a_{32} \end{bmatrix} = \begin{bmatrix} 3 & 5 \\ 4 & 6 \\ 5 & 7 \end{bmatrix}$$

> [!note] Def) Equal matrices 두 행렬이 같을 때
> Two matrices $A = [a_{ij}]$ and $B = [b_{ij}]$ are said to be equal if
> %% fixed : 원래 equal of %%
>
> 1. (number of rows of $A$) = (number of rows of $B$)
> 2. (number of columns of $A$) = (number of columns of $B$)
> 3. $a_{ij} = b_{ij}$ for all $i, j$ → entry 끼리 같음
>
> 1 · 2 : 모양이 같음

> [!note] Def) Addition of matrices 행렬의 덧셈
> For two $m \times n$ matrices (같은 모양) $A = [a_{ij}]$ and $B = [b_{ij}]$,
>
> $$A + B = [a_{ij} + b_{ij}] \quad \rightarrow \text{같은 위치끼리 더하기}$$

ex) $\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} + \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 6 & 8 \\ 10 & 12 \end{bmatrix}$

→ **Remarks**

1. $(A + B) + C = A + (B + C)$ for all $m \times n$ (같은 모양) matrices $A$, $B$ and $C$ → 결합 법칙 associative rule
2. There exists a zero matrix $0$ such that $A + 0 = 0 + A = A$ for all $m \times n$ matrix $A$ → 항등원
3. For every $m \times n$ matrix $A$, there exist an $m \times n$ matrix $-A$ such that $A + (-A) = (-A) + A = 0$ → 역원
4. $A + B = B + A$ for all $m \times n$ matrices $A$ and $B$ → 교환 법칙 commutative rule
   %% fixed : 원래 communicative rule %%

> [!note] Def) Scalar multiplication 스칼라 곱
> For $c \in \mathbb{R}$ and an $m \times n$ matrix $A = [a_{ij}]$,
>
> $$cA = [ca_{ij}] \quad \rightarrow \text{각각의 entry 에 곱하기}$$

ex) $2\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} = \begin{bmatrix} 2 & 4 \\ 6 & 8 \end{bmatrix}$

→ **Remarks**

5. $(cd)A = c(dA)$ for all $c, d \in \mathbb{R}$ and $m \times n$ matrix $A$ → 결합 법칙 associative law
6. $1A = A$ for all $m \times n$ matrix $A$ → 항등원
7. $(c + d)A = cA + dA$ for all $c, d \in \mathbb{R}$ and $m \times n$ matrix $A$
8. $c(A + B) = cA + cB$ for all $c \in \mathbb{R}$ and $m \times n$ matrices $A$, $B$

7 · 8 : 분배 법칙 distributive law
%% fixed : 원래 distribute law %%

> [!note] Def) Multiplication of matrices 행렬의 곱
> For an ==$m \times n$ matrix== $A = [a_{ij}]$ and an ==$n \times p$ matrix== $B = [b_{ij}]$, the product $C = AB$ is an $m \times p$ matrix whose $(i, j)$-entry is given by
>
> $$c_{ij} = (\text{row } i \text{ of } A) \cdot (\text{column } j \text{ of } B) = \sum_{k=1}^{n} a_{ik} b_{kj} \quad (i = 1, \cdots, m, \ j = 1, \cdots, p)$$

$$
\begin{aligned}
c_{ij} &= (a_{i1}, \cdots, a_{in}) \cdot (b_{1j}, \cdots, b_{nj}) = a_{i1} b_{1j} + \cdots + a_{in} b_{nj} \\
&= \sum_{k=1}^{n} a_{ik} b_{kj}
\end{aligned}
$$

%% fixed : 원래 (a_i1, ⋯, a_im) (A 의 i 행은 n 개 성분) %%

(예 : $c_{23} = \sum_{k=1}^{n} a_{2k} b_{k3}$)

ex) $\underset{2 \times 3}{\begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix}} \underset{3 \times 5}{\begin{bmatrix} 1 & 0 & 0 & 0 & 1 \\ 0 & 1 & 0 & 0 & 1 \\ 0 & 0 & 1 & 0 & 1 \end{bmatrix}} = \underset{2 \times 5}{\begin{bmatrix} 1 & 2 & 3 & 0 & 6 \\ 4 & 5 & 6 & 0 & 15 \end{bmatrix}}$

→ **Remark**

In special, if $A$ is an $m \times n$ matrix and $\vec{v} \in \mathbb{R}^n$ ($n \times 1$), then $A\vec{v} \in \mathbb{R}^m$ ($m \times n$ · $n \times 1$ → $m \times 1$)
%% fixed : 원래 v = ℝⁿ, Av = ℝᵐ (원소이므로 ∈) %%
%% fixed : 원래 Av 아래 크기 메모가 m×n (Av 는 m×1) %%

Moreover, $A(c_1\vec{v}_1 + c_2\vec{v}_2) = c_1 A\vec{v}_1 + c_2 A\vec{v}_2$ for all $c_1, c_2 \in \mathbb{R}$ and $\vec{v}_1, \vec{v}_2 \in \mathbb{R}^n$

**증명)** to show $A(c_1\vec{v}_1 + c_2\vec{v}_2) = c_1 A\vec{v}_1 + c_2 A\vec{v}_2$ ($A$ : $m \times n$ matrix) for all $c_1, c_2 \in \mathbb{R}$ and $\vec{v}_1, \vec{v}_2 \in \mathbb{R}^n$ ($n \times 1$ matrix)

$$
\begin{aligned}
&(i\text{th component of } A(c_1\vec{v}_1 + c_2\vec{v}_2)) \\
&= (i\text{th row of } A) \cdot (c_1\vec{v}_1 + c_2\vec{v}_2) \\
&\overset{\text{iii}}{=} c_1 \underbrace{(i\text{th row of } A) \cdot \vec{v}_1}_{i\text{th component of } A\vec{v}_1} + c_2 \underbrace{(i\text{th row of } A) \cdot \vec{v}_2}_{i\text{th component of } A\vec{v}_2} \\
&= i\text{th component of } c_1 A\vec{v}_1 + c_2 A\vec{v}_2
\end{aligned}
$$

> [!note] Def) Linear transformation
> $L_A : \mathbb{R}^n \rightarrow \mathbb{R}^m$ → Linear transformation
>
> by $L_A(\vec{v}) = A\vec{v}$
>
> Then, $L_A(c_1\vec{v}_1 + c_2\vec{v}_2) = c_1 L_A(\vec{v}_1) + c_2 L_A(\vec{v}_2)$ for all $c_1, c_2 \in \mathbb{R}$ and $\vec{v}_1, \vec{v}_2 \in \mathbb{R}^n$
>
> → Say $L_A$ a linear transformation

→ **Remarks** (교환 법칙은 성립 X)

1. $(AB)C = A(BC)$ for all $m \times n$, $n \times p$, $p \times q$ matrices $A, B, C$ → associative law 결합 법칙
2. $C(A + B) = CA + CB$ for all $n \times p$ matrices $A, B$ and $m \times n$ matrix $C$
3. $(A + B)C = AC + BC$ for all $m \times n$ matrices $A, B$ and $n \times p$ matrix $C$

2 · 3 : distributive law 분배 법칙
%% fixed : 원래 distribute law %%

**증명) i)** To show $\underset{m \times n}{A}\underset{n \times p}{B}\underset{p \times q}{C}$ : $(AB)C = A(BC)$ ; $m \times q$ matrices

$$
\begin{aligned}
[(AB)C]_{ij} &= \sum_{k=1}^{p} [AB]_{ik} c_{kj} \\
&= \sum_{k=1}^{p} \left( \sum_{l=1}^{n} a_{il} b_{lk} \right) c_{kj} \\
&= \sum_{l=1}^{n} a_{il} \sum_{k=1}^{p} b_{lk} c_{kj} \\
&= \sum_{l=1}^{n} a_{il} [BC]_{lj} \\
&= [A(BC)]_{ij}
\end{aligned}
$$

**증명) ii)** To show $\underset{m \times n}{C}\underset{n \times p}{(A + B)} = CA + CB$ ; $m \times p$ matrices

$$
\begin{aligned}
[C(A + B)]_{ij} &= \sum_{k=1}^{n} c_{ik} [A + B]_{kj} \\
&= \sum_{k=1}^{n} c_{ik} (a_{kj} + b_{kj}) \\
&= \sum_{k=1}^{n} (c_{ik} a_{kj} + c_{ik} b_{kj}) \\
&= \sum_{k=1}^{n} c_{ik} a_{kj} + \sum_{k=1}^{n} c_{ik} b_{kj} \\
&= [CA]_{ij} + [CB]_{ij} = [CA + CB]_{ij}
\end{aligned}
$$

**증명) iii)** To show $\underset{m \times n}{(A + B)}\underset{n \times p}{C} = AC + BC$ ; $m \times p$ matrices

$$
\begin{aligned}
[(A + B)C]_{ij} &= \sum_{k=1}^{n} [A + B]_{ik} c_{kj} \\
&= \sum_{k=1}^{n} (a_{ik} + b_{ik}) c_{kj} \\
&= \sum_{k=1}^{n} (a_{ik} c_{kj} + b_{ik} c_{kj}) \\
&= \sum_{k=1}^{n} a_{ik} c_{kj} + \sum_{k=1}^{n} b_{ik} c_{kj} \\
&= [AC]_{ij} + [BC]_{ij} \\
&= [AC + BC]_{ij}
\end{aligned}
$$

> [!note] Def) Matrix power
> For a square matrix $A$ and $p \in \mathbb{N}$
> %% fixed : 원래 p ∈ ℝ (p 번 곱하므로 자연수) %%
>
> $$A^p = AA \cdots A \ (p \text{ times})$$

→ **Remarks**

1. $A^p A^q = A^{p+q}$
2. $(A^p)^q = A^{pq}$

## Matrix Multiplication

> [!note] Def) Multiplication : (matrix)(vector)
> ① $A\vec{x} = \begin{bmatrix} \vec{c}_1 & \vec{c}_2 & \cdots & \vec{c}_n \end{bmatrix} \begin{bmatrix} x_1 \\ x_2 \\ \vdots \\ x_n \end{bmatrix} = x_1\vec{c}_1 + x_2\vec{c}_2 + \cdots + x_n\vec{c}_n$ → linear combination of columns of $A$

ex) (i) $\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}\begin{bmatrix} 1 \\ 0 \end{bmatrix} = \begin{bmatrix} 1 \\ 3 \end{bmatrix}$ (ii) $\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}\begin{bmatrix} 0 \\ 1 \end{bmatrix} = \begin{bmatrix} 2 \\ 4 \end{bmatrix}$ (iii) $\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}\begin{bmatrix} 1 \\ 1 \end{bmatrix} = \begin{bmatrix} 3 \\ 7 \end{bmatrix}$

**증명)**

$$
\begin{aligned}
A\vec{x} &= \begin{bmatrix} a_{11} & \cdots & a_{1n} \\ \vdots & & \vdots \\ a_{m1} & \cdots & a_{mn} \end{bmatrix} \begin{bmatrix} x_1 \\ \vdots \\ x_n \end{bmatrix} = \begin{bmatrix} \sum_{j=1}^{n} a_{1j} x_{j1} \\ \vdots \\ \sum_{j=1}^{n} a_{mj} x_{j1} \end{bmatrix} = \sum_{j=1}^{n} \begin{bmatrix} a_{1j} x_j \\ \vdots \\ a_{mj} x_j \end{bmatrix} \\
&= \sum_{j=1}^{n} x_j \underbrace{\begin{bmatrix} a_{1j} \\ \vdots \\ a_{mj} \end{bmatrix}}_{\text{column } j \text{ of } A}
\end{aligned}
$$

② $\vec{y}^T A = \begin{bmatrix} y_1 & y_2 & \cdots & y_m \end{bmatrix} \begin{bmatrix} \text{row } 1 \\ \text{row } 2 \\ \vdots \\ \text{row } m \end{bmatrix} = y_1(\text{row } 1) + y_2(\text{row } 2) + \cdots + y_m(\text{row } m)$ → linear combination of rows of $A$
%% fixed : 원래 행렬 안 마지막 행이 row n (A 는 m 행) %%

ex) (i) $\begin{bmatrix} 1 & 0 \end{bmatrix}\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} = \begin{bmatrix} 1 & 2 \end{bmatrix}$ (ii) $\begin{bmatrix} 0 & 1 \end{bmatrix}\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} = \begin{bmatrix} 3 & 4 \end{bmatrix}$ (iii) $\begin{bmatrix} 1 & 1 \end{bmatrix}\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} = \begin{bmatrix} 4 & 6 \end{bmatrix}$

> [!note] Def) Multiplication : (matrix)(matrix) as (matrix)(group of vectors)
> $$AB = A\begin{bmatrix} \vec{c}_1 & \vec{c}_2 & \cdots & \vec{c}_n \end{bmatrix} = \begin{bmatrix} A\vec{c}_1 & A\vec{c}_2 & \cdots & A\vec{c}_n \end{bmatrix}$$

ex) (i) $\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}\begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix} = \begin{bmatrix} 2 & 1 \\ 4 & 3 \end{bmatrix}$ (열 위치 바꿈) (ii) $\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}\begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix} = \begin{bmatrix} 3 & -1 \\ 7 & -1 \end{bmatrix}$

**Question)** Let $A$ be a $3 \times 4$ matrix

1. Find $X$ such that $\underset{3 \times 4}{A}\underset{4 \times 4}{X} = A$ : $X = \begin{bmatrix} 1 & 0 & 0 & 0 \\ 0 & 1 & 0 & 0 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}$
2. Find $Y$ such that $\underset{3 \times 3}{Y}\underset{3 \times 4}{A} = A$ : $Y = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{bmatrix}$

> [!note] Def) Identity
> The $n \times n$ matrix with 1's on the diagonal and otherwise 0's (→ 대각선 1, 나머지 0) is called the $n \times n$ ==identity matrix== and denoted by ==$I_n$==

→ **Remark** : For $m \times n$ matrix $A$, $I_m A = A = A I_n$
%% fixed : 원래 A I_m (오른쪽에는 n×n 단위 행렬) %%

> [!note] Def) Multiplication : sum of (column)(row)
> $$AB = (\text{column } 1 \text{ of } A)(\text{row } 1 \text{ of } B) + (\text{column } 2 \text{ of } A)(\text{row } 2 \text{ of } B) + \cdots$$

ex)

$$\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}\begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 1 \\ 3 \end{bmatrix}\begin{bmatrix} 5 & 6 \end{bmatrix} + \begin{bmatrix} 2 \\ 4 \end{bmatrix}\begin{bmatrix} 7 & 8 \end{bmatrix} = \begin{bmatrix} 5 & 6 \\ 15 & 18 \end{bmatrix} + \begin{bmatrix} 14 & 16 \\ 28 & 32 \end{bmatrix}$$

**증명)** Let $A$ and $B$ be an $m \times n$ and $n \times p$ matrices, respectively

$$
\begin{aligned}
AB &= \begin{bmatrix} a_{11} & \cdots & a_{1n} \\ \vdots & & \vdots \\ a_{m1} & \cdots & a_{mn} \end{bmatrix} \begin{bmatrix} b_{11} & \cdots & b_{1p} \\ \vdots & & \vdots \\ b_{n1} & \cdots & b_{np} \end{bmatrix} = \begin{bmatrix} \sum_{k=1}^{n} a_{1k} b_{k1} & \cdots & \sum_{k=1}^{n} a_{1k} b_{kp} \\ \vdots & & \vdots \\ \sum_{k=1}^{n} a_{mk} b_{k1} & \cdots & \sum_{k=1}^{n} a_{mk} b_{kp} \end{bmatrix} \\
&= \sum_{k=1}^{n} \begin{bmatrix} a_{1k} b_{k1} & \cdots & a_{1k} b_{kp} \\ \vdots & & \vdots \\ a_{mk} b_{k1} & \cdots & a_{mk} b_{kp} \end{bmatrix} \\
&= \sum_{k=1}^{n} \underbrace{\begin{bmatrix} a_{1k} \\ \vdots \\ a_{mk} \end{bmatrix}}_{\text{column } k \text{ of } A} \underbrace{\begin{bmatrix} b_{k1} & \cdots & b_{kp} \end{bmatrix}}_{\text{row } k \text{ of } B}
\end{aligned}
$$

%% fixed : 원래 B 를 b₁₁ ⋯ b₁ₙ / bₘ₁ ⋯ bₘₙ 으로 적었고 (B 는 n×p), 마지막 줄에 Σ 가 빠져 있었음 %%

**Block matrices** : We can cut matrices into blocks.

![행렬을 가로 · 세로 선으로 잘라 블록으로 나눈 예](../../_assets/goodnotes/linear-algebra-2-matrices/crops/block-matrices.jpg)

**Question)** Find an $\vec{x}$ ($3 \times 1$, $\vec{x} = \begin{bmatrix} x \\ y \\ z \end{bmatrix}$) such that

$$\left[\begin{array}{cc|c} 1 & 0 & 2 \\ 0 & 1 & 3 \end{array}\right] \vec{x} = \begin{bmatrix} 4 \\ 5 \end{bmatrix}$$

$$\begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix}\begin{bmatrix} x \\ y \end{bmatrix} + \begin{bmatrix} 2 \\ 3 \end{bmatrix} z = \begin{bmatrix} 4 \\ 5 \end{bmatrix} \quad \left(\begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} 4 \\ 5 \end{bmatrix}, \ z = 0\right)$$

$$\vec{x} = \begin{bmatrix} 4 \\ 5 \\ 0 \end{bmatrix}$$

## Elementary Matrices (1.4)

> [!note] Def) Elementary matrices
> 1. $P_{ij}$ ($i \neq j$) : $i$열과 $j$열 위치가 바뀐 $I$ → 열 위치 바꿈
> 2. $D_i(a)$ ($a \neq 0, 1$) : $i$번째 대각선 값이 $a$인 $I$ → $+i$열 $\times a$
> 3. $E_{ij}(a)$ ($i \neq j$, $a \neq 0$) : $(i, j)$ entry의 값이 $a$인 $I$ → $i$열에 $+ a \times j$열
>    %% typo? : 아래 예처럼 왼쪽에 곱하면 (P₁₃A · D₂(−1)A · E₃₂(−2)A) 바뀌는 것은 A 의 행 (2 · 3 의 열 → 행?, 2 의 + 는 뜻이 애매) %%

ex) Find $3 \times 3$ matrices :

(i) $P_{13} = \begin{bmatrix} 0 & 0 & 1 \\ 0 & 1 & 0 \\ 1 & 0 & 0 \end{bmatrix}$ (ii) $D_2(-1) = \begin{bmatrix} 1 & 0 & 0 \\ 0 & -1 & 0 \\ 0 & 0 & 1 \end{bmatrix}$ (iii) $E_{32}(-2) = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & -2 & 1 \end{bmatrix}$

ex) Let $A = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \\ 7 & 8 & 9 \end{bmatrix}$ and find

(i) $P_{13}A = \begin{bmatrix} 7 & 8 & 9 \\ 4 & 5 & 6 \\ 1 & 2 & 3 \end{bmatrix}$ (ii) $D_2(-1)A = \begin{bmatrix} 1 & 2 & 3 \\ -4 & -5 & -6 \\ 7 & 8 & 9 \end{bmatrix}$ (iii) $E_{32}(-2)A = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \\ -1 & -2 & -3 \end{bmatrix}$

> [!note] Def) Triangular matrices
> 1. Upper triangular matrix : $a_{ij} = 0$ if $i > j$
> 2. lower triangular matrix : $a_{ij} = 0$ if $i < j$
> 3. diagonal matrix : $a_{ij} = 0$ if $i \neq j$

![삼각 행렬 · 대각 행렬의 모양](../../_assets/goodnotes/linear-algebra-2-matrices/crops/triangular.jpg)

## Gaussian Elimination (1.3)

==Gaussian elimination== to solve a linear system → make upper triangular matrix

$$
\begin{aligned}
x + 2y - z &= 1 && \cdots (1) \\
4x + 9y - 3z &= 8 && \cdots (2) \\
-2x - 3y + 7z &= 10 && \cdots (3)
\end{aligned}
$$

$$\left[\begin{array}{ccc|c} 1 & 2 & -1 & 1 \\ 4 & 9 & -3 & 8 \\ -2 & -3 & 7 & 10 \end{array}\right] \xrightarrow[E_{31}(2)]{E_{21}(-4)} \left[\begin{array}{ccc|c} 1 & 2 & -1 & 1 \\ 0 & 1 & 1 & 4 \\ 0 & 1 & 5 & 12 \end{array}\right] \xrightarrow{E_{32}(-1)} \left[\begin{array}{ccc|c} 1 & 2 & -1 & 1 \\ 0 & 1 & 1 & 4 \\ 0 & 0 & 4 & 8 \end{array}\right]$$

- 왼쪽 $3 \times 3$ : coefficient matrix, 오른쪽 한 열 : given matrix
- 1st pivot : 첫 행렬의 $(1, 1)$ entry $1$, 2nd pivot : 둘째 행렬의 $(2, 2)$ entry $1$
- 마지막 행렬에서 아래 행부터 위로 : backward substitution

$$\underbrace{\begin{bmatrix} x \\ y \\ z \end{bmatrix}}_{\text{unknown vector}} = \begin{bmatrix} -1 \\ 2 \\ 2 \end{bmatrix}$$

ex) Solve

$$
\begin{cases}
2y + 3z = 1 & \rightarrow \text{0은 pivot이 될 수 없다} \\
x + y - z = 2 \\
x - y + 2z = 3
\end{cases}
$$

$$\left[\begin{array}{ccc|c} 0 & 2 & 3 & 1 \\ 1 & 1 & -1 & 2 \\ 1 & -1 & 2 & 3 \end{array}\right] \leftrightarrow A\vec{x} = \vec{b}$$

$$\xrightarrow{P_{12}} \left[\begin{array}{ccc|c} 1 & 1 & -1 & 2 \\ 0 & 2 & 3 & 1 \\ 1 & -1 & 2 & 3 \end{array}\right] \leftrightarrow P_{12}A\vec{x} = P_{12}\vec{b}$$

$$\xrightarrow{E_{31}(-1)} \left[\begin{array}{ccc|c} 1 & 1 & -1 & 2 \\ 0 & 2 & 3 & 1 \\ 0 & -2 & 3 & 1 \end{array}\right] \xrightarrow{E_{32}(1)} \left[\begin{array}{ccc|c} 1 & 1 & -1 & 2 \\ 0 & 2 & 3 & 1 \\ 0 & 0 & 6 & 2 \end{array}\right] = [U \mid \vec{c}\,]$$

$$x = \frac{7}{3}, \quad y = 0, \quad z = \frac{1}{3}$$

$$U = EA, \quad \vec{c} = E\vec{b}$$

$U = E_{32}(1)E_{31}(-1)P_{12}A$ : $E_{32}(1)E_{31}(-1)P_{12}$ 는 기본 행렬들의 곱, the product of finitely many elementary matrices (only $P_{ij}$, $E_{ij}(a)$)
%% fixed : 원래 E_ij(A) %%

> [!note] Singular matrix
> If the last row of $U$ is the zero row, then the linear system $A\vec{x} = \vec{b}$ is called singular. (→ 마지막 행이 0)

**Remark)** In such a case, either there is ==no solution== or ==an infinitely many number of solutions==

| 경우 | 마지막 행 |
|---|---|
| no solution → 해가 없거나 | $0x + 0y + 0z = \square$ |
| infinitely many solutions → 해가 무수히 많음 | $0x + 0y + 0z = 0$ |

Last row : $0x + 0y + 0z$ ← singular check, $= \square$ ← 해 check ($\infty$ 또는 X)

ex) Find the condition so that

$$
\begin{cases}
x + 2y + 3z = b_1 \\
4x + 5y + 6z = b_2 \\
7x + 8y + 9z = b_3
\end{cases}
$$

has no solution (↳ singular).

$$\left[\begin{array}{ccc|c} 1 & 2 & 3 & b_1 \\ 4 & 5 & 6 & b_2 \\ 7 & 8 & 9 & b_3 \end{array}\right] \xrightarrow[E_{31}(-7)]{E_{21}(-4)} \left[\begin{array}{ccc|c} 1 & 2 & 3 & b_1 \\ 0 & -3 & -6 & b_2 - 4b_1 \\ 0 & -6 & -12 & b_3 - 7b_1 \end{array}\right] \xrightarrow{E_{32}(-2)} \left[\begin{array}{ccc|c} 1 & 2 & 3 & b_1 \\ 0 & -3 & -6 & b_2 - 4b_1 \\ 0 & 0 & 0 & b_3 - 2b_2 + b_1 \end{array}\right]$$

%% fixed : 원래 둘째 기본 행렬이 E₂₁(−7) (3 행을 바꾸므로 E₃₁), 마지막 칸이 b₃ − 2b₁ + b₁ %%

- no solution → $b_1 - 2b_2 + b_3 \neq 0$
- infinite solution → $b_1 - 2b_2 + b_3 = 0$
