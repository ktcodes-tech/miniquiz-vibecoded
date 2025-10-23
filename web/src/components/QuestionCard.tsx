import type { FC } from 'react';

interface QuestionCardProps {
  prompt: string;
  options: string[];
  onSelect: (index: number) => void;
  selectedIndex?: number;
  correctIndex?: number;
  disabled?: boolean;
}

export const QuestionCard: FC<QuestionCardProps> = ({
  prompt,
  options,
  onSelect,
  selectedIndex,
  correctIndex,
  disabled = false,
}) => {
  return (
    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 2px 6px rgba(15, 23, 42, 0.08)' }}>
      <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', fontWeight: 600 }}>{prompt}</h2>
      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {options.map((option, index) => {
          const isSelected = selectedIndex === index;
          const isCorrect = correctIndex === index;
          let background = '#f1f5f9';
          let color = '#111827';

          if (typeof correctIndex === 'number') {
            if (isCorrect) {
              background = '#dcfce7';
              color = '#166534';
            } else if (isSelected) {
              background = '#fee2e2';
              color = '#991b1b';
            }
          } else if (isSelected) {
            background = '#e0e7ff';
            color = '#3730a3';
          }

          return (
            <button
              key={option}
              type="button"
              onClick={() => onSelect(index)}
              disabled={disabled || typeof correctIndex === 'number'}
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '999px',
                border: 'none',
                textAlign: 'left',
                fontSize: '1rem',
                cursor: disabled || typeof correctIndex === 'number' ? 'default' : 'pointer',
                background,
                color,
                transition: 'background 0.2s ease',
              }}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
};
