// 컴포넌트 목록 페이지의 묶음. 문서 사이트의 사이드바 · 묶음 페이지와 같은 쓰임 묶음 16개를 쓴다
// (apps/docs/src/component-groups.mjs 한 곳, D-164). 묶음 순서와 묶음 안 순서(이름순)도 문서와 같다.
// 새 컴포넌트를 어느 묶음에도 넣지 않거나 없는 이름이 있으면 assertGroups가 빌드를 멈춘다.
import manifest from '@terracelab/trellis-react/docs/manifest.json';
import { COMPONENT_GROUPS, assertGroups } from '@terracelab/docs/src/component-groups.mjs';

assertGroups(manifest.components);

export interface GalleryItem {
  name: string;
  summary: string;
  examples: readonly string[];
}

const byName = new Map(manifest.components.map((c) => [c.name, c]));

/** 묶음마다 컴포넌트. manifest의 컴포넌트는 전부 정확히 한 번 들어간다(assertGroups) */
export const GALLERY = COMPONENT_GROUPS.map((group) => ({
  id: group.id,
  label: group.ko,
  items: group.names.map<GalleryItem>((name) => {
    const c = byName.get(name)!;
    return { name, summary: c.summary, examples: c.examples.map((e) => e.name) };
  }),
}));
