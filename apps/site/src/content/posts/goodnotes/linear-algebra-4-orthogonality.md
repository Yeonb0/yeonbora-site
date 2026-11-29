---
title: '[선형대수] 직교 부분공간 · 정사영 · 최소제곱'
field: computer
context: course
course: 선형대수학
source: goodnotes
date: 2024-10-20
tags: [linear-algebra]
draft: true
review: pending
scans:
  - goodnotes/linear-algebra-4-orthogonality/p02.jpg
  - goodnotes/linear-algebra-4-orthogonality/p03.jpg
  - goodnotes/linear-algebra-4-orthogonality/p04.jpg
  - goodnotes/linear-algebra-4-orthogonality/p05.jpg
  - goodnotes/linear-algebra-4-orthogonality/p06.jpg
  - goodnotes/linear-algebra-4-orthogonality/p07.jpg
---

## Chapter 3. Orthogonality (직교성)

## Orthogonality of the Four Subspaces and Orthogonal Projection

> [!note] Def) Orthogonal Subspace
> Two subspace $V$ and $W$ of $\mathbb{R}^n$ are said to be ==orthogonal==, denoted by $V \perp W$,
>
> if ==$\vec v \cdot \vec w = 0$== for all $\vec v \in V$ and $\vec w \in W$. → 아무 벡터 골라도 내적 0
> %% unclear : 파란 메모 "아무 벡터 골라도 내적 0" 으로 읽음 %%

→ **Remark)** If $V$ and $W$ are orthogonal subspaces of $\mathbb{R}^n$, then ==$V \cap W = \{\vec 0\}$==

- ($\supset$) vector space 는 반드시 $\vec 0$ 포함 → 자명
- ($\subset$) Let $\vec x \in V \cap W$. Then $\vec x \in V$ and $\vec x \in W$. Since $V$ and $W$ are orthogonal, $\vec x \cdot \vec x = 0$, that is, $\vec x = \vec 0$

→ intersection 이 영벡터 뿐이어야 한다.

**ex)** in $\mathbb{R}^3$

1. $x$-axis & $y$-axis → orthogonal : $(x, 0, 0)$, $(0, y, 0)$
2. $x$-axis & $yz$-plane → orthogonal : $(x, 0, 0)$, $(0, y, z)$
3. $xy$-plane & $yz$-plane → not orthogonal : $(x, y, 0)$, $(0, y, z)$
   - Since $(0, 1, 0)$ on both $xy$ · $yz$-plane but $(0, 1, 0) \cdot (0, 1, 0) = 1 \neq 0$
   - Since their intersection is $y$-axis.

**ex)** in $m \times n$ matrix $A$

1. row space of $A$ & nullspace of $A$ in $\mathbb{R}^n$ → orthogonal. ($\vec x \in N(A) \Leftrightarrow A\vec x = \vec 0$, 교집합은 영벡터)
2. column space of $A$ & left nullspace of $A$ in $\mathbb{R}^m$ ($\vec y \in N(A^T) \Leftrightarrow A^T\vec y = \vec 0$, 교집합은 영벡터)

> [!note] Def) Orthogonal Complement
> Let $V$ be a subspace of $\mathbb{R}^n$. The ==orthogonal complement== of $V$ is defined by
>
> $$V^\perp = \{\vec w \in \mathbb{R}^n : \vec w \cdot \vec v = 0 \text{ for all } \vec v \in V\}$$

**ex)** in $\mathbb{R}^3$

1. $Z \rightarrow Z^\perp = \mathbb{R}^3$
2. ($x$-axis) → ($x$-axis)$^\perp$ = $yz$-plane
3. ($xy$-plane) → ($xy$-plane)$^\perp$ = $z$-axis
4. $\mathbb{R}^3 \rightarrow (\mathbb{R}^3)^\perp = Z$

→ **Remarks)** Let $V$ be a subspace of $\mathbb{R}^n$

1. $V^\perp$ is a subspace of $\mathbb{R}^n$
2. $V$ and $V^\perp$ are orthogonal
3. $V \cap V^\perp = \{\vec 0\}$

**ex)** in $m \times n$ matrix $A$

1. row space $A$ → $(C(A^T))^\perp = N(A)$
2. column space $A$ → $(C(A))^\perp = N(A^T)$
   %% fixed : 원래 N(A^⊥) %%

**증명) i)**

① $V^\perp \neq \varnothing$ since $\vec 0 \in V^\perp$

② Let $\vec u_1, \vec u_2 \in V^\perp$, $c_1, c_2 \in \mathbb{R}$. Let $\vec v \in V$. Then note that $\vec u_1 \cdot \vec v = 0$ and $\vec u_2 \cdot \vec v = 0$. Hence

$$(c_1\vec u_1 + c_2\vec u_2) \cdot \vec v = c_1(\underbrace{\vec u_1 \cdot \vec v}_{0}) + c_2(\underbrace{\vec u_2 \cdot \vec v}_{0}) = 0$$

Thus, $c_1\vec u_1 + c_2\vec u_2 \in V^\perp$

### Theorem 1

> [!abstract] Theorem 1
> Let $V$ be a subspace of $\mathbb{R}^n$. Then ==$V + V^\perp = \mathbb{R}^n$==
>
> ($V + V^\perp = \{\vec v + \vec w : \vec v \in V, \vec w \in V^\perp\}$)

![V 와 V⊥ 가 원점에서 직각으로 만나는 그림](../../_assets/goodnotes/linear-algebra-4-orthogonality/crops/v-vperp.jpg)

> [!note] Def) Orthogonal Projection
> Let $V$ be a subspace of $\mathbb{R}^n$ and $\vec b \in \mathbb{R}^n$.
>
> If ==$\vec p \in V$ and $\vec b - \vec p \in V^\perp$==, then $\vec p$ is called the ==orthogonal projection== of $\vec b$ onto $V$.
>
> → $\vec b = \boxed{\vec p} + \boxed{\vec b - \vec p}$ ($\vec p \in V$, $\vec b - \vec p \in V^\perp$)

![평면 V 위로 b 를 내린 정사영 p 와 b − p](../../_assets/goodnotes/linear-algebra-4-orthogonality/crops/projection.jpg)

Let $V$ be a subspace of $\mathbb{R}^m$ and $\vec b \in \mathbb{R}^m$

1. $\dim V = 0$, i.e., $V = Z = \{\vec 0\}$
   - $\vec b = \boxed{\vec 0} + \boxed{\vec b - \vec 0}$ ($\{\vec 0\} = V$, $V^\perp = \mathbb{R}^m$)
   - $P\vec b = \vec p$ → $P$ is projection matrix → $P = O_{m \times m}$
2. $\dim V = m$, i.e., $V = \mathbb{R}^m$
   - $\vec b = \boxed{\vec b} + \boxed{\vec b - \vec b}$ ($V$, $V^\perp = Z = \{\vec 0\}$)
   - $P\vec b = \vec p$ → $P = I_{m \times m}$

**Q)**

1. Does such a vector $\vec p$ exist? → Theorem 1
2. Is such a vector $\vec p$ unique? → yes

**증명)** Let $\vec p_1, \vec p_2$ be orthogonal projection of $\vec b$ onto $V$.

$$\underbrace{\vec p_1}_{V} + \underbrace{(\vec b - \vec p_1)}_{V^\perp} = \vec b = \underbrace{\vec p_2}_{V} + \underbrace{(\vec b - \vec p_2)}_{V^\perp}$$

$$\underbrace{\vec p_1 - \vec p_2}_{V} = \underbrace{(\vec b - \vec p_2) - (\vec b - \vec p_1)}_{V^\perp} \in V \cap V^\perp = \{\vec 0\}$$

Thus, $\vec p_1 = \vec p_2$

> [!note] Def) Error & Distance
> Let $V$ be a subspace of $\mathbb{R}^n$ and $\vec b \in \mathbb{R}^n$. If $\vec p$ is the orthogonal projection of $\vec b$ onto $V$,
>
> - error : $\vec e = \vec b - \vec p$
> - distance : $\|\vec b - \vec p\|$ (distance between $\vec b$ and $V$) → $\|\vec b - \vec p\| \le \|\vec b - \vec v\|$ for all vector $\vec v \in V$ (거리가 제일 짧은 벡터)

**증명)** by the pythagorean theorem,

$$\vec b - \vec v = \underbrace{(\vec b - \vec p)}_{V^\perp} + \underbrace{(\vec p - \vec v)}_{V}$$

$$\|\vec b - \vec v\|^2 = \|\vec b - \vec p\|^2 + \underbrace{\|\vec p - \vec v\|^2}_{\ge 0} \ge \|\vec b - \vec p\|^2$$

Thus, $\|\vec b - \vec v\| \ge \|\vec b - \vec p\|$

### Theorem 2

> [!abstract] Theorem 2
> Let $V$ be a subspace of $\mathbb{R}^n$. Then ==$\dim V + \dim V^\perp = n$== ($n = \dim \mathbb{R}^n$)

**증명)**

① extreme 한 경우 : If $V = Z$ or $V = \mathbb{R}^n$, then clearly $\dim V + \dim V^\perp = n$

② 일반적 경우 ($V \neq Z$, $V \neq \mathbb{R}^n$)

Let $\{\vec v_1, \cdots, \vec v_r\}$ and $\{\vec u_1, \cdots, \vec u_q\}$ be basis for $V$ and $V^\perp$, and we'll show that $\{\vec v_1, \cdots, \vec v_r, \vec u_1, \cdots, \vec u_q\}$ is a basis for $\mathbb{R}^n$ → $\dim V + \dim V^\perp = r + q = n$

Since $V + V^\perp = \mathbb{R}^n$, $\text{span}\{\vec v_1, \cdots, \vec v_r, \vec u_1, \cdots, \vec u_q\} = \mathbb{R}^n$ ($\subset$ 은 자명)

($\subset$ : span) Let $\vec x \in \mathbb{R}^n$, then there exist $\vec v \in V$ and $\vec u \in V^\perp$, s.t. $\vec x = \vec v + \vec u$ since $V + V^\perp = \mathbb{R}^n$.

Moreover, there are $c_1, \cdots, c_r \in \mathbb{R}$ s.t. $\vec v = c_1\vec v_1 + \cdots + c_r\vec v_r$, since $\text{span}\{\vec v_1, \cdots, \vec v_r\} = V$.
Similarly, $\vec u = d_1\vec u_1 + \cdots + d_q\vec u_q$ for some $d_1, \cdots, d_q \in \mathbb{R}$.

Thus, $\vec x = \vec v + \vec u = c_1\vec v_1 + \cdots + c_r\vec v_r + d_1\vec u_1 + \cdots + d_q\vec u_q \in \text{span}\{\vec v_1, \cdots, \vec v_r, \vec u_1, \cdots, \vec u_q\}$

%% typo? : 이 단락은 ℝⁿ ⊆ span 을 보이는데 (⊂) 로, 아래 일차독립 단락은 (⊃) 로 적혀 있음 %%

($\supset$ : linearly independent) It remains to show that $\vec v_1, \cdots, \vec v_r, \vec u_1, \cdots, \vec u_q$ are linearly independent.

Let $x_1\vec v_1 + \cdots + x_r\vec v_r + y_1\vec u_1 + \cdots + y_q\vec u_q = \vec 0$

$$\underbrace{x_1\vec v_1 + \cdots + x_r\vec v_r}_{\in V} = \underbrace{-(y_1\vec u_1 + \cdots + y_q\vec u_q)}_{\in V^\perp} \in V \cap V^\perp = \{\vec 0\}$$

%% fixed : 원래 −y₁u₁ + ⋯ + y_q u_q (괄호 없음) %%

and so $x_1\vec v_1 + \cdots + x_r\vec v_r = \vec 0$ and $y_1\vec u_1 + \cdots + y_q\vec u_q = \vec 0$

Since $\vec v_1 \sim \vec v_r$ are linearly independent, $x_1 = \cdots = x_r = 0$.
Similarly, since $\vec u_1 \sim \vec u_q$ are linearly independent, $y_1 = \cdots = y_q = 0$.
Thus, $\vec v_1, \cdots, \vec v_r, \vec u_1, \cdots, \vec u_q$ are linearly independent.

### Corollaries

> [!abstract] Corollary 1
> Let $V, W$ be orthogonal subspace of $\mathbb{R}^n$. If ==$\dim V + \dim W = n$==, then ==$W = V^\perp$==.

**증명)** Since $W \subset V^\perp$, $W$ is a subspace of $V^\perp$.

Since $\dim W \underset{\text{hypothesis}}{=} n - \dim V \underset{\text{Theorem 2}}{=} \dim V^\perp$ → $W = V^\perp$

%% fixed : 원래 dim V = n − dim V %%

> [!abstract] Corollary 2
> Let $A$ be an $m \times n$ matrix.
>
> 1. The nullspace of $A$ is the orthogonal complement of the row space of $A$ in $\mathbb{R}^n$ → since $\dim N(A) + \dim C(A^T) = n$
> 2. The leftnullspace of $A$ is the orthogonal complement of the column space of $A$ in $\mathbb{R}^m$ → since $\dim N(A^T) + \dim C(A) = m$

> [!abstract] Corollary 3
> If $V$ is a subspace of $\mathbb{R}^n$, then ==$(V^\perp)^\perp = V$== → replace $V$ and $W$ by $V^\perp$ and $V$, respectively

$A$ : $m \times n$ matrix with rank $r$

![ℝⁿ 의 C(Aᵀ) · N(A) 와 ℝᵐ 의 C(A) · N(Aᵀ), x = x_r + x_n 이 L_A 로 옮겨지는 그림](../../_assets/goodnotes/linear-algebra-4-orthogonality/crops/four-subspaces.jpg)

projection ← $\vec x = \vec x_r + \vec x_n$ → decomposition
%% fixed : 원래 dicomposition %%

```viz four-subspaces
caption: 네 부분공간과 x = x_r + x_n (x 끌기)
```

![b 를 V 위의 p 와 V⊥ 위의 b − p 로 나누는 그림, b = p + (b − p) 는 unique](../../_assets/goodnotes/linear-algebra-4-orthogonality/crops/projection-map.jpg)

$$T : \mathbb{R}^m \rightarrow \mathbb{R}^m, \quad \vec b \mapsto \vec p, \quad T(\vec b) = \vec p$$

($\vec p$ : orthogonal projection of $\vec b$ onto $V$)

→ **Remark)** Let $T : \mathbb{R}^n \rightarrow \mathbb{R}^m$ be a linear transformation, i.e.,

$$T(c_1\vec x_1 + c_2\vec x_2) = c_1T(\vec x_1) + c_2T(\vec x_2)$$

for all $c_1, c_2 \in \mathbb{R}$ and $\vec x_1, \vec x_2 \in \mathbb{R}^n$. Let $\vec y_1 = T(\vec e_1), \cdots, \vec y_n = T(\vec e_n)$, where $\vec e_1, \cdots, \vec e_n$ is the ==standard basis== for $\mathbb{R}^n$ ($\vec e_1 = (1, 0, \cdots, 0)$, $\vec e_2 = (0, 1, 0, \cdots)$, $\vec e_n = (0, 0, \cdots, 1)$).

If $A$ is the matrix whose $j$-th column is $\vec y_j$, $T(\vec x) = A\vec x$ for all $\vec x \in \mathbb{R}^n$

→ $T : \mathbb{R}^n \rightarrow \mathbb{R}^m$ : find a matrix $A_{(m \times n)}$ s.t. $T = L_A$, $T(\vec x) = A\vec x$

$$A = \begin{bmatrix} T(\vec e_1) & \cdots & T(\vec e_n) \end{bmatrix}, \quad T = L_A$$

For any $\vec x = (x_1, \cdots, x_n) \in \mathbb{R}^n$, $\vec x = \vec e_1x_1 + \vec e_2x_2 + \cdots + \vec e_nx_n$ and so

$$T(\vec x) = T(x_1\vec e_1 + \cdots + x_n\vec e_n) = x_1T(\vec e_1) + \cdots + x_nT(\vec e_n) = A\vec x$$

### Projection Matrix

> [!note] Def) Projection Matrix
> Let $V$ be a subspace of $\mathbb{R}^m$. For every $\vec b \in \mathbb{R}^m$, let $\vec p \in V$ be the orthogonal projection of $\vec b$ onto $V$.
>
> Then the $m \times m$ matrix $P$ ($\mathbb{R}^m \rightarrow \mathbb{R}^m$) satisfying
>
> $$P\vec b = \vec p \quad \text{for every } \vec b \in \mathbb{R}^m$$
>
> and $P$ is called the ==projection matrix== onto $V$.

→ $\vec b$ 의 정사영이 $\vec p$ 인지 보이기 ⇒ $\vec p \in V$, $\vec b - \vec p \in V^\perp$ 인 것 보이기
%% unclear : 초록 메모 첫 줄을 "b 의 정사영이 p 인지 보이기" 로 읽음 %%

→ **linear 증명)** Let $V$ be a subspace of $\mathbb{R}^m$. Let $T : \mathbb{R}^m \rightarrow \mathbb{R}^n$ be defined by $T(\vec b) = \vec p$ → the orthogonal projection of $\vec b$ onto $V$
%% typo? : T : ℝᵐ → ℝⁿ (정사영이므로 ℝᵐ → ℝᵐ 가 아닌지) %%

To show : $T$ is a linear transformation,

→ Let $\vec b_1, \vec b_2 \in \mathbb{R}^m$, and $c_1, c_2 \in \mathbb{R}$. Let $\vec p_1 = T(\vec b_1)$, $\vec p_2 = T(\vec b_2)$ ($\Leftrightarrow \vec p_1 \in V$ & $\vec b_1 - \vec p_1 \in V^\perp$)

Then,

1. $c_1T(\vec b_1) + c_2T(\vec b_2) \in V$ since $T(\vec b_1), T(\vec b_2) \in V$ and $V$ is a subspace of $\mathbb{R}^m$
2. $(c_1\vec b_1 + c_2\vec b_2) - (c_1T(\vec b_1) + c_2T(\vec b_2)) \in V^\perp$

$$
\begin{aligned}
(c_1\vec b_1 + c_2\vec b_2) - (c_1\vec p_1 + c_2\vec p_2) &= c_1(\vec b_1 - \vec p_1) + c_2(\vec b_2 - \vec p_2) \in V^\perp
\end{aligned}
$$

since $\vec b_1 - \vec p_1$, $\vec b_2 - \vec p_2 \in V^\perp$ and $V^\perp$ is a subspace of $\mathbb{R}^m$

→ Thus, $T(c_1\vec b_1 + c_2\vec b_2) = c_1T(\vec b_1) + c_2T(\vec b_2)$ ($c_1\vec b_1 + c_2\vec b_2$ 를 $\vec b$, $c_1T(\vec b_1) + c_2T(\vec b_2)$ 를 $\vec p$ 로 보면 $\vec p \in V$, $\vec b - \vec p \in V^\perp$)

→ **Remarks)**

1. $\vec b - \vec p$ is the orthogonal projection of $\vec b$ onto $V^\perp$ since $\vec b - \vec p \in V^\perp$ and $\vec b - (\vec b - \vec p) = \vec p \in V = (V^\perp)^\perp$
   - → $\vec p$ 는 $V$ 로의 orthogonal projection, $\vec b - \vec p$ 는 $V^\perp$ 로의 orthogonal projection
2. $I_m - P$ is the projection matrix onto $V^\perp$
   - 증명) $\vec b \mapsto \vec p = P\vec b$, $\vec b \mapsto \vec b - \vec p = \vec b - P\vec b = I\vec b - P\vec b = (I - P)\vec b$

### Projection onto a Line

> [!note] Def) Orthogonal Projection and Projection Matrix onto a Line (1 & n−1)
> Let $\vec 0 \neq \vec a \in \mathbb{R}^m$ and $l = \text{span}\{\vec a\}$ ($\dim l = 1$, basis $= \{\vec a\}$).
>
> For any $\vec b \in \mathbb{R}^m$, the orthogonal projection $\vec p$ of $\vec b$ and the projection matrix $P$ onto $l$ (or onto $\vec a$) are
>
> $$\vec p = \frac{\vec a \cdot \vec b}{\vec a \cdot \vec a}\vec a = \frac{\vec a^T\vec b}{\vec a^T\vec a}\vec a \qquad P = \frac{\vec a\vec a^T}{\vec a^T\vec a}$$

![직선 l = span{a} 위로 b 를 내린 그림, p 는 a 의 scalar multiple (p = ca), b − p ∈ l⊥](../../_assets/goodnotes/linear-algebra-4-orthogonality/crops/line-projection.jpg)

```viz orthogonal-projection
caption: 직선 l = span{a} 위로의 정사영 (b · v 끌기)
```

1. $\vec p = c\vec a$ (대입)
2. $\vec a \cdot (\vec b - \vec p) = 0$

$$\vec a \cdot (\vec b - c\vec a) = 0 \;\rightarrow\; \vec a \cdot \vec b - c(\underbrace{\vec a \cdot \vec a}_{\neq 0}) = 0 \;\rightarrow\; c = \frac{\vec a \cdot \vec b}{\vec a \cdot \vec a} \quad (\text{since } \vec a \neq \vec 0)$$

$$\vec p = c\vec a = \underbrace{\frac{\vec a \cdot \vec b}{\vec a \cdot \vec a}}_{\text{scalar}}\underbrace{\vec a}_{\text{vector}}$$

→ **Remarks)**

1. If $\vec b$ and $\vec a$ are orthogonal, then $\vec p = \vec 0$.
2. If $\vec b \in l$, then $\vec p = \vec b$
3. ==$P$ is symmetric== and ==$P^2 = P$==
4. $I_m - P$ is symmetric and $(I_m - P)^2 = I_m - P$ → $n-1$ 에 대해서도 적용

**증명)**

1. $\vec a \cdot \vec b = 0$, $\vec p = \dfrac{\vec a \cdot \vec b}{\vec a \cdot \vec a}\vec a = 0 \cdot \vec a = \vec 0$
2. if $\vec b = c\vec a$ for some $c \in \mathbb{R}$ → $\vec p = \dfrac{\vec a \cdot c\vec a}{\vec a \cdot \vec a}\vec a = \dfrac{c(\vec a \cdot \vec a)}{(\vec a \cdot \vec a)}\vec a = c\vec a = \vec b$
3. ① ($(cA)^T = cA^T$, $(AB)^T = B^TA^T$, $\vec a^T\vec a$ 는 scalar)

$$P^T = \left(\frac{\vec a\vec a^T}{\vec a^T\vec a}\right)^T = \frac{1}{\vec a^T\vec a}(\vec a\vec a^T)^T = \frac{1}{\vec a^T\vec a}(\vec a^T)^T\vec a^T = \frac{\vec a\vec a^T}{\vec a^T\vec a} = P$$

② (결합 법칙)

$$P^2 = \frac{\vec a\vec a^T}{\vec a^T\vec a}\frac{\vec a\vec a^T}{\vec a^T\vec a} = \frac{1}{(\vec a^T\vec a)^2}(\vec a\vec a^T)(\vec a\vec a^T) = \frac{1}{(\vec a^T\vec a)^2}\vec a(\vec a^T\vec a)\vec a^T = \frac{\vec a\vec a^T}{\vec a^T\vec a} = P$$

4. ($I^T = I$, $P^T = P$ 와 $P^2 = P$ 는 iii)

$$
\begin{aligned}
(I_m - P)^T &= I_m^T - P^T = I_m - P \\
(I_m - P)^2 &= (I_m - P)(I_m - P) \\
&= I_m - 2P + P^2 \\
&= I_m - P
\end{aligned}
$$

**ex)** Let $\vec a = (1, 2, 3)$ and $\vec b = (1, 2, 2)$. find $\vec p$ and $P$

$$\vec p = \frac{\vec a \cdot \vec b}{\vec a \cdot \vec a}\vec a = \frac{1 + 4 + 6}{1 + 4 + 9}\vec a = \frac{11}{14}\begin{bmatrix} 1 \\ 2 \\ 3 \end{bmatrix} \qquad P = \frac{\vec a\vec a^T}{\vec a \cdot \vec a} = \frac{1}{14}\begin{bmatrix} 1 & 2 & 3 \\ 2 & 4 & 6 \\ 3 & 6 & 9 \end{bmatrix}$$

### Projection onto a Subspace

> [!note] Def) Orthogonal Projection and Projection Matrix onto a subspace of ℝᵐ (dim 2 ~ n−2)
> Let $V = \text{span}\{\vec a_1, \cdots, \vec a_n\} \subset \mathbb{R}^m$ and let $A$ be the matrix whose columns are $\vec a_1, \cdots, \vec a_n$.
> Then the projection matrix $P$ onto $V$ is
>
> $$P = A(A^TA)^{-1}A^T \;\neq\; AA^{-1}(A^T)^{-1}A^T$$
>
> provided ==$A^TA$ is invertible== ($A^T$, $A$ 가 invertible 한지 모름. 애초에 square?)
>
> ($A = [\vec a_1 \cdots \vec a_n]$ : $m \times n$ matrix, $A^TA$ : $n \times n$ matrix)

**증명)** To show : $P = A(A^TA)^{-1}A^T$ provided $A^TA$ is invertible.

$A = [\vec a_1 \cdots \vec a_n]$. Note that $V = C(A)$ (column space)

![평면 V = C(A) 위의 p 와 b − p ∈ V⊥ 그림](../../_assets/goodnotes/linear-algebra-4-orthogonality/crops/projection-ca.jpg)

- $\vec b - \vec p \in V^\perp = (C(A))^\perp = N(A^T)$ ⇒ ==$A^T(\vec b - \vec p) = \vec 0$==
- $\vec p \in V = C(A)$ ⇒ ==$\vec p = A\vec x$== for some $\vec x$ (대입), $\vec p = P\vec b$

$$
\begin{aligned}
A^T(\vec b - A\vec x) &= 0 \\
A^T\vec b - A^TA\vec x &= 0 \\
A^TA\vec x &= A^T\vec b \\
\vec x &= (A^TA)^{-1}A^T\vec b \\
P\vec b = \vec p = A\vec x &= \underbrace{A(A^TA)^{-1}A^T}_{= P}\vec b
\end{aligned}
$$

$\therefore P = A(A^TA)^{-1}A^T$

→ **Remarks)**

1. $A^TA$ is invertible iff $\vec a_1, \cdots, \vec a_n$ are linearly independent.
   - i) $\Leftrightarrow N(A^TA) = Z$ $\Leftrightarrow N(A) = Z$
2. $P$ is symmetric and $P^2 = P$
3. $I_m - P$ is symmetric and $(I_m - P)^2 = I_m - P$ ($I_m - P$ : $V^\perp$ 위의 projection matrix)

**증명)**

i) It suffices to show that $N(A^TA) = N(A)$

- ($\supset$, easy) Let $\vec x \in N(A)$. Then $A\vec x = \vec 0$ and so $A^TA\vec x = A^T\vec 0 = \vec 0$. Thus, $\vec x \in N(A^TA)$
- ($\subset$) Let $\vec x \in N(A^TA)$. Then $A^TA\vec x = \vec 0$. Thus, $(A^TA\vec x) \cdot \vec x = \vec 0 \cdot \vec x = 0$
  - $= (A\vec x) \cdot (A\vec x) = 0$
  - %% fixed : 원래 0⃗ · x = 0⃗ (내적은 스칼라 0) %%
  - Hence, $A\vec x = \vec 0$, i.e. $\vec x \in N(A)$

ii) $P = A(A^TA)^{-1}A^T$

$$P^T = \left(A(A^TA)^{-1}A^T\right)^T = A((A^TA)^{-1})^TA^T = A(A^TA)^{-1}A^T = P$$

($((A^TA)^{-1})^T = ((A^TA)^T)^{-1} = (A^TA)^{-1}$)

%% typo? : 셋째 식이 A(AᵀA⁻¹)ᵀ 처럼 적혀 있음 %%

$$
\begin{aligned}
P^2 &= (A(A^TA)^{-1}A^T)(A(A^TA)^{-1}A^T) \\
&= A\underbrace{(A^TA)^{-1}A^TA}_{I}(A^TA)^{-1}A^T \\
&= A(A^TA)^{-1}A^T = P
\end{aligned}
$$

iii)

$$
\begin{aligned}
(I_m - P)^T &= I_m^T - P^T = I_m - P \\
(I_m - P)^2 &= (I_m - P)(I_m - P) \\
&= I_m^2 - I_mP - I_mP + P^2 \\
&= I_m - 2P + P = I_m - P
\end{aligned}
$$

**ex)** Let $V = \text{span}\{(1, 1, 0), (1, 1, 1)\}$ and $\vec b = (1, 2, 3)$. Find the projection matrix $P$ onto $V$ and the orthogonal projection of $\vec b$

① $C(A^T)$ (row space), $N(A)$ (nullspace) orthogonal 이용

$$\begin{bmatrix} 1 & 1 & 0 \\ 1 & 1 & 1 \end{bmatrix} \xrightarrow{E_{21}(-1)} \begin{bmatrix} 1 & 1 & 0 \\ 0 & 0 & 1 \end{bmatrix} \qquad \begin{bmatrix} -1 \\ 1 \\ 0 \end{bmatrix}$$

→ $V^\perp = \text{span}\{(-1, 1, 0)\}$ ($= \vec a$), $\dim 1$

$$\hat{\vec p} = \frac{\vec a \cdot \vec b}{\vec a \cdot \vec a}\vec a = \frac{1}{2}\begin{bmatrix} -1 \\ 1 \\ 0 \end{bmatrix} \qquad \vec p = \vec b - \hat{\vec p} = \begin{bmatrix} 1 \\ 2 \\ 3 \end{bmatrix} - \begin{bmatrix} -\frac{1}{2} \\ \frac{1}{2} \\ 0 \end{bmatrix} = \begin{bmatrix} \frac{3}{2} \\ \frac{3}{2} \\ 3 \end{bmatrix}$$

$$P = I - \frac{\vec a\vec a^T}{\vec a^T\vec a} = I - \frac{1}{2}\begin{bmatrix} -1 \\ 1 \\ 0 \end{bmatrix}\begin{bmatrix} -1 & 1 & 0 \end{bmatrix} = \frac{1}{2}\begin{bmatrix} 1 & 1 & 0 \\ 1 & 1 & 0 \\ 0 & 0 & 2 \end{bmatrix}$$

%% fixed : 원래 P = aaᵀ / aᵀa (이것은 V⊥ 위로의 projection matrix 이고, V 위로는 I − aaᵀ / aᵀa) %%

② Let $A = \begin{bmatrix} 1 & 1 \\ 1 & 1 \\ 0 & 1 \end{bmatrix}$ then

$$A^TA = \begin{bmatrix} 1 & 1 & 0 \\ 1 & 1 & 1 \end{bmatrix}\begin{bmatrix} 1 & 1 \\ 1 & 1 \\ 0 & 1 \end{bmatrix} = \begin{bmatrix} 2 & 2 \\ 2 & 3 \end{bmatrix} \qquad (A^TA)^{-1} = \frac{1}{2}\begin{bmatrix} 3 & -2 \\ -2 & 2 \end{bmatrix}$$

Thus,

$$P = A(A^TA)^{-1}A^T = \frac{1}{2}\begin{bmatrix} 1 & 1 \\ 1 & 1 \\ 0 & 1 \end{bmatrix}\begin{bmatrix} 3 & -2 \\ -2 & 2 \end{bmatrix}\begin{bmatrix} 1 & 1 & 0 \\ 1 & 1 & 1 \end{bmatrix} = \frac{1}{2}\underbrace{\begin{bmatrix} 1 & 0 \\ 1 & 0 \\ -2 & 2 \end{bmatrix}}_{3 \times 2}\underbrace{\begin{bmatrix} 1 & 1 & 0 \\ 1 & 1 & 1 \end{bmatrix}}_{2 \times 3} = \frac{1}{2}\begin{bmatrix} 1 & 1 & 0 \\ 1 & 1 & 0 \\ 0 & 0 & 2 \end{bmatrix}$$

$$\vec p = P\vec b = \frac{1}{2}\begin{bmatrix} 1 & 1 & 0 \\ 1 & 1 & 0 \\ 0 & 0 & 2 \end{bmatrix}\begin{bmatrix} 1 \\ 2 \\ 3 \end{bmatrix} = \frac{1}{2}\begin{bmatrix} 3 \\ 3 \\ 6 \end{bmatrix} = \begin{bmatrix} \frac{3}{2} \\ \frac{3}{2} \\ 3 \end{bmatrix}$$

**ex)** If an $m \times m$ matrix $A$ satisfies $A^T = A$ and $A^2 = A$, then is $A$ a projection matrix?

**증명)** We show that $A$ is the projection matrix onto $C(A)$.

For any $\vec b \in \mathbb{R}^m$, let $\vec p = A\vec b$ then $\vec p \in C(A)$.

It remains to show that $\underbrace{\vec b - \vec p}_{\in (C(A))^\perp} \in \underbrace{N(A)}_{(C(A))^\perp}$ since $C(A)^\perp = C(A^T)^\perp = N(A)$. Indeed, ($N(A)$ 의 정의 $\{\vec x \mid A\vec x = \vec 0\}$)

$$A(\vec b - \vec p) = A\vec b - A\vec p = \vec 0$$

Since $A\vec p = A(A\vec b) = A^2\vec b = A\vec b$

## Least Squares Approximations

> [!note] Def) Least Squares Solution
> Let $A$ be an $m \times n$ matrix and $\vec b \in \mathbb{R}^m$.
>
> $\hat{\vec x} \in \mathbb{R}^n$ is called a ==least squares solution== of $A\vec x = \vec b$ if
>
> $$\|\vec b - A\hat{\vec x}\| \le \|\vec b - A\vec x\|$$
>
> for all $\vec x \in \mathbb{R}^n$ (해는 아니지만, error (distance) 가 가장 적은)

**증명)** We need to minimize $\|\vec b - A\vec x\|$ for all $\vec x \in \mathbb{R}^n$, i.e., minimize the distance between $\vec b$ and all vectors in $C(A)$.

Thus, it is minimized when $A\hat{\vec x}$ is the projection $\vec p$ of $\vec b$ onto $C(A)$.

$$\vec b - A\hat{\vec x} = \vec b - \vec p$$

and so

$$A^T(\vec b - A\hat{\vec x}) = A^T(\vec b - \vec p) = \vec 0$$

since $\vec b - \vec p \in C(A)^\perp = N(A^T)$. Thus, we need to solve ($A\vec x = \vec b$ → $A^TA\vec x = A^T\vec b$)

$$\boxed{A^TA\hat{\vec x} = A^T\vec b} \quad (\text{해결법})$$

→ **Remark)** If we let $\vec b - A\hat{\vec x} = (e_1, \cdots, e_m)$, then a least squares solution minimizes

$$\|\vec b - A\hat{\vec x}\| = (e_1^2 + \cdots + e_m^2)^{\frac{1}{2}}$$

and also $e_1^2 + \cdots + e_m^2$ (최소), which is the sum of the squares of the errors in the components.

**ex)** Find the least squares solution of the linear system
%% fixed : 원래 least solution %%

$$x + y = 1, \quad x - y = 2, \quad 2x + 2y = 3$$

$$\begin{bmatrix} 1 & 1 & 2 \\ 1 & -1 & 2 \end{bmatrix}\begin{bmatrix} 1 & 1 \\ 1 & -1 \\ 2 & 2 \end{bmatrix}\begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} 1 & 1 & 2 \\ 1 & -1 & 2 \end{bmatrix}\begin{bmatrix} 1 \\ 2 \\ 3 \end{bmatrix}$$

$$\begin{bmatrix} 6 & 4 \\ 4 & 6 \end{bmatrix}\begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} 9 \\ 5 \end{bmatrix} \qquad \begin{bmatrix} x \\ y \end{bmatrix} = \frac{1}{20}\begin{bmatrix} 6 & -4 \\ -4 & 6 \end{bmatrix}\begin{bmatrix} 9 \\ 5 \end{bmatrix} = \frac{1}{10}\begin{bmatrix} 17 \\ -3 \end{bmatrix}$$

### Fitting a Straight Line

> [!note] Fitting a straight line)
> Given $m > 2$ points, $(t_1, b_1), \cdots, (t_m, b_m)$, the line $b = C + Dt$ that minimizes
>
> ==$E = e_1^2 + \cdots + e_m^2$== is called the ==least squares line of best fit== or the ==best line== to the given points, where $e_i = b_i - (C + Dt_i)$ for $i = 1, \cdots, m$

→ We need to find a least squares solution $(C, D)$ to

$$b_1 = C + Dt_1, \;\cdots,\; b_m = C + Dt_m$$

that is, ($A\vec x = \vec b$ 꼴)

$$\begin{bmatrix} 1 & \cdots & 1 \\ t_1 & \cdots & t_m \end{bmatrix}\begin{bmatrix} 1 & t_1 \\ \vdots & \vdots \\ 1 & t_m \end{bmatrix}\begin{bmatrix} C \\ D \end{bmatrix} = \begin{bmatrix} 1 & \cdots & 1 \\ t_1 & \cdots & t_m \end{bmatrix}\begin{bmatrix} b_1 \\ \vdots \\ b_m \end{bmatrix}$$

![점들과 직선 b = C + Dt, 세로 오차 |b₁ − (C + Dt₁)| 의 길이 제곱의 합](../../_assets/goodnotes/linear-algebra-4-orthogonality/crops/line-fit.jpg)

```viz least-squares-line
caption: 최소제곱 직선 b = C + Dt (점 끌기)
```

Thus, we need to solve

$$A^TA\begin{bmatrix} C \\ D \end{bmatrix} = A^T\vec b, \quad \text{where } A = \begin{bmatrix} 1 & t_1 \\ \vdots & \vdots \\ 1 & t_m \end{bmatrix} \text{ and } \vec b = \begin{bmatrix} b_1 \\ \vdots \\ b_m \end{bmatrix}$$

i.e., ($m$ : 총 point 수, $C, D$ : 알고 싶은 값)

$$\boxed{\begin{bmatrix} m & \Sigma t_i \\ \Sigma t_i & \Sigma t_i^2 \end{bmatrix}\begin{bmatrix} C \\ D \end{bmatrix} = \begin{bmatrix} \Sigma b_i \\ \Sigma t_ib_i \end{bmatrix}}$$

$$\left\|\vec b - A\begin{bmatrix} C \\ D \end{bmatrix}\right\|^2 = \left\|\begin{bmatrix} b_1 - (C + Dt_1) \\ \vdots \\ b_m - (C + Dt_m) \end{bmatrix}\right\|^2$$

%% fixed : 원래 왼쪽에 제곱이 없었음 (‖b − Ax‖ = ‖…‖²) %%

**ex)** Find the best line the three points $(-2, 1)$, $(0, 2)$, $(2, 4)$ ($b = C + Dt$ : $1 = C - 2D$, $2 = C$, $4 = C + 2D$)

→ We need to solve

$$\begin{bmatrix} m & \Sigma t_i \\ \Sigma t_i & \Sigma t_i^2 \end{bmatrix}\begin{bmatrix} C \\ D \end{bmatrix} = \begin{bmatrix} \Sigma b_i \\ \Sigma t_ib_i \end{bmatrix} \qquad \begin{bmatrix} 3 & 0 \\ 0 & 8 \end{bmatrix}\begin{bmatrix} C \\ D \end{bmatrix} = \begin{bmatrix} 7 \\ 6 \end{bmatrix}$$

$C = \frac{7}{3}$, $D = \frac{3}{4}$, $b = \frac{7}{3} + \frac{3}{4}t$

**ex)** Find the best line to four points $(0, 0)$, $(1, 8)$, $(3, 8)$, $(4, 20)$

※ If $\Sigma t_i \neq 0$, shift $t_i$ by their average. → 평균 만큼 옮겨서 찾기! ($\begin{bmatrix} \ & 0 \\ 0 & \ \end{bmatrix}$ 을 만들기 위해)

$T_i = t_i - \bar t$ (average of $t$), $\bar t = \frac{0 + 1 + 3 + 4}{4} = 2$, $b = C + DT$ ($T = t - 2$)

$(t, b) \rightarrow (T, b)$ : $(-2, 0)$, $(-1, 8)$, $(1, 8)$, $(2, 20)$

$$\begin{bmatrix} 4 & 0 \\ 0 & 10 \end{bmatrix}\begin{bmatrix} C \\ D \end{bmatrix} = \begin{bmatrix} 36 \\ 40 \end{bmatrix} \qquad C = 9, \; D = 4$$

$$b = 9 + 4T = 9 + 4(t - 2) = 1 + 4t$$
