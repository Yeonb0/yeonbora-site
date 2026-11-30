---
title: '[선형대수] 역행렬 · 전치 · 치환행렬'
field: computer
context: course
course: 선형대수학
topic: linear-algebra
series: 선형대수학
step: 3
source: goodnotes
date: 2024-09-27
tags: [linear-algebra]
review: approved
scans:
  - goodnotes/linear-algebra-3-inverses/p25.jpg
  - goodnotes/linear-algebra-3-inverses/p28.jpg
  - goodnotes/linear-algebra-3-inverses/p29.jpg
  - goodnotes/linear-algebra-3-inverses/p32.jpg
  - goodnotes/linear-algebra-3-inverses/p33.jpg
  - goodnotes/linear-algebra-3-inverses/p34.jpg
---

## 1.6 Inverses and Transposes

### Invertible matrices (역행렬)

> [!note] Def) invertible, nonsingular
> Let $A$ be a ==square== ($n \times n$) matrix. $A$ is said to be ==invertible== or nonsingular if there exists a matrix $B$ such that
>
> $$AB = BA = I_n \qquad (AA^{-1} = A^{-1}A = I)$$
>
> Then, we call $B$ the inverse of $A$ and denote it by $A^{-1}$. (the : 역행렬은 1개 존재.)
>
> If $A$ is ==not invertible==, we say that $A$ is ==singular==

→ **Remarks)**

1. If $BA = I$ and $AC = I$, then $B = C$ and hence $A$ is invertible and $A^{-1} = B = C$
2. It immediately follows from (i) that ==the inverse is uniquely determined, if it exists.== → 존재한다면 유일.
   %% fixed : 원래 if it exist %%

**증명) i)**

$$
\begin{aligned}
B &= BI \\
&= B(AC) \\
&= (BA)C && \leftarrow \text{associative law} \\
&= IC = C
\end{aligned}
$$

%% fixed : 원래 associative law 가 B(AC) 줄에 있었고 (BA)C 단계가 빠져 있었음 %%

**ex)**

1. $I_n \rightarrow I_n \quad \because I_n I_n = I_n$
2. $D = \text{diag}\{d_1, \cdots, d_n\}$ → $d_n$ 이 0이 아닐 때, 역수 취한 것
   - → $D$ is invertible iff $d_1 \cdots d_n \neq 0$ / If $d_1, \cdots, d_n \neq 0$, $D^{-1} = \text{diag}\{d_1^{-1}, \cdots, d_n^{-1}\}$
   - $\begin{bmatrix} 1 & & \\ & \frac{1}{2} & \\ & & \frac{1}{3} \end{bmatrix} \begin{bmatrix} 1 & & \\ & 2 & \\ & & 3 \end{bmatrix} = \begin{bmatrix} 1 & & \\ & 1 & \\ & & 1 \end{bmatrix}$
3. Elementary matrices
   1. $P_{ij}$ ($i \neq j$) is invertible and $P_{ij}^{-1} = P_{ij}$ since $P_{ij}P_{ij} = I$
      - $\begin{bmatrix} 0 & 1 & 0 \\ 1 & 0 & 0 \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} 0 & 1 & 0 \\ 1 & 0 & 0 \\ 0 & 0 & 1 \end{bmatrix} = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{bmatrix}$
   2. $D_i(a)$ ($a \neq 0, 1$) is invertible and $(D_i(a))^{-1} = D_i(a^{-1})$ since $D_i(a)$ is diagonal matrix
      - $\begin{bmatrix} 1 & & \\ & \frac{1}{3} & \\ & & 1 \end{bmatrix} \begin{bmatrix} 1 & & \\ & 3 & \\ & & 1 \end{bmatrix} = \begin{bmatrix} 1 & & \\ & 1 & \\ & & 1 \end{bmatrix}$
   3. $E_{ij}(a)$ ($i \neq j, a \neq 0$) is invertible and $(E_{ij}(a))^{-1} = E_{ij}(-a)$ since $E_{ij}(a)E_{ij}(-a) = I$ and $E_{ij}(-a)E_{ij}(a) = I$
      - $\begin{bmatrix} 1 & & \\ -2 & 1 & \\ & & 1 \end{bmatrix} \begin{bmatrix} 1 & & \\ 2 & 1 & \\ & & 1 \end{bmatrix} = \begin{bmatrix} 1 & & \\ & 1 & \\ & & 1 \end{bmatrix}$

→ **Remarks)**

1. If $A$ is invertible, then so is $A^{-1}$. Moreover $(A^{-1})^{-1} = A$
2. If $A$ and $B$ are invertible $n \times n$ matrices, then so is $AB$. Moreover $(AB)^{-1} = B^{-1}A^{-1}$

**증명)**

① since $AA^{-1} = I = A^{-1}A$, $A^{-1}$ is invertible and $(A^{-1})^{-1} = A$

② $(AB)(B^{-1}A^{-1}) = AIA^{-1} = AA^{-1} = I$ and $(B^{-1}A^{-1})(AB) = B^{-1}IB = B^{-1}B = I$

so, $AB$ is invertible and $(AB)^{-1} = B^{-1}A^{-1}$

→ **Remarks)** Let $A$ be a square matrix.

1. ($p \rightarrow q$) If $A$ is invertible, then the one and only solution for $A\vec{x} = \vec{b}$ is $\vec{x} = A^{-1}\vec{b}$. ($A^{-1}A\vec{x} = A^{-1}\vec{b}$)
   - → if $A$ is invertible, then $A\vec{x} = \vec{0}$ has the trivial solution only
   - In special, $A\vec{x} = \vec{0}$ has the ==trivial solution== (자명한 해) only, i.e., $\vec{x} = \vec{0}$ is the only solution.
   - invertible → 해 단 1개.
2. ($\sim q \rightarrow \sim p$) If there exists a nontrivial solution for $A\vec{x} = \vec{0}$, then $A$ is not invertible
   %% fixed : 원래 invertual %%
3. In Gauss elimination ($EA = U$), ==$E$ is a product of elementary matrices== which are invertible and so ==$E$ is invertible.==

   Thus, $\{\vec{x} : A\vec{x} = \vec{b}\} = \{\vec{x} : U\vec{x} = \vec{c}\}$ where $E\vec{b} = \vec{c}$

**증명)**

① $\subset$ : Let $A\vec{x} = \vec{b}$. Then by multiplying $E$, we have $E(A\vec{x}) = E\vec{b}$, where $E(A\vec{x}) = (EA)\vec{x} = U\vec{x}$ and $E\vec{b} = \vec{c}$. Thus $U\vec{x} = \vec{c}$

② $\supset$ : Let $U\vec{x} = \vec{c}$. Then by multiplying $E^{-1}$, we have $E^{-1}U\vec{x} = E^{-1}\vec{c}$, where $E^{-1}U = A$ and $E^{-1}\vec{c} = \vec{b}$. Thus $A\vec{x} = \vec{b}$

**example) (2×2 matrices)**

Let $A = \begin{bmatrix} a & b \\ c & d \end{bmatrix}$ with $ad - bc \neq 0$ and $B = \dfrac{1}{ad - bc}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}$

$$
\begin{aligned}
AB &= \frac{1}{ad - bc}\begin{bmatrix} a & b \\ c & d \end{bmatrix}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix} \\
&= \frac{1}{ad - bc}\begin{bmatrix} ad - bc & 0 \\ 0 & ad - bc \end{bmatrix} \\
&= \begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix} = I
\end{aligned}
$$

and $BA$ → $A$ is invertible and $A^{-1} = B$

→ **Remark)**

- If $ad - bc = 0$, then $A$ is singular (역행렬 X)
- If $ad - bc \neq 0$, then $A$ is invertible (역행렬 O)

**증명)** ($ad - bc = 0$ 일 때)

Case 1 : $a = 0$

since $ad - bc = 0$ and $a = 0$, $b = 0$ $\left(\begin{bmatrix} 0 & 0 \\ c & d \end{bmatrix}\right)$ or $c = 0$ $\left(\begin{bmatrix} 0 & b \\ 0 & d \end{bmatrix}\right)$

- since $\begin{bmatrix} 0 & 0 \\ c & d \end{bmatrix}B = \begin{bmatrix} 0 & 0 \\ * & * \end{bmatrix} \neq I_2$ for any $2 \times 2$ matrix $B$
- since $B\begin{bmatrix} 0 & b \\ 0 & d \end{bmatrix} = \begin{bmatrix} 0 & * \\ 0 & * \end{bmatrix} \neq I_2$ for any $2 \times 2$ matrix $B$
  %% fixed : 원래 B [0 b; 0 a] (c = 0 인 경우의 행렬은 [0 b; 0 d]) %%

0으로 이루어진 행/열 있으면 not invertible → 곱해도 1이 안되기 때문에

Case 2 : $a \neq 0$

$$\begin{bmatrix} a & b \\ c & d \end{bmatrix} \xrightarrow{E_{21}(-\frac{c}{a})} \begin{bmatrix} a & b \\ 0 & \frac{ad - bc}{a} \end{bmatrix} = \begin{bmatrix} a & b \\ 0 & 0 \end{bmatrix} \quad \rightarrow \text{not invertible, is singular}$$

$EA = U$ ($E$ : invertible, $U$ : singular). Thus, $A$ is singular

**Questions)** Let $A$ be a square matrix

1. If $A$ has a zero column, then $A$ must be singular. → T
2. If $A$ has a zero row, then $A$ must be singular. → T

### Special matrices

1. If $A = \begin{bmatrix} B & 0 \\ 0 & C \end{bmatrix}$ (block diagonal), where $B$ and $C$ are invertible, then $A$ is invertible.
2. It is easy to find the inverse of a matrix with only one nonzero entry on each row.

**ex)**

1. $\begin{bmatrix} 2 & 0 & 0 \\ 0 & 1 & 2 \\ 0 & 3 & 5 \end{bmatrix}^{-1} = \begin{bmatrix} \frac{1}{2} & 0 & 0 \\ 0 & -5 & 2 \\ 0 & 3 & -1 \end{bmatrix}$ ← $\begin{bmatrix} 1 & 2 \\ 3 & 5 \end{bmatrix}^{-1} = \dfrac{1}{5 - 6}\begin{bmatrix} 5 & -2 \\ -3 & 1 \end{bmatrix}$
2. $\begin{bmatrix} 0 & 0 & 1 \\ 0 & 2 & 0 \\ 3 & 0 & 0 \end{bmatrix}^{-1} = \begin{bmatrix} 0 & 0 & \frac{1}{3} \\ 0 & \frac{1}{2} & 0 \\ 1 & 0 & 0 \end{bmatrix}$
3. $\begin{bmatrix} 0 & 1 & 0 & 0 \\ 0 & 0 & 0 & 2 \\ 3 & 0 & 0 & 0 \\ 0 & 0 & 4 & 0 \end{bmatrix}^{-1} = \begin{bmatrix} 0 & 0 & \frac{1}{3} & 0 \\ 1 & 0 & 0 & 0 \\ 0 & 0 & 0 & \frac{1}{4} \\ 0 & \frac{1}{2} & 0 & 0 \end{bmatrix}$
   %% fixed : 원래 1 행 2 열 = 1, 2 행 4 열 = 1/2, 3 행 1 열 = 1/3, 4 행 3 열 = 1/4 (곱하면 I 가 되지 않음) %%

### How to find inverse matrices

Let $A$ be a square matrix.

1. In Gaussian elimination, if $EA = U$ has a row of zeros, then $A$ is not invertible. (0인 행이 있으면 singular. $U$ 의 대각에 $u_{11}, \cdots, u_{nn}$ : if we have $n$ pivot)
2. If $EA = I$, then $A$ is invertible and $A^{-1} = E$
   - $E$ : Product of finitely many elementary matrices ⇒ $E$ is invertible
3. To find $A^{-1}$, we use

   $$[A \ \ I] \rightarrow [\underbrace{E_s \cdots E_1}_{E} A \ \ \ E_s \cdots E_1 I] = [\underbrace{I}_{EA} \ \ E_s \cdots E_1]$$

   If we let $E = E_s \cdots E_1$, then $EA = I$ and $A^{-1} = E = E_s \cdots E_1$

   elementary matrix만 사용해서 identity로 만들 수 있다!

### Gauss-Jordan Elimination

$A \rightarrow U \rightarrow I$ : $E_{ij}(a)$, $P_{ij}$, $D_i(a)$ 를 모두 사용해 $I$ 를 만드는 것.

**ex)** Find the inverse of $A = \begin{bmatrix} 2 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 2 \end{bmatrix}$

$$
\begin{aligned}
[A \mid I] &= \left[\begin{array}{ccc|ccc} 2 & -1 & 0 & 1 & 0 & 0 \\ -1 & 2 & -1 & 0 & 1 & 0 \\ 0 & -1 & 2 & 0 & 0 & 1 \end{array}\right]
\xrightarrow{P_{12}} \left[\begin{array}{ccc|ccc} -1 & 2 & -1 & 0 & 1 & 0 \\ 2 & -1 & 0 & 1 & 0 & 0 \\ 0 & -1 & 2 & 0 & 0 & 1 \end{array}\right]
\xrightarrow{E_{21}(2)} \left[\begin{array}{ccc|ccc} -1 & 2 & -1 & 0 & 1 & 0 \\ 0 & 3 & -2 & 1 & 2 & 0 \\ 0 & -1 & 2 & 0 & 0 & 1 \end{array}\right] \\
&\xrightarrow{P_{23}} \left[\begin{array}{ccc|ccc} -1 & 2 & -1 & 0 & 1 & 0 \\ 0 & -1 & 2 & 0 & 0 & 1 \\ 0 & 3 & -2 & 1 & 2 & 0 \end{array}\right]
\xrightarrow{E_{32}(3)} \left[\begin{array}{ccc|ccc} -1 & 2 & -1 & 0 & 1 & 0 \\ 0 & -1 & 2 & 0 & 0 & 1 \\ 0 & 0 & 4 & 1 & 2 & 3 \end{array}\right] \\
&\xrightarrow[E_{13}(\frac{1}{4}), \ E_{12}(2)]{E_{23}(-\frac{1}{2})} \left[\begin{array}{ccc|ccc} -1 & 0 & 0 & -\frac{3}{4} & -\frac{1}{2} & -\frac{1}{4} \\ 0 & -1 & 0 & -\frac{1}{2} & -1 & -\frac{1}{2} \\ 0 & 0 & 4 & 1 & 2 & 3 \end{array}\right]
\xrightarrow[D_3(\frac{1}{4})]{D_1(-1), \ D_2(-1)} \left[\begin{array}{ccc|ccc} 1 & 0 & 0 & \frac{3}{4} & \frac{1}{2} & \frac{1}{4} \\ 0 & 1 & 0 & \frac{1}{2} & 1 & \frac{1}{2} \\ 0 & 0 & 1 & \frac{1}{4} & \frac{1}{2} & \frac{3}{4} \end{array}\right]
\end{aligned}
$$

%% fixed : 원래 연산 이름이 E13(-3/4) · E23(-1/2) (결과 행렬은 E23(-1/2) → E13(1/4) → E12(2) 순서로 나옴) %%
%% fixed : 원래 가운데 행렬 2 행의 첫 오른쪽 성분이 1/2 (D2(-1) 뒤 1/2 이 되려면 -1/2) %%

==$A^{-1} = \dfrac{1}{4}\begin{bmatrix} 3 & 2 & 1 \\ 2 & 4 & 2 \\ 1 & 2 & 3 \end{bmatrix}$==

→ **Remark)**

If a triangular matrix has nonzero diagonal entries, then it is invertible

→ 모든 대각성분이 0 이 아니면 역행렬 존재.
%% fixed : 원래 역함수 존재 %%

$$U = \begin{bmatrix} u_{11} & & * \\ & \ddots & \\ 0 & & u_{nn} \end{bmatrix} \xrightarrow{E_{ij}(a)} \begin{bmatrix} u_{11} & & 0 \\ & \ddots & \\ 0 & & u_{nn} \end{bmatrix} \xrightarrow{D_i(a)} I_n \quad \text{if } u_{11} \cdots u_{nn} \neq 0$$

cf) If a triangular matrix has a zero diagonal entry, then it is singular → 0인 항이 있다면 singular
%% fixed : 원래 a zero diagonal entries %%

→ **Remark)**

Let $A$ be a square matrix. Using the Gauss elimination, we have $EA = U$ ($E$ : product of finitely many elementary matrices, $U$ : upper triangular matrix)

$$A \text{ is invertible} \Leftrightarrow U \text{ is invertible}$$

Moreover, ==$A$ is invertible $\Leftrightarrow$ $A\vec{x} = \vec{0}$ has the trivial solution== (자명한 해)

**증명)**

- ($\Rightarrow$) Let $A\vec{x} = \vec{0}$, then $A^{-1}A\vec{x} = A^{-1}\vec{0}$, then $\vec{x} = \vec{0}$
  %% fixed : 원래 the x = 0 %%
- ($\Leftarrow$) If $A$ is singular, then $U$ is singular and so ==$U$ has the zero row on the last row.== Thus $U\vec{x} = \vec{0}$ has a nontrivial solution, and so does $A\vec{x} = \vec{0}$
  - $q \rightarrow p$ ‖ $\sim p \rightarrow \sim q$

> [!note] Theorem)
> Let $A$ and $B$ be square (정사각) matrices s.t. $AB = I$ ($\rightarrow BA = I$). Then both ==$A$ and $B$ are invertible.==

**증명)** Let $B\vec{x} = \vec{0}$. Then $AB\vec{x} = A\vec{0}$ and so $\vec{x} = \vec{0}$ since $AB = I$.

Since $B\vec{x} = \vec{0}$ has the trivial solution only, $B$ is invertible.

Moreover, $A$ is invertible since $A = B^{-1}$

### Transposes (전치)

> [!note] Def) transpose
> For $A = [a_{ij}]_{m \times n}$, its transpose, $A^T$ is defined by
>
> $$A^T = [a_{ji}]_{n \times m}$$
>
> In special, the transpose of the column vector $\vec{v}$ is the row vector $\vec{v}^T$ (행과 열이 바뀐 행렬)

**ex)**

1. $A = \begin{bmatrix} 1 & 2 \\ 3 & 4 \\ 5 & 6 \end{bmatrix}$, $A^T = \begin{bmatrix} 1 & 3 & 5 \\ 2 & 4 & 6 \end{bmatrix}$
2. $\vec{v} = \begin{bmatrix} 1 \\ 2 \\ 3 \end{bmatrix}$, $\vec{v}^T = \begin{bmatrix} 1 & 2 & 3 \end{bmatrix}$

**ex)**

1. $(P_{ij})^T = P_{ij}$
2. $(D_i(a))^T = D_i(a)$
   %% fixed : 원래 (Di(a)ᵀ) = Di(a) %%
3. $(E_{ij}(a))^T = E_{ji}(a)$
   %% fixed : 원래 번호가 ii) (두 번째 ii)) %%

> [!abstract] Remarks) transposes
> 1. $(A^T)^T = A$
> 2. $(cA)^T = cA^T$
> 3. $(A + B)^T = A^T + B^T$
> 4. $(A\vec{v})^T = (\text{linear combination of columns of } A)^T = (\text{linear combination of rows of } A^T) = \vec{v}^T A^T$
> 5. $(AB)^T = B^T A^T$
> 6. If $A$ is invertible, then so is $A^T$ and $(A^T)^{-1} = (A^{-1})^T$
> 7. If $D$ is a diagonal matrix, then $D^T = D$
> 8. $\vec{v} \cdot \vec{w} = \vec{v}^T \vec{w}$
> 9. $(A\vec{v}) \cdot \vec{w} = \vec{v} \cdot (A^T \vec{w})$ ($A$ : $m \times n$, $\vec{v}$ : $n \times 1$, $\vec{w}$ : $m \times 1$, $A^T$ : $n \times m$)

**증명) v)** ($A$ : $m \times n$, $B$ : $n \times p$)

$$
\begin{aligned}
\text{row } i \text{ of } (AB)^T &= (\text{column } i \text{ of } AB)^T \\
&= (A(\text{column } i \text{ of } B))^T \\
&\overset{\text{iv}}{=} (\text{column } i \text{ of } B)^T A^T \\
&= (\text{row } i \text{ of } B^T) A^T \\
&= \text{row } i \text{ of } B^T A^T
\end{aligned}
$$

%% fixed : 원래 첫 줄이 (AB)ᵀ = (column i of AB)ᵀ (행 i 끼리 비교하는 증명) %%

$= B^T A^T$ ($B^T$ : $p \times n$, $A^T$ : $n \times m$)

**증명) vi)** $A^T(A^{-1})^T \overset{\text{v}}{=} (A^{-1}A)^T = I^T = I$

**증명) viii)** $\vec{v} = (v_1, \cdots, v_n)$, $\vec{w} = (w_1, \cdots, w_n)$, then $\vec{v} \cdot \vec{w} = \sum_{j=1}^{n} v_j w_j$

$$\begin{bmatrix} v_1 & \cdots & v_n \end{bmatrix} \begin{bmatrix} w_1 \\ \vdots \\ w_n \end{bmatrix} = [v_1 w_1 + \cdots + v_n w_n]$$

**증명) ix)**

$$(A\vec{v}) \cdot \vec{w} \overset{\text{viii}}{=} (A\vec{v})^T \vec{w} \overset{\text{iv}}{=} \vec{v}^T A^T \vec{w} = \vec{v}^T (A^T \vec{w}) = \vec{v} \cdot (A^T \vec{w}) \quad \leftarrow \text{associative law}$$

### Symmetric Matrices

> [!note] Def) symmetric
> $A$ (square) is said to be symmetric ==if $A^T = A$, i.e., $a_{ij} = a_{ji}$==

**ex)**

1. $\begin{bmatrix} 1 & 3 \\ 3 & 2 \end{bmatrix}$
2. $\begin{bmatrix} 1 & 4 & 6 \\ 4 & 2 & 5 \\ 6 & 5 & 3 \end{bmatrix}$

For an $n \times n$ symmetric matrix, the freedom of choices for entries, i.e., the number of entries to be chosen independently is

$$\frac{n(n+1)}{2} = n + (n-1) + \cdots + 1$$

**ex)**

1. $P_{ij}$ → symmetric
2. $D_i(a)$ → symmetric
3. $E_{ij}(a)$ → not symmetric

> [!abstract] Remarks) symmetric matrices
> 1. Every symmetric matrix must be ==square==
> 2. If $A$ is symmetric and invertible, then $A^{-1}$ is symmetric.
> 3. $A^T A$ and $AA^T$ are always symmetric even for non-square matrix $A$.
> 4. If $A$ is symmetric, $(A\vec{v}) \cdot \vec{w} = \vec{v} \cdot (A\vec{w})$

**증명)**

② $(A^{-1})^T = (A^T)^{-1} = A^{-1}$ ← $A = A^T$

③ $(A^T A)^T = A^T (A^T)^T = A^T A$, $(AA^T)^T = (A^T)^T A^T = AA^T$

④ $(A\vec{v}) \cdot \vec{w} = \vec{v} \cdot (A^T \vec{w}) = \vec{v} \cdot (A\vec{w})$ ← $A = A^T$

## Permutation Matrices

> [!note] Def) Permutation matrices
> Permutation matrices : if $P$ has the rows of the identity matrix in any order.
>
> → $I$ 안에서 열 순서가 바뀐 것 ($P \supset P_{ij}, I$)

**ex)**

1. $P = \begin{bmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ 1 & 0 & 0 \end{bmatrix} = P_{13}P_{23}$
2. $P^{-1} = \begin{bmatrix} 0 & 0 & 1 \\ 1 & 0 & 0 \\ 0 & 1 & 0 \end{bmatrix} = P^T$

> [!abstract] Remarks) permutation matrices
> 1. \# of permutation matrices of order $n$ ($I_n$) $= n!$ → 나올 수 있는 $P$ 경우의 수
> 2. $(\text{row } i \text{ of } P) \cdot (\text{row } j \text{ of } P) = \begin{cases} 0 & \text{if } i \neq j \\ 1 & \text{if } i = j \end{cases} = \delta_{ij}$ (kronecker delta) cf) $[I]_{ij} = \delta_{ij}$
> 3. $(\text{column } i \text{ of } P) \cdot (\text{column } j \text{ of } P) = \delta_{ij}$
> 4. $P$ is invertible and $P^{-1} = P^T$
> 5. $P_{ij}^{-1} = P_{ij} = P_{ij}^T$

**증명) iv)** $PP^T \overset{\text{ii}}{=} I$ and $P^T P \overset{\text{iii}}{=} I$, $PP^{-1} = PP^T = I$, $P^T = P^{-1}$

**증명) iv)** ($PP^T = I$, $P^T P = I$)

$$
\begin{aligned}
[PP^T]_{ij} &= (\text{row } i \text{ of } P) \cdot (\text{column } j \text{ of } P^T) \\
&= (\text{row } i \text{ of } P) \cdot (\text{row } j \text{ of } P) \\
&= \delta_{ij}
\end{aligned}
$$

$$
\begin{aligned}
[P^T P]_{ij} &= (\text{row } i \text{ of } P^T) \cdot (\text{column } j \text{ of } P) \\
&= (\text{column } i \text{ of } P) \cdot (\text{column } j \text{ of } P) \\
&= \delta_{ij}
\end{aligned}
$$

%% fixed : 원래 '증명) v)' (내용은 iv) 의 PPᵀ = I · PᵀP = I) %%
