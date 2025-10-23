import { Navigate, Route, Routes } from 'react-router-dom';
import { Leaderboard } from './routes/Leaderboard';
import { Home } from './routes/Home';
import { Play } from './routes/Play';
import { Start } from './routes/Start';
import { Summary } from './routes/Summary';
import { Update } from './routes/Update';

export default function App() {
  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', backgroundColor: '#f6f6f9', minHeight: '100vh' }}>
      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '2rem 1.5rem' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/start" element={<Start />} />
          <Route path="/play" element={<Play />} />
          <Route path="/update" element={<Update />} />
          <Route path="/summary" element={<Summary />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
