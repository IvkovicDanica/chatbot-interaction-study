# TechMart — Interaction-Aware Conversational Assistance Study Platform

A mock e-commerce website (TechMart) built for a within-subjects user study investigating how different levels of contextual awareness in chatbot assistants affect online shopping decisions.

## Study Design

Participants complete three product-selection tasks (laptops, smartphones, headphones) each under a different chatbot condition, using a 3x3 counterbalanced design (6 groups):

| Condition | Description |
|---|---|
| **Static** | Standard Q&A chatbot with no awareness of user behavior |
| **Context-Aware** | Chatbot that incorporates the user's browsing context (viewed products, cart, filters, interaction state) into its responses |
| **Proactive** | Context-aware chatbot that also initiates conversation when it detects hesitation, comparison struggles, or decision difficulty |

### Interaction States

The system detects five behavioral states from user events in real time:
- **Browsing** — general exploration
- **Comparing** — actively evaluating multiple products
- **Hesitating** — revisiting products, long dwell times
- **Struggling** — rapid filter changes, back-and-forth navigation
- **Decided** — product added to cart / purchased

### Task Scenarios

Each task gives the participant a realistic shopping goal:
1. **Laptops** — Find a laptop for remote work (video calls, documents, photo editing)
2. **Smartphones** — Find a smartphone with an excellent camera for travel photography
3. **Headphones** — Find headphones for a daily train commute (noise cancellation, comfort, battery)

### Data Collection

- Interaction events (clicks, page views, cart actions, searches, filters)
- Chat transcripts with context snapshots
- Proactive trigger logs (fired/suppressed)
- Post-task and post-study survey responses (Likert scales)

## Tech Stack

- **Framework:** Next.js 16 (App Router) with React 19
- **Styling:** Tailwind CSS 4
- **Database:** SQLite via better-sqlite3
- **LLM:** OpenAI API (gpt-4o-mini)
- **Language:** TypeScript
- **Simulation:** Playwright + OpenAI for automated participant simulation

## Project Structure

```
src/
├── app/                    # Next.js pages and API routes
│   ├── api/
│   │   ├── chat/           # Chat endpoint (all 3 conditions)
│   │   ├── events/         # Interaction event logging
│   │   ├── proactive/      # Proactive trigger evaluation
│   │   ├── session/        # Session & task management
│   │   ├── survey/         # Survey submission
│   │   ├── dashboard/      # Admin dashboard data
│   │   └── export/         # Data export
│   ├── admin/              # Admin dashboard
│   ├── cart/               # Cart page
│   ├── category/[slug]/    # Category browsing
│   ├── compare/            # Product comparison
│   ├── help/               # FAQ / help page
│   └── product/[id]/       # Product detail
├── components/
│   ├── chat/               # ChatWidget, ProactiveListener
│   ├── experiment/         # Onboarding, task flow, surveys
│   ├── layout/             # Header, StoreProvider, LanguageBar
│   ├── product/            # Product cards, detail, cart, compare views
│   └── tracking/           # InteractionTracker
├── data/                   # Product catalog JSON (EN + SR)
├── hooks/                  # useCart, useChat, useCompare, useSession
└── lib/                    # Core logic
    ├── db.ts               # Database connection & queries
    ├── experiment.ts       # Counterbalance table & task definitions
    ├── interaction-state.ts# Behavioral state detection
    ├── llm-client.ts       # OpenAI wrapper
    ├── prompt-builder.ts   # System prompts per condition
    ├── proactive-triggers.ts # Trigger rules & suppression
    ├── translations.ts     # i18n (English + Serbian)
    └── types.ts            # TypeScript types

db/
├── connection.ts           # SQLite connection setup
└── schema.sql              # Database schema

simulation/                 # Automated participant simulation
├── browser-agent.ts        # Playwright browser agent (LLM-driven)
└── run-simulation.ts       # Simulation runner
```

## Getting Started

### Prerequisites

- Node.js 18+
- An OpenAI API key

### Setup

```bash
# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local
# Then add your OpenAI API key to .env.local

# Seed the database
npm run seed

# Start development server
npm run dev
```

The app will be available at `http://localhost:3000`.

### Admin Dashboard

Visit `http://localhost:3000/admin` to view participant sessions, interaction data, and export study data.

### Running Simulations

Automated participant simulations use Playwright and OpenAI to generate realistic browsing behavior:

```bash
npm run simulate
npm run analyze-sim
```

## Environment Variables

| Variable | Description |
|---|---|
| `OPENAI_API_KEY` | OpenAI API key for chatbot responses and simulations |

## License

This project is part of academic research. All rights reserved.
