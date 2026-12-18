export function extractPlainTextFromPaper(element: HTMLElement): string {
  const cloned = element.cloneNode(true) as HTMLElement;
  cloned.querySelectorAll('.no-print, .no-word-export').forEach((n) => n.remove());

  const text = cloned.innerText || cloned.textContent || '';
  return text
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
