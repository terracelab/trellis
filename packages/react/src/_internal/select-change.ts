'use client';
// Base UI Select가 스스로 고친 값을 가린다(PR-81 · D-171).
// Base UI 1.9는 reason 'none'으로 값을 세 곳에서 바꾼다.
//   1. 항목 목록이 바뀐 뒤 자동 초기화(SelectPositioner onMapChange). 직전 값이 목록에 없으면 처음 값이나 null,
//      여러 개 고르기는 목록에 없는 값을 걸러 낸 배열. 값과 options가 한 렌더에서 함께 바뀌면 직전 값으로 찾아
//      방금 고른 값을 지운다.
//   2. 닫힌 단추에서 글자를 쳐서 고르기(typeahead). 키 입력 이벤트 처리 안에서 부른다.
//   3. 브라우저 자동 완성. input 이벤트 뒤 마이크로태스크에서 부른다.
//   (항목 누름은 reason 'item-press'다)
// 1은 늘 껍데기 렌더의 커밋 안에서 일어난다. 항목이 layout effect에서 목록에 붙고 빠진 뒤 CompositeList가
// 같은 커밋의 layout effect에서 onMapChange를 부르기 때문이다. 2 · 3은 커밋 밖의 이벤트 처리에서 일어난다.
// 그래서 커밋 앞뒤에 표시를 두고 그 사이에 온 reason 'none'만 버린다. 값을 바꿀지는 앱이 정한다.
// 처음에는 키 누름 동안만 켜지는 표시를 썼는데, 실제 브라우저는 React의 캡처 · 버블 리스너 사이에서
// 마이크로태스크를 비워 typeahead 전에 표시가 꺼졌다(jsdom은 그러지 않는다).
import { useLayoutEffect, type RefObject } from 'react';

interface ChangeDetails {
  reason: string;
}

/** Base UI가 목록 변경을 보고 스스로 고친 값이면 true(앱의 onChange로 넘기지 않는다) */
export function isAutoChange(details: ChangeDetails, committing: RefObject<boolean>): boolean {
  return details.reason === 'none' && committing.current;
}

/**
 * S.Root 바로 앞에 둔다. 껍데기가 다시 그려질 때마다(새 props라 늘 함께 그려진다) 커밋의 layout effect
 * 차례에서 S.Root 안쪽보다 먼저 켠다
 */
export function CommitStart({ flag }: { flag: RefObject<boolean> }) {
  useLayoutEffect(() => {
    flag.current = true;
  });
  return null;
}

/** S.Root 바로 뒤에 둔다. S.Root 안쪽의 layout effect가 모두 끝난 뒤 끈다 */
export function CommitEnd({ flag }: { flag: RefObject<boolean> }) {
  useLayoutEffect(() => {
    flag.current = false;
  });
  return null;
}
