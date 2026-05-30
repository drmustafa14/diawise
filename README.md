# DiaWise AI — Intelligent Diabetes Management & Coaching

DiaWise AI is a modern, mobile-first, production-ready Progressive Web App (PWA) designed for comprehensive diabetes management, tracking, and empathetic education. It is built to support individuals with **Prediabetes**, **Type 1 Diabetes**, **Type 2 Diabetes**, and **Gestational Diabetes**.

## 🚀 Key Features

* **Empathetic AI Diabetes Coach**: Grounded in endocrine guidelines, our conversational companion helps answer questions about meal choices, glucose patterns, and healthy habits. Features zero-config AI Gateway integration.
* **Specialized Biometric Tracking**: Distinct modules to log blood glucose metrics (fasting, pre-meal, post-meal, bedtime) and weight with automated BMI calculations and trend tracking.
* **Cultural Food Database**: A searchable directory detailing Glycemic Index (GI), carbohydrates, proteins, fat, and fiber metrics, optimized with traditional South Asian (Pakistan, India) and Middle Eastern favorites (Roti, Naan, Dates, Biryani).
* **Education Center**: Category-customized clinical learning module with reading progress trackers, bookmarking, and articles curated by medical professionals.
* **Smart Reminders**: Alarm systems integrated right on the dashboard to ensure timely insulin, medication, or workout check-ins.
* **Clinical Demographics Settings**: Granular configuration of blood glucose boundaries, target ranges, and bio-metrics.
* **PWA Capability**: Standalone mobile application installable directly on Android and iOS devices.

## 🛠️ Tech Stack

* **Frontend**: React 19, TypeScript, Tailwind CSS (v4)
* **Routing**: TanStack Router (file-based routing)
* **Server Layer**: TanStack Start (SSR & Server-side actions)
* **Database & ORM**: Netlify Database (managed Postgres) with Drizzle ORM
* **Authentication**: Netlify Identity
* **AI Integration**: OpenAI via Netlify AI Gateway

## 💻 Running Locally

1. **Clone the Repository**
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Start the Dev Server via Netlify CLI**:
   ```bash
   netlify dev
   ```
   This will run local emulation for all Netlify services (Database, Identity, and AI Gateway) on port `8888`.

---
*Disclaimer: DiaWise AI is an educational health application. It is not an alternative to licensed clinical therapy or direct endocrinology treatment.*
