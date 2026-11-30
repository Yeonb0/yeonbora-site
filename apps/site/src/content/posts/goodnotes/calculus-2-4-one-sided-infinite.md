---
title: '[미적분] 2.4 한쪽 극한 · 극한 법칙 · 무한 극한의 정확한 정의'
field: computer
context: course
course: 미적분학I
topic: calculus
series: 미적분학I
step: 2
source: goodnotes
date: 2024-03-20
tags: [calculus]
review: approved
scans:
  - raw:goodnotes/calculus-2-4/p28.jpg
  - raw:goodnotes/calculus-2-4/p29.jpg
  - raw:goodnotes/calculus-2-4/p30.jpg
  - raw:goodnotes/calculus-2-4/p31.jpg
  - raw:goodnotes/calculus-2-4/p32.jpg
  - raw:goodnotes/calculus-2-4/p33.jpg
  - raw:goodnotes/calculus-2-4/p34.jpg
  - raw:goodnotes/calculus-2-4/p35.jpg
  - raw:goodnotes/calculus-2-4/p36.jpg
  - raw:goodnotes/calculus-2-4/p37.jpg
  - raw:goodnotes/calculus-2-4/p38.jpg
  - raw:goodnotes/calculus-2-4/p39.jpg
  - raw:goodnotes/calculus-2-4/p40.jpg
---

## 한쪽 극한 (One-Sided Limits)

> [!tip] 필기
> 수직선 $1 - \delta$, $1$, $1 + \delta$ : 왼쪽 구간이 ==좌극한==, 오른쪽 구간이 ==우극한==

직관적으로 정의했던 한쪽 극한도 정확하게 다시 쓸 수 있다.

> [!note] Def) Precise Definition of Left-Hand Limit
> 모든 $\varepsilon > 0$ 에 대해 어떤 $\delta > 0$ 이 있어서
> $$\text{if} \quad a - \delta < x < a \quad \text{then} \quad |f(x) - L| < \varepsilon$$
> 이면 $\lim_{x \to a^-} f(x) = L$ 이다.

> [!tip] 필기
> 수직선에서 $a - \delta$ 부터 $a$ 까지만 칠함 ($a$ 와 $a + \delta$ 사이는 보지 않는다)

> [!note] Def) Precise Definition of Right-Hand Limit
> 모든 $\varepsilon > 0$ 에 대해 어떤 $\delta > 0$ 이 있어서
> $$\text{if} \quad a < x < a + \delta \quad \text{then} \quad |f(x) - L| < \varepsilon$$
> 이면 $\lim_{x \to a^+} f(x) = L$ 이다.

### Example 4

우극한의 정의로 $\lim_{x \to 0^+} \sqrt{x} = 0$ 을 증명한다.

> [!tip] 필기
> $y = \sqrt{x}$ 그래프 : 원점에서 시작해 오른쪽으로 완만해지는 곡선

**1. δ 값 추측하기.** $\varepsilon$ 을 주어진 양수라 하자. $a = 0$, $L = 0$ 이므로 다음을 만족하는 $\delta$ 를 찾는다.

$$
\text{if} \quad 0 < x < \delta \quad \text{then} \quad |\sqrt{x} - 0| < \varepsilon
$$

곧 $0 < x < \delta$ 이면 $\sqrt{x} < \varepsilon$ 이어야 한다. 양변을 제곱하면 $0 < x < \delta$ 이면 $x < \varepsilon^2$ 이어야 하므로 $\delta = \varepsilon^2$ 로 고르면 된다고 짐작한다.

> [!tip] 필기
> $\delta = \varepsilon^2$ : ==delta & epsilon 관계 찾기 (예비 계산)==

**2. 이 δ 가 되는지 보이기.** $\varepsilon > 0$ 이 주어지면 $\delta = \varepsilon^2$ 로 둔다. $0 < x < \delta$ 이면

$$
\sqrt{x} < \sqrt{\delta} = \sqrt{\varepsilon^2} = \varepsilon
$$

이므로 $|\sqrt{x} - 0| < \varepsilon$ 이다. 우극한의 정의에 따라 $\lim_{x \to 0^+} \sqrt{x} = 0$ 이다.

```viz sqrt-delta
caption: Example 4 계산을 한 줄씩 : √x < ε 를 제곱해 δ = ε² 를 고르고, 띠 안의 곡선이 ε 아래에 있음을 본다
```

## 극한 법칙 (The Limit Laws)

$\lim_{x \to a} f(x) = L$ 과 $\lim_{x \to a} g(x) = M$ 이 모두 있으면

$$
\lim_{x \to a} [f(x) + g(x)] = L + M
$$

$c$ 가 상수이고 $\lim_{x \to a} f(x)$, $\lim_{x \to a} g(x)$ 가 있을 때 다섯 법칙은 다음과 같다.

| 법칙 | 식 | 말로 |
|---|---|---|
| Sum Law | $\lim [f(x) + g(x)] = \lim f(x) + \lim g(x)$ | 합의 극한은 극한의 합 |
| Difference Law | $\lim [f(x) - g(x)] = \lim f(x) - \lim g(x)$ | 차의 극한은 극한의 차 |
| Constant Multiple Law | $\lim [c f(x)] = c \lim f(x)$ | 상수배의 극한은 극한의 상수배 |
| Product Law | $\lim [f(x) g(x)] = \lim f(x) \cdot \lim g(x)$ | 곱의 극한은 극한의 곱 |
| Quotient Law | $\lim \frac{f(x)}{g(x)} = \frac{\lim f(x)}{\lim g(x)}$ (단 $\lim g(x) \neq 0$) | 몫의 극한은 극한의 몫 (분모의 극한이 0 이 아닐 때) |

(표의 $\lim$ 은 모두 $x \to a$)

## 무한 극한 (Infinite Limits)

> [!tip] 필기
> Infinite = ==무한대==

무한 극한도 정확하게 정의할 수 있다.

> [!note] Def) Precise Definition of an Infinite Limit
> $f$ 가 $a$ 를 포함하는 열린 구간에서 ($a$ 자신은 빼도 된다) 정의된 함수라 하자. 모든 양수 $M$ 에 대해 어떤 양수 $\delta$ 가 있어서
> $$\text{if} \quad 0 < |x - a| < \delta \quad \text{then} \quad f(x) > M$$
> 이면 $\lim_{x \to a} f(x) = \infty$ 다.

> [!tip] 필기
> $f$ 가 $a$ 둘레 구간 (양쪽으로 $\delta$) 을 $M$ 보다 큰 쪽 ($M$ 에서 오른쪽 끝까지) 으로 보낸다.

$x$ 를 $a$ 에 충분히 가깝게 ($\delta$ 안, $x \neq a$) 두면 $f(x)$ 를 주어진 어떤 수 $M$ 보다도 크게 만들 수 있다는 뜻이다. 이때 $\delta$ 는 $M$ 에 따라 정해진다. 그래프로는 가로선 ==$y = M$== 을 아무리 높게 그어도, $a - \delta < x < a + \delta$ ($x \neq a$) 에서 곡선이 그 선보다 위에 있다.

### Example 5

무한 극한의 정의로 $\lim_{x \to 0} \frac{1}{x^2} = \infty$ 를 증명한다.

$M$ 을 주어진 양수라 하자. 다음을 만족하는 $\delta$ 를 찾는다.

$$
\text{if} \quad 0 < |x| < \delta \quad \text{then} \quad \frac{1}{x^2} > M
$$

> [!tip] 필기
> 여기서 $M$ 은 ==epsilon 대신==

그런데

$$
\frac{1}{x^2} > M \iff x^2 < \frac{1}{M} \iff \sqrt{x^2} < \sqrt{\frac{1}{M}} \iff |x| < \frac{1}{\sqrt{M}}
$$

이므로 $\delta = \frac{1}{\sqrt{M}}$ 로 고르면, $0 < |x| < \delta = \frac{1}{\sqrt{M}}$ 일 때 $\frac{1}{x^2} > M$ 이다. 따라서 $x \to 0$ 일 때 $\frac{1}{x^2} \to \infty$ 다.

```viz infinite-delta
caption: Example 5 계산을 한 줄씩 : 1/x² > M ⇔ |x| < 1/√M, M 을 올리면 δ = 1/√M 이 줄어든다
```

### 음의 무한대

> [!note] Def) Definition 7
> $f$ 가 $a$ 를 포함하는 열린 구간에서 ($a$ 자신은 빼도 된다) 정의된 함수라 하자. ==모든 음수 $N$== 에 대해 어떤 양수 $\delta$ 가 있어서
> $$\text{if} \quad 0 < |x - a| < \delta \quad \text{then} \quad f(x) < N$$
> 이면 $\lim_{x \to a} f(x) = -\infty$ 다.

> [!tip] 필기
> $$\forall M > 0, \quad 0 < |x - a| < \delta \;\Rightarrow\; f(x) < -M$$
>
> 수직선에서 $-M$ 보다 왼쪽으로 보낸다.
