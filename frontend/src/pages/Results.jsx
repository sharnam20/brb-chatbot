import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';

const BUCKET_META = {
  GTM:     { color: 'bg-purple-500', light: 'bg-purple-500/10 border-purple-500/30 text-purple-300', icon: '🚀' },
  Sales:   { color: 'bg-blue-500',   light: 'bg-blue-500/10 border-blue-500/30 text-blue-300',       icon: '💼' },
  Pricing: { color: 'bg-green-500',  light: 'bg-green-500/10 border-green-500/30 text-green-300',    icon: '💰' },
  Brand:   { color: 'bg-pink-500',   light: 'bg-pink-500/10 border-pink-500/30 text-pink-300',       icon: '🎯' },
  Ops:     { color: 'bg-orange-500', light: 'bg-orange-500/10 border-orange-500/30 text-orange-300', icon: '⚙️' },
};

export default function Results() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [brief, setBrief] = useState('');
  const [bucket, setBucket] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchBrief() {
      try {
        const { data } = await axios.post('/api/chat/generate-brief', { sessionId });
        setBrief(data.markdown);
        setBucket(data.bucket);
      } catch {
        setError('Failed to generate brief. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    fetchBrief();
  }, [sessionId]);

  function downloadBrief() {
    const blob = new Blob([brief], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `founder-brief-${sessionId.slice(0, 8)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const meta = BUCKET_META[bucket] || {};

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-bold text-indigo-400">B2B Strategy Intake</span>
        <button onClick={() => navigate('/')} className="text-sm text-gray-400 hover:text-white transition">
          ← New Session
        </button>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-10">
        {loading ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-400">Generating your strategy brief...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-red-400">{error}</p>
            <button onClick={() => window.location.reload()} className="mt-4 text-indigo-400 hover:text-indigo-300">
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* Bucket badge */}
            <div className="text-center mb-8">
              <div className={`inline-flex items-center gap-2 border rounded-full px-4 py-2 text-sm font-semibold mb-3 ${meta.light}`}>
                <span>{meta.icon}</span>
                <span>{bucket} Bucket</span>
              </div>
              <h1 className="text-3xl font-bold">Your Discovery Brief</h1>
              <p className="text-gray-400 text-sm mt-2">Session: <span className="font-mono">{sessionId}</span></p>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mb-8">
              <button
                onClick={downloadBrief}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2"
              >
                <span>⬇</span> Download Brief (.md)
              </button>
              <button
                onClick={() => navigate('/history')}
                className="bg-gray-800 hover:bg-gray-700 text-white font-semibold py-3 px-5 rounded-xl transition"
              >
                History
              </button>
            </div>

            {/* Brief content */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 prose prose-invert prose-sm max-w-none
              prose-headings:text-white prose-h1:text-2xl prose-h2:text-lg prose-h2:text-indigo-300
              prose-strong:text-white prose-li:text-gray-300 prose-p:text-gray-300">
              <ReactMarkdown>{brief}</ReactMarkdown>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
