export interface ScoreSnapshot {
  totalAnswered: number;
  correctCount: number;
  currentScore: number;
}

export function applyScoreSnapshot(
  previous: ScoreSnapshot | null,
  correct: boolean,
): ScoreSnapshot {
  const totalAnswered = (previous?.totalAnswered ?? 0) + 1;
  const correctCount = (previous?.correctCount ?? 0) + (correct ? 1 : 0);
  const currentScore = (previous?.currentScore ?? 0) + (correct ? 10 : 0);

  return {
    totalAnswered,
    correctCount,
    currentScore,
  };
}
