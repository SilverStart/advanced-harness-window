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

export const interviewMetas: InterviewMeta[] = [
  unityOptimizationMeta as InterviewMeta,
  unityPhysicsMeta as InterviewMeta,
  csharpAdvancedMeta as InterviewMeta,
  unityRenderingMeta as InterviewMeta,
  unitySystemMeta as InterviewMeta,
];

export function getInterviewMeta(id: string): InterviewMeta | undefined {
  return interviewMetas.find((m) => m.id === id);
}
