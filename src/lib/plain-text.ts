import { marked } from 'marked';

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

// Markdown → plain text for the search index: the words a reader sees, with
// paragraphs joined by a single space.
export function markdownToPlainText(markdown: string): string {
  const html = marked.parse(markdown, { breaks: true, async: false });
  return html
    .replace(/<img[^>]*>/gi, ' ')
    .replace(/<br\s*\/?>|<\/(p|h[1-6]|li|blockquote|div|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
      if (code[0] === '#') {
        const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
        return Number.isFinite(n) ? String.fromCodePoint(n) : match;
      }
      return ENTITIES[code.toLowerCase()] ?? match;
    })
    .split('\n')
    .map((line) => line.replace(/[\s　]+/g, ' ').trim())
    .filter(Boolean)
    .join(' ');
}
