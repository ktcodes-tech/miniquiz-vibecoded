import type { FC } from 'react';

interface ScoreBadgeProps {
  score: number;
}

export const ScoreBadge: FC<ScoreBadgeProps> = ({ score }) => {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.35rem 0.75rem',
        borderRadius: '999px',
        background: '#dcfce7',
        color: '#166534',
        fontWeight: 600,
      }}
    >
      🏆 Score: {score}
    </span>
  );
};
