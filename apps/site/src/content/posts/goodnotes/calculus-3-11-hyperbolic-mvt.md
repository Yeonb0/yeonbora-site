---
title: '[미적분] 3.11 쌍곡선 함수 · 4.2 평균값 정리'
field: computer
context: course
course: 미적분학I
topic: calculus
series: 미적분학I
step: 4
source: goodnotes
date: 2024-03-26
tags: [calculus]
review: approved
scans:
  - raw:goodnotes/calculus-3-11/p01.jpg
  - raw:goodnotes/calculus-3-11/p02.jpg
  - raw:goodnotes/calculus-3-11/p03.jpg
  - raw:goodnotes/calculus-3-11/p04.jpg
  - raw:goodnotes/calculus-3-11/p05.jpg
  - raw:goodnotes/calculus-3-11/p06.jpg
  - raw:goodnotes/calculus-3-11/p07.jpg
  - raw:goodnotes/calculus-3-11/p08.jpg
  - raw:goodnotes/calculus-3-11/p09.jpg
  - raw:goodnotes/calculus-3-11/p10.jpg
  - raw:goodnotes/calculus-3-11/p11.jpg
  - raw:goodnotes/calculus-3-11/p12.jpg
  - goodnotes/calculus-3-11/p13.jpg
  - raw:goodnotes/calculus-3-11/p14.jpg
  - raw:goodnotes/calculus-3-11/p15.jpg
  - raw:goodnotes/calculus-3-11/p16.jpg
  - raw:goodnotes/calculus-3-11/p17.jpg
  - raw:goodnotes/calculus-3-11/p18.jpg
  - raw:goodnotes/calculus-3-11/p19.jpg
  - raw:goodnotes/calculus-3-11/p20.jpg
  - raw:goodnotes/calculus-3-11/p21.jpg
  - raw:goodnotes/calculus-3-11/p22.jpg
  - raw:goodnotes/calculus-3-11/p23.jpg
  - raw:goodnotes/calculus-3-11/p24.jpg
  - raw:goodnotes/calculus-3-11/p25.jpg
  - goodnotes/calculus-3-11/p26.jpg
  - raw:goodnotes/calculus-3-11/p27.jpg
  - raw:goodnotes/calculus-3-11/p28.jpg
  - raw:goodnotes/calculus-3-11/p29.jpg
  - raw:goodnotes/calculus-3-11/p30.jpg
  - raw:goodnotes/calculus-3-11/p31.jpg
  - raw:goodnotes/calculus-3-11/p33.jpg
  - raw:goodnotes/calculus-3-11/p34.jpg
  - raw:goodnotes/calculus-3-11/p35.jpg
  - raw:goodnotes/calculus-3-11/p36.jpg
  - raw:goodnotes/calculus-3-11/p37.jpg
  - raw:goodnotes/calculus-3-11/p38.jpg
  - raw:goodnotes/calculus-3-11/p39.jpg
  - raw:goodnotes/calculus-3-11/p40.jpg
  - raw:goodnotes/calculus-3-11/p41.jpg
  - raw:goodnotes/calculus-3-11/p42.jpg
  - goodnotes/calculus-3-11/p43.jpg
---

## 3.11 쌍곡선 함수 (Hyperbolic Functions)

> [!tip] 필기
> hyperbola (쌍곡선) : $x^2 - y^2 = 1$, $xy = 1$, $\dfrac{x^2}{a^2} - \dfrac{y^2}{b^2} = \pm 1$
>
> $y^2 - x^2 = 1$ 의 두 대각선은 점근선. $xy = 1$ 은 $x^2 - y^2 = 1$ 을 회전 이동한 것.

### 쌍곡선 함수와 그 도함수

==지수함수 $e^x$ 와 $e^{-x}$ 를 엮은 몇 가지 조합== 은 수학과 응용에 아주 자주 나와서 따로 이름을 붙인다. 이 함수들은 여러모로 삼각함수와 닮았고, 삼각함수가 원과 맺는 관계를 쌍곡선과 똑같이 맺는다. 그래서 이들을 묶어 ==쌍곡선 함수 (hyperbolic functions)==, 하나하나를 ==쌍곡 사인 (hyperbolic sine), 쌍곡 코사인 (hyperbolic cosine)== 등으로 부른다.

> [!tip] 필기
> $x^2 + y^2 = 1$ : elliptic! $\cos^2\theta + \sin^2\theta = 1$
>
> $x^2 - y^2 = 1$ : hyperbolic! $\cosh^2 t - \sinh^2 t = 1$ $\Rightarrow$ $\cosh t = ?$, $\sinh t = ?$

> [!note] Def) 쌍곡선 함수
> $$
> \begin{aligned}
> \sinh x &= \frac{e^x - e^{-x}}{2} & \operatorname{csch} x &= \frac{1}{\sinh x} = \frac{2}{e^x - e^{-x}} \\
> \cosh x &= \frac{e^x + e^{-x}}{2} & \operatorname{sech} x &= \frac{1}{\cosh x} = \frac{2}{e^x + e^{-x}} \\
> \tanh x &= \frac{\sinh x}{\cosh x} & \coth x &= \frac{\cosh x}{\sinh x} = \frac{e^x + e^{-x}}{e^x - e^{-x}}
> \end{aligned}
> $$

> [!tip] 필기
> 왼쪽 세 개 ($\sinh$, $\cosh$, $\tanh$) ==암기==

### 쌍곡선 함수의 그래프

> [!tip] 필기
> ==그래프 모양 암기==
>
> - $\cosh x = \dfrac{e^x + e^{-x}}{2}$ : $e^x$ 와 $e^{-x}$ 의 평균. 우함수 (even function), 양수일 때 증가, $f(x) \geq 1$. (catenary)
> - $\sinh x = \dfrac{e^x - e^{-x}}{2}$ : 기함수 (odd function), 실수 전체 증가.
> - $\tanh x = \dfrac{e^x - e^{-x}}{e^x + e^{-x}}$ : 치역 $-1 < y < 1$.
> %% fixed : 원래 "f(x) > 1" (cosh 0 = 1) %%

> [!tip] 필기
> Suspension Bridge : Golden Gate Bridge, 1937 (현수교)
> %% fixed : 원래 "Suspensen" %%
>
> $y = a\cosh(bx) + c$ (catenary) $\rightarrow$ hyperbolic

```viz cosh-sinh-build
caption: eˣ 와 e⁻ˣ 의 평균으로 cosh, 차의 절반으로 sinh 를 쌓는다
```

### 쌍곡선 항등식

쌍곡선 함수는 ==잘 알려진 삼각함수 항등식== 과 닮은 항등식을 많이 만족한다.

$$
\begin{aligned}
\sinh(-x) &= -\sinh x & \cosh(-x) &= \cosh x \\
\cosh^2 x - \sinh^2 x &= 1 & 1 - \tanh^2 x &= \operatorname{sech}^2 x \\
\sinh(x + y) &= \sinh x \cosh y + \cosh x \sinh y \\
\cosh(x + y) &= \cosh x \cosh y + \sinh x \sinh y
\end{aligned}
$$

> [!tip] 필기
> 삼각함수와 유사. 아래 두 줄은 덧셈 정리.
>
> cf. $(\cosh x)' = \sinh x$
> %% fixed : 원래 "(cosh x)' = −sinh x · … = −h sinh x" %%

### Example 1

(a) $\cosh^2 x - \sinh^2 x = 1$, (b) ==$1 - \tanh^2 x$== $= \operatorname{sech}^2 x$ 를 증명한다.

> [!tip] 필기
> cf. $\cos^2 x + \sin^2 x = 1$, $1 + \tan^2 x = \sec^2 x$

(a) 정의를 그대로 넣는다.

$$
\cosh^2 x - \sinh^2 x = \left(\frac{e^x + e^{-x}}{2}\right)^2 - \left(\frac{e^x - e^{-x}}{2}\right)^2 = \frac{e^{2x} + 2 + e^{-2x}}{4} - \frac{e^{2x} - 2 + e^{-2x}}{4} = \frac{4}{4} = 1
$$

(b) (a) 의 양변을 $\cosh^2 x$ 로 나누면

$$
1 - \frac{\sinh^2 x}{\cosh^2 x} = \frac{1}{\cosh^2 x} \quad \text{곧} \quad 1 - \tanh^2 x = \operatorname{sech}^2 x
$$

### 쌍곡선 함수의 도함수

도함수는 쉽게 구한다.

$$
\frac{d}{dx}(\sinh x) = \frac{d}{dx}\left(\frac{e^x - e^{-x}}{2}\right) = \frac{e^x + e^{-x}}{2} = \cosh x
$$

> [!tip] 필기
> $$\frac{d}{dx}(\cosh x) = \frac{d}{dx}\left[\frac{e^x + e^{-x}}{2}\right] = \frac{e^x - e^{-x}}{2} = \sinh x$$

> [!abstract] Properties) 쌍곡선 함수의 미분 공식
> $$
> \begin{aligned}
> \frac{d}{dx}(\sinh x) &= \cosh x & \frac{d}{dx}(\operatorname{csch} x) &= -\operatorname{csch} x \coth x \\
> \frac{d}{dx}(\cosh x) &= \sinh x & \frac{d}{dx}(\operatorname{sech} x) &= -\operatorname{sech} x \tanh x \\
> \frac{d}{dx}(\tanh x) &= \operatorname{sech}^2 x & \frac{d}{dx}(\coth x) &= -\operatorname{csch}^2 x
> \end{aligned}
> $$

> [!tip] 필기
> ==왼쪽 세 개만== (오른쪽 세 개는 X 표시)
>
> 견줄 것 : $(\sin x)' = \cos x$, $(\cos x)' = -\sin x$, $(\tan x)' = \sec^2 x$, $(\cot x)' = -\csc^2 x$, $(\sec x)' = \sec x \tan x$, $(\csc x)' = -\csc x \cot x$

### Example 2

$y = \cosh\sqrt{x}$ 일 때 $\frac{dy}{dx}$ 를 구한다. 위 공식과 ==연쇄 법칙== 으로

$$
\frac{dy}{dx} = \frac{d}{dx}\left(\cosh\sqrt{x}\right) = \sinh\sqrt{x} \cdot \frac{d}{dx}\sqrt{x} = \frac{\sinh\sqrt{x}}{2\sqrt{x}}
$$

> [!tip] 필기
> 합성함수 미분

### 역쌍곡선 함수와 그 도함수

> [!tip] 필기
> 역함수 : one to one + onto (correspondence), 일대일 대응

$\sinh$ 와 $\tanh$ 는 ==일대일 함수== 라 역함수 $\sinh^{-1}$, $\tanh^{-1}$ 가 있다. ==$\cosh$ 는 일대일이 아니지만, 정의역을 $[0, \infty)$ 로 제한하면 일대일== 이 된다. 역쌍곡 코사인은 이렇게 제한한 함수의 역함수로 정의한다.

> [!tip] 필기
> - $\cosh : [0, \infty) \rightarrow [1, \infty)$ : 1-1 & onto
> - $\sinh : \mathbb{R} \rightarrow \mathbb{R}$ : 1-1 & onto
> - $\tanh : \mathbb{R} \rightarrow (-1, 1)$ : 1-1 & onto
>
> (cosh 옆) 단사 1대1. (but 양수만 이면 역함수 존재)

$$
\begin{aligned}
y = \sinh^{-1} x &\iff \sinh y = x \\
y = \cosh^{-1} x &\iff \cosh y = x \ \text{and}\ y \geq 0 \\
y = \tanh^{-1} x &\iff \tanh y = x
\end{aligned} \tag{2}
$$

역함수의 그래프는 원래 그래프를 직선 $y = x$ 에 대해 뒤집어 얻는다.

| | 정의역 | 치역 |
|---|---|---|
| $y = \sinh^{-1} x$ | ==$\mathbb{R}$== | $\mathbb{R}$ |
| $y = \cosh^{-1} x$ | $[1, \infty)$ | $[0, \infty)$ |
| $y = \tanh^{-1} x$ | ==$(-1, 1)$== | ==$\mathbb{R}$== |

> [!tip] 필기
> $y = x$ 대칭

쌍곡선 함수가 지수함수로 정의되므로, 역쌍곡선 함수가 로그로 나타나는 것은 놀랍지 않다.

$$
\begin{aligned}
\sinh^{-1} x &= \ln\left(x + \sqrt{x^2 + 1}\right) && x \in \mathbb{R} \\
\cosh^{-1} x &= \ln\left(x + \sqrt{x^2 - 1}\right) && x \geq 1 \\
\tanh^{-1} x &= \frac{1}{2}\ln\left(\frac{1 + x}{1 - x}\right) && -1 < x < 1
\end{aligned}
$$

### Example 3

$\sinh^{-1} x = \ln\left(x + \sqrt{x^2 + 1}\right)$ 임을 보인다.

==$y = \sinh^{-1} x$== 로 두면

$$
x = \sinh y = \frac{e^y - e^{-y}}{2}
$$

이므로 $e^y - 2x - e^{-y} = 0$ 이고, 양변에 $e^y$ 를 곱하면 $e^{2y} - 2x e^y - 1 = 0$ 이다. 이것은 $e^y$ 에 대한 이차방정식 $(e^y)^2 - 2x(e^y) - 1 = 0$ 이므로 근의 공식으로

$$
e^y = \frac{2x \pm \sqrt{4x^2 + 4}}{2} = x \pm \sqrt{x^2 + 1}
$$

그런데 $e^y > 0$ 이고, $x < \sqrt{x^2 + 1}$ 이므로 $x - \sqrt{x^2 + 1} < 0$ 이다. 따라서 마이너스 부호는 버리고 $e^y = x + \sqrt{x^2 + 1}$, 곧

$$
y = \ln(e^y) = \ln\left(x + \sqrt{x^2 + 1}\right) \qquad \therefore\ \sinh^{-1} x = \ln\left(x + \sqrt{x^2 + 1}\right)
$$

> [!tip] 필기
> $e^y = x \pm \sqrt{x^2 + 1} > 0$ : $x + \sqrt{x^2 + 1} > 0$, $x - \sqrt{x^2 + 1} < 0$ → 마이너스 버림.

### 역쌍곡선 함수의 도함수

> [!abstract] Properties) 역쌍곡선 함수의 미분 공식
> $$
> \begin{aligned}
> \frac{d}{dx}(\sinh^{-1} x) &= \frac{1}{\sqrt{1 + x^2}} & \frac{d}{dx}(\operatorname{csch}^{-1} x) &= -\frac{1}{|x|\sqrt{x^2 + 1}} \\
> \frac{d}{dx}(\cosh^{-1} x) &= \frac{1}{\sqrt{x^2 - 1}} & \frac{d}{dx}(\operatorname{sech}^{-1} x) &= -\frac{1}{x\sqrt{1 - x^2}} \\
> \frac{d}{dx}(\tanh^{-1} x) &= \frac{1}{1 - x^2} & \frac{d}{dx}(\coth^{-1} x) &= \frac{1}{1 - x^2}
> \end{aligned}
> $$

쌍곡선 함수가 모두 미분 가능하므로 역쌍곡선 함수도 모두 미분 가능하다.

> [!tip] 필기
> $\tanh^{-1}$ 는 for $|x| < 1$, $\coth^{-1}$ 는 for $|x| > 1$ : 식은 같고 ==domain 의 차이==

### Example 4

$\frac{d}{dx}(\sinh^{-1} x) = \frac{1}{\sqrt{1 + x^2}}$ 을 증명한다.

$y = \sinh^{-1} x$ 로 두면 $\sinh y = x$ 다. 이 식을 $x$ 에 대해 음함수 미분하면 $\cosh y \frac{dy}{dx} = 1$ 이다. $\cosh^2 y - \sinh^2 y = 1$ 이고 $\cosh y \geq 0$ 이므로 $\cosh y = \sqrt{1 + \sinh^2 y}$ 이다. 따라서

$$
\frac{dy}{dx} = \frac{1}{\cosh y} = \frac{1}{\sqrt{1 + \sinh^2 y}} = \frac{1}{\sqrt{1 + x^2}}
$$

> [!tip] 필기
> $y = \sinh^{-1} x \iff x = \sinh y$. (in fact, $\cosh y \geq 1$)
>
> 역함수, 합성함수 미분. 그래프 모양.
>
> Note. $y = \sinh^{-1} x = \ln\left(x + \sqrt{x^2 + 1}\right)$ 로 바로 미분해도 된다.
>
> $$y' = \frac{1}{x + \sqrt{x^2 + 1}}\left(1 + \frac{2x}{2\sqrt{x^2 + 1}}\right) = \frac{1}{x + \sqrt{x^2 + 1}} \cdot \frac{\sqrt{x^2 + 1} + x}{\sqrt{x^2 + 1}} = \frac{1}{\sqrt{x^2 + 1}}$$

## 4.2 평균값 정리 (The Mean Value Theorem)

> [!tip] 필기
> MVT (평균값의 정리)

### 롤의 정리의 바탕

> [!tip] 필기
> 롤의 정리. Basic Assumptions : 1. Continuity (연속 함수) 2. Intermediate Value Theorem (중간값의 정리) 3. Extreme Value Theorem (극값의 정리)

> [!tip] 필기
> 1. $f$ is continuous at $x = a$ if $\lim_{x \to a} f(x) = f(a)$ (극한값 = 함숫값)
>    - $f$ is continuous on $[a, b]$ if $f$ is continuous at every point $c \in [a, b]$
> 2. Intermediate Value Thm. Let $f$ be continuous on $[a, b]$.
>
>    $$\forall y \ \text{s.t.}\ f(a) < y < f(b) \ (\text{or}\ f(a) > y > f(b)),\quad \exists c \in (a, b) \ \text{s.t.}\ f(c) = y$$
>
>    $c$ 는 적어도 하나 존재. ($\exists$ : 존재하다, $\forall$ : all)
> 3. Extreme Value Thm (극값). $f$ : continuous on $[a, b]$ (closed, bounded)
>
>    $$\Rightarrow \ \text{(i)}\ \exists c \in [a, b] \ \text{s.t.}\ f(c) = \max_{a \leq x \leq b} f(x), \quad \text{(ii)}\ \exists d \in [a, b] \ \text{s.t.}\ f(d) = \min_{a \leq x \leq b} f(x)$$

![중간값 정리 그림](../../_assets/goodnotes/calculus-3-11/crops/ivt.jpg)

### 롤의 정리 (Rolle's Theorem)

평균값 정리에 이르려면 먼저 다음 결과가 필요하다.

> [!note] Def) Rolle's Theorem
> $f$ 가 다음 세 가정을 만족한다고 하자.
> 1. $f$ 는 닫힌 구간 $[a, b]$ 에서 ==연속== 이다.
> 2. $f$ 는 열린 구간 $(a, b)$ 에서 ==미분 가능== 하다.
> 3. $f(a) = f(b)$
>
> 그러면 ==$f'(c) = 0$ 인 수 $c$ 가 $(a, b)$ 에 있다.==

> [!tip] 필기
> Proof of Rolle's Theorem
>
> - Case I. $f(x) = k$ (constant) $\Rightarrow$ trivial!
> - Case II. $f(x) > f(a)$ for some $x \in (a, b)$. Then $\exists c \in (a, b)$ : $f(c) = \max_{a \leq x \leq b} f(x)$, and $f$ is differentiable at $x = c$. Then $f'(c) = 0$.
> - Case III. $f(x) < f(a)$ for some $x \in (a, b)$. Then $\exists c \in (a, b)$ : $f(c) = \min_{a \leq x \leq b} f(x)$ $\Rightarrow$ $f'(c) = 0$.

### Example 2

방정식 $x^3 + x - 1 = 0$ 이 ==실근을 정확히 하나== 가짐을 증명한다.

먼저 중간값 정리로 근이 있음을 보인다. $f(x) = x^3 + x - 1$ 로 두면 $f(0) = -1 < 0$, $f(1) = 1 > 0$ 이다. $f$ 는 다항식이라 연속이므로, 중간값 정리에 따라 $f(c) = 0$ 인 $c$ 가 0 과 1 사이에 있다. ==따라서 주어진 방정식은 근을 가진다.==

> [!tip] 필기
> 적어도 한 개. one root? ($\because f'(x) = 3x^2 + 1 > 0$, $x \in \mathbb{R}$)

다른 실근이 없음을 보이려고 롤의 정리로 귀류법을 쓴다. ==두 근 $a$, $b$ ($a \neq b$) 가 있다고 하자.== 그러면 $f(a) = 0 = f(b)$ 이고, $f$ 는 다항식이라 $(a, b)$ 에서 미분 가능하고 $[a, b]$ 에서 연속이다. 롤의 정리에 따라 $f'(c) = 0$ 인 $c$ 가 $a$ 와 $b$ 사이에 있다. 그런데

$$
f'(x) = 3x^2 + 1 \geq 1 \quad \text{for all}\ x
$$

($x^2 \geq 0$ 이므로) 이라 $f'(x)$ 는 0 이 될 수 없다. 모순이므로 방정식은 실근을 둘 가질 수 없다.

> [!tip] 필기
> $f'(x) = 3x^2 + 1 \geq 1$, $x \in \mathbb{R}$ : 미분계수가 항상 양수 (증가만 함)

### 평균값 정리

롤의 정리는 주로 다음 중요한 정리를 증명하는 데 쓴다. 이 정리는 프랑스 수학자 조제프 루이 ==라그랑주== 가 처음 내놓았다.

> [!note] Def) The Mean Value Theorem
> $f$ 가 다음 가정을 만족한다고 하자.
> 1. $f$ 는 닫힌 구간 $[a, b]$ 에서 연속이다.
> 2. $f$ 는 열린 구간 ==$(a, b)$== 에서 미분 가능하다.
>
> 그러면 다음을 만족하는 수 $c$ 가 $(a, b)$ 에 (at least) 있다.
> $$
> f'(c) = \frac{f(b) - f(a)}{b - a} \tag{1}
> $$
> 곧
> $$
> f(b) - f(a) = f'(c)(b - a) \tag{2}
> $$

> [!tip] 필기
> 3 번 조건 ($f(a) = f(b)$) X. ST = such that

증명하기 전에 기하학적으로 보면, 미분 가능한 함수의 그래프 위 두 점 $A(a, f(a))$, $B(b, f(b))$ 를 잇는 할선의 기울기가 (1) 의 우변이다. 그래프 위에 접선이 할선 $AB$ 와 평행한 점 $P(c, f(c))$ 가 적어도 하나 있다는 뜻이다.

> [!tip] 필기
> MVT ⊃ Rolle Thm, equivalent. $f'(c) = \dfrac{f(b) - f(a)}{b - a}$

### Example 3

$f(x) = x^3 - x$, $a = 0$, $b = 2$ 로 평균값 정리를 확인한다. $f$ 는 다항식이라 모든 $x$ 에서 연속이고 미분 가능하므로 $[0, 2]$ 에서 연속이고 $(0, 2)$ 에서 미분 가능하다. 따라서

$$
f(2) - f(0) = f'(c)(2 - 0)
$$

인 $c$ 가 $(0, 2)$ 에 있다. $f(2) = 6$, $f(0) = 0$, $f'(x) = 3x^2 - 1$ 이므로

$$
6 = (3c^2 - 1)2 = 6c^2 - 2
$$

곧 $c^2 = \frac{4}{3}$, $c = \pm\frac{2}{\sqrt{3}}$ 인데 $c$ 는 $(0, 2)$ 에 있어야 하므로 $c = \frac{2}{\sqrt{3}}$ 이다. 이 $c$ 에서 접선은 할선 $OB$ 와 평행하다.

> [!tip] 필기
> $f(2) = 6$, $f(0) = 0$, $2 f'(c)$. 그래프에 $\pm\frac{2}{\sqrt{3}}$ 에서 그은 두 접선이 할선과 평행.

```viz mvt-secant
caption: c 를 움직여 접선이 할선 OB 와 평행해지는 곳 (c = 2/√3) 을 찾는다
```

### 평균값 정리의 증명 (via Rolle's Thm)

> [!tip] 필기
> Define
>
> $$h(x) := f(x) - \left[\frac{f(b) - f(a)}{b - a}(x - a) + f(a)\right]$$
>
> Then $h$ is continuous on $[a, b]$ and diff'ble in $(a, b)$. Moreover, $h(a) = 0 = h(b)$.
>
> By Rolle's Thm, $\exists c \in (a, b)$ s.t.
>
> $$h'(c) = 0 = f'(c) - \frac{f(b) - f(a)}{b - a}. \ \square$$

### Example 5

> [!tip] 필기
> Let $f$ be diff'ble in $\mathbb{R}$.

$f(0) = -3$ 이고 ==모든 $x$ 에서 $f'(x) \leq 5$== 라고 하자. $f(2)$ 는 얼마까지 클 수 있는가?

$f$ 는 모든 곳에서 미분 가능하므로 (따라서 연속이므로) 구간 $[0, 2]$ 에서 평균값 정리를 쓸 수 있다. $f(2) - f(0) = f'(c)(2 - 0)$ 인 $c \in (0, 2)$ 가 있으므로

$$
f(2) = f(0) + 2f'(c) = -3 + 2f'(c)
$$

$f'(c) \leq 5$ 이므로 양변에 2 를 곱하면 $2f'(c) \leq 10$, 곧

$$
f(2) = -3 + 2f'(c) \leq -3 + 10 = 7
$$

$f(2)$ 의 가장 큰 값은 7 이다.

> [!tip] 필기
> Example. $f(x) = 5x - 3$ : $f'(x) = 5$, $f(0) = -3$, $f(2) = 7$.

### 평균값 정리의 응용 (Applications)

평균값 정리로 미분학의 기본 사실 몇 가지를 세울 수 있다.

> [!abstract] Properties) Theorem 5
> 구간 $(a, b)$ 의 모든 $x$ 에서 $f'(x) = 0$ 이면 $f$ 는 $(a, b)$ 에서 상수다.

> [!tip] 필기
> ($\because$ $x_1 \neq x_2$ 이면 $f(x_1) - f(x_2) = f'(c)(x_1 - x_2)$ for some $c \in (x_1, x_2)$)

> [!abstract] Properties) Corollary 7
> ==구간 $(a, b)$== 의 모든 $x$ 에서 $f'(x) = g'(x)$ 이면 $f - g$ 는 $(a, b)$ 에서 상수다. 곧 ==$f(x) = g(x) + c$== ($c$ 는 상수).

> [!tip] 필기
> ($\because$ $h(x) = f(x) - g(x)$)

**Note.** 정리 5 를 쓸 때는 조심해야 한다.

$$
f(x) = \frac{x}{|x|} = \begin{cases} 1 & x > 0 \\ -1 & x < 0 \end{cases}
$$

의 정의역은 $D = \{x \mid x \neq 0\}$ 이고 $D$ 의 모든 $x$ 에서 $f'(x) = 0$ 이지만, $f$ 는 분명히 상수함수가 아니다. ==$D$ 가 구간이 아니므로== 정리 5 와 모순되지 않는다.

> [!tip] 필기
> $D = \mathbb{R} \setminus \{0\}$. $D' = [-1, 1]$ $\Rightarrow$ ?? $\exists c \in (-1, 1)$ s.t. $f(1) - f(-1) = f'(c)[1 - (-1)]$
>
> 테일러 정리 → n 차 근사식

### Example 6 (p.295)

> [!tip] 필기
> Prove the identity $\tan^{-1} x + \cot^{-1} x = \dfrac{\pi}{2}$
>
> Recall 1. Inverse Trigonometric Functions
>
> $\sin : [-\frac{\pi}{2}, \frac{\pi}{2}] \rightarrow [-1, 1]$ : 1-1 and onto. $y = \sin^{-1} x \iff x = \sin y$ ($-1 \leq x \leq 1$, $-\frac{\pi}{2} \leq y \leq \frac{\pi}{2}$)
>
> $1 = \cos y \cdot \frac{dy}{dx}$, $\sin^2 y + \cos^2 y = 1$ 이고 $\cos y \geq 0$ 이므로 $\cos y = \sqrt{1 - \sin^2 y} = \sqrt{1 - x^2}$
>
> $$\Rightarrow \frac{dy}{dx} = \frac{1}{\cos y} = \frac{1}{\sqrt{1 - x^2}}$$
>
> $$
> \begin{aligned}
> \frac{d}{dx}(\sin^{-1} x) &= \frac{1}{\sqrt{1 - x^2}} & \frac{d}{dx}(\csc^{-1} x) &= \frac{-1}{x\sqrt{x^2 - 1}} \\
> \frac{d}{dx}(\cos^{-1} x) &= \frac{-1}{\sqrt{1 - x^2}} & \frac{d}{dx}(\sec^{-1} x) &= \frac{1}{x\sqrt{x^2 - 1}} \\
> \frac{d}{dx}(\tan^{-1} x) &= \frac{1}{1 + x^2} & \frac{d}{dx}(\cot^{-1} x) &= \frac{-1}{1 + x^2}
> \end{aligned}
> $$
>
> (see p.223)
>
> Sol) $f(x) := \tan^{-1} x + \cot^{-1} x$
>
> $f'(x) = \dfrac{1}{1 + x^2} - \dfrac{1}{1 + x^2} = 0$ $\therefore$ $f$ is constant.
>
> In particular, $f(1) = \tan^{-1} 1 + \cot^{-1} 1 = \frac{\pi}{4} + \frac{\pi}{4} = \frac{\pi}{2}$.
>
> ($\tan\frac{\pi}{4} = 1 \Rightarrow \tan^{-1} 1 = \frac{\pi}{4}$, $\cot\frac{\pi}{4} = \frac{1}{\tan\frac{\pi}{4}} = 1 \Rightarrow \cot^{-1} 1 = \frac{\pi}{4}$)
