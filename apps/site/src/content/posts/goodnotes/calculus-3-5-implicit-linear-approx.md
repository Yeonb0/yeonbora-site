---
title: '[미적분] 3.5 음함수 미분 · 3.10 선형 근사와 미분소'
field: computer
context: course
course: 미적분학I
topic: calculus
series: 미적분학I
step: 3
source: goodnotes
date: 2024-03-23
tags: [calculus]
review: approved
scans:
  - raw:goodnotes/calculus-3-5/p02.jpg
  - raw:goodnotes/calculus-3-5/p04.jpg
  - raw:goodnotes/calculus-3-5/p05.jpg
  - raw:goodnotes/calculus-3-5/p06.jpg
  - raw:goodnotes/calculus-3-5/p07.jpg
  - raw:goodnotes/calculus-3-5/p08.jpg
  - raw:goodnotes/calculus-3-5/p10.jpg
  - raw:goodnotes/calculus-3-5/p11.jpg
  - raw:goodnotes/calculus-3-5/p12.jpg
  - raw:goodnotes/calculus-3-5/p13.jpg
  - raw:goodnotes/calculus-3-5/p14.jpg
  - raw:goodnotes/calculus-3-5/p15.jpg
  - raw:goodnotes/calculus-3-5/p16.jpg
  - raw:goodnotes/calculus-3-5/p17.jpg
  - raw:goodnotes/calculus-3-5/p18.jpg
  - goodnotes/calculus-3-5/p19.jpg
  - raw:goodnotes/calculus-3-5/p20.jpg
  - raw:goodnotes/calculus-3-5/p22.jpg
  - raw:goodnotes/calculus-3-5/p23.jpg
  - raw:goodnotes/calculus-3-5/p24.jpg
  - raw:goodnotes/calculus-3-5/p25.jpg
  - raw:goodnotes/calculus-3-5/p26.jpg
  - raw:goodnotes/calculus-3-5/p27.jpg
  - raw:goodnotes/calculus-3-5/p28.jpg
  - raw:goodnotes/calculus-3-5/p29.jpg
  - raw:goodnotes/calculus-3-5/p30.jpg
  - raw:goodnotes/calculus-3-5/p31.jpg
  - raw:goodnotes/calculus-3-5/p32.jpg
  - raw:goodnotes/calculus-3-5/p33.jpg
  - raw:goodnotes/calculus-3-5/p35.jpg
  - raw:goodnotes/calculus-3-5/p36.jpg
  - raw:goodnotes/calculus-3-5/p37.jpg
  - raw:goodnotes/calculus-3-5/p38.jpg
  - raw:goodnotes/calculus-3-5/p39.jpg
  - raw:goodnotes/calculus-3-5/p40.jpg
  - raw:goodnotes/calculus-3-5/p42.jpg
  - raw:goodnotes/calculus-3-5/p43.jpg
  - raw:goodnotes/calculus-3-5/p44.jpg
  - raw:goodnotes/calculus-3-5/p45.jpg
---

## 3.5 음함수 미분 (Implicit Differentiation)

> [!tip] 필기
> cf. Implicit Function : 음함수, explicit : 양함수 (X)
>
> 양함수는 다른 의미가 있어 사용 X

### 음함수로 정의된 함수

지금까지 본 함수는 $y = \sqrt{x^3 + 1}$, $y = x \sin x$ 처럼, 곧 $y = f(x)$ 꼴로 한 변수를 다른 변수로 ==드러내어 (explicitly)== 쓸 수 있었다.

> [!tip] 필기
> $y$ 와 $x$ 가 구분되어 있음.

어떤 함수는 $x$ 와 $y$ 사이의 관계식으로 ==숨어서 (implicitly)== 정해진다.

$$
\begin{aligned}
&x^2 + y^2 = 25 && (1) \\
&x^3 + y^3 = 6xy && (2)
\end{aligned}
$$

> [!tip] 필기
> implicitly function : $x$ 로도, $y$ 로도 쓸 수 있음. $y = ?$

==어떤 경우에는== 이런 식을 $y$ 에 대해 풀어 $x$ 의 함수 하나 (또는 여러 개) 로 나타낼 수 있다. (1) 을 풀면 $y = \pm\sqrt{25 - x^2}$ 이므로 (1) 이 정하는 함수 중 둘은

$$
f(x) = \sqrt{25 - x^2}, \qquad g(x) = -\sqrt{25 - x^2}
$$

이고, $f$ 는 원 $x^2 + y^2 = 25$ 의 위쪽 반원, $g$ 는 아래쪽 반원이다.

> [!tip] 필기
> explicit (부분적 표현만 가능)
>
> 원을 왼쪽 · 오른쪽 반원으로 나누면 $x = \sqrt{25 - y^2}$, $x = -\sqrt{25 - y^2}$

==(2) 는 손으로 $y$ 에 대해 풀기 쉽지 않다== (계산기를 써도 식이 매우 복잡해진다). 그래도 (2) 는 ==데카르트의 엽선 (folium of Descartes)== 이라는 곡선의 방정식이고, $y$ 를 $x$ 의 함수 여러 개로 숨어서 정한다. 엽선에서 세 함수를 떼어 낼 수 있는데, $f$ 가 (2) 로 정해진 함수라는 말은

$$
x^3 + [f(x)]^3 = 6x f(x)
$$

가 $f$ 의 정의역의 모든 $x$ 에서 성립한다는 뜻이다.

> [!tip] 필기
> 엽선 (葉線) : feuille (F, France) 데카르트
>
> Les Feuilles Mortes, Y. Montand
>
> ==Note : Implicit Function Thm==
>
> 떼어 낸 세 그래프는 각각 $y = f(x)$

```viz folium-split
caption: 엽선 x³ + y³ = 6xy 에서 y 를 x 의 함수로 정하는 조각 셋을 하나씩 떼어 본다
```

### 음함수 미분법

==$y$ 를 $x$ 에 대해 풀지 않아도== $y$ 의 도함수를 구할 수 있다. 식의 양변을 $x$ 에 대해 미분한 다음, 나온 식을 $\frac{dy}{dx}$ 에 대해 풀면 된다. 이것이 음함수 미분법이다. 이 절에서는 ==주어진 식이 $y$ 를 $x$ 의 미분 가능한 함수로 숨어서 정한다고 가정== 한다.

### Example 1 : 원의 접선

$x^2 + y^2 = 25$ 일 때 $\frac{dy}{dx}$ 를 구하고, 점 $(3, 4)$ 에서 원의 ==접선== 의 방정식을 구한다.

**풀이 1.** 양변을 $x$ 에 대해 미분한다.

$$
\frac{d}{dx}(x^2) + \frac{d}{dx}(y^2) = 0
$$

$y$ 는 $x$ 의 함수이므로 연쇄 법칙으로

$$
\frac{d}{dx}(y^2) = \frac{d}{dy}(y^2) \frac{dy}{dx} = 2y \frac{dy}{dx}
$$

> [!tip] 필기
> $$\frac{d}{dx}\{f(x)\}^2 = 2f(x) \cdot f'(x) = 2y \cdot \frac{dy}{dx}$$
>
> Recall : 원 $x^2 + y^2 = r^2$ 위의 점 $(x_1, y_1)$ 에서 접선은 $x_1 x + y_1 y = r^2$

따라서 $2x + 2y \frac{dy}{dx} = 0$ 이고, 이것을 풀면

$$
\frac{dy}{dx} = -\frac{x}{y} \qquad (y \neq 0)
$$

> [!tip] 필기
> $y = 0$ 인 두 점 ($x$ 축 위) 에서는 접선이 세로선

점 $(3, 4)$ 에서 $\frac{dy}{dx} = -\frac{3}{4}$ 이므로 접선은

$$
y - 4 = -\frac{3}{4}(x - 3) \quad \text{곧} \quad 3x + 4y = 25
$$

**풀이 2.** $y = \pm\sqrt{25 - x^2}$ 에서 점 $(3, 4)$ 는 ==위쪽 반원 $y = \sqrt{25 - x^2}$== 위에 있으므로 $f(x) = \sqrt{25 - x^2}$ 를 연쇄 법칙으로 미분한다.

$$
f'(x) = \frac{1}{2}(25 - x^2)^{-1/2} (-2x) = -\frac{x}{\sqrt{25 - x^2}}, \qquad f'(3) = -\frac{3}{\sqrt{25 - 9}} = -\frac{3}{4}
$$

풀이 1 과 같은 접선 $3x + 4y = 25$ 가 나온다.

### 음함수의 이계도함수

> [!tip] 필기
> 이계도함수 : $y''$ or $\dfrac{d^2 y}{dx^2} = \dfrac{d}{dx}\left(\dfrac{d}{dx} y\right)$
>
> derivative 도함수 : $\dfrac{d^2}{dx^2} f(x) = y''$

### Example 4

$x^4 + y^4 = 16$ 일 때 $y''$ 을 구한다.

$x$ 에 대해 음함수 미분하면 $4x^3 + 4y^3 y' = 0$ 이므로

$$
y' = -\frac{x^3}{y^3} \qquad (y \neq 0) \tag{3}
$$

$y$ 가 $x$ 의 함수임을 기억하며 (3) 을 몫의 법칙으로 미분한다.

$$
y'' = -\frac{y^3 \cdot 3x^2 - x^3 (3y^2 y')}{y^6}
$$

여기에 (3) 을 넣으면

$$
y'' = -\frac{3x^2 y^3 - 3x^3 y^2 \left(-\frac{x^3}{y^3}\right)}{y^6} = -\frac{3(x^2 y^4 + x^6)}{y^7} = -\frac{3x^2 (y^4 + x^4)}{y^7}
$$

$x$, $y$ 는 원래 식 $x^4 + y^4 = 16$ 을 만족하므로

$$
y'' = -\frac{3x^2 (16)}{y^7} = -48 \frac{x^2}{y^7} \qquad (y \neq 0)
$$

> [!tip] 필기
> Another Approach : $4x^3 + 4y^3 \cdot y' = 0$ (when $x^4 + y^4 = 16$) 을 한 번 더 미분한다.
>
> $$
> \begin{aligned}
> x^3 + y^3 \cdot y' &= 0 \\
> 3x^2 + (3y^2 \cdot y') \cdot y' + y^3 \cdot y'' &= 0 \\
> 3x^2 + 3y^2 (y')^2 + y^3 \cdot y'' &= 0
> \end{aligned}
> $$
>
> For $y \neq 0$, ==$y' = -\frac{x^3}{y^3}$== 를 넣으면
>
> $$
> \begin{aligned}
> y'' &= -\frac{3x^2}{y^3} - \frac{3}{y} \cdot \left(-\frac{x^3}{y^3}\right)^2 \\
> &= -3 \left[\frac{x^2}{y^3} + \frac{x^6}{y^7}\right] \\
> &= -3x^2 \left[\frac{y^4 + x^4}{y^7}\right] \\
> &= -3x^2 \cdot \frac{16}{y^7}
> \end{aligned}
> $$

## 3.10 선형 근사와 미분소 (Linear Approximations and Differentials)

> [!tip] 필기
> 선형 (1차) 근사식, Differentials : 오차, 미분

### 선형화와 근사

곡선 $y = f(x)$ 위의 점 $(a, f(a))$ 에서 그은 ==접선== 은 $x$ 가 $a$ 근처일 때 곡선과 거의 겹친다. 그래서 $f$ 의 값 대신 계산하기 쉬운 접선 (일차함수 $L$) 의 값으로 만족한다. 접선의 방정식은 $y = f(a) + f'(a)(x - a)$ 이고, 이 일차함수

$$
L(x) = f(a) + f'(a)(x - a) \tag{1}
$$

를 $f$ 의 $a$ 에서의 ==선형화 (linearization)== 라 한다. 근사

$$
f(x) \approx f(a) + f'(a)(x - a) \tag{2}
$$

는 $f$ 의 $a$ 에서의 ==선형 근사 (linear approximation)== 또는 ==접선 근사 (tangent line approximation)== 다.

> [!tip] 필기
> $y = f'(a)(x - a) + f(a)$ : 직선식, $L(x)$ 는 Linear
>
> (2) 는 1차 근사식, 접선 근사는 접선의 방정식
>
> 오차는 $\frac{1}{100}$ 이내로 하기 위해선 $a$ 주변 범위가 어떻게 돼야 하나?
> %% fixed : 원래 "되야" %%

### Example 1 : $\sqrt{x + 3}$ 의 선형화

$f(x) = \sqrt{x + 3}$ 의 $a = 1$ 에서의 선형화를 구하고, 이것으로 ==$\sqrt{3.98}$ 과 $\sqrt{4.05}$== 의 근삿값을 구한다. 실제보다 큰가, 작은가?

> [!tip] 필기
> $\sqrt{3.98}$ 은 $x = 0.98$, $\sqrt{4.05}$ 는 $x = 1.05$

$f'(x) = \frac{1}{2}(x + 3)^{-1/2} = \frac{1}{2\sqrt{x + 3}}$ 이므로 $f(1) = 2$, $f'(1) = \frac{1}{4}$ 이다. (1) 에 넣으면

$$
L(x) = f(1) + f'(1)(x - 1) = 2 + \frac{1}{4}(x - 1) = \frac{7}{4} + \frac{x}{4}
$$

곧 $x$ 가 1 근처일 때 $\sqrt{x + 3} \approx \frac{7}{4} + \frac{x}{4}$ 이고, 특히

$$
\sqrt{3.98} \approx \frac{7}{4} + \frac{0.98}{4} = 1.995, \qquad \sqrt{4.05} \approx \frac{7}{4} + \frac{1.05}{4} = 2.0125
$$

접선이 곡선 위에 있으므로 두 근삿값은 모두 실제보다 크다.

선형 근사로 얻은 값과 실제 값을 견주면 다음과 같다.

| | $x$ | $L(x) = \frac{7}{4} + \frac{x}{4}$ | 실제 값 $f(x) = \sqrt{x + 3}$ |
|---|---|---|---|
| $\sqrt{3.9}$ | 0.9 | 1.975 | 1.97484176… |
| $\sqrt{3.98}$ | ==0.98== | ==1.995== | ==1.99499373…== |
| $\sqrt{4}$ | ==1== | ==2== | ==2.00000000…== |
| $\sqrt{4.05}$ | ==1.05== | ==2.0125== | ==2.01246117…== |
| $\sqrt{4.1}$ | 1.1 | 2.025 | 2.02484567… |
| $\sqrt{5}$ | 2 | 2.25 | 2.23606797… |
| $\sqrt{6}$ | 3 | 2.5 | 2.44948974… |

> [!tip] 필기
> 점점 오차 커짐 (표 아래쪽으로)

접선 근사는 $x$ 가 1 에 가까울 때 좋은 값을 주지만, $x$ 가 1 에서 멀어질수록 ==정확성== 이 떨어진다.

### Example 2 : 얼마나 정확한가

$x$ 가 어느 범위에 있어야 선형 근사 $\sqrt{x + 3} \approx \frac{7}{4} + \frac{x}{4}$ 가 ==0.5 안으로== 정확한가? ==0.1 안으로== 는?

> [!tip] 필기
> Use the graphic calculator / computer. (near $x = 1$)
>
> $\sqrt{x + 3}$ 은 참값, $\frac{7}{4} + \frac{x}{4}$ 는 근사값

0.5 안으로 정확하다는 것은 두 함수의 차가 0.5 보다 작다는 뜻이다.

$$
\left| \sqrt{x + 3} - \left( \frac{7}{4} + \frac{x}{4} \right) \right| < 0.5
\iff
\sqrt{x + 3} - 0.5 < \frac{7}{4} + \frac{x}{4} < \sqrt{x + 3} + 0.5
$$

곧 접선이 곡선 $y = \sqrt{x + 3}$ 을 위아래로 0.5 씩 옮긴 두 곡선 사이에 있어야 한다. 그래프에서 접선 $y = \frac{7 + x}{4}$ 가 위 곡선 $y = \sqrt{x + 3} + 0.5$ 와 만나는 두 점 $P$, $Q$ 의 $x$ 좌표는 약 ==$-2.66$== 과 ==$8.66$== 이다. 작은 쪽은 올리고 큰 쪽은 내려 반올림하면, 근사는 ==$-2.6 < x < 8.6$== 일 때 0.5 안으로 정확하다.

> [!tip] 필기
> $\sqrt{x + 3} + 0.5 = \frac{x + 7}{4}$, $x = ?$
>
> 수직선 : $-2.66$ · $-2.6$ · 0 · 8.6 · 8.66

같은 방법으로 위아래로 0.1 씩 옮긴 곡선을 보면, 근사는 ==$-1.1 < x < 3.9$== 일 때 0.1 안으로 정확하다.

```viz tangent-band
caption: e 를 바꾸며 접선 L(x) 가 √(x + 3) ± e 띠 안에 머무는 x 구간을 본다
```

### 미분소 (Differentials)

> [!tip] 필기
> ← 오차 / 미분

$y = f(x)$ 에서 $f$ 가 미분 가능할 때, ==미분소 $dx$== 는 독립 변수다. 곧 $dx$ 에는 어떤 실수든 줄 수 있다. 그러면 ==미분소 $dy$== 는 $dx$ 로 다음과 같이 정의한다.

$$
dy = f'(x)\, dx \tag{3}
$$

> [!tip] 필기
> $dy$ : $y$ 의 변화량, $dx$ : $x$ 의 변화량. cf. $f'(x) = \dfrac{dy}{dx}$

따라서 $dy$ 는 종속 변수로, $x$ 와 $dx$ 의 값에 따라 정해진다. $dx$ 에 특정한 값을 주고 $x$ 를 $f$ 의 정의역의 특정한 수로 잡으면 $dy$ 의 값이 정해진다.

### 미분소의 기하학적 뜻

그래프 위의 두 점 $P(x, f(x))$, $Q(x + \Delta x, f(x + \Delta x))$ 를 잡고 $dx = \Delta x$ 로 둔다. 이때 $y$ 의 실제 변화량은

$$
\Delta y = f(x + \Delta x) - f(x)
$$

접선 $PR$ 의 기울기는 $f'(x)$ 이므로, $S$ 에서 $R$ 까지의 방향 있는 거리는 $f'(x)\,dx = dy$ 다. 곧 $dy$ 는 $x$ 가 $dx$ 만큼 변할 때 ==접선 (선형화) 이 오르내리는 양== 이고, $\Delta y$ 는 ==곡선 $y = f(x)$ 가 오르내리는 양== 이다.

> [!tip] 필기
> $$dy \simeq \Delta y, \qquad dy = f'(x)\,dx$$
>
> $$\therefore\ \Delta y \simeq f'(x)\,dx \quad \text{(근사식)}$$
>
> $f'(x) = \dfrac{dy}{dx}$ (slope)

### Example 3 : Δy 와 dy 견주기

$y = f(x) = x^3 + x^2 - 2x + 1$ 에서 $x$ 가 (a) 2 에서 2.05 로, (b) 2 에서 2.01 로 바뀔 때 ==$\Delta y$ 와 $dy$== 를 견준다.

> [!tip] 필기
> $\Delta y = f(x + \Delta x) - f(x)$, $dy = f'(x)\,dx$, $\Delta x = dx$
>
> (a) $dx = \Delta x = 0.05$, (b) $dx = \Delta x = 0.01$
>
> $dy = f'(2)\,dx$ 는 근사값, $\Delta y = f(2 + \Delta x) - f(2)$ 는 참값

(a) $f(2) = 2^3 + 2^2 - 2(2) + 1 = 9$, $f(2.05) = (2.05)^3 + (2.05)^2 - 2(2.05) + 1 = 9.717625$ 이므로

$$
\Delta y = f(2.05) - f(2) = 0.717625
$$

일반적으로 $dy = f'(x)\,dx = (3x^2 + 2x - 2)\,dx$ 이고, ==$x = 2$, $dx = \Delta x = 0.05$== 이면

$$
dy = [3(2)^2 + 2(2) - 2]\,0.05 = 0.7
$$

> [!tip] 필기
> 참값 $\Delta y$, 근사값 $dy = f'(2) \cdot dx$
>
> why? 함수 ($f(x)$) 가 복잡할 때 사용.

(b) $f(2.01) = (2.01)^3 + (2.01)^2 - 2(2.01) + 1 = 9.140701$ 이므로 $\Delta y = f(2.01) - f(2) = 0.140701$ 이고, ==$dx = \Delta x = 0.01$== 이면

$$
dy = [3(2)^2 + 2(2) - 2]\,0.01 = 0.14
$$

> [!tip] 필기
> 근사할수록 오차 ↓

```viz dy-delta-y
caption: dx 를 줄이며 곡선이 오르는 양 Δy 와 접선이 오르는 양 dy 를 견준다
```

### 측정 오차 어림하기

미분소는 ==어림한 측정값== 때문에 생기는 오차를 어림하는 데 쓴다.

### Example 4 : 구의 부피

==구의 반지름== 을 재었더니 21 cm 였고, 측정 오차는 ==최대 0.05 cm== 다. 이 반지름으로 구의 부피를 계산할 때 ==최대 오차== 는 얼마인가?

반지름이 $r$ 이면 부피는 $V = \frac{4}{3}\pi r^3$ 이다. $r$ 의 측정 오차를 $dr = \Delta r$ 로 쓰면, 계산한 $V$ 의 오차 $\Delta V$ 는 미분소로 어림할 수 있다.

$$
dV = 4\pi r^2\, dr
$$

> [!tip] 필기
> 0.05 는 측정 한계 ($\Delta r$). $\Delta V$ 는 참, $dV$ 는 근사.
>
> $$r = 21, \quad \Delta r = dr = 0.05, \quad \Delta V = V(r + \Delta r) - V(r) \simeq dV = V'(r)\,dr$$

$r = 21$, $dr = 0.05$ 이면

$$
dV = 4\pi (21)^2\, 0.05 \approx 277
$$

이므로 계산한 부피의 최대 오차는 약 $277\ \text{cm}^3$ 다.

> [!tip] 필기
> $277 \approx \Delta V$ (근사값)

### 상대 오차

예제 4 의 오차는 커 보이지만, 오차를 전체 부피로 나눈 ==상대 오차 (relative error)== 로 보면 더 잘 보인다.

$$
\frac{\Delta V}{V} \approx \frac{dV}{V} = \frac{4\pi r^2\, dr}{\frac{4}{3}\pi r^3} = 3 \frac{dr}{r}
$$

> [!tip] 필기
> 부피 오차 = 3 × 반지름 오차 (상대 오차)

곧 부피의 상대 오차는 반지름의 상대 오차의 약 3 배다. 예제 4 에서 반지름의 상대 오차는 $\frac{dr}{r} = \frac{0.05}{21} \approx 0.0024$ 이고, 부피의 상대 오차는 약 0.007 이다. 이것을 ==백분율 오차 (percentage error)== 로 쓰면 반지름 0.24 %, 부피 0.7 % 다.

> [!tip] 필기
> $\dfrac{\Delta V}{V} = 3 \cdot \dfrac{dr}{r}$
>
> 반지름 0.24 % $= \dfrac{dr}{r} \times 100$, 부피 0.7 % $= \dfrac{dV}{V} \times 100$
