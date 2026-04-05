export interface CodeBlock {
  language: string;
  code: string;
}

export interface Message {
  role: 'interviewer' | 'interviewee';
  content: string;
  codeBlocks?: CodeBlock[];
}

export interface InterviewSession {
  id: string;
  title: string;
  date: string;
  aiModel: 'claude' | 'gemini';
  topic: string;
  difficulty: 'junior' | 'mid' | 'senior';
  messageCount: number;
  tags: string[];
  messages: Message[];
}
