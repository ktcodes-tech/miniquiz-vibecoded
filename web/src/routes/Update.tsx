import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ScoreBadge } from '../components/ScoreBadge';
import { TimerBadge } from '../components/TimerBadge';
import { api } from '../lib/api';
import type { ScoreApplyRequest, ScoreState, SessionState } from '../types/api';

const QUESTIONS_PER_BATCH = 3;

export function Update() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const sessionId = searchParams.get('sessionId');
  const questionId = searchParams.get('questionId');
  const correct = searchParams.get('correct') === 'true';
  const nextIndexParam = Number(searchParams.get('nextIndex') ?? '0');
  const nextIndex = Number.isNaN(nextIndexParam) ? 0 : nextIndexParam;

  const [score, setScore] = useState<ScoreState | null>(null);
  const [sessionState, setSessionState] = useState<SessionState | null>(null);
  const [remainingSec, setRemainingSec] = useState(0);
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId || !questionId) {
      setStatus('error');
      setError('Missing session or question information.');
      return;
    }

    let active = true;

    const applyScore = async () => {
      try {
        const payload: ScoreApplyRequest = { sessionId, questionId, correct };
        const updatedScore = await api.post<ScoreState>('/scores/apply', payload);
        const session = await api.get<SessionState>(`/session/${sessionId}`);
        if (!active) return;
        setScore(updatedScore);
        setSessionState(session);
        setRemainingSec(session.remainingSec);
        setStatus('ready');
      } catch (err) {
        if (!active) return;
        setStatus('error');
        setError(err instanceof Error ? err.message : 'Unable to update score');
      }
    };

    applyScore();

    return () => {
      active = false;
    };
  }, [sessionId, questionId, correct]);

  useEffect(() => {
    if (!sessionState) {
      return undefined;
    }
    const endTime = Date.now() + sessionState.remainingSec * 1000;

    const tick = () => {
      const diff = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
      setRemainingSec(diff);
      return diff;
    };

    tick();
    const intervalId = window.setInterval(() => {
      if (tick() === 0) {
        window.clearInterval(intervalId);
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [sessionState]);

  const statusMessage = useMemo(() => {
    if (!sessionState) {
      return null;
    }
    return sessionState.status === 'RUNNING'
      ? 'Keep going! The clock is ticking.'
      : 'Time is up.';
  }, [sessionState]);

  if (status === 'loading') {
    return (
      <div>
        <h2>Updating score…</h2>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div>
        <h2>Something went wrong</h2>
        <p>{error}</p>
        <button type="button" onClick={() => navigate('/')}>Return Home</button>
      </div>
    );
  }

  if (!sessionId || !questionId || !score || !sessionState) {
    return (
      <div>
        <h2>Missing data</h2>
        <button type="button" onClick={() => navigate('/')}>Return Home</button>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>
        {correct ? 'Great job! 🎉' : 'We noted that one.'}
      </h2>
      {statusMessage && <p style={{ color: '#475569' }}>{statusMessage}</p>}

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <ScoreBadge score={score.currentScore} />
        <TimerBadge remainingSec={remainingSec} />
      </div>

      <div style={{ background: '#f8fafc', borderRadius: '0.75rem', padding: '1rem' }}>
        <p style={{ marginBottom: '0.35rem' }}>Questions answered: {score.totalAnswered}</p>
        <p>Correct answers: {score.correctCount}</p>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button
          type="button"
          onClick={() => {
            if (sessionState.status === 'EXPIRED') {
              navigate(`/summary?sessionId=${sessionId}`);
              return;
            }
            const targetIndex = nextIndex >= QUESTIONS_PER_BATCH ? 0 : nextIndex;
            const params = new URLSearchParams();
            params.set('sessionId', sessionId);
            params.set('q', String(targetIndex));
            navigate(`/play?${params.toString()}`);
          }}
          style={{
            background: '#2563eb',
            color: '#fff',
            padding: '0.75rem 1.5rem',
            borderRadius: '999px',
            border: 'none',
            fontSize: '1rem',
            cursor: 'pointer',
          }}
        >
          Next Question
        </button>
        <button
          type="button"
          onClick={() => navigate(`/summary?sessionId=${sessionId}`)}
          style={{
            background: '#f1f5f9',
            color: '#111827',
            padding: '0.75rem 1.5rem',
            borderRadius: '999px',
            border: 'none',
            fontSize: '1rem',
            cursor: 'pointer',
          }}
        >
          Finish
        </button>
      </div>
    </div>
  );
}
