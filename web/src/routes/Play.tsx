import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { QuestionCard } from '../components/QuestionCard';
import { api } from '../lib/api';
import type { QuestionPublic, ValidateAnswerResponse } from '../types/api';

const QUESTION_COUNT = 3;

export function Play() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const sessionId = searchParams.get('sessionId');
  const indexParam = Number(searchParams.get('q') ?? '0');
  const questionIndex = Number.isNaN(indexParam) ? 0 : indexParam;

  const storageKey = useMemo(() => (sessionId ? `miniquiz:questions:${sessionId}` : null), [sessionId]);

  const [questions, setQuestions] = useState<QuestionPublic[] | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [validation, setValidation] = useState<ValidateAnswerResponse | null>(null);
  const [validating, setValidating] = useState(false);

  useEffect(() => {
    if (!sessionId) {
      return;
    }

    if (!storageKey) {
      return;
    }

    const cached = sessionStorage.getItem(storageKey);
    if (cached && refreshVersion === 0) {
      setQuestions(JSON.parse(cached) as QuestionPublic[]);
      setLoading(false);
      setError(null);
      return;
    }

    let active = true;
    const fetchQuestions = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api.get<QuestionPublic[]>('/questions/random', {
          count: QUESTION_COUNT,
          category: 'general',
        });
        if (!active) return;
        setQuestions(data);
        sessionStorage.setItem(storageKey, JSON.stringify(data));
        if (refreshVersion > 0) {
          setRefreshVersion(0);
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load questions');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (!cached || refreshVersion > 0) {
      fetchQuestions();
    }

    return () => {
      active = false;
    };
  }, [sessionId, storageKey, refreshVersion]);

  useEffect(() => {
    if (questions && storageKey && questionIndex >= questions.length && sessionId) {
      sessionStorage.removeItem(storageKey);
      setQuestions(null);
      setSelectedIndex(null);
      setValidation(null);
      setRefreshVersion((value) => value + 1);
      const params = new URLSearchParams();
      params.set('sessionId', sessionId);
      params.set('q', '0');
      setSearchParams(params, { replace: true });
    }
  }, [questions, questionIndex, sessionId, storageKey, setSearchParams]);

  useEffect(() => {
    setSelectedIndex(null);
    setValidation(null);
  }, [questionIndex]);

  if (!sessionId) {
    return (
      <div>
        <h2>Session missing</h2>
        <p>Please start a new quiz from the home page.</p>
        <button type="button" onClick={() => navigate('/')}>Return Home</button>
      </div>
    );
  }

  if (loading || !questions) {
    return (
      <div>
        <h2>Loading questions…</h2>
        {error && <p style={{ color: '#dc2626' }}>{error}</p>}
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h2>Could not load questions</h2>
        <p>{error}</p>
        <button
          type="button"
          onClick={() => {
            if (storageKey) {
              sessionStorage.removeItem(storageKey);
            }
            setRefreshVersion((value) => value + 1);
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  const question = questions[questionIndex];

  if (!question) {
    return (
      <div>
        <h2>No questions available</h2>
        <button
          type="button"
          onClick={() => {
            if (storageKey) {
              sessionStorage.removeItem(storageKey);
            }
            setRefreshVersion((value) => value + 1);
          }}
        >
          Try Again
        </button>
      </div>
    );
  }

  const handleSelect = async (index: number) => {
    if (validating || validation) {
      return;
    }
    setSelectedIndex(index);
    setValidating(true);
    try {
      const result = await api.post<ValidateAnswerResponse>('/answers/validate', {
        questionId: question.id,
        selectedIndex: index,
        sessionId,
      });
      setValidation(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Validation failed');
    } finally {
      setValidating(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <QuestionCard
        prompt={question.prompt}
        options={question.options}
        onSelect={handleSelect}
        selectedIndex={selectedIndex ?? undefined}
        correctIndex={validation ? validation.correctIndex : undefined}
        disabled={validating}
      />

      {validation && (
        <div
          style={{
            background: validation.correct ? '#dcfce7' : '#fee2e2',
            color: validation.correct ? '#166534' : '#991b1b',
            padding: '1rem',
            borderRadius: '0.75rem',
          }}
        >
          <strong>{validation.correct ? 'Correct!' : 'Not quite…'}</strong>
          <p style={{ marginTop: '0.5rem' }}>{validation.explanation}</p>
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button type="button" onClick={() => navigate('/')} style={{ background: 'transparent', border: 'none', color: '#6b7280', cursor: 'pointer' }}>
          Cancel
        </button>
        <button
          type="button"
          disabled={!validation}
          onClick={() => {
            if (!validation) return;
            const params = new URLSearchParams();
            params.set('sessionId', sessionId);
            params.set('questionId', question.id);
            params.set('correct', String(validation.correct));
            params.set('nextIndex', String(questionIndex + 1));
            navigate(`/update?${params.toString()}`);
          }}
          style={{
            marginLeft: 'auto',
            background: validation ? '#2563eb' : '#d1d5db',
            color: '#fff',
            padding: '0.75rem 1.5rem',
            borderRadius: '999px',
            border: 'none',
            fontSize: '1rem',
            cursor: validation ? 'pointer' : 'not-allowed',
          }}
        >
          Next
        </button>
      </div>
    </div>
  );
}
