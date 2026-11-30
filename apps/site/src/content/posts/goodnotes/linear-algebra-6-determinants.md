---
title: '[선형대수] 행렬식 · 성질 · 공식 · 크래머 공식'
field: computer
context: course
course: 선형대수학
source: goodnotes
date: 2024-10-24
tags: [linear-algebra]
draft: true
review: pending
scans:
  - goodnotes/linear-algebra-6-determinants/p02.jpg
  - goodnotes/linear-algebra-6-determinants/p03.jpg
  - goodnotes/linear-algebra-6-determinants/p04.jpg
  - goodnotes/linear-algebra-6-determinants/p05.jpg
  - goodnotes/linear-algebra-6-determinants/p06.jpg
  - goodnotes/linear-algebra-6-determinants/p07.jpg
  - goodnotes/linear-algebra-6-determinants/p08.jpg
---

## Chapter 4. Determinants

### 4.1 Introduction

==Where to use the determinant of a square matrix?==

1. We can determine if $A$ is invertible.

   $$\det A \neq 0 \Leftrightarrow A \text{ is invertible} \Leftrightarrow A\vec x = \vec 0 \text{ has only trivial solution}$$

2. We can determine if there is $\vec x \neq \vec 0$ s.t. $A\vec x = \lambda\vec x$ for some $\lambda \in \mathbb{C}$.
   - → To find the eigenvalues of $A$ : $\det(A - \lambda I) = 0$
   %% fixed : 원래 det(A − λ) = 0 %%
   - $A\vec x = \lambda\vec x \;\Rightarrow\; A\vec x - \lambda\vec x = \vec 0 \;\Rightarrow\; \boxed{A - \lambda I}\,\vec x = \vec 0$
3. We can find $A^{-1}$ and solve $A\vec x = \vec b$.
   - → Cramer's rule
   - (ex) $2 \times 2$ → $\frac{1}{ad - bc}$)
4. We can find the volume of parallelepiped with edges as rows of a $3 \times 3$ matrix.
   %% fixed : 원래 parallelopiped %%

### 4.2 Properties of the Determinant

> [!note] Def) Determinant (→ 함수, only in square matrix)
> $\det : \text{Mat}_{n \times n}(\mathbb{R}) \rightarrow \mathbb{R}$ is a function satisfying 3 properties. (정의역 : $n \times n$ 행렬, 공역 : $\mathbb{R}$)
>
> - **(P1)** $\det I_n = 1$. (→ identity 의 determinant 는 1)
> - **(P2)** The determinant ==changes sign== when two rows are ==exchanged==. (→ 2열 바꾸면 부호 반대.)
> - **(P3)** The determinant is a linear function of ==each row separately==. (all the other rows stay the same)
> %% fixed : 원래 seperately %%

**ex)**

1. ==$\det P_{ij} = -1$== ($P_1$, $P_2$) → identity 에서 2열 바꿈 ($P_{ij}$ → symmetric)
   - $\det(P_{ij}^T) = \det P_{ij} = -1$
   - $\det(P_{ij}A) \overset{(P_2)}{=} -\det A = \det P_{ij} \det A$
2. The determinant of a permutation matrix is either $1$ or $-1$. ($1$ ← 짝수 번 정렬, $-1$ ← 홀수 번 정렬)
   %% fixed : 원래 either 1 or 1 (두 번째에 − 가 빠짐) %%
3. ==$\det D_i(a) = a$== ($D_i(a)$ → symmetric)
   - $\det(D_i(a)^T) = \det D_i(a)$ ← since $(D_i(a))^T = D_i(a)$
   - $\det(D_i(a)A) = a \det A = \det D_i(a) \det A$
4. The determinant of a diagonal matrix is ==the product of all diagonal entries==.
   - → ex) $\text{diag}[1, 2, 3, 4]$

     $$\begin{vmatrix} 1&0&0&0 \\ 0&2&0&0 \\ 0&0&3&0 \\ 0&0&0&4 \end{vmatrix} \overset{(P_3)\text{ 3번}}{=} 2 \cdot 3 \cdot 4 \begin{vmatrix} 1&0&0&0 \\ 0&1&0&0 \\ 0&0&1&0 \\ 0&0&0&1 \end{vmatrix} \overset{(P_1)}{=} 24|I_4| = 24$$

5. $\det(-I_n) = (-1)^n$ → $n$ 이 홀수면 $-1$, $n$ 이 짝수면 $1$
   - ==$\det(kA) = k^n \det A$== for any $n \times n$ matrix $A$ and $k \in \mathbb{R}$ (각 행마다 뽑아냄)
   - → ex) $\det A = 3$ and $A \in M_{4 \times 4}$ : $\det(2A) = 2^4 \times 3$

#### More properties

- **(P4)** If ==two rows are equal==, $\det A = 0$. (→ not invertible)
- **(P5)** $\det(E_{ij}(a)A) = \det A$
  - → **Remarks)** For any elementary matrix $E$,
    1. $\det(EA) = \det E \det A$
    2. $\det(E^T) = \det(E)$
- **(P6)** If $A$ has a ==zero row==, then $\det A = 0$. (→ not invertible)
- **(P7)** If $A$ is ==upper-triangular==, $\det A = a_{11} \cdots a_{nn}$. (대각항 곱.)
- **(P8)** $A$ is invertible $\Leftrightarrow \det A \neq 0$
  - ($U$ is invertible $\Leftrightarrow \det U \neq 0$, since $|\det A| = |\det U|$)
- **(P9)** $\det(AB) = \det A \det B$
- **(P10)** $\det(A^T) = \det A$
- ⊕ $\det(A^{-1}) = (\det A)^{-1}$

```viz det-area
caption: 2 × 2 행렬식 = 두 행이 이루는 넓이 (끝점 끌기 · 버튼으로 P2 · P3 · P4 · P5)
```

**증명)**

P4) Let $(\text{row } i) = (\text{row } j)$ for some $i \neq j$. Then, $P_{ij}A = A$. Thus, $\det(P_{ij}A) = \det A$ and so $\det A = 0$. ($\det(P_{ij}A) \overset{(P_2)}{=} -\det A$)

P5) $E_{ij}(a)$ 는 row $i$ 에 $a(\text{row } j)$ 를 더한다.

$$
\begin{vmatrix} \vdots \\ \text{row } j \\ \vdots \\ a(\text{row } j) + \text{row } i \\ \vdots \end{vmatrix}
\overset{(P_3)}{=}
a\underbrace{\begin{vmatrix} \vdots \\ \text{row } j \\ \vdots \\ \text{row } j \\ \vdots \end{vmatrix}}_{0 \;(\text{same})}
+
\underbrace{\begin{vmatrix} \vdots \\ \text{row } j \\ \vdots \\ \text{row } i \\ \vdots \end{vmatrix}}_{A}
= \det A
$$

P6) Let $(\text{row } i) = \text{zero row}$. Choose $j \neq i$.

$$|E_{ij}(1)A| \overset{(P_5)}{=} |A| \quad \text{and} \quad E_{ij}(1)A \text{ 의 row } i = \text{row } j \;\overset{(P_4)}{\Rightarrow}\; = 0$$

P7)

- Case 1) $a_{11} \cdots a_{nn} \neq 0$
  - $E_{ij}(a)$ 로 $\text{diag}\{a_{11}, \cdots, a_{nn}\}$ 를 만든다 ($P_5$).
  - $\det A = \det(\text{diag}\{a_{11}, \cdots, a_{nn}\})$
- Case 2) $a_{11} \cdots a_{nn} = 0$
  - → It is enough to show that $\det A = 0$.
  - Using the elimination matrices, we can change a row into the zero row.
  - Thus, by (P5) and (P6), $\det A = 0$.

P8) It remains to show that $U$ is invertible $\Leftrightarrow \det U \neq 0$. ($U$ : upper-triangular, 대각항 $u_{11}, \cdots, u_{nn}$)

- ($\Leftarrow$) Since $\det U \neq 0$, then $U$ is invertible.
- ($\Rightarrow$) 대우. Let $\det U = 0$.
  - Since $\det U = 0$, $u_{11} \cdots u_{nn} = 0$.
  - Using the elimination matrix, we can change a row into zero.
  - → Thus, $U$ is not invertible.

P9) $|AB| = |A||B|$

- Case 1) $A$ is invertible
  - Recall that $A = E_1 \cdots E_s$ for some elementary matrices $E_1, \cdots, E_s$.

  $$
  \begin{aligned}
  |AB| &= |E_1 \cdots E_s B| \\
  &= |E_1| \cdots |E_s||B| && \leftarrow \text{(R i) 순서대로} \\
  &= |\underbrace{E_1 \cdots E_s}_{A}||B| && \leftarrow \text{(R i) 거꾸로}
  \end{aligned}
  $$

  ((R i) : $\det(EA) = \det E \det A$)

- Case 2) $A$ is not invertible ($\Rightarrow |A| = 0$)
  %% fixed : 원래 ‖A‖ = 0 %%
  - It is enough to show that ==if $A$ is not invertible, then $AB$ is not invertible== by P8.
  - $\Leftrightarrow$ 대우) If $AB$ is invertible, then $A$ is invertible.

    $$A(B(AB)^{-1}) = (AB)(AB)^{-1} = I$$
    %% fixed : 원래 A(B(AB⁻¹)) %%

P10) $|A^T| = |A|$

- Case 1) $A$ is invertible
  - $A = E_1 \cdots E_s$ for some elementary matrices $E_1, \cdots, E_s$.
  - Recall that $|E^T| = |E|$ for any elementary matrix $E$.

  $$|A^T| = |E_s^T \cdots E_1^T| \overset{(P_9)}{=} |E_s^T| \cdots |E_1^T| = |E_s| \cdots |E_1| = |E_1| \cdots |E_s| \overset{(P_9)}{=} |E_1 \cdots E_s| = |A|$$

- Case 2) $A$ is not invertible
  - By P8, it is enough to show that ==if $A$ is not invertible, neither is $A^T$==.
  - Recall that if $B$ is invertible, then so is $B^T$. (with $B = A^T$) finishes the proof.

### 4.3 Formulas for the Determinant

How to find the determinant of an $n \times n$ matrix?

1. Pivot formula
2. Big formula
3. Cofactor formula
%% fixed : 원래 Cofactor formular %%

#### 1. Pivot formula

→ upper triangular matrix 만들기

Find $U$ from $A$ counting the number $k$ of row exchanges :

$$\det A = (-1)^k \det U = (-1)^k (\text{product of diagonal entries of } U)$$

**ex)**

$$
\begin{vmatrix} 1&-2&0 \\ 2&-4&-3 \\ 0&1&2 \end{vmatrix}
\overset{E_{21}(-2)}{=}
\begin{vmatrix} 1&-2&0 \\ 0&0&-3 \\ 0&1&2 \end{vmatrix}
\overset{P_{23}}{=}
-\begin{vmatrix} 1&-2&0 \\ 0&1&2 \\ 0&0&-3 \end{vmatrix}
= -(1 \cdot 1 \cdot (-3)) = 3
$$

%% fixed : 원래 = −1·1−3 = 3 %%

($P_{23}$ : 부호 바꾸기)

```viz pivot-formula
caption: Pivot formula (E 와 P 로 U 만들기)
```

#### 2. Big formula

Let $P$ be a permutation matrix and represent $P = (p_1, \cdots, p_n)$ when the position of $1$ on the $i$-th row is $p_i$, $i = 1, \cdots, n$.

ex) If $P = \begin{bmatrix} 0&1&0 \\ 0&0&1 \\ 1&0&0 \end{bmatrix}$, then $P = (2, 3, 1)$ and $\det P = 1$ (나쁜 거 2개)

$$\boxed{\det A = \sum_P (\det P)\, a_{1p_1} \cdots a_{np_n}}$$

→ 각 행 · 열에는 반드시 '1개' 씩만 존재

**ex)**

1. $\begin{vmatrix} 0&1&0&0 \\ 4&0&0&0 \\ 0&0&0&3 \\ 0&0&6&0 \end{vmatrix}$ : $P = (2, 1, 4, 3)$ → 2번 $+1$

   $= +1 \cdot 4 \cdot 3 \cdot 6 = 72$

2. $\begin{vmatrix} 0&1&1&0 \\ 4&2&2&0 \\ 2&5&3&3 \\ 0&0&6&0 \end{vmatrix} = 72$

3. $\begin{vmatrix} 0&1&1&0 \\ 4&2&2&1 \\ 2&5&3&3 \\ 0&0&6&0 \end{vmatrix}$
   - $P = (2, 1, 4, 3)$ : $= 72$
   - $P = (2, 4, 1, 3)$ → 3번 $-1$ : $= -(2 \cdot 1 \cdot 1 \cdot 6) = -12$
   - $72 - 12 = 60$

$2 \times 2$ :

$$\begin{vmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \end{vmatrix} = a_{11}a_{22} - a_{12}a_{21} = ad - bc$$

($\det P$ : $P = (1, 2)$ → $1$, $P = (2, 1)$ → $-1$)

$3 \times 3$ :

$$
\begin{vmatrix} a_{11}&a_{12}&a_{13} \\ a_{21}&a_{22}&a_{23} \\ a_{31}&a_{32}&a_{33} \end{vmatrix}
= \boxed{\begin{matrix} a_{11}a_{22}a_{33} \\ -a_{11}a_{23}a_{32} \end{matrix}}
\boxed{\begin{matrix} +a_{12}a_{23}a_{31} \\ -a_{12}a_{21}a_{33} \end{matrix}}
\boxed{\begin{matrix} +a_{13}a_{21}a_{32} \\ -a_{13}a_{22}a_{31} \end{matrix}}
$$

$$= a_{11}\begin{vmatrix} a_{22}&a_{23} \\ a_{32}&a_{33} \end{vmatrix} - a_{12}\begin{vmatrix} a_{21}&a_{23} \\ a_{31}&a_{33} \end{vmatrix} + a_{13}\begin{vmatrix} a_{21}&a_{22} \\ a_{31}&a_{32} \end{vmatrix}$$

| $P$ | $\det P$ |
|---|---|
| $(1, 2, 3)$ | $1$ |
| $(1, 3, 2)$ | $-1$ |
| $(2, 1, 3)$ | $-1$ |
| $(2, 3, 1)$ | $1$ |
| $(3, 1, 2)$ | $1$ |
| $(3, 2, 1)$ | $-1$ |

#### 3. Cofactor formula

$$\det A = \sum_{j=1}^{n} a_{ij}C_{ij} = \sum_{i=1}^{n} a_{ij}C_{ij}$$

(왼쪽 : $i$ 고정, $j$ 사용 / 오른쪽 : $j$ 고정, $i$ 사용, since $\det A^T = \det A$)

**ex)** (0 이 많은 열 선택)
%% fixed : 원래 0 이 많은 행 선택 (예제에서 고른 것은 3열) %%

$$
\begin{vmatrix} 1&0&0&2 \\ 0&3&4&5 \\ 5&4&0&3 \\ 2&0&0&1 \end{vmatrix}
= -4\begin{vmatrix} 1&0&2 \\ 5&4&3 \\ 2&0&1 \end{vmatrix}
= -4 \cdot 4\underbrace{\begin{vmatrix} 1&2 \\ 2&1 \end{vmatrix}}_{ad - bc}
= -16 \cdot (-3) = 48
$$

→ **Remarks)**

1. For $k \neq i$, replace $(\text{row } k)$ of $A$ by $(\text{row } i)$. Using $(\text{row } k)$, we get

   $$0 = \begin{vmatrix} a_{i1} \cdots a_{in} \;(\text{row } k) \\ a_{i1} \cdots a_{in} \;(\text{row } i) \end{vmatrix} = \sum_{j=1}^{n} a_{ij}C_{kj}$$

   $$\Rightarrow \sum_{j=1}^{n} a_{ij}C_{kj} = \begin{cases} 0 & i \neq k \\ |A| & i = k \end{cases}$$

2. Replace $(\text{column } j)$ of $A$ by $\vec b$. Using $(\text{column } j)$, we get

   $$\begin{vmatrix} a_{11} & \cdots & b_1 & \cdots & a_{1n} \\ \vdots & & \vdots & & \vdots \\ a_{n1} & \cdots & b_n & \cdots & a_{nn} \end{vmatrix} \Rightarrow \sum_{i=1}^{n} b_iC_{ij}$$

### 4.4 Applications of Determinants

> [!abstract] Important Identity
> ==$AC^T = |A|I$==, where ==$C = [C_{ij}]$ is the cofactor matrix of $A$==
>
> $$\Rightarrow A^{-1} = \frac{C^T}{|A|}, \qquad [A^{-1}]_{ij} = \frac{C_{ji}}{|A|}$$

**증명)** Let $A, B$ $n \times n$ matrix.

$$[AB]_{ik} = \sum_{j=1}^{n} a_{ij}b_{jk}$$

%% fixed : 원래 a_ij k_jk %%

$$[AC^T]_{ik} = \sum_{j=1}^{n} a_{ij}[C^T]_{jk} = \sum_{j=1}^{n} a_{ij}C_{kj} = \begin{cases} 0 & i \neq k \\ |A| & i = k \end{cases}$$

$$= |A|I$$

> [!note] Cramer's rule
> Let $|A| \neq 0$, then the ==$j$th== component of the solution to ==$A\vec x = \vec b$== is
>
> $$\boxed{x_j = \frac{|(\text{column } j) \text{ replaced by } \vec b|}{|A|}}$$

**증명)** $A\vec x = \vec b$, since $A$ is invertible,

$$
\begin{aligned}
A^{-1}A\vec x &= A^{-1}\vec b \\
\vec x &= \frac{C^T}{|A|}\vec b = \frac{C^T\vec b}{|A|} \\
x_j &= \frac{[C^T\vec b]_j}{|A|} = \frac{\sum_{i=1}^{n} C_{ij}b_i}{|A|}
\end{aligned}
$$

**ex)** Find $x_1$ of the solution to

$$\begin{cases} x_1 + x_2 + x_3 = 1 \\ x_1 + 2x_2 = 0 \\ -4x_1 + 3x_3 = 0 \end{cases} \qquad \begin{bmatrix} 1&1&1 \\ 1&2&0 \\ -4&0&3 \end{bmatrix}\begin{bmatrix} x_1 \\ x_2 \\ x_3 \end{bmatrix} = \begin{bmatrix} 1 \\ 0 \\ 0 \end{bmatrix}$$

$$\Rightarrow x_1 = \frac{\begin{vmatrix} 1&1&1 \\ 0&2&0 \\ 0&0&3 \end{vmatrix}}{\begin{vmatrix} 1&1&1 \\ 1&2&0 \\ -4&0&3 \end{vmatrix}} = \frac{6}{11}$$

(분모 : 3열로 전개, $1 \cdot 8 + 3 \cdot 1 = 11$)

→ **Remarks)**

1. If $|A| \neq 0$, ==$A^{-1} = \frac{C^T}{|A|}$==
2. If $|A| = 0$, each column of $C^T$ is in $N(A)$. (→ $AC^T = |A|I = 0$)

**ex)** Using cofactors, find the inverse of $A = \begin{bmatrix} 2&-1&0 \\ -1&2&-1 \\ 0&-1&2 \end{bmatrix}$. ($|A| = 4$, 3열로 전개)

Note that ==$A^{-1}$ is symmetric== since $A$ is symmetric. (→ $C^T$ symmetric)

$$C = \begin{bmatrix} 3&2&1 \\ 2&4&2 \\ 1&2&3 \end{bmatrix} = C^T, \qquad A^{-1} = \frac{C^T}{|A|} = \frac{1}{4}\begin{bmatrix} 3&2&1 \\ 2&4&2 \\ 1&2&3 \end{bmatrix}$$

%% fixed : 원래 C = [6 −2 0 ; −2 8 −2 ; 0 −2 6] (여인수가 아님. A · C^T 가 4I 가 되지 않음) %%

#### Cross Product (→ 외적)

For $\vec a = (a_1, a_2, a_3)$, $\vec b = (b_1, b_2, b_3) \in \mathbb{R}^3$,

$$\vec a \times \vec b = \begin{vmatrix} \vec i & \vec j & \vec k \\ a_1 & a_2 & a_3 \\ b_1 & b_2 & b_3 \end{vmatrix} = \vec i\begin{vmatrix} a_2 & a_3 \\ b_2 & b_3 \end{vmatrix} - \vec j\begin{vmatrix} a_1 & a_3 \\ b_1 & b_3 \end{vmatrix} + \vec k\begin{vmatrix} a_1 & a_2 \\ b_1 & b_2 \end{vmatrix}$$

(무조건 1행 선택)

→ **Remarks)**

1. $\vec a \times \vec b = -\vec b \times \vec a$ (두 행 바꾸면 $\times(-1)$) and $\vec a \times \vec a = \vec 0$ (같은 행 2개면 $\det 0$)
2. $(\vec a \times \vec b) \cdot \vec c = \begin{vmatrix} a_1 & a_2 & a_3 \\ b_1 & b_2 & b_3 \\ c_1 & c_2 & c_3 \end{vmatrix}$ (→ 선택)
3. $(\vec a \times \vec b) \cdot \vec a = 0 = (\vec a \times \vec b) \cdot \vec b$ (→ 두 행 같으면 $\det 0$)
4. $(\vec a \times \vec b) \cdot \vec c = \vec a \cdot (\vec b \times \vec c)$ ($\vec a \times \vec b$ : 넓이)

![a 와 b 가 이루는 평행사변형, 그 넓이 a×b 와 수직 방향의 a×b · b×a](../../_assets/goodnotes/linear-algebra-6-determinants/crops/cross-product.jpg)

**증명)** ii)

$$(\vec a \times \vec b) \cdot \vec c = c_1\begin{vmatrix} a_2 & a_3 \\ b_2 & b_3 \end{vmatrix} - c_2\begin{vmatrix} a_1 & a_3 \\ b_1 & b_3 \end{vmatrix} + c_3\begin{vmatrix} a_1 & a_2 \\ b_1 & b_2 \end{vmatrix}$$

%% fixed : 원래 둘째 항 계수가 c₃ %%
