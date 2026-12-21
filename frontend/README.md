# 🎯 JAMB 2027 Score Tracker

A personal CBT performance tracking web application built to monitor progress, analyse practice scores, and stay consistent while preparing for the **2027 JAMB UTME**.

Designed to turn every practice session into measurable progress.

## ✨ Features

- **CBT Score Tracking** — Record each practice test with a date, custom label, and scores for all four subjects.
- **Automatic Aggregate Calculation** — Instantly calculate your total score out of 400.
- **Performance Analytics** — Track your average, personal best, score trends, and overall improvement.
- **Subject Analysis** — Identify your strongest and weakest subjects.
- **Progress Visualisation** — Interactive charts to monitor performance against your target score.
- **Daily Check-in & Streaks** — Stay consistent and build a daily preparation habit.
- **JAMB Countdown** — Keep track of the days remaining until the exam.
- **CBT History** — Review previous practice sessions and compare results.

## 🛠️ Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Material UI (MUI)
- Recharts

### Backend
- Node.js
- Express.js
- TypeScript
- SQLite

## 📁 Project Structure

```text
JAMB/
├── backend/
│   ├── src/
│   ├── tracker.db
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

*The exact internal structure may vary depending on the implementation.*

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd JAMB
```

### 2. Setup the Backend

```bash
cd backend
npm install
npm run dev
```

The backend runs on:

```text
http://localhost:5001
```

### 3. Setup the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite will provide a local development URL, usually:

```text
http://localhost:5173
```

Open the URL in your browser to access the application.

## 📊 How It Works

1. Complete a CBT practice session on your preferred platform.
2. Open JAMB 2027 Score Tracker.
3. Record the CBT date and label.
4. Enter your scores for English, Mathematics, and your other two subjects.
5. View your aggregate and updated performance analytics.
6. Use your results to identify areas for improvement and plan your next revision.

## 💾 Data Storage

Practice records are stored locally using SQLite.

The database is maintained by the backend, allowing the application to retain your CBT history between sessions.

## 🎯 Project Goal

The goal is simple:

**Prepare smarter, track progress consistently, and approach JAMB 2027 with confidence.**

## 👨‍💻 Author

Built by **Daven**.

A personal project developed to support consistent JAMB preparation while exploring full-stack development with TypeScript.

---

*Every CBT counts. Every score tells a story. Keep improving.*