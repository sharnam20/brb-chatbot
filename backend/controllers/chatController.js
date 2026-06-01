const { v4: uuidv4 } = require('uuid');
const ChatSession = require('../models/ChatSession');
const GeneratedBrief = require('../models/GeneratedBrief');
const { QUESTION_BANK, scoreAnswer, classifyFromScores, selectNextQuestion } = require('../services/questionBank');
const { classifyWithLLM } = require('../services/groqService');
const { generateBrief } = require('../services/briefGenerator');

const TOTAL_QUESTIONS = 8;

// ── Helpers ────────────────────────────────────────────────────────────────

function buildTotalScores(answers) {
  const totals = { Sales: 0, Brand: 0, Pricing: 0, GTM: 0, Ops: 0 };
  for (const a of answers) {
    const s = scoreAnswer(a.answer);
    for (const b of Object.keys(totals)) totals[b] += s[b];
  }
  return totals;
}

async function classifySession(answers) {
  const ruleResult = classifyFromScores(buildTotalScores(answers));
  const llmResult = await classifyWithLLM(answers);
  // LLM wins if available, else rule-based
  return llmResult || ruleResult;
}

function getNextQuestion(session) {
  const idx = session.currentQuestionIndex;

  if (idx === 0) return { ...QUESTION_BANK.opening, questionNumber: 1 };
  if (idx === TOTAL_QUESTIONS - 1) return { ...QUESTION_BANK.closing, questionNumber: TOTAL_QUESTIONS };

  const q = selectNextQuestion(session.answers, session.askedQuestions, idx);
  return q ? { ...q, questionNumber: idx + 1 } : null;
}

// ── Controllers ────────────────────────────────────────────────────────────

async function startSession(req, res) {
  try {
    const sessionId = uuidv4();
    const session = await ChatSession.create({ sessionId });
    const firstQ = QUESTION_BANK.opening;
    session.askedQuestions.push(firstQ.id);
    await session.save();

    res.json({
      sessionId,
      question: firstQ.text,
      questionId: firstQ.id,
      spinType: firstQ.spinType,
      questionNumber: 1,
      totalQuestions: TOTAL_QUESTIONS
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

async function answerQuestion(req, res) {
  try {
    const { sessionId, answer, questionId, question, spinType } = req.body;
    if (!sessionId || !answer) return res.status(400).json({ error: 'sessionId and answer required' });

    const session = await ChatSession.findOne({ sessionId });
    if (!session) return res.status(404).json({ error: 'Session not found' });
    if (session.completed) return res.status(400).json({ error: 'Session already completed' });

    // Score and store answer
    const scores = scoreAnswer(answer);
    const topBucket = classifyFromScores(scores);
    session.answers.push({ question, answer, spinType: spinType || 'S', bucket: topBucket });
    session.currentQuestionIndex += 1;

    // Check if done
    if (session.currentQuestionIndex >= TOTAL_QUESTIONS) {
      session.bucket = await classifySession(session.answers);
      session.completed = true;
      await session.save();
      return res.json({
        completed: true,
        bucket: session.bucket,
        sessionId,
        totalQuestions: TOTAL_QUESTIONS,
        questionNumber: TOTAL_QUESTIONS
      });
    }

    // Get next question
    const nextQ = getNextQuestion(session);
    if (!nextQ) {
      session.bucket = await classifySession(session.answers);
      session.completed = true;
      await session.save();
      return res.json({ completed: true, bucket: session.bucket, sessionId });
    }

    if (!session.askedQuestions.includes(nextQ.id)) {
      session.askedQuestions.push(nextQ.id);
    }
    await session.save();

    res.json({
      completed: false,
      question: nextQ.text,
      questionId: nextQ.id,
      spinType: nextQ.spinType,
      questionNumber: session.currentQuestionIndex + 1,
      totalQuestions: TOTAL_QUESTIONS,
      sessionId
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

async function resumeSession(req, res) {
  try {
    const { sessionId } = req.params;
    const session = await ChatSession.findOne({ sessionId });
    if (!session) return res.status(404).json({ error: 'Session not found' });

    if (session.completed) {
      const brief = await GeneratedBrief.findOne({ sessionId });
      return res.json({ completed: true, bucket: session.bucket, sessionId, brief: brief?.markdown });
    }

    const nextQ = getNextQuestion(session);
    res.json({
      sessionId,
      completed: false,
      question: nextQ?.text,
      questionId: nextQ?.id,
      spinType: nextQ?.spinType,
      questionNumber: session.currentQuestionIndex + 1,
      totalQuestions: TOTAL_QUESTIONS,
      answers: session.answers
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

async function generateBriefHandler(req, res) {
  try {
    const { sessionId } = req.body;
    const session = await ChatSession.findOne({ sessionId });
    if (!session) return res.status(404).json({ error: 'Session not found' });
    if (!session.completed) return res.status(400).json({ error: 'Session not completed yet' });

    // Return cached brief if exists
    const existing = await GeneratedBrief.findOne({ sessionId });
    if (existing) return res.json({ markdown: existing.markdown, bucket: existing.bucket });

    const markdown = await generateBrief(session);
    await GeneratedBrief.create({ sessionId, bucket: session.bucket, markdown });

    res.json({ markdown, bucket: session.bucket });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

async function getHistory(req, res) {
  try {
    const { sessionId } = req.params;
    const session = await ChatSession.findOne({ sessionId });
    if (!session) return res.status(404).json({ error: 'Session not found' });
    res.json(session);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

module.exports = { startSession, answerQuestion, resumeSession, generateBriefHandler, getHistory };
