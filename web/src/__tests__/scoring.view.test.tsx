import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import type { ScoreState, SessionState } from '../types/api';

vi.mock('../lib/api', () => {
  return {
    api: {
      post: vi.fn(),
      get: vi.fn(),
    },
  };
});

const { Update } = await import('../routes/Update');
const { api } = await import('../lib/api');

const mockedPost = api.post as unknown as ReturnType<typeof vi.fn>;
const mockedGet = api.get as unknown as ReturnType<typeof vi.fn>;

describe('Update route', () => {
  it('renders score and navigation actions', async () => {
    const score: ScoreState = {
      sessionId: 'session-1',
      totalAnswered: 2,
      correctCount: 2,
      currentScore: 20,
    };

    const session: SessionState = {
      sessionId: 'session-1',
      remainingSec: 42,
      status: 'RUNNING',
    };

    mockedPost.mockResolvedValue(score);
    mockedGet.mockResolvedValue(session);

    render(
      <MemoryRouter initialEntries={[
        '/update?sessionId=session-1&questionId=q-1&correct=true&nextIndex=1',
      ]}>
        <Routes>
          <Route path="/update" element={<Update />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => expect(mockedPost).toHaveBeenCalled());

    expect(await screen.findByText(/Great job/)).toBeInTheDocument();
    expect(screen.getByText(/Score:/)).toHaveTextContent('Score: 20');
    expect(screen.getByText(/Questions answered/)).toHaveTextContent('Questions answered: 2');
    expect(screen.getByRole('button', { name: /Next Question/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Finish/i })).toBeEnabled();
  });
});
