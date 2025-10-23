export interface SessionStartRequest {
  durationSec: number;
}

export interface SessionStartResponse {
  sessionId: string;
  startedAt: string;
  durationSec: number;
  endsAt: string;
}

export interface SessionState {
  sessionId: string;
  remainingSec: number;
  status: 'RUNNING' | 'EXPIRED';
}

export interface QuestionPublic {
  id: string;
  prompt: string;
  options: string[];
  category: string;
  difficulty: string;
}

export interface ValidateAnswerRequest {
  questionId: string;
  selectedIndex: number;
  sessionId?: string;
}

export interface ValidateAnswerResponse {
  correct: boolean;
  correctIndex: number;
  explanation: string;
}

export interface ScoreApplyRequest {
  sessionId: string;
  questionId: string;
  correct: boolean;
}

export interface ScoreState {
  sessionId: string;
  totalAnswered: number;
  correctCount: number;
  currentScore: number;
}

export interface LeaderboardSubmitRequest {
  sessionId: string;
  name: string;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  createdAt: string;
}
