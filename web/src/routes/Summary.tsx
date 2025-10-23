import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import type { LeaderboardSubmitRequest, ScoreState } from '../types/api';

export function Summary() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = searchParams.get('sessionId');

  const [score, setScore] = useState<ScoreState | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'submitted'>('loading');

  useEffect(() => {
    if (!sessionId) {
      setStatus('ready');
      return;
    }

    let active = true;
    const loadScore = async () => {
      try {
        const data = await api.get<ScoreState>('/scores/current', { sessionId });
        if (!active) return;
        setScore(data);
        setStatus('ready');
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load score');
        setStatus('ready');
      }
    };

    loadScore();

    return () => {
      active = false;
    };
  }, [sessionId]);

  if (!sessionId) {
    return (
      <div>
        <h2>Session not found</h2>
        <button type="button" onClick={() => navigate('/')}>Return Home</button>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    try {
      const payload: LeaderboardSubmitRequest = { sessionId, name: name.trim() };
      await api.post('/leaderboard/submit', payload);
      setStatus('submitted');
      navigate('/leaderboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit score');
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h2 style={{ fontSize: '2rem', fontWeight: 600 }}>Final tally</h2>
        {score ? (
          <>
            <p style={{ fontSize: '1.125rem' }}>Score: <strong>{score.currentScore}</strong></p>
            <p>
              You answered {score.correctCount} out of {score.totalAnswered} questions correctly.
            </p>
          </>
        ) : (
          <p>Your final score will appear once recorded.</p>
        )}
      </div>

      {error && <p style={{ color: '#dc2626' }}>{error}</p>}

      {status !== 'submitted' && (
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.75rem', maxWidth: '320px' }}>
          <label htmlFor="player-name" style={{ fontWeight: 600 }}>
            Add your name to the leaderboard
          </label>
          <input
            id="player-name"
            name="player-name"
            type="text"
            value={name}
            maxLength={40}
            onChange={(event) => setName(event.target.value)}
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '0.75rem',
              border: '1px solid #cbd5f5',
              fontSize: '1rem',
            }}
            placeholder="Your name"
          />
          <button
            type="submit"
            style={{
              background: '#22c55e',
              color: '#fff',
              padding: '0.75rem 1.5rem',
              borderRadius: '999px',
              border: 'none',
              fontSize: '1rem',
              cursor: 'pointer',
            }}
          >
            Submit to Leaderboard
          </button>
        </form>
      )}
    </div>
  );
}
