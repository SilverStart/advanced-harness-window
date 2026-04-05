import type { InterviewSession } from '@/types/interview';

export const DIFFICULTY_LABEL: Record<InterviewSession['difficulty'], string> = {
  junior: '주니어',
  mid: '미드레벨',
  senior: '시니어',
};

export const DIFFICULTY_COLOR: Record<InterviewSession['difficulty'], string> = {
  junior: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  mid: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  senior: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export const DIFFICULTY_STYLE: Record<InterviewSession['difficulty'], string> = {
  junior: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
  mid: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
  senior: 'text-red-400 bg-red-400/10 border-red-400/30',
};

export const AI_MODEL_STYLE: Record<
  InterviewSession['aiModel'],
  {
    // ChatBubble (AI_META)
    label: string;
    name: string;
    avatarClass: string;
    bubbleClass: string;
    roleLabel: string;
    // ChatHeader (MODEL_STYLE)
    dot: string;
    border: string;
    // InterviewCard (MODEL_STYLE)
    glow: string;
  }
> = {
  claude: {
    label: 'C',
    name: 'Claude',
    avatarClass: 'avatar-claude bg-gradient-to-br from-orange-500 to-amber-600',
    bubbleClass:
      'bg-[#161b22] border border-[#30363d] border-l-orange-500/60 border-l-2 shadow-[0_2px_12px_rgba(0,0,0,0.4)]',
    roleLabel: 'text-orange-400',
    dot: 'bg-orange-400',
    border: 'border-orange-500/30',
    glow: 'hover:border-orange-500/50 hover:shadow-[0_0_20px_rgba(249,115,22,0.08)]',
  },
  gemini: {
    label: 'G',
    name: 'Gemini',
    avatarClass: 'avatar-gemini bg-gradient-to-br from-blue-500 to-indigo-600',
    bubbleClass:
      'bg-[#161b22] border border-[#30363d] border-l-blue-500/60 border-l-2 shadow-[0_2px_12px_rgba(0,0,0,0.4)]',
    roleLabel: 'text-blue-400',
    dot: 'bg-blue-400',
    border: 'border-blue-500/30',
    glow: 'hover:border-blue-500/50 hover:shadow-[0_0_20px_rgba(59,130,246,0.08)]',
  },
};
