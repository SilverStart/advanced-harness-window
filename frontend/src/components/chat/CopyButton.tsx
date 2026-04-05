'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="text-white/40 hover:text-white/80 transition-colors"
      aria-label="코드 복사"
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
    </button>
  );
}
