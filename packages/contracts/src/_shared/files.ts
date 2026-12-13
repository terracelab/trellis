// 파일 형식 거르기: FileUpload · Composer가 같이 쓴다.

/**
 * 파일이 `accept`(".pdf,.xlsx,image/*")에 맞는지. accept가 없으면 모두 받는다.
 * 규칙은 쉼표로 나누고 대소문자를 가리지 않는다: `.확장자` · `image/*` 같은 MIME 묶음 · `application/pdf` 같은 MIME.
 * 파일 고르기 창은 브라우저가 거르지만 끌어다 놓거나 붙여넣은 파일은 거르지 않아 이 함수로 거른다
 */
export function acceptsFile(file: { name: string; type?: string }, accept?: string): boolean {
  const rules = (accept ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  const dot = file.name.lastIndexOf('.');
  const ext = dot < 0 ? '' : file.name.slice(dot).toLowerCase();
  const type = (file.type ?? '').toLowerCase();
  return rules.some((rule) =>
    rule.startsWith('.')
      ? ext === rule
      : rule.endsWith('/*')
        ? type.startsWith(rule.slice(0, -1))
        : type === rule,
  );
}
