# 서체

| 파일 | 내용 |
|---|---|
| `PretendardVariable.woff2` | Pretendard Variable v1.3.9(가변 굵기). 원본 그대로, 수정하지 않았다 |
| `LICENSE-OFL.txt` | SIL Open Font License 1.1 원문. Reserved Font Name "Pretendard" |
| `LICENSE-OFL-STD.txt` | Pretendard Std의 SIL Open Font License 1.1 원문. Reserved Font Name "Pretendard Std" |
| `CHECKSUMS` | 위 세 파일의 SHA-256. `shasum -a 256 -c CHECKSUMS`로 확인 |
| `subset/` | 글자 범위로 나눈 조각 98개(D-177). 아래 참고 |

출처: 공식 릴리스 <https://github.com/orioncactus/pretendard/releases/tag/v1.3.9>의 `Pretendard-1.3.9.zip`
(SHA-256 `04be351a74d6bf7d60c480a3087e51d185485d35a52023142af1df19eb8c428a`) 안의 `web/variable/woff2/PretendardVariable.woff2`와 `LICENSE.txt`.

`dist/css/fonts.css`가 이 폴더를 상대 경로로 가리킨다(D-27). 서체를 바꾸면 체크섬과 `test/fonts.test.ts`가 함께 바뀌어야 한다.

## subset/ — 글자 범위로 나눈 조각

| 파일 | 내용 |
|---|---|
| `PretendardVariable.subset.N.woff2` (92개) | Pretendard Variable v1.3.9의 dynamic subset. 원본 그대로 |
| `PretendardStdVariable.subset.N.woff2` (6개) | Pretendard Std Variable v1.3.9의 dynamic subset. 원본 그대로. 7개 가운데 맡을 글자가 없는 4번은 담지 않았다 |
| `faces.json` | 조각마다 맡는 글자 범위(생성물). 빌드가 이 표로 `dist/css/fonts-subset.css`를 쓴다 |
| `CHECKSUMS` | 조각 98개의 SHA-256. `shasum -a 256 -c CHECKSUMS`로 확인 |

출처: 글꼴 제작자가 npm에 올린 `pretendard@1.3.9` · `pretendard-std@1.3.9`의 `dist/web/variable/woff2-dynamic-subset/`. 공식 릴리스 zip에는 조각이 없다.
`pretendard@1.3.9`의 통파일은 위 `PretendardVariable.woff2`와 SHA-256이 같다.

다시 만들기(글꼴 버전을 올릴 때만):

```bash
npm pack pretendard@1.3.9 pretendard-std@1.3.9
node scripts/vendor-font-subset.mjs --pretendard pretendard-1.3.9.tgz --std pretendard-std-1.3.9.tgz
```

스크립트는 꾸러미의 무결성 값을 확인하고, 조각을 고치지 않고 복사하고, 조각의 글자표(cmap)를 읽어 범위를 계산한다.

- 라틴 조각이 자기 범위의 글자를 먼저 맡고 한글 조각이 나머지를 맡는다. 숫자 · 기본 라틴 글자 · 음수 기호(U+2212)가 한 파일에서 나와야 숫자 옆 기호의 높이가 통파일과 같다.
- 통파일 14,336자 가운데 13,289자를 조각이 맡는다. 남는 1,047자(발음 기호 · 결합 부호 · 일부 기호)는 `faces.json`의 `uncovered`에 적는다. `fonts-subset.css`는 그 글자를 선언하지 않는다.
- 조각의 글리프 윤곽 · 폭 · 세로 지표는 통파일과 같다. 글리프 이름 표(`post`)는 다르다: 통파일은 글리프 14,757개의 이름을, 조각은 자기 글리프의 이름만 담는다. macOS의 Chromium은 이 표에 따라 1배 화면의 20px보다 작은 한글을 조금 다르게 그린다(획 가장자리의 짙기. 위치와 폭은 같다, D-177).
