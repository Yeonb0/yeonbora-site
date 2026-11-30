---
title: '[선형대수] 일차독립 · 기저 · 차원 · 네 기본 부분 공간'
field: computer
context: course
course: 선형대수학
topic: linear-algebra
series: 선형대수학
step: 6
source: goodnotes
date: 2024-10-14
tags: [linear-algebra]
review: approved
scans:
  - goodnotes/linear-algebra-6-independence-basis/p11.jpg
  - goodnotes/linear-algebra-6-independence-basis/p15.jpg
  - goodnotes/linear-algebra-6-independence-basis/p16.jpg
  - goodnotes/linear-algebra-6-independence-basis/p17.jpg
  - goodnotes/linear-algebra-6-independence-basis/p22.jpg
  - goodnotes/linear-algebra-6-independence-basis/p23.jpg
  - goodnotes/linear-algebra-6-independence-basis/p24.jpg
---

## Linear Independence, Basis and Dimension

> [!note] Def) Linear Independence
> Let $\vec{v}_1, \cdots, \vec{v}_n$ be vectors in a vector space $V$
>
> 1. $\vec{v}_1, \cdots, \vec{v}_n$ are said to be ==linearly independent== if $x_1\vec{v}_1 + \cdots + x_n\vec{v}_n = \vec{0}$ implies $x_1 = \cdots = x_n = 0$ ($p \rightarrow q$)
>    - → pivot column 뽑을 때, 다른 애들로 linear combination 표현 X
>    - 모든 계수가 0 인 거 말고 linear combination = 0 불가
> 2. If $\vec{v}_1, \cdots, \vec{v}_n$ are not linearly independent, then we say that they are ==linearly dependent== ($p \rightarrow \sim q$)
>    - → 적어도 하나의 계수가 0 이 아니어도 0 이 됨.

**ex) in $\mathbb{R}^2$**

1. $\begin{bmatrix} 1 \\ 0 \end{bmatrix}, \begin{bmatrix} 0 \\ 1 \end{bmatrix}$ are linearly independent
2. $\begin{bmatrix} 1 \\ 1 \end{bmatrix}, \begin{bmatrix} 2 \\ 2 \end{bmatrix}$ are linearly dependent

**증명)**

1. Let $x_1\begin{bmatrix} 1 \\ 0 \end{bmatrix} + x_2\begin{bmatrix} 0 \\ 1 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \end{bmatrix}$, i.e., $\begin{bmatrix} x_1 \\ x_2 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \end{bmatrix}$, $x_1 = x_2 = 0$. Thus, $\begin{bmatrix} 1 \\ 0 \end{bmatrix}$ and $\begin{bmatrix} 0 \\ 1 \end{bmatrix}$ are linearly independent
2. Since $-2\begin{bmatrix} 1 \\ 1 \end{bmatrix} + \begin{bmatrix} 2 \\ 2 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \end{bmatrix}$

→ **Remarks)** Let $V$ be a vector space.

1. A vector $\vec{v} \in V$ (one component) is linearly independent ⇔ $\vec{v} \neq \vec{0}$ → if $\vec{v} = \vec{0}$ ⇔ dependent
2. Two vectors $\vec{v}_1, \vec{v}_2 \in V$ are linearly dependent ⇔ a vector is a scalar multiple of the other.
3. If a vector $\vec{v} \in V$ is a linear combination of other vectors $\vec{v}_1, \cdots, \vec{v}_n \in V$, then $\vec{v}, \vec{v}_1, \cdots, \vec{v}_n$ are linearly dependent → $\vec{v} = c_1\vec{v}_1 + c_2\vec{v}_2 + \cdots + c_n\vec{v}_n$
4. If $\vec{v}_1, \cdots, \vec{v}_n \in V$ are linearly dependent, then a vector is a linear combination of the others.
5. Given vectors are linearly independent ⇔ none of the vectors can be represented as a linear combination of the other vectors.
   - 영벡터가 하나라도 있으면 → dependent

### Cauchy - Schwarz inequality

%% fixed : 원래 Schvarz %%

$$|\vec{v} \cdot \vec{w}| = \|\vec{v}\|\|\vec{w}\| \iff \vec{v} = \vec{0} \text{ or } \vec{w} = c\vec{v} \text{ for some } c \in \mathbb{R}$$

%% fixed : 원래 ≤ (부등식 자체는 항상 성립하고, 등호가 성립할 조건이 오른쪽) %%

→ $\vec{v}$ and $\vec{w}$ are linearly dependent

- (⇒) Easy!
- (⇐) ($p \rightarrow (q \lor r)$, 즉 $p \land \sim q \rightarrow r$)
  - Suppose that $\vec{v}$ and $\vec{w}$ are linearly dependent and $\vec{v} \neq \vec{0}$ (Then find $c \in \mathbb{R}$ s.t. $\vec{w} = c\vec{v}$)
  - Then there are scalars $x_1, x_2 \in \mathbb{R}$ with $x_1^2 + x_2^2 \neq 0$ s.t. $x_1\vec{v} + x_2\vec{w} = \vec{0}$
  - Note that $x_2 \neq 0$ ($\because$ if $x_2 = 0$, then $x_1\vec{v} = \vec{0}$ and so $x_1 = 0$ since $\vec{v} \neq \vec{0}$)
    %% fixed : 원래 than %%
  - Thus, $\vec{w} = -\frac{x_1}{x_2}\vec{v}$. So $\vec{w} = c\vec{v}$ for some $c \in \mathbb{R}$

→ **Remarks)** Let $\vec{v}_1, \cdots, \vec{v}_n$ be vectors in $\mathbb{R}^m$ ($A = [\vec{v}_1, \cdots, \vec{v}_n]$, $m \times n$)

1. Let $A$ be the matrix whose columns are $\vec{v}_1, \cdots, \vec{v}_n$. Then, (rank = n)
   $$N(A) = \{\vec{0}\} \iff \vec{v}_1, \cdots, \vec{v}_n \text{ are linearly independent}$$
   - def) $x_1\vec{v}_1 + \cdots + x_n\vec{v}_n = \vec{0} \iff A\vec{x} = \vec{0}$ ($\vec{x} = [x_1, \cdots, x_n]^T$) → $x_1 = \cdots = x_n = 0 \iff \vec{x} = \vec{0}$
   - Recall that $N(A) = \{\vec{0}\}$ ⇔ $A$ has a full column rank ⇔ $r = n$
     %% fixed : 원래 A = n %%
2. If $n > m$, then $\vec{v}_1, \cdots, \vec{v}_n$ must be linearly dependent ⇒ $r < n$ ([wide] 하면 반드시 dependent)
3. The columns of any invertible matrix are linearly independent ⇒ $r = n$
   - \+ row of any invertible matrix are also linearly independent

($m \times n$ 이면 $r \leq m$, $r \leq n$)

→ **How to determine if $n$ vectors in $\mathbb{R}^m$ are linearly independent**

1. Put the vectors in a matrix as columns.
2. Calculate its ranks.
3. If $r = n$, then the vectors are linearly independent; if not, then they are linearly dependent.

**ex) Is $(1, 3, 2), (2, 1, 3), (3, 2, 1)$ linearly independent?**

$$
\begin{bmatrix} 1 & 2 & 3 \\ 3 & 1 & 2 \\ 2 & 3 & 1 \end{bmatrix}
\xrightarrow[E_{31}(-2)]{E_{21}(-3)}
\begin{bmatrix} 1 & 2 & 3 \\ 0 & -5 & -7 \\ 0 & -1 & -5 \end{bmatrix}
\xrightarrow{E_{32}(-\frac{1}{5})}
\begin{bmatrix} 1 & 2 & 3 \\ 0 & -5 & -7 \\ 0 & 0 & \square \end{bmatrix}
$$

%% fixed : 원래 둘째 행렬의 (3, 3) 성분이 -3 (2 - 2·3 = -5) %%

Since it has 3 pivot, they are linearly independent.

**Q) Let ==$\vec{v}_1, \vec{v}_2 \in \mathbb{R}^m$ be linearly independent==. If $\vec{w}_1 = c_1\vec{v}_1$ and $\vec{w}_2 = d_1\vec{v}_1 + d_2\vec{v}_2$, where $c_1, d_1, d_2 \in \mathbb{R}$ and $c_1 d_2 \neq 0$, then are $\vec{w}_1, \vec{w}_2$ linearly independent?**

→ Yes (independent 끼리 상수 곱하고 더해도 여전히 independent)

proof) Let $x_1\vec{w}_1 + x_2\vec{w}_2 = \vec{0}$. Then

$$
\begin{aligned}
x_1(c_1\vec{v}_1) + x_2(d_1\vec{v}_1 + d_2\vec{v}_2) &= \vec{0} \\
\vec{v}_1(x_1 c_1 + x_2 d_1) + x_2 d_2 \vec{v}_2 &= \vec{0}
\end{aligned}
$$

Since, ==$\vec{v}_1$ and $\vec{v}_2$ are linearly independent==, $x_1 c_1 + x_2 d_1 = 0$ and $x_2 d_2 = 0$. Since, $c_1 d_2 \neq 0$, $x_2 = 0$. Therefore, $x_1 c_1 = 0$ and so $x_1 = 0$ since $c_1 \neq 0$. Hence, $\vec{w}_1, \vec{w}_2$ are linearly independent

→ **Remarks)** Let $A$ be an $m \times n$ matrix. Then,

1. The pivot columns of $U$ are linearly independent.
2. The pivot columns of $A$ are linearly independent → $C(A)$
   - → $EA = U$ where $E$ is the product of finitely many elementary matrices. $EA = U \rightarrow A = E^{-1}U$ ($E^{-1}$ : linearly independent)
3. The non - zero rows of $U$ are linearly independent → $C(A^T)$
4. The special solutions to $A\vec{x} = \vec{0}$ are linearly independent

**증명)**

- iv) special solutions 의 f 행 $\begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{bmatrix}$ → linearly independent
  - let $\begin{bmatrix} 1 \\ * \\ 0 \\ * \\ 0 \end{bmatrix}x_1 + \begin{bmatrix} 0 \\ * \\ 1 \\ * \\ 0 \end{bmatrix}x_3 + \begin{bmatrix} 0 \\ * \\ 0 \\ * \\ 1 \end{bmatrix}x_5 = \begin{bmatrix} x_1 \\ * \\ x_3 \\ * \\ x_5 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \\ 0 \\ 0 \\ 0 \end{bmatrix}$, thus $x_1 = x_3 = x_5 = 0$
- $R = \begin{bmatrix} I_r & F \\ 0 & 0 \end{bmatrix}$ ($I_r$ 은 $r \times r$, $F$ 는 $r \times (n - r)$, 아래 $(m - r)$ 행은 0) → linearly independent
- i) $U$ 의 pivot 이 $u_{11}, u_{22}, u_{34}$ ($\neq 0$) 인 경우, pivot column $\vec{v}_1, \vec{v}_2, \vec{v}_4$ → linearly independent
  - pf) let $x_1\vec{v}_1 + x_2\vec{v}_2 + x_4\vec{v}_4 = \vec{0}$. Then $x_4 u_{34} = 0$ and so $x_4 = 0$ since $u_{34} \neq 0$ ⋮ Similarly… Thus $x_1 = x_2 = x_4 = 0$
    %% fixed : 원래 Then x₃v₃ = 0 and so x₁ = 0 since u₁₁ ≠ 0 (아래 행부터 보면 x₄u₃₄ = 0 이 먼저) %%
- iii) non zero rows $\vec{u}_1^T, \vec{u}_2^T, \vec{u}_3^T$ → linearly independent
  - pf) let $x_1\vec{u}_1 + x_2\vec{u}_2 + x_3\vec{u}_3 = \vec{0}$. Then $x_1 u_{11} = 0$ and so $x_1 = 0$ since $u_{11} \neq 0$, $x_2 u_{22} = 0$ and so $x_2 = 0$ since $u_{22} \neq 0$. Similarly $x_3 u_{34} = 0$ and so $x_3 = 0$ since $u_{34} \neq 0$ → Thus $x_1 = x_2 = x_3 = 0$
    %% fixed : 원래 Then x₁u₁₁ and so (= 0 빠짐), x₂u⃗₂ = 0 %%
- ii) $A = E^{-1}U$ ($E^{-1}$ : $m \times m$ invertible matrix, linearly independent) → $A$ 의 열은 $u_{11}\vec{v}_1$, $u_{12}\vec{v}_1 + u_{22}\vec{v}_2$, … 꼴

> [!abstract] $A$ : $m \times n$ matrix with rank $r$
> %% fixed : 원래 rank R %%
>
> | | $\mathbb{R}^n$ (정의역, $\vec{x}$ 가 사는 곳) | $\mathbb{R}^m$ (공역, $\vec{y}$ 가 사는 곳) |
> |---|---|---|
> | 공간 | Row Space of $A$ : $C(A^T) = \{A^T\vec{y} : \vec{y} \in \mathbb{R}^m\}$ | Column Space of $A$ : $C(A) = \{A\vec{x} : \vec{x} \in \mathbb{R}^n\}$ |
> | dim | $\dim C(A^T) = r$ | $\dim C(A) = r$ |
> | basis | {nonzero rows of $U$ (or $R$)} | {pivot columns of $A$} |
> | 공간 | Null space of $A$ : $N(A) = \{\vec{x} \in \mathbb{R}^n : A\vec{x} = \vec{0}\}$ | Left nullspace of $A$ : $N(A^T) = \{\vec{y} \in \mathbb{R}^m : A^T\vec{y} = \vec{0}\}$ |
> | dim | $\dim N(A) = n - r$ | $\dim N(A^T) = m - r$ |
> | basis | {special solutions} | {last $(m - r)$ rows of $E$} ($EA = R$) |
>
> %% fixed : 원래 N(A) = {x ∈ ℝ, …} %%

![네 기본 부분 공간](../../_assets/goodnotes/linear-algebra-6-independence-basis/crops/four-subspaces.jpg)

```viz four-subspaces
caption: 네 기본 부분 공간 (m · n · r 을 바꿔 보기)
```

## Span

> [!note] Def) Span
> Let $V$ be a vector space and $\vec{v}_1, \cdots, \vec{v}_n \in V$. $\vec{v}_1, \cdots, \vec{v}_n$ are said to span $V$ if ==$\text{span}\{\vec{v}_1, \cdots, \vec{v}_n\} = V$== ($\subseteq$ 는 trivial since $V$ is vector space)
>
> that is, for every $\vec{v} \in V$, there exist $c_1, \cdots, c_n \in \mathbb{R}$ such that $\vec{v} = c_1\vec{v}_1 + \cdots + c_n\vec{v}_n$

**ex) in $\mathbb{R}^2$**

1. Do $\begin{bmatrix} 1 \\ 0 \end{bmatrix}, \begin{bmatrix} 0 \\ 1 \end{bmatrix}$ span $\mathbb{R}^2$? Yes. Since for every $\begin{bmatrix} x \\ y \end{bmatrix} \in \mathbb{R}^2$, $\begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} 1 \\ 0 \end{bmatrix}x + \begin{bmatrix} 0 \\ 1 \end{bmatrix}y$
2. Do $\begin{bmatrix} 1 \\ 1 \end{bmatrix}, \begin{bmatrix} 2 \\ 2 \end{bmatrix}$ span $\mathbb{R}^2$? No. Since $\begin{bmatrix} 1 \\ 0 \end{bmatrix} \notin \text{span}\left\{\begin{bmatrix} 1 \\ 1 \end{bmatrix}, \begin{bmatrix} 2 \\ 2 \end{bmatrix}\right\}$ ($\because$ If $\begin{bmatrix} 1 \\ 0 \end{bmatrix} = c_1\begin{bmatrix} 1 \\ 1 \end{bmatrix} + c_2\begin{bmatrix} 2 \\ 2 \end{bmatrix}$ then $c_1 + 2c_2 = 1$ and $c_1 + 2c_2 = 0$ → Thus $1 = 0$)

→ **Remark)** Let $\vec{v}_1, \cdots, \vec{v}_n$ be vectors in $\mathbb{R}^m$ and $A$ the matrix whose columns are $\vec{v}_1, \cdots, \vec{v}_n$.

$$C(A) = \mathbb{R}^m \iff \vec{v}_1, \cdots, \vec{v}_n \text{ span } \mathbb{R}^m \qquad (C(A) = \text{span}\{\vec{v}_1, \cdots, \vec{v}_n\})$$

- Recall that $C(A) = \mathbb{R}^m$ ⇔ $A$ has a full row rank ⇔ rank $A = m$
- Thus, if $n < m$ ($r \leq n < m$), then $\vec{v}_1, \cdots, \vec{v}_n$ cannot span $\mathbb{R}^m$ → 벡터를 부족하게 가져오면 ($r < m$) span 불가
- ==Moreover, the columns of any invertible $n \times n$ matrix span $\mathbb{R}^n$==

**증명)** $C(A) = \mathbb{R}^n$ ($\subseteq$ 는 trivial)

(⊇) let $\vec{b} \in \mathbb{R}^n$ → Then $A(A^{-1}\vec{b}) = (AA^{-1})\vec{b} = I\vec{b} = \vec{b}$. Then $A\square = \vec{b}$ ($\square = A^{-1}\vec{b}$, $A\square \in C(A)$). Thus, $\vec{b} \in C(A)$

## Basis

> [!note] Def) Basis
> Let $V$ be a vector space and $\vec{v}_1, \cdots, \vec{v}_n \in V$. $\vec{v}_1, \cdots, \vec{v}_n$ are said to form a basis for $V$ or $\{\vec{v}_1, \cdots, \vec{v}_n\}$ to be a basis for $V$ if $\vec{v}_1, \cdots, \vec{v}_n$ are ==linearly independent== and ==span== $V$.
>
> Moreover, the dimension of $V$ is $n$

**ex) in $\mathbb{R}^2$**

1. $\left\{\begin{bmatrix} 1 \\ 0 \end{bmatrix}, \begin{bmatrix} 0 \\ 1 \end{bmatrix}\right\}$ → The standard basis for $\mathbb{R}^2$
2. $\left\{\begin{bmatrix} 1 \\ 0 \end{bmatrix}, \begin{bmatrix} 1 \\ 1 \end{bmatrix}\right\}$ → a basis for $\mathbb{R}^2$ (linearly independent & span $\mathbb{R}^2$)

**증명) ii)**

① To show $\begin{bmatrix} 1 \\ 0 \end{bmatrix}, \begin{bmatrix} 1 \\ 1 \end{bmatrix}$ are linearly independent. Let $x_1\begin{bmatrix} 1 \\ 0 \end{bmatrix} + x_2\begin{bmatrix} 1 \\ 1 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \end{bmatrix}$. Then $\begin{bmatrix} x_1 + x_2 \\ x_2 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \end{bmatrix}$ ($x_1 + x_2 = 0$, $x_2 = 0$). Thus $x_1 = x_2 = 0$

② To show $\begin{bmatrix} 1 \\ 0 \end{bmatrix}, \begin{bmatrix} 1 \\ 1 \end{bmatrix}$ span $\mathbb{R}^2$. Since $\begin{bmatrix} 1 \\ 0 \end{bmatrix}, \begin{bmatrix} 1 \\ 1 \end{bmatrix} \in \mathbb{R}^2$ and $\mathbb{R}^2$ is a vector space, $\text{span}\left\{\begin{bmatrix} 1 \\ 0 \end{bmatrix}, \begin{bmatrix} 1 \\ 1 \end{bmatrix}\right\} \subset \mathbb{R}^2$. On the other hand, for any $\begin{bmatrix} x \\ y \end{bmatrix} \in \mathbb{R}^2$,

$$\begin{bmatrix} x \\ y \end{bmatrix} = (x - y)\begin{bmatrix} 1 \\ 0 \end{bmatrix} + y\begin{bmatrix} 1 \\ 1 \end{bmatrix} \in \text{span}\left\{\begin{bmatrix} 1 \\ 0 \end{bmatrix}, \begin{bmatrix} 1 \\ 1 \end{bmatrix}\right\}$$

Thus $\text{span}\left\{\begin{bmatrix} 1 \\ 0 \end{bmatrix}, \begin{bmatrix} 1 \\ 1 \end{bmatrix}\right\} = \mathbb{R}^2$

Therefore, for ① and ②, $\left\{\begin{bmatrix} 1 \\ 0 \end{bmatrix}, \begin{bmatrix} 1 \\ 1 \end{bmatrix}\right\}$ is a basis for $\mathbb{R}^2$ ∎

→ **Remarks)**

1. The columns of ==$I_n$== form the ==standard basis== for $\mathbb{R}^n$.
2. The columns of ==any invertible $n \times n$ matrix== form a ==basis== for $\mathbb{R}^n$. → (basis 는) 유일하지 않다.

→ **Remarks)** Let $A$ be an $m \times n$ matrix with rank $r$.

1. The pivot columns of $A$ form a basis for the column space of $A$ ($\mathbb{R}^m$) → ==$\dim C(A) = r$==
2. The non zero rows of $U$ ($= R$) form a basis for the row space of $U$ and so for the row space of $A$ ($\mathbb{R}^n$) → ==$\dim C(A^T) = r$==
   %% fixed : 원래 i) 옆에 ℝⁿ, ii) 옆에 ℝᵐ (열 공간은 ℝᵐ, 행 공간은 ℝⁿ 에 있음) %%
3. The special solutions to $A\vec{x} = \vec{0}$ form a basis for the nullspace of $A$. → ==$\dim N(A) = n - r$==
4. The last $(m - r)$ rows of $E$ form a basis for the left nullspace of $A$ → ==$\dim N(A^T) = m - r$==
   %% fixed : 원래 Left nullspace of A form a basis for the left nullspace of A %%

→ i) 과 ii) : 사는 곳은 다르지만, dimension 은 같다. ⇒ rank $r$

## Dimension Theorem

> [!abstract] Dimension Theorem
> Let $A$ be an $m \times n$ matrix with rank $r$.
>
> 1. $\dim C(A) = r = \dim C(A^T)$
> 2. $\dim C(A) + \dim N(A) = n$ → 정의역
> 3. $\dim C(A) + \dim N(A^T) = m$ → 공역

→ **Remarks**

1. If $\vec{v}_1, \cdots, \vec{v}_n$ form a basis for $V$, then every $\vec{v} \in V$ can be ==uniquely expressed== as a linear combination of $\vec{v}_1, \cdots, \vec{v}_n$
2. (i 의 역) If every $\vec{v} \in V$ has a unique representation $\vec{v} = c_1\vec{v}_1 + \cdots + c_n\vec{v}_n$ in terms of $\vec{v}_1, \cdots, \vec{v}_n$, then $\vec{v}_1, \cdots, \vec{v}_n$ form a basis for $V$.

**증명) i)** Let $\vec{v} \in V$. Since $\vec{v}_1, \cdots, \vec{v}_n$ span $V$, $\vec{v} = c_1\vec{v}_1 + \cdots + c_n\vec{v}_n$ for some $c_1, \cdots, c_n \in \mathbb{R}$. If $\vec{v} = d_1\vec{v}_1 + \cdots + d_n\vec{v}_n$, Then

$$
\begin{aligned}
c_1\vec{v}_1 + \cdots + c_n\vec{v}_n &= d_1\vec{v}_1 + \cdots + d_n\vec{v}_n \\
(c_1 - d_1)\vec{v}_1 + \cdots + (c_n - d_n)\vec{v}_n &= \vec{0}
\end{aligned}
$$

Since $\vec{v}_1, \cdots, \vec{v}_n$ are linearly independent, $c_1 = d_1$, $c_2 = d_2$, $\cdots$, $c_n = d_n$.

> [!abstract] Theorem
> Let $V$ be a subspace of $\mathbb{R}^p$. If $\vec{v}_1, \cdots, \vec{v}_m$ (m 개) ==span $V$== and $\vec{w}_1, \cdots, \vec{w}_n$ (n 개) in $V$ are ==linearly independent==, then $n \leq m$ (linearly independent 쪽 개수 ≤ span 쪽 개수)
> %% fixed : 원래 v₁, …, v_n (m 개, 증명에서는 v_m) %%
> %% fixed : 원래 span V an (and) %%

**증명)** By way of contradiction, suppose $n > m$. Since $\vec{v}_1, \vec{v}_2, \cdots, \vec{v}_m$ span $V$,

$$[\vec{w}_1 \ \vec{w}_2 \cdots \vec{w}_n] = [\vec{v}_1 \ \vec{v}_2 \cdots \vec{v}_m]\begin{bmatrix} a_{11} & \cdots & a_{1n} \\ \vdots & & \vdots \\ a_{m1} & \cdots & a_{mn} \end{bmatrix}$$

which is denoted by $W = VA$ with matrices. Since $n > m \geq \text{rank } A$, $N(A) \neq \{\vec{0}\}$ and so there exists a nonzero $\vec{x}$ such that $A\vec{x} = \vec{0}$. Thus, $W\vec{x} = VA\vec{x} = V\vec{0} = \vec{0}$ and so $N(W) \neq \{\vec{0}\}$ which means that $\vec{w}_1, \vec{w}_2, \cdots, \vec{w}_n$ are not linearly independent. → Contradiction

> [!abstract] Corollary 1
> All bases for $V$ consist of the ==same number of vectors== and, therefore, the dimension of $V$ is well - defined.

> [!abstract] Corollary 2
> Let $\dim V = n$ and $\vec{v}_1, \cdots, \vec{v}_m \in V$
>
> 1. If ==$m < n$==, then $\vec{v}_1, \cdots, \vec{v}_m$ cannot ==span $V$==.
> 2. If ==$m > n$==, then $\vec{v}_1, \cdots, \vec{v}_m$ cannot be ==linearly independent==.
>    %% fixed : 원래 cannot linearly independent (be 빠짐) %%

> [!abstract] Corollary 3
> If ==$\dim V = n$== and $\vec{v}_1, \cdots, \vec{v}_n \in V$ (→ $n$ 만큼의 vector 가져오기), 다음은 필요 충분 조건
>
> 1. $\vec{v}_1, \cdots, \vec{v}_n$ are linearly independent
> 2. $\vec{v}_1, \cdots, \vec{v}_n$ span $V$
> 3. $\vec{v}_1, \cdots, \vec{v}_n$ form a basis for $V$

> [!abstract] Corollary 4
> Let $V$ and $W$ be subspaces of $\mathbb{R}^p$. If ==$V \subset W$== and ==$\dim V = \dim W$==, then ==$V = W$==
>
> → dimension 이 같은 subspace 는 자기자신 뿐

**증명)** Let $n = \dim V = \dim W$ and $\{\vec{v}_1, \cdots, \vec{v}_n\}$ a basis for $V$. Then, $\vec{v}_1, \cdots, \vec{v}_n \in V \subset W$ are linearly independent. Thus, by Corollary 3, $\{\vec{v}_1, \cdots, \vec{v}_n\}$ is a basis for $W$.

## 2.4 The Four Fundamental Subspaces

> [!note] Def) Left nullspace of A
> Let $A$ be an $m \times n$ matrix. The nullspace of $A^T$ is called the left nullspace of $A$.

$EA = R$ : $R$ 의 아래 $(m - r)$ 행이 0, 그에 해당하는 $E$ 의 last $(m - r)$ rows

![EA = R 과 E 의 last (m - r) rows](../../_assets/goodnotes/linear-algebra-6-independence-basis/crops/ea-r.jpg)

```viz left-nullspace
caption: '[A | I] → [R | E] 와 E 의 last (m - r) rows'
```

**ex) Find a basis of four subspaces**

$$
[A \mid I] = \left[\begin{array}{cccc|ccc} 1 & 2 & 3 & 1 & 1 & 0 & 0 \\ 1 & 1 & 2 & 1 & 0 & 1 & 0 \\ 1 & 2 & 3 & 1 & 0 & 0 & 1 \end{array}\right]
\xrightarrow[E_{31}(-1)]{E_{21}(-1)}
\left[\begin{array}{cccc|ccc} 1 & 2 & 3 & 1 & 1 & 0 & 0 \\ 0 & -1 & -1 & 0 & -1 & 1 & 0 \\ 0 & 0 & 0 & 0 & -1 & 0 & 1 \end{array}\right]
$$

$$
\xrightarrow{E_{12}(2)}
\left[\begin{array}{cccc|ccc} 1 & 0 & 1 & 1 & -1 & 2 & 0 \\ 0 & -1 & -1 & 0 & -1 & 1 & 0 \\ 0 & 0 & 0 & 0 & -1 & 0 & 1 \end{array}\right]
\xrightarrow{D_2(-1)}
\left[\begin{array}{cccc|ccc} 1 & 0 & 1 & 1 & -1 & 2 & 0 \\ 0 & 1 & 1 & 0 & 1 & -1 & 0 \\ 0 & 0 & 0 & 0 & -1 & 0 & 1 \end{array}\right]
\quad (\text{p p f f})
$$

nullspace matrix $\begin{bmatrix} -1 & -1 \\ -1 & 0 \\ 1 & 0 \\ 0 & 1 \end{bmatrix}$

| | $C(A)$ | $C(A^T)$ | $N(A)$ | $N(A^T)$ |
|---|---|---|---|---|
| dim | 2 | 2 | 2 | 1 |
| basis | $\left\{\begin{bmatrix} 1 \\ 1 \\ 1 \end{bmatrix}, \begin{bmatrix} 2 \\ 1 \\ 2 \end{bmatrix}\right\}$ | $\left\{\begin{bmatrix} 1 \\ 0 \\ 1 \\ 1 \end{bmatrix}, \begin{bmatrix} 0 \\ 1 \\ 1 \\ 0 \end{bmatrix}\right\}$ | $\left\{\begin{bmatrix} -1 \\ -1 \\ 1 \\ 0 \end{bmatrix}, \begin{bmatrix} -1 \\ 0 \\ 0 \\ 1 \end{bmatrix}\right\}$ | $\left\{\begin{bmatrix} -1 \\ 0 \\ 1 \end{bmatrix}\right\}$ |
