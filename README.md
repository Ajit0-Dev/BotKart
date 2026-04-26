# BotKart 🤖

**AI-powered WhatsApp + Web Chat customer support bots for Indian D2C brands.**

BotKart is a multi-tenant SaaS where:
- D2C brands connect their WhatsApp number + Shopify store
- The AI bot handles orders, returns, product queries, and complaints
- Supports Hindi, Hinglish, and English conversations
- Brand owners get a live dashboard with real-time conversation management

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.11 + FastAPI |
| LLM | Groq API (llama3-70b-8192) — Free |
| Database | Supabase (PostgreSQL) — Free |
| Vector DB | ChromaDB (local) — Free |
| Embeddings | sentence-transformers (all-MiniLM-L6-v2) — Free |
| WhatsApp | Meta WhatsApp Cloud API — Free |
| Frontend | React 18 + Vite + TailwindCSS |
| Payments | Razorpay |

---

## Quick Start (Local Development)

### 1. Backend

```bash
cd backend

# Copy and fill in env vars
copy .env.example .env

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn app.main:app --reload --port 8000
```

Visit http://localhost:8000/docs to see all API endpoints.

### 2. Database Setup

1. Create a free account at [supabase.com](https://supabase.com)
2. Create a new project
3. Go to **SQL Editor** and paste the contents of `backend/app/db/schema.sql`
4. Copy your `SUPABASE_URL` and `SUPABASE_KEY` into `.env`

### 3. Frontend

```bash
cd frontend

# Copy and fill in the VITE_API_URL
copy .env.example .env     # or create a .env with VITE_API_URL=http://localhost:8000

# Install dependencies
npm install

# Run dev server
npm run dev
```

Visit http://localhost:5173 to see the app.

---

## Required API Keys (All Free Tiers)

### Groq (2 minutes)
1. Go to [console.groq.com](https://console.groq.com)
2. Sign up and create an API key
3. Add to `.env`: `GROQ_API_KEY=gsk_xxx...`

### Supabase (5 minutes)
1. Go to [supabase.com](https://supabase.com) → New Project
2. Run `schema.sql` in SQL Editor
3. Go to Project Settings → API → copy URL and anon key
4. Add to `.env`: `SUPABASE_URL=...` and `SUPABASE_KEY=...`

### WhatsApp Cloud API (15 minutes)
1. Go to [developers.facebook.com](https://developers.facebook.com)
2. Create a Meta Business account if needed
3. Create an App → Add WhatsApp product
4. Get your **Phone Number ID** and **Access Token** from WhatsApp → Getting Started
5. Set up Webhook:
   - URL: `https://your-backend.onrender.com/api/v1/webhook`
   - Verify Token: `botkart_webhook_verify_2024`
   - Subscribe to: `messages`

### Ngrok (For local WhatsApp webhook testing)
```bash
# Install ngrok: https://ngrok.com/download
ngrok http 8000
# Copy the HTTPS URL → use as your WhatsApp webhook URL
```

---

## Deploy to Production (Free)

### Backend → Render.com
1. Push your code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo → select the `backend/` folder
4. Set environment variables from your `.env`
5. Deploy!

### Frontend → Vercel
1. Go to [vercel.com](https://vercel.com) → New Project
2. Connect your GitHub repo → select the `frontend/` folder
3. Set `VITE_API_URL` to your Render backend URL
4. Deploy!

---

## Onboarding Your First Brand

1. Brand visits your Vercel URL and clicks **Sign Up Free**
2. They log in and go to **Settings → WhatsApp** → paste Phone ID + Token → Save
3. **Settings → Shopify** → paste store domain + token → Save → **Sync Catalogue**
4. **Settings → Bot Config** → set bot name, language, greeting → Save
5. Done! Their customers can now chat on WhatsApp and get AI responses

---

## Features

- 🤖 **AI Chat** — Groq LLM for fast, multilingual responses
- 📦 **Order Tracking** — Integrates directly with Shopify
- 🔄 **Return Handling** — Guided return/refund flows
- 🔍 **Product Q&A** — RAG-powered product catalogue search
- 👤 **Human Takeover** — Brand agents can take over any conversation
- 📊 **Analytics** — Conversation stats, intent breakdown, daily trends
- 💬 **Web Widget** — Embeddable chat widget for any website
- 🇮🇳 **Indian First** — Hindi, Hinglish, English support

---

## Project Structure

```
botkart/
├── backend/                  # FastAPI backend
│   ├── app/
│   │   ├── api/              # Route handlers
│   │   ├── core/             # Config, DB, security
│   │   ├── models/           # Pydantic schemas
│   │   ├── services/         # Business logic (AI, WhatsApp, Shopify, RAG)
│   │   └── db/               # schema.sql
│   └── requirements.txt
└── frontend/                 # React frontend
    └── src/
        ├── components/       # Reusable UI components
        ├── pages/            # Route pages
        ├── hooks/            # Custom React hooks
        └── lib/              # API client and utilities
```

---

## License

MIT © BotKart 2024
