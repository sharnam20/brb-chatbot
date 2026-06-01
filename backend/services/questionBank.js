// SPIN Question Bank with state-aware branching
// spinType: S=Situation, P=Problem, I=Implication, N=Need-Payoff
// bucket: which bucket this question scores toward
// trigger: keyword in previous answer that routes here

const QUESTION_BANK = {
  // ── OPENING (always asked first) ──────────────────────────────────────────
  opening: {
    id: 'q_opening',
    text: "Tell me about your business — what do you sell, who do you sell it to, and how long have you been operating?",
    spinType: 'S',
    bucket: null,
    isOpening: true
  },

  // ── SITUATION QUESTIONS ───────────────────────────────────────────────────
  situation: [
    {
      id: 'q_s1',
      text: "How does your current sales process look from first contact to closed deal?",
      spinType: 'S',
      bucket: 'Sales',
      triggers: ['sales', 'revenue', 'deals', 'pipeline', 'close', 'quota']
    },
    {
      id: 'q_s2',
      text: "How would you describe your brand's current market positioning compared to competitors?",
      spinType: 'S',
      bucket: 'Brand',
      triggers: ['brand', 'marketing', 'awareness', 'positioning', 'identity', 'perception']
    },
    {
      id: 'q_s3',
      text: "Walk me through how you currently determine your pricing — is it cost-plus, value-based, or competitive?",
      spinType: 'S',
      bucket: 'Pricing',
      triggers: ['pricing', 'price', 'cost', 'margin', 'revenue model', 'monetize']
    },
    {
      id: 'q_s4',
      text: "What does your current go-to-market motion look like — inbound, outbound, partnerships, or a mix?",
      spinType: 'S',
      bucket: 'GTM',
      triggers: ['go-to-market', 'gtm', 'launch', 'market entry', 'channel', 'distribution']
    },
    {
      id: 'q_s5',
      text: "How are your internal operations structured — do you have documented processes or is it mostly tribal knowledge?",
      spinType: 'S',
      bucket: 'Ops',
      triggers: ['operations', 'ops', 'process', 'team', 'workflow', 'systems', 'scale']
    }
  ],

  // ── PROBLEM QUESTIONS ─────────────────────────────────────────────────────
  problem: [
    {
      id: 'q_p1',
      text: "How many qualified leads do you generate monthly, and what percentage convert to paying customers?",
      spinType: 'P',
      bucket: 'Sales',
      triggers: ['leads', 'conversion', 'pipeline', 'prospects', 'outreach']
    },
    {
      id: 'q_p2',
      text: "What's the biggest obstacle preventing your brand from being the obvious choice in your market?",
      spinType: 'P',
      bucket: 'Brand',
      triggers: ['brand', 'recognition', 'trust', 'credibility', 'differentiation']
    },
    {
      id: 'q_p3',
      text: "Have you experienced pricing objections from prospects, and how do you typically handle them?",
      spinType: 'P',
      bucket: 'Pricing',
      triggers: ['pricing objection', 'too expensive', 'discount', 'negotiate', 'price sensitivity']
    },
    {
      id: 'q_p4',
      text: "What's the single biggest bottleneck preventing you from acquiring new customers at scale?",
      spinType: 'P',
      bucket: 'GTM',
      triggers: ['acquisition', 'growth', 'scale', 'customers', 'market']
    },
    {
      id: 'q_p5',
      text: "What internal process causes the most delays or errors in delivering value to your customers?",
      spinType: 'P',
      bucket: 'Ops',
      triggers: ['delay', 'bottleneck', 'inefficiency', 'manual', 'error', 'slow']
    }
  ],

  // ── IMPLICATION QUESTIONS ─────────────────────────────────────────────────
  implication: [
    {
      id: 'q_i1',
      text: "If your sales conversion rate stays where it is for the next 12 months, what does that mean for your revenue targets?",
      spinType: 'I',
      bucket: 'Sales',
      triggers: ['conversion', 'revenue', 'target', 'quota', 'forecast']
    },
    {
      id: 'q_i2',
      text: "If prospects can't clearly differentiate you from competitors, how does that affect your ability to charge premium prices?",
      spinType: 'I',
      bucket: 'Brand',
      triggers: ['differentiate', 'premium', 'commodity', 'compete', 'positioning']
    },
    {
      id: 'q_i3',
      text: "If you continue discounting to close deals, what's the long-term impact on your unit economics and growth?",
      spinType: 'I',
      bucket: 'Pricing',
      triggers: ['discount', 'margin', 'unit economics', 'profitability', 'churn']
    },
    {
      id: 'q_i4',
      text: "If your current GTM motion doesn't scale, what's the risk to your runway and investor confidence?",
      spinType: 'I',
      bucket: 'GTM',
      triggers: ['runway', 'investor', 'scale', 'growth rate', 'traction']
    },
    {
      id: 'q_i5',
      text: "If operational inefficiencies continue, how does that affect your team's capacity to take on more customers?",
      spinType: 'I',
      bucket: 'Ops',
      triggers: ['capacity', 'team', 'burnout', 'headcount', 'throughput']
    }
  ],

  // ── NEED-PAYOFF QUESTIONS ─────────────────────────────────────────────────
  needPayoff: [
    {
      id: 'q_n1',
      text: "If you had a repeatable, predictable sales system in place, how would that change your growth trajectory?",
      spinType: 'N',
      bucket: 'Sales',
      triggers: ['repeatable', 'predictable', 'system', 'playbook', 'process']
    },
    {
      id: 'q_n2',
      text: "If your brand clearly communicated your unique value, what new market segments could you realistically enter?",
      spinType: 'N',
      bucket: 'Brand',
      triggers: ['value proposition', 'messaging', 'segment', 'expand', 'new market']
    },
    {
      id: 'q_n3',
      text: "If you had a pricing strategy that maximized revenue without losing deals, what would that be worth annually?",
      spinType: 'N',
      bucket: 'Pricing',
      triggers: ['maximize', 'revenue', 'worth', 'value', 'annual']
    },
    {
      id: 'q_n4',
      text: "If you had a clear GTM playbook with defined channels and ICP, how quickly could you hit your next revenue milestone?",
      spinType: 'N',
      bucket: 'GTM',
      triggers: ['playbook', 'ICP', 'milestone', 'channel', 'revenue']
    },
    {
      id: 'q_n5',
      text: "If your operations ran on documented, automated processes, how many more customers could your current team support?",
      spinType: 'N',
      bucket: 'Ops',
      triggers: ['automate', 'documented', 'support', 'customers', 'team size']
    }
  ],

  // ── CLOSING (always asked last before classification) ─────────────────────
  closing: {
    id: 'q_closing',
    text: "In one sentence, what's the #1 outcome you need to achieve in the next 90 days to consider this year a success?",
    spinType: 'N',
    bucket: null,
    isClosing: true
  }
};

// Keywords → bucket scoring map
const BUCKET_KEYWORDS = {
  Sales: ['sales', 'leads', 'pipeline', 'conversion', 'deals', 'quota', 'revenue', 'close', 'prospect', 'crm', 'outreach', 'cold', 'demo', 'proposal'],
  Brand: ['brand', 'marketing', 'awareness', 'positioning', 'identity', 'perception', 'messaging', 'content', 'social', 'pr', 'reputation', 'differentiat', 'story'],
  Pricing: ['pricing', 'price', 'cost', 'margin', 'discount', 'value', 'monetize', 'revenue model', 'tier', 'package', 'subscription', 'churn', 'ltv', 'arpu'],
  GTM: ['go-to-market', 'gtm', 'launch', 'channel', 'distribution', 'icp', 'acquisition', 'growth', 'market entry', 'partnership', 'traction', 'product-market'],
  Ops: ['operations', 'ops', 'process', 'workflow', 'system', 'team', 'scale', 'automate', 'efficiency', 'bottleneck', 'delay', 'manual', 'infrastructure', 'hiring']
};

function scoreAnswer(text) {
  const lower = text.toLowerCase();
  const scores = { Sales: 0, Brand: 0, Pricing: 0, GTM: 0, Ops: 0 };
  for (const [bucket, keywords] of Object.entries(BUCKET_KEYWORDS)) {
    for (const kw of keywords) {
      if (lower.includes(kw)) scores[bucket]++;
    }
  }
  return scores;
}

function classifyFromScores(totalScores) {
  return Object.entries(totalScores).sort((a, b) => b[1] - a[1])[0][0];
}

function selectNextQuestion(answers, askedIds, questionIndex) {
  // Build cumulative scores from all answers so far
  const totalScores = { Sales: 0, Brand: 0, Pricing: 0, GTM: 0, Ops: 0 };
  for (const a of answers) {
    const s = scoreAnswer(a.answer);
    for (const b of Object.keys(totalScores)) totalScores[b] += s[b];
  }

  // Determine which SPIN phase we're in based on question index
  // Q1=opening, Q2-3=Situation, Q4-5=Problem, Q6-7=Implication, Q8=closing
  let pool;
  if (questionIndex <= 2) pool = QUESTION_BANK.situation;
  else if (questionIndex <= 4) pool = QUESTION_BANK.problem;
  else if (questionIndex <= 6) pool = QUESTION_BANK.implication;
  else pool = QUESTION_BANK.needPayoff;

  // Get last answer text for trigger matching
  const lastAnswer = answers.length > 0 ? answers[answers.length - 1].answer.toLowerCase() : '';

  // First try trigger-based matching
  let candidate = pool.find(q =>
    !askedIds.includes(q.id) &&
    q.triggers.some(t => lastAnswer.includes(t))
  );

  // Fall back to highest-scoring bucket question not yet asked
  if (!candidate) {
    const leadingBucket = classifyFromScores(totalScores);
    candidate = pool.find(q => !askedIds.includes(q.id) && q.bucket === leadingBucket);
  }

  // Final fallback: any unasked question from pool
  if (!candidate) {
    candidate = pool.find(q => !askedIds.includes(q.id));
  }

  return candidate || null;
}

module.exports = { QUESTION_BANK, scoreAnswer, classifyFromScores, selectNextQuestion, BUCKET_KEYWORDS };
