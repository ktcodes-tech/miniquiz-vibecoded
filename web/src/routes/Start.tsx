import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import type { SessionStartRequest, SessionStartResponse } from '../types/api';

const DEFAULT_DURATION = 60;

export function Start() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const begin = async () => {
      try {
        const payload: SessionStartRequest = { durationSec: DEFAULT_DURATION };
        const response = await api.post<SessionStartResponse>('/session/start', payload);
        if (!active) return;
        navigate(`/play?sessionId=${encodeURIComponent(response.sessionId)}`, { replace: true });
      } catch (err) {
        if (!active) return;
        setStatus('error');
        setError(err instanceof Error ? err.message : 'Unable to start session');
      }
    };

    begin();
    return () => {
      active = false;
    };
  }, [navigate]);

  if (status === 'error') {
    return (
      <div style={{ textAlign: 'center' }}>
        <h2>Something went wrong</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <h2>Preparing your quiz…</h2>
      <p>We are starting a fresh session for you.</p>
    </div>
  );
}
