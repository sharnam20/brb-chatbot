import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BUCKET_COLORS = {
  GTM: 'text-purple-400 bg-purple-500/10',
  Sales: 'text-blue-400 bg-blue-500/10',
  Pricing: 'text-green-400 bg-green-500/10',
  Brand: 'text-pink-400 bg-pink-500/10',
  Ops: 'text-orange-400 bg-orange-500/10',
};

export default function History() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sessionId, setSessionId] = useState('');

  // Load from localStorage
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('b2b_sessions') || '[]');
    if (stored.length === 0) { setLoading(false); return; }

    Promise.all(stored.map(id => axios.get(`/api/chat/history/${id}`).then(r => r.data).catch(() => null)))
      .then(results => {
        setSessions(results.filter(Boolean));
        setLoading(false);
      });
  }, []);

  async function lookupSession() {
    if (!sessionId.trim()) return;
    try {
      const { data } = await axios.get(`/api/chat/history/${sessionId.trim()}`);
      setSessions(prev => {
        const exists = prev.find(s => s.sessionId === data.sessionId);
        return exists ? prev : [data, ...prev];
      });
      setSessionId('');
    } catch {
      alert('Session not found');
    }
  }

  function handleOpen(s) {
    if (s.completed) navigate(`/results/${s.sessionId}`);
    else navigate('/chat', { state: { session: { ...s, question: null }, resuming: true } });
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-bold text-indigo-400">B2B Strategy Intake</span>
        <button onClick={() => navigate('/')} className="text-sm text-gray-400 hover:text-white transition">
          ← Home
        </button>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold mb-2">Session History</h1>
        <p className="text-gray-400 text-sm mb-8">Look up any session by ID or view previously loaded sessions.</p>

        {/* Lookup */}
        <div className="flex gap-3 mb-8">
          <input
            value={sessionId}
            onChange={e => setSessionId(e.target.value)}
            placeholder="Enter session ID..."
            className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={lookupSession}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 rounded-xl transition"
          >
            Look Up
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading...</div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-gray-800 rounded-2xl">
            <p className="text-gray-500">No sessions found. Start a new discovery session.</p>
            <button onClick={() => navigate('/')} className="mt-4 text-indigo-400 hover:text-indigo-300 text-sm">
              Start Session →
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map(s => (
              <div
                key={s.sessionId}
                onClick={() => handleOpen(s)}
                className="bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-xl p-4 cursor-pointer transition flex items-center justify-between"
              >
                <div>
                  <div className="font-mono text-xs text-gray-500 mb-1">{s.sessionId}</div>
                  <div className="flex items-center gap-3">
                    {s.bucket && (
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${BUCKET_COLORS[s.bucket] || 'text-gray-400 bg-gray-800'}`}>
                        {s.bucket}
                      </span>
                    )}
                    <span className={`text-xs px-2 py-0.5 rounded-full ${s.completed ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                      {s.completed ? 'Completed' : `Q${s.currentQuestionIndex + 1}/8`}
                    </span>
                    <span className="text-xs text-gray-500">{new Date(s.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <span className="text-gray-600 text-sm">→</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
