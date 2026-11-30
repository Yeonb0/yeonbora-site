---
title: '[선형대수] Ax = 0 · Ax = b 풀기 · 영공간 · 랭크'
field: computer
context: course
course: 선형대수학
topic: linear-algebra
series: 선형대수학
step: 5
source: goodnotes
date: 2024-10-12
tags: [linear-algebra]
review: approved
scans:
  - goodnotes/linear-algebra-5-solving-ax-b/p07.jpg
  - goodnotes/linear-algebra-5-solving-ax-b/p08.jpg
  - goodnotes/linear-algebra-5-solving-ax-b/p10.jpg
---

## Solving $A\vec{x} = \vec{0}$ and $A\vec{x} = \vec{b}$

> [!note] Def) Nullspace
> Nullspace of $A$ consists of all solutions to $A\vec{x} = \vec{0}$
>
> $$N(A) = \{\vec{x} \in \mathbb{R}^n : A\vec{x} = \vec{0}\}$$
>
> where $A$ is an $m \times n$ matrix (image 가 0 인 벡터 해)

→ **Remarks)** ($A\vec{0} = \vec{0}$, 왼쪽 $\vec{0} \in \mathbb{R}^n$, 오른쪽 $\vec{0} \in \mathbb{R}^m$)

1. $\vec{0}_n \in N(A)$ → $N(A) \neq \varnothing$ ①
2. $N(A)$ is a subspace of $\mathbb{R}^n$
3. The nullspace of any invertible matrix is $Z = \{\vec{0}\}$ (영벡터로만 이뤄진 set)

**증명) ii)** Subspace 증명 : ① 공집합 X → 원소 하나 찾기, ② linear combination 닫힘 → let, linear combination, …, Thus $c_1\vec{x}_1 + c_2\vec{x}_2 \in \square$

Let $c_1, c_2 \in \mathbb{R}$ and $\vec{x}_1, \vec{x}_2 \in N(A)$. Then $A\vec{x}_1 = \vec{0}$ and $A\vec{x}_2 = \vec{0}$.

$$A(c_1\vec{x}_1 + c_2\vec{x}_2) = c_1 A\vec{x}_1 + c_2 A\vec{x}_2 = c_1\vec{0} + c_2\vec{0} = \vec{0}$$

Thus, $c_1\vec{x}_1 + c_2\vec{x}_2 \in N(A)$. Hence $N(A)$ is a subspace of $\mathbb{R}^n$.

**ex) Find the nullspace**

1. $A = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$ → invertible, so $N(A) = Z$
2. $B = \begin{bmatrix} 1 & 2 \\ 3 & 6 \end{bmatrix} \xrightarrow{E_{21}(-3)} \begin{bmatrix} 1 & 2 \\ 0 & 0 \end{bmatrix} = U$
   - 1 이 pivot, 2 의 열이 free variable (1 사용) : $x + 2y = 0$
   - $\begin{bmatrix} 1 & 2 \\ 0 & 0 \end{bmatrix}\begin{bmatrix} -2 \\ 1 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \end{bmatrix}$ → $\begin{bmatrix} -2 \\ 1 \end{bmatrix}$ 은 special solution, 이것을 모은 것이 nullspace matrix
   - $N(B) = \text{span}\left\{\begin{bmatrix} -2 \\ 1 \end{bmatrix}\right\}$
3. $C = \begin{bmatrix} 1 & 2 \\ 3 & 4 \\ 2 & 4 \\ 6 & 8 \end{bmatrix} \xrightarrow{E_{21}(-3),\ E_{31}(-2),\ E_{41}(-6)} \begin{bmatrix} 1 & 2 \\ 0 & -2 \\ 0 & 0 \\ 0 & -4 \end{bmatrix} \xrightarrow{E_{42}(-2)} \begin{bmatrix} 1 & 2 \\ 0 & -2 \\ 0 & 0 \\ 0 & 0 \end{bmatrix} = U$
   - no free variable → free variable 이 없으면 nullspace $Z$!
   - $N(C) = Z$ ($\in \mathbb{R}^2$)
4. $G = \begin{bmatrix} 1 & 2 & 2 & 4 \\ 3 & 4 & 6 & 8 \end{bmatrix} \xrightarrow{E_{21}(-3)} \begin{bmatrix} 1 & 2 & 2 & 4 \\ 0 & -2 & 0 & -4 \end{bmatrix} \xrightarrow{E_{12}(1)} \begin{bmatrix} 1 & 0 & 2 & 0 \\ 0 & -2 & 0 & -4 \end{bmatrix} \xrightarrow{D_2(-\frac{1}{2})} \begin{bmatrix} 1 & 0 & 2 & 0 \\ 0 & 1 & 0 & 2 \end{bmatrix}$ (reduced row echelon form, $[I_2 \mid F]$)
   - p p f f : $\begin{bmatrix} I & F \end{bmatrix}$ → nullspace matrix $\begin{bmatrix} -F \\ I \end{bmatrix} = \begin{bmatrix} -2 & 0 \\ 0 & -2 \\ 1 & 0 \\ 0 & 1 \end{bmatrix}$ ($4 \times 2$, 2 = free column 의 개수)
   - $N(G) = \text{span}\left\{\begin{bmatrix} -2 \\ 0 \\ 1 \\ 0 \end{bmatrix}, \begin{bmatrix} 0 \\ -2 \\ 0 \\ 1 \end{bmatrix}\right\}$
   - Sol) $G\vec{x} = \vec{0}$ : $x_3\begin{bmatrix} -2 \\ 0 \\ 1 \\ 0 \end{bmatrix} + x_4\begin{bmatrix} 0 \\ -2 \\ 0 \\ 1 \end{bmatrix}$ → 임의의 실수에 free variable 사용

**ex) T / F**

Let $U$ : row - echelon, $R$ : reduced row echelon form, $N$ : nullspace matrix of $A$

1. $N(A) = N(U) = N(R) = C(N)$ → T
2. $C(A) = C(U) = C(R)$ → F
3. $AN = UN = RN = O$ → T

**ex)**

$$
A = \begin{bmatrix} 1 & 2 & 3 & 3 \\ 2 & 4 & 6 & 6 \\ 3 & 6 & 8 & 7 \end{bmatrix}
\rightarrow
U = \begin{bmatrix} 1 & 2 & 3 & 3 \\ 0 & 0 & -1 & -2 \\ 0 & 0 & 0 & 0 \end{bmatrix}
\rightarrow
R = \begin{bmatrix} 1 & 2 & 0 & -3 \\ 0 & 0 & 1 & 2 \\ 0 & 0 & 0 & 0 \end{bmatrix}
\quad (\text{p f p f})
$$

$$N = \begin{bmatrix} -2 & 3 \\ 1 & 0 \\ 0 & -2 \\ 0 & 1 \end{bmatrix} \quad (4 \times 2)$$

%% fixed : 원래 N 의 p 행에 -F 의 전치가 들어가 [[-2,0],[1,0],[3,-2],[0,1]] 로 적혀 있었음 %%

- $C(A) = \text{span}\left\{\begin{bmatrix} 1 \\ 2 \\ 3 \end{bmatrix}, \begin{bmatrix} 3 \\ 6 \\ 8 \end{bmatrix}\right\}$ : $A$ 의 pivot 있는 column
- $C(A^T) = \text{span}\left\{\begin{bmatrix} 1 \\ 2 \\ 3 \\ 3 \end{bmatrix}, \begin{bmatrix} 0 \\ 0 \\ -1 \\ -2 \end{bmatrix}\right\}$ : $U$ 의 pivot 있는 row
- $N(A) = \text{span}\left\{\begin{bmatrix} -2 \\ 1 \\ 0 \\ 0 \end{bmatrix}, \begin{bmatrix} 3 \\ 0 \\ -2 \\ 1 \end{bmatrix}\right\}$ : $N$ 의 column
  %% fixed : 원래 둘째 벡터가 (3, 0, 2, -1) %%
- Solve $A\vec{x} = \vec{0}$ : $\vec{x} = x_2\begin{bmatrix} -2 \\ 1 \\ 0 \\ 0 \end{bmatrix} + x_4\begin{bmatrix} 3 \\ 0 \\ -2 \\ 1 \end{bmatrix}$
  %% fixed : 원래 x₂(-2, 1, 3, 0) + x₄(0, 0, -2, 1) %%

## How to solve $A\vec{x} = \vec{b}$

1. Find $\vec{x}_n$, that is, the complete solution to $A\vec{x} = \vec{0}$ → Find nullspace
   - ($\vec{x}_n$ : linear combination of special solutions to $A\vec{x} = \vec{0}$)
2. Find a particular solution $\vec{x}_p$ to $A\vec{x} = \vec{b}$ (만족하는 해 아무거나)
3. Then, the complete solution to $A\vec{x} = \vec{b}$ is $\vec{x} = \vec{x}_n + \vec{x}_p$

→ **Remarks**

1. $\vec{x} = \vec{x}_n + \vec{x}_p$ is a solution to $A\vec{x} = \vec{b}$
2. If $\vec{x}_{p_1}$ and $\vec{x}_{p_2}$ are solutions to $A\vec{x} = \vec{b}$, then $\vec{x}_{p_1} - \vec{x}_{p_2}$ is a solution to $A\vec{x} = \vec{0}$.

**증명)**

1. $A\vec{x} = A(\vec{x}_n + \vec{x}_p) = A\vec{x}_n + A\vec{x}_p = \vec{0} + \vec{b} = \vec{b}$
   %% fixed : 원래 끝이 = 0 %%
2. $A(\vec{x}_{p_1} - \vec{x}_{p_2}) = A\vec{x}_{p_1} - A\vec{x}_{p_2} = \vec{b} - \vec{b} = \vec{0}$

**ex) Find an $\vec{x}$ such that** $\begin{bmatrix} 1 & 0 & 2 \\ 0 & 1 & 3 \end{bmatrix}\vec{x} = \begin{bmatrix} 4 \\ 5 \end{bmatrix}$

$$\begin{bmatrix} I_2 & \begin{matrix} 2 \\ 3 \end{matrix} \end{bmatrix}\begin{bmatrix} x \\ y \\ z \end{bmatrix} = \begin{bmatrix} 4 \\ 5 \end{bmatrix} \rightarrow \begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix}\begin{bmatrix} x \\ y \end{bmatrix} + \begin{bmatrix} 2 \\ 3 \end{bmatrix} z = \begin{bmatrix} 4 \\ 5 \end{bmatrix}$$

**ex) Solve** $\begin{bmatrix} 1 & 0 & 3 & 2 \\ 1 & 1 & 0 & 4 \end{bmatrix}\vec{x} = \begin{bmatrix} 1 \\ 6 \end{bmatrix}$

$A\vec{x} = \vec{b} \rightarrow U\vec{x} = \vec{c} \rightarrow R\vec{x} = \vec{d}$

$$
[A \mid \vec{b}] = \left[\begin{array}{cccc|c} 1 & 0 & 3 & 2 & 1 \\ 1 & 1 & 0 & 4 & 6 \end{array}\right]
\xrightarrow{E_{21}(-1)}
\left[\begin{array}{cccc|c} 1 & 0 & 3 & 2 & 1 \\ 0 & 1 & -3 & 2 & 5 \end{array}\right] = [R \mid \vec{d}]
\quad (\text{p p f f})
$$

- $N = \begin{bmatrix} -3 & -2 \\ 3 & -2 \\ 1 & 0 \\ 0 & 1 \end{bmatrix}$, $\vec{x}_n = x_3\begin{bmatrix} -3 \\ 3 \\ 1 \\ 0 \end{bmatrix} + x_4\begin{bmatrix} -2 \\ -2 \\ 0 \\ 1 \end{bmatrix}$
- $\vec{x}_p = \begin{bmatrix} 1 \\ 5 \\ 0 \\ 0 \end{bmatrix}$ ($1, 5$ : $I$ 랑 곱해서 해 나오도록, $0, 0$ : $F$ 랑 곱했을 때 0)
- Sol) $\vec{x} = \vec{x}_n + \vec{x}_p = x_3\begin{bmatrix} -3 \\ 3 \\ 1 \\ 0 \end{bmatrix} + x_4\begin{bmatrix} -2 \\ -2 \\ 0 \\ 1 \end{bmatrix} + \begin{bmatrix} 1 \\ 5 \\ 0 \\ 0 \end{bmatrix}$

**ex) Solve** $\begin{bmatrix} 1 & 2 & 0 & 3 & 4 \\ 0 & 0 & 1 & 5 & 6 \\ 0 & 0 & 0 & 0 & 0 \end{bmatrix}\vec{x} = \begin{bmatrix} 7 \\ 8 \\ 0 \end{bmatrix}$ (p f p f f)

$$N = \begin{bmatrix} -2 & -3 & -4 \\ 1 & 0 & 0 \\ 0 & -5 & -6 \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{bmatrix}$$

%% fixed : 원래 1 · 2행과 3 · 4행이 바뀌어 [[1,0,0],[-2,-3,-4],[0,1,0],[0,-5,-6],[0,0,1]] 로 적혀 있었음 (p 행에 -F, f 행에 I 가 와야 함) %%

$$\vec{x} = x_2\begin{bmatrix} -2 \\ 1 \\ 0 \\ 0 \\ 0 \end{bmatrix} + x_4\begin{bmatrix} -3 \\ 0 \\ -5 \\ 1 \\ 0 \end{bmatrix} + x_5\begin{bmatrix} -4 \\ 0 \\ -6 \\ 0 \\ 1 \end{bmatrix} + \begin{bmatrix} 7 \\ 0 \\ 8 \\ 0 \\ 0 \end{bmatrix}$$

%% fixed : 원래 x₂(1, -2, 0, 0, 0) + x₄(0, -3, 1, -5, 0) + x₅(0, -4, 0, -6, 1) (위 N 과 같은 오류) %%

- $C(A) = \text{span}\left\{\begin{bmatrix} 1 \\ 0 \\ 0 \end{bmatrix}, \begin{bmatrix} 0 \\ 1 \\ 0 \end{bmatrix}\right\}$
- $C(A^T) = \text{span}\left\{\begin{bmatrix} 1 \\ 2 \\ 0 \\ 3 \\ 4 \end{bmatrix}, \begin{bmatrix} 0 \\ 0 \\ 1 \\ 5 \\ 6 \end{bmatrix}\right\}$
- $N(A) = \text{span}\left\{\begin{bmatrix} -2 \\ 1 \\ 0 \\ 0 \\ 0 \end{bmatrix}, \begin{bmatrix} -3 \\ 0 \\ -5 \\ 1 \\ 0 \end{bmatrix}, \begin{bmatrix} -4 \\ 0 \\ -6 \\ 0 \\ 1 \end{bmatrix}\right\}$
  %% fixed : 원래 (1, -2, 0, 0, 0) · (0, -3, 1, -5, 0) · (0, -4, 0, -6, 1) %%

## Rank

> [!note] Def) Rank → pivot 의 개수
> For an $m \times n$ matrix $A$, the rank, $r$, of $A$ is the number of pivots.

→ **Remarks**

1. $r \leq m$ and $r \leq n$
2. The $r$ pivot columns are not combinations of earlier columns.
3. The $(n - r)$ free columns are combinations of earlier columns. → 앞에 있는 애들의 linear combination
4. If $r = 1$, then every row is a multiple of the pivot row and every column is a multiple of the pivot column. → pivot 이 1개면 나머지는 pivot 의 scalar multiple.

- rank 0 → 영행렬 뿐.
- if 모든 열에 pivot 有 → free column X ⇒ Null space $Z$
  %% fixed : 원래 모든 행에 %%

**ex) Fill the blank so that the rank(A) = 1**

$$A = \begin{bmatrix} 1 & 2 & 3 & 4 \\ 2 & 4 & 6 & 8 \\ 3 & 6 & 9 & 12 \end{bmatrix} \rightarrow R = \begin{bmatrix} 1 & 2 & 3 & 4 \\ 0 & 0 & 0 & 0 \\ 0 & 0 & 0 & 0 \end{bmatrix}$$

> [!note] Def) Full Column Rank, Full Row Rank
> Let $A$ be an $m \times n$ matrix.
>
> 1. $A$ has ==full column rank== if every column has a pivot, $r = n$. (rank 가 열의 개수와 같음)
> 2. $A$ has ==full row rank== if every row has a pivot, $r = m$. (rank 가 행의 개수와 같음, 바닥에 0 이 없음)

→ **Remarks**

1. full column rank ⇔ $N(A) = Z$
2. full row rank ⇔ $C(A) = \mathbb{R}^m$
3. invertible ⇔ full row rank & full column rank ⇔ $C(A) = \mathbb{R}^m$ & $N(A) = Z$

cf) $A$ : $n \times n$ invertible matrix, $\text{rank}(A) = n$, $N(A) = Z$, $C(A) = \mathbb{R}^n$ ($Z \subseteq N(A)$, $C(A) \subseteq \mathbb{R}^n$ 쪽은 trivial, 반대쪽 판정이 중요)

cf) $\vec{b} \in C(A) = \{A\vec{x} : \vec{x} \in \mathbb{R}^n\}$ ⇔ $A\vec{x} = \vec{b}$ is solvable

| $m, n, r$ | Shape & property | 해 개수 | |
|---|---|---|---|
| $r = m = n$ | Square, invertible | 1 | full row rank, full column rank |
| $r = m$ & $r < n$ | $[I_m \mid F]$ | $\infty$ | full row rank |
| $r < m$ & $r = n$ | $\begin{bmatrix} I \\ 0 \end{bmatrix}$ | 0 or 1 | full column rank |
| $r < m$ & $r < n$ | Unknown | 0 or $\infty$ | |

**Solution sets)** By row operations,

$$\{\vec{x} : A\vec{x} = \vec{b}\} = \{\vec{x} : U\vec{x} = \vec{c}\} = \{\vec{x} : R\vec{x} = \vec{d}\}$$
