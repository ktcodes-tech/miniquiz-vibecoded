import { useNavigate } from 'react-router-dom';

export function Home() {
  const navigate = useNavigate();

  return (
    <div style={{ textAlign: 'center' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', fontWeight: 700 }}>MiniQuiz</h1>
      <p style={{ color: '#475569', marginBottom: '2rem' }}>
        Quick-fire trivia with a live leaderboard. Ready when you are!
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <button
          type="button"
          onClick={() => navigate('/start')}
          style={{
            background: '#4f46e5',
            color: '#fff',
            padding: '0.75rem 1.5rem',
            borderRadius: '999px',
            border: 'none',
            fontSize: '1rem',
            cursor: 'pointer',
          }}
        >
          Start Quiz
        </button>
        <button
          type="button"
          onClick={() => navigate('/leaderboard')}
          style={{
            background: '#f1f5f9',
            color: '#1f2937',
            padding: '0.75rem 1.5rem',
            borderRadius: '999px',
            border: 'none',
            fontSize: '1rem',
            cursor: 'pointer',
          }}
        >
          Leaderboard
        </button>
      </div>
    </div>
  );
}
