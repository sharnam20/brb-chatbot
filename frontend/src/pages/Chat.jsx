import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

const SPIN_LABELS = { S: 'Situation', P: 'Problem', I: 'Implication', N: 'Need-Payoff' };
const SPIN_COLORS = { S: 'bg-blue-500/20 text-blue-300', P: 'bg-yellow-500/20 text-yellow-300', I: 'bg-red-500/20 text-red-300', N: 'bg-green-500/20 text-green-300' };

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-4">
      <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold shrink-0">AI</div>
      <div className="bg-gray-800 border border-gray-700 rounded-2xl rounded-bl-sm px-4 py-3">
        <div className="flex gap-1 items-center h-4">
          {[0, 1, 2].map(i => (
            <span key={i} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ChatBubble({ msg }) {
  const isBot = msg.role === 'bot';
  return (
    <div className={`flex items-end gap-2 mb-4 ${isBot ? '' : 'flex-row-reverse'}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isBot ? 'bg-indigo-600' : 'bg-gray-700'}`}>
        {isBot ? 'AI' : 'You'}
      </div>
      <div className={`max-w-[75%] ${isBot ? 'bg-gray-800 border border-gray-700 rounded-2xl rounded-bl-sm' : 'bg-indigo-600 rounded-2xl rounded-br-sm'} px-4 py-3`}>
        {isBot && msg.spinType && (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full mb-2 inline-block ${SPIN_COLORS[msg.spinType]}`}>
            {SPIN_LABELS[msg.spinType]}
          </span>
        )}
        <p className="text-sm text-white leading-relaxed">{msg.text}</p>
      </div>
    </div>
  );
}

export default function Chat() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialSession = location.state?.session;
  const resuming = location.state?.resuming;

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [session, setSession] = useState(initialSession || null);
  const [typing, setTyping] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentQ, setCurrentQ] = useState(null);
  const bottomRef = useRef(null);

  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    if (!initialSession) {
      navigate('/');
      return;
    }
    // Persist session ID to localStorage for history
    const stored = JSON.parse(localStorage.getItem('b2b_sessions') || '[]');
    if (!stored.includes(initialSession.sessionId)) {
      localStorage.setItem('b2b_sessions', JSON.stringify([initialSession.sessionId, ...stored].slice(0, 50)));
    }
    // Restore previous answers if resuming
    if (resuming && initialSession.answers?.length > 0) {
      const restored = [];
      for (const a of initialSession.answers) {
        restored.push({ role: 'bot', text: a.question, spinType: a.spinType });
        restored.push({ role: 'user', text: a.answer });
      }
      setMessages(restored);
    }
    // Show first/next question
    if (initialSession.question) {
      setMessages(prev => [...prev, { role: 'bot', text: initialSession.question, spinType: initialSession.spinType }]);
      setCurrentQ({ id: initialSession.questionId, spinType: initialSession.spinType, text: initialSession.question });
    }
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  async function sendAnswer() {
    if (!input.trim() || loading) return;
    const answer = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: answer }]);
    setLoading(true);
    setTyping(true);

    try {
      const { data } = await axios.post('/api/chat/answer', {
        sessionId: session.sessionId,
        answer,
        questionId: currentQ?.id,
        question: currentQ?.text,
        spinType: currentQ?.spinType
      });

      setTyping(false);

      if (data.completed) {
        setMessages(prev => [...prev, {
          role: 'bot',
          text: `Discovery complete! You've been classified as a **${data.bucket}** founder. Generating your brief...`,
          spinType: null
        }]);
        setTimeout(() => navigate(`/results/${data.sessionId}`), 1500);
      } else {
        setMessages(prev => [...prev, { role: 'bot', text: data.question, spinType: data.spinType }]);
        setCurrentQ({ id: data.questionId, spinType: data.spinType, text: data.question });
        setSession(data);
      }
    } catch (e) {
      setTyping(false);
      setMessages(prev => [...prev, { role: 'bot', text: 'Something went wrong. Please try again.', spinType: null }]);
    } finally {
      setLoading(false);
    }
  }

  const questionNumber = session?.questionNumber || initialSession?.questionNumber || 1;
  const total = 8;
  const progress = Math.min(((questionNumber - 1) / total) * 100, 100);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Header */}
      <div className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-indigo-400">B2B Strategy Intake</span>
            <span className="text-xs text-gray-500 font-mono">
              {session?.sessionId?.slice(0, 8)}...
            </span>
          </div>
          {/* Progress bar */}
          <div className="flex items-center gap-3">
            <div className="flex-1 bg-gray-800 rounded-full h-2">
              <div
                className="bg-indigo-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs text-gray-400 whitespace-nowrap">
              {Math.min(questionNumber, total)}/{total}
            </span>
          </div>
          {/* Step dots */}
          <div className="flex gap-1.5 mt-2">
            {Array.from({ length: total }).map((_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-all ${i < questionNumber - 1 ? 'bg-indigo-500' : i === questionNumber - 1 ? 'bg-indigo-400' : 'bg-gray-800'}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="max-w-2xl mx-auto">
          {messages.map((msg, i) => <ChatBubble key={i} msg={msg} />)}
          {typing && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div className="border-t border-gray-800 px-6 py-4">
        <div className="max-w-2xl mx-auto flex gap-3">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendAnswer(); } }}
            placeholder="Type your answer... (Enter to send)"
            rows={2}
            className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 resize-none"
          />
          <button
            onClick={sendAnswer}
            disabled={loading || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold px-5 rounded-xl transition self-end pb-3 pt-3"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
