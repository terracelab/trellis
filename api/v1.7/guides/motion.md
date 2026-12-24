# 모션 원칙과 토큰

Trellis 컴포넌트의 전환은 토큰으로 정한 시간과 가속만 씁니다. 이 문서는 모션 원칙 다섯 가지와 지금 있는 토큰을 쓰는 곳을 적습니다. 앱과 웹 서비스에서 쓰는 트랜지션을 움직이는 예시로 모은 카탈로그는 사이트의 [모션](https://trellis.terracelab.co.kr/docs/foundations/motion/) 페이지에 있습니다.

## 원칙

1. **목적 없는 모션은 넣지 않는다.** 모션은 상태 변화 · 공간 관계 · 피드백 가운데 하나를 설명합니다.
2. **입력에는 100ms 안에 반응한다.** 누름 · 호버 · 선택은 100ms 안에 바뀝니다.
3. **등장은 감속, 퇴장은 가속.** 퇴장은 등장보다 짧습니다.
4. **자주 보는 것일수록 짧고 작게.** 하루에 수십 번 여는 메뉴는 100ms입니다. 가끔 여는 아래 시트는 300ms입니다.
5. **움직임 줄이기 설정을 따른다.** 반복은 멈추고 이동과 크기 변화는 페이드로 바꿉니다.

원칙 3의 퇴장 시간과 원칙 5의 페이드는 아직 컴포넌트에 들어가지 않았습니다. 아래 "아직 토큰이 아닌 것"에 적었습니다.

## 시간 토큰

| 토큰 | 값 | 쓰는 곳 |
| --- | --- | --- |
| `--tl-duration-fast` | 100ms | hover · active · 선택이 바꾸는 배경 · 글자색 · 테두리. 작은 팝업(Menu · Popover · Tooltip) |
| `--tl-duration-normal` | 150ms | 대화 상자 · 화면 들어오기 · 스위치 |
| `--tl-duration-slow` | 200ms | 서랍 · 탭 밑줄 · 접기 |
| `--tl-duration-slower` | 300ms | 아래 시트 · 토스트 · 진행 막대의 폭 |
| `--tl-duration-spin` | 900ms | 도는 것 한 바퀴 |
| `--tl-duration-pulse` | 1500ms | 반복 표시 한 주기(스켈레톤 · 진행 줄 · 깜빡임) |

차트의 첫 그리기는 `calc(var(--tl-duration-slower) * 2)`입니다. 선은 왼쪽에서 드러나고 막대는 바닥에서 자랍니다. 띠는 왼쪽에서 드러나고 도넛은 12시에서 시계 방향으로 그립니다.

데이터가 바뀌어 다시 그릴 때 차트는 기본으로 움직이지 않습니다. `animateChanges`를 켠 차트는 `--tl-duration-slower` 동안 이전 값에서 새 값으로 옮겨 갑니다. 자세한 규칙은 [차트 고르기](./charts.md)에 있습니다.

## 가속 토큰

| 토큰 | 값 | 쓰는 곳 |
| --- | --- | --- |
| `--tl-easing-standard` | `cubic-bezier(0.2, 0, 0, 1)` | 기본. 상태가 바뀌는 전환 |
| `--tl-easing-enter` | `cubic-bezier(0, 0, 0, 1)` | 나타날 때 |
| `--tl-easing-exit` | `cubic-bezier(0.3, 0, 1, 1)` | 사라질 때 |

숫자 이름(`--tl-duration-100`)과 `--tl-easing-decelerate` · `--tl-easing-accelerate`는 앱 코드에 쓰지 않습니다. 위 표의 의미 이름만 씁니다.

## 쓰는 법

```css
.row {
  transition: background-color var(--tl-duration-fast) var(--tl-easing-standard);
}

.panel {
  transition: transform var(--tl-duration-slow) var(--tl-easing-enter);
}
```

- hover · active · 선택이 색을 바꾸면 그 요소에 `transition`을 둡니다.
- `transform`과 `opacity`를 먼저 씁니다. 폭과 높이는 아래 내용을 밀어내야 할 때만 바꿉니다.
- 숫자를 세어 올리지 않습니다. 차트도 선과 막대만 움직이고, 값 글자는 처음부터 새 값입니다.
- 화면이 바뀌면 새 내용이 조금 올라오며 한 번 나타납니다. 방향 슬라이드는 하지 않습니다.
- 내용을 불러올 때는 같은 모양의 [Skeleton](../components/Skeleton.md)을 바로 그립니다. Skeleton이 150ms 뒤에 나타나므로 앱이 지연을 따로 두지 않습니다.

## 움직임 줄이기

사용자가 기기에서 움직임 줄이기를 켜면 토큰이 모든 시간을 0ms로 바꿉니다. 앱이 `<html data-motion="reduce">`를 걸어도 같습니다. 전환은 바로 끝납니다. 컴포넌트와 앱에 `transition: none`을 따로 적지 않습니다.

[Spinner](../components/Spinner.md)만 `--tl-duration-essential`로 계속 돕니다. 처리 중임을 알리는 표시이기 때문입니다.

## 아직 토큰이 아닌 것

카탈로그의 값 가운데 아래는 임시 값입니다. 토큰이 아니므로 앱 코드에 쓰지 않습니다.

- 등장보다 짧은 퇴장 시간. 컴포넌트의 오버레이는 지금 등장과 퇴장이 같은 시간입니다.
- 300ms보다 긴 전환과 스프링.
- 움직임 줄이기에서 이동을 페이드로 바꾸는 규칙. 지금은 바로 바뀝니다.
