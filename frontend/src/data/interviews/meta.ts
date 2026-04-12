import type { InterviewSession } from '@/types/interview';

export type InterviewMeta = Pick<
  InterviewSession,
  'id' | 'title' | 'aiModel' | 'topic' | 'difficulty' | 'date' | 'tags' | 'messageCount'
>;

// Import lightweight meta-only JSON (no messages[]) to keep the Edge OG route bundle small.
// When adding a new session, create a corresponding *.meta.json alongside the full *.json.
import unityOptimizationMeta from './unity-optimization-2026-04.meta.json';
import unityPhysicsMeta from './unity-physics-2026-04.meta.json';
import csharpAdvancedMeta from './csharp-advanced-2026-04.meta.json';
import unityRenderingMeta from './unity-rendering-2026-04.meta.json';
import unitySystemMeta from './unity-system-2026-04.meta.json';
import unityDebuggingMeta from './unity-debugging-2026-04.meta.json';
import csharpDelegateAsyncMeta from './csharp-delegate-async-2026-04.meta.json';
import unityRenderingUiMeta from './unity-rendering-ui-2026-04.meta.json';
import unityPracticalMeta from './unity-practical-2026-04.meta.json';
import unityDebuggingAdvancedMeta from './unity-debugging-advanced-2026-04.meta.json';
import csharpAbstractInterfaceMeta from './csharp-abstract-interface-2026-04.meta.json';

export const interviewMetas: InterviewMeta[] = [
  unityOptimizationMeta as InterviewMeta,
  unityPhysicsMeta as InterviewMeta,
  csharpAdvancedMeta as InterviewMeta,
  unityRenderingMeta as InterviewMeta,
  unitySystemMeta as InterviewMeta,
  unityDebuggingMeta as InterviewMeta,
  csharpDelegateAsyncMeta as InterviewMeta,
  unityRenderingUiMeta as InterviewMeta,
  unityPracticalMeta as InterviewMeta,
  unityDebuggingAdvancedMeta as InterviewMeta,
  csharpAbstractInterfaceMeta as InterviewMeta,
];

export function getInterviewMeta(id: string): InterviewMeta | undefined {
  return interviewMetas.find((m) => m.id === id);
}
