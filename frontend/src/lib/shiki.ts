import { createHighlighter, type Highlighter } from 'shiki';

let highlighterPromise: Promise<Highlighter> | null = null;

export function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ['github-dark'],
      langs: ['csharp', 'json', 'bash', 'typescript', 'javascript', 'text'],
    }).catch((err) => {
      // Reset so the next request can retry
      highlighterPromise = null;
      throw err;
    });
  }
  return highlighterPromise;
}
