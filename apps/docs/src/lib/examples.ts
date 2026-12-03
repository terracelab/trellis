// 예시 모듈 한 곳. 예시 코드는 packages/react/src/<Name>/<Name>.examples.tsx 하나뿐이고(타입 검사를 받는 실제 코드),
// 컴포넌트 페이지의 라이브 예시(LiveExample)와 묶음 페이지의 미리보기(ComponentPreview)가 같이 쓴다.
// 예시가 소스 모듈을 쓰므로 영어 Provider도 같은 소스 모듈이어야 문구 사전(LocaleContext)이 하나로 이어진다.
import type { ComponentType } from 'react';

export { TrellisProvider } from '../../../../packages/react/src/TrellisProvider/TrellisProvider.js';

const modules = import.meta.glob<Record<string, ComponentType>>(
  '../../../../packages/react/src/*/*.examples.tsx',
  { eager: true },
);

/** 컴포넌트 이름 + 예시 이름 → 예시 컴포넌트(없으면 undefined) */
export function findExample(component: string, example: string): ComponentType | undefined {
  const found = Object.entries(modules).find(([path]) =>
    path.endsWith(`/${component}/${component}.examples.tsx`),
  );
  return found?.[1][example];
}
