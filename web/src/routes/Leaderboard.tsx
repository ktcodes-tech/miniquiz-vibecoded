import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import type { LeaderboardEntry } from '../types/api';

export function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await api.get<LeaderboardEntry[]>('/leaderboard');
        if (!active) return;
        setEntries(data);
        setStatus('ready');
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load leaderboard');
        setStatus('error');
      }
    };

    load();

    return () => {
      active = false;
    };
  }, []);

  if (status === 'loading') {
    return (
      <div>
        <h2>Loading leaderboard…</h2>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div>
        <h2>Could not load leaderboard</h2>
        <p>{error}</p>
        <Link to="/">Return Home</Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <div>
        <h2 style={{ fontSize: '2rem', fontWeight: 600 }}>Leaderboard</h2>
        <p style={{ color: '#475569' }}>Top players over time. Can you beat them?</p>
      </div>

      <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.75rem' }}>
        {entries.length === 0 && <li>No entries yet. Be the first!</li>}
        {entries.map((entry, index) => (
          <li
            key={`${entry.name}-${entry.createdAt}`}
            style={{
              background: '#fff',
              padding: '1rem',
              borderRadius: '0.75rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              boxShadow: '0 1px 4px rgba(15, 23, 42, 0.08)',
            }}
          >
            <div>
              <span style={{ fontWeight: 600 }}>{index + 1}. {entry.name}</span>
              <span style={{ display: 'block', color: '#64748b', fontSize: '0.875rem' }}>
                {new Date(entry.createdAt).toLocaleString()}
              </span>
            </div>
            <strong style={{ fontSize: '1.25rem' }}>{entry.score}</strong>
          </li>
        ))}
      </ol>

      <div>
        <Link to="/" style={{ color: '#2563eb' }}>
          Play again
        </Link>
      </div>
    </div>
  );
}
