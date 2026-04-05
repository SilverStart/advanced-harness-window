import type { InterviewSession } from '@/types/interview';
import { ChatBubble } from './ChatBubble';
import { MessageReveal } from './MessageReveal';

interface ChatContainerProps {
  session: InterviewSession;
}

export function ChatContainer({ session }: ChatContainerProps) {
  return (
    <div
      className="chat-surface chat-scroll flex-1 overflow-y-auto px-6 py-8 space-y-1"
      aria-live="polite"
      aria-label="면접 대화"
    >
      <MessageReveal>
        {session.messages.map((message, i) => (
          <div
            key={`${message.role}-${i}`}
            className="mb-6 [content-visibility:auto] [contain-intrinsic-size:0_80px]"
          >
            <ChatBubble message={message} aiModel={session.aiModel} />
          </div>
        ))}
      </MessageReveal>
    </div>
  );
}
