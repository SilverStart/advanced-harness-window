import { getHighlighter } from '@/lib/shiki';
import { CopyButton } from './CopyButton';

const SUPPORTED_LANGS = ['csharp', 'json', 'bash', 'typescript', 'javascript', 'text'];

interface CodeBlockProps {
  code: string;
  language?: string;
}

export async function CodeBlock({ code, language = 'csharp' }: CodeBlockProps) {
  const lang = SUPPORTED_LANGS.includes(language) ? language : 'text';
  const highlighter = await getHighlighter();
  const html = highlighter.codeToHtml(code, {
    lang,
    theme: 'github-dark',
  });

  return (
    <div className="relative group my-3 rounded-lg overflow-hidden text-sm">
      <div className="flex items-center justify-between px-4 py-1.5 bg-[#161b22] border-b border-white/10">
        <span className="text-xs text-white/40 font-mono">{lang}</span>
        <CopyButton code={code} />
      </div>
      <div
        className="overflow-x-auto [&>pre]:p-4 [&>pre]:m-0 [&>pre]:bg-[#0d1117]!"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
