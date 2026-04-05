import Link from 'next/link';

export default function InterviewNotFound() {
  return (
    <main className="min-h-screen bg-[#0d1117] text-[#e6edf3] flex items-center justify-center">
      <div className="text-center px-4">
        <p className="text-xs font-mono text-[#8b949e] mb-3 tracking-widest uppercase">
          // 404 not found
        </p>
        <h1 className="text-3xl font-bold tracking-tight mb-4">면접 세션을 찾을 수 없습니다</h1>
        <div className="h-px bg-gradient-to-r from-transparent via-[#30363d] to-transparent mb-6" />
        <p className="text-[#8b949e] text-sm mb-8">
          요청한 면접 세션이 존재하지 않거나 삭제되었습니다.
        </p>
        <Link
          href="/interviews"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#e6edf3] bg-[#21262d] border border-[#30363d] hover:border-[#8b949e] px-5 py-2.5 rounded-lg transition-colors duration-200"
        >
          <span aria-hidden="true">←</span> 면접 목록으로 돌아가기
        </Link>
      </div>
    </main>
  );
}
