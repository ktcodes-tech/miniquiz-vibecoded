import type { FC } from 'react';

interface TimerBadgeProps {
  remainingSec: number;
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = Math.max(0, seconds % 60)
    .toString()
    .padStart(2, '0');
  return `${minutes}:${secs}`;
}

export const TimerBadge: FC<TimerBadgeProps> = ({ remainingSec }) => {
  const isLow = remainingSec <= 10;
  const background = isLow ? '#fee2e2' : '#e0f2fe';
  const color = isLow ? '#b91c1c' : '#0c4a6e';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.35rem 0.75rem',
        borderRadius: '999px',
        background,
        color,
        fontWeight: 600,
      }}
    >
      ⏰ {formatTime(remainingSec)}
    </span>
  );
};
