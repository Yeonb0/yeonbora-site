---
title: '[미적분] 4.4 부정형과 로피탈 법칙'
field: computer
context: course
course: 미적분학I
topic: calculus
series: 미적분학I
step: 5
source: goodnotes
date: 2024-03-29
tags: [calculus]
review: approved
scans:
  - raw:goodnotes/calculus-4-4/p01.jpg
  - raw:goodnotes/calculus-4-4/p02.jpg
  - raw:goodnotes/calculus-4-4/p03.jpg
  - raw:goodnotes/calculus-4-4/p04.jpg
  - raw:goodnotes/calculus-4-4/p05.jpg
  - raw:goodnotes/calculus-4-4/p06.jpg
  - raw:goodnotes/calculus-4-4/p07.jpg
  - raw:goodnotes/calculus-4-4/p08.jpg
  - raw:goodnotes/calculus-4-4/p10.jpg
  - raw:goodnotes/calculus-4-4/p11.jpg
  - raw:goodnotes/calculus-4-4/p12.jpg
  - raw:goodnotes/calculus-4-4/p13.jpg
  - raw:goodnotes/calculus-4-4/p14.jpg
  - raw:goodnotes/calculus-4-4/p15.jpg
  - goodnotes/calculus-4-4/p16.jpg
  - raw:goodnotes/calculus-4-4/p17.jpg
  - raw:goodnotes/calculus-4-4/p18.jpg
  - raw:goodnotes/calculus-4-4/p19.jpg
  - raw:goodnotes/calculus-4-4/p20.jpg
  - raw:goodnotes/calculus-4-4/p21.jpg
  - raw:goodnotes/calculus-4-4/p23.jpg
  - raw:goodnotes/calculus-4-4/p24.jpg
  - raw:goodnotes/calculus-4-4/p25.jpg
  - raw:goodnotes/calculus-4-4/p26.jpg
  - raw:goodnotes/calculus-4-4/p27.jpg
  - raw:goodnotes/calculus-4-4/p28.jpg
  - raw:goodnotes/calculus-4-4/p29.jpg
  - raw:goodnotes/calculus-4-4/p30.jpg
  - goodnotes/calculus-4-4/p31.jpg
---

> [!tip] 필기
> 4.2 Quiz I
>
> ==로피탈 정리== (정리 X 규칙 O)

로피탈 법칙은 프랑스 귀족 ==로피탈 후작 (Marquis de l'Hospital, 1661 - 1704)== 의 이름을 땄지만, 실제로 찾아낸 사람은 스위스 수학자 ==요한 베르누이 (John Bernoulli, 1667 - 1748)== 다. 이름은 ==l'Hôpital== 로도 쓴다.

## 부정형과 로피탈 법칙

함수 $F(x) = \dfrac{\ln x}{x - 1}$ 은 $x = 1$ 에서 정의되지 않지만, ==$x$ 가 1 근처일 때 $F$ 가 어떻게 움직이는지== 알아야 한다고 하자. 특히 다음 극한값을 알고 싶다.

$$
\lim_{x \to 1} \frac{\ln x}{x - 1} \tag{1}
$$

> [!tip] 필기
> $\sim \dfrac{0}{0}$

## 부정형 (Types $\frac{0}{0}$, $\frac{\infty}{\infty}$)

> [!tip] 필기
> $\dfrac{1}{\infty} = 0$

> [!note] Def) 0/0 꼴 부정형
> $x \to a$ 일 때 $f(x) \to 0$ 이고 $g(x) \to 0$ 이면 극한
> $$\lim_{x \to a} \frac{f(x)}{g(x)}$$
> 은 있을 수도 없을 수도 있다. 이런 극한을 ==$\frac{0}{0}$ 꼴 부정형 (indeterminate form of type $\frac{0}{0}$)== 이라 한다.

유리함수는 공통인수를 지워 구할 수 있다.

$$
\lim_{x \to 1} \frac{x^2 - x}{x^2 - 1} = \lim_{x \to 1} \frac{x(x - 1)}{(x + 1)(x - 1)} = \lim_{x \to 1} \frac{x}{x + 1} = \frac{1}{2}
$$

==$\lim_{x \to 0} \frac{\sin x}{x} = 1$== 은 기하학적 논증 (P.195) 으로 보였다.

> [!tip] 필기
> 단위원에서 $\frac{1}{2}\cos\theta \cdot \sin\theta \leq \frac{1}{2}\theta \leq \frac{1}{2}\tan\theta$

> [!note] Def) ∞/∞ 꼴 부정형
> $f(x) \to \infty$ (또는 $-\infty$) 이고 $g(x) \to \infty$ (또는 $-\infty$) 이면 극한은 있을 수도 없을 수도 있고, 이것을 ==$\frac{\infty}{\infty}$ 꼴 부정형== 이라 한다.

이런 극한은 유리함수 같은 몇몇 함수에서는 분모에 나오는 $x$ 의 가장 높은 거듭제곱으로 분자 · 분모를 나누어 구한다.

$$
\lim_{x \to \infty} \frac{x^2 - 1}{2x^2 + 1} = \lim_{x \to \infty} \frac{1 - \frac{1}{x^2}}{2 + \frac{1}{x^2}} = \frac{1 - 0}{2 + 0} = \frac{1}{2}
$$

## 로피탈 법칙 (L'Hospital's Rule)

> [!note] Def) L'Hospital's Rule
> $f$ 와 $g$ 가 ==미분 가능== 하고, $a$ 를 포함하는 열린 구간 $I$ 에서 ==$g'(x) \neq 0$== 이라 하자 (==$a$ 에서는 아니어도 된다==). 그리고
> $$\lim_{x \to a} f(x) = 0 \ \text{and}\ \lim_{x \to a} g(x) = 0 \qquad \text{또는} \qquad \lim_{x \to a} f(x) = \pm\infty \ \text{and}\ \lim_{x \to a} g(x) = \pm\infty$$
> 이라 하자 (곧 ==$\frac{0}{0}$ 또는 $\frac{\infty}{\infty}$ 꼴 부정형==). 그러면
> $$\lim_{x \to a} \frac{f(x)}{g(x)} = \lim_{x \to a} \frac{f'(x)}{g'(x)}$$
> ==단, 오른쪽 극한이 있을 때 (또는 $\infty$ 나 $-\infty$ 일 때)== 다.

> [!tip] 필기
> 극한이 존재한다면. ==important!==

**Note 1.** 로피탈 법칙은 함수의 몫의 극한이 도함수의 몫의 극한과 같다는 것이고, 주어진 조건이 맞을 때만 그렇다. ==로피탈 법칙을 쓰기 전에 $f$ 와 $g$ 의 극한에 대한 조건을 확인하는 것이 특히 중요하다.==

**Note 2.** ==로피탈 법칙은 한쪽 극한과 무한대 · 음의 무한대에서의 극한에도 성립한다.== 곧 "$x \to a$" 를 $x \to a^+$, $x \to a^-$, $x \to \infty$, $x \to -\infty$ 로 바꿔도 된다.

**Note 3.** $f(a) = g(a) = 0$ 이고 $f'$, $g'$ 이 연속이며 $g'(a) \neq 0$ 인 특별한 경우에는 왜 성립하는지 쉽게 보인다. 도함수 정의의 다른 꼴을 쓰면

$$
\lim_{x \to a} \frac{f'(x)}{g'(x)} = \frac{f'(a)}{g'(a)} = \frac{\lim_{x \to a} \frac{f(x) - f(a)}{x - a}}{\lim_{x \to a} \frac{g(x) - g(a)}{x - a}} = \lim_{x \to a} \frac{f(x) - f(a)}{g(x) - g(a)} = \lim_{x \to a} \frac{f(x)}{g(x)}
$$

(마지막 등호는 $f(a) = g(a) = 0$ 이므로). 일반적인 경우의 증명은 더 어렵다 (Appendix F).

> [!tip] 필기
> → 증명 불가

```viz lhospital-slopes
caption: x 를 1 쪽으로 움직이며 f(x) / g(x) 와 f′(x) / g′(x) 를 견준다
```

### Example 1

$\lim_{x \to 1} \dfrac{\ln x}{x - 1}$ 을 구한다.

$\lim_{x \to 1} \ln x = \ln 1 = 0$ 이고 $\lim_{x \to 1}(x - 1) = 0$ 이므로 이 극한은 $\frac{0}{0}$ 꼴 부정형이다.

> [!tip] 필기
> ==Important!==

로피탈 법칙을 쓰면

$$
\lim_{x \to 1} \frac{\ln x}{x - 1} = \lim_{x \to 1} \frac{\frac{d}{dx}(\ln x)}{\frac{d}{dx}(x - 1)} = \lim_{x \to 1} \frac{1/x}{1} = \lim_{x \to 1} \frac{1}{x} = 1
$$

> [!tip] 필기
> $\lim_{x \to 1} \frac{1}{x}$ 는 극한이 존재하니 → 이 값이 1!

### Example

> [!tip] 필기
> Find $\displaystyle\lim_{x \to 0} \frac{\tan x - x}{x^3}$
>
> Sol) Note that $\lim_{x \to 0}[\tan x - x] = 0$. It is an indeterminate form of type $\frac{0}{0}$.
>
> (i) $\displaystyle\lim_{x \to 0} \frac{\tan x - x}{x^3} = \lim_{x \to 0} \frac{\sec^2 x - 1}{3x^2}$, if the (RHS) exists. (RHS : Right Hand Side, 우변)
>
> (ii) $\displaystyle\lim_{x \to 0} \frac{\sec^2 x - 1}{3x^2} = ?$ ← ==indeterminate form $\frac{0}{0}$==
>
> (iii)
>
> $$
> \begin{aligned}
> \lim_{x \to 0} \frac{\sec^2 x - 1}{3x^2} &= \lim_{x \to 0} \frac{2\sec x \cdot \sec x \tan x}{6x} \\
> &= \lim_{x \to 0} \sec^2 x \cdot \lim_{x \to 0} \frac{\tan x}{3x} \\
> &= 1 \cdot \frac{1}{3} && \left(\because \lim_{x \to 0} \frac{\tan x}{x} = 1\right)
> \end{aligned}
> $$

## 부정형 곱 (Type $0 \cdot \infty$)

> [!tip] 필기
> $0 \cdot \infty \sim 0 \cdot \dfrac{1}{0} \sim \dfrac{0}{0}$

곱 $fg$ 를 몫으로 바꿔 쓴다.

$$
fg = \frac{f}{1/g} \qquad \text{또는} \qquad fg = \frac{g}{1/f}
$$

그러면 주어진 극한이 $\frac{0}{0}$ 또는 $\frac{\infty}{\infty}$ 꼴이 되어 로피탈 법칙을 쓸 수 있다.

### Example 6

==$\lim_{x \to 0^+} x \ln x$== 를 구한다.

$x \to 0^+$ 일 때 첫째 인수 $x$ 는 0 으로, 둘째 인수 $\ln x$ 는 $-\infty$ 로 가므로 부정형이다.

> [!tip] 필기
> $\sim 0 \cdot (-\infty)$

$x = \frac{1}{1/x}$ 로 쓰면 $x \to 0^+$ 일 때 $\frac{1}{x} \to \infty$ 이므로 로피탈 법칙으로

$$
\lim_{x \to 0^+} x \ln x = \lim_{x \to 0^+} \frac{\ln x}{1/x} = \lim_{x \to 0^+} \frac{1/x}{-1/x^2} = \lim_{x \to 0^+} (-x) = 0
$$

> [!tip] 필기
> $\dfrac{\ln x}{1/x} \sim \dfrac{-\infty}{\infty}$

**Note.** 예제 6 은 $\lim_{x \to 0^+} x \ln x = \lim_{x \to 0^+} \frac{x}{1/\ln x}$ 로 쓸 수도 있다. 이것도 $\frac{0}{0}$ 꼴이지만 로피탈 법칙을 쓰면 ==처음보다 더 복잡한 식== 이 나온다. 부정형 곱을 바꿔 쓸 때는 대체로 더 간단한 극한이 되는 쪽을 고른다.

## 부정형 차 (Type $\infty - \infty$)

### Example 7

$\displaystyle\lim_{x \to 1^+} \left(\frac{1}{\ln x} - \frac{1}{x - 1}\right)$ 을 구한다.

> [!tip] 필기
> $\sim \infty - \infty$

$x \to 1^+$ 일 때 $\frac{1}{\ln x} \to \infty$, $\frac{1}{x - 1} \to \infty$ 이므로 $\infty - \infty$ 꼴 부정형이다. ==통분== 부터 한다.

$$
\lim_{x \to 1^+} \left(\frac{1}{\ln x} - \frac{1}{x - 1}\right) = \lim_{x \to 1^+} \frac{x - 1 - \ln x}{(x - 1)\ln x} \quad \sim \frac{0}{0}
$$

분자와 분모의 극한이 모두 0 이므로 로피탈 법칙을 쓴다.

$$
\lim_{x \to 1^+} \frac{x - 1 - \ln x}{(x - 1)\ln x} = \lim_{x \to 1^+} \frac{1 - \frac{1}{x}}{(x - 1) \cdot \frac{1}{x} + \ln x} = \lim_{x \to 1^+} \frac{x - 1}{x - 1 + x\ln x} \quad \sim \frac{0}{0}
$$

다시 $\frac{0}{0}$ 꼴이므로 ==로피탈 법칙을 한 번 더== 쓴다.

$$
\lim_{x \to 1^+} \frac{x - 1}{x - 1 + x\ln x} = \lim_{x \to 1^+} \frac{1}{1 + x \cdot \frac{1}{x} + \ln x} = \lim_{x \to 1^+} \frac{1}{2 + \ln x} = \frac{1}{2}
$$

## 부정형 거듭제곱 (Types $0^0$, $\infty^0$, $1^\infty$)

> [!tip] 필기
> $\displaystyle\lim_{x \to a} [f(x)]^{g(x)}$

극한 $\lim_{x \to a} [f(x)]^{g(x)}$ 에서 여러 부정형이 나온다.

| $\lim_{x \to a} f(x)$ | $\lim_{x \to a} g(x)$ | 꼴 |
|---|---|---|
| 0 | 0 | $0^0$ |
| $\infty$ | 0 | $\infty^0$ |
| 1 | $\pm\infty$ | $1^\infty$ |

세 경우 모두 ==자연로그를 취하거나==

$$
y = [f(x)]^{g(x)} \quad \text{이면} \quad \ln y = g(x) \ln f(x)
$$

지수함수로 바꿔 써서 다룬다.

$$
[f(x)]^{g(x)} = e^{g(x) \ln f(x)}
$$

> [!tip] 필기
> $a^b = e^{b \ln a}$

어느 방법이든 $0 \cdot \infty$ 꼴인 부정형 곱 $g(x) \ln f(x)$ 가 나온다.

### Example 9

==$\lim_{x \to 0^+} (1 + \sin 4x)^{\cot x}$== 를 구한다.

> [!tip] 필기
> $\sim 1^\infty$

$x \to 0^+$ 일 때 $1 + \sin 4x \to 1$, $\cot x \to \infty$ 이므로 $1^\infty$ 꼴이다. $y = (1 + \sin 4x)^{\cot x}$ 로 두면

$$
\ln y = \ln\left[(1 + \sin 4x)^{\cot x}\right] = \cot x \ln(1 + \sin 4x) = \frac{\ln(1 + \sin 4x)}{\tan x} \quad \sim \frac{0}{0}
$$

로피탈 법칙으로

$$
\lim_{x \to 0^+} \ln y = \lim_{x \to 0^+} \frac{\ln(1 + \sin 4x)}{\tan x} = \lim_{x \to 0^+} \frac{\frac{4\cos 4x}{1 + \sin 4x}}{\sec^2 x} = 4
$$

지금까지 구한 것은 $\ln y$ 의 극한이고, 원하는 것은 $y$ 의 극한이다. ==$y = e^{\ln y}$== 를 쓰면

$$
\lim_{x \to 0^+} (1 + \sin 4x)^{\cot x} = \lim_{x \to 0^+} y = \lim_{x \to 0^+} e^{\ln y} = e^4
$$

### Example 10

> [!tip] 필기
> Example 10. $\displaystyle\lim_{x \to 0^+} x^x = ?$ $\sim$ ==$0^0$==
>
> Note : $x^x = e^{x \ln x}$
>
> $$\lim_{x \to 0^+} x \ln x = \lim_{x \to 0^+} \frac{\ln x}{(1/x)} = \lim_{x \to 0^+} \frac{1/x}{-1/x^2} = \lim_{x \to 0^+} (-x) = 0$$
>
> $$\therefore \lim_{x \to 0^+} x^x = e^{\lim x \ln x} = e^0 = 1. \ \square$$
