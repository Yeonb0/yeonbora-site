---
title: '[미적분] 2.4 극한의 정확한 정의 (ε - δ)'
field: computer
context: course
course: 미적분학I
topic: calculus
series: 미적분학I
step: 1
source: goodnotes
date: 2024-03-20
tags: [calculus]
draft: true
review: pending
scans:
  - raw:goodnotes/calculus-2-4/p02.jpg
  - raw:goodnotes/calculus-2-4/p06.jpg
  - raw:goodnotes/calculus-2-4/p07.jpg
  - raw:goodnotes/calculus-2-4/p08.jpg
  - raw:goodnotes/calculus-2-4/p09.jpg
  - raw:goodnotes/calculus-2-4/p10.jpg
  - raw:goodnotes/calculus-2-4/p11.jpg
  - raw:goodnotes/calculus-2-4/p12.jpg
  - raw:goodnotes/calculus-2-4/p13.jpg
  - raw:goodnotes/calculus-2-4/p14.jpg
  - raw:goodnotes/calculus-2-4/p15.jpg
  - raw:goodnotes/calculus-2-4/p16.jpg
  - raw:goodnotes/calculus-2-4/p17.jpg
  - raw:goodnotes/calculus-2-4/p18.jpg
  - raw:goodnotes/calculus-2-4/p19.jpg
  - raw:goodnotes/calculus-2-4/p20.jpg
  - raw:goodnotes/calculus-2-4/p21.jpg
  - raw:goodnotes/calculus-2-4/p22.jpg
  - raw:goodnotes/calculus-2-4/p23.jpg
  - raw:goodnotes/calculus-2-4/p24.jpg
  - raw:goodnotes/calculus-2-4/p25.jpg
  - raw:goodnotes/calculus-2-4/p26.jpg
  - raw:goodnotes/calculus-2-4/p27.jpg
---

$$
\lim_{x \to a} f(x) = L
$$

## 왜 정확한 정의가 필요한가

직관적인 정의에 나오는 "x 가 2 에 가깝다", "f(x) 가 L 에 점점 가까워진다" 같은 말은 모호하다 (==정확 X==). 다음과 같은 극한을 확실하게 증명하려면 극한의 정의를 정확하게 만들어야 한다.

$$
\lim_{x \to 0} \left( x^3 + \frac{\cos 5x}{10{,}000} \right) = 0.0001 \qquad \lim_{x \to 0} \frac{\sin x}{x} = 1
$$

> [!tip] 필기
> Find the ==maximal== number $a > 0$ such that
>
> $$|x| < a \;\Rightarrow\; |x^2 + 2x| < 1 \qquad (-1 < x^2 + 2x < 1)$$
>
> $|x| < \frac{a}{2}$ 에도 성립 ($a$ 가 최대니까)

## 동기 : 0.1 안에 들게 하려면

다음 함수를 생각한다.

$$
f(x) = \begin{cases} 2x - 1 & x \neq 3 \\ 6 & x = 3 \end{cases}
$$

$x$ 가 3 에 가깝고 $x \neq 3$ 이면 $f(x)$ 는 5 에 가까우므로 직관적으로 $\lim_{x \to 3} f(x) = 5$ 다. 이것을 자세히 보려고 다음을 묻는다 : $f(x)$ 가 5 와 0.1 보다 적게 차이 나려면 $x$ 가 3 에 얼마나 가까워야 하는가?

> [!tip] 필기
> Q. $|f(x) - 5| < 0.1 \;\Rightarrow\; |x - 3| < \boxed{?}$
> %% typo? : 문제는 "|x − 3| < ? 이면 |f(x) − 5| < 0.1" 이라 화살표 방향이 반대로 보임 %%

$x$ 와 3 의 거리는 $|x - 3|$, $f(x)$ 와 5 의 거리는 $|f(x) - 5|$ 이므로, 문제는 다음을 만족하는 수 $\delta$ (delta) 를 찾는 것이다.

$$
|f(x) - 5| < 0.1 \quad \text{if} \quad |x - 3| < \delta \text{ but } x \neq 3
$$

$|x - 3| > 0$ 이면 $x \neq 3$ 이므로 같은 문제를 이렇게 쓸 수 있다.

$$
|f(x) - 5| < 0.1 \quad \text{if} \quad 0 < |x - 3| < \delta
$$

> [!tip] 필기
> $0 < |x - 3|$ 은 ==$x \neq 3$== 이라는 뜻
> %% unclear : 8쪽 δ 옆에 쓴 "T개" 로 보이는 글씨 %%

### δ = 0.05

$0 < |x - 3| < \frac{0.1}{2} = 0.05$ 이면

$$
|f(x) - 5| = |(2x - 1) - 5| = |2x - 6| = 2|x - 3| < 2(0.05) = 0.1
$$

곧 $0 < |x - 3| < 0.05$ 이면 $|f(x) - 5| < 0.1$ 이다. 따라서 $\delta = 0.05$ 는 ==답 중 하나== 다. $x$ 가 3 에서 0.05 안에 있으면 $f(x)$ 는 5 에서 0.1 안에 있다.

> [!tip] 필기
> 0.05 가 $\delta$ 가 될 수 있다 (can be delta). ==델타보다 작은 것도 다 성립.==
>
> $$0 < |x - 3| < \frac{1}{100} \;\Rightarrow\; |f(x) - 5| < 0.1$$

### 허용 오차를 줄이면

0.1 을 0.01 로 바꾸면 같은 방법으로 $x$ 가 3 에서 $\frac{0.01}{2} = 0.005$ 보다 적게 떨어져 있을 때 $f(x)$ 는 5 에서 0.01 보다 적게 떨어진다. 0.001 도 마찬가지다.

$$
\begin{aligned}
|f(x) - 5| &< 0.01 && \text{if} \quad 0 < |x - 3| < 0.005 \\
|f(x) - 5| &< 0.001 && \text{if} \quad 0 < |x - 3| < 0.0005
\end{aligned}
$$

0.1, 0.01, 0.001 은 허용하는 오차 (error tolerance) 다.

> [!tip] 필기
> $$|f(x) - 5| < a \quad \text{if} \quad 0 < |x - 3| < \tfrac{1}{2}a$$

### 임의의 양수 ε

5 가 정확히 극한이려면 차이를 이 세 수보다 작게 만들 수 있는 것으로는 부족하고, ==어떤== 양수보다도 작게 만들 수 있어야 한다. 같은 방법으로 그렇게 할 수 있다. 임의의 양수를 $\varepsilon$ (epsilon) 이라 쓰면

$$
|f(x) - 5| < \varepsilon \quad \text{if} \quad 0 < |x - 3| < \delta = \frac{\varepsilon}{2} \tag{1}
$$

> [!tip] 필기
> $\varepsilon$ 은 ==임의의== 양수, $\delta$ 는 ==반드시 epsilon 값에 의존==

(1) 은 $x$ 를 3 에서 $\frac{\varepsilon}{2}$ 안으로 ($x \neq 3$) 제한하면 $f(x)$ 를 5 에서 임의의 거리 $\varepsilon$ 안으로 만들 수 있다는 뜻이다. 부등식으로 쓰면 $3 - \delta < x < 3 + \delta$ ($x \neq 3$) 이면 $5 - \varepsilon < f(x) < 5 + \varepsilon$ 이다.

> [!tip] 필기
> $3 - \delta < x < 3 + \delta \iff |x - 3| < \delta$
>
> $5 - \varepsilon < f(x) < 5 + \varepsilon \iff |f(x) - 5| < \varepsilon$

## 극한의 정확한 정의

> [!note] Def) Precise Definition of a Limit
> $f$ 가 $a$ 를 포함하는 열린 구간에서 ($a$ 자신은 빼도 된다) 정의된 함수라 하자. ==모든== $\varepsilon > 0$ 에 대해 어떤 $\delta > 0$ 이 있어서
> $$\text{if} \quad 0 < |x - a| < \delta \quad \text{then} \quad |f(x) - L| < \varepsilon$$
> 이면, ==$x$ 가 $a$ 에 다가갈 때 $f(x)$ 의 극한은 $L$== 이라 하고 $\lim_{x \to a} f(x) = L$ 로 쓴다.

### 구간으로 다시 쓰기

- $|x - a| < \delta$ 는 $-\delta < x - a < \delta$, 곧 ==$a - \delta < x < a + \delta$== 와 같다.
- ==$0 < |x - a|$== 는 ==$x - a \neq 0$==, 곧 $x \neq a$ 와 같다.
- $|f(x) - L| < \varepsilon$ 은 ==$L - \varepsilon < f(x) < L + \varepsilon$== 과 같다.

따라서 $\lim_{x \to a} f(x) = L$ 은 다음과 같다 : 모든 $\varepsilon > 0$ 에 대해 ($\varepsilon$ 이 아무리 작아도) 어떤 $\delta > 0$ 을 찾을 수 있어서, $x$ 가 열린 구간 $(a - \delta, a + \delta)$ 에 있고 $x \neq a$ 이면 $f(x)$ 는 열린 구간 $(L - \varepsilon, L + \varepsilon)$ 에 있다.

> [!tip] 필기
> $f$ 가 $(a - \delta, a + \delta)$ 를 $(L - \varepsilon, L + \varepsilon)$ 안으로 보낸다. 왼쪽 구간은 $a$ 에서 양쪽으로 $\delta$, 오른쪽 구간은 $L$ 에서 양쪽으로 $\varepsilon$.

곧 $L$ 둘레에 아무리 작은 구간 $(L - \varepsilon, L + \varepsilon)$ 을 주어도, $f$ 가 ($a$ 를 빼고) 모든 점을 그 안으로 보내는 $a$ 둘레의 구간 $(a - \delta, a + \delta)$ 를 찾을 수 있다.

### 그래프로 보기

$\varepsilon > 0$ 이 주어지면 가로선 $y = L + \varepsilon$, $y = L - \varepsilon$ 과 $f$ 의 그래프를 그린다. $\lim_{x \to a} f(x) = L$ 이면 ==어떤 $\delta > 0$ 을 찾을 수 있어서==, $x$ 를 $(a - \delta, a + \delta)$ 로 제한하고 $x \neq a$ 로 두면 곡선 $y = f(x)$ 가 두 가로선 사이에 놓인다. 그런 $\delta$ 를 찾았다면 그보다 작은 $\delta$ 도 모두 된다.

> [!tip] 필기
> Q. prove that $\lim_{x \to 1} (x^2 + x + 1) = 3$
>
> A.
>
> 1. epsilon 찾기 ($y$)
> 2. graph 그려서 구간 표현
> 3. graph 에서 delta 찾기 ($x$)
> 4. 구간 표현 후 증명

## Example 1 : 그래프로 δ 찾기

$f(x) = x^3 - 5x + 6$ 은 다항식이므로 ==$\lim_{x \to 1} f(x) = f(1) = 1^3 - 5(1) + 6 = 2$== 다. 그래프를 써서, $x$ 가 1 에서 $\delta$ 안에 있으면 $y$ 가 2 에서 0.2 안에 있게 하는 ==$\delta$ 를 찾는다==.

$$
\text{if} \quad |x - 1| < \delta \quad \text{then} \quad |(x^3 - 5x + 6) - 2| < 0.2
$$

> [!tip] 필기
> $\delta$ = ?

곧 $a = 1$, $L = 2$ 일 때 정의의 $\varepsilon = 0.2$ 에 맞는 $\delta$ 를 찾는 문제다.

부등식을 풀어 쓰면

$$
|(x^3 - 5x + 6) - 2| < 0.2 \iff -0.2 < (x^3 - 5x + 6) - 2 < 0.2 \iff 1.8 < x^3 - 5x + 6 < 2.2
$$

따라서 곡선 $y = x^3 - 5x + 6$ 이 가로선 $y = 1.8$ 과 $y = 2.2$ 사이에 있는 $x$ 를 찾으면 된다. 점 $(1, 2)$ 근처에서 세 그래프를 그려 보면, $y = 2.2$ 와 만나는 점의 $x$ 좌표는 ==약 0.911==, $y = 1.8$ 과 만나는 점은 ==$x \approx 1.124$== 다. 안전하게 1 쪽으로 반올림하면

$$
\text{if} \quad 0.92 < x < 1.12 \quad \text{then} \quad 1.8 < x^3 - 5x + 6 < 2.2
$$

==구간 $(0.92, 1.12)$ 는 $x = 1$ 에 대해 대칭이 아니다.== 1 에서 왼쪽 끝까지는 $1 - 0.92 = 0.08$, 오른쪽 끝까지는 0.12 다.

> [!tip] 필기
> 수직선 : 0.911 · 0.92 · 1 · 1.12 · 1.124. 1 에서 0.92 까지 0.08, 1.12 까지 0.12.

둘 중 작은 수를 골라 $\delta = 0.08$ 로 두면 거리로 쓸 수 있다.

$$
\text{if} \quad |x - 1| < 0.08 \quad \text{then} \quad |(x^3 - 5x + 6) - 2| < 0.2
$$

$x$ 를 1 에서 0.08 안에 두면 $f(x)$ 를 2 에서 0.2 안에 둘 수 있다는 뜻이다. $\delta = 0.08$ 을 골랐지만 더 작은 양수 $\delta$ 도 모두 된다.

```viz epsilon-delta
caption: ε 를 줄이면 δ 도 따라 줄어든다 (Example 1 은 구간이 비대칭이라 짧은 쪽이 δ)
```

## Example 2 : ε - δ 증명

$\lim_{x \to 3} (4x - 5) = 7$ 을 증명한다.

### 1. 예비 계산 (δ 값 추측하기)

> [!tip] 필기
> Preliminary analysis = ==예비 계산==

$\varepsilon$ 을 주어진 양수라 하자. 다음을 만족하는 $\delta$ 를 찾고 싶다.

$$
\text{if} \quad 0 < |x - 3| < \delta \quad \text{then} \quad |(4x - 5) - 7| < \varepsilon
$$

그런데 $|(4x - 5) - 7| = |4x - 12| = |4(x - 3)| = 4|x - 3|$ 이다.

> [!tip] 필기
> $4|x - 3| < \varepsilon \;\Rightarrow\; |x - 3| < \frac{\varepsilon}{4}$

그러므로 $0 < |x - 3| < \delta$ 이면 $4|x - 3| < \varepsilon$, 곧 $|x - 3| < \frac{\varepsilon}{4}$ 가 되게 하는 $\delta$ 가 필요하다. 이로부터 ==$\delta = \frac{\varepsilon}{4}$== 로 고르면 된다고 짐작한다 (여기까지가 예비 계산).

### 2. 증명 (이 δ 가 되는지 보이기)

$\varepsilon > 0$ 이 주어지면 $\delta = \frac{\varepsilon}{4}$ 로 고른다. $0 < |x - 3| < \delta$ 이면

$$
|(4x - 5) - 7| = |4x - 12| = 4|x - 3| < 4\delta = 4 \left( \frac{\varepsilon}{4} \right) = \varepsilon
$$

따라서

$$
\text{if} \quad 0 < |x - 3| < \delta \quad \text{then} \quad |(4x - 5) - 7| < \varepsilon
$$

> [!tip] 필기
> 위 줄 ↳ ==극한의 정의==

극한의 정의에 따라 $\lim_{x \to 3} (4x - 5) = 7$ 이다. 그래프로는 직선 $y = 4x - 5$ 에서 $x$ 를 $(3 - \delta, 3 + \delta)$ 에 두면 $y$ 가 $(7 - \varepsilon, 7 + \varepsilon)$ 에 들어가는 모양이다.
