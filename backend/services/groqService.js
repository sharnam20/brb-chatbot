const Groq = require('groq-sdk');

let groq = null;
function getClient() {
  if (!groq) groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  return groq;
}

async function classifyWithLLM(answers) {
  try {
    const transcript = answers.map((a, i) => `Q${i + 1}: ${a.question}\nA: ${a.answer}`).join('\n\n');
    const chat = await getClient().chat.completions.create({
      model: 'llama3-8b-8192',
      messages: [
        {
          role: 'system',
          content: `You are a B2B strategy expert. Classify a founder into exactly ONE of these buckets based on their discovery answers:
GTM - needs go-to-market strategy, channel definition, ICP clarity
Sales - needs sales process, pipeline, conversion improvement
Pricing - needs pricing strategy, packaging, monetization
Brand - needs brand positioning, messaging, differentiation
Ops - needs operational efficiency, process documentation, scaling systems

Respond with ONLY the bucket name, nothing else.`
        },
        { role: 'user', content: `Founder transcript:\n\n${transcript}\n\nBucket:` }
      ],
      max_tokens: 10,
      temperature: 0.1
    });
    const result = chat.choices[0]?.message?.content?.trim();
    const valid = ['GTM', 'Sales', 'Pricing', 'Brand', 'Ops'];
    return valid.includes(result) ? result : null;
  } catch (e) {
    console.error('LLM classify error:', e.message);
    return null;
  }
}

async function generateBriefWithLLM(session) {
  const transcript = session.answers.map((a, i) => `Q${i + 1} [${a.spinType}]: ${a.question}\nFounder: ${a.answer}`).join('\n\n');

  const bucketEngagement = {
    GTM: 'Go-To-Market Strategy Sprint — define ICP, channels, and 90-day acquisition plan',
    Sales: 'Sales System Build — create repeatable pipeline, scripts, and conversion playbook',
    Pricing: 'Pricing Architecture Workshop — value-based pricing model and packaging strategy',
    Brand: 'Brand Positioning Sprint — messaging framework, differentiation, and content strategy',
    Ops: 'Operations Scaling Program — process documentation, automation, and team structure'
  };

  try {
    const chat = await getClient().chat.completions.create({
      model: 'llama3-8b-8192',
      messages: [
        {
          role: 'system',
          content: `You are a senior B2B strategy consultant. Generate a concise founder discovery brief in Markdown. Be specific, actionable, and direct. No fluff.`
        },
        {
          role: 'user',
          content: `Generate a discovery brief for this founder.

Transcript:
${transcript}

Assigned Bucket: ${session.bucket}
Recommended Engagement: ${bucketEngagement[session.bucket]}

Use EXACTLY this structure:
# Founder Discovery Brief

## Founder Profile
[2-3 sentences about their business stage and context]

## Problem Summary
[The core problem in 2-3 sentences]

## Key Findings
- [Finding 1]
- [Finding 2]
- [Finding 3]

## Assigned Bucket
**${session.bucket}**

## Recommended Engagement
${bucketEngagement[session.bucket]}

## 3 Immediate Actions
1. [Action 1]
2. [Action 2]
3. [Action 3]

## Risk Assessment
[1-2 sentences on biggest risk if nothing changes]

## Next Steps
[Concrete next step to begin engagement]`
        }
      ],
      max_tokens: 800,
      temperature: 0.4
    });
    return chat.choices[0]?.message?.content?.trim();
  } catch (e) {
    console.error('LLM brief error:', e.message);
    return null;
  }
}

module.exports = { classifyWithLLM, generateBriefWithLLM };
