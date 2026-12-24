// React 서버 컴포넌트를 쓰는 앱(Next.js App Router)에서 서버 파일이 이 패키지를 import해도 빌드가 된다(PR-83).
// React 런타임을 쓰는 모듈은 'use client'로 시작하고, 모음 파일(index · core/*)과 계산 모듈은 지시어 없이 서버에서 읽힌다.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

// vitest 루트 = packages/react
const SRC = join(process.cwd(), 'src');
/** 서버 조건(react-server)에서 createContext · 훅이 없는 라이브러리 */
const RUNTIME =
  /^(react|react-dom|react-hook-form|@tanstack\/react-virtual)$|^(react-dom|@base-ui\/react|react-day-picker)(\/|$)/;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return files(p);
    return /\.tsx?$/.test(f) && !/\.(examples|test)\.tsx?$/.test(f) && !f.endsWith('.d.ts')
      ? [p]
      : [];
  });
}

interface Dep {
  spec: string;
  kind: 'import' | 'reexport' | 'export*';
}
interface Mod {
  /** React 런타임 값을 가져오거나 JSX를 쓴다 */
  need: boolean;
  /** 첫 문장이 'use client' */
  has: boolean;
  deps: Dep[];
}

function read(file: string): Mod {
  const sf = ts.createSourceFile(
    file,
    readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  let jsx = false;
  const visit = (n: ts.Node): void => {
    if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n) || ts.isJsxFragment(n)) jsx = true;
    else ts.forEachChild(n, visit);
  };
  visit(sf);
  let runtime = false;
  const deps: Dep[] = [];
  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st) && ts.isStringLiteral(st.moduleSpecifier)) {
      const c = st.importClause;
      const named = c?.namedBindings && ts.isNamedImports(c.namedBindings) ? c.namedBindings : null;
      const typeOnly =
        c &&
        (c.isTypeOnly ||
          (!c.name &&
            named &&
            named.elements.length > 0 &&
            named.elements.every((e) => e.isTypeOnly)));
      if (typeOnly) continue;
      if (RUNTIME.test(st.moduleSpecifier.text)) runtime = true;
      deps.push({ spec: st.moduleSpecifier.text, kind: 'import' });
    } else if (
      ts.isExportDeclaration(st) &&
      st.moduleSpecifier &&
      ts.isStringLiteral(st.moduleSpecifier)
    ) {
      if (st.isTypeOnly) continue;
      const clause = st.exportClause;
      if (clause && ts.isNamedExports(clause) && clause.elements.every((e) => e.isTypeOnly))
        continue;
      if (RUNTIME.test(st.moduleSpecifier.text)) runtime = true;
      deps.push({ spec: st.moduleSpecifier.text, kind: clause ? 'reexport' : 'export*' });
    }
  }
  const first = sf.statements[0];
  const has =
    !!first &&
    ts.isExpressionStatement(first) &&
    ts.isStringLiteral(first.expression) &&
    first.expression.text === 'use client';
  return { need: runtime || jsx, has, deps };
}

const mods = new Map(files(SRC).map((f) => [f, read(f)]));
const rel = (f: string) => f.slice(SRC.length + 1);

function target(from: string, spec: string): string | null {
  if (!spec.startsWith('.')) return null;
  const base = resolve(dirname(from), spec.replace(/\.js$/, ''));
  return [`${base}.ts`, `${base}.tsx`, join(base, 'index.ts')].find((c) => mods.has(c)) ?? null;
}

describe("'use client' 지시어", () => {
  it('React 런타임 값을 쓰거나 JSX를 그리는 모듈은 지시어로 시작한다', () => {
    const missing = [...mods].filter(([, m]) => m.need && !m.has).map(([f]) => rel(f));
    expect(missing).toEqual([]);
  });

  it('계산 모듈 · 모음 파일에는 지시어가 없다(서버에서 그대로 부른다)', () => {
    const extra = [...mods].filter(([, m]) => !m.need && m.has).map(([f]) => rel(f));
    expect(extra).toEqual([]);
  });

  it('진입 파일(index · core · charts · form)은 지시어 없이 이름으로 다시 내보낸다', () => {
    for (const entry of ['index.ts', 'core/index.ts', 'charts/index.ts', 'form/index.ts']) {
      const m = mods.get(join(SRC, entry));
      expect(m, entry).toBeDefined();
      expect(m!.has, entry).toBe(false);
    }
  });

  it("지시어가 있는 모듈은 'export *'를 쓰지 않는다(클라이언트 경계에서 이름을 알 수 없다)", () => {
    const stars = [...mods]
      .filter(([, m]) => m.has)
      .flatMap(([f, m]) =>
        m.deps.filter((d) => d.kind === 'export*').map((d) => `${rel(f)} → ${d.spec}`),
      );
    expect(stars).toEqual([]);
  });

  it('지시어가 없는 모듈은 지시어가 있는 모듈의 값을 가져다 쓰지 않는다(다시 내보내기만 한다)', () => {
    const uses = [...mods]
      .filter(([, m]) => !m.has)
      .flatMap(([f, m]) =>
        m.deps
          .filter((d) => d.kind !== 'reexport')
          .filter((d) => {
            const t = target(f, d.spec);
            return t ? mods.get(t)!.has : false;
          })
          .map((d) => `${rel(f)} ← ${d.spec}`),
      );
    expect(uses).toEqual([]);
  });
});
