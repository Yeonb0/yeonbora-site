---
title: '[선형대수] 벡터 공간 · 부분 공간 · 열 공간 · 행 공간'
field: computer
context: course
course: 선형대수학
topic: linear-algebra
series: 선형대수학
step: 4
source: goodnotes
date: 2024-10-10
tags: [linear-algebra]
review: approved
scans:
  - goodnotes/linear-algebra-4-vector-spaces/p02.jpg
  - goodnotes/linear-algebra-4-vector-spaces/p03.jpg
  - goodnotes/linear-algebra-4-vector-spaces/p04.jpg
---

## Vector Spaces and Subspaces

> [!note] Def) Vector Space
> A set $V$ is called vector space over $\mathbb{R}$ if it is ==closed under the addition and (real) scalar multiplication== and satisfies the following :
> %% fixed : 원래 if is closed (it 빠짐) %%
>
> 1. $(\vec{u} + \vec{v}) + \vec{w} = \vec{u} + (\vec{v} + \vec{w})$ for all $\vec{u}, \vec{v}, \vec{w} \in V$
> 2. There exists a zero vector $\vec{0} \in V$ such that $\vec{v} + \vec{0} = \vec{0} + \vec{v} = \vec{v}$ for all $\vec{v} \in V$
> 3. For every $\vec{v} \in V$, there exists $-\vec{v} \in V$ such that $\vec{v} + (-\vec{v}) = -\vec{v} + \vec{v} = \vec{0}$
> 4. $\vec{v} + \vec{w} = \vec{w} + \vec{v}$ for all $\vec{v}, \vec{w} \in V$
> 5. $(cd)\vec{v} = c(d\vec{v})$ for all $c, d \in \mathbb{R}$ and $\vec{v} \in V$
> 6. $1\vec{v} = \vec{v}$ for all $\vec{v} \in V$
> 7. $(c + d)\vec{v} = c\vec{v} + d\vec{v}$ for all $c, d \in \mathbb{R}$ and $\vec{v} \in V$
> 8. $c(\vec{v} + \vec{w}) = c\vec{v} + c\vec{w}$ for all $c \in \mathbb{R}$ and $\vec{v}, \vec{w} \in V$
>
> (닫혀 있다 : $\forall \vec{v}, \vec{w} \in V$, $c_1\vec{v} + c_2\vec{w} \in V$, $c_1, c_2 \in \mathbb{R}$)

**ex) Vector spaces**

1. $\mathbb{R}^n$
2. $M_{m \times n}$ = (collection of all $m \times n$ real matrices)
3. $F$ = (collection of all real - valued functions on the same domain) → $(f + g)(x) = f(x) + g(x)$ / $(cf)(x) = cf(x)$
4. $Z = \{0\}$ → 덧셈에 대한 항등원 (영벡터) 로만 이뤄짐. ==가장 작은 vector space==

==$\varnothing$ is not a vector space==

> [!note] Def) Subspace
> Let $V$ be a vector space over $\mathbb{R}$. A subset $W$ of $V$ is called a subspace of $V$ if $W$ is a ==vector space==, or equivalently,
>
> 1. $W \neq \varnothing$
> 2. $c_1\vec{w}_1 + c_2\vec{w}_2 \in W$ for all $c_1, c_2 \in \mathbb{R}$ and $\vec{w}_1, \vec{w}_2 \in W$ ↔ 덧셈 & 스칼라곱에 대해 닫힘
>
> (vector space check : 조건 8개 대신 이 2개로 하자!)

**ex) Is it subspace of $\mathbb{R}^2$?**

1. $Z_2 = \{(0, 0)\}$ (O) → a subspace of $\mathbb{R}^2$ (영벡터)
2. any line passing through ==the origin== (O) → a subspace of $\mathbb{R}^2$ → 원점 지나지 않으면 subspace X
3. $\mathbb{R}^2$ (O) → a subspace of $\mathbb{R}^2$ (자기자신)
4. $S_1 = \{\vec{v} = (v_1, v_2) : v_1 \geq 0, v_2 \geq 0\}$ (X) → not a subspace of $\mathbb{R}^2$
   - since $(1, 0) \in S_1$, $-1 \in \mathbb{R}$ but $(-1, 0) \notin S_1$ (곱셈에 닫힘 X)
5. $S_2 = \{\vec{v} = (v_1, v_2) : v_1 v_2 \geq 0\}$ (X) → not a subspace of $\mathbb{R}^2$
   - since $(1, 2), (-2, -1) \in S_2$ but $(1, 2) + (-2, -1) = (-1, 1) \notin S_2$ (덧셈에 닫힘 X)

→ **Remark) Subspace**

Every subspace must contain the ==zero vector== (덧셈에 대한 항등원 (ii)) ← 위 ex) ii) 의 "원점 지나지 않으면 subspace X"

## Span

> [!note] Def) Span
> Let $\vec{v}_1, \cdots, \vec{v}_s$ be vectors in a vector space $V$.
>
> $$\text{span}\{\vec{v}_1, \cdots, \vec{v}_s\} := \{c_1\vec{v}_1 + \cdots + c_s\vec{v}_s : c_1, \cdots, c_s \in \mathbb{R}\} \subset V$$
>
> = collection of all linear combinations of $\vec{v}_1, \cdots, \vec{v}_s$ ($\subset V$ 는 trivial!)
>
> 적당히 뽑은 linear combination 의 모음 → span = subspace of $V$

→ **Remark) span**

$\text{span}\{\vec{v}_1, \cdots, \vec{v}_s\}$ is a subspace of $V$.

**증명)** Let $W = \text{span}\{\vec{v}_1, \cdots, \vec{v}_s\}$, then

1. $W \neq \varnothing$ since $\vec{v}_1 \in W$
2. Let $\vec{w}_1, \vec{w}_2 \in W$ and $c_1, c_2 \in \mathbb{R}$. Then $\vec{w}_1 = \alpha_1\vec{v}_1 + \cdots + \alpha_s\vec{v}_s$ and $\vec{w}_2 = \beta_1\vec{v}_1 + \cdots + \beta_s\vec{v}_s$ for $\alpha_1, \cdots, \alpha_s, \beta_1, \cdots, \beta_s \in \mathbb{R}$. Therefore

$$
\begin{aligned}
c_1\vec{w}_1 + c_2\vec{w}_2 &= c_1(\alpha_1\vec{v}_1 + \cdots + \alpha_s\vec{v}_s) + c_2(\beta_1\vec{v}_1 + \cdots + \beta_s\vec{v}_s) \\
&= (c_1\alpha_1 + c_2\beta_1)\vec{v}_1 + \cdots + (c_1\alpha_s + c_2\beta_s)\vec{v}_s \in W && \leftarrow \text{계수} \in \mathbb{R}
\end{aligned}
$$

Thus, $c_1\vec{w}_1 + c_2\vec{w}_2 \in W$. So, $W$ is a subspace of $V$.

## Column Space

> [!note] Def) Column Space
> Let $A$ be a real $m \times n$ matrix. The column space, $C(A)$, of $A$ consists of ==all linear combinations of columns of A==,
>
> $$C(A) = \text{span}\{\vec{v}_1, \cdots, \vec{v}_n\}$$
>
> where $\vec{v}_1, \cdots, \vec{v}_n$ are columns of $A$ ($A = [\vec{v}_1 \cdots \vec{v}_n]$, $\vec{v}_1, \cdots, \vec{v}_n \in \mathbb{R}^m$)

→ **Remarks) Column space**

1. The column space of $A$ is a subspace of $\mathbb{R}^m$
2. $C(A) = \{A\vec{x} : \vec{x} \in \mathbb{R}^n\}$
3. The ==linear system $A\vec{x} = \vec{b}$ is solvable== ($A\vec{x} = \vec{b}$ has a solution) iff $\vec{b} \in C(A)$
   %% fixed : 원래 b ∈ C(A) 의 b 에 벡터 화살표 없음 %%

**증명)**

- ii) $A\vec{x} = \begin{bmatrix} \vec{v}_1 & \cdots & \vec{v}_n \end{bmatrix} \begin{bmatrix} x_1 \\ \vdots \\ x_n \end{bmatrix} = x_1\vec{v}_1 + \cdots + x_n\vec{v}_n \in C(A)$
- iii) $L_A : \mathbb{R}^n \rightarrow \mathbb{R}^m$ defined by $L_A(\vec{x}) = A\vec{x}$ ($\vec{x} \in \mathbb{R}^n$ 를 $A\vec{x} \in \mathbb{R}^m$ 로 보냄)

**ex) Find the column space**

1. $A = \begin{bmatrix} 1 & 0 \\ 0 & 1 \\ 0 & 0 \end{bmatrix}$, $C(A) = \text{span}\left\{\begin{bmatrix} 1 \\ 0 \\ 0 \end{bmatrix}, \begin{bmatrix} 0 \\ 1 \\ 0 \end{bmatrix}\right\} = \left\{c_1\begin{bmatrix} 1 \\ 0 \\ 0 \end{bmatrix} + c_2\begin{bmatrix} 0 \\ 1 \\ 0 \end{bmatrix} : c_1, c_2 \in \mathbb{R}\right\} = \left\{\begin{bmatrix} c_1 \\ c_2 \\ 0 \end{bmatrix} : c_1, c_2 \in \mathbb{R}\right\}$ = ($xy$ - plane), subspace of $\mathbb{R}^3$
2. $I_2 = \begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix}$, $C(A) = \mathbb{R}^2$ (subspace of $\mathbb{R}^2$)
3. $A = \begin{bmatrix} 1 & 3 \\ 2 & 6 \end{bmatrix}$, $C(A) = \text{span}\left\{\begin{bmatrix} 1 \\ 2 \end{bmatrix}\right\}$ → (×3) 곱해서 만들 수 있으면 span 에 넣지 X
4. $A = \begin{bmatrix} 1 & 2 & 3 \\ 0 & 0 & 4 \end{bmatrix}$, $C(A) = \text{span}\left\{\begin{bmatrix} 1 \\ 0 \end{bmatrix}, \begin{bmatrix} 3 \\ 4 \end{bmatrix}\right\} = \mathbb{R}^2$ (둘째 열은 첫째 열 ×2)
5. $A = \begin{bmatrix} 1 & 2 & 3 & 3 \\ 2 & 4 & 6 & 6 \\ 3 & 6 & 8 & 7 \end{bmatrix}$, $C(A) = \text{span}\left\{\begin{bmatrix} 1 \\ 2 \\ 3 \end{bmatrix}, \begin{bmatrix} 3 \\ 6 \\ 8 \end{bmatrix}\right\}$ → 원점 지나는 평면
   - 둘째 열 = 첫째 열 ×2, 넷째 열 = $-3\begin{bmatrix} 1 \\ 2 \\ 3 \end{bmatrix} + 2\begin{bmatrix} 3 \\ 6 \\ 8 \end{bmatrix}$ → span 은 최소의 개수만

## Reduced Row Echelon Form : $R = \text{rref}(A)$

1. From $A$, get $U$ — row echelon form (upper triangle matrix 와 유사)
2. Produce zeros above the pivots by eliminating upward.
3. Produce ones in the pivots by dividing whole row by its pivot → 역행렬 구할 때와 유사

→ **Remarks**

1. If $U$ is a row echelon form of $A$, $C(A) \neq C(U)$ (in general)
   %% fixed : 원래 C(A) ≠ C(U) 만 적혀 있어 항상 다르다는 뜻으로 읽힘 (반례처럼 같지 않을 수 있다는 뜻) %%
2. If $R$ is a reduced row echelon form of $A$, $C(A) \neq C(R)$ (in general)
   %% fixed : 원래 C(A) ≠ C(U) %%

반례) $A = \begin{bmatrix} 1 \\ 2 \end{bmatrix} \xrightarrow{E_{21}(-2)} U = \begin{bmatrix} 1 \\ 0 \end{bmatrix} = R$, $C(A) = \text{span}\left\{\begin{bmatrix} 1 \\ 2 \end{bmatrix}\right\}$, $C(U) = \text{span}\left\{\begin{bmatrix} 1 \\ 0 \end{bmatrix}\right\}$ → $x$ - axis

→ **How to find pivot columns of A**

1. Find ==row echelon form $U$== of $A$ → $U$ 대신 $R$ 사용 可
2. Find ==pivot columns of $U$==. And ==same position of $A$== is pivot column of $A$.
   - → $U$ 에 있는 pivot 위치에서 $A$ 의 column
   - $C(A) = \text{span}\{\text{pivot columns of } A\}$

**ex)**

$$
A = \begin{bmatrix} 1 & 2 & 3 & 3 \\ 2 & 4 & 6 & 6 \\ 3 & 6 & 8 & 7 \end{bmatrix}
\xrightarrow[E_{31}(-3)]{E_{21}(-2)}
\begin{bmatrix} 1 & 2 & 3 & 3 \\ 0 & 0 & 0 & 0 \\ 0 & 0 & -1 & -2 \end{bmatrix}
\xrightarrow{P_{23}}
\begin{bmatrix} 1 & 2 & 3 & 3 \\ 0 & 0 & -1 & -2 \\ 0 & 0 & 0 & 0 \end{bmatrix} = U
$$

pivot 은 1st, 3rd column. Thus, $C(A) = \text{span}\left\{\begin{bmatrix} 1 \\ 2 \\ 3 \end{bmatrix}, \begin{bmatrix} 3 \\ 6 \\ 8 \end{bmatrix}\right\}$ (pivot 개수 = span 구성 column 개수)

## Row Space

> [!note] Def) Row Space : $C(A^T)$
> The row space of an $m \times n$ matrix $A$ is ==the span of the rows of A==, i.e., the set of all linear combinations of the rows of $A$.

→ **Remarks)**

1. The row space of $A$ is a subspace of $\mathbb{R}^n$ and equals the column space of $A^T$.
2. ==row space of $A$ = row space of $U$ = row space $R$== → row space 는 바뀌지 않는다!
   - row space of $A$ = $\text{span}\{\vec{u}_1, \cdots, \vec{u}_m\}$ ($\vec{u}_i$ : $A$ 의 행)
     %% fixed : 원래 u_n (행은 m 개) %%

| | $10 \times 8$ matrix |
|---|---|
| $C(A)$ | a subspace of $\mathbb{R}^{10}$ |
| $C(A^T)$ | a subspace of $\mathbb{R}^8$ |

cf) $C(A) = \{A\vec{x} : \vec{x} \in \mathbb{R}^n\}$, $L_A : \mathbb{R}^n \rightarrow \mathbb{R}^m$, $\vec{x} \mapsto \vec{y} = A\vec{x}$ ⇒ $C(A^T) = \{A^T\vec{y} : \vec{y} \in \mathbb{R}^m\}$

> [!abstract] $m \times n$ matrix $A$
> $L_A : \mathbb{R}^n \rightarrow \mathbb{R}^m$ defined by $L_A(\vec{x}) = A\vec{x}$
>
> linear transformation → $L_A(c_1\vec{x}_1 + c_2\vec{x}_2) = c_1 L_A(\vec{x}_1) + c_2 L_A(\vec{x}_2)$ for all $c_1, c_2 \in \mathbb{R}$ and $\vec{x}_1, \vec{x}_2 \in \mathbb{R}^n$
> %% fixed : 원래 x₁, x₂ ∈ ℝ %%
>
> - $\mathbb{R}^n$ : row space $C(A^T) = \{A^T\vec{y} : \vec{y} \in \mathbb{R}^m\}$ = span{non zero rows of $U$}, null space $N(A) = \{\vec{x} \in \mathbb{R}^n : A\vec{x} = \vec{0}\}$
> - $\mathbb{R}^m$ : column space $C(A) = \{A\vec{x} : \vec{x} \in \mathbb{R}^n\}$ = span{pivot columns of $A$}
> - non zero rows of $U$ 와 pivot columns of $A$ 는 ==갯수가 똑같음!==

![L_A 와 row space · null space · column space](../../_assets/goodnotes/linear-algebra-4-vector-spaces/crops/linear-map.jpg)
