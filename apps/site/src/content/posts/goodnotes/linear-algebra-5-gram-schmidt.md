---
title: '[선형대수] 정규직교 기저 · 그람 - 슈미트 · QR 분해'
field: computer
context: course
course: 선형대수학
source: goodnotes
date: 2024-10-22
tags: [linear-algebra]
draft: true
review: pending
scans:
  - goodnotes/linear-algebra-5-gram-schmidt/p08.jpg
  - goodnotes/linear-algebra-5-gram-schmidt/p09.jpg
  - goodnotes/linear-algebra-5-gram-schmidt/p10.jpg
  - goodnotes/linear-algebra-5-gram-schmidt/p11.jpg
---

## Orthogonal Bases and Gram-Schmidt

> [!note] Def) Orthonormal Vectors
> $\vec q_1, \cdots, \vec q_n$ in $\mathbb{R}^m$ are said to be ==orthonormal== if $\vec q_i \cdot \vec q_j = \delta_{ij}$
>
> $$\delta_{ij} = \begin{cases} 0 & i \neq j \;\; (\text{orthogonal}) \\ 1 & i = j \;\; (\text{normal } 1) \end{cases}$$

→ **Remarks)** Let $Q$ be the matrix whose columns are $\vec q_1, \cdots, \vec q_n$ ($Q = [\vec q_1 \cdots \vec q_n]$, $Q^T = \begin{bmatrix} \vec q_1^T \\ \vdots \\ \vec q_n^T \end{bmatrix}$)

1. $Q^TQ = I_n \Leftrightarrow \vec q_1, \cdots, \vec q_n$ are orthonormal
2. If $Q^TQ = I_n$ ($Q$ is orthonormal), then for all $\vec x, \vec y \in \mathbb{R}^n$,
   - $Q\vec x \cdot Q\vec y = \vec x \cdot \vec y$
   - $\|Q\vec x\| = \|\vec x\|$ ($\cos\theta = \frac{\vec x \cdot \vec y}{\|\vec x\|\|\vec y\|}$)
   - → $Q$ is preserving the norm & angle
3. If $\vec q_1, \cdots, \vec q_n$ are ==orthonormal==, then they are ==linearly independent==.
4. If $Q$ is a square matrix, $Q^{-1} = Q^T$.
   - Such a $Q$ is called an ==orthogonal matrix==.
   - $\{\vec q_1, \cdots, \vec q_n\}$ is called an ==orthonormal basis== for $\mathbb{R}^n$.

(왼쪽 메모 : 일반적으로 / 가정)
%% unclear : iii) 와 iv) 사이 왼쪽 파란 메모를 "일반적으로" · "가정" 으로 읽음 %%

**증명)**

i) $[Q^TQ]_{ij} = \vec q_i^T \cdot \vec q_j = \delta_{ij}$

ii) $Q\vec x \cdot Q\vec y = \vec x \cdot \underbrace{Q^TQ}_{I}\vec y = \vec x \cdot \vec y$

Let $\vec y = \vec x$ : $Q\vec x \cdot Q\vec x = \vec x\,Q^TQ\vec x = \vec x \cdot \vec x$ → $\|Q\vec x\| = \|\vec x\|$

iii) Let $x_1\vec q_1 + \cdots + x_n\vec q_n = \vec 0$. Taking the inner product with $\vec q_j$ ($j = 1, \cdots, n$), we have

$$\vec q_j \cdot (x_1\vec q_1 + \cdots + x_n\vec q_n) = \vec q_j \cdot \vec 0 = 0$$

$$x_1\underbrace{\vec q_1 \cdot \vec q_j}_{0} + \cdots + x_j\underbrace{\vec q_j \cdot \vec q_j}_{1} + \cdots + x_n\underbrace{\vec q_n \cdot \vec q_j}_{0} = 0$$

Thus $x_1 = \cdots = x_n = 0$

**ex)**

1. Permutation matrices → orthogonal matrix. → $n!$ 개 존재
2. Rotation matrices in $\mathbb{R}^2$ → orthogonal matrix

($Q^TQ = I$ and $Q$ is a square matrix $\Leftrightarrow$ $Q$ : orthogonal matrix.)

![x 를 θ 만큼 돌린 x′, rotation by θ = [cos θ, −sin θ ; sin θ, cos θ]](../../_assets/goodnotes/linear-algebra-5-gram-schmidt/crops/rotation.jpg)

$$\text{rotation by } \theta : \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix}$$

→ **Remarks)** Let $\vec q_1, \cdots, \vec q_n$ be ==orthonormal vectors== in $\mathbb{R}^m$, $V = \text{span}\{\vec q_1, \cdots, \vec q_n\}$, $P$ and $\vec p$ be the projection matrix and the orthogonal projection of $\vec b$ onto $V$, respectively.
%% fixed : 원래 orthogonal vectors (P = QQᵀ 와 증명의 QᵀQ = Iₙ 은 orthonormal 일 때) %%

1. $P = QQ^T$
2. $\vec p = P\vec b = QQ^T\vec b = \boxed{(\vec q_1 \cdot \vec b)\vec q_1} + \cdots + (\vec q_n \cdot \vec b)\vec q_n$, which is the sum of the orthogonal projections of $\vec b$ onto $\vec q_j$'s
3. If $\vec r_1, \cdots, \vec r_n$ are pairwise orthogonal nonzero vectors (orthogonal O, normalize X), then

$$\boxed{\vec p = \frac{\vec r_1 \cdot \vec b}{\vec r_1 \cdot \vec r_1}\vec r_1 + \cdots + \frac{\vec r_n \cdot \vec b}{\vec r_n \cdot \vec r_n}\vec r_n}$$

→ 각각 내려서 더하기.

**증명)**

i) $Q = [\vec q_1 \cdots \vec q_n]$, $P = Q(\underbrace{Q^TQ}_{I_n})^{-1}Q^T$

(cf) $P = A(A^TA)^{-1}A^T$, $A = [\vec a_1 \cdots \vec a_n]$ when $\{\vec a_1, \cdots, \vec a_n\}$ is a basis for $V$.)

ii) $\vec p = \dfrac{\vec q \cdot \vec b}{\underbrace{\vec q \cdot \vec q}_{1}}\vec q = (\vec q \cdot \vec b)\vec q$ (cf) $\vec p = \frac{\vec a \cdot \vec b}{\vec a \cdot \vec a}\vec a$)

① (3강의 ⓐ)

$$QQ^T\vec b = [\vec q_1 \cdots \vec q_n]\begin{bmatrix} \vec q_1^T \\ \vdots \\ \vec q_n^T \end{bmatrix}\vec b = (\vec q_1\vec q_1^T + \cdots + \vec q_n\vec q_n^T)\vec b = \vec q_1(\vec q_1^T\vec b) + \cdots + \vec q_n(\vec q_n^T\vec b)$$

② (3강의 ⓑ)

$$QQ^T\vec b = Q\begin{bmatrix} \vec q_1^T \\ \vdots \\ \vec q_n^T \end{bmatrix}\vec b = [\vec q_1 \cdots \vec q_n]\begin{bmatrix} \vec q_1^T\vec b \\ \vdots \\ \vec q_n^T\vec b \end{bmatrix} = (\vec q_1^T\vec b)\vec q_1 + \cdots + (\vec q_n^T\vec b)\vec q_n$$

%% unclear : 파란 메모 "3강의 ⓐ" · "3강의 ⓑ" (아래 QR 증명의 "3강의 ⓓ" 도 같은 표시) %%

iii) Let $\vec q_1 = \frac{\vec r_1}{\|\vec r_1\|}, \cdots, \vec q_n = \frac{\vec r_n}{\|\vec r_n\|}$ then $\vec q_1, \cdots, \vec q_n$ are orthonormal

$$
\begin{aligned}
\vec p &= (\vec q_1 \cdot \vec b)\vec q_1 + \cdots + (\vec q_n \cdot \vec b)\vec q_n \\
&= \left(\frac{\vec r_1}{\|\vec r_1\|} \cdot \vec b\right)\frac{\vec r_1}{\|\vec r_1\|} + \cdots + \left(\frac{\vec r_n}{\|\vec r_n\|} \cdot \vec b\right)\frac{\vec r_n}{\|\vec r_n\|} \\
&= \frac{\vec r_1 \cdot \vec b}{\|\vec r_1\|^2}\vec r_1 + \cdots && \leftarrow \|\vec r_1\|^2 = \vec r_1 \cdot \vec r_1 \\
&= \frac{\vec r_1 \cdot \vec b}{\vec r_1 \cdot \vec r_1}\vec r_1 + \cdots + \frac{\vec r_n \cdot \vec b}{\vec r_n \cdot \vec r_n}\vec r_n
\end{aligned}
$$

%% typo? : 셋째 줄 분모가 ‖r₁‖ 로 보임 (제곱 표시가 안 보임) %%

### Gram-Schmidt Process

> [!note] Gram-Schmidt Process (from linearly independent vectors to orthonormal vectors)
> Let $\vec a_1, \cdots, \vec a_n$ be linearly independent vectors in $\mathbb{R}^m$. (→ 방향이 다름. $a$, $r$ 의 span 이 같아야 함.)
>
> Goal : Find orthonormal vectors $\vec q_1, \cdots, \vec q_n$, s.t. $\text{span}\{\vec q_1, \cdots, \vec q_j\} = \text{span}\{\vec a_1, \cdots, \vec a_j\}$ for all $j = 1, \cdots, n$.
>
> First, find pairwise orthogonal nonzero vectors $\vec r_1, \cdots, \vec r_n$ s.t. ==$\text{span}\{\vec r_1, \cdots, \vec r_j\} = \text{span}\{\vec a_1, \cdots, \vec a_j\}$== for all $j = 1, \cdots, n$.
>
> Then normalize $\vec r_j$ to get $\vec q_j$.

Let

1. $\vec r_1 = \vec a_1$
2. $\vec r_2 = \vec a_2 - (\text{projection of } \vec a_2 \text{ onto } \vec r_1) = \vec a_2 - \dfrac{\vec r_1 \cdot \vec a_2}{\vec r_1 \cdot \vec r_1}\vec r_1$
3. $\vec r_3 = \vec a_3 - (\text{projection of } \vec a_3 \text{ onto span}\{\vec r_1, \vec r_2\}) = \vec a_3 - (\text{projection of } \vec a_3 \text{ onto } \vec r_1) - (\text{projection of } \vec a_3 \text{ onto } \vec r_2)$

$$= \vec a_3 - \frac{\vec r_1 \cdot \vec a_3}{\vec r_1 \cdot \vec r_1}\vec r_1 - \frac{\vec r_2 \cdot \vec a_3}{\vec r_2 \cdot \vec r_2}\vec r_2$$

![a₁ = r₁ 과 a₂ 가 놓인 평면, a₂ 에서 r₁ 방향 성분을 빼는 그림](../../_assets/goodnotes/linear-algebra-5-gram-schmidt/crops/gram-schmidt.jpg)

```viz gram-schmidt
caption: Gram-Schmidt Process (좌우로 끌어 돌리기)
```

Note : $\vec q_{j+1} \in (\text{span}\{\vec q_1, \cdots, \vec q_j\})^\perp = (\text{span}\{\vec a_1, \cdots, \vec a_j\})^\perp$ and ==$\vec q_j \cdot \vec a_j = \|\vec r_j\|$==

4. $\vec r_4 = \vec a_4 - (\text{projection of } \vec a_4 \text{ onto span}\{\vec r_1, \vec r_2, \vec r_3\})$

$$= \vec a_4 - \frac{\vec r_1 \cdot \vec a_4}{\vec r_1 \cdot \vec r_1}\vec r_1 - \frac{\vec r_2 \cdot \vec a_4}{\vec r_2 \cdot \vec r_2}\vec r_2 - \frac{\vec r_3 \cdot \vec a_4}{\vec r_3 \cdot \vec r_3}\vec r_3$$

$\vec r_3 \cdot \vec r_3 = \vec r_3 \cdot \vec a_3$

$$\frac{1}{\|\vec r_j\|} \times \underbrace{\vec r_j \cdot \vec r_j}_{\|\vec r_j\|^2} = \underbrace{\frac{1}{\|\vec r_j\|} \times \vec r_j}_{\vec q_j} \cdot \vec a_j$$

$$\Rightarrow \|\vec r_j\| = \vec q_j \cdot \vec a_j$$

**ex)** Let $V = \text{span}\{(1, 1, 0), (1, 1, 1)\}$ and $\vec b = (1, 2, 3)$. Find the projection matrix $P$ onto $V$ and the orthogonal projection of $\vec b$

① ($C(A^T)$, $N(A)$ orthogonal 이용) · ② ($P = A(A^TA)^{-1}A^T$) 는 앞 글의 같은 예제와 같은 풀이 ($P = \frac{1}{2}\begin{bmatrix} 1 & 1 & 0 \\ 1 & 1 & 0 \\ 0 & 0 & 2 \end{bmatrix}$, $\vec p = (\frac{3}{2}, \frac{3}{2}, 3)$).

③ Gram-Schmidt

$\vec a_1 = (1, 1, 0)$, $\vec a_2 = (1, 1, 1)$

$$\vec r_1 = \vec a_1 = (1, 1, 0) \qquad \vec r_2 = \vec a_2 - \frac{\vec r_1 \cdot \vec a_2}{\vec r_1 \cdot \vec r_1}\vec r_1 = \vec a_2 - \vec r_1 = (0, 0, 1)$$

$$\vec p = \frac{\vec r_1 \cdot \vec b}{\vec r_1 \cdot \vec r_1}\vec r_1 + \frac{\vec r_2 \cdot \vec b}{\vec r_2 \cdot \vec r_2}\vec r_2 = \frac{3}{2}\begin{bmatrix} 1 \\ 1 \\ 0 \end{bmatrix} + \frac{3}{1}\begin{bmatrix} 0 \\ 0 \\ 1 \end{bmatrix} = \begin{bmatrix} \frac{3}{2} \\ \frac{3}{2} \\ 3 \end{bmatrix}$$

%% fixed : 원래 p = (a · b) / (a · a) a (각 항은 r₁ · r₂ 위로의 정사영) %%

$\vec q_1 = \frac{\vec r_1}{\|\vec r_1\|} = \frac{\vec r_1}{\sqrt 2}$, $\vec q_2 = \frac{\vec r_2}{\|\vec r_2\|} = \vec r_2$

$$P = QQ^T = \begin{bmatrix} \frac{1}{\sqrt 2} & 0 \\ \frac{1}{\sqrt 2} & 0 \\ 0 & 1 \end{bmatrix}\begin{bmatrix} \frac{1}{\sqrt 2} & \frac{1}{\sqrt 2} & 0 \\ 0 & 0 & 1 \end{bmatrix} = \frac{1}{2}\begin{bmatrix} 1 & 1 & 0 \\ 1 & 1 & 0 \\ 0 & 0 & 2 \end{bmatrix}$$

→ **Remark)** Let $\{\vec v_1, \cdots, \vec v_r\}$ be a basis for a subspace $V$ of $\mathbb{R}^n$ and $\vec u \in \mathbb{R}^n$. If $\vec v_i \cdot \vec u = 0$ for all $i = 1, \cdots, r$, then $\vec u \in V^\perp$.

**증명)** Let $\vec v \in V$. Then $\vec v = c_1\vec v_1 + \cdots + c_r\vec v_r$ for some $c_1, \cdots, c_r \in \mathbb{R}$ since $\text{span}\{\vec v_1, \cdots, \vec v_r\} = V$.

$$
\begin{aligned}
\vec v \cdot \vec u &= (c_1\vec v_1 + \cdots + c_r\vec v_r) \cdot \vec u \\
&= c_1(\underbrace{\vec v_1 \cdot \vec u}_{0}) + \cdots + c_r(\underbrace{\vec v_r \cdot \vec u}_{0}) && \leftarrow \text{by the hypothesis} \\
&= 0
\end{aligned}
$$

Therefore, $\vec u \in V^\perp$ ∎

> [!abstract] Theorem 1
> Let $V$ be a subspace of $\mathbb{R}^n$. Then ==$V + V^\perp = \mathbb{R}^n$== ($\{\vec v + \vec w : \vec v \in V, \vec w \in V^\perp\}$)

**증명)** If $V = Z$, then $V^\perp = \mathbb{R}^n$ and so $V + V^\perp = Z + \mathbb{R}^n = \mathbb{R}^n$

If $V \neq Z$, it is clear that ==$V + V^\perp \subset \mathbb{R}^n$== (trivial)

Let $\beta = \{\vec q_1, \cdots, \vec q_s\}$ be an orthonormal basis for $V$ and $\vec b \in \mathbb{R}^n$. Take

$$\vec p = \underbrace{(\vec q_1 \cdot \vec b)}_{\text{scalar}}\vec q_1 + \cdots + (\vec q_s \cdot \vec b)\vec q_s \in V$$

%% fixed : 원래 ⊂ V %%

then $\vec p \in V$ and ($\vec q_i$ 빼고 다 0. ($\vec q_i \cdot \vec q_i = 1$))

$$(\vec b - \vec p) \cdot \vec q_i = \vec b \cdot \vec q_i - ((\vec q_1 \cdot \vec b)\vec q_1 + \cdots + (\vec q_s \cdot \vec b)\vec q_s) \cdot \vec q_i = \vec b \cdot \vec q_i - \vec q_i \cdot \vec b = 0$$

for all $i = 1, \cdots, s$ and so $\vec b - \vec p \in V^\perp$ ($(\vec b - \vec p) \cdot \vec q_i$ is orthogonal). Thus, $\vec b = \vec p + (\vec b - \vec p) \in V + V^\perp$ ∎

## QR Decomposition (행렬 인수분해)

> [!note] QR Decomposition
> Let $\vec a_1, \cdots, \vec a_n$ be linearly independent vectors in $\mathbb{R}^m$ and $A$ the matrix whose columns are $\vec a_1, \cdots, \vec a_n$.
>
> By the Gram-Schmidt process, we obtain orthonormal vectors $\vec q_1, \cdots, \vec q_n$.
>
> Then let $Q$ be the matrix whose columns are $\vec q_1, \cdots, \vec q_n$ and $R$ be the $n \times n$ matrix whose $(i, j)$-entry is $\vec q_i \cdot \vec a_j$.
>
> 1. ==$A = QR$==
> 2. $R$ is an ==upper triangular matrix== and ==$(i, i)$-entry is $\|\vec r_i\| \neq 0$.==
>    %% fixed : 원래 (i, j)-entry %%
>
> Thus, ==$R$ is invertible== (→ $R\vec x = \vec b$ 해 항상 1개 존재). Moreover, ==$R = Q^TA$==.

**증명)** $R = [\vec q_i \cdot \vec a_j]$, for all $i > j$ ⇒ $\vec q_i \cdot \vec a_j = 0$ ∴ upper triangular matrix

$$R = \begin{bmatrix} \|\vec r_1\| & & * \\ & \ddots & \\ 0 & & \|\vec r_n\| \end{bmatrix}$$

$A = [\vec a_1 \cdots \vec a_n]$ (full column rank $= n$) $\xrightarrow{\text{gram-schmidt}}$ $Q = [\vec q_1 \cdots \vec q_n]$

$$\underbrace{Q^TA}_{n \times n} = Q^T\underbrace{Q}_{m \times n}\underbrace{R}_{n \times n} \;\Rightarrow\; R = Q^TA \text{ since } Q^TQ = I$$

$[R_{ij}] = \vec q_i \cdot \vec a_j$ (3강의 ⓓ)

### QR Decomposition for Least Squares Solution

We need to solve $A^TA\hat{\vec x} = A^T\vec b$ to get the least squares solution of $A\vec x = \vec b$.

Since $A = QR$, $A^TA = R^TR$.

Thus it is enough to solve ==$R\hat{\vec x} = Q^T\vec b$== by the backward substitution

$A = QR$ ($R = Q^TA$), $A^T = R^TQ^T$

$$
\begin{aligned}
A^TA\hat{\vec x} &= A^T\vec b \\
R^T\underbrace{Q^TQ}_{I}R\vec x &= R^TQ^T\vec b \\
\underbrace{R^T}_{\text{invertible}}R\vec x &= R^TQ^T\vec b
\end{aligned}
$$

Since $R^T$ is invertible, we have $\underbrace{R}_{Q^TA}\vec x = Q^T\vec b$ → $\boxed{Q^TA}\vec x = Q^T\vec b$ ($Q^TA$ : upper triangular matrix.)

**ex)** Least squares solution of

$$\underbrace{\begin{bmatrix} 1 & 3 & 5 \\ 1 & 1 & 0 \\ 1 & 1 & 2 \\ 1 & 3 & 3 \end{bmatrix}}_{A}\begin{bmatrix} x_1 \\ x_2 \\ x_3 \end{bmatrix} = \underbrace{\begin{bmatrix} -2 \\ 3 \\ -1 \\ 2 \end{bmatrix}}_{\vec b}$$

$$
\begin{aligned}
r_1 &= (1, 1, 1, 1) \\
r_2 &= (3, 1, 1, 3) - \tfrac{8}{4}(1, 1, 1, 1) = (1, -1, -1, 1) \\
r_3 &= (5, 0, 2, 3) - \tfrac{10}{4}(1, 1, 1, 1) - \tfrac{6}{4}(1, -1, -1, 1) = (1, -1, 1, -1)
\end{aligned}
$$

$q_1 = \frac{1}{2}r_1$, $q_2 = \frac{1}{2}r_2$, $q_3 = \frac{1}{2}r_3$

%% fixed : 원래 q₃ = ½ r₂ %%

$$R = \begin{bmatrix} 1 & 1 & 1 \\ 1 & -1 & -1 \\ 1 & -1 & 1 \\ 1 & 1 & -1 \end{bmatrix} \qquad Q = \frac{1}{2}\begin{bmatrix} 1 & 1 & 1 \\ 1 & -1 & -1 \\ 1 & -1 & 1 \\ 1 & 1 & -1 \end{bmatrix}$$

%% typo? : 여기서 R 은 r₁ · r₂ · r₃ 을 열로 둔 행렬로 보임 (QR 의 위삼각 R 과 다름) %%

$Q^TA\vec x = Q^T\vec b$ (양쪽의 $\frac{1}{2}$ 은 지움)

$$\begin{bmatrix} 1 & 1 & 1 & 1 \\ 1 & -1 & -1 & 1 \\ 1 & -1 & 1 & -1 \end{bmatrix}\begin{bmatrix} 1 & 3 & 5 \\ 1 & 1 & 0 \\ 1 & 1 & 2 \\ 1 & 3 & 3 \end{bmatrix}\begin{bmatrix} x_1 \\ x_2 \\ x_3 \end{bmatrix} = \begin{bmatrix} 1 & 1 & 1 & 1 \\ 1 & -1 & -1 & 1 \\ 1 & -1 & 1 & -1 \end{bmatrix}\begin{bmatrix} -2 \\ 3 \\ -1 \\ 2 \end{bmatrix}$$

$$\begin{bmatrix} 4 & 8 & 10 \\ 0 & 4 & 6 \\ 0 & 0 & 4 \end{bmatrix}\begin{bmatrix} x_1 \\ x_2 \\ x_3 \end{bmatrix} = \begin{bmatrix} 2 \\ -2 \\ -8 \end{bmatrix} \quad \uparrow \text{back substitution}$$

$x_3 = -2$, $x_2 = \frac{5}{2}$, $x_1 = \frac{1}{2}$

$$\vec x = \begin{bmatrix} \frac{1}{2} \\ \frac{5}{2} \\ -2 \end{bmatrix}$$
