# AGENTS.md — DiaWise AI Technical Blueprint

This document details the architectural layout, core patterns, database structures, and engineering decisions implemented across the DiaWise AI codebase.

## 🏗️ System Architecture

DiaWise AI is constructed on **TanStack Start**, a full-stack React framework compiled and deployed as highly performant Netlify serverless functions and CDN edge-routing layers.

```
├── db/
│   ├── index.ts           # Initializes the Drizzle ORM client with `@netlify/database` adapter
│   └── schema.ts          # Complete type-safe Postgres schema definition
├── netlify/
│   └── database/
│       └── migrations/    # Automatically managed SQL schema migration logs
├── public/
│   ├── manifest.json      # PWA application metadata configuration
│   └── favicon.ico / png  # Static medical assets
└── src/
    ├── components/
    │   └── AuthContext.tsx # Central session state manager bridging Netlify Identity & profiles
    ├── routes/
    │   ├── __root.tsx     # Base clinical HTML document & global responsive layout shell
    │   ├── index.tsx      # High-impact medical landing page
    │   ├── auth.tsx       # Auth portal: logins, signups, Google OAuth, password reset
    │   ├── onboarding.tsx # 4-step wizard collecting clinical metadata and limits
    │   ├── dashboard.tsx  # Dynamic dashboard with Chart.js, KPI cards, and quick logs
    │   ├── glucose.tsx    # Comprehensive glucose historical logs, filtering, & analytics
    │   ├── weight.tsx     # Weight logs and automated BMI tracker
    │   ├── medications.tsx# Therapy database manager
    │   ├── coach.tsx      # AI diabetes coach conversational workspace
    │   ├── food.tsx       # South Asian / Middle Eastern Glycemic Index search library
    │   ├── education.tsx  # Interactive article library
    │   ├── reminders.tsx  # Clinical alarms manager
    │   ├── settings.tsx   # Granular biometric settings and targets modifier
    │   └── admin.tsx      # Platform administration panel
    ├── server/
    │   └── actions.ts     # Core TanStack Start server functions (RPC methods querying DB/AI)
    ├── router.tsx         # Instantiates file-based TanStack Router
    └── styles.css         # Global style imports (Tailwind CSS v4)
```

## 🛢️ Database Schema & ORM

Data storage uses a **Netlify Database (managed Postgres)**, driven by **Drizzle ORM** (`@beta`). All schema configurations live in `db/schema.ts` and map to snake_case Postgres conventions.

### Tables Configured:
1. **`profiles`**: Linked directly to the Netlify Identity text User ID. Stores names, gender, diabetes type (Prediabetes, Type 1, Type 2, Gestational), targets (low/high), latest HbA1c, height, weight, and goals.
2. **`glucose_logs`**: Historical blood glucose readings. Columns: `id`, `user_id`, `reading`, `reading_type`, `date_time`, `notes`.
3. **`weight_logs`**: Historical weight readings. Columns: `id`, `user_id`, `weight`, `date_time`.
4. **`medications`**: Prescribed therapies. Columns: `id`, `user_id`, `medication_name`, `dose`, `frequency`, `notes`.
5. **`reminders`**: Custom notifications. Columns: `id`, `user_id`, `title`, `type`, `time`, `days`, `is_active`.
6. **`articles`**: Professional educational content. Columns: `id`, `title`, `content`, `category`, `author`, `created_at`.
7. **`chat_history`**: Backlog of user queries and clinical responses. Columns: `id`, `user_id`, `message`, `sender` (user / ai), `created_at`.

## 🤖 AI Coaching Pipeline

The AI Coach leverages **Netlify AI Gateway** with OpenAI's `gpt-4o-mini` model, executing zero-config instantiations inside our secure `askCoach` server action.

* **Context-Driven Prompting**: On every chat message, the system reads the user's diabetes type, weight trajectory, latest glucose logs, HbA1c, and medication list. It injects this metadata into a systemic instruction set derived from endocrine guidelines.
* **Clinical Boundary Guards**: Strict systemic boundaries prevent the coach from diagnosing, changing doses, or replacing a human endocrinologist. A hard-coded Horizontal Rule Disclaimer is enforced on all completions.

## 🔐 Session Management

Authentication is run via **Netlify Identity**, handled cleanly in our unified headless `AuthProvider` (`src/components/AuthContext.tsx`).
* Logs in, signs up, processes OAuth redirects, manages passwords, and automatically pulls the user's database `profile` in real-time.
* Restricts access to clinical paths unless the user is securely logged in.

## 🎨 Design System & Aesthetics

* **Colors**: Professional healthcare-centric color palette. White backdrops, soft slate backgrounds, supportive teals (`#0d9488`), and medical blues (`#1e3a8a`).
* **UX Layout**: Purely mobile-first, utilizing floating bottom navigation menus on smaller touchscreens (native PWA style) and shifting to structured clinical sidebar layouts on desktop.
