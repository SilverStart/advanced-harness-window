import type { InterviewSession } from '@/types/interview';
import unityPhysicsJson from './unity-physics-2026-04.json';
import unityOptimizationJson from './unity-optimization-2026-04.json';
import csharpAdvancedJson from './csharp-advanced-2026-04.json';
import unityRenderingJson from './unity-rendering-2026-04.json';
import unitySystemJson from './unity-system-2026-04.json';
import unityDebuggingJson from './unity-debugging-2026-04.json';
import csharpDelegateAsyncJson from './csharp-delegate-async-2026-04.json';
import unityRenderingUiJson from './unity-rendering-ui-2026-04.json';
import unityPracticalJson from './unity-practical-2026-04.json';
import unityDebuggingAdvancedJson from './unity-debugging-advanced-2026-04.json';
import csharpAbstractInterfaceJson from './csharp-abstract-interface-2026-04.json';

// JSON imports widen literal types to `string`.
// This validator catches invalid enum values at startup rather than silently at runtime.
const VALID_AI_MODELS = ['claude', 'gemini'] as const;
const VALID_DIFFICULTIES = ['junior', 'mid', 'senior'] as const;

function toSession(raw: Record<string, unknown>): InterviewSession {
  if (typeof raw.id !== 'string' || !raw.id)
    throw new Error('[interview data] Missing or invalid id');
  if (typeof raw.title !== 'string' || !raw.title)
    throw new Error(`[interview data] Missing or invalid title in "${raw.id}"`);
  if (!VALID_AI_MODELS.includes(raw.aiModel as 'claude' | 'gemini'))
    throw new Error(`[interview data] Invalid aiModel: "${raw.aiModel}" in "${raw.id}"`);
  if (!VALID_DIFFICULTIES.includes(raw.difficulty as 'junior' | 'mid' | 'senior'))
    throw new Error(`[interview data] Invalid difficulty: "${raw.difficulty}" in "${raw.id}"`);
  if (!Array.isArray(raw.messages))
    throw new Error(`[interview data] messages must be an array in "${raw.id}"`);
  if (!Array.isArray(raw.tags))
    throw new Error(`[interview data] tags must be an array in "${raw.id}"`);
  return raw as unknown as InterviewSession;
}

export const interviews: InterviewSession[] = [
  toSession(unityOptimizationJson as Record<string, unknown>),
  toSession(unityPhysicsJson as Record<string, unknown>),
  toSession(csharpAdvancedJson as Record<string, unknown>),
  toSession(unityRenderingJson as Record<string, unknown>),
  toSession(unitySystemJson as Record<string, unknown>),
  toSession(unityDebuggingJson as Record<string, unknown>),
  toSession(csharpDelegateAsyncJson as Record<string, unknown>),
  toSession(unityRenderingUiJson as Record<string, unknown>),
  toSession(unityPracticalJson as Record<string, unknown>),
  toSession(unityDebuggingAdvancedJson as Record<string, unknown>),
  toSession(csharpAbstractInterfaceJson as Record<string, unknown>),
];

export function getInterview(id: string): InterviewSession | undefined {
  return interviews.find((i) => i.id === id);
}

export function getInterviewStats(sessions: InterviewSession[]): {
  claudeCount: number;
  geminiCount: number;
  totalMessages: number;
} {
  const claudeCount = sessions.filter((i) => i.aiModel === 'claude').length;
  const geminiCount = sessions.filter((i) => i.aiModel === 'gemini').length;
  const totalMessages = sessions.reduce((acc, i) => acc + i.messageCount, 0);
  return { claudeCount, geminiCount, totalMessages };
}
