import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import axios from 'axios';

const BUCKETS = [
  { name: 'GTM', color: 'bg-purple-500', desc: 'Go-To-Market Strategy' },
  { name: 'Sales', color: 'bg-blue-500', desc: 'Sales System Build' },
  { name: 'Pricing', color: 'bg-green-500', desc: 'Pricing Architecture' },
  { name: 'Brand', color: 'bg-pink-500', desc: 'Brand Positioning' },
  { name: 'Ops', color: 'bg-orange-500', desc: 'Operations Scaling' },
];

export default function Landing() {
  const navigate = useNavigate();
  const [resumeId, setResumeId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function startNew() {
    setLoading(true);
    setError('');
    try {
      const { data } = await axios.post('/api/chat/start');
      navigate('/chat', { state: { session: data } });
    } catch {
      setError('Failed to start session. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }

  async function resumeSession() {
    if (!resumeId.trim()) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await axios.post(`/api/chat/resume/${resumeId.trim()}`);
      if (data.completed) {
        navigate(`/results/${resumeId.trim()}`);
      } else {
        navigate('/chat', { state: { session: data, resuming: true } });
      }
    } catch {
      setError('Session not found. Check your session ID.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Nav */}
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-bold text-indigo-400">B2B Strategy Intake</span>
        <button onClick={() => navigate('/history')} className="text-sm text-gray-400 hover:text-white transition">
          Session History →
        </button>
      </nav>

      {/* Hero */}
      <div className="max-w-4xl mx-auto px-6 pt-20 pb-12 text-center">
        <div className="inline-block bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold px-3 py-1 rounded-full mb-6 uppercase tracking-widest">
          SPIN Methodology · 8 Questions · AI-Powered
        </div>
        <h1 className="text-5xl font-extrabold mb-4 leading-tight">
          Discover Your B2B<br />
          <span className="text-indigo-400">Strategy Gap</span>
        </h1>
        <p className="text-gray-400 text-lg mb-10 max-w-xl mx-auto">
          Answer 8 targeted discovery questions. Get classified into your primary strategy bucket and receive a personalized engagement brief.
        </p>

        <button
          onClick={startNew}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold px-8 py-4 rounded-xl text-lg transition-all shadow-lg shadow-indigo-500/20 mb-4"
        >
          {loading ? 'Starting...' : 'Start Discovery Session →'}
        </button>

        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}

        {/* Resume */}
        <div className="mt-8 flex items-center gap-3 max-w-md mx-auto">
          <input
            value={resumeId}
            onChange={e => setResumeId(e.target.value)}
            placeholder="Paste session ID to resume..."
            className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={resumeSession}
            disabled={loading || !resumeId.trim()}
            className="bg-gray-800 hover:bg-gray-700 disabled:opacity-40 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
          >
            Resume
          </button>
        </div>
      </div>

      {/* Buckets */}
      <div className="max-w-4xl mx-auto px-6 pb-20">
        <p className="text-center text-gray-500 text-sm mb-6 uppercase tracking-widest">5 Engagement Buckets</p>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {BUCKETS.map(b => (
            <div key={b.name} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center hover:border-gray-600 transition">
              <div className={`w-8 h-8 ${b.color} rounded-lg mx-auto mb-2`} />
              <div className="font-bold text-sm">{b.name}</div>
              <div className="text-gray-500 text-xs mt-1">{b.desc}</div>
            </div>
          ))}
        </div>

        {/* How it works */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { step: '01', title: '8 SPIN Questions', desc: 'Situation, Problem, Implication, Need-Payoff — dynamically branched based on your answers.' },
            { step: '02', title: 'AI Classification', desc: 'Rule-based scoring + LLM analysis classifies you into the most relevant strategy bucket.' },
            { step: '03', title: 'Downloadable Brief', desc: 'Get a personalized Markdown brief with findings, actions, and next steps.' },
          ].map(item => (
            <div key={item.step} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <div className="text-indigo-400 text-xs font-bold mb-2">{item.step}</div>
              <div className="font-semibold mb-1">{item.title}</div>
              <div className="text-gray-400 text-sm">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
