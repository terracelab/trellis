// 클립보드에 글자 쓰기. CopyButton이 쓴다.

/**
 * 글자를 클립보드에 쓴다. 쓰지 못하면 던진다.
 * 클립보드 API는 보안 컨텍스트(https · localhost)에서만 있다. http로 여는 사내망 화면에서는
 * 숨긴 입력 칸을 선택해 복사하는 옛 방법으로 대신한다
 */
export async function writeClipboard(text: string): Promise<void> {
  let denied: unknown;
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (e) {
      denied = e;
    }
  }
  if (selectAndCopy(text)) return;
  throw denied ?? new Error('clipboard unavailable');
}

function selectAndCopy(text: string): boolean {
  if (typeof document === 'undefined' || typeof document.execCommand !== 'function') return false;
  const focused = document.activeElement as HTMLElement | null;
  const box = document.createElement('textarea');
  box.value = text;
  box.setAttribute('readonly', '');
  box.setAttribute('aria-hidden', 'true');
  box.tabIndex = -1;
  box.className = 'tl-sr-only';
  document.body.appendChild(box);
  box.select();
  let ok: boolean;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  box.remove();
  // 선택하느라 옮긴 포커스를 단추로 되돌린다
  focused?.focus?.();
  return ok;
}
