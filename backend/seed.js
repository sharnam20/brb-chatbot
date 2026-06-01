require('dotenv').config();
const mongoose = require('mongoose');
const FounderPersona = require('./models/FounderPersona');
const personas = require('../eval/personas.json');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await FounderPersona.deleteMany({});
  await FounderPersona.insertMany(personas);
  console.log(`✅ Seeded ${personas.length} founder personas`);
  await mongoose.disconnect();
}

seed().catch(e => { console.error(e); process.exit(1); });
