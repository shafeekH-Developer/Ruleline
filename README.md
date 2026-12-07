# Ruleline

An AI study companion for Class 8 to 12 students. Ask doubts, make notes, practise quizzes and revise with flashcards, with answers in **English, Malayalam or Hindi**.

Built as a full-stack project with Next.js, TypeScript and MongoDB, using free tiers only.

![Ruleline home page on a phone](docs/screenshots/mobile.png)

## Screenshots

| | |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) **Dashboard**: streak, what to pick up next, and all study tools | ![Doubt Solver](docs/screenshots/doubt-solver.png) **Doubt Solver**: step-by-step answers with maths |
| ![Notes](docs/screenshots/notes.png) **Notes**: revision notes you can edit, copy and print | ![Quiz](docs/screenshots/quiz.png) **Quiz**: practice questions on any chapter |
| ![Flashcards](docs/screenshots/flashcards.png) **Flashcards**: spaced repetition | ![Progress](docs/screenshots/progress.png) **Progress**: streaks, scores and badges (dark mode) |

![Log in page](docs/screenshots/login.png)

## Features

- **AI Teacher**: a step-by-step lesson on any topic, with quick questions along the way.
- **Doubt Solver**: ask any school question and get a clear, step-by-step answer. Maths is shown properly (KaTeX).
- **Notes**: turn a chapter into short revision notes. Edit them with a live preview, copy them, or print / save as PDF.
- **Quiz**: generate 5 or 10 questions at an easy, medium or hard level. Answers are marked on the server. Missed concepts are saved.
- **Flashcards**: decks with simple spaced repetition ("Still learning" comes back tomorrow, "Got it" comes back in a week), plus a practice mode.
- **Study Planner**: add tasks with due dates and tick them off.
- **Progress**: study streak, last 7 days, quiz scores by subject, topics to practise, and 10 badges.
- **Three languages**: answers in English, Malayalam or Hindi, chosen per student.
- **Light and dark mode**, mobile-first layout, keyboard-friendly and reduced-motion friendly.

## Tech stack

| Area | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React, TypeScript |
| Styling | Tailwind CSS v4, Bricolage Grotesque + Figtree fonts |
| Database | MongoDB Atlas with Mongoose |
| AI | Google Gemini (REST) with a model fallback chain |
| Auth | Argon2id password hashing, JWT in an HTTP-only cookie, email OTP |
| Email | Nodemailer (SMTP) |
| Maths | KaTeX via react-markdown |
| Tests | Jest (unit tests for the core logic) |

## How it works

- **Auth**: passwords are hashed with Argon2id. Sessions are signed JWTs in an HTTP-only cookie with a token version, so logging out everywhere is possible. Accounts lock for 15 minutes after 5 failed logins. Login and reset responses are generic, so they don't reveal whether an email exists.
- **AI output**: quizzes and flashcards are requested as JSON, then cleaned (code fences removed, broken LaTeX backslashes repaired) and validated. Bad items are dropped, and a result is only accepted if enough valid items remain. Quiz options are shuffled on the server.
- **Quiz answers never reach the browser** until the student submits. The server marks the attempt.
- **Fair use of free AI**: each student has a per-minute limit and a daily limit that resets at midnight India time. If the AI call fails, the used request is refunded.
- **Spaced repetition**: review dates are calculated in India time (IST), and practice mode never changes the schedule.
- **Ownership**: every database query filters by the signed-in student's id.
- **Privacy**: students can delete their account and all their data from Settings (password required). See the in-app privacy page.

## Getting started

You need Node.js 20 or newer, a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster and a free [Gemini API key](https://aistudio.google.com/).

```bash
git clone https://github.com/shafeekH-Developer/Ruleline.git
cd Ruleline
npm install
```

Copy the example settings file and fill in your own values:

```bash
cp .env.example .env.local
```

On Windows PowerShell use `copy .env.example .env.local`.

The main settings are:

| Name | What it is |
|---|---|
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | A long random string used to sign sessions |
| `GEMINI_API_KEY` | Your Gemini API key |
| `AI_MODELS` | Comma-separated model names, tried in order |
| `AI_USER_DAILY_LIMIT` | AI requests allowed per student per day |
| `MAIL_FROM` and the email server settings | For OTP emails (see `.env.example`) |

Never commit `.env.local`. It is already in `.gitignore`.

Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm test` | Run the unit tests |
| `npm run lint` | Check the code style |

## Tests

`npm test` runs the Jest unit tests. They cover the spaced-repetition schedule, planner dates, progress and streak calculations, AI JSON cleaning, quiz and flashcard validation, password rules and account lockout.

## Project structure

```
src/
  app/            pages and API routes (App Router)
    (app)/        signed-in pages: dashboard, teacher, doubts, notes, quiz,
                  flashcards, planner, progress, settings
    api/          auth, AI, notes, quizzes, decks, tasks routes
  components/     UI components (app shell, players, forms, lists)
  lib/            auth, AI client and limits, spaced repetition, progress, helpers
  models/         Mongoose models
docs/screenshots/ README images
```

## Status and roadmap

Ruleline is a learning project that I am still improving. Ideas for next:

- Streaming AI answers
- A Groq backup provider for when the Gemini free quota runs out
- More tests for the API routes
- Deployment to Vercel

## Author

Built by Shafeek, a BCA graduate from Kochi, Kerala.

- GitHub: [shafeekH-Developer](https://github.com/shafeekH-Developer)