---
title: '[선형대수] Ch.1 ℝⁿ · 내적 · 노름'
field: computer
context: course
course: 선형대수학
source: goodnotes
date: 2024-09-25
tags: [linear-algebra]
draft: true
review: pending
scans:
  - goodnotes/linear-algebra-1/p02.jpg
  - goodnotes/linear-algebra-1/p03.jpg
  - goodnotes/linear-algebra-1/p05.jpg
  - goodnotes/linear-algebra-1/p06.jpg
  - goodnotes/linear-algebra-1/p08.jpg
---

## Chapter 1. Matrices and Gaussian Elimination

### ℝⁿ as a Euclidean Space

| 기호 | 뜻 |
|---|---|
| $\mathbb{R}$ | 실수 전체 (Real Num) |
| $\mathbb{Q}$ | 유리수 |
| $\mathbb{C}$ | 복소수 (Complex Num) |

> [!note] Def) $\mathbb{R}^n$, addition, and scalar multiplication
> For a fixed $n \in \mathbb{N}$, let $\mathbb{R}^n$ be the Cartesian product (데카르트의 곱) of $n$ copies of $\mathbb{R}$ : n개의 component로 이루어진 벡터의 집합
>
> $$\mathbb{R}^n = \mathbb{R} \times \cdots \times \mathbb{R} \ (n\text{-times}) = \{\vec{v} = (v_1, v_2, \cdots, v_n) \ ; \ v_j \in \mathbb{R} \text{ for } j = 1, \cdots, n\}$$
> %% fixed : 원래 v_j for j = 1, …, n (∈ ℝ 이 빠져 있었음) %%

- An element $\vec{v} = (v_1, \cdots, v_n)$ of $\mathbb{R}^n$ : point / vector
  - component : 실수, 스칼라값
  - vector : 화살표 표시, 여러 개의 component로 이루어짐
- $(0, \cdots, 0)$ of $\mathbb{R}^n$ → zero vector, origin

**operation** : If $\vec{v} = (v_1, \cdots, v_n)$, $\vec{w} = (w_1, \cdots, w_n)$ are points in $\mathbb{R}^n$ and $c \in \mathbb{R}$

$$\vec{v} + \vec{w} = (v_1 + w_1, \cdots, v_n + w_n) \quad \rightarrow \text{덧셈}$$

$$c\vec{v} = (cv_1, \cdots, cv_n) \quad \rightarrow \text{스칼라곱}$$

→ $\mathbb{R}^n$ 안에 연산 결과가 닫혀 있음.

> [!abstract] Properties) $\mathbb{R}^n$ as a vector space
> $\mathbb{R}^n$ is closed under the addition and scalar multiplication
>
> 1. $(\vec{u} + \vec{v}) + \vec{w} = \vec{u} + (\vec{v} + \vec{w})$ for all $\vec{u}, \vec{v}, \vec{w} \in \mathbb{R}^n$ ← by associative rule of Real Num. (결합법칙)
> 2. There exist a zero vector $\vec{0}$ (덧셈의 항등원) such that $\vec{v} + \vec{0} = \vec{0} + \vec{v} = \vec{v}$ for all $\vec{v} \in \mathbb{R}^n$
> 3. For every $\vec{v} \in \mathbb{R}^n$, there exists $-\vec{v} \in \mathbb{R}^n$ (덧셈의 역원) such that $\vec{v} + (-\vec{v}) = -\vec{v} + \vec{v} = \vec{0}$
>    %% fixed : 원래 결과가 0 (스칼라) 으로 적혀 있었음 %%
> 4. $\vec{v} + \vec{w} = \vec{w} + \vec{v}$ for all $\vec{v}, \vec{w} \in \mathbb{R}^n$ ← by commutative rule of Real Num. (교환 법칙)
> 5. $(cd)\vec{v} = c(d\vec{v})$ for all $c, d \in \mathbb{R}$ and $\vec{v} \in \mathbb{R}^n$ ← by associative rule of Real Num (결합 법칙)
> 6. $1\vec{v} = \vec{v}$ for all $\vec{v} \in \mathbb{R}^n$ (1 : 곱셈의 항등원)
> 7. $(c + d)\vec{v} = c\vec{v} + d\vec{v}$ for all $c, d \in \mathbb{R}$ and $\vec{v} \in \mathbb{R}^n$
> 8. $c(\vec{v} + \vec{w}) = c\vec{v} + c\vec{w}$ for all $c \in \mathbb{R}$ and $\vec{v}, \vec{w} \in \mathbb{R}^n$
>
> 7 · 8 : by distributive rule of Real Num (분배 법칙)

| 용어 | 뜻 |
|---|---|
| 항등원 | 계산 전후 결과가 같게 하는 것 |
| 역원 | 계산 결과가 항등원이게 하는 것 → 곱셈의 역원은 존재 X (0을 1로 만들 수 없기에) |
| 결합 법칙 | associative rule |
| 교환 법칙 | commutative rule |
| 분배 법칙 | distributive rule |

**증명) v**

Let $\vec{v} = (v_1, \cdots, v_n) \in \mathbb{R}^n$, $c, d \in \mathbb{R}$

$$
\begin{aligned}
\text{Then (LHS)} &= ((cd)v_1, \cdots, (cd)v_n) \\
&= (c(dv_1), \cdots, c(dv_n)) && \leftarrow \text{associative law in } \mathbb{R} \\
&= c(dv_1, \cdots, dv_n) && \leftarrow \text{스칼라 곱} \\
&= \text{(RHS)}
\end{aligned}
$$

%% fixed : 원래 commutative law in ℝ ((cd)v = c(dv) 는 곱셈의 결합 법칙) %%

**증명) vii**

Let $\vec{v} = (v_1, \cdots, v_n) \in \mathbb{R}^n$, $c, d \in \mathbb{R}$

$$
\begin{aligned}
\text{Then (LHS)} &= ((c + d)v_1, \cdots, (c + d)v_n) \\
&= (cv_1 + dv_1, \cdots, cv_n + dv_n) && \leftarrow \text{distributive law in } \mathbb{R} \\
&= c\vec{v} + d\vec{v} = \text{(RHS)}
\end{aligned}
$$
%% fixed : 원래 distribute law %%

### Linear combination

> [!note] Def) linear combination
> For $\vec{v}, \vec{w} \in \mathbb{R}^n$ and $c, d \in \mathbb{R}$ ;
>
> $c\vec{v} + d\vec{w}$ : linear combination of $\vec{v}$ and $\vec{w}$

**Question)** Let $\vec{u}, \vec{v}, \vec{w} \in \mathbb{R}^n$

| 질문 | 답 |
|---|---|
| What is the picture of all linear combinations $c\vec{u}$ ? | point (when $\vec{u} = \vec{0}$) or line (when $\vec{u} \neq \vec{0}$) |
| What is the picture of all linear combinations $c\vec{u} + d\vec{v}$ | point (둘다 0) or line (일치하거나 0) or plane ($\vec{u}, \vec{v}$ 가 한 직선 위에 있지 않음) |
| What is the picture of all linear combinations $c\vec{u} + d\vec{v} + e\vec{w}$ ? | point ($\vec{u}, \vec{v}, \vec{w} = 0$) or line (원점 지나는) or plane (원점 포함하는) or space ($\vec{u}, \vec{v}, \vec{w}$ 가 한 평면 위에 있지 않음) |

%% unclear : line 아래 글씨가 '일치하거나 0' 인지 '일치하나 0' 인지 %%
%% fixed : 원래 plane 조건은 u, v ≠ 0 · u ≠ v, space 조건은 u, v, w ≠ 0 (0 이 아니고 서로 달라도 한 직선 · 한 평면 위면 plane · space 가 되지 않음) %%

### Dot product

> [!note] Def) dot product (inner product) 내적 → 스칼라
> For two vectors $\vec{v} = (v_1, \cdots, v_n)$ and $\vec{w} = (w_1, \cdots, w_n)$ in $\mathbb{R}^n$,
> %% fixed : 원래 in ℝ %%
>
> $$\vec{v} \cdot \vec{w} = \sum_{j=1}^{n} v_j w_j$$
>
> $\vec{v} \cdot \vec{w} = v_1 w_1 + \cdots + v_n w_n$ → scalar 스칼라값

> [!abstract] Properties) Inner product
> 1. $\vec{v} \cdot \vec{w} = \vec{w} \cdot \vec{v}$ for all $\vec{v}, \vec{w} \in \mathbb{R}^n$ → commutative rule
> 2. $\vec{v} \cdot \vec{v} \geq 0$ for all $\vec{v} \in \mathbb{R}^n$ and $\vec{v} \cdot \vec{v} = 0$ iff ($\Leftrightarrow$) $\vec{v} = \vec{0}$
> 3. $(c\vec{u} + d\vec{v}) \cdot \vec{w} = c(\vec{u} \cdot \vec{w}) + d(\vec{v} \cdot \vec{w})$ for all $\vec{u}, \vec{v}, \vec{w} \in \mathbb{R}^n$ and $c, d \in \mathbb{R}$

**증명)**

① Let $\vec{v} = (v_1, \cdots, v_n)$ and $\vec{w} = (w_1, \cdots, w_n)$, $\vec{v}, \vec{w} \in \mathbb{R}^n$

$$
\begin{aligned}
\text{(LHS)} &= v_1 w_1 + \cdots + v_n w_n && \leftarrow \text{내적의 정의} \\
&= w_1 v_1 + \cdots + w_n v_n = \text{(RHS)} && \leftarrow \text{곱셈의 교환법칙}
\end{aligned}
$$

② (a) Let $\vec{v} = (v_1, \cdots, v_n) \in \mathbb{R}^n$

$$\vec{v} \cdot \vec{v} = v_1^2 + v_2^2 + \cdots + v_n^2 \geq 0$$

- ($\Rightarrow$) $\vec{v} \cdot \vec{v} = v_1^2 + \cdots + v_n^2 = 0$ : 제곱의 합이 0이 되기 위해선 0이어야 함.
- ($\Leftarrow$) Let $\vec{v} = (0, \cdots, 0)$, then $\vec{v} \cdot \vec{v} = 0 \times 0 + \cdots + 0 \times 0 = 0$

③ Let $\vec{u}, \vec{v}, \vec{w} \in \mathbb{R}^n$ and $c, d \in \mathbb{R}$

$$
\begin{aligned}
\text{then (LHS)} &= ((cu_1, \cdots, cu_n) + (dv_1, \cdots, dv_n)) \cdot \vec{w} \\
&= (cu_1 + dv_1, \cdots, cu_n + dv_n) \cdot (w_1, \cdots, w_n) && \leftarrow \text{벡터의 합의 정의} \\
&= (cu_1 + dv_1)w_1 + \cdots + (cu_n + dv_n)w_n && \leftarrow \text{내적의 정의} \\
&= (cu_1 w_1 + dv_1 w_1) + \cdots + (cu_n w_n + dv_n w_n) && \leftarrow \text{분배 법칙} \\
&= (c(u_1 w_1) + d(v_1 w_1)) + \cdots + (c(u_n w_n) + d(v_n w_n)) && \leftarrow \text{스칼라곱} \\
&= c(\vec{u} \cdot \vec{w}) + d(\vec{v} \cdot \vec{w})
\end{aligned}
$$

③' $\vec{u} \cdot (c\vec{v} + d\vec{w}) = c(\vec{u} \cdot \vec{v}) + d(\vec{u} \cdot \vec{w})$ for all $c, d \in \mathbb{R}$ and $\vec{u}, \vec{v}, \vec{w} \in \mathbb{R}^n$

$$
\begin{aligned}
\text{(LHS)} &\overset{\text{i}}{=} (c\vec{v} + d\vec{w}) \cdot \vec{u} \\
&\overset{\text{iii}}{=} c(\vec{v} \cdot \vec{u}) + d(\vec{w} \cdot \vec{u}) \\
&\overset{\text{i}}{=} c(\vec{u} \cdot \vec{v}) + d(\vec{u} \cdot \vec{w}) \\
&= \text{(RHS)}
\end{aligned}
$$

> [!note] Def) orthogonal (직교)
> two vectors $\vec{v}, \vec{w} \in \mathbb{R}^n$,
>
> $\vec{v} \cdot \vec{w} = 0$ → orthogonal

### Norm

> [!note] Def) Norm, Length 길이 → 스칼라
> $$\|\vec{v}\| = \sqrt{\vec{v} \cdot \vec{v}}$$

> [!abstract] Properties) Norm
> 1. $\|\vec{v}\| \geq 0$ for all $\vec{v} \in \mathbb{R}^n$ and $\|\vec{v}\| = 0$ iff $\vec{v} = 0$
> 2. $\|c\vec{v}\| = |c|\|\vec{v}\|$ for all $\vec{v} \in \mathbb{R}^n$ and $c \in \mathbb{R}$
> 3. $\|\vec{v} + \vec{w}\| \leq \|\vec{v}\| + \|\vec{w}\|$ for all $\vec{v}, \vec{w} \in \mathbb{R}^n$ → Triangle Inequality

**증명)**

① Let $\vec{v} = (v_1, \cdots, v_n) \in \mathbb{R}^n$

- $\|\vec{v}\| = \sqrt{\vec{v} \cdot \vec{v}} \geq 0$ ← inner product (ii)
- ($\Rightarrow$) $\|\vec{v}\| = \sqrt{\vec{v} \cdot \vec{v}} = 0$, then $\vec{v} = 0$
- ($\Leftarrow$) $\vec{v} = \vec{0}$, $\vec{v} \cdot \vec{v} = 0$, $\sqrt{\vec{v} \cdot \vec{v}} = \|\vec{v}\| = 0$

② 

$$
\begin{aligned}
\text{(LHS)}^2 &= (c\vec{v}) \cdot (c\vec{v}) \\
&= c^2(\vec{v} \cdot \vec{v}) && \leftarrow \text{inner product (iii)} \\
&= c^2\|\vec{v}\|^2 \\
&= \text{(RHS)}^2
\end{aligned}
$$

Thus, $\|c\vec{v}\| = \sqrt{c^2\|\vec{v}\|^2} = |c|\|\vec{v}\|$

> [!note] Def) unit vector
> unit vector : any vector whose norm equals one
> %% fixed : 원래 norms equals %%

→ **Remark**

1. For each $j = 1, \cdots, n$, let $e_j$ be the vector in $\mathbb{R}^n$ whose $j$th coordinate is 1 and the other coordinates are all 0. Then $\vec{e}_j$ is a unit vector.
   - ex) $\vec{e}_1 = (1, 0, \cdots, 0)$, $\vec{e}_2 = (0, 1, 0, \cdots, 0)$, $\cdots$, $\vec{e}_n = (0, 0, \cdots, 1)$ in $\mathbb{R}^n$. there are 'n개의' unit vector.
2. Let $\vec{v} \neq \vec{0}$. Then $\dfrac{\vec{v}}{\|\vec{v}\|}$ is a unit vector in the same direction as $\vec{v}$

   증명) $\left\|\dfrac{\vec{v}}{\|\vec{v}\|}\right\|^2 = \dfrac{\vec{v}}{\|\vec{v}\|} \cdot \dfrac{\vec{v}}{\|\vec{v}\|} = \dfrac{\vec{v} \cdot \vec{v}}{\|\vec{v}\|^2} = \dfrac{\|\vec{v}\|^2}{\|\vec{v}\|^2} = 1$ (norm 정의 → 양변 제곱)
   %% fixed : 원래 v / ||v|| = v / √(v · v) = v² / v² = 1 (벡터를 1 과 같다고 적었고 norm 이 빠져 있었음) %%

### Cauchy-Schwarz Inequality

> [!note] Cauchy-Schwarz Inequality)
> For all $\vec{v}, \vec{w} \in \mathbb{R}^n$, we have
>
> $$|\vec{v} \cdot \vec{w}| \leq \|\vec{v}\|\|\vec{w}\| \quad \Leftrightarrow \quad -\|\vec{v}\|\|\vec{w}\| \leq \vec{v} \cdot \vec{w} \leq \|\vec{v}\|\|\vec{w}\|$$
>
> where the equality holds iff $\vec{v} = \vec{0}$ or $\vec{w} = c\vec{v}$ for some $c \in \mathbb{R}$ (한 직선 위일 때)

**증명 1) 코시 슈바르츠 증명**

- case ① $\vec{v} = \vec{0}$ : (LHS) = 0 = (RHS)
- case ② $\vec{v} \neq \vec{0}$
  %% fixed : 원래 w ≠ 0 (case ① 이 v = 0 이고, t² 의 계수 ||v||² 가 0 이 아니어야 판별식을 쓸 수 있음) %%

For any $t \in \mathbb{R}$

$$
\begin{aligned}
0 \leq \|t\vec{v} - \vec{w}\|^2 &= (t\vec{v} - \vec{w}) \cdot (t\vec{v} - \vec{w}) && \leftarrow \text{norm i} \\
&= t^2(\vec{v} \cdot \vec{v}) - 2t(\vec{v} \cdot \vec{w}) + (\vec{w} \cdot \vec{w})
\end{aligned}
$$

($\vec{v} \cdot \vec{v} = \|\vec{v}\|^2$, $\vec{w} \cdot \vec{w} = \|\vec{w}\|^2$)

![t 에 대한 이차식이 0 이상 : 그래프가 t 축 위](../../_assets/goodnotes/linear-algebra-1/crops/parabola-1.jpg)

Thus, ==$\dfrac{D}{4} = (\vec{v} \cdot \vec{w})^2 - \|\vec{v}\|^2\|\vec{w}\|^2 \leq 0$==

i.e., $\sqrt{(\vec{v} \cdot \vec{w})^2} \leq \sqrt{\|\vec{v}\|^2\|\vec{w}\|^2}$
%% fixed : 원래 왼쪽 근호 안이 (v · w) (제곱이 빠져 있었음) %%

hence, $|\vec{v} \cdot \vec{w}| \leq \|\vec{v}\|\|\vec{w}\|$

**증명 2) 동치 증명**

It remains to show that $|\vec{v} \cdot \vec{w}| = \|\vec{v}\|\|\vec{w}\| \Leftrightarrow \vec{v} = \vec{0}$ or $\vec{w} = c\vec{v}$ for some $c \in \mathbb{R}$

($\Leftarrow$) If $\vec{v} = \vec{0}$, (LHS) = 0 = (RHS)

If $\vec{w} = c\vec{v}$, $|\vec{v} \cdot \vec{w}| = |\vec{v} \cdot c\vec{v}| = |c(\vec{v} \cdot \vec{v})| = |c||\vec{v} \cdot \vec{v}| = |c|\|\vec{v}\|^2$

$\|\vec{v}\|\|\vec{w}\| = \|\vec{v}\|\|c\vec{v}\| = |c|\|\vec{v}\|^2$

Thus, $|\vec{v} \cdot \vec{w}| = \|\vec{v}\|\|\vec{w}\|$

($\Rightarrow$) Suppose $|\vec{v} \cdot \vec{w}| = \|\vec{v}\|\|\vec{w}\|$ and $\vec{v} \neq 0$

Let $f(t) = \|t\vec{v} - \vec{w}\|^2 = \|\vec{v}\|^2 t^2 - 2(\vec{v} \cdot \vec{w})t + \|\vec{w}\|^2$ (이차함수)

Then $\dfrac{D}{4} = (\vec{v} \cdot \vec{w})^2 - \|\vec{v}\|^2\|\vec{w}\|^2 = 0$ ← since $|\vec{v} \cdot \vec{w}| = \|\vec{v}\|\|\vec{w}\|$
%% fixed : 원래 (v · w) (제곱이 빠져 있었음) %%

and so $f(t)$'s vertex (꼭짓점) $\left(\dfrac{\vec{v} \cdot \vec{w}}{\|\vec{v}\|^2}, 0\right)$ : x 좌표가 $c$, $y = 0$

![꼭짓점이 t 축에 닿는 이차함수](../../_assets/goodnotes/linear-algebra-1/crops/parabola-2.jpg)

$f'(t) = 2t\|\vec{v}\|^2 - 2(\vec{v} \cdot \vec{w})$

Then $f(c) = 0$ → $\|c\vec{v} - \vec{w}\|^2 = 0$

Thus $c\vec{v} - \vec{w} = \vec{0}$, i.e., $\vec{w} = c\vec{v}$

### Triangle Inequality

> [!note] Triangle Inequality) 따름정리
> For all $\vec{v}, \vec{w} \in \mathbb{R}^n$,
>
> $$\|\vec{v} + \vec{w}\| \leq \|\vec{v}\| + \|\vec{w}\|$$

**증명)** since $0 \leq$ (LHS) and $0 \leq$ (RHS), it suffices to show that $\|\vec{v} + \vec{w}\|^2 - (\|\vec{v}\| + \|\vec{w}\|)^2 \leq 0$

$$
\begin{aligned}
\|\vec{v} + \vec{w}\|^2 - (\|\vec{v}\| + \|\vec{w}\|)^2 &= (\vec{v} + \vec{w}) \cdot (\vec{v} + \vec{w}) - (\|\vec{v}\|^2 + 2\|\vec{v}\|\|\vec{w}\| + \|\vec{w}\|^2) \\
&= \|\vec{v}\|^2 + 2(\vec{v} \cdot \vec{w}) + \|\vec{w}\|^2 - (\|\vec{v}\|^2 + 2\|\vec{v}\|\|\vec{w}\| + \|\vec{w}\|^2) \\
&= 2((\vec{v} \cdot \vec{w}) - (\|\vec{v}\|\|\vec{w}\|)) \leq 0
\end{aligned}
$$
%% fixed : 원래 '≤ 0' 줄 아래로 '=' 가 이어져 있었음 (보일 식과 계산을 나눔) %%

by Cauchy-Schwarz Inequality ($\vec{v} \cdot \vec{w} \leq \|\vec{v}\|\|\vec{w}\|$)

### The angle between two non-zero vectors

**The angle between two non-zero vectors in $\mathbb{R}^2$)** 두 벡터 사이 끼인각 구하기.

Let $\vec{v} = (v_1, v_2)$ and $\vec{w} = (w_1, w_2)$ be non-zero vectors (영벡터일 시 끼인각 X) in $\mathbb{R}^2$ and $\theta$ ($[0, \pi]$) be the angle between $\vec{v}$ and $\vec{w}$,

$$\vec{v} \cdot \vec{w} = \|\vec{v}\|\|\vec{w}\| \cos\theta \quad \rightarrow \text{내적과 norm 연결}$$

**증명)** $\vec{v} \cdot \vec{w} = v_1 w_1 + v_2 w_2$

![두 벡터와 x 축이 이루는 각 α · β 와 끼인각 θ](../../_assets/goodnotes/linear-algebra-1/crops/angle.jpg)

represent $\vec{v} = (\|\vec{v}\|\cos\alpha, \|\vec{v}\|\sin\alpha) = (v_1, v_2)$, $\vec{w} = (\|\vec{w}\|\cos\beta, \|\vec{w}\|\sin\beta) = (w_1, w_2)$
%% fixed : 원래 w 의 첫 성분이 cos α %%

$\theta = |\alpha - \beta|$

$$
\begin{aligned}
\cos\theta &= \cos(\alpha - \beta) \\
&= \cos\alpha\cos\beta + \sin\alpha\sin\beta \\
&= \frac{v_1}{\|\vec{v}\|}\frac{w_1}{\|\vec{w}\|} + \frac{v_2}{\|\vec{v}\|}\frac{w_2}{\|\vec{w}\|} \\
&= \frac{\vec{v} \cdot \vec{w}}{\|\vec{v}\|\|\vec{w}\|}
\end{aligned}
$$

i.e., $\vec{v} \cdot \vec{w} = \|\vec{v}\|\|\vec{w}\| \cos\theta$

> [!note] Def) angle between two non-zero vectors 두 벡터 사이의 끼인 각
> For two vectors $\vec{v} \neq \vec{0}$ and $\vec{w} \neq \vec{0}$,
> %% fixed : 원래 w = 0 %%
>
> $$\theta = \cos^{-1}\left(\frac{\vec{v} \cdot \vec{w}}{\|\vec{v}\|\|\vec{w}\|}\right) \in [0, \pi] \quad \text{or} \quad \vec{v} \cdot \vec{w} = \|\vec{v}\|\|\vec{w}\| \cos\theta \quad \text{or} \quad \cos\theta = \frac{\vec{v} \cdot \vec{w}}{\|\vec{v}\|\|\vec{w}\|}$$
>
> This number $\theta$ is called the angle between $\vec{v}$ and $\vec{w}$

→ **Remark** : Let $\vec{v} \neq \vec{0}$ and $\vec{w} \neq \vec{0}$

1. The angle is well-defined by the Cauchy-Schwarz inequality.
2. $\theta = \dfrac{\pi}{2}$ iff $\vec{v} \cdot \vec{w} = 0$
3. $\theta = 0$ iff $\vec{w} = c\vec{v}$ for some $c > 0$ … ⓐ, and $\theta = \pi$ iff $\vec{w} = c\vec{v}$ for some $c < 0$ … ⓑ

**증명) ii)** $\theta = \dfrac{\pi}{2}$ iff $\vec{v} \cdot \vec{w} = 0$

- ($\Rightarrow$) $\cos\theta = \cos\dfrac{\pi}{2} = 0$, $\cos\theta = \dfrac{\vec{v} \cdot \vec{w}}{\|\vec{v}\|\|\vec{w}\|} = 0$, so, $\vec{v} \cdot \vec{w} = 0$
- ($\Leftarrow$) If $\vec{v} \cdot \vec{w} = 0$, $\vec{v} \cdot \vec{w} = \cos\theta\|\vec{v}\|\|\vec{w}\|$. Since $\vec{v} \neq 0$ and $\vec{w} \neq 0$, $\cos\theta = 0$. i.e. $\theta = \dfrac{\pi}{2}$ ∎

**증명) iii) ⓐ** $\theta = 0$ iff $\vec{w} = c\vec{v}$ for some $c > 0$

($\Leftarrow$)

$$\cos\theta = \frac{\vec{v} \cdot \vec{w}}{\|\vec{v}\|\|\vec{w}\|} = \frac{\vec{v} \cdot c\vec{v}}{\|\vec{v}\|\|c\vec{v}\|} = \frac{c\|\vec{v}\|^2}{|c|\|\vec{v}\|^2} = 1 \quad (\text{since } c > 0)$$
%% fixed : (since c > 0) 를 더함 (c 가 음수면 -1 이 됨) %%

i.e., $\theta = 0$

($\Rightarrow$) since $\theta = 0$,

$$1 = \cos\theta = \frac{\vec{v} \cdot \vec{w}}{\|\vec{v}\|\|\vec{w}\|} \text{ and so } |\vec{v} \cdot \vec{w}| = \|\vec{v}\|\|\vec{w}\| > 0$$

Thus, by the Cauchy-Schwarz inequality, $\vec{w} = c\vec{v}$ for some $c \in \mathbb{R}$. Plus, since $0 < \vec{v} \cdot \vec{w} = c\|\vec{v}\|^2$, $c > 0$

**증명) iii) ⓑ** $\theta = \pi$ iff $\vec{w} = c\vec{v}$ for some $c < 0$

($\Leftarrow$) Since

$$\cos\theta = \frac{\vec{v} \cdot \vec{w}}{\|\vec{v}\|\|\vec{w}\|} = \frac{\vec{v} \cdot c\vec{v}}{\|\vec{v}\|\|c\vec{v}\|} = \frac{c\|\vec{v}\|^2}{|c|\|\vec{v}\|^2} = \frac{c}{-c} = -1 \quad (\text{since } c < 0)$$

i.e., $\theta = \pi$

($\Rightarrow$) since $\cos\theta = \cos\pi = -1$, $\dfrac{\vec{v} \cdot \vec{w}}{\|\vec{v}\|\|\vec{w}\|} = -1$, i.e., $\vec{v} \cdot \vec{w} = -\|\vec{v}\|\|\vec{w}\|$.

Thus $|\vec{v} \cdot \vec{w}| = \|\vec{v}\|\|\vec{w}\|$ and $\vec{v} \cdot \vec{w} < 0$.

By the equality in Cauchy Schwarz inequality, $\vec{w} = c\vec{v}$ for some $c \in \mathbb{R}$ since $\vec{v} \neq \vec{0}$.

Plus, since $0 > \vec{v} \cdot \vec{w} = \vec{v} \cdot (c\vec{v}) = c\|\vec{v}\|^2$, $c < 0$ ∎
