# 모듈 타일 일러스트

모듈 앱 아이콘의 일러스트 판. `modules.json`의 모듈 가운데 타일이 있는 모듈은 이 그림을 쓰고, 없는 모듈은 P1-02의 생성형 아이콘(모듈 색 그라데이션 + 흰 Lucide 라인)으로 폴백한다(D-36).

지금 세트는 2026-12-13에 Patrick이 준 48 격자 그림 45종이다(D-166). 그 전의 1024 틀 그림은 모두 이 세트로 바뀌었다. 새 타일은 같은 폴더의 `prompt.md`(생성 프롬프트)로 만든다.

## 규격

- 48×48, `viewBox="0 0 48 48"`. `ModuleIcon` 48 칸에서 1:1로 그려진다
- 루트에 `fill="none"`. 선만 있는 요소(배지 광택 곡선 · 배지 기호 · 선 그림)가 검게 채워지지 않게 한다. 정규화 · 스프라이트 `<symbol>`이 이 값을 그대로 옮긴다
- 첫 `<rect>`가 배경 판: `x="1" y="1" width="46" height="46" rx="13"`, 채움은 배경 그라데이션 `*-bg`(2색, 왼쪽 위 → 오른쪽 아래), 같은 계열의 테두리 1
- 물체는 판 가운데, 오른쪽 아래에 지름 14 원 배지(흰 테두리 1.6 + 광택 곡선 + 흰 기호). 물체 · 배지에 `feDropShadow` 그림자 하나씩
- 색은 묶음(그룹)마다 한 벌: ERP 호박 · 그룹웨어 청록 · ECM 남색 · CRM 장미 · 유통·물류 하늘 · 이커머스 보라 · 제조 파랑. 그라데이션 이름은 `bg` · `main` · `soft` · `badge` · `paper`, 그림자는 `shadow` · `bshadow`
- 루트 `role="img" aria-labelledby`, 첫 자식 `<title>`이 라벨. 라벨은 모듈에 묶인 타일이면 `modules.json`의 `label`
- 모든 `id`는 `tl-tile-<타일 id>-` 접두. 한 문서에 여러 타일을 인라인해도 충돌하지 않는다
- 안 쓰는 defs·id·주석 없음, `<text>`·`<image>`·`<script>`·`<style>`·외부 참조 없음. 글자(₩ 같은)는 선으로 그린다
- 색은 그림 안에 raw hex로 들어 있다. **일러스트는 서체와 같은 자산 계층**이라 토큰 규칙의 예외다(D-36). 배경 그라데이션 2색은 빌드가 `manifest.json`에 뽑아 둔다

`ModuleIcon`의 칸은 `border-radius: 22%`로 자른다. 판이 1 들어가 있고 모서리가 더 둥글어서 그림이 잘리지 않는다.

## 파일

`manifest.json`이 목록이다. 키는 파일명, `module`은 `modules.json`의 모듈 id. 모듈에 묶이지 않은 타일(`module: null`)은 `label`을 직접 쓴다.

타일 id와 모듈 id가 다른 것은 아래 9개다. 나머지 35개는 파일명이 모듈 id와 같다.

| 타일 | 모듈 |
| --- | --- |
| tasks | 임무(`mission`) |
| expenses | 경비(`expense`) |
| subscriptions | 구독(`subscription`) |
| outsourced-design | 외주 디자인(`design`) |
| assets | 장비·자산(`asset`) |
| contracts | 계약(`contract`) |
| business-support | 지원사업(`grant`) |
| general-affairs | 총무(`general`) |
| expense | 지출결의(`expense-approval`, 그룹웨어, D-167) |

받은 그림에서 바꾼 것은 하나다(D-166). 회계 · 인사·급여 · 견적 · 정산의 배지 기호 `<text>₩</text>`를 같은 자리의 선 그림(W 꺾은선 1.6 + 가로선 둘 1.1)으로 바꿨다. `<text>`는 금지 요소이고 글꼴마다 모양이 달라진다.

지출결의(`expense`)는 세트와 따로 받았다. 받을 때는 묶음이 없는 미배정 타일이라 장미색(CRM과 같은 벌)이고, 배지 그림자를 물체 그림자와 한 묶음으로 쓴다. 같은 날 그룹웨어 모듈 `expense-approval`에 묶었다(D-167). 그림은 그대로 둔다.

타일이 없는 모듈: 0(모듈 45종 전부 타일이 있다). 미배정 0. 생성형 폴백은 새 모듈이 생길 때까지 쓰이지 않는다.

## 추가 · 교체 절차

1. `src/module-tiles/<타일 id>.svg`로 저장하고 새 타일이면 `manifest.json`에 줄을 더한다.
2. `pnpm --filter @terracelab/trellis-icons tiles:normalize` — id 접두·title·루트 속성을 맞추고 안 쓰는 defs를 지운다. 경로 데이터는 손대지 않는다. 원본의 배경 그라데이션 id는 `<아무 이름>-bg`이면 된다.
3. `pnpm --filter @terracelab/trellis-icons build && pnpm --filter @terracelab/trellis-icons test`
4. 미리보기(`apps/preview`)의 아이콘 섹션에서 눈으로 확인한다. 그림이 바뀌면 VRT 스냅샷과 소개 사이트 블록 그림(`apps/site` `pnpm shots`)도 다시 찍는다.

## 산출물 (`dist/`)

- `module-tiles/<id>.svg` — 정규화된 단독 SVG(Figma로 바로 가져올 수 있다)
- `module-tiles/sprite.svg` — `<symbol id="tl-tile-<id>">` 모음. 문서에 한 번 넣고 `<svg><use href="#tl-tile-<id>"/></svg>`로 쓴다
- `module-tiles/manifest.json` — 타일·모듈·라벨·배경 그라데이션 2색, 타일 없는 모듈 목록, 틀 값(`size` 48 · `inset` 1 · `radius` 13)
- `module-tiles.js` / `.d.ts` — `moduleTiles`(id → svg 문자열) · `moduleTileSprite` · `moduleTileByModule` · `moduleTileManifest`. import 경로 `@terracelab/trellis-icons/module-tiles`

타사 제품의 자산은 쓰지 않는다. 이 그림들은 Patrick이 제공한 Trellis 자체 자산이다.
