require('dotenv').config({ path: '../backend/.env' });
const mongoose = require('mongoose');
const personas = require('./personas.json');
const { scoreAnswer, classifyFromScores } = require('../backend/services/questionBank');
const { classifyWithLLM } = require('../backend/services/groqService');

async function evaluatePersona(persona) {
  const totalScores = { Sales: 0, Brand: 0, Pricing: 0, GTM: 0, Ops: 0 };
  const answers = persona.answers.map((a, i) => ({
    question: `Question ${i + 1}`,
    answer: a,
    spinType: ['S', 'S', 'P', 'P', 'I', 'I', 'N', 'N'][i] || 'S'
  }));

  for (const a of answers) {
    const s = scoreAnswer(a.answer);
    for (const b of Object.keys(totalScores)) totalScores[b] += s[b];
  }

  const ruleResult = classifyFromScores(totalScores);

  let llmResult = null;
  try {
    llmResult = await classifyWithLLM(answers);
  } catch (e) {
    // LLM unavailable, use rule-based only
  }

  const finalResult = llmResult || ruleResult;
  const correct = finalResult === persona.expectedBucket;

  return {
    name: persona.name,
    expected: persona.expectedBucket,
    ruleResult,
    llmResult,
    finalResult,
    correct,
    scores: totalScores
  };
}

async function runEvaluation() {
  console.log('\n🔍 B2B Chatbot Classification Evaluation\n' + '='.repeat(50));

  const results = [];
  for (const persona of personas) {
    process.stdout.write(`  Evaluating: ${persona.name}...`);
    const result = await evaluatePersona(persona);
    results.push(result);
    console.log(result.correct ? ' ✅' : ` ❌ (got ${result.finalResult}, expected ${result.expected})`);
    // Small delay to avoid rate limiting
    await new Promise(r => setTimeout(r, 500));
  }

  const correct = results.filter(r => r.correct).length;
  const accuracy = ((correct / results.length) * 100).toFixed(1);

  console.log('\n' + '='.repeat(50));
  console.log('📊 CLASSIFICATION REPORT\n');

  // Per-bucket breakdown
  const buckets = ['GTM', 'Sales', 'Pricing', 'Brand', 'Ops'];
  for (const bucket of buckets) {
    const bucketResults = results.filter(r => r.expected === bucket);
    const bucketCorrect = bucketResults.filter(r => r.correct).length;
    console.log(`  ${bucket.padEnd(8)}: ${bucketCorrect}/${bucketResults.length} correct`);
  }

  console.log('\n' + '='.repeat(50));
  console.log(`  Total Accuracy: ${correct}/${results.length} (${accuracy}%)`);
  console.log(`  Target:         10/12 (83.3%)`);
  console.log(`  Status:         ${correct >= 10 ? '✅ PASSED' : '❌ BELOW TARGET'}`);
  console.log('='.repeat(50) + '\n');

  // Save results
  const fs = require('fs');
  const report = {
    timestamp: new Date().toISOString(),
    accuracy: `${accuracy}%`,
    correct,
    total: results.length,
    passed: correct >= 10,
    results
  };
  fs.writeFileSync('./eval_results.json', JSON.stringify(report, null, 2));
  console.log('  Results saved to eval/eval_results.json\n');

  process.exit(0);
}

runEvaluation().catch(e => { console.error(e); process.exit(1); });
