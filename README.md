<<<<<<< HEAD
# B2B Strategy Intake Chatbot with State-Aware Branching

An AI-powered B2B discovery chatbot that conducts 8 SPIN-methodology questions, classifies founders into strategy buckets, and generates downloadable Markdown briefs.

## Tech Stack

- **Frontend**: React (Vite) + Tailwind CSS v4
- **Backend**: Node.js + Express.js
- **Database**: MongoDB (local)
- **AI**: Groq API (llama3-8b-8192) with rule-based fallback
- **Methodology**: SPIN Selling (Situation → Problem → Implication → Need-Payoff)

## Features

- ✅ 8 SPIN discovery questions with state-aware branching
- ✅ 5 engagement buckets: GTM, Sales, Pricing, Brand, Ops
- ✅ Dual classification: rule-based scoring + LLM-assisted
- ✅ Downloadable Markdown brief
- ✅ MongoDB session persistence
- ✅ Resumable conversations
- ✅ 12 founder personas for evaluation
- ✅ Automated evaluation script (target: 10/12 accuracy)

## Prerequisites

- Node.js 18+
- MongoDB running locally on port 27017
- Groq API key (free at https://console.groq.com)

## Setup

### 1. Clone / navigate to project

```bash
cd b2b-chatbot
```

### 2. Install all dependencies

```bash
npm install
npm run install:all
```

### 3. Configure environment

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/b2b_chatbot
GROQ_API_KEY=your_groq_api_key_here
```

Get a free Groq API key at: https://console.groq.com/keys

### 4. Start MongoDB

Make sure MongoDB is running locally:

```bash
# Windows (if installed as service)
net start MongoDB

# Or start manually
mongod --dbpath C:\data\db
```

### 5. Seed the database (optional)

```bash
cd backend
npm run seed
```

### 6. Run the application

From the root directory:

```bash
npm run dev
```

This starts:
- Backend: http://localhost:5000
- Frontend: http://localhost:5173

## Project Structure

```
b2b-chatbot/
├── backend/
│   ├── controllers/
│   │   └── chatController.js      # All business logic
│   ├── models/
│   │   ├── ChatSession.js         # Session schema
│   │   ├── FounderPersona.js      # Persona schema
│   │   └── GeneratedBrief.js      # Brief schema
│   ├── routes/
│   │   └── chat.js                # API routes
│   ├── services/
│   │   ├── questionBank.js        # SPIN questions + branching + scoring
│   │   ├── groqService.js         # LLM classification + brief generation
│   │   └── briefGenerator.js      # Brief assembly with fallback
│   ├── seed.js                    # Database seeder
│   ├── server.js                  # Express entry point
│   └── .env                       # Environment variables
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── Landing.jsx        # Home page
│       │   ├── Chat.jsx           # Chat interface
│       │   ├── Results.jsx        # Brief display + download
│       │   └── History.jsx        # Session history
│       ├── App.jsx
│       └── main.jsx
├── eval/
│   ├── personas.json              # 12 founder personas
│   ├── evaluate.js                # Evaluation script
│   └── package.json
├── transcripts/
│   ├── sales_path_transcript.md
│   ├── brand_path_transcript.md
│   └── pricing_ops_transcripts.md
└── package.json                   # Root with concurrently
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/start` | Start new session, returns first question |
| POST | `/api/chat/answer` | Submit answer, returns next question |
| POST | `/api/chat/resume/:sessionId` | Resume existing session |
| POST | `/api/chat/generate-brief` | Generate Markdown brief |
| GET  | `/api/chat/history/:sessionId` | Get session data |

## State-Aware Branching

The question engine uses a 3-tier selection strategy:

1. **Trigger matching** — keywords in the last answer route to the most relevant question
2. **Score-based** — cumulative bucket scores determine the leading theme
3. **Fallback** — any unasked question from the current SPIN phase

### Question Flow

```
Q1: Opening (always)
Q2-3: Situation phase (branched by topic)
Q4-5: Problem phase (branched by topic)
Q6-7: Implication phase (branched by topic)
Q8: Closing (always)
```

### Branch Paths

| Trigger Keywords | Path |
|-----------------|------|
| sales, leads, pipeline, deals | → Sales questions |
| brand, marketing, positioning | → Brand questions |
| pricing, cost, margin, discount | → Pricing questions |
| go-to-market, gtm, channel, ICP | → GTM questions |
| operations, process, workflow | → Ops questions |

## Classification Engine

### Rule-Based Scoring

Each answer is scored against 5 keyword dictionaries (14 keywords each). The bucket with the highest cumulative score wins.

### LLM-Assisted Classification

Groq's `llama3-8b-8192` model receives the full transcript and classifies into one of 5 buckets. LLM result takes precedence over rule-based when available.

## Engagement Buckets

| Bucket | Engagement |
|--------|-----------|
| GTM | Go-To-Market Strategy Sprint |
| Sales | Sales System Build |
| Pricing | Pricing Architecture Workshop |
| Brand | Brand Positioning Sprint |
| Ops | Operations Scaling Program |

## Running Evaluation

```bash
npm run evaluate
```

Runs all 12 personas through the classification engine and outputs:
- Per-persona results (expected vs actual)
- Per-bucket accuracy breakdown
- Overall accuracy score
- Saves `eval/eval_results.json`

Target: 10/12 (83.3%) accuracy

## Markdown Brief Structure

```markdown
# Founder Discovery Brief
## Founder Profile
## Problem Summary
## Key Findings
## Assigned Bucket
## Recommended Engagement
## 3 Immediate Actions
## Risk Assessment
## Next Steps
```

## Session Resume

Every session has a UUID. Copy it from the chat header or history page and paste it into the resume field on the landing page to continue where you left off.

## Troubleshooting

**Backend won't start**: Check MongoDB is running and `GROQ_API_KEY` is set in `backend/.env`

**LLM errors**: The app falls back to rule-based classification automatically. Check your Groq API key.

**Frontend can't reach backend**: Ensure backend is on port 5000. The Vite proxy forwards `/api` requests automatically.
=======
# brb-chatbot
>>>>>>> 5a6183f49b5541be4ad2a534d468507dc3c5fd03
